/* ====================== v23 · Un medio, un nombre; medios que coinciden, velocidad y casos ======================
   Google Noticias entrega el mismo medio con varios nombres. Aquí se unen los que son el mismo sin duda, para que
   «en 2 medios» sean dos medios de verdad. La misma tabla está en catalogos.py (MEDIO_IGUAL) para el conteo de casos.
*/
var MEDIO23 = CATALOGO.medios || {};
function medio23(s) { return MEDIO23[s] || s; }
toObj = (function (prev) { return function (a) { var r = prev(a); if (r) r.src = medio23(r.src); return r; }; })(toObj);

(function () {
  var css = '#barra .grp #sq.bus{flex:none!important}' +
    '.tm22 span.ch23{font-size:11.5px;line-height:1.2}' +
    '.g22 .ca23{cursor:pointer}.g22 .ca23:hover{stroke:var(--ink);stroke-width:2}' +
    '.no23{margin:10px 0 0;font:500 13px/1.45 var(--sans);color:var(--dim)}.no23 b{color:var(--ink)}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* La ventana inicial espera a que haya datos, por lenta que sea la conexión. */
var ABRIO23 = false;
DESPUES.push(function () {
  if (ABRIO23 || !S.cargado) return; ABRIO23 = true;
  if (!ADMIN && !PREF) setTimeout(function () { if (!$('#perfil')) abrirPerfil(true); }, 700);
});

/* Los focos sin noticias no ocupan espacio cuando hay un filtro puesto. */
focosHTML21 = (function (prev) {
  return function (hs) {
    var d = document.createElement('div'); d.innerHTML = prev.call(this, hs);
    if (hs.length) $$('.b21 button', d).forEach(function (b) { var n = b.querySelector('b'); if (n && n.textContent.trim() === '0' && !b.classList.contains('on')) b.remove(); });
    return d.innerHTML;
  };
})(focosHTML21);

/* ---------------- qué medios coinciden ---------------- */
function parejas23(hs) {
  var tot = {}, par = {}; hs.forEach(function (h) {
    if (h.medios < 2) return; var v = {}; h.rs.forEach(function (r) { v[r.src] = 1; }); var l = Object.keys(v).sort();
    l.forEach(function (a, i) { tot[a] = (tot[a] || 0) + 1; for (var j = i + 1; j < l.length; j++) { var k = a + '|' + l[j]; par[k] = (par[k] || 0) + 1; } });
  });
  return { m: top(tot, window.innerWidth < 761 ? 6 : 9).map(function (x) { return x[0]; }), p: par, t: tot };
}
function corto23(s) { return s.replace(/ \([^)]*\)$/, '').replace('Hoy Diario del', 'Hoy'); }
function coinciden23(hs) {
  var d = parejas23(hs), m = d.m, val = function (a, b) { return d.p[a < b ? a + '|' + b : b + '|' + a] || 0; }, mx = 0; if (m.length < 3) return vacio22();
  m.forEach(function (a, i) { m.forEach(function (b, j) { if (j < i) mx = Math.max(mx, val(a, b)); }); }); if (!mx) return vacio22();
  var fi = m.slice(1), co = m.slice(0, -1);
  return caja22('coinciden', fi.length * 36 + 34, function (W, h) {
    var L = Math.min(W * .36, Math.max.apply(null, fi.map(function (a) { return ancho22(corto23(a)); })) + 10), dx = (W - L) / co.length, dy = Math.min(46, (h - 34) / fi.length);
    return svg22(W, h, 'Noticias que comparten los medios', fi.map(function (a, i) {
      return tx22(0, (i + .5) * dy, corto23(a), 'start', 'style="fill:var(--ink);font-weight:600"') + co.map(function (b, j) {
        if (j > i) return ''; var v = val(a, b), z = v ? .12 + .88 * Math.pow(v / mx, .7) : 0, x = L + j * dx, y = i * dy;
        return '<rect' + (v ? ' class="ca23" tabindex="0" role="button" data-p23="' + esc(a < b ? a + '|' + b : b + '|' + a) + '"' : '') + ' x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (dx - 2).toFixed(1) + '" height="' + (dy - 2).toFixed(1) + '" rx="2"' + (S.f.par[0] === a + '|' + b || S.f.par[0] === b + '|' + a ? ' stroke="var(--ink)" stroke-width="2"' : '') + ' fill="' + (v ? '#4A81B6' : 'var(--line2)') + '" fill-opacity="' + (v ? z.toFixed(2) : .5) + '"' + et21(a + ' y ' + b, v === 1 ? '1 noticia en común' : fN(v) + ' noticias en común') + '/>' +
          (v ? '<text pointer-events="none" x="' + (x + dx / 2 - 1).toFixed(1) + '" y="' + (y + dy / 2 - .5).toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="12" font-weight="600" fill="' + (claro22() && z < .6 ? '#1D2B3A' : '#fff') + '">' + fN(v) + '</text>' : '');
      }).join('');
    }).join('') + co.map(function (b, j) {
      // El nombre va al pie de su columna, partido en dos renglones si no cabe.
      var n = corto23(b), p = ancho22(n) < dx ? [n] : n.split(' ').reduce(function (o, w) { var u = o.length - 1; if (u >= 0 && ancho22(o[u] + ' ' + w) < dx) o[u] += ' ' + w; else o.push(w); return o; }, []).slice(0, 2);
      return p.map(function (t, q) { while (t.length > 3 && ancho22(t) > dx + 2) t = t.replace(/….?$|.$/, '').replace(/.$/, '') + '…'; return tx22(L + j * dx + dx / 2, fi.length * dy + 9 + q * 14, t, 'middle'); }).join('');
    }).join(''));
  });
}
/* La pareja filtra las mismas historias que contó el cuadro, sin volver a agruparlas. */
DIM22.push('par'); S.f.par = [];
sin22 = (function (prev) {
  return function (atras, menos, focos) {
    var l = prev(atras, menos, focos), p = S.f.par[0]; if (!p || menos === 'par') return l; p = p.split('|');
    return l.filter(function (h) { return p.every(function (m) { return h.rs.some(function (r) { return r.src === m; }); }); });
  };
})(sin22);
resumenFiltros = (function (prev) {
  return function () {
    prev(); var r = $('#fres'), p = S.f.par[0]; if (!r || !p) return; if (!r.querySelector('button')) r.innerHTML = '';
    r.insertAdjacentHTML('beforeend', '<button type="button" data-z23="1" title="Quitar este filtro">' + esc(p.replace('|', ' y ')) + ' <span aria-hidden="true">×</span></button>');
  };
})(resumenFiltros);
document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest) return;
  if (t.closest('[data-z23]')) { e.preventDefault(); e.stopPropagation(); S.f.par = []; S.n19N = {}; pintar(); return; }
  if (!(b = t.closest('[data-p23]'))) return; e.preventDefault(); e.stopPropagation();
  var v = b.getAttribute('data-p23'); S.f.par = S.f.par[0] === v ? [] : [v]; S.n19N = {}; pintar();
}, true);

/* ---------------- cuánto tarda una noticia en llegar a otros medios ---------------- */
function velocidad23(hs) {
  var seg = [], ter = []; hs.forEach(function (h) {
    if (h.medios < 2) return; var v = {}, t = []; h.rs.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (r) { if (!v[r.src]) { v[r.src] = 1; t.push(r.ts); } });
    if (t.length > 1) seg.push((t[1] - t[0]) / H); if (t.length > 2) ter.push((t[2] - t[0]) / H);
  });
  if (seg.length < 8) return null;
  var LIM = 12, n = 49, curva = function (l) { var o = []; for (var i = 0; i < n; i++) { var x = i * LIM / (n - 1); o.push(l.filter(function (v) { return v <= x; }).length / l.length * 100); } return o; }, med = function (l) { l = l.slice().sort(function (a, b) { return a - b; }); return l[Math.floor((l.length - 1) / 2)]; };
  var A = curva(seg), B = ter.length >= 8 ? curva(ter) : null, m = med(seg), tx = m < 1 ? pl20(Math.max(1, Math.round(m * 60)), 'minuto', 'minutos') : (function (q) { return pl20(q, 'hora', 'horas'); })(Math.round(m));
  return caja22('velocidad', 250, function (W, h) {
    var L = 46, Bt = 26, T0 = 10, X = function (x) { return L + (W - L - 12) * x / LIM; }, Y = function (v) { return T0 + (h - T0 - Bt) * (1 - v / 100); }, g = '', q;
    for (q = 0; q <= 100; q += 25) g += '<line x1="' + L + '" x2="' + W + '" y1="' + Y(q) + '" y2="' + Y(q) + '" stroke="var(--line2)"/>' + tx22(L - 8, Y(q), q + ' %', 'end');
    for (q = 0; q <= LIM; q += 2) g += tx22(X(q), h - 9, q + ' h', 'middle');
    var ln = function (l, c) { return '<path d="' + l.map(function (v, i) { return (i ? 'L' : 'M') + X(i * LIM / (n - 1)).toFixed(1) + ' ' + Y(v).toFixed(1); }).join('') + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linejoin="round"/>'; };
    g += ln(A, 'var(--dat)') + (B ? ln(B, '#D98472') : '');
    for (q = 0; q < LIM; q++) { var i = (q + 1) * 4; g += '<rect class="h22" x="' + X(q).toFixed(1) + '" y="' + T0 + '" width="' + (X(1) - X(0)).toFixed(1) + '" height="' + (h - T0 - Bt) + '"' + et21('En ' + pl20(q + 1, 'hora', 'horas') + ' o menos', fN(Math.round(A[i])) + ' % ya estaba en 2 medios' + (B ? ' y ' + fN(Math.round(B[i])) + ' % en 3' : '')) + '/>'; }
    return svg22(W, h, 'Tiempo hasta el segundo y el tercer medio', g);
  }) + '<div class="le21"><span><i style="background:var(--dat)"></i>Llegan al segundo medio</span>' + (B ? '<span><i style="background:#D98472"></i>Llegan al tercero</span>' : '') + '</div><p class="no23">La mitad de las noticias compartidas llega a otro medio en <b>' + tx + '</b> o menos.</p>';
}

/* ---------------- casos de seguridad que contaron varios medios ---------------- */
function casos23() {
  var hoy = dia18(now()), d0 = sumaDias18(hoy, -13), def = SEG18.map(function (d) { return [d.n, d.n === 'Asesinatos' ? ['homicidio', 'feminicidio'] : d.tipos]; });
  var l = (S.H.hechos || []).filter(function (h) { return h.medios >= 3 && h.fecha >= d0 && h.fecha <= hoy && h.estado !== 'anunciado' && h.estado !== 'retirado' && (!S.f.dep || h.iso === S.f.dep); }), F = [];
  def.forEach(function (d) { var c = l.filter(function (h) { return d[1].indexOf(h.tipo) >= 0; }); if (c.length) F.push([d[0], c]); }); if (!F.length) return '';
  var mx = Math.max.apply(null, l.map(function (h) { return h.medios; }));
  return '<section class="pz21 an21"><h3>Casos que contaron 3 medios o más</h3><p class="sb21">Casos de los últimos 14 días: el círculo crece con el número de medios y al tocarlo se abre la noticia.</p>' + caja22('casos', F.length * 56 + 28, function (W, h) {
    var L = W < 520 ? 88 : 150, dx = (W - L) / 14, dy = (h - 28) / F.length, g = '', i;
    for (i = 0; i < F.length; i++) g += '<line x1="' + L + '" x2="' + W + '" y1="' + ((i + .5) * dy) + '" y2="' + ((i + .5) * dy) + '" stroke="var(--line2)"/>' + tx22(0, (i + .5) * dy, W < 520 ? F[i][0].split(' ')[0] : F[i][0], 'start', 'style="fill:var(--ink);font-weight:600"');
    for (i = 0; i < 14; i += dx < 50 ? 4 : 2) g += tx22(L + (i + .5) * dx, h - 9, fechaCorta18(sumaDias18(d0, i)), 'middle');
    F.forEach(function (f, j) {
      var pd = {}; f[1].forEach(function (c) { (pd[c.fecha] = pd[c.fecha] || []).push(c); });
      Object.keys(pd).forEach(function (d) {
        var x = L + (Math.round((Date.parse(d) - Date.parse(d0)) / 864e5) + .5) * dx, cs = pd[d].sort(function (a, b) { return b.medios - a.medios; }), k = Math.min(cs.length, 6);
        cs.forEach(function (c, i) {
          var r = Math.min(dy * .44, 4 + (dy * .4) * Math.sqrt(c.medios / mx)), s = (i - (cs.length - 1) / 2) * Math.min(11, dx * .8 / k), u = c.ev && c.ev[0] && c.ev[0][1];
          g += '<circle class="ca23" tabindex="0" role="link" data-u23="' + esc(u || '') + '" cx="' + (x + s).toFixed(1) + '" cy="' + ((j + .5) * dy).toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#C9654F" fill-opacity=".6" stroke="var(--panel)" stroke-width="1.5"' + et21(c.desc, pl20(c.medios, 'medio', 'medios') + ', ' + fechaCorta18(c.fecha)) + '/>';
        });
      });
    });
    return svg22(W, h, 'Casos de seguridad por día', g);
  }) + '</section>';
}
document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('[data-u23]'); if (!b) return; e.stopPropagation(); var u = b.getAttribute('data-u23'); if (/^https?:\/\//i.test(u)) window.open(u, '_blank', 'noopener'); }, true);

VISTAS.hoy = (function (prev) {
  return function (X) {
    var html = prev.call(this, X), hs = unicas20(), i = html.indexOf('<div class="f321">'), cola = ''; if (html.indexOf('class="fi22"') < 0) return html;
    if (i >= 0) { cola = html.slice(i); html = html.slice(0, i); }
    var c = function (cl, t, s, h) { return '<section class="pz21 ' + cl + '"><h3>' + t + '</h3><p class="sb21">' + s + '</p>' + h + '</section>'; }, ve = velocidad23(hs);
    html += '<div class="fi22">' + c(ve ? 'w7' : 'w12', 'Qué medios cuentan lo mismo', 'Cuántas noticias tienen en común; al tocar un cuadro se abren.', coinciden23(sin22(false, 'par'))) + (ve ? c('w5', 'Cuánto tarda en llegar a otros medios', 'Horas desde la primera publicación.', ve) : '') + '</div>';
    if (cola && cola.indexOf('Hechos de seguridad') >= 0 && S.H && S.H.listo) { var ca = casos23(); if (ca) cola = cola.replace('<div class="f321">', '<div class="f321">' + ca); }
    return html + cola.replace('Casos que reportó la prensa por día, últimos 14 días. Cada caso se cuenta una vez.', 'Casos que reportó la prensa por día, últimos 14 días. Cada caso cuenta una vez y solo si se sabe dónde pasó.');
  };
})(VISTAS.hoy);
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;
