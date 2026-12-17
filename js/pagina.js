        // zoom liberado (acessibilidade): a pessoa pode ampliar o texto com pinça ou Ctrl +

        // Inicializa ícones Lucide para o Cartão 3D Importado
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        // --- 0. PRELOADER: mostra a animação da logo e some após o carregamento ---
        (function () {
            const preloader = document.getElementById('preloader');
            // garantia: a logo do topo nunca fica escondida, mesmo se o carregamento falhar
            setTimeout(function () { var a = document.querySelector('.hero-logo'); if (a) a.classList.remove('hero-logo-espera'); }, 12000);
            // garantia: os produtos da seção 1 sempre aparecem, mesmo se o carregamento falhar
            setTimeout(function () { var lt = document.getElementById('linktree-buttons'); if (lt) lt.classList.add('buttons-ready'); }, 6000);
            if (!preloader) { var hl = document.querySelector('.hero-logo'); if (hl) hl.classList.remove('hero-logo-espera'); var lt0 = document.getElementById('linktree-buttons'); if (lt0) lt0.classList.add('buttons-ready'); return; }

            let hiding = false;
            function hidePreloader() {
                if (hiding) return;
                hiding = true;
                if (window.__plArrive) window.__plArrive(finishPreloader);
                else finishPreloader();
            }
            // A logo do carregamento voa e encaixa exatamente na logo do topo da seção 1.
            // As duas imagens são a mesma arte; só muda a margem transparente em volta,
            // então alinhamos pela área desenhada de cada uma (medida nos arquivos).
            function liberarLogo() { var a = document.querySelector('.hero-logo'); if (a) a.classList.remove('hero-logo-espera'); }
            function voarLogo() {
                var planet = preloader.querySelector('.pl-planet'), alvo = document.querySelector('.hero-logo');
                if (!planet || !alvo || !planet.animate) return liberarLogo();
                var rp = planet.getBoundingClientRect(), ra = alvo.getBoundingClientRect();
                if (!rp.width || !ra.width || ra.bottom < 0 || ra.top > innerHeight) return liberarLogo();
                var S = { l: 256 / 1011, t: 169 / 638, r: 776 / 1011, b: 441 / 638 };   // img/logo.webp
                var T = { l: 8 / 536, t: 8 / 288, r: 528 / 536, b: 280 / 288 };          // img/logo-caixa.webp
                var sx = rp.left + rp.width * (S.l + S.r) / 2, sy = rp.top + rp.height * (S.t + S.b) / 2;
                var tx = ra.left + ra.width * (T.l + T.r) / 2, ty = ra.top + ra.height * (T.t + T.b) / 2;
                var k = (ra.width * (T.r - T.l)) / (rp.width * (S.r - S.l));
                var dx = tx - rp.left - (sx - rp.left) * k, dy = ty - rp.top - (sy - rp.top) * k;
                var voo = new Image();
                voo.src = planet.currentSrc || planet.src; voo.alt = ''; voo.setAttribute('aria-hidden', 'true');
                voo.style.cssText = 'position:fixed;margin:0;z-index:10000;pointer-events:none;transform-origin:0 0;left:' + rp.left + 'px;top:' + rp.top + 'px;width:' + rp.width + 'px;height:' + rp.height + 'px;filter:drop-shadow(0 0 22px rgba(212,175,55,.55))';
                document.body.appendChild(voo);
                planet.style.visibility = 'hidden';
                var fim = 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')';
                var meio = 'translate(' + (dx * .55) + 'px,' + (dy * .55 - 14) + 'px) scale(' + (1 + (k - 1) * .6) + ')';
                var feito = false;
                function pousou() {
                    if (feito) return; feito = true;
                    liberarLogo();
                    var sai = voo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
                    sai.onfinish = function () { voo.remove(); };
                    setTimeout(function () { voo.remove(); }, 600);
                }
                var anim = voo.animate([
                    { transform: 'none' },
                    { transform: meio, offset: .55 },
                    { transform: fim, filter: 'drop-shadow(0 6px 22px rgba(0,0,0,.8))' }
                ], { duration: 950, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
                anim.onfinish = pousou;
                setTimeout(pousou, 1500);   // garantia se a aba estiver em segundo plano
            }
            function finishPreloader() {
                // tira o "loading" antes de medir: a barra de rolagem volta e o alvo fica na posição final
                document.body.classList.remove('loading');
                voarLogo();
                preloader.classList.add('hidden');
                setTimeout(() => preloader.remove(), 550); // remove do DOM após o fade

                // Dispara a cascata dos botões da seção 1 só agora, depois do preloader
                const linktree = document.getElementById('linktree-buttons');
                if (linktree) linktree.classList.add('buttons-ready');
            }

            // Tempo mínimo de exibição para a animação ser percebida (ms)
            const MIN_TIME = 1400;
            const start = performance.now();

            window.addEventListener('load', () => {
                const elapsed = performance.now() - start;
                setTimeout(hidePreloader, Math.max(0, MIN_TIME - elapsed));
            });

            // Segurança: esconde de qualquer forma após 5s
            setTimeout(hidePreloader, 4000);
        })();

        // --- 1. BOTÕES MAGNÉTICOS SUTIS ---
        const magneticBtns = document.querySelectorAll('.magnetic-btn');

        magneticBtns.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                // Move o botão ligeiramente em direção ao mouse
                btn.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px) scale(1.02)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = `translate(0px, 0px) scale(1)`;
            });
        });


        // --- 3. SISTEMA DE PARTÍCULAS NO FUNDO ---
        const canvas = document.getElementById('particles-canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let particlesArray = [];

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.1;
                this.speedX = (Math.random() - 0.5) * 0.5;
                this.speedY = (Math.random() - 0.5) * 0.5;
                // Cores do tema: Branco, Azul Neon ou Roxo
                const colors = ['rgba(255,255,255,0.5)', 'rgba(0, 210, 255, 0.3)', 'rgba(138, 43, 226, 0.3)'];
                this.color = colors[Math.floor(Math.random() * colors.length)];
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Reposiciona se sair da tela
                if (this.x > canvas.width) this.x = 0;
                else if (this.x < 0) this.x = canvas.width;

                if (this.y > canvas.height) this.y = 0;
                else if (this.y < 0) this.y = canvas.height;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
            }
        }

        function initParticles() {
            particlesArray = [];
            // Ajusta quantidade baseada no tamanho da tela (performance)
            const numberOfParticles = window.innerWidth < 768 ? 40 : 100;
            for (let i = 0; i < numberOfParticles; i++) {
                particlesArray.push(new Particle());
            }
        }

        let particlesPausadas = false;
        function animateParticles() {
            // popup aberto: o laço para por completo (volta no evento 'saturno-popup' ao fechar)
            if (document.body.classList.contains('popup-aberto')) { particlesPausadas = true; return; }
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particlesArray.length; i++) {
                particlesArray[i].update();
                particlesArray[i].draw();
            }
            requestAnimationFrame(animateParticles);
        }

        initParticles();
        // no celular as partículas ficam paradas (desenhadas uma vez): poupa bateria e deixa a rolagem leve
        const particlasParadas = window.innerWidth < 768 || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (particlasParadas) { particlesArray.forEach(p => p.draw()); } else animateParticles();
        window.addEventListener('saturno-popup', () => {
            if (particlesPausadas && !particlasParadas && !document.body.classList.contains('popup-aberto')) { particlesPausadas = false; animateParticles(); }
        });

        // Redimensiona o canvas ao alterar o tamanho da janela
        let larguraParticulas = window.innerWidth;
        window.addEventListener('resize', () => {
            canvas.height = window.innerHeight;
            if (window.innerWidth !== larguraParticulas) { larguraParticulas = canvas.width = window.innerWidth; initParticles(); }
            else canvas.width = window.innerWidth;   // reatribuir limpa o canvas; o laço redesenha no próximo quadro
            if (particlasParadas) particlesArray.forEach(p => p.draw());
        });
        // animações CSS em loop pausam nas seções fora da tela (menos trabalho para o celular)
        (function () {
            if (!('IntersectionObserver' in window)) return;
            const io = new IntersectionObserver((itens) => {
                itens.forEach(it => it.target.classList.toggle('fora-da-tela', !it.isIntersecting));
            }, { rootMargin: '200px 0px' });
            document.querySelectorAll('main section, footer').forEach(el => io.observe(el));
        })();

        // --- Sticky stack: a seção de trás vai apagando conforme a de frente sobe por cima dela ---
        function initStickyFade(backId, frontId) {
            const back = document.getElementById(backId);
            const front = document.getElementById(frontId);
            if (!back || !front) return;
            let ticking = false;
            function update() {
                // Só começa a apagar quando a seção realmente ficou "presa" no topo
                // (position: sticky ativo). Antes disso, ela tem que ficar 100% visível —
                // calcular a partir da altura da tela inteira fazia os botões nascerem
                // já semitransparentes em telas onde o conteúdo acima não enche 1 vh.
                const isStuck = back.getBoundingClientRect().top <= 0;
                if (!isStuck) {
                    back.style.opacity = 1;
                    ticking = false;
                    return;
                }
                const backHeight = back.offsetHeight || 1;
                const progress = Math.max(0, Math.min(1, front.getBoundingClientRect().top / backHeight));
                back.style.opacity = progress;
                ticking = false;
            }
            window.addEventListener('scroll', () => {
                if (!ticking) { requestAnimationFrame(update); ticking = true; }
            }, { passive: true });
            update();
        }
        initStickyFade('vantagens-exclusivas', 'pratica');

        // --- Widget de Chat: mostra o balão "Ajuda com seu pedido?"
        // só enquanto o card "Conquista Instantânea" está na tela. ---
        (function () {
            const bubble = document.getElementById('chat-widget-bubble');
            const closeBtn = document.getElementById('chat-widget-bubble-close');
            if (!bubble) return;
            const secao = document.getElementById('card-conquista-instantanea');
            let dismissed = false;
            let obs = null;
            function stopWatching() { if (obs) { obs.disconnect(); obs = null; } }
            if (secao && 'IntersectionObserver' in window) {
                obs = new IntersectionObserver((itens) => {
                    if (!dismissed) bubble.classList.toggle('chat-widget-bubble-visible', itens[0].isIntersecting);
                }, { rootMargin: '-10% 0px -10% 0px' });
                obs.observe(secao);
            }
            // clicar no balão abre o atendimento (o mesmo do botão do WhatsApp)
            function openFromBubble(e) {
                if (closeBtn && closeBtn.contains(e.target)) return;
                e.stopPropagation();
                document.getElementById('chat-widget-btn')?.click();
            }
            bubble.addEventListener('click', openFromBubble);
            bubble.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFromBubble(e); } });
            closeBtn?.addEventListener('click', (e) => {
                e.stopPropagation();
                dismissed = true;
                bubble.classList.remove('chat-widget-bubble-visible');
                stopWatching();
            });
        })();

        // --- Widget de Chat: pede só o nome e abre o WhatsApp ---
        (function () {
            const WHATSAPP_PHONE = '5531920067518';

            const btn = document.getElementById('chat-widget-btn');
            const form = document.getElementById('chat-widget-form');
            const closeBtn = document.getElementById('chat-widget-form-close');
            const nomeInput = document.getElementById('chat-widget-nome');
            const erroMsg = document.getElementById('chat-widget-form-erro');
            if (!btn || !form || !nomeInput) return;

            function openForm() {
                form.setAttribute('data-etapa', 'menu');
                form.classList.add('chat-widget-form-open');
            }
            function closeForm() {
                form.classList.remove('chat-widget-form-open');
            }
            document.getElementById('cw-op-zap')?.addEventListener('click', (e) => {
                e.stopPropagation();
                form.setAttribute('data-etapa', 'zap');
                setTimeout(() => nomeInput.focus(), 60);
            });
            document.getElementById('cw-op-ia')?.addEventListener('click', (e) => {
                e.stopPropagation();
                closeForm();
                document.getElementById('sai-btn')?.click();   // abre o chat da IA (o botão próprio dela fica escondido)
            });

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                form.classList.contains('chat-widget-form-open') ? closeForm() : openForm();
            });
            closeBtn?.addEventListener('click', closeForm);
            document.addEventListener('click', (e) => {
                if (form.classList.contains('chat-widget-form-open') && !form.contains(e.target) && !btn.contains(e.target)) {
                    closeForm();
                }
            });
            nomeInput.addEventListener('input', () => {
                if (nomeInput.value.trim().length >= 2) erroMsg?.classList.add('hidden');
            });

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const nome = nomeInput.value.trim().replace(/\s+/g, ' ');
                if (nome.length < 2) {
                    nomeInput.classList.add('wa-input-error');
                    erroMsg?.classList.remove('hidden');
                    nomeInput.focus();
                    setTimeout(() => nomeInput.classList.remove('wa-input-error'), 600);
                    return;
                }
                erroMsg?.classList.add('hidden');
                const texto = 'Olá, meu nome é ' + nome + '. Preciso de ajuda com meu pedido.';
                window.open('https://wa.me/' + WHATSAPP_PHONE + '?text=' + encodeURIComponent(texto), '_blank');
                nomeInput.value = '';
                closeForm();
            });
        })();

        // --- 4. COMO FUNCIONA NA PRÁTICA: revelar elementos ao rolar ---
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
        }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
        document.querySelectorAll('.reveal-node').forEach(el => revealObserver.observe(el));

        // --- Como Funciona o Cartão NFC: cada box fica colorido ao atingir 50% da tela. ---
        (function () {
            const cards = document.querySelectorAll('#como-funciona .glass-card');
            if (!cards.length) return;
            let ticking = false;
            function update() {
                const centerY = window.innerHeight / 2;
                cards.forEach(card => {
                    if (card.classList.contains('active')) return;
                    const reachedCenter = card.getBoundingClientRect().top <= centerY;
                    if (reachedCenter) card.classList.add('active');
                });
                ticking = false;
            }
            window.addEventListener('scroll', () => {
                if (!ticking) { requestAnimationFrame(update); ticking = true; }
            }, { passive: true });
            window.addEventListener('resize', update);
            update();
        })();

        // --- Toggle class ao cruzar o meio da tela -> fundo laranja (Gestão Saturno) ---
        // Cálculo manual via scroll (mais confiável entre navegadores que rootMargin ±50%).
        (function () {
            const targets = document.querySelectorAll('.saturno-reveal');
            if (!targets.length) return;
            let ticking = false;
            function update() {
                const centerY = window.innerHeight / 2;
                targets.forEach(el => {
                    // Bidirecional: marca ao descer e cruzar o meio da tela, e desmarca
                    // (volta ao normal) ao subir de volta para antes do meio da tela.
                    el.classList.toggle('active', el.getBoundingClientRect().top <= centerY);
                });
                ticking = false;
            }
            window.addEventListener('scroll', () => {
                if (!ticking) { requestAnimationFrame(update); ticking = true; }
            }, { passive: true });
            window.addEventListener('resize', update);
            update();
        })();

        // --- Portfólio: efeito "máquina de escrever" no título (dispara uma vez ao entrar na tela) ---
        const typeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const l1 = entry.target.querySelector('.typewriter-line-1');
                    const l2 = entry.target.querySelector('.typewriter-line-2');
                    if (l1) entry.target.style.setProperty('--type-w1', l1.scrollWidth + 'px');
                    if (l2) entry.target.style.setProperty('--type-w2', l2.scrollWidth + 'px');
                    entry.target.classList.add('active');
                    typeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        document.querySelectorAll('.portfolio-title-wrap').forEach(el => typeObserver.observe(el));

        // --- Vantagens Exclusivas: pulso sequencial ao chegar na seção (dispara uma vez) ---
        const vantagensObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    vantagensObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        document.querySelectorAll('#vantagens-grid').forEach(el => vantagensObserver.observe(el));

        // --- Painéis "nome + iniciar conversa" (personalizado, dúvidas, atendimento agora) ---
        // Desativa o sticky de #linktree-buttons enquanto algum painel dentro dela
        // estiver aberto, para o usuário conseguir rolar e ler o conteúdo todo.
        function syncLinktreeStickyState() {
            var lb = document.getElementById('linktree-buttons');
            if (!lb) return;
            lb.classList.toggle('panel-expanded', !!lb.querySelector('.wa-panel-open'));
        }

        function buildWaPanelHTML(prefix) {
            return '' +
                '<div class="p-4 sm:p-5 flex flex-col gap-4">' +
                    '<div>' +
                        '<label for="' + prefix + '-nome" class="block text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-2">Seu nome</label>' +
                        '<input id="' + prefix + '-nome" type="text" placeholder="Digite seu nome" autocomplete="name" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 sm:py-3 text-white text-base sm:text-sm placeholder-gray-500 focus:outline-none focus:border-brand-gold transition-colors">' +
                        '<p id="' + prefix + '-erro" class="hidden text-[11px] font-semibold text-red-400 mt-2">Digite seu nome antes de escolher uma opção.</p>' +
                    '</div>' +
                    '<div class="flex flex-col gap-2">' +
                        '<span class="block text-[11px] font-bold uppercase tracking-widest text-gray-400">Escreva sua mensagem</span>' +
                        '<textarea rows="3" placeholder="Escreva sua mensagem..." class="wa-outro-texto w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-[#25D366] transition-colors resize-none"></textarea>' +
                        '<button type="button" class="wa-chip wa-outro-enviar w-full flex items-center justify-center gap-2 text-center">Enviar mensagem <i class="ph ph-paper-plane-tilt"></i></button>' +
                    '</div>' +
                    '<div class="flex flex-col gap-2">' +
                        '<span class="block text-[11px] font-bold uppercase tracking-widest text-gray-400">Ou escolha uma sugestão</span>' +
                        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
                            '<button type="button" class="wa-chip" data-frase="Quero fazer meu cartão personalizado">Quero fazer meu cartão personalizado</button>' +
                            '<button type="button" class="wa-chip" data-frase="O que é ideal para o meu negócio?">O que é ideal para o meu negócio?</button>' +
                            '<button type="button" class="wa-chip" data-frase="Quero meu cartão para campanha política">Quero meu cartão para campanha política</button>' +
                            '<button type="button" class="wa-chip" data-frase="Quero conhecer mais sobre a tecnologia NFC">Quero conhecer mais sobre a tecnologia NFC</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
        }

        function initWaPanel(config) {
            var btn = document.getElementById(config.btnId);
            var panel = document.getElementById(config.panelId);
            if (!btn || !panel) return;
            panel.innerHTML = buildWaPanelHTML(config.panelId);

            var caret = config.caretId ? document.getElementById(config.caretId) : null;
            var nomeInput = document.getElementById(config.panelId + '-nome');
            var erroMsg = document.getElementById(config.panelId + '-erro');
            var phone = config.phone;

            btn.addEventListener('click', function (e) {
                e.preventDefault();
                var abrindo = !panel.classList.contains('wa-panel-open');
                panel.classList.toggle('wa-panel-open');
                syncLinktreeStickyState();
                if (caret) caret.style.transform = abrindo ? 'rotate(90deg)' : '';
                if (abrindo) {
                    setTimeout(function () {
                        nomeInput.focus();
                        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }, 250);
                }
            });

            nomeInput.addEventListener('input', function () {
                if (erroMsg && nomeInput.value.trim()) {
                    erroMsg.classList.add('hidden');
                    nomeInput.classList.remove('wa-input-error');
                }
            });

            function enviarWhatsApp(frase) {
                var nome = nomeInput.value.trim();
                if (!nome) {
                    nomeInput.classList.add('wa-input-error');
                    if (erroMsg) erroMsg.classList.remove('hidden');
                    nomeInput.focus();
                    setTimeout(function () { nomeInput.classList.remove('wa-input-error'); }, 600);
                    return;
                }
                if (erroMsg) erroMsg.classList.add('hidden');
                var texto = 'Olá, meu nome é ' + nome + '. ' + frase;
                window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(texto), '_blank');
            }

            panel.querySelectorAll('.wa-chip[data-frase]').forEach(function (chip) {
                chip.addEventListener('click', function () {
                    enviarWhatsApp(chip.getAttribute('data-frase'));
                });
            });

            var outroTexto = panel.querySelector('.wa-outro-texto');
            var outroEnviar = panel.querySelector('.wa-outro-enviar');

            if (outroEnviar && outroTexto) {
                outroEnviar.addEventListener('click', function () {
                    var frase = outroTexto.value.trim();
                    if (!frase) {
                        outroTexto.classList.add('wa-input-error');
                        outroTexto.focus();
                        setTimeout(function () { outroTexto.classList.remove('wa-input-error'); }, 600);
                        return;
                    }
                    enviarWhatsApp(frase);
                });
            }
        }

        // botão "Ainda restam dúvidas?" abre o WhatsApp direto (sem pedir o nome)
        initWaPanel({ btnId: 'btn-wa-agora', panelId: 'wa-agora-panel', phone: '5531920067518' });

        // --- Botão principal: abre o montador em popup; a seção Monte Seu Plano usa os mesmos valores ---
        (function () {
            var panel = document.getElementById('escolher-plano-panel');
            if (!panel) return;

            // seção 1 sem botão: o montador fica aberto dentro da página
            var ov = document.createElement('div');
            ov.className = 'plm-ov plm-inline'; ov.id = 'planosOv';
            panel.parentNode.insertBefore(ov, panel);
            ov.appendChild(panel);
            panel.classList.add('wa-panel-open');
            panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Personalize do seu jeito');
            // as animações de entrada começam quando o preloader some (junto com a cascata da seção 1)
            function ligar() { ov.classList.add('on'); }
            var lb = document.getElementById('linktree-buttons');
            if (!lb || lb.classList.contains('buttons-ready')) ligar();
            else {
                new MutationObserver(function (m, o) { if (lb.classList.contains('buttons-ready')) { o.disconnect(); ligar(); } }).observe(lb, { attributes: true, attributeFilter: ['class'] });
                setTimeout(ligar, 6000);
            }
            // compatibilidade com quem ainda chama "abrir/fechar": abrir = levar até o montador
            function abrirPlanos() { ligar(); panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
            function fecharPlanos() {}
            // "Entenda como funciona...": fecha o popup e desce até a explicação
            var tech = panel.querySelector('.btn-plano-tech');
            if (tech) tech.addEventListener('click', function (e) {
                e.preventDefault(); fecharPlanos(true);
                setTimeout(function () { var alvo = document.getElementById('conheca-tecnologia'); if (alvo) alvo.scrollIntoView({behavior: 'smooth', block: 'center'}); }, 360);
            });

            // montador de pedido: site = R$ 630 com 2 cartões grátis (promoção); cada cartão além desses soma R$ 35; cada tag Google R$ 40; cada chaveiro R$ 30.
            // CRM: R$ 90,00/mês. O 1º mês é cobrado junto com o pedido; depois de 1 mês a equipe
            // envia o link da assinatura (Stripe). Mesmo valor da função mercadopago (PRECOS.crm).
            // valores padrão; aplicaCfg() troca pelos da CRM (menu "Site e preços")
            var BASE = 630, POR_CARTAO = 35, POR_TAG = 40, POR_CHAVEIRO = 30, CRM_1MES = 90;
            // promoção: com o site ligado, os 2 primeiros cartões NFC são grátis (o total do site + 2 cartões fica R$ 630).
            // Mesma regra da função mercadopago (CARTOES_GRATIS).
            var CARTOES_GRATIS = 2;
            function cartoesPagos(c, site) { return site === false ? c : Math.max(0, c - CARTOES_GRATIS); }
            function parcTxt(total) { var n = cfgParc(); return n > 1 ? n + 'x de ' + brl(total / n) + ' sem juros' : 'à vista no cartão ou Pix'; }
            var crmIn = document.getElementById('sp-crm'), siteIn = document.getElementById('sp-site');
            var cIn = document.getElementById('sp-n'), gIn = document.getElementById('sp-g'), kIn = document.getElementById('sp-k');
            var brl = function (v) { return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
            function val(inp) { var n = parseInt(inp.value, 10), min = +inp.min, max = +inp.max; return isNaN(n) ? min : Math.min(max, Math.max(min, n)); }
            // o site vem marcado; só sai do pedido com site === false
            function calcula(c, g, crm, site, k) { return Math.round(((site === false ? 0 : BASE) + cartoesPagos(c, site) * POR_CARTAO + g * POR_TAG + (k || 0) * POR_CHAVEIRO + (crm ? CRM_1MES : 0)) * 100) / 100; }
            function resumoDe(c, g, crm, site, k) {
                var p = [];
                if (site !== false) p.push(c || g || k || crm ? 'Site' : 'Site Profissional');
                if (c) {
                    var gr = site === false ? 0 : Math.min(c, CARTOES_GRATIS);
                    p.push(c + (c === 1 ? ' cartão NFC' : ' cartões NFC') + (gr ? (gr === c ? ' grátis' : ' (' + gr + ' grátis)') : ''));
                }
                if (g) p.push(g + (g === 1 ? ' tag Avaliação Google' : ' tags Avaliação Google'));
                if (k) p.push(k + (k === 1 ? ' chaveiro Instagram' : ' chaveiros Instagram'));
                if (crm) p.push('CRM (1º mês)');
                return p.length ? p.join(' + ') : 'Escolha ao menos um item';
            }
            function resumoTxt() { return resumoDe(val(cIn), val(gIn), crmIn.checked, siteIn.checked, val(kIn)); }
            // rótulo do preço e aviso verde da promoção, conforme o site está ligado ou não (vale para os 3 montadores)
            function pintaPromo(raiz, site) {
                if (!raiz) return;
                var inp = raiz.querySelector('[data-alvo="sp-n"]'), row = inp && inp.closest('.sp-row');
                if (!row) return;
                var on = site !== false && CARTOES_GRATIS > 0, v = row.querySelector('.sp-val'), aviso = row.querySelector('.sp-promo');
                if (v) v.textContent = on ? CARTOES_GRATIS + ' grátis · ' + brl(POR_CARTAO) + ' cada adicional' : brl(POR_CARTAO) + ' cada';
                if (aviso) aviso.hidden = !on;
            }
            // ligou o site: já entram os 2 cartões grátis; desligou: saem os 2 grátis
            function ajustaCartoes(inp, siteOn) {
                var n = parseInt(inp.value, 10) || 0;
                inp.value = siteOn ? Math.max(n, CARTOES_GRATIS) : Math.max(0, n - CARTOES_GRATIS);
                inp.value = val(inp);
            }
            window.saturnoMontador = {calcula: calcula, resumo: resumoDe, brl: brl, val: val, pintaPromo: pintaPromo, ajustaCartoes: ajustaCartoes};   // o pedido montado pela IA usa as mesmas regras
            var sec = document.getElementById('sps-cfg');
            function espelhaSecao(total) {
                if (!sec) return;
                document.getElementById('sps-n').value = val(cIn);
                document.getElementById('sps-g').value = val(gIn);
                document.getElementById('sps-k').value = val(kIn);
                document.getElementById('sps-crm').checked = crmIn.checked;
                document.getElementById('sps-site').checked = siteIn.checked;
                document.getElementById('sps-pedir').disabled = !total;
                document.getElementById('sps-preco').textContent = brl(total);
                document.getElementById('sps-preco').parentNode.querySelector('.sp-parcelas').textContent = parcTxt(total);
                document.getElementById('sps-det').textContent = resumoTxt();
                pintaPromo(sec, siteIn.checked);
                sec.querySelectorAll('.sp-qtd button').forEach(function (b) {
                    var inp = document.getElementById(b.getAttribute('data-alvo')), v = val(inp);
                    b.disabled = +b.getAttribute('data-passo') < 0 ? v <= +inp.min : v >= +inp.max;
                });
            }
            function atualizaPreco(pular) {
                var total = calcula(val(cIn), val(gIn), crmIn.checked, siteIn.checked, val(kIn)), preco = document.getElementById('sp-preco');
                document.getElementById('sp-pedir').disabled = !total;   // nada escolhido: não há o que pedir
                preco.textContent = brl(total);
                preco.parentNode.querySelector('.sp-parcelas').textContent = parcTxt(total);
                document.getElementById('sp-det').textContent = resumoTxt();
                pintaPromo(document.getElementById('sp-cfg'), siteIn.checked);
                panel.querySelectorAll('.sp-qtd button').forEach(function (b) {
                    var inp = document.getElementById(b.getAttribute('data-alvo')), v = val(inp);
                    b.disabled = +b.getAttribute('data-passo') < 0 ? v <= +inp.min : v >= +inp.max;
                });
                if (pular) { preco.classList.remove('pulo'); void preco.offsetWidth; preco.classList.add('pulo'); setTimeout(function () { preco.classList.remove('pulo'); }, 200); }
                espelhaSecao(total);
                document.dispatchEvent(new Event('saturno-plano'));
                return total;
            }
            panel.querySelectorAll('.sp-qtd button').forEach(function (b) {
                b.addEventListener('click', function () {
                    var inp = document.getElementById(b.getAttribute('data-alvo'));
                    inp.value = val(inp) + (+b.getAttribute('data-passo')); inp.value = val(inp); atualizaPreco(true);
                });
            });
            [cIn, gIn, kIn].forEach(function (inp) {
                inp.addEventListener('input', function () { if (inp.value !== '') atualizaPreco(true); });
                inp.addEventListener('blur', function () { inp.value = val(inp); atualizaPreco(); });
            });
            crmIn.addEventListener('change', function () { atualizaPreco(true); });
            siteIn.addEventListener('change', function () { ajustaCartoes(cIn, siteIn.checked); atualizaPreco(true); });
            // preços, itens visíveis e parcelas da CRM
            function aplicaCfg() {
                var c = window.SATURNO_CFG || {}, p = c.precos || {}, it = c.itens || {};
                BASE = +p.site; POR_CARTAO = +p.cartao; POR_TAG = +p.tag; POR_CHAVEIRO = +p.chaveiro; CRM_1MES = +p.crm;
                CARTOES_GRATIS = it.cartao === false || it.site === false ? 0 : 2;
                [['site', 'sp-site', 'sps-site', brl(BASE)], ['cartao', 'sp-n', 'sps-n', brl(POR_CARTAO) + ' cada'], ['chaveiro', 'sp-k', 'sps-k', brl(POR_CHAVEIRO) + ' cada'],
                 ['tag', 'sp-g', 'sps-g', brl(POR_TAG) + ' cada'], ['crm', 'sp-crm', 'sps-crm', brl(CRM_1MES) + '/mês']].forEach(function (x) {
                    var on = it[x[0]] !== false;
                    [x[1], x[2]].forEach(function (id) {
                        var el = document.getElementById(id), row = el && el.closest('.sp-row');
                        if (!row) return;
                        var v = row.querySelector('.sp-val'); if (v) v.textContent = x[3];
                        row.style.display = on ? '' : 'none';
                        if (!on) { if (el.type === 'checkbox') el.checked = false; else el.value = 0; }
                    });
                });
                siteIn.setAttribute('aria-label', 'Incluir site por ' + brl(BASE));
                crmIn.setAttribute('aria-label', 'Incluir CRM: 1º mês de ' + brl(CRM_1MES) + ' junto com o pedido');
                atualizaPreco();
            }
            // CRM retirado das opções do site: o campo continua (o resto do código usa), sempre desligado
            crmIn.checked = false; crmIn.disabled = true;
            var spsCrm = document.getElementById('sps-crm'); if (spsCrm) { spsCrm.checked = false; spsCrm.disabled = true; }
            window.saturnoMontador.atualiza = atualizaPreco;
            window.saturnoMontador.precos = function () { return {site: BASE, cartao: POR_CARTAO, tag: POR_TAG, chaveiro: POR_CHAVEIRO, crm: CRM_1MES, gratis: CARTOES_GRATIS}; };
            aplicaCfg();
            document.addEventListener('saturno-cfg', aplicaCfg);
            if (sec) {
                sec.querySelectorAll('.sp-qtd button').forEach(function (b) {
                    b.addEventListener('click', function () {
                        var inp = document.getElementById(b.getAttribute('data-alvo'));
                        inp.value = val(inp) + (+b.getAttribute('data-passo')); inp.value = val(inp); atualizaPreco(true);
                    });
                });
                [['sps-n', cIn], ['sps-g', gIn], ['sps-k', kIn]].forEach(function (par) {
                    var campo = document.getElementById(par[0]);
                    campo.addEventListener('input', function () { if (campo.value !== '') { par[1].value = campo.value; par[1].value = val(par[1]); atualizaPreco(true); } });
                    campo.addEventListener('blur', function () { atualizaPreco(); });
                });
                document.getElementById('sps-crm').addEventListener('change', function () { crmIn.checked = this.checked; atualizaPreco(true); });
                document.getElementById('sps-site').addEventListener('change', function () { siteIn.checked = this.checked; ajustaCartoes(cIn, siteIn.checked); atualizaPreco(true); });
                document.getElementById('sps-pedir').addEventListener('click', function () { document.getElementById('sp-pedir').click(); });
                sec.querySelector('.sp-oque').addEventListener('click', function () {
                    try { sessionStorage.setItem('saturno_pedido', JSON.stringify({c: val(cIn), g: val(gIn), k: val(kIn), crm: crmIn.checked, s: siteIn.checked})); } catch (err) {}
                });
            }
            // ---------- guia: explica cada item só quando a pessoa toca nele ----------
            // Balão de conversa acima do item tocado, toda vez que a pessoa toca num item; o X fecha.
            // O item tocado não sai do lugar (a rolagem compensa o balão).
            (function () {
                var cfg = document.getElementById('sp-cfg');
                if (!cfg) return;
                var linhas = [].slice.call(cfg.querySelectorAll(':scope > .sp-row')).concat([cfg.querySelector(':scope > .sp-total')]).filter(Boolean);
                // [ícone, título, o que é, o que fazer, ícone da ação, controle que a mão toca, cor do ícone]
                var ITENS = [
                    ['ph-globe', 'Site Profissional', 'A página da sua empresa, com domínio próprio, fotos e botões de contato.', 'Já vem incluído. Toque na chave para tirar ou colocar.', 'ph-toggle-right', '.sp-tog', 'linear-gradient(145deg,#4da3ff,#0a64e0)'],
                    ['ph-contactless-payment', 'Cartão por aproximação', 'O cliente encosta o celular no cartão e o seu site abre na hora, sem app. Com o site, 2 cartões já vêm grátis.', 'Toque no + para adicionar mais cartões.', 'ph-plus-circle', '[data-passo="1"]', 'linear-gradient(145deg,#ffd84d,#f29a0b)'],
                    ['ph-instagram-logo', 'Chaveiro Instagram', 'Aproximou, abre o Instagram da sua empresa para o cliente seguir.', 'Toque no + para adicionar chaveiros.', 'ph-plus-circle', '[data-passo="1"]', 'linear-gradient(45deg,#f9a83a,#e1306c 55%,#8a3ab9)'],
                    ['ph-star', 'Tag Google', 'Fica no balcão: o cliente encosta o celular e já avalia sua empresa no Google.', 'Toque no + para adicionar tags.', 'ph-plus-circle', '[data-passo="1"]', 'conic-gradient(from 200deg,#4285f4,#34a853,#fbbc05,#ea4335,#4285f4)'],
                    ['ph-users-three', 'CRM', 'Login numa plataforma para alterar o seu site e gerir pedidos e clientes, por ' + brl(CRM_1MES) + '/mês.', 'Ligue a chave se quiser incluir.', 'ph-toggle-right', '.sp-tog', 'linear-gradient(145deg,#c77dff,#7b2cbf)'],
                    ['ph-check-circle', 'Total do pedido', 'O valor atualiza na hora conforme você escolhe. ' + cfgPagTxt() + (SATURNO_CFG.frete_gratis !== false ? ', frete grátis.' : '.'), 'Toque em “Fazer meu pedido” para finalizar.', 'ph-hand-tap', '#sp-pedir', 'linear-gradient(145deg,#4be37a,#16a34a)']
                ];
                var n = Math.min(linhas.length, ITENS.length);
                var dica = document.createElement('div');
                dica.className = 'sp-dica'; dica.setAttribute('role', 'status');
                var mao = document.createElement('span');
                mao.className = 'sp-mao'; mao.setAttribute('aria-hidden', 'true');
                mao.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 2.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V10h.5V9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-.6a6 6 0 0 1-4.9-2.6l-3-4.4a1.6 1.6 0 0 1 2.4-2.1L9 15V2.5Z"/></svg>';
                var atual = -1, tMao = null;

                function tirarFoco() { linhas.forEach(function (x) { x.classList.remove('sp-foco'); }); clearTimeout(tMao); mao.remove(); }
                function fechar() {
                    if (atual < 0) return;
                    atual = -1; clearTimeout(tEsc); tirarFoco(); dica.remove();
                }
                function posicionarMao(l, sel) {
                    var alvo = sel.charAt(0) === '#' ? document.querySelector(sel) : l.querySelector(sel);
                    if (!alvo) return;
                    l.appendChild(mao);
                    var rl = l.getBoundingClientRect(), ra = alvo.getBoundingClientRect();
                    mao.style.left = (ra.left - rl.left + ra.width / 2) + 'px';
                    mao.style.top = (ra.top - rl.top + ra.height / 2) + 'px';
                    clearTimeout(tMao); tMao = setTimeout(function () { mao.remove(); }, 4800);   // 3 toques e some
                }
                function abrir(k) {
                    var I = ITENS[k], l = linhas[k];
                    tirarFoco();
                    atual = k;
                    l.classList.add('sp-foco');
                    dica.style.setProperty('--sp-cor', I[6] || 'rgba(255,255,255,.1)');
                    dica.innerHTML =
                        '<div class="sp-dica-topo"><span class="sp-dica-ic"><i class="ph ' + I[0] + '" aria-hidden="true"></i></span>' +
                            '<span class="sp-dica-tit">' + I[1] + '</span>' +
                            '<button type="button" class="sp-dica-x" data-fechar aria-label="Fechar explicação"><i class="ph ph-x" aria-hidden="true"></i></button></div>' +
                        '<p class="sp-dica-txt"><span class="sp-digita" aria-hidden="true"><i></i><i></i><i></i></span></p>' +
                        '<p class="sp-dica-acao"></p>' +
                        '<span class="sp-dica-hora">' + new Date().toTimeString().slice(0, 5) + '<i class="ph ph-checks" aria-hidden="true"></i></span>';
                    l.appendChild(dica);   // flutua por cima do item, como uma mensagem de WhatsApp
                    dica.style.animation = 'none'; void dica.offsetWidth; dica.style.animation = '';
                    posicionarMao(l, I[5]);
                    escrever(k);
                }
                // "digitando…" e depois o texto aparece letra a letra, como numa conversa
                var tEsc = null;
                function escrever(k) {
                    clearTimeout(tEsc);
                    var I = ITENS[k], txt = dica.querySelector('.sp-dica-txt'), acao = dica.querySelector('.sp-dica-acao');
                    dica.setAttribute('aria-label', I[1] + '. ' + I[2] + ' ' + I[3]);
                    var cursor = document.createElement('span'); cursor.className = 'sp-cursor'; cursor.setAttribute('aria-hidden', 'true');
                    function digita(el, texto, i, fim) {
                        if (atual !== k) return;
                        el.textContent = texto.slice(0, i); el.appendChild(cursor);
                        if (i >= texto.length) return fim && (tEsc = setTimeout(fim, 260));
                        var c = texto.charAt(i - 1);
                        tEsc = setTimeout(function () { digita(el, texto, i + 1, fim); }, /[.,:]/.test(c) ? 160 : 24);
                    }
                    tEsc = setTimeout(function () {
                        digita(txt, I[2], 1, function () { digita(acao, I[3], 1, null); });
                    }, 650);
                }
                linhas.forEach(function (l, k) {
                    if (k >= n) return;
                    l.addEventListener('click', function () {
                        if (k === atual) return;          // já aberto: deixa a pessoa usar o item à vontade
                        abrir(k);
                    });
                });
                // o balão fica dentro do item: o clique nele não pode reabrir/acionar o item
                dica.addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('[data-fechar]')) fechar(); });
                window.addEventListener('resize', function () { if (atual >= 0 && mao.isConnected) posicionarMao(linhas[atual], ITENS[atual][5]); });
            })();

            atualizaPreco();

            // "O que é CRM?": guarda o que já foi escolhido; ao voltar da página da CRM, o pedido reabre igual
            document.getElementById('sp-oque').addEventListener('click', function () {
                try { sessionStorage.setItem('saturno_pedido', JSON.stringify({c: val(cIn), g: val(gIn), k: val(kIn), crm: crmIn.checked, s: siteIn.checked})); } catch (err) {}
            });
            var volta = /[?&](crm|pedido)=1/.exec(location.search);
            if (volta) {
                try {
                    var salvo = JSON.parse(sessionStorage.getItem('saturno_pedido') || 'null');
                    if (salvo) { cIn.value = salvo.c; gIn.value = salvo.g; kIn.value = salvo.k || 0; cIn.value = val(cIn); gIn.value = val(gIn); kIn.value = val(kIn); crmIn.checked = false; siteIn.checked = salvo.s !== false; }
                } catch (err) {}

                atualizaPreco();
                abrirPlanos();
                try { history.replaceState(null, '', location.pathname); } catch (err) {}
            }
            document.getElementById('sp-pedir').addEventListener('click', function () {
                cIn.value = val(cIn); gIn.value = val(gIn); kIn.value = val(kIn);
                var total = atualizaPreco(), resumo = resumoTxt() + ' (' + brl(total) + ')';
                if (!total) return;
                if (window.saturnoEscolherPlano) {
                    fecharPlanos(true);
                    return setTimeout(function () { window.saturnoEscolherPlano(resumo, null, true, total, {cartoes: val(cIn), tags: val(gIn), chaveiros: val(kIn), crm: crmIn.checked, site: siteIn.checked}); }, 300);
                }
                window.open('https://wa.me/5531920067518?text=' + encodeURIComponent('Olá! Vim pelo site e quero fazer o pedido: ' + resumo + '. Pode me passar os detalhes?'), '_blank', 'noopener');
            });


            // ---------- Monte seu plano, passo a passo ----------
            // Três escolhas e o resumo: site → cartões → adicionais (chaveiro e tag numa tela só) → resumo.
            // Um único configurador na página (no topo); a seção "Monte Seu Plano" só leva até ele.
            // O assistente só mexe nos campos do montador antigo (escondido), então preço, pedido e checkout seguem as mesmas regras.
            (function () {
                var M = window.saturnoMontador, host = document.querySelector('[data-wz]');
                if (!M || !M.atualiza || !host) return;
                var $ = function (id) { return document.getElementById(id); };
                var IN = {site: $('sp-site'), cartao: $('sp-n'), chaveiro: $('sp-k'), tag: $('sp-g'), crm: $('sp-crm')};
                var reduz = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
                function P() { return M.precos(); }
                function ativo(k) { var it = (window.SATURNO_CFG || {}).itens || {}; return it[k] !== false; }
                function est() { return {site: IN.site.checked, c: M.val(IN.cartao), k: M.val(IN.chaveiro), g: M.val(IN.tag), crm: IN.crm.checked}; }
                function total() { var e = est(); return M.calcula(e.c, e.g, e.crm, e.site, e.k); }
                function nParc() { return window.cfgParc ? window.cfgParc() : 4; }
                function parc(v) { var n = nParc(); return n > 1 ? n + 'x de ' + M.brl(v / n) + ' sem juros' : 'à vista no cartão ou Pix'; }
                function gratisAgora() { var e = est(); return e.site ? Math.min(e.c, P().gratis) : 0; }
                function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
                function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }

                // trabalhos reais da Saturno mostrados no passo a passo
                var SITES = [['img/mockup-terapya.webp', 'Terapya Bar'],
                    ['img/mockup-por-elas.webp', 'PorElas Sem Glúten'], ['img/mockup-comfort.webp', "Comfort Transport's"]];
                var CARTOES = [['img/wz/cartao-terapya.webp', 'Terapya Bar'], ['img/wz/cartao-prime.webp', 'Prime Perfumes'], ['img/wz/cartao-zoo.webp', 'Zoo Tabacaria'],
                    ['img/wz/cartao-forma.webp', 'Forma Máxima'],
                    ['img/wz/cartao-carol.webp', 'Carol Faria'], ['img/wz/cartao-venus.webp', 'Vênus Distribuidora']];
                // itens opcionais, todos na mesma tela
                var EXTRAS = [
                    {campo: 'chaveiro', tipo: 'qtd', img: 'img/wz/chaveiro.webp', nome: 'Chaveiro Instagram', ben: '<b>+ seguidores</b> no Instagram', desc: function () { return M.brl(P().chaveiro) + ' cada'; }},
                    {campo: 'tag', tipo: 'qtd', img: 'img/wz/tag-google.webp', nome: 'Tag Google', ben: '<b>+ avaliações</b> <span class="wz-ouro">5 estrelas</span>', desc: function () { return M.brl(P().tag) + ' cada'; }}
                ];
                function extrasAtivos() { return EXTRAS.filter(function (x) { return ativo(x.campo); }); }

                var PASSOS = [
                    {id: 'site', tipo: 'sn', campo: 'site', midia: 'sites', reco: true,
                        tit: 'Vamos começar pelo seu site?',
                        sub: 'A página da sua empresa, com domínio próprio, fotos e botões de contato. Vendendo 24 horas por dia.',
                        lista: ['<b>Vende 24h</b> por dia', '<b>Domínio</b> .com.br', '<b>Hospedagem</b> inclusa', '<b>Sem mensalidade</b> obrigatória'],
                        preco: function () { return M.brl(P().site) + ' <span class="wz-parc">ou ' + parc(P().site) + '</span>'; },
                        selo: function () { return ''; },
                        sim: 'Quero meu site', nao: 'Já tenho site, pular'},
                    {id: 'cartao', tipo: 'qtd', campo: 'cartao', midia: 'cartoes', um: 'cartão', varios: 'cartões', chips: [1, 2, 5, 10],
                        tit: 'Quantos cartões por aproximação?',
                        sub: 'O cliente encosta o celular no cartão e o seu site abre na hora, sem instalar nada.',
                        lista: ['<b>Nenhum contato</b> perdido', '<b>Indicação vira</b> cliente', '<b>Sem bateria</b>, iPhone e Android'],
                        preco: function () { return est().site && P().gratis ? '<b class="wz-verde">' + P().gratis + ' grátis com o site</b> <span>· ' + M.brl(P().cartao) + ' cada adicional</span>' : M.brl(P().cartao) + ' <span>cada</span>'; }},
                    {id: 'extras', tipo: 'extras',
                        tit: 'Personalize sua experiência',
                        sub: 'Opcional. Leve sua marca para mais lugares.'},
                    {id: 'resumo', tipo: 'resumo'}
                ];
                function passos() {
                    return PASSOS.filter(function (p) {
                        if (p.tipo === 'resumo') return true;
                        if (p.tipo === 'extras') return extrasAtivos().length > 0;
                        return ativo(p.id);
                    });
                }
                function idxDe(id) { var ps = passos(); for (var k = 0; k < ps.length; k++) if (ps[k].id === id) return k; return 0; }
                function itensResumo() {
                    var e = est(), pr = P(), r = [];
                    if (e.site) r.push(['Site Profissional', 'sob medida', M.brl(pr.site), idxDe('site')]);
                    if (e.c) { var gr = gratisAgora(), pagos = e.c - gr; r.push([plural(e.c, 'cartão NFC', 'cartões NFC'), gr ? gr + ' de presente' : '', pagos ? M.brl(pagos * pr.cartao) : 'Grátis', idxDe('cartao')]); }
                    if (e.k) r.push([plural(e.k, 'chaveiro Instagram', 'chaveiros Instagram'), '', M.brl(e.k * pr.chaveiro), idxDe('extras')]);
                    if (e.g) r.push([plural(e.g, 'tag Google', 'tags Google'), '', M.brl(e.g * pr.tag), idxDe('extras')]);
                    return r;
                }
                function midiaHtml(p) {
                    var pontos = function (n) { var h = '<div class="wz-pontos" aria-hidden="true">'; for (var i = 0; i < n; i++) h += '<i' + (i ? '' : ' class="on"') + '></i>'; return h + '</div>'; };
                    if (p.midia === 'sites') return '<div class="wz-phone"><span class="wz-ilha" aria-hidden="true"></span><div class="wz-phone-tela">' +
                        SITES.map(function (x, i) { return '<img src="' + x[0] + '" alt="Site criado pela Saturno para ' + x[1] + '"' + (i ? ' loading="lazy"' : ' class="on"') + ' decoding="async">'; }).join('') +
                        '</div></div><p class="wz-legenda">Site criado pela Saturno · <b data-legenda>' + SITES[0][1] + '</b></p>' + pontos(SITES.length);
                    if (p.midia === 'cartoes') return '<div class="wz-pilha">' +
                        CARTOES.map(function (x, i) { return '<img class="wz-c' + (i < 3 ? ' p' + i : '') + '" src="' + x[0] + '" alt="Cartão NFC criado para ' + x[1] + '" decoding="async"' + (i > 2 ? ' loading="lazy"' : '') + '>'; }).join('') +
                        '</div><p class="wz-legenda">Cartão criado para <b data-legenda>' + CARTOES[0][1] + '</b></p>';
                    if (p.midia === 'chaveiro') return '<div class="wz-duo"><img class="wz-prod wz-chav" src="img/wz/chaveiro.webp" alt="Chaveiro NFC do Instagram" decoding="async"></div>' +
                        '<p class="wz-legenda">Aproximou, <b>abre o Instagram</b></p>';
                    if (p.midia === 'tag') return '<div class="wz-duo"><img class="wz-prod wz-tag" src="img/wz/tag-google.webp" alt="Tag NFC de avaliação do Google" decoding="async"></div>' +
                        '<p class="wz-legenda">Aproximou, <b>abre a avaliação no Google</b></p>';
                    return '';
                }

                var atual = 0, dir = 1, tGira = null;
                host.innerHTML = '<div class="wz-card"><div class="wz-corpo"></div>' +
                    '<div class="wz-rodape" aria-live="polite"><div class="wz-rod-esq"><small data-v="rot">Seu plano</small><span data-v="det"></span></div>' +
                    '<div class="wz-rod-dir"><strong data-v="total"></strong><small data-v="parc"></small></div></div></div>';
                var corpo = host.querySelector('.wz-corpo');
                function v(nome) { return corpo.querySelector('[data-v="' + nome + '"]'); }

                function resumoHtml() {
                    var r = itensResumo(), t = total(), e = est();
                    if (!r.length) return '<div class="wz-media"><span class="wz-ic"><i class="ph ph-shopping-bag-open" aria-hidden="true"></i></span></div>' +
                        '<h3 class="wz-tit">Seu plano ainda está vazio</h3><p class="wz-sub">Comece pelo recomendado: site com ' + plural(P().gratis || 2, 'cartão NFC', 'cartões NFC') + ' de presente.</p>' +
                        '<div class="wz-acoes"><button type="button" class="wz-btn wz-pri" data-a="reinicia">Começar pelo recomendado</button></div>';
                    var h = '<h3 class="wz-tit">Seu plano está pronto</h3><p class="wz-sub">Confira os itens. Dá para alterar qualquer um antes de finalizar.</p><ul class="wz-itens">';
                    r.forEach(function (x) {
                        h += '<li><span class="wz-it-n">' + esc(x[0]) + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</span>' +
                            '<span class="wz-it-v">' + x[2] + '<button type="button" data-a="ir" data-i="' + x[3] + '">Alterar</button></span></li>';
                    });
                    h += '</ul>';
                    if (e.site) h += '<div class="wz-inclui"><p class="wz-inclui-t">Incluído no site</p><ul>' +
                        ['Domínio próprio .com.br', 'Hospedagem', 'WhatsApp, mapa e salvar contato', 'Ajustes até você aprovar'].concat(P().gratis ? [plural(P().gratis, 'cartão NFC grátis', 'cartões NFC grátis')] : [])
                            .map(function (t) { return '<li><i class="ph ph-check" aria-hidden="true"></i>' + t + '</li>'; }).join('') +
                        '</ul><p class="wz-sem-mens"><i class="ph ph-seal-check" aria-hidden="true"></i>Sem mensalidade obrigatória</p></div>';
                    h += '<div class="wz-total"><span>Total</span><div><strong>' + M.brl(t) + '</strong>' + (nParc() > 1 ? '<small>ou ' + parc(t) + '</small>' : '') + '</div></div>';
                    h += '<div class="wz-acoes"><button type="button" class="wz-btn wz-pri wz-pedir" data-a="pedir"><i class="ph-bold ph-lock-simple" aria-hidden="true"></i>Fazer meu pedido</button>' +
                        '<p class="wz-garantia"><i class="ph ph-shield-check" aria-hidden="true"></i>Ajustes ilimitados até aprovar ou seu dinheiro de volta</p>' +
                        '<a class="wz-btn wz-sec wz-zap" target="_blank" rel="noopener noreferrer" href="https://wa.me/5531920067518?text=' +
                        encodeURIComponent('Olá! Montei meu plano no site e quero tirar uma dúvida antes de fechar: ' + M.resumo(e.c, e.g, e.crm, e.site, e.k) + ' (' + M.brl(t) + ').') +
                        '"><i class="ph ph-whatsapp-logo" aria-hidden="true"></i>Tirar uma dúvida no WhatsApp</a></div>';
                    h += '<ul class="wz-conf">' +
                        '<li><i class="ph ph-shield-check" aria-hidden="true"></i>Pagamento seguro pelo Mercado Pago</li>' +
                        '<li><i class="ph ph-credit-card" aria-hidden="true"></i>' + esc(window.cfgPagTxt ? window.cfgPagTxt() : 'Cartão ou Pix') + '</li>' +
                        '<li><i class="ph ph-truck" aria-hidden="true"></i>' + esc(window.cfgFreteTxt ? window.cfgFreteTxt().replace(/, conforme o projeto$/, '') : 'Entrega para todo o Brasil') + '</li>' +
                        '<li><i class="ph ph-chats-circle" aria-hidden="true"></i>Atendimento de pessoas reais no WhatsApp</li></ul>';
                    return h;
                }
                function extrasHtml(p) {
                    var h = '<h3 class="wz-tit">' + p.tit + '</h3><p class="wz-sub">' + p.sub + '</p><ul class="wz-extras">';
                    extrasAtivos().forEach(function (x) {
                        h += '<li><span class="wz-ex-img">' + (x.img ? '<img src="' + x.img + '" alt="" decoding="async">' : '<i class="ph ' + x.icone + '" aria-hidden="true"></i>') + '</span>' +
                            '<span class="wz-ex-tx"><b>' + x.nome + '</b>' + (x.ben ? '<span class="wz-ex-ben"><i class="ph-fill ph-check-circle" aria-hidden="true"></i><span>' + x.ben + '</span></span>' : '') + '<small>' + x.desc() + '</small>' +
                            (x.link ? '<a href="' + x.link[1] + '" data-a="link">' + x.link[0] + '</a>' : '') + '</span>';
                        if (x.tipo === 'tog') h += '<button type="button" class="wz-sw" role="switch" aria-checked="false" aria-label="Incluir ' + x.nome + '" data-a="tog" data-c="' + x.campo + '"><i></i></button>';
                        else h += '<span class="wz-mini" role="group" aria-label="Quantidade de ' + x.nome + '">' +
                            '<button type="button" data-a="menos" data-c="' + x.campo + '" aria-label="Remover um"><i class="ph-bold ph-minus" aria-hidden="true"></i></button>' +
                            '<b data-q="' + x.campo + '">0</b>' +
                            '<button type="button" data-a="mais" data-c="' + x.campo + '" aria-label="Adicionar um"><i class="ph-bold ph-plus" aria-hidden="true"></i></button></span>';
                        h += '</li>';
                    });
                    h += '</ul><div class="wz-acoes"><button type="button" class="wz-btn wz-pri" data-a="prox" data-v="prox"></button></div>';
                    return h;
                }

                function render() {
                    var ps = passos(); if (atual >= ps.length) atual = ps.length - 1;
                    var p = ps[atual], n = ps.length - 1, h = '', fim = p.tipo === 'resumo';
                    host.classList.toggle('wz-no-resumo', fim);
                    h += '<div class="wz-topo">' +
                        '<button type="button" class="wz-volta" data-a="volta" aria-label="Voltar"' + (atual ? '' : ' hidden') + '><i class="ph ph-arrow-left" aria-hidden="true"></i></button>' +
                        '<div class="wz-prog"><span class="wz-prog-tx">' + (fim ? 'Revise e finalize' : 'Passo ' + (atual + 1) + ' de ' + n) + '</span>' +
                        '<span class="wz-barra"><i style="width:' + Math.round((fim ? 1 : (atual + 1) / (n + 1)) * 100) + '%"></i></span></div>' +
                        '<span class="wz-seguro" role="img" aria-label="Compra segura" title="Compra segura"><i class="ph-fill ph-shield-check" aria-hidden="true"></i></span></div>';
                    h += '<div class="wz-passo' + (dir < 0 ? ' wz-de-tras' : '') + '" aria-live="polite">';
                    if (fim) h += resumoHtml();
                    else if (p.tipo === 'extras') h += extrasHtml(p);
                    else {
                        h += '<div class="wz-media">' + midiaHtml(p) + '</div>';
                        h += '<h3 class="wz-tit">' + p.tit + '</h3><p class="wz-sub">' + p.sub + '</p>';
                        h += '<ul class="wz-lista">' + p.lista.map(function (t) { return '<li><i class="ph-fill ph-check-circle" aria-hidden="true"></i><span>' + t + '</span></li>'; }).join('') + '</ul>';
                        if (p.reco) h += '<p class="wz-reco"><i class="ph-fill ph-gift" aria-hidden="true"></i>' + (P().gratis ? 'Você ganha ' + plural(P().gratis, 'cartão NFC', 'cartões NFC') : 'Recomendado para começar') + '</p>';
                        h += '<p class="wz-preco" data-v="preco"></p>';
                        if (p.extra) h += p.extra;
                        var selo = p.selo && p.selo();
                        if (selo) h += '<p class="wz-selo"><i class="ph-fill ph-gift" aria-hidden="true"></i><span>' + selo + '</span></p>';
                        if (p.tipo === 'sn') {
                            h += '<div class="wz-acoes"><button type="button" class="wz-btn wz-pri" data-a="sim"><i class="ph-bold ph-check" aria-hidden="true"></i>' + p.sim + '</button>' +
                                '<button type="button" class="wz-btn wz-sec" data-a="nao">' + p.nao + '</button></div>';
                        } else {
                            h += '<div class="wz-qtd" role="group" aria-label="Quantidade de ' + p.varios + '">' +
                                '<button type="button" data-a="menos" aria-label="Remover um"><i class="ph-bold ph-minus" aria-hidden="true"></i></button>' +
                                '<span class="wz-num"><b data-v="qtd"></b><small data-v="un"></small></span>' +
                                '<button type="button" data-a="mais" aria-label="Adicionar um"><i class="ph-bold ph-plus" aria-hidden="true"></i></button></div>';
                            h += '<div class="wz-chips">' + p.chips.map(function (c) { return '<button type="button" data-a="chip" data-n="' + c + '">' + c + '</button>'; }).join('') + '</div>';
                            h += '<p class="wz-nota" data-v="nota"></p>';
                            h += '<div class="wz-acoes"><button type="button" class="wz-btn wz-pri" data-a="prox" data-v="prox"></button></div>';
                        }
                    }
                    h += '</div>';
                    corpo.innerHTML = h;
                    atualiza();
                    gira(p);
                }
                // troca o site no iPhone e o cartão da frente da pilha a cada poucos segundos
                function gira(p) {
                    clearInterval(tGira);
                    var lista = p.midia === 'sites' ? SITES : p.midia === 'cartoes' ? CARTOES : null;
                    if (!lista) return;   // com "reduzir movimento" troca também, só que sem animação e mais devagar
                    var k = 0, leg = corpo.querySelector('[data-legenda]'), pts = corpo.querySelectorAll('.wz-pontos i');
                    var imgs = corpo.querySelectorAll(p.midia === 'sites' ? '.wz-phone-tela img' : '.wz-c');
                    tGira = setInterval(function () {
                        if (document.hidden || !imgs[0].isConnected) return;
                        k = (k + 1) % lista.length;
                        imgs.forEach(function (im, i) {
                            if (p.midia === 'sites') im.classList.toggle('on', i === k);
                            else { var pos = (i - k + lista.length) % lista.length; im.className = 'wz-c' + (pos < 3 ? ' p' + pos : ''); }
                        });
                        pts.forEach(function (pt, i) { pt.classList.toggle('on', i === k); });
                        if (leg) leg.textContent = lista[k][1];
                    }, reduz ? 4000 : p.midia === 'sites' ? 2600 : 2200);
                }

                function atualiza() {
                    var t = total(), e = est(), p = passos()[atual], gr = P().gratis;
                    // nada escolhido: a barra mostra a sugestão (ancoragem) em vez de R$ 0,00
                    host.querySelector('[data-v="rot"]').textContent = t ? 'Seu plano' : 'Recomendado';
                    host.querySelector('[data-v="det"]').textContent = t ? M.resumo(e.c, e.g, e.crm, e.site, e.k) : 'Site' + (gr && ativo('cartao') ? ' + ' + gr + ' cartões grátis' : '');
                    host.querySelector('[data-v="total"]').textContent = M.brl(t || P().site);
                    host.querySelector('[data-v="parc"]').textContent = nParc() > 1 ? parc(t || P().site) : '';
                    host.classList.toggle('wz-sugestao', !t);
                    if (!p || p.tipo === 'resumo') return;
                    if (p.tipo === 'extras') {
                        extrasAtivos().forEach(function (x) {
                            if (x.tipo === 'tog') { var sw = corpo.querySelector('[data-c="' + x.campo + '"]'); if (sw) sw.setAttribute('aria-checked', IN[x.campo].checked ? 'true' : 'false'); return; }
                            var q = M.val(IN[x.campo]), b = corpo.querySelector('[data-q="' + x.campo + '"]');
                            if (b) b.textContent = q;
                            var menos = corpo.querySelector('[data-a="menos"][data-c="' + x.campo + '"]'); if (menos) menos.disabled = q <= 0;
                        });
                        var algum = e.k || e.g || e.crm;
                        v('prox').innerHTML = (algum ? 'Ver meu plano' : 'Agora não, ver meu plano') + ' <i class="ph-bold ph-arrow-right" aria-hidden="true"></i>';
                        v('prox').classList.toggle('wz-pri-leve', !algum);
                        return;
                    }
                    v('preco').innerHTML = p.preco();
                    if (p.tipo === 'sn') {
                        var on = IN[p.campo].checked, sim = corpo.querySelector('[data-a="sim"]');
                        sim.classList.toggle('on', on); sim.setAttribute('aria-pressed', on ? 'true' : 'false');
                        return;
                    }
                    var q = M.val(IN[p.campo]), nota = '';
                    v('qtd').textContent = q; v('un').textContent = q === 1 ? p.um : p.varios;
                    corpo.querySelector('[data-a="menos"]').disabled = q <= 0;
                    corpo.querySelectorAll('[data-a="chip"]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-n') === q); });
                    if (p.id === 'cartao' && e.site && gr) {
                        if (!q) nota = 'Você tem direito a ' + gr + ' cartões grátis com o site';
                        else if (q <= gr) nota = '<i class="ph-fill ph-gift" aria-hidden="true"></i> ' + (q === 1 ? 'Este cartão sai' : 'Estes cartões saem') + ' de graça com o seu site';
                        else nota = '<i class="ph-fill ph-gift" aria-hidden="true"></i> ' + gr + ' grátis + ' + plural(q - gr, 'adicional', 'adicionais') + ' por ' + M.brl((q - gr) * P().cartao);
                    } else if (q) nota = plural(q, p.um, p.varios) + ' por ' + M.brl(q * P()[p.campo]);
                    v('nota').innerHTML = nota;
                    v('prox').innerHTML = (q ? 'Continuar com ' + plural(q, p.um, p.varios) : 'Não quero, continuar') + ' <i class="ph-bold ph-arrow-right" aria-hidden="true"></i>';
                    v('prox').classList.toggle('wz-pri-leve', !q);
                }

                function vai(i) {
                    var ps = passos();
                    i = Math.max(0, Math.min(ps.length - 1, i));
                    dir = i >= atual ? 1 : -1; atual = i; render();
                    var top = host.getBoundingClientRect().top;
                    if (top < 40 || top > innerHeight * .45) window.scrollTo({top: scrollY + top - 80, behavior: reduz ? 'auto' : 'smooth'});
                }
                function presente(btn) {
                    try { if (window.saturnoFesta) window.saturnoFesta(btn); } catch (err) {}
                    // aviso discreto na parte de baixo da tela
                    var velho = document.querySelector('.wz-toast'); if (velho) velho.remove();
                    var t = document.createElement('div');
                    t.className = 'wz-toast'; t.setAttribute('role', 'status');
                    t.innerHTML = '<i class="ph-fill ph-gift" aria-hidden="true"></i><span><b>' +
                        plural(P().gratis, 'cartão grátis', 'cartões grátis') + '</b> no seu plano</span>';
                    document.body.appendChild(t);
                    setTimeout(function () { t.remove(); }, 3000);
                }

                host.addEventListener('click', function (ev) {
                    var b = ev.target.closest('[data-a]');
                    if (!b || !host.contains(b)) return;
                    var a = b.getAttribute('data-a'), p = passos()[atual];
                    if (a === 'volta') return vai(atual - 1);
                    if (a === 'ir') return vai(+b.getAttribute('data-i'));
                    if (a === 'resumo') return vai(passos().length - 1);
                    if (a === 'reinicia') return vai(0);
                    if (a === 'link') { var e0 = est(); try { sessionStorage.setItem('saturno_pedido', JSON.stringify({c: e0.c, g: e0.g, k: e0.k, crm: e0.crm, s: e0.site})); } catch (err) {} return; }
                    if (a === 'pedir') { if (total()) $('sp-pedir').click(); return; }
                    if (a === 'sim' || a === 'nao') {
                        var quer = a === 'sim', antes = IN[p.campo].checked;
                        IN[p.campo].checked = quer;
                        if (p.campo === 'site' && antes !== quer) M.ajustaCartoes(IN.cartao, quer);
                        M.atualiza(true);
                        if (p.campo === 'site' && quer && !antes && P().gratis) {
                            b.disabled = true; presente(b);
                            return setTimeout(function () { vai(atual + 1); }, reduz ? 700 : 1800);
                        }
                        return setTimeout(function () { vai(atual + 1); }, 220);
                    }
                    if (a === 'prox') return vai(atual + 1);
                    var campo = b.getAttribute('data-c') || (p && p.campo);
                    if (!campo || !IN[campo]) return;
                    var inp = IN[campo];
                    if (a === 'tog') { inp.checked = !inp.checked; M.atualiza(true); return; }
                    if (a === 'mais') inp.value = M.val(inp) + 1;
                    if (a === 'menos') inp.value = M.val(inp) - 1;
                    if (a === 'chip') inp.value = +b.getAttribute('data-n');
                    inp.value = M.val(inp);
                    M.atualiza(true);
                    var num = b.getAttribute('data-c') ? corpo.querySelector('[data-q="' + campo + '"]') : v('qtd');
                    if (num && !reduz) { num.classList.remove('pulo'); void num.offsetWidth; num.classList.add('pulo'); }
                });
                // voltou da página do CRM com um pedido salvo: já mostra o resumo
                if (total()) atual = passos().length - 1;
                render();

                // "Monte Seu Plano" mais abaixo: um botão que leva ao configurador do topo, mostrando o plano em andamento
                var ir = document.querySelector('[data-wz-ir]');
                function pintaIr() {
                    if (!ir) return;
                    var t = total(), e = est();
                    ir.querySelector('[data-ir-tx]').textContent = t ? 'Seu plano: ' + M.resumo(e.c, e.g, e.crm, e.site, e.k) + ' · ' + M.brl(t) : 'Três escolhas rápidas, com ajuda em cada uma. Leva menos de um minuto.';
                    ir.querySelector('[data-ir-btn]').textContent = t ? 'Continuar meu plano' : 'Montar meu plano';
                }
                if (ir) ir.querySelector('[data-ir-btn]').addEventListener('click', function (ev) {
                    ev.preventDefault();
                    var top = host.getBoundingClientRect().top + scrollY - 80;
                    window.scrollTo({top: top, behavior: reduz ? 'auto' : 'smooth'});
                });
                pintaIr();
                document.addEventListener('saturno-plano', function () { var p = passos()[atual]; if (p && p.tipo === 'resumo') render(); else atualiza(); pintaIr(); });
                document.addEventListener('saturno-cfg', function () { render(); pintaIr(); });
            })();

            })();

        // --- 5. COMO FUNCIONA NA PRÁTICA: mesma cena do tapreview.html, com os cartões do portfólio ---
        // Cada cartão ocupa um trecho da rolagem. Dentro do trecho dele (t de 0 a 1):
        //   0.00–0.40  cartão sobe (em 3D) do canto de baixo até encostar no topo do celular
        //   0.40–0.48  toque: ondas NFC + clarão na tela
        //   0.46–0.58  tela de bloqueio dá lugar ao site do cliente; cartão se afasta
        //   0.58–0.80  site fica na tela (legenda com o nome do cliente)
        //   0.80–1.00  cartão sai de cena; no começo do próximo trecho o site volta ao bloqueio
        // O último cartão não sai: a cena termina com o site dele aberto.
        (function () {
            // funcs: botões em destaque depois que o site abre, um por vez conforme a pessoa rola.
            // r = [esquerda, topo, direita, base] em % do print do site; ar = largura/altura do print.
            var TODOS_PROJETOS = [
                { name: "Comfort Transport's", card: 'cartoes/3.webp', site: 'img/mockup-comfort.webp', ar: 740 / 1600,
                    tema: { tc: '#f7b928', tc2: '#d97706', tbg1: 'rgba(26,31,44,.95)', tbg2: 'rgba(11,13,21,.96)', ttx: '#ffffff', tdesc: '#d8cfb6' }, funcs: [
                    { r: [70.5, 6.7, 96.3, 11.5], ic: 'ph-translate', t: 'Site em 3 idiomas', d: 'Português, inglês e espanhol: perfeito para atender turistas.' },
                    { r: [34.5, 37.1, 65.5, 40.5], ic: 'ph-user-plus', t: 'Salvar contato', d: 'O cliente salva o seu número na agenda com um toque.' },
                    { r: [1.5, 47.9, 98.5, 57.5], ic: 'ph-car-profile', t: 'Solicitar corrida', d: 'Botão principal: o pedido chega pronto no seu WhatsApp, na hora.' },
                    { r: [3.5, 58.2, 96.5, 85.2], ic: 'ph-list-bullets', t: 'Todos os serviços', d: 'Agendamento, transfer para o aeroporto e transporte corporativo, cada um com seu botão.' },
                    { r: [82, 81.1, 95.5, 87.4], ic: 'ph-whatsapp-logo', t: 'WhatsApp sempre à mão', d: 'Botão flutuante acompanha o cliente em toda a página.' }
                ]},
                { name: 'Terapya Bar', card: 'cartoes/terapya.webp', site: 'img/mockup-terapya.webp', ar: 740 / 1600,
                    tema: { tc: '#ff3b3b', tc2: '#9f0b1a', tbg1: 'rgba(40,6,10,.95)', tbg2: 'rgba(14,3,5,.96)', ttx: '#ffffff', tdesc: '#f1c3c6' }, funcs: [
                    { r: [20, 92.6, 40.8, 99.4], ic: 'ph-map-pin', t: 'Como chegar', d: 'Um toque abre a rota até o bar no mapa do celular.' },
                    { r: [42.4, 90.2, 57.6, 99.4], ic: 'ph-martini', t: 'Cardápio na mão', d: 'Chapas, picanhas e drinks autorais, com fotos, num botão em destaque.' },
                    { r: [61.2, 92.6, 78, 99.4], ic: 'ph-whatsapp-logo', t: 'Reserva pelo WhatsApp', d: 'O cliente reserva a mesa e a mensagem já chega pronta no seu WhatsApp.' }
                ]},
                { name: 'PorElas Sem Glúten', card: 'cartoes/8.webp', site: 'img/mockup-por-elas.webp', ar: 740 / 1600,
                    tema: { tc: '#c8684a', tc2: '#7a3f28', tbg1: 'rgba(252,247,240,.97)', tbg2: 'rgba(240,230,215,.97)', ttx: '#3a2a22', tdesc: '#6b5a4e' }, funcs: [
                    { r: [88.6, 7.2, 98.2, 11.7], ic: 'ph-list', t: 'Menu completo', d: 'Cardápio, encomendas e contato organizados em um só lugar.' },
                    { r: [7, 18.6, 97, 55.5], ic: 'ph-cake', t: 'Fotos que vendem', d: 'Seus produtos em destaque, com a cara da sua marca.' },
                    { r: [27.5, 57.6, 72.5, 62.4], ic: 'ph-seal-check', t: 'Diferenciais em destaque', d: 'Selos mostram o que torna o seu produto único.' }
                ]},
                { name: 'Vênus Distribuidora', card: 'cartoes/venus.webp', site: 'img/mockup-venus.webp', ar: 740 / 1600,
                    tema: { tc: '#e8247f', tc2: '#f28c1a', tbg1: 'rgba(24,8,22,.95)', tbg2: 'rgba(6,3,8,.96)', ttx: '#ffffff', tdesc: '#e9cadb' }, funcs: [
                    { r: [13.5, 60.2, 86.5, 66.3], ic: 'ph-handshake', t: 'Loja no Mercado Livre', d: 'Leva o cliente direto para a sua loja oficial.' },
                    { r: [13.5, 67.5, 86.5, 73.6], ic: 'ph-shopping-bag', t: 'Loja na Shopee', d: 'Mais um canal de venda a um toque de distância.' },
                    { r: [13.5, 74.8, 86.5, 81], ic: 'ph-tiktok-logo', t: 'TikTok Shop', d: 'Novidade em destaque com selo para chamar atenção.' },
                    { r: [5, 82.3, 95, 84.9], ic: 'ph-star', t: 'Prova social', d: 'Nota e número de vendas passam confiança antes da compra.' }
                ]},
                { name: 'Maia Produtor', card: 'cartoes/maia.webp', site: 'img/mockup-maia.webp', ar: 592 / 1280,
                    tema: { tc: '#ff2d55', tc2: '#9f0b25', tbg1: 'rgba(42,6,14,.94)', tbg2: 'rgba(14,3,6,.96)', ttx: '#ffffff', tdesc: '#f3c1c9' }, funcs: [
                    { r: [34.3, 35.8, 65.7, 38.8], ic: 'ph-user-plus', t: 'Salvar contato', d: 'Seus dados vão para a agenda do celular do cliente com 1 toque.' },
                    { r: [3.7, 45.3, 96.3, 56.4], ic: 'ph-calendar-star', t: 'Próximo evento em destaque', d: 'Um banner chamativo leva o cliente direto a garantir presença no próximo evento.' },
                    { r: [3.7, 60.9, 96.3, 68.8], ic: 'ph-calendar-check', t: 'Agenda de eventos', d: 'Mostra onde e quando você vai estar nas próximas semanas.' },
                    { r: [3.7, 70.5, 96.3, 78.4], ic: 'ph-bus', t: 'Excursões', d: 'As excursões disponíveis ficam a um toque, com todos os detalhes.' },
                    { r: [3.7, 80.2, 96.3, 88.1], ic: 'ph-t-shirt', t: 'Maia Wear', d: 'A marca de roupas ganha uma vitrine própria dentro do site.' }
                ]},
                { name: 'Botânico Chocolateria', card: 'cartoes/botanico.webp', site: 'img/mockup-botanico.webp', ar: 740 / 1600,
                    tema: { tc: '#e3c27a', tc2: '#8a6a2a', tbg1: 'rgba(14,40,26,.95)', tbg2: 'rgba(5,18,11,.96)', ttx: '#ffffff', tdesc: '#d3e2cc' }, funcs: [
                    { r: [15, 13.5, 85, 22], ic: 'ph-crown-simple', t: 'Marca em destaque', d: 'A identidade da chocolateria abre a página com elegância, logo no primeiro olhar.' },
                    { r: [8, 23.6, 92, 27.4], ic: 'ph-sparkle', t: 'Site que entra no clima', d: 'Decoração de Natal e mensagens da época: a vitrine muda com as datas especiais.' },
                    { r: [0, 37.4, 64.5, 51.6], ic: 'ph-chat-circle-dots', t: 'Mascote que conversa', d: 'O Papai Noel recebe o cliente com mensagens que mudam e deixam a visita divertida.' },
                    { r: [5.4, 39.6, 94.6, 59.1], ic: 'ph-map-pin', t: 'Escolha a sua unidade', d: 'Ouro Preto e Lavras Novas, cada uma com cardápio, pedido no WhatsApp e rota até a loja.' },
                    { r: [37.5, 84.6, 62.5, 87.6], ic: 'ph-instagram-logo', t: 'Instagram a um toque', d: 'O cliente já segue a Botânico e acompanha as novidades.' }
                ]},
                // 6: chaveiro Instagram abre o perfil da Saturno (print real do perfil @saturnonfc)
                { name: 'Chaveiro Instagram', card: 'chaveiro-nfc-sem-fundo.webp', cw: 251, ch: 456, cls: 'tc-chav', obj: 'o chaveiro',
                    alt: 'Chaveiro NFC Instagram', lockTxt: 'Aproxime o Chaveiro', cap1: 'Chaveiro Instagram', cap2: 'Perfil aberto em segundos', verFunc: 'Role para ver o perfil',
                    tema: { tc: '#e1306c', tc2: '#833ab4', tbg1: 'rgba(40,8,30,.95)', tbg2: 'rgba(12,4,12,.96)', ttx: '#ffffff', tdesc: '#ecc9dc' },
                    site: 'img/mockup-instagram.webp', ar: 740 / 1600,
                    funcs: [
                    { r: [3.8, 31.3, 45, 34.6], ic: 'ph-user-plus', t: 'Seguir com 1 toque', d: 'Aproximou o chaveiro, o perfil abre e o cliente já vira seguidor na hora.' },
                    { r: [28, 14.7, 90, 18.8], ic: 'ph-users-three', t: 'Mais seguidores', d: 'Cada toque do chaveiro é um novo seguidor para a sua empresa, sem precisar procurar o @.' },
                    { r: [3.4, 21.4, 91, 29.6], ic: 'ph-link', t: 'Bio e link do site', d: 'O cliente conhece o que você faz e chega ao seu site direto pela bio.' },
                    { r: [46.4, 31.3, 87.6, 34.6], ic: 'ph-paper-plane-tilt', t: 'Mensagem no Direct', d: 'Um toque e o cliente já conversa com a sua empresa pelo Instagram.' },
                    { r: [0.8, 41.2, 99.2, 81.4], ic: 'ph-squares-four', t: 'Seu feed como vitrine', d: 'Os posts mostram seus trabalhos e convencem antes mesmo do primeiro contato.' }
                ]},
                // 7: tag Google abre a avaliação da empresa (tela em HTML)
                { name: 'Tag Avaliação Google', card: 'img/tapreview-card.webp', cw: 535, ch: 765, cls: 'tc-tag', obj: 'a tag',
                    alt: 'Tag NFC de avaliação do Google', lockTxt: 'Aproxime a Tag Google', cap1: 'Tag Google', cap2: 'Avaliação aberta em segundos', verFunc: 'Role para ver a avaliação',
                    tema: { tc: '#4285f4', tc2: '#1a56c4', tbg1: 'rgba(10,22,48,.95)', tbg2: 'rgba(4,8,20,.96)', ttx: '#ffffff', tdesc: '#c8d6f0' },
                    tela: '<div class="tela tela-g">' +
                        '<div class="tela-st"><span>9:41</span><span><i class="ph-fill ph-cell-signal-full"></i><i class="ph ph-wifi-high"></i><i class="ph-fill ph-battery-full"></i></span></div>' +
                        '<div class="gr-top"><i class="ph ph-x"></i><b><span class="gr-g1">G</span><span class="gr-g2">o</span><span class="gr-g3">o</span><span class="gr-g1">g</span><span class="gr-g4">l</span><span class="gr-g2">e</span></b></div>' +
                        '<div class="gr-emp"><i class="ph-fill ph-storefront"></i><span><b>Sua Empresa</b><small>Avalie este lugar</small></span></div>' +
                        '<div class="gr-estrelas" data-spot="0"><i class="ph ph-star"></i><i class="ph ph-star"></i><i class="ph ph-star"></i><i class="ph ph-star"></i><i class="ph ph-star"></i>' +
                            '<i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i><i class="ph-fill ph-star"></i></div>' +
                        '<p class="gr-nota"></p>' +
                        '<div class="gr-txt" data-spot="1"></div>' +
                        '<span class="gr-foto" data-spot="2"><i class="ph ph-camera"></i>Adicionar fotos</span>' +
                        '<div class="gr-acoes"><span>Cancelar</span><span class="pub" data-spot="3">Postar</span></div></div>',
                    funcs: [
                    { sel: '[data-spot="0"]', ic: 'ph-star', t: 'Avaliação já aberta', d: 'Sem procurar a empresa no Google: o cliente aproxima e só escolhe as estrelas.' },
                    { sel: '[data-spot="1"]', ic: 'ph-chat-text', t: 'Comentário na hora', d: 'Com a experiência fresca, o cliente escreve um elogio que convence quem pesquisa depois.' },
                    { sel: '[data-spot="2"]', ic: 'ph-camera', t: 'Fotos do cliente', d: 'Fotos reais na avaliação deixam o seu perfil no Google ainda mais confiável.' },
                    { sel: '[data-spot="3"]', ic: 'ph-paper-plane-right', t: 'Publicado em segundos', d: 'Mais avaliações, nota mais alta e mais destaque nas buscas e no Maps.' }
                ]}
            ];
            var SEG_VH = 55;   // quanto rolar (em vh) para cada cartão
            var FEAT = 0.4;    // rolagem extra para cada função em destaque (em "cartões": 0.4 x 55vh ≈ 22vh)
            var ABRE = 0.58;   // ponto do trecho do cartão em que o site já está aberto (começa o tour)

            // Uma cena por projeto: a de #tap-scene (seção "Como funciona na prática") e as que
            // ficam espalhadas pela página (.tap-scene[data-projeto]), todas a partir do mesmo molde.
            var molde = document.getElementById('tap-scene');
            if (!molde) return;
            var MOLDE_HTML = molde.innerHTML;
            var emTour = [];
            // Altura das cenas em px a partir de uma altura de tela "travada": no celular (e nos
            // navegadores do Instagram/Facebook) a barra de endereço aparece e some ao rolar e
            // muda a altura da tela; se as cenas acompanhassem, a página inteira pularia sozinha.
            // Só recalcula quando a largura muda (girar o celular).
            var vhFixo = window.innerHeight, larguraFixa = window.innerWidth, alturas = [];
            function aplicaAltura(el, n) { el.style.height = Math.round(n * vhFixo / 100) + 'px'; }
            window.addEventListener('resize', function () {
                if (window.innerWidth === larguraFixa) return;
                larguraFixa = window.innerWidth; vhFixo = window.innerHeight;
                alturas.forEach(function (a) { aplicaAltura(a[0], a[1]); });
            });
            // cada cena só é montada quando chega perto da tela; a altura já fica reservada
            // desde o início para a página não pular quando ela é montada
            var ioCena = 'IntersectionObserver' in window ? new IntersectionObserver(function (itens) {
                itens.forEach(function (it) {
                    if (!it.isIntersecting) return;
                    ioCena.unobserve(it.target);
                    if (it.target.__monta) { var f = it.target.__monta; it.target.__monta = null; f(); }
                });
            }, { rootMargin: '150% 0px' }) : null;
            [molde].concat([].slice.call(document.querySelectorAll('.tap-scene[data-projeto]:not(#tap-scene)'))).forEach(function (cena, idx) {
                var pr = TODOS_PROJETOS[+cena.getAttribute('data-projeto') || 0];
                if (!pr) return;
                if (cena.hasAttribute('data-oculta')) return;   // cena escondida: não monta
                alturas.push([cena, 100 + (1 + pr.funcs.length * FEAT) * SEG_VH]);
                aplicaAltura(cena, alturas[alturas.length - 1][1]);
                var monta = function () {
                    if (cena !== molde) cena.innerHTML = MOLDE_HTML;
                    montaCena(cena, [pr], idx);
                };
                if (ioCena) { cena.__monta = monta; ioCena.observe(cena); } else monta();
            });

            function montaCena(scene, PRATICA_PROJECTS, cenaIdx) {
            // A cena só anda quando a pessoa rola, então roda mesmo com "reduzir movimento"
            // ativo (no Windows, efeitos de animação desligados faziam ela ficar parada no PC).
            var stage = scene.querySelector('.tap-stage');
            var phone = scene.querySelector('.ip17');
            var screen = scene.querySelector('.ip-screen');
            var flash = scene.querySelector('.ip-flash');
            var lock = scene.querySelector('.ip-lock');
            var status = scene.querySelector('.ip-status');
            var hint = scene.querySelector('.tap-hint');
            var ripples = scene.querySelectorAll('.tap-ripple');
            var caption = scene.querySelector('.tap-caption');
            var capName = scene.querySelector('.tap-name');
            var capCount = scene.querySelector('.tap-count');
            var N = PRATICA_PROJECTS.length;

            // peso de cada cartão na rolagem: 1 trecho + uma parada por função
            var W = [], START = [], WT = 0;
            PRATICA_PROJECTS.forEach(function (pr, k) { W[k] = 1 + pr.funcs.length * FEAT; START[k] = WT; WT += W[k]; });

            // cartão explicativo da função em destaque (ao lado do celular no PC, embaixo no celular)
            var func = document.createElement('div');
            func.className = 'tap-func';
            func.setAttribute('aria-live', 'polite');
            func.innerHTML = '<div class="tf-top"><span class="tf-n"></span><span class="tf-dots"></span></div>' +
                '<div class="tf-tit"><span class="tf-ic"><i class="ph"></i></span><b></b></div><p class="tf-desc"></p>' +
                '<p class="tf-next"></p>';
            stage.appendChild(func);
            var fN = func.querySelector('.tf-n'), fDots = func.querySelector('.tf-dots'), fIc = func.querySelector('.tf-ic i'),
                fT = func.querySelector('.tf-tit b'), fD = func.querySelector('.tf-desc'), fNext = func.querySelector('.tf-next');

            // monta os cartões e as telas dos sites
            var cards = [], glares = [], sites = [], tours = [], spots = [];
            PRATICA_PROJECTS.forEach(function (pr) {
                var site = document.createElement('div');
                site.className = 'ip-site' + (pr.tela ? ' ip-html' : '');
                site.innerHTML = (pr.tela || '<img src="' + pr.site + '" alt="" loading="lazy" decoding="async">') +
                    '<div class="ip-tour"><span class="ip-spot"><i class="ph-fill ph-hand-pointing ip-dedo"></i></span></div>';
                screen.insertBefore(site, flash);
                sites.push(site);
                tours.push(site.querySelector('.ip-tour'));
                spots.push(site.querySelector('.ip-spot'));

                var card = document.createElement('div');
                card.className = 'tap-card-wrap' + (pr.cls ? ' ' + pr.cls : '');
                card.innerHTML = '<img src="' + pr.card + '" alt="' + (pr.alt || 'Cartão NFC ' + pr.name) + '" width="' + (pr.cw || 1011) + '" height="' + (pr.ch || 638) + '" loading="lazy" decoding="async"><div class="tap-glare" aria-hidden="true"></div>';
                stage.insertBefore(card, caption);
                cards.push(card);
                glares.push(card.querySelector('.tap-glare'));
            });

            // data de hoje na tela de bloqueio (ex.: "quinta-feira, 1 de outubro")
            try { scene.querySelector('.ip-lock .d').textContent = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) {}
            // textos próprios de chaveiro/tag (tela de bloqueio e legenda)
            var pr0 = PRATICA_PROJECTS[0];
            if (pr0.lockTxt) scene.querySelector('.ip-lock .nfc').innerHTML = '<i class="ph ph-wifi-high"></i>' + pr0.lockTxt;
            if (pr0.cap2) scene.querySelector('.tap-caption p:last-child').textContent = pr0.cap2;
            var OBJ = pr0.obj || 'o cartão';

            var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
            var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
            var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
            var easeInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
            var lerp = function (a, b, t) { return a + (b - a) * t; };

            function setCaption(i) {
                capName.textContent = PRATICA_PROJECTS[i].name;
                capCount.textContent = N > 1 ? (i + 1) + '/' + N : (PRATICA_PROJECTS[i].cap1 || 'Projeto real');
            }

            // altura já definida (em px estáveis) por aplicaAltura antes de montar a cena
            var ticking = false, feita = false;
            var captionIndex = -1;

            // a camada do tour fica exatamente em cima do print (que aparece inteiro, alinhado ao topo)
            function layoutTours() {
                var sw = screen.clientWidth, sh = screen.clientHeight;
                spotIdx = [];
                PRATICA_PROJECTS.forEach(function (pr, k) {
                    var w = sw, h = pr.tela ? sh : sw / pr.ar;
                    if (h > sh) { h = sh; w = sh * pr.ar; }
                    tours[k].style.width = w + 'px'; tours[k].style.height = h + 'px';
                    tours[k].style.left = ((sw - w) / 2) + 'px';
                });
            }
            var spotIdx = [];
            function moveSpot(k, i) {
                if (spotIdx[k] === i) return;
                spotIdx[k] = i;
                var f = PRATICA_PROJECTS[k].funcs[i], q = f.r, pad = 0.8;
                if (f.sel) {
                    // tela em HTML: o destaque segue o elemento (posição sem os transforms da cena)
                    var el = sites[k].querySelector(f.sel), x = 0, y = 0, n = el;
                    while (n && n !== sites[k]) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
                    var m = 3;
                    spots[k].style.left = (x - m) + 'px'; spots[k].style.top = (y - m) + 'px';
                    spots[k].style.width = (el.offsetWidth + m * 2) + 'px'; spots[k].style.height = (el.offsetHeight + m * 2) + 'px';
                    sites[k].querySelector('.tela').setAttribute('data-f', i);
                    return;
                }
                spots[k].style.left = (q[0] - pad) + '%';
                spots[k].style.top = (q[1] - pad * 0.5) + '%';
                spots[k].style.width = (q[2] - q[0] + pad * 2) + '%';
                spots[k].style.height = (q[3] - q[1] + pad) + '%';
            }
            var funcKey = '';
            function setFunc(k, i) {
                var key = k + '-' + i;
                if (key === funcKey) return;
                funcKey = key;
                var pr = PRATICA_PROJECTS[k], f = pr.funcs[i], F = pr.funcs.length;
                fN.textContent = 'Função ' + (i + 1) + '/' + F + ' · ' + pr.name;
                fDots.innerHTML = pr.funcs.map(function (x, j) { return '<i class="' + (j === i ? 'on' : (j < i ? 'ok' : '')) + '"></i>'; }).join('');
                fIc.className = 'ph ' + f.ic;
                fT.textContent = f.t;
                fD.textContent = f.d;
                fNext.innerHTML = i < F - 1 ? 'Role para ver a próxima função <i class="ph ph-caret-down"></i>'
                    : (k < N - 1 ? 'Role para aproximar o próximo cartão <i class="ph ph-caret-down"></i>' : 'Essa é a experiência do seu cliente');
                func.classList.remove('troca'); void func.offsetWidth; func.classList.add('troca');
            }
            // cores do tour = cores do cliente cujo cartão está em cena
            var temaAtual = -1;
            function setTema(k) {
                if (k === temaAtual) return;
                temaAtual = k;
                var t = PRATICA_PROJECTS[k].tema;
                Object.keys(t).forEach(function (n) { scene.style.setProperty('--' + n, t[n]); });
            }
            var hintTxt = '';
            function setHint(txt, seta) {
                var h = txt + (seta ? ' <i class="ph ph-caret-down"></i>' : '');
                if (h === hintTxt) return;
                hintTxt = h; hint.innerHTML = h;
            }

            function render() {
                ticking = false;
                var r = scene.getBoundingClientRect();
                if (feita && (r.bottom < -window.innerHeight || r.top > window.innerHeight * 2)) return;
                feita = true;
                var total = scene.offsetHeight - window.innerHeight;
                var p = clamp(-r.top / total, 0, 1);
                var P = p * WT;                      // progresso em "cartões" (cada função conta FEAT)
                var vh = window.innerHeight;
                var ph = phone.offsetHeight, pw = phone.offsetWidth;


                // celular: leve entrada e inclinação 3D que se endireita ao receber o primeiro toque
                var settle = easeOut(seg(P, 0, 0.4));
                var phoneBase = 'rotateY(' + lerp(-14, 0, settle).toFixed(2) + 'deg) rotateX(' + lerp(8, 0, settle).toFixed(2) + 'deg) translateY(' + lerp(16, 0, settle).toFixed(1) + 'px)';

                var contactX = -pw * 0.05, contactY = -ph * 0.3;     // ponto de contato (parte de cima do celular)
                var startX = -pw * 0.75, startY = vh * 0.55;
                var restX = -pw * 0.6, restY = ph * 0.3;
                var exitX = restX - pw * 0.7, exitY = restY + vh * 0.25;

                var tapped = false, flashO = 0, siteMax = 0, siteIdx = -1;
                var tourK = -1, tourI = 0, tourO = 0, atual = 0, atualU = 0;

                for (var k = 0; k < N; k++) {
                    // u: quanto já rolou dentro do trecho deste cartão. Depois que o site abre (ABRE),
                    // a animação "segura" enquanto as funções são mostradas uma a uma.
                    var F = PRATICA_PROJECTS[k].funcs.length, L = F * FEAT;
                    var u = clamp(P - START[k], 0, W[k]);
                    if (P >= START[k]) { atual = k; atualU = u; }
                    var t, fp = -1;
                    if (u <= ABRE) t = u;
                    else if (u <= ABRE + L) { t = ABRE; fp = (u - ABRE) / FEAT; }
                    else t = u - L;
                    if (fp >= 0 && P < START[k] + W[k]) {
                        tourK = k; tourI = Math.min(F - 1, Math.floor(fp));
                        tourO = Math.min(seg(fp, 0, 0.18), 1 - seg(fp, F - 0.12, F));
                    }
                    var isLast = k === N - 1;
                    var card = cards[k];

                    // cartão: sobe até encostar no topo do celular, se afasta e depois sai
                    var go = easeInOut(seg(t, 0, 0.4));
                    var back = easeOut(seg(t, 0.46, 0.62));
                    var out = isLast ? 0 : easeInOut(seg(t, 0.8, 1));
                    var x = lerp(lerp(lerp(startX, contactX, go), restX, back), exitX, out);
                    var y = lerp(lerp(lerp(startY, contactY, go), restY, back), exitY, out);
                    var rot = lerp(lerp(lerp(-28, -6, go), -12, back), -24, out);
                    var rx = lerp(lerp(55, 18, go), 0, back);
                    var ry = lerp(lerp(25, -10, go), 0, back);
                    var sc = lerp(lerp(1.15, 0.8, go), 0.85, back);
                    var tap = Math.sin(seg(t, 0.4, 0.48) * Math.PI) * 8;   // encostado
                    var op = seg(t, 0, 0.06) * (1 - seg(t, 0.85, 1) * (isLast ? 0 : 1));
                    if (op <= 0) { card.style.opacity = 0; card.style.visibility = 'hidden'; }
                    else {
                        card.style.visibility = 'visible';
                        card.style.transform = 'translate(-50%, -50%) translate(' + x.toFixed(1) + 'px,' + (y - tap).toFixed(1) + 'px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
                        card.style.opacity = op.toFixed(3);
                        card.style.filter = 'drop-shadow(0 30px 40px rgba(0,0,0,0.6)) drop-shadow(0 0 26px ' + (PRATICA_PROJECTS[k].cls ? PRATICA_PROJECTS[k].tema.tc + '66' : 'rgba(239,68,68,0.35)') + ')';
                        card.style.zIndex = t < 0.44 ? 4 : 2;               // depois do toque fica atrás do celular
                        glares[k].style.setProperty('--glare', lerp(110, -10, seg(t, 0.05, 0.5)).toFixed(1) + '%');
                    }

                    // toque: ondas + clarão
                    if (t >= 0.42 && t < 0.95) tapped = true;
                    flashO = Math.max(flashO, Math.sin(seg(t, 0.41, 0.52) * Math.PI) * 0.95);

                    // tela: bloqueio -> site; quando o próximo cartão começa a subir, volta ao bloqueio
                    var g = easeOut(seg(t, 0.46, 0.58));
                    if (!isLast) g *= 1 - easeOut(seg(P - START[k + 1], 0, 0.15));
                    sites[k].style.opacity = g.toFixed(3);
                    sites[k].style.transform = 'translateY(' + lerp(12, 0, easeOut(seg(t, 0.46, 0.58))).toFixed(2) + '%)';
                    if (g > siteMax) { siteMax = g; siteIdx = k; }
                }

                ripples.forEach(function (rp) { rp.style.left = 'calc(50% + ' + contactX + 'px)'; rp.style.top = 'calc(50% + ' + contactY + 'px)'; });
                scene.classList.toggle('tapped', tapped);
                flash.style.opacity = flashO.toFixed(3);
                lock.style.opacity = (1 - siteMax).toFixed(3);
                status.style.opacity = (1 - siteMax).toFixed(3);     // os prints dos sites já trazem a barra de status

                // tour: destaca a função atual dentro da tela e mostra o cartão explicativo
                for (var j = 0; j < N; j++) {
                    var o = j === tourK ? tourO : 0;
                    tours[j].style.opacity = o.toFixed(3);
                }
                if (tourK >= 0) { moveSpot(tourK, tourI); setFunc(tourK, tourI); }
                func.style.opacity = tourO.toFixed(3);
                func.style.visibility = tourO > 0.01 ? 'visible' : 'hidden';
                scene.classList.toggle('touring', tourO > 0.5);
                // no celular o cartão explicativo fica embaixo: o celular sobe e diminui um pouco
                // para nenhum botão ficar escondido, e o botão flutuante do WhatsApp some
                var mob = window.innerWidth < 768;
                // (posição de layout, sem o transform, para não "brigar" com o próprio movimento)
                var sobe = 0;
                if (mob) {
                    var fundo = phone.offsetTop + ph * 0.95;                 // base do celular já com a redução de 10%
                    sobe = tourO * Math.max(0, fundo - (stage.clientHeight - func.offsetHeight - 26));
                }
                phone.style.transform = phoneBase + (mob ? ' translateY(' + (-sobe).toFixed(1) + 'px) scale(' + (1 - tourO * 0.1).toFixed(3) + ')' : '');
                emTour[cenaIdx] = mob && tourO > 0.05;   // várias cenas: o botão do WhatsApp some se qualquer uma estiver no tour
                document.body.classList.toggle('tour-on', emTour.some(Boolean));

                // instrução no topo: o que fazer agora (nas cores do cliente da vez)
                setTema(tourK >= 0 ? tourK : atual);
                var Fa = PRATICA_PROJECTS[atual].funcs.length;
                if (atualU < ABRE) setHint(atual === 0 ? 'Role para aproximar ' + OBJ : 'Aproximando o próximo cartão', true);
                else if (atualU <= ABRE + Fa * FEAT) setHint(PRATICA_PROJECTS[atual].verFunc || 'Role para ver cada função do site', true);
                else if (atual < N - 1) setHint('Role para aproximar o próximo cartão', true);
                else setHint('Pronto! Assim seu cliente acessa tudo', false);

                // legenda com o nome do cliente enquanto o site dele está aberto (fora do tour)
                if (siteIdx >= 0 && siteMax > 0.9 && tourO < 0.05) {
                    if (siteIdx !== captionIndex) { captionIndex = siteIdx; setCaption(siteIdx); }
                    scene.classList.add('show-caption');
                } else {
                    scene.classList.remove('show-caption');
                }
            }
            // só acompanha a rolagem enquanto a cena está perto da tela
            var perto = true;
            if ('IntersectionObserver' in window) new IntersectionObserver(function (itens) {
                perto = itens[0].isIntersecting;
                if (perto) request();
            }, { rootMargin: '100% 0px' }).observe(scene);
            function request() { if (perto && !ticking) { ticking = true; requestAnimationFrame(render); } }
            window.addEventListener('scroll', request, { passive: true });
            window.addEventListener('resize', function () { layoutTours(); request(); });
            layoutTours();
            render();
            }
        })();

        // --- 6. CARTÃO 3D INTERATIVO (Lógica Importada) ---
        // --- Cartão 3D do topo: alterna entre os cartões já produzidos (mesma animação de giro) ---
        const heroCards = [
            // primeiro, nesta ordem: Terapya, Vênus, Kidestino, PorElas (Maia e Botânico saíram)
            'cartoes/terapya.webp',
            'cartoes/venus.webp',
            'cartoes/C%C3%B3pia%20de%20C%C3%B3pia%20de%20Saturno%20NFC.png',
            'cartoes/8.webp',
            // depois, os demais cartões (JP Joias e OuroPack saíram)
            'cartoes/prime-perfumes-v2.webp',
            'cartoes/forma.webp',
            'cartoes/dddddd.webp',
            'cartoes/panoramaaa.webp',
            'cartoes/carolfariaa.webp',
            'cartoes/3.webp'
        ];
        heroCards.forEach(src => { const i = new Image(); i.src = src; });

        const cardInner = document.getElementById('card-inner-flip');
        const cardImg = document.getElementById('hero-3d-card-img');

        // --- cor predominante do cartão → "ao cliente em segundos" (nunca preto) ---
        const textoCor = document.querySelector('.text-shimmer');
        const coresCartao = {};
        function corDoCartao(src) {
            if (coresCartao[src]) return Promise.resolve(coresCartao[src]);
            return new Promise(ok => {
                const img = new Image();
                img.onload = () => {
                    let cor = '#FFB800';
                    try {
                        const c = document.createElement('canvas'), T = 48;
                        c.width = T; c.height = Math.max(1, Math.round(T * img.height / img.width));
                        const ctx = c.getContext('2d', { willReadFrequently: true });
                        ctx.drawImage(img, 0, 0, c.width, c.height);
                        const d = ctx.getImageData(0, 0, c.width, c.height).data;
                        // agrupa os pixels por matiz (36 faixas), pesando pela saturação; ignora preto, branco e cinza
                        const caixas = Array.from({ length: 36 }, () => ({ p: 0, h: 0, s: 0, l: 0 }));
                        for (let i = 0; i < d.length; i += 4) {
                            if (d[i + 3] < 128) continue;
                            const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
                            const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn;
                            if (dl < 0.12 || l < 0.12 || l > 0.94) continue;
                            const sat = dl / (1 - Math.abs(2 * l - 1));
                            let h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4;
                            h = (h * 60 + 360) % 360;
                            const k = caixas[Math.floor(h / 10) % 36], w = sat * sat;
                            k.p += w; k.h += h * w; k.s += sat * w; k.l += l * w;
                        }
                        const top = caixas.reduce((a, b) => b.p > a.p ? b : a);
                        if (top.p > 2) {
                            const h = top.h / top.p, sat = Math.max(0.6, top.s / top.p);
                            const l = Math.min(0.7, Math.max(0.58, top.l / top.p));   // sempre clara o bastante no fundo escuro
                            cor = `hsl(${h.toFixed(0)} ${(sat * 100).toFixed(0)}% ${(l * 100).toFixed(0)}%)`;
                        }
                    } catch (e) { /* imagem sem acesso: fica o dourado */ }
                    ok(coresCartao[src] = cor);
                };
                img.onerror = () => ok('#FFB800');
                img.src = src;
            });
        }
        function pintarTexto(src) {
            if (!textoCor) return;
            corDoCartao(src).then(cor => textoCor.style.setProperty('--cor-cartao', cor));
        }
        if (cardImg) pintarTexto(cardImg.getAttribute('src'));

        if (cardInner && cardImg) {
            let heroCardIndex = 0;
            // só começa a alternar quando o cartão aparece na tela (e pausa quando sai),
            // para a pessoa ver a sequência desde o primeiro cartão ao chegar na seção
            let cartaoNaTela = false, girando = null;
            function trocarCartao() {
                if (!cartaoNaTela) return;
                if (document.body.classList.contains('popup-aberto')) return;   // popup aberto: cartão parado
                // Fase 1: Inicia o giro
                cardInner.style.transition = 'transform 0.4s ease-in, filter 0.4s ease-in';
                cardInner.style.transform = 'rotateY(90deg) scale(1.05)';
                cardInner.style.filter = 'brightness(1.5)';

                setTimeout(() => {
                    // Fase 2: Ponto cego / troca a imagem do cartão
                    heroCardIndex = (heroCardIndex + 1) % heroCards.length;
                    cardImg.src = heroCards[heroCardIndex];
                    pintarTexto(heroCards[heroCardIndex]);

                    cardInner.style.transition = 'none';
                    cardInner.style.transform = 'rotateY(-90deg) scale(1.05)';

                    void cardInner.offsetWidth; // Force Reflow

                    // Fase 3: Volta até 0 graus
                    cardInner.style.transition = 'transform 0.4s ease-out, filter 0.4s ease-out';
                    cardInner.style.transform = 'rotateY(0deg) scale(1)';
                    cardInner.style.filter = 'brightness(1)';
                }, 400);
            }
            const alvoCartao = document.getElementById('card-3d-wrapper') || cardInner;
            if ('IntersectionObserver' in window) {
                new IntersectionObserver((es) => {
                    cartaoNaTela = es[0].isIntersecting;
                    if (cartaoNaTela && !girando) girando = setInterval(trocarCartao, 3000);   // 1ª troca 3 s depois de chegar
                }, { threshold: 0.5 }).observe(alvoCartao);
            } else { cartaoNaTela = true; girando = setInterval(trocarCartao, 3000); }
        }

        // --- MARQUEE DO PORTFÓLIO (mobile): pausa a animação ao tocar/segurar um card ---
        (function () {
            const wrap = document.querySelector('.marquee-portfolio-wrap');
            if (!wrap) return;
            let resumeTimer;
            function pause() { wrap.classList.add('paused'); }
            function scheduleResume() {
                clearTimeout(resumeTimer);
                resumeTimer = setTimeout(() => wrap.classList.remove('paused'), 2500);
            }
            wrap.addEventListener('touchstart', pause, { passive: true });
            wrap.addEventListener('touchend', scheduleResume, { passive: true });
            wrap.addEventListener('mouseenter', pause);
            wrap.addEventListener('mouseleave', scheduleResume);
        })();

        // --- 7. SLIDER DO PORTFÓLIO (setas para navegar entre as páginas) ---
        (function () {
            const track = document.getElementById('portfolio-track');
            const prevBtn = document.getElementById('prevBtn');
            const nextBtn = document.getElementById('nextBtn');
            const dots = document.querySelectorAll('#portfolio .dot');
            if (!track || !prevBtn || !nextBtn) return;

            const totalPages = 2;
            let index = 0;

            function update() {
                track.style.transform = `translateX(-${index * 100}%)`;
                prevBtn.disabled = (index === 0);
                nextBtn.disabled = (index === totalPages - 1);
                dots.forEach((d, i) => {
                    d.className = 'dot w-2 h-2 rounded-full transition-all ' + (i === index ? 'bg-orange-500' : 'bg-white/20');
                });
            }

            nextBtn.addEventListener('click', () => { if (index < totalPages - 1) { index++; update(); } });
            prevBtn.addEventListener('click', () => { if (index > 0) { index--; update(); } });

            update();
        })();

        // ===================== HERO SCROLL-MORPH (vanilla JS) =====================
        // Recriação sem React/framer-motion do efeito "scroll-morph-hero": cartões
        // saem espalhados (invisíveis) -> alinham numa linha -> formam um círculo ->
        // ao rolar, o círculo se transforma num arco no rodapé da seção, que gira
        // conforme o usuário continua rolando. A seção fica "grudada" (sticky) num
        // wrapper mais alto e o progresso é lido direto da posição de rolagem da
        // página (scroll nativo), não de eventos wheel/touchmove — assim a rolagem
        // por inércia do trackpad/touch também anima o efeito normalmente.
        (function () {
            const wrapperEl = document.getElementById('morph-hero-wrapper');
            const heroEl = document.getElementById('morph-hero');
            const stage = document.getElementById('morph-stage');
            const introEl = document.getElementById('morph-intro-text');
            const contentEl = document.getElementById('morph-content-text');
            if (!wrapperEl || !heroEl || !stage) return;

            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
            const lerp = (a, b, t) => a * (1 - t) + b * t;

            const PROJECTS = [
                { name: 'Forma Máxima', img: 'cartoes/forma.webp', link: 'https://www.formamaxima.site' },
                { name: 'Kidestino', img: 'cartoes/C%C3%B3pia%20de%20C%C3%B3pia%20de%20Saturno%20NFC.png', link: 'https://kidestinoop.com.br' },
                { name: 'The Jolly Washer', img: 'cartoes/dddddd.webp', link: 'https://thejollywasher.site' },
                { name: 'Panorama Mercados', img: 'cartoes/panoramaaa.webp', link: 'https://www.panoramamercados.com' },
                { name: 'Carol Faria', img: 'cartoes/carolfariaa.webp', link: 'https://carolfaria.site' },
                { name: 'Vênus Distribuidora', img: 'cartoes/venus.webp', link: 'https://venusdistribuidora.com' },
                { name: 'PorElas Sem Glúten', img: 'cartoes/8.webp', link: 'https://wa.me/5531920067518' },
                { name: "Comfort Transport's", img: 'cartoes/3.webp', link: 'https://wa.me/5531920067518' },
            ];
            // No celular cada projeto aparece uma vez só, com espaço entre os cartões
            // para cada um aparecer inteiro; no desktop o arco repete os projetos x3.
            const MOBILE_CARDS = window.matchMedia('(max-width: 767px)').matches;
            const CARDS = MOBILE_CARDS ? PROJECTS.slice() : [].concat(PROJECTS, PROJECTS, PROJECTS);
            const TOTAL = CARDS.length;
            const MAX_SCROLL = 3000;

            const isCoarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;

            const cardEls = CARDS.map((p) => {
                const a = document.createElement('a');
                a.href = p.link;
                a.target = '_blank';
                a.rel = 'noopener';
                a.className = 'morph-card';
                a.setAttribute('aria-label', 'Ver projeto ' + p.name);
                a.innerHTML =
                    '<div class="morph-card-inner">' +
                        '<div class="morph-card-face morph-card-front"><img src="' + p.img + '" alt="' + p.name + '" loading="lazy" decoding="async"></div>' +
                        '<div class="morph-card-face morph-card-back"><p>Ver</p><p>Projeto</p></div>' +
                    '</div>';
                if (isCoarsePointer) {
                    a.addEventListener('click', (e) => {
                        if (!a.classList.contains('is-flipped')) {
                            e.preventDefault();
                            cardEls.forEach((other) => { if (other !== a) other.classList.remove('is-flipped'); });
                            a.classList.add('is-flipped');
                        }
                    });
                }
                stage.appendChild(a);
                return a;
            });

            if (isCoarsePointer) {
                document.addEventListener('click', (e) => {
                    if (!e.target.closest('.morph-card')) {
                        cardEls.forEach((c) => c.classList.remove('is-flipped'));
                    }
                });
            }

            const scatterPositions = CARDS.map(() => ({
                x: (Math.random() - 0.5) * 900,
                y: (Math.random() - 0.5) * 500,
                rotation: (Math.random() - 0.5) * 180,
            }));

            let phase = reducedMotion ? 'circle' : 'scatter';
            let containerSize = { width: 0, height: 0 };
            let virtualScroll = 0;
            let targetScroll = 0;
            let parallaxValue = 0;

            function measure() {
                const rect = heroEl.getBoundingClientRect();
                containerSize = { width: rect.width, height: rect.height };
                // Wrapper = altura da seção (parte "grudada") + intervalo de rolagem do
                // efeito, para dar espaço de scroll suficiente para o círculo virar arco.
                wrapperEl.style.height = (rect.height + MAX_SCROLL) + 'px';
            }

            // A caixa do cartão (.morph-card) é 1.8x maior que antes (ver CSS) para
            // renderizar nitidamente na maior fase (arco desktop). RENDER_SCALE
            // converte os multiplicadores de escala "aparente" de antes (0.6, 1,
            // ascale) para a nova base — resultado final idêntico em cada fase, só
            // que agora reduzindo (nítido) em vez de ampliando (borrado) a partir
            // dessa caixa maior.
            const RENDER_SCALE = 1.8;

            function applyFrame() {
                const isMobile = containerSize.width < 768;
                const minDim = Math.min(containerSize.width, containerSize.height);
                const circleRadius = Math.min(minDim * 0.4, 380);
                const morphValue = clamp(virtualScroll / 600, 0, 1);
                const scrollProgress = clamp((virtualScroll - 600) / (MAX_SCROLL - 600), 0, 1);

                const baseRadius = Math.min(containerSize.width, containerSize.height * 1.5);
                const arcRadius = baseRadius * (isMobile ? 1.9 : 1.6);
                const arcApexY = containerSize.height * (isMobile ? 0.35 : 0.25);
                const arcCenterY = arcApexY + arcRadius;
                // Celular: passo do arco calculado pela largura do cartão na tela
                // (151.2px da caixa x escala do arco) + 12% de folga, para os cartões
                // não ficarem sobrepostos. O 1º cartão começa no topo e a rolagem
                // passa por todos até o último.
                const mobileStepDeg = (151.2 * (1.4 / RENDER_SCALE) * 1.12 / arcRadius) * 180 / Math.PI;
                const spreadAngle = MOBILE_CARDS ? mobileStepDeg * (TOTAL - 1) : (isMobile ? 120 : 150);
                const startAngle = MOBILE_CARDS ? -90 : -90 - spreadAngle / 2;
                const step = spreadAngle / (TOTAL - 1);
                const maxRotation = MOBILE_CARDS ? spreadAngle : spreadAngle * 0.8;
                const boundedRotation = -scrollProgress * maxRotation;

                cardEls.forEach((el, i) => {
                    let x, y, rotation, scale = 1, opacity = 1;

                    if (phase === 'scatter') {
                        const s = scatterPositions[i];
                        x = s.x; y = s.y; rotation = s.rotation; scale = 0.6 / RENDER_SCALE; opacity = 0;
                    } else if (phase === 'line') {
                        const spacing = 58;
                        const totalW = TOTAL * spacing;
                        x = i * spacing - totalW / 2; y = 0; rotation = 0; scale = 1 / RENDER_SCALE; opacity = 1;
                    } else {
                        const angle = (i / TOTAL) * 360;
                        const rad = (angle * Math.PI) / 180;
                        const cx = Math.cos(rad) * circleRadius;
                        const cy = Math.sin(rad) * circleRadius;
                        const crot = angle + 90;

                        const curArcAngle = startAngle + i * step + boundedRotation;
                        const arad = (curArcAngle * Math.PI) / 180;
                        const ax = Math.cos(arad) * arcRadius + parallaxValue;
                        const ay = Math.sin(arad) * arcRadius + arcCenterY;
                        const arot = curArcAngle + 90;
                        const ascale = isMobile ? 1.4 : 1.8;

                        x = lerp(cx, ax, morphValue);
                        y = lerp(cy, ay, morphValue);
                        rotation = lerp(crot, arot, morphValue);
                        scale = lerp(1 / RENDER_SCALE, ascale / RENDER_SCALE, morphValue);
                        opacity = 1;
                    }

                    el.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px) rotate(' + rotation.toFixed(1) + 'deg) scale(' + scale.toFixed(2) + ')';
                    el.style.opacity = opacity;
                });

                if (introEl) introEl.style.opacity = phase === 'circle' ? clamp(1 - morphValue * 2, 0, 1) : 0;
                if (contentEl) contentEl.style.opacity = clamp((morphValue - 0.8) / 0.2, 0, 1);
            }

            // Loop de easing: o valor "target" muda em saltos (um wheel do mouse chega em
            // poucos eventos com deltas grandes; um trackpad chega em muitos eventos com
            // deltas pequenos). Rodar a interpolação num rAF contínuo, em vez de aplicar o
            // delta cru direto no transform, garante o mesmo fluir suave nos dois casos.
            let rafId = null;
            function animate() {
                rafId = null;
                const diff = targetScroll - virtualScroll;
                if (Math.abs(diff) > 0.5) {
                    virtualScroll += diff * 0.14;
                } else {
                    virtualScroll = targetScroll;
                }
                applyFrame();
                if (virtualScroll !== targetScroll) {
                    rafId = requestAnimationFrame(animate);
                }
            }
            function scheduleUpdate() {
                if (rafId === null) rafId = requestAnimationFrame(animate);
            }

            // Progresso do efeito = posição real de rolagem dentro do wrapper (0 ao
            // entrar, MAX_SCROLL ao sair), lida a cada evento "scroll" nativo — funciona
            // com mouse wheel, trackpad (incluindo rolagem por inércia) e touch por igual,
            // sem precisar interceptar/"prevenir" o scroll da página.
            function updateScrollProgress() {
                if (phase !== 'circle') return;
                const wrapperRect = wrapperEl.getBoundingClientRect();
                targetScroll = clamp(-wrapperRect.top, 0, MAX_SCROLL);
                scheduleUpdate();
            }

            measure();
            applyFrame();
            if (!reducedMotion) {
                setTimeout(() => { phase = 'line'; applyFrame(); }, 500);
                setTimeout(() => { phase = 'circle'; applyFrame(); updateScrollProgress(); }, 2500);
            } else {
                updateScrollProgress();
            }

            window.addEventListener('scroll', updateScrollProgress, { passive: true });

            heroEl.addEventListener('mousemove', (e) => {
                const rect = heroEl.getBoundingClientRect();
                const relativeX = e.clientX - rect.left;
                const normalizedX = (relativeX / rect.width) * 2 - 1;
                parallaxValue = normalizedX * 100;
                scheduleUpdate();
            });
            heroEl.addEventListener('mouseleave', () => { parallaxValue = 0; scheduleUpdate(); });

            let larguraMorph = window.innerWidth;
            window.addEventListener('resize', () => { if (window.innerWidth === larguraMorph) { applyFrame(); return; } larguraMorph = window.innerWidth; measure(); applyFrame(); updateScrollProgress(); });
        })();

        // Garante que os ícones Lucide da seção de portfólio sejam renderizados
        if (typeof lucide !== 'undefined') lucide.createIcons();

    
