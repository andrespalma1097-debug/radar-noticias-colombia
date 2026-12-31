"""Arma apps_script/Tablero.html, el archivo que se pega en Apps Script, desde las fuentes de esta carpeta.

Uso, desde la raíz del repositorio:  python tablero/construir.py
El catálogo de focos sale de catalogos.py, el mismo archivo que usa el ETL: una sola fuente.
La versión que muestra el tablero es una huella de las fuentes, así que la misma fuente siempre
produce el mismo archivo y las pruebas pueden comprobar que lo publicado sale de aquí.
"""
import hashlib
import json
import pathlib
import sys

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent
sys.path.insert(0, str(RAIZ))
import catalogos as cat  # noqa: E402

VISTAS = ["claro.js", "vistas.js", "v2.js", "v3.js", "v4.js", "v5.js", "v6.js", "v7.js", "v8.js", "v9.js", "v10.js", "v11.js", "v12.js", "v13.js", "v14.js", "v15.js", "v16.js", "v17.js", "v18.js", "v19.js", "v20.js", "v21.js", "v22.js", "v23.js", "v24.js", "v25.js", "v26.js", "v27.js", "v28.js", "v29.js", "v30.js", "v31.js", "v32.js", "v33.js", "v34.js", "v35.js", "v36.js", "v37.js", "v38.js", "v39.js", "v40.js", "v41.js", "v42.js", "v43.js", "v44.js", "v45.js", "v46.js", "v47.js", "v48.js", "v49.js", "v50.js", "v51.js"]


def _mezcla(a, b, t):
    x = [int(a[i:i + 2], 16) for i in (1, 3, 5)]
    y = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(x[k] + (y[k] - x[k]) * t):02X}" for k in range(3))


def catalogo_js():
    tonos = [("#000000", 0), ("#FFFFFF", .32), ("#000000", .22), ("#FFFFFF", .55)]
    col = {}
    for g, fs in cat.GRUPOS.items():
        for i, f in enumerate(fs):
            dest, t = tonos[i % 4]
            col[f] = _mezcla(cat.COLOR_GRUPO[g], dest, t)
    subs = {f: list(cat.CONSULTAS[f].keys()) for f in cat.CONSULTAS}
    palabras = {s: list(ps) for s, ps in cat.PALABRAS_SUBCAT.items()}
    return {
        "cats": list(cat.CONSULTAS.keys()), "col": col, "subs": subs,
        "grupos": cat.GRUPOS, "colg": cat.COLOR_GRUPO, "mapeo": cat.MAPEO_VIEJO, "palabras": palabras,
        "medios": cat.MEDIO_IGUAL,
        "noGrave": cat.PATRON_NO_GRAVE,
        "sinFoto": sorted(getattr(cat, "MEDIOS_SIN_FOTO", [])),
    }


def canales_js():
    """Medios con canal directo, agrupados por dueño, para la sección de Método."""
    por = {}
    for medio, _ in list(cat.MEDIOS_RSS) + list(getattr(cat, "MAPAS_NOTICIAS", [])):
        nombre = cat.MEDIO_IGUAL.get(medio, medio)
        g = cat.GRUPO_MEDIO.get(medio, nombre)
        if nombre not in por.setdefault(g, []):
            por[g].append(nombre)
    sin = sorted(por.pop(getattr(cat, "SIN_DUENO", None), []))
    grupos = sorted(([g, sorted(ms)] for g, ms in por.items()), key=lambda x: (-len(x[1]), x[0]))
    return {"grupos": grupos, "sinDueno": sin, "medios": sum(len(ms) for _, ms in grupos) + len(sin),
            "lista": len(cat.FUENTES_VERIFICADAS)}


def leer(nombre):
    return (AQUI / nombre).read_text(encoding="utf-8")


def construir():
    s = leer("Tablero.src.html")
    v = "\n".join(leer(n) for n in VISTAS)
    rec = AQUI / "recursos"
    m = (rec / "mapa_col.json").read_text(encoding="utf-8")
    assert "/*__VISTAS__*/" in s and "__MAPA__" in s
    v = v.replace("__CANALES__", json.dumps(canales_js(), ensure_ascii=False))
    v = v.replace("__REGLAS__", (rec / "reglas.json").read_text(encoding="utf-8"))
    mk = json.loads((rec / "marca.json").read_text(encoding="utf-8"))
    v = v.replace("__LOGO_FULL__", json.dumps(mk["full_claro"]))
    s = s.replace("__LOGO_HDR_C__", mk["hdr_claro"]).replace("__LOGO_HDR_O__", mk["hdr_oscuro"]).replace("__FAV__", mk["fav"])
    s = s.replace("/*__VISTAS__*/", v).replace("__MAPA__", m)
    assert "__CATALOGO__" in s
    s = s.replace("__CATALOGO__", json.dumps(catalogo_js(), ensure_ascii=False))
    huella = hashlib.sha256(s.encode("utf-8")).hexdigest()[:7]
    s = s.replace("__BUILD__", huella)
    destino = RAIZ / "apps_script" / "Tablero.html"
    destino.write_text(s, encoding="utf-8")
    print(destino.relative_to(RAIZ), len(s) // 1024, "KB · versión", huella)


if __name__ == "__main__":
    construir()
