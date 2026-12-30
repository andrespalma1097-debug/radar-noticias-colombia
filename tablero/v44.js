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
function aviso44() {
  if (SC15.estado !== 'listo' || !SC15.corte) return '';
  var dias = Math.round((Date.parse(dia18(now())) - Date.parse(dia18(SC15.corte))) / 864e5);
  return '<div class="av44' + (dias > 2 ? ' ta44' : '') + '" role="note"><i></i><div><b>' + (dias < 1 ? 'Ofertas al día' : 'Ofertas hasta el ' + esc(dia15(SC15.corte)) + (dias === 1 ? ', ayer' : ', hace ' + fN(dias) + ' días')) + '</b>' +
    '<p>' + (SC15.falla && SC15.copia ? 'La base del Estado no está respondiendo en este momento, así que ves la copia que el radar guardó ' + (bog35(SC15.copia) === bog35(now()) ? 'hoy' : 'el ' + esc(dia15(SC15.copia))) + ' a las ' + hhmm(SC15.copia) + '.' : dias > 1 ? 'Es lo último que el Estado ha entregado al público; lo de estos días todavía está solo en el buscador del SECOP II.' : 'El radar revisa la base oficial cada 5 minutos.') + '</p></div>' +
    '<a href="' + OFI44 + '" target="_blank" rel="noopener noreferrer">Buscar en SECOP II</a></div>';
}
DESPUES.push(function () {
  if (S.vista !== 'secop' && S.vista !== 'secopres') return;
  fuente44(); var v = document.getElementById('vista'), c = v && v.querySelector('.cab19'); if (!c || v.querySelector('.av44')) return;
  var h = aviso44(); if (h) c.insertAdjacentHTML('afterend', h);
});
setInterval(function () { if (!document.hidden && SC15.estado === 'listo') { fuente44(); secopCargar(); } }, 60e3);
document.addEventListener('visibilitychange', function () { if (!document.hidden && SC15.estado === 'listo') { fuente44(); secopCargar(); } });
(function () {
  var css = '.av44{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 14px;align-items:center;margin:0 0 16px;padding:14px 18px;border-radius:16px;background:var(--panel)}.av44 i{width:10px;height:10px;border-radius:50%;background:#5FA79B;align-self:start;margin-top:5px}.av44.ta44 i{background:#E9B872}.av44 b{font:600 14.5px/1.35 var(--sans);color:var(--ink)}.av44 p{margin:3px 0 0;font:400 13.5px/1.45 var(--sans);color:var(--dim)}.av44 a{display:flex;align-items:center;min-height:42px;padding:0 15px;border-radius:12px;background:var(--panel2);color:var(--acc);font:600 13.5px var(--sans);text-decoration:none;white-space:nowrap}.av44 a:hover{text-decoration:underline}' +
    '.cd26 .ce0{color:var(--dim)!important;opacity:.55;font-weight:500!important}.ce26 span{font-size:11px!important}' +
    '@media (max-width:760px){.av44{grid-template-columns:auto minmax(0,1fr);padding:14px 16px;margin-top:12px}.av44 a{grid-column:1/-1;justify-content:center;margin-top:8px;min-height:44px}.cd26,.ce26{gap:2px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
