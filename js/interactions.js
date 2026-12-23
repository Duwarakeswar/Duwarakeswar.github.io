/**
 * Duwarakeswar D S — Interactive Blueprint & Nocturne Portfolio Engine
 * - Precision Vernier Bar (Mechanical Engineer + Product Designer, Shift + Glide)
 * - Clickable Hero Blueprint Vectors with smooth arrival highlight
 * - Scroll-Driven + Manually Scrubbable 36-Frame Smart Cooker Exploded View
 * - Interactive Slide-Over Visual Case-Study Drawers
 * - RUGGED X-Ray Loupe + Discovery Beacon, 3D Films Cinema, Copy Email
 */
(function () {
  'use strict';

  const engine = window.GuitarEngine;
  const chime = (idx) => { if (engine && engine.enabled) engine.playUIChime(idx); };

  const curtain = document.querySelector('.intro-curtain');
  if (curtain) {
    if (location.search.includes('no-intro')) {
      curtain.remove();
    } else {
      setTimeout(() => curtain.remove(), 1150);
    }
  }

  // ==================== 1. TOP NAV ACOUSTIC SOUND PILL ====================
  const soundBtn = document.getElementById('sound-toggle');
  const soundLabel = document.getElementById('sound-label');
  if (soundBtn && engine && !soundBtn.dataset.bound) {
    soundBtn.dataset.bound = '1';
    soundBtn.addEventListener('click', () => engine.toggle());
    engine.onChange(({ enabled }) => {
      soundBtn.classList.toggle('on', enabled);
      soundBtn.setAttribute('aria-pressed', String(enabled));
      if (soundLabel) soundLabel.textContent = enabled ? 'Acoustic: On' : 'Acoustic: Off';
    });
  }

  // ==================== 2. CUSTOM INERTIA CURSOR FOLLOWER ====================
  const cursorRing = document.getElementById('cursor-ring');
  const cursorLabel = document.getElementById('cursor-label');
  if (cursorRing && window.matchMedia('(hover: hover)').matches) {
    let cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      cursorRing.classList.add('visible');
      const target = e.target.closest('[data-cursor]');
      if (target) {
        cursorRing.classList.add('labeled');
        if (cursorLabel) cursorLabel.textContent = target.dataset.cursor;
      } else {
        cursorRing.classList.remove('labeled');
        if (cursorLabel) cursorLabel.textContent = '';
      }
    });
    document.addEventListener('pointerleave', () => cursorRing.classList.remove('visible'));

    function cursorTick() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      cursorRing.style.left = cx.toFixed(1) + 'px';
      cursorRing.style.top = cy.toFixed(1) + 'px';
      requestAnimationFrame(cursorTick);
    }
    requestAnimationFrame(cursorTick);
  }

  // ==================== 3. SCROLL REVEAL + MOIRE SHUTTER PARALLAX ====================
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  const filmsSec = document.getElementById('films');
  if (filmsSec) {
    window.addEventListener('scroll', () => {
      const rect = filmsSec.getBoundingClientRect();
      filmsSec.style.setProperty('--moire-x', (rect.top * 0.18).toFixed(1) + 'px');
    }, { passive: true });
  }

  // ==================== 4. HERO: LIVING BLUEPRINT SPOTLIGHT & CAST-SHADOW ====================
  const heroStage = document.getElementById('hero-stage');
  const heroAngleVal = document.getElementById('hero-angle-val');
  if (heroStage) {
    let hx = 62, hy = 34, thx = 62, thy = 34;
    heroStage.addEventListener('pointermove', (e) => {
      const r = heroStage.getBoundingClientRect();
      thx = Math.max(5, Math.min(95, ((e.clientX - r.left) / r.width) * 100));
      thy = Math.max(5, Math.min(95, ((e.clientY - r.top) / r.height) * 100));
    });
    function heroTick() {
      hx += (thx - hx) * 0.09;
      hy += (thy - hy) * 0.09;
      heroStage.style.setProperty('--hx', hx.toFixed(1) + '%');
      heroStage.style.setProperty('--hy', hy.toFixed(1) + '%');
      const sx = ((50 - hx) / 50) * 10;
      const sy = ((50 - hy) / 50) * 8;
      heroStage.style.setProperty('--sx', sx.toFixed(1) + 'px');
      heroStage.style.setProperty('--sy', sy.toFixed(1) + 'px');
      if (heroAngleVal) {
        const deg = Math.round(((hx - 50) / 50) * 45);
        const mode = deg < -16 ? 'ENGINEERING' : (deg > 16 ? 'DESIGN' : 'BALANCED');
        heroAngleVal.textContent = `${deg > 0 ? '+' : ''}${deg}° · ${mode}`;
      }
      requestAnimationFrame(heroTick);
    }
    requestAnimationFrame(heroTick);
  }

  // ==================== 5. VERNIER CALIPER IDENTITY BAR (MECHANICAL ENGINEER + PRODUCT DESIGNER) ====================
  const vBar = document.getElementById('vernier-bar');
  const vRuler = document.getElementById('vernier-ruler');
  const vReadout = document.getElementById('vernier-readout');
  const vEng = document.getElementById('v-eng');
  const vDes = document.getElementById('v-des');
  if (vBar && vRuler) {
    let curV = 50, targetV = 50, shiftDown = false, draggingV = false;

    const setFromBar = (clientX) => {
      const r = vRuler.getBoundingClientRect();
      targetV = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
    };

    vBar.addEventListener('pointerenter', (e) => { vBar.classList.add('shifting'); setFromBar(e.clientX); });
    vBar.addEventListener('pointerdown', (e) => { draggingV = true; vBar.classList.add('shifting'); setFromBar(e.clientX); });
    vBar.addEventListener('pointermove', (e) => setFromBar(e.clientX));
    vBar.addEventListener('pointerleave', () => {
      if (!shiftDown && !draggingV) { vBar.classList.remove('shifting'); targetV = 50; }
    });
    vBar.addEventListener('click', () => {
      targetV = targetV < 40 ? 85 : (targetV > 60 ? 15 : 85);
      chime(2);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Shift' && !shiftDown) {
        shiftDown = true;
        vBar.classList.add('shifting');
        chime(1);
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Shift') {
        shiftDown = false;
        if (!draggingV) vBar.classList.remove('shifting');
      }
    });
    window.addEventListener('pointerup', () => {
      draggingV = false;
      if (!shiftDown) vBar.classList.remove('shifting');
    });
    window.addEventListener('pointermove', (e) => {
      if (shiftDown) {
        targetV = Math.max(0, Math.min(100, (e.clientX / window.innerWidth) * 100));
      } else if (draggingV) {
        setFromBar(e.clientX);
      }
    });

    function vernierTick() {
      curV += (targetV - curV) * 0.14;
      vRuler.style.setProperty('--vx', curV.toFixed(1) + '%');
      if (vEng && vDes) {
        vEng.style.opacity = curV > 70 ? '0.52' : '1';
        vDes.style.opacity = curV < 30 ? '0.52' : '1';
      }
      if (vReadout) {
        const tag = curV < 34 ? 'CAD & DFM FOCUS' : (curV > 66 ? 'FORM & CMF FOCUS' : 'ENGINEER + DESIGNER');
        vReadout.textContent = `${curV.toFixed(1)} mm · ${tag}`;
      }
      requestAnimationFrame(vernierTick);
    }
    requestAnimationFrame(vernierTick);
  }

  // ==================== 6. INTERACTIVE BLUEPRINT VECTOR JUMPS ====================
  document.querySelectorAll('[data-bp-target]').forEach((link, idx) => {
    link.addEventListener('click', (e) => {
      const sel = link.dataset.bpTarget;
      const el = document.querySelector(sel);
      if (!el) return;
      e.preventDefault();
      chime(idx);
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('bp-arrival');
      void el.offsetWidth;
      el.classList.add('bp-arrival');
    });
  });

  // ==================== 7. SUBTLE 3D PERSPECTIVE TILT ====================
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      el.style.transform = `perspective(1200px) rotateY(${(nx * 2.4).toFixed(2)}deg) rotateX(${(-ny * 1.8).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg)';
    });
  });

  // ==================== 8. SCROLL-DRIVEN + SCRUBBABLE SMART COOKER EXPLODED VIEW (OPTION 2) ====================
  const scCard = document.getElementById('sc-flagship');
  const expStage = document.getElementById('explode-stage');
  const expImg = document.getElementById('explode-img');
  const expRange = document.getElementById('explode-range');
  const expPct = document.getElementById('explode-pct');
  const expPlay = document.getElementById('explode-play');
  const expCallouts = Array.from(document.querySelectorAll('.exp-callout'));
  const TOTAL_FRAMES = 36;

  if (expImg && expRange) {
    let preloaded = false;
    let curF = 1, targetF = 1, lastRendered = 1, autoDir = 0;
    let manualOverride = false;
    let manualTimer = null;
    const frameSrc = (n) => `assets/interactive/explode/f_${String(n).padStart(2, '0')}.webp`;

    function preloadFrames() {
      if (preloaded) return;
      preloaded = true;
      for (let k = 1; k <= TOTAL_FRAMES; k++) { const im = new Image(); im.src = frameSrc(k); }
    }

    function takeManualControl() {
      manualOverride = true;
      clearTimeout(manualTimer);
      // After 4.5s of idle scrolling away, scroll-drive can gently resume if user scrolls again
      manualTimer = setTimeout(() => { manualOverride = false; }, 4500);
    }

    // Automatic scroll-linked exploded progression as user scrolls through Smart Cooker
    if (scCard) {
      window.addEventListener('scroll', () => {
        const rect = scCard.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        if (rect.top < vh * 1.25 && rect.bottom > -200) preloadFrames();
        if (manualOverride || autoDir !== 0) return;

        // Progress 0 when card enters lower viewport -> 1 when card passes upper-middle
        const progress = (vh * 0.72 - rect.top) / (vh * 0.75);
        const clamped = Math.max(0, Math.min(1, progress));
        targetF = 1 + clamped * (TOTAL_FRAMES - 1);
      }, { passive: true });
    }

    expRange.addEventListener('pointerdown', () => { preloadFrames(); takeManualControl(); });
    expRange.addEventListener('input', (e) => { autoDir = 0; takeManualControl(); targetF = Number(e.target.value); });

    if (expStage) {
      let dragging = false;
      const scrubX = (clientX) => {
        const r = expStage.getBoundingClientRect();
        const frac = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
        targetF = 1 + frac * (TOTAL_FRAMES - 1);
      };
      expStage.addEventListener('pointerenter', preloadFrames);
      expStage.addEventListener('pointerdown', (e) => { dragging = true; autoDir = 0; preloadFrames(); takeManualControl(); scrubX(e.clientX); });
      window.addEventListener('pointerup', () => { dragging = false; });
      expStage.addEventListener('pointermove', (e) => { if (dragging) { takeManualControl(); scrubX(e.clientX); } });
    }

    if (expPlay) {
      expPlay.addEventListener('click', () => {
        preloadFrames();
        takeManualControl();
        autoDir = targetF > TOTAL_FRAMES * 0.6 ? -1 : 1;
        chime(3);
      });
    }

    function explodeTick() {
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
      if (expPct) expPct.textContent = `${pct}% EXPLODED`;
      expCallouts.forEach((c) => c.classList.toggle('show', pct >= Number(c.dataset.min || 40)));
      requestAnimationFrame(explodeTick);
    }
    requestAnimationFrame(explodeTick);
  }

  // ==================== 9. X-RAY OPTICAL LOUPE + DISCOVERY BEACON (RUGGED) ====================
  document.querySelectorAll('[data-xray]').forEach((stage) => {
    const radius = Number(stage.dataset.radius || 106);
    let x = 200, y = 200, tx = 200, ty = 200, active = false;

    const startScan = (e) => {
      const r = stage.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!active) { x = tx; y = ty; }
      active = true;
      stage.classList.add('scanning', 'discovered');
      stage.style.setProperty('--xr', radius + 'px');
    };
    stage.addEventListener('pointerenter', startScan);
    stage.addEventListener('pointermove', startScan);
    stage.addEventListener('pointerleave', () => {
      active = false;
      stage.classList.remove('scanning');
      stage.style.setProperty('--xr', '0px');
    });

    function xrayTick() {
      if (active) {
        x += (tx - x) * 0.22;
        y += (ty - y) * 0.22;
        stage.style.setProperty('--xx', x.toFixed(1) + 'px');
        stage.style.setProperty('--xy', y.toFixed(1) + 'px');
      }
      requestAnimationFrame(xrayTick);
    }
    requestAnimationFrame(xrayTick);
  });

  // ==================== 10. INTERACTIVE VISUAL CASE-STUDY DRAWERS (OPTION 3) ====================
  const CASE_DATA = {
    'smart-cooker': {
      kicker: 'Flagship Case Study · Product Design Studio · IIT Kanpur',
      title: 'Smart Cooker — 6 L Electric Pressure Cooker',
      lead: 'Conventional electric pressure cookers overwhelm Indian home cooks with 26 membrane buttons, flat unreadable 7-segment screens, and blind steam timing. Smart Cooker reframes the appliance around a single tactile rotary dial, a 33.5° anti-glare OLED angled toward standing eye-height, a PTFE-free ceramic pot, and five active sensors.',
      pdf: 'files/Smart-Cooker-Portfolio.pdf',
      specs: [
        { k: 'Core Reframe', v: '26 buttons → 1 tactile dial + 33.5° OLED' },
        { k: 'Hardware & DFM', v: '8-part architecture · 5 active sensors' },
        { k: 'CMF & Visuals', v: '8 colourways · Rhino + Blender CGI' },
      ],
      gallery: [
        { src: 'assets/work/sc-1.jpg', cap: '01 · Hero Form — Calm countertop proportion & ceramic cream matte finish' },
        { src: 'assets/work/sc-2.jpg', cap: '02 · Human Factors — 33.5° inclined OLED fascia & single rotary dial' },
        { src: 'assets/work/sc-3.jpg', cap: '03 · Exploded Sub-Assembly — 8 serviceable components & PTFE-free ceramic pot' },
        { src: 'assets/work/sc-4.jpg', cap: '04 · CMF Exploration — Eight studio-matched mineral & matte colourways' },
        { src: 'assets/work/sc-5.jpg', cap: '05 · Kitchen Context — Designed to belong beside cookware, not hide in cabinets' },
      ],
    },
    'rugged': {
      kicker: 'Industrial Design · CMF · Form Exploration',
      title: 'RUGGED — Outdoor Mosquito Repellent Vaporizer',
      lead: 'Standard liquid vaporizers look like fragile bedroom night-lights. RUGGED reframes the category for outdoor camps, verandas, and rural estates — drawing from geological strata with an in-mould hammertone surface finish that hides scuffs and improves grip.',
      pdf: 'files/RUGGED-Portfolio.pdf',
      specs: [
        { k: 'Target Context', v: 'Outdoor verandas, camps & rugged utility' },
        { k: 'Surface CMF', v: 'In-mould hammertone + stepped strata' },
        { k: 'Process', v: '21 hand ideation sketches → Rhino → Blender' },
      ],
      gallery: [
        { src: 'assets/work/rg-1.jpg', cap: '01 · Final Hero — Faceted hammertone cap & warm earth-toned stepped housing' },
        { src: 'assets/work/rg-5.jpg', cap: '02 · Form Exploration — 21 hand ideation sketches exploring layered strata' },
        { src: 'assets/work/rg-inspiration.jpg', cap: '03 · Form Inspiration Board — Armour, pinecone, pangolin & desert rock strata' },
        { src: 'assets/work/rg-2.jpg', cap: '04 · Surface CMF — In-mould hammertone matte shell designed to resist scuffs' },
        { src: 'assets/work/rg-4.jpg', cap: '05 · Context — Built for outdoor verandas, camps, and farms' },
      ],
    },
    'last-login': {
      kicker: 'Game Design · Accessible Interaction · Illuminati Games',
      title: 'The Last Login — Hands-Free Eye-Tracked Game',
      lead: 'Built completely without keyboard, mouse, or controller. Using Unity and a Tobii eye tracker, every gaze fixation becomes the sole storytelling and puzzle-solving tool — turning an accessibility constraint into an intimate retro-desktop thriller.',
      pdf: 'files/The-Last-Login-Portfolio.pdf',
      specs: [
        { k: 'Input Constraint', v: '100% eye-gaze only (zero hand input)' },
        { k: 'Tech Stack', v: 'Unity · Tobii Eye Tracker · Retro UI' },
        { k: 'Design Principle', v: 'Accessibility as the core narrative mechanic' },
      ],
      gallery: [
        { src: 'assets/work/ll-1.jpg', cap: '01 · Exhibition Setup — CRT desk built to match the 1999 in-game room' },
        { src: 'assets/work/ll-2.jpg', cap: '02 · Live Playtesting — Visitors played hands-free without instructions' },
        { src: 'assets/work/ll-3.jpg', cap: '03 · BIOS Boot Screen — "EYES DETECTED": the only input device it finds is the player' },
        { src: 'assets/work/ll-4.jpg', cap: '04 · Hardware Rig — Tobii eye-tracker bar mounted beneath the display' },
        { src: 'assets/work/ll-5.jpg', cap: '05 · 1999 In-Game World — Atmospheric rainy street explored purely through gaze' },
      ],
    },
    'skyline-run': {
      kicker: 'Independent Game · Two-Player Phone Tilt Co-op · Three.js',
      title: 'SKYLINE RUN — Two-Player Cooperative Flight',
      lead: 'An exhibition arcade flight game where control is split across two strangers or friends using their own phones: Player 1 tilts to steer left/right, Player 2 tilts to climb/dive. Features a full Three.js street-grid city, wing-tip trails, near-miss whooshes, spatial sound design, and live QR pairing.',
      pdf: 'skyline-run/',
      ctaLabel: 'Launch Live 2-Player Game ↗',
      specs: [
        { k: 'Players Required', v: '2 Players (2 Phones + 1 Screen)' },
        { k: 'Split Controls', v: 'P1 Steers · P2 Controls Altitude' },
        { k: 'Tech Stack', v: 'Three.js · WebRTC · Phone Tilt Sensors' },
      ],
      gallery: [
        { src: 'assets/work/sr-1.jpg', cap: '01 · Live 3D City & Exhibition Lobby — Scan QR on two phones to pair immediately' },
        { src: 'assets/work/sr-2.jpg', cap: '02 · Phone Tilt Controller — Instant motion calibration, sensitivity tuning & touch fallback' },
      ],
    },
    'iitk-simulator': {
      kicker: 'Independent Game · First-Person Campus Simulation · Unity 6',
      title: 'IITK SIMULATOR — First Day at IIT Kanpur',
      lead: 'A first-person Windows game built in Unity URP reconstructing the real IIT Kanpur campus from 7 AM at the Main Gate to Freshers’ Night at the OAT. Features dynamic weather, cycling physics, campus traffic, crowds, ragdoll moments, and mentor text quests.',
      pdf: 'iitk-simulator/',
      ctaLabel: 'Open Full Game Showcase ↗',
      specs: [
        { k: 'Engine', v: 'Unity 6 (URP) · C# · Windows' },
        { k: 'World Scope', v: 'Full 7 AM → Night IITK Campus Cycle' },
        { k: 'Systems', v: 'Cycling, Traffic, Monsoon, OAT Crowd' },
      ],
      gallery: [
        { src: 'assets/work/iitk-1.jpg', cap: '01 · Main Gate — Entering IIT Kanpur across the railway crossing at 7 AM' },
        { src: 'assets/work/iitk-2.jpg', cap: '02 · Campus Life — Cycling down tree-lined avenues past campus peacocks' },
        { src: 'assets/work/iitk-3.jpg', cap: '03 · Freshers’ Night — Reaching the packed Open Air Theatre (OAT) after dark' },
        { src: 'assets/work/iitk-4.jpg', cap: '04 · Dynamic Weather — Monsoon rainstorms, splashes, and campus traffic' },
        { src: 'assets/work/iitk-5.jpg', cap: '05 · World Scale — Full low-poly aerial overview of the IITK campus map' },
      ],
    },
  };

  const backdrop = document.getElementById('drawer-backdrop');
  const drawer = document.getElementById('case-drawer');
  const dKicker = document.getElementById('drawer-kicker');
  const dTitle = document.getElementById('drawer-title');
  const dLead = document.getElementById('drawer-lead');
  const dSpecs = document.getElementById('drawer-specs');
  const dGallery = document.getElementById('drawer-gallery');
  const dPdf = document.getElementById('drawer-pdf');
  const dClose = document.getElementById('drawer-close');
  const dBody = document.getElementById('drawer-body');

  function openDrawer(key) {
    const data = CASE_DATA[key];
    if (!data || !drawer || !backdrop) return;
    dKicker.textContent = data.kicker;
    dTitle.textContent = data.title;
    dLead.textContent = data.lead;
    dPdf.href = data.pdf;
    dPdf.textContent = data.ctaLabel || 'Download Full Case Study PDF ↗';
    dSpecs.innerHTML = data.specs
      .map((s) => `<div class="drawer-spec"><small>${s.k}</small><strong>${s.v}</strong></div>`)
      .join('');
    dGallery.innerHTML = data.gallery
      .map((g) => `<figure><img src="${g.src}" alt="${g.cap}" loading="lazy" /><figcaption>${g.cap}</figcaption></figure>`)
      .join('');
    if (dBody) dBody.scrollTop = 0;
    backdrop.classList.add('open');
    drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
    chime(2);
  }

  function closeDrawer() {
    if (!drawer || !backdrop) return;
    backdrop.classList.remove('open');
    drawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-case]').forEach((btn) => {
    btn.addEventListener('click', () => openDrawer(btn.dataset.openCase));
  });
  dClose && dClose.addEventListener('click', closeDrawer);
  backdrop && backdrop.addEventListener('click', closeDrawer);

  // ==================== 11. CAROUSELS (WITH OPTIONAL 5S AUTO-SLIDE & PAUSE ON HOVER) ====================
  document.querySelectorAll('[data-carousel]').forEach((el) => {
    const track = el.querySelector('.track');
    const slides = el.querySelectorAll('.slide');
    const dotsWrap = el.querySelector('.dots');
    const prev = el.querySelector('.prev');
    const next = el.querySelector('.next');
    if (!track || slides.length < 2) return;
    let i = 0;
    const delay = Number(el.dataset.autoplay || 0);
    let timer = null;
    let paused = false;

    const dots = Array.from(slides, (_, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Slide ${idx + 1}`);
      b.addEventListener('click', () => { go(idx); restartAuto(); });
      dotsWrap.appendChild(b);
      return b;
    });

    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = `translate3d(-${i * 100}%,0,0)`;
      dots.forEach((d, idx) => d.classList.toggle('active', idx === i));
    }

    function restartAuto() {
      if (!delay) return;
      clearInterval(timer);
      timer = setInterval(() => { if (!paused) go(i + 1); }, delay);
    }

    prev && prev.addEventListener('click', () => { go(i - 1); restartAuto(); });
    next && next.addEventListener('click', () => { go(i + 1); restartAuto(); });
    if (delay) {
      el.addEventListener('pointerenter', () => { paused = true; });
      el.addEventListener('pointerleave', () => { paused = false; });
      restartAuto();
    }
    go(0);
  });

  // ==================== 12. 3D PRODUCT FILMS HOVER PREVIEW & LIGHTBOX ====================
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
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeLightbox(); closeDrawer(); }
  });

  // ==================== 13. OUTSIDE-THE-BOX CONTACT & ONE-CLICK COPY EMAIL ====================
  const outFrame = document.getElementById('outside-frame');
  const outTag = document.getElementById('outside-tag');
  if (outFrame) {
    outFrame.addEventListener('pointerenter', () => {
      outFrame.classList.add('breached');
      if (outTag) outTag.textContent = 'Outside the Frame · Let’s Build Together';
    });
    outFrame.addEventListener('pointerleave', () => {
      outFrame.classList.remove('breached');
      if (outTag) outTag.textContent = 'Think Outside the Frame';
    });
  }

  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.dataset.email || 'dookiamudha002@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).catch(() => {});
      }
      copyBtn.classList.add('copied');
      copyBtn.textContent = 'Copied ✓';
      chime(4);
      setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyBtn.textContent = 'Copy Email';
      }, 2200);
    });
  }
})();
