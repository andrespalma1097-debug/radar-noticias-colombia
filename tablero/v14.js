/* ====================== v14 · Resumen con cifras: de lo macro a lo micro ======================
   El Resumen deja de abrir con titulares y fotos. Se arma en tres capas, como un tablero:
   1. Métricas del país en el periodo elegido.
   2. Las 8 tarjetas de grupo con sus cifras, su cambio y su tendencia con pronóstico. Al tocar una se abre
      su desglose: temas y subtemas con métricas, hechos contables si el grupo los tiene, tendencia y mapa.
   3. La fuente: las noticias de esa selección en una tabla, sin fotos.
   Todo respeta los filtros de la barra: periodo, temas, departamento, nivel y búsqueda.
*/
(function () {
  var css = '' +
    '.r14 h2{font:800 22px/1.25 var(--sans);margin:4px 0 14px;color:var(--ink)}.r14 h2 b{color:var(--acc)}' +
    '.r14k{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin-bottom:22px}' +
    '.r14k>div{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px}' +
    '.r14k .e{font:700 10.5px var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--mute)}' +
    '.r14k .v{font:800 26px/1.15 var(--sans);color:var(--ink);margin:4px 0 2px;font-variant-numeric:tabular-nums}' +
    '.r14k .d{font-size:12px;color:var(--dim);line-height:1.35}' +
    '.r14sh{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 0 10px}.r14sh h3{margin:0;font:800 16px var(--sans);color:var(--ink)}.r14sh span{font-size:12.5px;color:var(--dim)}' +
    '.r14g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:18px}' +
    '.r14c{position:relative;text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px 10px;cursor:pointer;color:var(--ink);font:inherit;transition:border-color .15s,transform .15s}' +
    '.r14c:hover{border-color:var(--c);transform:translateY(-1px)}.r14c.on{border-color:var(--c);box-shadow:0 0 0 2px var(--c) inset}.r14c.off{opacity:.45}' +
    '.r14c .t{display:flex;justify-content:space-between;align-items:center;gap:8px;font:700 13.5px var(--sans)}.r14c .t i{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--c);margin-right:7px}' +
    '.r14c .n{font:800 28px/1.1 var(--sans);margin:6px 0 0;font-variant-numeric:tabular-nums}.r14c .n small{font:500 12px var(--sans);color:var(--dim);margin-left:4px}' +
    '.r14c .m{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:11.5px;margin-top:4px}.r14c .m .po{color:var(--pos)}.r14c .m .ne{color:var(--neg)}.r14c .m .gr{color:var(--warn)}' +
    '.r14c svg{display:block;width:100%;height:42px;margin-top:6px}.r14c .pr{font-size:11px;color:var(--dim);margin-top:2px}' +
    '.r14d{background:var(--panel);border:1px solid var(--line);border-top:3px solid var(--c);border-radius:16px;padding:16px 18px;margin-bottom:18px}' +
    '.r14d>.cab{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:12px}.r14d>.cab h3{margin:0;font:800 19px var(--sans);color:var(--ink)}.r14d>.cab span{font-size:12.5px;color:var(--dim)}' +
    '.r14row{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;margin-bottom:16px}' +
    '.r14b{border:1px solid var(--line2);border-radius:12px;padding:12px 14px}.r14b>h4{margin:0 0 8px;font:700 11px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}' +
    '.r14t{width:100%;border-collapse:collapse;font-size:12.5px}.r14t th{text-align:left;font:700 10.5px var(--sans);letter-spacing:.05em;text-transform:uppercase;color:var(--mute);padding:5px 6px;border-bottom:1px solid var(--line2)}' +
    '.r14t td{padding:6px;border-bottom:1px solid var(--line2);color:var(--dim);vertical-align:middle}.r14t td.n,.r14t th.n{text-align:right;font-variant-numeric:tabular-nums}' +
    '.r14t tr.f td{color:var(--ink);font-weight:700}.r14t tr.s td:first-child{padding-left:20px}.r14t .bar{display:flex;height:6px;border-radius:3px;overflow:hidden;background:var(--line2);min-width:70px}.r14t .bar i{display:block}.r14t .bar .po{background:var(--pos)}.r14t .bar .ne{background:var(--neg)}' +
    '.r14t a{color:var(--ink);text-decoration:none}.r14t a:hover{color:var(--acc);text-decoration:underline}' +
    '.r14t .up{color:var(--neg)}.r14t .dn{color:var(--pos)}' +
    '.r14ch svg{display:block;width:100%;height:190px}.r14ch .ley{display:flex;flex-wrap:wrap;gap:12px;font-size:11.5px;color:var(--dim);margin-top:6px}.r14ch .ley i{display:inline-block;width:14px;height:3px;border-radius:2px;margin-right:5px;vertical-align:middle}' +
    '.r14nota{font-size:12px;color:var(--dim);margin:6px 0 0}' +
    '.r14mas{margin-top:10px;font:600 12.5px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:10px;padding:7px 12px;cursor:pointer}' +
    '@media (max-width:1100px){.r14k{grid-template-columns:repeat(3,minmax(0,1fr))}.r14g{grid-template-columns:repeat(2,minmax(0,1fr))}.r14row{grid-template-columns:1fr}}' +
    '@media (max-width:560px){.r14k{grid-template-columns:repeat(2,minmax(0,1fr))}.r14k .v{font-size:22px}.r14g{grid-template-columns:1fr 1fr;gap:8px}.r14c{padding:10px}.r14c .n{font-size:22px}.r14d{padding:12px}.r14t .oc{display:none}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

var GRUPO_HECHOS14 = { 'Seguridad y paz': 'Seguridad y orden público', 'Ciencia y ambiente': 'Ambiente y clima' };

/* Filas en vivo del periodo del resumen, con los filtros de la barra. */
function filasPer14() {
  var b = now(), a;
  if (S.per === 'ayer') { b = inicioHoy(); a = b - 24 * H; }
  else if (S.per === 'hoy') a = b - 24 * H;
  else a = b - (Number(S.per) || 7) * 24 * H;
  var cur = rowsEntre(a, b), dur = b - a, prv = rowsEntre(a - dur, a);
  return { cur: cur, prv: prv, a: a, b: b };
}

/* Cifras de un conjunto de filas: noticias, graves, favorables, desfavorables y medios. */
function cifras14(rs) {
  var o = { n: rs.length, gr: 0, pos: 0, neg: 0, med: {} };
  rs.forEach(function (r) { if (r.crit >= 4) o.gr++; if (r.sent > 0) o.pos++; else if (r.sent < 0) o.neg++; o.med[r.src] = 1; });
  o.medios = Object.keys(o.med).length;
  return o;
}

/* Para 7, 30 y 90 días las cifras salen del histórico diario; para hoy y ayer, de las noticias en vivo. */
function cifrasGrupo14(ctx, F, g) {
  if (ctx && ctx.fuente === 'hist') {
    var x = ctx.por('g', g);
    return { n: x.n, np: x.np, gr: x.gr, pos: x.pos, neg: x.neg, hist: true };
  }
  var c = F.cur.filter(function (r) { return GRUPO_DE[r.cat] === g; }), p = F.prv.filter(function (r) { return GRUPO_DE[r.cat] === g; });
  var a = cifras14(c);
  return { n: a.n, np: p.length, gr: a.gr, pos: a.pos, neg: a.neg, medios: a.medios, rs: c };
}

function cambio14(n, np) { return np ? (n - np) / np * 100 : NaN; }
function cambioTxt14(n, np) {
  var p = cambio14(n, np);
  if (!isFinite(p)) return '<span class="d">sin periodo anterior</span>';
  return flecha(p, true) + ' ' + pctTxt(p);
}

/* Línea pequeña: últimos 30 días reales y los 7 del pronóstico con su rango. */
function spark14(tipo, clave, col) {
  var s = serieDe(tipo, clave), p = pronDe(tipo, clave);
  if (!s || !s.v || s.v.length < 5) return '';
  var real = s.v.slice(-30), fut = p && p.futuro ? p.futuro : [];
  var todos = real.concat(fut.map(function (f) { return f[3]; })), mx = Math.max.apply(null, todos.concat([1]));
  var W = 100, Hh = 40, N = real.length + fut.length, dx = W / Math.max(1, N - 1);
  var y = function (v) { return (Hh - 2 - (v / mx) * (Hh - 6)).toFixed(1); };
  var lr = real.map(function (v, i) { return (i ? 'L' : 'M') + (i * dx).toFixed(1) + ' ' + y(v); }).join(' ');
  var band = '', lf = '';
  if (fut.length) {
    var i0 = real.length - 1;
    var up = fut.map(function (f, i) { return ((i0 + 1 + i) * dx).toFixed(1) + ' ' + y(f[3]); });
    var lo = fut.map(function (f, i) { return ((i0 + 1 + i) * dx).toFixed(1) + ' ' + y(f[2]); }).reverse();
    band = '<path d="M' + (i0 * dx).toFixed(1) + ' ' + y(real[i0]) + ' L' + up.join(' L') + ' L' + lo.join(' L') + ' Z" fill="' + col + '" opacity=".16"/>';
    lf = '<path d="M' + (i0 * dx).toFixed(1) + ' ' + y(real[i0]) + ' ' + fut.map(function (f, i) { return 'L' + ((i0 + 1 + i) * dx).toFixed(1) + ' ' + y(f[1]); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="1.6" stroke-dasharray="3 2.5" vector-effect="non-scaling-stroke"/>';
  }
  return '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">' + band + '<path d="' + lr + '" fill="none" stroke="' + col + '" stroke-width="1.8" vector-effect="non-scaling-stroke"/>' + lf + '</svg>';
}

function pronTxt14(tipo, clave) {
  var c = cambioSemana(tipo, clave);
  if (!c) return '';
  var p = c.pct;
  return 'Próximos 7 días: ' + (Math.abs(p) < 5 ? 'estable' : (p > 0 ? 'sube ' : 'baja ') + fN(Math.abs(Math.round(p))) + ' %') + ' frente a la última semana';
}

/* Gráfico grande del desglose: 60 días reales y 7 de pronóstico con rango, con fechas en el eje. */
function grafico14(tipo, clave, col) {
  var s = serieDe(tipo, clave), p = pronDe(tipo, clave), Pp = P();
  if (!s || !s.v || s.v.length < 7 || !Pp) return '<p class="r14nota">La tendencia aparece cuando termina la carga diaria del histórico.</p>';
  var real = s.v.slice(-60), fechas = Pp.fechas.slice(-real.length), fut = p && p.futuro ? p.futuro : [];
  var todos = real.concat(fut.map(function (f) { return f[3]; })), mx = Math.max.apply(null, todos.concat([1])) * 1.08;
  var W = 640, Hh = 190, L = 34, R = 8, T0 = 8, B = 22, N = real.length + fut.length, dx = (W - L - R) / Math.max(1, N - 1);
  var x = function (i) { return (L + i * dx).toFixed(1); }, y = function (v) { return (T0 + (Hh - T0 - B) * (1 - v / mx)).toFixed(1); };
  var grid = [0, .5, 1].map(function (k) { var v = mx * k / 1.08; return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--line2)"/><text x="' + (L - 6) + '" y="' + y(v) + '" text-anchor="end" dominant-baseline="middle" font-size="10" fill="var(--mute)">' + fN(v) + '</text>'; }).join('');
  var lr = real.map(function (v, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(v); }).join(' ');
  var i0 = real.length - 1, band = '', lf = '';
  if (fut.length) {
    var up = fut.map(function (f, i) { return x(i0 + 1 + i) + ' ' + y(f[3]); }), lo = fut.map(function (f, i) { return x(i0 + 1 + i) + ' ' + y(f[2]); }).reverse();
    band = '<path d="M' + x(i0) + ' ' + y(real[i0]) + ' L' + up.join(' L') + ' L' + lo.join(' L') + ' Z" fill="' + col + '" opacity=".16"/>';
    lf = '<path d="M' + x(i0) + ' ' + y(real[i0]) + ' ' + fut.map(function (f, i) { return 'L' + x(i0 + 1 + i) + ' ' + y(f[1]); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-dasharray="5 4"/>';
  }
  var marcas = '';
  [0, Math.floor(real.length / 2), real.length - 1].forEach(function (i) { marcas += '<text x="' + x(i) + '" y="' + (Hh - 6) + '" text-anchor="middle" font-size="10" fill="var(--mute)">' + fechaDM(fechas[i]) + '</text>'; });
  if (fut.length) marcas += '<text x="' + x(N - 1) + '" y="' + (Hh - 6) + '" text-anchor="end" font-size="10" fill="var(--mute)">' + fechaDM(fut[fut.length - 1][0]) + '</text>';
  var c = cambioSemana(tipo, clave);
  return '<div class="r14ch"><svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Noticias por día de ' + esc(clave) + ' y pronóstico de 7 días">' + grid + band +
    '<path d="' + lr + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>' + lf + marcas + '</svg>' +
    '<div class="ley"><span><i style="background:' + col + '"></i>Noticias por día, últimos ' + fN(real.length) + ' días</span><span><i style="background:' + col + ';opacity:.5"></i>Pronóstico de 7 días y su rango</span>' +
    (c ? '<span>Modelo: ' + esc(c.modelo || '') + (c.err ? ' · error típico ' + esc(String(c.err).replace('.', ',')) + ' %' : '') + '</span>' : '') + '</div></div>';
}

/* Tabla de temas y subtemas del grupo, con sus cifras. */
function tablaTemas14(g, F, ctx) {
  var focos = GRUPOS[g].filter(function (f) { return S.f.cats.indexOf(f) >= 0; });
  if (!focos.length) return '<p class="r14nota">Este grupo está fuera de los filtros de temas.</p>';
  var hist = ctx && ctx.fuente === 'hist';
  var filas = '';
  focos.forEach(function (f) {
    var c, np;
    if (hist) { var x = ctx.por('t', f); c = { n: x.n, gr: x.gr, pos: x.pos, neg: x.neg }; np = x.np; }
    else { c = cifras14(F.cur.filter(function (r) { return r.cat === f; })); np = F.prv.filter(function (r) { return r.cat === f; }).length; }
    var pc = cambio14(c.n, np), tot = c.n || 1;
    filas += '<tr class="f"><td><span class="dot" style="--c:' + COL[f] + '"></span>' + esc(f) + '</td><td class="n">' + fN(c.n) + '</td><td class="n oc ' + (pc > 3 ? 'up' : pc < -3 ? 'dn' : '') + '">' + (isFinite(pc) ? pctTxt(pc) : '—') + '</td><td class="n">' + fN(c.gr) + '</td>' +
      '<td><div class="bar" title="' + fN(c.pos) + ' favorables · ' + fN(c.neg) + ' desfavorables"><i class="po" style="width:' + (c.pos / tot * 100).toFixed(1) + '%"></i><i class="ne" style="width:' + (c.neg / tot * 100).toFixed(1) + '%"></i></div></td></tr>';
    // Los subtemas salen de las noticias en vivo cargadas del periodo.
    var sub = {};
    F.cur.filter(function (r) { return r.cat === f; }).forEach(function (r) { var k = r.sub || 'Otros'; (sub[k] || (sub[k] = [])).push(r); });
    Object.keys(sub).sort(function (a, b) { return sub[b].length - sub[a].length; }).slice(0, 8).forEach(function (k) {
      var cs = cifras14(sub[k]), t2 = cs.n || 1;
      filas += '<tr class="s"><td>' + esc(k) + '</td><td class="n">' + fN(cs.n) + '</td><td class="n oc"></td><td class="n">' + fN(cs.gr) + '</td>' +
        '<td><div class="bar"><i class="po" style="width:' + (cs.pos / t2 * 100).toFixed(1) + '%"></i><i class="ne" style="width:' + (cs.neg / t2 * 100).toFixed(1) + '%"></i></div></td></tr>';
    });
  });
  return '<table class="r14t"><thead><tr><th>Tema y subtema</th><th class="n">Noticias</th><th class="n oc">Cambio</th><th class="n">Graves</th><th>Favorables y desfavorables</th></tr></thead><tbody>' + filas + '</tbody></table>' +
    (hist ? '<p class="r14nota">Las cifras de cada tema salen del histórico diario; las de cada subtema, de las noticias en vivo cargadas de ese periodo.</p>' : '');
}

/* Hechos contables del grupo: cuántos de cada tipo, sin sumar cifras entre hechos. */
function hechos14(g) {
  var foco = GRUPO_HECHOS14[g];
  if (!foco) return '';
  cargarHechos();
  if (!S.H || !S.H.listo) return '<div class="r14b"><h4>Hechos contables</h4><p class="r14nota">Los hechos se están cargando.</p></div>';
  var hs = hechosPeriodo11().filter(function (h) { return h.foco === foco; });
  if (!hs.length) return '<div class="r14b"><h4>Hechos contables · ' + esc(foco) + '</h4><p class="r14nota">Ningún titular reportó hechos medibles en este periodo con estos filtros.</p></div>';
  var o = {};
  hs.forEach(function (h) {
    var a = o[h.nombre] || (o[h.nombre] = { n: 0, v: 0, c: 0, ef: h.efecto });
    a.n++; if (h.medios > 1) a.v++;
    if (h.valor != null && h.unidad !== 'eventos') a.c++;
  });
  var ks = Object.keys(o).sort(function (a, b) { return o[b].n - o[a].n; });
  var filas = ks.map(function (k) {
    var a = o[k], col = a.ef === 'desfavorable' ? 'var(--neg)' : a.ef === 'favorable' ? 'var(--pos)' : 'var(--mute)';
    return '<tr><td><span class="dot" style="--c:' + col + '"></span>' + esc(k) + '</td><td class="n">' + fN(a.n) + '</td><td class="n">' + fN(a.v) + '</td><td class="n">' + fN(a.c) + '</td></tr>';
  }).join('');
  var top = hs.slice().sort(function (a, b) { return b.nivel - a.nivel || b.medios - a.medios; }).slice(0, 5);
  return '<div class="r14b"><h4>Hechos contables · ' + esc(foco) + ' · ' + fN(hs.length) + ' hechos<span class="chip10" style="margin-left:8px">En prueba</span></h4>' +
    '<table class="r14t"><thead><tr><th>Tipo de hecho</th><th class="n">Hechos</th><th class="n">En varios medios</th><th class="n">Con cifra en el titular</th></tr></thead><tbody>' + filas + '</tbody></table>' +
    '<p class="r14nota">Cada hecho une las notas que cuentan lo mismo. Las cifras de cada hecho se ven al abrirlo, con su nota de origen; no se suman entre hechos. Color: rojo desfavorable, verde favorable, gris sin efecto.</p>' +
    '<div class="h11l" style="margin-top:10px"><h4>Los de más efecto · toca uno para ver sus notas</h4>' + top.map(fila13).join('') + '</div>' +
    '<div class="a13" style="margin-top:10px"><button type="button" data-x13="explorar">Explorar todos los hechos</button><button type="button" data-x13="metodo">Cómo funciona y cuánto acierta</button></div></div>';
}

/* Tabla fuente: las noticias del grupo, primero las más graves y recientes. */
function fuente14(g, F) {
  var rs = F.cur.filter(function (r) { return GRUPO_DE[r.cat] === g; }).sort(function (a, b) { return b.crit - a.crit || b.ts - a.ts; });
  if (!rs.length) return '<p class="r14nota">No hay noticias en vivo de este grupo en el periodo.</p>';
  var filas = rs.slice(0, 12).map(function (r) {
    var lugar = r.ciu && r.ciu !== 'Sin ciudad' ? r.ciu : (r.dep && r.dep !== 'Sin departamento' ? r.dep : 'Nacional');
    var t = r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : esc(r.t);
    return '<tr><td class="oc">' + fechaCorta(r.ts) + ' ' + hhmm(r.ts) + '</td><td>' + chipCrit(r.crit) + '</td><td>' + t + '<div style="font-size:11.5px;color:var(--mute)">' + esc(corto(r.cat)) + ' · ' + esc(r.sub || '') + '</div></td><td class="oc">' + esc(r.src) + '</td><td class="oc">' + esc(lugar) + '</td></tr>';
  }).join('');
  return '<table class="r14t"><thead><tr><th class="oc">Hora</th><th>Nivel</th><th>Titular</th><th class="oc">Medio</th><th class="oc">Lugar</th></tr></thead><tbody>' + filas + '</tbody></table>' +
    '<button type="button" class="r14mas" data-n14="' + esc(g) + '">Ver las ' + fN(rs.length) + ' noticias de ' + esc(g) + '</button>';
}

function mapa14(g, F) {
  var rs = F.cur.filter(function (r) { return GRUPO_DE[r.cat] === g; });
  var ag = datosDep9(rs);
  if (!Object.keys(ag).length) return '<p class="r14nota">Ninguna noticia de este grupo tiene un departamento en el periodo.</p>';
  var top = Object.keys(ag).sort(function (a, b) { return ag[b].n - ag[a].n; }).slice(0, 5);
  var lista = top.map(function (k) { return '<tr><td>' + esc(nomDep(k)) + '</td><td class="n">' + fN(ag[k].n) + '</td><td class="n">' + fN(ag[k].g) + '</td></tr>'; }).join('');
  return reg('r14map', 0, 300, function (c, w, hh, T) { return dMapa9(c, w, hh, T, ag, aggCiu(rs), S.f.dep, 'n'); }) +
    '<table class="r14t" style="margin-top:8px"><thead><tr><th>Departamento</th><th class="n">Noticias</th><th class="n">Graves</th></tr></thead><tbody>' + lista + '</tbody></table>' +
    '<p class="r14nota">Toca un departamento en el mapa para filtrar todo el resumen por él.</p>';
}

/* Cifra oficial de la Policía en el desglose de Seguridad y paz, con el mes parcial dicho en claro. */
function oficial14() {
  var o = '';
  try { o = bloqueOficial12(); } catch (e) { reportarError('oficial14', e); }
  if (!o) return '';
  o = o.replace(/(\w+ \d{4}) va en ([\d.]+), parcial hasta el (\d+)/g, '$1, mes incompleto: $2 casos registrados hasta ahora');
  return '<div class="r14b" style="margin-bottom:16px">' + o.replace('<div class="o12">', '<div class="o12" style="margin-top:0;border-top:0;padding-top:0">') + '</div>';
}

VISTAS.hoy = function (X) {
  cargarPred(); cargarHechos();
  var ctx = contexto(), F = filasPer14(), vivo = !ctx || ctx.fuente !== 'hist';
  var tot = vivo ? cifras14(F.cur) : { n: ctx.n, gr: ctx.gr, pos: ctx.pos, neg: ctx.neg, medios: cifras14(F.cur).medios };
  var np = vivo ? F.prv.length : ctx.np;
  var grupos = Object.keys(GRUPOS).map(function (g) { return { g: g, c: cifrasGrupo14(ctx, F, g), act: GRUPOS[g].some(function (f) { return S.f.cats.indexOf(f) >= 0; }) }; });
  var activos = grupos.filter(function (x) { return x.act; });
  if (!S.gSel || !grupos.some(function (x) { return x.g === S.gSel && x.act; })) {
    S.gSel = (activos.slice().sort(function (a, b) { return b.c.n - a.c.n; })[0] || {}).g || null;
  }
  // Frase de apertura: total, cambio y el grupo que más sube.
  var pc = cambio14(tot.n, np);
  var sube = activos.filter(function (x) { return x.c.np >= 20 && isFinite(cambio14(x.c.n, x.c.np)); }).sort(function (a, b) { return cambio14(b.c.n, b.c.np) - cambio14(a.c.n, a.c.np); })[0];
  var etq = { hoy: 'En las últimas 24 horas', ayer: 'Ayer', 7: 'En los últimos 7 días', 30: 'En los últimos 30 días', 90: 'En los últimos 3 meses' }[S.per] || 'En el periodo';
  var lugar = S.f.dep ? ' en ' + esc(nomDep(S.f.dep)) : '';
  var frase = etq + lugar + ' hubo <b>' + fN(tot.n) + '</b> noticias' + (isFinite(pc) ? ', ' + pctTxt(pc) + ' frente al periodo anterior' : '') + '.' +
    (sube && cambio14(sube.c.n, sube.c.np) > 5 ? ' Lo que más sube: <b>' + esc(sube.g) + '</b> (' + pctTxt(cambio14(sube.c.n, sube.c.np)) + ').' : '');
  // Métricas del país.
  var hs = S.H && S.H.listo ? hechosPeriodo11() : [];
  var deps = {}; F.cur.forEach(function (r) { if (r.amb === 'Regional' && DEPTO[r.iso]) deps[r.iso] = 1; });
  var nDep = Object.keys(DEPTO).filter(function (k) { return k.indexOf('CO-') === 0 && k !== 'CO-DC'; }).length;
  var k = function (e, v, d) { return '<div><div class="e">' + e + '</div><div class="v">' + v + '</div><div class="d">' + d + '</div></div>'; };
  var t = tot.n || 1;
  var kpis = '<div class="r14k">' +
    k('Noticias', fN(tot.n), cambioTxt14(tot.n, np)) +
    k('Graves', fN(tot.gr), fN(Math.round(tot.gr / t * 100)) + ' % de las noticias') +
    k('Desfavorables', fN(tot.neg), fN(Math.round(tot.neg / t * 100)) + ' % del total') +
    k('Favorables', fN(tot.pos), fN(Math.round(tot.pos / t * 100)) + ' % del total') +
    k('Hechos contables', S.H && S.H.listo ? fN(hs.length) : '…', 'seguridad y ambiente, en prueba') +
    k('Territorio', S.f.dep ? esc(nomDep(S.f.dep)) : fN(Object.keys(deps).filter(function (k) { return k !== 'CO-DC'; }).length) + '<small style="font-size:14px;color:var(--dim)">/' + fN(nDep) + '</small>', S.f.dep ? 'filtro activo' : 'departamentos con noticias · ' + fN(tot.medios || 0) + ' medios') +
    '</div>';
  // Tarjetas de grupo.
  var tarjetas = grupos.map(function (x) {
    var c = x.c, col = COLG[x.g] || 'var(--acc)';
    return '<button type="button" class="r14c' + (x.g === S.gSel ? ' on' : '') + (x.act ? '' : ' off') + '" data-g14="' + esc(x.g) + '" style="--c:' + col + '" aria-pressed="' + (x.g === S.gSel) + '">' +
      '<div class="t"><span><i></i>' + esc(x.g) + '</span><span style="font-size:12px;font-weight:600">' + cambioTxt14(c.n, c.np) + '</span></div>' +
      '<div class="n">' + fN(c.n) + '<small>noticias</small></div>' +
      '<div class="m"><span class="ne">' + fN(c.neg) + ' desfavorables</span><span class="po">' + fN(c.pos) + ' favorables</span><span class="gr">' + fN(c.gr) + ' graves</span></div>' +
      spark14('grupo', x.g, col) + '<div class="pr">' + pronTxt14('grupo', x.g) + '</div></button>';
  }).join('');
  // Desglose del grupo elegido.
  var det = '';
  if (S.gSel) {
    var g = S.gSel, col = COLG[g] || 'var(--acc)', cg = grupos.filter(function (x) { return x.g === g; })[0].c;
    det = '<section class="r14d" id="r14d" style="--c:' + col + '"><div class="cab"><h3>' + esc(g) + '</h3><span>' + fN(cg.n) + ' noticias · ' + fN(cg.gr) + ' graves · ' + fN(cg.neg) + ' desfavorables · ' + fN(cg.pos) + ' favorables</span></div>' +
      '<div class="r14row"><div class="r14b"><h4>Temas y subtemas</h4>' + tablaTemas14(g, F, ctx) + '</div>' +
      '<div class="r14b"><h4>Tendencia y pronóstico · todo el país</h4>' + grafico14('grupo', g, col) + '</div></div>' +
      (GRUPO_HECHOS14[g] ? '<div style="margin-bottom:16px">' + hechos14(g) + '</div>' : '') +
      (g === 'Seguridad y paz' ? oficial14() : '') +
      '<div class="r14row"><div class="r14b"><h4>Fuente · las noticias de ' + esc(g) + '</h4>' + fuente14(g, F) + '</div>' +
      '<div class="r14b"><h4>Dónde pasa</h4>' + mapa14(g, F) + '</div></div></section>';
  }
  return '<div class="r14">' + selPer() + '<h2>' + frase + '</h2>' + kpis +
    '<div class="r14sh"><h3>Por grupos</h3><span>Toca un grupo para ver sus temas, sus hechos, su tendencia y sus noticias</span></div>' +
    '<div class="r14g">' + tarjetas + '</div>' + det + '</div>';
};
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;

document.addEventListener('click', function (e) {
  var c = e.target.closest && e.target.closest('[data-g14]');
  if (c) {
    e.preventDefault(); S.gSel = c.getAttribute('data-g14'); pintar();
    var d = document.getElementById('r14d'); if (d) try { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { /* sin desplazamiento */ }
    return;
  }
  var n = e.target.closest && e.target.closest('[data-n14]');
  if (n) {
    e.preventDefault(); var g = n.getAttribute('data-n14');
    S.f.cats = GRUPOS[g].slice(); S.vista = 'noticias'; window.scrollTo(0, 0); pintar();
  }
});

/* ---------------- Noticias: primero las historias con foto ---------------- */
fotosHTML = function (cur) {
  var hs = historias(cur);
  hs.forEach(function (h) { h.tu = Math.max.apply(null, h.rs.map(function (r) { return r.ts; })); h._f = fotoDe(h) ? 1 : 0; });
  hs.sort(function (a, b) { var ha = Math.floor(a.tu / (3 * H)), hb = Math.floor(b.tu / (3 * H)); return b._f - a._f || hb - ha || (b.medios * 2 + b.crit) - (a.medios * 2 + a.crit) || b.tu - a.tu; });
  var n = Math.min(hs.length, S.fotoN), conFoto = hs.filter(function (h) { return h._f; }).length;
  if (!hs.length) return '<div class="p v3vacio"><b>No hay noticias con estos filtros.</b></div>';
  var tarjetas = hs.slice(0, n).map(function (h, i) { return tarjetaFoto(h, i % 9 === 0 ? 'ancha' : ''); }).join('');
  return '<div class="v7head"><span>' + fN(hs.length) + ' historias · ' + fN(cur.length) + ' notas · ' + fN(conFoto) + ' con foto, que van primero</span></div>' +
    '<div class="v7grid">' + tarjetas + '</div>' + (hs.length > n ? '<div class="v7mas" id="v7mas">Cargando más…</div>' : '<div class="v5fin">Fin de las noticias de este periodo</div>');
};

/* ---------------- Lo más polémico: tono dividido o lenguaje de controversia ---------------- */
var RX_POL14 = /pol[eé]mic|controversi|critic|cr[ií]tica|rechaz|debate|denunci|esc[aá]ndalo|choque|enfrent|pelea|cuestion|pol[eé]mica|protest|pol[eé]mico|indignaci|reclam|acusa/i;
resumenNoticias = (function (prev) {
  return function (cur) {
    var html = prev.apply(this, arguments);
    if (!html || html.indexOf('Ninguna historia divide a los medios') < 0) return html;
    // Si ninguna historia tiene el tono dividido, se busca la más contada con lenguaje de controversia en sus titulares.
    var hs = historias(cur).filter(function (h) { return h.medios >= 2 && h.rs.some(function (r) { return RX_POL14.test(r.t); }); })
      .sort(function (a, b) { return b.medios - a.medios || b.crit - a.crit; });
    var h = hs[0];
    if (!h) return html.replace('Ninguna historia divide a los medios en este periodo.', 'Ninguna historia con tono dividido ni lenguaje de controversia contada por dos medios o más.');
    var r = h.rs.filter(function (x) { return RX_POL14.test(x.t); })[0] || h.r;
    var t = r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : esc(r.t);
    var card = '<div class="v5nc" style="--c:#A78BFA"><div class="e">Lo más polémico' + ayuda('La historia más contada cuyos titulares usan lenguaje de controversia: críticas, rechazo, denuncias o debate. No juzga quién tiene razón.') + '</div><div class="t">' + t + '</div><div class="m"><span class="dot" style="--c:' + COL[r.cat] + '"></span>' + esc(corto(r.cat)) + ' · ' + fN(h.medios) + ' medios · lenguaje de controversia</div></div>';
    return html.replace(/<div class="v5nc vac" style="--c:#A78BFA">[\s\S]*?<\/p><\/div>/, card);
  };
})(resumenNoticias);
