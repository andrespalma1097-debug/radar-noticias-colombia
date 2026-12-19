"""Motor de hechos del Radar Noticias. Etapa 2: Seguridad y orden público, y Ambiente y clima.

Una noticia es una publicación de un medio; un hecho es el acontecimiento que una o varias noticias
reportan. Diez medios que cuentan el mismo homicidio son diez noticias y un solo hecho.

Qué hace, en orden, con las noticias de los últimos 21 días que ya están en la hoja NOTICIAS:
1. Normaliza cada titular: minúsculas, sin tildes y con los números escritos en letras pasados a cifras.
   El titular original nunca se cambia.
2. Detecta el tipo de hecho con patrones públicos por tipo, con inclusiones y exclusiones.
3. Descarta los casos difíciles: negaciones, hipótesis, amenazas, metáforas deportivas y hechos viejos.
4. Saca la cifra con su unidad y el fragmento que la respalda. «Más de 20» es un mínimo, no 20.
5. Usa el lugar que el ETL ya ubicó con sus reglas de ambigüedad, guardando solo el nivel que respalda.
6. Une las noticias del mismo hecho con reglas por tipo. Las uniones a medias quedan marcadas como dudosas.
7. Guarda el hecho con su historial: si una cifra cambia, el valor anterior queda registrado.

Todo corre sin IA y sin pagar tokens. Cada regla se puede leer aquí y se prueba en pruebas/test_hechos.py.

Salidas:
- hoja HECHOS (privada): lo que lee el tablero.
- hechos.sqlite: la base de hechos con historial. GitHub Actions la publica como archivo de la versión
  «datos» del repositorio. La copia pública guarda enlaces, medios y el fragmento corto de cada cifra,
  nunca titulares completos ni datos de personas.
"""

import hashlib
import json
import os
import re
import sqlite3
import sys
from datetime import date, datetime, timedelta, timezone

import catalogos as cat

ZONA_TXT = "America/Bogota"
FOCOS = ("Seguridad y orden público", "Ambiente y clima")
VERSION_REGLAS = "2026-12-14.1"

# ---------------------------------------------------------------- 1. normalizar

_NUM = {
    "un": 1, "una": 1, "uno": 1, "dos": 2, "tres": 3, "cuatro": 4, "cinco": 5, "seis": 6, "siete": 7, "ocho": 8,
    "nueve": 9, "diez": 10, "once": 11, "doce": 12, "trece": 13, "catorce": 14, "quince": 15, "dieciseis": 16,
    "diecisiete": 17, "dieciocho": 18, "diecinueve": 19, "veinte": 20, "veintiun": 21, "veintiuno": 21,
    "veintidos": 22, "veintitres": 23, "veinticuatro": 24, "veinticinco": 25, "treinta": 30, "cuarenta": 40,
    "cincuenta": 50, "sesenta": 60, "setenta": 70, "ochenta": 80, "noventa": 90, "cien": 100, "ciento": 100,
    "doscientos": 200, "trescientos": 300, "quinientos": 500, "mil": 1000,
}
_RX_NUM_LETRAS = re.compile(r"\b(" + "|".join(sorted(_NUM, key=len, reverse=True)) + r")\b")


def normalizar(titulo):
    """Copia para buscar: minúsculas, sin tildes, cifras en letras pasadas a números y miles sin puntos."""
    t = cat.norm(titulo or "")
    t = re.sub(r"(?<=\d)[.,](?=\d{3}\b)", "", t)          # 1.200 -> 1200
    t = _RX_NUM_LETRAS.sub(lambda m: str(_NUM[m.group(1)]), t)
    return re.sub(r"\s+", " ", t).strip()


# ---------------------------------------------------------------- 2. tipos de hecho
# efecto: desfavorable, favorable o sin efecto. Solo se marca efecto con daño, beneficio o logro documentado.
# unidad: lo que mide la cifra del hecho. cifra: palabras que acompañan a la cifra para esa unidad.

def _r(*p):
    return re.compile(r"\b(?:" + "|".join(p) + r")")


VICTIMAS = r"(?:muert[oa]s|personas muertas|fallecid[oa]s|victimas|asesinad[oa]s|cuerpos|personas sin vida)"
HERIDOS = r"(?:herid[oa]s|lesionad[oa]s)"
TIPOS = [
    # ----- Seguridad y orden público
    dict(id="masacre", foco="Seguridad y orden público", nombre="Masacre", efecto="desfavorable", unidad="víctimas",
         si=_r(r"masacre", r"triple homicidio", r"(?:\d+|tres|cuatro|cinco|seis) (?:personas|hombres|cuerpos) (?:fueron )?(?:asesinad|incinerad)", r"cuerpos incinerados"),
         no=_r(r"masacre (?:de|en) (?:goles|la cancha)", r"alias \S+ masacre", r"\bkevin masacre", r"masacres? de el aro", r"bananeras",
               r"ola de masacres", r"fort hood", r"indagatoria"), cifra=VICTIMAS),
    dict(id="feminicidio", foco="Seguridad y orden público", nombre="Feminicidio", efecto="desfavorable", unidad="víctimas",
         si=_r(r"feminicidi"), cifra=VICTIMAS),
    dict(id="homicidio", foco="Seguridad y orden público", nombre="Homicidio", efecto="desfavorable", unidad="víctimas",
         si=_r(r"asesin(?:an|ado|ada|ados|adas|ato|o\b|aron)", r"homicidi", r"mat(?:an|aron|o) a", r"\bmataron\b", r"sicariato (?:en|deja|dejo)",
               r"termino con (?:un|una|\d+) muert", r"rina .*muert",
               r"(?:muert[oa]s?|muere|murio) (?:a bala|a tiros|baleado|apunalad)", r"muertos? a tiros",
               r"(?:deja|dejo|dejaron) (?:un|una|\d+) (?:muert|persona fallecid|personas? (?:muert|fallecid))",
               r"(?:muere|murio|fallecio) .*(?:tras ser balead|herid[oa] en (?:ataque|atentado)|atentado a bala|ataque sicarial)",
               r"(?:hallad[oa]|encontrad[oa]|hallan|encuentran|encontraron) sin vida .*(?:secuestr|herid|tiros|bala)", r"secuestr\w+ .*(?:hallad\w+|encontrad\w+) sin vida",
               r"sin vida (?:a|al) (?:\w+ ){0,3}(?:secuestrad|que (?:habia sido|permanecio))"),
         no=_r(r"intento de homicidio", r"tentativa de homicidio", r"homicidio culposo", r"por poco", r"sobreviv", r"intent\w+ (?:de )?(?:asesinar|matar)",
               r"captur", r"judicializ", r"condena", r"aseguramiento", r"imputa", r"juicio", r"fiscalia acusa", r"cayo alias", r"cae alias",
               r"bombarde", r"operacion militar", r"abatid", r"fuera de combate", r"accidente", r"choque", r"deslizamiento", r"avalancha",
               r"inundacion", r"sismo", r"terremoto", r"temporal", r"lluvias", r"rayo", r"incendio", r"derrumbe"), cifra=VICTIMAS),
    dict(id="secuestro", foco="Seguridad y orden público", nombre="Secuestro", efecto="desfavorable", unidad="personas",
         si=_r(r"secuestr(?:an|ado|ada|ados|adas|o\b|aron)"), no=_r(r"liberad", r"liberan", r"rescat", r"captur", r"condena", r"judicializ",
            r"muri", r"falleci", r"sobreviv", r"excongresista", r"sin vida", r"secuestradores", r"implicados", r"videos?", r"reunion",
            r"velaton", r"desmient", r"liberar", r"siguen secuestrad", r"pruebas de supervivencia", r"revela", r"recuper"),
         cifra=r"(?:personas|secuestrad[oa]s|soldados|policias|militares|menores|ninos)"),
    dict(id="extorsion", foco="Seguridad y orden público", nombre="Extorsión", efecto="desfavorable", unidad="eventos",
         si=_r(r"extorsion(?!ista)", r"extorsionan", r"vacuna(?:s)? (?:a|en) comerciantes"), no=_r(r"captur", r"desarticul", r"\bcay", r"operativos? contra",
            r"amenazas a", r"engan", r"disminucion", r"reduc", r"disputan", r"ofensiva", r"evito", r"red de extorsion"),
         cifra=r"(?:comerciantes|denuncias|casos)"),
    dict(id="hurto", foco="Seguridad y orden público", nombre="Hurto", efecto="desfavorable", unidad="eventos",
         si=_r(r"hurto", r"roban", r"robaron", r"asalt(?:an|o\b|aron|o a)", r"atrac(?:an|o\b|aron)", r"fleteo"),
         no=_r(r"captur", r"recuper", r"desarticul"), cifra=r"(?:casos|hurtos|robos)"),
    dict(id="atentado", foco="Seguridad y orden público", nombre="Atentado", efecto="desfavorable", unidad="víctimas",
         si=_r(r"atentado", r"explosivo", r"carro bomba", r"moto ?bomba", r"motocicleta bomba", r"\bgranada\b(?! \()", r"dron(?:es)? (?:con |cargad\w+ (?:con|de) )?explosiv",
               r"ataques? con drones?", r"hostigamiento", r"explot", r"explosion",
               r"ataque (?:sicarial|armado|a bala|a tiros|con arma)", r"atentado a bala", r"atacaron a (?:tiros|machetazos)", r"balead[oa]"), no=_r(r"frustr", r"desactiv", r"destru", r"neutraliz", r"hallan artefacto", r"encuentran artefacto", r"bombardeo", r"controlada",
               r"deposito", r"manipulacion de explosivos", r"informatico", r"microsoft", r"servidores"),
         cifra=VICTIMAS + "|" + HERIDOS),
    dict(id="ataque_fuerza_publica", foco="Seguridad y orden público", nombre="Ataque a la fuerza pública",
         efecto="desfavorable", unidad="víctimas",
         si=_r(r"(?:atacan|ataque|emboscada|asesinan|asesinado|matan|hieren) (?:a |contra )?(?:una? |\d+ )?(?:patrulla|policias?|soldados?|militares?|estacion de policia|batallon|uniformados?)",
               r"(?:\d+ |dos |tres |cuatro |cinco |un |una )?(?:policias?|soldados?|militar(?:es)?|uniformados?|patrullero|subintendente)(?: de la policia)? (?:\w+ )?(?:fue |fueron |resultaron |quedan |quedaron )?(?:asesinad|herid|muert|perdio la vida)",
               r"(?:asesin\w+|mato|matan|muere) (?:a )?(?:un |una |otro |\d+ )?(?:patrullero|policia|soldado|militar|uniformado|subintendente|agente)",
               r"francotirador", r"emboscada", r"contra (?:la )?(?:fuerza publica|policia\b|militares|el ejercito|uniformados)", r"ataque contra militares"),
         cifra=r"(?:policias|soldados|militares|uniformados|muert[oa]s|herid[oa]s)"),
    dict(id="desaparicion", foco="Seguridad y orden público", nombre="Desaparición", efecto="desfavorable", unidad="personas",
         si=_r(r"desaparecid[oa]s?", r"desaparicion"), no=_r(r"encontrad", r"aparecio", r"hallad[oa] con vida"),
         cifra=r"(?:personas|desaparecid[oa]s)"),
    dict(id="rescate", foco="Seguridad y orden público", nombre="Personas rescatadas o liberadas", efecto="favorable",
         unidad="personas", si=_r(r"rescat(?:an|ado|ada|ados|adas|aron|e de|o a)", r"liberad[oa]s?", r"liberan", r"liberaron",
                                   r"(?:permitio|logro|lograron) (?:\w+ ){0,3}liberar", r"recuper\w+ a (?:\w+ ){0,3}(?:secuestrad|ciudadanos|personas)",
                                   r"hallad[oa] con vida", r"encontrad[oa] con vida"),
         no=_r(r"animal", r"perr", r"gat[oa]s?\b", r"fauna", r"especie", r"tortuga", r"mineros? atrapad", r"ternero", r"manati", r"mono\b", r"rescatar"),
         cifra=r"(?:personas|secuestrad[oa]s|menores|ninos|ninas|mujeres|soldados|policias|migrantes|victimas)"),
    dict(id="recuperacion", foco="Seguridad y orden público", nombre="Bienes robados recuperados", efecto="favorable",
         unidad="bienes", si=_r(r"recuper(?:an|aron|ado|ados|ada|adas)"), no=_r(r"economia", r"salud", r"paciente"),
         cifra=r"(?:vehiculos|motos|celulares|carros|cabezas de ganado|bienes)"),
    dict(id="captura", foco="Seguridad y orden público", nombre="Captura", efecto="sin efecto", unidad="personas",
         si=_r(r"captur(?:an|ado|ada|ados|adas|aron|a de|a a|o a|a \w+ (?:a|al)\b)", r"captur(?:as|a) (?:tras|por|en flagrancia)", r"capturas? (?:de|en)\b",
               r"\d+ capturas", r"arrestad", r"arrestan", r"detenid[oa]s?", r"detienen", r"aprehend", r"recaptur",
               r"\bcay(?:o|eron) (?:alias|el presunto|la presunta|los presuntos|en|con|la banda)", r"\bcayo [«'\"]?\w", r"\bcaen (?:\w+ )?(?:presuntos|sospechosos|integrantes|alias)",
               r"\bcayo .* (?:capturad|requerid|banda)", r"terminaron? capturad"),
         no=_r(r"cayo (?:el|un) dron", r"cayo el cargamento", r"exfiscal .* (?:defensa|juicio|abogado)"),
         cifra=r"(?:personas|capturad[oa]s|presuntos?|integrantes|detenid[oa]s)"),
    dict(id="incautacion", foco="Seguridad y orden público", nombre="Incautación", efecto="sin efecto", unidad="kilos",
         si=_r(r"incaut", r"decomis", r"(?:hallan|ubican|encuentran|hallaron|hallazgo de|ubica) (?:\w+ ){0,3}depositos?", r"cargamento",
               r"laboratorio con", r"(?:caen|cayeron) toneladas"), cifra=r"(?:kilos|toneladas|kg|kilogramos|armas|fusiles|galones)"),
    dict(id="desarticulacion", foco="Seguridad y orden público", nombre="Banda desarticulada", efecto="sin efecto",
         unidad="eventos", si=_r(r"desarticul", r"desmantel"), cifra=r"(?:bandas|estructuras|redes)"),
    dict(id="medida_orden_publico", foco="Seguridad y orden público", nombre="Medida de orden público",
         efecto="sin efecto", unidad="eventos", si=_r(r"toque de queda", r"ley seca", r"consejo de seguridad",
                                                       r"militariz", r"pico y parrillero")),
    # ----- Ambiente y clima
    dict(id="incendio_forestal", foco="Ambiente y clima", nombre="Incendio forestal", efecto="desfavorable",
         unidad="hectáreas", si=_r(r"incendio forestal", r"incendios forestales", r"incendio de cobertura vegetal",
                                    r"incendio en (?:el )?(?:cerro|paramo|bosque|reserva|parque)", r"conflagracion"),
         no=_r(r"vivienda", r"apartamento", r"fabrica", r"bodega"), cifra=r"(?:hectareas|ha\b)"),
    dict(id="deforestacion", foco="Ambiente y clima", nombre="Deforestación", efecto="desfavorable", unidad="hectáreas",
         si=_r(r"deforest", r"tala ilegal"), no=_r(r"reduc", r"baja la", r"cae la", r"disminu"), cifra=r"(?:hectareas|ha\b)"),
    dict(id="inundacion", foco="Ambiente y clima", nombre="Inundación", efecto="desfavorable", unidad="familias",
         si=_r(r"inundacion", r"inundad[oa]s?", r"desbordamiento", r"se desbord", r"creciente subita", r"avenida torrencial"),
         cifra=r"(?:familias|personas|damnificad[oa]s|viviendas|afectad[oa]s|municipios)"),
    dict(id="deslizamiento", foco="Ambiente y clima", nombre="Deslizamiento", efecto="desfavorable", unidad="familias",
         si=_r(r"deslizamiento", r"derrumbe", r"alud", r"remocion en masa", r"avalancha"),
         cifra=r"(?:familias|personas|damnificad[oa]s|viviendas|muert[oa]s|desaparecid[oa]s)"),
    dict(id="sismo", foco="Ambiente y clima", nombre="Sismo", efecto="sin efecto", unidad="magnitud",
         si=_r(r"sismo", r"temblor", r"terremoto"), no=_r(r"simulacro", r"damnificad", r"reconstru", r"\bmeses\b", r"despues del", r"tras el (?:terremoto|sismo)",
            r"aseguradora", r"subsidio", r"vivienda", r"ayudas", r"sobreviviente", r"demolic", r"aplazamiento", r"(?:por|del) (?:el )?terremoto",
            r"peligro inesperado", r"afectad", r"recursos", r"reparan", r"perdio"), cifra=r"(?:de magnitud|magnitud)"),
    dict(id="contaminacion", foco="Ambiente y clima", nombre="Contaminación", efecto="desfavorable", unidad="eventos",
         si=_r(r"contamin", r"derrame de (?:crudo|petroleo)", r"mortandad de peces", r"calidad del aire"),
         no=_r(r"reduc", r"mejora")),
    dict(id="racionamiento", foco="Ambiente y clima", nombre="Racionamiento de agua", efecto="desfavorable",
         unidad="eventos", si=_r(r"racionamiento", r"sin agua", r"desabastecimiento de agua", r"cortes? de agua"),
         no=_r(r"levanta", r"fin del racionamiento", r"termina")),
    dict(id="reforestacion", foco="Ambiente y clima", nombre="Reforestación", efecto="favorable", unidad="hectáreas",
         si=_r(r"reforest", r"siembr(?:an|a de) (?:arboles|\d+ arboles)", r"restaur(?:an|acion) (?:de )?(?:bosque|ecosistema|hectareas)"),
         cifra=r"(?:hectareas|ha\b|arboles)"),
    dict(id="rescate_especies", foco="Ambiente y clima", nombre="Especies rescatadas", efecto="favorable", unidad="animales",
         si=_r(r"rescat\w* (?:\d+ )?(?:animales|especies|tortugas|aves|monos|perezosos|fauna|ejemplares)",
               r"rescat\w* (?:de |a )?(?:un |una )?(?:\w+ )?(?:mono|ternero|manati|perezoso|tortuga|oso|jaguar|venado|zarigueya)",
               r"liberad\w* (?:\d+ )?(?:tortugas|aves|ejemplares|animales)"),
         cifra=r"(?:animales|especies|tortugas|aves|ejemplares|monos|perezosos)"),
    dict(id="alerta_ambiental", foco="Ambiente y clima", nombre="Alerta o calamidad", efecto="sin efecto", unidad="eventos",
         si=_r(r"alerta (?:roja|naranja|amarilla)", r"ideam", r"fenomeno de (?:el )?nino", r"fenomeno de (?:la )?nina",
               r"calamidad publica", r"declaran? (?:la )?emergencia", r"\bola de calor", r"sequia", r"alertan? por (?:incendios|lluvias|sequia|calor)",
               r"emergencia por lluvias", r"temporal", r"desabastecimiento", r"ahorrar agua", r"lluvias (?:torrenciales|de alta intensidad)",
               r"alerta (?:amarilla|naranja|roja) por"),
         no=_r(r"pronostico", r"\bclima (?:en|para|del)", r"\bgas\b", r"electric", r"termica", r"carros", r"dengue", r"fauna", r"cosechas")),
]
TIPO = {t["id"]: t for t in TIPOS}
# Orden de prioridad cuando un titular activa varios tipos del mismo foco: lo más específico primero.
PRIORIDAD = ["masacre", "feminicidio", "ataque_fuerza_publica"] + [t["id"] for t in TIPOS
                                                                    if t["id"] not in ("masacre", "feminicidio", "ataque_fuerza_publica")]

# ---------------------------------------------------------------- 3. casos difíciles

RX_NEGACION = _r(r"no (?:hubo|se reportaron|deja|dejo|hay) (?:muertos|victimas|heridos|lesionados)", r"sin (?:muertos|victimas|heridos|lesionados)",
                 r"falsa alarma", r"desmient", r"no fue un", r"descart\w+ (?:que|el|la)")
RX_HIPOTESIS = _r(r"podria", r"podrian", r"amenaz\w+ con", r"posible", r"posibles", r"riesgo de", r"alerta por posible",
                  r"se prepara", r"preparan", r"prevencion", r"previenen", r"simulacro", r"\?$")
RX_VIEJO = _r(r"hace \d+ anos", r"aniversario", r"se cumplen \d+ anos", r"\d+ anos despues", r"recuerd\w+ (?:la|el)",
              r"memoria de", r"conmemor")
RX_METAFORA = _r(r"goleada", r"gol(?:es)?\b", r"partido (?:entre|contra|de futbol)", r"partidazo", r"liga betplay", r"seleccion colombia", r"millonarios", r"atletico nacional",
                 r"america de cali", r"junior\b", r"atletico", r"taquilla", r"pelicula", r"serie\b", r"novela", r"concierto", r"cancion")
# Seguimiento: recompensas, perfiles, investigaciones y reacciones. Se unen a un hecho que ya existe, pero no crean uno nuevo.
RX_SEGUIMIENTO = _r(r"recompensa", r"ofrecen \$?\d+", r"quien (?:es|era)", r"perfil de", r"responsables de", r"investigan", r"investigacion por",
                    r"rechaz\w+ (?:el|la|los)", r"condena\w* (?:el|la) (?:ataque|atentado|asesinato|masacre)", r"homenaje", r"sepelio", r"velorio",
                    r"marcha por", r"plantonn?", r"lo que se sabe")
# «Nuevo atentado», «otro ataque»: el titular avisa que es un hecho distinto aunque sea en el mismo lugar.
RX_NUEVO = _r(r"\bnuev[oa]s? (?:atentado|ataque|masacre|homicidio|secuestro|sismo|temblor|explosion)", r"\botr[oa]s? (?:atentado|ataque|masacre|explosion)",
              r"segund[oa] (?:atentado|ataque|explosion)")
RX_ACTUALIZA = _r(r"(?:sube|aumenta|asciende|ascienden|suben|aumentan|ya son|van|llega|llegan) a \d+", r"cifra de")
RX_ANUNCIO = _r(r"anuncia", r"anuncian", r"promete", r"prometen", r"proyecta", r"planea", r"buscara")


# Cifras de varios hechos juntos, balances y tendencias: no son un hecho nuevo.
RX_AGREGADO = _r(r"\bvan \d+", r"\d+ (?:atentados|ataques|homicidios|masacres|incidentes|hechos de violencia) (?:en|durante|desde|y)\b",
                 r"homicidios? (?:bajan|bajaron|caen|cayeron|aumentan|bajaron)", r"(?:reduccion|disminucion|reducir|reduce|aumento) (?:de|del|en) (?:\d+|los)",
                 r"balance", r"esclarecid", r"registra \d+", r"en \d+ meses", r"\d+ (?:dias|meses) sin", r"en lo que va", r"en 2026\b",
                 r"ola de violencia", r"(?:primeros|ultimos) \d+ dias", r"durante (?:el )?(?:puente|la noche de velitas|el dia de las velitas)",
                 r"\d+ capturas y", r"riesgo extremo", r"cifras")
# Decisiones judiciales sobre hechos pasados: a prisión, imputación, juicio.
RX_JUDICIAL = _r(r"a prision", r"a la carcel", r"tras las rejas", r"imputa", r"judicializ", r"aseguramiento", r"\bjuicio\b", r"indagatoria",
                 r"condenad[oa]", r"prision preventiva", r"envian a", r"enviados? a prision")
# Reacciones, análisis y perfiles que solo nombran el hecho, sin datos de víctimas.
RX_REACCION = _r(r"rechaz", r"condena\b", r"condeno", r"repudi", r"solidari", r"se pronunci", r"reaccion", r"pulla", r"cuestiona", r"silencio",
                 r"agradece", r"lamenta", r"amenaza a", r"mensaje", r"habl[oó]", r"conversaron", r"llamada", r"recompensa", r"perfil",
                 r"quien (?:es|era|esta)", r"quienes", r"detras", r"pistas", r"antidrones", r"desafio", r"rezago", r"evidencia", r"encrucijada",
                 r"preocupa", r"exige", r"pide", r"piden", r"insiste", r"advierte", r"ordena", r"ordeno", r"anuncia", r"autoriza", r"denuncian que",
                 r"retaliacion", r"identifican", r"familiar", r"estado de salud", r"esta vivo", r"revelan? nuevos detalles", r"nuevos detalles",
                 r"agitó", r"agito", r"genera", r"militarizacion", r"verifica", r"investigan? (?:si|origen)", r"objetivo militar")
RX_DATOS = _r(r"\d+ (?:\w+ )?(?:muert|herid|personas|victimas|fallecid|asesinad)", VICTIMAS, HERIDOS, r"murio", r"murieron", r"muere", r"fallecio", r"herid", r"muert")
CRIMENES = ("masacre", "feminicidio", "homicidio", "secuestro", "extorsion", "hurto", "atentado", "ataque_fuerza_publica", "desaparicion")
RX_EXPLOSIVO = _r(r"explosiv", r"\w*bomba", r"dron", r"granada", r"explot", r"explosion", r"detonac")


def caso_dificil(tn):
    """Devuelve el motivo si el titular no debe contar como hecho de hoy, o None."""
    if RX_VIEJO.search(tn):
        return "hecho viejo"
    if RX_METAFORA.search(tn):
        return "deporte o entretenimiento"
    if RX_AGREGADO.search(tn):
        return "cifra agregada"
    return None


# ---------------------------------------------------------------- 4. cifras

def sacar_cifra(tn, tipo):
    """(valor, clase, fragmento) con clase exacto, minimo o rango; o (None, None, None)."""
    rx_u = tipo.get("cifra")
    if not rx_u:
        return None, None, None
    if tipo["id"] == "sismo":
        m = re.search(r"magnitud (?:de )?(\d+(?:[.,]\d+)?)", tn) or re.search(r"\bde (\d[.,]\d)\b", tn)
        if m and float(m.group(1).replace(",", ".")) < 10:
            return float(m.group(1).replace(",", ".")), "exacto", m.group(0)
        return None, None, None
    patrones = [
        (r"entre (\d+) y (\d+) (?:\w+ ){0,2}" + "(?:" + rx_u + ")", "rango"),
        (r"(?:mas de|al menos|por lo menos|cerca de|unas?|unos) (\d+) (?:\w+ ){0,2}" + "(?:" + rx_u + ")", "minimo"),
        (r"(\d+) (?:\w+ ){0,2}" + "(?:" + rx_u + ")", "exacto"),
        (r"(?:" + rx_u + r") (?:\w+ ){0,1}(?:sube|suben|asciende|ascienden|aumenta|llega|llegan) a (\d+)", "exacto"),
        (r"(?:sube|suben|asciende|ascienden|aumenta|aumentan|llega|llegan|ya son|van) (?:a )?(\d+) (?:la cifra de )?(?:" + rx_u + ")", "exacto"),
    ]
    # «Muertos por el bombardeo en Yarumal ascienden a 20»: la unidad va antes y la cifra al final.
    if re.search(r"(?:" + rx_u + ")", tn):
        patrones.append((r"(?:sube|suben|asciende|ascienden|aumenta|aumentan|llega|llegan|ya son|van) a (\d+)", "exacto"))
    for p, clase in patrones:
        m = re.search(p, tn)
        if not m:
            continue
        if clase == "rango":
            a, b = int(m.group(1)), int(m.group(2))
            return float(max(a, b)), "rango", m.group(0)
        v = float(m.group(1))
        if v >= 1900 and v <= 2100:      # un año, no una cifra
            continue
        if v > 100000:
            continue
        return v, clase, m.group(0)
    return None, None, None


# ---------------------------------------------------------------- detector por noticia

def detectar(titulo, categoria):
    """Lo que dice un titular: [(tipo, valor, clase, fragmento, estado)] o [] si no reporta ningún hecho medible.
    También devuelve el motivo cuando se descartó por un caso difícil."""
    tn = normalizar(titulo)
    motivo = caso_dificil(tn)
    if motivo:
        return [], motivo
    hallados = []
    for tid in PRIORIDAD:
        t = TIPO[tid]
        if not t["si"].search(tn):
            continue
        if t.get("no") and t["no"].search(tn):
            continue
        hallados.append(t)
    if not hallados:
        return [], "sin hecho"
    tipos = [t["id"] for t in hallados]
    # Captura e incautación en el mismo titular: manda la que el titular dice primero.
    if "captura" in tipos and "incautacion" in tipos:
        pc, pi = TIPO["captura"]["si"].search(tn).start(), TIPO["incautacion"]["si"].search(tn).start()
        prim = "captura" if pc < pi else "incautacion"
        hallados = [TIPO[prim]] + [t for t in hallados if t["id"] != prim]
        tipos = [t["id"] for t in hallados]
    # Si el titular cuenta una captura, el hecho del titular es la captura, no el delito que la motivó.
    if "captura" in tipos and tipos[0] in CRIMENES:
        captura, otro = TIPO["captura"], hallados[0]
        if otro["id"] != "incautacion" or captura["si"].search(tn).start() < otro["si"].search(tn).start():
            hallados = [captura] + [t for t in hallados if t["id"] != "captura"]
    elif tipos[0] in CRIMENES and RX_JUDICIAL.search(tn):
        return [], "decisión judicial"
    # Una medida de orden público tomada tras un hecho es la noticia del titular.
    if "medida_orden_publico" in tipos and TIPO["medida_orden_publico"]["si"].search(tn):
        hallados = [TIPO["medida_orden_publico"]] + [t for t in hallados if t["id"] != "medida_orden_publico"]
    principal = hallados[0]
    if principal["id"] in CRIMENES and RX_REACCION.search(tn) and not (RX_DATOS.search(tn) and not TIPO["captura"]["si"].search(tn)):
        return [], "reacción o seguimiento"
    # Un ataque con explosivos o drones es un atentado aunque deje muertos; si es contra la fuerza pública, ese tipo manda.
    if principal["id"] == "homicidio" and RX_EXPLOSIVO.search(tn) and "atentado" in tipos:
        hallados = [TIPO["atentado"]] + [t for t in hallados if t["id"] != "atentado"]
    # Un titular puede tener un hecho por foco, y como máximo dos: el principal y uno favorable,
    # por ejemplo «capturan a dos y rescatan a una mujer secuestrada».
    principal = hallados[0]
    elegidos = [principal]
    for t in hallados[1:]:
        if (t["efecto"] != principal["efecto"] and t["foco"] == principal["foco"] and "sin efecto" not in (t["efecto"], principal["efecto"])):
            elegidos.append(t)
            break
    salida = []
    hip = bool(RX_HIPOTESIS.search(tn))
    neg = bool(RX_NEGACION.search(tn))
    for t in elegidos:
        valor, clase, frag = sacar_cifra(tn, t)
        if neg and t["unidad"] in ("víctimas",):
            valor, clase, frag = None, None, None
        estado = "anunciado" if (hip or (RX_ANUNCIO.search(tn) and t["efecto"] != "desfavorable")) else (
            "actualizado" if RX_ACTUALIZA.search(tn) else "ocurrido")
        salida.append((t, valor, clase, frag, estado))
    return salida, None


# ---------------------------------------------------------------- 6. uniones

VACIAS = set("""para como pero sobre entre desde hasta cuando donde porque tras ante bajo hacia segun sino esta este esto
estos estas esas esos aqui alli tiene tienen tener hace hacen hacer fueron sera seran sido siendo menos tambien ademas
aunque mientras durante despues antes cada todo toda todos todas otro otra otros otras mismo misma ellos ellas ahora
nuevo nueva nuevos nuevas colombia colombiano colombiana dice dicen dijo video fotos luego segun tras deja dejo dejan
reportan reporta confirman confirma autoridades barrio barrios zona rural urbana sector vereda corregimiento centro
ciudad municipio departamento asesinan asesinado asesinada asesinados matan mataron hombre mujer joven persona personas
ataque hechos caso""".split())


def raiz(w):
    """Raíz corta para comparar: «explosivo» y «explosivos», «pública» y «públicas» cuentan como la misma palabra."""
    return w[:6]


def palabras(tn):
    """Raíces de las palabras distintivas y cifras de un titular normalizado: lo que comparan las reglas de unión."""
    return {raiz(w) for w in re.findall(r"[a-z0-9ñ]{4,}", tn) if w not in VACIAS} | set(re.findall(r"\b\d{1,4}\b", tn))


def similitud(a, b):
    c = len(a & b)
    u = len(a | b) or 1
    return c / u, c


def decidir_union(h, n):
    """'segura', 'dudosa' o None. h: hecho abierto; n: candidato con las mismas claves de tipo y lugar."""
    tipo = h["tipo"]
    lento = tipo in ("incendio_forestal", "inundacion", "racionamiento", "deforestacion")
    # Un seguimiento se mide desde la última nota; un hecho nuevo, desde la primera, para que una historia larga
    # no absorba un hecho distinto en el mismo lugar días después.
    desde = h["ts_ultimo"] if (n.get("seguimiento") or lento) else h["ts"]
    horas = abs((n["ts"] - desde).total_seconds()) / 3600
    # Una historia grande, contada por cinco medios o más, sigue generando notas durante tres días.
    grande = len({x["fuente"] for x in h["noticias"]}) >= 5 and not RX_NUEVO.search(n.get("tn", ""))
    if horas > (24 * 5 if lento else 72 if grande else 48):
        return None
    s, c = similitud(h["palabras"], n["palabras"])
    misma_cifra = n["valor"] is not None and any(v == n["valor"] for v in h["valores"])
    lugar_exacto = bool(h["municipio"]) and h["municipio"] == n["municipio"]
    # Una nota solo con departamento que nombra el municipio del hecho, o al revés, también es el mismo lugar.
    if not lugar_exacto and h["municipio"] and not n["municipio"]:
        lugar_exacto = cat.norm(h["municipio"]) in n.get("tn", "")
    if not lugar_exacto and n["municipio"] and not h["municipio"]:
        lugar_exacto = cat.norm(n["municipio"]) in h.get("textos", "")
    if tipo == "masacre":
        # Dos masacres en el mismo municipio en el mismo día casi nunca ocurren: es la misma, aunque la cifra
        # cambie de nota en nota (6, 9, 13...). Sin municipio en ninguna de las dos, se exige cifra o titular parecido.
        if lugar_exacto and horas <= 30:
            return "segura"
        if not h["municipio"] and not n["municipio"] and horas <= 24 and (misma_cifra or (s >= 0.35 and c >= 3)):
            return "segura"
        return None
    if tipo in ("homicidio", "feminicidio"):
        # Mismo municipio y mismo día, más cifra, nombre o lugar exacto en común.
        if not lugar_exacto or horas > 30:
            return None
        if s >= 0.35 and c >= 3:
            return "segura"
        if misma_cifra and c >= 2:
            return "segura"
        return "dudosa" if s >= 0.25 and c >= 2 else None
    if tipo in ("atentado", "ataque_fuerza_publica") and lugar_exacto and ((horas <= 24 and c >= 1) or (grande and c >= 2)):
        # Ataques en el mismo municipio el mismo día: casi siempre son el mismo hecho contado distinto.
        return "segura"
    if n.get("seguimiento") and c >= 1 and (lugar_exacto or not h["municipio"]):
        return "segura"
    if tipo == "sismo":
        # Cada sismo es un hecho distinto: se unen solo notas de la misma hora o con la misma magnitud.
        return "segura" if (misma_cifra or horas <= 3) and (lugar_exacto or c >= 1) else None
    if tipo in ("incendio_forestal", "inundacion", "deslizamiento", "racionamiento") and lugar_exacto:
        # Un desastre dura días: mismo municipio y fechas que se solapan es el mismo hecho.
        return "segura"
    if n["estado"] == "actualizado" and c >= 2 and (lugar_exacto or not h["municipio"]):
        return "segura"
    if s >= 0.35 and c >= 3:
        return "segura"
    if misma_cifra and c >= 2 and (lugar_exacto or not h["municipio"]):
        return "segura"
    if s >= 0.25 and c >= 3:
        return "dudosa"
    return None


# ---------------------------------------------------------------- 7. armar hechos

def a_datetime(valor):
    for f in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M:%S"):
        try:
            return datetime.strptime(str(valor)[:19], f)
        except ValueError:
            pass
    try:
        return datetime.combine(date.fromisoformat(str(valor)[:10]), datetime.min.time())
    except ValueError:
        return None


def describir(h):
    """Descripción neutral con plantilla fija por tipo: sin calificativos."""
    t = TIPO[h["tipo"]]
    lugar = h["municipio"] or h["departamento"] or "Colombia"
    if h["municipio"] and h["departamento"] and h["municipio"] != h["departamento"]:
        lugar = f"{h['municipio']} ({h['departamento']})"
    cifra = ""
    if h["valor"] is not None and t["unidad"] not in ("eventos",):
        v = int(h["valor"]) if float(h["valor"]).is_integer() else h["valor"]
        pre = "al menos " if h["clase"] == "minimo" else "hasta " if h["clase"] == "rango" else ""
        cifra = f": {pre}{v} {h['unidad']}"
    estado = {"anunciado": " (anunciado)", "actualizado": " (cifra actualizada)"}.get(h["estado"], "")
    return f"{t['nombre']} en {lugar}{cifra}{estado}"


def calidad(h):
    tiene = [bool(h["tipo"]), h["valor"] is not None, bool(h["municipio"] or h["departamento"]), True]
    n = sum(tiene)
    return "completa" if n == 4 else "parcial" if n >= 3 else "básica"


def armar(noticias):
    """noticias: dicts con id, titulo, fuente, enlace, publicado, categoria, departamento, iso, ciudad, precision, tipo_contenido.
    Devuelve (hechos, descartes) donde cada hecho trae sus noticias y su historial de cifras."""
    abiertos, cerrados, descartes = {}, [], {}
    lista = sorted((n for n in noticias if n.get("ts")), key=lambda n: n["ts"])
    for n in lista:
        if n.get("tipo_contenido") in ("entretenimiento", "publicidad"):
            continue
        if n["categoria"] not in FOCOS:
            continue
        hallados, motivo = detectar(n["titulo"], n["categoria"])
        if not hallados:
            descartes[motivo] = descartes.get(motivo, 0) + 1
            continue
        tn = normalizar(n["titulo"])
        for t, valor, clase, frag, estado in hallados:
            muni = n["ciudad"] if n.get("precision") in ("Municipio", "Ciudad") and n.get("ciudad") not in (None, "", "Sin ciudad", "Sin dato") else ""
            depto = n["departamento"] if n.get("iso", "").startswith("CO-") and n.get("departamento") not in ("Sin departamento", "Sin dato") else ""
            lugar = {raiz(w) for w in re.findall(r"[a-z0-9ñ]{4,}", cat.norm(f"{muni} {depto} {n.get('ciudad', '')}"))}
            cand = dict(n, tn=tn, seguimiento=bool(RX_SEGUIMIENTO.search(tn)), palabras=palabras(tn) - lugar, valor=valor, clase=clase, frag=frag, estado=estado, municipio=muni, departamento=depto)
            clave = (t["id"], n.get("iso") or "nacional")
            mejor, union = None, None
            for h in abiertos.get(clave, []):
                u = decidir_union(h, cand)
                if u == "segura":
                    mejor, union = h, u
                    break
                if u == "dudosa" and mejor is None:
                    mejor, union = h, u
            if mejor is None and cand.get("seguimiento"):
                descartes["seguimiento sin hecho previo"] = descartes.get("seguimiento sin hecho previo", 0) + 1
                continue
            if mejor is None:
                h = dict(tipo=t["id"], foco=t["foco"], efecto=t["efecto"], unidad=t["unidad"], estado=estado,
                         municipio=muni, departamento=depto, iso=n.get("iso", ""), ts=n["ts"], ts_ultimo=n["ts"],
                         palabras=set(cand["palabras"]), valores=[], valor=None, clase=None, fragmento="",
                         noticias=[], historial=[], union="segura", versiones=False, primera=n, textos="")
                abiertos.setdefault(clave, []).append(h)
                cerrados.append(h)
                mejor = h
            elif union == "dudosa":
                mejor["union"] = "dudosa"
            h = mejor
            h["noticias"].append(dict(id=n["id"], fuente=n["fuente"], enlace=n["enlace"], publicado=n["ts"].strftime("%Y-%m-%d %H:%M"),
                                      titulo=n["titulo"], valor=valor, fragmento=frag or ""))
            h["palabras"] |= cand["palabras"]
            h["textos"] += " " + tn
            h["ts_ultimo"] = max(h["ts_ultimo"], n["ts"])
            if not h["municipio"] and muni:
                h["municipio"] = muni
            # Heridos y muertos no se suman ni se comparan: la cifra del hecho queda en la unidad de la primera que llegó.
            u = "heridos" if valor is not None and frag and re.search(HERIDOS, frag) else t["unidad"]
            if valor is not None and h["valor"] is None:
                h["unidad"] = u
            if valor is not None and u != h["unidad"]:
                valor = None
            if valor is not None:
                h["valores"].append(valor)
                if h["valor"] is None:
                    h["valor"], h["clase"], h["fragmento"] = valor, clase, frag
                elif valor != h["valor"]:
                    # Una cifra posterior distinta: si es mayor o el titular dice que se actualiza, reemplaza la anterior
                    # y la deja en el historial; si llega casi al tiempo de otro medio, son versiones divergentes.
                    misma_hora = abs((n["ts"] - h["ts"]).total_seconds()) < 2 * 3600
                    if estado == "actualizado" or valor > h["valor"]:
                        h["historial"].append(dict(fecha=n["ts"].strftime("%Y-%m-%d %H:%M"), antes=h["valor"], despues=valor,
                                                   medio=n["fuente"], motivo="cifra actualizada" if estado == "actualizado" else "cifra mayor reportada después"))
                        h["valor"], h["clase"], h["fragmento"] = valor, clase, frag
                    if misma_hora:
                        h["versiones"] = True
            if estado == "actualizado":
                h["estado"] = "actualizado"
            elif h["estado"] == "anunciado" and estado == "ocurrido":
                h["estado"] = "ocurrido"
    hechos = []
    for h in cerrados:
        medios = sorted({x["fuente"] for x in h["noticias"]})
        primera = h["primera"]
        hid = hashlib.sha1(f"{h['tipo']}|{primera['id']}".encode()).hexdigest()[:16]
        h.update(id=hid, medios=medios, n_medios=len(medios), n_noticias=len(h["noticias"]),
                 corroboracion="un solo medio" if len(medios) == 1 else ("versiones divergentes" if h["versiones"] else "varios medios"),
                 fecha_suceso=h["ts"].strftime("%Y-%m-%d"), primera_publicacion=h["ts"].strftime("%Y-%m-%d %H:%M"),
                 ultima_publicacion=h["ts_ultimo"].strftime("%Y-%m-%d %H:%M"))
        h["descripcion"] = describir(h)
        h["calidad"] = calidad(h)
        h["nivel_efecto"] = nivel_efecto(h)
        hechos.append(h)
    return hechos, descartes


def nivel_efecto(h):
    """Nivel público de efecto, igual para lo favorable y lo desfavorable: 0 sin efecto, 1 a 3 según la magnitud."""
    if h["efecto"] == "sin efecto":
        return 0
    v = h["valor"] or 0
    u = h["unidad"]
    if u in ("víctimas", "personas"):
        return 3 if v >= 3 else 2 if v >= 1 else 1
    if u in ("hectáreas",):
        return 3 if v >= 100 else 2 if v >= 10 else 1
    if u in ("familias",):
        return 3 if v >= 50 else 2 if v >= 5 else 1
    return 1


# ---------------------------------------------------------------- base SQLite con historial

ESQUEMA = """
CREATE TABLE IF NOT EXISTS hechos (
  id TEXT PRIMARY KEY, tipo TEXT, foco TEXT, efecto TEXT, nivel_efecto INTEGER, estado TEXT, descripcion TEXT,
  valor REAL, clase TEXT, unidad TEXT, fragmento TEXT, departamento TEXT, iso TEXT, municipio TEXT,
  fecha_suceso TEXT, primera_publicacion TEXT, ultima_publicacion TEXT, captura TEXT, actualizado TEXT,
  n_medios INTEGER, n_noticias INTEGER, corroboracion TEXT, calidad TEXT, union_ TEXT, reglas TEXT);
CREATE TABLE IF NOT EXISTS evidencia (
  hecho TEXT, noticia TEXT, medio TEXT, enlace TEXT, publicado TEXT, valor REAL, fragmento TEXT,
  PRIMARY KEY (hecho, noticia));
CREATE TABLE IF NOT EXISTS historial (
  hecho TEXT, fecha TEXT, campo TEXT, antes TEXT, despues TEXT, medio TEXT, motivo TEXT);
CREATE TABLE IF NOT EXISTS corridas (fecha TEXT, reglas TEXT, hechos INTEGER, nuevos INTEGER, actualizados INTEGER, detalle TEXT);
"""


def guardar_sqlite(ruta, hechos, ahora=None):
    """Mezcla los hechos con la base existente. Nada se sobrescribe en silencio: cada cambio de cifra o estado
    queda en historial. Los hechos de más de 400 días se archivan fuera de la base diaria."""
    ahora = ahora or datetime.now(timezone.utc).replace(tzinfo=None).strftime("%Y-%m-%d %H:%M")
    con = sqlite3.connect(ruta)
    con.executescript(ESQUEMA)
    nuevos = act = 0
    for h in hechos:
        fila = con.execute("SELECT valor, estado, n_medios FROM hechos WHERE id=?", (h["id"],)).fetchone()
        datos = (h["id"], h["tipo"], h["foco"], h["efecto"], h["nivel_efecto"], h["estado"], h["descripcion"], h["valor"], h["clase"],
                 h["unidad"], (h["fragmento"] or "")[:120], h["departamento"], h["iso"], h["municipio"], h["fecha_suceso"],
                 h["primera_publicacion"], h["ultima_publicacion"], ahora, ahora, h["n_medios"], h["n_noticias"], h["corroboracion"],
                 h["calidad"], h["union"], VERSION_REGLAS)
        if fila is None:
            con.execute("INSERT INTO hechos VALUES (" + ",".join("?" * len(datos)) + ")", datos)
            nuevos += 1
        else:
            cambios = []
            if fila[0] != h["valor"]:
                cambios.append(("valor", fila[0], h["valor"]))
            if fila[1] != h["estado"]:
                cambios.append(("estado", fila[1], h["estado"]))
            if cambios:
                act += 1
                for campo, a, b in cambios:
                    con.execute("INSERT INTO historial VALUES (?,?,?,?,?,?,?)", (h["id"], ahora, campo, str(a), str(b), "", "nueva corrida"))
            con.execute("""UPDATE hechos SET efecto=?, nivel_efecto=?, estado=?, descripcion=?, valor=?, clase=?, fragmento=?,
                           municipio=?, ultima_publicacion=?, actualizado=?, n_medios=?, n_noticias=?, corroboracion=?, calidad=?, union_=?, reglas=?
                           WHERE id=?""",
                        (h["efecto"], h["nivel_efecto"], h["estado"], h["descripcion"], h["valor"], h["clase"], (h["fragmento"] or "")[:120],
                         h["municipio"], h["ultima_publicacion"], ahora if cambios else con.execute("SELECT actualizado FROM hechos WHERE id=?", (h["id"],)).fetchone()[0],
                         h["n_medios"], h["n_noticias"], h["corroboracion"], h["calidad"], h["union"], VERSION_REGLAS, h["id"]))
        for x in h["noticias"]:
            con.execute("INSERT OR IGNORE INTO evidencia VALUES (?,?,?,?,?,?,?)",
                        (h["id"], x["id"], x["fuente"], x["enlace"], x["publicado"], x["valor"], (x["fragmento"] or "")[:120]))
        for x in h["historial"]:
            ya = con.execute("SELECT 1 FROM historial WHERE hecho=? AND fecha=? AND campo='valor'", (h["id"], x["fecha"])).fetchone()
            if not ya:
                con.execute("INSERT INTO historial VALUES (?,?,?,?,?,?,?)", (h["id"], x["fecha"], "valor", str(x["antes"]), str(x["despues"]), x["medio"], x["motivo"]))
    # Un hecho de los últimos 20 días que las reglas ya no detectan no se borra: queda retirado, con su motivo.
    ventana = (datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=20)).strftime("%Y-%m-%d")
    vivos = {h["id"] for h in hechos}
    for (hid, est) in con.execute("SELECT id, estado FROM hechos WHERE fecha_suceso >= ? AND estado != 'retirado'", (ventana,)).fetchall():
        if hid not in vivos:
            con.execute("UPDATE hechos SET estado='retirado', actualizado=? WHERE id=?", (ahora, hid))
            con.execute("INSERT INTO historial VALUES (?,?,?,?,?,?,?)", (hid, ahora, "estado", est, "retirado", "", "las reglas " + VERSION_REGLAS + " ya no lo detectan"))
    limite = (datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=400)).strftime("%Y-%m-%d")
    con.execute("DELETE FROM evidencia WHERE hecho IN (SELECT id FROM hechos WHERE fecha_suceso < ?)", (limite,))
    con.execute("DELETE FROM hechos WHERE fecha_suceso < ?", (limite,))
    con.execute("INSERT INTO corridas VALUES (?,?,?,?,?,?)", (ahora, VERSION_REGLAS, len(hechos), nuevos, act, ""))
    con.commit()
    total = con.execute("SELECT COUNT(*) FROM hechos").fetchone()[0]
    con.close()
    return nuevos, act, total


# ---------------------------------------------------------------- hoja HECHOS para el tablero

COL_HECHOS = ["id", "tipo", "nombre", "foco", "efecto", "nivel_efecto", "estado", "descripcion", "valor", "clase", "unidad",
              "fragmento", "departamento", "iso", "municipio", "fecha_suceso", "primera_publicacion", "ultima_publicacion",
              "n_medios", "n_noticias", "corroboracion", "calidad", "union", "noticias", "historial"]


def filas_hoja(hechos):
    filas = []
    for h in sorted(hechos, key=lambda h: h["ultima_publicacion"], reverse=True):
        ev = [[x["fuente"], x["enlace"], x["publicado"], x["titulo"][:200], x["valor"]] for x in h["noticias"][:12]]
        filas.append([h["id"], h["tipo"], TIPO[h["tipo"]]["nombre"], h["foco"], h["efecto"], h["nivel_efecto"], h["estado"],
                      h["descripcion"], h["valor"] if h["valor"] is not None else "", h["clase"] or "", h["unidad"],
                      (h["fragmento"] or "")[:120], h["departamento"], h["iso"], h["municipio"], h["fecha_suceso"],
                      h["primera_publicacion"], h["ultima_publicacion"], h["n_medios"], h["n_noticias"], h["corroboracion"],
                      h["calidad"], h["union"], json.dumps(ev, ensure_ascii=False)[:45000], json.dumps(h["historial"], ensure_ascii=False)[:5000]])
    return filas



# ---------------------------------------------------------------- hoja CONTEO: hechos por día para los comparativos
# Sale de la base completa, no de la ventana de noticias del día: así el tablero compara hoy con ayer,
# con la semana, el mes y los meses anteriores sin perder los hechos viejos.
COL_CONTEO = ["dia", "tipo", "iso", "municipio", "hechos", "valor"]


def filas_conteo(ruta):
    con = sqlite3.connect(ruta)
    try:
        filas = con.execute(
            "select substr(coalesce(nullif(fecha_suceso, ''), primera_publicacion), 1, 10) as dia, tipo, coalesce(iso, ''), "
            "coalesce(municipio, ''), count(*), coalesce(sum(valor), 0) from hechos "
            "where estado not in ('retirado', 'anunciado') group by dia, tipo, iso, municipio order by dia").fetchall()
    finally:
        con.close()
    return [[d, t, i, m, n, round(v, 2)] for d, t, i, m, n, v in filas if d and len(d) == 10]


def escribir_conteo(libro, ruta):
    from gspread.utils import ValueInputOption
    filas = filas_conteo(ruta)
    try:
        hoja = libro.worksheet("CONTEO")
    except Exception:  # noqa: BLE001
        hoja = libro.add_worksheet(title="CONTEO", rows=max(1000, len(filas) + 100), cols=len(COL_CONTEO))
    salida = [COL_CONTEO] + [[("'" + str(c)) if isinstance(c, str) and c[:1] in "=+-@" else c for c in f] for f in filas]
    if hoja.row_count < len(salida) + 10:
        hoja.add_rows(len(salida) + 500 - hoja.row_count)
    hoja.update(values=salida, range_name="A1", value_input_option=ValueInputOption.raw)
    if hoja.row_count > len(salida):
        hoja.batch_clear([f"A{len(salida) + 1}:F{hoja.row_count}"])
    return len(filas)


def leer_noticias(libro):
    hoja = libro.worksheet("NOTICIAS")
    valores = hoja.get_all_values()
    cab = valores[0]
    pos = {c: i for i, c in enumerate(cab)}
    v = lambda f, c: f[pos[c]] if c in pos and pos[c] < len(f) else ""
    salida = []
    for f in valores[1:]:
        ts = a_datetime(v(f, "publicado"))
        salida.append(dict(id=v(f, "id").lstrip("'"), titulo=v(f, "titulo").lstrip("'"), fuente=v(f, "fuente").lstrip("'"),
                           enlace=v(f, "enlace").lstrip("'"), ts=ts, categoria=v(f, "categoria").lstrip("'"),
                           departamento=v(f, "departamento").lstrip("'"), iso=v(f, "depto_iso").lstrip("'"),
                           ciudad=v(f, "ciudad").lstrip("'"), precision=v(f, "precision_geo").lstrip("'"),
                           tipo_contenido=v(f, "tipo_contenido").lstrip("'")))
    return salida


def main():
    import noticias_etl as etl
    from gspread.utils import ValueInputOption
    libro = etl.conectar()
    noticias = leer_noticias(libro)
    hechos, descartes = armar(noticias)
    en_focos = sum(1 for n in noticias if n["categoria"] in FOCOS and n.get("tipo_contenido") not in ("entretenimiento", "publicidad"))
    con_hecho = len({x["id"] for h in hechos for x in h["noticias"]})
    print(f"Noticias de Seguridad y Ambiente: {en_focos} · con hecho detectado: {con_hecho} · hechos: {len(hechos)}")
    print("Descartes:", json.dumps(descartes, ensure_ascii=False))
    ruta = os.environ.get("HECHOS_DB", "hechos.sqlite")
    nuevos, act, total = guardar_sqlite(ruta, hechos)
    print(f"Base: {nuevos} hechos nuevos · {act} actualizados · {total} en la base")
    hoja = None
    try:
        hoja = libro.worksheet("HECHOS")
    except Exception:  # noqa: BLE001
        hoja = libro.add_worksheet(title="HECHOS", rows=2000, cols=len(COL_HECHOS))
    filas = filas_hoja(hechos)
    salida = [COL_HECHOS] + [[("'" + str(c)) if isinstance(c, str) and c[:1] in "=+-@" else c for c in f] for f in filas]
    if hoja.row_count < len(salida) + 10:
        hoja.add_rows(len(salida) + 500 - hoja.row_count)
    hoja.update(values=salida, range_name="A1", value_input_option=ValueInputOption.raw)
    if hoja.row_count > len(salida):
        hoja.batch_clear([f"A{len(salida) + 1}:Y{hoja.row_count}"])
    try:
        print(f"Conteo diario: {escribir_conteo(libro, ruta)} filas")
    except Exception as e:  # noqa: BLE001 - el conteo no debe tumbar la corrida
        print(f"Conteo diario no se pudo escribir: {e}")
    cobertura = round(con_hecho / en_focos * 100) if en_focos else 0
    etl.marcar_estado(libro, 6, "hechos", f"{len(hechos)} hechos · {cobertura} % de las noticias con hecho · reglas {VERSION_REGLAS}")


if __name__ == "__main__":
    sys.exit(main())
