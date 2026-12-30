/* ================= v0.55 · Resumen SECOP: informe claro, sin huecos y con gráficos variados ================= */
/* Cada proceso cuenta en un solo sector (sector21), así todas las partes suman el total.
   El departamento elegido filtra todo el informe y también los números de los sectores. */
(function () {
  var css = '' +
    '.r26{--s1:#8DB8DF;--s2:#DF9A72;--s3:#7FB0C9;--s4:#E9B872;--s5:#CF93BF;--s6:#8F99D6;--q1:#35587A;--q2:#4A7BA6;--q3:#8DB8DF;--q4:#CFE3F5;--lk:var(--acc)}' +
    'body.light .r26{--s1:#6FA3D0;--s2:#D98472;--s3:#5E8FA8;--s4:#E2AE63;--s5:#B776A6;--s6:#6F79B5;--q1:#CFE2F4;--q2:#A5C8E8;--q3:#74A7D4;--q4:#4880B2;--lk:#3F78A8}' +
    '.r26 .g26{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px;margin-top:12px}.r26 .g26>.ca24{grid-column:span 4;display:flex;flex-direction:column;min-width:0}.r26 .g26>.w6{grid-column:span 6}.r26 .g26>.w12{grid-column:1/-1}' +
    '.r26 .ca24>h3{margin:0 0 3px}.r26 .x26{margin:0 0 14px;font:400 13px/1.5 var(--sans);color:var(--dim)}' +
    '.r26 .ch26{display:inline-flex;align-self:flex-start;align-items:center;gap:8px;margin:10px 0 0;font:600 13px var(--sans);color:var(--ink);background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:6px 6px 6px 12px}.r26 .ch26 button{font:700 12px var(--sans);border:0;background:none;color:var(--lk);cursor:pointer;padding:4px 6px}' +
    '.k26{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin:14px 0 0}.k26>div{background:var(--panel2);border-radius:8px;padding:12px 14px;min-width:0}.k26 b{display:block;font:800 22px/1.2 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.k26 span{display:block;margin-top:3px;font:500 12.5px/1.35 var(--sans);color:var(--dim)}' +
    /* columnas por día */
    '.cd26{display:flex;align-items:flex-end;gap:4px;height:170px;padding-bottom:2px;border-bottom:1px solid var(--line)}.cd26>div{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px}.cd26 i{display:block;width:100%;max-width:26px;border-radius:4px 4px 0 0;background:var(--s1)}.cd26 .z26 i{background:var(--q2)}.cd26 small{font:600 10.5px var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}' +
    '.ce26{display:flex;gap:4px;margin-top:5px}.ce26 span{flex:1;min-width:0;text-align:center;font:500 10.5px/1.25 var(--sans);color:var(--dim);white-space:nowrap;overflow:visible}' +
    /* dona */
    '.do26{display:grid;grid-template-columns:150px minmax(0,1fr);gap:16px;align-items:center}.do26 svg{width:150px;height:150px;display:block}.do26 text{font-family:var(--sans);fill:var(--ink)}' +
    '.le26{list-style:none;margin:0;padding:0}.le26 li{display:grid;grid-template-columns:11px minmax(0,1fr) auto;gap:8px;align-items:baseline;padding:5px 0;font:500 13px/1.35 var(--sans);color:var(--ink)}.le26 i{width:11px;height:11px;border-radius:3px;align-self:center}.le26 b{font-variant-numeric:tabular-nums}.le26 em{font-style:normal;color:var(--dim);font-weight:400;margin-left:4px}' +
    /* barra segmentada */
    '.sb26{display:flex;gap:2px;height:30px;border-radius:6px;overflow:hidden;margin:4px 0 12px}.sb26 i{display:block;min-width:3px}' +
    /* barras con botón */
    '.bl26{display:grid;gap:2px}.bl26>*{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:baseline;width:100%;text-align:left;font:500 13.5px/1.35 var(--sans);color:var(--ink);background:none;border:0;border-radius:6px;padding:6px 6px}.bl26>button{cursor:pointer}.bl26>button:hover{background:var(--panel2)}.bl26>.on{background:var(--panel2);font-weight:700}' +
    '.bl26 b{font-variant-numeric:tabular-nums}.bl26 .t26{grid-column:1/-1;height:6px;border-radius:3px;background:var(--line2)}.bl26 .t26 i{display:block;height:100%;border-radius:3px;background:var(--s1)}' +
    /* listas de procesos */
    '.pr26{list-style:none;margin:0;padding:0}.pr26 li{padding:12px 0;border-top:1px solid var(--line2)}.pr26 li:first-child{border-top:0;padding-top:0}.pr26 li:last-child{padding-bottom:0}.pr26 a,.pr26 .o26{font:600 14.5px/1.42 var(--sans);color:var(--ink);text-decoration:none}.pr26 a:hover{text-decoration:underline}' +
    '.pr26 .m26{margin-top:4px;font:400 12.5px/1.5 var(--sans);color:var(--dim)}.pr26 .m26 b{color:var(--ink);font-weight:700}.pr26 .u26{color:var(--ink);font-weight:700}' +
    '.r26 .a26{margin-top:auto;padding-top:12px;align-self:flex-start;font:700 13px var(--sans);color:var(--lk);background:none;border:0;cursor:pointer;text-align:left}.r26 .a26:hover{text-decoration:underline}' +
    '.r26 button:focus-visible,.r26 a:focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '@media (max-width:1200px){.r26 .g26>.ca24{grid-column:span 6}.r26 .g26>.w12,.r26 .g26>.c26l{grid-column:1/-1}.k26{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
    '@media (max-width:760px){.r26 .g26>.ca24,.r26 .g26>.w6{grid-column:1/-1}.k26{grid-template-columns:repeat(2,minmax(0,1fr))}.k26 b{font-size:20px}.do26{grid-template-columns:minmax(0,1fr);gap:14px}.do26 svg{margin:0 auto}.cd26{height:140px;gap:2px}.ce26{gap:2px}.cd26 small{font-size:9.5px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

var SECN26 = { otros: 'Otros sectores' };
SECT15.forEach(function (s) { SECN26[s.k] = s.n; });
function modL26(m) { return MODL21[m] || m; }
function titulo26(f) { var t = String(f.obj || '').replace(/\s*;\s*/g, ', ').replace(/,\s*$/, ''); return f.obj && f.obj.length >= 199 ? t + '…' : t; }
function proceso26(f, resalta) {
  var t = esc(titulo26(f));
  return '<li>' + (f.url ? '<a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">' + t + '</a>' : '<span class="o26">' + t + '</span>') +
    '<div class="m26">' + (resalta === 'val' ? '<b>' + plata15(f.val) + '</b> · ' + esc(faltan15(f.cie)) : '<b>' + esc(faltan15(f.cie)) + '</b> · ' + plata15(f.val)) + ' · ' + esc(f.ent) + (f.dep && f.dep !== 'Sin departamento' ? ', ' + esc(f.dep) : '') + '</div></li>';
}
function caja26(t, x, cuerpo, cls) { return '<section class="ca24 ' + (cls || '') + '"><h3>' + t + '</h3><p class="x26">' + x + '</p>' + cuerpo + '</section>'; }

/* Cuándo cierran: una columna por día de las próximas dos semanas y una última que suma el resto. */
function cierres26(rs) {
  var hoy = dia18(now()), n = new Array(15).fill(0), et = [];
  rs.forEach(function (f) { var d = Math.round((Date.parse(dia18(f.cie)) - Date.parse(hoy)) / 864e5); n[Math.max(0, Math.min(14, d))]++; });
  for (var i = 0; i < 14; i++) et.push(new Date(Date.parse(hoy) + i * 864e5 + 12 * 36e5).toLocaleDateString('es-CO', { timeZone: 'UTC', weekday: 'short', day: 'numeric' }).replace('.', ''));
  et.push('Después');
  var mx = Math.max.apply(null, n.concat([1]));
  return '<div class="cd26" role="img" aria-label="Procesos que cierran por día">' + n.map(function (v, i) {
    var lab = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : et[i];
    return '<div class="' + (i === 14 ? 'z26' : '') + '" title="' + esc(lab + ': ' + pl20(v, 'proceso', 'procesos')) + '"><small' + (v ? '' : ' class="ce0"') + '>' + fN(v) + '</small><i style="height:' + (v ? Math.max(2, v / mx * 100) : 0).toFixed(1) + '%"></i></div>';
  }).join('') + '</div><div class="ce26">' + et.map(function (x, i) { return '<span>' + (i === 0 ? 'Hoy' : i === 14 ? 'Más' : esc(x.split(' ').pop())) + '</span>'; }).join('') + '</div>';
}
/* Modalidad: dona con las cinco más usadas y el resto agrupado. */
function dona26(pares, total) {
  var top = pares.slice(0, 5), resto = pares.slice(5).reduce(function (a, x) { return a + x[1]; }, 0);
  if (resto) top.push(['Otras modalidades', resto]);
  var r = 52, c = 2 * Math.PI * r, ac = 0, gap = top.length > 1 ? 2 : 0;
  var arcs = top.map(function (x, i) {
    var l = x[1] / total * c, s = '<circle cx="75" cy="75" r="' + r + '" fill="none" stroke="var(--s' + (i + 1) + ')" stroke-width="22" stroke-dasharray="' + Math.max(0.5, l - gap).toFixed(2) + ' ' + (c - Math.max(0.5, l - gap)).toFixed(2) + '" stroke-dashoffset="' + (-ac).toFixed(2) + '" transform="rotate(-90 75 75)"><title>' + esc(x[0]) + ': ' + fN(x[1]) + '</title></circle>';
    ac += l; return s;
  }).join('');
  return '<div class="do26"><svg viewBox="0 0 150 150" role="img" aria-label="Procesos por modalidad">' + arcs + '<text x="75" y="74" text-anchor="middle" font-size="22" font-weight="800">' + fN(total) + '</text><text x="75" y="93" text-anchor="middle" font-size="11" style="fill:var(--dim)">procesos</text></svg>' +
    '<ul class="le26">' + top.map(function (x, i) { return '<li><i style="background:var(--s' + (i + 1) + ')"></i><span>' + esc(x[0]) + '</span><b>' + fN(x[1]) + '<em>' + Math.round(x[1] / total * 100) + ' %</em></b></li>'; }).join('') + '</ul></div>';
}
/* Tamaño: barra segmentada de menor a mayor valor, con los que no publican valor en gris. */
var RANG26 = [['Hasta $100 millones', 0, 1e8, '--q1'], ['$100 a $500 millones', 1e8, 5e8, '--q2'], ['$500 a $2.000 millones', 5e8, 2e9, '--q3'], ['Más de $2.000 millones', 2e9, Infinity, '--q4']];
function tamanos26(rs) {
  var g = RANG26.map(function (x) { return [x[0], rs.filter(function (f) { return f.val > x[1] && f.val <= x[2]; }).length, 'var(' + x[3] + ')']; });
  g.push(['Sin valor publicado', rs.filter(function (f) { return !(f.val > 0); }).length, 'var(--line)']);
  return '<div class="sb26" role="img" aria-label="Procesos por valor">' + g.filter(function (x) { return x[1]; }).map(function (x) { return '<i style="flex:' + x[1] + ';background:' + x[2] + '" title="' + esc(x[0] + ': ' + fN(x[1])) + '"></i>'; }).join('') + '</div>' +
    '<ul class="le26">' + g.map(function (x) { return '<li><i style="background:' + x[2] + '"></i><span>' + esc(x[0]) + '</span><b>' + fN(x[1]) + '<em>' + (rs.length ? Math.round(x[1] / rs.length * 100) : 0) + ' %</em></b></li>'; }).join('') + '</ul>';
}
function barras26(pares, mx, attr, sel, col) {
  return '<div class="bl26">' + pares.map(function (x) {
    var et = attr ? 'button' : 'div', on = sel != null && sel === x[0];
    return '<' + et + (attr ? ' type="button" ' + attr + '="' + esc(x[2] != null ? x[2] : x[0]) + '" aria-pressed="' + on + '"' : '') + ' class="' + (on ? 'on' : '') + '"><span>' + esc(x[0]) + '</span><b>' + fN(x[1]) + '</b><span class="t26"><i style="width:' + Math.max(1.5, x[1] / mx * 100).toFixed(1) + '%;background:' + (col || 'var(--s1)') + '"></i></span></' + et + '>';
  }).join('') + '</div>';
}

function informe26(ab) {
  var t = now(), sk = S.r20s || '', dp = S.r26d || '';
  var base = dp ? ab.filter(function (f) { return f.dep === dp; }) : ab;
  var rs = sk ? base.filter(function (f) { return sector21(f) === sk; }) : base;
  var nom = sk ? SECN26[sk] : 'Toda la contratación abierta', lug = dp ? ' en ' + dp : '';
  var cab = '<section class="ca24 w12"><div class="en24"><div><h2>' + esc(nom + lug) + '</h2><p>Procesos que hoy reciben ofertas en SECOP II' + (SC15.corte ? ' · publicaciones hasta el ' + esc(dia15(SC15.corte)) : '') + '</p></div><div class="bo24">' +
    (rs.length ? '<button type="button" data-cp26="1">Copiar resumen</button>' : '') + (sk !== 'otros' && rs.length ? '<button type="button" data-v26="1">Ver estas ofertas</button>' : '') + '</div></div>' +
    (dp ? '<div class="ch26">Departamento: ' + esc(dp) + '<button type="button" data-d26="" aria-label="Quitar el departamento">Quitar ✕</button></div>' : '');
  if (!rs.length) return '<div class="g26">' + cab + '<p class="tx24">No hay procesos abiertos con esta selección. Elige otro sector o quita el departamento.</p></section></div>';
  var d2 = rs.filter(function (f) { return f.cie - t <= 2 * 864e5; }).length, d7 = rs.filter(function (f) { return f.cie - t <= 7 * 864e5; }).length;
  var vs = rs.filter(function (f) { return f.val > 0; }), suma = vs.reduce(function (a, f) { return a + f.val; }, 0), med = mediana15(vs.map(function (f) { return f.val; }));
  var ents = contar15(rs, 'ent'), nEnt = Object.keys(cnt(rs, function (f) { return f.nit || f.ent; })).length;
  var mods = contar15(rs, 'mod').map(function (x) { return [modL26(x[0]), x[1]]; });
  var deps = contar15(rs, 'dep').filter(function (x) { return x[0] !== 'Sin departamento'; });
  var q = function (n, x) { return '<div><b>' + n + '</b><span>' + x + '</span></div>'; };
  var txt = 'Hay <b>' + pl20(rs.length, 'proceso abierto', 'procesos abiertos') + '</b> de ' + pl20(nEnt, 'entidad', 'entidades') + ', de los que ' +
    (d2 ? fN(d2) + (d2 === 1 ? ' cierra' : ' cierran') + ' en las próximas 48 horas y ' + fN(d7) + ' en los próximos 7 días' : d7 ? fN(d7) + (d7 === 1 ? ' cierra' : ' cierran') + ' en los próximos 7 días' : 'ninguno cierra en los próximos 7 días');
  var ex = [mods.length ? 'la modalidad más usada es ' + esc(mods[0][0].charAt(0).toLowerCase() + mods[0][0].slice(1)) + ', con ' + fN(mods[0][1]) : '', !dp && deps.length ? esc(deps[0][0]) + ' es el departamento que más tiene, con ' + fN(deps[0][1]) : ''].filter(Boolean).join(', y ');
  txt += ex ? '; ' + ex + '.' : '.';
  cab += '<p class="tx24">' + txt + '</p><div class="k26">' + q(fN(rs.length), 'procesos abiertos') + q(fN(nEnt), nEnt === 1 ? 'entidad' : 'entidades') + q(fN(d2), 'cierran en 48 horas o menos') +
    q(vs.length ? plata15(suma).replace(' millones', ' M') : 'Sin dato', 'valor publicado en total') + q(vs.length ? plata15(med).replace(' millones', ' M') : 'Sin dato', 'valor típico: la mitad vale menos') + q(fN(rs.length - vs.length), 'sin valor publicado') + '</div></section>';
  S.cp26 = nom + lug + ' · SECOP II\n' + txt.replace(/<[^>]+>/g, '') + '\nValor publicado: ' + (vs.length ? plata15(suma) : 'sin dato') + '. Valor típico: ' + (vs.length ? plata15(med) : 'sin dato') + '.\n\nCierran primero:\n' +
    rs.slice().sort(function (a, b) { return a.cie - b.cie; }).slice(0, 5).map(function (f, i) { return (i + 1) + '. ' + titulo26(f) + ' (' + f.ent + ', ' + faltan15(f.cie).toLowerCase() + ')' + (f.url ? '\n' + f.url : ''); }).join('\n') + '\n\nRadar Noticias, gratis: https://andrespalma1097-debug.github.io/radar/';

  var g1 = caja26('Cuándo cierran', 'Cada columna es un día del mes y la última, «Más», reúne los que cierran después de dos semanas; en total son ' + fN(rs.length) + '.', cierres26(rs));
  var g2 = caja26('Cómo se contrata', 'La modalidad de cada proceso; la mínima cuantía es para los contratos más pequeños y no es lo mismo que la menor cuantía.', dona26(mods, rs.length));
  var g3 = caja26('De qué tamaño son', 'Según el presupuesto que publicó la entidad; en gris van los que no publican valor.', tamanos26(rs));
  var pri = caja26('Las que cierran primero', 'Las cinco con menos tiempo para presentar oferta.', '<ul class="pr26">' + rs.slice().sort(function (a, b) { return a.cie - b.cie; }).slice(0, 5).map(function (f) { return proceso26(f, 'cie'); }).join('') + '</ul>', 'w6');
  var may = caja26('Las de mayor valor', vs.length ? 'Las cinco con el presupuesto más alto entre las que publican valor.' : 'Ningún proceso de esta selección publica valor.', '<ul class="pr26">' + vs.slice().sort(function (a, b) { return b.val - a.val; }).slice(0, 5).map(function (f) { return proceso26(f, 'val'); }).join('') + '</ul>', 'w6');
  var c1;
  if (!sk) {
    var sc = cnt(base, sector21), sp = Object.keys(sc).map(function (k) { return [SECN26[k] || k, sc[k], k]; }).sort(function (a, b) { return (a[2] === 'otros') - (b[2] === 'otros') || b[1] - a[1]; });
    c1 = caja26('Por sector', 'Cada proceso cuenta en un solo sector, así que juntos suman ' + fN(base.length) + '; al tocar uno se abre su informe.', barras26(sp, Math.max.apply(null, sp.map(function (x) { return x[1]; }).concat([1])), 'data-s20', null));
  } else {
    var tp = contar15(rs, 'tipo');
    c1 = caja26('Tipo de contrato', 'Qué se contrata según la clasificación de SECOP.', barras26(tp.slice(0, 8), Math.max(1, tp.length ? tp[0][1] : 1), null, null, 'var(--s3)'));
  }
  var c2 = caja26('Por departamento', dp ? 'Estás viendo solo ' + esc(dp) + '; tócalo otra vez para ver todo el país.' : 'Departamento de la entidad que contrata; al tocar uno se filtra todo el informe.',
    barras26((dp ? [[dp, rs.length]] : deps.slice(0, 8)), Math.max(1, dp ? rs.length : (deps.length ? deps[0][1] : 1)), 'data-d26', dp || null, 'var(--s2)') +
    (!dp && deps.length > 8 ? '<p class="x26" style="margin:10px 0 0">Y ' + pl20(deps.length - 8, 'departamento más', 'departamentos más') + ' con ' + pl20(deps.slice(8).reduce(function (a, x) { return a + x[1]; }, 0), 'proceso', 'procesos') + '.</p>' : ''));
  var c3 = caja26('Entidades con más procesos', 'Quién tiene más procesos abiertos en esta selección.', barras26(ents.slice(0, 8), Math.max(1, ents.length ? ents[0][1] : 1), null, null, 'var(--s6)'));
  return '<div class="g26">' + cab + g1 + g2 + g3 + pri + may + c1 + c2 + c3 + '</div>' +
    '<p class="pi24">Los datos son del SECOP II, publicados en Datos Abiertos Colombia con algunos días de retraso. El sector se asigna por el código y las palabras del proceso: aquí cada proceso cuenta en un solo sector, el principal; en Ofertas SECOP un proceso puede salir en varios. Como la fuente recorta los títulos, confirma fechas, valor y requisitos en SECOP antes de ofertar.</p>';
}

VISTAS.secopres = (function (prev) {
  return function () {
    var ab = abiertas20(); if (!ab) return prev.apply(this, arguments);
    var dp = S.r26d || '', base = dp ? ab.filter(function (f) { return f.dep === dp; }) : ab;
    var ls = SECT15.map(function (x) { return { k: x.k, n: x.n }; }).concat([{ k: 'otros', n: 'Otros sectores' }]), de = cnt(base, sector21);
    var bot = function (k, n, c) { return '<button type="button" data-s20="' + k + '" class="' + (k === (S.r20s || '') ? 'on' : '') + '" aria-pressed="' + (k === (S.r20s || '')) + '"><span>' + esc(n) + '</span><small>' + fN(c) + '</small></button>'; };
    return '<div class="cab19"><h2>Resumen SECOP</h2><p>Elige un sector o un departamento: todo el informe cambia</p></div><div class="sx21" role="group" aria-label="Sector">' + bot('', 'Todos los sectores', base.length) + ls.map(function (x) { return bot(x.k, x.n, de[x.k] || 0); }).join('') + '</div><div class="r26">' + informe26(ab) + '</div>';
  };
})(VISTAS.secopres);

document.addEventListener('click', function (e) {
  var t = e.target, b; if (!t || !t.closest || S.vista !== 'secopres') return;
  if ((b = t.closest('[data-d26]'))) { e.preventDefault(); e.stopPropagation(); var d = b.getAttribute('data-d26'); S.r26d = d && d !== S.r26d ? d : ''; pintar(); return; }
  if (t.closest('[data-cp26]')) { e.preventDefault(); e.stopPropagation(); S.cp24 = S.cp26; copiar24(); return; }
  if (t.closest('[data-v26]')) { e.preventDefault(); e.stopPropagation(); SC15.f = vacio15(); if (S.r20s && S.r20s !== 'otros') SC15.f.sec = [S.r20s]; if (S.r26d) SC15.f.dep = S.r26d; SC15.pag = 25; S.vista = 'secop'; pintar(); window.scrollTo(0, 0); }
}, true);
