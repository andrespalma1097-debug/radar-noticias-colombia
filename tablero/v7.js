/* ====================== v7 · Noticias con fotos, como un portal ======================
   Cada historia es una tarjeta con la foto que publicó el medio. Se recorre bajando, como en un
   portal de noticias, y al tocarla se abre la nota. Las notas que cuentan lo mismo van juntas:
   una tarjeta por historia, con cuántos medios la contaron. La tabla sigue disponible.
*/
S.notVista='fotos';try{var _nv=localStorage.getItem('rc_notv');if(_nv==='tabla'||_nv==='fotos')S.notVista=_nv}catch(e){}
S.fotoN=24;

/* La foto de una historia: la primera nota del grupo que tenga foto o video. */
function fotoDe(h){
  // La foto de la nota que da el titular; si no tiene, la de la nota con el titular más parecido.
  var tk=fichas(h.r.t),igual=function(r){return r===h.r?99:fichas(r.t).filter(function(w){return tk.indexOf(w)>=0}).length};
  var con=h.rs.filter(function(r){return r.img}).map(function(r){return{r:r,p:igual(r)}}).sort(function(a,b){return b.p-a.p||b.r.ts-a.r.ts})[0];con=con&&con.r;
  if(con)return{img:con.img,r:con,video:/youtube|ytimg/.test(con.img+con.url)};
  var mi=miniatura(h);return mi?{img:mi.img,r:mi.r,video:true}:null;
}
/* La portada del resumen también usa las fotos de los medios. */
miniatura=(function(prev){return function(h){var con=h.rs.filter(function(r){return r.img&&!/ytimg/.test(r.img)})[0];if(con)return{img:con.img,r:con,foto:true};return prev(h)}})(miniatura);

function tarjetaFoto(h,cls){
  var f=fotoDe(h),r=(f&&f.r)||h.r,g=GRUPO_DE[r.cat]||'Otros temas',c=COL[r.cat]||COLG[g];
  var vis=f?'<div class="v7im">'+arteTema(r)+'<img src="'+esc(f.img)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-quitar="1">'+(f.video?'<span class="v6play">▶ Video</span>':'')+'</div>':'<div class="v7im">'+arteTema(r)+'</div>';
  var tag=r.crit>=5?'<span class="v6tag ne">Muy grave</span>':r.crit>=4?'<span class="v6tag gr">Grave</span>':r.sent>0&&r.crit<=3?'<span class="v6tag po">Favorable</span>':'';
  var lugar=r.ciu&&r.ciu!=='Sin ciudad'?r.ciu:(DEPTO[r.iso]||'');
  return'<a class="v7c '+(cls||'')+'" href="'+esc(r.url||'#')+'" target="_blank" rel="noopener noreferrer" style="--c:'+c+'">'+vis+
    '<div class="v7tx"><div class="v6mt"><span class="dot" style="--c:'+c+'"></span>'+esc(corto(r.cat))+tag+'</div>'+
    '<div class="v7tt">'+esc(r.t)+'</div>'+
    '<div class="v7ft"><span>'+esc(r.src)+(h.medios>1?' y '+fN(h.medios-1)+(h.medios===2?' medio más':' medios más'):'')+'</span><span>'+(lugar?esc(lugar)+' · ':'')+haceTxt(h.t0)+'</span></div></div></a>';
}

function fotosHTML(cur){
  var hs=historias(cur);
  // Más reciente arriba; entre las del mismo rato, primero lo más contado y lo más grave.
  hs.forEach(function(h){h.tu=Math.max.apply(null,h.rs.map(function(r){return r.ts}))});
  hs.sort(function(a,b){var ha=Math.floor(a.tu/(3*H)),hb=Math.floor(b.tu/(3*H));return hb-ha||(b.medios*2+b.crit)-(a.medios*2+a.crit)||b.tu-a.tu});
  var n=Math.min(hs.length,S.fotoN),conFoto=hs.filter(function(h){return fotoDe(h)}).length;
  if(!hs.length)return'<div class="p v3vacio"><b>No hay noticias con estos filtros.</b></div>';
  var tarjetas=hs.slice(0,n).map(function(h,i){return tarjetaFoto(h,i%9===0?'ancha':'')}).join('');
  return'<div class="v7head"><span>'+fN(hs.length)+' historias · '+fN(cur.length)+' notas · '+fN(conFoto)+' con foto</span></div>'+
    '<div class="v7grid">'+tarjetas+'</div>'+(hs.length>n?'<div class="v7mas" id="v7mas">Cargando más…</div>':'<div class="v5fin">Fin de las noticias de este periodo</div>');
}

var _vNot7=VISTAS.noticias;
VISTAS.noticias=function(X){
  var sel='<div class="v7sel" role="group" aria-label="Cómo ver las noticias"><button type="button" data-v7v="fotos" class="'+(S.notVista==='fotos'?'on':'')+'">Fotos</button><button type="button" data-v7v="tabla" class="'+(S.notVista==='tabla'?'on':'')+'">Tabla</button></div>';
  var html=_vNot7.apply(this,arguments);
  var i=html.indexOf('<div class="p"><h3>Noticias en vivo');
  if(i<0)return html;
  if(S.notVista==='tabla')return html.slice(0,i)+sel+html.slice(i);
  // En fotos, el listado completo reemplaza a la tabla; el entretenimiento sigue aparte.
  var j=html.indexOf('<details class="p v4ent">',i);
  return html.slice(0,i)+sel+fotosHTML(X.cur)+(j>=0?html.slice(j):'');
};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-v7v]');if(!b)return;e.preventDefault();e.stopPropagation();
  S.notVista=b.dataset.v7v;try{localStorage.setItem('rc_notv',S.notVista)}catch(x){}S.fotoN=24;pintar()},true);
/* Al bajar, carga más tarjetas sin saltos. */
window.addEventListener('scroll',function(){
  if(S.vista!=='noticias'||S.notVista!=='fotos'||S.fotoCarga)return;var m=document.getElementById('v7mas');if(!m)return;
  if(m.getBoundingClientRect().top<innerHeight+600){S.fotoCarga=1;S.fotoN+=24;var y=scrollY;pintar();scrollTo(0,y);setTimeout(function(){S.fotoCarga=0},150)}
},{passive:true});

