/* ====================== componentes de vista ====================== */
function chipCrit(n){return'<span class="chipc" style="--cc:'+CRC[n]+'" title="'+NIVEL[n]+'">'+n+'</span>'}
function deltaHTML(d,dir,abs,suf){
  var ant=anteriorTxt(S.f.h);
  if(d===null||d===undefined)return'<span class="d neu">Sin datos de '+ant+' para comparar</span>';
  var u=suf||'%',flat=Math.abs(d)<(abs?1:3),cl=flat||dir===0?'neu':((d>0)===(dir>0)?'good':'bad');
  if(flat)return'<span class="d neu">Igual que '+ant+'</span>';
  var cant=(abs?f1(Math.abs(d)):fN(Math.abs(d)))+(u==='%'?'%':' '+u.trim());
  var ver=cl==='good'?' · <b>mejora</b>':cl==='bad'?' · <b>empeora</b>':'';
  return'<span class="d '+cl+'">'+(d>0?'Subió ':'Bajó ')+cant+' frente '+(ant.indexOf('el ')===0?'al '+ant.slice(3):'a '+ant)+ver+'</span>';
}
function kpiDefs(X){
  var m=X.m,mp=X.mp,h=S.f.h,acc=accC(TD),cur=X.cur;
  var sp=function(fn){return serie(cur,h,fn)};
  var pul=function(b){var a4=0,ng=0,sm=0;b.forEach(function(r){if(r.crit>=4)a4++;if(r.sent<0)ng++;sm+=r.crit});return pulsoDe(b.length,a4,ng,b.length?sm/b.length:0)};
  var avg=function(b){return b.length?suma(b.map(function(r){return r.crit}))/b.length:0};
  var nss=function(b){var p=0,q=0;b.forEach(function(r){if(r.sent>0)p++;else if(r.sent<0)q++});return b.length?(p-q)/b.length*100:0};
  var conc=m.hhi>=.25?'Alta':m.hhi>=.12?'Media':'Baja';
  var edad=m.fresca>=90?f1(m.fresca/60):fN(m.fresca),edu=m.fresca>=90?'horas':'min';
  return[
   {n:'Noticias publicadas',v:fN(m.n),u:'noticias',d:delta(m.n,mp.n),dir:0,s:sp(function(b){return b.length}),q:'Total de noticias en el periodo.',info:'Cuántas noticias salieron. La flecha compara con el periodo anterior de igual duración.'},
   {n:'Noticias por hora',v:f1(m.vel),u:'por hora',d:delta(m.vel,mp.vel),dir:0,s:sp(function(b,hb){return b.length/hb}),q:'Ritmo promedio de publicación.',info:'Noticias divididas entre las horas del periodo.'},
   {n:'Nivel de tensión',v:m.pulso,u:'de 100',d:delta(m.pulso,mp.pulso),dir:-1,col:etqPulso(m.pulso)[3],s:sp(pul),q:'0 es calma total, 100 es crisis.',info:'Combina cuántas noticias son graves, cuántas son desfavorables y la gravedad promedio.'},
   {n:'Noticias graves',v:f1(m.tasa*100),u:'% del total',d:m.n&&mp.n?(m.tasa-mp.tasa)*100:null,dir:-1,abs:1,suf:' pts',s:sp(function(b){return b.length?b.filter(function(r){return r.crit>=4}).length/b.length*100:0}),q:'Porcentaje con gravedad 4 o 5.',info:'De cada 100 noticias, cuántas son graves o muy graves.'},
   {n:'Muy graves',v:fN(m.c5),u:'noticias',d:delta(m.c5,mp.c5),dir:-1,col:'#C9654F',s:sp(function(b){return b.filter(function(r){return r.crit>=5}).length}),q:'Hechos de máxima gravedad, nivel 5.',info:'Atentados, tragedias, emergencias y hechos similares.'},
   {n:'Gravedad promedio',v:f1(m.avg),u:'de 5',d:m.n&&mp.n?m.avg-mp.avg:null,dir:-1,abs:1,suf:'',s:sp(avg),q:'1 es informativa, 5 es muy grave.',info:'Promedio de la gravedad de todas las noticias.'},
   {n:'Tono',v:(m.nss>0?'+':'')+f1(m.nss),u:tonoTxt(m.nss),d:m.n&&mp.n?m.nss-mp.nss:null,dir:1,abs:1,suf:' pts',col:m.nss<-8?cv9('--neg'):m.nss>8?cv9('--pos'):'#93A7BA',s:sp(nss),q:'Negativo: más noticias desfavorables que favorables.',info:'Favorables menos desfavorables, sobre el total, por 100. Va de −100 a +100.'},
   {n:'Departamentos con noticias',v:m.nd,u:'de 33',d:delta(m.nd,mp.nd),dir:0,s:sp(function(b){var o={};b.forEach(function(r){if(r.amb==='Regional'&&r.iso&&r.iso!=='SIN-DEPTO')o[r.iso]=1});return Object.keys(o).length}),q:'En cuántos departamentos pasó algo.',info:'Departamentos con al menos una noticia.'},
   {n:'Concentración',v:conc,u:'',d:null,dir:0,s:null,nota:conc==='Alta'?'Pocos lugares concentran casi todo.':conc==='Media'?'Algunos lugares pesan más que otros.':'Las noticias están repartidas por el país.',q:'¿Todo pasa en pocos lugares?',info:'Índice HHI de 0 a 1 sobre los departamentos. Valor actual '+f1(m.hhi)+'.'},
   {n:'Medios distintos',v:fN(m.fuentes),u:'medios',d:delta(m.fuentes,mp.fuentes),dir:1,s:sp(function(b){var o={};b.forEach(function(r){o[r.src]=1});return Object.keys(o).length}),q:'Cuántos medios publicaron.',info:'Los 5 medios más activos aportan el '+fN(m.top5*100)+'% de las noticias.'},
   (function(){var t1=now(),uh=cur.filter(function(r){return r.ts>t1-H}).length,pr=m.vel||0,dif=pr?uh/pr:1;var est=!pr?'':dif>=1.3?'Va más rápido que el promedio del periodo, que es de '+f1(pr)+' por hora.':dif<=.7?'Va más lento que el promedio del periodo, que es de '+f1(pr)+' por hora.':'Va al ritmo normal del periodo, de '+f1(pr)+' por hora.';return{n:'Última hora',v:fN(uh),u:uh===1?'noticia':'noticias',d:null,dir:0,s:null,nota:est,q:'Cuántas noticias salieron en los últimos 60 minutos.',info:'Sirve para saber si en este momento hay más movimiento de lo normal.'}})(),
   {n:'Picos inusuales',v:fN(m.picos),u:m.picos===1?'momento':'momentos',d:null,dir:0,s:null,nota:'El volumen va '+(m.pend>=3?'en aumento':m.pend<=-3?'en descenso':'estable')+'.',q:'Momentos con mucho más movimiento de lo normal.',info:'Bloques de tiempo con volumen muy por encima del promedio.'}
  ];
}
function kpiHTML(X,pre,sel,cls){
  var ks=kpiDefs(X);return(sel?sel.map(function(i){return ks[i]}):ks).map(function(k,i){
    var col=k.col||accC(TD),id=(pre||'k')+i;
    return'<div class="p kpi '+(cls||'c2')+'"><div class="n">'+k.n+'<i title="'+esc(k.info)+'">i</i></div><div class="q">'+k.q+'</div><div class="v">'+k.v+'<small>'+k.u+'</small></div>'+(k.s?deltaHTML(k.d,k.dir,k.abs,k.suf):'<span class="nota">'+(k.nota||'')+'</span>')+(k.s?reg(id,0,34,function(c,w,hh){dSpark(c,w,hh,TD,k.s,col)}):'')+'</div>';
  }).join('');
}
function titularesHTML(lista,verLink,compacto){
  if(!lista.length)return'<div class="vacio">Sin noticias para mostrar.</div>';
  return lista.map(function(r){
    var pq=porQue(r),t=tituloMarcado(r,pq),l=(verLink&&r.url)?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+t+'</a>':t;
    return'<div class="tit"><div class="cr c'+r.crit+'" style="--cc:'+CRC[r.crit]+'" title="'+NIVEL[r.crit]+'">'+r.crit+'</div><div><div class="t">'+l+'</div><div class="pq"><b>'+cap(NIVEL_SIMPLE[r.crit])+'</b> porque '+pq.mot+'.</div><div class="m"><span><span class="dot" style="--c:'+COL[r.cat]+'"></span>'+r.cat+'</span><span>'+esc(r.sub)+'</span><span>'+esc(r.src)+'</span>'+(r.ciu&&r.ciu!=='Sin ciudad'?'<span>'+esc(r.ciu)+'</span>':r.dep&&r.dep!=='Sin departamento'?'<span>'+esc(r.dep)+'</span>':'')+'<span>'+hhmm(r.ts)+'</span></div></div></div>';
  }).join('');
}
function focoCardHTML(f,pre,i,m){
  var col=COL[f.cat],d=f.d,dd=d===null?'nuevo':(Math.abs(d)<3?'estable':(d>0?fN(d)+'% más':fN(Math.abs(d))+'% menos')),dcl=d===null||Math.abs(d)<3?'eq':d>0?'up':'dn';
  var sel=S.f.cats.length===1&&S.f.cats[0]===f.cat?' sel':'';
  var tot=m.n||1,st=f.sub[0];
  return'<div class="p foco'+sel+'" data-foco="'+esc(f.cat)+'" style="--c:'+col+'"><div class="nm"><i></i>'+f.cat+'</div><div class="big">'+fN(f.m.n)+'</div>'+
   '<div class="row"><span class="'+dcl+'">'+dd+'</span><span>'+fN(f.m.n/tot*100)+'% del total</span></div>'+
   '<div class="pbar" title="Tensión '+f.m.pulso+' de 100"><b style="width:'+Math.max(3,f.m.pulso)+'%"></b></div>'+
   '<div class="row"><span>'+etqPulso(f.m.pulso)[2]+' · <b style="color:var(--ink)">'+f.m.pulso+'</b>/100</span><span>'+fN(f.m.a4)+' graves</span></div>'+
   reg(pre+i,0,34,function(c,w,hh){dSpark(c,w,hh,TD,f.sp,col)})+
   '<div class="row" style="margin-top:2px"><span>'+(st?tronca(st[0],18):'—')+'</span><span>Tono '+(f.m.nss>0?'+':'')+fN(f.m.nss)+'</span></div></div>';
}
function subCardsHTML(X,m){
  var cat=S.f.cats[0],col=COL[cat],tot=m.n||1;
  return SUBS[cat].map(function(s,i){
    var rs=X.cur.filter(function(r){return r.sub===s}),mm=M(rs,S.f.h),sp=serie(rs,S.f.h,function(b){return b.length},12);
    return'<div class="p foco" style="--c:'+col+'"><div class="nm"><i></i>'+esc(tronca(s,24))+'</div><div class="big">'+fN(mm.n)+'</div>'+
     '<div class="row"><span>'+fN(mm.n/tot*100)+'% del foco</span><span>gravedad '+f1(mm.avg)+'</span></div>'+
     '<div class="pbar"><b style="width:'+Math.max(3,mm.pulso)+'%"></b></div>'+
     '<div class="row"><span>'+etqPulso(mm.pulso)[2]+' · <b style="color:var(--ink)">'+mm.pulso+'</b>/100</span><span>'+fN(mm.a4)+' graves</span></div>'+
     reg('sc'+i,0,34,function(c,w,hh){dSpark(c,w,hh,TD,sp,col)})+
     '<div class="row" style="margin-top:2px"><span>Tono</span><span>'+(mm.nss>0?'+':'')+fN(mm.nss)+'</span></div></div>'}).join('');
}
function tablaCalor(cols,filas,o){
  o=o||{};var T=o.T||TD,mx=0;
  filas.forEach(function(f){if(f.sep)return;f.v.forEach(function(v){if(v>mx)mx=v})});
  mx=mx||1;var h='<table class="mx'+(o.cls?' '+o.cls:'')+'"><tr><th></th>'+cols.map(function(c){return'<th>'+c+'</th>'}).join('')+(o.total?'<th>Σ</th>':'')+'</tr>';
  filas.forEach(function(f){
    if(f.sep){h+='<tr class="gr"><td colspan="'+(cols.length+1+(o.total?1:0))+'" style="--c:'+f.c+'">'+f.l+'</td></tr>';return}
    var fm=o.fila?Math.max.apply(null,f.v.concat([1])):mx;
    h+='<tr><td class="l">'+f.l+'</td>'+f.v.map(function(v,i){var t=v?Math.pow(v/fm,.7):0,c=f.cc?f.cc[i]:f.c;var bgc=v?mix(T.dark?'#2A3A4B':'#F3F0E8',c,.16+.84*t):(T.dark?'rgba(170,198,224,.06)':'rgba(29,43,58,.04)');
      return'<td class="v" style="background:'+bgc+';color:'+(t>.5?'#fff':(T.dark?'#A9BCCF':'#556579'))+'">'+(v?(o.fmt?o.fmt(v):fN(v)):'')+'</td>'}).join('')+(o.total?'<td class="v" style="background:transparent;color:'+(T.dark?'#C9D4E5':'#1D2B3A')+'">'+fN(suma(f.v))+'</td>':'')+'</tr>';
  });
  return h+'</table>';
}
function matrizRiesgo(cur,maxFilas,T){
  var filas=[];
  S.f.cats.forEach(function(cat){
    var sub=SUBS[cat].map(function(s){var rs=cur.filter(function(r){return r.cat===cat&&r.sub===s});var v=[0,0,0,0,0];rs.forEach(function(r){v[r.crit-1]++});return{l:s,v:v,n:rs.length,cc:[CRC[1],CRC[2],CRC[3],CRC[4],CRC[5]],c:COL[cat]}});
    sub.sort(function(a,b){return b.n-a.n});filas.push({sep:1,l:cat,c:COL[cat]});sub.forEach(function(x){filas.push(x)});
  });
  if(maxFilas){var datos=filas.filter(function(f){return!f.sep}).sort(function(a,b){return b.n-a.n||suma(b.v.slice(3))-suma(a.v.slice(3))}).slice(0,maxFilas);filas=datos}
  return tablaCalor(['1','2','3','4','5'],filas,{total:1,T:T});
}
function treemapHTML(cur){
  var it=[];S.f.cats.forEach(function(cat){SUBS[cat].forEach(function(s,i){var n=cur.filter(function(r){return r.cat===cat&&r.sub===s}).length;if(n)it.push({n:n,cat:cat,s:s,i:i})})});
  it.sort(function(a,b){return b.n-a.n});if(!it.length)return'<div class="vacio">Sin datos</div>';
  var out=[];(function lay(list,x,y,w,h){if(!list.length)return;if(list.length===1){out.push({it:list[0],x:x,y:y,w:w,h:h});return}
    var tot=suma(list.map(function(i){return i.n})),acc=0,k=0;for(;k<list.length-1;k++){if(acc+list[k].n>tot/2&&k>0)break;acc+=list[k].n}if(k<1)k=1;
    var A=list.slice(0,k),B=list.slice(k),fa=suma(A.map(function(i){return i.n}))/tot;
    if(w>=h){lay(A,x,y,w*fa,h);lay(B,x+w*fa,y,w*(1-fa),h)}else{lay(A,x,y,w,h*fa);lay(B,x,y+h*fa,w,h*(1-fa))}})(it,0,0,100,100);
  return'<div class="tree">'+out.map(function(o){var c=mix(COL[o.it.cat],'#000',o.it.i*.09);return'<div style="left:'+o.x+'%;top:'+o.y+'%;width:'+o.w+'%;height:'+o.h+'%;background:'+c+'" title="'+esc(o.it.cat+' · '+o.it.s)+'">'+(o.w>11&&o.h>14?esc(o.it.s)+'<small>'+fN(o.it.n)+' noticias</small>':'')+'</div>'}).join('')+'</div>';
}
function sentimientoHTML(fc,T,rows){
  if(S.f.cats.length===1&&rows){var cat0=S.f.cats[0];fc=SUBS[cat0].map(function(s){return{cat:s,color:COL[cat0],m:M(rows.filter(function(r){return r.sub===s}),S.f.h)}})}
  return fc.filter(function(f){return rows&&S.f.cats.length===1?true:S.f.cats.indexOf(f.cat)>=0}).map(function(f){var n=f.m.n||1,ng=f.m.neg/n*100,ps=f.m.pos/n*100,nu=100-ng-ps;
    return'<div style="margin-bottom:11px"><div style="display:flex;justify-content:space-between;font:600 12.5px var(--sans);margin-bottom:5px"><span><span class="dot" style="--c:'+COL[f.cat]+'"></span>'+f.cat+'</span><span style="font:600 12px var(--mono);color:'+(f.m.nss<-8?'var(--neg)':f.m.nss>8?'var(--pos)':'var(--mute)')+'">'+(f.m.nss>0?'+':'')+f1(f.m.nss)+'</span></div><div class="sent" title="Negativas '+fN(ng)+'% · Neutras '+fN(nu)+'% · Positivas '+fN(ps)+'%"><b style="width:'+ng+'%;background:var(--neg)"></b><b style="width:'+nu+'%;background:#5F7388"></b><b style="width:'+ps+'%;background:var(--pos)"></b></div></div>'}).join('')+'<div class="lg2"><span><span class="dot" style="--c:var(--neg)"></span>Negativas</span><span><span class="dot" style="--c:#5F7388"></span>Neutras</span><span><span class="dot" style="--c:var(--pos)"></span>Positivas</span></div>';
}
function nubeHTML(pal){
  if(!pal.length)return'<div class="vacio">Sin términos</div>';var mx=pal[0][1],mn=pal[pal.length-1][1];
  var cols=S.f.cats.length===1?[mix(COL[S.f.cats[0]],'#fff',.55),COL[S.f.cats[0]],mix(COL[S.f.cats[0]],'#000',.15)]:['#7DD3FC','#A78BFA','#F472B6','#FBBF24','#6EE7B7'];
  return'<div class="nube">'+pal.map(function(p,i){var t=mx===mn?.5:(p[1]-mn)/(mx-mn);return'<span style="font-size:'+Math.round(12+t*20)+'px;color:'+cols[i%cols.length]+';opacity:'+(.6+t*.4).toFixed(2)+'" title="'+p[1]+' menciones">'+esc(p[0])+'</span>'}).join('')+'</div>';
}
function horasData(rs){var a=[];for(var i=0;i<24;i++)a.push({n:0,s:0,avg:1});rs.forEach(function(r){var b=a[bg(r.ts).H];b.n++;b.s+=r.crit});a.forEach(function(b){b.avg=b.n?b.s/b.n:1});return a}
function calendarioHTML(){
  var rs=S.rows.filter(pasa),dias={},ord=[];
  rs.forEach(function(r){var b=bg(r.ts),k=b.Y+'-'+b.Mo+'-'+b.D;if(!dias[k]){dias[k]={k:k,ts:r.ts,v:new Array(24).fill(0)};ord.push(k)}dias[k].v[b.H]++});
  var lista=ord.map(function(k){return dias[k]}).sort(function(a,b){return b.ts-a.ts}).slice(0,5).reverse();
  if(!lista.length)return'<div class="vacio">Sin datos</div>';
  var filas=lista.map(function(d){var b=bg(d.ts);return{l:DIAS[b.W].slice(0,3)+' '+pad(b.D)+'/'+pad(b.Mo+1),v:d.v,c:accC(TD)}});
  var cols=[];for(var i=0;i<24;i++)cols.push(i%3===0?pad(i):'·');
  return'<div class="fdw">'+tablaCalor(cols,filas,{cls:'chico'})+'</div>';
}
function franjaHTML(cur){
  var fr=[[0,5],[6,11],[12,17],[18,23]],filas=[];
  S.f.cats.forEach(function(cat){filas.push({sep:1,l:cat,c:COL[cat]});SUBS[cat].forEach(function(s){var v=fr.map(function(f){return cur.filter(function(r){var h=bg(r.ts).H;return r.cat===cat&&r.sub===s&&h>=f[0]&&h<=f[1]}).length});filas.push({l:s,v:v,c:COL[cat]})})});
  return tablaCalor(['Madrugada','Mañana','Tarde','Noche'],filas,{total:1});
}
function dondePesaHTML(cur){
  var reg=cur.filter(function(r){return r.amb==='Regional'&&r.iso&&r.iso!=='SIN-DEPTO'});
  var l=S.f.cats.map(function(cat){var rs=reg.filter(function(r){return r.cat===cat});if(!rs.length)return'';var c=top(cnt(rs,function(r){return r.iso}),1)[0],sh=c[1]/rs.length;
    return'<div class="dpz"><span class="dot" style="--c:'+COL[cat]+'"></span><b>'+cat+'</b><span>pesa más en <b>'+DEPTO[c[0]]+'</b>, con '+fN(c[1])+' de sus '+fN(rs.length)+' noticias regionales, el '+pct(c[1],rs.length)+'.'+(sh>=.4?' Está muy concentrado ahí.':'')+'</span></div>'}).join('');
  return l?'<div class="dpzw"><div class="dpzh">Dónde pesa más cada foco</div>'+l+'</div>':'';
}
function focoDepHTML(cur,T){
  var dep=top(cnt(cur.filter(function(r){return r.amb==='Regional'&&r.iso&&r.iso!=='SIN-DEPTO'}),function(r){return r.iso}),10).map(function(x){return x[0]});
  if(!dep.length)return'<div class="vacio">Sin referencias regionales</div>';
  var filas=S.f.cats.map(function(cat){return{l:'<span class="dot" style="--c:'+COL[cat]+'"></span>'+cat,v:dep.map(function(d){return cur.filter(function(r){return r.cat===cat&&r.iso===d&&r.amb==='Regional'}).length}),c:COL[cat]}});
  return'<div class="fdw">'+tablaCalor(dep.map(function(d){var n=DEPTO[d].replace('Norte de Santander','N. Santander').replace('Valle del Cauca','Valle').replace('Bogotá D.C.','Bogotá').replace('La Guajira','Guajira').replace('San Andrés y Providencia','San Andrés');return'<span title="'+esc(DEPTO[d])+'">'+n+'</span>'}),filas,{fila:1,T:T,cls:'fd'})+'</div>';
}
function picosHTML(cur,h){
  var nb=h>=24?h:h*2,t1=now(),t0=t1-h*H,w=(t1-t0)/nb,a=[];for(var i=0;i<nb;i++)a.push({n:0,by:{}});
  cur.forEach(function(r){var i=Math.min(nb-1,Math.max(0,Math.floor((r.ts-t0)/w)));a[i].n++;a[i].by[r.cat]=(a[i].by[r.cat]||0)+1});
  var xs=a.map(function(x){return x.n}),mu=suma(xs)/nb,sd=Math.sqrt(suma(xs.map(function(x){return(x-mu)*(x-mu)}))/nb),lista=[];
  a.forEach(function(x,i){var z=sd?(x.n-mu)/sd:0;if(z>=1.6)lista.push({i:i,n:x.n,z:z,by:top(x.by,1)[0]})});
  lista.sort(function(p,q){return q.z-p.z});if(!lista.length)return'<div class="vacio">No se detectaron picos fuera de lo normal en esta ventana.</div>';
  var mins=Math.round(w/60000),fr=mins>=60?'por hora':'cada '+mins+' minutos';
  return'<p class="nota" style="margin-bottom:10px">Lo normal en este periodo son unas <b>'+fN(mu)+' noticias '+fr+'</b>. Estas franjas lo superaron con claridad.</p>'+lista.slice(0,6).map(function(p){var x=mu?p.n/mu:0;return'<div class="tit"><div class="cr xv" style="--cc:'+(p.z>=2.5?'#C9654F':'#FBBF24')+'">×'+(x>=10?'10+':f1(x).replace(',0',''))+'</div><div><div class="t">'+fechaCorta(t0+p.i*w)+', de '+hhmm(t0+p.i*w)+' a '+hhmm(t0+(p.i+1)*w)+': <b>'+fN(p.n)+' noticias</b></div><div class="m"><span>'+(x>=1.95?'Casi '+fN(Math.round(x))+' veces lo normal':fN((x-1)*100)+'% más de lo normal')+'</span>'+(p.by?'<span>Lo que más se movió: <span class="dot" style="--c:'+COL[p.by[0]]+'"></span>'+p.by[0]+', '+fN(p.by[1])+' noticias</span>':'')+'</div></div></div>'}).join('');
}

/* ====================== vistas ====================== */
function pulsoItems(X){
  if(S.f.cats.length===1){var cat=S.f.cats[0];return SUBS[cat].map(function(s){var mm=M(X.cur.filter(function(r){return r.sub===s}),S.f.h);return{l:s,v:mm.pulso,c:COL[cat],t:String(mm.pulso)}}).sort(function(a,b){return b.v-a.v})}
  return X.fc.filter(function(f){return S.f.cats.indexOf(f.cat)>=0}).sort(function(a,b){return b.m.pulso-a.m.pulso}).map(function(f){return{l:f.cat,v:f.m.pulso,c:COL[f.cat],t:String(f.m.pulso)}});
}
function cap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
var VISTAS={};
VISTAS.indicadores=function(X){
  var m=X.m;
  return'<div class="p" style="margin-bottom:16px"><div class="tt">Todos los indicadores</div><p class="nota" style="max-width:95ch">Estos son los 12 indicadores completos del periodo y los filtros elegidos. En Panorama solo se muestran los 4 más importantes. Pasa el cursor sobre la «i» para ver cómo se calcula cada uno, o abre la pestaña Glosario.</p></div>'+
   '<div class="grid">'+kpiHTML(X,'ki')+'</div>'+
   '<div class="grid"><div class="p c5"><h3>Cómo se llegó al nivel de tensión '+m.pulso+'</h3>'+desgloseHTML(m)+'</div><div class="p c7"><h3>¿Cómo se decide si una noticia es grave?</h3>'+criterioHTML()+'</div></div>';
};
VISTAS.panorama=function(X){
  var cur=X.cur,m=X.m,h=S.f.h,sub=ADMIN,uno=S.f.cats.length===1;
  var R=analisis(X);
  var temas=top(cnt(cur,function(r){return r.cat+'|'+r.sub}),uno?5:10).map(function(x){var p=x[0].split('|');return{l:p[1],v:x[1],c:COL[p[0]]}});
  var g='<div class="grid">'+
   '<div class="p c3"><h3>Nivel de tensión<span class="sub">'+periodoTxt(h)+'</span></h3>'+reg('g1',0,250,function(c,w,hh,T){dGauge(c,w,hh,T,m.pulso)})+'<div class="expl">'+cap(EXPLICA_NIVEL[etqPulso(m.pulso)[2]])+'.</div><h3 style="margin-top:14px">Cómo se llegó a '+m.pulso+'<span class="sub">tres ingredientes</span></h3>'+desgloseHTML(m)+'</div>'+
   '<div class="p c9 resumen"><h3>'+(uno?'Resumen de '+S.f.cats[0]:'Resumen en palabras simples')+'<span class="sub">se actualiza solo con cada carga de datos</span></h3>'+resumenHTML(R)+'</div></div>'+
   '<div class="grid">'+kpiHTML(X,'k',[0,4,3,6],'c3')+'</div>'+
   '<div class="g7'+(uno?' g5':'')+'">'+(uno?subCardsHTML(X,m):X.fc.filter(function(f){return S.f.cats.indexOf(f.cat)>=0}).map(function(f,i){return focoCardHTML(f,'fs',i,m)}).join(''))+'</div>'+
   '<div class="grid"><div class="p c8"><h3>¿Cuántas noticias salieron cada hora?<span class="sub">cada color es un '+(uno?'tema':'foco')+' · la línea amarilla es la gravedad promedio · la punteada muestra si sube o baja</span></h3>'+reg('tl',0,300,function(c,w,hh,T){return dTimeline(c,w,hh,T,cur,h,{sev:1})},TD,'data-h="1"')+'<div class="lg2">'+leyendaTL()+'</div></div>'+
   '<div class="p c4"><h3>Titulares más importantes<span class="sub">primero los más graves</span></h3>'+titularesHTML(titulares(cur,6),sub)+'</div></div>'+
   '<div class="grid"><div class="p c5"><h3>¿Dónde está pasando?<span class="sub">más oscuro = más noticias graves · clic para filtrar</span></h3><div>'+reg('mp',0,470,function(c,w,hh,T){return dMap(c,w,hh,T,aggDep(cur),aggCiu(cur),S.f.dep)},TD)+'</div></div>'+
   (uno?'<div class="p c4"><h3>¿Quiénes aparecen más?<span class="sub">protagonistas de '+esc(S.f.cats[0])+'</span></h3>'+(function(){var ac=top(m.actores,10).map(function(x){return{l:x[0],v:x[1],c:accC(TD)}});return ac.length?reg('tm',0,Math.max(80,ac.length*28+6),function(c,w,hh,T){dBarsH(c,w,hh,T,ac,{lw:150,vw:34,rowH:28})}):'<div class="vacio">Sin protagonistas identificados</div>'})()+'<div class="nota" style="margin-top:10px">'+temas.map(function(t){return esc(t.l)+': '+fN(t.v)}).join(' · ')+'</div></div>'
   :'<div class="p c4"><h3>¿De qué se habla más?<span class="sub">los 10 temas con más noticias</span></h3>'+reg('tm',0,Math.max(80,temas.length*28+6),function(c,w,hh,T){dBarsH(c,w,hh,T,temas,{lw:150,vw:34,rowH:28})})+'</div>')+
   '<div class="p c3"><h3>¿A qué hora se publica?<span class="sub">hora del día, Bogotá</span></h3>'+reg('rj',0,300,function(c,w,hh,T){return dClock(c,w,hh,T,horasData(cur))})+'<div class="lg2"><span>Barra más larga = más noticias</span><span>Más rojo = más graves</span></div></div></div>'+
   '<div class="grid"><div class="p c5"><h3>¿Tono favorable o desfavorable?<span class="sub">tono por '+(uno?'tema':'foco')+'</span></h3>'+sentimientoHTML(X.fc,null,X.cur)+'</div>'+
   '<div class="p c7"><h3>¿Cómo se decide si una noticia es grave?<span class="sub">regla de puntuación</span></h3>'+criterioHTML()+'</div></div>';
  return g;
};
function gravesDepHTML(cur){
  var g={};cur.forEach(function(r){if(r.amb!=='Regional'||!r.iso||r.iso==='SIN-DEPTO')return;var o=g[r.iso]||(g[r.iso]={n:0,a:0,rs:[],cat:{}});o.n++;if(r.crit>=4){o.a++;o.rs.push(r);o.cat[r.cat]=(o.cat[r.cat]||0)+1}});
  var l=Object.keys(g).filter(function(k){return g[k].a}).sort(function(x,y){return g[y].a-g[x].a||g[y].n-g[x].n}).slice(0,6);
  if(!l.length)return'<div class="vacio">No hay noticias de impacto alto o máximo con referencia regional.</div>';
  return'<div class="gdep">'+l.map(function(k){var o=g[k],cat=top(o.cat,1)[0][0],ej=o.rs.sort(function(a,b){return b.crit-a.crit||b.ts-a.ts})[0];
    return'<div class="gd"><div class="gh"><b>'+DEPTO[k]+'</b><span>'+fN(o.a)+' de '+fN(o.n)+' noticias son graves · '+pct(o.a,o.n)+'</span></div><div class="gb"><i style="width:'+(o.a/o.n*100)+'%;background:'+COL[cat]+'"></i></div><div class="gt"><span class="dot" style="--c:'+COL[cat]+'"></span>'+cat+' · «'+esc(ej.t)+'»</div></div>'}).join('')+'</div>';
}
VISTAS.geografia=function(X){
  var cur=X.cur,agg=aggDep(cur),dp=Object.keys(agg).map(function(k){return{l:DEPTO[k],v:agg[k].n,iso:k}}).sort(function(a,b){return b.v-a.v}).slice(0,14);
  var ci=aggCiu(cur).slice(0,14).map(function(c){return{l:c.nom,v:c.n}});
  var nac=cur.filter(function(r){return r.amb==='Nacional'}).length,intl=cur.filter(function(r){return r.amb==='Internacional'}).length;
  return'<div class="grid"><div class="p c4 kpi"><div class="n">Alcance regional</div><div class="v">'+fN(X.m.regPct*100)+'<small>% de las noticias</small></div><span class="nota">'+X.m.nd+' de 33 departamentos con actividad</span></div>'+
   '<div class="p c4 kpi"><div class="n">Alcance nacional</div><div class="v">'+fN(nac)+'<small>noticias</small></div><span class="nota">Sin referencia a un lugar específico</span></div>'+
   '<div class="p c4 kpi"><div class="n">Alcance internacional</div><div class="v">'+fN(intl)+'<small>noticias</small></div><span class="nota">Mencionan otros países</span></div></div>'+
   '<div class="grid"><div class="p c5"><h3>Mapa de calor de Colombia<span class="sub">color = presión · círculos = ciudades</span></h3><div>'+reg('mg',0,660,function(c,w,hh,T){return dMap(c,w,hh,T,agg,aggCiu(cur),S.f.dep,{etq:8,rb:19})},TD)+'</div><div class="nota" style="margin-top:8px">Presión = volumen de noticias ponderado por criticidad. Haz clic en un departamento para filtrar todo el tablero.</div></div>'+
   '<div class="c7" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-content:start"><div class="p"><h3>Departamentos con más actividad</h3>'+reg('dp',0,Math.max(120,dp.length*27+6),function(c,w,hh,T){dBarsH(c,w,hh,T,dp.map(function(d){return{l:d.l,v:d.v,c:accC(T)}}),{lw:112,vw:34})})+'</div>'+
   '<div class="p"><h3>Ciudades más mencionadas</h3>'+reg('ci',0,Math.max(120,ci.length*27+6),function(c,w,hh,T){dBarsH(c,w,hh,T,ci.map(function(d){return{l:d.l,v:d.v,c:T.ink}}),{lw:104,vw:34})})+'</div>'+
   '<div class="p" style="grid-column:span 2"><h3>¿Las noticias están repartidas o concentradas?</h3><div class="nota" style="font-size:13.5px;line-height:1.7">'+(X.m.reg?'Los 3 departamentos con más actividad reúnen el <b style="color:var(--ink)">'+fN(suma(dp.slice(0,3).map(function(d){return d.v}))/X.m.reg*100)+'%</b> de las noticias con referencia regional. '+(X.m.hhi>=.25?'La agenda está <b style="color:var(--ink)">dominada por pocas regiones</b>.':X.m.hhi>=.12?'Algunas regiones <b style="color:var(--ink)">pesan más que otras</b>.':'La conversación está <b style="color:var(--ink)">repartida por el país</b>.'):'No hay noticias con referencia regional con los filtros actuales.')+'</div></div>'+
   '<div class="p" style="grid-column:span 2"><h3>Dónde está lo más grave<span class="sub">departamentos con más noticias de impacto alto o máximo</span></h3>'+gravesDepHTML(cur)+'</div></div></div>'+
   '<div class="grid"><div class="p c12"><h3>Foco × departamento<span class="sub">cada fila se normaliza por su propio máximo</span></h3>'+focoDepHTML(cur)+'</div></div>';
};
VISTAS.tendencias=function(X){
  var cur=X.cur,h=S.f.h,nssS=serie(cur,h,function(b){var p=0,q=0;b.forEach(function(r){if(r.sent>0)p++;else if(r.sent<0)q++});return b.length?(p-q)/b.length*100:0},Math.min(24,Math.max(12,h)));
  var sevS=serie(cur,h,function(b){return b.length?suma(b.map(function(r){return r.crit}))/b.length:1},Math.min(24,Math.max(12,h)));
  var lb=function(n){var t1=now(),t0=t1-h*H,w=(t1-t0)/n,a=[];for(var i=0;i<n;i++)a.push(i%Math.ceil(n/6)===0?hhmm(t0+i*w):'');return a};
  var n=nssS.length,cnt2=serie(cur,h,function(b){return b.length},n),fr=function(i){var t1=now(),t0=t1-h*H,w=(t1-t0)/n;return fechaCorta(t0+i*w)+', '+hhmm(t0+i*w)+' a '+hhmm(t0+(i+1)*w)};
  return'<div class="grid"><div class="p c12"><h3>Noticias por hora<span class="sub">'+(X.m.pend>=3?'la cobertura va en aumento':X.m.pend<=-3?'la cobertura va bajando':'la cobertura se mantiene estable')+'</span></h3>'+reg('tl2',0,340,function(c,w,hh,T){return dTimeline(c,w,hh,T,cur,h,{sev:1})},TD,'data-h="1"')+'<div class="lg2">'+leyendaTL()+'<span>— — tendencia lineal</span><span style="color:#FBBF24">— severidad media (1-5)</span></div></div></div>'+
   '<div class="grid"><div class="p c6"><h3>Tono en el tiempo<span class="sub">debajo de 0 hay más noticias desfavorables que favorables</span></h3>'+reg('ns',0,230,function(c,w,hh,T){return dLinea(c,w,hh,T,nssS,cv9('--pos'),{labels:lb(n),tip:function(i,val){return'<b>'+fr(i)+'</b><br>'+(cnt2[i]?'Tono: <b>'+(val>0?'+':'')+f1(val)+'</b> · '+tonoTxt(val)+'<br>'+fN(cnt2[i])+' noticias':'Sin noticias en esta franja')}})})+'</div>'+
   '<div class="p c6"><h3>Gravedad promedio en el tiempo<span class="sub">1 informativa · 5 muy grave</span></h3>'+reg('sv',0,230,function(c,w,hh,T){return dLinea(c,w,hh,T,sevS,'#FBBF24',{min:1,max:5,labels:lb(n),tip:function(i,val){return'<b>'+fr(i)+'</b><br>'+(cnt2[i]?'Gravedad promedio: <b>'+f1(val)+' de 5</b><br>'+fN(cnt2[i])+' noticias':'Sin noticias en esta franja')}})})+'</div></div>'+
   '<div class="grid"><div class="p c6"><h3>¿A qué hora salen más noticias?<span class="sub">color = impacto promedio de esa hora · pasa el mouse para ver cantidades</span></h3>'+reg('rj2',0,260,function(c,w,hh,T){return dHoras(c,w,hh,T,horasData(cur))})+'</div>'+
   '<div class="p c6"><h3>Momentos con más noticias de lo normal<span class="sub">franjas que superan con claridad el ritmo habitual</span></h3>'+picosHTML(cur,h)+'</div></div>';
};
VISTAS.riesgo=function(X){
  var cur=X.cur,ac=top(X.m.actores,10).map(function(a){return{l:a[0],v:a[1]}}),fu=top(X.m.src,10).map(function(a){return{l:a[0],v:a[1]}});
  return'<div class="grid"><div class="p c7"><h3>Matriz de riesgo · subcategoría × criticidad<span class="sub">columnas 1 (informativa) a 5 (crítica)</span></h3>'+matrizRiesgo(cur,0)+'</div>'+
   '<div class="c5" style="display:flex;flex-direction:column;gap:16px"><div class="p"><h3>Tono por foco</h3>'+sentimientoHTML(X.fc,null,X.cur)+'</div>'+
   '<div class="p"><h3>Actores protagonistas<span class="sub">'+(X.m.actor?X.m.actor+' · '+fN(X.m.actorPct*100)+'%':'')+'</span></h3>'+reg('ac',0,Math.max(100,ac.length*27+6),function(c,w,hh,T){dBarsH(c,w,hh,T,ac.map(function(d){return{l:d.l,v:d.v,c:accC(T)}}),{lw:140})})+'</div></div></div>'+
   '<div class="grid"><div class="p c6"><h3>Fuentes que más pesan<span class="sub">Top 5 = '+fN(X.m.top5*100)+'% del volumen</span></h3>'+reg('fu',0,Math.max(100,fu.length*27+6),function(c,w,hh,T){dBarsH(c,w,hh,T,fu.map(function(d){return{l:d.l,v:d.v,c:'#A78BFA'}}),{lw:170})})+'</div>'+
   '<div class="p c6"><h3>Términos dominantes<span class="sub">palabras clave más repetidas</span></h3>'+nubeHTML(S.cachePal.slice(0,36))+'</div></div>';
};
VISTAS.noticias=function(X){
  var rs=X.cur.slice().sort(function(a,b){return b.ts-a.ts}),n=Math.min(rs.length,S.feedN);
  return'<div class="p"><h3>Noticias en vivo<span class="sub">'+fN(rs.length)+' en la ventana · mostrando '+n+'</span></h3><div class="v5tw" id="feedw"><table class="feed"><tr><th>Hora</th><th>Gravedad</th><th>Foco</th><th>Titular</th><th>Fuente</th><th>Lugar</th></tr>'+
   rs.slice(0,n).map(function(r){var pq=porQue(r),t=tituloMarcado(r,pq)+'<div class="pq">'+cap(NIVEL_SIMPLE[r.crit])+' porque '+pq.mot+'.</div>',l=r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+t+'</a><span class="tacc"><a class="ver" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Leer noticia ↗</a></span>':t;
    return'<tr><td class="h">'+hhmm(r.ts)+'<br><span style="color:var(--dim)">'+fechaCorta(r.ts)+'</span></td><td>'+chipCrit(r.crit)+'</td><td><span class="dot" style="--c:'+COL[r.cat]+'"></span>'+esc(corto(r.cat))+'<br><span style="color:var(--dim);font-size:11.5px">'+esc(r.sub)+'</span>'+extraFeed(r)+'</td><td>'+l+'</td><td>'+esc(r.src)+'</td><td>'+esc(r.ciu&&r.ciu!=='Sin ciudad'?r.ciu:(r.dep!=='Sin departamento'?r.dep:r.amb))+'</td></tr>'}).join('')+
   '</table>'+(rs.length>n?'<div class="v5mas"><button class="btn" id="mas">Cargar más noticias</button></div>':'<div class="v5fin">Fin de la lista</div>')+'</div></div>';
};
VISTAS.mapas=function(X){
  var cur=X.cur,agg=aggDep(cur);
  return'<div class="grid"><div class="p c6"><h3>1 · Mapa de calor por departamento<span class="sub">más color = más noticias, sobre todo graves</span></h3><div>'+reg('mh',0,560,function(c,w,hh,T){return dMap(c,w,hh,T,agg,aggCiu(cur),S.f.dep,{etq:6,rb:16})},TD)+'</div></div>'+
   '<div class="p c6"><h3>2 · Foco × departamento<span class="sub">los 10 departamentos con más noticias</span></h3>'+focoDepHTML(cur)+'<div class="nota" style="margin-top:10px">Cada número es la cantidad de noticias. El color más intenso marca el departamento donde ese foco tiene más noticias.</div>'+dondePesaHTML(cur)+'</div></div>'+
   '<div class="grid"><div class="p c7"><h3>3 · Calendario de actividad · día × hora<span class="sub">Bogotá, UTC−5</span></h3>'+calendarioHTML()+'<div class="nota" style="margin-top:10px">Cada celda cuenta noticias publicadas en esa hora. Revela rutinas de la agenda y madrugadas inusuales.</div></div>'+
   '<div class="p c5"><h3>4 · Subcategoría × franja del día</h3><div style="max-height:620px;overflow:auto">'+franjaHTML(cur)+'</div></div></div>'+
   '<div class="grid"><div class="p c12"><h3>5 · Matriz de riesgo · subcategoría × criticidad</h3>'+matrizRiesgo(cur,0)+'</div></div>';
};
VISTAS.kpis=function(){
  return'<div class="p" style="margin-bottom:16px"><div class="tt">Qué significa cada dato</div><p class="nota" style="max-width:90ch">Aquí está cada indicador explicado en palabras simples, con un ejemplo y, al final, cómo se calcula. Todo se calcula sobre las noticias del periodo y los filtros que elegiste. La clasificación es automática y sirve como orientación.</p></div><div class="gl">'+
   GLOSARIO.map(function(g){return'<div class="p"><h4>'+g[0]+'</h4><p>'+g[1]+'</p><p class="ej"><b>Ejemplo:</b> '+g[2]+'</p><code>Cálculo: '+g[3]+'</code></div>'}).join('')+'</div>';
};
VISTAS.boletin=function(X){
  return'<div class="p" style="margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div><div class="tt">Boletín ejecutivo</div><div class="nota">Tres hojas A4 listas para descargar en PDF o PNG, con los filtros actuales'+(etiquetaFiltros()?' ('+esc(etiquetaFiltros())+')':'')+'.'+(PUEDE_EXP?'':' En el acceso de prueba puedes verlo completo; la descarga está reservada para la versión completa.')+'</div></div><div class="sp"></div><button class="btn pri'+(PUEDE_EXP?'':' bloq')+'" data-e="pdf">Descargar PDF</button><button class="btn'+(PUEDE_EXP?'':' bloq')+'" data-e="png">Descargar PNG</button></div><div class="visor" id="visor">'+hojasPreview(X)+'</div>';
};
VISTAS.accesos=function(){
  return'<div class="p"><h3>Uso del radar<span class="sub">últimos 30 días · cuentas de prueba</span></h3><div id="amet"><div class="vacio">Cargando métricas…</div></div></div>'+
   '<div class="p" style="margin-top:16px"><h3>Crear acceso de prueba</h3><p class="nota" style="max-width:90ch;margin-bottom:14px">Cada acceso permite una sola sesión a la vez. Puedes darle más tiempo o revocarlo cuando quieras desde la tabla de abajo.</p>'+
   '<div class="frm"><div><label for="an">Nombre</label><input type="text" id="an" maxlength="40" placeholder="Ej. Laura Gómez"></div><div><label for="ae">Empresa</label><input type="text" id="ae" maxlength="40" placeholder="Ej. Acme"></div><div><label for="ac">Correo</label><input type="text" id="ac" maxlength="80" placeholder="correo@empresa.com"></div>'+
   '<div><label for="ah">Duración</label><div class="dur"><input type="number" id="ah" min="1" max="30" value="4"><select class="sel" id="au"><option value="1">horas</option><option value="24">días</option></select></div></div>'+
   '<div><label class="chk"><input type="checkbox" id="ax"> Permitir descargas</label></div><div><button class="btn pri" id="acrear">Crear acceso</button></div></div><div id="acred"></div></div>'+
   '<div class="p" style="margin-top:16px"><h3>Accesos creados<span class="sub">usuario, clave, uso y tiempo restante</span></h3><div id="alista"><div class="vacio">Cargando…</div></div></div>';
};
var VISTA_NOM={panorama:'Panorama',region:'Mi región',indicadores:'Indicadores',geografia:'Geografía',tendencias:'Tendencias',riesgo:'Riesgo y actores',noticias:'Noticias',boletin:'Boletín',kpis:'Glosario',mapas:'Mapas de calor'};
function minTxt(m){return m<60?fN(m)+' min':Math.floor(m/60)+' h '+(m%60)+' min'}
function metricasHTML(j){
  var dias=Object.keys(j.dias).sort(),tot={c:0,i:0,f:0};dias.forEach(function(d){tot.c+=j.dias[d].creados;tot.i+=j.dias[d].ingresos;tot.f+=j.dias[d].fallidos});
  var min=0;j.personas.forEach(function(p){min+=p.minutos});
  var vt=top(j.vistas,10),emp=top(j.empresas,8);
  var ult14=[];for(var k=13;k>=0;k--){var t=now()-k*24*H,b=bg(t),key=b.Y+'-'+pad(b.Mo+1)+'-'+pad(b.D);ult14.push({k:key,l:pad(b.D)+'/'+pad(b.Mo+1),d:j.dias[key]||{creados:0,ingresos:0}})}
  var mx=Math.max.apply(null,ult14.map(function(x){return Math.max(x.d.ingresos,x.d.creados)}))||1;
  var kp=function(n,v,q){return'<div class="mk"><div class="n">'+n+'</div><div class="v">'+v+'</div><div class="q">'+q+'</div></div>'};
  return'<div class="mks">'+kp('Accesos creados',fN(tot.c),'cuentas de prueba nuevas')+kp('Ingresos',fN(tot.i),'veces que entraron')+kp('Personas',fN(j.personas.length),'invitados que usaron el radar')+kp('Tiempo de uso',minTxt(min),'suma de todas las visitas')+kp('Pestaña favorita',vt[0]?(VISTA_NOM[vt[0][0]]||vt[0][0]):'—',vt[0]?fN(vt[0][1])+' visitas':'aún sin datos')+'</div>'+
   '<div class="mgr"><div><div class="mh">Por día · últimos 14 días</div><div class="dbar">'+ult14.map(function(x){return'<div class="dc" title="'+x.l+': '+x.d.creados+' accesos creados, '+x.d.ingresos+' ingresos"><div class="bb"><i class="c" style="height:'+(x.d.creados/mx*100)+'%"></i><i class="g" style="height:'+(x.d.ingresos/mx*100)+'%"></i></div><span>'+x.l.slice(0,2)+'</span></div>'}).join('')+'</div><div class="lg2"><span><span class="dot" style="--c:var(--acc2)"></span>Accesos creados</span><span><span class="dot" style="--c:var(--acc)"></span>Ingresos</span></div></div>'+
   '<div><div class="mh">Pestañas más vistas</div>'+(vt.length?vt.map(function(x){return'<div class="mrow"><span>'+(VISTA_NOM[x[0]]||esc(x[0]))+'</span><b>'+fN(x[1])+'</b></div>'}).join(''):'<div class="nota">Se llena a medida que los invitados navegan.</div>')+'</div>'+
   '<div><div class="mh">Empresas que más prueban</div>'+(emp.length?emp.map(function(x){return'<div class="mrow"><span>'+esc(x[0])+'</span><b>'+fN(x[1])+'</b></div>'}).join(''):'<div class="nota">Aún sin datos.</div>')+'</div></div>';
}

/* ====================== boletín ====================== */
var LOGO_FULL=__LOGO_FULL__;
var LOGO='<svg viewBox="0 0 48 48"><defs><linearGradient id="lgb" x1="0" x2="1"><stop offset="0" stop-color="'+'ACC'+'"/><stop offset="1" stop-color="'+'ACC2'+'"/></linearGradient></defs><circle cx="24" cy="24" r="21" fill="none" stroke="url(#lgb)" stroke-width="2.2"/><circle cx="24" cy="24" r="13" fill="none" stroke="url(#lgb)" stroke-width="1.6" opacity=".6"/><circle cx="24" cy="24" r="5" fill="url(#lgb)"/><path d="M24 24 L40 12" stroke="url(#lgb)" stroke-width="2.6" stroke-linecap="round"/></svg>';
function marcaTxt(){var t=(R.n||'Radar')+' · '+hhmm(now())+' · '+fechaCorta(now());var a=[];for(var i=0;i<90;i++)a.push('<span>'+esc(t)+'</span>');return a.join('')}
function hojaBase(n,cont,X){
  var c=getComputedStyle(document.documentElement),a1=c.getPropertyValue('--acc').trim(),a2=c.getPropertyValue('--acc2').trim(),t=now();
  return'<section class="hoja" id="hoja'+n+'"><div class="banda"></div>'+
   '<div class="mast"><div class="lg">'+LOGO_FULL+'</div><div class="ed"><b>'+cap(fechaLarga(t))+'</b>Corte '+hhmm(t)+' · ventana de '+S.f.h+' h'+(etiquetaFiltros()?'<br>'+esc(etiquetaFiltros()):'')+'</div></div>'+cont+
   '<div class="pie"><span><b>Radar Noticias</b> · Google Noticias · clasificación por reglas explícitas, indicadores orientativos</span><span>Generado para '+esc(R.n||'')+' · hoja '+n+' de 3</span></div></section>';
}
function kpiMini(k){return'<div class="k"><div class="n">'+k.n+'</div><div class="v">'+k.v+' <small>'+k.u+'</small></div>'+(k.s?deltaHTML(k.d,k.dir,k.abs,k.suf).replace('vs. ventana anterior','vs. antes'):'<div class="d neu">'+(k.nota||'')+'</div>')+'</div>'}
function hojasHTML(X,pre){
  var cur=X.cur,m=X.m,h=S.f.h,an=analisis(X),ks=kpiDefs(X),uno=S.f.cats.length===1,H1,H2,H3;
  var sel=[0,4,3,6,7,5].map(function(i){return kpiMini(ks[i])}).join('');
  H1=hojaBase(1,'<div class="kick">'+(uno?S.f.cats[0]:'Colombia')+' · edición ejecutiva</div><h1>Boletín de inteligencia de noticias</h1><div class="lede">Lo que mueve al país en las últimas '+h+' horas: tensión, territorios, focos y señales a vigilar.</div>'+
   '<div class="fila"><div style="width:400px;flex:none">'+reg(pre+'g',400,285,function(c,w,hh,T){dGauge(c,w,hh,T,m.pulso)},TL)+'</div><div class="k6">'+sel+'</div></div>'+
   '<h2>Resumen ejecutivo<span>'+fN(m.n)+' noticias analizadas</span></h2><div class="prosa rsh">'+resumenHTML(an,1)+'</div>'+
   '<h2>Titulares que importan<span>ordenados por nivel de impacto</span></h2>'+titularesHTML(titulares(cur,5),false)+
   '<div class="cols" style="margin-top:4px"><div><h2>'+(uno?'Tensión por tema':'Tensión por foco')+'<span>0 a 100</span></h2>'+reg(pre+'pf',520,Math.max(60,pulsoItems(X).length*30),function(c,w,hh,T){dBarsH(c,w,hh,T,pulsoItems(X),{lw:150,rowH:30,max:100})},TL)+'</div>'+
   '<div><h2>Distribución por nivel de impacto<span>'+fN(m.n)+' noticias</span></h2>'+[5,4,3,2,1].map(function(l){var q=cur.filter(function(r){return r.crit===l}).length,pc=m.n?q/m.n*100:0;return'<div style="display:grid;grid-template-columns:104px 1fr 112px;gap:10px;align-items:center;margin-bottom:9px;font:500 12.5px var(--sans)"><span><span class="dot" style="--c:'+CRC[l]+'"></span>'+l+' · '+NIVEL_CORTO[l]+'</span><div style="height:11px;border-radius:6px;background:#E8E4DA;overflow:hidden"><i style="display:block;height:100%;width:'+Math.max(q?2:0,pc)+'%;background:'+CRC[l]+';border-radius:6px"></i></div><span style="text-align:right;font:600 12px var(--mono);color:#34495E">'+fN(q)+' · '+f1(pc)+'%</span></div>'}).join('')+'</div></div>',X);
  var cards;
  if(uno){var cat=S.f.cats[0];cards=SUBS[cat].map(function(s,i){var rs=cur.filter(function(r){return r.sub===s}),mm=M(rs,h),tp=rs.slice().sort(function(a,b){return b.crit-a.crit||b.ts-a.ts})[0];
    return'<div class="fcard" style="--c:'+COL[cat]+'"><div class="a"><b>'+s+'</b><div class="big">'+fN(rs.length)+'</div><small>'+etqPulso(mm.pulso)[2]+' · tensión '+mm.pulso+'/100</small><div class="pb"><b style="width:'+Math.max(3,mm.pulso)+'%"></b></div><small>Severidad '+f1(mm.avg)+' · Tono '+(mm.nss>0?'+':'')+fN(mm.nss)+'</small></div><div class="b"><div class="sb"><span>Noticias graves</span><div class="bar"><i style="width:'+(rs.length?mm.a4/rs.length*100:0)+'%"></i></div><b>'+mm.a4+'</b></div><div class="sb"><span>Departamentos activos</span><div class="bar"><i style="width:'+Math.min(100,mm.nd/33*100*3)+'%"></i></div><b>'+mm.nd+'</b></div><div class="hl">'+(tp?'<b>Mayor impacto:</b> '+esc(tp.t)+' <span style="color:var(--dim)">· '+esc(tp.src)+'</span>':'Sin noticias en la ventana')+'</div></div></div>'}).join('')}
  else cards=X.fc.filter(function(f){return S.f.cats.indexOf(f.cat)>=0}).map(function(f){var d=f.d,dd=d===null?'nuevo':Math.abs(d)<3?'estable':(d>0?fN(d)+'% más':fN(Math.abs(d))+'% menos'),mx=f.sub[0]?f.sub[0][1]:1;
    return'<div class="fcard" style="--c:'+COL[f.cat]+'"><div class="a"><b>'+f.cat+'</b><div class="big">'+fN(f.m.n)+'</div><small>'+dd+' · '+fN(f.m.n/(m.n||1)*100)+'% del total</small><div class="pb"><b style="width:'+Math.max(3,f.m.pulso)+'%"></b></div><small>Tensión '+f.m.pulso+' · '+etqPulso(f.m.pulso)[2]+' · '+fN(f.m.a4)+' graves</small></div><div class="b">'+
     f.sub.slice(0,3).map(function(s){return'<div class="sb"><span>'+esc(tronca(s[0],22))+'</span><div class="bar"><i style="width:'+s[1]/mx*100+'%"></i></div><b>'+s[1]+'</b></div>'}).join('')+'<div class="hl">'+(f.top?'<b>Mayor impacto:</b> '+esc(f.top.t)+' <span style="color:var(--dim)">· '+esc(f.top.src)+'</span>':'Sin noticias en la ventana')+'</div></div></div>'}).join('');
  H2=hojaBase(2,'<div class="kick">Panorama</div><h1 style="font-size:40px">'+(uno?'Subcategorías de '+S.f.cats[0]:'Los '+S.f.cats.length+' focos de la agenda')+'</h1><div class="lede" style="margin-bottom:12px">Cobertura, tensión y temas principales de cada foco, con su titular de mayor impacto.</div>'+cards+
   '<h2>Noticias por hora<span>color por '+(uno?'tema':'foco')+' · línea punteada: tendencia</span></h2>'+reg(pre+'t',1108,300,function(c,w,hh,T){dTimeline(c,w,hh,T,cur,h,{})},TL)+'<div class="lg2" style="margin-top:2px">'+leyendaTL()+'</div>',X);
  var agg=aggDep(cur),dp=Object.keys(agg).map(function(k){return{l:DEPTO[k],v:agg[k].n}}).sort(function(a,b){return b.v-a.v}).slice(0,9),ac=top(m.actores,6).map(function(a){return{l:a[0],v:a[1]}});
  H3=hojaBase(3,'<div class="kick">Territorio y señales</div><h1 style="font-size:40px">Dónde ocurre y qué vigilar</h1><div class="lede" style="margin-bottom:6px">Presión informativa por departamento, ciudades más mencionadas, ritmo del día y matriz de riesgo.</div>'+
   '<div class="fila" style="margin-top:6px"><div style="width:520px;flex:none">'+reg(pre+'m',520,560,function(c,w,hh,T){return dMap(c,w,hh,T,agg,aggCiu(cur),null,{est:1,etq:6,rb:15})},TL)+'</div><div style="flex:1;min-width:0"><h2 style="margin-top:0">Departamentos<span>noticias</span></h2>'+reg(pre+'d',520,Math.max(60,dp.length*28),function(c,w,hh,T){dBarsH(c,w,hh,T,dp.map(function(d){return{l:d.l,v:d.v,c:accC(T)}}),{lw:120,rowH:28})},TL)+
   '<h2>Reloj de noticias<span>hora pico y severidad</span></h2><div style="display:flex;justify-content:center">'+reg(pre+'r',250,250,function(c,w,hh,T){dClock(c,w,hh,T,horasData(cur))},TL)+'</div></div></div>'+
   '<div class="cols"><div><h2>Tono por foco<span>sentimiento neto</span></h2>'+sentimientoHTML(X.fc,TL,X.cur)+'</div><div><h2>Actores protagonistas</h2>'+reg(pre+'a',520,Math.max(60,ac.length*26),function(c,w,hh,T){dBarsH(c,w,hh,T,ac.map(function(d){return{l:d.l,v:d.v,c:accC(T)}}),{lw:140,rowH:26})},TL)+'</div></div>'+
   '<h2>Matriz de riesgo<span>subcategorías con más noticias · columnas = nivel de criticidad 1 a 5</span></h2>'+matrizRiesgo(cur,8,TL)+
   '<div class="metodo"><b>Metodología.</b> Las noticias se obtienen de Google Noticias (RSS) con 82 búsquedas temáticas y regionales que se actualizan cada 30 minutos, y de los canales directos de los medios, que se leen cada 5. La subcategoría, la criticidad de 1 a 5, el sentimiento, el actor y la ubicación se asignan por reglas explícitas sobre el titular. El Índice de Pulso combina la tasa de alertas (45%), la negatividad (25%) y la severidad media (30%). Son indicadores orientativos y no sustituyen el criterio editorial.</div>',X);
  return[H1,H2,H3];
}
function hojasPreview(X){
  var hs=hojasHTML(X,'b'),ancho=Math.min(1240,Math.max(320,($('#vista').clientWidth||1240)-4)),s=ancho/1240;
  return hs.map(function(hh){return'<div class="marco" style="width:'+ancho+'px;height:'+Math.round(1754*s)+'px"><div class="escala" style="transform:scale('+s+');width:1240px;height:1754px">'+hh+'</div></div>'}).join('');
}

/* ====================== exportación ====================== */
var SRI={'html2canvas.min.js':'sha384-ZZ1pncU3bQe8y31yfZdMFdSpttDoPmOZg2wguVK9almUodir1PghgT0eY7Mrty8H','jspdf.umd.min.js':'sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk'};
function cargaScript(src){return new Promise(function(ok,ko){var s=document.createElement('script');s.src=src;var h=SRI[src.split('/').pop()];if(h){s.integrity=h;s.crossOrigin='anonymous'}if(window.__RADAR__&&__RADAR__.nonce)s.nonce=__RADAR__.nonce;s.onload=ok;s.onerror=function(){ko(new Error('No se pudo cargar '+src))};document.head.appendChild(s)})}
function libs(){var p=Promise.resolve();if(!window.html2canvas)p=p.then(function(){return cargaScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js')});if(!window.jspdf)p=p.then(function(){return cargaScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')});return p}
function descargar(blob,nombre){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function nombreArchivo(ext,suf){var t=now(),b=bg(t);return'Radar Noticias Boletin '+b.Y+'-'+pad(b.Mo+1)+'-'+pad(b.D)+' '+pad(b.H)+pad(b.M)+(suf?' '+suf:'')+'.'+ext}
function pedirCuenta(){
  if(S.vista!=='boletin'){S.vista='boletin';pintar();window.scrollTo(0,0)}
  var m='andrespalma1097@gmail.com',asunto='Cuenta completa · Radar Noticias',cuerpo='Hola, estoy usando el acceso de prueba ('+(R.n||'')+') y quiero una cuenta completa para descargar el boletín.';
  $('#veloPedir').href='mailto:'+m+'?subject='+encodeURIComponent(asunto)+'&body='+encodeURIComponent(cuerpo);
  $('#velo').classList.add('abre');$('#veloVer').focus();
}
function exportar(tipo){
  if(!PUEDE_EXP){pedirCuenta();return}
  if(!S.cargado)return;avisar('Preparando el boletín…');
  var cur=ventana(S.f.h),prv=ventana(S.f.h,S.f.h),X={cur:cur,prv:prv,m:M(cur,S.f.h),mp:M(prv,S.f.h),fc:porFoco(cur,prv,S.f.h)};
  var cont=$('#exp'),hs=hojasHTML(X,'x'),canv=[];
  cont.innerHTML=hs.join('');
  return libs().then(function(){dibujar(cont);return document.fonts&&document.fonts.ready}).then(function(){
    var sec=$$('.hoja',cont),p=Promise.resolve();
    sec.forEach(function(el){p=p.then(function(){return window.html2canvas(el,{scale:2,backgroundColor:'#FCFBF8',useCORS:true,logging:false,width:1240,height:1754,windowWidth:1240,windowHeight:1754,onclone:function(d){var e=d.getElementById('exp');if(e){e.style.left='0';e.style.top='0';e.style.opacity='1'}}}).then(function(cv){canv.push(cv)})})});
    return p;
  }).then(function(){
    if(tipo==='pdf'){
      var J=window.jspdf.jsPDF,pdf=new J({orientation:'p',unit:'px',format:[1240,1754],compress:true,hotfixes:['px_scaling']});
      canv.forEach(function(cv,i){if(i)pdf.addPage([1240,1754],'p');pdf.addImage(cv.toDataURL('image/jpeg',.95),'JPEG',0,0,1240,1754,undefined,'FAST')});
      pdf.setProperties({title:'Radar Noticias · Boletín de inteligencia de noticias',author:'Radar Noticias'});
      descargar(pdf.output('blob'),nombreArchivo('pdf'));
    }else if(tipo==='png'){
      var g=48*2,W=canv[0].width,Hh=suma(canv.map(function(c){return c.height}))+g*(canv.length+1),lienzo=document.createElement('canvas');lienzo.width=W+g*2;lienzo.height=Hh;var cx=lienzo.getContext('2d');cx.fillStyle='#E9E6DE';cx.fillRect(0,0,lienzo.width,lienzo.height);var y=g;canv.forEach(function(c){cx.drawImage(c,g,y);y+=c.height+g});
      lienzo.toBlob(function(b){descargar(b,nombreArchivo('png'))},'image/png');
    }else{var i=Number(tipo.slice(1))-1;canv[i].toBlob(function(b){descargar(b,nombreArchivo('png','hoja '+(i+1)))},'image/png')}
    avisar('Descarga lista');
  }).catch(function(e){avisar('No se pudo exportar: '+(e&&e.message||e))}).then(function(){cont.innerHTML='';Object.keys(CH).forEach(function(k){if(k.charAt(0)==='x')delete CH[k]})});
}

/* ====================== barra, pestañas y ciclo ====================== */
function construirBarra(){
  $('#tabs').innerHTML=TABS.map(function(t){return'<button data-tab="'+t[0]+'">'+t[1]+'</button>'}).join('');
  $('#barra').innerHTML='<div class="grp" id="gper"><label>Periodo</label><div class="seg" id="sh">'+[6,12,24,48].map(function(x){return'<button data-h="'+x+'">'+x+' h</button>'}).join('')+'</div></div>'+
   '<div class="grp"><label>Temas</label><div class="focos v4arbol" id="sf"></div></div>'+
   '<div class="grp"><label for="sdep">Departamento</label><select class="sel" id="sdep"></select></div>'+
   '<div class="grp"><label for="smun">Municipio</label><select class="sel" id="smun"></select></div>'+
   '<div class="grp"><label for="sc">Nivel</label><select class="sel" id="sc">'+[1,2,3,4,5].map(function(i){return'<option value="'+i+'">'+(i===1?'Niveles':'Desde '+i+' · '+NIVEL[i])+'</option>'}).join('')+'</select></div>'+
   '<div class="grp"><label for="sto">Tono</label><select class="sel" id="sto"><option value="Todos">Favorables y desfavorables</option><option value="Positivas">Favorables</option><option value="Negativas">Desfavorables</option><option value="Neutras">Neutros</option></select></div>'+
   '<div class="grp"><input class="bus" id="sq" placeholder="Buscar titular, fuente o ciudad" maxlength="60"></div><div class="grp" id="sd"></div>';
}
function syncBarra(){
  $$('#sh button').forEach(function(b){b.classList.toggle('on',Number(b.dataset.h)===S.f.h)});
  var todos=S.f.cats.length===CATS.length,uno=S.f.cats.length===1;
  $$('#sf .fch').forEach(function(b){if(b.dataset.todos){b.classList.toggle('on',todos)}else{var on=S.f.cats.indexOf(b.dataset.c)>=0&&!todos;b.classList.toggle('on',on||todos&&false);b.classList.toggle('solo',uno&&on)}});
  $('#sc').value=S.f.crit;$('#sa').value=S.f.amb;
  $('#sd').innerHTML=S.f.dep?'<span class="badge-f">'+DEPTO[S.f.dep]+' <button id="qd" title="Quitar filtro">×</button></span>':'';
  $$('#tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===S.vista)});
}
function ticker(cur){
  var al=cur.filter(function(r){return r.crit>=4}).sort(function(a,b){return b.crit-a.crit||b.ts-a.ts}).slice(0,12);
  var h=al.length?al.map(function(r){return'<span><b>'+hhmm(r.ts)+' · NIVEL '+r.crit+'</b>'+esc(r.t)+(r.ciu&&r.ciu!=='Sin ciudad'?' · '+esc(r.ciu):'')+'</span>'}).join(''):'<span>Sin alertas de nivel alto con los filtros actuales.</span>';
  $('#tick').innerHTML=h;
}
function pintar(){tip();
  if(!S.cargado)return;
  var y=window.scrollY;CH={};actualizarTema();syncBarra();
  var cur=ventana(S.f.h),prv=ventana(S.f.h,S.f.h);
  S.cacheAl=cur.filter(function(r){return r.crit>=5}).sort(function(a,b){return b.ts-a.ts});S.cachePal=palabras(cur,40);
  var X={cur:cur,prv:prv,m:M(cur,S.f.h),mp:M(prv,S.f.h),fc:porFoco(cur,prv,S.f.h)};
  var v=$('#vista'),html;
  // Si una vista falla, el resto del tablero sigue funcionando y el error queda registrado.
  try{html=VISTAS[S.vista](X)}catch(e){reportarError(S.vista,e);html=vistaError()}
  v.innerHTML=avisoDatos()+html;
  try{dibujar(v)}catch(e){reportarError(S.vista+'-g',e)}
  try{ticker(cur)}catch(e){reportarError('ticker',e)}
  window.scrollTo(0,y);
  if(S.vista==='accesos')cargarAccesos();
}
function reportarError(donde,e){try{console.error(e);if(!reportarError.n)reportarError.n=0;if(reportarError.n++<5)api('evento',{v:('err-'+String(donde||'x')).replace(/[^a-z0-9_-]/gi,'').slice(0,20)}).catch(function(){})}catch(x){}}
function vistaError(){return'<div class="vacio vErr"><b>Esta vista tuvo un problema al dibujarse.</b><br>Los datos están bien. Prueba con otra vista o recarga la página.<br><button class="btn" data-tab="hoy">Ir al resumen</button></div>'}
// Aviso visible cuando el recolector lleva más de 2 horas y media sin escribir.
function avisoDatos(){var e=S.etl;if(!e||!e.n)return'';var h=(now()-e.n)/36e5;if(h<2.5)return'';
  return'<div class="avisoDatos" role="status"><b>Datos en pausa.</b> La última actualización fue '+(h<24?'hace '+Math.round(h)+' horas':'el '+fechaCorta(e.n))+'. El sistema intenta reanudarla solo; lo que ves es real pero puede faltar lo más reciente.</div>'}
function ultimaNoticia(){var m=0;(S.rows||[]).forEach(function(r){if(r.ts>m)m=r.ts});return m}
function marcaVivo(ok){var l=$('#live'),u=ultimaNoticia(),viejo=ok&&u&&(now()-u)>90*60000;l.classList.toggle('off',!ok||viejo);
  $('#liveTxt').textContent=!ok?'Reconectando…':viejo?'Sin noticias nuevas desde las '+hhmm(u):'En vivo · '+hhmm(now());
  l.title=viejo?'La última noticia recibida es de las '+hhmm(u)+' ('+haceTxt(u)+'). La actualización automática puede estar detenida.':''}
function tictac(){
  var s=$('#ses'),rest=R.exp-Date.now();if(rest<=0){fin(false);return}
  var t=Math.floor(rest/1000),hh=Math.floor(t/3600),mm=Math.floor(t%3600/60),ss=t%60,tx=pad(hh)+':'+pad(mm)+':'+pad(ss);
  s.innerHTML=(DEMO?'Acceso de prueba · vence en <b>':'Sesión de administrador · <b>')+tx+'</b>';s.classList.toggle('corto',rest<15*60e3);
}
function fin(revocado){
  clearInterval(fin.a);clearInterval(fin.b);try{sessionStorage.removeItem('rc_s')}catch(e){}
  $('#finT').textContent=revocado?'Tu sesión terminó':DEMO?'Tu acceso de prueba terminó':'Tu sesión venció';
  $('#finP').textContent=revocado?'El acceso se cerró desde la administración. Vuelve a ingresar para continuar.':DEMO?'Gracias por probar el radar. Pide un nuevo acceso de prueba para seguir viendo las noticias, las tendencias y el pronóstico.':'Por seguridad la sesión se cierra sola. Vuelve a ingresar para continuar.';
  $('#finB').textContent=DEMO&&!revocado?'Pedir nuevo acceso':'Volver a ingresar';
  $('#fin').style.display='grid';$('#app').style.filter='blur(14px)';
}
function cargarAccesos(){
  Promise.all([api('admin_listar'),api('admin_metricas').catch(function(){return{ok:false}})]).then(function(rr){var j=rr[0],mt=rr[1];
    var me=$('#amet');if(me)me.innerHTML=mt&&mt.ok?metricasHTML(mt):'<div class="vacio">No se pudieron cargar las métricas.</div>';
    if(!j.ok)return;var el=$('#alista');if(!el)return;var uso={};if(mt&&mt.ok)mt.personas.forEach(function(p){uso[p.u]=p});
    el.innerHTML=j.lista.length?'<div style="overflow-x:auto"><table class="feed acc"><tr><th>Usuario y clave</th><th>Invitado</th><th>Estado</th><th>Vence</th><th>Uso</th><th>Dar más tiempo</th><th></th></tr>'+j.lista.map(function(c){
      var e=c.rev?'<span class="est r">Revocada</span>':c.vence<j.ahora?'<span class="est v">Vencida</span>':c.enUso?'<span class="est u">En uso</span>':'<span class="est a">Activa</span>';
      var q=Math.max(0,c.vence-j.ahora),rest=c.activa?(q>=48*H?Math.floor(q/(24*H))+' días':Math.floor(q/3600e3)+' h '+Math.floor(q%3600e3/60e3)+' min'):'—';
      var u=uso[c.u],vv=u?top(u.vistas,3).map(function(x){return VISTA_NOM[x[0]]||x[0]}).join(', '):'';
      var quien=c.persona?'<b>'+esc(c.persona)+'</b>'+(c.empresa?' · '+esc(c.empresa):''):esc(c.n);
      return'<tr><td class="h"><div>'+esc(c.u)+'</div>'+(c.p?'<div class="clv"><code>'+esc(c.p)+'</code><button class="btn mini" data-cp="'+esc(c.u+' / '+c.p)+'">Copiar</button></div>':'<div class="nota">clave no disponible</div>')+'</td>'+
        '<td>'+quien+(c.correo?'<div class="nota">'+esc(c.correo)+'</div>':'')+'<div class="nota">'+(c.origen==='autoacceso'?'Se registró solo':'Creado por ti')+' · '+fechaCorta(c.creado)+' '+hhmm(c.creado)+(c.exp?' · con descargas':'')+'</div></td>'+
        '<td>'+e+'</td><td>'+hhmm(c.vence)+' · '+fechaCorta(c.vence)+'<div class="nota">'+(c.activa?'quedan '+rest:'')+'</div></td>'+
        '<td>'+(u?fN(u.ingresos)+(u.ingresos===1?' ingreso':' ingresos')+' · '+minTxt(u.minutos)+(vv?'<div class="nota">Vio: '+esc(vv)+'</div>':''):'<span class="nota">Sin uso todavía</span>')+'</td>'+
        '<td><div class="ext"><button class="btn mini" data-ext="'+esc(c.id)+'" data-h="2">+2 h</button><button class="btn mini" data-ext="'+esc(c.id)+'" data-h="24">+1 día</button><button class="btn mini" data-ext="'+esc(c.id)+'" data-h="168">+7 días</button>'+
        '<span class="extc"><input type="number" min="1" max="30" value="3" id="xn_'+esc(c.id)+'"><select class="sel" id="xu_'+esc(c.id)+'"><option value="1">h</option><option value="24" selected>días</option></select><button class="btn mini" data-extc="'+esc(c.id)+'">Dar</button></span></div></td>'+
        '<td>'+(c.activa?'<button class="btn" data-rev="'+esc(c.id)+'">Revocar</button>':'')+'</td></tr>'}).join('')+'</table></div>':'<div class="vacio">Aún no hay accesos.</div>'});
}

/* ====================== eventos ====================== */
function eventos(){
  document.addEventListener('click',function(e){
    var t=e.target;
    var tab=t.closest('[data-tab]');if(tab){S.vista=tab.dataset.tab;pintar();window.scrollTo(0,0);return}
    var hb=t.closest('#sh button');if(hb){S.f.h=Number(hb.dataset.h);asegurar(S.f.h).then(pintar);return}
    var fb=t.closest('#sf .fch');if(fb){
      if(fb.dataset.todos){S.f.cats=CATS.slice()}
      else{var c=fb.dataset.c;if(e.shiftKey||e.ctrlKey||e.metaKey){var i=S.f.cats.indexOf(c);if(i>=0&&S.f.cats.length>1)S.f.cats.splice(i,1);else if(i<0)S.f.cats.push(c);}
        else if(S.f.cats.length===1&&S.f.cats[0]===c)S.f.cats=CATS.slice();else S.f.cats=[c]}
      pintar();return}
    var fc=t.closest('[data-foco]');if(fc){var c2=fc.dataset.foco;S.f.cats=(S.f.cats.length===1&&S.f.cats[0]===c2)?CATS.slice():[c2];pintar();return}
    if(t.closest('#qd')){S.f.dep=null;pintar();return}
    if(t.id==='mas'){S.feedN+=60;pintar();return}
    var ex=t.closest('[data-e]');if(ex){$('#mexp').classList.remove('abre');exportar(ex.dataset.e);return}
    if(t.id==='velo'||t.closest('#veloVer')){$('#velo').classList.remove('abre');return}
    if(t.closest('#bexp')){$('#mexp').classList.toggle('abre');return}else if(!t.closest('#mexp'))$('#mexp').classList.remove('abre');
    if(t.closest('#btema')){aplicarModo(!document.body.classList.contains('light'));pintar();return}
    if(t.id==='bsalir'){api('salir').then(function(){}).catch(function(){}).then(function(){try{sessionStorage.removeItem('rc_s')}catch(e){}location.reload()});return}
    if(t.id==='finB'){location.reload();return}
    if(t.id==='acrear'){var nombre=($('#an').value||'').trim()||'Invitado',emp=($('#ae').value||'').trim(),cor=($('#ac').value||'').trim(),hs=Math.max(1,Number($('#ah').value)||1)*Number($('#au').value);t.disabled=true;
      api('admin_crear',{nombre:nombre+(emp?' · '+emp:''),persona:nombre,empresa:emp,correo:cor,horas:hs,exportar:$('#ax').checked}).then(function(j){t.disabled=false;
      if(!j.ok){avisar(j.error||'No se pudo crear');return}
      var dur=j.horas>=24&&j.horas%24===0?(j.horas/24)+(j.horas===24?' día':' días'):j.horas+' h';
      var txt='Radar Noticias · acceso de prueba para '+j.n+'\nEnlace: '+location.href.split('#')[0]+'\nUsuario: '+j.u+'\nContraseña: '+j.p+'\nVálido por '+dur+', hasta las '+hhmm(j.vence)+' del '+fechaCorta(j.vence)+' (hora de Bogotá).';
      $('#acred').innerHTML='<div class="cred" id="credTxt">'+esc(txt)+'</div><button class="btn" id="copiar" style="margin-top:10px">Copiar mensaje</button>';cargarAccesos()}).catch(function(){t.disabled=false;avisar('Sin conexión')});return}
    var ex=t.closest('[data-ext]');if(ex){ex.disabled=true;api('admin_extender',{id:ex.dataset.ext,horas:Number(ex.dataset.h)}).then(function(j){if(!j.ok){avisar(j.error||'No se pudo');ex.disabled=false;return}avisar('Tiempo agregado');cargarAccesos()});return}
    var exc=t.closest('[data-extc]');if(exc){var id=exc.dataset.extc,hh=Math.max(1,Number(document.getElementById('xn_'+id).value)||1)*Number(document.getElementById('xu_'+id).value);exc.disabled=true;api('admin_extender',{id:id,horas:hh}).then(function(j){if(!j.ok){avisar(j.error||'No se pudo');exc.disabled=false;return}avisar('Tiempo agregado');cargarAccesos()});return}
    var cp=t.closest('[data-cp]');if(cp){(navigator.clipboard?navigator.clipboard.writeText(cp.dataset.cp):Promise.reject()).then(function(){avisar('Usuario y clave copiados')}).catch(function(){avisar('No se pudo copiar')});return}
    if(t.id==='copiar'){var tx=$('#credTxt').textContent;(navigator.clipboard?navigator.clipboard.writeText(tx):Promise.reject()).then(function(){avisar('Copiado')}).catch(function(){avisar('Selecciona y copia el texto manualmente')});return}
    var rv=t.closest('[data-rev]');if(rv){api('admin_revocar',{id:rv.dataset.rev}).then(function(){cargarAccesos();avisar('Acceso revocado')});return}
  });
  document.addEventListener('input',function(e){
    if(e.target.id==='sq'){clearTimeout(eventos.t);var v=e.target.value.trim().toLowerCase();eventos.t=setTimeout(function(){S.f.q=v;pintar()},260)}
  });
  document.addEventListener('change',function(e){if(e.target.id==='sc'){S.f.crit=Number(e.target.value);pintar()}if(e.target.id==='sa'){S.f.amb=e.target.value;pintar()}});
  document.addEventListener('mousemove',function(e){var el=e.target.closest&&e.target.closest('canvas[data-cv]');if(el&&el._hit&&el._hit.move){el._hit.move(e,el);el._act=1}else{var prev=document._cv;if(prev&&prev!==el&&prev._hit&&prev._hit.out)prev._hit.out();}document._cv=el||null});
  document.addEventListener('mouseleave',function(){tip()});
  document.addEventListener('click',function(e){var el=e.target.closest&&e.target.closest('canvas[data-cv]');if(el&&el._hit&&el._hit.click)el._hit.click(e,el)});
  var rz,an=window.innerWidth;window.addEventListener('resize',function(){if(window.innerWidth===an)return;an=window.innerWidth;clearTimeout(rz);rz=setTimeout(pintar,200)}); // en el celular la barra del navegador cambia el alto al bajar: eso no redibuja
  if(DEMO){
    document.addEventListener('contextmenu',function(e){e.preventDefault()});
    document.addEventListener('copy',function(e){if(!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))e.preventDefault()});
    document.addEventListener('dragstart',function(e){e.preventDefault()});
    document.addEventListener('keydown',function(e){var k=(e.key||'').toLowerCase();if((e.ctrlKey||e.metaKey)&&['s','p','u','c','a'].indexOf(k)>=0&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){e.preventDefault();avisar('Función deshabilitada en cuentas de prueba')}if(k==='f12'||(e.ctrlKey&&e.shiftKey&&['i','j','c'].indexOf(k)>=0))e.preventDefault()});
  }
}

/* ====================== arranque ====================== */
function iniciar(){
  if(DEMO)document.body.classList.add('demo');
  var md='';try{md=localStorage.getItem('rc_modo2')||''}catch(e){}aplicarModo(md?md==='claro':true);
  if(!PUEDE_EXP){$('#bexp').title='Descarga disponible con cuenta completa';$('#mexp').classList.add('bloq')}
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){$('#velo').classList.remove('abre');var mx=$('#mexp');if(mx.classList.contains('abre')){mx.classList.remove('abre');$('#bexp').focus()}}if((e.key==='Enter'||e.key===' ')&&e.target.dataset&&e.target.dataset.mc){e.preventDefault();e.target.click()}});

  construirBarra();eventos();tictac();fin.a=setInterval(tictac,1000);
  cargar(48).then(function(){marcaVivo(true);pintar();setTimeout(refrescar,8000);fin.b=setInterval(function(){if(!document.hidden)refrescar()},60000);document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-(S.ultRef||0)>45000)refrescar()})}).catch(function(e){if($('#vista'))$('#vista').innerHTML='<div class="cargando"><div>No se pudieron cargar los datos.<br><span class="nota">'+esc(e.message||'')+'</span></div></div>'});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(S.cargado)dibujar(document)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
