/* =====================================================================================
   v9 · Colores validados, cada vista con su propio propósito, gráficas reales y filtros claros.
   Resumen: qué pasa hoy. Tendencias: qué sube y qué baja (gráficas). Territorio: dónde pasa.
   Noticias: leerlo todo.
   ===================================================================================== */

/* ---------- Paleta: siete grupos en orden fijo, validada para daltonismo en claro y en oscuro ---------- */
// Los tonos y su orden salen de una paleta probada con simuladores de daltonismo. El orden importa:
// así dos grupos vecinos nunca se confunden. Buenas y malas usan azul y rojo, que también se distinguen
// con daltonismo (verde contra rojo no). La gravedad usa los colores de estado, siempre con número y texto.
var PAL9={
  oscuro:{g:['#338ced','#e76624','#00a888','#d28e05','#e24d8b','#0aac23','#9887ef'],otros:'#7c8798'},
  claro:{g:['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17','#6a4ce2'],otros:'#8c8c8c'}
};
var EST9={bueno:'#0aac23',aviso:'#fbb315',serio:'#f18a59',critico:'#dc3c3d',neutro:'#94A3B8'};
function claro9(){return document.body.classList.contains('light')}
function cv9(n){var v=getComputedStyle(document.body).getPropertyValue(n).trim();return v||'#888888'}
function aplicarPaleta9(){
  var p=PAL9[claro9()?'claro':'oscuro'],dest=claro9()?'#0b0b0b':'#ffffff';
  GRUPO_ORDEN.forEach(function(g,i){COLG[g]=g==='Otros temas'?p.otros:(p.g[i]||p.otros)});
  // Los temas de un grupo comparten su color, con pasos de luz distintos. El nombre siempre los acompaña.
  GRUPO_ORDEN.forEach(function(g){(GRUPOS[g]||[]).forEach(function(f,i){COL[f]=i?mix(COLG[g],dest,[0,.22,.36,.48][i]||.48):COLG[g]})});
}
aplicarPaleta9();
var _aplicarModo9=aplicarModo;
aplicarModo=function(claro){_aplicarModo9.apply(this,arguments);aplicarPaleta9()};

/* ---------- utilidades ---------- */
function suma9(a,i0,i1){var s=0;for(var i=Math.max(0,i0);i<Math.min(a.length,i1);i++)s+=a[i]||0;return s}
function prom9(a){return a.length?suma9(a,0,a.length)/a.length:0}
// Series diarias del histórico según los filtros: temas elegidos, o el departamento si hay uno.
function serie9(campo,temas){
  var p=P();if(!p)return[];var L=p.fechas.length,o=new Array(L).fill(0);
  if(S.f.dep&&p.series.depto&&p.series.depto[S.f.dep]){var d=p.series.depto[S.f.dep][campo]||[];return d.slice()}
  (temas||S.f.cats).forEach(function(f){var s=p.series.tema&&p.series.tema[f];if(!s||!s[campo])return;for(var i=0;i<L;i++)o[i]+=s[campo][i]||0});
  return o;
}
function grupoSerie9(g,campo){var p=P(),L=p.fechas.length,o=new Array(L).fill(0);
  (GRUPOS[g]||[]).forEach(function(f){if(S.f.cats.indexOf(f)<0)return;var s=p.series.tema&&p.series.tema[f];if(!s||!s[campo])return;for(var i=0;i<L;i++)o[i]+=s[campo][i]||0});return o}
function ticksX9(n,max){var paso=Math.max(1,Math.ceil(n/max)),o=[];for(var i=n-1;i>=0;i-=paso)o.push(i);return o}
function techo9(v){if(v<=5)return 5;var e=Math.pow(10,Math.floor(Math.log10(v))),m=v/e;return(m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*e}

/* ---------- Gráfica: buenas y malas por día (barras divergentes) ---------- */
function dBalance9(c,w,h,T,o){
  var n=o.pos.length;if(!n){txt(c,'Sin datos',w/2,h/2,'500 13px Inter',T.dim,'center');return}
  var mL=38,mR=8,mT=8,mB=22,pw=w-mL-mR,ph=h-mT-mB,mid=mT+ph/2;
  var mx=techo9(Math.max(1,Math.max.apply(null,o.pos),Math.max.apply(null,o.neg)));
  var Y=function(v){return mid-v/mx*(ph/2)},bw=pw/n,gap=bw>=6?2:bw>=3?1:0,ancho=Math.max(1,bw-gap);
  var cp=cv9('--pos'),cn=cv9('--neg');
  // rejilla: solo +máx, 0 y −máx, finas
  [mx,mx/2,0,-mx/2,-mx].forEach(function(v){var y=Math.round(Y(v))+.5;c.strokeStyle=v===0?(T.dark?'#474747':'#c2c2c2'):T.grid;c.lineWidth=1;c.beginPath();c.moveTo(mL,y);c.lineTo(w-mR,y);c.stroke();
    if(v!==mx/2&&v!==-mx/2)txt(c,fN(Math.abs(v)),mL-6,y,'500 10px Inter',T.dim,'right','middle')});
  for(var i=0;i<n;i++){var x=mL+i*bw+gap/2,yp=Y(o.pos[i]),yn=Y(-o.neg[i]),r=Math.min(4,ancho/2);
    if(o.pos[i]>0){c.fillStyle=cp;rr(c,x,yp,ancho,mid-yp,r);c.fill();c.fillRect(x,mid-Math.min(r,mid-yp),ancho,Math.min(r,mid-yp))}
    if(o.neg[i]>0){c.fillStyle=cn;rr(c,x,mid,ancho,yn-mid,r);c.fill();c.fillRect(x,mid,ancho,Math.min(r,yn-mid))}}
  txt(c,'▲ favorables',mL+4,mT+10,'600 10.5px Inter',T.mute,'left');txt(c,'▼ desfavorables',mL+4,h-mB-6,'600 10.5px Inter',T.mute,'left');
  ticksX9(n,Math.max(3,Math.floor(pw/70))).forEach(function(i){txt(c,fechaDM(o.fechas[i]),mL+i*bw+bw/2,h-6,'500 10px Inter',T.dim,'center')});
  return{move:function(ev,el){var rc=el.getBoundingClientRect(),x=ev.clientX-rc.left,i=Math.floor((x-mL)/bw);if(i<0||i>=n){tip();return}
    var b=o.pos[i]+o.neg[i]?Math.round((o.pos[i]-o.neg[i])/(o.tot[i]||o.pos[i]+o.neg[i])*100):0;
    tip(ev,'<b>'+fechaDM(o.fechas[i])+'</b><br>Favorables: <b>'+fN(o.pos[i])+'</b><br>Desfavorables: <b>'+fN(o.neg[i])+'</b><br>Balance: <b>'+balTxt(b)+'</b> de cada 100')},
    out:function(){tip()}};
}

/* ---------- Gráfica: mapa de calor, cada grupo día por día ---------- */
// Escala de un solo tono (azul): más oscuro en claro, o más brillante en oscuro = más noticias de lo normal para ese grupo.
var CALOR9={claro:['#e7f1fd','#b6d5f8','#84b9f3','#519ced','#2370cd','#0f4a96'],oscuro:['#142742','#1b3f6e','#1b64be','#338ced','#6aabf1','#b6d5f8']};
var CORTES9=[.5,.8,1.2,1.6,2.2];
function claseCalor9(r){for(var i=0;i<CORTES9.length;i++)if(r<CORTES9[i])return i;return CORTES9.length}
function dCalor9(c,w,h,T,o){
  var filas=o.filas,n=o.fechas.length;if(!filas.length||!n){txt(c,'Sin datos',w/2,h/2,'500 13px Inter',T.dim,'center');return}
  var lw=w<560?92:138,mT=4,mB=20,rh=Math.max(16,Math.min(26,(h-mT-mB)/filas.length)),cw=(w-lw-4)/n,gap=cw>=5?2:1,esc9=CALOR9[T.dark?'oscuro':'claro'];
  filas.forEach(function(f,j){var y=mT+j*rh;
    c.fillStyle=f.col;c.beginPath();c.arc(8,y+rh/2,4,0,7);c.fill();
    var nom=f.nom;c.font='600 11px Inter';while(c.measureText(nom).width>lw-22&&nom.length>4)nom=nom.slice(0,-2)+'…';
    txt(c,nom,16,y+rh/2,'600 11px Inter',T.ink,'left','middle');
    for(var i=0;i<n;i++){var v=f.v[i],r=f.prom?v/f.prom:0;c.fillStyle=v?esc9[claseCalor9(r)]:(T.dark?'rgba(148,163,184,.06)':'rgba(15,23,42,.04)');
      rr(c,lw+i*cw+gap/2,y+1,Math.max(1,cw-gap),rh-2,Math.min(3,(cw-gap)/2));c.fill()}});
  ticksX9(n,Math.max(3,Math.floor((w-lw)/72))).forEach(function(i){txt(c,fechaDM(o.fechas[i]),lw+i*cw+cw/2,h-5,'500 10px Inter',T.dim,'center')});
  return{move:function(ev,el){var rc=el.getBoundingClientRect(),x=ev.clientX-rc.left,y=ev.clientY-rc.top,i=Math.floor((x-lw)/cw),j=Math.floor((y-mT)/rh);
    if(i<0||i>=n||j<0||j>=filas.length){tip();return}var f=filas[j],v=f.v[i],r=f.prom?v/f.prom:0;
    tip(ev,'<b>'+esc(f.nom)+'</b> · '+fechaDM(o.fechas[i])+'<br><b>'+fN(v)+'</b> noticias<br>'+(f.prom?(r>=1.2?'Por encima':r<.8?'Por debajo':'Cerca')+' de su promedio ('+fN(Math.round(f.prom))+' al día)':''))},
    out:function(){tip()}};
}
function leyendaCalor9(){var e=CALOR9[claro9()?'claro':'oscuro'],et=['menos de la mitad','','normal','','','el doble o más'];
  return'<div class="c9ley" aria-hidden="true"><span>Menos de lo normal</span>'+e.map(function(x,i){return'<i style="background:'+x+'" title="'+et[i]+'"></i>'}).join('')+'<span>Más de lo normal</span></div>'}

/* ---------- Bloque de gráficas de Tendencias ---------- */
function graficas9(){
  var p=P();if(!p||!p.fechas||p.fechas.length<8)return'';
  var N=Math.min(rangoN(),p.fechas.length),ini=p.fechas.length-N,fe=p.fechas.slice(ini),movil=window.innerWidth<640;
  var pos=serie9('p').slice(ini),neg=serie9('n').slice(ini),vol=serie9('v').slice(ini);
  var tp=suma9(pos,0,N),tn=suma9(neg,0,N),tv=suma9(vol,0,N),bal=tv?Math.round((tp-tn)/tv*100):0;
  var dep=S.f.dep?' en '+esc(nomDep(S.f.dep)):'';
  var balance='<div class="p c8 g9"><h3>Tono de los titulares por día'+dep+'<span class="sub">'+selRango()+' '+ayuda('Cada barra es un día. Hacia arriba, los titulares con palabras favorables; hacia abajo, los que tienen palabras desfavorables. Los neutros no se dibujan. Es el tono de las palabras del titular según una lista pública, no el estado del país, y lo favorable cuenta igual que lo desfavorable.')+'</span></h3>'+
    '<div class="g9res"><span><i class="g9sw" style="background:var(--pos)"></i>Favorables <b>'+fN(tp)+'</b></span><span><i class="g9sw" style="background:var(--neg)"></i>Desfavorables <b>'+fN(tn)+'</b></span><span>Neutros <b>'+fN(Math.max(0,tv-tp-tn))+'</b></span></div>'+
    reg('g9b',0,movil?190:230,function(c,w,hh,T){var vt=vol;return dBalance9(c,w,hh,T,{pos:pos,neg:neg,tot:vt,fechas:fe})})+'</div>';
  // Tensión del país (antes estaba en Resumen)
  var pt=pronDe('indice','Tensión'),ts=p.tension||[],ten='';
  if(ts.length>7&&pt){var tr=ult(ts,N),u=ts[ts.length-1];
    ten='<div class="p c4 g9"><h3>Tensión del país<span class="sub">'+ayuda('50 es un día normal frente a las cuatro semanas anteriores. Sube cuando pesan más las noticias de seguridad y las graves dentro del total. El volumen total solo entra cuando los días comparados se capturaron con el mismo retraso. Línea punteada: lo esperado para los próximos 7 días.')+'</span></h3>'+
      '<div class="g9ten"><b>'+Math.round(u[1])+'</b><span>de 100 · '+esc(String(u[5]||'').toLowerCase())+' · '+fechaDM(u[0])+'</span></div>'+tensionComp10(u)+
      reg('g9t',0,movil?170:206,function(c,w,hh,T){return dPron(c,w,hh,T,{real:tr.map(function(x){return x[1]}),fechas:tr.map(function(x){return x[0]}),fut:pt.futuro,min:0,max:100,col:EST9.aviso,zonas:[[65,80,EST9.serio],[80,100,EST9.critico]]})})+'</div>'}
  // Mapa de calor por grupo
  var gs=GRUPO_ORDEN.filter(function(g){return(GRUPOS[g]||[]).some(function(f){return S.f.cats.indexOf(f)>=0})});
  var Nc=Math.min(N,window.innerWidth<480?21:movil?30:90),ic=p.fechas.length-Nc;
  var filas=gs.map(function(g){var v=grupoSerie9(g,'v').slice(ic),pr=prom9(v);return{nom:g,col:COLG[g],v:v,prom:pr}}).filter(function(f){return f.prom>0});
  var L=p.fechas.length,cam=S.f.cats.map(function(f){var s=p.series.tema&&p.series.tema[f];if(!s)return null;var a=suma9(s.v,L-7,L),b=suma9(s.v,L-14,L-7);if(b<10&&a<10)return null;return{f:f,a:a,b:b,pct:b?(a-b)/b*100:100}}).filter(Boolean).sort(function(x,y){return y.pct-x.pct});
  var lista=cam.length>10?cam.slice(0,5).concat(cam.slice(-5)):cam,altoSB=lista.length*31+6;
  var altoC=Math.max(90,filas.length*(movil?22:24)+26,movil?0:altoSB-30);
  var calor=filas.length?'<div class="p '+(lista.length?'c7':'c12')+' g9"><h3>Cada grupo, día por día<span class="sub">últimos '+fN(Nc)+' días '+ayuda('Cada cuadro es un día. El color compara ese día con el promedio del mismo grupo en el periodo: así un grupo pequeño también muestra sus picos. Pasa el cursor para ver la cifra.')+'</span></h3>'+
    (S.f.dep?'<p class="v3nota">Con un departamento elegido, este cuadro muestra todo el país: el histórico por grupo no se separa por departamento.</p>':'')+
    reg('g9c',0,altoC,function(c,w,hh,T){return dCalor9(c,w,hh,T,{filas:filas,fechas:p.fechas.slice(ic)})})+leyendaCalor9()+'</div>':'';
  // Qué sube y qué baja: últimos 7 días completos frente a los 7 anteriores, por tema
  var subeBaja='';
  if(lista.length){var mxp=Math.max.apply(null,lista.map(function(x){return Math.min(150,Math.abs(x.pct))}).concat([10]));
    subeBaja='<div class="p c5 g9"><h3>Qué sube y qué baja<span class="sub">últimos 7 días frente a los 7 anteriores '+ayuda('Cambio en el número de noticias de cada tema. Más cobertura no es ni favorable ni desfavorable: dice dónde está poniendo la atención la prensa.')+'</span></h3><div class="sb9">'+
      lista.map(function(x){var w=Math.min(150,Math.abs(x.pct))/mxp*50,up=x.pct>=0;return'<button type="button" class="sb9f" data-v3t="'+esc(x.f)+'" title="'+esc(x.f)+': '+fN(x.a)+' noticias frente a '+fN(x.b)+'">'+
        '<span class="n"><i style="background:'+COL[x.f]+'"></i>'+esc(corto(x.f))+'</span><span class="b"><span class="eje"></span><span class="bar '+(up?'up':'dn')+'" style="'+(up?'left:50%':'right:50%')+';width:'+w.toFixed(1)+'%;background:'+COL[x.f]+'"></span></span>'+
        '<span class="v">'+(up?'▲':'▼')+' '+pctTxt(x.pct)+'</span></button>'}).join('')+'</div></div>'}
  // Lo que se salió de lo normal el último día (antes estaba en Resumen)
  var pic=picosLista(),picos='<div class="p c12 g9 pic9"><h3>Lo que se salió de lo normal<span class="sub">último día completo frente a lo esperado '+ayuda('Un tema o un departamento aparece aquí cuando el último día tuvo bastante más (o menos) noticias de lo que esperaba el modelo.')+'</span></h3>'+
    (pic.length?'<div class="v3chips">'+pic.map(function(x){var col=x.tipo==='tema'?(COL[x.k]||COLG[x.k]||'var(--acc)'):'var(--acc)';return'<button type="button" class="v3chip" '+(x.tipo==='tema'?'data-v3t="'+esc(x.k)+'"':'data-v3d="'+esc(x.k)+'"')+' style="--c:'+col+'"><i></i><b>'+esc(x.nom)+'</b> '+(x.v>0?'▲':'▼')+' '+pctTxt(x.v)+'</button>'}).join('')+'</div>':'<p class="v3nota">El último día todo estuvo dentro de lo esperado.</p>')+'</div>';
  return'<div class="grid g9f">'+picos+'</div><div class="grid g9f">'+balance+ten+'</div><div class="grid g9f g9par">'+(subeBaja||'')+calor+'</div>';
}
var _vTen9=VISTAS.tendencias;
VISTAS.tendencias=function(X){
  var html=_vTen9.apply(this,arguments);if(!P())return html;
  var g=graficas9();if(!g)return html;var i=html.indexOf('<div class="p v3tab">');
  return i<0?html+g:html.slice(0,i)+g+html.slice(i);
};

/* ---------- Territorio: mapa por métrica, ficha completa sin huecos ---------- */
var MET9=[['n','Noticias'],['g','% graves']];
function datosDep9(rs){var o={};rs.forEach(function(r){if(r.amb!=='Regional'||!r.iso||!MAPA[r.iso])return;var a=o[r.iso]||(o[r.iso]={n:0,g:0,p:0,m:0});a.n++;if(r.crit>=4)a.g++;if(r.sent>0)a.p++;else if(r.sent<0)a.m++});return o}
function valorMet9(a,m){if(!a||!a.n)return null;if(m==='n')return a.n;if(a.n<5)return null;return m==='g'?a.g/a.n*100:(a.p-a.m)/a.n*100}
function escalaMet9(m,T){
  if(m==='b')return T.dark?['#eb6263','#8a3c46','#383838','#2f5f9e','#519ced']:['#dc3c3d','#ef9a9a','#efefef','#8fb8ee','#2370cd'];
  if(m==='g')return T.dark?['#2a1d18','#5e3424','#9a4f2e','#d2703f','#f18a59']:['#fde9de','#f8c3a6','#f18a59','#c9592a','#8f3a17'];
  return T.dark?['#142742','#1b3f6e','#1b64be','#338ced','#84b9f3']:['#dcebfc','#9dc8f7','#519ced','#2370cd','#0e3d7e'];
}
function dMapa9(c,w,h,T,ag,ciud,sel,met){
  var lon0=-82.4,lon1=-66.4,lat0=-4.6,lat1=13.4,k=Math.min(w/(lon1-lon0),(h-30)/(lat1-lat0))*.985,ox=(w-(lon1-lon0)*k)/2,oy=4;
  var X=function(lo){return ox+(lo-lon0)*k},Y=function(la){return oy+(lat1-la)*k};
  var st=escalaMet9(met,T),vals=Object.keys(ag).map(function(i){return valorMet9(ag[i],met)}).filter(function(v){return v!=null});
  var mx=Math.max.apply(null,vals.concat([1])),lim=met==='b'?Math.max(10,Math.min(60,Math.max.apply(null,vals.map(Math.abs).concat([10])))):met==='g'?Math.max(10,Math.min(100,mx)):mx;
  var t=function(v){if(met==='b')return(v/lim+1)/2;if(met==='g')return v/lim;return Math.pow(v/lim,.62)};
  var P2=[];
  Object.keys(MAPA).forEach(function(iso){var v=valorMet9(ag[iso],met),fill=v==null?(T.dark?'#111C31':'#eef1f5'):ramp(st,met==='b'?t(v):.1+.9*t(v));
    MAPA[iso].forEach(function(ring){c.beginPath();for(var i=0;i<ring.length;i+=2){var x=X(ring[i]/100),y=Y(ring[i+1]/100);i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();
      c.fillStyle=fill;c.fill();c.lineJoin='round';var on=S.hover===iso||sel===iso;c.strokeStyle=on?(T.dark?'#fff':'#0F172A'):T.stroke;c.lineWidth=on?1.8:.6;c.stroke();
      var pr=[];for(var q=0;q<ring.length;q+=2)pr.push(X(ring[q]/100),Y(ring[q+1]/100));P2.push([iso,pr])})});
  if(met==='n'){var mb=Math.max.apply(null,ciud.map(function(x){return x.n}).concat([1]));
    ciud.slice(0,40).forEach(function(ci){var x=X(ci.lon),y=Y(ci.lat),r=3+Math.sqrt(ci.n/mb)*13;c.fillStyle=T.dark?'rgba(255,255,255,.9)':'rgba(15,23,42,.8)';c.beginPath();c.arc(x,y,Math.max(2.2,r*.36),0,7);c.fill();
      c.strokeStyle=T.dark?'rgba(255,255,255,.6)':'rgba(15,23,42,.5)';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,7);c.stroke()});
    ciud.slice(0,w<520?3:5).forEach(function(ci){txt(c,ci.nom,X(ci.lon)+9,Y(ci.lat)-8,'600 11px Inter,sans-serif',T.ink,'left','middle')})}
  // Leyenda de la escala, abajo
  var lx=12,ly=h-16,lw=Math.min(220,w*.55),g2=c.createLinearGradient(lx,0,lx+lw,0);st.forEach(function(s,i){g2.addColorStop(i/(st.length-1),s)});c.fillStyle=g2;rr(c,lx,ly,lw,8,4);c.fill();
  var et=met==='b'?['más desfavorables','más favorables']:met==='g'?['0 %',fN(Math.round(lim))+' % graves']:['menos noticias','más'];
  txt(c,et[0],lx,ly-5,'500 10px Inter',T.dim,'left');txt(c,et[1],lx+lw,ly-5,'500 10px Inter',T.dim,'right');
  return{move:function(ev,el){var rc=el.getBoundingClientRect(),x=ev.clientX-rc.left,y=ev.clientY-rc.top,hit=null;for(var i=0;i<P2.length;i++){if(pip(x,y,P2[i][1])){hit=P2[i][0];break}}
      if(hit!==S.hover){S.hover=hit;el.style.cursor=hit?'pointer':'default';dibujar(el.parentElement)}
      if(hit){var a=ag[hit];tip(ev,'<b>'+esc(DEPTO[hit])+'</b><br>'+(a?'Noticias: <b>'+fN(a.n)+'</b><br>Graves: <b>'+fN(a.g)+'</b>'+(a.n>=5?' ('+fN(Math.round(a.g/a.n*100))+' %)':''):'Sin noticias en el periodo'))}else tip()},
    click:function(ev,el){var rc=el.getBoundingClientRect(),x=ev.clientX-rc.left,y=ev.clientY-rc.top;for(var i=0;i<P2.length;i++){if(pip(x,y,P2[i][1])){S.f.dep=S.f.dep===P2[i][0]?null:P2[i][0];pintar();return}}},
    out:function(ev,el){tip();if(S.hover){S.hover=null;if(el)dibujar(el.parentElement)}}};
}
function miniK9(et,v,d){return'<div class="k9"><span class="e">'+et+'</span><b>'+v+'</b><span class="d">'+d+'</span></div>'}
VISTAS.territorio=function(X){
  cargarPred();
  // El departamento elegido es una selección: el mapa y la lista siempre muestran todo el país.
  var dm=S.f.dep,mm=S.f.mun;if(dm)S.tDep=dm;S.f.dep=null;S.f.mun=null;var cur=ventana(S.f.h);S.f.dep=dm;S.f.mun=mm;
  var met=S.tMet||'n',ag=datosDep9(cur),todosN=0;Object.keys(ag).forEach(function(k){todosN+=ag[k].n});
  var lista=Object.keys(DEPTO).map(function(k){return{iso:k,a:ag[k],v:valorMet9(ag[k],met)}});
  lista.sort(function(a,b){if(a.v==null&&b.v==null)return DEPTO[a.iso].localeCompare(DEPTO[b.iso]);if(a.v==null)return 1;if(b.v==null)return-1;return b.v-a.v});
  var sel=S.tDep&&ag[S.tDep]?S.tDep:(lista[0]&&lista[0].a?lista[0].iso:null);
  var conN=Object.keys(ag).length;
  // Frase principal
  var fr;
  if(conN){var orden=Object.keys(ag).sort(function(a,b){return ag[b].n-ag[a].n}),t0=orden[0],sh=todosN?ag[t0].n/todosN*100:0;
    fr='<b>'+esc(nomDep(t0))+'</b> concentra el '+fN(sh)+' % de las noticias regionales.';
    var gv=orden.filter(function(k){return ag[k].n>=8}).sort(function(a,b){return ag[b].g/ag[b].n-ag[a].g/ag[a].n})[0];
    if(gv&&ag[gv].g)fr+=' La mayor proporción de noticias graves está en <b>'+esc(nomDep(gv))+'</b> ('+fN(Math.round(ag[gv].g/ag[gv].n*100))+' %).';
    var bu=orden.filter(function(k){return ag[k].n>=8}).sort(function(a,b){return(ag[b].p-ag[b].m)/ag[b].n-(ag[a].p-ag[a].m)/ag[a].n})[0];
    if(bu&&ag[bu].p>ag[bu].m)fr+=' El mejor balance, <b>'+esc(nomDep(bu))+'</b>.';
  }else fr='No hay noticias regionales en el periodo y los filtros elegidos.';
  var selMet='<span class="seg v3seg" role="group" aria-label="Colorear el mapa por">'+MET9.map(function(m){return'<button type="button" data-t9m="'+m[0]+'" class="'+(m[0]===met?'on':'')+'">'+m[1]+'</button>'}).join('')+'</span>';
  var fmtV=function(x){if(x.v==null)return x.a?'pocas':'sin noticias';return met==='n'?fN(x.v):met==='g'?fN(Math.round(x.v))+' %':balTxt(Math.round(x.v))};
  var mxv=Math.max.apply(null,lista.map(function(x){return x.v==null?0:Math.abs(x.v)}).concat([1]));
  var filasDep=lista.map(function(x){var w=x.v==null?0:Math.abs(x.v)/mxv*100,col=met==='b'?(x.v>=0?'var(--pos)':'var(--neg)'):met==='g'?EST9.serio:'var(--acc)';
    return'<button type="button" class="d9'+(x.iso===sel?' on':'')+(x.a?'':' cero')+'" data-v3d="'+x.iso+'"><span class="n">'+esc(nomDep(x.iso))+'</span><span class="b"><i style="width:'+w.toFixed(1)+'%;background:'+col+'"></i></span><span class="v">'+fmtV(x)+'</span></button>'}).join('');
  var altoMapa=window.innerWidth<760?380:Math.min(560,Math.max(440,Math.round(window.innerHeight*.62)));
  var html=frase(fr,cap(periodoTxt(S.f.h))+' · toca un departamento en el mapa o en la lista')+
    '<div class="grid t9fila"><div class="p c7 t9mapa"><h3>Mapa de noticias<span class="sub">Colorear por '+selMet+'</span></h3>'+reg('tm9',0,altoMapa,function(c,w,hh,T){return dMapa9(c,w,hh,T,ag,aggCiu(cur),sel,met)},TD)+'</div>'+
    '<div class="p c5 t9lista"><h3>Los '+Object.keys(DEPTO).length+' departamentos<span class="sub">'+fN(conN)+' con noticias · ordenados por '+MET9.filter(function(m){return m[0]===met})[0][1].toLowerCase()+'</span></h3><div class="d9s" style="max-height:'+(altoMapa-8)+'px">'+filasDep+'</div></div></div>';
  if(!sel)return html;
  // Ficha del departamento: cifras frente al país, temas, tendencia y municipios. Sin espacios vacíos.
  var rs=cur.filter(function(r){return r.iso===sel}),a=ag[sel]||{n:0,g:0,p:0,m:0};
  var pais={n:cur.length,g:cur.filter(function(r){return r.crit>=4}).length,p:cur.filter(function(r){return r.sent>0}).length,m:cur.filter(function(r){return r.sent<0}).length};
  var pg=a.n?a.g/a.n*100:0,pgP=pais.n?pais.g/pais.n*100:0,b=a.n?Math.round((a.p-a.m)/a.n*100):0,bP=pais.n?Math.round((pais.p-pais.m)/pais.n*100):0;
  var cs=typeof cambioSemana==='function'?cambioSemana('depto',sel):null;
  var uno=S.f.cats.length===1,ct=uno?top(cnt(rs,function(r){return r.sub}),7):top(cnt(rs,function(r){return r.cat}),7);
  var s=serieDe('depto',sel),pr=pronDe('depto',sel);
  var ficha='<div class="p t9ficha"><h3>'+esc(nomDep(sel))+'<span class="sub">'+fN(a.n)+' noticias en el periodo</span></h3>'+
    '<div class="k9s">'+miniK9('Noticias',fN(a.n),todosN?fN(Math.round(a.n/todosN*1000)/10)+' % del país':'—')+
      miniK9('Graves',fN(Math.round(pg))+' %','país '+fN(Math.round(pgP))+' %')+
      miniK9('Balance',balTxt(b),'país '+balTxt(bP))+
      (cs&&isFinite(cs.pct)?miniK9('Semana',flecha(cs.pct)+' '+pctTxt(cs.pct),'frente a la anterior'):miniK9('Graves',fN(a.g),'nivel 4 o 5'))+'</div>'+
    (ct.length?'<h4 class="v3h4">'+(uno?'Subtemas de '+esc(corto(S.f.cats[0])):'Temas')+'</h4>'+barras(ct.map(function(x){return{l:uno?x[0]:corto(x[0]),v:x[1],c:uno?COL[S.f.cats[0]]:COL[x[0]]}})):'')+
    (s&&pr?'<h4 class="v3h4">Noticias por día · últimos '+fN(rangoN())+' y próximos 7 '+selRango()+'</h4>'+reg('tdp9',0,150,function(c,w,hh,T){var N=rangoN();return dPron(c,w,hh,T,{real:ult(s.v,N),fechas:ult(P().fechas,N),fut:pr.futuro})}):'')+'</div>';
  var mu=top(cnt(rs.filter(function(r){return r.ciu&&r.ciu!=='Sin ciudad'&&r.ciu!=='Sin dato'}),function(r){return r.ciu}),8);
  var munis=mu.length?'<div class="p t9muni"><h3>Municipios con más noticias<span class="sub">toca uno para ver sus noticias</span></h3>'+
    barras(mu.map(function(x){var gr=rs.filter(function(r){return r.ciu===x[0]&&r.crit>=4}).length;return{l:x[0],v:x[1],c:'var(--acc)',attr:'data-v5m="'+esc(x[0])+'" data-v5d="'+sel+'"',extra:'<span class="t">'+(gr?fN(gr)+' graves':'')+'</span>'}}))+'</div>':'';
  var ls=titulares(rs,mu.length?7:6);
  var noticias='<div class="p t9not"><h3>Noticias de '+esc(nomDep(sel))+'<span class="sub">primero las más graves</span></h3>'+titularesHTML(ls,true)+
    (rs.length>ls.length?'<a href="#" class="v3mas" data-v5dep="'+sel+'">Ver las '+fN(rs.length)+' noticias de '+esc(nomDep(sel))+' →</a>':'')+'</div>';
  return html+'<div class="grid t9fila"><div class="c5 t9col">'+ficha+munis+'</div><div class="c7 t9col">'+noticias+'</div></div>';
};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-t9m]');if(!b)return;e.preventDefault();S.tMet=b.dataset.t9m;pintar()});

/* ---------- Filtros: cada vista dice cuáles aplican ---------- */
var NOAPLICA9={
  hoy:{vivo:['gper'],hist:['gper','smun','sc','sto','sq']},
  tendencias:['gper','smun','sc','sto','sq'],
  territorio:['smun'],noticias:[],boletin:[],accesos:['gper','sf','sdep','smun','sc','sto','sq']
};
var NOMF9={gper:'Periodo',sf:'Temas',sdep:'Departamento',smun:'Municipio',sc:'Nivel',sto:'Tono',sq:'Buscar'};
function marcarFiltros9(){
  var bar=$('#barra');if(!bar)return;var r=NOAPLICA9[S.vista]||[];
  if(!Array.isArray(r))r=['7','30','90'].indexOf(String(S.per))>=0?r.hist:r.vivo;
  Object.keys(NOMF9).forEach(function(id){var el=document.getElementById(id);if(!el)return;var g=el.closest('.grp')||el;var na=r.indexOf(id)>=0;g.classList.toggle('na9',na);g.title=na?'Este filtro no cambia esta vista':''});
  var nota=document.getElementById('nota9');if(!nota){nota=document.createElement('div');nota.id='nota9';nota.className='nota9';bar.appendChild(nota)}
  var txt9=S.vista==='tendencias'?'Tendencias usa el histórico diario: aquí cuentan los temas y el departamento.':
    S.vista==='hoy'&&r.indexOf('sq')>=0?'En 7, 30 y 90 días el resumen usa el histórico diario: cuentan los temas y el departamento.':
    S.vista==='hoy'?'El periodo del resumen se elige arriba del resumen (Hoy, Ayer, 7, 30 o 90 días).':
    S.vista==='territorio'?'En Territorio el municipio se elige tocándolo en la ficha del departamento.':'';
  var lst=r.filter(function(id){return id!=='gper'||S.vista!=='hoy'}).map(function(id){return NOMF9[id]});
  nota.innerHTML=txt9?txt9+(lst.length&&S.vista!=='hoy'||lst.length>1?' No aplican: '+esc(lst.join(', '))+'.':''):'';
  nota.style.display=txt9?'':'none';
}
DESPUES.push(marcarFiltros9);
