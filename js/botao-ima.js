// Botão ímã: "Montar meu pedido" (topo) e o botão principal do montador ("Quero o site", "Continuar"…).
// Mouse: o botão é atraído quando o cursor chega perto. Toque: acompanha o dedo enquanto está pressionado.
// Ao soltar ou se afastar, volta com mola. Usa a propriedade translate, que não briga com o transform do :active.
(function () {
    var ALVOS = '.hero-cta-pri, .wz-ok', ALCANCE = 70, FORCA = .38, MAX_X = 14, MAX_Y = 9;
    if (!window.CSS || !CSS.supports('translate', '1px 1px')) return;
    var itens = [].map.call(document.querySelectorAll(ALVOS), function (el) { return {el: el, x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0}; });
    if (!itens.length) return;
    var quadro = 0, antes = 0, ponto = null, dedo = null;
    function limita(v, m) { return Math.max(-m, Math.min(m, v)); }

    // para onde cada botão é puxado, medido a partir da posição de descanso
    function mira() {
        itens.forEach(function (b) {
            b.ax = b.ay = 0;
            if (!ponto || (dedo && dedo !== b) || b.el.closest('[inert]')) return;
            var r = b.el.getBoundingClientRect();
            if (!r.width) return;
            var l = r.left - b.x, t = r.top - b.y, perto = dedo ? 1 : 0;
            if (!dedo) {
                var fx = Math.max(l - ponto.x, 0, ponto.x - l - r.width), fy = Math.max(t - ponto.y, 0, ponto.y - t - r.height);
                perto = Math.max(0, 1 - Math.hypot(fx, fy) / ALCANCE);   // mais forte quanto mais perto
            }
            b.ax = limita((ponto.x - l - r.width / 2) * FORCA, MAX_X) * perto;
            b.ay = limita((ponto.y - t - r.height / 2) * FORCA, MAX_Y) * perto;
        });
    }
    function anda(agora) {
        var dt = Math.min(.032, (agora - antes) / 1000 || .016), vivo = false;
        antes = agora; mira();
        itens.forEach(function (b) {
            b.vx += ((b.ax - b.x) * 210 - b.vx * 17) * dt; b.vy += ((b.ay - b.y) * 210 - b.vy * 17) * dt;
            b.x += b.vx * dt; b.y += b.vy * dt;
            if (Math.abs(b.ax - b.x) + Math.abs(b.ay - b.y) + Math.abs(b.vx) + Math.abs(b.vy) < .15) { b.x = b.ax; b.y = b.ay; b.vx = b.vy = 0; } else vivo = true;
            b.el.style.translate = b.x || b.y ? b.x.toFixed(2) + 'px ' + b.y.toFixed(2) + 'px' : '';
        });
        quadro = vivo ? requestAnimationFrame(anda) : 0;
    }
    function acorda() { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(anda); } }
    function solta() { ponto = null; dedo = null; acorda(); }

    document.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' && !dedo) return;
        ponto = {x: e.clientX, y: e.clientY}; acorda();
    }, {passive: true});
    document.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse') return;
        var el = e.target.closest && e.target.closest(ALVOS);
        dedo = el ? itens.filter(function (b) { return b.el === el; })[0] || null : null;
        if (dedo) { ponto = {x: e.clientX, y: e.clientY}; acorda(); }
    }, {passive: true});
    ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function (e) { if (e.pointerType !== 'mouse') solta(); }, {passive: true}); });
    document.documentElement.addEventListener('mouseleave', solta);
    window.addEventListener('blur', solta);
})();
