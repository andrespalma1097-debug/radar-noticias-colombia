/* ================= v1.7 · El año en el radar =================
   Los días cerrados se guardan en la rama «archivo» del repositorio (archivo.py), con un resumen por año. Al final del
   Resumen se puede mirar 2026, 2027 y los que sigan: publicaciones por mes o por día, temas y lo más contado.
   Las fechas pasadas y los contratos del año salen de la misma rama. Si GitHub no responde, el cuadro no aparece. */
var ARC51 = 'https://raw.githubusercontent.com/andrespalma1097-debug/radar-noticias-colombia/archivo/';
var Y51 = { ind: null, indT: 0, an: 0, mes: '', d: {}, falla: 0 };
function traer51(r) { return fetch(ARC51 + r, { credentials: 'omit' }).then(function (x) { if (!x.ok) throw new Error('Archivo ' + x.status); return x.json(); }); }
function dia51(d) {
  return fetch(ARC51 + 'dias/' + d.slice(0, 4) + '/' + d + '.json.gz', { credentials: 'omit' }).then(function (x) {
    if (!x.ok) throw new Error('Archivo ' + x.status);
    return new Response(x.body.pipeThrough(new DecompressionStream('gzip'))).json();
  });
}
function indice51() {
  if (Y51.ind && Date.now() - Y51.indT < 3600e3) return Y51.ind;
  Y51.indT = Date.now();
  return (Y51.ind = traer51('indice.json').catch(function () { Y51.indT = Date.now() - 3540e3; return null; }));
}
function cargar51() {
  if (Y51.pide || Y51.t && Date.now() - Y51.t < 3600e3 || Date.now() - Y51.falla < 120e3) return;
  Y51.pide = true;
  indice51().then(function (i) {
    if (!i || !i.anios || !i.anios.length) throw new Error('sin índice');
    return Promise.all(i.anios.map(function (a) { return traer51('anios/' + a + '.json'); }));
  }).then(function (l) {
    l.forEach(function (x) { Y51.d[x.anio] = x; });
    // Abre el año que corre desde que tiene una semana; antes, el anterior, que ya dice algo.
    if (!Y51.an) { var u = l[l.length - 1], p = l[l.length - 2]; Y51.an = p && u.todo.dias < 7 ? p.anio : u.anio; }
    Y51.t = Date.now(); Y51.pide = false; if (S.vista === 'hoy') pintar();
  }).catch(function () { Y51.falla = Date.now(); Y51.pide = false; });
}
function mes51(m) { return cap(MESES[+m.slice(5, 7) - 1]); }
/* Columnas: los doce meses de un año. l: [{k: 'AAAA-MM', v, t}] */
function meses51(l, an, et, f, at) {
  var o = {}, b = [], i; l.forEach(function (x) { o[x.k] = x; });
  for (i = 1; i < 13; i++) b.push(o[an + '-' + ('0' + i).slice(-2)] || { k: an + '-' + ('0' + i).slice(-2), v: 0 });
  return columnas51(b.map(function (x) { return { v: x.v, e: MESES[+x.k.slice(5) - 1].slice(0, 3), n: mes51(x.k) + ' de ' + an, t: x.t || 'Sin datos', at: at && x.v ? at + '="' + x.k + '"' : '' }; }), et, f);
}
function columnas51(b, et, f) {
  var mx = Math.max.apply(null, b.map(function (x) { return x.v; }).concat([1])), alto = b.reduce(function (p, x, i) { return x.v > b[p].v ? i : p; }, 0), cada = Math.ceil(b.length / 12);
  return '<div class="co51" role="img" aria-label="' + esc(et) + '">' + b.map(function (x, i) {
    var g = x.at ? 'button' : 'div';
    return '<' + g + (x.at ? ' type="button" ' + x.at : '') + et21(x.n, x.t) + '><span>' + (i === alto && x.v ? f(x.v) : '') + '</span><em><i style="height:' + (x.v ? Math.max(1.5, x.v / mx * 100) : 0).toFixed(1) + '%"></i></em><small>' + (i % cada ? '' : x.e) + '</small></' + g + '>';
  }).join('') + '</div>';
}
function anio51() {
  cargar51();
  var a = Y51.d[Y51.an]; if (!a) return '';
  var ms = Object.keys(a.mes).sort(); if (Y51.mes && !a.mes[Y51.mes]) Y51.mes = '';
  var m = Y51.mes || (ms.length === 1 ? ms[0] : ''), b = m ? a.mes[m] : a.todo, bt = function (at, v, t, on) { return '<button type="button" ' + at + '="' + v + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '">' + t + '</button>'; };
  // Frente al año anterior se compara el promedio por día: así un mes a medias no parece una caída.
  // Un año con meses recuperados cubre menos medios: solo se comparan los meses que el radar leyó por su cuenta.
  var prev = Y51.d[Y51.an - 1], pb = prev && !(prev.recuperadas && (!m || (Y51.an - 1) + m.slice(4) < prev.propias_desde.slice(0, 7))) && (m ? prev.mes[(Y51.an - 1) + m.slice(4)] : prev.todo), pd = Math.round(b.n / b.dias), lug = Object.keys(b.d)[0], tm = Object.keys(b.g).filter(function (g) { return g !== 'Otros temas'; })[0];
  var fr = '<b>' + pl20(b.n, 'publicación', 'publicaciones') + '</b> de ' + pl20(b.nm, 'medio', 'medios') + ' en ' + (m ? mes51(m).toLowerCase() + ' de ' : '') + Y51.an + ', ' + fN(pd) + ' por día en promedio' + (pb ? ' frente a ' + fN(Math.round(pb.n / pb.dias)) + ' en ' + (m ? 'el mismo mes de ' : '') + (Y51.an - 1) : '') + '; se habló más de <b>' + esc(tm) + '</b>' + (lug ? ', y el lugar más nombrado fue <b>' + esc(nomDep(lug)) + '</b>' : '') + '.';
  fr = fr.replace('.</b>.', '.</b>');
  var graf = m ? columnas51(Object.keys(a.dia).filter(function (d) { return d.slice(0, 7) === m; }).map(function (d) { return { v: a.dia[d], e: String(+d.slice(8)), n: largo35(d), t: pl20(a.dia[d], 'publicación', 'publicaciones') }; }), 'Publicaciones por día', fN)
    : meses51(ms.map(function (k) { return { k: k, v: a.mes[k].n, t: pl20(a.mes[k].n, 'publicación', 'publicaciones') }; }), Y51.an, 'Publicaciones por mes', fN, 'data-m51');
  var gs = Object.keys(b.g), mx = b.g[gs[0]] || 1;
  return '<section class="pz21 an51"><div class="cz37"><h3>El año en el radar</h3><div class="sg50" role="group" aria-label="Año">' + Object.keys(Y51.d).sort().map(function (y) { return bt('data-y51', y, y, +y === Y51.an); }).join('') + '</div></div><p class="fr51">' + fr + '</p>' +
    (ms.length > 1 ? '<div class="me51" role="group" aria-label="Mes">' + bt('data-m51', '', 'Todo el año', !Y51.mes) + ms.map(function (k) { return bt('data-m51', k, mes51(k), Y51.mes === k); }).join('') + '</div>' : '') +
    '<div class="re51"><div><h4>' + (m ? 'Publicaciones por día' : 'Publicaciones por mes') + '</h4>' + graf + '</div>' +
    '<div><h4>De qué se habló</h4><div class="te51">' + gs.map(function (g) { return '<div><span>' + esc(g) + '</span><i><u style="width:' + Math.max(1, b.g[g] / mx * 100).toFixed(1) + '%;background:' + (COLG[g] || 'var(--cal)') + '"></u></i><b>' + fN(b.g[g]) + '</b></div>'; }).join('') + '</div></div>' +
    '<div><h4>Lo más contado</h4><ol class="to51">' + b.top.slice(0, 6).map(function (t) { var u = /^https?:\/\//i.test(t.u || ''); return '<li>' + (u ? '<a href="' + esc(t.u) + '" target="_blank" rel="noopener noreferrer">' + esc(t.t) + '</a>' : '<span>' + esc(t.t) + '</span>') + '<small>' + esc(cap(largo35(bog35(t.f)))) + ', ' + pl20(t.m, 'medio', 'medios') + '</small></li>'; }).join('') + '</ol></div></div>' +
    '<p class="pi24">' + (a.recuperadas ? 'El radar lee los medios desde el ' + largo35(a.propias_desde) + '; las ' + fN(a.recuperadas) + ' publicaciones anteriores se recuperaron de <a href="https://www.gdeltproject.org/" target="_blank" rel="noopener noreferrer">GDELT Project</a>, un archivo abierto de noticias que cubre menos medios, por eso esos meses no se comparan uno a uno con los demás' : a.anio === 2026 ? 'El radar guarda todas las publicaciones desde el ' + largo35(a.desde) + ', por eso 2026 solo muestra las últimas semanas de diciembre' : 'El resumen incluye los días completos hasta el ' + largo35(a.hasta)) + ', y cualquier fecha se puede abrir con «Fechas», arriba.</p></section>';
}
VISTAS.hoy = (function (prev) { return function () { return prev.apply(this, arguments) + (S.f.dep || S.f.mun || S.f.q ? '' : anio51()); }; })(VISTAS.hoy);
(function () {
  var st = document.createElement('style');
  st.textContent = '.an51{margin-top:16px}.an51 .cz37{align-items:center}.an51 .sg50{margin:0}.fr51{margin:8px 0 14px;font:400 15px/1.5 var(--sans);color:var(--mute);max-width:110ch}.fr51 b{color:var(--ink);font-weight:600}.an51 h4{margin:0 0 12px;font:600 14px var(--sans);color:var(--ink)}' +
    '.me51{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 18px}.me51 button{border:0;border-radius:10px;background:var(--panel2);color:var(--mute);font:600 13.5px var(--sans);height:34px;padding:0 13px;cursor:pointer}.me51 button.on{background:#A6C9EA;color:#1D2B3A}' +
    '.re51{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) minmax(0,1.15fr);gap:20px 34px}.re51>div{min-width:0}' +
    '.re51>div{display:flex;flex-direction:column}.re51 .co51{height:auto!important;min-height:230px;flex:1}.co51{display:flex;gap:4px;height:230px;align-items:stretch}.co51>*{all:unset;flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px}.co51>button{cursor:pointer}.co51 em{flex:1;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center}.co51>:first-child span{align-self:flex-start}.co51>:last-child span{align-self:flex-end}.co51 i{display:block;width:100%;max-width:46px;border-radius:6px 6px 2px 2px;background:var(--cal);min-height:0}.co51>*:hover i{background:var(--acc)}.co51 span{font:600 12.5px var(--sans);color:var(--ink);white-space:nowrap;height:16px;flex:none}.co51 small{font:500 12px var(--sans);color:var(--dim);height:16px;flex:none;white-space:nowrap}' +
    '.te51{display:grid;gap:13px;flex:1;align-content:space-between}.te51 div{display:grid;grid-template-columns:minmax(104px,36%) minmax(0,1fr) auto;gap:12px;align-items:center;font:500 14px var(--sans);color:var(--ink)}.te51 i{height:8px;border-radius:4px;background:var(--panel2);overflow:hidden}.te51 u{display:block;height:100%;border-radius:4px}.te51 b{font-weight:600;font-variant-numeric:tabular-nums;min-width:46px;text-align:right}' +
    '.to51{list-style:none;margin:0;padding:0}.to51 li{padding:0 0 9px;margin:0 0 9px;border-bottom:1px solid var(--line)}.to51 li:last-child{border:0;margin:0}.to51 a,.to51 li>span{color:var(--ink);font:600 14px/1.4 var(--sans);text-decoration:none}.to51 a:hover{text-decoration:underline}.to51 small{display:block;margin-top:2px;font:400 12.5px var(--sans);color:var(--dim)}' +
    '.an51 button:focus-visible,.to51 a:focus-visible{outline:2px solid var(--acc);outline-offset:2px}.an51 .pi24{margin:16px 0 0}.an51 .pi24 a{color:var(--acc)}#vista .an38 .co51{height:210px}' +
    '@media (max-width:1100px){.re51{grid-template-columns:repeat(2,minmax(0,1fr))}.re51>div:last-child{grid-column:1/-1}}' +
    '@media (max-width:760px){.re51{grid-template-columns:minmax(0,1fr);gap:26px}.co51{height:190px;gap:3px}.an51 .sg50{display:inline-flex;align-self:center}.an51 .sg50 button{height:40px;padding:0 13px}.me51{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -16px 18px;padding:0 16px}.me51::-webkit-scrollbar{display:none}.me51 button{flex:none;height:42px}.fi38 .pe38 button{padding:0 4px!important;font-size:13px!important}}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('[data-y51]'))) { Y51.an = +b.dataset.y51; Y51.mes = ''; pintar(); }
    else if ((b = t.closest('[data-m51]'))) { Y51.mes = b.dataset.m51; pintar(); }
  });
})();
