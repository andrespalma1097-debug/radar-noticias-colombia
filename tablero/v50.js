/* ================= v1.6 · Medios: quién informa, cuánto y quién llega primero =================
   El radar mide las noticias y también a quienes las cuentan. Todo sale de las mismas notas y de los mismos filtros.
   «Primero» es el medio con la hora de publicación más temprana entre los que contaron la misma noticia. No compite:
   · una nota sin hora (varios medios solo dan la fecha y queda a medianoche);
   · una noticia que nadie más contó en las seis horas siguientes: suele ser otra etapa del mismo asunto;
   · un empate en el mismo minuto;
   · una entidad pública que informa sobre sí misma. */
var M50 = { ord: 'n', asc: false, q: '', col: {}, an: 0 };
var CO50 = ['#5B9BD5', '#E27D63', '#2FA98E', '#D9A032', '#3D6FA8', '#D276A8', '#94A63C', '#35AFCB'], TI50 = function (c) { return c === '#3D6FA8' ? '#FFFFFF' : '#1D2B3A'; };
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
  var libres = CO50.map(function (_, i) { return i; }), o = {}; ms = ms.slice(0, CO50.length);
  ms.forEach(function (m) { var i = M50.col[m]; if (i != null && libres.indexOf(i) >= 0) { o[m] = i; libres.splice(libres.indexOf(i), 1); } });
  ms.forEach(function (m) { if (o[m] == null) o[m] = libres.shift(); }); M50.col = {}; Object.keys(o).forEach(function (m) { M50.col[m] = o[m]; o[m] = CO50[o[m]]; }); return o;
}
/* Los dibujos se hacen al tamaño real de la pantalla: así la letra siempre queda del mismo tamaño y nada se estira. */
function ancho50(parte) { var v = document.getElementById('vista'), c = v ? getComputedStyle(v) : null, w = v ? v.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) : 1200, ch = window.innerWidth < 1000, pad = window.innerWidth < 700 ? 32 : 44; return Math.max(270, Math.floor(ch || parte === 1 ? w - pad : (w - 16) * parte - pad)); }
function corto50(t, px, f) { var n = Math.floor(px / ((f || 13) * .56)); return t.length <= n ? t : n < 3 ? '' : t.slice(0, n - 1).trim() + '…'; }
function tx50(x, y, t, o) { o = o || {}; return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + (o.f || 13) + '" font-weight="' + (o.w || 500) + '" fill="' + (o.c || 'var(--ink)') + '" text-anchor="' + (o.a || 'start') + '" dominant-baseline="middle"' + (o.x || '') + '>' + esc(t) + '</text>'; }
function svg50(W, Hh, n, g, id) { return '<svg class="gr50" ' + (id ? 'id="' + id + '" ' : '') + 'width="' + W + '" height="' + Hh + '" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + esc(n) + '">' + g + '</svg>'; }
/* Curva suave que pasa por todos los puntos. */
function curva50(p, sigue) {
  var s = (sigue ? 'L' : 'M') + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1), i, m = p.map(function (_, k) { var a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 1)]; return (b[1] - a[1]) / ((b[0] - a[0]) || 1); });
  for (i = 1; i < p.length; i++) { var d = (p[i][0] - p[i - 1][0]) / 3; s += 'C' + (p[i - 1][0] + d).toFixed(1) + ' ' + (p[i - 1][1] + m[i - 1] * d).toFixed(1) + ' ' + (p[i][0] - d).toFixed(1) + ' ' + (p[i][1] - m[i] * d).toFixed(1) + ' ' + p[i][0].toFixed(1) + ' ' + p[i][1].toFixed(1); }
  return s;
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
function conHora50(D) { return D.L.filter(function (x) { return ve39(x.m) && x.sh <= x.n / 2; }); }
/* ---- El río: cada franja es un medio y su grosor son las notas de ese momento ---- */
function rio50(D, col) {
  var l = conHora50(D).slice(0, 8), ch = window.innerWidth < 700, W = ancho50(1), Hh = ch ? 340 : 470, T0 = ch ? 10 : 74, B = 30, N = D.N, dx = W / (N - 1), g = '', i;
  if (!l.length) return '<p class="sb21">No hay notas para dibujar.</p>';
  var su = l.map(function (x) { return x.s.map(function (v, k) { return ((x.s[k - 1] == null ? v : x.s[k - 1]) + 2 * v + (x.s[k + 1] == null ? v : x.s[k + 1])) / 4 + .12; }); }), or = [];
  l.forEach(function (_, k) { if (k % 2) or.push(k); else or.unshift(k); });
  var tot = su[0].map(function (_, k) { return su.reduce(function (a, v) { return a + v[k]; }, 0); }), mx = Math.max.apply(null, tot), al = Hh - T0 - B, ce = T0 + al / 2, es = al / mx, ba = tot.map(function (v) { return ce - v * es / 2; });
  var cada = Math.ceil(N / (ch ? 4 : 8)); for (i = 0; i < N; i += cada) g += '<line x1="' + (i * dx).toFixed(1) + '" x2="' + (i * dx).toFixed(1) + '" y1="' + T0 + '" y2="' + (Hh - B + 4) + '" stroke="var(--line)"/>' + tx50(i * dx, Hh - 10, D.t1 - D.t0 > 49 * H ? fechaCorta18(dia18(D.t0 + i * D.paso)) : hhmm(D.t0 + i * D.paso), { a: i ? 'middle' : 'start', c: 'var(--dim)', f: 12.5 });
  var nom = '', cajas = [], cap = or.map(function (k) {
    var a = ba.map(function (y, q) { return [q * dx, y]; }), b = ba.map(function (y, q) { return [q * dx, y + su[k][q] * es]; }), x = l[k]; ba = b.map(function (q) { return q[1]; });
    var gr = function (q) { return Math.min(su[k][q], su[k][Math.max(0, q - 1)], su[k][Math.min(N - 1, q + 1)]) * es; }, cs = []; for (i = 1; i < N - 1; i++) cs.push(i); cs.sort(function (p, q) { return gr(q) - gr(p); });
    var f, an, px, yy, bien = [1, .8, .64].some(function (e) { return cs.some(function (q) {
      f = Math.min(ch ? 15 : 21, gr(q) * .52) * e; an = x.m.length * f * .56; px = Math.max(an / 2 + 8, Math.min(W - an / 2 - 8, q * dx)); if (f < 10.5) return false;
      var t = 0, u = 1e4, k0 = Math.floor((px - an / 2) / dx), k1 = Math.ceil((px + an / 2) / dx); for (var n = Math.max(0, k0); n <= Math.min(N - 1, k1); n++) { t = Math.max(t, a[n][1]); u = Math.min(u, b[n][1]); }
      yy = (t + u) / 2; var z = [px - an / 2 - 4, yy - f * .6, px + an / 2 + 4, yy + f * .6]; if (u - t < f * 1.02 || cajas.some(function (o) { return z[0] < o[2] && z[2] > o[0] && z[1] < o[3] && z[3] > o[1]; })) return false; cajas.push(z); return true; }); }); if (bien) nom += tx50(px, yy + 1, x.m, { a: 'middle', f: f.toFixed(1), w: 650, c: claro22() ? '#1D2B3A' : TI50(col[x.m]), x: ' data-f50="' + esc(x.m) + '" pointer-events="none" style="font-family:var(--disp)"' });
    return '<path d="' + curva50(a) + curva50(b.slice().reverse(), 1) + 'Z" fill="' + col[x.m] + '" fill-opacity="' + (claro22() ? .8 : 1) + '" stroke="var(--panel)" stroke-width="1.5" data-f50="' + esc(x.m) + '" data-r50="' + l.indexOf(x) + '"/>'; }).join('');
  M50.rio = { l: l, D: D, dx: dx };
  /* Las noticias que movieron el día, en el momento en que salieron. */
  var pin = ''; if (!ch) { var pu = []; D.car.slice().sort(function (a, b) { return b.h.medios - a.h.medios; }).slice(0, 14).forEach(function (c) { var x = (c.l.o[0].ts - D.t0) / (D.t1 - D.t0) * W; var an = W / 4.9, fin = x > W - an - 12, z = fin ? [x - an - 12, x + 8] : [x - 8, x + an + 12]; if (pu.length < 4 && x > 4 && x < W - 4 && pu.every(function (q) { return z[1] < q.z[0] || z[0] > q.z[1]; })) pu.push({ x: x, c: c, z: z, fin: fin }); });
    pin = pu.map(function (q) { var fin = q.fin, an = W / 4.9, r = q.c.l.o[0], t = r.t, n = Math.floor(an / 7), a = t.length > n ? t.slice(0, t.lastIndexOf(' ', n) > 0 ? t.lastIndexOf(' ', n) : n) : t, b = corto50(t.slice(a.length).trim(), an, 12.5), x = q.x + (fin ? -9 : 9), o = { a: fin ? 'end' : 'start', f: 12.5, w: 600 }; return '<g' + et21(t, 'La publicó primero ' + r.src + ' a las ' + hhmm(r.ts) + '. La contaron ' + fN(q.c.h.medios) + ' medios.') + '><line x1="' + q.x.toFixed(1) + '" x2="' + q.x.toFixed(1) + '" y1="6" y2="' + (Hh - B) + '" stroke="var(--ink)" stroke-opacity=".35" stroke-dasharray="2 4"/><circle cx="' + q.x.toFixed(1) + '" cy="8" r="4" fill="var(--ink)"/>' + tx50(x, 9, a, o) + (b ? tx50(x, 26, b, o) : '') + tx50(x, 44, hhmm(r.ts) + ', ' + fN(q.c.h.medios) + ' medios', { a: o.a, f: 12, c: 'var(--mute)' }) + '</g>'; }).join(''); }
  return svg50(W, Hh, 'Notas por hora de los medios que más publican', g + '<g class="ent50">' + cap + nom + '</g>' + pin, 'rio50') + leyenda50(l, col);
}
function leyenda50(l, col) { return '<div class="le50">' + l.map(function (x) { return '<span data-f50="' + esc(x.m) + '"><i style="background:' + col[x.m] + '"></i>' + esc(x.m) + '</span>'; }).join('') + '</div>'; }
/* ---- La carrera: cómo se movió el top 10 a medida que cada uno publicaba ---- */
function carrera50(D, col, W, Hh) {
  var l = conHora50(D).slice(0, 10), ch = W < 520, K = ch ? 7 : 10, Lx = 20, R = Math.min(ch ? 134 : 210, 44 + Math.max.apply(null, l.map(function (x) { return x.m.length * 8.3; }).concat([70]))), T0 = 14, B = 28, n = l.length, g = '', sal = Math.ceil(52 / ((W - Lx - R) / (K - 1))); if (n < 2) return '<p class="sb21">Hacen falta al menos dos medios.</p>';
  var corte = Array.apply(null, Array(K)).map(function (_, k) { return Math.max(1, Math.round((k + 1) * D.N / K)); }), ac = l.map(function (x) { return corte.map(function (c) { return x.s.slice(0, c).reduce(function (a, v) { return a + v; }, 0); }); });
  var pu = corte.map(function (_, k) { var o = l.map(function (_, i) { return i; }).sort(function (a, b) { return k === K - 1 ? a - b : ac[b][k] - ac[a][k] || a - b; }), r = []; o.forEach(function (i, q) { r[i] = q; }); return r; });
  var X = function (k) { return Lx + k * (W - Lx - R) / (K - 1); }, Y = function (q) { return T0 + (q + .5) * (Hh - T0 - B) / n; }, r = Math.min(15, (Hh - T0 - B) / n * .36);
  corte.forEach(function (c, k) { if ((K - 1 - k) % sal === 0) g += tx50(X(k), Hh - 9, k === K - 1 ? 'Ahora' : D.t1 - D.t0 > 49 * H ? fechaCorta18(dia18(D.t0 + c * D.paso)) : hhmm(D.t0 + c * D.paso), { a: 'middle', c: 'var(--dim)', f: 12.5 }); g += '<line x1="' + X(k).toFixed(1) + '" x2="' + X(k).toFixed(1) + '" y1="' + T0 + '" y2="' + (Hh - B) + '" stroke="var(--line)"/>'; });
  var sub = function (x) { var s = pu[0][l.indexOf(x)] - l.indexOf(x); return s > 0 ? 'Subió ' + pl20(s, 'puesto', 'puestos') : s < 0 ? 'Bajó ' + pl20(-s, 'puesto', 'puestos') : 'Terminó donde empezó'; };
  g += l.map(function (_, i) { return l.length - 1 - i; }).map(function (i) {
    var x = l[i], c = col[x.m] || 'var(--dim)', d = 'M' + X(0).toFixed(1) + ' ' + Y(pu[0][i]).toFixed(1); for (var k = 1; k < K; k++) { var m = (X(k) + X(k - 1)) / 2; d += 'C' + m.toFixed(1) + ' ' + Y(pu[k - 1][i]).toFixed(1) + ' ' + m.toFixed(1) + ' ' + Y(pu[k][i]).toFixed(1) + ' ' + X(k).toFixed(1) + ' ' + Y(pu[k][i]).toFixed(1); }
    var y = Y(i); return '<g data-f50="' + esc(x.m) + '"' + et21(x.m, pl20(x.n, 'nota', 'notas') + '. ' + sub(x) + ' en el periodo.') + '><path d="' + d + '" fill="none" stroke="var(--panel)" stroke-width="11"/><path class="tr50" pathLength="1" d="' + d + '" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round"/><circle cx="' + X(0).toFixed(1) + '" cy="' + Y(pu[0][i]).toFixed(1) + '" r="6" fill="' + c + '"/><circle cx="' + X(K - 1).toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + c + '"/>' + tx50(X(K - 1), y + 1, String(i + 1), { a: 'middle', w: 700, c: col[x.m] ? TI50(col[x.m]) : 'var(--panel)', f: 13.5 }) + tx50(X(K - 1) + r + 9, y - 7, corto50(x.m, R - r - 14, 14), { f: 14, w: 650 }) + tx50(X(K - 1) + r + 9, y + 10, pl20(x.n, 'nota', 'notas'), { f: 12.5, c: 'var(--mute)' }) + '</g>'; }).join('');
  return svg50(W, Hh, 'Cómo cambió el top 10 durante el periodo', g);
}
/* ---- Duelos: cuando dos medios contaron lo mismo, quién salió antes ---- */
function duelos50(D, col, W, Hh) {
  var q = conHora50(D).filter(function (x) { return x.co >= 3 && !x.ent; }).sort(function (a, b) { return b.co - a.co; }).slice(0, W < 420 ? 6 : 8).map(function (x) { return x.m; }), F = {}, tot = 0; q.forEach(function (a) { F[a] = {}; q.forEach(function (b) { F[a][b] = 0; }); });
  D.car.forEach(function (c) { var o = c.l.o.filter(function (r) { return F[r.src]; }); o.forEach(function (a, i) { o.slice(i + 1).forEach(function (b) { if (b.ts - a.ts >= 6e4) { F[a.src][b.src]++; tot++; } }); }); });
  if (q.length < 3 || tot < 6) return '<p class="sb21">Todavía no hay suficientes noticias compartidas para comparar.</p>';
  var ga = {}, pe = {}; q.forEach(function (a) { ga[a] = q.reduce(function (s, b) { return s + F[a][b]; }, 0); pe[a] = q.reduce(function (s, b) { return s + F[b][a]; }, 0); });
  var Lz = W < 420 ? 112 : 146, T0 = 30, hu = 9, al = Hh - T0 - 8 - hu * (q.length - 1), es = al / tot, iz = q.slice().sort(function (a, b) { return ga[b] - ga[a]; }), de = q.slice().sort(function (a, b) { return pe[b] - pe[a]; }), yi = {}, yd = {}, y = T0, g = tx50(Lz - 2, 10, 'Salió antes', { a: 'end', c: 'var(--dim)', f: 12.5 }) + tx50(W - Lz + 2, 10, 'Llegó después', { c: 'var(--dim)', f: 12.5 });
  iz.forEach(function (a) { yi[a] = y; y += ga[a] * es + hu; }); y = T0; de.forEach(function (a) { yd[a] = y; y += pe[a] * es + hu; });
  var nudo = function (a, x, y0, h, izq, n) { return '<g data-f50="' + esc(a) + '"' + et21(a, izq ? 'Salió antes ' + pl20(n, 'vez', 'veces') : 'Llegó después ' + pl20(n, 'vez', 'veces')) + '><rect x="' + x + '" y="' + y0.toFixed(1) + '" width="10" height="' + Math.max(2, h).toFixed(1) + '" rx="3" fill="' + (col[a] || 'var(--dim)') + '"/>' + (h > 11 ? tx50(izq ? x - 8 : x + 18, y0 + h / 2, corto50(a, Lz - 30, 12.5) + ' ' + fN(n), { a: izq ? 'end' : 'start', w: 600, f: 13 }) : '') + '</g>'; };
  var no = iz.map(function (a) { return nudo(a, Lz, yi[a], ga[a] * es, true, ga[a]); }).join('') + de.map(function (a) { return nudo(a, W - Lz - 10, yd[a], pe[a] * es, false, pe[a]); }).join('');
  var ci = {}, cd = {}; q.forEach(function (a) { ci[a] = yi[a]; cd[a] = yd[a]; });
  iz.forEach(function (a) { de.forEach(function (b) { var v = F[a][b]; if (!v) return; var h = v * es, x0 = Lz + 10, x1 = W - Lz - 10, m = (x0 + x1) / 2, p = ci[a], z = cd[b]; ci[a] += h; cd[b] += h;
    g += '<path data-f50="' + esc(a + '|' + b) + '" fill="' + (col[a] || 'var(--dim)') + '" fill-opacity=".42" d="M' + x0 + ' ' + p.toFixed(1) + 'C' + m + ' ' + p.toFixed(1) + ' ' + m + ' ' + z.toFixed(1) + ' ' + x1 + ' ' + z.toFixed(1) + 'V' + (z + h).toFixed(1) + 'C' + m + ' ' + (z + h).toFixed(1) + ' ' + m + ' ' + (p + h).toFixed(1) + ' ' + x0 + ' ' + (p + h).toFixed(1) + 'Z"' + et21(a + ' frente a ' + b, a + ' salió antes ' + pl20(v, 'vez', 'veces') + ' y ' + b + ', ' + fN(F[b][a])) + '/>'; }); });
  return svg50(W, Hh, 'Quién publicó antes cuando dos medios contaron la misma noticia', g + no);
}
/* ---- Mapa: el tamaño son las notas y el color es si publicó más o menos que antes ---- */
function cuadros50(l, x, y, w, h) {   // reparte el rectángulo en cuadros lo más parejos posible
  var o = [], tot = l.reduce(function (a, v) { return a + v.n; }, 0), k = w * h / tot, i = 0;
  while (i < l.length) {
    var la = Math.min(w, h), f = [], s = 0, pe = Infinity;
    while (i < l.length) { var a = l[i].n * k, ns = s + a, mxa = f.length ? f[0].n * k : a, q = Math.max(la * la * mxa / (ns * ns), ns * ns / (la * la * a)); if (q > pe) break; pe = q; s = ns; f.push(l[i++]); }
    var g = s / la, p = 0; f.forEach(function (v) { var t = v.n * k / g; o.push(w >= h ? { v: v, x: x, y: y + p, w: g, h: t } : { v: v, x: x + p, y: y, w: t, h: g }); p += t; });
    if (w >= h) { x += g; w -= g; } else { y += g; h -= g; }
  }
  return o;
}
var DIV50 = [['#E9A08F', '#F2C4B8', '#E3EAF1', '#B5D5EE', '#7FB4E0'], ['#C9705C', '#8F5F58', '#3A4B5D', '#41688B', '#5B9BD5']];
function mapa50(D) {
  var W = ancho50(1), ch = window.innerWidth < 700, Hh = ch ? 620 : 520, p = DIV50[claro22() ? 0 : 1], l = D.L.filter(function (x) { return ve39(x.m); }), osc = !claro22();
  var nv = function (x) { return x.dif === null ? 2 : x.dif <= -30 ? 0 : x.dif < -5 ? 1 : x.dif <= 5 ? 2 : x.dif < 30 ? 3 : 4; };
  var g = cuadros50(l, 0, 0, W, Hh).map(function (c) {
    var x = c.v, i = nv(x), w = c.w - 3, h = c.h - 3, f = Math.max(12, Math.min(26, Math.sqrt(w * h) / 7.5, (w - 16) / Math.min(x.m.length, 24) / .585)), ti = osc && i > 0 && i < 4 ? '#EFF5FB' : '#1D2B3A', t = w > 46 && h > 20 ? corto50(x.m, w - 14, f) : '', d = x.dif === null ? '' : (x.dif > 0 ? '▲ ' : x.dif < 0 ? '▼ ' : '') + Math.abs(x.dif) + '\u00a0%', dos = t && h > f * 2.6 + 8, z = pl20(x.n, 'nota', 'notas');
    return '<g class="cu50" data-m50="' + esc(x.m) + '" data-f50="' + esc(x.m) + '"' + et21(x.m, z + (x.dif === null ? '' : ', ' + (x.dif > 0 ? fN(x.dif) + ' % más que antes' : x.dif < 0 ? fN(-x.dif) + ' % menos que antes' : 'igual que antes')) + '. Lo que más cuenta: ' + x.tema.toLowerCase() + '.') + '><rect x="' + (c.x + 1.5).toFixed(1) + '" y="' + (c.y + 1.5).toFixed(1) + '" width="' + Math.max(1, w).toFixed(1) + '" height="' + Math.max(1, h).toFixed(1) + '" rx="' + Math.min(8, w / 5, h / 5).toFixed(1) + '" fill="' + p[i] + '"/>' + (t ? tx50(c.x + 9, c.y + (dos ? 9 + f * .6 : c.h / 2 + .5), t, { f: f.toFixed(1), w: 650, c: ti }) : '') + (dos ? tx50(c.x + 9, c.y + 9 + f * 1.75, corto50(fN(x.n) + (d && w > 86 ? '   ' + d : ''), w - 8, Math.max(12, f * .7)), { f: Math.max(12, f * .7).toFixed(1), c: ti }) : '') + '</g>'; }).join('');
  return svg50(W, Hh, 'Todos los medios según sus notas', g) + (D.pa ? '<div class="y37">Publicó menos' + p.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + 'Publicó más</div>' : '');
}
/* ---- Cantidad frente a rapidez ---- */
function burbujas50(D, col, W, Hh) {
  var l = conHora50(D).filter(function (x) { return !x.ent && x.co >= 5; }).sort(function (a, b) { return b.co - a.co; }).slice(0, W < 420 ? 16 : 26); if (l.length < 4) return '<p class="sb21">Todavía no hay suficientes noticias compartidas para comparar.</p>';
  var ex = function (f, k) { return Math[k].apply(null, l.map(f)); }, n = function (x) { return x.n; }, Lx = 40, B = 64, a = Math.log(ex(n, 'min') * .8), b = Math.log(ex(n, 'max') * 1.35), my = Math.min(100, Math.ceil(ex(function (x) { return x.ac; }, 'max') / 10 + .6) * 10), X = function (v) { return Lx + 8 + (Math.log(v) - a) / (b - a) * (W - Lx - 14); }, Y = function (v) { return 12 + (Hh - 12 - B) * (1 - v / my); }, mc = ex(function (x) { return x.co; }, 'max'), Ra = function (x) { return 6 + Math.sqrt(x.co / mc) * (W < 420 ? 17 : 25); }, g = '', q, pa = my > 60 ? 20 : 10;
  for (q = 0; q <= my; q += pa) g += '<line x1="' + Lx + '" x2="' + W + '" y1="' + Y(q).toFixed(1) + '" y2="' + Y(q).toFixed(1) + '" stroke="var(--line)"/>' + tx50(Lx - 6, Y(q), q + '%', { a: 'end', c: 'var(--dim)', f: 12 });
  [5, 10, 20, 50, 100, 200, 500, 1000].forEach(function (v) { if (Math.log(v) > a && Math.log(v) < b - .1) g += tx50(X(v), Hh - 25, fN(v), { a: 'middle', c: 'var(--dim)', f: 12 }); });
  g += tx50(W - 4, Hh - 8, 'Más notas publicadas →', { a: 'end', c: 'var(--mute)', f: 12.5 }) + tx50(Lx + 6, 20, '↑ Más veces de primero', { c: 'var(--mute)', f: 12.5 });
  var ocu = [], pt = l.map(function (x) { return { x: x, cx: X(x.n), cy: Y(x.ac), r: Ra(x) }; }); ocu.push([Lx, 8, Lx + 170, 32]);
  var bo = pt.map(function (o) { return '<circle cx="' + o.cx.toFixed(1) + '" cy="' + o.cy.toFixed(1) + '" r="' + o.r.toFixed(1) + '" fill="' + (col[o.x.m] || 'var(--cal)') + '" fill-opacity="' + (col[o.x.m] ? .82 : .4) + '" stroke="var(--panel)" stroke-width="2" data-f50="' + esc(o.x.m) + '"' + et21(o.x.m, 'Publicó ' + pl20(o.x.n, 'nota', 'notas') + '. Fue primero en ' + fN(o.x.pr) + ' de ' + fN(o.x.co) + ' noticias compartidas.') + '/>'; }).join('');
  var le = pt.map(function (o) {
    var t = corto50(o.x.m, 130, 12.5), an = t.length * 7, op = [[o.cx - an / 2, o.cy - 8], [o.cx - an / 2, o.cy - o.r - 17], [o.cx - an / 2, o.cy + o.r + 2], [o.cx + o.r + 3, o.cy - 8], [o.cx - o.r - 3 - an, o.cy - 8]]; if (an > o.r * 1.9) op.shift();
    for (var i = 0; i < op.length; i++) { var c = [op[i][0], op[i][1], op[i][0] + an, op[i][1] + 16], dn = an <= o.r * 1.9 && i === 0; if (c[0] < Lx || c[2] > W || c[1] < 2 || c[3] > Hh - B + 4) continue; if (ocu.some(function (z) { return c[0] < z[2] && c[2] > z[0] && c[1] < z[3] && c[3] > z[1]; })) continue; if (!dn && pt.some(function (z) { return z !== o && z.cx + z.r > c[0] && z.cx - z.r < c[2] && z.cy + z.r * .8 > c[1] && z.cy - z.r * .8 < c[3]; })) continue; ocu.push(c); return tx50(c[0] + an / 2, c[1] + 8.5, t, { a: 'middle', f: 12.5, w: 600, x: ' pointer-events="none" data-f50="' + esc(o.x.m) + '"', c: dn && col[o.x.m] ? TI50(col[o.x.m]) : 'var(--ink)' }); } return ''; }).join('');
  return svg50(W, Hh, 'Cantidad de notas frente a veces que llegó primero', g + bo + le);
}
/* ---- Cómo se regó cada noticia: un punto por medio, en el minuto en que la publicó ---- */
function rego50(D, col, W, Hh) {
  var l = D.car.slice().sort(function (a, b) { return b.h.medios - a.h.medios || b.h.t0 - a.h.t0; }).slice(0, 6); if (!l.length) return '<p class="sb21">Sin noticias para comparar.</p>';
  var B = 26, cel = W < 420, al = (Hh - B) / l.length, MX = 720, X = function (m) { return 12 + Math.sqrt(Math.min(m, MX) / MX) * (W - 24); }, g = '', q = W < 420 ? [0, 30, 120, 360, 720] : [0, 10, 30, 60, 120, 240, 480, 720];
  q.forEach(function (m) { g += '<line x1="' + X(m).toFixed(1) + '" x2="' + X(m).toFixed(1) + '" y1="24" y2="' + (Hh - B) + '" stroke="var(--line)"/>' + tx50(X(m) + (m === MX ? 10 : 0), Hh - 9, m ? m < 60 ? m + ' min' : m / 60 + ' h' + (m === MX ? ' o más' : '') : 'Sale', { a: m === 0 ? 'start' : m === MX ? 'end' : 'middle', c: 'var(--dim)', f: 12 }); });
  l.forEach(function (c, i) {
    var y0 = i * al, o = c.l.o, r = o[0], u = url20(r), cy = y0 + 24 + (al - 58) / 2, rr = cel ? 5.5 : 7, pu = [], t = tx50(2, y0 + 12, corto50(r.t, W - 8, 13.8), { f: 14, w: 650 }), ul = X(Math.min(MX, (o[o.length - 1].ts - r.ts) / 6e4));
    g += '<rect x="0" y="' + (y0 + 2).toFixed(1) + '" width="' + W + '" height="20" fill="var(--panel)"/>' + (u ? '<a class="li50" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + t + '</a>' : t) + '<line x1="' + X(0) + '" x2="' + ul.toFixed(1) + '" y1="' + cy.toFixed(1) + '" y2="' + cy.toFixed(1) + '" stroke="var(--cal)" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>';
    var pt = o.map(function (n, k) { var m = (n.ts - r.ts) / 6e4, x = X(m), f = 0, s = 0; while (pu.some(function (z) { return Math.hypot(z[0] - x, z[1] - f) < rr * 2 - 1; })) { s++; f = (s % 2 ? -1 : 1) * Math.ceil(s / 2) * (rr * 2 - 2); if (s > 3) break; } pu.push([x, f]); return '<circle cx="' + x.toFixed(1) + '" cy="' + (cy + f).toFixed(1) + '" r="' + (k ? rr : rr + 3).toFixed(1) + '" fill="' + (col[n.src] || (k ? '#A9BDD0' : 'var(--ink)')) + '" stroke="var(--panel)" stroke-width="1.5" data-f50="' + esc(n.src) + '"' + et21(n.src, k ? 'La publicó ' + lapso42(m * 6e4).replace('al mismo tiempo', 'en el mismo minuto') + (m < 1 ? '' : ' después') + ', a las ' + hhmm(n.ts) : 'La publicó primero, a las ' + hhmm(n.ts)) + '/>'; }).reverse().join('');
    g += pt + tx50(2, y0 + al - 23, corto50(cel ? r.src + ', ' + lapso42(c.l.d * 6e4) + ' antes. ' + fN(c.h.medios) + ' medios.' : r.src + ' salió ' + lapso42(c.l.d * 6e4) + ' antes que ' + o[1].src + '. La contaron ' + fN(c.h.medios) + ' medios.', W - 6, 12), { f: 12.5, c: 'var(--mute)' });
  });
  return svg50(W, Hh, 'Cuándo publicó cada medio las noticias más contadas', g);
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
  var caja = function (t, s, h, c) { return '<section class="pz21 ' + (c || '') + '"><h3>' + t + '</h3><p class="sb21">' + s + '</p>' + h + '</section>'; }, ch = window.innerWidth < 1000, cel = window.innerWidth < 700, col = color50(conHora50(D).map(function (x) { return x.m; })), an = M50.an; M50.an = 1;
  return '<div class="v50' + (an ? '' : ' nu50') + '"><div class="h37"><div><h1>Medios</h1><p><b>' + fN(D.L.length) + '</b> medios publicaron <b>' + fN(D.rs.length) + '</b> notas' + per + '. ' + (igual ? '<b>' + esc(no.m) + '</b> fue el que más publicó, con ' + n0 + ', y también el que más veces dio la noticia primero' : 'El que más publicó fue <b>' + esc(no.m) + '</b>, con ' + n0 + (P.length ? ', y el que más veces dio la noticia primero fue <b>' + esc(P[0].m) + '</b>, con ' + fN(P[0].pr) : '')) + (sube && sube.dif > 0 ? '; el que más creció fue <b>' + esc(sube.m) + '</b>' : '') + '.</p></div></div>' +
    caja('El río de las noticias', 'Cada franja es uno de los medios que más publican. Entre más ancha, más notas a esa hora.', rio50(D, col)) +
    '<div class="f50 c50">' + caja('La carrera del top 10', 'Cómo cambió de puesto cada medio según las notas que iba sumando.', carrera50(D, col, ancho50(.54), cel ? 470 : 540)) + caja('Quién le gana a quién', 'Cuando dos medios contaron la misma noticia, cuál la publicó antes.', duelos50(D, col, ancho50(.46), cel ? 470 : 540)) + '</div>' +
    caja('El mapa de los medios', 'Todos los medios del radar. El tamaño son sus notas' + (D.pa ? ' y el color muestra si publicó más o menos que en el periodo anterior' : '') + '. Toca uno para ver sus noticias.', mapa50(D)) +
    '<div class="f50 c50">' + caja('Cómo se regó la noticia', 'Las más contadas. Cada punto es un medio y su lugar es cuánto tardó en publicarla.', rego50(D, col, ancho50(.54), 700)) + caja('Mucho o rápido', 'A la derecha, los que más publican. Arriba, los que más veces llegan primero.', burbujas50(D, col, ancho50(.46), cel ? 440 : 700)) + '</div>' +
    '<section class="pz21 tb50"><div class="cz50"><div><h3>Todos los medios</h3><p class="sb21">Toca el título de una columna para ordenar o el nombre de un medio para ver sus noticias.</p></div><div class="co50"><input id="q50" type="search" maxlength="40" autocomplete="off" placeholder="Buscar un medio" aria-label="Buscar un medio" value="' + esc(M50.q) + '"><button type="button" data-e50="1">Descargar tabla</button></div></div>' +
    '<div class="ct50" tabindex="0" role="region" aria-label="Tabla de medios"><table><thead><tr>' + COL50.map(function (c) { var on = M50.ord === c[0]; return '<th scope="col"' + (on ? ' aria-sort="' + (M50.asc ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-o50="' + c[0] + '" title="' + c[2] + '">' + c[1] + '<i>' + (on ? (M50.asc ? '↑' : '↓') : '') + '</i></button></th>'; }).join('') + '</tr></thead><tbody id="t50">' + filas50(D) + '</tbody></table></div></section>' +
    '<p class="no50">El orden de llegada sale de la hora que declara cada medio, así que muestra quién publicó antes y no quién copió a quién. No se tienen en cuenta los medios que solo informan la fecha, las entidades públicas, los empates en el mismo minuto ni las noticias que nadie más contó en las seis horas siguientes.</p></div>';
};
(function () {
  var st = document.createElement('style');
  st.textContent = '.v50>.pz21{margin:0 0 16px;min-width:0}.f50{display:grid;gap:16px;margin-bottom:16px}.f50>.pz21{margin:0;min-width:0}.c50{grid-template-columns:minmax(0,.54fr) minmax(0,.46fr)}.h37 p b{font-weight:600;color:var(--ink)}.v50 .pz21{overflow:hidden}' +
    '.cz50{display:flex;justify-content:space-between;align-items:flex-start;gap:12px 24px;flex-wrap:wrap}.cz50 h3{margin:0;font-family:var(--disp)}.cz50 .sb21{margin:4px 0 0;font:400 13.5px/1.5 var(--sans);color:var(--dim)}' +
    '.gr50{display:block;max-width:100%;margin-top:14px;font-family:var(--sans);overflow:visible}.gr50 text{font-family:inherit}.le50{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:12px;font:500 13.5px var(--sans);color:var(--ink)}.le50 span{display:flex;align-items:center;gap:7px;cursor:default}.le50 i{width:12px;height:12px;border-radius:4px}.v50 .y37{margin-top:12px}' +
    '.v50 [data-f50]{transition:opacity .18s}.v50.foco50 [data-f50]:not(.en50){opacity:.13}.v50.foco50 .cu50:not(.en50){opacity:.35}.cu50{cursor:pointer}.cu50:hover rect{stroke:var(--ink);stroke-width:2}.li50:hover text{text-decoration:underline}' +
    '@media (prefers-reduced-motion:no-preference){.nu50 .ent50{animation:rio50 1.5s cubic-bezier(.3,.1,.2,1) both}.nu50 .tr50{stroke-dasharray:1;animation:tra50 1.7s .2s ease-out both}@keyframes rio50{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@keyframes tra50{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}}' +
    '.co50{display:flex;gap:8px;flex-wrap:wrap}.co50 input,.co50 button{height:42px;border:0!important;border-radius:12px;background:var(--panel2)!important;color:var(--ink);font:500 14.5px var(--sans);padding:0 14px}.co50 input{width:200px;box-sizing:border-box}.co50 button{font-weight:600;cursor:pointer}' +
    '.ct50{margin-top:14px;max-height:min(680px,78vh);overflow:auto;border-radius:12px;scrollbar-width:thin}.ct50 table{border-collapse:separate;border-spacing:0;width:100%;font:400 14px/1.35 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.ct50 thead th{position:sticky;top:0;z-index:2;background:var(--panel2);padding:0;text-align:right}.ct50 thead th:nth-child(2){text-align:left;left:0;z-index:3}.ct50 thead button{all:unset;box-sizing:border-box;cursor:pointer;padding:11px 9px;font:600 13px var(--sans);color:var(--mute);white-space:nowrap;width:100%}.ct50 thead button:hover,.ct50 [aria-sort] button{color:var(--ink)}.ct50 thead i{display:inline-block;margin-left:3px;font-style:normal;color:var(--acc)}.ct50 thead th:first-child{border-radius:12px 0 0 0}.ct50 thead th:last-child{border-radius:0 12px 0 0}' +
    '.ct50 td,.ct50 tbody th{padding:9px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap;background:var(--panel)}.ct50 td:first-child{color:var(--dim);width:34px}.ct50 tbody th{text-align:left;font-weight:400;position:sticky;left:0;z-index:1}.ct50 tbody th button{all:unset;cursor:pointer;font:600 14.5px/1.3 var(--sans);color:var(--ink);display:block;max-width:230px;overflow:hidden;text-overflow:ellipsis}.ct50 tbody th button:hover{color:var(--acc);text-decoration:underline}.ct50 small{display:flex;align-items:center;gap:6px;font:400 12.5px var(--sans);color:var(--dim)}.ct50 small i{width:8px;height:8px;border-radius:50%}.ct50 tbody tr:hover>*{background:var(--panel2)}.ct50 em{font-style:normal;font-weight:600;color:var(--dim)}.ct50 em.su{color:#2F7D6B}.ct50 em.ba{color:var(--ale)}body:not(.light) .ct50 em.su{color:#8FD0BF}.nd50{color:var(--dim)}.ch50{width:96px;height:26px;display:inline-block;vertical-align:middle}.va50{text-align:left!important;padding:22px 12px!important}' +
    '.co50 button:focus-visible,.ct50:focus-visible,.ct50 button:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}.no50{margin:14px 4px 0;font:400 13.5px/1.6 var(--sans);color:var(--dim);max-width:980px}' +
    '@media (max-width:999px){.f50{gap:12px;margin-bottom:12px}.v50>.pz21{margin-bottom:12px}.c50{grid-template-columns:minmax(0,1fr)}}@media (max-width:760px){.co50{width:100%}.co50 input{flex:1 1 100%;height:46px;font-size:16px}.co50 button{flex:1;height:46px}.ct50{margin-left:-6px;margin-right:-6px}.ct50 td:first-child,.ct50 thead th:first-child{display:none}.ct50 tbody th button{max-width:140px;white-space:normal}.ct50 td,.ct50 tbody th{padding:10px 9px}}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    var t = e.target, b; if (!t || !t.closest || S.vista !== 'medios') return;
    if ((b = t.closest('[data-m50]'))) { S.f.med = [b.dataset.m50]; S.f.sinmed = []; M39.vacio = false; S.vista = 'noticias'; tip(); pintar(); window.scrollTo(0, 0); return; }
    if ((b = t.closest('[data-o50]'))) { var k = b.dataset.o50; if (M50.ord === k) M50.asc = !M50.asc; else { M50.ord = k; M50.asc = k === 'm' || k === 'pu' || k === 'cada'; } var c = document.querySelector('.ct50'), x = c.scrollLeft; pintar(); c = document.querySelector('.ct50'); if (c) { c.scrollLeft = x; var n = c.querySelector('[data-o50="' + k + '"]'); if (n) n.focus({ preventScroll: true }); } return; }
    if (t.closest('[data-e50]')) {
      var D = datos50(), q = function (v) { v = v == null ? '' : String(v); if (/^[=+\-@]/.test(v) && isNaN(+v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, li = [['Puesto', 'Medio', 'Tema principal', 'Notas', 'Porcentaje del total', 'Cambio %', 'Minutos entre notas', 'Última nota', 'Fue primero', 'Noticias compartidas', 'Ventaja típica en minutos'].map(q).join(';')];
      orden50(D.L).forEach(function (x) { li.push([x.pu, x.m, x.tema, x.n, x.pct.toFixed(1).replace('.', ','), x.dif, Math.round(x.cada / 6e4), x.u ? bog35(x.u) + ' ' + hhmm(x.u) : '', x.pr, x.co, x.med].map(q).join(';')); });
      descargar(new Blob(['\ufeff' + li.join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'Medios ' + bog35(now()) + '.csv');
    }
  });
  // Al buscar solo cambia la tabla: el cuadro no pierde lo que se está escribiendo.
  document.addEventListener('input', function (e) { if (e.target.id !== 'q50') return; M50.q = lt(e.target.value); var t = document.getElementById('t50'); if (t) t.innerHTML = filas50(datos50()); });
  // Al señalar un medio en cualquier gráfico, se resalta en todos los demás.
  function foco50(e) {
    var v = document.querySelector('.v50'), b = e.target && e.target.closest && e.target.closest('[data-f50]'); if (!v) return; var k = b ? b.dataset.f50 : '';
    if (k !== M50.foco || k && !v.classList.contains('foco50')) {
      M50.foco = k; v.classList.toggle('foco50', !!k); var q = k.split('|');
      v.querySelectorAll('[data-f50]').forEach(function (n) { var z = n.dataset.f50.split('|'); n.classList.toggle('en50', !!k && (q.length > 1 ? n.dataset.f50 === k || z.length < 2 && q.indexOf(z[0]) >= 0 : z.indexOf(k) >= 0)); });
    }
    var r = e.target.closest && e.target.closest('[data-r50]'); if (r && M50.rio) {
      var R = M50.rio, c = document.getElementById('rio50').getBoundingClientRect(), i = Math.max(0, Math.min(R.D.N - 1, Math.round((e.clientX - c.left) / R.dx))), x = R.l[+r.dataset.r50]; M50.tip = 1;
      tip(e, '<b>' + esc(x.m) + '</b><br>' + pl20(x.s[i], 'nota', 'notas') + ', de ' + hhmm(R.D.t0 + i * R.D.paso) + ' a ' + hhmm(R.D.t0 + (i + 1) * R.D.paso));
    } else if (M50.tip) { M50.tip = 0; if (!(e.target.closest && e.target.closest('[data-t21]'))) tip(); }
  }
  document.addEventListener('mousemove', foco50); document.addEventListener('click', foco50);
  var an = window.innerWidth, re; window.addEventListener('resize', function () { if (window.innerWidth === an) return; an = window.innerWidth; clearTimeout(re); re = setTimeout(function () { if (S.vista === 'medios') pintar(); }, 200); });
  var pi = pintar;
  pintar = function () {
    if (S.vista !== 'medios') M50.an = 0; M50.foco = '';
    var q = document.getElementById('q50'), f = q && document.activeElement === q, c = document.querySelector('.ct50'), y = c ? [c.scrollTop, c.scrollLeft] : null, r = pi.apply(this, arguments), n = document.getElementById('q50'), d = document.querySelector('.ct50');
    if (f && n && n !== q) { n.focus({ preventScroll: true }); n.setSelectionRange(n.value.length, n.value.length); }
    if (y && d && d !== c) { d.scrollTop = y[0]; d.scrollLeft = y[1]; }
    return r;
  };
})();
