"""Foto de portada de las notas que llegan sin ella.

Muchos medios no mandan la foto en su RSS ni en su mapa de noticias, pero sí la declaran en la página de la nota con la
etiqueta og:image, la misma que leen WhatsApp y las redes sociales para armar la vista previa. Aquí se lee esa etiqueta.

Reglas:
    · Se respeta el robots.txt de cada sitio y se identifica como RadarNoticias.
    · Un sitio se lee de a una página, con pausa. Sitios distintos van en paralelo.
    · Solo se baja el encabezado de la página, nunca la nota ni la foto: el tablero muestra la foto desde el medio.
    · Hay un tope de tiempo. Lo que no alcanza queda para la siguiente vuelta.
    · Una imagen repetida en varias notas del mismo medio es su logo o su portada genérica, y no se usa.
"""
import html
import re
import time
import urllib.parse
import urllib.request
import zlib
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

REVISADA = "revisada"  # la página se leyó y no declara una foto propia: no se vuelve a pedir
HILOS = 24
PAUSA = 0.35           # segundos entre páginas del mismo sitio
TOPE = 400000          # bytes: el encabezado casi siempre cabe en los primeros 100 KB
FALLOS = 3             # fallos seguidos con los que se deja un sitio por esta vuelta

# «logo» y «default» como palabra suelta o nombre de archivo. Así no se pierden /sites/default/files/ ni «psicologo».
_RX_GENERICA = re.compile(r"(?<![a-z])(?:logo|logos|logotipo|placeholder|favicon)(?![a-z])"
                          r"|/(?:default|no|sin)[-_]?(?:image|img|imagen|foto|share|og|thumbnail)?\d*\.(?:png|jpe?g|webp|gif|svg)", re.I)
_RX_META = re.compile(r"<meta\b[^>]*>", re.I)
_RX_ATR = re.compile(r"""([a-z:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))""", re.I)
_ORDEN = ("og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src")


def generica(url):
    return bool(_RX_GENERICA.search(url or ""))


def de_pagina(pagina, base):
    """La foto que declara la página, o «» si no declara una utilizable."""
    vistas = {}
    for tag in _RX_META.findall(pagina):
        a = {k.lower(): b or c or d for k, b, c, d in _RX_ATR.findall(tag)}
        nombre = (a.get("property") or a.get("name") or "").strip().lower()
        if nombre in _ORDEN and a.get("content") and nombre not in vistas:
            vistas[nombre] = a["content"]
    for nombre in _ORDEN:
        u = html.unescape(vistas.get(nombre, "")).strip()
        if not u:
            continue
        u = urllib.parse.urljoin(base, u)
        if u.startswith("http://"):
            u = "https://" + u[7:]
        if u.startswith("https://") and not re.search(r"[\s\"'<>]", u) and len(u) <= 900 and not generica(u):
            return u
    return ""


def encabezado(url, agente, espera=8):
    """Baja la página solo hasta </head>."""
    req = urllib.request.Request(url, headers={"User-Agent": agente, "Accept": "text/html"})
    with urllib.request.urlopen(req, timeout=espera) as r:
        zip_ = zlib.decompressobj(47) if (r.headers.get("Content-Encoding") or "").lower() in ("gzip", "deflate") else None
        datos, leidos = b"", 0
        while leidos < TOPE:
            parte = r.read(32768)
            if not parte:
                break
            leidos += len(parte)
            datos += zip_.decompress(parte) if zip_ else parte
            if b"</head" in datos[-(len(parte) * 12 + 16):].lower():
                break
        return datos.decode("utf-8", "replace")


def candidata(enlace):
    e = str(enlace or "")
    return e.startswith("https://") and not re.match(r"https://(?:news\.google\.com|(?:www\.|m\.)?youtube\.com|youtu\.be)/", e)


def buscar(enlaces, segundos, permitido, agente, leer=encabezado):
    """{enlace: foto o «»}. Un enlace que no aparece no se alcanzó a leer o falló: se intenta otra vez después."""
    fin, sitios, salida = time.monotonic() + segundos, {}, {}
    for u in dict.fromkeys(x for x in enlaces if candidata(x)):
        sitios.setdefault(urllib.parse.urlsplit(u).netloc.lower(), []).append(u)

    def sitio(urls):
        hallado, seguidos = {}, 0
        for n, u in enumerate(urls):
            if time.monotonic() > fin or seguidos >= FALLOS:
                break
            try:
                if not permitido(u):
                    hallado[u] = ""
                    continue
                if n:
                    time.sleep(PAUSA)
                hallado[u] = de_pagina(leer(u, agente), u)
                seguidos = 0
            except Exception as ex:  # un sitio con problemas no frena a los demás
                seguidos += 1
                if getattr(ex, "code", 0) in (404, 410):
                    hallado[u], seguidos = "", 0
        veces = Counter(re.sub(r"[?#].*", "", f) for f in hallado.values() if f)
        for u, f in hallado.items():
            if f and veces[re.sub(r"[?#].*", "", f)] >= 3:
                hallado[u] = ""
        return hallado

    with ThreadPoolExecutor(max_workers=HILOS) as hilos:
        for parte in hilos.map(sitio, sitios.values()):
            salida.update(parte)
    return salida
