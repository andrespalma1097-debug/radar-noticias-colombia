"""ETL de noticias para Looker Studio.

Lee Google Noticias por RSS y enriquece cada titular con subcategoría,
criticidad de 1 a 5, sentimiento, actor, ubicación y franja horaria.
Guarda todo en Google Sheets, listo para conectar a Looker Studio.

Las reglas viven en catalogos.py. Se ajustan allí sin tocar este archivo.

Variables de entorno:
    GOOGLE_CREDENTIALS  JSON completo de la cuenta de servicio.
    SHEET_ID            ID del Google Sheet de destino.
    MODO                normal (por defecto), reprocesar o reiniciar.
"""

import hashlib
import json
import os
import re
import sys
import time
import unicodedata
from collections import Counter
from datetime import date, datetime, timedelta, timezone
from urllib.parse import quote_plus
from zoneinfo import ZoneInfo

import feedparser
import gspread
from gspread.utils import ValueInputOption, ValueRenderOption

import catalogos as cat

ZONA = ZoneInfo("America/Bogota")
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
DIAS_RETENCION = 60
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
    if texto.startswith(("=", "+", "-", "@", "\t", "\r")):
        return "'" + texto
    return texto


def separar_fuente(entrada):
    titulo = entrada.get("title", "").strip()
    fuente = (entrada.get("source") or {}).get("title", "").strip()
    if fuente and titulo.endswith(" - " + fuente):
        titulo = titulo[: -len(fuente) - 3].strip()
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
    if not enlace or not titulo:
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
        if c.startswith("https://") and not re.search(r"logo|placeholder|default", c, re.I):
            return c[:900]
    return ""


def norm_titulo(t):
    t = unicodedata.normalize("NFKD", str(t).lower())
    t = "".join(ch for ch in t if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9 ]", "", re.sub(r"\s+", " ", t)).strip()[:90]


def leer_medios():
    """Notas de los canales RSS de medios verificados, con enlace directo y foto."""
    filas, limite, con_foto = [], datetime.now(ZONA) - timedelta(hours=36), 0
    for medio, url in cat.MEDIOS_RSS:
        try:
            feed = feedparser.parse(url, agent=UA)
        except Exception as ex:
            print(f"RSS {medio}: {ex}")
            continue
        for e in feed.entries[:100]:
            titulo = re.sub(r"\s+", " ", e.get("title", "")).strip()
            if len(titulo) < 25 or not e.get("link"):
                continue
            entrada = {"title": titulo, "link": e.get("link"), "source": {"title": medio},
                       "published_parsed": e.get("published_parsed") or e.get("updated_parsed")}
            if fecha_publicacion(entrada) < limite:
                continue
            fila = armar(entrada, "#medio", None)
            if fila:
                fila["_directa"] = True
                img = imagen_de_entrada(e)
                if img:
                    fila["imagen"] = img
                    con_foto += 1
                filas.append(fila)
        time.sleep(0.3)
    print(f"Notas de RSS de medios: {len(filas)} · con foto: {con_foto}")
    return filas


MEDIOS_DIRECTOS = {}


def recolectar():
    vistos, todas = set(), []
    por_categoria = Counter()
    lista = consultas_del_dia()
    respondieron = 0
    for categoria, subcat, consulta in lista:
        noticias = leer_consulta(categoria, subcat, consulta)
        time.sleep(0.3)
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
        por_titulo = {norm_titulo(n["titulo"]): n for n in todas}
        for nota in leer_medios():
            k = norm_titulo(nota["titulo"])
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

    nuevas = []
    for fila in filas[1:]:
        id_ = str(valor(fila, "id"))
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
        nuevas.append([reg[c] for c in COL_NOTICIAS])
    hoja.clear()
    hoja.resize(rows=max(1000, len(nuevas) + 500), cols=len(COL_NOTICIAS))
    hoja.update(
        values=[COL_NOTICIAS] + nuevas, range_name="A1",
        value_input_option=ValueInputOption.user_entered,
    )
    hoja.freeze(rows=1)
    print(f"{etiqueta}: {len(nuevas)} filas")


def preparar_hoja(hoja, modo):
    """modo: normal, reprocesar (recalcula todo) o reiniciar (borra y recarga)."""
    if modo == "reiniciar":
        hoja.clear()
        hoja.resize(rows=1000, cols=len(COL_NOTICIAS))
        hoja.update(values=[COL_NOTICIAS], range_name="A1")
        hoja.freeze(rows=1)
        print("Hoja reiniciada")
        return
    filas = hoja.get_all_values(value_render_option=ValueRenderOption.unformatted)
    if not filas:
        hoja.update(values=[COL_NOTICIAS], range_name="A1")
    elif filas[0] != COL_NOTICIAS:
        reescribir(hoja, filas, "Migración al esquema nuevo")
    elif modo == "reprocesar":
        reescribir(hoja, filas, "Reproceso con las reglas actuales")


def auditar(hoja):
    """Cuenta celdas vacías. Si hay alguna, recalcula toda la hoja para repararla."""
    filas = hoja.get_all_values(value_render_option=ValueRenderOption.unformatted)
    vacias = sum(
        1 for fila in filas[1:]
        for i in range(len(COL_NOTICIAS))
        if i >= len(fila) or fila[i] == "" or fila[i] is None
    )
    print(f"Auditoría: {len(filas) - 1} filas, {vacias} celdas vacías")
    if vacias and filas[0] == COL_NOTICIAS:
        reescribir(hoja, filas, "Reparación de celdas vacías")


def depurar(hoja, dias=DIAS_RETENCION):
    """Quita noticias de más de `dias` días para que la hoja no crezca sin límite."""
    filas = hoja.get_all_values(value_render_option=ValueRenderOption.unformatted)
    if len(filas) < 2 or filas[0] != COL_NOTICIAS:
        return
    i_fecha = COL_NOTICIAS.index("fecha")
    hoy = datetime.now(ZONA).date()
    limite = hoy - timedelta(days=dias)
    conservar = [filas[0]] + [
        f for f in filas[1:]
        if (a_fecha(f[i_fecha] if i_fecha < len(f) else "") or hoy) >= limite
    ]
    if len(conservar) < len(filas):
        reescribir(hoja, conservar, f"Depuración de noticias de más de {dias} días")
    else:
        print("Depuración: nada que quitar")


def guardar_noticias(hoja, noticias):
    existentes = set(hoja.col_values(1)[1:])
    titulos = {norm_titulo(t) for t in hoja.col_values(COL_NOTICIAS.index("titulo") + 1)[1:]}
    # Una nota directa del medio cuyo titular ya está en la hoja no se repite: solo aporta foto y enlace.
    nuevas = [n for n in noticias if n["id"] not in existentes and not (n.get("_directa") and norm_titulo(n["titulo"]) in titulos)]
    if nuevas:
        filas = [[n[c] for c in COL_NOTICIAS] for n in nuevas]
        hoja.append_rows(filas, value_input_option=ValueInputOption.user_entered)
    print(f"Filas nuevas guardadas: {len(nuevas)}")
    return len(nuevas)


def poner_fotos_existentes(hoja):
    """Filas que ya estaban en la hoja: si su titular llegó hoy por el RSS del medio,
    se les pone la foto y el enlace directo."""
    if not MEDIOS_DIRECTOS:
        return
    filas = hoja.get_all_values(value_render_option=ValueRenderOption.unformatted)
    if len(filas) < 2 or filas[0] != COL_NOTICIAS:
        return
    i_t, i_e, i_i = COL_NOTICIAS.index("titulo"), COL_NOTICIAS.index("enlace"), COL_NOTICIAS.index("imagen")
    enl, img, cambios = [], [], 0
    for f in filas[1:]:
        f = f + [""] * (len(COL_NOTICIAS) - len(f))
        e, i = f[i_e], f[i_i] or SIN_IMAGEN
        d = MEDIOS_DIRECTOS.get(norm_titulo(f[i_t]))
        if d and (not str(i).startswith("https://") and d[0] != SIN_IMAGEN or e != d[1]):
            if d[0] != SIN_IMAGEN:
                i = d[0]
            e = d[1]
            cambios += 1
        enl.append([e])
        img.append([i])
    if cambios:
        col = lambda n: gspread.utils.rowcol_to_a1(1, n + 1).rstrip("1")
        hoja.batch_update([
            {"range": f"{col(i_e)}2:{col(i_e)}{len(filas)}", "values": enl},
            {"range": f"{col(i_i)}2:{col(i_i)}{len(filas)}", "values": img},
        ], value_input_option=ValueInputOption.raw)
    print(f"Fotos y enlaces directos en filas existentes: {cambios}")


def actualizar_palabras(hoja_noticias, hoja_palabras):
    filas = hoja_noticias.get_all_values(value_render_option=ValueRenderOption.unformatted)
    if len(filas) < 2:
        return
    cab = filas[0]
    i_fecha = cab.index("fecha")
    i_cat = cab.index("categoria")
    i_pal = cab.index("palabras_clave")
    limite = datetime.now(ZONA).date() - timedelta(days=DIAS_PALABRAS - 1)

    conteo = {}
    for fila in filas[1:]:
        if len(fila) <= i_pal:
            continue
        dia = a_fecha(fila[i_fecha])
        if dia is None or dia < limite:
            continue
        for palabra in str(fila[i_pal]).split(", "):
            if palabra:
                conteo.setdefault(fila[i_cat], Counter())[palabra] += 1

    salida = [COL_PALABRAS]
    for categoria in cat.CONSULTAS:
        for palabra, n in conteo.get(categoria, Counter()).most_common(TOP_PALABRAS):
            salida.append([categoria, palabra, n])
    hoja_palabras.clear()
    hoja_palabras.update(values=salida, range_name="A1")
    print(f"Palabras actualizadas: {len(salida) - 1}")


def guardar_catalogo(libro):
    """Publica la taxonomía para el tablero. Solo escribe si cambió."""
    filas = [COL_CATALOGO]
    for grupo, focos in cat.GRUPOS.items():
        for foco in focos:
            for sub in cat.CONSULTAS[foco]:
                filas.append([grupo, cat.COLOR_GRUPO[grupo], foco, sub, ", ".join(p.replace("\\b", "") for p in cat.PALABRAS_SUBCAT[sub][:12])])
    hoja = obtener_hoja(libro, HOJA_CATALOGO, COL_CATALOGO)
    if hoja.get_all_values() != filas:
        hoja.clear()
        hoja.update(values=filas, range_name="A1")
        print(f"Catálogo actualizado: {len(filas) - 1} subtemas")


def conectar():
    credenciales = json.loads(os.environ["GOOGLE_CREDENTIALS"])
    cliente = gspread.service_account_from_dict(credenciales)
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
    guardar_noticias(hoja_n, noticias)
    poner_fotos_existentes(hoja_n)
    ahora = datetime.now(ZONA)
    if ahora.hour == 3 and ahora.minute < 30:
        depurar(hoja_n)
    auditar(hoja_n)
    actualizar_palabras(hoja_n, hoja_p)


if __name__ == "__main__":
    main()
