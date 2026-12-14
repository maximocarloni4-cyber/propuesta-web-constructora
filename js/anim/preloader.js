/* Preloader: el logo se traza como un plano y la burbuja del nivel se centra a medida que carga. */
window.MATTFRA = window.MATTFRA || {};
window.MATTFRA.runPreloader = function () {
  const el = document.getElementById('preloader');
  const M = window.MATTFRA;
  if (!el) return Promise.resolve();
  if (!window.gsap || M.reduced) { el.remove(); return Promise.resolve(); }

  const path = el.querySelector('.pl-draw');
  const cota = el.querySelector('.pl-cota');
  const bubble = el.querySelector('.level__bubble');
  const pct = document.getElementById('plPct');
  const len = path.getTotalLength();
  const tube = el.querySelector('.level__tube');
  const center = (tube.clientWidth - bubble.offsetWidth) / 2 - 4;

  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  gsap.set(cota, { scaleX: 0, transformOrigin: 'left center' });

  const loaded = new Promise((res) => {
    if (document.readyState === 'complete') res();
    else window.addEventListener('load', res, { once: true });
    setTimeout(res, 3500); // no esperar de más si una imagen tarda
  });

  const state = { p: 0 };
  return new Promise((resolve) => {
    const tl = gsap.timeline();
    tl.to(path, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0)
      .to(cota, { scaleX: 1, duration: .8, ease: 'power2.out' }, .4)
      .from('.preloader__word', { letterSpacing: '0.8em', opacity: 0, duration: 1, ease: 'expo.out' }, .3)
      .to(state, {
        p: 82, duration: 1.3, ease: 'power1.inOut',
        onUpdate: () => {
          pct.textContent = Math.round(state.p);
          // la burbuja oscila y se va asentando en el centro
          const wobble = Math.sin(state.p / 6) * (1 - state.p / 100) * 30;
          gsap.set(bubble, { x: (state.p / 100) * center + wobble });
        }
      }, 0);

    tl.add(() => {
      tl.pause();
      loaded.then(() => {
        gsap.to(state, {
          p: 100, duration: .45, ease: 'power2.out',
          onUpdate: () => { pct.textContent = Math.round(state.p); gsap.set(bubble, { x: (state.p / 100) * center }); },
          onComplete: () => {
            const out = gsap.timeline({ onComplete: () => { el.remove(); } });
            out.to('.preloader__inner', { y: -40, opacity: 0, duration: .5, ease: 'power2.in' })
               .to('.preloader__shutter', { yPercent: -100, duration: .9, ease: 'expo.inOut' }, '-=.15')
               .add(resolve, '-=.55');
          }
        });
      });
    });
  });
};
