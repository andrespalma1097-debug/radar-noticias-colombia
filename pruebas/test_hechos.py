"""Pruebas del motor de hechos: tipos, cifras, casos difíciles y uniones. Cada caso sale de la tabla del análisis."""
from datetime import datetime, timedelta

import hechos as h
import hechos as hechos_mod


def tipos(titulo, foco="Seguridad y orden público"):
    res, motivo = h.detectar(titulo, foco)
    return [(t["id"], v, c, e) for t, v, c, f, e in res], motivo


def test_normaliza_numeros_en_letras():
    assert h.normalizar("Masacre deja cinco muertos") == "masacre deja 5 muertos"
    assert h.normalizar("1.200 hectáreas quemadas") == "1200 hectareas quemadas"


def test_masacre_con_victimas():
    r, _ = tipos("Masacre en zona rural de Tumaco deja cinco muertos")
    assert r[0][:3] == ("masacre", 5.0, "exacto")


def test_minimo_no_es_exacto():
    r, _ = tipos("Más de 20 muertos tras atentado con explosivos en Antioquia")
    assert r[0][1] == 20.0 and r[0][2] == "minimo"


def test_negacion_no_cuenta_victimas():
    r, _ = tipos("Atentado contra estación de policía, sin heridos")
    assert r[0][0] == "atentado" and r[0][1] is None


def test_hipotesis_es_anuncio():
    r, _ = tipos("Podría haber nuevo secuestro masivo en el Cauca")
    assert not r or r[0][3] == "anunciado"


def test_metafora_deportiva_no_es_hecho():
    r, motivo = tipos("Masacre en el Campín: Millonarios goleó 5-0")
    assert r == [] and motivo == "deporte o entretenimiento"


def test_hecho_viejo():
    r, motivo = tipos("Hace 10 años ocurrió la tragedia de Mocoa")
    assert r == [] and motivo == "hecho viejo"


def test_cifra_que_se_actualiza():
    r, _ = tipos("Sube a 7 la cifra de muertos por el deslizamiento en Rosas", "Ambiente y clima")
    assert r[0][0] == "deslizamiento" and r[0][1] == 7.0 and r[0][3] == "actualizado"


def test_captura_sin_efecto_y_presunto():
    res, _ = h.detectar("Capturan a presunto extorsionista en Neiva", "Seguridad y orden público")
    assert res[0][0]["id"] == "captura" and res[0][0]["efecto"] == "sin efecto"


def test_rescate_favorable():
    res, _ = h.detectar("Rescatan a dos menores secuestrados en Arauca", "Seguridad y orden público")
    ids = [t["id"] for t, *_ in res]
    assert "rescate" in ids and any(t["efecto"] == "favorable" for t, *_ in res)


def test_incendio_hectareas():
    r, _ = tipos("Incendio forestal en el cerro consume 150 hectáreas en Santa Marta", "Ambiente y clima")
    assert r[0][:2] == ("incendio_forestal", 150.0)


def test_sismo_magnitud():
    r, _ = tipos("Sismo de magnitud 4,8 sacudió a Bucaramanga", "Ambiente y clima")
    assert r[0][0] == "sismo" and r[0][1] == 4.8


def test_anio_no_es_cifra():
    r, _ = tipos("Asesinan a comerciante en Cali el 12 de diciembre de 2026", "Seguridad y orden público")
    assert r[0][0] == "homicidio" and r[0][1] is None


def noticia(i, titulo, fuente, ts, iso="CO-ANT", depto="Antioquia", ciudad="", prec="Departamento", foco="Seguridad y orden público"):
    return dict(id=f"n{i}", titulo=titulo, fuente=fuente, enlace=f"https://x.co/{i}", ts=ts, categoria=foco,
                departamento=depto, iso=iso, ciudad=ciudad, precision=prec, tipo_contenido="noticia")


def test_siete_medios_un_solo_hecho():
    t0 = datetime(2026, 12, 11, 8, 0)
    T = ["Atentado con explosivos contra estación de Policía en Antioquia deja 20 heridos",
         "Confirman 20 heridos tras atentado con explosivos contra estación de Policía en Antioquia",
         "Atentado con explosivos en Antioquia: 20 heridos en la estación de Policía",
         "Heridos por el atentado con explosivos en Antioquia ascienden a 20",
         "Explosivo contra estación de Policía deja 20 heridos en Antioquia"]
    ns = [noticia(i, t, f"Medio {i}", t0 + timedelta(hours=i)) for i, t in enumerate(T)]
    hechos, _ = h.armar(ns)
    bomb = [x for x in hechos if x["tipo"] == "atentado"]
    assert len(bomb) == 1, [x["descripcion"] for x in hechos]
    assert bomb[0]["n_medios"] == 5 and bomb[0]["valor"] == 20.0


def test_dos_homicidios_distintos_no_se_unen():
    t0 = datetime(2026, 12, 11, 8, 0)
    ns = [noticia(1, "Asesinan a comerciante en el barrio Robledo de Medellín", "A", t0, ciudad="Medellín", prec="Municipio"),
          noticia(2, "Asesinan a joven en el barrio Manrique de Medellín", "B", t0 + timedelta(hours=3), ciudad="Medellín", prec="Municipio")]
    hechos, _ = h.armar(ns)
    assert len([x for x in hechos if x["tipo"] == "homicidio"]) == 2


def test_cifra_actualizada_queda_en_historial():
    t0 = datetime(2026, 12, 11, 8, 0)
    ns = [noticia(1, "Deslizamiento en Rosas deja 3 muertos", "A", t0, iso="CO-CAU", depto="Cauca", ciudad="Rosas", prec="Municipio", foco="Ambiente y clima"),
          noticia(2, "Sube a 7 la cifra de muertos por el deslizamiento en Rosas", "B", t0 + timedelta(hours=10), iso="CO-CAU", depto="Cauca",
                  ciudad="Rosas", prec="Municipio", foco="Ambiente y clima")]
    hechos, _ = h.armar(ns)
    d = [x for x in hechos if x["tipo"] == "deslizamiento"]
    assert len(d) == 1 and d[0]["valor"] == 7.0 and d[0]["historial"][0]["antes"] == 3.0


def test_sqlite_guarda_historial(tmp_path):
    t0 = datetime(2026, 12, 11, 8, 0)
    ns = [noticia(1, "Deslizamiento en Rosas deja 3 muertos", "A", t0, iso="CO-CAU", depto="Cauca", ciudad="Rosas", prec="Municipio", foco="Ambiente y clima")]
    ruta = str(tmp_path / "h.sqlite")
    hechos, _ = h.armar(ns)
    assert h.guardar_sqlite(ruta, hechos)[0] == 1
    ns.append(noticia(2, "Sube a 7 la cifra de muertos por el deslizamiento en Rosas", "B", t0 + timedelta(hours=10), iso="CO-CAU",
                      depto="Cauca", ciudad="Rosas", prec="Municipio", foco="Ambiente y clima"))
    hechos, _ = h.armar(ns)
    nuevos, act, total = h.guardar_sqlite(ruta, hechos)
    assert (nuevos, total) == (0, 1) and act == 1
    import sqlite3
    con = sqlite3.connect(ruta)
    assert con.execute("SELECT antes, despues FROM historial WHERE campo='valor' ORDER BY fecha").fetchall()[0] == ("3.0", "7.0")
    # La base pública no guarda titulares completos.
    cols = [r[1] for r in con.execute("PRAGMA table_info(evidencia)")]
    assert "titulo" not in cols


def test_artefacto_destruido_no_es_atentado():
    r, _ = tipos("Ejército destruyó artefacto explosivo en zona rural de Neiva")
    assert not r or r[0][0] != "atentado"


def test_mismo_atentado_contado_distinto():
    t0 = datetime(2026, 12, 11, 4, 0)
    kw = dict(iso="CO-HUI", depto="Huila", ciudad="Campoalegre", prec="Municipio")
    ns = [noticia(1, "Madrugada de terror en el Huila: atacan con explosivos empresa pública en Campoalegre", "A", t0, **kw),
          noticia(2, "Atentado con explosivo sacude el centro de Campoalegre: detonación en la sede de Empresas Públicas", "B", t0 + timedelta(hours=2), **kw)]
    hechos, _ = h.armar(ns)
    assert len([x for x in hechos if x["tipo"] == "atentado"]) == 1


def test_recompensa_no_crea_hecho_nuevo():
    t0 = datetime(2026, 12, 11, 4, 0)
    kw = dict(iso="CO-CAQ", depto="Caquetá", ciudad="El Paujil", prec="Municipio")
    solo = [noticia(1, "Ofrecen $200 millones por responsables de atentado en El Paujil", "A", t0, **kw)]
    assert [x for x in h.armar(solo)[0] if x["tipo"] == "atentado"] == []
    dos = [noticia(0, "Atentado con explosivos en El Paujil deja dos heridos", "B", t0 - timedelta(hours=5), **kw)] + solo
    at = [x for x in h.armar(dos)[0] if x["tipo"] == "atentado"]
    assert len(at) == 1 and at[0]["n_noticias"] == 2


def test_intento_y_captura_no_son_homicidio():
    assert tipos("Sicarios por poco matan a 'La Zorra' en Fundación")[0] == [] or tipos("Sicarios por poco matan a 'La Zorra' en Fundación")[0][0][0] != "homicidio"
    r, _ = tipos("Capturan a presunto homicida de comerciante en Sincelejo")
    assert r[0][0] == "captura"


def test_policias_asesinados_es_ataque_a_la_fuerza_publica():
    r, _ = tipos("Asesinan a dos policías en Norte de Santander")
    assert r[0][0] == "ataque_fuerza_publica"


def test_hecho_que_ya_no_se_detecta_queda_retirado(tmp_path):
    ahora = datetime.now()
    ns = [noticia(1, "Masacre en zona rural de Tumaco deja cinco muertos", "A", ahora - timedelta(hours=3), iso="CO-NAR", depto="Nariño")]
    ruta = str(tmp_path / "h.sqlite")
    h.guardar_sqlite(ruta, h.armar(ns)[0])
    h.guardar_sqlite(ruta, [])
    import sqlite3
    con = sqlite3.connect(ruta)
    assert con.execute("SELECT estado FROM hechos").fetchone()[0] == "retirado"
    assert con.execute("SELECT motivo FROM historial WHERE campo='estado'").fetchone()[0].startswith("las reglas")


def test_sismo_no_toma_el_anio():
    r, _ = tipos("¡El sismo que sacudió al Tolima este 12 de diciembre de 2026!")
    assert r[0][0] == "sismo" and r[0][1] is None


def test_heridos_no_se_mezclan_con_muertos_y_nota_departamental_se_une():
    t0 = datetime(2026, 12, 11, 4, 0)
    ns = [noticia(1, "Atentado con motobomba en El Paujil deja 2 personas fallecidas", "A", t0, iso="CO-CAQ", depto="Caquetá", ciudad="El Paujil", prec="Municipio"),
          noticia(2, "Atentado terrorista en El Paujil, Caquetá, deja al menos 30 heridos", "B", t0 + timedelta(hours=3), iso="CO-CAQ", depto="Caquetá", ciudad="", prec="Departamento")]
    at = [x for x in h.armar(ns)[0] if x["tipo"] == "atentado"]
    assert len(at) == 1 and at[0]["valor"] == 2 and at[0]["unidad"] == "víctimas"


def test_historia_larga_no_absorbe_hecho_nuevo_y_sismos_distintos():
    t0 = datetime(2026, 12, 9, 15, 0)
    kw = dict(iso="CO-NAR", depto="Nariño", ciudad="Pasto", prec="Municipio")
    ns = [noticia(1, "Atentado con dron en Pasto durante visita presidencial", "A", t0, **kw),
          noticia(2, "Procurador rechaza el atentado con dron en Pasto", "B", t0 + timedelta(hours=40), **kw),
          noticia(3, "Nuevo atentado con explosivos contra estación de Policía en Pasto", "C", t0 + timedelta(hours=70), **kw)]
    assert len([x for x in h.armar(ns)[0] if x["tipo"] == "atentado"]) == 2
    kc = dict(iso="CO-VAC", depto="Valle del Cauca", ciudad="Cali", prec="Municipio")
    ss = [noticia(4, "Sismo de magnitud 4,6 sacudió Cali", "A", t0, **kc),
          noticia(5, "Temblor de magnitud 3,9 se sintió en Cali", "B", t0 + timedelta(hours=30), **kc)]
    assert len([x for x in h.armar(ss)[0] if x["tipo"] == "sismo"]) == 2


def test_historia_grande_suma_notas_de_tres_dias():
    t0 = datetime(2026, 12, 9, 15, 0)
    kw = dict(iso="CO-NAR", depto="Nariño", ciudad="Pasto", prec="Municipio")
    ns = [noticia(i, "Atentado con dron en Pasto contra la comitiva presidencial", m, t0 + timedelta(minutes=i), **kw) for i, m in enumerate("ABCDE")]
    ns.append(noticia(9, "Muere segunda víctima del atentado con dron en Pasto contra la comitiva", "F", t0 + timedelta(hours=60), **kw))
    ns.append(noticia(10, "Nuevo atentado con explosivos en Pasto deja dos heridos", "G", t0 + timedelta(hours=62), **kw))
    at = [x for x in h.armar(ns)[0] if x["tipo"] == "atentado"]
    assert len(at) == 2 and max(x["n_noticias"] for x in at) == 6


def test_masacre_con_cifras_distintas_en_el_mismo_municipio_es_una_sola():
    # Caso real del 14 de diciembre: la masacre de Padilla (Cauca) salió como 13 hechos porque cada medio daba otra cifra.
    t0 = datetime(2026, 12, 14, 5, 30)
    kw = dict(iso="CO-CAU", depto="Cauca", ciudad="Padilla", prec="Municipio")
    T = ["Masacre en Padilla, Cauca: asesinan a seis personas en zona rural",
         "Sube a nueve el número de víctimas de la masacre en Padilla",
         "Masacre en Padilla deja 13 muertos, según autoridades del Cauca",
         "Gobernador del Cauca rechaza la masacre en Padilla",
         "Asciende a 15 la cifra de muertos por la masacre en Padilla, Cauca"]
    ns = [noticia(i, x, f"Medio {i}", t0 + timedelta(hours=2 * i), **kw) for i, x in enumerate(T)]
    hechos, _ = h.armar(ns)
    m = [x for x in hechos if x["tipo"] == "masacre"]
    assert len(m) == 1, [x["descripcion"] for x in hechos]
    assert m[0]["valor"] == 15.0 and m[0]["n_medios"] >= 4


def test_masacres_en_municipios_distintos_no_se_unen():
    t0 = datetime(2026, 12, 14, 5, 30)
    ns = [noticia(1, "Masacre en Padilla deja 6 muertos", "A", t0, iso="CO-CAU", depto="Cauca", ciudad="Padilla", prec="Municipio"),
          noticia(2, "Masacre en Argelia deja 4 muertos", "B", t0 + timedelta(hours=1), iso="CO-CAU", depto="Cauca", ciudad="Argelia", prec="Municipio")]
    hechos, _ = h.armar(ns)
    assert len([x for x in hechos if x["tipo"] == "masacre"]) == 2


# ---------------------------------------------------------------- un caso, una sola vez
def caso(i, titulo, horas, iso="SIN-DEPTO", depto="Sin departamento", ciudad=""):
    return dict(noticia(i, titulo, f"Medio {i}", datetime(2026, 12, 14, 6, 0) + timedelta(hours=horas), iso=iso, depto=depto, ciudad=ciudad,
                        prec="Municipio" if ciudad else "Departamento"), pais="CO")


def contados(ns, *tipos_):
    return [x for x in h.armar(ns)[0] if x["tipo"] in tipos_ and x["estado"] not in ("sin lugar", "anunciado")]


def test_una_masacre_contada_de_muchas_formas_es_un_caso():
    ns = [caso(1, "Masacre en Padilla, Cauca, deja 13 muertos en una fiesta", 0, "CO-CAU", "Cauca", "Padilla"),
          caso(2, "Masacre en Cauca deja 13 muertos y 9 heridos", 1, "CO-CAU", "Cauca"),
          caso(3, "Presidente dio su primera orden tras masacre que dejó 13 muertos", 4),
          caso(4, "Masacre en Padilla: aumenta a 15 el número de víctimas mortales", 12),
          caso(5, "Masacre de 15 personas en Padilla recuerda el crimen de Samaniego, Nariño", 13, "CO-NAR", "Nariño", "Samaniego"),
          caso(6, "Medicina Legal entrega los cuerpos de las 15 víctimas de la masacre en Padilla", 40),
          caso(7, "Una masacre en el Cauca vuelve a encender las alarmas", 60, "CO-CAU", "Cauca")]
    r = contados(ns, "masacre")
    assert len(r) == 1 and r[0]["municipio"] == "Padilla" and r[0]["iso"] == "CO-CAU" and r[0]["valor"] == 15.0, [x["descripcion"] for x in r]


def test_dos_masacres_en_municipios_distintos_siguen_siendo_dos():
    ns = [caso(1, "Masacre en Padilla deja 13 muertos", 0, "CO-CAU", "Cauca", "Padilla"),
          caso(2, "Masacre en Quibdó: asesinan a tres hermanos indígenas", 9, "CO-CHO", "Chocó", "Quibdó")]
    assert len(contados(ns, "masacre")) == 2


def test_ataque_a_bala_con_ocho_muertos_es_la_misma_masacre():
    ns = [caso(1, "Masacre en Irra, Quinchía, deja ocho muertos y siete heridos", 0, "CO-RIS", "Risaralda", "Quinchía"),
          caso(2, "Ataque armado en Quinchía, Risaralda, deja ocho personas muertas", 1, "CO-RIS", "Risaralda", "Quinchía"),
          caso(3, "Ocho muertos deja masacre en la vía Manizales-Medellín", 2, "CO-ANT", "Antioquia", "Medellín"),
          caso(4, "Ataque armado en el oeste de Colombia deja 8 muertos y 7 heridos", 8)]
    r = contados(ns, "masacre", "homicidio", "atentado")
    assert len(r) == 1 and r[0]["municipio"] == "Quinchía", [x["descripcion"] for x in r]


def test_balances_y_masacres_del_pasado_no_son_casos():
    ns = [caso(1, "Colombia llega a 119 masacres en 2026, según la Defensoría", 0), caso(2, "Expresidente no aceptó cargos por masacres de El Aro", 1),
          caso(3, "Ola de atentados preocupa a los gremios", 2), caso(4, "Tragedia en India: explosión de mina deja 42 muertos", 3)]
    assert contados(ns, *h.CRIMENES) == []


def test_balance_del_ano_no_depende_de_que_ano_sea():
    for ano in (2025, 2026, 2027, 2030):
        assert h.RX_AGREGADO.search(h.normalizar(f"Colombia llega a 119 masacres en {ano}")), ano


def test_mismo_barrio_une_y_distinto_barrio_separa():
    ns = [caso(1, "Asesinan a mototaxista en el barrio El Pueblo de Barranquilla", 2, "CO-ATL", "Atlántico", "Barranquilla"),
          caso(2, "Ataque a bala dejó un mototaxista muerto en el barrio El Pueblo", 0),
          caso(3, "Asesinado a tiros en el barrio Ciudad Modesto de Barranquilla", 1, "CO-ATL", "Atlántico", "Barranquilla")]
    r = contados(ns, "homicidio")
    assert sorted(x["n_noticias"] for x in r) == [1, 2]


def test_sin_lugar_no_entra_al_conteo(tmp_path):
    ruta = str(tmp_path / "h.sqlite")
    hechos, _ = h.armar([caso(1, "Asesinan a comerciante cuando abría su negocio", 0)])
    h.guardar_sqlite(ruta, hechos)
    assert hechos[0]["estado"] == "sin lugar" and h.filas_conteo(ruta) == [] and h.filas_hoja(hechos) == []


def test_un_medio_con_dos_nombres_es_uno():
    assert h.cat.medio("Revista Semana") == "Semana" and h.cat.medio("El País") != h.cat.medio("EL PAÍS")


def test_historia_grande_no_arrastra_otros_casos():
    """Pasó de verdad: 200 notas de un atentado sin víctimas se volvieron «masacre con 384 víctimas» por unas notas sueltas."""
    ns, k = [], 0
    def pon(titulo, h, ciudad="", iso="CO-NAR", depto="Nariño", fuente=None):
        nonlocal k
        k += 1
        ns.append(dict(id=f"g{k}", titulo=titulo, fuente=fuente or f"Medio {k % 30}", enlace="x", ts=datetime(2026, 12, 9, 8) + timedelta(hours=h),
                       categoria="Seguridad y orden público", departamento=depto, iso=iso, ciudad=ciudad or "Sin ciudad",
                       precision="Municipio" if ciudad else "Departamento", tipo_contenido="noticia", pais="CO"))
    for i in range(60):
        pon("Presidente denunció atentado con dron explosivo a su llegada en helicóptero a Pasto", i * .5, "Pasto")
    pon("Masacre en Nariño: atentado deja 11 muertos, presidente habla del dron", 20)
    pon("Van 384 homicidios: atentado con dron contra el presidente en Pasto y 384 muertos en la región", 30)
    pon("Cuatro hombres asesinados en diferentes comunas de Medellín", 5, "Medellín", "CO-ANT", "Antioquia")
    pon("Tuberculosis en Medellín: 256 muertos, más que homicidios", 6, "Medellín", "CO-ANT", "Antioquia")
    pon("Al menos 11 personas fueron asesinadas durante el fin de semana en el Atlántico", 7, "", "CO-ATL", "Atlántico")
    pon("Murió una niña de 11 años tras ataque sicarial en el Atlántico: ya son 89 las mujeres asesinadas", 8, "", "CO-ATL", "Atlántico")
    hs, _ = hechos_mod.armar(ns)
    pasto = [h for h in hs if h["municipio"] == "Pasto"]
    assert pasto and all(h["tipo"] != "masacre" for h in pasto)
    assert not [h for h in hs if (h["valor"] or 0) > 30]
    assert not [h for h in hs if h["tipo"] == "masacre" and h["iso"] in ("CO-ANT", "CO-ATL") and h["estado"] != "sin lugar"]


def test_la_cifra_la_respaldan_dos_medios():
    ns = [dict(id=f"c{i}", titulo=f"Masacre en Padilla, Cauca: {v} muertos", fuente=f"Medio {i}", enlace="x", ts=datetime(2026, 12, 14, 6 + i),
               categoria="Seguridad y orden público", departamento="Cauca", iso="CO-CAU", ciudad="Padilla", precision="Municipio",
               tipo_contenido="noticia", pais="CO") for i, v in enumerate([13, 13, 15, 15, 23])]
    hs, _ = hechos_mod.armar(ns)
    assert len(hs) == 1 and hs[0]["valor"] == 15


def test_explosion_en_otro_pais_y_ataque_llamado_masacre():
    def n(i, titulo, hora, ciudad="", iso="CO-NSA", depto="Norte de Santander"):
        return dict(id=f"x{i}", titulo=titulo, fuente=f"Medio {i}", enlace="x", ts=datetime(2026, 12, 10, hora), categoria="Seguridad y orden público",
                    departamento=depto, iso=iso, ciudad=ciudad or "Sin ciudad", precision="Municipio" if ciudad else "Departamento", tipo_contenido="noticia", pais="CO")
    ns = [n(i, "Ataque con drones en El Tarra deja tres muertos y 15 heridos", 6 + i % 4, "El Tarra") for i in range(8)]
    ns += [n(20, "Masacre en El Tarra: tres muertos por drones con explosivos", 9, "El Tarra")]
    ns += [n(30 + i, "Al menos 11 muertos tras explosión en una fábrica de explosivos en Serbia", 11, "", "CO-MAG", "Magdalena") for i in range(3)]
    hs, _ = hechos_mod.armar(ns)
    assert len(hs) == 1 and hs[0]["municipio"] == "El Tarra" and hs[0]["tipo"] == "atentado" and hs[0]["valor"] == 3


def test_ataque_sin_nombrar_los_drones_es_el_mismo():
    def n(i, titulo, dia, hora, ciudad="El Tarra"):
        return dict(id=f"y{i}", titulo=titulo, fuente=f"Medio {i}", enlace="x", ts=datetime(2026, 12, dia, hora), categoria="Seguridad y orden público",
                    departamento="Norte de Santander", iso="CO-NSA", ciudad=ciudad, precision="Municipio", tipo_contenido="noticia", pais="CO")
    ns = [n(i, "Ataque con drones en El Tarra deja tres muertos y 15 heridos", 9, 18 + i % 4) for i in range(12)]
    ns += [n(20, "Al menos tres personas muertas y diez heridas deja ataque armado en El Tarra, Norte de Santander", 9, 19),
           n(21, "Ataque en El Tarra, Catatumbo, deja tres muertos, entre ellos un menor de edad", 9, 22),
           n(22, "Ataque en El Tarra deja dos muertos y 15 heridos", 10, 19),
           n(23, "Asesinan a tres hombres en una finca de Ocaña", 9, 21, "Ocaña")]
    hs, _ = hechos_mod.armar(ns)
    tarra = [h for h in hs if h["municipio"] == "El Tarra"]
    assert len(tarra) == 1 and tarra[0]["tipo"] == "atentado" and tarra[0]["valor"] == 3
    assert [h["tipo"] for h in hs if h["municipio"] == "Ocaña"] == ["masacre"]


def test_cifra_en_voz_activa():
    def uno(titulo):
        _, valor, _, _, _ = hechos_mod.detectar(titulo, "Seguridad y orden público")[0][0]
        return valor
    assert uno("Asesinan a tres hombres en una finca de Ocaña") == 3 and uno("Mataron a tiros a cuatro jóvenes en Ocaña") == 4
    assert uno("Asesinan a hombre de tres disparos en Ocaña") is None and uno("Asesinan a madre de tres hijos en Ocaña") is None
    assert uno("Asesinan a dos cuadras de su casa a un comerciante") != 2


def test_masacre_en_voz_activa_y_hechos_separados():
    def n(i, titulo, ciudad, iso, depto):
        return dict(id=f"z{i}", titulo=titulo, fuente="Medio", enlace="x", ts=datetime(2026, 12, 11, 6 + i), categoria="Seguridad y orden público",
                    departamento=depto, iso=iso, ciudad=ciudad, precision="Municipio", tipo_contenido="noticia", pais="CO")
    hs, _ = hechos_mod.armar([n(1, "Asesinan a tres personas a bordo de una camioneta en el sur de Cali", "Cali", "CO-VAC", "Valle del Cauca"),
                              n(2, "Asesinan a tres hombres en Córdoba: los hechos se registraron en Montelíbano y Montería", "Montería", "CO-COR", "Córdoba"),
                              n(3, "Un rayo en Piendamó mató a tres personas de una familia y dejó un menor herido", "Piendamó", "CO-CAU", "Cauca")])
    assert [h["municipio"] for h in hs if h["tipo"] == "masacre"] == ["Cali"]


def test_una_nota_vieja_no_corre_la_fecha():
    def n(i, titulo, dia, hora):
        return dict(id=f"w{i}", titulo=titulo, fuente=f"Medio {i}", enlace="x", ts=datetime(2026, 12, dia, hora), categoria="Seguridad y orden público",
                    departamento="Valle del Cauca", iso="CO-VAC", ciudad="Cali", precision="Municipio", tipo_contenido="noticia", pais="CO")
    ns = [n(0, "Masacre en Cali: tres muertos en una camioneta", 7, 16)]
    ns += [n(i, "Masacre en Cali: tres personas fueron asesinadas dentro de una camioneta", 11, 5 + i) for i in range(1, 6)]
    hs, _ = hechos_mod.armar(ns)
    assert [h["fecha_suceso"] for h in hs if h["n_noticias"] >= 4] == ["2026-12-11"]


# ---- Reglas 2026-12-22.1: titulares inventados que imitan cada patrón, no copias del banco.

def _tipo(t):
    r, _ = tipos(t)
    r = [x for x in r if x[3] not in ("anunciado", "seguimiento")]
    return r[0][0] if r else "ninguno"


def test_intento_fallido_y_familiares_no_crean_atentado():
    for t in ("Ministro habla sobre intento de atentado contra el gobernador",
              "Familiares de las víctimas del atentado en Neiva piden justicia",
              "¿Quién es alias Pepe, señalado por el atentado que dejó dos muertos en Florencia?",
              "Gobierno celebra el fracaso de un atentado en Arauca"):
        assert _tipo(t) == "ninguno", t


def test_dos_asesinados_no_es_masacre():
    assert _tipo("Ataque armado en Pasto deja dos personas asesinadas") == "homicidio"
    assert _tipo("Tres hombres asesinados en diferentes barrios de Cali") == "homicidio"


def test_ataque_con_un_dron_es_atentado():
    assert _tipo("Ataque con dron contra estación rural deja una persona muerta") == "atentado"


def test_atentado_contra_policia_que_lo_llama_atentado():
    # Guía, regla 5: contra una estación o con carro o moto bomba es atentado; contra los policías, ataque a la fuerza pública.
    assert _tipo("Atentado contra la estación de Policía en Puerto Rico, Caquetá, deja 8 heridos") == "atentado"
    assert _tipo("Atentado con moto bomba en Puerto Rico, Caquetá, deja policías heridos") == "atentado"
    assert _tipo("Atentado contra la Policía en Puerto Rico, Caquetá, deja 8 heridos") == "ataque_fuerza_publica"


def test_atentado_con_muertos_y_heridos_cuenta_muertos():
    r, _ = tipos("Atentado con explosivos en Tibú deja tres muertos y al menos 12 heridos")
    assert r[0][0] == "atentado" and r[0][1] == 3.0


def test_capturan_a_seis_saca_la_cifra():
    r, _ = tipos("Capturan a 6 ladrones de cable en Ibagué")
    assert r[0][0] == "captura" and r[0][1] == 6.0


def test_banda_que_cae_es_desarticulacion():
    assert _tipo("Cayó 'Los Pepes', banda criminal que extorsionaba en Cúcuta") == "desarticulacion"


def test_capturados_como_sustantivo_no_es_captura():
    assert _tipo("Alcalde reveló audios entre alias Toto y los capturados antes del robo") == "ninguno"


def test_reduccion_y_balances_no_son_hecho():
    assert _tipo("Policía reporta reducción de homicidios del 30% en diciembre") == "ninguno"
    assert _tipo("En dos semanas se han registrado 9 ataques con explosivos en el país") == "ninguno"


def test_metaforas_y_simulacros():
    assert _tipo("¿Avalancha de productos importados? La industria pide medidas") == "ninguno"
    assert _tipo("Simulan secuestro de un bus en el puerto de Cartagena") == "ninguno"
    assert _tipo("Contaminación auditiva: el ruido que no deja dormir a Bogotá") == "ninguno"


def test_hallazgo_de_explosivos_es_incautacion():
    assert _tipo("Ejército halla escondite con 300 kilos de explosivos en el Cauca") == "incautacion"


def test_seguimiento_se_une_pero_no_crea_hecho():
    r, _ = tipos("Familiares de las víctimas del atentado en Neiva piden justicia")
    assert all(x[3] == "seguimiento" for x in r)


# ---- Reglas 2026-12-23.1: titulares inventados que imitan cada patrón, no copias del banco.

def test_un_pasado_a_cifra_no_rompe_los_patrones():
    # «un» se vuelve «1» al normalizar; «muere en un ataque» debe seguir siendo un atentado.
    assert _tipo("Joven muere en un ataque contra una caravana en Arauca") == "atentado"


def test_comillas_tipograficas_no_esconden_palabras():
    assert _tipo("Gobernador fue blanco de un ataque ‘terrorista’ con dron en Cúcuta") == "atentado"


def test_ataque_que_deja_victimas_e_ileso_tras_ataque():
    assert _tipo("Ataque en Tame deja muertos y heridos, según la Defensoría") == "atentado"
    assert _tipo("Concejal salió ileso tras ataque en Saravena") == "atentado"


def test_remate_en_pregunta_no_vuelve_hipotesis_el_hecho():
    assert _tipo("Investigan homicidio de un hombre en el centro de Tuluá ¿qué pasó?") == "homicidio"
    assert _tipo("Asesinan a comerciante en Yopal: investigan posible extorsión") == "homicidio"
    # La duda en la frase del hecho sí lo deja como anunciado.
    assert _tipo("Posible homicidio de un hombre en Pereira") == "ninguno"


def test_concierto_para_delinquir_no_es_espectaculo():
    assert _tipo("Joyero asesinado en Montería tenía anotación por concierto para delinquir") == "homicidio"


def test_habria_sido_asesinado_es_homicidio_y_detras_es_seguimiento():
    assert _tipo("Mujer habría sido asesinada por su expareja en Neiva") == "homicidio"
    assert _tipo("¿Quiénes estuvieron detrás del ataque en Tame que dejó 10 heridos?") == "ninguno"


def test_atentado_fallido_con_muertos_es_hecho():
    assert _tipo("Gobernador denunció un fallido atentado en su contra: un escolta murió en el ataque") == "atentado"
    assert _tipo("Alcalde denunció un intento de atentado en su contra") == "ninguno"


def test_permiten_capturar_es_captura():
    assert _tipo("Controles en la vía permiten capturar a un requerido por homicidio en Tunja") == "captura"


def test_velitas_un_solo_muerto_no_es_balance():
    assert _tipo("Murió joven herido tras ataque sicarial durante la noche de velitas en Soledad") == "homicidio"
    assert _tipo("Noche de velitas dejó 12 quemados y 3 homicidios en Bogotá") == "ninguno"


# ---- Reglas 2026-12-23.2: titulares inventados que imitan cada patrón, no copias del banco.

def test_formas_de_contar_un_homicidio():
    for t in ("Sicarios le quitaron la vida a un mototaxista en Sincelejo",
              "Ataque de sicarios acabó con la vida de un tendero en Montería",
              "Hallan cuerpo calcinado de un hombre en la vía a Puerto Boyacá",
              "Hallaron el cuerpo de un joven con disparos en la cabeza en Tumaco",
              "Joven murió tras ataque con arma blanca en un bar de Honda"):
        assert _tipo(t) == "homicidio", t


def test_asesinan_a_trece_es_masacre():
    assert _tipo("Asesinan a 13 personas en zona rural de Tumaco") == "masacre"


def test_militares_muertos_es_ataque_a_la_fuerza_publica():
    assert _tipo("Mueren seis militares por un ataque con drones en Tibú") == "ataque_fuerza_publica"
    assert _tipo("Dos soldados y un cabo, heridos en ataque con drones en Briceño") == "ataque_fuerza_publica"
    assert _tipo("Mueren tres militares en un incendio en un cuartel de Rusia") == "ninguno"


def test_ataque_a_estacion_es_atentado():
    assert _tipo("Atacaron con fusiles y drones la estación de Policía de Suárez, en Cauca") == "atentado"


def test_capturados_por_el_atentado_es_seguimiento():
    for t in ("Presentan a los capturados por el atentado contra el gobernador en Neiva",
              "A prisión el quinto capturado por el ataque al helicóptero en Pasto",
              "Gobierno extraditará a los tres señalados del atentado en Neiva"):
        assert _tipo(t) == "ninguno", t
    assert _tipo("Capturan a exalcalde tras pedido de extradición de Ecuador") == "captura"
    assert _tipo("Cayó alias Pepe, primer capturado por los ataques a peajes del Cauca") == "captura"


def test_mas_formas_de_captura():
    assert _tipo("Retuvieron a presunto ladrón afuera de un centro comercial en Neiva") == "captura"
    assert _tipo("¡Cayeron 6 en Garzón!") == "captura"
    assert _tipo("Detuvieron a un hombre acusado de un asalto en Popayán") == "captura"


def test_toneladas_de_droga_son_incautacion():
    assert _tipo("¡2,1 toneladas de cocaína al mar! Armada frena envío en Tumaco") == "incautacion"


def test_granada_es_arma_y_no_ciudad():
    assert _tipo("Feria de emprendimiento llegó a Granada y Capri con 200 negocios") == "ninguno"
    assert _tipo("Lanzaron una granada contra una vivienda en Soledad") == "atentado"


def test_condecoracion_no_es_rescate_y_relato_no_es_secuestro():
    assert _tipo("Condecoran a policías que participaron en el rescate de rehenes en Neiva") == "ninguno"
    assert _tipo("Tras estar 10 meses secuestrado, ingeniero contó cómo fue su cautiverio") == "ninguno"


def test_medida_tras_dos_puntos_no_tapa_la_masacre():
    assert _tipo("Masacre en Tumaco deja 5 muertos: convocan consejo de seguridad") == "masacre"
    assert _tipo("Tras ataque, gobernador ordenó militarizar tres municipios del Cauca") == "medida_orden_publico"


def test_alertas_y_hechos_ambientales_no_son_anuncio():
    assert _tipo("Aumenta el riesgo de incendios forestales en Tolima: 30 municipios en alerta roja") == "alerta_ambiental"
    assert _tipo("Incendio forestal deja 40 hectáreas afectadas y amenaza con extenderse a Chía") == "incendio_forestal"
    assert _tipo("Lluvias en Perú dejan 20 fallecidos") == "inundacion"


def test_reglas_2026_12_24():
    # Guía, regla 5: ataque a bala con un muerto es homicidio; contra policías es ataque a la fuerza pública.
    assert _tipo("Atentado a bala en Montería dejó una víctima mortal") == "homicidio"
    assert _tipo("Ataque armado en Suárez deja dos policías muertos frente a la estación") == "ataque_fuerza_publica"
    assert _tipo("Asesinan a cabo del Ejército en Tame cuando salía de su casa") == "ataque_fuerza_publica"
    # Guía, regla 4: varias muertes en ataques distintos no son masacre; tres en el mismo ataque sí.
    assert _tipo("Cuatro personas asesinadas en ataques sicariales en Sincelejo") == "homicidio"
    assert _tipo("Ataque armado en Tierralta: cinco muertos y dos heridos") == "masacre"
    assert _tipo("Hallaron muertos a cuatro mineros que estaban secuestrados en Segovia") == "masacre"
    # Reacciones y seguimientos sin datos del hecho.
    assert _tipo("Senador respalda al alcalde tras el atentado en Cali") == "ninguno"
    assert _tipo("Exministro pone en duda el atentado contra el gobernador") == "ninguno"
    assert _tipo("Más de 40 prófugos han sido capturados en Pereira este año") == "ninguno"
    # Ambiente: cifras de lluvias, récords y recuperación tras un sismo.
    assert _tipo("Las lluvias asociadas a La Niña dejan 30 muertos en Bolivia") == "inundacion"
    assert _tipo("Ideam registra 9 nuevos récords de temperatura en la costa") == "alerta_ambiental"
    assert _tipo("Gobierno destina recursos para colegios tras terremoto") == "ninguno"
    # Tipo raro en el banco (9 ejemplos): aquí se prueba la regla; el modelo puede vetarlo y eso se mide en el banco.
    assert h.detectar_reglas("Liberan 12 tortugas carey en playas de San Andrés", "Seguridad y orden público")[0][0][0]["id"] == "rescate_especies"
    # Hallazgos y destrucción en el sitio.
    assert _tipo("Ejército halló depósito con explosivos del ELN en Teorama") == "incautacion"
    assert _tipo("Detonan artefacto explosivo encontrado en una vía de Florencia") == "ninguno"
    assert _tipo("Capturan a dos hombres tras hurto a un supermercado: recuperaron mercancía") == "captura"
