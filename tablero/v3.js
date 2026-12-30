/* ====================== v3 · cuatro vistas que responden cuatro preguntas ======================
   Hoy: ¿qué está pasando?   Tendencias: ¿hacia dónde va?   Territorio: ¿dónde?   Noticias: ¿cuáles?
   Reglas de diseño:
   - Cada vista abre con una frase de conclusión, sigue con cifras, luego un gráfico y al final el detalle.
   - El tiempo siempre es línea, la comparación siempre es barra y el lugar siempre es mapa.
   - Cada tema conserva su color en todas las vistas.
   - Lo predictivo sale del histórico diario de Google Noticias, con las mismas consultas y reglas del radar en vivo.
*/
TABS.length=0;
[['hoy','Hoy'],['tendencias','Tendencias y pronóstico'],['territorio','Territorio'],['noticias','Noticias']].forEach(function(t){TABS.push(t)});
if(ADMIN)TABS.push(['accesos','Accesos']);
VISTA_NOM.hoy='Hoy';VISTA_NOM.territorio='Territorio';VISTA_NOM.tendencias='Tendencias y pronóstico';
ICO.hoy='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
ICO.tendencias='<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>';
ICO.territorio=ICO.region;
S.vista='hoy';
['hoy','tendencias','territorio','noticias','panorama','region','geografia','indicadores','riesgo','mapas'].forEach(function(k){if(typeof INTRO!=='undefined')delete INTRO[k]});

var EST_COL={'Baja':'#7E9F78','Normal':'#38BDF8','Alta':'#FB923C','Muy alta':'#C9654F'};
function estadoDe(t){return t>=75?'Muy alta':t>=60?'Alta':t>=40?'Normal':'Baja'}
var EXPL_EST={'Baja':'menos noticias de seguridad y menos noticias graves que en las últimas cuatro semanas','Normal':'un día parecido a lo habitual de las últimas cuatro semanas','Alta':'más noticias de seguridad o más noticias graves de lo habitual','Muy alta':'un día muy por encima de lo habitual en seguridad, noticias graves o volumen'};

/* ---------------------------------------------------- datos predictivos */
S.P=null;S.Pcarga=0;S.tSel=null;S.tModo='v';S.rango=30;try{var _r=Number(localStorage.getItem('rc_rango'));if(_r>=0&&isFinite(_r)&&localStorage.getItem('rc_rango')!==null)S.rango=_r}catch(e){}
function cargarPred(forzar){
  // Con el histórico listo se refresca cada 30 min; mientras se prepara, cada minuto.
  if(S.Pcarga&&!forzar&&Date.now()-S.Pcarga<(P()?30*60e3:60e3))return;
  S.Pcarga=Date.now();
  api('prediccion').then(function(j){if(j&&j.ok){var antes=!!P();S.P=j;if(['hoy','resumen','tendencias','territorio'].indexOf(S.vista)>=0)pintar();if(!j.listo&&!antes)setTimeout(function(){cargarPred()},61e3)}}).catch(function(){S.Pcarga=0});
}
function P(){return S.P&&S.P.listo?S.P:null}
function serieDe(tipo,clave){var p=P();return p&&p.series[tipo]&&p.series[tipo][clave]||null}
function pronDe(tipo,clave){var p=P();return p&&p.pron[tipo+'|'+clave]||null}
function prom(a){return a.length?suma(a)/a.length:0}
function ult(a,n,fin){fin=fin==null?a.length:fin;return a.slice(Math.max(0,fin-n),fin)}
function pctTxt(p){if(!isFinite(p))return'—';var r=Math.round(p);return(r>0?'+':r<0?'−':'')+Math.abs(r)+' %'}
function flecha(p,inv){if(!isFinite(p)||Math.abs(p)<3)return'<span class="v3f n">→</span>';var up=p>0;return'<span class="v3f '+((up!==!!inv)?'m':'b')+'">'+(up?'▲':'▼')+'</span>'}
function fechaDM(iso){var p=String(iso).split('-');return p.length===3?p[2]+'/'+p[1]:iso}
function temasActivos(){return CATS.filter(function(c){return S.f.cats.indexOf(c)>=0})}
function nomDep(iso){return DEPTO[iso]||iso}
function fin_(s){return/[.!?]$/.test(String(s).replace(/<[^>]+>/g,''))?s:s+'.'}
function ayuda(t){return'<span class="v3a" tabindex="0" title="'+esc(t)+'" aria-label="'+esc(t)+'">?</span>'}
function sinHist(){return'<div class="p v3vacio"><b>El histórico se está preparando.</b><div class="nota">Cuando termine la carga diaria aparecen aquí las tendencias y el pronóstico. Mientras tanto puedes revisar las noticias en vivo.</div></div>'}

/* ---------------------------------------------------- rango de días que el usuario quiere ver */
var RANGOS=[[30,'30 días'],[90,'90 días'],[180,'6 meses'],[365,'1 año']];
function diasHist(){return P()?P().fechas.length:0}
function rangoN(){var n=diasHist(),r=S.rango;return!r||r>n?n:r}
function selRango(){var n=diasHist();if(!n)return'';
  var ops=RANGOS.filter(function(x){return x[0]<n}).map(function(x){return[x[0],x[1]]});ops.push([0,'Todo · '+fN(n)+' días']);
  var act=S.rango&&S.rango<n?S.rango:0;
  return'<span class="seg v3seg v3rng" role="group" aria-label="Días que se muestran">'+ops.map(function(x){return'<button type="button" data-v3r="'+x[0]+'" class="'+(x[0]===act?'on':'')+'">'+x[1]+'</button>'}).join('')+'</span>'}
/* Resumen del rango elegido frente al mismo número de días anteriores. */
function resumenRango(vals,fechas){var N=rangoN(),r=ult(vals,N),a=ult(vals,N,vals.length-N),tot=suma(r),ta=suma(a);
  var im=0;r.forEach(function(v,i){if(v>r[im])im=i});var fr=ult(fechas,N);
  return{N:N,tot:tot,prom:r.length?tot/r.length:0,max:r[im]||0,fmax:fr[im],pct:a.length===N&&ta?(tot-ta)/ta*100:NaN}}

/* Promedio de los próximos 7 días frente a los últimos 7 reales. */
function cambioSemana(tipo,clave){
  var s=serieDe(tipo,clave),p=pronDe(tipo,clave);if(!s||!p||!p.futuro.length)return null;
  var prev=prom(ult(s.v,7)),fut=prom(p.futuro.map(function(f){return f[1]}));
  return{prev:prev,fut:fut,pct:prev?(fut-prev)/prev*100:0,err:p.error,rango:p.rango,modelo:p.modelo};
}
/* Último día real frente a lo esperado por el modelo. */
function desvioAyer(tipo,clave){var p=pronDe(tipo,clave);if(!p||!p.ayer)return null;var a=p.ayer;return{f:a[0],esp:a[1],lo:a[2],hi:a[3],real:a[4],pct:a[1]?(a[4]-a[1])/a[1]*100:0,fuera:a[4]>a[3]||a[4]<a[2]}}

/* ---------------------------------------------------- gráfico: real + pronóstico con rango */
function dPron(c,w,h,T,o){
  var real=o.real,n=real.length,fut=o.fut||[],m=n+fut.length;if(n<2)return;
  var todos=real.concat(fut.map(function(f){return f[3]}));var mx=o.max!=null?o.max:Math.max.apply(null,todos)*1.08,mn=o.min!=null?o.min:0;if(mx<=mn)mx=mn+1;
  var L=o.mini?2:40,Rm=o.mini?2:10,Tp=o.mini?4:12,Bt=o.mini?4:24,pw=w-L-Rm,ph=h-Tp-Bt;
  var X=function(i){return L+i*pw/(m-1)},Y=function(v){return Tp+ph*(1-(Math.max(mn,Math.min(mx,v))-mn)/(mx-mn))};
  var col=o.col||accC(T);
  if(!o.mini){for(var g=0;g<=4;g++){var yv=mn+(mx-mn)*g/4,yy=Y(yv);c.strokeStyle=T.grid;c.lineWidth=1;c.beginPath();c.moveTo(L,yy);c.lineTo(L+pw,yy);c.stroke();txt(c,fN(yv),L-8,yy,'500 10.5px "JetBrains Mono",monospace',T.dim,'right','middle')}}
  (o.zonas||[]).forEach(function(z){c.fillStyle=rgba(z[2],T.dark?.07:.08);c.fillRect(L,Y(z[1]),pw,Y(z[0])-Y(z[1]))});
  // separador hoy
  if(fut.length){var xh=X(n-1);c.strokeStyle=T.mute;c.setLineDash([3,4]);c.lineWidth=1;c.beginPath();c.moveTo(xh,Tp);c.lineTo(xh,Tp+ph);c.stroke();c.setLineDash([]);
    if(!o.mini)txt(c,'pronóstico →',xh+6,Tp+10,'600 10.5px Inter,sans-serif',T.mute,'left','middle')}
  // área real
  var gr=c.createLinearGradient(0,Tp,0,Tp+ph);gr.addColorStop(0,rgba(col,o.mini?.22:.26));gr.addColorStop(1,rgba(col,0));
  c.fillStyle=gr;c.beginPath();c.moveTo(X(0),Tp+ph);real.forEach(function(v,i){c.lineTo(X(i),Y(v))});c.lineTo(X(n-1),Tp+ph);c.closePath();c.fill();
  c.strokeStyle=col;c.lineWidth=o.mini?1.6:2.2;c.lineJoin='round';c.beginPath();real.forEach(function(v,i){i?c.lineTo(X(i),Y(v)):c.moveTo(X(i),Y(v))});c.stroke();
  // banda y línea del pronóstico
  if(fut.length){
    c.fillStyle=rgba(col,T.dark?.18:.16);c.beginPath();c.moveTo(X(n-1),Y(real[n-1]));
    fut.forEach(function(f,k){c.lineTo(X(n+k),Y(f[3]))});for(var k=fut.length-1;k>=0;k--)c.lineTo(X(n+k),Y(fut[k][2]));c.closePath();c.fill();
    c.strokeStyle=col;c.lineWidth=o.mini?1.4:2;c.setLineDash([5,4]);c.beginPath();c.moveTo(X(n-1),Y(real[n-1]));fut.forEach(function(f,k){c.lineTo(X(n+k),Y(f[1]))});c.stroke();c.setLineDash([]);
  }
  // picos marcados
  (o.picos||[]).forEach(function(i){if(i<0||i>=n)return;c.fillStyle=T.dark?'#fff':'#1D2B3A';c.beginPath();c.arc(X(i),Y(real[i]),4.2,0,7);c.fill();c.fillStyle='#E2AE63';c.beginPath();c.arc(X(i),Y(real[i]),2.8,0,7);c.fill()});
  c.fillStyle=col;c.beginPath();c.arc(X(n-1),Y(real[n-1]),o.mini?2.6:3.6,0,7);c.fill();
  if(!o.mini&&o.fechas){var paso=Math.max(1,Math.ceil(m/8));for(var i=0;i<m;i+=paso){var fe=i<n?o.fechas[i]:fut[i-n][0];txt(c,fechaDM(fe),X(i),h-7,'500 10.5px Inter',T.dim,'center')}}
  if(o.mini)return;
  return{move:function(ev,el){var rc=el.getBoundingClientRect(),i=Math.round((ev.clientX-rc.left-L)/(pw/(m-1)));if(i<0||i>=m){tip();return}
    if(i<n)tip(ev,'<b>'+fechaDM(o.fechas[i])+'</b><br>'+(o.unidad||'')+fN(real[i])+(o.picos&&o.picos.indexOf(i)>=0?'<br><span style="color:#E2AE63">Pico inusual</span>':''));
    else{var f=fut[i-n];tip(ev,'<b>'+fechaDM(f[0])+' · pronóstico</b><br>Lo más probable: '+fN(f[1])+'<br>Rango: '+fN(f[2])+' a '+fN(f[3]))}},out:tip};
}

/* ---------------------------------------------------- piezas comunes */
function frase(txtHtml,sub){return'<div class="v3frase"><div class="t">'+txtHtml+'</div>'+(sub?'<div class="s">'+sub+'</div>':'')+'</div>'}
function kpi(et,val,det,ay,col){return'<div class="v3k"'+(col?' style="--k:'+col+'"':'')+'><div class="e">'+et+(ay?ayuda(ay):'')+'</div><div class="v">'+val+'</div><div class="d">'+det+'</div></div>'}
function barras(items,o){o=o||{};var mx=Math.max.apply(null,items.map(function(x){return x.v}).concat([1]));
  return'<div class="v3bar">'+items.map(function(x){return'<'+(x.attr?'button type="button" '+x.attr:'div')+' class="r'+(x.on?' on':'')+'"><span class="l">'+esc(x.l)+'</span><span class="b"><i style="width:'+Math.max(2,x.v/mx*100).toFixed(1)+'%;background:'+(x.c||'var(--acc)')+'"></i></span><span class="n">'+(o.fmt?o.fmt(x):fN(x.v))+'</span>'+(x.extra||'')+'</'+(x.attr?'button':'div')+'>'}).join('')+'</div>'}

/* ---------------------------------------------------- HOY */
function datosHoy(){
  var c24=ventana(24),p24=ventana(24,24);
  var porCat=function(rs){var o={};rs.forEach(function(r){o[r.cat]=(o[r.cat]||0)+1});return o};
  var a=porCat(c24),b=porCat(p24),sube=null;
  temasActivos().forEach(function(t){var x=a[t]||0,y=b[t]||0;if(x<8)return;var p=y?(x-y)/y*100:100;if(!sube||p>sube.pct)sube={t:t,n:x,pct:p}});
  var da=aggDep(c24),db=aggDep(p24),dep=null;
  Object.keys(da).forEach(function(k){if(!dep||da[k].n>dep.n)dep={iso:k,n:da[k].n,prev:db[k]?db[k].n:0}});
  return{c24:c24,p24:p24,sube:sube,dep:dep};
}
function fraseHoy(d,ten){
  var partes=[];
  if(ten){partes.push('Tensión <b style="color:'+EST_COL[ten.est]+'">'+ten.est.toLowerCase()+'</b> ('+ten.v+' de 100)')}
  if(d.sube&&d.sube.pct>=10)partes.push('<b style="color:'+COL[d.sube.t]+'">'+esc(d.sube.t)+'</b> sube '+pctTxt(d.sube.pct)+' frente a las 24 horas anteriores');
  if(d.dep&&d.dep.n>=5)partes.push('la región con más noticias es <b>'+esc(nomDep(d.dep.iso))+'</b>');
  if(!partes.length)return'Hoy hay '+fN(d.c24.length)+' noticias en tus temas y nada se sale de lo normal.';
  var s=fin_(partes.join('; '));return s.charAt(0).toUpperCase()+s.slice(1);
}
function tensionHoy(){
  var p=P();if(!p||!p.tension.length)return null;var t=p.tension,u=t[t.length-1],v=Math.round(u[1]);
  var prev=prom(ult(t.map(function(x){return x[1]}),7,t.length-1));
  return{f:u[0],v:v,est:estadoDe(v),prev:prev,z:[u[2],u[3],u[4]]};
}
function picosLista(){
  var p=P();if(!p||!p.picos)return[];
  return p.picos.split(';').map(function(s){s=s.trim();var m=/^(.*)\s([+−-]?\d+)%$/.exec(s);if(!m)return null;var k=m[1].trim(),v=Number(m[2].replace('−','-'));
    var tipo=/^CO-/.test(k)?'depto':'tema';if(tipo==='tema'&&S.f.cats.indexOf(k)<0)return null;return{k:k,nom:tipo==='depto'?nomDep(k):k,v:v,tipo:tipo}}).filter(Boolean).slice(0,4);
}
VISTAS.hoy=function(X){
  cargarPred();
  var d=datosHoy(),ten=tensionHoy(),n=d.c24.length,np=d.p24.length,cam=np?(n-np)/np*100:NaN;
  var pt=pronDe('indice','Tensión'),tser=P()?P().tension:[];
  var k1=kpi('Noticias · últimas 24 h',fN(n),flecha(cam)+' '+pctTxt(cam)+' frente a las 24 h anteriores','Noticias de tus temas publicadas en las últimas 24 horas, según el radar en vivo.');
  var k2=ten?kpi('Tensión del país',ten.v+'<small>/100</small>','<span style="color:'+EST_COL[ten.est]+';font-weight:700">'+ten.est+'</span> · ayer '+fechaDM(ten.f),'50 es un día normal frente a las cuatro semanas anteriores. Sube con más noticias de seguridad, más noticias graves y más volumen.',EST_COL[ten.est]):kpi('Tensión del país','—','preparando el histórico');
  var k3=d.sube?kpi('Lo que más sube',esc(d.sube.t),flecha(d.sube.pct)+' '+pctTxt(d.sube.pct)+' · '+fN(d.sube.n)+' noticias','El tema con mayor aumento frente a las 24 horas anteriores, entre los que tienen al menos 8 noticias.',COL[d.sube.t]):kpi('Lo que más sube','—','sin cambios fuertes');
  var k4=d.dep?kpi('Región más activa',esc(nomDep(d.dep.iso)),fN(d.dep.n)+' noticias · '+(d.dep.prev?flecha((d.dep.n-d.dep.prev)/d.dep.prev*100)+' '+pctTxt((d.dep.n-d.dep.prev)/d.dep.prev*100):'nueva hoy'),'El departamento con más noticias en las últimas 24 horas.'):kpi('Región más activa','—','sin noticias regionales');
  var graf=tser.length>7&&pt?'<div class="p c8"><h3>Tensión: últimos '+fN(Math.min(rangoN(),tser.length))+' días y próximos 7<span class="sub">'+selRango()+' '+ayuda('Línea continua: lo que pasó. Línea punteada y franja: lo que se espera, con el rango donde suele caer. Elige cuántos días ver; el histórico crece solo cada día.')+'</span></h3>'+
     reg('ht',0,250,function(c,w,hh,T){var r=ult(tser,rangoN());return dPron(c,w,hh,T,{real:r.map(function(x){return x[1]}),fechas:r.map(function(x){return x[0]}),fut:pt.futuro,min:0,max:100,col:'#E2AE63',zonas:[[60,75,'#FB923C'],[75,100,'#C9654F']]})})+
     '<div class="v3nota">'+(ten?'Ayer fue '+ten.est.toLowerCase()+': '+EXPL_EST[ten.est]+'. ':'')+'El pronóstico a un día cayó dentro del rango '+fN(pt.rango)+' % de las veces en las últimas 4 semanas.</div></div>'
     :'<div class="p c8">'+sinHist().replace('class="p v3vacio"','class="v3vacio"')+'</div>';
  var pic=picosLista();
  var matriz='<div class="p '+(pic.length?'c7':'c12')+'"><h3>Riesgo por tema y nivel<span class="sub">'+ayuda('Los temas con más noticias en las últimas 24 horas y cuántas hay de cada nivel, de 1 (informativa) a 5 (crítica). Entre más a la derecha y más intenso el color, más riesgo.')+'</span></h3>'+matrizRiesgo(d.c24,8)+'</div>';
  var cambios=pic.length?'<div class="p c5"><h3>Lo que se salió de lo normal ayer'+'<span class="sub">frente a lo esperado</span></h3><div class="v3chips">'+pic.map(function(x){var col=x.tipo==='tema'?COL[x.k]:'var(--acc)';return'<button type="button" class="v3chip" '+(x.tipo==='tema'?'data-v3t="'+esc(x.k)+'"':'data-v3d="'+esc(x.k)+'"')+' style="--c:'+col+'"><i></i><b>'+esc(x.nom)+'</b> '+(x.v>0?'▲':'▼')+' '+pctTxt(x.v)+'</button>'}).join('')+'</div></div>':'';
  var per=DEMO&&typeof abrirPerfil==='function'?' <button type="button" class="v3per" data-perfil="1">Personalizar mi radar</button>':'';
  return frase(fraseHoy(d,ten)+per,'Corte '+hhmm(now())+' · '+fechaLarga(now()))+
   '<div class="v3ks">'+k1+k2+k3+k4+'</div>'+
   '<div class="grid st">'+graf+'<div class="p c4"><h3>Lo más grave hoy<span class="sub">últimas 24 h</span></h3><div class="scrl" style="max-height:300px">'+titularesHTML(titulares(d.c24,5),true)+'</div><a href="#" class="v3mas" data-ir="noticias">Ver todas las noticias →</a></div></div>'+
   '<div class="grid st">'+matriz+cambios+'</div>';
};

/* ---------------------------------------------------- TENDENCIAS Y PRONÓSTICO */
var DSEM=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],DSEMC=['D','L','M','M','J','V','S'];
function diaDe(iso){var p=String(iso).split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay()}
function diaTxt(iso){return DSEM[diaDe(iso)]+' '+fechaDM(iso)}
/* Nivel de confianza en palabras, a partir del acierto del rango y del error típico medidos en 4 semanas. */
function confianza(pr){var r=pr.rango||0,e=pr.error||0;
  if(r>=75&&e<=20)return{n:'Alta',c:'#7E9F78'};if(r>=60&&e<=30)return{n:'Media',c:'#E2AE63'};return{n:'Baja',c:'#C9654F'}}
var MOD_NOM={'Holt-Winters semanal':'tendencia con patrón semanal','Promedio 7 días':'promedio de la última semana','Semana anterior':'repetir la semana anterior'};
/* Resumen de un foco, o de todos sumados (clave "__todos"). */
function resumenFoco(t,temas){
  var p=P(),n=p.fechas.length,claves=t==='__todos'?temas:[t];
  var ss=claves.map(function(k){return serieDe(S.tTipo||'tema',k)}).filter(Boolean),prs=claves.map(function(k){return pronDe(S.tTipo||'tema',k)}).filter(Boolean);
  if(!ss.length||!prs.length)return null;
  var v=p.fechas.map(function(_,i){return suma(ss.map(function(s){return s.v[i]||0}))}),
      g=p.fechas.map(function(_,i){return suma(ss.map(function(s){return(s.g&&s.g[i])||0}))}),
      tt=p.fechas.map(function(_,i){var tv=suma(ss.map(function(s){return s.v[i]||0}));return tv?suma(ss.map(function(s){return(s.t[i]||0)*(s.v[i]||0)}))/tv:0});
  var fut=prs[0].futuro.map(function(f,k){return[f[0],suma(prs.map(function(x){return x.futuro[k]?x.futuro[k][1]:0})),suma(prs.map(function(x){return x.futuro[k]?x.futuro[k][2]:0})),suma(prs.map(function(x){return x.futuro[k]?x.futuro[k][3]:0}))]});
  var sem=suma(ult(v,7)),prox=suma(fut.map(function(f){return f[1]})),semPrev=suma(ult(v,7,n-7));
  var v28=suma(ult(v,28)),g28=suma(ult(g,28)),tasaG=v28?g28/v28:0,gSem=suma(ult(g,7));
  var pico=fut.reduce(function(a,f){return!a||f[1]>a[1]?f:a},null);
  // Error y acierto: promedio ponderado por volumen de cada foco.
  var pesos=prs.map(function(x,k){return suma(ult(ss[k]?ss[k].v:[],28))||1}),tp=suma(pesos);
  var err=suma(prs.map(function(x,k){return x.error*pesos[k]}))/tp,ran=suma(prs.map(function(x,k){return x.rango*pesos[k]}))/tp;
  // Patrón semanal de las últimas 8 semanas.
  var dias=[0,0,0,0,0,0,0],cn=[0,0,0,0,0,0,0];ult(p.fechas,56).forEach(function(f,k){var i=n-Math.min(56,n)+k,d=diaDe(f);dias[d]+=v[i];cn[d]++});
  var patron=dias.map(function(x,d){return cn[d]?x/cn[d]:0});
  return{t:t,v:v,g:g,tt:tt,fut:fut,sem:sem,prox:prox,pct:sem?(prox-sem)/sem*100:0,pctPrev:semPrev?(sem-semPrev)/semPrev*100:NaN,
    gSem:gSem,gFut:prox*tasaG,pico:pico,conf:confianza({rango:ran,error:err}),err:err,ran:ran,modelo:t==='__todos'?'':prs[0].modelo,patron:patron};
}
VISTAS.tendencias=function(X){
  cargarPred();if(!P())return frase('Las tendencias y el pronóstico aparecen cuando termine la carga del histórico.')+sinHist();
  var p=P(),temas=temasTend(),esG=S.tTipo==='grupo';
  if(!S.tSel||(S.tSel!=='__todos'&&temas.indexOf(S.tSel)<0))S.tSel='__todos';
  var rs=temas.map(function(t){return resumenFoco(t,temas)}).filter(Boolean),tot=resumenFoco('__todos',temas);
  if(!tot||!rs.length)return frase('Aún no hay pronóstico para tus temas.')+sinHist();
  // Frase principal con cifras concretas.
  var sube=rs.slice().sort(function(a,b){return b.pct-a.pct})[0],baja=rs.slice().sort(function(a,b){return a.pct-b.pct})[0],
      grave=rs.slice().sort(function(a,b){return b.gFut-a.gFut})[0];
  var fr='La próxima semana se esperan cerca de <b>'+fN(tot.prox)+'</b> noticias en tus temas, '+(Math.abs(tot.pct)<1?'casi las mismas que esta semana':pctTxt(tot.pct)+' frente a esta semana')+'. '+
    (sube.pct>=3?'<b style="color:'+colDe(sube.t)+'">'+esc(sube.t)+'</b> es el que más sube ('+pctTxt(sube.pct)+')':'Ningún tema sube más de 3 %')+
    (baja.pct<=-3?' y <b style="color:'+colDe(baja.t)+'">'+esc(baja.t)+'</b> el que más baja ('+pctTxt(baja.pct)+')':'')+'. '+
    'El día más cargado sería el <b>'+diaTxt(tot.pico[0])+'</b>, y se esperan unas <b>'+fN(tot.gFut)+'</b> noticias graves, sobre todo de <b style="color:'+colDe(grave.t)+'">'+esc(grave.t)+'</b>.';
  // Tabla resumen por foco.
  var fila=function(r,nom,col){var on=S.tSel===r.t;
    return'<tr class="'+(on?'on':'')+(r.t==='__todos'?' tot':'')+'" data-v3t="'+esc(r.t)+'" tabindex="0">'+
      '<td class="f"><span class="dot" style="--c:'+col+'"></span>'+esc(nom)+'</td>'+
      '<td class="sp">'+reg('ts'+(r.t==='__todos'?'x':temas.indexOf(r.t)),0,30,function(cc,w,hh,T){dPron(cc,w,hh,T,{real:ult(r.v,21),fut:r.fut.map(function(f){return[f[0],f[1],f[2],f[3]]}),col:col,mini:true})})+'</td>'+
      '<td class="n sem" data-l="Esta semana">'+fN(r.sem)+'</td><td class="n prox" data-l="Próxima semana"><b>'+fN(r.prox)+'</b></td>'+
      '<td class="n cam" data-l="Cambio">'+flecha(r.pct)+' '+pctTxt(r.pct)+'</td>'+
      '<td class="dia" data-l="Día más cargado">'+diaTxt(r.pico[0])+'</td>'+
      '<td class="n gr" data-l="Graves">'+fN(r.gSem)+' → <b>'+fN(r.gFut)+'</b></td>'+
      '<td class="cf" data-l="Confianza"><span class="v3pill" style="--p:'+r.conf.c+'">'+r.conf.n+'</span></td></tr>'};
  var tabla='<div class="p v3tab"><h3>Resumen por '+(esG?'grupo':'tema')+'<span class="sub">toca una fila para ver su detalle '+ayuda('Esta semana: noticias de los últimos 7 días completos. Próxima semana: lo que espera el modelo para los 7 días siguientes. Graves: noticias de nivel 4 o 5, esta semana y lo esperado. Confianza: qué tanto acertó el pronóstico en las últimas 4 semanas.')+'</span></h3>'+
    '<div class="v3tw"><table class="v3t"><thead><tr><th>'+(esG?'Grupo':'Tema')+'</th><th>Últimas 3 semanas y próxima</th><th class="n">Esta semana</th><th class="n">Próxima semana</th><th class="n">Cambio</th><th>Día más cargado</th><th class="n">Graves</th><th>Confianza</th></tr></thead><tbody>'+
    fila(tot,'Todos tus temas','#E9B872')+rs.map(function(r){return fila(r,r.t,colDe(r.t))}).join('')+'</tbody></table></div></div>';
  // Selector de foco y detalle.
  var sel=S.tSel==='__todos'?tot:(rs.filter(function(r){return r.t===S.tSel})[0]||tot),nomSel=sel.t==='__todos'?'Todos tus temas':sel.t,colSel=sel.t==='__todos'?'#E9B872':colDe(sel.t);
  var chips='<div class="v3fsel" role="group" aria-label="Elegir foco"><span class="lb">Ver '+(esG?'grupo':'tema')+':</span><button type="button" data-v3t="__todos" class="'+(sel.t==='__todos'?'on':'')+'" style="--c:#E9B872"><i></i>Todos</button>'+rs.map(function(r){return'<button type="button" data-v3t="'+esc(r.t)+'" class="'+(sel.t===r.t?'on':'')+'" style="--c:'+colDe(r.t)+'"><i></i>'+esc(corto(r.t))+'</button>'}).join('')+'</div>';
  var modo=sel.t==='__todos'?'v':S.tModo,todo=modo==='t'?sel.tt:sel.v,N=rangoN(),ini=todo.length-Math.min(N,todo.length),vals=todo.slice(ini),fe=p.fechas.slice(ini);
  var picos=[];if(modo==='v'){for(var i=Math.max(14,ini);i<todo.length;i++){var b=todo.slice(i-14,i),mu=prom(b),sd=Math.sqrt(prom(b.map(function(x){return(x-mu)*(x-mu)})));if(sd>0&&(todo[i]-mu)/sd>=2.5)picos.push(i-ini)}}
  var rr=resumenRango(sel.v,p.fechas);
  var det='<div class="p c8 v9det"><h3><span style="color:'+colSel+'">●</span> '+esc(nomSel)+' · '+(modo==='t'?'tono de las noticias':'noticias por día')+
      '<span class="sub">'+selRango()+(sel.t==='__todos'?'':' <span class="seg v3seg"><button type="button" data-v3m="v" class="'+(modo==='v'?'on':'')+'">Volumen</button><button type="button" data-v3m="t" class="'+(modo==='t'?'on':'')+'">Tono</button></span>')+'</span></h3>'+
      reg('tg',0,300,function(cc,w,hh,T){var o={real:vals,fechas:fe,col:colSel,picos:picos};if(modo==='v')o.fut=sel.fut;else{var mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);o.min=Math.floor(mn-.5);o.max=Math.ceil(mx+.5)}return dPron(cc,w,hh,T,o)})+
      '<div class="v3res"><div><b>'+fN(rr.tot)+'</b><span>noticias en '+fN(rr.N)+' días</span></div><div><b>'+fN(rr.prom)+'</b><span>promedio por día</span></div><div><b>'+fN(rr.max)+'</b><span>día más alto · '+fechaDM(rr.fmax)+'</span></div><div><b>'+(isFinite(rr.pct)?flecha(rr.pct)+' '+pctTxt(rr.pct):'—')+'</b><span>'+(isFinite(rr.pct)?'frente a los '+fN(rr.N)+' días anteriores':'aún no hay '+fN(rr.N)+' días anteriores para comparar')+'</span></div></div>'+
      '<div class="v3nota">'+(modo==='t'?'El tono sale de las palabras de cada titular: más abajo de cero es más negativo.':'Línea continua: lo que pasó. Línea punteada: lo esperado. Franja: donde suele caer el dato real. Puntos naranja: días fuera de lo normal.')+'</div></div>';
  // Panel de confianza en palabras simples y patrón semanal.
  var pm=Math.max.apply(null,sel.patron)||1,orden=[1,2,3,4,5,6,0],alto=orden.reduce(function(a,d){return sel.patron[d]>sel.patron[a]?d:a},1),bajo=orden.reduce(function(a,d){return sel.patron[d]<sel.patron[a]?d:a},1);
  var conf='<div class="p c4 v9conf"><h3>¿Se puede confiar en este pronóstico?</h3>'+
    '<div class="v3cf"><span class="v3pill xl" style="--p:'+sel.conf.c+'">Confianza '+sel.conf.n.toLowerCase()+'</span></div>'+
    '<ul class="v3cl"><li>En <b>'+fN(Math.round(sel.ran/10))+' de cada 10 días</b> de las últimas 4 semanas, el número real quedó dentro de la franja.</li>'+
    '<li>Cuando falla, suele desviarse unas <b>'+fN(Math.round(sel.err))+' noticias de cada 100</b>.</li>'+
    (sel.modelo?'<li>Método que mejor funcionó para este foco: <b>'+esc(MOD_NOM[sel.modelo]||sel.modelo)+'</b>.</li>':'<li>El total suma el pronóstico de cada foco.</li>')+'</ul>'+
    '<h4 class="v3h4">Así se reparte la semana</h4><div class="v3wk">'+orden.map(function(d){return'<div class="'+(d===alto?'hi':'')+'"><i style="height:'+Math.max(6,sel.patron[d]/pm*100).toFixed(0)+'%;background:'+colSel+'"></i><span>'+DSEMC[d]+'</span></div>'}).join('')+'</div>'+
    '<p class="v3nota">Los <b>'+DSEM[alto]+'</b> suelen tener '+pctTxt(sel.patron[bajo]?(sel.patron[alto]-sel.patron[bajo])/sel.patron[bajo]*100:0).replace('+','')+' más noticias que los <b>'+DSEM[bajo]+'</b>.</p></div>';
  return frase(fr,'Histórico diario de Google Noticias con fuentes verificadas · '+fN(p.fechas.length)+' días guardados · último día completo '+fechaDM(p.fechas[p.fechas.length-1]))+
   tabla+chips+'<div class="grid st">'+det+conf+'</div>'+
   '<details class="p v3met"><summary>¿Cómo se calcula?</summary><ul>'+
   '<li><b>Fuente.</b> Las mismas búsquedas del radar en vivo, pedidas a Google Noticias día por día y solo de medios verificados. Cada día se cuenta cuántas noticias tiene cada tema y cada departamento, cuántas son graves y su tono.</li>'+
   '<li><b>Pronóstico.</b> Se prueban tres métodos: repetir la semana anterior, el promedio de la última semana y una tendencia con patrón semanal. Gana el que menos se equivocó en las últimas 4 semanas.</li>'+
   '<li><b>Graves esperadas.</b> Pronóstico de noticias por la proporción de noticias graves de las últimas 4 semanas en ese foco.</li>'+
   '<li><b>Franja.</b> Es donde cayó el dato real 8 de cada 10 veces en esa prueba. Sale de los errores medidos, no de un supuesto.</li>'+
   '<li><b>Histórico.</b> Arranca con 60 días y cada mañana suma el día anterior. Se guarda hasta un año y un mes.</li>'+
   '<li><b>Tensión.</b> 50 + 12,5 × (0,5 × seguridad + 0,3 × proporción de noticias graves + 0,2 × volumen), cada parte medida contra las 4 semanas anteriores. 50 es un día normal.</li></ul></details>';
};

document.addEventListener('keydown',function(e){if(e.key!=='Enter')return;var r=e.target.closest&&e.target.closest('tr[data-v3t]');if(r){e.preventDefault();r.click()}});
/* ---------------------------------------------------- TERRITORIO */
VISTAS.territorio=function(X){
  cargarPred();
  // En esta vista el departamento elegido es una selección, no un filtro: el mapa siempre muestra todo el país.
  var cur=X.cur;if(S.f.dep){S.tDep=S.f.dep;S.f.dep=null;cur=ventana(S.f.h)}
  var ag=aggDep(cur),tot=0;Object.keys(ag).forEach(function(k){tot+=ag[k].n});
  var rk=Object.keys(ag).map(function(k){var cs=cambioSemana('depto',k),dv=desvioAyer('depto',k);return{iso:k,n:ag[k].n,a4:ag[k].a4,cs:cs,dv:dv}}).sort(function(a,b){return b.n-a.n});
  var sel=S.tDep&&ag[S.tDep]?S.tDep:(rk[0]&&rk[0].iso);
  var fr;
  if(rk.length){var t0=rk[0],sh=tot?t0.n/tot*100:0,dv=t0.dv;
    fr='<b>'+esc(nomDep(t0.iso))+'</b>'+(/\.$/.test(nomDep(t0.iso))?'':'')+' concentra el '+fN(sh)+' % de las noticias regionales'+(dv&&Math.abs(dv.pct)>=15?', '+(dv.pct>0?'por encima':'por debajo')+' de lo normal ('+pctTxt(dv.pct)+' ayer)':'')+'.';
    var al=rk.filter(function(x){return x.dv&&x.dv.fuera&&x.dv.pct>=25&&x.iso!==t0.iso})[0];
    if(al)fr+=' También sube <b>'+esc(nomDep(al.iso))+'</b> ('+pctTxt(al.dv.pct)+').';
  }else fr='No hay noticias regionales en el periodo y los filtros elegidos.';
  // Todos los departamentos, también los que no tienen noticias en el periodo.
  var todos=rk.concat(Object.keys(DEPTO).filter(function(k){return!ag[k]}).sort(function(x,y){return DEPTO[x].localeCompare(DEPTO[y])}).map(function(k){return{iso:k,n:0,dv:desvioAyer('depto',k)}}));
  var conN=rk.length;
  var lista='<div class="scrl v3dl">'+barras(todos.map(function(x){var p=x.dv?x.dv.pct:NaN;return{l:nomDep(x.iso),v:x.n,on:x.iso===sel,attr:'data-v3d="'+x.iso+'"'+(x.n?'':' data-cero="1"'),extra:'<span class="t">'+(x.n?(x.dv?flecha(p)+' '+pctTxt(p):''):'sin noticias')+'</span>'}}))+'</div>';
  var ficha='';
  if(sel){var rs=cur.filter(function(r){return r.iso===sel}),ct=top(cnt(rs,function(r){return r.cat}),7),s=serieDe('depto',sel),pr=pronDe('depto',sel);
    ficha='<div class="p c5"><h3>'+esc(nomDep(sel))+'<span class="sub">'+fN(rs.length)+' noticias en el periodo</span></h3>'+
     barras(ct.map(function(x){return{l:corto(x[0]),v:x[1],c:COL[x[0]]}}))+
     (s&&pr?'<h4 class="v3h4">Últimos '+fN(rangoN())+' días y próximos 7 '+selRango()+'</h4>'+reg('tdp',0,150,function(c,w,hh,T){var N=rangoN();return dPron(c,w,hh,T,{real:ult(s.v,N),fechas:ult(P().fechas,N),fut:pr.futuro})}):'')+
     '</div>';}
  return frase(fr,cap(periodoTxt(S.f.h))+' · el color del mapa muestra cuántas noticias y qué tan graves')+
   '<div class="grid st"><div class="p c7"><h3>Mapa de noticias<span class="sub">clic en un departamento</span></h3>'+reg('tm',0,(window.innerWidth<760?400:560),function(c,w,hh,T){return dMap(c,w,hh,T,ag,aggCiu(cur),sel)},TD)+'</div>'+
   '<div class="p c5 v3dep"><h3>Los '+Object.keys(DEPTO).length+' departamentos<span class="sub">'+fN(conN)+' con noticias '+ayuda('Ordenados por número de noticias en el periodo. La flecha compara el último día completo con lo que esperaba el modelo para ese departamento.')+'</span></h3>'+lista+'</div></div>'+
   (ficha?'<div class="grid st">'+ficha+(function(){var todas=cur.filter(function(r){return r.iso===sel}),ls=titulares(todas,6);return'<div class="p c7"><h3>Noticias de '+esc(nomDep(sel))+'<span class="sub">primero las más graves</span></h3>'+titularesHTML(ls,true)+(todas.length>ls.length?'<a href="#" class="v3mas" data-v5dep="'+sel+'">Ver las '+fN(todas.length)+' noticias de '+esc(nomDep(sel))+' →</a>':'')+'</div>'})()+'</div>':'');
};

/* ---------------------------------------------------- NOTICIAS */
var _vNot3=VISTAS.noticias;
VISTAS.noticias=function(X){
  var cur=X.cur,g=cur.filter(function(r){return r.crit>=4}).length;
  return frase(fN(cur.length)+' noticias en '+periodoTxt(S.f.h)+', '+fN(g)+' de ellas graves o muy graves.','Usa los filtros de arriba para buscar por tema, nivel, lugar o palabra.')+_vNot3.apply(this,arguments);
};

/* Nombres anteriores: cualquier enlace viejo cae en la vista nueva que lo reemplaza. */
VISTAS.panorama=VISTAS.hoy;VISTAS.indicadores=VISTAS.hoy;VISTAS.kpis=VISTAS.hoy;
VISTAS.region=VISTAS.territorio;VISTAS.geografia=VISTAS.territorio;VISTAS.mapas=VISTAS.territorio;
VISTAS.riesgo=VISTAS.noticias;

/* Navegación inferior en celular: las cuatro vistas, sin menú "Más". */
function bnav(){
  if(document.getElementById('bnav'))return;
  var ic=function(k){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ICO[k]||(k==='secopfir'?'<path d="M6 3h9l4 4v14H6z"/><path d="m9 14 2 2 4-5"/>':ICO.panorama))+'</svg>'};
  var cortos={hoy:'Gráficos',resumen:'Resúmenes',secop:'SECOP',secopres:'Res. SECOP',tendencias:'Tendencias',territorio:'Territorio',noticias:'Noticias',accesos:'Accesos'};
  document.body.insertAdjacentHTML('beforeend','<nav class="bnav" id="bnav" aria-label="Secciones">'+TABS.map(function(t){return'<button data-tab="'+t[0]+'">'+ic(t[0])+'<span>'+cortos[t[0]]+'</span></button>'}).join('')+'</nav><div class="hoja-mas" id="hmas"></div><div class="velo-m" id="velom"></div>');
}
function marcarBnav(){$$('#bnav [data-tab]').forEach(function(b){b.classList.toggle('on',b.dataset.tab===S.vista)})}

/* Clics propios de las vistas nuevas. */
document.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var a=t.closest('[data-v3t]');if(a){e.preventDefault();S.tSel=a.dataset.v3t;if(S.vista!=='tendencias'){S.vista='tendencias';window.scrollTo(0,0)}pintar();var dd=document.querySelector('.v3fsel');if(dd&&a.tagName==='TR')dd.scrollIntoView({behavior:'smooth',block:'start'});return}
  var d=t.closest('[data-v3d]');if(d){e.preventDefault();S.tDep=d.dataset.v3d;if(S.vista!=='territorio'){S.vista='territorio';window.scrollTo(0,0)}pintar();return}
  var m=t.closest('[data-v3m]');if(m){e.preventDefault();S.tModo=m.dataset.v3m;pintar();return}
  var rg=t.closest('[data-v3r]');if(rg){e.preventDefault();S.rango=Number(rg.dataset.v3r)||0;try{localStorage.setItem('rc_rango',String(S.rango))}catch(x){}pintar();return}
},true);
setInterval(function(){if(!document.hidden)cargarPred()},10*60e3);
