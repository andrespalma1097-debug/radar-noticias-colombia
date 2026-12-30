/* ================= v0.58 · Método ordenado: qué es, qué hay en cada pestaña, de dónde salen los datos y sus límites ================= */
/* El panel «Método» se rehace completo con un orden de lectura simple: primero lo esencial para cualquier persona
   y después el detalle para quien quiera revisar. Reemplaza el texto anterior y el bloque técnico de cobertura. */
(function () {
  /* El boletín exportable quedó atrás frente a las vistas nuevas: se oculta del encabezado, su código sigue intacto. */
  var css =
    '#mexp{display:none!important}' +
    '#x13met .cj{width:min(1080px,100%)}' +
    '.mt29{display:grid;gap:14px;margin-top:14px}' +
    '.mt29 h3{margin:0 0 4px;font:700 16px var(--sans);color:var(--ink)}' +
    '.mt29 .sb29{margin:0 0 12px;font-size:13px;color:var(--dim);line-height:1.5}' +
    '.mt29 p,.mt29 li,.mt29 dd{font-size:13.5px;line-height:1.6;color:var(--dim)}' +
    '.mt29 b{color:var(--ink)}.mt29 a{color:var(--acc)}' +
    '.cd29{background:var(--panel2);border:1px solid var(--line);border-radius:14px;padding:16px 18px}' +
    '.ps29{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}' +
    '.ps29>div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px}' +
    '.ps29 i{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(var(--accrgb),.15);color:var(--acc);font:700 13px var(--sans);font-style:normal;margin-bottom:8px}' +
    '.ps29 b{display:block;font:700 14px var(--sans);margin-bottom:3px}.ps29 span{font-size:13px;line-height:1.5;color:var(--dim)}' +
    '.kp29{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.kp29+p{margin:12px 0 0}' +
    '.kp29>div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px 14px}' +
    '.kp29 b{display:block;font:700 22px var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.kp29 span{font-size:12.5px;line-height:1.4;color:var(--dim)}' +
    '.dos29{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:stretch}' +
    '.ls29{list-style:none;margin:0;padding:0;display:grid;gap:10px}' +
    '.ls29 li{display:grid;grid-template-columns:150px 1fr;gap:12px;align-items:baseline;padding-bottom:10px;border-bottom:1px solid var(--line)}' +
    '.ls29 li:last-child{border-bottom:0;padding-bottom:0}.ls29 li>b{font:700 13.5px var(--sans)}' +
    '.gl29{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0}' +
    '.gl29>div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px 14px}' +
    '.gl29 dt{font:700 13.5px var(--sans);color:var(--ink);margin:0 0 3px}.gl29 dd{margin:0;font-size:13px}' +
    '.lm29{margin:0;padding-left:18px;columns:2;column-gap:28px}.lm29 li{break-inside:avoid;margin-bottom:6px}' +
    '.ft29{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;justify-content:space-between}' +
    '.ft29 p{margin:0}.ft29 .bt29{display:flex;flex-wrap:wrap;gap:8px}' +
    '.ft29 .bt29 a{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:999px;padding:7px 14px;font:600 13px var(--sans);color:var(--ink);text-decoration:none;background:var(--panel)}' +
    '.ft29 .bt29 a:hover{border-color:var(--acc);color:var(--acc)}' +
    '.es29{font-size:12.5px;color:var(--dim);margin-top:10px}' +
    '@media (max-width:980px){.ps29{grid-template-columns:repeat(2,minmax(0,1fr))}.gl29{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media (max-width:760px){.dos29{grid-template-columns:1fr}.lm29{columns:1}.ls29 li{grid-template-columns:1fr;gap:2px}.cd29{padding:14px}}' +
    '@media (max-width:520px){.ps29,.gl29{grid-template-columns:1fr}.ps29{gap:8px}.ps29>div{display:grid;grid-template-columns:28px 1fr;gap:0 12px;padding:12px}.ps29 i{grid-row:span 2;margin:0}.kp29{grid-template-columns:repeat(2,minmax(0,1fr))}.kp29>div:last-child:nth-child(odd){grid-column:1/-1}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

abrirMetodo13 = function () {
  cargarHechos();
  try { if (typeof SC15 !== 'undefined' && SC15.estado === 'nada' && typeof secopCargar === 'function') secopCargar(); } catch (e) { /* sin SECOP */ }
  var v = ventana13('x13met', '<div class="cab"><div><h2>Cómo funciona el radar</h2><p>Qué mide, de dónde salen los datos y qué no puede decirte. Gratis, sin cuenta y con el código abierto.</p></div><button type="button" class="cerrar">Cerrar</button></div><div class="mt29" id="m13"></div>');
  pintarMetodo13();
  /* Los hechos y SECOP llegan unos segundos después: se vuelve a pintar mientras el panel siga abierto. */
  var veces = 0, t = setInterval(function () {
    veces++;
    var abierto = v && v.classList.contains('abre');
    if (!abierto || veces > 8) { clearInterval(t); return; }
    if ((S.H || veces > 6) && (typeof SC15 === 'undefined' || SC15.estado !== 'cargando')) { pintarMetodo13(); if (S.H) clearInterval(t); }
  }, 1500);
  return v;
};

pintarMetodo13 = function () {
  var m = document.getElementById('m13'); if (!m) return;
  var rs = (S.rows || []).filter(function (r) { return r.tipo !== 'entretenimiento'; });
  var d24 = rs.filter(function (r) { return r.ts >= now() - 24 * H; });
  var medios = {}, deps = {}, grupos = {};
  d24.forEach(function (r) {
    if (r.src) medios[r.src] = 1;
    if (r.amb === 'Regional' && DEPTO[r.iso]) deps[r.iso] = 1;
    var g = typeof GRUPO_DE !== 'undefined' ? GRUPO_DE[r.cat] : null; if (g) grupos[g] = 1;
  });
  var nG = Object.keys(GRUPOS).length, nD = Object.keys(DEPTO).length;
  var e = S.etl || {};
  var abiertas = (typeof SC15 !== 'undefined' && SC15.estado === 'listo') ? SC15.filas.filter(function (f) { return f.cie > now(); }).length : null;
  var kp = function (v, t) { return '<div><b>' + v + '</b><span>' + t + '</span></div>'; };
  var repo = 'https://github.com/andrespalma1097-debug/radar-noticias-colombia';
  var temas = Object.keys(GRUPOS);
  var nuevas = (String(e.nd || '').match(/(\d[\d.]*) nuevas/) || [])[1];

  /* Calidad del motor de hechos, igual que antes pero en palabras simples. */
  var cal = S.H && S.H.calidad ? String(S.H.calidad) : '';
  var num = function (rx) { var x = cal.match(rx); return x ? x[1].replace('.', ',') : null; };
  var prec = num(/precisi[oó]n ([\d.]+)/), cob = num(/cobertura ([\d.]+)/), reglas = (cal.match(/reglas ([\w.-]+)/) || [])[1] || '';
  // El banco crece: el texto toma de ESTADO cuántos titulares de prueba hay (el 30 % del banco).
  var nP29 = +((cal.match(/(\d+) titulares/) || [])[1] || 0);
  // Desde 2026-12-24 la primera cifra es la medida a ciegas; la del banco completo va aparte porque ya sirvió para ajustar.
  var medida35 = cal.match(/no vistos \(reglas ([^)]+)\)/);
  var ciega35 = /^a ciegas/.test(cal), banco35 = cal.match(/banco: precisi[oó]n ([\d.]+) % · cobertura ([\d.]+) % · (\d+) titulares/);
  var todos = S.H ? (S.H.hechos || []) : [];
  var ini = now() - 7 * 24 * H;
  var sem = todos.filter(vigente13).filter(function (h) { return fechaHecho11(h.ultima) > ini; });
  var ret = todos.filter(function (h) { return h.estado === 'retirado'; }).length;
  var semVarios = sem.filter(function (h) { return h.medios > 1; }).length;

  m.innerHTML =
    /* 1. Lo esencial en cuatro pasos */
    '<section class="cd29 nt31"><h3>Sin ideología ni partido</h3><p>El radar cuenta, ubica y enlaza la fuente. No opina, no apoya a ningún partido, candidato ni gobierno, y no elige medios por su línea editorial. Las cifras salen de reglas fijas y públicas que se aplican igual a todas las noticias.</p></section>' +
    '<section class="cd29"><h3>En pocas palabras</h3><p class="sb29">El radar hace cuatro cosas, siempre en este orden.</p><div class="ps29">' +
      '<div><i>1</i><b>Lee</b><span>Cada 5 minutos revisa las noticias de medios colombianos de una lista verificada.</span></div>' +
      '<div><i>2</i><b>Agrupa</b><span>Si diez medios cuentan lo mismo, aunque con otras palabras, es una sola noticia con diez fuentes.</span></div>' +
      '<div><i>3</i><b>Ordena</b><span>Ubica cada noticia por tema, departamento y nivel de gravedad.</span></div>' +
      '<div><i>4</i><b>Muestra</b><span>Lo presenta en gráficos, resúmenes y listas, junto a la contratación pública del día.</span></div>' +
    '</div></section>' +

    /* 2. Cifras de este momento */
    '<section class="cd29"><h3>Ahora mismo</h3><p class="sb29">Lo que el radar tiene cargado en las últimas 24 horas.</p><div class="kp29">' +
      kp(fN(d24.length), 'notas publicadas') +
      kp(fN(Object.keys(medios).length), 'medios verificados con notas') +
      kp(fN(Object.keys(grupos).length) + ' de ' + fN(nG), 'temas con noticias') +
      kp(fN(Object.keys(deps).length) + ' de ' + fN(nD), 'departamentos con noticias') +
      kp(abiertas == null ? 'Al abrir' : fN(abiertas), abiertas == null ? 'SECOP se consulta al entrar a sus pestañas' : 'procesos SECOP que reciben ofertas') +
      kp(e.n ? esc(hhmm(e.n)) : 'Sin dato', e.n ? 'última captura de noticias' + (nuevas ? ', ' + esc(nuevas) + ' nuevas' : '') : 'última captura') +
    '</div></section>' +

    /* 3. Pestañas y fuentes, lado a lado */
    '<div class="dos29">' +
      '<section class="cd29"><h3>Qué hay en cada pestaña</h3><p class="sb29">Todas usan el mismo panel de filtros.</p><ul class="ls29">' +
        '<li><b>Gráficos noticias</b><span>El panorama: cuántas noticias hay, dónde, de qué temas y cómo cambian en el tiempo.</span></li>' +
        '<li><b>Resúmenes</b><span>Un informe corto por tema, con sus cifras, lo principal del periodo y los hechos contados.</span></li>' +
        '<li><b>Noticias</b><span>La lista de noticias únicas, por cantidad de medios o las más recientes, con el enlace a cada medio.</span></li>' +
        '<li><b>Gráficos SECOP</b><span>Qué está contratando el Estado: sectores, lugares, valores y fechas de cierre.</span></li>' +
        '<li><b>Ofertas SECOP</b><span>Los procesos que hoy reciben ofertas, con filtros, descarga en CSV y enlace directo a SECOP.</span></li>' +
      '</ul></section>' +
      '<section class="cd29"><h3>De dónde salen los datos</h3><p class="sb29">Solo fuentes públicas. Cada noticia y cada proceso enlazan a su origen.</p><ul class="ls29">' +
        '<li><b>Noticias</b><span>Google Noticias y, de forma directa, los canales RSS o mapas del sitio que los medios publican. Solo entran medios de una lista verificada que es pública en el código, de varios grupos de prensa, regiones y líneas editoriales.</span></li>' +
        '<li><b>Cifras oficiales</b><span>Policía Nacional (SIEDCO), publicadas por MinDefensa en datos.gov.co. Llegan con semanas de rezago y se muestran aparte de la prensa, nunca mezcladas.</span></li>' +
        '<li><b>Contratación</b><span>SECOP II en Datos Abiertos Colombia (datos.gov.co): ofertas abiertas y contratos firmados, consultados en vivo desde tu navegador.</span></li>' +
        '<li><b>Pronóstico</b><span>Compara tres modelos simples y usa el que menos se equivocó en los últimos 28 días.</span></li>' +
      '</ul></section>' +
    '</div>' +

    /* 4. Glosario */
    '<section class="cd29"><h3>Palabras que vas a ver</h3><p class="sb29">Para leer las cifras sin confusiones.</p><dl class="gl29">' +
      '<div><dt>Nota</dt><dd>Cada artículo que publica un medio.</dd></div>' +
      '<div><dt>Noticia única</dt><dd>Un mismo suceso, aunque lo publiquen varios medios. Se cuenta una sola vez.</dd></div>' +
      '<div><dt>Medios por noticia</dt><dd>Cuántos medios distintos cuentan la misma noticia. Cerca de 8 de cada 10 salen en un solo medio porque son locales; no es falta de datos.</dd></div>' +
      '<div><dt>Tema, subtema y asunto</dt><dd>Hay ' + fN(nG) + ' temas (' + esc(listaTxt13(temas)) + '). Cada tema se divide en subtemas, y estos en asuntos como Fútbol o Congreso y leyes.</dd></div>' +
      '<div><dt>Nivel de gravedad</dt><dd>De 1, informativa, a 5, impacto máximo. Sale de las palabras del titular.</dd></div>' +
      '<div><dt>Periodo</dt><dd>Las horas que estás mirando: 6, 12, 24 o 48. Con «Fechas» eliges cualquier rango de días guardados, hasta 31 a la vez. Todo se cuenta dentro de ese periodo.</dd></div>' +
      '<div><dt>Hecho</dt><dd>Un suceso medible de seguridad o ambiente, con su tipo, cifra, lugar, fecha y las notas que lo respaldan.</dd></div>' +
      '<div><dt>Valor base</dt><dd>El precio que la entidad fija para el contrato en SECOP. No es lo que finalmente se paga.</dd></div>' +
      '<div><dt>Modalidad</dt><dd>La forma legal de elegir al contratista: licitación, mínima cuantía, concurso de méritos y otras.</dd></div>' +
      '<div><dt>Valor típico</dt><dd>El valor del medio: la mitad de los procesos vale menos y la otra mitad vale más.</dd></div>' +
    '</dl></section>' +

    /* 5. Calidad */
    '<section class="cd29"><h3>Cuánto acierta</h3><p class="sb29">El tema, el lugar y la gravedad salen de reglas automáticas. Los hechos salen de reglas y de un clasificador entrenado con titulares etiquetados uno por uno. Así se mide.</p>' +
      (prec ? '<div class="kp29">' + kp(prec + ' %', 'precisión (meta 95 %): de lo que el motor llama hecho, cuánto lo es') + kp((cob || '?') + ' %', 'cobertura (meta 85 %): de los hechos reales, cuántos encuentra') + kp(fN(sem.length), 'hechos en los últimos 7 días') + kp(fN(semVarios), 'de ellos contados por varios medios') + kp(fN(ret), 'retirados al mejorar las reglas') + '</div>'
        : '<div class="kp29">' + kp(S.H ? fN(sem.length) : '…', 'hechos en los últimos 7 días') + kp(S.H ? fN(semVarios) : '…', 'contados por varios medios') + kp(S.H ? fN(ret) : '…', 'retirados al mejorar las reglas') + '</div><p>La medida de precisión aparece después de la próxima evaluación.</p>') +
      '<p style="margin:12px 0 0">' + (ciega35 ? 'Se mide a ciegas con ' + fN(nP29) + ' titulares reales que el motor no había visto, etiquetados uno por uno antes de mirar su respuesta. Es la cifra honesta' + (banco35 ? ': con el banco completo de ' + fN(+banco35[3]) + ' titulares, que ya se usó para ajustar las reglas y entrenar el clasificador, da ' + banco35[1].replace('.', ',') + ' % y ' + banco35[2].replace('.', ',') + ' %' : '') + '.' + (medida35 ? ' Esa medida es de las reglas ' + esc(medida35[1]) + '; los cambios posteriores se medirán con la próxima muestra nueva.' : '')
        : 'Se prueba con ' + (nP29 ? fN(Math.round(nP29 / 0.3)) : 'más de 1.000') + ' titulares reales etiquetados uno por uno; ' + (nP29 ? fN(nP29) : 'el 30 %') + ' se guardan aparte y solo sirven para medir.') + ' Las etiquetas las puso una IA (Claude) sin revisión humana, así que es una referencia y no una auditoría independiente. Mientras no se alcance la meta, los hechos se marcan <b>en prueba</b>' + (reglas ? '. Versión de reglas: ' + esc(reglas) : '') + '.</p>' +
    '</section>' +

    /* 6. Límites */
    '<section class="cd29"><h3>Lo que el radar no puede decirte</h3><p class="sb29">Conocer sus límites es parte de leerlo bien.</p><ul class="lm29">' +
      '<li>Lee solo el titular, no el cuerpo de la nota. Si la cifra no está en el titular, queda sin cifra.</li>' +
      '<li>Agrupa por parecido del titular: si dos medios titulan muy distinto, un mismo suceso puede quedar como dos noticias.</li>' +
      '<li>Un lugar sin medios puede parecer tranquilo sin estarlo.</li>' +
      '<li>Las cifras de prensa no reemplazan las cifras oficiales.</li>' +
      '<li>La gravedad describe las palabras del titular, no el estado del país.</li>' +
      '<li>No toma posición política: cuenta, ubica y muestra la fuente.</li>' +
      '<li>Los hechos medibles cubren por ahora Seguridad y Ambiente.</li>' +
      '<li>En SECOP solo aparecen procesos con fecha de cierre futura, con los datos que publica la entidad.</li>' +
    '</ul></section>' +

    /* 7. Abierto y gratuito */
    '<section class="cd29"><div class="ft29"><div><h3>Abierto y gratuito</h3><p>Sin cuenta, sin pagos y sin publicidad. El código, las reglas y las pruebas son públicos para que cualquiera los revise.</p></div>' +
      '<div class="bt29"><a href="' + repo + '" target="_blank" rel="noopener noreferrer">Ver el código en GitHub</a><a href="privacidad.html" target="_blank" rel="noopener">Política de datos</a><a href="mailto:andrespalma1097@gmail.com?subject=Radar%20Noticias">Escribir al autor</a></div></div>' +
      '<p class="es29">Estado del sistema: última captura ' + esc(hora10(e.n)) + (e.h ? ' · histórico diario ' + esc(hora10(e.h)) : '') + (e.r ? ' · copia de respaldo ' + esc(hora10(e.r)) : '') + '. Un proyecto personal de Andrés Palma.</p>' +
    '</section>';
};

/* El botón dice lo mismo que el panel. */
(function () {
  var t = function () { var b = document.getElementById('bmet13'); if (b) b.title = 'Cómo funciona el radar'; };
  try { t(); setTimeout(t, 1800); } catch (e) { /* sin botón */ }
})();
