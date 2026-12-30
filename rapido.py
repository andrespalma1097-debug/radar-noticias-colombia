"""Vía rápida del recolector: lleva al tablero lo que los medios acaban de publicar.

Cada corrida da dos vueltas separadas por dos minutos y medio. En cada vuelta:
    1. Lee en paralelo los canales directos de los medios (RSS y mapas de noticias).
    2. Se queda con las notas que la hoja aún no tiene.
    3. Las agrega al final de NOTICIAS y deja lista la caché del tablero.

Solo agrega filas al final: nunca borra, mueve ni corrige. De eso, de Google Noticias, los videos y las
palabras frecuentes se encarga la vía completa (noticias_etl.py), que corre cada 30 minutos.

Variables de entorno: GOOGLE_CREDENTIALS, SHEET_ID, VUELTAS (2 por defecto) y ESPERA (150 segundos).
"""
import os
import time

from gspread.utils import ValueRenderOption

import calentar
import noticias_etl as etl

FILA_ESTADO = 10
FILAS_RECIENTES = 12000  # unos cuatro días: los canales directos solo traen notas de las últimas 36 horas

SEGUNDOS_FOTOS = 12      # tope para buscar la foto de las notas nuevas; lo que falte lo completa la vía completa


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


def vuelta(libro, ventanas=(48,)):
    """Una pasada completa. Devuelve cuántas notas nuevas quedaron en la hoja."""
    t0 = time.time()
    notas = etl.leer_medios()
    if not notas:
        print("Ningún canal directo respondió. No se escribe nada.")
        return 0
    hoja = libro.worksheet(etl.HOJA_NOTICIAS)
    nuevas = etl.elegir_nuevas(notas, leer_recientes(hoja))
    try:
        etl.fotos_de_notas(nuevas, SEGUNDOS_FOTOS)
    except Exception as ex:  # sin foto, la nota entra igual
        print(f"Fotos no disponibles: {type(ex).__name__}: {str(ex)[:200]}")
    etl.agregar_filas(hoja, nuevas)
    seg = round(time.time() - t0)
    caidos = f" · sin respuesta: {', '.join(sorted(set(etl.CANALES_CAIDOS)))}" if etl.CANALES_CAIDOS else ""
    etl.marcar_estado(libro, FILA_ESTADO, "rapido", f"{len(nuevas)} nuevas · {len(notas)} leídas · {seg} s" + caidos)
    print(f"Vía rápida: {len(nuevas)} nuevas de {len(notas)} leídas en {seg} s")
    if nuevas:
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
