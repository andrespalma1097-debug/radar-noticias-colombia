/* ================= v0.94 · Un solo estilo para todo lo que se despliega =================
   Cada lista (departamento, municipio, nivel, modalidad, orden…) abre el mismo panel redondeado de «Medios», con buscador si es larga.
   El <select> sigue ahí por debajo: conserva su valor, su etiqueta y sus avisos de cambio, así que nada más tuvo que cambiar. */
var L40 = { s: null, id: '', act: -1 };
var P40 = document.createElement('div');
P40.className = 'pa39 pa40'; P40.hidden = true; P40.setAttribute('role', 'dialog');
P40.innerHTML = '<div class="ca39"><b id="t40"></b><button type="button" data-c40="1" aria-label="Cerrar">Cerrar</button></div><input type="search" id="q40" autocomplete="off" maxlength="40" aria-controls="l40"><div class="li39" id="l40" role="listbox"></div>';
document.body.appendChild(P40);
function sel40() { return L40.s && document.contains(L40.s) ? L40.s : L40.id ? document.getElementById(L40.id) : null; }
function nombre40(s) {
  var l = s.id && document.querySelector('label[for="' + CSS.escape(s.id) + '"]'), p = s.closest('label'), lb = p && p.querySelector('.lb');
  return (s.getAttribute('aria-label') || (l && l.textContent) || (lb && lb.textContent) || s.title || 'Elegir').trim();
}
function filas40() {
  var s = sel40(), q = norm15(document.getElementById('q40').value).trim(), h = '', n = 0; if (!s) return;
  [].forEach.call(s.options, function (o, i) {
    if (o.disabled || o.hidden || /^\s*(\(\d[\d.]*\))?\s*$/.test(o.text) || q && norm15(o.text).indexOf(q) < 0) return;
    var on = i === s.selectedIndex, m = /^(.*?)\s*\((\d[\d.]*)\)$/.exec(o.text);
    h += '<button type="button" class="op40' + (on ? ' on' : '') + '" role="option" id="o40-' + i + '" data-o40="' + i + '" aria-selected="' + on + '"><span>' + esc(m && m[1] ? m[1] : o.text) + '</span>' + (m && m[1] ? '<small>' + m[2] + '</small>' : '') + '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.500 3.200 3.200L13 5"/></svg></button>'; n++;
  });
  document.getElementById('l40').innerHTML = n ? h : '<p class="nada39">No hay opciones con ese nombre.</p>';
  L40.act = -1;
}
function lugar40() {
  var s = sel40(); if (P40.hidden) return; if (!s) { cerrar40(); return; }
  if (window.innerWidth < 1000) { P40.style.cssText = ''; return; }
  var r = s.getBoundingClientRect(), w = Math.max(240, Math.min(340, r.width + 60)), ab = window.innerHeight - r.bottom - 20, ar = r.top - 20, arriba = ab < 260 && ar > ab;
  P40.style.width = w + 'px'; P40.style.left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12)) + 'px'; P40.style.maxHeight = Math.min(440, arriba ? ar : ab) + 'px';
  P40.style.top = arriba ? 'auto' : r.bottom + 8 + 'px'; P40.style.bottom = arriba ? window.innerHeight - r.top + 8 + 'px' : 'auto';
}
function abrir40(s) {
  if (!s || s.disabled) return; if (M39.abierto) abrir39(false);
  L40.s = s; L40.id = s.id || '';
  var n = nombre40(s), q = document.getElementById('q40'), larga = s.options.length > 9;
  document.getElementById('t40').textContent = n; P40.setAttribute('aria-label', n); q.value = ''; q.hidden = !larga; q.placeholder = 'Buscar'; q.setAttribute('aria-label', 'Buscar en ' + n);
  P40.hidden = false; document.body.classList.add('med39'); filas40(); lugar40();
  var on = P40.querySelector('.op40.on'); if (on) { on.scrollIntoView({ block: 'nearest' }); }
  if (window.innerWidth >= 1000) (larga ? q : on || P40.querySelector('.op40') || q).focus({ preventScroll: true });
}
function cerrar40(foco) { if (P40.hidden) return; P40.hidden = true; if (!M39.abierto) document.body.classList.remove('med39'); var s = sel40(); if (foco && s) s.focus({ preventScroll: true }); L40.s = null; L40.id = ''; }
function elegir40(i) {
  var s = sel40(), cambia = s && s.selectedIndex !== i; if (!s) { cerrar40(); return; }
  if (cambia) s.selectedIndex = i; cerrar40(true);
  if (cambia) { s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); }
}
(function () {
  var fl = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'7\' fill=\'none\' stroke=\'%237F96AB\' stroke-width=\'1.8\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m1 1 4 4 4-4\'/%3E%3C/svg%3E")';
  var st = document.createElement('style');
  // El toque lo recibe el contenedor: así no se abre la lista del sistema, ni en el computador ni en el celular.
  st.textContent = '#app select{pointer-events:none;appearance:none!important;-webkit-appearance:none!important;background-image:' + fl + '!important;background-repeat:no-repeat!important;background-position:right 11px center!important;padding-right:26px!important;text-overflow:ellipsis}#app :has(>select){cursor:pointer}#app select.si40{background-color:#A5C8E8!important;color:#1D2B3A!important}#app .bo24 select{height:40px;border:0;border-radius:12px;background-color:var(--panel2);color:var(--ink);font:600 13.5px var(--sans);padding-left:14px}' +
    '.pa39>*{flex:none}.pa39 .li39{flex:0 1 auto}#q39,#q40{height:42px!important;min-height:42px;border:0!important;border-radius:12px;background:var(--panel2);color:var(--ink);font:500 14.5px var(--sans);padding:0 13px;width:100%;box-sizing:border-box;outline:none;box-shadow:none;margin:0}#q39:focus,#q40:focus{box-shadow:inset 0 0 0 2px rgba(var(--accrgb),.55)}#q40{margin-bottom:8px}#q40[hidden]{display:none}' +
    '.li39{scrollbar-width:thin;scrollbar-color:var(--line2) transparent}.pa39{animation:sale40 .14s ease-out}@keyframes sale40{from{opacity:0;transform:translateY(-6px)}}' +
    '.op40{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:10px;padding:10px 11px;border-radius:11px;font:500 14.5px/1.3 var(--sans);color:var(--ink);cursor:pointer}.op40 span{flex:1;min-width:0}.op40 small{font:500 13px var(--sans);color:var(--dim);font-variant-numeric:tabular-nums}.op40 svg{opacity:0;flex:none}.op40:hover,.op40:focus-visible,.op40.ac{background:var(--panel2)}.op40.on{background:var(--lado);color:var(--ladoh);font-weight:600}body:not(.light) .op40.on{background:var(--line2)}.op40.on svg{opacity:1}.op40+.op40{margin-top:2px}' +
    // Lo demás que se despliega: resultados del buscador, fechas y alertas
    '.bs27 .rs27,.pcamp,.pe37 .fe35{border:0!important;border-radius:18px!important;box-shadow:0 24px 60px -18px rgba(29,43,58,.45)!important;background:var(--panel)!important}.bs27 .rs27{padding:10px!important;top:50px!important}.rs27 h5{margin:8px 11px 4px!important;font:600 13px var(--sans)!important}.rs27 button,.rs27 a{border-radius:11px!important;padding:10px 11px!important}.rs27 p{margin:10px 11px!important}' +
    '.pe37 .fe35{padding:16px!important;gap:12px!important}.fe35 input{height:42px;border:0!important;border-radius:12px!important;background:var(--panel2)!important;color:var(--ink);padding:0 12px!important;font:500 14.5px var(--sans)!important;box-sizing:border-box}.fe35 button{border:0!important;border-radius:12px!important;min-height:42px;padding:0 18px!important}' +
    '.pcamp{padding:18px!important}.pcamp h4{font:650 17px var(--disp)!important}.pcamp input,.pcamp textarea{height:42px;border:0!important;border-radius:12px!important;background:var(--panel2)!important;color:var(--ink)!important;font:500 14.5px var(--sans)!important;padding:0 13px!important}.pcamp .af button{border:0!important;border-radius:12px!important;min-height:42px;background:#3E78AB!important;color:#fff!important;font:600 14px var(--sans)!important}.pcamp .sh{letter-spacing:0!important;text-transform:none!important;font:600 13.5px var(--sans)!important}' +
    // La cabecera siempre cabe en una fila, con o sin barra de desplazamiento
    '@media (min-width:1000px){body:not([data-v^="secop"]) .top .wrap{flex-wrap:nowrap!important}body:not([data-v^="secop"]) .top .bs27{min-width:0;flex-shrink:1}.top .camp,.top .live{flex:none}}@media (min-width:1000px) and (max-width:1500px){.top #liveTxt{display:none}.top .live{padding:0 4px!important}}@media (min-width:1000px) and (max-width:1320px){.top #barra .grp{flex-basis:98px}.top #barra .sel,.top #barra #sc,.md39 button{font-size:13px!important}}@media (min-width:1000px) and (max-width:1090px){.top #barra .grp{flex-basis:88px}.top .live{display:none}}' +
    '@media (max-width:999px){@keyframes sale40{from{transform:translateY(40px);opacity:0}}#app select{background-position:right 9px center!important;padding-right:22px!important}#q39,#q40,.fe35 input,.pcamp input{height:46px!important;font-size:16px!important}.op40{padding:13px 12px;font-size:16px}.pa40{max-height:74vh;max-height:74dvh}#app .bo24 select{height:44px;font-size:15px}}@media (prefers-reduced-motion:reduce){.pa39{animation:none}}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    var t = e.target, b; if (!t || !t.closest) return;
    if (!P40.hidden) {
      if ((b = t.closest('[data-o40]'))) { e.preventDefault(); e.stopPropagation(); elegir40(+b.dataset.o40); return; }
      if (t.closest('[data-c40]')) { cerrar40(true); return; } if (t.closest('.pa40')) return;
      var era = sel40(); cerrar40(); if (window.innerWidth < 1000) { e.preventDefault(); e.stopPropagation(); return; }
    }
    // Con teclado o lector de pantalla el clic llega al propio select; con el dedo o el ratón, a su contenedor.
    if (t.tagName === 'SELECT' && t.closest('#app')) { e.preventDefault(); if (t !== era) abrir40(t); return; }
    if (!t.closest('#app') || t.closest('button,a,input,textarea')) return;
    var c = t.tagName === 'LABEL' && t.htmlFor ? [document.getElementById(t.htmlFor)] : [].filter.call(t.children, function (x) { return x.tagName === 'SELECT'; });
    for (var i = 0; i < c.length; i++) {
      var s = c[i]; if (!s || s.tagName !== 'SELECT') continue; var r = s.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { e.preventDefault(); e.stopPropagation(); if (s !== era) abrir40(s); return; }
    }
  }, true);
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (P40.hidden) { if (t && t.tagName === 'SELECT' && t.closest('#app') && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].indexOf(e.key) >= 0) { e.preventDefault(); abrir40(t); } return; }
    var l = [].slice.call(P40.querySelectorAll('.op40'));
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar40(true); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!l.length) return; var i = l.indexOf(document.activeElement); i = i < 0 ? (e.key === 'ArrowDown' ? 0 : l.length - 1) : i + (e.key === 'ArrowDown' ? 1 : -1);
      if (i < 0 && !document.getElementById('q40').hidden) document.getElementById('q40').focus(); else l[Math.max(0, Math.min(l.length - 1, i))].focus();
    } else if (e.key === 'Enter' && t && t.id === 'q40' && l[0]) { e.preventDefault(); elegir40(+l[0].dataset.o40); }
    else if (e.key === 'Tab') cerrar40(true);
  }, true);
  document.getElementById('q40').addEventListener('input', filas40);
  window.addEventListener('resize', lugar40); window.addEventListener('scroll', function (e) { if (!P40.hidden && !(e.target.closest && e.target.closest('.pa40')) && window.innerWidth >= 1000) lugar40(); }, { passive: true, capture: true });
  // Un filtro puesto se pinta igual que «Medios». Ordenar no es filtrar.
  DESPUES.push(function () { $$('#app select').forEach(function (s) { s.classList.toggle('si40', s.selectedIndex > 0 && !!s.value && !/ord/i.test((s.dataset.s15f || '') + (s.dataset.f || '')) && !!s.closest('#barra,.fi38')); }); if (!P40.hidden) lugar40(); });
})();

/* ================= v0.98 · Marca viva y cambio de modo suave =================
   El logo es un solo dibujo con colores en variables; al pasar de claro a oscuro cambia de tono poco a poco. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'body:not(.light) .logo{--lgb:#A9CBEA;--lgo:#20405E;--lgc:#D9654F;--lgt:#EAF3FB;--lgs:#A9CBEA}.la37 .logo{padding:0 2px!important}.la37 .logo svg{height:auto!important;width:100%!important;max-width:194px!important}' +
    '.k37 b{width:100%}'+'@media (max-width:480px){.top #liveTxt{display:none!important}}';
  document.head.appendChild(st);
  // Quien pidió menos movimiento en su equipo ve el logo quieto
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) $$('.lgv').forEach(function (g) { g.pauseAnimations(); });
})();
