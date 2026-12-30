/* ================= v1.4 · De qué día y hora a qué día y hora =================
   «Últimas 24 horas» no le dice a todo el mundo de qué momento se habla. Junto al título van las dos puntas, con fecha y
   hora de Colombia, y cambian con 6, 12, 24, 48 horas o con las fechas elegidas. */
function lapso46() {
  var fin = now(), ini = S.rango35 ? iniDia35(S.rango35[0]) : fin - S.f.h * H, a = bog35(ini), b = bog35(fin);
  if (a === b) return cap(largo35(a)) + ', desde las ' + hhmm(ini) + ' hasta las ' + hhmm(fin);
  return 'Desde el ' + largo35(a) + ' a las ' + hhmm(ini) + ' hasta el ' + largo35(b) + ' a las ' + hhmm(fin);
}
(function () {
  var st = document.createElement('style');
  st.textContent = '.ra46{margin:4px 0 6px!important;font:500 14.5px/1.45 var(--sans)!important;color:var(--mute)!important}.tv41 .ra46{display:none}body[data-v="hoy"] .h37 p{text-wrap:pretty}@media (min-width:1000px){body[data-v="hoy"] .h37>div:first-child{flex:1;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:24px}body[data-v="hoy"] .h37>div:first-child>p:not(.ra46){grid-column:1/-1}body[data-v="hoy"] .h37 .ra46{margin:0!important;text-align:right}}';
  document.head.appendChild(st);
  DESPUES.push(function () {
    if (S.vista !== 'hoy' && S.vista !== 'noticias') return;
    var t = document.querySelector('#vista .h37 h1') || document.querySelector('#vista h1,#vista h2'); if (!t || document.querySelector('#vista .ra46')) return;
    var p = document.createElement('p'); p.className = 'ra46'; p.textContent = lapso46(); t.insertAdjacentElement('afterend', p);
  });
})();
