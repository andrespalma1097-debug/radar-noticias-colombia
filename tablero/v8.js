/* ====================== v8 · fotos en todo el tablero ======================
   Toda lista de titulares lleva la foto de la nota. Si la nota no trae foto pero otro medio contó
   la misma historia con foto, se usa esa. Si nadie trae foto, una miniatura con el ícono del tema.
   Las tarjetas de grupo muestran la foto de su historia principal.
*/
S.imgKey='';S.imgMap={};
function claveR(r){return r.ts+'|'+r.t}
function mapaImg(){
  var k=S.rows.length+'|'+(S.rows.length?S.rows[0].ts:0);if(S.imgKey===k)return S.imgMap;
  var a=now()-72*H,rs=S.rows.filter(function(r){return r.ts>a}),m={};
  historias(rs).forEach(function(h){var f=fotoDe(h);if(f)h.rs.forEach(function(r){m[claveR(r)]=r.img||f.img})});
  S.imgMap=m;S.imgKey=k;return m;
}
function imgDe(r){if(!r)return'';if(r.img)return r.img;var m=RX_YT.exec(r.url||'');if(m)return'https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg';return mapaImg()[claveR(r)]||''}
function miniHTML(r,cls){
  var g=GRUPO_DE[r.cat]||'Otros temas',c=COL[r.cat]||COLG[g],img=imgDe(r);
  return'<span class="'+(cls||'v8th')+'" style="--c:'+c+'"><span class="v8ar">'+icoG(g,'v8ic')+'</span>'+(img?'<img src="'+esc(img)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-quitar="1">':'')+'</span>';
}

/* Titulares con foto en todas las listas. */
var _titH8=titularesHTML;
titularesHTML=function(lista,verLink){
  if(!lista||!lista.length)return _titH8(lista||[],verLink);
  return lista.map(function(r){return _titH8([r],verLink).replace('<div class="tit">','<div class="tit v8t">'+miniHTML(r))}).join('');
};
/* Titulares guardados del histórico: con ícono del tema. */
var _tg8=tituloGuardadoHTML;
tituloGuardadoHTML=function(x){return _tg8(x).replace('<div class="tit">','<div class="tit v8t">'+miniHTML({cat:x.cat,t:x.t,ts:0,url:x.url}))};

/* Tarjetas de grupo y tema: la foto de su historia principal arriba. */
topVivo=function(rs){var h=masReplicada(rs)||historias(rs)[0];if(!h)return null;var f=fotoDe(h),r=(f&&f.r)||h.r;return{t:r.t,url:r.url,medios:h.medios,img:(f&&f.img)||imgDe(r),cat:r.cat}};
var _tarj8=tarjeta;
tarjeta=function(o){var h=_tarj8(o);if(!o.top||!o.top.img)return h;
  return h.replace(/^(<button[^>]*>)/,'$1<span class="v8gimg"><img src="'+esc(o.top.img)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-quitar="padre"></span>')};

/* Tarjetas y listas que se arman sin titularesHTML: se completan con su foto después de pintar. */
DESPUES.push(function(){
  var porUrl={};S.rows.forEach(function(r){if(r.url)porUrl[r.url]=r});
  $$('#vista .v5nc:not(.v8ok)').forEach(function(c){c.classList.add('v8ok');var a=c.querySelector('a[href]');var r=a&&porUrl[a.getAttribute('href')];if(!r)return;
    var img=imgDe(r);if(img)c.insertAdjacentHTML('afterbegin','<span class="v8nc"><img src="'+esc(img)+'" alt="" loading="lazy" referrerpolicy="no-referrer" data-quitar="padre"></span>')});
  $$('#vista .v6li a:not(.v8x), #vista .v4ac:not(.v8x)').forEach(function(a){a.classList.add('v8x');var l=a.tagName==='A'?a:a.querySelector('a[href]');var r=l&&porUrl[l.getAttribute('href')];if(!r)return;a.classList.add('v8ok');a.insertAdjacentHTML('afterbegin',miniHTML(r,'v8th v8sm'))});
});
