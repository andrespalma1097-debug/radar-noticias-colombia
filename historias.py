"""Agrupa titulares que cuentan la misma historia.

Dos titulares son la misma historia si comparten al menos el 40 % de sus palabras
importantes (Jaccard) o 4 palabras importantes. Sirve para contar cuántos medios
replican una historia, cuál es la más replicada, cuál divide a los medios en tono
y cuál es nueva. El tablero usa la misma regla en el navegador.
"""

import re
import unicodedata

VACIAS = set("""
para como pero sobre entre desde hasta cuando donde porque tras ante bajo hacia segun sino esta este esto
estos estas esas esos aqui alli tiene tienen tener hace hacen hacer fueron sera seran sido siendo menos
tambien ademas aunque mientras durante despues antes cada todo toda todos todas otro otra otros otras mismo
misma ellos ellas nosotros ahora manana nuevo nueva nuevos nuevas primer primera colombia colombiano colombiana
colombianos colombianas dice dicen dijo segun video fotos esto sobre luego tiene asegura anuncia revela
""".split())


def _norm(t):
    t = unicodedata.normalize("NFKD", str(t).lower())
    return "".join(c for c in t if not unicodedata.combining(c))


def palabras(titulo):
    return {w for w in re.findall(r"[a-z0-9ñ]{4,}", _norm(titulo)) if w not in VACIAS}


def agrupar(items, clave_titulo="titulo"):
    """items: lista de dicts. Devuelve lista de grupos (listas de índices), del más grande al más chico."""
    toks = [palabras(x[clave_titulo]) for x in items]
    indice, padre = {}, list(range(len(items)))

    def raiz(i):
        while padre[i] != i:
            padre[i] = padre[padre[i]]
            i = padre[i]
        return i

    for i, ts in enumerate(toks):
        candidatos = {}
        for w in ts:
            for j in indice.get(w, ()):
                candidatos[j] = candidatos.get(j, 0) + 1
        for j, comunes in candidatos.items():
            union = len(ts | toks[j]) or 1
            if comunes >= 4 or comunes / union >= 0.4:
                padre[raiz(i)] = raiz(j)
        for w in ts:
            indice.setdefault(w, []).append(i)
    grupos = {}
    for i in range(len(items)):
        grupos.setdefault(raiz(i), []).append(i)
    return sorted(grupos.values(), key=len, reverse=True)
