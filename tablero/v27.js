/* ================= v0.56 · SECOP con el mismo panel de filtros, buscador general y pestañas por tema ================= */
/* Los filtros del panel mandan en todas las vistas: el departamento es uno solo para noticias y SECOP.
   En las vistas SECOP el panel cambia sus campos por los de contratación; los de noticias se ocultan. */

/* ---------------- pestañas: primero noticias, después SECOP ---------------- */
TABS = [['hoy', 'Gráficos noticias'], ['resumen', 'Resúmenes'], ['noticias', 'Noticias'], ['secopres', 'Gráficos SECOP'], ['secop', 'Ofertas SECOP']].concat(ADMIN ? [['accesos', 'Accesos']] : []);
VISTA_NOM.hoy = 'Gráficos noticias'; VISTA_NOM.secopres = 'Gráficos SECOP';
ABRE22.hoy = 'Gráficos noticias'; ABRE22.secopres = 'Gráficos SECOP';
DESPUES.push(function () {
  var n = { hoy: 'Gráficos', secopres: 'Gráf. SECOP', secop: 'Ofertas' };
  Object.keys(n).forEach(function (k) { var b = document.querySelector('#bnav [data-tab="' + k + '"] span'); if (b) b.textContent = n[k]; });
});

/* ---------------- valores sin decimales que confundan ---------------- */
plata15 = function (v) {
  if (!(v > 0)) return 'Sin valor publicado';
  if (v >= 1e12) { var b = v / 1e12; return '$' + (b >= 10 ? fN(Math.round(b)) : b.toFixed(1).replace('.', ',').replace(',0', '')) + ' billones'; }
  if (v >= 1e7) return '$' + fN(Math.round(v / 1e6)) + ' millones';
  return '$' + fN(Math.round(v));
};

/* ---------------- un proceso, un sector: igual en Ofertas y en Gráficos SECOP ---------------- */
pasa15 = (function (prev) {
  return function (f, F, sin) {
    if (sin !== 'sec' && F.sec.length && F.sec.indexOf(sector21(f)) < 0) return false;
    var G = {}; Object.keys(F).forEach(function (k) { G[k] = F[k]; }); G.sec = [];
    return prev(f, G, sin);
  };
})(pasa15);

/* ---------------- departamento compartido ---------------- */
function norm27(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/d\.c\.?|distrito capital de/g, '').trim(); }
function depSecop27(code) {
  if (!code) return '';
  var n = norm27(DEPTO[code]), hit = contar15(SC15.filas, 'dep').filter(function (x) { var m = norm27(x[0]); return m === n || m.indexOf(n) === 0 || n.indexOf(m) === 0; })[0];
  return hit ? hit[0] : DEPTO[code];
}
function depCodigo27(nom) {
  var n = norm27(nom); return Object.keys(DEPTO).filter(function (k) { var m = norm27(DEPTO[k]); return m === n || m.indexOf(n) === 0 || n.indexOf(m) === 0; })[0] || null;
}
function sync27() { if (SC15.estado === 'listo') SC15.f.dep = depSecop27(S.f.dep); }
function esSecop27() { return S.vista === 'secop' || S.vista === 'secopres'; }

(function () {
  var css = '' +
    'html body[data-v="secop"] #barra,html body[data-v="secopres"] #barra{display:block}' +
    'body[data-v="secop"] #barra .grp:not(.s27):not(:has(#sdep)),body[data-v="secopres"] #barra .grp:not(.s27):not(:has(#sdep)){display:none!important}' +
    'body:not([data-v="secop"]):not([data-v="secopres"]) #barra .s27{display:none!important}' +
    '@media (min-width:761px){body[data-v="secop"]:not(.lat):not(.fpleg) #barra,body[data-v="secopres"]:not(.lat):not(.fpleg) #barra{grid-template-columns:repeat(4,minmax(0,1fr))!important}}' +
    /* buscador general */
    '.bs27{position:relative;width:100%;margin:8px 0 4px}@media (min-width:761px){.cuerpo{position:relative}.bs27{position:absolute;top:12px;right:clamp(16px,1.6vw,32px);width:min(360px,30vw);margin:0;z-index:30}.tabs{margin-right:min(376px,34vw)}}.bs27 input{width:100%;box-sizing:border-box;height:38px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:500 14px var(--sans);padding:0 12px 0 34px}.bs27 input:focus{outline:2px solid var(--acc);outline-offset:1px}' +
    '.bs27 svg{position:absolute;left:11px;top:11px;width:16px;height:16px;color:var(--dim);pointer-events:none}' +
    '.bs27 .rs27{position:absolute;right:0;top:44px;width:min(560px,92vw);max-height:70vh;overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:10px;box-shadow:0 20px 50px rgba(0,0,0,.35);z-index:60;padding:6px 0}' +
    '.rs27 h5{margin:8px 14px 4px;font:700 12px var(--sans);color:var(--dim)}.rs27 button,.rs27 a{display:block;width:100%;box-sizing:border-box;text-align:left;background:none;border:0;padding:8px 14px;color:var(--ink);font:500 14px/1.4 var(--sans);text-decoration:none;cursor:pointer}' +
    '.rs27 button:hover,.rs27 a:hover,.rs27 .on{background:var(--panel2)}.rs27 small{display:block;color:var(--dim);font-size:12.5px}.rs27 p{margin:10px 14px;color:var(--dim);font-size:13.5px}' +
    '@media (max-width:760px){.bs27 input{height:44px;font-size:16px}.bs27 .rs27{left:0;right:auto;width:100%}}' +
    /* tabla de ofertas con su propio scroll */
    '.tb27{max-height:calc(100vh - 230px);min-height:360px;overflow:auto;border-top:1px solid var(--line);margin:0 -22px -20px;overscroll-behavior:contain}' +
    '.tb27 .fi27{display:grid;grid-template-columns:150px minmax(0,1fr) 170px 120px;gap:16px;align-items:center;padding:12px 22px;border-bottom:1px solid var(--line2)}' +
    '.tb27 .ca27{position:sticky;top:0;z-index:2;background:var(--panel2);font:700 12px var(--sans);color:var(--dim);padding-top:9px;padding-bottom:9px}' +
    '.fi27 .ci27 b{display:block;font:700 13.5px var(--sans);color:var(--ink)}.fi27 .ci27.ur b{color:var(--neg)}.fi27 .ci27 span{font-size:12px;color:var(--dim)}' +
    '.fi27 h4{margin:0;font:600 14.5px/1.42 var(--sans);color:var(--ink)}.fi27 .me27{margin-top:3px;font-size:12.5px;color:var(--dim);line-height:1.45}.fi27 .me27 b{color:var(--ink);font-weight:600}' +
    '.fi27 .va27{text-align:right;font:800 15.5px var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.fi27 .va27 small{display:block;font:500 11.5px var(--sans);color:var(--dim)}' +
    '.fi27 a.ir27{justify-self:end;font:700 13px var(--sans);color:#04121A;background:var(--acc);border-radius:8px;padding:9px 12px;text-decoration:none;white-space:nowrap}' +
    '.lh27{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;margin-bottom:12px}.lh27 h3{margin:0!important}.lh27 p{margin:2px 0 0;font:400 13px var(--sans);color:var(--dim)}' +
    '.lh27 .bo24 select{height:38px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);font:600 13px var(--sans);padding:0 10px}' +
    '@media (max-width:900px){.tb27 .fi27{grid-template-columns:minmax(0,1fr) auto;gap:6px 12px}.tb27 .ca27{display:none}.fi27 .ci27{grid-column:1/-1;display:flex;gap:8px;align-items:baseline}.fi27 .ci27 b{display:inline}.fi27 > div:nth-child(2){grid-column:1/-1}.fi27 .va27{text-align:left}.tb27{max-height:75vh;margin:0 -16px -16px}.tb27 .fi27{padding:12px 16px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* El panel lateral también se queda al lado en las vistas SECOP. */
aplicar22 = function () {
  var v = guarda22('rc_dis') === 'v', b = document.body;
  b.classList.toggle('lat', v && !movil() && !b.classList.contains('fpleg') && ['hoy', 'resumen', 'noticias', 'secop', 'secopres'].indexOf(S.vista) >= 0);
  $$('#fdis button').forEach(function (x) { x.classList.toggle('on', (x.dataset.dis === 'v') === v); });
};

/* ---------------- campos SECOP dentro del panel de filtros ---------------- */
var CAMPOS27 = [['sec', 'Sector'], ['q', 'Palabras clave'], ['ent', 'Entidad o NIT'], ['mod', 'Modalidad'], ['tipo', 'Tipo de contrato'], ['val', 'Valor base'], ['cie', 'Cierre de ofertas']];
function campos27() {
  var b = document.getElementById('barra'); if (!b || document.getElementById('s27sec')) return;
  var h = CAMPOS27.map(function (c) {
    var id = 's27' + c[0];
    return '<div class="grp s27"><label for="' + id + '">' + c[1] + '</label>' + (c[0] === 'q' || c[0] === 'ent'
      ? '<input class="bus" id="' + id + '" type="search" maxlength="80" autocomplete="off" placeholder="' + (c[0] === 'q' ? 'Ej.: vigilancia, software' : 'Ej.: Alcaldía de Medellín') + '">'
      : '<select class="sel" id="' + id + '" data-s27="' + c[0] + '"></select>') + '</div>';
  }).join('');
  var sd = document.getElementById('sd'); if (sd) sd.insertAdjacentHTML('beforebegin', h); else b.insertAdjacentHTML('beforeend', h);
}
function opc27(lista, val, todos, n0) {
  return '<option value="">' + todos + (n0 != null ? ' (' + fN(n0) + ')' : '') + '</option>' + lista.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === val ? ' selected' : '') + '>' + esc(x[2] || x[0]) + (x[1] != null ? ' (' + fN(x[1]) + ')' : '') + '</option>'; }).join('');
}
function llenar27() {
  campos27(); if (!esSecop27() || SC15.estado !== 'listo') return;
  var F = SC15.f, set = function (id, h) { var e = document.getElementById(id); if (e && document.activeElement !== e) e.innerHTML = h; };
  var bs = filtrar15('sec'), cs = cnt(bs, sector21);
  set('s27sec', opc27(SECT15.map(function (s) { return [s.k, cs[s.k] || 0, s.n]; }).concat([['otros', cs.otros || 0, 'Otros sectores']]), F.sec[0] || '', 'Todos los sectores', bs.length));
  set('s27mod', opc27(contar15(filtrar15('mod'), 'mod').map(function (x) { return [x[0], x[1], modL26(x[0])]; }), F.mod, 'Todas'));
  set('s27tipo', opc27(contar15(filtrar15('tipo'), 'tipo'), F.tipo, 'Todos'));
  set('s27val', opc27(VAL15.slice(1).map(function (x) { return [x[0], null, x[1]]; }), F.val, 'Cualquier valor'));
  set('s27cie', opc27(CIE15.slice(1).map(function (x) { return [x[0], null, x[1]]; }), F.cie, 'Cualquier fecha'));
  ['q', 'ent'].forEach(function (k) { var e = document.getElementById('s27' + k); if (e && document.activeElement !== e) e.value = F[k] || ''; });
}
DESPUES.push(llenar27);
resumenFiltros = (function (prev) {
  return function () {
    prev(); if (!esSecop27()) return;
    var r = document.getElementById('fres'), F = SC15.f, o = []; if (!r) return;
    var ch = function (k, t) { o.push('<button type="button" data-q27="' + k + '" title="Quitar este filtro">' + esc(t) + ' <span aria-hidden="true">×</span></button>'); };
    if (S.f.dep) ch('dep', nomDep(S.f.dep)); if (F.sec.length) ch('sec', SECN26[F.sec[0]] || F.sec[0]); if (F.q) ch('q', 'Palabras: ' + F.q); if (F.ent) ch('ent', 'Entidad: ' + F.ent);
    if (F.mod) ch('mod', modL26(F.mod)); if (F.tipo) ch('tipo', F.tipo); if (F.val) ch('val', VAL15.filter(function (x) { return x[0] === F.val; })[0][1]); if (F.cie) ch('cie', CIE15.filter(function (x) { return x[0] === F.cie; })[0][1]);
    r.innerHTML = o.length ? o.join('') : '<span>Todo el país, todos los sectores</span>';
  };
})(resumenFiltros);
function poner27(k, v) {
  if (k === 'dep') { S.f.dep = v ? depCodigo27(v) : null; S.f.mun = null; }
  else if (k === 'sec') SC15.f.sec = v ? [v] : [];
  else SC15.f[k] = v || '';
  SC15.pag = 25; S.t27 = 0; pintar();
}
document.addEventListener('change', function (e) { var s = e.target && e.target.closest && e.target.closest('[data-s27]'); if (s) poner27(s.getAttribute('data-s27'), s.value); });
document.addEventListener('input', function (e) {
  var id = e.target && e.target.id; if (id !== 's27q' && id !== 's27ent') return;
  SC15.f[id === 's27q' ? 'q' : 'ent'] = String(e.target.value || '').slice(0, 80);
  clearTimeout(poner27.t); poner27.t = setTimeout(function () { S.t27 = 0; pintar(); }, 300);
});

/* ---------------- clics que ahora pasan por los filtros compartidos ---------------- */
window.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest) return;
  if (t.closest('#flimp') && SC15.f) { var o = SC15.f.ord; SC15.f = vacio15(); SC15.f.ord = o; return; }
  if ((b = t.closest('[data-q27]'))) { e.preventDefault(); e.stopPropagation(); poner27(b.getAttribute('data-q27'), ''); return; }
  if (!esSecop27()) return;
  if ((b = t.closest('[data-s20]'))) { e.preventDefault(); e.stopPropagation(); var k = b.getAttribute('data-s20'); poner27('sec', SC15.f.sec[0] === k ? '' : k); return; }
  if ((b = t.closest('[data-d26]'))) { e.preventDefault(); e.stopPropagation(); var d = b.getAttribute('data-d26'); poner27('dep', d && d !== SC15.f.dep ? d : ''); return; }
  if ((b = t.closest('[data-b27]'))) { e.preventDefault(); e.stopPropagation(); var p = b.getAttribute('data-b27').split('|'), cur = p[0] === 'dep' ? SC15.f.dep : SC15.f[p[0]]; poner27(p[0], cur === p[1] ? '' : p[1]); return; }
  if (t.closest('[data-v26]')) { e.preventDefault(); e.stopPropagation(); S.vista = 'secop'; S.t27 = 0; pintar(); window.scrollTo(0, 0); }
}, true);

/* ---------------- Ofertas SECOP ---------------- */
function sectores27(base) {
  var de = cnt(base, sector21), sk = SC15.f.sec[0] || '';
  var bot = function (k, n, c) { return '<button type="button" data-s20="' + k + '" class="' + (k === sk ? 'on' : '') + '" aria-pressed="' + (k === sk) + '"><span>' + esc(n) + '</span><small>' + fN(c) + '</small></button>'; };
  return '<div class="sx21" role="group" aria-label="Sector">' + bot('', 'Todos los sectores', base.length) + SECT15.map(function (x) { return bot(x.k, x.n, de[x.k] || 0); }).join('') + bot('otros', 'Otros sectores', de.otros || 0) + '</div>';
}
function fila27(f) {
  var h = (f.cie - now()) / 36e5, lugar = [f.ciu, f.dep].filter(function (x, i, a) { return x && x !== 'Sin departamento' && a.indexOf(x) === i; }).join(', ');
  return '<div class="fi27"><div class="ci27' + (h <= 48 ? ' ur' : '') + '"><b>' + esc(faltan15(f.cie)) + '</b><span>' + esc(fecha15(f.cie)) + '</span></div>' +
    '<div><h4>' + esc(titulo26(f)) + '</h4><div class="me27"><b>' + esc(f.ent) + '</b>' + (lugar ? ' · ' + esc(lugar) : '') + ' · ' + esc(modL26(f.mod)) + (f.tipo && f.tipo !== 'Otro' ? ' · ' + esc(f.tipo) : '') + ' · Ref. ' + esc(f.ref || f.id) + '</div></div>' +
    '<div class="va27">' + plata15(f.val) + (f.val > 0 ? '<small>valor base</small>' : '') + '</div>' +
    (f.url ? '<a class="ir27" href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">Ver en SECOP</a>' : '<span></span>') + '</div>';
}
VISTAS.secop = function () {
  secopCargar(); sync27();
  var cab = '<div class="cab19"><h2>Ofertas SECOP</h2><p>Procesos de contratación pública que hoy reciben ofertas. Usa el panel de filtros o toca un sector, un lugar o una modalidad.</p></div>';
  if (SC15.estado !== 'listo') return cab + '<div class="s15">' + resultados15() + '</div>';
  var F = SC15.f, rs = filtrar15(), t = now(), tot = SC15.filas.filter(function (f) { return f.cie > t; }).length;
  var d2 = rs.filter(function (f) { return f.cie - t <= 2 * 864e5; }).length, d7 = rs.filter(function (f) { return f.cie - t <= 7 * 864e5; }).length;
  var vs = rs.filter(function (f) { return f.val > 0; }), nEnt = Object.keys(cnt(rs, function (f) { return f.nit || f.ent; })).length;
  var q = function (n, x) { return '<div><b>' + n + '</b><span>' + x + '</span></div>'; };
  var tiles = '<section class="ca24 w12"><div class="k26" style="margin:0">' + q(fN(rs.length), rs.length === tot ? 'ofertas abiertas en el país' : 'ofertas de ' + fN(tot) + ' abiertas') + q(fN(d2), 'cierran en 48 horas o menos') + q(fN(d7), 'cierran en 7 días o menos') +
    q(fN(nEnt), nEnt === 1 ? 'entidad que compra' : 'entidades que compran') + q(vs.length ? plata15(mediana15(vs.map(function (f) { return f.val; }))).replace(' millones', ' M') : 'Sin dato', 'valor típico: la mitad vale menos') + q(fN(rs.length - vs.length), 'sin valor publicado') + '</div></section>';
  var dp = F.dep, lug = dp ? contar15(rs.filter(function (f) { return f.ciu; }), 'ciu') : contar15(filtrar15('dep'), 'dep').filter(function (x) { return x[0] !== 'Sin departamento'; });
  var mx = function (a) { return Math.max(1, a.length ? a[0][1] : 1); };
  if (dp && lug.length < 2) { dp = ''; lug = contar15(rs, 'tipo'); }
  var c1 = F.dep && !dp ? caja26('Qué se contrata en ' + esc(F.dep), 'Tipo de contrato de los procesos de este departamento.', barras26(lug.slice(0, 8), mx(lug), null, null, 'var(--s2)')) : caja26(dp ? 'Ciudades de ' + esc(dp) : 'Dónde están', dp ? 'Municipio de la entidad que contrata. Quita el departamento en el panel para ver todo el país.' : 'Departamento de la entidad que contrata. Toca uno para filtrar todo.',
    barras26(lug.slice(0, 8).map(function (x) { return [x[0], x[1], dp ? x[0] : 'dep|' + x[0]]; }), mx(lug), dp ? null : 'data-b27', null, 'var(--s2)'));
  var mo = contar15(filtrar15('mod'), 'mod'), ti = contar15(filtrar15('tipo'), 'tipo');
  var c2 = caja26('Por modalidad', 'Cómo se elige al contratista. Toca una para filtrar todo.', barras26(mo.slice(0, 8).map(function (x) { return [modL26(x[0]), x[1], 'mod|' + x[0]]; }), mx(mo), 'data-b27', F.mod ? modL26(F.mod) : null, 'var(--s1)'));
  var c3 = caja26('Por tipo de contrato', 'Qué se contrata. Toca uno para filtrar todo.', barras26(ti.slice(0, 8).map(function (x) { return [x[0], x[1], 'tipo|' + x[0]]; }), mx(ti), 'data-b27', F.tipo || null, 'var(--s6)'));
  var ord = F.ord === 'valor' ? function (a, b) { return b.val - a.val || a.cie - b.cie; } : F.ord === 'nuevo' ? function (a, b) { return b.pub - a.pub || a.cie - b.cie; } : function (a, b) { return a.cie - b.cie || b.val - a.val; };
  rs.sort(ord);
  var lista = '<section class="ca24 w12"><div class="lh27"><div><h3>Ofertas para presentar</h3><p>' + pl20(rs.length, 'proceso', 'procesos') + '. La lista se recorre dentro de este cuadro.</p></div><div class="bo24">' +
    '<select data-s15f="ord" aria-label="Ordenar">' + sel15('ord', ORD15, F.ord) + '</select><button type="button" id="s15guardar">' + (SC15.guardada ? 'Actualizar mi empresa' : 'Guardar como mi empresa') + '</button><button type="button" id="s15csv">Descargar CSV</button></div></div>' +
    (rs.length ? '<div class="tb27" id="tb27"><div class="fi27 ca27"><span>Cierre</span><span>Proceso</span><span style="text-align:right">Valor base</span><span></span></div>' + rs.map(fila27).join('') + '</div>'
      : '<p class="tx24">Ninguna oferta abierta cumple estos filtros. Quita un filtro en el panel.</p>') + '</section>';
  return cab + sectores27(filtrar15('sec')) + '<div class="r26"><div class="g26">' + tiles + c1 + c2 + c3 + lista + '</div>' +
    '<p class="pi24">Fuente: SECOP II, publicado por Colombia Compra Eficiente en Datos Abiertos Colombia y consultado en vivo.' + (SC15.corte ? ' La publicación más reciente incluida es del ' + esc(dia15(SC15.corte)) + '.' : '') + ' Cada proceso cuenta en un solo sector. Antes de ofertar, confirma fechas, pliegos y requisitos en SECOP.</p></div>';
};
/* La tabla conserva su posición cuando el tablero se repinta. */
document.addEventListener('scroll', function (e) { if (e.target && e.target.id === 'tb27') S.t27 = e.target.scrollTop; }, true);
DESPUES.push(function () { var t = document.getElementById('tb27'); if (t && S.t27) t.scrollTop = S.t27; });

/* ---------------- Gráficos SECOP: los mismos filtros, sin huecos ---------------- */
function informe27() {
  var t = now(), F = SC15.f, sk = F.sec[0] || '', dp = F.dep;
  var base = filtrar15('sec'), rs = filtrar15();
  var nom = sk ? SECN26[sk] : 'Toda la contratación abierta', lug = dp ? ' en ' + dp : '';
  var cab = '<section class="ca24 w12"><div class="en24"><div><h2>' + esc(nom + lug) + '</h2><p>Procesos que hoy reciben ofertas en SECOP II' + (SC15.corte ? ' · publicaciones hasta el ' + esc(dia15(SC15.corte)) : '') + '</p></div><div class="bo24">' +
    (rs.length ? '<button type="button" data-cp26="1">Copiar resumen</button><button type="button" data-v26="1">Ver estas ofertas</button>' : '') + '</div></div>';
  if (!rs.length) return '<div class="g26">' + cab + '<p class="tx24">No hay procesos abiertos con estos filtros. Quita uno en el panel.</p></section></div>';
  var d2 = rs.filter(function (f) { return f.cie - t <= 2 * 864e5; }).length, d7 = rs.filter(function (f) { return f.cie - t <= 7 * 864e5; }).length;
  var vs = rs.filter(function (f) { return f.val > 0; }), suma = vs.reduce(function (a, f) { return a + f.val; }, 0), med = mediana15(vs.map(function (f) { return f.val; }));
  var ents = contar15(rs, 'ent'), nEnt = Object.keys(cnt(rs, function (f) { return f.nit || f.ent; })).length;
  var mods = contar15(rs, 'mod').map(function (x) { return [modL26(x[0]), x[1]]; }), deps = contar15(filtrar15('dep'), 'dep').filter(function (x) { return x[0] !== 'Sin departamento'; });
  var q = function (n, x) { return '<div><b>' + n + '</b><span>' + x + '</span></div>'; };
  var txt = 'Hay <b>' + pl20(rs.length, 'proceso abierto', 'procesos abiertos') + '</b> de ' + pl20(nEnt, 'entidad', 'entidades') + '. ' +
    (d2 ? (d2 === 1 ? '1 cierra' : fN(d2) + ' cierran') + ' en las próximas 48 horas y ' + fN(d7) + ' en los próximos 7 días. ' : (d7 ? fN(d7) + ' cierran en los próximos 7 días. ' : 'Ninguno cierra en los próximos 7 días. ')) +
    (mods.length ? 'La modalidad más usada es ' + esc(mods[0][0].charAt(0).toLowerCase() + mods[0][0].slice(1)) + ' (' + fN(mods[0][1]) + ').' : '') +
    (!dp && deps.length ? ' ' + esc(deps[0][0]) + ' es el departamento con más procesos (' + fN(deps[0][1]) + ').' : '');
  cab += '<p class="tx24">' + txt + '</p><div class="k26">' + q(fN(rs.length), 'procesos abiertos') + q(fN(nEnt), nEnt === 1 ? 'entidad' : 'entidades') + q(fN(d2), 'cierran en 48 horas o menos') +
    q(vs.length ? plata15(suma).replace(' millones', ' M') : 'Sin dato', 'valor publicado en total') + q(vs.length ? plata15(med).replace(' millones', ' M') : 'Sin dato', 'valor típico: la mitad vale menos') + q(fN(rs.length - vs.length), 'sin valor publicado') + '</div></section>';
  S.cp26 = nom + lug + ' · SECOP II\n' + txt.replace(/<[^>]+>/g, '') + '\nValor publicado: ' + (vs.length ? plata15(suma) : 'sin dato') + '. Valor típico: ' + (vs.length ? plata15(med) : 'sin dato') + '.\n\nCierran primero:\n' +
    rs.slice().sort(function (a, b) { return a.cie - b.cie; }).slice(0, 5).map(function (f, i) { return (i + 1) + '. ' + titulo26(f) + ' (' + f.ent + ', ' + faltan15(f.cie).toLowerCase() + ')' + (f.url ? '\n' + f.url : ''); }).join('\n') + '\n\nRadar Noticias, gratis: https://andrespalma1097-debug.github.io/radar/';
  var g1 = caja26('Cuándo cierran', 'Procesos que cierran cada día de las próximas dos semanas. La última columna junta los que cierran después. Todas suman ' + fN(rs.length) + '.', cierres26(rs));
  var g2 = caja26('Cómo se contrata', 'Modalidad de cada proceso. Menor cuantía y mínima cuantía son modalidades distintas: la mínima es para los contratos más pequeños.', dona26(mods, rs.length));
  var g3 = caja26('De qué tamaño son', 'Procesos según el valor que la entidad publicó como presupuesto. Los que no publican valor van en gris.', tamanos26(rs));
  var pri = caja26('Las que cierran primero', 'Las cinco con menos tiempo para presentar oferta.', '<ul class="pr26">' + rs.slice().sort(function (a, b) { return a.cie - b.cie; }).slice(0, 5).map(function (f) { return proceso26(f, 'cie'); }).join('') + '</ul>', 'w6');
  var may = caja26('Las de mayor valor', vs.length ? 'Las cinco con el presupuesto más alto entre las que publican valor.' : 'Ningún proceso de esta selección publica valor.', '<ul class="pr26">' + vs.slice().sort(function (a, b) { return b.val - a.val; }).slice(0, 5).map(function (f) { return proceso26(f, 'val'); }).join('') + '</ul>', 'w6');
  /* Las tres listas de abajo llevan el mismo número de filas para que las cajas queden parejas. */
  var sc = cnt(base, sector21), sp = Object.keys(sc).map(function (k) { return [SECN26[k] || k, sc[k], k]; }).sort(function (a, b) { return (a[2] === 'otros') - (b[2] === 'otros') || b[1] - a[1]; });
  var filas = Math.max(8, sp.length), mx = function (a) { return Math.max(1, a.length ? a[0][1] : 1); };
  var c1 = caja26('Por sector', 'Cada proceso cuenta en un solo sector, por eso suman ' + fN(base.length) + '. Toca uno para ver solo ese.', barras26(sp, mx(sp.slice().sort(function (a, b) { return b[1] - a[1]; })), 'data-s20', sk ? SECN26[sk] : null));
  var ci = contar15(rs.filter(function (f) { return f.ciu; }), 'ciu');
  var tp27 = dp && ci.length < 2; if (tp27) ci = contar15(rs, 'tipo');
  var c2 = dp ? caja26((tp27 ? 'Qué se contrata en ' : 'Ciudades de ') + esc(dp), tp27 ? 'Tipo de contrato de los procesos de este departamento.' : 'Municipio de la entidad que contrata. Quita el departamento en el panel para ver todo el país.', barras26(ci.slice(0, filas), mx(ci), null, null, 'var(--s2)'))
    : caja26('Por departamento', 'Departamento de la entidad que contrata. Toca uno para filtrar todo el tablero.', barras26(deps.slice(0, filas), mx(deps), 'data-d26', null, 'var(--s2)') +
      (deps.length > filas ? '<p class="x26" style="margin:10px 0 0">Y ' + pl20(deps.length - filas, 'departamento más', 'departamentos más') + ' con ' + pl20(deps.slice(filas).reduce(function (a, x) { return a + x[1]; }, 0), 'proceso', 'procesos') + '.</p>' : ''));
  var c3 = caja26('Entidades con más procesos', 'Quién tiene más procesos abiertos con estos filtros.', barras26(ents.slice(0, filas), mx(ents), null, null, 'var(--s6)'));
  return '<div class="g26">' + cab + g1 + g2 + g3 + pri + may + c1 + c2 + c3 + '</div>' +
    '<p class="pi24">Fuente: SECOP II en Datos Abiertos Colombia. Datos Abiertos se actualiza con algunos días de retraso. El sector se asigna por el código y las palabras del proceso: cada proceso cuenta en un solo sector, el principal, igual que en Ofertas SECOP. Los títulos vienen recortados desde la fuente. Confirma fechas, valor y requisitos en SECOP antes de ofertar.</p>';
}
VISTAS.secopres = (function (prev) {
  return function () {
    secopCargar(); sync27(); if (abiertas20() == null) return prev.apply(this, arguments);
    return '<div class="cab19"><h2>Gráficos SECOP</h2><p>El panel de filtros manda sobre todo el informe, igual que en las vistas de noticias</p></div>' + sectores27(filtrar15('sec')) + '<div class="r26">' + informe27() + '</div>';
  };
})(VISTAS.secopres);

/* ---------------- 48 horas: se traen en segundo plano para que el cambio sea inmediato ---------------- */
DESPUES.push(function () {
  if (!S.cargado || S.pre27 || S.hCarga >= 96) return; S.pre27 = 1;
  setTimeout(function () { asegurar(48).then(function () { Object.keys(MEM22).forEach(function (k) { delete MEM22[k]; }); }, function () { S.pre27 = 0; }); }, 2500);
});
window.addEventListener('click', function (e) {
  var t = e.target, b = t && t.closest && (t.closest('[data-h21]') || t.closest('#sh button')); if (!b) return;
  var h = Number(b.getAttribute('data-h21') || b.dataset.h); if (S.hCarga < Math.max(48, h * 2)) avisar('Trayendo las noticias de ' + h + ' horas…');
}, true);

/* ---------------- buscador general: noticias, focos, lugares y procesos ---------------- */
function buscador27() {
  var tb = document.getElementById('tabs'); if (!tb || document.getElementById('bs27')) return;
  var w = document.createElement('div'); w.className = 'bs27'; w.id = 'bs27';
  w.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="bq27" type="search" maxlength="80" autocomplete="off" placeholder="Buscar noticias, focos, lugares o procesos" aria-label="Buscar en todo el radar"><div class="rs27" id="rs27" hidden></div>';
  tb.parentNode.insertBefore(w, tb.nextSibling);
}
function resultados27(q) {
  var n = norm15(q).trim(), pal = n.split(/\s+/).filter(Boolean), r = document.getElementById('rs27'); if (!r) return;
  if (n.length < 2) { r.hidden = true; r.innerHTML = ''; return; }
  var ok = function (s) { s = norm15(s); return pal.every(function (p) { return s.indexOf(p) >= 0; }); }, h = [];
  var fo = Object.keys(GRUPOS).filter(ok).map(function (g) { return '<button type="button" data-g27="' + esc(g) + '">' + esc(g) + '<small>Ver solo este foco en las noticias</small></button>'; })
    .concat(CATS.filter(function (c) { return ok(c) && !ok(GRUPO_DE[c]); }).slice(0, 4).map(function (c) { return '<button type="button" data-t27="' + esc(c) + '">' + esc(c) + '<small>Tema de ' + esc(GRUPO_DE[c]) + '</small></button>'; }));
  if (fo.length) h.push('<h5>Focos y temas</h5>' + fo.slice(0, 6).join(''));
  var de = Object.keys(DEPTO).filter(function (k) { return ok(DEPTO[k]); }).slice(0, 4);
  if (de.length) h.push('<h5>Lugares</h5>' + de.map(function (k) { return '<button type="button" data-p27="' + k + '">' + esc(DEPTO[k]) + '<small>Filtrar noticias y SECOP por este departamento</small></button>'; }).join(''));
  var vis = {}, no = (S.rows || []).filter(function (x) { return ok(x.t + ' ' + x.src + ' ' + (x.ciu || '')); }).sort(function (a, b) { return b.ts - a.ts; }).filter(function (x) { var k = norm15(x.t).slice(0, 60); if (vis[k]) return false; vis[k] = 1; return true; });
  if (no.length) h.push('<h5>Noticias (' + fN(no.length) + ')</h5>' + no.slice(0, 6).map(function (x) { var u = url20(x); return (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' : '<div style="padding:8px 14px">') + esc(x.t) + '<small>' + esc(x.src) + ' · ' + haceTxt(x.ts) + '</small>' + (u ? '</a>' : '</div>'); }).join('') +
    '<button type="button" data-n27="' + esc(q) + '"><b>Ver todas las noticias con «' + esc(q) + '»</b></button>');
  if (SC15.estado === 'listo') {
    var t = now(), se = SC15.filas.filter(function (f) { return f.cie > t && ok(f.obj + ' ' + f.ent + ' ' + f.ref); });
    if (se.length) h.push('<h5>Procesos SECOP abiertos (' + fN(se.length) + ')</h5>' + se.slice(0, 4).map(function (f) { return '<a href="' + esc(f.url || '#') + '" target="_blank" rel="noopener noreferrer">' + esc(titulo26(f)) + '<small>' + esc(f.ent) + ' · ' + esc(faltan15(f.cie)) + ' · ' + plata15(f.val) + '</small></a>'; }).join('') +
      '<button type="button" data-o27="' + esc(q) + '"><b>Ver todas las ofertas con «' + esc(q) + '»</b></button>');
  }
  r.innerHTML = h.length ? h.join('') : '<p>No encontramos nada con «' + esc(q) + '». Prueba con otra palabra.</p>'; r.hidden = false;
}
DESPUES.push(buscador27);
document.addEventListener('input', function (e) { if (e.target && e.target.id === 'bq27') { var v = e.target.value; clearTimeout(resultados27.t); resultados27.t = setTimeout(function () { resultados27(v); }, 180); } });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && e.target && e.target.id === 'bq27') { var r = document.getElementById('rs27'); if (r) r.hidden = true; } });
document.addEventListener('focusin', function (e) { if (e.target && e.target.id === 'bq27' && e.target.value) resultados27(e.target.value); });
window.addEventListener('click', function (e) {
  var t = e.target, b, r = document.getElementById('rs27'); if (!t || !t.closest) return;
  if (!t.closest('#bs27')) { if (r) r.hidden = true; return; }
  var ir = function (v) { if (r) r.hidden = true; if (v) S.vista = v; pintar(); window.scrollTo(0, 0); };
  if ((b = t.closest('[data-g27]'))) { e.preventDefault(); e.stopPropagation(); S.f.cats = GRUPOS[b.getAttribute('data-g27')].slice(); ir(esSecop27() ? 'resumen' : null); return; }
  if ((b = t.closest('[data-t27]'))) { e.preventDefault(); e.stopPropagation(); S.f.cats = [b.getAttribute('data-t27')]; ir(esSecop27() ? 'resumen' : null); return; }
  if ((b = t.closest('[data-p27]'))) { e.preventDefault(); e.stopPropagation(); S.f.dep = b.getAttribute('data-p27'); S.f.mun = null; ir(null); return; }
  if ((b = t.closest('[data-n27]'))) { e.preventDefault(); e.stopPropagation(); S.f.q = b.getAttribute('data-n27'); var sq = document.getElementById('sq'); if (sq) sq.value = S.f.q; ir('noticias'); return; }
  if ((b = t.closest('[data-o27]'))) { e.preventDefault(); e.stopPropagation(); SC15.f.q = b.getAttribute('data-o27'); S.t27 = 0; ir('secop'); return; }
  if (t.closest('a') && r) r.hidden = true;
}, true);
