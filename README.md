# Radar Noticias Colombia

Tablero público y gratuito que muestra qué está pasando en Colombia según los medios verificados, junto a la contratación pública del SECOP I y el SECOP II, siempre con la fecha de los datos. Se actualiza cada 30 minutos, aunque algunas noticias tardan más porque el medio las entrega después, y no pide cuenta.

**Ver el radar:** https://andrespalma1097-debug.github.io/radar/

Sin ideología ni partido. El radar cuenta, ubica y enlaza la fuente. Varias notas que cuentan el mismo suceso valen como una sola noticia.

![Resumen del radar](docs/capturas/resumen.jpg)

## Qué hace

1. **Lee** cada 5 minutos los canales públicos (RSS y mapas del sitio) de medios de una lista verificada que está en el código, y cada 15, Google Noticias. Así cumple la actualización de 30 minutos que anuncia.
2. **Agrupa** las notas del mismo suceso en una noticia única, con una regla fija y pública (`historias.py`).
3. **Ordena** cada noticia por tema, subtema, departamento, municipio y nivel de gravedad.
4. **Muestra** todo en ocho vistas que comparten los filtros de lugar, tema, medio y periodo: Resumen, En vivo, Por tema, Noticias, Resumen SECOP, Ofertas SECOP II, Ofertas SECOP I y Contratos firmados.
5. **Guarda** cada día cerrado en la rama `archivo` y resume cada año, así se puede mirar 2026, 2027 y los que sigan (`archivo.py`). Las notas de octubre a comienzos de diciembre de 2026, de antes de que existiera el radar, se recuperaron de los archivos abiertos de [GDELT Project](https://www.gdeltproject.org/) (`recuperar.py`).

Además cuenta hechos medibles de Seguridad y Ambiente (un homicidio contado por diez medios es un solo hecho), los pone al lado de las cifras oficiales de la Policía Nacional y pronostica el volumen de los próximos 7 días.

Todo corre sin IA y sin costo: GitHub Actions, Google Sheets, Apps Script y GitHub Pages.

## Cómo fluyen los datos

```mermaid
flowchart LR
  subgraph F["Fuentes públicas"]
    GN[Google Noticias]
    RSS[RSS y mapas del sitio<br/>de medios verificados]
    PN[Policía Nacional<br/>datos.gov.co]
    SC[SECOP I y II<br/>datos.gov.co]
  end
  subgraph G["GitHub Actions"]
    RA[rapido.py<br/>cada 5 min]
    ETL[noticias_etl.py<br/>cada 15 min]
    HE[hechos.py]
    HI[historico.py<br/>diario]
    OF[oficial.py<br/>semanal]
    CA[calentar.py]
  end
  GS[(Google Sheets<br/>almacén)]
  DB[("hechos.sqlite<br/>versión datos")]
  AS[Apps Script<br/>API y caché]
  WEB[Tablero<br/>GitHub Pages]

  GN --> ETL
  RSS --> RA --> GS
  RSS --> ETL
  ETL --> GS
  GS --> HE --> GS
  HE --> DB
  GN --> HI --> GS
  PN --> OF --> GS
  RA --> CA
  ETL --> CA --> AS
  GS --> AS --> WEB
  SC -->|en vivo desde el navegador| WEB
```

| Capa | Qué guarda o hace |
|---|---|
| Extracción | Búsquedas con reintentos y revisión de robots.txt de cada medio. Una búsqueda que falla nunca cuenta como cero. |
| Transformación | Limpieza, clasificación por reglas públicas, ubicación con reglas de ambigüedad y agrupación en noticias únicas. |
| Carga | Escritura en Sheets con reintentos ante errores pasajeros. Si la carga sale incompleta se detiene en vez de sesgar totales. |
| Respaldo | 30 copias diarias de la hoja con verificación de filas y totales; la base de hechos con copia diaria y mensual. |
| Calidad | El motor de hechos combina reglas de texto y un clasificador ajustado y medido con 3.200 titulares etiquetados (`modelo.py`, Python puro). Precisión y cobertura se miden a ciegas con titulares nuevos (metas: 95 % y 85 %). |

## Capturas

| Análisis de noticias | Contratación pública |
|---|---|
| ![Análisis](docs/capturas/analisis.jpg) | ![SECOP](docs/capturas/contratacion.jpg) |

## Calidad y seguridad

- Más de 190 pruebas de Python y las del backend corren en cada cambio (`pruebas.yml`), junto con una búsqueda de secretos y una comprobación de que el tablero publicado sale de sus fuentes.
- Acciones de GitHub fijadas por commit y sin credenciales persistentes.
- Lo que está en Apps Script es idéntico byte a byte a `apps_script/`. Cómo comprobarlo está en `GUIA.md`.
- Solo se guardan titulares, enlaces y medios. Nunca el contenido de los artículos.

## Documentación

- [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md): las dos vías, las capas del almacén y quién arranca cada proceso.
- [`GUIA.md`](GUIA.md): montaje completo, flujos, secretos, publicación y respaldo.
- [`REPLICAR.md`](REPLICAR.md): cómo llevar el radar a otro país o sector.

## Autor

Andrés Palma, analista de información y datos.
