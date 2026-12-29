/**
 * Radar Colombia · Backend (Google Apps Script)
 *
 * Publicar como aplicación web:
 *   Ejecutar como: Yo
 *   Quién tiene acceso: Cualquier persona
 *
 * Propiedades de la secuencia de comandos (Configuración del proyecto):
 *   ADMIN_USER  usuario administrador (lo defines tú)
 *   ADMIN_PASS  (opcional) si no existe, la primera clave que el administrador escriba al entrar
 *               queda guardada como hash en ADMIN_SAL y ADMIN_HASH
 *   AUTO_ACCESO (opcional) escribe no para apagar el acceso de prueba automático
 *   SHEET_ID    id de la hoja de datos. Va en propiedades y no en el código, que es público.
 *   GITHUB_TOKEN token de grano fino que solo puede arrancar los flujos del repositorio del ETL
 * Todo lo demás se crea solo (secreto de firma, cuentas de prueba).
 */

const CFG = {
  SHEET_ID: PropertiesService.getScriptProperties().getProperty('SHEET_ID') || '',
  HOJA: 'NOTICIAS',
  LOG: 'ACCESOS_LOG',
  ADMIN_HORAS: 12,
  DEMO_MIN: 2,
  DEMO_MAX: 24,
  MAX_CUENTAS: 40,
  MAX_FILAS: 14000,
  BLOQUEO_FALLOS: 5,
  BLOQUEO_SEG: 900,
  BOGOTA_MIN: -300,
  AUTO_HORAS: 24,
  AUTO_MAX_DIA: 15,
  EXT_MAX_DIAS: 30,
  INVITADOS: 'INVITADOS',
  METRICAS_DIAS: 30,
  ALERTAS: 'ALERTAS',
  MAX_ALERTAS: 10,
  // Focos del catálogo (catalogos.py del ETL). Los nombres viejos se traducen con MAPEO.
  CATS: ["Política y gobierno", "Justicia y corrupción", "Seguridad y orden público", "Paz, conflicto y derechos humanos", "Economía y finanzas", "Empleo y trabajo", "Agro y campo", "Energía y minería", "Salud", "Educación", "Sociedad y comunidades", "Movilidad, vivienda e infraestructura", "Ciencia y tecnología", "Ambiente y clima", "Cultura, entretenimiento y moda", "Deporte", "Mundo con impacto en Colombia", "Otros temas"],
  MAPEO: {"Educación": "Educación", "Economía": "Economía y finanzas", "Tecnología": "Ciencia y tecnología", "Seguridad": "Seguridad y orden público", "Política y gobierno": "Política y gobierno", "Salud": "Salud", "Energía y ambiente": "Ambiente y clima"},
  DEPTOS: ["CO-AMA", "CO-ANT", "CO-ARA", "CO-ATL", "CO-BOL", "CO-BOY", "CO-CAL", "CO-CAQ", "CO-CAS", "CO-CAU", "CO-CES", "CO-CHO", "CO-COR", "CO-CUN", "CO-DC", "CO-GUA", "CO-GUV", "CO-HUI", "CO-LAG", "CO-MAG", "CO-MET", "CO-NAR", "CO-NSA", "CO-PUT", "CO-QUI", "CO-RIS", "CO-SAN", "CO-SAP", "CO-SUC", "CO-TOL", "CO-VAC", "CO-VAU", "CO-VID"],
  PERFILES: ['Empresa y operaciones', 'Riesgo y seguridad', 'Medios y periodismo', 'Gobierno y territorio', 'Ciudadano informado', 'Academia e investigación', 'Comercio exterior', 'Organización social'],
  RETO_BITS: 18,
  DESECHABLES: ['mailinator.com', 'yopmail.com', 'guerrillamail.com', 'guerrillamail.net', 'sharklasers.com', 'grr.la', '10minutemail.com', '10minutemail.net', 'temp-mail.org', 'tempmail.com', 'tempmail.net', 'tempail.com', 'trashmail.com', 'getnada.com', 'nada.email', 'maildrop.cc', 'dispostable.com', 'throwawaymail.com', 'fakeinbox.com', 'mintemail.com', 'emailondeck.com', 'mohmal.com', 'burnermail.io', 'mailnesia.com', 'spamgourmet.com', 'mytemp.email', 'tmpmail.org', 'tmail.ws', 'moakt.com', 'emailfake.com', 'inboxkitten.com', 'mailpoof.com', 'spambox.us', 'tempr.email', 'discard.email', 'linshiyouxiang.net', 'mail.tm', 'internxt.com', 'byom.de', 'trbvm.com'],
  RETO_MIN: 10,
  AUTORIZACIONES: 'AUTORIZACIONES',
  POLITICA: 'v2-2026-12-14',
  RETENER_DIAS: 90
};

/* ------------------------------------------------------------ entrada */

function doGet() {
  return salida_({ ok: true, servicio: 'radar' });
}

function doPost(e) {
  let res;
  try {
    const cuerpo = (e && e.postData && e.postData.contents) || '{}';
    if (cuerpo.length > 20000) throw fallo_('datos', 'Solicitud demasiado grande');
    const req = JSON.parse(cuerpo);
    res = despachar_(req);
  } catch (err) {
    if (err && err.codigo) {
      res = { ok: false, codigo: err.codigo, error: err.message };
    } else {
      registrar_('error', '', '', String(err && err.message || err).slice(0, 200));
      res = { ok: false, codigo: 'error', error: 'No se pudo procesar la solicitud' };
    }
  }
  return salida_(res);
}

function salida_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function fallo_(codigo, mensaje) {
  const e = new Error(mensaje);
  e.codigo = codigo;
  return e;
}

/** Límite simple de frecuencia: cuántas veces puede ocurrir algo por ventana de tiempo. */
function limitar_(clave, max, seg) {
  const cache = CacheService.getScriptCache();
  const k = 'l_' + clave + '_' + Math.floor(Date.now() / (seg * 1000));
  const n = Number(cache.get(k) || 0) + 1;
  cache.put(k, String(n), seg + 5);
  if (n > max) throw fallo_('limite', 'Demasiadas solicitudes seguidas. Espera un momento.');
}

function despachar_(req) {
  if (typeof req !== 'object' || !req || typeof req.a !== 'string') throw fallo_('error', 'Solicitud no válida');
  if (req.t) { try { const p = String(req.t).split('.')[0]; limitar_(p.slice(-24), 90, 60); } catch (e) { if (e.codigo === 'limite') throw e; } }
  switch (req.a) {
    case 'reto': limitar_('reto', 300, 60);
      return reto_();
    case 'login': limitar_('login', 40, 60); // tope global además del bloqueo por usuario
      verificarReto_(req.reto);
      return login_(req);
    case 'autoacceso': limitar_('autoacceso', 20, 60);
      return autoacceso_(req);
    case 'publico':
      return arranque_(req);
    case 'baja':
      limitar_('baja', 30, 60);
      return baja_(req);
    case 'ui': {
      const s = sesion_(req.t);
      registrar_('ui', s.n, s.r, '');
      return { ok: true, html: HtmlService.createHtmlOutputFromFile('Tablero').getContent() };
    }
    case 'datos':
      return datos_(sesion_(req.t), req);
    case 'titulares':
      sesion_(req.t);
      return titulares_(req);
    case 'salir': {
      const s = sesion_(req.t);
      if (s.r === 'demo') cambiarCuenta_(s.id, function (c) { c.sid = ''; });
      else if (s.r === 'admin') props_().deleteProperty('ADMIN_SID');
      registrar_('salir', s.n, s.r, '');
      return { ok: true };
    }
    case 'admin_listar':
      return admin_(sesion_(req.t), listar_);
    case 'admin_crear':
      return admin_(sesion_(req.t), function () { return crear_(req); });
    case 'admin_revocar':
      return admin_(sesion_(req.t), function () { return revocar_(req); });
    case 'admin_extender':
      return admin_(sesion_(req.t), function () { return extender_(req); });
    case 'preferencias':
      return preferencias_(sesion_(req.t), req);
    case 'prediccion':
      sesion_(req.t);
      return prediccion_();
    case 'hechos':
      sesion_(req.t);
      return hechos_();
    case 'alertas_listar':
      return alertasListar_(sesion_(req.t));
    case 'alerta_crear':
      return alertaCrear_(sesion_(req.t), req);
    case 'alerta_borrar':
      return alertaBorrar_(sesion_(req.t), req);
    case 'admin_metricas':
      return admin_(sesion_(req.t), metricas_);
    case 'cifras':
      sesion_(req.t);
      return cifras35_();
    case 'archivo':
      sesion_(req.t);
      return archivo35_(req);
    case 'evento': {
      const s = sesion_(req.t);
      const v = String(req.v || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 20);
      if (v) registrar_('vista', s.n, s.r, v + (s.u ? ' ' + s.u : ''));
      const r = { ok: true };
      if (s.r === 'demo') { const c = cuenta_(s.id); if (c) r.vence = c.vence; }
      return r;
    }
    default:
      throw fallo_('error', 'Acción desconocida');
  }
}

function admin_(s, fn) {
  if (s.r !== 'admin') throw fallo_('permiso', 'Sin permiso');
  return fn();
}

/* ----------------------------------------------------------- seguridad */

function props_() {
  return PropertiesService.getScriptProperties();
}

function secreto_() {
  let s = props_().getProperty('SECRETO');
  if (!s) {
    s = Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid();
    props_().setProperty('SECRETO', s);
  }
  return s;
}

/**
 * Evita la inyección de fórmulas en la hoja: un texto que empieza con = + - @ se guarda como texto plano,
 * así nadie puede meter una fórmula que lea o envíe datos de la hoja.
 */
function celda_(v) {
  if (typeof v !== 'string') return v;
  v = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}
function fila_(a) { return a.map(celda_); }

function firmar_(texto) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(texto, secreto_()));
}

function igual_(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

function hash_(sal, clave) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + ':' + clave, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

// Hash reforzado: miles de rondas para que adivinar la clave por fuerza bruta sea muy lento.
const RONDAS_HASH = 1500;
function hash2_(sal, clave) {
  const salB = Utilities.newBlob(sal).getBytes();
  let h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + ':' + clave, Utilities.Charset.UTF_8);
  for (let i = 0; i < RONDAS_HASH; i++) h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h.concat(salB));
  return 'v2$' + h.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}
function verificarClave_(sal, clave, guardado) {
  return String(guardado).indexOf('v2$') === 0 ? igual_(hash2_(sal, clave), guardado) : igual_(hash_(sal, clave), guardado);
}

function aleatorio_(n, alfabeto) {
  const hex = (Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  let s = '';
  for (let i = 0; i < n; i++) s += alfabeto.charAt(parseInt(hex.substr(i * 2, 2), 16) % alfabeto.length);
  return s;
}

function crearToken_(datos) {
  const p = Utilities.base64EncodeWebSafe(JSON.stringify(datos));
  return p + '.' + firmar_(p);
}

function sesion_(t) {
  if (!t || typeof t !== 'string' || t.indexOf('.') < 0) throw fallo_('sesion', 'Sesión no válida');
  const partes = t.split('.');
  if (!igual_(partes[1], firmar_(partes[0]))) throw fallo_('sesion', 'Sesión no válida');
  let d;
  try {
    d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(partes[0])).getDataAsString());
  } catch (e) {
    throw fallo_('sesion', 'Sesión no válida');
  }
  if (d.r !== 'demo' && Date.now() > d.exp) throw fallo_('sesion', 'Sesión vencida');
  if (d.r === 'admin' && (!d.sid || !igual_(d.sid, String(props_().getProperty('ADMIN_SID') || '')))) throw fallo_('sesion', 'Sesión cerrada');
  if (d.r !== 'admin' && d.r !== 'demo' && d.r !== 'publico') throw fallo_('sesion', 'Sesión no válida');
  if (d.r === 'demo') {
    const c = cuenta_(d.id);
    if (!c || c.rev || Date.now() > c.vence || c.sid !== d.sid) throw fallo_('sesion', 'Acceso vencido o revocado');
  }
  return d;
}

/* ------------------------------------------------------------- cuentas */

// Cada cuenta vive en su propia propiedad (C_<id>). Antes todas iban en una sola y Apps Script
// admite máximo 9 KB por propiedad: con unas 14 cuentas activas el registro dejaba de funcionar.
function cuentas_() {
  const todo = props_().getProperties(), cs = {};
  if (todo.CUENTAS) migrarCuentas_(todo);
  Object.keys(todo).forEach(function (k) {
    if (k.indexOf('C_') !== 0) return;
    try { cs[k.slice(2)] = JSON.parse(todo[k]); } catch (e) { /* propiedad dañada: se ignora */ }
  });
  return cs;
}

function migrarCuentas_(todo) {
  let v = {};
  try { v = JSON.parse(todo.CUENTAS) || {}; } catch (e) { v = {}; }
  const nuevo = {};
  Object.keys(v).forEach(function (id) { nuevo['C_' + id] = JSON.stringify(v[id]); });
  if (Object.keys(nuevo).length) props_().setProperties(nuevo);
  props_().deleteProperty('CUENTAS');
  Object.keys(nuevo).forEach(function (k) { todo[k] = nuevo[k]; });
  delete todo.CUENTAS;
}

function cuenta_(id) {
  id = String(id || '');
  if (!/^[a-z0-9]{10}$/.test(id)) return null;
  const v = props_().getProperty('C_' + id);
  if (v === null) return props_().getProperty('CUENTAS') ? (cuentas_()[id] || null) : null;
  try { return JSON.parse(v); } catch (e) { return null; }
}

function guardarCuenta_(id, c) {
  props_().setProperty('C_' + id, JSON.stringify(c));
}

function cambiarCuenta_(id, fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const c = cuenta_(id);
    if (c) { fn(c); guardarCuenta_(String(id), c); }
  } finally {
    lock.releaseLock();
  }
}

function login_(req) {
  const u = String(req.u || '').trim().toLowerCase().slice(0, 40);
  const p = String(req.p || '').slice(0, 80);
  const cache = CacheService.getScriptCache();
  const clave = 'f_' + u.replace(/[^a-z0-9._@-]/g, '');
  const fallos = Number(cache.get(clave) || 0);
  if (fallos >= CFG.BLOQUEO_FALLOS) {
    registrar_('bloqueado', u, '', '');
    throw fallo_('bloqueo', 'Demasiados intentos. Espera 15 minutos.');
  }

  const ahora = Date.now();
  let datos = null;
  const adminU = String(props_().getProperty('ADMIN_USER') || '').toLowerCase();
  const adminP = String(props_().getProperty('ADMIN_PASS') || '');
  const adminS = String(props_().getProperty('ADMIN_SAL') || '');
  const adminH = String(props_().getProperty('ADMIN_HASH') || '');
  let esAdmin = false, nueva = false, prefDemo = null;
  if (adminU && igual_(u, adminU)) {
    if (adminH && adminS) {
      esAdmin = verificarClave_(adminS, p, adminH);
      // Migra la clave del administrador al hash reforzado la primera vez que entra.
      if (esAdmin && adminH.indexOf('v2$') !== 0) props_().setProperty('ADMIN_HASH', hash2_(adminS, p));
    }
    else if (adminP) esAdmin = igual_(p, adminP);
    else if (p.length >= 10) {
      // Primer ingreso: la clave que escribe el administrador queda guardada, solo como hash.
      const lock = LockService.getScriptLock();
      lock.waitLock(5000);
      try {
        if (!props_().getProperty('ADMIN_HASH')) {
          const sal = aleatorio_(16, 'abcdefghijklmnopqrstuvwxyz0123456789');
          props_().setProperties({ ADMIN_SAL: sal, ADMIN_HASH: hash2_(sal, p) });
          esAdmin = true; nueva = true;
          registrar_('admin_configurado', adminU, 'admin', '');
        }
      } finally { lock.releaseLock(); }
    } else if (!adminH) {
      throw fallo_('datos', 'Primer ingreso: elige una clave de al menos 10 caracteres.');
    }
  }
  if (esAdmin) {
    // Una sola sesión de administrador a la vez: al entrar se invalida cualquier sesión anterior.
    const sidA = aleatorio_(16, 'abcdefghijklmnopqrstuvwxyz0123456789');
    props_().setProperty('ADMIN_SID', sidA);
    datos = { id: 'admin', r: 'admin', n: 'Administrador', exp: ahora + CFG.ADMIN_HORAS * 3600e3, x: 1, nueva: nueva, sid: sidA };
  } else {
    const cs = cuentas_();
    for (const id in cs) {
      const c = cs[id];
      if (c.u === u && !c.rev && c.vence > ahora && igual_(hash_(c.s, p), c.h)) {
        const sid = aleatorio_(8, 'abcdefghijklmnopqrstuvwxyz0123456789');
        cambiarCuenta_(id, function (x) { x.sid = sid; x.ult = ahora; });
        datos = { id: id, r: 'demo', n: c.n, exp: c.vence, sid: sid, x: c.exp ? 1 : 0, u: c.u };
        prefDemo = c.pref || null;
        break;
      }
    }
  }

  if (!datos) {
    cache.put(clave, String(fallos + 1), CFG.BLOQUEO_SEG);
    Utilities.sleep(700);
    registrar_('login_fallido', u, '', '');
    throw fallo_('credenciales', 'Usuario o contraseña no válidos, o acceso vencido');
  }
  cache.remove(clave);
  registrar_('login', datos.n, datos.r, datos.u || '');
  const nuevaClave = !!datos.nueva; delete datos.nueva;
  let pref = prefDemo;
  if (datos.r === 'admin') { try { pref = JSON.parse(props_().getProperty('ADMIN_PREF') || 'null'); } catch (e) { pref = null; } }
  return { ok: true, t: crearToken_(datos), r: datos.r, n: datos.n, exp: datos.exp, x: datos.x, nueva: nuevaClave, u: datos.u || '', pref: pref };
}

function autoacceso_(req) {
  verificarReto_(req.reto);
  // Campo trampa: las personas no lo ven, los robots lo llenan.
  if (String(req.web || '').trim()) throw fallo_('datos', 'No se pudo crear el acceso.');
  if (String(props_().getProperty('AUTO_ACCESO') || 'si').toLowerCase() === 'no') {
    throw fallo_('cerrado', 'El acceso de prueba automático está desactivado. Escribe al autor para pedir uno.');
  }
  const nombre = String(req.nombre || '').replace(/[<>"]/g, '').trim().slice(0, 40);
  const empresa = String(req.empresa || '').replace(/[<>"]/g, '').trim().slice(0, 40);
  const correo = String(req.correo || '').trim().toLowerCase().slice(0, 80);
  if (nombre.length < 3) throw fallo_('datos', 'Escribe tu nombre.');
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(correo)) throw fallo_('datos', 'Escribe un correo válido.');
  if (CFG.DESECHABLES.indexOf(correo.split('@')[1]) >= 0) throw fallo_('datos', 'Usa tu correo personal o de trabajo; los correos temporales no están permitidos.');
  // Ley 1581 de 2012: sin autorización previa, expresa e informada no se recogen datos.
  if (req.acepta !== true || String(req.politica || '') !== CFG.POLITICA) throw fallo_('datos', 'Para crear el acceso debes aceptar la política de tratamiento de datos.');
  const hoy = Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd');
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  let cuenta;
  try {
    let dia = {};
    try { dia = JSON.parse(props_().getProperty('AUTO_DIA') || '{}'); } catch (e) { dia = {}; }
    if (dia.f !== hoy) dia = { f: hoy, n: 0, c: [] };
    if (dia.n >= CFG.AUTO_MAX_DIA) throw fallo_('limite', 'Se alcanzó el cupo de accesos de prueba de hoy. Intenta mañana.');
    if (dia.c.indexOf(correo) >= 0) throw fallo_('limite', 'Este correo ya recibió un acceso hoy.');
    dia.n++; dia.c.push(correo);
    props_().setProperty('AUTO_DIA', JSON.stringify(dia));
  } finally {
    lock.releaseLock();
  }
  const pref = limpiarPref_(req.pref);
  // El acceso de prueba muestra el proyecto completo: 24 horas y con descargas.
  const etiqueta = empresa ? nombre + ' · ' + empresa : nombre;
  cuenta = crear_({ nombre: etiqueta, persona: nombre, empresa: empresa, correo: correo, horas: CFG.AUTO_HORAS, exportar: true, auto: true, pref: pref });
  guardarAutorizacion_(correo, cuenta.u, 'registro');
  if (req.avisos !== false) pref.palabras.forEach(function (w) { try { insertarAlerta_(cuenta.u, etiqueta, correo, w); } catch (e) { /* tope o repetida */ } });
  registrar_('autoacceso', etiqueta, 'demo', tapar_(correo) + ' ' + cuenta.u);
  const s = login_({ u: cuenta.u, p: cuenta.p });
  s.u = cuenta.u; s.p = cuenta.p;
  return s;
}

function crear_(req) {
  const maxH = req.auto ? CFG.DEMO_MAX : CFG.EXT_MAX_DIAS * 24;
  const horas = Math.max(1, Math.min(maxH, Number(req.horas) || 4));
  const nombre = String(req.nombre || 'Invitado').replace(/[<>"]/g, '').slice(0, 40) || 'Invitado';
  const ahora = Date.now();
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cs = cuentas_();
    Object.keys(cs).forEach(function (id) {
      if (cs[id].vence < ahora - 24 * 3600e3) { props_().deleteProperty('C_' + id); delete cs[id]; }
    });
    if (Object.keys(cs).length >= CFG.MAX_CUENTAS) throw fallo_('limite', 'Hay demasiadas cuentas. Revoca alguna.');
    var id = aleatorio_(10, 'abcdefghijklmnopqrstuvwxyz0123456789');
    const usuario = 'demo-' + aleatorio_(4, 'abcdefghjkmnpqrstuvwxyz23456789');
    const clave = aleatorio_(5, 'abcdefghjkmnpqrstuvwxyz23456789') + '-' + aleatorio_(5, 'abcdefghjkmnpqrstuvwxyz23456789');
    const sal = aleatorio_(12, 'abcdefghijklmnopqrstuvwxyz0123456789');
    cs[id] = {
      u: usuario, s: sal, h: hash_(sal, clave), n: nombre, creado: ahora,
      vence: ahora + horas * 3600e3, exp: !!req.exportar, rev: false, sid: '', ult: 0,
      pref: req.pref || null
    };
    guardarCuenta_(id, cs[id]);
    guardarInvitado_({ creado: ahora, u: usuario, p: clave, n: String(req.persona || nombre), e: String(req.empresa || ''), c: String(req.correo || ''), o: req.auto ? 'autoacceso' : 'admin' });
    if (!req.auto) registrar_('crear_demo', nombre, 'admin', usuario + ' ' + horas + 'h');
    return { ok: true, u: usuario, p: clave, n: nombre, vence: cs[id].vence, horas: horas, exp: cs[id].exp };
  } finally {
    lock.releaseLock();
  }
}

function listar_() {
  const cs = cuentas_();
  const ahora = Date.now();
  const fichas = invitados_();
  const lista = Object.keys(cs).map(function (id) {
    const c = cs[id], f = fichas[c.u] || {};
    return {
      id: id, u: c.u, n: c.n, creado: c.creado, vence: c.vence, exp: c.exp, rev: c.rev,
      activa: !c.rev && c.vence > ahora, enUso: !!c.sid && !c.rev && c.vence > ahora, ult: c.ult || 0,
      p: f.p || '', persona: f.n || '', empresa: f.e || '', correo: f.c || '', origen: f.o || ''
    };
  }).sort(function (a, b) { return b.creado - a.creado; });
  return { ok: true, lista: lista, ahora: ahora };
}

function extender_(req) {
  const horas = Math.max(1, Math.min(CFG.EXT_MAX_DIAS * 24, Number(req.horas) || 0));
  if (!horas) throw fallo_('datos', 'Indica cuántas horas o días agregar.');
  const ahora = Date.now();
  let u = '';
  cambiarCuenta_(String(req.id || ''), function (c) {
    const base = Math.max(ahora, c.vence);
    c.vence = Math.min(base + horas * 3600e3, ahora + CFG.EXT_MAX_DIAS * 24 * 3600e3);
    c.rev = false; u = c.u;
  });
  registrar_('extender', u || String(req.id || ''), 'admin', '+' + horas + 'h');
  return listar_();
}

function hojaInvitados_() {
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID);
  let h = ss.getSheetByName(CFG.INVITADOS);
  if (!h) {
    h = ss.insertSheet(CFG.INVITADOS);
    h.appendRow(['creado', 'usuario', 'clave', 'nombre', 'empresa', 'correo', 'origen']);
    h.hideSheet();
  }
  return h;
}

function guardarInvitado_(f) {
  try { hojaInvitados_().appendRow(fila_([new Date(f.creado), f.u, f.p, f.n, f.e, f.c, f.o])); } catch (e) { /* no romper */ }
}

function invitados_() {
  const o = {};
  try {
    const h = hojaInvitados_(), n = h.getLastRow();
    if (n < 2) return o;
    h.getRange(2, 1, n - 1, 7).getValues().forEach(function (r) { o[String(r[1])] = { p: String(r[2]), n: String(r[3]), e: String(r[4]), c: String(r[5]), o: String(r[6]) }; });
  } catch (e) { /* sin fichas */ }
  return o;
}

function metricas_() {
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID);
  const h = ss.getSheetByName(CFG.LOG);
  const tz = (typeof Session !== 'undefined' && Session.getScriptTimeZone) ? Session.getScriptTimeZone() : 'America/Bogota';
  const desde = Date.now() - CFG.METRICAS_DIAS * 24 * 3600e3;
  const dias = {}, personas = {}, vistas = {}, empresas = {};
  const fichas = invitados_();
  if (h && h.getLastRow() > 1) {
    const n = h.getLastRow() - 1, ini = Math.max(2, h.getLastRow() - 20000 + 1);
    h.getRange(ini, 1, h.getLastRow() - ini + 1, 5).getValues().forEach(function (r) {
      const f = r[0] instanceof Date ? r[0].getTime() : Date.parse(r[0]);
      if (!f || f < desde) return;
      const ev = String(r[1]), quien = String(r[2]), rol = String(r[3]), det = String(r[4] || '');
      const dia = Utilities.formatDate(new Date(f), 'America/Bogota', 'yyyy-MM-dd');
      const d = dias[dia] || (dias[dia] = { creados: 0, ingresos: 0, fallidos: 0 });
      if (ev === 'autoacceso' || ev === 'crear_demo') d.creados++;
      if (ev === 'login' && rol === 'demo') d.ingresos++;
      if (ev === 'login_fallido' || ev === 'bloqueado') d.fallidos++;
      if (rol !== 'demo') return;
      const u = (det.match(/demo-[a-z0-9]+/) || [''])[0];
      if (!u) return;
      const p = personas[u] || (personas[u] = { u: u, n: quien, primero: f, ultimo: f, ingresos: 0, vistas: {}, dias: {} });
      p.primero = Math.min(p.primero, f); p.ultimo = Math.max(p.ultimo, f);
      p.dias[dia] = p.dias[dia] || [f, f]; p.dias[dia][0] = Math.min(p.dias[dia][0], f); p.dias[dia][1] = Math.max(p.dias[dia][1], f);
      if (ev === 'login') p.ingresos++;
      if (ev === 'vista') { const v = det.split(' ')[0]; p.vistas[v] = (p.vistas[v] || 0) + 1; vistas[v] = (vistas[v] || 0) + 1; }
    });
  }
  const lista = Object.keys(personas).map(function (u) {
    const p = personas[u], f = fichas[u] || {};
    let min = 0; Object.keys(p.dias).forEach(function (k) { min += (p.dias[k][1] - p.dias[k][0]) / 60000; });
    if (f.e) empresas[f.e] = (empresas[f.e] || 0) + 1;
    return { u: u, n: f.n || p.n, empresa: f.e || '', correo: f.c || '', ingresos: p.ingresos, minutos: Math.round(min), ultimo: p.ultimo, vistas: p.vistas };
  }).sort(function (a, b) { return b.ultimo - a.ultimo; });
  return { ok: true, dias: dias, personas: lista, vistas: vistas, empresas: empresas, desde: desde, tz: tz };
}

/* ------------------------------------------------------------- alertas */

function hojaAlertas_() {
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID);
  let h = ss.getSheetByName(CFG.ALERTAS);
  if (!h) {
    h = ss.insertSheet(CFG.ALERTAS);
    h.appendRow(['id', 'creado', 'dueno', 'nombre', 'correo', 'termino', 'tipo', 'ultimo', 'activa']);
    h.hideSheet();
  }
  return h;
}

function dueno_(s) { return s.r === 'admin' ? 'admin' : String(s.u || s.id || ''); }

function alertasDe_(dueno) {
  const h = hojaAlertas_(), n = h.getLastRow();
  if (n < 2) return [];
  return h.getRange(2, 1, n - 1, 9).getValues().map(function (r, i) {
    return { fila: i + 2, id: String(r[0]), creado: r[1] instanceof Date ? r[1].getTime() : Number(r[1]) || 0, dueno: String(r[2]), nombre: String(r[3]), correo: String(r[4]), termino: String(r[5]), tipo: String(r[6]), ultimo: Number(r[7]) || 0, activa: r[8] !== false && String(r[8]).toLowerCase() !== 'false' };
  }).filter(function (a) { return a.activa && (!dueno || a.dueno === dueno); });
}

function alertasListar_(s) {
  if (s.r === 'publico') return { ok: true, alertas: [], correo: '', correoActivo: false };
  const d = dueno_(s);
  const lista = alertasDe_(d).map(function (a) { return { id: a.id, termino: a.termino, tipo: a.tipo, correo: a.correo, creado: a.creado }; });
  let correo = '';
  if (s.r === 'demo') { const f = invitados_()[s.u] || {}; correo = f.c || ''; }
  else correo = String(props_().getProperty('ADMIN_CORREO') || '');
  return { ok: true, alertas: lista, correo: correo, correoActivo: String(props_().getProperty('ALERTAS_CORREO') || '') === 'si' };
}

function alertaCrear_(s, req) {
  if (s.r === 'publico') throw fallo_('permiso', 'Las alertas por correo están disponibles con cuenta.');
  const termino = String(req.termino || '').replace(/[<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (termino.length < 3) throw fallo_('datos', 'Escribe al menos tres letras.');
  let correo = String(req.correo || '').trim().toLowerCase().slice(0, 80);
  // Una cuenta de prueba solo puede recibir alertas en el correo con el que se registró.
  if (s.r === 'demo') correo = String((invitados_()[s.u] || {}).c || '').toLowerCase();
  if (correo && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(correo)) throw fallo_('datos', 'Escribe un correo válido.');
  const d = dueno_(s);
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const actuales = alertasDe_(d);
    if (actuales.length >= CFG.MAX_ALERTAS) throw fallo_('limite', 'Llegaste al máximo de ' + CFG.MAX_ALERTAS + ' alertas. Borra alguna.');
    if (actuales.some(function (a) { return a.termino.toLowerCase() === termino.toLowerCase(); })) throw fallo_('datos', 'Ya tienes esa alerta.');
    var id = aleatorio_(10, 'abcdefghijklmnopqrstuvwxyz0123456789');
    hojaAlertas_().appendRow(fila_([id, new Date(), d, s.n, correo, termino, req.tipo === 'noticia' ? 'noticia' : 'palabra', Date.now(), true]));
    if (s.r === 'admin' && correo) props_().setProperty('ADMIN_CORREO', correo);
  } finally { lock.releaseLock(); }
  registrar_('alerta', s.n, s.r, termino + (s.u ? ' ' + s.u : ''));
  // El correo de confirmación sale en segundo plano para que la alerta quede creada al instante.
  try { if (correo && typeof encolarConfirmacion_ === 'function') encolarConfirmacion_(id); } catch (e) { registrar_('alerta_error', s.n, s.r, String(e).slice(0, 120)); }
  return alertasListar_(s);
}

/** Crea una alerta para un dueño (usada al registrarse y al editar preferencias). */
function insertarAlerta_(dueno, nombre, correo, termino) {
  termino = String(termino || '').replace(/[<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (termino.length < 3) return null;
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  let id = null;
  try {
    const actuales = alertasDe_(dueno);
    if (actuales.length >= CFG.MAX_ALERTAS) return null;
    if (actuales.some(function (a) { return a.termino.toLowerCase() === termino.toLowerCase(); })) return null;
    id = aleatorio_(10, 'abcdefghijklmnopqrstuvwxyz0123456789');
    hojaAlertas_().appendRow(fila_([id, new Date(), dueno, nombre, correo, termino, 'palabra', Date.now(), true]));
  } finally { lock.releaseLock(); }
  try { if (correo && typeof encolarConfirmacion_ === 'function') encolarConfirmacion_(id); } catch (e) { /* el correo puede esperar */ }
  return id;
}

/* ------------------------------------------------------ personalización */

function limpiarPref_(p) {
  p = p || {};
  const focos = (Array.isArray(p.focos) ? p.focos : []).map(function (c) { c = String(c); return CFG.CATS.indexOf(c) >= 0 ? c : (CFG.MAPEO[c] || ''); })
    .filter(function (c, i, a) { return c && a.indexOf(c) === i; });
  const palabras = (Array.isArray(p.palabras) ? p.palabras : String(p.palabras || '').split(','))
    .map(function (w) { return String(w).replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); })
    .filter(function (w, i, a) { return w.length >= 3 && a.indexOf(w) === i; }).slice(0, 3);
  const perfil = CFG.PERFILES.indexOf(String(p.perfil || '')) >= 0 ? String(p.perfil) : '';
  const dep = CFG.DEPTOS.indexOf(String(p.dep || '')) >= 0 ? String(p.dep) : '';
  const vista = ['hoy', 'tendencias', 'territorio', 'noticias'].indexOf(String(p.vista || '')) >= 0 ? String(p.vista) : 'hoy';
  return { focos: focos.length ? focos : CFG.CATS.slice(), palabras: palabras, perfil: perfil, dep: dep, vista: vista };
}

function preferencias_(s, req) {
  if (s.r === 'publico') return { ok: true };
  const pref = limpiarPref_(req.pref);
  let correo = '';
  if (s.r === 'admin') {
    props_().setProperty('ADMIN_PREF', JSON.stringify(pref));
    correo = String(props_().getProperty('ADMIN_CORREO') || '');
  } else {
    cambiarCuenta_(s.id, function (c) { c.pref = pref; });
    correo = String((invitados_()[s.u] || {}).c || '');
  }
  if (req.avisos && correo) pref.palabras.forEach(function (w) { try { insertarAlerta_(dueno_(s), s.n, correo, w); } catch (e) { /* tope */ } });
  registrar_('preferencias', s.n, s.r, pref.focos.length + ' focos ' + pref.palabras.join('/'));
  const r = alertasListar_(s);
  r.pref = pref;
  return r;
}

/* ------------------------------------------------- verificación antirobots */
// Prueba de trabajo: el navegador resuelve un pequeño cálculo antes de entrar o pedir acceso.
// No usa servicios externos ni rastrea al usuario, y vuelve muy caro un ataque automatizado.

function reto_() {
  const s = aleatorio_(16, 'abcdefghijklmnopqrstuvwxyz0123456789');
  const e = Date.now() + CFG.RETO_MIN * 60e3, b = CFG.RETO_BITS;
  return { ok: true, reto: { s: s, e: e, b: b, f: firmar_('reto|' + s + '|' + e + '|' + b) } };
}

function verificarReto_(r) {
  const malo = function () { return fallo_('reto', 'No pudimos verificar que no eres un robot. Recarga la página e intenta de nuevo.'); };
  if (!r || typeof r !== 'object') throw malo();
  const s = String(r.s || ''), e = Number(r.e) || 0, b = Number(r.b) || 0, n = String(r.n || '').slice(0, 20);
  if (!/^[a-z0-9]{16}$/.test(s) || b < CFG.RETO_BITS || e < Date.now() || !n) throw malo();
  if (!igual_(firmar_('reto|' + s + '|' + e + '|' + b), String(r.f || ''))) throw malo();
  const h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s + ':' + n, Utilities.Charset.UTF_8);
  let bits = b;
  for (let i = 0; bits > 0; i++, bits -= 8) {
    const byte = h[i] & 0xff, mascara = bits >= 8 ? 0xff : (0xff << (8 - bits)) & 0xff;
    if ((byte & mascara) !== 0) throw malo();
  }
  const cache = CacheService.getScriptCache();
  if (cache.get('r_' + s)) throw malo();
  cache.put('r_' + s, '1', CFG.RETO_MIN * 60 + 60);
}

function alertaBorrar_(s, req) {
  const d = dueno_(s), id = String(req.id || '');
  const a = alertasDe_(d).filter(function (x) { return x.id === id; })[0];
  if (a) hojaAlertas_().getRange(a.fila, 9).setValue(false);
  return alertasListar_(s);
}

function revocar_(req) {
  cambiarCuenta_(String(req.id || ''), function (c) { c.rev = true; c.sid = ''; });
  registrar_('revocar', String(req.id || ''), 'admin', '');
  return listar_();
}

/* ------------------------------------------- archivo de días cerrados y cifra única de notas (v35) */
// NOTICIAS guarda 21 días. ARCHIVO guarda cada día cerrado, comprimido y en el mismo formato de «datos»,
// para que el tablero pueda mirar cualquier fecha pasada. NOTAS_DIA guarda cuántas notas hubo por día,
// tema y grupo, y nunca baja aunque NOTICIAS se depure: es la cifra que muestran el tablero y la hoja de vida.
// Antes del primer día guardado en NOTICIAS solo existe la muestra diaria del HISTORICO; esos días quedan marcados.
const ARCH35 = { HOJA: 'ARCHIVO', CONTEO: 'NOTAS_DIA', TROZO: 45000, CADA_MIN: 15 };

function dia35_(v) { const d = String(v || '').slice(0, 10); return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d) ? d : ''; }
function hoy35_() { return Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd'); }

/** Fecha, tema, grupo y tipo de toda la hoja NOTICIAS: cuántas notas tiene cada día y en qué filas están. */
function notasPorDia35_(hoja) {
  const n = hoja.getLastRow(), cab = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0], p = {};
  cab.forEach(function (c, i) { p[c] = i; });
  const o = { cab: cab, pos: p, total: {}, filas: {}, tema: {}, grupo: {} };
  if (n < 2 || !('fecha' in p)) return o;
  const col = function (c) { return c in p ? hoja.getRange(2, p[c] + 1, n - 1, 1).getDisplayValues() : null; };
  const fe = col('fecha'), te = col('categoria'), gr = col('grupo'), ti = col('tipo_contenido'), hoy = hoy35_();
  const sumar = function (m, d, k) { const x = m[d] || (m[d] = {}); x[k] = (x[k] || 0) + 1; };
  for (let i = 0; i < fe.length; i++) {
    const d = dia35_(fe[i][0]);
    // Una nota con fecha futura es un error de la fuente: no cuenta.
    if (!d || d > hoy) continue;
    o.total[d] = (o.total[d] || 0) + 1;
    (o.filas[d] || (o.filas[d] = [])).push(i + 2);
    // El entretenimiento se ve en el tablero pero no se mide, igual que en el HISTORICO.
    if (ti && ti[i][0] === 'entretenimiento') continue;
    sumar(o.tema, d, String(te ? te[i][0] : '') || 'Otros temas');
    sumar(o.grupo, d, String(gr ? gr[i][0] : '') || 'Otros temas');
  }
  return o;
}

/** NOTAS_DIA: [fecha, tipo, clave, notas, fuente]. Cada cifra queda en el máximo que se haya visto. */
function guardarConteo35_(ss, info) {
  let h = ss.getSheetByName(ARCH35.CONTEO);
  const m = {}, hoy = hoy35_();
  const poner = function (d, t, k, v, f) { const c = d + '|' + t + '|' + k, a = m[c]; if (!a || v > a[3]) m[c] = [d, t, k, v, f]; };
  if (h && h.getLastRow() >= 2) {
    h.getRange(2, 1, h.getLastRow() - 1, 5).getDisplayValues().forEach(function (f) { const d = dia35_(f[0]); if (d && d <= hoy) poner(d, f[1], f[2], Number(f[3]) || 0, f[4] || 'notas'); });
  } else {
    if (!h) h = ss.insertSheet(ARCH35.CONTEO);
    // Primera vez: los días que ya salieron de NOTICIAS se toman de la muestra diaria del HISTORICO.
    const hi = ss.getSheetByName('HISTORICO');
    if (hi && hi.getLastRow() >= 2) {
      hi.getRange(2, 1, hi.getLastRow() - 1, 4).getDisplayValues().forEach(function (f) {
        const d = dia35_(f[0]);
        if (d && d < hoy && (f[1] === 'tema' || f[1] === 'grupo')) poner(d, f[1], String(f[2]).replace(/^'/, ''), Number(f[3]) || 0, 'muestra');
      });
    }
  }
  ['tema', 'grupo'].forEach(function (t) { Object.keys(info[t]).forEach(function (d) { const x = info[t][d]; Object.keys(x).forEach(function (k) { poner(d, t, k, x[k], 'notas'); }); }); });
  const filas = Object.keys(m).sort().map(function (c) { return m[c]; });
  if (!filas.length) return;
  h.getRange(1, 1, filas.length + 1, 5).setNumberFormat('@').setValues([['fecha', 'tipo', 'clave', 'notas', 'fuente']].concat(filas.map(function (f) { return [f[0], f[1], f[2], String(f[3]), f[4]]; })));
  if (h.getLastRow() > filas.length + 1) h.getRange(filas.length + 2, 1, h.getLastRow() - filas.length - 1, 5).clearContent();
  CacheService.getScriptCache().remove('CIF35_N');
}

function hojaArchivo35_(ss) {
  let h = ss.getSheetByName(ARCH35.HOJA);
  if (!h) h = ss.insertSheet(ARCH35.HOJA);
  if (h.getLastRow() < 1) { h.getRange(1, 1, 1, 4).setNumberFormat('@').setValues([['fecha', 'notas', 'partes', 'datos comprimidos']]); h.setFrozenRows(1); SpreadsheetApp.flush(); }
  return h;
}

/** { fecha: [fila, notas, partes] } de lo que ya está archivado. */
function leerArchivo35_(h) {
  const o = {}, n = h.getLastRow();
  if (n < 2) return o;
  h.getRange(2, 1, n - 1, 3).getDisplayValues().forEach(function (f, i) { const d = dia35_(f[0]); if (d) o[d] = [i + 2, Number(f[1]) || 0, Number(f[2]) || 0]; });
  return o;
}

/** Arma un día con las mismas columnas que «datos» y lo guarda en una fila de ARCHIVO, partido en trozos de 45.000 caracteres. */
function archivarDia35_(ss, hoja, info, d, ha, prev, limite) {
  const pos = info.pos, ncol = hoja.getLastColumn(), idx = info.filas[d] || [], filas = [];
  const mesPrimero = /^en_US/.test(String(ss.getSpreadsheetLocale ? ss.getSpreadsheetLocale() : ''));
  const txt = function (v, n) { return String(v == null ? '' : v).slice(0, n); };
  const url = function (v, re) { v = String(v || ''); return re.test(v) ? v.slice(0, 2000) : ''; };
  // Las filas de un día suelen ir seguidas: se leen por tramos cortos (máximo 400 filas) para que la hoja responda rápido.
  let k = 0;
  while (k < idx.length) {
    let fin = k;
    if (limite && Date.now() > limite) return -1;
    while (fin + 1 < idx.length && idx[fin + 1] - idx[fin] < 25 && idx[fin + 1] - idx[k] < 400) fin++;
    const a = idx[k], b = idx[fin], vals = hoja.getRange(a, 1, b - a + 1, ncol).getValues(), pub = hoja.getRange(a, pos.publicado + 1, b - a + 1, 1).getDisplayValues(), quiero = {};
    for (let j = k; j <= fin; j++) quiero[idx[j] - a] = 1;
    for (let i = 0; i < vals.length; i++) {
      const f = vals[i];
      if (!quiero[i]) continue;
      const ts = fechaTexto_(pub[i][0], mesPrimero) || fechaBogota_(f[pos.publicado], 'UTC');
      // Mismo orden de columnas que datos_(): el tablero las lee igual.
      filas.push([
        ts, txt(f[pos.categoria], 60), txt(f[pos.subcategoria], 80), txt(f[pos.titulo], 400), txt(f[pos.fuente], 80), txt(f[pos.actor], 80),
        Number(f[pos.criticidad]) || 1, Number(f[pos.puntaje_sentimiento]) || 0, txt(f[pos.ambito], 30),
        txt(f[pos.depto_iso], 10), txt(f[pos.departamento], 60), txt(f[pos.ciudad], 80), Number(f[pos.lat]) || 0, Number(f[pos.lon]) || 0,
        txt(f[pos.palabras_clave], 200), url(f[pos.enlace], /^https?:[/][/]/i),
        'grupo' in pos ? txt(f[pos.grupo], 60) : '', 'tipo_contenido' in pos ? txt(f[pos.tipo_contenido], 20) : '', 'tambien' in pos ? txt(f[pos.tambien], 60) : '',
        'imagen' in pos ? url(f[pos.imagen], /^https:[/][/][^ "'<>]+$/).slice(0, 900) : ''
      ]);
    }
    k = fin + 1;
  }
  filas.sort(function (x, y) { return x[0] - y[0]; });
  const gz = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(filas), 'application/json')).getBytes());
  // Cada trozo empieza con «z» para que la hoja nunca lo lea como número o fórmula.
  const fila = [d, String(idx.length), ''];
  for (let i = 0; i < gz.length; i += ARCH35.TROZO) fila.push('z' + gz.slice(i, i + ARCH35.TROZO));
  fila[2] = String(fila.length - 3);
  const ancho = Math.max(fila.length, prev ? prev[2] + 3 : 0);
  while (fila.length < ancho) fila.push('');
  if (ha.getMaxColumns() < ancho) ha.insertColumnsAfter(ha.getMaxColumns(), ancho - ha.getMaxColumns());
  ha.getRange(prev ? prev[0] : ha.getLastRow() + 1, 1, 1, ancho).setNumberFormat('@').setValues([fila]);
  CacheService.getScriptCache().remove('ARC35_' + d + '_N');
  CacheService.getScriptCache().remove('ARC35L_N');
  return filas.length;
}

/** Lo llama calentarCache cada media hora: actualiza NOTAS_DIA y archiva hasta donde alcance en 20 segundos. */
function archivar35() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const t0 = Date.now(), ss = SpreadsheetApp.openById(CFG.SHEET_ID), hoja = ss.getSheetByName(CFG.HOJA);
    if (!hoja) return;
    const info = notasPorDia35_(hoja);
    guardarConteo35_(ss, info);
    const cache = CacheService.getScriptCache();
    if (cache.get('ARCH35_RECIENTE')) return;
    cache.put('ARCH35_RECIENTE', '1', ARCH35.CADA_MIN * 60);
    const ha = hojaArchivo35_(ss), ya = leerArchivo35_(ha), hoy = hoy35_(), t1 = Date.now();
    // Solo días cerrados. Un día se vuelve a archivar si llegaron notas nuevas; si NOTICIAS lo está depurando (tiene menos), se deja como estaba.
    const pend = Object.keys(info.total).filter(function (d) { return d < hoy && info.total[d] > (ya[d] ? ya[d][1] : 0); }).sort();
    for (let i = 0; i < pend.length && Date.now() - t1 < 20000; i++) {
      const n = archivarDia35_(ss, hoja, info, pend[i], ha, ya[pend[i]], Date.now() + 25000);
      if (n < 0) { console.log('Archivo: ' + pend[i] + ' no alcanzó, sigue en la próxima vuelta'); break; }
      console.log('Archivo: ' + pend[i] + ' con ' + n + ' notas');
      if (!ya[pend[i]]) ya[pend[i]] = [ha.getLastRow(), n, 0];
    }
  } finally {
    lock.releaseLock();
  }
}

/** Notas por día, tema y grupo desde el primer día medido, más el total y lo que va de hoy. Caché de 10 minutos. */
function cifras35_() {
  const c = cacheLeer_('CIF35');
  if (c) return JSON.parse(c);
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID), h = ss.getSheetByName(ARCH35.CONTEO);
  if (!h || h.getLastRow() < 2) return { ok: true, listo: false };
  const filas = h.getRange(2, 1, h.getLastRow() - 1, 5).getDisplayValues().filter(function (f) { return dia35_(f[0]); });
  const fechas = Array.from(new Set(filas.map(function (f) { return f[0]; }))).sort(), pos = {}, res = { ok: true, listo: true, fechas: fechas, tema: {}, grupo: {}, muestra: [], hoy: hoy35_() };
  fechas.forEach(function (d, i) { pos[d] = i; });
  const mu = {};
  filas.forEach(function (f) {
    const t = f[1] === 'tema' ? res.tema : f[1] === 'grupo' ? res.grupo : null, k = String(f[2]).replace(/[<>]/g, '').slice(0, 60);
    if (!t || !k) return;
    (t[k] || (t[k] = fechas.map(function () { return 0; })))[pos[f[0]]] = Number(f[3]) || 0;
    if (f[1] === 'grupo' && f[4] === 'muestra') mu[f[0]] = 1;
  });
  res.muestra = Object.keys(mu).sort();
  let total = 0;
  Object.keys(res.grupo).forEach(function (g) { res.grupo[g].forEach(function (v) { total += v; }); });
  res.total = total;
  res.etl = estadoEtl_(ss).n || 0;
  try { const ha = ss.getSheetByName(ARCH35.HOJA); res.archivo = ha ? Object.keys(leerArchivo35_(ha)).sort() : []; } catch (e) { res.archivo = []; }
  // Titulares etiquetados del banco de calidad: la misma línea que muestra Método.
  try { const e = ss.getSheetByName('ESTADO'), q = e && e.getLastRow() >= 8 ? String(e.getRange(8, 3).getValue() || '') : '', m = q.match(/([0-9]+) titulares · reglas/); res.etiquetados = m ? Number(m[1]) : 0; } catch (e) { res.etiquetados = 0; }
  cacheGuardar_('CIF35', JSON.stringify(res), 600);
  return res;
}

/** Un día archivado, comprimido como «datos». Sin día: la lista de días que hay. */
function archivo35_(req) {
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID), ha = ss.getSheetByName(ARCH35.HOJA);
  if (!ha) return { ok: true, dias: [] };
  if (!req.dia) {
    const l = cacheLeer_('ARC35L');
    if (l) return JSON.parse(l);
    const ya = leerArchivo35_(ha), r = { ok: true, dias: Object.keys(ya).sort().map(function (d) { return [d, ya[d][1]]; }) };
    cacheGuardar_('ARC35L', JSON.stringify(r), 900);
    return r;
  }
  const d = dia35_(req.dia);
  if (!d) throw fallo_('datos', 'Fecha no válida');
  let gz = cacheLeer_('ARC35_' + d);
  if (!gz) {
    const x = leerArchivo35_(ha)[d];
    if (!x || !x[2]) return { ok: true, dia: d, vacio: true };
    gz = ha.getRange(x[0], 4, 1, x[2]).getValues()[0].map(function (t) { return String(t).slice(1); }).join('');
    cacheGuardar_('ARC35_' + d, gz, 21600);
  }
  return { ok: true, dia: d, gz: gz };
}

/* --------------------------------------------------------------- datos */

function fechaBogota_(valor, tz) {
  let texto;
  if (valor instanceof Date) texto = Utilities.formatDate(valor, tz, 'yyyy-MM-dd HH:mm:ss');
  else texto = String(valor || '');
  const m = texto.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return 0;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) - CFG.BOGOTA_MIN * 60000;
}

// Lee la hora tal como se ve en la hoja, que es la hora de Bogotá que escribió el ETL.
function fechaTexto_(t, mesPrimero) {
  t = String(t || '').trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);
  let y, mo, d, h, mi, se;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; h = +m[4]; mi = +m[5]; se = +(m[6] || 0); }
  else {
    m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap])?/i);
    if (!m) return 0;
    let a = +m[1], b = +m[2];
    if (mesPrimero && b <= 31 && a <= 12) { mo = a; d = b; } else { d = a; mo = b; }
    if (mo > 12) { const x = mo; mo = d; d = x; }
    y = +m[3]; h = +m[4]; mi = +m[5]; se = +(m[6] || 0);
    if (m[7]) { const pm = m[7].toLowerCase() === 'p'; if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; }
  }
  return Date.UTC(y, mo - 1, d, h, mi, se) - CFG.BOGOTA_MIN * 60000;
}

/* ------------------------------------------------------ caché por trozos */
// CacheService guarda hasta 100 KB por clave: los textos grandes se parten en trozos.
function cacheLeer_(clave) {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get(clave + '_N') || 0);
  if (!n) return null;
  const ks = [];
  for (let i = 0; i < n; i++) ks.push(clave + '_' + i);
  const o = cache.getAll(ks);
  let txt = '';
  for (let i = 0; i < n; i++) { const c = o[clave + '_' + i]; if (c == null) return null; txt += c; }
  return txt;
}

function cacheGuardar_(clave, txt, seg) {
  const trozos = [];
  for (let i = 0; i < txt.length; i += 95000) trozos.push(txt.slice(i, i + 95000));
  if (!trozos.length || trozos.length > 80) return;
  const o = {};
  o[clave + '_N'] = String(trozos.length);
  trozos.forEach(function (t, i) { o[clave + '_' + i] = t; });
  try { CacheService.getScriptCache().putAll(o, seg); } catch (e) { /* sin caché: se vuelve a armar la próxima vez */ }
}

/** Última corrida de cada recolector, según el latido que escriben en la hoja ESTADO. */
function estadoEtl_(ss, fresco) {
  const cache = CacheService.getScriptCache();
  if (!fresco) { const c = cache.get('ESTADO_ETL'); if (c) { try { return JSON.parse(c); } catch (e) { /* se relee */ } } }
  const o = { n: 0, h: 0 };
  try {
    const h = (ss || SpreadsheetApp.openById(CFG.SHEET_ID)).getSheetByName('ESTADO');
    if (h && h.getLastRow() >= 2) {
      h.getRange(2, 1, Math.min(9, h.getLastRow() - 1), 3).getDisplayValues().forEach(function (f) {
        const t = fechaTexto_(f[1], false), d = String(f[2] || '').replace(/[<>]/g, '').slice(0, 120);
        if (f[0] === 'noticias') { o.n = t; o.nd = d; }
        if (f[0] === 'rapido') { o.v = t; o.vd = d; }
        if (f[0] === 'historico') { o.h = t; o.hd = d; }
        if (f[0] === 'respaldo') { o.r = t; o.rd = d; }
        if (f[0] === 'control') { o.c = t; o.cd = d; }
      });
    }
  } catch (e) { /* sin estado todavía */ }
  cache.put('ESTADO_ETL', JSON.stringify(o), 120);
  return o;
}

/** El último paquete armado, si sigue en caché, tiene menos de 15 minutos y su última fila no se ha movido. */
function paqueteAnterior_(horas, hoja, ultimaFila) {
  try {
    const p = JSON.parse(CacheService.getScriptCache().get('D5P_' + horas) || 'null');
    if (!p || Date.now() - p.t > 15 * 60e3 || p.ultima > ultimaFila) return null;
    if (String(hoja.getRange(p.ultima, 1).getDisplayValue()) !== String(p.idUlt)) return null;
    const gz = cacheLeer_(p.clave);
    return gz ? { gz: gz, ultima: p.ultima, idUlt: p.idUlt } : null;
  } catch (e) { return null; }
}

function datos_(s, req) {
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID);
  const hoja = ss.getSheetByName(CFG.HOJA);
  if (!hoja) throw fallo_('error', 'Sin datos');
  const ultimaFila = hoja.getLastRow();
  const maxHoras = s.r === 'admin' ? 336 : 96;
  const horas = Math.max(1, Math.min(maxHoras, Number(req.horas) || 48));
  const res = { ok: true, ultima: ultimaFila, idUlt: '', ahora: Date.now(), horas: horas, etl: estadoEtl_(ss) };
  if (ultimaFila < 2) { res.filas = []; return res; }
  res.idUlt = String(hoja.getRange(ultimaFila, 1).getDisplayValue());
  // getValues() arma las fechas con la zona del proyecto, no con la de la hoja.
  // Se formatean con esa misma zona para recuperar la hora tal como la escribió el ETL.
  const tz = 'UTC';
  const mesPrimero = /^en_US/.test(String(ss.getSpreadsheetLocale ? ss.getSpreadsheetLocale() : ''));
  const ncol = hoja.getLastColumn();
  const cab = hoja.getRange(1, 1, 1, ncol).getValues()[0];
  const pos = {};
  cab.forEach(function (c, i) { pos[c] = i; });
  const necesarias = ['publicado', 'categoria', 'subcategoria', 'titulo', 'fuente', 'actor', 'criticidad',
    'puntaje_sentimiento', 'ambito', 'depto_iso', 'departamento', 'ciudad', 'lat', 'lon', 'palabras_clave', 'enlace'];
  necesarias.forEach(function (c) { if (!(c in pos)) throw fallo_('error', 'Falta la columna ' + c); });
  const corte = Date.now() - horas * 3600e3;
  const txt = function (v, n) { return String(v == null ? '' : v).slice(0, n); };
  // Solo enlaces web: un enlace javascript: o data: nunca llega al navegador.
  const url = function (v, re) { v = String(v || ''); return re.test(v) ? v.slice(0, 2000) : ''; };

  function convertir(bloque, vista, filas) {
    let maxTs = 0;
    for (let i = 0; i < bloque.length; i++) {
      const f = bloque[i];
      const ts = (vista && fechaTexto_(vista[i][0], mesPrimero)) || fechaBogota_(f[pos.publicado], tz);
      if (ts > maxTs) maxTs = ts;
      if (ts < corte) continue;
      filas.push([
        ts, txt(f[pos.categoria], 60), txt(f[pos.subcategoria], 80), txt(f[pos.titulo], 400), txt(f[pos.fuente], 80), txt(f[pos.actor], 80),
        Number(f[pos.criticidad]) || 1, Number(f[pos.puntaje_sentimiento]) || 0, txt(f[pos.ambito], 30),
        txt(f[pos.depto_iso], 10), txt(f[pos.departamento], 60), txt(f[pos.ciudad], 80), Number(f[pos.lat]) || 0, Number(f[pos.lon]) || 0,
        txt(f[pos.palabras_clave], 200), url(f[pos.enlace], /^https?:\/\//i),
        'grupo' in pos ? txt(f[pos.grupo], 60) : '', 'tipo_contenido' in pos ? txt(f[pos.tipo_contenido], 20) : '', 'tambien' in pos ? txt(f[pos.tambien], 60) : '',
        'imagen' in pos ? url(f[pos.imagen], /^https:\/\/[^\s"'<>]+$/).slice(0, 900) : ''
      ]);
    }
    return maxTs;
  }

  const desde = Math.floor(Number(req.desde) || 0);
  if (desde > 0) {
    // Si el ETL depuró o reescribió la hoja, las posiciones cambian: el tablero vuelve a cargar todo.
    if (desde < 2 || desde > ultimaFila || (req.idUlt && String(hoja.getRange(desde, 1).getDisplayValue()) !== String(req.idUlt))) {
      return { ok: true, reset: true, ahora: Date.now(), etl: res.etl };
    }
    res.filas = [];
    if (ultimaFila > desde) {
      const n = Math.min(ultimaFila - desde, 3000);
      convertir(hoja.getRange(desde + 1, 1, n, ncol).getValues(), hoja.getRange(desde + 1, pos.publicado + 1, n, 1).getDisplayValues(), res.filas);
      res.ultima = desde + n;
      res.idUlt = String(hoja.getRange(desde + n, 1).getDisplayValue());
    } else {
      res.ultima = desde;
      res.idUlt = String(req.idUlt || res.idUlt);
    }
    return res;
  }

  // Carga completa: se arma una sola vez, se comprime y queda en caché hasta que el ETL escriba de nuevo.
  // La clave cambia sola cuando llegan filas nuevas, así nunca se sirve algo desactualizado.
  const clave = 'D5_' + horas + '_' + ultimaFila + '_' + res.idUlt.replace(/[^A-Za-z0-9]/g, '').slice(-16);
  let gz = cacheLeer_(clave);
  // Recién llegaron notas y su paquete aún no está armado: se entrega el anterior y el tablero pide lo que falta
  // en su siguiente consulta. Así nadie espera los 15 segundos que toma armarlo. calentar.py pide el nuevo con fresco.
  if (!gz && !req.fresco) {
    const p = paqueteAnterior_(horas, hoja, ultimaFila);
    if (p) { gz = p.gz; res.ultima = p.ultima; res.idUlt = p.idUlt; }
  }
  if (!gz) {
    const filas = [];
    const TAM = 2500;
    let fin = ultimaFila;
    while (fin >= 2 && filas.length < CFG.MAX_FILAS) {
      const ini = Math.max(2, fin - TAM + 1);
      const maxTs = convertir(hoja.getRange(ini, 1, fin - ini + 1, ncol).getValues(), hoja.getRange(ini, pos.publicado + 1, fin - ini + 1, 1).getDisplayValues(), filas);
      if (maxTs && maxTs < corte - 3 * 3600e3) break;
      fin = ini - 1;
    }
    filas.sort(function (a, b) { return a[0] - b[0]; });
    gz = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(filas), 'application/json')).getBytes());
    cacheGuardar_(clave, gz, 1500);
    try { CacheService.getScriptCache().put('D5P_' + horas, JSON.stringify({ clave: clave, ultima: ultimaFila, idUlt: res.idUlt, t: Date.now() }), 1500); } catch (e) { /* sin puntero: se arma cuando lo pidan */ }
  }
  if (req.gz === 1 || req.gz === true) { res.gz = gz; return res; }
  res.filas = JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(gz), 'application/x-gzip')).getDataAsString('UTF-8'));
  return res;
}

/* ----------------------------------------------------------- auditoría */

function registrar_(evento, usuario, rol, detalle) {
  try {
    const ss = SpreadsheetApp.openById(CFG.SHEET_ID);
    let h = ss.getSheetByName(CFG.LOG);
    if (!h) {
      h = ss.insertSheet(CFG.LOG);
      h.appendRow(['fecha', 'evento', 'usuario', 'rol', 'detalle']);
      h.hideSheet();
    }
    h.appendRow(fila_([new Date(), evento, usuario, rol, String(detalle || '').slice(0, 300)]));
  } catch (e) { /* el registro nunca debe romper el servicio */ }
}

/* ------------------------------------------------------ habeas data · Ley 1581 de 2012 */

/** Oculta parte de un correo para que los registros no guarden datos personales completos. */
function tapar_(correo) {
  const c = String(correo || ''), i = c.indexOf('@');
  if (i < 1) return c ? '***' : '';
  return c.slice(0, Math.min(2, i)) + '***' + c.slice(i);
}

function hojaAutorizaciones_() {
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID);
  let h = ss.getSheetByName(CFG.AUTORIZACIONES);
  if (!h) {
    h = ss.insertSheet(CFG.AUTORIZACIONES);
    h.appendRow(['id', 'fecha', 'correo', 'usuario', 'politica', 'origen', 'revocada']);
    h.hideSheet();
  }
  return h;
}

/** Deja prueba de la autorización: quién, cuándo y bajo qué versión de la política. */
function guardarAutorizacion_(correo, usuario, origen) {
  const id = aleatorio_(16, 'abcdefghijklmnopqrstuvwxyz0123456789');
  hojaAutorizaciones_().appendRow(fila_([id, new Date(), String(correo).toLowerCase(), usuario, CFG.POLITICA, origen, '']));
  return id;
}

/** Mapa correo → última autorización. Una revocación pesa más que una autorización anterior. */
function autorizaciones_() {
  const o = {};
  const h = hojaAutorizaciones_(), n = h.getLastRow();
  if (n < 2) return o;
  h.getRange(2, 1, n - 1, 7).getValues().forEach(function (r) {
    const c = String(r[2]).toLowerCase();
    if (!c) return;
    o[c] = { id: String(r[0]), fecha: r[1] instanceof Date ? r[1].getTime() : 0, revocada: !!r[6] };
  });
  return o;
}

/** ¿Se puede escribir a este correo? Se consulta justo antes de cada envío. */
function puedeEscribir_(correo, dueno, mapa) {
  const c = String(correo || '').toLowerCase();
  if (!c) return false;
  const a = (mapa || autorizaciones_())[c];
  if (a && a.revocada) return false;            // pidió la baja: nunca más, ni siquiera desde la cuenta del autor
  if (dueno === 'admin') return true;           // alertas del propio autor del radar
  return !!(a && !a.revocada);
}

function tokenBaja_(correo, mapa) {
  mapa = mapa || autorizaciones_();
  const c = String(correo || '').toLowerCase(), a = mapa[c];
  const id = a ? a.id : guardarAutorizacion_(c, 'admin', 'aviso_admin');
  if (!a) mapa[c] = { id: id, fecha: Date.now(), revocada: false };
  return id + '.' + firmar_('baja:' + id).slice(0, 32);
}

/** Revoca la autorización desde el enlace del correo y apaga todas las alertas de ese correo. */
function baja_(req) {
  const m = /^([a-z0-9]{16})\.([A-Za-z0-9_-]{32})$/.exec(String(req.t || ''));
  if (!m || !igual_(m[2], firmar_('baja:' + m[1]).slice(0, 32))) throw fallo_('datos', 'El enlace no es válido o está incompleto.');
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  let correo = '';
  try {
    const h = hojaAutorizaciones_(), n = h.getLastRow();
    if (n < 2) throw fallo_('datos', 'El enlace no es válido.');
    const v = h.getRange(2, 1, n - 1, 3).getValues();
    for (let i = 0; i < v.length; i++) if (String(v[i][0]) === m[1]) { correo = String(v[i][2]).toLowerCase(); break; }
    if (!correo) throw fallo_('datos', 'El enlace no es válido.');
    h.appendRow(fila_([aleatorio_(16, 'abcdefghijklmnopqrstuvwxyz0123456789'), new Date(), correo, '', CFG.POLITICA, 'baja', new Date()]));
    const ha = hojaAlertas_(), na = ha.getLastRow();
    if (na >= 2) {
      const r = ha.getRange(2, 5, na - 1, 5), va = r.getValues();
      let cambio = false;
      va.forEach(function (f) { if (String(f[0]).toLowerCase() === correo && f[4] !== false) { f[4] = false; cambio = true; } });
      if (cambio) r.setValues(va);
    }
  } finally { lock.releaseLock(); }
  registrar_('baja', '', '', tapar_(correo));
  return { ok: true, correo: tapar_(correo) };
}

/**
 * Plazo de conservación: los datos de cuentas de prueba se borran a los RETENER_DIAS días.
 * Queda solo la prueba de la autorización, que la ley pide conservar.
 */
function purgarDatos_() {
  const hoy = Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd');
  if (props_().getProperty('PURGA_DIA') === hoy) return;
  props_().setProperty('PURGA_DIA', hoy);
  // El registro de accesos crece con cada visita: se dejan las 30.000 filas más recientes.
  try {
    const hl = SpreadsheetApp.openById(CFG.SHEET_ID).getSheetByName(CFG.LOG), nl = hl ? hl.getLastRow() : 0;
    if (nl > 40000) hl.deleteRows(2, nl - 30001);
  } catch (e) { /* no romper */ }
  const limite = Date.now() - CFG.RETENER_DIAS * 24 * 3600e3;
  const borrarFilas = function (h, colFecha, extra) {
    const n = h.getLastRow();
    if (n < 2) return;
    const v = h.getRange(2, 1, n - 1, h.getLastColumn()).getValues();
    for (let i = v.length - 1; i >= 0; i--) {
      const f = v[i][colFecha], t = f instanceof Date ? f.getTime() : Number(f) || 0;
      if (t && t < limite && (!extra || extra(v[i]))) h.deleteRow(i + 2);
    }
  };
  try { borrarFilas(hojaInvitados_(), 0); } catch (e) { /* no romper */ }
  try { borrarFilas(hojaAlertas_(), 1, function (f) { return String(f[2]) !== 'admin'; }); } catch (e) { /* no romper */ }
}

/* ------------------------------------------------------ histórico y pronóstico (GDELT) */

/**
 * Entrega al tablero las series diarias, el índice de tensión y el pronóstico.
 * Lo escribe historico.py una vez al día; aquí solo se lee y se guarda en caché 30 minutos.
 */
function prediccion_() {
  const cache = CacheService.getScriptCache();
  const partes = cache.get('PRED3_N');  // la clave cambia de nombre si cambia el formato
  if (partes) {
    let txt = '';
    for (let i = 0; i < Number(partes); i++) { const c = cache.get('PRED3_' + i); if (c === null) { txt = ''; break; } txt += c; }
    if (txt) return JSON.parse(txt);
  }
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID);
  const leer = function (nombre) {
    const h = ss.getSheetByName(nombre);
    if (!h || h.getLastRow() < 2) return [];
    return h.getRange(2, 1, h.getLastRow() - 1, h.getLastColumn()).getDisplayValues();
  };
  const num = function (x) { const v = Number(String(x).replace(',', '.')); return isFinite(v) ? v : 0; };
  const limpio = function (x) { return String(x || '').replace(/^'/, '').replace(/[<>]/g, '').slice(0, 60); };
  const hist = leer('HISTORICO'), pron = leer('PRONOSTICO'), ind = leer('INDICADORES');
  if (!hist.length) return { ok: true, listo: false };
  const fechas = Array.from(new Set(hist.map(function (f) { return f[0]; }))).sort();
  const pos = {}; fechas.forEach(function (f, i) { pos[f] = i; });
  const series = { tema: {}, grupo: {}, depto: {} }, munis = {};
  const cero = function () { return fechas.map(function () { return 0; }); };
  const desde30 = fechas[Math.max(0, fechas.length - 30)];
  hist.forEach(function (f) {
    const clave = limpio(f[2]);
    if (f[1] === 'muni') {
      // Municipios: solo el total de los últimos 30 días, para no inflar la respuesta.
      if (f[0] < desde30) return;
      const m = munis[clave] || (munis[clave] = [0, 0, 0, 0]);
      m[0] += num(f[3]); m[1] += num(f[5]); m[2] += num(f[6]); m[3] += num(f[7]);
      return;
    }
    const tipo = series[f[1]] ? f[1] : 'tema';
    const s = series[tipo][clave] || (series[tipo][clave] = { v: cero(), t: cero(), g: cero(), p: cero(), n: cero() });
    const i = pos[f[0]];
    s.v[i] = num(f[3]); s.t[i] = num(f[4]); s.g[i] = num(f[5]); s.p[i] = num(f[6]); s.n[i] = num(f[7]);
  });
  const topMunis = {};
  Object.keys(munis).sort(function (a, b) { return munis[b][0] - munis[a][0]; }).slice(0, 400).forEach(function (k) { topMunis[k] = munis[k]; });
  const p = {};
  pron.forEach(function (f) {
    const k = f[0] + '|' + limpio(f[1]);
    const o = p[k] || (p[k] = { modelo: limpio(f[7]), error: num(f[8]), rango: num(f[9]), generado: limpio(f[10]), ayer: null, futuro: [] });
    const fila = [f[2], num(f[4]), num(f[5]), num(f[6])];
    if (f[3] !== '') { o.ayer = fila.concat([num(f[3])]); } else o.futuro.push(fila);
  });
  const res = {
    ok: true, listo: true, fechas: fechas, series: series, munis: topMunis, pron: p,
    // base: «proporciones» mientras el volumen no sea comparable entre días; «con volumen» después.
    tension: ind.map(function (f) { return [f[0], num(f[1]), num(f[2]), num(f[3]), num(f[4]), limpio(f[5]), limpio(f[8] || 'con volumen')]; }),
    picos: ind.length ? limpio(ind[ind.length - 1][7]).slice(0, 300) : ''
  };
  const txt = JSON.stringify(res), trozos = [];
  for (let i = 0; i < txt.length; i += 90000) trozos.push(txt.slice(i, i + 90000));
  // Solo se guarda en caché cuando la carga terminó completa; si el ETL está escribiendo, se vuelve a leer.
  if (trozos.length <= 10 && pron.length && ind.length) {
    const o = { PRED3_N: String(trozos.length) };
    trozos.forEach(function (t, i) { o['PRED3_' + i] = t; });
    try { cache.putAll(o, 1800); } catch (e) { /* sin caché */ }
  }
  return res;
}

/* ------------------------------------------------- titulares guardados por día */
// El histórico guarda por día y foco la historia más replicada, la más grave y la más positiva.
function titulares_(req) {
  const dias = Math.max(1, Math.min(120, Number(req.dias) || 7));
  const cache = CacheService.getScriptCache(), clave = 'TIT_' + dias;
  const n = cache.get(clave + '_N');
  if (n) {
    let txt = '';
    for (let i = 0; i < Number(n); i++) { const c = cache.get(clave + '_' + i); if (c === null) { txt = ''; break; } txt += c; }
    if (txt) return JSON.parse(txt);
  }
  const h = SpreadsheetApp.openById(CFG.SHEET_ID).getSheetByName('TITULARES');
  if (!h || h.getLastRow() < 2) return { ok: true, filas: [] };
  const desde = Utilities.formatDate(new Date(Date.now() - dias * 864e5), 'America/Bogota', 'yyyy-MM-dd');
  const num = function (x) { const v = Number(String(x).replace(',', '.')); return isFinite(v) ? v : 0; };
  const limpio = function (x, n) { return String(x || '').replace(/^'/, '').replace(/[<>]/g, '').slice(0, n); };
  const reciente = Utilities.formatDate(new Date(Date.now() - 2 * 864e5), 'America/Bogota', 'yyyy-MM-dd');
  const todas = h.getRange(2, 1, h.getLastRow() - 1, 10).getDisplayValues()
    .filter(function (f) { return f[0] >= desde; })
    .map(function (f) { return [f[0], limpio(f[1], 60), limpio(f[2], 12), limpio(f[3], 300), limpio(f[4], 80), /^https?:\/\//i.test(f[5]) ? f[5].slice(0, 2000) : '', num(f[6]), num(f[7]), num(f[8]), limpio(f[9], 40)]; });
  // Los dos últimos días van completos. Del resto, por tema y tipo, solo las historias más fuertes,
  // para que un periodo de tres meses no pese megas.
  const grupos = {}, filas = [];
  todas.forEach(function (f) { if (f[0] >= reciente) filas.push(f); else (grupos[f[1] + '|' + f[2]] = grupos[f[1] + '|' + f[2]] || []).push(f); });
  Object.keys(grupos).forEach(function (k) {
    const g = grupos[k], grave = /\|grave$/.test(k), pos = /\|positiva$/.test(k);
    g.sort(function (a, b) { return grave ? (b[7] - a[7] || b[6] - a[6]) : pos ? (b[6] - a[6] || b[8] - a[8]) : b[6] - a[6]; });
    Array.prototype.push.apply(filas, g.slice(0, 12));
  });
  const res = { ok: true, filas: filas };
  const txt = JSON.stringify(res), trozos = [];
  for (let i = 0; i < txt.length; i += 90000) trozos.push(txt.slice(i, i + 90000));
  if (trozos.length <= 20) {
    const o = {}; o[clave + '_N'] = String(trozos.length);
    trozos.forEach(function (t, i) { o[clave + '_' + i] = t; });
    try { cache.putAll(o, 1800); } catch (e) { /* sin caché */ }
  }
  return res;
}

/* ------------------------------------------------------ acceso libre */

/**
 * El radar es gratuito: cualquiera entra sin cuenta ni datos personales. La sesión pública es de solo lectura,
 * vence a las 12 horas y no puede crear alertas, guardar preferencias ni ver la administración.
 */
/**
 * Activador cada 15 minutos. La caché ya la deja lista la vía rápida cada vez que escribe; aquí solo se arma si esa
 * vía lleva 15 minutos sin dar señal. El archivo y el conteo por día van cada media hora.
 * Google da unos 90 minutos diarios a todos los activadores de una cuenta gratuita: por eso esta función es corta.
 */
function calentarCache() {
  const t = Date.now(), e = estadoEtl_(null, true), cache = CacheService.getScriptCache();
  if (!e.v || t - e.v > 15 * 60e3) {
    [48, 96].forEach(function (h) { datos_({ r: 'publico' }, { horas: h, gz: 1, fresco: 1 }); });
    console.log('Caché armada de respaldo en ' + (Date.now() - t) + ' ms');
  }
  if (cache.get('ARCHIVO_TURNO')) return;
  cache.put('ARCHIVO_TURNO', '1', 25 * 60);
  try { archivar35(); } catch (err) { console.log('Archivo: ' + err.message); }
}
function arranque_(req) { const r = publico_(); if (req.ui !== 1) return r; r.html = HtmlService.createHtmlOutputFromFile('Tablero').getContent(); registrar_('ui', r.n, r.r, ''); if (req.pre === 1) { try { r.pre = datos_({ r: r.r }, { horas: 48, gz: 1 }); } catch (e) { /* el tablero los pide por su cuenta */ } } return r; } function publico_() {
  limitar_('publico', 400, 60);
  if (String(props_().getProperty('ACCESO_LIBRE') || 'si').toLowerCase() === 'no') throw fallo_('cerrado', 'El acceso libre está desactivado.');
  const datos = { r: 'publico', n: 'Visitante', id: 'pub', exp: Date.now() + 12 * 3600 * 1000, x: 1, u: '' };
  return { ok: true, t: crearToken_(datos), r: datos.r, n: datos.n, exp: datos.exp, x: datos.x, u: '', pref: null };
}

/* Hechos por día, tipo y lugar (hoja CONTEO, que escribe hechos.py desde la base completa): [dia, tipo, iso, municipio, hechos, valor]. */
function conteo_() {
  const h = SpreadsheetApp.openById(CFG.SHEET_ID).getSheetByName('CONTEO');
  if (!h || h.getLastRow() < 2) return [];
  return h.getRange(2, 1, h.getLastRow() - 1, 6).getValues().map(function (f) {
    const dia = f[0] instanceof Date ? Utilities.formatDate(f[0], 'America/Bogota', 'yyyy-MM-dd') : String(f[0] || '').slice(0, 10);
    return [dia, String(f[1] || '').replace(/[^a-z_]/g, '').slice(0, 30), String(f[2] || '').slice(0, 8), String(f[3] || '').replace(/^'/, '').replace(/[<>]/g, '').slice(0, 60), Number(f[4]) || 0, Number(f[5]) || 0];
  }).filter(function (f) { return /^\d{4}-\d{2}-\d{2}$/.test(f[0]) && f[1]; });
}

/* ------------------------------------------------------ hechos (etapa 2, en prueba) */

/**
 * Hechos de Seguridad y Ambiente que arma hechos.py en la hoja HECHOS. Cada hecho trae su cifra, su lugar,
 * sus noticias y su historial. Se guarda en caché 10 minutos.
 */
// Cifras oficiales (Policía Nacional vía datos.gov.co) por delito, mes y departamento, en filas compactas:
// [delito, mes, iso, valor, parcial]. meta trae el nombre, el conjunto, el corte y el tipo de hecho con que se compara.
function oficial_() {
  const h = SpreadsheetApp.openById(CFG.SHEET_ID).getSheetByName('OFICIAL');
  if (!h || h.getLastRow() < 2) return { filas: [], meta: {} };
  const v = h.getRange(1, 1, h.getLastRow(), h.getLastColumn()).getValues();
  const pos = {}; v[0].forEach(function (c, i) { pos[c] = i; });
  const tipos = { homicidio: 'homicidio', masacre: 'masacre', secuestro: 'secuestro', extorsion: 'extorsion', terrorismo: 'atentado', hurto: 'hurto' };
  const meta = {}, filas = [];
  v.slice(1).forEach(function (f) {
    const d = String(f[pos.delito] || '');
    if (!tipos[d]) return;
    const mes = String(f[pos.mes] || '').slice(0, 7), iso = String(f[pos.iso] || '').slice(0, 8);
    if (!/^\d{4}-\d{2}$/.test(mes) || !/^CO(-[A-Z]{2,3})?$/.test(iso)) return;
    if (!meta[d]) meta[d] = { nombre: String(f[pos.nombre] || '').slice(0, 60), conjunto: String(f[pos.conjunto] || '').replace(/[^a-z0-9-]/g, '').slice(0, 12),
      corte: String(f[pos.corte] || '').slice(0, 10), extraido: String(f[pos.extraido] || '').slice(0, 16), tipo: tipos[d] };
    filas.push([d, mes, iso, Number(f[pos.valor]) || 0, f[pos.parcial] === 'sí' ? 1 : 0]);
  });
  return { filas: filas, meta: meta };
}

function hechos_() {
  const cache = CacheService.getScriptCache(), n = cache.get('HECH2_N');
  if (n) {
    let txt = '';
    for (let i = 0; i < Number(n); i++) { const c = cache.get('HECH2_' + i); if (c === null) { txt = ''; break; } txt += c; }
    if (txt) return JSON.parse(txt);
  }
  const h = SpreadsheetApp.openById(CFG.SHEET_ID).getSheetByName('HECHOS');
  if (!h || h.getLastRow() < 2) return { ok: true, listo: false, hechos: [] };
  const v = h.getRange(1, 1, h.getLastRow(), h.getLastColumn()).getValues();
  const cab = v[0], pos = {};
  cab.forEach(function (c, i) { pos[c] = i; });
  const limpio = function (x, m) { return String(x == null ? '' : x).replace(/^'/, '').replace(/[<>]/g, '').slice(0, m || 200); };
  const json = function (x) { try { return JSON.parse(String(x || '[]')); } catch (e) { return []; } };
  const hechos = v.slice(1).filter(function (f) { return f[pos.id]; }).slice(0, 1500).map(function (f) {
    return {
      id: limpio(f[pos.id], 20), tipo: limpio(f[pos.tipo], 40), nombre: limpio(f[pos.nombre], 60), foco: limpio(f[pos.foco], 60),
      efecto: limpio(f[pos.efecto], 20), nivel: Number(f[pos.nivel_efecto]) || 0, estado: limpio(f[pos.estado], 20),
      desc: limpio(f[pos.descripcion], 200), valor: f[pos.valor] === '' ? null : Number(f[pos.valor]), clase: limpio(f[pos.clase], 10),
      unidad: limpio(f[pos.unidad], 20), frag: limpio(f[pos.fragmento], 120), dep: limpio(f[pos.departamento], 60), iso: limpio(f[pos.iso], 8),
      mun: limpio(f[pos.municipio], 60), fecha: limpio(f[pos.fecha_suceso], 10), primera: limpio(f[pos.primera_publicacion], 16),
      ultima: limpio(f[pos.ultima_publicacion], 16), medios: Number(f[pos.n_medios]) || 0, notas: Number(f[pos.n_noticias]) || 0,
      corr: limpio(f[pos.corroboracion], 30), calidad: limpio(f[pos.calidad], 12), union: limpio(f[pos.union], 10),
      ev: json(f[pos.noticias]).slice(0, 12).map(function (e) { return [limpio(e[0], 80), /^https?:\/\//i.test(String(e[1])) ? String(e[1]).slice(0, 2000) : '', limpio(e[2], 16), limpio(e[3], 200), e[4] == null ? null : Number(e[4])]; }),
      hist: json(f[pos.historial]).slice(0, 10).map(function (x) { return { fecha: limpio(x.fecha, 16), antes: x.antes, despues: x.despues, medio: limpio(x.medio, 80), motivo: limpio(x.motivo, 60) }; })
    };
  });
  // Medida de calidad del motor contra el banco de titulares de prueba (fila 8 de ESTADO, escrita por banco.py).
  let calidad = '';
  try { const e = SpreadsheetApp.openById(CFG.SHEET_ID).getSheetByName('ESTADO'); if (e && e.getLastRow() >= 8) calidad = String(e.getRange(8, 3).getValue() || '').replace(/[<>]/g, '').slice(0, 160); } catch (err) { calidad = ''; }
  const res = { ok: true, listo: true, hechos: hechos, oficial: oficial_(), conteo: conteo_(), calidad: calidad, generado: Date.now() };
  const txt = JSON.stringify(res), trozos = [];
  for (let i = 0; i < txt.length; i += 90000) trozos.push(txt.slice(i, i + 90000));
  if (trozos.length <= 20) {
    const o = { HECH2_N: String(trozos.length) };
    trozos.forEach(function (t, i) { o['HECH2_' + i] = t; });
    try { cache.putAll(o, 600); } catch (e) { /* sin caché */ }
  }
  return res;
}
