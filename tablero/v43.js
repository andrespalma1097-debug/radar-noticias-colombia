/* ================= v1.3 · El celular como una aplicación =================
   Antes: buscador, cuatro filtros, periodo y líneas ocupaban media pantalla, y el menú de abajo mostraba siete secciones
   cortadas. Ahora: cabecera corta, una sola fila con Filtros y periodo que queda a la vista, cinco botones abajo y dos
   hojas que suben desde el borde: Filtros y Más. En computador no cambia nada. */
var M43 = { cel: window.matchMedia('(max-width:999px)'), antes: null };
var NAV43 = { todo: ['hoy', 'vivo', 'noticias', 'secopres'], noticias: ['hoy', 'vivo', 'resumen', 'noticias'], secop: ['secopres', 'secop', 'secopfir'] };
var NOM43 = { hoy: 'Resumen', vivo: 'En vivo', resumen: 'Por tema', noticias: 'Noticias', secopres: 'Resumen SECOP', secop: 'Ofertas abiertas', secopfir: 'Contratos firmados' };
var X43 = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
var BA43 = document.createElement('div'), LU43 = document.createElement('button'), CB43 = document.createElement('button'), HM43 = document.createElement('div'), VE43 = document.createElement('div'), CA43 = document.createElement('div'), PI43 = document.createElement('div');
BA43.className = 'ba43';
BA43.innerHTML = '<button type="button" class="fi43" data-a43="f" aria-haspopup="dialog" aria-expanded="false"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg><span>Filtros</span><b hidden></b></button>';
LU43.type = CB43.type = 'button'; LU43.className = 'btn lu43'; LU43.setAttribute('data-a43', 'b'); LU43.setAttribute('aria-label', 'Buscar');
LU43.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/></svg>';
CB43.className = 'cb43'; CB43.setAttribute('data-a43', 'x'); CB43.textContent = 'Listo';
HM43.className = 'hm43'; HM43.hidden = true; HM43.setAttribute('role', 'dialog'); HM43.setAttribute('aria-modal', 'true'); HM43.setAttribute('aria-label', 'Más secciones y ajustes');
VE43.className = 've43'; VE43.setAttribute('data-a43', 'x');
CA43.className = 'ca43'; CA43.innerHTML = '<h2>Filtros</h2><button type="button" data-a43="x" aria-label="Cerrar">' + X43 + '</button>';
PI43.className = 'pi43'; PI43.innerHTML = '<button type="button" data-a43="l">Quitar filtros</button><button type="button" class="ok" data-a43="x">Ver resultados</button>';
document.body.appendChild(VE43); document.body.appendChild(HM43);

function ico43(k) { var s = document.querySelector('#bnav [data-tab="' + k + '"] svg'); return s ? s.outerHTML : ''; }
function activos43() { return document.querySelectorAll('#fres>button').length; }
function secop43() { return /^secop/.test(S.vista); }
function mas43() {
  var l = S.linea || 'todo', oscuro = !claro22(), met = document.getElementById('bmet13'), ti = function (k) { return '<button type="button" data-tab="' + k + '" class="' + (S.vista === k ? 'on' : '') + '"' + (S.vista === k ? ' aria-current="page"' : '') + '>' + ico43(k) + '<span>' + NOM43[k] + '</span></button>'; };
  HM43.innerHTML = '<div class="ca43"><h2>Más</h2><button type="button" data-a43="x" aria-label="Cerrar">' + X43 + '</button></div>' +
    '<h3>Noticias</h3><div class="gr43">' + ['hoy', 'vivo', 'resumen', 'noticias'].map(ti).join('') + '</div><h3>Contratación pública</h3><div class="gr43">' + ['secopres', 'secop', 'secopfir'].map(ti).join('') + '</div>' +
    '<h3>Qué quieres ver en el menú</h3><div class="sg43">' + Object.keys(LINEA37).map(function (k) { return '<button type="button" data-l43="' + k + '" class="' + (l === k ? 'on' : '') + '" aria-pressed="' + (l === k) + '">' + LINEA37[k].n + '</button>'; }).join('') + '</div>' +
    '<h3>Apariencia</h3><div class="sg43"><button type="button" data-t43="0" class="' + (oscuro ? '' : 'on') + '" aria-pressed="' + !oscuro + '">Claro</button><button type="button" data-t43="1" class="' + (oscuro ? 'on' : '') + '" aria-pressed="' + oscuro + '">Oscuro</button></div>' +
    '<div class="li43">' + (met ? '<button type="button" data-a43="m">Cómo funciona el radar</button>' : '') + '<a href="privacidad.html">Tratamiento de datos personales</a><button type="button" data-a43="i">Volver al inicio</button></div>';
}
function abre43(que) {
  M43.antes = document.activeElement; var c = document.body.classList;
  c.remove('b43', 'f43', 'm43');
  if (que === 'm') { mas43(); HM43.hidden = false; HM43.scrollTop = 0; }
  c.add(que + '43'); if (que !== 'b') document.documentElement.classList.add('ab42');
  var e = que === 'b' ? document.querySelector('.bs27 input') : que === 'm' ? HM43.querySelector('.ca43 button') : CA43.querySelector('button'); if (e) e.focus();
  pone43();
}
function cierra43(sin) {
  var c = document.body.classList, h = c.contains('b43') || c.contains('f43') || c.contains('m43'); if (!h) return;
  c.remove('b43', 'f43', 'm43'); HM43.hidden = true; if (!document.getElementById('p42')) document.documentElement.classList.remove('ab42');
  if (!sin && M43.antes && M43.antes.isConnected) M43.antes.focus(); pone43();
}
/* Coloca lo propio del celular y deja todo como estaba al volver a una pantalla ancha. */
function pone43() {
  var cel = M43.cel.matches, w = document.querySelector('.top .wrap'), cu = document.querySelector('.cuerpo'), ba = document.getElementById('barra'), nav = document.getElementById('bnav'), bs = document.getElementById('bs27');
  if (!w || !cu || !ba) return;
  document.body.classList.toggle('cel43', cel);
  if (!cel) { cierra43(true); if (BA43.isConnected) { if (PE37.parentNode === BA43) w.insertBefore(PE37, ba.parentNode === w ? ba.nextSibling : null); BA43.remove(); LU43.remove(); CB43.remove(); CA43.remove(); PI43.remove(); } return; }
  if (BA43.parentNode !== cu) cu.insertBefore(BA43, cu.firstChild);
  if (PE37.parentNode !== BA43) BA43.appendChild(PE37);
  if (!LU43.isConnected) w.insertBefore(LU43, document.getElementById('camp'));
  if (bs && CB43.parentNode !== bs) bs.appendChild(CB43);
  if (ba.firstChild !== CA43) ba.insertBefore(CA43, ba.firstChild);
  if (ba.lastChild !== PI43) ba.appendChild(PI43);
  var n = activos43(), f = BA43.querySelector('.fi43'), b = f.querySelector('b'); b.hidden = !n; b.textContent = n; f.classList.toggle('on', n > 0); f.setAttribute('aria-expanded', String(document.body.classList.contains('f43')));
  f.setAttribute('aria-label', n ? 'Filtros, ' + n + (n === 1 ? ' activo' : ' activos') : 'Filtros'); PI43.firstChild.disabled = !n;
  var q = bs && bs.querySelector('input'); LU43.classList.toggle('on', !!(q && q.value));
  if (nav) {
    var m = document.getElementById('mas43'); if (!m) { m = document.createElement('button'); m.id = 'mas43'; m.type = 'button'; m.setAttribute('data-a43', 'm'); m.setAttribute('aria-haspopup', 'dialog'); m.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4.500" y="4.500" width="6" height="6" rx="1.800"/><rect x="13.500" y="4.500" width="6" height="6" rx="1.800"/><rect x="4.500" y="13.500" width="6" height="6" rx="1.800"/><rect x="13.500" y="13.500" width="6" height="6" rx="1.800"/></svg><span>Más</span>'; nav.appendChild(m); }
    var v = NAV43[S.linea] || NAV43.todo; [].forEach.call(nav.querySelectorAll('[data-tab]'), function (x) { x.classList.toggle('no43', v.indexOf(x.dataset.tab) < 0); });
    m.classList.toggle('on', v.indexOf(S.vista) < 0); nav.scrollLeft = 0;
  }
  [].forEach.call(document.querySelectorAll('#vista .or30 button'), function (x) { x.textContent = x.textContent.replace(' primero', ''); });
}
DESPUES.push(pone43);
document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest || !M43.cel.matches) return;
  if ((b = t.closest('[data-l43]'))) { e.stopPropagation(); ponerLinea37(b.dataset.l43, true); pone43(); mas43(); return; }
  if ((b = t.closest('[data-t43]'))) { e.stopPropagation(); if ((b.dataset.t43 === '1') === claro22()) { var tm = document.getElementById('btema'); if (tm) tm.click(); } setTimeout(function () { mas43(); color43(); }, 60); return; }
  if (t.closest('.hm43 [data-tab],#bnav [data-tab]')) {
    var k = t.closest('[data-tab]').dataset.tab, v = LINEA37[S.linea || 'todo'].v;
    if (v.indexOf(k) < 0) ponerLinea37('todo');  // la sección está fuera de la línea elegida: el menú vuelve a mostrar todo
    cierra43(true); window.scrollTo(0, 0); return;
  }
  if (!(b = t.closest('[data-a43]'))) return;
  e.preventDefault(); e.stopPropagation(); b = b.dataset.a43;
  if (b === 'x') cierra43();
  else if (b === 'l') { limpiar22(); pone43(); }
  else if (b === 'i') { cierra43(true); var lo = document.querySelector('.top .logo'); if (lo) lo.click(); }
  else if (b === 'm' && HM43.contains(t)) { cierra43(true); var me = document.getElementById('bmet13'); if (me) me.click(); }
  else if (document.body.classList.contains(b + '43')) cierra43(); else abre43(b);
}, true);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cierra43(); else if (e.key === 'Enter' && e.target && e.target.closest && e.target.closest('.b43 .bs27')) setTimeout(function () { cierra43(true); }, 0); });
(M43.cel.addEventListener ? function (f) { M43.cel.addEventListener('change', f); } : function (f) { M43.cel.addListener(f); })(function () { setTimeout(pone43, 60); });
/* La barra del teléfono toma el color del fondo. */
function color43() { var m = document.querySelector('meta[name="theme-color"]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); } m.content = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#F5F9FE'; }
DESPUES.push(color43);
/* Se puede instalar: «Agregar a la pantalla de inicio» lo abre a pantalla completa, con su ícono. */
if (/github\.io$/.test(location.hostname) && !document.querySelector('link[rel="manifest"]')) { var LM43 = document.createElement('link'); LM43.rel = 'manifest'; LM43.href = 'app.webmanifest'; document.head.appendChild(LM43); }
(function () {
  var hoja = 'position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;width:auto!important;max-width:none!important;max-height:88vh;max-height:88dvh;overflow:auto;overscroll-behavior:contain;z-index:190;margin:0!important;padding:0 16px calc(16px + env(safe-area-inset-bottom))!important;border-radius:24px 24px 0 0!important;background:var(--bg)!important;box-shadow:0 -20px 60px rgba(20,34,50,.22)!important;animation:sube43 .26s cubic-bezier(.2,.8,.2,1)';
  var css = '.ba43,.lu43,.hm43,.ve43,.ca43,.pi43,.cb43,#mas43{display:none}' +
    '@media (max-width:999px){html{-webkit-tap-highlight-color:transparent;scroll-padding-top:130px}button,a,select,input{touch-action:manipulation}' +
    // Cabecera y fila de filtros
    '.top .wrap{min-height:56px;padding:6px 14px!important}.top .logo{min-width:0}.top #btema,.cuerpo>.li37,.cuerpo>.bs27,body:not(.f43) .cuerpo>#barra{display:none!important}.lu43{display:grid!important;place-items:center;width:42px;height:42px;padding:0!important;color:var(--ink)}.lu43.on{background:#A5C8E8!important;color:#1D2B3A}.top .camp .btn{width:42px;height:42px}' +
    '.cuerpo{padding-bottom:calc(92px + env(safe-area-inset-bottom))!important}.ba43{display:flex;align-items:flex-start;gap:8px;position:sticky;top:56px;z-index:28;background:var(--bg);margin:0 -14px 12px;padding:4px 14px 8px}.ba43 .pe37{flex:1;min-width:0;margin:0!important}.ba43:has(.fe35){flex-wrap:wrap;position:static}.ba43:has(.fe35) .pe37{flex:1 1 100%}' +
    '.fi43{display:flex;align-items:center;justify-content:center;gap:7px;height:46px;padding:0 13px;border:0;border-radius:12px;background:var(--panel);color:var(--ink);font:600 14px var(--sans);flex:none;cursor:pointer}.fi43.on{background:#A5C8E8;color:#1D2B3A}.fi43 b{min-width:20px;height:20px;border-radius:10px;background:#1D2B3A;color:#fff;font:600 12px/20px var(--sans);text-align:center}.fi43 b[hidden]{display:none}.ba43 .pe21{padding:3px!important}.ba43 .pe21 button{font-size:13px!important;padding:0!important;min-width:0;flex:1 1 0!important}.ba43 .pe21 button:last-child{flex-grow:1.35!important}.fi43{padding:0 11px}#hmas,#velom{display:none!important}' +
    'body[data-v^="secop"] .fi43,body[data-v="vivo"] .fi43{flex:1}body[data-v="secopfir"] .ba43,body[data-v="accesos"] .ba43,.tv41 .ba43{display:none}' +
    // Hojas
    '.f43 .cuerpo>#barra,body.light.f43 .cuerpo>#barra{' + hoja + ';display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px!important}.f43 #barra>.grp,.f43 #barra>.mf37b,.f43 #barra>*{grid-column:1/-1!important}.f43 #barra .grp{flex:none!important}body.f43[data-v^="secop"] #barra .grp:has(#s27sec),body.f43[data-v^="secop"] #barra .grp.s27:not(:has(#s27sec)){display:block!important}.f43 #barra .mf37b{display:none!important}.f43 #barra .sel,.f43 #barra .bus,.f43 #barra #sc,.f43 #barra .md39 button{height:52px!important;border:0!important;border-radius:14px!important;background-color:var(--panel)!important;font:500 16px var(--sans)!important;padding:0 40px 0 16px!important;background-position:right 16px center!important}.f43 #barra .bus{padding:0 16px!important}' +
    '.f43 #barra .ca43,.hm43 .ca43{display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:2;background:var(--bg);padding:18px 0 8px;order:-9}.ca43::before{content:"";position:absolute;top:8px;left:50%;width:38px;height:4px;margin-left:-19px;border-radius:2px;background:var(--line)}.ca43 h2{margin:0;font:650 21px/1.2 var(--disp);color:var(--ink)}.ca43 button{display:grid;place-items:center;width:42px;height:42px;border:0;border-radius:12px;background:var(--panel);color:var(--ink)}' +
    '.f43 #barra .pi43{display:flex;gap:10px;position:sticky;bottom:calc(-16px - env(safe-area-inset-bottom));background:var(--bg);padding:10px 0 calc(16px + env(safe-area-inset-bottom));margin-bottom:calc(-16px - env(safe-area-inset-bottom));order:99}.pi43 button{flex:1;height:50px;border:0;border-radius:14px;background:var(--panel);color:var(--ink);font:600 15px var(--sans)}.pi43 button:disabled{opacity:.45}.pi43 .ok{flex:1.4;background:#A5C8E8;color:#1D2B3A}' +
    '.f43 .ve43,.m43 .ve43{display:block;position:fixed;inset:0;z-index:189;background:rgba(20,34,50,.4);animation:fo42 .2s ease-out}' +
    '.m43 .hm43{display:block;' + hoja + '}.hm43 h3{margin:18px 0 9px;font:600 13.5px var(--sans);color:var(--dim)}.gr43{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.gr43 button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:8px;min-height:86px;padding:14px 4px 10px;border:0;border-radius:16px;background:var(--panel);color:var(--ink);font:600 12.5px/1.25 var(--sans);text-align:center}.gr43 svg{width:24px;height:24px;flex:none;color:var(--acc)}.gr43 .on{background:#A5C8E8;color:#1D2B3A}.gr43 .on svg{color:#1D2B3A}' +
    '.sg43{display:flex;gap:3px;padding:3px;border-radius:14px;background:var(--panel)}.sg43 button{flex:1;height:44px;border:0;border-radius:11px;background:none;color:var(--mute);font:600 14.5px var(--sans)}.sg43 .on{background:#A5C8E8;color:#1D2B3A}.li43{margin-top:18px;border-radius:16px;background:var(--panel);overflow:hidden}.li43>*{display:block;width:100%;box-sizing:border-box;padding:15px 16px;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:500 15px var(--sans);text-align:left;text-decoration:none}.li43>:first-child{border-top:0}' +
    // Buscador: baja sobre la cabecera
    '.b43 .cuerpo>.bs27{display:block!important;position:fixed!important;inset:0 0 auto 0!important;z-index:160;margin:0!important;padding:calc(6px + env(safe-area-inset-top)) 84px 8px 14px;background:var(--bg);box-shadow:0 14px 30px -18px rgba(20,34,50,.35)}.b43 .bs27>svg{left:28px!important;top:calc(20px + env(safe-area-inset-top))!important}.b43 .bs27 input{width:100%;box-sizing:border-box;font-size:16px!important}.b43 .cb43{display:block;position:absolute;right:8px;top:calc(6px + env(safe-area-inset-top));height:46px;padding:0 12px;border:0;background:none;color:var(--acc);font:600 15.5px var(--sans)}' +
    // Menú de abajo: cinco botones, siempre completos
    '#bnav{padding:7px 6px calc(7px + env(safe-area-inset-bottom))!important;overflow:visible!important;gap:0!important;justify-content:space-between}#bnav button{flex:1 1 0!important;min-width:0!important;padding:3px 0!important;transition:transform .12s}#bnav #mas43{display:flex}#bnav .no43{display:none!important}#bnav button span{white-space:nowrap;letter-spacing:-.01em}#bnav button:active,.fi43:active,.gr43 button:active,.ba43 .pe21 button:active{transform:scale(.95)}' +
    'body.b43 #bnav,body.f43 #bnav,body.m43 #bnav{z-index:70}' +
    // Tamaños de dedo y lectura
    '.q37,#vista .ir24{min-height:40px;padding:8px 0!important;margin:-8px 0}#vista .l22 button{min-height:42px}.l37 a,.l37 li>span:first-child{font-size:15.5px;line-height:1.38}#vista .mb42{min-height:34px}#vista .md20 .mb42{min-height:0;padding:3px 0}#vista .cd26 small,#vista .ce26 span{font-size:11px!important}.h37 h1{font-size:26px;line-height:1.12;text-wrap:balance}.h37 p{font-size:15px;line-height:1.5}.k42 b{font-size:15.5px}' +
    '@keyframes sube43{from{translate:0 48px;opacity:0}}}' +
    '@media (max-width:345px){.fi43 span{display:none}.gr43{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
    '@media (min-width:600px) and (max-width:999px){.m43 .hm43,.f43 .cuerpo>#barra{left:50%!important;right:auto!important;width:560px!important;margin-left:-280px!important}}' +
    '@media (max-width:999px) and (prefers-reduced-motion:reduce){.hm43,.f43 #barra,.ve43{animation:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
