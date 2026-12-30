/* ================= v1.4 · Una palabra dura no siempre es un hecho grave =================
   «Ya no hay corrupción» o «cómo prevenir incendios» no son noticias graves. El recolector ya lo sabe; aquí se corrige
   lo que se guardó antes, con el mismo patrón de catalogos.py. */
var RX45 = new RegExp(CATALOGO.noGrave, 'g');
toObj = (function (prev) {
  return function (a) {
    var r = prev(a);
    // El papa no es un cultivo: lo guardado antes con esa confusión pasa a Mundo.
    if (r.cat === 'Agro y campo' && /\b(?:el|del|al) papa\b|\bpapa leon\b/.test(normT(r.t)) && !/agric|cosech|campesin|cultiv/.test(normT(r.t))) { r.cat = 'Mundo con impacto en Colombia'; r.g = GRUPO_DE[r.cat]; r.sub = 'Otros temas'; }
    if (r.crit < 4) return r;
    var t = normT(r.t), l = t.replace(RX45, ' '); if (l === t) return r;
    var q = porQue({ t: l, cat: r.cat }).nivel, quit = hallar(t, 'n5').concat(hallar(t, 'n4')).length - hallar(l, 'n5').concat(hallar(l, 'n4')).length;
    r.crit = Math.min(r.crit, Math.max(q, GRUPO_DE[r.cat] === 'Seguridad y paz' ? 2 : 1)); if (r.sent < 0) r.sent = Math.min(0, r.sent + quit);
    return r;
  };
})(toObj);
