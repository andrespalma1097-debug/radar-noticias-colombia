"""Canales directos: mapas de noticias, índices de mapas y robots.txt. Titulares inventados; nada sale a internet."""
import urllib.robotparser
from datetime import datetime, timedelta, timezone


import catalogos as cat
import noticias_etl as e


def _hace(horas):
    return (datetime.now(timezone.utc) - timedelta(hours=horas)).strftime("%Y-%m-%dT%H:%M:%SZ")


def _mapa(*notas):
    urls = "".join(
        f"<url><loc>{u}</loc><news:news><news:publication><news:name>X</news:name></news:publication>"
        f"<news:publication_date>{f}</news:publication_date><news:title><![CDATA[{t}]]></news:title></news:news>"
        + (f"<image:image><image:loc>{img}</image:loc></image:image>" if img else "") + "</url>"
        for u, f, t, img in notas)
    return ('<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' + urls + "</urlset>")


MAPA = _mapa(
    ("https://medio.test/bogota/alcaldia-anuncia-nuevo-plan-de-movilidad-para-diciembre", _hace(2),
     "Alcaldía de Bogotá anuncia nuevo plan de movilidad para diciembre", "http://medio.test/foto1.jpg"),
    ("https://medio.test/opinion/columnistas/una-columna-cualquiera", _hace(1),
     "Una columna de opinión que no es noticia del día", ""),
    ("https://medio.test/judicial/capturan-banda-dedicada-al-hurto-de-motos-en-cali", _hace(3),
     "Capturan banda dedicada al hurto de motos en Cali &amp; Jamundí", ""),
)


def test_mapa_a_entradas():
    es = e.entradas_mapa(MAPA, "Medio Prueba")
    assert [x["link"].rsplit("/", 1)[1][:9] for x in es] == ["alcaldia-", "capturan-"]  # la columna queda fuera
    assert es[1]["title"].endswith("Cali & Jamundí")  # entidades decodificadas
    assert es[0]["_img"] == "http://medio.test/foto1.jpg"
    assert es[0]["source"]["title"] == "Medio Prueba"
    assert abs((e.fecha_publicacion(es[0]) - datetime.now(e.ZONA)).total_seconds() + 7200) < 120


def test_fecha_sin_zona_es_bogota():
    xml = _mapa(("https://medio.test/a/b", "2026-12-21T10:00:00", "Titular de prueba con fecha sin zona horaria", ""))
    d = e.fecha_publicacion(e.entradas_mapa(xml, "M")[0])
    assert (d.hour, d.minute) == (10, 0)


def test_indice_baja_al_mapa_mas_reciente(monkeypatch):
    indice = ('<?xml version="1.0"?><sitemapindex><sitemap><loc>https://medio.test/mapa/2026-12-20/</loc></sitemap>'
              '<sitemap><loc>https://medio.test/mapa/latest/</loc></sitemap></sitemapindex>')
    pedidos = []

    def pedir(url, limite=0):
        pedidos.append(url)
        return indice if url.endswith("indice/") else MAPA

    monkeypatch.setattr(e, "pedir", pedir)
    monkeypatch.setattr(e, "permitido", lambda url: True)
    assert e.leer_mapa("https://medio.test/indice/") == MAPA
    assert pedidos == ["https://medio.test/indice/", "https://medio.test/mapa/latest/"]


def _robots(texto):
    rp = urllib.robotparser.RobotFileParser()
    rp.parse(texto.splitlines())
    return rp


def test_robots_respetado(monkeypatch):
    monkeypatch.setattr(e, "ROBOTS", {
        "https://si.test": _robots("User-agent: *\nDisallow: /admin/\n\nUser-agent: GPTBot\nDisallow: /"),
        "https://no.test": _robots("User-agent: RadarNoticias\nDisallow: /"),
        "https://parcial.test": _robots("User-agent: *\nDisallow: /rss/"),
    })
    assert e.permitido("https://si.test/rss/feed.xml")
    assert not e.permitido("https://no.test/rss/feed.xml")
    assert not e.permitido("https://parcial.test/rss/feed.xml")
    assert e.permitido("https://parcial.test/sitemap-news.xml")


def test_leer_medios_omite_lo_prohibido_y_cuenta_por_medio(monkeypatch, capsys):
    monkeypatch.setattr(cat, "MEDIOS_RSS", [("El Tiempo", "https://no.test/rss.xml")])
    monkeypatch.setattr(cat, "MAPAS_NOTICIAS", [("El Espectador", "https://si.test/news-sitemap.xml")])
    monkeypatch.setattr(e, "permitido", lambda url: "no.test" not in url)
    monkeypatch.setattr(e, "leer_mapa", lambda url: MAPA)
    monkeypatch.setattr(e.time, "sleep", lambda *_: None)
    filas = e.leer_medios()
    salida = capsys.readouterr().out
    assert "Canal de El Tiempo omitido" in salida
    assert {f["fuente"] for f in filas} == {"El Espectador"}
    assert len(filas) == 2 and all(f["_directa"] for f in filas)
    assert any(f["imagen"] == "https://medio.test/foto1.jpg" for f in filas)  # http pasa a https
    assert "Por grupo dueño: Valorem 2" in salida


def test_catalogo_canales():
    todos = cat.MEDIOS_RSS + cat.MAPAS_NOTICIAS
    for medio, url in todos:
        assert url.startswith("https://"), url
        assert cat.fuente_confiable(medio), medio  # solo medios de la lista verificada
        assert medio in cat.GRUPO_MEDIO, medio  # cada canal tiene su grupo dueño anotado
    assert len({m for m, _ in todos}) >= 15


def test_mapa_con_milisegundos_y_zona():
    """El Meridiano publica la fecha con milisegundos y zona horaria (-05:00): debe leerse igual."""
    xml = ("<urlset><url><loc>https://elmeridiano.co/cordoba/pais/nota-1tya9y</loc><news:news>"
           "<news:publication_date>2026-12-22T05:00:57.697-05:00</news:publication_date>"
           "<news:title>Titular regional de prueba con largo suficiente</news:title></news:news></url></urlset>")
    r = e.entradas_mapa(xml, "El Meridiano")
    assert len(r) == 1 and r[0]["source"]["title"] == "El Meridiano"
    assert r[0]["published_parsed"].tm_hour == 10  # 05:00 en Colombia son las 10:00 UTC


def test_regionales_nuevos_tienen_dueno_y_son_verificados():
    for medio in ("El Nuevo Dia (Colombia)", "El Meridiano"):
        assert medio in cat.GRUPO_MEDIO and cat.fuente_confiable(medio)


def test_hora_adelantada_y_nota_sin_fecha(monkeypatch):
    """Un medio que marca la hora adelantada no puede quedar horas en «hace 1 min»; una nota sin fecha no entra."""
    def nota(t, horas):
        f = None if horas is None else (datetime.now(timezone.utc) + timedelta(hours=horas)).timetuple()
        return {"title": t, "link": "https://medio.test/" + t[:12].replace(" ", "-"), "published_parsed": f}

    es = [nota("Capturan en Ocaña a dos hombres por el homicidio de un comerciante", 4),
          nota("Capturan en Cali a tres hombres por el homicidio de un taxista", None),
          nota("Capturan en Neiva a una mujer por el homicidio de su vecino", 40),
          nota("Capturan en Pasto a un hombre por el homicidio de su hermano", -2)]
    monkeypatch.setattr(e, "canales_directos", lambda: [("El Tiempo", "rss", es)])
    filas = e.leer_medios()
    assert [f["titulo"].split()[2] for f in filas] == ["Ocaña", "Pasto"]
    assert all(e.a_datetime(f["publicado"]) <= datetime.now(e.ZONA) for f in filas)


def test_un_titular_sin_tema_deja_su_foto_para_la_nota_de_google(monkeypatch):
    """La nota de Guapi entró por Google Noticias y su medio la traía con foto, pero sin un tema reconocible se descartaba."""
    ahora = datetime.now(timezone.utc).timetuple()
    t = "Defensoría alerta por riesgo extremo en Guapi, Timbiquí y López de Micay"
    sin = {"title": t, "link": "https://m30.test/guapi/", "published_parsed": ahora, "_img": ""}
    con = dict(sin, _img="https://m30.test/guapi.jpg")
    monkeypatch.setattr(e, "canales_directos", lambda: [("Minuto30", "mapa", [sin]), ("Minuto30", "mapa", [con])])
    assert e.leer_medios() == []
    assert e.CRUCE[e.clave_nota(t, "Minuto30")] == ("https://m30.test/guapi.jpg", "https://m30.test/guapi/")


def test_canal_solo_foto_no_agrega_notas(monkeypatch):
    t = "Capturan en Cali a tres hombres por el homicidio de un taxista"
    nota = {"title": t, "link": "https://c.test/nota", "published_parsed": datetime.now(timezone.utc).timetuple()}
    monkeypatch.setattr(e, "canales_directos", lambda: [("Colombia.com", "rss", [nota])])
    assert e.leer_medios() == [] and e.CRUCE[e.clave_nota(t, "Colombia.com")][1] == "https://c.test/nota"
