// Monte seu plano no celular: a seção vira uma vitrine e o montador abre em um pop-up, com um tour curto na primeira vez.
// O montador é o mesmo do computador (js/pagina.js): aqui ele só muda de lugar enquanto o pop-up está aberto.
(function () {
    var host = document.querySelector('[data-wz]'), API = window.saturnoPlano;
    if (!host || !API || !window.HTMLDialogElement) return;   // sem suporte: o montador continua aberto na página
    var mq = matchMedia('(max-width: 767px)'), CHAVE = 'saturno_tour_plano';

    // ---------- vitrine na página ----------
    var entrada = document.createElement('div');
    entrada.className = 'wz-entrada';
    entrada.innerHTML = '<p></p><button type="button" class="wz-ok"></button>';
    host.querySelector('.wz-palco').after(entrada);
    function pintaEntrada() {
        var r = API.resumo();
        entrada.querySelector('p').textContent = r || 'Site, cartões e extras em quatro etapas rápidas. Você vê cada peça enquanto escolhe.';
        entrada.querySelector('button').textContent = r ? 'Continuar meu plano' : 'Montar meu plano';
    }
    function modo() { host.classList.toggle('wz-cel', mq.matches); if (!mq.matches && pop.open) fechar(); }

    // ---------- pop-up ----------
    var pop = document.createElement('dialog');
    pop.className = 'wz-pop'; pop.setAttribute('aria-label', 'Monte seu plano');
    pop.innerHTML = '<button type="button" class="wz-pop-tour" aria-label="Ver o tour de novo"><i class="ph ph-question" aria-hidden="true"></i></button>' +
        '<button type="button" class="wz-pop-x" aria-label="Fechar"><i class="ph ph-x" aria-hidden="true"></i></button>';
    document.body.appendChild(pop);
    var vaga = document.createElement('div');   // guarda o lugar na página para ela não pular
    function classeBody(on) { document.body.classList.toggle('popup-aberto', on); document.documentElement.classList.toggle('wz-trava', on); window.dispatchEvent(new Event('saturno-popup')); }

    function abrir() {
        if (pop.open) return;
        vaga.style.height = host.offsetHeight + 'px';
        host.replaceWith(vaga); pop.prepend(host);
        host.classList.remove('wz-cel');
        classeBody(true); altura(); pop.showModal();
        try { history.pushState({wzPop: 1}, ''); } catch (err) {}
        var visto = false; try { visto = !!localStorage.getItem(CHAVE); } catch (err) {}
        if (!visto) setTimeout(function () { if (pop.open) tour(); }, 520);
    }
    function fechar() {
        if (!pop.open) return;
        fimTour(false);
        pop.close(); pop.classList.remove('teclado');
        vaga.replaceWith(host); classeBody(false); modo(); pintaEntrada();
        if (history.state && history.state.wzPop) history.back();
    }
    window.addEventListener('popstate', function () { if (pop.open) fechar(); });   // botão voltar do celular fecha o pop-up
    pop.addEventListener('cancel', function (e) { e.preventDefault(); if (camada) fimTour(true); else fechar(); });
    pop.querySelector('.wz-pop-x').addEventListener('click', fechar);
    pop.querySelector('.wz-pop-tour').addEventListener('click', function () { tour(); });
    pop.addEventListener('click', function (e) { if (e.target === pop) fechar(); });
    document.addEventListener('saturno-plano-pedir', fechar);   // o checkout abre no lugar
    document.addEventListener('saturno-plano', pintaEntrada);
    document.addEventListener('saturno-cfg', pintaEntrada);
    host.addEventListener('click', function (e) {
        if (!pop.open && mq.matches && (e.target.closest('.wz-palco') || e.target.closest('.wz-entrada'))) { e.stopPropagation(); abrir(); }
    }, true);
    // todo link que leva ao montador ("Montar meu pedido", barra "Fazer pedido") abre o pop-up no celular
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href="#escolher-plano-panel"]');
        if (!a || !mq.matches) return;
        e.preventDefault(); e.stopPropagation();
        if (a.hasAttribute('data-bp') && API.resumo()) API.fim();
        abrir();
    }, true);

    // teclado aberto: o pop-up acompanha a área visível para o cartão continuar à vista enquanto se digita
    var vv = window.visualViewport;
    function altura() {
        if (!vv) return;
        pop.style.setProperty('--vh', vv.height + 'px'); pop.style.setProperty('--topo', vv.offsetTop + 'px');
        var antes = pop.classList.contains('teclado'), tec = document.activeElement && document.activeElement.id === 'wz-nome' && vv.height < innerHeight * .78;
        pop.classList.toggle('teclado', !!tec);
        if (tec && !antes) document.activeElement.scrollIntoView({block: 'center'});
        if (camada) posiciona();
    }
    if (vv) { vv.addEventListener('resize', function () { if (pop.open) altura(); }); vv.addEventListener('scroll', function () { if (pop.open) altura(); }); }

    // ---------- tour ----------
    var PASSOS = [
        ['.wz-palco', 'Veja seu plano ganhar forma', 'Cada peça que você escolhe aparece aqui.'],
        ['.wz-nav', 'São quatro etapas', 'Toque em qualquer uma para avançar ou voltar.'],
        ['.wz-corpo', 'Escolha no seu ritmo', 'Aqui fica o que vem incluído. Em Cartões, digite o nome da empresa e veja no cartão.'],
        ['.wz-rodape', 'O total fica sempre à vista', 'Ele muda na hora. Você só paga depois de revisar e confirmar o pedido.']
    ];
    var camada = null, n = 0;
    function tour() {
        if (camada) return;
        n = 0; API.etapa(0);
        camada = document.createElement('div');
        camada.className = 'wz-tour';
        camada.innerHTML = '<span class="wz-foco"></span><div class="wz-balao" role="dialog" aria-live="polite" aria-label="Tour do montador"><small></small><b tabindex="-1"></b><p></p>' +
            '<div><button type="button" data-t="pular">Pular tour</button><button type="button" data-t="prox"></button></div></div>';
        pop.appendChild(camada);
        host.inert = true;
        camada.addEventListener('click', function (e) {
            var b = e.target.closest('[data-t]');
            if (b && b.getAttribute('data-t') === 'pular') return fimTour(true);
            if (!b && e.target.closest('.wz-balao')) return;
            if (++n >= PASSOS.length) return fimTour(true);
            mostra();
        });
        mostra();
    }
    function mostra() {
        var p = PASSOS[n];
        camada.querySelector('small').textContent = (n + 1) + ' de ' + PASSOS.length;
        camada.querySelector('b').textContent = p[1];
        camada.querySelector('p').textContent = p[2];
        camada.querySelector('[data-t=prox]').textContent = n === PASSOS.length - 1 ? 'Começar' : 'Próximo';
        camada.querySelector('[data-t=pular]').hidden = n === PASSOS.length - 1;
        API.demo(n === 0);   // no primeiro passo o palco mostra o kit completo
        posiciona();
        camada.querySelector('b').focus({preventScroll: true});
    }
    function posiciona() {
        var c = pop.getBoundingClientRect(), r = host.querySelector(PASSOS[n][0]).getBoundingClientRect(), f = camada.querySelector('.wz-foco'), b = camada.querySelector('.wz-balao');
        var t = r.top - c.top, m = 6;
        f.style.top = t + m + 'px'; f.style.height = r.height - m * 2 + 'px';
        var livreBaixo = c.height - (t + r.height), h = b.offsetHeight, y = livreBaixo > t ? t + r.height + 10 : t - h - 10;
        b.style.top = Math.max(12, Math.min(c.height - h - 12, y)) + 'px';
    }
    function fimTour(visto) {
        if (!camada) return;
        camada.remove(); camada = null; host.inert = false; API.demo(false);
        if (visto) {
            try { localStorage.setItem(CHAVE, '1'); } catch (err) {}
            var t = host.querySelector('.wz-tit'); if (t) t.focus({preventScroll: true});
        }
    }

    mq.addEventListener('change', modo);
    modo(); pintaEntrada();
})();
