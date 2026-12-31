"""Recuperar notas viejas: solo medios verificados, sin repetir y sin tocar lo que el radar ya guardó."""
import gzip
import json

import archivo
import catalogos as cat
import recuperar as r


def linea(url, titulo, hora="20261111151200", visto="20261111154500"):
    extra = f"<PAGE_PRECISEPUBTIMESTAMP>{hora}</PAGE_PRECISEPUBTIMESTAMP><PAGE_TITLE>{titulo}</PAGE_TITLE>"
    return "\t".join(["id", visto, "1", "s", url] + [""] * 13 + ["https://a.co/f.jpg"] + [""] * 7 + [extra])


def test_todos_los_medios_son_verificados():
    assert [m for m in r.SITIOS.values() if not cat.fuente_confiable(m)] == []


def test_solo_entran_notas_de_medios_verificados_y_de_su_dia():
    n = r.leer_filas([linea("https://www.eltiempo.com/justicia/captura-de-jefe-1", "Capturan en Cali a jefe de banda &#xF3; | El Tiempo"),
                      linea("https://otro-sitio.com/una-nota-cualquiera", "Capturan en Cali a jefe de banda"),
                      linea("https://noeltiempo.com/una-nota-cualquiera", "Capturan en Cali a jefe de banda"),
                      linea("https://www.infobae.com/mexico/una-nota-de-afuera", "Capturan en Tijuana a jefe de banda"),
                      linea("https://www.semana.com/politica/articulo/vieja", "Nota de archivo que se leyó otra vez", hora="20250101000000")])
    assert [x[0] for x in n] == ["eltiempo.com"]
    f = r.repartir(n + n, "2026-11-11", "2026-11-11")["2026-11-11"]
    assert len(f) == 1 and len(f[0]) == archivo.ANCHO and f[0][3] == "Capturan en Cali a jefe de banda ó" and f[0][9] == "CO-VAC"


def test_lo_guardado_no_cambia(tmp_path, monkeypatch):
    monkeypatch.setattr(archivo, "CARPETA", tmp_path)
    vieja = r.fila(("semana.com", "https://www.semana.com/nota-guardada-por-el-radar", "Gobierno anuncia reforma a la salud en Bogotá", "20261208150000", ""))
    p = tmp_path / "dias/2026/2026-12-08.json.gz"
    p.parent.mkdir(parents=True)
    p.write_bytes(gzip.compress(json.dumps([vieja]).encode()))
    archivo.guardar("indice.json", {"dias": {"2026-12-08": 1}})
    otra = r.fila(("eltiempo.com", "https://www.eltiempo.com/nota-recuperada-uno", "Capturan en Cali a jefe de banda criminal", "20261208160000", ""))
    r.guardar({"2026-12-08": [vieja, otra], "2026-11-11": [otra]})
    i = archivo.leer("indice.json", None)
    assert i["dias"] == {"2026-11-11": 1, "2026-12-08": 2} and i["recuperados"] == {"2026-11-11": 1, "2026-12-08": 1}
    assert json.loads(gzip.decompress(p.read_bytes()))[0] == vieja
    a = archivo.leer("anios/2026.json", None)
    assert a["desde"] == "2026-11-11" and a["recuperadas"] == 2 and a["propias_desde"] == archivo.INICIO
    # Un año armado antes de anotar lo recuperado se rehace solo.
    archivo.guardar("anios/2026.json", {k: v for k, v in a.items() if k != "recuperadas"})
    archivo.cerrar(i, {})
    assert archivo.leer("anios/2026.json", None) == a
    # Correrlo otra vez no repite nada.
    r.guardar({"2026-12-08": [otra], "2026-11-11": [otra]})
    assert archivo.leer("indice.json", None)["notas"] == 3
