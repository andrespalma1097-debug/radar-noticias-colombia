"""Arma la vitrina: una copia de los datos del tablero, lista para servirse como archivos desde GitHub Pages.

Así la primera pantalla no depende de Apps Script, que tarda varios segundos y solo atiende unas 30 consultas a la
vez. El visitante recibe la copia al instante y el tablero pide después, a la API, lo que llegó en los últimos minutos.

Usa solo la API pública, la misma de cualquier visitante: aquí no hay secretos ni datos que no se vean en el tablero.
Archivos, en la carpeta vitrina/:
    n48.json, n96.json      notas de 48 y 96 horas, por columnas y sin enlaces ni fotos (es lo que se necesita para pintar)
    e48.json, e96.json      enlaces y fotos de esas mismas notas, en el mismo orden
    fotos.json              dirección y foto de las notas de las últimas 3 horas: la foto puede llegar minutos después que la
                            nota, y con esto las pestañas abiertas la recogen sin volver a cargar todo
    secop2.json, secop1.json    ofertas abiertas del SECOP (secop.py): el tablero abre con ellas aunque Datos Abiertos esté caído
    hechos.json, prediccion.json, cifras.json    respuestas de la API que cambian poco; se renuevan cada media hora, y las cifras
                            apenas el recolector trae datos nuevos
Si algo no cuadra no se publica nada: queda la copia anterior y el tablero, al verla vieja, usa la API.
"""
import base64
import gzip
import json
import os
import pathlib
import sys
import time
import urllib.request

import calentar
import secop

SITIO = os.environ.get("VITRINA_URL", "https://andrespalma1097-debug.github.io/radar-noticias-colombia/")
CARPETA = pathlib.Path(os.environ.get("VITRINA_DIR", "vitrina"))
ENLACE, FOTO, ANCHO = 15, 19, 20
MINIMO, FRESCURA_MIN, EXTRA_MIN = 500, 180, 30
HORAS_FOTOS = 3
EXTRAS = ("hechos", "prediccion", "cifras")


def separar(j, ahora=None):
    """De la respuesta de la API saca (notas por columnas, enlaces y fotos). Lanza ValueError si no es publicable."""
    ahora = ahora or int(time.time() * 1000)
    filas = json.loads(gzip.decompress(base64.b64decode(j["gz"]))) if j.get("gz") else j.get("filas") or []
    if len(filas) < MINIMO:
        raise ValueError(f"muy pocas notas: {len(filas)}")
    if any(len(f) != ANCHO for f in filas):
        raise ValueError("hay filas con otro ancho")
    vieja = (ahora - max(f[0] for f in filas)) / 60000
    if vieja > FRESCURA_MIN:
        raise ValueError(f"la última nota es de hace {vieja:.0f} minutos")
    if not j.get("ultima") or not j.get("idUlt"):
        raise ValueError("falta la posición de la última fila")
    cols = [list(c) for c in zip(*filas)]
    version = f"{j['ultima']}-{j['idUlt']}"
    enlaces = {"v": version, "url": cols[ENLACE], "img": cols[FOTO]}
    cols[ENLACE] = cols[FOTO] = 0
    notas = {"ok": True, "v": version, "ultima": j["ultima"], "idUlt": j["idUlt"], "ahora": j.get("ahora") or ahora,
             "horas": j["horas"], "etl": j.get("etl"), "cols": cols}
    return notas, enlaces


def fotos_recientes(notas, enlaces, ahora):
    """{clave: [dirección, foto]} de las notas recientes que ya tienen foto. La clave es la misma de claveFoto en el tablero."""
    c, desde = notas["cols"], ahora - HORAS_FOTOS * 3600000
    return {"ok": True, "ahora": ahora, "f": {f"{c[0][i]}|{c[4][i]}|{len(c[3][i].encode('utf-16-le')) // 2}": [enlaces["url"][i], enlaces["img"][i]]
                                              for i in range(len(c[0])) if c[0][i] >= desde and enlaces["img"][i]}}


def guardar(nombre, datos):
    CARPETA.mkdir(parents=True, exist_ok=True)
    txt = json.dumps(datos, ensure_ascii=False, separators=(",", ":"))
    (CARPETA / f"{nombre}.json").write_text(txt, encoding="utf-8")
    return round(len(txt) / 1024)


def publicada(nombre, minutos=EXTRA_MIN):
    """La copia que ya está en el sitio, si sigue vigente."""
    try:
        req = urllib.request.Request(f"{SITIO}{nombre}.json", headers={"User-Agent": calentar.UA, "Cache-Control": "no-cache"})
        with urllib.request.urlopen(req, timeout=20) as r:
            j = json.loads(r.read().decode("utf-8"))
        return j if j.get("ok") and time.time() * 1000 - float(j.get("ahora") or 0) < minutos * 60e3 else None
    except Exception:  # sin copia previa: se pide a la API
        return None


def extra(nombre, token, etl=0):
    """La copia vigente o una nueva. Si el recolector ya corrió después de esa copia (`etl`), no se espera la media hora:
    la hoja de vida muestra la hora de estas cifras y no debe quedarse una vuelta atrás."""
    j = publicada(nombre)
    if j and not (j.get("etl") and j["etl"] < etl):
        return j
    j = calentar.insistir({"a": nombre, "t": token})
    if not j.get("ok") or j.get("listo") is False:
        return None
    j["ahora"] = int(time.time() * 1000)
    return j


def armar():
    s = calentar.insistir({"a": "publico"})
    if not s.get("ok") or not s.get("t"):
        raise RuntimeError("sin sesión pública")
    for horas in (48, 96):
        j = calentar.insistir({"a": "datos", "t": s["t"], "horas": horas, "gz": 1})
        if not j.get("ok"):
            raise RuntimeError(f"datos {horas} h: {j.get('codigo') or j.get('error')}")
        notas, enlaces = separar(j)
        print(f"{horas} h: {len(notas['cols'][0])} notas · {guardar(f'n{horas}', notas)} KB y {guardar(f'e{horas}', enlaces)} KB de enlaces")
        if horas == 48:
            etl = int((notas.get("etl") or {}).get("n") or 0)
            print(f"fotos recientes: {guardar('fotos', fotos_recientes(notas, enlaces, int(time.time() * 1000)))} KB")
    for nombre in EXTRAS:  # estos ayudan, pero no son indispensables
        try:
            j = extra(nombre, s["t"], etl)
            print(f"{nombre}: {guardar(nombre, j)} KB" if j else f"{nombre}: aún no está listo, se deja a la API")
        except Exception as ex:
            print(f"{nombre}: no se pudo ({type(ex).__name__})")
    for nombre, j in secop.copias({n: publicada(n, secop.VIEJA_H * 60) for n in ("secop2", "secop1")}).items():
        print(f"{nombre}: {guardar(nombre, j)} KB, {len(j['filas'])} ofertas" if j else f"{nombre}: sin copia, el tablero consulta la fuente")
    (CARPETA / "index.html").write_text(
        '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Radar Noticias Colombia</title>'
        '<meta http-equiv="refresh" content="0;url=/radar/"><a href="/radar/">Ir al radar</a></html>', encoding="utf-8")


def main():
    try:
        armar()
        lista = "si"
    except Exception as ex:  # nunca tumba la vía rápida: sin vitrina nueva, el tablero usa la API
        print(f"Aviso: no se publica la vitrina ({type(ex).__name__}: {str(ex)[:160]})")
        lista = "no"
    salida = os.environ.get("GITHUB_OUTPUT")
    if salida:
        with open(salida, "a", encoding="utf-8") as f:
            f.write(f"lista={lista}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
