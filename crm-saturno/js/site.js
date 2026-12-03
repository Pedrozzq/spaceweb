// =====================================================================
//  SATURNO NFC · CRM — Site e preços
//  Edita o que aparece no site (www.saturnonfc.com.br): preços do montador de pedido,
//  parcelas, prazo, frete, itens visíveis e aviso no topo. Fica na tabela site_config
//  (supabase/site-config.sql). O site, a cobrança do Mercado Pago e o chat de IA leem dali.
// =====================================================================
'use strict';
const SITE_PADRAO = {precos: {site: 630, cartao: 35, chaveiro: 30, tag: 40, crm: 90}, parcelas: 4, prazo: '3 a 7 dias úteis', frete_gratis: true,
  itens: {site: true, cartao: true, chaveiro: true, tag: true, crm: true}, aviso: '', aviso_cor: '#FFB800'};
// cores prontas da faixa de aviso (a cor do texto, preto ou branco, é escolhida sozinha para dar leitura)
const SITE_CORES = [['#FFB800', 'Dourado'], ['#16a34a', 'Verde'], ['#dc2626', 'Vermelho'], ['#2563eb', 'Azul'], ['#7c3aed', 'Roxo'], ['#ec4899', 'Rosa'], ['#f97316', 'Laranja'], ['#111111', 'Preto']];
const corTexto = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#14110a'; const n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#14110a' : '#ffffff'; };
const SITE_ITENS = [
  ['site', 'Site Profissional', 'sob medida, com domínio próprio', ''],
  ['cartao', 'Cartão NFC', 'por aproximação', 'cada'],
  ['chaveiro', 'Chaveiro Instagram', 'abre o Instagram', 'cada'],
  ['tag', 'Tag Avaliação Google', 'abre a avaliação no Google', 'cada'],
  ['crm', 'CRM', '1º mês junto com o pedido', '/mês']
];
let siteDemo = null;   // modo demonstração: guarda só na memória
const siteMescla = d => ({...SITE_PADRAO, ...(d || {}), precos: {...SITE_PADRAO.precos, ...(d?.precos || {})}, itens: {...SITE_PADRAO.itens, ...(d?.itens || {})}});

async function siteLer() {
  if (DEMO) return {dados: siteMescla(siteDemo), em: null};
  const {data, error} = await sb.from('site_config').select('dados, atualizado_em').eq('id', 1).maybeSingle();
  if (error) { const e = new Error(error.message); e.semTabela = /site_config|does not exist|schema cache/i.test(error.message); throw e; }
  return {dados: siteMescla(data?.dados), em: data?.atualizado_em || null};
}
async function siteSalvar(dados) {
  if (DEMO) { siteDemo = dados; return; }
  const {data, error} = await sb.from('site_config').update({dados}).eq('id', 1).select('id');
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error('A configuração do site ainda não foi criada no Supabase (rode supabase/site-config.sql).');
}

async function viewSite() {
  const sub = 'O que muda aqui aparece no site na hora: preços do "Personalize do seu jeito", parcelas, prazo, frete e aviso no topo. A cobrança do Mercado Pago e o chat de IA usam os mesmos valores.';
  let cfg;
  try { cfg = await siteLer(); }
  catch (e) {
    $('#view').innerHTML = header('Site e preços', sub) + `<div class="card"><h3>${e.semTabela ? 'Falta criar a configuração do site' : 'Não foi possível ler a configuração'}</h3>
      <p class="small mut" style="margin-top:6px">${e.semTabela ? 'No Supabase → SQL Editor, rode o arquivo <code>crm-saturno/supabase/site-config.sql</code> uma vez. Depois volte aqui.' : esc(e.message)}</p>
      <button class="btn pri" id="siteRetry" style="margin-top:12px">Tentar de novo</button></div>`;
    $('#siteRetry').onclick = viewSite; return;
  }
  const d = cfg.dados;
  $('#view').innerHTML = header('Site e preços', sub,
    `<a class="btn ghost" href="https://www.saturnonfc.com.br/#planos" target="_blank" rel="noopener">Ver o site</a><button class="btn pri" id="siteSalvar">Salvar no site</button>`) + `
    <div class="site-grid">
      <div class="card"><h3>Produtos do pedido</h3>
        <p class="small mut" style="margin-bottom:10px">Valor de cada item e se ele aparece no site. Item desligado some do site e não pode ser comprado.</p>
        <div class="site-itens">${SITE_ITENS.map(([k, nome, det, suf]) => `<div class="site-item ${d.itens[k] ? '' : 'off'}" data-k="${k}">
          <div class="nm"><b>${nome}</b><small class="mut">${det}</small></div>
          <label class="site-preco"><span>R$</span><input class="in num" data-preco="${k}" inputmode="decimal" value="${esc(fmtNum(d.precos[k]))}" aria-label="Preço ${nome}">${suf ? `<em>${suf}</em>` : ''}</label>
          <label class="sw" title="Mostrar no site"><input type="checkbox" data-item="${k}" ${d.itens[k] ? 'checked' : ''}><i></i></label></div>`).join('')}</div>
      </div>
      <div class="card"><h3>Pagamento e entrega</h3>
        <label class="f"><span>Parcelas sem juros no cartão</span><select class="in" id="siteParc">${Array.from({length: 12}, (_, i) => i + 1).map(n => `<option value="${n}" ${+d.parcelas === n ? 'selected' : ''}>${n === 1 ? 'À vista (sem parcelar)' : n + 'x sem juros'}</option>`).join('')}</select></label>
        <label class="f"><span>Prazo de entrega</span><input class="in" id="sitePrazo" maxlength="60" value="${esc(d.prazo)}" placeholder="Ex.: 3 a 7 dias úteis"></label>
        <label class="site-linha"><span><b>Frete grátis</b><small class="mut">Mostra "Frete grátis" e o selo FULL no site</small></span><span class="sw"><input type="checkbox" id="siteFrete" ${d.frete_gratis !== false ? 'checked' : ''}><i></i></span></label>
        <h3 style="margin-top:18px">Aviso no topo do site</h3>
        <label class="f"><span>Texto da faixa (vazio = sem faixa)</span><input class="in" id="siteAviso" maxlength="140" value="${esc(d.aviso || '')}" placeholder="Ex.: Black Friday: frete grátis e entrega expressa até domingo"></label>
        <div class="f"><span>Cor da faixa</span><div class="site-cores" id="siteCores">${SITE_CORES.map(([c, n]) => `<button type="button" class="cor ${String(d.aviso_cor).toLowerCase() === c.toLowerCase() ? 'on' : ''}" data-cor="${c}" title="${n}" aria-label="${n}" style="background:${c}"></button>`).join('')}
          <label class="cor cor-livre" title="Outra cor"><input type="color" id="siteCor" value="${esc(/^#[0-9a-f]{6}$/i.test(d.aviso_cor) ? d.aviso_cor : '#FFB800')}" aria-label="Escolher outra cor"></label></div></div>
        <div class="aviso-prev ${d.aviso ? '' : 'hidden'}" id="siteAvisoPrev">${esc(d.aviso || 'Escreva o aviso acima para ver aqui')}</div>
      </div>
      <div class="card site-prev"><h3>Como fica no site</h3><div id="sitePrev"></div>
        <p class="small mut" style="margin-top:10px">${cfg.em ? 'Última alteração ' + esc(ago(cfg.em)) + '.' : DEMO ? 'Modo demonstração: nada é salvo.' : ''}</p></div>
    </div>`;

  const ler = () => {
    const precos = {}, itens = {};
    let erro = '';
    document.querySelectorAll('[data-preco]').forEach(i => { const n = parseNum(i.value); if (n == null || Number.isNaN(n) || n < 0 || n > 99999) erro = 'Preço inválido em ' + i.getAttribute('aria-label').replace('Preço ', ''); precos[i.dataset.preco] = Math.round((n || 0) * 100) / 100; });
    document.querySelectorAll('[data-item]').forEach(i => { itens[i.dataset.item] = i.checked; });
    const prazo = $('#sitePrazo').value.trim().replace(/\s+/g, ' ');
    if (!prazo) erro = 'Preencha o prazo de entrega';
    if (!Object.values(itens).some(Boolean)) erro = 'Deixe ao menos um item ligado';
    return {erro, dados: {...d, precos, itens, parcelas: +$('#siteParc').value, prazo, frete_gratis: $('#siteFrete').checked, aviso: $('#siteAviso').value.trim().replace(/\s+/g, ' '), aviso_cor: $('#siteCor').value}};
  };
  const prev = () => {
    const {dados: x} = ler(), n = x.parcelas, exemplo = (x.itens.site ? x.precos.site : 0) + (x.itens.cartao ? x.precos.cartao : 0);
    document.querySelectorAll('.site-item').forEach(el => el.classList.toggle('off', !x.itens[el.dataset.k]));
    const av = $('#siteAvisoPrev'); av.textContent = x.aviso || 'Escreva o aviso acima para ver aqui'; av.classList.remove('hidden');
    av.style.background = x.aviso_cor; av.style.color = corTexto(x.aviso_cor); av.style.opacity = x.aviso ? 1 : .55;
    document.querySelectorAll('#siteCores [data-cor]').forEach(b => b.classList.toggle('on', b.dataset.cor.toLowerCase() === x.aviso_cor.toLowerCase()));
    $('#siteCores .cor-livre').classList.toggle('on', !SITE_CORES.some(([c]) => c.toLowerCase() === x.aviso_cor.toLowerCase()));
    $('#sitePrev').innerHTML = `<div class="site-mini">
      ${SITE_ITENS.filter(([k]) => x.itens[k]).map(([k, nome, , suf]) => `<div><span>${nome}</span><b>${brl(x.precos[k])}${suf === 'cada' ? ' cada' : suf}</b></div>`).join('')}
      <div class="tot"><span>Ex.: ${x.itens.site ? 'site' : ''}${x.itens.site && x.itens.cartao ? ' + ' : ''}${x.itens.cartao ? '1 cartão' : ''}</span><b>${brl(exemplo)}</b></div>
      <small>${n > 1 ? `${n}x de ${brl(exemplo / n)} sem juros` : 'À vista no cartão ou Pix'}</small>
      <small>${x.frete_gratis ? '<em>Frete grátis</em> · ' : ''}Entrega em ${esc(x.prazo || '—')}</small></div>`;
  };
  document.querySelectorAll('#view input, #view select').forEach(el => { el.oninput = prev; el.onchange = prev; });
  document.querySelectorAll('#siteCores [data-cor]').forEach(b => b.onclick = () => { $('#siteCor').value = b.dataset.cor.toLowerCase(); prev(); });
  prev();
  $('#siteSalvar').onclick = async e => {
    const {erro, dados} = ler();
    if (erro) return toast(erro, true);
    const b = e.currentTarget; b.disabled = true; b.textContent = 'Salvando…';
    try { await siteSalvar(dados); toast('Site atualizado: os novos valores já valem no site e no pagamento'); viewSite(); }
    catch (err) { toast(err.message, true); b.disabled = false; b.textContent = 'Salvar no site'; }
  };
}
