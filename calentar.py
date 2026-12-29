"""Deja listos en caché los datos del tablero justo después de que el ETL escribe.

Usa solo la API pública del radar (la misma que usa cualquier visitante): pide una sesión de
visitante y luego los datos de 48 y 96 horas. Así el primer visitante después de cada carga no
espera a que el servidor arme los datos. Nunca hace fallar el flujo: si algo sale mal, solo avisa.
"""
import json
import os
import sys
import time
import urllib.request

API = os.environ.get(
    "RADAR_API",
    "https://script.google.com/macros/s/AKfycbyfGeyNs3N2SW2vIZR1kWhT64aGAdHZGZM2A1LP9hWFv1ONkhPJoKQUe-waMTbxGDBIxQ/exec",
)
UA = "RadarNoticiasColombia-calentar/1.0"


def llamar(cuerpo, espera=90):
    datos = json.dumps(cuerpo).encode("utf-8")
    req = urllib.request.Request(API, data=datos, headers={"Content-Type": "text/plain;charset=utf-8", "User-Agent": UA})
    with urllib.request.urlopen(req, timeout=espera) as r:
        return json.loads(r.read().decode("utf-8"))


def insistir(cuerpo, intentos=2):
    """Apps Script a veces corta una respuesta: se intenta una vez más antes de rendirse."""
    for n in range(1, intentos + 1):
        try:
            return llamar(cuerpo)
        except Exception:
            if n == intentos:
                raise
            time.sleep(3)


def calentar(ventanas=(48, 96)):
    """Devuelve una lista de (horas, segundos) o lanza la excepción del primer paso que falle."""
    s = insistir({"a": "publico"})
    if not s.get("ok") or not s.get("t"):
        raise RuntimeError("sin sesión pública: " + str(s.get("codigo") or s.get("error") or "respuesta vacía"))
    tiempos = []
    for horas in ventanas:
        t0 = time.time()
        j = insistir({"a": "datos", "t": s["t"], "horas": horas, "gz": 1, "fresco": 1})
        if not j.get("ok"):
            raise RuntimeError(f"datos {horas} h: " + str(j.get("codigo") or j.get("error")))
        tiempos.append((horas, round(time.time() - t0, 1)))
    return tiempos


def main(ventanas=(48, 96)):
    try:
        for horas, seg in calentar(ventanas):
            print(f"Caché de {horas} h lista en {seg} s")
    except Exception as ex:  # nunca tumba el flujo: el activador de 5 minutos queda de respaldo
        print(f"Aviso: no se pudo calentar la caché ({type(ex).__name__}: {str(ex)[:160]})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
