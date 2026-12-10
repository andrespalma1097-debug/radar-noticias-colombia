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
    """items: lista de dicts. Devuelve grupos (listas de índices), del más grande al más chico.
    Cada titular se compara con el que abrió la historia, no con cualquiera del grupo, para que
    historias vecinas (el ataque, la reacción, la visita) no se encadenen en una sola."""
    toks = [palabras(x[clave_titulo]) for x in items]
    indice, grupos, reps = {}, [], []
    for i, ts in enumerate(toks):
        cand = {}
        for w in ts:
            for g in indice.get(w, ()):
                cand[g] = cand.get(g, 0) + 1
        mejor, pm = -1, 0.0
        for g, c in cand.items():
            p = c / (len(ts | reps[g]) or 1)
            if (c >= 5 or (c >= 3 and p >= 0.35)) and p > pm:
                mejor, pm = g, p
        if mejor < 0:
            mejor = len(grupos)
            grupos.append([])
            reps.append(ts)
            for w in ts:
                indice.setdefault(w, []).append(mejor)
        grupos[mejor].append(i)
    return sorted(grupos, key=len, reverse=True)
