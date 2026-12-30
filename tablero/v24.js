/* ====================== v24 · Resúmenes: un informe que se lee ======================
   Sin foco elegido sale la edición del periodo: lo principal del país y un bloque por foco.
   Con un foco elegido sale su informe: lo principal, cifras, lugares y cada asunto con sus noticias.
   Se elige con los mismos focos, periodo y filtros de Gráficos; no hay una selección aparte.
   Los textos salen de conteos y titulares publicados. El orden lo da cuántos medios cuentan cada noticia.
*/
/* Titulares que una palabra suelta mandó al foco equivocado. Solo casos sin duda. */
var RX_LLUVIA24 = /d[ée]ficit (?:de|h[ií]drico|en) ?(?:lluvias?|agua|precipitaciones)?|sequ[ií]a|escasez de agua|racionamiento de agua/i;
var RX_FUTBOL24 = /\b(?:FIFA|Conmebol|Dimayor|Liga BetPlay|Boyac[aá] Chic[oó]|Once Caldas|Copa Libertadores|Copa Sudamericana)\b|\bSanta Fe\b.*\b(?:fichar|fichaje|Millonarios|delantero|t[eé]cnico|hinchas)\b/;
var RX_SORTEO24 = /\b(?:sorteo|loter[ií]a|chance|baloto|n[uú]mero ganador)\b/i;
toObj = (function (prev) {
  return function () {
    var r = prev.apply(this, arguments); if (!r) return r;
    var a = function (c, s) { if (CATS.indexOf(c) < 0) return; r.cat = c; r.g = GRUPO_DE[c]; r.sub = (CATALOGO.subs[c] || []).indexOf(s) >= 0 ? s : 'Otros temas'; };
    if (r.cat !== 'Deporte' && r.crit < 4 && RX_FUTBOL24.test(r.t)) a('Deporte', 'Fútbol');
    else if (r.cat !== 'Otros temas' && /resultados?|ganador|cay[oó]/i.test(r.t) && RX_SORTEO24.test(r.t)) a('Otros temas', 'Consumo y vida diaria');
    else if (GRUPO_DE[r.cat] === 'Economía' && r.cat !== 'Agro y campo' && /lluvia|agua|sequ[ií]a|h[ií]drico|precipitac/i.test(r.t) && RX_LLUVIA24.test(r.t)) a('Ambiente y clima', 'Clima y desastres');
    return r;
  };
})(toObj);

(function () {
  var css = '' +
    'body[data-v="resumen"] #vista{--lk:var(--acc)}body.light[data-v="resumen"] #vista{--lk:#3F78A8}' +
    '.ed24{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:12px;align-items:start}.ed24>div{display:grid;gap:12px;min-width:0}' +
    '.ca24{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:20px 22px;min-width:0}.ca24>h3{margin:0 0 10px;font:700 16px/1.3 var(--sans);color:var(--ink)}' +
    '.en24{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px 20px;margin-bottom:12px}.en24 h2{margin:0;font:800 24px/1.25 var(--sans);color:var(--ink)}.en24 h2 i{display:inline-block;width:13px;height:13px;border-radius:3px;margin-right:10px}.en24 p{margin:3px 0 0;font:500 13px var(--sans);color:var(--dim)}' +
    '.bo24{display:flex;flex-wrap:wrap;gap:8px}.bo24 button{font:600 13px var(--sans);min-height:38px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);cursor:pointer}.bo24 button:hover{border-color:var(--dim)}' +
    '.tx24{margin:0;font:400 16px/1.65 var(--sans);color:var(--ink)}.tx24+.tx24{margin-top:8px}.tx24 b{font-weight:700}' +
    '.no24{list-style:none;margin:0;padding:0}.no24>li{display:flex;gap:16px;align-items:flex-start;padding:15px 0;border-top:1px solid var(--line2)}.no24>li:first-child{border-top:0;padding-top:2px}.no24>li:last-child{padding-bottom:0}.no24>li>div{flex:1;min-width:0}' +
    '.no24 .t24{font:700 16.5px/1.38 var(--sans);color:var(--ink);text-decoration:none}.no24>li.p24 .t24{font-size:21px;line-height:1.3}.ca24 a:hover{text-decoration:underline}.no24 img{width:148px;height:98px;object-fit:cover;border-radius:6px;flex:none}.no24>li.p24 img{width:230px;height:150px}' +
    '.me24{font:400 13px/1.5 var(--sans);color:var(--dim);margin-top:5px}.me24 b{color:var(--ink);font-weight:700}.me24 a{color:var(--lk);text-decoration:none}' +
    '.ot24{margin:7px 0 0;padding:0 0 0 14px;border-left:2px solid var(--line);font:400 13.5px/1.5 var(--sans);color:var(--dim)}.ot24 a{color:var(--ink);text-decoration:none}.ot24 div+div{margin-top:4px}' +
    '.ci24{list-style:none;margin:0;padding:0}.ci24 li{padding:10px 0;border-top:1px solid var(--line2)}.ci24 li:first-child{border-top:0;padding-top:0}.ci24 li:last-child{padding-bottom:0}.ci24 strong{display:block;font:800 21px/1.25 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.ci24 a{font:500 13.5px/1.45 var(--sans);color:var(--ink);text-decoration:none}.ci24 span{font:400 12.5px var(--sans);color:var(--dim)}' +
    '.ul24{list-style:none;margin:0;padding:0}.ul24 li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;padding:8px 0;border-top:1px solid var(--line2);font:500 13.5px/1.45 var(--sans)}.ul24 li:first-child{border-top:0;padding-top:0}.ul24 li:last-child{padding-bottom:0}.ul24.s24 li{grid-template-columns:minmax(0,1fr)}.ul24 a{color:var(--ink);text-decoration:none}.ul24 time{color:var(--dim);font-variant-numeric:tabular-nums}.ul24 span{color:var(--dim);font-weight:400}' +
    '.fo24{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px;margin-top:12px}.fo24>.ca24{grid-column:span 4;display:flex;flex-direction:column;padding:18px 20px}.fo24>.c3{grid-column:span 3}.fo24>.c6{grid-column:span 6}.fo24>.c12{grid-column:1/-1}' +
    '.fo24 .h24{display:flex;align-items:baseline;gap:9px;margin:0 0 3px;font:700 16px/1.3 var(--sans);color:var(--ink)}.fo24 .h24 i{width:11px;height:11px;border-radius:2px;flex:none;align-self:center}.fo24 .h24 small{margin-left:auto;font:600 13px var(--sans);color:var(--dim);white-space:nowrap}.fo24 .s24b{margin:0 0 10px;font:400 13px/1.5 var(--sans);color:var(--dim)}' +
    '.tl24{list-style:none;margin:0 0 14px;padding:0}.tl24 li{padding:9px 0;border-top:1px solid var(--line2);font:600 14px/1.42 var(--sans)}.tl24 li:last-child{padding-bottom:0}.tl24 a{color:var(--ink);text-decoration:none}.tl24 span{display:block;font:400 12.5px/1.4 var(--sans);color:var(--dim);margin-top:2px}' +
    '.fo24 .ir24{margin-top:auto;align-self:flex-start;font:700 13px var(--sans);color:var(--lk);background:none;border:0;padding:4px 0;cursor:pointer;text-align:left}.fo24 .ir24:hover{text-decoration:underline}' +
    '.tb24{width:100%;border-collapse:collapse;font:500 14px var(--sans);color:var(--ink)}.tb24 th{font:600 12.5px/1.35 var(--sans);color:var(--dim);text-align:right;padding:0 0 8px 14px;vertical-align:bottom}.tb24 td{padding:9px 0 9px 14px;border-top:1px solid var(--line2);text-align:right;font-variant-numeric:tabular-nums}.tb24 th:first-child,.tb24 td:first-child{text-align:left;padding-left:0}.tb24 td b{font-weight:700}' +
    '.pi24{margin:14px 0 0;font:400 12.5px/1.55 var(--sans);color:var(--dim)}' +
    '.ca24 a:focus-visible,.ca24 button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '@media (max-width:1200px){.fo24>.ca24,.fo24>.c3{grid-column:span 6}.fo24>.c12{grid-column:1/-1}}' +
    '@media (max-width:1000px){.ed24{grid-template-columns:minmax(0,1fr)}}' +
    '@media (max-width:760px){.fo24>.ca24,.fo24>.c3,.fo24>.c6{grid-column:1/-1}.ca24,.fo24>.ca24{padding:16px}.en24 h2{font-size:21px}.bo24{width:100%}.bo24 button{flex:1;min-height:44px}.tx24{font-size:15.5px}.no24>li.p24{flex-direction:column-reverse;gap:10px}.no24>li.p24>div{width:100%}.no24>li.p24 img{width:100%;height:190px}.no24>li.p24 .t24{font-size:19px}.no24 img{width:96px;height:72px}.no24 .t24{font-size:15.5px}.tl24 li,.ul24 li{padding:11px 0}.tb24{font-size:13px}.tb24 th,.tb24 td{padding-left:8px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* ---------------- lectura de titulares ---------------- */
/* Sorteos, pico y placa, novenas y horarios sirven, pero no son la noticia del día: van aparte. */
var RX_UTIL24 = /pico y (?:placa|c[eé]dula)|hor[oó]scopo|loter[ií]a|\bchance\b|\bsorteo\b|\bbaloto\b|novena de (?:aguinaldos|navidad)|la novena\b|villancicos|d[oó]nde ver|a qu[eé] hora|^en vivo|en vivo[:|]|precio del d[oó]lar|d[oó]lar hoy|clima (?:de |para )?hoy|pron[oó]stico del (?:clima|tiempo)|santo del d[ií]a|esp[ií]ritu de la navidad|cortes de (?:agua|luz|energ[ií]a)|^c[oó]mo (?:consultar|reclamar|solicitar|sacar|hacer)/i;
var RX_AVISO24 = /pico y (?:placa|c[eé]dula)|precio del d[oó]lar|d[oó]lar hoy|cortes de (?:agua|luz|energ[ií]a)|clima (?:de |para )?hoy|pron[oó]stico del (?:clima|tiempo)|loter[ií]a|\bchance\b|\bsorteo\b/i;
var RX_FLOJO24 = /^[¿¡]|\?|^(?:as[ií]|est[eoa]s?|qu[eé]|por qu[eé]|qui[eé]n(?:es)?|c[oó]mo|video|en video|“|‘|"|')/i;
/* Quita el nombre del medio que algunos titulares traen al final. */
function limpio24(r) { return r.t.replace(/\s*[|–-]\s*([^|–-]{3,40})$/, function (m, f) { return normT(f) === normT(r.src) || normT(f).indexOf(normT(r.src)) === 0 ? '' : m; }).trim(); }
function fi24(r) { return r._tk || (r._tk = fichas(r.t)); }
/* Titular de una noticia: el que más palabras comparte con los de los demás medios. Una pregunta o un gancho solo gana si no hay otro. */
function lee24(h) {
  if (h._l24) return h._l24;
  var tf = {}; h.rs.forEach(function (r) { fi24(r).forEach(function (w) { tf[w] = (tf[w] || 0) + 1; }); });
  var de = S.f.cats, l = h.rs.map(function (r) {
    var k = fi24(r), p = k.length ? suma(k.map(function (w) { return tf[w]; })) / k.length * Math.sqrt(Math.min(k.length, 9)) : 0;
    if (RX_FLOJO24.test(r.t)) p *= .6; if (r.t.length > 150) p *= .85; if (r.t.length < 40) p *= .85; if (de.indexOf(r.cat) < 0) p *= .9;
    return [p, r];
  }).sort(function (a, b) { return b[0] - a[0] || a[1].ts - b[1].ts; });
  var nu = {}; Object.keys(tf).forEach(function (w) { if (tf[w] >= Math.max(1, h.rs.length * .25)) nu[w] = 1; });
  fi24(l[0][1]).forEach(function (w) { nu[w] = 1; });
  return (h._l24 = { r: l[0][1], t: limpio24(l[0][1]), nu: nu, util: RX_UTIL24.test(l[0][1].t) });
}
/* Dos noticias son del mismo asunto si comparten 3 palabras propias y al menos el 45 % de la más corta. */
function afin24(a, b) { var x = Object.keys(lee24(a).nu), y = lee24(b).nu, c = x.filter(function (w) { return y[w]; }).length; return c >= 3 && c / Math.min(x.length, Object.keys(y).length) >= .45; }
/* Toma n noticias sin repetir asunto; lo afín queda bajo la principal. usadas evita que salga dos veces en la página. */
function toma24(hs, n, usadas) {
  var o = [];
  for (var i = 0; i < hs.length && i < 400; i++) {
    var h = hs[i]; if (usadas.indexOf(h) >= 0 || lee24(h).util) continue;
    var p = o.filter(function (x) { return afin24(x.h, h); })[0];
    if (p) { p.a.push(h); usadas.push(h); continue; }
    if (o.length >= n) { if (i > 80) break; continue; }
    if (usadas.some(function (u) { return afin24(u, h); })) continue;
    o.push({ h: h, a: [] }); usadas.push(h);
  }
  return o;
}
function enlace24(r, t, c) { var u = url20(r); return u ? '<a' + (c ? ' class="' + c + '"' : '') + ' href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(t) + '</a>' : '<span' + (c ? ' class="' + c + '"' : '') + '>' + esc(t) + '</span>'; }
function enMedios24(h) { return h.medios === 1 ? esc(lee24(h).r.src) : '<b>' + fN(h.medios) + ' medios</b>'; }
function foto24(h) { if (GRUPO_DE[h.r.cat] === 'Seguridad y paz' || h.crit >= 4) return ''; var f = fotoDe(h); return f && f.img ? '<img src="' + esc(f.img) + '" alt="" title="Foto: ' + esc(f.r && f.r.src || h.r.src) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-quitar="1">' : ''; }
/* Hasta dos titulares de otros medios que agregan datos al principal. */
function otros24(h, n) {
  var L = lee24(h), ya = {}, vi = {}; vi[L.r.src] = 1; fi24(L.r).forEach(function (w) { ya[w] = 1; }); var o = [];
  while (o.length < n) {
    var m = null, pm = 3; h.rs.forEach(function (r) {
      if (vi[r.src] || RX_FLOJO24.test(r.t) || r.t.length > 170) return; var k = fi24(r), nv = k.filter(function (w) { return !ya[w]; }).length; if (nv > pm) { pm = nv; m = r; }
    });
    if (!m) break; o.push(m); vi[m.src] = 1; fi24(m).forEach(function (w) { ya[w] = 1; });
  }
  return o;
}
function principal24(x, i, corto) {
  var h = x.h, L = lee24(h), lu = lugarDe20(L.r) || lugarDe20(h.r), vi = {}, m = [], u = ult20(h);
  h.rs.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (r) { if (!vi[r.src]) { vi[r.src] = 1; m.push(enlace24(r, r.src)); } });
  var ot = corto ? [] : otros24(h, i ? 1 : 2), af = x.a.slice(0, i ? 1 : 2);
  return '<li class="' + (i ? '' : 'p24') + '"><div>' + enlace24(L.r, L.t, 't24') +
    '<div class="me24">' + (h.medios > 1 ? '<b>' + fN(h.medios) + ' medios:</b> ' : '') + m.slice(0, 4).join(', ') + (m.length > 4 ? ' y ' + fN(m.length - 4) + ' más' : '') + (lu ? ' · ' + esc(lu) : '') + ' · ' + haceTxt(h.t0) + (u - h.t0 > 2 * H ? ', última nota ' + haceTxt(u) : '') + '</div>' +
    (ot.length || af.length ? '<div class="ot24">' + ot.map(function (r) { return '<div>' + esc(r.src) + ': ' + enlace24(r, limpio24(r)) + '</div>'; }).join('') + af.map(function (a) { return '<div>También: ' + enlace24(lee24(a).r, lee24(a).t) + ' (' + enMedios24(a) + ')</div>'; }).join('') + '</div>' : '') +
    '</div>' + foto24(h) + '</li>';
}

/* ---------------- cifras que traen los titulares ---------------- */
var RX_CIFRA24 = /(?:US\$|\$)\s?\d[\d.,]*(?:\s(?:mil\s)?(?:millones|billones))?|\d[\d.,]*\s?%|\d[\d.,]*\s(?:mil\s)?(?:millones|billones)\b(?!\s(?:de\saños|días))/;
function cifras24(hs, n) {
  var o = [], ya = {}, ps = {};
  hs.some(function (h) {
    if (lee24(h).util) return false;
    var L = lee24(h), l = [L.r].concat(h.rs), r = l.filter(function (x) { return RX_CIFRA24.test(x.t) && !/^¿|\?/.test(x.t); })[0]; if (!r) return false;
    var c = r.t.match(RX_CIFRA24)[0].replace(/[.,]+$/, '').replace(/\s?%$/, ' %').replace(/\$\s/, '$'), s = h.r.sub;
    if (ya[c] || (ps[s] || 0) >= 2 || o.some(function (x) { return afin24(x.h, h); })) return false;
    ya[c] = 1; ps[s] = (ps[s] || 0) + 1; o.push({ h: h, r: r, c: c }); return o.length >= n;
  });
  return o;
}
function cajaCifras24(hs, n) { var c = cifras24(hs, n); return c.length < 2 ? '' : '<section class="ca24"><h3>Cifras en los titulares</h3><ul class="ci24">' + c.map(function (x) { return '<li><strong>' + esc(x.c) + '</strong>' + enlace24(x.r, limpio24(x.r)) + ' <span>' + esc(x.r.src) + (x.h.medios > 1 ? ' y ' + pl20(x.h.medios - 1, 'medio más', 'medios más') : '') + '</span></li>'; }).join('') + '</ul></section>'; }
function cajaUltimo24(hs, n, usadas) {
  var l = hs.filter(function (h) { return !lee24(h).util && usadas.indexOf(h) < 0; }).sort(function (a, b) { return b.t0 - a.t0; }).slice(0, n); if (l.length < 2) return '';
  l.forEach(function (h) { usadas.push(h); });
  return '<section class="ca24"><h3>Lo más reciente</h3><ul class="ul24">' + l.map(function (h) { return '<li><time>' + hhmm(h.t0) + '</time><div>' + enlace24(lee24(h).r, lee24(h).t) + ' <span>' + esc(lee24(h).r.src) + '</span></div></li>'; }).join('') + '</ul></section>';
}
function cajaUtil24(hs, n) {
  var ps = {}, l = hs.filter(function (h) { var m = lee24(h).t.match(RX_AVISO24); if (!m) return false; var k = normT(m[0]).split(' ')[0]; ps[k] = (ps[k] || 0) + 1; return ps[k] <= 2; }).slice(0, n); if (!l.length) return '';
  return '<section class="ca24"><h3>Información útil</h3><ul class="ul24 s24">' + l.map(function (h) { return '<li><div>' + enlace24(lee24(h).r, lee24(h).t) + ' <span>' + esc(lee24(h).r.src) + '</span></div></li>'; }).join('') + '</ul></section>';
}
function cajaLugar24(hs) {
  var l = top(cnt(hs, function (h) { var l = lugar31(h); return l && l.ciu && l.ciu !== 'Sin ciudad' && l.ciu !== 'Sin dato' ? l.ciu + '|' + l.iso : ''; }), 7).filter(function (x) { return x[0]; }).slice(0, 6); if (l.length < 2) return '';
  return '<section class="ca24"><h3>Dónde pasa</h3><div class="b21">' + l.map(function (x) { var p = x[0].split('|'); return barra21(p[0], x[1], l[0][1], 'var(--dat)', 'data-m19="' + esc(p[0]) + '" data-md19="' + esc(p[1]) + '"', S.f.mun === p[0] ? 'on' : ''); }).join('') + '</div></section>';
}

/* ---------------- textos ---------------- */
function pares24(a, n) { return lista20(a.slice(0, n).map(function (x) { return esc(x[0]) + ' (' + fN(x[1]) + ')'; })); }
function asuntos24(hs) { return top(cnt(hs, function (h) { return h.r.sub === 'Otros temas' ? '' : h.r.sub; }), 9).filter(function (x) { return x[0]; }); }
function tituloDe24() { var l = lugar19(); return S.f.dep || S.f.mun ? ' en ' + l : ''; }
function apertura24(hs, hp) {
  var ns = notas20(hs), v = hs.filter(function (h) { return h.medios >= 2; }).length;
  return '<b>' + pl20(hs.length, 'noticia única', 'noticias únicas') + '</b> de ' + pl20(nMedios20(ns), 'medio', 'medios') + ' en las ' + periodo21() + ': ' + cambio20(hs.length, hp.length) + '. ' + (v ? (v === 1 ? '1 salió' : fN(v) + ' salieron') + ' en dos o más medios.' : 'Ninguna salió en más de un medio.');
}
function cabeza24(t, col) {
  return '<div class="en24"><div><h2>' + (col ? '<i style="background:' + col + '"></i>' : '') + esc(t) + '</h2><p>' + cap(periodo21()) + ', hasta las ' + hhmm(now()) + '</p></div><div class="bo24"><button type="button" data-cp24="1">Copiar resumen</button><button type="button" data-no24="1">Ver las noticias</button></div></div>';
}
var PIE24 = '<p class="pi24">Este informe se arma solo con conteos y titulares publicados, sin opinión. El orden depende de cuántos medios cuentan cada noticia. Que salga en varios muestra su cobertura, no garantiza que sea cierta: abre las fuentes para comprobarla.</p>';
function copia24(t, abre, l, ci) {
  var q = function (s) { var d = document.createElement('div'); d.innerHTML = s; return d.textContent; };
  S.cp24 = t + '\n' + cap(periodo21()) + ', hasta las ' + hhmm(now()) + '\n\n' + q(abre) + '\n\n' + l.map(function (x, i) { var L = lee24(x.h), u = url20(L.r); return (i + 1) + '. ' + L.t + ' (' + (x.h.medios > 1 ? fN(x.h.medios) + ' medios' : L.r.src) + ')' + (u && !/news\.google\./.test(u) ? '\n' + u : ''); }).join('\n') +
    (ci.length ? '\n\nCifras en los titulares\n' + ci.map(function (x) { return x.c + ': ' + limpio24(x.r) + ' (' + x.r.src + ')'; }).join('\n') : '') + '\n\nRadar Noticias, gratis: https://andrespalma1097-debug.github.io/radar/';
}

/* ---------------- edición del periodo: todos los focos o varios ---------------- */
function edicion24(hs, hp) {
  var el = focos21(), gs = (el.length ? el : Object.keys(GRUPOS)).map(function (g) { var de = function (h) { return GRUPO_DE[h.r.cat] === g; }; return { g: g, l: hs.filter(de), p: hp.filter(de).length }; }).filter(function (x) { return x.l.length; }).sort(function (a, b) { return b.l.length - a.l.length; });
  var us = [], pr = toma24(hs, 5, us), ab = apertura24(hs, hp), asu = asuntos24(hs), t = (el.length ? lista20(el) : 'Lo que pasa') + (tituloDe24() || (el.length ? '' : ' en Colombia'));
  copia24(t, ab, pr, cifras24(hs, 4));
  var lado = cajaCifras24(hs, 5) + cajaUtil24(hs, 4), n = gs.length, cl = n === 8 ? ['', '', '', '', '', '', 'c6', 'c6'] : n === 7 ? ['', '', '', 'c3', 'c3', 'c3', 'c3'] : n === 5 ? ['', '', '', 'c6', 'c6'] : n === 4 || n === 2 ? ['c6', 'c6', 'c6', 'c6'] : n === 1 ? ['c12'] : [];
  return '<div class="ed24"><div><section class="ca24">' + cabeza24(t) + '<p class="tx24">' + ab + '</p>' + (asu.length ? '<p class="tx24">Los asuntos con más noticias son ' + pares24(asu, 3) + '.</p>' : '') + '</section>' +
    '<section class="ca24"><h3>Las noticias que más medios cuentan</h3><ol class="no24">' + pr.map(function (x, i) { return principal24(x, i); }).join('') + '</ol></section></div><div>' + (lado || cajaUltimo24(hs, 8, us) + cajaLugar24(hs)) + '</div></div>' +
    '<div class="fo24">' + gs.map(function (x, i) {
      var l = toma24(x.l.slice().sort(porMedios20), 3, us), a = asuntos24(x.l);
      return '<section class="ca24 ' + (cl[i] || '') + '"><h3 class="h24"><i style="background:' + COLG[x.g] + '"></i>' + esc(x.g) + '<small>' + pl20(x.l.length, 'noticia', 'noticias') + '</small></h3><p class="s24b">' + (a.length ? 'Sobre todo ' + pares24(a, 2) + '. ' : '') + (x.p ? cap(cambio20(x.l.length, x.p)) + '.' : '') + '</p><ul class="tl24">' + l.map(function (y) { return '<li>' + enlace24(lee24(y.h).r, lee24(y.h).t) + '<span>' + (y.h.medios > 1 ? fN(y.h.medios) + ' medios' : esc(lee24(y.h).r.src)) + ' · ' + haceTxt(y.h.t0) + '</span></li>'; }).join('') + '</ul><button type="button" class="ir24" data-i24="' + esc(x.g) + '">Leer el informe de ' + esc(x.g) + '</button></section>';
    }).join('') + '</div>' + PIE24;
}

/* ---------------- informe de un foco ---------------- */
function tablaHechos24(g) {
  if (!S.H || !S.H.listo || (g !== 'Seguridad y paz' && g !== 'Ciencia y ambiente') || S.f.mun) return '';
  var seg = g === 'Seguridad y paz', cf = conteoFilas18(), hoy = dia18(now()), a0 = sumaDias18(hoy, -7), a1 = sumaDias18(hoy, -1), b0 = sumaDias18(hoy, -14), b1 = sumaDias18(hoy, -8), hay = 0;
  var f = (seg ? SEG18 : AMB18).map(function (d) {
    var a = hechosEntre18(cf, d.tipos, a0, a1), b = hechosEntre18(cf, d.tipos, b0, b1), o = seg ? oficial18(d.of) : null; hay += a + b;
    return '<tr><td>' + esc(d.n) + '</td><td><b>' + fN(a) + '</b></td><td>' + fN(b) + '</td>' + (seg ? '<td>' + (o ? '<b>' + fN(o.v) + '</b> en ' + esc(mesTxt18(o.mes)) : 'Sin dato') + '</td>' : '') + '</tr>';
  }).join('');
  if (!hay) return '';
  return '<section class="ca24"><h3>Hechos ' + (seg ? 'de seguridad' : 'de ambiente') + tituloDe24() + '</h3><table class="tb24"><thead><tr><th>Casos que reportó la prensa</th><th>Últimos 7 días completos</th><th>7 días anteriores</th>' + (seg ? '<th>Cifra oficial de la Policía</th>' : '') + '</tr></thead><tbody>' + f + '</tbody></table><p class="pi24">Cada caso se cuenta una vez y solo si se sabe dónde pasó.' + (seg ? ' La prensa cuenta menos casos que la Policía: no todos llegan a los medios.' : '') + '</p></section>';
}
function informe24(g, hs, hp) {
  var us = [], pr = toma24(hs, 5, us), ab = apertura24(hs, hp), asu = asuntos24(hs), gr = hs.filter(function (h) { return h.crit >= 4; }).length, cats = GRUPOS[g].filter(function (c) { return S.f.cats.indexOf(c) >= 0; }), ent = grupoCompleto(g);
  var t = (ent ? g : lista20(cats)) + tituloDe24(), s = hay22() || S.f.q ? null : series20(cats), tem = top(cnt(hs, function (h) { return h.r.cat; }), 6);
  copia24(t, ab, pr, cifras24(hs, 4));
  var tx = '<p class="tx24">' + ab + (gr ? ' ' + (gr === 1 ? '1 tiene' : fN(gr) + ' tienen') + ' impacto alto o máximo.' : '') + '</p><p class="tx24">' + (tem.length > 1 ? 'Por tema: ' + pares24(tem, 4) + '. ' : '') + (asu.length ? 'Lo que más se cuenta: ' + pares24(asu, 3) + '. ' : '') +
    (s ? 'En los últimos 7 días completos hubo ' + fN(s.a) + ' notas, frente a ' + fN(s.b) + ' en los 7 anteriores' + (s.f != null ? '; el pronóstico para los próximos 7 es de unas ' + fN(s.f) : '') + '.' : '') + '</p>';
  var ti = tablaHechos24(g), izq = '<section class="ca24">' + cabeza24(t, COLG[g]) + tx + '</section><section class="ca24"><h3>Las noticias que más medios cuentan</h3><ol class="no24">' + pr.map(function (x, i) { return principal24(x, i); }).join('') + '</ol></section>' + ti;
  var sec = asu.slice(0, 9).map(function (a) { var l = hs.filter(function (h) { return h.r.sub === a[0]; }), y = toma24(l, 3, us); return { a: a, y: y }; }).filter(function (x) { return x.y.length; }), k = sec.length;
  // Filas de tres; si sobran una o dos, se quitan o se reparten para no dejar huecos.
  if (k > 3 && k % 3 === 1) sec.pop(); k = sec.length; var cl = k === 1 ? 'c12' : k === 2 ? 'c6' : '';
  var der = cajaCifras24(hs, 5) + cajaLugar24(hs) + cajaUltimo24(hs, ti ? 9 : 6, us) + cajaUtil24(hs, 3);
  return '<div class="ed24"><div>' + izq + '</div><div>' + der + '</div></div>' + (k ? '<div class="fo24">' + sec.map(function (x, i) {
    return '<section class="ca24 ' + (cl || (k % 3 === 2 && i >= k - 2 ? 'c6' : '')) + '"><h3 class="h24">' + esc(x.a[0]) + '<small>' + pl20(x.a[1], 'noticia', 'noticias') + '</small></h3><ul class="tl24">' + x.y.map(function (y) { return '<li>' + enlace24(lee24(y.h).r, lee24(y.h).t) + '<span>' + (y.h.medios > 1 ? fN(y.h.medios) + ' medios' : esc(lee24(y.h).r.src)) + (lugarDe20(y.h.r) ? ' · ' + esc(lugarDe20(y.h.r)) : '') + ' · ' + haceTxt(y.h.t0) + '</span></li>'; }).join('') + '</ul>' + (S.f.asu[0] === x.a[0] ? '' : '<button type="button" class="ir24" data-x22="asu|' + esc(x.a[0]) + '">Ver solo este asunto</button>') + '</section>';
  }).join('') + '</div>' : '') + PIE24;
}

function filtro24() {
  var tod = sin22(false, null, true), cg = cnt(tod, function (h) { return GRUPO_DE[h.r.cat]; }), el = focos21();
  return '<div class="fl21"><div class="ch20" role="group" aria-label="Focos, puedes elegir varios"><button type="button" data-f21="" class="' + (el.length ? '' : 'on') + '" aria-pressed="' + !el.length + '">Todos los focos<small>' + fN(tod.length) + '</small></button>' +
    Object.keys(GRUPOS).map(function (g) { var on = elegido21(g); return '<button type="button" data-f21="' + esc(g) + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"><i style="background:' + COLG[g] + '"></i>' + esc(g) + '<small>' + fN(cg[g] || 0) + '</small></button>'; }).join('') + '</div>' +
    '<div class="pe21" role="group" aria-label="Periodo">' + [6, 12, 24, 48].map(function (h) { return '<button type="button" data-h21="' + h + '" class="' + (S.f.h === h ? 'on' : '') + '" aria-pressed="' + (S.f.h === h) + '">' + h + ' h</button>'; }).join('') + '</div></div>';
}
VISTAS.resumen = function () {
  cargarPred(); cargarHechos();
  var hs = unicas20().slice().sort(porMedios20), hp = unicas20(true), el = focos21();
  if (!hs.length) { S.cp24 = ''; return filtro24() + '<section class="ca24"><p class="tx24">No hay noticias con estos filtros. Quita un filtro o amplía el periodo.</p></section>'; }
  return filtro24() + (el.length === 1 ? informe24(el[0], hs, hp) : edicion24(hs, hp));
};

function copiar24() {
  var t = S.cp24; if (!t) return;
  var viejo = function () { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* no se pudo */ } a.remove(); avisar(ok ? 'Resumen copiado, listo para pegar' : 'Tu navegador no dejó copiar'); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { avisar('Resumen copiado, listo para pegar'); }, viejo); else viejo();
}
document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest) return;
  if ((b = t.closest('[data-i24]'))) { e.preventDefault(); e.stopPropagation(); S.f.cats = GRUPOS[b.getAttribute('data-i24')].slice(); S.n19N = {}; pintar(); window.scrollTo(0, 0); return; }
  if (t.closest('[data-cp24]')) { e.preventDefault(); e.stopPropagation(); copiar24(); return; }
  if (t.closest('[data-no24]')) { e.preventDefault(); e.stopPropagation(); S.vista = 'noticias'; pintar(); window.scrollTo(0, 0); }
}, true);
