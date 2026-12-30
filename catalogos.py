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


# ---------------------------------------------------------------- TAXONOMÍA
# 7 grupos, 17 focos y Otros temas. Es la única fuente: el ETL la publica en la
# hoja CATALOGO y el tablero la lee de ahí. Nombres neutros: ninguna persona,
# partido o ideología aparece en las reglas.
GRUPOS = {
    "Estado y poder": ["Política y gobierno", "Justicia y corrupción"],
    "Seguridad y paz": ["Seguridad y orden público", "Paz, conflicto y derechos humanos"],
    "Economía": ["Economía y finanzas", "Empleo y trabajo", "Agro y campo", "Energía y minería"],
    "Bienestar": ["Salud", "Educación", "Sociedad y comunidades", "Movilidad, vivienda e infraestructura"],
    "Cultura y vida": ["Cultura, entretenimiento y moda", "Deporte"],
    "Ciencia y ambiente": ["Ciencia y tecnología", "Ambiente y clima"],
    "Mundo": ["Mundo con impacto en Colombia"],
    "Otros temas": ["Otros temas"],
}
# Orden y tonos validados para daltonismo (el tablero usa pasos propios para modo claro y oscuro).
COLOR_GRUPO = {
    "Estado y poder": "#7C8FC9", "Seguridad y paz": "#C9705F", "Economía": "#5FA8A0", "Bienestar": "#E2AE63",
    "Cultura y vida": "#B776A6", "Ciencia y ambiente": "#8C9A5B", "Mundo": "#86B4D6", "Otros temas": "#A5B0BB",
}
GRUPO_DE = {f: g for g, fs in GRUPOS.items() for f in fs}

# foco -> subtema -> consultas de Google Noticias.
CONSULTAS = {
    "Política y gobierno": {
        "Congreso y leyes": ["Congreso Colombia"],
        "Gobierno nacional": ["presidente de Colombia", "ministros Colombia"],
        "Elecciones y partidos": ["elecciones Colombia"],
        "Gobiernos locales": ["alcaldes gobernadores Colombia"],
    },
    "Justicia y corrupción": {
        "Cortes y Fiscalía": ["Fiscalía Colombia", "Corte Constitucional Colombia"],
        "Corrupción y control": ["corrupción Colombia", "Procuraduría Contraloría Colombia"],
    },
    "Seguridad y orden público": {
        "Orden público": ["orden público Colombia"],
        "Homicidios y violencia": ["homicidios Colombia"],
        "Narcotráfico y crimen": ["narcotráfico Colombia", "extorsión Colombia"],
        "Seguridad ciudadana": ["hurto Colombia", "estafa fraude Colombia"],
    },
    "Paz, conflicto y derechos humanos": {
        "Grupos armados": ["ELN disidencias Colombia"],
        "Paz y víctimas": ["proceso de paz Colombia", "víctimas conflicto Colombia"],
        "Derechos humanos y líderes": ["líderes sociales Colombia", "derechos humanos Colombia"],
    },
    "Economía y finanzas": {
        "Mercados y divisas": ["dólar Colombia", "Banco de la República tasas"],
        "Inflación y precios": ["inflación Colombia", "precio gasolina Colombia"],
        "Fiscal y comercio": ["reforma tributaria Colombia", "exportaciones Colombia"],
        "Empresas y consumo": ["empresas Colombia"],
    },
    "Empleo y trabajo": {
        "Empleo": ["desempleo Colombia"],
        "Salarios y pensiones": ["salario mínimo Colombia", "pensiones Colombia"],
        "Derechos laborales": ["reforma laboral Colombia"],
    },
    "Agro y campo": {
        "Producción agrícola": ["agricultura Colombia", "café Colombia"],
        "Ganadería y alimentos": ["ganadería Colombia"],
        "Tierras y desarrollo rural": ["campesinos tierras Colombia"],
    },
    "Energía y minería": {
        "Petróleo y gas": ["petróleo gas Colombia"],
        "Energía eléctrica": ["energía eléctrica Colombia", "tarifas de energía Colombia"],
        "Minería": ["minería Colombia"],
        "Transición energética": ["energías renovables Colombia"],
    },
    "Salud": {
        "EPS y sistema de salud": ["EPS Colombia", "reforma a la salud Colombia"],
        "Hospitales y atención": ["hospitales Colombia"],
        "Medicamentos y vacunas": ["medicamentos Colombia"],
        "Salud pública y mental": ["dengue Colombia", "salud mental Colombia"],
    },
    "Educación": {
        "Educación superior": ["universidades Colombia", "ICETEX Colombia"],
        "Educación básica y media": ["colegios Colombia", "alimentación escolar PAE"],
        "Docentes y gremio": ["docentes Colombia Fecode"],
        "Política educativa": ["Ministerio de Educación Colombia"],
        "Calidad e innovación": ["pruebas Saber ICFES"],
    },
    "Sociedad y comunidades": {
        "Niñez, familia y mujeres": ["niños Colombia ICBF", "mujeres Colombia"],
        "Migración": ["migrantes Colombia"],
        "Pueblos étnicos": ["indígenas Colombia", "comunidades afro Colombia"],
        "Pobreza y ayudas sociales": ["pobreza Colombia subsidios"],
    },
    "Movilidad, vivienda e infraestructura": {
        "Movilidad y transporte": ["movilidad transporte Colombia"],
        "Vías y obras": ["vías obras Colombia"],
        "Vivienda y servicios públicos": ["vivienda Colombia", "servicios públicos agua Colombia"],
    },
    "Ciencia y tecnología": {
        "Inteligencia artificial": ["inteligencia artificial Colombia"],
        "Ciberseguridad y datos": ["ciberataque Colombia"],
        "Innovación y emprendimiento": ["startups fintech Colombia"],
        "Ciencia e investigación": ["ciencia investigación Colombia"],
        "Telecomunicaciones": ["internet conectividad Colombia"],
    },
    "Ambiente y clima": {
        "Clima y desastres": ["lluvias emergencia Colombia", "IDEAM alerta"],
        "Biodiversidad y bosques": ["deforestación Colombia", "biodiversidad Colombia"],
        "Contaminación y agua": ["contaminación ríos Colombia"],
    },
    "Cultura, entretenimiento y moda": {
        "Cultura y artes": ["cultura festival Colombia"],
        "Música y espectáculos": ["concierto Colombia", "música colombiana"],
        "Cine, televisión y libros": ["cine colombiano", "feria del libro Colombia"],
        "Moda y estilo de vida": ["moda Colombia", "gastronomía Colombia"],
    },
    "Deporte": {
        "Fútbol": ["fútbol colombiano", "Selección Colombia"],
        "Otros deportes": ["ciclismo colombiano", "deportistas colombianos"],
    },
    "Mundo con impacto en Colombia": {
        "Relaciones exteriores": ["Cancillería Colombia", "Colombia Estados Unidos relaciones"],
        "Economía global": ["economía mundial Colombia impacto"],
        "Región y vecinos": ["Venezuela Colombia frontera", "Ecuador Colombia"],
        "Crisis globales": ["guerra mundo impacto Colombia"],
    },
    "Otros temas": {
        "Religión y fe": ["iglesia Colombia"],
        "Celebraciones y fechas": ["Navidad Colombia", "festivos Colombia"],
        "Animales y mascotas": ["mascotas Colombia"],
        "Consumo y vida diaria": ["consumidores Colombia"],
        "Historias humanas": ["historia de vida colombiano"],
    },
}

# Búsquedas regionales por grupo: la noticia se ubica en su foco por el titular.
TEMAS_REGIONALES = {
    "Estado y poder": "(alcalde OR gobernador OR concejo)",
    "Seguridad y paz": "(seguridad OR ataque OR captura)",
    "Economía": "(economía OR empleo OR comercio)",
    "Bienestar": "(salud OR educación OR vivienda)",
    "Ciencia y ambiente": "(lluvias OR ambiente OR tecnología)",
    "Cultura y vida": "(cultura OR festival OR deporte)",
}
GRUPOS_CIUDADES = [
    "(Medellín OR Cali OR Barranquilla OR Cartagena OR Bucaramanga)",
    "(Cúcuta OR Pereira OR Manizales OR Pasto OR Neiva OR Villavicencio OR Ibagué OR Popayán)",
]
SUBCAT_COMODIN = {f: "Sin subtema" for f in CONSULTAS}
# Tope de titulares por consulta. 100 es el máximo que entrega Google Noticias.
TOPE_CONSULTA = 100
TOPE_REGIONAL = 100

# Focos del esquema anterior: sirven para migrar filas, preferencias y alertas.
MAPEO_VIEJO = {
    "Educación": "Educación", "Economía": "Economía y finanzas", "Tecnología": "Ciencia y tecnología",
    "Seguridad": "Seguridad y orden público", "Política y gobierno": "Política y gobierno",
    "Salud": "Salud", "Energía y ambiente": "Ambiente y clima",
}

# Contenido que se publica en medios pero no informa un hecho: se ve, no se mide.
_RX_ENTRETENIMIENTO = re.compile(r"\b(?:horoscopo|signo zodiacal|zodiaco|tarot|numero de la suerte|loteria|baloto|"
    r"resultado del chance|chance\b|sorteo de hoy|receta de|recetas de|crucigrama)")
# Publicidad y ganchos sin información: se descartan.
_RX_PUBLICIDAD = re.compile(r"\b(?:contenido patrocinado|patrocinado|publirreportaje|cupon de descuento|"
    r"no creeras|no vas a creer|te sorprendera)")


def tipo_contenido(titulo):
    t = norm(titulo)
    if _RX_PUBLICIDAD.search(t):
        return "publicidad"
    if _RX_ENTRETENIMIENTO.search(t):
        return "entretenimiento"
    return "noticia"


# ------------------------------------------------------------- SUBTEMAS
# Palabras que identifican cada subtema. Deciden también el foco de las noticias
# que llegan por las búsquedas de departamento o región.
PALABRAS_SUBCAT = {
    "Congreso y leyes": ["congreso", "senado", "senador", "camara de representantes", "representante a la camara",
        "proyecto de ley", "ley\\b", "leyes\\b", "plenaria", "bancada", "comision primera", "comision segunda",
        "comision tercera", "comision cuarta", "comision quinta", "comision sexta", "comision septima", "referendo", "mocion de censura"],
    "Gobierno nacional": ["presidente\\b", "presidente de la republica", "presidente de colombia", "presidencia", "casa de narino", "gabinete",
        "ministr", "decreto", "gobierno nacional", "vicepresiden", "consejo de ministros", "alocucion", "viceminist"],
    "Elecciones y partidos": ["mundo politico", "politicos", "eleccion", "elector", "candidat", "partido politico", "partidos politicos", "votaci",
        "registraduria", "cne\\b", "campana electoral", "coalicion", "precandidat", "urna", "escrutinio", "consulta interpartidista",
        "encuesta de intencion"],
    "Gobiernos locales": ["alcaldia", "alcalde", "gobernaci", "gobernador", "concejo", "concejal", "asamblea departamental",
        "secretaria de", "plan de desarrollo", "cabildo"],
    "Cortes y Fiscalía": ["fiscalia", "fiscal general", "corte suprema", "corte constitucional", "consejo de estado", "juez",
        "tribunal", "tutela", "sentencia", "imputaci", "condena", "audiencia", "magistrad", "jep\\b", "proceso judicial",
        "carcel", "inpec", "preso", "detencion domiciliaria"],
    "Corrupción y control": ["corrupci", "procuradur", "contralor", "sobrecost", "peculado", "cohecho", "soborno",
        "detrimento", "contrato irregular", "contratacion", "lavado de activos", "malversaci", "investigacion disciplinaria"],
    "Orden público": ["marchas?\\b", "movilizaci", "manifestaci", "orden publico", "hostigamiento", "atentado", "explosivo", "dron", "ataque", "asonada", "bloqueo",
        "estacion de policia", "policia", "ejercito", "militar", "fuerza publica", "granada"],
    "Homicidios y violencia": ["homicid", "asesin", "masacre", "sicari", "balacera", "baleado", "muert", "feminicid",
        "violencia", "apunalad", "cadaver", "disparo", "cuerpo\\b", "cuerpos\\b", "sin vida"],
    "Narcotráfico y crimen": ["narco", "cocaina", "coca\\b", "cultivos de uso ilicito", "incautaci", "extorsi", "banda criminal",
        "crimen organizado", "contrabando", "estupefaciente", "microtrafico", "cartel", "marihuana", "secuestr"],
    "Seguridad ciudadana": ["hurto", "robo", "atraco", "capturad", "captura", "cai\\b", "inseguridad", "delincuen", "fleteo",
        "raponazo", "ladron", "patrullaje", "seguridad ciudadana", "convivencia", "estafa", "fraude", "suplantaci", "ciberdelit"],
    "Grupos armados": ["eln\\b", "disidenci", "farc", "guerrill", "paramilitar", "clan del golfo", "grupo armado", "estado mayor",
        "segunda marquetalia", "autodefensas", "frente ", "cabecilla", "combate", "confinamiento", "desplazamiento"],
    "Paz y víctimas": ["paz\\b", "dialogos", "negociaci", "acuerdo de paz", "cese al fuego", "victima", "reparaci",
        "desminado", "reincorporad", "excombatiente", "comision de la verdad", "unidad de victimas", "desaparecid", "jep\\b"],
    "Derechos humanos y líderes": ["derechos humanos", "lider social", "lideres sociales", "defensor de derechos",
        "defensoria del pueblo", "alerta temprana", "amenaza", "firmante de paz", "reclutamiento", "minas antipersonal"],
    "Mercados y divisas": ["dolar", "trm\\b", "peso colombiano", "bolsa", "acciones", "divisa", "tasa de cambio", "bonos",
        "tes\\b", "banco de la republica", "tasas de interes", "tasa de interes", "credito", "bancos\\b"],
    "Inflación y precios": ["inflaci", "ipc\\b", "precio", "canasta", "tarifa", "gasolina", "acpm", "combustible", "costo de vida",
        "arriendo", "peajes"],
    "Fiscal y comercio": ["tributari", "impuesto", "dian\\b", "fiscal\\b", "deficit", "deuda", "arancel", "exportaci", "importaci",
        "tlc\\b", "presupuesto general", "regla fiscal", "hacienda", "recaudo", "balanza comercial"],
    "Empresas y consumo": ["empresa", "industria", "comercio", "ventas", "consumo de los hogares", "inversi", "utilidades",
        "ganancias", "turismo", "aerolinea", "fenalco", "andi\\b", "pyme", "emprendedores"],
    "Empleo": ["empleo", "desempleo", "tasa de ocupacion", "informal", "dane\\b", "vacantes", "ofertas de trabajo", "contratacion laboral"],
    "Salarios y pensiones": ["salario", "minimo", "pension", "colpensiones", "fondos de pensiones", "prima", "aumento salarial", "cesantias"],
    "Derechos laborales": ["reforma laboral", "trabajador", "laboral", "sindicat", "huelga", "despido", "jornada laboral",
        "horas extra", "recargo", "ministerio del trabajo", "mintrabajo"],
    "Producción agrícola": ["agricult", "agro\\b", "agricola", "cosecha", "cafe\\b", "cafeter", "arroz", "la papa\\b", "papas\\b", "papa (?:pastusa|criolla|capira|sabanera)", "(?:cultivos?|precio|bultos?|kilos?|productores|siembra) de papa\\b", "paper[oa]s?\\b", "platano", "banano",
        "flores", "aguacate", "cacao", "palma", "fertilizante", "cultivo", "caficultor", "productores agricolas", "federacion de cafeteros"],
    "Ganadería y alimentos": ["ganader", "ganado", "leche", "carne", "pollo", "huevo", "fedegan", "pesca", "alimentos",
        "seguridad alimentaria", "abastecimiento"],
    "Tierras y desarrollo rural": ["reforma agraria", "campesin", "tierras", "baldios", "restitucion de tierras",
        "agencia nacional de tierras", "vias terciarias", "zonas de reserva campesina", "desarrollo rural", "sector rural", "mujer rural", "mujeres rurales"],
    "Petróleo y gas": ["petrole", "crudo", "gas natural", "ecopetrol", "fracking", "oleoducto", "pozo", "hidrocarburo", "anh\\b",
        "refineria", "reficar", "perforaci", "exploracion"],
    "Energía eléctrica": ["energia electrica", "electric", "apagon", "racionamiento", "tarifa de energia", "tarifas de energia",
        "epm\\b", "isa\\b", "creg\\b", "hidroelectrica", "hidroituango", "embalse", "cortes de luz", "air-e", "afinia", "enel", "luz\\b"],
    "Minería": ["mineri", "mina\\b", "minas\\b", "carbon", "oro\\b", "esmeralda", "mineria ilegal", "regalias", "cobre", "niquel"],
    "Transición energética": ["transicion energetica", "renovable", "solar", "eolic", "hidrogeno", "paneles", "descarboniz",
        "vehiculo electrico", "carro electrico", "bateria", "parque solar", "energia limpia"],
    "EPS y sistema de salud": ["eps\\b", "supersalud", "reforma a la salud", "reforma de la salud", "intervenid", "nueva eps",
        "adres", "upc\\b", "afiliados", "sistema de salud", "ips\\b", "superintendencia de salud"],
    "Hospitales y atención": ["hospital", "clinica", "urgencias", "paciente", "medico", "enfermer", "cirugia", "uci\\b",
        "atencion en salud", "especialista", "ambulancia", "red hospitalaria"],
    "Medicamentos y vacunas": ["medicament", "farmac", "vacun", "inmuniz", "invima", "desabastecimiento", "dosis", "genericos",
        "cannabis medicinal", "tratamiento"],
    "Salud pública y mental": ["quemad", "polvora", "dengue", "brote", "epidemia", "pandemia", "covid", "sarampion", "malaria", "virus", "contagio",
        "alerta sanitaria", "minsalud", "salud publica", "tuberculosis", "fiebre amarilla", "salud mental", "depresi", "ansiedad",
        "suicid", "psicolog", "cancer", "diabetes", "obesidad", "desnutrici", "nutrici"],
    "Educación superior": ["universi", "icetex", "pregrado", "posgrado", "doctorad", "maestria", "rector", "matricula cero",
        "gratuidad", "educacion superior", "sena\\b", "acreditaci"],
    "Educación básica y media": ["colegi", "escolar", "estudiante", "alumn", "pae\\b", "primaria", "bachiller", "preescolar",
        "jardin infantil", "aula", "calendario academico", "deserci"],
    "Docentes y gremio": ["docent", "maestr", "profesor", "fecode", "magisterio", "escalafon"],
    "Política educativa": ["ministr[ao]s? de educacion", "ministerio de educacion", "mineducacion", "reforma educativa", "ley estatutaria de educacion",
        "financiacion de la educacion", "sistema general de participaciones"],
    "Calidad e innovación": ["pruebas saber", "icfes", "ranking", "calidad educativa", "bilingue", "beca", "educacion virtual"],
    "Niñez, familia y mujeres": ["nino", "nina", "ninos", "ninas", "infancia", "menor de edad", "menores", "icbf", "adolescent",
        "mujer", "mujeres", "genero", "familia", "adulto mayor", "violencia intrafamiliar", "embarazo adolescente"],
    "Migración": ["migrant", "migraci", "venezolan", "refugiad", "permiso por proteccion", "darien", "deportad", "migracion colombia"],
    "Pueblos étnicos": ["indigena", "afrocolombian", "afro\\b", "comunidad negra", "palenquer", "raizal", "rrom", "wayuu",
        "nasa\\b", "embera", "resguardo", "cabildo indigena", "consejo comunitario", "minga"],
    "Pobreza y ayudas sociales": ["pobreza", "subsidio", "renta ciudadana", "transferencias", "ingreso minimo", "comedor",
        "habitante de calle", "prosperidad social", "vulnerable", "hambre"],
    "Movilidad y transporte": ["movilidad", "transmilenio", "metro de", "transporte publico", "trancon", "pico y placa", "taxi",
        "bus\\b", "aeropuerto", "vuelo", "aerocivil", "accidente de transito", "siniestro vial", "motociclist", "bicicleta"],
    "Vías y obras": ["via\\b", "vias\\b", "carretera", "autopista", "tunel", "puente", "obra", "obras", "infraestructura",
        "ani\\b", "invias", "concesion", "4g\\b", "5g de vias", "peaje"],
    "Vivienda y servicios públicos": ["precio de la vivienda", "compra de vivienda", "vivienda", "mi casa ya", "arriendo", "inmobiliari", "acueducto", "agua potable",
        "alcantarillado", "servicios publicos", "gas domiciliario", "basuras", "relleno sanitario", "barrio"],
    "Inteligencia artificial": ["inteligencia artificial", "ia\\b", "chatgpt", "openai", "algoritmo", "machine learning",
        "robot", "automatizaci", "modelo de lenguaje"],
    "Ciberseguridad y datos": ["ciber", "hacke", "datos personales", "privacidad", "filtraci", "ransomware", "malware",
        "phishing", "proteccion de datos", "habeas data"],
    "Innovación y emprendimiento": ["startup", "emprendimiento", "fintech", "unicornio", "capital de riesgo", "billetera",
        "pagos digitales", "criptomoneda", "bitcoin", "blockchain", "ronda de inversion", "innovaci"],
    "Ciencia e investigación": ["ciencia", "cientific", "investigador", "investigaci", "minciencias", "descubrimiento",
        "estudio revela", "especie nueva", "laboratorio", "astronom", "satelite"],
    "Telecomunicaciones": ["5g\\b", "internet", "conectividad", "fibra optica", "mintic", "espectro", "telecomunicacion",
        "operador movil", "cobertura movil", "celular", "aplicaci", "app\\b", "software"],
    "Clima y desastres": ["lluvia", "inundaci", "deslizamiento", "creciente", "sequia", "ola de calor", "la nina", "el nino",
        "ideam", "ungrd", "damnificad", "temporada de lluvias", "tormenta", "huracan", "vendaval", "terremoto", "sismo",
        "temblor", "avalancha", "incendio forestal", "granizada", "emergencia invernal"],
    "Biodiversidad y bosques": ["deforestaci", "biodiversidad", "amazonia", "paramo", "fauna", "flora", "especie", "parques nacionales",
        "conservaci", "bosque", "tala", "jaguar", "humedal", "reserva natural", "cambio climatico", "emisiones"],
    "Contaminación y agua": ["contaminaci", "residuos", "reciclaje", "plastico", "rio\\b", "rios\\b", "calidad del aire",
        "mercurio", "vertimiento", "derrame", "minambiente", "anla\\b", "ecosistema"],
    "Cultura y artes": ["cultura", "cultural", "festival", "carnaval", "museo", "teatro", "danza", "artesan", "patrimonio",
        "exposicion", "arte\\b", "artista", "mincultura"],
    "Música y espectáculos": ["concierto", "music", "cantante", "artista musical", "gira", "album", "cancion", "premios",
        "grammy", "reggaeton", "vallenato", "salsa\\b", "espectaculo"],
    "Cine, televisión y libros": ["cine", "pelicula", "serie\\b", "television", "novela", "libro", "feria del libro", "escritor",
        "filbo", "festival de cine", "netflix", "actor", "actriz", "documental"],
    "Moda y estilo de vida": ["moda", "colombiamoda", "diseñador", "disenador", "pasarela", "belleza", "gastronom", "restaurante",
        "chef", "cocina", "viaje", "turismo", "estilo de vida", "tendencia", "influenciador"],
    "Fútbol": ["futbol", "seleccion colombia", "liga betplay", "gol\\b", "goles", "tecnico", "jugador", "partido de futbol",
        "millonarios", "atletico nacional", "america de cali", "junior de barranquilla", "dimayor", "eliminatoria", "mundial"],
    "Otros deportes": ["ciclismo", "ciclista", "tour de francia", "atletismo", "olimpic", "boxeo", "tenis", "patinaje",
        "levantamiento de pesas", "bmx", "natacion", "deportista", "medalla", "campeon", "juegos", "tour\\b", "vuelta a", "giro de italia", "etapa"],
    "Relaciones exteriores": ["cancilleri", "canciller", "embajad", "relaciones diplomaticas", "visa", "onu\\b", "oea\\b",
        "estados unidos", "union europea", "china", "tratado", "cumbre", "diplomati", "extradici"],
    "Economía global": ["economia mundial", "fed\\b", "reserva federal", "wall street", "aranceles de estados unidos",
        "precio del petroleo", "petroleo brent", "recesion", "fmi\\b", "banco mundial", "mercados internacionales", "opep"],
    "Crisis globales": ["guerra", "iran\\b", "israel", "gaza", "rusia", "ucrania", "medio oriente", "otan\\b", "conflicto internacional", "crisis mundial", "ataque de estados unidos"],
    "Región y vecinos": ["venezuela", "ecuador", "panama", "peru", "brasil", "frontera", "latinoamerica", "america latina",
        "caribe", "mercosur", "comunidad andina"],
    "Religión y fe": ["iglesia", "papa\\b", "religios", "catolic", "evangelic", "obispo", "arzobispo", "sacerdote", "pastor",
        "semana santa", "misa\\b", "fe\\b"],
    "Celebraciones y fechas": ["navidad", "novena", "ano nuevo", "festivo", "puente festivo", "alumbrado", "velitas",
        "dia de la madre", "dia del padre", "halloween", "aniversario", "celebracion", "vacaciones de fin de ano"],
    "Animales y mascotas": ["mascota", "perro", "gato", "maltrato animal", "adopcion de", "veterinari", "animal", "animales"],
    "Consumo y vida diaria": ["consumidor", "black friday", "compras", "descuentos", "supermercado", "precios en tiendas",
        "garantia", "superintendencia de industria"],
    "Historias humanas": ["historia de", "conmovedor", "inspirador", "logro", "sueno de", "le cambio la vida", "hazana", "heroe"],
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
PISO_CATEGORIA = {"Seguridad y orden público": 2, "Paz, conflicto y derechos humanos": 2}
ETIQUETA_CRITICIDAD = {
    1: "1 Informativa", 2: "2 Baja", 3: "3 Media", 4: "4 Alta", 5: "5 Crítica",
}


# Una palabra dura no siempre cuenta un hecho grave. Antes de puntuar se quitan tres casos: lo que se niega («ya no hay
# corrupción», «sin heridos»), lo que se quiere prevenir («evitar muertes») y nombres comunes («deportes de combate»).
# El tablero usa este mismo patrón para corregir lo guardado antes: aquí no van recursos propios de Python.
_DURAS = "|".join(sorted(set(_NIVEL5 + _NIVEL4), key=lambda x: (-len(x), x)))
PATRON_NO_GRAVE = (
    r"\b(?:(?:no (?:hay|hubo|habra|habria|existe|deja|dejo|se reportan?|se registran?|reportan?|queremos)|cero|sin)"
    r"(?: (?:mas|tanta|tantos|tantas|una|un|ninguna|ningun|personas|victimas|casos de|reportes? de|riesgo de|registro de))*"
    r" (?:" + _DURAS + r")[a-z]*(?: ni (?:" + _DURAS + r")[a-z]*)*"
    r"|(?:evitar|evita|evitan|prevenir|previene|previenen|prevencion|protegen?)(?: (?:de|del|la|el|los|las|mas|nuevos|nuevas|"
    r"posibles|futuros|futuras|efectivamente|riesgos? de))* (?:" + _DURAS + r")[a-z]*"
    r"|deportes? de combate|plantas? (?:electricas? )?de emergencia|(?:eps|air-e) intervenidas?|bomberos?)"
)
_RX_NO_GRAVE = re.compile(PATRON_NO_GRAVE)


def calcular_criticidad(titulo, categoria):
    """Puntaje 1 a 5 por reglas. Es una heurística, no un juicio editorial."""
    t = _RX_NO_GRAVE.sub(" ", norm(titulo))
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
    t = _RX_NO_GRAVE.sub(" ", norm(titulo))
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
    "CO-AMA": '(Leticia OR "Amazonas Colombia" OR "Puerto Nariño" OR "gobernación del Amazonas" OR "trapecio amazónico")', "CO-ANT": "(Antioquia OR Medellín)",
    "CO-ARA": "(Arauca OR Saravena OR Tame)", "CO-ATL": "(Atlántico OR Barranquilla OR Soledad)",
    "CO-BOL": '("departamento de Bolívar" OR Cartagena OR Magangué)', "CO-BOY": "(Boyacá OR Tunja OR Sogamoso OR Duitama)",
    "CO-CAL": "(Caldas OR Manizales)", "CO-CAQ": "(Caquetá OR Florencia OR \"San Vicente del Caguán\")",
    "CO-CAS": "(Casanare OR Yopal)", "CO-CAU": "(Cauca OR Popayán OR \"Santander de Quilichao\")",
    "CO-CES": '(Valledupar OR "departamento del Cesar" OR Aguachica)', "CO-CHO": "(Chocó OR Quibdó)",
    "CO-COR": '(Montería OR "Córdoba Colombia" OR Lorica)', "CO-CUN": "(Cundinamarca OR Soacha OR Zipaquirá OR Girardot)",
    "CO-GUA": "(Guainía OR Inírida OR Barrancominas)", "CO-GUV": "(Guaviare OR \"San José del Guaviare\")",
    "CO-HUI": "(Huila OR Neiva OR Pitalito)", "CO-LAG": '("La Guajira" OR Riohacha OR Maicao)',
    "CO-MAG": '(Magdalena OR "Santa Marta" OR Ciénaga)', "CO-MET": '(Villavicencio OR "departamento del Meta" OR Granada Meta)',
    "CO-NAR": "(Nariño OR Pasto OR Tumaco OR Ipiales)", "CO-NSA": '("Norte de Santander" OR Cúcuta OR Catatumbo OR Ocaña)',
    "CO-PUT": "(Putumayo OR Mocoa OR \"Puerto Asís\")", "CO-QUI": "(Quindío OR Armenia)",
    "CO-RIS": "(Risaralda OR Pereira OR Dosquebradas)", "CO-SAP": '("San Andrés" OR Providencia)',
    "CO-SAN": "(Santander OR Bucaramanga OR Barrancabermeja OR Floridablanca)", "CO-SUC": '(Sincelejo OR "departamento de Sucre")',
    "CO-TOL": "(Tolima OR Ibagué OR Espinal)", "CO-VAC": '("Valle del Cauca" OR Cali OR Buenaventura OR Palmira OR Tuluá)',
    "CO-VAU": "(Vaupés OR Mitú OR Carurú OR Taraira)", "CO-VID": '(Vichada OR "Puerto Carreño" OR Cumaribo)',
}

_CAT_DE_SUB = {sub: c for c, subs in CONSULTAS.items() for sub in subs}
_PATS_SUBCAT = {sub: [(p, re.compile(r"\b(?:" + p + ")")) for p in pals] for sub, pals in PALABRAS_SUBCAT.items()}


def _puntos_foco(texto):
    """Puntaje por foco. Una frase pesa el doble que una palabra suelta, y lo que
    aparece al comienzo del titular, donde suele ir el sujeto, pesa 1,5 veces más."""
    corte = max(20, int(len(texto) * 0.4))
    puntos = {}
    for sub, pats in _PATS_SUBCAT.items():
        for pat, rx in pats:
            for m in rx.finditer(texto):
                w = 2.0 if " " in pat.strip() else 1.0
                if m.start() < corte:
                    w *= 2.0
                c = _CAT_DE_SUB[sub]
                puntos[c] = puntos.get(c, 0) + w
    return puntos


def decidir_foco(titulo, foco_consulta=None):
    """Foco principal y, si lo hay, un segundo foco que la noticia también toca.
    La búsqueda que trajo la noticia manda, salvo que el titular apunte con un 30 % más
    de fuerza a otro foco: así "Atentado contra el presidente" va a Seguridad."""
    puntos = _puntos_foco(norm(titulo))
    orden = sorted(puntos, key=puntos.get, reverse=True)
    if foco_consulta in CONSULTAS:
        propio = puntos.get(foco_consulta, 0)
        if orden and orden[0] != foco_consulta and puntos[orden[0]] >= 1.3 * max(propio, 1):
            principal = orden[0]
        elif propio == 0:
            # El titular no dice nada del tema buscado: manda lo que sí dice, si dice algo.
            principal = orden[0] if orden else (clasificar_categoria(titulo) or foco_consulta)
        else:
            principal = foco_consulta
    else:
        principal = orden[0] if orden else None
    if not principal:
        return None, ""
    otros = [f for f in orden if f != principal and puntos[f] >= 0.5 * puntos.get(principal, 1) and puntos[f] >= 2]
    return principal, (otros[0] if otros else "")


def clasificar_categoria(titulo):
    """Foco de un titular que llegó por una búsqueda de departamento o región. None si no encaja."""
    texto = norm(titulo)
    puntos = _puntos_foco(texto)
    if puntos:
        return max(puntos, key=puntos.get)
    # Sin palabras de un tema: los hechos violentos o de emergencia van a Seguridad o a Energía y ambiente.
    if _RX_SEGURIDAD_EXTRA.search(texto):
        return "Seguridad y orden público"
    if _RX_DESASTRE.search(texto):
        return "Ambiente y clima"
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
    # Regionales y especializados sumados el 29 dic 2026.
    "corrillos",
    "chica noticias",
    "periodico virtual",
    "enlace television",
    "impacto tic",
    "santa marta al dia",
    "la nacion (neiva)",
    "pagina10",
    "prensa libre casanare",
    "the archipielago press",
    "lente regional",
    "opinion caribe",
    "a la luz publica",
    "mutante",
    "la lengua caribe",
    "el morichal",
    "marandua stereo",
    "conexion putumayo",
    "la voz del cinaruco",
    "cuestion publica",
    "voragine",
    "verdad abierta",
    "pulzo",
    "guajira news",
    "opa noticias",
    "asuntos legales",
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


# Fuera aunque su nombre parezca de una entidad colombiana:
# - gobiernos de otros países que Google Noticias mezcla (España, Chile y República Dominicana, vistos el 29 dic 2026);
# - la Registraduría: Google Noticias reindexa su archivo y entrega notas de 2015 a 2022 con fecha de hoy
#   (22 en cuatro días). Lo que anuncia de verdad llega por los medios.
_FUENTE_EXCLUIDA = re.compile(r"^ministerio-interior$|republica dominicana|\bmma\b|ministerio del medio ambiente|^registraduria nacional")


def fuente_excluida(fuente):
    return bool(_FUENTE_EXCLUIDA.search(norm(fuente).strip()))


_DIAS_SEM = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"]
_MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
_RX_FECHA_TITULAR = re.compile(r"\b(" + "|".join(_DIAS_SEM) + r")\s+(\d{1,2})\s+de\s+(" + "|".join(_MESES) + r")\b")


def titular_viejo(titulo, publicado):
    """True si el titular nombra un día que no cuadra con la fecha que trae la nota: «domingo 6 de noviembre» no
    existió ni en 2026 ni en los años vecinos, así que la nota es de archivo. Sin fecha en el titular, no opina."""
    m = _RX_FECHA_TITULAR.search(norm(titulo))
    if not m:
        return False
    for a in (publicado.year - 1, publicado.year, publicado.year + 1):
        try:
            d = publicado.replace(year=a, month=_MESES.index(m.group(3)) + 1, day=int(m.group(2)))
        except ValueError:
            continue
        if d.weekday() == _DIAS_SEM.index(m.group(1)) and abs((d - publicado).days) <= 120:
            return False
    return True


def fuente_confiable(fuente):
    f = norm(fuente).strip()
    if not f or fuente_excluida(fuente):
        return False
    return f in FUENTES_VERIFICADAS or bool(_FUENTE_OFICIAL.search(f))


# Canales de YouTube de medios verificados. Su RSS público trae los últimos 15 videos.
# Cada video pasa por las mismas reglas que un titular: tema, gravedad, lugar y fuente.
CANALES_VIDEO = {
    "UC2Xq2PK-got3Rtz9ZJ32hLQ": "Noticias Caracol",
    "UCnr6pbeXJmkNQJ9PSYle7QQ": "Noticias RCN",
    "UCe5-b0fCK3eQCpwS6MT0aNw": "EL TIEMPO",
    "UCFYdMS-M4mRdbxPuErz1CVw": "El Espectador",
    "UCykAfJIwT4VSQDFdRrZ1DXA": "RTVC Noticias",
    "UCUYokk2dJxFZf7NgxTL-ROg": "Blu Radio",
    "UCNAJlRrXYFi8jo889TbxPiw": "Caracol Radio",
    "UCFL53cSDsmpEinezLSleHBA": "Canal 1",
}


# Canales RSS propios de medios verificados. Traen la nota directa y su foto de portada.
# Solo secciones nacionales: lo internacional entra por las búsquedas con impacto en Colombia.
MEDIOS_RSS = [
    ("El Tiempo", "https://www.eltiempo.com/rss/colombia.xml"),
    ("El Tiempo", "https://www.eltiempo.com/rss/justicia.xml"),
    ("El Tiempo", "https://www.eltiempo.com/rss/politica.xml"),
    ("El Tiempo", "https://www.eltiempo.com/rss/economia.xml"),
    ("El Tiempo", "https://www.eltiempo.com/rss/deportes.xml"),
    ("El Tiempo", "https://www.eltiempo.com/rss/cultura.xml"),
    ("El Tiempo", "https://www.eltiempo.com/rss/salud.xml"),
    ("Infobae", "https://www.infobae.com/arc/outboundfeeds/rss/category/colombia/?outputType=xml"),
    ("Semana", "https://www.semana.com/arc/outboundfeeds/rss/category/nacion/?outputType=xml"),
    ("Semana", "https://www.semana.com/arc/outboundfeeds/rss/?outputType=xml"),
    ("Caracol Radio", "https://caracol.com.co/arc/outboundfeeds/rss/?outputType=xml"),
    ("El Colombiano", "https://www.elcolombiano.com/rss/colombia.xml"),
    ("El Heraldo", "https://www.elheraldo.co/arc/outboundfeeds/rss/?outputType=xml"),
    ("El País Cali", "https://www.elpais.com.co/arc/outboundfeeds/rss/?outputType=xml"),
    ("Vanguardia", "https://www.vanguardia.com/arc/outboundfeeds/rss/?outputType=xml"),
    # El Universal: su RSS dejó de actualizarse (100 entradas viejas); se lee su mapa de noticias, más abajo.
    ("La Silla Vacía", "https://www.lasillavacia.com/feed/"),
    # Con el mismo nombre que usa Google Noticias, para que una nota que llega por los dos lados cuente una sola vez.
    ("La Opinión Cúcuta", "https://laopinion.co/rss.xml"),
    # Sumados el 22 dic 2026 para dejar de depender de Google Noticias (ver GUIA.md). Robots.txt revisado: permiten leer.
    ("Diario La Libertad", "https://diariolalibertad.com/rss"),
    ("Diario Occidente", "https://occidente.co/rss"),
    ("Valora Analitik", "https://www.valoraanalitik.com/rss"),
    ("Publimetro Colombia", "https://www.publimetro.co/arc/outboundfeeds/rss/?outputType=xml"),
    ("El Nuevo Siglo", "https://www.elnuevosiglo.com.co/rss.xml"),
    ("Ecos del Combeima", "https://www.ecosdelcombeima.com/rss.xml"),
    ("Boyacá 7 Días", "https://boyaca7dias.com.co/rss"),
    ("Crónica del Quindio", "https://cronicadelquindio.com/feed/"),
    ("Diario del Norte", "https://diariodelnorte.net/rss"),
    ("LA RAZÓN.CO", "https://larazon.co/rss"),
    ("El Frente", "https://www.elfrente.com.co/rss"),
    ("Telemedellín", "https://telemedellin.tv/rss"),
    ("Teleantioquia", "https://www.teleantioquia.co/feed/"),
    # Sumado el 23 dic 2026. Robots.txt revisado: permite leer.
    ("La Patria", "https://www.lapatria.com/rss.xml"),
    # Sumados el 29 dic 2026 con canales.py, que mide cada canal y respeta el robots.txt. Prioridad: regiones que casi no
    # aparecían (Guainía, Vichada, Guaviare, Putumayo, Caquetá, Casanare, San Andrés, Huila, Nariño y Chocó).
    ("Radio Santa Fe", "https://www.radiosantafe.com/feed/"),
    ("El Diario - Noticias Pereira, Colombia y el Mundo", "https://www.eldiario.com.co/feed/"),
    ("Corrillos", "https://corrillos.com.co/rss.xml"),
    ("Chica Noticias", "https://www.chicanoticias.com/feed/"),
    ("Periódico Virtual", "https://periodicovirtual.com/rss/"),
    ("Enlace Televisión", "https://enlacetelevision.com/rss.xml"),
    ("Impacto TIC", "https://impactotic.co/feed/"),
    ("Santa Marta al Día", "https://santamartaaldia.co/feed/"),
    ("Proclama del Pacífico", "https://proclamadelpacifico.com/feed/"),
    ("La Nación (Neiva)", "https://www.lanacion.com.co/feed/"),
    ("Hora 13 Noticias", "https://h13n.com/feed/"),
    ("Página10", "https://pagina10.com/web/feed/"),
    ("Prensa Libre Casanare", "https://prensalibrecasanare.com/rss.xml"),
    ("The Archipielago Press", "https://www.thearchipielagopress.co/feed/"),
    ("BC Noticias Manizales", "https://www.bcnoticias.com.co/feed/"),
    ("Bogota.gov.co", "https://bogota.gov.co/rss.xml"),
    ("Lente Regional", "https://lenteregional.com/feed/"),
    ("La Guajira Hoy", "https://laguajirahoy.com/feed"),
    ("Opinión Caribe", "https://www.opinioncaribe.com/feed/"),
    ("Canal TRO", "https://canaltro.com/feed/"),
    ("Risaraldahoy.com", "https://risaraldahoy.com/feed/"),
    ("A la Luz Pública", "https://www.alaluzpublica.com/feed/"),
    ("Mutante", "https://mutante.org/feed/"),
    ("EL INFORMADOR - Santa Marta, Colombia", "https://www.elinformador.com.co/index.php?format=feed&type=rss"),
    ("La Lengua Caribe", "https://lalenguacaribe.co/feed/"),
    ("Chocó 7 días", "https://choco7dias.com/feed/"),
    ("El Morichal", "https://elmorichal.com/feed/"),
    ("Marandua Stereo", "https://marandua.com.co/feed/"),
    ("Conexión Putumayo", "https://conexionputumayo.com/feed/"),
    ("La Voz del Cinaruco", "https://lavozdelcinaruco.com/feed/"),
    ("Radio Nacional de Colombia", "https://www.radionacional.co/rss.xml"),
    ("CONSULTORSALUD", "https://consultorsalud.com/feed/"),
    ("Cuestión Pública", "https://cuestionpublica.com/feed/"),
    ("Vorágine", "https://voragine.co/feed/"),
    ("Verdad Abierta", "https://verdadabierta.com/feed/"),
    ("Pulzo", "https://www.pulzo.com/rss/google/economia"),  # trae notas de aliados que no están en sus mapas
]

# Mapas de noticias para buscadores (formato Google News): título, fecha, enlace y a veces foto, como un RSS.
# Cada medio los publica en su robots.txt para que los lean. Se aceptan índices de mapas (se toma el más reciente).
# Canales que solo aportan la foto y la dirección de las notas que ya entraron por Google Noticias. No agregan notas:
# Colombia.com publica sobre todo farándula e internacional, y por Google solo entra lo que tiene que ver con el país.
CANALES_SOLO_FOTO = [("Colombia.com", "https://www.colombia.com/rss/")]

MAPAS_NOTICIAS = [
    ("El Espectador", "https://www.elespectador.com/arc/outboundfeeds/news-sitemap/?outputType=xml"),
    ("Blu Radio", "https://www.bluradio.com/content-sitemap-latest.xml"),
    ("La FM", "https://www.lafm.com.co/sitemapnews"),
    ("RTVC Noticias", "https://www.rtvcnoticias.com/sitemap-news.xml"),
    ("Minuto30", "https://www.minuto30.com/sitemap-news.xml"),  # su RSS solo trae 20 notas, menos de una hora
    ("Las2orillas", "https://www.las2orillas.co/news-sitemap.xml"),
    ("LaRepublica.co", "https://www.larepublica.co/sitemapnews"),
    ("Portafolio", "https://www.portafolio.co/sitemap-google-news.xml"),
    # Sumados el 23 dic 2026: los medios grandes que más llegaban solo por Google Noticias. Sus RSS por sección
    # traen 10 notas o están quietos; el mapa de noticias trae todo lo del día. Robots.txt revisado: lo publican y permiten leerlo.
    ("El Tiempo", "https://www.eltiempo.com/sitemap-google-news.xml"),
    ("Noticias RCN", "https://www.noticiasrcn.com/sitemapnews"),
    ("Eluniversal.com.co", "https://www.eluniversal.com.co/arc/outboundfeeds/sitemap-news-index/"),
    ("Vanguardia", "https://www.vanguardia.com/arc/outboundfeeds/sitemap-news-index/"),
    ("Semana", "https://www.semana.com/arc/outboundfeeds/news-sitemap/?outputType=xml"),
    # Regionales (revisado el robots.txt de cada uno el 22 dic 2026: permiten leer y publican el mapa).
    ("El Nuevo Dia (Colombia)", "https://www.elnuevodia.com.co/googlenews.xml"),
    ("El Meridiano", "https://elmeridiano.co/cordoba/sitemap-news.xml"),
    ("El Meridiano", "https://elmeridiano.co/sucre/sitemap-news.xml"),
    # Sumados el 22 dic 2026 (robots.txt revisado: permiten leer y publican el mapa).
    ("hoy diario del magdalena", "https://hoydiariodelmagdalena.com.co/news-sitemap.xml"),
    ("CAMBIO Colombia", "https://cambiocolombia.com/sitemap-news.xml"),
    ("Forbes Colombia", "https://forbes.co/sitemap/news-sitemap.xml"),
    ("Kienyke", "https://www.kienyke.com/sitemap_news.xml"),
    ("Noticiero 90 Minutos", "https://90minutos.co/news-sitemap.xml"),
    ("Tolima Online", "https://www.tolimaonline.com/news-sitemap.xml"),
    # Sumados el 29 dic 2026 con canales.py.
    ("Noticias Caracol", "https://www.noticiascaracol.com/content-sitemap.xml"),
    ("Pulzo", "https://www.pulzo.com/sitemapnews.xml"),  # todo el sitio, sin fotos
    ("Pulzo", "https://www.pulzo.com/rss/new/news/nacion.xml"),  # estos tres sí traen la foto
    ("Pulzo", "https://www.pulzo.com/rss/new/news/economia.xml"),
    ("Pulzo", "https://www.pulzo.com/rss/new/news/mundo.xml"),
    ("HSB Noticias", "https://hsbnoticias.com/sitemap-news.xml"),
    ("Diario del Cauca", "https://www.diariodelcauca.com.co/sitemap-news.xml"),
    ("Guajira News", "https://guajiranews.com/news-sitemap.xml"),
    ("Opa Noticias", "https://opanoticias.com/sitemap.xml"),
    ("Canal 1", "https://canal1.com.co/news-sitemap.xml"),
    ("Cartagena Actualidad", "https://www.cartagenaactualidad.com/sitemapnews"),
    ("City Tv", "https://citytv.eltiempo.com/sitemap-news.xml"),
    ("Asuntos Legales", "https://www.asuntoslegales.com.co/sitemapnews"),
    ("360 Radio", "https://360radio.com.co/news-sitemap.xml"),
    ("Agronegocios", "https://www.agronegocios.co/sitemapnews"),
    ("W Radio", "https://www.wradio.com.co/arc/outboundfeeds/news-sitemap/?outputType=xml"),
]
# Revisados y sin canal directo útil: La Patria (su RSS solo trae avisos y portadas, sin mapa de noticias) y
# Diario del Huila (su robots.txt cierra /feed/ y no publica mapa de noticias). Siguen llegando por Google Noticias.
# Revisados el 29 dic 2026 y sin canal directo útil: El Quindiano, El Olfato, El Cronista, MiOriente, RCN Radio y Telepacífico (no
# publican), Zona Cero, Seguimiento.co y Periódico del Meta (canal quieto), El Pilón y CONtexto ganadero (bloquean la lectura),
# y ColombiaCheck, Ámbito Jurídico, Caquetá al Día y Sucre Noticias (su robots.txt no lo permite). Para repetir la prueba: flujo Canales.
# AS Colombia y ENTER.CO tienen canal, pero traen sobre todo fútbol y entretenimiento de afuera: siguen por Google Noticias.
# Con canal pero sin sumar, porque inundarían el radar de notas que no son de Colombia: Colombia.com (farándula e
# internacional), Bloomberg Línea (toda Latinoamérica) y NTN24 (sobre todo Venezuela). Por Google Noticias solo entra
# lo que tiene que ver con Colombia.

SIN_DUENO = "Dueño sin anotar"

# Grupo dueño de cada medio con canal directo. Sirve para revisar que ningún grupo pese de más.
GRUPO_MEDIO = {
    "El Tiempo": "Casa Editorial El Tiempo", "Infobae": "Infobae (Argentina)", "Semana": "Grupo Gilinski",
    "Caracol Radio": "PRISA", "El Colombiano": "El Colombiano S.A. (regional)", "El Heraldo": "El Heraldo S.A. (regional)",
    "Minuto30": "Minuto30 (regional digital)", "El País Cali": "Grupo de Eduardo Hernández Incháustegui",
    "Vanguardia": "Galvis Ramírez (regional)", "Eluniversal.com.co": "El Universal (regional)",
    "La Silla Vacía": "La Silla Vacía (independiente)", "El Espectador": "Valorem", "Blu Radio": "Valorem",
    "La FM": "Organización Ardila Lülle (RCN)", "RTVC Noticias": "RTVC (medio público)",
    "Las2orillas": "Las2orillas (independiente)", "La Opinión Cúcuta": "Editorial La Opinión (regional)",
    "LaRepublica.co": "Organización Ardila Lülle (RCN)", "Portafolio": "Casa Editorial El Tiempo",
    "El Nuevo Dia (Colombia)": "El Nuevo Día (regional, Tolima)", "El Meridiano": "El Meridiano (regional, Córdoba y Sucre)",
    # Sumados el 22 dic 2026. Sin dueño anotado todavía: no se inventa, se muestran aparte en Método.
    "Telemedellín": "Telemedellín (canal público local)",
    "Teleantioquia": "Teleantioquia (canal público regional)",
    "Noticias RCN": "Organización Ardila Lülle (RCN)",
    "La Patria": SIN_DUENO,
    "Diario La Libertad": SIN_DUENO,
    "Diario Occidente": SIN_DUENO,
    "Valora Analitik": SIN_DUENO,
    "Publimetro Colombia": SIN_DUENO,
    "El Nuevo Siglo": SIN_DUENO,
    "Ecos del Combeima": SIN_DUENO,
    "Boyacá 7 Días": SIN_DUENO,
    "Crónica del Quindio": SIN_DUENO,
    "Diario del Norte": SIN_DUENO,
    "LA RAZÓN.CO": SIN_DUENO,
    "El Frente": SIN_DUENO,
    "hoy diario del magdalena": SIN_DUENO,
    "CAMBIO Colombia": SIN_DUENO,
    "Forbes Colombia": SIN_DUENO,
    "Kienyke": SIN_DUENO,
    "Noticiero 90 Minutos": SIN_DUENO,
    "Tolima Online": SIN_DUENO,
    "Radio Santa Fe": SIN_DUENO,
    "El Diario - Noticias Pereira, Colombia y el Mundo": SIN_DUENO,
    "Corrillos": SIN_DUENO,
    "Chica Noticias": SIN_DUENO,
    "Periódico Virtual": SIN_DUENO,
    "Enlace Televisión": SIN_DUENO,
    "Impacto TIC": SIN_DUENO,
    "Santa Marta al Día": SIN_DUENO,
    "Proclama del Pacífico": SIN_DUENO,
    "La Nación (Neiva)": SIN_DUENO,
    "Hora 13 Noticias": SIN_DUENO,
    "Página10": SIN_DUENO,
    "Prensa Libre Casanare": SIN_DUENO,
    "The Archipielago Press": SIN_DUENO,
    "BC Noticias Manizales": SIN_DUENO,
    "Bogota.gov.co": "Alcaldía de Bogotá (entidad pública)",
    "Lente Regional": SIN_DUENO,
    "La Guajira Hoy": SIN_DUENO,
    "Opinión Caribe": SIN_DUENO,
    "Canal TRO": "Canal TRO (canal público regional)",
    "Risaraldahoy.com": SIN_DUENO,
    "A la Luz Pública": SIN_DUENO,
    "Mutante": SIN_DUENO,
    "EL INFORMADOR - Santa Marta, Colombia": SIN_DUENO,
    "La Lengua Caribe": SIN_DUENO,
    "Chocó 7 días": SIN_DUENO,
    "El Morichal": SIN_DUENO,
    "Marandua Stereo": SIN_DUENO,
    "Conexión Putumayo": SIN_DUENO,
    "La Voz del Cinaruco": SIN_DUENO,
    "Radio Nacional de Colombia": "RTVC (medio público)",
    "CONSULTORSALUD": SIN_DUENO,
    "Cuestión Pública": SIN_DUENO,
    "Vorágine": SIN_DUENO,
    "Verdad Abierta": SIN_DUENO,
    "Noticias Caracol": "Valorem",
    "Pulzo": SIN_DUENO,
    "HSB Noticias": SIN_DUENO,
    "Diario del Cauca": SIN_DUENO,
    "Guajira News": SIN_DUENO,
    "Opa Noticias": SIN_DUENO,
    "Canal 1": SIN_DUENO,
    "Cartagena Actualidad": SIN_DUENO,
    "City Tv": "Casa Editorial El Tiempo",
    "Asuntos Legales": "Organización Ardila Lülle (RCN)",
    "360 Radio": SIN_DUENO,
    "Agronegocios": "Organización Ardila Lülle (RCN)",
    "W Radio": "PRISA",
}

# Medios sin RSS: su mapa del sitio lista las notas recientes. La foto sale de la etiqueta og:image de cada nota
# (la misma que usan las redes sociales). Sus robots.txt permiten este uso: search=yes, use=reference.
FUENTES_SITEMAP = [
    ("Diario del Cauca", "https://www.diariodelcauca.com.co/sitemap.xml"),
    ("Diario del Sur", "https://www.diariodelsur.com.co/sitemap.xml"),
]


# ---------------------------------------------------------------- un medio, un nombre
# Google Noticias entrega el mismo medio con varios nombres. Solo se unen los que son el mismo sin duda: «EL PAÍS» (España)
# y «El País» (Cali), por ejemplo, quedan aparte.
MEDIO_IGUAL = {
    "Revista Semana": "Semana", "EL TIEMPO": "El Tiempo", "ELHERALDO.CO": "El Heraldo", "diariodelsur.com.co": "Diario del Sur",
    "hoy diario del magdalena": "Hoy Diario del Magdalena", "Portafolio.co": "Portafolio", "Eluniversal.com.co": "El Universal (Cartagena)",
    "Canal 1 En vivo": "Canal 1", "agronegocios": "Agronegocios", "consultorsalud": "Consultorsalud", "CONSULTORSALUD": "Consultorsalud",
    "Newsroom RCN Radio": "RCN Radio", "www.rtvc.gov.co": "RTVC Noticias", "RTVC": "RTVC Noticias", "Caracol TV": "Noticias Caracol",
    "EL INFORMADOR - Santa Marta, Colombia": "El Informador (Santa Marta)", "El Diario - Noticias Pereira, Colombia y el Mundo": "El Diario (Pereira)",
    "El Nuevo Dia (Colombia)": "El Nuevo Día (Ibagué)", "LaRepublica.co": "La República (Colombia)", "LA RAZÓN.CO": "La Razón (Montería)",
    "www.floridablanca.gov.co": "Alcaldía de Floridablanca",
}


def medio(nombre):
    """El nombre único de un medio."""
    return MEDIO_IGUAL.get(nombre, nombre)
