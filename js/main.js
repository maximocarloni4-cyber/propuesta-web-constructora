/* Arranque: scroll suave, navegación, formulario y orquestación de animaciones. */
(function () {
  const M = window.MATTFRA = window.MATTFRA || {};
  const q = (s) => document.querySelector(s);
  // El plan Esencial (esencial.html) va sin animaciones: se comporta como "movimiento reducido".
  M.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.classList.contains('plan-esencial');
  const hasGsap = !!(window.gsap && window.ScrollTrigger);

  /* ---------- Scroll suave + ScrollTrigger ---------- */
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Flip) gsap.registerPlugin(Flip);
    if (window.Lenis && !M.reduced) {
      M.lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      M.lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => M.lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* Anclas internas: usar Lenis si está activo, respetando la altura de la barra */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#' ? null : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    if (M.lenis) M.lenis.scrollTo(target, { offset: id === '#inicio' ? 0 : -60, duration: 1.4 });
    else target.scrollIntoView({ behavior: M.reduced ? 'auto' : 'smooth' });
    if (id !== '#inicio') { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
  });

  /* ---------- Navegación ---------- */
  const nav = q('#nav');
  const toggle = q('#navToggle');
  const menu = q('#mobileMenu');
  function closeMenu() {
    if (!toggle || toggle.getAttribute('aria-expanded') === 'false') return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.querySelector('.sr-only').textContent = 'Abrir menú';
    menu.hidden = true;
    nav.classList.toggle('is-solid', window.scrollY > 40);
  }
  toggle && toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    if (open) return closeMenu();
    toggle.setAttribute('aria-expanded', 'true');
    toggle.querySelector('.sr-only').textContent = 'Cerrar menú';
    menu.hidden = false;
    nav.classList.add('is-solid');
    if (hasGsap && !M.reduced) gsap.from(menu.children, { yPercent: 60, opacity: 0, duration: .5, stagger: .05, ease: 'expo.out' });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* La barra se oculta al bajar y vuelve solo cuando se sube (o arriba de todo).
     El recorrido se acumula desde el último cambio, así el final suave del scroll no la hace parpadear. */
  let anchorY = window.scrollY;
  const fill = q('#tapeFill');
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('is-solid', y > 40);
    const menuOpen = toggle && toggle.getAttribute('aria-expanded') === 'true';
    const delta = y - anchorY;
    if (menuOpen || y < 80) { nav.classList.remove('is-hidden'); anchorY = y; }
    else if (delta > 12) { nav.classList.add('is-hidden'); anchorY = y; }
    else if (delta < -12) { nav.classList.remove('is-hidden'); anchorY = y; }
    if (fill) fill.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // sección actual en el menú
  const links = [...document.querySelectorAll('.nav__links a')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-current', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['obras', 'proceso', 'servicios', 'mattfra-i', 'contacto'].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });

  /* ---------- Formulario: arma el mensaje y abre WhatsApp ---------- */
  const form = q('#contactForm');
  if (form) {
    const fields = {
      nombre: { el: q('#fName'), err: q('#fNameErr'), msg: 'Escribí tu nombre para saber cómo dirigirnos a vos.' },
      telefono: { el: q('#fPhone'), err: q('#fPhoneErr'), msg: 'Ingresá un teléfono con código de área, por ejemplo 341 555-1234.' }
    };
    const validate = (k) => {
      const f = fields[k];
      const v = f.el.value.trim();
      const ok = k === 'telefono' ? v.replace(/\D/g, '').length >= 8 : v.length >= 2;
      f.el.closest('.field').classList.toggle('has-error', !ok);
      f.el.setAttribute('aria-invalid', String(!ok));
      f.el.setAttribute('aria-describedby', f.err.id);
      f.err.textContent = ok ? '' : f.msg;
      return ok;
    };
    Object.keys(fields).forEach((k) => fields[k].el.addEventListener('blur', () => { if (fields[k].el.value) validate(k); }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const okN = validate('nombre');
      const okT = validate('telefono');
      if (!okN || !okT) { (okN ? fields.telefono.el : fields.nombre.el).focus(); return; }
      const d = new FormData(form);
      const text = `Hola Mattfra, soy ${d.get('nombre')}. Tel: ${d.get('telefono')}. Tipo de obra: ${d.get('tipo')}. ${d.get('mensaje') || ''}`.trim();
      window.open('https://wa.me/5493417406960?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  /* ---------- Orquestación ---------- */
  if (!hasGsap) { M.sectionsStatic && M.sectionsStatic(); const pl = q('#preloader'); if (pl) pl.remove(); return; }

  M.heroBuild && M.heroBuild();
  M.sections && M.sections();
  const start = M.runPreloader ? M.runPreloader() : Promise.resolve();
  if (M.lenis) M.lenis.stop();
  start.then(() => {
    if (M.lenis) M.lenis.start();
    M.heroIntro && M.heroIntro();
    ScrollTrigger.refresh();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
