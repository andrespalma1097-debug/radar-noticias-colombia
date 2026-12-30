/**
 * Radar Noticias · envío de alertas por correo.
 * Ejecuta instalarAlertas() una vez desde el editor y acepta los permisos.
 * Desde ahí revisa las alertas cada 30 minutos y envía un correo cuando hay noticias nuevas.
 */

function instalarAlertas() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'revisarAlertas') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('revisarAlertas').timeBased().everyMinutes(30).create();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (/^disparar(ETL|Rapido)$/.test(t.getHandlerFunction())) ScriptApp.deleteTrigger(t);
  });
  if (props_().getProperty('GITHUB_TOKEN')) {
    ScriptApp.newTrigger('dispararETL').timeBased().everyMinutes(30).create();
    ScriptApp.newTrigger('dispararRapido').timeBased().everyMinutes(5).create();
  }
  props_().setProperty('ALERTAS_CORREO', 'si');
  revisarAlertas();
  Logger.log('Alertas por correo activas. Cupo de correos que quedan hoy: ' + MailApp.getRemainingDailyQuota());
}

const RADAR_URL = 'https://andrespalma1097-debug.github.io/radar/';
const POLITICA_URL = RADAR_URL + 'privacidad.html';
const BAJA_URL = RADAR_URL + 'baja.html?t=';

function noticiasRecientes_() {
  const ss = SpreadsheetApp.openById(CFG.SHEET_ID);
  const hoja = ss.getSheetByName(CFG.HOJA);
  const n = hoja.getLastRow();
  if (n < 2) return [];
  const cab = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0], pos = {};
  cab.forEach(function (c, i) { pos[c] = i; });
  const ini = Math.max(2, n - 3000 + 1), filas = n - ini + 1;
  const datos = hoja.getRange(ini, 1, filas, cab.length).getValues();
  const vista = hoja.getRange(ini, pos.publicado + 1, filas, 1).getDisplayValues();
  const mesPrimero = /^en_US/.test(String(ss.getSpreadsheetLocale()));
  return datos.map(function (f, i) {
    return { ts: fechaTexto_(vista[i][0], mesPrimero) || fechaBogota_(f[pos.publicado], 'UTC'), t: String(f[pos.titulo] || ''), url: String(f[pos.enlace] || ''), fuente: String(f[pos.fuente] || ''), crit: Number(f[pos.criticidad]) || 1, cat: String(f[pos.categoria] || '') };
  });
}

function escH_(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function urlSegura_(u) { return /^https?:\/\//i.test(String(u || '')) ? escH_(u) : ''; }

function normA_(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

function coincidencias_(a, noticias, desde) {
  const palabras = normA_(a.termino).split(' ').filter(function (w) { return w.length > 1; });
  const visto = {};
  return noticias.filter(function (x) {
    if (x.ts <= desde) return false;
    const nt = normA_(x.t);
    if (!palabras.every(function (w) { return nt.indexOf(w) >= 0; })) return false;
    const k = nt.slice(0, 40); if (visto[k]) return false; visto[k] = 1; return true;
  }).sort(function (p, q) { return q.crit - p.crit || q.ts - p.ts; });
}

const LOGO_CORREO = 'https://andrespalma1097-debug.github.io/radar/img/logo-correo.png';
const NIVEL_TXT = ['', 'Informativa', 'Baja', 'Media', 'Alta', 'Crítica'];
const NIVEL_COL = ['#94A3B8', '#94A3B8', '#0EA5E9', '#CA8A04', '#EA580C', '#DC2626'];
const NIVEL_FONDO = ['#F1F5F9', '#F1F5F9', '#E0F2FE', '#FEF9C3', '#FFEDD5', '#FEE2E2'];

function fechaLarga_(ts) {
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const f = Utilities.formatDate(new Date(ts), 'America/Bogota', 'u|d|M|yyyy|HH:mm').split('|');
  const d = dias[Number(f[0]) % 7];
  return d.charAt(0).toUpperCase() + d.slice(1) + ' ' + f[1] + ' de ' + meses[Number(f[2]) - 1] + ' de ' + f[3] + ' · ' + f[4];
}

function filasCorreo_(hits) {
  return hits.slice(0, 10).map(function (x) {
    const hora = Utilities.formatDate(new Date(x.ts), 'America/Bogota', 'dd/MM · HH:mm');
    const u = urlSegura_(x.url), c = Math.max(1, Math.min(5, x.crit));
    const tit = u ? '<a href="' + u + '" style="color:#0F172A;text-decoration:none">' + escH_(x.t) + '</a>' : escH_(x.t);
    return '<tr><td style="padding:14px 0;border-bottom:1px solid #E5E9F0">' +
      '<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:' + NIVEL_FONDO[c] + ';color:' + NIVEL_COL[c] + ';font:700 11px Arial,sans-serif">Nivel ' + c + ' · ' + NIVEL_TXT[c] + '</span>' +
      '<div style="font:600 15px/1.45 Arial,sans-serif;color:#0F172A;margin-top:6px">' + tit + '</div>' +
      '<div style="font:12px/1.5 Arial,sans-serif;color:#64748B;margin-top:4px">' + escH_(x.cat) + ' &nbsp;·&nbsp; ' + escH_(x.fuente) + ' &nbsp;·&nbsp; ' + hora + (u ? ' &nbsp;·&nbsp; <a href="' + u + '" style="color:#0E7490;text-decoration:none;font-weight:600">Leer noticia</a>' : '') + '</div></td></tr>';
  }).join('');
}

/** Correo con el mismo estilo del boletín: banda de color, encabezado con logo, resumen y lista por nivel. */
function plantillaCorreo_(o) {
  const ahora = Date.now();
  const max = o.hits.length ? Math.max.apply(null, o.hits.map(function (x) { return x.crit; })) : 0;
  const graves = o.hits.filter(function (x) { return x.crit >= 4; }).length;
  const dato = function (n, v) { return '<td style="padding:12px 16px;background:#F8FAFC;border:1px solid #E5E9F0;border-radius:10px;width:31%;vertical-align:top"><div style="font:700 10px Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#64748B">' + n + '</div><div style="font:700 20px Arial,sans-serif;color:#0F172A;margin-top:4px">' + v + '</div></td>'; };
  return '<div style="background:#EEF2F7;padding:28px 12px;font-family:Arial,sans-serif">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="width:100%;max-width:640px;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E2E8F0">' +
    '<tr><td style="height:6px;background:#22D3EE;background-image:linear-gradient(90deg,#22D3EE,#8B5CF6);font-size:0;line-height:0">&nbsp;</td></tr>' +
    '<tr><td style="padding:22px 32px 18px;border-bottom:1px solid #E5E9F0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
    '<td style="vertical-align:middle"><img src="' + LOGO_CORREO + '" width="170" height="32" alt="Radar Noticias" style="display:block;border:0"></td>' +
    '<td style="vertical-align:middle;text-align:right;font:12px/1.5 Arial,sans-serif;color:#64748B"><b style="color:#0F172A">' + fechaLarga_(ahora) + '</b><br>' + o.tipo + '</td></tr></table></td></tr>' +
    '<tr><td style="padding:26px 32px 8px">' +
    '<div style="font:700 11px Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#0E7490">' + o.ceja + '</div>' +
    '<div style="font:700 24px/1.3 Georgia,serif;color:#0F172A;margin:8px 0 10px">' + o.titulo + '</div>' +
    '<div style="font:14px/1.6 Arial,sans-serif;color:#334155">' + o.texto + '</div></td></tr>' +
    '<tr><td style="padding:16px 32px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
    dato('Noticias', o.hits.length) + '<td style="width:10px"></td>' + dato('Impacto alto o crítico', graves) + '<td style="width:10px"></td>' + dato('Nivel más alto', max ? max + ' · ' + NIVEL_TXT[max] : '—') + '</tr></table></td></tr>' +
    (o.hits.length ? '<tr><td style="padding:12px 32px 0"><div style="font:700 11px Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#64748B;border-bottom:2px solid #0F172A;padding-bottom:8px">' + o.lista + '</div>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + filasCorreo_(o.hits) + '</table>' +
      (o.hits.length > 10 ? '<div style="font:13px Arial,sans-serif;color:#64748B;padding-top:12px">Y ' + (o.hits.length - 10) + ' más en el tablero.</div>' : '') + '</td></tr>' : '') +
    '<tr><td style="padding:24px 32px 28px"><a href="' + RADAR_URL + '" style="display:inline-block;background:#0F172A;color:#FFFFFF;padding:12px 22px;border-radius:8px;text-decoration:none;font:700 14px Arial,sans-serif">Abrir el radar</a></td></tr>' +
    '<tr><td style="padding:16px 32px 22px;background:#F8FAFC;border-top:1px solid #E5E9F0;font:11.5px/1.6 Arial,sans-serif;color:#64748B">' +
    '<b style="color:#334155">Radar Noticias</b> · Inteligencia de noticias · Colombia<br>' + o.pie +
    '<br>El nivel de 1 a 5 se asigna con reglas explícitas sobre el titular y es orientativo.' +
    '<br><a href="' + BAJA_URL + encodeURIComponent(o.baja || '') + '" style="color:#475569">No quiero recibir más correos</a> · <a href="' + POLITICA_URL + '" style="color:#475569">Política de datos</a></td></tr>' +
    '</table></div>';
}

function enviarCorreoAlerta_(a, hits, o) {
  // Autorización vigente: se revisa justo antes de enviar, no solo al crear la alerta.
  const mapa = o.mapa || autorizaciones_();
  if (!puedeEscribir_(a.correo, a.dueno, mapa)) { registrar_('correo_omitido', a.nombre, '', 'sin autorizacion ' + tapar_(a.correo)); return false; }
  o.hits = hits;
  o.baja = tokenBaja_(a.correo, mapa);
  o.pie = o.pie || 'Recibes este correo porque creaste la alerta «' + escH_(a.termino) + '». Revisamos cada 30 minutos y solo escribimos cuando hay noticias nuevas. Puedes borrarla desde la campana del tablero o darte de baja con el enlace de abajo.';
  MailApp.sendEmail({ to: a.correo, subject: o.asunto, htmlBody: plantillaCorreo_(o), name: 'Radar Noticias' });
  return true;
}

/** Correo de bienvenida al crear una alerta, con lo publicado en las últimas 48 horas como contexto. */
function confirmarAlerta_(a) {
  if (!a.correo || props_().getProperty('ALERTAS_CORREO') !== 'si' || MailApp.getRemainingDailyQuota() < 1) return;
  const hits = coincidencias_(a, noticiasRecientes_(), Date.now() - 48 * 3600e3);
  const t = escH_(a.termino);
  const enviado = enviarCorreoAlerta_(a, hits, {
    tipo: 'Alerta activada',
    ceja: 'Alerta activada',
    titulo: 'Seguimiento a «' + t + '»',
    texto: 'Tu alerta quedó activa. <b>Este primer correo es solo de contexto:</b> reúne lo publicado en las últimas 48 horas con las palabras «' + t + '». ' +
      'Desde ahora solo te escribiremos cuando aparezcan noticias <b>nuevas</b>, publicadas después de este momento.' +
      (hits.length ? '' : '<br><br>En las últimas 48 horas no hubo noticias con esas palabras.'),
    lista: 'Contexto · últimas 48 horas, de la más grave a la menos grave',
    asunto: 'Radar Noticias · Alerta activada: «' + a.termino + '»'
  });
  if (enviado) registrar_('alerta_correo', a.nombre, a.dueno === 'admin' ? 'admin' : 'demo', 'confirmacion ' + a.termino + ' ' + hits.length);
}

/** Pone la alerta en cola y programa el envío del correo en uno o dos segundos. */
function encolarConfirmacion_(id) {
  const p = props_();
  let cola = [];
  try { cola = JSON.parse(p.getProperty('CONF_PEND') || '[]'); } catch (e) { cola = []; }
  if (cola.indexOf(id) < 0) cola.push(id);
  p.setProperty('CONF_PEND', JSON.stringify(cola.slice(-30)));
  const ya = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'confirmarPendientes'; });
  if (!ya) ScriptApp.newTrigger('confirmarPendientes').timeBased().after(1000).create();
}

function confirmarPendientes() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'confirmarPendientes') ScriptApp.deleteTrigger(t); });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let cola = [];
  try {
    try { cola = JSON.parse(props_().getProperty('CONF_PEND') || '[]'); } catch (e) { cola = []; }
    props_().deleteProperty('CONF_PEND');
  } finally { lock.releaseLock(); }
  if (!cola.length) return;
  const todas = alertasDe_('');
  cola.forEach(function (id) {
    const a = todas.filter(function (x) { return x.id === id; })[0];
    if (a) try { confirmarAlerta_(a); } catch (e) { registrar_('alerta_error', a.nombre, '', String(e).slice(0, 120)); }
  });
}

/** Borra la clave temporal en texto de las cuentas de prueba que ya vencieron. */
function limpiarClavesVencidas_(vivas) {
  try {
    const h = hojaInvitados_(), n = h.getLastRow();
    if (n < 2) return;
    const r = h.getRange(2, 2, n - 1, 2), v = r.getValues();
    let cambio = false;
    v.forEach(function (f) { if (f[1] && !vivas[String(f[0])]) { f[1] = ''; cambio = true; } });
    if (cambio) r.setValues(v);
  } catch (e) { /* no romper */ }
}

function revisarAlertas() {
  const cs = cuentas_(), ahora = Date.now(), vivas = {};
  Object.keys(cs).forEach(function (id) {
    const c = cs[id];
    if (!c.rev && Number(c.vence) > ahora) { vivas[id] = 1; if (c.u) vivas[c.u] = 1; }
  });
  limpiarClavesVencidas_(vivas);
  purgarDatos_();
  asegurarResumen_();
  try { respaldo_(); } catch (e) { registrar_('respaldo_error', 'sistema', 'sistema', String(e).slice(0, 150)); }
  try { vigilar_(); } catch (e) { registrar_('vigia_error', 'sistema', 'sistema', String(e).slice(0, 150)); }
  // Solo envia a cuentas vigentes: cuando vence una cuenta de prueba, sus correos se detienen.
  const alertas = alertasDe_('').filter(function (a) { return a.correo && (a.dueno === 'admin' || vivas[a.dueno]); });
  if (!alertas.length) return;
  const noticias = noticiasRecientes_();
  if (!noticias.length) return;
  const hojaA = hojaAlertas_(), mapa = autorizaciones_();
  alertas.forEach(function (a) {
    if (MailApp.getRemainingDailyQuota() < 1) return;
    const hits = coincidencias_(a, noticias, a.ultimo);
    if (!hits.length) return;
    const maxTs = Math.max.apply(null, hits.map(function (x) { return x.ts; }));
    const desde = a.ultimo ? Utilities.formatDate(new Date(a.ultimo), 'America/Bogota', 'dd/MM HH:mm') : '';
    const enviado = enviarCorreoAlerta_(a, hits, {
      mapa: mapa,
      tipo: 'Aviso de alerta',
      ceja: hits.length === 1 ? 'Noticia nueva' : 'Noticias nuevas',
      titulo: hits.length + (hits.length === 1 ? ' noticia nueva' : ' noticias nuevas') + ' sobre «' + escH_(a.termino) + '»',
      texto: 'Estas noticias se publicaron después del último aviso' + (desde ? ' (' + desde + ')' : '') + '. No incluye nada que ya te hayamos enviado.',
      lista: 'Nuevas · de la más grave a la menos grave',
      asunto: 'Radar Noticias · ' + hits.length + (hits.length === 1 ? ' nueva' : ' nuevas') + ' sobre «' + a.termino + '»'
    });
    if (!enviado) return;
    hojaA.getRange(a.fila, 8).setValue(maxTs);
    registrar_('alerta_correo', a.nombre, a.dueno === 'admin' ? 'admin' : 'demo', a.termino + ' ' + hits.length + ' ' + a.dueno);
  });
}

/* ------------------------------------------------------ recolectores en GitHub: arranque y vigilancia */

const REPO_API = 'https://api.github.com/repos/andrespalma1097-debug/radar-noticias-colombia/actions/workflows/';

/** Llama a la API de GitHub con el token guardado en GITHUB_TOKEN. Devuelve null si no hay token. */
function github_(metodo, ruta, cuerpo) {
  const token = props_().getProperty('GITHUB_TOKEN');
  if (!token) return null;
  const op = { method: metodo, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } };
  if (cuerpo) { op.contentType = 'application/json'; op.payload = JSON.stringify(cuerpo); }
  const r = UrlFetchApp.fetch(REPO_API + ruta, op);
  // GitHub dice en cada respuesta cuándo vence el token: se guarda para avisar antes de que pase.
  const hs = r.getAllHeaders();
  Object.keys(hs).forEach(function (k) { if (k.toLowerCase() === 'github-authentication-token-expiration') guardarVence_(String(hs[k]).slice(0, 40)); });
  return r;
}

/** Escribe la fecha solo cuando cambia: esto corre cientos de veces al día. */
function guardarVence_(v) { const p = props_(); if (p.getProperty('GITHUB_VENCE') !== v) p.setProperty('GITHUB_VENCE', v); }

/** Pide a GitHub que corra un flujo. Si GitHub lo apagó por inactividad (pasa a los 60 días), lo enciende y reintenta. */
function correrFlujo_(archivo, modo) {
  const pedir = function () { return github_('post', archivo + '/dispatches', { ref: 'main', inputs: { modo: modo } }); };
  let r = pedir();
  if (!r) return { ok: false, motivo: 'sin_token' };
  let codigo = r.getResponseCode();
  if (codigo >= 300 && codigo !== 401) {
    let estado = '';
    try { estado = JSON.parse(github_('get', archivo).getContentText()).state || ''; } catch (e) { estado = ''; }
    if (/^disabled/.test(estado)) {
      github_('put', archivo + '/enable');
      registrar_('etl_reactivado', 'GitHub', 'sistema', archivo + ' ' + estado);
      r = pedir();
      codigo = r.getResponseCode();
    }
  }
  const ok = codigo < 300;
  if (!ok) registrar_('etl_error', 'GitHub', 'sistema', archivo + ' ' + codigo);
  return { ok: ok, motivo: ok ? '' : codigo === 401 ? 'token_invalido' : 'http_' + codigo };
}

/** Vía rápida: cada 5 minutos trae lo que los medios acaban de publicar en sus canales directos. */
function dispararRapido() {
  correrFlujo_('rapido.yml', 'normal');  // si falla, correrFlujo_ lo deja en el registro
}

/** Vía completa: cada 30 minutos lee además Google Noticias y los videos, y ordena la hoja. */
function dispararETL() {
  const r = correrFlujo_('noticias.yml', 'normal');
  props_().setProperty('ETL_DISPARO', JSON.stringify({ t: Date.now(), ok: r.ok, m: r.motivo }));
}

/**
 * Vigilante. Cada 30 minutos revisa que los dos recolectores estén al día.
 * Si uno se detuvo, lo arranca solo. Si el problema sigue en la siguiente revisión, avisa al autor por correo
 * (como mucho un correo cada 12 horas por cada problema).
 */
function vigilar_() {
  const p = props_(), ahora = Date.now();
  const e = estadoEtl_(null, true);
  const hN = e.n ? (ahora - e.n) / 3600e3 : 999, hH = e.h ? (ahora - e.h) / 3600e3 : 999;
  const hora = Number(Utilities.formatDate(new Date(), 'America/Bogota', 'H'));
  const hoy = Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd');
  const sinToken = !p.getProperty('GITHUB_TOKEN');
  const problemas = [];
  if (hN > 2) {
    const r = correrFlujo_('noticias.yml', 'normal');
    problemas.push({ k: 'noticias', txt: 'El recolector de noticias no ha corrido en ' + (hN >= 999 ? 'mucho tiempo' : Math.round(hN) + ' horas') + '.', r: r });
  }
  const hR5 = e.v ? (ahora - e.v) / 3600e3 : 0;  // sin latido todavía: la vía rápida no se ha estrenado
  if (hR5 > 1) problemas.push({ k: 'rapido', txt: 'La vía rápida de noticias no ha corrido en ' + Math.round(hR5) + ' horas.', r: correrFlujo_('rapido.yml', 'normal') });
  if (hH > 28 && hora >= 7) {
    let r = null;
    if (p.getProperty('HIST_DISPARO') !== hoy) { p.setProperty('HIST_DISPARO', hoy); r = correrFlujo_('historico.yml', 'diario'); }
    if (hH > 32) problemas.push({ k: 'historico', txt: 'El histórico y el pronóstico no se actualizan desde hace ' + (hH >= 999 ? 'mucho tiempo' : Math.round(hH) + ' horas') + '.', r: r });
  }
  const ultR = Number(p.getProperty('RESPALDO_T') || 0), hR = ultR ? (ahora - ultR) / 3600e3 : 999;
  if (hR > 30 && p.getProperty('RESPALDO_IDS')) problemas.push({ k: 'respaldo', txt: 'La copia de respaldo de la hoja no se hace desde hace ' + (hR >= 999 ? 'mucho tiempo' : Math.round(hR) + ' horas') + '.' });
  const pr = p.getProperty('RESPALDO_PRUEBA') || '';
  if (/^falla/.test(pr)) problemas.push({ k: 'restauracion', txt: 'La prueba de restauración del último respaldo falló: ' + pr.slice(0, 160) + '.' });
  const vence = Date.parse(String(p.getProperty('GITHUB_VENCE') || '').slice(0, 10) + 'T12:00:00Z');
  if (vence && vence - ahora < 15 * 864e5) {
    problemas.push({ k: 'token', txt: 'El token de GitHub que usa el radar vence el ' + Utilities.formatDate(new Date(vence), 'America/Bogota', 'dd/MM/yyyy') + '. Crea uno nuevo y pégalo en la propiedad GITHUB_TOKEN del proyecto de Apps Script.' });
  }
  // Un problema se reporta solo si sigue presente en dos revisiones seguidas: así no hay falsas alarmas.
  let previos = {};
  try { previos = JSON.parse(p.getProperty('VIGIA') || '{}'); } catch (err) { previos = {}; }
  const ahoraP = {}, avisar = [];
  problemas.forEach(function (x) {
    const antes = previos[x.k] || {};
    ahoraP[x.k] = { desde: antes.desde || ahora, aviso: antes.aviso || 0 };
    const persiste = x.k === 'token' || ahora - ahoraP[x.k].desde >= 25 * 60e3;
    if (persiste && ahora - ahoraP[x.k].aviso > 12 * 3600e3) { avisar.push(x); ahoraP[x.k].aviso = ahora; }
  });
  p.setProperty('VIGIA', JSON.stringify(ahoraP));
  if (avisar.length) avisoSistema_(avisar, sinToken);
}

/** Resumen corto del estado para el correo diario. */
function estadoSistemaTxt_() {
  let v = {};
  try { v = JSON.parse(props_().getProperty('VIGIA') || '{}'); } catch (e) { v = {}; }
  const ks = Object.keys(v);
  if (!ks.length) return 'Estado del sistema: los dos recolectores están al día.';
  const nombres = { noticias: 'el recolector de noticias', rapido: 'la vía rápida', historico: 'el histórico', token: 'el token de GitHub', respaldo: 'la copia de respaldo', restauracion: 'la prueba de restauración' };
  return 'Estado del sistema: revisar ' + ks.map(function (k) { return nombres[k] || k; }).join(', ') + '.';
}

function avisoSistema_(lista, sinToken) {
  if (MailApp.getRemainingDailyQuota() < 1) return;
  const destino = String(props_().getProperty('ADMIN_CORREO') || Session.getEffectiveUser().getEmail() || '');
  if (!destino) return;
  const motivo = function (r) {
    if (!r) return '';
    if (r.ok) return ' Ya pedí a GitHub que lo corra de nuevo.';
    if (r.motivo === 'sin_token') return ' No pude arrancarlo: falta la propiedad GITHUB_TOKEN.';
    if (r.motivo === 'token_invalido') return ' No pude arrancarlo: GitHub rechazó el token (vencido o revocado).';
    return ' No pude arrancarlo (' + escH_(r.motivo) + ').';
  };
  const items = lista.map(function (x) { return '<li style="margin:0 0 10px">' + escH_(x.txt) + motivo(x.r) + '</li>'; }).join('');
  const html = '<div style="font:14px/1.6 Arial,sans-serif;color:#0F172A;max-width:600px">' +
    '<div style="font:700 11px Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B45309">Radar Noticias · aviso del sistema</div>' +
    '<h2 style="font:700 20px Georgia,serif;margin:8px 0 12px">Algo necesita tu atención</h2><ul style="padding-left:18px">' + items + '</ul>' +
    '<p style="color:#334155">Qué revisar: la pestaña Actions del repositorio radar-noticias-colombia en GitHub (si una corrida falló, el registro dice por qué), ' +
    'el secreto GOOGLE_CREDENTIALS si cambiaste la llave de la cuenta de servicio, y la propiedad GITHUB_TOKEN en Apps Script si cambiaste el token.' +
    (sinToken ? ' Sin GITHUB_TOKEN el radar no puede arrancar los recolectores por su cuenta.' : '') + '</p>' +
    '<p style="color:#64748B;font-size:12px">Este aviso llega como mucho una vez cada 12 horas por problema y se detiene solo cuando todo vuelve a la normalidad.</p></div>';
  MailApp.sendEmail({ to: destino, subject: 'Radar Noticias · aviso del sistema', htmlBody: html, name: 'Radar Noticias' });
  registrar_('aviso_sistema', 'admin', 'sistema', lista.map(function (x) { return x.k; }).join(','));
}

/* ------------------------------------------------------ resumen automático para el autor */

/** Programa el resumen diario de las 7 a. m. si todavía no existe. Se llama solo desde revisarAlertas. */
function asegurarResumen_() {
  try {
    const ya = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'resumenDiario'; });
    if (!ya) ScriptApp.newTrigger('resumenDiario').timeBased().atHour(7).nearMinute(20).everyDays(1).inTimezone('America/Bogota').create();
  } catch (e) { /* se intenta de nuevo en la próxima revisión */ }
}

/**
 * Resumen diario para el autor del radar: tensión, lo que se salió de lo normal, lo que se espera
 * para la semana y las noticias más graves. Los lunes incluye el panorama de la semana.
 */
function resumenDiario() {
  if (MailApp.getRemainingDailyQuota() < 1) return;
  const destino = String(props_().getProperty('ADMIN_CORREO') || Session.getEffectiveUser().getEmail() || '');
  if (!destino) return;
  const p = prediccion_();
  const lunes = Utilities.formatDate(new Date(), 'America/Bogota', 'u') === '1';
  const partes = [];
  let titulo = 'Así amanece el país';
  if (p && p.listo && p.tension.length) {
    const u = p.tension[p.tension.length - 1], v = Math.round(u[1]);
    titulo = 'Tensión ' + String(u[5] || '').toLowerCase() + ': ' + v + ' de 100';
    partes.push('Ayer la tensión del país fue <b>' + v + ' de 100</b> (' + escH_(u[5]) + '). 50 es un día normal frente a las cuatro semanas anteriores.');
    if (p.picos) partes.push('Se salió de lo normal: <b>' + escH_(p.picos.replace(/CO-[A-Z]{2,3}/g, function (k) { return nombreDepto_(k); })) + '</b>.');
    // Ayer en cifras: noticias, graves y balance de buenas y malas, sumando los grupos.
    const tipoS = p.series.grupo && Object.keys(p.series.grupo).length ? 'grupo' : 'tema';
    let tv = 0, tg = 0, tp = 0, tn = 0;
    Object.keys(p.series[tipoS]).forEach(function (k) { const s = p.series[tipoS][k], i = s.v.length - 1; tv += s.v[i] || 0; tg += (s.g || [])[i] || 0; tp += (s.p || [])[i] || 0; tn += (s.n || [])[i] || 0; });
    if (tv) partes.push('Ayer hubo <b>' + tv + '</b> noticias, <b>' + tg + '</b> graves; ' + tp + ' buenas y ' + tn + ' malas (balance ' + (tp >= tn ? '+' : '−') + Math.abs(Math.round((tp - tn) / tv * 100)) + ').');
    try {
      const ayer = p.fechas[p.fechas.length - 1];
      const rep = titulares_({ dias: 3 }).filas.filter(function (f) { return f[0] === ayer && f[2] === 'replicada'; }).sort(function (a, b) { return b[6] - a[6]; }).slice(0, 3);
      if (rep.length) partes.push('Lo más replicado ayer: ' + rep.map(function (f) { return '«' + escH_(f[3]) + '» (' + f[6] + ' medios)'; }).join('; ') + '.');
    } catch (e) { /* sin titulares guardados todavía */ }
    const cambios = [];
    Object.keys(p.series[tipoS]).forEach(function (t) {
      const pr = p.pron[tipoS + '|' + t], s = p.series[tipoS][t];
      if (!pr || !pr.futuro.length) return;
      const prev = s.v.slice(-7).reduce(function (a, b) { return a + b; }, 0) / 7;
      const fut = pr.futuro.reduce(function (a, f) { return a + f[1]; }, 0) / pr.futuro.length;
      if (prev) cambios.push([t, (fut - prev) / prev * 100]);
    });
    cambios.sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); });
    const fuertes = cambios.filter(function (c) { return Math.abs(c[1]) >= 5; }).slice(0, 3);
    if (fuertes.length) partes.push((lunes ? 'Para esta semana' : 'Para los próximos 7 días') + ' se espera ' + fuertes.map(function (c) { return (c[1] > 0 ? 'más' : 'menos') + ' cobertura de <b>' + escH_(c[0]) + '</b> (' + (c[1] > 0 ? '+' : '−') + Math.abs(Math.round(c[1])) + ' %)'; }).join(', ') + '.');
    else partes.push('Para los próximos 7 días no se esperan cambios fuertes por tema.');
  } else {
    partes.push('El histórico todavía se está preparando; este resumen solo trae las noticias más graves.');
  }
  partes.push(escH_(estadoSistemaTxt_()));
  const desde = Date.now() - 24 * 3600e3;
  const hits = noticiasRecientes_().filter(function (x) { return x.ts >= desde && x.crit >= 4; }).sort(function (a, b) { return b.crit - a.crit || b.ts - a.ts; });
  enviarCorreoAlerta_({ correo: destino, dueno: 'admin', nombre: 'Resumen', termino: 'resumen' }, hits, {
    tipo: lunes ? 'Resumen semanal' : 'Resumen diario',
    ceja: lunes ? 'Resumen semanal' : 'Resumen diario',
    titulo: escH_(titulo),
    texto: partes.join('<br><br>'),
    lista: 'Lo más grave de las últimas 24 horas',
    asunto: 'Radar Noticias · ' + (lunes ? 'Resumen semanal' : 'Resumen diario') + ' · ' + Utilities.formatDate(new Date(), 'America/Bogota', 'dd/MM'),
    pie: 'Recibes este resumen porque eres el autor del Radar Noticias. Llega todos los días a las 7 a. m.; los lunes trae el panorama de la semana.'
  });
  registrar_('resumen', 'admin', 'admin', lunes ? 'semanal' : 'diario');
}

function nombreDepto_(iso) {
  const n = { 'CO-AMA': 'Amazonas', 'CO-ANT': 'Antioquia', 'CO-ARA': 'Arauca', 'CO-ATL': 'Atlántico', 'CO-BOL': 'Bolívar', 'CO-BOY': 'Boyacá', 'CO-CAL': 'Caldas', 'CO-CAQ': 'Caquetá', 'CO-CAS': 'Casanare', 'CO-CAU': 'Cauca', 'CO-CES': 'Cesar', 'CO-CHO': 'Chocó', 'CO-COR': 'Córdoba', 'CO-CUN': 'Cundinamarca', 'CO-DC': 'Bogotá D.C.', 'CO-GUA': 'Guainía', 'CO-GUV': 'Guaviare', 'CO-HUI': 'Huila', 'CO-LAG': 'La Guajira', 'CO-MAG': 'Magdalena', 'CO-MET': 'Meta', 'CO-NAR': 'Nariño', 'CO-NSA': 'Norte de Santander', 'CO-PUT': 'Putumayo', 'CO-QUI': 'Quindío', 'CO-RIS': 'Risaralda', 'CO-SAN': 'Santander', 'CO-SUC': 'Sucre', 'CO-TOL': 'Tolima', 'CO-VAC': 'Valle del Cauca', 'CO-VAU': 'Vaupés', 'CO-VID': 'Vichada' };
  return n[iso] || iso;
}

/* ------------------------------------------------------ respaldo diario con restauración probada */

const RESPALDO_COPIAS = 30;

/**
 * Copia diaria de la hoja de datos en el Drive del dueño, entre las 2 y las 5 de la mañana.
 * Hay 30 copias fijas que se van reescribiendo, una por día: así quedan 30 días de historia sin
 * acumular archivos y sin pedir permisos de Drive. El libro ya no cabe en una sola corrida de Apps Script
 * (máximo 6 minutos), así que cada corrida copia algunas pestañas y la siguiente continúa donde quedó.
 * Al terminar prueba la restauración: vuelve a abrir la copia y comprueba filas y totales por foco.
 */
function respaldo_(forzar) {
  const p = props_(), hoy = Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd'), t0 = Date.now();
  const hora = Number(Utilities.formatDate(new Date(), 'America/Bogota', 'H'));
  if (!forzar && (p.getProperty('RESPALDO_DIA') === hoy || hora < 2 || hora > 5)) return null;
  // El candado se suelta enseguida: la página también lo usa y no debe esperar a que termine la copia.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return null;
  try {
    if (Date.now() - Number(p.getProperty('RESPALDO_CURSO') || 0) < 7 * 60e3) return null;
    p.setProperty('RESPALDO_CURSO', String(Date.now()));
  } finally { lock.releaseLock(); }
  try {
    const origen = SpreadsheetApp.openById(CFG.SHEET_ID);
    let ids = [], av = null;
    try { ids = JSON.parse(p.getProperty('RESPALDO_IDS') || '[]'); } catch (e) { ids = []; }
    try { av = JSON.parse(p.getProperty('RESPALDO_AVANCE') || 'null'); } catch (e) { av = null; }
    const dia = Math.floor(Date.now() / 864e5);
    let copia = null;
    if (av && av.dia === hoy) { try { copia = SpreadsheetApp.openById(ids[av.k]); } catch (e) { copia = null; } }
    if (!copia) {
      av = { dia: hoy, k: dia % RESPALDO_COPIAS, listas: [], filas: {}, focos: {} };
      if (ids[av.k]) { try { copia = SpreadsheetApp.openById(ids[av.k]); } catch (e) { copia = null; } }
      // Si la copia de hoy no existe se reutiliza una de las que ya están en la carpeta de respaldos:
      // así el Drive no recibe archivos sueltos nuevos. Solo se crea una copia si no hay ninguna.
      const vivas = ids.map(function (id, i) { return { id: id, i: i }; }).filter(function (x) { return !!x.id; });
      for (let j = 0; j < vivas.length && !copia; j++) {
        const x = vivas[(dia + j) % vivas.length];
        try { copia = SpreadsheetApp.openById(x.id); av.k = x.i; } catch (e) { copia = null; }
      }
    }
    if (!copia) {
      copia = origen.copy('Radar Noticias · respaldo ' + ('0' + (av.k + 1)).slice(-2));
      ids[av.k] = copia.getId();
      p.setProperty('RESPALDO_IDS', JSON.stringify(ids));
      const h = huellaHoja_(origen); av.filas = h.filas; av.focos = h.focos;
    } else {
      // Restos de una corrida interrumpida y pestañas que ya no existen en la hoja.
      copia.getSheets().forEach(function (h) { if (!origen.getSheetByName(h.getName())) copia.deleteSheet(h); });
      const faltan = origen.getSheets().filter(function (h) { return av.listas.indexOf(h.getName()) < 0; });
      for (let i = 0; i < faltan.length; i++) {
        if (i && Date.now() - t0 > 100e3) return { ok: true, parcial: true, detalle: 'copia ' + (av.k + 1) + ' en curso: ' + av.listas.length + ' de ' + (av.listas.length + faltan.length - i) + ' pestañas', diferencias: [] };
        const nombre = faltan[i].getName(), r = copiarValores_(faltan[i], copia, nombre);
        SpreadsheetApp.flush();
        av.filas[nombre] = r.filas; if (nombre === CFG.HOJA) av.focos = r.focos;
        av.listas.push(nombre);
        p.setProperty('RESPALDO_AVANCE', JSON.stringify(av));
      }
    }
    const diferencias = compararHuellas_(av, huellaHoja_(SpreadsheetApp.openById(ids[av.k])));
    const prueba = diferencias.length ? 'falla ' + hoy + ': ' + diferencias.join('; ') : 'ok ' + hoy;
    p.setProperties({ RESPALDO_DIA: hoy, RESPALDO_T: String(Date.now()), RESPALDO_PRUEBA: prueba });
    p.deleteProperty('RESPALDO_AVANCE');
    const detalle = 'copia ' + (av.k + 1) + ' de ' + RESPALDO_COPIAS + ' · ' + (av.filas.NOTICIAS || 0) + ' noticias · restauración ' + (diferencias.length ? 'con diferencias' : 'probada');
    marcarEstado_(origen, 4, 'respaldo', detalle);
    registrar_('respaldo', 'sistema', 'sistema', detalle);
    return { ok: !diferencias.length, detalle: detalle, diferencias: diferencias };
  } finally {
    p.deleteProperty('RESPALDO_CURSO');
  }
}

/**
 * Pasa una pestaña a la copia escribiendo encima, por bloques y solo valores: copyTo carga los dos libros enteros
 * y Google lo rechaza cuando pesan mucho. Devuelve las filas y los totales por foco de lo que leyó, para la prueba.
 */
function copiarValores_(h, copia, nombre) {
  const filas = h.getLastRow(), cols = h.getLastColumn(), focos = {};
  const d = copia.getSheetByName(nombre) || copia.insertSheet(nombre);
  if (d.getMaxRows() > filas + 1) d.deleteRows(filas + 2, d.getMaxRows() - filas - 1);
  d.getRange(1, 1, d.getMaxRows(), d.getMaxColumns()).clearContent();
  if (d.getMaxRows() < filas) d.insertRowsAfter(d.getMaxRows(), filas - d.getMaxRows());
  if (d.getMaxColumns() < cols) d.insertColumnsAfter(d.getMaxColumns(), cols - d.getMaxColumns());
  let foco = -1;
  for (let i = 1; filas && cols && i <= filas; i += 5000) {
    const n = Math.min(5000, filas - i + 1), v = h.getRange(i, 1, n, cols).getValues();
    if (i === 1) foco = v[0].indexOf('categoria');
    v.forEach(function (f, j) {
      if (foco >= 0 && i + j > 1) { const c = String(f[foco]); focos[c] = (focos[c] || 0) + 1; }
      for (let x = 0; x < f.length; x++) if (typeof f[x] === 'string' && /^[=+\-\d]/.test(f[x])) f[x] = "'" + f[x];
    });
    d.getRange(i, 1, n, cols).setValues(v);
  }
  return { filas: Math.max(0, filas - 1), focos: focos };
}

/** Filas de cada pestaña y noticias por foco: lo mínimo para saber si una copia sirve para restaurar. */
function huellaHoja_(ss) {
  const o = { filas: {}, focos: {} };
  ss.getSheets().forEach(function (h) { o.filas[h.getName()] = Math.max(0, h.getLastRow() - 1); });
  const n = ss.getSheetByName(CFG.HOJA);
  if (n && n.getLastRow() > 1) {
    const col = n.getRange(1, 1, 1, n.getLastColumn()).getValues()[0].indexOf('categoria') + 1;
    if (col > 0) n.getRange(2, col, n.getLastRow() - 1, 1).getValues().forEach(function (f) { const c = String(f[0]); o.focos[c] = (o.focos[c] || 0) + 1; });
  }
  return o;
}

function compararHuellas_(a, b) {
  const d = [];
  Object.keys(a.filas).forEach(function (k) { if (a.filas[k] !== b.filas[k]) d.push(k + ' ' + a.filas[k] + ' frente a ' + (b.filas[k] === undefined ? 'nada' : b.filas[k])); });
  Object.keys(a.focos).forEach(function (k) { if (a.focos[k] !== b.focos[k]) d.push(k + ' ' + a.focos[k] + ' frente a ' + (b.focos[k] || 0)); });
  return d.slice(0, 6);
}

/** Latido en la hoja ESTADO, como el de los recolectores de GitHub. */
function marcarEstado_(ss, fila, proceso, detalle) {
  let h = ss.getSheetByName('ESTADO');
  if (!h) { h = ss.insertSheet('ESTADO'); h.getRange(1, 1, 1, 3).setValues([['proceso', 'ultima_corrida', 'detalle']]); }
  h.getRange(fila, 1, 1, 3).setValues([[proceso, Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH:mm:ss'), String(detalle).slice(0, 250)]]);
}

/** Para correr a mano desde el editor: hace la copia ya y prueba la restauración. */
function respaldarAhora() {
  const r = respaldo_(true);
  Logger.log(r ? r.detalle + (r.diferencias.length ? ' · ' + r.diferencias.join('; ') : '') : 'Otra ejecución tiene el bloqueo; intenta en un minuto.');
}
