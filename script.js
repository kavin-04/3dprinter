/* =========================================================
   PRINTFORGE — cinematic scroll engine
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- LOADER ---------- */
  const loader = document.getElementById('loader');
  const loaderPct = document.getElementById('loaderPct');
  let pct = 0;
  const loadTimer = setInterval(() => {
    pct += Math.random() * 18 + 6;
    if (pct >= 100) {
      pct = 100;
      loaderPct.textContent = pct.toFixed(0);
      clearInterval(loadTimer);
      setTimeout(() => {
        loader.classList.add('is-done');
        document.body.style.overflow = '';
        revealHero();
      }, 260);
      return;
    }
    loaderPct.textContent = pct.toFixed(0);
  }, 140);
  document.body.style.overflow = 'hidden';
  setTimeout(() => { document.body.style.overflow = ''; }, 1600); // safety unlock

  function revealHero(){
    gsap.fromTo('.scroll-cue', {opacity:0, y:14}, {opacity:.85, y:0, duration:1, ease:'power2.out', delay:.2});
  }

  /* ---------- NAV SCROLL STATE ---------- */
  const nav = document.getElementById('nav');
  ScrollTrigger.create({
    start: 40,
    end: 99999,
    onUpdate: self => {
      nav.classList.toggle('is-scrolled', window.scrollY > 40);
    }
  });

  /* ---------- MOBILE NAV (simple toggle) ---------- */
  const burger = document.getElementById('navBurger');
  if (burger) {
    burger.addEventListener('click', () => {
      const links = document.querySelector('.nav-links');
      const open = links.style.display === 'flex';
      links.style.display = open ? 'none' : 'flex';
      links.style.cssText += open ? '' : `
        position:fixed; top:64px; left:0; right:0;
        flex-direction:column; align-items:flex-start;
        background:rgba(8,9,11,.97); padding:24px clamp(24px,5vw,64px);
        gap:20px; backdrop-filter:blur(14px);
        border-bottom:1px solid rgba(244,239,228,.09);
      `;
    });
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- CINEMATIC IMAGE SEQUENCE ---------- */
  const frames = gsap.utils.toArray('.seq-frame');
  const total = frames.length; // 8
  const segments = total - 1;  // 7 transitions

  const hud = document.getElementById('hud');
  const hudFill = document.getElementById('hudFill');
  const hudValue = document.getElementById('hudValue');
  const hudFrame = document.getElementById('hudFrame');

  // Text keyframes: element + 0-indexed target frame
  const textMap = [
    { el: document.querySelector('.seq-text--1'), target: 0 },
    { el: document.querySelector('.seq-text--3'), target: 2 },
    { el: document.querySelector('.seq-text--5'), target: 4 },
    { el: document.querySelector('.seq-text--8'), target: 7 },
  ];

  const scrollCue = document.getElementById('scrollCue');

  ScrollTrigger.create({
    trigger: '.sequence',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.6,
    onUpdate: self => {
      const progress = self.progress;           // 0 → 1 across whole pin
      const pos = progress * segments;           // 0 → 7 (frame-space position)

      hud.classList.toggle('is-visible', progress > 0.01 && progress < 0.995);
      scrollCue.style.opacity = progress < 0.02 ? 0.85 : 0;

      // Frame crossfade / scale / blur
      frames.forEach((frame, i) => {
        const dist = Math.abs(pos - i);
        const opacity = Math.max(0, 1 - dist);          // overlapping crossfade
        const scale = 1.08 - 0.08 * opacity;             // settles as it becomes visible
        const blur = (1 - opacity) * 5;
        frame.style.opacity = opacity;
        frame.style.transform = `scale(${scale})`;
        frame.style.filter = `blur(${blur}px)`;
      });

      // Text reveal near its target frame
      textMap.forEach(({ el, target }) => {
        if (!el) return;
        const dist = Math.abs(pos - target);
        const opacity = gsap.utils.clamp(0, 1, 1 - dist / 0.55);
        el.style.opacity = opacity;
        el.style.transform = `translateY(${(1 - opacity) * 18}px) translateY(-50%)`;
      });

      // HUD readout
      const currentFrame = Math.min(total, Math.round(pos) + 1);
      hudFill.style.height = `${progress * 100}%`;
      hudValue.textContent = (progress * 42.6).toFixed(3);
      hudFrame.textContent = `FRAME 0${currentFrame} / 0${total}`;
    }
  });

  /* ---------- GENERIC SCROLL REVEALS ---------- */
  const revealTargets = gsap.utils.toArray(
    '.about-copy p, .about-stats .stat, .service-row, .material-card, .gallery-item, .cta-h, .cta-copy, .cta-btn'
  );
  revealTargets.forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 28 },
      {
        opacity: 1, y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Section eyebrows + headlines: simple fade/slide
  gsap.utils.toArray('.section-h, .eyebrow').forEach(el => {
    if (el.closest('.sequence')) return; // skip hero texts (handled by scrub)
    gsap.fromTo(el,
      { opacity: 0, y: 20 },
      {
        opacity: 1, y: 0, duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' }
      }
    );
  });

});
