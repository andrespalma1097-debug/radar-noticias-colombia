/* ================= v0.80 · Tres entradas: Noticias, Ofertas SECOP o todo =================
   La línea elegida en la portada manda: solo se ven sus pestañas. Se cambia desde la cabecera.
   También trae la imagen azul, amarilla y roja, y el interruptor Claro | Oscuro. */
var LINEA37 = {
  noticias: { n: 'Noticias', v: ['hoy', 'resumen', 'noticias'], ini: 'hoy' },
  secop: { n: 'Ofertas SECOP', v: ['secopres', 'secop'], ini: 'secopres' },
  todo: { n: 'Ver todo', v: ['hoy', 'resumen', 'noticias', 'secopres', 'secop'], ini: 'hoy' }
};
(function () {
  var css =
    ':root{--dat:#FFD21F;--cal:#7F9BFF;--acc:#FFD21F;--accrgb:255,210,31;--bg:#060D3A;--panel:#0D1854;--panel2:#152270;--ink:#F4F6FF;--mute:#B4BFEC;--dim:#8F9CD9;--line:rgba(170,188,255,.14);--line2:rgba(170,188,255,.26)}' +
    'body.light{--dat:#1F45E0;--cal:#1F45E0;--acc:#1638D0;--accrgb:22,56,208;--bg:#E9EEFF;--panel:#FFFFFF;--panel2:#F1F4FF;--ink:#0A1550;--mute:#3D4A85;--dim:#59669F;--line:rgba(10,21,80,.11);--line2:rgba(10,21,80,.2)}' +
    'body,body.light{background:var(--bg)}' +
    '.hr36 h2,.hr36 .kk b,.kpi .v,.foco .big,.tit,.cab19 h2{font-stretch:125%}.hr36 h2{font-weight:800}' +
    // Tarjeta principal: azul pleno, como la portada.
    '.hr36,body.light .hr36{background:#1233C4;border:0;--ink:#fff;--mute:#D5DEFF;--dim:#B9C6FF;--line:transparent;--panel2:rgba(6,13,58,.34);color:#fff}' +
    '.hr36 h2 em,body.light .hr36 h2 em{color:#FFD21F}.hr36 .pr{border-left-color:#FF4D5E}.hr36 a.pr:hover{color:#FFD21F}' +
    '.hr36 .rt i{background:#6E8CFF;opacity:1}.hr36 .rt i.mx{background:#FFD21F}.hr36 .btn{background:#FFD21F;border-color:#FFD21F;color:#070F45}' +
    '.re37{margin:18px 0 18px;padding:14px 16px;border-radius:14px;background:var(--panel2)}.re37>span{font:500 13px var(--sans);color:var(--mute)}.re37 .bb{display:flex;gap:2px;height:34px;margin:7px 0 9px}.re37 .bb button{all:unset;box-sizing:border-box;cursor:pointer;min-width:5px;transition:transform .15s}.re37 .bb button:first-child{border-radius:8px 0 0 8px}.re37 .bb button:last-child{border-radius:0 8px 8px 0}.re37 .bb button:hover{transform:scaleY(1.14)}.re37 .bb button:focus-visible,.re37 .ll button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.re37 .ll{display:flex;flex-wrap:wrap;gap:4px 16px}.re37 .ll button{all:unset;cursor:pointer;font:500 13px var(--sans);color:#fff;display:flex;align-items:center;gap:7px;padding:3px 0}.re37 .ll i{width:10px;height:10px;border-radius:3px}.re37 .ll b{font-weight:700}' +
    // Cabecera
    'body[data-v="hoy"] .kp21{display:none}body:not(.light) .r26{--s1:#6E8CFF;--q1:#2F49B8;--q2:#4E6DEB;--q3:#8FA8FF;--q4:#DCE4FF}' +
    '.lema10,#ses{display:none!important}' +
    '.li37{display:flex;gap:2px;padding:3px;border-radius:12px;background:var(--panel2);margin-left:10px}.li37 button{all:unset;cursor:pointer;font:600 13.5px var(--sans);color:var(--mute);padding:8px 15px;border-radius:9px;white-space:nowrap}.li37 button:hover{color:var(--ink)}.li37 button[aria-pressed="true"]{background:var(--acc);color:#070F45}body.light .li37 button[aria-pressed="true"]{color:#fff}.li37 button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '#btema{padding:3px;gap:2px;border-radius:12px;background:var(--panel2);border:0}#btema>span{display:flex;align-items:center;gap:6px;padding:7px 11px;border-radius:9px;color:var(--mute)}#btema>span.on{background:var(--panel);color:var(--ink);box-shadow:0 0 0 1px var(--line2)}#btema svg{width:16px;height:16px}' +
    'body[data-linea="noticias"] #tabs [data-tab^="secop"],body[data-linea="noticias"] #bnav [data-tab^="secop"],body[data-linea="secop"] #tabs button:not([data-tab^="secop"]):not([data-tab="accesos"]),body[data-linea="secop"] #bnav button:not([data-tab^="secop"]):not([data-tab="accesos"]){display:none!important}' +
    'body[data-linea="secop"] .ticker{display:none}' +
    '@media (max-width:1100px){#btema .tx{display:none}}' +
    '@media (max-width:760px){.top .wrap{flex-wrap:wrap;height:auto;padding-top:8px;padding-bottom:8px;gap:8px}.li37{order:9;width:100%;margin:0}.li37 button{flex:1;text-align:center;padding:9px 4px}.re37 .bb{height:28px}}' +
    '@media (prefers-reduced-motion:reduce){.re37 .bb button{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

function ponerLinea37(k, ir) {
  if (!LINEA37[k]) k = 'todo';
  S.linea = k; document.body.dataset.linea = k;
  document.querySelectorAll('.li37 button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.li37 === k)); });
  if (LINEA37[k].v.indexOf(S.vista) < 0 && S.vista !== 'accesos') { S.vista = LINEA37[k].ini; if (ir) { pintar(); window.scrollTo(0, 0); } }
}
(function () {
  var logo = document.querySelector('.top .logo'); if (!logo) return;
  logo.title = 'Volver al inicio';
  logo.insertAdjacentHTML('afterend', '<div class="li37" role="group" aria-label="Qué quieres ver">' + Object.keys(LINEA37).map(function (k) { return '<button type="button" data-li37="' + k + '" aria-pressed="false">' + LINEA37[k].n + '</button>'; }).join('') + '</div>');
  ponerLinea37(R.linea || 'todo');
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('[data-li37]'); if (b) ponerLinea37(b.dataset.li37, true); });
  // Un enlace interno puede llevar a la otra línea: entonces se muestran las dos.
  var pi = pintar;
  pintar = function () { if (S.linea && S.linea !== 'todo' && S.vista !== 'accesos' && LINEA37[S.linea].v.indexOf(S.vista) < 0) ponerLinea37('todo'); return pi.apply(this, arguments); };
})();

/* De qué se habla: una sola barra repartida por tema, con los colores del filtro. Con un tema elegido, sus subtemas. */
function reparto37(hs) {
  var F = filas22(), o = {};
  hs.forEach(function (h) { var k = F.c(h); if (k) o[k] = (o[k] || 0) + 1; });
  var l = F.l.filter(function (k) { return o[k]; }).sort(function (a, b) { return o[b] - o[a]; }), tot = l.reduce(function (a, k) { return a + o[k]; }, 0);
  if (l.length < 2) return '';
  var pinta = function (k, i) { return 'background:' + (F.t === 'grupo' ? F.col(k) : 'color-mix(in srgb,#FFD21F ' + Math.max(25, 100 - i * 14) + '%,#1233C4)'); };
  return '<div class="re37"><span>De qué se habla. Toca uno para filtrar.</span><div class="bb">' + l.map(function (k, i) { return '<button type="button" ' + F.at + '="' + esc(k) + '" aria-label="' + esc(k) + ', ' + fN(o[k]) + '" title="' + esc(k) + ': ' + fN(o[k]) + '" style="flex:' + o[k] + ';' + pinta(k, i) + '"></button>'; }).join('') + '</div><div class="ll">' +
    l.slice(0, 6).map(function (k, i) { return '<button type="button" ' + F.at + '="' + esc(k) + '"><i style="' + pinta(k, i) + '"></i>' + esc(nom22(k)) + ' <b>' + Math.round(o[k] / tot * 100) + ' %</b></button>'; }).join('') + '</div></div>';
}
