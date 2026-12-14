/* Hero: el replanteo se traza al cargar y la obra avanza con el scroll, etapa por etapa:
   retroexcavadora y fundaciones, grúa + hormigón por niveles, mampostería con andamio, revoque y entrega al atardecer. */
window.MATTFRA = window.MATTFRA || {};

(function () {
  const M = window.MATTFRA;
  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => [...(r || document).querySelectorAll(s)];

  const TOPS = [400, 300, 200];       // cara superior de cada losa (coincide con tools/build_svg.py)
  const GROUND = 520;

  function setStage(i, p) {
    qa('#stages li').forEach((li, k) => { li.classList.toggle('is-active', k === i); li.classList.toggle('is-done', k < i); });
    const list = q('#stages'); if (list) list.style.setProperty('--p', p);
    const pct = q('#buildPct'); if (pct) pct.textContent = Math.round(p * 100);
  }
  function prepDraw(el) {
    const len = el.getTotalLength();
    gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
    return el;
  }
  const reveal = (from) => ({ clipPath: from });
  const SHOWN = 'inset(0% 0% 0% 0%)';
  const FROM_BOTTOM = 'inset(100% 0% 0% 0%)';
  const FROM_LEFT = 'inset(0% 100% 0% 0%)';
  const FROM_TOP = 'inset(0% 0% 100% 0%)';

  /* ---------- Intro: replanteo (una vez, al cargar) ---------- */
  // Plan Esencial (esencial.html): la obra se muestra terminada, sin construcción con el scroll.
  M.staticHero = document.documentElement.classList.contains('plan-esencial');

  M.heroIntro = function () {
    if (!q('#building') || !window.gsap || M.reduced) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__title .line > span', { yPercent: 110, duration: 1.2, stagger: .12 })
      .from('.hero__lead, .hero__ctas, .stages, .hero__progress', { y: 24, opacity: 0, duration: .9, stagger: .08 }, '-=.8')
      .from('#far', { opacity: 0, y: 10, duration: 1.4, ease: 'power2.out' }, 0)
      .from('#plan .axes line', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.1, stagger: .08, ease: 'power3.inOut' }, .25)
      .from('#plan .bubbles g', { scale: 0, transformOrigin: '50% 50%', duration: .6, stagger: .08, ease: 'back.out(2)' }, .7)
      .from('#plan .cota', { scaleX: 0, transformOrigin: '50% 50%', duration: .9, ease: 'power3.inOut' }, .8)
      .from('#plan .levels > *', { opacity: 0, x: -8, duration: .5, stagger: .04 }, .9)
      .to(prepDraw(q('#plan .ghost')), { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' }, .6)
      .from('.hero__hint', { opacity: 0, duration: .6 }, 1.8);
  };

  /* ---------- Construcción ligada al scroll ---------- */
  M.heroBuild = function () {
    if (!q('#building') || !window.gsap) return;

    /* Proxies: la grúa y la retroexcavadora se mueven con atributos SVG (rotaciones con pivote propio) */
    const crane = { tx: 860, hy: 140, load: 0 };
    const trolley = q('#trolley'), hook = q('#hookBlock'), cA = q('#cableA'), cB = q('#cableB');
    const loads = { 1: q('.load--rebar'), 2: q('.load--bricks') };
    const drawCrane = () => {
      trolley.setAttribute('transform', `translate(${crane.tx} 0)`);
      hook.setAttribute('transform', `translate(0 ${crane.hy})`);
      cA.setAttribute('y2', crane.hy); cB.setAttribute('y2', crane.hy);
      const L = Math.round(crane.load);
      loads[1].style.opacity = L === 1 ? 1 : 0;
      loads[2].style.opacity = L === 2 ? 1 : 0;
    };
    const ex = { boom: 0, stick: 0 };
    const exBoom = q('#exBoom'), exStick = q('#exStick');
    const drawEx = () => {
      exBoom.setAttribute('transform', `rotate(${ex.boom} 92 -50)`);
      exStick.setAttribute('transform', `rotate(${ex.stick} 160 -116)`);
    };
    // Carga colgando: el fondo del atado de hierros/pallet queda a hy + 42 / hy + 59
    const hookFor = (top, load) => top - (load === 2 ? 59 : 42);

    /* Estados iniciales */
    gsap.set('#cartel .cartel-in', reveal(FROM_BOTTOM));
    gsap.set('.ex-move', { x: -260, opacity: 0 });
    gsap.set('#excavation .pit', { scaleY: 0, transformOrigin: '50% 0%' });
    gsap.set('#excavation .spoil', { scale: 0, transformOrigin: '50% 100%' });
    gsap.set('#foundation .cage', reveal(FROM_BOTTOM));
    gsap.set('#foundation .footing', reveal(FROM_BOTTOM));
    gsap.set('#foundation .grade-beam', reveal(FROM_LEFT));
    gsap.set('.truck-move', { x: -300, opacity: 0 });
    gsap.set('#pump .pump-unit', { opacity: 0, y: 10 });
    qa('#pump .pipe').forEach(prepDraw);
    gsap.set('.crane-base', { opacity: 0 });
    gsap.set('.crane-mast', reveal(FROM_BOTTOM));
    gsap.set('.crane-top', { opacity: 0, y: 30 });
    gsap.set('.crane-jib', { scaleX: 0, transformOrigin: '866px 86px' });
    gsap.set(trolley, { opacity: 0 });
    gsap.set('#structure .props, #structure .crebar', { scaleY: 0, transformOrigin: '50% 100%' });
    gsap.set('#structure .sform', { scaleX: 0, transformOrigin: '0% 50%' });
    gsap.set('#structure .cform, #structure .cols', reveal(FROM_BOTTOM));
    gsap.set('#structure .srebar', { opacity: 0 });
    gsap.set('#structure .slab', reveal(FROM_LEFT));
    gsap.set('#crew .worker, #slabcrew', { opacity: 0 });
    gsap.set('#scaffold > g', reveal(FROM_BOTTOM));
    gsap.set('#masonry .wall, #masonry .wall--c', reveal(FROM_BOTTOM));
    gsap.set('#windows .win', reveal(FROM_LEFT));
    gsap.set('#render .coat', reveal(FROM_LEFT));
    gsap.set('#render > rect, #render .sign', { opacity: 0 });
    gsap.set('#finish .sidewalk', { scaleX: 0, transformOrigin: '50% 50%' });
    gsap.set('#finish .tree > g > *, #finish .shrubs ellipse', { scale: 0, transformOrigin: '50% 100%' });
    gsap.set('#finish .lamp', { opacity: 0 });
    gsap.set('#finish .person', { opacity: 0 });
    drawCrane(); drawEx();

    // El tambor del mixer gira siempre (no depende del scroll)
    if (!M.reduced) gsap.to('.drum-stripes', { x: 36, duration: .9, ease: 'none', repeat: -1 });

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, paused: true });
    const C = (vars, at) => tl.to(crane, { ...vars, onUpdate: drawCrane }, at);

    /* ===== Etapa 2: excavación y fundaciones ===== */
    tl.addLabel('s2', 0)
      .to('#cartel .cartel-in', { clipPath: SHOWN, duration: .6, ease: 'power3.out' }, 's2')
      .to('.ex-move', { opacity: 1, duration: .6, ease: 'none' }, 's2+=.2')
      .to('.ex-move', { x: 0, duration: 1.1, ease: 'power2.out' }, 's2+=.2')
      .to('#crew .worker:first-child', { opacity: 1, duration: .3 }, 's2+=.8');
    // ciclos de excavación
    for (let k = 0; k < 2; k++) {
      const t = 1.3 + k * .8;
      tl.to(ex, { boom: 50, stick: -25, duration: .4, onUpdate: drawEx }, `s2+=${t}`)
        .to(ex, { boom: 8, stick: 12, duration: .4, onUpdate: drawEx }, `s2+=${t + .4}`);
    }
    tl.to('#excavation .pit', { scaleY: 1, duration: 1.4, stagger: .15, ease: 'none' }, 's2+=1.3')
      .to('#excavation .spoil', { scale: 1, duration: 1.4, ease: 'none' }, 's2+=1.3')
      .to(ex, { boom: 0, stick: 0, duration: .3, onUpdate: drawEx }, 's2+=2.9')
      .to('.ex-move', { x: -260, duration: .9, ease: 'power2.in' }, 's2+=3.1')
      .to('.ex-move', { opacity: 0, duration: .7, ease: 'none' }, 's2+=3.2')
      .to('#foundation .cage', { clipPath: SHOWN, duration: .6, stagger: .1 }, 's2+=3.2')
      // llega el mixer marcha atrás y se arma la bomba
      .to('.truck-move', { opacity: 1, duration: .6, ease: 'none' }, 's2+=3.4')
      .to('.truck-move', { x: 0, duration: 1, ease: 'power2.out' }, 's2+=3.4')
      .to('#pump .pump-unit', { opacity: 1, y: 0, duration: .4 }, 's2+=3.9')
      .to('#pump .p0', { strokeDashoffset: 0, duration: .6 }, 's2+=4.2')
      .to('#foundation .footing', { clipPath: SHOWN, duration: .7, stagger: .18, ease: 'none' }, 's2+=4.6')
      .to('#foundation .grade-beam', { clipPath: SHOWN, duration: .9, ease: 'none' }, 's2+=5.3')
      .to('#excavation .spoil', { scale: 0, duration: .5 }, 's2+=5.6')
      .to('#excavation .pit', { opacity: 0, duration: .5 }, 's2+=5.6')
      .to('#pump .p0', { opacity: 0, duration: .3 }, 's2+=6.1');

    /* ===== Etapa 3: estructura de hormigón ===== */
    tl.addLabel('s3', 's2+=6.3')
      .to('.crane-base', { opacity: 1, duration: .3 }, 's3')
      .to('.crane-mast', { clipPath: SHOWN, duration: 1.1, ease: 'steps(12)' }, 's3+=.1')
      .to('.crane-top', { opacity: 1, y: 0, duration: .5, ease: 'power3.out' }, 's3+=1.1')
      .to('.crane-jib', { scaleX: 1, duration: .7, ease: 'power3.out' }, 's3+=1.4')
      .to(trolley, { opacity: 1, duration: .2 }, 's3+=2')
      .to('#crew .worker:last-child', { opacity: 1, duration: .3 }, 's3+=.4');

    const LV = 2.6;
    for (let i = 0; i < 3; i++) {
      const at = `s3+=${2.1 + i * LV}`;
      const lv = `.lv${i + 1}`;
      const t = (d) => `s3+=${(2.1 + i * LV + d).toFixed(2)}`;
      tl.to(`#structure .crebar${lv}`, { scaleY: 1, duration: .4, ease: 'power3.out' }, at)
        .to(`#structure .cform${lv}`, { clipPath: SHOWN, duration: .35 }, t(.35))
        .to(`#structure .cols${lv}`, { clipPath: SHOWN, duration: .4, ease: 'none' }, t(.7))
        .to(`#structure .cform${lv}`, { opacity: 0, duration: .25 }, t(1.1))
        .to(`#structure .props${lv}`, { scaleY: 1, duration: .35, ease: 'power3.out' }, t(.9))
        .to(`#structure .sform${lv}`, { scaleX: 1, duration: .4 }, t(1.0));
      // la grúa sube el atado de hierros y lo apoya sobre el encofrado
      C({ tx: 555, duration: .4 }, t(.8));
      C({ load: 1, duration: .02 }, t(.8));
      C({ hy: hookFor(TOPS[i] + 16, 1), duration: .45, ease: 'power2.in' }, t(1.2));
      tl.to(`#structure .srebar${lv}`, { opacity: 1, duration: .2 }, t(1.6));
      C({ load: 0, duration: .02 }, t(1.65));
      C({ hy: 140, duration: .35 }, t(1.7));
      C({ tx: 780, duration: .35 }, t(1.75));
      // hormigonado con bomba
      tl.to(`#pump .p${i + 1}`, { strokeDashoffset: 0, duration: .3 }, t(1.6))
        .set('#slabcrew .crew-y', { y: TOPS[i] }, t(1.6))
        .to('#slabcrew', { opacity: 1, duration: .2 }, t(1.65))
        .to(`#structure .slab${lv}`, { clipPath: SHOWN, duration: .7, ease: 'none' }, t(1.8))
        .to(`#structure .srebar${lv}`, { opacity: 0, duration: .2 }, t(2.4))
        .to(`#pump .p${i + 1}`, { opacity: 0, duration: .2 }, t(2.5));
      if (i > 0) tl.to(`#structure .props.lv${i}`, { opacity: 0, duration: .3 }, t(2.2));
      if (i < 2) tl.to('#slabcrew', { opacity: 0, duration: .15 }, t(2.5));
    }

    /* ===== Etapa 4: mampostería y aberturas ===== */
    tl.addLabel('s4', `s3+=${2.1 + 3 * LV}`)
      .to('#slabcrew', { opacity: 0, duration: .2 }, 's4')
      .to('#structure .props.lv3', { opacity: 0, duration: .3 }, 's4')
      .to('#structure .sform', { opacity: 0, duration: .3 }, 's4')
      .to('#pump .pump-unit', { opacity: 0, duration: .3 }, 's4+=.2')
      .to('.truck-move', { x: -300, duration: 1, ease: 'power2.in' }, 's4+=.2')
      .to('.truck-move', { opacity: 0, duration: .8, ease: 'none' }, 's4+=.3')
      .to('#scaffold .sc1', { clipPath: SHOWN, duration: .4 }, 's4+=.2')
      .to('#scaffold .sc2', { clipPath: SHOWN, duration: .4 }, 's4+=.5')
      .to('#scaffold .sc3', { clipPath: SHOWN, duration: .4 }, 's4+=.8');
    // la grúa reparte pallets de ladrillos por nivel mientras se levantan los muros
    for (let i = 0; i < 3; i++) {
      const t = (d) => `s4+=${(1 + i * .9 + d).toFixed(2)}`;
      C({ load: 2, duration: .02 }, t(0));
      C({ tx: 405 + i * 150, duration: .3 }, t(0));
      C({ hy: hookFor(TOPS[i], 2), duration: .3, ease: 'power2.in' }, t(.25));
      C({ load: 0, duration: .02 }, t(.55));
      C({ hy: 140, duration: .25 }, t(.6));
      tl.to(`#masonry .wl${i + 1} > *`, { clipPath: SHOWN, duration: .8, stagger: .12, ease: 'steps(9)' }, t(.35));
    }
    tl.to('#windows .win', { clipPath: SHOWN, duration: .3, stagger: .08 }, 's4+=3.7');

    /* ===== Etapa 5: terminaciones y entrega ===== */
    tl.addLabel('s5', 's4+=4.6')
      .to('#render .rl3 .coat', { clipPath: SHOWN, duration: .6, stagger: .1, ease: 'none' }, 's5')
      .to('#render .rl2 .coat', { clipPath: SHOWN, duration: .6, stagger: .1, ease: 'none' }, 's5+=.4')
      .to('#render .rl1 .coat', { clipPath: SHOWN, duration: .6, stagger: .1, ease: 'none' }, 's5+=.8')
      .to('#render > rect', { opacity: 1, duration: .4 }, 's5+=.9')
      .to('#scaffold .sc3', { clipPath: FROM_TOP, duration: .3 }, 's5+=1.3')
      .to('#scaffold .sc2', { clipPath: FROM_TOP, duration: .3 }, 's5+=1.5')
      .to('#scaffold .sc1', { clipPath: FROM_TOP, duration: .3 }, 's5+=1.7')
      // se desarma la grúa
      .to(trolley, { opacity: 0, duration: .2 }, 's5+=1.4')
      .to('.crane-jib', { scaleX: 0, duration: .5 }, 's5+=1.5')
      .to('.crane-top', { opacity: 0, y: 30, duration: .4 }, 's5+=1.9')
      .to('.crane-mast', { clipPath: FROM_BOTTOM, duration: .8, ease: 'steps(12)' }, 's5+=2.1')
      .to('.crane-base', { opacity: 0, duration: .3 }, 's5+=2.8')
      .to('#crew .worker', { opacity: 0, duration: .3 }, 's5+=2.6')
      .to('#cartel .cartel-in', { clipPath: FROM_BOTTOM, duration: .5 }, 's5+=2.2')
      .to('#plan', { opacity: .18, duration: .8 }, 's5+=1.2')
      // cae la tarde
      .to('.hero__dusk', { opacity: 1, duration: 1.8, ease: 'none' }, 's5+=1.6')
      .to('.hero__clouds', { opacity: .25, duration: 1.8, ease: 'none' }, 's5+=1.6')
      .to('#far', { attr: { fill: '#2E405A' }, duration: 1.8, ease: 'none' }, 's5+=1.6')
      .to('#finish .sidewalk', { scaleX: 1, duration: .5 }, 's5+=2.6')
      .to('#finish .tree > g > *, #finish .shrubs ellipse', { scale: 1, duration: .6, stagger: .05, ease: 'back.out(1.6)' }, 's5+=2.8')
      .to('#render .sign', { opacity: 1, duration: .4 }, 's5+=2.9')
      .to('#finish .lamp', { opacity: 1, duration: .3 }, 's5+=3')
      .to('#finish .light', { opacity: .9, duration: .2, stagger: { each: .1, from: 'random' }, ease: 'steps(2)' }, 's5+=3.3')
      .to('#finish .door-glow, #finish .lamp-light', { opacity: 1, duration: .5 }, 's5+=3.8')
      .fromTo('#finish .person', { opacity: 0, x: 70 }, { opacity: 1, x: 0, duration: .8, stagger: .15, ease: 'power2.out' }, 's5+=3.8')
      .addLabel('end', 's5+=4.8');

    const total = tl.duration();
    const marks = [tl.labels.s2, tl.labels.s3, tl.labels.s4, tl.labels.s5].map((t) => t / total);
    const toStage = (p) => {
      if (p <= 0.002) return 0;
      let i = 1;
      for (let k = 1; k < marks.length; k++) if (p >= marks[k]) i = k + 1;
      return i;
    };

    if (M.reduced || M.staticHero) { tl.progress(1); setStage(4, 1); return tl; }

    gsap.matchMedia().add({ desktop: '(min-width: 961px)', mobile: '(max-width: 960px)' }, (ctx) => {
      ScrollTrigger.create({
        trigger: '.hero', pin: true, start: 'top top',
        end: ctx.conditions.desktop ? '+=520%' : '+=380%',
        scrub: 1, animation: tl,
        onUpdate: (self) => {
          setStage(toStage(self.progress), self.progress);
          const hint = q('.hero__hint'); if (hint) hint.classList.toggle('is-gone', self.progress > .01);
        },
        onLeave: () => setStage(4, 1)
      });
    });
    setStage(0, 0);
    return tl;
  };
})();
