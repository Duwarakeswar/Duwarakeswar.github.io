/**
 * Soulful Acoustic Guitar Engine & Spring-Physics String Interactions
 * Pure Web Audio API (Karplus-Strong nylon-string synthesis + warm studio reverb)
 * Zero external audio files, zero copyright risk, office-safe opt-in.
 */
(function (window) {
  'use strict';

  const CHORDS = {
    Dmaj9: [146.83, 220.00, 277.18, 329.63, 369.99, 440.00], // D3 A3 C#4 E4 F#4 A4
    Bm7:   [123.47, 185.00, 220.00, 293.66, 369.99, 440.00], // B2 F#3 A3 D4 F#4 A4
    Gmaj7: [196.00, 246.94, 293.66, 369.99, 493.88, 587.33], // G3 B3 D4 F#4 B4 D5
    Asus2: [110.00, 164.81, 220.00, 246.94, 329.63, 440.00], // A2 E3 A3 B3 E4 A4
    Em9:   [164.81, 246.94, 293.66, 369.99, 493.88, 587.33], // E3 B3 D4 F#4 B4 D5
  };

  const PROGRESSION = ['Dmaj9', 'Bm7', 'Gmaj7', 'Asus2'];
  const ARP_PATTERNS = [
    [0, 2, 3, 4, 3, 5, 4, 2],
    [0, 1, 3, 4, 2, 4, 5, 3],
  ];

  class GuitarEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.reverb = null;
      this.bufferCache = new Map();
      this.enabled = false;
      this.ambientOn = false;
      this.ducked = false;
      this.timer = null;
      this.step = 0;
      this.chordIdx = 0;
      this.activeChordName = 'Dmaj9';
      this.listeners = new Set();
    }

    onChange(fn) {
      this.listeners.add(fn);
    }

    emit() {
      this.listeners.forEach((fn) => fn({ enabled: this.enabled, ambientOn: this.ambientOn, chord: this.activeChordName }));
    }

    ensureContext() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.005;
        comp.release.value = 0.25;

        this.master = this.ctx.createGain();
        this.master.gain.value = 0.72;

        // Warm acoustic room reverb (procedural stereo impulse response)
        this.reverb = this.ctx.createConvolver();
        this.reverb.buffer = this.createRoomImpulse(2.4, 2.6);

        this.dryGain = this.ctx.createGain();
        this.dryGain.gain.value = 0.74;

        this.wetGain = this.ctx.createGain();
        this.wetGain.gain.value = 0.36;

        // Warm low-pass on reverb tail so it feels woody and lush
        const wetLP = this.ctx.createBiquadFilter();
        wetLP.type = 'lowpass';
        wetLP.frequency.value = 2100;

        this.dryGain.connect(this.master);
        this.wetGain.connect(this.reverb);
        this.reverb.connect(wetLP);
        wetLP.connect(this.master);

        this.master.connect(comp);
        comp.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return true;
    }

    createRoomImpulse(duration, decay) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * duration);
      const buf = this.ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const t = i / len;
          const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (sr * 0.015)));
          data[i] = (Math.random() * 2 - 1) * env;
        }
      }
      return buf;
    }

    /**
     * Synthesize a realistic warm nylon-string plucked note via Karplus-Strong algorithm
     */
    getStringBuffer(freq) {
      const key = freq.toFixed(2);
      if (this.bufferCache.has(key)) return this.bufferCache.get(key);

      const sr = this.ctx.sampleRate;
      const dur = 2.9;
      const len = Math.floor(sr * dur);
      const buf = this.ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);

      const period = Math.max(2, Math.round(sr / freq));
      const ring = new Float32Array(period);

      // Soft finger-pluck excitation (warm smoothed noise burst)
      let prev = 0;
      for (let i = 0; i < period; i++) {
        const white = Math.random() * 2 - 1;
        prev = 0.62 * prev + 0.38 * white;
        ring[i] = prev * Math.sin((Math.PI * i) / period);
      }

      // Lossy Karplus-Strong delay loop (nylon damping)
      const damping = freq > 350 ? 0.9942 : 0.9964;
      let idx = 0;
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const cur = ring[idx];
        const next = ring[(idx + 1) % period];
        const avg = 0.5 * (cur + next) * damping;
        // Soft body warmth smoothing
        lp = 0.18 * lp + 0.82 * avg;
        ring[idx] = lp;
        // Gentle attack & end fade
        const atk = Math.min(1, i / (sr * 0.004));
        const rel = i > len - sr * 0.25 ? (len - i) / (sr * 0.25) : 1;
        out[i] = cur * atk * rel;
        idx = (idx + 1) % period;
      }

      this.bufferCache.set(key, buf);
      return buf;
    }

    pluck(freq, velocity = 0.42, pan = 0) {
      if (!this.enabled) return;
      if (!this.ensureContext()) return;

      const src = this.ctx.createBufferSource();
      src.buffer = this.getStringBuffer(freq);

      // Warm wooden body EQ
      const body = this.ctx.createBiquadFilter();
      body.type = 'lowshelf';
      body.frequency.value = 240;
      body.gain.value = 3.5;

      const softLP = this.ctx.createBiquadFilter();
      softLP.type = 'lowpass';
      softLP.frequency.value = 2600 + velocity * 1400;

      const gain = this.ctx.createGain();
      gain.gain.value = Math.max(0.03, Math.min(0.85, velocity));

      src.connect(body);
      body.connect(softLP);
      softLP.connect(gain);

      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.6, Math.min(0.6, pan));
        gain.connect(panner);
        panner.connect(this.dryGain);
        panner.connect(this.wetGain);
      } else {
        gain.connect(this.dryGain);
        gain.connect(this.wetGain);
      }

      src.start();
    }

    pluckStringIndex(stringIdx, chordName, velocity = 0.42) {
      const notes = CHORDS[chordName || this.activeChordName] || CHORDS.Dmaj9;
      const freq = notes[stringIdx % notes.length];
      const pan = ((stringIdx / 5) - 0.5) * 0.7;
      this.pluck(freq, velocity, pan);
    }

    strumChord(chordName, direction = 1, velocity = 0.36) {
      if (!this.enabled) return;
      const notes = CHORDS[chordName || this.activeChordName] || CHORDS.Dmaj9;
      const order = direction >= 0 ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
      order.forEach((idx, k) => {
        setTimeout(() => {
          this.pluck(notes[idx], velocity * (0.9 + Math.random() * 0.18), ((idx / 5) - 0.5) * 0.6);
        }, k * 42 + Math.random() * 12);
      });
    }

    playUIChime(stepIdx = 0) {
      if (!this.enabled) return;
      const notes = CHORDS[this.activeChordName] || CHORDS.Dmaj9;
      const freq = notes[(stepIdx % 4) + 2];
      this.pluck(freq, 0.20, 0.1);
    }

    startAmbient() {
      this.enabled = true;
      if (!this.ensureContext()) return;
      if (this.ambientOn) return;
      this.ambientOn = true;
      this.emit();

      // Gentle opening strum
      this.strumChord(PROGRESSION[this.chordIdx], 1, 0.24);

      const scheduleNext = () => {
        if (!this.ambientOn) return;
        const chordName = PROGRESSION[this.chordIdx];
        this.activeChordName = chordName;
        const pattern = ARP_PATTERNS[this.chordIdx % ARP_PATTERNS.length];
        const noteIdx = pattern[this.step % pattern.length];
        const notes = CHORDS[chordName];
        const vel = (this.step % 4 === 0 ? 0.23 : 0.16) * (0.88 + Math.random() * 0.22);
        const pan = ((noteIdx / 5) - 0.5) * 0.55;
        this.pluck(notes[noteIdx], vel, pan);

        this.step++;
        if (this.step % 8 === 0) {
          this.chordIdx = (this.chordIdx + 1) % PROGRESSION.length;
        }
        // Soulful human rubato spacing (~460ms-540ms)
        const wait = 470 + Math.random() * 85;
        this.timer = setTimeout(scheduleNext, wait);
      };
      this.timer = setTimeout(scheduleNext, 900);
    }

    stopAmbient() {
      this.ambientOn = false;
      this.enabled = false;
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
        setTimeout(() => {
          if (!this.enabled && this.master && this.ctx) {
            this.master.gain.setValueAtTime(0.72, this.ctx.currentTime);
          }
        }, 420);
      }
      this.emit();
    }

    toggle() {
      if (this.enabled) {
        this.stopAmbient();
      } else {
        this.enabled = true;
        if (this.ensureContext() && this.master) {
          this.master.gain.setValueAtTime(0.72, this.ctx.currentTime);
        }
        this.startAmbient();
      }
    }

    duck(isDucked) {
      this.ducked = isDucked;
      if (!this.master || !this.ctx || !this.enabled) return;
      const target = isDucked ? 0.08 : 0.72;
      this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }

    setChord(name) {
      if (CHORDS[name]) {
        this.activeChordName = name;
        this.emit();
      }
    }
  }

  /**
   * Elastic Pluckable Guitar-String Dividers (Unseen-inspired spring physics)
   */
  function initElasticDividers(engine) {
    const dividers = document.querySelectorAll('.guitar-divider');
    dividers.forEach((wrap, dIdx) => {
      const canvas = wrap.querySelector('canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const noteIndex = parseInt(wrap.dataset.string || dIdx, 10) % 6;
      const isDark = wrap.dataset.theme === 'dark';

      let w = 0, h = 52, midY = 26;
      let ctrlX = 0, ctrlY = 26;
      let velY = 0, dispY = 0;
      let dragging = false;
      let lastPointerY = null;
      let raf = null;

      function resize() {
        const rect = wrap.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = rect.width;
        canvas.width = Math.max(1, Math.floor(w * dpr));
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctrlX = w * 0.5;
        draw();
      }

      function draw() {
        ctx.clearRect(0, 0, w, h);
        const energy = Math.min(1, Math.abs(dispY) / 16);
        ctx.beginPath();
        ctx.moveTo(0, midY);
        ctx.quadraticCurveTo(ctrlX, midY + dispY, w, midY);

        if (energy > 0.06) {
          ctx.strokeStyle = isDark
            ? `rgba(232, 134, 74, ${0.45 + energy * 0.55})`
            : `rgba(229, 103, 27, ${0.45 + energy * 0.55})`;
          ctx.lineWidth = 1.2 + energy * 1.1;
        } else {
          ctx.strokeStyle = isDark ? 'rgba(243, 239, 231, 0.22)' : 'rgba(36, 34, 32, 0.26)';
          ctx.lineWidth = 1;
        }
        ctx.stroke();
      }

      function animate() {
        if (!dragging) {
          const stiffness = 0.26;
          const damping = 0.86;
          const force = -stiffness * dispY;
          velY = (velY + force) * damping;
          dispY += velY;
          if (Math.abs(dispY) < 0.08 && Math.abs(velY) < 0.08) {
            dispY = 0;
            velY = 0;
            draw();
            raf = null;
            return;
          }
        }
        draw();
        raf = requestAnimationFrame(animate);
      }

      function triggerPluck(x, pushDir) {
        ctrlX = x;
        dispY = pushDir * 14;
        velY = pushDir * 3.5;
        if (!raf) raf = requestAnimationFrame(animate);
        engine.pluckStringIndex(noteIndex, null, 0.34);
      }

      wrap.addEventListener('pointermove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (lastPointerY !== null) {
          const crossed = (lastPointerY < midY && y >= midY) || (lastPointerY > midY && y <= midY);
          if (crossed) {
            triggerPluck(x, y >= midY ? 1 : -1);
          }
        }
        lastPointerY = y;
      });

      wrap.addEventListener('pointerleave', () => {
        lastPointerY = null;
      });

      wrap.addEventListener('click', (e) => {
        const rect = wrap.getBoundingClientRect();
        if (!engine.enabled) {
          engine.toggle();
        }
        triggerPluck(e.clientX - rect.left, 1);
      });

      window.addEventListener('resize', resize);
      resize();
    });
  }

  /**
   * Playable 6-String Acoustic Guitar Fretboard (About Section)
   */
  function initFretboard(engine) {
    const board = document.getElementById('guitar-fretboard');
    if (!board) return;
    const canvas = board.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const LABELS = ['E', 'A', 'D', 'G', 'B', 'e'];
    const THICKNESS = [2.4, 2.1, 1.8, 1.5, 1.25, 1.0];

    let w = 0, h = 196;
    const strings = Array.from({ length: 6 }, (_, i) => ({
      y: 26 + i * 28.5,
      disp: 0,
      vel: 0,
      cx: 200,
      glow: 0,
    }));

    let lastY = null;
    let raf = null;

    function resize() {
      const rect = board.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      strings.forEach((s) => { s.cx = w * 0.5; });
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      // Subtle vertical fret wires
      const frets = [0.16, 0.34, 0.52, 0.70, 0.86];
      ctx.strokeStyle = 'rgba(243, 239, 231, 0.10)';
      ctx.lineWidth = 1.5;
      frets.forEach((f) => {
        const fx = w * f;
        ctx.beginPath();
        ctx.moveTo(fx, 10);
        ctx.lineTo(fx, h - 10);
        ctx.stroke();
      });

      // Subtle pearl fret inlay dots
      ctx.fillStyle = 'rgba(243, 239, 231, 0.16)';
      [0.25, 0.61].forEach((f) => {
        ctx.beginPath();
        ctx.arc(w * f, h * 0.5, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw 6 bronze-wound strings
      strings.forEach((s, i) => {
        ctx.beginPath();
        ctx.moveTo(32, s.y);
        ctx.quadraticCurveTo(s.cx, s.y + s.disp, w - 16, s.y);

        const g = Math.min(1, s.glow);
        ctx.strokeStyle = g > 0.04
          ? `rgba(235, 134, 68, ${0.55 + g * 0.45})`
          : `rgba(218, 198, 168, ${0.42 + (5 - i) * 0.07})`;
        ctx.lineWidth = THICKNESS[i] + g * 0.7;
        ctx.stroke();

        // Tuning letter on left nut
        ctx.fillStyle = g > 0.1 ? '#E8864A' : 'rgba(243, 239, 231, 0.45)';
        ctx.font = '500 11px "Geist Mono", monospace';
        ctx.fillText(LABELS[i], 10, s.y + 4);
      });
    }

    function tick() {
      let moving = false;
      strings.forEach((s) => {
        const f = -0.27 * s.disp;
        s.vel = (s.vel + f) * 0.87;
        s.disp += s.vel;
        s.glow *= 0.92;
        if (Math.abs(s.disp) > 0.06 || Math.abs(s.vel) > 0.06 || s.glow > 0.02) {
          moving = true;
        } else {
          s.disp = 0; s.vel = 0; s.glow = 0;
        }
      });
      draw();
      raf = moving ? requestAnimationFrame(tick) : null;
    }

    function pluckIdx(i, x, dir) {
      const s = strings[i];
      if (!s) return;
      s.cx = Math.max(40, Math.min(w - 24, x));
      s.disp = dir * 11;
      s.vel = dir * 3;
      s.glow = 1.0;
      if (!raf) raf = requestAnimationFrame(tick);
      if (!engine.enabled) engine.toggle();
      engine.pluckStringIndex(i, engine.activeChordName, 0.40);
    }

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (lastY !== null) {
        strings.forEach((s, i) => {
          const crossed = (lastY < s.y && y >= s.y) || (lastY > s.y && y <= s.y);
          if (crossed) pluckIdx(i, x, y >= s.y ? 1 : -1);
        });
      }
      lastY = y;
    });

    canvas.addEventListener('pointerleave', () => { lastY = null; });

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      let nearest = 0, best = 999;
      strings.forEach((s, i) => {
        const d = Math.abs(s.y - y);
        if (d < best) { best = d; nearest = i; }
      });
      pluckIdx(nearest, x, 1);
    });

    // Chord buttons & Strum CTA
    document.querySelectorAll('[data-chord]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-chord]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const ch = btn.dataset.chord;
        engine.setChord(ch);
        if (!engine.enabled) engine.toggle();
        strings.forEach((_, i) => {
          setTimeout(() => pluckIdx(i, w * 0.55, 1), i * 48);
        });
      });
    });

    const strumBtn = document.getElementById('btn-strum');
    if (strumBtn) {
      strumBtn.addEventListener('click', () => {
        if (!engine.enabled) engine.toggle();
        strings.forEach((_, i) => {
          setTimeout(() => pluckIdx(i, w * (0.45 + i * 0.05), 1), i * 52);
        });
      });
    }

    window.addEventListener('resize', resize);
    resize();
  }

  window.GuitarEngine = new GuitarEngine();
  window.initGuitarInteractions = function () {
    initElasticDividers(window.GuitarEngine);
    initFretboard(window.GuitarEngine);
  };
})(window);
