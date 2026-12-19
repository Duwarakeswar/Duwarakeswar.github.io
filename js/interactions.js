/**
 * Duwarakeswar D S — Nocturne Interactive Portfolio Engine
 * Distilled Lateral-Thinking Illusions + Cinematic Smart Cooker Stage
 */
(function () {
  'use strict';

  const engine = window.GuitarEngine;
  const chime = (idx) => { if (engine && engine.enabled) engine.playUIChime(idx); };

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
    }, { threshold: 0.1 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  const filmsSec = document.getElementById('films');
  if (filmsSec) {
    window.addEventListener('scroll', () => {
      const rect = filmsSec.getBoundingClientRect();
      const shift = rect.top * 0.18;
      filmsSec.style.setProperty('--moire-x', shift.toFixed(1) + 'px');
    }, { passive: true });
  }

  // ==================== 4. HERO: FUKUDA SPOTLIGHT & CAST-SHADOW TYPOGRAPHY ====================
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
      // Cast shadow opposite the spotlight!
      const sx = ((50 - hx) / 50) * 10;
      const sy = ((50 - hy) / 50) * 8;
      heroStage.style.setProperty('--sx', sx.toFixed(1) + 'px');
      heroStage.style.setProperty('--sy', sy.toFixed(1) + 'px');
      if (heroAngleVal) {
        const deg = Math.round(((hx - 50) / 50) * 45);
        const mode = deg < -16 ? 'ENGINEERING' : (deg > 16 ? 'INTUITION' : 'BALANCED');
        heroAngleVal.textContent = `${deg > 0 ? '+' : ''}${deg}° · ${mode}`;
      }
      requestAnimationFrame(heroTick);
    }
    requestAnimationFrame(heroTick);
  }

  // ==================== 5. OPTICAL DUAL-PERSPECTIVE REFRACTION BAR ====================
  const refractWrap = document.getElementById('refract-bar');
  if (refractWrap) {
    const setRx = (pct) => refractWrap.style.setProperty('--rx', Math.max(0, Math.min(100, pct)).toFixed(1) + '%');
    refractWrap.addEventListener('pointermove', (e) => {
      const r = refractWrap.getBoundingClientRect();
      setRx(((e.clientX - r.left) / r.width) * 100);
    });
    refractWrap.addEventListener('click', () => {
      const cur = parseFloat(getComputedStyle(refractWrap).getPropertyValue('--rx')) || 50;
      setRx(cur > 50 ? 12 : 88);
      chime(2);
    });
    setRx(52);
  }

  // ==================== 6. SUBTLE 3D PERSPECTIVE TILT (GIST OF SUGIHARA) ====================
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      el.style.transform = `perspective(1200px) rotateY(${(nx * 2.8).toFixed(2)}deg) rotateX(${(-ny * 2.2).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg)';
    });
  });

  // ==================== 7. SMART COOKER CINEMATIC 4-MODE STAGE ====================
  const scTabs = document.querySelectorAll('.sc-tab');
  const scPanels = document.querySelectorAll('.sc-panel');
  scTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.panel;
      scTabs.forEach((t) => t.classList.toggle('active', t === tab));
      scPanels.forEach((p) => p.classList.toggle('active', p.id === target));
      chime(idx);
    });
  });

  // 7A. Spring-Damped Laser Reframe + Live Morphing Telemetry
  const reframeBox = document.getElementById('reframe-box');
  if (reframeBox) {
    let curSplit = 48, targetSplit = 48, dragging = false;
    const mIf = document.getElementById('m-interface');
    const mDisp = document.getElementById('m-display');
    const mSens = document.getElementById('m-sensing');

    const updateFromX = (clientX) => {
      const r = reframeBox.getBoundingClientRect();
      targetSplit = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
    };
    reframeBox.addEventListener('pointerdown', (e) => { dragging = true; updateFromX(e.clientX); });
    window.addEventListener('pointerup', () => { dragging = false; });
    reframeBox.addEventListener('pointermove', (e) => { if (dragging || e.buttons === 0) updateFromX(e.clientX); });

    document.querySelectorAll('[data-reframe-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-reframe-preset]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        targetSplit = Number(btn.dataset.reframePreset);
        chime(1);
      });
    });

    function reframeTick() {
      curSplit += (targetSplit - curSplit) * 0.14;
      reframeBox.style.setProperty('--split', curSplit.toFixed(2) + '%');
      if (mIf && mDisp && mSens) {
        if (curSplit > 72) {
          mIf.textContent = '26 Membrane Buttons';
          mDisp.textContent = 'Flat 7-Segment LED';
          mSens.textContent = 'Blind Manual Timer';
        } else if (curSplit < 28) {
          mIf.textContent = '1 Tactile Rotary Dial';
          mDisp.textContent = '33.5° Anti-Glare OLED';
          mSens.textContent = '5 Active Sensors';
        } else {
          mIf.textContent = '26 Buttons → 1 Tactile Dial';
          mDisp.textContent = 'Flat 7-Seg → 33.5° OLED';
          mSens.textContent = 'Blind Timer → 5 Sensors';
        }
      }
      requestAnimationFrame(reframeTick);
    }
    requestAnimationFrame(reframeTick);
  }

  // 7B. X-Ray Optical Loupe + Live Sensor Pin Discovery (Smart Cooker & RUGGED)
  document.querySelectorAll('[data-xray]').forEach((stage) => {
    const radius = Number(stage.dataset.radius || 115);
    const pins = Array.from(stage.querySelectorAll('.xray-pin'));
    let x = 200, y = 200, tx = 200, ty = 200, active = false;

    stage.addEventListener('pointerenter', (e) => {
      const r = stage.getBoundingClientRect();
      x = tx = e.clientX - r.left;
      y = ty = e.clientY - r.top;
      active = true;
      stage.classList.add('scanning');
      stage.style.setProperty('--xr', radius + 'px');
    });
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      active = true;
      stage.classList.add('scanning');
      stage.style.setProperty('--xr', radius + 'px');
    });
    stage.addEventListener('pointerleave', () => {
      active = false;
      stage.classList.remove('scanning');
      stage.style.setProperty('--xr', '0px');
      pins.forEach((p) => p.classList.remove('lit'));
    });

    function xrayTick() {
      if (active) {
        x += (tx - x) * 0.22;
        y += (ty - y) * 0.22;
        stage.style.setProperty('--xx', x.toFixed(1) + 'px');
        stage.style.setProperty('--xy', y.toFixed(1) + 'px');
        if (pins.length) {
          const r = stage.getBoundingClientRect();
          pins.forEach((pin, idx) => {
            const px = (Number(pin.dataset.px) / 100) * r.width;
            const py = (Number(pin.dataset.py) / 100) * r.height;
            const near = Math.hypot(x - px, y - py) < radius * 1.12;
            if (near && !pin.classList.contains('lit')) chime(idx);
            pin.classList.toggle('lit', near);
          });
        }
      }
      requestAnimationFrame(xrayTick);
    }
    requestAnimationFrame(xrayTick);
  });

  // 7C. 8-Colorway Liquid Radial Iris Transition + Adaptive Ambient Halo
  const flagship = document.getElementById('sc-flagship');
  const cmfBaseImg = document.getElementById('cmf-base-img');
  const cmfIncLayer = document.getElementById('cmf-incoming-layer');
  const cmfIncImg = document.getElementById('cmf-incoming-img');
  const cmfTitle = document.getElementById('cmf-active-name');
  const cmfTag = document.getElementById('cmf-stage-tag');

  if (cmfBaseImg && cmfIncLayer && cmfIncImg) {
    let irisTimer = null;
    document.querySelectorAll('.swatch-btn').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('active')) return;
        document.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const src = btn.dataset.src;
        const name = btn.dataset.name;
        const tone = btn.dataset.tone;
        const num = btn.dataset.num;
        const halo = btn.dataset.halo;

        if (flagship && halo) flagship.style.setProperty('--sc-halo', halo);
        if (cmfTitle) cmfTitle.textContent = name;
        if (cmfTag) cmfTag.textContent = `${num} · ${name.toUpperCase()} · ${tone.toUpperCase()}`;

        // Radial iris origin alternates subtly for organic flow
        const ox = 25 + ((idx * 19) % 55);
        const oy = 30 + ((idx * 23) % 45);
        cmfIncLayer.classList.remove('expand');
        cmfIncLayer.style.setProperty('--ix', ox + '%');
        cmfIncLayer.style.setProperty('--iy', oy + '%');

        cmfIncImg.onload = () => {
          void cmfIncLayer.offsetWidth; // trigger reflow
          cmfIncLayer.classList.add('expand');
          clearTimeout(irisTimer);
          irisTimer = setTimeout(() => {
            cmfBaseImg.src = src;
            cmfIncLayer.classList.remove('expand');
          }, 740);
        };
        cmfIncImg.src = src;
        chime(idx);
      });
    });
  }

  // 7D. Spring-Damped 36-Frame Exploded Choreography + Callout Pins + Auto-Explode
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
    const frameSrc = (n) => `assets/interactive/explode/f_${String(n).padStart(2, '0')}.webp`;

    function preloadFrames() {
      if (preloaded) return;
      preloaded = true;
      for (let k = 1; k <= TOTAL_FRAMES; k++) { const im = new Image(); im.src = frameSrc(k); }
    }

    expRange.addEventListener('pointerdown', preloadFrames);
    expRange.addEventListener('input', (e) => { autoDir = 0; targetF = Number(e.target.value); });

    if (expStage) {
      let dragging = false;
      const scrubX = (clientX) => {
        const r = expStage.getBoundingClientRect();
        const frac = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
        targetF = 1 + frac * (TOTAL_FRAMES - 1);
      };
      expStage.addEventListener('pointerenter', preloadFrames);
      expStage.addEventListener('pointerdown', (e) => { dragging = true; autoDir = 0; preloadFrames(); scrubX(e.clientX); });
      window.addEventListener('pointerup', () => { dragging = false; });
      expStage.addEventListener('pointermove', (e) => { if (dragging) scrubX(e.clientX); });
    }

    if (expPlay) {
      expPlay.addEventListener('click', () => {
        preloadFrames();
        autoDir = targetF > TOTAL_FRAMES * 0.6 ? -1 : 1;
        chime(3);
      });
    }

    function explodeTick() {
      if (autoDir !== 0) {
        targetF = Math.max(1, Math.min(TOTAL_FRAMES, targetF + autoDir * 0.42));
        if (targetF <= 1 || targetF >= TOTAL_FRAMES) autoDir = 0;
      }
      curF += (targetF - curF) * 0.16;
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

  // ==================== 8. CAROUSELS ====================
  document.querySelectorAll('[data-carousel]').forEach((el) => {
    const track = el.querySelector('.track');
    const slides = el.querySelectorAll('.slide');
    const dotsWrap = el.querySelector('.dots');
    const prev = el.querySelector('.prev');
    const next = el.querySelector('.next');
    if (!track || slides.length < 2) return;
    let i = 0;

    const dots = Array.from(slides, (_, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Slide ${idx + 1}`);
      b.addEventListener('click', () => go(idx));
      dotsWrap.appendChild(b);
      return b;
    });

    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = `translate3d(-${i * 100}%,0,0)`;
      dots.forEach((d, idx) => d.classList.toggle('active', idx === i));
    }
    prev && prev.addEventListener('click', () => go(i - 1));
    next && next.addEventListener('click', () => go(i + 1));
    go(0);
  });

  // ==================== 9. 3D PRODUCT FILMS HOVER PREVIEW & LIGHTBOX ====================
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
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  // ==================== 10. OUTSIDE-THE-BOX CONTACT FRAME ====================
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
  // ==================== 11. INIT ELASTIC GUITAR DIVIDERS & PLAYABLE FRETBOARD ====================
  if (typeof window.initGuitarInteractions === 'function') {
    window.initGuitarInteractions();
  }
})();
