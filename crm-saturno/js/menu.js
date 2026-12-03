// =====================================================================
//  SATURNO NFC · CRM — Menu mais fácil
//  Computador: busca rápida (Ctrl+K ou "/") para ir a qualquer tela e menu lateral recolhível.
//  Celular: a aba "Menu" (e o botão ☰) abre uma folha com todas as telas em ícones grandes.
//  As telas vêm do próprio menu lateral (#nav): item novo lá aparece aqui sozinho.
// =====================================================================
'use strict';
(() => {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const itens = () => {
    let grupo = '';
    return [...nav.children].flatMap(el => {
      if (el.classList.contains('nav-g')) { grupo = el.textContent.trim(); return []; }
      if (el.tagName !== 'A') return [];
      const badge = el.querySelector('.badge');
      return [{r: el.dataset.r, href: el.getAttribute('href'), nome: [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(),
        svg: el.querySelector('svg')?.outerHTML || '', grupo, badge: badge && !badge.classList.contains('hidden') ? badge.textContent : ''}];
    });
  };
  const semAcento = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const atual = () => (location.hash.slice(1) || 'dashboard').split('?')[0];
  const ir = href => { fecharTudo(); if (location.hash !== href) location.hash = href; };

  // ---------------- busca rápida (computador e celular) ----------------
  const pal = document.createElement('div');
  pal.className = 'pal hidden'; pal.setAttribute('role', 'dialog'); pal.setAttribute('aria-label', 'Ir para');
  pal.innerHTML = `<div class="pal-box"><div class="pal-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <input id="palQ" placeholder="Ir para… (pedidos, clientes, preços)" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><div class="pal-list" id="palList" role="listbox"></div></div>`;
  document.body.appendChild(pal);
  let sel = 0, lista = [];
  const pintaPal = () => {
    const q = semAcento(pal.querySelector('#palQ').value.trim());
    lista = itens().filter(i => !q || semAcento(i.nome + ' ' + i.grupo).includes(q));
    sel = Math.min(sel, Math.max(0, lista.length - 1));
    pal.querySelector('#palList').innerHTML = lista.length ? lista.map((i, k) => `<a href="${i.href}" class="${k === sel ? 'on' : ''}" data-k="${k}" role="option">${i.svg}<span>${esc(i.nome)}</span><small>${esc(i.grupo)}</small>${i.badge ? `<em>${esc(i.badge)}</em>` : ''}</a>`).join('')
      : '<div class="empty">Nada encontrado</div>';
  };
  const abrirPal = () => { fecharFolha(); pal.classList.remove('hidden'); const q = pal.querySelector('#palQ'); q.value = ''; sel = 0; pintaPal(); setTimeout(() => q.focus(), 0); };
  const fecharPal = () => pal.classList.add('hidden');
  pal.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); ir(a.getAttribute('href')); } else if (e.target === pal) fecharPal(); });
  pal.querySelector('#palQ').addEventListener('input', () => { sel = 0; pintaPal(); });
  pal.querySelector('#palQ').addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + lista.length) % Math.max(1, lista.length); pintaPal();
      pal.querySelector('.pal-list a.on')?.scrollIntoView({block: 'nearest'}); }
    else if (e.key === 'Enter' && lista[sel]) { e.preventDefault(); ir(lista[sel].href); }
  });
  document.addEventListener('keydown', e => {
    const digitando = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('hidden') ? abrirPal() : fecharPal(); }
    else if (e.key === '/' && !digitando && pal.classList.contains('hidden')) { e.preventDefault(); abrirPal(); }
    else if (e.key === 'Escape') fecharTudo();
  });

  // botão de busca no topo do menu lateral + botão de recolher
  const side = document.querySelector('.side');
  const topo = document.createElement('div');
  topo.className = 'side-tools';
  topo.innerHTML = `<button type="button" class="side-busca" id="sideBusca" title="Buscar tela (Ctrl+K)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>Buscar</span><kbd>Ctrl K</kbd></button>
    <button type="button" class="side-rec" id="sideRec" title="Recolher menu" aria-label="Recolher menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></button>`;
  side.insertBefore(topo, nav);
  topo.querySelector('#sideBusca').onclick = abrirPal;
  const recolhido = v => { document.body.classList.toggle('menu-mini', v); try { localStorage.setItem('saturno_menu_mini', v ? '1' : ''); } catch {} };
  try { if (localStorage.getItem('saturno_menu_mini')) document.body.classList.add('menu-mini'); } catch {}
  topo.querySelector('#sideRec').onclick = () => recolhido(!document.body.classList.contains('menu-mini'));
  // no menu recolhido, o nome aparece ao passar o mouse
  nav.querySelectorAll('a').forEach(a => { if (!a.title) a.title = [...a.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(); });

  // ---------------- celular: folha com todas as telas ----------------
  const folha = document.createElement('div');
  folha.className = 'folha hidden'; folha.setAttribute('role', 'dialog'); folha.setAttribute('aria-label', 'Menu');
  document.body.appendChild(folha);
  const pintaFolha = () => {
    const grupos = {};
    itens().forEach(i => (grupos[i.grupo] ||= []).push(i));
    const r = atual();
    folha.innerHTML = `<div class="folha-box"><div class="folha-pega"></div>
      <button type="button" class="folha-busca" id="folhaBusca"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>Buscar tela…</button>
      ${Object.entries(grupos).map(([g, l]) => `<div class="folha-g">${esc(g)}</div><div class="folha-grid">${l.map(i => `<a href="${i.href}" class="${i.r === r ? 'on' : ''}">${i.svg}<span>${esc(i.nome)}</span>${i.badge ? `<em>${esc(i.badge)}</em>` : ''}</a>`).join('')}</div>`).join('')}
      <div class="folha-conta"><span class="mut small">${esc(document.getElementById('userEmail')?.textContent || '')}</span>
        <div><button type="button" class="btn sm ghost" data-f="personalizar">Personalizar</button><button type="button" class="btn sm ghost" data-f="notifBtn">Notificações</button><button type="button" class="btn sm ghost" data-f="logout">Sair</button></div></div></div>`;
  };
  const abrirFolha = () => { fecharPal(); pintaFolha(); folha.classList.remove('hidden'); requestAnimationFrame(() => folha.classList.add('aberta')); document.querySelector('.side')?.classList.remove('open'); };
  function fecharFolha() { if (folha.classList.contains('hidden')) return; folha.classList.remove('aberta'); setTimeout(() => folha.classList.add('hidden'), 200); }
  function fecharTudo() { fecharPal(); fecharFolha(); }
  folha.addEventListener('click', e => {
    const a = e.target.closest('a'), f = e.target.closest('[data-f]');
    if (a) { e.preventDefault(); ir(a.getAttribute('href')); }
    else if (f) { fecharFolha(); document.getElementById(f.dataset.f)?.click(); }
    else if (e.target.closest('#folhaBusca')) abrirPal();
    else if (e.target === folha) fecharFolha();
  });
  // arrastar a folha para baixo fecha
  let y0 = null;
  folha.addEventListener('touchstart', e => { y0 = e.target.closest('.folha-pega, .folha-busca') || folha.querySelector('.folha-box').scrollTop <= 0 ? e.touches[0].clientY : null; }, {passive: true});
  folha.addEventListener('touchend', e => { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) fecharFolha(); y0 = null; }, {passive: true});

  // aba "Menu" no lugar de "Clientes" (Clientes continua na folha e na busca)
  const tab = document.getElementById('tabbar');
  const cli = tab?.querySelector('a[data-r="clientes"]');
  if (cli) {
    const b = document.createElement('a');
    b.href = '#'; b.className = 'tb-menu'; b.setAttribute('role', 'button');
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>Menu<span class="tb-dot hidden" id="tbMais"></span>`;
    b.onclick = e => { e.preventDefault(); folha.classList.contains('hidden') ? abrirFolha() : fecharFolha(); };
    cli.replaceWith(b);
  }
  // ☰ do topo no celular também abre a folha (no lugar do menu lateral)
  const mb = document.getElementById('menuBtn');
  if (mb) mb.onclick = e => { e.stopPropagation(); abrirFolha(); };
  // "Menu" acende quando a tela aberta não tem aba própria, ou quando há aviso em telas da folha
  const marcar = () => {
    const r = atual(), temAba = !!tab?.querySelector(`a[data-r="${r}"]`);
    tab?.querySelector('.tb-menu')?.classList.toggle('on', !temAba);
    const pend = itens().filter(i => i.badge && !tab?.querySelector(`a[data-r="${i.r}"]`)).length;
    document.getElementById('tbMais')?.classList.toggle('hidden', !pend);
  };
  window.addEventListener('hashchange', () => { fecharTudo(); marcar(); });
  new MutationObserver(marcar).observe(nav, {subtree: true, attributes: true, attributeFilter: ['class'], childList: true, characterData: true});
  marcar();
})();
