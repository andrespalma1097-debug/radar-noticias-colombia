"""Toma las capturas del README desde la página pública, sin cuenta.

Uso: pip install playwright && python -m playwright install --with-deps chromium
     python docs/capturar.py
Guarda los PNG en docs/capturas/. Solo visita la página pública del radar.
"""
import os
from playwright.sync_api import sync_playwright

URL = "https://andrespalma1097-debug.github.io/radar/"
SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "capturas")
os.makedirs(SALIDA, exist_ok=True)


# Las miniaturas son fotos de cada medio, a veces de personas reales: no se guardan en el repositorio.
# Se quitan igual que el tablero quita una foto que no carga (atributo data-quitar).
SIN_FOTOS = """document.querySelectorAll('img[data-quitar]').forEach(function (i) {
  (i.getAttribute('data-quitar') === 'padre' && i.parentNode ? i.parentNode : i).remove(); })"""


def foto(pg, nombre):
    pg.evaluate(SIN_FOTOS)
    pg.wait_for_timeout(300)
    pg.screenshot(path=os.path.join(SALIDA, nombre))


def pestana(pg, nombre):
    pg.get_by_role("button", name=nombre, exact=True).first.click()
    pg.wait_for_timeout(4000)


with sync_playwright() as p:
    nav = p.chromium.launch()
    pg = nav.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=1, locale="es-CO",
                      timezone_id="America/Bogota", color_scheme="dark")
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_selector("text=Noticias únicas", timeout=90000)
    # Un visitante nuevo ve primero el cuadro para elegir temas; se cierra con «Ver todo por ahora».
    try:
        pg.get_by_role("button", name="Ver todo por ahora").click(timeout=8000)
    except Exception:
        pass
    pg.wait_for_timeout(5000)
    foto(pg, "graficos.png")

    pestana(pg, "Noticias")
    foto(pg, "noticias.png")

    pestana(pg, "Gráficos SECOP")
    pg.wait_for_timeout(8000)
    foto(pg, "secop.png")

    pestana(pg, "Gráficos noticias")
    pg.get_by_role("button", name="Cambiar modo claro u oscuro").click()
    pg.wait_for_timeout(2500)
    foto(pg, "claro.png")
    nav.close()
print("listo:", sorted(os.listdir(SALIDA)))
