/* ---------- v0.60: una sola regla para agrupar, cifras que coinciden y textos de neutralidad ----------
   1. Segunda unión de historias: la misma regla de historias.py (unir y es_misma). Une historias del mismo
      departamento, de las mismas 36 horas, que comparten cifras y palabras poco comunes. Todas las vistas
      (conteos, Noticias, Lo más contado, titulares) usan esta única agrupación.
   2. «hace 1 día» en singular.
   3. Bogotá: una nota de Bogotá D.C. sin ciudad es de Bogotá, así municipio y departamento cuentan lo mismo. */

var NUM31 = { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100 };
var MESES31 = 'enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre'.split(' ');
var DIAS31 = 'lunes martes miercoles jueves viernes sabado domingo'.split(' ');
var NOPRUEBAN31 = {};
MESES31.concat(DIAS31, ['semana', 'temporada', 'puente', 'festivo']).forEach(function (w) { NOPRUEBAN31[w] = 1; });
var FECHA31 = new RegExp('\\b(?:del? )?\\d{1,2}(?: de)? (?:' + MESES31.join('|') + ')\\b|\\bdel? \\d{1,2} al \\d{1,2}\\b|\\b(?:' + DIAS31.join('|') + ') \\d{1,2}\\b|\\bplacas?(?: terminadas? en)? [\\d ,y]+|\\b\\d{1,2}:\\d{2}\\b', 'g');
var HORAS31 = 36;

/* Cifras de 2 a 999 del titular, en dígitos o en letras. Fechas, horas y placas no cuentan. */
function numeros31(t) {
  var s = normT(t).replace(FECHA31, ' '), o = {};
  (s.match(/(?<![\d.,])\d{1,3}(?![\d.,]\d)/g) || []).forEach(function (x) { var v = +x; if (v >= 2 && v <= 999) o[v] = 1; });
  (s.match(/[a-z]+/g) || []).forEach(function (w) { if (NUM31.hasOwnProperty(w)) o[NUM31[w]] = 1; });
  return o;
}
function isoOk31(iso) { return /^CO-[A-Z]{2,3}$/.test(iso || ''); }
function cuenta31(a, b) { var c = 0; for (var k in a) if (b[k]) c++; return c; }
function misma31(a, b, df, tope) {
  var sh = 0, raras = 0, un = 0, k;
  for (k in a.tk) { un++; if (b.tk[k] && !a.lug[k] && !b.lug[k] && !NOPRUEBAN31[k]) { sh++; if (!NUM31.hasOwnProperty(k) && (df[k] || 0) <= tope) raras++; } }
  for (k in b.tk) if (!a.tk[k]) un++;
  var nums = cuenta31(a.nu, b.nu);
  return (sh >= 4 && sh / (un || 1) >= 0.25) || (nums >= 2 && raras >= 1) || (nums === 1 && raras >= 2);
}
/* Dos historias solo se unen si sus titulares se parecen uno a uno. Antes se comparaban las palabras de todo el grupo:
   al crecer, un grupo juntaba palabras de sobra y atraía sucesos vecinos (un rescate, unos explosivos y un ataque en
   el mismo departamento quedaban como una sola noticia de 21 medios). Es historias.titulares_coinciden. */
function par31(p, q, a, b, df, tope) {
  var sh = 0, raras = 0, i, w, n = false;
  for (i = 0; i < q._tk.length; i++) { w = q._tk[i]; if (p._tk.indexOf(w) >= 0 && !a.lug[w] && !b.lug[w] && !NOPRUEBAN31[w]) { sh++; if (!NUM31.hasOwnProperty(w) && (df[w] || 0) <= tope) raras++; } }
  var nums = cuenta31(p._nu, q._nu), par = sh / ((p._tk.length + q._tk.length - sh) || 1);
  for (w in p._nu) if (+w > 10 && q._nu[w]) n = true;
  return sh >= 4 || (sh >= 3 && par >= 0.2) || (raras >= 2 && (nums >= 1 || par >= 0.2)) || (raras >= 1 && (nums >= 2 || (n && sh >= 2)));
}
function coinciden31(a, b, df, tope) {
  var con = function (x, y) { return x.filter(function (p) { return y.some(function (q) { return par31(p, q, a, b, df, tope); }); }).length; };
  return con(b.or, a.or) >= b.or.length * 0.5 && con(a.or, b.or) >= a.or.length * 0.2;
}
function resumen31(rs) {
  var m = {}, pos = 0, neg = 0, t0 = Infinity, cr = 0;
  rs.forEach(function (r) { m[r.src] = 1; if (r.sent > 0) pos++; else if (r.sent < 0) neg++; if (r.ts < t0) t0 = r.ts; if (r.crit > cr) cr = r.crit; });
  var rep = rs.slice().sort(function (x, y) { return y.crit - x.crit || x.ts - y.ts; })[0];
  return { rs: rs, r: rep, medios: Object.keys(m).length, n: rs.length, pos: pos, neg: neg, t0: t0, crit: cr };
}
function unir31(hs, todas) {
  var df = {};
  todas.forEach(function (r) { (r._tk || (r._tk = fichas(r.t))).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
  var tope = Math.max(3, 0.02 * todas.length);
  var gs = hs.slice().sort(function (a, b) { return b.rs.length - a.rs.length || a.t0 - b.t0; }).map(function (h) {
    var tk = {}, nu = {}, lug = {}, isos = {}, t = 0;
    h.rs.forEach(function (r) {
      (r._tk || (r._tk = fichas(r.t))).forEach(function (w) { tk[w] = 1; });
      var n = r._nu || (r._nu = numeros31(r.t)); for (var k in n) nu[k] = 1;
      fichas((r.dep || '') + ' ' + (r.ciu || '')).forEach(function (w) { lug[w] = 1; });
      if (isoOk31(r.iso)) isos[r.iso] = (isos[r.iso] || 0) + 1;
      if (r.ts > t) t = r.ts;
    });
    var iso = Object.keys(isos).sort(function (a, b) { return isos[b] - isos[a] || (a < b ? 1 : -1); })[0] || '';
    return { rs: h.rs.slice(), or: h.rs, tk: tk, nu: nu, lug: lug, t: t, iso: iso };
  });
  var por = {};
  gs.forEach(function (g, i) { if (g.iso) (por[g.iso] || (por[g.iso] = [])).push(i); });
  Object.keys(por).forEach(function (iso) {
    var ks = por[iso];
    for (var x = 0; x < ks.length; x++) {
      var a = gs[ks[x]]; if (!a) continue;
      for (var y = x + 1; y < ks.length; y++) {
        var b = gs[ks[y]];
        if (!b || Math.abs(a.t - b.t) > HORAS31 * H) continue;
        if (misma31(a, b, df, tope) && coinciden31(a, b, df, tope)) {
          a.rs = a.rs.concat(b.rs);
          for (var k in b.tk) a.tk[k] = 1; for (k in b.nu) a.nu[k] = 1; for (k in b.lug) a.lug[k] = 1;
          a.t = Math.max(a.t, b.t); gs[ks[y]] = null;
        }
      }
    }
  });
  return gs.filter(Boolean).map(function (g) { return resumen31(g.rs); })
    .sort(function (a, b) { return b.medios - a.medios || b.n - a.n || b.crit - a.crit; });
}
/* Las vistas piden las mismas historias varias veces por pantalla: se guardan las últimas ocho. */
var CACHE31 = [];
historias = (function (prev) {
  return function (rs) {
    var a = 0, b = 0;
    for (var i = 0; i < rs.length; i++) { a += rs[i].ts % 1e7; b += (rs[i].t || '').length * (i % 97 + 1); }
    var k = rs.length + ':' + a + ':' + b;
    for (var j = 0; j < CACHE31.length; j++) if (CACHE31[j].k === k) return CACHE31[j].v.slice();
    var v = unir31(prev(rs), rs);
    CACHE31.unshift({ k: k, v: v }); if (CACHE31.length > 8) CACHE31.pop();
    return v.slice();
  };
})(historias);

/* Los titulares usan la misma agrupación que los conteos, sin otra unión aparte. */
function agrupar10(rs) {
  return historias(rs).map(function (h) { h.tu = Math.max.apply(null, h.rs.map(function (r) { return r.ts; })); return h; });
}

/* «hace 1 día», no «hace 1 días». */
haceTxt = function (ts) {
  var mi = Math.max(1, Math.round((now() - ts) / 60000));
  if (mi < 60) return 'hace ' + mi + ' min';
  if (mi < 1440) return 'hace ' + Math.round(mi / 60) + ' h';
  var d = Math.round(mi / 1440);
  return 'hace ' + d + (d === 1 ? ' día' : ' días');
};

/* Bogotá D.C. es un solo municipio. */
toObj = (function (prev) {
  return function (a) {
    var r = prev(a);
    if (r.iso === 'CO-DC' && (!r.ciu || r.ciu === 'Sin ciudad' || r.ciu === 'Sin dato')) r.ciu = 'Bogotá';
    return r;
  };
})(toObj);

(function () {
  var css = '.nt31 h3{margin:0}.nt31 p{margin:6px 0 0;font-size:13.5px;line-height:1.55;color:var(--ink)}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* Departamento y municipio de una noticia única: los de su nota principal si está ubicada; si no, los de la
   primera nota ubicada. Es la misma regla del mapa, así la cifra de un departamento en el mapa es la misma
   que sale al filtrarlo, y la suma de los departamentos no cuenta dos veces una noticia. */
function lugar31(h) {
  var ok = function (r) { return r.amb === 'Regional' && MAPA[r.iso]; };
  return ok(h.r) ? h.r : (h.rs.filter(ok)[0] || null);
}
function todas22(atras) {
  var f = S.f, k = JSON.stringify([f.h, f.crit, f.amb, f.dep, f.mun, f.q, f.tono, f.med, !!atras]);
  if (!MEM22[k]) {
    var g = f.cats, d = f.dep, m = f.mun, hs;
    f.cats = CATS; f.dep = null; f.mun = null;
    try { hs = historias(atras ? ventana(f.h, f.h) : ventana(f.h)); } finally { f.cats = g; f.dep = d; f.mun = m; }
    MEM22[k] = d || m ? hs.filter(function (h) { var l = lugar31(h); return l && (!d || l.iso === d) && (!m || l.ciu === m); }) : hs;
  }
  return MEM22[k];
}
