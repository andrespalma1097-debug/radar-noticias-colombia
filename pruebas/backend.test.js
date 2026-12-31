const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),zlib=require('zlib');
// Prueba el backend de Apps Script en Node, con servicios de Google simulados. Correr: node pruebas/backend.test.js
const path=require('path'),APPS=path.join(__dirname,'..','apps_script');
const code=fs.readFileSync(path.join(APPS,'Codigo.gs'),'utf8')+'\n'+fs.readFileSync(path.join(APPS,'Correo.gs'),'utf8');
const props={ADMIN_USER:'Boss',ADMIN_PASS:'x',ADMIN_HASH:'h',ADMIN_SID:'s',ADMIN_CORREO:'autor@x.co',C_abcdefghij:'{}',AUTO_DIA:'{}',SHEET_ID:'hoja-prueba'};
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
const post=post0;
let ok=0,bad=0;const T=(n,c)=>{c?ok++:(bad++,console.log('FALLA',n))};
// ---------- acceso libre: un solo pase, sin cuentas ni administración ----------
const pu=post({a:'publico'});T('publico entra',pu.ok&&pu.r==='publico'&&!!pu.t);
for(const a of ['login','autoacceso','reto','ui','salir','preferencias','alertas_listar','alerta_crear','alerta_borrar','admin_listar','admin_crear','admin_revocar','admin_extender','admin_metricas']){const x=post({a,t:pu.t,u:'boss',p:'x'});T('ya no existe '+a,x.ok===false&&x.codigo==='error')}
T('sin rastro de claves ni sesiones de administrador',!/login_|verificarClave_|ADMIN_HASH'|ADMIN_SID'|admin_listar/.test(code));
let dt=post({a:'datos',t:pu.t,horas:9999});T('datos con tope de 96 horas y enlaces',dt.ok&&dt.horas===96&&dt.filas.length===50&&dt.filas.every(f=>f[15]===''||String(f[15]).startsWith('http'))&&dt.filas.filter(f=>f[15]==='').length===1);
T('orden asc',dt.filas[0][0]<=dt.filas[49][0]);
T('ts bogota',Math.abs(dt.filas[49][0]-(now-30*60e3))<2000);
T('incremental',post({a:'datos',t:pu.t,desde:40}).filas.length>=1);
T('reset',post({a:'datos',t:pu.t,desde:9999}).reset===true);
T('sin token',post({a:'datos'}).codigo==='sesion');
{const f=pu.t.split('.'),p=JSON.parse(Buffer.from(f[0],'base64url'));p.exp+=1e9;T('token forjado',post({a:'datos',t:Buffer.from(JSON.stringify(p)).toString('base64url')+'.'+f[1]}).codigo==='sesion');
 const v=vm.runInContext("crearToken_({r:'publico',exp:Date.now()-1000})",ctx),ad=vm.runInContext("crearToken_({r:'admin',exp:Date.now()+1e7,sid:'s'})",ctx),de=vm.runInContext("crearToken_({r:'demo',id:'abcdefghij',exp:Date.now()+1e7})",ctx);
 T('pase vencido',post({a:'datos',t:v}).codigo==='sesion');T('un pase viejo de administrador no sirve',post({a:'datos',t:ad}).codigo==='sesion');T('un pase viejo de prueba no sirve',post({a:'datos',t:de}).codigo==='sesion');}
props.ACCESO_LIBRE='no';T('publico apagado',post({a:'publico'}).codigo==='cerrado');delete props.ACCESO_LIBRE;
{let lim=null;const x=post({a:'publico'});for(let i=0;i<95;i++){const r=post({a:'evento',t:x.t,v:'hoy'});if(r.codigo==='limite'){lim=i;break}}T('límite por pase',lim!==null);for(const k in cache)delete cache[k];}
{delete props.PURGA_DIA;vm.runInContext('purgarDatos_()',ctx);T('se borran claves y cuentas viejas',!Object.keys(props).some(k=>/^(C_|ADMIN_(USER|PASS|HASH|SID)|AUTO_DIA)/.test(k))&&props.ADMIN_CORREO==='autor@x.co');}
console.log('OK',ok,'FALLAS',bad);if(bad)process.exitCode=1;
{const c=vm.runInContext("celda_('=IMPORTXML(\"http://x\")')+'|'+celda_('-1')+'|'+celda_('Normal')+'|'+celda_(5)",ctx);if(!c.startsWith("'=")||c.indexOf("|Normal|5")<0){console.log('FALLA celda');process.exitCode=1}else console.log('OK  celda')}

// ---------- habeas data: la baja y el permiso siguen vigentes para quien recibió correos ----------
vm.runInContext("fechaLarga_=function(){return 'hoy'}",ctx);
{props.ALERTAS_CORREO='si';
 vm.runInContext("guardarAutorizacion_('marta@acme.co','demo-abcd','registro');hojaAlertas_().appendRow(['al1',new Date(),'demo-abcd','Marta','marta@acme.co','dengue','palabra',0,true])",ctx);
 const M=ctx.MailApp;M.enviados.length=0;
 const al=vm.runInContext("alertasDe_('').filter(function(a){return a.correo==='marta@acme.co'})[0]",ctx);
 const enviar=(a)=>vm.runInContext('enviarCorreoAlerta_',ctx)(a,[],{asunto:'x',tipo:'t',ceja:'c',titulo:'t',texto:'t',lista:'l'});
 const envio1=enviar(al),cuerpo=M.enviados[0]&&M.enviados[0].htmlBody||'';const tok=decodeURIComponent((cuerpo.match(/baja\.html\?t=([^"]+)/)||[])[1]||'');
 const malo=post0({a:'baja',t:tok.slice(0,-2)+'xx'});const baja=post0({a:'baja',t:tok});
 M.enviados.length=0;const envio2=enviar(al);
 const activas=vm.runInContext("alertasDe_('').filter(function(a){return a.correo==='marta@acme.co'}).length",ctx);
 const envio3=enviar({nombre:'Otro',correo:'otro@x.co',dueno:'demo-zzzz',termino:'x'});
 const logTxt=JSON.stringify(hojas['ACCESOS_LOG']?hojas['ACCESOS_LOG'].d:[]);
 const r=[['log tapado',logTxt.indexOf('marta@acme.co')<0&&logTxt.indexOf('ma***@acme.co')>=0],['envia con permiso',envio1===true&&!!tok],['enlace de baja y politica',cuerpo.indexOf('privacidad.html')>0],
  ['token falso',malo.codigo==='datos'],['baja ok',baja.ok&&baja.correo==='ma***@acme.co'],['no envia tras baja',envio2===false&&M.enviados.length===0],['alertas apagadas',activas===0],['sin autorizacion no envia',envio3===false]];
 r.forEach(x=>console.log((x[1]?'OK  ':'FALLA ')+x[0]));if(r.some(x=>!x[1]))process.exitCode=1;}

// ---------- caché comprimida, enlaces seguros y vigilante ----------
{const r=[];
 const adm=post({a:'publico'});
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

// ---------- la hoja solo suelta un día viejo si su copia en GitHub está completa ----------
{const zl=zlib,gz=f=>zl.gzipSync(Buffer.from(JSON.stringify(f))),dia=n=>new Date(Date.now()-5*3600e3-n*864e5).toISOString().slice(0,10),nota=i=>[1e12+i,'Salud','x','Titular '+i,'Semana'];
 const fila=(d,f)=>[d,String(f.length),'1','z'+gz(f).toString('base64')],A=[nota(1),nota(2)],B=[nota(3),nota(4)],C=[nota(5)],D=[nota(6)],r=[];
 const nueva=()=>{const h=hojaMem();[['fecha','notas','partes','datos'],fila(dia(90),A),fila(dia(80),B),fila(dia(70),C),fila(dia(10),D)].forEach(x=>h.d.push(x));h.deleteRow=n=>h.d.splice(n-1,1);return h};
 const U0=ctx.UrlFetchApp,S0=ctx.SpreadsheetApp;ctx.SpreadsheetApp={flush(){}};let copias={};
 ctx.UrlFetchApp={fetch:u=>{const d=u.match(/([0-9-]{10})[.]json/)[1],f=copias[d];return{getResponseCode:()=>f?200:404,getContent:()=>[...gz(f)].map(b=>b>127?b-256:b)}}};
 const podar=h=>{ctx.HH=h;return vm.runInContext('podar35_(HH)',ctx)},dias=h=>h.d.slice(1).map(x=>x[0]).join();
 let h=nueva();r.push(['sin copia en GitHub no se borra nada',podar(h)===0&&h.d.length===5]);
 copias={[dia(90)]:A,[dia(80)]:[nota(3)]};h=nueva();r.push(['una copia incompleta no autoriza borrar',podar(h)===1&&dias(h)===[dia(80),dia(70),dia(10)].join()]);
 copias={[dia(90)]:A,[dia(80)]:[nota(3),nota(99)]};h=nueva();r.push(['mismas cuentas con otra nota tampoco',podar(h)===1&&h.d.length===4]);
 copias={[dia(90)]:A,[dia(80)]:B.concat(C),[dia(70)]:C,[dia(10)]:D};h=nueva();r.push(['dos días por vuelta, cada uno en su fila',podar(h)===2&&dias(h)===[dia(70),dia(10)].join()]);
 podar(h);r.push(['los últimos 45 días se quedan siempre',podar(h)===0&&dias(h)===dia(10)]);
 ctx.UrlFetchApp=U0;ctx.SpreadsheetApp=S0;
 r.forEach(x=>console.log((x[1]?'OK  ':'FALLA ')+x[0]));if(r.some(x=>!x[1]))process.exitCode=1;}
