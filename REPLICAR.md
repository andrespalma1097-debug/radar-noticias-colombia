# Cómo replicar el Radar para otro país o sector

El radar está armado para que todo lo que cambia de un caso a otro viva en un solo lugar.
Para montarlo en otro país, otra región o un sector puntual, solo se tocan estos puntos. El montaje paso a paso está en `GUIA.md`.

## 1. Qué se mide: `catalogos.py`

| Sección | Para qué sirve | Qué cambiar |
|---|---|---|
| `GRUPOS`, `COLOR_GRUPO` y `CONSULTAS` | Temas, subtemas y búsquedas en Google Noticias, para las noticias en vivo y para el histórico | Los temas y las frases de búsqueda |
| `TEMAS_REGIONALES`, `GRUPOS_CIUDADES` y `CONSULTAS_DEPTO` | Cobertura por ciudades y departamentos | Las ciudades y regiones principales |
| `PALABRAS_SUBCAT`, `PISO_CATEGORIA` y `ETIQUETA_CRITICIDAD` | Cómo se clasifica cada titular y su nivel de gravedad | Vocabulario del país o del sector |
| `DEPARTAMENTOS`, `CIUDADES` y `PAISES` | Ubicación de cada noticia en el mapa | La división territorial y sus coordenadas |
| `FUENTES_VERIFICADAS` | La lista pública de medios que pueden entrar | Los medios verificados del país |
| `MEDIOS_RSS`, `MAPAS_NOTICIAS` y `FUENTES_SITEMAP` | Canales que se leen directo, además de Google Noticias | Los canales públicos de esos medios |
| `GRUPO_MEDIO` | El dueño de cada medio, que Método muestra para que se vea que ningún grupo domina | Los grupos dueños |

Los patrones de hechos de `hechos.py` y las fuentes oficiales de `oficial.py` son propios de Colombia. En otro país se cambian o se apagan sus flujos.

## 2. Dónde se guarda: secretos del repositorio

- `GOOGLE_CREDENTIALS`: la cuenta de servicio con acceso a la hoja.
- `SHEET_ID`: la hoja de destino. Los scripts crean solos sus pestañas.

## 3. Cuándo corre: `.github/workflows`

- `rapido.yml`: canales directos de los medios cada 5 minutos.
- `noticias.yml`: vía completa cada 15 minutos, con Google Noticias.
- `hechos.yml`: motor de hechos después de cada carga.
- `historico.yml`: histórico, tensión y pronóstico una vez al día. La primera vez reconstruye 60 días con las mismas consultas de `CONSULTAS`; después solo refresca los últimos 3.
- `oficial.yml`: cifras oficiales cada lunes.
- `pruebas.yml`: pruebas en cada cambio.

El horario de cada uno está en `GUIA.md`.

## 4. Quién lo ve: Apps Script y el tablero

- El ID de la hoja va en la propiedad `SHEET_ID` del proyecto de Apps Script, no en el código.
- Los temas y sus colores salen de la hoja CATALOGO, que escribe el ETL desde `catalogos.py`. El tablero no tiene una lista propia que mantener.
- Los textos y vistas del tablero se cambian en `tablero/` y se arman con `python3 tablero/construir.py`.

## Qué no hay que tocar

- La regla que une notas del mismo suceso en `historias.py`. En otro país de habla hispana sirve tal cual; en otro idioma solo cambia la lista de palabras vacías `VACIAS`.
- El cálculo del pronóstico y del índice de tensión en `historico.py`. Funciona con cualquier serie diaria.
- Las cinco pestañas del tablero: Gráficos noticias, Resúmenes, Noticias, Gráficos SECOP y Ofertas SECOP. Se arman solas con los temas y las regiones que existan en los datos. Las dos de SECOP son de Colombia; en otro país se ocultan o se cambian por su portal de contratación.
- La seguridad: verificación contra robots, reintentos que nunca cuentan una falla como cero, límites de intentos, sesiones firmadas y política de datos.
