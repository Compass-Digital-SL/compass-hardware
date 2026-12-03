/* KERF — interactions v2. GSAP + ScrollTrigger + Lenis, with full fallbacks. */
(() => {
  const d = document, root = d.documentElement, body = d.body;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasG = !!(window.gsap && window.ScrollTrigger);
  const motion = hasG && !reduce;
  if (!hasG) root.classList.add('no-gsap');
  if (hasG) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = target => {
    if (lenis) { lenis.scrollTo(target, { offset: 0, duration: 1.4 }); return; }
    const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY;
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------------- menu ---------------- */
  const menu = $('#menu'), menuBtn = $('.menu-btn'), nav = $('[data-nav]');
  let menuOpen = false;
  const focusables = () => [menuBtn, ...$$('a, button', menu)];
  function setMenu(open, returnFocus = true) {
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      menu.hidden = false; body.style.overflow = 'hidden'; lenis && lenis.stop();
      nav.classList.toggle('is-hidden', false);
      if (motion) gsap.fromTo($$('.menu__list li, .menu__cta, .menu__note', menu), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power3.out', stagger: .05 });
      requestAnimationFrame(() => { const a = $('a', menu); a && a.focus(); });
    } else {
      menu.hidden = true; body.style.overflow = ''; lenis && lenis.start();
      if (returnFocus) menuBtn.focus();
    }
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  d.addEventListener('keydown', e => {
    if (!menuOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); setMenu(false); return; }
    if (e.key === 'Tab') {
      const f = focusables(), i = f.indexOf(d.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  addEventListener('resize', () => { if (menuOpen && innerWidth > 1100) setMenu(false, false); });

  /* ---------------- in-page links ---------------- */
  const topic = $('#f-topic');
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = id === '#top' ? 0 : $(id); if (t === null) return;
    e.preventDefault();
    if (a.dataset.topic && topic) topic.value = a.dataset.topic;
    if (menuOpen) setMenu(false, false);
    goTo(t);
    if (t !== 0 && id !== '#main') { t.setAttribute('tabindex', '-1'); setTimeout(() => t.focus({ preventScroll: true }), lenis ? 1400 : 400); }
    else if (id === '#main') { $('#main').setAttribute('tabindex', '-1'); $('#main').focus({ preventScroll: true }); }
  });

  /* ---------------- nav state + progress ---------------- */
  const bar = $('.progress i');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY, max = d.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('is-scrolled', y > 40);
    if (!menuOpen && !nav.contains(d.activeElement)) {
      if (y > lastY + 4 && y > innerHeight * .7) nav.classList.add('is-hidden');
      else if (y < lastY - 4) nav.classList.toggle('is-hidden', false);
    }
    lastY = y;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  nav.addEventListener('focusin', () => nav.classList.toggle('is-hidden', false));

  const navLinks = $$('.nav__primary a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['range', 'studies', 'inside', 'materials', 'performance', 'setup', 'principles', 'enquire'].forEach(id => { const s = $('#' + id); s && io.observe(s); });
  // materials has no nav link; clear highlight there and in the hero
  const clearIO = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) navLinks.forEach(a => a.setAttribute('aria-current', 'false')); }), { rootMargin: '-45% 0px -50% 0px' });
  [$('.hero'), $('.manifesto'), $('#materials'), $('#enquire')].forEach(s => s && clearIO.observe(s));

  /* ---------------- studies (works without GSAP) ---------------- */
  const sImgs = $$('.studies__imgs img'), sNum = $('[data-study-num]'), sCode = $('[data-study-code]');
  let sCur = 0;
  const setStudy = i => {
    if (i === sCur) return;
    sImgs.forEach((im, k) => { im.classList.toggle('was-on', k === sCur); im.classList.toggle('is-on', k === i); });
    sCur = i;
    if (sNum) sNum.textContent = String(i + 1).padStart(2, '0');
    if (sCode) sCode.textContent = $$('.study')[i].dataset.code;
  };
  const sIO = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) setStudy(+en.target.dataset.i); }), { rootMargin: '-48% 0px -48% 0px' });
  $$('.study').forEach(s => sIO.observe(s));

  /* ---------------- exploded view ---------------- */
  const STEPS = ['Assembled', '01 Glass side panel', '02 Air cooler', '03 Graphics card', '04 Board & memory', '05 Power supply', '06 Chassis'];
  const ORDER = [null, 'glass', 'cooler', 'gpu', 'board', 'psu', 'chassis'];
  const OFF = { glass: [-27, 9], cooler: [-17, -15], gpu: [-21, 5], board: [-8, -7], psu: [-12, 17], chassis: [7, 2] };
  const layers = Object.fromEntries($$('.explode .layer').map(l => [l.dataset.layer, l]));
  const partBtns = $$('.parts button'), partLabel = $('[data-part-label]');
  const N = 6;
  let lastStep = -1;
  function paint(p) {
    Object.entries(OFF).forEach(([k, o]) => {
      const i = ORDER.indexOf(k);
      const local = k === 'chassis' ? p : Math.min(1, Math.max(0, p * N - (i - 1)));
      const e = 1 - Math.pow(1 - local, 3);
      layers[k].style.transform = `translate(${(o[0] * e).toFixed(2)}%, ${(o[1] * e).toFixed(2)}%)`;
    });
    const step = Math.min(N, Math.floor(p * N + 0.12));
    if (step !== lastStep) {
      lastStep = step;
      partBtns.forEach((b, k) => { b.classList.toggle('is-active', k + 1 === step); b.classList.toggle('is-done', k + 1 < step); b.setAttribute('aria-pressed', String(k + 1 === step)); });
      if (partLabel) partLabel.textContent = STEPS[step];
    }
  }
  paint(0);
  let insideST = null;
  $$('[data-part]').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.part;
    if (insideST) goTo(insideST.start + (insideST.end - insideST.start) * (i / N) + 2);
    else paint(i / N);
  }));

  /* ---------------- setup scene ---------------- */
  const scene = $('.scene'), toggles = $$('.toggle__btn');
  let setupST = null;
  const pressScene = name => toggles.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scene === name)));
  toggles.forEach(btn => btn.addEventListener('click', () => {
    if (setupST) { goTo(btn.dataset.scene === 'night' ? setupST.end - 2 : setupST.start + 2); return; }
    scene.dataset.active = btn.dataset.scene; pressScene(btn.dataset.scene);
  }));
  const HS = [
    ['01 — KRF-01 Tower', 'The milled aluminium tower, here at a third of its studio size so the desk stays clear.'],
    ['02 — KRF-D27 Display', 'A 27-inch class concept display on a height-adjustable stand.'],
    ['03 — Desk lamp', 'Styling prop. Its yellow shade carries the cut line onto the desk.'],
    ['04 — KRF-K1 Keyboard', 'Compact 75% layout in bone and graphite, with the yellow escape key.'],
    ['05 — Mouse concept', 'A low, symmetrical shape with a yellow scroll wheel.'],
    ['06 — Speaker concept', 'Fabric-wrapped, with an aluminium top and a yellow status ring.'],
    ['07 — Hub concept', 'A low aluminium puck that keeps connected devices in one place.'],
  ];
  const hsBtns = $$('.hotspots button'), hsK = $('[data-hs-k]'), hsT = $('[data-hs-t]');
  const hsDefault = [hsK.textContent, hsT.textContent];
  const setHS = i => {
    hsBtns.forEach((b, k) => b.setAttribute('aria-expanded', String(k === i)));
    [hsK.textContent, hsT.textContent] = i < 0 ? hsDefault : HS[i];
  };
  hsBtns.forEach((b, k) => b.addEventListener('click', () => setHS(b.getAttribute('aria-expanded') === 'true' ? -1 : k)));
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && hsBtns.some(b => b.getAttribute('aria-expanded') === 'true')) setHS(-1); });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) hsBtns.forEach((b, k) => b.addEventListener('mouseenter', () => setHS(k)));

  /* ---------------- demo form ---------------- */
  const form = $('.form'), status = $('.form__status', form);
  const MSG = { 'f-name': 'Please add your name.', 'f-email': 'Please add an email address like name@example.com.' };
  const check = f => {
    const ok = f.value.trim() !== '' && f.checkValidity();
    f.setAttribute('aria-invalid', String(!ok));
    $('#e-' + f.id.slice(2)).textContent = ok ? '' : MSG[f.id];
    return ok;
  };
  ['#f-name', '#f-email'].forEach(s => $(s).addEventListener('blur', e => { if (e.target.value) check(e.target); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = ['#f-name', '#f-email'].map(s => $(s)).filter(f => !check(f));
    status.classList.toggle('is-ok', false);
    if (bad.length) { status.textContent = ''; bad[0].focus(); return; }
    const name = $('#f-name').value.trim().split(' ')[0];
    status.textContent = `Thanks, ${name}. This is a concept site, so nothing was sent — but this is where your ${$('#f-topic').value.toLowerCase()} enquiry would go.`;
    status.classList.add('is-ok'); form.reset(); status.focus();
  });

  /* ---------------- manifesto words ---------------- */
  $$('[data-words]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = '<span class="visually-hidden">' + el.textContent.trim() + '</span>' + words.map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  });

  if (!motion) { // static, fully usable page
    const pre = $('.pre'); if (pre) pre.hidden = true;
    return;
  }

  /* =============== MOTION ONLY BELOW =============== */
  const mm = gsap.matchMedia();
  const DESK = '(min-width: 1024px)', MOB = '(max-width: 1023px)';

  /* -------- preloader → hero intro -------- */
  const pre = $('.pre'), count = $('.pre__count'), pline = $('.pre__line i');
  const heroImg = $('.hero__media img');
  let loaded = false, loadedAt = 0, started = false, v = 0;
  const t0 = performance.now();
  const markLoaded = () => { if (!loaded) { loaded = true; loadedAt = performance.now(); } };
  if (heroImg.complete && heroImg.naturalWidth) markLoaded(); else { heroImg.addEventListener('load', markLoaded); heroImg.addEventListener('error', markLoaded); }
  setTimeout(markLoaded, 2500);
  // Time-based, so a throttled frame rate can never stretch the preloader.
  const tick = () => {
    const now = performance.now();
    const base = Math.min(86, (now - t0) / 900 * 86);
    v = loaded ? Math.max(v, base + (100 - base) * Math.min(1, (now - Math.max(loadedAt, t0 + 700)) / 380)) : base;
    if (loaded && now - t0 > 700 && v >= 99.5) v = 100;
    count.textContent = String(Math.round(Math.max(0, v))).padStart(3, '0');
    pline.style.transform = `scaleX(${(Math.max(0, v) / 100).toFixed(3)})`;
    if (v === 100 && !started) { started = true; gsap.ticker.remove(tick); finishPre(); }
  };
  lenis && lenis.stop();
  gsap.ticker.add(tick);

  function finishPre() {
    const tl = gsap.timeline({ onComplete: () => ScrollTrigger.refresh() });
    tl.to('.pre__inner', { opacity: 0, y: -10, duration: .4, ease: 'power2.in' })
      .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=.05')
      .add(() => { pre.hidden = true; lenis && lenis.start(); })
      .add(intro(), '-=.75');
  }
  function intro() {
    const tl = gsap.timeline();
    tl.fromTo('.hero__media, .hero__callouts', { scale: 1.22 }, { scale: 1.04, duration: 2.4, ease: 'expo.out', transformOrigin: '60% 45%' }, 0)
      .fromTo('.hero__title .ln > span', { y: 0, yPercent: 105 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: .11 }, .15)
      .fromTo('.hero .eyebrow, .hero__foot > *, .hero__tag', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .08 }, .6)
      .fromTo('.nav', { yPercent: -100 }, { yPercent: 0, duration: 1, ease: 'power3.out', clearProps: 'transform' }, .4);
    return tl;
  }

  /* -------- hero scroll -------- */
  mm.add({ desk: '(min-width: 761px)', mob: '(max-width: 760px)' }, ctx => {
    const { desk } = ctx.conditions;
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: desk ? '+=140%' : '+=80%', pin: true, scrub: .8, anticipatePin: 1 } });
    tl.to('.hero__content', { y: () => -innerHeight * .1, opacity: 0, duration: .3 }, 0)
      .to('.hero__cue, .hero__tag', { opacity: 0, duration: .15 }, 0)
      .fromTo('.hero__media, .hero__callouts', { scale: 1.04 }, { scale: desk ? 1.24 : 1.14, transformOrigin: desk ? '60% 42%' : '50% 60%', duration: 1, immediateRender: false }, 0);
    if (desk) {
      $$('.co').forEach((c, i) => {
        tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: .08 }, .22 + i * .1)
          .fromTo($('i', c), { scaleX: 0 }, { scaleX: 1, duration: .1 }, .22 + i * .1)
          .fromTo($('span', c), { opacity: 0, x: c.classList.contains('co--l') ? 12 : -12 }, { opacity: 1, x: 0, duration: .1 }, .27 + i * .1);
      });
      tl.to('.co', { opacity: 0, duration: .08 }, .76);
    }
    tl.fromTo('.hero__cut', { scaleX: 0 }, { scaleX: 1, duration: .14 }, .74)
      .fromTo('.hero__stage', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(49.6% 0% 49.6% 0%)', duration: .16, ease: 'power2.in' }, .86);
  });

  /* -------- manifesto -------- */
  gsap.fromTo('.manifesto__text .w', { opacity: .14 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: true } });
  gsap.fromTo('.manifesto__rule i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.manifesto__rule', start: 'top 95%', end: 'top 65%', scrub: true } });

  /* -------- generic reveals -------- */
  const RV = '.studies__head > *, .study > :not(.study__inline):not(.specs), .specs > div, .chapter--intro > *, .inside__copy > *, .perf__lede, .perf__copy .index, .perf__points li, .airflow, .setup__head > *, .scene__info, .principles__head > *, .principle-list li, .final__copy > .index, .final__lede, .form, .manifesto > .index, .footer > *';
  $$(RV).forEach(el => el.classList.add('rv'));
  ScrollTrigger.batch('.rv', { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .07, overwrite: true }) });
  $$('.study__inline').forEach(img => gsap.fromTo(img, { clipPath: 'inset(12% 8% 12% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: img, start: 'top 95%', end: 'top 45%', scrub: true } }));

  /* -------- chapters -------- */
  const chapters = $('.chapters'), track = $('.chapters__track');
  mm.add(DESK, () => {
    chapters.classList.add('is-h');
    const panels = $$('.chapter:not(.chapter--intro)'), num = $('[data-ch-num]'), name = $('[data-ch-name]'), cbar = $('.chapters__bar i');
    const dist = () => track.scrollWidth - innerWidth;
    const tw = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: chapters, start: 'top top', end: () => '+=' + dist() * 1.1, pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: self => {
          cbar.style.transform = `scaleX(${self.progress.toFixed(3)})`;
          const x = gsap.getProperty(track, 'x');
          let idx = 0; panels.forEach((p, i) => { if (p.offsetLeft + x < innerWidth * .55) idx = i; });
          num.textContent = String(idx + 1).padStart(2, '0'); name.textContent = panels[idx].dataset.name;
        },
      },
    });
    panels.forEach(p => {
      gsap.fromTo($('.chapter__media img', p), { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      gsap.fromTo($('.chapter__media', p), { clipPath: 'inset(0% 0% 0% 18%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left right', end: 'left 35%', scrub: true } });
      gsap.to($$('.chapter__copy > *', p), { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 55%', toggleActions: 'play none none reverse' } });
    });
    return () => { chapters.classList.toggle('is-h', false); gsap.set(track, { clearProps: 'transform' }); };
  });
  mm.add(MOB, () => {
    $$('.chapter:not(.chapter--intro)').forEach(p => {
      const m = $('.chapter__media', p);
      gsap.fromTo(m, { clipPath: 'inset(10% 7% 10% 7%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: m, start: 'top 92%', end: 'top 35%', scrub: true } });
      gsap.fromTo($('img', m), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo($$('.chapter__copy > *', p), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: $('.chapter__copy', p), start: 'top 88%', once: true } });
    });
  });

  /* -------- inside -------- */
  mm.add(DESK, () => {
    const sec = $('.inside'); sec.classList.add('is-pinned');
    const o = { p: 0 };
    const tw = gsap.to(o, { p: 1, ease: 'none', onUpdate: () => paint(o.p), scrollTrigger: { trigger: sec, start: 'top top', end: '+=220%', pin: true, scrub: .7, anticipatePin: 1 } });
    insideST = tw.scrollTrigger;
    return () => { insideST = null; sec.classList.toggle('is-pinned', false); paint(0); };
  });

  /* -------- materials -------- */
  mm.add(DESK, () => {
    const sec = $('.materials'); sec.classList.add('is-stack');
    const mats = $$('.mat');
    gsap.set(mats.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set($$('figcaption', sec).slice(1), { opacity: 0, y: 30 });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: '+=300%', pin: true, scrub: .8, anticipatePin: 1 } });
    tl.fromTo($('img', mats[0]), { scale: 1.12 }, { scale: 1, duration: 1 }, 0);
    mats.slice(1).forEach((m, k) => {
      const t = k + .15;
      tl.to(mats[k].querySelector('figcaption'), { opacity: 0, y: -30, duration: .25 }, t)
        .to(m, { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'power2.inOut' }, t)
        .fromTo($('img', m), { scale: 1.2 }, { scale: 1, duration: 1 }, t)
        .to(m.querySelector('figcaption'), { opacity: 1, y: 0, duration: .3 }, t + .5);
    });
    return () => { sec.classList.toggle('is-stack', false); gsap.set(mats.concat($$('figcaption', sec)), { clearProps: 'all' }); };
  });
  mm.add(MOB, () => {
    $$('.mat').forEach(m => {
      gsap.fromTo(m, { clipPath: 'inset(8% 6% 8% 6%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: m, start: 'top 95%', end: 'top 40%', scrub: true } });
      gsap.fromTo($('img', m), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* -------- performance -------- */
  gsap.fromTo('.perf__img', { yPercent: -5, scale: 1.05 }, { yPercent: 5, scale: 1, ease: 'none', scrollTrigger: { trigger: '.perf__hero', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.h1').forEach(h => gsap.fromTo($$('.ln > span', h), { y: 0, yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: h, start: 'top 85%', once: true } }));
  const af = gsap.timeline({ scrollTrigger: { trigger: '.airflow', start: 'top 80%', end: 'bottom 60%', scrub: true } });
  af.to('.af-lines path', { strokeDashoffset: 0, ease: 'none', stagger: .12, duration: 1 }).to('.af-heads path', { opacity: 1, stagger: .05, duration: .2 }, '-=.3');

  /* -------- setup -------- */
  mm.add(DESK, () => {
    const night = $('.scene__img--night');
    const tw = gsap.fromTo(night, { opacity: 0 }, {
      opacity: 1, ease: 'none',
      scrollTrigger: { trigger: '.setup', start: 'top top', end: '+=100%', pin: true, scrub: .6, anticipatePin: 1, onUpdate: s => pressScene(s.progress > .5 ? 'night' : 'studio') },
    });
    setupST = tw.scrollTrigger;
    return () => { setupST = null; gsap.set(night, { clearProps: 'opacity' }); pressScene(scene.dataset.active); };
  });

  /* -------- principles + final -------- */
  $$('.principle-list li').forEach(li => {
    gsap.fromTo(li, { '--line': 0 }, { '--line': 1, scrollTrigger: { trigger: li, start: 'top 90%', once: true } });
    ScrollTrigger.create({ trigger: li, start: 'top 60%', end: 'bottom 40%', toggleClass: 'is-lit' });
  });
  gsap.fromTo('.final', { '--cutx': 0 }, { '--cutx': 1, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: '.final', start: 'top 75%', once: true } });
  gsap.fromTo('.final__word', { xPercent: 0 }, { xPercent: -22, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.final__bg', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
  if (d.fonts) d.fonts.ready.then(() => ScrollTrigger.refresh());
})();
