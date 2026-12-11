/* ====================== v2: lenguaje, orden y nuevas vistas ====================== */
EXPLICA_NIVEL={
  'Calma':'la agenda informativa es de rutina, sin hechos de alto impacto',
  'Atención':'hay temas que conviene monitorear, sin señales de alarma',
  'Tensión':'se acumulan hechos de impacto que requieren seguimiento',
  'Alta tensión':'predominan los hechos de alto impacto y se recomienda seguimiento cercano',
  'Crítico':'la agenda está dominada por hechos graves, con un patrón propio de una crisis'
};
NIVEL_SIMPLE=['','informativa','de impacto bajo','de impacto medio','de impacto alto','de impacto máximo'];
var NIVEL_CORTO=['','Informativa','Bajo','Medio','Alto','Máximo'];
function tonoTxt(n){return n<=-25?'predominantemente negativo':n<-8?'moderadamente negativo':n>=25?'predominantemente positivo':n>8?'moderadamente positivo':'equilibrado'}
function tonoCorto(n){return n<=-25?'muy negativo':n<-8?'negativo':n>=25?'muy positivo':n>8?'positivo':'equilibrado'}
function pct(a,b){return b?fN(a/b*100)+'%':'0%'}

/* ---------- resumen ---------- */
function analisis(X){
  var m=X.m,mp=X.mp,h=S.f.h,cur=X.cur,prv=X.prv,uno=S.f.cats.length===1,b=etqPulso(m.pulso),R={frase:'',puntos:[],focos:[],secciones:[]};
  R.vig=riesgos(cur,h).slice(0,2);var usd=[];R.vig.forEach(function(r){r.tq=vigilarTxt(cur.filter(function(q){return q.cat===r.cat&&q.sub===r.s}),usd)});
  if(!m.n){R.frase='No hay noticias con los filtros elegidos en '+periodoTxt(h)+'. Amplía el periodo o quita algún filtro.';return R}
  var d=delta(m.n,mp.n),dtx=d===null?'':Math.abs(d)<3?', un volumen similar al del periodo anterior':', '+fN(Math.abs(d))+'% '+(d>0?'más':'menos')+' que en el periodo anterior';
  var dp=top(m.dep,3).map(function(x){return DEPTO[x[0]]});
  var ult=cur.filter(function(r){return r.crit>=5}).sort(function(a,c){return c.ts-a.ts})[0];
  var tono={l:'Tono de la cobertura',t:'<b>'+cap(tonoTxt(m.nss))+'</b>. El '+pct(m.neg,m.n)+' de las noticias es desfavorable y el '+pct(m.pos,m.n)+', favorable.'};
  if(!uno){
    var act=X.fc.filter(function(f){return S.f.cats.indexOf(f.cat)>=0&&f.m.n}),pt=act.slice().sort(function(a,c){return c.m.pulso-a.m.pulso||c.m.n-a.m.n});
    var crece=act.filter(function(f){return f.m.n>=5&&f.d!==null&&f.d>=10}).sort(function(a,c){return c.d-a.d})[0],f0=pt[0];
    R.frase='Se registraron <b>'+fN(m.n)+' noticias</b> en '+periodoTxt(h)+dtx+'. El nivel de tensión está en <b>'+m.pulso+' de 100 ('+b[2]+')</b>: '+EXPLICA_NIVEL[b[2]]+'.';
    if(f0)R.puntos.push({l:'Foco de mayor tensión',t:'<b>'+f0.cat+'</b> ('+f0.m.pulso+'/100). El '+pct(f0.m.a4,f0.m.n)+' de sus noticias es de impacto alto o máximo'+(f0.sub[0]?', sobre todo en <b>'+f0.sub[0][0]+'</b>':'')+'.'});
    if(crece)R.puntos.push({l:'Mayor crecimiento',t:'<b>'+crece.cat+'</b> aumentó '+fN(crece.d)+'% su cobertura frente al periodo anterior.'});
    R.puntos.push({l:'Hechos de impacto máximo',t:'<b>'+fN(m.c5)+'</b> noticias de nivel 5'+(mp.n?(m.c5>mp.c5?', por encima de las '+fN(mp.c5)+' del periodo anterior':m.c5<mp.c5?', por debajo de las '+fN(mp.c5)+' del periodo anterior':', igual que en el periodo anterior'):'')+'.'});
    if(ult){var pqU=porQue(ult),lug=(ult.ciu&&ult.ciu!=='Sin ciudad')?' en <b>'+esc(ult.ciu)+'</b>':'';
      R.puntos.push({l:'Hecho grave más reciente',t:'«'+esc(ult.t)+'»<span class="ulx">Publicado por '+esc(ult.src)+lug+' a las '+hhmm(ult.ts)+' ('+haceTxt(ult.ts)+'). Motivo: '+pqU.mot+'. Foco: '+ult.cat+'.</span>'});}
    if(dp.length)R.puntos.push({l:'Concentración territorial',t:'La cobertura regional se concentra en '+lugaresTxt(dp)+'.'});
    R.puntos.push(tono);
    return R;
  }
  var cat=S.f.cats[0],tot=(function(){var a=now()-h*H,cs=S.f.cats;S.f.cats=CATS.slice();var n=S.rows.filter(function(r){return r.ts>a&&pasa(r)}).length;S.f.cats=cs;return n})()||m.n;
  R.frase='<b>'+cat+'</b> registró <b>'+fN(m.n)+' noticias</b> en '+periodoTxt(h)+dtx+', el '+pct(m.n,tot)+' de toda la cobertura. Su nivel de tensión está en <b>'+m.pulso+' de 100 ('+b[2]+')</b>: '+EXPLICA_NIVEL[b[2]]+'.';
  var subs=top(cnt(cur,function(r){return r.sub})).filter(function(x){return x[0]!=='Otros temas'}).slice(0,3),sp=cnt(prv,function(r){return r.sub});
  subs.forEach(function(s,i){var pv=sp[s[0]]||0,dd=pv?delta(s[1],pv):null,ej=cur.filter(function(r){return r.sub===s[0]}).sort(function(a,c){return c.crit-a.crit||c.ts-a.ts})[0];
    R.puntos.push({l:i?'Tema relevante':'Tema principal',t:'<b>'+s[0]+'</b>: '+fN(s[1])+' noticias ('+pct(s[1],m.n)+')'+(dd!==null&&Math.abs(dd)>=10?', '+(dd>0?'+':'−')+fN(Math.abs(dd))+'% frente al periodo anterior':'')+(ej?'. Destacada: «'+esc(ej.t)+'»':'')+'.'})});
  R.puntos.push({l:'Nivel de impacto',t:'<b>'+fN(m.c5)+'</b> de impacto máximo y <b>'+fN(m.a4-m.c5)+'</b> de impacto alto. Impacto promedio: '+f1(m.avg)+' de 5.'});
  if(dp.length)R.puntos.push({l:'Dónde ocurre',t:lugaresTxt(dp)+' concentran la cobertura regional.'});
  R.puntos.push(tono);
  return R;
}
function resumenHTML(R,hoja){
  var h='<p class="frase">'+R.frase+'</p>';
  if(R.puntos.length)h+='<div class="hall">'+R.puntos.map(function(p){return'<div class="hi"><span>'+p.l+'</span><p>'+p.t+'</p></div>'}).join('')+'</div>';
  if(!hoja&&R.vig&&R.vig.length)h+='<div class="vig"><span>Qué vigilar</span>'+R.vig.map(function(r){return'<div><i class="zb" style="--z:'+ZONAS[r.z][1]+'">'+ZONAS[r.z][0]+'</i><b>'+esc(r.s)+'</b><em>'+esc(r.tq||GUIA[r.s]||'')+'</em></div>'}).join('')+'</div>';
  return h;
}

/* ---------- guía rápida ---------- */
function guiaHTML(){
  var ab=window.innerWidth>900;try{var g=localStorage.getItem('rc_guia');if(g)ab=g!=='0'}catch(e){}
  return'<details class="guia p"'+(ab?' open':'')+'><summary><b>Guía rápida</b><span>Cómo usar el tablero en cuatro pasos</span></summary><div class="pasos">'+
   [['1','Elige el periodo','Últimas 6, 12, 24 o 48 horas. Las flechas comparan con el bloque anterior de igual duración.'],
    ['2','Elige un foco','Todos los temas, o haz clic en uno para ver su resumen detallado.'],
    ['3','Lee el nivel de tensión','De 0 (calma) a 100 (crisis). Debajo verás de dónde sale el número.'],
    ['4','Revisa los titulares','Cada titular indica su nivel de impacto y la palabra que lo determinó.']].map(function(p){return'<div class="paso"><i>'+p[0]+'</i><div><b>'+p[1]+'</b><p>'+p[2]+'</p></div></div>'}).join('')+
   '<div class="paso esc2"><div><b>Escala de impacto</b><div class="esc">'+[1,2,3,4,5].map(function(l){return'<span style="--c:'+CRC[l]+'"><i></i><b>'+l+'</b> '+NIVEL_CORTO[l]+'</span>'}).join('')+'</div><a href="#" data-ir="kpis">Ver cómo se califica cada noticia →</a></div></div></div></details>';
}

/* ---------- KPIs sin icono ---------- */
function kpiHTML(X,pre,sel,cls){
  var ks=kpiDefs(X);return(sel?sel.map(function(i){return ks[i]}):ks).map(function(k,i){
    var col=k.col||accC(TD),id=(pre||'k')+i;
    return'<div class="p kpi '+(cls||'c2')+'" title="'+esc(k.info)+'"><div class="n">'+k.n+'</div><div class="q">'+k.q+'</div><div class="v">'+k.v+'<small>'+k.u+'</small></div>'+(k.s?deltaHTML(k.d,k.dir,k.abs,k.suf):'<span class="nota">'+(k.nota||'')+'</span>')+(k.s?reg(id,0,34,function(c,w,hh){dSpark(c,w,hh,TD,k.s,col)}):'')+'</div>';
  }).join('');
}
var _kpiDefs0=kpiDefs;
kpiDefs=function(X){var ks=_kpiDefs0(X);ks.forEach(function(k){
  if(k.n==='Noticias graves'){k.n='Impacto alto o máximo';k.q='Porcentaje de noticias de nivel 4 o 5.'}
  if(k.n==='Muy graves'){k.n='Impacto máximo';k.q='Noticias de nivel 5: atentados, tragedias, emergencias.'}
  if(k.n==='Gravedad promedio'){k.n='Impacto promedio';k.q='De 1 (informativa) a 5 (impacto máximo).'}
  if(k.n==='Tono'){k.u=tonoCorto(X.m.nss);k.q='Bajo cero: predominan las noticias desfavorables.'}
});return ks};

/* ---------- tarjetas de foco ---------- */
function focoCardHTML(f,pre,i,m){
  var col=COL[f.cat],d=f.d,dd=d===null?'sin base':(Math.abs(d)<3?'estable':(d>0?fN(d)+'% más':fN(Math.abs(d))+'% menos')),dcl='eq';
  var sel=S.f.cats.length===1&&S.f.cats[0]===f.cat?' sel':'',st=f.sub[0],b=etqPulso(f.m.pulso);
  return'<div class="p foco'+sel+'" data-foco="'+esc(f.cat)+'" style="--c:'+col+'"><div class="fhd"><div class="nm"><i></i>'+f.cat+'</div>'+chipNivel(f.m.pulso)+'</div>'+
   '<div class="fn"><span class="big">'+fN(f.m.n)+'</span><span class="'+dcl+'" title="Noticias comparadas con '+anteriorTxt(S.f.h)+'">'+dd+'</span></div>'+
   reg(pre+i,0,30,function(c,w,hh){dSpark(c,w,hh,TD,f.sp,col)})+
   '<dl><dt>Tema principal</dt><dd>'+(st?esc(st[0]):'Sin tema dominante')+'</dd><dt>Impacto alto o máximo</dt><dd>'+fN(f.m.a4)+' ('+pct(f.m.a4,f.m.n)+')</dd><dt>Participación</dt><dd>'+pct(f.m.n,m.n)+' del total</dd></dl></div>';
}
function subCardsHTML(X,m){
  var cat=S.f.cats[0],col=COL[cat];
  return SUBS[cat].map(function(s,i){
    var rs=X.cur.filter(function(r){return r.sub===s}),mm=M(rs,S.f.h),sp=serie(rs,S.f.h,function(b){return b.length},12);
    return'<div class="p foco" style="--c:'+col+'"><div class="fhd"><div class="nm"><i></i>'+esc(s)+'</div>'+chipNivel(mm.pulso)+'</div><div class="fn"><span class="big">'+fN(mm.n)+'</span><span class="eq">'+pct(mm.n,m.n)+' del foco</span></div>'+
     reg('sc'+i,0,30,function(c,w,hh){dSpark(c,w,hh,TD,sp,col)})+
     '<dl><dt>Impacto alto o máximo</dt><dd>'+fN(mm.a4)+' ('+pct(mm.a4,mm.n)+')</dd><dt>Impacto promedio</dt><dd>'+f1(mm.avg)+' de 5</dd><dt>Tono</dt><dd>'+tonoCorto(mm.nss)+'</dd></dl></div>'}).join('');
}

/* ---------- titulares con enlace ---------- */
function titularesHTML(lista,verLink){
  if(!lista.length)return'<div class="vacio">Sin noticias para mostrar.</div>';
  return lista.map(function(r){
    var pq=porQue(r),t=tituloMarcado(r,pq),url=r.url;
    return'<div class="tit"><div class="cr c'+r.crit+'" style="--cc:'+CRC[r.crit]+'">'+r.crit+'</div><div><div class="t">'+t+'</div><div class="pq"><b>Impacto '+NIVEL_CORTO[r.crit].toLowerCase()+'</b>: '+pq.mot+'.</div><div class="m"><span><span class="dot" style="--c:'+COL[r.cat]+'"></span>'+r.cat+'</span><span>'+esc(r.src)+'</span>'+(r.ciu&&r.ciu!=='Sin ciudad'?'<span>'+esc(r.ciu)+'</span>':r.dep&&r.dep!=='Sin departamento'?'<span>'+esc(r.dep)+'</span>':'')+'<span>'+hhmm(r.ts)+'</span>'+'<span class="tacc">'+(url?'<a class="ver" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Leer noticia ↗</a>':'')+'</span></div></div></div>';
  }).join('');
}

/* ---------- gráfico por hora del día ---------- */
function dHoras(c,w,h,T,ph){
  var L=30,Rm=8,Tp=18,Bt=22,pw=w-L-Rm,hh=h-Tp-Bt,mx=Math.max.apply(null,ph.map(function(p){return p.n}))||1,bw=pw/24,pk=ph.map(function(p){return p.n}).indexOf(mx);
  for(var g=0;g<=2;g++){var y=Tp+hh*(1-g/2);c.strokeStyle=T.grid;c.lineWidth=1;c.beginPath();c.moveTo(L,y);c.lineTo(L+pw,y);c.stroke();txt(c,String(Math.round(mx*g/2)),L-6,y,'500 10px "JetBrains Mono",monospace',T.dim,'right','middle')}
  ph.forEach(function(p,i){if(!p.n)return;var v=p.n/mx*hh,col=CRC[Math.max(1,Math.min(5,Math.round(p.avg)))];c.fillStyle=col;c.globalAlpha=i===pk?1:.82;rr(c,L+i*bw+1.5,Tp+hh-v,bw-3,v,2.5);c.fill();c.globalAlpha=1});
  txt(c,'Pico '+pad(pk)+':00',L+pk*bw+bw/2,Tp+hh-mx/mx*hh-6,'700 10.5px Inter',T.ink,'center');
  for(var k=0;k<24;k+=3)txt(c,pad(k)+'h',L+k*bw+bw/2,h-6,'500 10px "JetBrains Mono",monospace',T.dim,'center');
  return{move:function(ev,el){var rc=el.getBoundingClientRect(),i=Math.floor((ev.clientX-rc.left-L)/bw);if(i<0||i>23){tip();return}var p=ph[i];tip(ev,'<b>'+pad(i)+':00 – '+pad(i)+':59</b><br>Noticias: <b>'+p.n+'</b>'+(p.n?'<br>Impacto promedio: '+f1(p.avg)+' de 5':''))},out:tip};
}
function nivelesHTML(cur){
  var n=cur.length||1;
  return[5,4,3,2,1].map(function(l){var q=cur.filter(function(r){return r.crit===l}).length;return'<div class="nv"><span><i style="--c:'+CRC[l]+'"></i><b>'+l+'</b> '+NIVEL_CORTO[l]+'</span><div class="db"><i style="width:'+(q/n*100)+'%;background:'+CRC[l]+'"></i></div><em>'+fN(q)+' · '+pct(q,n)+'</em></div>'}).join('');
}
function leyendaGrav(){return[1,2,3,4,5].map(function(l){return'<span><span class="dot" style="--c:'+CRC[l]+'"></span>'+l+' · '+NIVEL_CORTO[l]+'</span>'}).join('')}

/* ---------- Panorama ---------- */
VISTAS.panorama=function(X){
  var cur=X.cur,m=X.m,h=S.f.h,uno=S.f.cats.length===1,R=analisis(X),grav=S.tlModo!=='foco';
  var temas=top(cnt(cur,function(r){return r.cat+'|'+r.sub}),8).map(function(x){var p=x[0].split('|');return{l:p[1],v:x[1],c:COL[p[0]]}});
  return guiaHTML()+
   '<div class="grid st"><div class="p c8 resumen"><h3>'+(uno?'Resumen ejecutivo · '+S.f.cats[0]:'Resumen ejecutivo')+'<span class="sub">'+periodoTxt(h)+' · corte '+hhmm(now())+'</span></h3>'+resumenHTML(R)+'</div>'+
   '<div class="p c4"><h3>Nivel de tensión<span class="sub">0 a 100</span></h3>'+reg('g1',0,210,function(c,w,hh,T){dGauge(c,w,hh,T,m.pulso)})+'<div class="expl">'+cap(EXPLICA_NIVEL[etqPulso(m.pulso)[2]])+'.</div><h4 class="mini">De dónde sale el '+m.pulso+'</h4>'+desgloseHTML(m)+'</div></div>'+
   '<div class="sec"><h2>'+(uno?'Temas de '+S.f.cats[0]:S.f.cats.length===CATS.length?'Los focos':(typeof esMisTemas==='function'&&esMisTemas()?'Tus '+S.f.cats.length+' focos':'Focos elegidos ('+S.f.cats.length+')'))+'</h2><span>'+(uno?'haz clic en el foco de arriba para volver a todos':'haz clic en un foco para ver su detalle')+'</span></div>'+
   '<div class="focos7'+(uno?' g5x':S.f.cats.length<CATS.length?' gn':'')+'" style="--n:'+S.f.cats.length+'">'+(uno?subCardsHTML(X,m):X.fc.filter(function(f){return S.f.cats.indexOf(f.cat)>=0}).map(function(f,i){return focoCardHTML(f,'fs',i,m)}).join(''))+'</div>'+
   '<div class="grid st"><div class="p c6"><h3>Titulares de mayor impacto<span class="sub">las noticias más graves del periodo</span></h3><div class="scrl" style="max-height:520px">'+titularesHTML(titulares(cur,8),ADMIN)+'</div>'+'</div>'+
   '<div class="p c6"><h3>¿Dónde está pasando?<span class="sub">clic en un departamento para filtrar</span></h3>'+reg('mp',0,520,function(c,w,hh,T){return dMap(c,w,hh,T,aggDep(cur),aggCiu(cur),S.f.dep)},TD)+'</div></div>'+
   '<div class="masdet"><span>¿Quieres más detalle?</span><a href="#" data-ir="tendencias">Noticias hora a hora →</a><a href="#" data-ir="indicadores">Todas las cifras →</a><a href="#" data-ir="riesgo">Temas y riesgos →</a><a href="#" data-ir="geografia">Mapa completo →</a></div>';
};

/* ---------- Matriz de riesgo 5x5 ---------- */
var ZONAS=[['Bajo','#0aac23'],['Moderado','#EAB308'],['Alto','#F97316'],['Extremo','#DC2626']];
function zona(p,i){var s=p*i;return s>=15?3:s>=10?2:s>=5?1:0}
var PROB=['','Rara vez','Improbable','Posible','Probable','Casi seguro'],IMP=['','Insignificante','Menor','Moderado','Mayor','Catastrófico'];
function riesgos(cur,h){
  var dias=Math.max(h/24,.25),o=[];
  CATS.forEach(function(cat){if(S.f.cats.indexOf(cat)<0)return;SUBS[cat].forEach(function(s){var rs=cur.filter(function(r){return r.cat===cat&&r.sub===s});if(!rs.length)return;
    var pd=rs.length/dias,p=pd>=40?5:pd>=20?4:pd>=10?3:pd>=4?2:1,avg=suma(rs.map(function(r){return r.crit}))/rs.length,a5=rs.filter(function(r){return r.crit>=4}).length/rs.length;
    var i=avg>=3.8||a5>=.6?5:avg>=3.2?4:avg>=2.6?3:avg>=2?2:1;
    o.push({cat:cat,s:s,n:rs.length,p:p,i:i,z:zona(p,i),pd:pd,avg:avg,rs:rs})})});
  return o.sort(function(a,b){return b.z-a.z||b.p*b.i-a.p*a.i||b.n-a.n});
}
function m5detHTML(rk){
  if(!S.mcel)return'<p class="nota" style="margin-top:10px">Haz clic en una casilla para ver todos sus temas.</p>';
  var pi=S.mcel.split('-'),p=+pi[0],i=+pi[1],its=rk.filter(function(r){return r.p===p&&r.i===i});if(!its.length)return'';
  return'<div class="m5det"><div class="mdh"><b>'+PROB[p]+' · '+IMP[i]+'</b><span class="zb" style="--z:'+ZONAS[zona(p,i)][1]+'">'+ZONAS[zona(p,i)][0]+'</span><button class="btn" data-mc="x" type="button">Cerrar</button></div>'+
   its.map(function(r){return'<div class="mdr"><div class="mdt"><span class="dot" style="--c:'+COL[r.cat]+'"></span><b>'+esc(r.s)+'</b><span>'+r.cat+' · '+fN(r.n)+(r.n===1?' noticia':' noticias')+' · impacto promedio '+f1(r.avg)+' de 5</span></div>'+titularesHTML(titulares(r.rs,3),ADMIN)+(r.n>3?'<a href="#" class="vmas" data-vsub="'+esc(r.cat)+'|'+esc(r.s)+'">Ver las '+fN(r.n)+' noticias de este tema →</a>':'')+'</div>'}).join('')+'</div>';
}
function matriz5HTML(rk){
  var h='<div class="m5"><div class="ylab">Impacto →</div><div class="mg">';
  for(var i=5;i>=1;i--){h+='<div class="rl">'+i+' · '+IMP[i]+'</div>';for(var p=1;p<=5;p++){var z=zona(p,i),its=rk.filter(function(r){return r.p===p&&r.i===i});
    h+='<div class="cel'+(its.length?' clk':'')+(S.mcel===p+'-'+i?' csel':'')+'" style="--z:'+ZONAS[z][1]+'"'+(its.length?' data-mc="'+p+'-'+i+'" role="button" tabindex="0" aria-label="Ver los '+its.length+' temas de esta casilla"':'')+'>'+(its.length?'<b class="cnum">'+its.length+'</b>':'')+its.slice(0,4).map(function(r){return'<span><i style="background:'+COL[r.cat]+'"></i>'+esc(tronca(r.s,18))+'</span>'}).join('')+(its.length>4?'<em>+'+(its.length-4)+' más · ver</em>':'')+'</div>'}}
  h+='<div></div>';for(var q=1;q<=5;q++)h+='<div class="cl">'+q+' · '+PROB[q]+'</div>';
  return h+'</div><div class="xlab">Probabilidad (frecuencia de noticias) →</div>'+m5detHTML(rk)+'<div class="lg2" style="margin-top:10px">'+ZONAS.map(function(z){return'<span><span class="dot" style="--c:'+z[1]+'"></span>'+z[0]+'</span>'}).join('')+'</div></div>';
}
VISTAS.riesgo=function(X){
  var cur=X.cur,h=S.f.h,rk=riesgos(cur,h),ac=top(X.m.actores,8).map(function(a){return{l:a[0],v:a[1],c:accC(TD)}}),fu=top(X.m.src,8).map(function(a){return{l:a[0],v:a[1],c:'#A78BFA'}});
  var top8=rk.slice(0,6);
  return'<div class="grid st"><div class="p c7"><h3>Matriz de riesgo · probabilidad por impacto<span class="sub">metodología 5×5</span></h3>'+matriz5HTML(rk)+
   '<p class="nota" style="margin-top:12px">Cada tema se ubica según qué tan seguido aparece en las noticias (probabilidad) y qué tan graves son esas noticias (impacto). Las zonas Bajo, Moderado, Alto y Extremo siguen la estructura de la Guía para la administración del riesgo de Función Pública (DAFP) y la norma ISO 31000. Es una lectura de la cobertura informativa, no una evaluación oficial del riesgo.</p></div>'+
   '<div class="p c5"><h3>Temas que requieren atención<span class="sub">ordenados por zona de riesgo</span></h3><table class="rk">'+top8.map(function(r){return'<tr><td><span class="zb" style="--z:'+ZONAS[r.z][1]+'">'+ZONAS[r.z][0]+'</span></td><td><b>'+esc(r.s)+'</b><small><span class="dot" style="--c:'+COL[r.cat]+'"></span>'+r.cat+' · '+fN(r.n)+' noticias · impacto '+f1(r.avg)+'</small><div class="ac">'+esc(GUIA[r.s]||'')+'</div></td></tr>'}).join('')+'</table></div></div>'+
   '<div class="grid st"><div class="p c6"><h3>Quiénes protagonizan las noticias<span class="sub">actores identificados</span></h3>'+(ac.length?reg('ac',0,ac.length*29+6,function(c,w,hh,T){dBarsH(c,w,hh,T,ac,{lw:170,rowH:29})}):'<div class="vacio">Sin actores identificados</div>')+'</div>'+
   '<div class="p c6"><h3>Medios con más publicaciones<span class="sub">los 5 primeros aportan el '+pct(X.m.top5*X.m.n,X.m.n)+'</span></h3>'+reg('fu',0,fu.length*29+6,function(c,w,hh,T){dBarsH(c,w,hh,T,fu,{lw:170,rowH:29})})+'</div></div>'+
   '<div class="grid st"><div class="p c12"><h3>Términos más repetidos<span class="sub">palabras clave de los titulares</span></h3>'+nubeHTML(S.cachePal.slice(0,40))+'</div></div>';
};

/* ---------- Mi región ---------- */

/* ---------- qué tener en cuenta: se arma con las noticias reales ---------- */
var ACCIONES=[
 ['Material peligroso',/radiactiv|material peligroso|fuga de gas|derrame quimic|sustancia toxic/,'Si estás cerca del lugar, sigue solo las instrucciones oficiales y no manipules objetos sospechosos.'],
 ['Orden público',/atentado|explosi|hostigamiento|combate|disidencia|\beln\b|clan del golfo|bombarde|paro armado|explosivo/,'Si vas a viajar por carretera en la zona, consulta antes a la Policía de Carreteras en la línea #767 y evita moverte de noche.'],
 ['Marchas y bloqueos',/manifestaci|marcha|protesta|planton|bloqueo|movilizaci|\bparo\b/,'Antes de salir revisa el estado de las vías y del transporte público, y evita los puntos de concentración.'],
 ['Vías y movilidad',/cierre vial|cierre de la via|via cerrada|derrumbe|trancon|pico y placa|accidente de transito|desvio|\bpeaje/,'Consulta el estado de las vías y sal con tiempo; puede haber cierres o desvíos.'],
 ['Delitos en la zona',/hurto|robo|atraco|fleteo|raponeo|extorsi|secuestr|sicari|homicid|asesina|balacera/,'Evita mostrar objetos de valor y retirar efectivo en horas de poca gente; ante una extorsión llama al 165 del GAULA.'],
 ['Estafas y fraudes',/estafa|fraude|suplantaci|phishing|ciberataque|hackeo|engano|falsos? (cobros?|mensajes?|llamadas?)/,'No compartas códigos ni claves y confirma por canales oficiales cualquier cobro, premio o crédito.'],
 ['Cortes de servicios',/cortes? de (agua|luz|energia)|racionamiento|apagon|sin agua|sin luz|suspension del servicio/,'Revisa el calendario de cortes de tu empresa de servicios y guarda agua si tu barrio aparece.'],
 ['Clima y emergencias',/inundaci|lluvias|creciente|avalancha|deslizamiento|sismo|temblor|incendio|alerta roja|ola de calor|vendaval|granizada|emergencia/,'Sigue los avisos de gestión del riesgo de tu municipio y ten un plan de salida si vives en zona de riesgo.'],
 ['Salud pública',/brote|dengue|virus|contagi|epidemi|intoxicaci|\bratas\b|plaga|vacunaci|alerta sanitaria|calidad del aire/,'Sigue las indicaciones de la secretaría de salud y consulta pronto si tienes síntomas.'],
 ['Atención en salud',/\beps\b|medicamento|citas medicas|desabastecimiento|urgencias|hospital/,'Si tienes tratamientos en curso, confirma con tu EPS la entrega de medicamentos y tus citas.'],
 ['Colegios y estudios',/fecode|paro (de )?docente|clases|calendario escolar|matricula|\bpae\b|icetex|colegio|universidad/,'Confirma con el colegio o la universidad si cambian clases, fechas o pagos.'],
 ['Tu bolsillo',/tarifa|alza|aumento|precio|impuesto|predial|gasolina|salario minimo|inflacion|subsidio|\biva\b/,'Revisa cómo cambia tu presupuesto del mes en servicios, transporte o impuestos.'],
 ['Empleo',/despido|desempleo|cierre de (la )?(empresa|planta)|vacantes|ofertas de empleo/,'Si trabajas en ese sector, atento a anuncios de tu empresa; si buscas trabajo, revisa las convocatorias.'],
 ['Elecciones',/elecci|registradur|votaci|jurados|consulta popular|inscripcion de cedulas/,'Verifica tu puesto de votación y las fechas en la página de la Registraduría.']
];
function accionesDe(rs){
  var g=[];ACCIONES.forEach(function(a){var hits=rs.filter(function(r){return a[1].test(normT(r.t))});if(hits.length)g.push({a:a,hits:hits,peso:hits.length+hits.filter(function(r){return r.crit>=4}).length*2})});
  return g.sort(function(x,y){return y.peso-x.peso});
}
function tenerEnCuenta(rs,h,max){
  var g=accionesDe(rs);
  if(!g.length){var ul=rs.slice().sort(function(x,y){return y.ts-x.ts})[0];
    return'<p>Nada en estas noticias pide una acción de tu parte.'+(ul?' Lo más reciente: «'+esc(ul.t)+'», '+haceTxt(ul.ts)+'.':'')+'</p>'}
  return g.slice(0,max||2).map(function(x){var ej=x.hits.slice().sort(function(p,q){return q.crit-p.crit||q.ts-p.ts})[0];
    return'<p><b class="ta">'+x.a[0]+'</b>'+fN(x.hits.length)+(x.hits.length===1?' noticia':' noticias')+' en '+periodoTxt(h)+', como «'+esc(ej.t)+'». <span class="tq">'+x.a[2]+'</span></p>'}).join('');
}
function vigilarTxt(rs,usados){var g=accionesDe(rs).filter(function(x){return!usados||usados.indexOf(x.a[0])<0});if(g.length&&usados)usados.push(g[0].a[0]);return g.length?g[0].a[2]:'Revisa los titulares de este tema; no hay una acción concreta que recomendar.'}
function resumenRegionHTML(rs,h,dep,m){
  if(!rs.length)return'';
  var cats=CATS.map(function(c){var a=rs.filter(function(r){return r.cat===c});return{c:c,n:a.length,a4:a.filter(function(r){return r.crit>=4}).length}}).filter(function(x){return x.n}).sort(function(a,b){return b.a4-a.a4||b.n-a.n});
  var top3=cats.slice(0,3).map(function(x){return'<b>'+x.c+'</b> ('+fN(x.n)+(x.a4?', '+fN(x.a4)+' de impacto alto':'')+')'});
  var graves=titulares(rs.filter(function(r){return r.crit>=4}),3);
  return'<div class="p rg rgres"><div class="fhd"><div class="nm"><i style="background:var(--acc)"></i>En resumen para '+DEPTO[dep]+'</div></div>'+
   '<p class="rgf">Lo que más se movió en '+periodoTxt(h)+': '+(top3.length>1?top3.slice(0,-1).join(', ')+' y '+top3[top3.length-1]:top3[0])+'.</p>'+
   (graves.length?'<div class="rgh">Lo más grave</div>'+graves.map(function(r){return'<div class="rgi"><span class="cr c'+r.crit+'" style="--cc:'+CRC[r.crit]+'">'+r.crit+'</span><span>«'+esc(r.t)+'» <em>'+r.cat+' · '+haceTxt(r.ts)+'</em></span></div>'}).join(''):'')+
   '<div class="tener"><b>Qué tener en cuenta en general</b>'+tenerEnCuenta(rs,h,3)+'</div></div>';
}
var GUIA={
 'Educación superior':'Revisa comunicados de tu universidad sobre calendario, matrículas y posibles cese de actividades.',
 'Educación básica y media':'Consulta a la institución educativa sobre cambios en clases, transporte o alimentación escolar.',
 'Docentes y gremio':'Ante anuncios de paro docente, confirma con el colegio si habrá clases.',
 'Política educativa':'Sigue las decisiones del Ministerio de Educación que puedan cambiar requisitos o calendarios.',
 'Calidad e innovación':'Útil para conocer resultados de pruebas y programas nuevos en tu región.',
 'Mercados y divisas':'Si tienes compras o deudas en dólares, vigila la tasa de cambio antes de pagar.',
 'Inflación y precios':'Revisa tu presupuesto: los precios de alimentos y servicios pueden estar subiendo.',
 'Empleo y salarios':'Atento a convocatorias laborales y a cambios en el salario o en la contratación.',
 'Fiscal y comercio':'Cambios en impuestos o aranceles pueden afectar precios y trámites tributarios.',
 'Empresas y sectores':'Sigue el desempeño de las empresas y sectores que mueven el empleo local.',
 'Inteligencia artificial':'Conviene conocer nuevas reglas y herramientas que pueden cambiar trámites y trabajos.',
 'Ciberseguridad y datos':'Cambia contraseñas, activa la verificación en dos pasos y desconfía de mensajes urgentes.',
 'Startups y fintech':'Antes de usar una app financiera nueva, confirma que esté vigilada por la Superfinanciera.',
 'Telecom y conectividad':'Pueden presentarse cambios o fallas en internet y telefonía en tu zona.',
 'Software y dispositivos':'Mantén tus equipos actualizados para evitar fallas y riesgos de seguridad.',
 'Conflicto y orden público':'Antes de viajar por carretera, consulta el estado de las vías y los reportes de las autoridades.',
 'Homicidios y violencia':'Sigue las recomendaciones de la Policía local y evita zonas con alertas recientes.',
 'Narcotráfico y crimen':'Atiende las alertas de las autoridades y reporta situaciones sospechosas al 123.',
 'Seguridad ciudadana':'Refuerza el cuidado de tus pertenencias en espacios públicos y transporte.',
 'Fraude y ciberdelitos':'No compartas códigos ni claves; verifica por canales oficiales cualquier cobro o premio.',
 'Congreso y leyes':'Las leyes en trámite pueden cambiar impuestos, pensiones o servicios; sigue su avance.',
 'Ejecutivo y gabinete':'Las decisiones del Gobierno nacional pueden afectar subsidios, tarifas y programas.',
 'Elecciones y partidos':'Verifica fechas, puesto de votación y requisitos en la Registraduría.',
 'Cortes y Fiscalía':'Decisiones judiciales pueden cambiar normas vigentes o trámites en curso.',
 'Alcaldías y regiones':'Revisa las decisiones de tu alcaldía o gobernación: obras, cierres viales y programas.',
 'EPS y reforma':'Confirma con tu EPS el estado de tus autorizaciones, citas y entrega de medicamentos.',
 'Hospitales y atención':'Ante alta ocupación, usa urgencias solo para casos graves y busca atención prioritaria.',
 'Medicamentos y vacunas':'Consulta disponibilidad de medicamentos y jornadas de vacunación en tu municipio.',
 'Salud pública y brotes':'Sigue las medidas de prevención de la secretaría de salud y consulta ante síntomas.',
 'Salud mental y bienestar':'Si necesitas apoyo, en Colombia puedes llamar a la línea 106 o a la de tu departamento.',
 'Petróleo, gas y minería':'Puede haber efectos en precios de combustibles, empleo local o protestas en la zona.',
 'Energía eléctrica':'Atento a anuncios de cortes programados o racionamiento de la empresa de energía.',
 'Clima y desastres':'Sigue las alertas de la Unidad de Gestión del Riesgo y del IDEAM para tu zona.',
 'Medio ambiente y biodiversidad':'Revisa restricciones ambientales o alertas por calidad del aire y del agua.',
 'Transición energética':'Proyectos de energía limpia pueden traer empleo y cambios en tarifas a mediano plazo.'
};
function miDep(){var d='';try{d=localStorage.getItem('rc_dep')||''}catch(e){}return DEPTO[d]?d:'CO-DC'}
VISTAS.region=function(X){
  var dep=miDep(),h=S.f.h,a=now()-h*H,a2=now()-2*h*H;
  var rs=S.rows.filter(function(r){return r.ts>a&&r.iso===dep}),pv=S.rows.filter(function(r){return r.ts>a2&&r.ts<=a&&r.iso===dep});
  var nac=S.rows.filter(function(r){return r.ts>a}),m=M(rs,h),mn=M(nac,h),b=etqPulso(m.pulso);
  var opts=Object.keys(DEPTO).sort(function(x,y){return DEPTO[x].localeCompare(DEPTO[y])}).map(function(k){return'<option value="'+k+'"'+(k===dep?' selected':'')+'>'+DEPTO[k]+'</option>'}).join('');
  var cmp=m.pulso>mn.pulso+5?'por encima del':m.pulso<mn.pulso-5?'por debajo del':'en línea con el';
  var cards=CATS.map(function(cat){var r2=rs.filter(function(r){return r.cat===cat}),mm=M(r2,h),st=top(cnt(r2,function(r){return r.sub})).filter(function(x){return x[0]!=='Otros temas'})[0],gr=r2.slice().sort(function(x,y){return y.crit-x.crit||y.ts-x.ts})[0];
    var sbG=gr&&gr.crit>=4?gr.sub:(st?st[0]:'');
    return'<div class="p rg" style="--c:'+COL[cat]+'"><div class="fhd"><div class="nm"><i></i>'+cat+'</div>'+(r2.length?chipNivel(mm.pulso):'<span class="chipn" style="--c:#94A3B8">Sin noticias</span>')+'</div>'+
     (r2.length?'<div class="fn"><span class="big">'+fN(r2.length)+'</span><span class="eq">noticias · '+fN(mm.a4)+' de impacto alto</span></div><dl><dt>Tema principal</dt><dd>'+(st?esc(st[0]):'Sin tema dominante')+'</dd><dt>Noticia de mayor impacto</dt><dd>«'+esc(gr.t)+'»</dd></dl><div class="tener"><b>Qué tener en cuenta</b>'+tenerEnCuenta(r2,h,2)+'</div>'
      :'<p class="nota" style="margin-top:10px">No hubo noticias de este foco en '+DEPTO[dep]+' durante '+periodoTxt(h)+'.</p>')+'</div>'}).join('');
  return'<div class="p reghd"><div><label for="selDep">Selecciona dónde vives</label><select class="sel" id="selDep">'+opts+'</select></div><p class="frase">'+(m.n?'En '+periodoTxt(h)+' se publicaron <b>'+fN(m.n)+' noticias</b> sobre <b>'+DEPTO[dep]+'</b>'+(pv.length?compTxt(m.n,pv.length,h):'')+'. Su nivel de tensión es <b>'+m.pulso+' de 100 ('+b[2]+')</b>, '+cmp+' promedio nacional, que está en '+mn.pulso+'. '+cap(EXPLICA_NIVEL[b[2]])+'.':'No hay noticias sobre <b>'+DEPTO[dep]+'</b> en '+periodoTxt(h)+'. Prueba con un periodo más largo.')+'</p></div>'+
   '<div class="sec"><h2>Cómo te afecta cada foco</h2><span>noticias que mencionan '+DEPTO[dep]+'</span></div><div class="focos7 rgg">'+cards+resumenRegionHTML(rs,h,dep,m)+'</div>'+
   '<div class="grid st"><div class="p c5"><h3>Ubicación<span class="sub">'+DEPTO[dep]+' resaltado</span></h3>'+reg('mr',0,440,function(c,w,hh,T){return dMap(c,w,hh,T,aggDep(nac),[],dep)},TD)+'</div>'+
   '<div class="p c7"><h3>Últimas noticias de '+DEPTO[dep]+'<span class="sub">ordenadas por impacto</span></h3><div class="scrl" style="max-height:440px">'+titularesHTML(titulares(rs,10),ADMIN)+'</div></div></div>'+
   '<p class="nota">Las recomendaciones son orientaciones generales según el tema de las noticias. Para decisiones concretas sigue siempre a las autoridades locales.</p>';
};

/* ---------- Glosario con la regla de impacto ---------- */
var _kpisVista=VISTAS.kpis;
VISTAS.kpis=function(X){return'<div class="grid st"><div class="p c7"><h3>¿Cómo se califica el impacto de una noticia?<span class="sub">regla de puntuación</span></h3>'+criterioHTML()+'</div><div class="p c5"><h3>¿Cómo se calcula el nivel de tensión?</h3><p class="nota" style="font-size:13px;margin-bottom:12px">Suma tres ingredientes. Cada uno tiene un tope de puntos.</p>'+desgloseHTML(X.m)+'</div></div>'+_kpisVista(X)};
function criterioHTML(){
  var fil=[[5,'Impacto máximo','Palabras como masacre, atentado, explosión, secuestro, terremoto, tragedia, colapso, apagón, pandemia o emergencia sanitaria.','También sube a 5 si reúne tres palabras de nivel 4, o si reporta cinco o más víctimas.'],
    [4,'Impacto alto','Palabras como asesinato, homicidio, ataque, muertos, heridos, fraude, corrupción, extorsión, inundación, incendio, brote o desplazamiento.','También sube a 4 si reporta entre una y cuatro víctimas.'],
    [3,'Impacto medio','Palabras como reforma, inflación, protesta, denuncia, investigación, hurto, captura, impuesto, desempleo, deuda o tarifa.','Temas de tensión, conflicto o dinero.'],
    [2,'Impacto bajo','Palabras como anuncia, lanza, convocatoria, proyecto, programa, acuerdo, aprueba, inaugura o inversión.','Anuncios y gestiones. Las noticias de Seguridad nunca bajan de este nivel.'],
    [1,'Informativa','No aparece ninguna de las palabras anteriores.','Noticias de rutina.']];
  return'<p class="nota" style="font-size:13px;margin-bottom:12px">Cada titular se revisa automáticamente contra estas listas de palabras y recibe el nivel más alto que encuentre. En cada titular del tablero aparece subrayada la palabra que lo determinó.</p><table class="crit">'+fil.map(function(f){return'<tr><td><span class="cr" style="--cc:'+CRC[f[0]]+'">'+f[0]+'</span></td><td><b>'+f[1]+'</b><div>'+f[2]+'</div><small>'+f[3]+'</small></td></tr>'}).join('')+'</table>'+
   '<p class="nota" style="margin-top:12px">La regla es fija e igual para todas las noticias. Lee palabras, no contexto: un titular puede mencionar «ataque» en un sentido menor. Es una orientación, no un criterio editorial.</p>';
}
function desgloseHTML(m){
  var d=desglosePulso(m),fil=[['Proporción de impacto alto',d.a,45,pct(m.a4,m.n)+' de las noticias es de nivel 4 o 5 (tope: 35%)'],['Proporción desfavorable',d.b,25,pct(m.neg,m.n)+' tiene tono negativo (tope: 60%)'],['Impacto promedio',d.c,30,f1(m.avg)+' de 5 (tope: 4)']];
  return'<div class="dsg">'+fil.map(function(f){return'<div class="dr"><div class="dh"><span>'+f[0]+'</span><b>'+fN(f[1])+'<small> / '+f[2]+'</small></b></div><div class="db"><i style="width:'+(f[1]/f[2]*100)+'%"></i></div><div class="dt">'+f[3]+'</div></div>'}).join('')+'<div class="dsum">'+fN(d.a)+' + '+fN(d.b)+' + '+fN(d.c)+' = <b>'+m.pulso+'</b></div></div>';
}

/* ---------- barra de filtros ---------- */
var _cb0=construirBarra;
construirBarra=function(){_cb0();
  $('#barra').insertAdjacentHTML('afterbegin','<div class="fhdr"><b>Filtros</b><span class="sp"></span><button class="lnk" id="flimp">Limpiar</button><span class="seg mini2" id="fdis"><button data-dis="h">Horizontal</button><button data-dis="v">Lateral</button></span></div>');
  var sc=$('#sc');if(sc){sc.innerHTML=[1,2,3,4,5].map(function(i){return'<option value="'+i+'">'+(i===1?'Todos los niveles':'Nivel '+i+' o más')+'</option>'}).join('')}
  $$('#barra .grp>label').forEach(function(l){if(l.textContent==='Criticidad')l.textContent='Impacto';if(l.textContent==='Alcance')l.textContent='Alcance'});
  disenoBarra();
};
function disenoBarra(v){var d=v;if(!d){try{d=localStorage.getItem('rc_dis')||'h'}catch(e){d='h'}}document.body.classList.toggle('lat',d==='v');try{localStorage.setItem('rc_dis',d)}catch(e){}$$('#fdis button').forEach(function(b){b.classList.toggle('on',b.dataset.dis===d)})}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  var b=t.closest('[data-dis]');if(b){disenoBarra(b.dataset.dis);setTimeout(function(){dibujar(document)},30);return}
  var tl=t.closest('[data-tl]');if(tl){S.tlModo=tl.dataset.tl;pintar();return}
  var vs=t.closest('[data-vsub]');if(vs){e.preventDefault();var pr=vs.dataset.vsub.split('|');S.f.cats=[pr[0]];S.f.q=pr[1].toLowerCase();S.vista='noticias';S.mcel=null;var bq=document.getElementById('sq');if(bq)bq.value=pr[1];pintar();window.scrollTo(0,0);return}
  var mc=t.closest('[data-mc]');if(mc){S.mcel=(mc.dataset.mc==='x'||S.mcel===mc.dataset.mc)?null:mc.dataset.mc;pintar();var d=document.querySelector('.m5det');if(d)d.scrollIntoView({block:'nearest',behavior:'smooth'});return}
  var ir=t.closest('[data-ir]');if(ir){e.preventDefault();S.vista=ir.dataset.ir;pintar();window.scrollTo(0,0);return}
  if(t.id==='flimp'){S.f.cats=CATS.slice();S.f.crit=1;S.f.amb='Todos';S.f.dep=null;S.f.q='';var q=$('#sq');if(q)q.value='';pintar();return}
},true);
document.addEventListener('toggle',function(e){if(e.target.classList&&e.target.classList.contains('guia')){try{localStorage.setItem('rc_guia',e.target.open?'1':'0')}catch(x){}}},true);
document.addEventListener('change',function(e){if(e.target.id==='selDep'){try{localStorage.setItem('rc_dep',e.target.value)}catch(x){}pintar()}});

var DESPUES=[];
/* ---------- movimiento: entrada escalonada, conteo de cifras y cambio de vista ---------- */
(function(){
  var reducido=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  S._anim=1;
  ['click','change','input'].forEach(function(ev){document.addEventListener(ev,function(e){if(e.isTrusted)S._anim=1},true)});
  var SUBE=['tl','tl2','hr','rj2','rj'],MAPA=['mg','mh','mp','mr','g1'];
  function contar(el){
    var n=el.firstChild;if(!n||n.nodeType!==3)return;var tx=n.nodeValue.trim(),m=tx.match(/^([+−-]?)([\d.]+)(,(\d+))?$/);if(!m)return;
    var sig=m[1],dec=m[4]?m[4].length:0,fin=parseFloat(m[2].replace(/\./g,'')+(dec?'.'+m[4]:''));if(!isFinite(fin)||fin===0)return;
    var t0=performance.now(),dur=650;
    (function paso(t){var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3),v=fin*e;
      n.nodeValue=sig+(dec?v.toLocaleString('es-CO',{minimumFractionDigits:dec,maximumFractionDigits:dec}):Math.round(v).toLocaleString('es-CO'));
      if(k<1)requestAnimationFrame(paso);else n.nodeValue=tx})(t0);
  }
  function animarVista(){
    var vista=document.getElementById('vista');if(!vista||reducido)return;
    vista.classList.remove('entra');void vista.offsetWidth;
    var i=0;vista.querySelectorAll('.p').forEach(function(p){p.style.setProperty('--i',Math.min(i++,12))});
    vista.querySelectorAll('canvas[data-cv]').forEach(function(c){var id=c.dataset.cv;var p=c.closest('.p');c.style.setProperty('--i',p?p.style.getPropertyValue('--i')||0:0);
      if(SUBE.indexOf(id)>=0)c.classList.add('mv-sube');else if(MAPA.indexOf(id)>=0)c.classList.add('mv-mapa')});
    vista.querySelectorAll('.tit,.gd,.dpz').forEach(function(x,j){x.style.setProperty('--i',Math.min(j,10))});
    vista.classList.add('entra');
    vista.querySelectorAll('.kpi .v,.fn .big,.gd .gh b+span b').forEach(contar);
    clearTimeout(animarVista.t);animarVista.t=setTimeout(function(){vista.classList.remove('entra')},1600);
  }
  function cortina(cx,cy,fn){
    var c=document.getElementById('cortina');
    if(!c){c=document.createElement('div');c.id='cortina';c.innerHTML='<div class="cz">'+(document.querySelector('.logo svg.lg-oscuro')||document.querySelector('.logo svg')||{outerHTML:''}).outerHTML+'</div>';document.body.appendChild(c)}
    c.style.setProperty('--ox',cx+'px');c.style.setProperty('--oy',cy+'px');
    c.className='';void c.offsetWidth;c.className='cubre';
    setTimeout(function(){fn();window.scrollTo(0,0);requestAnimationFrame(function(){requestAnimationFrame(function(){c.className='abre';c.onanimationend=function(ev){if(ev.animationName==='rn-descubre')c.className=''}})})},360);
  }
  var _p=pintar;
  pintar=function(){
    var anim=S._anim;S._anim=0;
    var cambioVista=anim&&S.vista!==animarVista.ult;
    if(S.vista!==animarVista.ult&&R.r==='demo'){try{api('evento',{v:S.vista}).then(function(j){if(j&&j.vence)R.exp=j.vence}).catch(function(){})}catch(e){}}
    var hacer=function(){_p.apply(this,arguments);DESPUES.forEach(function(f){try{f()}catch(e){console.error(e)}});if(anim)animarVista();animarVista.ult=S.vista};
    if(cambioVista&&animarVista.ult){
      var b=document.querySelector('#tabs [data-tab="'+S.vista+'"]');if(!b||!b.offsetParent)b=document.querySelector('#bnav [data-tab="'+S.vista+'"]')||document.getElementById('bmas');
      var cx=innerWidth/2,cy=120;if(b&&b.offsetParent){var r=b.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2}
      cortina(cx,cy,hacer);
    }else hacer();
  };
})();

/* ---------- contexto: qué estoy viendo ---------- */
var INTRO={
 panorama:'Un vistazo general a las noticias de Colombia en el periodo elegido: cuántas salieron, qué tan graves son y qué temas pesan más.',
 region:'Lo que se publicó sobre un departamento y qué debería tener en cuenta quien vive allí. Elige tu departamento en el selector.',
 indicadores:'Todas las cifras del tablero, una por tarjeta, con su explicación y su cambio frente al periodo anterior.',
 geografia:'Dónde ocurren las noticias: departamentos y ciudades mencionados en los titulares.',
 tendencias:'Cómo cambian las noticias hora a hora: cuántas salen, qué tan graves son y qué tono tienen.',
 riesgo:'Qué temas combinan muchas noticias y mucha gravedad, quiénes aparecen en ellas y qué medios publican más.',
 noticias:'La lista completa de titulares con su nivel de impacto, del más reciente al más antiguo.',
 boletin:'Un informe de tres páginas listo para compartir, armado con los filtros que tienes activos.',
 kpis:'Cómo se calcula cada dato del tablero. Si algo no se entiende, la explicación está aquí.',
 mapas:'Las mismas noticias cruzadas por lugar, tema y hora, para ver patrones de un vistazo.',
 accesos:'Quién ha usado el radar, cuánto tiempo y qué miró. Aquí creas, extiendes o revocas accesos de prueba.'
};
var CTX={
 'Resumen ejecutivo':'Las conclusiones principales del periodo, escritas a partir de los datos de abajo.',
 'Nivel de tensión':'Un número de 0 a 100 que resume qué tan delicado está el panorama. Sube cuando hay más noticias graves y más noticias desfavorables. No mide cuánto interés hay en un tema.',
 'Los focos':'Los siete grandes temas en que se clasifican las noticias. Cada tarjeta muestra cuántas noticias tuvo el tema y su propio nivel de tensión.',
 'Focos elegidos':'Solo los temas que elegiste en el filtro. Cada tarjeta muestra cuántas noticias tuvo el tema y su propio nivel de tensión.',
 'Tus ':'Los temas de tu radar personal. Cada tarjeta muestra cuántas noticias tuvo el tema y su propio nivel de tensión.',
 'Temas de ':'Los subtemas del foco elegido, con su cantidad de noticias y su nivel de tensión.',
 'Noticias por hora':'Cuántas noticias salieron en cada hora. Los colores muestran su nivel de impacto o su foco, según el botón elegido.',
 'Titulares de mayor impacto':'Las noticias más graves del periodo. El número a la izquierda es su impacto, de 1 a 5, y debajo está la palabra que lo determinó.',
 '¿Dónde está pasando?':'Departamentos con más noticias. Un color más intenso significa más noticias, sobre todo graves.',
 'Temas con más cobertura':'Los subtemas con más noticias en el periodo.',
 '¿A qué hora se publica más?':'Cantidad de noticias según la hora del día. El color indica el impacto promedio de esa hora.',
 'Tono de la cobertura':'Proporción de noticias favorables, neutras y desfavorables, según las palabras del titular.',
 'Distribución por nivel de impacto':'Cuántas noticias hay de cada nivel, de 1, informativa, a 5, impacto máximo.',
 'Cómo te afecta cada foco':'Para cada tema: cuántas noticias hubo sobre tu departamento, la más grave y qué hacer al respecto.',
 'Ubicación':'Tu departamento resaltado en el mapa del país.',
 'Últimas noticias de':'Titulares sobre tu departamento, ordenados del más grave al menos grave.',
 'Todos los indicadores':'Cada tarjeta es una cifra del periodo. Debajo dice si subió o bajó frente al periodo anterior y si eso es favorable o desfavorable.',
 'Cómo se llegó al nivel de tensión':'El nivel de tensión es la suma de tres partes. Aquí ves cuánto aporta cada una.',
 '¿Cómo se decide si una noticia es grave?':'La regla que asigna el impacto de 1 a 5 a cada titular, según las palabras que contiene.',
 'Mapa de calor de Colombia':'Cada departamento se colorea según su cantidad de noticias, pesando más las graves. Los círculos son ciudades.',
 'Departamentos con más actividad':'Los departamentos mencionados en más noticias.',
 'Ciudades más mencionadas':'Las ciudades que más aparecen en los titulares.',
 '¿Las noticias están repartidas':'Indica si unas pocas regiones concentran casi todas las noticias o si están repartidas.',
 'Dónde está lo más grave':'Departamentos con más noticias de impacto alto o máximo y el titular más grave de cada uno.',
 'Foco × departamento':'Cuántas noticias tiene cada tema en cada departamento. El color más intenso marca dónde pesa más ese tema.',
 '2 · Foco × departamento':'Cuántas noticias tiene cada tema en cada departamento. El color más intenso marca dónde pesa más ese tema.',
 'Tono en el tiempo':'Si en cada momento hubo más noticias desfavorables que favorables. Por debajo de 0 predominan las desfavorables.',
 'Gravedad promedio en el tiempo':'El impacto promedio de las noticias en cada momento, de 1 a 5.',
 '¿A qué hora salen más noticias?':'Cantidad de noticias según la hora del día. Pasa el mouse para ver cada hora.',
 'Momentos con más noticias de lo normal':'Franjas en que se publicaron muchas más noticias que de costumbre. Suelen indicar que pasó algo importante.',
 'Matriz de riesgo':'Cada tema se ubica según qué tan seguido aparece, eje horizontal, y qué tan graves son sus noticias, eje vertical. Arriba a la derecha está lo más delicado.',
 'Temas que requieren atención':'Los temas en las zonas más altas de la matriz, con una recomendación.',
 'Quiénes protagonizan las noticias':'Las instituciones o actores que más aparecen en los titulares.',
 'Medios con más publicaciones':'Los medios que más noticias aportaron al periodo.',
 'Términos más repetidos':'Las palabras clave que más se repiten. Más grande significa más frecuente.',
 'Noticias en vivo':'Todos los titulares que cumplen los filtros. El número de color es su impacto de 1 a 5.',
 'Boletín ejecutivo':'Vista previa del informe que puedes descargar.',
 '1 · Mapa de calor':'Cada departamento se colorea según su cantidad de noticias, pesando más las graves.',
 '3 · Calendario de actividad':'Cuántas noticias salieron cada hora de cada día. Ayuda a ver rutinas y madrugadas inusuales.',
 '4 · Subcategoría × franja':'Cuántas noticias tiene cada subtema en la madrugada, mañana, tarde y noche.',
 '5 · Matriz de riesgo':'Cuántas noticias de cada nivel de impacto tiene cada subtema.',
 'Uso del radar':'Actividad de las cuentas de prueba en los últimos 30 días.'
};
function filtrosTxt(){var o=[(S.f.h===24?'Último día':S.f.h===48?'Últimos 2 días':'Últimas '+S.f.h+' horas')];o.push(S.f.cats.length===CATS.length?'todos los focos':S.f.cats.length===1?S.f.cats[0]:S.f.cats.length+' focos');o.push(S.f.crit>1?'impacto '+S.f.crit+' o más':'todos los niveles de impacto');if(S.f.amb!=='Todos')o.push('alcance '+S.f.amb.toLowerCase());if(S.f.dep)o.push(DEPTO[S.f.dep]);if(S.f.q)o.push('búsqueda «'+S.f.q+'»');return o.join(' · ')}
function ponerContexto(){
  var v=$('#vista');if(!v)return;
  if(INTRO[S.vista]&&!v.querySelector('.vintro'))v.insertAdjacentHTML('afterbegin','<div class="vintro"><div><b>Qué ves aquí.</b> '+INTRO[S.vista]+'</div>'+(S.vista!=='accesos'&&S.vista!=='kpis'?'<div class="vf">Mostrando: '+esc(filtrosTxt())+'</div>':'')+'</div>');
  var keys=Object.keys(CTX).sort(function(a,b){return b.length-a.length});
  v.querySelectorAll('.p > h3, .sec > h2').forEach(function(h){var c=h.cloneNode(true);c.querySelectorAll('.sub,span').forEach(function(x){x.remove()});var tx=c.textContent.trim();
    var k=keys.find(function(k){return tx.indexOf(k)===0});if(!k)return;var ancla=h.parentElement.classList.contains('sec')?h.parentElement:h;var sig=ancla.nextElementSibling;if(sig&&sig.classList.contains('ctx'))return;ancla.insertAdjacentHTML('afterend','<p class="ctx">'+CTX[k]+'</p>')});
  v.querySelectorAll('.chipn').forEach(function(c){if(!c.title)c.title='Nivel de tensión del tema, de 0 a 100. Sube con más noticias graves y desfavorables. No mide interés.'});
  resumenFiltros();
}
/* ---------- filtros plegables ---------- */
function movil(){return window.innerWidth<=900}
function plegar(si){document.body.classList.toggle('fpleg',si);var b=$('#fpleg');if(b)b.textContent=si?'Mostrar filtros':'Ocultar filtros';try{if(!movil())localStorage.setItem('rc_fpl',si?'1':'0')}catch(e){}}
function resumenFiltros(){var r=$('#fres');if(r)r.textContent=filtrosTxt()}
var _cb1=construirBarra;
construirBarra=function(){_cb1();
  var h=document.querySelector('#barra .fhdr');if(h&&!$('#fpleg')){h.querySelector('.sp').insertAdjacentHTML('afterend','<button class="lnk" id="fpleg" type="button">Ocultar filtros</button>');h.querySelector('b').insertAdjacentHTML('afterend','<span id="fres" class="fres"></span>')}
  var g='1';try{g=localStorage.getItem('rc_fpl')||'1'}catch(e){}plegar(movil()?true:g==='1');resumenFiltros();
};
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  if(t.closest('#fpleg')){plegar(!document.body.classList.contains('fpleg'));return}
  if(t.closest('#fres')&&document.body.classList.contains('fpleg')){plegar(false);return}
});
DESPUES.push(ponerContexto);

/* ---------- celular: navegación inferior y filtros en hoja ---------- */
var ICO={
 panorama:'<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
 region:'<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
 noticias:'<path d="M4 5h13a2 2 0 0 1 2 2v12H6a2 2 0 0 1-2-2z"/><path d="M19 9h1a1 1 0 0 1 1 1v8a2 2 0 0 1-2 2"/><path d="M8 9h7M8 13h7M8 17h4"/>',
 boletin:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
 mas:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
};
function bnav(){
  if(document.getElementById('bnav'))return;
  var prin=['panorama','region','noticias','boletin'],nom={};TABS.forEach(function(t){nom[t[0]]=t[1]});
  var ic=function(k){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICO[k]+'</svg>'};
  document.body.insertAdjacentHTML('beforeend','<nav class="bnav" id="bnav" aria-label="Secciones">'+prin.map(function(k){return'<button data-tab="'+k+'">'+ic(k)+'<span>'+nom[k]+'</span></button>'}).join('')+'<button id="bmas" type="button">'+ic('mas')+'<span>Más</span></button></nav>'+
   '<div class="hoja-mas" id="hmas"><div class="hm-c"><div class="hm-t">Más secciones</div>'+TABS.filter(function(t){return prin.indexOf(t[0])<0}).map(function(t){return'<button data-tab="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div></div><div class="velo-m" id="velom"></div>');
}
function marcarBnav(){var prin=['panorama','region','noticias','boletin'];$$('#bnav [data-tab]').forEach(function(b){b.classList.toggle('on',b.dataset.tab===S.vista)});var m=$('#bmas');if(m)m.classList.toggle('on',prin.indexOf(S.vista)<0);$$('#hmas [data-tab]').forEach(function(b){b.classList.toggle('on',b.dataset.tab===S.vista)})}
function cerrarHojas(){document.body.classList.remove('hmas-on','fhoja-on')}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  if(t.closest('#bmas')){var on=!document.body.classList.contains('hmas-on');cerrarHojas();document.body.classList.toggle('hmas-on',on);return}
  if(t.closest('#velom')){cerrarHojas();if(movil())plegar(true);return}
  if(t.closest('#hmas [data-tab],#bnav [data-tab]')){cerrarHojas()}
  if(t.closest('#fver')){plegar(true);cerrarHojas();var v=$('#vista');if(v)window.scrollTo({top:Math.max(0,v.getBoundingClientRect().top+scrollY-110),behavior:'smooth'});return}
},true);
var _plg=plegar;plegar=function(si){_plg(si);document.body.classList.toggle('fhoja-on',movil()&&!si)};
var _cb2=construirBarra;construirBarra=function(){_cb2();if(!$('#fver'))$('#barra').insertAdjacentHTML('beforeend','<div class="fver-w"><button class="btn pri" id="fver" type="button">Ver resultados</button></div>');bnav();marcarBnav()};
DESPUES.push(function(){marcarBnav();var f=$('#fver');if(f&&S.rows){var n=S.rows.filter(function(r){return r.ts>now()-S.f.h*H&&pasa(r)}).length;f.textContent='Ver '+fN(n)+(n===1?' resultado':' resultados')}});

/* ---------- resultado de filtros bien marcado ---------- */
function filtrosActivos(){return S.f.cats.length<CATS.length||S.f.crit>1||S.f.amb!=='Todos'||!!S.f.dep||!!S.f.q}
function marcarCoincidencias(q){if(!q)return;var nq=normT(q);if(nq.length<2)return;
  $$('#vista .tit .t, #vista .feed td.tt, #vista .feed td:nth-child(4)').forEach(function(el){
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),ns=[],n;while((n=w.nextNode()))ns.push(n);
    ns.forEach(function(tn){var tx=tn.nodeValue,nt=normT(tx),i=nt.indexOf(nq);if(i<0||tn.parentNode.closest('.pq,.qm'))return;var pm=tn.parentNode.closest('mark');if(pm){pm.classList.add('qm');return}
      var m=document.createElement('mark');m.className='qm';var r=document.createRange();r.setStart(tn,i);r.setEnd(tn,i+nq.length);try{r.surroundContents(m)}catch(e){}})});
}
DESPUES.push(function(){
  var v=$('#vista'),vi=v&&v.querySelector('.vintro');if(!vi||S.vista==='accesos'||S.vista==='kpis')return;
  if(filtrosActivos()){var n=S.rows.filter(function(r){return r.ts>now()-S.f.h*H&&pasa(r)}).length;
    vi.classList.add('activo');vi.insertAdjacentHTML('afterbegin','<div class="res"><div class="rn"><b>'+fN(n)+'</b><span>'+(n===1?'noticia encontrada':'noticias encontradas')+'</span></div><div class="rt"><b>Tu resultado</b><span>'+esc(filtrosTxt())+'</span></div><button class="btn" id="rlimp" type="button">Quitar filtros</button></div>');
    marcarCoincidencias(S.f.q);
  }
});
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#rlimp')){var l=$('#flimp');if(l)l.click()}});

/* ---------- alertas: campana, novedades y seguir noticias ---------- */
var AL={lista:[],correo:'',activo:false,cargado:false};
var STOP={'sobre':1,'entre':1,'desde':1,'hasta':1,'contra':1,'durante':1,'tras':1,'para':1,'porque':1,'cuando':1,'donde':1,'segun':1,'estos':1,'estas':1,'este':1,'esta':1,'tiene':1,'tienen':1,'nuevo':1,'nueva':1,'colombia':1,'anuncia':1,'despues':1,'antes':1,'otros':1,'todos':1};
function claveVisto(){return'rc_visto_'+(R.r==='admin'?'admin':(R.n||'demo'))}
function vistos(){try{return JSON.parse(localStorage.getItem(claveVisto())||'{}')}catch(e){return{}}}
function guardarVistos(v){try{localStorage.setItem(claveVisto(),JSON.stringify(v))}catch(e){}}
function coincide(a,r){var nt=normT(r.t);return normT(a.termino).split(' ').filter(function(w){return w.length>1}).every(function(w){return nt.indexOf(w)>=0})}
function novedades(){var v=vistos(),o=[];AL.lista.forEach(function(a){var desde=Math.max(v[a.id]||0,a.creado||0);var hs=titulares((S.rows||[]).filter(function(r){return r.ts>desde&&coincide(a,r)}),5);hs.forEach(function(r){o.push({a:a,r:r})})});return o.sort(function(x,y){return y.r.ts-x.r.ts})}
function pintarCampana(){var nv=novedades(),b=$('#cbadge');if(b){b.textContent=nv.length>9?'9+':nv.length;b.classList.toggle('on',nv.length>0)}
  var p=$('#pcamp');if(!p||!$('#camp').classList.contains('abre'))return nv;
  p.innerHTML='<h4>Alertas</h4><p class="nota">Te avisamos cuando salga una noticia con estas palabras. '+(AL.activo?'También te llega un correo.':'Por ahora el aviso aparece aquí con el tablero abierto; el correo se activa pronto.')+'</p>'+
   '<div class="af"><label class="alab" for="aterm">¿Sobre qué quieres que te avisemos?</label><input id="aterm" maxlength="80" placeholder="Ej. Outlook, apagón Bogotá, paro camionero" value="'+esc(AL.pend||'')+'"><label class="alab" for="acor">¿A qué correo te enviamos el aviso?</label><input id="acor" type="email" maxlength="80" placeholder="tucorreo@empresa.com" value="'+esc(AL.correo||'')+'"'+(!ADMIN&&AL.correo?' readonly title="En el acceso de prueba los avisos llegan al correo con el que te registraste."':'')+'><button class="btn pri" id="acrea" type="button">Crear alerta</button></div>'+
   '<div class="sh">Novedades</div>'+(nv.length?nv.slice(0,12).map(function(x){return'<div class="nv"><b>'+esc(x.r.t)+'</b><em>«'+esc(x.a.termino)+'» · '+x.r.cat+' · '+haceTxt(x.r.ts)+'</em></div>'}).join('')+'<button class="lnk" id="avisto" type="button" style="margin-top:8px">Marcar todo como visto</button>':'<p class="nota">Sin noticias nuevas para tus alertas.</p>')+
   '<div class="sh">Mis alertas</div>'+(AL.lista.length?AL.lista.map(function(a){return'<div class="al"><b>«'+esc(a.termino)+'»</b><small>'+(a.correo?'correo':'en pantalla')+'</small><button class="btn mini" data-abor="'+esc(a.id)+'" type="button">Borrar</button></div>'}).join(''):'<p class="nota">Aún no tienes alertas.</p>');
  return nv}
function cargarAlertas(){return api('alertas_listar').then(function(j){if(!j||!j.ok)return;AL.lista=j.alertas||[];AL.correo=j.correo||'';AL.activo=!!j.correoActivo;AL.cargado=true;pintarCampana()}).catch(function(){})}
function avisarNuevas(antes){var nv=novedades();if(nv.length>antes){var x=nv[0];avisar('Nueva noticia sobre «'+x.a.termino+'»: '+x.r.t);try{if(window.Notification&&Notification.permission==='granted')new Notification('Radar Noticias · «'+x.a.termino+'»',{body:x.r.t})}catch(e){}}pintarCampana()}
function terminoDe(t){var ws=String(t).replace(/[«»"“”'‘’:;,.!?¿¡()|\-–—]/g,' ').split(/\s+/).filter(function(w){var n=normT(w);return n.length>=5&&!STOP[n]});return ws.slice(0,3).join(' ')}
function terminoDeEl(c){var mk=c.querySelector('mark'),t=c.textContent,out=[];
  var ws=String(t).replace(/[«»"“”'‘’:;,.!?¿¡()|\-–—]/g,' ').split(/\s+/).filter(Boolean),nom=[];
  ws.forEach(function(w,i){var n=normT(w);if(i>0&&/^[A-ZÁÉÍÓÚÑ]/.test(w)&&n.length>=4&&!STOP[n]&&nom.indexOf(w)<0)nom.push(w)});
  if(mk){var k=mk.textContent.trim();if(k.length>=3)out.push(k)}
  nom.sort(function(a,b){return b.length-a.length});
  nom.forEach(function(w){if(out.length<2&&normT(out.join(' ')).indexOf(normT(w))<0)out.push(w)});
  if(out.length<2){var largas=ws.filter(function(w){var n=normT(w);return n.length>=6&&!STOP[n]&&normT(out.join(' ')).indexOf(n)<0}).sort(function(a,b){return b.length-a.length});if(largas[0])out.push(largas[0])}
  return out.join(' ')}
function crearAlerta(term,tipo,btn){if(!term||term.length<3){avisar('Escribe al menos tres letras');return}var cor=($('#acor')&&$('#acor').value.trim())||AL.correo||'';if(!cor){avisar('Escribe tu correo para enviarte el aviso');var k=$('#acor');if(k)k.focus();return}AL.pend='';
  // Se muestra al instante; el servidor confirma por detrás y, si falla, se deshace.
  var tmp={id:'tmp'+Date.now(),termino:term,correo:cor,tipo:tipo||'palabra',creado:Date.now(),pend:1};AL.lista=AL.lista.concat([tmp]);AL.correo=cor;
  avisar('Alerta creada: «'+term+'». '+(AL.activo?'Te enviamos un correo de confirmación.':''));if(btn){btn.classList.add('ok');btn.textContent='Siguiendo'}pintarCampana();botonesSeguirRefrescar();var at=$('#aterm');if(at)at.value='';
  api('alerta_crear',{termino:term,correo:cor,tipo:tipo||'palabra'}).catch(function(e){return{ok:false,error:'Sin conexión con el servidor'}}).then(function(j){if(!j||!j.ok){AL.lista=AL.lista.filter(function(a){return a.id!==tmp.id});pintarCampana();botonesSeguirRefrescar();avisar((j&&j.error)||'No se pudo crear la alerta');return}AL.lista=j.alertas;AL.correo=j.correo||cor;AL.activo=!!j.correoActivo;pintarCampana();botonesSeguirRefrescar();
    try{if(window.Notification&&Notification.permission==='default')Notification.requestPermission()}catch(e){}})}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  if(t.closest('#bcamp')){var c=$('#camp');c.classList.toggle('abre');if(c.classList.contains('abre')){if(!AL.cargado)cargarAlertas();pintarCampana()}return}
  if(t.closest('#acrea')){crearAlerta(($('#aterm').value||'').trim(),'palabra');return}
  if(t.closest('#avisto')){var v=vistos(),ah=now();AL.lista.forEach(function(a){v[a.id]=ah});guardarVistos(v);pintarCampana();return}
  var bo=t.closest('[data-abor]');if(bo){var idb=bo.dataset.abor,antes=AL.lista;AL.lista=AL.lista.filter(function(a){return a.id!==idb});pintarCampana();botonesSeguirRefrescar();avisar('Alerta borrada');api('alerta_borrar',{id:idb}).then(function(j){if(j&&j.ok){AL.lista=j.alertas;pintarCampana();botonesSeguirRefrescar()}else{AL.lista=antes;pintarCampana();avisar('No se pudo borrar la alerta')}}).catch(function(){AL.lista=antes;pintarCampana();avisar('Sin conexión: no se borró la alerta')});return}
  var sg=t.closest('.seguir');if(sg){e.preventDefault();e.stopPropagation();if(sg.classList.contains('ok'))return;var c=$('#camp');c.classList.add('abre');AL.pend=sg.dataset.term;(AL.cargado?Promise.resolve():cargarAlertas()).then(function(){pintarCampana();var a=$('#aterm'),k=$('#acor');if(a)a.value=AL.pend;if(k){k.focus();k.select()}window.scrollTo({top:0,behavior:'smooth'})});return}
  if(!t.closest('#camp'))$('#camp')&&$('#camp').classList.remove('abre');
},true);
function botonesSeguir(){if(S.vista==='accesos')return;$$('#vista .tit .t, #vista .feed tr td:nth-child(4)').forEach(function(el){if((el.closest('.tit')||el).querySelector('.seguir'))return;var c=el.cloneNode(true);c.querySelectorAll('.pq,a.lk').forEach(function(x){x.remove()});var tm=terminoDeEl(c);if(!tm)return;
  var ya=AL.lista.some(function(a){return normT(a.termino)===normT(tm)});var b='<button class="seguir'+(ya?' ok':'')+'" type="button" data-term="'+esc(tm)+'" title="Avísame cuando haya noticias sobre: '+esc(tm)+'">'+(ya?'Siguiendo':'🔔 Seguir')+'</button>';
  var meta=el.classList.contains('t')&&el.parentElement.querySelector('.m');if(meta){var g=meta.querySelector('.tacc');if(!g){meta.insertAdjacentHTML('beforeend','<span class="tacc"></span>');g=meta.querySelector('.tacc')}g.insertAdjacentHTML('afterbegin',b);return}var g2=el.querySelector('.tacc');if(g2){g2.insertAdjacentHTML('afterbegin',b);return}el.insertAdjacentHTML('beforeend',b)})}
var _p5=pintar;pintar=function(){S._antesNov=AL.cargado?novedades().length:0;_p5.apply(this,arguments)};
DESPUES.push(function(){botonesSeguir();if(AL.cargado)avisarNuevas(S._antesNov||0)});
setTimeout(function(){cargarAlertas().then(function(){botonesSeguir()})},1500);

/* Panorama más liviano: el tono y la distribución pasan a Indicadores */
var _vInd=VISTAS.indicadores;
VISTAS.indicadores=function(X){return _vInd(X)+'<div class="grid st"><div class="p c6"><h3>Tono de la cobertura<span class="sub">por foco</span></h3>'+sentimientoHTML(X.fc,null,X.cur)+'</div>'+
  '<div class="p c6"><h3>Distribución por nivel de impacto<span class="sub">'+fN(X.m.n)+' noticias</span></h3><div class="nvs">'+nivelesHTML(X.cur)+'</div></div></div>'};

function botonesSeguirRefrescar(){$$('#vista .seguir').forEach(function(b){var ya=AL.lista.some(function(a){return normT(a.termino)===normT(b.dataset.term)});b.classList.toggle('ok',ya);b.textContent=ya?'Siguiendo':'🔔 Seguir'})}

/* ====================== tu radar personal: temas, palabras y asistente ====================== */
var PREF=(R.pref&&R.pref.focos&&R.pref.focos.length)?R.pref:null;
function misTemas(){return PREF?PREF.focos.filter(function(c){return CATS.indexOf(c)>=0}):[]}
function nombreCorto(){if(ADMIN)return'';var n=String(R.n||'').split(' · ')[0].trim();return n.split(/\s+/)[0]||''}
function verMisTemas(){var t=misTemas();S.f.cats=t.length&&t.length<CATS.length?t.slice():CATS.slice()}
if(PREF)verMisTemas();
function esMisTemas(){var t=misTemas();return t.length>0&&t.length<CATS.length&&S.f.cats.length===t.length&&t.every(function(c){return S.f.cats.indexOf(c)>=0})}
function botonMisTemas(){var sf=$('#sf');if(!sf||!PREF||misTemas().length>=CATS.length)return;if(!sf.querySelector('[data-mis]')){var t=sf.querySelector('[data-todos]');if(t)t.insertAdjacentHTML('afterend','<button class="fch" data-mis="1" style="--c:#8B5CF6"><i></i>Mis temas</button>')}
  var b=sf.querySelector('[data-mis]');if(b){var on=esMisTemas();b.classList.toggle('on',on);if(on)$$('#sf .fch[data-c]').forEach(function(x){x.classList.remove('on','solo')})}}
var _syncB=syncBarra;syncBarra=function(){_syncB.apply(this,arguments);botonMisTemas()};
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  var mb=t.closest('[data-mis]');if(mb){e.preventDefault();e.stopPropagation();verMisTemas();pintar();return}
  var tb=t.closest('[data-vertodo]');if(tb){e.preventDefault();e.stopPropagation();S.f.cats=CATS.slice();pintar();return}
  var pb=t.closest('[data-perfil]');if(pb){e.preventDefault();e.stopPropagation();abrirPerfil(false);return}
  var ch=t.closest('[data-pt]');if(ch){e.preventDefault();ch.classList.toggle('on');return}
  if(t.closest('[data-pcerrar]')||t.id==='perfil'){cerrarPerfil();return}
  if(t.closest('[data-pguardar]')){guardarPerfil();return}
},true);

function listaY(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1]}
function asistenteHTML(){
  var h=S.f.h,ini=now()-h*H,tm=PREF?misTemas():CATS.slice(),todos=tm.length>=CATS.length;
  var rs=S.rows.filter(function(r){return r.ts>ini&&tm.indexOf(r.cat)>=0});
  var gr=rs.filter(function(r){return r.crit>=4}).sort(function(a,b){return b.crit-a.crit||b.ts-a.ts});
  var cnt={};rs.forEach(function(r){cnt[r.cat]=(cnt[r.cat]||0)+1});var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]})[0];
  var nom=nombreCorto(),saludo=(nom?'Hola, '+esc(nom)+'. ':'');
  var temasTxt=todos?'todos los temas':esc(listaY(tm));
  var p1=saludo+'En '+temasTxt+' salieron <b>'+fN(rs.length)+' noticias</b> '+(h===24?'en el último día':h===48?'en los últimos 2 días':'en las últimas '+h+' horas')+(rs.length?'; <b>'+fN(gr.length)+'</b> '+(gr.length===1?'es':'son')+' de impacto alto o crítico.':'.');
  var p2=top&&!todos&&tm.length>1?' El tema con más movimiento es <b>'+esc(top)+'</b> ('+fN(cnt[top])+').':'';
  var g=gr[0],p3=g?'<div class="as-g"><span class="cr c'+g.crit+'" style="--cc:'+CRC[g.crit]+'">'+g.crit+'</span><div><div class="as-l">Lo más grave en tus temas</div>'+(g.url?'<a href="'+esc(g.url)+'" target="_blank" rel="noopener noreferrer">'+esc(g.t)+'</a>':esc(g.t))+'<div class="as-m">'+esc(g.cat)+' · '+esc(g.src||'')+' · '+hhmm(g.ts)+'</div></div></div>':'';
  var pal=PREF&&PREF.palabras&&PREF.palabras.length?'<div class="as-p"><span class="as-l">Tus palabras</span>'+PREF.palabras.map(function(w){var n=S.rows.filter(function(r){return r.ts>ini&&normT(r.t).indexOf(normT(w))>=0}).length;return'<button class="as-w" data-vsub="'+esc((tm[0]||CATS[0]))+'|'+esc(w)+'" title="Ver noticias con «'+esc(w)+'»">'+esc(w)+' <b>'+n+'</b></button>'}).join('')+'</div>':'';
  var nv=AL.cargado?novedades().length:0,pal2=nv?'<div class="as-n">Tienes <b>'+nv+'</b> '+(nv===1?'novedad':'novedades')+' en tus alertas. Ábrelas en la campana.</div>':'';
  var acc=PREF?'<div class="as-b">'+(esMisTemas()?'<button class="btn" data-vertodo="1">Ver todos los temas</button>':(misTemas().length<CATS.length?'<button class="btn" data-mis="1">Ver solo mis temas</button>':''))+'<button class="btn" data-perfil="1">Editar mis temas</button></div>'
    :'<div class="as-b"><button class="btn pri" data-perfil="1">Personalizar mi radar</button></div>';
  return'<div class="p asist"><div class="as-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5" opacity=".5"/><path d="M12 12l6-4.5"/><circle cx="15.5" cy="7" r="1.3" fill="currentColor" stroke="none"/></svg></div><div class="as-c"><div class="as-t">Tu radar personal</div><p class="as-x">'+p1+p2+'</p>'+p3+pal+pal2+(PREF?'':'<p class="as-x as-s">Elige tus temas y palabras: el resumen, los titulares y las alertas se ajustan a lo que te importa.</p>')+'</div>'+acc+'</div>';
}
var _vPan2=VISTAS.panorama;VISTAS.panorama=function(X){return asistenteHTML()+_vPan2.apply(this,arguments)};

function abrirPerfil(primera){cerrarPerfil();var tm=PREF?misTemas():CATS.slice(),pal=PREF&&PREF.palabras?PREF.palabras.join(', '):'';
  var d=document.createElement('div');d.id='perfil';
  d.innerHTML='<div class="mp-c" role="dialog" aria-modal="true" aria-labelledby="mpT"><h3 id="mpT">'+(primera?'Arma tu radar':'Mis temas y palabras')+'</h3>'+
   '<p class="nota">Elige los temas que quieres seguir. El resumen, los titulares y tu asistente se ajustan a ellos. Puedes cambiarlos cuando quieras.</p>'+
   '<div class="mp-chips">'+CATS.map(function(c){return'<button type="button" class="'+(tm.indexOf(c)>=0?'on':'')+'" data-pt="'+esc(c)+'" style="--c:'+COL[c]+'"><i></i>'+esc(c)+'</button>'}).join('')+'</div>'+
   '<label class="alab" for="mpw">Palabras para seguir, separadas por comas · hasta 3</label><input id="mpw" maxlength="120" value="'+esc(pal)+'" placeholder="Ej. dengue, Ecopetrol, paro camionero" autocomplete="off">'+
   '<label class="chk"><input type="checkbox" id="mpa" checked> Avisarme por correo cuando aparezcan</label>'+
   '<div class="mp-b"><button class="btn" data-pcerrar="1">'+(primera?'Ahora no':'Cancelar')+'</button><button class="btn pri" data-pguardar="1">Guardar</button></div></div>';
  document.body.appendChild(d);requestAnimationFrame(function(){d.classList.add('abre')});var c=d.querySelector('[data-pt]');if(c)c.focus()}
function cerrarPerfil(){var d=$('#perfil');if(d)d.remove()}
function guardarPerfil(){var focos=$$('#perfil [data-pt].on').map(function(b){return b.dataset.pt});if(!focos.length){avisar('Elige al menos un tema');return}
  var palabras=($('#mpw').value||'').split(',').map(function(x){return x.replace(/[<>"'`\\]/g,'').trim()}).filter(function(x){return x.length>=3}).slice(0,3),avisos=$('#mpa').checked;
  var antes=PREF;PREF={focos:focos,palabras:palabras};verMisTemas();cerrarPerfil();pintar();avisar('Listo: tu radar quedó ajustado'+(avisos&&palabras.length?' y tus alertas creadas':'')+'.');
  api('preferencias',{pref:PREF,avisos:avisos}).then(function(j){if(!j||!j.ok){PREF=antes;pintar();avisar((j&&j.error)||'No se pudo guardar');return}PREF=j.pref;if(j.alertas){AL.lista=j.alertas;AL.cargado=true;pintarCampana();botonesSeguirRefrescar()}}).catch(function(){PREF=antes;pintar();avisar('Sin conexión: no se guardaron tus temas')})}
document.addEventListener('keydown',function(e){if(e.key==='Escape')cerrarPerfil()});
// Primera vez de una cuenta de prueba sin temas: se le ofrece armar su radar.
if(!ADMIN&&!PREF)setTimeout(function(){if(S.cargado&&!$('#perfil'))abrirPerfil(true)},2500);
