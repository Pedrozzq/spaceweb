    (function () {
        var CW = 'https://whatsapp-chatwoot.fycoqq.easypanel.host/public/api/v1/inboxes/1CvoySLVaeBG4xfmzCx7vkzd';
        var CHAVE = 'saturno_ia', VALIDADE = 24 * 3600 * 1000, SEM_RESPOSTA = 60000, SILENCIO = 4000;
        var LIMITE = 8, CHAVE_USO = 'saturno_ia_uso';   // mensagens por visitante; não zera com "Nova conversa" nem quando a sessão vence
        var FONE = '5531920067518';

        var $ = function (id) { return document.getElementById(id); };
        var ov = $('sai-ov'), msgsEl = $('sai-msgs'), fio = $('sai-fio'), txt = $('sai-texto'), env = $('sai-env'), caixa = $('sai-caixa'), desce = $('sai-desce'), abridor = $('sai-btn');
        var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

        var aberto = false, historico = [];     // historico: o que foi dito nesta visita (usado no link do WhatsApp)
        var sessao = leSessao(), ultimoId = 0, carregado = false, espera = null, tVigia = null, linhaPensa = null, geracao = 0;
        var usoMemoria = 0, despediu = false;

        // ---------- limite de mensagens por visitante ----------
        function leUso() {
            var n = 0;
            try { n = parseInt(localStorage.getItem(CHAVE_USO), 10) || 0; } catch (e) {}
            return Math.max(n, usoMemoria, (sessao && sessao.qtd) || 0);   // sessao.qtd: contagem de quem já conversava antes deste limite
        }
        function gravaUso(n) {
            usoMemoria = n;
            try { localStorage.setItem(CHAVE_USO, String(n)); } catch (e) {}
        }
        function esgotou() { return leUso() >= LIMITE; }
        function travaCampo() {
            caixa.classList.add('travada');
            txt.value = ''; txt.disabled = true; env.disabled = true; micBtn.hidden = true;
            txt.placeholder = 'Continue pelo WhatsApp';
            txt.style.height = '';
        }
        // última mensagem do agente, depois de terminar a resposta: leva o cliente para o WhatsApp
        function despedida(animar) {
            if (despediu || !esgotou()) return;
            despediu = true;
            travaCampo();
            entraConversa(false);
            linhaIa('Nossa conversa por aqui chegou ao limite, mas ela continua no WhatsApp. É só tocar no botão abaixo.', animar, false, { whatsapp: true });
            vaiProFim(animar);
        }

        // ---------- sessão ----------
        function leSessao() {
            try {
                var s = JSON.parse(localStorage.getItem(CHAVE) || 'null');
                if (s && s.src && s.conv && Date.now() - s.em < VALIDADE) return s;
            } catch (e) {}
            return null;
        }
        function guardaSessao() {
            try { if (sessao) localStorage.setItem(CHAVE, JSON.stringify(sessao)); else localStorage.removeItem(CHAVE); } catch (e) {}
        }

        // ---------- Chatwoot ----------
        function cw(caminho, corpo) {
            return fetch(CW + caminho, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : undefined)
                .then(function (res) {
                    if (!res.ok) { var e = new Error('HTTP ' + res.status); e.status = res.status; throw e; }
                    return res.json();
                });
        }
        function garanteConversa() {
            if (sessao) return Promise.resolve();
            return cw('/contacts', { name: 'Visitante do site' }).then(function (c) {
                return cw('/contacts/' + c.source_id + '/conversations', {}).then(function (conv) {
                    sessao = { src: c.source_id, conv: conv.id, em: Date.now(), qtd: 0 };
                    guardaSessao();
                });
            });
        }
        function caminhoMsgs(s) { return '/contacts/' + s.src + '/conversations/' + s.conv + '/messages'; }

        // ---------- rolagem ----------
        function pertoDoFim() { return msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 90; }
        function vaiProFim(suave) { msgsEl.scrollTo({ top: msgsEl.scrollHeight, behavior: suave && !calmo ? 'smooth' : 'auto' }); }
        msgsEl.addEventListener('scroll', function () { desce.classList.toggle('on', !pertoDoFim()); }, { passive: true });
        desce.addEventListener('click', function () { vaiProFim(true); });

        // ---------- texto das respostas: *negrito* do WhatsApp e links ----------
        function escreve(el, texto) {
            var partes = [];
            function poe(destino, t) {
                if (!t) return;
                var n = document.createTextNode('');
                destino.appendChild(n);
                partes.push({ n: n, s: t });
            }
            function linha(destino, t) {
                var re = /\*([^*\n]+)\*|((?:https?:\/\/|www\.)[^\s<]+)/g, m, resto = 0;
                while ((m = re.exec(t))) {
                    poe(destino, t.slice(resto, m.index));
                    if (m[1]) {
                        var b = document.createElement('strong'); poe(b, m[1]); destino.appendChild(b);
                        resto = re.lastIndex;
                    } else {
                        var url = m[2].replace(/[.,;:!?)]+$/, ''), a = document.createElement('a');
                        a.href = /^https?:/i.test(url) ? url : 'https://' + url;
                        a.target = '_blank'; a.rel = 'noopener noreferrer';
                        poe(a, url); destino.appendChild(a);
                        resto = m.index + url.length; re.lastIndex = resto;
                    }
                }
                poe(destino, t.slice(resto));
            }
            // "• item" ou "- item" no começo da linha vira item de lista com recuo
            var linhas = String(texto || '').split('\n'), item = /^\s*(?:[•·▪]|-(?=\s))\s*/;
            linhas.forEach(function (t, i) {
                if (item.test(t)) {
                    var li = document.createElement('span'); li.className = 'sai-li'; el.appendChild(li);
                    linha(li, t.replace(item, ''));
                    return;
                }
                linha(el, t);
                var prox = linhas[i + 1];
                if (prox !== undefined && !item.test(prox)) poe(el, '\n');
            });
            return partes;
        }
        function mostraTudo(partes) { partes.forEach(function (p) { p.n.nodeValue = p.s; }); }

function linhaEu(texto) {
            var d = document.getElementById('sai-dica'); if (d && !d.hidden) { d.hidden = true; document.getElementById('sai-perfil').classList.remove('chama'); }
            var l = document.createElement('div'); l.className = 'sai-linha eu';
            var b = document.createElement('div'); b.className = 'sai-bal'; b.textContent = texto;
            l.appendChild(b); fio.appendChild(l);
        }
        // o agente confirma o pedido com a linha: #PEDIDO# Nome | Empresa | Pedido | Valor (o fluxo pode tirar o # inicial)
                function extraiPedido(bruto) {
            var m = /(^|[ \t])[*_]*#?[ \t]*PEDIDO[ \t]*#[*_]*[ \t]*/im.exec(bruto), r = { texto: bruto, pedido: null };
            if (!m) return r;
            // os campos podem vir quebrados em mais de uma linha
            var linhas = bruto.slice(m.index + m[0].length).split('\n'), dados = linhas.shift();
            while (linhas.length && dados.split('|').length < 4 && (/\|\s*$/.test(dados) || !dados.trim() || linhas[0].indexOf('|') >= 0)) dados += ' ' + linhas.shift();
            if (dados.indexOf('|') < 0) return r;   // "pedido #123" numa frase comum não é a linha do agente
            var c = dados.split('|').map(function (s) { return s.replace(/^[\s*_]+|[\s*_]+$/g, ''); });
            // nome e empresa podem faltar: a tela de pagamento pede o que não veio
            var soValor = /^(R\$)?\s*[\d.,]+$/i, nome = c[0], empresa = '', pedido = '', txtValor = '';
            if (c.length >= 4) { empresa = c[1]; pedido = c[2]; txtValor = c[3]; }
            else if (c.length === 3 && soValor.test(c[2])) { pedido = c[1]; txtValor = c[2]; }
            else if (c.length === 3) { empresa = c[1]; pedido = c[2]; }
            else { pedido = c[1]; }
            if (!pedido) return r;
            r.texto = (bruto.slice(0, m.index) + '\n' + linhas.join('\n')).trim();
            if (nome.length < 2) nome = '';
            if (empresa.length < 2 || /^(n\/?a|n[aã]o informad[oa]|sem empresa)$/i.test(empresa)) empresa = '';
            var valor = Number(txtValor.replace(/,\d{1,2}$/, '').replace(/\D/g, '')) || 0;
            r.pedido = { nome: nome, empresa: empresa, pedido: pedido, valor: valor, itens: null };
            var M = window.saturnoMontador, itens = M && document.getElementById('sps-cfg') ? lerItens(pedido) : null;
            if (itens) {   // o total sai da mesma regra do Monte Seu Plano, não do texto do agente
                r.pedido.itens = itens;
                r.pedido.valor = M.calcula(itens.c, itens.g, itens.crm, true, itens.k);
                r.pedido.pedido = M.resumo(itens.c, itens.g, itens.crm, true, itens.k) + ' (' + M.brl(r.pedido.valor) + ')';
            }
            return r;
        }
        // "Site + 4 cartões NFC + 2 chaveiros + 1 tag + CRM" vira quantidades. Outro tipo de pedido volta null e segue pelo botão do WhatsApp.
        function lerItens(txt) {
            var t = String(txt || '').replace(/\bsem\s+\S+(\s+\S+)?/gi, ' ');
            if (!/\bsite\b/i.test(t) || /espelho|campanha|card[aá]pio/i.test(t)) return null;
            var NUM = {um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10};
            function qtd(item) {
                var m = new RegExp('(\\d+|' + Object.keys(NUM).join('|') + ')\\s+' + item, 'i').exec(t);
                if (m) return /^\d/.test(m[1]) ? Math.min(200, parseInt(m[1], 10)) : NUM[m[1].toLowerCase()];
                return new RegExp(item, 'i').test(t) ? 1 : 0;
            }
            return {c: qtd('cart'), g: qtd('tags?\\b'), k: qtd('chaveir'), crm: /\bcrm\b/i.test(t)};
        }
        function registraPedido(p) {
            var chave = [p.nome, p.empresa, p.pedido, p.valor].join('|');
            if (!p.nome || !p.empresa) return;   // sem esses dados, quem registra é a tela de pagamento
            if (!sessao || sessao.crm === chave) return;   // o mesmo pedido entra uma vez só
            sessao.crm = chave; guardaSessao();
            if (window.saturnoRegistrarPedido) window.saturnoRegistrarPedido({ nome: p.nome, empresa: p.empresa, pedido: p.pedido, valor: p.valor });
        }
        // mesmo cartão do Monte Seu Plano, já preenchido e editável
        function poeCartaoPedido(el, p) {
            if (p.whatsapp) return poeBotaoWhatsApp(el);
            var M = window.saturnoMontador, base = document.getElementById('sps-cfg');
            if (!p.itens || !M || !base) return poeBotaoPedido(el, p);
            var c = base.cloneNode(true);
            c.removeAttribute('id'); c.classList.add('sai-cfg');
            c.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
            c.querySelectorAll('label[for]').forEach(function (n) { n.removeAttribute('for'); });
            var campo = function (alvo) { return c.querySelector('[data-alvo="' + alvo + '"]').parentNode.querySelector('input'); };
            var cI = campo('sp-n'), gI = campo('sp-g'), kI = campo('sp-k'), crm = c.querySelector('[data-item="crm"]'), site = c.querySelector('[data-item="site"]');
            var pedir = c.querySelector('.sp-pedir');
            var det = c.querySelector('.sp-det'), preco = c.querySelector('.sp-total strong');
            cI.value = p.itens.c; gI.value = p.itens.g; kI.value = p.itens.k || 0; crm.checked = false;   // CRM retirado das opções site.checked = p.itens.site !== false;
            function pinta() {
                var nc = M.val(cI), ng = M.val(gI), nk = M.val(kI), total = M.calcula(nc, ng, crm.checked, site.checked, nk);
                det.textContent = M.resumo(nc, ng, crm.checked, site.checked, nk);
                if (M.pintaPromo) M.pintaPromo(c, site.checked);
                preco.textContent = M.brl(total);
                preco.parentNode.querySelector('.sp-parcelas').textContent = '4x de ' + M.brl(total / 4) + ' sem juros';
                pedir.disabled = !total;
                c.querySelectorAll('.sp-qtd button').forEach(function (b) {
                    var inp = b.parentNode.querySelector('input'), v = M.val(inp);
                    b.disabled = +b.getAttribute('data-passo') < 0 ? v <= +inp.min : v >= +inp.max;
                });
            }
            c.querySelectorAll('.sp-qtd button').forEach(function (b) {
                b.addEventListener('click', function () {
                    var inp = b.parentNode.querySelector('input');
                    inp.value = M.val(inp) + (+b.getAttribute('data-passo')); inp.value = M.val(inp); pinta();
                });
            });
            [cI, gI, kI].forEach(function (inp) {
                inp.addEventListener('input', function () { if (inp.value !== '') pinta(); });
                inp.addEventListener('blur', function () { inp.value = M.val(inp); pinta(); });
            });
            crm.addEventListener('change', pinta);
            site.addEventListener('change', function () { if (M.ajustaCartoes) M.ajustaCartoes(cI, site.checked); pinta(); });
            var oque = c.querySelector('.sp-oque');
            if (oque) { oque.target = '_blank'; oque.rel = 'noopener'; }
            pedir.addEventListener('click', function () {
                cI.value = M.val(cI); gI.value = M.val(gI); kI.value = M.val(kI);
                var nc = +cI.value, ng = +gI.value, nk = +kI.value, total = M.calcula(nc, ng, crm.checked, site.checked, nk);
                if (!total) return;
                window.saturnoEscolherPlano(M.resumo(nc, ng, crm.checked, site.checked, nk) + ' (' + M.brl(total) + ')', null, true, total, {cartoes: nc, tags: ng, chaveiros: nk, crm: crm.checked, site: site.checked}, {nome: p.nome, empresa: p.empresa});
                var campoEmp = document.getElementById('orbEmpresa');
                if (p.empresa && campoEmp) campoEmp.value = p.empresa;
            });
            pinta();
            el.appendChild(c);
        }
        function poeBotaoPedido(el, p) {
            var msg = 'Olá! ' + (p.nome ? 'Sou ' + p.nome + (p.empresa ? ', da empresa ' + p.empresa : '') + '. ' : '') + 'Vim pelo site e ' +
                'quero fazer o pedido: ' + p.pedido + '. Pode me passar os detalhes?';
            var a = document.createElement('a');
            a.className = 'sai-pedido'; a.target = '_blank'; a.rel = 'noopener noreferrer';
            a.href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(msg);
            a.innerHTML = '<i class="ph-fill ph-whatsapp-logo" aria-hidden="true"></i>';
            a.appendChild(document.createTextNode('Enviar pedido no WhatsApp'));
            el.appendChild(a);
        }
        function poeBotaoWhatsApp(el) {
            var a = document.createElement('a');
            a.className = 'sai-pedido'; a.target = '_blank'; a.rel = 'noopener noreferrer';
            a.href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent('Olá! Vim pelo chat do site e quero continuar o atendimento.');
            a.innerHTML = '<i class="ph-fill ph-whatsapp-logo" aria-hidden="true"></i>';
            a.appendChild(document.createTextNode('Continuar no WhatsApp'));
            el.appendChild(a);
        }

        function criaLinhaIa(aviso) {
            var ant = linhaPensa ? linhaPensa.previousElementSibling : fio.lastElementChild;
            var l = document.createElement('div');
            l.className = 'sai-linha ia' + (ant && ant.classList.contains('ia') ? ' seq' : '');
            var av = document.createElement('span'); av.className = 'sai-esfera sai-av'; av.setAttribute('aria-hidden', 'true');
            var t = document.createElement('div'); t.className = 'sai-txt' + (aviso ? ' aviso' : '');
            l.appendChild(av); l.appendChild(t);
            fio.insertBefore(l, linhaPensa || null);
            return t;
        }

        // ---------- efeito de digitação: uma resposta por vez, com pausa nas pontuações ----------
        var fila = [], digitando = null, tDigita = null;
        function custo(c) { return /[.!?]/.test(c) ? 7 : /[,;:]/.test(c) ? 3 : c === '\n' ? 5 : 1; }
        function proxima() {
            clearTimeout(tDigita);
            if (digitando || !fila.length) return;
            var item = fila.shift(), alvo = criaLinhaIa(item.aviso), partes = escreve(alvo, item.texto);
            var peso = 0;
            partes.forEach(function (p) { for (var k = 0; k < p.s.length; k++) peso += custo(p.s.charAt(k)); });
            // respostas longas aceleram para terminar em até 7 s
            var ritmo = Math.max(65, peso / 7), ip = 0, ic = 0, saldo = 0, ult = performance.now();
            var cursor = document.createElement('span'); cursor.className = 'sai-cursor'; cursor.setAttribute('aria-hidden', 'true');
            digitando = {
                fim: function () { clearTimeout(tDigita); mostraTudo(partes); cursor.remove(); digitando = null; if (item.pedido || item.depois) { var perto = pertoDoFim(); if (item.pedido) poeCartaoPedido(alvo, item.pedido); if (item.depois) item.depois(alvo); if (perto) vaiProFim(true); } }
            };
            function passo() {
                // conta pelo tempo real: se a aba ficar em segundo plano, o texto alcança ao voltar
                var agora = performance.now(), segue = pertoDoFim();
                saldo += (agora - ult) / 1000 * ritmo; ult = agora;
                while (saldo > 0 && ip < partes.length) {
                    var p = partes[ip];
                    saldo -= custo(p.s.charAt(ic));
                    var cod = p.s.charCodeAt(ic); ic += cod >= 0xD800 && cod <= 0xDBFF ? 2 : 1;   // não corta emoji ao meio
                    p.n.nodeValue = p.s.slice(0, ic);
                    p.n.parentNode.insertBefore(cursor, p.n.nextSibling);
                    if (ic >= p.s.length) { ip++; ic = 0; }
                }
                if (segue) vaiProFim(false);
                if (ip >= partes.length) {
                    digitando.fim();
                    if (fila.length) tDigita = setTimeout(proxima, 350);
                    return;
                }
                tDigita = setTimeout(passo, 28);
            }
            passo();
        }
        // termina na hora o que falta digitar (a pessoa enviou outra mensagem ou fechou o chat)
        function terminaDigitacao() {
            clearTimeout(tDigita);
            if (digitando) digitando.fim();
            while (fila.length) { var item = fila.shift(), alvo = criaLinhaIa(item.aviso); mostraTudo(escreve(alvo, item.texto)); if (item.pedido) poeCartaoPedido(alvo, item.pedido); if (item.depois) item.depois(alvo); }
        }
        function cancelaDigitacao() { clearTimeout(tDigita); fila = []; digitando = null; }

        function linhaIa(texto, animar, aviso, pedido, depois) {
            if (animar) $('sai-voz').textContent = texto || 'Pedido pronto para conferir e enviar.';   // leitor de tela recebe a mensagem inteira, uma vez
            if (animar) { fila.push({ texto: texto, aviso: aviso, pedido: pedido, depois: depois }); proxima(); return; }
            var alvo = criaLinhaIa(aviso);
            mostraTudo(escreve(alvo, texto));
            if (pedido) poeCartaoPedido(alvo, pedido);
            if (depois) depois(alvo);
        }
        function mostraPensando() {
            tiraPensando();
            var l = document.createElement('div'); l.className = 'sai-linha ia sai-pensa';
            l.innerHTML = '<span class="sai-esfera sai-av" aria-hidden="true"></span><div class="sai-txt" role="status">Pensando…</div>';
            fio.appendChild(l); linhaPensa = l;
        }
        function tiraPensando() { if (linhaPensa) { linhaPensa.remove(); linhaPensa = null; } }

        // a caixa de texto desliza do centro para o rodapé quando a conversa começa
        function entraConversa(animar) {
            if (ov.classList.contains('conversa')) return;
            var antes = caixa.getBoundingClientRect();
            ov.classList.add('conversa');
            if (!animar || calmo || !caixa.animate) return;
            var dy = antes.top - caixa.getBoundingClientRect().top;
            if (dy) caixa.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
        }

        // ---------- mensagens novas: rápido enquanto espera uma resposta; devagar com o chat aberto (a equipe pode assumir) ----------
        function agendaBusca(ms) {
            clearTimeout(tVigia);
            if (aberto || espera) tVigia = setTimeout(buscaMsgs, ms);
        }
        function buscaMsgs() {
            var s = sessao;
            if (!s) return;
            cw(caminhoMsgs(s)).then(function (lista) {
                if (s !== sessao) return;
                var restaurando = !carregado, fim = pertoDoFim(), novas = 0;
                (Array.isArray(lista) ? lista : []).forEach(function (m) {
                    if (m.id <= ultimoId) return;
                    ultimoId = m.id;
                    if (m.private || !m.content) return;
                    if (m.message_type === 1) {
                        if (espera) { espera.recebeuEm = Date.now(); tiraPensando(); }
                        if (!restaurando && guia && guia.retoma) guia.respondida = true;
                        var lida = extraiPedido(String(m.content));
                        linhaIa(lida.texto, !restaurando, false, lida.pedido);
                        if (lida.pedido) registraPedido(lida.pedido);
                        historico.push({ role: 'assistant', content: lida.texto });
                        novas++;
                    } else if (m.message_type === 0 && restaurando) { linhaEu(semContexto(String(m.content))); novas++; }
                });
                carregado = true;
                if (novas) {
                    entraConversa(false);
                    if (restaurando || fim) vaiProFim(!restaurando);
                }
            }).catch(function (e) {
                // conversa que não existe mais: volta para o começo
                if (e && (e.status === 404 || e.status === 401) && s === sessao && !espera) { sessao = null; guardaSessao(); }
            }).then(function () {
                if (espera) {
                    var agora = Date.now(), ep = espera;
                    if (ep.recebeuEm && agora - ep.recebeuEm > SILENCIO) espera = null;
                    else if (!ep.recebeuEm && agora - ep.desde > SEM_RESPOSTA) {
                        espera = null; tiraPensando();
                        if (!esgotou()) {
                            linhaIa('Estou demorando para responder. Se preferir, feche este chat e use o botão do WhatsApp no canto da página.', true, true);
                            vaiProFim(true);
                        }
                    }
                }
                if (!espera && guia && guia.retoma && (guia.respondida || Date.now() - guia.retoma > SEM_RESPOSTA)) retomaGuia();
                if (!espera) despedida(carregado && aberto && ultimoId > 0);
                agendaBusca(espera ? 1500 : 6000);
            });
        }

        // ---------- enviar ----------
        function envia(texto) {
            texto = (texto || '').trim();
            if (!texto) return;
            entraConversa(true);
            terminaDigitacao();
            if (esgotou()) { despedida(true); return; }
            var minha = ++geracao;
            gravaUso(leUso() + 1);      // conta já no envio, para mensagens em sequência não passarem do limite
            if (esgotou()) travaCampo();
            historico.push({ role: 'user', content: texto });
            tiraPensando(); linhaEu(texto); mostraPensando(); vaiProFim(true);
            espera = null;

            function manda(jaTentou) {
                var ctx = contextoGuia();
                garanteConversa().then(function () {
                    return cw(caminhoMsgs(sessao), { content: ctx ? texto + '\n\n' + ctx : texto });
                }).then(function (m) {
                    if (minha !== geracao) return;
                    carregado = true;
                    if (m && m.id > ultimoId) ultimoId = m.id;
                    espera = { desde: Date.now(), recebeuEm: 0 };
                    agendaBusca(1500);
                }).catch(function (e) {
                    if (minha !== geracao) return;
                    if (!jaTentou && e && (e.status === 404 || e.status === 401)) { sessao = null; guardaSessao(); return manda(true); }
                    historico.pop(); tiraPensando();
                    gravaUso(Math.max(0, leUso() - 1));   // não entregue: não conta
                    destravaCampo();
                    linhaIa('Tive um problema de conexão e sua mensagem não foi enviada. Tente de novo ou use o botão do WhatsApp no canto da página, fechando este chat.', true, true);
                    if (!txt.value) { txt.value = texto; ajusta(); }
                    vaiProFim(true);
                });
            }
            manda(false);
        }

        // ---------- campo de texto ----------
        var toque = window.matchMedia && matchMedia('(pointer: coarse)').matches;
        function ajusta() {
            txt.style.height = 'auto';
            txt.style.height = Math.min(txt.scrollHeight, 152) + 'px';
            txt.style.overflowY = txt.scrollHeight > 152 ? 'auto' : 'hidden';
            env.disabled = txt.disabled || !txt.value.trim();
        }
        function destravaCampo() {
            if (esgotou() || !txt.disabled) return;
            caixa.classList.remove('travada');
            txt.disabled = false; txt.placeholder = DICA; micBtn.hidden = !reconhecedor();
        }
        function enviaTexto() {
            paraMic(); var t = txt.value; txt.value = ''; ajusta();
            if (t.trim() && guiaOuve(t)) { if (!toque) txt.focus(); return; }
            envia(t); if (!toque) txt.focus();
        }

        // ---------- microfone: o navegador transcreve a fala para o campo de texto ----------
        var micBtn = $('sai-mic'), rec = null, DICA = txt.placeholder;
        function reconhecedor() { return window.SpeechRecognition || window.webkitSpeechRecognition; }
        micBtn.hidden = !reconhecedor();   // navegador sem suporte: o botão não aparece
        function micVisual(ligado) {
            micBtn.classList.toggle('on', ligado);
            micBtn.setAttribute('aria-pressed', ligado ? 'true' : 'false');
            micBtn.setAttribute('aria-label', ligado ? 'Parar de ouvir' : 'Falar em vez de digitar');
        }
        function paraMic() {
            if (!rec) return;
            var r = rec; rec = null;
            r.onresult = r.onerror = r.onend = null;
            try { r.abort(); } catch (e) {}
            micVisual(false); txt.placeholder = DICA;
        }
        function ligaMic() {
            var SR = reconhecedor();
            if (!SR) return;
            var r = new SR(), base = txt.value.trim();
            if (base) base += ' ';
            r.lang = 'pt-BR'; r.interimResults = true; r.continuous = false;
            r.onresult = function (e) {
                var dito = '';
                for (var i = 0; i < e.results.length; i++) dito += e.results[i][0].transcript;
                txt.value = (base + dito).slice(0, 1000); ajusta();
            };
            r.onerror = function (e) {
                var negado = e.error === 'not-allowed' || e.error === 'service-not-allowed';
                paraMic();
                if (negado) txt.placeholder = 'Permita o microfone no navegador ou digite aqui';
            };
            r.onend = function () { rec = null; micVisual(false); txt.placeholder = DICA; if (!toque) txt.focus(); };
            try { r.start(); } catch (e) { return; }
            rec = r; micVisual(true); txt.placeholder = 'Ouvindo…';
        }
        micBtn.addEventListener('click', function () {
            if (!rec) { ligaMic(); return; }
            // parar de ouvir mantém o que já foi transcrito
            rec.stop();
        });
        txt.addEventListener('input', ajusta);
        // Enter envia e nunca quebra a linha; Shift+Enter continua quebrando
        var comShift = false;
        txt.addEventListener('keydown', function (e) {
            comShift = e.shiftKey;
            if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (txt.value.trim()) enviaTexto(); }
        });
        // teclados de celular nem sempre informam a tecla no keydown: pega a quebra de linha aqui
        txt.addEventListener('beforeinput', function (e) {
            if (e.inputType === 'insertLineBreak' && !comShift) { e.preventDefault(); if (txt.value.trim()) enviaTexto(); }
        });
        env.addEventListener('click', enviaTexto);

        // ---------- consultora: a IA conhece o projeto por etapas e monta o pedido ----------
        // Respostas em botões (ou digitadas). No fim aparece o mesmo cartão do Monte Seu Plano, editável,
        // e "Fazer meu pedido" leva ao mesmo funil (pagar pelo site ou WhatsApp). Perguntas livres vão para a IA com o contexto.
        var guia = null;
        var NUM_EXT = {um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, vinte: 20};
        function lerNumero(t) {
            t = String(t || '').toLowerCase();
            if (/\b(nenhum|nenhuma|zero|n[aã]o preciso|n[aã]o quero|agora n[aã]o)\b/.test(t)) return 0;
            if (/\bs[oó] eu\b/.test(t)) return 1;
            var m = /\d+/.exec(t);
            if (m) return Math.min(200, parseInt(m[0], 10));
            for (var k in NUM_EXT) if (new RegExp('(^|\\s)' + k + '(\\s|$)').test(t)) return NUM_EXT[k];
            return undefined;
        }
        function naEmpresa() { return guia.empresa ? 'na *' + guia.empresa + '*' : 'no seu negócio'; }
        // ramos: reconhecidos pelo nome da empresa ou pela resposta, cada um com o jeito que a Saturno ajuda a prosperar
        var RAMOS = {
            restaurante: {nome: 'Restaurante ou bar', frase: 'vi que vocês são do ramo de alimentação',
                re: /restaurante|pizzari|lanchonete|hamburg|burger|\bbar\b|boteco|\bcaf[eé]|cafeteria|padaria|panific|confeitaria|doceria|sorveteria|a[cç]a[ií]|bistr[oô]|churrascaria|sushi|temaki|japon[eê]s|cozinha|espetinho|pastel|marmit|delivery|cervejaria|chopp?eria|\bpub\b|gastro|food/i,
                ajuda: 'Para restaurantes e bares, a Saturno ajuda assim:\n• *Site com cardápio e WhatsApp*: o cliente vê os pratos, o endereço e já chama para pedir.\n• *Cartão por aproximação*: o cliente está à mesa, aproxima o celular do cartão e abre o cardápio. Conhece pratos, porções, bebidas e adicionais enquanto decide o pedido.\n• *Tag Google*: na mesa ou no caixa, leva o cliente direto para avaliar. Mais avaliações, mais confiança para quem busca "onde comer".'},
            saude: {nome: 'Saúde ou estética', frase: 'vi que vocês são da área de saúde e beleza',
                re: /cl[ií]nica|consult[oó]rio|odonto|dent[ai]|m[eé]dic|sa[uú]de|fisio|psic|nutri|est[eé]tica|sal[aã]o|barbearia|beleza|\bspa\b|manicure|\bunhas?\b|cabel|sobrancelha|depila|massag|pilates|academia|fitness|crossfit|yoga|veterin|laborat|terapi|derma|harmoniza|podolog|fonoaud/i,
                ajuda: 'Para saúde, beleza e estética, a Saturno ajuda assim:\n• *Site com agenda*: mostra seus serviços e leva direto para marcar pelo WhatsApp.\n• *Cartão por aproximação*: cada profissional passa contato e Instagram num toque, e as indicações crescem.\n• *Tag Google*: na recepção, multiplica as avaliações no Google, que é onde o cliente decide onde ir.'},
            imobiliaria: {nome: 'Imobiliária ou corretor', frase: 'vi que vocês são do mercado imobiliário',
                re: /imobili|im[oó]ve(l|is)|corretor(?!a de seguro)|realty|empreendimento|incorporadora|loteamento|condom[ií]nio/i,
                ajuda: 'Para imobiliárias e corretores, a Saturno ajuda assim:\n• *Site com seus imóveis*: um link profissional para mandar no WhatsApp e nos anúncios.\n• *Cartão por aproximação*: o cliente aproxima o celular e salva seu contato e seus imóveis na hora, sem cartão de papel perdido.\n• *Tag Google*: cada cliente atendido pode avaliar na hora, e quem pesquisa já encontra boas referências.'},
            loja: {nome: 'Loja ou varejo', frase: 'vi que vocês são do varejo',
                re: /\bloja|boutique|\bmoda\b|roupa|cal[cç]ado|[oó]tica|joalheri|semijoia|perfumaria|cosm[eé]tic|presente|papelaria|livraria|eletr[oô]nic|celulares|inform[aá]tica|m[oó]veis|decora[cç]|materia(l|is) de constru|supermercado|mercadinho|empor|varejo|\bstore\b|\bshop\b|magazine|atacad|distribuidora|pet ?shop|farm[aá]cia|drogaria|conveni[eê]ncia/i,
                ajuda: 'Para lojas, a Saturno ajuda assim:\n• *Site vitrine*: seus produtos e o WhatsApp a um toque, vendendo até com a loja fechada.\n• *Cartão por aproximação*: o vendedor passa o contato num toque e o cliente volta para comprar de novo.\n• *Tag Google*: no caixa, o cliente avalia a loja na hora, e quem pesquisa encontra opiniões reais.'},
            servicos: {nome: 'Serviços ou consultoria', frase: 'vi que vocês são uma empresa de serviços',
                re: /advoga|advocacia|jur[ií]dic|contab|consultor|ag[eê]ncia|marketing|engenharia|arquitet|seguro|financ|cr[eé]dito|escola|curso|educa|idioma|oficina|mec[aâ]nic|auto ?center|el[eé]tric|encanad|reforma|constru|limpeza|dedetiz|transport|log[ií]stic|eventos|fotogra|buffet|gr[aá]fica|tecnologia|software|\bti\b|servi[cç]o|solu[cç]|assessoria|coach|mentor|digital/i,
                ajuda: 'Para empresas de serviço, a Saturno ajuda assim:\n• *Site profissional*: seus serviços, resultados e contato reunidos para o cliente decidir rápido.\n• *Cartão por aproximação*: abre seu site na hora e mostra que sua empresa é moderna e confiável.\n• *Tag Google*: cada cliente atendido pode avaliar na hora, e quem pesquisa já chega confiando em você.'}
        };
        function detectaRamo(t) { for (var k in RAMOS) if (RAMOS[k].re.test(t || '')) return k; return ''; }
        // ---------- skills por nicho (pasta skills/skills-saturno-nfc): situações de venda e pergunta de diagnóstico ----------
        var SKILLS = null, skillsPromessa = null;
        function carregaSkills() {
            if (!skillsPromessa) skillsPromessa = fetch('skills/skills-saturno-nfc/catalogo.json')
                .then(function (r) { return r.ok ? r.json() : []; })
                .then(function (j) { SKILLS = Array.isArray(j) ? j : []; return SKILLS; })
                .catch(function () { SKILLS = []; return SKILLS; });
            return skillsPromessa;
        }
        // grupos das opções rápidas de ramo -> skill mais próxima
        var GRUPO_SKILL = { restaurante: 'Restaurante', saude: 'Clínica de estética', loja: 'Loja de roupas', servicos: 'Profissional autônomo', imobiliaria: 'Imobiliária' };
        function skillDo(ramo, ramoKey) {
            if (!SKILLS || !SKILLS.length) return null;
            var r = semAcento(ramo), achada = null;
            function porNome(n) { n = semAcento(n); for (var i = 0; i < SKILLS.length; i++) if (semAcento(SKILLS[i].nicho) === n) return SKILLS[i]; return null; }
            if (r) {
                achada = porNome(r);
                // "pizzaria artesanal" -> Pizzaria; "salão" -> Salão de beleza
                if (!achada) SKILLS.some(function (sk) {
                    var n = semAcento(sk.nicho), chave = n.split(/\s+e\s+|\s+/)[0];
                    if (n.indexOf(r) >= 0 || (chave.length >= 4 && r.indexOf(chave) >= 0)) { achada = sk; return true; }
                    return false;
                });
            }
            return achada || porNome(GRUPO_SKILL[ramoKey] || '') || porNome('Profissional autônomo');
        }
        function resumoSkill(sk) {
            return sk ? 'Skill do nicho: ' + sk.skill + ' (' + sk.nicho + '). Situações de venda para adaptar: ' + sk.situacoes.join(' / ') + ' Pergunta de diagnóstico: ' + sk.pergunta : '';
        }
        // mensagem de benefícios do ramo, logo antes da pergunta do objetivo
        function beneficios() {
            var r = RAMOS[guia.ramoKey], ini;
            if (guia.ramoAuto && r) ini = 'Prazer, *' + guia.empresa + '*! Pelo nome, ' + r.frase + '\n\n';
            else ini = 'Ótimo! ';
            var corpo = r ? r.ajuda : 'Para *' + guia.ramo.toLowerCase() + '*, a Saturno ajuda assim:\n• *Site profissional*: tudo sobre o seu negócio e o WhatsApp a um toque, trazendo clientes 24 horas por dia.\n• *Cartão por aproximação*: o cliente aproxima o celular e já tem seu contato e seu site, sem cartão de papel perdido.\n• *Tag Google*: o cliente aproxima o celular e avalia na hora. Mais estrelas, mais gente confiando em você antes mesmo de chamar.';
            var sk = skillDo(guia.ramo, guia.ramoKey);
            guia.skill = sk;
            var situ = sk && sk.situacoes && sk.situacoes.length ? '\n\n*Imagine esta situação:* ' + sk.situacoes[Math.floor(Math.random() * sk.situacoes.length)] : '';
            return ini + corpo + situ + '\n\nResultado: você apresenta o que oferece enquanto a pessoa está interessada e facilita o próximo passo da compra.';
        }
        function corrigeRamo() {
            linhaEu('Meu ramo é outro'); vaiProFim(true);
            guia.ramo = ''; guia.ramoKey = ''; guia.ramoAuto = false;
            for (var i = 0; i < ETAPAS.length; i++) if (ETAPAS[i].id === 'ramo') guia.etapa = i;
            pergunta('Sem problema! Qual é o *ramo* do negócio?');
        }
        var OBJETIVOS = {prof: 'Passar uma imagem mais profissional', aval: 'Receber mais avaliações no Google', crm: 'Captar e organizar clientes', tudo: 'Um pouco de tudo'};
        var ETAPAS = [
            {id: 'empresa', dica: 'Digite o nome da empresa',
                texto: function () { return 'Qual é o *nome da sua empresa*? É ele que vai nos cartões.'; },
                opcoes: function () { return [{t: 'Sou profissional autônomo', v: ''}]; },
                le: function (t, o) { if (o) return o.v; t = t.trim().replace(/\s+/g, ' '); return t.length >= 2 ? t.slice(0, 80) : undefined; },
                grava: function (v) {
                    guia.empresa = v;
                    var k = detectaRamo(v);   // "Pizzaria Bella" já diz o ramo: pula a pergunta
                    if (k) { guia.ramoKey = k; guia.ramo = RAMOS[k].nome; guia.ramoAuto = true; }
                },
                erro: 'Me diz o nome da empresa, por favor. Se ainda não tiver, toque em "Sou profissional autônomo".'},
            {id: 'ramo', dica: 'Ou digite o seu ramo',
                se: function () { return !guia.ramo; },
                texto: function () { return (guia.empresa ? 'Prazer, *' + guia.empresa + '*! ' : 'Perfeito! ') + 'Qual é o *ramo* do negócio? Assim eu te mostro como a Saturno ajuda no seu caso.'; },
                opcoes: function () { return ['restaurante', 'loja', 'saude', 'servicos', 'imobiliaria'].map(function (k) { return {t: RAMOS[k].nome, v: RAMOS[k].nome}; }); },
                le: function (t, o) { if (o) return o.v; t = t.trim(); return t.length >= 2 ? t.slice(0, 60) : undefined; },
                grava: function (v) { guia.ramo = v; guia.ramoKey = detectaRamo(v); guia.ramoAuto = false; },
                erro: 'Qual é o ramo? Pode tocar numa opção ou escrever com suas palavras.'},
            {id: 'nome', dica: 'Digite o nome da empresa',
                // quem tocou em "Sou profissional autônomo" ainda não disse o nome: pergunta de novo, já com o ramo em mãos
                se: function () { return !guia.empresa && !guia.pediuNome; },
                texto: function () { return 'Perfeito! E qual nome vai nos seus cartões e no site? Pode ser o *seu nome* ou o *nome do seu negócio*' + (guia.ramo ? ' de ' + guia.ramo.toLowerCase() : '') + '.'; },
                opcoes: function () { return [{t: 'Prefiro informar depois', v: ''}]; },
                le: function (t, o) { if (o) return o.v; t = t.trim().replace(/\s+/g, ' '); return t.length >= 2 ? t.slice(0, 80) : undefined; },
                grava: function (v) { guia.pediuNome = true; guia.empresa = v; },
                erro: 'Me diz o nome que vai nos cartões, por favor. Se preferir, toque em "Prefiro informar depois".'},
            {id: 'obj', dica: 'Ou conte com suas palavras',
                texto: function () { return beneficios() + '\n\nE o que você mais quer conquistar ' + naEmpresa() + ' agora?'; },
                opcoes: function () {
                    var o = Object.keys(OBJETIVOS).map(function (k) { return {t: OBJETIVOS[k], v: k}; });
                    if (guia.ramoAuto) o.push({t: 'Meu ramo é outro', ic: 'ph-pencil-simple', acao: corrigeRamo});
                    return o;
                },
                le: function (t, o) {
                    if (o) return o.v;
                    if (/tudo|todos|todas/i.test(t)) return 'tudo';
                    if (/avalia|google|estrela|nota/i.test(t)) return 'aval';
                    if (/client|venda|contato|lead|organiz|crm/i.test(t)) return 'crm';
                    return t.trim().length >= 2 ? 'prof' : undefined;
                },
                grava: function (v) { guia.obj = v; }},
            {id: 'cartoes', dica: 'Ou digite a quantidade',
                texto: function () { return 'Quantas pessoas ' + naEmpresa() + ' vão usar o *cartão por aproximação*? Cada uma recebe o seu, por *R$ 35*. Aproximou do celular, o site abre na hora.'; },
                opcoes: function () { return [{t: 'Só eu', v: 1}, {t: '2', v: 2}, {t: '3', v: 3}, {t: '5', v: 5}, {t: '10', v: 10}, {t: 'Nenhum por agora', v: 0}]; },
                le: function (t, o) { return o ? o.v : lerNumero(t); },
                grava: function (v) { guia.c = v; },
                erro: 'Me diz só a quantidade de cartões, por exemplo "4". Se não quiser nenhum, toque em "Nenhum por agora".'},
            {id: 'chaveiros', dica: 'Ou digite a quantidade',
                texto: function () { return 'E o *chaveiro Instagram*? Aproximou do celular, abre o *Instagram* ' + (guia.empresa ? 'da *' + guia.empresa + '*' : 'da sua empresa') + ' e a pessoa já segue na hora. Fica no molho de chaves da equipe ou de presente para clientes fiéis, e cada toque vira seguidor. *R$ 30* cada. Quantos você quer?'; },
                opcoes: function () { return [{t: '1', v: 1}, {t: '2', v: 2}, {t: '5', v: 5}, {t: '10', v: 10}, {t: 'Não preciso', v: 0}]; },
                le: function (t, o) { if (o) return o.v; if (/\b(n[aã]o|nenhum|dispenso)\b/i.test(t)) return 0; return lerNumero(t); },
                grava: function (v) { guia.k = v; },
                erro: 'Me diz só a quantidade de chaveiros, por exemplo "2". Se não quiser nenhum, toque em "Não preciso".'},
            {id: 'tags', dica: 'Ou digite a quantidade',
                texto: function () { return 'Para chover avaliação no Google: em quantos *balcões, mesas ou caixas* você quer a *tag de avaliação*? O cliente aproxima o celular e já cai na tela de avaliar. *R$ 40* cada.'; },
                opcoes: function () { return [{t: '1', v: 1}, {t: '2', v: 2}, {t: '3', v: 3}, {t: '5', v: 5}, {t: 'Não preciso', v: 0}]; },
                le: function (t, o) { return o ? o.v : lerNumero(t); },
                grava: function (v) { guia.g = v; },
                erro: 'Me diz só a quantidade de tags, por exemplo "2". Se não precisar, toque em "Não preciso".'},
            {id: 'crm', dica: 'Sim ou não?',
                texto: function () { return 'Quer incluir o *CRM Saturno*? É o painel que organiza o comercial ' + naEmpresa() + ': cada contato que chega pelo site, pelos cartões ou pelo WhatsApp vira um *lead no funil de vendas*, com histórico, tarefas e aviso no celular. Nenhum cliente esquecido, nenhuma venda no escuro.\n\n*R$ 90,00/mês*: o 1º mês vai junto com o pedido.'; },
                opcoes: function (semDuvida) { var o = [{t: 'Quero o CRM', v: true}, {t: 'Agora não', v: false}]; if (!semDuvida) o.push({t: 'O que é CRM?', v: '?'}); return o; },
                le: function (t, o) {
                    if (o) return o.v;
                    if (/o que [eé]|como funciona|\?/i.test(t)) return '?';
                    if (/\b(n[aã]o|agora n[aã]o|depois|dispenso)\b/i.test(t)) return false;
                    if (/\b(sim|quero|pode|claro|bora|inclui)\b/i.test(t)) return true;
                    return undefined;
                },
                explica: 'O *CRM Saturno* é uma plataforma online com *login próprio*: entrando com ele, você *altera o seu site* (textos, preços, fotos e avisos), faz a *gestão de pedidos* e a *gestão de clientes*, tudo em um só painel. Junta também leads, conversas do WhatsApp e mensalidades: você abre e já sabe quem precisa de resposta, o que está para vencer e quanto está entrando.\n\n' +
                    '• *Login para alterar o site*: mude textos, preços, fotos e avisos na hora, sem depender de ninguém.\n' +
                    '• *Funil de vendas visual*: cada negociação por etapa, em tabela ou em colunas de arrastar e soltar, com o valor em jogo em cada etapa.\n' +
                    '• *WhatsApp dentro do CRM*: converse sem sair do painel. Contato novo vira lead sozinho, sem digitar nada.\n' +
                    '• *Ficha completa do cliente*: dados, notas, tarefas, pedidos e o que ele já comprou, tudo no mesmo lugar.\n' +
                    '• *Tarefas e avisos no celular*: lembrete de retorno no dia certo e aviso de lead novo, pedido e mensagem.\n' +
                    '• *Pedidos e estoque*: pedidos do site e do WhatsApp entram sozinhos, com pagamento, rastreio e etiqueta de envio.\n' +
                    '• *Mensalidades*: receita recorrente, vencimentos e atrasos em uma tela.\n' +
                    '• *Relatórios*: conversão, faturamento, ticket médio, origem dos leads, motivos de perda e margem de lucro de cada produto.\n' +
                    '• *Mensagens prontas*: proposta, retorno, envio e cobrança direto no WhatsApp do cliente.\n\n' +
                    'Cada pessoa da equipe tem o próprio login e o histórico fica com a empresa, não com quem saiu. Funciona no navegador, no computador ou no celular, sem instalar nada, e importa suas planilhas.\n\n' +
                    'Custa *R$ 90,00/mês*, e o 1º mês vai junto com o pedido. Quer incluir?',
                grava: function (v) { guia.crm = v; },
                erro: 'Quer incluir o CRM no pedido? Toque em "Quero o CRM" ou "Agora não".'}
        ];
        function poeChips(alvo, opcoes) {
            var box = document.createElement('div'); box.className = 'sai-chips';
            opcoes.forEach(function (o) {
                var b = document.createElement('button'); b.type = 'button'; b.className = 'sai-chip' + (o.forte ? ' forte' : '');
                if (o.ic) b.innerHTML = '<i class="ph ' + o.ic + '" aria-hidden="true"></i>';
                b.appendChild(document.createTextNode(o.t));
                b.addEventListener('click', function () { if (!box.parentNode) return; if (o.acao) { box.remove(); return o.acao(); } responde(o.t, o); });
                box.appendChild(b);
            });
            alvo.appendChild(box);
            if (guia) guia.chips = box;
        }
        function fala(texto, opcoes, pedido) {
            var g = guia;
            mostraPensando(); vaiProFim(true);
            setTimeout(function () {
                if (g !== guia) return;
                tiraPensando();
                linhaIa(texto, true, false, pedido || null, opcoes && opcoes.length ? function (alvo) { poeChips(alvo, opcoes); } : null);
                vaiProFim(true);
            }, calmo ? 150 : 650);
        }
        function pergunta(texto, opcoes) {
            var e = ETAPAS[guia.etapa];
            txt.placeholder = e.dica || DICA;
            fala(texto || e.texto(), opcoes || e.opcoes());
        }
        function avanca() {
            for (var i = guia.etapa + 1; i < ETAPAS.length; i++) if (!ETAPAS[i].se || ETAPAS[i].se()) { guia.etapa = i; return pergunta(); }
            finaliza();
        }
        // resposta do cliente (botão ou texto). Devolve false quando a mensagem deve ir para a IA.
        function responde(t, o) {
            if (!guia || guia.fim || guia.etapa < 0) return false;
            var e = ETAPAS[guia.etapa], v = e.le(t, o);
            terminaDigitacao();
            guia.retoma = 0; guia.respondida = false;
            if (guia.chips) { guia.chips.remove(); guia.chips = null; }
            linhaEu(t); historico.push({ role: 'user', content: t }); vaiProFim(true);
            if (v === undefined) return pergunta(e.erro, e.opcoes()), true;
            if (v === '?' && e.explica) return pergunta(e.explica, e.opcoes(true)), true;
            e.grava(v); avanca();
            return true;
        }
        // pergunta ou comentário que não responde a etapa atual
        function ehPergunta(t) {
            t = t.trim();
            return /\?\s*$/.test(t) || /^(quanto|quantos|quantas|como|qual|quais|o que|oq|onde|quando|por ?qu[eê]|pq|tem como|voc[eê]s|vcs|posso|pode|d[aá] pra|d[aá] para|funciona|precisa|demora|aceita|serve|e se|[eé] poss[ií]vel|existe|me explica|explica|n[aã]o entendi)\b/i.test(t);
        }
        function guiaOuve(t) {
            if (!guia || guia.fim || guia.etapa < 0) return false;
            var e = ETAPAS[guia.etapa];
            if (e.id === 'crm' && /o que [eé]|como funciona|^\s*crm\s*\??\s*$/i.test(t)) return responde(t);   // a explicação do CRM já está no roteiro
            // dúvida no meio do caminho (ou texto longo que não responde a etapa): a IA responde e o roteiro continua depois
            if (ehPergunta(t) || (e.le(t) === undefined && t.trim().split(/\s+/).length >= 3)) {
                if (guia.chips) { guia.chips.remove(); guia.chips = null; }
                guia.retoma = Date.now(); guia.respondida = false;
                return false;
            }
            return responde(t);
        }
        // depois que a IA responde a dúvida, repete a etapa em que o cliente parou
        var RETOMA = {
            empresa: function () { return 'Agora, vamos continuar o seu pedido: qual é o *nome da sua empresa*?'; },
            nome: function () { return 'Agora, vamos continuar o seu pedido: qual nome vai nos seus cartões e no site?'; },
            obj: function () { return 'Agora, vamos continuar o seu pedido: o que você mais quer conquistar ' + naEmpresa() + ' agora?'; }
        };
        function retomaGuia() {
            var g = guia;
            g.retoma = 0; g.respondida = false;
            if (g.fim || g.etapa < 0 || esgotou()) return;
            var e = ETAPAS[g.etapa];
            txt.placeholder = e.dica || DICA;
            fala(RETOMA[e.id] ? RETOMA[e.id]() : 'Agora, vamos continuar o seu pedido.\n\n' + e.texto(), e.opcoes());
        }
        function finaliza() {
            var M = window.saturnoMontador;
            guia.fim = true; txt.placeholder = 'Ficou alguma dúvida? Pergunte aqui';
            if (esgotou()) travaCampo();
            var g = guia;
            // texto curto: o pedido em si aparece só no cartão editável logo abaixo
            var texto = 'Pronto! Montei o pedido ideal para ' + (g.empresa ? 'a *' + g.empresa + '*' : 'você') + '. Ajuste o que quiser e toque em *Fazer meu pedido*.';
            var pedido = null;
            if (M) {
                var total = M.calcula(g.c, g.g, g.crm, true, g.k);
                pedido = { nome: '', empresa: g.empresa, pedido: M.resumo(g.c, g.g, g.crm, true, g.k) + ' (' + M.brl(total) + ')', valor: total, itens: { c: g.c, g: g.g, k: g.k, crm: g.crm } };
            }
            var opcoes = [
                { t: 'Tirar uma dúvida', ic: 'ph-chat-circle-dots', acao: function () { liberaCampo(); txt.placeholder = 'Pergunte o que quiser sobre o pedido'; txt.focus(); } },
                { t: 'Refazer do zero', ic: 'ph-arrow-counter-clockwise', acao: function () { novaConversa(); } }
            ];
            fala(texto, opcoes, pedido);
        }
        // o que o cliente contou e o pedido como está no cartão agora: vai junto das perguntas para a IA
        function contextoGuia() {
            if (!guia || guia.etapa < 0) {
                var pf = [perfil.empresa && 'Empresa: ' + perfil.empresa, perfil.nicho && 'Nicho: ' + perfil.nicho].filter(Boolean);
                if (perfil.nicho) pf.push(resumoSkill(skillDo(perfil.nicho, detectaRamo(perfil.nicho))));
                return pf.length ? '[Contexto do site] ' + pf.join(' | ') : '';
            }
            var p = [];
            if (guia.empresa) p.push('Empresa: ' + guia.empresa);
            if (guia.ramo) p.push('Ramo: ' + guia.ramo);
            if (guia.ramo) p.push(resumoSkill(guia.skill || skillDo(guia.ramo, guia.ramoKey)));
            if (guia.obj) p.push('Objetivo: ' + OBJETIVOS[guia.obj]);
            var M = window.saturnoMontador, cards = fio.querySelectorAll('.sai-cfg'), cfg = cards[cards.length - 1];
            if (guia.fim && M && cfg) {
                var qtdDe = function (alvo) { return M.val(cfg.querySelector('[data-alvo="' + alvo + '"]').parentNode.querySelector('input')); };
                var nc = qtdDe('sp-n'), ng = qtdDe('sp-g'), nk = qtdDe('sp-k'), crm = cfg.querySelector('[data-item="crm"]').checked, st = cfg.querySelector('[data-item="site"]').checked;
                p.push('Pedido montado no site: ' + M.resumo(nc, ng, crm, st, nk) + ' (' + M.brl(M.calcula(nc, ng, crm, st, nk)) + ')');
            }
            if (!guia.fim) p.push('Roteiro em andamento: o cliente tirou uma dúvida no meio da montagem do pedido. Responda só a dúvida, de forma curta e clara, sem montar nem fechar o pedido e sem a linha #PEDIDO#. O site retoma o roteiro sozinho depois da sua resposta');
            return p.length ? '[Contexto do site] ' + p.join(' | ') : '';
        }
        function semContexto(t) { return t.replace(/\s*\[Contexto do site\][\s\S]*$/, ''); }
        function liberaCampo() {
            if (despediu) return;
            caixa.classList.remove('travada'); txt.disabled = false; micBtn.hidden = !reconhecedor(); ajusta();
        }
        // ---------- seletor do topo: nome da empresa e nicho (no lugar do "modelo" do ChatGPT) ----------
        var NICHOS = [
            ['Restaurante', 'ph-fork-knife'], ['Bar e boteco', 'ph-beer-stein'], ['Pizzaria', 'ph-pizza'], ['Hamburgueria', 'ph-hamburger'],
            ['Cafeteria', 'ph-coffee'], ['Padaria e confeitaria', 'ph-cake'], ['Açaí e sorveteria', 'ph-ice-cream'], ['Marmitaria e delivery', 'ph-bowl-food'],
            ['Distribuidora de bebidas e chopp', 'ph-beer-bottle'], ['Salão de beleza', 'ph-scissors'], ['Barbearia', 'ph-scissors'], ['Clínica de estética', 'ph-sparkle'],
            ['Clínica médica', 'ph-first-aid'], ['Odontologia', 'ph-tooth'], ['Fisioterapia', 'ph-person-simple-walk'], ['Psicologia', 'ph-brain'],
            ['Nutrição', 'ph-carrot'], ['Academia e personal trainer', 'ph-barbell'], ['Pet shop e veterinária', 'ph-paw-print'], ['Loja de roupas', 'ph-t-shirt'],
            ['Calçados', 'ph-sneaker'], ['Ótica', 'ph-eyeglasses'], ['Joalheria e semijoias', 'ph-diamond'], ['Perfumaria e cosméticos', 'ph-drop'],
            ['Supermercado e mercearia', 'ph-shopping-cart'], ['Material de construção', 'ph-hammer'], ['Móveis e decoração', 'ph-armchair'], ['Eletrônicos e celulares', 'ph-device-mobile'],
            ['Imobiliária', 'ph-buildings'], ['Corretor de imóveis', 'ph-house-line'], ['Advocacia', 'ph-scales'], ['Contabilidade', 'ph-calculator'],
            ['Agência de marketing', 'ph-megaphone'], ['Arquitetura e engenharia', 'ph-compass-tool'], ['Oficina mecânica', 'ph-wrench'], ['Autoescola', 'ph-steering-wheel'],
            ['Escola e cursos', 'ph-graduation-cap'], ['Fotografia e eventos', 'ph-camera'], ['Hotel e pousada', 'ph-bed'], ['Transporte e logística', 'ph-truck'],
            ['Limpeza e serviços gerais', 'ph-broom'], ['Profissional autônomo', 'ph-user']
        ];
        var CHAVE_PERFIL = 'saturno_ia_perfil', perfil = { empresa: '', nicho: '' };
        try { perfil = Object.assign(perfil, JSON.parse(localStorage.getItem(CHAVE_PERFIL) || '{}')); } catch (e) {}
        var pBtn = $('sai-perfil'), pPop = $('sai-pop'), pEmp = $('sai-p-emp'), pNicho = $('sai-p-nicho'), pLista = $('sai-p-lista');
        function semAcento(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
        function rotuloPerfil() {
            var sub = $('sai-perfil-sub'), partes = [perfil.empresa, perfil.nicho].filter(Boolean);
            sub.textContent = partes.length ? partes.join(' · ') : 'Personalizar IA';
            pBtn.classList.toggle('ok', partes.length > 0);
        }
        function listaNichos() {
            var busca = semAcento(pNicho.value), atual = semAcento(perfil.nicho), achou = false, qtd = 0;
            pLista.textContent = '';
            NICHOS.forEach(function (n) {
                if (busca && semAcento(n[0]).indexOf(busca) < 0) return;
                if (semAcento(n[0]) === busca) achou = true;
                qtd++;
                pLista.appendChild(itemNicho(n[0], n[1], semAcento(n[0]) === (busca || atual)));
            });
            // nicho digitado que não está na lista também vale
            if (busca && !achou && !qtd) pLista.insertBefore(itemNicho(pNicho.value.trim(), 'ph-plus', false, true), pLista.firstChild);
        }
        function itemNicho(nome, ic, marcado, novo) {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'sai-nicho' + (novo ? ' sai-nicho-novo' : '');
            b.setAttribute('role', 'option'); b.setAttribute('aria-selected', marcado ? 'true' : 'false');
            b.innerHTML = '<i class="ph ' + ic + '" aria-hidden="true"></i><span></span><i class="ph ph-check" aria-hidden="true"></i>';
            b.querySelector('span').textContent = novo ? 'Usar "' + nome + '"' : nome;
            b.addEventListener('click', function () {
                pNicho.value = nome;
                pLista.querySelectorAll('.sai-nicho').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
                pEmp.value.trim() ? $('sai-p-ok').focus() : pEmp.focus();
            });
            return b;
        }
        var dica = $('sai-dica');
        function escondeDica() { dica.hidden = true; pBtn.classList.remove('chama'); }
        function mostraDica() {
            if (perfil.empresa || perfil.nicho || sessao || fio.querySelector('.sai-linha.eu')) return;
            setTimeout(function () {
                if (!aberto || perfil.empresa || perfil.nicho || fio.querySelector('.sai-linha.eu')) return;
                dica.hidden = false; pBtn.classList.add('chama');
            }, 700);
        }
        $('sai-dica-x').addEventListener('click', function (e) { e.stopPropagation(); escondeDica(); });
        function abrePerfil() {
            escondeDica();
            pEmp.value = perfil.empresa || (guia && guia.empresa) || '';
            pNicho.value = perfil.nicho || (guia && guia.ramo) || '';
            listaNichos();
            pPop.hidden = false; pBtn.setAttribute('aria-expanded', 'true');
            setTimeout(function () { (pEmp.value ? pNicho : pEmp).focus(); }, 30);
        }
        function fechaPerfil() { pPop.hidden = true; pBtn.setAttribute('aria-expanded', 'false'); }
        function idxEtapa(id) { for (var i = 0; i < ETAPAS.length; i++) if (ETAPAS[i].id === id) return i; return -1; }
        // leva empresa e nicho para o roteiro: quem preencheu aqui não precisa responder de novo
        function aplicaPerfilNoGuia(mostrar) {
            if (!guia || guia.fim) return;
            if (perfil.empresa) {
                guia.empresa = perfil.empresa;
                if (!perfil.nicho && !guia.ramo) { var k = detectaRamo(perfil.empresa); if (k) { guia.ramoKey = k; guia.ramo = RAMOS[k].nome; guia.ramoAuto = true; } }
            }
            if (perfil.nicho) { guia.ramo = perfil.nicho; guia.ramoKey = detectaRamo(perfil.nicho); guia.ramoAuto = false; }
            var id = guia.etapa >= 0 ? ETAPAS[guia.etapa].id : '';
            if (id !== 'empresa' && id !== 'ramo' && guia.etapa >= 0) return;   // já passou dessas perguntas: só atualiza os dados
            if (!perfil.empresa && !perfil.nicho) return;
            if (guia.chips) { guia.chips.remove(); guia.chips = null; }
            if (mostrar) {
                var t = [perfil.empresa || 'Profissional autônomo', perfil.nicho].filter(Boolean).join(' · ');
                linhaEu(t); historico.push({ role: 'user', content: t }); vaiProFim(true);
            }
            guia.etapa = idxEtapa(perfil.empresa || guia.ramo ? 'ramo' : 'empresa');
            avanca();
        }
        pBtn.addEventListener('click', function (e) { e.stopPropagation(); pPop.hidden ? abrePerfil() : fechaPerfil(); });
        pPop.addEventListener('click', function (e) { e.stopPropagation(); });
        document.addEventListener('click', function () { if (!pPop.hidden) fechaPerfil(); });
        pNicho.addEventListener('input', listaNichos);
        [pEmp, pNicho].forEach(function (inp) {
            inp.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') { e.preventDefault(); $('sai-p-ok').click(); }
                if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechaPerfil(); pBtn.focus(); }
            });
        });
        $('sai-p-ok').addEventListener('click', function () {
            perfil = { empresa: pEmp.value.trim().replace(/\s+/g, ' ').slice(0, 80), nicho: pNicho.value.trim().replace(/\s+/g, ' ').slice(0, 60) };
            try { localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil)); } catch (e) {}
            rotuloPerfil(); fechaPerfil();
            if (!guia && !sessao) iniciaGuia(); else aplicaPerfilNoGuia(true);
            if (!toque) txt.focus();
        });
        rotuloPerfil();

        function iniciaGuia() {
            guia = { etapa: -1, empresa: '', ramo: '', ramoKey: '', ramoAuto: false, obj: '', c: 0, g: 0, k: 0, crm: false, fim: false, chips: null };
            liberaCampo();
            entraConversa(false);
            if (perfil.empresa || perfil.nicho) aplicaPerfilNoGuia(false);
            else avanca();
        }

        // ---------- abrir, fechar e nova conversa ----------
        // mantém o campo acima do teclado do celular
        function ajustaTela() {
            var v = window.visualViewport;
            if (!aberto || !v) return;
            // o navegador tenta rolar a página ao abrir o teclado: o chat acompanha a área visível
            if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' });
            ov.style.height = v.height + 'px'; ov.style.top = v.offsetTop + 'px';
            ov.classList.toggle('baixa', v.height < 560);
            if (pertoDoFim()) vaiProFim(false);
        }
        if (window.visualViewport) { visualViewport.addEventListener('resize', ajustaTela); visualViewport.addEventListener('scroll', ajustaTela); }

        // trava a página de trás: sem isso, ela rola quando o teclado do celular abre
        var yTrava = 0, bTrava = document.body;
        function travaPagina() {
            yTrava = window.scrollY;
            bTrava.style.position = 'fixed'; bTrava.style.top = -yTrava + 'px'; bTrava.style.left = '0'; bTrava.style.right = '0'; bTrava.style.width = '100%';
        }
        function soltaPagina() {
            bTrava.style.position = ''; bTrava.style.top = ''; bTrava.style.left = ''; bTrava.style.right = ''; bTrava.style.width = '';
            window.scrollTo({ top: yTrava, behavior: 'instant' });
        }
        // só a conversa e o campo rolam; arrastar o resto não mexe em nada
        ov.addEventListener('touchmove', function (e) {
            if (!e.target.closest('.sai-msgs,textarea')) e.preventDefault();
        }, { passive: false });
        txt.addEventListener('focus', function () {
            ajustaTela();
            setTimeout(ajustaTela, 120); setTimeout(ajustaTela, 350);
        });

        function abre() {
            carregaSkills();
            travaPagina();
            aberto = true; ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false'); document.body.classList.add('sai-aberto');
            ajustaTela();
            if (sessao) { if (!carregado) entraConversa(false); buscaMsgs(); }
            else if (!guia) iniciaGuia();   // sem conversa guardada: a IA começa montando o pedido
            mostraDica();
            if (!toque) setTimeout(function () { txt.focus(); }, 120);
        }
        function fecha() {
            aberto = false; clearTimeout(tVigia); espera = null; tiraPensando(); terminaDigitacao(); paraMic();
            ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); document.body.classList.remove('sai-aberto');
            ov.style.height = ''; ov.style.top = ''; ov.classList.remove('baixa');
            soltaPagina();
            abridor.focus({ preventScroll: true });
        }
        function novaConversa() {
            geracao++; clearTimeout(tVigia); espera = null; linhaPensa = null; cancelaDigitacao(); paraMic();
            sessao = null; guardaSessao(); ultimoId = 0; carregado = false; historico = [];
            fio.textContent = ''; desce.classList.remove('on');
            ov.classList.remove('conversa');
            txt.value = ''; ajusta();
            despediu = false; guia = null; iniciaGuia();
            mostraDica();
            if (!toque) txt.focus();
        }
        if (esgotou()) travaCampo();
        abridor.addEventListener('click', abre);
        $('sai-fechar').addEventListener('click', fecha);
        $('sai-nova').addEventListener('click', novaConversa);
        document.addEventListener('keydown', function (e) {
            if (!aberto || document.getElementById('orbOv').classList.contains('on')) return;   // a tela de escolha está por cima
            if (e.key === 'Escape') { fecha(); return; }
            if (e.key !== 'Tab') return;
            // o foco fica dentro do chat
            var itens = [].filter.call(ov.querySelectorAll('a,button,textarea'), function (el) { return !el.disabled && el.offsetParent !== null; });
            if (!itens.length) return;
            var primeiro = itens[0], ultimo = itens[itens.length - 1];
            if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
            else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
        });
    })();
    
