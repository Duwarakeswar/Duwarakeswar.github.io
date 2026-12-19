/**
 * Interactive Lateral-Thinking Portfolio Modules
 * - Sound pill sync + soulful acoustic guitar hooks
 * - Optical dual-perspective hero refraction bar
 * - Anamorphic "Shift Your Angle" 3D hero convergence
 * - Smart Cooker 4-mode Hardware Lab (Reframe, X-Ray Lens, 8-Colorway CMF, 36-Frame Exploded Scrubber)
 * - RUGGED X-Ray card lens + project carousels
 * - 3D Product Films hover preview + full-screen theater lightbox with auto audio ducking
 */
(function () {
  'use strict';

  const engine = window.GuitarEngine;

  // 1. Top Nav Acoustic Sound Pill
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

  // 2. Optical Dual-Perspective Typography Refraction
  const refractWrap = document.getElementById('refract-bar');
  if (refractWrap) {
    const updateRefract = (clientX) => {
      const rect = refractWrap.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      refractWrap.style.setProperty('--rx', pct.toFixed(1) + '%');
    };
    refractWrap.addEventListener('pointermove', (e) => updateRefract(e.clientX));
    refractWrap.addEventListener('pointerdown', (e) => updateRefract(e.clientX));
  }

  // 3. Anamorphic "Shift Your Angle" 3D Hero Stage
  const anaCard = document.getElementById('anamorphic-card');
  const anaStage = document.getElementById('anamorphic-stage');
  const anaSlider = document.getElementById('anamorphic-slider');
  const anaBadge = document.getElementById('align-badge');
  const anaAngleTxt = document.getElementById('ana-angle-text');
  const anaExploded = document.getElementById('ana-exploded');
  const anaAssembled = document.getElementById('ana-assembled');
  const anaRing = document.getElementById('ana-ring');

  if (anaCard && anaStage && anaSlider) {
    let wasAligned = false;

    function setAngle(val) {
      // val in [-100, 100], 0 = perfectly aligned lateral angle!
      const v = Math.max(-100, Math.min(100, Number(val)));
      const norm = Math.abs(v) / 100; // 0 = aligned, 1 = scattered
      const deg = Math.round((v / 100) * 24);
      const isAligned = norm < 0.14;

      // Exploded chaotic layer separates & tilts away from 0, snaps into assembled product at 0!
      const exX = v * 0.42;
      const exY = -norm * 22;
      const rotY = (v / 100) * 26;
      const rotX = norm * 8;

      if (anaExploded) {
        anaExploded.style.transform = `translate3d(${exX}px, ${exY}px, ${norm * 40}px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${0.92 + norm * 0.10})`;
        anaExploded.style.opacity = Math.min(1, norm * 1.45).toFixed(2);
        anaExploded.style.filter = `blur(${(norm * 1.2).toFixed(1)}px)`;
      }
      if (anaAssembled) {
        anaAssembled.style.transform = `translate3d(${-v * 0.12}px, 0px, 0px) rotateY(${rotY * 0.35}deg) scale(${0.94 + (1 - norm) * 0.08})`;
        anaAssembled.style.opacity = Math.max(0.18, 1 - norm * 0.95).toFixed(2);
      }
      if (anaRing) {
        anaRing.style.transform = `rotateY(${rotY * 1.2}deg) scale(${0.86 + (1 - norm) * 0.22})`;
      }

      anaCard.classList.toggle('aligned', isAligned);
      if (anaAngleTxt) anaAngleTxt.textContent = `ANGLE ${deg >= 0 ? '+' : ''}${deg}°`;
      if (anaBadge) {
        anaBadge.classList.toggle('locked', isAligned);
        anaBadge.textContent = isAligned ? 'ALIGNED · LATERAL VIEW' : 'SHIFT ANGLE TO ALIGN';
      }

      if (isAligned && !wasAligned && engine && engine.enabled) {
        engine.playUIChime(2);
      }
      wasAligned = isAligned;
    }

    anaSlider.addEventListener('input', (e) => setAngle(e.target.value));
    anaStage.addEventListener('pointermove', (e) => {
      const rect = anaStage.getBoundingClientRect();
      const rel = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1..1
      const val = Math.round(rel * 100);
      anaSlider.value = String(val);
      setAngle(val);
    });

    // Initial state: slightly off-angle (-62) so visitors immediately notice the shift!
    anaSlider.value = '-62';
    setAngle(-62);
  }

  // 4. Smart Cooker 4-Mode Interactive Lab Tabs
  const tabs = document.querySelectorAll('.lab-tab');
  const panels = document.querySelectorAll('.lab-panel');
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.panel;
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      panels.forEach((p) => p.classList.toggle('active', p.id === target));
      if (engine) engine.playUIChime(idx);
    });
  });

  // 4A. Conventional <-> Lateral Reframe Curtain
  const reframeBox = document.getElementById('reframe-box');
  if (reframeBox) {
    let split = 48;
    const setSplit = (pct) => {
      split = Math.max(0, Math.min(100, pct));
      reframeBox.style.setProperty('--split', split.toFixed(1) + '%');
    };
    const handleMove = (clientX) => {
      const rect = reframeBox.getBoundingClientRect();
      setSplit(((clientX - rect.left) / rect.width) * 100);
    };
    let dragging = false;
    reframeBox.addEventListener('pointerdown', (e) => { dragging = true; handleMove(e.clientX); });
    window.addEventListener('pointerup', () => { dragging = false; });
    reframeBox.addEventListener('pointermove', (e) => { if (dragging || e.buttons === 0) handleMove(e.clientX); });

    document.querySelectorAll('[data-reframe-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-reframe-preset]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        setSplit(Number(btn.dataset.reframePreset));
        if (engine) engine.playUIChime(1);
      });
    });
    setSplit(48);
  }

  // 4B. Generic X-Ray Optical Lens (used on Smart Cooker Lab & RUGGED Card!)
  document.querySelectorAll('[data-xray]').forEach((stage) => {
    const radius = Number(stage.dataset.radius || 108);
    let locked = false;

    const moveLens = (clientX, clientY) => {
      const rect = stage.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      stage.style.setProperty('--xx', x.toFixed(1) + 'px');
      stage.style.setProperty('--xy', y.toFixed(1) + 'px');
      stage.style.setProperty('--xr', radius + 'px');
      stage.classList.add('scanning');
    };

    stage.addEventListener('pointermove', (e) => moveLens(e.clientX, e.clientY));
    stage.addEventListener('pointerdown', (e) => {
      locked = !locked;
      moveLens(e.clientX, e.clientY);
      if (engine) engine.playUIChime(3);
    });
    stage.addEventListener('pointerleave', () => {
      if (!locked) {
        stage.style.setProperty('--xr', '0px');
        stage.classList.remove('scanning');
      }
    });
  });

  // 4C. Live 8-Colorway CMF Switcher
  const cmfImg = document.getElementById('cmf-preview-img');
  const cmfTitle = document.getElementById('cmf-active-name');
  document.querySelectorAll('.swatch-btn').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (cmfImg) {
        cmfImg.style.opacity = '0.65';
        cmfImg.src = btn.dataset.src;
        cmfImg.onload = () => { cmfImg.style.opacity = '1'; };
      }
      if (cmfTitle) cmfTitle.textContent = btn.dataset.name;
      if (engine) engine.playUIChime(idx);
    });
  });

  // 4D. Gravity-Free 36-Frame Exploded Scrubber
  const expStage = document.getElementById('explode-stage');
  const expImg = document.getElementById('explode-img');
  const expRange = document.getElementById('explode-range');
  const expPct = document.getElementById('explode-pct');
  const TOTAL_FRAMES = 36;

  if (expImg && expRange) {
    // Preload exploded frames lazily once user hovers/clicks Explode tab
    let preloaded = false;
    const frameSrc = (n) => `assets/interactive/explode/f_${String(n).padStart(2, '0')}.webp`;

    function preloadFrames() {
      if (preloaded) return;
      preloaded = true;
      for (let k = 1; k <= TOTAL_FRAMES; k++) {
        const im = new Image();
        im.src = frameSrc(k);
      }
    }

    function setFrame(n) {
      const idx = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(n)));
      expImg.src = frameSrc(idx);
      expRange.value = String(idx);
      if (expPct) {
        const p = Math.round(((idx - 1) / (TOTAL_FRAMES - 1)) * 100);
        expPct.textContent = `${p}% EXPLODED`;
      }
    }

    expRange.addEventListener('pointerdown', preloadFrames);
    expRange.addEventListener('input', (e) => setFrame(e.target.value));

    if (expStage) {
      let dragging = false;
      expStage.addEventListener('pointerenter', preloadFrames);
      expStage.addEventListener('pointerdown', (e) => {
        dragging = true;
        preloadFrames();
        const rect = expStage.getBoundingClientRect();
        const f = 1 + ((e.clientX - rect.left) / rect.width) * (TOTAL_FRAMES - 1);
        setFrame(f);
      });
      window.addEventListener('pointerup', () => { dragging = false; });
      expStage.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const rect = expStage.getBoundingClientRect();
        const f = 1 + ((e.clientX - rect.left) / rect.width) * (TOTAL_FRAMES - 1);
        setFrame(f);
      });
    }
  }

  // 5. Standard Project Carousels
  const HOVER_MS = 2000;
  const canHover = window.matchMedia('(hover:hover)').matches;
  const slow = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.querySelectorAll('[data-carousel]').forEach((box) => {
    const track = box.querySelector('.track');
    const imgs = track.children;
    const n = imgs.length;
    if (n < 2) return;
    let i = 0, timer = null, held = false;

    const dots = document.createElement('div');
    dots.className = 'dots';
    dots.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < n; k++) dots.appendChild(document.createElement('b'));
    box.appendChild(dots);

    function show(next) {
      i = (next + n) % n;
      track.style.transform = `translateX(${-i * 100}%)`;
      for (let k = 0; k < n; k++) dots.children[k].className = k === i ? 'on' : '';
    }
    const play = () => { if (!held && !timer) timer = setInterval(() => show(i + 1), HOVER_MS); };
    const stop = () => { clearInterval(timer); timer = null; };

    if (canHover && !slow) {
      box.addEventListener('mouseenter', play);
      box.addEventListener('mouseleave', () => { stop(); held = false; });
    }
    box.querySelector('.prev').addEventListener('click', () => { held = true; stop(); show(i - 1); });
    box.querySelector('.next').addEventListener('click', () => { held = true; stop(); show(i + 1); });
    show(0);
  });

  // 6. 3D Product Films: Hover Preview + Fullscreen Theater Lightbox with Auto Guitar Ducking
  const lightbox = document.getElementById('film-lightbox');
  const lbVideo = document.getElementById('lightbox-video');
  const lbTitle = document.getElementById('lightbox-title');
  const lbClose = document.getElementById('lightbox-close');

  document.querySelectorAll('.film-card[data-film-src]').forEach((card) => {
    const media = card.querySelector('.film-media');
    const previewVid = card.querySelector('video');
    if (previewVid) {
      card.addEventListener('mouseenter', () => { previewVid.play().catch(() => {}); });
      card.addEventListener('mouseleave', () => { previewVid.pause(); });
    }
    if (media && lightbox && lbVideo) {
      media.addEventListener('click', () => {
        if (previewVid) previewVid.pause();
        lbTitle.textContent = card.dataset.filmTitle || '3D Product Film';
        lbVideo.src = card.dataset.filmSrc;
        lightbox.classList.add('open');
        if (engine) engine.duck(true);
        lbVideo.play().catch(() => {});
      });
    }
  });

  function closeLightbox() {
    if (!lightbox || !lbVideo) return;
    lbVideo.pause();
    lbVideo.removeAttribute('src');
    lbVideo.load();
    lightbox.classList.remove('open');
    if (engine) engine.duck(false);
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox(); });
  }

  // 7. Boot Guitar String Dividers & Playable 6-String Fretboard
  if (typeof window.initGuitarInteractions === 'function') {
    window.initGuitarInteractions();
  }
})();
