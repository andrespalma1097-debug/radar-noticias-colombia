"""Recupera notas de días en que el radar todavía no existía, desde los archivos abiertos de GDELT.

GDELT (https://www.gdeltproject.org/) lee medios de todo el mundo y publica cada 15 minutos un archivo con la dirección, el
medio, la hora y el titular de cada nota. Sus condiciones permiten usarlo y volverlo a publicar citando el proyecto y su sitio.
De allí se toman solo las notas de los medios verificados del radar y pasan por las mismas reglas de tema, lugar y gravedad.

No son las mismas notas que contó el histórico, que salieron de una búsqueda: son otras fuentes y otra cantidad. Por eso cada
día recuperado queda anotado en indice.json, en «recuperados». Lo que el radar ya había guardado nunca se quita ni se cambia.

Uso: DESDE=2026-10-11 HASTA=2026-12-08 python recuperar.py     (PROBAR=si lee cuatro archivos y no guarda nada)
"""
import collections
import concurrent.futures
import datetime
import gzip
import html
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
import zipfile
from urllib.parse import urlsplit

import archivo
import catalogos as cat
import noticias_etl as etl

BASE = "http://data.gdeltproject.org/gdeltv2/{}.translation.gkg.csv.zip"
UA = "RadarNoticiasColombia/1.0 (+https://github.com/andrespalma1097-debug/radar-noticias-colombia)"
BOGOTA = datetime.timedelta(hours=-5)
TITULO, HORA = re.compile(r"<PAGE_TITLE>(.*?)</PAGE_TITLE>", re.S), re.compile(r"<PAGE_PRECISEPUBTIMESTAMP>(\d{14})<")
CORTE = re.compile(r"^(.*\S)\s+[|\-–—»:•]+\s+(\S.*)$")

# Sitio de cada medio, como quedó en las notas que el radar guarda con dirección propia.
SITIOS = {
    "caracol.com.co": "Caracol Radio", "semana.com": "Semana", "eltiempo.com": "El Tiempo", "minuto30.com": "Minuto30",
    "elheraldo.co": "El Heraldo", "diariodelsur.com.co": "Diario del Sur", "diariodelcauca.com.co": "Diario del Cauca",
    "bluradio.com": "Blu Radio", "elespectador.com": "El Espectador", "lafm.com.co": "La FM", "diariolalibertad.com": "Diario La Libertad",
    "hoydiariodelmagdalena.com.co": "hoy diario del magdalena", "portafolio.co": "Portafolio", "larepublica.co": "LaRepublica.co",
    "vanguardia.com": "Vanguardia", "publimetro.co": "Publimetro Colombia", "noticiasrcn.com": "Noticias RCN",
    "elcolombiano.com": "El Colombiano", "eluniversal.com.co": "Eluniversal.com.co", "elpais.com.co": "El País Cali",
    "elnuevosiglo.com.co": "El Nuevo Siglo", "pulzo.com": "Pulzo", "valoraanalitik.com": "Valora Analitik", "larazon.co": "LA RAZÓN.CO",
    "laopinion.co": "La Opinión Cúcuta", "laopinion.com.co": "La Opinión Cúcuta", "kienyke.com": "Kienyke",
    "elnuevodia.com.co": "El Nuevo Dia (Colombia)", "elmeridiano.co": "El Meridiano", "diariodelnorte.net": "Diario del Norte",
    "cambiocolombia.com": "CAMBIO Colombia", "noticiascaracol.com": "Noticias Caracol", "telemedellin.tv": "Telemedellín",
    "las2orillas.co": "Las2orillas", "90minutos.co": "Noticiero 90 Minutos", "elfrente.com.co": "El Frente",
    "boyaca7dias.com.co": "Boyacá 7 Días", "occidente.co": "Diario Occidente", "teleantioquia.co": "Teleantioquia",
    "hsbnoticias.com": "HSB Noticias", "chicanoticias.com": "Chica Noticias", "forbes.co": "Forbes Colombia",
    "lasillavacia.com": "La Silla Vacía", "tolimaonline.com": "Tolima Online", "h13n.com": "Hora 13 Noticias",
    "guajiranews.com": "Guajira News", "cartagenaactualidad.com": "Cartagena Actualidad", "canal1.com.co": "Canal 1",
    "opanoticias.com": "Opa Noticias", "citytv.eltiempo.com": "City Tv", "ecosdelcombeima.com": "Ecos del Combeima",
    "lapatria.com": "La Patria", "zonacero.com": "Zona Cero", "rtvcnoticias.com": "RTVC Noticias", "radiosantafe.com": "Radio Santa Fe",
    "elinformador.com.co": "EL INFORMADOR - Santa Marta, Colombia", "corrillos.com.co": "Corrillos",
    "asuntoslegales.com.co": "Asuntos Legales", "eldiario.com.co": "El Diario - Noticias Pereira, Colombia y el Mundo",
    "360radio.com.co": "360 Radio", "proclamadelpacifico.com": "Proclama del Pacífico", "mioriente.com": "MiOriente",
    "seguimiento.co": "Seguimiento.co", "cronicadelquindio.com": "Crónica del Quindio", "elquindiano.com": "El Quindiano",
    "bcnoticias.com.co": "BC Noticias Manizales", "agronegocios.co": "Agronegocios", "bogota.gov.co": "Bogota.gov.co",
    "santamartaaldia.co": "Santa Marta al Día", "lalenguacaribe.co": "La Lengua Caribe", "lanacion.com.co": "La Nación (Neiva)",
    "diariodelhuila.com": "Diario del Huila", "impactotic.co": "Impacto TIC", "elolfato.com": "El Olfato", "eloriente.com": "ElOriente.com",
    "enter.co": "enter.co", "pagina10.com": "Página10", "cali.gov.co": "Alcaldía de Santiago de Cali", "lenteregional.com": "Lente Regional",
    "prensalibrecasanare.com": "Prensa Libre Casanare", "elcronista.co": "El Cronista", "contextoganadero.com": "CONtexto ganadero",
    "periodicodelmeta.com": "Periódico del Meta", "laguajirahoy.com": "La Guajira Hoy", "opinioncaribe.com": "Opinion Caribe",
    "canaltro.com": "Canal TRO", "radionacional.co": "Radio Nacional de Colombia", "wradio.com.co": "W Radio", "rcnradio.com": "RCN Radio",
    "elpilon.com.co": "El Pilón", "consultorsalud.com": "consultorsalud", "emisoraatlantico.com.co": "Emisora Atlántico 1070 AM",
    "choco7dias.com": "Chocó 7 días", "infobae.com": "Infobae",
}
# Medios de fuera con una sección de Colombia: solo entra esa sección.
SECCION = {"infobae.com": "/colombia/"}


def medio_de(url):
    p = urlsplit(url)
    h = (p.hostname or "").lower()
    while h:
        if h in SITIOS:
            return h if SECCION.get(h, "/") in p.path and len(p.path.strip("/")) > 12 else ""
        h = h.partition(".")[2]
    return ""


def leer_filas(texto):
    """[(sitio, url, titular, hora UTC AAAAMMDDHHMMSS, foto)] de las notas de medios verificados."""
    notas = []
    for linea in texto:
        c = linea.rstrip("\n").split("\t")
        if len(c) < 27:
            continue
        s = medio_de(c[4])
        t = TITULO.search(c[26]) if s else None
        if not t:
            continue
        visto, m = c[1], HORA.search(c[26])
        hora = m.group(1) if m else visto
        # La hora que declara la página solo vale si es de las 48 horas anteriores a cuando GDELT la leyó.
        try:
            d = (datetime.datetime.strptime(visto, "%Y%m%d%H%M%S") - datetime.datetime.strptime(hora, "%Y%m%d%H%M%S")).total_seconds()
        except ValueError:
            d = -1e9
        if d > 48 * 3600:
            continue
        titular = re.sub(r"\s+", " ", html.unescape(html.unescape(t.group(1)))).strip()
        notas.append((s, c[4], titular, hora if d >= -900 else visto, c[18] if c[18].startswith("https://") else ""))
    return notas


def leer_archivo(marca):
    """Notas de un archivo de 15 minutos, o None si no se pudo leer."""
    for n in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(BASE.format(marca), headers={"User-Agent": UA}), timeout=90) as r:
                datos = r.read()
            with zipfile.ZipFile(io.BytesIO(datos)) as z, z.open(z.namelist()[0]) as f:
                return leer_filas(io.TextIOWrapper(f, encoding="utf-8", errors="replace"))
        except urllib.error.HTTPError as ex:
            if ex.code == 404:
                return []
        except Exception:  # noqa: BLE001 - red o archivo cortado: se insiste
            pass
        time.sleep(3 * (n + 1))
    return None


def quitar_firmas(notas):
    """Quita del titular la firma del sitio («… | El Heraldo»). Es firma si es el nombre del medio o si el sitio la repite siempre."""
    colas, total = collections.Counter(), collections.Counter(n[0] for n in notas)
    for n in notas:
        m = CORTE.match(n[2])
        if m:
            colas[(n[0], m.group(2).lower())] += 1

    def limpio(sitio, t):
        for _ in range(3):
            m = CORTE.match(t)
            if not m:
                break
            k = colas[(sitio, m.group(2).lower())]
            if etl.medio_canon(m.group(2)) not in (etl.medio_canon(SITIOS[sitio]), etl.medio_canon(sitio)) and not (k >= 10 and k >= .05 * total[sitio]):
                break
            t = m.group(1)
        return t
    return [(s, u, limpio(s, t), h, f) for s, u, t, h, f in notas]


def fila(nota):
    """La nota en las veinte columnas del archivo diario, o None si el radar no la aceptaría."""
    sitio, url, titular, hora, foto = nota
    if len(titular.split()) < 4:
        return None
    pub = datetime.datetime.strptime(hora, "%Y%m%d%H%M%S").replace(tzinfo=datetime.timezone.utc)
    r = etl.armar({"link": url, "title": titular, "source": {"title": SITIOS[sitio]}}, "#", None, pub.astimezone(etl.ZONA))
    if not r:
        return None
    v = lambda k, n: str(r.get(k) or "")[:n]
    return [int(pub.timestamp() * 1000), v("categoria", 60), v("subcategoria", 80), v("titulo", 400), v("fuente", 80), v("actor", 80),
            int(r["criticidad"]), r["puntaje_sentimiento"], v("ambito", 30), v("depto_iso", 10), v("departamento", 60), v("ciudad", 80),
            r["lat"] or 0, r["lon"] or 0, v("palabras_clave", 200), url[:2000], v("grupo", 60), v("tipo_contenido", 20), v("tambien", 60), foto[:900]]


def dia_de(f):
    return (datetime.datetime.fromtimestamp(f[0] / 1000, datetime.timezone.utc) + BOGOTA).strftime("%Y-%m-%d")


def repartir(notas, desde, hasta):
    """{día: filas} sin repetidas. Una nota que se vuelve a leer otro día cuenta una vez, el primero."""
    dias, vistas = {}, set()
    for f in sorted(filter(None, map(fila, quitar_firmas(notas)))):
        clave, url, d = etl.clave_nota(f[3], f[4]), f[15].split("?")[0], dia_de(f)
        if clave in vistas or url in vistas:
            continue
        vistas |= {clave, url}
        if desde <= d <= hasta:
            dias.setdefault(d, []).append(f)
    return dias


def guardar(dias):
    """Suma lo recuperado a lo que ya hay. Las notas que el radar guardó quedan primero y sin cambios."""
    ind = archivo.leer("indice.json", {"dias": {}})
    rec = ind.setdefault("recuperados", {})
    resumen = {}
    for d, filas in sorted(dias.items()):
        p = archivo.CARPETA / "dias" / d[:4] / f"{d}.json.gz"
        if ind["dias"].get(d) and not p.exists():
            raise RuntimeError(f"{d}: hay un día guardado que no se pudo abrir; no se toca nada")
        hay = json.loads(gzip.decompress(p.read_bytes())) if p.exists() else []
        ya = {etl.clave_nota(f[3], f[4]) for f in hay} | {f[15].split("?")[0] for f in hay}
        nuevas = [f for f in filas if etl.clave_nota(f[3], f[4]) not in ya and f[15].split("?")[0] not in ya]
        todo = sorted(hay + nuevas, key=lambda f: f[0])
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(gzip.compress(json.dumps(todo, ensure_ascii=False, separators=(",", ":")).encode("utf-8"), 9, mtime=0))
        ind["dias"][d] = len(todo)
        rec[d] = rec.get(d, 0) + len(nuevas)
        resumen.setdefault(d[:4], {})[d] = archivo.resumir_dia(todo)
        print(f"{d}: {len(nuevas)} recuperadas, {len(todo)} en total", flush=True)
    archivo.cerrar(ind, resumen)


def main():
    desde, hasta = os.environ["DESDE"], os.environ["HASTA"]
    ini, fin = (datetime.datetime.strptime(x, "%Y-%m-%d") - BOGOTA for x in (desde, hasta))
    fin += datetime.timedelta(days=1, hours=6)   # lo publicado tarde en la noche se lee horas después
    marcas = [(ini + datetime.timedelta(minutes=15 * i)).strftime("%Y%m%d%H%M%S") for i in range(int((fin - ini).total_seconds() // 900))]
    probar = os.environ.get("PROBAR") == "si"
    if probar:
        marcas = marcas[60:64]
    t0, notas, malos = time.time(), [], 0
    with concurrent.futures.ProcessPoolExecutor(max_workers=8) as ex:
        for i, r in enumerate(ex.map(leer_archivo, marcas), 1):
            malos += r is None
            notas += r or []
            if i % 200 == 0 or i == len(marcas):
                print(f"{i} de {len(marcas)} archivos, {len(notas)} notas, {malos} sin leer, {time.time() - t0:.0f} s", flush=True)
    dias = repartir(notas, desde, hasta)
    buenas = sum(map(len, dias.values()))
    print(f"{len(notas)} leídas, {buenas} aceptadas en {len(dias)} días; medios:", collections.Counter(f[4] for fs in dias.values() for f in fs).most_common(40))
    print("Descartes:", etl.DESCARTES.most_common(12))
    if probar:
        for n in notas[:25]:
            print(" ·", n[0], n[3], n[2][:150])
        return 0
    if malos > .03 * len(marcas):
        print("Faltaron demasiados archivos: no se guarda nada")
        return 1
    guardar(dias)
    return 0


if __name__ == "__main__":
    sys.exit(main())
