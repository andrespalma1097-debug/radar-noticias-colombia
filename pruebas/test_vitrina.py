import base64
import gzip
import json
import pathlib
import sys

import pytest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import vitrina  # noqa: E402

AHORA = 1_800_000_000_000


def respuesta(n=600, edad_min=5, ancho=20):
    filas = [[AHORA - edad_min * 60000 - i * 1000, "Fútbol", "Liga", f"Titular {i}"] + ["x"] * 11 + [f"https://a.co/{i}", "", "noticia", "", f"https://f.co/{i}.jpg"][: ancho - 15]
             for i in range(n)]
    return {"ok": True, "ultima": 900, "idUlt": "abc", "ahora": AHORA, "horas": 48, "etl": {},
            "gz": base64.b64encode(gzip.compress(json.dumps(filas).encode())).decode()}


def test_separa_enlaces_y_fotos_sin_perder_el_orden():
    notas, enlaces = vitrina.separar(respuesta(), AHORA)
    assert notas["v"] == enlaces["v"] == "900-abc"
    assert notas["cols"][15] == 0 and notas["cols"][19] == 0 and len(notas["cols"]) == 20
    assert notas["cols"][3][7] == "Titular 7" and enlaces["url"][7] == "https://a.co/7" and enlaces["img"][7] == "https://f.co/7.jpg"


def test_fotos_recientes_solo_trae_las_ultimas_horas():
    notas, enlaces = vitrina.separar(respuesta(), AHORA)
    notas["cols"][0][1] = AHORA - 4 * 3600000
    enlaces["img"][2] = ""
    f = vitrina.fotos_recientes(notas, enlaces, AHORA)["f"]
    assert len(f) == 598
    assert f[f"{notas['cols'][0][0]}|x|9"] == ["https://a.co/0", "https://f.co/0.jpg"]


@pytest.mark.parametrize("j", [respuesta(n=10), respuesta(edad_min=400), respuesta(ancho=19), {**respuesta(), "idUlt": ""}])
def test_no_publica_datos_dudosos(j):
    with pytest.raises(ValueError):
        vitrina.separar(j, AHORA)


def test_un_problema_no_tumba_la_via_rapida(monkeypatch, tmp_path):
    def falla(*a, **k):
        raise OSError("sin red")
    monkeypatch.setattr(vitrina.calentar, "insistir", falla)
    monkeypatch.setenv("GITHUB_OUTPUT", str(tmp_path / "s"))
    assert vitrina.main() == 0 and (tmp_path / "s").read_text() == "lista=no\n"


def test_las_cifras_no_se_quedan_una_vuelta_atras(monkeypatch):
    copia = {"ok": True, "etl": 1000, "ahora": 1}
    monkeypatch.setattr(vitrina, "publicada", lambda n, m=30: copia)
    monkeypatch.setattr(vitrina.calentar, "insistir", lambda q: {"ok": True, "etl": 2000})
    assert vitrina.extra("cifras", "t", 1000) is copia          # nada nuevo: se conserva
    assert vitrina.extra("cifras", "t", 2000)["etl"] == 2000    # el recolector ya corrió: se renueva
    monkeypatch.setattr(vitrina, "publicada", lambda n, m=30: {"ok": True})
    assert vitrina.extra("hechos", "t", 2000) == {"ok": True}   # sin hora del recolector, manda la media hora
