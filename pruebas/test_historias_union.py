"""Segunda unión de historias: mismo suceso con palabras distintas, sin mezclar sucesos vecinos."""
from datetime import datetime, timedelta

import historias as h

T0 = datetime(2026, 12, 20, 10)


def _it(titulo, horas=0, iso="CO-RIS", dep="Risaralda", ciu="Quinchía"):
    return dict(titulo=titulo, ts=T0 + timedelta(hours=horas), iso=iso, departamento=dep, ciudad=ciu)


def _unidos(items):
    items = sorted(items, key=lambda x: x["ts"])
    return [sorted(items[i]["titulo"] for i in g) for g in h.unir(items, h.agrupar(items))]


def test_misma_masacre_con_otras_palabras_se_une():
    gs = _unidos([_it("Masacre en Irra deja ocho muertos y siete heridos"),
                  _it("Masacre en zona rural: ocho personas fueron asesinadas y siete más resultaron heridas en Quinchía", 3)])
    assert len(gs) == 1


def test_una_sola_cifra_y_lugar_no_basta():
    gs = _unidos([_it("Capturan a dos ladrones en Kennedy", iso="CO-DC", dep="Bogotá D.C.", ciu="Bogotá"),
                  _it("Dos muertos en accidente de tránsito en Kennedy", iso="CO-DC", dep="Bogotá D.C.", ciu="Bogotá")])
    assert len(gs) == 2


def test_otro_departamento_o_mas_de_36_horas_no_se_une():
    a = _it("Masacre en Irra deja ocho muertos y siete heridos")
    assert len(_unidos([a, _it("En Tumaco asesinan a ocho personas y hieren a siete en zona rural", iso="CO-NAR", dep="Nariño", ciu="Tumaco")])) == 2
    assert len(_unidos([a, _it("Masacre: ocho personas asesinadas y siete heridas en Quinchía", 40)])) == 2


def test_numeros_en_letras_y_digitos():
    assert h.numeros("Masacre deja ocho muertos y 7 heridos") == {8, 7}
    assert h.numeros("1.200 hectáreas y un herido") == set()


def test_fechas_y_placas_no_unen():
    assert h.numeros("Pico y placa en Medellín este lunes 21 de diciembre: carros y motos con placas 5 y 8") == set()
    gs = _unidos([_it("Pico y placa en Bogotá del 21 al 27 de diciembre", iso="CO-DC", dep="Bogotá D.C.", ciu="Bogotá"),
                  _it("Cortes de luz en Bogotá este domingo 20 y lunes 21 de diciembre: barrios afectados", iso="CO-DC", dep="Bogotá D.C.", ciu="Bogotá")])
    assert len(gs) == 2
