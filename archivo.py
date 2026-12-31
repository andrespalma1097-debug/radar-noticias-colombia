"""Guarda para siempre los días cerrados y arma el resumen de cada año.

La hoja de Google guarda cada día comprimido, cerca de 1 MB por día: sirve para semanas, no para años. Este flujo copia
cada día cerrado a la rama «archivo» del repositorio, que es gratis, y con ellos calcula un resumen por año. Usa solo la
API pública y Datos Abiertos, sin secretos.

La rama tiene un solo commit que se reemplaza: así un titular que haya que retirar no queda en versiones anteriores.
    indice.json                 {"ahora", "dias": {dia: notas}, "anios": [2026, ...]}
    dias/AAAA/AAAA-MM-DD.json.gz   las notas del día, en el mismo orden de columnas que la acción «datos»
    anios/AAAA.json             publicaciones por día y, por mes, temas, departamentos, medios y lo más contado
    contratos/AAAA.json         totales de contratos firmados del SECOP II, sin personas naturales con nombre
    cifras.json                 notas por día, tema y grupo desde el 11 de octubre de 2026, también las de la muestra
    titulares.json              titulares destacados por día y tema desde esa misma fecha
    resumen/AAAA.json           lo que se calculó de cada día; el tablero no lo pide

Si un día trae menos notas que las guardadas no se toca: el archivo nunca pierde datos por una respuesta incompleta.
"""
import base64
import datetime
import gzip
import json
import os
import pathlib
import sys
import time
import urllib.parse

import calentar
import catalogos as cat
import historias
import secop

CARPETA = pathlib.Path(os.environ.get("ARCHIVO_DIR", "archivo"))
# Primer día con todas las notas. Lo anterior viene de una muestra y no se puede comparar.
INICIO = "2026-12-09"
MAX_DIAS = 40          # días nuevos por corrida; si hay más atrasados, sigue la próxima vez
TOPES_DIA, TOPES_MES = 12, 8
TS, TEMA, TITULO, MEDIO, ISO, DEPTO, CIUDAD, ENLACE, GRUPO, TIPO, ANCHO = 0, 1, 3, 4, 9, 10, 11, 15, 16, 17, 20
GRUPO_DE = cat.GRUPO_DE
VALOR_MAX = 10 ** 13   # por encima de esto la fuente trae el valor mal digitado; es el mismo tope del tablero
EMPRESA = "(tipodocproveedor='NIT' or es_grupo='Si')"


def leer(ruta, vacio):
    p = CARPETA / ruta
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else vacio


def guardar(ruta, dato):
    p = CARPETA / ruta
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(dato, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def abrir(gz64):
    """Notas de un día a partir de la respuesta de la API. Lanza ValueError si vienen con otro formato."""
    filas = json.loads(gzip.decompress(base64.b64decode(gz64)))
    if not filas or any(len(f) != ANCHO for f in filas):
        raise ValueError("día vacío o con otro formato")
    return filas


def contar(claves):
    o = {}
    for k in claves:
        if k:
            o[k] = o.get(k, 0) + 1
    return dict(sorted(o.items(), key=lambda x: (-x[1], x[0])))


def resumir_dia(filas):
    """Lo que hace falta de un día para el resumen del año. El entretenimiento se guarda, pero no se mide."""
    fs = [f for f in filas if f[TIPO] != "entretenimiento"]
    medio = lambda f: cat.MEDIO_IGUAL.get(f[MEDIO], f[MEDIO])
    items = [dict(titulo=f[TITULO], ts=f[TS] / 1000, iso=f[ISO], departamento=f[DEPTO], ciudad=f[CIUDAD]) for f in fs]
    grupos = historias.unir_nacional(items, historias.unir(items, historias.agrupar(items)))
    tops = []
    for g in grupos:
        medios = {medio(fs[i]) for i in g}
        if len(medios) < 3:
            continue
        # Representa la noticia el titular que más palabras comparte con los demás.
        pal = {i: historias.palabras(fs[i][TITULO]) for i in g}
        rep = fs[max(g, key=lambda i: (sum(len(pal[i] & pal[j]) for j in g) / (len(pal[i]) + 3), -fs[i][TS]))]
        tops.append({"t": rep[TITULO], "s": medio(rep), "u": rep[ENLACE], "i": rep[ISO], "c": GRUPO_DE.get(rep[TEMA], "Otros temas"),
                     "f": min(fs[i][TS] for i in g), "m": len(medios)})
    tops.sort(key=lambda x: (-x["m"], x["f"]))
    return {"n": len(fs), "g": contar(GRUPO_DE.get(f[TEMA]) or f[GRUPO] or "Otros temas" for f in fs),
            "d": contar(f[ISO] for f in fs if str(f[ISO]).startswith("CO-")), "m": contar(medio(f) for f in fs), "top": tops[:TOPES_DIA]}


def juntar(dias, campo):
    o = {}
    for d in dias:
        for k, v in d[campo].items():
            o[k] = o.get(k, 0) + v
    return dict(sorted(o.items(), key=lambda x: (-x[1], x[0])))


def mas_contado(dias, tope=TOPES_MES):
    """Las noticias con más medios. La que siguió varios días aparece una vez, con su mejor día."""
    todas = [t for d in dias for t in d["top"]]
    mejores = [max((todas[i] for i in g), key=lambda t: t["m"]) for g in historias.agrupar([{"titulo": t["t"]} for t in todas])]
    return sorted(mejores, key=lambda t: (-t["m"], t["f"]))[:tope]


def bloque(dias):
    m = juntar(dias, "m")
    return {"dias": len(dias), "n": sum(d["n"] for d in dias), "g": juntar(dias, "g"), "d": dict(list(juntar(dias, "d").items())[:33]),
            "m": list(m.items())[:15], "nm": len(m), "top": mas_contado(dias)}


def resumir_anio(anio, dias):
    """dias: {fecha: resumen del día}. El año completo y cada mes, con la misma forma."""
    fechas = sorted(dias)
    meses = {}
    for f in fechas:
        meses.setdefault(f[:7], []).append(dias[f])
    return {"anio": anio, "desde": fechas[0], "hasta": fechas[-1], "dia": {f: dias[f]["n"] for f in fechas},
            "todo": bloque([dias[f] for f in fechas]), "mes": {m: bloque(v) for m, v in meses.items()}}


def cerrar(ind, cambios):
    """Escribe el índice y rehace los años que cambiaron. cambios: {año: {día: resumen del día}}."""
    faltan = {d[:4] for d in ind.get("recuperados") or {}} - set(cambios)
    cambios = {**cambios, **{y: {} for y in faltan if "recuperadas" not in leer(f"anios/{y}.json", {})}}
    for anio, nuevos in cambios.items():
        dias = leer(f"resumen/{anio}.json", {})
        dias.update(nuevos)
        guardar(f"resumen/{anio}.json", dias)
        a = resumir_anio(int(anio), dias)
        # Cuántas vienen de recuperar.py y desde qué día el radar lee por su cuenta: el tablero lo dice.
        a["recuperadas"] = sum(n for d, n in (ind.get("recuperados") or {}).items() if d[:4] == str(anio))
        a["propias_desde"] = INICIO
        guardar(f"anios/{anio}.json", a)
    ind["dias"] = dict(sorted(ind["dias"].items()))
    ind["notas"] = sum(ind["dias"].values())
    ind["anios"] = sorted({int(d[:4]) for d in ind["dias"] if d >= INICIO})
    ind["ahora"] = int(time.time() * 1000)
    guardar("indice.json", ind)


def copiar_dias(llamar=None):
    """Trae de la API los días nuevos o que crecieron. Devuelve los años que cambiaron."""
    llamar = llamar or calentar.insistir
    s = llamar({"a": "publico"})
    if not s.get("ok") or not s.get("t"):
        raise RuntimeError("sin sesión pública")
    lista = llamar({"a": "archivo", "t": s["t"]})
    if not lista.get("ok"):
        raise RuntimeError("la API no entregó la lista de días")
    ind = leer("indice.json", {"dias": {}})
    pend = [d for d, n in lista["dias"] if n > ind["dias"].get(d, 0)]
    cambios = {}
    for d in sorted(pend)[:MAX_DIAS]:
        try:
            j = llamar({"a": "archivo", "t": s["t"], "dia": d})
            filas = abrir(j.get("gz") or "")
        except Exception as ex:
            print(f"{d}: no se pudo leer ({type(ex).__name__}); se intenta en la próxima corrida")
            continue
        if len(filas) <= ind["dias"].get(d, 0):
            continue
        p = CARPETA / "dias" / d[:4] / f"{d}.json.gz"
        p.parent.mkdir(parents=True, exist_ok=True)
        datos = json.dumps(filas, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        p.write_bytes(gzip.compress(datos, 9, mtime=0))
        # Se vuelve a abrir lo escrito: un día solo cuenta como guardado si se puede leer completo.
        if len(json.loads(gzip.decompress(p.read_bytes()))) != len(filas):
            raise RuntimeError(f"{d}: la copia no quedó igual")
        ind["dias"][d] = len(filas)
        # Los días de la muestra se guardan, pero no entran en las cuentas del año.
        if d >= INICIO:
            cambios.setdefault(d[:4], {})[d] = resumir_dia(filas)
        print(f"{d}: {len(filas)} notas, {p.stat().st_size // 1024} KB")
    cerrar(ind, cambios)
    guardar_historia(llamar, s["t"])
    return sorted(cambios)


def guardar_historia(llamar, t):
    """Lo que existe de antes del primer día completo: los conteos diarios y los titulares destacados. Nada se quita."""
    try:
        c = llamar({"a": "cifras", "t": t})
        if c.get("ok") and c.get("listo") and c.get("total", 0) >= leer("cifras.json", {}).get("total", 0):
            guardar("cifras.json", {k: c[k] for k in ("fechas", "tema", "grupo", "muestra", "total")})
            print(f"Cifras: {c['total']} notas contadas desde {c['fechas'][0]}")
        j = llamar({"a": "titulares", "t": t, "dias": 120})
        if j.get("ok"):
            todos = {(f[0], f[1], f[2], f[3]): f for f in leer("titulares.json", []) + j["filas"]}
            guardar("titulares.json", [todos[k] for k in sorted(todos)])
            print(f"Titulares destacados: {len(todos)}")
    except Exception as ex:
        print(f"Historia: no se pudo leer ({type(ex).__name__}); queda la copia anterior")


def contratos(anio, pedir=None):
    """Totales del año en el SECOP II, con la misma forma que arma el tablero cuando pregunta en vivo."""
    pedir = pedir or (lambda u: secop.pedir(u, intentos=3, espera=150, limite=320))
    base = f"fecha_de_firma >= '{anio}-01-01T00:00:00' and fecha_de_firma < '{min(datetime.date(anio + 1, 1, 1), secop.bogota().date() + datetime.timedelta(days=1))}T00:00:00'"
    w, suma = f"{base} and valor_del_contrato < {VALOR_MAX}", "count(*) as n,sum(valor_del_contrato) as v"
    we = f"{w} and {EMPRESA}"

    def q(**o):
        r = pedir(secop.BASE + "resource/jbjy-vk9h.json?" + urllib.parse.urlencode({"$" + k: v for k, v in o.items()}))
        if not isinstance(r, list):
            raise RuntimeError("respuesta inesperada")
        return r

    def g(col, donde, orden, tope):
        return q(select=f"{col} as k,{suma}", where=donde, group="k", order=orden, limit=tope)

    campos = "nombre_entidad,departamento,proveedor_adjudicado,objeto_del_contrato,valor_del_contrato,fecha_de_firma,modalidad_de_contratacion,urlproceso"
    dia = g("date_trunc_ym(fecha_de_firma)", w, "k", 12)
    if not dia:
        return None
    corte = (q(select="max(:updated_at) as m") or [{}])[0].get("m") or ""
    return {"anio": anio, "ahora": int(time.time() * 1000), "corte": corte, "dia": dia,
            "pro": g("proveedor_adjudicado", we, "v DESC", 10), "ent": g("nombre_entidad", w, "v DESC", 10),
            "mod": g("modalidad_de_contratacion", w, "v DESC", 30), "dep": g("departamento", w, "v DESC", 40),
            "valor": q(select=campos, where=we, order="valor_del_contrato DESC", limit=12),
            "fecha": q(select=campos, where=we, order="fecha_de_firma DESC", limit=12),
            "raros": int((q(select="count(*) as n", where=f"{base} and valor_del_contrato >= {VALOR_MAX}") or [{}])[0].get("n") or 0)}


def main():
    fallo = 0
    try:
        print("Años actualizados:", ", ".join(copiar_dias()) or "ninguno")
    except Exception as ex:
        print(f"No se pudieron copiar los días: {type(ex).__name__}: {str(ex)[:160]}")
        fallo = 1
    hoy = secop.bogota().date()
    # El año anterior se sigue actualizando hasta marzo: las entidades publican contratos con retraso.
    for anio in range(2026, hoy.year + 1):
        previo = leer(f"contratos/{anio}.json", {})
        if previo and (anio < hoy.year and hoy >= datetime.date(anio + 1, 4, 1) or time.time() * 1000 - previo["ahora"] < 20 * 3600e3):
            continue
        try:
            c = contratos(anio)
            if c:
                guardar(f"contratos/{anio}.json", c)
                print(f"Contratos {anio}: {sum(int(x['n']) for x in c['dia'])}")
        except Exception as ex:
            print(f"Contratos {anio}: la fuente no respondió ({str(ex)[:100]}); queda la copia anterior")
    return fallo


if __name__ == "__main__":
    sys.exit(main())
