# Cómo replicar el Radar para otro país o sector

El radar está armado para que todo lo que cambia de un caso a otro viva en un solo lugar.
Para montarlo en otro país, otra región o un sector puntual, solo se tocan estos puntos.

## 1. Qué se mide: `catalogos.py`

| Sección | Para qué sirve | Qué cambiar |
|---|---|---|
| `CONSULTAS` | Búsquedas en Google Noticias por tema y subtema, para las noticias en vivo | Los temas y las frases de búsqueda |
| `TEMAS_REGIONALES` y `GRUPOS_CIUDADES` | Cobertura por ciudades | Las ciudades principales |
| `PALABRAS_SUBCAT`, reglas de gravedad y tono | Cómo se clasifica cada titular | Vocabulario del país o del sector |
| `DEPARTAMENTOS`, `CIUDADES` | Ubicación de cada noticia en el mapa | La división territorial y sus coordenadas |
| `GDELT_PAIS`, `GDELT_IDIOMA` | Fuente del histórico y del pronóstico | Código FIPS del país y el idioma |
| `TERMINOS_GDELT`, `DEPTO_GDELT` | Términos con los que se cuenta cada tema y cada región en GDELT | Los mismos temas, en palabras de al menos 4 letras |

## 2. Dónde se guarda: secretos del repositorio

- `GOOGLE_CREDENTIALS`: la cuenta de servicio con acceso a la hoja.
- `SHEET_ID`: la hoja de destino. El ETL crea solo las pestañas NOTICIAS, PALABRAS, HISTORICO, PRONOSTICO e INDICADORES.

## 3. Cuándo corre: `.github/workflows`

- `noticias.yml`: noticias en vivo cada 30 minutos.
- `historico.yml`: histórico, tensión y pronóstico una vez al día. La primera vez trae 90 días.

## 4. Quién lo ve: Apps Script

En `Codigo.gs` cambie `SHEET_ID` y la lista `CATS` para que coincida con los temas de `catalogos.py`.
En el tablero, la lista `CATS` y los colores `COL` deben tener los mismos temas.

## Qué no hay que tocar

- El cálculo del pronóstico y del índice de tensión en `historico.py`. Funciona con cualquier serie diaria.
- Las cuatro vistas del tablero. Se arman solas con los temas y las regiones que existan en los datos.
- La seguridad: verificación contra robots, límites de intentos, sesiones firmadas y política de datos.
