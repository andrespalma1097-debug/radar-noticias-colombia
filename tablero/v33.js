/* ---------- v0.64: tercera unión, para las historias sin departamento ----------
   El 61 % de las historias no tiene departamento (noticias nacionales o del exterior) y la segunda unión
   (v31.js) solo une dentro de un mismo departamento. La tercera unión junta dos historias de las mismas
   36 horas cuando al menos una no tiene departamento y además: comparten un nombre propio (palabra con
   mayúscula que no abre el titular), tres palabras poco comunes (o dos y una cifra) y se parecen en al
   menos el 20 %. Es la misma regla de historias.unir_nacional y la prueban las pruebas de Python. */

var RARA33 = 0.006, MINR33 = 3, MINJ33 = 0.2;
var LETRA33 = '0-9A-Za-zÁÉÍÓÚÑáéíóúñü_';
var PROPIO33 = new RegExp('[A-ZÁÉÍÓÚÑ][' + LETRA33 + ']{3,}', 'g'), NOLETRA33 = new RegExp('[^' + LETRA33 + ']', 'g');

/* Nombres propios del titular: palabras con mayúscula inicial que no son la primera palabra. */
function propios33(t) {
  t = String(t || '');
  var pal = t.split(' ').filter(Boolean), ini = pal.length ? pal[0].replace(NOLETRA33, '') : '', o = {};
  (t.match(PROPIO33) || []).forEach(function (w) { if (w !== ini) { var n = normT(w); if (!VACIAS[n]) o[n] = 1; } });
  return o;
}
function misma33(a, b, df, tope) {
  var k, pr = false, sh = 0, raras = 0, un = 0;
  for (k in a.pr) if (b.pr[k] && !a.lug[k] && !b.lug[k]) { pr = true; break; }
  if (!pr) return false;
  for (k in a.tk) { un++; if (b.tk[k] && !a.lug[k] && !b.lug[k] && !NOPRUEBAN31[k]) { sh++; if (!NUM31.hasOwnProperty(k) && (df[k] || 0) <= tope) raras++; } }
  for (k in b.tk) if (!a.tk[k]) un++;
  if (sh / (un || 1) < MINJ33) return false;
  return raras >= MINR33 || (raras >= MINR33 - 1 && cuenta31(a.nu, b.nu) >= 1);
}
function unir33(hs, todas) {
  var df = {};
  todas.forEach(function (r) { (r._tk || (r._tk = fichas(r.t))).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
  var tope = Math.max(3, RARA33 * todas.length);
  var gs = hs.slice().sort(function (a, b) { return b.rs.length - a.rs.length || a.t0 - b.t0; }).map(function (h) {
    var tk = {}, nu = {}, pr = {}, lug = {}, iso = false, t = 0;
    h.rs.forEach(function (r) {
      (r._tk || (r._tk = fichas(r.t))).forEach(function (w) { tk[w] = 1; });
      var n = r._nu || (r._nu = numeros31(r.t)), k; for (k in n) nu[k] = 1;
      var p = r._pr || (r._pr = propios33(r.t)); for (k in p) pr[k] = 1;
      fichas((r.dep || '') + ' ' + (r.ciu || '')).forEach(function (w) { lug[w] = 1; });
      if (isoOk31(r.iso)) iso = true;
      if (r.ts > t) t = r.ts;
    });
    return { rs: h.rs.slice(), or: h.rs, tk: tk, nu: nu, pr: pr, lug: lug, t: t, iso: iso };
  });
  var ind = {};
  gs.forEach(function (g, i) { for (var w in g.tk) if ((df[w] || 0) <= tope) (ind[w] || (ind[w] = [])).push(i); });
  for (var x = 0; x < gs.length; x++) {
    var a = gs[x]; if (!a) continue;
    var cand = {};
    for (var w in a.tk) (ind[w] || []).forEach(function (y) { if (y > x) cand[y] = 1; });
    Object.keys(cand).map(Number).sort(function (p, q) { return p - q; }).forEach(function (y) {
      var b = gs[y];
      if (!b || (a.iso && b.iso) || Math.abs(a.t - b.t) > HORAS31 * H) return;
      if (misma33(a, b, df, tope) && coinciden31(a, b, df, tope)) {
        a.rs = a.rs.concat(b.rs);
        var k; for (k in b.tk) a.tk[k] = 1; for (k in b.nu) a.nu[k] = 1; for (k in b.pr) a.pr[k] = 1; for (k in b.lug) a.lug[k] = 1;
        a.t = Math.max(a.t, b.t); a.iso = a.iso || b.iso; gs[y] = null;
      }
    });
  }
  return gs.filter(Boolean).map(function (g) { return resumen31(g.rs); })
    .sort(function (a, b) { return b.medios - a.medios || b.n - a.n || b.crit - a.crit; });
}
var CACHE33 = [];
historias = (function (prev) {
  return function (rs) {
    var a = 0, b = 0;
    for (var i = 0; i < rs.length; i++) { a += rs[i].ts % 1e7; b += (rs[i].t || '').length * (i % 97 + 1); }
    var k = rs.length + ':' + a + ':' + b;
    for (var j = 0; j < CACHE33.length; j++) if (CACHE33[j].k === k) return CACHE33[j].v.slice();
    var v = unir33(prev(rs), rs);
    CACHE33.unshift({ k: k, v: v }); if (CACHE33.length > 8) CACHE33.pop();
    return v.slice();
  };
})(historias);
