/* ---------- v0.62: medios con canal directo en Método y fondo decorativo ----------
   1. Método muestra los medios que el radar lee directo, agrupados por dueño. La lista sale del catálogo
      (catalogos.py: MEDIOS_RSS, MAPAS_NOTICIAS y GRUPO_MEDIO), así que nunca queda desactualizada.
   2. Fondo con anillos de radar y líneas onduladas, muy tenue, solo en los espacios vacíos. Es una imagen
      fija detrás de todo: no tapa contenido, no recibe clics y no se imprime. Las figuras se dibujan aquí
      mismo como SVG, sin archivos externos, y funcionan en cualquier navegador moderno. */
var CANALES32 = __CANALES__;
function radar32(c, op, fop) {
  var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" fill="none" stroke="' + c + '" stroke-opacity="' + op + '">' +
    '<defs><radialGradient id="g" cx="300" cy="300" r="280" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + c +
    '" stop-opacity="0"/><stop offset="1" stop-color="' + c + '" stop-opacity="' + fop + '"/></radialGradient></defs>';
  [70, 140, 210, 280].forEach(function (r) { s += '<circle cx="300" cy="300" r="' + r + '" stroke-width="1.3"/>'; });
  s += '<path d="M300 20V580M20 300H580" stroke-width=".9" stroke-dasharray="3 7"/>';
  for (var a = 0; a < 360; a += 30) {
    var ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180);
    s += '<path d="M' + Math.round(300 + 270 * ca) + ' ' + Math.round(300 + 270 * sa) + 'L' + Math.round(300 + 290 * ca) + ' ' + Math.round(300 + 290 * sa) + '" stroke-width="1.3"/>';
  }
  var a0 = -62 * Math.PI / 180, a1 = -20 * Math.PI / 180,
    x0 = Math.round(300 + 280 * Math.cos(a0)), y0 = Math.round(300 + 280 * Math.sin(a0)),
    x1 = Math.round(300 + 280 * Math.cos(a1)), y1 = Math.round(300 + 280 * Math.sin(a1));
  s += '<path d="M300 300L' + x0 + ' ' + y0 + 'A280 280 0 0 1 ' + x1 + ' ' + y1 + 'Z" fill="url(#g)" stroke="none"/>' +
    '<path d="M300 300L' + x1 + ' ' + y1 + '" stroke-width="1.6"/>' +
    '<circle cx="404" cy="170" r="4" fill="' + c + '" fill-opacity="' + Math.min(1, op * 3.5) + '" stroke="none"/></svg>';
  return s;
}
function ondas32(c, op) {
  var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 360" fill="none" stroke="' + c + '" stroke-opacity="' + op + '" stroke-width="1.1">';
  for (var k = 0; k < 10; k++) {
    var P = [];
    for (var x = -40; x <= 560; x += 40) P.push([x, 40 + k * 30 + 9 * Math.sin(x / 46 + k * .55) + 5 * Math.sin(x / 23 + k)]);
    var d = 'M' + P[1][0] + ' ' + Math.round(P[1][1]);
    for (var i = 1; i < P.length - 2; i++) {
      var p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
      d += 'C' + Math.round(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + Math.round(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        Math.round(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + Math.round(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + p2[0] + ' ' + Math.round(p2[1]);
    }
    s += '<path d="' + d + '"/>';
  }
  return s + '</svg>';
}
function uri32(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
(function () {
  try {
    var t = document.createElement('style');
    t.textContent =
      "body::before{content:'';position:fixed;top:0;right:0;bottom:0;left:0;z-index:-1;pointer-events:none;" +
      "background-image:" + uri32(radar32('#22D3EE', .13, .10)) + "," + uri32(ondas32('#8B5CF6', .12)) + ";" +
      "background-repeat:no-repeat;background-position:left -190px bottom -230px,right -110px top 90px;background-size:620px auto,540px auto}" +
      "body.light::before{background-image:" + uri32(radar32('#0B4A6F', .08, .05)) + "," + uri32(ondas32('#0E7490', .075)) + "}" +
      "@media (max-width:760px){body::before{background-position:left -150px bottom -170px,right -160px top 60px;background-size:380px auto,360px auto}}" +
      "@media print{body::before{display:none}}" +
      ".cn32 .gr32{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin-top:10px}" +
      ".cn32 .gr32>div{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px}" +
      ".cn32 .gr32 b{display:block;font-size:12.5px;color:var(--ink)}" +
      ".cn32 .gr32 span{display:block;font-size:12.5px;color:var(--mute);line-height:1.5;margin-top:3px}" +
      ".cn32 .pi32{margin:10px 0 0;font-size:12.5px;color:var(--dim)}";
    document.head.appendChild(t);
  } catch (e) { /* sin estilos extra */ }
})();
pintarMetodo13 = (function (prev) {
  return function () {
    prev.apply(this, arguments);
    try {
      var m = document.getElementById('m13'); if (!m || !CANALES32.grupos.length) return;
      var antes = null, hs = m.querySelectorAll('section h3');
      for (var i = 0; i < hs.length; i++) if (hs[i].textContent === 'Palabras que vas a ver') antes = hs[i].parentNode;
      var s = document.createElement('section');
      s.className = 'cd29 cn32';
      s.innerHTML = '<h3>Medios que el radar lee directo</h3><p class="sb29">Además de Google Noticias, el radar lee los canales públicos de ' +
        CANALES32.medios + ' medios de ' + CANALES32.grupos.length + ' grupos dueños distintos' +
        ((CANALES32.sinDueno || []).length ? ', más ' + CANALES32.sinDueno.length + ' cuyo dueño aún no está anotado' : '') +
        '. Se muestran por dueño para que se vea que ningún grupo domina.</p>' +
        '<div class="gr32">' + CANALES32.grupos.concat((CANALES32.sinDueno || []).length ? [['Dueño sin anotar', CANALES32.sinDueno]] : []).map(function (g) {
          return '<div><b>' + esc(g[0]) + '</b><span>' + esc(g[1].join(', ')) + '</span></div>';
        }).join('') + '</div>' +
        '<p class="pi32">Antes de leer cada canal se revisa el archivo robots.txt del medio; si no lo permite, no se lee. Por Google Noticias llegan más medios, siempre de la lista verificada de ' + CANALES32.lista + ' nombres.</p>';
      if (antes) m.insertBefore(s, antes); else m.appendChild(s);
    } catch (e) { /* Método sigue sin la lista */ }
  };
})(pintarMetodo13);
