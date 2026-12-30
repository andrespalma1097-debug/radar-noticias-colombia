"""Dirección propia de las notas de Google Noticias: páginas inventadas; nada sale a internet."""
from datetime import datetime

import enlaces as n
import fotos as f
import noticias_etl as e

TIT = "Defensoría emite Alerta Temprana por riesgo para comunidades del Pacífico caucano"
PORTADA = f"""<html><body><a href="/noticias">Noticias</a>
<h2><a class="x" href="https://www.entidad.test/web/guest/w/alerta-temprana-038-2026?redirect=%2F">{TIT}</a></h2>
<a href="/w/gobernaci\u00f3n-entrega-puente-nuevo-sobre-el-r\u00edo-cauca-en-timb\u00edo"><img src="a.jpg"></a>
<a href="https://otro.test/w/una-direccion-de-otro-sitio">{TIT} en otro sitio</a></body></html>"""
PUENTE = "Gobernación entrega puente nuevo sobre el río Cauca en Timbío"


def test_empareja_por_titular_y_por_direccion():
    notas = n.notas_de(PORTADA, "https://www.entidad.test/", "entidad.test")
    assert all("entidad.test" in u for u, _ in notas)
    r = n.emparejar([TIT, PUENTE, "Otra noticia distinta que no está en la portada del medio"], notas)
    assert r == {TIT: "https://www.entidad.test/web/guest/w/alerta-temprana-038-2026",
                 PUENTE: "https://www.entidad.test/w/gobernaci%C3%B3n-entrega-puente-nuevo-sobre-el-r%C3%ADo-cauca-en-timb%C3%ADo"}


def test_una_direccion_parecida_no_basta():
    notas = [("https://a.test/capturan-a-tres-hombres-por-homicidio-en-cali", "")]
    assert n.emparejar(["Capturan a tres mujeres por hurto en Medellín tras operativo"], notas) == {}
    assert n.emparejar(["Capturan a dos personas"], notas) == {}


def test_lee_mapa_de_noticias_con_cdata():
    xml = f"<?xml version='1.0'?><urlset><url><loc>https://a.test/noticias/nota-123456</loc><news:news><news:title><![CDATA[{TIT}]]></news:title></news:news></url></urlset>"
    assert n.emparejar([TIT], n.notas_de(xml, "https://a.test/x.xml", "a.test")) == {TIT: "https://a.test/noticias/nota-123456"}


def test_buscar_respeta_robots_y_sigue_si_un_sitio_falla(monkeypatch):
    monkeypatch.setattr(n, "PAUSA", 0)
    pedidas = []

    def pedir(u, limite=0):
        pedidas.append(u)
        if "caido" in u:
            raise OSError("no contesta")
        return "" if u.endswith("robots.txt") else PORTADA

    r = n.buscar({"https://www.entidad.test": [TIT], "https://caido.test": [TIT], "https://no.test": [TIT]}, 5, lambda u: "no.test" not in u, pedir)
    assert list(r) == [("https://www.entidad.test", TIT)]
    assert "https://no.test/" not in pedidas


def test_guarda_el_enlace_junto_con_la_foto(monkeypatch):
    hoy = datetime.now(e.ZONA).strftime("%Y-%m-%d")
    g = "https://news.google.com/rss/articles/"
    cols = {"fecha": [hoy, hoy, "2020-01-01", hoy], "titulo": [TIT, TIT, TIT, PUENTE], "fuente": ["Entidad", "Otra", "Entidad", "Entidad"],
            "enlace": [g + "a", g + "b", g + "c", "https://www.entidad.test/ya"]}
    monkeypatch.setattr(e, "SITIOS", {"Entidad": "https://www.entidad.test"})
    monkeypatch.setattr(e.enlaces, "buscar", lambda p, *_: {("https://www.entidad.test", TIT): "https://www.entidad.test/w/x"} if p == {"https://www.entidad.test": [TIT]} else {})
    escritas = []

    class Hoja:
        def batch_update(self, cambios, **_):
            escritas.extend(cambios)

    cols["imagen"] = ["ninguna", "ninguna", "ninguna", "https://x.test/ya.jpg"]
    nuevos = e.enlaces_propios(cols)
    assert nuevos == {0: "https://www.entidad.test/w/x"} and escritas == []
    monkeypatch.setattr(e.fotos, "buscar", lambda us, *_: {u: "https://www.entidad.test/f.jpg" for u in us})
    e.fotos_pendientes(Hoja(), cols, nuevos)
    assert {c["range"]: c["values"][0][0] for c in escritas} == {f"{e.letra('enlace')}2": "https://www.entidad.test/w/x",
                                                                 f"{e.letra('imagen')}2": "https://www.entidad.test/f.jpg"}


def test_foto_del_cuerpo_en_sitios_del_estado(monkeypatch):
    monkeypatch.setattr(f, "PAUSA", 0)
    pagina = (f'<meta property="og:title" content="x"></head><img src="/logo.svg"><h1>Navegación</h1><h1>{TIT}</h1><img src="/i/icono.png" width="20">'
              '<img alt="" src="/documents/20123/0/Defensori%CC%81a+emite.jpg/abc?t=1&amp;v=2">')
    u = "https://www.defensoria.gov.co/w/x"
    r = f.buscar([u], 5, lambda _: True, "x", lambda *_, **__: pagina)
    assert r == {u: "https://www.defensoria.gov.co/documents/20123/0/Defensori%CC%81a+emite.jpg/abc?t=1&v=2"}


def test_titular_parecido_del_mismo_medio():
    canal = [("https://c.test/4x1000", "Los pensionados pueden sacar su mesada sin pagar 4x1000 en 2027: el tope que aplica y la cuenta que necesita"),
             ("https://c.test/pyp-med", "Pico y placa en Medellín hoy miércoles 30 de diciembre: placas y horarios"),
             ("https://c.test/temblor", "Temblor hoy en Colombia: sismo de magnitud 3.5 sacudió Santander esta mañana")]
    t = "Los pensionados podrán sacar su mesada sin pagar 4x1000 en 2027: ¿Qué tipo de cuenta necesitan?"
    assert n.parecidos([t], canal) == {t: "https://c.test/4x1000"}
    assert n.parecidos(["Pico y placa en Bogotá hoy miércoles 30 de diciembre: placas y horarios"], canal) == {}   # otra ciudad
    assert n.parecidos(["Temblor hoy en Colombia: sismo de magnitud 4.1 sacudió Santander esta mañana"], canal) == {}  # otro sismo
    assert n.parecidos([t], canal + [("https://c.test/otra", canal[0][1] + " hoy")]) == {}  # dos candidatas: ninguna


def test_secciones_en_vez_de_mapas():
    assert n.paginas("https://www.pulzo.com", None)[:2] == ["https://www.pulzo.com/", "https://www.pulzo.com/nacion"]


def test_foto_de_un_medio_que_no_la_declara(monkeypatch):
    monkeypatch.setattr(f, "PAUSA", 0)
    pagina = f'<head></head><img src="/CORRILLOS-LOGO.png"><h1>{TIT}</h1><img width="1089" src="https://www.corrillos.com.co//wp-content/nota.jpg"><img width="423" src="/otra.jpg">'
    u = "https://www.corrillos.com.co/nota/"
    assert f.buscar([u], 5, lambda _: True, "x", lambda *_, **__: pagina) == {u: "https://www.corrillos.com.co//wp-content/nota.jpg"}
