/* ====================== v16 · Resumen único y Territorio con filtros ======================
   1. Territorio responde a sus propios filtros: periodo, tema, departamento, municipio y solo graves.
      Sin departamento elegido muestra el país completo; con municipio muestra la ficha del municipio.
   2. Tendencias y pronóstico y Territorio pasan a ser secciones del Resumen: una sola página que va
      de lo general a lo particular. Los enlaces viejos a esas pestañas llevan a su sección.
*/
S.t16g = null;      // grupo de temas elegido dentro de Territorio
S.t16grav = false;  // solo noticias graves en Territorio
var HS16 = [6, 12, 24, 48];

(function () {
  var css = '' +
    '.r16nav{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 16px}.r16nav button{font:600 12.5px var(--sans);border:1px solid var(--line);background:var(--panel);color:var(--dim);border-radius:999px;padding:7px 12px;cursor:pointer}' +
    '.r16nav button:hover{color:var(--ink);border-color:var(--acc)}' +
    '.r16sec{margin-top:34px;padding-top:22px;border-top:1px solid var(--line);scroll-margin-top:84px}' +
    '.r16sec>h2{font:800 22px/1.2 var(--sans);color:var(--ink);margin:0 0 4px}.r16sec>p.lead{color:var(--dim);font-size:13.5px;margin:0 0 14px;max-width:780px;line-height:1.5}' +
    '.t16f{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin:0 0 16px;display:grid;gap:10px}' +
    '.t16r{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}.t16r .lb{font:700 10.5px var(--sans);letter-spacing:.05em;text-transform:uppercase;color:var(--mute);min-width:88px}' +
    '.t16ch{display:flex;flex-wrap:wrap;gap:6px}.t16ch button{font:600 12.5px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--dim);border-radius:999px;padding:6px 11px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}' +
    '.t16ch button i{width:8px;height:8px;border-radius:50%;background:var(--c,var(--acc))}.t16ch button small{font-weight:500;opacity:.75}' +
    '.t16ch button.on{color:var(--ink);border-color:var(--c,var(--acc));box-shadow:0 0 0 1px var(--c,var(--acc)) inset}' +
    '.t16sel{display:flex;flex-wrap:wrap;gap:10px;align-items:end}.t16sel label{display:flex;flex-direction:column;gap:4px;min-width:200px;flex:1 1 200px;max-width:320px}' +
    '.t16sel select{font:500 13px var(--sans);background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px 10px;min-height:38px}' +
    '.t16sel select:focus{outline:2px solid var(--acc);outline-offset:1px}' +
    '.t16tg{font:600 12.5px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--dim);border-radius:10px;padding:9px 12px;cursor:pointer;min-height:38px}.t16tg.on{color:var(--ink);border-color:var(--neg);box-shadow:0 0 0 1px var(--neg) inset}' +
    '.t16x{font:600 12.5px var(--sans);border:0;background:none;color:var(--acc);cursor:pointer;padding:9px 4px;min-height:38px}' +
    '.t16act{font-size:12.5px;color:var(--dim)}.t16act b{color:var(--ink)}' +
    '@media (max-width:560px){.t16r .lb{min-width:0;width:100%}.t16sel label{max-width:none}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* ---------------- Territorio ---------------- */
function filasTer16(sinGrupo) {
  // El mapa y la lista muestran siempre el país: departamento y municipio son la selección, no un recorte del mapa.
  var dm = S.f.dep, mm = S.f.mun; S.f.dep = null; S.f.mun = null;
  var cur; try { cur = ventana(S.f.h); } finally { S.f.dep = dm; S.f.mun = mm; }
  return cur.filter(function (r) { return (sinGrupo || !S.t16g || GRUPO_DE[r.cat] === S.t16g) && (!S.t16grav || r.crit >= 4); });
}
function munValido16(r) { return r.ciu && r.ciu !== 'Sin ciudad' && r.ciu !== 'Sin dato'; }
function barraTer16(cur) {
  var gr = cnt(filasTer16(true).filter(function (r) { return r.amb === 'Regional'; }), function (r) { return GRUPO_DE[r.cat]; });
  var ordenG = (typeof GRUPO_ORDEN !== 'undefined' ? GRUPO_ORDEN : Object.keys(GRUPOS));
  var chips = '<button type="button" data-t16g="" class="' + (S.t16g ? '' : 'on') + '" style="--c:var(--acc)"><i></i>Todos los temas</button>' +
    ordenG.map(function (g) { return '<button type="button" data-t16g="' + esc(g) + '" class="' + (S.t16g === g ? 'on' : '') + '" style="--c:' + COLG[g] + '"><i></i>' + esc(g) + '<small>' + fN(gr[g] || 0) + '</small></button>'; }).join('');
  var per = HS16.map(function (h) { return '<button type="button" data-t16h="' + h + '" class="' + (S.f.h === h ? 'on' : '') + '">' + (h === 24 ? 'Último día' : h === 48 ? '2 días' : h + ' horas') + '</button>'; }).join('');
  var reg = cur.filter(function (r) { return r.amb === 'Regional' && r.iso && DEPTO[r.iso]; });
  var cd = cnt(reg, function (r) { return r.iso; });
  var deps = Object.keys(DEPTO).sort(function (a, b) { return DEPTO[a].localeCompare(DEPTO[b]); });
  var selDep = '<select data-t16dep aria-label="Departamento"><option value="">Todo el país</option>' + deps.map(function (k) { return '<option value="' + k + '"' + (S.f.dep === k ? ' selected' : '') + '>' + esc(DEPTO[k]) + ' (' + fN(cd[k] || 0) + ')</option>'; }).join('') + '</select>';
  var mus = top(cnt(reg.filter(function (r) { return munValido16(r) && (!S.f.dep || r.iso === S.f.dep); }), function (r) { return r.ciu; }), 120);
  if (S.f.mun && !mus.some(function (x) { return x[0] === S.f.mun; })) mus.unshift([S.f.mun, 0]);
  var selMun = '<select data-t16mun aria-label="Municipio"><option value="">' + (S.f.dep ? 'Todo ' + esc(DEPTO[S.f.dep]) : 'Todos los municipios') + '</option>' + mus.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (S.f.mun === x[0] ? ' selected' : '') + '>' + esc(x[0]) + ' (' + fN(x[1]) + ')</option>'; }).join('') + '</select>';
  var activos = [];
  if (S.t16g) activos.push(esc(S.t16g)); if (S.f.dep) activos.push(esc(DEPTO[S.f.dep])); if (S.f.mun && (!S.f.dep || DEPTO[S.f.dep].indexOf(S.f.mun) !== 0)) activos.push(esc(S.f.mun)); if (S.t16grav) activos.push('solo graves');
  return '<div class="t16f" role="group" aria-label="Filtros de Territorio">' +
    '<div class="t16r"><span class="lb">Periodo</span><span class="seg v3seg">' + per + '</span>' + (activos.length ? '<span class="t16act">Filtrando: <b>' + activos.join(' · ') + '</b></span>' : '') + '</div>' +
    '<div class="t16r"><span class="lb">Tema</span><div class="t16ch">' + chips + '</div></div>' +
    '<div class="t16r"><span class="lb">Lugar</span><div class="t16sel"><label>' + selDep + '</label><label>' + selMun + '</label>' +
    '<button type="button" class="t16tg' + (S.t16grav ? ' on' : '') + '" data-t16grav aria-pressed="' + S.t16grav + '">Solo graves</button>' +
    (activos.length ? '<button type="button" class="t16x" data-t16x>Quitar filtros</button>' : '') + '</div></div></div>';
}
function territorio16(X) {
  cargarPred();
  var cur = filasTer16(), met = S.tMet || 'n', ag = datosDep9(cur), todosN = 0;
  Object.keys(ag).forEach(function (k) { todosN += ag[k].n; });
  // Un municipio que no es del departamento elegido deja de aplicar.
  if (S.f.mun && S.f.dep && !cur.some(function (r) { return r.iso === S.f.dep && r.ciu === S.f.mun; }) && cur.some(function (r) { return r.ciu === S.f.mun; })) S.f.mun = null;
  var sel = S.f.dep && DEPTO[S.f.dep] ? S.f.dep : null;
  var lista = Object.keys(DEPTO).map(function (k) { return { iso: k, a: ag[k], v: valorMet9(ag[k], met) }; });
  lista.sort(function (a, b) { if (a.v == null && b.v == null) return DEPTO[a.iso].localeCompare(DEPTO[b.iso]); if (a.v == null) return 1; if (b.v == null) return -1; return b.v - a.v; });
  var conN = Object.keys(ag).length, orden = Object.keys(ag).sort(function (a, b) { return ag[b].n - ag[a].n; });
  var fr;
  if (!conN) fr = 'No hay noticias regionales en ' + periodoTxt(S.f.h) + ' con estos filtros.';
  else if (S.f.mun) {
    var nm = cur.filter(function (r) { return r.ciu === S.f.mun && (!sel || r.iso === sel); }).length;
    fr = '<b>' + esc(S.f.mun) + '</b> tiene ' + fN(nm) + (nm === 1 ? ' noticia' : ' noticias') + ' en ' + periodoTxt(S.f.h) + '.';
  } else if (sel) {
    var a0 = ag[sel] || { n: 0, g: 0 };
    fr = '<b>' + esc(nomDep(sel)) + '</b> suma ' + fN(a0.n) + ' noticias regionales, el ' + fN(todosN ? Math.round(a0.n / todosN * 1000) / 10 : 0) + ' % del país' + (a0.n ? ', y ' + fN(Math.round(a0.g / a0.n * 100)) + ' % son graves.' : '.');
  } else {
    var t0 = orden[0], sh = todosN ? ag[t0].n / todosN * 100 : 0;
    fr = fN(conN) + ' departamentos tienen noticias regionales en ' + periodoTxt(S.f.h) + '. <b>' + esc(nomDep(t0)) + '</b> concentra el ' + fN(Math.round(sh)) + ' %.';
    var gv = orden.filter(function (k) { return ag[k].n >= 8; }).sort(function (a, b) { return ag[b].g / ag[b].n - ag[a].g / ag[a].n; })[0];
    if (gv && ag[gv].g) fr += ' La mayor proporción de graves está en <b>' + esc(nomDep(gv)) + '</b> (' + fN(Math.round(ag[gv].g / ag[gv].n * 100)) + ' %).';
  }
  var selMet = '<span class="seg v3seg" role="group" aria-label="Colorear el mapa por">' + MET9.map(function (m) { return '<button type="button" data-t9m="' + m[0] + '" class="' + (m[0] === met ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</span>';
  var fmtV = function (x) { if (x.v == null) return x.a ? 'pocas' : '0'; return met === 'n' ? fN(x.v) : fN(Math.round(x.v)) + ' %'; };
  var mxv = Math.max.apply(null, lista.map(function (x) { return x.v == null ? 0 : Math.abs(x.v); }).concat([1]));
  var filasDep = lista.map(function (x) {
    var w = x.v == null ? 0 : Math.abs(x.v) / mxv * 100, col = met === 'g' ? EST9.serio : 'var(--acc)';
    return '<button type="button" class="d9' + (x.iso === sel ? ' on' : '') + (x.a ? '' : ' cero') + '" data-t16d="' + x.iso + '"><span class="n">' + esc(nomDep(x.iso)) + '</span><span class="b"><i style="width:' + w.toFixed(1) + '%;background:' + col + '"></i></span><span class="v">' + fmtV(x) + '</span></button>';
  }).join('');
  var altoMapa = window.innerWidth < 760 ? 380 : Math.min(560, Math.max(440, Math.round(window.innerHeight * .62)));
  var html = barraTer16(cur) + frase(fr, cap(periodoTxt(S.f.h)) + ' · toca un departamento en el mapa o en la lista para filtrar') +
    '<div class="grid t9fila"><div class="p c7 t9mapa"><h3>Mapa de noticias<span class="sub">Colorear por ' + selMet + '</span></h3>' + reg('tm9', 0, altoMapa, function (c, w, hh, T) { return dMapa9(c, w, hh, T, ag, aggCiu(sel ? cur.filter(function (r) { return r.iso === sel; }) : cur), sel, met); }, TD) + '</div>' +
    '<div class="p c5 t9lista"><h3>Los ' + Object.keys(DEPTO).length + ' departamentos<span class="sub">' + fN(conN) + ' con noticias · toca uno para filtrar</span></h3><div class="d9s" style="max-height:' + (altoMapa + 10) + 'px">' + filasDep + '</div></div></div>';

  // Recorte según la selección: país, departamento o municipio.
  var reg2 = cur.filter(function (r) { return r.amb === 'Regional' && r.iso && DEPTO[r.iso]; });
  var rs = sel ? reg2.filter(function (r) { return r.iso === sel; }) : reg2;
  if (S.f.mun) rs = rs.filter(function (r) { return r.ciu === S.f.mun; });
  var nomSel = S.f.mun ? S.f.mun + (sel && nomDep(sel).indexOf(S.f.mun) !== 0 ? ', ' + nomDep(sel) : '') : sel ? nomDep(sel) : 'Colombia';
  var n = rs.length, g = rs.filter(function (r) { return r.crit >= 4; }).length, pos = rs.filter(function (r) { return r.sent > 0; }).length, neg = rs.filter(function (r) { return r.sent < 0; }).length;
  var gP = reg2.length ? reg2.filter(function (r) { return r.crit >= 4; }).length / reg2.length * 100 : 0;
  var medios = Object.keys(cnt(rs, function (r) { return r.src; })).length;
  var k4 = S.f.mun ? miniK9('Medios', fN(medios), 'que reportan aquí')
    : sel ? miniK9('Municipios', fN(Object.keys(cnt(rs.filter(munValido16), function (r) { return r.ciu; })).length), 'con noticias')
      : miniK9('Departamentos', fN(conN), 'con noticias regionales');
  var ficha = '<div class="p t9ficha"><h3>' + esc(nomSel) + '<span class="sub">' + fN(n) + ' noticias regionales en el periodo</span></h3>' +
    '<div class="k9s">' + miniK9('Noticias', fN(n), sel || S.f.mun ? (todosN ? fN(Math.round(n / todosN * 1000) / 10) + ' % del país' : '—') : 'regionales del país') +
    miniK9('Graves', n ? fN(Math.round(g / n * 100)) + ' %' : '—', sel || S.f.mun ? 'país ' + fN(Math.round(gP)) + ' %' : fN(g) + ' noticias de nivel 4 o 5') +
    miniK9('Tono', n ? balTxt(Math.round((pos - neg) / n * 100)) : '—', fN(pos) + ' favorables · ' + fN(neg) + ' desfavorables') + k4 + '</div>';
  var temas = S.t16g ? top(cnt(rs, function (r) { return r.sub; }), 7).map(function (x) { return { l: x[0], v: x[1], c: COLG[S.t16g] }; })
    : top(cnt(rs, function (r) { return GRUPO_DE[r.cat]; }), 8).map(function (x) { return { l: x[0], v: x[1], c: COLG[x[0]] }; });
  if (temas.length) ficha += '<h4 class="v3h4">' + (S.t16g ? 'Subtemas de ' + esc(S.t16g) : 'Temas') + '</h4>' + barras(temas);
  var s = sel ? serieDe('depto', sel) : null, pr = sel ? pronDe('depto', sel) : null;
  if (!S.f.mun && s && pr) ficha += '<h4 class="v3h4">Noticias por día · últimos ' + fN(rangoN()) + ' y próximos 7 ' + selRango() + '</h4>' + reg('tdp9', 0, 150, function (c, w, hh, T) { var N = rangoN(); return dPron(c, w, hh, T, { real: ult(s.v, N), fechas: ult(P().fechas, N), fut: pr.futuro }); });
  ficha += '</div>';
  var munis = '';
  if (!S.f.mun) {
    var mu = top(cnt(rs.filter(munValido16), function (r) { return r.ciu + '|' + r.iso; }), 8);
    if (mu.length) munis = '<div class="p t9muni"><h3>Municipios con más noticias<span class="sub">' + (sel ? 'en ' + esc(nomDep(sel)) : 'en todo el país') + ' · toca uno para filtrar</span></h3>' +
      barras(mu.map(function (x) { var p = x[0].split('|'), gr = rs.filter(function (r) { return r.ciu === p[0] && r.iso === p[1] && r.crit >= 4; }).length;
        return { l: p[0] + (sel ? '' : ', ' + nomDep(p[1])), v: x[1], c: 'var(--acc)', attr: 'data-t16m="' + esc(p[0]) + '" data-t16md="' + esc(p[1]) + '"', extra: '<span class="t">' + (gr ? fN(gr) + ' graves' : '') + '</span>' }; })) + '</div>';
  }
  var ls = titulares(rs, munis ? 10 : 8);
  var noticias = '<div class="p t9not"><h3>Noticias de ' + esc(nomSel) + '<span class="sub">una fila por historia, primero las más graves</span></h3>' +
    (ls.length ? titularesHTML(ls, true) : '<p class="nota">No hay noticias con estos filtros. Quita un filtro o amplía el periodo.</p>') +
    (rs.length > ls.length ? '<a href="#" class="v3mas" data-t16ver="1">Ver las ' + fN(rs.length) + ' noticias de ' + esc(nomSel) + ' →</a>' : '') + '</div>';
  return html + '<div class="grid t9fila"><div class="c5 t9col">' + ficha + munis + '</div><div class="c7 t9col">' + noticias + '</div></div>';
}
VISTAS.territorio = territorio16;
NOAPLICA9.territorio = [];

/* ---------------- Resumen con secciones ---------------- */
TABS = TABS.filter(function (t) { return t[0] !== 'tendencias' && t[0] !== 'territorio'; });
(function () {
  var prev = VISTAS.hoy;
  VISTAS.hoy = function (X) {
    var h = prev.apply(this, arguments), ten = '', ter = '';
    try { ten = VISTAS.tendencias(X); } catch (e) { reportarError('r16-ten', e); ten = '<p class="nota">No se pudo armar esta sección.</p>'; }
    try { ter = territorio16(X); } catch (e) { reportarError('r16-ter', e); ter = '<p class="nota">No se pudo armar esta sección.</p>'; }
    var nav = '<nav class="r16nav" aria-label="Secciones del resumen"><button type="button" data-r16ir="r16ten">Tendencias y pronóstico</button><button type="button" data-r16ir="r16ter">Territorio</button><button type="button" data-tab="secop">Ofertas SECOP</button><button type="button" data-tab="noticias">Noticias</button></nav>';
    // La navegación va justo después de las cifras generales: primero lo macro, después el detalle.
    var i = h.indexOf('<div class="r14sh"><h3>Por grupos'); if (i < 0) i = h.indexOf('<div class="r14g'); if (i < 0) i = 0;
    h = h.slice(0, i) + nav + h.slice(i);
    return h +
      '<section class="r16sec" id="r16ten"><h2>Tendencias y pronóstico</h2><p class="lead">Cómo se mueven los temas en el histórico diario y lo que se espera para los próximos 7 días. Esta sección usa los temas y el departamento de los filtros.</p>' + ten + '</section>' +
      '<section class="r16sec" id="r16ter"><h2>Territorio</h2><p class="lead">Dónde pasan las noticias regionales. Filtra por periodo, tema, departamento, municipio o solo graves: el mapa, la ficha y las noticias responden a la vez.</p>' + ter + '</section>';
  };
  VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;
})();
function ir16(id) {
  setTimeout(function () { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30);
}
// Quien pida las pestañas viejas llega a su sección del Resumen.
(function () {
  var _p = pintar;
  pintar = function () {
    var dest = null;
    if (S.vista === 'tendencias' || S.vista === 'territorio') { dest = S.vista === 'tendencias' ? 'r16ten' : 'r16ter'; S.vista = 'hoy'; }
    var r = _p.apply(this, arguments);
    if (dest) ir16(dest);
    return r;
  };
})();

/* ---------------- eventos ---------------- */
document.addEventListener('click', function (e) {
  var t = e.target; if (!t || !t.closest) return;
  var b;
  if ((b = t.closest('[data-tab="tendencias"],[data-tab="territorio"]'))) { e.preventDefault(); e.stopPropagation(); S.vista = 'hoy'; pintar(); ir16(b.dataset.tab === 'tendencias' ? 'r16ten' : 'r16ter'); return; }
  if ((b = t.closest('[data-r16ir]'))) { e.preventDefault(); ir16(b.dataset.r16ir); return; }
  if ((b = t.closest('[data-v3d]'))) { e.preventDefault(); e.stopPropagation(); var d = b.dataset.v3d; S.f.dep = S.f.dep === d ? null : d; S.f.mun = null; S.vista = 'hoy'; pintar(); ir16('r16ter'); return; }
  if ((b = t.closest('[data-v3t]'))) { e.preventDefault(); e.stopPropagation(); S.tSel = b.dataset.v3t; S.vista = 'hoy'; pintar(); ir16('r16ten'); return; }
  if ((b = t.closest('[data-t16d]'))) { e.preventDefault(); var dd = b.dataset.t16d; S.f.dep = S.f.dep === dd ? null : dd; S.f.mun = null; pintar(); return; }
  if ((b = t.closest('[data-t16m]'))) { e.preventDefault(); S.f.dep = b.dataset.t16md || S.f.dep; S.f.mun = b.dataset.t16m; pintar(); return; }
  if ((b = t.closest('[data-t16g]'))) { e.preventDefault(); S.t16g = b.dataset.t16g || null; pintar(); return; }
  if ((b = t.closest('[data-t16h]'))) { e.preventDefault(); S.f.h = Number(b.dataset.t16h); asegurar(S.f.h).then(pintar); return; }
  if (t.closest('[data-t16grav]')) { e.preventDefault(); S.t16grav = !S.t16grav; pintar(); return; }
  if (t.closest('[data-t16x]')) { e.preventDefault(); S.t16g = null; S.t16grav = false; S.f.dep = null; S.f.mun = null; pintar(); return; }
  if (t.closest('[data-t16ver]')) { e.preventDefault(); S.vista = 'noticias'; window.scrollTo(0, 0); pintar(); return; }
}, true);
document.addEventListener('change', function (e) {
  var s = e.target; if (!s || !s.matches) return;
  if (s.matches('[data-t16dep]')) { S.f.dep = s.value || null; S.f.mun = null; pintar(); }
  else if (s.matches('[data-t16mun]')) {
    S.f.mun = s.value || null;
    if (S.f.mun && !S.f.dep) { var r = S.rows.filter(function (x) { return x.ciu === S.f.mun && x.iso; })[0]; if (r) S.f.dep = r.iso; }
    pintar();
  }
});
