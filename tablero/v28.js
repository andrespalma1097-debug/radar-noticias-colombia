/* ================= v0.57 · Filtros en el celular: campos a todo el ancho y conteo de ofertas en SECOP ================= */
/* En pantallas angostas cada filtro va con su etiqueta arriba y el campo ocupa todo el ancho del panel,
   así ninguno se sale del borde y todos quedan parejos, en noticias y en SECOP. */
(function () {
  var css = '@media (max-width:760px){' +
    '#barra .grp{flex-direction:column!important;align-items:stretch!important;gap:5px;min-width:0;width:100%;margin:0 0 4px}' +
    '#barra .grp>label{margin:0;white-space:normal}' +
    '#barra .grp .sel,#barra .grp .bus{width:100%!important;max-width:none!important;min-width:0!important;flex:none!important;box-sizing:border-box;margin:0}}';
  try { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch (e) { /* sin estilos */ }
})();
/* En las vistas SECOP el botón de la hoja de filtros cuenta ofertas, no noticias. */
DESPUES.push(function () {
  var f = document.getElementById('fver');
  if (f && esSecop27() && SC15.estado === 'listo') f.textContent = 'Ver ' + pl20(filtrar15().length, 'oferta', 'ofertas');
});
