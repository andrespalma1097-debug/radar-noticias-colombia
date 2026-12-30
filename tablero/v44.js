/* ================= v1.3 · Qué tan al día está el SECOP =================
   El radar consulta la base oficial (Datos Abiertos Colombia) en vivo, pero esa base la renueva Colombia Compra Eficiente
   una vez al día y con ofertas de varios días antes. Aquí se dice sin rodeos hasta dónde llegan los datos, y se vigila
   la fuente cada cinco minutos para traer lo nuevo apenas la entidad lo publique. */
var F44 = { act: 0, visto: 0, t: 0, pide: false }, META44 = 'https://www.datos.gov.co/api/views/p6dx-8zbt.json', OFI44 = 'https://community.secop.gov.co/Public/Tendering/ContractNoticeManagement/Index';
function fuente44() {
  if (F44.pide || Date.now() - F44.t < 4.5 * 60e3) return; F44.pide = true; F44.t = Date.now();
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
  else if (v === 'secopfir') x = C38.ult && C38.ult.corte ? { n: 'Contratos', p: 'SECOP II', t: C38.ult.corte, c: 0, u: '' } : null;
  if (x) x.d = h(x.t); return x;
}
function hace44(d) { return d < 1 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + fN(d) + ' días'; }
function aviso44(v) {
  var x = corte44(v || S.vista); if (!x) return '';
  return '<div class="av44' + (x.d > 2 || x.c ? ' ta44' : '') + '" role="note"><i></i><div><b>' + x.n + ' publicad' + (x.n === 'Contratos' ? 'os' : 'as') + ' hasta el ' + esc(dia15(x.t)) + ', ' + hace44(x.d) + '</b>' +
    '<p>' + (x.c ? 'La base del Estado no está respondiendo en este momento, así que ves la copia que el radar guardó ' + (bog35(x.c) === bog35(now()) ? 'hoy' : 'el ' + esc(dia15(x.c))) + ' a las ' + hhmm(x.c) + '.' :
      'No es tiempo real: es lo último que el Estado ha entregado en Datos Abiertos' + (x.u ? ', y lo más reciente está en el buscador oficial.' : ' y el radar lo consulta al abrir esta vista.')) + '</p></div>' +
    (x.u ? '<a href="' + x.u + '" target="_blank" rel="noopener noreferrer">Buscar en ' + x.p + '</a>' : '') + '</div>';
}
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
});
setInterval(function () { if (!document.hidden && SC15.estado === 'listo') { fuente44(); secopCargar(); } }, 60e3);
document.addEventListener('visibilitychange', function () { if (!document.hidden && SC15.estado === 'listo') { fuente44(); secopCargar(); } });
(function () {
  var css = '.live.fe44 i,.live.fe44 i::after{animation:none!important;box-shadow:none!important}.live.fe44 i{background:#E9B872!important}.av44{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 14px;align-items:center;margin:0 0 16px;padding:14px 18px;border-radius:16px;background:var(--panel)}.av44 i{width:10px;height:10px;border-radius:50%;background:#5FA79B;align-self:start;margin-top:5px}.av44.ta44 i{background:#E9B872}.av44 b{font:600 14.5px/1.35 var(--sans);color:var(--ink)}.av44 p{margin:3px 0 0;font:400 13.5px/1.45 var(--sans);color:var(--dim)}.av44 a{display:flex;align-items:center;min-height:42px;padding:0 15px;border-radius:12px;background:var(--panel2);color:var(--acc);font:600 13.5px var(--sans);text-decoration:none;white-space:nowrap}.av44 a:hover{text-decoration:underline}' +
    '.cd26 .ce0{color:var(--dim)!important;opacity:.55;font-weight:500!important}.ce26 span{font-size:11px!important}' +
    '@media (max-width:760px){.av44{grid-template-columns:auto minmax(0,1fr);padding:14px 16px;margin-top:12px}.av44 a{grid-column:1/-1;justify-content:center;margin-top:8px;min-height:44px}.cd26,.ce26{gap:2px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
