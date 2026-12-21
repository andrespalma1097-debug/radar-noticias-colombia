/* ====================== v19 · Resumen como tablero de control ======================
   Filtros a la izquierda (los de siempre) y, a la derecha, un tablero al estilo Power BI:
   tarjetas de cifras con su tendencia, tendencia diaria con pronóstico, noticias por foco,
   síntesis de los 8 focos, mapa y lugares, matriz de hechos con la cifra oficial y Ofertas SECOP.
   Todo responde a los filtros. Sin bordes de color ni textos recortados.
*/
S.r18g = '';
barra18 = function () { return ''; };      // la barra de chips sobra: mandan los filtros de la izquierda
NOAPLICA9.hoy = []; NOAPLICA9.noticias = [];

(function () {
  var css = '' +
    'body[data-v="hoy"] #barra,body[data-v="noticias"] #barra{display:block}' +
    '.bi19{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}' +
    '.bi19 .pz19{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:14px 16px;min-width:0}' +
    '.bi19 .pz19>h3{margin:0;font:700 14px/1.3 var(--sans);color:var(--ink)}.bi19 .pz19>.sb19{margin:2px 0 12px;font-size:12px;color:var(--dim);line-height:1.4}' +
    '.bi19 .c2x{grid-column:span 2}.bi19 .c3x{grid-column:span 3}.bi19 .c4x{grid-column:span 4}.bi19 .c5x{grid-column:span 5}.bi19 .c7x{grid-column:span 7}.bi19 .c8x{grid-column:span 8}.bi19 .c12x{grid-column:span 12}' +
    '.k19 .et19{font:600 12px var(--sans);color:var(--dim)}.k19 .vv19{font:800 28px/1.1 var(--sans);color:var(--ink);margin:6px 0 2px;font-variant-numeric:tabular-nums}' +
    '.k19 .dd19{font-size:12px;color:var(--dim)}.k19 svg{display:block;width:100%;height:34px;margin-top:8px}' +
    '.up19{color:#F87171;font-weight:700}.dn19{color:#34D399;font-weight:700}.nu19{color:var(--ink);font-weight:700}.eq19{color:var(--dim)}' +
    '.cab19{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 16px;margin:0 0 12px}.cab19 h2{margin:0;font:800 22px/1.25 var(--sans);color:var(--ink)}.cab19 p{margin:0;font-size:12.5px;color:var(--dim)}' +
    '.br19{display:grid;gap:8px}.br19 button{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:3px 10px;align-items:center;background:none;border:0;padding:3px 4px;margin:0 -4px;border-radius:6px;cursor:pointer;text-align:left;color:var(--ink);font:500 13px var(--sans)}' +
    '.br19 button:hover{background:var(--panel2)}.br19 button.on{background:var(--panel2)}.br19 .nn19{font-weight:700;font-variant-numeric:tabular-nums}.br19 .pc19{font-size:12px;min-width:56px;text-align:right}' +
    '.br19 .bb19{grid-column:1/span 3;height:8px;border-radius:2px;background:var(--line2);overflow:hidden}.br19 .bb19 i{display:block;height:100%;border-radius:2px}' +
    '.tb19{width:100%;border-collapse:collapse;font-size:13px}.tb19 th{font:600 11.5px var(--sans);color:var(--mute);text-align:right;padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap;vertical-align:bottom}' +
    '.tb19 td{padding:9px 10px;border-bottom:1px solid var(--line2);text-align:right;color:var(--ink);font-variant-numeric:tabular-nums;vertical-align:middle}' +
    '.tb19 th.ll19,.tb19 td.ll19{text-align:left}.tb19 td.ww19{white-space:normal;min-width:260px;line-height:1.4}.tb19 td.ww19 a{color:var(--ink);text-decoration:none}.tb19 td.ww19 a:hover{text-decoration:underline}.tb19 td.ww19 small{display:block;color:var(--mute);font-size:11.5px;margin-top:2px}' +
    '.tb19 tr.cl19{cursor:pointer}.tb19 tr.cl19:hover td{background:var(--panel2)}.tb19 tr.grh19 td{font:700 11.5px var(--sans);color:var(--acc);text-align:left;padding-top:14px;border-bottom:1px solid var(--line)}' +
    '.tb19 .dot19{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:8px;vertical-align:-1px}.tb19 svg{width:110px;height:26px;display:block;margin-left:auto}' +
    '.tb19 .ton19{display:flex;height:8px;width:90px;margin-left:auto;border-radius:2px;overflow:hidden;background:var(--line2)}.tb19 .ton19 i{display:block;height:100%}' +
    '.tb19 td.na19{color:var(--mute)}.tw19{overflow-x:auto}' +
    '.sc19 .kk19{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:12px}.sc19 .kk19 div{background:var(--panel2);border-radius:6px;padding:10px 12px}.sc19 .kk19 b{display:block;font:800 22px var(--sans);color:var(--ink)}.sc19 .kk19 span{font-size:12px;color:var(--dim)}' +
    '.sc19 ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}.sc19 li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;font-size:13px;color:var(--ink);line-height:1.4}.sc19 li small{display:block;color:var(--mute);font-size:11.5px}.sc19 li b{white-space:nowrap}' +
    '.sc19 a{color:var(--acc);text-decoration:none;font-weight:600}.bt19{margin-top:12px;font:600 13px var(--sans);background:var(--acc);border:0;color:#04121A;border-radius:6px;padding:9px 14px;cursor:pointer}' +
    '.nt19{font-size:11.5px;color:var(--mute);margin:10px 0 0;line-height:1.5}' +
    /* Noticias */
    '.gr19{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.gr19 .v7c{grid-column:auto!important;grid-row:auto!important}.gr19 .v7im{aspect-ratio:16/10;height:auto!important;min-height:0!important;flex:none!important}' +
    '.se19{margin:0 0 24px}.se19>h3{display:flex;align-items:center;gap:10px;margin:0 0 10px;font:800 17px var(--sans);color:var(--ink)}.se19>h3 i{width:12px;height:12px;border-radius:2px;background:var(--c)}.se19>h3 small{font:500 12.5px var(--sans);color:var(--dim)}' +
    '.se19>h3 button{margin-left:auto;font:600 12.5px var(--sans);background:none;border:0;color:var(--acc);cursor:pointer}.ms19{display:block;margin:10px auto 0;font:600 13px var(--sans);border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:6px;padding:8px 16px;cursor:pointer}' +
    '@media (max-width:900px){.bi19 .c2x{grid-column:span 4}}' +
    '@media (max-width:1200px){.bi19 .c3x,.bi19 .c4x,.bi19 .c5x{grid-column:span 6}.bi19 .c7x,.bi19 .c8x{grid-column:span 12}.gr19{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
    '@media (max-width:520px){.top .btn.bmet13{width:auto;min-width:0;flex:0 0 auto;padding:7px 8px;font-size:12px}}' +
    '@media (max-width:700px){.bi19 .c2x{grid-column:span 6}.bi19 .c3x,.bi19 .c4x,.bi19 .c5x{grid-column:span 12}.gr19{grid-template-columns:1fr}.k19 .vv19{font-size:22px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* ---------------- ayudas ---------------- */
function d19(a, b, malo) {
  if (a == null || b == null || !isFinite(a) || !isFinite(b)) return '<span class="eq19">—</span>';
  if (!b) return a ? '<span class="' + (malo ? 'up19' : 'nu19') + '">nuevo</span>' : '<span class="eq19">igual</span>';
  var r = Math.round((a - b) / b * 100);
  if (!r) return '<span class="eq19">igual</span>';
  return '<span class="' + (malo ? (r > 0 ? 'up19' : 'dn19') : 'nu19') + '">' + (r > 0 ? '▲ +' : '▼ −') + fN(Math.abs(r)) + ' %</span>';
}
function spark19(v, col) {
  v = (v || []).filter(function (x) { return x != null && isFinite(x); });
  if (v.length < 2) return '';
  var W = 200, Hh = 34, mx = Math.max.apply(null, v.concat([1])), mn = Math.min.apply(null, v);
  var x = function (i) { return (i / (v.length - 1) * (W - 4) + 2).toFixed(1); }, y = function (z) { return (Hh - 3 - (z - mn) / Math.max(1, mx - mn) * (Hh - 6)).toFixed(1); };
  var p = v.map(function (z, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(z); }).join(' ');
  return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + p + ' L' + x(v.length - 1) + ' ' + Hh + ' L2 ' + Hh + ' Z" fill="' + col + '" opacity=".12"/><path d="' + p + '" fill="none" stroke="' + col + '" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>';
}
function todos19() { return S.f.cats.length === CATS.length; }
function grupoSel19() { if (todos19()) return null; var gs = Object.keys(GRUPOS).filter(function (g) { return GRUPOS[g].some(function (c) { return S.f.cats.indexOf(c) >= 0; }); }); return gs.length === 1 ? gs[0] : null; }
/* Serie diaria del histórico según los filtros: temas elegidos, o departamento. */
function serie19() {
  var p = P(); if (!p || !p.fechas) return null;
  var L = p.fechas.length, v = new Array(L).fill(0), fut = null, ok = false;
  var sumar = function (s) { if (!s || !s.v) return; ok = true; for (var i = 0; i < L; i++) v[i] += s.v[i] || 0; };
  var sumarP = function (pr) { if (!pr || !pr.futuro) return; if (!fut) fut = pr.futuro.map(function (f) { return [f[0], 0, 0]; }); pr.futuro.forEach(function (f, i) { if (fut[i]) { fut[i][1] += f[1]; var w = (f[3] - f[2]) / 2; fut[i][2] += w * w; } }); };
  if (S.f.mun) return null;
  if (S.f.dep) { sumar(serieDe('depto', S.f.dep)); sumarP(pronDe('depto', S.f.dep)); }
  else if (todos19()) { Object.keys(GRUPOS).forEach(function (g) { sumar(serieDe('grupo', g)); sumarP(pronDe('grupo', g)); }); }
  else { S.f.cats.forEach(function (c) { sumar(serieDe('tema', c)); sumarP(pronDe('tema', c)); }); }
  if (!ok) return null;
  return { v: v, f: p.fechas, fut: (fut || []).map(function (f) { var w = Math.sqrt(f[2]); return [f[0], f[1], Math.max(0, f[1] - w), f[1] + w]; }) };
}
function lugar19() { return S.f.mun ? S.f.mun : S.f.dep ? nomDep(S.f.dep) : 'Colombia'; }
function focoTxt19() { var g = grupoSel19(); return todos19() ? 'todos los focos' : g ? (GRUPOS[g].length === S.f.cats.length ? g : S.f.cats.join(', ')) : S.f.cats.length + ' temas'; }

/* ---------------- tarjetas ---------------- */
function kpis19(X) {
  var cur = X.cur, prv = X.prv, s = serie19(), sp = s ? s.v.slice(-30) : null;
  var hc = historias(cur).length, hp = historias(prv).length;
  var g = cur.filter(function (r) { return r.crit >= 4; }).length, gp = prv.filter(function (r) { return r.crit >= 4; }).length;
  var pos = cur.filter(function (r) { return r.sent > 0; }).length, neg = cur.filter(function (r) { return r.sent < 0; }).length;
  var ton = cur.length ? Math.round((pos - neg) / cur.length * 100) : 0;
  var tonp = prv.length ? Math.round((prv.filter(function (r) { return r.sent > 0; }).length - prv.filter(function (r) { return r.sent < 0; }).length) / prv.length * 100) : 0;
  var cf = conteoFilas18(), hoy = dia18(now()), ay = sumaDias18(hoy, -1), tip = SEG18.reduce(function (a, d) { return a.concat(d.tipos); }, []).filter(function (x, i, a) { return a.indexOf(x) === i; });
  var hh = (S.H && S.H.listo) ? hechosEntre18(cf, tip, hoy, hoy) : null, ha = (S.H && S.H.listo) ? hechosEntre18(cf, tip, ay, ay) : null;
  var hs = []; if (S.H && S.H.listo) for (var i = 13; i >= 0; i--) { var d = sumaDias18(hoy, -i); hs.push(hechosEntre18(cf, tip, d, d)); }
  var sc = (typeof SC15 !== 'undefined' && SC15.estado === 'listo') ? SC15.filas.filter(function (f) { return f.cie > now(); }) : null;
  var per = periodoTxt(S.f.h);
  var t = function (et, v, d, sv) { return '<div class="pz19 c2x k19"><div class="et19">' + et + '</div><div class="vv19">' + v + '</div><div class="dd19">' + d + '</div>' + (sv || '') + '</div>'; };
  return t('Noticias', fN(cur.length), d19(cur.length, prv.length) + ' vs periodo anterior', sp ? spark19(sp, 'var(--acc)') : '') +
    t('Historias distintas', fN(hc), d19(hc, hp) + ' · ' + fN(Object.keys(cnt(cur, function (r) { return r.src; })).length) + ' medios', '') +
    t('Noticias graves', fN(g), (cur.length ? fN(Math.round(g / cur.length * 100)) + ' % del total · ' : '') + d19(g, gp, true), '') +
    t('Tono neto', (ton > 0 ? '+' : ton < 0 ? '−' : '') + fN(Math.abs(ton)), (ton < 0 ? 'más desfavorables' : ton > 0 ? 'más favorables' : 'equilibrado') + ' · antes ' + (tonp > 0 ? '+' : tonp < 0 ? '−' : '') + fN(Math.abs(tonp)), '') +
    t('Hechos de seguridad hoy', hh == null ? '…' : fN(hh), hh == null ? 'cargando' : fN(ha) + ' ayer · ' + d19(hh, ha, true), hs.length ? spark19(hs, '#F87171') : '') +
    t('Ofertas SECOP abiertas', sc ? fN(sc.length) : '…', sc ? fN(sc.filter(function (f) { return f.cie - now() <= 7 * 864e5; }).length) + ' cierran en 7 días' : 'consultando SECOP II', '');
}

/* ---------------- tendencia ---------------- */
function tendencia19() {
  var s = serie19();
  if (!s) return '<p class="nt19">' + (S.f.mun ? 'Con un municipio elegido no hay histórico diario; quita el municipio para ver la tendencia.' : 'La tendencia aparece cuando termina de cargar el histórico diario.') + '</p>';
  var n = Math.min(90, s.v.length), real = s.v.slice(-n), fe = s.f.slice(-n), fut = s.fut, col = 'var(--acc)';
  var prom = real.map(function (v, i) { var a = real.slice(Math.max(0, i - 6), i + 1); return suma(a) / a.length; });
  var mx = Math.max.apply(null, real.concat(fut.map(function (f) { return f[3]; })).concat([1])) * 1.08;
  var W = 760, Hh = 260, L = 44, R = 10, T0 = 10, B = 26, N = real.length + fut.length, dx = (W - L - R) / Math.max(1, N - 1);
  var x = function (i) { return (L + i * dx).toFixed(1); }, y = function (v) { return (T0 + (Hh - T0 - B) * (1 - v / mx)).toFixed(1); };
  var grid = [0, .25, .5, .75, 1].map(function (k) { var v = mx * k / 1.08; return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--line2)"/><text x="' + (L - 6) + '" y="' + y(v) + '" text-anchor="end" dominant-baseline="middle" font-size="10" fill="var(--mute)">' + fN(Math.round(v)) + '</text>'; }).join('');
  var barras = real.map(function (v, i) { var bw = Math.max(1, dx * .7); return '<rect x="' + (L + i * dx - bw / 2).toFixed(1) + '" y="' + y(v) + '" width="' + bw.toFixed(1) + '" height="' + (Hh - B - y(v)).toFixed(1) + '" fill="' + col + '" opacity=".28"><title>' + fechaCorta18(fe[i]) + ': ' + fN(v) + ' noticias</title></rect>'; }).join('');
  var lp = prom.map(function (v, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(v); }).join(' '), i0 = real.length - 1, band = '', lf = '';
  if (fut.length) {
    var up = fut.map(function (f, i) { return x(i0 + 1 + i) + ' ' + y(f[3]); }), lo = fut.map(function (f, i) { return x(i0 + 1 + i) + ' ' + y(f[2]); }).reverse();
    band = '<path d="M' + x(i0) + ' ' + y(prom[i0]) + ' L' + up.join(' L') + ' L' + lo.join(' L') + ' Z" fill="#F59E0B" opacity=".16"/>';
    lf = '<path d="M' + x(i0) + ' ' + y(prom[i0]) + ' ' + fut.map(function (f, i) { return 'L' + x(i0 + 1 + i) + ' ' + y(f[1]); }).join(' ') + '" fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-dasharray="6 4"/>';
  }
  var marcas = [0, Math.floor(n / 3), Math.floor(2 * n / 3), n - 1].map(function (i) { return '<text x="' + x(i) + '" y="' + (Hh - 8) + '" text-anchor="middle" font-size="10" fill="var(--mute)">' + fechaCorta18(fe[i]) + '</text>'; }).join('') +
    (fut.length ? '<text x="' + x(N - 1) + '" y="' + (Hh - 8) + '" text-anchor="end" font-size="10" fill="#F59E0B">' + fechaCorta18(fut[fut.length - 1][0]) + '</text>' : '');
  var u7 = suma(real.slice(-7)), p7 = suma(real.slice(-14, -7)), f7 = fut.length ? fut.reduce(function (a, f) { return a + f[1]; }, 0) : null;
  var sb = 'Últimos 7 días: ' + fN(u7) + ' noticias, ' + d19(u7, p7) + ' frente a los 7 anteriores' + (f7 != null ? '. Próximos 7 días: se esperan ' + fN(Math.round(f7)) + ', ' + d19(f7, u7) + '.' : '.');
  return '<p class="sb19">' + sb + '</p><svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Noticias por día y pronóstico" style="width:100%;height:auto">' + grid + barras + band +
    '<path d="' + lp + '" fill="none" stroke="' + col + '" stroke-width="2.4"/>' + lf + marcas + '</svg>' +
    '<div class="nt19">Barras: noticias por día · línea: promedio de 7 días · naranja: pronóstico con su rango. Histórico cerrado al ' + fechaCorta18(fe[n - 1]) + '.</div>';
}

/* ---------------- noticias por foco (barras) ---------------- */
function porFoco19(X) {
  var g = grupoSel19();
  var clave = g ? function (r) { return r.cat; } : function (r) { return GRUPO_DE[r.cat]; };
  var c = cnt(X.cur, clave), p = cnt(X.prv, clave), ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }), mx = ks.length ? c[ks[0]] : 1;
  if (!ks.length) return '<p class="nt19">Sin noticias con estos filtros.</p>';
  return '<div class="br19">' + ks.map(function (k) {
    var col = g ? COL[k] : COLG[k], attr = g ? 'data-c19="' + esc(k) + '"' : 'data-g19="' + esc(k) + '"';
    return '<button type="button" ' + attr + ' title="Filtrar por ' + esc(k) + '"><span>' + esc(k) + '</span><span class="nn19">' + fN(c[k]) + '</span><span class="pc19">' + d19(c[k], p[k] || 0) + '</span><span class="bb19"><i style="width:' + Math.max(2, Math.round(c[k] / mx * 100)) + '%;background:' + col + '"></i></span></button>';
  }).join('') + '</div>' + (g ? '<button type="button" class="bt19" data-g19="">Ver todos los focos</button>' : '');
}

/* ---------------- síntesis por foco ---------------- */
function sintesis19(X) {
  var g = grupoSel19(), filas = g ? GRUPOS[g].map(function (c) { return { k: c, de: function (r) { return r.cat === c; }, col: COL[c], s: serieDe('tema', c), attr: 'data-c19="' + esc(c) + '"' }; })
    : Object.keys(GRUPOS).map(function (k) { return { k: k, de: function (r) { return GRUPO_DE[r.cat] === k; }, col: COLG[k], s: serieDe('grupo', k), attr: 'data-g19="' + esc(k) + '"' }; });
  filas.forEach(function (f) { f.n = X.cur.filter(f.de).length; }); filas.sort(function (a, b) { return b.n - a.n; });
  var cuerpo = filas.map(function (f) {
    var rs = X.cur.filter(f.de), ps = X.prv.filter(f.de);
    if (!rs.length && !ps.length) return '';
    var gr = rs.filter(function (r) { return r.crit >= 4; }).length, pos = rs.filter(function (r) { return r.sent > 0; }).length, neg = rs.filter(function (r) { return r.sent < 0; }).length;
    var h = historias(rs).sort(function (a, b) { return b.medios - a.medios || b.crit - a.crit; })[0];
    var top = '—';
    if (h) { var u = /^https?:\/\//.test(h.r.url || '') ? h.r.url : ''; top = (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(h.r.t) + '</a>' : esc(h.r.t)) + '<small>' + esc(h.r.src) + (h.medios > 1 ? ' y ' + fN(h.medios - 1) + ' medios más' : '') + (h.r.ciu && h.r.ciu !== 'Sin ciudad' ? ' · ' + esc(h.r.ciu) : '') + '</small>'; }
    var sp = !S.f.dep && !S.f.mun && f.s ? spark19(f.s.v.slice(-30), f.col) : '<span class="na19">—</span>';
    var n = rs.length || 1;
    return '<tr class="cl19" ' + f.attr + ' tabindex="0"><td class="ll19"><span class="dot19" style="background:' + f.col + '"></span>' + esc(f.k) + '</td><td><b>' + fN(rs.length) + '</b></td><td>' + d19(rs.length, ps.length) + '</td><td>' + sp + '</td><td>' + fN(gr) + '</td>' +
      '<td><span class="ton19" title="' + fN(pos) + ' favorables · ' + fN(neg) + ' desfavorables"><i style="width:' + (neg / n * 100).toFixed(1) + '%;background:#F87171"></i><i style="width:' + ((n - pos - neg) / n * 100).toFixed(1) + '%;background:#6B7280"></i><i style="width:' + (pos / n * 100).toFixed(1) + '%;background:#60A5FA"></i></span></td><td class="ll19 ww19">' + top + '</td></tr>';
  }).join('');
  return '<div class="tw19"><table class="tb19"><thead><tr><th class="ll19">' + (g ? 'Tema' : 'Foco') + '</th><th>Noticias</th><th>vs anterior</th><th>Últimos 30 días</th><th>Graves</th><th>Tono</th><th class="ll19">Lo más importante</th></tr></thead><tbody>' + cuerpo + '</tbody></table></div>' +
    '<p class="nt19">Toca una fila para filtrar todo el tablero por ese ' + (g ? 'tema' : 'foco') + '. Tono: rojo desfavorable, gris neutro, azul favorable.</p>';
}

/* ---------------- lugares ---------------- */
function lugares19(X) {
  var dm = S.f.dep, mm = S.f.mun; S.f.dep = null; S.f.mun = null;
  var pais; try { pais = ventana(S.f.h); } finally { S.f.dep = dm; S.f.mun = mm; }
  var regs = pais.filter(function (r) { return r.amb === 'Regional' && DEPTO[r.iso]; }), ag = datosDep9(regs);
  var ks = Object.keys(ag).sort(function (a, b) { return ag[b].n - ag[a].n; }).slice(0, 10), mx = ks.length ? ag[ks[0]].n : 1;
  var deps = ks.map(function (k) { return '<button type="button" data-d19="' + k + '" class="' + (S.f.dep === k ? 'on' : '') + '"><span>' + esc(nomDep(k)) + '</span><span class="nn19">' + fN(ag[k].n) + '</span><span class="pc19">' + fN(Math.round(ag[k].g / ag[k].n * 100)) + ' % graves</span><span class="bb19"><i style="width:' + Math.round(ag[k].n / mx * 100) + '%;background:var(--acc)"></i></span></button>'; }).join('');
  var mu = top(cnt(X.cur.filter(function (r) { return r.ciu && r.ciu !== 'Sin ciudad' && r.ciu !== 'Sin dato'; }), function (r) { return r.ciu + '|' + r.iso; }), 10), mm2 = mu.length ? mu[0][1] : 1;
  var mus = mu.map(function (x) { var p = x[0].split('|'); return '<button type="button" data-m19="' + esc(p[0]) + '" data-md19="' + esc(p[1]) + '" class="' + (S.f.mun === p[0] ? 'on' : '') + '"><span>' + esc(p[0]) + '</span><span class="nn19">' + fN(x[1]) + '</span><span class="pc19">' + esc(DEPTO[p[1]] ? nomDep(p[1]) : '') + '</span><span class="bb19"><i style="width:' + Math.round(x[1] / mm2 * 100) + '%;background:#A78BFA"></i></span></button>'; }).join('');
  return '<section class="pz19 c5x"><h3>Mapa de noticias</h3><p class="sb19">Noticias regionales por departamento · ' + esc(periodoTxt(S.f.h)) + '. Toca un departamento para filtrar.</p>' +
    reg('m19map', 0, 330, function (c, w, hh, T) { return dMapa9(c, w, hh, T, ag, aggCiu(regs), S.f.dep, 'n'); }) + '</section>' +
    '<section class="pz19 c4x"><h3>Departamentos</h3><p class="sb19">Los 10 con más noticias</p><div class="br19">' + (deps || '<p class="nt19">Sin datos.</p>') + '</div></section>' +
    '<section class="pz19 c3x"><h3>Municipios</h3><p class="sb19">' + esc(S.f.dep ? 'En ' + nomDep(S.f.dep) : 'En todo el país') + '</p><div class="br19">' + (mus || '<p class="nt19">Sin datos.</p>') + '</div></section>';
}

/* Tipos de seguridad que el radar ya cuenta y no tienen cifra oficial en la serie de la Policía. */
var SEG19 = SEG18.concat([
  { n: 'Capturas', tipos: ['captura'], of: null }, { n: 'Incautaciones', tipos: ['incautacion'], of: null },
  { n: 'Desapariciones', tipos: ['desaparicion'], of: null }, { n: 'Bandas desarticuladas', tipos: ['desarticulacion'], of: null },
  { n: 'Rescates y recuperaciones', tipos: ['rescate', 'recuperacion'], of: null }, { n: 'Medidas de orden público', tipos: ['medida_orden_publico'], of: null }
]);
var AMB19 = AMB18.concat([{ n: 'Racionamientos', tipos: ['racionamiento'] }, { n: 'Reforestación y rescate de especies', tipos: ['reforestacion', 'rescate_especies'] }]);

/* ---------------- indicadores de los 8 focos ---------------- */
function indicadores19(X) {
  var p = P(), L = p ? p.fechas.length : 0, g1 = grupoSel19();
  var win = function (s, n, off) { if (!s || !s.v || S.f.dep || S.f.mun) return null; var fin = L - off, ini = fin - n; if (ini < 0) return null; var a = 0; for (var i = ini; i < fin; i++) a += s.v[i] || 0; return a; };
  var cel = function (v) { return v == null ? '<td class="na19">—</td>' : '<td>' + fN(v) + '</td>'; };
  var cuerpo = (g1 ? [g1] : Object.keys(GRUPOS)).map(function (g) {
    var cabeza = '<tr class="grh19"><td colspan="10"><span class="dot19" style="background:' + COLG[g] + '"></span>' + esc(g) + '</td></tr>';
    return cabeza + GRUPOS[g].map(function (c) {
      var a = X.cur.filter(function (r) { return r.cat === c; }).length, b = X.prv.filter(function (r) { return r.cat === c; }).length, s = serieDe('tema', c);
      var w7 = win(s, 7, 0), w7p = win(s, 7, 7), w30 = win(s, 30, 0), w30p = win(s, 30, 30);
      return '<tr class="cl19" data-c19="' + esc(c) + '" tabindex="0"><td class="ll19"><span class="dot19" style="background:' + COL[c] + '"></span>' + esc(c) + '</td><td><b>' + fN(a) + '</b></td>' + cel(b) + '<td>' + d19(a, b) + '</td>' + cel(w7) + '<td>' + (w7 == null || w7p == null ? '<span class="eq19">—</span>' : d19(w7, w7p)) + '</td>' + cel(w30) + '<td>' + (w30 == null || w30p == null ? '<span class="eq19">—</span>' : d19(w30, w30p)) + '</td>' +
        '<td>' + (s && !S.f.dep && !S.f.mun ? spark19(s.v.slice(-30), COL[c]) : '<span class="na19">—</span>') + '</td></tr>';
    }).join('');
  }).join('');
  return '<div class="tw19"><table class="tb19"><thead><tr><th class="ll19">Tema</th><th>Ahora</th><th>Periodo anterior</th><th>Cambio</th><th>7 días</th><th>vs 7 anteriores</th><th>30 días</th><th>vs 30 anteriores</th><th>Últimos 30 días</th></tr></thead><tbody>' + cuerpo + '</tbody></table></div>' +
    '<p class="nt19">Ahora es ' + esc(periodoTxt(S.f.h)) + ' y se compara con el mismo tiempo inmediatamente anterior. 7 y 30 días salen del histórico diario' + (S.f.dep || S.f.mun ? '; con un lugar elegido el histórico por tema no existe, por eso esas columnas quedan vacías' : '') + '. Toca un tema para filtrar todo el tablero.</p>';
}

/* ---------------- matriz de hechos ---------------- */
function hechos19() {
  if (!S.H || !S.H.listo) return '<p class="nt19">Cargando los hechos…</p>';
  var cf = conteoFilas18(), hoy = dia18(now()), ay = sumaDias18(hoy, -1), cob = cf.reduce(function (m, f) { return f[0] < m ? f[0] : m; }, hoy);
  var win = function (tipos, n, off) { var d1 = sumaDias18(hoy, -off), d0 = sumaDias18(d1, -(n - 1)); return d0 < cob ? null : hechosEntre18(cf, tipos, d0, d1); };
  var fila = function (d, seg) {
    var h = hechosEntre18(cf, d.tipos, hoy, hoy), a = hechosEntre18(cf, d.tipos, ay, ay), w7 = win(d.tipos, 7, 0), w7p = win(d.tipos, 7, 7);
    var o = seg ? oficial18(d.of) : null;
    var c = function (v) { return v == null ? '<td class="na19">—</td>' : '<td>' + fN(v) + '</td>'; };
    return '<tr><td class="ll19">' + esc(d.n) + '</td><td><b>' + fN(h) + '</b></td>' + c(a) + '<td>' + d19(h, a, seg) + '</td>' + c(w7) + c(w7p) + '<td>' + (w7 == null || w7p == null ? '<span class="eq19">—</span>' : d19(w7, w7p, seg)) + '</td>' +
      (o ? '<td>' + fN(o.v) + '<small style="display:block;color:var(--mute);font-size:10.5px">' + esc(mesTxt18(o.mes)) + '</small></td><td>' + d19(o.v, o.ant, true) + '</td><td>' + d19(o.t3, o.t3a, true) + '</td><td>' + d19(o.v, o.yoy, true) + '</td>'
        : '<td class="na19">' + (seg && d.n === 'Robos' ? 'en integración' : '—') + '</td><td class="na19">—</td><td class="na19">—</td><td class="na19">—</td>') + '</tr>';
  };
  return '<div class="tw19"><table class="tb19"><thead><tr><th class="ll19">Hecho</th><th>Hoy</th><th>Ayer</th><th>Cambio</th><th>7 días</th><th>7 anteriores</th><th>Cambio</th><th>Policía, último mes</th><th>vs mes anterior</th><th>3 meses vs 3 anteriores</th><th>vs hace 1 año</th></tr></thead><tbody>' +
    '<tr class="grh19"><td colspan="11">Seguridad</td></tr>' + SEG19.map(function (d) { return fila(d, true); }).join('') +
    '<tr class="grh19"><td colspan="11">Ambiente</td></tr>' + AMB19.map(function (d) { return fila(d, false); }).join('') + '</tbody></table></div>' +
    '<p class="nt19">Un hecho es un caso real: diez medios que cuentan el mismo asesinato son un solo hecho. El radar los cuenta desde el ' + fechaCorta18(cob) + ' en ' + esc(lugar19()) + '. La Policía publica su cifra oficial por mes, con semanas de rezago' + (S.f.mun ? ', y aquí se muestra la del departamento' : '') + '. En robos la cifra oficial es la de hurto a personas. En robos y extorsiones no se usa el mes más reciente, porque sus denuncias siguen entrando. En hechos, subir es rojo y bajar es verde.</p>';
}

/* ---------------- SECOP ---------------- */
function secop19() {
  try { secopCargar(); } catch (e) { /* sin SECOP */ }
  if (typeof SC15 === 'undefined' || SC15.estado !== 'listo') return '<p class="nt19">' + (SC15 && SC15.estado === 'error' ? 'No pudimos consultar SECOP II ahora.' : 'Consultando SECOP II en vivo…') + '</p>';
  var t = now(), norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/d\.c\.?|distrito capital de/g, '').trim(); };
  var nd = S.f.dep ? norm(DEPTO[S.f.dep]) : '';
  var rs = SC15.filas.filter(function (f) { return f.cie > t && (!nd || norm(f.dep) === nd || norm(f.dep).indexOf(nd) === 0 || nd.indexOf(norm(f.dep)) === 0); });
  var sem = rs.filter(function (f) { return f.cie - t <= 7 * 864e5; }).length, vals = rs.map(function (f) { return f.val; }).filter(function (v) { return v > 0; });
  var mods = contar15(rs, 'mod').slice(0, 6), mx = mods.length ? mods[0][1] : 1;
  var prox = rs.slice().sort(function (a, b) { return a.cie - b.cie; }).slice(0, 5);
  return '<div class="sc19"><div class="kk19"><div><b>' + fN(rs.length) + '</b><span>abiertas' + (nd ? ' en ' + esc(nomDep(S.f.dep)) : ' en el país') + '</span></div><div><b>' + fN(sem) + '</b><span>cierran en 7 días</span></div><div><b>' + (vals.length ? plata15(mediana15(vals)) : '—') + '</b><span>valor base típico</span></div></div>' +
    '<div class="bi19" style="gap:16px"><div class="c5x" style="grid-column:span 5"><div class="br19">' + mods.map(function (m) { return '<button type="button" data-tab="secop"><span>' + esc(m[0]) + '</span><span class="nn19">' + fN(m[1]) + '</span><span class="pc19"></span><span class="bb19"><i style="width:' + Math.round(m[1] / mx * 100) + '%;background:#F59E0B"></i></span></button>'; }).join('') + '</div></div>' +
    '<div style="grid-column:span 7"><ul>' + prox.map(function (f) { return '<li><span>' + esc(f.obj) + '<small>' + esc(f.ent) + ' · ' + esc(f.mod) + ' · ' + esc(faltan15(f.cie)) + '</small></span><span><b>' + plata15(f.val) + '</b>' + (f.url ? '<small><a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">Ver en SECOP</a></small>' : '') + '</span></li>'; }).join('') + '</ul></div></div>' +
    '<button type="button" class="bt19" data-tab="secop">Ver todas las ofertas y filtrar por empresa</button></div>';
}

/* ---------------- página 1 ---------------- */
VISTAS.hoy = function (X) {
  cargarPred(); cargarHechos();
  return '<div class="cab19"><h2>' + esc(lugar19()) + ' · ' + esc(focoTxt19()) + '</h2><p>' + esc(cap(periodoTxt(S.f.h))) + ' frente al periodo anterior · los filtros de la izquierda mandan sobre todo el tablero</p></div>' +
    '<div class="bi19">' + kpis19(X) +
    '<section class="pz19 c8x"><h3>Tendencia diaria y pronóstico</h3>' + tendencia19() + '</section>' +
    '<section class="pz19 c4x"><h3>Noticias por ' + (grupoSel19() ? 'tema' : 'foco') + '</h3><p class="sb19">' + esc(cap(periodoTxt(S.f.h))) + ' y cambio frente al periodo anterior. Toca una barra para filtrar.</p>' + porFoco19(X) + '</section>' +
    '<section class="pz19 c12x"><h3>Síntesis por ' + (grupoSel19() ? 'tema' : 'foco') + '</h3><p class="sb19">Cuánto se habla de cada uno, cómo va y cuál es la noticia que más medios cubren.</p>' + sintesis19(X) + '</section>' +
    lugares19(X) +
    '<section class="pz19 c12x"><h3>Indicadores de los 8 focos</h3><p class="sb19">Cada tema de cada foco con su cantidad de noticias y cómo cambia frente al periodo anterior, la semana y el mes.</p>' + indicadores19(X) + '</section>' +
    '<section class="pz19 c12x"><h3>Hechos contados uno a uno: seguridad y ambiente</h3><p class="sb19">Casos reales, no noticias: asesinatos, secuestros, robos, capturas, sismos y demás, comparados con ayer, la semana y la cifra oficial de la Policía. Por ahora el radar solo sabe contar casos en estos dos focos; en los demás la medida es la cantidad de noticias por tema.</p>' + hechos19() + '</section>' +
    '<section class="pz19 c12x"><h3>Ofertas SECOP</h3><p class="sb19">Contratación pública abierta hoy, en vivo desde SECOP II' + (S.f.dep ? ', filtrada por el departamento elegido' : '') + '.</p>' + secop19() + '</section>' +
    '</div>';
};
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;

/* ---------------- página 3: Noticias ---------------- */
S.n19N = {};
VISTAS.noticias = function (X) {
  var cur = X && X.cur ? X.cur : ventana(S.f.h), hs = historias(cur);
  hs.forEach(function (h) { h.foto = !!fotoDe(h); h.tu = Math.max.apply(null, h.rs.map(function (r) { return r.ts; })); });
  var peso = function (h) { return (h.foto ? 1000 : 0) + h.medios * 3 + h.crit * 2; };
  var cab = '<div class="cab19"><h2>' + esc(lugar19()) + ' · ' + esc(focoTxt19()) + ': ' + fN(hs.length) + ' historias</h2><p>' + fN(cur.length) + ' notas de ' + fN(Object.keys(cnt(cur, function (r) { return r.src; })).length) + ' medios en ' + esc(periodoTxt(S.f.h)) + ' · los filtros de la izquierda mandan</p></div>';
  if (!hs.length) return cab + '<div class="pz19" style="background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:16px">No hay noticias con estos filtros. Quita un filtro o amplía el periodo.</div>';
  var prin = hs.slice().sort(function (a, b) { return peso(b) - peso(a) || b.tu - a.tu; }).slice(0, 4), us = {};
  prin.forEach(function (h) { us[h.r.id || h.r.t] = 1; });
  var resto = hs.filter(function (h) { return !us[h.r.id || h.r.t]; });
  var g1 = grupoSel19();
  var gs = (g1 ? [g1] : Object.keys(GRUPOS)).map(function (g) { return { g: g, l: resto.filter(function (h) { return GRUPO_DE[h.r.cat] === g; }).sort(function (a, b) { return peso(b) - peso(a) || b.tu - a.tu; }) }; })
    .filter(function (x) { return x.l.length; }).sort(function (a, b) { return b.l.length - a.l.length; });
  var sec = gs.map(function (x) {
    var paso = g1 ? 24 : 8, n = S.n19N[x.g] || paso;
    return '<section class="se19" style="--c:' + COLG[x.g] + '"><h3><i></i>' + esc(x.g) + '<small>' + fN(x.l.length) + (x.l.length === 1 ? ' historia' : ' historias') + '</small>' + (!g1 ? '<button type="button" data-g19="' + esc(x.g) + '">Ver solo ' + esc(x.g) + ' →</button>' : '') + '</h3>' +
      '<div class="gr19">' + x.l.slice(0, n).map(function (h) { return tarjetaFoto(h, ''); }).join('') + '</div>' +
      (x.l.length > n ? '<button type="button" class="ms19" data-mas19="' + esc(x.g) + '">Ver ' + fN(Math.min(paso, x.l.length - n)) + ' más de ' + fN(x.l.length - n) + '</button>' : '') + '</section>';
  }).join('');
  return cab + '<section class="se19" style="--c:var(--acc)"><h3><i></i>Lo principal<small>las historias que más medios cubren</small></h3><div class="gr19">' + prin.map(function (h) { return tarjetaFoto(h, ''); }).join('') + '</div></section>' + sec;
};

/* ---------------- eventos ---------------- */
document.addEventListener('click', function (e) {
  var t = e.target; if (!t || !t.closest) return;
  var b;
  if ((b = t.closest('[data-g19]'))) { e.preventDefault(); e.stopPropagation(); var g = b.getAttribute('data-g19'); S.f.cats = !g || grupoSel19() === g ? CATS.slice() : GRUPOS[g].slice(); S.n19N = {}; pintar(); window.scrollTo(0, 0); return; }
  if ((b = t.closest('[data-c19]'))) { e.preventDefault(); e.stopPropagation(); var c = b.getAttribute('data-c19'); S.f.cats = S.f.cats.length === 1 && S.f.cats[0] === c ? GRUPOS[GRUPO_DE[c]].slice() : [c]; pintar(); window.scrollTo(0, 0); return; }
  if ((b = t.closest('[data-d19]'))) { e.preventDefault(); e.stopPropagation(); var d = b.getAttribute('data-d19'); S.f.dep = S.f.dep === d ? null : d; S.f.mun = null; pintar(); return; }
  if ((b = t.closest('[data-m19]'))) { e.preventDefault(); e.stopPropagation(); var m = b.getAttribute('data-m19'); if (S.f.mun === m) S.f.mun = null; else { S.f.mun = m; S.f.dep = b.getAttribute('data-md19') || S.f.dep; } pintar(); return; }
  if ((b = t.closest('[data-mas19]'))) { e.preventDefault(); var k = b.getAttribute('data-mas19'), paso = grupoSel19() ? 24 : 8; S.n19N[k] = (S.n19N[k] || paso) + paso; var y = window.scrollY; pintar(); window.scrollTo(0, y); return; }
}, true);
document.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; var r = e.target && e.target.closest && e.target.closest('.tb19 tr.cl19'); if (r) { e.preventDefault(); r.click(); } });

/* ---------------- boletín: colores que html2canvas no sabe leer ----------------
   Algunos estilos usan color-mix y el navegador los entrega como color(srgb …). Antes de dibujar cada hoja
   se cambian esos valores por rgba en la propia hoja, así la descarga PDF y PNG vuelve a funcionar. */
function rgba19(v) {
  return String(v).replace(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/g, function (m, r, g, b, a) {
    var al = a == null ? 1 : /%$/.test(a) ? parseFloat(a) / 100 : parseFloat(a);
    return 'rgba(' + Math.round(r * 255) + ',' + Math.round(g * 255) + ',' + Math.round(b * 255) + ',' + al + ')';
  });
}
function limpiarColores19(raiz) {
  var props = ['color', 'background-color', 'border-top-color', 'border-bottom-color', 'border-left-color', 'border-right-color', 'outline-color', 'box-shadow', 'background-image', 'text-decoration-color', 'fill', 'stroke', 'text-shadow'];
  [raiz].concat([].slice.call(raiz.querySelectorAll('*'))).forEach(function (e) {
    var s = getComputedStyle(e);
    props.forEach(function (k) { var v = s.getPropertyValue(k); if (v && v.indexOf('color(') >= 0) e.style.setProperty(k, rgba19(v), 'important'); });
  });
}
(function () {
  var real = window.html2canvas;
  try {
    Object.defineProperty(window, 'html2canvas', {
      configurable: true,
      get: function () { return real; },
      set: function (f) { real = typeof f === 'function' ? function (el, o) { try { limpiarColores19(el); } catch (e) { /* se dibuja igual */ } return f(el, o); } : f; }
    });
    if (real) window.html2canvas = real;
  } catch (e) { /* sin ajuste */ }
})();
