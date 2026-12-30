"""Vía completa del recolector (cada 15 minutos). La vía rápida, cada 5, está en rapido.py.

Lee Google Noticias y los canales directos de los medios y enriquece cada titular con subcategoría,
criticidad de 1 a 5, sentimiento, actor, ubicación y franja horaria.
Guarda todo en Google Sheets, listo para conectar a Looker Studio.

Las reglas viven en catalogos.py. Se ajustan allí sin tocar este archivo.

Variables de entorno:
    GOOGLE_CREDENTIALS  JSON completo de la cuenta de servicio.
    SHEET_ID            ID del Google Sheet de destino.
    MODO                normal (por defecto), reprocesar o reiniciar.
"""

import hashlib
import html
import json
import os
import re
import socket
import sys
import time
import unicodedata
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from urllib.parse import quote_plus
from zoneinfo import ZoneInfo

import feedparser
import gspread
from gspread.utils import ValueInputOption, ValueRenderOption

import catalogos as cat
import enlaces
import fotos

ZONA = ZoneInfo("America/Bogota")
# feedparser usa urllib sin tiempo límite: una fuente colgada no debe frenar toda la corrida.
socket.setdefaulttimeout(30)
URL_RSS = "https://news.google.com/rss/search?q={q}+when:2d&hl=es-419&gl=CO&ceid=CO:es-419"
DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]

HOJA_NOTICIAS = "NOTICIAS"
HOJA_PALABRAS = "PALABRAS"
COL_NOTICIAS = [
    "id", "publicado", "fecha", "hora", "dia_semana", "franja", "categoria",
    "subcategoria", "titulo", "fuente", "actor", "criticidad", "nivel_criticidad",
    "sentimiento", "puntaje_sentimiento", "ambito", "pais", "pais_iso", "departamento",
    "depto_iso", "ciudad", "lugar", "precision_geo", "lat", "lon", "geo",
    "palabras_clave", "enlace", "grupo", "tipo_contenido", "tambien", "imagen",
]
SIN_IMAGEN = "ninguna"
# Catálogo de grupos, focos y subtemas: el tablero lo lee de esta hoja.
HOJA_CATALOGO = "CATALOGO"
COL_CATALOGO = ["grupo", "color", "foco", "subtema", "palabras"]
# Columnas numéricas. Todas las demás son texto y nunca pueden quedar vacías.
COL_NUMERICAS = {"hora", "criticidad", "puntaje_sentimiento", "lat", "lon"}
MIN_CONSULTAS_OK = 0.7
# El tablero pide hasta 14 días; 21 dejan margen sin que la hoja crezca hasta volverse lenta.
DIAS_RETENCION = 21
HOJA_ESTADO = "ESTADO"
COL_ESTADO = ["proceso", "ultima_corrida", "detalle"]
ID_OK = re.compile(r"^[0-9a-f]{16}$")
REINTENTOS = 3
COL_PALABRAS = ["categoria", "palabra", "conteo"]
DIAS_PALABRAS = 7
TOP_PALABRAS = 30

STOPWORDS = set("""
para como pero sobre entre desde hasta cuando donde porque tras ante bajo
hacia segun sino esta este esto estos estas esas esos ese esa aqui alli
tiene tienen tener hace hacen hacer fue fueron sera seran son sido siendo
mas menos muy tambien ademas aunque mientras durante despues antes cada
todo toda todos todas otro otra otros otras mismo misma ellos ellas nosotros
tras aun ya ahora hoy ayer manana nuevo nueva nuevos nuevas primer primera
colombia colombiano colombiana colombianos colombianas pais
""".split())

TOKEN = re.compile(r"[a-záéíóúñü]{4,}")


def palabras_clave(titulo, maximo=5):
    palabras = TOKEN.findall(titulo.lower())
    palabras = [p for p in palabras if cat.norm(p) not in STOPWORDS]
    return [p for p, _ in Counter(palabras).most_common(maximo)]


_CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def texto_seguro(texto):
    """Evita que Sheets interprete un texto externo como fórmula y quita caracteres de control."""
    texto = _CONTROL.sub("", str(texto or "")).strip()
    # El apóstrofo que lo protege de volverse fórmula se pone al escribir en la hoja (función celda).
    return texto


def separar_fuente(entrada):
    titulo = entrada.get("title", "").strip()
    fuente = (entrada.get("source") or {}).get("title", "").strip()
    if fuente and titulo.endswith(" - " + fuente):
        titulo = titulo[: -len(fuente) - 3].strip()
    if fuente:
        titulo = sin_firma(titulo, fuente)
    elif not fuente and " - " in titulo:
        titulo, fuente = [t.strip() for t in titulo.rsplit(" - ", 1)]
    return titulo, fuente


def fecha_publicacion(entrada):
    parcial = entrada.get("published_parsed")
    if parcial:
        utc = datetime(*parcial[:6], tzinfo=timezone.utc)
        return utc.astimezone(ZONA)
    return datetime.now(ZONA)


def franja(hora):
    if hora < 6:
        return "Madrugada"
    if hora < 12:
        return "Mañana"
    if hora < 18:
        return "Tarde"
    return "Noche"


def enriquecer(id_, publicado, categoria, subcat_consulta, titulo, fuente, enlace, contexto=None):
    """Arma la fila completa. Todo lo derivado sale del titular y la fecha."""
    sentimiento, puntaje = cat.calcular_sentimiento(titulo)
    criticidad = cat.calcular_criticidad(titulo, categoria)
    geo = cat.detectar_ubicacion(titulo, contexto)
    fila = {
        "id": id_,
        "publicado": publicado.strftime("%Y-%m-%d %H:%M:%S"),
        "fecha": publicado.strftime("%Y-%m-%d"),
        "hora": publicado.hour,
        "dia_semana": DIAS[publicado.weekday()],
        "franja": franja(publicado.hour),
        "categoria": categoria,
        "subcategoria": cat.clasificar_subcategoria(titulo, categoria, subcat_consulta),
        "titulo": texto_seguro(titulo),
        "fuente": texto_seguro(fuente),
        "actor": cat.detectar_actor(titulo),
        "criticidad": criticidad,
        "nivel_criticidad": cat.ETIQUETA_CRITICIDAD[criticidad],
        "sentimiento": sentimiento,
        "puntaje_sentimiento": puntaje,
        "palabras_clave": ", ".join(palabras_clave(titulo)),
        "enlace": enlace,
        "grupo": cat.GRUPO_DE.get(categoria, "Otros temas"),
        "tipo_contenido": cat.tipo_contenido(titulo),
        "tambien": cat.decidir_foco(titulo, categoria)[1] or "Ninguno",
        "imagen": miniatura_youtube(enlace) or SIN_IMAGEN,
    }
    fila.update(geo)
    return completar(fila)


def completar(fila):
    """Garantiza que ninguna columna quede vacía. Looker Studio lee un vacío como nulo."""
    for col in COL_NOTICIAS:
        valor = fila.get(col)
        if valor is None or (isinstance(valor, str) and not valor.strip()):
            fila[col] = 0 if col in COL_NUMERICAS else "Sin dato"
        elif isinstance(valor, str):
            # Todo texto que llega de afuera se guarda como texto plano, nunca como fórmula.
            fila[col] = texto_seguro(valor)
    return fila


def consultas_del_dia():
    """Lista (categoria, subcategoria o None, consulta)."""
    lista = []
    for categoria, subs in cat.CONSULTAS.items():
        for sub, consultas in subs.items():
            for q in consultas:
                lista.append((categoria, sub, q))
    # Búsquedas regionales por grupo: la categoría lleva "#" y el foco sale del titular.
    for grupo, tema in cat.TEMAS_REGIONALES.items():
        for ciudades in cat.GRUPOS_CIUDADES:
            lista.append(("#" + grupo, None, f"{tema} {ciudades}"))
    # Una búsqueda por departamento: la categoría lleva "@" y el código del departamento.
    for iso, q in cat.CONSULTAS_DEPTO.items():
        lista.append(("@" + iso, None, q))
    return lista


def armar(entrada, categoria, subcat, publicado=None):
    """Convierte una entrada del RSS en fila. Devuelve None si la fuente no es confiable
    o si la noticia de un departamento no encaja en ningún tema."""
    enlace = entrada.get("link", "")
    titulo, fuente = separar_fuente(entrada)
    sitio = str((entrada.get("source") or {}).get("href") or "")
    if sitio.startswith("http"):
        SITIOS[texto_seguro(fuente)] = sitio  # Google Noticias dice cuál es el sitio de cada medio
    if not enlace or not titulo:
        return None
    if not str(enlace).startswith(("https://", "http://")):
        return None
    if not cat.fuente_confiable(fuente):
        DESCARTES[fuente or "Sin fuente"] += 1
        return None
    if cat.tipo_contenido(titulo) == "publicidad":
        DESCARTES["Publicidad o gancho"] += 1
        return None
    iso = None
    if categoria.startswith("@") or categoria.startswith("#"):
        iso = categoria[1:] if categoria.startswith("@") else None
        categoria = None
    # La fecha de un canal directo la pone el medio. La de Google Noticias puede ser la de una reindexación.
    if "news.google." in str(enlace) and cat.titular_viejo(titulo, publicado or fecha_publicacion(entrada)):
        DESCARTES["Nota de archivo con fecha de hoy"] += 1
        return None
    categoria, tambien = cat.decidir_foco(titulo, categoria)
    if not categoria:
        return None
    if subcat and subcat not in cat.CONSULTAS[categoria]:
        subcat = None
    fila = enriquecer(hashlib.sha1(enlace.encode()).hexdigest()[:16], publicado or fecha_publicacion(entrada),
                      categoria, subcat, titulo, fuente, enlace, [iso] if iso else None)
    fila["tambien"] = tambien or "Ninguno"
    # Si el titular no nombra un lugar de Colombia, se usa el departamento que se buscó.
    if iso and fila["ambito"] != "Regional":
        nombre, capital, lat, lon = cat.DEPARTAMENTOS[iso]
        fila.update(cat._geo("Regional", "Colombia", "CO", nombre, iso, "", nombre, lat, lon, "Departamento"))
    return fila


DESCARTES = Counter()
SITIOS = {}  # medio: su página, según Google Noticias


def descargar(consulta):
    """Descarga el RSS y reintenta si Google responde vacío o con error."""
    url = URL_RSS.format(q=quote_plus(consulta))
    for intento in range(1, REINTENTOS + 1):
        feed = feedparser.parse(url)
        if feed.entries:
            return feed
        time.sleep(2 * intento)
    return None


def leer_consulta(categoria, subcat, consulta):
    """Devuelve las noticias de la consulta, o None si no respondió."""
    feed = descargar(consulta)
    if feed is None:
        print(f"  sin respuesta tras {REINTENTOS} intentos: {consulta}")
        return None
    tope = cat.TOPE_REGIONAL if subcat is None else cat.TOPE_CONSULTA
    noticias = []
    for entrada in feed.entries[:tope]:
        fila = armar(entrada, categoria, subcat)
        if fila:
            noticias.append(fila)
    return noticias


URL_VIDEO = "https://www.youtube.com/feeds/videos.xml?channel_id={}"
_RX_COLA_VIDEO = re.compile(r"\s*(?:\||#|-\s*(?:noticias|canal|el tiempo|el espectador|blu|caracol|rtvc)).*$", re.I)


def leer_videos():
    """Videos recientes de canales de YouTube de medios verificados."""
    filas, limite = [], datetime.now(ZONA) - timedelta(hours=36)
    if not permitido(URL_VIDEO.format("x")):
        print("Videos: robots.txt de YouTube no permite leer los feeds; se omiten.")
        return filas
    for canal, medio in cat.CANALES_VIDEO.items():
        try:
            feed = feedparser.parse(URL_VIDEO.format(canal))
        except Exception:
            continue
        for e in feed.entries[:15]:
            titulo = _RX_COLA_VIDEO.sub("", e.get("title", "")).strip()
            if len(titulo) < 25:
                continue
            entrada = {"title": titulo, "link": e.get("link", ""), "source": {"title": medio},
                       "published_parsed": e.get("published_parsed")}
            if fecha_publicacion(entrada) < limite:
                continue
            fila = armar(entrada, "#video", None)
            if fila:
                filas.append(fila)
        time.sleep(0.3)
    print(f"Videos de medios verificados: {len(filas)} de {len(cat.CANALES_VIDEO)} canales")
    return filas


_RX_YT = re.compile(r"(?:youtube\.com/watch\?v=|youtu\.be/|youtube\.com/shorts/)([\w-]{11})")
_RX_IMG = re.compile(r"<img[^>]+src=[\"']([^\"']+)", re.I)
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"


def miniatura_youtube(enlace):
    m = _RX_YT.search(enlace or "")
    return f"https://i.ytimg.com/vi/{m.group(1)}/hqdefault.jpg" if m else ""


def imagen_de_entrada(e):
    """Foto de portada que el medio publica en su RSS."""
    candidatos = []
    for m in e.get("media_content", []) or []:
        if m.get("url") and (m.get("medium") in (None, "image") or str(m.get("type", "")).startswith("image")):
            candidatos.append(m["url"])
    for m in e.get("media_thumbnail", []) or []:
        if m.get("url"):
            candidatos.append(m["url"])
    for l in e.get("links", []) or []:
        if l.get("rel") == "enclosure" and str(l.get("type", "")).startswith("image"):
            candidatos.append(l.get("href"))
    for campo in ("summary", "content"):
        v = e.get(campo)
        texto = v[0].get("value", "") if isinstance(v, list) and v else str(v or "")
        m = _RX_IMG.search(texto)
        if m:
            candidatos.append(m.group(1))
    for c in candidatos:
        c = (c or "").replace("&amp;", "&").strip()
        if c.startswith("http://"):
            c = "https://" + c[7:]
        if c.startswith("https://") and not fotos.generica(c):
            return c[:900]
    return ""


def norm_titulo(t):
    t = unicodedata.normalize("NFKD", str(t).lower())
    t = "".join(ch for ch in t if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9 ]", "", re.sub(r"\s+", " ", t)).strip()[:90]


ROBOTS = {}


def permitido(url):
    """robots.txt del sitio para el agente RadarNoticias. Si el sitio lo prohíbe, no se lee.
    401 o 403 al pedir robots.txt cuenta como prohibido; sin robots.txt (404) todo está permitido."""
    partes = urllib.parse.urlsplit(url)
    base = f"{partes.scheme}://{partes.netloc}"
    if base not in ROBOTS:
        rp = urllib.robotparser.RobotFileParser()
        try:
            req = urllib.request.Request(base + "/robots.txt", headers={"User-Agent": UA_RADAR})
            with urllib.request.urlopen(req, timeout=15) as r:
                rp.parse(r.read(500000).decode("utf-8", "replace").splitlines())
        except urllib.error.HTTPError as ex:
            if ex.code in (401, 403):
                rp.disallow_all = True
            else:
                rp.allow_all = True
        except Exception:
            rp.allow_all = True
        ROBOTS[base] = rp
    return ROBOTS[base].can_fetch("RadarNoticias", url)


_RX_MAPA_URL = re.compile(r"<url>(.*?)</url>", re.S)
_RX_NO_NOTICIA = re.compile(r"/(?:opinion|columnistas?|columna|caricatur\w*|blogs?|podcasts?)/", re.I)


def _etiqueta(bloque, nombre):
    m = re.search(rf"<{nombre}[^>]*>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*</{nombre}>", bloque, re.S)
    return html.unescape(m.group(1)).strip() if m else ""


def entradas_mapa(xml, medio):
    """Convierte un mapa de noticias (formato Google News) en entradas con la misma forma que las de un RSS."""
    salida = []
    for bloque in _RX_MAPA_URL.findall(xml):
        enlace, titulo = _etiqueta(bloque, "loc"), _etiqueta(bloque, "news:title")
        fecha = _etiqueta(bloque, "news:publication_date") or _etiqueta(bloque, "lastmod")
        if not enlace or not titulo or not fecha or _RX_NO_NOTICIA.search(enlace):
            continue
        try:
            d = datetime.fromisoformat(fecha.replace("Z", "+00:00"))
        except ValueError:
            continue
        if d.tzinfo is None:
            d = d.replace(tzinfo=ZONA)
        salida.append({"title": re.sub(r"\s+", " ", titulo), "link": enlace, "source": {"title": medio},
                       "published_parsed": d.astimezone(timezone.utc).timetuple(), "_img": _etiqueta(bloque, "image:loc")})
    return salida


def leer_mapa(url):
    """Lee un mapa de noticias. Si es un índice, baja al mapa más reciente (el que dice latest o el primero)."""
    xml = pedir(url, 3000000)
    if "<sitemapindex" in xml[:2000]:
        hijos = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", xml)
        hijo = next((h for h in hijos if "latest" in h), hijos[0] if hijos else "")
        if not hijo or not permitido(hijo):
            return ""
        xml = pedir(html.unescape(hijo), 3000000)
    return xml


HILOS_CANALES = 24
HILOS_GOOGLE = 3
CANALES_CAIDOS = []  # canales que no respondieron en la última lectura
CRUCE = {}  # clave_nota: (foto, dirección) de todo lo que traen los canales, también lo que no se pudo clasificar
TITULARES_CANAL = {}  # medio_canon: [(dirección, titular)], para cruzar notas cuyo titular cambió un poco


def leer_canal(medio, tipo, url, intentos=2):
    """Entradas de un canal directo. Devuelve (entradas, aviso): si algo falla, entradas es None y el aviso lo cuenta."""
    if not permitido(url):
        return None, f"{'Canal' if tipo == 'rss' else 'Mapa'} de {medio} omitido: su robots.txt no lo permite"
    for intento in range(1, intentos + 1):
        try:
            if tipo == "rss":
                # Si el sitio corta la conexión, el segundo intento va con la identificación propia del radar.
                return (feedparser.parse(url, agent=UA) if intento == 1 else feedparser.parse(pedir(url, 3000000))).entries[:100], ""
            # Un medio grande publica más de 300 notas en 36 horas: con menos, las de ayer no alcanzan a cruzarse.
            return entradas_mapa(leer_mapa(url), medio)[:600], ""
        except Exception as ex:
            if intento == intentos:
                return None, f"{'RSS' if tipo == 'rss' else 'Mapa de noticias de'} {medio}: {ex}"
            time.sleep(1)


def canales_directos():
    """(medio, tipo, entradas) de cada canal directo que el robots.txt del sitio permite leer.
    Los sitios se leen en paralelo; dentro de un mismo sitio, uno por uno y con pausa, para no recargarlo."""
    canales = ([(m, "rss", u) for m, u in cat.MEDIOS_RSS + getattr(cat, "CANALES_SOLO_FOTO", [])]
               + [(m, "mapa", u) for m, u in getattr(cat, "MAPAS_NOTICIAS", [])])
    sitios = {}
    for i, c in enumerate(canales):
        sitios.setdefault(urllib.parse.urlsplit(c[2]).netloc, []).append(i)

    def leer_sitio(indices):
        salida = []
        for n, i in enumerate(indices):
            if n:
                time.sleep(0.3)
            salida.append((i, leer_canal(*canales[i])))
        return salida

    leidos = {}
    socket.setdefaulttimeout(ESPERA)  # un sitio que no contesta no puede frenar a los demás
    with ThreadPoolExecutor(max_workers=HILOS_CANALES) as hilos:
        for parte in hilos.map(leer_sitio, sitios.values()):
            leidos.update(parte)
    CANALES_CAIDOS[:] = [canales[i][0] for i in sorted(leidos) if leidos[i][0] is None]
    for i, (medio, tipo, _) in enumerate(canales):
        entradas, aviso = leidos[i]
        if entradas is None:
            print(aviso)
        else:
            yield medio, tipo, entradas


def leer_medios():
    """Notas de los canales directos de medios verificados (RSS y mapas de noticias), con enlace directo y foto."""
    ahora = datetime.now(ZONA)
    filas, limite, con_foto, por_medio = [], ahora - timedelta(hours=36), 0, Counter()
    CRUCE.clear()
    TITULARES_CANAL.clear()
    solo_foto = {m for m, _ in getattr(cat, "CANALES_SOLO_FOTO", [])}
    for medio, tipo, entradas in canales_directos():
        for e in entradas:
            titulo = re.sub(r"\s+", " ", e.get("title", "")).strip()
            if len(titulo) < 25 or not e.get("link"):
                continue
            entrada = {"title": titulo, "link": e.get("link"), "source": {"title": medio},
                       "published_parsed": e.get("published_parsed") or e.get("updated_parsed")}
            # Sin fecha no se sabe si es de hoy: no entra.
            if not entrada["published_parsed"]:
                continue
            publicado = fecha_publicacion(entrada)
            if not limite <= publicado <= ahora + timedelta(hours=12):
                continue
            # Algunos medios marcan la hora adelantada (confunden su hora con la universal). Como se leen cada pocos minutos,
            # la hora en que se vio por primera vez es la mejor aproximación; si no, quedaría horas en «hace 1 min».
            fila = None if medio in solo_foto else armar(entrada, "#medio", None, min(publicado, ahora))
            img = imagen_de_entrada(e) if tipo == "rss" else e.get("_img", "")
            if img.startswith("http://"):
                img = "https://" + img[7:]
            # Un titular sin tema reconocible no entra por aquí, pero puede haber entrado por Google Noticias, que sí sabe
            # con qué búsqueda llegó: su foto y su dirección se guardan para esa nota.
            if str(e["link"]).startswith(("https://", "http://")):
                k = clave_nota(titulo, medio)
                TITULARES_CANAL.setdefault(k[1], []).append((e["link"], titulo))
                if CRUCE.get(k, (SIN_IMAGEN,))[0] == SIN_IMAGEN:  # si el medio tiene varios canales, vale el que trae la foto
                    CRUCE[k] = (img[:900] if img.startswith("https://") else SIN_IMAGEN, e["link"])
            if fila:
                fila["_directa"] = True
                if img.startswith("https://"):
                    fila["imagen"] = img[:900]
                    con_foto += 1
                filas.append(fila)
                por_medio[medio] += 1
    for f in filas:
        if not str(f["imagen"]).startswith("https://"):
            f["imagen"] = CRUCE.get(clave_nota(f["titulo"], f["fuente"]), (f["imagen"],))[0]
            con_foto += f["imagen"].startswith("https://")
    print(f"Notas de canales directos: {len(filas)} · con foto: {con_foto}")
    grupos = Counter()
    for medio, n in por_medio.items():
        grupos[getattr(cat, "GRUPO_MEDIO", {}).get(medio, medio)] += n
    print("Por medio: " + ", ".join(f"{m} {n}" for m, n in por_medio.most_common()))
    print("Por grupo dueño: " + ", ".join(f"{g} {n}" for g, n in grupos.most_common()))
    return filas


MEDIOS_DIRECTOS = {}


def recolectar():
    vistos, todas = set(), []
    por_categoria = Counter()
    lista = consultas_del_dia()
    respondieron = 0

    def leer(c):
        noticias = leer_consulta(*c)
        time.sleep(0.3)
        return noticias

    # Tres búsquedas a la vez, cada una con su pausa. map conserva el orden: la clasificación no cambia.
    with ThreadPoolExecutor(max_workers=HILOS_GOOGLE) as hilos:
        leidas = list(hilos.map(leer, lista))
    for noticias in leidas:
        if noticias is None:
            continue
        respondieron += 1
        for noticia in noticias:
            if noticia["id"] in vistos:
                continue
            vistos.add(noticia["id"])
            todas.append(noticia)
            por_categoria[noticia["categoria"]] += 1
    # Notas directas de los medios: si el titular ya llegó por Google Noticias, se le pone la foto
    # y el enlace directo a esa fila; si no, entra como nota nueva.
    try:
        # La foto y el enlace directo solo se pasan a la nota del mismo titular y del mismo medio.
        por_titulo = {clave_nota(n["titulo"], n["fuente"]): n for n in todas}
        for nota in leer_medios():
            k = clave_nota(nota["titulo"], nota["fuente"])
            previa = por_titulo.get(k)
            if previa:
                if nota["imagen"] != SIN_IMAGEN:
                    previa["imagen"] = nota["imagen"]
                previa["enlace"] = nota["enlace"]
                MEDIOS_DIRECTOS[k] = (nota["imagen"], nota["enlace"])
            elif nota["id"] not in vistos:
                vistos.add(nota["id"])
                todas.append(nota)
                por_titulo[k] = nota
                por_categoria[nota["categoria"]] += 1
                MEDIOS_DIRECTOS[k] = (nota["imagen"], nota["enlace"])
        for k, (img, enlace) in CRUCE.items():
            if k in MEDIOS_DIRECTOS:
                continue
            MEDIOS_DIRECTOS[k] = (img, enlace)
            if k in por_titulo:
                por_titulo[k]["enlace"] = enlace
                if img != SIN_IMAGEN:
                    por_titulo[k]["imagen"] = img
    except Exception as e:  # los medios directos nunca deben tumbar la carga
        print(f"RSS de medios no disponibles: {e}")
    try:
        for noticia in leer_videos():
            if noticia["id"] not in vistos:
                vistos.add(noticia["id"])
                todas.append(noticia)
                por_categoria[noticia["categoria"]] += 1
    except Exception as e:  # los videos nunca deben tumbar la carga de noticias
        print(f"Videos no disponibles: {e}")
    for categoria in cat.CONSULTAS:
        print(f"{categoria}: {por_categoria[categoria]} noticias únicas")
    print(f"Consultas con respuesta: {respondieron} de {len(lista)}")
    deptos = Counter(n["depto_iso"] for n in todas if n.get("ambito") == "Regional")
    faltan = [cat.DEPARTAMENTOS[i][0] for i in cat.DEPARTAMENTOS if not deptos.get(i)]
    print(f"Departamentos con noticias: {len(cat.DEPARTAMENTOS) - len(faltan)} de {len(cat.DEPARTAMENTOS)}" + (f" · sin noticias: {', '.join(faltan)}" if faltan else ""))
    muni = Counter(f'{n["ciudad"]} ({n["departamento"]})' for n in todas if n.get("precision_geo") == "Municipio")
    print(f"Municipios detectados: {len(muni)} · más nombrados: " + ", ".join(f"{m} {k}" for m, k in muni.most_common(15)))
    print(f"Descartadas por fuente no verificada: {sum(DESCARTES.values())} · más frecuentes: " + ", ".join(f"{f} ({n})" for f, n in DESCARTES.most_common(15)))
    if respondieron < MIN_CONSULTAS_OK * len(lista):
        # Una carga incompleta sesga los totales. Se prefiere fallar y reintentar en la próxima ejecución.
        print("Muy pocas consultas respondieron. No se escribe nada para no dejar datos incompletos.")
        sys.exit(1)
    return todas


def obtener_hoja(libro, nombre, encabezados):
    try:
        hoja = libro.worksheet(nombre)
    except gspread.WorksheetNotFound:
        hoja = libro.add_worksheet(title=nombre, rows=1000, cols=len(encabezados))
        hoja.append_row(encabezados)
    return hoja


def a_fecha(valor):
    """Convierte lo que devuelve Sheets (serial o texto ISO) en date."""
    if isinstance(valor, (int, float)):
        return date(1899, 12, 30) + timedelta(days=int(valor))
    try:
        return date.fromisoformat(str(valor)[:10])
    except ValueError:
        return None


def a_datetime(valor):
    """Serial de Sheets o texto a datetime con zona de Bogotá."""
    if isinstance(valor, (int, float)):
        base = datetime(1899, 12, 30) + timedelta(days=float(valor))
        return base.replace(microsecond=0, tzinfo=ZONA)
    texto = str(valor).strip()
    for formato in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%d"):
        try:
            return datetime.strptime(texto, formato).replace(tzinfo=ZONA)
        except ValueError:
            continue
    return datetime.now(ZONA)


def reescribir(hoja, filas, etiqueta):
    """Recalcula todas las columnas derivadas de cada fila y reescribe la hoja."""
    cab = filas[0]
    pos = {nombre: i for i, nombre in enumerate(cab)}

    def valor(fila, nombre):
        i = pos.get(nombre)
        return fila[i] if i is not None and i < len(fila) else ""

    nuevas, vistos, claves = [], set(), set()
    for fila in filas[1:]:
        id_ = str(valor(fila, "id"))
        if not ID_OK.match(id_) and str(valor(fila, "enlace")).startswith("http"):
            # Id que la hoja convirtió en número (por ejemplo 0e12...): se recalcula desde el enlace.
            id_ = hashlib.sha1(str(valor(fila, "enlace")).encode()).hexdigest()[:16]
        titulo = str(valor(fila, "titulo"))
        categoria = str(valor(fila, "categoria"))
        if categoria not in cat.CONSULTAS:
            # Fila del esquema anterior: el titular decide el foco nuevo; si no alcanza, se usa el equivalente.
            categoria = cat.clasificar_categoria(titulo) or cat.MAPEO_VIEJO.get(categoria, "")
        if not id_ or not titulo or categoria not in cat.CONSULTAS:
            continue
        if cat.tipo_contenido(titulo) == "publicidad":
            continue
        categoria = cat.decidir_foco(titulo, categoria)[0] or categoria
        if not cat.fuente_confiable(str(valor(fila, "fuente"))):
            continue
        previa = str(valor(fila, "subcategoria"))
        pista = previa if previa in cat.CONSULTAS[categoria] else None
        reg = enriquecer(
            id_, a_datetime(valor(fila, "publicado")), categoria, pista, titulo,
            str(valor(fila, "fuente")), str(valor(fila, "enlace")),
        )
        # Conserva el departamento que vino de la búsqueda regional si el titular no nombra lugar.
        if reg["ambito"] != "Regional" and str(valor(fila, "ambito")) == "Regional":
            for c in ("ambito", "pais", "pais_iso", "departamento", "depto_iso", "ciudad", "lugar", "precision_geo", "lat", "lon", "geo"):
                reg[c] = valor(fila, c)
        previa_img = str(valor(fila, "imagen"))
        if previa_img.startswith("https://"):
            reg["imagen"] = previa_img
        clave = (norm_titulo(titulo), str(reg["fuente"]).strip().lower())
        if reg["id"] in vistos or clave in claves:
            continue
        vistos.add(reg["id"])
        claves.add(clave)
        nuevas.append(fila_hoja(reg))
    escribir_todo(hoja, [COL_NOTICIAS] + nuevas, len(filas))
    print(f"{etiqueta}: {len(nuevas)} filas")


# ---------------------------------------------------------------- escritura segura

# Textos que se guardan siempre como texto literal. Con USER_ENTERED, un titular que empiece con
# = + - @ se volvería fórmula y un id como 0e12345... se volvería el número 0. El apóstrofo inicial
# le dice a Sheets "esto es texto" y no queda guardado en la celda.
COL_TEXTO = set(COL_NOTICIAS) - COL_NUMERICAS - {"publicado", "fecha"}


def celda(nombre, v):
    if nombre in COL_TEXTO and isinstance(v, str) and v != "":
        return "'" + v
    return v


def fila_hoja(reg):
    return [celda(c, reg[c]) for c in COL_NOTICIAS]


def escribir_todo(hoja, salida, filas_previas):
    """Reescribe la hoja sin dejarla vacía ni un instante: primero sobrescribe, luego quita lo que sobró.
    Si la escritura falla a mitad de camino, los datos anteriores siguen ahí."""
    if hoja.row_count < len(salida) + 50:
        hoja.add_rows(len(salida) + 500 - hoja.row_count)
    hoja.update(values=salida, range_name="A1", value_input_option=ValueInputOption.user_entered)
    if filas_previas > len(salida):
        hoja.delete_rows(len(salida) + 1, filas_previas)
    if hoja.col_count > len(COL_NOTICIAS):
        hoja.delete_columns(len(COL_NOTICIAS) + 1, hoja.col_count)
    hoja.freeze(rows=1)


def borrar_filas(hoja, numeros):
    """Borra filas de la hoja (numeración de Sheets) con pocas llamadas, de abajo hacia arriba."""
    numeros = sorted(set(numeros))
    if not numeros:
        return 0
    tramos, ini, prev = [], numeros[0], numeros[0]
    for f in numeros[1:]:
        if f == prev + 1:
            prev = f
            continue
        tramos.append((ini, prev))
        ini = prev = f
    tramos.append((ini, prev))
    pedidos = [{"deleteDimension": {"range": {"sheetId": hoja.id, "dimension": "ROWS", "startIndex": a - 1, "endIndex": b}}}
               for a, b in reversed(tramos)]
    for i in range(0, len(pedidos), 400):
        hoja.spreadsheet.batch_update({"requests": pedidos[i:i + 400]})
    return len(numeros)


# ---------------------------------------------------------------- lectura por columnas

COL_LEIDAS = ["id", "publicado", "fecha", "titulo", "fuente", "enlace", "imagen", "categoria", "palabras_clave"]


def letra(nombre):
    return gspread.utils.rowcol_to_a1(1, COL_NOTICIAS.index(nombre) + 1)[:-1]


def leer_columnas(hoja):
    """Lee solo las columnas que el ETL necesita. Mucho más liviano que traer la hoja entera."""
    res = hoja.batch_get([f"{letra(n)}2:{letra(n)}" for n in COL_LEIDAS],
                         value_render_option=ValueRenderOption.unformatted)
    cols = {n: [f[0] if f else "" for f in vr] for n, vr in zip(COL_LEIDAS, res)}
    largo = max((len(v) for v in cols.values()), default=0)
    for n in COL_LEIDAS:
        cols[n] += [""] * (largo - len(cols[n]))
    return cols


def quitar_indices(cols, indices):
    fuera = set(indices)
    return {n: [v for i, v in enumerate(vals) if i not in fuera] for n, vals in cols.items()}


def medio_canon(fuente):
    """Nombre del medio comparable entre Google Noticias y el RSS del medio."""
    f = unicodedata.normalize("NFKD", str(fuente).lower())
    f = "".join(ch for ch in f if not unicodedata.combining(ch))
    f = re.sub(r"^www\.|\.(com\.co|gov\.co|org\.co|com|co|net|org)$", "", f.strip())
    f = re.sub(r"^revista\s+", "", f)
    f = re.sub(r"[^a-z0-9]", "", f)
    # Google Noticias llama «El País» al de Cali; su canal directo se llama «El País Cali».
    return MISMO_MEDIO.get(f, f)


MISMO_MEDIO = {"elpaiscali": "elpais"}


def sin_firma(titulo, fuente):
    """Quita la firma del medio al final del titular («… | El Colombiano»), que Google Noticias a veces deja."""
    cabeza, _, cola = str(titulo).rpartition(" | ")
    return cabeza.strip() if cabeza and medio_canon(cola) == medio_canon(fuente) else str(titulo)


def clave_nota(titulo, fuente):
    return (norm_titulo(sin_firma(titulo, fuente)), medio_canon(fuente))


def preparar_hoja(hoja, modo):
    """modo: normal, reprocesar (recalcula todo) o reiniciar (borra y recarga)."""
    if modo == "reiniciar":
        hoja.clear()
        hoja.resize(rows=1000, cols=len(COL_NOTICIAS))
        hoja.update(values=[COL_NOTICIAS], range_name="A1")
        hoja.freeze(rows=1)
        print("Hoja reiniciada")
        return
    cab = hoja.row_values(1)
    if not cab:
        hoja.update(values=[COL_NOTICIAS], range_name="A1")
    elif cab != COL_NOTICIAS or modo == "reprocesar":
        filas = hoja.get_all_values(value_render_option=ValueRenderOption.unformatted)
        reescribir(hoja, filas, "Migración al esquema nuevo" if cab != COL_NOTICIAS else "Reproceso con las reglas actuales")


def reparar(hoja, cols):
    """Arregla ids que la hoja volvió números y quita notas repetidas (mismo id, o mismo titular del mismo medio)."""
    arreglos, borrar, ids, claves, ajenas, futuras = [], [], set(), set(), 0, 0
    tope = datetime.now(ZONA) + timedelta(minutes=5)
    for i in range(len(cols["id"])):
        # Fuentes que se excluyeron después de haber entrado: salen también de la hoja.
        if cat.fuente_excluida(cols["fuente"][i]):
            borrar.append(i)
            ajenas += 1
            continue
        # Hora futura: entró antes de corregir los relojes adelantados. Si el medio la sigue publicando, vuelve con hora real.
        momento = a_datetime(cols["publicado"][i]) if "publicado" in cols else None
        if momento and momento > tope:
            borrar.append(i)
            futuras += 1
            continue
        id_ = str(cols["id"][i])
        enlace = str(cols["enlace"][i])
        if not ID_OK.match(id_) and enlace.startswith("http"):
            id_ = hashlib.sha1(enlace.encode()).hexdigest()[:16]
            arreglos.append((i, id_))
        k = clave_nota(cols["titulo"][i], cols["fuente"][i])
        if id_ in ids or (k[0] and k in claves):
            borrar.append(i)
            continue
        ids.add(id_)
        claves.add(k)
    vivos = [(i, v) for i, v in arreglos if i not in set(borrar)]
    if vivos:
        hoja.batch_update([{"range": f"A{i + 2}", "values": [["'" + v]]} for i, v in vivos],
                          value_input_option=ValueInputOption.user_entered)
        for i, v in vivos:
            cols["id"][i] = v
    if borrar:
        borrar_filas(hoja, [i + 2 for i in borrar])
        cols = quitar_indices(cols, borrar)
    print(f"Reparación: {len(vivos)} ids arreglados · {len(borrar) - ajenas - futuras} filas repetidas quitadas · {ajenas} de fuentes excluidas · {futuras} con hora futura")
    return cols


def auditar(hoja, total):
    """Revisa las filas recientes. Si alguna quedó con celdas vacías, recalcula la hoja para repararla."""
    if total < 1:
        return
    ini = max(2, total + 1 - 3000)
    filas = hoja.get(f"A{ini}:{letra(COL_NOTICIAS[-1])}{total + 1}", value_render_option=ValueRenderOption.unformatted)
    vacias = sum(
        1 for fila in filas
        for i in range(len(COL_NOTICIAS))
        if i >= len(fila) or fila[i] == "" or fila[i] is None
    )
    print(f"Auditoría: {total} filas · {vacias} celdas vacías en las últimas {len(filas)}")
    if vacias:
        todas = hoja.get_all_values(value_render_option=ValueRenderOption.unformatted)
        if todas and todas[0] == COL_NOTICIAS:
            reescribir(hoja, todas, "Reparación de celdas vacías")


def depurar(hoja, cols, dias=DIAS_RETENCION):
    """Quita noticias de más de `dias` días para que la hoja no crezca sin límite.
    Borra solo esas filas: el resto de la hoja no se toca."""
    hoy = datetime.now(ZONA).date()
    limite = hoy - timedelta(days=dias)
    viejas = [i for i, f in enumerate(cols["fecha"]) if (a_fecha(f) or hoy) < limite]
    if not viejas:
        print("Depuración: nada que quitar")
        return cols
    borrar_filas(hoja, [i + 2 for i in viejas])
    print(f"Depuración de noticias de más de {dias} días: {len(viejas)} filas")
    return quitar_indices(cols, viejas)


def elegir_nuevas(noticias, cols):
    """De lo recolectado, solo lo que la hoja aún no tiene. La usan las dos vías, así aplican la misma regla."""
    existentes = set(str(x) for x in cols["id"])
    titulos = {norm_titulo(t) for t in cols["titulo"]}
    claves = {clave_nota(t, f) for t, f in zip(cols["titulo"], cols["fuente"])}
    nuevas = []
    for n in noticias:
        k = clave_nota(n["titulo"], n["fuente"])
        if n["id"] in existentes or k in claves:
            continue
        # Una nota directa del medio cuyo titular ya está en la hoja no se repite: solo aporta foto y enlace.
        if n.get("_directa") and k[0] in titulos:
            continue
        existentes.add(n["id"])
        claves.add(k)
        nuevas.append(n)
    return nuevas


def agregar_filas(hoja, nuevas):
    """Agrega al final. Nunca mueve ni pisa filas: por eso las dos vías pueden escribir a la vez."""
    if nuevas:
        hoja.append_rows([fila_hoja(n) for n in nuevas], value_input_option=ValueInputOption.user_entered,
                         table_range="A1")


def guardar_noticias(hoja, noticias, cols):
    nuevas = elegir_nuevas(noticias, cols)
    agregar_filas(hoja, nuevas)
    for n in nuevas:
        for c in COL_LEIDAS:
            cols[c].append(n[c])
    print(f"Filas nuevas guardadas: {len(nuevas)}")
    return cols


def poner_fotos_existentes(hoja, cols):
    """Filas que ya estaban en la hoja: si su titular llegó hoy por el RSS del medio,
    se les pone la foto y el enlace directo. Solo se escriben las celdas que cambian."""
    if not MEDIOS_DIRECTOS:
        return
    le, li = letra("enlace"), letra("imagen")
    cambios = []
    for i, (t, f) in enumerate(zip(cols["titulo"], cols["fuente"])):
        d = MEDIOS_DIRECTOS.get(clave_nota(t, f))
        if not d:
            continue
        img_actual = str(cols["imagen"][i] or SIN_IMAGEN)
        nueva_img = d[0] if (d[0] != SIN_IMAGEN and not img_actual.startswith("https://")) else img_actual
        if cols["enlace"][i] == d[1] and nueva_img == img_actual:
            continue
        cambios.append({"range": f"{le}{i + 2}", "values": [[d[1]]]})
        cambios.append({"range": f"{li}{i + 2}", "values": [[nueva_img]]})
        cols["enlace"][i], cols["imagen"][i] = d[1], nueva_img
    for k in range(0, len(cambios), 1000):
        hoja.batch_update(cambios[k:k + 1000], value_input_option=ValueInputOption.raw)
    print(f"Fotos y enlaces directos en filas existentes: {len(cambios) // 2}")


def actualizar_palabras(cols, hoja_palabras):
    limite = datetime.now(ZONA).date() - timedelta(days=DIAS_PALABRAS - 1)
    conteo = {}
    for dia_v, categoria, pal in zip(cols["fecha"], cols["categoria"], cols["palabras_clave"]):
        dia = a_fecha(dia_v)
        if dia is None or dia < limite:
            continue
        for palabra in str(pal).split(", "):
            if palabra:
                conteo.setdefault(categoria, Counter())[palabra] += 1
    salida = [COL_PALABRAS]
    for categoria in cat.CONSULTAS:
        for palabra, n in conteo.get(categoria, Counter()).most_common(TOP_PALABRAS):
            salida.append([categoria, palabra, n])
    # Primero se escribe y después se limpia lo que sobró: la hoja nunca queda vacía.
    hoja_palabras.update(values=salida, range_name="A1", value_input_option=ValueInputOption.raw)
    hoja_palabras.batch_clear([f"A{len(salida) + 1}:C{len(salida) + 3000}"])
    print(f"Palabras actualizadas: {len(salida) - 1}")


UA_RADAR = "RadarNoticias/1.0 (+https://andrespalma1097-debug.github.io/radar/)"
ESPERA = 20  # segundos que se espera a un sitio antes de dejarlo


def slug(texto):
    t = unicodedata.normalize("NFKD", str(texto).lower())
    t = "".join(ch for ch in t if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def pedir(url, limite=600000):
    req = urllib.request.Request(url, headers={"User-Agent": UA_RADAR})
    with urllib.request.urlopen(req, timeout=ESPERA) as r:
        return r.read(limite).decode("utf-8", "replace")


def og_image(url):
    return fotos.de_pagina(pedir(url, 400000), url)


def fotos_de_notas(notas, segundos):
    """Notas nuevas que llegaron sin foto: se lee la que declara la página del medio, antes de guardarlas."""
    faltan = [n for n in notas if not str(n["imagen"]).startswith("https://")]
    halladas = fotos.buscar([n["enlace"] for n in faltan], segundos, permitido, UA_RADAR)
    for n in faltan:
        if n["enlace"] in halladas:
            n["imagen"] = halladas[n["enlace"]] or fotos.REVISADA
    print(f"Fotos leídas en la nota: {sum(1 for f in halladas.values() if f)} de {len(faltan)} que llegaron sin foto")


def enlaces_propios(cols, segundos=75, dias=2):
    """Notas que solo llegaron por Google Noticias: se busca el mismo titular en la portada del medio.
    Devuelve {posición: dirección}. No escribe: fotos_pendientes guarda la dirección junto con la foto, para que nadie
    vea la nota a medias."""
    hoy, filas, pendientes, nuevos, por_medio = datetime.now(ZONA).date(), {}, {}, {}, {}
    for i, (f, e, t, d) in enumerate(zip(cols["fuente"], cols["enlace"], cols["titulo"], cols["fecha"])):
        dia, origen = a_fecha(d), SITIOS.get(str(f))
        if not origen or "news.google.com/" not in str(e) or dia is None or (hoy - dia).days > dias:
            continue
        por_medio.setdefault(medio_canon(f), []).append((i, origen, str(t)))
    # Primero, sin pedir nada: el canal del medio puede traer la misma nota con el titular un poco cambiado.
    for medio, notas in por_medio.items():
        iguales = enlaces.parecidos([t for _, _, t in notas], TITULARES_CANAL.get(medio, []))
        for i, origen, t in notas:
            if t in iguales:
                nuevos[i] = iguales[t]
            else:
                filas.setdefault((origen, t), []).append(i)
                pendientes.setdefault(origen, []).append(t)
    cruzadas = len(nuevos)
    halladas = enlaces.buscar(pendientes, segundos, permitido, pedir)
    nuevos.update({i: u for k, u in halladas.items() for i in filas[k]})
    for i, u in nuevos.items():
        cols["enlace"][i] = u
    print(f"Enlaces propios: {cruzadas} por titular parecido y {len(halladas)} de {len(filas)} en {len(pendientes)} sitios")
    if enlaces.SIN_LEER:
        print("Sitios sin leer: " + ", ".join(f"{s} ({m})" for s, m in sorted(enlaces.SIN_LEER.items())))
    return nuevos


def fotos_pendientes(hoja, cols, nuevos=None, segundos=90, dias=2):
    """Lo mismo para las filas que ya están en la hoja, de la más nueva a la más vieja. Escribe la celda de la foto
    y, en las de `nuevos`, también la del enlace."""
    hoy, filas = datetime.now(ZONA).date(), {}
    for i in range(len(cols["enlace"]) - 1, -1, -1):
        img, u = str(cols["imagen"][i] or ""), str(cols["enlace"][i])
        if img.startswith("https://") or img == fotos.REVISADA or not fotos.candidata(u):
            continue
        dia = a_fecha(cols["fecha"][i])
        if dia is not None and (hoy - dia).days <= dias:
            filas.setdefault(u, []).append(i)
    try:
        halladas = fotos.buscar(list(filas), segundos, permitido, UA_RADAR)
    except Exception as e:  # sin fotos, las direcciones encontradas se guardan igual
        print(f"Fotos no disponibles: {type(e).__name__}: {str(e)[:200]}")
        halladas = {}
    li, le = letra("imagen"), letra("enlace")
    cambios = [{"range": f"{le}{i + 2}", "values": [[u]]} for i, u in (nuevos or {}).items()]
    for u, f in halladas.items():
        for i in filas[u]:
            cols["imagen"][i] = f or fotos.REVISADA
            cambios.append({"range": f"{li}{i + 2}", "values": [[cols["imagen"][i]]]})
    for k in range(0, len(cambios), 1000):
        hoja.batch_update(cambios[k:k + 1000], value_input_option=ValueInputOption.raw)
    print(f"Fotos pendientes: {len(filas)} notas · {len(halladas)} leídas · {sum(1 for f in halladas.values() if f)} con foto")


def fotos_por_sitemap(cols, max_por_medio=60):
    """Notas de medios sin RSS (llegan por Google Noticias, sin foto): se busca su dirección en el mapa del
    sitio del medio por el titular y se lee la foto de la nota. Se guarda también el enlace directo."""
    hoy = datetime.now(ZONA).date()
    total = 0
    for medio, sitemap in getattr(cat, "FUENTES_SITEMAP", []):
        try:
            mapa = {}
            for loc in re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", pedir(sitemap, 3000000)):
                if "/noticias/" in loc:
                    mapa[loc.rstrip("/").rsplit("/", 1)[-1]] = loc
            canon, hechas = medio_canon(medio), 0
            dominio = re.sub(r"^https?://(www\.)?", "", sitemap).split("/")[0]
            # Primero las más recientes. Una nota ya revisada tiene el enlace directo del medio y no se vuelve a pedir.
            for i in range(len(cols["titulo"]) - 1, -1, -1):
                t, f = cols["titulo"][i], cols["fuente"][i]
                if hechas >= max_por_medio:
                    break
                if medio_canon(f) != canon or str(cols["imagen"][i]).startswith("https://") or dominio in str(cols["enlace"][i]):
                    continue
                dia = a_fecha(cols["fecha"][i])
                if dia is None or (hoy - dia).days > 2:
                    continue
                s = slug(t)
                url = mapa.get(s) or next((u for k, u in mapa.items() if len(s) >= 30 and (k.startswith(s[:60]) or s.startswith(k[:60]))), None)
                if not url:
                    continue
                hechas += 1
                try:
                    img = og_image(url)
                except Exception:
                    continue
                MEDIOS_DIRECTOS[clave_nota(t, f)] = (img or SIN_IMAGEN, url)
                total += 1 if img else 0
                time.sleep(0.4)
        except Exception as e:  # un medio caído nunca tumba la carga
            print(f"Mapa del sitio de {medio} no disponible: {e}")
    print(f"Fotos encontradas en mapas del sitio: {total}")


def marcar_estado(libro, fila, proceso, detalle):
    """Latido para el tablero y para el vigilante de Apps Script: cuándo corrió por última vez cada proceso."""
    hoja = obtener_hoja(libro, HOJA_ESTADO, COL_ESTADO)
    ahora = datetime.now(ZONA).strftime("%Y-%m-%d %H:%M:%S")
    hoja.update(values=[[proceso, ahora, str(detalle)[:250]]], range_name=f"A{fila}:C{fila}",
                value_input_option=ValueInputOption.raw)


def parte_google(cols, hoy, dias=7):
    """Cuántas noticias de los últimos días llegan solo por Google Noticias (su enlace sigue siendo de Google).
    Es la medida para apagar esa fuente: su robots.txt no permite leerla. Ver GUIA.md."""
    desde = hoy - timedelta(days=dias)
    total = google = 0
    for f, e in zip(cols["fecha"], cols["enlace"]):
        d = a_fecha(f)
        if d is None or d < desde:
            continue
        total += 1
        google += "news.google.com/" in str(e)
    return google, total, round(100 * google / total, 1) if total else 0.0


def guardar_catalogo(libro):
    """Publica la taxonomía para el tablero. Solo escribe si cambió."""
    filas = [COL_CATALOGO]
    for grupo, focos in cat.GRUPOS.items():
        for foco in focos:
            for sub in cat.CONSULTAS[foco]:
                filas.append([grupo, cat.COLOR_GRUPO[grupo], foco, sub, ", ".join(p.replace("\\b", "") for p in cat.PALABRAS_SUBCAT[sub][:12])])
    hoja = obtener_hoja(libro, HOJA_CATALOGO, COL_CATALOGO)
    if hoja.get_all_values() != filas:
        hoja.update(values=filas, range_name="A1")
        hoja.batch_clear([f"A{len(filas) + 1}:E{len(filas) + 2000}"])
        print(f"Catálogo actualizado: {len(filas) - 1} subtemas")


class ClienteSheetsSeguro(gspread.http_client.HTTPClient):
    """Cliente de Google Sheets que reintenta cuando el error es pasajero: cuota por minuto (429), tiempo
    agotado (408), fallas del servidor (500, 502, 503, 504) o la conexión que se cae. Cualquier otro error
    (permiso, rango mal escrito) se lanza de inmediato. Espera 2, 5, 10, 20 y 30 segundos: a lo sumo
    unos 67 segundos, muy por debajo del tope de 15 minutos del flujo. Si un reintento repite una fila
    que sí alcanzó a guardarse, reparar() la quita en la siguiente carga (mismo id)."""

    REINTENTAR = {408, 429, 500, 502, 503, 504}
    ESPERAS = (2, 5, 10, 20, 30)

    def request(self, *args, **kwargs):
        for intento, espera in enumerate(self.ESPERAS + (None,), start=1):
            try:
                return super().request(*args, **kwargs)
            except gspread.exceptions.APIError as e:
                codigo = getattr(getattr(e, "response", None), "status_code", None)
                if codigo not in self.REINTENTAR or espera is None:
                    raise
                motivo = f"código {codigo}"
            except (ConnectionError, TimeoutError, OSError) as e:
                if espera is None:
                    raise
                motivo = type(e).__name__
            print(f"Sheets dio un error pasajero ({motivo}); reintento {intento} en {espera} s")
            time.sleep(espera)


def conectar():
    credenciales = json.loads(os.environ["GOOGLE_CREDENTIALS"])
    cliente = gspread.service_account_from_dict(credenciales, http_client=ClienteSheetsSeguro)
    cliente.set_timeout(60)  # ninguna llamada a Sheets se queda colgada más de un minuto
    return cliente.open_by_key(os.environ["SHEET_ID"])


def main():
    noticias = recolectar()
    if not noticias:
        print("No se obtuvieron noticias. Se cancela la escritura.")
        return
    libro = conectar()
    hoja_n = obtener_hoja(libro, HOJA_NOTICIAS, COL_NOTICIAS)
    hoja_p = obtener_hoja(libro, HOJA_PALABRAS, COL_PALABRAS)
    guardar_catalogo(libro)
    preparar_hoja(hoja_n, os.environ.get("MODO", "normal").strip() or "normal")
    cols = leer_columnas(hoja_n)
    cols = reparar(hoja_n, cols)
    ahora = datetime.now(ZONA)
    hoy = ahora.date()
    vencidas = sum(1 for f in cols["fecha"] if (a_fecha(f) or hoy) < hoy - timedelta(days=DIAS_RETENCION))
    # De madrugada, o antes si se acumuló mucho, para no mover filas a cada rato mientras la gente consulta.
    if (ahora.hour == 3 and ahora.minute < 30) or vencidas > 4000:
        cols = depurar(hoja_n, cols)
    antes = len(cols["id"])
    guardar_noticias(hoja_n, noticias, cols)
    fotos_por_sitemap(leer_columnas(hoja_n))
    # La vía rápida pudo agregar filas mientras tanto: se relee para que cada foto caiga en su fila.
    cols = leer_columnas(hoja_n)
    poner_fotos_existentes(hoja_n, cols)
    nuevos = {}
    try:
        nuevos = enlaces_propios(cols)
    except Exception as e:
        print(f"Enlaces propios no disponibles: {type(e).__name__}: {str(e)[:200]}")
    try:
        fotos_pendientes(hoja_n, cols, nuevos)
    except Exception as e:  # las fotos nunca tumban la carga
        print(f"Fotos pendientes no disponibles: {type(e).__name__}: {str(e)[:200]}")
    auditar(hoja_n, len(cols["id"]))
    actualizar_palabras(cols, hoja_p)
    marcar_estado(libro, 2, "noticias", f"{len(cols['id']) - antes} nuevas · {len(cols['id'])} en la hoja")
    try:
        g, n, pct = parte_google(cols, hoy)
        marcar_estado(libro, 9, "google", f"{pct} % con enlace de Google Noticias · {g} de {n} en 7 días")
    except Exception as e:  # la medida nunca tumba la carga
        print(f"Medida de Google Noticias no disponible: {e}")


if __name__ == "__main__":
    main()
