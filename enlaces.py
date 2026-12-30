"""Dirección propia de las notas que solo llegan por Google Noticias.

Esas notas traen un enlace de Google, no el del medio: por eso no se les puede leer la foto y el lector da un salto de más.
Google sí dice cuál es el sitio del medio. Aquí se lee la portada de ese sitio, y los mapas de noticias que anuncia en su
robots.txt, y se busca el mismo titular. No se sigue ni se descifra el enlace de Google.

Reglas: se respeta el robots.txt, cada sitio se lee de a una página y solo se acepta una dirección del mismo sitio cuyo
titular coincide. Ante la duda no se cambia nada.
"""
import html
import re
import time
import unicodedata
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

HILOS = 24
PAUSA = 0.35
PAGINAS = 4       # por sitio: la portada y hasta tres mapas o canales
# Sitios cuyo canal no trae todo lo que publican: lo que falta sí está en estas secciones (revisados el 30 dic 2026).
SECCIONES = {
    "pulzo.com": ["/nacion", "/economia", "/mundo", "/nacion/bogota", "/nacion/medellin"],
    "noticiascaracol.com": ["/golcaracol", "/futbol"],
    "cali.gov.co": ["/publicaciones/"],
    "colombia.com": ["/futbol/", "/actualidad/"],
}
SIN_LEER = {}     # sitio: por qué no se pudo leer en la última pasada
TOPE = 2500000
_VACIAS = set("de la el en y a los las del un una que por con para se su al es lo como mas no o e tras ante sobre sin".split())
_RX_A = re.compile(r"<a\b[^>]*?\bhref\s*=\s*(?:\"([^\"]*)\"|'([^']*)')[^>]*>(.*?)</a>", re.I | re.S)
_RX_NO = re.compile(r"\.(?:jpe?g|png|webp|gif|svg|pdf|mp3|mp4|css|js)$|/(?:tag|tags|autor|author|category|categoria|buscar|search)/", re.I)


def plano(t):
    t = unicodedata.normalize("NFKD", html.unescape(str(t)).lower())
    t = "".join(ch for ch in t if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9ñ ]", " ", t)).strip()


def palabras(t):
    return {p for p in plano(t).split() if p not in _VACIAS and (len(p) > 2 or p.isdigit())}


def sitio(url):
    """Dominio sin www, para comparar."""
    return re.sub(r"^www\.", "", urllib.parse.urlsplit(url).netloc.lower().split(":")[0])


def propia(url, dominio):
    s = sitio(url)
    return bool(dominio) and (s == dominio or s.endswith("." + dominio))


def limpia(url):
    """https, sin fragmento ni marcas de campaña, y con los acentos codificados."""
    p = urllib.parse.urlsplit(html.unescape(url).strip())
    q = "&".join(x for x in p.query.split("&") if x and not re.match(r"(?:utm_\w+|fbclid|gclid|redirect|ref)=", x, re.I))
    return urllib.parse.quote(urllib.parse.urlunsplit(("https", p.netloc, p.path, q, "")), safe="%/:=&?~+!$,;'@()*[]")


def notas_de(texto, base, dominio):
    """[(url, titular)] de una portada, un RSS o un mapa de noticias."""
    salida = []
    if re.search(r"<(?:urlset|rss|feed)\b", texto[:3000], re.I):
        for b in re.findall(r"<(?:url|item|entry)\b[^>]*>(.*?)</(?:url|item|entry)>", texto, re.S):
            u = re.search(r"<loc>\s*(?:<!\[CDATA\[)?\s*([^<\s\]]+)", b) or re.search(r"<link>\s*(?:<!\[CDATA\[)?\s*([^<\s\]]+)", b) or re.search(r"<link[^>]+href=[\"']([^\"']+)", b)
            t = re.search(r"<(?:news:)?title[^>]*>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*</(?:news:)?title>", b, re.S)
            if u:
                salida.append((u.group(1), t.group(1) if t else ""))
    else:
        for a, b, dentro in _RX_A.findall(texto):
            salida.append((urllib.parse.urljoin(base, html.unescape(a or b).strip()), re.sub(r"<[^>]+>", " ", dentro)))
    buenas = {}
    for u, t in salida:
        if not u.startswith(("http://", "https://")) or not propia(u, dominio):
            continue
        ruta = urllib.parse.urlsplit(u).path
        if len(ruta) < 12 or _RX_NO.search(ruta):
            continue
        u = limpia(u)
        buenas[u] = max(buenas.get(u, ""), plano(t), key=len)
    return list(buenas.items())


def emparejar(titulares, notas):
    """{titular: url}. Vale el mismo titular o, si la portada no lo trae, una dirección hecha con sus mismas palabras."""
    salida, por_texto = {}, {}
    for u, t in notas:
        if len(t) >= 25:
            por_texto.setdefault(t, u)
    slugs = [(u, palabras(re.sub(r"[-_/.]", " ", urllib.parse.unquote(urllib.parse.urlsplit(u).path).rstrip("/").rsplit("/", 1)[-1]))) for u, _ in notas]
    for titular in titulares:
        t = plano(titular)
        if len(t) < 25:
            continue
        u = por_texto.get(t)
        if not u and len(t) >= 35:
            u = next((x for texto, x in por_texto.items() if t in texto), None)
        if not u:
            mias, mejor = palabras(titular), (0, None)
            for x, s in slugs:
                s = {p for p in s if not (p.isdigit() and len(p) > 4)}  # el número de la nota no cuenta
                comun = len(s & mias)
                if comun >= 5 and comun >= .85 * len(s) and comun >= .6 * len(mias) and comun > mejor[0]:
                    mejor = (comun, x)
            u = mejor[1]
        if u:
            salida[titular] = u
    return salida


_RX_PROPIO = re.compile(r"(?<!^)(?<![.:!?¡¿\"“«‘'] )(?<![\"“«‘'¡¿])\b[A-ZÁÉÍÓÚÑ][\wáéíóúñ]+")


def parecidos(titulares, notas):
    """{titular: url} cuando el medio publicó la misma nota con el titular algo cambiado. `notas` son [(url, titular)] del
    mismo medio. Exige siete de cada diez palabras en común, los mismos números y que ningún nombre propio se contradiga
    («pico y placa en Bogotá» no es «pico y placa en Medellín»). Si hay dos candidatas parecidas, no se elige ninguna."""
    fichas = [(u, palabras(t), set(re.findall(r"\d+", plano(t))), {plano(p) for p in _RX_PROPIO.findall(t)}) for u, t in notas]
    salida = {}
    for titular in titulares:
        mias, nums, propios = palabras(titular), set(re.findall(r"\d+", plano(titular))), {plano(p) for p in _RX_PROPIO.findall(titular)}
        if len(mias) < 6:
            continue
        puntos = []
        for u, suyas, sn, sp in fichas:
            comun = len(mias & suyas)
            if comun < 5 or comun < .7 * min(len(mias), len(suyas)) or comun < .5 * max(len(mias), len(suyas)):
                continue
            if nums - sn and sn - nums or (propios - suyas) and (sp - mias):
                continue
            puntos.append((comun, u))
        puntos.sort(reverse=True)
        if puntos and (len(puntos) == 1 or puntos[1][1] == puntos[0][1] or puntos[0][0] - puntos[1][0] >= 2):
            salida[titular] = puntos[0][1]
    return salida


def paginas(raiz, pedir):
    """Portada y mapas de noticias o canales que el propio sitio anuncia, o sus secciones si están anotadas."""
    lista = [raiz + "/"]
    if sitio(raiz) in SECCIONES:
        return lista + [raiz + s for s in SECCIONES[sitio(raiz)]]
    try:
        for m in re.findall(r"(?im)^\s*sitemap:\s*(\S+)", pedir(raiz + "/robots.txt", 300000)):
            if re.search(r"news|noticia|latest", m, re.I) and m.startswith("http"):
                lista.append(m)
    except Exception:
        pass
    # Primero las secciones del país: es lo que más llega solo por Google Noticias.
    return [lista[0]] + sorted(lista[1:], key=lambda u: "nacion" not in u)[:PAGINAS - 1]


def buscar(pendientes, segundos, permitido, pedir):
    """pendientes: {página del medio: [titulares]}. Devuelve {(página, titular): url}."""
    fin = time.monotonic() + segundos
    SIN_LEER.clear()

    def leer(par):
        origen, titulares = par
        p = urllib.parse.urlsplit(origen)
        raiz, dominio, hallado, faltan = f"https://{p.netloc}", sitio(origen), {}, list(titulares)
        for n, u in enumerate(paginas(raiz, pedir)):
            if not faltan or time.monotonic() > fin:
                break
            try:
                if not permitido(u):
                    continue
                if n:
                    time.sleep(PAUSA)
                texto = pedir(u, TOPE)
                if "<sitemapindex" in texto[:3000]:
                    hijo = re.search(r"<loc>\s*([^<\s]+)", texto)
                    if not hijo or not propia(hijo.group(1), dominio) or not permitido(hijo.group(1)):
                        continue
                    texto = pedir(html.unescape(hijo.group(1)), TOPE)
                nuevos = emparejar(faltan, notas_de(texto, u, dominio))
            except Exception as ex:  # un sitio con problemas no frena a los demás
                if not n:
                    SIN_LEER[dominio] = f"{type(ex).__name__} {getattr(ex, 'code', '')}".strip()
                continue
            hallado.update(nuevos)
            faltan = [t for t in faltan if t not in nuevos]
        return {(origen, t): u for t, u in hallado.items()}

    salida = {}
    with ThreadPoolExecutor(max_workers=HILOS) as hilos:
        for parte in hilos.map(leer, pendientes.items()):
            salida.update(parte)
    return salida
