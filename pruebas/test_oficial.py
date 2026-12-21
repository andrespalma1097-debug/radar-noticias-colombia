from datetime import date

import oficial as o


def test_desde_mes_retrocede_anios():
    assert o.desde_mes(date(2026, 12, 12), 25) == date(2024, 11, 1)


def test_resumir_suma_nacional_y_marca_mes_parcial():
    api = [{"mes": "2026-10-01T00:00:00.000", "cod_depto": "76", "departamento": "VALLE", "n": "183"},
           {"mes": "2026-10-01T00:00:00.000", "cod_depto": "5", "departamento": "ANTIOQUIA", "n": "144"},
           {"mes": "2026-09-01T00:00:00.000", "cod_depto": "76", "departamento": "VALLE", "n": "170"},
           {"mes": "2026-10-01T00:00:00.000", "cod_depto": "00", "departamento": "SIN DATO", "n": "4"}]
    f = o.resumir("homicidio", api, "2026-10-30T00:00:00.000", "Homicidio", "m8fd-ahd9", "cantidad", "x")
    d = {(r[3], r[4]): r for r in f}
    assert d[("2026-10", "CO")][6] == 327 and d[("2026-10", "CO-ANT")][6] == 144
    assert d[("2026-10", "CO")][9] == "sí" and d[("2026-09", "CO-VAC")][9] == "no"
    assert ("2026-10", None) not in d


def test_mes_completo_en_conjunto_con_pocos_casos():
    api = [{"mes": "2026-10-01T00:00:00.000", "cod_depto": "41", "departamento": "HUILA", "n": "5"}]
    f = o.resumir("masacre", api, "2026-10-26T00:00:00.000", "Masacres", "u8eq-92tb", "victimas", "x", corte_ref="2026-10-31T00:00:00.000")
    assert all(r[9] == "no" for r in f) and f[0][8] == "2026-10-26"


def test_hurto_y_extorsion_no_cierran_el_mes_del_corte():
    api = [{"mes": "2026-11-01T00:00:00.000", "cod_depto": "11", "departamento": "BOGOTA D.C.", "n": "3262"},
           {"mes": "2026-10-01T00:00:00.000", "cod_depto": "11", "departamento": "BOGOTA D.C.", "n": "6000"}]
    for clave, esperado in (("hurto", "sí"), ("extorsion", "sí"), ("homicidio", "no")):
        f = o.resumir(clave, api, "2026-11-30T00:00:00.000", clave, "x", "cantidad", "x")
        d = {(r[3], r[4]): r[9] for r in f}
        assert d[("2026-11", "CO")] == esperado and d[("2026-10", "CO")] == "no"


def test_cada_delito_oficial_lo_conoce_el_backend():
    import pathlib
    gs = (pathlib.Path(o.__file__).parent / "apps_script" / "Codigo.gs").read_text(encoding="utf-8")
    for clave, _, _, _, tipo in o.DELITOS:
        assert f"{clave}: '{tipo}'" in gs
