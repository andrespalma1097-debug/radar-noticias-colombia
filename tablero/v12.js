/* ====================== v12 · Etapa 3: cifra oficial al lado de los hechos de prensa ======================
   La Policía Nacional publica en datos.gov.co, vía MinDefensa, los delitos por mes y municipio (SIEDCO).
   Llegan con unas semanas de rezago. Aquí se muestran al lado de los hechos de prensa como referencia:
   no se restan ni se mezclan, y el mes incompleto se marca como parcial.
*/
(function () {
  var css = '' +
    '.o12{margin-top:16px;border-top:1px solid var(--line2);padding-top:12px}' +
    '.o12>h4{margin:0 0 4px;font:700 11px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}' +
    '.o12 .nt{font-size:12px;color:var(--dim);margin:0 0 10px}' +
    '.o12g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}' +
    '.o12c{border:1px solid var(--line2);border-radius:10px;padding:10px 12px}' +
    '.o12c .k{font-size:12px;color:var(--dim)}.o12c .v{font:700 20px/1.2 var(--sans);color:var(--ink);margin:2px 0}' +
    '.o12c .c{font-size:11.5px;color:var(--dim)}.o12c .c b{font-weight:600;color:var(--ink)}' +
    '.o12c svg{display:block;margin-top:6px;width:100%;height:30px}.o12c rect{fill:var(--acc)}.o12c rect.pa{fill:var(--line2)}' +
    '.o12 details{margin-top:8px;font-size:12px}.o12 table{border-collapse:collapse;width:100%;margin-top:6px}' +
    '.o12 th,.o12 td{text-align:left;padding:3px 6px;border-bottom:1px solid var(--line2)}.o12 td.n{text-align:right;font-variant-numeric:tabular-nums}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

var MESES12 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
function fecha12(f) { var p = String(f).split('-'); return p.length < 3 ? f : (+p[2]) + ' ' + MESES12[(+p[1] || 1) - 1] + ' ' + p[0]; }
/* El corte de la extracción es la fecha más reciente entre los conjuntos: salen del mismo SIEDCO. */
function corte12(O) { return Object.keys(O.meta).map(function (d) { return O.meta[d].corte; }).sort().pop() || ''; }
function mes12(m) { var p = String(m).split('-'); return MESES12[(+p[1] || 1) - 1] + ' ' + p[0]; }
function mesAntes12(m, n) { var p = String(m).split('-'), a = +p[0], k = +p[1] - n; while (k <= 0) { k += 12; a--; } return a + '-' + (k < 10 ? '0' : '') + k; }

/* Serie mensual de un delito en un lugar: {mes: [valor, parcial]} */
function serie12(d, iso) {
  var o = {};
  (S.H.oficial.filas || []).forEach(function (f) { if (f[0] === d && f[2] === iso) o[f[1]] = [f[3], f[4]]; });
  return o;
}

function tarjeta12(d, iso) {
  var m = S.H.oficial.meta[d], s = serie12(d, iso), meses = Object.keys(s).sort();
  var cerrados = meses.filter(function (k) { return !s[k][1]; });
  if (!cerrados.length && !meses.length) return '';
  var ult = cerrados.length ? cerrados[cerrados.length - 1] : meses[meses.length - 1];
  var v = s[ult] ? s[ult][0] : 0, ant = mesAntes12(ult, 12), va = s[ant] ? s[ant][0] : null;
  var comp = va == null ? 'sin dato de ' + mes12(ant) : va === 0 ? (v ? 'en ' + mes12(ant) + ' hubo 0' : 'igual que en ' + mes12(ant)) :
    '<b>' + (v >= va ? '+' : '−') + fN(Math.abs(Math.round((v - va) / va * 100))) + ' %</b> frente a ' + mes12(ant) + ' (' + fN(va) + ')';
  var ult12 = [], i;
  for (i = 11; i >= 0; i--) ult12.push(mesAntes12(ult, i));
  var mx = Math.max.apply(null, ult12.map(function (k) { return s[k] ? s[k][0] : 0; }).concat([1]));
  var w = 100 / 12, barras = ult12.map(function (k, j) {
    var y = s[k] ? s[k][0] : 0, h = Math.max(1, Math.round(y / mx * 28));
    return '<rect x="' + (j * w + .6).toFixed(2) + '" y="' + (30 - h) + '" width="' + (w - 1.2).toFixed(2) + '" height="' + h + '" rx="1"><title>' + mes12(k) + ': ' + fN(y) + '</title></rect>';
  }).join('');
  var parc = meses.filter(function (k) { return s[k][1]; })[0];
  return '<div class="o12c"><div class="k">' + esc(m.nombre) + ' · ' + mes12(ult) + '</div><div class="v">' + fN(v) + '</div>' +
    '<div class="c">' + comp + '</div>' +
    '<svg viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label="' + esc(m.nombre) + ', últimos 12 meses cerrados">' + barras + '</svg>' +
    (parc ? '<div class="c">' + mes12(parc) + ' va en ' + fN(s[parc][0]) + ', parcial hasta el ' + esc(String(+corte12(S.H.oficial).slice(8))) + '</div>' : '') + '</div>';
}

function bloqueOficial12() {
  var O = S.H && S.H.oficial;
  if (!O || !O.filas || !O.filas.length) return '';
  var iso = S.f.dep || 'CO', lugar = iso === 'CO' ? 'Colombia' : nomDep(iso);
  var orden = ['homicidio', 'masacre', 'secuestro', 'extorsion', 'terrorismo'].filter(function (d) { return O.meta[d]; });
  var tarjetas = orden.map(function (d) { return tarjeta12(d, iso); }).join('');
  if (!tarjetas) return '';
  var corte = corte12(O);
  var fuentes = orden.map(function (d) {
    return '<a href="https://www.datos.gov.co/d/' + esc(O.meta[d].conjunto) + '" target="_blank" rel="noopener noreferrer">' + esc(O.meta[d].nombre) + '</a>';
  }).join(' · ');
  var tabla = '<table><thead><tr><th>Mes</th>' + orden.map(function (d) { return '<th>' + esc(O.meta[d].nombre) + '</th>'; }).join('') + '</tr></thead><tbody>';
  var series = orden.map(function (d) { return serie12(d, iso); });
  var todos = {};
  series.forEach(function (s) { Object.keys(s).forEach(function (k) { todos[k] = 1; }); });
  Object.keys(todos).sort().reverse().slice(0, 13).forEach(function (k) {
    tabla += '<tr><td>' + mes12(k) + '</td>' + series.map(function (s) { return '<td class="n">' + (s[k] ? fN(s[k][0]) + (s[k][1] ? '*' : '') : '0') + '</td>'; }).join('') + '</tr>';
  });
  tabla += '</tbody></table><p class="nt">* Mes parcial.</p>';
  return '<div class="o12"><h4>Cifra oficial de referencia · ' + esc(lugar) + '</h4>' +
    '<p class="nt">Policía Nacional (SIEDCO), publicada por MinDefensa en datos.gov.co, con corte al ' + esc(fecha12(corte)) +
    '. Llega con semanas de rezago, por eso no se compara uno a uno con los hechos de prensa de estos días. Cuando el radar complete su primer mes con hechos, aquí aparecerá qué parte de los casos oficiales contó la prensa.</p>' +
    '<div class="o12g">' + tarjetas + '</div>' +
    '<details><summary>Ver los últimos 13 meses en tabla</summary>' + tabla + '</details>' +
    '<p class="nt">Fuentes: ' + fuentes + '</p></div>';
}

(function () {
  var prev = bloqueHechos11;
  bloqueHechos11 = function () {
    var html = prev.apply(this, arguments), b = '';
    if (!html) return html;
    try { b = bloqueOficial12(); } catch (e) { reportarError('oficial', e); }
    return b ? html.replace(/<\/div>$/, b + '</div>') : html;
  };
})();
