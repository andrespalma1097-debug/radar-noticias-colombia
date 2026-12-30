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


# ---------------------------------------------------------------- tercera unión (historias sin departamento)
def _nac(titulo, horas=0, iso="SIN-DEPTO", dep="", ciu=""):
    return dict(titulo=titulo, ts=T0 + timedelta(hours=horas), iso=iso, departamento=dep, ciudad=ciu)


def _unidos3(items):
    items = sorted(items, key=lambda x: x["ts"])
    return [sorted(items[i]["titulo"] for i in g) for g in h.unir_nacional(items, h.unir(items, h.agrupar(items)))]


ROCA_A = "El torero Andrés Roca Rey deja los ruedos por tiempo indefinido tras ser operado"
ROCA_B = "El torero peruano Roca Rey se retira temporalmente de los ruedos tras una cirugía"


def test_nacional_misma_noticia_con_otras_palabras_se_une():
    assert len(_unidos3([_nac(ROCA_A), _nac(ROCA_B, 4)])) == 1


def test_nacional_sin_nombre_propio_en_comun_no_se_une():
    gs = _unidos3([_nac("Millonarios: Rodrigo Contreras rompe el silencio y revela su futuro"),
                   _nac("Margarita Guerra rompe su silencio sobre Carlos Caicedo y su futuro jurídico", 2)])
    assert len(gs) == 2


def test_nacional_dos_departamentos_distintos_no_se_unen():
    gs = _unidos3([_nac(ROCA_A, iso="CO-ANT", dep="Antioquia", ciu="Medellín"),
                   _nac(ROCA_B, 4, iso="CO-VAC", dep="Valle del Cauca", ciu="Cali")])
    assert len(gs) == 2


def test_nacional_mas_de_36_horas_no_se_une():
    assert len(_unidos3([_nac(ROCA_A), _nac(ROCA_B, 40)])) == 2


def test_nacional_una_con_departamento_y_otra_sin_se_une():
    gs = _unidos3([_nac(ROCA_A, iso="CO-ANT", dep="Antioquia", ciu="Medellín"), _nac(ROCA_B, 4)])
    assert len(gs) == 1


def test_propios_ignora_la_primera_palabra_y_las_vacias():
    assert h.propios("Millonarios: Rodrigo Contreras rompe el silencio") == {"rodrigo", "contreras"}
    assert h.propios("Colombia y Ecuador firman acuerdo") == {"ecuador"}


def test_un_grupo_grande_no_atrae_sucesos_vecinos():
    """Caso real del 30 dic 2026: un ataque, unos explosivos y un rescate en Antioquia salían como una sola noticia."""
    def ant(t, k):
        return _it(t, k, "CO-ANT", "Antioquia", "Amalfi")
    ataque = [ant("Un soldado muerto y dos heridos deja ataque con drones del ELN en Amalfi", 1),
              ant("Ataque con drones cargados de explosivos deja un soldado muerto en Amalfi: dos heridos", 2),
              ant("Tras ataque con drones del ELN, soldado muerto y dos heridos: sigue operativo en Amalfi", 3)]
    otros = [ant("Hallan dos canecas de explosivos en Ituango durante operativo conjunto", 4)]
    gs = _unidos3(ataque + otros)
    assert sorted(len(g) for g in gs) == [1, 3]
