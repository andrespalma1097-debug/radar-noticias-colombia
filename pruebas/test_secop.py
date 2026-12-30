import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import secop  # noqa: E402

T = 1_798_650_000
FILAS = [{"id_del_proceso": f"CO1.REQ.{i}"} for i in range(30)]


def caida(url):
    raise RuntimeError("503")


def test_copia_fresca_no_molesta_a_la_fuente():
    previa = {"ok": True, "ahora": (T - 120) * 1000, "filas": FILAS}
    assert secop.copia("secop2", previa, caida, T) is previa


def test_si_la_fuente_falla_se_conserva_la_ultima_copia_buena():
    previa = {"ok": True, "ahora": (T - 5 * 3600) * 1000, "filas": FILAS}
    assert secop.copia("secop2", previa, caida, T) is previa
    assert secop.copia("secop2", previa, lambda u: FILAS[:3], T) is previa
    vieja = {**previa, "ahora": (T - 200 * 3600) * 1000}
    assert secop.copia("secop2", vieja, caida, T) is None and secop.copia("secop1", None, caida, T) is None


def test_con_la_fuente_viva_se_renueva():
    previa = {"ok": True, "ahora": (T - 3600) * 1000, "filas": FILAS}
    j = secop.copias({"secop2": None, "secop1": previa}, lambda u: FILAS)
    assert set(j) == {"secop2", "secop1"} and all(len(x["filas"]) == 30 for x in j.values())
    assert secop.copia("secop1", previa, lambda u: FILAS, T)["ahora"] == T * 1000


def test_no_pide_datos_de_personas():
    for u in (secop.url_secop1(T), secop.url_secop2(T)):
        assert "contratista" not in u and "representante" not in u and "2026-12-" in u


def test_insiste_ante_un_503_y_se_detiene(monkeypatch):
    n = []

    def abre(req, timeout):
        n.append(1)
        raise OSError("503")
    monkeypatch.setattr(secop.urllib.request, "urlopen", abre)
    try:
        secop.pedir("https://x.co", intentos=3, dormir=lambda s: None)
    except RuntimeError as e:
        assert "no respondió" in str(e) and len(n) == 3
    else:
        raise AssertionError
