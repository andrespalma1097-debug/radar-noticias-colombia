/* ====================== v20 · Cinco vistas ======================
   Gráficos: solo tarjetas, gráficas y mapa.
   Resúmenes: se elige un foco y sale su mini informe en texto, sin alargar la página.
   Ofertas SECOP: la de siempre (v15). Resumen SECOP: se elige un sector y sale su mini informe.
   Noticias: las noticias en crudo, por foco, con todos los medios que cuentan cada una.
   Regla de conteo: si tres medios cuentan lo mismo es una noticia en 3 medios, no tres noticias.
   Los textos se arman solo con conteos y titulares: no llevan opinión ni adjetivos propios.
*/
S.r20g = ''; S.r20s = ''; S.n20 = {};
TABS = [['hoy', 'Gráficos'], ['resumen', 'Resúmenes'], ['secop', 'Ofertas SECOP'], ['secopres', 'Resumen SECOP'], ['noticias', 'Noticias']].concat(ADMIN ? [['accesos', 'Accesos']] : []);
VISTA_NOM.hoy = 'Gráficos'; VISTA_NOM.resumen = 'Resúmenes'; VISTA_NOM.secopres = 'Resumen SECOP';
ICO.hoy = '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>';
ICO.resumen = '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h3"/>';
ICO.secopres = '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 3h6v3H9zM8 11h8M8 15h5"/>';
NOAPLICA9.resumen = []; NOAPLICA9.secopres = [];
DESPUES.push(function () {
  var n = { hoy: 'Gráficos', resumen: 'Resúmenes', secop: 'SECOP', secopres: 'Res. SECOP', noticias: 'Noticias' };
  Object.keys(n).forEach(function (k) { var b = document.querySelector('#bnav [data-tab="' + k + '"] span'); if (b) b.textContent = n[k]; });
});

(function () {
  var css = '' +
    'body[data-v="resumen"] #barra{display:block}body[data-v="secopres"] #barra{display:none}' +
    '.ch20{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}' +
    '.ch20 button{font:600 13px var(--sans);display:inline-flex;align-items:center;gap:7px;background:var(--panel);border:1px solid var(--line);color:var(--ink);border-radius:8px;padding:9px 12px;cursor:pointer}' +
    '.ch20 button i{width:9px;height:9px;border-radius:2px}.ch20 button small{color:var(--dim);font:500 12px var(--sans)}' +
    '.ch20 button.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset;background:var(--panel2)}.ch20 button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '.in20{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:22px 26px}' +
    '.in20>h3{margin:0 0 4px;font:800 21px/1.3 var(--sans);color:var(--ink)}.in20>.fe20{margin:0 0 14px;font-size:12.5px;color:var(--dim)}' +
    '.in20 p.tx20{margin:0 0 12px;font:400 15px/1.65 var(--sans);color:var(--ink);max-width:82ch}' +
    '.co20{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:8px 36px}' +
    '.in20 h4{margin:14px 0 8px;font:700 14px var(--sans);color:var(--ink)}' +
    '.li20{list-style:none;margin:0;padding:0}.li20>li{padding:11px 0;border-top:1px solid var(--line2);font:500 14.5px/1.45 var(--sans);color:var(--ink)}.li20>li:first-child{border-top:0;padding-top:2px}' +
    '.li20 a{color:var(--ink);text-decoration:none}.li20 a:hover{text-decoration:underline}.li20 .me20{font:400 12.5px/1.5 var(--sans);color:var(--dim);margin-top:3px}.li20 .me20 a{color:var(--acc)}' +
    '.da20{margin:0;padding:0;list-style:none}.da20 li{display:flex;justify-content:space-between;gap:14px;padding:7px 0;border-top:1px solid var(--line2);font-size:13.5px;color:var(--ink)}.da20 li:first-child{border-top:0}.da20 b{font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.md20{display:inline-block;font:700 11.5px var(--sans);color:var(--ink);background:var(--panel2);border:1px solid var(--line);border-radius:5px;padding:2px 7px;white-space:nowrap}' +
    '.in20 details{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}.in20 details>summary{cursor:pointer;font:600 13.5px var(--sans);color:var(--acc)}' +
    '.mm20{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 22px}.mm20 .t20{display:flex;justify-content:space-between;gap:8px;font:600 12.5px var(--sans);color:var(--ink)}.mm20 .t20 span{color:var(--dim);font-weight:500}.mm20 svg{display:block;width:100%;height:58px;margin-top:6px}' +
    '.mm20 .e20{display:flex;justify-content:space-between;font-size:11px;color:var(--mute);margin-top:3px}' +
    '.br20{display:grid;gap:9px}.br20 div.f20{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;font:500 13px var(--sans);color:var(--ink)}.br20 .f20 b{font-variant-numeric:tabular-nums}.br20 .g20{grid-column:1/span 2;height:8px;border-radius:2px;background:var(--line2)}.br20 .g20 i{display:block;height:100%;border-radius:2px 4px 4px 2px}' +
    '.cr20{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px}.cr20>li{display:grid;grid-template-columns:minmax(0,1fr) 96px;gap:12px;padding:13px 0;border-bottom:1px solid var(--line2);align-content:start}.cr20>li.sf20{grid-template-columns:minmax(0,1fr)}' +
    '.cr20 .ti20{font:600 14.5px/1.42 var(--sans);color:var(--ink);text-decoration:none}.cr20 a.ti20:hover{text-decoration:underline}.cr20 .me20{font-size:12.5px;line-height:1.5;color:var(--dim);margin-top:4px}' +
    '.cr20 img{width:96px;height:68px;object-fit:cover;border-radius:6px;display:block}' +
    '.cr20 details{margin-top:5px;font-size:12.5px}.cr20 summary{cursor:pointer;color:var(--acc);font-weight:600}.cr20 details ul{margin:6px 0 0;padding-left:16px;color:var(--dim);line-height:1.5}.cr20 details a{color:var(--ink)}' +
    '.bn20{font:600 13px var(--sans);background:var(--acc);border:0;color:#1D2B3A;border-radius:6px;padding:10px 14px;cursor:pointer;margin-top:12px}' +
    '@media (max-width:900px){.co20{grid-template-columns:1fr}.cr20{grid-template-columns:1fr}.mm20{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media (max-width:560px){.in20{padding:16px}.ch20 button{padding:8px 10px;font-size:12.5px}.mm20{grid-template-columns:1fr}#bnav button span{font-size:10px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* ---------------- ayudas ---------------- */
function pl20(n, uno, varios) { return fN(n) + ' ' + (n === 1 ? uno : varios); }
function lista20(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; }
function url20(r) { return /^https?:\/\//i.test(r.url || '') ? r.url : ''; }
function medios20(n) { return '<span class="md20">' + (n === 1 ? '1 medio' : fN(n) + ' medios') + '</span>'; }
function lugarDe20(r) { return r.ciu && r.ciu !== 'Sin ciudad' && r.ciu !== 'Sin dato' ? r.ciu : (DEPTO[r.iso] ? nomDep(r.iso) : ''); }
function cambio20(a, b) {
  if (!b) return a ? 'sin datos del periodo anterior para comparar' : 'igual que en el periodo anterior';
  var r = Math.round((a - b) / b * 100);
  return !r ? 'lo mismo que en el periodo anterior' : fN(Math.abs(r)) + ' % ' + (r > 0 ? 'más' : 'menos') + ' que en el periodo anterior';
}
/* Las noticias únicas se arman siempre con todos los temas y después se filtran: así el mismo número sale en
   Gráficos, Resúmenes y Noticias. Una noticia que tocan varios temas cuenta una vez, en el de su nota principal. */
function unicas20(atras) {
  var g = S.f.cats, todas; S.f.cats = CATS;
  try { todas = historias(atras ? ventana(S.f.h, S.f.h) : ventana(S.f.h)); } finally { S.f.cats = g; }
  return todas.filter(function (h) { return g.indexOf(h.r.cat) >= 0; });
}
function notas20(hs) { return hs.reduce(function (a, h) { return a.concat(h.rs); }, []); }
function nMedios20(rs) { return Object.keys(cnt(rs, function (r) { return r.src; })).length; }
function delPeriodo20() { return periodoTxt(S.f.h).replace(/^el /, 'del ').replace(/^(los|las) /, 'de $1 '); }
/* Orden por cobertura: primero lo que cuentan más medios, después lo más reciente. La foto no da ventaja. */
function porMedios20(a, b) { return b.medios - a.medios || ult20(b) - ult20(a); }
function ult20(h) { return h._u20 || (h._u20 = Math.max.apply(null, h.rs.map(function (r) { return r.ts; }))); }
function barras20(ls, col) {
  var mx = Math.max.apply(null, ls.map(function (x) { return x[1]; }).concat([1]));
  return ls.length ? '<div class="br20">' + ls.map(function (x) { return '<div class="f20"><span>' + esc(x[0]) + '</span><b>' + fN(x[1]) + '</b><span class="g20"><i style="width:' + Math.max(x[1] ? 2 : 0, Math.round(x[1] / mx * 100)) + '%;background:' + (x[2] || col) + '"></i></span></div>'; }).join('') + '</div>' : '<p class="nt19">Sin datos con estos filtros.</p>';
}
function serieMini20(tit, cifra, pts, col) {
  var mx = Math.max.apply(null, pts.map(function (p) { return p[1]; }).concat([1])), w = 200 / Math.max(1, pts.length);
  return '<div><div class="t20">' + esc(tit) + '<span>' + cifra + '</span></div><svg viewBox="0 0 200 58" preserveAspectRatio="none" role="img" aria-label="' + esc(tit) + '">' +
    pts.map(function (p, i) { var h = p[1] / mx * 55; return '<rect x="' + (i * w + w * .12).toFixed(1) + '" y="' + (57 - h).toFixed(1) + '" width="' + (w * .76).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + col + '"/><rect x="' + (i * w).toFixed(1) + '" y="0" width="' + w.toFixed(1) + '" height="58" fill="transparent"><title>' + esc(p[0]) + ': ' + fN(p[1]) + '</title></rect>'; }).join('') +
    '<line x1="0" x2="200" y1="57.5" y2="57.5" stroke="var(--line)" vector-effect="non-scaling-stroke"/></svg><div class="e20"><span>' + esc(pts.length ? pts[0][0] : '') + '</span><span>' + esc(pts.length ? pts[pts.length - 1][0] : '') + '</span></div></div>';
}
/* Barras por foco: ahora cuentan noticias únicas, no notas repetidas. */
porFoco19 = function (X) {
  var g = grupoSel19(), de = function (h) { return g ? h.r.cat : GRUPO_DE[h.r.cat]; };
  var c = cnt(unicas20(), de), p = cnt(unicas20(true), de), ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }), mx = ks.length ? c[ks[0]] : 1;
  if (!ks.length) return '<p class="nt19">Sin noticias con estos filtros.</p>';
  return '<div class="br19">' + ks.map(function (k) {
    return '<button type="button" ' + (g ? 'data-c19' : 'data-g19') + '="' + esc(k) + '" title="Filtrar por ' + esc(k) + '"><span>' + esc(k) + '</span><span class="nn19">' + fN(c[k]) + '</span><span class="pc19">' + d19(c[k], p[k] || 0) + '</span><span class="bb19"><i style="width:' + Math.max(2, Math.round(c[k] / mx * 100)) + '%;background:' + (g ? COL[k] : COLG[k]) + '"></i></span></button>';
  }).join('') + '</div>' + (g ? '<button type="button" class="bt19" data-g19="">Ver todos los focos</button>' : '');
};

/* ---------------- vista 1: Gráficos ---------------- */
function kpis20(X, hs, hp) {
  var ns = notas20(hs);
  // Las mismas tarjetas de v19; la primera cifra pasa a ser la de noticias únicas.
  var d = document.createElement('div'); d.innerHTML = kpis19(X);
  var c = d.children, q = function (e, s) { return e.querySelector(s); };
  if (c.length < 6) return d.innerHTML;
  var spark = c[0].querySelector('svg');
  q(c[0], '.et19').textContent = 'Noticias únicas'; q(c[0], '.vv19').textContent = fN(hs.length); q(c[0], '.dd19').innerHTML = d19(hs.length, hp.length) + ' vs periodo anterior';
  if (spark) spark.remove();
  q(c[1], '.et19').textContent = 'Notas publicadas'; q(c[1], '.vv19').textContent = fN(ns.length); q(c[1], '.dd19').textContent = 'en ' + pl20(nMedios20(ns), 'medio', 'medios');
  if (spark) c[1].appendChild(spark);
  var g = hs.filter(function (h) { return h.crit >= 4; }).length, gp = hp.filter(function (h) { return h.crit >= 4; }).length;
  q(c[2], '.vv19').textContent = fN(g); q(c[2], '.dd19').innerHTML = (hs.length ? fN(Math.round(g / hs.length * 100)) + ' % de las únicas · ' : '') + d19(g, gp, true);
  return d.innerHTML;
}
function cobertura20(hs) {
  var r = [['En 1 medio', 1, 1], ['En 2 medios', 2, 2], ['En 3 o 4 medios', 3, 4], ['En 5 o más medios', 5, 1e9]];
  return barras20(r.map(function (x) { return [x[0], hs.filter(function (h) { return h.medios >= x[1] && h.medios <= x[2]; }).length]; }), 'var(--acc)');
}
function hechosDia20() {
  if (!S.H || !S.H.listo) return '<p class="nt19">Cargando los hechos…</p>';
  var cf = conteoFilas18(), hoy = dia18(now());
  return '<div class="mm20">' + SEG18.map(function (d) {
    var pts = []; for (var i = 13; i >= 0; i--) { var k = sumaDias18(hoy, -i); pts.push([fechaCorta18(k), hechosEntre18(cf, d.tipos, k, k)]); }
    return serieMini20(d.n, pl20(pts[13][1], 'hoy', 'hoy'), pts, '#C9654F');
  }).join('') + '</div>';
}
function policia20() {
  var O = S.H && S.H.oficial; if (!O || !O.filas || !O.filas.length) return '<p class="nt19">Cargando la cifra oficial…</p>';
  var iso = S.f.dep || 'CO', ms = [['homicidio', 'Homicidios'], ['hurto', 'Hurto a personas'], ['extorsion', 'Extorsión'], ['secuestro', 'Secuestro'], ['masacre', 'Víctimas de masacres'], ['terrorismo', 'Terrorismo']].map(function (d) {
    var u = oficial18(d[0]); if (!u) return '';
    var m = {}; O.filas.forEach(function (f) { if (f[0] === d[0] && f[2] === iso && !f[4]) m[f[1]] = f[3]; });
    var pts = []; for (var i = 12; i >= 0; i--) { var k = mesMas18(u.mes, -i); pts.push([mesTxt18(k), m[k] || 0]); }
    return serieMini20(d[1], fN(u.v), pts, 'var(--dat)');
  }).join('');
  return ms ? '<div class="mm20">' + ms + '</div>' : '<p class="nt19">Sin cifra oficial para este lugar.</p>';
}
function abiertas20() { return SC15.estado === 'listo' ? SC15.filas.filter(function (f) { return f.cie > now(); }) : null; }
VISTAS.hoy = function (X) {
  cargarPred(); cargarHechos(); try { secopCargar(); } catch (e) { /* sin SECOP */ }
  var hs = unicas20(), hp = unicas20(true), sc = abiertas20(), per = cap(periodoTxt(S.f.h));
  var caja = function (c, t, s, h) { return '<section class="pz19 ' + c + '"><h3>' + t + '</h3><p class="sb19">' + s + '</p>' + h + '</section>'; };
  return '<div class="cab19"><h2>' + esc(lugar19()) + ' · ' + esc(focoTxt19()) + '</h2><p>' + esc(per) + '. Si varios medios cuentan lo mismo, es una sola noticia.</p></div>' +
    '<div class="bi19">' + kpis20(X, hs, hp) +
    '<section class="pz19 c8x"><h3>Notas publicadas por día y pronóstico</h3>' + tendencia19() + '</section>' +
    caja('c4x', 'Noticias únicas por ' + (grupoSel19() ? 'tema' : 'foco'), 'Toca una barra para filtrar todo el tablero.', porFoco19(X)) +
    lugares19(X) +
    caja('c4x', 'Cuántos medios cuentan cada noticia', 'Noticias únicas según su cobertura.', cobertura20(hs)) +
    caja('c8x', 'Hechos de seguridad por día', 'Casos que reportó la prensa en los últimos 14 días, cada uno contado una vez.', hechosDia20()) +
    caja('c12x', 'Cifras oficiales por mes', 'Policía Nacional vía MinDefensa. Últimos 13 meses cerrados' + (S.f.dep ? ' del departamento' : ' del país') + '; la cifra es la del último mes.', policia20()) +
    (sc ? '<section class="pz19 c5x"><h3>Ofertas SECOP por modalidad</h3><p class="sb19">Procesos abiertos en todo el país.</p>' + barras20(contar15(sc, 'mod').slice(0, 7), '#E2AE63') + '</section>' +
      '<section class="pz19 c7x"><h3>Ofertas SECOP por departamento</h3><p class="sb19">Los que más procesos abiertos tienen.</p>' + barras20(contar15(sc, 'dep').slice(0, 7), '#E2AE63') + '</section>' : '') +
    '</div>';
};
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;

/* ---------------- vista 2: Resúmenes ---------------- */
function noticia20(h) {
  var r = h.r, u = url20(r), vistos = {}, m = [];
  h.rs.forEach(function (x) { if (!vistos[x.src]) { vistos[x.src] = 1; m.push(url20(x) ? '<a href="' + esc(url20(x)) + '" target="_blank" rel="noopener noreferrer">' + esc(x.src) + '</a>' : esc(x.src)); } });
  var lu = lugarDe20(r);
  return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : esc(r.t)) + '<div class="me20">' + medios20(h.medios) + ' ' + m.slice(0, 5).join(', ') + (m.length > 5 ? ' y ' + fN(m.length - 5) + ' más' : '') + (lu ? ' · ' + esc(lu) : '') + ' · ' + haceTxt(h.t0) + '</div></li>';
}
function series20(claves) {
  var p = P(); if (!p || S.f.dep || S.f.mun) return null;
  var L = p.fechas.length, v = new Array(L).fill(0), f = 0, hay = false, hf = false;
  claves.forEach(function (c) { var s = serieDe('tema', c), q = pronDe('tema', c); if (s) { hay = true; for (var i = 0; i < L; i++) v[i] += s.v[i] || 0; } if (q && q.futuro) { hf = true; q.futuro.slice(0, 7).forEach(function (x) { f += x[1]; }); } });
  if (!hay || L < 14) return null;
  return { a: suma(v.slice(-7)), b: suma(v.slice(-14, -7)), f: hf ? Math.round(f) : null };
}
function informe20(X, g) {
  var cats = GRUPOS[g], de = function (h) { return GRUPO_DE[h.r.cat] === g; };
  var hs = unicas20().filter(de).sort(porMedios20), hp = unicas20(true).filter(de), rs = notas20(hs), nm = nMedios20(rs);
  var cab = '<h3>' + esc(g) + (S.f.dep || S.f.mun ? ' en ' + esc(lugar19()) : '') + '</h3><p class="fe20">Mini informe ' + esc(delPeriodo20()) + ', actualizado a las ' + hhmm(now()) + '</p>';
  if (!hs.length) return cab + '<p class="tx20">No hay noticias de este foco con los filtros elegidos.</p>';
  var gr = hs.filter(function (h) { return h.crit >= 4; }).length, var2 = hs.filter(function (h) { return h.medios >= 2; }).length;
  var tem = top(cnt(hs, function (h) { return h.r.cat; }), 6), sub = top(cnt(hs, function (h) { return h.r.sub === 'Otros temas' ? '' : h.r.sub; }), 5);
  var lug = top(cnt(hs, function (h) { return lugarDe20(h.r); }), 5), s = series20(cats), p1 = hs[0];
  var tx = '<p class="tx20">Hubo <b>' + pl20(hs.length, 'noticia única', 'noticias únicas') + '</b>, contadas en ' + pl20(rs.length, 'nota', 'notas') + ' de ' + pl20(nm, 'medio', 'medios') + ': ' + cambio20(hs.length, hp.length) + '. ' +
    (var2 ? pl20(var2, 'noticia salió', 'noticias salieron') + ' en dos o más medios y ' : 'Ninguna salió en más de un medio y ') + (gr === 1 ? '1 quedó clasificada como grave.' : fN(gr) + ' quedaron clasificadas como graves.') + '</p>' +
    '<p class="tx20">' + (p1.medios > 1 ? 'La de mayor cobertura, con ' + fN(p1.medios) + ' medios, es «' + esc(p1.r.t) + '». ' : '') +
    (sub.length ? (sub.length === 1 ? 'El asunto más frecuente fue ' : 'Los asuntos más frecuentes fueron ') + lista20(sub.slice(0, 3).map(function (x) { return esc(x[0]) + ' (' + fN(x[1]) + ')'; })) + '. ' : '') +
    (lug.length ? 'Los lugares más mencionados: ' + lista20(lug.slice(0, 3).map(function (x) { return esc(x[0]) + ' (' + fN(x[1]) + ')'; })) + '.' : '') + '</p>' +
    (s ? '<p class="tx20">En los últimos 7 días completos se publicaron ' + fN(s.a) + ' notas de este foco, frente a ' + fN(s.b) + ' en los 7 anteriores.' + (s.f != null ? ' Para los próximos 7 días el pronóstico es de unas ' + fN(s.f) + '.' : '') + '</p>' : '');
  var hechos = '';
  if ((g === 'Seguridad y paz' || g === 'Ciencia y ambiente') && S.H && S.H.listo) {
    var cf = conteoFilas18(), hoy = dia18(now()), d7 = sumaDias18(hoy, -6), seg = g === 'Seguridad y paz';
    hechos = '<h4>Casos reportados por la prensa, últimos 7 días</h4><ul class="da20">' + (seg ? SEG18 : AMB18).map(function (d) { return '<li><span>' + esc(d.n) + '</span><b>' + fN(hechosEntre18(cf, d.tipos, d7, hoy)) + '</b></li>'; }).join('') + '</ul>';
    if (seg) {
      var of = SEG18.map(function (d) { var o = oficial18(d.of); return o ? '<li><span>' + esc(d.ofn) + ', ' + esc(mesTxt18(o.mes)) + '</span><b>' + fN(o.v) + (o.ant != null ? ' <span style="font-weight:400">(mes anterior: ' + fN(o.ant) + ')</span>' : '') + '</b></li>' : ''; }).join('');
      if (of) hechos += '<h4>Cifra oficial de la Policía' + (S.f.dep ? ' en ' + esc(nomDep(S.f.dep)) : '') + '</h4><ul class="da20">' + of + '</ul>';
    }
  }
  var guarda = S.f.cats, tabla = '';
  try { S.f.cats = cats.slice(); tabla = indicadores19(X); } finally { S.f.cats = guarda; }
  return cab + tx + '<div class="co20"><div><h4>Lo que más medios cuentan</h4><ul class="li20">' + hs.slice(0, 6).map(noticia20).join('') + '</ul></div><div>' +
    (tem.length > 1 ? '<h4>Noticias por tema</h4><ul class="da20">' + tem.map(function (x) { return '<li><span>' + esc(x[0]) + '</span><b>' + fN(x[1]) + '</b></li>'; }).join('') + '</ul>' : '') + hechos +
    '<button type="button" class="bn20" data-ir20="' + esc(g) + '">Ver todas las noticias de este foco</button></div></div>' +
    '<details><summary>Ver la tabla de cifras por tema</summary>' + tabla + '</details>' + nota20();
}
function nota20() { return '<p class="nt19">Este texto se arma solo, con conteos y titulares de los medios, sin opinión. Que una noticia salga en varios medios muestra su cobertura; no garantiza que sea cierta. Abre las fuentes para comprobarla.</p>'; }
function general20(X) {
  var hs = unicas20(), hp = unicas20(true), ns = notas20(hs), nm = nMedios20(ns);
  if (!hs.length) return '<h3>Panorama general</h3><p class="tx20">No hay noticias con los filtros elegidos.</p>';
  var gs = Object.keys(GRUPOS).map(function (g) { return { g: g, l: hs.filter(function (h) { return GRUPO_DE[h.r.cat] === g; }).sort(porMedios20) }; }).filter(function (x) { return x.l.length; }).sort(function (a, b) { return b.l.length - a.l.length; });
  return '<h3>Panorama general' + (S.f.dep || S.f.mun ? ' de ' + esc(lugar19()) : '') + '</h3><p class="fe20">Mini informe ' + esc(delPeriodo20()) + ', actualizado a las ' + hhmm(now()) + '</p>' +
    '<p class="tx20">Hubo <b>' + pl20(hs.length, 'noticia única', 'noticias únicas') + '</b> en ' + pl20(ns.length, 'nota', 'notas') + ' de ' + pl20(nm, 'medio', 'medios') + ': ' + cambio20(hs.length, hp.length) + '. ' +
    'Los focos con más noticias son ' + lista20(gs.slice(0, 3).map(function (x) { return esc(x.g) + ' (' + fN(x.l.length) + ')'; })) + '.</p>' +
    '<h4>Lo más contado de cada foco</h4><ul class="li20">' + gs.map(function (x) { return noticia20(x.l[0]).replace('<li>', '<li><div class="me20" style="margin:0 0 2px"><b>' + esc(x.g) + '</b> · ' + pl20(x.l.length, 'noticia', 'noticias') + '</div>'); }).join('') + '</ul>' + nota20();
}
VISTAS.resumen = function (X) {
  cargarPred(); cargarHechos();
  var hs = unicas20(), c = cnt(hs, function (h) { return GRUPO_DE[h.r.cat]; }), g = grupoSel19() || S.r20g;
  var bot = function (k, n, col) { return '<button type="button" data-g20="' + esc(k) + '" class="' + (k === g ? 'on' : '') + '" aria-pressed="' + (k === g) + '">' + (col ? '<i style="background:' + col + '"></i>' : '') + esc(k || 'Panorama general') + '<small>' + fN(n) + '</small></button>'; };
  return '<div class="cab19"><h2>Resúmenes por foco</h2><p>Elige un foco y lee su mini informe</p></div><div class="ch20" role="group" aria-label="Foco">' + bot('', hs.length, '') +
    Object.keys(GRUPOS).map(function (k) { return bot(k, c[k] || 0, COLG[k]); }).join('') + '</div><article class="in20">' + (g ? informe20(X, g) : general20(X)) + '</article>';
};

/* ---------------- vista 4: Resumen SECOP ---------------- */
function oferta20(f) {
  return '<li>' + (f.url ? '<a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">' + esc(f.obj) + '</a>' : esc(f.obj)) + '<div class="me20"><b>' + plata15(f.val) + '</b> · ' + esc(f.ent) + (f.dep && f.dep !== 'Sin departamento' ? ' · ' + esc(f.dep) : '') + ' · ' + esc(faltan15(f.cie)) + '</div></li>';
}
function informeSecop20(rs, s) {
  var t = now(), cab = '<h3>' + esc(s ? s.n : 'Toda la contratación abierta') + '</h3><p class="fe20">Mini informe de los procesos que hoy reciben ofertas, consultado en SECOP II</p>';
  if (!rs.length) return cab + '<p class="tx20">No hay procesos abiertos de este sector en este momento.</p>';
  var d2 = rs.filter(function (f) { return f.cie - t <= 2 * 864e5; }).length, d7 = rs.filter(function (f) { return f.cie - t <= 7 * 864e5; }).length;
  var vs = rs.filter(function (f) { return f.val > 0; }), dep = contar15(rs, 'dep').filter(function (x) { return x[0] !== 'Sin departamento'; }), mod = contar15(rs, 'mod'), ent = contar15(rs, 'ent');
  var txt = function (a, n) { return lista20(a.slice(0, n).map(function (x) { return esc(x[0]) + ' (' + fN(x[1]) + ')'; })); };
  var ul = function (a) { return '<ul class="da20">' + a.slice(0, 6).map(function (x) { return '<li><span>' + esc(x[0]) + '</span><b>' + fN(x[1]) + '</b></li>'; }).join('') + '</ul>'; };
  return cab + '<p class="tx20">Hay <b>' + pl20(rs.length, 'proceso abierto', 'procesos abiertos') + '</b> de ' + pl20(ent.length, 'entidad', 'entidades') + '. ' + (d7 === 1 ? '1 cierra' : fN(d7) + ' cierran') + ' en los próximos 7 días y ' + fN(d2) + ' en las próximas 48 horas.</p>' +
    '<p class="tx20">' + (vs.length ? 'La mitad de los que publican valor están por debajo de ' + plata15(mediana15(vs.map(function (f) { return f.val; }))) + '. ' : '') + (rs.length > vs.length ? pl20(rs.length - vs.length, 'proceso no publica', 'procesos no publican') + ' valor. ' : '') +
    (dep.length ? 'Los departamentos con más procesos: ' + txt(dep, 3) + '. ' : '') + 'Las modalidades más usadas: ' + txt(mod, 3) + '.</p>' +
    '<div class="co20"><div><h4>Las que cierran primero</h4><ul class="li20">' + rs.slice().sort(function (a, b) { return a.cie - b.cie; }).slice(0, 4).map(oferta20).join('') + '</ul>' +
    (vs.length ? '<h4>Las de mayor valor</h4><ul class="li20">' + vs.slice().sort(function (a, b) { return b.val - a.val; }).slice(0, 4).map(oferta20).join('') + '</ul>' : '') + '</div>' +
    '<div><h4>Entidades con más procesos</h4>' + ul(ent) + '<h4>Por departamento</h4>' + ul(dep) + '<button type="button" class="bn20" data-irs20="' + (s ? s.k : '') + '">Ver ' + (s ? 'las ofertas de este sector' : 'todas las ofertas') + '</button></div></div>' +
    '<p class="nt19">Fuente: SECOP II en Datos Abiertos Colombia' + (SC15.corte ? ', con publicaciones hasta el ' + esc(dia15(SC15.corte)) : '') + '. El sector se asigna por el código y las palabras del proceso; uno puede estar en varios sectores. Confirma fechas, valor y requisitos en SECOP antes de ofertar.</p>';
}
VISTAS.secopres = function () {
  secopCargar();
  var cab = '<div class="cab19"><h2>Resumen SECOP</h2><p>Elige un sector y lee su mini informe</p></div>', ab = abiertas20();
  if (!ab) return cab + '<article class="in20"><p class="tx20">' + (SC15.estado === 'error' ? 'Datos Abiertos Colombia no respondió.' : 'Consultando SECOP II en vivo…') + '</p>' + (SC15.estado === 'error' ? '<button type="button" class="bn20" id="s15reint">Reintentar</button>' : '') + '</article>';
  var s = SECT15.filter(function (x) { return x.k === S.r20s; })[0], de = {};
  SECT15.forEach(function (x) { de[x.k] = ab.filter(function (f) { return sectorDe15(f, x); }); });
  var bot = function (k, n, c) { return '<button type="button" data-s20="' + k + '" class="' + (k === S.r20s ? 'on' : '') + '" aria-pressed="' + (k === S.r20s) + '">' + esc(n) + '<small>' + fN(c) + '</small></button>'; };
  return cab + '<div class="ch20" role="group" aria-label="Sector">' + bot('', 'Todos los sectores', ab.length) + SECT15.map(function (x) { return bot(x.k, x.n, de[x.k].length); }).join('') + '</div><article class="in20">' + informeSecop20(s ? de[s.k] : ab, s) + '</article>';
};

/* ---------------- vista 5: Noticias en crudo ---------------- */
function cruda20(h) {
  var r = h.r, u = url20(r), f = fotoDe(h), lu = lugarDe20(r), otras = h.rs.slice().sort(function (a, b) { return a.ts - b.ts; });
  return '<li class="' + (f ? '' : 'sf20') + '"><div>' + (u ? '<a class="ti20" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : '<span class="ti20">' + esc(r.t) + '</span>') +
    '<div class="me20">' + medios20(h.medios) + ' ' + esc(r.src) + ' · ' + esc(r.cat) + (lu ? ' · ' + esc(lu) : '') + ' · ' + haceTxt(h.t0) + '</div>' +
    (h.medios > 1 ? '<button type="button" class="mb42 cm42" data-n42="' + h.medios + '" aria-haspopup="dialog">Comparar los ' + fN(h.medios) + ' titulares</button>' : h.n > 1 ? '<details><summary>Ver las ' + fN(h.n) + ' notas de esta noticia</summary><ul>' + otras.slice(0, 20).map(function (x) { return '<li><b>' + esc(x.src) + '</b>, ' + hhmm(x.ts) + ': ' + (url20(x) ? '<a href="' + esc(url20(x)) + '" target="_blank" rel="noopener noreferrer">' + esc(x.t) + '</a>' : esc(x.t)) + '</li>'; }).join('') + '</ul></details>' : '') +
    '</div>' + (f ? '<img src="' + esc(f.img) + '" alt="" title="Foto: ' + esc(f.r && f.r.src || r.src) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-quitar="1">' : '') + '</li>';
}
VISTAS.noticias = function (X) {
  var hs = unicas20().sort(porMedios20), cur = notas20(hs), g1 = grupoSel19();
  var cab = '<div class="cab19"><h2>' + esc(lugar19()) + ' · ' + esc(focoTxt19()) + '</h2><p>' + pl20(hs.length, 'noticia única', 'noticias únicas') + ' en ' + pl20(cur.length, 'nota', 'notas') + ' de ' + pl20(nMedios20(cur), 'medio', 'medios') + ' · primero las que más medios cuentan</p></div>' +
    '<div class="ch20" role="group" aria-label="Foco"><button type="button" data-g19="" class="' + (todos19() ? 'on' : '') + '">Todos los focos</button>' + Object.keys(GRUPOS).map(function (g) { return '<button type="button" data-f21="' + esc(g) + '" class="' + (elegido21(g) ? 'on' : '') + '" aria-pressed="' + elegido21(g) + '"><i style="background:' + COLG[g] + '"></i>' + esc(g) + '</button>'; }).join('') + '</div>';
  if (!hs.length) return cab + '<article class="in20"><p class="tx20">No hay noticias con estos filtros. Quita un filtro o amplía el periodo.</p></article>';
  return cab + (g1 ? [g1] : Object.keys(GRUPOS)).map(function (g) { return { g: g, l: hs.filter(function (h) { return GRUPO_DE[h.r.cat] === g; }) }; }).filter(function (x) { return x.l.length; }).sort(function (a, b) { return b.l.length - a.l.length; }).map(function (x) {
    var paso = g1 ? 30 : 6, n = S.n19N[x.g] || paso;
    return '<section class="se19" style="--c:' + COLG[x.g] + '"><h3><i></i>' + esc(x.g) + '<small>' + pl20(x.l.length, 'noticia única', 'noticias únicas') + '</small></h3><ul class="cr20">' + x.l.slice(0, n).map(cruda20).join('') + '</ul>' +
      (x.l.length > n ? '<button type="button" class="ms19" data-mas19="' + esc(x.g) + '">Ver más de ' + esc(x.g) + ' (' + fN(x.l.length - n) + ')</button>' : '') + '</section>';
  }).join('');
};

/* ---------------- eventos ---------------- */
document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest) return;
  if ((b = t.closest('[data-g20]'))) { e.preventDefault(); e.stopPropagation(); S.r20g = b.getAttribute('data-g20'); S.f.cats = CATS.slice(); pintar(); return; }
  if ((b = t.closest('[data-s20]'))) { e.preventDefault(); e.stopPropagation(); S.r20s = b.getAttribute('data-s20'); pintar(); return; }
  if ((b = t.closest('[data-ir20]'))) { e.preventDefault(); e.stopPropagation(); S.f.cats = GRUPOS[b.getAttribute('data-ir20')].slice(); S.n19N = {}; S.vista = 'noticias'; pintar(); window.scrollTo(0, 0); return; }
  if ((b = t.closest('[data-irs20]'))) { e.preventDefault(); e.stopPropagation(); var k = b.getAttribute('data-irs20'); SC15.f = vacio15(); if (k) SC15.f.sec = [k]; SC15.pag = 25; S.vista = 'secop'; pintar(); window.scrollTo(0, 0); return; }
}, true);
