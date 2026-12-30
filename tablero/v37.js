/* ================= v0.90 · Rediseño: menú al lado, resumen que cabe en una pantalla y colores suaves =================
   1. El menú pasa a la izquierda: qué se quiere ver (noticias, SECOP o las dos) y sus vistas.
   2. El resumen se arma de nuevo: una frase, cuatro cifras, temas, mapa, lo más contado, ritmo, gravedad y ofertas.
      Lo demás sigue abajo, en «Más análisis». Usa las mismas noticias únicas y los mismos filtros de siempre.
   3. Filtros en una sola línea y un interruptor Claro | Oscuro que dice cuál está puesto. */
var LINEA37 = {
  noticias: { n: 'Noticias', v: ['hoy', 'resumen', 'noticias'], ini: 'hoy' },
  secop: { n: 'SECOP', v: ['secopres', 'secop'], ini: 'secopres' },
  todo: { n: 'Todo', v: ['hoy', 'resumen', 'noticias', 'secopres', 'secop'], ini: 'hoy' }
};
TABS = [['hoy', 'Resumen'], ['resumen', 'Por tema'], ['noticias', 'Noticias'], ['secopres', 'Contratación'], ['secop', 'Ofertas abiertas']];
(function () {
  var css =
    ':root{--li:rgba(0,0,0,.25);--dat:#A9CBEA;--cal:#8DB8DF;--acc:#A9CBEA;--accrgb:169,203,234;--bg:#16202B;--panel:#1F2C3A;--panel2:#2A3A4B;--ink:#EFF5FB;--mute:#B7C8D9;--dim:#93A7BA;--line:rgba(170,198,224,.10);--line2:rgba(170,198,224,.18);--lado:#121B25;--lado2:#2A3A4B;--ladot:#B7C8D9;--ladoh:#FFFFFF;--ale:#DF8A78}' +
    'body.light{--li:rgba(255,255,255,.6);--dat:#6FA3D0;--cal:#6FA3D0;--acc:#3F78A8;--accrgb:63,120,168;--bg:#F5F9FD;--panel:#FFFFFF;--panel2:#EFF5FB;--ink:#1D2B3A;--mute:#4C6075;--dim:#5F7388;--line:rgba(29,43,58,.07);--line2:rgba(29,43,58,.12);--lado:#DDEAF7;--lado2:#FFFFFF;--ladot:#45596E;--ladoh:#1D2B3A;--ale:#C9654F}' +
    'body:not(.light){--acc:#A9CBEA;--acc2:#DF8A78;--accrgb:169,203,234}body,body.light{background:var(--bg)}body::before{display:none!important}' +
    '.ticker,.lema10,#ses,#fdis,#fper22,#fpleg,.fhdr>b,.prueba10{display:none!important}' +
    // Tarjetas
    '#vista .pz21,#vista .r26>*,.lp30{border:0!important;border-radius:18px;box-shadow:0 1px 2px rgba(29,43,58,.04),0 12px 30px -20px rgba(29,43,58,.28)}body:not(.light) #vista .pz21{box-shadow:none}' +
    '#vista .pz21{padding:20px 22px}#vista .pz21>h3{font:650 17px/1.25 var(--disp);letter-spacing:-.01em}.cab19 h2{font:650 28px/1.1 var(--disp);letter-spacing:-.02em}' +
    // Resumen
    '.h37{display:flex;align-items:flex-end;justify-content:space-between;gap:18px 28px;margin:4px 0 18px}.h37 h1{margin:0;font:650 clamp(25px,2.15vw,36px)/1.12 var(--disp);letter-spacing:-.022em;color:var(--ink);text-wrap:balance}.h37 h1 span{white-space:nowrap}.h37 p{margin:7px 0 0;font:400 15.5px/1.5 var(--sans);color:var(--mute)}.h37 p b{color:var(--ink);font-weight:600}' +
    '.h37 .pe21{flex:none;border:0;background:var(--panel);border-radius:12px;padding:3px;overflow:visible}.h37 .pe21 button{border:0!important;border-radius:9px;padding:9px 14px}.h37 .pe21 button.on{background:var(--acc);color:#fff;box-shadow:none}body:not(.light) .h37 .pe21 button.on{color:#1D2B3A}' +
    '.k37{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:16px}.k37>*{all:unset;box-sizing:border-box;background:var(--panel);border-radius:18px;padding:16px 22px;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 11px;box-shadow:0 1px 2px rgba(29,43,58,.04),0 12px 30px -20px rgba(29,43,58,.28)}body:not(.light) .k37>*{box-shadow:none}.k37 button{cursor:pointer}.k37 button:hover b{color:var(--acc)}.k37 b{font:650 32px/1.1 var(--disp);letter-spacing:-.02em;color:var(--ink)}.k37 span{font:400 14.5px var(--sans);color:var(--mute)}' +
    '.dt22{display:flex;flex-wrap:wrap;gap:6px 30px;margin:0 0 12px}.dt22 div{display:grid;grid-template-columns:auto auto;gap:0 7px;align-items:baseline}.dt22 span{grid-column:1/-1;font:400 12.5px var(--sans);color:var(--dim)}.dt22 b{font:650 20px/1.2 var(--disp);letter-spacing:-.015em;color:var(--ink)}.dt22 small{font:400 12.5px var(--sans);color:var(--mute)}@media (max-width:760px){.dt22{gap:6px;justify-content:space-between}}.a37,.b37{display:grid;gap:16px;margin-bottom:16px}.a37{grid-template-columns:minmax(0,1fr) minmax(0,1.12fr) minmax(0,1.02fr)}.b37{grid-template-columns:minmax(0,1.6fr) minmax(0,.95fr) minmax(0,1.1fr)}.a37 .pz21,.b37 .pz21{margin:0;display:flex;flex-direction:column}' +
    '.t37{display:grid;gap:3px;flex:1;align-content:space-between}.t37 button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:minmax(104px,34%) 1fr 40px;gap:12px;align-items:center;padding:8px 9px;margin:0 -9px;border-radius:10px;font:500 14.5px var(--sans);color:var(--ink)}.t37 button:hover,.t37 button.on{background:var(--panel2)}.t37 i{height:10px;border-radius:5px;background:var(--panel2);display:block;overflow:hidden}.t37 button:hover i,.t37 button.on i{background:var(--line2)}.t37 u{display:block;height:100%;border-radius:5px}.t37 b{text-align:right;font-weight:650;font-variant-numeric:tabular-nums}.t37 button.no{opacity:.5}' +
    '.q37{all:unset;cursor:pointer;font:600 13.5px var(--sans);color:var(--acc);margin-top:12px}.q37:hover{text-decoration:underline}.cz37{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.cz37 .q37{margin:0}' +
    '.m37{flex:1;min-height:430px;position:relative}.m37 svg{position:absolute;inset:0;width:100%;height:100%}.m37 path{stroke:var(--panel);stroke-width:5;cursor:pointer;transition:opacity .15s}.m37 path:hover{opacity:.72}.m37 path.on{fill:#E8A08F}.m37 path:focus-visible{outline:none;fill:#EDB6A8}' +
    '.y37{display:flex;align-items:center;gap:4px;font:400 12.5px var(--sans);color:var(--dim);margin-top:8px}.y37 i{width:26px;height:8px}.y37 i:first-of-type{border-radius:4px 0 0 4px;margin-left:5px}.y37 i:last-of-type{border-radius:0 4px 4px 0;margin-right:5px}' +
    '.l37{list-style:none;margin:0;padding:0;flex:1}.l37 li{padding:0 0 13px;margin:0 0 13px;border-bottom:1px solid var(--line2)}.l37 li:last-child{border:0;margin:0;padding:0}.l37 a,.l37 li>span{display:block;font:600 14.5px/1.4 var(--sans);color:var(--ink);text-decoration:none}.l37 a:hover{color:var(--acc);text-decoration:underline}.l37 small{display:block;margin-top:3px;font:400 13px var(--sans);color:var(--dim)}' +
    '.g37 circle{cursor:pointer;transition:opacity .2s}.g37 circle:hover{opacity:.8}.g37 circle.no{opacity:.3}.g37 text{pointer-events:none}.o37{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))}.o37>div{min-width:0}.o37>div>span{display:flex;justify-content:center;text-align:center;white-space:nowrap}@media (min-width:1000px) and (max-width:1500px){.o37{gap:6px!important}.o37>div>span{font-size:11px!important;letter-spacing:-.02em}}' +
    '.o37{display:flex;align-items:flex-end;gap:9px;flex:1;min-height:180px}.o37 div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;font:400 12.5px var(--sans);color:var(--dim)}.o37 b{color:var(--ink);font-weight:650;font-size:13.5px}.o37 i{width:100%;border-radius:6px 6px 0 0;background:var(--cal)}.o37 i.ya{background:var(--ale)}' +
    '.mas37{margin:30px 0 14px}.mas37 h2{margin:0;font:650 23px var(--disp);letter-spacing:-.015em;color:var(--ink)}.mas37 p{margin:4px 0 0;font:400 14.5px var(--sans);color:var(--mute)}' +
    // Filtros en una línea
    '#barra,body.light #barra{display:flex!important;flex-wrap:wrap;align-items:center;gap:10px;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0 0 18px!important;position:static!important;width:auto!important}#barra .grp{flex:0 1 200px;margin:0!important;padding:0!important;min-width:0}#barra .grp>label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#barra .grp:has(#sf),#barra .grp:has(#sto),#barra #gper,#barra #sd{display:none!important}' +
    '#barra .sel,#barra .bus,#barra #sq,#barra #sc{width:100%;height:42px!important;border:0!important;border-radius:12px!important;background-color:var(--panel)!important;color:var(--ink);font:600 14px var(--sans)!important;padding:0 13px!important}#barra .bus{font-weight:500!important;flex:none!important;min-height:42px!important}#barra .fhdr{order:9;display:flex;flex:1 1 auto;gap:8px;margin:0!important;padding:0!important;border:0!important;width:auto;min-width:0;background:none!important}#barra .fhdr .sp{display:none}#fres{order:0!important;flex:0 1 auto!important}#fres>span{display:none}#flimp{order:3!important;color:var(--acc)}#fres:has(>span)~#flimp{display:none}' +
    '#barra .grp:has(#sq){display:none}' +
    // Cabecera y menú
    '.top,body.light .top{background:var(--bg)!important;border:0!important;box-shadow:none!important;backdrop-filter:none}.top .btn,body.light .top .btn{background:var(--panel);border:0;border-radius:12px;box-shadow:none}.top .live{background:none!important;border:0!important;color:var(--mute)!important;text-transform:none!important;letter-spacing:0!important;font:500 13.5px var(--sans)!important}' +
    '#btema{padding:3px!important;gap:2px!important}#btema>span{display:flex;align-items:center;gap:6px;padding:7px 11px;border-radius:9px;color:var(--dim)}#btema>span.on{background:var(--panel2);color:var(--ink)}#btema svg{width:16px;height:16px}' +
    '.li37{display:flex;gap:2px;padding:3px;border-radius:12px;background:var(--li)}.li37 button{all:unset;cursor:pointer;flex:1;text-align:center;font:600 13px var(--sans);color:var(--ladot);padding:8px 4px;border-radius:9px}.li37 button:hover{color:var(--ladoh)}.li37 button[aria-pressed="true"]{background:#A5C8E8;color:#1D2B3A}.li37 button:focus-visible,.la37 .tabs button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '.la37{display:none}' +
    'body[data-linea="noticias"] .tabs [data-tab^="secop"],body[data-linea="noticias"] #bnav [data-tab^="secop"],body[data-linea="secop"] .tabs button:not([data-tab^="secop"]),body[data-linea="secop"] #bnav button:not([data-tab^="secop"]){display:none!important}' +
    '@media (min-width:1000px){body{padding-left:226px}.la37{position:fixed;left:0;top:0;bottom:0;width:226px;background:var(--lado);padding:26px 16px 20px;display:flex;flex-direction:column;gap:22px;z-index:40}' +
    '.la37 .logo{cursor:pointer;padding:0 6px;display:block}.la37 .logo svg{height:46px;width:auto}' +
    '.la37 .tabs{display:grid!important;gap:4px;margin:0!important;padding:0;border:0;background:none;overflow:visible;position:static}.la37 .tabs button,body.light .la37 .tabs button{all:unset;box-sizing:border-box;cursor:pointer;display:block;padding:12px 14px;border-radius:11px;font:600 15px var(--sans);color:var(--ladot);background:none;box-shadow:none}.la37 .tabs button:hover{color:var(--ladoh)}.la37 .tabs button.on,body.light .la37 .tabs button.on{background:var(--lado2);color:var(--ladoh)}' +
    '.la37 .pi37{margin-top:auto;font:400 13px/1.5 var(--sans);color:var(--dim);padding:0 8px}.la37 .pi37 a{color:var(--acc)}' +
    '.top .wrap{height:auto;min-height:66px;gap:10px;flex-wrap:wrap;padding-top:12px;padding-bottom:12px}.top .sp{display:none}.top .bs27{position:relative!important;inset:auto!important;order:2;flex:1 1 150px;min-width:0;width:auto;margin:0}.top .wrap>#barra,body.light .top .wrap>#barra{order:1;margin:0!important;flex:0 0 auto;flex-wrap:nowrap;gap:8px;align-items:center;min-height:42px}body:not(:has(#fres>button)):not([data-v^="secop"]) .top #barra .fhdr{display:none!important}.top #barra .grp{flex:0 0 158px}.top #barra .fhdr{flex:0 1 auto}.pe37{order:2;position:relative;flex:none}.pe37 .pe21{border:0;background:var(--panel);border-radius:12px;padding:3px;overflow:visible;display:flex}.pe37 .pe21 button{border:0!important;border-radius:9px;padding:0 11px;height:36px;font:600 13.5px var(--sans);white-space:nowrap}.pe37 .pe21 button.on{background:var(--lado);color:var(--ink);box-shadow:none}body:not(.light) .pe37 .pe21 button.on{background:var(--panel2)}.pe37 .fe35{position:absolute;top:50px;left:0;z-index:60;width:max-content;max-width:min(620px,70vw);margin:0;background:var(--panel);box-shadow:0 18px 44px -16px rgba(29,43,58,.4)}body[data-v^="secop"] .pe37,body[data-v="accesos"] .pe37{display:none}.aj37{margin-top:auto;display:grid;gap:8px}.aj37+.pi37{margin-top:0!important}.aj37 .btn,body.light .aj37 .btn{border:0;border-radius:12px;background:var(--li);box-shadow:none;width:100%;box-sizing:border-box;justify-content:center}.aj37 #bmet13{height:38px;font:600 13.5px var(--sans);color:var(--ladot);margin:0}.aj37 #btema>span{flex:1;justify-content:center;color:var(--ladot);padding:8px 6px}.aj37 #btema>span.on{background:#A5C8E8;color:#1D2B3A}.top .live{order:3;white-space:nowrap}.top .camp{order:4}.top .btn{order:5}.top #btema{order:6}.top #mexp{order:4}body:has(#fres>button) .top #barra .fhdr{position:absolute;left:clamp(16px,1.6vw,32px);top:60px}body:has(#fres>button) .top .wrap{padding-bottom:42px;position:relative}body[data-v^="secop"] .top .wrap>#barra{order:9;flex:1 1 100%;flex-wrap:wrap}body[data-v^="secop"] .top #barra .grp{flex:1 1 150px;max-width:none}body[data-v^="secop"] .top #barra .fhdr{position:static!important;flex:0 1 auto}body[data-v^="secop"] .top .wrap{padding-bottom:12px!important}.top .bs27 input{height:42px;border:0;border-radius:12px}.top .bs27 svg{top:13px}.top .bs27 .rs27{left:0;right:auto}.cuerpo{padding-top:4px!important}}' +
    '@media (min-width:1000px) and (max-width:1500px){.top #barra .grp{flex-basis:134px}}@media (min-width:1000px) and (max-width:1220px){.top .live{display:none}.top .wrap{gap:7px}.top #barra .grp{flex-basis:112px}#barra .grp .sel{padding:0 8px!important}.pe37 .pe21 button{padding:0 8px}.top .bs27{flex-basis:110px}}' +
    '@media (max-width:1320px){.a37{grid-template-columns:1fr 1fr}.a37>:nth-child(3){grid-column:1/-1}.b37{grid-template-columns:1fr 1fr}.b37>:nth-child(1){grid-column:1/-1}.h37{flex-wrap:wrap}}' +
    '@media (max-width:999px){#btema .tx{display:none}.li37{background:var(--panel2);order:9;width:100%}.li37 button{color:var(--mute);padding:10px 4px}.top .wrap{flex-wrap:wrap;height:auto;padding-top:8px;padding-bottom:8px;gap:8px}}' +
    '@media (max-width:760px){.k37{grid-template-columns:1fr 1fr;gap:10px}.k37>*{padding:14px 16px}.k37 b{font-size:26px;width:100%}.k37 span{font-size:13.5px}.a37,.b37{grid-template-columns:minmax(0,1fr);gap:12px;margin-bottom:12px}.a37>*,.b37>*{grid-column:auto!important}.m37{min-height:400px}#barra .grp{flex:1 1 calc(50% - 5px)}.h37 .pe21{width:100%;display:flex}.h37 .pe21 button{flex:1;padding:10px 4px;white-space:nowrap}#vista .pz21{padding:17px 16px}}' +
    '@media print{.la37{display:none}body{padding:0}}@media (prefers-reduced-motion:reduce){.m37 path{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

/* Los filtros van siempre en una línea: ya no hay panel lateral ni plegado en el computador. */
aplicar22 = function () { document.body.classList.remove('lat', 'fpleg', 'fhoja-on'); };

/* ---------------- menú ---------------- */
function ponerLinea37(k, ir) {
  if (!LINEA37[k]) k = 'todo';
  S.linea = k; document.body.dataset.linea = k;
  document.querySelectorAll('.li37 button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.li37 === k)); });
  if (LINEA37[k].v.indexOf(S.vista) < 0) S.vista = LINEA37[k].ini;
  if (ir) { pintar(); window.scrollTo(0, 0); }
}
/* Periodo: en el computador es un filtro más de la fila de arriba y vale para todas las vistas de noticias. */
var PE37 = document.createElement('div'), PI37 = document.createElement('div');
PE37.className = 'pe37'; PI37.className = 'aj37';
PE37.innerHTML = '<div class="pe21" role="group" aria-label="Periodo">' + [6, 12, 24, 48].map(function (h) { return '<button type="button" data-h21="' + h + '">' + h + ' h</button>'; }).join('') + '</div>';
function periodo37() {
  if (!PE37.isConnected) return;
  $$('#vista .pe21, #vista .fe35').forEach(function (e) { e.remove(); });
  $$('button', PE37.firstChild).forEach(function (b) {
    var on = b.dataset.h21 ? !S.rango35 && S.f.h === +b.dataset.h21 : !!S.rango35;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    if (!b.dataset.h21) { b.setAttribute('aria-expanded', String(!!A35.abierto)); b.title = S.rango35 ? cap(rangoTxt35()) : 'Elegir días pasados'; }
  });
  var m = document.getElementById('bmet13'), pie = document.querySelector('.pie21'), casa = PI37.isConnected ? PI37 : pie;
  if (m && casa && m.parentNode !== casa) casa.insertBefore(m, casa === PI37 ? casa.firstChild : null);
}
/* En el computador, logo, línea, pestañas y buscador viven en su lugar nuevo; en el celular vuelven a la cabecera. */
function ubicar37() {
  var la = document.querySelector('.la37'), w = document.querySelector('.top .wrap'), ancho = window.innerWidth >= 1000;
  if (!la || !w || la.dataset.a === String(ancho)) return;
  la.dataset.a = String(ancho);
  var logo = document.querySelector('.logo'), li = document.querySelector('.li37'), tb = document.getElementById('tabs'), bs = document.getElementById('bs27'), cu = document.querySelector('.cuerpo');
  var ba = document.getElementById('barra');
  if (ancho) { la.insertBefore(tb, la.firstChild); la.insertBefore(li, tb); la.insertBefore(logo, li); if (bs) w.insertBefore(bs, w.firstChild); w.insertBefore(ba, w.firstChild); w.insertBefore(PE37, ba.nextSibling); la.insertBefore(PI37, la.querySelector('.pi37')); PI37.appendChild(document.getElementById('btema')); }
  else { PI37.remove(); w.appendChild(document.getElementById('btema')); w.insertBefore(logo, w.firstChild); cu.insertBefore(li, cu.firstChild); cu.insertBefore(tb, li.nextSibling); cu.insertBefore(ba, tb.nextSibling); if (bs) cu.insertBefore(bs, ba); cu.insertBefore(PE37, ba.nextSibling); }
}
(function () {
  var logo = document.querySelector('.top .logo'); if (!logo) return;
  logo.title = 'Volver al inicio';
  document.getElementById('app').insertAdjacentHTML('beforebegin', '<aside class="la37" aria-label="Menú"><div class="li37" role="group" aria-label="Qué quieres ver">' + Object.keys(LINEA37).map(function (k) { return '<button type="button" data-li37="' + k + '" aria-pressed="false">' + LINEA37[k].n + '</button>'; }).join('') + '</div></aside>');
  ponerLinea37(R.linea || 'todo');
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest('[data-li37]'); if (b) { ponerLinea37(b.dataset.li37, true); return; }
    if (t.closest('.la37 .logo')) location.reload();
  });
  window.addEventListener('resize', ubicar37);
  // Un enlace interno puede llevar a la otra línea: entonces se muestran las dos.
  var pi = pintar;
  pintar = function () { if (S.linea && S.linea !== 'todo' && LINEA37[S.linea].v.indexOf(S.vista) < 0) ponerLinea37('todo'); return pi.apply(this, arguments); };
  DESPUES.push(ubicar37); DESPUES.push(periodo37);
  DESPUES.push(function () { var n = { hoy: 'Resumen', resumen: 'Por tema', secopres: 'Contratos', secop: 'Ofertas' }; Object.keys(n).forEach(function (k) { var b = document.querySelector('#bnav [data-tab="' + k + '"] span'); if (b) b.textContent = n[k]; }); });
  DESPUES.push(function () { document.body.dataset.v = S.vista; $$('#tabs button').forEach(function (b) { if (b.dataset.tab === S.vista) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); });
})();

/* ---------------- resumen ---------------- */
function frase37(hs, todas) {
  var foco = foco36(), n = hs.length, ant = !S.rango35 && S.hCarga >= 2 * S.f.h ? unicas20(true).length : 0, per = S.rango35 ? '' : ' en las últimas ' + S.f.h + ' horas', que = (foco.g || foco.nombre === 'Tu selección' ? foco.nombre + ': ' : '') + fN(n) + (n === 1 ? ' noticia' : ' noticias') + (S.f.dep ? ' de ' + nomDep(S.f.dep) : '') + per;
  var deps = top(cnt(hs, function (h) { return DEPTO[h.r.iso] ? h.r.iso : ''; }), 3).filter(function (x) { return x[0]; });
  var sub = top(cnt(hs, function (h) { return foco.g ? h.r.sub === 'Otros temas' ? '' : h.r.sub : GRUPO_DE[h.r.cat] || ''; }), 2).filter(function (x) { return x[0]; })[0];
  // Una sola frase con hilo: la comparación, el tema y los lugares.
  var dt = sub ? 'se habla más de <b>' + esc(sub[0]) + '</b>' : '', dl = deps.length && !S.f.dep ? (deps[1] ? 'los lugares con más noticias son <b>' : 'el lugar con más noticias es <b>') + esc(nomDep(deps[0][0])) + '</b>' + (deps[1] ? ' y <b>' + esc(nomDep(deps[1][0])) + '</b>' : '') : '';
  var f = ['<b>' + esc(que) + '</b>', ant ? antes36(n, ant).replace(/^./, function (x) { return x.toLowerCase(); }).replace(/^son un /, 'un ').replace(/, del? [^,]*$/, '') : '', dt && dl ? dt + ', y ' + dl : dt || dl].filter(Boolean).join('; ').replace('; un <b>', ', un <b>'); f = f ? f + (/\.<\/b>$/.test(f) ? '' : '.') : '';
  return '<div class="h37"><div><h1>Resumen</h1><p>' + f + '</p></div><div class="pe21" role="group" aria-label="Periodo">' + [6, 12, 24, 48].map(function (h) { return '<button type="button" data-h21="' + h + '" class="' + (S.f.h === h && !S.rango35 ? 'on' : '') + '" aria-pressed="' + (S.f.h === h && !S.rango35) + '">' + h + ' h</button>'; }).join('') + '__FECHAS__</div></div>';
}
function temas37(hs, todas) {
  var el = focos21(), c = cnt(todas, function (h) { return GRUPO_DE[h.r.cat]; }), l = Object.keys(GRUPOS).filter(function (g) { return c[g]; }).sort(function (a, b) { return c[b] - c[a]; }), mx = l.length ? c[l[0]] : 1, abierto = el.length === 1 && GRUPOS[el[0]].length > 1 ? el[0] : '';
  var fila = function (at, n, v, m, col, cls) { return '<button type="button" ' + at + ' class="' + cls + '" aria-pressed="' + (cls === 'on') + '"' + et21(n, pl20(v, 'noticia', 'noticias')) + '><span>' + esc(n) + '</span><i><u style="width:' + Math.max(1, v / m * 100).toFixed(1) + '%;background:' + col + '"></u></i><b>' + fN(v) + '</b></button>'; };
  if (abierto) {
    var cc = cnt(todas, function (h) { return h.r.cat; }), s = GRUPOS[abierto].filter(function (k) { return cc[k]; }).sort(function (a, b) { return cc[b] - cc[a]; });
    return '<div class="cz37"><h3>' + esc(abierto) + ' por dentro</h3><button type="button" class="q37" data-f21="">Ver todos los temas</button></div><div class="t37" style="align-content:start;margin-top:12px">' + s.map(function (k) { return fila('data-c21="' + esc(k) + '"', k, cc[k], cc[s[0]], COLG[abierto], S.f.cats.length < GRUPOS[abierto].length && S.f.cats.indexOf(k) >= 0 ? 'on' : ''); }).join('') + '</div>';
  }
  return '<div class="cz37"><h3>De qué se habla</h3>' + (el.length ? '<button type="button" class="q37" data-f21="">Ver todos</button>' : '') + '</div><div class="t37" style="margin-top:12px">' + l.map(function (g) { var on = elegido21(g); return fila('data-f21="' + esc(g) + '"', g, c[g], mx, COLG[g], on ? 'on' : el.length ? 'no' : ''); }).join('') + '</div>';
}
var CAJA37 = null;
function mapa37() {
  var ag = porDep21(), T = { dark: !claro22() }, r = escalaMet9('n', T), mx = Math.max.apply(null, Object.keys(ag).map(function (k) { return ag[k].n; }).concat([1])), k;
  if (!CAJA37) { var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (k in MAPA) if (k !== 'CO-SAP') MAPA[k].forEach(function (a) { for (var i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); } }); CAJA37 = [x0, x1, y0, y1]; }
  var C = CAJA37, isos = Object.keys(MAPA).filter(function (i) { return i !== 'CO-SAP'; }).sort(function (a, b) { return (a === 'CO-DC') - (b === 'CO-DC') || (a === S.f.dep) - (b === S.f.dep); });
  return '<div class="m37"><svg viewBox="' + [-8, -8, C[1] - C[0] + 16, C[3] - C[2] + 16].join(' ') + '" role="group" aria-label="Mapa de noticias por departamento">' + isos.map(function (i) {
    var n = ag[i] ? ag[i].n : 0, col = n ? r[Math.min(r.length - 1, Math.floor(Math.pow(n / mx, .62) * r.length))] : 'var(--panel2)';
    return '<path tabindex="0" role="button" data-d19="' + i + '" class="' + (S.f.dep === i ? 'on' : '') + '"' + et21(nomDep(i), n ? pl20(n, 'noticia', 'noticias') : 'Sin noticias') + ' aria-label="' + esc(nomDep(i)) + ', ' + fN(n) + '" fill="' + col + '" d="' + MAPA[i].map(function (a) { var s = ''; for (var j = 0; j < a.length; j += 2) s += (j ? 'L' : 'M') + (a[j] - C[0]) + ' ' + (C[3] - a[j + 1]); return s + 'Z'; }).join('') + '"/>';
  }).join('') + '</svg></div><div class="y37">Menos' + r.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + 'Más noticias</div>';
}
function lista37(hs) {
  return '<ol class="l37">' + hs.slice().sort(porMedios20).slice(0, 6).map(function (h) {
    var u = url20(h.r), l = lugarDe20(h.r);
    return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(h.r.t) + '</a>' : '<span>' + esc(h.r.t) + '</span>') + '<small>' + (l ? esc(l) + ', ' : '') + (h.medios === 1 ? '1 medio' : fN(h.medios) + ' medios') + ', ' + haceTxt(h.t0) + '</small></li>';
  }).join('') + '</ol>';
}
/* Misma lista que «Cuántos medios cuentan cada noticia»: fila completa, cantidad y porcentaje. Tocar una fila filtra. */
var NIVG37 = [['4', '5'], ['3'], ['1', '2']];
function grave37(hs) {
  var sel = S.f.niv, base = sel.length ? sin22(false, 'niv') : hs, n = base.length; if (!n) return vacio22();
  var g = [0, 0, 0]; base.forEach(function (h) { g[h.crit >= 4 ? 0 : h.crit === 3 ? 1 : 2]++; });
  var c = ['var(--ale)', '#E9B872', claro22() ? '#CFE2F4' : '#35587A'], C = 2 * Math.PI * 40, a = 0;
  var on = NIVG37.map(function (k) { return k.some(function (x) { return sel.indexOf(x) >= 0; }); }), pc = function (v) { var q = v / n * 100; return v && q < 1 ? '<1 %' : fN(Math.round(q)) + ' %'; };
  return '<div class="do22 g37"><svg viewBox="0 0 100 100" role="img" aria-label="' + Math.round(g[0] / n * 100) + ' % son graves">' + g.map(function (v, i) { var l = v / n * C, s = v ? '<circle cx="50" cy="50" r="40" fill="none" data-g37="' + i + '"' + (sel.length && !on[i] ? ' class="no"' : '') + ' stroke="' + c[i] + '" stroke-width="13" stroke-dasharray="' + Math.max(.5, l - 1.5) + ' ' + C + '" stroke-dashoffset="' + -a + '" transform="rotate(-90 50 50)"/>' : ''; a += l; return s; }).join('') +
    '<text x="50" y="54" text-anchor="middle" style="font:650 17px var(--disp);fill:var(--ink)">' + Math.round(g[0] / n * 100) + '\u00a0%</text><text x="50" y="64" text-anchor="middle" style="font:500 7.5px var(--sans);fill:var(--dim)">graves</text></svg><div class="l22">' +
    ['Graves', 'Medias', 'Leves'].map(function (t, i) { return '<button type="button" class="' + (on[i] ? 'on' : '') + '" aria-pressed="' + on[i] + '" data-g37="' + i + '"><i style="background:' + c[i] + '"></i><span>' + t + '</span><b>' + fN(g[i]) + '</b><small>' + pc(g[i]) + '</small></button>'; }).join('') + '</div></div>';
}
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('[data-g37]'); if (!b) return;
  var k = NIVG37[+b.getAttribute('data-g37')], ya = k.some(function (x) { return S.f.niv.indexOf(x) >= 0; });
  k.forEach(function (x) { if ((S.f.niv.indexOf(x) >= 0) === ya) cambiar22('niv', x); });
});
function abiertas37() { return typeof SC15 !== 'undefined' && SC15.estado === 'listo' ? SC15.filas.filter(function (f) { return f.cie > now(); }) : null; }
function cierres37(ab) {
  var hoy = Math.floor((now() - 5 * H) / 864e5), d = [0, 0, 0, 0, 0, 0, 0], i; ab.forEach(function (f) { var k = Math.floor((f.cie - 5 * H) / 864e5) - hoy; if (k >= 0 && k < 7) d[k]++; });
  var mx = Math.max.apply(null, d.concat([1]));
  return '<div class="o37">' + d.map(function (v, k) { return '<div><b>' + fN(v) + '</b><i class="' + (k < 2 ? 'ya' : '') + '" style="height:' + Math.max(1.5, v / mx * 78) + '%"></i><span>' + (k === 0 ? 'Hoy' : k === 1 ? 'Mañana' : new Date((hoy + k) * 864e5).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).replace(/[.,]/g, '')) + '</span></div>'; }).join('') + '</div>';
}
VISTAS.hoy = (function (prev) {
  return function (X) {
    var viejo = prev.call(this, X), hs = unicas20(), g = S.f.cats, todas, doc = document.createElement('template');
    S.f.cats = CATS; try { todas = unicas20(); } finally { S.f.cats = g; }
    doc.innerHTML = viejo; var d = doc.content, fe = d.querySelector('.pe21'), fechas = fe ? [].filter.call(fe.querySelectorAll('button'), function (b) { return !b.hasAttribute('data-h21'); }).map(function (b) { return b.outerHTML; }).join('') : '';
    var cab = frase37(hs, todas).replace('__FECHAS__', fechas);
    if (!hs.length) return cab + '<section class="pz21"><h3>No hay noticias con estos filtros</h3><p class="sb21">Prueba con un periodo más largo o quita un filtro.</p><button type="button" class="q37" data-limpiar37>Quitar los filtros</button></section>';
    if (S.linea === 'todo') secopCargar();
    var ab = S.linea === 'todo' ? abiertas37() : null, medios = nMedios20(notas20(hs)), graves = hs.filter(function (h) { return h.crit >= 4; }).length, deps = Object.keys(porDep21()).filter(function (k) { return k !== 'CO-DC'; }).length;
    var k = function (n, t, at) { var e = at ? 'button type="button" ' + at : 'div'; return '<' + e + '><b>' + n + '</b><span>' + t + '</span></' + e.split(' ')[0] + '>'; };
    var caja = function (h) { return '<section class="pz21">' + h + '</section>'; };
    // Sin ofertas en pantalla, ese lugar es para cuántos medios cuentan cada noticia.
    var cob = [].filter.call(d.querySelectorAll('section.pz21'), function (e) { var t = e.querySelector('h3'); return t && t.textContent.trim() === 'Cuántos medios cuentan cada noticia'; })[0];
    if (cob) { var sb = cob.querySelector('.sb21'); if (sb) sb.textContent = 'Toca un trozo para filtrar.'; }
    var html = cab + '<div class="k37">' + k(fN(medios), medios === 1 ? 'medio publicó' : 'medios publicaron') + k(Math.round(graves / hs.length * 100) + '\u00a0%', 'son noticias graves') + k(fN(hs.filter(function (h) { return h.medios >= 3; }).length), 'salieron en 3 medios o más') + (ab ? k(fN(ab.length), 'ofertas del Estado, publicadas hasta el ' + esc(dia15(SC15.corte)), 'data-tab="secop"') : k(fN(deps), deps === 1 ? 'departamento' : 'departamentos')) + '</div>' +
      '<div class="a37">' + caja(temas37(hs, todas)) + caja('<div class="cz37"><h3>Dónde está pasando</h3>' + (S.f.dep ? '<button type="button" class="q37" data-d19="' + S.f.dep + '">Ver todo el país</button>' : '') + '</div>' + mapa37()) + caja('<div class="cz37" style="margin-bottom:14px"><h3>Lo más contado</h3><button type="button" class="q37" data-tab="noticias">Ver todas</button></div>' + lista37(hs)) + '</div>' +
      '<div class="b37">' + tiempo21(hs) + caja('<h3 style="margin-bottom:12px">Qué tan grave es</h3>' + grave37(hs)) + caja(ab ? '<div class="cz37" style="margin-bottom:12px"><h3>Ofertas que cierran</h3><button type="button" class="q37" data-tab="secop">Ver ofertas</button></div>' + cierres37(ab) : cob ? cob.innerHTML : '') + '</div>';
    // Lo que ya se muestra arriba sale de la parte de abajo.
    ['.fl21', '.cab19', '.kp21', '.hr36', '.lp30', '.gr21'].forEach(function (s) { [].forEach.call(d.querySelectorAll(s), function (e) { e.remove(); }); });
    [].forEach.call(d.querySelectorAll('section.pz21'), function (e) { var t = e.querySelector('h3'); t = t ? t.textContent.trim() : ''; if (t === 'Qué tan graves son') e.remove(); if (t === 'Cuántos medios cuentan cada noticia') { if (ab) e.className = 'pz21 w5'; else e.remove(); } if (t === 'Asuntos más frecuentes') e.className = 'pz21 ' + (ab ? 'w7' : 'w12'); });
    var r = document.createElement('div'); r.appendChild(d);
    return html + '<div class="mas37"><h2>Más análisis</h2><p>Asuntos, horarios, medios y municipios, con los mismos filtros de arriba.</p></div>' + r.innerHTML;
  };
})(VISTAS.hoy);
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;
document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('[data-limpiar37]')) { var b = document.getElementById('flimp'); if (b) b.click(); } });
document.addEventListener('keydown', function (e) { var t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t && t.matches && t.matches('.m37 path')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); } });

/* ================= v0.91 · Todas las vistas con el mismo orden, y el celular pensado aparte =================
   Computador: temas y sectores van de lado a lado, todos del mismo ancho.
   Celular: una cabecera corta, filtros en una fila, y temas y sectores en una tira que se desliza con el dedo. */
(function () {
  var tiras = '.fl21 .ch20,#vista>.ch20', T = function (x) { return tiras.split(',').map(function (t) { return t + x; }).join(','); };
  var css =
    '.fl21{display:block!important;margin:0 0 16px!important}.fl21:empty{display:none!important}' +
    '#vista .ca24{border:0;border-radius:18px;box-shadow:0 1px 2px rgba(29,43,58,.04),0 12px 30px -20px rgba(29,43,58,.28)}body:not(.light) #vista .ca24{box-shadow:none}' +
    '#vista .k25>div,#vista .k26>div{border:0;border-radius:14px;background:var(--panel2);padding:13px 15px}#vista .bo24 button,#vista .ms19{border:0;border-radius:12px;background:var(--panel2);color:var(--ink);min-height:40px;padding:0 16px}#vista .ms19{background:var(--panel);display:block;margin:14px auto 0}' +
    '#vista .or30>div{border:0;border-radius:12px;background:var(--panel);padding:3px}#vista .or30 button{border:0;border-radius:9px;min-height:34px;padding:0 14px}#vista .or30 button.on{background:var(--lado);color:var(--ink)}body:not(.light) #vista .or30 button.on{background:var(--panel2)}' +
    T(' button') + ',.sx21 button{border:0!important;border-radius:14px!important;background:var(--panel);color:var(--ink);box-shadow:none!important}' + T(' button:hover') + ',.sx21 button:hover{background:var(--panel2)}' +
    T(' button.on') + ',.sx21 button.on{background:#A5C8E8!important;color:#1D2B3A!important}' + T(' button.on small') + ',.sx21 button.on small{color:#1D2B3A!important}' +
    '.mf37b{display:none}.cab19{margin-top:4px}body:not(.light) .fe35 button[data-ve35]{color:#1D2B3A}' +
    '@media (min-width:1000px){' + T('') + '{display:flex!important;flex-wrap:nowrap;gap:8px;margin:0 0 16px;width:100%}' +
    T(' button') + '{flex:1 1 auto;display:grid!important;grid-template-columns:10px auto;justify-content:start;align-items:center;align-content:center;gap:3px 8px;padding:10px 12px;min-height:46px;text-align:left;font:600 13px/1.25 var(--sans);white-space:nowrap}' + T(' button:first-child') + '{grid-template-columns:auto}' + T(' button i') + '{margin:0;width:10px;height:10px;border-radius:3px}' +
    '.fl21 .ch20 button small{grid-column:1/-1;order:-1;margin:0;font:650 21px/1.1 var(--disp);letter-spacing:-.02em;color:var(--ink)}.sx21{gap:8px!important}.sx21 button{min-height:46px}}' +
    '@media (min-width:1000px) and (max-width:1300px){' + T('') + '{gap:6px}' + T(' button') + '{flex:1 1 0;min-width:0;white-space:normal;align-content:start;padding:9px;font-size:12px;gap:3px 6px;grid-template-columns:10px minmax(0,1fr)}' + T(' button:first-child') + '{grid-template-columns:minmax(0,1fr)}}@media (min-width:1300.1px) and (max-width:1500px){' + T(' button') + '{padding:9px 8px;font-size:12px;gap:3px 6px}' + T('') + '{gap:6px}}' +
    // Celular y tableta
    '@media (max-width:999px){.top .wrap{padding:8px 14px!important;gap:8px!important;flex-wrap:nowrap!important;min-height:58px}.top .logo{width:auto!important;overflow:visible!important;flex:none}.top .logo svg{height:38px!important;width:auto!important}.top .sp{flex:1}.top .live{padding:0!important;gap:6px;white-space:nowrap}.top #liveTxt{display:inline!important;font-size:12.5px}.top .camp{order:0}.top .btn{min-height:40px}' +
    '.cuerpo{padding-top:4px!important}.li37{margin:0 0 10px;width:auto}.li37 button{font-size:14.5px;padding:11px 4px;color:var(--mute)}' +
    '.cuerpo .bs27{position:relative!important;inset:auto!important;width:auto!important;max-width:none!important;margin:0 0 8px!important}.cuerpo .bs27 input{height:46px;border:0;border-radius:12px;background:var(--panel)}.cuerpo .bs27 svg{top:15px}' +
    '#barra,body.light #barra{display:grid!important;grid-template-columns:1.14fr 1.08fr .84fr;gap:7px;margin:0 0 8px!important}#barra .grp{width:auto!important;max-width:none!important;min-width:0}#barra .sel,#barra .bus,#barra #sc{height:44px!important;font:500 16px var(--sans)!important;padding:0 9px!important;letter-spacing:-.015em;text-overflow:ellipsis}#barra .sel,#barra #sc{appearance:none;-webkit-appearance:none;padding-right:22px!important;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'7\' fill=\'none\' stroke=\'%237F96AB\' stroke-width=\'1.8\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m1 1 4 4 4-4\'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 9px center!important}#barra .fhdr{grid-column:1/-1;order:9}body:not(:has(#fres>button)) #barra .fhdr{display:none!important}' +
    '.pe37{margin:0 0 16px}.pe37 .pe21{display:flex;background:var(--panel);border:0;border-radius:12px;padding:3px;overflow:visible}.pe37 .pe21 button{flex:1;border:0!important;border-radius:9px;height:40px;padding:0 2px;font:600 14px var(--sans);white-space:nowrap}.pe37 .pe21 button.on{background:var(--lado);color:var(--ink);box-shadow:none}body:not(.light) .pe37 .pe21 button.on{background:var(--panel2)}.pe37 .fe35{margin:8px 0 0;border:0;border-radius:14px}.pe37 .fe35 label{flex:1 1 40%}.pe37 .fe35 input{width:100%;box-sizing:border-box;height:44px;font-size:16px}.pe37 .fe35 button{flex:1 1 100%;min-height:44px}body[data-v^="secop"] .pe37,body[data-v="accesos"] .pe37{display:none}' +
    'body[data-v^="secop"] #barra{grid-template-columns:repeat(6,minmax(0,1fr))}body[data-v^="secop"] #barra .grp{grid-column:span 3;order:4}body[data-v^="secop"] #barra .grp:has(#sdep){order:1}body[data-v^="secop"] #barra .grp:has(#s27sec){display:none!important}body[data-v^="secop"]:not(.mf37) #barra .grp.s27:not(:has(#s27sec)){display:none!important}body[data-v^="secop"] .mf37b{display:block;order:3;grid-column:span 3;border:0;border-radius:12px;height:44px;background:var(--panel);color:var(--acc);font:600 14.5px var(--sans)}body[data-v^="secop"] .mf37b[aria-expanded="true"]{background:var(--lado);color:var(--ladoh)}' +
    T('') + ',#vista .sx21{display:flex!important;flex-wrap:nowrap!important;gap:8px!important;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -14px 14px!important;padding:0 14px!important;width:auto;max-width:none;scroll-padding:14px}' + T('::-webkit-scrollbar') + ',#vista .sx21::-webkit-scrollbar{display:none}' +
    T(' button') + ',#vista .sx21 button{flex:none!important;display:flex!important;align-items:center;gap:8px;width:auto!important;min-height:44px;padding:0 15px;font:600 14px var(--sans);white-space:nowrap}' + T(' button small') + ',#vista .sx21 button small{margin:0;font:500 13px var(--sans)}' +
    '.cab19{display:block!important;margin-top:16px!important}.cab19 h2{font-size:25px}.cab19 p{margin:5px 0 0!important;font-size:14px!important;line-height:1.45;text-align:left!important}#vista .or30{display:block}#vista .or30>span{display:none}#vista .or30>div{display:flex;width:auto}#vista .or30 button{flex:1;min-height:40px;font-size:14px;padding:0 6px}' +
    '#vista .ca24{padding:18px 16px}#vista .bo24{gap:8px;width:100%}#vista .bo24 button{flex:1 1 auto;min-height:44px;font-size:14px;padding:0 10px;white-space:nowrap}#vista .bo24 select{flex:1 1 100%;height:44px;border:0;border-radius:12px;font-size:16px}.t37 button{grid-template-columns:118px 1fr 40px}#vista .ex25,#vista .x26,#vista .s24b{font-size:14px;line-height:1.45}#vista .me20,#vista .tl24 span{font-size:13px}#vista .ms19{width:100%;min-height:46px}#vista .ti20{font-size:15.5px;line-height:1.35}' +
    '#bnav{background:var(--panel)!important;border:0!important;box-shadow:0 -1px 0 var(--line),0 -10px 26px -18px rgba(29,43,58,.35)!important}#bnav button span{font-size:12px!important}#bnav button svg{padding:4px 15px;box-sizing:content-box;border-radius:14px;filter:none!important}#bnav button.on svg{background:var(--lado)}body:not(.light) #bnav button.on svg{background:var(--panel2)}' +
    '.pie21{display:grid!important;gap:12px;justify-items:start;text-align:left}.pie21 .btn{order:-1;width:100%;min-height:46px;border:0;border-radius:12px;background:var(--panel);font:600 14.5px var(--sans);color:var(--ink)}}' +
    '@media (max-width:384px){.top #liveTxt{display:none!important}#barra .sel,#barra #sc{font-size:14.5px!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // SECOP en el celular: a la vista departamento y sector; el resto, con un toque.
  var ba = document.getElementById('barra'), b = document.createElement('button');
  b.type = 'button'; b.className = 'mf37b'; b.textContent = 'Más filtros'; b.setAttribute('aria-expanded', 'false'); 
  DESPUES.push(function () { if (b.parentNode !== ba) ba.appendChild(b); });
  b.addEventListener('click', function () { var a = document.body.classList.toggle('mf37'); b.textContent = a ? 'Menos' : 'Más filtros'; b.setAttribute('aria-expanded', String(a)); });

  // Cada filtro de SECOP dice qué filtra aunque esté vacío.
  var NOM = { s27sec: 'Sectores', s27mod: 'Modalidad', s27tipo: 'Tipo de contrato', s27val: 'Valor', s27cie: 'Cierre' }, AY = { s27q: 'Palabra clave', s27ent: 'Entidad o NIT' };
  DESPUES.push(function () {
    Object.keys(NOM).forEach(function (k) { var e = document.getElementById(k), o = e && e.options[0]; if (o && !o.value && o.text !== NOM[k]) o.text = NOM[k]; });
    Object.keys(AY).forEach(function (k) { var e = document.getElementById(k); if (e) e.placeholder = AY[k]; });
  });

  // La tira de temas o sectores se queda donde el dedo la dejó, y si hay algo elegido siempre se ve.
  var guard = {}, q = tiras + ',.sx21';
  document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.matches && t.matches(q)) guard[S.vista] = t.scrollLeft; }, true);
  DESPUES.push(function () {
    if (window.innerWidth >= 1000) return;
    $$(q).forEach(function (t) {
      var on = t.querySelector('button.on'); t.scrollLeft = guard[S.vista] || 0;
      if (on && on !== t.firstElementChild && (on.offsetLeft < t.scrollLeft + t.offsetLeft || on.offsetLeft + on.offsetWidth > t.scrollLeft + t.offsetLeft + t.clientWidth)) t.scrollLeft = on.offsetLeft - t.offsetLeft - 14;
    });
  });
})();
