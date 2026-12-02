/* =====================================================================
   SATURNO · Cliques nos botões → Google Analytics (GA4)
   Cada clique em botão ou link vira o evento "clique_botao" com o texto do
   botão (link_text) e o destino (link_url). A CRM mostra o ranking em
   Google Analytics → "Botões mais clicados".
   ===================================================================== */
(function () {
  'use strict';
  var ultimo = { chave: '', em: 0 };
  function rotulo(el) {
    var t = el.getAttribute('data-ga') || el.getAttribute('aria-label') || el.getAttribute('title') ||
            (el.innerText || el.textContent || '') || el.getAttribute('value') || '';
    t = t.replace(/\s+/g, ' ').trim();
    if (!t) { var img = el.querySelector('img[alt]'); if (img) t = img.getAttribute('alt').trim(); }
    if (!t && el.id) t = '#' + el.id;
    return t.slice(0, 90) || '(sem texto)';
  }
  document.addEventListener('click', function (e) {
    if (typeof window.gtag !== 'function') return;
    var el = e.target && e.target.closest && e.target.closest('a, button, [role="button"], input[type="submit"], input[type="button"], summary');
    if (!el || el.hasAttribute('data-ga-ignorar')) return;
    var texto = rotulo(el);
    var url = el.getAttribute('href') || '';
    var chave = texto + '|' + url;
    if (chave === ultimo.chave && Date.now() - ultimo.em < 800) return;   // clique duplo não conta duas vezes
    ultimo = { chave: chave, em: Date.now() };
    try {
      window.gtag('event', 'clique_botao', {
        link_text: texto,
        link_url: url.slice(0, 200),
        page_path: location.pathname,
        transport_type: 'beacon'
      });
    } catch (err) { /* nunca atrapalha o clique */ }
  }, true);
})();
