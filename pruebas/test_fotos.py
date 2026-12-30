"""Fotos de portada: páginas inventadas; nada sale a internet."""
from datetime import datetime

import pytest

import fotos as f
import noticias_etl as e

BASE = "https://medio.test/nota/1"


@pytest.mark.parametrize("meta,foto", [
    ('<meta property="og:image" content="https://medio.test/a.jpg">', "https://medio.test/a.jpg"),
    ("<meta content='https://medio.test/a.jpg?w=1&amp;h=2' property='og:image'/>", "https://medio.test/a.jpg?w=1&h=2"),
    ('<meta name="twitter:image" content="/img/a.jpg">', "https://medio.test/img/a.jpg"),
    ('<meta property="og:image" content="http://medio.test/a.jpg">', "https://medio.test/a.jpg"),
    ('<meta property="og:image" content="https://medio.test/sites/default/files/a.jpg">', "https://medio.test/sites/default/files/a.jpg"),
    ('<meta property="og:image" content="https://medio.test/psicologo-dialogo.jpg">', "https://medio.test/psicologo-dialogo.jpg"),
    ('<meta property="og:image" content="https://medio.test/logo.png">', ""),
    ('<meta property="og:image" content="https://medio.test/img/default-image.png">', ""),
    ('<meta property="og:image" content="javascript:alert(1)">', ""),
    ('<meta property="og:title" content="Sin foto">', ""),
])
def test_foto_de_la_pagina(meta, foto):
    assert f.de_pagina(f"<html><head>{meta}</head>", BASE) == foto


def pagina(foto):
    return f'<meta property="og:image" content="{foto}">'


def test_buscar_respeta_robots_y_descarta_la_imagen_generica(monkeypatch):
    monkeypatch.setattr(f, "PAUSA", 0)
    leidas = []

    def leer(u, _):
        leidas.append(u)
        return pagina("https://a.test/portada.jpg" if "a.test" in u else u + ".jpg")

    enlaces = [f"https://a.test/{i}" for i in range(3)] + ["https://b.test/1", "https://no.test/1", "https://news.google.com/x"]
    r = f.buscar(enlaces, 5, lambda u: "no.test" not in u, "x", leer)
    assert r["https://b.test/1"] == "https://b.test/1.jpg"
    assert [r[f"https://a.test/{i}"] for i in range(3)] == ["", "", ""]
    assert r["https://no.test/1"] == "" and "https://no.test/1" not in leidas
    assert "https://news.google.com/x" not in r


def test_un_sitio_caido_se_deja_y_queda_pendiente(monkeypatch):
    monkeypatch.setattr(f, "PAUSA", 0)
    intentos = []

    def leer(u, _):
        intentos.append(u)
        raise OSError("no contesta")

    assert f.buscar([f"https://a.test/{i}" for i in range(9)], 5, lambda u: True, "x", leer) == {}
    assert len(intentos) == f.FALLOS


def test_sin_tiempo_no_lee():
    assert f.buscar([BASE], -1, lambda u: True, "x", lambda *_: pagina("https://a.test/1.jpg")) == {}


def test_pendientes_escribe_solo_la_celda_de_la_foto(monkeypatch):
    hoy = datetime.now(e.ZONA).strftime("%Y-%m-%d")
    cols = {"fecha": [hoy, hoy, hoy, hoy, "2020-01-01"], "imagen": ["ninguna", "https://x.test/ya.jpg", f.REVISADA, "ninguna", "ninguna"],
            "enlace": ["https://a.test/1", "https://a.test/2", "https://a.test/3", "https://a.test/4", "https://a.test/5"]}
    pedidas, escritas = [], []
    monkeypatch.setattr(e.fotos, "buscar", lambda us, *_: pedidas.extend(us) or {"https://a.test/1": "https://a.test/f.jpg", "https://a.test/4": ""})

    class Hoja:
        def batch_update(self, cambios, **_):
            escritas.extend(cambios)

    e.fotos_pendientes(Hoja(), cols)
    li = e.letra("imagen")
    assert pedidas == ["https://a.test/4", "https://a.test/1"]
    assert {c["range"]: c["values"][0][0] for c in escritas} == {f"{li}2": "https://a.test/f.jpg", f"{li}5": f.REVISADA}


def test_notas_nuevas_reciben_su_foto(monkeypatch):
    notas = [{"imagen": "ninguna", "enlace": "https://a.test/1"}, {"imagen": "https://x.test/ya.jpg", "enlace": "https://a.test/2"},
             {"imagen": "ninguna", "enlace": "https://a.test/3"}]
    monkeypatch.setattr(e.fotos, "buscar", lambda us, *_: {"https://a.test/1": "https://a.test/f.jpg"})
    e.fotos_de_notas(notas, 5)
    assert [n["imagen"] for n in notas] == ["https://a.test/f.jpg", "https://x.test/ya.jpg", "ninguna"]


def test_foto_del_cuerpo_en_cualquier_medio(monkeypatch):
    """Sin foto declarada se usa la de la nota, nunca un autor, un aviso ni la foto de una nota relacionada."""
    monkeypatch.setattr(f, "PAUSA", 0)
    t = "<h1>Alcaldía entrega el puente nuevo sobre el río Cauca en Timbío</h1>"
    ajenas = '<img src="/autores/avatar.jpg"><img src="/ads/anuncio.jpg"><img width="60" src="/mini.jpg"><img src="data:image/gif;base64,x">'
    leer = lambda p: f.buscar(["https://m.test/nota"], 5, lambda _: True, "x", lambda *_, **__: "<head></head>" + p)["https://m.test/nota"]
    assert leer(t + ajenas + '<img src="data:image/x" data-src="/fotos/puente.jpg" width="900">') == "https://m.test/fotos/puente.jpg"
    assert leer(t + ajenas + '<div class="noticias-relacionadas"><img src="/fotos/otra.jpg" width="900"></div>') == ""
    assert leer('<h1>Inicio</h1><img src="/fotos/otra.jpg" width="900">') == ""
