"""El clasificador de modelo.py: lectura del archivo, reglas de decisión y su lugar junto a las reglas de hechos.py."""
import hechos as hx
import modelo


def _tipo(titulo, categoria="Seguridad y orden público"):
    r = [h for h in hx.detectar(titulo, categoria)[0] if h[4] not in ("anunciado", "seguimiento")]
    return r[0][0]["id"] if r else "ninguno"


def test_archivo_del_modelo():
    m = modelo.cargar()
    assert "ninguno" in m["clases"] and len(m["sesgo"]) == len(m["clases"])
    assert m["titulares"] >= 2900 and m["umbral_veto"] == modelo.UMBRAL_VETO and m["umbral_tipo"] == modelo.UMBRAL_TIPO
    assert set(m["clases"]) - {"ninguno"} <= {t["id"] for t in hx.TIPOS}


def test_probabilidades_suman_uno():
    p = modelo.probabilidades(hx.normalizar("Capturan a tres señalados de hurto en Medellín"), "Seguridad y orden público")
    assert abs(sum(p.values()) - 1) < 1e-9 and max(p, key=p.get) == "captura"


def test_letras_como_scikit_learn():
    # analyzer="char_wb", ngram_range=(3, 5): cada palabra con un espacio a cada lado.
    assert modelo._letras("ab cde") == [" ab", "ab ", " ab ", " cd", "cde", "de ", " cde", "cde ", " cde "]
    assert modelo._palabras("Ataque en la vía") == ["ataque", "en", "la", "vía", "ataque en", "en la", "la vía"]


def test_decidir():
    seguro_no = {"ninguno": 0.95, "captura": 0.05}
    duda = {"ninguno": 0.85, "captura": 0.15}
    seguro_captura = {"ninguno": 0.2, "captura": 0.7, "hurto": 0.1}
    assert modelo.decidir("captura", seguro_no) == "ninguno"
    assert modelo.decidir("captura", duda) == "captura"
    # El modelo no cambia el tipo de las reglas: «tres o más muertos es masacre» sale de la guía.
    assert modelo.decidir("hurto", seguro_captura) == "hurto"
    assert modelo.decidir("ninguno", seguro_captura) == "captura"
    assert modelo.decidir("ninguno", seguro_captura, puede_agregar=False) == "ninguno"


def test_junto_a_las_reglas():
    assert _tipo("Asesinan a 13 personas en zona rural de Tumaco") == "masacre"
    assert _tipo("Alcalde denunció un intento de atentado en su contra") == "ninguno"
    assert _tipo("Capturan a cuatro señalados de robar con cambio de tarjetas en cajeros") == "captura"
    assert _tipo("Gobernador anuncia consejo de seguridad para diciembre") == "ninguno"


def test_sin_archivo_quedan_las_reglas(monkeypatch):
    def falla(*a, **k):
        raise OSError("sin modelo")
    monkeypatch.setattr(modelo, "probabilidades", falla)
    t = "Asesinan a un hombre en el barrio La Paz de Barranquilla"
    assert hx.detectar(t, "Seguridad y orden público") == hx.detectar_reglas(t, "Seguridad y orden público")
