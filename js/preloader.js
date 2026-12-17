        // Órbita da logo no preloader. Roda logo aqui (antes do resto da página)
        // para a animação começar imediatamente. window.__plArrive(cb) faz a logo
        // espiralar até o centro e chama cb no fim (usado pelo hidePreloader).
        (function () {
            var pre = document.getElementById('preloader');
            if (!pre) return;
            var sys = pre.querySelector('.pl-system');
            var planet = pre.querySelector('.pl-planet');
            var trails = pre.querySelectorAll('.pl-trail');
            var reduce = false;   // anima sempre (no Windows com animações desligadas ficava parado no desktop)
            var TILT = -14 * Math.PI / 180;      // mesma inclinação do .pl-orbit
            var PERIOD = 1400;                    // ms por volta
            var hist = [];
            var t0 = performance.now();
            var arrive = null;                    // {start, from, cb}

            function pos(angle, k) {
                var W = sys.clientWidth, H = sys.clientHeight;
                var rx = W * 0.42 * k, ry = H * 0.15 * k;   // metade de 84% x 30%
                var x = rx * Math.cos(angle), y = ry * Math.sin(angle);
                return {
                    x: x * Math.cos(TILT) - y * Math.sin(TILT),
                    y: x * Math.sin(TILT) + y * Math.cos(TILT),
                    depth: Math.sin(angle)        // >0 = na frente, <0 = atrás
                };
            }

            function frame(now) {
                if (!pre.isConnected) return;
                var angle = ((now - t0) / PERIOD) * Math.PI * 2;
                var k = 1, settle = 0;
                if (arrive) {
                    var p = Math.min(1, (now - arrive.start) / 450);
                    settle = 1 - Math.pow(1 - p, 3);      // easeOutCubic
                    k = 1 - settle;
                    if (p >= 1 && arrive.cb) { var cb = arrive.cb; arrive.cb = null; cb(); }
                }
                var o = pos(angle, k);
                var d = o.depth * (1 - settle);
                var scale = (0.62 + 0.28 * (d + 1) / 2) + settle * 0.38;
                var spin = Math.sin(angle) * 8 * (1 - settle);
                planet.style.transform = 'translate(calc(-50% + ' + o.x + 'px), calc(-50% + ' + o.y + 'px)) scale(' + scale + ') rotate(' + spin + 'deg)';
                planet.style.opacity = (0.55 + 0.45 * (d + 1) / 2 + settle).toFixed(3);
                planet.style.zIndex = d < 0 ? 1 : 3;
                planet.style.filter = 'drop-shadow(0 0 22px rgba(212,175,55,' + (0.35 + 0.3 * (d + 1) / 2) + ')) blur(' + (d < 0 ? (-d * 1.2).toFixed(2) : 0) + 'px)';

                // rastro: posições anteriores, cada vez menores e mais apagadas
                hist.unshift(o);
                if (hist.length > 40) hist.pop();
                for (var i = 0; i < trails.length; i++) {
                    var h = hist[Math.min(hist.length - 1, (i + 1) * 6)];
                    var f = 1 - (i + 1) / (trails.length + 1);
                    trails[i].style.transform = 'translate(' + h.x + 'px,' + h.y + 'px) scale(' + (f * 0.9) + ')';
                    trails[i].style.opacity = (f * 0.7 * (1 - settle)).toFixed(3);
                }
                requestAnimationFrame(frame);
            }

            window.__plArrive = function (cb) {
                if (reduce) { cb(); return; }
                if (arrive) return;
                var done = false;
                var once = function () { if (!done) { done = true; cb(); } };
                arrive = { start: performance.now(), cb: once };
                // se a aba estiver em segundo plano o requestAnimationFrame pausa:
                // garante que o preloader saia mesmo assim
                setTimeout(once, 700);
            };
            if (!reduce) requestAnimationFrame(frame);
        })();
    
