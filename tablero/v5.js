/* ====================== v5 · tendencias por grupo, territorio frente al país y resumen de Noticias ====================== */

function colDe(k){return COL[k]||COLG[k]||'#22D3EE'}
/* Tendencias por grupo cuando se ven grupos completos; por tema cuando se eligió un grupo o temas sueltos. */
function temasTend(){
  var gs=GRUPO_ORDEN.filter(function(g){return GRUPOS[g].some(function(f){return S.f.cats.indexOf(f)>=0})});
  var completos=gs.every(function(g){return GRUPOS[g].every(function(f){return S.f.cats.indexOf(f)>=0})});
  var p=P();
  if(gs.length>1&&completos&&p&&p.series.grupo&&Object.keys(p.series.grupo).length){S.tTipo='grupo';return gs}
  S.tTipo='tema';return temasActivos();
}

/* ---------------------------------------------------- motivo del tema: la palabra que lo decidió */
var RX_PAL={};
function motivoTema(r){
  var t=r._n||(r._n=normT(r.t)),subs=[r.sub].concat((SUBS[r.cat]||[]).filter(function(s){return s!==r.sub}));
  for(var i=0;i<subs.length;i++){var ps=CATALOGO.palabras[subs[i]]||[];
    for(var k=0;k<ps.length;k++){var rx=RX_PAL[ps[k]];if(rx===undefined){try{rx=new RegExp('\\b(?:'+ps[k]+')')}catch(e){rx=null}RX_PAL[ps[k]]=rx}
      var m=rx&&rx.exec(t);if(m)return{w:String(r.t).substr(m.index,m[0].length+6).replace(/[\s,.;:].*$/,'')||m[0],sub:subs[i]}}}
  return null;
}

/* ---------------------------------------------------- TENDENCIAS: puntos clave arriba */
function puntosClave(){
  var p=P();if(!p)return'';var temas=temasTend(),tipo=S.tTipo,L=p.fechas.length;if(L<14)return'';
  var it=temas.map(function(k){var s=serieDe(tipo,k),pr=pronDe(tipo,k);if(!s)return null;
    var v7=suma(ult(s.v,7)),v7a=suma(ult(s.v,7,L-7)),g7=suma(ult(s.g,7)),g7a=suma(ult(s.g,7,L-7));
    var b7=v7?(suma(ult(s.p||[],7))-suma(ult(s.n||[],7)))/v7*100:0,b7a=v7a?(suma(ult(s.p||[],7,L-7))-suma(ult(s.n||[],7,L-7)))/v7a*100:0;
    var fut=pr&&pr.futuro.length?suma(pr.futuro.map(function(f){return f[1]})):NaN;
    return{k:k,v7:v7,g7:g7,dg:g7a?(g7-g7a)/g7a*100:NaN,db:b7-b7a,b7:b7,df:v7&&isFinite(fut)?(fut-v7)/v7*100:NaN}}).filter(function(x){return x&&x.v7>=10});
  if(!it.length)return'';
  var crit=it.slice().sort(function(a,b){return b.g7-a.g7})[0],
      pos=it.slice().sort(function(a,b){return b.db-a.db})[0],
      vig=it.filter(function(x){return isFinite(x.df)}).sort(function(a,b){return b.df-a.df})[0];
  var card=function(et,c,x,t){return'<div class="v5pc" style="--c:'+c+'"><div class="e">'+et+'</div><b style="color:'+colDe(x.k)+'">'+esc(corto(x.k))+'</b><p>'+t+'</p></div>'};
  return'<div class="v5pcs">'+
    card('Punto crítico','#EF4444',crit,fN(crit.g7)+' noticias graves en los últimos 7 días'+(isFinite(crit.dg)?', '+pctTxt(crit.dg)+' frente a la semana anterior':'')+'.')+
    (pos.db>0?card('Lo que mejora','var(--pos)',pos,'El balance sube '+fN(pos.db)+' puntos en una semana: ahora '+balTxt(Math.round(pos.b7))+' de cada 100 noticias.'):card('Lo que mejora','var(--pos)',pos,'Ningún tema mejoró su balance esta semana; este es el que menos empeoró.'))+
    (vig?card('A vigilar','#F59E0B',vig,'El pronóstico espera '+pctTxt(vig.df)+' de noticias la próxima semana frente a esta.'):'')+
  '</div>';
}
var _vTen5=VISTAS.tendencias;
VISTAS.tendencias=function(X){
  var html=_vTen5.apply(this,arguments),pc=puntosClave();if(!pc)return html;
  var i=html.indexOf('<div class="p v3tab">');return i<0?html+pc:html.slice(0,i)+pc+html.slice(i);
};

/* ---------------------------------------------------- TERRITORIO: el departamento frente al país y sus municipios */
var _vTer5=VISTAS.territorio;
VISTAS.territorio=function(X){
  var html=_vTer5.apply(this,arguments),d=S.tDep;
  var dm=S.f.dep,mm=S.f.mun;S.f.dep=null;S.f.mun=null;var cur=ventana(S.f.h);S.f.dep=dm;S.f.mun=mm;
  if(!d||!cur.some(function(r){return r.iso===d})){var tdp=top(cnt(cur.filter(function(r){return r.amb==='Regional'&&DEPTO[r.iso]}),function(r){return r.iso}),1)[0];d=tdp&&tdp[0]}
  var rs=cur.filter(function(r){return r.iso===d});if(!d||!rs.length)return html;
  var est=function(a){var n=a.length||1;return{n:a.length,g:a.filter(function(r){return r.crit>=4}).length/n*100,b:(a.filter(function(r){return r.sent>0}).length-a.filter(function(r){return r.sent<0}).length)/n*100}};
  var ed=est(rs),ep=est(cur);
  var tc=top(cnt(rs,function(r){return r.cat}),1)[0],tp=top(cnt(cur,function(r){return r.cat}),1)[0];
  var fila=function(et,a,b,fmt,suf,inv){var dif=a-b,mal=inv?dif<0:dif>0;return'<tr><td>'+et+'</td><td class="n"><b>'+fmt(a)+'</b></td><td class="n">'+fmt(b)+'</td><td class="n '+(Math.abs(dif)<2?'':mal?'ne':'po')+'">'+(Math.abs(dif)<2?'parecido':(dif>0?'+':'−')+fN(Math.abs(dif))+suf)+'</td></tr>'};
  var comp='<div class="p c5"><h3>'+esc(nomDep(d))+' frente al país<span class="sub">'+periodoTxt(S.f.h)+'</span></h3>'+
    '<table class="v5cmp"><thead><tr><th></th><th class="n">'+esc(nomDep(d))+'</th><th class="n">País</th><th class="n">Diferencia</th></tr></thead><tbody>'+
    fila('Noticias graves',ed.g,ep.g,function(x){return fN(x)+' %'},' pts')+
    fila('Balance',ed.b,ep.b,function(x){return balTxt(Math.round(x))},' pts',true)+
    '<tr><td>Tema con más noticias</td><td class="n"><b>'+esc(corto(tc[0]))+'</b></td><td class="n">'+esc(corto(tp[0]))+'</td><td></td></tr></tbody></table>'+
    '<p class="v3nota">'+(ed.g-ep.g>=5?'Aquí pesan más las noticias graves que en el resto del país.':ed.g-ep.g<=-5?'Aquí hay menos noticias graves que en el promedio del país.':'La proporción de noticias graves es parecida a la del país.')+'</p></div>';
  var mu=top(cnt(rs.filter(function(r){return r.ciu&&r.ciu!=='Sin ciudad'}),function(r){return r.ciu}),12);
  var m30=[];var p=P();if(p&&p.munis)Object.keys(p.munis).forEach(function(k){var a=k.split('|');if(a[0]===d)m30.push([a[1],p.munis[k][0],p.munis[k][1]])});m30.sort(function(a,b){return b[1]-a[1]});
  var munis='<div class="p c7"><h3>Municipios con más noticias<span class="sub">toca uno para ver sus noticias</span></h3>'+
    (mu.length?barras(mu.map(function(x){var gr=rs.filter(function(r){return r.ciu===x[0]&&r.crit>=4}).length;return{l:x[0],v:x[1],c:COL[tc[0]]||'var(--acc)',attr:'data-v5m="'+esc(x[0])+'" data-v5d="'+d+'"',extra:'<span class="t">'+(gr?fN(gr)+' graves':'')+'</span>'}})):'<div class="vacio">Las noticias de este departamento no nombran municipios en el periodo.</div>')+
    (m30.length?'<h4 class="v3h4">Últimos 30 días</h4><div class="v5m30">'+m30.slice(0,10).map(function(x){return'<span>'+esc(x[0])+' <b>'+fN(x[1])+'</b>'+(x[2]?' · '+fN(x[2])+' graves':'')+'</span>'}).join('')+'</div>':'')+'</div>';
  return html+'<div class="grid st">'+comp+munis+'</div>';
};
document.addEventListener('click',function(e){var dd=e.target.closest&&e.target.closest('[data-v5dep]');if(dd){e.preventDefault();e.stopPropagation();S.f.dep=dd.dataset.v5dep;S.f.mun=null;S.vista='noticias';window.scrollTo(0,0);pintar();return}
  var m=e.target.closest&&e.target.closest('[data-v5m]');if(!m)return;e.preventDefault();e.stopPropagation();
  S.f.dep=m.dataset.v5d;S.f.mun=m.dataset.v5m;S.vista='noticias';window.scrollTo(0,0);pintar()},true);

/* ---------------------------------------------------- NOTICIAS: cinco lecturas antes del listado */
function resumenNoticias(cur){
  if(cur.length<5)return'';
  var hs=historias(cur),ahora=now();
  // Cada lectura muestra una historia distinta: la que ya salió en una tarjeta no se repite en otra.
  var usadas=[],libre=function(h){return h&&usadas.indexOf(h)<0},tomar=function(h){if(h)usadas.push(h);return h||null};
  var rep=tomar(hs[0]&&hs[0].medios>=2?hs[0]:null);
  var cri=tomar(hs.filter(function(h){return libre(h)&&h.crit>=4}).sort(function(a,b){return b.crit-a.crit||b.medios-a.medios})[0]);
  // Polémica: la misma historia contada en tono positivo y negativo por partes parecidas (al menos 30 % y 30 %).
  var pol=tomar(hs.filter(function(h){var t=h.pos+h.neg;return libre(h)&&h.medios>=3&&h.pos>=2&&h.neg>=2&&Math.min(h.pos,h.neg)/t>=.3}).sort(function(a,b){return Math.min(b.pos,b.neg)*b.medios-Math.min(a.pos,a.neg)*a.medios})[0]);
  var nov=tomar(hs.filter(function(h){return libre(h)&&ahora-h.t0<=6*H&&h.medios>=2}).sort(function(a,b){return b.medios-a.medios||b.t0-a.t0})[0]||hs.filter(function(h){return libre(h)&&ahora-h.t0<=3*H}).sort(function(a,b){return b.n-a.n})[0]);
  var pos=tomar(hs.filter(function(h){return libre(h)&&h.pos>h.neg&&h.crit<=3}).sort(function(a,b){return b.medios-a.medios||b.pos-a.pos})[0]);
  var card=function(et,c,h,det,ay){if(!h)return'<div class="v5nc vac" style="--c:'+c+'"><div class="e">'+et+'</div><p>'+(et==='Lo más polémico'?'Ninguna historia divide a los medios en este periodo.':'Nada que destacar con estos filtros.')+'</p></div>';
    var r=h.r,t=r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.t)+'</a>':esc(r.t);
    return'<div class="v5nc" style="--c:'+c+'"><div class="e">'+et+ayuda(ay)+'</div><div class="t">'+t+'</div><div class="m"><span class="dot" style="--c:'+COL[r.cat]+'"></span>'+esc(corto(r.cat))+' · '+det+'</div></div>'};
  return'<div class="v5ncs">'+
    card('Lo más replicado','#22D3EE',rep,rep?fN(rep.medios)+' medios':'','La historia que más medios distintos contaron. Se agrupan titulares con palabras casi iguales.')+
    card('Lo más polémico','#A78BFA',pol,pol?fN(pol.medios)+' medios · '+fN(pol.pos)+' notas en tono positivo y '+fN(pol.neg)+' en negativo':'','Una misma historia que unos medios cuentan en tono positivo y otros en negativo. No juzga quién tiene razón: muestra que la lectura está dividida.')+
    card('Lo más nuevo','#38BDF8',nov,nov?'apareció '+haceTxt(nov.t0)+(nov.medios>1?' · ya en '+fN(nov.medios)+' medios':''):'','Una historia que empezó en las últimas horas y ya la están contando varios medios.')+
    card('Lo más positivo','var(--pos)',pos,pos?fN(pos.medios)+(pos.medios===1?' medio':' medios'):'','La noticia favorable con más cobertura en el periodo.')+
    card('Lo más crítico','#EF4444',cri,cri?'nivel '+cri.crit+' · '+fN(cri.medios)+(cri.medios===1?' medio':' medios'):'','La noticia más grave, y entre las igual de graves, la que más medios contaron.')+
  '</div>';
}
var _vNot5=VISTAS.noticias;
VISTAS.noticias=function(X){
  var html=_vNot5.apply(this,arguments),rn=resumenNoticias(X.cur);
  var i=html.indexOf('<div class="p"><h3>Noticias en vivo');return i<0||!rn?html:html.slice(0,i)+rn+html.slice(i);
};
function extraFeed(r){var mo=motivoTema(r),o=/youtube\.com|youtu\.be/.test(r.url)?'<div class="v5vid">▶ Video del medio</div>':'';
  if(r.tam&&r.tam!==r.cat)o+='<div class="v5tam">También toca: <b>'+esc(corto(r.tam))+'</b></div>';
  if(mo)o+='<div class="v5mot">Tema por «'+esc(mo.w)+'»</div>';return o}

/* Ajustes de lectura: nombres cortos en el listado. */
GUIAS.noticias='Arriba, cinco lecturas rápidas: lo más replicado, lo más polémico, lo más nuevo, lo más positivo y lo más crítico. Abajo, cada titular con su tema, por qué quedó en ese tema, su gravedad, el medio y el enlace a la nota.';

/* Noticias como hoja de cálculo: la tabla queda fija en pantalla y se recorre por dentro,
   con el encabezado siempre visible. Al llegar al final carga 60 más sin mover la página. */
S.feedTop=0;
document.addEventListener('scroll',function(e){var w=e.target;if(!w||w.id!=='feedw')return;S.feedTop=w.scrollTop;
  if(w.scrollTop+w.clientHeight>=w.scrollHeight-120&&document.getElementById('mas')&&!S.feedCarga){S.feedCarga=1;S.feedN+=60;var y=window.scrollY;pintar();window.scrollTo(0,y);S.feedCarga=0}},true);
DESPUES.push(function(){var w=document.getElementById('feedw');if(!w)return;if(S.vista!=='noticias'){S.feedTop=0;return}if(S.feedTop)w.scrollTop=S.feedTop});
document.addEventListener('click',function(e){if(e.target&&e.target.id==='mas'){S.feedTop=(document.getElementById('feedw')||{}).scrollTop||0}},true);
