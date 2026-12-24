"""Banco de titulares etiquetados para medir el motor de hechos.

Tres modos:

  python banco.py exportar   Toma una muestra fija de 1.000 titulares de Seguridad y Ambiente y la guarda en la
                             hoja privada BANCO. No sobrescribe un banco que ya existe salvo con FORZAR=1.
  python banco.py ampliar    Agrega al final de BANCO las noticias cuyos id están en pruebas/banco/ampliacion_*.txt, en ese
                             orden y con el número de fila siguiente. Si una fila ya está, no la repite.
  python banco.py errores    Escribe en la hoja privada BANCO_ERRORES los aciertos fallados SOLO de la partición de
                             ajuste, para revisar reglas sin mirar nunca los titulares de prueba.
  python banco.py evaluar    Cruza las etiquetas de pruebas/banco/etiquetas.csv con lo que detecta hechos.py y
                             publica la precisión y la cobertura por tipo en la hoja CALIDAD.

Los titulares quedan solo en la hoja privada. El repositorio guarda las etiquetas por número de fila, sin titulares.

Cómo se etiquetó: cada titular se leyó sin ver lo que respondía el motor y se le asignó el tipo de hecho que reporta
(o «ninguno»), la cifra si la trae y si el hecho ya ocurrió. Las etiquetas las puso Claude, sin revisión humana.
El 30 % del banco (filas con número terminado en 7, 8 o 9) es de prueba. Desde el 23 de diciembre de 2026 esa partición ya se miró,
así que la cifra honesta es la medida a ciegas (pruebas/banco/ciegas.csv): titulares nuevos medidos una sola vez antes de ver sus errores.
"""
import csv
import hashlib
import os
import sys

import hechos as hx

N_BANCO = 1000
COL_BANCO = ["n", "id", "titulo", "fuente", "categoria", "departamento", "particion"]
RUTA_ETIQUETAS = os.path.join(os.path.dirname(__file__), "pruebas", "banco", "etiquetas.csv")
RUTA_CIEGAS = os.path.join(os.path.dirname(__file__), "pruebas", "banco", "ciegas.csv")
DIR_BANCO = os.path.join(os.path.dirname(__file__), "pruebas", "banco")


def ids_ampliacion(directorio=DIR_BANCO):
    """Los id de las ampliaciones, en orden de archivo y de línea, sin repetir."""
    salida = []
    for nombre in sorted(os.listdir(directorio)):
        if nombre.startswith("ampliacion_") and nombre.endswith(".txt"):
            with open(os.path.join(directorio, nombre), encoding="utf-8") as f:
                salida += [x.strip() for x in f if x.strip() and not x.startswith("#")]
    return list(dict.fromkeys(salida))


def particion(n):
    return "prueba" if n % 10 in (7, 8, 9) else "ajuste"


def muestra(noticias, n=N_BANCO):
    """Muestra fija: orden por huella del id, con tope por medio para que ningún medio domine el banco."""
    cand = [x for x in noticias if x["categoria"] in hx.FOCOS and x.get("tipo_contenido") not in ("entretenimiento", "publicidad")
            and x.get("titulo")]
    vistos, por_medio, salida = set(), {}, []
    tope = max(25, n // 20)
    for x in sorted(cand, key=lambda x: hashlib.sha1(x["id"].encode()).hexdigest()):
        t = hx.normalizar(x["titulo"])
        if t in vistos or por_medio.get(x["fuente"], 0) >= tope:
            continue
        vistos.add(t)
        por_medio[x["fuente"]] = por_medio.get(x["fuente"], 0) + 1
        salida.append(x)
        if len(salida) >= n:
            break
    return salida


def leer_etiquetas(ruta=RUTA_ETIQUETAS):
    """{n: (tipo, valor)}; tipo «ninguno» cuando el titular no reporta un hecho medible."""
    et = {}
    with open(ruta, encoding="utf-8") as f:
        for fila in csv.DictReader(f):
            v = fila.get("valor", "").strip()
            et[int(fila["n"])] = (fila["tipo"].strip(), float(v.replace(",", ".")) if v else None)
    return et


def leer_ciegas(ruta=RUTA_CIEGAS):
    """Mediciones a ciegas: titulares nuevos que se etiquetaron y se midieron una sola vez, antes de mirar los errores.
    Es la cifra honesta; después esas filas entran al banco y ya sirven para ajustar."""
    if not os.path.exists(ruta):
        return []
    with open(ruta, encoding="utf-8") as f:
        return [dict(r, precision_pct=float(r["precision_pct"]), cobertura_pct=float(r["cobertura_pct"]), titulares=int(r["titulares"]))
                for r in csv.DictReader(f)]


def texto_calidad(res, ciegas, reglas):
    """Línea de ESTADO: primero la última medida a ciegas, si la hay; después el banco completo."""
    g = res.get("todo", {}).get("_total", {})
    banco = (f"banco: precisión {pct(g.get('vp', 0), g.get('vp', 0) + g.get('fp', 0))} % · "
             f"cobertura {pct(g.get('vp', 0), g.get('vp', 0) + g.get('fn', 0))} % · {g.get('n', 0)} titulares · reglas {reglas}")
    if not ciegas:
        p = res.get("prueba", {}).get("_total", {})
        return (f"prueba: precisión {pct(p.get('vp', 0), p.get('vp', 0) + p.get('fp', 0))} % · "
                f"cobertura {pct(p.get('vp', 0), p.get('vp', 0) + p.get('fn', 0))} % · {p.get('n', 0)} titulares · reglas {reglas}")
    c = ciegas[-1]
    # Si la última medida a ciegas es de otras reglas, se dice cuáles: la cifra honesta no se le atribuye a una versión sin medir.
    medidas = str(c.get("reglas", "")).split(" ")[0]
    nota = f" (reglas {medidas})" if medidas and medidas != reglas else ""
    return f"a ciegas: precisión {c['precision_pct']} % · cobertura {c['cobertura_pct']} % · {c['titulares']} titulares no vistos{nota} · {banco}"


def evaluar(filas, etiquetas):
    """filas: [(n, titulo, categoria)]. Devuelve métricas por partición y por tipo.
    precisión: de lo que el motor dice que es X, cuánto es X. cobertura: de lo que es X, cuánto encuentra el motor.
    cifra: de los aciertos de tipo con cifra etiquetada, en cuántos el motor sacó la misma cifra."""
    res = {}
    for n, titulo, categoria in filas:
        if n not in etiquetas:
            continue
        real, vreal = etiquetas[n]
        # Un hecho anunciado o un seguimiento no cuenta como hecho nuevo, igual que en el tablero.
        hall = [h for h in hx.detectar(titulo, categoria)[0] if h[4] not in ("anunciado", "seguimiento")]
        pred = hall[0][0]["id"] if hall else "ninguno"
        vpred = hall[0][1] if hall else None
        p = particion(n)
        for clave in (p, "todo"):
            r = res.setdefault(clave, {})
            for t in {real, pred} - {"ninguno"}:
                m = r.setdefault(t, dict(vp=0, fp=0, fn=0, cifra_ok=0, cifra_n=0))
                if t == real and t == pred:
                    m["vp"] += 1
                    if vreal is not None:
                        m["cifra_n"] += 1
                        m["cifra_ok"] += int(vpred is not None and abs(vpred - vreal) < 1e-6)
                elif t == pred:
                    m["fp"] += 1
                else:
                    m["fn"] += 1
            g = r.setdefault("_total", dict(vp=0, fp=0, fn=0, vn=0, n=0))
            g["n"] += 1
            if real == pred == "ninguno":
                g["vn"] += 1
            elif real == pred:
                g["vp"] += 1
            else:
                if pred != "ninguno":
                    g["fp"] += 1
                if real != "ninguno":
                    g["fn"] += 1
    return res


def errores(filas, etiquetas):
    """Fallos del motor solo en la partición de ajuste: [n, real, valor_real, motor, valor_motor, titulo]."""
    salida = []
    for n, titulo, categoria in filas:
        if n not in etiquetas or particion(n) != "ajuste":
            continue
        real, vreal = etiquetas[n]
        hall = [h for h in hx.detectar(titulo, categoria)[0] if h[4] not in ("anunciado", "seguimiento")]
        pred = hall[0][0]["id"] if hall else "ninguno"
        vpred = hall[0][1] if hall else None
        cifra_mal = real == pred and vreal is not None and (vpred is None or abs(vpred - vreal) > 1e-6)
        if real != pred or cifra_mal:
            salida.append([n, real, vreal, pred, vpred, titulo])
    return salida


def pct(a, b):
    return round(100 * a / b, 1) if b else None


def tabla(res):
    filas = []
    for part, r in sorted(res.items()):
        g = r.get("_total", {})
        filas.append([part, "TOTAL", g.get("n", 0), g.get("vp", 0), g.get("fp", 0), g.get("fn", 0),
                      pct(g.get("vp", 0), g.get("vp", 0) + g.get("fp", 0)), pct(g.get("vp", 0), g.get("vp", 0) + g.get("fn", 0)), None])
        for t, m in sorted(r.items()):
            if t == "_total":
                continue
            filas.append([part, t, m["vp"] + m["fn"], m["vp"], m["fp"], m["fn"], pct(m["vp"], m["vp"] + m["fp"]),
                          pct(m["vp"], m["vp"] + m["fn"]), pct(m["cifra_ok"], m["cifra_n"])])
    return filas


COL_CALIDAD = ["particion", "tipo", "casos_reales", "aciertos", "falsos_positivos", "omitidos", "precision_pct", "cobertura_pct",
               "cifra_correcta_pct", "reglas", "etiquetas"]


def main():
    import noticias_etl as etl
    from gspread.utils import ValueInputOption
    modo = (sys.argv[1] if len(sys.argv) > 1 else "evaluar").lower()
    libro = etl.conectar()
    if modo == "exportar":
        try:
            hoja = libro.worksheet("BANCO")
            if hoja.row_count > 1 and hoja.acell("A2").value and os.environ.get("FORZAR") != "1":
                print("BANCO ya existe: no se sobrescribe. Usa FORZAR=1 solo si se quiere empezar otro banco.")
                return 0
        except Exception:  # noqa: BLE001
            hoja = libro.add_worksheet(title="BANCO", rows=N_BANCO + 10, cols=len(COL_BANCO))
        sel = muestra(hx.leer_noticias(libro))
        salida = [COL_BANCO] + [[i + 1, x["id"], x["titulo"], x["fuente"], x["categoria"], x["departamento"], particion(i + 1)]
                                for i, x in enumerate(sel)]
        salida = [[("'" + str(c)) if isinstance(c, str) and c[:1] in "=+-@" else c for c in f] for f in salida]
        hoja.update(values=salida, range_name="A1", value_input_option=ValueInputOption.raw)
        print(f"BANCO: {len(sel)} titulares · {sum(1 for i in range(len(sel)) if particion(i + 1) == 'prueba')} de prueba")
        return 0
    if modo == "ampliar":
        hoja = libro.worksheet("BANCO")
        v = hoja.get_all_values()
        pos = {c: i for i, c in enumerate(v[0])}
        ya = {f[pos["id"]].lstrip("'") for f in v[1:]}
        ultimo = max([int(f[pos["n"]]) for f in v[1:] if f[pos["n"]].isdigit()] or [0])
        por_id = {x["id"]: x for x in hx.leer_noticias(libro)}
        nuevos, faltan = [], []
        for i in ids_ampliacion():
            if i in ya:
                continue
            (nuevos if i in por_id else faltan).append(i)
        if faltan:
            print(f"No están en NOTICIAS: {len(faltan)} id. No se agrega nada para no correr la numeración.")
            return 1
        salida = [[ultimo + k + 1, x["id"], x["titulo"], x["fuente"], x["categoria"], x["departamento"], particion(ultimo + k + 1)]
                  for k, x in enumerate(por_id[i] for i in nuevos)]
        salida = [[("'" + c) if isinstance(c, str) and c[:1] in "=+-@" else c for c in f] for f in salida]
        if salida:
            hoja.add_rows(len(salida))
            hoja.update(values=salida, range_name=f"A{len(v) + 1}", value_input_option=ValueInputOption.raw)
        print(f"BANCO: {len(salida)} filas nuevas · ahora {ultimo + len(salida)} titulares")
        return 0
    v = libro.worksheet("BANCO").get_all_values()
    pos = {c: i for i, c in enumerate(v[0])}
    filas = [(int(f[pos["n"]]), f[pos["titulo"]].lstrip("'"), f[pos["categoria"]]) for f in v[1:] if f[pos["n"]].isdigit()]
    et = leer_etiquetas()
    if modo == "errores":
        err = errores(filas, et)
        try:
            hoja = libro.worksheet("BANCO_ERRORES")
        except Exception:  # noqa: BLE001
            hoja = libro.add_worksheet(title="BANCO_ERRORES", rows=max(50, len(err) + 10), cols=6)
        salida = [["n", "real", "valor_real", "motor", "valor_motor", "titulo"]] + [["" if c is None else c for c in f] for f in err]
        salida = [[("'" + c) if isinstance(c, str) and c[:1] in "=+-@" else c for c in f] for f in salida]
        hoja.clear()
        hoja.update(values=salida, range_name="A1", value_input_option=ValueInputOption.raw)
        print(f"BANCO_ERRORES: {len(err)} fallos de la partición de ajuste · reglas {hx.VERSION_REGLAS}")
        return 0
    res = evaluar(filas, et)
    t = tabla(res)
    for f in t:
        print(" | ".join("" if c is None else str(c) for c in f))
    try:
        hoja = libro.worksheet("CALIDAD")
    except Exception:  # noqa: BLE001
        hoja = libro.add_worksheet(title="CALIDAD", rows=200, cols=len(COL_CALIDAD))
    salida = [COL_CALIDAD] + [f + [hx.VERSION_REGLAS, len(et)] for f in t]
    salida = [["" if c is None else c for c in f] for f in salida]
    hoja.clear()
    hoja.update(values=salida, range_name="A1", value_input_option=ValueInputOption.raw)
    etl.marcar_estado(libro, 8, "calidad", texto_calidad(res, leer_ciegas(), hx.VERSION_REGLAS))
    return 0


if __name__ == "__main__":
    sys.exit(main())
