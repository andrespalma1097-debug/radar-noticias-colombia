# Arquitectura del Radar

Un dato recorre siempre el mismo camino: fuente, recolector, almacén, API y tablero. Cada pieza tiene un solo oficio.

## Las dos vías de noticias

| | Vía rápida | Vía completa |
|---|---|---|
| Archivo | `rapido.py` | `noticias_etl.py` |
| Flujo | `rapido.yml` | `noticias.yml` |
| Se lanza | cada 5 minutos, y da dos vueltas separadas por 2 minutos y medio | cada 30 minutos |
| Lee | canales directos de los medios, en paralelo | canales directos, Google Noticias y videos |
| Escribe | solo agrega filas al final | agrega, corrige, quita repetidas y depura |
| Latido en ESTADO | fila 10, `rapido` | fila 2, `noticias` |

Las dos clasifican con `catalogos.py` y deciden qué es nuevo con la misma función, `elegir_nuevas`. Pueden escribir a la vez porque la rápida nunca mueve ni pisa filas. La completa relee la hoja antes de poner fotos, para que cada una caiga en su fila.

Google Noticias se queda cada 30 minutos a propósito: pedirle más seguido arriesga un bloqueo.

## Capas del almacén

| Capa | Dónde | Qué guarda | Cuánto dura |
|---|---|---|---|
| Caliente | hoja NOTICIAS | cada nota con tema, lugar, gravedad y tono | 21 días |
| Resumen | hojas HISTORICO, INDICADORES, PRONOSTICO, TITULARES, PALABRAS | series diarias y listas ya calculadas | permanente o según la hoja |
| Referencia | hojas CATALOGO y CONTROL | temas, colores y control de captura | permanente |
| Hechos | `hechos.sqlite`, en la versión `datos` | hechos, evidencia, historial y corridas | permanente, con copias diarias y mensuales |
| Operación | hoja ESTADO | última corrida de cada proceso | solo la última |

## Quién arranca cada proceso

| Proceso | Lo arranca | Respaldo |
|---|---|---|
| Vía rápida | Apps Script, `dispararRapido`, cada 5 min | horario de GitHub |
| Vía completa | Apps Script, `dispararETL`, cada 30 min | horario de GitHub |
| Hechos | el fin de la vía completa | cada 2 horas |
| Histórico y pronóstico | GitHub, 6:17 a. m. | el vigilante de Apps Script |
| Cifras oficiales | GitHub, lunes 8:23 a. m. | a mano |
| Caché del tablero | cada carga con novedades | `calentarCache`, cada 5 min |

`vigilar_` revisa los latidos cada 30 minutos. Si algo se detuvo, lo arranca y avisa por correo si el problema sigue.

## Del dato a la pantalla

El tablero abierto pregunta cada minuto si hay filas nuevas y solo baja esas. Las ofertas del SECOP II se leen en vivo de datos.gov.co desde el navegador, sin pasar por el almacén; su atraso es el de la fuente.
