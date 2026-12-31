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
import modelo

ZONA_TXT = "America/Bogota"
FOCOS = ("Seguridad y orden público", "Ambiente y clima")
VERSION_REGLAS = "2026-12-31.1"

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
    t = re.sub(r"[‘’“”«»\"]", "", t)                       # 'terrorista' -> terrorista
    t = re.sub(r"(?<=\d)[.,](?=\d{3}\b)", "", t)          # 1.200 -> 1200
    t = _RX_NUM_LETRAS.sub(lambda m: str(_NUM[m.group(1)]), t)
    return re.sub(r"\s+", " ", t).strip()


# ---------------------------------------------------------------- 2. tipos de hecho
# efecto: desfavorable, favorable o sin efecto. Solo se marca efecto con daño, beneficio o logro documentado.
# unidad: lo que mide la cifra del hecho. cifra: palabras que acompañan a la cifra para esa unidad.

def _r(*p):
    return re.compile(r"\b(?:" + "|".join(p) + r")")


VICTIMAS = r"(?:muert[oa]s|personas? muertas?|(?:persona |hombre |mujer )?fallecid[oa]s?|victimas|asesinad[oa]s|cuerpos|personas sin vida)"
HERIDOS = r"(?:herid[oa]s|lesionad[oa]s)"
TIPOS = [
    # ----- Seguridad y orden público
    dict(id="masacre", foco="Seguridad y orden público", nombre="Masacre", efecto="desfavorable", unidad="víctimas",
         si=_r(r"masacre", r"triple homicidio", r"(?:[3-9]|\d{2,}) (?:personas|hombres|cuerpos) (?:fueron )?(?:asesinad|incinerad)", r"cuerpos incinerados",
               r"asesin\w+ a (?:[3-9]|\d{2,}) (?:personas|hombres|jovenes|mujeres|indigenas|campesinos|hermanos)",
               r"(?:asesinato|homicidio) de varias personas",
               r"(?:[3-9]|\d{2,}) (?:muertos|asesinados|personas muertas)\b(?=.*\bataque armado\b)(?!.*(?:militar|soldad|policia|uniformad|dron|explosiv))",
               r"\bataque armado\b(?=.*\b(?:[3-9]|\d{2,}) (?:muertos|asesinados|personas muertas)\b)(?!.*(?:militar|soldad|policia|uniformad|dron|explosiv))",
               r"(?:hallan|hallaron|encuentran|encontraron) (?:muert[oa]s|sin vida) a (?:[3-9]|\d{2,}) \w+",
               r"(?:aumenta|asciende|sube) a (?:[3-9]|\d{2,}) (?:la cifra de |el numero de )?(?:victimas|muertos)(?: mortales)? (?:del|tras el|en el) ataque\b"),
         no=_r(r"masacre (?:de|en) (?:goles|la cancha)", r"alias \S+ masacre", r"\bkevin masacre", r"masacres? de el aro", r"bananeras",
               r"ola de masacres", r"fort hood", r"indagatoria",
               r"masacres\b", r"masacre de(?:l| el) aro", r"\bataques (?:sicariales|armados|a bala)", r"hechos (?:distintos|diferentes|aislados)", r"hamas", r"israel", r"7 de octubre", r"implicad\w+ en la masacre",
               r"libertad de .*masacre", r"\bjep\b", r"falsos positivos",
               r"en (?:diferentes|distint[oa]s|vari[oa]s) (?:\w+ )?(?:comunas|barrios|municipios|sectores|hechos)"),
         cifra=VICTIMAS + r"|(?:personas|jovenes|campesinos|indigenas|hermanos|menores)\b(?! (?:herid|lesionad|siguen herid))"),
    dict(id="feminicidio", foco="Seguridad y orden público", nombre="Feminicidio", efecto="desfavorable", unidad="víctimas",
         si=_r(r"feminicidi"), no=_r(r"tentativa", r"intento de", r"\bdia (?:distrital|nacional|internacional) contra", r"senalad\w+ del feminicidio"), cifra=VICTIMAS + r"|feminicidios"),
    dict(id="homicidio", foco="Seguridad y orden público", nombre="Homicidio", efecto="desfavorable", unidad="víctimas",
         si=_r(r"asesin(?:a\b|an|ado|ada|ados|adas|ato|o\b|aron)", r"homicidi", r"mat(?:an|aron|o) a", r"\bmataron\b", r"sicariato (?:en|deja|dejo)",
               r"termino con (?:un|una|\d+) muert", r"rina .*muert",
               r"(?:muert[oa]s?|muere|murio) (?:a bala|a tiros|baleado|apunalad)", r"muertos? a tiros",
               r"(?:deja|dejo|dejaron) (?:un|una|\d+) (?:muert|persona fallecid|personas? (?:muert|fallecid))",
               r"(?:muere|murio|fallecio) .*(?:tras ser balead|herid[oa] en (?:ataque|atentado)|atentado a bala|ataque sicarial)",
               r"(?:hallad[oa]|encontrad[oa]|hallan|encuentran|encontraron) sin vida .*(?:secuestr|herid|tiros|bala)", r"secuestr\w+ .*(?:hallad\w+|encontrad\w+) sin vida",
               r"sin vida (?:a|al) (?:\w+ ){0,3}(?:secuestrad|que (?:habia sido|permanecio))",
               r"(?:deja|dejo|dejaron) (?:un|una|\d+) (?:hombre|mujer|persona|joven|menor)e?s? muert", r"aparecier(?:on|o) muert", r"\b1 (?:hombre|mujer|persona|joven) muert[oa]\b",
               r"(?:hallan|encuentran|hallaron|encontraron) (?:\d+ )?(?:muertos|cadaveres)\b",
               r"(?:quitaron|quito|acab(?:o|aron)) (?:con )?la vida", r"acribill", r"\blinch", r"embolsad", r"calcinad", r"manos atadas", r"maniatad",
               r"(?:cuerpo|cadaver)\w* (?:\w+ ){0,4}con (?:disparos|heridas de arma|impactos de bala)",
               r"(?:muere|murio|fallecio|murieron) .*(?:balead|atentado sicarial|ataque con arma|ataque armado)",
               r"\d+ muert\w* (?:\w+ ){0,6}(?:dejan|dejaron) ataques? (?:sicariales|armados|a bala)",
               r"ataque sicarial .*(?:muri|fallec)", r"(?:murio|muere) por (?:1 )?disparo", r"\b2 (?:hombres|personas|mujeres|jovenes) muert"),
         no=_r(r"intento de homicidio", r"tentativa de homicidio", r"homicidio culposo", r"por poco", r"sobreviv", r"intent\w+ (?:de )?(?:asesinar|matar)",
               r"captur", r"judicializ", r"condena", r"aseguramiento", r"imputa", r"juicio", r"fiscalia acusa", r"cayo alias", r"cae alias",
               r"bombarde", r"operacion militar", r"abati", r"fuera de combate", r"accidente", r"choque", r"deslizamiento", r"avalancha",
               r"inundacion", r"sismo", r"terremoto", r"temporal", r"lluvias", r"rayo", r"incendio", r"derrumbe",
               r"naufrag", r"lancha", r"embarcacion", r"huaico", r"\balud", r"riada", r"pirotecn", r"polvora", r"volcamiento", r"sin frenos", r"\bmina de", r"disparo accidental",
               r"(?:menos|mas) homicidios", r"reduccion de homicidios", r"impunidad", r"operativo", r"\b(?:ruso|rusia|ucrania|kiev|gaza)\b", r"aluvion"), cifra=VICTIMAS + r"|homicidios"),
    dict(id="secuestro", foco="Seguridad y orden público", nombre="Secuestro", efecto="desfavorable", unidad="personas",
         si=_r(r"secuestr(?:an|ado|ada|ados|adas|o\b|aron)"), no=_r(r"falso secuestro", r"liberad", r"liberan", r"rescat", r"captur", r"condena", r"judicializ",
            r"muri", r"falleci", r"sobreviv", r"excongresista", r"sin vida", r"secuestradores", r"implicados", r"videos?", r"reunion",
            r"velaton", r"desmient", r"liberar", r"siguen secuestrad", r"pruebas de supervivencia", r"revela", r"recuper",
            r"simula", r"^los secuestrados$", r"tras (?:estar|quedar)", r"quedar libre", r"cautiverio", r"conto como"),
         cifra=r"(?:personas|secuestrad[oa]s|soldados|policias|militares|menores|ninos)"),
    dict(id="extorsion", foco="Seguridad y orden público", nombre="Extorsión", efecto="desfavorable", unidad="eventos",
         si=_r(r"extorsion(?!ista)", r"extorsionan", r"vacuna(?:s)? (?:a|en) comerciantes"), no=_r(r"captur", r"estafa", r"desarticul", r"\bcay", r"operativos? contra",
            r"amenazas a", r"engan", r"disminucion", r"reduc", r"disputan", r"ofensiva", r"evito", r"red de extorsion", r"entre la extorsion",
            r"se hacia pasar", r"para extorsionar"),
         cifra=r"(?:comerciantes|denuncias|casos)"),
    dict(id="hurto", foco="Seguridad y orden público", nombre="Hurto", efecto="desfavorable", unidad="eventos",
         si=_r(r"hurto", r"roban", r"robaron", r"asalt(?:an|o\b|aron|o a)", r"atrac(?:an|o\b|aron)", r"fleteo", r"\b1 robo\b", r"\brobo de (?:moto|carro|vehiculo|celular|bicicleta)", r"millonario robo", r"denuncia\w* (?:el )?robo", r"\brobo a (?:1 |un |una )?(?:periodista|turista|mujer|hombre|joven|comerciante|conductor|taxista|ciclista|estudiante)", r"robo (?:en|a) (?:1 |una )?(?:vivienda|casa|joyeria|tienda|local|almacen|banco)"),
         no=_r(r"captur", r"recuper", r"desarticul", r"hurto de energia", r"roban las miradas", r"prevenir", r"circular roja", r"frustr", r"preven"), cifra=r"(?:casos|hurtos|robos)"),
    dict(id="atentado", foco="Seguridad y orden público", nombre="Atentado", efecto="desfavorable", unidad="víctimas",
         si=_r(r"atentado", r"explosivo", r"carro bomba", r"moto ?bomba", r"motocicleta bomba", r"(?:lanz\w+|explot\w+|detono|detonaron|activaron|con) (?:1 |una )?granadas?\b", r"granadas? (?:de fragmentacion|contra)", r"dron(?:es)? (?:con |cargad\w+ (?:con|de) )?explosiv",
               r"ataques? con dron(?:es)?\b", r"hostigamiento", r"explot", r"explosion",
               r"ataque (?:sicarial|armado|a bala|a tiros|con arma)", r"atentado a bala", r"atacaron a (?:tiros|machetazos)", r"balead[oa]",
               r"ataques? terrorista", r"acto terrorista", r"atac\w+ (?:con [\w ]{0,25})?(?:la |a la |el )?(?:estacion|subestacion|cai)\b", r"(?:muere|murio|murieron|mueren) en (?:un |1 |el )?ataque\b",
               r"ataques? (?:\w+ ){0,4}(?:deja|dejo|dejaron) (?:\w+ )?(?:muert|herid|victimas)", r"ataques? (?:terrorista )?con drone?s?\b",
               r"ileso tras (?:el |1 )?(?:ataque|atentado)", r"blanco de (?:1 )?ataque", r"ataque contra (?:1 )?(?:hombre|mujer|joven)\b", r"\btiroteo", r"atac\w+ con drones?\b", r"atac\w+ a (?:disparos|tiros|bala)\b"),
         no=_r(r"frustr", r"desactiv", r"(?:es|fue|son|fueron) destruid", r"destruy\w* (?:\w+ ){0,2}(?:artefacto|explosivo|material|minas?|deposito)", r"destruccion controlada", r"neutraliz", r"hallan artefacto", r"encuentran artefacto", r"bombardeo", r"controlada",
               r"hallan", r"hallaron", r"hallazgo", r"escondite", r"incaut", r"\bubica\w*\b", r"arsenal",
               r"deposito", r"manipulacion de explosivos", r"artefacto (?:\w+ ){0,2}encontrad", r"el arma que", r"(?:explosion|explosiones) en (?:1 |una )?(?:mina|fabrica)",
               r"hostigamiento que", r"ataque ruso", r"\bdetono", r"destruccion de explosivos", r"por (?:1|un) explosivo", r"sin ley contra", r"asi se vive", r"tiroteo con (?:la )?policia", r"informatico", r"microsoft", r"servidores", r"polvoreria", r"pirotecn", r"fabrica"),
         cifra=VICTIMAS + "|" + HERIDOS),
    dict(id="ataque_fuerza_publica", foco="Seguridad y orden público", nombre="Ataque a la fuerza pública",
         efecto="desfavorable", unidad="víctimas",
         si=_r(r"(?:atacan|ataque|emboscada|asesinan|asesinado|matan|hieren) (?:a |contra )?(?:una? |\d+ )?(?:patrulla|policias?|soldados?|militares?|estacion de policia|batallon|uniformados?)",
               r"(?:\d+ |dos |tres |cuatro |cinco |un |una )?(?:policias?|soldados?|militar(?:es)?|uniformados?|patrullero|subintendente)(?: de la policia)? (?:\w+ ){0,2}(?:fue |fueron |resultaron |quedan |quedaron )?(?:asesinad|herid|muert|perdio la vida)",
               r"(?:asesin\w+|mato|matan|muere) (?:a )?(?:un |una |otro |\d+ )?(?:patrullero|policia|soldado|militar|uniformado|subintendente|agente|cabo|sargento|teniente|suboficial)\b",
               r"herid\w* a (?:\d+ )?(?:militares|soldados|policias|uniformados)", r"contra (?:el )?batallon",
               r"francotirador", r"emboscada", r"(?:atac\w+|drones?|explosivos?)\b.{0,40}\ba (?:la )?fuerza publica\b", r"(?:uniformados?|policias?|soldados?|militar(?:es)?) herid",
               r"^(?:patrullero|policia|soldado|subintendente|sargento|cabo|teniente|intendente|agente)\b.{0,60}\b(?:fue|fueron) (?:\w+ ){0,2}asesinad",
               r"(?:ataque|atentado|explosivos?) (?:\w+ ){0,3}(?:contra|a) (?:1 |una |la )?patrulla", r"(?:muere|murio|fallecio) (?:el |un )?(?:soldado|policia|patrullero|militar|uniformado|subintendente)\b", r"(?:asesin\w+|mato|matan) (?:a )?(?:un |una |otro |\d+ )?agentes? (?:policial|de policia|municipal)", r"contra (?:la )?(?:fuerza publica|policia\b|militares|el ejercito|uniformados)", r"ataque contra militares",
               r"(?:mueren|murieron|muere|murio) (?:\d+ )?(?:militares|soldados|policias|uniformados|patrulleros)",
               r"(?:militares|soldados|policias|uniformados|patrulleros) (?:\w+ ){0,2}(?:murieron|mueren|fallecid|lesionad)", r"\bmilitar muerto",
               r"ataque (?:a|al) (?:1 )?cai\b", r"(?:asesinato|homicidio) de (?:\d+ )?(?:policias?|soldados?|militares?|patrulleros?|uniformados?)",
               r"(?:soldados|militares|policias|uniformados)\b.{0,25}\bherid", r"contra (?:1 |un |el )?(?:vehiculo|camioneta|canton|base|bases) (?:del ejercito|militar)", r"(?:canton|bases?) militar"),
         no=_r(r"(?:en|por) (?:1 |un )?incendio", r"accidente", r"\bchoque\b", r"se estrell"),
         cifra=r"(?:policias|soldados|militares|uniformados|muert[oa]s|herid[oa]s)"),
    dict(id="desaparicion", foco="Seguridad y orden público", nombre="Desaparición", efecto="desfavorable", unidad="personas",
         si=_r(r"desaparecid[oa]s?", r"desaparicion"), no=_r(r"encontrad", r"sin vida", r"estaf", r"arrastrad", r"arroyo", r"aparecio", r"hallad[oa] con vida", r"lluvias", r"inundac", r"avalancha", r"deslizamiento", r"creciente", r"naufrag", r"lancha", r"embarcacion", r"\bmina\b", r"huaico", r"\balud"),
         cifra=r"(?:personas|desaparecid[oa]s)"),
    dict(id="rescate", foco="Seguridad y orden público", nombre="Personas rescatadas o liberadas", efecto="favorable",
         unidad="personas", si=_r(r"rescat(?:an|ado|ada|ados|adas|aron|e de|o a)", r"liberad[oa]s?", r"liberan", r"liberaron",
                                   r"(?:permitio|logro|lograron) (?:\w+ ){0,3}liberar", r"recuper\w+ a (?:\w+ ){0,3}(?:secuestrad|ciudadanos|personas)",
                                   r"hallad[oa] con vida", r"encontrad[oa] con vida"),
         no=_r(r"animal", r"perr", r"gat[oa]s?\b", r"fauna", r"especie", r"tortuga", r"mineros? atrapad", r"ternero", r"manati", r"mono\b", r"rescatar", r"condecor", r"particip"),
         cifra=r"(?:personas|secuestrad[oa]s|menores|ninos|ninas|mujeres|soldados|policias|migrantes|victimas)"),
    dict(id="recuperacion", foco="Seguridad y orden público", nombre="Bienes robados recuperados", efecto="favorable",
         unidad="bienes", si=_r(r"recuper(?:an|aron|ado|ados|ada|adas)"), no=_r(r"economia", r"salud", r"paciente", r"cadaver", r"cuerpo"),
         cifra=r"(?:vehiculos|motos|celulares|carros|cabezas de ganado|bienes)"),
    dict(id="captura", foco="Seguridad y orden público", nombre="Captura", efecto="sin efecto", unidad="personas",
         si=_r(r"captur(?:an|ado|ada|ados|adas|aron|a de|a a|o a|a \w+ (?:a|al)\b)", r"captur(?:as|a) (?:tras|por|en flagrancia)", r"capturas? (?:de|en)\b",
               r"\d+ capturas", r"arrestad", r"arrestan", r"detenid[oa]s?", r"detienen", r"aprehend", r"recaptur",
               r"\bcay(?:o|eron) (?:alias|el presunto|la presunta|los presuntos|en|con|la banda)", r"\bcayo [«'\"]?\w", r"\bcaen (?:\w+ )?(?:presuntos|sospechosos|integrantes|alias)",
               r"\bcayo .* (?:capturad|requerid|banda)", r"terminaron? capturad",
               r"\bcayeron (?:\d+ )?(?:presuntos|sospechosos|delincuentes|ladrones)", r"la captura se", r"\blo buscaban", r"permit\w+ (?:capturar|ubicar|detener)", r"detuv(?:o|ieron)", r"retuv(?:o|ieron) a",
               r"\bcayeron \d+\b", r"hubo capturas", r"(?:dejo|deja|dejaron) \d+ capturas", r"volvio a caer", r"asi cayeron", r"captur\w+ en \w+ (?:a|al)\b"),
         no=_r(r"cayo (?:con )?(?:el|un) (?:dron|explosivo)", r"cayo el cargamento", r"exfiscal .* (?:defensa|juicio|abogado)",
               r"(?:los|las) capturad[oa]s (?:antes|despues)", r"recordad[oa] por la captura", r"llevo a la captura", r"reporta \d+ capturas",
            r"(?:los|las|\d+|quinto) capturad[oa]s? (?:por|en el|del?) (?:el |la )?(?:atentado|ataque)", r"extradit(?:an|aran|ara|ados?|adas?)", r"(?:su|la) extradicion de", r"particip\w+ en (?:la )?captura",
            r"(?:ofrec\w+|recompensa) .*captura", r"capturas (?:acumul|registran)", r"(?:se veia venir|sus procesos)", r"(?:efecto|traicion|tras|despues) (?:\w+ ){0,3}(?:de )?(?:la |su )captura", r"captura de su (?:padre|madre|hijo|hermano)",
            r"han sido capturad", r"capturad\w+ (?:\w+ ){0,4}este ano", r"(?:mas de|al menos) \d+ (?:\w+ ){0,3}(?:han sido )?capturad", r"tras la captura de", r"relacion con el atentado", r"habia sido capturad", r"accidente", r"aprehend\w* (?:en \w+ )?(?:\d+ )?(?:articulos|mercancia|productos|unidades|cajas)", r"tenian hasta \d+ capturas",
            r"la investigacion por la que", r"expedientes", r"recibio domiciliaria", r"reaccionaron", r"rompe en llanto", r"rompio en llanto", r"dado de alta", r"calculo politico", r"\beste ano\b", r"frustr\w* (?:\w+ ){0,2}atentados?"),
         cifra=r"(?:personas|capturad[oa]s|presuntos?|integrantes|detenid[oa]s|capturas|hombres|mujeres|ladrones|delincuentes|implicados|senalados|sospechosos|supuestos)"),
    dict(id="incautacion", foco="Seguridad y orden público", nombre="Incautación", efecto="sin efecto", unidad="kilos",
         si=_r(r"incaut", r"decomis", r"(?:hallan|ubican|encuentran|hallaron|hallazgo de|ubica) (?:\w+ ){0,3}depositos?", r"cargamento",
               r"laboratorio con", r"(?:caen|cayeron) (?:\d+ )?(?:toneladas|kilos|litros)", r"\d+(?:[.,]\d+)? toneladas de (?:droga|cocaina|marihuana|coca)",
               r"narcoencomienda", r"destru\w+ (?:en \w+ )?depositos?", r"aprehend\w* (?:en \w+ )?(?:\d+ )?(?:articulos|mercancia|productos)",
               r"(?:destru|desmantel)\w* (?:\w+ ){0,2}fabrica (?:clandestina )?de explosivos", r"\bubica\w* (?:1 |un )?laboratorio", r"\d+ kilos de explosivos",
               r"(?:halla|hallan|hallaron|encuentra|encuentran|encontraron) (?:\w+ ){0,5}(?:explosivos|fusiles|municion)", r"deposito de (?:explosivos|armas)",
               r"retir\w+ (?:\w+ ){0,3}\d+ (?:kilos|kilogramos|toneladas)",
               r"(?:ubica|ubico|ubican|ubicaron) \d+ (?:\w+ ){0,2}(?:explosivos|artefactos|minas)", r"\barsenal", r"destru\w+ (?:\w+ ){0,5}laboratorios?", r"(?:hallo|encontro|encontraron|ubico) (?:\w+ ){0,3}depositos?",
               r"(?:hall|encontr)\w* (?:\w+ ){0,3}kilos de", r"transportaba \d+ (?:granadas|armas|fusiles|explosivos)", r"desmantel\w* (?:\w+ ){0,4}(?:laboratorio|fabrica|deposito|cocina|cristalizadero)",
               r"(?:destru|inutiliz)\w* (?:\w+ ){0,2}maquinaria", r"destru\w* (?:[\d.]+ )?(?:galones|matas de coca)"),
         no=_r(r"escombros", r"residuos", r"frustr\w* (?:\w+ ){0,2}atentado", r"controlada"), cifra=r"(?:kilos|toneladas|kg|kilogramos|armas|fusiles|galones)"),
    dict(id="desarticulacion", foco="Seguridad y orden público", nombre="Banda desarticulada", efecto="sin efecto",
         unidad="eventos", no=_r(r"desmantel\w* (?:\w+ ){0,4}(?:laboratorio|fabrica|deposito|maquinaria|cocina|cristalizadero)"), si=_r(r"desarticul", r"desmantel", r"\bcay(?:o|eron|en) .{0,25}(?:banda|estructura) criminal"), cifra=r"(?:bandas|estructuras|redes)"),
    dict(id="medida_orden_publico", foco="Seguridad y orden público", nombre="Medida de orden público",
         efecto="sin efecto", unidad="eventos", si=_r(r"toque de queda", r"ley seca", r"consejo de seguridad",
                                                       r"militariz", r"pico y parrillero", r"prohib\w+ (?:el uso|la circulacion|el porte|el parrillero)")),
    # ----- Ambiente y clima
    dict(id="incendio_forestal", foco="Ambiente y clima", nombre="Incendio forestal", efecto="desfavorable",
         unidad="hectáreas", si=_r(r"incendio forestal", r"incendios forestales", r"incendio de cobertura vegetal",
                                    r"incendio en (?:el )?(?:cerro|paramo|bosque|reserva|parque)", r"conflagracion"),
         no=_r(r"vivienda", r"apartamento", r"fabrica", r"bodega", r"riesgo de incendios?", r"prevenir", r"reportarlos"), cifra=r"(?:hectareas|ha\b)"),
    dict(id="deforestacion", foco="Ambiente y clima", nombre="Deforestación", efecto="desfavorable", unidad="hectáreas",
         si=_r(r"deforest", r"tala ilegal"), no=_r(r"reduc", r"baja la", r"cae la", r"disminu"), cifra=r"(?:hectareas|ha\b)"),
    dict(id="inundacion", foco="Ambiente y clima", nombre="Inundación", efecto="desfavorable", unidad="familias",
         si=_r(r"inundacion", r"inundad[oa]s?", r"desbordamiento", r"se desbord", r"creciente subita", r"avenida torrencial",
               r"lluvias (?:\w+ ){0,5}dej\w+ \d+ (?:muertos|fallecidos|damnificados|desaparecidos)",
               r"\d+ (?:los )?(?:muertos|fallecidos) por (?:las )?(?:fuertes )?lluvias"),
         cifra=r"(?:familias|personas|damnificad[oa]s|viviendas|afectad[oa]s|municipios)"),
    dict(id="deslizamiento", foco="Ambiente y clima", nombre="Deslizamiento", efecto="desfavorable", unidad="familias",
         si=_r(r"deslizamiento", r"derrumbe", r"alud", r"remocion en masa", r"avalancha", r"aluvion"), no=_r(r"avalancha de (?:calzado|productos|importaciones|ofertas|quejas)", r"terremoto", r"sismo"),
         cifra=r"(?:familias|personas|damnificad[oa]s|viviendas|muert[oa]s|desaparecid[oa]s)"),
    dict(id="sismo", foco="Ambiente y clima", nombre="Sismo", efecto="sin efecto", unidad="magnitud",
         si=_r(r"sismo", r"temblor", r"terremoto"), no=_r(r"simulacro", r"damnificad", r"reconstru", r"\bmeses\b", r"despues del", r"tras el (?:terremoto|sismo)",
            r"aseguradora", r"subsidio", r"viviendas? (?:para|nuevas?|gratis|propias?|entregad|reconstruid)", r"ayudas", r"sobreviviente", r"demolic", r"aplazamiento", r"(?:por|del) (?:el )?terremoto",
            r"peligro inesperado", r"afectad", r"recursos", r"reparan?", r"perdio", r"cuando el (?:terremoto|sismo)", r"evocan?", r"invertir", r"tras (?:el )?terremoto", r"terremoto en el futbol", r"como 1 terremoto", r"como un terremoto", r"(?:sismos|terremotos) del ano", r"terremotos en"), cifra=r"(?:de magnitud|magnitud)"),
    dict(id="contaminacion", foco="Ambiente y clima", nombre="Contaminación", efecto="desfavorable", unidad="eventos",
         si=_r(r"contamin", r"derrame de (?:crudo|petroleo)", r"mortandad de peces", r"calidad del aire"),
         no=_r(r"reduc", r"mejora", r"auditiva", r"ruido", r"lio judicial")),
    dict(id="racionamiento", foco="Ambiente y clima", nombre="Racionamiento de agua", efecto="desfavorable",
         unidad="eventos", si=_r(r"racionamiento", r"sin agua", r"desabastecimiento de agua", r"cortes? de agua"),
         no=_r(r"levanta", r"fin del racionamiento", r"termina")),
    dict(id="reforestacion", foco="Ambiente y clima", nombre="Reforestación", efecto="favorable", unidad="hectáreas",
         si=_r(r"reforest", r"siembr(?:an|a de) (?:arboles|\d+ arboles)", r"restaur(?:an|acion) (?:de )?(?:bosque|ecosistema|hectareas)"),
         cifra=r"(?:hectareas|ha\b|arboles)"),
    dict(id="rescate_especies", foco="Ambiente y clima", nombre="Especies rescatadas", efecto="favorable", unidad="animales",
         si=_r(r"rescat\w* (?:\d+ )?(?:animales|especies|tortugas|aves|monos|perezosos|fauna|ejemplares)",
               r"rescat\w* (?:de |a )?(?:un |una )?(?:\w+ )?(?:mono|ternero|manati|perezoso|tortuga|oso|jaguar|venado|zarigueya)",
               r"liberad\w* (?:\d+ )?(?:tortugas|aves|ejemplares|animales)", r"liber\w* (?:\d+ )?(?:cocodrilos|tortugas|aves|ejemplares|animales|babillas|monos|caimanes)",
               r"(?:cocodrilos|tortugas|aves|ejemplares|caimanes|animales) (?:\w+ ){0,4}regresan a (?:la libertad|su habitat)",
               r"rescat\w* (?:1 |un |una )?(?:\w+ )?(?:caracara|ave|aguila|halcon|buho|lechuza|serpiente|boa|iguana|zorro|babilla|ardilla)"),
         cifra=r"(?:animales|especies|tortugas|aves|ejemplares|monos|perezosos)"),
    dict(id="alerta_ambiental", foco="Ambiente y clima", nombre="Alerta o calamidad", efecto="sin efecto", unidad="eventos",
         si=_r(r"alerta (?:roja|naranja|amarilla)", r"ideam", r"fenomeno de (?:el )?nino", r"fenomeno de (?:la )?nina",
               r"calamidad publica", r"declaran? (?:la )?emergencia", r"\bola de calor", r"sequia", r"alertan? por (?:incendios|lluvias|sequia|calor)",
               r"emergencia por lluvias", r"temporal", r"desabastecimiento", r"ahorrar agua", r"lluvias (?:torrenciales|de alta intensidad)",
               r"alerta (?:amarilla|naranja|roja) por", r"vendaval", r"temperaturas? (?:historicas|record)", r"records? de temperatura",
               r"alerta (?:en|por) .*(?:disminucion|bajo nivel|nivel) del rio", r"en alerta por (?:incendios|lluvias|sequia|calor)", r"activa alertas", r"lluvias? de (?:alta|fuerte) intensidad", r"descargas electricas",
               r"alert\w+ por (?:mareas|oleaje|lluvias|aguaceros)", r"mareas de hasta", r"advierte desaparicion de glaciares", r"tormenta invernal", r"altas temperaturas", r"declar\w+ (?:la )?emergencia",
               r"glaciares (?:\w+ ){0,2}desaparecer", r"(?:\d+ )?(?:nuevos )?records? de temperatura", r"preocupacion por el calor", r"en riesgo de incendio"),
         no=_r(r"pronostico", r"regresa la lluvia", r"deficit de lluvias", r"\bclima (?:en|para|del)", r"\bgas\b", r"(?<!descargas )electric", r"termica\b", r"carros", r"dengue", r"fauna", r"cosechas", r"termino la", r"se acabo", r"prevenir", r"permisos", r"apagar", r"alumbrados", r"se cierra", r"puesto \d+", r"dio agua", r"afrontar")),
]
TIPO = {t["id"]: t for t in TIPOS}
# Orden de prioridad cuando un titular activa varios tipos del mismo foco: lo más específico primero.
PRIORIDAD = ["masacre", "feminicidio", "ataque_fuerza_publica"] + [t["id"] for t in TIPOS
                                                                    if t["id"] not in ("masacre", "feminicidio", "ataque_fuerza_publica")]

# ---------------------------------------------------------------- 3. casos difíciles

RX_NEGACION = _r(r"no (?:hubo|se reportaron|deja|dejo|hay) (?:muertos|victimas|heridos|lesionados)", r"sin (?:muertos|victimas|heridos|lesionados)",
                 r"falsa alarma", r"desmient", r"no fue un", r"descart\w+ (?:que|el|la)")
RX_HIPOTESIS = _r(r"podria", r"podrian", r"amenaz\w+ con", r"posible", r"posibles", r"riesgo de", r"alerta por posible",
                  r"se prepara", r"preparan", r"prevencion", r"previenen", r"simulacro", r"\?$", r"para evitar")
RX_VIEJO = _r(r"hace \d+ anos", r"aniversario", r"se cumplen \d+ anos", r"\d+ anos despues", r"recuerd\w+ (?:la|el)",
              r"memoria de", r"conmemor")
RX_METAFORA = _r(r"goleada", r"gol(?:es)?\b", r"partido (?:entre|contra|de futbol)", r"partidazo", r"liga betplay", r"seleccion colombia", r"millonarios", r"atletico nacional",
                 r"america de cali", r"junior\b", r"atletico", r"taquilla", r"pelicula", r"serie\b", r"novela", r"concierto(?! para delinquir)", r"cancion")
# Seguimiento: recompensas, perfiles, investigaciones y reacciones. Se unen a un hecho que ya existe, pero no crean uno nuevo.
RX_SEGUIMIENTO = _r(r"recompensa", r"ofrecen \$?\d+", r"quien (?:es|era)", r"perfil de", r"responsables de", r"investigan", r"investigacion por",
                    r"rechaz\w+ (?:el|la|los)", r"condena\w* (?:el|la) (?:ataque|atentado|asesinato|masacre)", r"homenaje", r"sepelio", r"velorio",
                    r"marcha por", r"plantonn?", r"lo que se sabe")
# «Nuevo atentado», «otro ataque»: el titular avisa que es un hecho distinto aunque sea en el mismo lugar.
RX_NUEVO = _r(r"\bnuev[oa]s? (?:atentado|ataque|masacre|homicidio|secuestro|sismo|temblor|explosion)", r"\botr[oa]s? (?:atentado|ataque|masacre|explosion)",
              r"segund[oa] (?:atentado|ataque|explosion)")
RX_ACTUALIZA = _r(r"(?:sube|aumenta|asciende|ascienden|suben|aumentan|ya son|van|llega|llegan) a \d+", r"cifra de")
RX_ANUNCIO = _r(r"anuncia", r"anuncian", r"anuncio (?:la |el |un |una )?(?:militariz|medida|plan|despliegue|nuev)", r"promete", r"prometen", r"proyecta", r"planea", r"buscara")


# Cifras de varios hechos juntos, balances y tendencias: no son un hecho nuevo.
RX_AGREGADO = _r(r"ola de (?:atentados|ataques)", r"atentados como", r"hecho con ia", r"homicidios y masacres", r"entre ataques", r"masacres? y ataques", r"\bvan \d+", r"\d+ (?:atentados|ataques|homicidios|masacres|incidentes|hechos de violencia) (?:en|durante|desde|y)\b",
                 r"homicidios? (?:bajan|bajaron|caen|cayeron|aumentan|bajaron)", r"(?:reduccion|disminucion|reducir|reduce|aumento) (?:de|del|en) (?:\d+|los)",
                 r"balance", r"esclarecid", r"registra \d+(?! (?:nuevos )?records?)", r"en \d+ meses", r"\d+ (?:dias|meses) sin", r"en lo que va", r"en 20[2-4]\d\b",
                 r"ola de violencia", r"(?:primeros|ultimos) \d+ dias",
                 r"\d+ (?:\w+ ){0,3}(?:muertos|homicidios|heridos|quemados|lesionados|casos|rinas)\b.{0,60}durante (?:el )?(?:puente|la noche de velitas|el dia de las velitas)",
                 r"(?:puente|noche de velitas|dia de las velitas) (?:\w+ ){0,3}(?:deja|dejo|dejaron|cierra|cerro) \d+",
                 r"\d+ capturas y (?!\d+ (?:toneladas|kilos|bienes))(?!el decomiso)", r"riesgo extremo", r"durante el fin de semana", r"dejo el fin de semana", r"bajo el homicidio", r"cifras", r"se han registrado", r"en \d+ (?:dias|semanas)\b",
                 r"reduccion de homicidios", r"(?:menos|mas) homicidios", r"al alza", r"se redujeron", r"escalada de",
                 r"no paran", r"nuevos ataques .*mantienen", r"\d+ ?%", r"suman casi", r"oleada de", r"crisis humanitaria tras")
# Decisiones judiciales sobre hechos pasados: a prisión, imputación, juicio.
RX_JUDICIAL = _r(r"a prision", r"a la carcel", r"tras las rejas", r"imputa", r"judicializ", r"aseguramiento", r"\bjuicio\b", r"indagatoria",
                 r"condenad[oa]", r"prision preventiva", r"en libertad a", r"envian a", r"enviados? a prision", r"extradi(?:t|cion)", r"a la carcel")
# Reacciones, análisis y perfiles que solo nombran el hecho, sin datos de víctimas.
RX_REACCION = _r(r"rechaz", r"condena\b", r"condeno", r"repudi", r"solidari", r"se pronunci", r"reaccion", r"pulla", r"cuestiona", r"silencio",
                 r"agradece", r"lamenta", r"amenaza a", r"mensaje", r"habl[oó]", r"conversaron", r"llamada", r"recompensa", r"perfil",
                 r"quien (?:es|era|esta)", r"quienes", r"detras", r"pistas", r"antidrones", r"desafio", r"rezago", r"evidencia", r"encrucijada",
                 r"preocupa", r"exige", r"pide", r"piden", r"insiste", r"advierte", r"ordena", r"ordeno", r"anuncia", r"autoriza", r"denuncian que",
                 r"retaliacion", r"identifican", r"familiar", r"estado de salud", r"esta vivo", r"revelan? nuevos detalles", r"nuevos detalles",
                 r"agitó", r"agito", r"genera", r"militarizacion", r"verifica", r"investigan? (?:si|origen)", r"objetivo militar", r"alertan? por amenazas", r"advertencia", r"reacciono")
# Seguimiento que no crea hecho aunque traiga cifras: intentos fallidos, perfiles, familiares, reacciones sobre el hecho.
RX_SEGUIMIENTO_FUERTE = _r(r"(?:intento|tentativa) de atentado", r"fallid\w* atentado", r"atentado fallido", r"fracaso de", r"quien es alias",
                           r"senalad[oa]s? (?:por|como responsables?)", r"familiar(?:es)? de", r"iban a atentar", r"planeaban atentar",
                           r"alerta por", r"nueva amenaza", r"responsables? del? (?:el )?(?:asesinato|homicidio|atentado|ataque)",
                           r"teme que", r"donde cayo", r"promete", r"responde", r"polemica", r"celebra\b", r"agradec", r"clamor",
                           r"habla sobre", r"sobre (?:el |la |los )?(?:atentado|ataque)", r"desenlace", r"debatiendose", r"habria sido(?! (?:asesinad|atacad|baleado|herid))",
                           r"(?:estuvieron|estaria|estarian|esta) detras", r"capturad[oa]s? (?:por|en el) (?:el |la )?(?:fallido )?(?:atentado|ataque)",
                           r"^(?:el|ella) era\b", r"quienes son", r"el dolor de", r"(?:padre|madre|esposa|esposo|hermana|hermano|hija|hijo) de (?:la |el )?(?:menor|joven|hombre|mujer|lideresa|lider) (?:\w+ )?(?:asesinad|muert)", r"las pistas", r"recompensa", r"ofrec\w+ \$?\d", r"respondio",
                           r"pon\w* en duda", r"instigar", r"detalles ineditos", r"videos? que (?:delatarian|demostrarian)", r"hipotesis",
                           r"investigan posible (?:disputa|relacion|movil)", r"^habla\b", r"van a pagar")
RX_DATOS = _r(r"\d+ (?:\w+ )?(?:muert|herid|personas|victimas|fallecid|asesinad|policias|soldados|militares|uniformados|patrulleros)", VICTIMAS, HERIDOS, r"murio", r"murieron", r"muere", r"fallecio", r"herid", r"muert")
CRIMENES = ("masacre", "feminicidio", "homicidio", "secuestro", "extorsion", "hurto", "atentado", "ataque_fuerza_publica", "desaparicion")
RX_TERROR = _r(r"terroris")
RX_SEDE = _r(r"(?:moto|carro|motocicleta) ?bomba", r"estacion(?! de servicio)", r"subestacion", r"\bcai\b", r"sede", r"alcaldia", r"comando de (?:policia|atencion)")
RX_INTENTO = _r(r"(?:intento|tentativa) de atentado", r"fallid\w* atentado", r"atentado fallido")
RX_HUBO_MUERTOS = _r(r"muri", r"muert", r"fallec", r"sin vida", r"le arrebato la vida")
RX_TRAS = _r(r"tras (?:el |la |los |las )?(?:reciente |recientes )?(?:atentado|ataque|asesinato|masacre|homicidios?)\b")
RX_MUERTE_ARMA = _r(r"victima mortal", r"arma blanca .*perdio la vida", r"\b2 muertos\b.*\b(?:sicarial|a bala|tiros|disparos)", r"(?:sicarial|a bala|tiros|disparos).*\b2 muertos\b", r"(?:muere|murio|fallecio)\b.*\b(?:a bala|sicarial|disparos|tiros|arma de fuego|balead)", r"(?:a bala|sicarial|disparos|tiros|arma de fuego|balead).*\b(?:muere|murio|fallecio|sin vida)\b")
RX_REMATE = re.compile(r"\s*¿?(?:que (?:paso|se sabe|sabemos|dijo)|quien (?:era|es)|como (?:ocurrio|paso|fue))\?$")


def frase_del_hecho(tn, tipo):
    """La parte del titular donde está el hecho: se corta en «:», «;», « | » y « - », y se quita el remate en pregunta."""
    tn = RX_REMATE.sub("", tn)
    if re.match(r"¿?(?:que se sabe|que paso|como fue|como ocurrio|lo que se sabe)\b", tn) and RX_DATOS.search(tn):
        tn = tn.rstrip("?")
    m = tipo["si"].search(tn)
    if not m:
        return tn
    ini = 0
    for c in re.finditer(r":\s|;\s|\s\|\s|\s-\s", tn):
        if c.start() < m.start():
            ini = c.end()
        else:
            return tn[ini:c.start()]
    return tn[ini:]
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
        m = re.search(r"magnitud (?:\w+ )?(?:de )?(\d+(?:[.,]\d+)?)", tn) or re.search(r"\bde (\d[.,]\d)\b", tn)
        if m and float(m.group(1).replace(",", ".")) < 10:
            return float(m.group(1).replace(",", ".")), "exacto", m.group(0)
        return None, None, None
    if tipo["id"] == "atentado" and re.search(r"\d+ (?:\w+ ){0,2}" + VICTIMAS, tn):
        rx_u = VICTIMAS
    patrones = [
        (r"entre (\d+) y (\d+) (?:\w+ ){0,2}" + "(?:" + rx_u + ")", "rango"),
        (r"(?:mas de|al menos|por lo menos|cerca de|unas?|unos) (\d+) (?:\w+ ){0,2}" + "(?:" + rx_u + ")", "minimo"),
        (r"(\d+) (?:\w+ ){0,2}" + "(?:" + rx_u + ")", "exacto"),
        (r"(?:" + rx_u + r") (?:\w+ ){0,1}(?:sube|suben|asciende|ascienden|aumenta|llega|llegan) a (\d+)", "exacto"),
        (r"(?:sube|suben|asciende|ascienden|aumenta|aumentan|llega|llegan|ya son|van) (?:a )?(\d+) (?:la cifra de )?(?:" + rx_u + ")", "exacto"),
    ]
    # «Asesinan a cuatro jóvenes»: el titular en voz activa pone la cifra después del verbo.
    # «Capturan a seis», «captura a siete»: igual para capturas.
    if tipo["id"] == "captura":
        patrones.insert(0, (r"\bcaptur(?:an|aron|a|o) a (\d+)\b", "exacto"))
    # En atentados, la cifra principal son los muertos; los heridos solo si no hay muertos.
    if tipo["id"] in ("masacre", "homicidio", "atentado"):
        patrones.append((r"murieron (\d+) (?:personas|hombres|mujeres|jovenes)", "exacto"))
    if tipo["id"] in ("masacre", "homicidio"):
        patrones.append((r"\b(?:asesin(?:an?|aron|o)|mat(?:an?|aron|o)|acribill(?:an?|aron|o)|masacr(?:an|aron))(?: a (?:bala|tiros|cuchillo|machete))? a "
                         r"(?:otr[oa]s |los |las )?(\d+) (?!cuadras|metros|kilometros|minutos|horas|dias|semanas|meses|a[nñ]os|manos|calles|pasos|disparos|tiros|balazos)[a-zñ]{4,}", "exacto"))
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

def detectar_reglas(titulo, categoria):
    """Solo las reglas de texto. Lo que dice un titular: [(tipo, valor, clase, fragmento, estado)] o [] si no reporta ningún hecho medible.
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
    # Rescate y captura en el mismo titular: manda el que el titular dice primero.
    for otro_id in ("rescate", "recuperacion"):
        if "captura" in tipos and otro_id in tipos:
            prim = "captura" if TIPO["captura"]["si"].search(tn).start() < TIPO[otro_id]["si"].search(tn).start() else otro_id
            hallados = [TIPO[prim]] + [t for t in hallados if t["id"] != prim]
            tipos = [t["id"] for t in hallados]
    # «A prisión el quinto capturado»: si la decisión judicial va antes que la captura, es una decisión judicial.
    jud = RX_JUDICIAL.search(tn)
    if tipos[0] == "captura" and jud and jud.start() < TIPO["captura"]["si"].search(tn).start() and "legaliz" not in tn:
        return [], "decisión judicial"
    # Si el titular cuenta una captura, el hecho del titular es la captura, no el delito que la motivó.
    if "captura" in tipos and tipos[0] in CRIMENES:
        captura, otro = TIPO["captura"], hallados[0]
        if otro["id"] != "incautacion" or captura["si"].search(tn).start() < otro["si"].search(tn).start():
            hallados = [captura] + [t for t in hallados if t["id"] != "captura"]
    elif tipos[0] in CRIMENES and RX_JUDICIAL.search(tn):
        return [], "decisión judicial"
    # «Cayó La X, banda criminal» o «Desmantelan estructura»: si la desarticulación va primero, manda sobre la captura.
    if "desarticulacion" in tipos and "captura" in tipos:
        if TIPO["desarticulacion"]["si"].search(tn).start() <= TIPO["captura"]["si"].search(tn).start():
            hallados = [TIPO["desarticulacion"]] + [t for t in hallados if t["id"] != "desarticulacion"]
            tipos = [t["id"] for t in hallados]
    # Una medida de orden público tomada tras un hecho es la noticia del titular, salvo que el hecho abra el titular
    # y la medida venga después de dos puntos: «Masacre en Padilla deja 13 muertos: convocan consejo de seguridad» es la masacre.
    if "medida_orden_publico" in tipos and hallados[0]["id"] != "medida_orden_publico":
        pm, ph = TIPO["medida_orden_publico"]["si"].search(tn).start(), hallados[0]["si"].search(tn).start()
        medida_manda = not (ph < pm and re.search(r"[:;]", tn[ph:pm]))
    else:
        medida_manda = "medida_orden_publico" in tipos
    if medida_manda:
        hallados = [TIPO["medida_orden_publico"]] + [t for t in hallados if t["id"] != "medida_orden_publico"]
    principal = hallados[0]
    fuerte = RX_SEGUIMIENTO_FUERTE.search(tn)
    seguimiento = principal["id"] in CRIMENES and bool(fuerte)
    # «Fallido atentado… una mujer murió»: si hubo muertos, el ataque es un hecho aunque no lograra su objetivo.
    if seguimiento and RX_INTENTO.search(tn) and not RX_SEGUIMIENTO_FUERTE.search(RX_INTENTO.sub(" ", tn)) and RX_HUBO_MUERTOS.search(tn):
        seguimiento = False
    if not seguimiento and principal["id"] in CRIMENES and RX_REACCION.search(tn) and not (RX_DATOS.search(tn) and not TIPO["captura"]["si"].search(tn)):
        return [], "reacción o seguimiento"
    # «Respalda a X tras el atentado», «reforzará la seguridad tras los recientes homicidios»: lo que pasó después, sin datos nuevos del hecho.
    if not seguimiento and principal["id"] in CRIMENES and RX_TRAS.search(tn) and not RX_DATOS.search(tn) and not re.search(r"ileso|sobreviv|sale|salio", tn):
        return [], "reacción o seguimiento"
    # Un ataque con explosivos o drones es un atentado aunque deje muertos; si es contra la fuerza pública, ese tipo manda.
    # Lo mismo si el titular lo llama atentado (no «atentado a bala» ni sicarial) o deja muchos heridos.
    atent = bool(re.search(r"\batentado\b(?! (?:a bala|sicarial))", tn) or RX_TERROR.search(tn))
    muchos_heridos = re.search(r"(\d+) (?:\w+ ){0,2}" + HERIDOS, tn)
    # Guía, regla 5: contra policías o militares es ataque a la fuerza pública; contra una estación, un CAI o una sede es atentado.
    if principal["id"] == "ataque_fuerza_publica" and "atentado" in tipos and RX_SEDE.search(tn) and RX_EXPLOSIVO.search(tn):
        hallados = [TIPO["atentado"]] + [t for t in hallados if t["id"] != "atentado"]
    elif principal["id"] == "atentado" and RX_MUERTE_ARMA.search(tn) and not RX_EXPLOSIVO.search(tn) and not muchos_heridos:
        # Guía, regla 5: un ataque con arma de fuego que deja un muerto es homicidio.
        hallados = [TIPO["homicidio"]] + [t for t in hallados if t["id"] != "homicidio"]
    elif principal["id"] == "homicidio" and (atent or (muchos_heridos and int(muchos_heridos.group(1)) >= 5)) and re.search(r"atentado|ataque", tn):
        hallados = [TIPO["atentado"]] + [t for t in hallados if t["id"] not in ("atentado",)]
    elif principal["id"] == "homicidio" and RX_EXPLOSIVO.search(tn) and "atentado" in tipos:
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
    # La duda se mira en la frase del hecho, no en un remate como «¿qué pasó?» ni en «investigan posible hurto» tras los dos puntos.
    # Una alerta ambiental habla de riesgo por naturaleza: la duda no la vuelve anuncio.
    # En ambiente, «deja 60 hectáreas… y amenaza con extenderse» o «sacudió Japón… posibles réplicas» ya ocurrió.
    ya_ocurrio = principal["foco"] == "Ambiente y clima" and re.search(r"\b(?:deja|dejo|consume|consumio|afecta|afecto|arrasa|sacudio|sacude)\b", tn)
    hip = principal["id"] != "alerta_ambiental" and not ya_ocurrio and bool(RX_HIPOTESIS.search(frase_del_hecho(tn, principal)))
    neg = bool(RX_NEGACION.search(tn))
    for t in elegidos:
        valor, clase, frag = sacar_cifra(tn, t)
        if neg and t["unidad"] in ("víctimas",):
            valor, clase, frag = None, None, None
        estado = "seguimiento" if seguimiento else "anunciado" if (hip or (RX_ANUNCIO.search(tn) and t["efecto"] != "desfavorable")) else (
            "actualizado" if RX_ACTUALIZA.search(tn) else "ocurrido")
        salida.append((t, valor, clase, frag, estado))
    return salida, None


def detectar(titulo, categoria):
    """Lo que dice un titular según las reglas y el clasificador de modelo.py, que puede descartar un hecho o añadir uno
    cuando ningún patrón encaja (ver modelo.py).
    Devuelve [(tipo, valor, clase, fragmento, estado)] y el motivo cuando no hay hecho."""
    salida, motivo = detectar_reglas(titulo, categoria)
    try:
        prob = modelo.probabilidades(normalizar(titulo), categoria)
    except OSError:
        return salida, motivo
    contados = [h for h in salida if h[4] not in ("anunciado", "seguimiento")]
    regla = contados[0][0]["id"] if contados else "ninguno"
    final = modelo.decidir(regla, prob, puede_agregar=not salida and motivo == "sin hecho")
    if final == regla:
        return salida, motivo
    if final == "ninguno":
        return [h for h in salida if h[4] in ("anunciado", "seguimiento")], "descartado por el modelo"
    tn = normalizar(titulo)
    valor, clase, frag = sacar_cifra(tn, TIPO[final])
    if RX_NEGACION.search(tn) and TIPO[final]["unidad"] in ("víctimas",):
        valor, clase, frag = None, None, None
    return [(TIPO[final], valor, clase, frag, "ocurrido")], None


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
        unidad = {"víctimas": "víctima", "heridos": "herido", "personas": "persona"}.get(h["unidad"], h["unidad"]) if v == 1 else h["unidad"]
        cifra = f": {pre}{v} {unidad}"
    estado = {"anunciado": " (anunciado)", "actualizado": " (cifra actualizada)"}.get(h["estado"], "")
    return f"{t['nombre']} en {lugar}{cifra}{estado}"


def calidad(h):
    tiene = [bool(h["tipo"]), h["valor"] is not None, bool(h["municipio"] or h["departamento"]), True]
    n = sum(tiene)
    return "completa" if n == 4 else "parcial" if n >= 3 else "básica"


# ---------------------------------------------------------------- 6b. un caso, una sola vez
# La primera pasada compara cada nota con los casos abiertos de su mismo tipo y departamento. Eso parte en varios
# un caso grande: unas notas dicen el municipio, otras solo el departamento y otras solo «Colombia», y un medio
# lo llama masacre y otro ataque armado. Esta segunda pasada ya conoce todas las notas y une esos pedazos.

MORTALES = ("masacre", "homicidio", "feminicidio", "atentado", "ataque_fuerza_publica")
ATAQUES = ("atentado", "ataque_fuerza_publica")
UNIFICABLES = CRIMENES + ("captura", "incautacion", "rescate")
# En estas ciudades hay varios homicidios el mismo día: el lugar y la fecha no bastan para unir.
CIUDADES_GRANDES = {"bogota", "medellin", "cali", "barranquilla", "cartagena", "cucuta", "bucaramanga", "soledad", "santa marta",
                    "pereira", "ibague", "villavicencio", "buenaventura", "palmira", "soacha", "monteria", "valledupar", "tulua",
                    "manizales", "pasto", "neiva", "armenia", "popayan", "sincelejo", "riohacha", "bello", "itagui", "quibdo", "tumaco"}
GENERICAS = {raiz(w) for w in """asesinato asesinar asesinaron asesinada homicidio homicidios sicario sicarios sicarial muerte muerto muertos
muerta murio mataron ataque armado bala balazos tiros disparos arma fuego victima victimas crimen policia autoridades investigan investiga
investigacion identifican identidad identidades hombre mujer joven jovenes menor personas persona atentado explosivos explosivo herido heridos
herida heridas deja dejaron dejo resulto resultaron masacre tragedia horror violencia noche madrugada tarde manana sabado domingo lunes martes
miercoles jueves viernes anos edad durante cerca dentro frente contra tras captura capturado capturados capturan capturaron cayo alias presunto
presunta presuntos implicado implicados incautan incautacion hurto robo roban robaron secuestro secuestrado secuestrados extorsion ofrecen
recompensa millones responsables informacion caso hechos nuevo nueva otra otro barrio sector zona rural vereda municipio departamento colombia
colombiano presidente gobierno seguridad revelan revela esto sabe video videos habria habrian fueron""".split()}
RX_MUERTE = _r(r"muert[oa]s?\b", r"asesin", r"fallecid", r"sin vida", r"\bmatan\b", r"\bmataron\b", r"acribillad")
RX_OCURRIO = _r(r"asesin(?:an|aron|ad)", r"\bmatan\b", r"\bmataron\b", r"muert[oa]s?\b", r"dej(?:a|o|aron) (?:un|una|\d+)", r"masacre en")
RX_AUN_NO = _r(r"podria", r"riesgo de", r"amenaz", r"prevencion", r"previenen", r"evitar", r"simulacro", r"por que", r"posibles? (?:atentado|ataque|masacre|homicidio)")
RX_EXTERIOR = _r(r"ee\.? ?uu", r"estados unidos", r"mexic", r"ecuador", r"guayaquil", r"quito\b", r"venezuel", r"caracas", r"peru\b", r"peruan", r"brasil", r"bolivi(?:a\b|an)",
                  r"chile", r"argentin", r"paraguay", r"cuba", r"haiti", r"espana", r"madrid\b", r"francia", r"alemania", r"india\b", r"pakistan", r"afganistan", r"iran\b",
                  r"irak", r"siria\b", r"israel", r"gaza", r"hamas", r"libano", r"yemen", r"ucrania", r"zelenski", r"rusia", r"nigeria", r"somalia", r"en el caribe", r"comando sur")
RX_LEJOS = _r(r"serbia", r"turquia", r"corea", r"japon", r"filipinas", r"indonesia", r"tailandia", r"myanmar", r"sudan", r"congo\b", r"egipto", r"marruecos", r"grecia", r"italia", r"portugal",
               r"polonia", r"hungria", r"rumania", r"bulgaria", r"austria", r"suiza", r"belgica", r"suecia", r"noruega", r"reino unido", r"londres", r"guatemala", r"honduras", r"nicaragua",
               r"costa rica", r"dominicana", r"uruguay", r"australia", r"canada\b", r"bangladesh", r"nepal", r"kenia", r"etiopia", r"kosovo", r"croacia", r"arabia", r"jordania")
# Balances que juntan varios casos en un titular, y muertes que no son un delito.
RX_BALANCE = _r(r"en (?:diferentes|distint[oa]s|vari[oa]s) (?:\w+ )?(?:comunas|barrios|hechos|municipios|puntos|sectores|zonas|lugares|localidades|casos|ataques)",
                r"hechos se (?:registraron|presentaron|dieron) en (?:\w+ ){1,3}y ", r"en (?:hechos|casos|ataques) (?:distintos|diferentes|aislados|separados)", r"en (?:distintos|diferentes) (?:hechos|casos|ataques|puntos|sectores|municipios|barrios)", r"dejan (?:\w+ )?(?:ataques|hechos|homicidios)", r"fin de semana (?:violento|sangriento|de terror)", r"mas que homicidios",
                r"(?:[3-9]|\d\d+) (?:\w+ ){0,4}(?:durante|en) (?:el|este|un) (?:fin de semana|puente)", r"tuberculosis", r"dengue", r"covid", r"influenza", r"suicidi")
RX_ACUMULADO = _r(r"ya son \d+", r"en lo corrido", r"en lo que va", r"este ano", r"en el ano", r"en \d+ (?:dias|meses|semanas)")
RX_BARRIO = re.compile(r"\bbarrio ((?:el |la |los |las )?[a-z0-9ñ]{4,}(?: [a-z0-9ñ]{4,})?)")


def tipo_por_victimas(t, tn, valor, frag):
    """Un ataque a bala con muertos es un homicidio, y con tres muertos o más es una masacre, lo llame como lo llame
    el titular. Los ataques con explosivos y los que van contra la fuerza pública conservan su tipo."""
    if t["id"] not in ("homicidio", "atentado") or RX_EXPLOSIVO.search(tn) or TIPO["ataque_fuerza_publica"]["si"].search(tn):
        return t
    if t["id"] == "atentado" and not (RX_MUERTE.search(tn) and not RX_NEGACION.search(tn)):
        return t
    if RX_ACUMULADO.search(tn):
        return TIPO["homicidio"]
    muertos = valor is not None and frag and not re.search(HERIDOS, frag)
    if muertos and 3 <= valor <= 30 and RX_MUERTE.search(tn):
        return TIPO["masacre"]
    return TIPO["homicidio"]


def _nombra(texto, lugar):
    return bool(lugar) and bool(re.search(r"\b" + re.escape(cat.norm(lugar)) + r"\b", texto))


def _nombra_caso(h, lugar):
    """Un caso nombra un lugar si lo dice al menos una de cada cinco notas: una mención suelta no lo mueve de sitio."""
    if not lugar or not _nombra(h["textos"], lugar):
        return False
    n = sum(1 for x in h["noticias"] if _nombra(normalizar(x["titulo"]), lugar))
    return n >= max(1, 0.2 * len(h["noticias"]))


def _relacion_lugar(a, b):
    """exacto: mismo municipio. depto: mismo departamento y al menos uno sin municipio. libre: uno no dice el lugar."""
    ma, mb = a["municipio"], b["municipio"]
    if ma and ma == mb and a["iso"] == b["iso"]:
        return "exacto"
    if _nombra_caso(b, ma) or _nombra_caso(a, mb):
        return "exacto"
    if ma and mb:
        return "otro"
    ca, cb = a["iso"].startswith("CO-"), b["iso"].startswith("CO-")
    if ca and cb:
        return "depto" if a["iso"] == b["iso"] or _nombra(b["textos"], a["departamento"]) else "otro"
    return "libre"


def _pesos(hechos):
    """Cuánto distingue cada palabra: las que salen en pocos titulares pesan más. Escala fija para que no dependa del tamaño."""
    from math import log
    n, df = 0, {}
    for h in hechos:
        for x in h["noticias"]:
            n += 1
            for w in palabras(normalizar(x["titulo"])):
                df[w] = df.get(w, 0) + 1
    total = max(n, 2000)
    return {w: log(total / c) for w, c in df.items()}


def _claves(h):
    lugar = {raiz(w) for w in re.findall(r"[a-z0-9ñ]{4,}", cat.norm(f"{h['municipio']} {h['departamento']}"))}
    return {w for w in palabras(h["textos"]) if not w.isdigit()} - GENERICAS - lugar


def _puntaje(a, b, pesos):
    """Mayor que cero si a y b son el mismo caso; cuanto más alto, más seguro. a es el que tiene más notas."""
    ta, tb = a["tipo"], b["tipo"]
    if ta != tb and not (ta in MORTALES and tb in MORTALES):
        return 0
    if a["estado"] == "anunciado" and b["estado"] != "anunciado":
        return 0
    ini = abs((a["ts"] - b["ts"]).total_seconds()) / 3600
    vacio = max(0, (b["ts"] - a["ts_ultimo"]).total_seconds(), (a["ts"] - b["ts_ultimo"]).total_seconds()) / 3600
    if vacio > 24 * 5 or ini > 24 * 7:
        return 0
    rel = _relacion_lugar(a, b)
    comunes = a["claves"] & b["claves"]
    peso = sum(pesos.get(w, 0) for w in comunes)
    if len(comunes) < 2:
        peso = min(peso, 7)
    va, vb = a["valor"], b["valor"]
    cifra = vb is not None and a["unidad"] == b["unidad"] and vb in a["valores"]
    cerca = va is not None and vb is not None and a["unidad"] == b["unidad"] and abs(va - vb) <= 2
    otro = ini > 48 and bool(RX_NUEVO.search(b["textos"]))
    base = 1 + peso + (10 if cifra else 0) + (10 if rel == "exacto" else 4 if rel == "depto" else 0)
    # Un atentado muy contado: la nota suelta que dice «ataque deja tres muertos» en ese municipio, sin nombrar los
    # drones ni los explosivos, habla del mismo caso y no de un homicidio o una masacre aparte.
    if (ta in ATAQUES and a["n_medios_"] >= 10 and tb in ("homicidio", "masacre") and rel == "exacto" and ini <= 72 and not otro
            and (cifra or cerca) and RX_EXPLOSIVO.search(a["textos"]) and re.search(r"\b(?:ataques?|atentados?)\b", b["textos"])
            and "masacre" not in b["textos"] and cat.norm(a["municipio"]) not in CIUDADES_GRANDES):
        return base
    if ta == "masacre" or tb == "masacre":
        m, x = (a, b) if ta == "masacre" else (b, a)
        if x["tipo"] in ATAQUES and rel == "exacto" and ini <= 48 and RX_EXPLOSIVO.search(x["textos"]) and RX_EXPLOSIVO.search(m["textos"]):
            return base        # el mismo ataque con drones o explosivos, que un medio llamó masacre
        # Una nota suelta que habla de una masacre no convierte en masacre una historia mucho más grande.
        if x["tipo"] != "masacre" and len(x["noticias"]) > 2 * len(m["noticias"]) and not (x["valor"] or 0) >= 3:
            return 0
        # Un homicidio o un ataque suelto solo entra en una masacre si trae su cifra o cuenta lo mismo.
        parecido = x["tipo"] == "masacre" or (x["valor"] or 0) >= 3 or peso >= 9
        if x["tipo"] in ATAQUES and RX_EXPLOSIVO.search(x["textos"]):
            parecido = peso >= 12
        if not parecido or otro:
            return 0
        distinta = ini > 48 and va is not None and vb is not None and not cerca and not cifra
        if rel == "exacto":
            return base if vacio <= 24 * 7 and not distinta else 0
        if rel == "depto":
            return base if vacio <= 72 and (cifra or (cerca and max(va, vb) >= 5) or peso >= 8 or (vb is None and tb == "masacre")
                                            or (vb is not None and vb < 3 and tb == "masacre")) else 0
        if rel == "libre":
            return base if vacio <= 120 and ((cifra and vb >= 3) or (cerca and max(va, vb) >= 10) or peso >= 10) else 0
        return base if ini <= 48 and cifra and vb >= 5 and comunes else 0
    if rel == "otro" or otro:
        return 0
    barrio = {x for x in RX_BARRIO.findall(a["textos"]) if x in b["textos"]} | {x for x in RX_BARRIO.findall(b["textos"]) if x in a["textos"]}
    if barrio and ini <= 48 and ta in MORTALES and tb in MORTALES:
        return base + 8
    if ta in ATAQUES and tb in ATAQUES:
        if (rel == "exacto" and ini <= 36) or (rel == "depto" and ini <= 24):
            return base
        # Una historia enorme sigue dando notas por días: basta con que compartan las palabras centrales de esa historia.
        if a["n_medios_"] >= 10 and ini <= 96 and len(a["nucleo"] & palabras(b["textos"])) >= 3 and not b["municipio"]:
            return base
        if a["n_medios_"] >= 10 and ini <= 96 and len(a["nucleo"] & palabras(b["textos"])) >= 3 and rel == "exacto":
            return base
    elif rel == "exacto" and ta in MORTALES and tb in MORTALES and ini <= 36:
        lugar = cat.norm(a["municipio"] or b["municipio"])
        genero = [{"f"} if re.search(r"\b(?:mujer|nina|feminicid\w+|asesinada)\b", h["textos"]) else {"m"} if re.search(r"\b(?:hombre|asesinado)\b", h["textos"]) else set() for h in (a, b)]
        choca = (genero[0] and genero[1] and not genero[0] & genero[1]) or (va is not None and vb is not None and va != vb)
        otro_barrio = RX_BARRIO.search(a["textos"]) and RX_BARRIO.search(b["textos"])
        if lugar not in CIUDADES_GRANDES and not choca and not otro_barrio:
            return base
    limite = {"exacto": 9, "depto": 10, "libre": 12}[rel]
    return base if ini <= 96 and len(comunes) >= 2 and peso >= limite else 0


def _alistar(h):
    h["claves"] = _claves(h)
    h["n_medios_"] = len({x["fuente"] for x in h["noticias"]})
    c = {}
    for x in h["noticias"]:
        for w in palabras(normalizar(x["titulo"])):
            c[w] = c.get(w, 0) + 1
    h["nucleo"] = {w for w, n in c.items() if n >= max(2, 0.3 * len(h["noticias"])) and not w.isdigit() and w not in {raiz("atentado"), raiz("ataque")}}


def _ubicar(h):
    """El lugar del caso es el que más notas dicen: primero el departamento y, dentro de él, el municipio."""
    deps, muns = {}, {}
    for x in h["noticias"]:
        m, d, iso = x["lugar"]
        if iso.startswith("CO-"):
            deps[(iso, d)] = deps.get((iso, d), 0) + (2 if m else 1)
            if m:
                muns[(iso, m)] = muns.get((iso, m), 0) + 1
    if deps:
        h["iso"], h["departamento"] = max(deps, key=deps.get)
        propios = {m: c for (iso, m), c in muns.items() if iso == h["iso"]}
        h["municipio"] = max(propios, key=propios.get) if propios else ""


def _cifra_caso(notas, unidad):
    """La cifra que se publica es la mayor que respaldan dos medios o más. Si solo la da uno, tiene que ser verosímil."""
    por = {}
    for x in notas:
        if x["valor"] is not None and x["unidad"] == unidad:
            por.setdefault(x["valor"], set()).add(x["fuente"])
    if not por:
        return None
    dan = len(set().union(*por.values()))
    firmes = [v for v, m in por.items() if len(m) >= max(2, 0.08 * dan) and (v <= 30 or len(m) >= 3)]
    if firmes:
        return max(firmes)
    sueltas = [v for v in por if v <= 20]
    return max(sueltas) if sueltas else None


def _cerrar_caso(a):
    """Junta las piezas de un caso y decide, con todas las notas a la vista, su tipo, su lugar y su cifra."""
    vistos, notas = set(), []
    for h in [a] + a["piezas"]:
        for x in h["noticias"]:
            if x["id"] not in vistos:
                vistos.add(x["id"])
                notas.append(x)
    a["noticias"] = sorted(notas, key=lambda x: x["publicado"])
    for b in a["piezas"]:
        a["textos"] += " " + b["textos"]
        a["versiones"] = a["versiones"] or b["versiones"]
        a["ts"], a["ts_ultimo"] = min(a["ts"], b["ts"]), max(a["ts_ultimo"], b["ts_ultimo"])
        if b["estado"] == "actualizado":
            a["estado"] = "actualizado"
    if a["piezas"]:
        _ubicar(a)
    if a["tipo"] not in MORTALES:
        return a
    votos = {}
    for x in a["noticias"]:
        votos[x["tipo"]] = votos.get(x["tipo"], 0) + 1
    muertos = _cifra_caso(a["noticias"], "víctimas")
    otros = {t: n for t, n in votos.items() if t != "masacre"}
    parte = votos.get("masacre", 0) / len(a["noticias"])
    if muertos is not None and muertos < 3:
        es = False
    elif muertos is not None:
        es = parte >= 0.25
    else:
        # Sin cifra de muertos solo vale si dos medios la llaman masacre y casi todas las notas coinciden.
        es = parte >= 0.6 and bool(a["municipio"]) and len({x["fuente"] for x in a["noticias"]}) >= 2
    tipo = "masacre" if es else max(otros, key=otros.get) if otros else "homicidio"
    if tipo != a["tipo"]:
        a.update(tipo=tipo, foco=TIPO[tipo]["foco"], efecto=TIPO[tipo]["efecto"])
    heridos = _cifra_caso(a["noticias"], "heridos")
    valor, unidad = (muertos, "víctimas") if muertos is not None else (heridos, "heridos") if heridos is not None and tipo in ATAQUES else (None, "víctimas")
    nota = next((x for x in a["noticias"] if x["valor"] == valor and x["unidad"] == unidad), None) if valor is not None else None
    a.update(valor=valor, unidad=unidad, clase=nota["clase"] if nota else None, fragmento=nota["fragmento"] if nota else "")
    a["historial"] = [c for c in a["historial"] if valor is not None and max(c["antes"], c["despues"]) <= valor]
    if a["estado"] == "actualizado" and valor is None:
        a["estado"] = "ocurrido"
    return a


def consolidar(hechos):
    """Une los pedazos de un mismo caso. Cada pedazo se compara con el caso tal como era al empezar, no con lo que se le
    ha ido sumando: así un caso grande no arrastra otros por parecerse a una nota que ya había recibido."""
    pesos = _pesos(hechos)
    vivos = [h for h in hechos if h["tipo"] in UNIFICABLES]
    resto = [h for h in hechos if h["tipo"] not in UNIFICABLES]
    for h in vivos:
        _alistar(h)
        h["piezas"] = []
    vivos.sort(key=lambda h: (-len(h["noticias"]), not h["municipio"], h["ts"]))
    casos = []
    for b in vivos:
        mejor, pm = None, 0
        for a in casos:
            p = _puntaje(a, b, pesos)
            if p > pm:
                mejor, pm = a, p
        if mejor is None:
            casos.append(b)
        else:
            mejor["piezas"].append(b)
            # Lo único que se hereda es la cifra de otra masacre: 9, 13 y 15 muertos son la misma según avanza el día.
            if mejor["tipo"] == b["tipo"] == "masacre" and mejor["unidad"] == b["unidad"]:
                mejor["valores"] += [v for v in b["valores"] if v <= 30]
    casos = [_cerrar_caso(h) for h in casos]
    # Repaso corto, solo entre masacres: ya se sabe el municipio de la historia grande y las notas sueltas que lo
    # nombran, o que dan su misma cifra, encuentran su lugar.
    grandes = [h for h in casos if h["tipo"] == "masacre" and len(h["noticias"]) >= 5]
    for h in grandes:
        _alistar(h)
        h["valores"] = [h["valor"]] if h["valor"] is not None else []
        h["piezas"] = []
    quedan = []
    for b in casos:
        ops = [a for a in grandes if a is not b and b["tipo"] == "masacre" and len(b["noticias"]) <= max(3, len(a["noticias"]) // 5)]
        punt = [(_puntaje(a, b, pesos), i) for i, a in enumerate(ops)]
        if punt and max(punt)[0] > 0:
            ops[max(punt)[1]]["piezas"].append(b)
        else:
            quedan.append(b)
    for h in grandes:
        if h["piezas"]:
            _cerrar_caso(h)
    return sorted(quedan + resto, key=lambda h: h["ts"])


def arranque(h):
    """Cuándo empezó de verdad la cobertura: una nota suelta, un día o más antes que todas las demás, no corre la fecha."""
    from datetime import datetime
    horas = sorted(datetime.strptime(x["publicado"][:16], "%Y-%m-%d %H:%M") for x in h["noticias"])
    if len(horas) < 4:
        return h["ts"]
    for i in range(max(1, len(horas) // 10), 0, -1):
        if (horas[i] - horas[i - 1]).total_seconds() >= 24 * 3600:
            return horas[i]
    return h["ts"]


def contable(h):
    """Un delito entra en los conteos solo si se sabe dónde pasó. Una masacre sin municipio necesita además su cifra."""
    if not (h["municipio"] or h["iso"].startswith("CO-")):
        return False
    if h["tipo"] == "masacre" and not h["municipio"]:
        return (h["valor"] or 0) >= 3
    return True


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
        if hallados[0][0]["id"] in CRIMENES and (n.get("pais", "") not in ("", "CO") or (not n.get("iso", "").startswith("CO-") and RX_EXTERIOR.search(tn))
                                                 or (n.get("precision") not in ("Municipio", "Ciudad") and RX_LEJOS.search(tn))):
            descartes["fuera de Colombia"] = descartes.get("fuera de Colombia", 0) + 1
            continue
        if hallados[0][0]["id"] in MORTALES and RX_BALANCE.search(tn):
            descartes["cifra agregada"] = descartes.get("cifra agregada", 0) + 1
            continue
        for t, valor, clase, frag, estado in hallados:
            if t["id"] in MORTALES and valor is not None and valor > 10 and RX_ACUMULADO.search(tn):
                valor, clase, frag = None, None, None
            t = tipo_por_victimas(t, tn, valor, frag)
            # «Asesinan a un hombre: investigan posible disputa» ya ocurrió; lo posible es el motivo.
            if estado == "anunciado" and t["id"] in MORTALES and RX_OCURRIO.search(tn) and not RX_AUN_NO.search(tn):
                estado = "ocurrido"
            muni = n["ciudad"] if n.get("precision") in ("Municipio", "Ciudad") and n.get("ciudad") not in (None, "", "Sin ciudad", "Sin dato") else ""
            depto = n["departamento"] if n.get("iso", "").startswith("CO-") and n.get("departamento") not in ("Sin departamento", "Sin dato") else ""
            if muni and cat.norm(muni) in CIUDADES_GRANDES and re.search(r"\bvia \w+ ?[-–] ?" + re.escape(cat.norm(muni)) + r"\b", tn):
                # «En la vía Manizales-Medellín» nombra la carretera, no el sitio.
                n = dict(n, iso="SIN-DEPTO")
                muni = depto = ""
            lugar = {raiz(w) for w in re.findall(r"[a-z0-9ñ]{4,}", cat.norm(f"{muni} {depto} {n.get('ciudad', '')}"))}
            seguir = estado == "seguimiento" or bool(RX_SEGUIMIENTO.search(tn))
            if estado == "seguimiento":
                estado = "ocurrido"
            cand = dict(n, tn=tn, seguimiento=seguir, palabras=palabras(tn) - lugar, valor=valor, clase=clase, frag=frag, estado=estado, municipio=muni, departamento=depto)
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
                                      titulo=n["titulo"], valor=valor, fragmento=frag or "", lugar=(muni, depto, n.get("iso", "")), tipo=t["id"], clase=clase,
                                      unidad="heridos" if valor is not None and frag and re.search(HERIDOS, frag) else t["unidad"]))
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
    for h in consolidar(cerrados):
        if h["tipo"] in CRIMENES and not contable(h):
            h["estado"] = "sin lugar"
        medios = sorted({x["fuente"] for x in h["noticias"]})
        primera = h["primera"]
        inicio = arranque(h)
        hid = hashlib.sha1(f"{h['tipo']}|{primera['id']}".encode()).hexdigest()[:16]
        h.update(id=hid, medios=medios, n_medios=len(medios), n_noticias=len(h["noticias"]),
                 corroboracion="un solo medio" if len(medios) == 1 else ("versiones divergentes" if h["versiones"] else "varios medios"),
                 fecha_suceso=inicio.strftime("%Y-%m-%d"), primera_publicacion=inicio.strftime("%Y-%m-%d %H:%M"),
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
                           municipio=?, ultima_publicacion=?, actualizado=?, n_medios=?, n_noticias=?, corroboracion=?, calidad=?, union_=?, reglas=?,
                           tipo=?, foco=?, unidad=?, departamento=?, iso=?, fecha_suceso=?, primera_publicacion=?
                           WHERE id=?""",
                        (h["efecto"], h["nivel_efecto"], h["estado"], h["descripcion"], h["valor"], h["clase"], (h["fragmento"] or "")[:120],
                         h["municipio"], h["ultima_publicacion"], ahora if cambios else con.execute("SELECT actualizado FROM hechos WHERE id=?", (h["id"],)).fetchone()[0],
                         h["n_medios"], h["n_noticias"], h["corroboracion"], h["calidad"], h["union"], VERSION_REGLAS,
                         h["tipo"], h["foco"], h["unidad"], h["departamento"], h["iso"], h["fecha_suceso"], h["primera_publicacion"], h["id"]))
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
        if h["estado"] == "sin lugar":
            continue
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
            "where estado not in ('retirado', 'anunciado', 'sin lugar') group by dia, tipo, iso, municipio order by dia").fetchall()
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
        salida.append(dict(id=v(f, "id").lstrip("'"), titulo=v(f, "titulo").lstrip("'"), fuente=cat.medio(v(f, "fuente").lstrip("'")),
                           enlace=v(f, "enlace").lstrip("'"), ts=ts, categoria=v(f, "categoria").lstrip("'"),
                           departamento=v(f, "departamento").lstrip("'"), iso=v(f, "depto_iso").lstrip("'"),
                           ciudad=v(f, "ciudad").lstrip("'"), precision=v(f, "precision_geo").lstrip("'"),
                           tipo_contenido=v(f, "tipo_contenido").lstrip("'"),
                           pais=v(f, "pais_iso").lstrip("'")))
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
