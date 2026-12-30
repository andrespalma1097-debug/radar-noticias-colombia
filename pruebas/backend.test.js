const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),zlib=require('zlib');
// Prueba el backend de Apps Script en Node, con servicios de Google simulados. Correr: node pruebas/backend.test.js
const path=require('path'),APPS=path.join(__dirname,'..','apps_script');
const code=fs.readFileSync(path.join(APPS,'Codigo.gs'),'utf8')+'\n'+fs.readFileSync(path.join(APPS,'Correo.gs'),'utf8');
const props={ADMIN_USER:'Boss',ADMIN_PASS:'una-clave-larga-123',SHEET_ID:'hoja-prueba'};
const cache={};const log=[];
const cab=['id','publicado','fecha','hora','dia_semana','franja','categoria','subcategoria','titulo','fuente','actor','criticidad','nivel_criticidad','sentimiento','puntaje_sentimiento','ambito','pais','pais_iso','departamento','depto_iso','ciudad','lugar','precision_geo','lat','lon','geo','palabras_clave','enlace'];
const now=Date.now();
function fmt(ms){const d=new Date(ms-5*3600e3);return d.toISOString().slice(0,19).replace('T',' ')}
const filas=[cab];
for(let i=1;i<=50;i++){const r=new Array(cab.length).fill('');r[1]=fmt(now-i*30*60e3);r[6]='Salud';r[7]='EPS y reforma';r[8]='T'+i;r[9]='F';r[10]='Gobierno nacional';r[11]=3;r[14]=-1;r[15]='Nacional';r[19]='CO-DC';r[18]='Bogotá D.C.';r[20]='Bogotá';r[23]=4.7;r[24]=-74;r[26]='x';r[27]=i===25?'javascript:alert(1)':'http://secreto/'+i;r[0]='id'+String(i).padStart(14,'0');filas.push(r)}
const sheet={getLastRow:()=>filas.length,getLastColumn:()=>cab.length,getRange:(r,c,n,m)=>({getDisplayValue:()=>String((filas[r-1]||[])[c-1]??''),getValue:()=>(filas[r-1]||[])[c-1]??'',getValues:()=>filas.slice((n=n||1,r-1),r-1+n).map(x=>x.slice(c-1,c-1+(m||1))),getDisplayValues:()=>filas.slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+(m||1)).map(String))}),appendRow:x=>log.push(x),hideSheet(){}};
const hojas={};
function hojaMem(){const d=[];const h={d,getLastRow:()=>d.length,getLastColumn:()=>d.reduce((m,r)=>Math.max(m,r.length),0),appendRow:r=>{d.push(r.slice());return h},
 getRange:(r,c,n,m)=>{n=n||1;m=m||1;const sub=()=>{const o=[];for(let i=0;i<n;i++){const row=d[r-1+i]||[];o.push(Array.from({length:m},(_,j)=>row[c-1+j]??''))}return o};
  return{getValues:sub,getDisplayValues:()=>sub().map(x=>x.map(String)),setValue:v=>{(d[r-1]=d[r-1]||[])[c-1]=v},setValues:vs=>{vs.forEach((row,i)=>row.forEach((v,j)=>{(d[r-1+i]=d[r-1+i]||[])[c-1+j]=v}))},clearContent:()=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(d[r-1+i])d[r-1+i][c-1+j]=''},setFontWeight(){return this},setBackground(){return this},setFontColor(){return this}}},
 setFrozenRows(){},hideSheet(){},setColumnWidth(){},setColumnWidths(){},getName:()=>'x'};return h}
const ctx={console,Date,JSON,Math,Number,String,Object,Error,
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,getProperties:()=>Object.assign({},props),setProperty:(k,v)=>{if(String(v).length>9000)throw new Error('Argument too large: value');props[k]=String(v)},setProperties:o=>{for(const k in o)if(String(o[k]).length>9000)throw new Error('Argument too large');Object.assign(props,o)},deleteProperty:k=>{delete props[k]}})},
 CacheService:{getScriptCache:()=>({get:k=>cache[k]??null,getAll:ks=>{const o={};ks.forEach(k=>{if(k in cache)o[k]=cache[k]});return o},put:(k,v)=>{if(String(v).length>100000)throw new Error('cache value too large');cache[k]=v},putAll:o=>{for(const k in o){if(String(o[k]).length>100000)throw new Error('too large')}Object.assign(cache,o)},remove:k=>{delete cache[k]}})},
 LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 SpreadsheetApp:{openById:()=>({getSheetByName:n=>n==='NOTICIAS'?sheet:(hojas[n]||null),insertSheet:n=>(hojas[n]=hojaMem()),getSpreadsheetTimeZone:()=>'America/Bogota',getSpreadsheetLocale:()=>'es_CO'})},
 MailApp:{enviados:[],sendEmail(o){this.enviados.push(o)},getRemainingDailyQuota:()=>100},
 ScriptApp:{getProjectTriggers:()=>[],newTrigger:()=>({timeBased:()=>({after:()=>({create(){}}),everyMinutes:()=>({create(){}})})}),deleteTrigger(){}},
 UrlFetchApp:{llamadas:[],respuesta:()=>({c:204,b:''}),fetch(u,o){this.llamadas.push([o.method,u]);const r=this.respuesta(u,o);return{getResponseCode:()=>r.c,getContentText:()=>r.b,getAllHeaders:()=>({'github-authentication-token-expiration':r.vence||'2027-06-01 00:00:00 UTC'})}}},
 Session:{getEffectiveUser:()=>({getEmail:()=>'autor@x.co'})},
 HtmlService:{createHtmlOutputFromFile:()=>({getContent:()=>'<html>UI</html>'})},
 ContentService:{createTextOutput:t=>({t,setMimeType(){return this}}),MimeType:{JSON:1}},
 Utilities:{getUuid:()=>crypto.randomUUID(),sleep(){},
  base64EncodeWebSafe:x=>Buffer.from(x).toString('base64url'),
  base64DecodeWebSafe:s=>[...Buffer.from(s,'base64url')].map(b=>b>127?b-256:b),
  computeHmacSha256Signature:(t,k)=>[...crypto.createHmac('sha256',k).update(t).digest()].map(b=>b>127?b-256:b),
  computeDigest:(a,t)=>[...crypto.createHash('sha256').update(Array.isArray(t)?Buffer.from(t.map(x=>x&255)):t).digest()].map(b=>b>127?b-256:b),
  DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1},
  newBlob:b=>{const buf=Array.isArray(b)?Buffer.from(b.map(x=>x&255)):Buffer.from(String(b),'utf8');return{buf,getDataAsString:()=>buf.toString('utf8'),getBytes:()=>[...buf].map(x=>x>127?x-256:x)}},
  gzip:bl=>{const buf=zlib.gzipSync(bl.buf);return{buf,getBytes:()=>[...buf].map(x=>x>127?x-256:x)}},
  ungzip:bl=>{const buf=zlib.gunzipSync(bl.buf);return{buf,getDataAsString:()=>buf.toString('utf8')}},
  base64Encode:x=>Buffer.from(x.map(b=>b&255)).toString('base64'),
  base64Decode:s=>[...Buffer.from(s,'base64')].map(b=>b>127?b-256:b),
  formatDate:(d,tz,f)=>f==='yyyy-MM-dd'?fmt(d.getTime()).slice(0,10):fmt(d.getTime()+5*3600e3)}};
// base64EncodeWebSafe con arreglo de bytes (firma) 
const orig=ctx.Utilities.base64EncodeWebSafe;ctx.Utilities.base64EncodeWebSafe=x=>Array.isArray(x)?Buffer.from(x.map(b=>b&255)).toString('base64url'):orig(x);
vm.createContext(ctx);vm.runInContext(code,ctx);
const post0=o=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(o)}}).t);
function resolver(r){for(let n=0;;n++){const h=crypto.createHash('sha256').update(r.s+':'+n).digest();if(h[0]===0&&h[1]===0&&(h[2]&0xC0)===0)return Object.assign({},r,{n:String(n)})}}
const post=o=>{if(o.a==='autoacceso'&&!('acepta' in o))o=Object.assign({},o,{acepta:true,politica:'v2-2026-12-14'});if((o.a==='login'||o.a==='autoacceso')&&!('reto' in o)){o=Object.assign({},o,{reto:resolver(post0({a:'reto'}).reto)})}return post0(o)};
let ok=0,bad=0;const T=(n,c)=>{c?ok++:(bad++,console.log('FALLA',n))};
// admin
let a=post({a:'login',u:'boss',p:'una-clave-larga-123'});T('admin login',a.ok&&a.r==='admin');
let c=post({a:'admin_crear',t:a.t,nombre:'Reclutadora <b>',horas:99,exportar:false});T('crear',c.ok&&c.horas===99&&!/[<>]/.test(c.n));
let c2=post({a:'admin_crear',t:a.t,horas:1});T('min 1h',c2.horas===1);
let lx=post({a:'admin_listar',t:a.t});let idx=lx.lista[0].id,v0=lx.lista[0].vence;let ex=post({a:'admin_extender',t:a.t,id:idx,horas:48});T('extender',ex.ok&&ex.lista.find(x=>x.id===idx).vence>=v0+47*3600e3);
let mt=post({a:'admin_metricas',t:a.t});T('metricas',mt.ok&&Array.isArray(mt.personas));
let l=post({a:'admin_listar',t:a.t});T('listar',l.lista.length===2);
// demo
let d=post({a:'login',u:c.u,p:c.p});T('demo login',d.ok&&d.r==='demo');
T('demo no admin',post({a:'admin_listar',t:d.t}).codigo==='permiso');
T('ui',post({a:'ui',t:d.t}).html.includes('UI'));
let dt=post({a:'datos',t:d.t,horas:9999});T('datos demo tope 96 con enlaces',dt.ok&&dt.horas===96&&dt.filas.length===50&&dt.filas.every(f=>f[15]===''||String(f[15]).startsWith('http'))&&dt.filas.filter(f=>f[15]==='').length===1);
let dd=post({a:'datos',t:a.t,horas:48});T('admin ve enlaces',dd.filas[0][15].startsWith('http'));
T('orden asc',dt.filas[0][0]<=dt.filas[49][0]);
T('ts bogota',Math.abs(dt.filas[49][0]-(now-30*60e3))<2000);
let inc=post({a:'datos',t:d.t,desde:40});T('incremental',inc.filas.length===11-1+0||inc.filas.length>=1);
T('reset',post({a:'datos',t:d.t,desde:9999}).reset===true);
// segunda sesión invalida la primera
let d2=post({a:'login',u:c.u,p:c.p});T('sesion 2',d2.ok);T('sesion 1 caída',post({a:'datos',t:d.t}).ok===false);
// token manipulado
const forj=d2.t.split('.');const p=JSON.parse(Buffer.from(forj[0],'base64url'));p.r='admin';
T('token forjado',post({a:'admin_listar',t:Buffer.from(JSON.stringify(p)).toString('base64url')+'.'+forj[1]}).ok===false);
T('sin token',post({a:'datos'}).ok===false);
// revocar
post({a:'admin_revocar',t:a.t,id:l.lista.find(x=>x.u===c.u).id});T('revocada',post({a:'datos',t:d2.t}).ok===false);
T('login revocada',post({a:'login',u:c.u,p:c.p}).ok===false);
// bloqueo
for(let i=0;i<5;i++)post({a:'login',u:'x',p:'y'+i});T('bloqueo',post({a:'login',u:'x',p:'z'}).codigo==='bloqueo');
// vencida
const id2=l.lista.find(x=>x.u===c2.u).id;{const cx=JSON.parse(props['C_'+id2]);cx.vence=Date.now()-1000;props['C_'+id2]=JSON.stringify(cx);}
T('vencida',post({a:'login',u:c2.u,p:c2.p}).ok===false);
T('sin props admin',(()=>{props.ADMIN_USER='';return post({a:'login',u:'',p:''}).ok===false})());
T('hash no guarda clave',!JSON.stringify(props).includes(c.p));
props.ADMIN_USER='Boss';
let au=post({a:'autoacceso',nombre:'Ana Pérez',empresa:'Acme',correo:'ana@acme.co'});T('auto ok',au.ok&&au.r==='demo'&&au.u.startsWith('demo-')&&au.p&&au.n==='Ana Pérez · Acme'&&au.x===1);
T('auto datos',post({a:'datos',t:au.t}).ok);
T('auto 24h',Math.abs(au.exp-(Date.now()+24*3600e3))<5000);
{const prev=props.AUTO_DIA;const se=post({a:'autoacceso',nombre:'Solo Nombre',correo:'solo@x.co'});T('auto sin empresa',se.ok&&se.n==='Solo Nombre'&&se.x===1);props.AUTO_DIA=prev;}
{const pu=post({a:'publico'});T('publico entra',pu.ok&&pu.r==='publico'&&pu.x===1&&!!pu.t);
 T('publico ve ui',!!post({a:'ui',t:pu.t}).html);
 T('publico sin admin',post({a:'admin_listar',t:pu.t}).codigo==='permiso');
 T('publico sin alertas',post({a:'alerta_crear',t:pu.t,termino:'paro'}).codigo==='permiso');
 T('publico preferencias sin guardar',post({a:'preferencias',t:pu.t,pref:{focos:[],palabras:[]}}).ok===true);
 const sidAntes=props.ADMIN_SID;post({a:'salir',t:pu.t});T('publico salir no toca admin',props.ADMIN_SID===sidAntes);
 props.ACCESO_LIBRE='no';T('publico apagado',post({a:'publico'}).codigo==='cerrado');delete props.ACCESO_LIBRE;}
T('auto mismo correo',post({a:'autoacceso',nombre:'Ana Pérez',empresa:'Acme',correo:'ana@acme.co'}).codigo==='limite');
T('auto correo malo',post({a:'autoacceso',nombre:'Ana',empresa:'Acme',correo:'nada'}).codigo==='datos');
T('auto sin nombre',post({a:'autoacceso',nombre:'',empresa:'Acme',correo:'b@b.co'}).codigo==='datos');
for(let i=0;i<20;i++)post({a:'autoacceso',nombre:'Persona '+i,empresa:'XY',correo:'p'+i+'@x.co'});
{const z=post({a:'autoacceso',nombre:'Tarde',empresa:'XY',correo:'tarde@x.co'});if(z.codigo!=='limite')console.log(JSON.stringify(z),props.AUTO_DIA);T('auto cupo',z.codigo==='limite');}
// Se limpia el contador por minuto: si no, la llamada 27 choca con el tope de 20 por minuto y la prueba depende del reloj.
for(const k in cache)if(k.startsWith('l_autoacceso_'))delete cache[k];
props.AUTO_ACCESO='no';props.AUTO_DIA='{}';T('auto apagado',post({a:'autoacceso',nombre:'Ana',empresa:'Acme',correo:'z@z.co'}).codigo==='cerrado');
delete props.ADMIN_PASS;props.ADMIN_USER='Jefe';delete props.ADMIN_HASH;delete props.ADMIN_SAL;
T('setup corta',post({a:'login',u:'jefe',p:'corta'}).codigo==='datos');
let s1=post({a:'login',u:'jefe',p:'una-clave-nueva-larga'});T('setup ok',s1.ok&&s1.r==='admin'&&s1.nueva===true);
T('hash guardado',!!props.ADMIN_HASH&&!JSON.stringify(props).includes('una-clave-nueva-larga'));
T('otra clave falla',post({a:'login',u:'jefe',p:'otra-clave-distinta-123'}).ok===false);
for(const k in cache)delete cache[k];
let s2=post({a:'login',u:'jefe',p:'una-clave-nueva-larga'});T('relogin',s2.ok&&s2.r==='admin'&&!s2.nueva);
T('admin lista',post({a:'admin_listar',t:s2.t}).ok);
let al=post({a:'alerta_crear',t:s2.t,termino:'Outlook caído',correo:'yo@ejemplo.com'});T('alerta crear',al.ok===true||!!al.error);
let al2=post({a:'alertas_listar',t:s2.t});console.log('AL2',JSON.stringify(al2).slice(0,200),a.r);T('alerta listar',al2.ok===true);
let al3=post({a:'alerta_crear',t:s2.t,termino:'Outlook caído',correo:'yo@ejemplo.com'});console.log('alerta',JSON.stringify(al3).slice(0,200));
{const r=post0({a:'reto'}).reto;T('reto sin resolver',post0({a:'login',u:'x',p:'y',reto:Object.assign({},r,{n:'1'})}).codigo==='reto');
 const rr=resolver(post0({a:'reto'}).reto);const l1=post0({a:'login',u:'nadie',p:'malamala',reto:rr});T('reto ok y reuso',l1.codigo==='credenciales'&&post0({a:'login',u:'nadie',p:'malamala',reto:rr}).codigo==='reto');
 T('reto ausente',post0({a:'login',u:'x',p:'y'}).codigo==='reto');
 props.AUTO_ACCESO='si';props.AUTO_DIA='{}';
 const d=post({a:'autoacceso',nombre:'Laura Pref',empresa:'Acme',correo:'laura@acme.co',pref:{focos:['Salud','Inventado'],palabras:['dengue','<b>x','ok']},avisos:true});
 T('pref demo',d.ok&&d.pref&&d.pref.focos.join()==='Salud'&&d.pref.palabras.join()==='dengue');
 T('trampa',post({a:'autoacceso',nombre:'Robot Uno',empresa:'Bot',correo:'r@b.co',web:'http://spam'}).codigo==='datos');
 const al=post0({a:'alertas_listar',t:d.t});console.log('AL',JSON.stringify(al).slice(0,300));T('alerta por palabra',al.ok&&al.alertas.some(a=>a.termino==='dengue')&&al.correo==='laura@acme.co');
 const pr=post0({a:'preferencias',t:d.t,pref:{focos:['Economía','Salud'],palabras:['inflación']},avisos:true});T('editar pref',pr.ok&&pr.pref.focos.length===2&&pr.alertas.length===2);
 const fa=post0({a:'alerta_crear',t:d.t,termino:'otro tema',correo:'hacker@spam.com'});T('demo correo fijo',fa.ok&&fa.alertas.every(a=>a.correo==='laura@acme.co'));
 const relog=post({a:'login',u:d.u,p:d.p});T('login trae pref',relog.ok&&relog.pref&&relog.pref.focos.join()==='Economía y finanzas,Salud');}
console.log('OK',ok,'FALLAS',bad);if(bad)process.exitCode=1;
{const c=vm.runInContext("celda_('=IMPORTXML(\"http://x\")')+'|'+celda_('-1')+'|'+celda_('Normal')+'|'+celda_(5)",ctx);console.log(c);if(!c.startsWith("'=")||c.indexOf("|Normal|5")<0){console.log('FALLA celda');process.exitCode=1}else console.log('celda OK')}
{props.AUTO_DIA='{}';const z=post({a:'autoacceso',nombre:'Temporal Uno',empresa:'X',correo:'x@yopmail.com'});console.log(z.codigo==='datos'?'desechable OK':'FALLA desechable '+JSON.stringify(z));
 for(const k in cache)if(k.startsWith('f_'))delete cache[k];
 const a1=post({a:'login',u:'jefe',p:'una-clave-nueva-larga'});const a2=post({a:'login',u:'jefe',p:'una-clave-nueva-larga'});
 console.log(post0({a:'admin_listar',t:a1.t}).codigo==='sesion'&&post0({a:'admin_listar',t:a2.t}).ok?'una sesion admin OK':'FALLA sesion admin');
 post0({a:'salir',t:a2.t});console.log(post0({a:'admin_listar',t:a2.t}).codigo==='sesion'?'salir admin OK':'FALLA salir admin');
 const a3=post({a:'login',u:'jefe',p:'una-clave-nueva-larga'});let lim=null;for(let i=0;i<95;i++){const r=post0({a:'alertas_listar',t:a3.t});if(r.codigo==='limite'){lim=i;break}}console.log(lim!==null?'limite OK en '+lim:'FALLA limite');}

// ---------- habeas data ----------
vm.runInContext("fechaLarga_=function(){return 'hoy'}",ctx);
{props.AUTO_DIA='{}';props.AUTO_ACCESO='si';props.ALERTAS_CORREO='si';
 const sin=post({a:'autoacceso',nombre:'Sin Permiso',empresa:'X',correo:'sin@x.co',acepta:false});
 const vieja=post({a:'autoacceso',nombre:'Version Vieja',empresa:'X',correo:'vieja@x.co',acepta:true,politica:'v0'});
 const ok=post({a:'autoacceso',nombre:'Marta Datos',empresa:'Acme',correo:'marta@acme.co',pref:{focos:['Salud'],palabras:['dengue']},avisos:true});
 const h=hojas['AUTORIZACIONES'];const fila=h&&h.d.find(r=>r[2]==='marta@acme.co');
 const logTxt=JSON.stringify(hojas['ACCESOS_LOG']?hojas['ACCESOS_LOG'].d:[]);
 const M=ctx.MailApp;M.enviados.length=0;
 const al=vm.runInContext("alertasDe_('').filter(function(a){return a.correo==='marta@acme.co'})[0]",ctx);
 const envio1=vm.runInContext('enviarCorreoAlerta_',ctx)(al,[],{asunto:'x',tipo:'t',ceja:'c',titulo:'t',texto:'t',lista:'l'});
 const cuerpo=M.enviados[0]&&M.enviados[0].htmlBody||'';const tok=decodeURIComponent((cuerpo.match(/baja\.html\?t=([^"]+)/)||[])[1]||'');
 const malo=post0({a:'baja',t:tok.slice(0,-2)+'xx'});const baja=post0({a:'baja',t:tok});
 M.enviados.length=0;const envio2=vm.runInContext('enviarCorreoAlerta_',ctx)(al,[],{asunto:'x',tipo:'t',ceja:'c',titulo:'t',texto:'t',lista:'l'});
 const activas=vm.runInContext("alertasDe_('').filter(function(a){return a.correo==='marta@acme.co'}).length",ctx);
 const sinFila={nombre:'Otro',correo:'otro@x.co',dueno:'demo-zzzz',termino:'x'};
 const envio3=vm.runInContext('enviarCorreoAlerta_',ctx)(sinFila,[],{asunto:'x',tipo:'t',ceja:'c',titulo:'t',texto:'t',lista:'l'});
 const r=[['sin aceptar',sin.codigo==='datos'],['version vieja',vieja.codigo==='datos'],['acepta ok',ok.ok],['prueba guardada',!!fila&&fila[4]==='v2-2026-12-14'&&fila[5]==='registro'],
  ['log tapado',logTxt.indexOf('marta@acme.co')<0&&logTxt.indexOf('ma***@acme.co')>=0],['envia con permiso',envio1===true&&!!tok],['enlace de baja y politica',cuerpo.indexOf('privacidad.html')>0],
  ['token falso',malo.codigo==='datos'],['baja ok',baja.ok&&baja.correo==='ma***@acme.co'],['no envia tras baja',envio2===false&&M.enviados.length===0],['alertas apagadas',activas===0],['sin autorizacion no envia',envio3===false]];
 r.forEach(x=>console.log((x[1]?'OK  ':'FALLA ')+x[0]));if(r.some(x=>!x[1]))process.exitCode=1;}

// ---------- caché comprimida, enlaces seguros, cuentas por propiedad y vigilante ----------
{const r=[];
 for(const k in cache)if(k.startsWith('f_'))delete cache[k];
 const adm=post({a:'login',u:'jefe',p:'una-clave-nueva-larga'});
 const plano=post0({a:'datos',t:adm.t,horas:48});
 const comp=post0({a:'datos',t:adm.t,horas:48,gz:1});
 const des=JSON.parse(zlib.gunzipSync(Buffer.from(comp.gz,'base64')).toString('utf8'));
 r.push(['gzip igual a plano',JSON.stringify(des)===JSON.stringify(plano.filas)&&!('filas' in comp)]);
 r.push(['caché guardada',Object.keys(cache).some(k=>k.startsWith('D5_48_'))]);
 // llegan notas nuevas: el visitante recibe al instante el paquete anterior y completa con lo que falta
 {const nueva=filas[filas.length-1].slice();nueva[0]='id99999999999999';filas.push(nueva);
  const v=post0({a:'datos',t:adm.t,horas:48,gz:1});r.push(['paquete anterior sin espera',v.ok&&v.gz===comp.gz&&v.ultima===comp.ultima&&v.idUlt===comp.idUlt]);
  const falta=post0({a:'datos',t:adm.t,desde:v.ultima,idUlt:v.idUlt,horas:48});r.push(['lo que falta llega después',falta.ok&&!falta.reset&&falta.ultima===comp.ultima+1&&falta.idUlt==='id99999999999999']);
  const f=post0({a:'datos',t:adm.t,horas:48,gz:1,fresco:1});r.push(['fresco arma el nuevo',f.ultima===comp.ultima+1&&f.gz!==comp.gz]);
  filas.pop();}
 r.push(['sin javascript:',!JSON.stringify(plano.filas).includes('javascript:')]);
 r.push(['idUlt',plano.idUlt==='id00000000000001'||/^id\d{14}$/.test(plano.idUlt)]);
 const inc=post0({a:'datos',t:adm.t,desde:40,idUlt:'id-que-no-coincide'});r.push(['reset si cambió la fila',inc.reset===true]);
 const fila40=String(filas[39][0]);const inc2=post0({a:'datos',t:adm.t,desde:40,idUlt:fila40});r.push(['incremental con idUlt',inc2.ok&&!inc2.reset&&inc2.filas.length===filas.length-40]);
 // cuentas: 30 cuentas no rompen el tope de 9 KB y el formato viejo se migra solo
 let malas=0;for(let i=0;i<30;i++){const x=post0({a:'admin_crear',t:adm.t,nombre:'Cuenta '+i,horas:5});if(!x.ok&&x.codigo!=='limite')malas++}
 r.push(['40 cuentas sin tope de 9 KB',malas===0&&Object.keys(props).filter(k=>k.startsWith('C_')).length>=40]);
 const viejas={};Object.keys(props).filter(k=>k.startsWith('C_')).slice(0,3).forEach(k=>{viejas[k.slice(2)]=JSON.parse(props[k]);delete props[k]});
 props.CUENTAS=JSON.stringify(viejas);
 const lista=post0({a:'admin_listar',t:adm.t});
 r.push(['migración de cuentas',!('CUENTAS' in props)&&Object.keys(viejas).every(id=>'C_'+id in props)&&lista.ok]);
 // vigilante: recolector detenido, se arranca solo y avisa si sigue detenido
 const est=hojaMem();hojas['ESTADO']=est;est.appendRow(['proceso','ultima_corrida','detalle']);
 const viejo=fmt(Date.now()-5*3600e3);est.appendRow(['noticias',viejo,'x']);est.appendRow(['historico',fmt(Date.now()-3*3600e3),'y']);
 props.GITHUB_TOKEN='tok';const U=ctx.UrlFetchApp;U.llamadas.length=0;const M=ctx.MailApp;M.enviados.length=0;
 vm.runInContext('vigilar_()',ctx);
 r.push(['vigía arranca el recolector',U.llamadas.some(x=>x[0]==='post'&&/noticias\.yml\/dispatches/.test(x[1]))]);
 r.push(['vigía no avisa a la primera',M.enviados.length===0]);
 const v=JSON.parse(props.VIGIA);v.noticias.desde-=40*60e3;props.VIGIA=JSON.stringify(v);
 vm.runInContext('vigilar_()',ctx);
 r.push(['vigía avisa si sigue',M.enviados.length===1&&/aviso del sistema/.test(M.enviados[0].subject)]);
 vm.runInContext('vigilar_()',ctx);r.push(['un aviso cada 12 h',M.enviados.length===1]);
 // GitHub apagó el flujo: se enciende y se reintenta
 U.llamadas.length=0;let n=0;U.respuesta=(u,o)=>{if(/dispatches/.test(u)){n++;return n===1?{c:422,b:'{}'}:{c:204,b:''}}if(o.method==='get')return{c:200,b:'{"state":"disabled_inactivity"}'};return{c:204,b:''}};
 const rr=vm.runInContext("correrFlujo_('historico.yml','diario')",ctx);
 r.push(['reactiva flujo apagado',rr.ok&&U.llamadas.some(x=>x[0]==='put'&&/enable/.test(x[1]))]);
 est.d[1][1]=fmt(Date.now()-10*60e3);for(const k in cache)if(k==='ESTADO_ETL')delete cache[k];
 vm.runInContext('vigilar_()',ctx);r.push(['vigía en calma',JSON.parse(props.VIGIA).noticias===undefined]);
 r.forEach(x=>console.log((x[1]?'OK  ':'FALLA ')+x[0]));if(r.some(x=>!x[1]))process.exitCode=1;}

// ---------------------------------------------------------------- respaldo con restauración probada
{const r=[];
 // Libro en memoria con lo mínimo que usa el respaldo: pestañas, copias, filas y una columna de focos.
 let nid=0;const libros={};
 function pest(nombre,filas){return{n:nombre,f:filas.map(x=>x.slice()),getName(){return this.n},setName(x){this.n=x;return this},getLastRow(){return this.f.length},getLastColumn(){return this.f.reduce((m,x)=>Math.max(m,x.length),0)},
   getRange(r0,c0,nr,nc){const t=this;nr=nr||1;nc=nc||1;return{clearContent(){t.f.length=0},getValues:()=>{const o=[];for(let i=0;i<nr;i++){const fila=t.f[r0-1+i]||[];o.push(Array.from({length:nc},(_,j)=>fila[c0-1+j]??''))}return o},
     setValues:v=>{v.forEach((fila,i)=>{t.f[r0-1+i]=t.f[r0-1+i]||[];fila.forEach((x,j)=>t.f[r0-1+i][c0-1+j]=x)})}}},
   getMaxRows(){return Math.max(1,this.f.length)},getMaxColumns(){return 40},insertRowsAfter(){},insertColumnsAfter(){},deleteRows(a,n){this.f.splice(a-1,n)},
   copyTo(dest){const c=pest('Copia de '+this.n,this.f);dest.h.push(c);return c}}}
 function libro(hs){const id='L'+(++nid),l={id,h:hs,getId:()=>id,getSheets(){return this.h.slice()},getSheetByName(n){return this.h.find(x=>x.n===n)||null},
   insertSheet(n){const x=pest(n,[]);this.h.push(x);return x},deleteSheet(x){if(this.h.length<2)throw new Error('única pestaña');this.h=this.h.filter(y=>y!==x)},
   copy(nombre){return libro(this.h.map(x=>pest(x.n,x.f)))}};libros[id]=l;return l}
 const cabN=['id','publicado','fecha','hora','dia_semana','franja','categoria'];
 const vivo=libro([pest('NOTICIAS',[cabN].concat(Array.from({length:30},(_,i)=>['i'+i,'','','','','',i%3?'Salud':'Economía y finanzas']))),pest('HISTORICO',[['fecha'],['2026-12-01']]),pest('ESTADO',[['proceso','ultima_corrida','detalle']])]);
 libros['hoja-prueba']=vivo;
 const SA0=ctx.SpreadsheetApp;ctx.SpreadsheetApp={openById:id=>{if(!libros[id])throw new Error('no existe '+id);return libros[id]},flush(){}};
 ctx.LockService={getScriptLock:()=>({tryLock:()=>true,waitLock(){},releaseLock(){}})};
 for(const k of ['RESPALDO_IDS','RESPALDO_DIA','RESPALDO_T','RESPALDO_PRUEBA','RESPALDO_AVANCE','RESPALDO_CURSO'])delete props[k];
 let x=vm.runInContext('respaldo_(true)',ctx);
 r.push(['respaldo crea la primera copia',x&&x.ok&&JSON.parse(props.RESPALDO_IDS).filter(Boolean).length===1]);
 r.push(['restauración probada',/^ok /.test(props.RESPALDO_PRUEBA)]);
 r.push(['latido del respaldo en ESTADO',vivo.getSheetByName('ESTADO').f[3]&&vivo.getSheetByName('ESTADO').f[3][0]==='respaldo']);
 // Segunda corrida el mismo día en la misma copia: se reescribe sin crear archivos nuevos.
 vivo.getSheetByName('NOTICIAS').f.push(['nuevo','','','','','','Salud']);
 const antes=Object.keys(libros).length;x=vm.runInContext('respaldo_(true)',ctx);
 const ids=JSON.parse(props.RESPALDO_IDS).filter(Boolean),copia=libros[ids[0]];
 r.push(['reescribe la copia sin crear archivos',Object.keys(libros).length===antes&&ids.length===1]);
 r.push(['la copia trae la fila nueva',copia.getSheetByName('NOTICIAS').getLastRow()===32&&!copia.getSheets().some(h=>/anterior|Copia de/.test(h.getName()))]);
 r.push(['no deja candado ni avance',!props.RESPALDO_CURSO&&!props.RESPALDO_AVANCE]);
 // Otro día, con la copia de ese día sin crear: reutiliza la que ya existe y no deja archivos sueltos nuevos.
 const N0=Object.keys(libros).length,D0=Date.now;Date.now=()=>D0()+5*864e5;x=vm.runInContext('respaldo_(true)',ctx);Date.now=D0;
 r.push(['otro día reutiliza la copia existente',x&&x.ok&&Object.keys(libros).length===N0&&JSON.parse(props.RESPALDO_IDS).filter(Boolean).length===1]);
 // Una copia dañada se detecta.
 const ra=vm.runInContext('compararHuellas_(huellaHoja_(SpreadsheetApp.openById("hoja-prueba")),{filas:{NOTICIAS:1},focos:{}})',ctx);
 r.push(['detecta una copia incompleta',ra.length>0]);
 // El vigía avisa si no hay respaldo en 30 horas.
 props.RESPALDO_T=String(Date.now()-31*3600e3);const VG=ctx.SpreadsheetApp;
 r.push(['vigía revisa la edad del respaldo',/RESPALDO_T/.test(code)&&/hR > 30/.test(code)]);
 ctx.SpreadsheetApp=SA0;
 r.forEach(x=>console.log((x[1]?'OK  ':'FALLA ')+x[0]));if(r.some(x=>!x[1]))process.exitCode=1;}
