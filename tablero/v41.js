/* ================= v1.1 · En vivo: lo que va llegando, minuto a minuto =================
   «Noticias» es la biblioteca: ordena por tema y por cuántos medios cuentan algo. «En vivo» es la fila de llegada, para
   quien necesita estar al tanto. Cada noticia sale una vez, a la hora en que se publicó primero, y no se mueve
   nada mientras la persona lee: lo nuevo espera en un botón. Lo que alguien sigue se guarda solo en su navegador. */
var L41 = { sabe: null, nuevas: {}, pausa: false, tope: 60, solo: '', sigo: [], avisos: false, avisadas: {}, tv: false, sinVer: 0, temas: [], modo: 'ver', mas: false };
(function () {
  try { var g = JSON.parse(localStorage.getItem('rn_sigo') || '{}'); L41.sigo = (g.l || []).filter(function (x) { return typeof x === 'string' && x.length > 1; }).slice(0, 15).map(lt); L41.avisos = !!g.a; L41.temas = (g.t || []).filter(function (c) { return CATS.indexOf(c) >= 0; }); L41.modo = g.m === 'no' ? 'no' : 'ver'; } catch (e) { /* sin guardado */ }
  if (!('Notification' in window) || Notification.permission !== 'granted') L41.avisos = false;
})();
TABS.splice(1, 0, ['vivo', 'En vivo']);
VISTA_NOM.vivo = 'En vivo'; ABRE22.vivo = 'En vivo';
LINEA37.noticias.v.splice(1, 0, 'vivo'); LINEA37.todo.v.splice(1, 0, 'vivo');
ICO.vivo = '<circle cx="12" cy="12" r="2.500"/><path d="M7.800 16.200a6 6 0 0 1 0-8.400M16.200 7.800a6 6 0 0 1 0 8.400M4.900 19.100a10 10 0 0 1 0-14.200M19.100 4.900a10 10 0 0 1 0 14.200"/>';

function guardar41() { try { localStorage.setItem('rn_sigo', JSON.stringify({ l: L41.sigo, a: L41.avisos, t: L41.temas, m: L41.modo })); } catch (e) { /* sin guardado */ } }
function clave41(r) { return r.src + '|' + r.t; }
/* Busca en el titular y en el lugar del hecho, por comienzo de palabra: «eps» no debe encontrar «reposición». */
function habla41(t, r) { var x = ' ' + normT(r.t + ' ' + lugarDe20(r)).replace(/[^a-z0-9ñ]+/g, ' '); return normT(t).split(/[^a-z0-9ñ]+/).filter(Boolean).every(function (w) { return x.indexOf(' ' + w) >= 0; }); }
function sigue41(r) { for (var i = 0; i < L41.sigo.length; i++) if (habla41(L41.sigo[i], r)) return L41.sigo[i]; return ''; }
function delHilo41(h, t) { return h.rs.some(function (r) { return habla41(t, r); }); }
/* Qué llegó desde la última vez. La primera carga no cuenta como novedad. */
function llegadas41() {
  if (S.rango35) return;
  var ya = L41.sabe, hoy = {}, n = [];
  S.rows.forEach(function (r) { var k = clave41(r); if (!ya || !ya[k]) { if (ya && now() - r.ts < 6 * H) n.push(r); } hoy[k] = 1; });
  // Al entrar por la copia rápida, lo que completa la API un instante después tampoco es novedad.
  if (!ya || Date.now() - L41.desde < 6000) { L41.sabe = hoy; L41.desde = L41.desde || Date.now(); return; }
  if (!n.length) return;
  L41.sabe = hoy;
  n.forEach(function (r) { L41.nuevas[clave41(r)] = Date.now(); });
  if (document.hidden) { L41.sinVer += n.length; titulo41(); }
  if (L41.avisos) n.filter(sigue41).slice(0, 3).forEach(function (r) { var k = clave41(r); if (L41.avisadas[k]) return; L41.avisadas[k] = 1; try { var a = new Notification('Sobre ' + sigue41(r), { body: r.t + '\n' + r.src, tag: k }); a.onclick = function () { window.focus(); if (url20(r)) window.open(url20(r), '_blank', 'noopener'); }; } catch (e) { /* algunos celulares no lo permiten */ } });
}
function titulo41() { document.title = (L41.sinVer ? '(' + (L41.sinVer > 99 ? '99+' : L41.sinVer) + ') ' : '') + 'Radar Noticias Colombia'; }
function tramo41(ts) {
  var m = (now() - ts) / 6e4; if (m < 15) return 'Hace un momento'; if (m < 60) return 'En la última hora';
  var h = hhmm(ts).slice(0, 2), ayer = bog35(ts) !== bog35(now()); return (ayer ? 'Ayer, d' : 'D') + 'e ' + h + ':00 a ' + pad((+h + 1) % 24) + ':00';
}
function pulso41(hs) {
  var t = now(), c = [], i; for (i = 0; i < 18; i++) c.push(0);
  notas20(hs).forEach(function (r) { var k = 17 - Math.floor((t - r.ts) / 6e5); if (k >= 0 && k < 18) c[k]++; });
  var mx = Math.max.apply(null, c.concat([1]));
  return '<div class="pu41" role="img" aria-label="Publicaciones cada diez minutos en las últimas tres horas">' + c.map(function (v, k) { var f = t - (17 - k) * 6e5; return '<i style="height:' + Math.max(6, v / mx * 100).toFixed(0) + '%"' + et21(hhmm(f - 6e5) + ' a ' + hhmm(f), pl20(v, 'publicación', 'publicaciones')) + '></i>'; }).join('') + '</div><div class="pe41"><span>hace 3 horas</span><span>ahora</span></div>';
}
/* Temas que cada persona quiere ver o no. Es solo de En vivo y se guarda en su navegador; sin elegir nada se ve todo. */
function pasa41(h) { return !L41.temas.length || (L41.temas.indexOf(h.r.cat) >= 0) === (L41.modo === 'ver'); }
function temas41(n) {
  var no = L41.modo === 'no', sel = L41.temas, gr = Object.keys(CATALOGO.grupos), chip = function (k, t, c, st, es) {
    return '<button type="button" data-t41="' + esc(k) + '" aria-pressed="' + (st === 2 ? 'true' : st ? 'mixed' : 'false') + '" class="' + (st === 2 ? 'on' : st ? 'me' : '') + (es ? ' es' : '') + '"><i style="background:' + c + '"></i>' + esc(t) + '</button>';
  };
  var est = function (cs) { var k = cs.filter(function (c) { return sel.indexOf(c) >= 0; }).length; return !k ? 0 : k === cs.length ? 2 : 1; };
  return '<div class="te41' + (no ? ' no' : '') + '"><div class="tm41"><div class="sg45" role="group" aria-label="Qué hacer con los temas que elijas"><button type="button" data-m41="ver" aria-pressed="' + !no + '" class="' + (no ? '' : 'on') + '">Quiero ver</button><button type="button" data-m41="no" aria-pressed="' + no + '" class="' + (no ? 'on' : '') + '">No quiero ver</button></div>' +
    '<p>' + (sel.length ? fN(n) + ' noticias en 24 horas. <button type="button" data-t41="*">Ver todos los temas</button>' : no ? 'Toca los temas que quieres ocultar.' : 'Toca los temas que te interesan. Ahora ves todos.') + '</p><button type="button" class="dt41" data-t41="+" aria-expanded="' + L41.mas + '">' + (L41.mas ? 'Menos detalle' : 'Más temas') + '</button></div>' +
    '<div class="ch41">' + (L41.mas ? CATS.slice().sort(function (a, b) { return gr.indexOf(GRUPO_DE[a]) - gr.indexOf(GRUPO_DE[b]); }).map(function (c) { return chip('c:' + c, c, COLG[GRUPO_DE[c]], est([c]), 1); }) : gr.map(function (g) { return chip('g:' + g, g, COLG[g], est(CATALOGO.grupos[g])); })).join('') +
    '</div></div>';
}
function fila41(h) {
  var r = h.r, u = url20(r), l = lugarDe20(r), s = L41.sigo.filter(function (t) { return delHilo41(h, t); })[0], nu = h.rs.some(function (x) { return Date.now() - (L41.nuevas[clave41(x)] || 0) < 90e3; }), g = GRUPO_DE[r.cat] || 'Otros temas', f = fotoDe(h);
  return '<li class="' + (nu ? 'nu41 ' : '') + (s ? 'si41' : '') + '" style="--c:' + (COLG[g] || '#AAB4BF') + '"><time>' + hhmm(h.t0) + '</time><div>' +
    (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : '<b>' + esc(r.t) + '</b>') +
    '<small><span class="tc41"><i></i>' + esc(corto(r.cat)) + '</span>' + esc(r.src) + (h.medios > 1 ? ' y ' + (h.medios === 2 ? 'otro medio' : fN(h.medios - 1) + ' medios más') : '') + (l ? ', ' + esc(l) : '') + (h.crit >= 4 ? ' <em class="gr41">Grave</em>' : '') + (s ? ' <em class="sg41">' + esc(s) + '</em>' : '') + '</small></div>' +
    '<span class="fo45" aria-hidden="true">' + icoG(g, 'ic45') + (f ? '<img src="' + esc(f.img) + '" alt="" title="Foto: ' + esc(f.r && f.r.src || r.src) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-quitar="1">' : '') + '</span></li>';
}
VISTAS.vivo = function () {
  var f0 = S.f.h, todas; if (f0 < 24) S.f.h = 24;
  try { todas = unicas20(); } finally { S.f.h = f0; }
  todas = todas.filter(pasa41).sort(function (a, b) { return b.t0 - a.t0; });
  var solo = L41.solo && (L41.solo === '*' ? L41.sigo : [L41.solo]), ver = solo ? todas.filter(function (h) { return solo.some(function (t) { return delHilo41(h, t); }); }) : todas;
  // Mientras se lee más abajo, o en pausa, lo que llega no empuja la lista: se anuncia y espera.
  var leyendo = L41.pausa || !L41.tv && window.scrollY > 260, esp = 0;
  if (leyendo && L41.vistas) { var v = L41.vistas; ver = ver.filter(function (h) { var ok = h.rs.some(function (r) { return v[clave41(r)]; }); if (!ok) esp++; return ok; }); }
  else { L41.vistas = {}; todas.forEach(function (h) { h.rs.forEach(function (r) { L41.vistas[clave41(r)] = 1; }); }); }
  L41.espera = esp;
  var hora = notas20(todas).filter(function (r) { return now() - r.ts < H; }).length, ult = todas.length ? Math.max.apply(null, todas.slice(0, 40).map(function (h) { return h.t0; })) : 0, lista = '', tr = '';
  ver.slice(0, L41.tv ? 9 : L41.tope).forEach(function (h) { var t = tramo41(h.t0); if (t !== tr) { lista += (tr ? '</ol>' : '') + '<h3 class="tr41">' + t + '</h3><ol class="li41">'; tr = t; } lista += fila41(h); });
  lista += tr ? '</ol>' : '<p class="va41">' + (solo ? 'En las últimas 24 horas no ha salido nada sobre ' + esc(L41.solo === '*' ? 'lo que sigues' : L41.solo) + '. Si aparece, lo verás aquí.' : (L41.temas.length ? 'Con los temas que elegiste no hay noticias en las últimas 24 horas.' : 'No hay noticias con estos filtros.')) + '</p>';
  var crece = todas.filter(function (h) { return h.medios > 1 && h.rs.filter(function (r) { return now() - r.ts < 2 * H; }).length > 1; }).map(function (h) { return [h, h.rs.filter(function (r) { return now() - r.ts < 2 * H; }).length]; })
    // Las cuatro que más pesan: cuántos medios la están publicando ahora, cuántos la cuentan en total y si el hecho es grave.
    .sort(function (a, b) { var p = function (x) { return x[1] * 2 + x[0].medios + (x[0].crit >= 4 ? 4 : 0); }; return p(b) - p(a); }).slice(0, 4);
  var bt = function (id, on, a, b) { return '<button type="button" data-b41="' + id + '" aria-pressed="' + !!on + '" class="' + (on ? 'on' : '') + '">' + (on ? b : a) + '</button>'; };
  var sg = L41.sigo.map(function (t) { var hs = todas.filter(function (h) { return delHilo41(h, t); }); return '<li><button type="button" data-s41="' + esc(t) + '" class="' + (L41.solo === t ? 'on' : '') + '" aria-pressed="' + (L41.solo === t) + '"><b>' + esc(t) + '</b><span>' + (hs.length ? pl20(hs.length, 'noticia', 'noticias') + ', la última ' + haceTxt(hs[0].t0) : 'Nada en 24 horas') + '</span></button><button type="button" class="x41" data-x41="' + esc(t) + '" aria-label="Dejar de seguir ' + esc(t) + '">×</button></li>'; }).join('');
  return '<div class="h37 h41"><div><h1>En vivo</h1><p>' + (ult ? 'La última noticia salió <b data-h41="' + ult + '">' + haceTxt(ult) + '</b>. En la última hora hubo <b>' + fN(hora) + '</b> publicaciones.' : 'Esperando noticias.') + '</p></div>' +
    '<div class="bo41">' + bt('pausa', L41.pausa, 'Pausar', 'Seguir en vivo') + bt('tv', L41.tv, 'Pantalla completa', 'Salir') + '</div></div>' +
    '<div class="re41"><b>' + (L41.pausa ? 'En pausa' : 'En vivo') + '</b><time id="rj41">' + hhmm(now()) + '</time></div>' +
    temas41(todas.length) + '<div class="g41"><section class="pz21 co41" aria-live="off"><button type="button" class="ll41" data-b41="ver"' + (esp ? '' : ' hidden') + '>' + (esp === 1 ? '1 noticia nueva' : fN(esp) + ' noticias nuevas') + '</button>' +
    (solo ? '<div class="fi41">Solo ' + esc(L41.solo === '*' ? 'lo que sigues' : L41.solo) + ' <button type="button" class="q37" data-s41="">Ver todo</button></div>' : '') + lista +
    (!L41.tv && ver.length > L41.tope ? '<button type="button" class="ma41" data-b41="mas">Ver anteriores</button>' : '') + '</section><aside>' +
    '<section class="pz21 lq41"><h3>Lo que sigues</h3><p class="sb21">Una empresa, una persona, un lugar o un tema. Se guarda solo en este navegador.</p><form id="fo41"><input id="q41" maxlength="50" autocomplete="off" placeholder="Sigue algo: Ecopetrol, Soacha…" aria-label="Qué quieres seguir"><button type="submit">Seguir</button></form>' +
    (sg ? '<ul>' + sg + '</ul>' : '') + (L41.sigo.length ? '<div class="pi41">' + (L41.sigo.length > 1 ? '<button type="button" class="q37" data-s41="*">' + (L41.solo === '*' ? 'Viendo solo lo que sigues' : 'Ver solo lo que sigues') + '</button>' : '') + ('Notification' in window ? '<button type="button" class="q37" data-b41="avisos">' + (L41.avisos ? 'Quitar avisos' : 'Avisarme cuando salga algo') + '</button>' : '') + '</div>' + (L41.avisos ? '<p class="sb21 no41">Los avisos llegan mientras esta pestaña siga abierta.</p>' : '') : '') + '</section>' +
    (crece.length ? '<section class="pz21 cr41"><h3>Lo que más se está contando</h3><p class="sb21">Lo de mayor impacto en las últimas 2 horas.</p><ol class="l37">' + crece.map(function (x) { var u = url20(x[0].r); return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' : '<span>') + esc(x[0].r.t) + (u ? '</a>' : '</span>') + '<small>' + fN(x[0].medios) + ' medios, desde ' + (Math.floor((now() - 5 * H) / 864e5) === Math.floor((x[0].t0 - 5 * H) / 864e5) ? 'las ' : Math.floor((now() - 5 * H) / 864e5) - Math.floor((x[0].t0 - 5 * H) / 864e5) === 1 ? 'ayer a las ' : 'hace dos días, a las ') + hhmm(x[0].t0) + '</small></li>'; }).join('') + '</ol></section>' : '') +
    '<section class="pz21 ri45"><h3>Ritmo de las últimas 3 horas</h3>' + pulso41(todas) + '</section></aside></div>';
};
/* Al cambiar de temas la lista empieza de nuevo; la fila de temas conserva el foco y el punto donde iba. */
function cambia41(b, d) {
  var c = document.querySelector('.ch41'), x = c ? c.scrollLeft : 0, v = b.dataset[d];
  L41.tope = 60; L41.vistas = null; pintar(); c = document.querySelector('.ch41'); if (c) c.scrollLeft = v === '+' ? 0 : x;
  var n = $$('[data-' + d + ']').filter(function (e) { return e.dataset[d] === v; })[0]; if (n) n.focus({ preventScroll: true });
}
function tv41(on) {
  L41.tv = on; document.body.classList.toggle('tv41', on);
  try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () { /* se queda en la ventana */ }); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(function () { /* ya salió */ }); } catch (e) { /* sin pantalla completa */ }
  window.scrollTo(0, 0); pintar();
}
(function () {
  var st = document.createElement('style');
  st.textContent = 'body[data-v="vivo"] .pe37{display:none}.h41{align-items:center;flex-wrap:wrap}.bo41{display:flex;gap:8px;flex:none}.bo41 button,.ma41{border:0;border-radius:12px;background:var(--panel);color:var(--ink);font:600 14px var(--sans);height:42px;padding:0 17px;cursor:pointer}.bo41 button:hover,.ma41:hover{background:var(--panel2)}.bo41 button.on{background:#A5C8E8;color:#1D2B3A}.bo41 button:focus-visible,.g41 button:focus-visible,.li41 a:focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '.g41{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(290px,1fr);gap:16px;align-items:start}.g41 .pz21{margin:0 0 16px}.g41 aside{position:sticky;top:82px}.co41{min-height:60vh;padding-top:8px!important}' +
    '.tr41{margin:18px 0 4px!important;font:600 13.5px var(--sans)!important;letter-spacing:0!important;color:var(--dim)}.li41{list-style:none;margin:0;padding:0}.li41 li{display:grid;grid-template-columns:46px minmax(0,1fr) 78px;gap:0 14px;padding:11px 10px;margin:0 -10px;border-radius:12px;align-items:start}.li41 li+li{margin-top:1px}.li41 li:hover{background:var(--panel2)}' +
    '.li41 time{font:500 14px/1.5 var(--sans);color:var(--dim);font-variant-numeric:tabular-nums}.tc41{display:inline-flex;align-items:center;gap:6px;margin-right:9px;font-weight:600;color:var(--mute)}.tc41 i{width:8px;height:8px;border-radius:50%;background:var(--c);flex:none}.fo45{position:relative;display:grid;place-items:center;width:78px;height:54px;border-radius:11px;overflow:hidden;background:color-mix(in srgb,var(--c) 16%,var(--panel));align-self:center}.fo45 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.fo45 .ic45{width:22px;height:22px;color:var(--c);stroke:var(--c);opacity:.75}.te41{margin:0 0 16px}.tm41{display:flex;align-items:center;gap:8px 16px;flex-wrap:wrap;margin-bottom:10px}.tm41 p{margin:0;font:400 14px/1.45 var(--sans);color:var(--dim)}.tm41 p button{all:unset;cursor:pointer;color:var(--acc);font-weight:600}.tm41 p button:focus-visible,.te41 button:focus-visible{outline:2px solid var(--acc);outline-offset:2px;border-radius:8px}.sg45{display:flex;background:var(--panel);border-radius:12px;padding:3px}.sg45 button{border:0;background:none;border-radius:10px;height:34px;padding:0 14px;font:600 13.5px var(--sans);color:var(--dim);cursor:pointer}.sg45 button.on{background:var(--lado);color:var(--ink)}body:not(.light) .sg45 button.on{background:var(--line2)}.ch41{display:flex;flex-wrap:wrap;gap:8px}.ch41 button{display:inline-flex;align-items:center;gap:8px;flex:none;border:0;border-radius:12px;height:38px;padding:0 14px;background:var(--panel);color:var(--ink);font:600 13.5px var(--sans);cursor:pointer;white-space:nowrap}.ch41 button:hover{background:var(--panel2)}.ch41 i{width:9px;height:9px;border-radius:50%;flex:none}.ch41 .on{background:#A5C8E8!important;color:#1D2B3A}.ch41 .me{box-shadow:inset 0 0 0 2px #A5C8E8}.te41.no .ch41 .on{background:var(--panel2)!important;color:var(--dim);text-decoration:line-through}.te41.no .ch41 .on i{opacity:.35}.dt41{border:0;background:none;margin-left:auto;padding:8px 4px;color:var(--acc);font:600 13.5px var(--sans);cursor:pointer}.cr41 .l37 a,.cr41 .l37 li>span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.g41 aside.de45{max-height:calc(100vh - 98px);overflow-y:auto;scrollbar-width:thin}.li41 a,.li41 div>b{font:600 15.5px/1.42 var(--sans);color:var(--ink);text-decoration:none;overflow-wrap:anywhere}.li41 a:hover{color:var(--acc);text-decoration:underline}.li41 small{display:block;margin-top:2px;font:400 13.5px/1.45 var(--sans);color:var(--dim)}' +
    '.gr41,.sg41{font-style:normal;font-weight:600;font-size:12.5px;border-radius:7px;padding:1px 7px;margin-left:4px;white-space:nowrap}.gr41{color:var(--ale);background:rgba(208,110,90,.12)}.sg41{color:var(--ladoh);background:var(--lado)}body:not(.light) .sg41{background:var(--line2)}.li41 .si41{background:rgba(var(--accrgb),.08)}' +
    '.nu41{animation:llega41 .5s ease-out,luz41 12s ease-out}@keyframes llega41{from{opacity:0;transform:translateY(-10px)}}@keyframes luz41{0%,35%{background:var(--lado)}100%{background:transparent}}body:not(.light) .nu41{animation-name:llega41,luz41n}@keyframes luz41n{0%,35%{background:var(--line2)}100%{background:transparent}}' +
    '.ll41{position:sticky;top:78px;z-index:5;display:block;margin:8px auto 0;border:0;border-radius:20px;background:#3E78AB;color:#fff;font:600 14px var(--sans);padding:10px 20px;cursor:pointer;box-shadow:0 10px 24px -10px rgba(29,43,58,.5)}.ll41[hidden]{display:none}.fi41{display:flex;gap:12px;align-items:baseline;margin:12px 0 0;font:600 14.5px var(--sans);color:var(--ink)}.fi41 .q37,.pi41 .q37{margin:0}.ma41{display:block;margin:18px auto 4px;background:var(--panel2)}.va41{margin:26px 0;font:400 15px/1.5 var(--sans);color:var(--mute)}' +
    '.lq41 form{display:flex;gap:6px;margin:12px 0 0}.lq41 input{flex:1;min-width:0;height:42px;border:0;border-radius:12px;background:var(--panel2);color:var(--ink);font:500 14.5px var(--sans);padding:0 13px}.lq41 form button{border:0;border-radius:12px;background:#3E78AB;color:#fff;font:600 14px var(--sans);padding:0 16px;cursor:pointer}.lq41 ul{list-style:none;margin:12px 0 0;padding:0}.lq41 li{display:flex;align-items:center;border-radius:12px}.lq41 li:hover{background:var(--panel2)}.lq41 li button:first-child{all:unset;flex:1;min-width:0;cursor:pointer;padding:9px 11px;border-radius:12px}.lq41 li button.on{background:var(--lado)}body:not(.light) .lq41 li button.on{background:var(--line2)}.lq41 li b{display:block;font:600 14.5px var(--sans);color:var(--ink);overflow-wrap:anywhere}.lq41 li span{font:400 13px var(--sans);color:var(--dim)}.x41{border:0;background:none;color:var(--dim);font:400 20px/1 var(--sans);width:38px;height:38px;cursor:pointer}.pi41{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:12px}.no41{margin:8px 0 0!important}' +
    '.pu41{display:flex;align-items:flex-end;gap:3px;height:64px;margin-top:14px}.pu41 i{flex:1;border-radius:4px 4px 0 0;background:var(--cal)}.pu41 i:last-child{background:var(--ale)}.ri45[hidden]{display:none}.pe41{display:flex;justify-content:space-between;margin-top:6px;font:400 12.5px var(--sans);color:var(--dim)}.re41{display:none}' +
    // Pantalla completa: para dejarla en un televisor de la oficina
    'body.tv41{padding-left:0!important}.tv41 .te41,.tv41 .la37,.tv41 .top,.tv41 #bnav,.tv41 .pie21,.tv41 #barra,.tv41 .lq41,.tv41 .avd20{display:none!important}.tv41 .cuerpo{margin:0!important;max-width:none!important;padding:3vh 3vw!important}.tv41 #app{padding-left:0!important;margin-left:0!important;grid-template-columns:minmax(0,1fr)!important}.tv41 .h41 p{display:none}.tv41 .h41{margin:0}.tv41 .h41 h1{display:none}.tv41 .bo41{margin-left:auto;opacity:.35;transition:opacity .2s}.tv41 .bo41:hover,.tv41 .bo41:focus-within{opacity:1}.tv41 .re41{display:flex;align-items:baseline;gap:22px;margin:-42px 0 2.4vh}.tv41 .re41 b{font:650 clamp(26px,2.6vw,54px)/1 var(--disp);color:var(--ink)}.tv41 .re41 time{font:500 clamp(24px,2.3vw,48px)/1 var(--disp);color:var(--dim);font-variant-numeric:tabular-nums}.tv41 .li41 a,.tv41 .li41 div>b{font-size:clamp(18px,1.55vw,34px);line-height:1.32}.tv41 .li41 small{font-size:clamp(14px,1.05vw,22px)}.tv41 .li41 time{font-size:clamp(16px,1.35vw,28px)}.tv41 .li41 li{grid-template-columns:clamp(54px,4.6vw,100px) minmax(0,1fr) clamp(84px,6.4vw,150px);padding:1.15vh 10px}.tv41 .fo45{width:100%;height:auto;aspect-ratio:3/2}.tv41 .g41 aside{top:0}.tv41 .co41{min-height:0}' +
    '@media (max-width:1100px){.g41{grid-template-columns:minmax(0,1fr)}.g41 aside{position:static;display:contents}.g41 .lq41{order:-1}}@media (max-width:999px){.g41{gap:0}.lq41{padding:10px!important;margin-bottom:12px!important}.lq41 h3,.lq41 .sb21:not(.no41){display:none}.lq41 form{margin:0}.lq41 ul{margin-top:6px}.pi41{margin:8px 4px 2px}.h41{flex-wrap:nowrap!important;align-items:flex-start!important}.bo41 [data-b41=tv]{display:none}.tv41 .bo41 [data-b41=tv]{display:block}.bo41 button{height:44px}.tm41 p{flex:1;font-size:13.5px}.tm41{gap:6px 12px}.dt41{white-space:nowrap}.co41{padding-left:14px!important;padding-right:14px!important}.li41 li{grid-template-columns:42px minmax(0,1fr) 74px;gap:0 10px}.fo45{width:74px;height:74px;align-self:start;margin-top:2px}.tc41{display:flex;margin:0 0 1px}.sg45{width:100%}.sg45 button{flex:1;height:40px}.ch41{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px}.ch41::-webkit-scrollbar{display:none}.ch41 button{height:42px}.te41{margin-bottom:12px}.li41 a,.li41 div>b{font-size:16px}.lq41 input{font-size:16px;height:46px}.ll41{top:66px}#bnav{overflow-x:auto;scrollbar-width:none}#bnav::-webkit-scrollbar{display:none}#bnav button{flex:1 0 58px!important;min-width:58px}.tv41 .re41{margin:0 0 14px}.tv41 .h41{position:fixed;right:14px;top:12px;z-index:9}.tv41 .h41 .bo41{width:auto}.tv41 [data-b41=pausa]{display:none}}@media (prefers-reduced-motion:reduce){.nu41{animation:none}}';
  document.head.appendChild(st);
  var pi = pintar;
  pintar = function () {
    if (S.cargado) llegadas41();
    if (S.vista === 'vivo' && S.rango35) salir35();
    // La vista se redibuja al llegar algo: lo que la persona está escribiendo no se pierde.
    var q = document.getElementById('q41'), t = q && q.value, foco = q && document.activeElement === q, r = pi.apply(this, arguments), n = document.getElementById('q41');
    if (n && t) n.value = t; if (n && foco) { n.focus({ preventScroll: true }); n.setSelectionRange(n.value.length, n.value.length); }
    if (S.vista !== 'vivo' && L41.tv) tv41(false);
    return r;
  };
  // El costado cabe entero en la pantalla: si no alcanza, sale la noticia que menos pesa, nunca una cortada.
  function cabe45() {
    var a = document.querySelector('.g41 aside'); if (S.vista !== 'vivo' || !a) return;
    a.classList.remove('de45'); var l = $$('.cr41 .l37>li'), alto = innerHeight - (L41.tv ? 40 : 98); var ri = a.querySelector('.ri45'); l.forEach(function (x) { x.hidden = false; }); ri.hidden = false;
    if (innerWidth <= 1100) return;
    // Primero cede el gráfico de ritmo; las noticias solo salen si todavía no alcanza.
    if (l.length && a.scrollHeight > alto) ri.hidden = true;
    for (var i = l.length - 1; i > 0 && a.scrollHeight > alto; i--) l[i].hidden = true;
    if (a.scrollHeight > alto) a.classList.add('de45');
  }
  var tc = 0; window.addEventListener('resize', function () { clearTimeout(tc); tc = setTimeout(cabe45, 150); });
  DESPUES.push(cabe45);
  DESPUES.push(function () {
    var b = document.querySelector('#bnav [data-tab="vivo"] span'); if (b) b.textContent = 'En vivo';
    var on = document.querySelector('#bnav button.on'), nav = document.getElementById('bnav'); if (on && nav && nav.scrollWidth > nav.clientWidth && L41.nav !== S.vista) { L41.nav = S.vista; nav.scrollLeft = on.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2; }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'fo41') return; e.preventDefault();
    var i = document.getElementById('q41'), t = lt(i.value).trim().replace(/\s+/g, ' ');
    if (t.length < 3) { avisar('Escribe al menos tres letras'); return; }
    if (L41.sigo.length >= 15) { avisar('Puedes seguir hasta 15. Quita uno para agregar otro.'); return; }
    if (!L41.sigo.some(function (x) { return normT(x) === normT(t); })) { L41.sigo.push(t); guardar41(); }
    i.value = ''; pintar();
  });
  document.addEventListener('click', function (e) {
    var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('[data-x41]'))) { L41.sigo = L41.sigo.filter(function (x) { return x !== b.dataset.x41; }); if (L41.solo === b.dataset.x41 || !L41.sigo.length) L41.solo = ''; guardar41(); pintar(); return; }
    if ((b = t.closest('[data-s41]'))) { L41.solo = L41.solo === b.dataset.s41 ? '' : b.dataset.s41; L41.tope = 60; L41.vistas = null; pintar(); return; }
    if ((b = t.closest('[data-m41]'))) { L41.modo = b.dataset.m41; guardar41(); cambia41(b, 'm41'); return; }
    if ((b = t.closest('[data-t41]'))) {
      var k = b.dataset.t41;
      if (k === '+') L41.mas = !L41.mas; else if (k === '*') L41.temas = []; else {
        var cs = k.charAt(0) === 'g' ? CATALOGO.grupos[k.slice(2)] : [k.slice(2)], ya = cs.every(function (c) { return L41.temas.indexOf(c) >= 0; });
        L41.temas = L41.temas.filter(function (c) { return cs.indexOf(c) < 0; }); if (!ya) L41.temas = L41.temas.concat(cs);
        if (L41.temas.length === CATS.length) L41.temas = [];
      }
      guardar41(); cambia41(b, 't41'); return;
    }
    if (!(b = t.closest('[data-b41]'))) return;
    var q = b.dataset.b41;
    if (q === 'pausa') { L41.pausa = !L41.pausa; if (!L41.pausa) window.scrollTo(0, 0); pintar(); }
    else if (q === 'ver') { L41.pausa = false; window.scrollTo(0, 0); pintar(); }
    else if (q === 'mas') { L41.tope += 60; pintar(); }
    else if (q === 'tv') tv41(!L41.tv);
    else if (q === 'avisos') {
      if (L41.avisos) { L41.avisos = false; guardar41(); pintar(); return; }
      Promise.resolve(Notification.requestPermission()).then(function (p) { L41.avisos = p === 'granted'; guardar41(); pintar(); if (p !== 'granted') avisar('Tu navegador tiene bloqueados los avisos para este sitio'); });
    }
  });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && L41.tv) tv41(false); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { L41.sinVer = 0; titulo41(); } });
  // Los minutos corren solos. Con avisos encendidos se sigue consultando, más despacio, aunque la pestaña esté detrás.
  setInterval(function () {
    if (S.vista === 'vivo') { $$('[data-h41]').forEach(function (x) { x.textContent = haceTxt(+x.dataset.h41); }); var r = document.getElementById('rj41'); if (r) r.textContent = hhmm(now()); }
    if (document.hidden && L41.avisos && L41.sigo.length && Date.now() - (S.ultRef || 0) > 170e3) refrescar();
  }, 20e3);
})();
