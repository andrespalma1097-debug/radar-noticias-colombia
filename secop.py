"""Copia pública de las ofertas del SECOP, para que el tablero no quede en blanco cuando Datos Abiertos se cae.

Datos Abiertos Colombia (datos.gov.co) es la única fuente del SECOP que el Estado ofrece para programas, y a ratos responde
con error. La vía rápida pide aquí las ofertas, insiste si falla y deja el resultado en la vitrina. El tablero abre con esa
copia y consulta la fuente por detrás. Si la fuente no responde, se vuelve a publicar la última copia buena.

SECOP II: procesos publicados con fecha de cierre futura. SECOP I: procesos convocados de las últimas semanas en modalidades
abiertas a cualquier proponente; esa base no trae fecha de cierre. No se piden datos de contratistas ni de representantes.
"""
import concurrent.futures
import datetime
import json
import time
import urllib.parse
import urllib.request

UA = "RadarNoticiasColombia/1.0 (+https://github.com/andrespalma1097-debug/radar-noticias-colombia)"
BASE = "https://www.datos.gov.co/"
CAMPOS_2 = ("id_del_proceso,referencia_del_proceso,entidad,nit_entidad,departamento_entidad,ciudad_entidad,nombre_del_procedimiento,"
            "descripci_n_del_procedimiento,modalidad_de_contratacion,tipo_de_contrato,precio_base,fecha_de_publicacion_del,"
            "fecha_de_recepcion_de,codigo_principal_de_categoria,urlproceso,estado_resumen,proveedores_unicos_con")
CAMPOS_1 = ("uid,nombre_entidad,modalidad_de_contratacion,detalle_del_objeto_a_contratar,municipio_de_obtencion,"
            "fecha_de_cargue_en_el_secop,numero_de_proceso,cuantia_proceso,ruta_proceso_en_secop_i")
DIAS_1 = 21
FRESCA_MIN, VIEJA_H = 9, 96


def pedir(url, intentos=8, espera=22, dormir=time.sleep, limite=26):
    """La fuente falla a ratos con 503 y se recupera en segundos: se insiste, pero nunca más allá del límite."""
    t0, error = time.time(), None
    for n in range(intentos):
        if n:
            dormir(2)
        if time.time() - t0 > limite:
            break
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=espera) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as ex:
            error = ex
            if getattr(ex, "code", 500) in (400, 403, 404):
                break
    raise RuntimeError(f"Datos Abiertos no respondió ({type(error).__name__}: {str(error)[:80]})")


def bogota(ahora=None):
    return datetime.datetime.fromtimestamp(ahora or time.time(), datetime.timezone.utc) - datetime.timedelta(hours=5)


def url_secop2(ahora=None):
    q = {"$select": CAMPOS_2, "$where": f"estado_del_procedimiento='Publicado' AND fecha_de_recepcion_de >= '{bogota(ahora):%Y-%m-%dT%H:%M:%S}'",
         "$order": "fecha_de_recepcion_de", "$limit": 5000}
    return BASE + "resource/p6dx-8zbt.json?" + urllib.parse.urlencode(q)


def url_secop1(ahora=None):
    desde = bogota(ahora) - datetime.timedelta(days=DIAS_1)
    q = {"$select": CAMPOS_1, "$where": f"estado_del_proceso='Convocado' AND fecha_de_cargue_en_el_secop >= '{desde:%Y-%m-%d}T00:00:00' "
         "AND modalidad_de_contratacion not like 'Contratación Directa%' AND modalidad_de_contratacion not like 'Contratos y convenios%'",
         "$order": "fecha_de_cargue_en_el_secop DESC", "$limit": 5000}
    return BASE + "resource/f789-7hwg.json?" + urllib.parse.urlencode(q)


def copia(nombre, previa, pedir_=pedir, ahora=None):
    """Devuelve la copia que hay que publicar: la nueva, o la anterior si la fuente falla. None si no hay ninguna que sirva."""
    ahora = ahora or time.time()
    edad = (ahora * 1000 - float((previa or {}).get("ahora") or 0)) / 60000
    if previa and edad < FRESCA_MIN:
        return previa
    url = url_secop2(ahora) if nombre == "secop2" else url_secop1(ahora)
    try:
        filas = pedir_(url)
        if not isinstance(filas, list) or len(filas) < 20:
            raise RuntimeError("respuesta con muy pocas ofertas")
        return {"ok": True, "ahora": int(ahora * 1000), "filas": filas}
    except Exception as ex:
        print(f"{nombre}: {ex}" + (f"; se conserva la copia de hace {edad:.0f} minutos" if previa else ""))
        return previa if previa and edad < VIEJA_H * 60 else None


def copias(previas, pedir_=pedir):
    """Las dos bases a la vez: si la fuente está caída, la vía rápida no se atrasa más de medio minuto."""
    with concurrent.futures.ThreadPoolExecutor(2) as ex:
        t = {n: ex.submit(copia, n, p, pedir_) for n, p in previas.items()}
        return {n: f.result() for n, f in t.items()}
