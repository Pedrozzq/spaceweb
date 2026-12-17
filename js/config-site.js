    // Configuração do site editada na CRM (menu "Site e preços" → tabela site_config no Supabase).
    // Começa com o último valor salvo neste navegador e atualiza assim que a CRM responde.
    (function () {
        var PADRAO = {precos: {site: 630, cartao: 35, chaveiro: 30, tag: 40, crm: 90}, parcelas: 4, prazo: '3 a 7 dias úteis', frete_gratis: true,
            itens: {site: true, cartao: true, chaveiro: true, tag: true, crm: true}, aviso: ''};
        function mescla(d) {
            d = d || {};
            var c = {}; for (var k in PADRAO) c[k] = PADRAO[k];
            for (var j in d) if (d[j] !== null && d[j] !== undefined && d[j] !== '') c[j] = d[j];
            c.aviso = typeof d.aviso === 'string' ? d.aviso : '';
            c.precos = {}; for (var a in PADRAO.precos) { var v = Number((d.precos || {})[a]); c.precos[a] = isFinite(v) && v >= 0 && (d.precos || {})[a] !== '' && (d.precos || {})[a] != null ? v : PADRAO.precos[a]; }
            c.itens = {}; for (var b in PADRAO.itens) c.itens[b] = (d.itens || {})[b] !== false;
            return c;
        }
        var salvo = null; try { salvo = JSON.parse(localStorage.getItem('saturno_cfg') || 'null'); } catch (e) {}
        window.SATURNO_CFG = mescla(salvo);
        window.cfgParc = function () { return Math.max(1, Math.min(12, parseInt(window.SATURNO_CFG.parcelas, 10) || 1)); };
        window.cfgFreteTxt = function () { return (window.SATURNO_CFG.frete_gratis !== false ? 'Frete grátis · entrega' : 'Entrega') + ' em ' + window.SATURNO_CFG.prazo + ', conforme o projeto'; };
        window.cfgPagTxt = function () { var n = window.cfgParc(); return n > 1 ? n + 'x sem juros no cartão ou Pix' : 'Cartão de crédito ou Pix'; };
        try {
            fetch('https://lrthxbchqafcjbvjwcne.supabase.co/rest/v1/site_config?id=eq.1&select=dados', {headers: {apikey: 'sb_publishable_iprhqxL36BQb7psuTS1wSQ_UAYlhbmi'}, cache: 'no-store'})
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (rows) {
                    if (!rows || !rows[0] || !rows[0].dados) return;
                    try { localStorage.setItem('saturno_cfg', JSON.stringify(rows[0].dados)); } catch (e) {}
                    window.SATURNO_CFG = mescla(rows[0].dados);
                    document.dispatchEvent(new Event('saturno-cfg'));
                }).catch(function () {});
        } catch (e) {}
    })();
    
