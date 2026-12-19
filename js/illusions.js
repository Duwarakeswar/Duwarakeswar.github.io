/* ==========================================================================
   Lateral Thinking Illusion Lab — 8 Real Interactive Cognitive Illusions
   ========================================================================== */
(() => {
  const engine = window.GuitarEngine;

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }
  function chime(idx) {
    if (engine && engine.enabled) engine.playUIChime(idx);
  }

  // ==================== 0. THEME HARMONY & ACOUSTIC PILL ====================
  const themeChips = document.querySelectorAll('[data-set-theme]');
  const redrawHooks = [];
  themeChips.forEach((chip, i) => {
    chip.addEventListener('click', () => {
      document.documentElement.setAttribute('data-theme', chip.dataset.setTheme);
      themeChips.forEach((c) => c.classList.toggle('active', c === chip));
      chime(i);
      requestAnimationFrame(() => redrawHooks.forEach((fn) => fn()));
    });
  });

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

  // ==================== 1. KOKICHI SUGIHARA AMBIGUOUS CYLINDER ====================
  (() => {
    const canvas = document.getElementById('canvas-sugihara');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rotInput = document.getElementById('sug-rot');
    const tiltInput = document.getElementById('sug-tilt');
    const readout = document.getElementById('sugihara-readout');
    const btnFlip = document.getElementById('sug-flip');
    const btnMirror = document.getElementById('sug-mirror');
    const btnAuto = document.getElementById('sug-auto');

    let yaw = 0;       // degrees 0..360
    let tilt = 45;     // degrees 28..88 (45 = sweet spot)
    let mirror = false;
    let autoSpin = false;
    let targetYaw = null;

    // Exact Sugihara curve: front (0 deg) -> Circle, back (180 deg) -> Square
    const N = 120;
    function curvePoint(t) {
      // Circle of radius R=1
      const cx = Math.cos(t);
      const cy = Math.sin(t);
      // Rounded square (superellipse n=10) aligned at 45 deg or axis-aligned
      const sx = Math.sign(cx) * Math.pow(Math.abs(cx), 0.22) * 0.92;
      const sy = Math.sign(cy) * Math.pow(Math.abs(cy), 0.22) * 0.92;
      // Average X, average Y, height Z = half-difference in Y
      const x = 0.5 * (cx + sx);
      const y = 0.5 * (cy + sy);
      const z = 0.5 * (cy - sy);
      return { x, y, z };
    }

    function project(pt, yawRad, tiltRad, cx, cy, scale) {
      // Rotate around Z by yaw
      const rx = pt.x * Math.cos(yawRad) - pt.y * Math.sin(yawRad);
      const ry = pt.x * Math.sin(yawRad) + pt.y * Math.cos(yawRad);
      const rz = pt.z;
      // Tilt camera around X (looking from -Y toward origin, tilted down by tiltRad)
      const py = ry * Math.sin(tiltRad) + rz * Math.cos(tiltRad);
      const depth = ry * Math.cos(tiltRad) - rz * Math.sin(tiltRad);
      return { x: cx + rx * scale, y: cy - py * scale, depth };
    }

    function drawCylinder(cx, cy, scale, yawDeg, tiltDeg, label) {
      const yawRad = (yawDeg * Math.PI) / 180;
      const tiltRad = (tiltDeg * Math.PI) / 180;
      const wallH = 1.25;
      const topPts = [];
      const botPts = [];
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * Math.PI * 2;
        const p = curvePoint(t);
        topPts.push(project({ x: p.x, y: p.y, z: p.z }, yawRad, tiltRad, cx, cy, scale));
        botPts.push(project({ x: p.x, y: p.y, z: p.z - wallH }, yawRad, tiltRad, cx, cy, scale));
      }

      const ink = cssVar('--canvas-ink') || '#f2efe9';
      const accent = cssVar('--accent') || '#e84a27';
      const accent2 = cssVar('--accent-2') || '#2b5ec4';

      // Draw cylinder body quads sorted back-to-front by average depth
      const quads = [];
      for (let i = 0; i < N; i++) {
        const d = (topPts[i].depth + topPts[i + 1].depth) * 0.5;
        quads.push({ i, d });
      }
      quads.sort((a, b) => a.d - b.d);

      for (const q of quads) {
        const i = q.i;
        const shade = q.d > 0 ? 0.16 : 0.32;
        ctx.beginPath();
        ctx.moveTo(topPts[i].x, topPts[i].y);
        ctx.lineTo(topPts[i + 1].x, topPts[i + 1].y);
        ctx.lineTo(botPts[i + 1].x, botPts[i + 1].y);
        ctx.lineTo(botPts[i].x, botPts[i].y);
        ctx.closePath();
        ctx.fillStyle = q.d > 0
          ? `rgba(255,255,255,${shade})`
          : `rgba(180,190,210,${shade * 0.65})`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      // Draw bold glowing top rim (the optical illusion contour!)
      ctx.beginPath();
      topPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      const normYaw = ((yawDeg % 360) + 360) % 360;
      const isSq = Math.abs(normYaw - 180) < 28;
      const isCi = normYaw < 28 || normYaw > 332;
      ctx.strokeStyle = isSq ? accent : (isCi ? accent2 : ink);
      ctx.lineWidth = 3.2;
      ctx.stroke();

      if (label) {
        ctx.fillStyle = 'rgba(242,239,233,0.72)';
        ctx.font = '500 11px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, cx, cy + scale * 1.48);
      }
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = cssVar('--stage-bg') || '#101318';
      ctx.fillRect(0, 0, w, h);

      // Subtle floor grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      if (mirror) {
        // Mirror divider line
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(w / 2, 24); ctx.lineTo(w / 2, h - 36); ctx.stroke();
        ctx.setLineDash([]);
        drawCylinder(w * 0.27, h * 0.44, 78, yaw, tilt, 'DIRECT VIEW');
        drawCylinder(w * 0.73, h * 0.44, 78, (yaw + 180) % 360, tilt, 'MIRROR REFLECTION (180°)');
      } else {
        drawCylinder(w * 0.5, h * 0.43, 102, yaw, tilt, '');
      }

      const ny = Math.round(((yaw % 360) + 360) % 360);
      if (tilt > 66) {
        readout.textContent = `ILLUSION BROKEN (${tilt}° TOP VIEW)`;
      } else if (mirror) {
        readout.textContent = 'MIRROR: CIRCLE + SQUARE AT ONCE';
      } else if (ny < 22 || ny > 338) {
        readout.textContent = `VIEW: CIRCLE (${ny}°)`;
      } else if (Math.abs(ny - 180) < 22) {
        readout.textContent = `VIEW: SQUARE (${ny}°)`;
      } else {
        readout.textContent = `MORPHING (${ny}°)`;
      }
    }

    rotInput.addEventListener('input', () => {
      autoSpin = false; btnAuto.classList.remove('active');
      yaw = Number(rotInput.value);
      draw();
    });
    tiltInput.addEventListener('input', () => {
      tilt = Number(tiltInput.value);
      draw();
    });
    btnFlip.addEventListener('click', () => {
      autoSpin = false; btnAuto.classList.remove('active');
      targetYaw = (Math.round(yaw / 180) * 180 + 180) % 360;
      if (targetYaw === Math.round(yaw)) targetYaw = (yaw + 180) % 360;
      chime(2);
    });
    btnMirror.addEventListener('click', () => {
      mirror = !mirror;
      btnMirror.classList.toggle('active', mirror);
      chime(4);
      draw();
    });
    btnAuto.addEventListener('click', () => {
      autoSpin = !autoSpin;
      btnAuto.classList.toggle('active', autoSpin);
    });

    // Pointer drag on canvas
    let dragging = false, lastX = 0;
    canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; autoSpin = false; btnAuto.classList.remove('active'); });
    window.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      yaw = (yaw + (e.clientX - lastX) * 0.7 + 360) % 360;
      lastX = e.clientX;
      rotInput.value = String(Math.round(yaw));
      draw();
    });

    function tick() {
      let dirty = false;
      if (autoSpin) {
        yaw = (yaw + 0.75) % 360;
        rotInput.value = String(Math.round(yaw));
        dirty = true;
      } else if (targetYaw !== null) {
        let diff = ((targetYaw - yaw + 540) % 360) - 180;
        if (Math.abs(diff) < 1.2) {
          yaw = targetYaw;
          targetYaw = null;
        } else {
          yaw = (yaw + diff * 0.12 + 360) % 360;
        }
        rotInput.value = String(Math.round(yaw));
        dirty = true;
      }
      if (dirty) draw();
      requestAnimationFrame(tick);
    }
    redrawHooks.push(draw);
    draw();
    requestAnimationFrame(tick);
  })();

  // ==================== 2. SHIGEO FUKUDA DUAL-PERSPECTIVE SHADOW ====================
  (() => {
    const canvas = document.getElementById('canvas-fukuda');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const angleInput = document.getElementById('fuk-angle');
    const readout = document.getElementById('fukuda-readout');
    const btnGear = document.getElementById('fuk-gear');
    const btnGuitar = document.getElementById('fuk-guitar');
    const btnRays = document.getElementById('fuk-rays');

    let angle = 0; // -60..60 (-45 = Gear, +45 = Guitar)
    let showRays = true;
    btnRays.classList.add('active');

    function drawGearSilhouette(cx, cy, r, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#050608';
      ctx.beginPath();
      const teeth = 10;
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2;
        const rad = i % 2 === 0 ? r : r * 0.76;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      // Center bore hole
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawGuitarSilhouette(cx, cy, scale, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#050608';
      // Lower bout
      ctx.beginPath(); ctx.ellipse(0, 46 * scale, 46 * scale, 38 * scale, 0, 0, Math.PI * 2); ctx.fill();
      // Upper bout
      ctx.beginPath(); ctx.ellipse(0, -4 * scale, 34 * scale, 29 * scale, 0, 0, Math.PI * 2); ctx.fill();
      // Waist bridge
      ctx.fillRect(-24 * scale, -6 * scale, 48 * scale, 40 * scale);
      // Neck
      ctx.fillRect(-7 * scale, -112 * scale, 14 * scale, 96 * scale);
      // Headstock
      ctx.beginPath();
      ctx.roundRect(-13 * scale, -138 * scale, 26 * scale, 30 * scale, 5);
      ctx.fill();
      // Soundhole cutout
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(0, 12 * scale, 13 * scale, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      const accent = cssVar('--accent') || '#e84a27';
      const accent2 = cssVar('--accent-2') || '#2b5ec4';

      // Lit studio wall gradient reacting to spotlight position
      const lightX = w * 0.5 + (angle / 60) * (w * 0.42);
      const grad = ctx.createRadialGradient(lightX, 50, 20, w * 0.5, h * 0.52, w * 0.72);
      grad.addColorStop(0, '#f4efe4');
      grad.addColorStop(0.55, '#d7cfc0');
      grad.addColorStop(1, '#8c867a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Floor plane
      ctx.fillStyle = 'rgba(18, 20, 24, 0.16)';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);

      // Compute shadow resolution scores
      const gearScore = Math.max(0, 1 - Math.abs(angle + 45) / 26);
      const guitarScore = Math.max(0, 1 - Math.abs(angle - 45) / 26);
      const shadowX = w * 0.5 - (angle / 60) * 125;
      const shadowY = h * 0.46;

      // Offscreen shadow layer so cutouts work cleanly
      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const octx = off.getContext('2d');

      // Abstract scattered shadow shards (fade out as either true silhouette snaps in)
      const chaosAlpha = Math.max(0.06, 1 - Math.max(gearScore, guitarScore) * 0.94);
      octx.save();
      octx.globalAlpha = chaosAlpha * 0.85;
      octx.fillStyle = '#0e1014';
      const shards = [
        [-42, -55, 22, 64, 0.4], [14, -44, 52, 16, -0.3], [-16, 4, 60, 20, 0.2],
        [24, 18, 24, 54, -0.5], [-52, 22, 42, 22, 0.6], [-4, -18, 28, 38, 0.1]
      ];
      shards.forEach(([sx, sy, sw, sh, rot], idx) => {
        const shift = (angle / 60) * (idx % 2 === 0 ? 18 : -16);
        octx.save();
        octx.translate(shadowX + sx + shift, shadowY + sy);
        octx.rotate(rot + angle * 0.012);
        octx.fillRect(-sw / 2, -sh / 2, sw, sh);
        octx.restore();
      });
      octx.restore();

      // Draw crisp Gear or Guitar shadow onto offscreen buffer
      if (gearScore > 0.02) {
        const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
        const tctx = tmp.getContext('2d');
        tctx.save();
        tctx.translate(shadowX, shadowY);
        tctx.fillStyle = '#0b0d11';
        tctx.beginPath();
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          const rad = i % 2 === 0 ? 78 : 59;
          i === 0 ? tctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad) : tctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        tctx.closePath(); tctx.fill();
        tctx.globalCompositeOperation = 'destination-out';
        tctx.beginPath(); tctx.arc(0, 0, 26, 0, Math.PI * 2); tctx.fill();
        tctx.restore();
        octx.save();
        octx.globalAlpha = gearScore * 0.92;
        octx.drawImage(tmp, 0, 0);
        octx.restore();
      }

      if (guitarScore > 0.02) {
        const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
        const tctx = tmp.getContext('2d');
        tctx.save();
        tctx.translate(shadowX, shadowY + 26);
        tctx.rotate(-0.2);
        tctx.fillStyle = '#0b0d11';
        tctx.beginPath(); tctx.ellipse(0, 38, 42, 34, 0, 0, Math.PI * 2); tctx.fill();
        tctx.beginPath(); tctx.ellipse(0, -6, 30, 25, 0, 0, Math.PI * 2); tctx.fill();
        tctx.fillRect(-20, -8, 40, 38);
        tctx.fillRect(-6, -106, 12, 92);
        tctx.beginPath(); tctx.roundRect(-12, -130, 24, 26, 4); tctx.fill();
        tctx.globalCompositeOperation = 'destination-out';
        tctx.beginPath(); tctx.arc(0, 10, 12, 0, Math.PI * 2); tctx.fill();
        tctx.restore();
        octx.save();
        octx.globalAlpha = guitarScore * 0.92;
        octx.drawImage(tmp, 0, 0);
        octx.restore();
      }

      ctx.drawImage(off, 0, 0);

      // Optional spotlight rays
      if (showRays) {
        ctx.save();
        ctx.strokeStyle = 'rgba(232, 74, 39, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(lightX, 26); ctx.lineTo(shadowX - 65, shadowY + 75);
        ctx.moveTo(lightX, 26); ctx.lineTo(shadowX + 65, shadowY - 75);
        ctx.stroke();
        ctx.restore();
      }

      // Spotlight lamp head
      ctx.save();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(lightX, 26, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();

      // Foreground abstract sculpture blocks on center pedestal
      const pedX = w * 0.5;
      const pedY = h * 0.78;
      ctx.fillStyle = '#1b1e24';
      ctx.fillRect(pedX - 38, pedY - 6, 76, 12);
      const blocks = [
        [-22, -74, 18, 56, accent],
        [-2, -98, 16, 80, '#22262e'],
        [14, -64, 20, 44, accent2],
        [-28, -42, 54, 14, '#2f343e'],
      ];
      blocks.forEach(([bx, by, bw, bh, col]) => {
        ctx.fillStyle = col;
        ctx.fillRect(pedX + bx, pedY + by, bw, bh);
      });

      if (gearScore > 0.72) {
        readout.textContent = 'SHADOW LOCKED: MECHANICAL GEAR';
      } else if (guitarScore > 0.72) {
        readout.textContent = 'SHADOW LOCKED: ACOUSTIC GUITAR';
      } else {
        readout.textContent = `LIGHT ${angle > 0 ? '+' : ''}${Math.round(angle)}° · ABSTRACT`;
      }
    }

    angleInput.addEventListener('input', () => { angle = Number(angleInput.value); draw(); });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      const rel = ((e.clientX - r.left) / r.width) * 2 - 1;
      angle = Math.max(-60, Math.min(60, rel * 60));
      angleInput.value = String(Math.round(angle));
      draw();
    });
    btnGear.addEventListener('click', () => { angle = -45; angleInput.value = '-45'; chime(1); draw(); });
    btnGuitar.addEventListener('click', () => { angle = 45; angleInput.value = '45'; chime(3); draw(); });
    btnRays.addEventListener('click', () => { showRays = !showRays; btnRays.classList.toggle('active', showRays); draw(); });

    redrawHooks.push(draw);
    draw();
  })();

  // ==================== 3. RUBIN'S FIGURE-GROUND REVERSAL ====================
  (() => {
    const canvas = document.getElementById('canvas-rubin');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const biasInput = document.getElementById('rubin-bias');
    const readout = document.getElementById('rubin-readout');
    const btnInvert = document.getElementById('rubin-invert');
    const btnPulse = document.getElementById('rubin-pulse');

    let bias = 0; // -100 (Faces) .. +100 (Vessel)
    let inverted = false;
    let pulsing = false;
    let t = 0;

    function traceVasePath(cx, cy, s) {
      // Classic Rubin Vase profile (symmetrical left/right -> two facing profiles in negative space!)
      ctx.beginPath();
      ctx.moveTo(cx - 108 * s, cy - 135 * s);
      ctx.lineTo(cx + 108 * s, cy - 135 * s);
      // Right profile (forehead -> nose -> lips -> chin -> neck -> base)
      ctx.bezierCurveTo(cx + 96 * s, cy - 108 * s, cx + 62 * s, cy - 92 * s, cx + 58 * s, cy - 66 * s);
      ctx.bezierCurveTo(cx + 55 * s, cy - 48 * s, cx + 82 * s, cy - 36 * s, cx + 44 * s, cy - 16 * s); // nose
      ctx.bezierCurveTo(cx + 62 * s, cy - 2 * s, cx + 56 * s, cy + 12 * s, cx + 42 * s, cy + 18 * s);   // upper lip
      ctx.bezierCurveTo(cx + 56 * s, cy + 28 * s, cx + 48 * s, cy + 44 * s, cx + 38 * s, cy + 50 * s);  // lower lip
      ctx.bezierCurveTo(cx + 56 * s, cy + 68 * s, cx + 50 * s, cy + 92 * s, cx + 28 * s, cy + 98 * s);  // chin
      ctx.bezierCurveTo(cx + 36 * s, cy + 116 * s, cx + 84 * s, cy + 120 * s, cx + 102 * s, cy + 135 * s); // base
      ctx.lineTo(cx - 102 * s, cy + 135 * s);
      // Left profile (mirror)
      ctx.bezierCurveTo(cx - 84 * s, cy + 120 * s, cx - 36 * s, cy + 116 * s, cx - 28 * s, cy + 98 * s);
      ctx.bezierCurveTo(cx - 50 * s, cy + 92 * s, cx - 56 * s, cy + 68 * s, cx - 38 * s, cy + 50 * s);
      ctx.bezierCurveTo(cx - 48 * s, cy + 44 * s, cx - 56 * s, cy + 28 * s, cx - 42 * s, cy + 18 * s);
      ctx.bezierCurveTo(cx - 56 * s, cy + 12 * s, cx - 62 * s, cy - 2 * s, cx - 44 * s, cy - 16 * s);
      ctx.bezierCurveTo(cx - 82 * s, cy - 36 * s, cx - 55 * s, cy - 48 * s, cx - 58 * s, cy - 66 * s);
      ctx.bezierCurveTo(cx - 62 * s, cy - 92 * s, cx - 96 * s, cy - 108 * s, cx - 108 * s, cy - 135 * s);
      ctx.closePath();
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      const dark = cssVar('--stage-bg') || '#101318';
      const light = cssVar('--canvas-ink') || '#f2efe9';
      const accent = cssVar('--accent') || '#e84a27';

      const bgCol = inverted ? light : dark;
      const fgCol = inverted ? dark : light;

      ctx.fillStyle = bgCol;
      ctx.fillRect(0, 0, w, h);

      // Subtle glow bias toward Faces (sides) vs Vessel (center)
      if (bias < -12) {
        const a = Math.min(0.28, (-bias / 100) * 0.28);
        ctx.fillStyle = accent;
        ctx.globalAlpha = a;
        ctx.fillRect(0, 0, w * 0.34, h);
        ctx.fillRect(w * 0.66, 0, w * 0.34, h);
        ctx.globalAlpha = 1;
      }

      ctx.save();
      traceVasePath(w * 0.5, h * 0.5, 1.15);
      ctx.fillStyle = fgCol;
      ctx.fill();

      if (bias > 12) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = (bias / 100) * 3.5;
        ctx.stroke();
      }
      ctx.restore();

      // Subtle eye-dot hints when biased heavily toward faces
      if (bias < -35) {
        ctx.save();
        ctx.fillStyle = accent;
        ctx.globalAlpha = ((-bias - 35) / 65) * 0.85;
        ctx.beginPath(); ctx.arc(w * 0.5 - 98, h * 0.5 - 52, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.5 + 98, h * 0.5 - 52, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (bias > 25) readout.textContent = 'PERCEIVING: SCULPTURAL VESSEL';
      else if (bias < -25) readout.textContent = 'PERCEIVING: TWO FACING PROFILES';
      else readout.textContent = 'FOCUS: BISTABLE EQUILIBRIUM';
    }

    biasInput.addEventListener('input', () => { pulsing = false; btnPulse.classList.remove('active'); bias = Number(biasInput.value); draw(); });
    canvas.addEventListener('click', () => { inverted = !inverted; chime(2); draw(); });
    canvas.addEventListener('pointermove', (e) => {
      if (pulsing) return;
      const r = canvas.getBoundingClientRect();
      const distFromCenter = Math.abs((e.clientX - r.left) / r.width - 0.5) * 2; // 0 center .. 1 edge
      bias = Math.round((0.5 - distFromCenter) * 180);
      bias = Math.max(-100, Math.min(100, bias));
      biasInput.value = String(bias);
      draw();
    });
    btnInvert.addEventListener('click', () => { inverted = !inverted; chime(3); draw(); });
    btnPulse.addEventListener('click', () => { pulsing = !pulsing; btnPulse.classList.toggle('active', pulsing); });

    function tick() {
      if (pulsing) {
        t += 0.03;
        bias = Math.round(Math.sin(t) * 90);
        biasInput.value = String(bias);
        draw();
      }
      requestAnimationFrame(tick);
    }
    redrawHooks.push(draw);
    draw();
    requestAnimationFrame(tick);
  })();

  // ==================== 4. NINE-DOT "OUTSIDE THE BOX" PUZZLE ====================
  (() => {
    const canvas = document.getElementById('canvas-dots');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const readout = document.getElementById('dots-readout');
    const btnReset = document.getElementById('dots-reset');
    const btnHint = document.getElementById('dots-hint');
    const btnSolve = document.getElementById('dots-solve');

    const spacing = 74;
    const ox = canvas.width / 2 - spacing;
    const oy = canvas.height / 2 - spacing;
    const dots = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        dots.push({ x: ox + c * spacing, y: oy + r * spacing });
      }
    }

    let pts = [];       // up to 5 vertices (= 4 connected lines)
    let hoverPt = null;
    let showHint = false;
    let animSol = false;
    let animProg = 0;

    // Classic 4-line outside-the-box solution vertices
    const solutionPts = [
      { x: ox + 0 * spacing, y: oy + 0 * spacing },
      { x: ox + 3 * spacing, y: oy + 0 * spacing }, // extends outside right!
      { x: ox + 0 * spacing, y: oy + 3 * spacing }, // extends outside bottom!
      { x: ox + 0 * spacing, y: oy + 0 * spacing },
      { x: ox + 2 * spacing, y: oy + 2 * spacing },
    ];

    function ptSegDist(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      if (len2 === 0) return Math.hypot(px - x1, py - y1);
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }

    function countHitDots(vertices) {
      let hit = new Set();
      for (let i = 0; i < vertices.length - 1; i++) {
        dots.forEach((d, idx) => {
          if (ptSegDist(d.x, d.y, vertices[i].x, vertices[i].y, vertices[i + 1].x, vertices[i + 1].y) < 16) {
            hit.add(idx);
          }
        });
      }
      return hit;
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      const bg = cssVar('--stage-bg') || '#101318';
      const ink = cssVar('--canvas-ink') || '#f2efe9';
      const accent = cssVar('--accent') || '#e84a27';
      const accent2 = cssVar('--accent-2') || '#2b5ec4';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle perceived "box"
      ctx.save();
      ctx.strokeStyle = showHint ? 'rgba(232,74,39,0.45)' : 'rgba(255,255,255,0.12)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(ox - 16, oy - 16, spacing * 2 + 32, spacing * 2 + 32);
      ctx.restore();

      if (showHint) {
        ctx.fillStyle = accent;
        ctx.font = '500 11px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('THIS BOUNDARY IS ONLY IN YOUR HEAD → DRAW PAST IT', w / 2, oy - 28);
      }

      // Compute active path
      let activeVerts = pts;
      if (animSol) {
        activeVerts = [];
        const segs = Math.min(4, Math.floor(animProg));
        const frac = animProg - segs;
        for (let i = 0; i <= segs; i++) activeVerts.push(solutionPts[i]);
        if (segs < 4) {
          const a = solutionPts[segs], b = solutionPts[segs + 1];
          activeVerts.push({ x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac });
        }
      }

      const hitSet = countHitDots(activeVerts);

      // Draw drawn segments
      if (activeVerts.length >= 2) {
        ctx.save();
        ctx.strokeStyle = hitSet.size === 9 ? accent2 : accent;
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        activeVerts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.restore();
      }

      // Rubber-band preview line
      if (!animSol && pts.length > 0 && pts.length < 5 && hoverPt) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.32)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.lineTo(hoverPt.x, hoverPt.y);
        ctx.stroke();
        ctx.restore();
      }

      // Draw 9 dots
      dots.forEach((d, idx) => {
        const isHit = hitSet.has(idx);
        ctx.beginPath();
        ctx.arc(d.x, d.y, isHit ? 10 : 8, 0, Math.PI * 2);
        ctx.fillStyle = isHit ? (hitSet.size === 9 ? accent2 : accent) : ink;
        ctx.fill();
      });

      const linesUsed = Math.max(0, activeVerts.length - 1);
      if (hitSet.size === 9) {
        readout.textContent = 'AHA! ALL 9 DOTS CONNECTED OUTSIDE THE BOX';
      } else {
        readout.textContent = `${hitSet.size} / 9 DOTS · ${Math.max(0, 4 - linesUsed)} LINES LEFT`;
      }
    }

    function canvasPos(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height,
      };
    }

    canvas.addEventListener('pointermove', (e) => {
      hoverPt = canvasPos(e);
      if (!animSol && pts.length > 0 && pts.length < 5) draw();
    });
    canvas.addEventListener('click', (e) => {
      if (animSol) { animSol = false; pts = []; }
      if (pts.length >= 5) pts = [];
      const p = canvasPos(e);
      // Snap gently to nearby dot if close
      for (const d of dots) {
        if (Math.hypot(p.x - d.x, p.y - d.y) < 18) { p.x = d.x; p.y = d.y; break; }
      }
      pts.push(p);
      const hits = countHitDots(pts).size;
      chime(hits === 9 ? 5 : pts.length);
      draw();
    });

    btnReset.addEventListener('click', () => { animSol = false; pts = []; draw(); });
    btnHint.addEventListener('click', () => { showHint = !showHint; btnHint.classList.toggle('active', showHint); draw(); });
    btnSolve.addEventListener('click', () => { animSol = true; animProg = 0; showHint = true; btnHint.classList.add('active'); chime(0); });

    function tick() {
      if (animSol) {
        animProg = Math.min(4, animProg + 0.045);
        draw();
        if (animProg >= 4) {
          animSol = false;
          pts = solutionPts.slice();
          chime(5);
          draw();
        }
      }
      requestAnimationFrame(tick);
    }
    redrawHooks.push(draw);
    draw();
    requestAnimationFrame(tick);
  })();

  // ==================== 5. SHEPARD'S TABLES & ADELSON CHECKER-SHADOW ====================
  (() => {
    const canvas = document.getElementById('canvas-bias');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const proofInput = document.getElementById('bias-proof');
    const readout = document.getElementById('bias-readout');
    const descEl = document.getElementById('bias-desc');
    const modeBtns = document.querySelectorAll('[data-bias-mode]');
    const btnAuto = document.getElementById('bias-animate');

    let mode = 'shepard';
    let proof = 0; // 0..100
    let autoDir = 0;

    function drawPoly(pts, fill, stroke, lw = 2) {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }

    function drawShepard(t) {
      const w = canvas.width, h = canvas.height;
      const accent = cssVar('--accent') || '#e84a27';
      const accent2 = cssVar('--accent-2') || '#2b5ec4';
      const ink = cssVar('--canvas-ink') || '#f2efe9';

      // Table 1 (Left — looks long & narrow): Parallelogram P1
      // Base vectors v1=(92, -52), v2=(54, 48) -> identical shape when rotated!
      const p1 = [[102, 162], [202, 108], [268, 166], [168, 220]];
      // Table 2 (Right — looks short & wide): Exact congruent parallelogram rotated by -58 deg!
      const rotDeg = -58;
      const rad = (rotDeg * Math.PI) / 180;
      const c1 = [185, 164];
      const c2 = [455, 168];
      const p2 = p1.map(([x, y]) => {
        const dx = x - c1[0], dy = y - c1[1];
        return [
          c2[0] + dx * Math.cos(rad) - dy * Math.sin(rad),
          c2[1] + dx * Math.sin(rad) + dy * Math.cos(rad),
        ];
      });

      // Draw legs for both tables (perspective cue that tricks the brain!)
      const drawTable = (pts, col) => {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 4;
        [0, 2, 3].forEach((idx) => {
          ctx.beginPath();
          ctx.moveTo(pts[idx][0], pts[idx][1] + 6);
          ctx.lineTo(pts[idx][0], pts[idx][1] + 108);
          ctx.stroke();
        });
        // Thickness apron
        const thick = pts.map(([x, y]) => [x, y + 10]);
        drawPoly([pts[0], pts[3], thick[3], thick[0]], 'rgba(255,255,255,0.16)');
        drawPoly([pts[3], pts[2], thick[2], thick[3]], 'rgba(255,255,255,0.24)');
        drawPoly(pts, col, ink, 2);
      };

      drawTable(p1, accent2);
      drawTable(p2, accent2);

      // Moving proof overlay: lifts P1, rotates & translates directly onto P2!
      if (t > 0.01) {
        const cx = c1[0] + (c2[0] - c1[0]) * t;
        const cy = c1[1] + (c2[1] - c1[1]) * t - Math.sin(t * Math.PI) * 34;
        const curRad = rad * t;
        const moved = p1.map(([x, y]) => {
          const dx = x - c1[0], dy = y - c1[1];
          return [
            cx + dx * Math.cos(curRad) - dy * Math.sin(curRad),
            cy + dx * Math.sin(curRad) + dy * Math.cos(curRad),
          ];
        });
        ctx.save();
        ctx.globalAlpha = 0.85;
        drawPoly(moved, accent, '#ffffff', 2.5);
        ctx.restore();
      }

      readout.textContent = t > 0.96 ? '100% IDENTICAL GEOMETRY!' : `PROOF: ${Math.round(t * 100)}%`;
    }

    function drawChecker(t) {
      const w = canvas.width, h = canvas.height;
      const accent = cssVar('--accent') || '#e84a27';
      const accent2 = cssVar('--accent-2') || '#2b5ec4';

      // Draw a 5x5 isometric-ish checkerboard
      const cols = 5, rows = 5;
      const ox = w * 0.5, oy = 76;
      const tw = 56, th = 28;
      const SAME_HEX = '#787878'; // Exact identical RGB for Tile A and Tile B!

      function tileCorners(r, c) {
        const x = ox + (c - r) * tw;
        const y = oy + (c + r) * th;
        return [[x, y], [x + tw, y + th], [x, y + th * 2], [x - tw, y + th]];
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const isDark = (r + c) % 2 === 0;
          // Shadow falls across lower-right region (r >= 2 && c >= 1)
          const inShadow = (r >= 2 && c >= 1 && r <= 4 && c <= 3);
          let fill;
          if (r === 1 && c === 1) fill = SAME_HEX;          // Tile A (dark square in light)
          else if (r === 3 && c === 2) fill = SAME_HEX;     // Tile B (light square in shadow!)
          else if (inShadow) fill = isDark ? '#3a3c40' : '#787878';
          else fill = isDark ? '#787878' : '#e4e1d8';

          drawPoly(tileCorners(r, c), fill, 'rgba(0,0,0,0.12)', 1);
        }
      }

      // Cylinder casting the shadow (on tile r=1, c=3)
      const cylPos = tileCorners(1, 3)[0];
      ctx.save();
      const grad = ctx.createLinearGradient(cylPos[0] - 32, 0, cylPos[0] + 32, 0);
      grad.addColorStop(0, '#1f4d3a');
      grad.addColorStop(0.5, '#5ca382');
      grad.addColorStop(1, '#193b2c');
      ctx.fillStyle = grad;
      ctx.fillRect(cylPos[0] - 32, cylPos[1] - 78, 64, 102);
      ctx.beginPath(); ctx.ellipse(cylPos[0], cylPos[1] + 24, 32, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7ac2a0';
      ctx.beginPath(); ctx.ellipse(cylPos[0], cylPos[1] - 78, 32, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Labels A and B
      const aC = tileCorners(1, 1);
      const bC = tileCorners(3, 2);
      const aMid = [aC[0][0], aC[0][1] + th];
      const bMid = [bC[0][0], bC[0][1] + th];
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px "Geist Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('A', aMid[0], aMid[1] + 5);
      ctx.fillText('B', bMid[0], bMid[1] + 5);

      // Isolation Proof Bars: solid #787878 ribbon connecting A to B!
      if (t > 0.01) {
        const ex = aMid[0] + (bMid[0] - aMid[0]) * t;
        const ey = aMid[1] + (bMid[1] - aMid[1]) * t;
        ctx.save();
        ctx.strokeStyle = SAME_HEX;
        ctx.lineWidth = 26;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(aMid[0] - 16, aMid[1]);
        ctx.lineTo(ex - 16, ey);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(aMid[0] + 16, aMid[1]);
        ctx.lineTo(ex + 16, ey);
        ctx.stroke();
        ctx.restore();
      }

      readout.textContent = t > 0.94 ? 'BOTH A & B ARE EXACTLY #787878!' : `ISOLATION BRIDGE: ${Math.round(t * 100)}%`;
    }

    function draw() {
      ctx.fillStyle = cssVar('--stage-bg') || '#101318';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const t = proof / 100;
      if (mode === 'shepard') drawShepard(t);
      else drawChecker(t);
    }

    proofInput.addEventListener('input', () => { autoDir = 0; proof = Number(proofInput.value); draw(); });
    modeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        mode = b.dataset.biasMode;
        modeBtns.forEach((x) => x.classList.toggle('active', x === b));
        proof = 0; proofInput.value = '0'; autoDir = 0;
        descEl.innerHTML = mode === 'shepard'
          ? 'Two tabletops that look completely different in proportion — drag <strong>Prove Identical</strong> to lift one tabletop onto the other and watch your eyes get tricked.'
          : 'Tile <strong>A</strong> and Tile <strong>B</strong> look like dark grey vs. bright white — drag <strong>Prove Identical</strong> to extend a solid bridge proving both are the exact same <code>#787878</code>.';
        chime(2);
        draw();
      });
    });
    btnAuto.addEventListener('click', () => {
      autoDir = proof > 50 ? -1 : 1;
      chime(3);
    });

    function tick() {
      if (autoDir !== 0) {
        proof = Math.max(0, Math.min(100, proof + autoDir * 1.6));
        proofInput.value = String(Math.round(proof));
        draw();
        if (proof === 0 || proof === 100) autoDir = 0;
      }
      requestAnimationFrame(tick);
    }
    redrawHooks.push(draw);
    draw();
    requestAnimationFrame(tick);
  })();

  // ==================== 6. KANIZSA ILLUSORY CONTOURS ====================
  (() => {
    const canvas = document.getElementById('canvas-kanizsa');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const angleInput = document.getElementById('kan-angle');
    const readout = document.getElementById('kan-readout');
    const shapeBtns = document.querySelectorAll('[data-kan-shape]');
    const btnOutline = document.getElementById('kan-outline');

    let rot = 0; // 0 = perfect illusory shape
    let shape = 'square';
    let showCheck = false;

    function drawPacman(x, y, r, startAngle, mouthRad, color) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, startAngle + mouthRad / 2, startAngle + Math.PI * 2 - mouthRad / 2);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      const bg = cssVar('--canvas-ink') || '#f2efe9'; // High-key paper makes illusory whiteness pop!
      const fg = cssVar('--stage-bg') || '#101318';
      const accent = cssVar('--accent') || '#e84a27';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2, cy = h / 2;
      const rotRad = (rot * Math.PI) / 180;

      if (shape === 'square') {
        const half = 88;
        const corners = [
          [cx - half, cy - half, Math.PI * 0.25],
          [cx + half, cy - half, Math.PI * 0.75],
          [cx + half, cy + half, Math.PI * 1.25],
          [cx - half, cy + half, Math.PI * 1.75],
        ];
        corners.forEach(([x, y, baseA]) => drawPacman(x, y, 42, baseA + rotRad, Math.PI * 0.5, fg));

        if (showCheck) {
          ctx.save();
          ctx.strokeStyle = accent;
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cx - half, cy - half, half * 2, half * 2);
          ctx.fillStyle = accent;
          ctx.font = '500 11px "Geist Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('ZERO PIXELS DRAWN INSIDE THIS SQUARE', cx, cy + 4);
          ctx.restore();
        }
      } else {
        // Classic Kanizsa Triangle
        const R = 108;
        const verts = [0, 1, 2].map((i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
          return [cx + Math.cos(a) * R, cy + Math.sin(a) * R + 16, a + Math.PI];
        });
        // Inverted outlined triangle behind
        ctx.save();
        ctx.strokeStyle = fg;
        ctx.lineWidth = 4;
        ctx.beginPath();
        [0, 1, 2].forEach((i) => {
          const a = Math.PI / 2 + (i * 2 * Math.PI) / 3;
          const px = cx + Math.cos(a) * (R * 0.92);
          const py = cy + Math.sin(a) * (R * 0.92) + 16;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.stroke();
        // Mask out inner upright triangle with exact bg color (only when aligned!)
        if (rot < 18) {
          ctx.beginPath();
          verts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
          ctx.closePath();
          ctx.fillStyle = bg;
          ctx.fill();
        }
        ctx.restore();

        verts.forEach(([x, y, baseA]) => drawPacman(x, y, 40, baseA + rotRad, Math.PI / 3, fg));
        if (showCheck) {
          ctx.save();
          ctx.strokeStyle = accent;
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          verts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
      }

      const strength = Math.max(0, Math.round((1 - Math.min(rot, 40) / 40) * 100));
      readout.textContent = strength > 80 ? `PHANTOM SHAPE: ${strength}%` : `CLOSURE BROKEN (${rot}°)`;
    }

    angleInput.addEventListener('input', () => { rot = Number(angleInput.value); draw(); });
    shapeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        shape = b.dataset.kanShape;
        shapeBtns.forEach((x) => x.classList.toggle('active', x === b));
        chime(1);
        draw();
      });
    });
    btnOutline.addEventListener('click', () => { showCheck = !showCheck; btnOutline.classList.toggle('active', showCheck); draw(); });
    redrawHooks.push(draw);
    draw();
  })();

  // ==================== 7. MOIRE SCANIMATION (BARRIER-GRID) ====================
  (() => {
    const canvas = document.getElementById('canvas-moire');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const posInput = document.getElementById('moire-pos');
    const readout = document.getElementById('moire-readout');
    const modeBtns = document.querySelectorAll('[data-moire-mode]');
    const btnAuto = document.getElementById('moire-auto');

    const FRAMES = 6;
    const SLIT_W = 2;
    const PITCH = FRAMES * SLIT_W; // 12px period
    let mode = 'gear';
    let offsetPx = 42;
    let autoGlide = true;
    btnAuto.classList.add('active');

    // Pre-render the interlaced base image onto an offscreen canvas
    const baseCanvas = document.createElement('canvas');
    baseCanvas.width = canvas.width;
    baseCanvas.height = canvas.height;

    function buildInterlacedBase() {
      const w = baseCanvas.width, h = baseCanvas.height;
      const bctx = baseCanvas.getContext('2d');
      const paper = cssVar('--canvas-ink') || '#f2efe9';
      const dark = cssVar('--stage-bg') || '#101318';
      const accent = cssVar('--accent') || '#e84a27';

      bctx.fillStyle = paper;
      bctx.fillRect(0, 0, w, h);

      // Render each animation frame and slice into vertical slits
      const frameCanvas = document.createElement('canvas');
      frameCanvas.width = w; frameCanvas.height = h;
      const fctx = frameCanvas.getContext('2d');

      for (let f = 0; f < FRAMES; f++) {
        fctx.clearRect(0, 0, w, h);
        const phase = (f / FRAMES) * Math.PI * 2;
        if (mode === 'gear') {
          fctx.save();
          fctx.translate(w / 2, h / 2);
          fctx.rotate(phase / 10);
          fctx.fillStyle = dark;
          fctx.beginPath();
          const teeth = 10;
          for (let i = 0; i < teeth * 2; i++) {
            const a = (i / (teeth * 2)) * Math.PI * 2;
            const r = i % 2 === 0 ? 128 : 96;
            i === 0 ? fctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : fctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          fctx.closePath(); fctx.fill();
          fctx.globalCompositeOperation = 'destination-out';
          fctx.beginPath(); fctx.arc(0, 0, 44, 0, Math.PI * 2); fctx.fill();
          // Spokes
          fctx.globalCompositeOperation = 'source-over';
          fctx.fillStyle = accent;
          for (let s = 0; s < 4; s++) {
            fctx.save(); fctx.rotate((s * Math.PI) / 2);
            fctx.fillRect(-7, -44, 14, 88);
            fctx.restore();
          }
          fctx.restore();
        } else {
          // Acoustic vibrating strings wave!
          fctx.save();
          fctx.strokeStyle = dark;
          fctx.lineWidth = 10;
          for (let s = 0; s < 4; s++) {
            const y0 = 96 + s * 62;
            const amp = 28 * Math.sin(phase + s * 0.9);
            fctx.beginPath();
            fctx.moveTo(50, y0);
            fctx.quadraticCurveTo(w / 2, y0 + amp * 2.1, w - 50, y0);
            fctx.strokeStyle = s === 1 ? accent : dark;
            fctx.stroke();
          }
          fctx.restore();
        }

        // Copy only columns belonging to frame `f`
        for (let x = f * SLIT_W; x < w; x += PITCH) {
          bctx.drawImage(frameCanvas, x, 0, SLIT_W, h, x, 0, SLIT_W, h);
        }
      }
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.drawImage(baseCanvas, 0, 0);

      // Draw sliding black barrier film over the middle 74% (so user sees raw static stripes on the sides!)
      const filmW = w * 0.72;
      const filmX = (offsetPx % (w - filmW + 140)) - 70;
      const barStart = Math.max(0, filmX);
      const barEnd = Math.min(w, filmX + filmW);

      ctx.save();
      ctx.fillStyle = 'rgba(10, 12, 16, 0.96)';
      const shift = offsetPx % PITCH;
      for (let x = Math.floor(barStart / PITCH) * PITCH + shift; x < barEnd; x += PITCH) {
        ctx.fillRect(x, 18, PITCH - SLIT_W, h - 36);
      }
      // Subtle acetate frame outline
      ctx.strokeStyle = cssVar('--accent') || '#e84a27';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barStart, 18, barEnd - barStart, h - 36);
      ctx.restore();

      readout.textContent = mode === 'gear' ? 'OPTICAL MOTION: SPINNING GEAR' : 'OPTICAL MOTION: ACOUSTIC WAVE';
    }

    posInput.addEventListener('input', () => {
      autoGlide = false; btnAuto.classList.remove('active');
      offsetPx = (Number(posInput.value) / 100) * 180;
      draw();
    });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      const rel = (e.clientX - r.left) / r.width;
      autoGlide = false; btnAuto.classList.remove('active');
      offsetPx = rel * 180;
      posInput.value = String(Math.round(rel * 100));
      draw();
    });
    modeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        mode = b.dataset.moireMode;
        modeBtns.forEach((x) => x.classList.toggle('active', x === b));
        buildInterlacedBase();
        chime(3);
        draw();
      });
    });
    btnAuto.addEventListener('click', () => { autoGlide = !autoGlide; btnAuto.classList.toggle('active', autoGlide); });

    function tick() {
      if (autoGlide) {
        offsetPx = (offsetPx + 0.45) % 180;
        posInput.value = String(Math.round((offsetPx / 180) * 100));
        draw();
      }
      requestAnimationFrame(tick);
    }

    redrawHooks.push(() => { buildInterlacedBase(); draw(); });
    buildInterlacedBase();
    draw();
    requestAnimationFrame(tick);
  })();

  // ==================== 8. IMPOSSIBLE PENROSE + REBEL LATERAL BUTTON ====================
  (() => {
    const canvas = document.getElementById('canvas-penrose');
    const penRange = document.getElementById('pen-break');
    const penToggle = document.getElementById('pen-toggle');
    const readout = document.getElementById('penrose-readout');

    if (canvas) {
      const ctx = canvas.getContext('2d');
      let brk = 0; // 0..100

      function drawPenrose() {
        const w = canvas.width, h = canvas.height;
        const bg = cssVar('--stage-bg') || '#101318';
        const ink = cssVar('--canvas-ink') || '#f2efe9';
        const accent = cssVar('--accent') || '#e84a27';
        const accent2 = cssVar('--accent-2') || '#2b5ec4';

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const cx = w / 2, cy = h / 2 + 12;
        const t = brk / 100;
        const gap = t * 44; // Physical separation that breaks the impossible illusion!

        // 3 interlocking Penrose beams (at t=0 they form an impossible loop; at t>0 the hidden break separates!)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 1.5;

        // Beam 1 (Bottom horizontal)
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.moveTo(-112, 76); ctx.lineTo(112, 76); ctx.lineTo(94, 46); ctx.lineTo(-76, 46);
        ctx.lineTo(18, -112); ctx.lineTo(-16, -112);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Beam 2 (Left ascending -> top apex)
        ctx.fillStyle = accent2;
        ctx.beginPath();
        ctx.moveTo(-112, 76); ctx.lineTo(-16, -112); ctx.lineTo(18, -112); ctx.lineTo(-56, 30);
        ctx.lineTo(76, 30); ctx.lineTo(94, 46); ctx.lineTo(-76, 46);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Beam 3 (Right descending — slides outward by `gap` to expose the trick!)
        ctx.save();
        ctx.translate(gap * 0.9, -gap * 0.55);
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(18, -112); ctx.lineTo(112, 76); ctx.lineTo(76, 76); ctx.lineTo(0, -76);
        ctx.lineTo(-42, 6); ctx.lineTo(-56, 30); ctx.lineTo(0, -112);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();

        if (t > 0.25) {
          ctx.fillStyle = ink;
          ctx.font = '500 11px "Geist Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('← HIDDEN 3D GAP EXPOSED', 0, 128);
        }
        ctx.restore();

        readout.textContent = t > 0.3 ? 'PARADOX BROKEN · GAP REVEALED' : 'PARADOX LOCKED';
      }

      penRange.addEventListener('input', () => { brk = Number(penRange.value); drawPenrose(); });
      penToggle.addEventListener('click', () => {
        brk = brk > 50 ? 0 : 100;
        penRange.value = String(brk);
        chime(2);
        drawPenrose();
      });
      redrawHooks.push(drawPenrose);
      drawPenrose();
    }

    // 8B. Rebel Lateral Button
    const zone = document.getElementById('rebel-zone');
    const btn = document.getElementById('rebel-btn');
    const status = document.getElementById('rebel-status');
    const freezeBtn = document.getElementById('rebel-freeze');
    const resetBtn = document.getElementById('rebel-reset');
    if (zone && btn) {
      let magnetMode = false;
      let solved = false;
      let bx = 50, by = 50; // percentage

      zone.addEventListener('pointermove', (e) => {
        if (solved) return;
        const r = zone.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width) * 100;
        const my = ((e.clientY - r.top) / r.height) * 100;
        const dist = Math.hypot(mx - bx, my - by);

        if (magnetMode) {
          bx += (mx - bx) * 0.14;
          by += (my - by) * 0.14;
          btn.style.left = `${Math.max(18, Math.min(82, bx))}%`;
          btn.style.top = `${Math.max(24, Math.min(76, by))}%`;
        } else if (dist < 26) {
          // Dodge away!
          bx = mx > 50 ? 22 + Math.random() * 18 : 60 + Math.random() * 18;
          by = my > 50 ? 26 + Math.random() * 16 : 58 + Math.random() * 16;
          btn.style.left = `${bx}%`;
          btn.style.top = `${by}%`;
        }
      });

      btn.addEventListener('click', () => {
        solved = true;
        btn.classList.add('caught');
        btn.textContent = 'Lateral Win ✦';
        status.textContent = 'SOLVED · YOU CHANGED THE RULE INSTEAD OF CHASING';
        chime(5);
      });

      freezeBtn.addEventListener('click', () => {
        magnetMode = !magnetMode;
        freezeBtn.classList.toggle('active', magnetMode);
        status.textContent = magnetMode
          ? 'RULE FLIPPED: NOW IT MAGNETS TO YOU'
          : 'LINEAR APPROACH FAILS · THINK LATERALLY';
        chime(1);
      });

      resetBtn.addEventListener('click', () => {
        solved = false; magnetMode = false; bx = 50; by = 50;
        freezeBtn.classList.remove('active');
        btn.classList.remove('caught');
        btn.textContent = 'Catch Me';
        btn.style.left = '50%'; btn.style.top = '50%';
        status.textContent = 'LINEAR APPROACH FAILS · THINK LATERALLY';
      });
    }
  })();
})();
