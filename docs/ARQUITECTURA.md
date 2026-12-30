# Arquitectura del Radar

Un dato recorre siempre el mismo camino: fuente, recolector, almacén, API y tablero. Cada pieza tiene un solo oficio.

## Las dos vías de noticias

| | Vía rápida | Vía completa |
|---|---|---|
| Archivo | `rapido.py` | `noticias_etl.py` |
| Flujo | `rapido.yml` | `noticias.yml` |
| Se lanza | cada 5 minutos, y da dos vueltas separadas por 2 minutos y medio | cada 15 minutos |
| Lee | canales directos de los medios, en paralelo | canales directos, Google Noticias y videos |
| Escribe | agrega filas al final y completa la foto y el enlace de las recientes | agrega, corrige, quita repetidas y depura |
| Latido en ESTADO | fila 10, `rapido` | fila 2, `noticias` |

Las dos clasifican con `catalogos.py` y deciden qué es nuevo con la misma función, `elegir_nuevas`. Pueden escribir a la vez porque la rápida nunca mueve ni borra filas, y antes de completar una foto comprueba que las filas sigan en su sitio. La completa relee la hoja antes de poner fotos, para que cada una caiga en su fila.

La foto llega de tres formas: en el RSS o el mapa del medio, o leyendo la etiqueta `og:image` de la nota (`fotos.py`). La rápida la busca para cada nota nueva, con un tope de 12 segundos; la completa termina lo que falte, con un tope de 90. Se respeta el robots.txt. En la hoja, `ninguna` es «aún sin leer» y `revisada` es «la página no declara una foto propia». Las notas que solo llegan por Google Noticias no traen la dirección del medio: `enlaces.py` busca el mismo titular en la portada y en los mapas del medio, guarda esa dirección y así se les puede leer la foto. Las que no aparecen ahí quedan sin foto.

Google Noticias se lee cada 15 minutos para cumplir lo que el tablero anuncia: que se actualiza cada 30. Una lectura tarda unos 4 minutos y la publicación otros pocos, así que con una cada media hora una nota podía tardar 40. Los canales directos se leen cada 5. Algunas noticias tardan más porque el medio o Google las entregan después, y el tablero lo dice. Si Google empezara a dejar búsquedas sin respuesta, se vuelve a 30.

Una nota que entra primero por Google Noticias llega sin foto. En la vuelta siguiente, dos o tres minutos después, la vía rápida la cruza con el canal del medio y le pone la foto y la dirección.

## Cómo se suma o se quita un medio

El flujo **Canales** (`canales.py`) prueba medios nuevos con el modo `descubrir` y mide los actuales con `revisar`: cuántas notas traen, cuántas entran al radar y cuándo fue la última. Respeta el robots.txt y no escribe en ninguna hoja. Lo que sirve se agrega a `MEDIOS_RSS` o `MAPAS_NOTICIAS` en `catalogos.py`.

Google Noticias a veces reindexa páginas viejas y les pone la fecha de hoy. Por eso la Registraduría y los gobiernos de otros países quedan fuera (`fuente_excluida`), y un titular con un día que no cuadra con el calendario se descarta (`titular_viejo`).

## SECOP

Todo se consulta en vivo desde el navegador, sin pasar por la hoja: ofertas abiertas en `p6dx-8zbt` y contratos firmados en `jbjy-vk9h`. En firmados, la fuente suma y agrupa; al navegador solo llegan los totales. Los contratos de más de 10 billones se tratan como error de digitación de la fuente y no se suman.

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
| Vía completa | Apps Script, `dispararETL`, cada 15 min | horario de GitHub |
| Hechos | el fin de la vía completa | cada 2 horas |
| Histórico y pronóstico | GitHub, 6:17 a. m. | el vigilante de Apps Script |
| Cifras oficiales | GitHub, lunes 8:23 a. m. | a mano |
| Caché del tablero | cada carga con novedades | `calentarCache`, cada 15 min, solo si la vía rápida calla |

`vigilar_` revisa los latidos cada 30 minutos. Si algo se detuvo, lo arranca y avisa por correo si el problema sigue.

## Del dato a la pantalla

La primera pantalla sale de la **vitrina** (`vitrina.py`): una copia de los datos que la vía rápida arma y publica como archivos en GitHub Pages, cada cinco minutos. Llega en menos de un segundo y no gasta el cupo de Apps Script, que solo atiende unas 30 consultas a la vez. Notas y enlaces viajan en archivos separados: los enlaces son la mitad del peso y no hacen falta para pintar.

| Paso | De dónde sale | Si falla |
|---|---|---|
| 1. Pantalla de inicio | vitrina, `n48.json` | API, `datos` |
| 2. Tablero completo | vitrina, `n48.json` y `e48.json` de la misma versión | API, `datos` |
| 3. Lo que llegó en los últimos minutos | API, `datos` con `desde` | la vitrina siguiente, si es más nueva |

La vitrina no se publica si trae muy pocas notas o si la última es vieja. El tablero no la usa si tiene más de 45 minutos.

El tablero abierto pregunta cada minuto si hay filas nuevas y solo baja esas. Las ofertas del SECOP II se leen en vivo de datos.gov.co desde el navegador, sin pasar por el almacén; su atraso es el de la fuente.

Cuando llegan notas y su paquete aún no está armado, la API entrega el anterior y el tablero completa lo que falta a los pocos segundos. Nadie espera a que se arme.

## Qué pasa cuando algo falla

| Falla | Qué hace el sistema |
|---|---|
| Un medio no responde | Lo intenta otra vez, sigue con los demás y lo anota en ESTADO, fila 10 |
| Google Sheets da un error pasajero | Reintenta con esperas de 2 a 30 segundos |
| Una vuelta de la vía rápida se cae | La siguiente se hace igual; el flujo solo marca error si fallan todas |
| Responden pocas búsquedas de Google | La vía completa no escribe, para no sesgar los totales |
| Apps Script no responde | El radar abre con la vitrina y se pone al día con la siguiente |
| Datos Abiertos Colombia no responde | El tablero insiste y, mientras, muestra `secop1.json` y `secop2.json`, las copias que arma `secop.py` cada diez minutos |
| La vitrina no se publica | El tablero usa la API, como antes |
| Un proceso se detiene | `vigilar_` lo arranca y avisa por correo si sigue detenido |
| La conexión del visitante falla | El tablero lo intenta dos veces más antes de avisar |

## Cupo diario de Apps Script

Una cuenta gratuita tiene 90 minutos al día para todos sus activadores. Por eso `calentarCache` ya no arma la caché en cada turno ni recuenta la hoja completa cada 5 minutos: lo hace la vía rápida desde GitHub, que no gasta ese cupo.

## Noticias y En vivo no son lo mismo

| | Noticias | En vivo |
|---|---|---|
| Para | buscar y revisar | estar al tanto |
| Orden | por tema y por cuántos medios la cuentan | por hora de llegada |
| Cuando llega algo | cambia el orden | entra arriba, o espera en un botón si la persona está leyendo |

Lo que alguien sigue en En vivo se guarda solo en su navegador (`rn_sigo`); no pasa por el servidor.

## Tablero, versiones 1.2 a 1.4

- `v42.js`: «N medios» abre cómo contó la noticia cada medio, en orden de publicación.
- `v43.js`: disposición de aplicación para pantallas de menos de 1.000 píxeles.
- `v44.js`: dice hasta qué día llegan los datos en las cuatro vistas del SECOP y en el letrero de arriba; revisa la base oficial cada 5 minutos.
- `v45.js`: corrige en lo ya guardado las palabras duras que no son un hecho grave. El patrón es `PATRON_NO_GRAVE`, de `catalogos.py`, y lo usan el recolector y el tablero.
- `v46.js`: escribe el periodo con fecha y hora de inicio y de fin.
- `v41.js`, En vivo: tema y foto por fila.
- `v47.js`: filtro «Temas» en la fila de filtros, con el mismo panel de «Medios», guardado en el navegador.
- `v48.js`: vista «Ofertas SECOP I» (datos.gov.co, f789-7hwg). Esa base no trae fecha de cierre.
- El radar no tiene cuentas, claves ni administración. El servidor solo entrega un pase de visitante de 12 horas, que el tablero renueva solo.
- La campana lleva a «En vivo», donde cada quien sigue temas en su propio navegador.
- `v49.js`: la página no se mueve al actualizarse. Espera a que termine el desplazamiento y conserva lo que se está leyendo.
- `v50.js`: vista «Medios». Podio y top 10 con el logo de cada medio, cuatro datos rápidos, quién dio primero las noticias más contadas y la tabla completa. El logo es el ícono que publica cada sitio, pedido al servicio de íconos de Google; si falta, quedan las iniciales. Cuenta cuánto publica cada medio, su ritmo y quién da la noticia primero, según la hora que declara cada uno. No compiten las notas sin hora, las entidades públicas, los empates ni lo que nadie más contó en seis horas.
