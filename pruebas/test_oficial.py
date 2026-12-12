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
