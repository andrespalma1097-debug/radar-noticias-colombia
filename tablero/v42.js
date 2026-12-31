/* ================= v1.2 · Cómo lo cuenta cada medio =================
   «24 medios» se puede tocar en cualquier vista: abre un panel con todos los medios que cuentan esa noticia, a qué hora
   salió cada uno y con qué titular. Solo muestra lo publicado; no califica a ningún medio. */
var P42 = { h: null, antes: null };
var RX42 = /(\d[\d.]*) medios(?: más)?|otro medio/;
function clave42(t) { return normT(t).replace(/[^a-z0-9ñ]+/g, ' ').trim(); }
/* La noticia a la que pertenece un titular. n es el número que se ve en pantalla: el panel debe decir lo mismo. */
function busca42(t, n) {
  var k = clave42(t), mejor = null, fuentes = [function () { return todas22(false); }, function () { return historias(S.rows); }];
  for (var i = 0; i < fuentes.length; i++) {
    var l = fuentes[i]().filter(function (h) { return h.rs.some(function (r) { var x = clave42(r.t); return x === k || (k.length > 40 && x.indexOf(k) === 0); }); });
    var igual = l.filter(function (h) { return h.medios === n; })[0]; if (igual) return igual;
    l.forEach(function (h) { if (!mejor || h.medios > mejor.medios) mejor = h; });
  }
  return mejor;
}
function porMedio42(h) {
  var m = {}, o = [];
  h.rs.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (r) { if (!m[r.src]) o.push(m[r.src] = { src: r.src, l: [] }); if (!m[r.src].l.some(function (x) { return x.t === r.t; })) m[r.src].l.push(r); });
  return o;
}
function hora42(ts) { var d = bog35(ts), hoy = bog35(now()); return d === hoy ? hhmm(ts) : (d === bog35(now() - 24 * H) ? 'ayer ' : 'hace 2 días, ') + hhmm(ts); }
function lapso42(ms) { var m = Math.round(ms / 6e4); if (m < 1) return 'al mismo tiempo'; if (m < 60) return m + ' min'; var h = Math.floor(m / 60); m = m % 60; return h + ' h' + (m && h < 10 ? ' ' + m + ' min' : ''); }
/* Palabras que usa al menos la mitad de los medios, escritas como salen en los titulares. */
function comunes42(ms) {
  var c = {}, v = {};
  ms.forEach(function (m) { var ya = {}; (m.l[0].t.match(/[0-9A-Za-zÁÉÍÓÚÑÜáéíóúñü]{4,}/g) || []).forEach(function (w) { var k = normT(w); if (VACIAS[k] || ya[k]) return; ya[k] = 1; c[k] = (c[k] || 0) + 1; (v[k] = v[k] || {})[w] = (v[k][w] || 0) + 1; }); });
  return Object.keys(c).filter(function (k) { return c[k] >= 2 && c[k] >= ms.length * 0.5; }).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 6)
    .map(function (k) { return { w: Object.keys(v[k]).sort(function (a, b) { return v[k][b] - v[k][a]; })[0], n: c[k] }; });
}
function panel42(h) {
  var ms = porMedio42(h), t0 = ms[0].l[0].ts, cinco = ms.length >= 5 ? ms[4].l[0].ts - t0 : 0, com = comunes42(ms), neg = 0, pos = 0, rep = ms.filter(function (m) { return m.l.length > 1; }).length;
  ms.forEach(function (m) { var s = m.l[0].sent; if (s < 0) neg++; else if (s > 0) pos++; });
  var k = function (a, b) { return '<div><b>' + a + '</b><span>' + b + '</span></div>'; }, neu = ms.length - neg - pos;
  return '<header><div><h2 id="t42">Cómo lo cuenta cada medio</h2><p>' + esc(h.r.t) + '</p></div><button type="button" class="x42" data-c42="1" aria-label="Cerrar">×</button></header>' +
    '<div class="cu42"><div class="k42">' + k(fN(ms.length) + ' medios', rep ? (rep === 1 ? 'uno publicó más de una vez' : fN(rep) + ' publicaron más de una vez') : 'una publicación cada uno') + k(esc(ms[0].src), 'publicó primero, ' + (/^\d/.test(hora42(t0)) ? 'a las ' : '') + hora42(t0)) +
    (ms.length >= 5 ? k(lapso42(cinco), cinco < 6e4 ? 'salieron los primeros 5 medios' : 'tardó en llegar a 5 medios') : k(lapso42(ms[ms.length - 1].l[0].ts - t0), 'entre el primero y el último')) + '</div>' +
    '<div class="to42"><h3>Tono de los titulares</h3><div class="ba42" role="img" aria-label="' + neg + ' desfavorables, ' + neu + ' neutros y ' + pos + ' favorables">' + [['ne', neg], ['nu', neu], ['po', pos]].map(function (x) { return x[1] ? '<i class="' + x[0] + '" style="flex:' + x[1] + '"></i>' : ''; }).join('') + '</div>' +
    '<p>' + [['ne', neg, 'desfavorable', 'desfavorables'], ['nu', neu, 'neutro', 'neutros'], ['po', pos, 'favorable', 'favorables']].filter(function (x) { return x[1]; }).map(function (x) { return '<span><i class="' + x[0] + '"></i>' + fN(x[1]) + ' ' + (x[1] === 1 ? x[2] : x[3]) + '</span>'; }).join('') + '</p></div>' +
    (com.length ? '<div class="co42"><h3>En qué coinciden</h3><p>' + com.map(function (x) { return '<span>' + esc(x.w) + ' <b>' + x.n + '</b></span>'; }).join('') + '</p></div>' : '') +
    '<div class="ti42"><h3>Titulares, del primero al último</h3><button type="button" data-p42="1">Copiar la lista</button></div>' +
    '<ol class="l42">' + ms.map(function (m, i) {
      var r = m.l[0], e = function (r) { var u = url20(r); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : '<span>' + esc(r.t) + '</span>'; };
      return '<li' + (r.img ? '' : ' class="sf42"') + '><div><small><b>' + esc(m.src) + '</b> ' + hora42(r.ts) + (i ? (r.ts - t0 < 6e4 ? ', al mismo tiempo' : ', ' + lapso42(r.ts - t0) + ' después') : ', el primero') + '</small>' + e(r) +
        (m.l.length > 1 ? '<ul>' + m.l.slice(1, 6).map(function (x) { return '<li>' + e(x) + ' <small>' + hora42(x.ts) + '</small></li>'; }).join('') + '</ul>' : '') + '</div>' +
        (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-quitar="1">' : '') + '</li>';
    }).join('') + '</ol><p class="nt42">El tono sale de las palabras del titular con reglas fijas, así que no dice si la noticia es cierta ni califica al medio.</p></div>';
}
function abre42(h, desde) {
  cierra42(true); P42.h = h; P42.antes = desde || document.activeElement;
  var f = document.createElement('div'); f.className = 'fo42'; f.id = 'p42';
  f.innerHTML = '<div class="pa42" role="dialog" aria-modal="true" aria-labelledby="t42">' + panel42(h) + '</div>';
  document.body.appendChild(f); document.documentElement.classList.add('ab42'); f.querySelector('.x42').focus();
}
function cierra42(sin) {
  var f = document.getElementById('p42'); if (!f) return;
  f.remove(); document.documentElement.classList.remove('ab42'); P42.h = null;
  if (!sin && P42.antes && P42.antes.isConnected) P42.antes.focus();
}
/* Convierte «24 medios» en botón donde aparezca junto a un titular. */
function marca42() {
  [].forEach.call(document.querySelectorAll('#vista .md20,#vista li small,#vista li>span,#vista .me24,#vista .me,#vista .pr small'), function (c) {
    if (c.querySelector('.mb42') || c.closest('.to51') || c.closest('a,button,details') && !c.closest('.pr')) return;
    var w = document.createTreeWalker(c, 4), n, m;
    while ((n = w.nextNode())) if ((m = RX42.exec(n.data))) break;
    if (!m || c.closest('.pr')) return;
    var li = c.closest('li'), a = li && li.querySelector('a,.ti20,b,span'); if (!a) return;
    var num = m[1] ? +m[1].replace(/\./g, '') + (/más$/.test(m[0]) ? 1 : 0) : 2; if (num < 2) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mb42'; b.textContent = m[0]; b.setAttribute('data-n42', num); b.title = 'Ver qué medios son y cómo titularon'; b.setAttribute('aria-haspopup', 'dialog');
    var r = n.splitText(m.index); r.data = r.data.slice(m[0].length); r.parentNode.insertBefore(b, r);
  });
}
DESPUES.push(marca42);
document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest) return;
  if ((b = t.closest('.mb42'))) {
    e.preventDefault(); e.stopPropagation();
    var li = b.closest('li'), a = li && [].filter.call(li.querySelectorAll('a,.ti20,b,span'), function (x) { return !x.closest('small,.me20,.me24,.me') && x.textContent.trim().length > 14; })[0];
    var h = a && busca42(a.textContent, +b.getAttribute('data-n42')); if (h) abre42(h, b); return;
  }
  if (t.closest('[data-c42]') || t.id === 'p42') { cierra42(); return; }
  if ((b = t.closest('[data-p42]')) && P42.h) {
    var tx = P42.h.r.t + '\n\n' + porMedio42(P42.h).map(function (m) { var u = url20(m.l[0]); return m.src + ', ' + hora42(m.l[0].ts) + '\n' + m.l[0].t + (u && !/news\.google\./.test(u) ? '\n' + u : ''); }).join('\n\n') + '\n\nRadar Noticias Colombia';
    var ok = function () { b.textContent = 'Lista copiada'; setTimeout(function () { if (b.isConnected) b.textContent = 'Copiar la lista'; }, 2200); }, no = function () { b.textContent = 'No se pudo copiar'; };
    try { navigator.clipboard.writeText(tx).then(ok, no); } catch (x) { no(); }
  }
}, true);
document.addEventListener('keydown', function (e) {
  var f = document.getElementById('p42'); if (!f) return;
  if (e.key === 'Escape') { e.stopPropagation(); cierra42(); return; }
  if (e.key !== 'Tab') return;
  var l = f.querySelectorAll('button,a[href]'), a = l[0], z = l[l.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
}, true);
(function () {
  var css = '.mb42{font:inherit;font-weight:650;color:var(--acc);background:none;border:0;padding:0;margin:0;cursor:pointer;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;border-radius:4px}.mb42:hover{text-decoration-thickness:2px}.mb42:focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '.cm42{display:inline-block;margin-top:7px;font:600 13.5px var(--sans);text-decoration:none}.cm42:hover{text-decoration:underline}' +
    '.ab42{overflow:hidden}.fo42{position:fixed;inset:0;z-index:400;background:rgba(20,34,50,.38);display:flex;justify-content:flex-end;animation:fo42 .18s ease-out}' +
    '.pa42{width:min(620px,100%);height:100%;background:var(--panel);color:var(--ink);display:flex;flex-direction:column;box-shadow:-18px 0 50px rgba(20,34,50,.18);border-radius:0;overflow:hidden;animation:pa42 .24s cubic-bezier(.2,.8,.2,1)}' +
    '.pa42 header{display:flex;gap:16px;align-items:flex-start;padding:24px 26px 16px;border-bottom:1px solid var(--line)}.pa42 header>div{flex:1;min-width:0}.pa42 h2{font:650 21px/1.2 var(--disp);margin:0}.pa42 header p{margin:7px 0 0;font:400 14.5px/1.45 var(--sans);color:var(--dim)}' +
    '.x42{width:40px;height:40px;flex:none;border:0;border-radius:12px;background:var(--panel2);color:var(--ink);font-size:21px;line-height:1;cursor:pointer}' +
    '.cu42{overflow:auto;padding:18px 26px 28px;overscroll-behavior:contain}.pa42 h3{font:650 14.5px/1.3 var(--sans);margin:0}' +
    '.k42{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:20px}.k42>div{background:var(--panel2);border-radius:14px;padding:13px 14px}.k42 b{display:block;font:650 18px/1.2 var(--disp);overflow-wrap:anywhere}.k42 span{display:block;margin-top:4px;font:400 12.5px/1.35 var(--sans);color:var(--dim)}' +
    '.to42,.co42{margin-bottom:20px}.ba42{display:flex;gap:2px;height:10px;margin:10px 0 8px;border-radius:6px;overflow:hidden}.pa42 i.ne{background:var(--ale)}.pa42 i.nu{background:#B9C7D6}.pa42 i.po{background:#5FA79B}.to42 p{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;font:400 13px var(--sans);color:var(--dim)}.to42 p span{display:flex;align-items:center;gap:7px}.to42 p i{width:10px;height:10px;border-radius:3px}' +
    '.co42 p{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 0}.co42 p span{background:var(--panel2);border-radius:9px;padding:6px 11px;font:500 13px var(--sans)}.co42 p b{color:var(--dim);font-weight:500;margin-left:3px}' +
    '.ti42{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:4px}.ti42 button{border:0;background:none;color:var(--acc);font:600 13px var(--sans);cursor:pointer;padding:8px 0}' +
    '.l42,.l42 ul{list-style:none;margin:0;padding:0}.l42>li{display:grid;grid-template-columns:minmax(0,1fr) 84px;gap:16px;align-items:start;padding:14px 0;border-top:1px solid var(--line)}.l42>li.sf42,.l42>li:not(:has(>img)){grid-template-columns:minmax(0,1fr)}.l42 small{display:block;font:400 12.5px/1.4 var(--sans);color:var(--dim);margin-bottom:4px}.l42 small b{color:var(--ink);font-weight:650;margin-right:3px}.l42 a,.l42 div>span{font:500 15px/1.4 var(--sans);color:var(--ink);text-decoration:none}.l42 a:hover{text-decoration:underline;text-underline-offset:3px}.l42 img{width:84px;height:60px;object-fit:cover;border-radius:9px}' +
    '.l42 ul{margin-top:8px;padding-left:12px;border-left:2px solid var(--line)}.l42 ul li{padding:3px 0}.l42 ul a{font-size:13.5px;color:var(--dim)}.l42 ul small{display:inline;margin:0}.nt42{margin:16px 0 0;font:400 12.5px/1.5 var(--sans);color:var(--dim)}' +
    '@keyframes fo42{from{opacity:0}}@keyframes pa42{from{transform:translateX(40px);opacity:0}}@keyframes pb42{from{transform:translateY(60px);opacity:0}}' +
    '@media (max-width:760px){.fo42{align-items:flex-end}.pa42{height:92dvh;border-radius:22px 22px 0 0;animation-name:pb42}.pa42 header{padding:20px 18px 14px}.cu42{padding:16px 18px 30px}.k42{gap:8px}.k42>div{padding:11px 12px}.k42 b{font-size:16px}.mb42{padding:6px 0;margin:-6px 0}}' +
    '@media (prefers-reduced-motion:reduce){.fo42,.pa42{animation:none}}@media print{.fo42{display:none}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();
