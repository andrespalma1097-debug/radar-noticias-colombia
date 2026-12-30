/* ================= v1.6 · Medios: quién informa, cuánto y quién llega primero =================
   El radar mide las noticias y también a quienes las cuentan. Todo sale de las mismas notas y de los mismos filtros.
   «Primero» es el medio con la hora de publicación más temprana entre los que contaron la misma noticia. No compite:
   · una nota sin hora (varios medios solo dan la fecha y queda a medianoche);
   · una noticia que nadie más contó en las seis horas siguientes: suele ser otra etapa del mismo asunto;
   · un empate en el mismo minuto;
   · una entidad pública que informa sobre sí misma. */
var M50 = { ord: 'n', asc: false, q: '', modo: 'cinco', col: {} };
var CO50 = [['#3E7CC0', '#5B9BD5'], ['#D9603F', '#E0785E'], ['#1F9E86', '#2FA590'], ['#C98A1B', '#C9922E'], ['#B5488C', '#CC6FA6']];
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
/* El color acompaña al medio, no al puesto: si cambia el orden, cada uno conserva el suyo. */
function color50(ms) {
  var libres = CO50.map(function (_, i) { return i; }), o = {}; ms.forEach(function (m) { var i = M50.col[m]; if (i != null && libres.indexOf(i) >= 0) { o[m] = i; libres.splice(libres.indexOf(i), 1); } });
  ms.forEach(function (m) { if (o[m] == null) o[m] = libres.shift(); M50.col[m] = o[m]; }); var k = claro22() ? 0 : 1; Object.keys(o).forEach(function (m) { o[m] = CO50[o[m]][k]; }); return o;
}
function datos50() {
  var f = S.f, a = f.med, b = f.sinmed, hs, ra = null; f.med = []; f.sinmed = [];
  try { hs = unicas20(); if (!S.rango35 && S.hCarga >= 2 * f.h) ra = notas20(unicas20(true)); } finally { f.med = a; f.sinmed = b; }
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
  var L = Object.keys(M).map(function (k) { var x = M[k]; x.ant = pa ? pa[k] || 0 : null; x.dif = pa && x.ant >= 5 ? Math.round((x.n - x.ant) / x.ant * 100) : null; x.v.sort(function (p, q) { return p - q; }); x.med = x.v.length ? x.v[x.v.length >> 1] : null; x.tema = top(x.c, 1)[0][0]; x.ent = ENT50.test(k); x.cada = (t1 - t0) / x.n; x.pct = x.n / rs.length * 100; x.ac = x.co ? x.pr / x.co * 100 : null; return x; })
    .sort(function (p, q) { return q.n - p.n || p.m.localeCompare(q.m, 'es'); });
  L.forEach(function (x, i) { x.pu = i + 1; });
  return { L: L, hs: hs, rs: rs, com: com, emp: emp, car: car, pa: pa, tot: tot, an: an, N: N, paso: paso, t0: t0, t1: t1 };
}
/* ---- Tendencia: líneas por hora, con lectura de todas las series en el punto que se señala ---- */
function linea50(D) {
  var todos = M50.modo === 'todos', cin = D.L.filter(function (x) { return ve39(x.m) && x.sh <= x.n / 2; }).slice(0, 5), col = color50(cin.map(function (x) { return x.m; }));
  var se = todos ? [{ n: 'Este periodo', v: D.tot, c: CO50[0][claro22() ? 0 : 1] }].concat(D.an ? [{ n: 'Periodo anterior', v: D.an, c: 'var(--dim)', g: 1 }] : []) : cin.map(function (x) { return { n: x.m, v: x.s, c: col[x.m] }; });
  if (!se.length) return '<p class="sb21">No hay notas para dibujar.</p>';
  var ch = window.innerWidth < 700, W = ch ? 340 : 760, Hh = ch ? 230 : 350, Lx = 34, R = ch || todos ? 10 : 132, B = 24, T0 = 12, mx = Math.max.apply(null, se.reduce(function (a, s) { return a.concat(s.v); }, [4])), pa = Math.pow(10, Math.floor(Math.log(mx / 3) / Math.LN10)); pa = [1, 2, 5, 10].map(function (m) { return m * pa; }).filter(function (m) { return m >= 1 && mx / m <= 5; })[0] || Math.ceil(mx / 4); mx = Math.ceil(mx / pa) * pa;
  var dx = (W - Lx - R) / (D.N - 1), X = function (i) { return Lx + i * dx; }, Y = function (v) { return T0 + (Hh - T0 - B) * (1 - v / mx); }, g = '', q, hora = function (i) { return D.t1 - D.t0 > 49 * H ? fechaCorta18(dia18(D.t0 + i * D.paso)) : hhmm(D.t0 + i * D.paso); };
  for (q = 0; q <= mx; q += pa) g += '<line x1="' + Lx + '" x2="' + (W - R) + '" y1="' + Y(q).toFixed(1) + '" y2="' + Y(q).toFixed(1) + '" stroke="var(--line2)"/><text x="' + (Lx - 7) + '" y="' + Y(q).toFixed(1) + '" text-anchor="end" dominant-baseline="middle" font-size="12" fill="var(--dim)">' + fN(q) + '</text>';
  var cada = Math.ceil(D.N / (ch ? 4 : 8)); for (q = 0; q < D.N; q += cada) g += '<text x="' + X(q).toFixed(1) + '" y="' + (Hh - 5) + '" text-anchor="' + (q ? 'middle' : 'start') + '" font-size="12" fill="var(--dim)">' + hora(q) + '</text>';
  if (todos) g += '<path d="M' + X(0) + ' ' + Y(0) + D.tot.map(function (v, i) { return 'L' + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join('') + 'L' + X(D.N - 1).toFixed(1) + ' ' + Y(0) + 'Z" fill="' + se[0].c + '" opacity=".13"/>';
  g += se.map(function (s) { return '<path d="' + s.v.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join('') + '" fill="none" stroke="' + s.c + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"' + (s.g ? ' stroke-dasharray="4 5"' : '') + '/>'; }).join('');
  if (!ch && !todos) {   // nombre al final de cada línea, sin encimarse
    var fin = se.map(function (s) { return { s: s, y: Y(s.v[D.N - 1]) }; }).sort(function (a, b) { return a.y - b.y; }); fin.forEach(function (f, i) { f.l = i ? Math.max(f.y, fin[i - 1].l + 16) : f.y; }); var so = fin.length ? fin[fin.length - 1].l - (Hh - B) : 0; if (so > 0) fin.forEach(function (f) { f.l -= so; });
    g += fin.map(function (f) { return '<circle cx="' + X(D.N - 1).toFixed(1) + '" cy="' + f.y.toFixed(1) + '" r="4" fill="' + f.s.c + '" stroke="var(--panel)" stroke-width="2"/><text x="' + (X(D.N - 1) + 11).toFixed(1) + '" y="' + f.l.toFixed(1) + '" dominant-baseline="middle" font-size="12.5" font-weight="600" fill="var(--ink)">' + esc(f.s.n.length > 17 ? f.s.n.slice(0, 16) + '…' : f.s.n) + '</text>'; }).join('');
  }
  M50.lin = se.map(function (s) { return { n: s.n, c: s.c, v: s.v }; }); M50.eje = D.tot.map(function (_, i) { return 'De ' + hhmm(D.t0 + i * D.paso) + ' a ' + hhmm(D.t0 + (i + 1) * D.paso); });
  g += '<line id="cr50" y1="' + T0 + '" y2="' + (Hh - B) + '" stroke="var(--dim)" visibility="hidden"/>' + D.tot.map(function (_, i) { return '<rect x="' + (X(i) - dx / 2).toFixed(1) + '" y="' + T0 + '" width="' + dx.toFixed(1) + '" height="' + (Hh - T0 - B) + '" fill="transparent" data-p50="' + i + '" data-x50="' + X(i).toFixed(1) + '"/>'; }).join('');
  return '<svg class="ln50" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Notas publicadas a lo largo del periodo">' + g + '</svg><div class="le50">' + se.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>'; }).join('') + '</div>';
}
function dona50(D) {
  var l = D.L.filter(function (x) { return x.sh <= x.n / 2 && ve39(x.m); }).slice(0, 5), col = color50(l.map(function (x) { return x.m; })), suma = l.reduce(function (a, x) { return a + x.n; }, 0), T = D.rs.length, C = 2 * Math.PI * 40, a = 0;
  var p = l.map(function (x) { return [x.m, x.n, col[x.m], x.m]; }).concat(T > suma ? [['Los otros ' + fN(D.L.length - l.length), T - suma, 'var(--line2)', '']] : []), pc = function (v) { return v / T * 100 < 1 ? '<1\u00a0%' : Math.round(v / T * 100) + '\u00a0%'; };
  return '<div class="dn50"><svg viewBox="0 0 100 100" role="img" aria-label="Reparto de las notas entre medios">' + p.map(function (x) { var w = x[1] / T * C, s = '<circle cx="50" cy="50" r="40" fill="none" stroke="' + x[2] + '" stroke-width="13" stroke-dasharray="' + Math.max(.6, w - 1.2) + ' ' + C + '" stroke-dashoffset="' + -a + '" transform="rotate(-90 50 50)"' + et21(x[0], pl20(x[1], 'nota', 'notas') + ', ' + pc(x[1])) + '/>'; a += w; return s; }).join('') + '<text x="50" y="52" text-anchor="middle" style="font:650 17px var(--disp);fill:var(--ink)">' + fN(T) + '</text><text x="50" y="62" text-anchor="middle" style="font:500 7.5px var(--sans);fill:var(--dim)">notas</text></svg><ul>' +
    p.map(function (x) { return '<li><i style="background:' + x[2] + '"></i><span>' + esc(x[0]) + '</span><b>' + pc(x[1]) + '</b></li>'; }).join('') + '</ul></div>';
}
/* ---- Los dos top 10 ---- */
function diez50(l, val, sub, txt, cls) {
  var mx = Math.max.apply(null, l.map(val).concat([1]));
  return '<ol class="to50 ' + cls + '">' + l.map(function (x, i) { return '<li><button type="button" data-m50="' + esc(x.m) + '"' + et21(x.m, txt(x)) + '><em>' + (i + 1) + '</em><span>' + esc(x.m) + '</span><i><u style="width:' + Math.max(1.5, val(x) / mx * 100).toFixed(1) + '%"></u></i><b>' + fN(val(x)) + '</b><small>' + sub(x) + '</small></button></li>'; }).join('') + '</ol>';
}
/* ---- A qué hora publica cada uno ---- */
function calor50(D) {
  var l = D.L.filter(function (x) { return ve39(x.m) && x.sh <= x.n / 2; }).slice(0, 10), r = claro22() ? ['#E4EFF9', '#BCD8F0', '#8DBBE1', '#5A95C9', '#2F6BA3'] : ['#2B3F54', '#35587A', '#4A7BA6', '#76A9D8', '#B9D8F4'], mx = Math.max.apply(null, l.reduce(function (a, x) { return a.concat(x.hh); }, [1]));
  return '<div class="hm50"><div class="hq50"><span></span>' + Array.apply(null, Array(24)).map(function (_, i) { return '<b>' + (i % 3 ? '' : i) + '</b>'; }).join('') + '</div>' + l.map(function (x) {
    return '<div class="hf50"><span title="' + esc(x.m) + '">' + esc(x.m) + '</span>' + x.hh.map(function (v, i) { return '<i style="background:' + (v ? r[Math.min(4, Math.floor(Math.pow(v / mx, .7) * 5))] : 'var(--panel2)') + '"' + et21(x.m + ', de ' + i + ':00 a ' + (i + 1) + ':00', pl20(v, 'nota', 'notas')) + '></i>'; }).join('') + '</div>'; }).join('') +
    '</div><div class="y37">Menos' + r.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + 'Más notas</div>';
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
    return '<tr><td>' + x.pu + '</td><th scope="row"><button type="button" data-m50="' + esc(x.m) + '" title="Ver las noticias de ' + esc(x.m) + '">' + esc(x.m) + '</button><small><i style="background:' + COLG[x.tema] + '"></i>' + (x.ent ? 'Entidad pública' : esc(x.tema)) + '</small></th><td><b>' + fN(x.n) + '</b></td><td>' + (x.pct < .1 ? '<0,1' : x.pct.toFixed(1).replace('.', ',')) + '\u00a0%</td><td>' + d + '</td><td class="tc50">' + (x.n > 1 && x.sh <= x.n / 2 ? chispa50(x.s) : n) + '</td><td>' + (x.n > 1 ? dur50(x.cada) : n) + '</td><td>' + (x.u ? haceTxt(x.u) : '<span class="nd50" title="Este medio solo publica la fecha">Sin hora</span>') + '</td><td>' + (x.co ? '<b>' + fN(x.pr) + '</b> <span class="nd50">de ' + fN(x.co) + '</span>' : n) + '</td><td>' + (x.med === null ? n : lapso42(x.med * 6e4)) + '</td></tr>'; }).join('');
}
VISTAS.medios = function () {
  var D = datos50(), per = S.rango35 ? '' : ' en las últimas ' + S.f.h + ' horas'; if (!D.rs.length) return '<div class="h37"><div><h1>Medios</h1><p>No hay noticias con estos filtros.</p></div></div>';
  var P = D.L.filter(function (x) { return x.pr && ve39(x.m); }).sort(function (a, b) { return b.pr - a.pr || b.ac - a.ac; }), no = D.L[0], V = D.L.filter(function (x) { return ve39(x.m); }), igual = P.length && P[0].m === no.m, n0 = pl20(no.n, 'nota', 'notas'), sube = D.L.filter(function (x) { return x.dif !== null && x.ant >= 15; }).sort(function (a, b) { return b.dif - a.dif; })[0];
  var k = function (n, t) { return '<div><b>' + n + '</b><span>' + t + '</span></div>'; }, caja = function (t, s, h, c) { return '<section class="pz21 ' + (c || '') + '"><h3>' + t + '</h3><p class="sb21">' + s + '</p>' + h + '</section>'; }, bt = function (v, t) { return '<button type="button" data-v50="' + v + '" class="' + (M50.modo === v ? 'on' : '') + '" aria-pressed="' + (M50.modo === v) + '">' + t + '</button>'; };
  var car = D.car.filter(function (c) { return c.l.o.some(function (r) { return ve39(r.src); }); }).sort(function (a, b) { return b.h.medios - a.h.medios || b.h.t0 - a.h.t0; }).slice(0, 5);
  return '<div class="h37"><div><h1>Medios</h1><p>' + (igual ? '<b>' + esc(no.m) + '</b> fue el que más publicó' + per + ', con ' + n0 + ', y también el que más veces dio la noticia primero' : 'El que más publicó' + per + ' fue <b>' + esc(no.m) + '</b>, con ' + n0 + (P.length ? ', y el que más veces dio la noticia primero fue <b>' + esc(P[0].m) + '</b>' : '')) + '.</p></div></div>' +
    '<div class="k37">' + k(fN(D.L.length), 'medios publicaron') + k(fN(D.rs.length), 'notas publicadas') + k(P.length ? fN(P[0].pr) : '0', 'veces llegó primero ' + (P.length ? esc(P[0].m) : 'alguno')) + (sube && sube.dif > 0 ? k('+' + fN(sube.dif) + '\u00a0%', 'creció ' + esc(sube.m)) : k(fN(D.com), 'noticias contadas por varios medios')) + '</div>' +
    '<div class="f50 a50"><section class="pz21"><div class="cz50"><div><h3>Tendencia</h3><p class="sb21">Notas publicadas ' + (D.paso < H ? 'cada media hora' : D.paso > 1.5 * H ? 'cada dos horas' : 'por hora') + '.</p></div><div class="sg50" role="group" aria-label="Qué mostrar">' + bt('cinco', 'Los 5 primeros') + bt('todos', 'Todos juntos') + '</div></div>' + linea50(D) + '</section>' + caja('Reparto de las notas', 'Qué parte publicó cada medio.', dona50(D)) + '</div>' +
    '<div class="f50 b50">' + caja('Top 10: los que más publican', 'Cantidad de notas' + per + '.', diez50(V.slice(0, 10), function (x) { return x.n; }, function (x) { return 'una cada ' + dur50(x.cada); }, function (x) { return pl20(x.n, 'nota', 'notas') + ', una cada ' + dur50(x.cada); }, '')) +
    caja('Top 10: los que llegan primero', 'Veces que publicaron la noticia antes que los demás.', P.length ? diez50(P.slice(0, 10), function (x) { return x.pr; }, function (x) { return Math.round(x.ac) + '\u00a0% de las que compartió'; }, function (x) { return 'Primero en ' + fN(x.pr) + ' de ' + fN(x.co) + ', con ventaja típica de ' + lapso42(x.med * 6e4); }, 'pr50') : '<p class="sb21">No hay noticias contadas por varios medios con estos filtros.</p>') + '</div>' +
    '<div class="f50 a50">' + caja('A qué hora publica cada medio', 'Hora del día en Colombia; entre más oscuro, más notas.'.replace('oscuro', claro22() ? 'oscuro' : 'claro'), calor50(D)) + caja('Las más contadas y quién llegó primero', 'El titular es el del medio que la publicó primero.', car.length ? '<ol class="l37">' + car.map(function (c) { var r = c.l.o[0], u = url20(r); return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : '<span>' + esc(r.t) + '</span>') + '<small><b>' + esc(r.src) + '</b>, ' + lapso42(c.l.d * 6e4) + ' antes que ' + esc(c.l.o[1].src) + ', ' + fN(c.h.medios) + ' medios</small></li>'; }).join('') + '</ol>' : '<p class="sb21">Sin noticias para comparar.</p>') + '</div>' +
    '<section class="pz21 tb50"><div class="cz50"><div><h3>Todos los medios</h3><p class="sb21">Toca el título de una columna para ordenar o el nombre de un medio para ver sus noticias.</p></div><div class="co50"><input id="q50" type="search" maxlength="40" autocomplete="off" placeholder="Buscar un medio" aria-label="Buscar un medio" value="' + esc(M50.q) + '"><button type="button" data-e50="1">Descargar tabla</button></div></div>' +
    '<div class="ct50" tabindex="0" role="region" aria-label="Tabla de medios"><table><thead><tr>' + COL50.map(function (c) { var on = M50.ord === c[0]; return '<th scope="col"' + (on ? ' aria-sort="' + (M50.asc ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-o50="' + c[0] + '" title="' + c[2] + '">' + c[1] + '<i>' + (on ? (M50.asc ? '↑' : '↓') : '') + '</i></button></th>'; }).join('') + '</tr></thead><tbody id="t50">' + filas50(D) + '</tbody></table></div></section>' +
    '<p class="no50">El orden de llegada sale de la hora que declara cada medio, así que muestra quién publicó antes y no quién copió a quién. No se tienen en cuenta los medios que solo informan la fecha, las entidades públicas, los empates en el mismo minuto ni las noticias que nadie más contó en las seis horas siguientes.</p>';
};
(function () {
  var st = document.createElement('style');
  st.textContent = '.f50{display:grid;gap:16px;margin-bottom:16px}.f50>.pz21{margin:0;min-width:0}.a50{grid-template-columns:minmax(0,1.9fr) minmax(290px,1fr)}.b50{grid-template-columns:repeat(2,minmax(0,1fr))}.f50 .l37{margin-top:14px}.f50 .l37 small b{font-weight:600;color:var(--ink)}.h37 p b{font-weight:600;color:var(--ink)}' +
    '.cz50{display:flex;justify-content:space-between;align-items:flex-start;gap:12px 24px;flex-wrap:wrap}.cz50 h3{margin:0;font-family:var(--disp)}.cz50 .sb21{margin:4px 0 0;font:400 13.5px/1.5 var(--sans);color:var(--dim)}.sg50{display:flex;background:var(--panel2);border-radius:12px;padding:3px}.sg50 button{border:0;border-radius:9px;background:none;color:var(--mute);font:600 13.5px var(--sans);padding:0 14px;height:34px;cursor:pointer}.sg50 button.on{background:var(--panel);color:var(--ink)}body:not(.light) .sg50 button.on{background:var(--line2)}' +
    '.ln50{display:block;width:100%;height:auto;margin-top:12px}.le50{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:8px;font:500 13px var(--sans);color:var(--mute)}.le50 span{display:flex;align-items:center;gap:7px}.le50 i{width:14px;height:3px;border-radius:2px}' +
    '.dn50{display:grid;gap:14px;justify-items:center;margin-top:12px}.dn50 svg{width:176px;height:176px}.dn50 ul{list-style:none;margin:0;padding:0;width:100%}.dn50 li{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:10px;align-items:center;padding:5px 0;font:500 14px/1.3 var(--sans);color:var(--ink)}.dn50 li i{width:11px;height:11px;border-radius:3px}.dn50 li b{font-variant-numeric:tabular-nums}' +
    '.to50{list-style:none;margin:12px 0 0;padding:0}.to50 button{all:unset;box-sizing:border-box;cursor:pointer;width:calc(100% + 16px);margin:0 -8px;padding:7px 8px;border-radius:10px;display:grid;grid-template-columns:22px minmax(96px,31%) minmax(0,1fr) 40px;gap:0 12px;align-items:center}.to50 button:hover{background:var(--panel2)}.to50 em{font:600 13.5px var(--sans);font-style:normal;color:var(--dim);text-align:right}.to50 span{font:600 14.5px/1.3 var(--sans);color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.to50 i{height:16px;border-radius:4px;overflow:hidden;background:none}.to50 u{display:block;height:100%;border-radius:0 4px 4px 0;background:var(--cal)}.to50 li:first-child u{background:#3E78AB}body:not(.light) .to50 li:first-child u{background:#CFE3F5}.pr50 u{background:#D98472}.pr50 li:first-child u{background:#C2583F}body:not(.light) .pr50 li:first-child u{background:#F0B3A4}.to50 b{text-align:right;font:650 16px var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.to50 small{grid-column:2/-1;font:400 12.5px/1.3 var(--sans);color:var(--dim)}' +
    '.hm50{margin-top:14px;display:grid;gap:3px}.hq50,.hf50{display:grid;grid-template-columns:128px repeat(24,minmax(0,1fr));gap:2px;align-items:center}.hq50 b{font:500 11px var(--sans);color:var(--dim);text-align:center;overflow:visible;white-space:nowrap}.hf50 span{font:500 13px var(--sans);color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:8px}.hf50 i{height:33px;border-radius:4px}.hf50 i:hover{outline:2px solid var(--ink);outline-offset:-1px}.f50 .y37{margin-top:12px}' +
    '.co50{display:flex;gap:8px;flex-wrap:wrap}.co50 input,.co50 button{height:42px;border:0!important;border-radius:12px;background:var(--panel2)!important;color:var(--ink);font:500 14.5px var(--sans);padding:0 14px}.co50 input{width:200px;box-sizing:border-box}.co50 button{font-weight:600;cursor:pointer}' +
    '.ct50{margin-top:14px;max-height:min(680px,78vh);overflow:auto;border-radius:12px;scrollbar-width:thin}.ct50 table{border-collapse:separate;border-spacing:0;width:100%;font:400 14px/1.35 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.ct50 thead th{position:sticky;top:0;z-index:2;background:var(--panel2);padding:0;text-align:right}.ct50 thead th:nth-child(2){text-align:left;left:0;z-index:3}.ct50 thead button{all:unset;box-sizing:border-box;cursor:pointer;padding:11px 9px;font:600 13px var(--sans);color:var(--mute);white-space:nowrap;width:100%}.ct50 thead button:hover,.ct50 [aria-sort] button{color:var(--ink)}.ct50 thead i{display:inline-block;margin-left:3px;font-style:normal;color:var(--acc)}.ct50 thead th:first-child{border-radius:12px 0 0 0}.ct50 thead th:last-child{border-radius:0 12px 0 0}' +
    '.ct50 td,.ct50 tbody th{padding:9px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap;background:var(--panel)}.ct50 td:first-child{color:var(--dim);width:34px}.ct50 tbody th{text-align:left;font-weight:400;position:sticky;left:0;z-index:1}.ct50 tbody th button{all:unset;cursor:pointer;font:600 14.5px/1.3 var(--sans);color:var(--ink);display:block;max-width:230px;overflow:hidden;text-overflow:ellipsis}.ct50 tbody th button:hover{color:var(--acc);text-decoration:underline}.ct50 small{display:flex;align-items:center;gap:6px;font:400 12.5px var(--sans);color:var(--dim)}.ct50 small i{width:8px;height:8px;border-radius:50%}.ct50 tbody tr:hover>*{background:var(--panel2)}.ct50 em{font-style:normal;font-weight:600;color:var(--dim)}.ct50 em.su{color:#2F7D6B}.ct50 em.ba{color:var(--ale)}body:not(.light) .ct50 em.su{color:#8FD0BF}.nd50{color:var(--dim)}.ch50{width:96px;height:26px;display:inline-block;vertical-align:middle}.va50{text-align:left!important;padding:22px 12px!important}' +
    '.sg50 button:focus-visible,.to50 button:focus-visible,.co50 button:focus-visible,.ct50:focus-visible,.ct50 button:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}.no50{margin:14px 4px 0;font:400 13.5px/1.6 var(--sans);color:var(--dim);max-width:980px}.tt50{display:grid;gap:4px;margin-top:5px}.tt50 span{display:grid;grid-template-columns:14px 34px auto;gap:6px;align-items:center}.tt50 i{height:3px;border-radius:2px}.tt50 b{text-align:right}' +
    '@media (max-width:1100px){.a50{grid-template-columns:minmax(0,1fr)}.a50 .dn50{grid-template-columns:176px minmax(0,1fr);align-items:center}}@media (max-width:999px){.f50{gap:12px;margin-bottom:12px}}@media (max-width:760px){.b50{grid-template-columns:minmax(0,1fr)}.sg50{width:100%}.sg50 button{flex:1;height:42px}.a50 .dn50{grid-template-columns:minmax(0,1fr)}.hq50,.hf50{grid-template-columns:82px repeat(24,minmax(0,1fr));gap:1px}.hf50 span{font-size:12px}.hf50 i{height:28px;border-radius:2px}.co50{width:100%}.co50 input{flex:1 1 100%;height:46px;font-size:16px}.co50 button{flex:1;height:46px}.to50 button{grid-template-columns:18px minmax(0,42%) minmax(0,1fr) 36px;gap:0 9px;min-height:44px}.ct50{margin-left:-6px;margin-right:-6px}.ct50 td:first-child,.ct50 thead th:first-child{display:none}.ct50 tbody th button{max-width:140px;white-space:normal}.ct50 td,.ct50 tbody th{padding:10px 9px}}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    var t = e.target, b; if (!t || !t.closest || S.vista !== 'medios') return;
    if ((b = t.closest('[data-m50]'))) { S.f.med = [b.dataset.m50]; S.f.sinmed = []; M39.vacio = false; S.vista = 'noticias'; tip(); pintar(); window.scrollTo(0, 0); return; }
    if ((b = t.closest('[data-v50]'))) { M50.modo = b.dataset.v50; pintar(); return; }
    if ((b = t.closest('[data-o50]'))) { var k = b.dataset.o50; if (M50.ord === k) M50.asc = !M50.asc; else { M50.ord = k; M50.asc = k === 'm' || k === 'pu' || k === 'cada'; } var c = document.querySelector('.ct50'), x = c.scrollLeft; pintar(); c = document.querySelector('.ct50'); if (c) { c.scrollLeft = x; var n = c.querySelector('[data-o50="' + k + '"]'); if (n) n.focus({ preventScroll: true }); } return; }
    if (t.closest('[data-e50]')) {
      var D = datos50(), q = function (v) { v = v == null ? '' : String(v); if (/^[=+\-@]/.test(v) && isNaN(+v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, li = [['Puesto', 'Medio', 'Tema principal', 'Notas', 'Porcentaje del total', 'Cambio %', 'Minutos entre notas', 'Última nota', 'Fue primero', 'Noticias compartidas', 'Ventaja típica en minutos'].map(q).join(';')];
      orden50(D.L).forEach(function (x) { li.push([x.pu, x.m, x.tema, x.n, x.pct.toFixed(1).replace('.', ','), x.dif, Math.round(x.cada / 6e4), x.u ? bog35(x.u) + ' ' + hhmm(x.u) : '', x.pr, x.co, x.med].map(q).join(';')); });
      descargar(new Blob(['\ufeff' + li.join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'Medios ' + bog35(now()) + '.csv');
    }
  });
  // Al buscar solo cambia la tabla: el cuadro no pierde lo que se está escribiendo.
  document.addEventListener('input', function (e) { if (e.target.id !== 'q50') return; M50.q = lt(e.target.value); var t = document.getElementById('t50'); if (t) t.innerHTML = filas50(datos50()); });
  // Lectura de la tendencia: una raya y todas las series en ese momento.
  function lee50(e) {
    var r = e.target && e.target.closest && e.target.closest('[data-p50]'), c = document.getElementById('cr50'); if (!c) return;
    if (!r) { if (M50.tip) { M50.tip = 0; c.setAttribute('visibility', 'hidden'); tip(); } return; }
    var i = +r.dataset.p50; M50.tip = 1; c.setAttribute('visibility', 'visible'); c.setAttribute('x1', r.dataset.x50); c.setAttribute('x2', r.dataset.x50);
    tip(e, esc(M50.eje[i]) + '<div class="tt50">' + M50.lin.slice().sort(function (a, b) { return b.v[i] - a.v[i]; }).map(function (s) { return '<span><i style="background:' + s.c + '"></i><b>' + fN(s.v[i]) + '</b>' + esc(s.n) + '</span>'; }).join('') + '</div>');
  }
  document.addEventListener('mousemove', lee50); document.addEventListener('click', lee50);
  var pi = pintar;
  pintar = function () {
    var q = document.getElementById('q50'), f = q && document.activeElement === q, c = document.querySelector('.ct50'), y = c ? [c.scrollTop, c.scrollLeft] : null, r = pi.apply(this, arguments), n = document.getElementById('q50'), d = document.querySelector('.ct50');
    if (f && n && n !== q) { n.focus({ preventScroll: true }); n.setSelectionRange(n.value.length, n.value.length); }
    if (y && d && d !== c) { d.scrollTop = y[0]; d.scrollLeft = y[1]; }
    return r;
  };
})();
