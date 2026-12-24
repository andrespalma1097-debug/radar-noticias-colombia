"""Clasificador de titulares que acompaña a las reglas de hechos.py.

Las reglas de texto se quedaron en unos 76-78 % de precisión con titulares que no habían visto. Este modelo,
entrenado con las etiquetas del banco, vota junto a ellas:

- si las reglas ven un hecho y el modelo está muy seguro de que no hay ninguno (más de UMBRAL_VETO), se descarta;
- si ningún patrón de las reglas encaja y el modelo está seguro de un tipo (más de UMBRAL_TIPO), se añade ese hecho.

El modelo nunca cambia el tipo que dan las reglas ni revive un titular que ellas descartaron a propósito (reacción,
seguimiento, decisión judicial, caso difícil): esas distinciones salen de la guía, como «tres o más muertos es masacre».

La predicción es Python puro: lee modelo_hechos.json.gz y no necesita scikit-learn. Solo entrenar lo necesita:

    python modelo.py entrenar titulares.json

titulares.json es una lista de {"n", "titulo", "categoria"} con las filas de la hoja BANCO. Las etiquetas salen de
pruebas/banco/etiquetas.csv. Los umbrales y la regularización se eligieron con el banco hasta la fila 2.300 y las
reglas de cada fecha, antes de etiquetar la muestra a ciegas que mide el resultado (ver pruebas/banco/GUIA.md).
"""

import gzip
import json
import math
import os
import re
import sys

DIR = os.path.dirname(os.path.abspath(__file__))
RUTA_MODELO = os.path.join(DIR, "modelo_hechos.json.gz")
UMBRAL_VETO = 0.9
UMBRAL_TIPO = 0.6
C_REGULARIZACION = 20
PODA = 0.02  # coeficientes más pequeños que esto no cambian la decisión y se omiten del archivo

_RX_PALABRA = re.compile(r"(?u)\b\w\w+\b")
_RX_ESPACIOS = re.compile(r"\s\s+")
_modelo = None


def texto_palabras(tn, categoria):
    return tn + " __cat_" + (categoria or "").split(" ")[0].lower()


def _palabras(texto):
    t = _RX_PALABRA.findall(texto.lower())
    return t + [a + " " + b for a, b in zip(t, t[1:])]


def _letras(texto):
    """Igual que analyzer='char_wb', ngram_range=(3, 5) de scikit-learn."""
    salida = []
    for w in _RX_ESPACIOS.sub(" ", texto.lower()).split():
        w = " " + w + " "
        largo = len(w)
        for n in range(3, 6):
            desde = 0
            salida.append(w[desde:desde + n])
            while desde + n < largo:
                desde += 1
                salida.append(w[desde:desde + n])
            if desde == 0:
                break
    return salida


def cargar(ruta=RUTA_MODELO):
    global _modelo
    if _modelo is None or ruta != RUTA_MODELO:
        with gzip.open(ruta, "rt", encoding="utf-8") as f:
            m = json.load(f)
        if ruta != RUTA_MODELO:
            return m
        _modelo = m
    return _modelo


def _bloque(terminos, vocab, puntajes):
    cuenta = {}
    for t in terminos:
        if t in vocab:
            cuenta[t] = cuenta.get(t, 0) + 1
    if not cuenta:
        return
    pesos = {t: (1 + math.log(c)) * vocab[t][0] for t, c in cuenta.items()}
    norma = math.sqrt(sum(p * p for p in pesos.values()))
    for t, p in pesos.items():
        for k, coef in vocab[t][1]:
            puntajes[k] += coef * p / norma


def probabilidades(tn, categoria, m=None):
    """tn: titular normalizado con hechos.normalizar. Devuelve {tipo: probabilidad}."""
    m = m or cargar()
    puntajes = list(m["sesgo"])
    _bloque(_palabras(texto_palabras(tn, categoria)), m["palabras"], puntajes)
    _bloque(_letras(tn), m["letras"], puntajes)
    alto = max(puntajes)
    e = [math.exp(p - alto) for p in puntajes]
    s = sum(e)
    return {c: v / s for c, v in zip(m["clases"], e)}


def decidir(regla, prob, puede_agregar=True):
    """regla: tipo que dan las reglas o 'ninguno'. puede_agregar: False si las reglas descartaron el titular a propósito.
    Devuelve el tipo final o 'ninguno'."""
    if regla != "ninguno":
        return "ninguno" if prob.get("ninguno", 0) > UMBRAL_VETO else regla
    mejor = max(prob, key=prob.get)
    if puede_agregar and mejor != "ninguno" and prob[mejor] > UMBRAL_TIPO:
        return mejor
    return "ninguno"


def entrenar(filas, etiquetas, normalizar):
    """filas: [{"n", "titulo", "categoria"}]; etiquetas: {n: (tipo, valor)}. Devuelve el modelo como dict."""
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from scipy.sparse import hstack

    datos = [(normalizar(f["titulo"]), f["categoria"], etiquetas[int(f["n"])][0]) for f in filas if int(f["n"]) in etiquetas]
    vp = TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True)
    vl = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=3, sublinear_tf=True)
    X = hstack([vp.fit_transform([texto_palabras(tn, c) for tn, c, _ in datos]), vl.fit_transform([tn for tn, _, _ in datos])]).tocsr()
    lr = LogisticRegression(C=C_REGULARIZACION, max_iter=5000).fit(X, [e for _, _, e in datos])
    W = lr.coef_
    clases = [str(c) for c in lr.classes_]
    if len(clases) == 2:  # scikit-learn guarda una sola fila para dos clases
        W = [-W[0], W[0]]

    def vocab(v, desde):
        salida = {}
        for t, i in v.vocabulary_.items():
            col = [(k, round(float(W[k][desde + i]), 4)) for k in range(len(clases)) if abs(W[k][desde + i]) >= PODA]
            salida[t] = [round(float(v.idf_[i]), 4), col]
        return salida

    return {
        "clases": clases,
        "sesgo": [round(float(b), 4) for b in lr.intercept_],
        "palabras": vocab(vp, 0),
        "letras": vocab(vl, len(vp.vocabulary_)),
        "titulares": len(datos),
        "umbral_veto": UMBRAL_VETO,
        "umbral_tipo": UMBRAL_TIPO,
    }


def guardar(m, ruta=RUTA_MODELO):
    with gzip.GzipFile(ruta, "wb", mtime=0) as f:
        f.write(json.dumps(m, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8"))


def main():
    if len(sys.argv) < 3 or sys.argv[1] != "entrenar":
        print(__doc__)
        return 1
    import banco
    import hechos
    with open(sys.argv[2], encoding="utf-8") as f:
        filas = json.load(f)
    m = entrenar(filas, banco.leer_etiquetas(), hechos.normalizar)
    guardar(m)
    print(f"modelo con {m['titulares']} titulares y {len(m['clases'])} tipos en {RUTA_MODELO}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
