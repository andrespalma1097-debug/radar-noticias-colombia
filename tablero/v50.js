/* ================= v1.6 · Medios: quién informa, cuánto y quién llega primero =================
   El radar mide las noticias y también a quienes las cuentan. Todo sale de las mismas notas y de los mismos filtros.
   «Primero» es el medio con la hora de publicación más temprana entre los que contaron la misma noticia. No compite:
   · una nota sin hora (varios medios solo dan la fecha y queda a medianoche);
   · una noticia que nadie más contó en las seis horas siguientes: suele ser otra etapa del mismo asunto;
   · un empate en el mismo minuto;
   · una entidad pública que informa sobre sí misma. */
var M50 = { ord: 'n', asc: false, q: '', ver: 'n', an: 0, h: {}, hn: -1 };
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
/* Logo del medio: el ícono que publica su propio sitio. El dominio sale de los enlaces de sus notas; si no hay ícono, quedan sus iniciales. */
var SITIO50 = { 'El Universal (Cartagena)': 'eluniversal.com.co', 'El Pilón': 'elpilon.com.co', 'Europa Press': 'europapress.es', 'CONtexto ganadero': 'contextoganadero.com', 'AS Colombia': 'as.com', 'Alcaldía de Santiago de Cali': 'cali.gov.co' };
function sitios50() {
  if (M50.hn === S.rows.length) return; var c = {}; M50.hn = S.rows.length;
  S.rows.forEach(function (r) { var d = /^https?:\/\/([^\/:?#]+)/i.exec(r.url || ''); if (!d || /(^|\.)google\./i.test(d[1])) return; d = d[1].toLowerCase(); var o = c[r.src] || (c[r.src] = {}); o[d] = (o[d] || 0) + 1; });
  M50.h = {}; Object.keys(c).forEach(function (m) { M50.h[m] = top(c[m], 1)[0][0]; });
}
function logo50(m, cls) {
  var d = M50.h[m] || SITIO50[m], p = m.replace(/^(el|la|los|las|diario|noticias|revista|peri[oó]dico|alcald[ií]a de|gobernaci[oó]n de(l| la)?)\s+/i, '').split(/[\s()–.,-]+/).filter(function (x) { return x.length > 2 || /\d/.test(x); }), i = p.length > 1 ? p[0].charAt(0) + p[1].charAt(0) : (p[0] || m).slice(0, 2);
  return '<span class="lg50 ' + (cls || '') + '" aria-hidden="true">' + esc(i.toUpperCase()) + (d ? '<img src="https://www.google.com/s2/favicons?domain=' + encodeURIComponent(d) + '&amp;sz=128" alt="" decoding="async" referrerpolicy="no-referrer">' : '') + '</span>';
}
function datos50() {
  sitios50(); var f = S.f, a = f.med, b = f.sinmed, hs, hp = null, ra = null; f.med = []; f.sinmed = [];
  try { hs = unicas20(); if (!S.rango35 && S.hCarga >= 2 * f.h) { hp = unicas20(true); ra = notas20(hp); } } finally { f.med = a; f.sinmed = b; }
  var rs = notas20(hs), ts = rs.map(function (r) { return r.ts; }), t1 = S.rango35 ? Math.max.apply(null, ts) : now(), t0 = S.rango35 ? Math.min.apply(null, ts) : t1 - f.h * H, N = !S.rango35 && f.h <= 12 ? f.h * 2 : 24, paso = (t1 - t0) / N || 1, M = {}, com = 0, emp = 0, car = [], cero = function (n) { return Array.apply(null, Array(n)).map(function () { return 0; }); }, tot = cero(N), an = ra ? cero(N) : null, pa = ra ? cnt(ra, function (r) { return r.src; }) : null;
  rs.forEach(function (r) {
    var x = M[r.src] || (M[r.src] = { m: r.src, n: 0, s: cero(N), hh: cero(24), c: {}, pr: 0, co: 0, v: [], sh: 0, u: 0 }), i = Math.max(0, Math.min(N - 1, Math.floor((r.ts - t0) / paso))), g = GRUPO_DE[r.cat] || 'Otros temas'; x.n++; x.s[i]++; tot[i]++; x.c[g] = (x.c[g] || 0) + 1;
    if (sinHora50(r)) x.sh++; else { x.hh[+hhmm(r.ts).slice(0, 2)]++; x.u = Math.max(x.u, r.ts); }
  });
  if (ra) ra.forEach(function (r) { an[Math.max(0, Math.min(N - 1, Math.floor((r.ts - t0 + (t1 - t0)) / paso)))]++; });
  hs.forEach(function (h) {
    var l = llegada50(h); if (!l) return; com++; l.o.forEach(function (r) { M[r.src].co++; });
    if (l.d < 1) { emp++; return; } M[l.o[0].src].pr++; M[l.o[0].src].v.push(l.d); car.push({ h: h, l: l });
  });
  var pp = {}; if (hp) hp.forEach(function (h) { var l = llegada50(h); if (l && l.d >= 1) { var m = l.o[0].src; pp[m] = (pp[m] || 0) + 1; } });
  var L = Object.keys(M).map(function (k) { var x = M[k]; x.ant = pa ? pa[k] || 0 : null; x.dif = pa && x.ant >= 5 ? Math.round((x.n - x.ant) / x.ant * 100) : null; x.v.sort(function (p, q) { return p - q; }); x.med = x.v.length ? x.v[x.v.length >> 1] : null; x.tema = top(x.c, 1)[0][0]; x.ent = ENT50.test(k); x.cada = (t1 - t0) / x.n; x.pct = x.n / rs.length * 100; x.ac = x.co ? x.pr / x.co * 100 : null; return x; })
    .sort(function (p, q) { return q.n - p.n || p.m.localeCompare(q.m, 'es'); });
  L.forEach(function (x, i) { x.pu = i + 1; });
  return { L: L, pp: hp ? pp : null, hs: hs, rs: rs, com: com, emp: emp, car: car, pa: pa, tot: tot, an: an, N: N, paso: paso, t0: t0, t1: t1 };
}
/* ---- El podio y los puestos del 4 al 10 ---- */
function puestos50(D) {
  var pr = M50.ver === 'pr', v = function (x) { return pr ? x.pr : x.n; }, l = D.L.filter(function (x) { return ve39(x.m) && v(x) > 0; }).sort(function (a, b) { return v(b) - v(a) || (pr ? b.ac - a.ac : a.pu - b.pu); }), an = pr ? D.pp : D.pa, o = {};
  if (an) Object.keys(an).sort(function (a, b) { return an[b] - an[a] || a.localeCompare(b, 'es'); }).forEach(function (m, i) { o[m] = i + 1; });
  return l.slice(0, 10).map(function (x, i) { return { x: x, p: i + 1, v: v(x), s: an ? o[x.m] ? o[x.m] - i - 1 : 'nuevo' : null }; });
}
function sube50(s) { return s === null ? '' : s === 'nuevo' ? '<em class="su">Nuevo</em>' : s > 0 ? '<em class="su" title="Subió ' + pl20(s, 'puesto', 'puestos') + '">▲ ' + s + '</em>' : s < 0 ? '<em class="ba" title="Bajó ' + pl20(-s, 'puesto', 'puestos') + '">▼ ' + -s + '</em>' : '<em title="Sigue en el mismo puesto">=</em>'; }
function frase50(q) { var x = q.x; return M50.ver === 'pr' ? 'de ' + fN(x.co) + ' que compartió' : 'una cada ' + dur50(x.cada); }
function podio50(D) {
  var l = puestos50(D), pr = M50.ver === 'pr', u = function (n) { return pr ? n === 1 ? 'vez primero' : 'veces primero' : n === 1 ? 'nota' : 'notas'; }; if (!l.length) return '<p class="sb21">' + (pr ? 'Todavía no hay noticias contadas por varios medios con estos filtros.' : 'No hay notas con estos filtros.') + '</p>';
  var p = l.slice(0, 3), or = p.length === 3 ? [p[1], p[0], p[2]] : p;
  return '<div class="ra50' + (l.length > 3 ? '' : ' so50') + '"><div class="po50">' + or.map(function (q) { return '<button type="button" class="p' + q.p + '" data-m50="' + esc(q.x.m) + '" aria-label="Puesto ' + q.p + ', ' + esc(q.x.m) + ', ' + fN(q.v) + ' ' + u(q.v) + '. Ver sus noticias">' + logo50(q.x.m, 'g50') + '<strong>' + esc(q.x.m) + '</strong><b>' + fN(q.v) + '</b><small>' + u(q.v) + '<br>' + frase50(q) + '</small><span class="es50"><i>' + q.p + '</i>' + (q.s ? sube50(q.s) : '') + '</span></button>'; }).join('') + '</div>' +
    (l.length > 3 ? '<ol class="pu50" start="4">' + l.slice(3).map(function (q) { return '<li><button type="button" data-m50="' + esc(q.x.m) + '" title="Ver las noticias de ' + esc(q.x.m) + '"><i>' + q.p + '</i>' + logo50(q.x.m) + '<span><strong>' + esc(q.x.m) + '</strong><small>' + frase50(q) + '</small></span>' + sube50(q.s) + '<b>' + fN(q.v) + '</b></button></li>'; }).join('') + '</ol>' : '') + '</div>';
}
/* ---- Cuatro datos que se leen de una ---- */
function datosUna50(D) {
  var L = D.L.filter(function (x) { return ve39(x.m) && !x.ent; }), o = [], ho = function (x, a, b) { return x.hh.slice(a, b).reduce(function (p, v) { return p + v; }, 0); }, mejor = function (f, min) { var q = L.filter(function (x) { return f(x) !== null && f(x) >= min; }).sort(function (a, b) { return f(b) - f(a) || a.pu - b.pu; })[0]; return q; };
  var a = mejor(function (x) { return x.co >= 12 ? x.ac : null; }, 1), b = mejor(function (x) { return x.dif !== null && x.ant >= 15 ? x.dif : null; }, 1), c = mejor(function (x) { return ho(x, 4, 7); }, 3), d = mejor(function (x) { return ho(x, 21, 24) + ho(x, 0, 4); }, 3);
  if (a) o.push(['El más rápido', a, 'Publicó primero ' + fN(a.pr) + ' de las ' + fN(a.co) + ' noticias que compartió con otros medios']);
  if (b) o.push(['El que más creció', b, 'Publicó ' + pl20(b.n, 'nota', 'notas') + '; en el periodo anterior fueron ' + fN(b.ant)]);
  if (c) o.push(['El más madrugador', c, pl20(ho(c, 4, 7), 'nota', 'notas') + ' entre las 4 y las 7 de la mañana']);
  if (d) o.push(['El más trasnochador', d, pl20(ho(d, 21, 24) + ho(d, 0, 4), 'nota', 'notas') + ' entre las 9 de la noche y las 4 de la mañana']);
  return o.length ? '<div class="da50">' + o.map(function (q) { return '<button type="button" data-m50="' + esc(q[1].m) + '" title="Ver las noticias de ' + esc(q[1].m) + '">' + logo50(q[1].m, 'm50') + '<span><small>' + q[0] + '</small><strong>' + esc(q[1].m) + '</strong><em>' + q[2] + '</em></span></button>'; }).join('') + '</div>' : '';
}
/* ---- Quién la dio primero: el orden en que cada medio publicó la misma noticia ---- */
function primicias50(D) {
  var l = D.car.filter(function (c) { return c.l.o.some(function (r) { return ve39(r.src); }); }).sort(function (a, b) { return b.h.medios - a.h.medios || b.h.t0 - a.h.t0; }).slice(0, 6); if (!l.length) return '';
  var mas = function (m) { return m < 1 ? 'a la par' : m < 60 ? '+' + m + ' min' : '+' + (m / 60 < 10 ? (Math.round(m / 6) / 10).toString().replace('.', ',') : Math.round(m / 60)) + ' h'; };
  return '<div class="ti50"><h2>Quién la dio primero</h2><p>Las noticias que más medios contaron y el orden en que las publicaron.</p></div><div class="pm50">' + l.map(function (c) {
    var o = c.l.o, r = o[0], u = url20(r), sig = o.slice(1, 5), q = o.length - 1 - sig.length;
    return '<article class="pz21"><h3>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : esc(r.t)) + '</h3><button type="button" class="gn50" data-m50="' + esc(r.src) + '">' + logo50(r.src, 'm50') + '<span><strong>' + esc(r.src) + '</strong><em>la publicó primero, a las ' + hhmm(r.ts) + '</em></span></button><ol>' +
      sig.map(function (n) { var m = Math.round((n.ts - r.ts) / 6e4); return '<li title="' + esc(n.src) + ', ' + hhmm(n.ts) + '">' + logo50(n.src) + '<b>' + mas(m) + '</b><small>' + esc(n.src) + '</small></li>'; }).join('') + (q > 0 ? '<li><span class="lg50 mq50">+' + fN(q) + '</span><b>después</b><small>' + (q === 1 ? 'otro medio' : 'otros medios') + '</small></li>' : '') + '</ol></article>'; }).join('') + '</div>';
}
/* ---- Tabla completa: se ordena tocando el encabezado ---- */
var COL50 = [['pu', '#', 'Puesto por cantidad de notas'], ['m', 'Medio', ''], ['n', 'Notas', 'Notas publicadas en el periodo'], ['pct', '% del total', 'Parte de todas las notas'], ['dif', 'Cambio', 'Comparado con el periodo anterior'], ['tr', 'Tendencia', 'Ritmo a lo largo del periodo'], ['cada', 'Publica cada', 'Tiempo promedio entre una nota y otra'], ['u', 'Última nota', 'Hora de su nota más reciente'], ['pr', 'Fue primero', 'Veces que publicó antes que los demás'], ['med', 'Ventaja', 'Cuánto se adelanta normalmente al segundo']];
function dur50(ms) { var m = Math.max(1, Math.round(ms / 6e4)); if (m < 60) return m + ' min'; var h = ms / 36e5; return h < 10 ? h.toFixed(1).replace('.', ',').replace(',0', '') + ' h' : Math.round(h) + ' h'; }
function orden50(L) {
  var q = norm15(M50.q).trim(), k = M50.ord === 'tr' ? 'dif' : M50.ord, sg = M50.asc ? 1 : -1;
  return L.filter(function (x) { return ve39(x.m) && (!q || norm15(x.m).indexOf(q) >= 0); }).sort(function (a, b) { if (k === 'm') return sg * a.m.localeCompare(b.m, 'es'); var p = a[k], z = b[k], np = p == null || k === 'u' && !p, nz = z == null || k === 'u' && !z; return np || nz ? np - nz || a.pu - b.pu : sg * (p - z) || a.pu - b.pu; });
}
function chispa50(s) { var mx = Math.max.apply(null, s.concat([1])), n = s.length, p = s.map(function (v, i) { return (i / (n - 1) * 96 + 2).toFixed(1) + ' ' + (24 - v / mx * 21).toFixed(1); }); return '<svg class="ch50" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d="M2 25L' + p.join('L') + 'L98 25Z" fill="var(--cal)" opacity=".22"/><path d="M' + p.join('L') + '" fill="none" stroke="var(--cal)" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>'; }
function filas50(D) {
  var l = orden50(D.L), n = '<span class="nd50">–</span>'; if (!l.length) return '<tr><td colspan="10" class="va50">Ningún medio coincide con esa búsqueda.</td></tr>';
  return l.map(function (x) {
    var d = x.dif === null ? n : '<em class="' + (x.dif > 4 ? 'su' : x.dif < -4 ? 'ba' : '') + '">' + (x.dif > 0 ? '▲ ' : x.dif < 0 ? '▼ ' : '') + fN(Math.abs(x.dif)) + '\u00a0%</em>';
    return '<tr><td>' + x.pu + '</td><th scope="row">' + logo50(x.m, 'c50') + '<button type="button" data-m50="' + esc(x.m) + '" title="Ver las noticias de ' + esc(x.m) + '">' + esc(x.m) + '</button><small><i style="background:' + COLG[x.tema] + '"></i>' + (x.ent ? 'Entidad pública' : esc(x.tema)) + '</small></th><td><b>' + fN(x.n) + '</b></td><td>' + (x.pct < .1 ? '<0,1' : x.pct.toFixed(1).replace('.', ',')) + '\u00a0%</td><td>' + d + '</td><td class="tc50">' + (x.n > 1 && x.sh <= x.n / 2 ? chispa50(x.s) : n) + '</td><td>' + (x.n > 1 ? dur50(x.cada) : n) + '</td><td>' + (x.u ? haceTxt(x.u) : '<span class="nd50" title="Este medio solo publica la fecha">Sin hora</span>') + '</td><td>' + (x.co ? '<b>' + fN(x.pr) + '</b> <span class="nd50">de ' + fN(x.co) + '</span>' : n) + '</td><td>' + (x.med === null ? n : lapso42(x.med * 6e4)) + '</td></tr>'; }).join('');
}
VISTAS.medios = function () {
  var D = datos50(), per = S.rango35 ? '' : ' en las últimas ' + S.f.h + ' horas'; if (!D.rs.length) return '<div class="h37"><div><h1>Medios</h1><p>No hay noticias con estos filtros.</p></div></div>';
  var P = D.L.filter(function (x) { return x.pr && ve39(x.m); }).sort(function (a, b) { return b.pr - a.pr || b.ac - a.ac; }), no = D.L[0], V = D.L.filter(function (x) { return ve39(x.m); }), igual = P.length && P[0].m === no.m;
  var an = M50.an; M50.an = 1; var bt = function (v, t) { return '<button type="button" data-v50="' + v + '" class="' + (M50.ver === v ? 'on' : '') + '" aria-pressed="' + (M50.ver === v) + '">' + t + '</button>'; };
  return '<div class="v50' + (an ? '' : ' nu50') + '"><div class="h37"><div><h1>' + pl20(D.L.length, 'medio publicó', 'medios publicaron') + ' ' + pl20(D.rs.length, 'nota', 'notas') + '</h1><p>' + (igual ? '<b>' + esc(no.m) + '</b> fue el que más publicó' + per + ' y también el que más veces dio la noticia primero' : '<b>' + esc(no.m) + '</b> fue el que más publicó' + per + (P.length ? ', pero <b>' + esc(P[0].m) + '</b> fue el que más veces dio la noticia primero' : '')) + '.</p></div></div>' +
    '<section class="pz21 cp50"><div class="cz50"><div><h3>' + (M50.ver === 'pr' ? 'Los que llegan primero' : 'Los que más publican') + '</h3><p class="sb21">' + (M50.ver === 'pr' ? 'Cuántas veces cada medio publicó una noticia antes que todos los demás.' : 'Los diez medios con más notas' + per + '.') + (D.pa ? ' La flecha dice cuántos puestos subió o bajó.' : '') + '</p></div><div class="sg50" role="group" aria-label="Ordenar por">' + bt('n', 'Más publican') + bt('pr', 'Llegan primero') + '</div></div>' + podio50(D) + '</section>' +
    datosUna50(D) + primicias50(D) +
    '<section class="pz21 tb50"><div class="cz50"><div><h3>Todos los medios</h3><p class="sb21">Toca el título de una columna para ordenar o el nombre de un medio para ver sus noticias.</p></div><div class="co50"><input id="q50" type="search" maxlength="40" autocomplete="off" placeholder="Buscar un medio" aria-label="Buscar un medio" value="' + esc(M50.q) + '"><button type="button" data-e50="1">Descargar tabla</button></div></div>' +
    '<div class="ct50" tabindex="0" role="region" aria-label="Tabla de medios"><table><thead><tr>' + COL50.map(function (c) { var on = M50.ord === c[0]; return '<th scope="col"' + (on ? ' aria-sort="' + (M50.asc ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-o50="' + c[0] + '" title="' + c[2] + '">' + c[1] + '<i>' + (on ? (M50.asc ? '↑' : '↓') : '') + '</i></button></th>'; }).join('') + '</tr></thead><tbody id="t50">' + filas50(D) + '</tbody></table></div></section>' +
    '<p class="no50">El orden de llegada sale de la hora que declara cada medio, así que muestra quién publicó antes y no quién copió a quién. No se tienen en cuenta los medios que solo informan la fecha, las entidades públicas, los empates en el mismo minuto ni las noticias que nadie más contó en las seis horas siguientes.</p></div>';
};
(function () {
  var st = document.createElement('style');
  st.textContent = '.h37 p b{font-weight:600;color:var(--ink)}.v50 button{font-family:var(--sans)}.v50 em{font-style:normal}.v50 em.su{color:#2F7D6B}.v50 em.ba{color:var(--ale)}body:not(.light) .v50 em.su{color:#8FD0BF}' +
    '.cz50{display:flex;justify-content:space-between;align-items:flex-start;gap:12px 24px;flex-wrap:wrap}.cz50 h3{margin:0;font:650 17px/1.25 var(--disp)}.cz50 .sb21{margin:4px 0 0;font:400 13.5px/1.5 var(--sans);color:var(--dim)}' +
    '.sg50{display:flex;background:var(--panel2);border-radius:12px;padding:3px}.sg50 button{border:0;border-radius:9px;background:none;color:var(--mute);font-weight:600;font-size:14px;padding:0 16px;height:38px;cursor:pointer}.sg50 button.on{background:#A6C9EA;color:#1D2B3A}' +
    '.lg50{position:relative;flex:none;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:12px;background:#fff;color:#4A7BA6;font:700 14px var(--disp);box-shadow:0 0 0 1px rgba(29,43,58,.08),0 3px 10px -5px rgba(29,43,58,.35);overflow:hidden}.lg50 img{position:absolute;inset:0;width:100%;height:100%;padding:14%;box-sizing:border-box;object-fit:contain;background:#fff}.lg50.m50{width:56px;height:56px;border-radius:16px;font-size:18px}.lg50.g50{width:84px;height:84px;border-radius:24px;font-size:26px}.lg50.c50{width:34px;height:34px;border-radius:10px;font-size:12px}.lg50.mq50{background:var(--panel2);color:var(--ink);box-shadow:none}' +
    '.v50>.cp50{margin:0 0 16px;padding-bottom:0!important;overflow:hidden}.ra50{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px 48px;margin-top:18px}.so50{grid-template-columns:minmax(0,1fr)}' +
    '.po50{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end}.po50>button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;font-family:var(--sans)}.po50 strong{margin-top:12px;font:650 17px/1.2 var(--disp);color:var(--ink);max-width:100%;overflow-wrap:anywhere}.po50 b{margin-top:4px;font:650 38px/1.05 var(--disp);letter-spacing:-.025em;color:var(--ink)}.po50 small{margin-top:3px;font:400 13.5px/1.4 var(--sans);color:var(--mute)}.po50 .p1 .lg50{width:112px;height:112px;border-radius:30px;font-size:34px}.po50 .p1 strong{font-size:21px}.po50 .p1 b{font-size:54px}' +
    '.es50{width:100%;box-sizing:border-box;margin-top:14px;border-radius:16px 16px 0 0;display:flex;flex-direction:column;align-items:center;padding-top:10px;gap:2px;transition:filter .15s}.es50 i{font:700 40px/1 var(--disp);font-style:normal;color:#1D2B3A}.es50 em{font:600 13.5px var(--sans);color:#33475B!important}.p1 .es50{height:172px;background:#9CC4E8}.p1 .es50 i{font-size:62px}.p2 .es50{height:118px;background:#BFDaF1}.p3 .es50{height:84px;background:#DBE9F6}body:not(.light) .p2 .es50{background:#7FAACF}body:not(.light) .p3 .es50{background:#6A8FB0}.po50>button:hover .es50{filter:brightness(.96)}.po50>button:hover strong{text-decoration:underline}' +
    '.pu50{list-style:none;margin:0;padding:0 0 14px;display:flex;flex-direction:column}.pu50 li{flex:1;display:flex;border-bottom:1px solid var(--line)}.pu50 li:last-child{border:0}.pu50 button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:grid;grid-template-columns:26px 42px minmax(0,1fr) 44px 58px;gap:14px;align-items:center;padding:8px;border-radius:12px;min-height:58px}.pu50 button:hover{background:var(--panel2)}.pu50 i{font:650 19px var(--disp);font-style:normal;color:var(--dim);text-align:right}.pu50 span:not(.lg50){min-width:0}.pu50 strong{display:block;font:600 15.5px/1.25 var(--sans);color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pu50 small{font:400 13px var(--sans);color:var(--dim)}.pu50 em{font:600 13.5px var(--sans);color:var(--dim);text-align:right}.pu50 b{font:650 24px var(--disp);color:var(--ink);text-align:right;letter-spacing:-.015em}' +
    '.da50{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-bottom:26px}.da50 button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:16px;align-items:center;background:var(--panel);border-radius:18px;padding:18px 20px;box-shadow:0 1px 2px rgba(29,43,58,.04),0 12px 30px -20px rgba(29,43,58,.28)}body:not(.light) .da50 button{box-shadow:none}.da50 span:not(.lg50){min-width:0}.da50 small{display:block;font:600 13px var(--sans);color:var(--acc)}.da50 strong{display:block;margin:2px 0 3px;font:650 20px/1.15 var(--disp);color:var(--ink)}.da50 em{font:400 13.5px/1.4 var(--sans);color:var(--mute)}.da50 button:hover strong{text-decoration:underline}' +
    '.ti50{margin:0 0 14px}.ti50 h2{margin:0;font:650 22px/1.2 var(--disp);letter-spacing:-.015em;color:var(--ink)}.ti50 p{margin:4px 0 0;font:400 14.5px var(--sans);color:var(--mute)}' +
    '.pm50{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:16px}.pm50 .pz21{margin:0;display:flex;flex-direction:column}#vista .pm50 .pz21>h3{font:650 17px/1.32 var(--disp);margin:0;text-wrap:pretty}.pm50 h3 a{color:inherit;text-decoration:none}.pm50 h3 a:hover{text-decoration:underline}.gn50{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:14px;margin:auto 0 0;padding:16px 0 0}.gn50 span:not(.lg50){min-width:0}.gn50 strong{display:block;font:650 17px/1.2 var(--disp);color:var(--ink)}.gn50 em{font:400 13.5px var(--sans);color:var(--mute)}.gn50:hover strong{text-decoration:underline}' +
    '.pm50 ol{list-style:none;margin:16px 0 0;padding:14px 0 0;border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.pm50 li{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}.pm50 li b{margin-top:7px;font:650 13px var(--sans);color:var(--ink);white-space:nowrap}.pm50 li small{font:400 11.5px/1.25 var(--sans);letter-spacing:-.015em;color:var(--dim);width:calc(100% + 6px);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '@media (prefers-reduced-motion:no-preference){.nu50 .es50{animation:sub50 .7s cubic-bezier(.2,.8,.2,1) both;transform-origin:bottom}.nu50 .p3 .es50{animation-delay:.05s}.nu50 .p2 .es50{animation-delay:.2s}.nu50 .p1 .es50{animation-delay:.35s}@keyframes sub50{from{height:0}}}' +
    '.co50{display:flex;gap:8px;flex-wrap:wrap}.co50 input,.co50 button{height:42px;border:0!important;border-radius:12px;background:var(--panel2)!important;color:var(--ink);font:500 14.5px var(--sans);padding:0 14px}.co50 input{width:200px;box-sizing:border-box}.co50 button{font-weight:600;cursor:pointer}' +
    '.ct50{margin-top:14px;max-height:min(680px,78vh);overflow:auto;border-radius:12px;scrollbar-width:thin}.ct50 table{border-collapse:separate;border-spacing:0;width:100%;font:400 14px/1.35 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.ct50 thead th{position:sticky;top:0;z-index:2;background:var(--panel2);padding:0;text-align:right}.ct50 thead th:nth-child(2){text-align:left;left:0;z-index:3}.ct50 thead button{all:unset;box-sizing:border-box;cursor:pointer;padding:11px 9px;font:600 13px var(--sans);color:var(--mute);white-space:nowrap;width:100%}.ct50 thead button:hover,.ct50 [aria-sort] button{color:var(--ink)}.ct50 thead i{display:inline-block;margin-left:3px;font-style:normal;color:var(--acc)}.ct50 thead th:first-child{border-radius:12px 0 0 0}.ct50 thead th:last-child{border-radius:0 12px 0 0}' +
    '.ct50 td,.ct50 tbody th{padding:9px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap;background:var(--panel)}.ct50 td:first-child{color:var(--dim);width:34px}.ct50 tbody th{padding-left:56px!important;text-align:left;font-weight:400;position:sticky;left:0;z-index:1}.ct50 tbody th .lg50{position:absolute;left:10px;top:50%;margin-top:-17px}.ct50 tbody th button{all:unset;cursor:pointer;font:600 14.5px/1.3 var(--sans);color:var(--ink);display:block;max-width:230px;overflow:hidden;text-overflow:ellipsis}.ct50 tbody th button:hover{color:var(--acc);text-decoration:underline}.ct50 small{display:flex;align-items:center;gap:6px;font:400 12.5px var(--sans);color:var(--dim)}.ct50 small i{width:8px;height:8px;border-radius:50%}.ct50 tbody tr:hover>*{background:var(--panel2)}.ct50 em{font-style:normal;font-weight:600;color:var(--dim)}.ct50 em.su{color:#2F7D6B}.ct50 em.ba{color:var(--ale)}body:not(.light) .ct50 em.su{color:#8FD0BF}.nd50{color:var(--dim)}.ch50{width:96px;height:26px;display:inline-block;vertical-align:middle}.va50{text-align:left!important;padding:22px 12px!important}' +
    '.co50 button:focus-visible,.ct50:focus-visible,.ct50 button:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}.no50{margin:14px 4px 0;font:400 13.5px/1.6 var(--sans);color:var(--dim);max-width:980px}' +
    '.sg50 button:focus-visible,.po50>button:focus-visible,.pu50 button:focus-visible,.da50 button:focus-visible,.gn50:focus-visible{outline:2px solid var(--acc);outline-offset:2px}@media (max-width:1180px){.ra50{gap:16px 26px}.pm50{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:900px){.ra50{grid-template-columns:minmax(0,1fr)}.po50{border-bottom:1px solid var(--line)}}@media (max-width:760px){.sg50{width:100%}.sg50 button{flex:1;height:44px}.po50{gap:7px}.po50 .lg50.g50{width:62px;height:62px;border-radius:18px;font-size:20px}.po50 .p1 .lg50.g50{width:82px;height:82px;border-radius:23px;font-size:26px}.po50 strong{font-size:14.5px;margin-top:9px}.po50 .p1 strong{font-size:17px}.po50 b{font-size:28px}.po50 .p1 b{font-size:40px}.po50 small{font-size:12.5px}.p1 .es50{height:120px}.p2 .es50{height:84px}.p3 .es50{height:62px}.es50 i{font-size:28px}.p1 .es50 i{font-size:46px}.pu50 button{grid-template-columns:22px 42px minmax(0,1fr) 38px 46px;gap:10px;padding:8px 0}.pu50 b{font-size:20px}.da50{grid-template-columns:minmax(0,1fr);gap:10px;margin-bottom:22px}.pm50{grid-template-columns:minmax(0,1fr);gap:12px}.co50{width:100%}.co50 input{flex:1 1 100%;height:46px;font-size:16px}.co50 button{flex:1;height:46px}.ct50{margin-left:-6px;margin-right:-6px}.ct50 td:first-child,.ct50 thead th:first-child{display:none}.ct50 tbody th button{max-width:140px;white-space:normal}.ct50 td,.ct50 tbody th{padding:10px 9px}}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    var t = e.target, b; if (!t || !t.closest || S.vista !== 'medios') return;
    if ((b = t.closest('[data-m50]'))) { S.f.med = [b.dataset.m50]; S.f.sinmed = []; M39.vacio = false; S.vista = 'noticias'; tip(); pintar(); window.scrollTo(0, 0); return; }
    if ((b = t.closest('[data-v50]'))) { M50.ver = b.dataset.v50; M50.an = 0; pintar(); b = document.querySelector('[data-v50="' + M50.ver + '"]'); if (b) b.focus({ preventScroll: true }); return; }
    if ((b = t.closest('[data-o50]'))) { var k = b.dataset.o50; if (M50.ord === k) M50.asc = !M50.asc; else { M50.ord = k; M50.asc = k === 'm' || k === 'pu' || k === 'cada'; } var c = document.querySelector('.ct50'), x = c.scrollLeft; pintar(); c = document.querySelector('.ct50'); if (c) { c.scrollLeft = x; var n = c.querySelector('[data-o50="' + k + '"]'); if (n) n.focus({ preventScroll: true }); } return; }
    if (t.closest('[data-e50]')) {
      var D = datos50(), q = function (v) { v = v == null ? '' : String(v); if (/^[=+\-@]/.test(v) && isNaN(+v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, li = [['Puesto', 'Medio', 'Tema principal', 'Notas', 'Porcentaje del total', 'Cambio %', 'Minutos entre notas', 'Última nota', 'Fue primero', 'Noticias compartidas', 'Ventaja típica en minutos'].map(q).join(';')];
      orden50(D.L).forEach(function (x) { li.push([x.pu, x.m, x.tema, x.n, x.pct.toFixed(1).replace('.', ','), x.dif, Math.round(x.cada / 6e4), x.u ? bog35(x.u) + ' ' + hhmm(x.u) : '', x.pr, x.co, x.med].map(q).join(';')); });
      descargar(new Blob(['\ufeff' + li.join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'Medios ' + bog35(now()) + '.csv');
    }
  });
  // Al buscar solo cambia la tabla: el cuadro no pierde lo que se está escribiendo.
  document.addEventListener('input', function (e) { if (e.target.id !== 'q50') return; M50.q = lt(e.target.value); var t = document.getElementById('t50'); if (t) t.innerHTML = filas50(datos50()); });
  // Un ícono que no carga o que viene diminuto se quita y quedan las iniciales.
  ['error', 'load'].forEach(function (ev) { document.addEventListener(ev, function (e) { var i = e.target; if (i && i.tagName === 'IMG' && i.parentNode && i.parentNode.classList.contains('lg50') && (ev === 'error' || i.naturalWidth < 24 && !i.parentNode.classList.contains('c50'))) i.remove(); }, true); });
  var pi = pintar;
  pintar = function () {
    if (S.vista !== 'medios') M50.an = 0;
    var q = document.getElementById('q50'), f = q && document.activeElement === q, c = document.querySelector('.ct50'), y = c ? [c.scrollTop, c.scrollLeft] : null, r = pi.apply(this, arguments), n = document.getElementById('q50'), d = document.querySelector('.ct50');
    if (f && n && n !== q) { n.focus({ preventScroll: true }); n.setSelectionRange(n.value.length, n.value.length); }
    if (y && d && d !== c) { d.scrollTop = y[0]; d.scrollLeft = y[1]; }
    return r;
  };
})();
