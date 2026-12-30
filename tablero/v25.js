/* ====================== v25 · Resúmenes sin huecos y con cada caja explicada ======================
   1. Información útil (pico y placa, dólar, clima, sorteos) va al final, a lo ancho, en dos columnas.
   2. Las dos columnas de arriba terminan a la misma altura: "Lo más reciente" muestra tantas notas como
      quepan junto a la columna izquierda. Así no queda espacio vacío ni a un lado ni al otro.
   3. Cada caja dice en una línea qué muestra y cómo se lee. Las cifras de arriba van en recuadros.
   4. Algunos titulares que una palabra suelta mandó a Ciencia y ambiente vuelven a su foco.
*/
/* Pronósticos del clima del día son información de servicio, no noticia. */
RX_UTIL24 = new RegExp(RX_UTIL24.source + '|probabilidad de lluvia|(?:temperatura|pron[oó]stico|clima)[^.]{0,40}(?:este|hoy|ma[nñ]ana)\\s+\\d{1,2}\\s+de', 'i');
RX_AVISO24 = new RegExp(RX_AVISO24.source + '|probabilidad de lluvia|(?:temperatura|pron[oó]stico|clima)[^.]{0,40}(?:este|hoy|ma[nñ]ana)\\s+\\d{1,2}\\s+de', 'i');

/* Ciencia y ambiente: "investigadores" de un crimen, una cárcel o una mascota no son ciencia ni ambiente. */
var RX_AMB25 = /miner[ií]a|deforest|tala\b|fauna|silvestre|tr[aá]fico de (?:especies|fauna)|incendio forestal|quema|r[ií]o\b.*contamin|contamin|derrame|vertimiento|especie/i;
toObj = (function (prev) {
  return function () {
    var r = prev.apply(this, arguments); if (!r) return r;
    if (GRUPO_DE[r.cat] !== 'Ciencia y ambiente' || RX_AMB25.test(r.t)) return r;
    var a = function (c, s) { if (CATS.indexOf(c) < 0) return; r.cat = c; r.g = GRUPO_DE[c]; r.sub = (CATALOGO.subs[c] || []).indexOf(s) >= 0 ? s : 'Otros temas'; };
    var t = r.t;
    if (/homicid|asesin|sicari|feminicid|masacre/i.test(t)) a('Seguridad y orden público', 'Homicidios y violencia');
    else if (/c[aá]rcel|abogado|Fiscal[ií]a|\bjuez\b|condena|imputa|trasladad[oa] .*c[aá]rcel/i.test(t)) a('Justicia y corrupción', 'Cortes y Fiscalía');
    else if (/estructuras criminales|banda criminal|delincuen|capturad|captura de|extorsi/i.test(t)) a('Seguridad y orden público', 'Seguridad ciudadana');
    else if (/\b(?:perr[oi]t?[ao]s?|gat[oi]t?[ao]s?|mascotas?|lomitos?|michis?)\b/i.test(t)) a('Otros temas', 'Animales y mascotas');
    return r;
  };
})(toObj);

(function () {
  var css = '' +
    '.ed24.ed25{align-items:stretch}.ed25>div{display:flex;flex-direction:column;gap:12px;min-width:0}.ed25>div>.ca24:last-child{flex:1 1 auto}' +
    '.ex25{margin:-6px 0 12px;font:400 13px/1.5 var(--sans);color:var(--dim)}' +
    '.k25{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:4px 0 14px}.k25>div{background:var(--panel2);border:1px solid var(--line2);border-radius:8px;padding:10px 12px;min-width:0}' +
    '.k25 b{display:block;font:800 22px/1.15 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}.k25 span{display:block;margin-top:3px;font:500 12.5px/1.35 var(--sans);color:var(--dim)}' +
    '.k25 b.up{color:var(--neg)}.k25 b.dn{color:var(--pos)}' +
    '.ot24 .lb25{font-weight:700;color:var(--ink)}' +
    '.se25{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin:24px 2px 0}.se25 h2{margin:0;font:800 19px/1.3 var(--sans);color:var(--ink)}.se25 p{margin:0;font:400 13px/1.5 var(--sans);color:var(--dim)}' +
    '.ut25{margin-top:12px}.ut25 .ul24{columns:2;column-gap:32px}.ut25 .ul24 li{break-inside:avoid}.ut25 .ul24 li:first-child{padding-top:8px}.ut25 .ul24 li:last-child{padding-bottom:8px}.ut25 .ul24 li{border-top:0;border-bottom:1px solid var(--line2)}' +
    '@media (max-width:1000px){.ed25>div>.ca24:last-child{flex:none}}' +
    '@media (max-width:760px){.k25{grid-template-columns:repeat(2,minmax(0,1fr))}.k25 b{font-size:20px}.ut25 .ul24{columns:1}.se25{margin-top:18px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

function caja25(titulo, explica, cuerpo, cls) {
  return '<section class="ca24' + (cls ? ' ' + cls : '') + '"><h3>' + titulo + '</h3>' + (explica ? '<p class="ex25">' + explica + '</p>' : '') + cuerpo + '</section>';
}
function seccion25(t, s) { return '<div class="se25"><h2>' + t + '</h2><p>' + s + '</p></div>'; }

/* Cuatro cifras arriba: se leen de un vistazo y el texto de abajo solo las completa. */
function cifrasClave25(hs, hp, extra) {
  var ns = notas20(hs), v = hs.filter(function (h) { return h.medios >= 2; }).length, p = hp.length || null;
  var dp = p ? Math.round((hs.length - p) / p * 100) : 0, pc = dp ? '; ahora hay un ' + fN(Math.abs(dp)) + ' % ' + (dp > 0 ? 'más' : 'menos') : '';
  var k = function (v, t, c) { return '<div><b' + (c ? ' class="' + c + '"' : '') + '>' + v + '</b><span>' + t + '</span></div>'; };
  return '<div class="k25">' + k(fN(hs.length), 'noticias distintas') + k(fN(nMedios20(ns)), 'medios que publicaron') +
    (p == null ? k('—', 'aún sin datos anteriores para comparar') : k(fN(hp.length), periodo21() === 'últimas 24 horas' ? 'hubo el día anterior' + pc : 'hubo en las ' + periodo21().replace(/^últimas /, '') + ' anteriores' + pc)) +
    (extra || k(fN(v), 'salieron en dos o más medios')) + '</div>';
}

/* La noticia principal con etiquetas claras: quién la cuenta, cuándo y qué más se dijo. */
function principal25(x, i) {
  var h = x.h, L = lee24(h), lu = lugarDe20(L.r) || lugarDe20(h.r), vi = {}, m = [], u = ult20(h);
  h.rs.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (r) { if (!vi[r.src]) { vi[r.src] = 1; m.push(enlace24(r, r.src)); } });
  var ot = otros24(h, i ? 1 : 2), af = x.a.slice(0, i ? 1 : 2);
  var cuando = u - h.t0 > 2 * H ? 'primera nota ' + haceTxt(h.t0) + ', la última ' + haceTxt(u) : haceTxt(h.t0);
  return '<li class="' + (i ? '' : 'p24') + '"><div>' + enlace24(L.r, L.t, 't24') +
    '<div class="me24">' + (h.medios > 1 ? '<b>La cuentan ' + fN(h.medios) + ' medios:</b> ' : '<b>La cuenta:</b> ') + m.slice(0, 4).join(', ') + (m.length > 4 ? ' y ' + fN(m.length - 4) + ' más' : '') + (lu ? ' · ' + esc(lu) : '') + ' · ' + cuando + '</div>' +
    (ot.length || af.length ? '<div class="ot24">' +
      ot.map(function (r) { return '<div><span class="lb25">Otro enfoque</span> (' + esc(r.src) + '): ' + enlace24(r, limpio24(r)) + '</div>'; }).join('') +
      af.map(function (a) { return '<div><span class="lb25">Relacionada</span> (' + enMedios24(a) + '): ' + enlace24(lee24(a).r, lee24(a).t) + '</div>'; }).join('') + '</div>' : '') +
    '</div>' + foto24(h) + '</li>';
}
function principales25(pr) {
  return caja25('Las noticias que más medios cuentan', 'Van primero las que publicaron más medios. Debajo de cada una: otro medio que la cuenta distinto y noticias relacionadas.', '<ol class="no24">' + pr.map(principal25).join('') + '</ol>');
}
function cifrasCaja25(hs, n) {
  var c = cifras24(hs, n); if (c.length < 2) return '';
  return caja25('Cifras en los titulares', 'Montos y porcentajes que traen los titulares. Toca el titular para leer la noticia.', '<ul class="ci24">' + c.map(function (x) { return '<li><strong>' + esc(x.c) + '</strong>' + enlace24(x.r, limpio24(x.r)) + ' <span>' + esc(x.r.src) + (x.h.medios > 1 ? ' y ' + pl20(x.h.medios - 1, 'medio más', 'medios más') : '') + '</span></li>'; }).join('') + '</ul>');
}
function lugarCaja25(hs) {
  var l = top(cnt(hs, function (h) { var l = lugar31(h); return l && l.ciu && l.ciu !== 'Sin ciudad' && l.ciu !== 'Sin dato' ? l.ciu + '|' + l.iso : ''; }), 7).filter(function (x) { return x[0]; }).slice(0, 6); if (l.length < 2) return '';
  return caja25('Dónde pasa', 'Municipios con más noticias. Toca uno para ver solo ese lugar.', '<div class="b21">' + l.map(function (x) { var p = x[0].split('|'); return barra21(p[0], x[1], l[0][1], 'var(--dat)', 'data-m19="' + esc(p[0]) + '" data-md19="' + esc(p[1]) + '"', S.f.mun === p[0] ? 'on' : ''); }).join('') + '</div>');
}
/* Se arma con muchas notas; al pintar se dejan solo las que caben junto a la columna izquierda. */
function ultimoCaja25(hs, usadas) {
  var l = hs.filter(function (h) { return !lee24(h).util && usadas.indexOf(h) < 0; }).sort(function (a, b) { return b.t0 - a.t0; }).slice(0, 30); if (l.length < 2) return '';
  return caja25('Lo más reciente', 'Las últimas notas publicadas, con su hora, aunque las cuente un solo medio.', '<ul class="ul24" data-r25="1">' + l.map(function (h) { return '<li><time>' + hhmm(h.t0) + '</time><div>' + enlace24(lee24(h).r, lee24(h).t) + ' <span>' + esc(lee24(h).r.src) + '</span></div></li>'; }).join('') + '</ul>');
}
function utilCaja25(hs) {
  var ps = {}, l = hs.filter(function (h) { var m = lee24(h).t.match(RX_AVISO24); if (!m) return false; var k = normT(m[0]).split(' ')[0]; ps[k] = (ps[k] || 0) + 1; return ps[k] <= 2; }).slice(0, 8); if (!l.length) return '';
  return caja25('Información útil', 'Datos de servicio del día: pico y placa, dólar, clima y sorteos. No son noticias, por eso van aparte.', '<ul class="ul24 s24">' + l.map(function (h) { return '<li><div>' + enlace24(lee24(h).r, lee24(h).t) + ' <span>' + esc(lee24(h).r.src) + '</span></div></li>'; }).join('') + '</ul>', 'ut25');
}
function hechos25(g) {
  var t = tablaHechos24(g); if (!t) return '';
  return t.replace('</h3>', '</h3><p class="ex25">Casos distintos que contó la prensa, semana contra semana. La última columna es la cifra oficial más reciente, para comparar.</p>');
}

/* ---------------- edición: todos los focos o varios ---------------- */
function edicion25(hs, hp) {
  var el = focos21(), gs = (el.length ? el : Object.keys(GRUPOS)).map(function (g) { var de = function (h) { return GRUPO_DE[h.r.cat] === g; }; return { g: g, l: hs.filter(de), p: hp.filter(de).length }; }).filter(function (x) { return x.l.length; }).sort(function (a, b) { return b.l.length - a.l.length; });
  var us = [], pr = toma24(hs, 5, us), ab = apertura24(hs, hp), asu = asuntos24(hs), t = (el.length ? lista20(el) : 'Lo que pasa') + (tituloDe24() || (el.length ? '' : ' en Colombia'));
  copia24(t, ab, pr, cifras24(hs, 4));
  var n = gs.length, cl = n === 8 ? ['', '', '', '', '', '', 'c6', 'c6'] : n === 7 ? ['', '', '', 'c3', 'c3', 'c3', 'c3'] : n === 5 ? ['', '', '', 'c6', 'c6'] : n === 4 || n === 2 ? ['c6', 'c6', 'c6', 'c6'] : n === 1 ? ['c12'] : [];
  var izq = '<section class="ca24">' + cabeza24(t) + cifrasClave25(hs, hp) + (asu.length ? '<p class="tx24">Los asuntos con más noticias son ' + pares24(asu, 3) + '.</p>' : '') + '</section>' + principales25(pr);
  var der = cifrasCaja25(hs, 5) + ultimoCaja25(hs, us);
  return '<div class="ed24 ed25"><div>' + izq + '</div><div>' + der + '</div></div>' +
    (n > 1 ? seccion25('Cada foco en breve', 'Cuántas noticias tuvo cada foco, de qué se habló más y sus tres noticias con más medios. Toca "Leer el informe" para ver el foco completo.') : '') +
    '<div class="fo24">' + gs.map(function (x, i) {
      var l = toma24(x.l.slice().sort(porMedios20), 3, us), a = asuntos24(x.l);
      return '<section class="ca24 ' + (cl[i] || '') + '"><h3 class="h24"><i style="background:' + COLG[x.g] + '"></i>' + esc(x.g) + '<small>' + pl20(x.l.length, 'noticia', 'noticias') + '</small></h3>' +
        '<p class="s24b">' + (a.length ? '<b>Más se habló de:</b> ' + pares24(a, 2) + '. ' : '') + (x.p ? cap(cambio20(x.l.length, x.p)) + '.' : '') + '</p>' +
        '<ul class="tl24">' + l.map(function (y) { return '<li>' + enlace24(lee24(y.h).r, lee24(y.h).t) + '<span>' + (y.h.medios > 1 ? fN(y.h.medios) + ' medios' : esc(lee24(y.h).r.src)) + ' · ' + haceTxt(y.h.t0) + '</span></li>'; }).join('') + '</ul>' +
        '<button type="button" class="ir24" data-i24="' + esc(x.g) + '">Leer el informe de ' + esc(x.g) + '</button></section>';
    }).join('') + '</div>' + utilCaja25(hs) + PIE24;
}

/* ---------------- informe de un foco ---------------- */
function informe25(g, hs, hp) {
  var us = [], pr = toma24(hs, 5, us), ab = apertura24(hs, hp), asu = asuntos24(hs), gr = hs.filter(function (h) { return h.crit >= 4; }).length, cats = GRUPOS[g].filter(function (c) { return S.f.cats.indexOf(c) >= 0; }), ent = grupoCompleto(g);
  var t = (ent ? g : lista20(cats)) + tituloDe24(), s = hay22() || S.f.q ? null : series20(cats), tem = top(cnt(hs, function (h) { return h.r.cat; }), 6);
  copia24(t, ab + (gr ? ' ' + (gr === 1 ? '1 tiene' : fN(gr) + ' tienen') + ' impacto alto o máximo.' : ''), pr, cifras24(hs, 4));
  var kg = '<div><b' + (gr ? ' class="up"' : '') + '>' + fN(gr) + '</b><span>de impacto alto o máximo</span></div>';
  var tx = (tem.length > 1 ? '<p class="tx24"><b>Por tema:</b> ' + pares24(tem, 4) + '.</p>' : '') + (asu.length ? '<p class="tx24"><b>Lo que más se cuenta:</b> ' + pares24(asu, 3) + '.</p>' : '') +
    (s ? '<p class="tx24"><b>La semana:</b> ' + fN(s.a) + ' notas en los últimos 7 días completos, frente a ' + fN(s.b) + ' en los 7 anteriores' + (s.f != null ? '. Para los próximos 7 se esperan unas ' + fN(s.f) : '') + '.</p>' : '');
  var izq = '<section class="ca24">' + cabeza24(t, COLG[g]) + cifrasClave25(hs, hp, kg) + tx + '</section>' + principales25(pr) + hechos25(g);
  var der = cifrasCaja25(hs, 5) + lugarCaja25(hs) + ultimoCaja25(hs, us);
  var sec = asu.slice(0, 9).map(function (a) { var l = hs.filter(function (h) { return h.r.sub === a[0]; }), y = toma24(l, 3, us); return { a: a, y: y }; }).filter(function (x) { return x.y.length; }), k = sec.length;
  if (k > 3 && k % 3 === 1) sec.pop(); k = sec.length; var cl = k === 1 ? 'c12' : k === 2 ? 'c6' : '';
  return '<div class="ed24 ed25"><div>' + izq + '</div><div>' + der + '</div></div>' +
    (k ? seccion25('Por asunto', 'Cada tarjeta es un asunto de este foco con sus noticias de más medios. "Ver solo este asunto" filtra todo el radar.') + '<div class="fo24">' + sec.map(function (x, i) {
      return '<section class="ca24 ' + (cl || (k % 3 === 2 && i >= k - 2 ? 'c6' : '')) + '"><h3 class="h24">' + esc(x.a[0]) + '<small>' + pl20(x.a[1], 'noticia', 'noticias') + '</small></h3><ul class="tl24">' + x.y.map(function (y) { return '<li>' + enlace24(lee24(y.h).r, lee24(y.h).t) + '<span>' + (y.h.medios > 1 ? fN(y.h.medios) + ' medios' : esc(lee24(y.h).r.src)) + (lugarDe20(y.h.r) ? ' · ' + esc(lugarDe20(y.h.r)) : '') + ' · ' + haceTxt(y.h.t0) + '</span></li>'; }).join('') + '</ul>' + (S.f.asu[0] === x.a[0] ? '' : '<button type="button" class="ir24" data-x22="asu|' + esc(x.a[0]) + '">Ver solo este asunto</button>') + '</section>';
    }).join('') + '</div>' : '') + utilCaja25(hs) + PIE24;
}

VISTAS.resumen = function () {
  cargarPred(); cargarHechos();
  var hs = unicas20().slice().sort(porMedios20), hp = unicas20(true), el = focos21();
  if (!hs.length) { S.cp24 = ''; return filtro24() + '<section class="ca24"><p class="tx24">No hay noticias con estos filtros. Quita un filtro o amplía el periodo.</p></section>'; }
  return filtro24() + (el.length === 1 ? informe25(el[0], hs, hp) : edicion25(hs, hp));
};

/* Empareja las dos columnas: deja en "Lo más reciente" solo las notas que caben. */
function emparejar25() {
  if (S.vista !== 'resumen') return;
  Array.prototype.forEach.call(document.querySelectorAll('.ed25'), function (ed) {
    var L = ed.children[0], R = ed.children[1], ul = R && R.querySelector('[data-r25]'); if (!ul) return;
    var li = ul.children, i;
    for (i = 0; i < li.length; i++) li[i].style.display = '';
    if (getComputedStyle(ed).gridTemplateColumns.split(' ').length < 2) { for (i = 8; i < li.length; i++) li[i].style.display = 'none'; return; }
    // Se mide con las columnas a su altura natural; después vuelven a estirarse juntas.
    ed.style.alignItems = 'start';
    var alto = function () { return R.getBoundingClientRect().height; }, meta = L.getBoundingClientRect().height;
    for (i = li.length - 1; i >= 3 && alto() > meta + 1; i--) li[i].style.display = 'none';
    ed.style.alignItems = '';
  });
}
DESPUES.push(emparejar25);
(function () { var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(emparejar25, 150); }); })();
// Las fotos cambian la altura de la columna izquierda cuando terminan de cargar.
document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG' && e.target.closest && e.target.closest('.ed25')) { clearTimeout(emparejar25.t); emparejar25.t = setTimeout(emparejar25, 80); } }, true);
