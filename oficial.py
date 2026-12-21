"""Cifras oficiales de referencia para los hechos de Seguridad.

Lee de datos.gov.co los conjuntos que el Ministerio de Defensa publica con datos de la Policía Nacional (SIEDCO)
y los resume por mes y departamento. Estas cifras llegan con unas semanas de rezago: sirven para poner al lado de
los hechos que cuenta la prensa, no para reemplazarlos ni para compararlos uno a uno.

Lo que guarda la hoja OFICIAL, una fila por delito, mes y departamento:
delito, nombre, conjunto, mes, iso, departamento, valor, medida, corte, parcial, extraido

- corte: la fecha más reciente que trae el conjunto.
- parcial: «sí» cuando el mes de la fila es el mes del corte y el corte no llega al último día. En hurto y extorsión
  el mes del corte siempre va como parcial, porque las denuncias siguen entrando semanas después (ver CONSOLIDA_TARDE).
- Las filas con iso «CO» son el total nacional.

Respeta robots.txt de datos.gov.co, que pide un segundo entre consultas y no restringe /resource.
"""
import json
import sys
import time
import urllib.parse
import urllib.request
from calendar import monthrange
from datetime import date, datetime, timezone

UA = "RadarNoticias/1.0 (+https://andrespalma1097-debug.github.io/radar/)"
BASE = "https://www.datos.gov.co/resource/"
MESES = 25

# (clave, conjunto, medida, nombre, tipo de hecho del radar con el que se compara)
DELITOS = [
    ("homicidio", "m8fd-ahd9", "cantidad", "Homicidio intencional", "homicidio"),
    ("masacre", "u8eq-92tb", "victimas", "Víctimas de masacres", "masacre"),
    ("secuestro", "d7zw-hpf4", "cantidad", "Secuestro", "secuestro"),
    ("extorsion", "q2ib-t9am", "cantidad", "Extorsión", "extorsion"),
    ("terrorismo", "yi5j-5fe9", "cantidad", "Terrorismo", "atentado"),
    ("hurto", "4rxi-8m8d", "cantidad", "Hurto a personas", "hurto"),
]

# Delitos que dependen de la denuncia: el último mes sale incompleto aunque el corte llegue al día 30 o 31.
# Octubre de 2026 en extorsión se publicó con 687 casos y un mes después iba en 1.098. Comparar ese mes daría una
# baja falsa, así que se marca como parcial y el tablero compara el mes anterior, que ya está más completo.
CONSOLIDA_TARDE = {"hurto", "extorsion"}

# Código DANE de departamento a código ISO 3166-2 que usa el radar.
DANE_ISO = {
    "05": "CO-ANT", "08": "CO-ATL", "11": "CO-DC", "13": "CO-BOL", "15": "CO-BOY", "17": "CO-CAL", "18": "CO-CAQ",
    "19": "CO-CAU", "20": "CO-CES", "23": "CO-COR", "25": "CO-CUN", "27": "CO-CHO", "41": "CO-HUI", "44": "CO-LAG",
    "47": "CO-MAG", "50": "CO-MET", "52": "CO-NAR", "54": "CO-NSA", "63": "CO-QUI", "66": "CO-RIS", "68": "CO-SAN",
    "70": "CO-SUC", "73": "CO-TOL", "76": "CO-VAC", "81": "CO-ARA", "85": "CO-CAS", "86": "CO-PUT", "88": "CO-SAP",
    "91": "CO-AMA", "94": "CO-GUA", "95": "CO-GUV", "97": "CO-VAU", "99": "CO-VID",
}

COL_OFICIAL = ["delito", "nombre", "conjunto", "mes", "iso", "departamento", "valor", "medida", "corte", "parcial", "extraido"]


def consultar(conjunto, params, intentos=3):
    url = BASE + conjunto + ".json?" + urllib.parse.urlencode(params, safe="(),*'")
    for i in range(intentos):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=60) as r:
                datos = json.loads(r.read().decode("utf-8"))
            time.sleep(1)
            return datos
        except Exception as e:  # noqa: BLE001 - datos.gov.co devuelve 500 de vez en cuando; se reintenta
            print(f"  {conjunto}: intento {i + 1} falló ({e})")
            time.sleep(3 * (i + 1))
    raise RuntimeError(f"No se pudo consultar {conjunto}")


def desde_mes(hoy, meses=MESES):
    a, m = hoy.year, hoy.month - meses
    while m <= 0:
        a, m = a - 1, m + 12
    return date(a, m, 1)


def resumir(clave, filas_api, corte, nombre, conjunto, medida, extraido, corte_ref=None):
    """filas_api: [{mes, cod_depto, n}] → filas de la hoja, con el total nacional por mes.
    corte_ref: la fecha de corte de la extracción. En conjuntos con pocos casos, como masacres, la fecha más
    reciente no es el corte: el último caso pudo ser el 26 y el mes estar completo."""
    por = {}
    nombres = {}
    for f in filas_api:
        mes = f["mes"][:7]
        iso = DANE_ISO.get(str(f.get("cod_depto", "")).zfill(2))
        if not iso:
            continue
        v = float(f.get("n") or 0)
        por[(mes, iso)] = por.get((mes, iso), 0) + v
        por[(mes, "CO")] = por.get((mes, "CO"), 0) + v
        nombres[iso] = f.get("departamento", "")
    nombres["CO"] = "Colombia"
    ref = corte_ref or corte
    corte_d = datetime.strptime(ref[:10], "%Y-%m-%d").date() if ref else None
    mes_corte = ref[:7] if ref else ""
    parcial = bool(corte_d) and (clave in CONSOLIDA_TARDE or corte_d.day < monthrange(corte_d.year, corte_d.month)[1])
    filas = []
    for (mes, iso), v in sorted(por.items()):
        filas.append([clave, nombre, conjunto, mes, iso, nombres.get(iso, ""), int(v) if v.is_integer() else v, medida,
                      corte[:10] if corte else "", "sí" if (mes == mes_corte and parcial) else "no", extraido])
    return filas


def recolectar(hoy=None):
    hoy = hoy or datetime.now(timezone.utc).date()
    desde = desde_mes(hoy).isoformat()
    extraido = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
    filas, cortes = [], {}
    for clave, conjunto, *_ in DELITOS:
        cortes[clave] = consultar(conjunto, {"$select": "max(fecha_hecho) as m"})[0].get("m", "")
    # El corte de la extracción es el más reciente entre los conjuntos: todos salen del mismo SIEDCO el mismo día.
    corte_ref = max(cortes.values())
    for clave, conjunto, medida, nombre, _ in DELITOS:
        corte = cortes[clave]
        datos = consultar(conjunto, {
            "$select": f"date_trunc_ym(fecha_hecho) as mes, cod_depto, max(departamento) as departamento, sum({medida}) as n",
            "$where": f"fecha_hecho >= '{desde}'",
            "$group": "mes, cod_depto",
            "$limit": "50000",
        })
        f = resumir(clave, datos, corte, nombre, conjunto, medida, extraido, corte_ref=corte_ref)
        print(f"{nombre}: {len(f)} filas · último caso {corte[:10]} · corte {corte_ref[:10]}")
        filas += f
    return filas, {k: v[:10] for k, v in cortes.items()}


def main():
    import noticias_etl as etl
    from gspread.utils import ValueInputOption
    filas, cortes = recolectar()
    if not filas:
        print("Sin filas: no se toca la hoja.")
        return 1
    libro = etl.conectar()
    try:
        hoja = libro.worksheet("OFICIAL")
    except Exception:  # noqa: BLE001
        hoja = libro.add_worksheet(title="OFICIAL", rows=len(filas) + 100, cols=len(COL_OFICIAL))
    salida = [COL_OFICIAL] + filas
    if hoja.row_count < len(salida) + 10:
        hoja.add_rows(len(salida) + 200 - hoja.row_count)
    hoja.update(values=salida, range_name="A1", value_input_option=ValueInputOption.raw)
    if hoja.row_count > len(salida):
        hoja.batch_clear([f"A{len(salida) + 1}:K{hoja.row_count}"])
    corte = max(cortes.values())
    etl.marcar_estado(libro, 7, "oficial", f"{len(DELITOS)} delitos · {len(filas)} filas · corte {corte}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
