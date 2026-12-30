# -*- coding: utf-8 -*-
"""Explorador de canales: busca el RSS o el mapa de noticias de un medio y dice si sirve para el radar.

No escribe en ninguna hoja. Respeta el robots.txt de cada sitio, igual que la carga.
Uso: python canales.py            revisa los canales que ya lee el radar
     python canales.py descubrir  prueba los medios de CANDIDATOS
"""
import os
import re
import socket
import sys
import time
import urllib.error
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta

import feedparser

import catalogos as cat
import noticias_etl as etl

RUTAS_RSS = ["/feed/", "/rss", "/rss.xml", "/feed.xml", "/arc/outboundfeeds/rss/?outputType=xml", "/index.php/feed/", "/?format=feed&type=rss"]
RUTAS_MAPA = ["/news-sitemap.xml", "/sitemap-news.xml", "/sitemapnews", "/sitemap-google-news.xml", "/sitemap_news.xml", "/googlenews.xml",
              "/arc/outboundfeeds/news-sitemap/?outputType=xml"]

# Medios con redacción conocida que faltan o que hoy solo llegan por Google Noticias. Van por zona.
CANDIDATOS = [
    # Nacionales
    ("RCN Radio", "https://www.rcnradio.com"), ("W Radio", "https://www.wradio.com.co"), ("Noticias Caracol", "https://www.noticiascaracol.com"),
    ("Noticias Uno", "https://www.noticiasuno.com"), ("CM&", "https://cmi.com.co"), ("Canal 1", "https://canal1.com.co"),
    ("City Tv", "https://citytv.eltiempo.com"), ("Radio Nacional de Colombia", "https://www.radionacional.co"), ("360 Radio", "https://360radio.com.co"),
    ("Pulzo", "https://www.pulzo.com"), ("CONtexto ganadero", "https://www.contextoganadero.com"), ("Agronegocios", "https://www.agronegocios.co"),
    ("CONSULTORSALUD", "https://consultorsalud.com"), ("ColombiaCheck", "https://colombiacheck.com"), ("Cuestión Pública", "https://cuestionpublica.com"),
    ("Vorágine", "https://voragine.co"), ("Razón Pública", "https://razonpublica.com"), ("Verdad Abierta", "https://verdadabierta.com"),
    ("Ámbito Jurídico", "https://www.ambitojuridico.com"), ("Asuntos Legales", "https://www.asuntoslegales.com.co"), ("Primera Página", "https://primerapagina.com.co"),
    ("La Nota Económica", "https://lanotaeconomica.com.co"), ("ENTER.CO", "https://www.enter.co"), ("Impacto TIC", "https://impactotic.co"),
    ("Mutante", "https://mutante.org"), ("Radio Santa Fe", "https://www.radiosantafe.com"), ("Confidencial Noticias", "https://confidencialnoticias.com"),
    ("Hora 13 Noticias", "https://h13n.com"), ("HSB Noticias", "https://hsbnoticias.com"), ("AS Colombia", "https://colombia.as.com"),
    # Orinoquia y Amazonia
    ("El Morichal", "https://elmorichal.com"), ("Periódico del Meta", "https://periodicodelmeta.com"), ("Llano 7 días", "https://llanosietedias.com"),
    ("Villavicencio Día a Día", "https://villavicenciodiaadia.com"), ("Llanera.com", "https://llanera.com"), ("Prensa Libre Casanare", "https://prensalibrecasanare.com"),
    ("Casanare Noticias", "https://casanarenoticias.com"), ("La Voz de Yopal", "https://www.lavozdeyopal.co"), ("La Voz del Cinaruco", "https://lavozdelcinaruco.com"),
    ("Marandua Stereo", "https://marandua.com.co"), ("MiPutumayo", "https://miputumayo.com.co"), ("Lente Regional", "https://www.lenteregional.com"),
    ("Conexión Putumayo", "https://conexionputumayo.com"), ("Caquetá al Día", "https://caquetaaldia.com"),
    # Caribe
    ("Zona Cero", "https://zonacero.com"), ("Seguimiento.co", "https://seguimiento.co"), ("El Pilón", "https://elpilon.com.co"),
    ("El Informador", "https://www.elinformador.com.co"), ("El Isleño", "https://www.elisleno.com"), ("The Archipielago Press", "https://thearchipielagopress.co"),
    ("La Guajira Hoy", "https://laguajirahoy.com"), ("Guajira News", "https://guajiranews.com"), ("Opinión Caribe", "https://www.opinioncaribe.com"),
    ("Santa Marta al Día", "https://santamartaaldia.co"), ("La Lengua Caribe", "https://lalenguacaribe.co"), ("Cartagena Actualidad", "https://www.cartagenaactualidad.com"),
    ("Chica Noticias", "https://chicanoticias.com"), ("Sucre Noticias", "https://sucrenoticias.com"), ("El Universal Sincelejo", "https://www.eluniversal.com.co"),
    ("Telecaribe", "https://www.telecaribe.co"), ("Impacto News", "https://impactonews.co"), ("Radio Guatapurí", "https://radioguatapuri.com"),
    # Pacífico y sur
    ("Chocó 7 días", "https://choco7dias.com"), ("Proclama del Pacífico", "https://www.proclamadelcauca.com"), ("Diario del Cauca", "https://www.diariodelcauca.com.co"),
    ("Diario del Sur", "https://www.diariodelsur.com.co"), ("Periódico Virtual", "https://periodicovirtual.com"), ("Telepacífico", "https://telepacifico.com"),
    ("Página10", "https://pagina10.com"), ("Tubarco", "https://tubarco.news"), ("La Nación (Neiva)", "https://www.lanacion.com.co"),
    ("Diario del Huila", "https://diariodelhuila.com"), ("Opa Noticias", "https://opanoticias.com"),
    # Andina
    ("El Quindiano", "https://www.elquindiano.com"), ("El Diario (Pereira)", "https://www.eldiario.com.co"), ("BC Noticias Manizales", "https://www.bcnoticias.com.co"),
    ("El Olfato", "https://www.elolfato.com"), ("El Cronista", "https://www.elcronista.co"), ("A la Luz Pública", "https://www.alaluzpublica.com"),
    ("MiOriente", "https://mioriente.com"), ("El Oriente", "https://www.eloriente.com"), ("Corrillos", "https://corrillos.com.co"),
    ("Enlace Televisión", "https://enlacetelevision.com"), ("Canal TRO", "https://www.canaltro.com"), ("Excelsio", "https://www.excelsio.net"),
    ("Boyacá Radio", "https://boyacaradio.com"), ("Teleantioquia Noticias", "https://www.teleantioquianoticias.com"), ("Urabá en Línea", "https://urabaenlinea.com"),
    ("Risaralda Hoy", "https://risaraldahoy.com"), ("Telecafé", "https://telecafe.gov.co"), ("Extra", "https://extra.com.co"),
    # Entidades del Estado: su canal propio trae la fecha verdadera
    ("Fiscalía General de la Nación", "https://www.fiscalia.gov.co/colombia"), ("Presidencia de la República", "https://www.presidencia.gov.co"),
    ("Procuraduría General de la Nación", "https://www.procuraduria.gov.co"), ("Contraloría General", "https://www.contraloria.gov.co"),
    ("Defensoría del Pueblo", "https://www.defensoria.gov.co"), ("Ministerio de Salud", "https://www.minsalud.gov.co"), ("DANE", "https://www.dane.gov.co"),
    ("Banco de la República", "https://www.banrep.gov.co"), ("IDEAM", "https://www.ideam.gov.co"), ("UNGRD", "https://portal.gestiondelriesgo.gov.co"),
    ("Servicio Geológico", "https://www.sgc.gov.co"), ("Corte Constitucional", "https://www.corteconstitucional.gov.co"), ("Senado", "https://www.senado.gov.co"),
    ("Cámara de Representantes", "https://www.camara.gov.co"), ("Colombia Compra Eficiente", "https://www.colombiacompra.gov.co"),
    ("Bogota.gov.co", "https://bogota.gov.co"), ("Superintendencia de Industria", "https://www.sic.gov.co"), ("JEP", "https://www.jep.gov.co"),
]


def medir(entradas):
    """(útiles en 36 horas, entran al radar, más reciente, ejemplo) de las entradas de un canal."""
    ahora, limite, utiles, entran, reciente, ejemplo = datetime.now(etl.ZONA), None, 0, 0, None, ""
    limite = ahora - timedelta(hours=36)
    for e in entradas:
        titulo = re.sub(r"\s+", " ", e.get("title", "")).strip()
        parte = e.get("published_parsed") or e.get("updated_parsed")
        if len(titulo) < 25 or not e.get("link") or not parte:
            continue
        f = etl.fecha_publicacion({"published_parsed": parte})
        if f <= ahora + timedelta(hours=2) and (reciente is None or f > reciente):
            reciente, ejemplo = f, titulo
        if limite <= f <= ahora + timedelta(hours=2):
            utiles += 1
            entran += bool(cat.decidir_foco(titulo, None)[0]) and cat.tipo_contenido(titulo) != "publicidad"
    return utiles, entran, reciente, ejemplo


def leer(tipo, url):
    """Entradas del canal. None si el robots.txt lo prohíbe y [] si no sirve. Si el sitio no contesta, avisa con OSError."""
    if not etl.permitido(url):
        return None
    try:
        texto = etl.leer_mapa(url) if tipo == "mapa" else etl.pedir(url, 3000000)
    except urllib.error.HTTPError:
        return []
    except (OSError, ValueError):
        raise OSError("no contesta")
    except Exception:
        return []
    return etl.entradas_mapa(texto, "x")[:600] if tipo == "mapa" else feedparser.parse(texto).entries[:100]


def descubrir(candidato):
    """El mejor canal de un medio: el que más notas trae de las últimas 36 horas."""
    medio, base = candidato
    opciones, aviso = [], ""
    raiz = "{0.scheme}://{0.netloc}".format(urllib.parse.urlsplit(base))
    if not etl.permitido(base + "/"):
        return medio, base, None, "robots.txt no lo permite"
    t0 = time.time()
    try:
        portada = etl.pedir(base + "/", 1500000)
        for m in re.finditer(r"<link[^>]+application/(?:rss|atom)\+xml[^>]*>", portada):
            h = re.search(r"href=[\"']([^\"']+)", m.group(0))
            if h and "comments" not in h.group(1):
                opciones.append(("rss", urllib.parse.urljoin(base + "/", h.group(1).replace("&amp;", "&"))))
    except Exception as ex:
        aviso = f"portada: {type(ex).__name__} {getattr(ex, 'code', '')}"
        if not isinstance(ex, urllib.error.HTTPError):
            return medio, base, None, aviso
    try:
        for m in re.findall(r"(?im)^\s*sitemap:\s*(\S+)", etl.pedir(raiz + "/robots.txt", 300000)):
            if re.search(r"news|noticia|latest", m, re.I):
                opciones.append(("mapa", m))
    except Exception:
        pass
    opciones += [("rss", base + r) for r in RUTAS_RSS] + [("mapa", raiz + r) for r in RUTAS_MAPA]
    mejor, vistos, mudo = None, set(), 0
    for tipo, url in opciones:
        if url in vistos or len(vistos) > 18:
            continue
        if mudo > 1 or time.time() - t0 > 60 or (mejor and mejor[0] >= 15):
            break
        vistos.add(url)
        try:
            entradas = leer(tipo, url)
        except OSError:
            mudo += 1
            continue
        if not entradas:
            continue
        r = medir(entradas) + (tipo, url)
        if r[2] and (mejor is None or r[1] > mejor[1]):
            mejor = r
    return medio, base, mejor, aviso


def main(modo):
    lineas = []
    socket.setdefaulttimeout(12)
    etl.ESPERA = 9
    if modo == "descubrir":
        with ThreadPoolExecutor(max_workers=30) as h:
            res = []
            for r in h.map(descubrir, CANDIDATOS):
                res.append(r)
                print(r[0], "·", r[2][:2] if r[2] else r[3] or "sin canal", flush=True)
        for medio, base, m, aviso in sorted(res, key=lambda r: -(r[2][1] if r[2] else -1)):
            lineas.append((medio, m[4] if m else "", m[5] if m else base, m[0] if m else "", m[1] if m else "",
                           m[2].strftime("%d %b %H:%M") if m else "", (m[3][:70] if m else aviso or "sin canal")))
    else:
        for medio, tipo, url in [(m, "rss", u) for m, u in cat.MEDIOS_RSS] + [(m, "mapa", u) for m, u in cat.MAPAS_NOTICIAS]:
            try:
                e = leer(tipo, url)
            except OSError:
                e = []
            m = medir(e or [])
            lineas.append((medio, tipo, url, m[0], m[1], m[2].strftime("%d %b %H:%M") if m[2] else "", "robots.txt no lo permite" if e is None else m[3][:70]))
    tabla = ["| Medio | Tipo | Canal | Notas 36 h | Entran | Última | Ejemplo |", "|---|---|---|---|---|---|---|"]
    tabla += ["| " + " | ".join(str(c).replace("|", "/") for c in l) + " |" for l in lineas]
    print("\n".join(tabla))
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write("## Canales: " + modo + "\n\n" + "\n".join(tabla) + "\n")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "revisar")
