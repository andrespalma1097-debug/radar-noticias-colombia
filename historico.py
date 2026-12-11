"""Histórico y pronóstico del Radar Noticias.

Qué hace, en orden:
1. Reconstruye día por día las noticias de Google Noticias con las mismas consultas y reglas
   del radar en vivo, y cuenta por tema y por departamento: volumen, tono y noticias graves.
   La primera vez trae los últimos 60 días; después solo refresca los últimos 3. Así cada día queda
   guardado con el mismo retraso de captura, tres días, y la fecha de captura va en cada fila.
   Una búsqueda que falla no cuenta como cero: el día se descarta y se conserva lo que había.
2. Guarda las series diarias en la hoja HISTORICO.
3. Calcula el índice de tensión con una fórmula fija y pública. Usa proporciones, que no dependen de
   cuándo se pidió cada día; el volumen total solo entra cuando los 28 días de comparación se
   capturaron con el mismo retraso.
4. Pronostica 7 días por serie. Para cada serie prueba tres modelos sencillos contra los
   últimos 28 días ya conocidos y se queda con el que menos se equivocó. El rango del
   pronóstico sale de los errores reales de ese ensayo, no de un supuesto.
5. Marca como pico inusual el día que cayó fuera del rango esperado.
6. Escribe PRONOSTICO e INDICADORES para el tablero.

Fuente única: Google Noticias, igual que el radar en vivo. Así lo predicho y lo que se ve son comparables.

Variables de entorno: GOOGLE_CREDENTIALS, SHEET_ID, MODO (diario, historico o control).
En modo control vuelve a pedir 7 días viejos, los compara con lo guardado y escribe la diferencia
en la hoja CONTROL, sin tocar el histórico.
"""

import json
import math
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone

import hashlib

import catalogos as cat
import historias
import noticias_etl as etl

REINTENTOS = 3
DIAS_HISTORICO = 60
DIAS_REFRESCO = 3
HORIZONTE = 7
VENTANA_PRUEBA = 28
TEMPORADA = 7

HOJA_HIST = "HISTORICO"
HOJA_PRON = "PRONOSTICO"
HOJA_IND = "INDICADORES"
COL_HIST = ["fecha", "tipo", "clave", "volumen", "tono", "graves", "positivas", "negativas", "capturado"]
# Una búsqueda que falla no es un cero. Si en un día falla más de esta proporción, el día no se guarda.
MAX_FALLAS_DIA = 0.3
# Retraso máximo de captura, en días, para que un día sea comparable con otro.
RETRASO_COMPARABLE = DIAS_REFRESCO
HOJA_CONTROL = "CONTROL"
COL_CONTROL = ["fecha", "guardado", "recapturado", "diferencia_pct", "capturado_antes", "controlado", "busquedas_fallidas"]
DIAS_CONTROL = 7
HOJA_TIT = "TITULARES"
COL_TIT = ["fecha", "foco", "tipo", "titulo", "fuente", "enlace", "medios", "criticidad", "tono", "departamento"]
COL_PRON = ["tipo", "clave", "fecha", "real", "pronostico", "minimo", "maximo", "modelo", "error_pct", "acierto_rango", "generado"]
COL_IND = ["fecha", "tension", "z_seguridad", "z_graves", "z_volumen", "estado", "pico", "detalle", "base"]


# ---------------------------------------------------------------- Google Noticias por día
# El histórico sale del mismo origen y de las mismas reglas que las noticias en vivo:
# las consultas de catalogos.py, pero pidiendo a Google Noticias un día exacto con after: y before:.
# Así el pronóstico se entrena con datos comparables a los que se ven en el tablero.

URL_DIA = "https://news.google.com/rss/search?q={q}+after:{a}+before:{b}&hl=es-419&gl=CO&ceid=CO:es-419"
HILOS = 5


def leer_dia(dia, categoria, subcat, consulta):
    import feedparser
    a = (dia - timedelta(days=1)).isoformat()
    b = (dia + timedelta(days=1)).isoformat()
    url = URL_DIA.format(q=urllib.parse.quote_plus(consulta), a=a, b=b)
    feed = None
    for intento in range(1, REINTENTOS + 1):
        try:
            feed = feedparser.parse(url)
        except Exception:  # noqa: BLE001 - cualquier error de red cuenta como búsqueda fallida
            feed = None
        # Solo una respuesta 200 cuenta como respuesta. Un error de red no trae estado y antes pasaba por cero.
        if feed is not None and (feed.entries or getattr(feed, "status", None) == 200):
            break
        feed = None
        time.sleep(2 * intento)
    if feed is None:
        return None
    filas = []
    for e in feed.entries[:100]:
        pub = etl.fecha_publicacion(e)
        if pub.date() != dia:
            continue
        fila = etl.armar(e, categoria, subcat, pub)
        if fila:
            filas.append(fila)
    return filas


def agregar_dia(dia, noticias, capturado=""):
    """Filas del histórico de un día: volumen, tono, graves, positivas y negativas por foco,
    grupo, departamento y municipio. El entretenimiento se ve en el tablero pero no se mide."""
    acum = {}

    def sumar(tipo, clave, n):
        a = acum.setdefault((tipo, clave), [0, 0.0, 0, 0, 0])
        p = float(n["puntaje_sentimiento"] or 0)
        a[0] += 1
        a[1] += p
        a[2] += 1 if int(n["criticidad"] or 1) >= 4 else 0
        a[3] += 1 if p > 0 else 0
        a[4] += 1 if p < 0 else 0

    for n in noticias:
        if n.get("tipo_contenido") == "entretenimiento":
            continue
        sumar("tema", n["categoria"], n)
        sumar("grupo", n.get("grupo") or cat.GRUPO_DE.get(n["categoria"], "Otros temas"), n)
        iso = n.get("depto_iso")
        if n.get("ambito") == "Regional" and iso and iso.startswith("CO-") and iso != cat.SIN_ISO:
            sumar("depto", iso, n)
            if n.get("precision_geo") in ("Municipio", "Ciudad") and n.get("ciudad"):
                sumar("muni", iso + "|" + n["ciudad"], n)
    f = dia.isoformat()
    filas = {}
    for tema in cat.CONSULTAS:
        acum.setdefault(("tema", tema), [0, 0.0, 0, 0, 0])
    for grupo in cat.GRUPOS:
        acum.setdefault(("grupo", grupo), [0, 0.0, 0, 0, 0])
    for (tipo, clave), (v, t, g, po, ne) in acum.items():
        filas[(f, tipo, clave)] = [f, tipo, clave, v, round(t / v, 3) if v else 0.0, g, po, ne, capturado]
    return filas


def titulares_dia(dia, noticias):
    """Por foco: la historia más replicada, la más grave y la más positiva del día."""
    f = dia.isoformat()
    salida = []
    por_foco = {}
    for n in noticias:
        if n.get("tipo_contenido") != "entretenimiento":
            por_foco.setdefault(n["categoria"], []).append(n)
    for foco, ns in por_foco.items():
        grupos = historias.agrupar(ns)
        medios = {}
        for g in grupos:
            m = len({ns[i]["fuente"] for i in g})
            for i in g:
                medios[i] = m
        rep = max(range(len(ns)), key=lambda i: (medios[i], int(ns[i]["criticidad"])))
        gra = max(range(len(ns)), key=lambda i: (int(ns[i]["criticidad"]), medios[i], -float(ns[i]["puntaje_sentimiento"] or 0)))
        pos = max(range(len(ns)), key=lambda i: (float(ns[i]["puntaje_sentimiento"] or 0), medios[i]))
        for tipo, i in (("replicada", rep), ("grave", gra), ("positiva", pos)):
            n = ns[i]
            if tipo == "positiva" and float(n["puntaje_sentimiento"] or 0) <= 0:
                continue
            if tipo == "grave" and int(n["criticidad"]) < 3:
                continue
            salida.append([f, foco, tipo, n["titulo"], n["fuente"], n["enlace"], medios[i], int(n["criticidad"]),
                           float(n["puntaje_sentimiento"] or 0), n.get("departamento", "")])
    return salida


def recolectar(dias, hasta=None, guardar_titulares=True):
    """Reconstruye los días pedidos. Devuelve (filas, fallas): fallas[dia] = (fallidas, total).
    Un día con demasiadas búsquedas fallidas no entra en filas: se conserva lo que ya había."""
    from concurrent.futures import ThreadPoolExecutor
    hoy = datetime.now(etl.ZONA).date()
    capturado = hoy.isoformat()
    lista = etl.consultas_del_dia()
    filas, fallas = {}, {}
    inicio = time.time()
    dias_a_pedir = hasta if hasta is not None else [hoy - timedelta(days=k) for k in range(dias, 0, -1)]
    for dia in dias_a_pedir:
        with ThreadPoolExecutor(max_workers=HILOS) as ex:
            partes = list(ex.map(lambda c: leer_dia(dia, *c), lista))
        fallidas = sum(1 for p in partes if p is None)
        fallas[dia.isoformat()] = (fallidas, len(lista))
        if fallidas > MAX_FALLAS_DIA * len(lista):
            print(f"{dia}: {fallidas} de {len(lista)} búsquedas fallaron. El día no se guarda.", flush=True)
            continue
        vistos, noticias = set(), []
        for parte in partes:
            for n in parte or []:
                if n["id"] not in vistos:
                    vistos.add(n["id"])
                    noticias.append(n)
        filas.update(agregar_dia(dia, noticias, capturado))
        if guardar_titulares:
            TITULARES.extend(titulares_dia(dia, noticias))
        print(f"{dia}: {len(noticias)} noticias · {fallidas} búsquedas fallidas · {round(time.time() - inicio)} s", flush=True)
    return filas, fallas


TITULARES = []


# ---------------------------------------------------------------- modelos

def media(xs):
    return sum(xs) / len(xs) if xs else 0.0


def desv(xs):
    if len(xs) < 2:
        return 0.0
    m = media(xs)
    return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))


def m_ingenuo_semanal(hist, h):
    return [hist[-TEMPORADA + ((k - 1) % TEMPORADA)] if len(hist) >= TEMPORADA else hist[-1] for k in range(1, h + 1)]


def m_promedio_movil(hist, h):
    return [media(hist[-TEMPORADA:])] * h


def m_holt_winters(hist, h, a=0.3, b=0.05, g=0.2):
    """Holt-Winters aditivo con temporada semanal."""
    s = TEMPORADA
    if len(hist) < 2 * s:
        return m_promedio_movil(hist, h)
    nivel = media(hist[:s])
    tend = (media(hist[s:2 * s]) - media(hist[:s])) / s
    est = [hist[i] - nivel for i in range(s)]
    for t in range(s, len(hist)):
        y = hist[t]
        prev = nivel
        nivel = a * (y - est[t % s]) + (1 - a) * (nivel + tend)
        tend = b * (nivel - prev) + (1 - b) * tend
        est[t % s] = g * (y - nivel) + (1 - g) * est[t % s]
    n = len(hist)
    return [max(0.0, nivel + k * tend + est[(n + k - 1) % s]) for k in range(1, h + 1)]


MODELOS = {
    "Semana anterior": m_ingenuo_semanal,
    "Promedio 7 días": m_promedio_movil,
    "Holt-Winters semanal": m_holt_winters,
}


def ensayar(serie, nombre):
    """Pronostica cada día de los últimos 28 como si no se conociera. Devuelve errores por horizonte."""
    fn = MODELOS[nombre]
    errores = {k: [] for k in range(1, HORIZONTE + 1)}
    abs_err, abs_real = 0.0, 0.0
    ini = max(2 * TEMPORADA, len(serie) - VENTANA_PRUEBA - HORIZONTE)
    for origen in range(ini, len(serie) - 1):
        pred = fn(serie[:origen], HORIZONTE)
        for k in range(1, HORIZONTE + 1):
            if origen + k - 1 < len(serie):
                real = serie[origen + k - 1]
                errores[k].append(real - pred[k - 1])
                if k == 1:
                    abs_err += abs(real - pred[0])
                    abs_real += abs(real)
    wape = abs_err / abs_real * 100 if abs_real else None
    return wape, errores


def cuantil(xs, q):
    if not xs:
        return 0.0
    xs = sorted(xs)
    i = (len(xs) - 1) * q
    lo, hi = math.floor(i), math.ceil(i)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def pronosticar(fechas, serie):
    """Elige el modelo con menor error en el ensayo y arma el rango con sus errores reales (80 %)."""
    if len(serie) < 3 * TEMPORADA:
        return None
    mejor = None
    for nombre in MODELOS:
        wape, errores = ensayar(serie, nombre)
        if wape is None:
            continue
        if mejor is None or wape < mejor[1]:
            mejor = (nombre, wape, errores)
    if mejor is None:
        return None
    nombre, wape, errores = mejor
    # Acierto del rango: qué tanto de lo real cayó dentro del rango a un día.
    e1 = errores[1]
    lo1, hi1 = cuantil(e1, 0.1), cuantil(e1, 0.9)
    dentro = sum(1 for e in e1 if lo1 <= e <= hi1) / len(e1) * 100 if e1 else None
    pred = MODELOS[nombre](serie, HORIZONTE)
    ultimo = date.fromisoformat(fechas[-1])
    futuro = []
    for k in range(1, HORIZONTE + 1):
        lo, hi = cuantil(errores[k], 0.1), cuantil(errores[k], 0.9)
        p = pred[k - 1]
        futuro.append(((ultimo + timedelta(days=k)).isoformat(), p, max(0.0, p + lo), max(0.0, p + hi)))
    # Ajuste del último día conocido, para marcar picos.
    previo = MODELOS[nombre](serie[:-1], 1)[0]
    return {"modelo": nombre, "wape": wape, "dentro": dentro, "futuro": futuro,
            "ayer": (fechas[-1], serie[-1], previo, max(0.0, previo + lo1), max(0.0, previo + hi1))}


# ---------------------------------------------------------------- índice de tensión

def zscore(serie, i, ventana=VENTANA_PRUEBA):
    base = serie[max(0, i - ventana):i]
    s = desv(base)
    return (serie[i] - media(base)) / s if s > 0 and len(base) >= TEMPORADA else 0.0


def indice_tension(fechas, temas, comparable=None):
    """
    Tensión de 0 a 100. 50 es un día normal frente a las 4 semanas anteriores.
    Fórmula fija y pública:
      sin base comparable:  50 + 12,5 × (0,6·z seguridad + 0,4·z graves)
      con base comparable:  50 + 12,5 × (0,5·z seguridad + 0,3·z graves + 0,2·z volumen)
      z seguridad  cuánto se sale de lo normal la proporción de noticias de Seguridad y paz
      z graves     cuánto se sale de lo normal la proporción de noticias graves (nivel 4 o 5)
      z volumen    cuánto se sale de lo normal el volumen total
    Las proporciones no dependen de cuándo se pidió cada día a Google Noticias; el volumen sí.
    Por eso el volumen solo entra cuando ese día y los 28 anteriores se capturaron con el mismo retraso.
    Devuelve (fecha, tensión, z seguridad, z graves, z volumen, base).
    """
    n = len(fechas)
    seg = SEGURIDAD or [(0, 0.0, 0)] * n
    total = [sum(temas[t][i][0] for t in temas) for i in range(n)]
    graves = [(sum(temas[t][i][2] for t in temas) / total[i]) if total[i] else 0.0 for i in range(n)]
    seg_p = [(seg[i][0] / total[i]) if total[i] else 0.0 for i in range(n)]
    comparable = comparable or [False] * n
    salida = []
    for i, f in enumerate(fechas):
        zs, zt, zv = zscore(seg_p, i), zscore(graves, i), zscore(total, i)
        base_ok = all(comparable[max(0, i - VENTANA_PRUEBA):i + 1]) and i >= VENTANA_PRUEBA
        if base_ok:
            t, base = 50 + 12.5 * (0.5 * zs + 0.3 * zt + 0.2 * zv), "con volumen"
        else:
            t, base = 50 + 12.5 * (0.6 * zs + 0.4 * zt), "proporciones"
        t = max(0.0, min(100.0, t))
        salida.append((f, round(t, 1), round(zs, 2), round(zt, 2), round(zv, 2), base))
    return salida


def retraso(fecha, capturado):
    """Días entre el día de las noticias y el día en que se pidieron. None si no se sabe."""
    try:
        return (date.fromisoformat(str(capturado)[:10]) - date.fromisoformat(str(fecha)[:10])).days
    except ValueError:
        return None


def control(libro, actuales):
    """Vuelve a pedir días viejos y compara su volumen con lo guardado. No toca el histórico."""
    hoy = datetime.now(etl.ZONA).date()
    por_dia = {}
    for (f, tipo, _), v in actuales.items():
        if tipo == "tema":
            a = por_dia.setdefault(f, [0, v[8] if len(v) > 8 else ""])
            a[0] += v[3]
    viejos = sorted(f for f in por_dia if f <= (hoy - timedelta(days=DIAS_REFRESCO + 4)).isoformat())
    if not viejos:
        print("Control: no hay días viejos para comparar.")
        return
    # Un paso que no sea múltiplo de 7, para no elegir siempre el mismo día de la semana.
    paso = max(1, len(viejos) // DIAS_CONTROL)
    if paso % 7 == 0:
        paso += 1
    elegidos = viejos[::paso][:DIAS_CONTROL]
    nuevas, fallas = recolectar(0, hasta=[date.fromisoformat(f) for f in elegidos], guardar_titulares=False)
    filas = []
    for f in elegidos:
        rec = sum(v[3] for k, v in nuevas.items() if k[0] == f and k[1] == "tema")
        guardado, cap = por_dia[f]
        fal = fallas.get(f, (0, 0))
        dif = round((rec - guardado) / guardado * 100, 1) if guardado and (f, "tema", next(iter(cat.CONSULTAS))) in nuevas else ""
        filas.append([f, guardado, rec if dif != "" else "", dif, cap or "sin dato", hoy.isoformat(), f"{fal[0]} de {fal[1]}"])
        print(f"Control {f}: guardado {guardado} · recapturado {rec} · diferencia {dif} %", flush=True)
    h = hoja(libro, HOJA_CONTROL, COL_CONTROL)
    previas = [x for x in h.get_all_values()[1:] if x and x[0]]
    escribir(h, COL_CONTROL, previas + filas)
    difs = [x[3] for x in filas if x[3] != ""]
    resumen = f"{len(difs)} días · diferencia media {round(sum(difs) / len(difs), 1)} %" if difs else "sin días comparables"
    etl.marcar_estado(libro, 5, "control", resumen)


SEGURIDAD = None


def estado(t):
    return "Muy alta" if t >= 75 else "Alta" if t >= 60 else "Normal" if t >= 40 else "Baja"


# ---------------------------------------------------------------- hojas

def conectar():
    import gspread
    cred = json.loads(os.environ["GOOGLE_CREDENTIALS"])
    return gspread.service_account_from_dict(cred).open_by_key(os.environ["SHEET_ID"])


def hoja(libro, nombre, cab):
    try:
        h = libro.worksheet(nombre)
    except Exception:
        h = libro.add_worksheet(title=nombre, rows=1000, cols=len(cab))
        h.update(values=[cab], range_name="A1")
    return h


def escribir(h, cab, filas):
    """Sobrescribe y después limpia lo que sobró: la hoja nunca queda vacía, ni siquiera si algo falla a mitad."""
    from gspread.utils import ValueInputOption, rowcol_to_a1
    total = len(filas) + 1
    if h.row_count < total + 10:
        h.add_rows(total + 500 - h.row_count)
    h.update(values=[cab] + filas, range_name="A1", value_input_option=ValueInputOption.raw)
    if h.row_count > total:
        ultima = rowcol_to_a1(1, max(len(cab), h.col_count))[:-1]
        h.batch_clear([f"A{total + 1}:{ultima}{h.row_count}"])


def texto(v):
    """Lo que llega de afuera se guarda como texto plano, nunca como fórmula."""
    v = str(v)
    return "'" + v if v[:1] in "=+-@" and not v.lstrip("-").replace(".", "").isdigit() else v


def main():
    modo = (os.environ.get("MODO") or "diario").strip()
    libro = conectar()
    h_hist = hoja(libro, HOJA_HIST, COL_HIST)
    # Sin formato: la hoja está en español y mostraría "-0,6" en vez de -0.6.
    from gspread.utils import ValueRenderOption
    previas = h_hist.get_all_values(value_render_option=ValueRenderOption.unformatted)[1:]
    num = lambda x: float(str(x).replace(",", ".")) if str(x).strip() not in ("", "-") else 0.0
    def leer(f):
        return ([str(f[0]), str(f[1]), str(f[2]).lstrip("'"), int(num(f[3])), num(f[4])] + [int(num(f[k])) if len(f) > k else 0 for k in (5, 6, 7)]
                + [str(f[8]) if len(f) > 8 else ""])
    actuales = {(str(f[0]), str(f[1]), str(f[2]).lstrip("'")): leer(f) for f in previas if len(f) >= 5}
    # Un histórico con focos que ya no existen se reconstruye completo.
    temas_previos = {k[2] for k in actuales if k[1] == "tema"}
    viejo = bool(temas_previos - set(cat.CONSULTAS)) or not any(k[1] == "grupo" for k in actuales)
    if modo == "control":
        control(libro, actuales)
        return
    if viejo:
        actuales = {}
    dias = DIAS_HISTORICO if (modo == "historico" or viejo or len(actuales) < 100) else DIAS_REFRESCO
    print(f"Modo {modo}: se reconstruyen {dias} días desde Google Noticias", flush=True)
    nuevas, fallas = recolectar(dias)
    fallidas = sum(x[0] for x in fallas.values())
    pedidas = sum(x[1] for x in fallas.values()) or 1
    # Una búsqueda fallida no es un cero: si fallaron muchas, no se escribe nada y se reintenta mañana.
    if not nuevas or fallidas > MAX_FALLAS_DIA * pedidas:
        print(f"Fallaron {fallidas} de {pedidas} búsquedas. No se escribe nada para no dañar el histórico.")
        sys.exit(1)
    actuales.update(nuevas)
    limite = (datetime.now(timezone.utc).date() - timedelta(days=400)).isoformat()
    filas = sorted((v for k, v in actuales.items() if k[0] >= limite), key=lambda f: (f[0], f[1], f[2]))
    escribir(h_hist, COL_HIST, [[f[0], f[1], texto(f[2])] + list(f[3:9]) for f in filas])
    print(f"HISTORICO: {len(filas)} filas")

    # Titulares del día por foco: se reemplazan los días recién reconstruidos.
    h_tit = hoja(libro, HOJA_TIT, COL_TIT)
    dias_nuevos = {t[0] for t in TITULARES}
    previos_t = [] if viejo else [f for f in h_tit.get_all_values()[1:] if len(f) >= 10 and f[0] not in dias_nuevos and f[0] >= limite]
    tit = sorted(previos_t + [[t[0], t[1], t[2], texto(t[3]), texto(t[4]), t[5], t[6], t[7], t[8], texto(t[9])] for t in TITULARES], key=lambda t: (t[0], t[1], t[2]))
    escribir(h_tit, COL_TIT, tit)
    print(f"TITULARES: {len(tit)} filas")

    # Series ordenadas por fecha, rellenando días faltantes con 0.
    fechas_todas = sorted({f[0] for f in filas})
    ini, fin = date.fromisoformat(fechas_todas[0]), date.fromisoformat(fechas_todas[-1])
    fechas = [(ini + timedelta(days=i)).isoformat() for i in range((fin - ini).days + 1)]
    idx = {(f[0], f[1], f[2]): (f[3], f[4], f[5]) for f in filas}
    claves = sorted({(f[1], f[2]) for f in filas if f[1] != "muni"})
    series = {c: [idx.get((d, c[0], c[1]), (0, 0.0, 0)) for d in fechas] for c in claves}
    global SEGURIDAD
    SEGURIDAD = series.get(("grupo", "Seguridad y paz"))

    ahora = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
    pron, picos = [], {}
    for (tipo, clave), s in series.items():
        vol = [float(x[0]) for x in s]
        r = pronosticar(fechas, vol)
        if not r:
            continue
        err = round(r["wape"], 1)
        dentro = round(r["dentro"], 0) if r["dentro"] is not None else ""
        f, real, p, lo, hi = r["ayer"]
        pron.append([tipo, texto(clave), f, real, round(p, 1), round(lo, 1), round(hi, 1), r["modelo"], err, dentro, ahora])
        cambio = (real - p) / p * 100 if p else 0
        # Pico inusual: fuera del rango esperado, al menos 25 % lejos de lo pronosticado y con volumen suficiente
        # para que no salten departamentos con dos o tres noticias al día.
        if (real > hi or real < lo) and abs(cambio) >= 25 and max(p, real) >= 8:
            picos[(tipo, clave)] = cambio
        for f, p, lo, hi in r["futuro"]:
            pron.append([tipo, texto(clave), f, "", round(p, 1), round(lo, 1), round(hi, 1), r["modelo"], err, dentro, ahora])

    temas = {c[1]: s for c, s in series.items() if c[0] == "tema"}
    captura = {f[0]: f[8] for f in filas if f[1] == "tema" and len(f) > 8 and f[8]}
    comparable = [(retraso(d, captura[d]) is not None and retraso(d, captura[d]) <= RETRASO_COMPARABLE) if d in captura else False
                  for d in fechas]
    ind = indice_tension(fechas, temas, comparable)
    # La tensión también se pronostica con el mismo método.
    rt = pronosticar(fechas, [x[1] for x in ind])
    if rt:
        f, real, p, lo, hi = rt["ayer"]
        pron.append(["indice", "Tensión", f, real, round(p, 1), round(lo, 1), round(hi, 1), rt["modelo"], round(rt["wape"], 1), round(rt["dentro"] or 0), ahora])
        for f, p, lo, hi in rt["futuro"]:
            pron.append(["indice", "Tensión", f, "", round(min(100, p), 1), round(min(100, lo), 1), round(min(100, hi), 1), rt["modelo"], round(rt["wape"], 1), round(rt["dentro"] or 0), ahora])
    escribir(hoja(libro, HOJA_PRON, COL_PRON), COL_PRON, pron)
    print(f"PRONOSTICO: {len(pron)} filas")

    vistos, partes = set(), []
    for c, v in sorted(picos.items(), key=lambda kv: -abs(kv[1])):
        if c[1] not in vistos:
            vistos.add(c[1])
            partes.append(f"{c[1]} {'+' if v >= 0 else ''}{round(v)}%")
    detalle = "; ".join(partes[:6])
    filas_ind = [[f, t, zs, zt, zv, estado(t), "", "", base] for f, t, zs, zt, zv, base in ind]
    if filas_ind:
        filas_ind[-1][6] = "si" if picos else "no"
        filas_ind[-1][7] = texto(detalle)
    escribir(hoja(libro, HOJA_IND, COL_IND), COL_IND, filas_ind)
    print(f"INDICADORES: {len(filas_ind)} días · picos: {detalle or 'ninguno'}")
    etl.marcar_estado(libro, 3, "historico", f"{len(filas)} filas · {len(tit)} titulares · {len(pron)} pronósticos")


if __name__ == "__main__":
    main()
