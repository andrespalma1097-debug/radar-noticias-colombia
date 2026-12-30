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
        for g, c in sorted(cand.items()):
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


# ---------------------------------------------------------------- segunda unión
# El primer paso compara cada titular con el que abrió la historia. Dos medios pueden contar el mismo
# suceso con palabras distintas («Masacre en Irra deja ocho muertos» y «ocho personas asesinadas en
# Quinchía»). El segundo paso une historias del mismo departamento, de las mismas 36 horas, que
# comparten cifras y palabras poco comunes. El tablero aplica la misma regla en el navegador (v31.js).

_NUM = {"dos": 2, "tres": 3, "cuatro": 4, "cinco": 5, "seis": 6, "siete": 7, "ocho": 8, "nueve": 9, "diez": 10,
        "once": 11, "doce": 12, "trece": 13, "catorce": 14, "quince": 15, "veinte": 20, "treinta": 30,
        "cuarenta": 40, "cincuenta": 50, "cien": 100}
HORAS_UNION = 36


_MESES = "enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre".split()
_DIAS = "lunes martes miercoles jueves viernes sabado domingo".split()
# Palabras que no prueban que dos titulares cuenten lo mismo: fechas y días.
_NO_PRUEBAN = set(_MESES) | set(_DIAS) | {"semana", "temporada", "puente", "festivo"}
_RX_FECHA = re.compile(r"\b(?:del? )?\d{1,2}(?: de)? (?:" + "|".join(_MESES) + r")\b|\bdel? \d{1,2} al \d{1,2}\b|\b(?:"
                       + "|".join(_DIAS) + r") \d{1,2}\b|\bplacas?(?: terminadas? en)? [\d ,y]+|\b\d{1,2}:\d{2}\b")


def numeros(titulo):
    """Cifras de 2 a 999 del titular, en dígitos o en letras. Las fechas, horas y placas no cuentan."""
    t = _RX_FECHA.sub(" ", _norm(titulo))
    s = {int(x) for x in re.findall(r"(?<![\d.,])\d{1,3}(?![\d.,]\d)", t) if 2 <= int(x) <= 999}
    s |= {_NUM[w] for w in re.findall(r"[a-z]+", t) if w in _NUM}
    return s


def _iso_valido(iso):
    return bool(re.fullmatch(r"CO-[A-Z]{2,3}", iso or ""))


def titulares_coinciden(a, b, toks, nums, df, tope):
    """Dos historias solo se unen si sus titulares se parecen uno a uno. Antes se comparaban las palabras de todo el grupo:
    al crecer, un grupo juntaba palabras de sobra y atraía sucesos vecinos del mismo departamento."""
    fuera = a["lug"] | b["lug"] | _NO_PRUEBAN

    def par(i, j):
        sh = (toks[i] & toks[j]) - fuera
        raras = sum(1 for w in sh if w not in _NUM and df.get(w, 0) <= tope)
        comunes = nums[i] & nums[j]
        p = len(sh) / ((len(toks[i]) + len(toks[j]) - len(sh)) or 1)
        return (len(sh) >= 4 or (len(sh) >= 3 and p >= 0.2) or (raras >= 2 and (comunes or p >= 0.2))
                or (raras >= 1 and (len(comunes) >= 2 or (len(sh) >= 2 and any(n > 10 for n in comunes)))))

    def con(x, y):
        return sum(1 for i in x if any(par(i, j) for j in y))

    return con(b["or"], a["or"]) >= len(b["or"]) * 0.5 and con(a["or"], b["or"]) >= len(a["or"]) * 0.2


def unir(items, grupos, clave_titulo="titulo", horas=HORAS_UNION):
    """Segundo paso sobre los grupos de agrupar(). items necesita ts (segundos o datetime), iso,
    departamento y ciudad. Devuelve los grupos ya unidos, del más grande al más chico."""
    def seg(x):
        return x.timestamp() if hasattr(x, "timestamp") else float(x)
    toks = [palabras(x[clave_titulo]) for x in items]
    cifras = [numeros(x[clave_titulo]) for x in items]
    df = {}
    for ts in toks:
        for w in ts:
            df[w] = df.get(w, 0) + 1
    tope = max(3, 0.02 * len(items))
    gs = []
    for g in sorted(grupos, key=len, reverse=True):
        isos = {}
        for i in g:
            iso = items[i].get("iso") or ""
            if _iso_valido(iso):
                isos[iso] = isos.get(iso, 0) + 1
        lug = set()
        for i in g:
            lug |= palabras(f"{items[i].get('departamento', '')} {items[i].get('ciudad', '')}")
        gs.append(dict(idx=list(g), **{"or": list(g)}, tk=set().union(*(toks[i] for i in g)), nu=set().union(*(numeros(items[i][clave_titulo]) for i in g)),
                       lug=lug, t=max(seg(items[i]["ts"]) for i in g),
                       iso=max(isos, key=lambda k: (isos[k], k)) if isos else ""))
    por_iso = {}
    for k, g in enumerate(gs):
        if g["iso"]:
            por_iso.setdefault(g["iso"], []).append(k)
    for ks in por_iso.values():
        for a_i, ka in enumerate(ks):
            a = gs[ka]
            if a is None:
                continue
            for kb in ks[a_i + 1:]:
                b = gs[kb]
                if b is None or abs(a["t"] - b["t"]) > horas * 3600:
                    continue
                if es_misma(a, b, df, tope) and titulares_coinciden(a, b, toks, cifras, df, tope):
                    a["idx"] += b["idx"]
                    a["tk"] |= b["tk"]
                    a["nu"] |= b["nu"]
                    a["lug"] |= b["lug"]
                    a["t"] = max(a["t"], b["t"])
                    gs[kb] = None
    return sorted((g["idx"] for g in gs if g), key=len, reverse=True)


def es_misma(a, b, df, tope):
    sh = (a["tk"] & b["tk"]) - (a["lug"] | b["lug"]) - _NO_PRUEBAN
    raras = sum(1 for w in sh if w not in _NUM and df.get(w, 0) <= tope)
    nums = len(a["nu"] & b["nu"])
    return ((len(sh) >= 4 and len(sh) / (len(a["tk"] | b["tk"]) or 1) >= 0.25)
            or (nums >= 2 and raras >= 1) or (nums == 1 and raras >= 2))


# ---------------------------------------------------------------- tercera unión
# El 61 % de las historias no tiene departamento (noticias nacionales o del exterior) y la segunda unión
# solo une dentro de un mismo departamento. La tercera unión junta dos historias de las mismas 36 horas
# cuando al menos una no tiene departamento y además: comparten un nombre propio (palabra con mayúscula que
# no abre el titular), tres palabras poco comunes (o dos y una cifra) y se parecen en al menos el 20 %.
# Medido con 24 horas reales: une ~4 % de las historias y casi no se equivoca. El tablero aplica la misma
# regla en el navegador (v33.js).
RARA_NAC = 0.006
MIN_RARAS_NAC = 3
MIN_PARECIDO_NAC = 0.2
_LETRA = "0-9A-Za-zÁÉÍÓÚÑáéíóúñü_"
_RX_PROPIO = re.compile(f"[A-ZÁÉÍÓÚÑ][{_LETRA}]{{3,}}")
_RX_NO_LETRA = re.compile(f"[^{_LETRA}]")


def propios(titulo):
    """Nombres propios del titular: palabras con mayúscula inicial que no son la primera palabra."""
    t = str(titulo or "")
    pal = [p for p in t.split(" ") if p]
    ini = _RX_NO_LETRA.sub("", pal[0]) if pal else ""
    return {_norm(w) for w in _RX_PROPIO.findall(t) if w != ini} - VACIAS


def unir_nacional(items, grupos, clave_titulo="titulo", horas=HORAS_UNION):
    """Tercer paso sobre los grupos de unir(). Devuelve los grupos ya unidos, del más grande al más chico."""
    def seg(x):
        return x.timestamp() if hasattr(x, "timestamp") else float(x)
    toks = [palabras(x[clave_titulo]) for x in items]
    cifras = [numeros(x[clave_titulo]) for x in items]
    df = {}
    for ts in toks:
        for w in ts:
            df[w] = df.get(w, 0) + 1
    tope = max(3, RARA_NAC * len(items))
    gs = []
    for g in sorted(grupos, key=len, reverse=True):
        lug = set()
        for i in g:
            lug |= palabras(f"{items[i].get('departamento', '')} {items[i].get('ciudad', '')}")
        gs.append(dict(idx=list(g), **{"or": list(g)}, tk=set().union(*(toks[i] for i in g)),
                       nu=set().union(*(numeros(items[i][clave_titulo]) for i in g)),
                       pr=set().union(*(propios(items[i][clave_titulo]) for i in g)), lug=lug,
                       t=max(seg(items[i]["ts"]) for i in g),
                       iso=any(_iso_valido(items[i].get("iso")) for i in g)))
    indice = {}
    for k, g in enumerate(gs):
        for w in g["tk"]:
            if df.get(w, 0) <= tope:
                indice.setdefault(w, []).append(k)
    for k, a in enumerate(gs):
        if a is None:
            continue
        for kb in sorted({b for w in a["tk"] for b in indice.get(w, ()) if b > k}):
            b = gs[kb]
            if b is None or (a["iso"] and b["iso"]) or abs(a["t"] - b["t"]) > horas * 3600:
                continue
            if es_misma_nacional(a, b, df, tope) and titulares_coinciden(a, b, toks, cifras, df, tope):
                a["idx"] += b["idx"]
                for c in ("tk", "nu", "pr", "lug"):
                    a[c] |= b[c]
                a["t"] = max(a["t"], b["t"])
                a["iso"] = a["iso"] or b["iso"]
                gs[kb] = None
    return sorted((g["idx"] for g in gs if g), key=len, reverse=True)


def es_misma_nacional(a, b, df, tope):
    lugares = a["lug"] | b["lug"]
    if not (a["pr"] & b["pr"]) - lugares:
        return False
    sh = (a["tk"] & b["tk"]) - lugares - _NO_PRUEBAN
    if len(sh) / (len(a["tk"] | b["tk"]) or 1) < MIN_PARECIDO_NAC:
        return False
    raras = sum(1 for w in sh if w not in _NUM and df.get(w, 0) <= tope)
    return raras >= MIN_RARAS_NAC or (raras >= MIN_RARAS_NAC - 1 and len(a["nu"] & b["nu"]) >= 1)
