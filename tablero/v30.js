/* ================= v0.59 · Más claro para cualquier persona ================= */
/* 1. Gráficos abre con lo principal: las noticias que más medios contaron y una frase que lo resume.
   2. Los dos gráficos pensados para analistas pasan al final, bajo «Para ir más a fondo».
   3. Una sola forma de nombrar: tema (los 8 grandes), subtema y asunto. Antes se mezclaban «tema» y «foco».
   4. El filtro de tono sale del panel: podía leerse como una opinión del radar.
   5. El botón «Salir» ya no aparece un instante mientras carga: el radar es de acceso libre. */
(function () {
  var css =
    '.grp:has(#sto){display:none!important}' +
    '.lp30{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin:0 0 14px}' +
    '.lp30 h3{margin:0 0 4px;font:700 16px var(--sans);color:var(--ink)}' +
    '.lp30>p{margin:0 0 12px;font-size:13.5px;line-height:1.55;color:var(--dim)}.lp30>p b{color:var(--ink)}' +
    '.lp30 ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}' +
    '.lp30 li{display:grid;grid-template-columns:30px 1fr;gap:0 10px;align-items:start;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:12px 14px}' +
    '.lp30 li>i{grid-row:span 2;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(var(--accrgb),.15);color:var(--acc);font:700 14px var(--sans);font-style:normal}' +
    '.lp30 li>a,.lp30 li>span{font:600 14px/1.45 var(--sans);color:var(--ink);text-decoration:none}.lp30 li>a:hover{color:var(--acc);text-decoration:underline}' +
    '.lp30 li>small{display:block;margin-top:6px;font-size:12.5px;line-height:1.45;color:var(--dim)}' +
    '.lp30 li>small em{font-style:normal;display:inline-flex;align-items:center;gap:5px}.lp30 li>small em s{display:inline-block;width:8px;height:8px;border-radius:2px;text-decoration:none}' +
    '.af30{margin:6px 0 10px}.af30 h3{margin:0;font:700 16px var(--sans);color:var(--ink)}.af30 p{margin:3px 0 0;font-size:13px;color:var(--dim)}' +
    '@media (max-width:980px){.lp30 ol{grid-template-columns:1fr}}' +
    '@media (max-width:520px){.lp30{padding:14px}.lp30 li{padding:11px 12px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  S.f.tono = 'Todos';
  try { var bs = document.getElementById('bsalir'); if (bs && typeof PUBLICO !== 'undefined' && !PUBLICO) bs.style.display = ''; } catch (e) { /* sin botón */ }
})();

/* ---------------- 1. Lo principal, arriba de los gráficos ---------------- */
function principal30(hs) {
  if (!hs.length) return '';
  var tres = hs.slice().sort(porMedios20).slice(0, 3);
  var cg = top(cnt(hs, function (h) { return GRUPO_DE[h.r.cat] || ''; }), 9).filter(function (x) { return x[0]; });
  var varios = hs.filter(function (h) { return h.medios >= 3; }).length;
  var frase = cap(periodo21()) + ': <b>' + pl20(hs.length, 'noticia distinta', 'noticias distintas') + '</b>' +
    (cg.length ? '. El tema con más noticias es <b>' + esc(cg[0][0]) + '</b> (' + fN(cg[0][1]) + ')' : '') +
    (varios ? ' y <b>' + fN(varios) + '</b> ' + (varios === 1 ? 'aparece' : 'aparecen') + ' en 3 medios o más' : '') + '.';
  return '<section class="lp30"><h3>Lo más contado</h3><p>' + frase + ' Estas son las noticias que más medios publicaron.</p><ol>' +
    tres.map(function (h, j) {
      var r = h.r, u = url20(r), g = GRUPO_DE[r.cat] || '', lu = lugarDe20(r);
      return '<li><i>' + (j + 1) + '</i>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : '<span>' + esc(r.t) + '</span>') +
        '<small>' + (h.medios === 1 ? 'En 1 medio' : 'En ' + fN(h.medios) + ' medios') +
        (g ? ' · <em><s style="background:' + (COLG[g] || 'var(--dim)') + '"></s>' + esc(g) + '</em>' : '') + (lu ? ' · ' + esc(lu) : '') + ' · <span style="white-space:nowrap">' + haceTxt(h.t0) + '</span></small></li>';
    }).join('') + '</ol></section>';
}

VISTAS.hoy = (function (prev) {
  return function (X) {
    var html = prev.call(this, X), i = html.indexOf('<div class="kp21">');
    if (i >= 0) html = html.slice(0, i) + principal30(unicas20()) + html.slice(i);
    // Con un tema elegido, el mapa de calor y las burbujas muestran subtemas.
    try { if (filas22().t === 'tema') html = html.replace('A qué hora se publica cada tema', 'A qué hora se publica cada subtema').replace('Cada círculo es un tema;', 'Cada círculo es un subtema;'); } catch (e) { /* sin filas */ }
    return html;
  };
})(VISTAS.hoy);
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;

/* ---------------- 2. Los gráficos de analista, al final ----------------
   Corre antes de que se dibujen los gráficos, para que cada uno tome el ancho de su nuevo lugar. */
DESPUES.unshift(function () {
  if (S.vista !== 'hoy' && S.vista !== 'panorama') return;
  var v = document.getElementById('vista'); if (!v) return;
  var caja = function (t) { var h = [].filter.call(v.querySelectorAll('section.pz21>h3'), function (x) { return x.textContent.trim() === t; })[0]; return h ? h.parentNode : null; };
  var bur = caja('Cantidad frente a gravedad'), coi = caja('Qué medios cuentan lo mismo'), vel = caja('Cuánto tarda en llegar a otros medios'),
    med = caja('Medios con más noticias'), mun = caja('Municipios con más noticias');
  if (!bur || !coi || !med || !mun) return;
  var ancho = function (el, w) { el.className = el.className.replace(/\bw\d+\b/g, '').trim() + (w ? ' w' + w : ''); };
  // Fila de medios: medios, municipios y la velocidad, que es fácil de leer.
  if (vel) { ancho(med, 4); ancho(mun, 3); ancho(vel, 5); mun.parentNode.insertBefore(vel, mun.nextSibling); } else { ancho(med, 6); ancho(mun, 6); }
  ancho(coi, 7); ancho(bur, 5); coi.parentNode.appendChild(bur);
  var fin = coi.parentNode;
  if (!fin.previousElementSibling || !fin.previousElementSibling.classList.contains('af30')) {
    var t = document.createElement('div'); t.className = 'af30';
    t.innerHTML = '<h3>Para ir más a fondo</h3><p>Cómo se relacionan los medios entre sí y qué temas concentran las noticias graves.</p>';
    fin.parentNode.insertBefore(t, fin);
  }
});

/* ---------------- 3. Una sola forma de nombrar ----------------
   Las vistas anteriores llamaban «foco» a los 8 temas grandes. Se traduce el texto visible al vocabulario
   único: tema, subtema y asunto. Nunca toca titulares de noticias ni datos de SECOP (enlaces y tablas). */
var VOC30 = [
  [/Cada foco con sus temas\./g, 'Cada tema con sus subtemas.'],
  [/Cada tema de cada foco/g, 'Cada subtema de cada tema'],
  [/Focos y temas/g, 'Temas y subtemas'],
  [/Toca un foco para ver sus temas/g, 'Toca un tema para ver sus subtemas'],
  [/la cantidad de noticias por tema\b/g, 'la cantidad de noticias por subtema'],
  [/\bfocos\b/g, 'temas'], [/\bFocos\b/g, 'Temas'], [/\bfoco\b/g, 'tema'], [/\bFoco\b/g, 'Tema']
];
function voc30(t) { if (!t || !/oco/.test(t)) return t; VOC30.forEach(function (p) { t = t.replace(p[0], p[1]); }); return t; }
var FUERA30 = 'a,td,textarea,script,style,.lp30';
function vocNodo30(raiz) {
  if (!raiz || raiz.nodeType !== 1 && raiz.nodeType !== 3) return;
  if (raiz.nodeType === 3) { var p = raiz.parentElement; if (p && !p.closest(FUERA30)) { var n = voc30(raiz.nodeValue); if (n !== raiz.nodeValue) raiz.nodeValue = n; } return; }
  if (raiz.closest(FUERA30)) return;
  var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), x;
  while ((x = w.nextNode())) { if (!/oco/.test(x.nodeValue)) continue; var pe = x.parentElement; if (pe && pe.closest(FUERA30)) continue; var nv = voc30(x.nodeValue); if (nv !== x.nodeValue) x.nodeValue = nv; }
  var els = raiz.querySelectorAll ? [raiz].concat([].slice.call(raiz.querySelectorAll('[aria-label],[title],[placeholder]'))) : [];
  els.forEach(function (el) { if (!el.getAttribute || el.closest(FUERA30)) return; ['aria-label', 'title', 'placeholder'].forEach(function (k) { var v = el.getAttribute(k); if (v && /oco/.test(v)) el.setAttribute(k, voc30(v)); }); });
}
(function () {
  try {
    vocNodo30(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, vocNodo30); }); })
      .observe(document.body, { childList: true, subtree: true });
  } catch (e) { /* navegador sin MutationObserver: queda el texto anterior */ }
})();

/* ---------------- 6. Noticias: elegir el orden ----------------
   Antes solo se ordenaba por cantidad de medios. Ahora también por lo más reciente, que es lo que busca
   quien entra a ver «qué acaba de pasar». El enlace para ver todas las notas gana contraste en modo claro. */
S.o30 = S.o30 || 'medios';
(function () {
  var st = document.createElement('style');
  st.textContent = '.or30{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;font-size:13px;color:var(--dim)}' +
    '.or30 div{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel)}' +
    '.or30 button{border:0;background:none;color:var(--dim);font:600 12.5px var(--sans);padding:8px 12px;cursor:pointer}' +
    '.or30 button+button{border-left:1px solid var(--line)}.or30 button.on{background:rgba(var(--accrgb),.15);color:var(--ink)}' +
    'body.light .cr20 summary,body.light .cr20 details summary{color:#0e7490}';
  document.head.appendChild(st);
})();
VISTAS.noticias = (function (prev) {
  return function (X) {
    var orden = porMedios20, html;
    if (S.o30 === 'recientes') porMedios20 = function (a, b) { return b.t0 - a.t0 || b.medios - a.medios; };
    try { html = prev.call(this, X); } finally { porMedios20 = orden; }
    var bot = function (k, t) { return '<button type="button" data-o30="' + k + '" class="' + (S.o30 === k ? 'on' : '') + '" aria-pressed="' + (S.o30 === k) + '">' + t + '</button>'; };
    return html.replace(' · primero las que más medios cuentan</p></div>', '</p></div><div class="or30"><span>Ordenar:</span><div role="group" aria-label="Orden de las noticias">' + bot('medios', 'Más medios primero') + bot('recientes', 'Más recientes primero') + '</div></div>');
  };
})(VISTAS.noticias);
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('[data-o30]'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); S.o30 = b.getAttribute('data-o30'); S.n19N = {}; pintar();
}, true);
