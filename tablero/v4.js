/* ====================== v4 · 18 focos en 8 grupos, resumen por periodo y filtros globales ======================
   - El catálogo de focos llega del mismo archivo que usa el ETL (catalogos.py): una sola fuente.
   - Resumen: Hoy, Ayer, 7 días, 30 días y 3 meses. Lo de hoy y ayer sale del radar en vivo;
     lo de más días sale del histórico diario y de los titulares guardados por día.
   - Cada noticia tiene un foco principal. El entretenimiento se ve en Noticias pero no se cuenta.
   - Lo más replicado sale de agrupar titulares que cuentan la misma historia y contar medios distintos.
*/

/* ---------------------------------------------------- nombres cortos para que nada se corte */
var CORTO={'Seguridad y orden público':'Seguridad','Paz, conflicto y derechos humanos':'Paz y DD. HH.','Movilidad, vivienda e infraestructura':'Movilidad y vivienda',
  'Cultura, entretenimiento y moda':'Cultura y moda','Mundo con impacto en Colombia':'Mundo','Economía y finanzas':'Economía','Justicia y corrupción':'Justicia',
  'Ciencia y tecnología':'Ciencia y tecnología','Sociedad y comunidades':'Sociedad'};
function corto(f){return CORTO[f]||f}
var GRUPO_ORDEN=Object.keys(GRUPOS);
var DESC_GRUPO={'Estado y poder':'Gobierno, Congreso, cortes y corrupción','Seguridad y paz':'Delitos, orden público, conflicto y víctimas','Economía':'Precios, empleo, campo, energía y minería',
  'Bienestar':'Salud, educación, comunidades y vivienda','Ciencia y ambiente':'Tecnología, clima y naturaleza','Cultura y vida':'Cultura, moda y deporte','Mundo':'Lo de afuera que nos afecta','Otros temas':'Fe, celebraciones, mascotas y vida diaria'};
function esTodos(){return S.f.cats.length===CATS.length}
function grupoSel(){if(esTodos()||!S.f.cats.length)return null;var g=GRUPO_DE[S.f.cats[0]];return S.f.cats.every(function(c){return GRUPO_DE[c]===g})?g:null}
function grupoCompleto(g){return GRUPOS[g].length===S.f.cats.length&&GRUPOS[g].every(function(c){return S.f.cats.indexOf(c)>=0})}

/* ---------------------------------------------------- preferencias: focos viejos pasan a los nuevos */
function migrarFocos(a){var o=[];(a||[]).forEach(function(c){c=CATS.indexOf(c)>=0?c:CATALOGO.mapeo[c];if(c&&o.indexOf(c)<0)o.push(c)});return o}
misTemas=function(){return PREF?migrarFocos(PREF.focos):[]};
if(PREF){PREF.focos=migrarFocos(PREF.focos);verMisTemas()}
if(PREF&&PREF.vista&&['hoy','tendencias','territorio','noticias'].indexOf(PREF.vista)>=0)S.vista=PREF.vista;
if(PREF&&PREF.dep&&DEPTO[PREF.dep])S.tDep=PREF.dep;

/* ---------------------------------------------------- filtros globales: tono, municipio y entretenimiento */
S.f.tono='Todos';S.f.mun=null;S.verEnt=false;
var _pasa4=pasa;
pasa=function(r){
  if(r.tipo==='entretenimiento'&&!S.verEnt)return false;
  if(!_pasa4(r))return false;
  var f=S.f;
  if(f.tono==='Positivas'&&!(r.sent>0))return false;
  if(f.tono==='Negativas'&&!(r.sent<0))return false;
  if(f.tono==='Neutras'&&r.sent!==0)return false;
  if(f.mun&&r.ciu!==f.mun)return false;
  return true;
};
filtrosActivos=function(){return!esTodos()||S.f.crit>1||!!S.f.dep||!!S.f.mun||S.f.tono!=='Todos'||!!S.f.q};

filtrosTxt=function(){var gs=grupoSel(),o=[];if(S.vista!=='hoy'&&S.vista!=='tendencias')o.push(S.f.h===24?'Último día':S.f.h===48?'Últimos 2 días':'Últimas '+S.f.h+' horas');
  o.push(esTodos()?'todos los temas':S.f.cats.length===1?corto(S.f.cats[0]):gs&&grupoCompleto(gs)?gs:S.f.cats.length+' temas');
  if(S.f.crit>1)o.push('nivel '+S.f.crit+' o más');if(S.f.tono!=='Todos')o.push({Positivas:'tono favorable',Negativas:'tono desfavorable',Neutras:'tono neutro'}[S.f.tono]||'');if(S.f.dep)o.push(DEPTO[S.f.dep]);if(S.f.mun)o.push(S.f.mun);if(S.f.q)o.push('«'+S.f.q+'»');return o.join(' · ')};

/* ---------------------------------------------------- historias: titulares que cuentan lo mismo */
var VACIAS={};('para como pero sobre entre desde hasta cuando donde porque tras ante bajo hacia segun sino esta este esto estos estas esas esos aqui alli tiene tienen tener hace hacen hacer fueron sera seran sido siendo menos tambien ademas aunque mientras durante despues antes cada todo toda todos todas otro otra otros otras mismo misma ellos ellas nosotros ahora manana nuevo nueva nuevos nuevas primer primera colombia colombiano colombiana colombianos colombianas dice dicen dijo video fotos luego asegura anuncia revela').split(' ').forEach(function(w){VACIAS[w]=1});
function fichas(t){var o={},m=normT(t).match(/[a-z0-9ñ]{4,}/g)||[];m.forEach(function(w){if(!VACIAS[w])o[w]=1});return Object.keys(o)}
/* Dos titulares son la misma historia si se parecen al titular que abrió la historia: comparten 5 palabras
   importantes, o 3 y al menos el 35 %. Se compara contra ese primer titular, no contra cualquiera del grupo,
   para que historias vecinas (el ataque, la reacción, la visita) no se encadenen en una sola. */
function historias(rs){
  var orden=rs.slice().sort(function(a,b){return a.ts-b.ts}),idx={},gs=[];
  orden.forEach(function(r){var tk=r._tk||(r._tk=fichas(r.t)),cand={};
    tk.forEach(function(w){(idx[w]||[]).forEach(function(g){cand[g]=(cand[g]||0)+1})});
    var mejor=-1,pm=0;Object.keys(cand).forEach(function(g){var c=cand[g],u=tk.length+gs[g].tk.length-c||1,p=c/u;if((c>=5||(c>=3&&p>=.35))&&p>pm){pm=p;mejor=+g}});
    if(mejor<0){mejor=gs.length;gs.push({tk:tk,rs:[]});tk.forEach(function(w){(idx[w]||(idx[w]=[])).push(mejor)})}
    gs[mejor].rs.push(r)});
  return gs.map(function(g){var a=g.rs,m={},pos=0,neg=0,t0=Infinity,cr=0;
    a.forEach(function(r){m[r.src]=1;if(r.sent>0)pos++;else if(r.sent<0)neg++;if(r.ts<t0)t0=r.ts;if(r.crit>cr)cr=r.crit});
    var rep=a.slice().sort(function(x,y){return y.crit-x.crit||x.ts-y.ts})[0];
    return{rs:a,r:rep,medios:Object.keys(m).length,n:a.length,pos:pos,neg:neg,t0:t0,crit:cr}})
   .sort(function(a,b){return b.medios-a.medios||b.n-a.n||b.crit-a.crit});
}
function masReplicada(rs){var h=historias(rs);return h.length&&h[0].medios>=2?h[0]:null}

/* ---------------------------------------------------- barra de filtros: grupos que se abren en focos */
function conteoBarra(){
  // Cuántas noticias tiene cada grupo y foco con los demás filtros, para que el usuario vea dónde hay movimiento.
  var cs=S.f.cats;S.f.cats=CATS;var a=now()-S.f.h*H,o={};
  S.rows.forEach(function(r){if(r.ts>a&&pasa(r)){o[r.cat]=(o[r.cat]||0)+1;o['#'+r.g]=(o['#'+r.g]||0)+1}});
  S.f.cats=cs;return o;
}
function opcionesMun(){
  var a=now()-Math.max(S.f.h,24)*H,o={};
  S.rows.forEach(function(r){if(r.ts>a&&r.ciu&&r.ciu!=='Sin ciudad'&&(!S.f.dep||r.iso===S.f.dep))o[r.ciu]=(o[r.ciu]||0)+1});
  return top(o,80);
}
syncBarra=function(){
  document.body.dataset.v=S.vista;
  $$('#sh button').forEach(function(b){b.classList.toggle('on',Number(b.dataset.h)===S.f.h)});
  var n=conteoBarra(),gs=grupoSel(),todos=esTodos(),abiertos={};
  S.f.cats.forEach(function(c){if(!todos)abiertos[GRUPO_DE[c]]=1});
  var html='<button class="fch v4t'+(todos?' on':'')+'" data-todos="1" style="--c:#22D3EE"><i></i>Todos los temas</button>';
  GRUPO_ORDEN.forEach(function(g){
    var on=!todos&&grupoCompleto(g),abre=abiertos[g];
    html+='<button class="fch v4g'+(on?' on':'')+(abre?' abre':'')+'" data-g="'+esc(g)+'" style="--c:'+COLG[g]+'" title="'+esc(DESC_GRUPO[g]||'')+'"><i></i><span class="nm">'+esc(g)+'</span><small>'+fN(n['#'+g]||0)+'</small></button>';
    if(abre&&GRUPOS[g].length>1)html+='<div class="v4fs">'+GRUPOS[g].map(function(c){var sel=S.f.cats.indexOf(c)>=0&&!grupoCompleto(g);
      return'<button class="fch v4f'+(sel?' on':'')+'" data-c="'+esc(c)+'" style="--c:'+COL[c]+'" title="'+esc(c)+'"><i></i><span class="nm">'+esc(corto(c))+'</span><small>'+fN(n[c]||0)+'</small></button>'}).join('')+'</div>';
  });
  $('#sf').innerHTML=html;
  if(typeof botonMisTemas==='function')botonMisTemas();
  if(typeof resumenFiltros==='function')resumenFiltros();
  var sd=$('#sdep'),deps=Object.keys(DEPTO).sort(function(x,y){return DEPTO[x].localeCompare(DEPTO[y])});
  sd.innerHTML='<option value="">Todo el país</option>'+deps.map(function(k){return'<option value="'+k+'"'+(S.f.dep===k?' selected':'')+'>'+esc(DEPTO[k])+'</option>'}).join('');
  var mu=opcionesMun();if(S.f.mun&&!mu.some(function(x){return x[0]===S.f.mun}))mu.unshift([S.f.mun,0]);
  $('#smun').innerHTML='<option value="">'+(S.f.dep?'Todo '+esc(DEPTO[S.f.dep]):'Todos los municipios')+'</option>'+mu.map(function(x){return'<option'+(S.f.mun===x[0]?' selected':'')+'>'+esc(x[0])+'</option>'}).join('');
  $('#sc').value=S.f.crit;$('#sto').value=S.f.tono;
  $$('#tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===S.vista)});
};
document.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var g=t.closest('#sf [data-g]');
  if(g){e.preventDefault();e.stopPropagation();var k=g.dataset.g;S.f.cats=(!esTodos()&&grupoCompleto(k))?CATS.slice():GRUPOS[k].slice();pintar();return}
  var c=t.closest('#sf [data-c]');
  if(c){e.preventDefault();e.stopPropagation();var f=c.dataset.c;S.f.cats=(S.f.cats.length===1&&S.f.cats[0]===f)?GRUPOS[GRUPO_DE[f]].slice():[f];pintar();return}
  if(t.closest('#sf [data-todos]')){e.preventDefault();e.stopPropagation();S.f.cats=CATS.slice();pintar();return}
  if(t.id==='flimp'){e.preventDefault();e.stopPropagation();S.f.cats=CATS.slice();S.f.crit=1;S.f.dep=null;S.f.mun=null;S.f.tono='Todos';S.f.q='';var q=$('#sq');if(q)q.value='';pintar();return}
  var dr=t.closest('[data-v4g]');if(dr){e.preventDefault();e.stopPropagation();S.f.cats=GRUPOS[dr.dataset.v4g].slice();pintar();return}
  var df=t.closest('[data-v4f]');if(df){e.preventDefault();e.stopPropagation();S.f.cats=[df.dataset.v4f];pintar();return}
  var dt=t.closest('[data-v4todo]');if(dt){e.preventDefault();e.stopPropagation();S.f.cats=CATS.slice();pintar();return}
  var pe=t.closest('[data-v4p]');if(pe){e.preventDefault();e.stopPropagation();S.per=pe.dataset.v4p;try{localStorage.setItem('rc_per',S.per)}catch(x){}if(S.per==='ayer')asegurar(36).then(pintar);else pintar();return}
  var ir=t.closest('[data-v4ir]');if(ir){e.preventDefault();e.stopPropagation();S.vista=ir.dataset.v4ir;window.scrollTo(0,0);pintar();return}
  var en=t.closest('[data-v4ent]');if(en){e.preventDefault();e.stopPropagation();S.verEnt=!S.verEnt;pintar();return}
},true);
document.addEventListener('change',function(e){
  var id=e.target.id;
  if(id==='sdep'){S.f.dep=e.target.value||null;S.f.mun=null;if(S.f.dep)S.tDep=S.f.dep;pintar()}
  else if(id==='smun'){S.f.mun=e.target.value||null;pintar()}
  else if(id==='sto'){S.f.tono=e.target.value;pintar()}
});

/* ---------------------------------------------------- histórico y titulares guardados por día */
S.T=null;S.Tcarga=0;S.Tdias=0;
function cargarTit(dias){
  if(S.T&&S.Tdias>=dias&&Date.now()-S.Tcarga<30*60e3)return;
  if(S.Tpide===dias)return;S.Tpide=dias;
  api('titulares',{dias:dias}).then(function(j){S.Tpide=0;if(j&&j.ok){S.T=j.filas.map(function(a){return{f:String(a[0]),cat:String(a[1]),tipo:String(a[2]),t:lt(a[3]),src:lt(a[4]),url:/^https?:\/\//i.test(String(a[5]))?String(a[5]):'',medios:Number(a[6])||1,crit:Number(a[7])||1,sent:Number(a[8])||0,dep:lt(a[9])}});S.Tdias=dias;S.Tcarga=Date.now();if(S.vista==='hoy')pintar()}}).catch(function(){S.Tpide=0});
}
function tituloGuardadoHTML(x){
  var t=x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.t)+'</a>':esc(x.t);
  return'<div class="tit"><div class="cr c'+x.crit+'" style="--cc:'+CRC[x.crit]+'">'+x.crit+'</div><div><div class="t">'+t+'</div><div class="m"><span><span class="dot" style="--c:'+(COL[x.cat]||'#64748B')+'"></span>'+esc(corto(x.cat))+'</span><span>'+esc(x.src)+'</span>'+(x.medios>1?'<span><b>'+fN(x.medios)+' medios</b></span>':'')+'<span>'+fechaDM(x.f)+'</span></div></div></div>';
}

/* ---------------------------------------------------- periodo del resumen */
var PER4=[['hoy','Hoy'],['ayer','Ayer'],['7','7 días'],['30','30 días'],['90','3 meses']];
S.per='hoy';try{var _p4=localStorage.getItem('rc_per');if(_p4&&PER4.some(function(x){return x[0]===_p4}))S.per=_p4}catch(e){}
function inicioHoy(){var b=bg(now());return now()-((b.H*60+b.M)*60+new Date(now()).getUTCSeconds())*1000}
function perTxt(p){return{hoy:'las últimas 24 horas',ayer:'ayer',7:'los últimos 7 días',30:'los últimos 30 días',90:'los últimos 3 meses'}[p]}
function perPrevTxt(p){return{hoy:'las 24 horas anteriores',ayer:'el día anterior',7:'los 7 días anteriores',30:'los 30 días anteriores',90:'los 3 meses anteriores'}[p]}
function rowsEntre(a,b){return S.rows.filter(function(r){return r.ts>a&&r.ts<=b&&pasa(r)})}
function ctxVivo(per){
  var a,b;if(per==='ayer'){b=inicioHoy();a=b-24*H}else{b=now();a=b-24*H}
  var cur=rowsEntre(a,b),prv=rowsEntre(a-24*H,a);
  return{fuente:'vivo',cur:cur,prv:prv,n:cur.length,np:prv.length,pos:cur.filter(function(r){return r.sent>0}).length,neg:cur.filter(function(r){return r.sent<0}).length,gr:cur.filter(function(r){return r.crit>=4}).length,
    por:function(clave,val){var c=cur.filter(function(r){return r[clave]===val}),p=prv.filter(function(r){return r[clave]===val});
      return{n:c.length,np:p.length,pos:c.filter(function(r){return r.sent>0}).length,neg:c.filter(function(r){return r.sent<0}).length,gr:c.filter(function(r){return r.crit>=4}).length,rs:c}}};
}
function ctxHist(N){
  var p=P();if(!p)return null;var L=p.fechas.length;N=Math.min(N,L);
  var tramo=function(a,off){a=a||[];var fin=L-off;return suma(a.slice(Math.max(0,fin-N),Math.max(0,fin)))};
  var de=function(s){if(!s)return{n:0,np:0,pos:0,neg:0,gr:0};return{n:tramo(s.v,0),np:L>=2*N?tramo(s.v,N):NaN,pos:tramo(s.p,0),neg:tramo(s.n,0),gr:tramo(s.g,0)}};
  var tot={n:0,np:0,pos:0,neg:0,gr:0},sinP=false;
  if(S.f.dep){tot=de(serieDe('depto',S.f.dep))}
  else temasActivos().forEach(function(f){var x=de(serieDe('tema',f));['n','np','pos','neg','gr'].forEach(function(k){tot[k]+=x[k]})});
  if(!S.f.dep)temasActivos().forEach(function(f){var s=serieDe('tema',f);if(s&&!s.p)sinP=true});
  var desde=p.fechas[L-N];
  var tit=(S.T||[]).filter(function(x){return x.f>=desde&&S.f.cats.indexOf(x.cat)>=0&&(!S.f.dep||x.dep===DEPTO[S.f.dep])});
  return{fuente:'hist',N:N,desde:desde,hasta:p.fechas[L-1],n:tot.n,np:tot.np,pos:tot.pos,neg:tot.neg,gr:tot.gr,sinP:sinP,tit:tit,
    por:function(clave,val){if(clave==='g'){var x={n:0,np:0,pos:0,neg:0,gr:0};GRUPOS[val].forEach(function(f){if(S.f.cats.indexOf(f)<0)return;var y=de(serieDe('tema',f));['n','np','pos','neg','gr'].forEach(function(k){x[k]+=y[k]})});
      x.tit=tit.filter(function(t){return GRUPO_DE[t.cat]===val});return x}
      var z=de(serieDe('tema',val));z.tit=tit.filter(function(t){return t.cat===val});return z}};
}
function contexto(){
  if(S.per==='hoy'||S.per==='ayer')return ctxVivo(S.per);
  cargarPred();cargarTit(Number(S.per));return ctxHist(Number(S.per));
}

/* ---------------------------------------------------- piezas del resumen */
function guia(t){return'<div class="v4guia"><b>Qué ves aquí.</b> '+t+'</div>'}
function balance(pos,neg,n){return n?Math.round((pos-neg)/n*100):0}
function balTxt(b){return b>0?'+'+b:b<0?'−'+Math.abs(b):'0'}
function balDet(pos,neg){return pos===neg?'tantas favorables como desfavorables':pos>neg?'más favorables que desfavorables':'más desfavorables que favorables'}
function pctCambio(a,b){return b?(a-b)/b*100:NaN}
function barraBal(pos,neg,n){var p=n?pos/n*100:0,q=n?neg/n*100:0;return'<div class="v4bal" aria-hidden="true"><i class="po" style="width:'+p.toFixed(1)+'%"></i><i class="ne" style="width:'+q.toFixed(1)+'%"></i></div>'}
function selPer(){return'<span class="seg v3seg v4per" role="group" aria-label="Periodo del resumen">'+PER4.map(function(x){return'<button type="button" data-v4p="'+x[0]+'" class="'+(S.per===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</span>'}
function migas(){
  if(esTodos())return'';var gs=grupoSel(),o=['<button type="button" data-v4todo="1">Todos los temas</button>'];
  if(gs)o.push('<button type="button" data-v4g="'+esc(gs)+'" style="--c:'+COLG[gs]+'">'+esc(gs)+'</button>');
  if(S.f.cats.length===1)o.push('<span>'+esc(S.f.cats[0])+'</span>');
  else if(!esTodos()&&!gs)o.push('<span>'+fN(S.f.cats.length)+' temas elegidos</span>');
  return'<nav class="v4mig" aria-label="Nivel de detalle">'+o.join('<i>›</i>')+'</nav>';
}
/* Tarjeta de un grupo, foco o subtema: cuánto, cómo cambia, balance, graves y su historia principal. */
function tarjeta(o){
  var d=pctCambio(o.x.n,o.x.np),b=balance(o.x.pos,o.x.neg,o.x.n);
  var top=o.top?'<div class="tt">'+(o.top.url?'<span>'+esc(tronca(o.top.t,110))+'</span>':esc(tronca(o.top.t,110)))+(o.top.medios>1?' <em>· '+fN(o.top.medios)+' medios</em>':'')+'</div>':'<div class="tt vac">Sin titulares en el periodo.</div>';
  return'<button type="button" class="v4gc'+(o.x.n?'':' cero')+'" '+o.attr+' style="--c:'+o.col+'" title="'+esc(o.tip||o.nom)+'">'+
    '<div class="h"><i></i><b>'+esc(o.nom)+'</b>'+(isFinite(d)&&o.x.n?'<span class="d">'+flecha(d)+' '+pctTxt(d)+'</span>':'')+'</div>'+
    (o.desc?'<div class="ds">'+esc(o.desc)+'</div>':'')+
    '<div class="n">'+fN(o.x.n)+'<small> noticias</small></div>'+barraBal(o.x.pos,o.x.neg,o.x.n)+
    '<div class="bt"><span class="po">'+fN(o.x.pos)+' favorables</span><span class="ne">'+fN(o.x.neg)+' desfavorables</span><span class="gr">'+fN(o.x.gr)+' graves</span></div>'+top+'</button>';
}
function topVivo(rs){var h=masReplicada(rs);if(h)return{t:h.r.t,url:h.r.url,medios:h.medios};var r=titulares(rs,1)[0];return r?{t:r.t,url:r.url,medios:1}:null}
function topHist(tit){var r=tit.filter(function(x){return x.tipo==='replicada'}).sort(function(a,b){return b.medios-a.medios||b.crit-a.crit})[0];return r||null}
/* Filas parejas: 8 grupos van en 2 filas de 4; 6 en 2 de 3; 5 en 3 y 2. */
function colsDe(n){return n<=4?Math.max(1,n):(n===5||n===6||n===9)?3:4}
function tarjetasHTML(C){
  var gs=grupoSel(),uno=S.f.cats.length===1,vivo=C.fuente==='vivo',items=[];
  if(uno&&vivo){var f=S.f.cats[0];
    items=SUBS[f].map(function(s,i){var rs=C.cur.filter(function(r){return r.sub===s}),pr=C.prv.filter(function(r){return r.sub===s});
      return{nom:s,col:mix(COL[f],i%2?'#FFFFFF':'#000000',[0,.3,.25,.5,.4,.6][i%6]),attr:'data-vsub="'+esc(f)+'|'+esc(s)+'"',x:{n:rs.length,np:pr.length,pos:rs.filter(function(r){return r.sent>0}).length,neg:rs.filter(function(r){return r.sent<0}).length,gr:rs.filter(function(r){return r.crit>=4}).length},top:topVivo(rs)}}).filter(function(x){return x.x.n});
    if(!items.length)return'';
  }else if(gs||uno){var lista=gs?GRUPOS[gs]:S.f.cats;
    items=lista.map(function(f){var x=C.por('cat',f);if(!vivo){x=C.por('cat',f)}return{nom:f,col:COL[f],attr:'data-v4f="'+esc(f)+'"',x:x,top:vivo?topVivo(x.rs):topHist(x.tit||[])}});
  }else{
    var gsel=GRUPO_ORDEN.filter(function(g){return GRUPOS[g].some(function(f){return S.f.cats.indexOf(f)>=0})});
    items=gsel.map(function(g){var x;if(vivo){var rs=C.cur.filter(function(r){return r.g===g}),pr=C.prv.filter(function(r){return r.g===g});
        x={n:rs.length,np:pr.length,pos:rs.filter(function(r){return r.sent>0}).length,neg:rs.filter(function(r){return r.sent<0}).length,gr:rs.filter(function(r){return r.crit>=4}).length,rs:rs}}else x=C.por('g',g);
      return{nom:g,desc:DESC_GRUPO[g],col:COLG[g],attr:'data-v4g="'+esc(g)+'"',x:x,top:vivo?topVivo(x.rs):topHist(x.tit||[])}});
  }
  items.sort(function(a,b){return b.x.n-a.x.n});
  var nivel=uno&&vivo?'subtemas de '+esc(S.f.cats[0]):gs||uno?'temas de '+esc(gs||GRUPO_DE[S.f.cats[0]]):'grupos';
  return'<div class="v4sec"><div class="v4sh"><h2>Por '+nivel+'</h2><span>'+(uno&&vivo?'toca uno para ver sus noticias':gs||uno?'toca un tema para ver sus subtemas':'toca un grupo para abrir sus temas')+'</span></div>'+migas()+
    '<div class="v4cards" style="--cols:'+colsDe(items.length)+'">'+items.map(tarjeta).join('')+'</div></div>';
}
function listasHTML(C){
  var pos,crit,vivo=C.fuente==='vivo';
  if(vivo){
    var hs=historias(C.cur);
    var med=new Map();hs.forEach(function(h){h.rs.forEach(function(r){med.set(r,h.medios)})});
    var vistos={};pos=C.cur.filter(function(r){return r.sent>0&&r.crit<=3}).sort(function(a,b){return(med.get(b)||1)-(med.get(a)||1)||b.sent-a.sent||b.ts-a.ts}).filter(function(r){var k=r.t.toLowerCase().slice(0,38);if(vistos[k])return false;vistos[k]=1;return true}).slice(0,4);
    crit=titulares(C.cur.filter(function(r){return r.crit>=4}),4);
    var mh=function(lista){return titularesHTML(lista,true)};
    return'<div class="grid st"><div class="p c6 v4lis po"><h3>Lo favorable<span class="sub">'+fN(C.pos)+' noticias favorables · '+perTxt(S.per)+'</span></h3><div class="scrl">'+(pos.length?mh(pos):'<div class="vacio">No hubo noticias positivas con estos filtros.</div>')+'</div></div>'+
      '<div class="p c6 v4lis ne"><h3>Lo crítico<span class="sub">'+fN(C.gr)+' noticias graves · '+perTxt(S.per)+'</span></h3><div class="scrl">'+(crit.length?mh(crit):'<div class="vacio">No hubo noticias graves con estos filtros.</div>')+'</div></div></div>';
  }
  if(!S.T)return'<div class="p v3vacio"><b>Cargando los titulares guardados…</b></div>';
  pos=C.tit.filter(function(x){return x.tipo==='positiva'}).sort(function(a,b){return b.medios-a.medios||b.sent-a.sent}).slice(0,6);
  crit=C.tit.filter(function(x){return x.tipo==='grave'}).sort(function(a,b){return b.crit-a.crit||b.medios-a.medios}).slice(0,6);
  var rep=C.tit.filter(function(x){return x.tipo==='replicada'}).sort(function(a,b){return b.medios-a.medios}).slice(0,6);
  var L=function(a,v){return a.length?a.map(tituloGuardadoHTML).join(''):'<div class="vacio">'+v+'</div>'};
  return'<div class="grid st"><div class="p c4 v4lis"><h3>Lo más replicado<span class="sub">historias que más medios contaron</span></h3><div class="scrl">'+L(rep,'Sin datos para este periodo.')+'</div></div>'+
    '<div class="p c4 v4lis po"><h3>Lo favorable<span class="sub">'+fN(C.pos)+' noticias favorables</span></h3><div class="scrl">'+L(pos,'Sin noticias positivas guardadas.')+'</div></div>'+
    '<div class="p c4 v4lis ne"><h3>Lo crítico<span class="sub">'+fN(C.gr)+' noticias graves</span></h3><div class="scrl">'+L(crit,'Sin noticias graves guardadas.')+'</div></div></div>';
}
function ayerCerro(){
  var p=P();if(!p||!S.T)return'';var f=p.fechas[p.fechas.length-1];
  var tit=S.T.filter(function(x){return x.f===f&&S.f.cats.indexOf(x.cat)>=0});if(!tit.length)return'';
  var tot={n:0,pos:0,neg:0,gr:0};temasActivos().forEach(function(k){var s=serieDe('tema',k);if(!s)return;var i=s.v.length-1;tot.n+=s.v[i]||0;tot.gr+=(s.g||[])[i]||0;tot.pos+=(s.p||[])[i]||0;tot.neg+=(s.n||[])[i]||0});
  var rep=tit.filter(function(x){return x.tipo==='replicada'}).sort(function(a,b){return b.medios-a.medios})[0],
      gra=tit.filter(function(x){return x.tipo==='grave'}).sort(function(a,b){return b.crit-a.crit||b.medios-a.medios})[0],
      pos=tit.filter(function(x){return x.tipo==='positiva'}).sort(function(a,b){return b.medios-a.medios})[0];
  var it=function(et,x,c){if(!x)return'';return'<div class="v4ac"><span class="e" style="--c:'+c+'">'+et+'</span>'+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.t)+'</a>':esc(x.t))+'<em>'+esc(corto(x.cat))+(x.medios>1?' · '+fN(x.medios)+' medios':'')+'</em></div>'};
  return'<div class="p c5 v4ayer"><h3>Ayer cerró así<span class="sub">'+diaTxt(f)+'</span></h3>'+
    '<p class="v4ayt"><b>'+fN(tot.n)+'</b> noticias y <b>'+fN(tot.gr)+'</b> graves.</p>'+
    '<div class="v4acs">'+it('Lo más replicado',rep,'#22D3EE')+it('Lo más grave',gra,'#EF4444')+it('Lo mejor',pos,'var(--pos)')+'</div></div>';
}
function tuTerritorio(){
  var d=PREF&&PREF.dep;if(!d||!DEPTO[d]||S.f.dep)return'';
  var rs=rowsEntre(now()-24*H,now()).filter(function(r){return r.iso===d}),g=rs.filter(function(r){return r.crit>=4}).length,t=titulares(rs,1)[0];
  return'<div class="p c4 v4terr"><h3>Tu territorio<span class="sub">'+esc(DEPTO[d])+' · 24 h</span></h3><div class="v4tn"><b>'+fN(rs.length)+'</b> noticias · <b>'+fN(g)+'</b> graves</div>'+
    (t?'<div class="v4tt">'+(t.url?'<a href="'+esc(t.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t.t)+'</a>':esc(t.t))+'</div>':'<div class="nota">Sin noticias de tu departamento en las últimas 24 horas.</div>')+
    '<a href="#" class="v3mas" data-v3d="'+d+'">Ver '+esc(DEPTO[d])+' en el mapa →</a></div>';
}

/* ---------------------------------------------------- RESUMEN */
VISTAS.hoy=function(X){
  cargarPred();
  var C=contexto(),hist=C&&C.fuente==='hist',etq=perTxt(S.per);
  var cab='<div class="v4cab">'+selPer()+'<span class="v4src">'+(hist?'Histórico diario · '+(C?fechaDM(C.desde)+' a '+fechaDM(C.hasta):''):'Radar en vivo · corte '+hhmm(now()))+'</span></div>';
  var g0=guia('El estado del país en tus temas para el periodo que elijas: cuántas noticias hubo, cuántas fueron graves y qué historia contaron más medios. Toca un grupo para abrir sus temas y un tema para ver sus subtemas.');
  if(!C)return g0+cab+frase('El histórico se está preparando.','Mientras tanto puedes ver Hoy y Ayer, que salen del radar en vivo.')+sinHist();
  if(hist&&C.N<Number(S.per))cab+='<div class="v4av">El histórico guardado tiene '+fN(C.N)+' días; el resumen usa todos los que hay.</div>';
  var b=balance(C.pos,C.neg,C.n),d=pctCambio(C.n,C.np),rep=null;
  if(!hist)rep=masReplicada(C.cur);else{var rr=topHist(C.tit);rep=rr?{r:{t:rr.t,url:rr.url,cat:rr.cat},medios:rr.medios}:null}
  // Grupo que más se mueve frente al periodo anterior.
  var mueve=null,nG=GRUPO_ORDEN.filter(function(g){return GRUPOS[g].some(function(f){return S.f.cats.indexOf(f)>=0})}).length;if(nG>1)GRUPO_ORDEN.forEach(function(g){if(!GRUPOS[g].some(function(f){return S.f.cats.indexOf(f)>=0}))return;
    var x=hist?C.por('g',g):(function(){var a=C.cur.filter(function(r){return r.g===g}).length,p=C.prv.filter(function(r){return r.g===g}).length;return{n:a,np:p}})();
    var pc=pctCambio(x.n,x.np);if(x.n>=(hist?20:8)&&isFinite(pc)&&(!mueve||Math.abs(pc)>Math.abs(mueve.pc)))mueve={g:g,pc:pc,n:x.n}});
  var partes=[];
  partes.push((S.per==='hoy'?'Hoy van':S.per==='ayer'?'Ayer hubo':'En '+etq+' hubo')+' <b>'+fN(C.n)+'</b> noticias en tus temas'+(isFinite(d)&&Math.abs(d)>=3?', '+pctTxt(d)+' que '+(S.per==='hoy'?'ayer':'antes'):'')+'.');
  if(mueve&&Math.abs(mueve.pc)>=10)partes.push('<b style="color:'+COLG[mueve.g]+'">'+esc(mueve.g)+'</b> es lo que más '+(mueve.pc>0?'sube':'baja')+' ('+pctTxt(mueve.pc)+').');
  var ten=tensionHoy();
  var k1=kpi('Noticias',fN(C.n),isFinite(d)?flecha(d)+' '+pctTxt(d)+' frente a '+perPrevTxt(S.per):'sin periodo anterior para comparar','Noticias de tus temas en '+etq+'. No cuenta horóscopos, loterías ni publicidad.');
  // Balance y tensión salieron de Hoy (decisión 5): el tono queda solo en Tendencias. Aquí, la cobertura.
  var k2=cobMedios10(C,hist);
  var k3=cobDeps10(C,hist);
  var k4=kpi('Noticias graves',fN(C.gr),C.n?fN(C.gr/C.n*100)+' % de las noticias':'—','Noticias de nivel 4 o 5: hechos con víctimas, violencia, emergencias o daños graves.','#F97316');
  // Bloque inferior: ayer, tu territorio y tensión.
  var pt=pronDe('indice','Tensión'),tser=P()?P().tension:[],abajo='';
  var graf=tser.length>7&&pt?'<div class="p c'+(S.per==='hoy'&&ayerCerro()?'7':'12')+'"><h3>Tensión: últimos '+fN(Math.min(rangoN(),tser.length))+' días y próximos 7<span class="sub">'+selRango()+' '+ayuda('Línea continua: lo que pasó. Línea punteada y franja: lo que se espera, con el rango donde suele caer.')+'</span></h3>'+
     reg('ht',0,230,function(c,w,hh,T){var r=ult(tser,rangoN());return dPron(c,w,hh,T,{real:r.map(function(x){return x[1]}),fechas:r.map(function(x){return x[0]}),fut:pt.futuro,min:0,max:100,col:'#F59E0B',zonas:[[60,75,'#FB923C'],[75,100,'#EF4444']]})})+
     (ten?'<div class="v3nota">El último día fue '+ten.est.toLowerCase()+': '+EXPL_EST[ten.est]+'.</div>':'')+'</div>':'';
  if(S.per==='hoy'){cargarTit(7);var ay=ayerCerro(),tt=tuTerritorio();
    var fila1=(ay||tt)?'<div class="grid st">'+(ay?ay.replace('class="p c5 v4ayer"','class="p '+(tt?'c8':'c12')+' v4ayer"'):'')+tt+'</div>':'';
    abajo=fila1;
  }else abajo='';
  var pic=S.per==='hoy'?picosLista():[];
  var cambios=pic.length?'<div class="p v4pic"><h3>Lo que se salió de lo normal el último día<span class="sub">frente a lo esperado</span></h3><div class="v3chips">'+pic.map(function(x){var col=x.tipo==='tema'?(COL[x.k]||COLG[x.k]||'var(--acc)'):'var(--acc)';return'<button type="button" class="v3chip" '+(x.tipo==='tema'?'data-v3t="'+esc(x.k)+'"':'data-v3d="'+esc(x.k)+'"')+' style="--c:'+col+'"><i></i><b>'+esc(x.nom)+'</b> '+(x.v>0?'▲':'▼')+' '+pctTxt(x.v)+'</button>'}).join('')+'</div></div>':'';
  var per=!PREF&&typeof abrirPerfil==='function'?' <button type="button" class="v3per" data-perfil="1">Arma tu radar</button>':'';
  return g0+cab+frase(partes.join(' ')+per,hist&&S.f.dep?'Con un departamento elegido, el histórico muestra el total del departamento; los grupos usan todo el país.':'')+
    '<div class="v3ks">'+k1+k2+k3+k4+'</div>'+
    tarjetasHTML(C)+listasHTML(C)+abajo;
};

/* ---------------------------------------------------- guía corta en cada vista */
var GUIAS={tendencias:'Hacia dónde va cada tema: lo que pasó día a día, lo que se espera para la próxima semana y qué tanto acierta el pronóstico. Toca una fila para ver su detalle.',
  territorio:'Dónde está pasando: el mapa colorea cada departamento por número de noticias y gravedad. Toca uno para ver sus temas, su tendencia y sus noticias.',
  noticias:'Cada titular con su tema, su gravedad, el medio y el enlace a la nota original. Usa los filtros para buscar por tema, lugar, nivel, tono o palabra.'};
['tendencias','territorio','noticias'].forEach(function(k){var f=VISTAS[k];VISTAS[k]=function(){return guia(GUIAS[k])+f.apply(this,arguments)}});

/* Entretenimiento: se puede ver en Noticias, pero nunca entra en las cifras. */
var _vNot4=VISTAS.noticias;
VISTAS.noticias=function(X){
  var html=_vNot4.apply(this,arguments);
  if(S.f.cats.indexOf('Cultura, entretenimiento y moda')<0)return html;
  var a=now()-S.f.h*H,ent=S.rows.filter(function(r){return r.tipo==='entretenimiento'&&r.ts>a}).sort(function(x,y){return y.ts-x.ts}).slice(0,30);
  if(!ent.length)return html;
  return html+'<details class="p v4ent"><summary>Entretenimiento · '+fN(ent.length)+' notas <span class="nota">horóscopo, loterías y similares de medios verificados; no se cuentan en ninguna cifra</span></summary>'+titularesHTML(ent,true)+'</details>';
};

/* ---------------------------------------------------- Territorio: el departamento del filtro es la selección */
var _vTer4=VISTAS.territorio;
VISTAS.territorio=function(X){
  var d=S.f.dep,m=S.f.mun;if(d){S.tDep=d}
  S.f.mun=null;var X2=X;if(m){X2=Object.assign({},X,{cur:ventana(S.f.h)})}
  var html=_vTer4.call(this,X2);S.f.dep=d;S.f.mun=m;return html;
};

/* ---------------------------------------------------- arma tu radar: 8 perfiles para empezar */
var PERFILES=[
 ['Empresa y operaciones','Riesgos para el negocio, rutas y regulación.',['Seguridad y orden público','Economía y finanzas','Movilidad, vivienda e infraestructura','Energía y minería','Mundo con impacto en Colombia'],'hoy'],
 ['Riesgo y seguridad','Qué pasa, dónde y qué tan grave.',['Seguridad y orden público','Paz, conflicto y derechos humanos','Justicia y corrupción'],'territorio'],
 ['Medios y periodismo','La agenda del día y cómo la cubren.',['Política y gobierno','Justicia y corrupción','Seguridad y orden público','Sociedad y comunidades'],'noticias'],
 ['Gobierno y territorio','Mi región frente al resto del país.',['Política y gobierno','Salud','Educación','Movilidad, vivienda e infraestructura'],'territorio'],
 ['Ciudadano informado','Lo importante del día, sin ruido.',['Seguridad y orden público','Economía y finanzas','Salud','Cultura, entretenimiento y moda','Deporte'],'hoy'],
 ['Academia e investigación','Datos confiables y series largas.',CATS.slice(),'tendencias'],
 ['Comercio exterior','El mundo que me toca aquí.',['Mundo con impacto en Colombia','Economía y finanzas','Agro y campo','Energía y minería'],'tendencias'],
 ['Organización social','Territorios y comunidades.',['Paz, conflicto y derechos humanos','Sociedad y comunidades','Ambiente y clima'],'territorio']];
var VISTA_TXT={hoy:'Resumen',tendencias:'Tendencias',territorio:'Territorio',noticias:'Noticias'};
abrirPerfil=function(primera){cerrarPerfil();
  var tm=PREF?misTemas():CATS.slice(),pal=PREF&&PREF.palabras?PREF.palabras.join(', '):'',pf=PREF&&PREF.perfil||'',dep=PREF&&PREF.dep||'',vi=PREF&&PREF.vista||'hoy';
  var d=document.createElement('div');d.id='perfil';
  d.innerHTML='<div class="mp-c v4mp" role="dialog" aria-modal="true" aria-labelledby="mpT"><h3 id="mpT">'+(primera?'Arma tu radar':'Tu radar')+'</h3>'+
   '<p class="nota">Elige el perfil que más se parece a ti. Te deja los temas listos y puedes ajustarlos uno por uno. Puedes cambiarlo cuando quieras.</p>'+
   '<div class="v4pf">'+PERFILES.map(function(p,i){return'<button type="button" class="'+(pf===p[0]?'on':'')+'" data-pf="'+i+'"><b>'+esc(p[0])+'</b><span>'+esc(p[1])+'</span></button>'}).join('')+'</div>'+
   '<div class="alab">Temas</div><div class="v4mg">'+GRUPO_ORDEN.map(function(g){return'<div class="v4mgr"><span class="v4mgn" style="--c:'+COLG[g]+'"><i></i>'+esc(g)+'</span><div class="mp-chips">'+GRUPOS[g].map(function(c){return'<button type="button" class="'+(tm.indexOf(c)>=0?'on':'')+'" data-pt="'+esc(c)+'" style="--c:'+COL[c]+'" title="'+esc(c)+'"><i></i>'+esc(corto(c))+'</button>'}).join('')+'</div></div>'}).join('')+'</div>'+
   '<div class="v4mrow"><div><label class="alab" for="mpd">Tu departamento</label><select class="sel" id="mpd"><option value="">Ninguno en especial</option>'+Object.keys(DEPTO).sort(function(x,y){return DEPTO[x].localeCompare(DEPTO[y])}).map(function(k){return'<option value="'+k+'"'+(dep===k?' selected':'')+'>'+esc(DEPTO[k])+'</option>'}).join('')+'</select></div>'+
   '<div><label class="alab" for="mpv">Abrir el radar en</label><select class="sel" id="mpv">'+Object.keys(VISTA_TXT).map(function(k){return'<option value="'+k+'"'+(vi===k?' selected':'')+'>'+VISTA_TXT[k]+'</option>'}).join('')+'</select></div></div>'+
   '<label class="alab" for="mpw">Palabras para seguir, separadas por comas · hasta 3</label><input id="mpw" maxlength="120" value="'+esc(pal)+'" placeholder="Ej. dengue, Ecopetrol, paro camionero" autocomplete="off">'+
   '<label class="chk"><input type="checkbox" id="mpa" checked> Avisarme por correo cuando aparezcan</label>'+
   '<div class="mp-b"><button class="btn" data-pcerrar="1">'+(primera?'Ahora no':'Cancelar')+'</button><button class="btn pri" data-pguardar="1">Guardar</button></div></div>';
  d.dataset.pf=pf;document.body.appendChild(d);requestAnimationFrame(function(){d.classList.add('abre')});var c=d.querySelector('[data-pf]');if(c)c.focus()};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#perfil [data-pf]');if(!b)return;e.preventDefault();e.stopPropagation();
  var p=PERFILES[Number(b.dataset.pf)],d=$('#perfil');d.dataset.pf=p[0];
  $$('#perfil [data-pf]').forEach(function(x){x.classList.toggle('on',x===b)});
  $$('#perfil [data-pt]').forEach(function(x){x.classList.toggle('on',p[2].indexOf(x.dataset.pt)>=0)});
  var v=$('#mpv');if(v)v.value=p[3];
},true);
guardarPerfil=function(){var focos=$$('#perfil [data-pt].on').map(function(b){return b.dataset.pt});if(!focos.length){avisar('Elige al menos un tema');return}
  var palabras=($('#mpw').value||'').split(',').map(function(x){return x.replace(/[<>"'`\\]/g,'').trim()}).filter(function(x){return x.length>=3}).slice(0,3),avisos=$('#mpa').checked;
  var dep=$('#mpd').value||'',vista=$('#mpv').value||'hoy',perfil=($('#perfil').dataset.pf||'').slice(0,40);
  var antes=PREF;PREF={focos:focos,palabras:palabras,perfil:perfil,dep:dep,vista:vista};verMisTemas();if(dep)S.tDep=dep;S.vista=vista;cerrarPerfil();pintar();window.scrollTo(0,0);
  avisar('Listo: tu radar quedó ajustado'+(avisos&&palabras.length?' y tus alertas creadas':'')+'.');
  api('preferencias',{pref:PREF,avisos:avisos}).then(function(j){if(!j||!j.ok){PREF=antes;pintar();avisar((j&&j.error)||'No se pudo guardar');return}PREF=j.pref;PREF.focos=migrarFocos(PREF.focos);if(j.alertas){AL.lista=j.alertas;AL.cargado=true;pintarCampana();botonesSeguirRefrescar()}}).catch(function(){PREF=antes;pintar();avisar('Sin conexión: no se guardaron tus temas')})};

/* Nombres de las vistas */
TABS.length=0;[['hoy','Resumen'],['tendencias','Tendencias y pronóstico'],['territorio','Territorio'],['noticias','Noticias']].forEach(function(t){TABS.push(t)});
if(ADMIN)TABS.push(['accesos','Accesos']);
VISTA_NOM.hoy='Resumen';
DESPUES.push(function(){var b=document.querySelector('#bnav [data-tab="hoy"] span');if(b)b.textContent='Resumen'});

/* Consejos por subtema nuevo para el boletín y la región. */
(function(){var G={'Gobierno nacional':'Las decisiones del Gobierno nacional pueden cambiar subsidios, tarifas y programas.','Gobiernos locales':'Revisa las decisiones de tu alcaldía o gobernación: obras, cierres viales y programas.',
 'Corrupción y control':'Los hallazgos de los órganos de control pueden frenar obras o contratos de tu región.','Orden público':'Antes de viajar por carretera, consulta el estado de las vías y los reportes de las autoridades.',
 'Grupos armados':'Atiende las alertas tempranas de la Defensoría y de las autoridades de tu zona.','Paz y víctimas':'Las víctimas pueden consultar sus trámites en la Unidad para las Víctimas.',
 'Derechos humanos y líderes':'Ante amenazas, la ruta de protección está en la Unidad Nacional de Protección.','Empresas y consumo':'Sigue el desempeño de las empresas y sectores que mueven el empleo local.',
 'Empleo':'Si buscas trabajo, revisa las convocatorias del Servicio Público de Empleo.','Salarios y pensiones':'Los cambios en salario o pensión se reflejan en tu nómina y tus aportes.',
 'Derechos laborales':'Ante dudas laborales, el Ministerio del Trabajo tiene inspectores en cada región.','Producción agrícola':'Precios de cosecha y clima cambian el costo de los alimentos.',
 'Ganadería y alimentos':'Atento a alertas sanitarias que puedan afectar la carne, la leche o el transporte de animales.','Tierras y desarrollo rural':'Los programas de tierras tienen convocatorias por región.',
 'Petróleo y gas':'Puede haber efectos en precios de combustibles, empleo local o protestas en la zona.','Minería':'La minería ilegal suele traer alertas ambientales y de seguridad en la zona.',
 'EPS y sistema de salud':'Confirma con tu EPS el estado de tus autorizaciones, citas y entrega de medicamentos.','Salud pública y mental':'Sigue las medidas de la secretaría de salud; si necesitas apoyo emocional, la línea 106 atiende.',
 'Migración':'Los trámites migratorios se consultan solo en los canales de Migración Colombia.','Movilidad y transporte':'Revisa cierres, pico y placa y cambios de rutas antes de salir.',
 'Vías y obras':'Consulta el estado de las vías en el 767 o en las cuentas de Invías.','Vivienda y servicios públicos':'Revisa convocatorias de subsidios y cambios en tarifas de servicios.',
 'Innovación y emprendimiento':'Antes de usar una app financiera nueva, confirma que esté vigilada por la Superfinanciera.','Telecomunicaciones':'Pueden presentarse cambios o fallas en internet y telefonía en tu zona.',
 'Biodiversidad y bosques':'Las alertas de deforestación y fauna se reportan a la autoridad ambiental de tu región.','Contaminación y agua':'Revisa alertas por calidad del aire y del agua en tu ciudad.'};
 Object.keys(G).forEach(function(k){if(!GUIA[k])GUIA[k]=G[k]})})();
