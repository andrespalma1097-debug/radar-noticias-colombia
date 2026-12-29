/* ====================== v17 · Vista macro del Resumen ======================
   Un solo vistazo del país, justo debajo de las cifras generales:
   mapa de noticias, mosaico de los 8 grupos (tamaño = noticias, color = tono),
   tendencia nacional con pronóstico, lo que hay que saber, los temas que más cambian y Ofertas SECOP.
*/
(function () {
  var css = '' +
    '.m17{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px;margin:0 0 20px}' +
    '.m17 .pn{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px 16px;min-width:0;display:flex;flex-direction:column}' +
    '.m17 .pn h3{margin:0 0 2px;font:800 15px var(--sans);color:var(--ink)}.m17 .pn .sb{font-size:12px;color:var(--dim);margin:0 0 10px;line-height:1.4}' +
    '.m17 .a{grid-column:span 4}.m17 .b{grid-column:span 5}.m17 .c{grid-column:span 3}.m17 .d{grid-column:span 6}.m17 .e{grid-column:span 3}.m17 .f{grid-column:span 3}' +
    '.m17tm{width:100%;height:auto;display:block}.m17tm g{cursor:pointer}.m17tm g:hover rect{filter:brightness(1.12)}.m17tm g.on rect{stroke:var(--ink);stroke-width:2.5}' +
    '.m17ley{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--dim);margin-top:8px}.m17ley i{display:inline-block;width:90px;height:8px;border-radius:4px;background:linear-gradient(90deg,#D64545,#6B7280,var(--dat))}' +
    '.m17big{display:flex;align-items:baseline;gap:8px;margin:0 0 6px}.m17big b{white-space:nowrap;font:800 26px/1 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.m17big span{font-size:12.5px;color:var(--dim)}' +
    '.m17ten{display:flex;align-items:center;gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.m17ten .v{font:800 22px var(--sans);color:var(--ink)}.m17ten .t{font-size:12px;color:var(--dim);line-height:1.35}' +
    '.m17ten .pill{white-space:nowrap;font:700 11px var(--sans);border-radius:999px;padding:3px 9px;color:#070F45}' +
    '.m17top{list-style:none;margin:0;padding:0;display:grid;gap:8px}.m17top li{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:10px;align-items:start}' +
    '.m17top li i{width:10px;height:10px;border-radius:50%;margin-top:5px}.m17top a,.m17top span.tt{color:var(--ink);font:600 13.5px/1.4 var(--sans);text-decoration:none}.m17top a:hover{text-decoration:underline}' +
    '.m17top .me{font-size:11.5px;color:var(--mute);margin-top:2px}.m17top .gr{font:700 10.5px var(--sans);color:var(--neg);white-space:nowrap}' +
    '.m17cm{display:grid;gap:7px}.m17cm .m17r{display:grid;grid-template-columns:minmax(0,1fr) 54px;gap:2px 8px;font-size:12.5px;color:var(--ink);align-items:center}' +
    '.m17cm .m17r .m17p{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}.m17cm .m17r .m17p.up{color:var(--neg)}.m17cm .m17r .m17p.dn{color:var(--pos)}' +
    '.m17cm .m17r .m17br{grid-column:1 / span 2;height:5px;border-radius:3px;background:var(--line2);overflow:hidden}.m17cm .m17r .m17br i{display:block;height:100%;border-radius:3px}' +
    '.m17cm h4{margin:4px 0 2px;font:700 10.5px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}' +
    '.m17sc .k{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}.m17sc .k div{background:var(--panel2);border-radius:10px;padding:8px 10px}' +
    '.m17sc .k b{display:block;font:800 22px var(--sans);color:var(--ink)}.m17sc .k span{font-size:11.5px;color:var(--dim)}' +
    '.m17sc button{margin-top:auto;font:700 13px var(--sans);background:var(--acc);border:0;color:#070F45;border-radius:10px;padding:10px 12px;cursor:pointer}' +
    '.m17mas{margin-top:auto;padding-top:8px;font:600 12.5px var(--sans);color:var(--acc);background:none;border:0;cursor:pointer;text-align:left}' +
    '@media (max-width:1180px){.m17 .a,.m17 .b{grid-column:span 6}.m17 .c{grid-column:span 12}.m17 .d{grid-column:span 12}.m17 .e,.m17 .f{grid-column:span 6}}' +
    '@media (max-width:700px){.m17 .a,.m17 .b,.m17 .c,.m17 .d,.m17 .e,.m17 .f{grid-column:span 12}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* Serie nacional: suma de los 8 grupos; pronóstico sumado con rango aproximado. */
function serieTotal17() {
  var p = P(); if (!p || !p.series || !p.series.grupo) return null;
  var gs = Object.keys(GRUPOS), L = p.fechas.length, v = new Array(L).fill(0), fut = null;
  gs.forEach(function (g) { var s = p.series.grupo[g]; if (s && s.v) for (var i = 0; i < L; i++) v[i] += s.v[i] || 0; });
  gs.forEach(function (g) {
    var pr = pronDe('grupo', g); if (!pr || !pr.futuro) return;
    if (!fut) fut = pr.futuro.map(function (f) { return [f[0], 0, 0, 0]; });
    pr.futuro.forEach(function (f, i) { if (!fut[i]) return; fut[i][1] += f[1]; var w = (f[3] - f[2]) / 2; fut[i][2] += w * w; });
  });
  if (fut) fut = fut.map(function (f) { var w = Math.sqrt(f[2]); return [f[0], f[1], Math.max(0, f[1] - w), f[1] + w]; });
  return { v: v, fechas: p.fechas, fut: fut || [] };
}
function tendencia17() {
  var s = serieTotal17();
  if (!s || s.v.length < 14) return '<p class="r14nota">La tendencia aparece cuando termina la carga diaria del histórico.</p>';
  var real = s.v.slice(-45), fechas = s.fechas.slice(-real.length), fut = s.fut, col = 'var(--acc)';
  var mx = Math.max.apply(null, real.concat(fut.map(function (f) { return f[3]; })).concat([1])) * 1.1;
  var W = 360, Hh = 170, L = 30, R = 6, T0 = 6, B = 20, N = real.length + fut.length, dx = (W - L - R) / Math.max(1, N - 1);
  var x = function (i) { return (L + i * dx).toFixed(1); }, y = function (v) { return (T0 + (Hh - T0 - B) * (1 - v / mx)).toFixed(1); };
  var grid = [0, .5, 1].map(function (k) { var v = mx * k / 1.1; return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--line2)"/><text x="' + (L - 5) + '" y="' + y(v) + '" text-anchor="end" dominant-baseline="middle" font-size="9.5" fill="var(--mute)">' + fN(Math.round(v)) + '</text>'; }).join('');
  var lr = real.map(function (v, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(v); }).join(' '), i0 = real.length - 1, band = '', lf = '';
  if (fut.length) {
    var up = fut.map(function (f, i) { return x(i0 + 1 + i) + ' ' + y(f[3]); }), lo = fut.map(function (f, i) { return x(i0 + 1 + i) + ' ' + y(f[2]); }).reverse();
    band = '<path d="M' + x(i0) + ' ' + y(real[i0]) + ' L' + up.join(' L') + ' L' + lo.join(' L') + ' Z" fill="' + col + '" opacity=".16"/>';
    lf = '<path d="M' + x(i0) + ' ' + y(real[i0]) + ' ' + fut.map(function (f, i) { return 'L' + x(i0 + 1 + i) + ' ' + y(f[1]); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-dasharray="5 4"/>';
  }
  var marcas = [0, real.length - 1].map(function (i) { return '<text x="' + x(i) + '" y="' + (Hh - 5) + '" text-anchor="' + (i ? 'middle' : 'start') + '" font-size="9.5" fill="var(--mute)">' + fechaDM(fechas[i]) + '</text>'; }).join('') +
    (fut.length ? '<text x="' + x(N - 1) + '" y="' + (Hh - 5) + '" text-anchor="end" font-size="9.5" fill="var(--mute)">' + fechaDM(fut[fut.length - 1][0]) + '</text>' : '');
  var ult7 = suma(real.slice(-7)), prox7 = fut.length ? fut.reduce(function (a, f) { return a + f[1]; }, 0) : NaN, pc = ult7 ? (prox7 - ult7) / ult7 * 100 : NaN;
  var ten = tensionHoy(), tenH = '';
  if (ten) {
    var ce = ten.v >= 75 ? '#D64545' : ten.v >= 60 ? '#F59E0B' : ten.v >= 40 ? '#FFD21F' : 'var(--dat)';
    tenH = '<div class="m17ten"><div class="v">' + fN(ten.v) + '<small style="font-size:12px;color:var(--dim)">/100</small></div><span class="pill" style="background:' + ce + '">' + esc(String(ten.est || estadoDe(ten.v))) + '</span>' +
      '<div class="t">Índice de tensión del país: mezcla volumen, gravedad y tono frente a lo normal.</div></div>';
  }
  return '<div class="m17big"><b>' + (isFinite(pc) ? pctTxt(pc) : '—') + '</b><span>noticias esperadas en los próximos 7 días frente a los últimos 7</span></div>' +
    '<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Noticias por día en todo el país y pronóstico de 7 días" style="width:100%;height:auto">' + grid + band + '<path d="' + lr + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>' + lf + marcas + '</svg>' +
    '<div class="m17ley" style="margin-top:4px"><span>Línea: noticias por día · punteado y franja: pronóstico con rango aproximado</span></div>' + tenH;
}

/* Mosaico de grupos: el área es el volumen de noticias y el color el tono (rojo desfavorable, azul favorable). */
function tono17(b) { // b entre -1 y 1
  var t = Math.max(-1, Math.min(1, b / 0.4)), A = t < 0 ? [214, 69, 69] : [59, 130, 246], M = [107, 114, 128], k = Math.abs(t);
  return 'rgb(' + A.map(function (a, i) { return Math.round(M[i] + (a - M[i]) * k); }).join(',') + ')';
}
function squarify17(items, x, y, w, h) {
  var out = [], tot = items.reduce(function (a, b) { return a + b.v; }, 0) || 1;
  var rest = items.map(function (it) { return { it: it, a: it.v / tot * w * h }; });
  function peor(fila, lado) { var s = fila.reduce(function (a, b) { return a + b.a; }, 0), mx = Math.max.apply(null, fila.map(function (f) { return f.a; })), mn = Math.min.apply(null, fila.map(function (f) { return f.a; })); return Math.max(lado * lado * mx / (s * s), (s * s) / (lado * lado * mn)); }
  while (rest.length) {
    var lado = Math.min(w, h), fila = [rest[0]], i = 1;
    while (i < rest.length && peor(fila.concat([rest[i]]), lado) <= peor(fila, lado)) { fila.push(rest[i]); i++; }
    var s = fila.reduce(function (a, b) { return a + b.a; }, 0);
    if (w >= h) { var cw = s / h, cy = y; fila.forEach(function (f) { var fh = f.a / cw; out.push({ it: f.it, x: x, y: cy, w: cw, h: fh }); cy += fh; }); x += cw; w -= cw; }
    else { var rh = s / w, cx = x; fila.forEach(function (f) { var fw = f.a / rh; out.push({ it: f.it, x: cx, y: y, w: fw, h: rh }); cx += fw; }); y += rh; h -= rh; }
    rest = rest.slice(i);
  }
  return out;
}
function mosaico17(grupos) {
  var it = grupos.filter(function (g) { return g.c.n > 0; }).map(function (g) { return { g: g.g, v: g.c.n, c: g.c }; }).sort(function (a, b) { return b.v - a.v; });
  if (!it.length) return '<p class="r14nota">Sin noticias en el periodo.</p>';
  var W = 520, Hh = 330, rs = squarify17(it, 0, 0, W, Hh), tot = it.reduce(function (a, b) { return a + b.v; }, 0);
  var cel = rs.map(function (r) {
    var c = r.it.c, b = c.n ? (c.pos - c.neg) / c.n : 0, pc = cambio14(c.n, c.np), g = 2;
    var big = r.w > 150 && r.h > 70, mid = r.w > 70 && r.h > 44, nom = r.it.g;
    var cabe = function (s, px) { var n = Math.floor((r.w - 18) / (px * 0.58)); return s.length > n ? s.slice(0, Math.max(3, n - 1)) + '…' : s; };
    var txt = '';
    if (mid) txt += '<text x="' + (r.x + 10) + '" y="' + (r.y + 22) + '" font-size="' + (big ? 14 : 12) + '" font-weight="800" fill="#fff">' + esc(cabe(nom, big ? 14 : 12)) + '</text>';
    if (mid) txt += '<text x="' + (r.x + 10) + '" y="' + (r.y + (big ? 48 : 40)) + '" font-size="' + (big ? 22 : 15) + '" font-weight="800" fill="#fff">' + fN(c.n) + '</text>';
    if (big) txt += '<text x="' + (r.x + 10) + '" y="' + (r.y + 68) + '" font-size="11.5" fill="#fff" opacity=".9">' + fN(Math.round(c.n / tot * 100)) + ' % del total' + (isFinite(pc) && r.w > 175 ? ' · ' + (pc >= 0 ? '+' : '−') + fN(Math.abs(Math.round(pc))) + ' %' : '') + '</text>';
    if (big && r.h > 96) txt += '<text x="' + (r.x + 10) + '" y="' + (r.y + 86) + '" font-size="11.5" fill="#fff" opacity=".9">' + fN(c.gr) + ' graves</text>';
    if (!mid && r.w > 34 && r.h > 18) txt += '<text x="' + (r.x + 6) + '" y="' + (r.y + 15) + '" font-size="10" font-weight="700" fill="#fff">' + fN(c.n) + '</text>';
    return '<g data-g14="' + esc(nom) + '" class="' + (nom === S.gSel ? 'on' : '') + '" role="button" tabindex="0" aria-label="' + esc(nom) + ': ' + fN(c.n) + ' noticias, ' + fN(c.neg) + ' desfavorables, ' + fN(c.pos) + ' favorables">' +
      '<title>' + esc(nom) + ' · ' + fN(c.n) + ' noticias · ' + fN(c.neg) + ' desfavorables · ' + fN(c.pos) + ' favorables · ' + fN(c.gr) + ' graves</title>' +
      '<rect x="' + (r.x + g / 2).toFixed(1) + '" y="' + (r.y + g / 2).toFixed(1) + '" width="' + Math.max(0, r.w - g).toFixed(1) + '" height="' + Math.max(0, r.h - g).toFixed(1) + '" rx="8" fill="' + tono17(b) + '"/>' +
      '<rect x="' + (r.x + g / 2).toFixed(1) + '" y="' + (r.y + g / 2).toFixed(1) + '" width="5" height="' + Math.max(0, r.h - g).toFixed(1) + '" rx="2" fill="' + (COLG[nom] || '#fff') + '"/>' + txt + '</g>';
  }).join('');
  return '<svg class="m17tm" viewBox="0 0 ' + W + ' ' + Hh + '">' + cel + '</svg>' +
    '<div class="m17ley"><span>Desfavorable</span><i></i><span>Favorable</span><span style="margin-left:auto">Tamaño: noticias · toca un grupo para ver su detalle</span></div>';
}

/* Mapa del país con el volumen por departamento. */
function mapaPais17(F) {
  var rs = F.cur.filter(function (r) { return r.amb === 'Regional' && DEPTO[r.iso]; });
  var ag = datosDep9(rs), ks = Object.keys(ag).sort(function (a, b) { return ag[b].n - ag[a].n; });
  if (!ks.length) return '<p class="r14nota">Sin noticias con departamento en el periodo.</p>';
  var t3 = ks.slice(0, 3).map(function (k) { return '<b>' + esc(nomDep(k)) + '</b> ' + fN(ag[k].n); }).join(' · ');
  return reg('m17map', 0, 300, function (c, w, hh, T) { return dMapa9(c, w, hh, T, ag, aggCiu(rs), S.f.dep, 'n'); }) +
    '<div class="m17ley" style="flex-wrap:wrap">' + t3 + '</div><button type="button" class="m17mas" data-r16ir="r16ter">Ver territorio con filtros →</button>';
}

/* Las 5 historias que hay que saber: primero las graves, luego las que más medios cubren. */
function claves17(F) {
  var vis = {}, o = [];
  F.cur.slice().sort(function (a, b) { return b.crit - a.crit || b.ts - a.ts; }).forEach(function (r) {
    var k = String(r.t || '').toLowerCase().slice(0, 40); if (!k || vis[k] || o.length >= 5) return; vis[k] = 1; o.push(r);
  });
  if (!o.length) return '<p class="r14nota">Sin noticias en el periodo.</p>';
  return '<ul class="m17top">' + o.map(function (r) {
    var g = GRUPO_DE[r.cat], u = /^https?:\/\//.test(r.u || r.url || '') ? (r.u || r.url) : '';
    var tt = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : '<span class="tt">' + esc(r.t) + '</span>';
    return '<li><i style="background:' + (COLG[g] || 'var(--acc)') + '"></i><div>' + tt + '<div class="me">' + esc(r.src || '') + ' · ' + esc(g || '') + (r.dep && r.dep !== 'Sin departamento' ? ' · ' + esc(r.dep) : '') + '</div></div>' + (r.crit >= 4 ? '<span class="gr">Grave</span>' : '<span></span>') + '</li>';
  }).join('') + '</ul><button type="button" class="m17mas" data-tab="noticias">Ver todas las noticias →</button>';
}

/* Temas que más suben y más bajan frente al periodo anterior. */
function cambios17(F) {
  var c = cnt(F.cur, function (r) { return r.cat; }), p = cnt(F.prv, function (r) { return r.cat; });
  var l = Object.keys(c).filter(function (k) { return (c[k] + (p[k] || 0)) >= 12 && p[k]; }).map(function (k) { return { k: k, n: c[k], pc: (c[k] - p[k]) / p[k] * 100 }; });
  var up = l.filter(function (x) { return x.pc > 0; }).sort(function (a, b) { return b.pc - a.pc; }).slice(0, 3);
  var dn = l.filter(function (x) { return x.pc < 0; }).sort(function (a, b) { return a.pc - b.pc; }).slice(0, 3);
  if (!up.length && !dn.length) return '<p class="r14nota">Sin cambios notables frente al periodo anterior.</p>';
  var mx = Math.max.apply(null, up.concat(dn).map(function (x) { return Math.abs(x.pc); }).concat([1]));
  var fila = function (x) { return '<div class="m17r"><span>' + esc(corto(x.k)) + ' <span style="color:var(--mute)">' + fN(x.n) + '</span></span><span class="m17p ' + (x.pc > 0 ? 'up' : 'dn') + '">' + (x.pc > 0 ? '+' : '−') + fN(Math.abs(Math.round(x.pc))) + ' %</span><span class="m17br"><i style="width:' + Math.max(4, Math.abs(x.pc) / mx * 100).toFixed(0) + '%;background:' + (COL[x.k] || 'var(--acc)') + '"></i></span></div>'; };
  return '<div class="m17cm">' + (up.length ? '<h4>Suben</h4>' + up.map(fila).join('') : '') + (dn.length ? '<h4>Bajan</h4>' + dn.map(fila).join('') : '') + '</div>';
}

function secop17() {
  try { secopCargar(); } catch (e) { /* sin SECOP */ }
  if (typeof SC15 === 'undefined' || SC15.estado !== 'listo') return '<div class="m17sc"><p class="sb">' + (SC15 && SC15.estado === 'error' ? 'No pudimos consultar SECOP II ahora.' : 'Consultando SECOP II en vivo…') + '</p><button type="button" data-tab="secop">Ver ofertas</button></div>';
  var t = now(), rs = SC15.filas.filter(function (f) { return f.cie > t; }), sem = rs.filter(function (f) { return f.cie - t <= 7 * 864e5; }).length;
  var dos = rs.filter(function (f) { return f.cie - t <= 2 * 864e5; }).length, dep = contar15(rs, 'dep')[0];
  return '<div class="m17sc"><div class="k"><div><b>' + fN(rs.length) + '</b><span>abiertas hoy</span></div><div><b>' + fN(sem) + '</b><span>cierran en 7 días</span></div>' +
    '<div><b>' + fN(dos) + '</b><span>cierran en 48 horas</span></div><div><b>' + (dep ? esc(dep[0]) : '—') + '</b><span>' + (dep ? fN(dep[1]) + ' ofertas, la mayor' : '') + '</span></div></div>' +
    '<button type="button" data-tab="secop">Ver ofertas por empresa</button></div>';
}

(function () {
  var prev = VISTAS.hoy;
  VISTAS.hoy = function (X) {
    var h = prev.apply(this, arguments);
    try {
      var ctx = contexto(), F = filasPer14();
      var grupos = Object.keys(GRUPOS).map(function (g) { return { g: g, c: cifrasGrupo14(ctx, F, g) }; });
      var perT = { hoy: 'últimas 24 horas', ayer: 'ayer', 7: 'últimos 7 días', 30: 'últimos 30 días', 90: 'últimos 3 meses' }[S.per] || 'periodo';
      var macro = '<div class="m17" aria-label="Vista macro del país">' +
        '<section class="pn a"><h3>Dónde pasa</h3><p class="sb">Noticias regionales por departamento · ' + esc(perT) + '</p>' + mapaPais17(F) + '</section>' +
        '<section class="pn b"><h3>Los 8 grupos de un vistazo</h3><p class="sb">Cuánto pesa cada grupo y si su tono es favorable o desfavorable · ' + esc(perT) + '</p>' + mosaico17(grupos) + '</section>' +
        '<section class="pn c"><h3>Hacia dónde va</h3><p class="sb">Noticias por día en todo el país y los próximos 7</p>' + tendencia17() + '</section>' +
        '<section class="pn d"><h3>Lo que hay que saber</h3><p class="sb">Las 5 historias más importantes del periodo</p>' + claves17(F) + '</section>' +
        '<section class="pn e"><h3>Lo que más cambia</h3><p class="sb">Temas frente al periodo anterior</p>' + cambios17(F) + '</section>' +
        '<section class="pn f"><h3>Ofertas SECOP</h3><p class="sb">Contratación pública abierta, en vivo</p>' + secop17() + '</section></div>';
      // La tarjeta SECOP suelta sobra: ahora vive dentro de la vista macro.
      h = h.replace(/<section class="s15car">[\s\S]*?<\/section>/, '');
      var i = h.indexOf('<nav class="r16nav"'); if (i < 0) i = h.indexOf('<div class="r14sh"><h3>Por grupos'); if (i < 0) i = h.indexOf('<div class="r14g');
      return i < 0 ? macro + h : h.slice(0, i) + macro + h.slice(i);
    } catch (e) { reportarError('m17', e); return h; }
  };
  VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;
})();
// El mosaico se abre también con teclado.
document.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var g = e.target && e.target.closest && e.target.closest('svg.m17tm g[data-g14]'); if (g) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
// Al tocar un grupo del mosaico, baja a su desglose.
document.addEventListener('click', function (e) { var g = e.target && e.target.closest && e.target.closest('svg.m17tm g[data-g14]'); if (g) setTimeout(function () { var d = document.getElementById('r14d'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); });
