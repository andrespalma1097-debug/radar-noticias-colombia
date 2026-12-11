"""Pruebas del histórico: una búsqueda fallida no es un cero y la tensión no depende del retraso."""
from datetime import date, timedelta

import feedparser

import historico as h

_parse = feedparser.parse
VACIO_200 = '<?xml version="1.0"?><rss version="2.0"><channel><title>x</title></channel></rss>'


class Falla:
    entries = []
    bozo = 1


def test_busqueda_fallida_devuelve_none(monkeypatch):
    monkeypatch.setattr(h.time, "sleep", lambda *_: None)
    monkeypatch.setattr(feedparser, "parse", lambda url, **kw: Falla())
    assert h.leer_dia(date(2026, 12, 1), "Salud", None, "salud colombia") is None


def test_respuesta_vacia_es_cero_real(monkeypatch):
    class Vacia:
        entries = []
        status = 200

    monkeypatch.setattr(feedparser, "parse", lambda url, **kw: Vacia())
    assert h.leer_dia(date(2026, 12, 1), "Salud", None, "salud colombia") == []


def test_dia_con_muchas_fallas_no_se_guarda(monkeypatch):
    monkeypatch.setattr(h, "leer_dia", lambda dia, *c: None if dia.day % 2 else [])
    dias = [date(2026, 12, 1), date(2026, 12, 2)]
    filas, fallas = h.recolectar(0, hasta=dias, guardar_titulares=False)
    assert {k[0] for k in filas} == {"2026-12-02"}
    assert fallas["2026-12-01"][0] == fallas["2026-12-01"][1] > 0


def serie(n, base, salto=1.0):
    """Volúmenes diarios: base constante con ruido fijo, multiplicados por `salto` en los últimos 7 días."""
    out = []
    for i in range(n):
        f = salto if i >= n - 7 else 1.0
        ruido = 1 + 0.05 * ((i * 7) % 5 - 2)
        out.append((base * f * ruido, 0.0, base * f * ruido * (0.1 + 0.01 * (i % 3))))
    return out


def test_tension_sin_base_comparable_ignora_el_volumen():
    n = 40
    fechas = [(date(2026, 10, 1) + timedelta(days=i)).isoformat() for i in range(n)]
    normal = {"Salud": serie(n, 100), "Economía y finanzas": serie(n, 80)}
    inflado = {"Salud": serie(n, 100, 1.6), "Economía y finanzas": serie(n, 80, 1.6)}
    h.SEGURIDAD = [(x[0] * (0.2 + 0.02 * (i % 4)), 0.0, 0) for i, x in enumerate(serie(n, 100))]
    a = h.indice_tension(fechas, normal)
    h.SEGURIDAD = [(x[0] * (0.2 + 0.02 * (i % 4)), 0.0, 0) for i, x in enumerate(serie(n, 100, 1.6))]
    b = h.indice_tension(fechas, inflado)
    # Si todo el volumen sube por igual, las proporciones no cambian y la tensión tampoco.
    assert [x[1] for x in a[-7:]] == [x[1] for x in b[-7:]]
    assert all(x[5] == "proporciones" for x in b)


def test_volumen_entra_solo_con_base_comparable():
    n = 40
    fechas = [(date(2026, 10, 1) + timedelta(days=i)).isoformat() for i in range(n)]
    temas = {"Salud": serie(n, 100, 1.6)}
    h.SEGURIDAD = [(x[0] * (0.2 + 0.02 * (i % 4)), 0.0, 0) for i, x in enumerate(serie(n, 100, 1.6))]
    r = h.indice_tension(fechas, temas, [True] * n)
    assert r[-1][5] == "con volumen"


def test_retraso():
    assert h.retraso("2026-12-01", "2026-12-04") == 3
    assert h.retraso("2026-12-01", "") is None
