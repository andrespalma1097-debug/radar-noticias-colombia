/* ================= v0.93 · Elegir medios: cada quien decide qué medios lee =================
   Un botón «Medios» en la fila de filtros abre la lista con buscador. Quitar la marca oculta el medio; «Ninguno» deja todo
   en blanco para marcar solo los que se quieren. Vale para todas las vistas de noticias y queda guardado en este navegador.
   S.f.med = ver solo estos (ya existía, lo usa también la gráfica de medios). S.f.sinmed = ver todos menos estos. */
DIM22.push('sinmed'); S.f.sinmed = [];
var M39 = { vacio: false, q: '', abierto: false, guardado: '' };
pasa = (function (prev) { return function (r) { return !(S.f.sinmed.length && S.f.sinmed.indexOf(r.src) >= 0) && prev(r); }; })(pasa);
(function () {
  try {
    var g = JSON.parse(localStorage.getItem('rn_medios') || 'null'), l = function (x) { return Array.isArray(x) ? x.filter(function (m) { return typeof m === 'string'; }).map(function (m) { return m.slice(0, 80); }).slice(0, 300) : []; };
    if (g) { S.f.med = l(g.solo); S.f.sinmed = S.f.med.length ? [] : l(g.sin); }
  } catch (e) { /* sin preferencia guardada */ }
})();
function guardar39() {
  var j = S.f.med.length || S.f.sinmed.length ? JSON.stringify({ solo: S.f.med, sin: S.f.sinmed }) : '';
  if (j === M39.guardado) return; M39.guardado = j;
  try { if (j) localStorage.setItem('rn_medios', j); else localStorage.removeItem('rn_medios'); } catch (e) { /* navegador sin guardado */ }
}
function ve39(m) { return M39.vacio ? false : S.f.med.length ? S.f.med.indexOf(m) >= 0 : S.f.sinmed.indexOf(m) < 0; }
// Cuántas notas trae cada medio en el periodo elegido, sin importar qué medios estén marcados.
function lista39() {
  var t0 = S.rango35 ? 0 : now() - S.f.h * H, c = {};
  S.rows.forEach(function (r) { if (r.ts > t0) c[r.src] = (c[r.src] || 0) + 1; else if (!c[r.src]) c[r.src] = 0; });
  S.f.med.concat(S.f.sinmed).forEach(function (m) { c[m] = c[m] || 0; });
  return Object.keys(c).filter(Boolean).map(function (m) { return [m, c[m]]; }).sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0], 'es'); });
}
function rotulo39() { var a = S.f.med.length, b = S.f.sinmed.length; return M39.vacio ? 'Elige medios' : a === 1 ? S.f.med[0] : a ? a + ' medios' : b === 1 ? 'Sin ' + S.f.sinmed[0] : b ? 'Sin ' + b + ' medios' : 'Medios'; }
function filas39() {
  var q = norm15(M39.q).trim(), l = lista39().filter(function (x) { return !q || norm15(x[0]).indexOf(q) >= 0; });
  if (!l.length) return '<p class="nada39">Ningún medio se llama así. Puede que hoy no haya publicado.</p>';
  return l.map(function (x) {
    return '<div class="fi39"><label><input type="checkbox" data-m39="' + esc(x[0]) + '"' + (ve39(x[0]) ? ' checked' : '') + '><span>' + esc(x[0]) + '</span><small>' + fN(x[1]) + '</small></label><button type="button" data-s39="' + esc(x[0]) + '" aria-label="Ver solo ' + esc(x[0]) + '">Solo este</button></div>';
  }).join('');
}
function nota39() {
  var n = lista39().length, a = S.f.med.length, b = S.f.sinmed.length;
  return M39.vacio ? 'Marca los medios que quieres leer.' : a ? 'Ves ' + (a === 1 ? 'un medio' : fN(a) + ' medios') + ' de ' + fN(n) + '.' : b ? 'Ocultas ' + (b === 1 ? 'un medio' : fN(b) + ' medios') + ' de ' + fN(n) + '.' : 'Ves los ' + fN(n) + ' medios.';
}
var P39 = document.createElement('div');
P39.className = 'pa39'; P39.hidden = true; P39.setAttribute('role', 'dialog'); P39.setAttribute('aria-label', 'Elegir medios');
P39.innerHTML = '<div class="ca39"><b>Medios que quieres ver</b><button type="button" data-c39="1" aria-label="Cerrar">Listo</button></div><input type="search" id="q39" placeholder="Buscar un medio" aria-label="Buscar un medio" autocomplete="off" maxlength="40"><div class="ac39"><button type="button" data-t39="todos">Todos</button><button type="button" data-t39="ninguno">Ninguno</button><span id="n39" aria-live="polite"></span></div><div class="li39" id="l39"></div><p class="pi39">Tu elección queda guardada en este navegador.</p>';
document.body.appendChild(P39);
function abrir39(si) {
  M39.abierto = si; P39.hidden = !si; document.body.classList.toggle('med39', si);
  var b = document.querySelector('.md39:not(.tm47) button'); if (b) b.setAttribute('aria-expanded', String(si));
  if (!si) { if (M39.vacio) { M39.vacio = false; pintar(); } if (b) b.focus({ preventScroll: true }); return; }
  M39.q = ''; document.getElementById('q39').value = ''; pone39(true); lugar39();
  if (window.innerWidth >= 1000) document.getElementById('q39').focus({ preventScroll: true });
}
function lugar39() {
  var b = document.querySelector('.md39:not(.tm47)'); if (!b || !M39.abierto) return;
  if (window.innerWidth < 1000) { P39.style.left = P39.style.top = ''; return; }
  var r = b.getBoundingClientRect(); P39.style.left = Math.max(12, Math.min(r.left, window.innerWidth - 392)) + 'px'; P39.style.top = (r.bottom + 8) + 'px';
}
function pone39(lista) { var n = document.getElementById('n39'); n.textContent = nota39(); if (lista) document.getElementById('l39').innerHTML = filas39(); else document.querySelectorAll('#l39 [data-m39]').forEach(function (c) { c.checked = ve39(c.dataset.m39); }); }
function marcar39(m, si) {
  var f = S.f, sin = function (l) { return l.filter(function (x) { return x !== m; }); };
  if (M39.vacio) { if (si) { M39.vacio = false; f.med = [m]; } }
  else if (f.med.length) { f.med = si ? sin(f.med).concat(m) : sin(f.med); if (!f.med.length) M39.vacio = true; }
  else f.sinmed = si ? sin(f.sinmed) : sin(f.sinmed).concat(m);
  S.n19N = {}; pone39(false); pintar();
}
(function () {
  var st = document.createElement('style');
  st.textContent = '.md39 button{width:100%;height:42px;border:0;border-radius:12px;background:var(--panel) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'7\' fill=\'none\' stroke=\'%237F96AB\' stroke-width=\'1.8\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m1 1 4 4 4-4\'/%3E%3C/svg%3E") no-repeat right 11px center;color:var(--ink);font:600 14px var(--sans);text-align:left;padding:0 26px 0 13px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box}.md39 button.si{background-color:#A5C8E8;color:#1D2B3A}.md39 button:focus-visible,.pa39 button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}body[data-v^="secop"] .md39,body[data-v="accesos"] .md39{display:none!important}' +
    '.pa39{position:fixed;z-index:90;width:380px;max-height:min(560px,calc(100vh - 96px));display:flex;flex-direction:column;box-sizing:border-box;background:var(--panel);border-radius:18px;padding:16px;box-shadow:0 24px 60px -18px rgba(29,43,58,.45);color:var(--ink)}.pa39[hidden]{display:none}' +
    '.ca39{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.ca39 b{font:650 17px var(--disp)}.ca39 button{border:0;border-radius:10px;background:var(--acc);color:#fff;font:600 13.5px var(--sans);padding:8px 14px;cursor:pointer}body:not(.light) .ca39 button{color:#1D2B3A}' +
    '#q39{height:42px;border:0;border-radius:12px;background:var(--panel2);color:var(--ink);font:500 14.5px var(--sans);padding:0 13px;width:100%;box-sizing:border-box}.ac39{display:flex;align-items:center;gap:6px;margin:10px 0 6px}.ac39 button{border:0;border-radius:9px;background:var(--panel2);color:var(--ink);font:600 13px var(--sans);padding:7px 12px;cursor:pointer}.ac39 span{margin-left:auto;font:400 13px var(--sans);color:var(--dim);text-align:right}' +
    '.li39{overflow-y:auto;overscroll-behavior:contain;margin:0 -8px;flex:1;min-height:0}.fi39{display:flex;align-items:center;border-radius:10px}.fi39:hover{background:var(--panel2)}.fi39 label{flex:1;min-width:0;display:flex;align-items:center;gap:11px;padding:9px 8px;cursor:pointer;font:500 14.5px var(--sans)}.fi39 span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fi39 input{width:18px;height:18px;margin:0;accent-color:var(--acc);flex:none}.fi39 input:not(:checked)~span{color:var(--dim)}.fi39 small{font:500 13px var(--sans);color:var(--dim);font-variant-numeric:tabular-nums}.fi39 button{border:0;background:none;color:var(--acc);font:600 12.5px var(--sans);padding:9px 10px 9px 4px;cursor:pointer;white-space:nowrap}' +
    '.nada39,.pi39{font:400 13px/1.45 var(--sans);color:var(--dim);margin:10px 0 0}.nada39{padding:12px 8px}' +
    '@media (min-width:1000px){.fi39 button{opacity:0}.fi39:hover button,.fi39 button:focus-visible{opacity:1}.top #barra .grp{flex-basis:142px}}@media (min-width:1000px) and (max-width:1500px){.top #barra .grp{flex-basis:120px}.top #barra .sel,.top #barra #sc{padding-left:10px!important;padding-right:4px!important}.md39 button{padding-left:10px}}@media (min-width:1000px) and (max-width:1420px){.top #liveTxt{display:none}.top .live{padding:0 4px!important}}@media (min-width:1000px) and (max-width:1220px){.top #barra .grp{flex-basis:98px}.top #barra .sel,.top #barra #sc,.md39 button{font-size:13px!important}.top .bs27{flex-basis:90px}}' +
    '@media (max-width:999px){body:not([data-v^="secop"]) #barra{grid-template-columns:repeat(2,minmax(0,1fr))!important}.md39 button{height:44px;font:500 16px var(--sans);letter-spacing:-.015em;padding:0 22px 0 9px;background-position:right 9px center}.pa39{left:0;right:0;bottom:0;top:auto;width:auto;max-height:82vh;max-height:82dvh;border-radius:22px 22px 0 0;padding:18px 16px calc(14px + env(safe-area-inset-bottom));z-index:200}.med39::after{content:"";position:fixed;inset:0;background:rgba(18,27,37,.42);z-index:199}.med39{overflow:hidden}#q39{height:46px;font-size:16px}.fi39 label{padding:12px 8px;font-size:15.5px}.fi39 button{padding:12px 8px;font-size:13.5px}.fi39 input{width:20px;height:20px}.ac39 button{padding:10px 15px;font-size:14px}.ca39 button{padding:10px 17px;font-size:14.5px}}';
  document.head.appendChild(st);
  DESPUES.push(function () {
    var ba = document.getElementById('barra'), g = ba && ba.querySelector('.md39:not(.tm47)'), n = ba && ba.querySelector('.grp:has(#sc)');
    if (ba && !g) { g = document.createElement('div'); g.className = 'grp md39'; g.innerHTML = '<button type="button" aria-haspopup="dialog" aria-expanded="false"></button>'; if (n) n.insertAdjacentElement('afterend', g); else ba.appendChild(g); }
    if (g) { var b = g.firstChild, t = rotulo39(); if (b.textContent !== t) b.textContent = t; b.title = nota39(); b.classList.toggle('si', S.f.med.length + S.f.sinmed.length > 0); }
    if (S.f.med.length && S.f.sinmed.length) S.f.sinmed = [];
    if (S.f.med.length) M39.vacio = false;
    guardar39(); if (M39.abierto) pone39(false);
  });
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return; var b;
    if (t.closest('.md39:not(.tm47) button')) { e.preventDefault(); e.stopPropagation(); abrir39(!M39.abierto); return; }
    if (!M39.abierto) return;
    if (!t.closest('.pa39')) { abrir39(false); if (window.innerWidth < 1000) { e.preventDefault(); e.stopPropagation(); } return; }
    if (t.closest('[data-c39]')) abrir39(false);
    else if ((b = t.closest('[data-t39]'))) { S.f.med = []; S.f.sinmed = []; M39.vacio = b.dataset.t39 === 'ninguno'; pone39(false); pintar(); }
    else if ((b = t.closest('[data-s39]'))) { S.f.med = [b.dataset.s39]; S.f.sinmed = []; M39.vacio = false; pone39(false); pintar(); }
  }, true);
  P39.addEventListener('change', function (e) { if (e.target.dataset.m39) marcar39(e.target.dataset.m39, e.target.checked); });
  P39.addEventListener('input', function (e) { if (e.target.id === 'q39') { M39.q = e.target.value; document.getElementById('l39').innerHTML = filas39(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && M39.abierto) { e.stopPropagation(); abrir39(false); } }, true);
  window.addEventListener('resize', lugar39); window.addEventListener('scroll', function () { if (M39.abierto && window.innerWidth >= 1000) lugar39(); }, { passive: true });
})();
// Lo oculto se ve en los filtros activos: uno o dos con su nombre, más de dos en un solo aviso.
resumenFiltros = (function (prev) {
  return function () {
    var g = S.f.med; if (g.length > 2) S.f.med = []; try { prev(); } finally { S.f.med = g; }
    var r = document.getElementById('fres'), o = '', x = ' <span aria-hidden="true">×</span></button>'; if (!r) return;
    if (g.length > 2) o = '<button type="button" data-z39="1" title="Volver a ver todos los medios">Solo ' + g.length + ' medios' + x;
    else if (S.f.sinmed.length > 2) o = '<button type="button" data-z39="1" title="Volver a ver todos los medios">Sin ' + S.f.sinmed.length + ' medios' + x;
    else o = S.f.sinmed.map(function (m) { return '<button type="button" data-q22="' + esc('sinmed|' + m) + '" title="Volver a verlo">Sin ' + esc(m) + x; }).join('');
    if (o) { if (!r.querySelector('button')) r.innerHTML = ''; r.insertAdjacentHTML('beforeend', o); }
  };
})(resumenFiltros);
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-z39]')) { e.preventDefault(); S.f.med = []; S.f.sinmed = []; pintar(); } }, true);
