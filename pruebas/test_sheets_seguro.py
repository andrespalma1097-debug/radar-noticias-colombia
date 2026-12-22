"""Cliente de Google Sheets con reintentos. Sin red: se simulan las respuestas y no se espera de verdad."""
import gspread
import pytest

import noticias_etl as etl


class Respuesta:
    def __init__(self, codigo):
        self.status_code = codigo
        self.ok = codigo < 400
        self.text = ""

    def json(self):
        return {"error": {"code": self.status_code, "message": "simulado", "status": "X"}}


def cliente_con(respuestas, monkeypatch):
    """Un cliente cuya llamada base devuelve, en orden, las respuestas dadas (código o excepción)."""
    esperas = []
    monkeypatch.setattr(etl.time, "sleep", lambda s: esperas.append(s))
    cola = list(respuestas)

    def base(self, *a, **k):
        r = cola.pop(0)
        if isinstance(r, Exception):
            raise r
        if r >= 400:
            raise gspread.exceptions.APIError(Respuesta(r))
        return Respuesta(r)

    monkeypatch.setattr(gspread.http_client.HTTPClient, "request", base)
    c = etl.ClienteSheetsSeguro.__new__(etl.ClienteSheetsSeguro)
    return c, esperas, cola


def test_reintenta_cuota_y_falla_del_servidor(monkeypatch):
    c, esperas, cola = cliente_con([429, 503, 200], monkeypatch)
    assert c.request("get", "x").status_code == 200
    assert esperas == [2, 5] and not cola


def test_reintenta_conexion_caida(monkeypatch):
    c, esperas, _ = cliente_con([ConnectionError("caída"), 200], monkeypatch)
    assert c.request("get", "x").ok and esperas == [2]


def test_error_de_permiso_no_se_reintenta(monkeypatch):
    c, esperas, _ = cliente_con([403, 200], monkeypatch)
    with pytest.raises(gspread.exceptions.APIError):
        c.request("get", "x")
    assert esperas == []


def test_se_rinde_despues_de_cinco_reintentos(monkeypatch):
    c, esperas, cola = cliente_con([500] * 6 + [200], monkeypatch)
    with pytest.raises(gspread.exceptions.APIError):
        c.request("get", "x")
    assert esperas == [2, 5, 10, 20, 30] and cola == [200]
    assert sum(esperas) < 15 * 60  # muy por debajo del tope del flujo
