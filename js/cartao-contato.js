        // Abre a caixa, pede nome e empresa, cadastra na CRM e abre o WhatsApp com os dados na mensagem
        (function () {
            var FONE = '5531920067518';
            var ov = document.getElementById('orbOv'), card = document.getElementById('orbCard');
            var nome = document.getElementById('orbNome'), empresa = document.getElementById('orbEmpresa');
            var cNome = document.getElementById('orbCampoNome'), cEmp = document.getElementById('orbCampoEmp');
            var email = document.getElementById('orbEmail'), fone = document.getElementById('orbFone');
            var cEmail = document.getElementById('orbCampoEmail'), cFone = document.getElementById('orbCampoFone');
            function ent(id) { return document.getElementById('orb' + id); }
            function temTexto(id, min) { return function () { return ent(id).value.trim().length >= min; }; }
            function cepDigitos() { return ent('Cep').value.replace(/\D/g, ''); }
            // dados obrigatórios antes do pagamento, na ordem da tela
            var PARA_PAGAR = [['Cep', function () { return cepDigitos().length === 8; }], ['Rua', temTexto('Rua', 3)], ['Numero', temTexto('Numero', 1)], ['Bairro', temTexto('Bairro', 2)],
                ['Cidade', temTexto('Cidade', 2)], ['Uf', function () { return /^[a-zA-Z]{2}$/.test(ent('Uf').value.trim()); }], ['Email', emailOk], ['Fone', foneOk]];
            function faltando() { for (var i = 0; i < PARA_PAGAR.length; i++) if (!PARA_PAGAR[i][1]()) return PARA_PAGAR[i][0]; return null; }
            var btn = document.getElementById('orbBtn');
            var scrollDados = document.getElementById('orbScroll');
            var plano = '', pedidoPersonalizado = false, valorPedido = 0, voltarFoco = null, tFecha = null;
            var etapaPagamento = 1;
            var modo = 'zap', itensPedido = null, dadosProntos = false, cepLocalizado = false;
            var FN_PAGAMENTO = 'https://lrthxbchqafcjbvjwcne.supabase.co/functions/v1/mercadopago';
            var tit = document.getElementById('orbPlanoTit'), sub = document.getElementById('orbSub'), falhaEl = document.getElementById('orbFalha'), btnTx = document.getElementById('orbBtnTx'), seta = btn.querySelector('.orb-seta');
            var SUB_ZAP = sub.textContent;
            function moeda(v) { return Number(v || 0).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'}); }
            function avisa(t, zap) {
                falhaEl.textContent = t || ''; falhaEl.classList.toggle('on', !!t);
                if (t && zap) {
                    var a = document.createElement('a');
                    a.href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent('Olá! Tentei pagar meu pedido pelo site e não consegui. Pedido: ' + plano);
                    a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Finalizar pelo WhatsApp';
                    falhaEl.appendChild(document.createTextNode(' ')); falhaEl.appendChild(a);
                }
            }
            function poeModo(m) {
                modo = m;
                if (m === 'pagar') etapaPagamento = etapaInicial();   // pula o que já está preenchido (nome e empresa salvos)
                card.classList.remove('m-escolha', 'm-pagar', 'm-zap', 'm-resultado', 'm-espera');
                card.classList.add('m-' + m);
                card.classList.toggle('com-escolha', !!itensPedido);
                btn.disabled = false; btn.classList.remove('decolando');
                if (m === 'escolha') { tit.textContent = 'Como quer continuar?'; sub.textContent = 'Total do pedido: ' + moeda(valorPedido); }
                if (m === 'zap') { tit.textContent = 'Seu pedido está a um passo'; sub.textContent = SUB_ZAP; btnTx.textContent = 'Enviar pedido'; seta.className = 'ph-bold ph-whatsapp-logo orb-seta'; }
                if (m === 'pagar') { tit.textContent = 'Dados para entrega'; sub.textContent = cfgFreteTxt(); card.classList.toggle('sem-end', ent('Rua').value.trim().length < 3 && !cepLocalizado); btnTx.textContent = 'Ir para o pagamento'; seta.className = 'ph-bold ph-lock-simple orb-seta'; }
                if (m === 'pagar') pintaEtapa();
            }
            // Etapas do pagamento. No celular: uma pergunta por tela, para o teclado nunca cobrir o campo nem o botão.
            // No computador: contato numa tela e entrega na outra.
            var mqCel = window.matchMedia('(max-width: 767px)');
            function celular() { return mqCel.matches; }
            var ENTREGA = ['Cep', 'Rua', 'Numero', 'Bairro', 'Cidade', 'Uf'], END_AUTO = ['Rua', 'Bairro', 'Cidade', 'Uf'];
            var TODOS = ['Nome', 'Emp', 'Email', 'Fone'].concat(ENTREGA);
            var PASSOS_CEL = [
                {campos: ['Nome'], tit: 'Qual é o seu nome?', sub: 'Para sabermos como te chamar.'},
                {campos: ['Emp'], tit: 'Qual o nome da sua empresa?', sub: 'É o nome que vai nos cartões.'},
                {campos: ['Fone'], tit: 'Qual o seu WhatsApp?', sub: 'Avisamos por lá cada etapa do pedido.'},
                {campos: ['Email'], tit: 'Qual o seu e-mail?', sub: 'O comprovante do pagamento chega nele.'},
                {campos: ENTREGA, tit: 'Onde vamos entregar?', get sub() { return 'Digite o CEP e completamos o endereço. ' + cfgFreteTxt() + '.'; }}
            ];
            var PASSOS_PC = [
                {campos: ['Nome', 'Emp', 'Email', 'Fone'], tit: 'Como podemos falar com você?', rot: 'Seus dados'},
                {campos: ENTREGA, tit: 'Onde vamos entregar?', rot: 'Entrega'}
            ];
            var editaEnd = false;
            // nome da empresa já digitado na prévia do cartão ("Monte seu plano"): não pergunta de novo
            var empPronta = false, SEM_EMP_CEL = PASSOS_CEL.filter(function (p) { return p.campos[0] !== 'Emp'; });
            var SEM_EMP_PC = [{campos: ['Nome', 'Email', 'Fone'], tit: PASSOS_PC[0].tit, rot: PASSOS_PC[0].rot}, PASSOS_PC[1]];
            function passos() { return celular() ? (empPronta ? SEM_EMP_CEL : PASSOS_CEL) : (empPronta ? SEM_EMP_PC : PASSOS_PC); }
            function entrada(k) { return k === 'Emp' ? empresa : ent(k); }
            function caixa(k) { return ent('Campo' + k); }
            function valido(k) {
                if (k === 'Nome') return limpa(nome).length >= 2;
                if (k === 'Emp') return limpa(empresa).length >= 2;
                for (var i = 0; i < PARA_PAGAR.length; i++) if (PARA_PAGAR[i][0] === k) return PARA_PAGAR[i][1]();
                return true;
            }
            function primeiroInvalido(campos) { for (var i = 0; i < campos.length; i++) if (!valido(campos[i])) return campos[i]; return null; }
            function etapaInicial() { var ps = passos(); for (var i = 0; i < ps.length; i++) if (primeiroInvalido(ps[i].campos)) return i + 1; return ps.length; }
            // celular: com o CEP encontrado, rua/bairro/cidade viram um resumo e só o número fica para digitar
            function resumoEnd() {
                var ok = celular() && cepLocalizado && !editaEnd && END_AUTO.every(valido);
                card.classList.toggle('end-resumido', ok);
                if (ok) document.getElementById('orbEndTx').textContent = ent('Rua').value.trim() + ', ' + ent('Bairro').value.trim() + ' · ' + ent('Cidade').value.trim() + '/' + ent('Uf').value.trim().toUpperCase();
            }
            function pintaEtapa() {
                var ps = passos(), cel = celular();
                if (etapaPagamento > ps.length) etapaPagamento = ps.length;
                var p = ps[etapaPagamento - 1], ultima = etapaPagamento === ps.length;
                card.classList.toggle('passo-a-passo', cel);
                card.classList.toggle('passo-unico', p.campos.length === 1);
                card.classList.toggle('passo-entrega', p.campos === ENTREGA);
                TODOS.forEach(function (k) { caixa(k).classList.toggle('fora', p.campos.indexOf(k) < 0); if (p.campos.indexOf(k) < 0) caixa(k).classList.remove('erro'); });
                p.campos.forEach(function (k) { entrada(k).setAttribute('enterkeyhint', ultima && k !== 'Cep' ? 'go' : 'next'); });
                tit.textContent = p.tit;
                sub.textContent = p.sub || cfgFreteTxt();
                btnTx.textContent = ultima ? 'Ir para o pagamento' : cel ? 'Continuar' : 'Continuar para entrega';
                seta.className = 'ph-bold ' + (ultima ? 'ph-lock-simple' : 'ph-arrow-right') + ' orb-seta';
                document.getElementById('orbPassoTx').textContent = 'Passo ' + etapaPagamento + ' de ' + ps.length;
                document.getElementById('orbBarra').style.width = (etapaPagamento / ps.length * 100) + '%';
                document.getElementById('orbProgresso').textContent = etapaPagamento + ' de ' + ps.length + ' · ' + (p.rot || '');
                document.getElementById('orbResumo').textContent = 'Total do pedido: ' + moeda(valorPedido);
                var nParc = cfgParc();
                document.getElementById('orbParcelas').textContent = nParc > 1 ? nParc + 'x de ' + moeda(valorPedido / nParc) + ' sem juros' : '';
                document.getElementById('orbTotal').innerHTML = '<i class="ph ph-lock-simple" aria-hidden="true"></i> Total <b>' + moeda(valorPedido) + '</b>' + (nParc > 1 ? ' · até ' + nParc + 'x de ' + moeda(valorPedido / nParc) + ' sem juros' : '');
                resumoEnd();
                scrollDados.scrollTop = 0;
            }
            // foco no primeiro campo a preencher da etapa, na hora (no iPhone o teclado só abre/continua aberto se o foco vier do toque)
            function focaEtapa() {
                var p = passos()[etapaPagamento - 1];
                var k = primeiroInvalido(p.campos) || p.campos[0];
                if (ENTREGA.indexOf(k) > 0 && card.classList.contains('sem-end')) k = 'Cep';
                try { entrada(k).focus({preventScroll: true}); } catch (err) { entrada(k).focus(); }
            }
            function trocaTela() { if (modo === 'pagar' && itensPedido) { etapaPagamento = etapaInicial(); pintaEtapa(); } }
            if (mqCel.addEventListener) mqCel.addEventListener('change', trocaTela); else if (mqCel.addListener) mqCel.addListener(trocaTela);
                        try { nome.value = localStorage.getItem('saturno_nome') || ''; empresa.value = localStorage.getItem('saturno_empresa') || ''; } catch (e) {}

            // Festa: confete saindo do botão e dois canhões nos cantos de baixo, em duas ondas (mesmo efeito do pedido da Zoo)
            function confete(c) {
                var cores = ['#26ccff', '#a25afd', '#ff5e7e', '#88ff5a', '#fcff42', '#ffa62d', '#ff36ff'], formas = ['circle', 'rect', 'rect', 'strip', 'strip'];
                var passos = 40, pop = 0.08, ticks = Math.round(c.duracao * 60), decay = 0.91, gravidade = 1;
                var palco = document.createElement('div');
                palco.setAttribute('aria-hidden', 'true');
                palco.style.cssText = 'position:fixed;left:' + c.x + 'px;top:' + c.y + 'px;width:0;height:0;z-index:99999;pointer-events:none;perspective:600px';
                document.body.appendChild(palco);
                for (var k = 0; k < c.pecas; k++) {
                    var sp = c.abertura * Math.PI / 180, ang = c.angulo * Math.PI / 180 + (0.5 * sp - Math.random() * sp), v = c.forca * 0.5 + Math.random() * c.forca;
                    var giro = Math.min(0.11, Math.random() * 0.1 + 0.05), tilt = 2 + Math.random() * 4, rot = Math.random() * 360;
                    var x = 0, y = 0, w = Math.random() * 10, t = 0, quadros = [];
                    for (var i = 0; i <= passos; i++) {
                        var p = i / passos;
                        if (i > 0) { var alvo = Math.round(i * ticks / passos); while (t < alvo) { x += Math.cos(ang) * v; y += Math.sin(ang) * v + gravidade * 3; v *= decay; w += giro; t++; } }
                        var tx = i === 0 ? 0 : x + Math.cos(w) * 15 * c.tam;
                        var esc = p < pop * 0.6 ? (p / (pop * 0.6)) * 1.15 : p < pop ? 1.15 - ((p - pop * 0.6) / (pop * 0.4)) * 0.15 : 1;
                        var op = p <= 0.5 ? 1 : p <= 0.8 ? 1 - ((p - 0.5) / 0.3) * 0.5 : 0.5 - ((p - 0.8) / 0.2) * 0.5;
                        quadros.push({transform: 'translate(' + tx + 'px,' + y + 'px) scale(' + esc + ') rotateY(' + (tilt * 360 * p) + 'deg) rotate(' + rot + 'deg)', opacity: op});
                    }
                    var forma = formas[Math.floor(Math.random() * formas.length)], tam = 6 * c.tam + Math.random() * 6 * c.tam;
                    var d = document.createElement('i');
                    d.style.cssText = 'position:absolute;left:0;top:0;display:block;width:' + (forma === 'strip' ? tam * 0.3 : forma === 'rect' ? tam * 0.7 : tam) + 'px;height:' + (forma === 'strip' ? tam * 2 : tam) + 'px;' +
                        'border-radius:' + (forma === 'circle' ? '50%' : forma === 'strip' ? tam * 0.12 + 'px' : '2px') + ';background:' + cores[Math.floor(Math.random() * cores.length)] + ';will-change:transform,opacity';
                    palco.appendChild(d);
                    try { d.animate(quadros, {duration: c.duracao * 1000, easing: 'linear', fill: 'forwards'}); } catch (err) { d.remove(); }
                }
                setTimeout(function () { palco.remove(); }, (c.duracao + 0.5) * 1000);
            }
            // animações reduzidas no aparelho: menos peças e uma onda só (a festa continua)
            function festa(el) {
                var leve = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), m = leve ? 0.5 : 1;
                var cel = innerWidth < 700, tam = cel ? 1.45 : 1.15, vel = cel ? 1.25 : 1, r = el.getBoundingClientRect(), base = innerHeight + 10;
                var lados = [{x: -10, a: cel ? -62 : -55}, {x: innerWidth + 10, a: cel ? -118 : -125}];
                if (navigator.vibrate) try { navigator.vibrate([40, 60, 40]); } catch (err) {}
                confete({x: r.left + r.width / 2, y: r.top + r.height / 2, angulo: -90, pecas: Math.round((cel ? 110 : 140) * m), forca: 30 * vel, abertura: 120, tam: tam, duracao: 2.8});
                lados.forEach(function (l) { confete({x: l.x, y: base, angulo: l.a, pecas: Math.round((cel ? 80 : 110) * m), forca: (cel ? 38 : 44) * vel, abertura: 55, tam: tam, duracao: 3}); });
                if (!leve) setTimeout(function () {
                    lados.forEach(function (l) { confete({x: l.x, y: base, angulo: l.a, pecas: cel ? 60 : 80, forca: (cel ? 34 : 40) * vel, abertura: 65, tam: tam, duracao: 3}); });
                    confete({x: innerWidth / 2, y: innerHeight * 0.35, angulo: -90, pecas: cel ? 70 : 90, forca: 22 * vel, abertura: 360, tam: tam, duracao: 2.6});
                }, 380);
            }
            // cadastra o cliente e o lead na CRM. Se falhar, a pessoa segue para o WhatsApp do mesmo jeito.
            window.saturnoRegistrarPedido = registrarNaCrm;   // também usada pelo chat de IA
            window.saturnoFesta = festa;   // confete do "Quero meu site" no assistente
            function registrarNaCrm(dados) {
                try {
                    fetch('https://lrthxbchqafcjbvjwcne.supabase.co/rest/v1/rpc/site_registrar_pedido', {
                        method: 'POST', keepalive: true,
                        headers: {'Content-Type': 'application/json', apikey: 'sb_publishable_iprhqxL36BQb7psuTS1wSQ_UAYlhbmi'},
                        body: JSON.stringify({p_dados: dados})
                    }).catch(function () {});
                } catch (e) {}
            }

            // primeira letra de cada palavra em maiúscula ("ana souza" → "Ana Souza")
            function capitaliza(t) { return t.toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }); }
            function limpa(el) { return el.value.trim().replace(/\s+/g, ' '); }
            function erro(campo, input) { campo.classList.remove('erro'); void campo.offsetWidth; campo.classList.add('erro'); input.focus(); }
            function foca(el, atraso) { setTimeout(function () { el.focus({preventScroll: true}); if (el.value) el.select(); }, atraso); }

            // teclado do celular: o popup ocupa só a área visível e o campo em foco rola para dentro dela
            function mostraCampo() {
                var el = document.activeElement;
                if (!el || !card.contains(el) || el.tagName !== 'INPUT') return;
                var area = modo === 'pagar' && window.matchMedia('(max-width: 767px)').matches ? scrollDados : card;
                var campo = el.closest('.orb-campo') || el, a = area.getBoundingClientRect(), b = campo.getBoundingClientRect();
                if (b.top < a.top + 8) area.scrollTop -= a.top + 8 - b.top;
                else if (b.bottom > a.bottom - 8) area.scrollTop += b.bottom - a.bottom + 8;
            }
            function ajustaAoTeclado() {
                if (!ov.classList.contains('on')) return;
                var v = window.visualViewport;
                var altura = v ? v.height : window.innerHeight;
                ov.style.top = (v ? v.offsetTop : 0) + 'px';
                ov.style.bottom = 'auto';
                ov.style.height = altura + 'px';
                ov.classList.toggle('baixa', altura < 560);
                // A rolagem manual deve continuar livre, mesmo com um input focado.
            }
            if (window.visualViewport) { visualViewport.addEventListener('resize', ajustaAoTeclado); visualViewport.addEventListener('scroll', ajustaAoTeclado); }
            card.addEventListener('focusin', function () { setTimeout(mostraCampo, 60); });

            function abrir(p, _cartoes, personalizado, valor, itens, cliente) {
                plano = p; pedidoPersonalizado = !!personalizado; valorPedido = valor || 0; itensPedido = itens || null;
                dadosProntos = !!(cliente && cliente.nome && cliente.empresa);
                if (dadosProntos) { nome.value = cliente.nome; empresa.value = cliente.empresa; }
                var empCartao = !dadosProntos && itensPedido && window.saturnoPlano ? window.saturnoPlano.empresa() : '';
                empPronta = empCartao.length >= 2;
                if (empPronta) empresa.value = empCartao;
                avisa('');
                poeModo(itensPedido ? 'pagar' : 'zap');
                clearTimeout(tFecha); ov.classList.remove('fechando', 'on'); void ov.offsetWidth;   // reinicia a animação
                card.setAttribute('data-plano', p);
                cNome.classList.remove('erro'); cEmp.classList.remove('erro'); PARA_PAGAR.forEach(function (c) { ent('Campo' + c[0]).classList.remove('erro'); });
                btn.classList.remove('decolando'); btn.disabled = false;
                voltarFoco = document.activeElement;
                ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
                ajustaAoTeclado();
                document.body.style.overflow = 'hidden';
                document.body.classList.add('popup-aberto'); window.dispatchEvent(new Event('saturno-popup'));
                // começa pelo primeiro campo vazio (nome e empresa ficam salvos de visitas anteriores)
                if (modo === 'pagar') setTimeout(focaEtapa, 750);
                else foca(limpa(nome).length < 2 || limpa(empresa).length >= 2 ? nome : empresa, 750);
            }
            function fechar() {
                if (aguardandoPg) { guardaPg(null); paraEspera(); }   // desistiu de esperar: não reabre ao recarregar
                if (!ov.classList.contains('on') || ov.classList.contains('fechando')) return;
                ov.classList.add('fechando');
                tFecha = setTimeout(function () {
                    ov.classList.remove('on', 'fechando', 'baixa'); ov.setAttribute('aria-hidden', 'true');
                    ov.style.top = ov.style.bottom = ov.style.height = '';
                    document.body.style.overflow = '';
                    document.body.classList.remove('popup-aberto'); window.dispatchEvent(new Event('saturno-popup'));
                    if (voltarFoco && voltarFoco.focus) voltarFoco.focus();
                }, 330);
            }
            window.saturnoEscolherPlano = abrir;
            function focaCampo() {
                if (modo === 'pagar') { card.scrollTop = 0; return focaEtapa(); }
                foca(limpa(nome).length < 2 || limpa(empresa).length >= 2 ? nome : empresa, 80);
            }
            function emailOk() { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()); }
            function foneDigitos() { return fone.value.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); }
            function foneOk() { return /^[1-9]{2}\d{8,9}$/.test(foneDigitos()); }
            function segue(m) {
                avisa(''); poeModo(m);
                if (!dadosProntos || m === 'pagar') return focaCampo();   // o pagamento sempre pede e-mail e WhatsApp
                if (card.requestSubmit) card.requestSubmit(); else card.dispatchEvent(new Event('submit', {cancelable: true}));
            }
            // festa antes de trocar a tela: o confete sai da posição do botão, que some em seguida
            document.getElementById('orbPagar').addEventListener('click', function () { segue('pagar'); });
            document.getElementById('orbZap').addEventListener('click', function () { segue('zap'); });
            var volta = document.getElementById('orbVolta');
            volta.addEventListener('click', function () { avisa(''); if (modo === 'pagar' && etapaPagamento > 1) { etapaPagamento--; pintaEtapa(); return focaEtapa(); } fechar(); });
            // voltar uma etapa sem fechar o teclado
            volta.addEventListener('pointerdown', function (e) { if (modo === 'pagar' && etapaPagamento > 1 && e.isPrimary && e.button === 0) e.preventDefault(); });
            document.getElementById('orbEndEdita').addEventListener('click', function () { editaEnd = true; resumoEnd(); ent('Rua').focus(); });

            // O Mercado Pago nem sempre devolve a pessoa ao site depois do Pix: o site confere o pagamento sozinho.
            // A "guarda" (localStorage) lembra o pedido aberto; obrigado.html apaga ela, senão o site voltaria para lá a cada visita.
            var GUARDA_PG = 'saturno_pagamento', aguardandoPg = false, abaPg = null, pgAtual = null, pgTimer = null, pgOcupado = false, VALIDADE_PG = 3 * 3600000;
            function guardaPg(v) { try { if (v) localStorage.setItem(GUARDA_PG, JSON.stringify(v)); else localStorage.removeItem(GUARDA_PG); } catch (err) {} }
            function lePg() {
                var g = null;
                try { g = JSON.parse(localStorage.getItem(GUARDA_PG) || 'null'); } catch (err) {}
                if (!g || !g.pedido || !g.url || !/^https:\/\/[^/]*mercadopago\.com/.test(g.url)) return null;
                if (Date.now() - g.em > VALIDADE_PG) { guardaPg(null); return null; }
                return g;
            }
            function mostraOv() {
                ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
                ajustaAoTeclado();
                document.body.style.overflow = 'hidden';
                document.body.classList.add('popup-aberto'); window.dispatchEvent(new Event('saturno-popup'));
            }
            var resBtn = document.getElementById('orbResBtn'), esperaTx = document.getElementById('orbEsperaTx'), esperaSt = document.getElementById('orbEsperaSt');
            function estadoEspera(t, girando) { esperaTx.textContent = t; esperaSt.classList.toggle('parado', !girando); }
            function paraEspera() { aguardandoPg = false; pgAtual = null; clearTimeout(pgTimer); }
            function esperaPagamento(g, aviso) {
                aguardandoPg = true; pgAtual = g; modo = 'resultado'; itensPedido = null;
                card.classList.remove('m-escolha', 'm-pagar', 'm-zap');
                card.classList.add('m-resultado', 'm-espera');
                if (aviso === 'falhou') {
                    tit.textContent = 'O pagamento não foi concluído';
                    sub.textContent = 'Nada foi cobrado. Seu pedido continua salvo: tente de novo com Pix ou com outro cartão.';
                    resBtn.textContent = 'Tentar pagar de novo';
                } else {
                    tit.textContent = 'Falta só concluir o pagamento';
                    sub.textContent = 'Seu pedido já foi criado. Conclua no Mercado Pago (Pix ou cartão): assim que for aprovado, esta tela avança sozinha.';
                    resBtn.textContent = 'Continuar para o pagamento';
                }
                resBtn.href = g.url;
                // celular: segue na mesma aba (ao voltar, esta tela reaparece e confere sozinha)
                if (celular()) resBtn.removeAttribute('target'); else resBtn.target = '_blank';
                document.getElementById('orbEsperaZap').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent('Olá! Fiz um pedido pelo site' + (g.plano ? ' (' + g.plano + ')' : '') + ' e preciso de ajuda com o pagamento.');
                document.getElementById('orbRefazer').hidden = !g.itens;
                estadoEspera('Conferindo o pagamento automaticamente…', true);
                mostraOv();
                confere(false);
            }
            function confere(manual) {
                if (!aguardandoPg || !pgAtual || pgOcupado) return;
                var g = pgAtual;
                if (Date.now() - g.em > VALIDADE_PG) { estadoEspera('Este link de pagamento expirou. Toque em "Alterar meus dados" para gerar outro ou fale com a gente.', false); return; }
                pgOcupado = true; clearTimeout(pgTimer);
                if (manual) estadoEspera('Conferindo agora…', true);
                fetch(FN_PAGAMENTO, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({acompanha: {pedido: g.pedido}})})
                    .then(function (r) { return r.ok ? r.json() : null; })
                    .then(function (j) {
                        if (pgAtual !== g) return true;
                        if (j && j.status === 'approved' && j.pagamento) {
                            guardaPg(null); paraEspera();
                            estadoEspera('Pagamento aprovado! Abrindo a confirmação…', true);
                            try { if (abaPg) abaPg.close(); } catch (err) {}
                            location.href = 'obrigado.html?external_reference=' + encodeURIComponent(g.pedido) + '&payment_id=' + encodeURIComponent(j.pagamento);
                            return true;
                        }
                        var st = j && j.status;
                        if (st === 'rejected' || st === 'cancelled') { resBtn.textContent = 'Tentar pagar de novo'; estadoEspera('O pagamento foi recusado e nada foi cobrado. Tente de novo com Pix ou outro cartão.', false); }
                        else if (st === 'in_process' || st === 'authorized') estadoEspera('Pagamento em análise pelo Mercado Pago. Esta tela avança sozinha quando for aprovado.', true);
                        else if (manual) estadoEspera(st === 'pending' ? 'Ainda aguardando a confirmação. No Pix, ela costuma chegar em poucos segundos.' : 'Ainda não recebemos o pagamento. Se já pagou com Pix, aguarde alguns segundos.', true);
                        else if (!j) estadoEspera('Conferindo o pagamento automaticamente…', true);
                        return false;
                    })
                    .catch(function () { if (manual) estadoEspera('Sem conexão para conferir agora. Tentaremos de novo em instantes.', true); return false; })
                    .then(function (fim) { pgOcupado = false; if (!fim && aguardandoPg && pgAtual === g) pgTimer = setTimeout(function () { confere(false); }, document.hidden ? 15000 : 5000); });
            }
            document.addEventListener('visibilitychange', function () { if (!document.hidden && aguardandoPg) confere(false); });
            window.addEventListener('focus', function () { if (aguardandoPg) confere(false); });
            document.getElementById('orbJaPaguei').addEventListener('click', function () { confere(true); });
            // refaz o pedido com os mesmos itens: os dados já vêm preenchidos para revisar
            document.getElementById('orbRefazer').addEventListener('click', function () {
                var g = pgAtual;
                guardaPg(null); paraEspera();
                if (!g || !g.itens) return fechar();
                plano = g.plano || plano; valorPedido = g.valor || 0; itensPedido = g.itens;
                empPronta = false;   // aqui a pessoa quer corrigir os dados: mostra todos
                avisa(''); poeModo('pagar'); etapaPagamento = 1; pintaEtapa(); focaEtapa();
            });
            // celular, mesma aba: o pedido está salvo; ao tocar em "Continuar", segue para o Mercado Pago sem perder a guarda
            resBtn.addEventListener('click', function () { if (aguardandoPg && pgAtual) { pgAtual.em = pgAtual.em || Date.now(); guardaPg(pgAtual); estadoEspera('Conclua o pagamento no Mercado Pago. Voltando para cá, conferimos sozinhos.', true); } });

            function vaiParaPagamento(n, emp) {
                btn.disabled = true; btn.classList.add('decolando'); btnTx.textContent = 'Gerando pagamento seguro…'; avisa('');
                if (card.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
                // festa primeiro: o link do pagamento é gerado enquanto o confete cai, e só depois a pessoa é levada ao Mercado Pago
                festa(btn);
                var festaAcaba = new Promise(function (ok) { setTimeout(ok, 1400); });
                abaPg = null;
                var ctl = new AbortController(), limite = setTimeout(function () { ctl.abort(); }, 20000);
                fetch(FN_PAGAMENTO, {
                    method: 'POST', signal: ctl.signal,
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({nome: n, empresa: emp, email: email.value.trim(), telefone: foneDigitos(),
                        endereco: {cep: cepDigitos(), rua: ent('Rua').value.trim(), numero: ent('Numero').value.trim(), bairro: ent('Bairro').value.trim(), cidade: ent('Cidade').value.trim(), uf: ent('Uf').value.trim().toUpperCase()},
                        site: itensPedido.site !== false, cartoes: itensPedido.cartoes, tags: itensPedido.tags, chaveiros: itensPedido.chaveiros || 0, crm: itensPedido.crm === true})
                }).then(function (r) {
                    return r.json().catch(function () { return {}; }).then(function (j) {
                        if (!r.ok || !j.url) { var e = new Error(j.erro || 'sem link'); e.servidor = !!j.erro; e.status = r.status; throw e; }
                        return j;
                    });
                })
                .then(function (j) { return festaAcaba.then(function () { return j; }); })
                .then(function (j) {
                    clearTimeout(limite);
                    salvaDados();
                    if (j.pedido) guardaPg({pedido: j.pedido, url: j.url, em: Date.now(), plano: plano, valor: valorPedido, itens: itensPedido});
                    // celular: segue na mesma aba (o retorno do Mercado Pago e a conferência ao recarregar continuam valendo)
                    if (celular() || !j.pedido) { location.href = j.url; return; }
                    try { abaPg = window.open(j.url, '_blank'); } catch (err) { abaPg = null; }
                    if (!abaPg) { location.href = j.url; return; }   // nova aba bloqueada: segue na mesma
                    esperaPagamento(lePg() || {pedido: j.pedido, url: j.url, em: Date.now()});
                })
                .catch(function (err) {
                    clearTimeout(limite);
                    try { if (abaPg) abaPg.close(); } catch (e2) {}
                    abaPg = null;
                    // o servidor diz o que está errado: leva a pessoa direto ao campo, em vez de repetir a mesma tela
                    var msg = String(err && err.message || ''), alvoK = null, txt;
                    if (err && err.servidor) {
                        if (/e-mail/i.test(msg)) { alvoK = 'Email'; txt = 'Confira o seu e-mail: ele parece incompleto.'; }
                        else if (/whatsapp/i.test(msg)) { alvoK = 'Fone'; txt = 'Confira o WhatsApp: digite o DDD e o número.'; }
                        else if (/endere/i.test(msg)) { alvoK = primeiroInvalido(ENTREGA) || 'Rua'; txt = 'Confira o endereço de entrega.'; }
                        else if (/nome/i.test(msg)) { alvoK = limpa(nome).length < 2 ? 'Nome' : 'Emp'; txt = 'Confira o seu nome e o nome da empresa.'; }
                        else txt = msg.charAt(0).toUpperCase() + msg.slice(1) + '.';
                    } else if (err && err.name === 'AbortError') txt = 'O pagamento demorou para responder. Confira a internet e toque de novo: seus dados continuam aqui.';
                    else if (navigator.onLine === false) txt = 'Você está sem internet. Reconecte e toque de novo: seus dados continuam aqui.';
                    else txt = 'Não conseguimos abrir o pagamento agora. Seus dados continuam aqui: toque de novo.';
                    if (alvoK === 'Emp') empPronta = false;
                    poeModo('pagar');
                    var ps = passos(), idx = ps.length;
                    if (alvoK) for (var i = 0; i < ps.length; i++) if (ps[i].campos.indexOf(alvoK) >= 0) { idx = i + 1; break; }
                    etapaPagamento = idx; pintaEtapa();
                    if (alvoK) {
                        if (ENTREGA.indexOf(alvoK) >= 0) { editaEnd = true; card.classList.remove('sem-end'); resumoEnd(); }
                        caixa(alvoK).classList.add('erro');
                    }
                    avisa(txt, !alvoK);
                });
            }

            // volta do Mercado Pago (ou recarregou a página): com pedido aberto, a tela de espera confere sozinha
            function retomaPagamento() {
                var st = /[?&]pagamento=(aprovado|pendente|falhou)/.exec(location.search);
                if (st) { try { history.replaceState(null, '', location.pathname); } catch (err) {} }
                var g = lePg();
                if (g) return esperaPagamento(g, st && st[1] === 'falhou' ? 'falhou' : null);
                if (!st) return false;
                var T = {
                    aprovado: ['Pagamento aprovado!', 'Agora é só combinar a entrega e os dados do seu site com a gente.', 'Combinar a entrega no WhatsApp', 'Olá! Acabei de pagar meu pedido pelo site e quero combinar a entrega.'],
                    pendente: ['Pagamento em processamento', 'Assim que o Mercado Pago confirmar, seguimos com o seu pedido.', 'Falar no WhatsApp', 'Olá! Fiz um pedido pelo site e o pagamento está em processamento.'],
                    falhou: ['O pagamento não foi concluído', 'Nada foi cobrado. Você pode montar o pedido de novo ou falar com a gente para finalizar.', 'Falar no WhatsApp', 'Olá! Tentei pagar meu pedido pelo site e não consegui concluir.']
                }[st[1]];
                modo = 'resultado'; itensPedido = null;
                card.classList.remove('m-escolha', 'm-pagar', 'm-zap', 'm-espera');
                card.classList.add('m-resultado');
                tit.textContent = T[0]; sub.textContent = T[1];
                resBtn.textContent = T[2]; resBtn.target = '_blank';
                resBtn.href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(T[3]);
                mostraOv();
                if (st[1] === 'aprovado') setTimeout(function () { festa(resBtn); }, 500);
            }
            retomaPagamento();
            // voltou do checkout pelo botão do navegador (página restaurada da memória): nada de repetir o formulário
            window.addEventListener('pageshow', function (e) {
                if (!e.persisted) return;
                btn.disabled = false; btn.classList.remove('decolando');
                if (lePg()) return retomaPagamento();
                if (modo === 'pagar') { var et = etapaPagamento; poeModo('pagar'); etapaPagamento = et; pintaEtapa(); }
            });

            document.getElementById('orbX').addEventListener('click', fechar);
            ov.addEventListener('click', function (e) { if (e.target === ov) fechar(); });
            document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.classList.contains('on')) fechar(); });
            nome.addEventListener('input', function () { cNome.classList.remove('erro'); });
            empresa.addEventListener('input', function () { cEmp.classList.remove('erro'); });
            PARA_PAGAR.forEach(function (c) { if (c[0] !== 'Fone') ent(c[0]).addEventListener('input', function () { ent('Campo' + c[0]).classList.remove('erro'); }); });
            // CEP completo: busca rua, bairro e cidade. Se a consulta falhar, a pessoa digita.
            var cepBuscado = '', cepSt = document.getElementById('orbCepSt');
            function mostraEndereco(foco, aviso) {
                cepLocalizado = true; card.classList.remove('sem-end');
                cepSt.textContent = aviso || '';
                if (aviso) editaEnd = true;   // CEP não achado: os campos do endereço aparecem para digitar
                resumoEnd();
                if (foco && document.activeElement === ent('Cep')) ent(foco).focus();
            }
            ent('Cep').addEventListener('input', function () {
                var d = cepDigitos().slice(0, 8);
                this.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
                if (d.length !== 8) { cepBuscado = ''; cepSt.textContent = ''; return; }
                if (d === cepBuscado) return;
                cepBuscado = d;
                cepSt.textContent = 'Localizando endereço…';
                fetch('https://viacep.com.br/ws/' + d + '/json/').then(function (r) { return r.json(); }).then(function (j) {
                    if (cepDigitos() !== d) return;
                    if (j.erro) return mostraEndereco('Rua', 'CEP não localizado. Preencha o endereço.');
                    editaEnd = false;
                    [['Rua', j.logradouro], ['Bairro', j.bairro], ['Cidade', j.localidade], ['Uf', j.uf]].forEach(function (p) {
                        if (p[1]) { ent(p[0]).value = p[1]; ent('Campo' + p[0]).classList.remove('erro'); }
                    });
                    mostraEndereco(j.logradouro ? 'Numero' : 'Rua');
                }).catch(function () { if (cepDigitos() === d) mostraEndereco('Rua', 'Não conseguimos localizar agora. Preencha o endereço.'); });
            });
            var GUARDA_DADOS = 'saturno_checkout', CAMPOS_SALVOS = ['Email', 'Fone', 'Cep', 'Rua', 'Numero', 'Bairro', 'Cidade', 'Uf'];
            function salvaDados() { try { var d = {}; CAMPOS_SALVOS.forEach(function (k) { d[k] = ent(k).value.trim(); }); localStorage.setItem(GUARDA_DADOS, JSON.stringify(d)); } catch (err) {} }
            (function () {
                var d = null;
                try { d = JSON.parse(localStorage.getItem(GUARDA_DADOS) || 'null'); } catch (err) {}
                if (!d) return;
                CAMPOS_SALVOS.forEach(function (k) { if (d[k] && !ent(k).value) ent(k).value = String(d[k]).slice(0, 120); });
                if (cepDigitos().length === 8 && ent('Rua').value.trim().length >= 3) { cepLocalizado = true; cepBuscado = cepDigitos(); }
            })();
            fone.addEventListener('input', function () {
                cFone.classList.remove('erro');
                var d = foneDigitos().slice(0, 11);
                fone.value = d.length > 6 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4) : d.length > 2 ? '(' + d.slice(0, 2) + ') ' + d.slice(2) : d;
            });

            // Mantém o teclado e a geometria estáveis até o clique concluir.
            // O botão fica fora da área dos campos e nunca encobre um input.
            var toqueBtn = 0;
            btn.addEventListener('pointerdown', function (e) {
                toqueBtn = Date.now();
                if (modo === 'pagar' && e.isPrimary && e.button === 0) e.preventDefault();
            });

            card.addEventListener('submit', function (e) {
                e.preventDefault();
                if (btn.disabled) return;
                if (modo === 'pagar' && itensPedido) {
                    var ps = passos(), p = ps[etapaPagamento - 1];
                    if (p.campos === ENTREGA && cepDigitos().length === 8 && card.classList.contains('sem-end')) mostraEndereco();
                    var falta = primeiroInvalido(p.campos);
                    if (falta) {
                        var alvo = entrada(falta), ativo = document.activeElement;
                        // "próximo" do teclado: o campo seguinte ainda está vazio, então só leva o cursor até ele, sem marcar erro
                        var porToque = Date.now() - toqueBtn < 1500;
                        if (!porToque && !alvo.value.trim() && ativo !== alvo && p.campos.some(function (k) { return entrada(k) === ativo && valido(k); })) { alvo.focus(); return; }
                        if (END_AUTO.indexOf(falta) >= 0 && card.classList.contains('end-resumido')) { editaEnd = true; resumoEnd(); }
                        p.campos.forEach(function (k) { caixa(k).classList.toggle('erro', k === falta || (!valido(k) && entrada(k).value.trim() !== '')); });
                        return erro(caixa(falta), alvo);
                    }
                    p.campos.forEach(function (k) { caixa(k).classList.remove('erro'); });
                    avisa('');
                    if (etapaPagamento < ps.length) { etapaPagamento++; pintaEtapa(); return focaEtapa(); }
                    // última etapa: confere se nada ficou para trás nas anteriores
                    var volta1 = etapaInicial();
                    if (volta1 < etapaPagamento) { etapaPagamento = volta1; pintaEtapa(); var k1 = primeiroInvalido(ps[volta1 - 1].campos); return erro(caixa(k1), entrada(k1)); }
                }
                var n = limpa(nome);
                var emp = limpa(empresa);
                cNome.classList.toggle('erro', n.length < 2);
                cEmp.classList.toggle('erro', emp.length < 2);
                if (n.length < 2) return erro(cNome, nome);
                if (emp.length < 2) return erro(cEmp, empresa);
                n = capitaliza(n);
                try { localStorage.setItem('saturno_nome', n); localStorage.setItem('saturno_empresa', emp); } catch (err) {}
                if (modo === 'pagar' && itensPedido) {
                    PARA_PAGAR.forEach(function (c) { ent('Campo' + c[0]).classList.toggle('erro', !c[1]()); });
                    var falta = faltando();
                    if (falta) return erro(ent('Campo' + falta), ent(falta));
                    return vaiParaPagamento(n, emp);
                }
                registrarNaCrm({nome: n, empresa: emp, pedido: plano, valor: valorPedido});
                var texto = 'Olá! Sou ' + n + ', da empresa ' + emp + '. Vim pelo site e ' + 'quero fazer o pedido: ' + plano + '. Pode me passar os detalhes?';
                var link = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(texto);
                btn.disabled = true; btn.classList.add('decolando');
                // festa primeiro, WhatsApp logo depois: abrir na hora esconderia o confete atrás da aba nova
                festa(btn);
                setTimeout(function () {
                    // se o navegador bloquear a aba nova (comum no iPhone depois da espera), abre na mesma aba
                    var aba = window.open(link, '_blank');
                    if (aba) { try { aba.opener = null; } catch (err) {} } else { location.href = link; }
                    setTimeout(fechar, 150);
                }, 1200);
            });

            })();
    
