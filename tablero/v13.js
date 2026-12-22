/* ====================== v13 · Etapas 4 y 5: resumen con hechos, explorador y método ======================
   Etapa 4: el bloque de hechos de Hoy abre con un resumen escrito a partir de los hechos, sin IA y con plantillas
   fijas, y un explorador permite recorrer todos los hechos con filtros y ver la evidencia de cada uno.
   Etapa 5: la página de método explica de dónde sale cada cifra, cuánto acierta el motor y qué no hace.
   Reglas que se mantienen: favorable y desfavorable nunca se restan, unidades distintas nunca se suman, y los
   hechos retirados (los que las reglas nuevas ya no detectan) o solo anunciados no se cuentan.
*/
(function () {
  var css = '' +
    '.r13{font-size:14px;line-height:1.6;color:var(--ink);margin:0 0 14px;max-width:none}' +
    '.r13 b{font-weight:700}.r13 .g{color:var(--neg);font-weight:600}.r13 .f{color:var(--pos);font-weight:600}' +
    '.a13{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 14px}' +
    '.a13 button{font:600 12.5px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:999px;padding:6px 12px;cursor:pointer}' +
    '.a13 button:hover{border-color:var(--acc);color:var(--acc)}' +
    '.x13{position:fixed;inset:0;z-index:9000;background:rgba(5,10,20,.55);display:none;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}' +
    '.x13.abre{display:flex}' +
    '.x13 .cj{background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:16px;width:min(1040px,100%);padding:20px 22px 26px;box-shadow:0 30px 80px rgba(0,0,0,.35)}' +
    '.x13 .cab{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}' +
    '.x13 h2{margin:0;font:700 22px/1.2 var(--sans)}.x13 .cab p{margin:4px 0 0;color:var(--dim);font-size:13px}' +
    '.x13 .cerrar{font:600 13px var(--sans);border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:10px;padding:7px 12px;cursor:pointer;flex:0 0 auto}' +
    '.f13{display:grid;grid-template-columns:2fr repeat(4,minmax(0,1fr));gap:8px;margin:6px 0 10px}' +
    '.f13 input,.f13 select{width:100%;font:13px var(--sans);color:var(--ink);background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:8px 10px}' +
    '.f13b{display:flex;flex-wrap:wrap;gap:14px;align-items:center;font-size:12.5px;color:var(--dim);margin-bottom:10px}' +
    '.f13b label{display:inline-flex;gap:6px;align-items:center;cursor:pointer}' +
    '.k13{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;color:var(--dim);padding:8px 0;border-top:1px solid var(--line2);border-bottom:1px solid var(--line2);margin-bottom:6px}.k13 b{color:var(--ink)}' +
    '.x13 .h11h .d{font-size:14px}.x13 .mas{margin-top:12px;font:600 13px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:10px;padding:8px 14px;cursor:pointer}' +
    '.m13 h3{margin:22px 0 6px;font:700 15px var(--sans)}.m13 p,.m13 li{font-size:13.5px;line-height:1.65;color:var(--dim)}.m13 p b,.m13 li b{color:var(--ink)}' +
    '.m13 ul{margin:4px 0 0 18px;padding:0}.m13 a{color:var(--acc)}' +
    '.m13 .gq{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-top:8px}' +
    '.m13 .gq div{border:1px solid var(--line2);border-radius:10px;padding:10px 12px}.m13 .gq b{display:block;font:700 20px var(--sans);color:var(--ink)}.m13 .gq span{font-size:12px;color:var(--dim)}' +
    '.m13 table{border-collapse:collapse;width:100%;font-size:12.5px;margin-top:6px}.m13 td,.m13 th{text-align:left;padding:4px 6px;border-bottom:1px solid var(--line2)}.m13 td.n,.m13 th.n{text-align:right;font-variant-numeric:tabular-nums}' +
    '.bmet13{margin-right:2px}' +
    '@media (max-width:860px){.f13{grid-template-columns:1fr 1fr}.f13 .q{grid-column:1/-1}.x13 .cj{padding:16px 14px 20px}.x13 h2{font-size:19px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* Un hecho cuenta si ocurrió o se actualizó. Los anunciados no han pasado y los retirados ya no los detectan las reglas. */
function vigente13(h) { return h.estado !== 'anunciado' && h.estado !== 'retirado'; }

hechosPeriodo11 = (function (prev) {
  return function () { return prev.apply(this, arguments).filter(vigente13); };
})(hechosPeriodo11);

/* Cifras con decimales donde hacen falta: una magnitud 4,8 no se redondea a 5. */
function fD13(v) {
  if (v == null || isNaN(v)) return '';
  return Math.round(v) === v ? fN(v) : Number(v).toLocaleString('es-CO', { maximumFractionDigits: 1 });
}
cifra11 = function (v, u) { return fD13(v) + ' ' + u; };

function listaTxt13(xs) {
  if (xs.length < 2) return xs.join('');
  return xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1];
}

function perTxt13() {
  if (S.per === 'hoy') return 'En las últimas 24 horas';
  if (S.per === 'ayer') return 'Ayer';
  var d = Number(S.per) || 7;
  return 'En los últimos ' + fN(d) + ' días';
}

/* Resumen escrito con plantillas fijas: cuántos hechos, los más graves, lo favorable y dónde se concentran. */
function resumen13(hs) {
  if (!hs.length) return '';
  var notas = 0, medios = {};
  hs.forEach(function (h) { notas += h.notas; h.ev.forEach(function (e) { medios[e[0]] = 1; }); });
  var conteo = function (ls) {
    var o = {};
    ls.forEach(function (h) { o[h.nombre] = (o[h.nombre] || 0) + 1; });
    return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).map(function (k) { return { k: k, n: o[k] }; });
  };
  var des = hs.filter(function (h) { return h.efecto === 'desfavorable'; });
  var fav = hs.filter(function (h) { return h.efecto === 'favorable'; });
  var neu = hs.filter(function (h) { return h.efecto === 'sin efecto'; });
  var frase = function (x) { return esc(x.k.toLowerCase()) + ' (' + fN(x.n) + ')'; };
  var txt = perTxt13() + ' el radar registró <b>' + fN(hs.length) + ' hechos</b> de seguridad y ambiente, reconstruidos a partir de ' +
    fN(notas) + ' notas de ' + fN(Object.keys(medios).length) + ' medios.';
  var cd = conteo(des).slice(0, 3);
  if (cd.length) txt += ' Con efecto desfavorable hubo <span class="g">' + fN(des.length) + '</span>, sobre todo ' + listaTxt13(cd.map(frase)) + '.';
  var cf = conteo(fav).slice(0, 2);
  txt += cf.length ? ' Con efecto favorable, <span class="f">' + fN(fav.length) + '</span>: ' + listaTxt13(cf.map(frase)) + '.' :
    ' No se registraron hechos con efecto favorable en titulares.';
  var cn = conteo(neu).slice(0, 2);
  if (cn.length) txt += ' Sin efecto marcado, ' + listaTxt13(cn.map(frase)) + '.';
  var grave = hs.filter(function (h) { return h.nivel >= 2; }).sort(function (a, b) { return b.nivel - a.nivel || b.medios - a.medios; })[0];
  if (grave) txt += ' El hecho más grave: <b>' + esc(grave.desc) + '</b>, contado por ' + fN(grave.medios) + (grave.medios === 1 ? ' medio' : ' medios') + '.';
  var dep = {};
  hs.forEach(function (h) { if (h.iso && h.iso.indexOf('CO-') === 0 && DEPTO[h.iso]) dep[h.iso] = (dep[h.iso] || 0) + 1; });
  var td = Object.keys(dep).sort(function (a, b) { return dep[b] - dep[a]; }).slice(0, 3);
  if (td.length) txt += ' Donde más se concentran: ' + listaTxt13(td.map(function (k) { return esc(nomDep(k)) + ' (' + fN(dep[k]) + ')'; })) + '.';
  var uno = hs.filter(function (h) { return h.medios === 1; }).length;
  if (uno) txt += ' ' + fN(Math.round(uno / hs.length * 100)) + ' % de los hechos los reporta un solo medio, así que tómalos como señal, no como confirmación.';
  return '<p class="r13">' + txt + '</p>';
}

/* El bloque de Hoy, con el resumen arriba y sin sumar cifras entre hechos: una cifra mal leída o un hecho
   duplicado inflaría el total. Las cifras se ven hecho por hecho, con su evidencia. */
var bloqueBase13 = function () {
  cargarHechos();
  if (!S.H) return '';
  var titulo = '<h3>Hechos de Seguridad y Ambiente<span class="chip10">En prueba</span><span class="sub">' +
    ayuda('Un hecho une todas las notas que cuentan lo mismo: diez medios con el mismo homicidio son un solo hecho. Las cifras son las reportadas en titulares, no cifras oficiales. Favorable y desfavorable se muestran lado a lado y nunca se restan. Las reglas son públicas en hechos.py.') + '</span></h3>';
  if (!S.H.listo) return '<div class="p h11">' + titulo + '<p class="v3nota">Los hechos se están preparando. Aparecen después de la próxima captura.</p></div>';
  var acciones = '<div class="a13"><button type="button" data-x13="explorar">Explorar todos los hechos</button><button type="button" data-x13="metodo">Cómo funciona y cuánto acierta</button></div>';
  var hs = hechosPeriodo11();
  if (!hs.length) return '<div class="p h11">' + titulo + '<p class="v3nota">No hay hechos de Seguridad ni de Ambiente en este periodo con estos filtros. Eso no quiere decir que no haya pasado nada: quiere decir que ningún titular los reportó de forma medible.</p>' + acciones + '</div>';
  var porTipo = function (ef) {
    var o = {};
    hs.filter(function (h) { return h.efecto === ef; }).forEach(function (h) {
      var a = o[h.nombre] || (o[h.nombre] = { n: 0, varios: 0 });
      a.n++; if (h.medios > 1) a.varios++;
    });
    return Object.keys(o).map(function (k) { return { k: k, a: o[k] }; }).sort(function (x, y) { return y.a.n - x.a.n; });
  };
  var col = function (ef, cls, nom) {
    var ls = porTipo(ef);
    return '<div class="h11c ' + cls + '"><h4>' + nom + '</h4>' + (ls.length ? ls.slice(0, 8).map(function (x) {
      var a = x.a, txt = fN(a.n) + (a.n === 1 ? ' hecho' : ' hechos') + (a.varios ? ' · ' + fN(a.varios) + ' en varios medios' : '');
      return '<div class="h11t"><span>' + esc(x.k) + '</span><b>' + txt + '</b></div>';
    }).join('') : '<div class="h11t"><span>Ninguno reportado</span></div>') + '</div>';
  };
  var lista = hs.slice().sort(function (a, b) { return b.nivel - a.nivel || b.medios - a.medios || fechaHecho11(b.ultima) - fechaHecho11(a.ultima); }).slice(0, 8);
  var cal = S.H.calidad ? '<span>Calidad del motor: ' + esc(S.H.calidad.replace(/^prueba: /, '').split(' · ').slice(0, 2).join(' · ').replace(/(\d)\.(\d)/g, '$1,$2')) +
    ayuda('Mil titulares reales etiquetados uno por uno, sin ver la respuesta del motor; 300 se apartan solo para medir. Las etiquetas las puso Claude, sin revisión humana. La meta es 95 % de precisión y 85 % de cobertura; mientras no se alcance, el bloque sigue marcado como prueba.') + '</span>' : '';
  return '<div class="p h11">' + titulo + resumen13(hs) + acciones +
    '<div class="h11res"><span>Las cifras son las reportadas en titulares y se ven hecho por hecho</span>' + cal + '</div>' +
    '<div class="h11col">' + col('desfavorable', 'ne', 'Efecto desfavorable') + col('favorable', 'po', 'Efecto favorable') + col('sin efecto', 'si', 'Sin efecto marcado') + '</div>' +
    '<div class="h11l"><h4>Los hechos con más efecto · toca uno para ver sus notas</h4>' + lista.map(fila13).join('') + '</div></div>';
};

function fila13(h) {
  var cls = h.efecto === 'desfavorable' ? 'ne' : h.efecto === 'favorable' ? 'po' : '';
  var meta = (h.notas > 1 ? fN(h.notas) + ' notas de ' + fN(h.medios) + (h.medios === 1 ? ' medio' : ' medios') : '1 nota') + ' · ' + esc(h.corr) +
    ' · evidencia ' + esc(h.calidad) + (h.union === 'dudosa' ? ' · <span class="dud">unión por revisar</span>' : '') + ' · ' + esc(String(h.ultima).slice(5).replace('-', '/'));
  var ev = (h.ev || []).map(function (e) {
    var t = /^[0-9a-f]{16}$/.test(String(e[3])) ? 'ver la nota' : e[3];
    return '<li>' + esc(e[0]) + ' · ' + esc(String(e[2]).slice(11)) + (e[4] != null ? ' · cifra ' + fD13(e[4]) : '') + ' · ' +
      (e[1] ? '<a href="' + esc(e[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(t) + '</a>' : esc(t)) + '</li>';
  }).join('');
  var hist = (h.hist || []).length ? '<div class="hi">Historial: ' + h.hist.map(function (x) { return esc(String(x.antes)) + ' → ' + esc(String(x.despues)) + ' (' + esc(x.medio || x.motivo || '') + ', ' + esc(String(x.fecha).slice(5)) + ')'; }).join('; ') + '</div>' : '';
  return '<details class="h11h"><summary><i class="ef ' + cls + '"></i><div><div class="d">' + esc(h.desc) + '</div><div class="m">' + meta + '</div></div></summary>' +
    '<ul class="h11ev">' + ev + '</ul>' + (h.frag ? '<div class="h11ev">Cifra tomada de: «' + esc(h.frag) + '»</div>' : '') + hist + '</details>';
}

/* La cifra oficial de la etapa 3 sigue colgada al final del bloque. */
bloqueHechos11 = function () {
  var html = bloqueBase13.apply(this, arguments), b = '';
  if (!html) return html;
  try { b = bloqueOficial12(); } catch (e) { reportarError('oficial', e); }
  return b ? html.replace(/<\/div>$/, b + '</div>') : html;
};

/* ---------------- Ventanas: explorador y método ---------------- */
function ventana13(id, html) {
  var v = document.getElementById(id);
  if (!v) {
    v = document.createElement('div');
    v.id = id; v.className = 'x13'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
    document.body.appendChild(v);
    v.addEventListener('click', function (e) { if (e.target === v || (e.target.closest && e.target.closest('.cerrar'))) cerrar13(v); });
  }
  v.innerHTML = '<div class="cj">' + html + '</div>';
  v.classList.add('abre');
  document.body.style.overflow = 'hidden';
  var c = v.querySelector('.cerrar'); if (c) try { c.focus(); } catch (e) { /* sin foco */ }
  return v;
}
function cerrar13(v) { v.classList.remove('abre'); document.body.style.overflow = ''; }
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  var a = document.querySelector('.x13.abre'); if (a) cerrar13(a);
});
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-x13]');
  if (!b) return;
  e.preventDefault();
  try { if (b.dataset.x13 === 'explorar') abrirExplorador13(); else abrirMetodo13(); } catch (err) { reportarError('x13', err); }
});

S.X13 = { q: '', tipo: '', ef: '', dep: '', per: '7', ord: 'grave', varios: false, n: 40 };

function abrirExplorador13() {
  cargarHechos();
  var v = ventana13('x13exp', '<div class="cab"><div><h2>Explorador de hechos</h2><p>Todos los hechos de Seguridad y Ambiente que el motor armó, con las notas que los respaldan. Toca un hecho para ver su evidencia.</p></div><button type="button" class="cerrar">Cerrar</button></div><div id="x13cuerpo"></div>');
  pintarExplorador13();
  v.oninput = v.onchange = function (e) {
    var t = e.target; if (!t.dataset || !t.dataset.f) return;
    S.X13[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value;
    S.X13.n = 40;
    if (t.dataset.f === 'q') { clearTimeout(abrirExplorador13.t); abrirExplorador13.t = setTimeout(pintarLista13, 180); } else pintarLista13();
  };
}

function pintarExplorador13() {
  var c = document.getElementById('x13cuerpo'); if (!c) return;
  if (!S.H) { c.innerHTML = '<p class="v3nota">Cargando los hechos…</p>'; setTimeout(pintarExplorador13, 800); return; }
  var todos = (S.H.hechos || []).filter(vigente13), F = S.X13;
  var tipos = {}, deps = {};
  todos.forEach(function (h) { tipos[h.nombre] = 1; if (DEPTO[h.iso]) deps[h.iso] = 1; });
  var opt = function (v, t, sel) { return '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(t) + '</option>'; };
  c.innerHTML =
    '<div class="f13">' +
    '<input class="q" type="search" data-f="q" placeholder="Buscar por lugar, medio o palabra" value="' + esc(F.q) + '" aria-label="Buscar">' +
    '<select data-f="tipo" aria-label="Tipo de hecho">' + opt('', 'Todos los tipos', F.tipo) + Object.keys(tipos).sort().map(function (t) { return opt(t, t, F.tipo); }).join('') + '</select>' +
    '<select data-f="ef" aria-label="Efecto">' + opt('', 'Todo efecto', F.ef) + opt('desfavorable', 'Desfavorable', F.ef) + opt('favorable', 'Favorable', F.ef) + opt('sin efecto', 'Sin efecto marcado', F.ef) + '</select>' +
    '<select data-f="dep" aria-label="Departamento">' + opt('', 'Todo el país', F.dep) + Object.keys(deps).sort(function (a, b) { return nomDep(a).localeCompare(nomDep(b), 'es'); }).map(function (k) { return opt(k, nomDep(k), F.dep); }).join('') + '</select>' +
    '<select data-f="per" aria-label="Periodo">' + opt('1', 'Últimas 24 horas', F.per) + opt('3', 'Últimos 3 días', F.per) + opt('7', 'Últimos 7 días', F.per) + opt('todo', 'Todo lo guardado', F.per) + '</select>' +
    '</div>' +
    '<div class="f13b"><label><input type="checkbox" data-f="varios"' + (F.varios ? ' checked' : '') + '> Solo hechos contados por varios medios</label>' +
    '<label>Ordenar por <select data-f="ord" style="width:auto;margin-left:4px">' + opt('grave', 'más graves', F.ord) + opt('reciente', 'más recientes', F.ord) + opt('medios', 'más medios', F.ord) + '</select></label></div>' +
    '<div id="x13lista"></div>';
  pintarLista13();
}

function filtrados13() {
  var F = S.X13, q = (typeof normT === 'function' ? normT(F.q) : String(F.q).toLowerCase()).trim();
  var fin = now(), ini = F.per === 'todo' ? 0 : fin - (Number(F.per) || 7) * 24 * H;
  return (S.H && S.H.hechos || []).filter(function (h) {
    if (!vigente13(h)) return false;
    var t = fechaHecho11(h.ultima);
    if (!(t > ini && t <= fin + H)) return false;
    if (F.tipo && h.nombre !== F.tipo) return false;
    if (F.ef && h.efecto !== F.ef) return false;
    if (F.dep && h.iso !== F.dep) return false;
    if (F.varios && h.medios < 2) return false;
    if (q) {
      var txt = h.desc + ' ' + h.dep + ' ' + h.mun + ' ' + h.nombre + ' ' + (h.ev || []).map(function (e) { return e[0] + ' ' + e[3]; }).join(' ');
      txt = typeof normT === 'function' ? normT(txt) : txt.toLowerCase();
      if (q.split(/\s+/).some(function (w) { return w && txt.indexOf(w) < 0; })) return false;
    }
    return true;
  }).sort(function (a, b) {
    if (F.ord === 'reciente') return fechaHecho11(b.ultima) - fechaHecho11(a.ultima);
    if (F.ord === 'medios') return b.medios - a.medios || b.notas - a.notas;
    return b.nivel - a.nivel || b.medios - a.medios || fechaHecho11(b.ultima) - fechaHecho11(a.ultima);
  });
}

function pintarLista13() {
  var c = document.getElementById('x13lista'); if (!c) return;
  var hs = filtrados13(), F = S.X13;
  var notas = 0, varios = 0, ef = { desfavorable: 0, favorable: 0, 'sin efecto': 0 };
  hs.forEach(function (h) { notas += h.notas; if (h.medios > 1) varios++; ef[h.efecto] = (ef[h.efecto] || 0) + 1; });
  var res = '<div class="k13"><span><b>' + fN(hs.length) + '</b> hechos</span><span><b>' + fN(notas) + '</b> notas</span>' +
    '<span><b>' + fN(varios) + '</b> en varios medios</span><span>Desfavorables <b>' + fN(ef.desfavorable) + '</b></span>' +
    '<span>Favorables <b>' + fN(ef.favorable) + '</b></span><span>Sin efecto <b>' + fN(ef['sin efecto']) + '</b></span></div>';
  if (!hs.length) { c.innerHTML = res + '<p class="v3nota">Ningún hecho cumple estos filtros. Prueba con un periodo más largo o quita algún filtro.</p>'; return; }
  c.innerHTML = res + hs.slice(0, F.n).map(fila13).join('') +
    (hs.length > F.n ? '<button type="button" class="mas" id="x13mas">Mostrar ' + fN(Math.min(40, hs.length - F.n)) + ' más de ' + fN(hs.length - F.n) + '</button>' : '');
  var m = document.getElementById('x13mas');
  if (m) m.onclick = function () { S.X13.n += 40; pintarLista13(); };
}

/* ---------------- Etapa 5: método ---------------- */
function abrirMetodo13() {
  cargarHechos();
  var v = ventana13('x13met', '<div class="cab"><div><h2>Cómo funciona el radar y cuánto acierta</h2><p>Todo lo que hay detrás de cada cifra, con sus límites. El código y las reglas son públicos.</p></div><button type="button" class="cerrar">Cerrar</button></div><div class="m13" id="m13"></div>');
  pintarMetodo13();
  return v;
}

function pintarMetodo13() {
  var m = document.getElementById('m13'); if (!m) return;
  var cal = S.H && S.H.calidad ? String(S.H.calidad) : '';
  var num = function (rx) { var x = cal.match(rx); return x ? x[1].replace('.', ',') : null; };
  var prec = num(/precisi[oó]n ([\d.]+)/), cob = num(/cobertura ([\d.]+)/), reglas = (cal.match(/reglas ([\w.-]+)/) || [])[1] || '';
  var todos = S.H ? (S.H.hechos || []) : [];
  var vig = todos.filter(vigente13), ret = todos.filter(function (h) { return h.estado === 'retirado'; }).length;
  var ini = now() - 7 * 24 * H, sem = vig.filter(function (h) { return fechaHecho11(h.ultima) > ini; });
  var dep = {};
  sem.forEach(function (h) { if (DEPTO[h.iso]) dep[h.iso] = (dep[h.iso] || 0) + 1; });
  var lugares = Object.keys(DEPTO).filter(function (k) { return k.indexOf('CO-') === 0; });
  var sinDep = lugares.filter(function (k) { return !dep[k]; });
  var varios = sem.filter(function (h) { return h.medios > 1; }).length;
  var conCifra = sem.filter(function (h) { return h.valor != null && h.unidad !== 'eventos'; }).length;
  var medios = {}; (S.rows || []).forEach(function (r) { if (r.src) medios[r.src] = 1; });
  var nMed = Object.keys(medios).length;
  var gq = function (v, t) { return '<div><b>' + v + '</b><span>' + t + '</span></div>'; };
  var repo = 'https://github.com/andrespalma1097-debug/radar-noticias-colombia';
  m.innerHTML =
    '<h3>Qué es</h3><p>Un radar que lee cada 30 minutos las noticias de medios colombianos verificados y las ordena por tema y por departamento. En Seguridad y Ambiente va un paso más allá: convierte los titulares en <b>hechos contables</b>, cada uno con su tipo, su cifra, su lugar, su fecha y las notas que lo respaldan.</p>' +
    '<h3>De dónde salen los datos</h3><ul>' +
    '<li><b>Noticias:</b> Google Noticias y canales directos de los medios, siempre de una lista verificada que es pública en el código' + (nMed ? '; ahora mismo hay notas de ' + fN(nMed) + ' medios' : '') + '.</li>' +
    '<li><b>Cifras oficiales:</b> Policía Nacional (SIEDCO), publicadas por MinDefensa en datos.gov.co. Llegan con semanas de rezago y se muestran al lado de la prensa, nunca mezcladas.</li>' +
    '<li><b>Histórico y pronóstico:</b> las mismas reglas aplicadas día por día; el pronóstico compara tres modelos y usa el que menos se equivocó en los últimos 28 días.</li></ul>' +
    '<h3>Cómo se arma un hecho</h3><ul>' +
    '<li>Cada titular pasa por reglas públicas que reconocen el tipo de hecho, la cifra y si ya ocurrió o solo se anuncia. No usa IA de pago.</li>' +
    '<li>Las notas que cuentan lo mismo se unen en un solo hecho: diez medios con el mismo homicidio son un hecho con diez notas.</li>' +
    '<li>Si la cifra cambia, el hecho guarda la nueva y deja la anterior en su historial.</li>' +
    '<li>Lo favorable y lo desfavorable se muestran lado a lado y nunca se restan. Muertos y heridos nunca se suman.</li>' +
    '<li>Cuando las reglas mejoran y un hecho ya no se detecta, no se borra: queda retirado con su motivo y deja de contarse' + (ret ? '. Hoy hay ' + fN(ret) + ' retirados' : '') + '.</li></ul>' +
    '<h3>Cuánto acierta el motor</h3>' +
    (prec ? '<div class="gq">' + gq(prec + ' %', 'precisión (meta 95 %): de lo que el motor llama hecho, cuánto lo es') + gq((cob || '?') + ' %', 'cobertura (meta 85 %): de los hechos reales, cuántos encuentra') + gq('95 % y 85 %', 'meta de precisión y de cobertura') + '</div>' : '<p>La medida de calidad aparece después de la próxima evaluación.</p>') +
    '<p>Se mide con un banco de 1.000 titulares reales etiquetados uno por uno sin ver la respuesta del motor. 300 se apartan y nunca se usan para ajustar reglas: solo sirven para medir. Las etiquetas las puso Claude, sin revisión humana, así que es una medida de referencia y no una auditoría independiente. Mientras no se alcance la meta, los hechos siguen marcados <b>en prueba</b>' + (reglas ? '. Versión de reglas: ' + esc(reglas) : '') + '.</p>' +
    '<h3>Cobertura de los últimos 7 días</h3>' +
    '<div class="gq">' + gq(fN(sem.length), 'hechos vigentes') + gq(fN(varios), 'contados por varios medios') + gq(fN(conCifra), 'con cifra en el titular') + gq(fN(Object.keys(dep).length) + ' de ' + fN(lugares.length), 'departamentos y Bogotá con al menos un hecho') + '</div>' +
    (sinDep.length ? '<p>Sin hechos registrados esta semana: ' + esc(listaTxt13(sinDep.map(nomDep).sort(function (a, b) { return a.localeCompare(b, 'es'); }))) + '. Eso significa que ningún titular los reportó de forma medible, no que no haya pasado nada.</p>' : '') +
    '<h3>Lo que el radar no hace</h3><ul>' +
    '<li>No reemplaza la cifra oficial: las cifras de prensa son las que aparecen en titulares.</li>' +
    '<li>No lee el cuerpo de las notas, solo el titular; un hecho sin cifra en el titular queda sin cifra.</li>' +
    '<li>No toma posición política: solo cuenta, ubica y muestra la fuente.</li>' +
    '<li>Por ahora los hechos cubren Seguridad y Ambiente; los demás temas se suman uno por uno, cada uno con su propio banco de prueba.</li></ul>' +
    '<h3>Código y reglas</h3><p>Todo el código, las reglas del motor y las pruebas están en <a href="' + repo + '" target="_blank" rel="noopener noreferrer">GitHub</a>. Las llaves y la hoja de datos no están en el código: viven como secretos cifrados.</p>';
}

/* Botón «Método» en el encabezado, al lado del tema. */
(function () {
  var poner = function () {
    if (document.getElementById('bmet13')) return;
    var t = document.getElementById('btema'); if (!t) return;
    var b = document.createElement('button');
    b.className = 'btn bmet13'; b.id = 'bmet13'; b.type = 'button'; b.setAttribute('data-x13', 'metodo'); b.title = 'Cómo funciona el radar y cuánto acierta';
    b.textContent = 'Método';
    t.parentNode.insertBefore(b, t);
  };
  try { poner(); setTimeout(poner, 1500); } catch (e) { /* sin botón */ }
})();
