/* ====================== v21 · Gráficos en una sola mirada ======================
   Mapa grande a la izquierda, noticias por foco a la derecha y tarjetas con solo el valor.
   Los focos se eligen de a uno o varios y todo lo que se ve responde a esa selección:
   una gráfica que no puede responder a los filtros no se muestra aquí.
*/
S.r21 = {};
/* Un foco está elegido si todos sus temas lo están; así se pueden elegir varios a la vez. */
grupoCompleto = function (g) { return GRUPOS[g].every(function (c) { return S.f.cats.indexOf(c) >= 0; }); };
function elegido21(g) { return !todos19() && GRUPOS[g].some(function (c) { return S.f.cats.indexOf(c) >= 0; }); }
function focos21() { return todos19() ? [] : Object.keys(GRUPOS).filter(elegido21); }
function alternar21(cs, quitar) {
  var l = todos19() ? [] : S.f.cats.filter(function (c) { return cs.indexOf(c) < 0; });
  if (!quitar) l = l.concat(cs);
  S.f.cats = l.length ? CATS.filter(function (c) { return l.indexOf(c) >= 0; }) : CATS.slice();
  S.n19N = {}; pintar();
}
function alternarFoco21(g) { alternar21(GRUPOS[g], elegido21(g) && grupoCompleto(g)); }
function alternarTema21(c) {
  var g = GRUPO_DE[c];
  if (todos19()) { S.f.cats = [c]; S.n19N = {}; pintar(); return; }
  // Con el foco entero elegido, tocar un tema deja solo ese tema dentro de su foco.
  if (elegido21(g) && grupoCompleto(g) && GRUPOS[g].length > 1) { S.f.cats = S.f.cats.filter(function (x) { return GRUPO_DE[x] !== g || x === c; }); S.n19N = {}; pintar(); return; }
  alternar21([c], S.f.cats.indexOf(c) >= 0);
}
focoTxt19 = function () {
  if (todos19()) return 'todos los focos';
  return lista20(focos21().map(function (g) { return grupoCompleto(g) ? g : lista20(GRUPOS[g].filter(function (c) { return S.f.cats.indexOf(c) >= 0; })); }));
};
/* Programas de concurso y farándula que la búsqueda trae a otros focos por una palabra suelta. */
var RX_FARANDULA21 = /\b(masterchef|reality|far[aá]ndula|casa de los famosos|yo me llamo|desaf[ií]o (?:siglo|the box|202\d)|miss universo|telenovela)\b/i;
toObj = (function (prev) {
  return function () { var r = prev.apply(this, arguments), c = 'Cultura, entretenimiento y moda'; if (r && GRUPO_DE[r.cat] !== 'Cultura y vida' && CATS.indexOf(c) >= 0 && RX_FARANDULA21.test(r.t)) { r.cat = c; r.g = GRUPO_DE[c]; r.sub = 'Otros temas'; } return r; };
})(toObj);

(function () {
  var css = '' +
    '.fl21{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px}.fl21 .ch20{margin:0;flex:1 1 640px}.fl21 .pe21{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--panel)}' +
    '.pe21 button{font:600 13px var(--sans);background:none;border:0;border-left:1px solid var(--line);color:var(--dim);padding:9px 12px;cursor:pointer}.pe21 button:first-child{border-left:0}.pe21 button.on{background:var(--panel2);color:var(--ink);box-shadow:inset 0 -2px 0 var(--acc)}' +
    '.kp21{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin:0 0 12px}.kp21 div{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:11px 16px}.kp21 b{display:block;font:800 26px/1.15 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.kp21 span{font:600 12.5px var(--sans);color:var(--dim)}' +
    '.gr21{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:12px}.gr21 .co21{display:grid;gap:12px;align-content:stretch;grid-template-rows:auto 1fr;min-width:0}' +
    '.pz21{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:14px 16px;min-width:0}.pz21>h3{margin:0;font:700 15px/1.3 var(--sans);color:var(--ink)}.pz21>p.sb21{margin:2px 0 10px;font-size:12.5px;color:var(--dim);line-height:1.4}' +
    '.ma21{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:14px;align-items:start}.ma21 canvas{display:block;touch-action:manipulation}' +
    '.b21{display:grid;gap:5px}.b21 button,.b21 .q21{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:baseline;width:100%;background:none;border:0;border-radius:6px;padding:4px 6px;text-align:left;color:var(--ink);font:500 13.5px/1.3 var(--sans)}.b21 button{cursor:pointer}.b21 button:hover,.b21 button.on{background:var(--panel2)}.b21 button:focus-visible{outline:2px solid var(--acc)}' +
    '.b21 b{font-variant-numeric:tabular-nums}.b21 .ba21{grid-column:1/span 2;height:9px;border-radius:2px;background:var(--line2)}.b21 .ba21 i{display:block;height:100%;border-radius:2px 4px 4px 2px}.b21 .te21{padding-left:20px;font-size:13px}.b21 .te21 .ba21{height:6px}' +
    '.b21 .cb21{font-weight:700}.b21 .cb21 small{font:500 12px var(--sans);color:var(--dim);margin-left:8px}' +
    '.f321{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:12px}.f321 .an21{grid-column:1/-1}' +
    '.gd21 svg{display:block;width:100%;height:auto}.gd21 rect.h21{fill:transparent}.gd21 rect.h21:hover{fill:var(--ink);fill-opacity:.07}[data-t21]{cursor:default}' +
    '.le21{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12px;color:var(--dim);margin-top:6px}.le21 i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:-1px}' +
    '.sx21{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin:0 0 14px}.sx21 button{font:600 13px/1.3 var(--sans);display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;background:var(--panel);border:1px solid var(--line);color:var(--ink);border-radius:8px;padding:10px 12px;cursor:pointer;min-width:0}.sx21 button small{color:var(--dim);font:600 12.5px var(--sans)}.sx21 button.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset;background:var(--panel2)}' +
    '.tr21{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 14px}.tr21 div{background:var(--panel2);border-radius:8px;padding:11px 14px}.tr21 b{display:block;font:800 22px/1.2 var(--sans);color:var(--ink)}.tr21 span{font-size:12.5px;color:var(--dim)}' +
    '#btema{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;width:auto;padding:8px 12px;font:600 12.5px var(--sans)}#btema svg{width:17px;height:17px;flex:none}' +
    '.pie21{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 20px;padding:18px 0 36px;margin-top:18px;border-top:1px solid var(--line);color:var(--dim);font-size:12.5px}.pie21 button{background:none;border:0;padding:0;color:var(--acc);font:600 12.5px var(--sans);cursor:pointer}' +
    '@media (max-width:1500px){.fl21{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}.fl21 .ch20{display:contents}.fl21 .ch20 button{justify-content:flex-start}.fl21 .ch20 small{margin-left:auto}.fl21 .pe21{display:flex}.pe21 button{flex:1;padding:9px 4px}.ma21{grid-template-columns:minmax(0,1fr) 180px}}' +
    '@media (min-width:901px){#vista>.ch20{display:grid;grid-template-columns:repeat(9,minmax(0,1fr))}#vista>.ch20 button{font-size:12.5px;line-height:1.25;text-align:left;padding:9px 10px}#vista>.ch20 small{margin-left:auto}}' +
    '@media (max-width:1200px){.ma21{grid-template-columns:minmax(0,1fr)}.ma21 .b21{grid-template-columns:repeat(2,minmax(0,1fr))}.sx21{grid-template-columns:repeat(4,minmax(0,1fr))}#btema .tx{display:none}}' +
    '@media (max-width:900px){.fl21{grid-template-columns:repeat(2,minmax(0,1fr))}.kp21{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.gr21,.f321{grid-template-columns:minmax(0,1fr)}.sx21{grid-template-columns:repeat(2,minmax(0,1fr))}.tr21{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media (max-width:560px){.kp21 div{padding:9px 10px}.kp21 b{font-size:20px}.kp21 span{font-size:11.5px}.pz21{padding:12px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* ---------------- etiqueta al pasar por encima o tocar: siempre dice qué es y cuánto ---------------- */
function et21(a, b) { return ' data-t21="' + esc(a) + '|' + esc(b) + '"'; }
function mostrar21(e) {
  var t = e.target && e.target.closest && e.target.closest('[data-t21]');
  if (!t) { if (S.r21.tip) { S.r21.tip = 0; tip(); } return; }
  var p = t.getAttribute('data-t21').split('|'); S.r21.tip = 1;
  tip(e, esc(p[0]) + '<br><b>' + esc(p.slice(1).join('|')) + '</b>');
}
document.addEventListener('mousemove', mostrar21);
document.addEventListener('click', mostrar21);
serieMini20 = function (tit, cifra, pts, col) {
  var mx = Math.max.apply(null, pts.map(function (p) { return p[1]; }).concat([1])), w = 200 / Math.max(1, pts.length);
  return '<div class="gd21"><div class="t20">' + esc(tit) + '<span>' + cifra + '</span></div><svg viewBox="0 0 200 58" preserveAspectRatio="none" role="img" aria-label="' + esc(tit) + '" style="height:58px">' +
    pts.map(function (p, i) { var h = p[1] / mx * 55; return '<rect x="' + (i * w + w * .12).toFixed(1) + '" y="' + (57 - h).toFixed(1) + '" width="' + (w * .76).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + col + '"/><rect class="h21" x="' + (i * w).toFixed(1) + '" y="0" width="' + w.toFixed(1) + '" height="58"' + et21(p[0], tit + ': ' + fN(p[1])) + '/>'; }).join('') +
    '<line x1="0" x2="200" y1="57.5" y2="57.5" stroke="var(--line)" vector-effect="non-scaling-stroke"/></svg><div class="e20"><span>' + esc(pts.length ? pts[0][0] : '') + '</span><span>' + esc(pts.length ? pts[pts.length - 1][0] : '') + '</span></div></div>';
};

/* ---------------- mapa ---------------- */
/* Noticias únicas por departamento, con el detalle por foco. Se usa la primera nota ubicada en un departamento. */
function porDep21() {
  var d = S.f.dep, m = S.f.mun, hs; S.f.dep = null; S.f.mun = null;
  try { hs = unicas20(); } finally { S.f.dep = d; S.f.mun = m; }
  var o = {};
  hs.forEach(function (h) {
    var ok = function (r) { return r.amb === 'Regional' && MAPA[r.iso]; }, r = ok(h.r) ? h.r : h.rs.filter(ok)[0]; if (!r) return;
    var a = o[r.iso] || (o[r.iso] = { n: 0, g: 0, f: {} }), f = GRUPO_DE[h.r.cat]; a.n++; if (h.crit >= 4) a.g++; a.f[f] = (a.f[f] || 0) + 1;
  });
  return o;
}
function dMapa21(c, w, h, T, ag) {
  var lo0 = -79.1, lo1 = -66.8, la0 = -4.3, la1 = 12.55, k = Math.min(w / (lo1 - lo0), (h - 8) / (la1 - la0)), ox = (w - (lo1 - lo0) * k) / 2, oy = 4;
  var X = function (iso, x) { return iso === 'CO-SAP' ? 16 + (x / 100 + 81.74) * 260 : ox + (x / 100 - lo0) * k; }, Y = function (iso, y) { return iso === 'CO-SAP' ? 30 - (y / 100 - 12.53) * 260 : oy + (la1 - y / 100) * k; };
  var mx = Math.max.apply(null, Object.keys(ag).map(function (i) { return ag[i].n; }).concat([1])), st = escalaMet9('n', T), P2 = [], ro = [];
  Object.keys(MAPA).forEach(function (iso) {
    var a = ag[iso], t = a ? .1 + .9 * Math.pow(a.n / mx, .62) : 0, on = S.hover === iso || S.f.dep === iso, bb = null;
    MAPA[iso].forEach(function (ring) {
      var pr = [], i; c.beginPath();
      for (i = 0; i < ring.length; i += 2) { var x = X(iso, ring[i]), y = Y(iso, ring[i + 1]); pr.push(x, y); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.closePath(); c.fillStyle = a ? ramp(st, t) : (T.dark ? '#2A3A4B' : '#eef1f5'); c.fill(); c.lineJoin = 'round'; c.strokeStyle = T.stroke; c.lineWidth = .8; c.stroke();
      P2.push([iso, pr]); if (!bb || pr.length > bb.length) bb = pr;
    });
    if (iso === 'CO-SAP') { c.beginPath(); c.arc(18, 28, 9, 0, 7); c.fillStyle = a ? ramp(st, t) : (T.dark ? '#2A3A4B' : '#eef1f5'); c.fill(); c.strokeStyle = T.stroke; c.stroke(); P2.push([iso, [4, 14, 32, 14, 32, 42, 4, 42]]); txt(c, 'San Andrés', 32, 28, '500 11px Inter,sans-serif', T.dim, 'left', 'middle'); }
    ro.push([iso, bb, a, t, on]);
  });
  // El departamento elegido o señalado se dibuja encima para que su borde se vea completo.
  ro.forEach(function (r) { if (!r[4]) return; c.beginPath(); for (var i = 0; i < r[1].length; i += 2) { if (i) c.lineTo(r[1][i], r[1][i + 1]); else c.moveTo(r[1][i], r[1][i + 1]); } c.closePath(); c.strokeStyle = T.dark ? '#fff' : '#1D2B3A'; c.lineWidth = 2.2; c.stroke(); });
  ro.forEach(function (r) {
    if (!r[2]) return;
    var p = r[1], A = 0, cx = 0, cy = 0; for (var i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { var f = p[j] * p[i + 1] - p[i] * p[j + 1]; A += f; cx += (p[j] + p[i]) * f; cy += (p[j + 1] + p[i + 1]) * f; }
    if (r[0] === 'CO-SAP') { cx = 18; cy = 28; } else { cx /= 3 * A; cy /= 3 * A; }
    if (r[0] === 'CO-CUN') cy -= k * .45;      // Cundinamarca rodea a Bogotá: su cifra sube un poco para no taparla
    var s = fN(r[2].n), claro = T.dark ? r[3] < .8 : r[3] > .5;
    c.font = '700 ' + (k < 26 ? 10 : 12.5) + 'px Inter,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = claro ? 'rgba(10,25,50,.6)' : 'rgba(255,255,255,.75)'; c.strokeText(s, cx, cy); c.fillStyle = claro ? '#fff' : '#0B1B33'; c.fillText(s, cx, cy);
  });
  var busca = function (ev, el) { var b = el.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top; for (var i = P2.length - 1; i >= 0; i--) if (pip(x, y, P2[i][1])) return P2[i][0]; return null; };
  // Bogotá está dentro de Cundinamarca: se busca primero.
  P2.sort(function (a, b) { return (a[0] === 'CO-DC' ? 1 : 0) - (b[0] === 'CO-DC' ? 1 : 0); });
  return {
    move: function (ev, el) {
      var i = busca(ev, el); if (i !== S.hover) { S.hover = i; el.style.cursor = i ? 'pointer' : 'default'; dibujar(el.parentElement); }
      if (!i) { tip(); return; }
      var a = ag[i]; tip(ev, '<b>' + esc(nomDep(i)) + '</b><br>' + (a ? 'Noticias únicas: <b>' + fN(a.n) + '</b>' + top(a.f, 8).map(function (x) { return '<br>' + esc(x[0]) + ': <b>' + fN(x[1]) + '</b>'; }).join('') : 'Sin noticias en este periodo'));
    },
    click: function (ev, el) { var i = busca(ev, el); if (i) { S.f.dep = S.f.dep === i ? null : i; S.f.mun = null; pintar(); } },
    out: function (ev, el) { tip(); if (S.hover) { S.hover = null; if (el) dibujar(el.parentElement); } }
  };
}

/* ---------------- barras ---------------- */
function barra21(nom, n, mx, col, attr, cls, extra) {
  var et = attr ? 'button' : 'div';
  return '<' + et + (attr ? ' type="button" ' + attr : '') + ' class="' + (cls || '') + (attr ? '' : ' q21') + '"' + et21(nom, pl20(n, 'noticia', 'noticias')) + '><span>' + esc(nom) + (extra || '') + '</span><b>' + fN(n) + '</b><span class="ba21"><i style="width:' + Math.max(n ? 1.5 : 0, n / mx * 100).toFixed(1) + '%;background:' + col + '"></i></span></' + et + '>';
}
/* Sin selección: los 8 focos. Con uno o varios elegidos: solo esos, cada uno con sus temas. */
function focosHTML21(hs) {
  var g = cnt(hs, function (h) { return GRUPO_DE[h.r.cat]; }), c = cnt(hs, function (h) { return h.r.cat; }), el = focos21();
  var orden = (el.length ? el : Object.keys(GRUPOS)).slice().sort(function (a, b) { return (g[b] || 0) - (g[a] || 0); }), mx = Math.max.apply(null, orden.map(function (x) { return g[x] || 0; }).concat([1]));
  return '<div class="b21">' + orden.map(function (x) {
    var o = barra21(x, g[x] || 0, mx, COLG[x], 'data-f21="' + esc(x) + '"', 'cb21', hs.length ? '<small>' + fN(Math.round((g[x] || 0) / hs.length * 100)) + ' %</small>' : '');
    if (el.length && GRUPOS[x].length > 1) o += GRUPOS[x].filter(function (t) { return S.f.cats.indexOf(t) >= 0; }).sort(function (a, b) { return (c[b] || 0) - (c[a] || 0); }).map(function (t) { return barra21(t, c[t] || 0, mx, COLG[x], 'data-c21="' + esc(t) + '"', 'te21'); }).join('');
    return o;
  }).join('') + '</div>';
}
/* Notas por día con el histórico; si hay un filtro que el histórico no guarda, notas por hora del periodo. */
function tiempo21(hs) {
  var f = S.f, sinDia = f.mun || (f.dep && !todos19()) || f.crit > 1 || f.q || (f.tono && f.tono !== 'Todos') || (f.amb && f.amb !== 'Todos');
  var s = sinDia ? null : serie19(), pts = [], sub, tit;
  if (s) {
    var n = Math.min(30, s.v.length), v = s.v.slice(-n), fe = s.f.slice(-n);
    pts = v.map(function (x, i) { return { e: fechaCorta18(fe[i]), v: x, t: fechaCorta18(fe[i]) }; }).concat(s.fut.slice(0, 7).map(function (x) { return { e: fechaCorta18(x[0]), v: Math.round(x[1]), t: fechaCorta18(x[0]) + ', pronóstico', p: 1 }; }));
    tit = 'Notas por día'; sub = 'Últimos ' + n + ' días completos' + (s.fut.length ? ' y pronóstico de los próximos ' + Math.min(7, s.fut.length) : '') + '.';
  } else {
    var paso = f.h > 24 ? 2 : 1, tot = f.h / paso, ini = now() - f.h * H, b = new Array(tot).fill(0);
    notas20(hs).forEach(function (r) { var i = Math.floor((r.ts - ini) / (paso * H)); if (i >= 0 && i < tot) b[i]++; });
    pts = b.map(function (x, i) { var a = ini + i * paso * H; return { e: hhmm(a), v: x, t: 'De ' + hhmm(a) + ' a ' + hhmm(a + paso * H) }; });
    tit = 'Notas por hora'; sub = cap(periodo21()) + '.';
  }
  var ch = window.innerWidth < 700, W = ch ? 360 : window.innerWidth < 1500 ? 560 : 740, Hh = ch ? 200 : 210, L = 40, B = 22, T0 = 8, mx = Math.max.apply(null, pts.map(function (p) { return p.v; }).concat([4])), pa = Math.pow(10, Math.floor(Math.log(mx / 3) / Math.LN10)); pa = [1, 2, 5, 10].map(function (m) { return m * pa; }).filter(function (m) { return m >= 1 && mx / m <= 4; })[0] || Math.ceil(mx / 4);
  mx = Math.ceil(mx / pa) * pa; var dx = (W - L) / pts.length, y = function (v) { return T0 + (Hh - T0 - B) * (1 - v / mx); }, g = '';
  for (var q = 0; q <= mx; q += pa) g += '<line x1="' + L + '" x2="' + W + '" y1="' + y(q) + '" y2="' + y(q) + '" stroke="var(--line2)"/><text x="' + (L - 6) + '" y="' + y(q) + '" text-anchor="end" dominant-baseline="middle" font-size="11" fill="var(--dim)">' + fN(q) + '</text>';
  var cada = Math.ceil(pts.length / (ch ? 4 : 7));
  g += pts.map(function (p, i) {
    var x = L + i * dx, hh = Hh - B - y(p.v), col = p.p ? '#D98472' : 'var(--dat)';
    return (hh > 0 ? '<rect x="' + (x + dx * .12).toFixed(1) + '" y="' + y(p.v).toFixed(1) + '" width="' + (dx * .76).toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="2" fill="' + col + '"/>' : '') + (i % cada === 0 && i < pts.length - 1 ? '<text x="' + Math.min(W - 20, x + dx / 2).toFixed(1) + '" y="' + (Hh - 6) + '" text-anchor="middle" font-size="11" fill="var(--dim)">' + esc(p.e) + '</text>' : '') +
      '<rect class="h21" x="' + x.toFixed(1) + '" y="' + T0 + '" width="' + dx.toFixed(1) + '" height="' + (Hh - T0 - B) + '"' + et21(p.t, pl20(p.v, 'nota', 'notas')) + '/>';
  }).join('');
  return '<section class="pz21 gd21"><h3>' + tit + '</h3><p class="sb21">' + sub + '</p><svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + tit + '">' + g + '</svg>' + (s && s.fut.length ? '<div class="le21"><span><i style="background:var(--dat)"></i>Publicadas</span><span><i style="background:#E2AE63"></i>Pronóstico</span></div>' : '') + '</section>';
}
function periodo21() { return S.f.h === 24 ? 'últimas 24 horas' : S.f.h === 48 ? 'últimas 48 horas' : 'últimas ' + S.f.h + ' horas'; }
function hechos21(defs, tit) {
  if (!S.H || !S.H.listo) return '';
  var cf = conteoFilas18(), hoy = dia18(now());
  return '<section class="pz21 an21"><h3>' + tit + '</h3><p class="sb21">Casos que reportó la prensa por día, últimos 14 días. Cada caso se cuenta una vez. La cifra es la suma de los 14 días.</p><div class="mm20">' + defs.map(function (d) {
    var pts = [], t = 0; for (var i = 13; i >= 0; i--) { var k = sumaDias18(hoy, -i), v = hechosEntre18(cf, d.tipos, k, k); t += v; pts.push([fechaCorta18(k), v]); }
    return serieMini20(d.n, fN(t), pts, '#C9654F');
  }).join('') + '</div></section>';
}

VISTAS.hoy = function () {
  cargarPred(); cargarHechos();
  var hs = unicas20(), ns = notas20(hs), ag = porDep21(), el = focos21();
  // Los conteos de los botones salen sin el filtro de foco, para saber qué hay antes de elegir.
  var gu = S.f.cats, tod; S.f.cats = CATS.slice(); try { tod = unicas20(); } finally { S.f.cats = gu; }
  var cg = cnt(tod, function (h) { return GRUPO_DE[h.r.cat]; });
  var filtro = '<div class="fl21"><div class="ch20" role="group" aria-label="Focos, puedes elegir varios"><button type="button" data-f21="" class="' + (el.length ? '' : 'on') + '" aria-pressed="' + !el.length + '">Todos los focos<small>' + fN(tod.length) + '</small></button>' +
    Object.keys(GRUPOS).map(function (g) { var on = elegido21(g); return '<button type="button" data-f21="' + esc(g) + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"><i style="background:' + COLG[g] + '"></i>' + esc(g) + '<small>' + fN(cg[g] || 0) + '</small></button>'; }).join('') + '</div>' +
    '<div class="pe21" role="group" aria-label="Periodo">' + [6, 12, 24, 48].map(function (h) { return '<button type="button" data-h21="' + h + '" class="' + (S.f.h === h ? 'on' : '') + '" aria-pressed="' + (S.f.h === h) + '">' + h + ' h</button>'; }).join('') + '</div></div>';
  var deps = Object.keys(ag).sort(function (a, b) { return ag[b].n - ag[a].n; }), md = deps.length ? ag[deps[0]].n : 1, lis = deps.slice(0, 12);
  if (S.f.dep && ag[S.f.dep] && lis.indexOf(S.f.dep) < 0) lis[lis.length - 1] = S.f.dep;
  var k = function (n, t) { return '<div><span>' + t + '</span><b>' + fN(n) + '</b></div>'; };
  var caja = function (t, s, h, c) { return '<section class="pz21 ' + (c || '') + '"><h3>' + t + '</h3><p class="sb21">' + s + '</p>' + h + '</section>'; };
  var lista = function (a, col) { return a.length ? '<div class="b21">' + a.map(function (x) { return barra21(x[0], x[1], a[0][1], col, x[2], x[3]); }).join('') + '</div>' : '<p class="nt19">Sin datos con estos filtros.</p>'; };
  var asu = top(cnt(hs, function (h) { return h.r.sub === 'Otros temas' ? '' : h.r.sub; }), 9).filter(function (x) { return x[0]; }).slice(0, 8);
  var mun = top(cnt(hs, function (h) { var l = lugar31(h); return l && l.ciu && l.ciu !== 'Sin ciudad' && l.ciu !== 'Sin dato' ? l.ciu + '|' + l.iso : ''; }), 9).filter(function (x) { return x[0]; }).slice(0, 8).map(function (x) { var p = x[0].split('|'); return [p[0], x[1], 'data-m19="' + esc(p[0]) + '" data-md19="' + esc(p[1]) + '"', S.f.mun === p[0] ? 'on' : '']; });
  var cob = [['En 1 medio', 1, 1], ['En 2 medios', 2, 2], ['En 3 o 4 medios', 3, 4], ['En 5 o más medios', 5, 1e9]].map(function (x) { return [x[0], hs.filter(function (h) { return h.medios >= x[1] && h.medios <= x[2]; }).length]; }), mc = Math.max.apply(null, cob.map(function (x) { return x[1]; }).concat([1]));
  var alto = window.innerWidth < 700 ? 420 : window.innerWidth < 1201 ? 560 : 680, seg = el.indexOf('Seguridad y paz') >= 0, amb = el.indexOf('Ciencia y ambiente') >= 0;
  return filtro + '<div class="cab19"><h2>' + esc(lugar19()) + ' · ' + esc(focoTxt19()) + '</h2><p>' + cap(periodo21()) + ', hasta las ' + hhmm(now()) + '</p></div>' +
    '<div class="kp21">' + k(hs.length, 'Noticias únicas') + k(ns.length, 'Notas publicadas') + k(nMedios20(ns), 'Medios') + k(hs.filter(function (h) { return h.medios >= 3; }).length, 'En 3 o más medios') + k(hs.filter(function (h) { return h.crit >= 4; }).length, 'Noticias graves') + (S.f.dep ? k(top(cnt(hs, function (h) { var l = lugar31(h); return !l || !l.ciu || l.ciu === 'Sin ciudad' || l.ciu === 'Sin dato' ? '' : l.ciu; })).filter(function (x) { return x[0]; }).length, 'Municipios con noticias') : k(deps.length, 'Departamentos con noticias')) + '</div>' +
    '<div class="gr21">' + caja('Noticias por departamento', 'Pasa por un departamento para ver sus focos. Tócalo para filtrar.' + (S.f.dep ? ' Filtrado: ' + esc(nomDep(S.f.dep)) + ', tócalo otra vez para quitarlo.' : ''),
      '<div class="ma21"><div>' + reg('m21map', 0, alto, function (c, w, h, T) { return dMapa21(c, w, h, T, ag); }) + '</div>' + (lis.length ? '<div class="b21">' + lis.map(function (d) { return barra21(nomDep(d), ag[d].n, md, 'var(--dat)', 'data-d19="' + d + '"', S.f.dep === d ? 'on' : ''); }).join('') + '</div>' : '<p class="nt19">Sin noticias ubicadas en un departamento.</p>') + '</div>') +
    '<div class="co21">' + caja(el.length ? 'Noticias únicas de ' + (el.length === 1 ? 'este foco' : 'estos ' + el.length + ' focos') : 'Noticias únicas por foco', el.length ? 'Cada foco con sus temas.' : 'Toca uno o varios para ver solo esos.', focosHTML21(hs)) + tiempo21(hs) + '</div></div>' +
    '<div class="f321">' + caja('Asuntos más frecuentes', 'Noticias únicas por asunto.', lista(asu, 'var(--dat)')) + caja('Municipios con más noticias', S.f.dep ? 'En ' + esc(nomDep(S.f.dep)) + '.' : 'En todo el país.', lista(mun, 'var(--dat)')) +
    caja('Cuántos medios cuentan cada noticia', 'Una noticia repetida en varios medios cuenta una sola vez.', '<div class="b21">' + cob.map(function (x) { return barra21(x[0], x[1], mc, 'var(--dat)'); }).join('') + '</div>') +
    (seg ? hechos21(SEG18, 'Hechos de seguridad') + caja('Cifras oficiales de la Policía', 'Últimos 13 meses cerrados' + (S.f.dep ? ' en ' + esc(nomDep(S.f.dep)) : ' en el país') + '. La cifra es la del último mes.', policia20(), 'an21') : '') +
    (amb ? hechos21(AMB18, 'Hechos de ambiente') : '') + '</div>';
};
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;

document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest) return;
  if ((b = t.closest('[data-f21]'))) { e.preventDefault(); e.stopPropagation(); var g = b.getAttribute('data-f21'); if (g) alternarFoco21(g); else { S.f.cats = CATS.slice(); pintar(); } return; }
  if ((b = t.closest('[data-c21]'))) { e.preventDefault(); e.stopPropagation(); alternarTema21(b.getAttribute('data-c21')); return; }
  if ((b = t.closest('[data-h21]'))) { e.preventDefault(); e.stopPropagation(); S.f.h = Number(b.getAttribute('data-h21')); asegurar(S.f.h).then(pintar); }
}, true);

/* ---------------- Resumen SECOP: cada proceso en un solo sector, para que las partes sumen el total ---------------- */
var ORD21 = ['int', 'seg', 'sal', 'tic', 'edu', 'ali', 'tra', 'aseo', 'dot', 'obra'];
var MODL21 = { 'Menor cuantía': 'Selección abreviada de menor cuantía', 'Mínima cuantía': 'Mínima cuantía', 'Subasta inversa': 'Selección abreviada por subasta inversa', 'Licitación de obra': 'Licitación pública de obra' };
function sector21(f) {
  if (f._s21) return f._s21;
  var l = 0, k = ''; SECT15.forEach(function (s) { s.cod.forEach(function (c) { if (f.cat && f.cat.indexOf(c) === 0 && c.length > l) { l = c.length; k = s.k; } }); });
  if (!k) ORD21.some(function (x) { var s = SECT15.filter(function (y) { return y.k === x; })[0]; if (s && sectorDe15(f, s)) { k = x; return true; } return false; });
  return (f._s21 = k || 'otros');
}
informeSecop20 = (function (prev) {
  return function (rs, s) {
    var h = prev(rs, s); if (!rs.length) return h;
    var t = now(), a = rs.filter(function (f) { return f.cie - t <= 2 * 864e5; }).length, b = rs.filter(function (f) { return f.cie - t > 2 * 864e5 && f.cie - t <= 7 * 864e5; }).length;
    var ent = Object.keys(cnt(rs, function (f) { return f.nit || f.ent; })).length, q = function (n, x) { return '<div><b>' + fN(n) + '</b><span>' + x + '</span></div>'; };
    var i = h.indexOf('<p class="tx20">'), j = h.indexOf('</p>', i) + 4;
    return h.slice(0, i) + '<p class="tx20">Hay <b>' + pl20(rs.length, 'proceso abierto', 'procesos abiertos') + '</b> de ' + pl20(ent, 'entidad', 'entidades') + '. Así se reparten según su fecha de cierre:</p>' +
      '<div class="tr21">' + q(a, 'cierran en 2 días o menos') + q(b, 'cierran entre 3 y 7 días') + q(rs.length - a - b, 'cierran después de 7 días') + q(rs.length, 'total') + '</div>' + h.slice(j).replace(/ ?Las modalidades más usadas:[^<]*<\/p>/, '</p>').replace('<h4>Por departamento</h4>', '<h4>Por modalidad</h4>' + barras20(contar15(rs, 'mod').map(function (x) { return [MODL21[x[0]] || x[0], x[1]]; }), '#D98472') + '<h4>Por departamento</h4>')
      .replace('uno puede estar en varios sectores', 'aquí cada proceso cuenta en un solo sector, el principal, y por eso los sectores suman el total. En Ofertas SECOP un proceso puede salir en varios');
  };
})(informeSecop20);
VISTAS.secopres = (function (prev) {
  return function () {
    var ab = abiertas20(); if (!ab) return prev.apply(this, arguments);
    var ls = SECT15.map(function (x) { return { k: x.k, n: x.n }; }).concat([{ k: 'otros', n: 'Otros sectores' }]), de = cnt(ab, sector21), s = ls.filter(function (x) { return x.k === S.r20s; })[0];
    var bot = function (k, n, c) { return '<button type="button" data-s20="' + k + '" class="' + (k === S.r20s ? 'on' : '') + '" aria-pressed="' + (k === S.r20s) + '"><span>' + esc(n) + '</span><small>' + fN(c) + '</small></button>'; };
    var inf = informeSecop20(s ? ab.filter(function (f) { return sector21(f) === s.k; }) : ab, s);
    if (s && s.k === 'otros') inf = inf.replace(/<button type="button" class="bn20" data-irs20="otros">.*?<\/button>/, '');
    return '<div class="cab19"><h2>Resumen SECOP</h2><p>Elige un sector y lee su mini informe</p></div><div class="sx21" role="group" aria-label="Sector">' + bot('', 'Todos los sectores', ab.length) + ls.map(function (x) { return bot(x.k, x.n, de[x.k] || 0); }).join('') + '</div><article class="in20">' + inf + '</article>';
  };
})(VISTAS.secopres);

/* ---------------- qué cubre el radar: ahora vive dentro de «Método» y no ocupa espacio en las vistas ---------------- */
avisoDatos = (function (prev) {
  return function () {
    var d = document.createElement('div'); d.innerHTML = prev.apply(this, arguments);
    var c = d.querySelector('.cob10'), a = d.querySelector('.avisoDatos'); S.r21.cob = c ? c.outerHTML : '';
    return a ? a.outerHTML : '';
  };
})(avisoDatos);
pintarMetodo13 = (function (prev) {
  return function () {
    prev.apply(this, arguments);
    var m = document.getElementById('m13'); if (m && S.r21.cob) m.insertAdjacentHTML('afterbegin', '<h3>Qué cubre este radar y qué no</h3>' + S.r21.cob);
  };
})(pintarMetodo13);
