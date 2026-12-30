/* ================= v1.5 · La lectura no se mueve =================
   Cuando llegan datos nuevos el tablero se redibuja solo. Aquí se cuida a quien está leyendo:
   1) mientras el dedo o la rueda mueven la página, la actualización espera a que se detenga;
   2) al redibujar, lo que estaba a la vista queda en el mismo punto, aunque arriba crezca o se acorte algo. */
(function () {
  var F = { ges: 0, mov: 0, dedo: false, t: 0, vista: '' }, prev = pintar, QUE = 'li,tr,article,section,h2,h3,p', opc = { passive: true, capture: true };
  var gesto = function () { F.ges = Date.now(); }, mueve = function () { F.mov = Date.now(); };
  ['click', 'change', 'input', 'submit'].forEach(function (e) { window.addEventListener(e, gesto, true); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') gesto(); else mueve(); }, true);
  ['scroll', 'wheel', 'touchmove'].forEach(function (e) { window.addEventListener(e, mueve, opc); });
  window.addEventListener('touchstart', function () { F.dedo = true; }, opc);
  ['touchend', 'touchcancel'].forEach(function (e) { window.addEventListener(e, function (x) { F.dedo = !!(x.touches && x.touches.length); mueve(); }, opc); });
  document.addEventListener('visibilitychange', function () { F.dedo = false; });
  function ocupado() { var a = document.activeElement; return F.dedo || Date.now() - F.mov < 900 || !!(a && a.tagName === 'SELECT' && a.closest('#vista')); }
  function clave(n) { var a = n.tagName === 'LI' && n.querySelector('a[href]'); return n.tagName + '|' + (a ? a.getAttribute('href') : n.textContent.replace(/[\d.,\s]+/g, ' ').slice(0, 70)); }
  function marcas(v) {
    var l = [], alto = null, n = {}, h = window.innerHeight, x = v.querySelectorAll(QUE);
    for (var i = 0; i < x.length; i++) { var k = clave(x[i]); n[k] = (n[k] || 0) + 1; if (l.length > 7) break; var r = x[i].getBoundingClientRect(); if (!r.height) continue; if (r.top > 40 && r.top < h * .9) l.push([k, n[k], r.top]); else if (r.top <= 40 && r.bottom > 60) alto = [k, n[k], r.top]; }
    return alto ? l.concat([alto]) : l;   // si solo se ve un bloque muy alto, él sirve de referencia
  }
  function volver(v, l) {
    if (!l.length) return; var n = {}, x = v.querySelectorAll(QUE), en = {};
    for (var i = 0; i < x.length; i++) { var k = clave(x[i]); n[k] = (n[k] || 0) + 1; en[k + '#' + n[k]] = x[i]; }
    for (var j = 0; j < l.length; j++) { var e = en[l[j][0] + '#' + l[j][1]]; if (e) { var d = e.getBoundingClientRect().top - l[j][2]; if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: 'instant' }); return; } }
  }
  pintar = function () {
    var v = document.getElementById('vista'), yo = this, a = arguments, misma = F.vista === S.vista;
    if (misma && S.cargado && Date.now() - F.ges > 700 && ocupado()) {   // nadie lo pidió y la página se está moviendo
      clearTimeout(F.t); F.t = setTimeout(function () { pintar(); }, 500); return;
    }
    clearTimeout(F.t);
    if (!v || !misma || !S.cargado || window.scrollY < 60) { var r0 = prev.apply(yo, a); F.vista = S.vista; return r0; }
    var l = marcas(v); v.style.minHeight = v.offsetHeight + 'px';
    try { return prev.apply(yo, a); } finally { F.vista = S.vista; v.style.minHeight = ''; if (S.vista === document.body.dataset.v) volver(v, l); }
  };
})();
