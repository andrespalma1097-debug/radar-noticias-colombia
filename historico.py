"""Histórico y pronóstico del Radar Noticias.

Qué hace, en orden:
1. Pide a GDELT, una base pública de noticias del mundo, el volumen diario y el tono
   promedio de las noticias de Colombia por tema y por departamento.
   La primera vez trae los últimos 90 días; después solo refresca la última semana.
2. Guarda las series diarias en la hoja HISTORICO.
3. Calcula el índice de tensión con una fórmula fija y pública.
4. Pronostica 7 días por serie. Para cada serie prueba tres modelos sencillos contra los
   últimos 28 días ya conocidos y se queda con el que menos se equivocó. El rango del
   pronóstico sale de los errores reales de ese ensayo, no de un supuesto.
5. Marca como pico inusual el día que cayó fuera del rango esperado.
6. Escribe PRONOSTICO e INDICADORES para el tablero.

Fuente única para todo lo predictivo: GDELT. Así las series son comparables día a día.
Las noticias que se leen en el tablero siguen saliendo de Google Noticias.

Variables de entorno: GOOGLE_CREDENTIALS, SHEET_ID, MODO (diario o historico).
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

import catalogos as cat

API = "https://api.gdeltproject.org/api/v2/doc/doc"
PAUSA = 6            # GDELT pide no más de una consulta cada 5 segundos
REINTENTOS = 3
DIAS_HISTORICO = 90
DIAS_REFRESCO = 7
HORIZONTE = 7
VENTANA_PRUEBA = 28
TEMPORADA = 7

HOJA_HIST = "HISTORICO"
HOJA_PRON = "PRONOSTICO"
HOJA_IND = "INDICADORES"
COL_HIST = ["fecha", "tipo", "clave", "volumen", "tono"]
COL_PRON = ["tipo", "clave", "fecha", "real", "pronostico", "minimo", "maximo", "modelo", "error_pct", "acierto_rango", "generado"]
COL_IND = ["fecha", "tension", "z_seguridad", "z_tono", "z_volumen", "estado", "pico", "detalle"]


# ---------------------------------------------------------------- GDELT

def consulta_gdelt(terminos):
    filtro = f"sourcecountry:{cat.GDELT_PAIS} sourcelang:{cat.GDELT_IDIOMA}"
    partes = [f'"{t}"' if " " in t else t for t in terminos]
    return f"({' OR '.join(partes)}) {filtro}" if len(partes) > 1 else f"{partes[0]} {filtro}"


def pedir(query, modo, dias):
    fin = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
    ini = fin - timedelta(days=dias)
    params = {
        "query": query, "mode": modo, "format": "json", "TIMELINESMOOTH": "0",
        "startdatetime": ini.strftime("%Y%m%d%H%M%S"), "enddatetime": fin.strftime("%Y%m%d%H%M%S"),
    }
    url = API + "?" + urllib.parse.urlencode(params)
    for intento in range(1, REINTENTOS + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "RadarNoticias/1.0 (portafolio)"})
            with urllib.request.urlopen(req, timeout=30) as r:
                texto = r.read().decode("utf-8", "replace").strip()
            if texto.startswith("{"):
                return json.loads(texto)
            if "limit requests" not in texto.lower():
                print(f"  GDELT no aceptó la consulta: {texto[:120]}")
                return None
            raise TimeoutError("límite de GDELT")
        except (urllib.error.URLError, json.JSONDecodeError, TimeoutError) as e:
            espera = PAUSA * intento
            print(f"  reintento {intento} en {espera}s ({type(e).__name__})")
            time.sleep(espera)
    return None


def por_dia(respuesta, agregar):
    """Convierte la línea de tiempo de GDELT en {AAAA-MM-DD: valor}."""
    salida, cuenta = {}, {}
    if not respuesta:
        return salida
    for serie in respuesta.get("timeline", []):
        for p in serie.get("data", []):
            d = str(p.get("date", ""))[:8]
            if len(d) != 8 or not d.isdigit():
                continue
            dia = f"{d[:4]}-{d[4:6]}-{d[6:]}"
            v = float(p.get("value") or 0)
            salida[dia] = salida.get(dia, 0) + v
            cuenta[dia] = cuenta.get(dia, 0) + 1
    if agregar == "promedio":
        salida = {k: v / cuenta[k] for k, v in salida.items()}
    return salida


def series_a_pedir():
    lista = [("tema", tema, consulta_gdelt(t)) for tema, t in cat.TERMINOS_GDELT.items()]
    for iso, (nombre, capital, _, _) in cat.DEPARTAMENTOS.items():
        if iso == "CO-SAP":
            continue
        lista.append(("depto", iso, consulta_gdelt(cat.DEPTO_GDELT.get(iso, [nombre, capital]))))
    return lista


def recolectar(dias):
    filas = {}
    lista = series_a_pedir()
    fallos = 0
    inicio = time.time()
    for i, (tipo, clave, q) in enumerate(lista, 1):
        r = pedir(q, "timelinevolraw", dias)
        vol = por_dia(r, "suma")
        time.sleep(PAUSA)
        # El tono solo se usa por tema; por departamento basta el volumen. Así la carga tarda la mitad.
        tono = {}
        if tipo == "tema":
            tono = por_dia(pedir(q, "timelinetone", dias), "promedio")
            time.sleep(PAUSA)
        fallos = fallos + 1 if not vol else 0
        if fallos >= 5:
            print("GDELT no responde a 5 consultas seguidas. Se detiene la carga para no dañar el histórico.")
            sys.exit(1)
        for dia in sorted(set(vol) | set(tono)):
            filas[(dia, tipo, clave)] = [dia, tipo, clave, int(round(vol.get(dia, 0))), round(tono.get(dia, 0.0), 3)]
        print(f"[{i}/{len(lista)}] {tipo} {clave}: {len(vol)} días · {round(time.time() - inicio)} s", flush=True)
    return filas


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


def indice_tension(fechas, temas):
    """
    Tensión de 0 a 100. 50 es un día normal frente a las 4 semanas anteriores.
    Fórmula fija:  50 + 12,5 × (0,5·z seguridad + 0,3·z tono negativo + 0,2·z volumen total)
      z seguridad  cuánto se sale de lo normal el volumen de noticias de Seguridad
      z tono       cuánto más negativo de lo normal es el tono promedio de todas las noticias
      z volumen    cuánto se sale de lo normal el volumen total
    """
    seg = temas.get("Seguridad", [0] * len(fechas))
    total = [sum(temas[t][i][0] for t in temas) for i in range(len(fechas))]
    tono = []
    for i in range(len(fechas)):
        peso = sum(temas[t][i][0] for t in temas)
        tono.append(sum(temas[t][i][0] * temas[t][i][1] for t in temas) / peso if peso else 0.0)
    seg_v = [x[0] for x in seg]
    salida = []
    for i, f in enumerate(fechas):
        zs, zt, zv = zscore(seg_v, i), -zscore(tono, i), zscore(total, i)
        t = max(0.0, min(100.0, 50 + 12.5 * (0.5 * zs + 0.3 * zt + 0.2 * zv)))
        salida.append((f, round(t, 1), round(zs, 2), round(zt, 2), round(zv, 2)))
    return salida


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
    from gspread.utils import ValueInputOption
    h.clear()
    h.update(values=[cab] + filas, range_name="A1", value_input_option=ValueInputOption.raw)


def texto(v):
    """Lo que llega de afuera se guarda como texto plano, nunca como fórmula."""
    v = str(v)
    return "'" + v if v[:1] in "=+-@" and not v.lstrip("-").replace(".", "").isdigit() else v


def main():
    modo = (os.environ.get("MODO") or "diario").strip()
    libro = conectar()
    h_hist = hoja(libro, HOJA_HIST, COL_HIST)
    previas = h_hist.get_all_values()[1:]
    actuales = {(f[0], f[1], f[2]): [f[0], f[1], f[2], int(float(f[3] or 0)), float(f[4] or 0)] for f in previas if len(f) >= 5}
    dias = DIAS_HISTORICO if (modo == "historico" or len(actuales) < 100) else DIAS_REFRESCO
    print(f"Modo {modo}: se piden {dias} días a GDELT")
    nuevas = recolectar(dias)
    if len(nuevas) < 50:
        print("GDELT respondió muy poco. No se escribe nada para no dañar el histórico.")
        sys.exit(1)
    # El día en curso está incompleto: no entra al histórico.
    hoy = datetime.now(timezone.utc).date().isoformat()
    nuevas = {k: v for k, v in nuevas.items() if k[0] < hoy}
    actuales.update(nuevas)
    limite = (datetime.now(timezone.utc).date() - timedelta(days=400)).isoformat()
    filas = sorted((v for k, v in actuales.items() if k[0] >= limite), key=lambda f: (f[0], f[1], f[2]))
    escribir(h_hist, COL_HIST, [[f[0], f[1], texto(f[2]), f[3], f[4]] for f in filas])
    print(f"HISTORICO: {len(filas)} filas")

    # Series ordenadas por fecha, rellenando días faltantes con 0.
    fechas_todas = sorted({f[0] for f in filas})
    ini, fin = date.fromisoformat(fechas_todas[0]), date.fromisoformat(fechas_todas[-1])
    fechas = [(ini + timedelta(days=i)).isoformat() for i in range((fin - ini).days + 1)]
    idx = {(f[0], f[1], f[2]): (f[3], f[4]) for f in filas}
    claves = sorted({(f[1], f[2]) for f in filas})
    series = {c: [idx.get((d, c[0], c[1]), (0, 0.0)) for d in fechas] for c in claves}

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
        # Pico inusual: fuera del rango esperado y al menos 25 % lejos de lo pronosticado.
        if (real > hi or real < lo) and abs(cambio) >= 25:
            picos[(tipo, clave)] = cambio
        for f, p, lo, hi in r["futuro"]:
            pron.append([tipo, texto(clave), f, "", round(p, 1), round(lo, 1), round(hi, 1), r["modelo"], err, dentro, ahora])

    temas = {c[1]: s for c, s in series.items() if c[0] == "tema"}
    ind = indice_tension(fechas, temas)
    # La tensión también se pronostica con el mismo método.
    rt = pronosticar(fechas, [x[1] for x in ind])
    if rt:
        f, real, p, lo, hi = rt["ayer"]
        pron.append(["indice", "Tensión", f, real, round(p, 1), round(lo, 1), round(hi, 1), rt["modelo"], round(rt["wape"], 1), round(rt["dentro"] or 0), ahora])
        for f, p, lo, hi in rt["futuro"]:
            pron.append(["indice", "Tensión", f, "", round(min(100, p), 1), round(min(100, lo), 1), round(min(100, hi), 1), rt["modelo"], round(rt["wape"], 1), round(rt["dentro"] or 0), ahora])
    escribir(hoja(libro, HOJA_PRON, COL_PRON), COL_PRON, pron)
    print(f"PRONOSTICO: {len(pron)} filas")

    detalle = "; ".join(f"{c[1]} {'+' if v >= 0 else ''}{round(v)}%" for c, v in sorted(picos.items(), key=lambda kv: -abs(kv[1]))[:6])
    filas_ind = [[f, t, zs, zt, zv, estado(t), "", ""] for f, t, zs, zt, zv in ind]
    if filas_ind:
        filas_ind[-1][6] = "si" if picos else "no"
        filas_ind[-1][7] = texto(detalle)
    escribir(hoja(libro, HOJA_IND, COL_IND), COL_IND, filas_ind)
    print(f"INDICADORES: {len(filas_ind)} días · picos: {detalle or 'ninguno'}")


if __name__ == "__main__":
    main()
