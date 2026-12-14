/* Animaciones de secciones. Todo parte de contenido visible: si GSAP no carga, la página se lee igual. */
window.MATTFRA = window.MATTFRA || {};

(function () {
  const M = window.MATTFRA;
  const qa = (s, r) => [...(r || document).querySelectorAll(s)];
  const q = (s, r) => (r || document).querySelector(s);

  /* Titulares: cada palabra sube desde detrás de una línea, como una pared que se levanta */
  function splitWords(el) {
    if (el.dataset.splitDone) return qa('.w > span', el);
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
    el.dataset.splitDone = '1';
    return qa('.w > span', el);
  }

  M.sections = function () {
    if (!window.gsap || M.reduced) { M.sectionsStatic(); return; }

    // ---------- Titulares ----------
    qa('[data-split]').forEach((h) => {
      const words = splitWords(h);
      gsap.from(words, {
        yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: .06,
        scrollTrigger: { trigger: h, start: 'top 85%' }
      });
    });

    // ---------- Nosotros: imagen que se descubre como un encofrado al desmoldar ----------
    qa('.reveal-clip').forEach((fig) => {
      const img = q('img', fig);
      gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 80%' } })
        .from(fig, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.4, ease: 'expo.inOut' })
        .from(img, { scale: 1.25, duration: 1.8, ease: 'expo.out' }, 0);
    });
    qa('.about__text > p').forEach((p) => gsap.from(p, { y: 16, opacity: 0, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: p, start: 'top 88%' } }));

    // ---------- Cotas: la línea se extiende y el número cuenta ----------
    qa('.cota-item').forEach((item, i) => {
      const line = q('.cota-line', item);
      const num = q('.count', item);
      const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 85%' }, delay: i % 2 * .12 });
      tl.fromTo(line, { '--cota': 0, '--cota-ticks': 0 }, { '--cota': 1, duration: 1.1, ease: 'power3.inOut' })
        .to(line, { '--cota-ticks': 1, duration: .3 }, '-=.2');
      countUp(num, tl, 0);
      tl.from(q('dt', item), { opacity: 0, y: 8, duration: .5 }, .5);
    });

    // ---------- Cinta: avanza con el scroll y acelera con la velocidad ----------
    const track = q('#tapeTrack');
    if (track) {
      [...track.children].forEach((n) => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); }); // duplicar para el loop
      const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 28, repeat: -1 });
      const tape = q('.tape');
      tape.addEventListener('mouseenter', () => gsap.to(loop, { timeScale: 0, duration: .5, overwrite: true }));
      tape.addEventListener('mouseleave', () => gsap.to(loop, { timeScale: 1, duration: .5, overwrite: true }));
      ScrollTrigger.create({
        trigger: '.tape', start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity() / 300;
          gsap.to(loop, { timeScale: (self.direction) * Math.max(1, Math.min(6, Math.abs(v))), duration: .3, overwrite: true });
          gsap.to(loop, { timeScale: self.direction, duration: 1.2, delay: .3 });
        }
      });
    }

    // ---------- Obras: cada tarjeta se levanta como un muro ----------
    M.cardReveal = ScrollTrigger.batch('.card', {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.fromTo(batch,
        { clipPath: 'inset(100% 0% 0% 0%)', y: 40 },
        { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.1, ease: 'expo.out', stagger: .1, clearProps: 'clipPath,transform' })
    });
    if (q('.filters')) gsap.from('.filters .chip', { y: 14, opacity: 0, duration: .6, stagger: .05, ease: 'power2.out', scrollTrigger: { trigger: '.filters', start: 'top 90%' } });

    // ---------- Proceso ----------
    processAnim();

    // ---------- Servicios: las reglas se trazan y la foto sigue al mouse ----------
    qa('.svc').forEach((row) => {
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%' } })
        .fromTo(row, { '--rule': 0 }, { '--rule': 1, duration: 1, ease: 'power3.inOut' })
        .from(q('h3', row), { y: 24, opacity: 0, duration: .8, ease: 'expo.out' }, .15)
        .from(q('p', row), { opacity: 0, duration: .6 }, .35);
    });
    serviceFloat();

    // ---------- MATTFRA I ----------
    qa('.floors__fl').forEach((fl, i) => {
      const fill = +fl.dataset.fill || 100;
      gsap.fromTo(q('i', fl), { scaleX: 0 }, {
        scaleX: fill / 100, duration: 1.2, ease: 'power3.out', delay: i * .25,
        scrollTrigger: { trigger: '.floors', start: 'top 85%' }
      });
    });
    const invPct = q('.floors__pct .count');
    if (invPct) countUp(invPct, gsap.timeline({ scrollTrigger: { trigger: '.floors', start: 'top 85%' } }), .2);
    const invImg = q('.invest__img img');
    if (invImg) gsap.fromTo(invImg, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.invest', start: 'top bottom', end: 'bottom top', scrub: true } });
    if (q('.invest')) {
      gsap.from('.invest__img', { clipPath: 'inset(0% 0% 0% 100%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.invest__img', start: 'top 80%' } });
      gsap.from('.invest .spec > div', { opacity: 0, x: -16, duration: .6, stagger: .08, scrollTrigger: { trigger: '.invest .spec', start: 'top 85%' } });
    }

    // ---------- Contacto ----------
    gsap.from('.contact__list li', { opacity: 0, y: 14, duration: .6, stagger: .07, scrollTrigger: { trigger: '.contact__list', start: 'top 88%' } });
    gsap.from('.form', { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: '.form', start: 'top 85%' } });

    // ---------- Footer: las letras se apilan como bloques ----------
    gsap.from('.footer__word span', {
      yPercent: 100, opacity: 0, duration: 1, ease: 'bounce.out', stagger: { each: .07, from: 'start' },
      scrollTrigger: { trigger: '.footer', start: 'top 85%' }
    });
  };

  function countUp(el, tl, at) {
    if (!el) return;
    const to = +el.dataset.to || 0;
    const prefix = el.dataset.prefix || '';
    const o = { v: 0 };
    el.textContent = prefix + '0';
    tl.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = prefix + Math.round(o.v).toLocaleString('es-AR'); } }, at);
  }

  /* ---------- Proceso: scroll horizontal en escritorio, vertical en móvil ---------- */
  function processAnim() {
    const track = q('#processTrack');
    if (!track) return;

    // Arte: ladrillos generados
    const bricksG = q('.art-bricks .bricks');
    if (bricksG && !bricksG.children.length) {
      let html = '';
      for (let row = 0; row < 6; row++) {
        const off = row % 2 ? 18 : 0;
        for (let col = 0; col < 6; col++) {
          const x = 30 + off + col * 32;
          if (x + 30 > 216) continue;
          html += `<rect x="${x}" y="${136 - row * 18}" width="30" height="16" rx="1"/>`;
        }
      }
      bricksG.innerHTML = html;
    }

    const steps = qa('.step', track);
    const stepTl = (step) => {
      const art = q('.step__art', step);
      const tl = gsap.timeline({ paused: true });
      tl.from(q('.step__n', step), { yPercent: 60, opacity: 0, duration: .6, ease: 'expo.out' })
        .from(qa('h3, p', step), { y: 18, opacity: 0, duration: .6, stagger: .08, ease: 'power2.out' }, .1);
      const n = step.dataset.step;
      if (n === '1') {
        qa('.d', art).forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
        tl.to(qa('.d', art), { strokeDashoffset: 0, duration: 1.4, stagger: .12, ease: 'power2.inOut' }, .2)
          .fromTo(q('.pencil', art), { x: 30, y: 150 }, { x: 200, y: 40, duration: 1.4, ease: 'power1.inOut' }, .2)
          .to(q('.pencil', art), { opacity: 0, duration: .3 })
          .from(q('text', art), { opacity: 0, duration: .4 }, '-=.3');
      } else if (n === '2') {
        tl.from(qa('.bar', art), { scaleX: 0, transformOrigin: '0% 50%', duration: .7, stagger: .14, ease: 'power3.out' }, .2)
          .from(q('.today', art), { scaleY: 0, transformOrigin: '50% 0%', duration: .6 }, .9);
      } else if (n === '3') {
        tl.from(qa('.rebar line', art), { scaleX: 0, scaleY: 0, transformOrigin: '0% 0%', duration: .5, stagger: .06 }, .2)
          .from(q('.chute', art), { y: -40, opacity: 0, duration: .5, ease: 'back.out(1.5)' }, .4)
          .fromTo(q('.concrete', art), { attr: { y: 150 } }, { attr: { y: 70 }, duration: 1.6, ease: 'power1.inOut' }, .8)
          .fromTo(qa('.drops circle', art), { y: -6, opacity: 1 }, { y: 30, opacity: 0, duration: .5, repeat: 3, stagger: .15, ease: 'power1.in' }, .8);
      } else if (n === '4') {
        tl.from(qa('.bricks rect', art), { y: -60, opacity: 0, duration: .35, stagger: .045, ease: 'power2.in' }, .2);
      } else if (n === '5') {
        qa('.d', art).forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
        tl.to(qa('.d', art), { strokeDashoffset: 0, duration: 1, stagger: .2, ease: 'power2.inOut' }, .2)
          .to(qa('.window', art), { fill: '#FFD98A', duration: .2, stagger: .25, ease: 'steps(2)' }, 1.2)
          .fromTo(q('.key', art), { x: 250, y: 140, rotation: -40, opacity: 0 }, { x: 150, y: 140, rotation: 0, opacity: 1, duration: .9, ease: 'back.out(1.4)' }, 1.4);
      }
      return tl;
    };
    const tls = steps.map(stepTl);

    const mm = gsap.matchMedia();
    mm.add('(min-width: 961px)', () => {
      const distance = () => track.scrollWidth - window.innerWidth;
      const h = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: '.process', pin: '.process__pin', start: 'top top',
          end: () => '+=' + distance(), scrub: 1, invalidateOnRefresh: true,
          onUpdate: (self) => gsap.set('#processFill', { scaleX: self.progress })
        }
      });
      steps.forEach((step, i) => ScrollTrigger.create({
        trigger: step, containerAnimation: h, start: 'left 90%',
        onEnter: () => tls[i].play()
      }));
      // las etapas que ya se ven al llegar a la sección arrancan antes del pin
      ScrollTrigger.create({
        trigger: '.process', start: 'top 55%', once: true,
        onEnter: () => steps.forEach((s, i) => { if (s.getBoundingClientRect().left < window.innerWidth * .9) tls[i].delay(i * .15).play(); })
      });
      return () => tls.forEach((t) => t.progress(1));
    });
    mm.add('(max-width: 960px)', () => {
      steps.forEach((step, i) => ScrollTrigger.create({ trigger: step, start: 'top 80%', onEnter: () => tls[i].play() }));
    });
  }

  /* ---------- Foto flotante en servicios ---------- */
  function serviceFloat() {
    const float = q('#svcFloat');
    if (!float || !window.matchMedia('(hover: hover) and (min-width: 961px)').matches) return;
    const img = q('img', float);
    const xTo = gsap.quickTo(float, 'x', { duration: .6, ease: 'power3' });
    const yTo = gsap.quickTo(float, 'y', { duration: .6, ease: 'power3' });
    const rTo = gsap.quickTo(float, 'rotation', { duration: .8, ease: 'power3' });
    let lastX = 0;
    qa('.svc').forEach((row) => {
      row.addEventListener('mouseenter', () => {
        img.src = row.dataset.img;
        gsap.set(float, { visibility: 'visible' });
        gsap.to(float, { clipPath: 'inset(0% 0% 0% 0%)', duration: .5, ease: 'expo.out', overwrite: 'auto' });
      });
      row.addEventListener('mouseleave', () => {
        gsap.to(float, { clipPath: 'inset(50% 50% 50% 50%)', duration: .35, ease: 'power2.in', overwrite: 'auto' });
      });
    });
    window.addEventListener('mousemove', (e) => {
      xTo(e.clientX + 24); yTo(e.clientY - 110);
      rTo(Math.max(-8, Math.min(8, (e.clientX - lastX) * .4))); lastX = e.clientX;
    }, { passive: true });
  }

  /* Sin animación: dejar todo en su estado final */
  M.sectionsStatic = function () {
    qa('.count').forEach((el) => { el.textContent = (el.dataset.prefix || '') + el.dataset.to; });
    qa('.floors__fl').forEach((fl) => { const i = q('i', fl); if (i) i.style.transform = `scaleX(${(+fl.dataset.fill || 100) / 100})`; });
    const bricksG = q('.art-bricks .bricks');
    if (bricksG && !bricksG.children.length) {
      let html = '';
      for (let row = 0; row < 6; row++) for (let col = 0; col < 6; col++) {
        const x = 30 + (row % 2 ? 18 : 0) + col * 32; if (x + 30 > 216) continue;
        html += `<rect x="${x}" y="${136 - row * 18}" width="30" height="16" rx="1"/>`;
      }
      bricksG.innerHTML = html;
    }
    qa('.art-house .window').forEach((w) => w.style.fill = '#FFD98A');
    qa('.art-plan .pencil').forEach((p) => p.style.display = 'none');
  };
})();
