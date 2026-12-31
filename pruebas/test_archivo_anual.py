"""Archivo por año: los días cerrados se guardan completos y el resumen sale de ellos."""
import base64
import gzip
import json
import pathlib

import pytest

import archivo

RAIZ = pathlib.Path(__file__).resolve().parent.parent


def nota(ts, titulo, medio, tema="Salud", iso="CO-DC", tipo="noticia"):
    return [ts, tema, "x", titulo, medio, "", 2, 0, "Nacional", iso, "Bogotá D.C.", "Bogotá", 4.6, -74, "", "https://a.co/" + medio.replace(" ", ""), "", tipo, "", ""]


def gz(filas):
    return base64.b64encode(gzip.compress(json.dumps(filas).encode())).decode()


T0 = 1_797_500_000_000
FUERTE = "Explosión en bodega de Fontibón deja catorce heridos y evacuación masiva"
DIA = [nota(T0 + i, FUERTE, m) for i, m in enumerate(["El Tiempo", "Semana", "Blu Radio", "La FM"])] + \
      [nota(T0 + 9, "Hospital de Cali estrena sala infantil", "El País", iso="CO-VAC"), nota(T0 + 10, "Estreno de telenovela", "Kienyke", tipo="entretenimiento")]


def api(dias):
    def llamar(c):
        if c["a"] == "publico":
            return {"ok": True, "t": "x"}
        if c["a"] == "cifras":
            return {"ok": True, "listo": True, "total": 9, "fechas": ["2026-10-11"], "tema": {}, "grupo": {"Bienestar": [9]}, "muestra": ["2026-10-11"]}
        if c["a"] == "titulares":
            return {"ok": True, "filas": [["2026-10-11", "Salud", "volumen", "Titular viejo", "Semana", "", 3, 2, 0, ""]]}
        if "dia" not in c:
            return {"ok": True, "dias": [[d, len(f)] for d, f in sorted(dias.items())]}
        return {"ok": True, "gz": gz(dias[c["dia"]])}
    return llamar


@pytest.fixture(autouse=True)
def carpeta(tmp_path, monkeypatch):
    monkeypatch.setattr(archivo, "CARPETA", tmp_path)
    return tmp_path


def test_guarda_2026_y_2027_por_separado(carpeta):
    dias = {"2026-12-08": DIA, "2026-12-31": DIA, "2027-01-01": DIA[:5]}
    assert archivo.copiar_dias(api(dias)) == ["2026", "2027"]
    i = archivo.leer("indice.json", None)
    # El 8 de diciembre es de la muestra: se guarda, pero no suma en el año.
    assert i["dias"] == {"2026-12-08": 6, "2026-12-31": 6, "2027-01-01": 5} and i["notas"] == 17 and i["anios"] == [2026, 2027]
    a = archivo.leer("anios/2026.json", None)
    assert a["todo"]["n"] == 5 and list(a["mes"]) == ["2026-12"] and a["dia"] == {"2026-12-31": 5}
    t = a["todo"]["top"]
    assert len(t) == 1 and t[0]["m"] == 4 and t[0]["t"] == FUERTE
    assert json.loads(gzip.decompress((carpeta / "dias/2026/2026-12-31.json.gz").read_bytes())) == DIA
    # Sin nada nuevo no cambia ningún año.
    assert archivo.copiar_dias(api(dias)) == []


def test_un_dia_nunca_pierde_notas():
    archivo.copiar_dias(api({"2027-01-02": DIA}))
    archivo.copiar_dias(api({"2027-01-02": DIA[:3]}))
    assert archivo.leer("indice.json", None)["dias"]["2027-01-02"] == 6
    mas = DIA + [nota(T0 + 20, "Otra nota", "Semana")]
    assert archivo.copiar_dias(api({"2027-01-02": mas})) == ["2027"]
    assert archivo.leer("anios/2027.json", None)["todo"]["n"] == 6


def test_un_dia_danado_no_se_guarda():
    malo = api({"2027-01-03": [[1, 2]]})
    assert archivo.copiar_dias(malo) == [] and archivo.leer("indice.json", None)["dias"] == {}


def test_la_noticia_de_varios_dias_sale_una_vez():
    r = [archivo.resumir_dia(DIA), archivo.resumir_dia(DIA[:3])]
    assert [t["m"] for t in archivo.mas_contado(r)] == [4]


def test_contratos_del_anio_sin_personas():
    vistas = []

    def pedir(u):
        vistas.append(archivo.urllib.parse.unquote_plus(u))
        return [{"k": "2026-12-01T00:00:00.000", "n": "3", "v": "10"}]
    c = archivo.contratos(2026, pedir)
    assert c["anio"] == 2026 and c["raros"] == 3
    assert all("fecha_de_firma >= '2026-01-01" in u for u in vistas if ":updated_at" not in u)
    # Los nombres de contratistas solo salen de consultas limitadas a empresas.
    assert all(archivo.EMPRESA in u for u in vistas if "proveedor_adjudicado" in u.split("$where")[0])


def test_el_flujo_solo_escribe_en_su_rama():
    y = (RAIZ / ".github/workflows/archivo.yml").read_text(encoding="utf-8")
    assert "HEAD:archivo" in y and "HEAD:main" not in y and "secrets." not in y


def test_guarda_los_conteos_y_titulares_de_antes(monkeypatch):
    archivo.copiar_dias(api({"2026-12-31": DIA}))
    assert archivo.leer("cifras.json", None)["total"] == 9 and archivo.leer("titulares.json", None)[0][3] == "Titular viejo"
    # Una respuesta más corta no borra lo que ya estaba.
    archivo.guardar_historia(lambda c: {"ok": True, "listo": True, "total": 1, "filas": []}, "x")
    assert archivo.leer("cifras.json", None)["total"] == 9 and len(archivo.leer("titulares.json", None)) == 1


def test_el_flujo_no_publica_menos_dias():
    y = (RAIZ / ".github/workflows/archivo.yml").read_text(encoding="utf-8")
    assert y.index('"$ahora" -lt "$antes"') < y.index("push --quiet --force")
