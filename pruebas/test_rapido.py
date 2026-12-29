"""Vía rápida: solo agrega al final, no repite y no espera de más. Titulares inventados; nada sale a internet."""
import threading

import pytest

import catalogos as cat
import noticias_etl as e
import rapido as r


def nota(titulo, fuente="El Tiempo", id_="a" * 16):
    n = {c: "x" for c in e.COL_NOTICIAS}
    n.update(id=id_, titulo=titulo, fuente=fuente, _directa=True)
    return n


class Hoja:
    def __init__(self, filas):
        self.filas, self.agregadas, self.rangos = filas, [], []

    def get(self, rango, **_):
        return [[f[0]] for f in self.filas]

    def batch_get(self, rangos, **_):
        self.rangos = rangos
        ini = int(rangos[0].split(":")[0].lstrip("ABCDEFGHIJKLMNOPQRSTUVWXYZ")) - 2
        return [[[f[k]] for f in self.filas[ini:]] for k in (1, 2)]

    def append_rows(self, filas, **_):
        self.agregadas += filas


class Libro:
    def __init__(self, hoja):
        self.hoja = hoja

    def worksheet(self, _):
        return self.hoja


def preparar(monkeypatch, notas):
    estado, caliente = [], []
    monkeypatch.setattr(e, "leer_medios", lambda: notas)
    monkeypatch.setattr(e, "marcar_estado", lambda _l, fila, proceso, d: estado.append((fila, proceso, d)))
    monkeypatch.setattr(r.calentar, "main", lambda v: caliente.append(1))
    return estado, caliente


def test_agrega_solo_lo_nuevo(monkeypatch):
    hoja = Hoja([["b" * 16, "Alcaldía abre un puente nuevo en Cali", "El Tiempo"]])
    estado, caliente = preparar(monkeypatch, [
        nota("Alcaldía abre un puente nuevo en Cali", id_="c" * 16),      # mismo titular y medio
        nota("Alcaldía abre un puente nuevo en Cali", "Semana", "d" * 16),  # titular ya visto
        nota("Gobernación entrega un hospital en Neiva", id_="e" * 16)])
    assert r.vuelta(Libro(hoja)) == 1
    assert len(hoja.agregadas) == 1 and "'" + "e" * 16 in hoja.agregadas[0]
    assert estado[0][:2] == (10, "rapido") and caliente == [1]


def test_sin_novedades_no_escribe_filas_ni_calienta(monkeypatch):
    hoja = Hoja([["a" * 16, "Titular", "El Tiempo"]])
    estado, caliente = preparar(monkeypatch, [nota("Otro titular", id_="a" * 16)])
    assert r.vuelta(Libro(hoja)) == 0
    assert hoja.agregadas == [] and caliente == [] and estado  # el latido sí se marca


def test_canales_caidos_no_marcan_latido(monkeypatch):
    estado, _ = preparar(monkeypatch, [])
    assert r.vuelta(Libro(Hoja([]))) == 0 and estado == []


def test_lee_solo_las_filas_recientes(monkeypatch):
    monkeypatch.setattr(r, "FILAS_RECIENTES", 2)
    hoja = Hoja([[str(i), f"t{i}", "m"] for i in range(5)])
    cols = r.leer_recientes(hoja)
    assert cols["id"] == list("01234") and cols["titulo"] == ["t3", "t4"]
    assert hoja.rangos[0].endswith("6")


def test_un_sitio_nunca_se_lee_dos_veces_a_la_vez(monkeypatch):
    activos, maximo, candado = {}, {}, threading.Lock()

    def leer(medio, tipo, url):
        s = url.split("/")[2]
        with candado:
            activos[s] = activos.get(s, 0) + 1
            maximo[s] = max(maximo.get(s, 0), activos[s])
        threading.Event().wait(0.01)
        with candado:
            activos[s] -= 1
        return [url], ""

    monkeypatch.setattr(cat, "MEDIOS_RSS", [("A", "https://a.test/1"), ("B", "https://b.test/1"), ("A", "https://a.test/2")])
    monkeypatch.setattr(cat, "MAPAS_NOTICIAS", [("A", "https://a.test/3")])
    monkeypatch.setattr(e, "leer_canal", leer)
    monkeypatch.setattr(e.time, "sleep", lambda *_: None)
    assert [x[2][0][-3:] for x in e.canales_directos()] == ["t/1", "t/1", "t/2", "t/3"]  # conserva el orden
    assert set(maximo.values()) == {1}


def test_una_vuelta_caida_no_tumba_la_corrida(monkeypatch):
    hechas = []

    def vuelta(_libro, ventanas):
        hechas.append(ventanas)
        if len(hechas) == 1:
            raise ConnectionError("Sheets no responde")

    monkeypatch.setenv("ESPERA", "0")
    monkeypatch.setattr(e, "conectar", lambda: object())
    monkeypatch.setattr(r, "vuelta", vuelta)
    monkeypatch.setattr(r.time, "sleep", lambda *_: None)
    r.main()
    assert hechas == [(48,), (48, 96)]


def test_si_fallan_todas_el_flujo_avisa(monkeypatch):
    def vuelta(*_):
        raise ConnectionError("Sheets no responde")

    monkeypatch.setattr(e, "conectar", lambda: object())
    monkeypatch.setattr(r, "vuelta", vuelta)
    monkeypatch.setattr(r.time, "sleep", lambda *_: None)
    with pytest.raises(ConnectionError):
        r.main()


def test_canal_caido_se_reintenta_y_se_reporta(monkeypatch):
    pedidos = []

    def parse(url, **_):
        pedidos.append(url)
        raise ConnectionError("cerró la conexión")

    monkeypatch.setattr(cat, "MEDIOS_RSS", [("A", "https://a.test/1")])
    monkeypatch.setattr(cat, "MAPAS_NOTICIAS", [])
    monkeypatch.setattr(e, "permitido", lambda _u: True)
    monkeypatch.setattr(e.feedparser, "parse", parse)
    monkeypatch.setattr(e.time, "sleep", lambda *_: None)
    assert list(e.canales_directos()) == [] and len(pedidos) == 2 and e.CANALES_CAIDOS == ["A"]
