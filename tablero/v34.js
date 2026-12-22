/* ---------- v0.66: ondas del fondo más visibles y sin cortes ----------
   Antes las ondas medían 540 px, empezaban 110 px fuera del borde derecho (por eso se veían cortadas)
   y tenían 12 % de opacidad (casi no se notaban). Ahora son una franja que cruza todo el ancho arriba,
   se desvanece en los dos extremos para que nunca termine en seco, y se ven unas 4 veces más.
   Dos capas: violeta, más marcada, y cian, más fina, desfasada para dar profundidad.
   El radar de abajo a la izquierda se queda igual, apenas un poco más visible.
   Los paneles tienen fondo propio, así que las ondas solo se ven en los espacios entre ellos. */

function ondas34(c, op, fase, grosor) {
  var W = 1440, e = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' 320" preserveAspectRatio="none" fill="none">' +
    '<defs><linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + W + '" y2="0">' +
    '<stop offset="0" stop-color="' + c + '" stop-opacity="0"/>' +
    '<stop offset=".16" stop-color="' + c + '" stop-opacity="1"/>' +
    '<stop offset=".84" stop-color="' + c + '" stop-opacity="1"/>' +
    '<stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient></defs>';
  for (var r = 0; r < 9; r++) {
    var pts = [];
    for (var x = -80; x <= W + 80; x += 60) pts.push([x, 34 + 30 * r + 14 * Math.sin(x / 110 + .55 * r + fase) + 6 * Math.sin(x / 41 + r)]);
    var d = 'M' + pts[1][0] + ' ' + Math.round(pts[1][1]);
    for (var i = 1; i < pts.length - 2; i++) {
      var a = pts[i - 1], b = pts[i], p = pts[i + 1], q = pts[i + 2];
      d += 'C' + Math.round(b[0] + (p[0] - a[0]) / 6) + ' ' + Math.round(b[1] + (p[1] - a[1]) / 6) + ' ' +
        Math.round(p[0] - (q[0] - b[0]) / 6) + ' ' + Math.round(p[1] - (q[1] - b[1]) / 6) + ' ' + p[0] + ' ' + Math.round(p[1]);
    }
    // Las de abajo se apagan poco a poco: la franja no termina en una línea dura.
    e += '<path d="' + d + '" stroke="url(#f)" stroke-opacity="' + (op * (1 - r / 11)).toFixed(3) + '" stroke-width="' + grosor + '" vector-effect="non-scaling-stroke"/>';
  }
  return e + '</svg>';
}

(function () {
  try {
    var st = document.createElement('style');
    st.textContent =
      'body::before{background-image:' + uri32(radar32('#22D3EE', .16, .12)) + ',' + uri32(ondas34('#A78BFA', .55, 0, 1.8)) + ',' + uri32(ondas34('#22D3EE', .34, 1.7, 1.2)) + ';' +
      'background-repeat:no-repeat;background-position:left -190px bottom -230px,center 56px,center 96px;background-size:620px auto,100% 300px,100% 260px}' +
      'body.light::before{background-image:' + uri32(radar32('#0B4A6F', .10, .06)) + ',' + uri32(ondas34('#0E7490', .34, 0, 1.8)) + ',' + uri32(ondas34('#6D28D9', .18, 1.7, 1.2)) + '}' +
      '@media (max-width:760px){body::before{background-position:left -150px bottom -170px,center 48px,center 80px;background-size:380px auto,100% 200px,100% 170px}}';
    document.head.appendChild(st);
  } catch (e) { /* sin estilos: queda el fondo anterior */ }
})();
