# Radar Noticias Colombia: guía de montaje

Resultado: un tablero público y gratuito de noticias y contratación pública (SECOP I y II) que se actualiza cada 30 minutos. No pide cuenta para verlo.

Flujo: medios verificados, luego Python en GitHub Actions, luego Google Sheets, luego Apps Script, luego la página en GitHub Pages.

La primera versión usaba Looker Studio. Desde la etapa 1 el tablero es propio: se arma en `apps_script/Tablero.html`. Desde la v0.70 la página lo sirve GitHub Pages como `radar/tablero.txt`: al cambiar el tablero, copia ese archivo al repositorio de la página.

## 1. Qué hay en este repositorio

| Carpeta o archivo | Qué hace |
|---|---|
| `noticias_etl.py` | Lee Google Noticias, los canales RSS y los mapas del sitio de los medios verificados. Clasifica, ubica, agrupa y escribe en la hoja. |
| `catalogos.py` | Todo lo que se mide: consultas, temas, lugares, medios verificados y sus dueños. |
| `historias.py` | La regla única que une notas del mismo suceso en una sola noticia. |
| `hechos.py` | Motor de hechos de Seguridad y Ambiente. Publica `hechos.sqlite`. |
| `historico.py` | Histórico diario, índice de tensión y pronóstico. |
| `oficial.py` | Cifras de la Policía Nacional (SIEDCO) en datos.gov.co. |
| `banco.py` | Banco de titulares etiquetados para medir el motor de hechos. |
| `calentar.py` | Deja listos los datos del tablero apenas termina cada carga. |
| `apps_script/` | El backend (`Codigo.gs`, `Correo.gs`), el tablero armado (`Tablero.html`) y el manifiesto (`appsscript.json`). |
| `tablero/` | Las fuentes del tablero. `python3 tablero/construir.py` arma `apps_script/Tablero.html`. |
| `pruebas/` | Pruebas del ETL, del motor de hechos, del histórico y del backend. |

## 2. Google Sheet y cuenta de servicio

1. Crea un Google Sheet vacío. Copia su ID: el texto entre `/d/` y `/edit` en la URL.
2. En console.cloud.google.com crea un proyecto y activa "Google Sheets API".
3. En "IAM y administración", "Cuentas de servicio", crea una cuenta. En "Claves", "Agregar clave", "JSON".
4. Comparte la hoja con el correo de la cuenta de servicio (`client_email` del JSON) como Editor.

El JSON es una contraseña. Nunca va en el repositorio ni en un chat.

El ETL crea solo sus hojas: NOTICIAS, PALABRAS, CATALOGO, ESTADO, HISTORICO, PRONOSTICO, INDICADORES, CONTROL, HECHOS, OFICIAL y CALIDAD. Las hojas INVITADOS y ACCESOS_LOG las crea Apps Script y tienen datos personales: no se leen ni se descargan.

Apps Script crea además dos hojas sin datos personales, cada 5 minutos desde `calentarCache`:

- **NOTAS_DIA**: notas por día, tema y grupo (sin entretenimiento). Cada cifra queda en el máximo visto, así no baja cuando NOTICIAS borra lo de más de 21 días. Los días anteriores a NOTICIAS vienen de la muestra del HISTORICO y quedan marcados como `muestra`. Es la única fuente del gráfico «Notas por día» del tablero y del contador de la hoja de vida (acción `cifras`).
- **ARCHIVO**: una fila por día cerrado con sus notas comprimidas en el mismo formato de `datos`, partidas en trozos de 45.000 caracteres. Con ella el tablero mira cualquier rango de fechas pasado (botón «Fechas», acción `archivo`, hasta 31 días por consulta). El archivo empieza el 7 de diciembre de 2026, el día más viejo que quedaba en NOTICIAS.

La hoja crece cerca de 1 MB por día, así que no sirve para guardar años. El flujo `archivo.yml` (3:37 y 10:37 a. m.) copia cada día cerrado a la rama `archivo` y arma `anios/AAAA.json` y `contratos/AAAA.json`. El tablero lee de ahí «El año en el radar», las fechas pasadas y los contratos por año; si un día no está, lo pide a la hoja. La rama tiene un solo commit que se reemplaza. Para retirar un titular, bórralo del día en `dias/`, y de `resumen/` y `anios/` si aparece, y publica la rama con ese mismo commit reemplazado. Los años empiezan el 9 de diciembre de 2026, primer día con todas las notas. La hoja conserva los últimos 45 días: `podar35_` quita los anteriores solo si la copia de GitHub se abre y trae todas las notas. `revisarCopias35`, desde el editor, compara cada día sin borrar nada. Hay una segunda copia por mes en la versión `archivo-notas`. Antes del 9 de diciembre el radar no existía: el histórico de esos días contó notas de una búsqueda y no guardó los titulares (`cifras.json` y `titulares.json`). Para tenerlas completas, `recuperar.py` lee los archivos abiertos de GDELT Project, que se deben citar, y suma las notas de los medios verificados; no son las mismas que se contaron. `indice.json` anota en `recuperados` cuántas hay por día. Se corre a mano desde Actions, flujo «Archivo por año», con fecha inicial y final.

## 3. Repositorio y secretos

En Settings, Secrets and variables, Actions, crea dos secretos:

- `GOOGLE_CREDENTIALS`: el contenido completo del JSON.
- `SHEET_ID`: el ID de la hoja.

Todos los flujos usan solo esos dos secretos. Cada flujo fija sus acciones por commit (`actions/checkout` v6.1.0 y `actions/setup-python` v6.3.0, ambas en Node 24) y usa `persist-credentials: false`.

## 4. Cuándo corre cada flujo

La vía rápida (`rapido.yml`) corre cada 5 minutos y la completa (`noticias.yml`) cada 15. El detalle está en `docs/ARQUITECTURA.md`.

| Flujo | Cuándo | Qué hace |
|---|---|---|
| `noticias.yml` | cada 15 minutos, desde Apps Script; GitHub queda de respaldo | ETL en vivo y luego `calentar.py` |
| `hechos.yml` | al terminar el ETL, y cada 2 horas de respaldo | Arma los hechos y publica `hechos.sqlite` en la versión «datos», con una copia diaria y otra mensual |
| `archivo.yml` | 3:37 y 10:37 a. m. de Bogotá | Días cerrados y resumen por año, en la rama `archivo` |
| `historico.yml` | 6:17 a. m. de Bogotá, y el día 1 de cada mes en modo control | Histórico, tensión y pronóstico |
| `oficial.yml` | lunes 8:23 a. m. de Bogotá | Cifras oficiales por mes y departamento |
| `banco.yml` | a mano | Exporta, revisa o evalúa el banco de titulares |
| `agrupacion.yml` | a mano | Mide cuánto agrupa la regla de historias |
| `pruebas.yml` | en cada cambio | Pruebas, tablero igual a sus fuentes y búsqueda de secretos |

Si el repositorio queda 60 días sin cambios, GitHub pausa los flujos programados. Se reactivan en la pestaña Actions.

### Qué tan blindada está la carga

- Cada búsqueda de Google Noticias se reintenta si llega vacía o con error. Una búsqueda que falla no cuenta como cero.
- Si falla más de lo tolerado, la carga se detiene en vez de escribir totales incompletos. La siguiente ejecución lo intenta de nuevo.
- Las escrituras a Sheets se reintentan solas ante errores pasajeros (cuota 429, 5xx, cortes de red), con esperas que suman unos 67 segundos, muy por debajo del tope del flujo.
- Antes de leer el canal de un medio se revisa su robots.txt. Si no lo permite, no se lee.
- Los enlaces de Google Noticias nunca se decodifican con servicios internos de Google.

### Google Noticias: excepción temporal al robots.txt

El robots.txt de news.google.com no permite leer `/rss/search`. Es la única fuente que el radar lee sin ese permiso. Se mantiene por ahora porque el 22 de diciembre de 2026 traía el 54 % de las noticias (7.756 de 14.278 en 7 días): apagarla de golpe dejaría el radar casi vacío.

El plan para cerrarla:

1. Sumar el canal directo (RSS o mapa de noticias) de cada medio verificado que lo tenga y cuyo robots.txt lo permita. Están en `MEDIOS_RSS`, `MAPAS_NOTICIAS` y `FUENTES_SITEMAP` de `catalogos.py`.
2. Medir cada día qué parte de las noticias llega solo por Google Noticias. Sale en la hoja ESTADO, fila `google`. Desde el 30 de diciembre de 2026 esa cifra baja también porque `enlaces.py` cambia el enlace de Google por el del medio cuando encuentra el mismo titular en su portada: una nota así se descubrió por Google. Antes de apagar la fuente hay que comprobar que esos medios ya tengan canal directo.
3. Cuando esa parte baje del 20 %, apagar Google Noticias en `noticias_etl.py` y en `historico.py`.

YouTube ya no se lee: su robots.txt cierra `/feeds/videos.xml`.

Cómo se cruza una nota de Google con la del medio: mismo titular normalizado y mismo medio (`clave_nota` en `noticias_etl.py`). Si coinciden, la fila guarda el enlace directo y deja de contar como «solo Google». Por eso ayudan tres cosas, sumadas el 23 de diciembre de 2026:

- Leer el mapa de noticias completo de los medios grandes (El Tiempo, Noticias RCN, El Universal, Vanguardia, Semana). Sus RSS por sección traen 10 notas o están quietos.
- Leer hasta 600 notas por mapa: un medio grande publica más de 300 en 36 horas.
- Quitar la firma «… | El Colombiano» que Google deja en algunos titulares y tratar «El País» de Google como «El País Cali».

Sin cruce por ahora: La FM e Infobae (casi ninguno de sus titulares en Google aparece igual en sus canales) y Noticias Caracol (no publica RSS ni mapa de noticias).

## 5. Apps Script

1. Crea un proyecto de Apps Script independiente en tu Drive.
2. Pega `apps_script/Codigo.gs`, `apps_script/Correo.gs` y `apps_script/Tablero.html` con esos mismos nombres. En "Configuración del proyecto" activa "Mostrar el archivo de manifiesto" y pega `apps_script/appsscript.json`.
3. Propiedades del proyecto: `SHEET_ID`, `GITHUB_TOKEN` (token de grano fino con permiso de Actions solo en este repositorio) y, si se quiere, `ADMIN_CORREO` para recibir los avisos del sistema. El resto de propiedades las crea el propio código.
4. Implementar, Nueva implementación, App web. Ejecutar como: yo. Acceso: cualquiera.
5. Para publicar un cambio sin cambiar la URL: Implementar, Administrar las implementaciones, Editar, Versión, Nueva versión, Implementar.

### Cómo comprobar que lo publicado es igual al repositorio

El repositorio es la única fuente. Después de cada publicación:

1. Exporta el proyecto desde Drive con el tipo `application/vnd.google-apps.script+json`. Trae cada archivo con su nombre y su texto.
2. Compara byte a byte cada archivo con su par en `apps_script/` (`cmp`). Deben ser idénticos.
3. Abre la página pública y revisa que el pie diga la misma versión que `tablero/Tablero.src.html`.

Nunca se edita el tablero directo en Apps Script. Se cambia en `tablero/`, se arma con `construir.py` y se pega el resultado.

## 6. Pruebas antes de cada cambio

```
python3 tablero/construir.py
python3 -m pytest -q pruebas
node pruebas/backend.test.js
```

Las tres deben pasar. `pruebas.yml` repite lo mismo en GitHub y además falla si `apps_script/Tablero.html` no sale de las fuentes o si aparece algo con forma de secreto.

## 7. Versiones del tablero

Cada cambio del tablero sube la versión del pie (por ejemplo v0.66 y v0.67) y va en un archivo `tablero/vNN.js` con un sufijo propio, para que nada choque con lo anterior. El título del pie lleva la huella de las fuentes con que se armó.

- v0.66: ondas de fondo de lado a lado, más visibles y con los bordes desvanecidos.
- v0.90: rediseño completo. Menú al lado, resumen en una pantalla, azul pastel, y tres entradas: Noticias, SECOP o todo.
- v0.67: el repositorio vuelve a ser la única fuente; el texto de metas de calidad y el manifiesto quedan versionados.

## 8. Qué decirle a un reclutador

Con datos reales puedes escribir viñetas con cifras verificables: cuántas notas procesa el flujo por día, cuántos medios distintos aparecen y cuántas noticias únicas quedan después de agrupar. Mira esos números en el tablero antes de escribirlos en el CV.

Nota técnica: el flujo guarda titulares, enlaces y medios. No copia el contenido de los artículos.

## Respaldo y restauración

Cada madrugada, entre las 2 y las 5, Apps Script reescribe una de 30 copias fijas de la hoja en el Drive del dueño, así quedan 30 días de historia. Después de copiar vuelve a abrir la copia y comprueba que trae las mismas filas y los mismos totales por foco; el resultado queda en la fila 4 de ESTADO y el vigilante avisa por correo si falla o si pasan 30 horas sin copia. `respaldarAhora()` hace una copia de inmediato desde el editor.

Para restaurar: abre la copia más reciente, haz una copia de ella con el nombre que quieras, y pon su id en la propiedad `SHEET_ID` de Apps Script y en el secreto `SHEET_ID` de GitHub. Comparte la hoja nueva con la cuenta de servicio como editor.

La base de hechos tiene su propio respaldo: la versión «datos» del repositorio guarda `hechos.sqlite`, una copia por día del mes y una copia mensual.

## Histórico comparable

Cada fila del histórico guarda el día en que se pidió a Google Noticias (`capturado`). Una búsqueda que falla no cuenta como cero: si en un día falla más del 30 % de las búsquedas, ese día no se guarda. La tensión usa proporciones y solo suma el volumen total cuando los 28 días de comparación se capturaron con el mismo retraso. El día 1 de cada mes el flujo corre en modo `control`: vuelve a pedir 7 días viejos y publica la diferencia en la hoja CONTROL.
