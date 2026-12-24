import banco as b


def test_particion_fija():
    assert [b.particion(n) for n in (1, 7, 8, 9, 10, 17)] == ["ajuste", "prueba", "prueba", "prueba", "ajuste", "prueba"]


def test_evaluar_cuenta_aciertos_falsos_y_omitidos():
    filas = [(1, "Asesinan a comerciante en Cali", "Seguridad y orden público"),
             (2, "Ejército destruyó artefacto explosivo en Neiva", "Seguridad y orden público"),
             (3, "Masacre en Tumaco deja cinco muertos", "Seguridad y orden público"),
             (7, "Alcalde presentó plan de seguridad", "Seguridad y orden público")]
    et = {1: ("homicidio", None), 2: ("ninguno", None), 3: ("masacre", 5.0), 7: ("ninguno", None)}
    r = b.evaluar(filas, et)
    t = r["todo"]
    assert t["masacre"]["vp"] == 1 and t["masacre"]["cifra_ok"] == 1
    assert t["_total"]["n"] == 4 and t["_total"]["fp"] == 0
    assert "prueba" in r and r["prueba"]["_total"]["n"] == 1


def test_muestra_sin_repetidos_y_con_tope_por_medio():
    ns = [dict(id=str(i), titulo=f"Asesinan a hombre número {i % 50}", fuente="A" if i % 3 else "B",
               categoria="Seguridad y orden público") for i in range(400)]
    m = b.muestra(ns, n=100)
    assert len({x["titulo"] for x in m}) == len(m) and max(sum(1 for x in m if x["fuente"] == f) for f in "AB") <= 25


def test_ids_ampliacion_en_orden_sin_repetir(tmp_path):
    (tmp_path / "ampliacion_20261223.txt").write_text("# comentario\nb1\na2\nb1\n", encoding="utf-8")
    (tmp_path / "ampliacion_20270110.txt").write_text("c3\na2\n", encoding="utf-8")
    (tmp_path / "otro.txt").write_text("z9\n", encoding="utf-8")
    assert b.ids_ampliacion(str(tmp_path)) == ["b1", "a2", "c3"]


def test_ampliaciones_reales_tienen_2200_id_y_etiquetas():
    ids = b.ids_ampliacion()
    et = b.leer_etiquetas()
    assert len(ids) == 2200 and len(set(ids)) == 2200
    assert set(range(1, 3201)) <= set(et)


def test_ciegas_y_texto_de_calidad():
    c = b.leer_ciegas()
    assert c and all(0 < x["precision_pct"] <= 100 and x["titulares"] >= 300 for x in c)
    res = {"todo": {"_total": dict(vp=9, fp=1, fn=1, n=20)}, "prueba": {"_total": dict(vp=3, fp=1, fn=0, n=6)}}
    t = b.texto_calidad(res, [dict(precision_pct=76.3, cobertura_pct=82.3, titulares=300)], "x.1")
    assert t.startswith("a ciegas: precisión 76.3 % · cobertura 82.3 % · 300 titulares") and "banco: precisión 90.0 %" in t and t.endswith("reglas x.1")
    assert b.texto_calidad(res, [], "x.1").startswith("prueba: precisión 75.0 %")
    otra = b.texto_calidad(res, [dict(precision_pct=77.3, cobertura_pct=79.2, titulares=300, reglas="x.0 (publicada)")], "x.1")
    assert "300 titulares no vistos (reglas x.0) · banco:" in otra and otra.endswith("reglas x.1")
    assert len(t) <= 250
