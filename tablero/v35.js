/* ---------- v0.69: fechas pasadas y una sola cifra de notas por día ----------
   1. Fechas: el periodo ya no se queda en 48 horas. «Fechas» abre un desde y un hasta; los días cerrados llegan
      del archivo diario (hoja ARCHIVO, acción «archivo») y hoy y ayer, de las noticias en vivo. Todo el tablero,
      el buscador incluido, trabaja sobre esas fechas. Hasta 31 días por consulta. Tocar 6, 12, 24 o 48 h vuelve al vivo.
   2. Notas por día: el gráfico usa NOTAS_DIA (acción «cifras»), que cuenta todas las notas guardadas. Es la misma
      cifra que muestra la hoja de vida. El pronóstico sale de la muestra diaria y se lleva a la escala de las notas
      reales con la proporción de los últimos 14 días que tienen las dos cifras. */

var A35 = { dias: null, gz: {}, vivo: null, cif: null, cifT: 0, abierto: false };
var MAX_DIAS35 = 31;

function bog35(ts) { return new Date(ts - 5 * H).toISOString().slice(0, 10); }
function iniDia35(d) { var p = d.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) + 5 * H; }
function masDias35(d, n) { return bog35(iniDia35(d) + n * 24 * H + H); }
// El año solo se dice cuando no es el que corre: en 2027, «28 de diciembre de 2026».
function largo35(d) { var p = String(d).split('-'); return Number(p[2]) + ' de ' + MESES[Number(p[1]) - 1] + (p[0] !== bog35(Date.now()).slice(0, 4) ? ' de ' + p[0] : ''); }
function rangoTxt35() {
  var r = S.rango35; if (!r) return '';
  if (r[0] === r[1]) return 'el ' + largo35(r[0]);
  var a = r[0].split('-'), b = r[1].split('-');
  return 'del ' + (a[1] === b[1] && a[0] === b[0] ? Number(a[2]) : largo35(r[0])) + ' al ' + largo35(r[1]);
}

/* El reloj del tablero se detiene al final de las fechas elegidas: todo lo que cuenta «las últimas N horas» cuenta ese rango. */
var nowVivo35 = now;
now = function () { return S.fin35 || nowVivo35(); };
var periodoTxtVivo35 = periodoTxt;
periodoTxt = function (h) { return S.rango35 ? (S.rango35[0] === S.rango35[1] ? rangoTxt35() : 'los días ' + rangoTxt35()) : periodoTxtVivo35(h); };
var periodo21Vivo35 = periodo21;
periodo21 = function () { return S.rango35 ? 'fechas ' + rangoTxt35() : periodo21Vivo35(); };
// Mientras se miran fechas pasadas no entra nada en vivo; al volver, se recarga lo reciente.
var refrescarVivo35 = refrescar;
refrescar = function () { return S.rango35 ? Promise.resolve() : refrescarVivo35(); };

function listaDias35() {
  if (A35.dias) return Promise.resolve(A35.dias);
  // Los días viejos viven en GitHub (v51) y los últimos, en la hoja: la lista es la suma de los dos.
  var hoja = api('archivo').then(function (j) { return j && j.ok && j.dias ? j.dias.map(function (x) { return x[0]; }) : []; });
  return Promise.all([indice51(), hoja.catch(function () { return []; })]).then(function (r) {
    var o = {}; Object.keys((r[0] || {}).dias || {}).concat(r[1]).forEach(function (d) { o[d] = 1; });
    var l = Object.keys(o).sort(); if (l.length) A35.dias = l; return l;
  });
}
function traerDia35(d) {
  if (A35.gz[d]) return Promise.resolve(A35.gz[d]);
  var hoja = function () {
    return api('archivo', { dia: d }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || 'No se pudo leer el archivo');
      if (!j.gz) throw new Error('Ese día no está disponible en este momento');
      return desempacar(j.gz);
    });
  };
  return indice51().then(function (i) { return i && i.dias && i.dias[d] ? dia51(d).catch(hoja) : hoja(); }).then(function (f) { var o = f.map(toObj); A35.gz[d] = o; return o; });
}

function verFechas35(d1, d2) {
  if (d1 > d2) { var x = d1; d1 = d2; d2 = x; }
  var hoy = bog35(nowVivo35()), dias = [];
  if (d2 > hoy) d2 = hoy;
  for (var d = d1; d <= d2 && dias.length < MAX_DIAS35; d = masDias35(d, 1)) dias.push(d);
  if (!dias.length) return Promise.resolve();
  d2 = dias[dias.length - 1];
  // Lo de hoy y ayer sale del vivo de 96 horas, que trae los días completos aunque todavía no estén archivados.
  return asegurar(48).then(listaDias35).then(function (arch) {
    if (!A35.vivo) A35.vivo = { rows: S.rows, h: S.hCarga, fh: S.f.h };
    var vivo = A35.vivo.rows, sin = [], hechos = 0, lotes = [];
    var desdeVivo = nowVivo35() - Math.min(A35.vivo.h, 96) * H;
    dias.forEach(function (d) {
      if (arch.indexOf(d) >= 0) lotes.push(d);
      else if (iniDia35(d) + 24 * H > desdeVivo) lotes.push('v' + d);
      else sin.push(d);
    });
    var pend = lotes.filter(function (d) { return d[0] !== 'v' && !A35.gz[d]; }).length;
    if (pend) avisar('Trayendo ' + pl20(pend, 'día', 'días') + ' del archivo…');
    // De a tres días a la vez para no saturar la conexión.
    var out = {}, cola = lotes.slice();
    function sig() {
      var d = cola.shift(); if (!d) return Promise.resolve();
      if (d[0] === 'v') { var a = iniDia35(d.slice(1)); out[d] = vivo.filter(function (r) { return r.ts >= a && r.ts < a + 24 * H; }); return sig(); }
      return traerDia35(d).then(function (o) { out[d] = o; hechos++; if (pend > 3 && hechos % 3 === 0) avisar('Llevo ' + hechos + ' de ' + pend + ' días…'); return sig(); });
    }
    return Promise.all([sig(), sig(), sig()]).then(function () {
      var rows = []; lotes.forEach(function (d) { rows = rows.concat(out[d] || []); });
      S.rows = A35.filas = rows; S.hCarga = 1e6; S.rango35 = [d1, d2];
      S.fin35 = d2 === hoy ? 0 : iniDia35(d2) + 24 * H - 60e3;
      var fin = S.fin35 || nowVivo35();
      S.f.h = Math.max(1, Math.ceil((fin - iniDia35(d1)) / H));
      Object.keys(MEM22 || {}).forEach(function (k) { delete MEM22[k]; });
      A35.abierto = false; pintar();
      if (sin.length) avisar('El archivo empieza el ' + largo35(arch[0] || dias[0]) + ': ' + pl20(sin.length, 'día', 'días') + ' sin notas guardadas.');
      else avisar(cap(rangoTxt35()) + ': ' + pl20(rows.length, 'nota', 'notas') + '.');
    });
  }).catch(function (e) { avisar('No se pudieron traer esas fechas. ' + (e && e.message ? e.message : '')); });
}

/* Una carga en vivo que ya venía en camino no puede pisar las fechas elegidas: lo que trae se guarda para la vuelta. */
pintar = (function (prev) {
  return function () {
    if (S.rango35 && A35.filas && S.rows !== A35.filas) { if (A35.vivo && S.hCarga < 1e6) { A35.vivo.rows = S.rows; A35.vivo.h = S.hCarga; } S.rows = A35.filas; S.hCarga = 1e6; }
    return prev.apply(this, arguments);
  };
})(pintar);

function salir35() {
  if (!S.rango35) return;
  var v = A35.vivo; A35.vivo = A35.filas = null; S.rango35 = null; S.fin35 = 0;
  if (v) { S.rows = v.rows; S.hCarga = v.h; }
  Object.keys(MEM22 || {}).forEach(function (k) { delete MEM22[k]; });
  S.cargaT = 0; refrescarVivo35();
}

/* Botón «Fechas» junto a 6, 12, 24 y 48 h, con su panel de desde y hasta. */
function panel35() {
  var hoy = bog35(nowVivo35()), r = S.rango35 || [masDias35(hoy, -7), masDias35(hoy, -1)], min = A35.dias && A35.dias[0] ? A35.dias[0] : '';
  return '<div class="fe35" role="group" aria-label="Elegir fechas">' +
    '<label>Desde<input type="date" id="fd35" value="' + r[0] + '" max="' + hoy + '"' + (min ? ' min="' + min + '"' : '') + '></label>' +
    '<label>Hasta<input type="date" id="fh35" value="' + r[1] + '" max="' + hoy + '"' + (min ? ' min="' + min + '"' : '') + '></label>' +
    '<button type="button" data-ve35="1">Ver esas fechas</button>' +
    (S.rango35 ? '<button type="button" class="vu35" data-vu35="1">Volver a en vivo</button>' : '') +
    '<small>' + (min ? 'Hay noticias guardadas desde el ' + largo35(min) + '. ' : '') + 'Hasta ' + MAX_DIAS35 + ' días por consulta.</small></div>';
}
DESPUES.push(function () {
  if (!GZ) return;
  $$('.pe21').forEach(function (g) {
    if (S.rango35) $$('button[data-h21]', g).forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
    if (!g.querySelector('[data-fe35]')) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-fe35', '1');
      b.textContent = 'Fechas'; b.title = S.rango35 ? cap(rangoTxt35()) : 'Elegir días pasados'; b.className = S.rango35 ? 'on' : ''; b.setAttribute('aria-pressed', S.rango35 ? 'true' : 'false');
      b.setAttribute('aria-expanded', A35.abierto ? 'true' : 'false'); g.appendChild(b);
    }
    var p = g.nextElementSibling;
    if (A35.abierto && !(p && p.classList.contains('fe35'))) g.insertAdjacentHTML('afterend', panel35());
    if (!A35.abierto && p && p.classList.contains('fe35')) p.remove();
  });
});
// En captura: corre antes que el manejo de 6/12/24/48 h, así primero se sale de las fechas.
document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest) return;
  if (t.closest('[data-h21]') || t.closest('#sh button')) { A35.abierto = false; if (S.rango35) salir35(); return; }
  if ((b = t.closest('[data-fe35]'))) { e.preventDefault(); e.stopPropagation(); A35.abierto = !A35.abierto; if (A35.abierto && !A35.dias) listaDias35().then(pintar, pintar); else pintar(); return; }
  if (t.closest('[data-vu35]')) { e.preventDefault(); A35.abierto = false; S.f.h = (A35.vivo && A35.vivo.fh) || 24; salir35(); pintar(); return; }
  if (t.closest('[data-ve35]')) {
    e.preventDefault();
    var a = ($('#fd35') || {}).value, z = ($('#fh35') || {}).value;
    if (!a || !z) { avisar('Elige las dos fechas.'); return; }
    verFechas35(a, z);
  }
}, true);

/* ---- cifra única de notas por día ---- */
function cargarCif35() {
  if (A35.cifT && Date.now() - A35.cifT < 10 * 60e3) return;
  A35.cifT = Date.now();
  api('cifras').then(function (j) { if (j && j.ok && j.listo) { A35.cif = j; pintar(); } }).catch(function () { A35.cifT = 0; });
}
function real35() {
  var c = A35.cif; if (!c || S.f.dep || S.f.mun) return null;
  var tod = todos19(), fu = tod ? Object.keys(GRUPOS).map(function (g) { return c.grupo[g]; }) : S.f.cats.map(function (k) { return c.tema[k]; });
  var hoy = c.hoy, mu = {}, f = [], v = [];
  (c.muestra || []).forEach(function (d) { mu[d] = 1; });
  // Solo días cerrados y contados con todas las notas: los días de la muestra no se mezclan en la misma línea.
  c.fechas.forEach(function (d, i) { if (d >= hoy || mu[d]) return; f.push(d); v.push(suma(fu.map(function (s) { return s ? s[i] || 0 : 0; }))); });
  if (f.length < 3) return null;
  var base = serie19(), fut = [];
  if (base && base.fut && base.fut.length) {
    var pos = {}; base.f.forEach(function (d, i) { pos[d] = i; });
    var r = 0, m = 0; f.slice(-14).forEach(function (d, i) { var k = pos[d]; if (k != null && base.v[k] > 0) { r += v[v.length - Math.min(14, f.length) + i]; m += base.v[k]; } });
    var k = m > 0 ? r / m : 0;
    if (k > 0) fut = base.fut.map(function (x) { return [x[0], x[1] * k, x[2] * k, x[3] * k]; });
  }
  return { f: f, v: v, fut: fut };
}
tiempo21 = (function (base) {
  return function (hs) {
    cargarCif35();
    var r = real35(); if (!r) return base(hs);
    var viejo = serie19; serie19 = function () { return r; };
    var html; try { html = base(hs); } finally { serie19 = viejo; }
    var c = A35.cif, i = c.fechas.indexOf(c.hoy), hoyN = i >= 0 ? suma(Object.keys(c.grupo).map(function (g) { return c.grupo[g][i] || 0; })) : 0;
    if (todos19() && !S.rango35) html = html.slice(0, html.lastIndexOf('</section>')) + ('<p class="to35">Desde el ' + largo35(c.fechas[0]) + ': <b>' + fN(c.total) + '</b> notas analizadas' + (hoyN ? ', ' + fN(hoyN) + ' de ellas hoy' : '') + '.</p></section>');
    return html;
  };
})(tiempo21);

(function () {
  var st = document.createElement('style');
  st.textContent =
    '.pe21 button[data-fe35]{white-space:nowrap}' +
    '.fe35{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px;width:100%;margin:2px 0 6px;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--panel)}' +
    '.fe35 label{display:flex;flex-direction:column;gap:4px;font:600 12px var(--sans);color:var(--dim)}' +
    '.fe35 input{font:500 14px var(--sans);color:var(--ink);background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:7px 9px}' +
    '.fe35 button{font:600 13px var(--sans);border-radius:8px;padding:9px 14px;cursor:pointer;border:1px solid var(--acc);background:var(--acc);color:#fff}' +
    '.fe35 .vu35{background:none;color:var(--ink);border-color:var(--line)}' +
    '.fe35 small{flex-basis:100%;font:12px var(--sans);color:var(--dim)}' +
    '.to35{margin:10px 0 0;font:13px var(--sans);color:var(--dim)}.to35 b{color:var(--ink)}';
  document.head.appendChild(st);
})();
