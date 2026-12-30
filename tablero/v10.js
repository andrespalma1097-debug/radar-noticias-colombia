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
    '<div><h4>Qué se capturó</h4><p><b>' + fN(d24.length) + '</b> notas en las últimas 24 horas y <b>' + fN(rs.length) + '</b> en las últimas ' + fN(horas) + ' horas, de <b>' + fN(medios) + '</b> medios verificados.</p></div>' +
    '<div><h4>Dónde y de qué</h4><p><b>' + fN(focos) + '</b> de ' + fN(CATS.length) + ' focos y <b>' + fN(Object.keys(deps).filter(function (k) { return k !== 'CO-DC'; }).length) + '</b> de 32 departamentos con noticias' + (sinDep.length ? '. Sin noticias: ' + esc(sinDep.slice(0, 8).join(', ')) + (sinDep.length > 8 ? ' y ' + fN(sinDep.length - 8) + ' más' : '') : '') + '.</p></div>' +
    '<div><h4>Cómo se clasifica</h4><p>El foco, la gravedad, el tono y el lugar salen de reglas automáticas sobre el titular. Todavía no hay una revisión humana publicada que mida su acierto.</p></div>' +
    '<div><h4>Límites</h4><ul><li>Diez medios con la misma historia son una sola noticia. Se agrupan por parecido del titular: si los titulares son muy distintos, un mismo suceso puede quedar en dos noticias.</li><li>Un lugar sin medios puede parecer tranquilo sin estarlo.</li><li>El tono es el de las palabras del titular, no el estado del país.</li><li>Las tendencias salen de un histórico pedido a Google Noticias; los días viejos pueden traer menos noticias y eso está en revisión.</li></ul></div>' +
    '<div><h4>Procesos</h4><p>Captura: ' + esc(hora10(e.n)) + (e.nd ? ' · ' + esc(e.nd) : '') + '.' + (e.v ? '<br>Vía rápida: ' + esc(hora10(e.v)) + (e.vd ? ' · ' + esc(e.vd) : '') + '.' : '') + '<br>Histórico: ' + esc(hora10(e.h)) + '.' + (e.r ? '<br>Respaldo: ' + esc(hora10(e.r)) + (e.rd ? ' · ' + esc(e.rd) : '') + '.' : '') + '</p></div>' +
    '</div>';
  return '<div class="prueba10" role="note"><span class="chip10">Versión de prueba</span>' +
    '<span>Última captura: <b>' + esc(hora10(Math.max(e.n || 0, e.v || 0) || e.n)) + '</b></span>' +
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

/* ---------- Diseño: la frase ocupa todo el ancho; en Territorio la lista llega hasta abajo ---------- */
(function () {
  var css = '.v3frase .t{max-width:none}' +
    '@media (min-width:1000px){.t9fila{align-items:stretch}.t9fila>.c7.t9col{position:relative}' +
    '.t9fila>.c7.t9col>.t9not{position:absolute;inset:0;overflow:auto}}' +
    '.his10{margin:3px 0 2px;font:600 11.5px var(--sans);color:var(--acc)}' +
    '.inv10 table{width:100%;border-collapse:collapse;font-size:12.5px}' +
    '.inv10 th{text-align:left;font:700 10.5px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute);padding:6px 8px;border-bottom:1px solid var(--line2)}' +
    '.inv10 td{padding:6px 8px;border-bottom:1px solid var(--line2);color:var(--dim)}.inv10 td:first-child{color:var(--ink);font-weight:600}' +
    '.inv10 td.n{text-align:right;font-variant-numeric:tabular-nums}.inv10 th.n{text-align:right}' +
    '.inv10{margin-bottom:16px}.inv10>summary{cursor:pointer;font:700 12px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--ink)}.inv10 details summary{cursor:pointer;color:var(--acc);font-weight:600;margin-top:10px}.inv10 p{margin:6px 0 10px;color:var(--dim);font-size:12.5px}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* ---------- Historias: una fila por historia en todas las listas ----------
   Primero se agrupa como siempre, contra el titular que abrió la historia. Después se unen historias
   del mismo lugar y de las mismas 36 horas que comparten varias palabras con todo el grupo: así
   «20 muertos en bombardeo» contado por siete medios queda en una sola fila. */
function agrupar10(rs) {
  var gs = historias(rs).map(function (h) {
    var tk = {}; h.rs.forEach(function (r) { (r._tk || (r._tk = fichas(r.t))).forEach(function (w) { tk[w] = 1; }); });
    var nu = {}; h.rs.forEach(function (r) { (String(r.t).match(/\b\d{1,3}\b/g) || []).forEach(function (x) { if (+x >= 2) nu[x] = 1; }); });
    return { h: h, tk: tk, nu: nu, n: Object.keys(tk).length, iso: h.r.iso || '', t: Math.max.apply(null, h.rs.map(function (r) { return r.ts; })) };
  });
  // Palabras raras en este conjunto: las que salen en pocos titulares. Dos historias del mismo lugar
  // que comparten una cifra y una palabra rara, como «20» y «bombardeo», casi siempre son la misma.
  var df = {}, N = rs.length;
  rs.forEach(function (r) { (r._tk || (r._tk = fichas(r.t))).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
  var rara = function (w) { return df[w] <= Math.max(3, 0.15 * N); };
  for (var i = 0; i < gs.length; i++) {
    if (!gs[i]) continue;
    for (var j = i + 1; j < gs.length; j++) {
      var a = gs[i], b = gs[j];
      if (!b || a.iso !== b.iso || Math.abs(a.t - b.t) > 36 * H) continue;
      var c = 0, cr = 0; for (var w in b.tk) if (a.tk[w]) { c++; if (rara(w)) cr++; }
      var u = a.n + b.n - c, min = a.iso ? 3 : 4;
      var cifra = false; for (var x in b.nu) if (a.nu[x]) cifra = true;
      if ((c >= min && c / u >= 0.2) || (a.iso && cifra && cr >= 1)) {
        a.h.rs = a.h.rs.concat(b.h.rs);
        for (var w2 in b.tk) a.tk[w2] = 1;
        for (var x2 in b.nu) a.nu[x2] = 1;
        a.n = Object.keys(a.tk).length; a.t = Math.max(a.t, b.t); gs[j] = null;
      }
    }
  }
  return gs.filter(Boolean).map(function (g) {
    var h = g.h, m = {}, cr = 0;
    h.rs.forEach(function (r) { m[r.src] = 1; if (r.crit > cr) cr = r.crit; });
    h.medios = Object.keys(m).length; h.n = h.rs.length; h.crit = cr; h.tu = g.t;
    h.r = h.rs.slice().sort(function (x, y) { return y.crit - x.crit || y.ts - x.ts; })[0];
    return h;
  });
}
titulares = function (rs, n) {
  return agrupar10(rs).sort(function (a, b) { return b.crit - a.crit || b.medios - a.medios || b.tu - a.tu; })
    .slice(0, n).map(function (h) { var r = Object.assign({}, h.r); r._med = h.medios; r._n = h.n; return r; });
};
titularesHTML = (function (prev) {
  return function (lista, verLink) {
    if (!lista || !lista.length) return prev(lista || [], verLink);
    return lista.map(function (r) {
      var h = prev([r], verLink);
      if (!(r._n > 1)) return h;
      var txt = r._med > 1 ? 'Contada por <b>' + fN(r._med) + '</b> medios · ' + fN(r._n) + ' notas' : fN(r._n) + ' notas del mismo medio';
      return h.replace('<div class="pq">', '<div class="his10">' + txt + '</div><div class="pq">');
    }).join('');
  };
})(titularesHTML);

/* ---------- Inventario de medios: quién reporta, cuánto y desde dónde ---------- */
function inventario10() {
  var rs = ventana(S.f.h).filter(function (r) { return r.tipo !== 'entretenimiento'; });
  if (!rs.length) return '';
  var o = {};
  rs.forEach(function (r) {
    var a = o[r.src] || (o[r.src] = { n: 0, g: 0, f: 0, d: {}, u: 0, c: {} });
    a.n++; if (r.crit >= 4) a.g++; if (r.img) a.f++; if (r.ts > a.u) a.u = r.ts;
    if (r.amb === 'Regional' && DEPTO[r.iso]) a.d[r.iso] = 1;
    a.c[r.cat] = (a.c[r.cat] || 0) + 1;
  });
  var lista = Object.keys(o).map(function (k) { return { m: k, a: o[k] }; }).sort(function (x, y) { return y.a.n - x.a.n; });
  var fila = function (x) {
    var a = x.a, top = Object.keys(a.c).sort(function (p, q) { return a.c[q] - a.c[p]; })[0];
    return '<tr><td>' + esc(x.m) + '</td><td class="n">' + fN(a.n) + '</td><td class="n">' + fN(Math.round(a.g / a.n * 100)) + ' %</td><td class="n">' + fN(Math.round(a.f / a.n * 100)) + ' %</td><td class="n">' + fN(Object.keys(a.d).length) + '</td><td>' + esc(corto(top)) + '</td><td>' + esc(hora10(a.u)) + '</td></tr>';
  };
  var cab = '<tr><th>Medio</th><th class="n">Notas</th><th class="n">Graves</th><th class="n">Con foto</th><th class="n">Departamentos</th><th>Tema principal</th><th>Última nota</th></tr>';
  var top12 = lista.slice(0, 12), resto = lista.slice(12);
  var horas = S.f.h >= 24 ? fN(Math.round(S.f.h / 24)) + (S.f.h >= 48 ? ' días' : ' día') : fN(S.f.h) + ' horas';
  return '<details class="p inv10" id="inv10"><summary>Inventario de medios · ' + fN(lista.length) + ' medios con notas en ' + horas + '</summary>' +
    '<p>Solo entran medios de una lista verificada que es pública en el código del radar. Un medio con muchas notas pesa más en las cifras: esta tabla muestra quién está detrás de cada conteo. Graves son notas de nivel 4 o 5; con foto, las que traen la foto del medio.</p>' +
    '<div style="overflow:auto"><table>' + cab + top12.map(fila).join('') + '</table></div>' +
    (resto.length ? '<details><summary>Ver los otros ' + fN(resto.length) + ' medios</summary><div style="overflow:auto"><table>' + cab + resto.map(fila).join('') + '</table></div></details>' : '') + '</details>';
}
(function () {
  var prev = VISTAS.noticias;
  // Arriba de la lista: abajo nunca se llega, porque la lista sigue cargando al bajar.
  VISTAS.noticias = function () { var h = prev.apply(this, arguments); try { return inventario10() + h; } catch (e) { reportarError('inventario', e); return h; } };
})();
