/* ================= v1.6 · Resumen: «Qué medios cuentan lo mismo» alcanza a todos los medios =================
   El cuadro compara los nueve que más noticias comparten. Con «Todos los medios» se escoge cualquiera de los demás
   y se ve con quiénes coincide; al tocar una pareja se abren sus noticias, igual que en el cuadro. */
var C50 = { todos: false, m: '', q: '' };
function lista50(d) {
  var q = norm15(C50.q).trim(), l = top(d.t).filter(function (x) { return !q || norm15(x[0]).indexOf(q) >= 0; });
  return l.length ? l.map(function (x) { return '<button type="button" data-m50="' + esc(x[0]) + '" class="' + (x[0] === C50.m ? 'on' : '') + '" aria-pressed="' + (x[0] === C50.m) + '"><span>' + esc(x[0]) + '</span><b>' + fN(x[1]) + '</b></button>'; }).join('') : '<p class="sb21">Ningún medio con ese nombre comparte noticias en este periodo.</p>';
}
function socios50(d) {
  var o = {}; Object.keys(d.p).forEach(function (k) { var p = k.split('|'); if (p[0] === C50.m) o[p[1]] = d.p[k]; else if (p[1] === C50.m) o[p[0]] = d.p[k]; });
  var l = top(o), mx = l.length ? l[0][1] : 1;
  return '<p class="ca50"><b>' + esc(C50.m) + '</b> tiene ' + pl20(d.t[C50.m] || 0, 'noticia', 'noticias') + ' en común con ' + pl20(l.length, 'medio', 'medios') + '.</p><div class="so50" tabindex="0" role="region" aria-label="Medios que coinciden con ' + esc(C50.m) + '">' +
    l.map(function (x) { var k = C50.m < x[0] ? C50.m + '|' + x[0] : x[0] + '|' + C50.m; return '<button type="button" data-p23="' + esc(k) + '" class="' + (S.f.par[0] === k ? 'on' : '') + '" title="Ver las noticias que comparten"><span>' + esc(x[0]) + '</span><i><u style="width:' + Math.max(2, x[1] / mx * 100).toFixed(1) + '%"></u></i><b>' + fN(x[1]) + '</b></button>'; }).join('') + '</div>';
}
coinciden23 = (function (prev) {
  return function (hs) {
    var d = parejas23(hs), n = Object.keys(d.t).length; if (n <= d.m.length) return prev.call(this, hs);
    if (!d.t[C50.m]) C50.m = top(d.t, 1)[0][0]; C50.d = d;
    var bt = function (v, t) { return '<button type="button" data-c50="' + v + '" class="' + (C50.todos === !!v ? 'on' : '') + '" aria-pressed="' + (C50.todos === !!v) + '">' + t + '</button>'; };
    return '<div class="sg50" role="group" aria-label="Qué medios comparar">' + bt('', 'Los ' + d.m.length + ' principales') + bt('1', 'Todos los ' + fN(n)) + '</div>' + (C50.todos ? '<div class="co50"><div class="iz50"><input id="q50" type="search" maxlength="40" autocomplete="off" placeholder="Buscar un medio" aria-label="Buscar un medio" value="' + esc(C50.q) + '"><div class="li50">' + lista50(d) + '</div></div><div class="de50">' + socios50(d) + '</div></div>' : prev.call(this, hs));
  };
})(coinciden23);
(function () {
  var st = document.createElement('style');
  st.textContent = '.sg50{display:inline-flex;background:var(--panel2);border-radius:12px;padding:3px;margin:2px 0 14px;max-width:100%;align-self:flex-start}.sg50 button{border:0;border-radius:9px;background:none;color:var(--mute);font:600 13.5px var(--sans);padding:0 14px;height:36px;cursor:pointer}.sg50 button.on{background:#A6C9EA;color:#1D2B3A}' +
    '.co50{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.3fr);gap:0 24px}.iz50,.de50{min-width:0;display:flex;flex-direction:column;height:340px}.iz50 input{box-sizing:border-box;width:100%;height:40px;border:0!important;border-radius:12px;background:var(--panel2)!important;color:var(--ink);font:500 14px var(--sans);padding:0 14px;margin-bottom:8px}.iz50 input:focus{outline:2px solid #A6C9EA!important;outline-offset:-2px}.li50,.so50{flex:1;overflow:auto;scrollbar-width:thin;padding-right:6px}' +
    '.li50 button,.so50 button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:grid;gap:12px;align-items:center;padding:7px 10px;border-radius:10px;font:500 14px/1.3 var(--sans);color:var(--ink)}.li50 button{grid-template-columns:minmax(0,1fr) auto}.so50 button{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) 30px}.li50 span,.so50 span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.li50 b,.so50 b{font-weight:600;text-align:right;font-variant-numeric:tabular-nums}.li50 b{color:var(--mute)}.li50 button:hover,.so50 button:hover,.so50 button.on{background:var(--panel2)}.li50 button.on{background:#A6C9EA;color:#1D2B3A}.li50 button.on b{color:#1D2B3A}' +
    '.so50 i{height:8px;border-radius:4px;background:var(--panel2);overflow:hidden}.so50 button:hover i,.so50 button.on i{background:var(--line2)}.so50 u{display:block;height:100%;border-radius:4px;background:var(--cal)}.ca50{margin:0;min-height:40px;padding:0 10px 8px;box-sizing:border-box;display:block;font:400 14.5px/1.4 var(--sans);color:var(--mute)}.ca50 b{color:var(--ink);font-weight:600}.sg50 button:focus-visible,.li50 button:focus-visible,.so50 button:focus-visible,.so50:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}' +
    '@media (max-width:760px){.sg50{display:flex;align-self:stretch}.sg50 button{flex:1;height:44px;padding:0 6px}.co50{grid-template-columns:minmax(0,1fr);gap:16px}.iz50{height:270px}.de50{height:auto}.so50{max-height:330px}.iz50 input{height:46px;font-size:16px}.li50 button,.so50 button{min-height:42px}}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('[data-c50]'))) { var v = b.dataset.c50; C50.todos = !!v; pintar(); b = document.querySelector('[data-c50="' + v + '"]'); if (b) b.focus({ preventScroll: true }); return; }
    if ((b = t.closest('[data-m50]'))) { C50.m = b.dataset.m50; [].forEach.call(document.querySelectorAll('.li50 button'), function (x) { var on = x.dataset.m50 === C50.m; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); var de = document.querySelector('.de50'); if (de) de.innerHTML = socios50(C50.d); }
  });
  document.addEventListener('input', function (e) { if (e.target.id !== 'q50') return; C50.q = lt(e.target.value); var l = document.querySelector('.li50'); if (l) l.innerHTML = lista50(C50.d); });
  // Al actualizarse el tablero no se pierde lo que se escribe ni el lugar de las listas.
  var pi = pintar;
  pintar = function () {
    var q = document.getElementById('q50'), f = q && document.activeElement === q, y = ['.li50', '.so50'].map(function (s) { var n = document.querySelector(s); return n ? n.scrollTop : 0; }), r = pi.apply(this, arguments), n = document.getElementById('q50');
    if (f && n && n !== q) { n.focus({ preventScroll: true }); n.setSelectionRange(n.value.length, n.value.length); }
    ['.li50', '.so50'].forEach(function (s, i) { var c = document.querySelector(s); if (c) c.scrollTop = y[i]; }); return r;
  };
})();
