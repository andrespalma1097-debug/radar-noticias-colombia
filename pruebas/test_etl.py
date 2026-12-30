"""Pruebas del recolector de noticias con un RSS simulado. Ninguna sale a internet."""
from datetime import datetime, timedelta

import feedparser
import pytest

import catalogos as cat
import noticias_etl as e

XML = """<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Prueba</title>
<item><title>Sube el dólar en Colombia por la inflación - La República</title>
<link>https://news.google.com/rss/articles/AAA</link>
<pubDate>Wed, 09 Dec 2026 15:30:00 GMT</pubDate>
<source url="https://www.larepublica.co">La República</source></item>
<item><title>=SUMA(1,1) titular raro - Semana</title>
<link>https://news.google.com/rss/articles/BBB</link>
<pubDate>Wed, 09 Dec 2026 02:10:00 GMT</pubDate>
<source url="https://www.semana.com">Semana</source></item>
<item><title>Sin fuente separada pero con guion - El Tiempo</title>
<link>https://news.google.com/rss/articles/CCC</link>
<pubDate>Tue, 08 Dec 2026 12:00:00 GMT</pubDate></item>
</channel></rss>"""

_parse = feedparser.parse


@pytest.fixture(autouse=True)
def sin_red(monkeypatch):
    monkeypatch.setattr(e.time, "sleep", lambda *_: None)
    monkeypatch.setattr(e, "leer_medios", lambda: [])
    monkeypatch.setattr(e, "leer_videos", lambda: [])


@pytest.fixture
def noticias(monkeypatch):
    monkeypatch.setattr(e.feedparser, "parse", lambda url, **kw: _parse(XML))
    return e.recolectar()


def test_recolecta_sin_repetir(noticias):
    assert len(noticias) == 3


def test_fuente_fecha_y_hora(noticias):
    n = {x["enlace"][-3:]: x for x in noticias}
    assert n["AAA"]["fuente"] == "La República" and n["AAA"]["titulo"].startswith("Sube el dólar")
    assert n["AAA"]["fecha"] == "2026-12-09" and n["AAA"]["hora"] == 10
    assert n["BBB"]["fecha"] == "2026-12-08" and n["BBB"]["hora"] == 21
    assert n["CCC"]["fuente"] == "El Tiempo" and n["CCC"]["titulo"].endswith("guion")


def test_texto_externo_nunca_es_formula(noticias):
    n = {x["enlace"][-3:]: x for x in noticias}
    fila = e.fila_hoja(n["BBB"])
    titulo = fila[e.COL_NOTICIAS.index("titulo")]
    assert titulo.startswith("'="), titulo
    assert fila[e.COL_NOTICIAS.index("id")].startswith("'")


def test_no_escribe_si_responden_pocas_busquedas(monkeypatch):
    # Solo responde una de cada cuatro búsquedas: el ETL debe salir sin escribir nada.
    contador = {"n": 0}

    def parse(url, **kw):
        contador["n"] += 1
        return _parse(XML) if contador["n"] % 4 == 0 else _parse("<rss></rss>")

    monkeypatch.setattr(e.feedparser, "parse", parse)
    with pytest.raises(SystemExit) as fin:
        e.recolectar()
    assert fin.value.code == 1


class HojaFalsa:
    def __init__(self):
        self.filas = []

    def append_rows(self, filas, **kw):
        self.filas += [list(f) for f in filas]


def cols_vacias():
    return {c: [] for c in e.COL_LEIDAS}


def test_guardar_no_duplica(noticias):
    hoja = HojaFalsa()
    cols = e.guardar_noticias(hoja, noticias, cols_vacias())
    assert len(hoja.filas) == 3 and len(cols["id"]) == 3
    e.guardar_noticias(hoja, noticias, cols)
    assert len(hoja.filas) == 3, "una segunda corrida no debe repetir filas"


def test_palabras_solo_de_la_ultima_semana(noticias):
    class HojaPalabras:
        def update(self, values, **kw):
            self.valores = values

        def batch_clear(self, *a, **kw):
            pass

    cols = cols_vacias()
    for n in noticias:
        for c in e.COL_LEIDAS:
            cols[c].append(n[c])
    hoy = datetime.now(e.ZONA).strftime("%Y-%m-%d")
    cols["fecha"] = [hoy] * len(noticias)
    hp = HojaPalabras()
    e.actualizar_palabras(cols, hp)
    assert hp.valores[0] == e.COL_PALABRAS and len(hp.valores) > 1
    cols["fecha"] = [(datetime.now(e.ZONA) - timedelta(days=30)).strftime("%Y-%m-%d")] * len(noticias)
    e.actualizar_palabras(cols, hp)
    assert len(hp.valores) == 1


def test_parte_google_cuenta_solo_los_ultimos_dias():
    from datetime import date
    hoy = date(2026, 12, 22)
    cols = {"fecha": ["2026-12-22", "2026-12-21", "2026-12-20", "2026-12-01"],
            "enlace": ["https://news.google.com/rss/articles/x", "https://www.eltiempo.com/a",
                       "https://news.google.com/rss/articles/y", "https://news.google.com/rss/articles/z"]}
    assert e.parte_google(cols, hoy) == (2, 3, 66.7)
    assert e.parte_google({"fecha": [], "enlace": []}, hoy) == (0, 0, 0.0)


def test_clave_nota_cruza_firma_y_el_pais_de_cali():
    a = e.clave_nota("Medellín: una ciudad atrapada en su propia movilidad | El Colombiano", "El Colombiano")
    assert a == e.clave_nota("Medellín: una ciudad atrapada en su propia movilidad", "El Colombiano")
    assert e.clave_nota("Alcalde de Cali anuncia obras", "El País") == e.clave_nota("Alcalde de Cali anuncia obras", "El País Cali")
    # Una barra que no es la firma del medio se queda.
    assert e.sin_firma("Petro | Uribe: el debate", "Semana") == "Petro | Uribe: el debate"


def test_separar_fuente_quita_la_firma():
    t, f = e.separar_fuente({"title": "Cae alias X en Bello | El Colombiano - El Colombiano", "source": {"title": "El Colombiano"}})
    assert (t, f) == ("Cae alias X en Bello", "El Colombiano")


def test_archivo_disfrazado_de_noticia():
    """Google Noticias reindexa páginas viejas y les pone la fecha de hoy (visto con la Registraduría el 29 dic 2026)."""
    hoy = datetime(2026, 12, 29, 8, 0)
    assert cat.titular_viejo("Con identificación biométrica se realizó este domingo 6 de noviembre la elección atípica", hoy)
    assert not cat.titular_viejo("Pico y placa en Bogotá para hoy martes 29 de diciembre", hoy)
    assert not cat.titular_viejo("Así será la marcha del sábado 9 de enero en Medellín", hoy)
    assert not cat.titular_viejo("Capturan a dos personas por hurto en Cali", hoy)


def test_fuentes_excluidas():
    for f in ("Registraduría Nacional del Estado Civil", "ministerio-interior", "Presidencia de la República Dominicana", "MMA – Ministerio del Medio Ambiente"):
        assert cat.fuente_excluida(f) and not cat.fuente_confiable(f)
    for f in ("Ministerio de Ambiente y Desarrollo Sostenible", "Presidencia de la República", "Bogota.gov.co", "Procuraduria General de la Nación", "El Tiempo"):
        assert not cat.fuente_excluida(f) and cat.fuente_confiable(f)


def test_reparar_quita_las_notas_con_hora_futura(monkeypatch):
    import noticias_etl as m
    from datetime import datetime, timedelta
    ahora = datetime.now(m.ZONA)
    f = lambda d: (ahora + d).strftime("%Y-%m-%d %H:%M:%S")
    quitadas = []
    monkeypatch.setattr(m, "borrar_filas", lambda hoja, filas: quitadas.extend(filas))
    cols = {"id": ["a" * 16, "b" * 16], "titulo": ["Una noticia de hoy", "Otra con el reloj adelantado"],
            "fuente": ["Semana", "El Meridiano"], "enlace": ["https://a.co/1", "https://b.co/2"],
            "publicado": [f(-timedelta(hours=1)), f(timedelta(hours=3))]}
    assert "publicado" in m.COL_LEIDAS
    assert m.reparar(None, cols)["id"] == ["a" * 16] and quitadas == [3]


def test_palabra_dura_que_no_es_hecho_grave():
    import catalogos as cat
    n = lambda t: cat.calcular_criticidad(t, "Política y gobierno")
    # Lo negado, lo que se quiere prevenir y los nombres comunes no son hechos graves.
    assert n("Westcol afirma que desde que Abelardo llegó a la presidencia, ya no hay corrupción en las cárceles") == 1
    assert n("Accidente sin heridos ni muertos en Cali") < 4
    assert n("¿Cómo prevenir incendios durante la temporada de El Niño?") < 4
    assert n("Feria Deportiva de Cali: deportes de combate y esports") < 4
    # Un hecho grave sigue siéndolo aunque el titular también niegue algo.
    assert n("Sin muertos: atentado con carro bomba en Cauca") == 5
    assert n("Hallan sin vida a la niña desaparecida en Sesquilé") == 4
    assert n("Yahir Acuña, capturado por presunta corrupción") == 4


def test_el_papa_no_es_un_cultivo():
    import catalogos as cat
    assert cat.clasificar_categoria("El papa interviene en la crisis entre Cuba y Estados Unidos y pide frenar la violencia") != "Agro y campo"
    assert cat.clasificar_categoria("Sube el precio de la papa por las heladas en Boyacá") == "Agro y campo"
    assert cat.clasificar_categoria("Productores de papa pastusa piden ayuda") == "Agro y campo"
