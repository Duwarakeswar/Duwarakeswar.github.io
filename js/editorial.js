/**
 * Shared Tactile Interactions for Editorial Designer Portfolio Variations
 * - Scroll-driven + drag-scrubbable 36-frame Smart Cooker Exploded View
 * - Interactive CMF colourway strip (where present)
 * - 3D Product Films hover-to-preview + fullscreen cinema lightbox
 * - Editorial Slide-Over Visual Story Drawers
 * - One-Click Copy Email + Smooth Scroll
 */
(function () {
  'use strict';

  // 1. Optional subtle acoustic guitar toggle
  const engine = window.GuitarEngine;
  const soundBtn = document.getElementById('sound-toggle');
  const soundLabel = document.getElementById('sound-label');
  if (soundBtn && engine && !soundBtn.dataset.bound) {
    soundBtn.dataset.bound = '1';
    soundBtn.addEventListener('click', () => engine.toggle());
    engine.onChange(({ enabled }) => {
      soundBtn.classList.toggle('on', enabled);
      soundBtn.setAttribute('aria-pressed', String(enabled));
      if (soundLabel) soundLabel.textContent = enabled ? 'Sound: On' : 'Sound: Off';
    });
  }

  // 2. Scroll-Driven + Drag-Scrubbable Smart Cooker 36-Frame Exploded View
  const scCard = document.getElementById('sc-flagship');
  const expStage = document.getElementById('explode-stage');
  const expImg = document.getElementById('explode-img');
  const expRange = document.getElementById('explode-range');
  const expPct = document.getElementById('explode-pct');
  const expPlay = document.getElementById('explode-play');
  const TOTAL_FRAMES = 36;

  if (expImg && expRange) {
    let preloaded = false;
    let curF = 1, targetF = 1, lastRendered = 1, autoDir = 0;
    let manualOverride = false, manualTimer = null;
    const frameSrc = (n) => `assets/interactive/explode/f_${String(n).padStart(2, '0')}.webp`;

    function preloadFrames() {
      if (preloaded) return;
      preloaded = true;
      for (let k = 1; k <= TOTAL_FRAMES; k++) { const im = new Image(); im.src = frameSrc(k); }
    }
    function takeManual() {
      manualOverride = true;
      clearTimeout(manualTimer);
      manualTimer = setTimeout(() => { manualOverride = false; }, 4500);
    }

    if (scCard) {
      window.addEventListener('scroll', () => {
        const rect = scCard.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        if (rect.top < vh * 1.2 && rect.bottom > -200) preloadFrames();
        if (manualOverride || autoDir !== 0) return;
        const progress = (vh * 0.72 - rect.top) / (vh * 0.72);
        targetF = 1 + Math.max(0, Math.min(1, progress)) * (TOTAL_FRAMES - 1);
      }, { passive: true });
    }

    expRange.addEventListener('pointerdown', () => { preloadFrames(); takeManual(); });
    expRange.addEventListener('input', (e) => { autoDir = 0; takeManual(); targetF = Number(e.target.value); });

    if (expStage) {
      let dragging = false;
      const scrubX = (clientX) => {
        const r = expStage.getBoundingClientRect();
        targetF = 1 + Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * (TOTAL_FRAMES - 1);
      };
      expStage.addEventListener('pointerenter', preloadFrames);
      expStage.addEventListener('pointerdown', (e) => { dragging = true; autoDir = 0; preloadFrames(); takeManual(); scrubX(e.clientX); });
      window.addEventListener('pointerup', () => { dragging = false; });
      expStage.addEventListener('pointermove', (e) => { if (dragging) { takeManual(); scrubX(e.clientX); } });
    }

    if (expPlay) {
      expPlay.addEventListener('click', () => {
        preloadFrames();
        takeManual();
        autoDir = targetF > TOTAL_FRAMES * 0.6 ? -1 : 1;
      });
    }

    function tick() {
      if (autoDir !== 0) {
        targetF = Math.max(1, Math.min(TOTAL_FRAMES, targetF + autoDir * 0.42));
        if (targetF <= 1 || targetF >= TOTAL_FRAMES) autoDir = 0;
      }
      curF += (targetF - curF) * 0.14;
      const idx = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(curF)));
      if (idx !== lastRendered) {
        lastRendered = idx;
        expImg.src = frameSrc(idx);
      }
      expRange.value = String(idx);
      const pct = Math.round(((curF - 1) / (TOTAL_FRAMES - 1)) * 100);
      if (expPct) expPct.textContent = `${pct}%`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // 3. Optional Tactile CMF Swatch Preview (for Variation A & C)
  const cmfImg = document.getElementById('cmf-img');
  const cmfName = document.getElementById('cmf-name');
  document.querySelectorAll('[data-cmf-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cmf-src]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (cmfImg) cmfImg.src = btn.dataset.cmfSrc;
      if (cmfName) cmfName.textContent = btn.dataset.cmfName;
    });
  });

  // 4. 3D Product Films Hover Preview & Lightbox
  const lightbox = document.getElementById('film-lightbox');
  const lbVideo = document.getElementById('lightbox-video');
  const lbTitle = document.getElementById('lightbox-title');
  const lbClose = document.getElementById('lightbox-close');

  document.querySelectorAll('.film-card[data-film-src]').forEach((card) => {
    const vid = card.querySelector('video');
    card.addEventListener('pointerenter', () => { if (vid) vid.play().catch(() => {}); });
    card.addEventListener('pointerleave', () => { if (vid) { vid.pause(); vid.currentTime = 0; } });
    card.addEventListener('click', () => {
      if (!lightbox || !lbVideo) return;
      lbTitle.textContent = card.dataset.filmTitle || '3D Product Film';
      lbVideo.src = card.dataset.filmSrc;
      lightbox.classList.add('open');
      if (engine) engine.duck(true);
      lbVideo.play().catch(() => {});
    });
  });

  function closeLightbox() {
    if (!lightbox || !lbVideo) return;
    lightbox.classList.remove('open');
    lbVideo.pause();
    lbVideo.removeAttribute('src');
    lbVideo.load();
    if (engine) engine.duck(false);
  }
  lbClose && lbClose.addEventListener('click', closeLightbox);
  lightbox && lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  // 5. Visual Story Drawers
  const CASE_DATA = {
    'smart-cooker': {
      kicker: 'Product Design Studio · IIT Kanpur',
      title: 'Smart Cooker',
      lead: 'A 6 L electric pressure cooker that trades 26 cryptic membrane buttons for a single tactile rotary dial, a 33.5° anti-glare display angled to standing eye-height, a PTFE-free ceramic inner pot, and five active sensors.',
      pdf: 'files/Smart-Cooker-Portfolio.pdf',
      cta: 'View Full Case Study PDF ↗',
      gallery: [
        { src: 'assets/editorial/sc_lifestyle.webp', cap: 'Countertop presence — ceramic cream matte finish designed to sit beside stoneware.' },
        { src: 'assets/editorial/sc_macro_knob.webp', cap: 'Single tactile rotary dial paired with a 33.5° inclined anti-glare OLED.' },
        { src: 'assets/work/sc-3.jpg', cap: 'Eight serviceable sub-assemblies with a PTFE-free ceramic inner pot.' },
        { src: 'assets/work/sc-4.jpg', cap: 'Eight studio-calibrated CMF colourways across mineral and earthy palettes.' },
      ],
    },
    'rugged': {
      kicker: 'Industrial Design · Form & CMF',
      title: 'RUGGED Vaporizer',
      lead: 'Reframed from fragile bedroom plastic into outdoor utility gear for verandas, farms, and camps — combining in-mould hammertone surface texture with stepped geological strata.',
      pdf: 'files/RUGGED-Portfolio.pdf',
      cta: 'View Full Case Study PDF ↗',
      gallery: [
        { src: 'assets/work/rg-1.jpg', cap: 'Final sculptural form — faceted hammertone top shell and warm earth strata.' },
        { src: 'assets/work/rg-inspiration.jpg', cap: 'Form inspiration board — armour plates, pinecones, pangolin scales, and desert rock.' },
        { src: 'assets/work/rg-5.jpg', cap: '21 hand ideation sketches exploring layered protective geometry.' },
        { src: 'assets/work/rg-4.jpg', cap: 'Outdoor context — built for the places mosquitoes actually are.' },
      ],
    },
    'last-login': {
      kicker: 'Accessible Interaction Design · Game',
      title: 'The Last Login',
      lead: 'Played entirely with the eyes — no keyboard, mouse, or controller. Turning a physical accessibility constraint into an intimate retro-desktop mystery.',
      pdf: 'files/The-Last-Login-Portfolio.pdf',
      cta: 'View Project PDF ↗',
      gallery: [
        { src: 'assets/work/ll-1.jpg', cap: 'Physical CRT desk installation crafted to mirror the 1999 in-game room.' },
        { src: 'assets/work/ll-2.jpg', cap: 'Live exhibition playtesting — audiences navigated hands-free within a minute.' },
        { src: 'assets/work/ll-3.jpg', cap: 'BIOS boot sequence — "EYES DETECTED": the only input device is the player.' },
        { src: 'assets/work/ll-4.jpg', cap: 'Eye-tracker bar mounted seamlessly beneath the display.' },
      ],
    },
    'skyline-run': {
      kicker: 'Cooperative Phone Play · Exhibition Experiment',
      title: 'Skyline Run',
      lead: 'An exhibition arcade flight experience where two players share one plane using their own smartphones as tilt controllers — Player 1 steers left and right, while Player 2 climbs and dives through a dense street-grid city.',
      pdf: 'skyline-run/',
      cta: 'Launch Live 2-Player Game ↗',
      gallery: [
        { src: 'assets/work/sr-1.jpg', cap: 'Live 3D city display & QR lobby — requires 2 players with 2 phones.' },
        { src: 'assets/work/sr-2.jpg', cap: 'Phone tilt controller with neutral calibration and touch fallback.' },
      ],
    },
    'iitk-simulator': {
      kicker: 'Environment & World Design · Independent Game',
      title: 'IITK Simulator',
      lead: 'A first-person Windows game recreating an IIT Kanpur fresher’s entire first day across campus — from 7 AM at the Main Gate to cycling past peacocks, monsoon showers, and Freshers’ Night at the OAT.',
      pdf: 'iitk-simulator/',
      cta: 'Open Full Showcase ↗',
      gallery: [
        { src: 'assets/work/iitk-1.jpg', cap: '7 AM arrival at the IIT Kanpur Main Gate railway crossing.' },
        { src: 'assets/work/iitk-2.jpg', cap: 'Cycling down tree-lined campus avenues past peacocks.' },
        { src: 'assets/work/iitk-3.jpg', cap: 'Freshers’ Night at the Open Air Theatre after dark.' },
        { src: 'assets/work/iitk-4.jpg', cap: 'Dynamic monsoon rainstorms and campus traffic.' },
        { src: 'assets/work/iitk-5.jpg', cap: 'Full low-poly aerial overview of the IITK campus map.' },
      ],
    },
  };

  const backdrop = document.getElementById('drawer-backdrop');
  const drawer = document.getElementById('case-drawer');
  const dKicker = document.getElementById('drawer-kicker');
  const dTitle = document.getElementById('drawer-title');
  const dLead = document.getElementById('drawer-lead');
  const dGallery = document.getElementById('drawer-gallery');
  const dPdf = document.getElementById('drawer-pdf');
  const dClose = document.getElementById('drawer-close');

  function openDrawer(key) {
    const data = CASE_DATA[key];
    if (!data || !drawer || !backdrop) return;
    dKicker.textContent = data.kicker;
    dTitle.textContent = data.title;
    dLead.textContent = data.lead;
    dPdf.href = data.pdf;
    dPdf.textContent = data.cta;
    dGallery.innerHTML = data.gallery
      .map((g) => `<figure><img src="${g.src}" alt="${g.cap}" loading="lazy" /><figcaption>${g.cap}</figcaption></figure>`)
      .join('');
    backdrop.classList.add('open');
    drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    if (!drawer || !backdrop) return;
    backdrop.classList.remove('open');
    drawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-case]').forEach((b) => b.addEventListener('click', () => openDrawer(b.dataset.openCase)));
  dClose && dClose.addEventListener('click', closeDrawer);
  backdrop && backdrop.addEventListener('click', closeDrawer);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeLightbox(); closeDrawer(); } });

  // 6. One-Click Copy Email
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(copyBtn.dataset.email || 'dookiamudha002@gmail.com').catch(() => {});
      copyBtn.textContent = 'Copied ✓';
      copyBtn.classList.add('copied');
      setTimeout(() => { copyBtn.textContent = 'Copy Email'; copyBtn.classList.remove('copied'); }, 2200);
    });
  }
})();
