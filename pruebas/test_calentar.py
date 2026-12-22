import calentar as c


def test_calentar_pide_sesion_y_dos_ventanas(monkeypatch):
    pedidos = []

    def falso(cuerpo, espera=90):
        pedidos.append(cuerpo)
        return {"ok": True, "t": "x.y"} if cuerpo["a"] == "publico" else {"ok": True}

    monkeypatch.setattr(c, "llamar", falso)
    r = c.calentar()
    assert [h for h, _ in r] == [48, 96]
    assert pedidos[0] == {"a": "publico"}
    assert all(p["t"] == "x.y" and p["gz"] == 1 for p in pedidos[1:])


def test_main_nunca_falla(monkeypatch, capsys):
    def roto(cuerpo, espera=90):
        raise OSError("sin red")

    monkeypatch.setattr(c, "llamar", roto)
    assert c.main() == 0
    assert "Aviso" in capsys.readouterr().out
