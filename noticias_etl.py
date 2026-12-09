"""ETL de noticias por categoría.

Lee Google Noticias por RSS, limpia y deduplica los titulares y los guarda
en Google Sheets para consumirlos desde Looker Studio.

Variables de entorno:
    GOOGLE_CREDENTIALS  JSON completo de la cuenta de servicio.
    SHEET_ID            ID del Google Sheet de destino.
"""

import hashlib
import json
import os
import re
from collections import Counter
from datetime import date, datetime, timedelta, timezone
from urllib.parse import quote_plus
from zoneinfo import ZoneInfo

import feedparser
import gspread
from gspread.utils import ValueInputOption, ValueRenderOption

ZONA = ZoneInfo("America/Bogota")
URL_RSS = "https://news.google.com/rss/search?q={q}+when:2d&hl=es-419&gl=CO&ceid=CO:es-419"

CATEGORIAS = {
    "Educación": ["educación Colombia", "universidades Colombia", "colegios Colombia"],
    "Economía": ["economía Colombia", "dólar Colombia", "inflación Colombia"],
    "Tecnología": ["tecnología Colombia", "inteligencia artificial", "startups Colombia"],
    "Seguridad": ["seguridad Colombia", "orden público Colombia", "ciberseguridad Colombia"],
}

HOJA_NOTICIAS = "NOTICIAS"
HOJA_PALABRAS = "PALABRAS"
COL_NOTICIAS = [
    "id", "publicado", "fecha", "hora", "categoria",
    "titulo", "fuente", "enlace", "palabras_clave",
]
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


def quitar_tildes(texto):
    tabla = str.maketrans("áéíóúü", "aeiouu")
    return texto.translate(tabla)


def palabras_clave(titulo, maximo=5):
    palabras = [p for p in TOKEN.findall(titulo.lower())]
    palabras = [p for p in palabras if quitar_tildes(p) not in STOPWORDS]
    return [p for p, _ in Counter(palabras).most_common(maximo)]


def texto_seguro(texto):
    """Evita que Sheets interprete un titular como fórmula."""
    texto = (texto or "").strip()
    if texto.startswith(("=", "+", "-", "@")):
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


def leer_categoria(categoria, consultas):
    noticias = []
    for consulta in consultas:
        url = URL_RSS.format(q=quote_plus(consulta))
        feed = feedparser.parse(url)
        if not feed.entries:
            print(f"  sin resultados: {consulta}")
            continue
        for entrada in feed.entries:
            enlace = entrada.get("link", "")
            if not enlace:
                continue
            titulo, fuente = separar_fuente(entrada)
            if not titulo:
                continue
            publicado = fecha_publicacion(entrada)
            noticias.append({
                "id": hashlib.sha1(enlace.encode()).hexdigest()[:16],
                "publicado": publicado.strftime("%Y-%m-%d %H:%M:%S"),
                "fecha": publicado.strftime("%Y-%m-%d"),
                "hora": publicado.hour,
                "categoria": categoria,
                "titulo": texto_seguro(titulo),
                "fuente": texto_seguro(fuente),
                "enlace": enlace,
                "palabras_clave": ", ".join(palabras_clave(titulo)),
            })
    return noticias


def recolectar():
    vistos = set()
    todas = []
    for categoria, consultas in CATEGORIAS.items():
        nuevas = []
        for noticia in leer_categoria(categoria, consultas):
            if noticia["id"] in vistos:
                continue
            vistos.add(noticia["id"])
            nuevas.append(noticia)
        todas.extend(nuevas)
        print(f"{categoria}: {len(nuevas)} noticias únicas")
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


def guardar_noticias(hoja, noticias):
    existentes = set(hoja.col_values(1)[1:])
    nuevas = [n for n in noticias if n["id"] not in existentes]
    if nuevas:
        filas = [[n[c] for c in COL_NOTICIAS] for n in nuevas]
        hoja.append_rows(filas, value_input_option=ValueInputOption.user_entered)
    print(f"Filas nuevas guardadas: {len(nuevas)}")
    return len(nuevas)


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
        cat = fila[i_cat]
        for palabra in str(fila[i_pal]).split(", "):
            if palabra:
                conteo.setdefault(cat, Counter())[palabra] += 1

    salida = [COL_PALABRAS]
    for cat in CATEGORIAS:
        for palabra, n in conteo.get(cat, Counter()).most_common(TOP_PALABRAS):
            salida.append([cat, palabra, n])
    hoja_palabras.clear()
    hoja_palabras.update(values=salida, range_name="A1")
    print(f"Palabras actualizadas: {len(salida) - 1}")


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
    guardar_noticias(hoja_n, noticias)
    actualizar_palabras(hoja_n, hoja_p)


if __name__ == "__main__":
    main()
