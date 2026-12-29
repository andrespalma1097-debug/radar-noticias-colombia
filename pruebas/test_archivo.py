"""El archivo diario y la cifra única de notas: la API los expone y el tablero los usa."""
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
GS = (RAIZ / "apps_script" / "Codigo.gs").read_text(encoding="utf-8")
TAB = (RAIZ / "apps_script" / "Tablero.html").read_text(encoding="utf-8")


def test_api_tiene_cifras_y_archivo_con_sesion():
    assert "case 'cifras':\n      sesion_(req.t);\n      return cifras35_();" in GS
    assert "case 'archivo':\n      sesion_(req.t);\n      return archivo35_(req);" in GS


def test_calentar_cache_archiva_y_cuenta():
    assert "try { archivar35(); } catch (err)" in GS
    # NOTAS_DIA nunca baja y el archivo no se reescribe con menos notas que antes.
    assert "if (!a || v > a[3])" in GS
    assert "info.total[d] > (ya[d] ? ya[d][1] : 0)" in GS


def test_tablero_tiene_fechas_y_cifra_unica():
    for x in ("verFechas35", "api('archivo'", "api('cifras')", "MAX_DIAS35 = 31", "Es la misma cifra de la hoja de vida"):
        assert x in TAB
