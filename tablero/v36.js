/* ================= v0.70 · El radar responde: eliges un tema y te lo resume =================
   Arriba de los gráficos de noticias va una tarjeta que
   contesta en una frase qué pasa con lo elegido, con cuatro cifras, el ritmo y la noticia principal.
   No cambia ningún dato: usa las mismas noticias únicas y los mismos filtros del tablero. */
(function () {
  var css =
    ':root{--disp:"Bricolage Grotesque",Inter,sans-serif}' +
    '.tit,.tt,.cab19 h2,.pz21>h3,.lp30 h3,.af30 h3{font-family:var(--disp)}' +
    '.kpi .v,.foco .big{font-family:var(--disp);letter-spacing:-.03em}' +
    '.hr36{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:26px;border-radius:24px;padding:26px 28px;margin:0 0 14px;border:1px solid color-mix(in srgb,var(--c) 45%,transparent);' +
    'background:radial-gradient(700px 320px at 0% 0%,color-mix(in srgb,var(--c) 26%,transparent),transparent 70%),var(--panel)}' +
    '.hr36 .ey{font:600 14px var(--sans);color:var(--mute)}' +
    '.hr36 h2{font:700 clamp(27px,2.35vw,42px)/1.08 var(--disp);letter-spacing:-.03em;color:var(--ink);margin:10px 0 12px}.hr36 h2 em{font-style:normal;color:var(--c)}' +
    '.hr36 .vb36{white-space:nowrap}' +
    '.hr36 p{font:400 15.5px/1.65 var(--sans);color:var(--mute);margin:0 0 12px}.hr36 p b{color:var(--ink);font-weight:600}' +
    '.hr36 .pr{display:block;border-left:3px solid var(--c);padding:2px 0 2px 13px;margin:0 0 14px;color:var(--ink);text-decoration:none;font:600 15px/1.45 var(--sans)}' +
    '.hr36 .pr small{display:block;font:500 13px var(--sans);color:var(--dim);margin-bottom:3px}.hr36 a.pr:hover{color:var(--c)}' +
    '.hr36 .kk{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start}' +
    '.hr36 .kk>div{background:var(--panel2);border:1px solid var(--line);border-radius:16px;padding:14px 16px}' +
    '.hr36 .kk b{display:block;font:700 34px/1.05 var(--disp);letter-spacing:-.03em;color:var(--ink)}.hr36 .kk span{font:500 12px/1.35 var(--sans);color:var(--mute)}' +
    '.hr36 .kk .rt{grid-column:1/-1}.hr36 .rt div{display:flex;align-items:flex-end;gap:2px;height:54px;margin-top:8px}.hr36 .rt i{flex:1;background:var(--c);opacity:.45;border-radius:3px 3px 0 0;min-height:2px}.hr36 .rt i.mx{opacity:1}' +
    '.hr36 .rt small{display:flex;justify-content:space-between;font:500 11px var(--sans);color:var(--dim);margin-top:4px}' +
    '@media (max-width:980px){.hr36{grid-template-columns:1fr;padding:20px}}' +
    '@media (max-width:520px){.hr36 .kk b{font-size:27px}}' +
    'body.light .hr36 h2 em{color:color-mix(in srgb,var(--c) 62%,#000)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap'; document.head.appendChild(f);
})();

/* Comparación en palabras de todos los días: cuántas hubo en el lapso anterior, con la cifra a la vista y al lado el porcentaje. */
/* El periodo con el que se compara, dicho con sus fechas: «el día anterior» no era un día del calendario y confundía. */
function previo36() {
  var h = S.f.h, b = now() - h * H, a = b - h * H, d1 = largo35(bog35(a)), d2 = largo35(bog35(b)), m = d1.replace(/^\d+/, '') === d2.replace(/^\d+/, '');
  return 'las ' + h + ' horas anteriores, ' + (h < 24 ? 'entre las ' + hhmm(a) + ' y las ' + hhmm(b) : 'del ' + (m ? d1.split(' ')[0] : d1) + ' al ' + d2);
}
function antes36(n, ant) {
  if (!ant) return '';
  var dif = Math.round((n - ant) / ant * 100);
  return (dif ? 'Son un <b>' + fN(Math.abs(dif)) + '\u00a0% ' + (dif > 0 ? 'más' : 'menos') + '</b> que las <b>' : 'Son casi las mismas que las <b>') + fN(ant) + '</b> de ' + previo36();
}
/* Qué está elegido: todos los temas, un tema grande, un subtema o varios. */
function foco36() {
  var sel = S.f.cats, gs = Object.keys(GRUPOS);
  if (sel.length >= CATS.length) return { nombre: 'Colombia', g: '', color: 'var(--acc)' };
  if (sel.length === 1) return { nombre: sel[0], g: GRUPO_DE[sel[0]] || '', color: COLG[GRUPO_DE[sel[0]]] || 'var(--acc)' };
  var g = gs.filter(function (x) { return GRUPOS[x].length === sel.length && GRUPOS[x].every(function (c) { return sel.indexOf(c) >= 0; }); })[0];
  return g ? { nombre: g, g: g, color: COLG[g] || 'var(--acc)' } : { nombre: 'Tu selección', g: '', color: 'var(--acc)' };
}


function dist36(hs, campo) { var o = {}; hs.forEach(function (h) { (campo === 'src' ? h.rs : [h.r]).forEach(function (r) { if (r[campo]) o[r[campo]] = 1; }); }); return Object.keys(o).length; }
function resumen36(X) {
  var g = S.f.cats, todas;
  S.f.cats = CATS;
  try { todas = unicas20(); } finally { S.f.cats = g; }
  var foco = foco36(), hs = unicas20(), n = hs.length;
  if (!n) return '';
  var graves = hs.filter(function (h) { return h.r.crit >= 4; }).length;
  var varios = hs.filter(function (h) { return h.medios >= 3; }).length;
  // Comparación solo si de verdad está cargado el periodo anterior completo.
  var ant = !S.rango35 && S.hCarga >= 2 * S.f.h ? unicas20(true).length : 0;
  var dif = ant ? Math.round((n - ant) / ant * 100) : null;
  var deps = top(cnt(hs, function (h) { return DEPTO[h.r.iso] ? h.r.iso : ''; }), 2);
  var subs = top(cnt(hs, function (h) { return foco.g && GRUPOS[foco.g].length > 1 && g.length > 1 ? h.r.cat : (GRUPO_DE[h.r.cat] || ''); }), 2).filter(function (x) { return x[0]; });
  var pr = hs.slice().sort(porMedios20)[0];
  var lugar = S.f.dep ? nomDep(S.f.dep) : 'Todo el país';
  var verbo = '';
  var titular = esc(foco.nombre) + ': <em>' + fN(n) + '</em> ' + (n === 1 ? 'noticia' : 'noticias') + '.' + (verbo ? ' <span class="vb36">' + verbo.trim() + '</span>' : '');
  var frase = (ant ? antes36(n, ant) + '. ' : '') + (subs.length && !(subs.length === 1 && subs[0][0] === foco.nombre) ? 'De lo que más se habla es de <b>' + esc(subs[0][0]) + '</b>: ' + fN(subs[0][1]) + ' noticias. ' : '') +
    (deps.length && !S.f.dep ? 'Donde hay más noticias: <b>' + esc(nomDep(deps[0][0])) + '</b>' + (deps[1] ? ' y <b>' + esc(nomDep(deps[1][0])) + '</b>' : '') + '. ' : '') +
    (graves ? '<b>' + fN(graves) + '</b> ' + (graves === 1 ? 'es grave' : 'son graves') + '.' : 'Ninguna es grave.');
  var u = url20(pr.r);
  var lead = '<' + (u ? 'a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer"' : 'div') + ' class="pr"><small>La más contada, en ' + (pr.medios === 1 ? '1 medio' : fN(pr.medios) + ' medios') + '</small>' + esc(pr.r.t) + '</' + (u ? 'a' : 'div') + '>';
  // Ritmo: el periodo en 24 tramos, por la primera vez que se publicó cada noticia.
  var h = S.f.h, fin = now(), ini = fin - h * H, t = [], i;
  for (i = 0; i < 24; i++) t.push(0);
  hs.forEach(function (x) { var k = Math.floor((x.t0 - ini) / (h * H) * 24); if (k >= 0 && k < 24) t[k]++; });
  var mx = Math.max.apply(null, t.concat([1]));
  var kk = '<div class="kk">' +
    '<div><b>' + fN(dist36(hs, 'src')) + '</b><span>medios las publicaron</span></div>' +
    (n < todas.length ? '<div><b>' + Math.round(n / todas.length * 100) + ' %</b><span>de todo lo publicado</span></div>' : '<div><b>' + fN(dist36(hs.filter(function (h) { return DEPTO[h.r.iso] && h.r.iso !== 'CO-DC'; }), 'iso')) + '</b><span>departamentos con noticias</span></div>') +
    '<div><b>' + Math.round(graves / n * 100) + ' %</b><span>son noticias graves</span></div>' +
    '<div><b>' + fN(varios) + '</b><span>salieron en 3 medios o más</span></div>' +
    '<div class="rt"><span>Cuándo salieron</span><div>' + t.map(function (v) { return '<i class="' + (v === mx ? 'mx' : '') + '" style="height:' + Math.round(v / mx * 100) + '%"></i>'; }).join('') + '</div><small><span>hace ' + h + ' h</span><span>ahora</span></small></div></div>';
  return '<section class="hr36" style="--c:' + foco.color + '"><div><span class="ey">' + esc(lugar) + ', ' + esc(periodo21().toLowerCase()) + '</span><h2>' + titular + '</h2><p>' + frase + '</p>' + lead + (typeof reparto37 === 'function' ? reparto37(hs) : '') +
    '<button type="button" class="btn" data-copiar36>Copiar resumen</button></div>' + kk + '</section>';
}

VISTAS.hoy = (function (prev) {
  return function (X) {
    var html = prev.call(this, X), cab = '';
    try { cab = resumen36(X); } catch (e) { reportarError('resumen36', e); }
    var i = html.indexOf('<section class="lp30">');
    return i >= 0 && cab ? html.slice(0, i) + cab + html.slice(i) : cab + html;
  };
})(VISTAS.hoy);
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;

document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest) return;
  if ((b = t.closest('[data-copiar36]'))) {
    var s = b.closest('.hr36'), pr = s.querySelector('.pr');
    var txt = s.querySelector('h2').textContent + '\n' + s.querySelector('p').textContent + '\n' + pr.lastChild.textContent + (pr.href ? '\n' + pr.href : '') + '\nRadar Noticias';
    try { navigator.clipboard.writeText(txt).then(function () { b.textContent = 'Copiado'; }); } catch (x) { /* sin portapapeles */ }
  }
});

/* Si se entra desde la portada, abre directo en lo que la persona eligió y sin ventanas encima. */
(function () {
  if (typeof R !== 'undefined' && R.vista) S.vista = R.vista;
  var ap = abrirPerfil;
  abrirPerfil = function (primera) { if (primera) return; return ap.apply(this, arguments); };
})();
document.addEventListener('click', function (e) {
  var t = e.target; if (t && t.closest && t.closest('.top .logo')) location.reload();
});
