// =====================================================================
//  SATURNO NFC · CRM — Etiquetas de envio
//  PDF 100 × 150 mm (10 × 15 cm), tamanho padrão das impressoras térmicas (Zebra, Elgin, Argox…)
//  e que também sai numa folha A4 comum. Só preto e branco.
//  Sem código de barras: só DESTINATÁRIO e REMETENTE, como pedem os Correios para envio
//  sem contrato (nome, endereço completo com número, bairro, cidade/UF e CEP dos dois lados).
//  O valor e o conteúdo do pacote NÃO vão na etiqueta (segurança): vão na declaração de conteúdo/NF.
//  Uma página por pedido; vários pedidos saem num PDF só.
// =====================================================================
(() => {
  const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
  const carregando = {};
  const carregar = src => carregando[src] ||= new Promise((ok, erro) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok;
    s.onerror = () => { delete carregando[src]; erro(new Error('Sem internet para gerar a etiqueta. Tente de novo.')); };
    document.head.appendChild(s);
  });

  const fone = t => { const d = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); const m = d.match(/^(\d{2})(\d{4,5})(\d{4})$/); return m ? `(${m[1]}) ${m[2]}-${m[3]}` : (t || ''); };
  const cepFmt = c => { const d = String(c || '').replace(/\D/g, ''); return d.length === 8 ? d.slice(0, 5) + '-' + d.slice(5) : String(c || '').trim(); };
  // a fonte padrão do PDF só tem acentos do português (Latin-1): troca o resto e tira emojis
  const txt = s => String(s ?? '').normalize('NFC')
    .replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '').replace(/\s+/g, ' ').trim();

  const W = 100, H = 150, M = 5, CW = W - 2 * M;   // página, margem, largura útil (mm)

  // escreve numa linha só, diminuindo a fonte até caber na largura útil
  function linha(doc, s, x, y, tam, larg = CW, min = 7) {
    doc.setFontSize(tam);
    while (tam > min && doc.getTextWidth(s) > larg) doc.setFontSize(tam -= 0.25);
    doc.text(s, x, y);
  }
  // título da seção: faixa preta com texto branco
  function faixa(doc, t, y) {
    doc.setFillColor(0); doc.rect(M, y, CW, 7, 'F');
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
    doc.text(t, M + 3, y + 5); doc.setTextColor(0);
    return y + 7;
  }

  function etiqueta(doc, p, loja) {
    const c = p.clientes || {};
    let y = M;

    // ================= DESTINATÁRIO =================
    y = faixa(doc, 'DESTINATÁRIO', y) + 7.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.splitTextToSize(txt(c.nome || 'Cliente'), CW).slice(0, 2).forEach(l => { doc.text(l, M, y); y += 6.8; });
    if (c.empresa && txt(c.empresa) !== txt(c.nome)) { linha(doc, txt(c.empresa), M, y, 12); y += 6; }

    if (p.tipo_entrega === 'retirada') {
      doc.setFontSize(13); doc.text('Retirada com a ' + txt(loja.nome || 'Saturno NFC'), M, y + 2); y += 9;
    } else {
      // endereço: logradouro, número e complemento (o pedido pode ter um endereço de entrega próprio)
      const end = txt(p.endereco_entrega || c.endereco || '');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(12.5);
      if (end) doc.splitTextToSize(end, CW).slice(0, 3).forEach(l => { doc.text(l, M, y); y += 5.6; });
      else { doc.setFont('helvetica', 'bold'); doc.text('ENDEREÇO NÃO INFORMADO', M, y); y += 5.6; doc.setFont('helvetica', 'normal'); }
      if (c.bairro && !p.endereco_entrega) { linha(doc, txt(c.bairro), M, y, 12.5); y += 5.6; }
      const cid = txt([c.cidade, c.uf].filter(Boolean).join(' / '));
      if (cid) { doc.setFont('helvetica', 'bold'); linha(doc, cid.toUpperCase(), M, y, 13); y += 6.5; }
      // CEP em destaque (caixa): é o que a triagem dos Correios lê primeiro
      const cep = cepFmt(c.cep);
      y += 1.5;
      doc.setLineWidth(0.6); doc.rect(M, y - 6, CW, 10);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text('CEP', M + 3, y + 0.6);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text(cep || '_____-___', M + 13, y + 1.6);
      y += 9;
    }
    const tel = fone(c.telefone);
    if (tel) { doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.text('Tel.: ' + txt(tel), M, y); y += 5; }

    // linha de corte entre os dois blocos
    const meio = Math.max(y + 4, 92);
    doc.setLineDashPattern([1.5, 1.2], 0); doc.setLineWidth(0.3); doc.line(M, meio, W - M, meio); doc.setLineDashPattern([], 0);

    // ================= REMETENTE =================
    let r = faixa(doc, 'REMETENTE', meio + 4) + 6.5;
    doc.setFont('helvetica', 'bold'); linha(doc, txt(loja.nome || 'Saturno NFC'), M, r, 13); r += 5.6;
    doc.setFont('helvetica', 'normal');
    const remEnd = txt(loja.remetente_endereco);
    if (remEnd) doc.splitTextToSize(remEnd, CW).slice(0, 2).forEach(l => { doc.setFontSize(10.5); doc.text(l, M, r); r += 4.8; });
    const remLinha = txt([loja.remetente_bairro, loja.cidade].filter(Boolean).join(' - '));
    if (remLinha) { linha(doc, remLinha, M, r, 10.5); r += 4.8; }
    const remCep = cepFmt(loja.remetente_cep);
    doc.setFont('helvetica', 'bold'); linha(doc, 'CEP ' + (remCep || '_____-___'), M, r, 11.5); r += 5;
    doc.setFont('helvetica', 'normal');
    const extra = [loja.documento && ((String(loja.documento).replace(/\D/g, '').length > 11 ? 'CNPJ ' : 'CPF ') + loja.documento),
      loja.whatsapp && 'Tel.: ' + fone(loja.whatsapp)].filter(Boolean).join(' · ');
    if (extra) { linha(doc, txt(extra), M, r, 9.5); r += 4.6; }

    // rodapé: só o nº do pedido, para a equipe conferir o pacote (sem valor nem conteúdo)
    doc.setFontSize(8); doc.setFont('helvetica', 'normal');
    doc.text(txt(`Pedido #${p.numero}`), W - M, H - M, {align: 'right'});
  }

  // pedidos: lista de pedidos do CRM (com clientes). Baixa o PDF.
  window.saturnoEtiquetas = async (pedidos, loja = {}) => {
    if (!pedidos.length) throw new Error('Nenhum pedido selecionado');
    for (const src of LIBS) await carregar(src);
    const doc = new window.jspdf.jsPDF({unit: 'mm', format: [W, H], orientation: 'portrait'});
    pedidos.forEach((p, i) => { if (i) doc.addPage([W, H], 'portrait'); etiqueta(doc, p, loja); });
    doc.setProperties({title: pedidos.length === 1 ? `Etiqueta pedido #${pedidos[0].numero}` : `Etiquetas ${pedidos.length} pedidos`});
    const hoje = new Date().toLocaleDateString('en-CA', {timeZone: 'America/Sao_Paulo'});
    doc.save(pedidos.length === 1 ? `etiqueta-pedido-${pedidos[0].numero}.pdf` : `etiquetas-${pedidos.length}-pedidos-${hoje}.pdf`);
  };
})();
