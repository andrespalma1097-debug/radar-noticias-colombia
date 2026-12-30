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
    monkeypatch.setattr(cat, "CANALES_SOLO_FOTO", [])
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
    monkeypatch.setattr(cat, "CANALES_SOLO_FOTO", [])
    monkeypatch.setattr(cat, "MAPAS_NOTICIAS", [])
    monkeypatch.setattr(e, "permitido", lambda _u: True)
    monkeypatch.setattr(e.feedparser, "parse", parse)
    monkeypatch.setattr(e, "pedir", lambda url, _limite: parse(url))  # el segundo intento va con la identificación del radar
    monkeypatch.setattr(e.time, "sleep", lambda *_: None)
    assert list(e.canales_directos()) == [] and len(pedidos) == 2 and e.CANALES_CAIDOS == ["A"]


class HojaFotos(Hoja):
    """Filas [id, titular, medio, enlace, imagen]."""
    escritas, movida = None, False

    def get(self, rango, **_):
        ini = int(rango.split(":")[0].lstrip("A")) - 2
        filas = self.filas[1:] if self.movida and ini else self.filas
        return [[f[0]] for f in filas[ini:]]

    def batch_get(self, rangos, **_):
        col = {e.letra("titulo"): 1, e.letra("fuente"): 2, e.letra("enlace"): 3, e.letra("imagen"): 4}
        r0 = [x.split(":")[0] for x in rangos]
        return [[[f[col[x.rstrip("0123456789")]]] for f in self.filas[int(x.lstrip("ABCDEFGHIJKLMNOPQRSTUVWXYZ")) - 2:]] for x in r0]

    def batch_update(self, cambios, **_):
        self.escritas = {c["range"]: c["values"][0][0] for c in cambios}


def _con_foto(titulo, medio, enlace, foto):
    n = nota(titulo, medio)
    n.update(enlace=enlace, imagen=foto)
    return n


def test_la_nota_de_google_recibe_foto_y_enlace_en_la_misma_vuelta(monkeypatch):
    G = "https://news.google.com/rss/articles/x"
    hoja = HojaFotos([
        ["a" * 16, "Defensoría alerta por riesgo en tres municipios", "Minuto30", G, "-"],
        ["b" * 16, "Alcaldía abre un puente nuevo en Cali", "Pulzo", G, "-"],
        ["c" * 16, "Gobernación entrega un hospital en Neiva", "El Tiempo", G, "-"]])
    estado, caliente = preparar(monkeypatch, [
        _con_foto("Defensoría alerta por riesgo en tres municipios", "Minuto30", "https://minuto30.com/n/1/", "https://minuto30.com/f.jpg"),
        _con_foto("Alcaldía abre un puente nuevo en Cali", "Pulzo", "https://pulzo.com/n/2", "-")])
    leidas = []
    monkeypatch.setattr(e.fotos, "buscar", lambda us, *_: leidas.extend(us) or {u: "https://pulzo.com/g.jpg" for u in us})
    assert r.vuelta(Libro(hoja)) == 0
    le, li = e.letra("enlace"), e.letra("imagen")
    assert hoja.escritas == {f"{le}2": "https://minuto30.com/n/1/", f"{li}2": "https://minuto30.com/f.jpg", f"{le}3": "https://pulzo.com/n/2", f"{li}3": "https://pulzo.com/g.jpg"}
    assert leidas == ["https://pulzo.com/n/2"] and caliente == [1]


def test_si_las_filas_se_movieron_no_se_escribe(monkeypatch):
    hoja = HojaFotos([[str(i) * 16, f"Titular inventado número {i} de la prueba", "Minuto30", "https://news.google.com/x", "-"] for i in range(5)])
    hoja.movida = True
    monkeypatch.setattr(r, "FILAS_COMPLETAR", 3)
    cols = r.leer_recientes(hoja)
    n = _con_foto("Titular inventado número 4 de la prueba", "Minuto30", "https://minuto30.com/n/1/", "https://minuto30.com/f.jpg")
    assert r.completar(hoja, cols, [n], filas=3) == 0 and hoja.escritas is None
