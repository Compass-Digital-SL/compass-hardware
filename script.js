/* KERF — interactions. GSAP + ScrollTrigger + Lenis (desktop). */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // hide the CSS intro once it has played so it never blocks anything
  if (root.classList.contains('intro')) setTimeout(() => root.classList.toggle('intro', false), 2600);

  /* ---------- setup scene toggle ---------- */
  const scene = $('.scene');
  $$('.toggle__btn').forEach(btn => btn.addEventListener('click', () => {
    $$('.toggle__btn').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    scene.dataset.active = btn.dataset.scene;
  }));

  /* ---------- demo form ---------- */
  const form = $('.form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const status = $('.form__status', form);
    let ok = true;
    ['#f-name', '#f-email'].forEach(sel => {
      const f = $(sel, form);
      const valid = f.value.trim() && f.checkValidity();
      f.setAttribute('aria-invalid', valid ? 'false' : 'true');
      if (!valid) ok = false;
    });
    if (!ok) { status.textContent = 'Please add your name and a valid email address.'; return; }
    status.textContent = 'Thanks. This is a concept site, so nothing was sent — but this is where your enquiry would go.';
    form.reset();
  });

  /* ---------- nav hide on scroll ---------- */
  const nav = $('.nav'); let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('is-hidden', y > lastY && y > 300);
    lastY = y;
  }, { passive: true });

  /* ---------- exploded view (works with or without GSAP) ---------- */
  const STEPS = [
    { key: null, label: 'Assembled' },
    { key: 'glass', label: '01 Glass side panel' },
    { key: 'cooler', label: '02 Air cooler' },
    { key: 'gpu', label: '03 Graphics card' },
    { key: 'board', label: '04 Board & memory' },
    { key: 'psu', label: '05 Power supply' },
    { key: 'chassis', label: '06 Chassis' },
  ];
  // final offsets in % of the layer box (screen space, roughly along the open side)
  const OFF = {
    glass: { x: -28, y: 10 }, cooler: { x: -20, y: -16 }, gpu: { x: -24, y: 6 },
    board: { x: -9, y: -9 }, psu: { x: -16, y: 24 }, chassis: { x: 9, y: 2 },
  };
  const layers = Object.fromEntries($$('.explode .layer').map(l => [l.dataset.layer, l]));
  const callouts = $$('.callouts li');
  const stepLabel = $('[data-step-label]');
  const N = STEPS.length - 1;
  function paint(p) { // p: 0..1
    Object.entries(OFF).forEach(([k, o]) => {
      const i = STEPS.findIndex(s => s.key === k);
      const local = k === 'chassis' ? p : Math.min(1, Math.max(0, p * N - (i - 1)));
      const e = 1 - Math.pow(1 - local, 3);
      layers[k].style.transform = `translate(${(o.x * e).toFixed(2)}%, ${(o.y * e).toFixed(2)}%)`;
    });
    const step = Math.min(N, Math.floor(p * N + 0.15));
    callouts.forEach(li => li.classList.toggle('is-active', STEPS.slice(1, step + 1).some(s => s.key === li.dataset.callout)));
    if (stepLabel) stepLabel.textContent = STEPS[step].label;
  }
  let manual = 0;
  const animateTo = target => {
    if (reduce || !window.gsap) { manual = target; paint(target); return; }
    const o = { p: manual }; manual = target;
    gsap.to(o, { p: target, duration: .8, ease: 'power3.out', onUpdate: () => paint(o.p) });
  };
  $$('[data-step]').forEach(b => b.addEventListener('click', () => {
    const s = Math.max(0, Math.min(N, Math.round(manual * N) + Number(b.dataset.step)));
    animateTo(s / N);
  }));
  if (reduce) manual = 1;
  paint(manual);

  /* ---------- GSAP-driven motion ---------- */
  const fallback = () => {
    $$('.reveal').forEach(el => el.classList.toggle('reveal', false));
    $$('.af-lines path').forEach(p => (p.style.strokeDashoffset = 0));
    const fc = $('.final__cut'); if (fc) fc.style.transform = 'none';
  };
  if (!window.gsap || !window.ScrollTrigger) { fallback(); return; }
  gsap.registerPlugin(ScrollTrigger);

  const revealSel = '.section-head > *, .panel__body, .specs > div, .feature__specs > .index, .feature__specs > h3, .macro__item figcaption, .perf__points li, .principle-list li, .final__inner > div > *, .form';
  if (reduce) { fallback(); return; }
  $$(revealSel).forEach(el => el.classList.add('reveal'));
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08, overwrite: true }),
  });

  const mm = gsap.matchMedia();

  // Lenis smooth scroll, desktop pointer only
  mm.add('(min-width: 1024px) and (pointer: fine)', () => {
    if (!window.Lenis) return;
    const lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = t => lenis.raf(t * 1000);
    gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
    const onClick = e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href'); const t = id.length > 1 && $(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t);
    };
    document.addEventListener('click', onClick);
    return () => { gsap.ticker.remove(raf); lenis.destroy(); document.removeEventListener('click', onClick); };
  });

  // Desktop: horizontal product universe, pinned exploded view, parallax
  mm.add('(min-width: 1024px)', () => {
    const uni = $('.universe'); const track = $('.universe__track');
    uni.classList.add('is-horizontal');
    const dist = () => track.scrollWidth - innerWidth;
    const h = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: track, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    $$('.panel img', track).forEach(img => {
      gsap.fromTo(img, { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: img.closest('.panel'), containerAnimation: h, start: 'left right', end: 'right left', scrub: true } });
    });

    const steps = $('.inside__steps'); steps.hidden = true;
    const prog = { p: 0 };
    gsap.to(prog, {
      p: 1, ease: 'none', onUpdate: () => paint(prog.p),
      scrollTrigger: { trigger: '.inside__pin', start: 'top top', end: '+=220%', pin: true, scrub: .8 },
    });

    $$('.macro__item').forEach((el, i) => gsap.fromTo(el, { y: 40 + i * 16 }, { y: -40 - i * 10, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }));

    return () => { uni.classList.toggle('is-horizontal', false); steps.hidden = false; manual = 0; paint(0); };
  });

  // all sizes
  gsap.to('.hero__product', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__copy', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.perf__title', { fontStretch: '70%' }, { fontStretch: '125%', ease: 'none', scrollTrigger: { trigger: '.perf', start: 'top 85%', end: 'top 10%', scrub: true } });
  gsap.fromTo('.af-lines path', { opacity: 0 }, { strokeDashoffset: 0, opacity: 1, ease: 'none', stagger: .15, scrollTrigger: { trigger: '.airflow', start: 'top 80%', end: 'bottom 55%', scrub: true } });
  gsap.to('.final__cut', { scaleX: 1, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: '.final', start: 'top 75%', once: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
