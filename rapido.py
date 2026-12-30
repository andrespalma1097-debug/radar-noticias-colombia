"""Vía rápida del recolector: lleva al tablero lo que los medios acaban de publicar.

Cada corrida da dos vueltas separadas por dos minutos y medio. En cada vuelta:
    1. Lee en paralelo los canales directos de los medios (RSS y mapas de noticias).
    2. Se queda con las notas que la hoja aún no tiene.
    3. A las recientes que entraron por Google Noticias les pone la foto y el enlace del medio.
    4. Agrega las nuevas al final de NOTICIAS y deja lista la caché del tablero.

Nunca borra ni mueve filas. De eso, de Google Noticias, los videos y las
palabras frecuentes se encarga la vía completa (noticias_etl.py), que corre cada 15 minutos.

Variables de entorno: GOOGLE_CREDENTIALS, SHEET_ID, VUELTAS (2 por defecto) y ESPERA (150 segundos).
"""
import os
import time

from gspread.utils import ValueInputOption, ValueRenderOption

import calentar
import noticias_etl as etl

FILA_ESTADO = 10
FILAS_RECIENTES = 12000  # unos cuatro días: los canales directos solo traen notas de las últimas 36 horas
SEGUNDOS_FOTOS = 12      # tope para buscar la foto de las notas nuevas; lo que falte lo completa la vía completa
FILAS_COMPLETAR = 1500   # unas ocho horas de notas: las que pueden haber entrado sin foto por Google Noticias


def leer_recientes(hoja):
    """Id de toda la hoja, y titular y medio de las filas recientes. Basta para saber qué es nuevo."""
    ids = [str(f[0]) if f else "" for f in hoja.get("A2:A", value_render_option=ValueRenderOption.unformatted)]
    fin = len(ids) + 1
    ini = max(2, fin - FILAS_RECIENTES + 1)
    if fin < 2:
        return {"id": [], "titulo": [], "fuente": []}
    rangos = [f"{etl.letra(c)}{ini}:{etl.letra(c)}{fin}" for c in ("titulo", "fuente")]
    titulos, fuentes = hoja.batch_get(rangos, value_render_option=ValueRenderOption.unformatted)
    texto = [[str(f[0]) if f else "" for f in col] for col in (titulos, fuentes)]
    largo = fin - ini + 1
    texto = [col + [""] * (largo - len(col)) for col in texto]
    return {"id": ids, "titulo": texto[0], "fuente": texto[1]}


def completar(hoja, cols, notas, filas=FILAS_COMPLETAR, segundos=SEGUNDOS_FOTOS):
    """Notas recientes que entraron por Google Noticias, sin foto ni enlace propio. Si el canal del medio ya trae el mismo
    titular, reciben su foto y su dirección en esta misma vuelta. Las que siguen sin foto se leen en la página del medio."""
    n = min(filas, len(cols["titulo"]))
    if not n:
        return 0
    fin = len(cols["id"]) + 1
    ini = fin - n + 1
    le, li = etl.letra("enlace"), etl.letra("imagen")
    leidas = hoja.batch_get([f"{c}{ini}:{c}{fin}" for c in (le, li)], value_render_option=ValueRenderOption.unformatted)
    enl, img = ([str(f[0]) if f else "" for f in col] + [""] * (n - len(col)) for col in leidas)
    directas = {**etl.CRUCE, **{etl.clave_nota(x["titulo"], x["fuente"]): (x["imagen"], x["enlace"]) for x in notas if x.get("_directa")}}
    nuevo, faltan = {}, {}
    for i in range(n - 1, -1, -1):
        d = directas.get(etl.clave_nota(cols["titulo"][i - n], cols["fuente"][i - n]))
        u = d[1] if d and not etl.fotos.candidata(enl[i]) else enl[i]
        if img[i].startswith("https://") or (img[i] == etl.fotos.REVISADA and u == enl[i]):
            f = img[i]
        elif d and str(d[0]).startswith("https://"):
            f = d[0]
        else:
            f = img[i]
            if etl.fotos.candidata(u):
                faltan.setdefault(u, []).append(i)
        if u != enl[i] or f != img[i]:
            nuevo[i] = [u, f]
    halladas = etl.fotos.buscar(list(faltan), segundos, etl.permitido, etl.UA_RADAR) if faltan else {}
    for u, f in halladas.items():
        for i in faltan[u]:
            nuevo[i] = [u, f or etl.fotos.REVISADA]
    cambios = [c for i, (u, f) in nuevo.items() for c in ({"range": f"{le}{ini + i}", "values": [[u]]}, {"range": f"{li}{ini + i}", "values": [[f]]})]
    # La vía completa puede haber depurado filas viejas mientras tanto: si las filas se corrieron, no se escribe nada.
    if cambios and [str(f[0]) if f else "" for f in hoja.get(f"A{ini}:A{fin}", value_render_option=ValueRenderOption.unformatted)] != cols["id"][-n:]:
        print("Las filas se movieron: las fotos quedan para la vuelta siguiente")
        return 0
    for k in range(0, len(cambios), 1000):
        hoja.batch_update(cambios[k:k + 1000], value_input_option=ValueInputOption.raw)
    print(f"Fotos y enlaces completados: {len(nuevo)} · {len(faltan)} páginas pendientes, {len(halladas)} leídas")
    return len(nuevo)


def vuelta(libro, ventanas=(48,)):
    """Una pasada completa. Devuelve cuántas notas nuevas quedaron en la hoja."""
    t0 = time.time()
    notas = etl.leer_medios()
    if not notas:
        print("Ningún canal directo respondió. No se escribe nada.")
        return 0
    hoja = libro.worksheet(etl.HOJA_NOTICIAS)
    cols = leer_recientes(hoja)
    completas = 0
    try:
        completas = completar(hoja, cols, notas)
    except Exception as ex:  # la nota ya está publicada; la foto puede esperar a la vuelta siguiente
        print(f"Fotos pendientes no disponibles: {type(ex).__name__}: {str(ex)[:200]}")
    nuevas = etl.elegir_nuevas(notas, cols)
    try:
        etl.fotos_de_notas(nuevas, SEGUNDOS_FOTOS)
    except Exception as ex:  # sin foto, la nota entra igual
        print(f"Fotos no disponibles: {type(ex).__name__}: {str(ex)[:200]}")
    etl.agregar_filas(hoja, nuevas)
    seg = round(time.time() - t0)
    caidos = f" · sin respuesta: {', '.join(sorted(set(etl.CANALES_CAIDOS)))}" if etl.CANALES_CAIDOS else ""
    etl.marcar_estado(libro, FILA_ESTADO, "rapido", f"{len(nuevas)} nuevas · {len(notas)} leídas · {seg} s" + caidos)
    print(f"Vía rápida: {len(nuevas)} nuevas de {len(notas)} leídas en {seg} s")
    if nuevas or completas:
        calentar.main(ventanas)
    return len(nuevas)


def main():
    vueltas = max(1, int(os.environ.get("VUELTAS") or 2))
    espera = max(0, int(os.environ.get("ESPERA") or 150))
    libro, bien, ultimo = None, 0, None
    for n in range(vueltas):
        inicio, final = time.time(), n == vueltas - 1
        try:
            libro = libro or etl.conectar()
            vuelta(libro, (48, 96) if final else (48,))
            bien += 1
        except Exception as ex:  # una vuelta con problemas no se lleva a la siguiente
            ultimo, libro = ex, None
            print(f"Vuelta {n + 1} con problemas: {type(ex).__name__}: {str(ex)[:200]}")
        if not final:
            time.sleep(max(0, espera - (time.time() - inicio)))
    if not bien:
        raise ultimo


if __name__ == "__main__":
    main()
