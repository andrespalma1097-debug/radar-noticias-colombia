/* ====================== v15 · Ofertas SECOP ======================
   Foco propio con los procesos de contratación pública abiertos para presentar oferta.
   Se consulta en vivo SECOP II en Datos Abiertos Colombia (datos.gov.co, conjunto p6dx-8zbt)
   desde el navegador: solo viajan los filtros, nunca datos del usuario.
   Una empresa elige su sector, sus palabras, su región, la modalidad, el valor y la fecha de cierre,
   y ve cuántas ofertas tiene, dónde están, cuándo cierran y el enlace directo a cada proceso.
*/
var SECOP15 = 'https://www.datos.gov.co/resource/p6dx-8zbt.json';
var SC15 = { estado: 'nada', filas: [], t: 0, err: '', pag: 25, prom: null, f: null };

// Sectores para buscar "como empresa": códigos UNSPSC del proceso y palabras del objeto.
var SECT15 = [
  { k: 'tic', n: 'Tecnología y software', cod: ['43', '8111', '8116', '8310'], rx: /software|tecnolog|sistemas? de informaci|licencia|comput|redes|conectividad|internet|servidor|plataforma|digital|telecomunic/i },
  { k: 'seg', n: 'Seguridad y vigilancia', cod: ['9212', '4617', '4616'], rx: /vigilancia|seguridad privada|cctv|c[aá]maras|monitoreo|alarma|control de acceso|escolta/i },
  { k: 'obra', n: 'Obra y construcción', cod: ['72', '30', '95'], rx: /\bobras?\b|construcci|mejoramiento|pavimenta|adecuaci|placa huella|\bv[ií]as?\b|alcantarillado|acueducto|rehabilitaci/i },
  { k: 'int', n: 'Interventoría y consultoría', cod: ['8010', '8011', '8012', '8013', '8110'], rx: /interventor|consultor|estudios y dise|asesor[ií]a/i, tipo: /interventor|consultor/i },
  { k: 'sal', n: 'Salud', cod: ['42', '51', '85'], rx: /salud|m[eé]dic|hospital|medicamento|odontol|laboratorio cl|enfermer/i },
  { k: 'edu', n: 'Educación y formación', cod: ['86', '60'], rx: /capacitaci|formaci[oó]n|educativ|docente|curso|diplomado|pedag|escolar/i },
  { k: 'aseo', n: 'Aseo y mantenimiento', cod: ['47', '76', '7213'], rx: /aseo|limpieza|cafeter|mantenimiento|fumigaci|jardiner/i },
  { k: 'tra', n: 'Transporte y vehículos', cod: ['78', '25', '15'], rx: /transporte|veh[ií]culo|camioneta|combustible|parque automotor|llantas|buses?\b/i },
  { k: 'ali', n: 'Alimentos y eventos', cod: ['50', '90'], rx: /aliment|refrigerio|catering|eventos?\b|log[ií]stica|hospedaje|\bPAE\b/i },
  { k: 'dot', n: 'Dotación y suministros', cod: ['53', '44', '14', '56'], rx: /dotaci|uniforme|papeler|[uú]tiles|mobiliario|muebles|elementos de oficina|insumos/i }
];
var MOD15 = {
  'Selección Abreviada de Menor Cuantía': 'Menor cuantía', 'Seleccion Abreviada Menor Cuantia Sin Manifestacion Interes': 'Menor cuantía',
  'Selección abreviada subasta inversa': 'Subasta inversa', 'Licitación pública': 'Licitación pública', 'Licitación pública Obra Publica': 'Licitación de obra',
  'Concurso de méritos abierto': 'Concurso de méritos', 'Contratación régimen especial (con ofertas)': 'Régimen especial con ofertas',
  'Contratación régimen especial': 'Régimen especial', 'Mínima cuantía': 'Mínima cuantía', 'Contratación Directa (con ofertas)': 'Directa con ofertas',
  'Solicitud de información a los Proveedores': 'Estudio de mercado', 'Enajenación de bienes con subasta': 'Venta de bienes del Estado',
  'Enajenación de bienes con sobre cerrado': 'Venta de bienes del Estado', 'No Definido': 'Sin modalidad'
};
var VAL15 = [['', 'Cualquier valor'], ['a', 'Hasta 100 millones'], ['b', '100 a 500 millones'], ['c', '500 a 2.000 millones'], ['d', 'Más de 2.000 millones'], ['sv', 'Sin valor publicado']];
var CIE15 = [['', 'Cualquier fecha'], ['2', 'En las próximas 48 horas'], ['7', 'En los próximos 7 días'], ['30', 'En los próximos 30 días']];
var ORD15 = [['cierre', 'Cierre más próximo'], ['valor', 'Mayor valor'], ['nuevo', 'Publicación más reciente']];

function vacio15() { return { sec: [], q: '', ent: '', dep: '', mod: '', tipo: '', val: '', cie: '', ord: 'cierre' }; }
(function () {
  var f = vacio15();
  try { var g = JSON.parse(localStorage.getItem('rc_s15') || 'null'); if (g && typeof g === 'object') Object.keys(f).forEach(function (k) { if (g[k] != null) f[k] = k === 'sec' ? (Array.isArray(g.sec) ? g.sec.filter(function (x) { return SECT15.some(function (s) { return s.k === x; }); }) : []) : String(g[k]).slice(0, 80); }); } catch (e) { /* sin preferencia guardada */ }
  SC15.f = f;
  SC15.guardada = (function () { try { return !!localStorage.getItem('rc_s15'); } catch (e) { return false; } })();
})();

/* ---------------- datos ---------------- */
function ahoraBog15() { return new Date(now() - 5 * 36e5).toISOString().slice(0, 19); }
function tsBog15(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(s || ''));
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + 5 * 36e5 : 0;
}
function cap15(s) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  var l = s.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, ''), may = l.replace(/[^A-ZÁÉÍÓÚÑ]/g, '').length;
  if (l.length > 8 && may / l.length > 0.6) { s = s.toLowerCase(); s = s.charAt(0).toUpperCase() + s.slice(1); }
  return s;
}
// Nombres propios: cada palabra con mayúscula inicial, salvo conectores.
function nom15(s) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  var l = s.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, ''), may = l.replace(/[^A-ZÁÉÍÓÚÑ]/g, '').length;
  if (!(l.length > 3 && may / l.length > 0.6)) return s;
  var men = { de: 1, del: 1, la: 1, las: 1, los: 1, el: 1, y: 1, e: 1, en: 1, para: 1, por: 1, a: 1 };
  return s.toLowerCase().split(' ').map(function (w, i) {
    if (/^(e\.s\.e\.?|ese|sena|invias|icbf|dane|eps|ips|sas|s\.a\.s\.?|s\.a\.?|d\.c\.?)$/.test(w)) return w.toUpperCase();
    return i > 0 && men[w] ? w : w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
}
function depNom15(d) {
  d = String(d || '').trim();
  if (!d || d === 'No Definido') return 'Sin departamento';
  if (/bogot/i.test(d)) return 'Bogotá';
  if (/san andr/i.test(d)) return 'San Andrés';
  return d;
}
function fila15(x) {
  var id = lt(x.id_del_proceso).slice(0, 30), nom = cap15(lt(x.nombre_del_procedimiento)), des = cap15(lt(x.descripci_n_del_procedimiento));
  var ref = lt(x.referencia_del_proceso).slice(0, 60);
  // El nombre a veces es solo la referencia: en ese caso el objeto es la descripción.
  var nomEsRef = !nom || nom.toUpperCase() === ref.toUpperCase() || nom.length < 22 || !/\s\S+\s/.test(nom);
  var obj = nomEsRef ? (des || nom) : nom, det = des && des.toLowerCase().indexOf(obj.toLowerCase().slice(0, 60)) !== 0 ? des : '';
  var url = String((x.urlproceso && x.urlproceso.url) || '');
  if (!/^https:\/\/community\.secop\.gov\.co\/Public\/Tendering\/OpportunityDetail\/Index\?noticeUID=CO1\.NTC\.\d+$/.test(url)) url = '';
  var mod = lt(x.modalidad_de_contratacion), cat = String(x.codigo_principal_de_categoria || '').replace(/[^0-9]/g, '').slice(0, 8);
  var ent = lt(x.entidad).replace(/^\((.*)\)$/, '$1');
  return {
    id: id, ref: ref, ent: nom15(ent).slice(0, 140), nit: lt(x.nit_entidad).replace(/[^0-9-]/g, '').slice(0, 15),
    dep: depNom15(lt(x.departamento_entidad)), ciu: /^no definido$/i.test(String(x.ciudad_entidad || '')) ? '' : nom15(lt(x.ciudad_entidad)).slice(0, 60),
    obj: obj.slice(0, 400), det: det.slice(0, 400), modo: mod, mod: MOD15[mod] || mod || 'Sin modalidad',
    tipo: /^(no especificado|no definido|otro)$/i.test(String(x.tipo_de_contrato || '')) ? 'Otro' : lt(x.tipo_de_contrato).slice(0, 50),
    val: Math.max(0, Number(x.precio_base) || 0), pub: tsBog15(x.fecha_de_publicacion_del), cie: tsBog15(x.fecha_de_recepcion_de),
    cat: cat, fase: lt(x.estado_resumen).slice(0, 60), prov: Number(x.proveedores_unicos_con) || 0, url: url
  };
}
function secopCargar(forzar) {
  if (SC15.estado === 'cargando' || SC15.recarga) return SC15.prom;
  if (SC15.estado === 'listo' && !forzar && Date.now() - SC15.t < 30 * 60e3) return Promise.resolve();
  // Tras un fallo no se reintenta solo en cada repintado: espera dos minutos o el botón Reintentar.
  if (SC15.estado === 'error' && !forzar && Date.now() - SC15.tErr < 120e3) return Promise.resolve();
  var campos = 'id_del_proceso,referencia_del_proceso,entidad,nit_entidad,departamento_entidad,ciudad_entidad,nombre_del_procedimiento,' +
    'descripci_n_del_procedimiento,modalidad_de_contratacion,tipo_de_contrato,precio_base,fecha_de_publicacion_del,fecha_de_recepcion_de,' +
    'codigo_principal_de_categoria,urlproceso,estado_resumen,proveedores_unicos_con';
  var donde = "estado_del_procedimiento='Publicado' AND fecha_de_recepcion_de >= '" + ahoraBog15() + "'";
  var u = SECOP15 + '?$select=' + encodeURIComponent(campos) + '&$where=' + encodeURIComponent(donde) + '&$order=fecha_de_recepcion_de&$limit=5000';
  // Con ofertas ya en pantalla, la renovación va por detrás: la vista no parpadea ni se vacía.
  var tenia = SC15.estado === 'listo'; if (tenia) SC15.recarga = true; else SC15.estado = 'cargando';
  SC15.err = '';
  var ver = function () { if (S.vista === 'secop' || S.vista === 'secopres' || S.vista === 'hoy') pintar(); };
  var poner = function (j) {
    if (!Array.isArray(j)) throw new Error('Respuesta inesperada');
    var vistos = {}, filas = [];
    j.forEach(function (x) { try { var f = fila15(x); if (f.id && !vistos[f.id] && f.cie) { vistos[f.id] = 1; filas.push(f); } } catch (e) { /* fila descartada */ } });
    SC15.filas = filas; SC15.estado = 'listo'; SC15.corte = filas.reduce(function (m, f) { return Math.max(m, f.pub); }, 0);
  };
  // La fuente del Estado se cae a ratos: primero se abre la copia que el radar guarda cada diez minutos (secop.py) y detrás llega lo último.
  var vivo = false, copia = tenia ? Promise.resolve() : deVitrina('secop2', 5760).then(function (j) { if (vivo) return; poner(j.filas); SC15.recarga = true; SC15.copia = j.ahora; ver(); }).catch(function () { /* sin copia, se espera a la fuente */ });
  SC15.prom = pedirDatos15(u).then(function (j) { vivo = true; poner(j); SC15.t = Date.now(); SC15.copia = 0; SC15.falla = 0; }).catch(function (e) {
    return copia.then(function () {
      if (SC15.estado === 'listo') { SC15.t = Date.now() - 27 * 60e3; SC15.falla = Date.now(); if (!SC15.copia) SC15.copia = SC15.ok || 0; return; }
      SC15.estado = 'error'; SC15.tErr = Date.now(); SC15.err = String(e && e.message || e).slice(0, 120); reportarError('secop', e);
    });
  }).then(function () { SC15.recarga = false; if (vivo) SC15.ok = Date.now(); ver(); });
  return SC15.prom;
}
/* Datos Abiertos responde 503 por momentos y se recupera en segundos: se insiste antes de darlo por caído. */
function pedirDatos15(u, n) {
  n = n || 0; var c = typeof AbortController === 'function' ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, 25e3);
  return fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: c ? c.signal : undefined }).then(function (r) { if (!r.ok) { var e = new Error('Datos Abiertos respondió ' + r.status); e.no = r.status < 500 && r.status !== 429; throw e; } return r.json(); })
    .then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); if (n > 2 || e.no) throw e; return new Promise(function (r) { setTimeout(r, 1500 * (n + 1)); }).then(function () { return pedirDatos15(u, n + 1); }); });
}

/* ---------------- filtros ---------------- */
function sectorDe15(f, s) {
  if (f.cat && s.cod.some(function (c) { return f.cat.indexOf(c) === 0; })) return true;
  if (s.tipo && s.tipo.test(f.tipo)) return true;
  return s.rx.test(f.obj + ' ' + f.det);
}
function norm15(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function pasa15(f, F, sin) {
  var t = now();
  if (f.cie <= t) return false;
  if (sin !== 'sec' && F.sec.length && !SECT15.some(function (s) { return F.sec.indexOf(s.k) >= 0 && sectorDe15(f, s); })) return false;
  if (sin !== 'dep' && F.dep && f.dep !== F.dep) return false;
  if (sin !== 'mod' && F.mod && f.mod !== F.mod) return false;
  if (sin !== 'tipo' && F.tipo && f.tipo !== F.tipo) return false;
  if (sin !== 'val' && F.val) {
    var v = f.val, ok = { a: v > 0 && v <= 1e8, b: v > 1e8 && v <= 5e8, c: v > 5e8 && v <= 2e9, d: v > 2e9, sv: v <= 0 }[F.val];
    if (!ok) return false;
  }
  if (sin !== 'cie' && F.cie && f.cie - t > Number(F.cie) * 864e5) return false;
  if (F.q) {
    var txt = norm15(f.obj + ' ' + f.det + ' ' + f.ent + ' ' + f.ref);
    var pal = norm15(F.q).split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (pal.length && !pal.some(function (p) { return p.split(/\s+/).every(function (w) { return txt.indexOf(w) >= 0; }); })) return false;
  }
  if (F.ent) { var e = norm15(F.ent).trim(); if (e && norm15(f.ent).indexOf(e) < 0 && f.nit.indexOf(e.replace(/[^0-9]/g, '') || '§') !== 0) return false; }
  return true;
}
function filtrar15(sin) { var F = SC15.f; return SC15.filas.filter(function (f) { return pasa15(f, F, sin); }); }
function contar15(rs, k) { var o = {}; rs.forEach(function (f) { o[f[k]] = (o[f[k]] || 0) + 1; }); return Object.keys(o).map(function (x) { return [x, o[x]]; }).sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0]); }); }

/* ---------------- formato ---------------- */
function plata15(v) {
  if (!(v > 0)) return 'Sin valor publicado';
  if (v >= 1e12) return '$' + (v / 1e12).toFixed(1).replace('.', ',') + ' billones';
  if (v >= 1e7) return '$' + fN(v / 1e6) + ' millones';
  if (v >= 1e6) return '$' + (v / 1e6).toFixed(1).replace('.', ',') + ' millones';
  return '$' + fN(v);
}
function fecha15(ts) {
  try { return new Date(ts).toLocaleString('es-CO', { timeZone: 'America/Bogota', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).replace(/\.,/g, ','); } catch (e) { return ''; }
}
function dia15(ts) { try { return new Date(ts).toLocaleDateString('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
function faltan15(ts) {
  var h = (ts - now()) / 36e5;
  if (h < 1) return 'Cierra en menos de una hora';
  if (h < 24) return 'Cierra en ' + Math.floor(h) + (Math.floor(h) === 1 ? ' hora' : ' horas');
  var d = Math.floor(h / 24);
  return 'Cierra en ' + d + (d === 1 ? ' día' : ' días');
}
function mediana15(a) { if (!a.length) return 0; a = a.slice().sort(function (x, y) { return x - y; }); var m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }

/* ---------------- estilos ---------------- */
(function () {
  var css = '' +
    'body[data-v="secop"] #barra{display:none}' +
    '.s15 h2{font:800 24px/1.2 var(--sans);margin:4px 0 4px;color:var(--ink)}.s15 .lead{color:var(--dim);font-size:14px;margin:0 0 16px;max-width:760px;line-height:1.5}' +
    '.s15f{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:16px}' +
    '.s15f h3{margin:0 0 10px;font:800 15px var(--sans);color:var(--ink);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline}.s15f h3 small{font:500 12.5px var(--sans);color:var(--dim)}' +
    '.s15ch{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}' +
    '.s15ch button{font:600 12.5px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--dim);border-radius:999px;padding:6px 11px;cursor:pointer}' +
    '.s15ch button small{font-weight:500;margin-left:5px;opacity:.75}.s15ch button.on{border-color:var(--acc);color:var(--ink);box-shadow:0 0 0 1px var(--acc) inset}' +
    '.s15g{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1.4fr) repeat(3,minmax(0,1fr));gap:10px}' +
    '.s15g2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) auto;gap:10px;margin-top:10px;align-items:end}' +
    '.s15g label{display:block}.s15 .lb{display:block;font:700 10.5px var(--sans);letter-spacing:.05em;text-transform:uppercase;color:var(--mute);margin-bottom:4px}' +
    '.s15 input,.s15 select{width:100%;box-sizing:border-box;font:500 13px var(--sans);background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px 10px;min-height:38px}' +
    '.s15 input:focus,.s15 select:focus{outline:2px solid var(--acc);outline-offset:1px}' +
    '.s15acc{display:flex;gap:8px;flex-wrap:wrap}.s15acc button{font:600 12.5px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:10px;padding:9px 12px;cursor:pointer;white-space:nowrap}' +
    '.s15acc button.pri{background:var(--acc);border-color:var(--acc);color:#1D2B3A}' +
    '.s15k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:16px}' +
    '.s15k>div{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.s15k .e{font:700 10.5px var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--mute)}' +
    '.s15k .v{font:800 28px/1.15 var(--sans);color:var(--ink);margin:4px 0 2px;font-variant-numeric:tabular-nums}.s15k .d{font-size:12px;color:var(--dim);line-height:1.35}' +
    '.s15b{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}' +
    '.s15p{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.s15p h4{margin:0 0 8px;font:700 11px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}' +
    '.s15r{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:3px 8px;align-items:center;width:100%;text-align:left;background:none;border:0;border-radius:8px;padding:4px 6px;margin:0 -6px;cursor:pointer;color:var(--ink);font:500 12.5px var(--sans)}' +
    '.s15r:hover{background:var(--panel2)}.s15r.on{background:var(--panel2);box-shadow:0 0 0 1px var(--acc) inset}.s15r .n{text-align:right;font-variant-numeric:tabular-nums;color:var(--dim)}' +
    '.s15r .bar{grid-column:1 / span 2;height:5px;border-radius:3px;background:var(--line2);overflow:hidden}.s15r .bar i{display:block;height:100%;background:var(--acc);border-radius:3px}' +
    '.s15lh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin:4px 0 10px}.s15lh h3{margin:0;font:800 16px var(--sans);color:var(--ink)}.s15lh span{font-size:12.5px;color:var(--dim)}' +
    '.s15o{background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--line);border-radius:14px;padding:13px 16px;margin-bottom:10px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 18px}' +
    '.s15o.urg{border-left-color:var(--neg)}.s15o.pro{border-left-color:var(--warn)}' +
    '.s15o .s15t{grid-column:1 / span 2;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font-size:12px;color:var(--dim)}' +
    '.s15o .cie{font-weight:700;color:var(--ink)}.s15o.urg .cie{color:var(--neg)}.s15o.pro .cie{color:var(--warn)}' +
    '.s15o .tag{border:1px solid var(--line);border-radius:999px;padding:2px 8px;font-size:11.5px;color:var(--dim)}' +
    '.s15o h4{margin:2px 0 0;font:700 15px/1.4 var(--sans);color:var(--ink)}.s15o .det{margin:2px 0 0;font-size:13px;color:var(--dim);line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.s15o .ent{font-size:13px;color:var(--dim);margin-top:2px}.s15o .ent b{color:var(--ink);font-weight:600}' +
    '.s15o .der{text-align:right;display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between;gap:8px;min-width:150px}' +
    '.s15o .val{font:800 18px var(--sans);color:var(--ink);font-variant-numeric:tabular-nums}.s15o .val small{display:block;font:500 11.5px var(--sans);color:var(--mute)}' +
    '.s15o a.ir{font:700 12.5px var(--sans);color:#1D2B3A;background:var(--acc);border-radius:10px;padding:8px 12px;text-decoration:none;white-space:nowrap}.s15o a.ir:hover{filter:brightness(1.08)}' +
    '.s15o .ref{font-size:11.5px;color:var(--mute)}' +
    '.s15mas{display:block;margin:6px auto 0;font:600 13px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:10px;padding:10px 16px;cursor:pointer}' +
    '.s15nota{font-size:12px;color:var(--dim);line-height:1.5;margin:14px 0 0}' +
    '.s15vac{background:var(--panel);border:1px dashed var(--line);border-radius:14px;padding:22px;text-align:center;color:var(--dim)}.s15vac b{display:block;color:var(--ink);margin-bottom:6px}' +
    '.s15vac button{margin-top:10px;font:600 13px var(--sans);border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:10px;padding:8px 14px;cursor:pointer}' +
    '.s15car{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 18px;align-items:center;background:var(--panel);border:1px solid var(--line);border-top:3px solid var(--acc);border-radius:16px;padding:14px 18px;margin-bottom:18px}' +
    '.s15car .ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:var(--panel2);color:var(--acc)}.s15car .ic svg{width:22px;height:22px}' +
    '.s15car h3{margin:0;font:800 17px var(--sans);color:var(--ink)}.s15car p{margin:2px 0 0;font-size:13px;color:var(--dim);line-height:1.45}.s15car p b{color:var(--ink)}' +
    '.s15car button{font:700 13px var(--sans);background:var(--acc);border:0;color:#1D2B3A;border-radius:10px;padding:10px 14px;cursor:pointer;white-space:nowrap}' +
    '.s15sk{height:96px;border-radius:14px;background:linear-gradient(90deg,var(--panel) 0,var(--panel2) 50%,var(--panel) 100%);background-size:200% 100%;animation:s15sk 1.4s linear infinite;margin-bottom:10px}' +
    '@keyframes s15sk{to{background-position:-200% 0}}@media (prefers-reduced-motion:reduce){.s15sk{animation:none}}' +
    '@media (max-width:1100px){.s15g{grid-template-columns:1fr 1fr}.s15g2{grid-template-columns:1fr 1fr}.s15b{grid-template-columns:1fr}.s15k{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media (max-width:560px){.s15g,.s15g2{grid-template-columns:1fr}.s15o{grid-template-columns:1fr}.s15o .der{align-items:flex-start;text-align:left;flex-direction:row;flex-wrap:wrap;min-width:0}.s15k .v{font-size:22px}.s15car{grid-template-columns:1fr}.s15car .ic{display:none}.s15 h2{font-size:20px}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();
var ICO15 = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>';

/* ---------------- vista ---------------- */
function opciones15(lista, val, todos) {
  return '<option value="">' + todos + '</option>' + lista.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === val ? ' selected' : '') + '>' + esc(x[0]) + ' (' + fN(x[1]) + ')</option>'; }).join('') +
    (val && !lista.some(function (x) { return x[0] === val; }) ? '<option value="' + esc(val) + '" selected>' + esc(val) + ' (0)</option>' : '');
}
function sel15(k, lista, val) { return lista.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === val ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); }
function filtrosHTML15() {
  var F = SC15.f, base = filtrar15('sec');
  var chips = SECT15.map(function (s) {
    var n = base.filter(function (f) { return sectorDe15(f, s); }).length, on = F.sec.indexOf(s.k) >= 0;
    return '<button type="button" data-s15s="' + s.k + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + esc(s.n) + '<small>' + fN(n) + '</small></button>';
  }).join('');
  return '<section class="s15f" aria-label="Filtros de la empresa"><h3>¿Qué hace tu empresa?<small>Elige uno o varios sectores. Cada número dice cuántas ofertas abiertas hay.</small></h3>' +
    '<div class="s15ch">' + chips + '</div>' +
    '<div class="s15g">' +
    '<label><span class="lb">Palabras clave</span><input id="s15q" type="search" maxlength="80" autocomplete="off" placeholder="Ej.: vigilancia, cámaras, software contable" value="' + esc(F.q) + '"></label>' +
    '<label><span class="lb">Entidad o NIT</span><input id="s15e" type="search" maxlength="60" autocomplete="off" placeholder="Ej.: Alcaldía de Medellín" value="' + esc(F.ent) + '"></label>' +
    '<label><span class="lb">Departamento</span><select data-s15f="dep">' + opciones15(contar15(filtrar15('dep'), 'dep').sort(function (a, b) { return a[0].localeCompare(b[0]); }), F.dep, 'Todo el país') + '</select></label>' +
    '<label><span class="lb">Modalidad</span><select data-s15f="mod">' + opciones15(contar15(filtrar15('mod'), 'mod'), F.mod, 'Todas') + '</select></label>' +
    '<label><span class="lb">Tipo de contrato</span><select data-s15f="tipo">' + opciones15(contar15(filtrar15('tipo'), 'tipo'), F.tipo, 'Todos') + '</select></label>' +
    '</div><div class="s15g2">' +
    '<label><span class="lb">Valor base</span><select data-s15f="val">' + sel15('val', VAL15, F.val) + '</select></label>' +
    '<label><span class="lb">Cierre de ofertas</span><select data-s15f="cie">' + sel15('cie', CIE15, F.cie) + '</select></label>' +
    '<label><span class="lb">Ordenar por</span><select data-s15f="ord">' + sel15('ord', ORD15, F.ord) + '</select></label>' +
    '<div class="s15acc"><button type="button" class="pri" id="s15guardar">' + (SC15.guardada ? 'Actualizar mi empresa' : 'Guardar como mi empresa') + '</button><button type="button" id="s15limpiar">Limpiar</button><button type="button" id="s15csv">Descargar CSV</button></div>' +
    '</div></section>';
}
function barras15(rs, k, F, tope) {
  var c = contar15(rs, k).slice(0, tope || 8), mx = c.length ? c[0][1] : 1;
  if (!c.length) return '<div class="s15nota" style="margin:0">Sin datos con estos filtros.</div>';
  return c.map(function (x) {
    var on = F[k] === x[0];
    return '<button type="button" class="s15r' + (on ? ' on' : '') + '" data-s15b="' + k + '" data-s15v="' + esc(x[0]) + '" aria-pressed="' + on + '" title="' + (on ? 'Quitar filtro' : 'Filtrar por ' + esc(x[0])) + '"><span>' + esc(x[0]) + '</span><span class="n">' + fN(x[1]) + '</span><span class="bar"><i style="width:' + Math.max(3, Math.round(x[1] / mx * 100)) + '%"></i></span></button>';
  }).join('');
}
function oferta15(f) {
  var h = (f.cie - now()) / 36e5, cls = h <= 48 ? ' urg' : h <= 168 ? ' pro' : '';
  var lugar = [f.ciu, f.dep].filter(function (x) { return x && x !== 'Sin departamento'; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ');
  return '<article class="s15o' + cls + '">' +
    '<div class="s15t"><span class="cie">' + faltan15(f.cie) + '</span><span>' + esc(fecha15(f.cie)) + '</span><span class="tag">' + esc(f.mod) + '</span>' + (f.tipo && f.tipo !== 'Otro' ? '<span class="tag">' + esc(f.tipo) + '</span>' : '') + (f.fase ? '<span>' + esc(f.fase) + '</span>' : '') + '</div>' +
    '<div><h4>' + esc(f.obj) + '</h4>' + (f.det ? '<p class="det">' + esc(f.det) + '</p>' : '') +
    '<div class="ent"><b>' + esc(f.ent) + '</b>' + (lugar ? ' · ' + esc(lugar) : '') + '</div>' +
    '<div class="ref">Referencia ' + esc(f.ref || f.id) + (f.prov ? ' · ' + fN(f.prov) + (f.prov === 1 ? ' empresa interesada' : ' empresas interesadas') : '') + '</div></div>' +
    '<div class="der"><div class="val">' + plata15(f.val) + '<small>valor base</small></div>' +
    (f.url ? '<a class="ir" href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">Ver en SECOP</a>' : '') + '</div></article>';
}
function resultados15() {
  if (SC15.estado === 'error') return '<div class="s15vac"><b>No pudimos consultar SECOP II en este momento.</b>Datos Abiertos Colombia no respondió (' + esc(SC15.err) + '). Vuelve a intentar en un minuto.<br><button type="button" id="s15reint">Reintentar</button></div>';
  if (SC15.estado !== 'listo') return '<div class="s15k">' + '<div class="s15sk" style="height:84px"></div>'.repeat(4) + '</div><div class="s15sk"></div><div class="s15sk"></div><div class="s15sk"></div>';
  var F = SC15.f, rs = filtrar15(), tot = SC15.filas.filter(function (f) { return f.cie > now(); }).length, t = now();
  var semana = rs.filter(function (f) { return f.cie - t <= 7 * 864e5; }).length, dos = rs.filter(function (f) { return f.cie - t <= 2 * 864e5; }).length;
  var ents = {}; rs.forEach(function (f) { ents[f.nit || f.ent] = 1; });
  var vals = rs.map(function (f) { return f.val; }).filter(function (v) { return v > 0; });
  var k = function (e, v, d) { return '<div><div class="e">' + e + '</div><div class="v">' + v + '</div><div class="d">' + d + '</div></div>'; };
  var kpis = '<div class="s15k">' +
    k('Ofertas abiertas', fN(rs.length), rs.length === tot ? 'todo SECOP II abierto hoy' : 'de ' + fN(tot) + ' abiertas en el país') +
    k('Cierran en 7 días', fN(semana), fN(dos) + ' cierran en las próximas 48 horas') +
    k('Entidades', fN(Object.keys(ents).length), 'entidades públicas que compran') +
    k('Valor base típico', vals.length ? plata15(mediana15(vals)) : '—', vals.length ? 'mediana de ' + fN(vals.length) + ' procesos con valor' : 'sin valores publicados') + '</div>';
  var bars = '<div class="s15b"><div class="s15p"><h4>Dónde están</h4>' + barras15(filtrar15('dep'), 'dep', F, 8) + '</div>' +
    '<div class="s15p"><h4>Por modalidad</h4>' + barras15(filtrar15('mod'), 'mod', F, 8) + '</div>' +
    '<div class="s15p"><h4>Por tipo de contrato</h4>' + barras15(filtrar15('tipo'), 'tipo', F, 8) + '</div></div>';
  var ord = F.ord === 'valor' ? function (a, b) { return b.val - a.val || a.cie - b.cie; } : F.ord === 'nuevo' ? function (a, b) { return b.pub - a.pub || a.cie - b.cie; } : function (a, b) { return a.cie - b.cie || b.val - a.val; };
  rs.sort(ord);
  var lista = rs.length ? rs.slice(0, SC15.pag).map(oferta15).join('') + (rs.length > SC15.pag ? '<button type="button" class="s15mas" id="s15mas">Ver ' + fN(Math.min(25, rs.length - SC15.pag)) + ' ofertas más de ' + fN(rs.length - SC15.pag) + '</button>' : '')
    : '<div class="s15vac"><b>Ninguna oferta abierta cumple estos filtros.</b>Quita un filtro o prueba con otras palabras.<br><button type="button" id="s15limpiar2">Ver todas las ofertas</button></div>';
  return kpis + bars + '<div class="s15lh"><h3>Ofertas para presentar</h3><span>' + fN(rs.length) + (rs.length === 1 ? ' proceso' : ' procesos') + ' · ' + esc((ORD15.filter(function (o) { return o[0] === F.ord; })[0] || ORD15[0])[1].toLowerCase()) + '</span></div>' + lista +
    '<p class="s15nota">Fuente: SECOP II, publicado por Colombia Compra Eficiente en Datos Abiertos Colombia y consultado en vivo al abrir esta sección. Se muestran los procesos publicados con fecha de cierre de ofertas futura.' +
    (SC15.corte ? ' Datos Abiertos se actualiza con algunos días de retraso: la publicación más reciente incluida es del ' + esc(dia15(SC15.corte)) + '.' : '') + ' Antes de ofertar, confirma fechas, pliegos y requisitos en SECOP.</p>';
}
VISTAS.secop = function () {
  secopCargar();
  return '<div class="s15"><h2>Ofertas SECOP</h2><p class="lead">Procesos de contratación pública de todo el país que hoy reciben ofertas. Dinos qué hace tu empresa y dónde trabaja: te mostramos cuántas oportunidades hay, cuándo cierran y el enlace a cada proceso.</p>' +
    filtrosHTML15() + '<div id="s15res" aria-live="polite">' + resultados15() + '</div></div>';
};
TABS.splice(TABS.filter(function (t) { return t[0] !== 'accesos'; }).length, 0, ['secop', 'Ofertas SECOP']);
ICO.secop = ICO15;
VISTA_NOM.secop = 'Ofertas SECOP';
DESPUES.push(function () { var b = document.querySelector('#bnav [data-tab="secop"] span'); if (b) b.textContent = 'SECOP'; });

/* Tarjeta en el Resumen: el foco SECOP siempre visible, con sus cifras. */
function tarjetaResumen15() {
  var txt;
  if (SC15.estado === 'listo') {
    var t = now(), rs = SC15.filas.filter(function (f) { return f.cie > t; }), sem = rs.filter(function (f) { return f.cie - t <= 7 * 864e5; }).length;
    var dep = contar15(rs, 'dep')[0], mio = SC15.guardada ? filtrar15().length : null;
    txt = '<b>' + fN(rs.length) + '</b> procesos abiertos para presentar oferta en todo el país; <b>' + fN(sem) + '</b> cierran en los próximos 7 días' +
      (dep ? ' y la mayor parte está en ' + esc(dep[0]) + ' (' + fN(dep[1]) + ')' : '') + '.' + (mio != null ? ' Para tu empresa hay <b>' + fN(mio) + '</b>.' : '');
  } else if (SC15.estado === 'error') {
    txt = 'No pudimos consultar SECOP II ahora. Entra para reintentar.';
  } else {
    txt = 'Consultando SECOP II en vivo…';
  }
  return '<section class="s15car"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO15 + '</svg></div>' +
    '<div><h3>Ofertas SECOP</h3><p>' + txt + '</p></div><button type="button" data-tab="secop">Ver ofertas</button></section>';
}
(function () {
  var prev = VISTAS.hoy;
  VISTAS.hoy = function (X) {
    var h = prev.apply(this, arguments);
    try {
      secopCargar();
      var c = tarjetaResumen15(), i = h.indexOf('<section class="r14d"');
      if (i < 0) i = h.lastIndexOf('</div>');
      return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
    } catch (e) { reportarError('secop-r', e); return h; }
  };
  VISTAS.panorama = VISTAS.hoy; VISTAS.indicadores = VISTAS.hoy; VISTAS.kpis = VISTAS.hoy;
})();

/* ---------------- eventos ---------------- */
function repintar15() { var r = document.getElementById('s15res'); if (r) r.innerHTML = resultados15(); }
function guardar15() {
  try { localStorage.setItem('rc_s15', JSON.stringify(SC15.f)); SC15.guardada = true; avisar('Listo: la próxima vez verás primero las ofertas de tu empresa.'); }
  catch (e) { avisar('Este navegador no permite guardar la preferencia.'); }
  pintar();
}
function csv15() {
  if (!PUEDE_EXP) { pedirCuenta(); return; }
  var rs = filtrar15(), c = function (v) { v = String(v == null ? '' : v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  var cab = ['Referencia', 'Entidad', 'NIT', 'Departamento', 'Ciudad', 'Objeto', 'Modalidad', 'Tipo de contrato', 'Valor base', 'Publicado', 'Cierre de ofertas', 'Fase', 'Enlace'];
  var lin = [cab.join(';')].concat(rs.sort(function (a, b) { return a.cie - b.cie; }).map(function (f) {
    return [f.ref || f.id, f.ent, f.nit, f.dep, f.ciu, f.obj, f.mod, f.tipo, Math.round(f.val), fecha15(f.pub), fecha15(f.cie), f.fase, f.url].map(c).join(';');
  }));
  descargar(new Blob(['﻿' + lin.join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'Ofertas SECOP ' + new Date(now() - 5 * 36e5).toISOString().slice(0, 10) + '.csv');
  avisar('Descarga lista: ' + fN(rs.length) + ' ofertas');
}
document.addEventListener('click', function (e) {
  var t = e.target; if (!t.closest) return;
  var s = t.closest('[data-s15s]');
  if (s) { e.preventDefault(); var k = s.getAttribute('data-s15s'), a = SC15.f.sec, i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); SC15.pag = 25; pintar(); return; }
  var b = t.closest('[data-s15b]');
  if (b) { e.preventDefault(); var kb = b.getAttribute('data-s15b'), v = b.getAttribute('data-s15v'); SC15.f[kb] = SC15.f[kb] === v ? '' : v; SC15.pag = 25; pintar(); return; }
  if (t.closest('#s15mas')) { e.preventDefault(); SC15.pag += 25; repintar15(); return; }
  if (t.closest('#s15guardar')) { e.preventDefault(); guardar15(); return; }
  if (t.closest('#s15limpiar') || t.closest('#s15limpiar2')) { e.preventDefault(); SC15.f = vacio15(); SC15.pag = 25; pintar(); return; }
  if (t.closest('#s15csv')) { e.preventDefault(); csv15(); return; }
  if (t.closest('#s15reint')) { e.preventDefault(); secopCargar(true); pintar(); return; }
});
document.addEventListener('change', function (e) {
  var s = e.target && e.target.closest && e.target.closest('[data-s15f]');
  if (s) { SC15.f[s.getAttribute('data-s15f')] = s.value; SC15.pag = 25; pintar(); }
});
document.addEventListener('input', function (e) {
  var id = e.target && e.target.id;
  if (id !== 's15q' && id !== 's15e') return;
  SC15.f[id === 's15q' ? 'q' : 'ent'] = String(e.target.value || '').slice(0, 80); SC15.pag = 25;
  clearTimeout(repintar15.t); repintar15.t = setTimeout(repintar15, 220);
});
// Si el tablero se repinta solo mientras alguien escribe, el cursor vuelve a su campo.
(function () {
  var foco = null, pos = 0;
  document.addEventListener('focusin', function (e) { if (e.target && (e.target.id === 's15q' || e.target.id === 's15e')) foco = e.target.id; });
  document.addEventListener('focusout', function (e) { if (e.target && e.target.id === foco) { pos = e.target.selectionStart || 0; setTimeout(function () { if (document.activeElement && document.activeElement.id !== foco && document.activeElement !== document.body) foco = null; }, 0); } });
  DESPUES.push(function () { if (S.vista !== 'secop' || !foco) return; var el = document.getElementById(foco); if (el && document.activeElement !== el) { try { el.focus({ preventScroll: true }); el.setSelectionRange(pos, pos); } catch (x) { /* sin cursor */ } } });
})();
