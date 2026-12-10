"""Catálogos del ETL: consultas, subcategorías, criticidad, sentimiento y geografía.

Aquí se ajusta todo sin tocar la lógica. Los patrones van en minúscula y sin
tildes. Cada patrón es una expresión regular que se busca al inicio de palabra,
así que "docent" captura docente, docentes y docentes.
Para una palabra exacta se cierra con \\b, por ejemplo "ia\\b".
"""

import re
import unicodedata


def norm(texto):
    """Minúsculas y sin tildes, para comparar sin sorpresas."""
    t = unicodedata.normalize("NFKD", (texto or "").lower())
    return "".join(c for c in t if not unicodedata.combining(c))


def _rx(patrones):
    return re.compile(r"\b(?:" + "|".join(patrones) + ")")


# ---------------------------------------------------------------- CONSULTAS
# categoria -> subcategoria -> consultas de Google Noticias.
CONSULTAS = {
    "Educación": {
        "Educación superior": ["universidades Colombia", "ICETEX Colombia"],
        "Educación básica y media": ["colegios Colombia", "alimentación escolar PAE"],
        "Docentes y gremio": ["docentes Colombia Fecode"],
        "Política educativa": ["Ministerio de Educación Colombia", "reforma educativa Colombia"],
        "Calidad e innovación": ["pruebas Saber ICFES", "tecnología educación Colombia"],
    },
    "Economía": {
        "Mercados y divisas": ["dólar Colombia", "Colcap acciones Colombia"],
        "Inflación y precios": ["inflación Colombia", "precio gasolina Colombia"],
        "Empleo y salarios": ["desempleo Colombia", "salario mínimo Colombia"],
        "Fiscal y comercio": ["reforma tributaria Colombia", "exportaciones Colombia"],
        "Empresas y sectores": ["empresas Colombia", "vivienda Colombia"],
    },
    "Tecnología": {
        "Inteligencia artificial": ["inteligencia artificial Colombia"],
        "Ciberseguridad y datos": ["ciberataque Colombia", "protección de datos Colombia"],
        "Startups y fintech": ["startups Colombia", "fintech Colombia"],
        "Telecom y conectividad": ["MinTIC internet Colombia", "5G Colombia"],
        "Software y dispositivos": ["aplicación móvil Colombia", "celulares Colombia"],
    },
    "Seguridad": {
        "Conflicto y orden público": ["orden público Colombia", "ELN disidencias Colombia"],
        "Homicidios y violencia": ["homicidios Colombia", "masacre Colombia"],
        "Narcotráfico y crimen": ["narcotráfico Colombia", "extorsión Colombia"],
        "Seguridad ciudadana": ["hurto Colombia", "inseguridad ciudades Colombia"],
        "Fraude y ciberdelitos": ["estafa Colombia", "fraude digital Colombia"],
    },
    "Política y gobierno": {
        "Congreso y leyes": ["Congreso Colombia", "proyecto de ley Colombia"],
        "Ejecutivo y gabinete": ["presidente de Colombia", "gabinete ministros Colombia"],
        "Elecciones y partidos": ["elecciones Colombia", "partidos políticos Colombia"],
        "Cortes y Fiscalía": ["Fiscalía Colombia", "Corte Constitucional Colombia"],
        "Alcaldías y regiones": ["alcaldía Bogotá", "gobernaciones Colombia"],
    },
    "Salud": {
        "EPS y reforma": ["EPS Colombia", "reforma a la salud Colombia"],
        "Hospitales y atención": ["hospitales Colombia", "urgencias salud Colombia"],
        "Medicamentos y vacunas": ["medicamentos Colombia", "vacunación Colombia"],
        "Salud pública y brotes": ["dengue Colombia", "salud pública Colombia"],
        "Salud mental y bienestar": ["salud mental Colombia", "obesidad nutrición Colombia"],
    },
    "Energía y ambiente": {
        "Petróleo, gas y minería": ["petróleo gas Colombia", "minería Colombia"],
        "Energía eléctrica": ["energía eléctrica Colombia", "tarifas de energía Colombia"],
        "Clima y desastres": ["lluvias emergencia Colombia", "fenómeno La Niña Colombia"],
        "Medio ambiente y biodiversidad": ["deforestación Colombia", "medio ambiente Colombia"],
        "Transición energética": ["energías renovables Colombia", "transición energética Colombia"],
    },
}

# Consultas para repartir la cobertura por ciudades y no solo Bogotá.
TEMAS_REGIONALES = {
    "Educación": "educación",
    "Economía": "economía",
    "Tecnología": "tecnología",
    "Seguridad": "seguridad",
    "Política y gobierno": "política",
    "Salud": "salud",
    "Energía y ambiente": "energía",
}
GRUPOS_CIUDADES = [
    "(Medellín OR Cali OR Barranquilla OR Cartagena OR Bucaramanga)",
    "(Cúcuta OR Pereira OR Manizales OR Pasto OR Neiva OR Villavicencio OR Ibagué OR Popayán)",
]
# Cuando no hay palabras ni pista de la consulta se usa la subcategoría comodín.
SUBCAT_COMODIN = {
    "Educación": "Otros temas",
    "Economía": "Otros temas",
    "Tecnología": "Otros temas",
    "Seguridad": "Otros temas",
    "Política y gobierno": "Otros temas",
    "Salud": "Otros temas",
    "Energía y ambiente": "Otros temas",
}
# Tope de titulares por consulta. 100 es el máximo que entrega Google Noticias.
TOPE_CONSULTA = 100
TOPE_REGIONAL = 100

# ------------------------------------------------------------- SUBCATEGORÍAS
# Palabras que identifican cada subcategoría. Si ninguna aparece se usa la
# subcategoría de la consulta que trajo la noticia.
PALABRAS_SUBCAT = {
    "Educación superior": [
        "universi", "icetex", "pregrado", "posgrado", "doctorad", "maestria",
        "campus", "unal\\b", "javeriana", "andes\\b", "rector", "matricula cero",
        "gratuidad", "educacion superior", "sena\\b",
    ],
    "Educación básica y media": [
        "colegi", "escolar", "estudiante", "alumn", "pae\\b", "primaria",
        "bachiller", "preescolar", "jardin infantil", "aula", "ninos", "calendario",
        "vacaciones", "deserci",
    ],
    "Docentes y gremio": [
        "docent", "maestr", "profesor", "fecode", "magisterio", "sindicat",
        "paro\\b", "paros\\b", "huelga", "ascenso", "escalafon",
    ],
    "Política educativa": [
        "ministerio de educacion", "mineducacion", "ministr", "reforma", "ley\\b",
        "leyes\\b", "presupuesto", "congreso", "politica", "decreto", "proyecto de ley",
        "recursos", "financiacion", "sistema general",
    ],
    "Calidad e innovación": [
        "saber\\b", "icfes", "prueba", "ranking", "calidad", "tecnolog", "virtual",
        "digital", "ia\\b", "inteligencia artificial", "innovaci", "beca", "bilingue",
        "ingles", "investigaci",
    ],
    "Mercados y divisas": [
        "dolar", "trm\\b", "peso colombiano", "bolsa", "acciones", "divisa",
        "tasa de cambio", "petroleo", "brent", "ecopetrol", "bonos", "tes\\b",
        "mercado",
    ],
    "Inflación y precios": [
        "inflaci", "ipc\\b", "precio", "canasta", "tarifa", "gasolina", "combustible",
        "costo de vida", "alimentos", "arriendo", "energia", "gas natural", "tasas de interes",
        "banco de la republica",
    ],
    "Empleo y salarios": [
        "empleo", "desempleo", "salario", "minimo", "informal", "trabajador",
        "laboral", "pension", "despido", "contrataci", "nomina", "sindical",
    ],
    "Fiscal y comercio": [
        "tributari", "impuesto", "dian\\b", "fiscal", "deficit", "deuda", "arancel",
        "exportaci", "importaci", "tlc\\b", "comercio", "presupuesto", "regla fiscal",
        "hacienda", "recaudo",
    ],
    "Empresas y sectores": [
        "empresa", "industria", "mineri", "agro", "vivienda", "construcci",
        "banco", "inversi", "bancolombia", "grupo ", "sector", "utilidades",
        "ganancias", "comercio", "turismo", "aerolinea", "avianca",
    ],
    "Inteligencia artificial": [
        "inteligencia artificial", "ia\\b", "chatgpt", "openai", "gemini", "algoritmo",
        "machine learning", "aprendizaje automatico", "robot", "automatizaci", "modelo de lenguaje",
        "claude",
    ],
    "Ciberseguridad y datos": [
        "ciber", "hacke", "hackeo", "datos personales", "privacidad", "filtraci",
        "brecha", "ransomware", "malware", "phishing", "proteccion de datos", "habeas data",
        "superintendencia de industria",
    ],
    "Startups y fintech": [
        "startup", "emprendimiento", "emprendedor", "fintech", "unicornio", "capital de riesgo",
        "venture", "nequi", "daviplata", "billetera", "pagos digitales", "criptomoneda",
        "bitcoin", "blockchain", "ronda de inversion",
    ],
    "Telecom y conectividad": [
        "5g\\b", "internet", "conectividad", "fibra", "mintic", "espectro", "claro\\b",
        "movistar", "tigo", "wom\\b", "satelit", "telecomunicacion", "operador", "antena",
        "cobertura",
    ],
    "Software y dispositivos": [
        "aplicaci", "app\\b", "software", "celular", "smartphone", "apple", "iphone",
        "samsung", "google", "microsoft", "videojuego", "nube", "plataforma", "windows",
        "android", "computador", "chip",
    ],
    "Conflicto y orden público": [
        "eln\\b", "disidenci", "farc", "guerrill", "paramilitar", "clan del golfo",
        "orden publico", "combate", "hostigamiento", "desplazamiento", "confinamiento",
        "grupo armado", "paz total", "catatumbo", "bloqueo", "dron", "ejercito",
    ],
    "Homicidios y violencia": [
        "homicid", "asesin", "masacre", "sicari", "balacera", "baleado", "muert",
        "feminicid", "violencia", "apunalad", "cadaver", "lider social", "disparo",
    ],
    "Narcotráfico y crimen": [
        "narco", "cocaina", "coca\\b", "cultivos de uso ilicito", "incautaci", "extorsi",
        "banda criminal", "crimen organizado", "contrabando", "lavado", "estupefaciente",
        "microtrafico", "tren de aragua", "cartel", "marihuana",
    ],
    "Seguridad ciudadana": [
        "hurto", "robo", "atraco", "capturad", "policia", "cai\\b", "inseguridad",
        "delincuen", "fleteo", "raponazo", "ladron", "camaras", "patrullaje",
        "seguridad ciudadana", "convivencia",
    ],
    "Fraude y ciberdelitos": [
        "estafa", "fraude", "phishing", "suplantaci", "ciberdelit", "ciberseguridad",
        "ciberataque", "clonaci", "engano", "pirateri", "falsific",
    ],
    "Congreso y leyes": [
        "congreso", "senado", "senador", "camara de representantes", "representante a la camara",
        "proyecto de ley", "ley\\b", "leyes\\b", "debate", "plenaria", "bancada", "comision",
        "constituyente", "referendo", "consulta popular", "mocion",
    ],
    "Ejecutivo y gabinete": [
        "presidente", "presidencia", "casa de narino", "gabinete", "ministr", "decreto",
        "gobierno nacional", "vicepresiden", "consejo de ministros", "alocucion", "viceminist",
        "director del", "superintenden",
    ],
    "Elecciones y partidos": [
        "eleccion", "elector", "candidat", "partido", "votaci", "registraduria", "cne\\b",
        "campana", "coalicion", "precandidat", "urna", "escrutinio", "liberal\\b", "conservador",
        "pacto historico", "centro democratico",
    ],
    "Cortes y Fiscalía": [
        "fiscalia", "fiscal\\b", "corte ", "procuradur", "contralor", "juez", "tribunal",
        "tutela", "sentencia", "imputaci", "condena", "capturado", "audiencia", "magistrad",
        "consejo de estado", "jep\\b", "defensoria", "proceso judicial", "constitucional",
    ],
    "Alcaldías y regiones": [
        "alcaldia", "alcalde", "gobernaci", "gobernador", "concejo", "concejal", "asamblea departamental",
        "secretaria de", "distrito", "plan de desarrollo", "obras", "movilidad", "transmilenio",
        "metro de", "region", "municipio",
    ],
    "EPS y reforma": [
        "eps\\b", "supersalud", "reforma a la salud", "reforma de la salud", "intervenid",
        "liquidaci", "nueva eps", "sanitas", "sura\\b", "compensar", "salud total", "adres",
        "upc\\b", "afiliados", "cotizaci", "sistema de salud", "ips\\b",
    ],
    "Hospitales y atención": [
        "hospital", "clinica", "urgencias", "paciente", "medico", "enfermer", "cirugia",
        "uci\\b", "cama", "atencion en salud", "especialista", "consulta medica", "ambulancia",
        "red hospitalaria",
    ],
    "Medicamentos y vacunas": [
        "medicament", "farmac", "vacun", "inmuniz", "invima", "droga", "tratamiento",
        "desabastecimiento", "dosis", "biologico", "genericos", "cannabis medicinal",
    ],
    "Salud pública y brotes": [
        "dengue", "brote", "epidemia", "pandemia", "covid", "sarampion", "malaria", "chikungunya",
        "gripa", "virus", "contagio", "alerta sanitaria", "minsalud", "salud publica",
        "tuberculosis", "viruela", "fiebre amarilla", "sivigila", "ins\\b",
    ],
    "Salud mental y bienestar": [
        "salud mental", "depresi", "ansiedad", "suicid", "psicolog", "psiquiatr", "bienestar",
        "obesidad", "nutrici", "desnutrici", "sedentar", "habitos", "cancer", "diabetes",
        "alimentaci", "adiccion", "consumo de sustancias",
    ],
    "Petróleo, gas y minería": [
        "petrole", "crudo", "gas natural", "ecopetrol", "fracking", "oleoducto", "pozo",
        "hidrocarburo", "mineri", "mina\\b", "minas\\b", "carbon", "oro\\b", "esmeralda",
        "mineria ilegal", "anh\\b", "regalias", "refineria", "reficar", "perforaci",
    ],
    "Energía eléctrica": [
        "energia electrica", "electric", "apagon", "racionamiento", "tarifa de energia",
        "tarifas de energia", "epm\\b", "isa\\b", "creg\\b", "hidroelectrica", "hidroituango",
        "embalse", "transmision", "interconexion", "cortes de luz", "servicio de energia",
        "air-e", "afinia", "enel", "luz\\b",
    ],
    "Clima y desastres": [
        "lluvia", "inundaci", "deslizamiento", "creciente", "sequia", "ola de calor", "la nina",
        "el nino", "ideam", "ungrd", "damnificad", "temporada de", "tormenta", "huracan",
        "vendaval", "terremoto", "sismo", "temblor", "avalancha", "emergencia climatica",
        "incendio forestal", "granizada",
    ],
    "Medio ambiente y biodiversidad": [
        "ambient", "deforestaci", "biodiversidad", "amazonia", "paramo", "fauna", "flora",
        "especie", "contaminaci", "residuos", "reciclaje", "plastico", "agua potable",
        "minambiente", "anla\\b", "parques nacionales", "cop16", "conservaci", "bosque",
        "rio\\b", "ecosistema", "tala",
    ],
    "Transición energética": [
        "transicion energetica", "renovable", "solar", "eolic", "hidrogeno", "paneles",
        "descarboniz", "carro electrico", "vehiculo electrico", "movilidad electrica",
        "bateria", "parque solar", "energia limpia", "emisiones", "carbono", "cambio climatico",
    ],
}
_RX_SUBCAT = {sub: _rx(pals) for sub, pals in PALABRAS_SUBCAT.items()}


def clasificar_subcategoria(titulo, categoria, subcat_consulta):
    """Elige la subcategoría con más coincidencias dentro de su categoría."""
    texto = norm(titulo)
    mejor, puntos = None, 0
    for sub in CONSULTAS[categoria]:
        n = len(_RX_SUBCAT[sub].findall(texto))
        if n > puntos:
            mejor, puntos = sub, n
    if mejor:
        return mejor
    return subcat_consulta or SUBCAT_COMODIN[categoria]


# ---------------------------------------------------------------- CRITICIDAD
# Nivel 5 crítica, 4 alta, 3 media, 2 baja, 1 informativa.
_NIVEL5 = [
    "masacre", "atentado", "bomba", "explosi", "terremoto", "sismo", "desastre",
    "tragedia", "secuestr", "ataque armado", "toma armada", "colapso", "derrumbe",
    "avalancha", "emergencia nacional", "conmocion", "quiebra", "crisis humanitaria",
    "emergencia economica", "carro bomba", "emergencia sanitaria", "pandemia",
    "apagon", "calamidad publica",
]
_NIVEL4 = [
    "asesin", "homicid", "ataque", "ciberataque", "hackeo", "hackean", "fraude",
    "estafa", "corrupci", "escandalo", "desplome", "recesion", "paro nacional",
    "alerta roja", "alerta naranja", "emergencia", "amenaza", "bloqueo", "combate",
    "hostigamiento", "extorsi", "muert", "falleci", "herid", "crisis", "inundaci",
    "deslizamiento", "incendio", "evacua", "despido", "desaparecid",
    "feminicid", "sicari", "ransomware", "filtraci", "desplazamiento",
    "brote", "epidemia", "racionamiento", "desabastecimiento", "intervenid", "liquidaci",
    "damnificad", "sequia", "contaminaci", "deforestaci",
]
_NIVEL3 = [
    "reforma", "alza", "sube\\b", "suben\\b", "inflaci", "protesta", "denuncia",
    "sancion", "investigaci", "recorte", "deficit", "riesgo", "demanda", "paro\\b",
    "paros\\b", "caida", "cae\\b", "caen\\b", "incertidumbre", "tension", "polemica",
    "capturad", "hurto", "robo", "dolar", "arancel", "deuda", "impuesto", "tributari",
    "huelga", "suspend", "cierre", "retraso", "escasez", "deserci", "brecha",
    "tutela", "tarifa", "mocion de censura", "renuncia", "sentencia", "imputaci",
    "desempleo",
]
_NIVEL2 = [
    "anuncia", "lanza", "convocatoria", "plan\\b", "planes\\b", "proyecto", "programa",
    "acuerdo", "aprueba", "abre\\b", "inaugura", "beca", "inversi", "ley\\b", "debate",
    "propone", "presenta", "alianza", "estrategia",
]
_RX_N5, _RX_N4, _RX_N3, _RX_N2 = _rx(_NIVEL5), _rx(_NIVEL4), _rx(_NIVEL3), _rx(_NIVEL2)
_RX_VICTIMAS = re.compile(r"(\d+)\s+(?:muertos|fallecidos|victimas|asesinados|heridos|personas muertas)")
PISO_CATEGORIA = {"Seguridad": 2}
ETIQUETA_CRITICIDAD = {
    1: "1 Informativa", 2: "2 Baja", 3: "3 Media", 4: "4 Alta", 5: "5 Crítica",
}


def calcular_criticidad(titulo, categoria):
    """Puntaje 1 a 5 por reglas. Es una heurística, no un juicio editorial."""
    t = norm(titulo)
    fuertes = len(_RX_N5.findall(t)) + len(_RX_N4.findall(t))
    if _RX_N5.search(t):
        nivel = 5
    elif _RX_N4.search(t):
        nivel = 5 if fuertes >= 3 else 4
    elif _RX_N3.search(t):
        nivel = 3
    elif _RX_N2.search(t):
        nivel = 2
    else:
        nivel = 1
    m = _RX_VICTIMAS.search(t)
    if m:
        nivel = max(nivel, 5 if int(m.group(1)) >= 5 else 4)
    nivel = max(nivel, PISO_CATEGORIA.get(categoria, 1))
    return min(nivel, 5)


# --------------------------------------------------------------- SENTIMIENTO
_NEGATIVAS = _rx([
    "crisis", "muert", "asesin", "ataque", "caida", "desplome", "fraude", "corrupci",
    "escandalo", "violen", "amenaza", "pierde", "perdida", "recorte", "deficit", "quiebra",
    "tragedia", "masacre", "secuestr", "robo", "hurto", "estafa", "denuncia", "paro\\b",
    "alza", "deuda", "riesgo", "preocupa", "critica", "sancion", "cae\\b", "caen\\b",
    "herid", "bloqueo", "extorsi", "hackeo", "ciberataque", "desempleo", "despido",
    "atentado", "bomba", "explosi", "terror", "inseguridad", "colapso", "emergencia",
    "apagon", "brote", "epidemia", "racionamiento", "contaminaci", "deforestaci",
    "liquidaci", "intervenid", "desabastecimiento", "sequia", "inundaci", "damnificad",
])
_POSITIVAS = _rx([
    "crece", "crecimiento", "record", "logra", "gana", "avance", "mejora", "beneficio",
    "exito", "acuerdo", "inaugura", "lanza", "apoya", "beca", "reduce", "recupera",
    "aprueba", "premio", "destaca", "impulsa", "alianza", "oportunidad", "gratuid",
    "sube el empleo", "innovaci", "inversi", "vacun", "renovable", "conservaci",
    "recuperaci", "cobertura", "gratuita",
])


def calcular_sentimiento(titulo):
    t = norm(titulo)
    puntaje = len(_POSITIVAS.findall(t)) - len(_NEGATIVAS.findall(t))
    etiqueta = "Positivo" if puntaje > 0 else "Negativo" if puntaje < 0 else "Neutro"
    return etiqueta, max(-3, min(3, puntaje))


# -------------------------------------------------------------------- ACTORES
ACTORES = [
    ("Fuerza pública", ["policia", "ejercito", "armada", "fuerza aerea", "militar", "soldado", "dijin", "gaula"]),
    ("Grupos armados", ["eln\\b", "disidenci", "clan del golfo", "farc", "guerrill", "paramilitar", "tren de aragua"]),
    ("Justicia y control", ["fiscalia", "corte ", "procuradur", "contralor", "juez", "tribunal", "defensoria", "consejo de estado"]),
    ("Congreso", ["congreso", "senado", "senador", "camara de representantes", "representante a la camara"]),
    ("Gobierno nacional", ["gobierno nacional", "casa de narino", "presidente", "ministr", "mineducacion", "minhacienda", "mintic", "ministerio", "dane\\b", "dian\\b"]),
    ("Gobierno local", ["alcaldia", "alcalde", "gobernaci", "gobernador", "concejo", "secretaria de"]),
    ("Banca central", ["banco de la republica", "banrep", "junta directiva"]),
    ("Universidades", ["universi", "rector", "unal\\b", "javeriana"]),
    ("Gremios y sindicatos", ["fecode", "sindicat", "andi\\b", "fenalco", "cut\\b", "gremio", "camara de comercio"]),
    ("Sector salud", ["eps\\b", "hospital", "clinica", "minsalud", "supersalud", "invima", "ips\\b", "sanitas", "nueva eps", "adres"]),
    ("Sector energía y ambiente", ["minenergia", "minambiente", "creg\\b", "ideam", "ungrd", "anla\\b", "epm\\b", "isa\\b", "ecopetrol", "petrolera"]),
    ("Empresas", ["empresa", "ecopetrol", "bancolombia", "avianca", "grupo ", "compania", "startup", "banco "]),
]
_RX_ACTORES = [(nombre, _rx(pals)) for nombre, pals in ACTORES]


def detectar_actor(titulo):
    t = norm(titulo)
    for nombre, rx in _RX_ACTORES:
        if rx.search(t):
            return nombre
    return "Sin actor claro"


# ------------------------------------------------------------------ GEOGRAFÍA
# codigo ISO 3166-2:CO -> (departamento, capital, lat capital, lon capital)
DEPARTAMENTOS = {
    "CO-AMA": ("Amazonas", "Leticia", -4.2153, -69.9406),
    "CO-ANT": ("Antioquia", "Medellín", 6.2442, -75.5812),
    "CO-ARA": ("Arauca", "Arauca", 7.0847, -70.7591),
    "CO-ATL": ("Atlántico", "Barranquilla", 10.9685, -74.7813),
    "CO-BOL": ("Bolívar", "Cartagena", 10.3910, -75.4794),
    "CO-BOY": ("Boyacá", "Tunja", 5.5353, -73.3678),
    "CO-CAL": ("Caldas", "Manizales", 5.0703, -75.5138),
    "CO-CAQ": ("Caquetá", "Florencia", 1.6144, -75.6062),
    "CO-CAS": ("Casanare", "Yopal", 5.3378, -72.3959),
    "CO-CAU": ("Cauca", "Popayán", 2.4448, -76.6147),
    "CO-CES": ("Cesar", "Valledupar", 10.4631, -73.2532),
    "CO-CHO": ("Chocó", "Quibdó", 5.6919, -76.6583),
    "CO-COR": ("Córdoba", "Montería", 8.7500, -75.8814),
    "CO-CUN": ("Cundinamarca", "Bogotá", 4.7110, -74.0721),
    "CO-DC": ("Bogotá D.C.", "Bogotá", 4.7110, -74.0721),
    "CO-GUA": ("Guainía", "Inírida", 3.8653, -67.9239),
    "CO-GUV": ("Guaviare", "San José del Guaviare", 2.5729, -72.6459),
    "CO-HUI": ("Huila", "Neiva", 2.9273, -75.2819),
    "CO-LAG": ("La Guajira", "Riohacha", 11.5444, -72.9072),
    "CO-MAG": ("Magdalena", "Santa Marta", 11.2408, -74.1990),
    "CO-MET": ("Meta", "Villavicencio", 4.1420, -73.6266),
    "CO-NAR": ("Nariño", "Pasto", 1.2136, -77.2811),
    "CO-NSA": ("Norte de Santander", "Cúcuta", 7.8939, -72.5078),
    "CO-PUT": ("Putumayo", "Mocoa", 1.1478, -76.6481),
    "CO-QUI": ("Quindío", "Armenia", 4.5339, -75.6811),
    "CO-RIS": ("Risaralda", "Pereira", 4.8133, -75.6961),
    "CO-SAP": ("San Andrés y Providencia", "San Andrés", 12.5847, -81.7006),
    "CO-SAN": ("Santander", "Bucaramanga", 7.1193, -73.1227),
    "CO-SUC": ("Sucre", "Sincelejo", 9.3047, -75.3978),
    "CO-TOL": ("Tolima", "Ibagué", 4.4389, -75.2322),
    "CO-VAC": ("Valle del Cauca", "Cali", 3.4516, -76.5320),
    "CO-VAU": ("Vaupés", "Mitú", 1.2536, -70.2342),
    "CO-VID": ("Vichada", "Puerto Carreño", 6.1890, -67.4859),
}

# Nombres con los que se busca cada departamento en el titular.
_ALIAS_DEPTO = {
    "CO-AMA": ["amazonas"], "CO-ANT": ["antioquia"], "CO-ARA": ["arauca"],
    "CO-ATL": ["atlantico"], "CO-BOL": ["departamento de bolivar", "sur de bolivar", "bolivar,"],
    "CO-BOY": ["boyaca"], "CO-CAL": ["caldas"], "CO-CAQ": ["caqueta"],
    "CO-CAS": ["casanare"], "CO-CAU": ["cauca"], "CO-CES": ["del cesar\\b", "departamento del cesar"],
    "CO-CHO": ["choco\\b"], "CO-COR": ["cordoba"], "CO-CUN": ["cundinamarca"],
    "CO-GUA": ["guainia"], "CO-GUV": ["guaviare"], "CO-HUI": ["huila"],
    "CO-LAG": ["guajira"], "CO-MAG": ["magdalena"],
    "CO-MET": ["del meta\\b", "departamento del meta"], "CO-NAR": ["narino"],
    "CO-NSA": ["norte de santander", "catatumbo"], "CO-PUT": ["putumayo"],
    "CO-QUI": ["quindio"], "CO-RIS": ["risaralda"], "CO-SAP": ["san andres y providencia"],
    "CO-SAN": ["santander"], "CO-SUC": ["sucre\\b"], "CO-TOL": ["tolima"],
    "CO-VAC": ["valle del cauca"], "CO-VAU": ["vaupes"], "CO-VID": ["vichada"],
}

# ciudad -> (iso del departamento, lat, lon, patrones)
CIUDADES = {
    "Bogotá": ("CO-DC", 4.7110, -74.0721, ["bogota", "casa de narino", "palacio de narino"]),
    "Medellín": ("CO-ANT", 6.2442, -75.5812, ["medellin"]),
    "Cali": ("CO-VAC", 3.4516, -76.5320, ["cali\\b"]),
    "Barranquilla": ("CO-ATL", 10.9685, -74.7813, ["barranquilla"]),
    "Cartagena": ("CO-BOL", 10.3910, -75.4794, ["cartagena"]),
    "Cúcuta": ("CO-NSA", 7.8939, -72.5078, ["cucuta"]),
    "Bucaramanga": ("CO-SAN", 7.1193, -73.1227, ["bucaramanga"]),
    "Pereira": ("CO-RIS", 4.8133, -75.6961, ["pereira"]),
    "Santa Marta": ("CO-MAG", 11.2408, -74.1990, ["santa marta"]),
    "Ibagué": ("CO-TOL", 4.4389, -75.2322, ["ibague"]),
    "Manizales": ("CO-CAL", 5.0703, -75.5138, ["manizales"]),
    "Mitú": ("CO-VAU", 1.2536, -70.2342, ["mitu\\b"]),
    "Puerto Carreño": ("CO-VID", 6.1890, -67.4859, ["puerto carreno"]),
    "Inírida": ("CO-GUA", 3.8653, -67.9239, ["inirida"]),
    "San José del Guaviare": ("CO-GUV", 2.5729, -72.6459, ["san jose del guaviare"]),
    "Villavicencio": ("CO-MET", 4.1420, -73.6266, ["villavicencio"]),
    "Pasto": ("CO-NAR", 1.2136, -77.2811, ["pasto\\b"]),
    "Montería": ("CO-COR", 8.7500, -75.8814, ["monteria"]),
    "Neiva": ("CO-HUI", 2.9273, -75.2819, ["neiva"]),
    "Armenia": ("CO-QUI", 4.5339, -75.6811, ["armenia\\b"]),
    "Popayán": ("CO-CAU", 2.4448, -76.6147, ["popayan"]),
    "Valledupar": ("CO-CES", 10.4631, -73.2532, ["valledupar"]),
    "Sincelejo": ("CO-SUC", 9.3047, -75.3978, ["sincelejo"]),
    "Tunja": ("CO-BOY", 5.5353, -73.3678, ["tunja"]),
    "Riohacha": ("CO-LAG", 11.5444, -72.9072, ["riohacha"]),
    "Florencia": ("CO-CAQ", 1.6144, -75.6062, ["florencia\\b"]),
    "Yopal": ("CO-CAS", 5.3378, -72.3959, ["yopal"]),
    "Quibdó": ("CO-CHO", 5.6919, -76.6583, ["quibdo"]),
    "Mocoa": ("CO-PUT", 1.1478, -76.6481, ["mocoa"]),
    "Leticia": ("CO-AMA", -4.2153, -69.9406, ["leticia"]),
    "San Andrés": ("CO-SAP", 12.5847, -81.7006, ["san andres\\b"]),
    "Soacha": ("CO-CUN", 4.5794, -74.2168, ["soacha"]),
    "Chía": ("CO-CUN", 4.8587, -74.0587, ["chia\\b"]),
    "Zipaquirá": ("CO-CUN", 5.0222, -74.0047, ["zipaquira"]),
    "Fusagasugá": ("CO-CUN", 4.3364, -74.3638, ["fusagasuga"]),
    "Girardot": ("CO-CUN", 4.3018, -74.8036, ["girardot"]),
    "Envigado": ("CO-ANT", 6.1759, -75.5917, ["envigado"]),
    "Itagüí": ("CO-ANT", 6.1846, -75.5991, ["itagui"]),
    "Apartadó": ("CO-ANT", 7.8833, -76.6333, ["apartado\\b", "uraba"]),
    "Soledad": ("CO-ATL", 10.9184, -74.7646, ["soledad\\b"]),
    "Palmira": ("CO-VAC", 3.5394, -76.3036, ["palmira"]),
    "Buenaventura": ("CO-VAC", 3.8801, -77.0312, ["buenaventura"]),
    "Tuluá": ("CO-VAC", 4.0847, -76.1954, ["tulua"]),
    "Cartago": ("CO-VAC", 4.7464, -75.9117, ["cartago"]),
    "Barrancabermeja": ("CO-SAN", 7.0653, -73.8547, ["barrancabermeja"]),
    "Floridablanca": ("CO-SAN", 7.0622, -73.0864, ["floridablanca"]),
    "Tumaco": ("CO-NAR", 1.7986, -78.8156, ["tumaco"]),
    "Ocaña": ("CO-NSA", 8.2371, -73.3560, ["ocana\\b"]),
    "Tibú": ("CO-NSA", 8.6400, -72.7400, ["tibu\\b"]),
    "Maicao": ("CO-LAG", 11.3783, -72.2417, ["maicao"]),
    "Sogamoso": ("CO-BOY", 5.7145, -72.9339, ["sogamoso"]),
    "Duitama": ("CO-BOY", 5.8268, -73.0339, ["duitama"]),
    "Dosquebradas": ("CO-RIS", 4.8391, -75.6679, ["dosquebradas"]),
    "Ciénaga": ("CO-MAG", 11.0069, -74.2476, ["cienaga"]),
    "Magangué": ("CO-BOL", 9.2417, -74.7544, ["magangue"]),
    "Arauca": ("CO-ARA", 7.0847, -70.7591, ["arauca"]),
}

# país -> (iso2, lat, lon, patrones)
PAISES = {
    "Estados Unidos": ("US", 38.0, -97.0, ["estados unidos", "ee\\. ?uu", "eeuu", "washington", "nueva york", "silicon valley"]),
    "Venezuela": ("VE", 6.4238, -66.5897, ["venezuela", "caracas", "maduro"]),
    "Ecuador": ("EC", -1.8312, -78.1834, ["ecuador", "quito"]),
    "Perú": ("PE", -9.19, -75.0152, ["peru\\b", "lima\\b"]),
    "Brasil": ("BR", -14.235, -51.9253, ["brasil", "sao paulo"]),
    "México": ("MX", 23.6345, -102.5528, ["mexico\\b", "mexicano"]),
    "Argentina": ("AR", -38.4161, -63.6167, ["argentina", "buenos aires", "milei"]),
    "Chile": ("CL", -35.6751, -71.543, ["chile\\b", "santiago de chile"]),
    "Panamá": ("PA", 8.538, -80.7821, ["panama\\b"]),
    "Cuba": ("CU", 21.5218, -77.7812, ["cuba\\b", "la habana"]),
    "China": ("CN", 35.8617, 104.1954, ["china\\b", "pekin", "beijing", "huawei"]),
    "Rusia": ("RU", 61.524, 105.3188, ["rusia", "moscu", "putin"]),
    "Ucrania": ("UA", 48.3794, 31.1656, ["ucrania", "kiev"]),
    "Israel": ("IL", 31.0461, 34.8516, ["israel", "gaza"]),
    "España": ("ES", 40.4637, -3.7492, ["espana", "madrid\\b", "barcelona"]),
    "Francia": ("FR", 46.2276, 2.2137, ["francia", "paris\\b"]),
    "Alemania": ("DE", 51.1657, 10.4515, ["alemania", "berlin"]),
    "Reino Unido": ("GB", 55.3781, -3.436, ["reino unido", "londres"]),
    "Japón": ("JP", 36.2048, 138.2529, ["japon", "tokio"]),
    "India": ("IN", 20.5937, 78.9629, ["india\\b"]),
    "Canadá": ("CA", 56.1304, -106.3468, ["canada\\b"]),
    "Nicaragua": ("NI", 12.8654, -85.2072, ["nicaragua"]),
    "Bolivia": ("BO", -16.2902, -63.5887, ["bolivia\\b"]),
    "Irán": ("IR", 32.4279, 53.688, ["iran\\b", "teheran"]),
}

# Frases que se retiran antes de buscar ubicación para no confundir.
_RUIDO_GEO = re.compile(r"simon bolivar|ciudad bolivar|de sucre\b|meta platforms|\bmeta ai\b|\bmeta y\b|rio cauca|rio magdalena|banco santander|once caldas|oceano atlantico|atletico nacional|real cartagena|real madrid|real santander")

_RX_CIUDADES = [(c, _rx(d[3])) for c, d in CIUDADES.items()]
_RX_DEPTOS = [(iso, _rx(p)) for iso, p in _ALIAS_DEPTO.items()]
_RX_PAISES = [(p, _rx(d[3])) for p, d in PAISES.items()]
# "valle del cauca" debe ganarle a "cauca".
_RX_DEPTOS.sort(key=lambda x: 0 if x[0] == "CO-VAC" else 1)

SIN_DEPTO = "Sin departamento"
SIN_ISO = "SIN-DEPTO"
SIN_CIUDAD = "Sin ciudad"
# Centro geográfico de Colombia. Las noticias nacionales llevan estas coordenadas
# para que ninguna fila tenga la ubicación vacía. En el mapa se filtran por ámbito.
CENTRO_COLOMBIA = (4.5709, -74.2973)


def _geo(ambito, pais, pais_iso, depto, iso, ciudad, lugar, lat, lon, precision):
    return {
        "ambito": ambito, "pais": pais, "pais_iso": pais_iso,
        "departamento": depto or SIN_DEPTO, "depto_iso": iso or SIN_ISO,
        "ciudad": ciudad or SIN_CIUDAD, "lugar": lugar, "precision_geo": precision,
        "lat": lat, "lon": lon, "geo": f"{lat},{lon}",
    }


def ubicacion_nacional():
    lat, lon = CENTRO_COLOMBIA
    return _geo("Nacional", "Colombia", "CO", "", "", "", "Nacional", lat, lon, "Nacional")


# ---------------------------------------------------------------- MUNICIPIOS
# Se buscan con mayúscula inicial, como se escriben en un titular, para no
# confundirlos con palabras comunes. Los marcados como ambiguos solo cuentan si
# el titular nombra su departamento o si la noticia vino de la búsqueda de ese departamento.
from municipios import MUNICIPIOS


def _sin_tildes(texto):
    t = unicodedata.normalize("NFKD", texto or "")
    return "".join(ch for ch in t if not unicodedata.combining(ch))


_MUN = {}
for _m, _iso, _amb in MUNICIPIOS:
    if norm(_m) in {norm(c) for c in CIUDADES}:
        continue
    _MUN.setdefault(_sin_tildes(_m), []).append((_m, _iso, _amb))
# Los nombres largos primero: "San José del Guaviare" antes que "Guaviare".
_RX_MUN = re.compile(r"(?<![\w])(" + "|".join(re.escape(k) for k in sorted(_MUN, key=len, reverse=True)) + r")(?![\w])")


def detectar_municipio(titulo, contexto=None):
    """Municipio nombrado en el titular, o None. contexto: códigos de departamento ya conocidos."""
    contexto = set(contexto or ())
    t = _sin_tildes(_RUIDO_GEO.sub(" ", titulo or ""))
    tn = norm(titulo)
    for iso, rx in _RX_DEPTOS:
        if rx.search(tn):
            contexto.add(iso)
    for m in _RX_MUN.finditer(t):
        opciones = _MUN[m.group(1)]
        # Mayúscula inicial obligatoria y que no sea la primera palabra de una cita en minúscula.
        if not m.group(1)[:1].isupper():
            continue
        # "Granada, Meta" o "Granada (Meta)": el departamento escrito justo después decide.
        cola = norm(t[m.end():m.end() + 40])
        for o in opciones:
            dn = norm(DEPARTAMENTOS[o[1]][0])
            if re.match(r"\s*[,(]\s*" + re.escape(dn) + r"\b", cola):
                return o
        claras = [o for o in opciones if not o[2]]
        if len(opciones) == 1 and claras:
            return claras[0]
        # Nivel 2: palabras muy comunes. Solo valen con el departamento escrito al lado, ya revisado arriba.
        con_contexto = [o for o in opciones if o[1] in contexto and o[2] < 2]
        if len(con_contexto) == 1:
            return con_contexto[0]
    return None


_DEPTO_AMBIGUO = {"CO-COR", "CO-BOL", "CO-SUC", "CO-MAG", "CO-AMA", "CO-CES"}
_PISTA_CO = re.compile(r"\b(?:gobernacion|gobernador|gobernadora|departamento|colombia|colombian|municipio|alcald)")


def detectar_ubicacion(titulo, contexto=None):
    """Busca ciudad principal, luego municipio, luego departamento y por último país en el titular."""
    t = _RUIDO_GEO.sub(" ", norm(titulo))
    for ciudad, rx in _RX_CIUDADES:
        if rx.search(t):
            iso, lat, lon, _ = CIUDADES[ciudad]
            return _geo("Regional", "Colombia", "CO", DEPARTAMENTOS[iso][0], iso, ciudad, ciudad, lat, lon, "Ciudad")
    mun = detectar_municipio(titulo, contexto)
    if mun:
        nombre_m, iso, _ = mun
        nombre, _, lat, lon = DEPARTAMENTOS[iso]
        return _geo("Regional", "Colombia", "CO", nombre, iso, nombre_m, nombre_m, lat, lon, "Municipio")
    extranjero = any(rx.search(t) for _, rx in _RX_PAISES)
    for iso, rx in _RX_DEPTOS:
        if rx.search(t):
            # Nombres que también son personas, ríos, océanos o lugares de otros países.
            if iso in _DEPTO_AMBIGUO and (extranjero or not (iso in (contexto or ()) or _PISTA_CO.search(t))):
                continue
            nombre, _, lat, lon = DEPARTAMENTOS[iso]
            return _geo("Regional", "Colombia", "CO", nombre, iso, "", nombre, lat, lon, "Departamento")
    for pais, rx in _RX_PAISES:
        if rx.search(t):
            iso2, lat, lon, _ = PAISES[pais]
            return _geo("Internacional", pais, iso2, "", "", "", pais, lat, lon, "País")
    return ubicacion_nacional()

# ------------------------------------------------- COBERTURA DE LOS 32 DEPARTAMENTOS
# Una búsqueda por departamento, sin tema, para que ninguno quede por fuera.
# El tema se deduce del titular. Bogotá ya tiene cobertura de sobra en las búsquedas por tema.
CONSULTAS_DEPTO = {
    "CO-AMA": '(Leticia OR "Amazonas Colombia")', "CO-ANT": "(Antioquia OR Medellín)",
    "CO-ARA": "(Arauca OR Saravena OR Tame)", "CO-ATL": "(Atlántico OR Barranquilla OR Soledad)",
    "CO-BOL": '("departamento de Bolívar" OR Cartagena OR Magangué)', "CO-BOY": "(Boyacá OR Tunja OR Sogamoso OR Duitama)",
    "CO-CAL": "(Caldas OR Manizales)", "CO-CAQ": "(Caquetá OR Florencia OR \"San Vicente del Caguán\")",
    "CO-CAS": "(Casanare OR Yopal)", "CO-CAU": "(Cauca OR Popayán OR \"Santander de Quilichao\")",
    "CO-CES": '(Valledupar OR "departamento del Cesar" OR Aguachica)', "CO-CHO": "(Chocó OR Quibdó)",
    "CO-COR": '(Montería OR "Córdoba Colombia" OR Lorica)', "CO-CUN": "(Cundinamarca OR Soacha OR Zipaquirá OR Girardot)",
    "CO-GUA": "(Guainía OR Inírida)", "CO-GUV": "(Guaviare OR \"San José del Guaviare\")",
    "CO-HUI": "(Huila OR Neiva OR Pitalito)", "CO-LAG": '("La Guajira" OR Riohacha OR Maicao)',
    "CO-MAG": '(Magdalena OR "Santa Marta" OR Ciénaga)', "CO-MET": '(Villavicencio OR "departamento del Meta" OR Granada Meta)',
    "CO-NAR": "(Nariño OR Pasto OR Tumaco OR Ipiales)", "CO-NSA": '("Norte de Santander" OR Cúcuta OR Catatumbo OR Ocaña)',
    "CO-PUT": "(Putumayo OR Mocoa OR \"Puerto Asís\")", "CO-QUI": "(Quindío OR Armenia)",
    "CO-RIS": "(Risaralda OR Pereira OR Dosquebradas)", "CO-SAP": '("San Andrés" OR Providencia)',
    "CO-SAN": "(Santander OR Bucaramanga OR Barrancabermeja OR Floridablanca)", "CO-SUC": '(Sincelejo OR "departamento de Sucre")',
    "CO-TOL": "(Tolima OR Ibagué OR Espinal)", "CO-VAC": '("Valle del Cauca" OR Cali OR Buenaventura OR Palmira OR Tuluá)',
    "CO-VAU": "(Vaupés OR Mitú)", "CO-VID": '(Vichada OR "Puerto Carreño")',
}

_CAT_DE_SUB = {sub: c for c, subs in CONSULTAS.items() for sub in subs}


def clasificar_categoria(titulo):
    """Tema de un titular que llegó por la búsqueda del departamento. None si no encaja en ninguno."""
    texto = norm(titulo)
    puntos = {}
    for sub, rx in _RX_SUBCAT.items():
        n = len(rx.findall(texto))
        if n:
            c = _CAT_DE_SUB[sub]
            puntos[c] = puntos.get(c, 0) + n
    if puntos:
        return max(puntos, key=puntos.get)
    # Sin palabras de un tema: los hechos violentos o de emergencia van a Seguridad o a Energía y ambiente.
    if _RX_SEGURIDAD_EXTRA.search(texto):
        return "Seguridad"
    if _RX_DESASTRE.search(texto):
        return "Energía y ambiente"
    return None


_RX_SEGURIDAD_EXTRA = _rx(["asesin", "homicid", "cuerpo", "cadaver", "muert", "ataque", "captur", "disidencia", "eln\\b",
    "clan del golfo", "explosiv", "dron", "sicari", "secuestr", "extorsi", "hostigamiento", "combate", "masacre", "policia", "ejercito"])
_RX_DESASTRE = _rx(["inundaci", "lluvia", "deslizamiento", "derrumbe", "incendio forestal", "sismo", "temblor", "creciente", "desbordamiento", "sequia"])


# ---------------------------------------------------------------- FUENTES
# Solo entran noticias de medios reconocidos y de entidades oficiales.
# Redes sociales, agregadores, páginas sin redacción conocida y medios de
# propaganda estatal quedan fuera. Para sumar un medio, agrégalo aquí en minúscula y sin tildes.
FUENTES_VERIFICADAS = {
    # Nacionales
    "el tiempo", "el espectador", "revista semana", "semana", "caracol radio", "noticias caracol",
    "caracol tv", "caracol television", "blu radio", "la fm", "w radio", "rcn radio", "newsroom rcn radio",
    "noticias rcn", "canal rcn", "canal 1", "canal 1 en vivo", "cm&", "noticias uno", "city tv", "citytv",
    "rtvc noticias", "rtvc", "radio nacional de colombia", "senal colombia", "el nuevo siglo",
    "portafolio", "portafolio.co", "la republica", "larepublica.co", "valora analitik", "bloomberg linea",
    "forbes colombia", "dinero", "cambio colombia", "cambio", "la silla vacia", "las2orillas",
    "publimetro colombia", "colombia.com", "enter.co", "as colombia", "diario as", "consultorsalud",
    "contexto ganadero", "el ecosistema startup", "dpl news", "agronegocios", "radio santa fe",
    "todelar", "colombiacheck",
    # Regionales
    "el colombiano", "teleantioquia", "telemedellin", "minuto30", "el heraldo", "elheraldo.co",
    "zona cero", "seguimiento.co", "emisora atlantico 1070 am", "el universal", "eluniversal.com.co",
    "vanguardia", "la opinion", "la opinion cucuta", "el pais", "el pais cali", "diario occidente",
    "telepacifico", "90 minutos", "noticiero 90 minutos", "la patria", "bc noticias manizales",
    "el nuevo dia", "el nuevo dia (colombia)", "ecos del combeima", "la nacion", "diario del huila",
    "diario del sur", "diariodelsur.com.co", "diario del cauca", "proclama del cauca", "hoy diario del magdalena",
    "el informador", "el informador - santa marta, colombia", "seguimiento", "el pilon", "el meridiano",
    "la libertad", "diario la libertad", "el quindiano", "cronica del quindio", "el diario",
    "el diario - noticias pereira, colombia y el mundo", "risaraldahoy.com", "el frente", "boyaca 7 dias",
    "llano 7 dias", "periodico del meta", "choco 7 dias", "diario del norte", "la guajira hoy",
    "telecaribe", "telecafe", "canal tro", "teleislas", "el isleno", "hsb noticias", "cartagena actualidad",
    "extra", "q'hubo", "la cronica del quindio", "tolima online", "el olfato", "diario del magdalena",
    "mioriente", "el oriente", "eloriente.com", "proclama del pacifico", "caracol radio cali",
    # Internacionales y agencias
    "infobae", "efe", "agencia efe", "afp", "reuters", "ap", "associated press", "europa press",
    "bbc", "bbc news mundo", "bbc mundo", "dw", "dw espanol", "cnn", "cnn en espanol", "france 24",
    "rfi", "voz de america", "voa", "euronews", "bloomberg", "ntn24", "el pais (espana)", "el mundo",
    "abc", "abc economia", "el nuevo herald", "el comercio peru", "el universo", "notimerica",
    "cadena ser", "la nacion (argentina)", "clarin", "the new york times", "the washington post",
    "financial times", "the economist", "el economista", "expansion", "forbes", "yahoo noticias",
    "el cronista", "tn", "america economia", "radio mitre", "el observador", "kienyke",
    "hora 13 noticias", "la razon.co", "360 radio",
}
# Entidades oficiales: se reconocen por estas palabras en el nombre de la fuente.
_FUENTE_OFICIAL = re.compile(r"\b(?:alcaldia|gobernacion|gov\.co|ministerio|minsalud|mineducacion|policia nacional|"
    r"ejercito|armada de colombia|fuerza aerea|fiscalia|procuraduria|contraloria|defensoria|registraduria|"
    r"presidencia|banco de la republica|dane\b|ideam|ungrd|invima|icbf|sena\b|senado|camara de representantes|"
    r"corte constitucional|corte suprema|consejo de estado|superintendencia|centro de informacion)")


def fuente_confiable(fuente):
    f = norm(fuente).strip()
    if not f:
        return False
    return f in FUENTES_VERIFICADAS or bool(_FUENTE_OFICIAL.search(f))
