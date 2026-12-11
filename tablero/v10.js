/* ====================== v10 · Etapa 1: versión de prueba ======================
   Lo que pidió la quinta revisión y aprobó el dueño del radar:
   - Cada pantalla dice que es una versión de prueba y muestra siempre la hora de la última captura.
   - Un panel explica qué cubre el radar y qué no: noticias, medios, focos, territorios, cómo se
     clasifica y sus límites.
   - Hoy muestra cobertura en lugar de balance y tensión (decisión 5).
   - La tensión, en Tendencias, muestra sus componentes y su base de cálculo.
   - Cada foto dice de qué medio es.
*/

(function () {
  var css = '' +
    '.prueba10{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 14px;padding:9px 12px;border:1px solid var(--line2);border-radius:10px;font:500 12.5px/1.5 var(--sans);color:var(--dim)}' +
    '.prueba10 .chip10{font:700 10.5px var(--sans);letter-spacing:.08em;text-transform:uppercase;color:#B45309;background:rgba(251,179,21,.14);border:1px solid rgba(251,179,21,.45);border-radius:999px;padding:2px 9px}' +
    '.prueba10 b{color:var(--ink,inherit)}' +
    '.prueba10 details{flex-basis:100%}' +
    '.prueba10 summary{cursor:pointer;color:var(--acc);font-weight:600;list-style:none;display:inline-block}' +
    '.prueba10 summary::-webkit-details-marker{display:none}' +
    '.prueba10 summary:after{content:" ▾"}.prueba10 details[open] summary:after{content:" ▴"}' +
    '.cob10{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px 18px;margin-top:10px}' +
    '.cob10 h4{margin:0 0 3px;font:700 11px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}' +
    '.cob10 p,.cob10 li{margin:0;font-size:12.5px;line-height:1.55}.cob10 ul{margin:0;padding-left:17px}' +
    '.lema10{margin-left:12px;font:500 12.5px var(--sans);color:var(--dim);white-space:nowrap}' +
    '@media (max-width:900px){.lema10{display:none}}' +
    '.v7im .foto10{position:absolute;right:6px;bottom:6px;max-width:70%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 10.5px var(--sans);color:#fff;background:rgba(0,0,0,.55);border-radius:6px;padding:2px 7px}' +
    '.ten10{margin:6px 0 2px;font-size:12px;color:var(--dim);line-height:1.5}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos extra */ }
})();

function hora10(ts) {
  if (!ts) return 'sin dato';
  var d = new Date(ts), h = new Date(now());
  var mismo = d.toDateString() === h.toDateString(), ayer = new Date(now() - 864e5).toDateString() === d.toDateString();
  return (mismo ? 'hoy ' : ayer ? 'ayer ' : fechaCorta(ts) + ' ') + hhmm(ts);
}

function cuenta10(rs, f) { var o = {}; rs.forEach(function (r) { var k = f(r); if (k) o[k] = (o[k] || 0) + 1; }); return o; }

/* Barra de versión de prueba: va arriba de cada vista. Reemplaza el aviso que solo salía con atraso. */
avisoDatos = function () {
  var e = S.etl || {}, h = e.n ? (now() - e.n) / 36e5 : null;
  var rs = (S.rows || []).filter(function (r) { return r.tipo !== 'entretenimiento'; });
  var d24 = rs.filter(function (r) { return r.ts >= now() - 24 * H; });
  var medios = Object.keys(cuenta10(rs, function (r) { return r.src; })).length;
  var focos = Object.keys(cuenta10(rs, function (r) { return r.cat; })).length;
  var deps = cuenta10(rs, function (r) { return r.amb === 'Regional' && DEPTO[r.iso] ? r.iso : ''; });
  var sinDep = Object.keys(DEPTO).filter(function (k) { return !deps[k]; }).map(function (k) { return DEPTO[k]; });
  var horas = Math.round((S.hCarga || 48));
  var atraso = h != null && h >= 2.5 ? '<div class="avisoDatos" role="status"><b>Datos en pausa.</b> La última captura fue ' + (h < 24 ? 'hace ' + Math.round(h) + ' horas' : 'el ' + fechaCorta(e.n)) + '. El sistema intenta reanudarla solo; lo que ves es real pero puede faltar lo más reciente.</div>' : '';
  var cob = '<div class="cob10">' +
    '<div><h4>Qué se capturó</h4><p><b>' + fN(d24.length) + '</b> noticias en las últimas 24 horas y <b>' + fN(rs.length) + '</b> en las últimas ' + fN(horas) + ' horas, de <b>' + fN(medios) + '</b> medios verificados.</p></div>' +
    '<div><h4>Dónde y de qué</h4><p><b>' + fN(focos) + '</b> de ' + fN(CATS.length) + ' focos y <b>' + fN(Object.keys(deps).length) + '</b> de ' + fN(Object.keys(DEPTO).length) + ' departamentos con noticias' + (sinDep.length ? '. Sin noticias: ' + esc(sinDep.slice(0, 8).join(', ')) + (sinDep.length > 8 ? ' y ' + fN(sinDep.length - 8) + ' más' : '') : '') + '.</p></div>' +
    '<div><h4>Cómo se clasifica</h4><p>El foco, la gravedad, el tono y el lugar salen de reglas automáticas sobre el titular. Todavía no hay una revisión humana publicada que mida su acierto.</p></div>' +
    '<div><h4>Límites</h4><ul><li>Cuenta noticias, no hechos: diez medios con la misma historia suman diez.</li><li>Un lugar sin medios puede parecer tranquilo sin estarlo.</li><li>El tono es el de las palabras del titular, no el estado del país.</li><li>Las tendencias salen de un histórico pedido a Google Noticias; los días viejos pueden traer menos noticias y eso está en revisión.</li></ul></div>' +
    '<div><h4>Procesos</h4><p>Captura: ' + esc(hora10(e.n)) + (e.nd ? ' · ' + esc(e.nd) : '') + '.<br>Histórico: ' + esc(hora10(e.h)) + '.' + (e.r ? '<br>Respaldo: ' + esc(hora10(e.r)) + (e.rd ? ' · ' + esc(e.rd) : '') + '.' : '') + '</p></div>' +
    '</div>';
  return '<div class="prueba10" role="note"><span class="chip10">Versión de prueba</span>' +
    '<span>Última captura: <b>' + esc(hora10(e.n)) + '</b></span>' +
    '<details><summary>Qué cubre este radar y qué no</summary>' + cob + '</details></div>' + atraso;
};

/* Hoy: cobertura en lugar de balance y tensión. */
function cobMedios10(C, hist) {
  if (!hist) {
    var n = Object.keys(cuenta10(C.cur || [], function (r) { return r.src; })).length;
    return kpi('Medios que reportan', fN(n), 'medios verificados con noticias en ' + perTxt(S.per), 'Medios distintos que publicaron al menos una noticia de tus temas en el periodo. Solo entran medios de la lista verificada.');
  }
  return kpi('Días con datos', fN(C.N || 0), 'del histórico diario', 'Días del periodo que tienen datos guardados en el histórico.');
}
function cobDeps10(C, hist) {
  var n = 0, tot = Object.keys(DEPTO).length;
  if (!hist) {
    n = Object.keys(cuenta10(C.cur || [], function (r) { return r.amb === 'Regional' && DEPTO[r.iso] ? r.iso : ''; })).length;
  } else {
    var p = P(), L = p && p.fechas ? p.fechas.length : 0, k = Math.min(L, Number(S.per) || 7), sd = (p && p.series && p.series.depto) || {};
    Object.keys(sd).forEach(function (i) { var s = sd[i].v || [], t = 0; for (var j = L - k; j < L; j++) t += s[j] || 0; if (t > 0 && DEPTO[i]) n++; });
  }
  return kpi('Departamentos con noticias', fN(n) + '<small>/' + tot + '</small>', n < tot ? fN(tot - n) + ' sin noticias en el periodo' : 'todos con noticias',
    'Departamentos con al menos una noticia ubicada en ellos. Un departamento sin noticias no quiere decir que esté tranquilo: puede tener poca cobertura.');
}

/* Tendencias: la tensión muestra de qué está hecha y con qué base se calculó. */
function tensionComp10(u) {
  if (!u) return '';
  var sg = function (x) { x = Number(x) || 0; return (x > 0 ? '+' : x < 0 ? '−' : '') + String(Math.abs(x).toFixed(1)).replace('.', ','); };
  var conVol = u[6] === 'con volumen';
  return '<div class="ten10">Componentes del último día, en desviaciones frente a lo normal: peso de seguridad <b>' + sg(u[2]) + '</b>, peso de las graves <b>' + sg(u[3]) + '</b>' +
    (conVol ? ', volumen total <b>' + sg(u[4]) + '</b>.' : '. El volumen total no entra todavía: los días comparados no se capturaron con el mismo retraso.') + '</div>';
}

/* Cada foto dice de qué medio es. */
tarjetaFoto = (function (prev) {
  return function (h, cls) {
    var html = prev(h, cls), f = fotoDe(h);
    if (!f || !f.r || !f.r.src) return html;
    return html.replace('data-quitar="1">', 'data-quitar="1"><span class="foto10">' + (f.video ? 'Video: ' : 'Foto: ') + esc(f.r.src) + '</span>');
  };
})(tarjetaFoto);
