/* ====================== v22 · Filtros en una fila, ventana inicial amplia y gráficos variados ======================
   Todo lo que se toca filtra: asuntos, cobertura, nivel y medios se suman a foco, lugar y periodo.
   Las noticias se filtran en un solo sitio (unicas20 y pasa), así responden Gráficos, Resúmenes y Noticias.
   Cada lista cuenta sin su propio filtro, para que se pueda sumar otra opción o quitar la elegida.
*/
var DIM22 = ['asu', 'cob', 'niv', 'med'];
DIM22.forEach(function (d) { S.f[d] = []; });
var COB22 = [['1', 'En 1 medio', 1, 1], ['2', 'En 2 medios', 2, 2], ['3', 'En 3 o 4 medios', 3, 4], ['5', 'En 5 o más medios', 5, 1e9]];
var NIV22 = { 1: 'Informativa', 2: 'Impacto bajo', 3: 'Impacto medio', 4: 'Impacto alto', 5: 'Impacto máximo' };
var MEM22 = {}, G22 = {};
function cob22(h) { return COB22.filter(function (c) { return h.medios >= c[2] && h.medios <= c[3]; })[0][0]; }
function valor22(d, h) { return d === 'asu' ? h.r.sub : d === 'cob' ? cob22(h) : String(h.crit); }
function hay22() { return DIM22.some(function (d) { return S.f[d].length; }); }
function limpiar22() { DIM22.forEach(function (d) { S.f[d] = []; }); }

pasa = (function (prev) { return function (r) { return !(S.f.med.length && S.f.med.indexOf(r.src) < 0) && prev(r); }; })(pasa);
/* Historias del periodo sin filtro de foco; se calculan una vez por cada pintada. */
function todas22(atras) {
  var f = S.f, k = JSON.stringify([f.h, f.crit, f.amb, f.dep, f.mun, f.q, f.tono, f.med, !!atras]);
  if (!MEM22[k]) { var g = f.cats; f.cats = CATS; try { MEM22[k] = historias(atras ? ventana(f.h, f.h) : ventana(f.h)); } finally { f.cats = g; } }
  return MEM22[k];
}
function sin22(atras, menos, focos) {
  var c = S.f.cats;
  return todas22(atras).filter(function (h) {
    return (focos || c.indexOf(h.r.cat) >= 0) && ['asu', 'cob', 'niv'].every(function (d) { return d === menos || !S.f[d].length || S.f[d].indexOf(valor22(d, h)) >= 0; });
  });
}
unicas20 = function (atras) { return sin22(atras); };
function porMedio22() { var g = S.f.med; S.f.med = []; try { return sin22(); } finally { S.f.med = g; } }
conteoBarra = function () { var o = {}; sin22(false, null, true).forEach(function (h) { var c = h.r.cat, g = '#' + GRUPO_DE[c]; o[c] = (o[c] || 0) + 1; o[g] = (o[g] || 0) + 1; }); return o; };
filtrosActivos = (function (prev) { return function () { return hay22() || prev(); }; })(filtrosActivos);

(function () {
  var F = 'body[data-v]';
  var css = '' +
    '#nota9{display:none!important}body.light .lnk,body.light .pie21 button{color:#3F78A8}#barra #sq{height:40px!important;box-sizing:border-box}body.lat #barra #sq{height:36px!important}body.fhoja-on #barra #sq{height:46px!important}' +
    '#fres.fres{display:flex;flex-wrap:wrap;gap:6px;white-space:normal;overflow:visible;flex:1;cursor:default;align-items:center}#fres.fres:empty{display:none!important}.fhdr .sp{display:none}' +
    '#fres span{font:500 13px var(--sans);color:var(--dim)}#fres button{font:600 12.5px/1.2 var(--sans);display:inline-flex;align-items:center;gap:7px;text-align:left;background:rgba(var(--accrgb),.14);border:0;color:var(--ink);border-radius:6px;padding:6px 9px;cursor:pointer}#fres button:hover{background:rgba(var(--accrgb),.26)}' +
    '.fhdr{flex-wrap:wrap}.fhdr>b{letter-spacing:0!important;text-transform:none!important;font-size:14px!important}.fhdr .lnk{padding:6px 4px;font-size:13px}.fhdr #flimp{order:5}.fhdr #fpleg{order:7}.fhdr #fper22{order:6}.fhdr #fdis{order:8}' +
    '#barra .grp>label{letter-spacing:0;text-transform:none;font:600 12.5px var(--sans);color:var(--dim)}' +
    '@media (min-width:761px){' +
      F + ' #barra{border-radius:8px;padding:10px 16px 14px;margin:8px 0 12px}' + F + '.fpleg #barra{padding:8px 16px}' +
      F + ':not(.lat):not(.fpleg) #barra{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,1.5fr);gap:12px;align-items:end}' +
      F + ':not(.lat) #barra .fhdr{grid-column:1/-1;margin:0;padding:0;border:0}' +
      F + ' #barra .grp{flex-direction:column;align-items:stretch;gap:5px;min-width:0;margin:0}' +
      F + ' #barra .grp .sel,' + F + ' #barra .grp .bus{width:100%!important;max-width:none;min-width:0;height:40px;border-radius:8px;margin:0;box-sizing:border-box}' +
      F + ':not(.lat) #barra .grp:has(#sf),#barra #sd,#barra .grp:has(#sd){display:none}' +
      F + ':not(.lat):not([data-v="hoy"]):not(.fpleg) #barra{grid-template-columns:auto repeat(4,minmax(0,1fr)) minmax(0,1.5fr)}#barra #gper .seg button{height:32px}' +
      'body.lat .cuerpo{grid-template-columns:256px minmax(0,1fr);column-gap:20px}' + F + '.lat #barra{display:flex;flex-direction:column;gap:9px;padding:12px 14px;margin:12px 0 18px;top:116px;max-height:calc(100vh - 132px)}' +
      F + '.lat #barra .fhdr{padding:0;margin:0;border:0;gap:8px 10px}body.lat .fhdr>b{flex:1}body.lat #fper22{order:11;width:100%;text-align:left;padding:0}body.lat #fres.fres{order:9;flex:1 0 100%}body.lat #fres.fres:has(>span),#sf [data-mis]{display:none!important}'+F+'.lat #barra .grp .sel,'+F+'.lat #barra .grp .bus{height:36px}'+F+'.lat #barra .grp{gap:3px}body.lat .fhdr #fdis{order:10;width:100%}' +
      F + '.lat #barra .fch{padding:5px 8px;font-size:13px;color:var(--ink);font-weight:600}' + F + '.lat #barra .fch i{opacity:1;border-radius:2px;box-shadow:none}' + F + '.lat #barra .fch small{font:600 12.5px var(--sans);color:var(--dim)}' + F + '.lat #barra .fch.on{background:rgba(var(--accrgb),.16)}' +
      'body.lat[data-v="hoy"] .fl21 .ch20,body.lat[data-v="noticias"] #vista>.ch20{display:none!important}body.lat .fl21{display:flex;justify-content:flex-end}body.lat .fl21 .pe21 button{padding:9px 14px;white-space:nowrap;flex:none}body[data-v="resumen"].lat #barra .grp:has(#sf){display:none}' +
    '}' +
    '@media (min-width:761px) and (max-width:1100px){' + F + ':not(.lat):not(.fpleg) #barra{grid-template-columns:repeat(3,minmax(0,1fr))!important}}' +
    '@media (max-width:760px){#barra .grp:has(#sf),body.fpleg #fper22,#fdis{display:none!important}#barra .grp .sel,#barra .grp .bus{height:46px;font-size:16px!important}body.fpleg #barra{border-radius:8px}#fres.fres{flex:1 1 100%;order:9}.fhdr>b{flex:1}}' +
    '@media (max-width:760px){#aviso{bottom:calc(84px + env(safe-area-inset-bottom));width:max-content}.ticker{height:auto!important;min-height:58px;align-items:stretch}.ticker .et{height:auto!important;padding:0 10px;letter-spacing:.04em}.ticker .pista{white-space:normal;display:flex;align-items:center;padding:8px 0}.ticker .mov{padding-left:10px!important}.v6al{white-space:normal!important;overflow:visible;font-size:13px;line-height:1.35;-webkit-line-clamp:none!important;max-height:none!important;display:block!important}}' +
    '@media (min-width:1501px) and (max-width:1800px){.fl21{display:grid;grid-template-columns:minmax(0,1fr)}.fl21 .pe21{justify-self:end}}' +
    /* gráficos */
    '.fi22{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px;margin-top:12px}.fi22>.pz21{grid-column:span 4;display:flex;flex-direction:column}.fi22>.w3{grid-column:span 3}.fi22>.w5{grid-column:span 5}.fi22>.w6{grid-column:span 6}.fi22>.w7{grid-column:span 7}.fi22>.w12{grid-column:1/-1}' +
    '.co21 .ti22{display:flex;flex-direction:column}.g22{position:relative;flex:1 1 auto;min-width:0}.g22 svg{display:block;position:absolute;inset:0;overflow:visible}.g22 .h22{fill:transparent}.g22 .h22:hover{fill:var(--ink);fill-opacity:.07}.g22 [data-x22],.g22 [data-f21],.g22 [data-c21]{cursor:pointer}.g22 [tabindex]:focus-visible{outline:2px solid var(--acc)}' +
    '.tm22{position:absolute;box-sizing:border-box;border:0;border-radius:4px;padding:7px 9px;text-align:left;color:var(--ink);font:600 13px/1.25 var(--sans);cursor:pointer;overflow:hidden;display:flex;flex-direction:column;gap:2px}.tm22 b{font:800 17px/1.1 var(--sans)}.tm22:hover,.tm22.on{box-shadow:inset 0 0 0 2px var(--ink)}.tm22.no{opacity:.45}' +
    '.do22{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;justify-items:center;align-content:center;flex:1}.do22 svg{width:176px;height:176px}.do22 path{cursor:pointer}.do22 path.no{opacity:.3}.do22 path:hover{opacity:.8}.do22 .l22{width:100%;display:grid;gap:2px}' +
    '.l22 button{display:grid;grid-template-columns:12px minmax(0,1fr) auto 46px;gap:8px;align-items:center;width:100%;background:none;border:0;border-radius:6px;padding:5px 6px;text-align:left;color:var(--ink);font:500 13.5px/1.3 var(--sans);cursor:pointer}.l22 button:hover,.l22 button.on{background:var(--panel2)}.l22 button.on{font-weight:700}.l22 i{width:12px;height:12px;border-radius:2px}.l22 b{font-variant-numeric:tabular-nums}.l22 small{color:var(--dim);font:500 12.5px var(--sans);text-align:right}' +
    '@media (max-width:1200px){.fi22>.pz21{grid-column:span 6}.fi22>.w7,.fi22>.w5,.fi22>.w6,.fi22>.w12{grid-column:1/-1}}@media (max-width:760px){.fi22>.pz21,.fi22>.w3{grid-column:1/-1}}' +
    /* ventana inicial */
    '#perfil{padding:24px}#perfil .pf22{display:flex;flex-direction:column;width:min(1280px,100%);max-height:100%;box-sizing:border-box;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.4)}' +
    '.pf22 .ca22{display:flex;align-items:flex-start;gap:16px;padding:22px 28px 14px}.pf22 .ca22>div{flex:1}.pf22 .ca22 h3{font:800 24px/1.25 var(--sans);margin:0}.pf22 .ca22 p{margin:4px 0 0;font-size:14.5px;line-height:1.5;color:var(--dim)}.pf22 .xx22{width:44px;height:44px;flex:none;border:1px solid var(--line);border-radius:8px;background:none;color:var(--ink);font-size:20px;cursor:pointer}' +
    '.pf22 .cu22{overflow:auto;padding:4px 28px 20px;flex:1 1 auto;min-height:0}.pf22 h4{font:700 15px var(--sans);margin:18px 0 10px}.pf22 h4:first-child{margin-top:4px}' +
    '.pf22 .pp22{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.pf22 .pp22 button{border:1px solid var(--line);background:none;border-radius:8px;padding:12px 14px;text-align:left;color:var(--ink);cursor:pointer;font-family:var(--sans)}.pf22 .pp22 b{display:block;font-size:15px;line-height:1.3}.pf22 .pp22 span{display:block;font-size:13px;line-height:1.4;color:var(--dim);margin-top:3px}.pf22 .pp22 button:hover{background:var(--panel2)}.pf22 .pp22 button.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset;background:var(--panel2)}' +
    '.pf22 .te22{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 24px}.pf22 .te22 strong{display:flex;align-items:center;gap:8px;font:700 13.5px var(--sans);margin-bottom:4px}.pf22 .te22 strong i{width:10px;height:10px;border-radius:2px}' +
    '.pf22 .te22 button{display:flex;align-items:center;gap:9px;width:100%;min-height:34px;background:none;border:0;border-radius:6px;padding:4px 6px;margin-left:-6px;text-align:left;color:var(--ink);font:500 14px/1.3 var(--sans);cursor:pointer}.pf22 .te22 button:hover{background:var(--panel2)}.pf22 .te22 button::before{content:"";width:18px;height:18px;flex:none;box-sizing:border-box;border:2px solid var(--dim);border-radius:4px}.pf22 .te22 button.on::before{border-color:#3F78A8;background:#3F78A8 url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 16\' fill=\'none\' stroke=\'white\' stroke-width=\'2.6\'%3E%3Cpath d=\'M3 8.5l3.2 3.2L13 5\'/%3E%3C/svg%3E") center/14px no-repeat}' +
    '.pf22 .op22{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.pf22 .op22 label{display:block;font:600 13px var(--sans);color:var(--dim)}.pf22 .op22 .sel,.pf22 .op22 #mpw{display:block;width:100%;height:46px;box-sizing:border-box;margin:6px 0 0!important;border-radius:8px!important;font-size:16px!important}.pf22 .av22{display:flex;align-items:center;gap:8px;font-size:14px;margin-top:12px}' +
    '.pf22 .bo22{display:flex;justify-content:flex-end;gap:10px;padding:14px 28px;border-top:1px solid var(--line)}.pf22 .bo22 button{min-height:46px;padding:0 24px;font:700 15px var(--sans);border-radius:8px;cursor:pointer;border:1px solid var(--line);background:none;color:var(--ink)}.pf22 .bo22 .si22{background:var(--acc);border-color:var(--acc);color:#1D2B3A}body.light .pf22 .bo22 .si22{background:#3F78A8;border-color:#3F78A8;color:#fff}.pf22 button:focus-visible{outline:2px solid var(--acc);outline-offset:1px}' +
    '@media (max-width:1000px){.pf22 .pp22,.pf22 .te22{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media (max-width:760px){#perfil{padding:0;place-items:stretch}#perfil .pf22{width:100%;height:100vh;height:100dvh;max-height:none;border:0;border-radius:0}.pf22 .ca22{padding:calc(14px + env(safe-area-inset-top)) 16px 10px}.pf22 .ca22 h3{font-size:21px}.pf22 .ca22 p{font-size:14px}.pf22 .cu22{padding:4px 16px 16px;overscroll-behavior:contain}.pf22 .pp22{gap:8px}.pf22 .pp22 button{padding:11px 12px}.pf22 .te22{grid-template-columns:minmax(0,1fr);gap:16px}.pf22 .te22 button{min-height:44px;font-size:15.5px}.pf22 .bo22{padding:12px 16px calc(12px + env(safe-area-inset-bottom))}.pf22 .bo22 button{flex:1;padding:0 10px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* ---------------- barra de filtros ---------------- */
function guarda22(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } return null; }
/* Al lado solo mientras está abierta y en una vista que usa filtros; al ocultarla el contenido recupera todo el ancho. */
function aplicar22() {
  var v = guarda22('rc_dis') === 'v', b = document.body;
  b.classList.toggle('lat', v && !movil() && !b.classList.contains('fpleg') && ['hoy', 'resumen', 'noticias'].indexOf(S.vista) >= 0);
  $$('#fdis button').forEach(function (x) { x.classList.toggle('on', (x.dataset.dis === 'v') === v); });
}
disenoBarra = function (d) { if (d) { guarda22('rc_dis', d); if (S.cargado) { pintar(); return; } } aplicar22(); };
plegar = function (si) {
  var b = document.body, t = $('#fpleg'); b.classList.toggle('fpleg', si); b.classList.toggle('fhoja-on', window.innerWidth <= 760 && !si);
  if (t) t.textContent = si ? 'Mostrar filtros' : 'Ocultar'; if (!movil()) guarda22('rc_fpl22', si ? '1' : '0');
  aplicar22(); if (S.cargado) pintar();
};
construirBarra = (function (prev) {
  return function () {
    var ant = guarda22('rc_fpl22'); prev();
    var t = document.querySelector('#sto option'); if (t) t.textContent = 'Todos los tonos';
    var p = $('#fpleg'); if (p && !$('#fper22')) p.insertAdjacentHTML('beforebegin', '<button type="button" class="lnk" id="fper22" data-perfil="1">Personalizar</button>');
    var q = $('#sq'); if (q && !q.parentNode.querySelector('label')) { q.insertAdjacentHTML('beforebegin', '<label for="sq">Buscar</label>'); q.placeholder = 'Titular, medio o ciudad'; }
    plegar(movil() ? true : ant === '1');
  };
})(construirBarra);
resumenFiltros = function () {
  var r = $('#fres'), f = S.f, o = []; if (!r) return;
  var ch = function (k, v, t) { o.push('<button type="button" data-q22="' + esc(k + '|' + v) + '" title="Quitar este filtro">' + esc(t) + ' <span aria-hidden="true">×</span></button>'); };
  if (!todos19()) focos21().forEach(function (g) { if (grupoCompleto(g)) ch('foco', g, g); else GRUPOS[g].forEach(function (c) { if (f.cats.indexOf(c) >= 0) ch('tema', c, c); }); });
  if (f.dep) ch('dep', '', nomDep(f.dep)); if (f.mun) ch('mun', '', f.mun);
  if (f.crit > 1) ch('crit', '', 'Nivel ' + f.crit + ' o más'); if (f.tono !== 'Todos') ch('tono', '', { Positivas: 'Favorables', Negativas: 'Desfavorables', Neutras: 'Neutros' }[f.tono]);
  f.asu.forEach(function (x) { ch('asu', x, x); }); f.cob.forEach(function (x) { ch('cob', x, COB22.filter(function (c) { return c[0] === x; })[0][1]); });
  f.niv.forEach(function (x) { ch('niv', x, NIV22[x]); }); f.med.forEach(function (x) { ch('med', x, x); }); if (f.q) ch('q', '', 'Búsqueda: ' + f.q);
  r.innerHTML = o.length ? o.join('') : '<span>Todo el país, todos los focos</span>';
};
function cambiar22(d, v) { var a = S.f[d], i = a.indexOf(v); S.f[d] = i < 0 ? a.concat(v) : a.filter(function (x) { return x !== v; }); S.n19N = {}; pintar(); }
document.addEventListener('click', function (e) {
  var t = e.target, b, p; if (!t || !t.closest) return;
  if ((b = t.closest('[data-x22]'))) { e.preventDefault(); e.stopPropagation(); p = b.getAttribute('data-x22').split('|'); cambiar22(p[0], p[1]); return; }
  if ((b = t.closest('[data-q22]'))) {
    e.preventDefault(); e.stopPropagation(); p = b.getAttribute('data-q22').split('|'); var f = S.f;
    if (DIM22.indexOf(p[0]) >= 0) { cambiar22(p[0], p[1]); return; }
    if (p[0] === 'foco') { alternar21(GRUPOS[p[1]], true); return; } if (p[0] === 'tema') { alternar21([p[1]], true); return; }
    if (p[0] === 'dep') f.dep = f.mun = null; if (p[0] === 'mun') f.mun = null; if (p[0] === 'crit') f.crit = 1; if (p[0] === 'tono') f.tono = 'Todos'; if (p[0] === 'q') { f.q = ''; var q = $('#sq'); if (q) q.value = ''; }
    pintar(); return;
  }
  if (t.closest('#fres')) e.stopPropagation();
}, true);
document.addEventListener('keydown', function (e) { var t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t && t.matches && t.matches('.g22 [tabindex],.do22 [tabindex]')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); } });
// "Limpiar" borra también lo elegido en los gráficos; corre antes que el resto de manejadores.
window.addEventListener('click', function (e) { if (e.target && e.target.id === 'flimp') limpiar22(); }, true);
pintar = (function (prev) {
  return function () {
    MEM22 = {}; G22 = {}; aplicar22();
    // Al cambiar de foco se sueltan los asuntos que ya no pertenecen a lo elegido.
    if (S.f.asu.length && !todos19()) { var ok = {}; S.f.cats.forEach(function (c) { (CATALOGO.subs[c] || []).forEach(function (s) { ok[s] = 1; }); }); S.f.asu = S.f.asu.filter(function (s) { return ok[s]; }); }
    return prev.apply(this, arguments);
  };
})(pintar);

/* ---------------- gráficos que se dibujan al ancho real de su caja ---------------- */
function caja22(id, alto, f) { G22[id] = f; return '<div class="g22" data-g22="' + id + '" style="min-height:' + alto + 'px"></div>'; }
DESPUES.push(function () { $$('#vista [data-g22]').map(function (d) { return [d, d.clientWidth, d.clientHeight]; }).forEach(function (x) { var f = G22[x[0].getAttribute('data-g22')]; if (f && x[1] > 40) x[0].innerHTML = f(x[1], x[2]); }); });
function svg22(w, h, et, g) { return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(et) + '">' + g + '</svg>'; }
function tx22(x, y, s, a, extra) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (a || 'start') + '" dominant-baseline="middle" font-size="12" fill="var(--dim)" ' + (extra || '') + '>' + esc(s) + '</text>'; }
function rgba22(hex, a) { return 'rgba(' + [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }).join(',') + ',' + a + ')'; }
function claro22() { return document.body.classList.contains('light'); }
function paso22(mx, n) { var p = Math.pow(10, Math.floor(Math.log(Math.max(1, mx / n)) / Math.LN10)); return [1, 2, 5, 10].map(function (m) { return m * p; }).filter(function (m) { return mx / m <= n; })[0] || 10 * p; }
var LZ22 = document.createElement('canvas').getContext('2d');
function ancho22(s) { LZ22.font = '600 13px Inter,sans-serif'; return LZ22.measureText(s).width + 1; }
function vacio22() { return '<p class="nt19">Sin datos con estos filtros.</p>'; }

/* Área por día con el histórico y pronóstico en línea punteada con su rango; por hora si el histórico no guarda el filtro. */
/* Curva que pasa por todos los puntos y nunca sube ni baja más que ellos. */
function suave22(p, sigue) {
  var n = p.length, s = (sigue ? 'L' : 'M') + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1), d = [], m = [], i; if (n < 2) return s;
  for (i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  for (i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  for (i = 1; i < n; i++) { var q = (p[i][0] - p[i - 1][0]) / 3; s += 'C' + (p[i - 1][0] + q).toFixed(1) + ' ' + (p[i - 1][1] + m[i - 1] * q).toFixed(1) + ' ' + (p[i][0] - q).toFixed(1) + ' ' + (p[i][1] - m[i] * q).toFixed(1) + ' ' + p[i][0].toFixed(1) + ' ' + p[i][1].toFixed(1); }
  return s;
}
tiempo21 = function (hs) {
  var cel = window.innerWidth < 700;   // en el celular van menos días para que la línea respire
  var f = S.f, sinDia = hay22() || f.mun || (f.dep && !todos19()) || f.crit > 1 || f.q || f.tono !== 'Todos' || f.amb !== 'Todos', s = sinDia ? null : serie19(), a, fu = [], tit, sub;
  if (s) {
    var n = Math.min(cel ? 14 : 30, s.v.length); a = s.v.slice(-n).map(function (x, i) { var t = fechaCorta18(s.f[s.f.length - n + i]); return { v: x, e: t, t: t }; });
    fu = s.fut.slice(0, cel ? 4 : 7).map(function (x) { return { v: Math.round(x[1]), lo: x[2], hi: x[3], e: fechaCorta18(x[0]), t: fechaCorta18(x[0]) + ', pronóstico', p: 1 }; });
    tit = 'Notas por día'; sub = 'Últimos ' + n + ' días completos' + (fu.length ? ' y pronóstico de los próximos ' + fu.length : '') + '.';
  } else {
    var paso = f.h > 24 ? 2 : 1, tot = f.h / paso, ini = now() - f.h * H, b = new Array(tot).fill(0);
    notas20(hs).forEach(function (r) { var i = Math.floor((r.ts - ini) / (paso * H)); if (i >= 0 && i < tot) b[i]++; });
    a = b.map(function (x, i) { var q = ini + i * paso * H; return { v: x, e: hhmm(q), t: 'De ' + hhmm(q) + ' a ' + hhmm(q + paso * H) }; }); tit = 'Notas por hora'; sub = cap(periodo21()) + ', con los filtros elegidos.';
  }
  var va = a.filter(function (x) { return x.v; }), hi = a.reduce(function (p, x) { return x.v > p.v ? x : p; }, a[0]), lo = (va.length ? va : a).reduce(function (p, x) { return x.v < p.v ? x : p; }, va[0] || a[0]), por = s ? 'día' : f.h > 24 ? 'cada 2 horas' : 'hora', da = function (t, v, e) { return '<div><span>' + t + '</span><b>' + fN(v) + '</b>' + (e ? '<small>' + e + '</small>' : '') + '</div>'; };
  var datos = va.length ? '<div class="dt22">' + da('Promedio', Math.round(a.reduce(function (p, x) { return p + x.v; }, 0) / a.length), por.indexOf('cada') ? 'por ' + por : por) + da('Más alto', hi.v, hi.e) + da('Más bajo', lo.v, lo.e) + '</div>' : '';
  return '<section class="pz21 ti22"><h3>' + tit + '</h3><p class="sb21">' + sub + '</p>' + datos + caja22('tiempo', cel ? 150 : 170, function (W, h) {
    var P0 = a.concat(fu), L = 44, B = 24, T0 = 8, mx = Math.max.apply(null, P0.map(function (p) { return p.hi || p.v; }).concat([4])), pa = paso22(mx, 4); mx = Math.ceil(mx / pa) * pa;
    var dx = (W - L - 6) / P0.length, X = function (i) { return L + (i + .5) * dx; }, Y = function (v) { return T0 + (h - T0 - B) * (1 - v / mx); }, g = '', lin = function (l, d) { return suave22(l.map(function (p, i) { return [X(i + d), Y(p.v)]; })); };
    for (var q = 0; q <= mx; q += pa) g += '<line x1="' + L + '" x2="' + W + '" y1="' + Y(q) + '" y2="' + Y(q) + '" stroke="var(--line2)"/>' + tx22(L - 8, Y(q), fN(q), 'end');
    g += '<path d="' + lin(a, 0) + 'L' + X(a.length - 1).toFixed(1) + ' ' + Y(0) + 'L' + X(0).toFixed(1) + ' ' + Y(0) + 'Z" fill="var(--cal)" fill-opacity=".28"/><path d="' + lin(a, 0) + '" fill="none" stroke="var(--dat)" stroke-width="2" stroke-linejoin="round"/>';
    if (fu.length) {
      var u = a.length;
      g += '<path d="' + suave22(fu.map(function (p, i) { return [X(u + i), Y(p.hi)]; })) + suave22(fu.map(function (p, i) { return [X(u + i), Y(p.lo)]; }).reverse(), 1) + 'Z" fill="#E2AE63" fill-opacity=".2"/><path d="' + lin([a[u - 1]].concat(fu), u - 1) + '" fill="none" stroke="#E2AE63" stroke-width="2" stroke-dasharray="5 4"/>';
    }
    var cada = Math.ceil(P0.length / Math.max(3, Math.floor(W / 85)));
    g += P0.map(function (p, i) { return (i % cada === 0 && X(i) < W - 18 ? tx22(X(i), h - 9, p.e, 'middle') : '') + '<rect class="h22" x="' + (L + i * dx).toFixed(1) + '" y="' + T0 + '" width="' + dx.toFixed(1) + '" height="' + (h - T0 - B) + '"' + et21(p.t, pl20(p.v, 'nota', 'notas') + (p.p ? ' (entre ' + fN(Math.round(p.lo)) + ' y ' + fN(Math.round(p.hi)) + ')' : '')) + '/>'; }).join('');
    return svg22(W, h, tit, g);
  }) + (fu.length ? '<div class="le21"><span><i style="background:var(--dat)"></i>Publicadas</span><span><i style="background:#E2AE63"></i>Pronóstico y su rango</span></div>' : '') + '</section>';
};

/* Asuntos: el tamaño del cuadro es la cantidad y el color, su foco. */
function cuadros22(it, x, y, w, h, out) {
  var tot = suma(it.map(function (a) { return a.n; }));
  while (it.length) {
    var lado = Math.min(w, h), k = w * h / tot, fila = [], s = 0, peor = Infinity;
    while (it.length) { var z = s + it[0].n, a = z * k / lado, m = Math.max.apply(null, fila.concat(it[0]).map(function (q) { var o = q.n * k / a; return Math.max(a / o, o / a); })); if (m > peor) break; peor = m; s = z; fila.push(it.shift()); }
    var g = s * k / lado, p = 0; fila.forEach(function (q) { var o = q.n * k / g; out.push(w >= h ? [q, x, y + p, g, o] : [q, x + p, y, o, g]); p += o; });
    if (w >= h) { x += g; w -= g; } else { y += g; h -= g; } tot -= s;
  }
  return out;
}
function asuntos22() {
  var o = {}; sin22(false, 'asu').forEach(function (h) { var s = h.r.sub; if (!s || s === 'Otros temas') return; var a = o[s] || (o[s] = { s: s, n: 0, f: {} }), g = GRUPO_DE[h.r.cat]; a.n++; a.f[g] = (a.f[g] || 0) + 1; });
  var l = Object.keys(o).map(function (k) { o[k].g = top(o[k].f, 1)[0][0]; return o[k]; }).sort(function (a, b) { return b.n - a.n; }), max = window.innerWidth < 761 ? 10 : 18, v = l.slice(0, max);
  S.f.asu.forEach(function (s) { if (o[s] && v.indexOf(o[s]) < 0) v.push(o[s]); }); if (!v.length) return vacio22();
  var gs = {}; v.forEach(function (a) { gs[a.g] = 1; });
  return caja22('asuntos', window.innerWidth < 761 ? 400 : 320, function (W, h) {
    var ve = W < 560 ? v.filter(function (a, i) { return i < 12 || S.f.asu.indexOf(a.s) >= 0; }) : v.slice();
    return cuadros22(ve, 0, 0, W, h, []).map(function (c) {
      var a = c[0], on = S.f.asu.indexOf(a.s) >= 0, w = c[3] - 2, z = c[4] - 2, larga = Math.max.apply(null, a.s.split(' ').map(ancho22)), cabe = function (e, r) { return w - 18 >= larga * e && z >= 34 + Math.ceil(ancho22(a.s) * e * 1.15 / (w - 18)) * r; }, cab = cabe(1, 17), ch = !cab && cabe(.88, 14);
      return '<button type="button" class="tm22' + (on ? ' on' : S.f.asu.length ? ' no' : '') + '" aria-pressed="' + on + '" aria-label="' + esc(a.s + ': ' + a.n) + '" data-x22="asu|' + esc(a.s) + '"' + et21(a.s, pl20(a.n, 'noticia', 'noticias') + ', ' + a.g) + ' style="left:' + c[1].toFixed(1) + 'px;top:' + c[2].toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + z.toFixed(1) + 'px;background:' + rgba22(COLG[a.g], claro22() ? .3 : .42) + (w < 40 ? ';padding:6px 4px' : '') + '">' + (w > 26 && z > 26 ? '<b>' + fN(a.n) + '</b>' : '') + (cab || ch ? '<span' + (ch ? ' class="ch23"' : '') + '>' + esc(a.s) + '</span>' : '') + '</button>';
    }).join('');
  }) + (Object.keys(gs).length > 1 ? '<div class="le21">' + Object.keys(GRUPOS).filter(function (g) { return gs[g]; }).map(function (g) { return '<span><i style="background:' + COLG[g] + '"></i>' + esc(g) + '</span>'; }).join('') + '</div>' : '');
}

/* Dona con lista: tocar un trozo o su fila filtra todo. it: [clave, nombre, cantidad, color] */
function dona22(d, it) {
  var tot = suma(it.map(function (x) { return x[2]; })); if (!tot) return vacio22();
  var a = -Math.PI / 2, sel = S.f[d], p = function (r, t) { return (r * Math.cos(t)).toFixed(2) + ' ' + (r * Math.sin(t)).toFixed(2); }, pc = function (n) { var q = n / tot * 100; return n && q < 1 ? '<1 %' : fN(Math.round(q)) + ' %'; };
  var el = sel.length ? suma(it.filter(function (x) { return sel.indexOf(x[0]) >= 0; }).map(function (x) { return x[2]; })) : tot;
  var arcos = it.filter(function (x) { return x[2]; }).map(function (x) { var b = a + Math.min(x[2] / tot, .9999) * 2 * Math.PI, gr = b - a > Math.PI ? 1 : 0, s = '<path class="' + (sel.length && sel.indexOf(x[0]) < 0 ? 'no' : '') + '" d="M' + p(50, a) + 'A50 50 0 ' + gr + ' 1 ' + p(50, b) + 'L' + p(33, b) + 'A33 33 0 ' + gr + ' 0 ' + p(33, a) + 'Z" fill="' + x[3] + '" stroke="var(--panel)" stroke-width="1.2" data-x22="' + d + '|' + x[0] + '"' + et21(x[1], pl20(x[2], 'noticia', 'noticias') + ', ' + pc(x[2])) + '/>'; a = b; return s; }).join('');
  return '<div class="do22"><svg viewBox="-51 -51 102 102" role="img" aria-label="Reparto de ' + fN(tot) + ' noticias">' + arcos + '<text text-anchor="middle" y="1" font-size="17" font-weight="800" fill="var(--ink)">' + fN(el) + '</text><text text-anchor="middle" y="12" font-size="7.5" fill="var(--dim)">noticias</text></svg><div class="l22">' +
    it.map(function (x) { var on = sel.indexOf(x[0]) >= 0; return '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-x22="' + d + '|' + x[0] + '"><i style="background:' + x[3] + '"></i><span>' + esc(x[1]) + '</span><b>' + fN(x[2]) + '</b><small>' + pc(x[2]) + '</small></button>'; }).join('') + '</div></div>';
}
function tonos22(oscuro, claro) { return claro22() ? claro : oscuro; }

/* Filas de comparación: focos; con focos elegidos, sus temas. */
function filas22() { var el = focos21(); return el.length ? { t: 'tema', l: S.f.cats.slice(), c: function (h) { return h.r.cat; }, col: function (k) { return COLG[GRUPO_DE[k]]; }, at: 'data-c21' } : { t: 'grupo', l: Object.keys(GRUPOS), c: function (h) { return GRUPO_DE[h.r.cat]; }, col: function (k) { return COLG[k]; }, at: 'data-f21' }; }
function nom22(k) { return CATS.indexOf(k) >= 0 ? corto(k) : k; }
function calor22(hs) {
  var F = filas22(), paso = S.f.h > 24 ? 2 : 1, tot = S.f.h / paso, ini = now() - S.f.h * H, o = {}, mx = 1;
  F.l.forEach(function (k) { o[k] = new Array(tot).fill(0); });
  hs.forEach(function (h) { var k = F.c(h); h.rs.forEach(function (r) { var i = Math.floor((r.ts - ini) / (paso * H)); if (o[k] && i >= 0 && i < tot) mx = Math.max(mx, ++o[k][i]); }); });
  var l = F.l.filter(function (k) { return suma(o[k]); }).sort(function (a, b) { return suma(o[b]) - suma(o[a]); }); if (!l.length) return vacio22();
  return caja22('calor', l.length * (l.length < 4 ? 46 : 34) + 26, function (W, h) {
    var L = W < 520 ? 104 : 158, dx = (W - L) / tot, dy = Math.min(48, (h - 26) / l.length), cada = Math.ceil(46 / dx);
    return svg22(W, h, 'Notas por hora y foco', l.map(function (k, j) {
      var n = nom22(k); if (W < 520 && n.length > 15) n = n.split(/,? y | /)[0];
      return '<g tabindex="0" role="button" ' + F.at + '="' + esc(k) + '"' + et21(k, pl20(suma(o[k]), 'nota', 'notas')) + '><rect x="0" y="' + (j * dy) + '" width="' + (L - 6) + '" height="' + (dy - 2) + '" fill="transparent"/>' + tx22(0, (j + .5) * dy, n, 'start', 'style="fill:var(--ink);font-weight:600"') + '</g>' + o[k].map(function (v, i) {
        var t = v / mx, q = ini + i * paso * H, z = v ? .12 + .88 * Math.pow(t, .7) : 0;
        return '<rect x="' + (L + i * dx).toFixed(1) + '" y="' + (j * dy).toFixed(1) + '" width="' + (dx - 2).toFixed(1) + '" height="' + (dy - 2).toFixed(1) + '" rx="2" fill="' + (v ? 'var(--cal)' : 'var(--line2)') + '" fill-opacity="' + (v ? z.toFixed(2) : .5) + '"' + et21(k + ', de ' + hhmm(q) + ' a ' + hhmm(q + paso * H), pl20(v, 'nota', 'notas')) + '/>' + (v && dx > 24 ? '<text pointer-events="none" x="' + (L + i * dx + dx / 2 - 1).toFixed(1) + '" y="' + ((j + .5) * dy - .5).toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="11.5" font-weight="600" fill="' + (claro22() ? '#1D2B3A' : z < .6 ? '#fff' : '#1D2B3A') + '">' + fN(v) + '</text>' : '');
      }).join('');
    }).join('') + o[l[0]].map(function (v, i) { return i % cada === 0 && L + i * dx < W - 30 ? tx22(L + i * dx, l.length * dy + 12, hhmm(ini + i * paso * H)) : ''; }).join(''));
  });
}
/* Semana contra semana con el histórico diario. */
function semanas22() {
  if (S.f.dep || S.f.mun || hay22() || S.f.crit > 1 || S.f.q || S.f.tono !== 'Todos') return '';
  var F = filas22(), l = F.l.map(function (k) { var s = serieDe(F.t, k); return s && s.v.length >= 14 ? { k: k, a: suma(s.v.slice(-14, -7)), b: suma(s.v.slice(-7)) } : null; }).filter(function (x) { return x && x.a + x.b; }).sort(function (x, y) { return y.b - x.b; });
  if (!l.length) return '';
  l.forEach(function (x) { x.p = x.a ? Math.round((x.b - x.a) / x.a * 100) : 100; }); l.sort(function (x, y) { return y.p - x.p; });
  var mx = Math.max.apply(null, l.map(function (x) { return Math.min(200, Math.abs(x.p)); }).concat([5]));
  return caja22('semanas', l.length * (l.length < 4 ? 46 : 34) + 26, function (W, h) {
    var L = W < 520 ? 104 : 158, R = 66, dy = Math.min(48, (h - 26) / l.length), pa = paso22(mx, 2), tope = Math.ceil(mx / pa) * pa, X = function (v) { return L + 8 + (W - L - R - 16) * (Math.max(-tope, Math.min(tope, v)) + tope) / (2 * tope); }, g = '', sg = function (v) { return v ? (v > 0 ? '+' : '−') + fN(Math.abs(v)) + ' %' : '0 %'; };
    for (var q = -tope; q <= tope; q += pa) g += '<line x1="' + X(q).toFixed(1) + '" x2="' + X(q).toFixed(1) + '" y1="0" y2="' + (l.length * dy) + '" stroke="' + (q ? 'var(--line2)' : 'var(--dim)') + '"/>' + tx22(X(q), l.length * dy + 12, sg(q), 'middle');
    return svg22(W, h, 'Cambio de los últimos 7 días frente a los 7 anteriores', g + l.map(function (x, j) {
      var y = (j + .5) * dy, c = F.col(x.k), n = nom22(x.k); if (W < 520 && n.length > 15) n = n.split(/,? y | /)[0];
      return tx22(0, y, n, 'start', 'style="fill:var(--ink);font-weight:600"') + '<line x1="' + X(0).toFixed(1) + '" x2="' + X(x.p).toFixed(1) + '" y1="' + y + '" y2="' + y + '" stroke="' + c + '" stroke-width="4"/><circle cx="' + X(x.p).toFixed(1) + '" cy="' + y + '" r="7" fill="' + c + '"/>' + tx22(W, y, x.a ? (x.p ? sg(x.p) : 'igual') : 'nuevo', 'end', 'style="fill:var(--ink);font-weight:700;font-size:13px"') +
        '<rect class="h22" tabindex="0" role="button" ' + F.at + '="' + esc(x.k) + '" x="0" y="' + (j * dy) + '" width="' + W + '" height="' + (dy - 2) + '"' + et21(x.k, 'últimos 7 días ' + pl20(x.b, 'nota', 'notas') + ', 7 anteriores ' + pl20(x.a, 'nota', 'notas')) + '/>';
    }).join(''));
  });
}
/* Cantidad frente a gravedad; el tamaño es el número de medios. */
function burbujas22(hs) {
  var F = filas22(), o = {}; hs.forEach(function (h) { var k = F.c(h), a = o[k] || (o[k] = { k: k, n: 0, g: 0, m: {} }); a.n++; if (h.crit >= 4) a.g++; h.rs.forEach(function (r) { a.m[r.src] = 1; }); });
  var l = Object.keys(o).map(function (k) { var a = o[k]; a.p = a.g / a.n * 100; a.md = Object.keys(a.m).length; return a; }).sort(function (a, b) { return b.md - a.md; }); if (!l.length) return vacio22();
  var mx = Math.max.apply(null, l.map(function (a) { return a.n; })), my = Math.max.apply(null, l.map(function (a) { return a.p; }).concat([4])), mm = l[0].md;
  return caja22('burbujas', 300, function (W, h) {
    var L = 46, B = 40, T0 = 30, px = paso22(mx * 1.12, W < 420 ? 3 : 5), py = paso22(my * 1.12, 4), tx = Math.ceil(mx * 1.08 / px) * px, ty = Math.min(100, Math.ceil(my * 1.08 / py) * py), X = function (v) { return L + 14 + (W - L - 34) * v / tx; }, Y = function (v) { return T0 + (h - T0 - B - 10) * (1 - v / ty); }, g = '', q;
    for (q = 0; q <= ty; q += py) g += '<line x1="' + L + '" x2="' + W + '" y1="' + Y(q) + '" y2="' + Y(q) + '" stroke="var(--line2)"/>' + tx22(L - 8, Y(q), fN(q) + ' %', 'end');
    for (q = 0; q <= tx; q += px) g += tx22(X(q), h - 28, fN(q), 'middle');
    g += tx22(W, h - 9, 'Noticias únicas', 'end') + tx22(0, 5, 'Noticias graves');
    var oc = [], bs = l.map(function (a) { return { a: a, x: X(a.n), y: Y(a.p), r: 6 + 16 * Math.sqrt(a.md / mm) }; }); bs.forEach(function (b) { oc.push([b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r, b]); });
    g += bs.map(function (b) { return '<circle tabindex="0" role="button" cx="' + b.x.toFixed(1) + '" cy="' + b.y.toFixed(1) + '" r="' + b.r.toFixed(1) + '" fill="' + F.col(b.a.k) + '" fill-opacity=".75" stroke="var(--panel)" stroke-width="2" ' + F.at + '="' + esc(b.a.k) + '"' + et21(b.a.k, pl20(b.a.n, 'noticia', 'noticias') + ', ' + fN(Math.round(b.a.p)) + ' % graves, ' + pl20(b.a.md, 'medio', 'medios')) + '/>'; }).join('');
    // El nombre va donde no tape otra burbuja; si no cabe, queda en la etiqueta al pasar por encima.
    g += bs.map(function (b) {
      var n = nom22(b.a.k), w = n.length * 6.9, c = [[b.x + b.r + 5, b.y, 'start'], [b.x - b.r - 5, b.y, 'end'], [b.x, b.y - b.r - 9, 'middle'], [b.x, b.y + b.r + 9, 'middle']], i, z;
      for (i = 0; i < 4; i++) { z = c[i]; var x0 = z[2] === 'start' ? z[0] : z[2] === 'end' ? z[0] - w : z[0] - w / 2, bx = [x0, z[1] - 8, x0 + w, z[1] + 8]; if (x0 < L || x0 + w > W || bx[1] < 10 || bx[3] > h - B + 4) continue; if (oc.some(function (k) { return k[4] !== b && bx[0] < k[2] && bx[2] > k[0] && bx[1] < k[3] && bx[3] > k[1]; })) continue; oc.push(bx); return tx22(z[0], z[1], n, z[2], 'pointer-events="none" style="fill:var(--ink);font-weight:600"'); }
      return '';
    }).join('');
    return svg22(W, h, 'Cantidad de noticias frente a porcentaje de noticias graves', g);
  });
}
function medios22() {
  var o = {}; porMedio22().forEach(function (h) { var v = {}; h.rs.forEach(function (r) { v[r.src] = 1; }); Object.keys(v).forEach(function (s) { o[s] = (o[s] || 0) + 1; }); });
  var l = top(o, 9), sel = S.f.med; sel.forEach(function (s) { if (!l.some(function (x) { return x[0] === s; })) l.push([s, o[s] || 0]); });
  return l.length ? '<div class="b21">' + l.map(function (x) { return barra21(x[0], x[1], Math.max(1, l[0][1]), 'var(--dat)', 'data-x22="med|' + esc(x[0]) + '"', sel.indexOf(x[0]) >= 0 ? 'on' : ''); }).join('') + '</div>' : vacio22();
}

VISTAS.hoy = (function (prev) {
  return function (X) {
    var html = prev.call(this, X), hs = unicas20(), i = html.indexOf('<div class="f321">'); if (i < 0) return html;
    var c = function (cl, t, s, h) { return '<section class="pz21 ' + cl + '"><h3>' + t + '</h3><p class="sb21">' + s + '</p>' + h + '</section>'; };
    var cc = cnt(sin22(false, 'cob'), cob22), cn = cnt(sin22(false, 'niv'), function (h) { return String(h.crit); }), sem = semanas22(), F = filas22(), que = F.t === 'tema' ? 'tema' : 'foco';
    var az = tonos22(['#35587A', '#5E92C0', '#A9CBEA', '#E9B872'], ['#CFE2F4', '#A5C8E8', '#74A7D4', '#4880B2']), ro = tonos22(['#35587A', '#5E92C0', '#E9B872', '#DF9A72', '#C9654F'], ['#DCE9F6', '#B3D0EA', '#EBC083', '#DF9A72', '#C9654F']);
    var mun = top(cnt(hs, function (h) { var l = lugar31(h); return l && l.ciu && l.ciu !== 'Sin ciudad' && l.ciu !== 'Sin dato' ? l.ciu + '|' + l.iso : ''; }), 10).filter(function (x) { return x[0]; }).slice(0, 9);
    // Hechos y cifras de la Policía solo responden a foco y departamento: con otro filtro se ocultan.
    var fijo = hay22() || S.f.mun || S.f.crit > 1 || S.f.q || S.f.tono !== 'Todos', el = focos21(), seg = !fijo && el.indexOf('Seguridad y paz') >= 0, amb = !fijo && el.indexOf('Ciencia y ambiente') >= 0;
    return html.slice(0, i) + '<div class="fi22">' +
      c('w6', 'Asuntos más frecuentes', 'El tamaño indica cuántas noticias hay, y al tocar uno o varios se filtra todo el tablero.', asuntos22()) +
      c('w3', 'Cuántos medios cuentan cada noticia', 'Lo normal es que la mayoría salga en un solo medio: son noticias locales o propias de ese medio. Las que cuentan varios medios son las de alcance nacional. Toca un trozo para filtrar.', dona22('cob', COB22.map(function (x, j) { return [x[0], x[1], cc[x[0]] || 0, az[j]]; }))) +
      c('w3', 'Qué tan graves son', 'Nivel de impacto según las palabras del titular.', dona22('niv', [1, 2, 3, 4, 5].map(function (n) { return [String(n), NIV22[n], cn[n] || 0, ro[n - 1]]; }))) +
      c(sem ? 'w7' : 'w12', 'A qué hora se publica cada ' + que, 'Notas ' + (S.f.h > 24 ? 'cada dos horas' : 'por hora') + ', y el color es más intenso cuando hay más.', calor22(hs)) +
      (sem ? c('w5', 'Esta semana frente a la anterior', 'Cuánto subieron o bajaron las notas en los últimos 7 días completos.', sem) : '') +
      c('w5', 'Cantidad frente a gravedad', 'Cada círculo es un ' + que + '; más grande, más medios lo cuentan.', burbujas22(hs)) +
      c('', 'Medios con más noticias', 'Toca uno o varios para ver solo lo que publican.', medios22()) +
      c('w3', 'Municipios con más noticias', S.f.dep ? 'En ' + esc(nomDep(S.f.dep)) + '.' : 'En todo el país.', mun.length ? '<div class="b21">' + mun.map(function (x) { var p = x[0].split('|'); return barra21(p[0], x[1], mun[0][1], 'var(--dat)', 'data-m19="' + esc(p[0]) + '" data-md19="' + esc(p[1]) + '"', S.f.mun === p[0] ? 'on' : ''); }).join('') + '</div>' : vacio22()) + '</div>' +
      (seg || amb ? '<div class="f321">' + (seg ? hechos21(SEG18, 'Hechos de seguridad') + '<section class="pz21 an21"><h3>Cifras oficiales de la Policía</h3><p class="sb21">Últimos 13 meses cerrados' + (S.f.dep ? ' en ' + esc(nomDep(S.f.dep)) : ' en el país') + '. La cifra es la del último mes.</p>' + policia20() + '</section>' : '') + (amb ? hechos21(AMB18, 'Hechos de ambiente') : '') + '</div>' : '');
  };
})(VISTAS.hoy);
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;

/* ---------------- ventana inicial ---------------- */
var ABRE22 = { hoy: 'Gráficos', resumen: 'Resúmenes', secop: 'Ofertas SECOP', secopres: 'Resumen SECOP', noticias: 'Noticias' };
// Quien entra sin cuenta guarda su radar en su propio navegador.
{
  try { var pg22 = JSON.parse(guarda22('rc_pref22') || 'null'); if (pg22 && Array.isArray(pg22.focos)) { pg22.focos = migrarFocos(pg22.focos); if (pg22.focos.length) { PREF = pg22; verMisTemas(); if (ABRE22[PREF.vista]) S.vista = PREF.vista; if (DEPTO[PREF.dep]) S.f.dep = PREF.dep; } } } catch (e) { /* preferencia dañada: se ignora */ }
}
abrirPerfil = function (primera) {
  if (primera && (PREF || guarda22('rc_pf22') === '1')) return;
  cerrarPerfil();
  var tm = PREF ? misTemas() : CATS.slice(), pf = PREF && PREF.perfil || '', dep = PREF && PREF.dep || '', vi = PREF && ABRE22[PREF.vista] ? PREF.vista : 'hoy', op = function (v, t, s) { return '<option value="' + v + '"' + (v === s ? ' selected' : '') + '>' + esc(t) + '</option>'; };
  var d = document.createElement('div'); d.id = 'perfil'; d.dataset.pf = pf;
  d.innerHTML = '<div class="pf22" role="dialog" aria-modal="true" aria-labelledby="mpT"><div class="ca22"><div><h3 id="mpT">Arma tu radar</h3><p>Elige un perfil y ajusta sus temas. Puedes cambiarlo cuando quieras en Personalizar.</p></div><button type="button" class="xx22" data-pcerrar="1" aria-label="Cerrar">×</button></div>' +
    '<div class="cu22"><h4>Perfil</h4><div class="pp22">' + PERFILES.map(function (p, i) { return '<button type="button" class="' + (pf === p[0] ? 'on' : '') + '" data-pf="' + i + '"><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + '</span></button>'; }).join('') + '</div>' +
    '<h4>Temas</h4><div class="te22">' + GRUPO_ORDEN.map(function (g) { return '<div><strong><i style="background:' + COLG[g] + '"></i>' + esc(g) + '</strong>' + GRUPOS[g].map(function (c) { return '<button type="button" class="' + (tm.indexOf(c) >= 0 ? 'on' : '') + '" aria-pressed="' + (tm.indexOf(c) >= 0) + '" data-pt="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>'; }).join('') + '</div>' +
    '<h4>Al abrir</h4><div class="op22"><label>Departamento<select class="sel" id="mpd">' + op('', 'Todo el país', dep) + Object.keys(DEPTO).sort(function (x, y) { return DEPTO[x].localeCompare(DEPTO[y]); }).map(function (k) { return op(k, DEPTO[k], dep); }).join('') + '</select></label><label>Pestaña<select class="sel" id="mpv">' + Object.keys(ABRE22).map(function (k) { return op(k, ABRE22[k], vi); }).join('') + '</select></label>' +
    '</div></div>' +
    '<div class="bo22"><button type="button" data-pcerrar="1">' + (primera ? 'Ver todo por ahora' : 'Cancelar') + '</button><button type="button" class="si22" data-pguardar="1">Guardar mi radar</button></div></div>';
  document.body.appendChild(d); document.body.style.overflow = 'hidden'; guarda22('rc_pf22', '1');
  requestAnimationFrame(function () { d.classList.add('abre'); }); var x = d.querySelector('[data-pf]'); if (x) x.focus({ preventScroll: true });
};
cerrarPerfil = (function (prev) { return function () { prev(); document.body.style.overflow = ''; }; })(cerrarPerfil);
guardarPerfil = (function () {
  return function () {
    var fo = $$('#perfil [data-pt].on').map(function (b) { return b.dataset.pt; }); if (!fo.length) { avisar('Elige al menos un tema'); return; }
    limpiar22(); S.f.dep = $('#mpd').value || null; S.f.mun = null;
    PREF = { focos: fo, palabras: [], perfil: $('#perfil').dataset.pf || '', dep: S.f.dep || '', vista: $('#mpv').value }; guarda22('rc_pref22', JSON.stringify(PREF));
    verMisTemas(); S.vista = PREF.vista; cerrarPerfil(); pintar(); window.scrollTo(0, 0); avisar('Listo, tu radar quedó guardado en este navegador.');
  };
})();
PERFILES.forEach(function (p) { if (!ABRE22[p[3]]) p[3] = 'hoy'; });
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#perfil [data-pf],#perfil [data-pt]'); if (b) setTimeout(function () { $$('#perfil [data-pt]').forEach(function (x) { x.setAttribute('aria-pressed', x.classList.contains('on')); }); }, 0); }, true);
// El botón de la hoja de filtros del celular cuenta noticias únicas, igual que las tarjetas.
DESPUES.push(function () { var f = $('#fver'); if (f && ['hoy', 'resumen', 'noticias'].indexOf(S.vista) >= 0) f.textContent = 'Ver ' + pl20(unicas20().length, 'noticia', 'noticias'); });
