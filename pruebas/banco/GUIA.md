# Guía de etiquetado del banco de titulares

El banco empezó con 1.500 titulares de Seguridad y orden público y de Ambiente y clima, tomados de la hoja NOTICIAS con una muestra fija. Las filas 1 a 1.000 salieron de `banco.py exportar` el 12 de diciembre de 2026. Las filas 1.001 a 1.500 son noticias publicadas desde el 13 de diciembre que no estaban en el banco; sus id están en `ampliacion_20261223.txt` y `banco.py ampliar` las copia a la hoja. Los titulares están solo en la hoja privada BANCO; aquí se guardan las etiquetas por número de fila y los id.

Las etiquetas las puso Claude, leyendo cada titular sin ver lo que respondía el motor: las filas 1 a 1.000 el 12 de diciembre y las filas 1.001 a 1.500 el 23 de diciembre de 2026. No tuvieron revisión humana. Por eso la precisión y la cobertura que salen de este banco se publican como una medida de referencia, no como una auditoría independiente.

## Partición

Las filas cuyo número termina en 7, 8 o 9 (450 titulares) son de prueba: sirven solo para medir y nunca para ajustar reglas. Las demás (1.050) son de ajuste.

## Qué etiqueta lleva cada titular

Cada titular lleva un tipo de hecho de `hechos.py` o `ninguno`, y la cifra cuando el titular la escribe con número.

1. El tipo es el del hecho principal que el titular reporta como ocurrido, en Colombia o fuera. La ubicación se mide aparte.
2. `ninguno` cuando el titular no reporta un hecho medible: anuncios, planes, despliegues de seguridad, balances y cifras agregadas, reacciones y condenas sin datos del hecho, recompensas, perfiles, investigaciones, decisiones judiciales (a prisión, imputación, judicialización), hechos viejos o aniversarios, hechos frustrados, simulacros, desmentidos, operaciones militares y bombardeos, accidentes de tránsito y muertes sin causa violenta clara.
3. Un titular sobre las consecuencias de un hecho que describe el hecho (víctimas, heridos, imágenes, daños) lleva el tipo del hecho. Una reacción que solo nombra el hecho lleva `ninguno`.
4. Tres o más personas asesinadas en el mismo hecho son `masacre`, aunque el titular diga triple homicidio. Varias muertes en hechos distintos son `homicidio`.
5. Un ataque con arma de fuego o arma blanca que deja heridos y ningún muerto es `atentado`. Si deja un muerto, es `homicidio`. Un ataque contra policías o militares es `ataque_fuerza_publica`; una bomba o explosivo contra una estación o una sede es `atentado`.
6. Una captura es `captura` aunque el delito sea un homicidio. La legalización de una captura cuenta como captura.
7. Hallar un depósito o material ilegal es `incautacion`. Destruir un artefacto en el sitio es `ninguno`.
8. Advertencias de clima, sequía, calor o calamidad son `alerta_ambiental`. Un pronóstico del tiempo de rutina es `ninguno`.
9. La cifra se anota solo si el titular trae un número de la unidad del tipo: víctimas o heridos, personas capturadas, kilos, magnitud. «Un muerto», «dos hombres y una mujer» o toneladas en un tipo medido en kilos no llevan cifra.

## Cómo se mide

`banco.py evaluar` compara cada etiqueta con el primer tipo que detecta el motor, sin contar lo que el motor marca como anunciado.

- Precisión: de lo que el motor dice que es un tipo, cuánto lo es.
- Cobertura: de lo que es un tipo, cuánto encuentra el motor.
- Cifra correcta: de los aciertos con cifra etiquetada, en cuántos el motor sacó la misma cifra.

El banco mide la detección por titular. No mide si el motor une bien varias notas en un mismo hecho; eso se revisa aparte con los hechos reales.

## Ajustes medidos

Cada ajuste se hace mirando solo la partición de ajuste. La de prueba se mide una vez, al final.

| Reglas | Ajuste: precisión / cobertura | Prueba: precisión / cobertura |
|---|---|---|
| 2026-12-22.1 | 97,8 % / 86,1 % | 81,5 % / 80,3 % |
| 2026-12-23.1 | 97,6 % / 90,6 % | 81,3 % / 82,6 % |
| 2026-12-23.2, banco de 1.000 revisado | 97,6 % / 93,0 % | 82,6 % / 84,5 % |
| 2026-12-23.2, filas nuevas 1.001 a 1.500 | 91,7 % / 96,3 % | 65,9 % / 70,1 % |
| 2026-12-23.2, banco completo de 1.500 | 95,4 % / 94,2 % | 76,2 % / 79,1 % |
| 2026-12-24.1, banco de 1.500 (prueba ya mirada) | 95,8 % / 94,4 % | 87,9 % / 87,9 % |


Qué cambió en 2026-12-23.1, siempre con reglas generales y no con titulares sueltos:

- Al normalizar, «un» pasa a «1»; los patrones que decían «en un ataque» ya aceptan las dos formas.
- Las comillas tipográficas (‘ ’ “ ” « ») se quitan antes de buscar, para que «ataque ‘terrorista’» se lea.
- Son atentado: «ataque … deja muertos o heridos», «ataque con drones», «ileso tras el ataque», «blanco de un ataque».
- La duda («posible», «¿qué pasó?») se mira solo en la frase del hecho. «Asesinan a X: investigan posible hurto» es homicidio.
- «Concierto para delinquir» no se toma por espectáculo. «Habría sido asesinado» es homicidio.
- «Fallido atentado» con muertos es un atentado; sin muertos sigue como seguimiento.
- «Quiénes estuvieron detrás del ataque» es seguimiento aunque traiga cifras.
- La noche de velitas solo es balance cuando hay cifras de varios hechos.
- «Permiten capturar a» cuenta como captura.

La distancia entre ajuste (97,6 %) y prueba (81,3 %) en precisión muestra que más reglas a la medida del ajuste no suben la prueba. Los falsos positivos de prueba están sobre todo en atentado y captura. Para acercarse a la meta del 95 % hace falta revisar a mano las etiquetas, que hoy pone una IA sin revisión humana, y ampliar el banco, no más patrones.

## Revisión de etiquetas del 23 de diciembre

Se releyeron todas las etiquetas de atentado, ataque a la fuerza pública, homicidio, masacre y captura contra esta guía, sin mirar lo que respondía el motor. Catorce no la cumplían y se corrigieron:

- A `ninguno` por ser reacción, perfil, investigación, recompensa o balance (regla 2): filas 11, 51, 157, 169, 596, 634, 645, 655, 925, 937 y 990.
- Fila 495 a `captura`: una captura es captura aunque el delito sea un homicidio (regla 6).
- Fila 468 a `atentado`: explosivos contra una estación (regla 5).
- Fila 676 a `ataque_fuerza_publica`: «atentado contra la Policía», sin estación ni explosivo nombrado (regla 5).

Regla 5 en detalle, como la aplica ahora el motor: contra policías o militares es `ataque_fuerza_publica`; contra una estación, un CAI o una sede, o con carro o moto bomba, es `atentado`.

## Qué dice la ampliación

Con las reglas 2026-12-23.2 el motor pasa las metas en la partición de ajuste (95,4 % y 94,2 %), pero no en la de prueba (76,2 % y 79,1 %). En las 150 filas nuevas de prueba, que el motor nunca había visto, queda en 65,9 % y 70,1 %. La diferencia dice que las reglas siguen aprendiendo los titulares de ajuste más que el idioma de las noticias. Lo que hace falta ahora no es otra ronda de patrones, sino que una persona revise las etiquetas de prueba, sobre todo atentado frente a ataque a la fuerza pública, captura frente a seguimiento judicial y balances frente a hechos.

## Medida a ciegas

Desde el 23 de diciembre de 2026 la partición de prueba ya se miró para corregir reglas, así que dejó de ser una medida limpia.
La cifra honesta sale de titulares nuevos: se sacan de NOTICIAS sin repetir el banco, se etiquetan sin correr el motor y se miden
una sola vez, antes de ver sus errores. El resultado queda en `ciegas.csv` y `banco.py evaluar` lo publica primero en ESTADO.
Después esas filas entran al banco (`ampliacion_20261224.txt`, filas 1.501 a 2.300; `ampliacion_20261224b.txt`, 2.301 a 2.600;
`ampliacion_20261224c.txt`, 2.601 a 2.900; `ampliacion_20261224d.txt`, 2.901 a 3.200) y ya sirven para ajustar y entrenar.

| Muestra | Reglas medidas | Precisión / cobertura a ciegas | Después de ajustar con ellas |
|---|---|---|---|
| Filas 1.501 a 2.000 (500 titulares, 244 hechos) | 2026-12-23.3, intermedia | 76,6 % / 79,1 % | 97,9 % / 93,9 % |
| Filas 2.001 a 2.300 (300 titulares, 141 hechos) | 2026-12-23.4, intermedia | 76,3 % / 82,3 % | 91,0 % / 91,0 % |
| Filas 2.301 a 2.600 (300 titulares, 144 hechos) | 2026-12-24.2, reglas + modelo, intermedia | 79,7 % / 70,8 % (solo reglas: 72,1 % / 73,6 %) | no se ajustó: solo entrenan el modelo |
| Filas 2.601 a 2.900 (300 titulares, 122 hechos) | 2026-12-24.3, reglas + modelo con 2.600 titulares | 77,9 % / 83,6 % (solo reglas: 67,4 % / 79,5 %) | no se ajustó: solo entrenan el modelo |
| Filas 2.901 a 3.200 (300 titulares, 125 hechos) | **2026-12-24.3 publicada, modelo con 2.900 titulares** | **77,3 % / 79,2 %** (solo reglas: 66,9 % / 76,0 %) | ver 2026-12-24.4 |

Lectura honesta: con titulares que nunca vio, el motor acierta cerca de 3 de cada 4 veces que dice «hecho» y encuentra cerca de
4 de cada 5 hechos. Cada ronda sube mucho lo ya visto y poco lo nuevo: las reglas de texto se quedan cortas ante la variedad de
titulares. Parte del error es de etiqueta: al revisar los fallos se corrigieron con las reglas de esta guía ocho etiquetas propias (filas 844, 1584,
1621, 1718, 1793, 2184, 2270 y 2275); con ellas la segunda medida da 78,3 % / 82,6 %. La meta de 95 % sigue lejos y por eso los
hechos siguen marcados **en prueba**.

Qué cambió en 2026-12-24.1, siempre con reglas generales:

- Regla 5: un ataque a bala, sicarial o con arma blanca que deja un muerto (o dos) pasa de atentado a homicidio. Un ataque armado
  contra policías frente a una estación es ataque a la fuerza pública; solo una bomba o un dron contra la estación es atentado.
- Regla 4: «ataques sicariales» en plural no son masacre. Sí lo son «N muertos … ataque armado» en cualquier orden, «hallaron
  muertos a tres …» y «aumenta a 15 la cifra de víctimas del ataque».
- Reacciones sin datos: «tras el atentado», «pone en duda», «advertencia», «reaccionó», «hipótesis», «detalles inéditos»,
  testimonios de familiares y «habla …». Con cifras de víctimas, la reacción lleva el tipo del hecho (regla 3).
- Capturas: no cuentan «han sido capturados», «capturados este año», «más de 50 … capturados», «tras la captura de», «efecto de
  su captura», «había sido capturado» ni capturas tras un accidente. Sí cuentan «volvió a caer» y «el operativo dejó 9 capturas».
  Captura y bien recuperado: manda el que el titular dice primero.
- Incautación: «halló/encontró depósito», «hallaron 3 kilos», «desmanteló laboratorio o fábrica de explosivos», «ubica
  laboratorio», «arsenal», «aprehenden artículos de contrabando». No: escombros, ni un atentado frustrado con destrucción.
- Ambiente: «lluvias … dejan 74 muertos» con más palabras en medio, «85 muertos por las lluvias», tormentas, récords de
  temperatura, emergencias declaradas, glaciares, «en alerta por incendios». No: planes para prevenir, permisos, alumbrados.
  Sismo: no cuentan la reconstrucción «tras terremoto», los balances del año ni las metáforas («terremoto en el fútbol»).
- Cifras agregadas: porcentajes, «oleada de», «durante el fin de semana».

## El clasificador (reglas 2026-12-24.3)

Más reglas ya no subían la medida a ciegas, así que desde 2026-12-24.3 un clasificador vota junto a ellas (`modelo.py`).
Es una regresión logística sobre palabras y trozos de palabras del titular, entrenada con las etiquetas de este banco. Corre en
Python puro desde `modelo_hechos.json.gz`; scikit-learn solo hace falta para volver a entrenarlo.

- Si las reglas ven un hecho y el modelo da más de 90 % a «ninguno», el hecho se descarta.
- Si ningún patrón encaja y el modelo da más de 60 % a un tipo, se añade ese hecho.
- El modelo nunca cambia el tipo de las reglas ni revive un titular que ellas descartaron a propósito (reacción, seguimiento,
  decisión judicial, caso difícil). Esas distinciones salen de esta guía.

Cómo se eligió, sin mirar la medida final: la regularización y los umbrales se probaron entrenando con las filas 1 a 1.500 y
midiendo en 1.501 a 2.000 con las reglas de esa fecha; se confirmaron con 1 a 2.000 contra 2.001 a 2.300. La primera versión
(2026-12-24.2) también dejaba al modelo cambiar el tipo y descartaba desde 80 %. Su medida a ciegas (filas 2.301 a 2.600) subió la
precisión pero bajó la cobertura, y en las pruebas cambiaba «asesinan a 13 personas» de masacre a homicidio. Se corrigió el diseño
y la versión publicada se midió con 300 titulares nuevos (filas 2.601 a 2.900), etiquetados antes de correrla: **77,9 % de precisión
y 83,6 % de cobertura**, frente a 67,4 % y 79,5 % de las reglas solas con esos mismos titulares. Esa medida usó el modelo entrenado
con 2.600 titulares; el publicado se volvió a entrenar con los 2.900, con la misma configuración.

Lectura honesta: el modelo sube unos diez puntos la precisión sin perder cobertura, pero la meta del 95 % sigue lejos y los hechos
siguen **en prueba**. Lo que más falla ahora: alertas de El Niño (advertencia frente a nota de servicio), sismos de portales que repiten
«terremoto hoy», y la frontera entre atentado y ataque a la fuerza pública. Las etiquetas siguen sin revisión humana.

Para volver a entrenar (en un equipo con scikit-learn): exportar la hoja BANCO como lista de `{"n", "titulo", "categoria"}` y correr
`python modelo.py entrenar titulares.json`.

## Reglas 2026-12-24.4 (24 de diciembre de 2026)

Segunda medida a ciegas de la versión publicada (2026-12-24.3): 300 titulares nuevos de Seguridad y Ambiente publicados entre el
23 de diciembre a las 9:49 y el 24 a las 8:36, sacados de NOTICIAS con una muestra fija (semilla 20261224), sin repetir id ni
titular del banco, y etiquetados antes de correr el motor. Resultado: **77,3 % de precisión y 79,2 % de cobertura** (solo reglas:
66,9 % y 76,0 %). Coincide con la primera medida (77,9 % / 83,6 %): juntas, 600 titulares no vistos dan 77,6 % y 81,4 %.
Al revisar los fallos se corrigieron dos etiquetas propias que no cumplían la regla 5 (filas 2905 y 2948: ataque armado contra
policías frente a una estación es ataque a la fuerza pública); con ellas la medida da 78,9 % / 80,8 %.

Qué cambió, con reglas generales sacadas de esos fallos:

- Homicidio y desaparición: no cuentan los muertos o desaparecidos de naufragios, lanchas, minas, huaicos, aludes, pirotecnia,
  volcamientos, vehículos sin frenos ni disparos accidentales. Eran cinco falsos homicidios en una sola muestra.
- Captura: no cuentan «dado de alta», «rompió en llanto», columnas de opinión («cálculo político») ni balances «este año».
- Desmantelar un laboratorio, una fábrica, un depósito o una cocina es incautación, no banda desarticulada. Destruir maquinaria de
  minería ilegal, galones de combustible o matas de coca también es incautación.
- El clasificador sigue entrenado con 2.900 titulares; se reentrena con los 3.200 en la próxima tanda.

Estas reglas ya miraron la muestra 2.901 a 3.200, así que su cifra en esas filas no es honesta. ESTADO sigue publicando la
última medida a ciegas y dice de qué reglas es («reglas 2026-12-24.3») hasta medir 2026-12-24.4 con una muestra nueva.
