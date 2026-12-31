/* ================= v1.3 · Qué tan al día está el SECOP =================
   El radar consulta la base oficial (Datos Abiertos Colombia) en vivo, pero esa base la renueva Colombia Compra Eficiente
   una vez al día y con ofertas de varios días antes. Aquí se dice sin rodeos hasta dónde llegan los datos, y se vigila
   la fuente cada cinco minutos para traer lo nuevo apenas la entidad lo publique. */
var F44 = { q: null, max: 0, act: 0, visto: 0, t: 0, pide: false }, META44 = 'https://www.datos.gov.co/api/views/p6dx-8zbt.json', OFI44 = 'https://community.secop.gov.co/Public/Tendering/ContractNoticeManagement/Index';
/* La fecha más nueva de toda la base, y no solo la de las ofertas que siguen abiertas. */
function ultima44() {
  pedirDatos15(SECOP15 + '?$select=' + encodeURIComponent('max(fecha_de_publicacion_del) as m') + '&$where=' + encodeURIComponent("fecha_de_publicacion_del <= '" + ahoraBog15() + "'")).then(function (j) {
    var m = tsBog15(j && j[0] && j[0].m); if (!(m > F44.max)) return; F44.max = m; if (SC15.corte && m > SC15.corte) { SC15.corte = m; if (/^(secop|secopres|hoy)$/.test(S.vista)) pintar(); }
  }).catch(function () { /* queda la fecha de la oferta abierta más nueva */ });
}
function fuente44() {
  if (F44.pide || Date.now() - F44.t < 4.5 * 60e3) return; F44.pide = true; F44.t = Date.now(); ultima44();
  fetch(META44, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
    var a = Number(j.rowsUpdatedAt) * 1000; if (!(a > 0)) return;
    var antes = F44.act; F44.act = a; F44.visto = Date.now();
    if (antes && a > antes && SC15.estado === 'listo') secopCargar(true); else if (!antes && (S.vista === 'secop' || S.vista === 'secopres')) pintar();
  }).catch(function () { /* sin este dato, el aviso muestra solo la fecha de la oferta más nueva */ }).then(function () { F44.pide = false; });
}
/* Hasta qué día llegan los datos de la vista que se está mirando. Nunca se muestra una oferta sin decir de cuándo es. */
function corte44(v) {
  var h = function (t) { return t ? Math.max(0, Math.round((Date.parse(dia18(now())) - Date.parse(dia18(t))) / 864e5)) : 0; }, x = null;
  if (v === 'secop' || v === 'secopres') x = SC15.estado === 'listo' && SC15.corte ? { n: 'Ofertas', p: 'SECOP II', t: SC15.corte, c: SC15.falla ? SC15.copia : 0, u: OFI44 } : null;
  else if (v === 'secop1') x = typeof SI48 !== 'undefined' && SI48.estado === 'listo' && SI48.corte ? { n: 'Convocatorias', p: 'SECOP I', t: SI48.corte, c: SI48.falla ? SI48.copia : 0, u: 'https://www.contratos.gov.co/consultas/inicioConsulta.do' } : null;
  else if (v === 'secopfir') x = C38.ult && C38.ult.corte ? { n: 'Contratos', p: 'SECOP II', t: C38.ult.corte, c: 0, u: '', a: C38.ult.anual } : null;
  if (x) x.d = h(x.t); return x;
}
function hace44(d) { return d < 1 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + fN(d) + ' días'; }
/* El buscador oficial recibe en el enlace las palabras y la fecha: allá la persona solo confirma el captcha y busca. */
function enlace44(q, t) {
  var d = dia18(t).split('-'), p = String(q || '').split(/[,;]/)[0].trim().slice(0, 80);
  return OFI44 + '?currentLanguage=es-CO&Page=login&Country=CO&SkinName=CCE&publishDateFrom=' + encodeURIComponent(d[2] + '/' + d[1] + '/' + d[0]) + (p ? '&description=' + encodeURIComponent(p) : '');
}
function aviso44(v) {
  var x = corte44(v || S.vista); if (!x) return ''; var tarde = x.d > 2 && !x.c, n = x.n.toLowerCase(), nv = x.n === 'Contratos' ? 'nuevos' : 'nuevas', q = F44.q === null ? SC15.f.q || '' : F44.q, dos = x.u === OFI44;
  return '<div class="av44' + (x.d > 2 || x.c ? ' ta44' : '') + (dos ? ' bu44' : '') + '" role="note"><i></i><div><b>' + (tarde ? 'Datos Abiertos no tiene ' + n + ' ' + nv + ' desde el ' + esc(dia15(x.t)) + ', ' + hace44(x.d) : x.n + ' publicad' + (x.n === 'Contratos' ? 'os' : 'as') + ' hasta el ' + esc(dia15(x.t)) + ', ' + hace44(x.d)) + '</b>' +
    '<p>' + (x.c ? 'La base del Estado no está respondiendo en este momento, así que ves la copia que el radar guardó ' + (bog35(x.c) === bog35(now()) ? 'hoy' : 'el ' + esc(dia15(x.c))) + ' a las ' + hhmm(x.c) + '.' :
      tarde ? 'El radar funciona bien y consulta esa base oficial cada vez que lo usas, pero el Estado no ha entregado publicaciones posteriores a esa fecha; apenas lo haga, aparecerán aquí.' :
      'No es tiempo real: es lo último que el Estado ha entregado en Datos Abiertos' + (x.u ? ', y lo más reciente está en el buscador oficial.' : x.a ? ', y el radar suma el año completo una vez al día.' : ' y el radar lo consulta al abrir esta vista.')) + '</p></div>' +
    (dos ? '<form data-f44="' + x.t + '"><input id="q44" type="search" maxlength="80" autocomplete="off" placeholder="Qué buscas, por ejemplo vigilancia" aria-label="Qué buscas en SECOP II" value="' + esc(q) + '"><button type="submit">Ver lo más reciente en SECOP II</button><small>El buscador oficial se abre con tu búsqueda y la fecha ya puestas, y muestra los resultados cuando tocas «Buscar» y, si aparece, marcas el captcha.</small></form>' :
      x.u ? '<a href="' + x.u + '" target="_blank" rel="noopener noreferrer">Buscar en ' + x.p + '</a>' : '') + '</div>';
}
document.addEventListener('input', function (e) { if (e.target.id === 'q44') F44.q = e.target.value; });
document.addEventListener('submit', function (e) { var f = e.target.closest && e.target.closest('[data-f44]'); if (!f) return; e.preventDefault(); window.open(enlace44(f.querySelector('input').value, Number(f.dataset.f44)), '_blank', 'noopener,noreferrer'); });
// Si el tablero se repinta mientras alguien escribe, el cursor sigue en su lugar.
pintar = (function (prev) { return function () {
  var a = document.activeElement, en = a && a.id === 'q44', p = en ? a.selectionStart : 0, r = prev.apply(this, arguments), n = en && document.getElementById('q44');
  if (n && n !== a) { n.focus({ preventScroll: true }); n.setSelectionRange(p, p); } return r;
}; })(pintar);
/* El letrero de arriba dice «En vivo» solo en noticias; en SECOP dice la fecha de los datos. */
function letrero44() {
  var l = document.getElementById('live'), t = document.getElementById('liveTxt'); if (!l || !t) return; var es = /^secop/.test(S.vista), x = es && corte44(S.vista);
  l.classList.toggle('fe44', es); if (!es) { if (letrero44.era) { letrero44.era = false; marcaVivo(true); } return; }
  letrero44.era = true; t.textContent = x ? 'Datos al ' + dia15(x.t) : 'Consultando'; l.title = x ? 'Última publicación que el Estado ha entregado en Datos Abiertos: ' + dia15(x.t) + '.' : '';
}
marcaVivo = (function (prev) { return function () { if (!/^secop/.test(S.vista)) return prev.apply(this, arguments); letrero44(); }; })(marcaVivo);
DESPUES.push(function () {
  letrero44(); if (!/^secop/.test(S.vista)) return;
  if (S.vista === 'secop' || S.vista === 'secopres') fuente44(); var v = document.getElementById('vista'), c = v && v.querySelector('.cab19'); if (!c || v.querySelector('.av44')) return;
  var h = aviso44(); if (h) c.insertAdjacentHTML('afterend', h);
  // Qué cambia entre las dos plataformas, dicho en una línea donde se elige cada una.
  var q = c.querySelector('p'), t = { secop: 'En el SECOP II la oferta se presenta en línea y cada proceso tiene fecha de cierre.', secop1: 'El SECOP I es el sistema anterior: solo publica, y la oferta se entrega como lo pida cada entidad.' }[S.vista];
  if (t && q) { q.textContent = t; c.classList.add('di44'); }
  if (S.vista === 'secopres') c.insertAdjacentHTML('afterend', '<div class="co44"><button type="button" data-tab="secop"><b>SECOP II</b><span>Se oferta en línea y trae fecha de cierre</span></button><button type="button" data-tab="secop1"><b>SECOP I</b><span>Sistema anterior: solo publica y se oferta por fuera</span></button></div>');
});
setInterval(function () { if (!document.hidden && SC15.estado === 'listo') { fuente44(); secopCargar(); } }, 60e3);
document.addEventListener('visibilitychange', function () { if (!document.hidden && SC15.estado === 'listo') { fuente44(); secopCargar(); } });
(function () {
  var css = '.live.fe44 i,.live.fe44 i::after{animation:none!important;box-shadow:none!important}.live.fe44 i{background:#E9B872!important}.av44{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 14px;align-items:center;margin:0 0 16px;padding:14px 18px;border-radius:16px;background:var(--panel)}.av44 i{width:10px;height:10px;border-radius:50%;background:#5FA79B;align-self:start;margin-top:5px}.av44.ta44 i{background:#E9B872}.av44 b{font:600 14.5px/1.35 var(--sans);color:var(--ink)}.av44 p{margin:3px 0 0;font:400 13.5px/1.45 var(--sans);color:var(--dim)}.av44 a{display:flex;align-items:center;min-height:42px;padding:0 15px;border-radius:12px;background:var(--panel2);color:var(--acc);font:600 13.5px var(--sans);text-decoration:none;white-space:nowrap}.av44 a:hover{text-decoration:underline}.bu44{grid-template-columns:auto minmax(0,1fr) minmax(380px,.8fr);gap:4px 28px}.bu44>i{margin-right:-14px}.bu44>div{align-self:start}.av44 form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px 8px;margin:0}.av44 form input{box-sizing:border-box;width:100%;min-width:0;height:44px;border:0!important;border-radius:12px;background:var(--panel2)!important;color:var(--ink);font:500 14px var(--sans);padding:0 14px}.av44 form input:focus{outline:2px solid #A6C9EA!important;outline-offset:-2px}.av44 form button{height:44px;border:0;border-radius:12px;background:#A6C9EA;color:#1D2B3A;font:600 14px var(--sans);padding:0 16px;cursor:pointer;white-space:nowrap}.av44 form button:hover{background:#93BCE2}.av44 form button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}.av44 form small{grid-column:1/-1;font:400 12.5px/1.45 var(--sans);color:var(--dim)}' +
    '#vista .cab19.di44{display:block}#vista .cab19.di44 p{margin:5px 0 0;text-align:left;font:400 15.5px/1.45 var(--sans);color:var(--ink)}.co44{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:0 0 16px}.co44 button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:baseline;gap:4px 14px;background:var(--panel);border-radius:16px;padding:14px 18px}.co44 b{flex:none;font:650 18px var(--disp);color:var(--ink)}.co44 span{font:400 14.5px/1.4 var(--sans);color:var(--mute)}.co44 button:hover b{text-decoration:underline}.co44 button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}@media (max-width:1000px){.co44{gap:10px}.co44 button{flex-direction:column}}' +
    '.cd26 .ce0{color:var(--dim)!important;opacity:.55;font-weight:500!important}.ce26 span{font-size:11px!important}' +
    '@media (max-width:1250px){.bu44{grid-template-columns:auto minmax(0,1fr)}.av44 form{grid-column:2;margin-top:8px}}@media (max-width:760px){.av44{grid-template-columns:auto minmax(0,1fr);padding:14px 16px;margin-top:12px}.av44 a{grid-column:1/-1;justify-content:center;margin-top:8px;min-height:44px}.av44.bu44{grid-template-columns:auto minmax(0,1fr);gap:4px 14px}.bu44>i{margin-right:0}.av44 form{grid-column:1/-1;grid-template-columns:minmax(0,1fr);margin-top:10px}.av44 form input{height:46px;font-size:16px}.av44 form button{height:46px}.cd26,.ce26{gap:2px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
