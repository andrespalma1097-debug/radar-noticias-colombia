/* ================= v1.5 · Ofertas del SECOP I =================
   Muchas alcaldías, hospitales y entidades pequeñas todavía publican en el SECOP I. Aquí están sus convocatorias de las últimas
   tres semanas, en modalidades abiertas a cualquier proponente. Esa base (datos.gov.co, f789-7hwg) no trae fecha de cierre:
   se dice, y cada proceso enlaza a su página oficial. No se piden datos de contratistas ni de representantes. */
var SI48 = { estado: 'nada', filas: [], t: 0, copia: 0, corte: 0, q: '', dep: '', mod: '', ord: 'fecha', n: 20 };
var MO48 = [[/m[ií]nima cuant/i, 'Mínima cuantía'], [/menor cuant/i, 'Menor cuantía'], [/subasta/i, 'Subasta'], [/licitaci.n obra/i, 'Licitación de obra'], [/licitaci/i, 'Licitación pública'], [/m[eé]ritos/i, 'Concurso de méritos'], [/r[eé]gimen especial/i, 'Régimen especial'], [/abreviada/i, 'Selección abreviada']];
TABS.splice(TABS.findIndex(function (t) { return t[0] === 'secop'; }) + 1, 0, ['secop1', 'Ofertas SECOP I']);
TABS.forEach(function (t) { if (t[0] === 'secop') t[1] = 'Ofertas SECOP II'; });
VISTA_NOM.secop1 = ABRE22.secop1 = NOM43.secop1 = 'Ofertas SECOP I'; VISTA_NOM.secop = ABRE22.secop = NOM43.secop = 'Ofertas SECOP II'; ICO.secop1 = ICO.secop;
[LINEA37.secop.v, LINEA37.todo.v, NAV43.secop].forEach(function (l) { l.splice(l.indexOf('secop') + 1, 0, 'secop1'); });
/* La fuente pierde las tildes en mayúscula y deja la vocal en minúscula: «CONTRATACIoN». */
function tilde48(s) { return String(s || '').replace(/([A-ZÑ])([aeiou])(?=[A-ZÑ]{1,2}(?:[^A-Za-z]|$)|[A-ZÑ]{2})/g, function (_, a, v) { return a + 'ÁÉÍÓÚ'.charAt('aeiou'.indexOf(v)); }); }
/* Quita la fórmula jurídica del comienzo para que el título diga de una vez qué se contrata. */
function objeto48(s) {
  var r = s.replace(/^el contratista se (?:obliga|compromete) .{0,260}?autonom[ií]a(?: t[eé]cnica)?(?:,? administrativa)?(?: y (?:administrativa|financiera))?\s*,?\s*(?:a prestar |sus )?/i, '').replace(/^el contratista se (?:obliga|compromete)(?: para)? con [^,]{3,60}? a /i, '');
  return r.length > 25 ? r.charAt(0).toUpperCase() + r.slice(1) : s;
}
function fila48(x) {
  var e = lt(x.nombre_entidad), m = /^([^-]{4,40}) - (.+)$/.exec(e), u = String((x.ruta_proceso_en_secop_i && x.ruta_proceso_en_secop_i.url) || ''), mo = lt(x.modalidad_de_contratacion), n = MO48.filter(function (p) { return p[0].test(mo); })[0];
  return { id: lt(x.uid).slice(0, 30), dep: m ? depNom15(nom15(m[1])) : 'Nacional', ent: nom15(tilde48(m ? m[2] : e)).slice(0, 120), ciu: /no defin/i.test(x.municipio_de_obtencion || '') ? '' : lt(x.municipio_de_obtencion).slice(0, 50), obj: objeto48(cap15(tilde48(lt(x.detalle_del_objeto_a_contratar))).replace(/\s*;\s*/g, ', ')).slice(0, 420),
    mod: n ? n[1] : mo || 'Sin modalidad', val: Math.max(0, Number(x.cuantia_proceso) || 0), pub: tsBog15(String(x.fecha_de_cargue_en_el_secop || '').slice(0, 10) + 'T12:00'), num: lt(x.numero_de_proceso).slice(0, 50), url: /^https:\/\/www\.contratos\.gov\.co\/consultas\/detalleProceso\.do\?numConstancia=[\d-]+$/.test(u) ? u : '' };
}
function cargar48(forzar) {
  if (SI48.estado === 'cargando' || SI48.va || !forzar && (SI48.estado === 'listo' && Date.now() - SI48.t < 30 * 60e3 || SI48.estado === 'error' && Date.now() - SI48.t < 120e3)) return;
  if (SI48.estado !== 'listo') SI48.estado = 'cargando'; SI48.va = true;
  var poner = function (j) { var v = {}; SI48.filas = j.map(fila48).filter(function (f) { return f.id && f.obj && !v[f.id] && (v[f.id] = 1); }); SI48.corte = SI48.filas.reduce(function (m, f) { return Math.max(m, f.pub); }, 0); SI48.estado = 'listo'; }, vivo = false, ver = function () { if (S.vista === 'secop1') pintar(); };
  var copia = SI48.filas.length ? Promise.resolve() : deVitrina('secop1', 5760).then(function (j) { if (!vivo) { poner(j.filas); SI48.copia = j.ahora; ver(); } }).catch(function () { /* sin copia */ });
  var u = 'https://www.datos.gov.co/resource/f789-7hwg.json?$select=' + encodeURIComponent('uid,nombre_entidad,modalidad_de_contratacion,detalle_del_objeto_a_contratar,municipio_de_obtencion,fecha_de_cargue_en_el_secop,numero_de_proceso,cuantia_proceso,ruta_proceso_en_secop_i') +
    '&$where=' + encodeURIComponent("estado_del_proceso='Convocado' AND fecha_de_cargue_en_el_secop >= '" + new Date(now() - 5 * H - 21 * 864e5).toISOString().slice(0, 10) + "T00:00:00' AND modalidad_de_contratacion not like 'Contratación Directa%' AND modalidad_de_contratacion not like 'Contratos y convenios%'") + '&$order=' + encodeURIComponent('fecha_de_cargue_en_el_secop DESC') + '&$limit=5000';
  pedirDatos15(u).then(function (j) { if (!Array.isArray(j)) throw new Error('Respuesta inesperada'); vivo = true; poner(j); SI48.copia = 0; }).catch(function (e) { return copia.then(function () { if (!SI48.filas.length) { SI48.estado = 'error'; reportarError('secop1', e); } }); })
    .then(function () { SI48.t = Date.now(); SI48.va = false; ver(); });
}
function lista48(sin) { var q = norm15(SI48.q).split(/\s+/).filter(Boolean); return SI48.filas.filter(function (f) { return (sin === 'dep' || !SI48.dep || f.dep === SI48.dep) && (sin === 'mod' || !SI48.mod || f.mod === SI48.mod) && (!q.length || (f._b = f._b || norm15(f.obj + ' ' + f.ent + ' ' + f.ciu + ' ' + f.dep + ' ' + f.num)) && q.every(function (w) { return f._b.indexOf(w) >= 0; })); }); }
VISTAS.secop1 = function () {
  cargar48();
  var F = SI48, op = function (v, n, s) { return '<option value="' + esc(v) + '"' + (v === s ? ' selected' : '') + '>' + esc(n) + '</option>'; }, abc = function (k) { return Object.keys(cnt(F.filas, function (f) { return f[k]; })).sort(function (a, b) { return a.localeCompare(b, 'es'); }); };
  var html = '<div class="cab19"><h2>Ofertas SECOP I</h2><p>Convocatorias de las últimas tres semanas de alcaldías, hospitales y otras entidades que todavía usan el SECOP I' + (F.corte ? ', publicadas hasta el ' + esc(dia15(F.corte)) : '') + '</p></div>' +
    '<div class="fi38"><select class="sel" id="dep48" aria-label="Departamento">' + op('', 'Todo el país', F.dep) + abc('dep').map(function (d) { return op(d, d, F.dep); }).join('') + '</select><select class="sel" id="mod48" aria-label="Modalidad">' + op('', 'Modalidad', F.mod) + abc('mod').map(function (d) { return op(d, d, F.mod); }).join('') + '</select>' +
    '<form id="fo48" role="search"><input id="q48" type="search" maxlength="60" autocomplete="off" placeholder="Qué vendes, entidad o municipio" aria-label="Qué vendes, entidad o municipio" value="' + esc(F.q) + '"><button type="submit">Buscar</button></form>' + (F.dep || F.mod || F.q ? '<button type="button" class="q37" data-l48="1">Limpiar</button>' : '') + '</div>';
  if (F.estado === 'error') return html + '<section class="pz21"><h3>La base del Estado no está respondiendo</h3><p class="sb21">Suele recuperarse en unos minutos y el radar volverá a intentarlo.</p><button type="button" class="q37" data-r48="1">Intentar otra vez</button></section>';
  if (F.estado !== 'listo') return html + '<section class="pz21 es38" aria-busy="true"><h3>Consultando el SECOP I</h3><p class="sb21">La fuente del Estado suele tardar unos segundos.</p></section>';
  var l = lista48(), v = l.filter(function (f) { return f.val > 0; }), sem = l.filter(function (f) { return f.pub > F.corte - 7 * 864e5; }).length, kp = function (n, x) { return '<div><b>' + n + '</b><span>' + x + '</span></div>'; };
  if (!l.length) return html + '<section class="pz21"><h3>No hay convocatorias con estos filtros</h3><p class="sb21">Prueba con otra palabra o con todo el país.</p></section>';
  var top48 = function (k, sin) { var b = lista48(sin), c = cnt(b, function (f) { return f[k]; }), o = Object.keys(c).sort(function (a, z) { return c[z] - c[a]; }).slice(0, 8), m = c[o[0]] || 1; return '<div class="t37">' + o.map(function (n) { var on = F[k] === n; return '<button type="button" data-' + k + '48="' + esc(n) + '" class="' + (on ? 'on' : F[k] ? 'no' : '') + '" aria-pressed="' + on + '"><span>' + esc(n) + '</span><i><u style="width:' + Math.max(1, c[n] / m * 100).toFixed(1) + '%;background:' + (k === 'dep' ? 'var(--cal)' : 'var(--s1)') + '"></u></i><b>' + fN(c[n]) + '</b></button>'; }).join('') + '</div>'; };
  l = l.slice().sort(F.ord === 'valor' ? function (a, b) { return b.val - a.val; } : function (a, b) { return b.pub - a.pub || b.val - a.val; });
  return html + '<div class="k37">' + kp(fN(l.length), 'convocatorias') + kp(fN(Object.keys(cnt(l, function (f) { return f.dep + f.ent; })).length), 'entidades') + kp(fN(sem), 'de la última semana publicada') + kp(v.length ? plata15(mediana15(v.map(function (f) { return f.val; }))) : 'Sin valor', 'valor típico') + '</div>' +
    '<div class="r26 dos38"><section class="pz21"><h3>Por departamento</h3><p class="sb21">Departamento de la entidad; al tocar uno se filtra.</p>' + top48('dep', 'dep') + '</section><section class="pz21"><h3>Cómo se contrata</h3><p class="sb21">Modalidad de cada convocatoria; al tocar una se filtra.</p>' + top48('mod', 'mod') + '</section></div>' +
    '<section class="pz21 li38"><div class="cz37"><h3>Convocatorias</h3><div class="pe38" role="group" aria-label="Orden">' + [['fecha', 'Más recientes'], ['valor', 'Mayor valor']].map(function (x) { return '<button type="button" data-o48="' + x[0] + '" class="' + (F.ord === x[0] ? 'on' : '') + '" aria-pressed="' + (F.ord === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div><ul class="pr26">' +
    l.slice(0, F.n).map(function (f) { return '<li>' + (f.url ? '<a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">' : '<span class="o26">') + esc(f.obj.length > 190 ? f.obj.slice(0, 187).replace(/\s+\S*$/, '') + '…' : f.obj) + (f.url ? '</a>' : '</span>') + '<div class="m26"><b>' + (f.val ? plata15(f.val) : 'Sin valor publicado') + '</b>, ' + esc(f.ent) + (f.dep === 'Nacional' ? '' : ', ' + esc(f.dep)) + '</div><div class="m26">' + esc(f.mod) + ', publicada el ' + esc(dia15(f.pub)) + '</div></li>'; }).join('') + '</ul>' +
    (l.length > F.n ? '<button type="button" class="ma41" data-m48="1">Ver más convocatorias</button>' : '') + '</section>' +
    '<p class="pi24">Los datos son del SECOP I, publicados en Datos Abiertos Colombia, que no informa la fecha de cierre de cada proceso; confírmala junto con los requisitos en la página oficial antes de ofertar.' + (F.copia ? ' La base del Estado no respondió en este momento, por lo que ves la copia que el radar guardó a las ' + hhmm(F.copia) + '.' : '') + '</p>';
};
(function () {
  var st = document.createElement('style');
  st.textContent = 'body[data-v="secop1"] #barra,body[data-v="secop1"] .pe37,body[data-v="secop1"] .ba43{display:none!important}body[data-v="secop1"] .dos38 .t37 button{grid-template-columns:minmax(130px,38%) 1fr 48px}';
  document.head.appendChild(st);
  var ir = function (c) { Object.keys(c).forEach(function (k) { SI48[k] = c[k]; }); if (!('n' in c)) SI48.n = 20; pintar(); };
  document.addEventListener('click', function (e) {
    if (S.vista !== 'secop1' || !e.target.closest) return; var g = function (a) { return e.target.closest('[data-' + a + ']'); }, b;
    if ((b = g('dep48'))) ir({ dep: SI48.dep === b.dataset.dep48 ? '' : b.dataset.dep48 }); else if ((b = g('mod48'))) ir({ mod: SI48.mod === b.dataset.mod48 ? '' : b.dataset.mod48 });
    else if ((b = g('o48'))) ir({ ord: b.dataset.o48 }); else if (g('m48')) ir({ n: SI48.n + 20 }); else if (g('l48')) ir({ dep: '', mod: '', q: '' }); else if (g('r48')) { cargar48(true); pintar(); }
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'dep48') ir({ dep: e.target.value }); if (e.target.id === 'mod48') ir({ mod: e.target.value }); });
  document.addEventListener('submit', function (e) { if (e.target.id === 'fo48') { e.preventDefault(); ir({ q: document.getElementById('q48').value.trim().slice(0, 60) }); } });
  pintar = (function (prev) { return function () { var i = document.getElementById('q48'), a = i && document.activeElement === i && S.vista === 'secop1', v = a ? i.value : '', p = a ? i.selectionStart : 0, r = prev.apply(this, arguments); if (a && (i = document.getElementById('q48'))) { i.value = v; i.focus({ preventScroll: true }); try { i.setSelectionRange(p, p); } catch (e) { /* tipo sin selección */ } } return r; }; })(pintar);
  DESPUES.push(function () { var n = { secop1: 'SECOP I', secop: 'SECOP II', secopres: 'Resumen' }; if (S.linea === 'secop') Object.keys(n).forEach(function (k) { var b = document.querySelector('#bnav [data-tab="' + k + '"] span'); if (b) b.textContent = n[k]; }); });
})();
