# Radar de noticias Colombia: guía de montaje

Resultado: un tablero en Looker Studio con 5 pestañas que se actualiza solo cada hora.

Flujo: Google Noticias RSS, luego Python en GitHub Actions, luego Google Sheets, luego Looker Studio.

## 1. Google Sheet

1. Crea un Google Sheet vacío con el nombre "Radar de noticias".
2. Copia el ID de la URL. Es el texto entre `/d/` y `/edit`.

## 2. Cuenta de servicio de Google

1. Entra a console.cloud.google.com y crea un proyecto.
2. Activa la API "Google Sheets API".
3. En "IAM y administración", "Cuentas de servicio", crea una cuenta.
4. Dentro de la cuenta, "Claves", "Agregar clave", "JSON". Se descarga un archivo.
5. Abre el Sheet, pulsa Compartir y agrega el correo de la cuenta de servicio como Editor. Ese correo está dentro del JSON, en `client_email`.

El archivo JSON es una contraseña. No lo subas al repositorio.

## 3. Repositorio en GitHub

1. Crea un repositorio público llamado `radar-noticias-colombia`.
2. Sube `noticias_etl.py` y `requirements.txt` a la raíz.
3. Crea la ruta `.github/workflows/` y sube dentro `noticias.yml`.
4. En Settings, Secrets and variables, Actions, crea dos secretos:
   - `GOOGLE_CREDENTIALS`: pega el contenido completo del JSON.
   - `SHEET_ID`: pega el ID del Sheet.
5. En la pestaña Actions, abre "Noticias ETL" y pulsa "Run workflow".
6. Revisa el Sheet. Deben aparecer las hojas `NOTICIAS` y `PALABRAS`.

Desde ahí corre sola cada hora. Si el repositorio queda 60 días sin cambios, GitHub pausa las ejecuciones programadas. Basta con volver a activarlas en Actions.

## 4. Looker Studio

1. Crea un informe en lookerstudio.google.com y agrega dos fuentes de datos con el conector de Google Sheets:
   - Hoja `NOTICIAS`.
   - Hoja `PALABRAS`.
2. En la fuente `NOTICIAS` ajusta los tipos de campo:
   - `fecha` como Fecha.
   - `publicado` como Fecha y hora.
   - `hora` como Número.
3. Crea un campo calculado llamado `Titular con enlace`:

   `HYPERLINK(enlace, titulo)`

### Páginas 1 a 4: Educación, Economía, Tecnología, Seguridad

Arma la primera página y duplícala tres veces con Página, Duplicar. En cada copia solo cambia el filtro.

- Filtro de la página: `categoria` igual a la categoría de esa página.
- Control de lista desplegable con `fuente`.
- Tarjeta "Noticias de hoy": registros con `fecha` igual a hoy.
- Serie de tiempo: dimensión `fecha`, métrica Record Count.
- Barras horizontales: dimensión `fuente`, métrica Record Count, las 10 principales.
- Tabla: campo `Titular con enlace`, `fuente` y `publicado`, ordenada por `publicado` descendente.

### Página 5: Radar de tendencias

Esta página compara todo el tablero.

- Barras apiladas por día, con `fecha` y `categoria`.
- Barras de las palabras más repetidas, con la fuente `PALABRAS`, dimensión `palabra` y métrica `conteo`. Agrega un control de lista con `categoria`.
- Mapa de calor con `hora` en filas y `categoria` en columnas. Sirve para ver a qué horas se publica más.
- Tarjeta con el recuento de fuentes distintas.

### Detalles que lo hacen ver bien

- Tema oscuro, con un color por categoría.
- Actualización de datos cada hora en la configuración de la fuente.
- Botón de compartir con enlace público de solo lectura.

## 5. Qué decirle a un reclutador

Con datos reales ya puedes escribir viñetas con cifras verificables, sin tocar información de tu empleo. Por ejemplo: cuántas noticias por día procesa el flujo y cuántas fuentes distintas aparecen. Mira esos números en el tablero antes de escribirlos en el CV.

Nota técnica: el flujo guarda titulares, enlaces y fuentes que entrega Google Noticias. No copia el contenido de los artículos.

## Backend, tablero y pruebas en este repositorio

Desde la etapa 1 todo el código del radar vive aquí, sin secretos:

- `apps_script/`: el backend (`Codigo.gs`, `Correo.gs`) y el tablero ya armado (`Tablero.html`), tal como se pegan en Apps Script.
- `tablero/`: las fuentes del tablero. `python tablero/construir.py` arma `apps_script/Tablero.html`; la versión que muestra el tablero es una huella de las fuentes.
- `pruebas/`: pruebas del ETL, del histórico y del backend. El flujo `pruebas.yml` las corre en cada cambio y también comprueba que el tablero publicado salga de las fuentes y que no haya secretos en el código.

Propiedades del proyecto de Apps Script: `SHEET_ID` (id de la hoja), `GITHUB_TOKEN` (token de grano fino con permiso de Actions solo en este repositorio), `ADMIN_USER` y, si se quiere, `ADMIN_CORREO`.

### Respaldo y restauración

Cada madrugada, entre las 2 y las 5, Apps Script reescribe una de 30 copias fijas de la hoja en el Drive del dueño, así quedan 30 días de historia. Después de copiar vuelve a abrir la copia y comprueba que trae las mismas filas y los mismos totales por foco; el resultado queda en la fila 4 de ESTADO y el vigilante avisa por correo si falla o si pasan 30 horas sin copia. `respaldarAhora()` hace una copia de inmediato desde el editor.

Para restaurar: abre la copia más reciente, haz una copia de ella con el nombre que quieras, y pon su id en la propiedad `SHEET_ID` de Apps Script y en el secreto `SHEET_ID` de GitHub. Comparte la hoja nueva con la cuenta de servicio como editor.

### Histórico comparable

Cada fila del histórico guarda el día en que se pidió a Google Noticias (`capturado`). Una búsqueda que falla no cuenta como cero: si en un día falla más del 30 % de las búsquedas, ese día no se guarda. La tensión usa proporciones y solo suma el volumen total cuando los 28 días de comparación se capturaron con el mismo retraso. El día 1 de cada mes el flujo corre en modo `control`: vuelve a pedir 7 días viejos y publica la diferencia en la hoja CONTROL.
