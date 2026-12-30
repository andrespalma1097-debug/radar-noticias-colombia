/* ================= v1.4 · Elegir temas, igual que se eligen los medios =================
   Un solo botón «Temas» en la fila de filtros reemplaza las filas de botones de En vivo y Noticias. Marcar y desmarcar sirve
   para ver solo unos o para ocultar otros. Usa el filtro de temas de siempre (S.f.cats) y se guarda en este navegador. */
var M47 = { abierto: false, det: {}, vacio: false, mio: false };
(function () { try { var g = (JSON.parse(localStorage.getItem('rn_temas') || '[]') || []).filter(function (c) { return CATS.indexOf(c) >= 0; }); if (g.length && g.length < CATS.length) { S.f.cats = CATS.filter(function (c) { return g.indexOf(c) >= 0; }); M47.mio = true; } } catch (e) { /* sin preferencia guardada */ } })();
function guarda47() { try { if (todos19()) localStorage.removeItem('rn_temas'); else localStorage.setItem('rn_temas', JSON.stringify(S.f.cats)); } catch (e) { /* navegador sin guardado */ } M47.mio = !todos19(); }
function hay47(c) { return !M47.vacio && S.f.cats.indexOf(c) >= 0; }
function rotulo47() {
  var gs = Object.keys(GRUPOS), n = S.f.cats.length, f = CATS.length - n, lleno = gs.filter(function (g) { return GRUPOS[g].every(function (c) { return S.f.cats.indexOf(c) >= 0; }); }), algo = gs.filter(elegido21);
  if (M47.vacio) return 'Elige temas'; if (todos19()) return 'Temas';
  if (n === 1) return corto(S.f.cats[0]); if (algo.length === 1 && lleno.length === 1) return lleno[0];
  if (algo.length === gs.length - 1 && lleno.length === algo.length) return 'Sin ' + gs.filter(function (g) { return !elegido21(g); })[0];
  return f === 1 ? 'Sin ' + corto(CATS.filter(function (c) { return S.f.cats.indexOf(c) < 0; })[0]) : lleno.length === algo.length ? algo.length + ' temas' : n + ' temas';
}
function filas47() {
  var g0 = S.f.cats, cc; S.f.cats = CATS.slice(); try { cc = cnt(unicas20(), function (h) { return h.r.cat; }); } finally { S.f.cats = g0; }
  var fila = function (k, t, n, est, col, sub, mas) {
    return '<div class="fi39' + (sub ? ' su47' : '') + '"><label><input type="checkbox" data-m47="' + esc(k) + '"' + (est === 2 ? ' checked' : '') + (est === 1 ? ' data-me47="1"' : '') + '>' + (col ? '<i style="background:' + col + '"></i>' : '') + '<span>' + esc(t) + '</span><small>' + fN(n) + '</small></label><button type="button" data-s47="' + esc(k) + '" aria-label="Ver solo ' + esc(t) + '">Solo este</button>' +
      (sub ? '' : mas === null ? '<b class="ab47"></b>' : '<button type="button" class="ab47" data-d47="' + esc(t) + '" aria-expanded="' + mas + '" aria-label="' + (mas ? 'Ocultar' : 'Ver') + ' subtemas de ' + esc(t) + '"><svg viewBox="0 0 10 7" width="10" height="7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1 1 4 4 4-4"/></svg></button>') + '</div>';
  };
  return Object.keys(GRUPOS).map(function (g) {
    var cs = GRUPOS[g], k = cs.filter(hay47).length, uno = cs.length === 1, ab = !!M47.det[g];
    return fila('g:' + g, g, cs.reduce(function (a, c) { return a + (cc[c] || 0); }, 0), k === cs.length ? 2 : k ? 1 : 0, COLG[g], false, uno ? null : ab) + (ab && !uno ? cs.map(function (c) { return fila('c:' + c, c, cc[c] || 0, hay47(c) ? 2 : 0, '', true); }).join('') : '');
  }).join('');
}
function nota47() { var n = S.f.cats.length; return M47.vacio ? 'Marca los temas que quieres leer.' : todos19() ? 'Ves todos los temas.' : 'Ves ' + fN(n) + ' de ' + fN(CATS.length) + '.'; }
var P47 = document.createElement('div');
P47.className = 'pa39 pa47'; P47.hidden = true; P47.setAttribute('role', 'dialog'); P47.setAttribute('aria-label', 'Elegir temas');
P47.innerHTML = '<div class="ca39"><b>Temas que quieres ver</b><button type="button" data-c47="1" aria-label="Cerrar">Listo</button></div><div class="ac39"><button type="button" data-t47="1">Todos</button><button type="button" data-t47="0">Ninguno</button><span id="n47" aria-live="polite"></span></div><div class="li39" id="l47"></div><p class="pi39">Desmarca lo que no quieras ver; el radar lo recordará en este navegador.</p>';
document.body.appendChild(P47);
function pone47() {
  var l = document.getElementById('l47'), y = l.scrollTop, a = document.activeElement, k = a && l.contains(a) && (a.dataset.m47 && '[data-m47="' + CSS.escape(a.dataset.m47) + '"]' || a.dataset.s47 && '[data-s47="' + CSS.escape(a.dataset.s47) + '"]' || a.dataset.d47 && '[data-d47="' + CSS.escape(a.dataset.d47) + '"]');
  l.innerHTML = filas47(); [].forEach.call(l.querySelectorAll('[data-me47]'), function (x) { x.indeterminate = true; }); l.scrollTop = y; document.getElementById('n47').textContent = nota47();
  var n = k && l.querySelector(k); if (n) n.focus({ preventScroll: true });
}
function lugar47() {
  var b = document.querySelector('.tm47'); if (!b || !M47.abierto) return; if (window.innerWidth < 1000) { P47.style.left = P47.style.top = ''; return; }
  var r = b.getBoundingClientRect(); P47.style.left = Math.max(12, Math.min(r.left, window.innerWidth - 392)) + 'px'; P47.style.top = (r.bottom + 8) + 'px';
}
function abrir47(si) {
  if (si && M39.abierto) abrir39(false); if (si) cerrar40();
  M47.abierto = si; P47.hidden = !si; document.body.classList.toggle('med39', si); var b = document.querySelector('.tm47 button'); if (b) b.setAttribute('aria-expanded', String(si));
  if (!si) { if (M47.vacio) { M47.vacio = false; pintar(); } if (b) b.focus({ preventScroll: true }); return; }
  Object.keys(GRUPOS).forEach(function (g) { var k = GRUPOS[g].filter(hay47).length; M47.det[g] = k > 0 && k < GRUPOS[g].length; }); pone47(); lugar47();
}
function poner47(cs) { S.f.cats = cs.length ? CATS.filter(function (c) { return cs.indexOf(c) >= 0; }) : CATS.slice(); M47.vacio = !cs.length; S.n19N = {}; L41.vistas = null; if (!M47.vacio) guarda47(); pintar(); pone47(); }
(function () {
  var st = document.createElement('style');
  st.textContent = '.fi39 label>i{width:10px;height:10px;border-radius:50%;flex:none}.su47 label{padding-left:51px!important;font-size:14px!important}.fi39 .ab47{flex:none;width:34px;height:36px;padding:0!important;display:grid;place-items:center;opacity:1!important;color:var(--dim)!important}.ab47 svg{transition:transform .15s}.ab47[aria-expanded=true] svg{transform:rotate(180deg)}.pa47 .fi39 label>i{margin-right:-2px}' +
    'body[data-v^="secop"] .tm47,body[data-v="accesos"] .tm47{display:none!important}' +
    // Noticias: título, periodo y conteo a la izquierda; el orden, en un desplegable a la derecha, en la misma línea del título
    'body[data-v="noticias"] .cab19{display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:2px 20px;align-items:center;margin-bottom:18px}body[data-v="noticias"] .cab19>*{grid-column:1;margin:0!important;text-align:left!important}body[data-v="noticias"] .cab19 .or30{grid-column:2;grid-row:1/span 3;display:block}#app .or30 select{height:42px;border:0;border-radius:12px;background-color:var(--panel);color:var(--ink);font:600 14px var(--sans);padding:0 34px 0 14px!important}body[data-v="noticias"] .cab19>p{font:400 14.5px/1.5 var(--sans)!important;color:var(--dim)!important}' +
    // En el computador el botón ya dice qué temas hay: no se repite abajo
    '@media (min-width:1000px){#fres [data-z47]{display:none!important}#barra:not(:has(#fres>button:not([data-z47]))) .fhdr{display:none!important}}@media (min-width:1000px) and (max-width:1500px){.top #barra .grp{flex-basis:112px!important}.top #barra .grp:has(#sdep){flex-basis:126px!important}}@media (min-width:1000px) and (max-width:1320px){.top #barra .grp{flex-basis:92px!important}.top #barra .grp:has(#sdep),.top #barra .grp:has(#smun){flex-basis:113px!important}}@media (min-width:1000px) and (max-width:1190px){body:not([data-v^="secop"]) .top .wrap{flex-wrap:wrap!important}body:not([data-v^="secop"]) .top .bs27{order:9;flex:1 1 100%}}' +
    '@media (max-width:999px){.fi39 .ab47{width:44px;height:44px}body[data-v="noticias"] .cab19{grid-template-columns:minmax(0,1fr)}body[data-v="noticias"] .cab19 .or30{grid-column:1;grid-row:auto;margin-top:10px!important}#app .or30 select{width:100%;height:44px;font-size:15px}}';
  document.head.appendChild(st);
  DESPUES.push(function () {
    var ba = document.getElementById('barra'), g = ba && ba.querySelector('.tm47'), n = ba && ba.querySelector('.md39:not(.tm47)');
    if (ba && !g) { g = document.createElement('div'); g.className = 'grp md39 tm47'; g.innerHTML = '<button type="button" aria-haspopup="dialog" aria-expanded="false"></button>'; ba.appendChild(g); }
    if (g && n && g.nextElementSibling !== n) ba.insertBefore(g, n);
    if (g) { var b = g.firstChild, t = rotulo47(); if (b.textContent !== t) b.textContent = t; b.title = nota47(); b.classList.toggle('si', !todos19()); }
    // Si se quitó el filtro desde otra parte, la próxima visita también empieza con todo.
    if (M47.mio && !M47.vacio && todos19()) guarda47();
    if (M47.abierto) pone47();
  });
  document.addEventListener('click', function (e) {
    var t = e.target, b; if (!t || !t.closest) return;
    if (t.closest('.tm47 button')) { e.preventDefault(); e.stopImmediatePropagation(); abrir47(!M47.abierto); return; }
    if (!M47.abierto) return;
    if (!t.closest('.pa47')) { if (!t.isConnected) return; abrir47(false); if (window.innerWidth < 1000) { e.preventDefault(); e.stopPropagation(); } return; }
    if (t.closest('[data-c47]')) abrir47(false);
    else if ((b = t.closest('[data-t47]'))) { if (b.dataset.t47 === '1') { M47.vacio = false; poner47(CATS.slice()); } else poner47([]); }
    else if ((b = t.closest('[data-d47]'))) { M47.det[b.dataset.d47] = !M47.det[b.dataset.d47]; pone47(); }
    else if ((b = t.closest('[data-s47]'))) { M47.vacio = false; poner47(de47(b.dataset.s47)); }
  }, true);
  P47.addEventListener('change', function (e) {
    var k = e.target.dataset.m47; if (!k) return; var cs = de47(k), ac = M47.vacio ? [] : S.f.cats, sin = ac.filter(function (c) { return cs.indexOf(c) < 0; });
    poner47(e.target.checked ? sin.concat(cs) : sin);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && M47.abierto) { e.stopPropagation(); abrir47(false); } }, true);
  window.addEventListener('resize', lugar47); window.addEventListener('scroll', function () { if (M47.abierto && window.innerWidth >= 1000) lugar47(); }, { passive: true });
})();
// En los filtros activos, los temas van en una sola etiqueta y no en una por tema.
resumenFiltros = (function (prev) {
  return function () {
    var g = S.f.cats; if (todos19()) return prev(); S.f.cats = CATS.slice(); try { prev(); } finally { S.f.cats = g; }
    var r = document.getElementById('fres'); if (!r) return; if (!r.querySelector('button')) r.innerHTML = '';
    r.insertAdjacentHTML('afterbegin', '<button type="button" data-z47="1" title="Volver a ver todos los temas">' + esc(rotulo47()) + ' <span aria-hidden="true">×</span></button>');
  };
})(resumenFiltros);
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-z47]')) { e.preventDefault(); e.stopPropagation(); M47.vacio = false; S.f.cats = CATS.slice(); guarda47(); pintar(); } }, true);
function de47(k) { return k.charAt(0) === 'g' ? GRUPOS[k.slice(2)] : [k.slice(2)]; }
