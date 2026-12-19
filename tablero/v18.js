/* ====================== v18 · Tres páginas: Resumen macro, Ofertas SECOP y Noticias ======================
   Un solo juego de filtros arriba (foco, departamento, municipio) y todo responde a él.
   Resumen: comparativo de noticias por foco (hoy, ayer, 7 días, 30 días, 3 meses, 1 año) y, en Seguridad,
   los hechos con su cantidad: asesinatos, secuestros, robos, extorsiones, masacres y atentados, con
   la misma comparación y la cifra oficial de la Policía para el mes, los 3 meses y el año.
   Noticias: las historias con su foto, ordenadas por foco.
*/
S.r18g = '';                       // foco elegido ('' = todos)
S.n18N = {};                       // cuántas historias se ven por foco en Noticias
// Los filtros escondidos de la barra lateral no deben recortar nada: se arranca limpio.
S.f.cats = CATS.slice(); S.f.crit = 1; S.f.tono = 'Todos'; S.f.amb = 'Todos';
var PUBLICO = R.r === 'publico';

TABS = [['hoy', 'Resumen'], ['secop', 'Ofertas SECOP'], ['noticias', 'Noticias']].concat(ADMIN ? [['accesos', 'Accesos']] : []);
VISTA_NOM.hoy = 'Resumen'; VISTA_NOM.secop = 'Ofertas SECOP'; VISTA_NOM.noticias = 'Noticias';
DESPUES.push(function () {
  var b = document.querySelector('#bnav [data-tab="secop"] span'); if (b) b.textContent = 'SECOP';
  if (PUBLICO) {
    var s = document.getElementById('bsalir'); if (s) s.style.display = 'none';
    var ses = document.querySelector('.ses,#ses,#sesion'); if (ses) ses.innerHTML = 'Acceso libre';
  }
});

(function () {
  var css = '' +
    'body[data-v="hoy"] #barra,body[data-v="noticias"] #barra,body[data-v="secop"] #barra{display:none}' +
    '.f18{position:sticky;top:64px;z-index:20;background:var(--bg,#070B14);padding:10px 0 12px;margin:-4px 0 14px;border-bottom:1px solid var(--line)}' +
    '.f18 .fila{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.f18 .fila+.fila{margin-top:8px}' +
    '.f18 .ch{font:600 12.5px var(--sans);border:1px solid var(--line);background:var(--panel);color:var(--dim);border-radius:999px;padding:6px 12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}' +
    '.f18 .ch i{width:8px;height:8px;border-radius:50%;background:var(--c,var(--acc))}.f18 .ch small{opacity:.7;font-weight:500}' +
    '.f18 .ch.on{color:var(--ink);border-color:var(--c,var(--acc));box-shadow:0 0 0 1px var(--c,var(--acc)) inset}' +
    '.f18 select,.f18 input{font:500 13px var(--sans);background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:7px 10px;min-height:36px}' +
    '.f18 select{min-width:190px}.f18 input{min-width:240px;flex:1 1 240px;max-width:420px}.f18 select:focus,.f18 input:focus{outline:2px solid var(--acc);outline-offset:1px}' +
    '.f18 .seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}.f18 .seg button{font:600 12.5px var(--sans);background:var(--panel);color:var(--dim);border:0;padding:8px 11px;cursor:pointer}' +
    '.f18 .seg button.on{background:var(--panel2);color:var(--ink);box-shadow:inset 0 -2px 0 var(--acc)}' +
    '.f18 .x{font:600 12.5px var(--sans);background:none;border:0;color:var(--acc);cursor:pointer;padding:8px 4px}' +
    '.h18{font:800 clamp(20px,2.2vw,28px)/1.3 var(--sans);color:var(--ink);margin:4px 0 4px;max-width:1100px}.h18 b{color:var(--acc)}' +
    '.s18{font-size:13px;color:var(--dim);margin:0 0 18px}' +
    '.sec18{margin:0 0 22px}.sec18>h3{font:800 18px var(--sans);color:var(--ink);margin:0 0 4px}.sec18>p{font-size:12.5px;color:var(--dim);margin:0 0 10px;line-height:1.45;max-width:900px}' +
    '.t18w{overflow-x:auto;background:var(--panel);border:1px solid var(--line);border-radius:16px}' +
    '.t18{width:100%;border-collapse:collapse;font-size:13.5px;min-width:900px}.t18 th{font:700 11px var(--sans);letter-spacing:.04em;text-transform:uppercase;color:var(--mute);text-align:right;padding:12px 12px 8px;border-bottom:1px solid var(--line);white-space:nowrap}' +
    '.t18 th:first-child,.t18 td:first-child{text-align:left}.t18 td{padding:10px 12px;border-bottom:1px solid var(--line2);text-align:right;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.t18 tr:last-child td{border-bottom:0}.t18 tbody tr{cursor:pointer}.t18 tbody tr:hover td{background:var(--panel2)}.t18 tr.tot td{font-weight:800;background:color-mix(in srgb,var(--acc) 8%,transparent)}' +
    '.t18 td .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:8px;vertical-align:1px}.t18 td.na{color:var(--mute)}' +
    '.t18 .sep{border-left:1px solid var(--line)}' +
    '.d18{font-weight:700;white-space:nowrap}.c18 td+td{white-space:nowrap}.d18.up{color:#F87171}.d18.dn{color:#34D399}.d18.eq{color:var(--dim)}.d18.neu{color:var(--ink)}' +
    '.g18{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}' +
    '.c18{background:var(--panel);border:1px solid var(--line);border-top:3px solid var(--c,var(--neg));border-radius:16px;padding:14px 16px}' +
    '.c18 h4{margin:0;font:800 15px var(--sans);color:var(--ink);display:flex;justify-content:space-between;gap:8px}.c18 h4 small{font:500 11.5px var(--sans);color:var(--mute)}' +
    '.c18 .hoy{display:flex;align-items:baseline;gap:8px;margin:6px 0 10px;flex-wrap:wrap}.c18 .hoy b{font:800 34px/1 var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.c18 .hoy span{font-size:12.5px;color:var(--dim)}' +
    '.c18 table{width:100%;border-collapse:collapse;font-size:12.5px}.c18 td,.c18 th{padding:6px 4px;border-top:1px solid var(--line2);text-align:right;font-variant-numeric:tabular-nums}' +
    '.c18 th{font:700 10.5px var(--sans);color:var(--mute);text-transform:uppercase;letter-spacing:.04em;border-top:0}.c18 td:first-child,.c18 th:first-child{text-align:left;color:var(--dim)}' +
    '.c18 tr.of td:first-child{color:var(--ink)}.c18 tr.of td:first-child small{display:block;color:var(--mute);font-size:10.5px}.c18 tr.cab td{font:700 10.5px var(--sans);color:var(--acc);text-transform:uppercase;letter-spacing:.05em;padding-top:10px;text-align:left}' +
    '.c18 td.na{color:var(--mute)}' +
    '.m18{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:12px}' +
    '.p18{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px 16px;min-width:0}.p18 h4{margin:0 0 8px;font:800 15px var(--sans);color:var(--ink)}' +
    '.l18{list-style:none;margin:0;padding:0;display:grid;gap:10px}.l18 li{display:grid;grid-template-columns:72px minmax(0,1fr);gap:10px;align-items:start}' +
    '.l18 .im{width:72px;height:54px;border-radius:8px;background:var(--panel2) center/cover no-repeat;overflow:hidden}.l18 .im img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.l18 a{color:var(--ink);font:600 13.5px/1.4 var(--sans);text-decoration:none}.l18 a:hover{text-decoration:underline}.l18 .me{font-size:11.5px;color:var(--mute);margin-top:3px}' +
    '.dl18{display:grid;gap:6px}.dl18 button{display:grid;grid-template-columns:minmax(0,1fr) 50px;gap:3px 8px;background:none;border:0;padding:4px 6px;margin:0 -6px;border-radius:8px;cursor:pointer;color:var(--ink);font:500 13px var(--sans);text-align:left}' +
    '.dl18 button:hover{background:var(--panel2)}.dl18 button .n{text-align:right;color:var(--dim);font-variant-numeric:tabular-nums}.dl18 button .b{grid-column:1/span 2;height:5px;border-radius:3px;background:var(--line2);overflow:hidden}.dl18 button .b i{display:block;height:100%;background:var(--acc)}' +
    '.nt18{font-size:11.5px;color:var(--mute);margin:8px 0 0;line-height:1.5}' +
    /* Noticias */
    '.top18{display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px;margin-bottom:22px;align-items:start}.top18 .v7c{grid-column:auto!important}.top18 .v7im,.gr18 .v7im{aspect-ratio:16/10;height:auto!important;min-height:0!important}.top18>.v7c:first-child .v7tt{font-size:20px;line-height:1.3}' +
    '.fo18{margin:0 0 26px}.fo18 h3{display:flex;align-items:center;gap:10px;font:800 18px var(--sans);color:var(--ink);margin:0 0 10px}.fo18 h3 i{width:12px;height:12px;border-radius:50%;background:var(--c)}' +
    '.fo18 h3 small{font:500 12.5px var(--sans);color:var(--dim)}.fo18 h3 button{margin-left:auto;font:600 12.5px var(--sans);background:none;border:0;color:var(--acc);cursor:pointer}' +
    '.gr18{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}' +
    '.mas18{display:block;margin:10px auto 0;font:600 13px var(--sans);border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:9px 16px;cursor:pointer}' +
    '@media (max-width:1100px){.g18{grid-template-columns:repeat(2,minmax(0,1fr))}.gr18{grid-template-columns:repeat(2,minmax(0,1fr))}.m18{grid-template-columns:1fr}.top18{grid-template-columns:1fr 1fr}.top18>*:first-child{grid-column:1/span 2}}' +
    '@media (max-width:640px){.g18,.gr18,.top18{grid-template-columns:1fr}.top18>*:first-child{grid-column:auto}.f18{top:56px}.f18 select,.f18 input{min-width:0;flex:1 1 100%;max-width:none}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();

/* ---------------- utilidades ---------------- */
function dia18(ts) { return new Date(ts - 5 * 36e5).toISOString().slice(0, 10); }
function sumaDias18(d, k) { var t = Date.parse(d + 'T12:00:00Z') + k * 864e5; return new Date(t).toISOString().slice(0, 10); }
function fechaCorta18(d) { var p = String(d).split('-'); var m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; return p.length === 3 ? Number(p[2]) + ' ' + m[Number(p[1]) - 1] : d; }
function mesTxt18(m) { var p = String(m).split('-'); var n = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']; return p.length === 2 ? n[Number(p[1]) - 1] + ' ' + p[0] : m; }
function mesMas18(m, k) { var p = m.split('-'), y = Number(p[0]), mm = Number(p[1]) - 1 + k; y += Math.floor(mm / 12); mm = ((mm % 12) + 12) % 12; return y + '-' + String(mm + 1).padStart(2, '0'); }
// Cambio en %, con color: en hechos de seguridad subir es malo (rojo); en noticias es neutro.
function delta18(a, b, malo) {
  if (a == null || b == null || !isFinite(a) || !isFinite(b)) return '<span class="d18 eq">—</span>';
  if (!b) return a ? '<span class="d18 ' + (malo ? 'up' : 'neu') + '">nuevo</span>' : '<span class="d18 eq">igual</span>';
  var p = (a - b) / b * 100, r = Math.round(p);
  if (r === 0) return '<span class="d18 eq">igual</span>';
  var cl = malo ? (r > 0 ? 'up' : 'dn') : 'neu';
  return '<span class="d18 ' + cl + '">' + (r > 0 ? '▲ +' : '▼ −') + fN(Math.abs(r)) + ' %</span>';
}
function filtroTxt18() {
  var o = []; if (S.r18g) o.push(S.r18g); if (S.f.dep) o.push(nomDep(S.f.dep)); if (S.f.mun && (!S.f.dep || nomDep(S.f.dep).indexOf(S.f.mun) !== 0)) o.push(S.f.mun);
  return o.length ? o.join(' · ') : 'Colombia · todos los focos';
}
function filasVivo18(a, b, conGrupo) {
  return rowsEntre(a, b).filter(function (r) { return !conGrupo || !S.r18g || GRUPO_DE[r.cat] === S.r18g; });
}

/* ---------------- barra de filtros única ---------------- */
function barra18(conNoticias) {
  var base = rowsEntre(now() - 24 * H, now());
  var cg = cnt(base, function (r) { return GRUPO_DE[r.cat]; });
  var orden = (typeof GRUPO_ORDEN !== 'undefined' ? GRUPO_ORDEN : Object.keys(GRUPOS));
  var chips = '<button type="button" class="ch' + (S.r18g ? '' : ' on') + '" data-r18g="" style="--c:var(--acc)"><i></i>Todos los focos</button>' +
    orden.map(function (g) { return '<button type="button" class="ch' + (S.r18g === g ? ' on' : '') + '" data-r18g="' + esc(g) + '" style="--c:' + COLG[g] + '"><i></i>' + esc(g) + '<small>' + fN(cg[g] || 0) + '</small></button>'; }).join('');
  var dm = S.f.dep, mm = S.f.mun; S.f.dep = null; S.f.mun = null;
  var todos; try { todos = rowsEntre(now() - 48 * H, now()); } finally { S.f.dep = dm; S.f.mun = mm; }
  var cd = cnt(todos.filter(function (r) { return DEPTO[r.iso]; }), function (r) { return r.iso; });
  var deps = Object.keys(DEPTO).sort(function (a, b) { return DEPTO[a].localeCompare(DEPTO[b]); });
  var sd = '<select data-r18dep aria-label="Departamento"><option value="">Todo el país</option>' + deps.map(function (k) { return '<option value="' + k + '"' + (S.f.dep === k ? ' selected' : '') + '>' + esc(DEPTO[k]) + (cd[k] ? ' (' + fN(cd[k]) + ')' : '') + '</option>'; }).join('') + '</select>';
  var mus = top(cnt(todos.filter(function (r) { return r.ciu && r.ciu !== 'Sin ciudad' && r.ciu !== 'Sin dato' && (!S.f.dep || r.iso === S.f.dep); }), function (r) { return r.ciu; }), 150);
  if (S.f.mun && !mus.some(function (x) { return x[0] === S.f.mun; })) mus.unshift([S.f.mun, 0]);
  var sm = '<select data-r18mun aria-label="Municipio"><option value="">' + (S.f.dep ? 'Todo ' + esc(DEPTO[S.f.dep]) : 'Todos los municipios') + '</option>' + mus.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (S.f.mun === x[0] ? ' selected' : '') + '>' + esc(x[0]) + '</option>'; }).join('') + '</select>';
  var extra = '';
  if (conNoticias) {
    extra = '<span class="seg" role="group" aria-label="Periodo">' + [6, 12, 24, 48].map(function (h) { return '<button type="button" data-r18h="' + h + '" class="' + (S.f.h === h ? 'on' : '') + '">' + (h === 24 ? 'Último día' : h === 48 ? '2 días' : h + ' h') + '</button>'; }).join('') + '</span>' +
      '<input id="r18q" type="search" maxlength="60" autocomplete="off" placeholder="Buscar en titulares, medios o lugares" value="' + esc(S.f.q || '') + '">';
  }
  var hay = S.r18g || S.f.dep || S.f.mun || (conNoticias && S.f.q);
  return '<div class="f18" role="group" aria-label="Filtros"><div class="fila">' + chips + '</div><div class="fila">' + sd + sm + extra + (hay ? '<button type="button" class="x" data-r18x>Quitar filtros</button>' : '') + '</div></div>';
}

/* ---------------- comparativo de noticias por foco ---------------- */
function sumaSerie18(s, L, n, off) { if (!s || !s.v) return null; var fin = L - off, ini = fin - n; if (ini < 0) return null; var t = 0; for (var i = ini; i < fin; i++) t += s.v[i] || 0; return t; }
function comparativo18() {
  var p = P(), L = p ? p.fechas.length : 0, t = now();
  var hoyR = filasVivo18(t - 24 * H, t, false), ayerR = filasVivo18(t - 48 * H, t - 24 * H, false);
  var grupoDe = function (r) { return GRUPO_DE[r.cat]; };
  var filas;
  if (S.r18g) {
    filas = [{ k: S.r18g, n: S.r18g, c: COLG[S.r18g], tot: true, de: function (r) { return grupoDe(r) === S.r18g; }, s: !S.f.dep && !S.f.mun ? serieDe('grupo', S.r18g) : null }]
      .concat(GRUPOS[S.r18g].map(function (c) { return { k: c, n: c, c: COL[c], de: function (r) { return r.cat === c; }, s: !S.f.dep && !S.f.mun ? serieDe('tema', c) : null }; }));
  } else {
    filas = [{ k: '', n: S.f.mun ? S.f.mun : S.f.dep ? nomDep(S.f.dep) : 'Colombia, todas las noticias', c: 'var(--acc)', tot: true, de: function () { return true; }, s: S.f.mun ? null : S.f.dep ? serieDe('depto', S.f.dep) : null, total: !S.f.dep && !S.f.mun }]
      .concat(Object.keys(GRUPOS).map(function (g) { return { k: g, n: g, c: COLG[g], de: function (r) { return grupoDe(r) === g; }, s: !S.f.dep && !S.f.mun ? serieDe('grupo', g) : null, g: g }; }));
  }
  // Total nacional del histórico: suma de los grupos.
  if (filas[0].total && p) { var v = new Array(L).fill(0); Object.keys(GRUPOS).forEach(function (g) { var s = serieDe('grupo', g); if (s) for (var i = 0; i < L; i++) v[i] += s.v[i] || 0; }); filas[0].s = { v: v }; }
  var anio = L > 365 + 1;
  var cel = function (v) { return v == null ? '<td class="na">—</td>' : '<td>' + fN(v) + '</td>'; };
  var cuerpo = filas.map(function (f) {
    var h = hoyR.filter(f.de).length, a = ayerR.filter(f.de).length;
    var w7 = sumaSerie18(f.s, L, 7, 0), w7p = sumaSerie18(f.s, L, 7, 7), w30 = sumaSerie18(f.s, L, 30, 0), w30p = sumaSerie18(f.s, L, 30, 30), w90 = sumaSerie18(f.s, L, 90, 0), w90p = sumaSerie18(f.s, L, 90, 90);
    var y30 = anio ? sumaSerie18(f.s, L, 30, 365) : null;
    var attr = f.tot ? '' : ' data-r18g="' + esc(f.g || S.r18g) + '"';
    return '<tr class="' + (f.tot ? 'tot' : '') + '"' + (f.g ? ' data-r18g="' + esc(f.g) + '"' : '') + ' tabindex="0"><td><span class="dot" style="background:' + f.c + '"></span>' + esc(f.n) + '</td>' +
      '<td class="sep">' + fN(h) + '</td><td>' + fN(a) + '</td><td>' + delta18(h, a, false) + '</td>' +
      cel(w7).replace('<td', '<td class="sep"') + '<td>' + (w7 == null ? '<span class="d18 eq">—</span>' : delta18(w7, w7p, false)) + '</td>' +
      cel(w30).replace('<td', '<td class="sep"') + '<td>' + (w30 == null ? '<span class="d18 eq">—</span>' : delta18(w30, w30p, false)) + '</td>' +
      cel(w90).replace('<td', '<td class="sep"') + '<td>' + (w90 == null ? '<span class="d18 eq">—</span>' : delta18(w90, w90p, false)) + '</td>' +
      '<td class="sep">' + (y30 == null ? '<span class="d18 eq">—</span>' : delta18(w30, y30, false)) + '</td></tr>';
  }).join('');
  var nota = 'Hoy son las últimas 24 horas y ayer las 24 anteriores, contadas en vivo. 7 días, 30 días y 3 meses salen del histórico diario' + (p ? ', cerrado al ' + fechaCorta18(p.fechas[L - 1]) : '') + ', y cada cambio compara con el periodo igual inmediatamente anterior.';
  if (S.f.dep && !S.f.mun) nota += ' Con un departamento elegido, el histórico existe para el total del departamento, no por foco.';
  if (S.f.mun) nota += ' Con un municipio elegido solo hay cifras en vivo.';
  if (!anio && p) nota += ' La comparación contra hace un año aparece el ' + fechaCorta18(sumaDias18(p.fechas[0], 366)) + ' ' + sumaDias18(p.fechas[0], 366).slice(0, 4) + ', cuando el histórico, que empieza el ' + fechaCorta18(p.fechas[0]) + ', cumpla un año.';
  return '<section class="sec18"><h3>Noticias por foco</h3><p>Cuántas noticias hay de cada foco y cómo cambian frente a ayer, la semana, el mes y los 3 meses anteriores. Toca un foco para ver sus temas.</p>' +
    '<div class="t18w"><table class="t18"><thead><tr><th>' + (S.r18g ? 'Tema' : 'Foco') + '</th><th class="sep">Hoy</th><th>Ayer</th><th>Cambio</th><th class="sep">7 días</th><th>vs 7 anteriores</th><th class="sep">30 días</th><th>vs 30 anteriores</th><th class="sep">3 meses</th><th>vs 3 anteriores</th><th class="sep">vs hace 1 año</th></tr></thead><tbody>' + cuerpo + '</tbody></table></div>' +
    '<p class="nt18">' + nota + '</p></section>';
}

/* ---------------- hechos: seguridad y ambiente ---------------- */
var SEG18 = [
  { n: 'Asesinatos', tipos: ['homicidio', 'feminicidio', 'masacre'], of: 'homicidio', ofn: 'Homicidios' },
  { n: 'Secuestros', tipos: ['secuestro'], of: 'secuestro', ofn: 'Secuestros' },
  { n: 'Robos', tipos: ['hurto'], of: null, ofn: '' },
  { n: 'Extorsiones', tipos: ['extorsion'], of: 'extorsion', ofn: 'Extorsiones' },
  { n: 'Masacres', tipos: ['masacre'], of: 'masacre', ofn: 'Víctimas de masacres' },
  { n: 'Atentados y ataques', tipos: ['atentado', 'ataque_fuerza_publica'], of: 'terrorismo', ofn: 'Terrorismo' }
];
var AMB18 = [
  { n: 'Sismos', tipos: ['sismo'] }, { n: 'Inundaciones y deslizamientos', tipos: ['inundacion', 'deslizamiento'] },
  { n: 'Incendios forestales', tipos: ['incendio_forestal'] }, { n: 'Alertas ambientales', tipos: ['alerta_ambiental', 'contaminacion', 'deforestacion'] }
];
function conteoFilas18() {
  var H2 = S.H || {}, c = H2.conteo;
  if (c && c.length) return c;
  // Mientras llega la hoja CONTEO, se arma con los hechos cargados.
  var o = {};
  (H2.hechos || []).forEach(function (h) {
    if (h.estado === 'retirado' || h.estado === 'anunciado') return;
    var d = (h.fecha || h.primera || '').slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return;
    var k = d + '|' + h.tipo + '|' + h.iso + '|' + (h.mun || '');
    o[k] = o[k] || [d, h.tipo, h.iso, h.mun || '', 0, 0]; o[k][4]++; o[k][5] += Number(h.valor) || 0;
  });
  return Object.keys(o).map(function (k) { return o[k]; });
}
function hechosEntre18(filas, tipos, d0, d1) {
  var t = 0;
  filas.forEach(function (f) {
    if (f[0] < d0 || f[0] > d1 || tipos.indexOf(f[1]) < 0) return;
    if (S.f.dep && f[2] !== S.f.dep) return;
    if (S.f.mun && f[3] !== S.f.mun) return;
    t += f[4];
  });
  return t;
}
function oficial18(delito) {
  var O = S.H && S.H.oficial; if (!delito || !O || !O.filas) return null;
  var iso = S.f.dep || 'CO', m = {};
  O.filas.forEach(function (f) { if (f[0] === delito && f[2] === iso) m[f[1]] = { v: f[3], p: f[4] }; });
  var meses = Object.keys(m).sort(); if (!meses.length) return null;
  var cerr = meses.filter(function (k) { return !m[k].p; }); if (!cerr.length) return null;
  var u = cerr[cerr.length - 1], val = function (k) { return m[k] ? m[k].v : null; };
  var tres = function (k0) { var s = 0; for (var i = 0; i < 3; i++) { var v = val(mesMas18(k0, -i)); if (v == null) return null; s += v; } return s; };
  return { mes: u, v: val(u), ant: val(mesMas18(u, -1)), t3: tres(u), t3a: tres(mesMas18(u, -3)), yoy: val(mesMas18(u, -12)), meta: (O.meta || {})[delito] };
}
function tarjetaHecho18(def, filas, hoy, cob, color) {
  var ayer = sumaDias18(hoy, -1);
  var h = hechosEntre18(filas, def.tipos, hoy, hoy), a = hechosEntre18(filas, def.tipos, ayer, ayer);
  var win = function (n, off) { var d1 = sumaDias18(hoy, -off), d0 = sumaDias18(d1, -(n - 1)); return d0 < cob ? null : hechosEntre18(filas, def.tipos, d0, d1); };
  var w7 = win(7, 0), w7p = win(7, 7), w30 = win(30, 0), w30p = win(30, 30), w90 = win(90, 0), w90p = win(90, 90);
  var parc = function (n) { var d0 = sumaDias18(hoy, -(n - 1)); return hechosEntre18(filas, def.tipos, d0 < cob ? cob : d0, hoy); };
  var fila = function (et, v, p, nota) { return '<tr><td>' + et + '</td><td>' + (v == null ? '<span class="na">' + (nota || '—') + '</span>' : fN(v)) + '</td><td>' + (p == null ? '<span class="na">—</span>' : fN(p)) + '</td><td>' + (v == null || p == null ? '<span class="d18 eq">—</span>' : delta18(v, p, color === 'seg')) + '</td></tr>'; };
  var rows = '<tr class="cab"><td colspan="4">Prensa, contado por el radar</td></tr>' +
    fila('Hoy vs ayer', h, a) +
    fila('7 días vs 7 anteriores', w7 != null ? w7 : null, w7p, w7 == null ? fN(parc(7)) + ' desde ' + fechaCorta18(cob) : '') +
    fila('30 días vs 30 anteriores', w30, w30p, w30 == null ? fN(parc(30)) + ' desde ' + fechaCorta18(cob) : '') +
    fila('3 meses vs 3 anteriores', w90, w90p, w90 == null ? 'desde el ' + fechaCorta18(sumaDias18(cob, 180)) + ' de ' + sumaDias18(cob, 180).slice(0, 4) : '');
  if (color === 'seg') {
    var o = oficial18(def.of);
    if (o) {
      var fo = function (et, sub, v, p) { return '<tr class="of"><td>' + et + '<small>' + sub + '</small></td><td>' + (v == null ? '<span class="na">—</span>' : fN(v)) + '</td><td>' + (p == null ? '<span class="na">—</span>' : fN(p)) + '</td><td>' + (v == null || p == null ? '<span class="d18 eq">—</span>' : delta18(v, p, true)) + '</td></tr>'; };
      rows += '<tr class="cab"><td colspan="4">Policía Nacional, cifra oficial' + (S.f.mun ? ' del departamento' : '') + '</td></tr>' +
        fo('Mes vs mes anterior', mesTxt18(o.mes) + ' vs ' + mesTxt18(mesMas18(o.mes, -1)), o.v, o.ant) +
        fo('3 meses vs 3 anteriores', mesTxt18(mesMas18(o.mes, -2)) + ' a ' + mesTxt18(o.mes), o.t3, o.t3a) +
        fo('Mes vs hace 1 año', mesTxt18(o.mes) + ' vs ' + mesTxt18(mesMas18(o.mes, -12)), o.v, o.yoy);
    } else if (def.n === 'Robos') {
      rows += '<tr class="cab"><td colspan="4">Policía Nacional, cifra oficial</td></tr><tr><td colspan="4" class="na" style="text-align:left">La serie oficial de hurtos se está integrando: datos.gov.co no respondía al conectarla.</td></tr>';
    }
  }
  return '<article class="c18" style="--c:' + (color === 'seg' ? '#EF4444' : '#22C55E') + '"><h4>' + esc(def.n) + '<small>' + (def.of && color === 'seg' ? 'prensa y Policía' : 'prensa') + '</small></h4>' +
    '<div class="hoy"><b>' + fN(h) + '</b><span>hechos hoy · ' + fN(a) + ' ayer</span>' + delta18(h, a, color === 'seg') + '</div>' +
    '<table><thead><tr><th>Comparación</th><th>Actual</th><th>Anterior</th><th>Cambio</th></tr></thead><tbody>' + rows + '</tbody></table></article>';
}
function bloqueHechos18(tipo) {
  var filas = conteoFilas18(), hoy = dia18(now());
  if (!S.H || !S.H.listo) return '<section class="sec18"><h3>' + (tipo === 'seg' ? 'Seguridad: hechos y cantidades' : 'Ambiente: hechos y cantidades') + '</h3><p>Cargando los hechos…</p></section>';
  var cob = filas.reduce(function (m, f) { return f[0] < m ? f[0] : m; }, hoy);
  var defs = tipo === 'seg' ? SEG18 : AMB18;
  var tit = tipo === 'seg' ? 'Seguridad: hechos y cantidades' : 'Ambiente: hechos y cantidades';
  var lead = tipo === 'seg'
    ? 'Un hecho es un caso real, no una noticia: diez medios que cuentan el mismo asesinato son un solo hecho. El radar los cuenta desde el ' + fechaCorta18(cob) + '; la Policía publica su cifra oficial por mes, con semanas de rezago, y con ella se comparan el mes, los 3 meses y el año.'
    : 'Eventos ambientales detectados en la prensa y contados como casos únicos desde el ' + fechaCorta18(cob) + '.';
  return '<section class="sec18"><h3>' + tit + ' · ' + esc(S.f.mun || (S.f.dep ? nomDep(S.f.dep) : 'Colombia')) + '</h3><p>' + lead + '</p><div class="g18">' +
    defs.map(function (d) { return tarjetaHecho18(d, filas, hoy, cob, tipo); }).join('') + '</div></section>';
}

/* ---------------- dónde pasa y lo que hay que saber ---------------- */
function mapa18() {
  var t = now(), rs = filasVivo18(t - 24 * H, t, true);
  var dm = S.f.dep, mm = S.f.mun; S.f.dep = null; S.f.mun = null;
  var pais; try { pais = rowsEntre(t - 24 * H, t).filter(function (r) { return !S.r18g || GRUPO_DE[r.cat] === S.r18g; }); } finally { S.f.dep = dm; S.f.mun = mm; }
  var regs = pais.filter(function (r) { return r.amb === 'Regional' && DEPTO[r.iso]; }), ag = datosDep9(regs);
  var ks = Object.keys(ag).sort(function (a, b) { return ag[b].n - ag[a].n; }).slice(0, 8), mx = ks.length ? ag[ks[0]].n : 1;
  var lista = ks.map(function (k) { return '<button type="button" data-r18d="' + k + '"><span>' + esc(nomDep(k)) + (S.f.dep === k ? ' · elegido' : '') + '</span><span class="n">' + fN(ag[k].n) + '</span><span class="b"><i style="width:' + Math.round(ag[k].n / mx * 100) + '%"></i></span></button>'; }).join('');
  var hs = historias(rs).slice(0, 6);
  var claves = hs.length ? '<ul class="l18">' + hs.map(function (h) {
    var f = fotoDe(h), r = (f && f.r) || h.r, u = /^https?:\/\//.test(r.url || '') ? r.url : '';
    var im = f ? '<div class="im"><img src="' + esc(f.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" data-quitar="1"></div>' : '<div class="im"></div>';
    return '<li>' + im + '<div>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.t) + '</a>' : '<span class="l18t">' + esc(r.t) + '</span>') +
      '<div class="me">' + esc(r.src) + (h.medios > 1 ? ' y ' + fN(h.medios - 1) + ' medios más' : '') + ' · ' + esc(GRUPO_DE[r.cat] || '') + (r.crit >= 4 ? ' · grave' : '') + '</div></div></li>';
  }).join('') + '</ul>' : '<p class="nt18">Sin noticias con estos filtros.</p>';
  return '<section class="sec18"><div class="m18"><div class="p18"><h4>Lo que hay que saber · ' + esc(filtroTxt18()) + '</h4>' + claves + '<button type="button" class="x" data-tab="noticias" style="margin-top:8px;background:none;border:0;color:var(--acc);font:600 12.5px var(--sans);cursor:pointer">Ver todas las noticias →</button></div>' +
    '<div class="p18"><h4>Dónde pasa · últimas 24 horas</h4>' + reg('m18map', 0, 260, function (c, w, hh, T) { return dMapa9(c, w, hh, T, ag, aggCiu(regs), S.f.dep, 'n'); }) +
    '<div class="dl18" style="margin-top:8px">' + lista + '</div><p class="nt18">Toca un departamento para filtrar toda la página.</p></div></div></section>';
}

/* ---------------- página 1: Resumen ---------------- */
VISTAS.hoy = function (X) {
  cargarPred(); cargarHechos();
  var t = now(), h = filasVivo18(t - 24 * H, t, true), a = filasVivo18(t - 48 * H, t - 24 * H, true);
  var gr = h.filter(function (r) { return r.crit >= 4; }).length, pc = a.length ? (h.length - a.length) / a.length * 100 : NaN;
  var titular = esc(filtroTxt18()) + ': <b>' + fN(h.length) + '</b> noticias en las últimas 24 horas' + (isFinite(pc) ? (Math.round(pc) === 0 ? ', igual que ayer' : ', ' + (pc > 0 ? fN(Math.round(pc)) + ' % más' : fN(Math.abs(Math.round(pc))) + ' % menos') + ' que ayer') : '') + '; ' + fN(gr) + ' son graves.';
  var verSeg = !S.r18g || S.r18g === 'Seguridad y paz', verAmb = !S.r18g || S.r18g === 'Ciencia y ambiente';
  return barra18(false) + '<h2 class="h18">' + titular + '</h2><p class="s18">Primero las cifras por foco, luego los hechos con su cantidad y al final dónde pasa y lo que hay que saber. Todo responde a los filtros de arriba.</p>' +
    comparativo18() + (verSeg ? bloqueHechos18('seg') : '') + (verAmb ? bloqueHechos18('amb') : '') + mapa18();
};
VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;

/* ---------------- página 2: SECOP sigue el departamento elegido ---------------- */
(function () {
  var prev = VISTAS.secop;
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/d\.c\.?|distrito capital de/g, '').trim(); }
  VISTAS.secop = function (X) {
    if (SC15 && SC15.estado === 'listo' && S.f.dep !== SC15.depSync) {
      SC15.depSync = S.f.dep;
      var n = S.f.dep ? norm(DEPTO[S.f.dep]) : '';
      var hit = n ? contar15(SC15.filas, 'dep').filter(function (x) { return norm(x[0]) === n || norm(x[0]).indexOf(n) === 0 || n.indexOf(norm(x[0])) === 0; })[0] : null;
      SC15.f.dep = hit ? hit[0] : '';
    }
    return barra18(false) + prev.apply(this, arguments);
  };
})();

/* ---------------- página 3: Noticias con foto, ordenadas por foco ---------------- */
function noticias18(X) {
  var cur = (X && X.cur ? X.cur : ventana(S.f.h)).filter(function (r) { return !S.r18g || GRUPO_DE[r.cat] === S.r18g; });
  var hs = historias(cur);
  hs.forEach(function (h) { h.foto = !!fotoDe(h); h.tu = Math.max.apply(null, h.rs.map(function (r) { return r.ts; })); });
  var peso = function (h) { return (h.foto ? 100 : 0) + h.medios * 3 + h.crit * 2; };
  var arriba = hs.filter(function (h) { return h.foto; }).sort(function (a, b) { return b.medios - a.medios || b.crit - a.crit || b.tu - a.tu; }).slice(0, 3);
  var usados = {}; arriba.forEach(function (h) { usados[h.r.id || h.r.t] = 1; });
  var resto = hs.filter(function (h) { return !usados[h.r.id || h.r.t]; });
  var cab = '<h2 class="h18">' + esc(filtroTxt18()) + ': <b>' + fN(hs.length) + '</b> historias en ' + esc(periodoTxt(S.f.h)) + '</h2><p class="s18">' + fN(cur.length) + ' notas de ' + fN(Object.keys(cnt(cur, function (r) { return r.src; })).length) + ' medios, agrupadas en historias. Primero las principales, después cada foco con sus fotos.</p>';
  if (!hs.length) return barra18(true) + cab + '<div class="p18"><b>No hay noticias con estos filtros.</b> Quita un filtro o amplía el periodo.</div>';
  var top3 = arriba.length ? '<div class="top18">' + arriba.map(function (h) { return tarjetaFoto(h, ''); }).join('') + '</div>' : '';
  var grupos = S.r18g ? [S.r18g] : Object.keys(GRUPOS).filter(function (g) { return resto.some(function (h) { return GRUPO_DE[h.r.cat] === g; }); })
    .sort(function (a, b) { return resto.filter(function (h) { return GRUPO_DE[h.r.cat] === b; }).length - resto.filter(function (h) { return GRUPO_DE[h.r.cat] === a; }).length; });
  var secciones = grupos.map(function (g) {
    var lista = resto.filter(function (h) { return GRUPO_DE[h.r.cat] === g; }).sort(function (a, b) { return peso(b) - peso(a) || b.tu - a.tu; });
    if (!lista.length) return '';
    var n = S.n18N[g] || (S.r18g ? 24 : 8);
    return '<section class="fo18" style="--c:' + COLG[g] + '"><h3><i></i>' + esc(g) + '<small>' + fN(lista.length) + (lista.length === 1 ? ' historia' : ' historias') + '</small>' +
      (!S.r18g ? '<button type="button" data-r18g="' + esc(g) + '">Ver solo ' + esc(g) + ' →</button>' : '') + '</h3>' +
      '<div class="gr18">' + lista.slice(0, n).map(function (h) { return tarjetaFoto(h, ''); }).join('') + '</div>' +
      (lista.length > n ? '<button type="button" class="mas18" data-r18mas="' + esc(g) + '">Ver ' + fN(Math.min(S.r18g ? 24 : 8, lista.length - n)) + ' más de ' + fN(lista.length - n) + '</button>' : '') + '</section>';
  }).join('');
  return barra18(true) + cab + top3 + secciones;
}
VISTAS.noticias = noticias18;

/* ---------------- eventos ---------------- */
document.addEventListener('click', function (e) {
  var t = e.target; if (!t || !t.closest) return;
  var b;
  if ((b = t.closest('[data-r18g]'))) { e.preventDefault(); e.stopPropagation(); var g = b.getAttribute('data-r18g'); S.r18g = S.r18g === g && g ? '' : g; S.n18N = {}; pintar(); window.scrollTo(0, 0); return; }
  if ((b = t.closest('[data-r18d]'))) { e.preventDefault(); e.stopPropagation(); var d = b.getAttribute('data-r18d'); S.f.dep = S.f.dep === d ? null : d; S.f.mun = null; pintar(); return; }
  if ((b = t.closest('[data-r18h]'))) { e.preventDefault(); S.f.h = Number(b.getAttribute('data-r18h')); asegurar(S.f.h).then(pintar); return; }
  if ((b = t.closest('[data-r18mas]'))) { e.preventDefault(); var k = b.getAttribute('data-r18mas'); S.n18N[k] = (S.n18N[k] || (S.r18g ? 24 : 8)) + (S.r18g ? 24 : 8); var y = window.scrollY; pintar(); window.scrollTo(0, y); return; }
  if (t.closest('[data-r18x]')) { e.preventDefault(); S.r18g = ''; S.f.dep = null; S.f.mun = null; S.f.q = ''; S.n18N = {}; if (SC15) { SC15.depSync = undefined; } pintar(); return; }
}, true);
document.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; var r = e.target && e.target.closest && e.target.closest('.t18 tbody tr[data-r18g]'); if (r) { e.preventDefault(); r.click(); } });
document.addEventListener('change', function (e) {
  var s = e.target; if (!s || !s.matches) return;
  if (s.matches('[data-r18dep]')) { S.f.dep = s.value || null; S.f.mun = null; pintar(); }
  else if (s.matches('[data-r18mun]')) {
    S.f.mun = s.value || null;
    if (S.f.mun && !S.f.dep) { var r = S.rows.filter(function (x) { return x.ciu === S.f.mun && DEPTO[x.iso]; })[0]; if (r) S.f.dep = r.iso; }
    pintar();
  }
});
document.addEventListener('input', function (e) {
  if (!e.target || e.target.id !== 'r18q') return;
  var v = String(e.target.value || '').toLowerCase().slice(0, 60);
  clearTimeout(document.r18qT); document.r18qT = setTimeout(function () {
    S.f.q = v; var pos = (document.getElementById('r18q') || {}).selectionStart || v.length; pintar();
    var el = document.getElementById('r18q'); if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(pos, pos); } catch (x) { /* sin cursor */ } }
  }, 300);
});
// En acceso libre no hay cuenta que venza: el reloj de sesión dice que es gratuito y, si el pase vence, se renueva solo.
if (PUBLICO) {
  tictac = function () {
    var s = $('#ses');
    if (R.exp - Date.now() <= 0) { location.reload(); return; }
    if (s) s.innerHTML = 'Acceso libre · <b>gratuito</b>';
  };
}
