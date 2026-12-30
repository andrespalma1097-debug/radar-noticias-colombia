/* ================= v1.6 · Medios: quién informa, cuánto y quién llega primero =================
   El radar mide las noticias y también a quienes las cuentan. Todo sale de las mismas notas y de los mismos filtros.
   «Primero» es el medio con la hora de publicación más temprana entre los que contaron la misma noticia. No compite:
   · una nota sin hora (varios medios solo dan la fecha y queda a medianoche);
   · una noticia que nadie más contó en las seis horas siguientes: suele ser otra etapa del mismo asunto;
   · un empate en el mismo minuto;
   · una entidad pública que informa sobre sí misma. */
var M50 = { ord: 'notas', n: 15, q: '' };
TABS.push(['medios', 'Medios']);
VISTA_NOM.medios = ABRE22.medios = NOM43.medios = 'Medios';
LINEA37.noticias.v.push('medios'); LINEA37.todo.v.push('medios');
ICO.medios = '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2h-1M7.500 9h6M7.500 12.500h6M7.500 16h4"/>';
var ENT50 = /^(alcald|gobernaci|minist|procuradur|fiscal|polic[ií]a|ej[eé]rcito|armada|fuerza a|defensor|presidencia|secretar|centro de informaci|superintend|contralor|registradur|corporaci[oó]n aut|unidad (para|nacional)|bogota\.gov|asamblea|concejo|senado|c[aá]mara de rep|banco de la rep|icbf|sena\b|dane\b|dian\b)|\.gov\.co/i;
function sinHora50(r) { return (r.ts - 5 * H) % 864e5 === 0 || r.ts % 864e5 === 0; }
/* Orden de llegada de una noticia: una nota por medio, la más temprana. Devuelve null si no se puede comparar. */
function llegada50(h) {
  if (h.medios < 2) return null;
  var m = {}, o = [];
  h.rs.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (r) { if (m[r.src] || sinHora50(r) || ENT50.test(r.src)) return; m[r.src] = 1; o.push(r); });
  if (o.length < 2) return null;
  var d = Math.round((o[1].ts - o[0].ts) / 6e4); return d > 360 ? null : { o: o, d: d };
}
function datos50() {
  var f = S.f, a = f.med, b = f.sinmed, hs, pa = null; f.med = []; f.sinmed = [];
  try { hs = unicas20(); if (!S.rango35 && S.hCarga >= 2 * f.h) pa = cnt(notas20(unicas20(true)), function (r) { return r.src; }); } finally { f.med = a; f.sinmed = b; }
  var rs = notas20(hs), t1 = S.rango35 ? Math.max.apply(null, rs.map(function (r) { return r.ts; })) : now(), t0 = S.rango35 ? Math.min.apply(null, rs.map(function (r) { return r.ts; })) : t1 - f.h * H, paso = (t1 - t0) / 12 || 1, M = {}, com = 0, emp = 0, car = [];
  rs.forEach(function (r) { var x = M[r.src] || (M[r.src] = { m: r.src, n: 0, s: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], c: {}, pr: 0, co: 0, v: [], sh: 0 }); x.n++; x.s[Math.max(0, Math.min(11, Math.floor((r.ts - t0) / paso)))]++; var g = GRUPO_DE[r.cat] || 'Otros temas'; x.c[g] = (x.c[g] || 0) + 1; if (sinHora50(r)) x.sh++; });
  hs.forEach(function (h) {
    var l = llegada50(h); if (!l) return; com++;
    l.o.forEach(function (r) { M[r.src].co++; });
    if (l.d < 1) { emp++; return; } M[l.o[0].src].pr++; M[l.o[0].src].v.push(l.d); car.push({ h: h, l: l });
  });
  var L = Object.keys(M).map(function (k) { var x = M[k]; x.ant = pa ? pa[k] || 0 : null; x.dif = pa && x.ant >= 5 ? Math.round((x.n - x.ant) / x.ant * 100) : null; x.v.sort(function (p, q) { return p - q; }); x.med = x.v.length ? x.v[x.v.length >> 1] : 0; x.tema = top(x.c, 1)[0][0]; x.ent = ENT50.test(k); return x; });
  return { L: L, hs: hs, rs: rs, com: com, emp: emp, car: car, pa: pa };
}
function mini50(s, nom) { var mx = Math.max.apply(null, s.concat([1])); return '<i class="mi50" role="img" aria-label="Ritmo de ' + esc(nom) + ' en el periodo">' + s.map(function (v) { return '<u style="height:' + (v ? Math.max(12, v / mx * 100) : 5).toFixed(0) + '%"' + (v ? '' : ' class="ce"') + '></u>'; }).join('') + '</i>'; }
function cambio50(x) { return x.dif === null ? '<em class="ca50"></em>' : '<em class="ca50 ' + (x.dif > 4 ? 'su' : x.dif < -4 ? 'ba' : '') + '" title="Antes: ' + fN(x.ant) + ' notas">' + (Math.abs(x.dif) <= 4 ? 'igual' : (x.dif > 0 ? '+' : '−') + fN(Math.abs(x.dif)) + '\u00a0%') + '</em>'; }
function orden50(L) {
  var q = norm15(M50.q).trim(), l = L.filter(function (x) { return ve39(x.m) && (!q || norm15(x.m).indexOf(q) >= 0); }), abc = function (a, b) { return b.n - a.n || a.m.localeCompare(b.m, 'es'); };
  if (M50.ord === 'primero') return l.filter(function (x) { return x.co; }).sort(function (a, b) { return b.pr - a.pr || b.pr / b.co - a.pr / a.co || abc(a, b); });
  if (M50.ord === 'crece') return l.filter(function (x) { return x.dif !== null && x.ant >= 10; }).sort(function (a, b) { return b.dif - a.dif || abc(a, b); });
  if (M50.ord === 'abc') return l.sort(function (a, b) { return a.m.localeCompare(b.m, 'es'); });
  return l.sort(abc);
}
function tabla50(D) {
  var l = orden50(D.L), mx = Math.max.apply(null, D.L.map(function (x) { return x.n; }).concat([1]));
  if (!l.length) return '<p class="sb21">' + (M50.ord === 'crece' && !D.pa ? 'Para comparar hace falta el periodo anterior; se verá cuando termine de cargar.' : 'Ningún medio coincide con esa búsqueda.') + '</p>';
  return '<ol class="ta50">' + l.slice(0, M50.n).map(function (x) {
    return '<li><button type="button" data-m50="' + esc(x.m) + '" title="Ver las noticias de ' + esc(x.m) + '"><b>' + esc(x.m) + '</b><small>' + (x.ent ? 'Entidad pública' : x.pr ? 'Primero en ' + fN(x.pr) + ' de ' + fN(x.co) + ' que compartió' : x.sh > x.n / 2 ? 'No publica la hora de sus notas' : x.co ? 'Compartió ' + pl20(x.co, 'noticia', 'noticias') : 'Sin noticias en común') + '</small></button>' +
      '<span class="te50"><i style="background:' + COLG[x.tema] + '"></i>' + esc(x.tema) + '</span>' + mini50(x.s, x.m) + '<span class="nu50"><b>' + fN(x.n) + '</b><i><u style="width:' + Math.max(1.5, x.n / mx * 100).toFixed(1) + '%"></u></i></span>' + cambio50(x) + '</li>';
  }).join('') + '</ol>' + (l.length > M50.n ? '<button type="button" class="ma41" data-t50="1">Ver los ' + fN(l.length) + '</button>' : M50.n > 15 && l.length > 15 ? '<button type="button" class="ma41" data-t50="0">Ver menos</button>' : '');
}
VISTAS.medios = function () {
  var D = datos50(), per = S.rango35 ? '' : ' en las últimas ' + S.f.h + ' horas', vis = D.L.filter(function (x) { return ve39(x.m); });
  if (!D.rs.length) return '<div class="h37"><div><h1>Medios</h1><p>No hay noticias con estos filtros.</p></div></div>';
  var porN = D.L.slice().sort(function (a, b) { return b.n - a.n; }), P = D.L.filter(function (x) { return x.pr && ve39(x.m); }).sort(function (a, b) { return b.pr - a.pr || b.pr / b.co - a.pr / a.co; }), mp = P.length ? P[0].pr : 1;
  var k = function (n, t) { return '<div><b>' + n + '</b><span>' + t + '</span></div>'; }, op = function (v, t) { return '<option value="' + v + '"' + (M50.ord === v ? ' selected' : '') + '>' + t + '</option>'; };
  var diez = porN.slice(0, 10).reduce(function (a, x) { return a + x.n; }, 0), car = D.car.filter(function (c) { return c.l.o.some(function (r) { return ve39(r.src); }); }).sort(function (a, b) { return b.h.medios - a.h.medios || b.h.t0 - a.h.t0; }).slice(0, 7);
  var igual = P.length && P[0].m === porN[0].m, n0 = fN(porN[0].n) + (porN[0].n === 1 ? ' nota' : ' notas');
  return '<div class="h37"><div><h1>Medios</h1><p>' + (igual ? '<b>' + esc(porN[0].m) + '</b> fue el que más publicó' + per + ', con ' + n0 + ', y también el que más veces dio la noticia primero' : 'El que más publicó' + per + ' fue <b>' + esc(porN[0].m) + '</b>, con ' + n0 + (P.length ? ', y el que más veces dio la noticia primero fue <b>' + esc(P[0].m) + '</b>' : '')) + '.</p></div></div>' +
    '<div class="k37">' + k(fN(D.L.length), 'medios publicaron') + k(fN(D.rs.length), 'notas publicadas') + (D.L.length > 20 ? k(Math.round(diez / D.rs.length * 100) + '\u00a0%', 'salió de los diez que más publican') : k(fN(Math.round(D.rs.length / D.L.length)), 'notas por medio, en promedio')) + k(fN(D.com), 'noticias contadas por varios medios') + '</div>' +
    '<div class="g50"><section class="pz21"><h3>Quién da la noticia primero</h3><p class="sb21">Veces que un medio publicó antes que los demás la misma noticia.</p>' + (P.length ? '<ol class="po50">' + P.slice(0, 8).map(function (x, i) {
      return '<li class="p' + (i + 1) + '"><span class="pu50">' + (i + 1) + '</span><button type="button" data-m50="' + esc(x.m) + '"><b>' + esc(x.m) + '</b><i><u style="width:' + Math.max(2, x.pr / mp * 100).toFixed(1) + '%"></u></i><small>Primero en ' + fN(x.pr) + ' de ' + fN(x.co) + ' que compartió, con ventaja típica de ' + lapso42(x.med * 6e4) + '</small></button><strong>' + fN(x.pr) + '</strong></li>'; }).join('') + '</ol>' : '<p class="sb21">En este periodo no hay noticias contadas por varios medios con estos filtros.</p>') + '</section>' +
    '<section class="pz21"><h3>Las más contadas y quién llegó primero</h3><p class="sb21">El titular es el del medio que la publicó primero.</p>' + (car.length ? '<ol class="l37">' + car.map(function (c) { var r = c.l.o[0], u = url20(r); return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : '<span>' + esc(r.t) + '</span>') + '<small><b>' + esc(r.src) + '</b>, ' + lapso42(c.l.d * 6e4) + ' antes que ' + esc(c.l.o[1].src) + ', ' + fN(c.h.medios) + ' medios</small></li>'; }).join('') + '</ol>' : '<p class="sb21">Sin noticias para comparar.</p>') + '</section></div>' +
    '<section class="pz21 tb50"><div class="cz50"><div><h3>Cuánto publica cada medio</h3><p class="sb21">Las barras muestran su ritmo' + per + (D.pa ? '; el porcentaje compara con las ' + S.f.h + ' horas anteriores' : '') + '. Al tocar un medio ves sus noticias.</p></div><div class="co50"><input id="q50" type="search" maxlength="40" autocomplete="off" placeholder="Buscar un medio" aria-label="Buscar un medio" value="' + esc(M50.q) + '"><select class="sel" id="o50" aria-label="Ordenar">' + op('notas', 'Más notas') + op('primero', 'Más veces primero') + op('crece', 'Los que más crecen') + op('abc', 'De la A a la Z') + '</select></div></div><div id="t50">' + tabla50(D) + '</div></section>' +
    '<p class="no50">El orden sale de la hora de publicación que declara cada medio, así que muestra quién publicó antes y no quién copió a quién. No se tienen en cuenta los medios que solo informan la fecha, las entidades públicas, los empates en el mismo minuto' + (D.emp ? ', que esta vez fueron ' + fN(D.emp) : '') + ', ni las noticias que nadie más contó en las seis horas siguientes.</p>';
};
(function () {
  var st = document.createElement('style');
  st.textContent = '.g50{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:16px;margin-bottom:16px}.g50 .pz21{margin:0}.g50 .l37{margin-top:14px}.g50 .l37 small b{font-weight:600;color:var(--ink)}' +
    '.po50{list-style:none;margin:12px 0 0;padding:0}.po50 li{display:grid;grid-template-columns:34px minmax(0,1fr) 44px;gap:12px;align-items:center;padding:8px 0}.pu50{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font:650 15px var(--disp);background:var(--panel2);color:var(--mute)}.po50 .p1 .pu50{background:#A5C8E8;color:#1D2B3A}.po50 .p2 .pu50,.po50 .p3 .pu50{background:var(--lado);color:var(--ladoh)}body.light .po50 .p2 .pu50,body.light .po50 .p3 .pu50{color:#1D2B3A}' +
    '.po50 button{all:unset;box-sizing:border-box;cursor:pointer;min-width:0;width:100%;border-radius:10px}.po50 button>b{display:block;font:600 15px/1.3 var(--sans);color:var(--ink);overflow-wrap:anywhere}.po50 button:hover>b,.ta50 button:hover>b{color:var(--acc)}.po50 button>i{display:block;height:7px;border-radius:4px;background:var(--panel2);overflow:hidden;margin:6px 0 5px}.po50 u{display:block;height:100%;border-radius:4px;background:var(--cal)}.po50 .p1 u{background:#3E78AB}body:not(.light) .po50 .p1 u{background:#A5C8E8}.po50 small{display:block;font:400 13px/1.4 var(--sans);color:var(--dim)}.po50 strong{text-align:right;font:650 22px var(--disp);color:var(--ink)}.po50 button:focus-visible,.ta50 button:focus-visible{outline:2px solid var(--acc);outline-offset:3px}' +
    '.tb50 h3{font-family:var(--disp);margin:0}.tb50 .cz50 .sb21{margin:4px 0 0;font:400 13.5px/1.5 var(--sans);color:var(--dim)}.cz50{display:flex;justify-content:space-between;align-items:flex-start;gap:14px 24px;flex-wrap:wrap}.co50{display:flex;gap:8px}.co50 input,.co50 select{height:42px;border:0!important;border-radius:12px;background-color:var(--panel2)!important;color:var(--ink);font:500 14.5px var(--sans);padding:0 14px}.co50 select{padding-right:34px!important}.co50 input{width:190px;box-sizing:border-box}' +
    '.ta50{list-style:none;margin:14px 0 0;padding:0}.ta50 li{display:grid;grid-template-columns:minmax(180px,1.5fr) minmax(130px,.8fr) 130px minmax(130px,1fr) 66px;gap:0 22px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}.ta50 li:first-child{border:0}.ta50 button{all:unset;box-sizing:border-box;cursor:pointer;min-width:0;border-radius:8px}.ta50 button>b{display:block;font:600 15px/1.35 var(--sans);color:var(--ink);overflow-wrap:anywhere}.ta50 small{display:block;font:400 13px/1.4 var(--sans);color:var(--dim)}' +
    '.te50{display:flex;align-items:center;gap:8px;font:400 13.5px/1.3 var(--sans);color:var(--mute)}.te50 i{width:9px;height:9px;border-radius:50%;flex:none}.mi50{display:flex;align-items:flex-end;gap:3px;height:30px}.mi50 u{flex:1;border-radius:2px 2px 0 0;background:var(--cal);text-decoration:none}.mi50 u.ce{background:var(--line2)}.nu50{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;align-items:center}.nu50 b{text-align:right;font:650 16px var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.nu50 i{height:9px;border-radius:5px;background:var(--panel2);overflow:hidden}.nu50 u{display:block;height:100%;border-radius:5px;background:var(--cal)}' +
    '.ca50{font:600 13.5px var(--sans);font-style:normal;color:var(--dim);text-align:right;white-space:nowrap}.ca50.su{color:#2F7D6B}.ca50.ba{color:var(--ale)}body:not(.light) .ca50.su{color:#8FD0BF}.no50{margin:14px 4px 0;font:400 13.5px/1.6 var(--sans);color:var(--dim);max-width:980px}.h37 p b{font-weight:600;color:var(--ink)}' +
    '@media (max-width:1200px){.ta50 li{grid-template-columns:minmax(160px,1.4fr) 110px minmax(110px,1fr) 60px;gap:0 16px}.ta50 .te50{display:none}}@media (max-width:999px){.g50{grid-template-columns:minmax(0,1fr);gap:12px;margin-bottom:12px}}' +
    '@media (max-width:640px){.co50{width:100%;flex-direction:column}.co50 input,.co50 select{width:100%;height:46px;font-size:16px}.ta50 li{grid-template-columns:minmax(0,1fr) 76px 58px;gap:0 12px;padding:12px 0}.nu50{display:block}.nu50 i{display:none}.nu50 b{display:block;font-size:18px}.ta50 .ca50{grid-column:3;grid-row:2;font-size:12.5px}.ta50 button{grid-row:1/span 2;min-height:44px}.ta50 .mi50{grid-row:1/span 2}.po50 li{grid-template-columns:32px minmax(0,1fr) 36px;gap:10px}}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-m50],[data-t50]'); if (!b) return;
    if (b.dataset.t50) { M50.n = b.dataset.t50 === '1' ? 999 : 15; pintar(); return; }
    S.f.med = [b.dataset.m50]; S.f.sinmed = []; M39.vacio = false; S.vista = 'noticias'; pintar(); window.scrollTo(0, 0);
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'o50') { M50.ord = e.target.value; M50.n = 15; pintar(); } });
  // Al buscar solo cambia la tabla: el cuadro no pierde lo que se está escribiendo.
  document.addEventListener('input', function (e) { if (e.target.id !== 'q50') return; M50.q = lt(e.target.value); var t = document.getElementById('t50'); if (t) t.innerHTML = tabla50(datos50()); });
  var pi = pintar;
  pintar = function () {
    var q = document.getElementById('q50'), f = q && document.activeElement === q, r = pi.apply(this, arguments), n = document.getElementById('q50');
    if (f && n && n !== q) { n.focus({ preventScroll: true }); n.setSelectionRange(n.value.length, n.value.length); }
    return r;
  };
})();
