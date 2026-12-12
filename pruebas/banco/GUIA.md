# Guía de etiquetado del banco de titulares

El banco tiene 1.000 titulares de Seguridad y orden público y de Ambiente y clima, tomados de la hoja NOTICIAS con una muestra fija (`banco.py exportar`). Los titulares están solo en la hoja privada BANCO; aquí se guardan las etiquetas por número de fila.

Las etiquetas las puso Claude, leyendo cada titular sin ver lo que respondía el motor, el 12 de diciembre de 2026. No tuvieron revisión humana. Por eso la precisión y la cobertura que salen de este banco se publican como una medida de referencia, no como una auditoría independiente.

## Partición

Las filas cuyo número termina en 7, 8 o 9 (300 titulares) son de prueba: sirven solo para medir y nunca para ajustar reglas. Las demás (700) son de ajuste.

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
