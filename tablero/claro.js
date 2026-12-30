/* ====================== lenguaje simple ====================== */
var EXPLICA_NIVEL={
  'Calma':'las noticias son de rutina y no hay hechos preocupantes',
  'Atención':'hay algunos temas que conviene seguir, pero nada fuera de lo normal',
  'Tensión':'hay varios hechos preocupantes y conviene estar atento',
  'Alta tensión':'muchas noticias son graves y la situación pide seguimiento cercano',
  'Crítico':'la mayoría de lo publicado son hechos graves, como en una crisis'
};
var NIVEL_SIMPLE=['','informativa','leve','moderada','grave','muy grave'];
function anteriorTxt(h){return h===24?'el día anterior':h===48?'los dos días anteriores':'las '+h+' horas anteriores'}
function compTxt(a,b,h){var d=a-b,ant=anteriorTxt(h);return d===0?', igual que '+ant:', '+fN(Math.abs(d))+(d>0?' más':' menos')+' que '+ant+', cuando hubo '+fN(b)}
function periodoTxt(h){return h===24?'el último día':h===48?'los últimos dos días':'las últimas '+h+' horas'}
function cambioTxt(d){
  if(d===null||d===undefined)return'sin un periodo anterior para comparar';
  if(Math.abs(d)<3)return'casi igual que en el periodo anterior';
  return'<b>'+fN(Math.abs(d))+'% '+(d>0?'más':'menos')+'</b> que en el periodo anterior';
}
function tonoTxt(nss){return nss<=-25?'mayormente negativo':nss<-8?'algo negativo':nss>=25?'mayormente positivo':nss>8?'algo positivo':'neutral'}
function haceTxt(ts){var mi=Math.max(1,Math.round((now()-ts)/60000));return mi<60?'hace '+mi+' min':mi<1440?'hace '+Math.round(mi/60)+' h':'hace '+Math.round(mi/1440)+' días'}
function chipNivel(p){var b=etqPulso(p);return'<span class="chipn" style="--c:'+b[3]+'" title="Nivel de tensión del tema, de 0 a 100. Sube con más noticias graves y desfavorables. No mide interés.">Tensión '+p+' · '+b[2]+'</span>'}
function deDiez(a,n){return n?Math.round(a/n*10):0}
function lugaresTxt(lista){var a=lista.map(function(x){return'<b>'+x+'</b>'});return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1]}
function hpico(m){var mx=Math.max.apply(null,m.porHora.concat([0]));return mx}

function analisis(X){
  var m=X.m,mp=X.mp,h=S.f.h,cur=X.cur,prv=X.prv,uno=S.f.cats.length===1,b=etqPulso(m.pulso),R={frase:'',puntos:[],focos:[],secciones:[]};
  if(!m.n){R.frase='No hay noticias con los filtros que elegiste en '+periodoTxt(h)+'. Prueba con un periodo más largo o quita algún filtro.';return R}
  var neg10=deDiez(m.neg,m.n),pos10=deDiez(m.pos,m.n);
  var dp=top(m.dep,3).map(function(x){return DEPTO[x[0]]});
  var ult=cur.filter(function(r){return r.crit>=5}).sort(function(a,c){return c.ts-a.ts})[0];

  if(!uno){
    var act=X.fc.filter(function(f){return S.f.cats.indexOf(f.cat)>=0&&f.m.n});
    var porTension=act.slice().sort(function(a,c){return c.m.pulso-a.m.pulso||c.m.n-a.m.n});
    var crece=act.filter(function(f){return f.m.n>=5&&f.d!==null&&f.d>=10}).sort(function(a,c){return c.d-a.d})[0];
    var f0=porTension[0];
    R.frase='En '+periodoTxt(h)+' se publicaron <b>'+fN(m.n)+' noticias</b> sobre Colombia, '+cambioTxt(delta(m.n,mp.n))+'. El nivel de tensión es <b>'+b[2].toLowerCase()+'</b> ('+m.pulso+' de 100): '+EXPLICA_NIVEL[b[2]]+'.'+(f0?' El tema que más preocupa hoy es <b>'+f0.cat+'</b>.':'');
    if(f0){var s0=f0.sub[0];R.puntos.push('<b>'+f0.cat+'</b> es el foco más delicado: '+fN(f0.m.a4)+' de sus '+fN(f0.m.n)+' noticias son graves o muy graves'+(s0?', sobre todo de <i>'+s0[0]+'</i>':'')+'.')}
    if(crece)R.puntos.push('El foco que más creció es <b>'+crece.cat+'</b>: '+fN(crece.d)+'% más noticias que en el periodo anterior.');
    if(m.c5)R.puntos.push('Hubo <b>'+fN(m.c5)+' noticias muy graves</b> (nivel 5 de 5)'+(mp.n&&mp.c5!==undefined?(m.c5>mp.c5?', más que en el periodo anterior ('+fN(mp.c5)+')':m.c5<mp.c5?', menos que en el periodo anterior ('+fN(mp.c5)+')':', igual que en el periodo anterior'):'')+'.');
    if(ult)R.puntos.push('La noticia muy grave más reciente ('+haceTxt(ult.ts)+'): «'+esc(tronca(ult.t,105))+'».');
    if(dp.length)R.puntos.push('Donde más se habla: '+lugaresTxt(dp)+'.');
    R.puntos.push('El tono general es <b>'+tonoTxt(m.nss)+'</b>: de cada 10 noticias, '+neg10+' son desfavorables y '+pos10+' son favorables.');
    R.focos=porTension.map(function(f){
      var d=f.d,dd=d===null?'nuevo':Math.abs(d)<3?'igual que antes':(d>0?'▲ '+fN(d)+'%':'▼ '+fN(Math.abs(d))+'%');
      return{cat:f.cat,pulso:f.m.pulso,txt:fN(f.m.n)+' noticias ('+dd+')'+(f.sub[0]?'. Tema principal: '+f.sub[0][0]:'')+'. '+(f.m.a4?fN(f.m.a4)+' graves.':'Ninguna grave.')};
    });
    return R;
  }

  var cat=S.f.cats[0],tot=(function(){var a=now()-h*H,cs=S.f.cats;S.f.cats=CATS.slice();var n=S.rows.filter(function(r){return r.ts>a&&pasa(r)}).length;S.f.cats=cs;return n})()||m.n,fcat=X.fc.filter(function(f){return f.cat===cat})[0];
  R.frase='En '+periodoTxt(h)+', <b>'+cat+'</b> tuvo <b>'+fN(m.n)+' noticias</b>, '+cambioTxt(delta(m.n,mp.n))+'. Equivale al '+fN(m.n/Math.max(tot,1)*100)+'% de todo lo publicado. Su nivel de tensión es <b>'+b[2].toLowerCase()+'</b> ('+m.pulso+' de 100): '+EXPLICA_NIVEL[b[2]]+'.';
  var subs=top(cnt(cur,function(r){return r.sub}),5),subsP=cnt(prv,function(r){return r.sub});
  R.secciones.push({t:'De qué se está hablando',items:subs.map(function(s){
    var ej=cur.filter(function(r){return r.sub===s[0]}).sort(function(a,c){return c.crit-a.crit||c.ts-a.ts})[0];
    var pv=subsP[s[0]]||0,dd=pv?delta(s[1],pv):null;
    return'<b>'+s[0]+'</b>: '+fN(s[1])+' noticias ('+fN(s[1]/m.n*100)+'%)'+(dd!==null&&Math.abs(dd)>=10?', '+(dd>0?'subió':'bajó')+' '+fN(Math.abs(dd))+'%':'')+(ej?'. Ejemplo: «'+esc(tronca(ej.t,90))+'»':'')+'.';
  })});
  var n5=m.c5,n4=m.a4-m.c5,resto=m.n-m.a4;
  R.secciones.push({t:'Qué tan grave es',items:[
    'De las '+fN(m.n)+' noticias, <b>'+fN(n5)+' son muy graves</b> (nivel 5), <b>'+fN(n4)+' son graves</b> (nivel 4) y '+fN(resto)+' son moderadas, leves o informativas.',
    'La gravedad promedio es <b>'+f1(m.avg)+' de 5</b>. '+(mp.n?(m.avg-mp.avg>=.15?'Es más alta que en el periodo anterior ('+f1(mp.avg)+').':mp.avg-m.avg>=.15?'Es más baja que en el periodo anterior ('+f1(mp.avg)+').':'Es parecida a la del periodo anterior.'):''),
    'El tono es <b>'+tonoTxt(m.nss)+'</b>: de cada 10 noticias, '+neg10+' son desfavorables y '+pos10+' son favorables.'
  ]});
  var ciu=top(cnt(cur,function(r){return r.ciu&&r.ciu!=='Sin ciudad'?r.ciu:''}),3).map(function(x){return x[0]});
  R.secciones.push({t:'Dónde ocurre',items:[
    dp.length?'Los departamentos con más noticias son '+lugaresTxt(dp)+'.':'Casi ninguna noticia menciona un departamento.',
    ciu.length?'Las ciudades más mencionadas: '+lugaresTxt(ciu)+'.':'No hay ciudades destacadas.',
    fN(m.regPct*100)+'% de las noticias habla de un lugar concreto del país; el resto son nacionales o internacionales.'
  ]});
  var ac=top(m.actores,3).map(function(x){return x[0]});
  var sec=[];
  if(ac.length)sec.push('Quiénes aparecen más: '+lugaresTxt(ac)+'.');
  var hp=m.porHora.indexOf(hpico(m));
  if(m.picos)sec.push('Se detectó '+(m.picos===1?'un momento':m.picos+' momentos')+' con mucho más movimiento de lo normal.');
  sec.push('El volumen de noticias va '+(m.pend>=3?'<b>en aumento</b>':m.pend<=-3?'<b>en descenso</b>':'<b>estable</b>')+' a lo largo del periodo.');
  R.secciones.push({t:'Quiénes y cómo evoluciona',items:sec});
  var vig=cur.filter(function(r){return r.crit>=5}).sort(function(a,c){return c.ts-a.ts}).slice(0,2);
  R.secciones.push({t:'Qué vigilar',items:vig.length?vig.map(function(r){return'«'+esc(tronca(r.t,110))+'» · '+esc(r.src)+', '+haceTxt(r.ts)+'.'}):['No hubo noticias muy graves en este periodo.']});
  return R;
}
function resumenHTML(R,hoja){
  var h='<p class="frase">'+R.frase+'</p>';
  if(hoja&&R.puntos.length){
    return h+'<h4>Lo más importante</h4><ul class="lst lst2">'+R.puntos.map(function(p){return'<li>'+p+'</li>'}).join('')+'</ul>'+(R.secciones.length?'<div class="rs2 rs3">'+R.secciones.slice(0,3).map(function(s){return'<div><h4>'+s.t+'</h4><ul class="lst">'+s.items.slice(0,3).map(function(p){return'<li>'+p+'</li>'}).join('')+'</ul></div>'}).join('')+'</div>':'');
  }
  if(hoja&&R.secciones.length){
    return h+'<div class="rs2 rs3">'+R.secciones.slice(0,3).map(function(s){return'<div><h4>'+s.t+'</h4><ul class="lst">'+s.items.slice(0,3).map(function(p){return'<li>'+p+'</li>'}).join('')+'</ul></div>'}).join('')+'</div>';
  }
  if(R.puntos.length||R.focos.length){
    h+='<div class="rs2">';
    if(R.puntos.length)h+='<div><h4>Lo más importante</h4><ul class="lst">'+R.puntos.map(function(p){return'<li>'+p+'</li>'}).join('')+'</ul></div>';
    if(R.focos.length)h+='<div><h4>Cómo está cada foco</h4><div class="fl">'+R.focos.map(function(f){return'<div class="fi"><div class="fh"><span><span class="dot" style="--c:'+COL[f.cat]+'"></span>'+f.cat+'</span>'+chipNivel(f.pulso)+'</div><div class="ft">'+esc(f.txt)+'</div></div>'}).join('')+'</div></div>';
    h+='</div>';
  }
  if(R.secciones.length){
    h+='<div class="rs2 rs3">'+R.secciones.map(function(s){return'<div><h4>'+s.t+'</h4><ul class="lst">'+s.items.map(function(p){return'<li>'+p+'</li>'}).join('')+'</ul></div>'}).join('')+'</div>';
  }
  return h;
}
function comoLeerHTML(){
  return'<div class="leer"><div><h4>Nivel de tensión</h4><p>Resume en un número de 0 a 100 qué tan preocupantes son las noticias. Sube cuando hay más hechos graves y más noticias desfavorables.</p><div class="esc">'+BANDAS.map(function(b){return'<span style="--c:'+b[3]+'"><i></i><b>'+b[2]+'</b> '+b[0]+'–'+Math.min(100,b[1])+'</span>'}).join('')+'</div></div>'+
   '<div><h4>Gravedad de cada noticia</h4><p>Cada titular se califica de 1 a 5 según las palabras que usa.</p><div class="esc">'+[1,2,3,4,5].map(function(l){return'<span style="--c:'+CRC[l]+'"><i></i><b>'+l+'</b> '+NIVEL_SIMPLE[l]+'</span>'}).join('')+'</div></div>'+
   '<div><h4>Tono</h4><p>Va de −100 a +100. Negativo significa que hay más noticias desfavorables que favorables. Cerca de 0 es neutral.</p></div>'+
   '<div><h4>Periodo anterior</h4><p>Las flechas comparan con el bloque de tiempo justo antes, de igual duración. Si miras 24 h, compara con las 24 h previas.</p></div>'+
   '<div><h4>Focos</h4><p>Son los 7 grandes temas: educación, economía, tecnología, seguridad, política, salud y energía. Haz clic en uno para ver solo ese tema.</p></div>'+
   '<div><h4>¿De dónde salen los datos?</h4><p>De los canales directos de los medios y de Google Noticias; se actualiza cada 30 minutos y algunas noticias tardan más porque el medio las entrega después. La clasificación es automática y sirve como orientación, no reemplaza una lectura editorial.</p></div></div>';
}

/* ====================== por qué es grave ====================== */
var REGLAS=__REGLAS__;
var RXN={};['n5','n4','n3','n2'].forEach(function(k){RXN[k]=new RegExp('\\b(?:'+REGLAS[k].join('|')+')[a-z0-9]*','g')});
var RX_VICT=/(\d+)\s+(?:muertos|fallecidos|victimas|asesinados|heridos|personas muertas)/;
function normT(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function hallar(t,k){var o=[],m;RXN[k].lastIndex=0;while((m=RXN[k].exec(t))){o.push({i:m.index,f:m.index+m[0].length,w:m[0],k:k})}return o}
function porQue(r){
  var t=normT(r.t),h5=hallar(t,'n5'),h4=hallar(t,'n4'),h3=hallar(t,'n3'),h2=hallar(t,'n2'),vm=t.match(RX_VICT);
  var orig=String(r.t||''),pal=function(x){return orig.length===t.length?orig.slice(x.i,x.f):x.w},q=function(a){return a.slice(0,3).map(function(x){return'«'+esc(pal(x))+'»'}).join(', ')};
  var nv=1,mot='',marcas=[];
  if(h5.length){nv=5;mot='menciona '+q(h5)+', palabra de máximo impacto';marcas=h5.concat(h4)}
  else if(h4.length){if(h4.length>=3){nv=5;mot='reúne '+h4.length+' palabras de alto impacto: '+q(h4)}else{nv=4;mot='menciona '+q(h4)+', palabra de alto impacto'}marcas=h4}
  else if(h3.length){nv=3;mot='menciona '+q(h3)+', un tema de tensión o conflicto';marcas=h3}
  else if(h2.length){nv=2;mot='es un anuncio o una gestión ('+q(h2)+')';marcas=h2}
  else mot='no contiene palabras de riesgo';
  if(vm){var nn=+vm[1],v2=nn>=5?5:4;if(v2>nv){nv=v2;mot='reporta '+nn+' víctimas'}}
  if(r.cat==='Seguridad'&&nv<2){nv=2;mot='los temas de Seguridad parten de nivel 2'}
  return{nivel:r.crit||nv,mot:mot,marcas:marcas};
}
function tituloMarcado(r,pq){
  var s=String(r.t||''),ms=(pq||porQue(r)).marcas.slice().sort(function(a,b){return a.i-b.i}),o='',p=0;
  if(normT(s).length!==s.length)return esc(s);
  ms.forEach(function(m){if(m.i<p)return;o+=esc(s.slice(p,m.i))+'<mark class="mk'+m.k+'">'+esc(s.slice(m.i,m.f))+'</mark>';p=m.f});
  return o+esc(s.slice(p));
}
function desglosePulso(m){
  if(!m.n)return{a:0,b:0,c:0};
  return{a:45*Math.min(1,m.a4/m.n/.35),b:25*Math.min(1,m.neg/m.n/.6),c:30*Math.max(0,(m.avg-1)/3)};
}
function desgloseHTML(m){
  var d=desglosePulso(m),fil=[
    ['Noticias graves',d.a,45,fN(m.n?m.a4/m.n*100:0)+'% son de nivel 4 o 5. Si llega al 35%, suma los 45 puntos.'],
    ['Noticias desfavorables',d.b,25,fN(m.n?m.neg/m.n*100:0)+'% tienen tono negativo. Si llega al 60%, suma los 25 puntos.'],
    ['Gravedad promedio',d.c,30,'Promedio '+f1(m.avg)+' de 5. Si llega a 4, suma los 30 puntos.']];
  return'<div class="dsg">'+fil.map(function(f){return'<div class="dr"><div class="dh"><span>'+f[0]+'</span><b>'+fN(f[1])+'<small> de '+f[2]+'</small></b></div><div class="db"><i style="width:'+(f[1]/f[2]*100)+'%"></i></div><div class="dt">'+f[3]+'</div></div>'}).join('')+
   '<div class="dsum">'+fN(d.a)+' + '+fN(d.b)+' + '+fN(d.c)+' = <b>'+m.pulso+'</b> de 100</div></div>';
}
function criterioHTML(){
  var fil=[[5,'Muy grave','Palabras como masacre, atentado, explosión, secuestro, terremoto, tragedia, colapso, apagón, pandemia o emergencia sanitaria.','También sube a 5 si reúne 3 palabras de nivel 4, o si reporta 5 o más víctimas.'],
    [4,'Grave','Palabras como asesinato, homicidio, ataque, muertos, heridos, fraude, corrupción, extorsión, inundación, incendio, brote o desplazamiento.','También sube a 4 si reporta entre 1 y 4 víctimas.'],
    [3,'Moderada','Palabras como reforma, inflación, protesta, denuncia, investigación, hurto, captura, impuesto, desempleo, deuda o tarifa.','Temas de tensión, conflicto o dinero.'],
    [2,'Leve','Palabras como anuncia, lanza, convocatoria, proyecto, programa, acuerdo, aprueba, inaugura o inversión.','Anuncios y gestiones. Los temas de Seguridad nunca bajan de este nivel.'],
    [1,'Informativa','No aparece ninguna de las palabras anteriores.','Noticias de rutina.']];
  return'<p class="nota" style="font-size:13px;margin-bottom:12px">Cada titular se lee de forma automática y se busca en estas listas de palabras. Gana el nivel más alto que encuentre. Por eso, en cada titular verás resaltada la palabra que lo calificó.</p><table class="crit">'+fil.map(function(f){return'<tr><td><span class="cr" style="--cc:'+CRC[f[0]]+'">'+f[0]+'</span></td><td><b>'+f[1]+'</b><div>'+f[2]+'</div><small>'+f[3]+'</small></td></tr>'}).join('')+'</table>'+
   '<p class="nota" style="margin-top:12px">Es una regla fija y transparente, igual para todas las noticias. No reemplaza el criterio de un editor: una noticia puede mencionar «ataque» en un contexto menor.</p>';
}
