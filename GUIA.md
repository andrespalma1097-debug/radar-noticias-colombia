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
