/* ====================== v6 · menos texto, más imagen, y un bloque para cada perfil ======================
   - Alertas: una a la vez, con calma, en lugar de una cinta que corre.
   - Portada: las historias del momento como tarjetas con imagen. Si un canal verificado publicó video
     de la historia, se usa su miniatura; si no, una ilustración con el color y el ícono del tema.
   - Cada grupo tiene su ícono. Las guías largas pasan a un signo ? junto al título.
   - "Para ti": lo que más le sirve a cada uno de los 8 perfiles, arriba del resumen.
*/

/* ---------------------------------------------------- íconos por grupo (trazo simple, 24×24) */
var ICO_G={
  'Estado y poder':'<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z"/>',
  'Seguridad y paz':'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  'Economía':'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  'Bienestar':'<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
  'Ciencia y ambiente':'<path d="M11 20A7 7 0 0 1 4 13c0-6 7-9 16-9-1 9-4 16-9 16z"/><path d="M4 20c4-6 8-9 12-11"/>',
  'Cultura y vida':'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  'Mundo':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  'Otros temas':'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
function icoG(g,cls){return'<svg class="'+(cls||'v6i')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICO_G[g]||ICO_G['Otros temas'])+'</svg>'}

/* ---------------------------------------------------- alertas: una a la vez */
S.alI=0;
ticker=function(cur){
  var al=cur.filter(function(r){return r.crit>=5}).sort(function(a,b){return b.ts-a.ts}),vistos={};
  al=al.filter(function(r){var k=r.t.toLowerCase().slice(0,40);if(vistos[k])return false;vistos[k]=1;return true}).slice(0,10);
  S.alL=al;if(S.alI>=al.length)S.alI=0;pintarAlerta();
};
function pintarAlerta(){var el=$('#tick');if(!el)return;var al=S.alL||[];
  if(!al.length){el.innerHTML='<span class="v6al">Sin alertas de nivel 5 con los filtros actuales.</span>';return}
  var r=al[S.alI],t=r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.t)+'</a>':esc(r.t);
  el.innerHTML='<span class="v6al"><b>'+hhmm(r.ts)+'</b>'+t+(r.ciu&&r.ciu!=='Sin ciudad'?' <em>· '+esc(r.ciu)+'</em>':'')+'</span>'+
    (al.length>1?'<span class="v6nav"><button type="button" data-v6a="-1" aria-label="Alerta anterior">‹</button><span>'+(S.alI+1)+' de '+al.length+'</span><button type="button" data-v6a="1" aria-label="Alerta siguiente">›</button></span>':'');
}
setInterval(function(){if(document.hidden||!S.alL||S.alL.length<2||S.alPausa)return;S.alI=(S.alI+1)%S.alL.length;var el=$('#tick');if(el){el.classList.add('v6fade');setTimeout(function(){pintarAlerta();el.classList.remove('v6fade')},250)}},8000);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-v6a]');if(!b)return;e.preventDefault();var n=(S.alL||[]).length;if(!n)return;S.alI=(S.alI+Number(b.dataset.v6a)+n)%n;S.alPausa=Date.now();pintarAlerta();setTimeout(function(){S.alPausa=0},20000)},true);
document.addEventListener('mouseover',function(e){if(e.target.closest&&e.target.closest('.ticker'))S.alPausa=1},true);
document.addEventListener('mouseout',function(e){if(e.target.closest&&e.target.closest('.ticker')&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.ticker')))S.alPausa=0},true);

/* ---------------------------------------------------- imagen de una historia */
var RX_YT=/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/;
function miniatura(h){for(var i=0;i<h.rs.length;i++){var m=RX_YT.exec(h.rs[i].url||'');if(m)return{img:'https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg',r:h.rs[i]}}return null}
function arteTema(r,grande){var g=GRUPO_DE[r.cat]||'Otros temas',c=COL[r.cat]||COLG[g];
  return'<div class="v6arte" style="--c:'+c+'">'+icoG(g,'v6ia')+'<span>'+esc(corto(r.cat))+'</span></div>'}

/* ---------------------------------------------------- portada: las historias del momento */
function portada(rs){
  var hs=historias(rs).filter(function(h){return h.medios>=2||h.crit>=4});
  // Una por grupo para que la portada no sea solo de un tema; la primera es la más fuerte.
  var puntaje=function(h){return h.medios*2+h.crit*1.5+(h.pos>h.neg?1:0)};
  hs.sort(function(a,b){return puntaje(b)-puntaje(a)});
  var usados={},sel=[];hs.forEach(function(h){var g=GRUPO_DE[h.r.cat];if(sel.length<5&&!usados[g]){usados[g]=1;sel.push(h)}});
  hs.forEach(function(h){if(sel.length<5&&sel.indexOf(h)<0)sel.push(h)});
  // Al menos una buena noticia si la hay.
  if(sel.length&&!sel.some(function(h){return h.pos>h.neg&&h.crit<4})){var b=hs.filter(function(h){return h.pos>h.neg&&h.crit<4&&sel.indexOf(h)<0})[0];if(b)sel[sel.length-1]=b}
  if(!sel.length)return'';
  var tarjeta=function(h,i){var mi=miniatura(h),r=(mi&&mi.r)||h.r,url=r.url||h.r.url,g=GRUPO_DE[h.r.cat];
    var vis=mi?'<div class="v6img">'+arteTema(h.r)+'<img src="'+esc(mi.img)+'" alt="" loading="lazy" referrerpolicy="no-referrer" data-quitar="1"><span class="v6play">'+(mi.foto?'':'▶ Video · ')+esc(r.src)+'</span></div>':arteTema(h.r,i===0);
    var tono=h.crit>=5?'<span class="v6tag ne">Muy grave</span>':h.crit>=4?'<span class="v6tag gr">Grave</span>':h.pos>h.neg&&h.r.sent>0?'<span class="v6tag po">Favorable</span>':'';
    return'<a class="v6st'+(i===0?' big':'')+'" href="'+esc(url||'#')+'" target="_blank" rel="noopener noreferrer" style="--c:'+(COL[h.r.cat]||COLG[g])+'">'+vis+
      '<div class="v6tx"><div class="v6mt"><span class="dot" style="--c:'+(COL[h.r.cat]||COLG[g])+'"></span>'+esc(corto(h.r.cat))+tono+'</div><div class="v6tt">'+esc(h.r.t)+'</div>'+
      '<div class="v6ft">'+(h.medios>1?'<b>'+fN(h.medios)+' medios</b> la cuentan':esc(h.r.src))+' · '+haceTxt(h.t0)+'</div></div></a>'};
  return'<div class="v6por">'+sel.map(tarjeta).join('')+'</div>';
}

/* ---------------------------------------------------- para ti: según el perfil elegido */
function paraTi(rs){
  var pf=PREF&&PREF.perfil;if(!pf)return'';
  var bloque=function(tit,cuerpo,ir){return'<div class="p v6ti"><h3>Para ti · '+esc(pf)+'<span class="sub">'+tit+'</span></h3>'+cuerpo+(ir?'<a href="#" class="v3mas" data-v4ir="'+ir[0]+'">'+ir[1]+' →</a>':'')+'</div>'};
  var tener=function(){var g=accionesDe(rs).slice(0,4);if(!g.length)return'<p class="nota">Nada en las noticias de hoy pide una acción de tu parte.</p>';
    return'<div class="v6acc">'+g.map(function(x){var ej=x.hits.slice().sort(function(p,q){return q.crit-p.crit})[0];return'<div class="v6ac"><b>'+esc(x.a[0])+' <small>'+fN(x.hits.length)+'</small></b><span>'+esc(x.a[2])+'</span><em>«'+esc(tronca(ej.t,90))+'»</em></div>'}).join('')+'</div>'};
  var deps=function(){var o={};rs.filter(function(r){return r.crit>=4&&DEPTO[r.iso]}).forEach(function(r){o[r.iso]=(o[r.iso]||0)+1});var t=top(o,6);
    return t.length?barras(t.map(function(x){return{l:DEPTO[x[0]],v:x[1],c:'#EF4444',attr:'data-v3d="'+x[0]+'"'}}),{fmt:function(x){return fN(x.v)+' graves'}}):'<p class="nota">Sin hechos graves en departamentos hoy.</p>'};
  var munis=function(){var o={};rs.filter(function(r){return r.crit>=4&&r.ciu&&r.ciu!=='Sin ciudad'&&!/Bogotá|Medellín|Cali|Barranquilla|Cartagena|Bucaramanga/.test(r.ciu)}).forEach(function(r){o[r.ciu+'|'+r.iso]=(o[r.ciu+'|'+r.iso]||0)+1});var t=top(o,6);
    return t.length?barras(t.map(function(x){var a=x[0].split('|');return{l:a[0]+' · '+(DEPTO[a[1]]||''),v:x[1],c:'#F97316',attr:'data-v5m="'+esc(a[0])+'" data-v5d="'+a[1]+'"'}}),{fmt:function(x){return fN(x.v)+' graves'}}):'<p class="nota">Sin hechos graves en municipios pequeños hoy.</p>'};
  var lista=function(f){var l=titulares(rs.filter(f),4);return l.length?'<div class="v6li">'+l.map(function(r){return'<a href="'+esc(r.url||'#')+'" target="_blank" rel="noopener noreferrer"><span class="dot" style="--c:'+COL[r.cat]+'"></span>'+esc(r.t)+'<em>'+esc(r.src)+'</em></a>'}).join('')+'</div>':'<p class="nota">Sin noticias de este tipo hoy.</p>'};
  switch(pf){
    case'Empresa y operaciones':return bloque('qué puede afectar tu operación hoy',tener(),['territorio','Ver en el mapa']);
    case'Riesgo y seguridad':return bloque('dónde se concentran los hechos graves',deps(),['territorio','Abrir el mapa']);
    case'Medios y periodismo':var h=historias(rs).slice(0,5);return bloque('la agenda: lo que más medios cuentan','<div class="v6li">'+h.map(function(x){return'<a href="'+esc(x.r.url||'#')+'" target="_blank" rel="noopener noreferrer"><span class="dot" style="--c:'+COL[x.r.cat]+'"></span>'+esc(x.r.t)+'<em>'+fN(x.medios)+' medios</em></a>'}).join('')+'</div>',['noticias','Ver todas las lecturas']);
    case'Gobierno y territorio':return bloque('tu territorio frente al país',PREF.dep&&DEPTO[PREF.dep]?(function(){var a=rs.filter(function(r){return r.iso===PREF.dep}),g=a.filter(function(r){return r.crit>=4}).length,gp=rs.filter(function(r){return r.crit>=4}).length;return'<p class="v6big"><b>'+fN(a.length)+'</b> noticias de '+esc(DEPTO[PREF.dep])+' hoy, <b>'+fN(g)+'</b> graves ('+fN(a.length?g/a.length*100:0)+' % frente a '+fN(rs.length?gp/rs.length*100:0)+' % del país).</p>'+lista(function(r){return r.iso===PREF.dep})})():'<p class="nota">Elige tu departamento en «Tu radar» para ver esta comparación.</p>',['territorio','Ver tu departamento']);
    case'Ciudadano informado':return bloque('lo que conviene tener en cuenta hoy',tener(),null);
    case'Academia e investigación':return bloque('series y método','<p class="v6big">El histórico guarda <b>'+fN(diasHist())+'</b> días por tema, grupo y departamento, con favorables, desfavorables y graves por día. Cada cifra trae su método.</p>',['tendencias','Abrir tendencias']);
    case'Comercio exterior':return bloque('lo de afuera que nos toca',lista(function(r){return r.cat==='Mundo con impacto en Colombia'||/arancel|exporta|importa|dolar|tasa de cambio|petroleo|cafe|comercio exterior/.test(normT(r.t))}),['tendencias','Ver tendencias']);
    case'Organización social':return bloque('hechos graves en municipios pequeños',munis(),['territorio','Abrir el mapa']);
  }
  return'';
}

/* ---------------------------------------------------- el resumen con portada y menos texto */
var _vHoy6=VISTAS.hoy;
VISTAS.hoy=function(X){
  var html=_vHoy6.apply(this,arguments);
  // Sin la caja larga de "Qué ves aquí": pasa a un signo ? junto al periodo.
  html=html.replace(/<div class="v4guia">[\s\S]*?<\/div>/,'');
  html=html.replace('<span class="v4src">','<span class="v4src">'+ayuda('El estado del país en tus temas para el periodo elegido: cuántas noticias hubo, cuántas fueron graves y qué historia contaron más medios. Toca un grupo para abrir sus temas.')+' ');
  if(S.per==='hoy'||S.per==='ayer'){
    var b=S.per==='ayer'?inicioHoy():now(),rs=rowsEntre(b-24*H,b);
    var por=portada(rs),ti=S.per==='hoy'?paraTi(rs):'';
    var i=html.indexOf('<div class="v3ks">');
    if(i>=0)html=html.slice(0,i)+(por?'<div class="v6sec"><h2>Lo que hay que saber '+(S.per==='hoy'?'hoy':'de ayer')+'</h2>'+por+'</div>':'')+ti+html.slice(i);
  }
  return html;
};
/* Guías largas de las otras vistas: también a un signo ?. */
['tendencias','territorio','noticias'].forEach(function(k){var f=VISTAS[k];VISTAS[k]=function(){var h=f.apply(this,arguments);var m=/<div class="v4guia"><b>Qué ves aquí\.<\/b> ([\s\S]*?)<\/div>/.exec(h);if(!m)return h;
  h=h.replace(m[0],'');return h.replace('<div class="v3frase"><div class="t">','<div class="v3frase"><div class="t">').replace(/(<div class="v3frase"><div class="t">[\s\S]*?)(<\/div>)/,function(_,a,b){return a+' '+ayuda(m[1].replace(/<[^>]+>/g,''))+b})}});

/* Íconos en las tarjetas de grupo. */
var _tarj6=tarjeta;
tarjeta=function(o){var h=_tarj6(o);var g=/data-v4g="([^"]+)"/.exec(o.attr);if(!g)return h;
  return h.replace('<div class="h"><i></i>','<div class="h"><span class="v6gi">'+icoG(g[1])+'</span>').replace(/<div class="ds">[\s\S]*?<\/div>/,'')};
