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
