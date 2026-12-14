/* Galería de obras: render, filtros (con Flip si está disponible) y ficha modal. */
(function () {
  const M = window.MATTFRA;
  const grid = document.getElementById('worksGrid');
  const status = document.getElementById('worksStatus');
  const modal = document.getElementById('workModal');
  if (!grid || !M || !M.projects) return;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STATUS = { planificada: 'Planificada', construccion: 'En construcción', finalizada: 'Finalizada' };
  const statusOf = (p) => (STATUS[p.status] ? p.status : 'finalizada');

  function render() {
    grid.innerHTML = M.projects.map((p) => `
      <li class="card card--${p.size}" data-cat="${p.cat}" data-status="${statusOf(p)}">
        <button class="card__btn" type="button" data-id="${p.id}" aria-label="Ver ficha de ${esc(p.name)}, ${esc(p.place)}">
          <div class="card__media">
            <img src="${p.img}" alt="" loading="lazy" width="1200" height="900">
            <span class="card__grid" aria-hidden="true"></span>
          </div>
          <span class="card__marks" aria-hidden="true"></span>
          ${statusOf(p) !== 'finalizada' ? `<span class="card__badge card__badge--${statusOf(p)}">${STATUS[statusOf(p)]}</span>` : ''}
          <span class="card__more" aria-hidden="true"></span>
          <span class="card__info">
            <span class="card__name">${esc(p.name)}</span>
            <span class="card__meta">${esc(p.catLabel)}, ${esc(p.place)}</span>
          </span>
        </button>
      </li>`).join('');
  }

  function matches(card, f) {
    if (f === 'all') return true;
    if (STATUS[f]) return card.dataset.status === f;
    return card.dataset.cat === f;
  }

  function counts() {
    const cards = [...grid.children];
    document.querySelectorAll('.chip').forEach((chip) => {
      const n = cards.filter((c) => matches(c, chip.dataset.filter)).length;
      chip.querySelector('.chip__n').textContent = n;
      if (STATUS[chip.dataset.filter]) chip.hidden = n === 0;   // filtros de estado: solo si hay obras así
    });
  }

  function applyFilter(f, chipLabel) {
    const cards = [...grid.children];
    const hasFlip = window.gsap && window.Flip && !M.reduced;
    // Al filtrar, la entrada de las tarjetas con el scroll ya no aplica: si se dispara a mitad del Flip
    // deja tarjetas corridas. Se apaga y todas quedan visibles.
    if (M.cardReveal && window.gsap) {
      M.cardReveal.forEach((t) => t.kill());
      M.cardReveal = null;
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: 'clipPath,transform,opacity' });
    }
    const state = hasFlip ? Flip.getState(cards) : null;
    const fromH = grid.offsetHeight;
    let shown = 0;
    cards.forEach((c) => { const ok = matches(c, f); c.classList.toggle('is-hidden', !ok); if (ok) shown++; });
    // Filtrado: todas las tarjetas del mismo tamaño, sin huecos. "Todas": el mosaico original.
    grid.classList.toggle('is-filtered', f !== 'all');
    if (hasFlip) {
      // Durante el Flip las tarjetas quedan en absoluto: fijar la altura de la grilla y animarla,
      // así la sección de abajo se desliza en vez de saltar.
      const toH = grid.offsetHeight;
      gsap.killTweensOf(grid);
      gsap.fromTo(grid, { height: fromH }, {
        height: toH, duration: .7, ease: 'expo.out',
        onComplete: () => { gsap.set(grid, { clearProps: 'height' }); if (window.ScrollTrigger) ScrollTrigger.refresh(); }
      });
      Flip.from(state, {
        duration: .7, ease: 'expo.out', scale: true, absolute: true, nested: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, clipPath: 'inset(100% 0 0 0)' }, { opacity: 1, clipPath: 'inset(0% 0 0 0)', duration: .7, ease: 'expo.out', stagger: .05, clearProps: 'clipPath,opacity' }),
        onLeave: (els) => gsap.to(els, { opacity: 0, duration: .25 })
      });
    } else if (window.ScrollTrigger) {
      ScrollTrigger.refresh();
    }
    status.textContent = STATUS[f]
      ? `${shown} ${shown === 1 ? 'obra' : 'obras'}: ${STATUS[f].toLowerCase()}`
      : `${shown} ${shown === 1 ? 'obra' : 'obras'} en ${chipLabel}`;
    const url = new URL(location.href);
    if (f === 'all') url.searchParams.delete('rubro'); else url.searchParams.set('rubro', f);
    history.replaceState(null, '', url);
  }

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((c) => { c.classList.remove('is-active'); c.setAttribute('aria-pressed', 'false'); });
      chip.classList.add('is-active'); chip.setAttribute('aria-pressed', 'true');
      applyFilter(chip.dataset.filter, chip.firstChild.textContent.trim());
    });
  });

  /* ---------- Ficha modal ---------- */
  let lastTrigger = null;
  const $ = (id) => document.getElementById(id);

  function openProject(id, trigger) {
    const p = M.projects.find((x) => x.id === id);
    if (!p || !modal) return;
    lastTrigger = trigger || null;
    $('mImg').src = p.img.replace('w=1200', 'w=1600');
    $('mImg').alt = `Foto de ejemplo para ${p.name}`;
    $('mCat').textContent = `${p.catLabel}, ${p.place}`;
    $('mTitle').textContent = p.name;
    $('mDesc').textContent = p.desc;
    $('mSpec').innerHTML = [['Ubicación', p.place], ['Año', p.year], ['Superficie', p.area], ['Estado', STATUS[statusOf(p)]]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    const prog = $('mProgress');
    if (typeof p.progress === 'number') {
      prog.hidden = false;
      $('mPct').textContent = p.progress + '%';
      const bar = $('mBar');
      bar.style.transform = 'scaleX(0)';
      requestAnimationFrame(() => {
        if (window.gsap && !M.reduced) gsap.to(bar, { scaleX: p.progress / 100, duration: 1.2, ease: 'expo.out', delay: .25 });
        else bar.style.transform = `scaleX(${p.progress / 100})`;
      });
    } else prog.hidden = true;
    $('mCta').textContent = statusOf(p) !== 'finalizada' && p.cat === 'desarrollos' ? 'Consultar por esta obra' : 'Quiero una obra así';
    if (M.lenis) M.lenis.stop();
    modal.showModal();
  }

  function closeModal() {
    if (!modal.open) return;
    modal.close();
  }
  if (modal) {
    modal.addEventListener('close', () => { if (M.lenis) M.lenis.start(); if (lastTrigger) lastTrigger.focus(); });
    $('mClose').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    $('mCta').addEventListener('click', () => {
      const p = M.projects.find((x) => x.name === $('mTitle').textContent);
      closeModal();
      const msg = document.getElementById('fMsg');
      if (p && msg && !msg.value) msg.value = `Me interesa una obra como ${p.name} (${p.place}).`;
    });
  }

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.card__btn');
    if (btn) openProject(btn.dataset.id, btn);
  });

  render();
  counts();
  const initial = new URLSearchParams(location.search).get('rubro');
  const chip0 = initial && document.querySelector(`.chip[data-filter="${CSS.escape(initial)}"]`);
  if (chip0) {
    document.querySelectorAll('.chip').forEach((c) => { c.classList.remove('is-active'); c.setAttribute('aria-pressed', 'false'); });
    chip0.classList.add('is-active'); chip0.setAttribute('aria-pressed', 'true');
    [...grid.children].forEach((c) => c.classList.toggle('is-hidden', !matches(c, initial)));
    grid.classList.toggle('is-filtered', initial !== 'all');
  }
  M.openProject = openProject;
})();
