/* ====================== v11 · Etapa 2: hechos de Seguridad y Ambiente, en prueba ======================
   Un hecho es el acontecimiento; las noticias son las publicaciones que lo cuentan. Diez medios que
   cuentan el mismo homicidio son un solo hecho con diez notas. Los hechos salen de hechos.py, con reglas
   públicas, y aquí se muestran marcados como prueba: favorable y desfavorable lado a lado, sin restarlos.
*/
(function () {
  var css = '' +
    '.h11{margin:0 0 16px}.h11 h3 .chip10{margin-left:8px;vertical-align:middle}' +
    '.h11 .chip10{font:700 10px var(--sans);letter-spacing:.08em;text-transform:uppercase;color:#B45309;background:rgba(251,179,21,.14);border:1px solid rgba(251,179,21,.45);border-radius:999px;padding:2px 8px}' +
    '.h11res{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 12px;font-size:12.5px;color:var(--dim)}.h11res b{color:var(--ink)}' +
    '.h11col{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}@media (max-width:900px){.h11col{grid-template-columns:1fr}}' +
    '.h11c h4{margin:0 0 8px;font:700 11px var(--sans);letter-spacing:.06em;text-transform:uppercase}' +
    '.h11c.ne h4{color:var(--neg)}.h11c.po h4{color:var(--pos)}.h11c.si h4{color:var(--mute)}' +
    '.h11t{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--line2);font-size:12.5px}' +
    '.h11t span{color:var(--dim)}.h11t b{color:var(--ink);white-space:nowrap}' +
    '.h11l{margin-top:14px}.h11l>h4{margin:0 0 6px;font:700 11px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}' +
    '.h11h{border-bottom:1px solid var(--line2);padding:8px 0}.h11h>summary{cursor:pointer;list-style:none;display:flex;gap:10px;align-items:flex-start}' +
    '.h11h>summary::-webkit-details-marker{display:none}' +
    '.h11h .ef{flex:0 0 auto;width:8px;height:8px;border-radius:50%;margin-top:6px;background:var(--mute)}.h11h .ef.ne{background:var(--neg)}.h11h .ef.po{background:var(--pos)}' +
    '.h11h .d{font:600 13.5px/1.4 var(--sans);color:var(--ink)}.h11h .m{font-size:12px;color:var(--dim);margin-top:2px}' +
    '.h11h .dud{color:#B45309;font-weight:600}.h11ev{margin:8px 0 2px 18px;font-size:12.5px}.h11ev li{margin:3px 0;color:var(--dim)}.h11ev a{color:var(--acc)}' +
    '.h11ev .hi{margin-top:6px;color:var(--ink)}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

S.H = null; S.Hcarga = 0;
function cargarHechos(forzar) {
  if (S.Hcarga && !forzar && Date.now() - S.Hcarga < 10 * 60e3) return;
  S.Hcarga = Date.now();
  api('hechos').then(function (j) { if (j && j.ok) { S.H = j; if (S.vista === 'hoy' || S.vista === 'resumen') pintar(); } }).catch(function () { S.Hcarga = 0; });
}

function fechaHecho11(x) { var d = new Date(String(x).replace(' ', 'T') + ':00-05:00'); return isNaN(d) ? 0 : d.getTime(); }

/* Hechos del periodo elegido en Hoy, con los filtros de temas y departamento. */
function hechosPeriodo11() {
  var H0 = S.H && S.H.hechos || [], fin = now(), ini;
  if (S.per === 'hoy') ini = fin - 24 * H;
  else if (S.per === 'ayer') { fin = inicioHoy(); ini = fin - 24 * H; }
  else ini = fin - (Number(S.per) || 7) * 24 * H;
  return H0.filter(function (h) {
    var t = fechaHecho11(h.ultima);
    if (!(t > ini && t <= fin)) return false;
    if (S.f.cats.indexOf(h.foco) < 0) return false;
    if (S.f.dep && h.iso !== S.f.dep) return false;
    return h.estado !== 'anunciado';
  });
}

function cifra11(v, u) { return fN(Math.round(v * 10) / 10) + ' ' + u; }

function bloqueHechos11() {
  cargarHechos();
  if (!S.H) return '';
  var titulo = '<h3>Hechos de Seguridad y Ambiente<span class="chip10">En prueba</span><span class="sub">' +
    ayuda('Un hecho une todas las notas que cuentan lo mismo: diez medios con el mismo homicidio son un solo hecho. Las cifras son las reportadas en titulares, no cifras oficiales. Favorable y desfavorable se muestran lado a lado y nunca se restan. Las reglas son públicas en hechos.py.') + '</span></h3>';
  if (!S.H.listo) return '<div class="p h11">' + titulo + '<p class="v3nota">Los hechos se están preparando. Aparecen después de la próxima captura.</p></div>';
  var hs = hechosPeriodo11();
  if (!hs.length) return '<div class="p h11">' + titulo + '<p class="v3nota">No hay hechos de Seguridad ni de Ambiente en este periodo con estos filtros. Eso no quiere decir que no haya pasado nada: quiere decir que ningún titular los reportó de forma medible.</p></div>';
  var notas = hs.reduce(function (a, h) { return a + h.notas; }, 0);
  var porTipo = function (ef) {
    var o = {};
    hs.filter(function (h) { return h.efecto === ef; }).forEach(function (h) {
      var a = o[h.nombre] || (o[h.nombre] = { n: 0, vs: {}, conV: 0 });
      a.n++;
      if (h.valor != null && h.unidad !== 'eventos') { a.vs[h.unidad] = (a.vs[h.unidad] || 0) + h.valor; a.conV++; }
    });
    return Object.keys(o).map(function (k) { return { k: k, a: o[k] }; }).sort(function (x, y) { return y.a.n - x.a.n; });
  };
  var col = function (ef, cls, nom) {
    var ls = porTipo(ef);
    return '<div class="h11c ' + cls + '"><h4>' + nom + '</h4>' + (ls.length ? ls.map(function (x) {
      // Muertos y heridos se muestran por separado: nunca se suman unidades distintas.
      var a = x.a, cif = Object.keys(a.vs).map(function (u) { return cifra11(a.vs[u], u); }).join(' · ');
      var txt = fN(a.n) + (a.n === 1 ? ' hecho' : ' hechos') + (a.conV ? ' · ' + cif + (a.conV < a.n ? ' en ' + fN(a.conV) + ' con cifra' : '') : '');
      return '<div class="h11t"><span>' + esc(x.k) + '</span><b>' + txt + '</b></div>';
    }).join('') : '<div class="h11t"><span>Ninguno reportado</span></div>') + '</div>';
  };
  var lista = hs.slice().sort(function (a, b) { return b.nivel - a.nivel || b.medios - a.medios || fechaHecho11(b.ultima) - fechaHecho11(a.ultima); }).slice(0, 8);
  var fila = function (h) {
    var cls = h.efecto === 'desfavorable' ? 'ne' : h.efecto === 'favorable' ? 'po' : '';
    var meta = (h.notas > 1 ? fN(h.notas) + ' notas de ' + fN(h.medios) + (h.medios === 1 ? ' medio' : ' medios') : '1 nota') + ' · ' + esc(h.corr) +
      ' · evidencia ' + esc(h.calidad) + (h.union === 'dudosa' ? ' · <span class="dud">unión por revisar</span>' : '') + ' · ' + esc(h.ultima.slice(5).replace('-', '/'));
    var ev = h.ev.map(function (e) {
      return '<li>' + esc(e[0]) + ' · ' + esc(String(e[2]).slice(11)) + (e[4] != null ? ' · cifra ' + fN(e[4]) : '') + ' · ' + (e[1] ? '<a href="' + esc(e[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(e[3]) + '</a>' : esc(e[3])) + '</li>';
    }).join('');
    var hist = h.hist.length ? '<div class="hi">Historial: ' + h.hist.map(function (x) { return esc(String(x.antes)) + ' → ' + esc(String(x.despues)) + ' (' + esc(x.medio) + ', ' + esc(x.fecha.slice(5)) + ')'; }).join('; ') + '</div>' : '';
    return '<details class="h11h"><summary><i class="ef ' + cls + '"></i><div><div class="d">' + esc(h.desc) + '</div><div class="m">' + meta + '</div></div></summary>' +
      '<ul class="h11ev">' + ev + '</ul>' + (h.frag ? '<div class="h11ev">Cifra tomada de: «' + esc(h.frag) + '»</div>' : '') + hist + '</details>';
  };
  return '<div class="p h11">' + titulo +
    '<div class="h11res"><span><b>' + fN(hs.length) + '</b> hechos a partir de <b>' + fN(notas) + '</b> notas</span><span>Las cifras son las reportadas en titulares</span>' +
    (S.H.calidad ? '<span>Calidad del motor: ' + esc(S.H.calidad.replace(/^(?:prueba|a ciegas): /, '').split(' · ').slice(0, 2).join(' · ').replace(/(\d)\.(\d)/g, '$1,$2')) + ayuda('Medida a ciegas: titulares reales que el motor no había visto, etiquetados uno por uno antes de mirar su respuesta. Las etiquetas las puso Claude, sin revisión humana. La meta es 95 % de precisión y 85 % de cobertura; mientras no se alcance, el bloque sigue marcado como prueba.') + '</span>' : '') + '</div>' +
    '<div class="h11col">' + col('desfavorable', 'ne', 'Efecto desfavorable') + col('favorable', 'po', 'Efecto favorable') + col('sin efecto', 'si', 'Sin efecto marcado') + '</div>' +
    '<div class="h11l"><h4>Los hechos con más efecto · toca uno para ver sus notas</h4>' + lista.map(fila).join('') + '</div></div>';
}

(function () {
  var prev = VISTAS.hoy;
  VISTAS.hoy = function () {
    var html = prev.apply(this, arguments), b = '';
    try { b = bloqueHechos11(); } catch (e) { reportarError('hechos', e); }
    if (!b) return html;
    var i = html.indexOf('<div class="v3ks">');
    return i < 0 ? html + b : html.slice(0, i) + b + html.slice(i);
  };
})();
