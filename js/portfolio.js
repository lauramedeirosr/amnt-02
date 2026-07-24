/* =====================================================================
   AMENITY — portfolio.js
   Busca em tempo real + filtro por categoria + contador + reveal
   ===================================================================== */

(function () {
  const grid = document.getElementById('pfGrid');
  if (!grid) return;

  const cards   = [...grid.querySelectorAll('.pcard')];
  const btns    = [...document.querySelectorAll('#pfFilters button')];
  const search  = document.getElementById('pfSearch');
  const countEl = document.getElementById('pfCount');
  const empty   = document.getElementById('pfEmpty');
  const reset   = document.getElementById('pfReset');

  /* normaliza (minúsculas, sem acento) para busca tolerante */
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* indexa o texto pesquisável de cada card (nome + categoria) */
  cards.forEach(card => {
    const name = card.querySelector('.pc-name');
    const cat  = card.querySelector('.pc-cat');
    card._search = norm((name ? name.textContent : '') + ' ' + (cat ? cat.textContent : ''));
  });

  let activeCat = 'all';
  let query = '';

  function apply() {
    let shown = 0;
    cards.forEach(card => {
      const okCat    = activeCat === 'all' || card.dataset.c === activeCat;
      const okSearch = !query || card._search.includes(query);
      const match = okCat && okSearch;
      card.classList.toggle('hide', !match);
      if (match) shown++;
    });

    if (countEl) {
      countEl.innerHTML = query || activeCat !== 'all'
        ? `<b>${shown}</b> ${shown === 1 ? 'projeto encontrado' : 'projetos encontrados'}`
        : `<b>${shown}</b> ${shown === 1 ? 'projeto' : 'projetos'} no portfólio`;
    }
    if (empty) empty.hidden = shown !== 0;
  }

  /* ── Filtros por categoria ─────────────────────────────────────── */
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('a'));
      btn.classList.add('a');
      activeCat = btn.dataset.f;
      apply();
    });
  });

  /* ── Busca em tempo real ───────────────────────────────────────── */
  if (search) {
    search.addEventListener('input', () => {
      query = norm(search.value.trim());
      apply();
    });
  }

  /* ── Botão "limpar busca" no estado vazio ──────────────────────── */
  if (reset) {
    reset.addEventListener('click', () => {
      if (search) search.value = '';
      query = '';
      activeCat = 'all';
      btns.forEach(b => b.classList.toggle('a', b.dataset.f === 'all'));
      apply();
      if (search) search.focus();
    });
  }

  /* ── Reveal em cascata dos cards ───────────────────────────────── */
  cards.forEach((card, i) => {
    card.classList.add('reveal-init');
    card.style.transitionDelay = Math.min(i * 60, 420) + 'ms';
  });

  function revealAll() { cards.forEach(c => c.classList.add('in')); }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    cards.forEach(c => io.observe(c));
  } else {
    revealAll();
  }
  /* rede de segurança: garante que nada fique invisível */
  window.addEventListener('load', () => setTimeout(revealAll, 900));

  apply();
})();

/* ── Autoplay de vídeos no hover (para cards de vídeo, se houver) ─── */
document.querySelectorAll('.pcard-vid video').forEach(video => {
  const card = video.closest('.pcard');
  if (!card) return;
  card.addEventListener('mouseenter', () => { video.play().catch(() => {}); });
  card.addEventListener('mouseleave', () => { video.pause(); video.currentTime = 0; });
});
