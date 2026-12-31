/* ================= v0.92 · Contratos firmados: quién contrata, quién gana y cuánto =================
   SECOP II, contratos electrónicos (datos.gov.co, conjunto jbjy-vk9h), consultado en vivo desde el navegador.
   La fuente suma y ordena: aquí solo llegan los totales, no los miles de contratos.
   Las personas naturales cuentan en los totales, pero no se muestran sus nombres.
   La fuente trae contratos con el valor mal digitado (hasta 500 mil billones): por encima de VMAX38 no se suman, y se avisa. */
var FIR38 = 'https://www.datos.gov.co/resource/jbjy-vk9h.json', VMAX38 = 1e13;
var F38 = { dias: 30, dep: '', mod: '', q: '', ord: 'valor' }, C38 = {}, N38 = 0;
TABS.splice(TABS.findIndex(function (t) { return t[0] === 'secop'; }) + 1, 0, ['secopfir', 'Contratos firmados']);
TABS.forEach(function (t) { if (t[0] === 'secopres') t[1] = 'Resumen SECOP'; });
VISTA_NOM.secopfir = 'Contratos firmados'; ABRE22.secopfir = 'Contratos firmados';
LINEA37.secop.v.push('secopfir'); LINEA37.todo.v.push('secopfir');

function anio38(n) { return n > 2000 ? n : 0; }
function anios38() { for (var l = [], y = +ymd38(0).slice(0, 4); y >= 2026; y--) l.unshift(y); return l; }
function ymd38(dias) { return new Date(now() - 5 * H - dias * 864e5).toISOString().slice(0, 10); }
function com38(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }
function donde38(f, sin) {
  // dias puede ser también un año (2026, 2027…): entonces va del 1 de enero al 31 de diciembre o hasta hoy.
  var an = anio38(f.dias), fin = ymd38(-1); if (an && fin > (an + 1) + '-01-01') fin = (an + 1) + '-01-01';
  var w = ["fecha_de_firma >= '" + (an ? an + '-01-01' : ymd38(f.dias)) + "T00:00:00'", "fecha_de_firma < '" + fin + "T00:00:00'"];
  if (sin !== 'tope') w.push('valor_del_contrato < ' + VMAX38);
  if (f.dep && sin !== 'dep') w.push('departamento=' + com38(f.dep));
  if (f.mod && sin !== 'mod') w.push('modalidad_de_contratacion=' + com38(f.mod));
  if (f.q) {
    var p = com38('%' + f.q.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[%_]/g, ' ').trim() + '%');
    w.push('(' + ['proveedor_adjudicado', 'nombre_entidad', 'objeto_del_contrato'].map(function (c) { return 'unaccent(upper(' + c + ')) like ' + p; }).join(' or ') + ')');
    w.push(EMP38);
  }
  return w.join(' and ');
}
var EMP38 = "(tipodocproveedor='NIT' or es_grupo='Si')", SUM38 = 'count(*) as n,sum(valor_del_contrato) as v';
function pedir38(q) {
  return pedirDatos15(FIR38 + '?' + Object.keys(q).map(function (k) { return '$' + k + '=' + encodeURIComponent(q[k]); }).join('&'), 0, anio38(F38.dias) ? 70e3 : 0).then(function (j) { if (!Array.isArray(j)) throw new Error('Respuesta inesperada'); return j; });
}
function clave38() { return [ymd38(0), F38.dias, F38.dep, F38.mod, F38.q].join('|'); }
function cargar38(forzar) {
  var k = clave38(), c = C38[k];
  if (c && (c.estado === 'cargando' || c.estado === 'listo' && Date.now() - c.t < 30 * 60e3 || c.estado === 'error' && !forzar && Date.now() - c.t < 120e3)) return;
  c = C38[k] = { estado: 'cargando', t: Date.now() };
  var f = { dias: F38.dias, dep: F38.dep, mod: F38.mod, q: F38.q }, w = donde38(f), we = w + (f.q ? '' : ' and ' + EMP38);
  var g = function (col, donde, orden, tope) { return pedir38({ select: col + ' as k,' + SUM38, where: donde, group: 'k', order: orden, limit: tope }); };
  var lista = function (orden) { return pedir38({ select: 'nombre_entidad,departamento,proveedor_adjudicado,objeto_del_contrato,valor_del_contrato,fecha_de_firma,modalidad_de_contratacion,urlproceso', where: we, order: orden, limit: 12 }); };
  // El año completo sin filtros ya viene sumado (v51); preguntarlo en vivo tarda unos 20 segundos.
  var an = anio38(f.dias), listo = an && !f.dep && !f.mod && !f.q ? traer51('contratos/' + an + '.json').catch(function () { return null; }) : Promise.resolve(null);
  listo.then(function (y) { return y && y.dia ? Object.assign({}, y, { corte: Date.parse(y.corte) || y.ahora, anual: 1 }) : enVivo(); }).then(function (d) { c.d = d; c.estado = 'listo'; c.t = Date.now(); })
  .catch(function (e) { c.estado = 'error'; c.t = Date.now(); c.err = String(e && e.message || e).slice(0, 120); reportarError('firmados', e); })
    .then(function () { if (S.vista === 'secopfir' && k === clave38()) pintar(); });
  function enVivo() { return Promise.all([
    g(an ? 'date_trunc_ym(fecha_de_firma)' : 'date_trunc_ymd(fecha_de_firma)', w, 'k', 100), g('proveedor_adjudicado', we, 'v DESC', 10), g('nombre_entidad', w, 'v DESC', 10),
    g('modalidad_de_contratacion', donde38(f, 'mod'), 'v DESC', 30), g('departamento', donde38(f, 'dep'), 'v DESC', 40),
    lista('valor_del_contrato DESC'), lista('fecha_de_firma DESC'),
    pedir38({ select: 'count(*) as n', where: donde38(f, 'tope') + ' and valor_del_contrato >= ' + VMAX38 }),
    pedir38({ select: 'max(:updated_at) as m' })
  ]).then(function (r) {
    return { dia: r[0], pro: r[1], ent: r[2], mod: r[3], dep: r[4], valor: r[5], fecha: r[6], raros: +(r[7][0] || {}).n || 0, corte: Date.parse((r[8][0] || {}).m) || 0 };
  }); }
}
var SIG38 = /\b(ut|u\.t|esp|e\.s\.p|ese|e\.s\.e|sas|s\.a\.s|s\.a|idea|fgn|uaesp|rnec|sena|icbf|dian|invias|ani|adr|fonade|enterritorio|imder|idu|epm|une|etb|pae|jac|esap|dps|unp|inpec|uspec|dilof|iss|ips|eps)\b/gi;
function limpio38(s) { return nom15(lt(String(s || '')).replace(/[\/*.\s]+$/, '').replace(/^\W+/, '')).replace(SIG38, function (x) { return x.toUpperCase(); }).slice(0, 110); }
function plata38(v) { return v > 0 ? plata15(v) : '$0'; }
function mod38(m) { var n = MOD15[m]; return !m || /^no definido$/i.test(m) ? 'Sin modalidad' : n || (/^contrataci.n directa$/i.test(m) ? 'Contratación directa' : m); }
function suma38(l) { return l.reduce(function (a, x) { a.n += +x.n || 0; a.v += +x.v || 0; return a; }, { n: 0, v: 0 }); }
// Barras por valor: el largo es la plata; al lado, cuántos contratos.
function barras38(l, at, col, sel) {
  var mx = Math.max.apply(null, l.map(function (x) { return +x.v || 0; }).concat([1]));
  return '<div class="bl26 bl38">' + l.map(function (x) {
    var et = at ? 'button' : 'div', on = sel && sel === x.k;
    return '<' + et + (at ? ' type="button" ' + at + '="' + esc(x.k) + '" aria-pressed="' + !!on + '"' : '') + ' class="' + (on ? 'on' : '') + '"><span>' + esc(x.nom) + '</span><b>' + plata38(+x.v) + '</b><span class="t26"><i style="width:' + Math.max(1, (+x.v || 0) / mx * 100).toFixed(1) + '%;background:' + col + '"></i></span><small>' + pl20(+x.n, 'contrato', 'contratos') + '</small></' + et + '>';
  }).join('') + '</div>';
}
// Una columna por día. Con 90 días se agrupa por semana para que se lea.
function dias38(l) {
  if (anio38(F38.dias)) return meses51(l.map(function (x) { return { k: String(x.k).slice(0, 7), v: +x.v || 0, t: plata38(+x.v) + ', ' + pl20(+x.n, 'contrato', 'contratos') }; }), F38.dias, 'Valor firmado por mes', plata38);
  var paso = F38.dias > 31 ? 7 : 1, n = Math.ceil(F38.dias / paso), b = [], i;
  for (i = 0; i < n; i++) b.push({ v: 0, n: 0, d: ymd38((n - i) * paso - 1) });
  l.forEach(function (x) { var d = Math.round((Date.parse(ymd38(0)) - Date.parse(String(x.k).slice(0, 10))) / 864e5), j = n - 1 - Math.floor(d / paso); if (b[j]) { b[j].v += +x.v || 0; b[j].n += +x.n || 0; } });
  var mx = Math.max.apply(null, b.map(function (x) { return x.v; }).concat([1])), cada = Math.ceil(n / 6);
  var fe = function (d) { return new Date(d + 'T12:00:00Z').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', timeZone: 'UTC' }).replace('.', '').replace(' de ', ' '); };
  return '<div class="cd26 cd38" role="img" aria-label="Valor firmado por ' + (paso === 1 ? 'día' : 'semana') + '">' + b.map(function (x) { return '<div' + et21((paso === 1 ? '' : 'Semana del ') + fe(x.d), plata38(x.v) + ', ' + pl20(x.n, 'contrato', 'contratos')) + '><i style="height:' + (x.v ? Math.max(1.5, x.v / mx * 100) : 0).toFixed(1) + '%"></i></div>'; }).join('') + '</div><div class="ce38">' + b.map(function (x, i) { return i % cada ? '' : '<span style="flex:' + Math.min(cada, n - i) + ' 1 0">' + (n - i < 2 && n > 7 ? '' : esc(fe(x.d))) + '</span>'; }).join('') + '</div>';
}
function contrato38(x) {
  var u = String((x.urlproceso && x.urlproceso.url) || ''), t = cap15(lt(x.objeto_del_contrato)).replace(/\s*;\s*/g, ', '), ts = Date.parse(String(x.fecha_de_firma).slice(0, 10) + 'T12:00:00Z');
  if (!/^https:\/\/community\.secop\.gov\.co\/Public\/Tendering\/OpportunityDetail\/Index\?noticeUID=CO1\.NTC\.\d+(&\w+=\w+)*$/.test(u)) u = '';
  if (t.length > 190) t = t.slice(0, 187).replace(/\s+\S*$/, '') + '…';
  return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(t) + '</a>' : '<span class="o26">' + esc(t) + '</span>') +
    '<div class="m26"><b>' + plata38(+x.valor_del_contrato) + '</b> para <b>' + esc(limpio38(x.proveedor_adjudicado)) + '</b></div><div class="m26">' + esc(limpio38(x.nombre_entidad)) + (/no definido/i.test(x.departamento || '') ? '' : ', ' + esc(depNom15(x.departamento))) + '. ' + esc(mod38(x.modalidad_de_contratacion)) + ', firmado el ' + esc(dia15(ts)) + '.</div></li>';
}
VISTAS.secopfir = function () {
  cargar38();
  var c = C38[clave38()] || {}, d = c.d, ult = d || (C38.ult || {}), op = function (v, n, s) { return '<option value="' + esc(v) + '"' + (v === s ? ' selected' : '') + '>' + esc(n) + '</option>'; };
  if (d) C38.ult = d;
  var deps = (ult.dep || []).filter(function (x) { return x.k && !/no definido/i.test(x.k); }).map(function (x) { return [x.k, depNom15(x.k)]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'es'); });
  var mods = (ult.mod || []).filter(function (x) { return x.k; }).map(function (x) { return [x.k, mod38(x.k) + (/sin manifestacion/i.test(x.k) ? ', sin manifestación' : '')]; });
  if (F38.dep && !deps.some(function (x) { return x[0] === F38.dep; })) deps.push([F38.dep, depNom15(F38.dep)]);
  if (F38.mod && !mods.some(function (x) { return x[0] === F38.mod; })) mods.push([F38.mod, mod38(F38.mod)]);
  var html = '<div class="cab19"><h2>Contratos firmados</h2><p>Quién contrata, quién gana y cuánto vale, con datos del SECOP II.</p></div>' +
    '<div class="fi38"><div class="pe38" role="group" aria-label="Periodo">' + [7, 30, 90].concat(anios38()).map(function (n) { return '<button type="button" data-d38="' + n + '" class="' + (F38.dias === n ? 'on' : '') + '" aria-pressed="' + (F38.dias === n) + '">' + (anio38(n) || n + ' días') + '</button>'; }).join('') + '</div>' +
    '<select class="sel" id="dep38" aria-label="Departamento">' + op('', 'Todo el país', F38.dep) + deps.map(function (x) { return op(x[0], x[1], F38.dep); }).join('') + '</select>' +
    '<select class="sel" id="mod38" aria-label="Modalidad">' + op('', 'Modalidad', F38.mod) + mods.map(function (x) { return op(x[0], x[1], F38.mod); }).join('') + '</select>' +
    '<form id="fo38" role="search"><input id="q38" type="search" maxlength="60" autocomplete="off" placeholder="Empresa, entidad u objeto" aria-label="Empresa, entidad u objeto" value="' + esc(F38.q) + '"><button type="submit">Buscar</button></form>' +
    (F38.dep || F38.mod || F38.q ? '<button type="button" class="q37" data-l38="1">Limpiar</button>' : '') + '</div>';
  if (c.estado === 'error') return html + '<section class="pz21"><h3>La base del Estado no está respondiendo</h3><p class="sb21">Suele recuperarse en unos minutos.</p><button type="button" class="q37" data-r38="1">Intentar otra vez</button></section>';
  if (!d) return html + '<section class="pz21 es38" aria-busy="true"><h3>Consultando SECOP</h3><p class="sb21">' + (anio38(F38.dias) ? 'Sumar un año completo con filtros puede tardar cerca de medio minuto.' : 'La fuente del Estado suele tardar unos segundos.') + '</p></section>';
  var t = suma38(d.dia);
  if (!t.n) return html + '<section class="pz21"><h3>No hay contratos con estos filtros</h3><p class="sb21">Prueba con más días o con otra palabra. La búsqueda solo incluye empresas y entidades.</p></section>';
  var dir = suma38((F38.mod ? d.mod.filter(function (x) { return x.k === F38.mod; }) : d.mod).filter(function (x) { return /^contrataci.n directa/i.test(x.k || ''); }));
  var P = function (l) { return l.filter(function (x) { return x.k; }).map(function (x) { return { k: x.k, nom: limpio38(x.k), v: x.v, n: x.n }; }); };
  var kp = function (n, x) { return '<div><b>' + n + '</b><span>' + x + '</span></div>'; }, caja = function (h, x, b, cls) { return '<section class="pz21 ' + (cls || '') + '"><h3>' + h + '</h3><p class="sb21">' + x + '</p>' + b + '</section>'; };
  var ms = {}; d.mod.forEach(function (x) { var n = mod38(x.k); ms[n] = ms[n] || { k: x.k, nom: n, v: 0, n: 0 }; ms[n].v += +x.v || 0; ms[n].n += +x.n || 0; });
  ms = Object.keys(ms).map(function (k) { return ms[k]; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 8);
  return html + '<div class="k37">' + kp(plata38(t.v), 'en contratos') + kp(fN(t.n), 'contratos firmados') + kp(plata38(t.v / t.n).replace(' millones', ' M'), 'valor promedio') + kp(Math.round(dir.v / Math.max(1, t.v) * 100) + '\u00a0%', 'del valor, por vía directa') + '</div>' +
    caja(anio38(F38.dias) ? 'Valor firmado por mes en ' + F38.dias : F38.dias > 31 ? 'Valor firmado por semana' : 'Valor firmado por día', (anio38(F38.dias) ? 'El último mes sube' : 'Los últimos días suben') + ' después: las entidades tardan en publicar.', dias38(d.dia), 'an38') +
    '<div class="r26 dos38">' + caja('Quién gana', 'Empresas, uniones y entidades con más valor; al tocar una se ven sus contratos.', barras38(P(d.pro), 'data-p38', 'var(--s1)')) + caja('Quién contrata', 'Entidades que más firmaron; al tocar una se ven sus contratos.', barras38(P(d.ent), 'data-p38', 'var(--s2)')) + '</div>' +
    '<div class="r26 dos38">' + caja('Cómo se contrató', 'La directa no lleva concurso entre oferentes e incluye los convenios entre entidades.', barras38(ms, null, 'var(--s3)')) + caja('Dónde', 'Departamento de la entidad; al tocar uno se filtra.', barras38(d.dep.filter(function (x) { return x.k && !/no definido/i.test(x.k); }).slice(0, F38.dep ? 40 : 10).filter(function (x) { return !F38.dep || x.k === F38.dep; }).map(function (x) { return { k: x.k, nom: depNom15(x.k), v: x.v, n: x.n }; }), 'data-dp38', 'var(--s4)', F38.dep)) + '</div>' +
    '<section class="pz21 li38"><div class="cz37"><h3>Contratos</h3><div class="pe38" role="group" aria-label="Orden">' + [['valor', 'Más grandes'], ['fecha', 'Más recientes']].map(function (x) { return '<button type="button" data-o38="' + x[0] + '" class="' + (F38.ord === x[0] ? 'on' : '') + '" aria-pressed="' + (F38.ord === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div><ul class="pr26">' + d[F38.ord].map(contrato38).join('') + '</ul></section>' +
    '<p class="pi24">Los datos son de los contratos electrónicos del SECOP II, publicados en Datos Abiertos Colombia; las personas naturales suman en los totales, pero no se muestran sus nombres.' + (d.raros ? ' ' + (d.raros === 1 ? 'Un contrato quedó' : fN(d.raros) + ' contratos quedaron') + ' por fuera de las sumas porque la fuente ' + (d.raros === 1 ? 'le' : 'les') + ' puso un valor imposible, de más de 10 billones.' : '') + ' Un valor alto o una contratación directa no indican por sí solos una irregularidad.</p>';
};
(function () {
  var st = document.createElement('style');
  st.textContent = 'body[data-v="secopfir"] #barra{display:none!important}body[data-v="secopfir"] .pe37{display:none}' +
    '.fi38{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 16px}.fi38 .pe38,.li38 .pe38{border:0;background:var(--panel);border-radius:12px;padding:3px;display:flex;overflow:visible}.li38 .pe38{background:var(--panel2)}.fi38 .pe38 button,.li38 .pe38 button{border:0!important;border-radius:9px;background:none;color:var(--dim);cursor:pointer;height:36px;padding:0 13px;font:600 13.5px var(--sans);white-space:nowrap}.fi38 .pe38 button.on,.li38 .pe38 button.on{background:var(--lado);color:var(--ink);box-shadow:none}body:not(.light) .fi38 .pe38 button.on,body:not(.light) .li38 .pe38 button.on{background:var(--line2)}' +
    '.fi38 .sel{height:42px;border:0;border-radius:12px;background-color:var(--panel);color:var(--ink);font:600 14px var(--sans);padding:0 13px;flex:0 1 210px;min-width:0;width:auto}.fi38 form{display:flex;flex:1 1 300px;background:var(--panel);border-radius:12px;padding:3px;min-width:0}.fi38 input{flex:1;min-width:0;border:0;background:none;color:var(--ink);font:500 14px var(--sans);padding:0 12px;outline-offset:-2px}.fi38 form button{border:0;border-radius:9px;background:var(--panel2);color:var(--ink);font:600 13.5px var(--sans);height:36px;padding:0 15px;cursor:pointer}.fi38 .q37{margin:0 4px}' +
    '.dos38{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-bottom:16px}.dos38 .pz21{margin:0}.an38{margin-bottom:16px}.cd38{height:190px}.cd38 i{max-width:none}.cd38>div:hover i{background:var(--acc)}.ce38 span{min-width:0}.ce38{display:flex;white-space:nowrap;margin-top:7px;font:500 12px var(--sans);color:var(--dim)}.pz21.li38{padding:20px 22px}.li38 .cz37{align-items:center;margin-bottom:14px}.li38 .cz37 h3{margin:0;font:650 17px var(--disp)}.an38 .cd26 i{background:var(--cal)}' +
    '.bl38>*{padding:8px 9px;margin:0;border-radius:10px;box-sizing:border-box}.bl38 b{white-space:nowrap}.bl38 small{grid-column:1/-1;font:400 12.5px var(--sans);color:var(--dim)}.bl38 .t26{height:7px;margin-top:3px}.es38{min-height:320px}' +
    '@media (min-width:1000px){.li38 .pr26{display:grid;grid-template-columns:1fr 1fr;gap:0 34px}.li38 .pr26 li:nth-child(2){border-top:0;padding-top:0}}' +
    '@media (max-width:999px){.fi38 .pe38,.fi38 form{flex:1 1 100%}.fi38 .pe38 button{flex:1;height:40px}.fi38 .sel{flex:1 1 calc(50% - 4px);height:44px;font:500 16px var(--sans)}.fi38 input{font-size:16px}.fi38 form button{height:40px}.dos38{grid-template-columns:minmax(0,1fr);gap:12px;margin-bottom:12px}.li38 .cz37{flex-wrap:wrap}.li38 .pe38{width:100%}.li38 .pe38 button{flex:1;height:40px}.cd38{height:150px;gap:2px}body #bnav button{padding-left:0;padding-right:0;min-width:0}body[data-linea="todo"] #bnav button svg{padding:4px 9px}body[data-linea="todo"] #bnav button span{font-size:11px!important}}';
  document.head.appendChild(st);
  var ir = function (c) { Object.keys(c).forEach(function (k) { F38[k] = c[k]; }); pintar(); };
  document.addEventListener('click', function (e) {
    if (S.vista !== 'secopfir' || !e.target.closest) return;
    var g = function (a) { return e.target.closest('[' + a + ']'); }, b;
    if ((b = g('data-d38'))) ir({ dias: +b.dataset.d38 });
    else if ((b = g('data-o38'))) ir({ ord: b.dataset.o38 });
    else if ((b = g('data-p38'))) { ir({ q: b.dataset.p38.slice(0, 60) }); window.scrollTo(0, 0); }
    else if ((b = g('data-dp38'))) ir({ dep: F38.dep === b.dataset.dp38 ? '' : b.dataset.dp38 });
    else if (g('data-l38')) ir({ dep: '', mod: '', q: '' });
    else if (g('data-r38')) { cargar38(true); pintar(); }
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'dep38') ir({ dep: e.target.value }); if (e.target.id === 'mod38') ir({ mod: e.target.value }); });
  document.addEventListener('submit', function (e) { if (e.target.id === 'fo38') { e.preventDefault(); ir({ q: document.getElementById('q38').value.trim().slice(0, 60) }); } });
  // El refresco de noticias no debe borrar lo que se está escribiendo.
  pintar = (function (prev) { return function () { var i = document.getElementById('q38'), a = i && document.activeElement === i && S.vista === 'secopfir', v = a ? i.value : '', p = a ? i.selectionStart : 0, r = prev.apply(this, arguments); if (a && (i = document.getElementById('q38'))) { i.value = v; i.focus({ preventScroll: true }); try { i.setSelectionRange(p, p); } catch (e) { /* tipo sin selección */ } } return r; }; })(pintar);
  DESPUES.push(function () { var n = { secopres: 'SECOP', secop: 'Ofertas', secopfir: 'Firmados' }; Object.keys(n).forEach(function (k) { var b = document.querySelector('#bnav [data-tab="' + k + '"] span'); if (b) b.textContent = n[k]; }); });
})();
