/**
 * Motor de Efeitos Sonoros Reais de Laboratório (100% Offline — ElevenLabs Sound Effects + Web Audio API)
 * Decodifica os 14 MP3s reais de window.CIEC_SFX_B64 com fallback para HTMLAudioElement e síntese procedural.
 * Inclui controle de persistência (ciec_sfx_v1), throttling anti-saturação e
 * auto-ducking automático quando a narração do Prof. Leonardo Nunes está falando.
 */
(function () {
  const STORAGE_KEY = "ciec_sfx_v1";
  const AudioCtx = window.AudioContext || window.webkitAudioContext;

  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let enabled = loadEnabled();

  const decodedBuffers = Object.create(null);
  const decodingInFlight = Object.create(null);
  let preloadStarted = false;

  // Controladores de loops contínuos (buffer real com fallback procedural)
  const loopNodes = {
    pour: { src: null, gain: null, active: false, fallbackGain: null, fallbackFilter: null },
    boil: { src: null, gain: null, active: false },
    motor: { src: null, gain: null, active: false, osc1: null, osc2: null, fallbackGain: null }
  };

  const lastPlayed = Object.create(null);

  function loadEnabled() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return true;
      const parsed = JSON.parse(raw);
      return typeof parsed.enabled === "boolean" ? parsed.enabled : true;
    } catch (_) {
      return true;
    }
  }

  function saveEnabled() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled }));
    } catch (_) {}
  }

  function isVoicePlaying() {
    const el = window.__ciecAudioEl;
    return Boolean(el && !el.paused && !el.ended);
  }

  function targetMasterVolume() {
    if (!enabled) return 0;
    return isVoicePlaying() ? 0.22 : 0.72;
  }

  function syncMasterGain(immediate) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const vol = targetMasterVolume();
    masterGain.gain.cancelScheduledValues(now);
    if (immediate) {
      masterGain.gain.setValueAtTime(vol, now);
    } else {
      masterGain.gain.setTargetAtTime(vol, now, 0.04);
    }
  }

  function dataUriToArrayBuffer(dataUri) {
    const commaIdx = dataUri.indexOf(",");
    const b64 = commaIdx >= 0 ? dataUri.slice(commaIdx + 1) : dataUri;
    const binary = window.atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function decodeOneSample(audioCtx, key) {
    if (decodedBuffers[key] || decodingInFlight[key]) return;
    const map = window.CIEC_SFX_B64;
    if (!map || !map[key]) return;
    decodingInFlight[key] = true;
    try {
      const arrBuf = dataUriToArrayBuffer(map[key]);
      audioCtx.decodeAudioData(
        arrBuf,
        (decoded) => {
          decodedBuffers[key] = decoded;
          delete decodingInFlight[key];
        },
        () => {
          delete decodingInFlight[key];
        }
      );
    } catch (_) {
      delete decodingInFlight[key];
    }
  }

  function preloadAllSamples(audioCtx) {
    if (preloadStarted || !audioCtx || !window.CIEC_SFX_B64) return;
    preloadStarted = true;
    Object.keys(window.CIEC_SFX_B64).forEach((key) => {
      decodeOneSample(audioCtx, key);
    });
  }

  function ensureContext() {
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(targetMasterVolume(), ctx.currentTime);
        masterGain.connect(ctx.destination);
        noiseBuffer = createSoftNoiseBuffer(ctx);
      } catch (_) {
        ctx = null;
        return null;
      }
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    preloadAllSamples(ctx);
    syncMasterGain(false);
    return ctx;
  }

  function createSoftNoiseBuffer(audioCtx) {
    const sampleRate = audioCtx.sampleRate || 44100;
    const length = sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
    }
    return buffer;
  }

  function canTrigger(tag, minGapMs) {
    if (!enabled) return false;
    const nowMs = performance.now();
    const prev = lastPlayed[tag] || 0;
    if (nowMs - prev < minGapMs) return false;
    lastPlayed[tag] = nowMs;
    return true;
  }

  function unlockOnGesture() {
    if (!enabled) return;
    ensureContext();
  }

  window.addEventListener("pointerdown", unlockOnGesture, { passive: true });
  window.addEventListener("keydown", unlockOnGesture, { passive: true });
  window.addEventListener("click", unlockOnGesture, { passive: true });

  // =========================================================================
  // REPRODUÇÃO DE SAMPLES REAIS (Web Audio Buffer -> HTMLAudio -> Procedural)
  // =========================================================================
  function playSample(key, opts) {
    const volume = opts && typeof opts.volume === "number" ? opts.volume : 0.85;
    const rateMin = opts && typeof opts.rateMin === "number" ? opts.rateMin : 1.0;
    const rateMax = opts && typeof opts.rateMax === "number" ? opts.rateMax : 1.0;
    const fallbackFn = opts && typeof opts.fallback === "function" ? opts.fallback : null;

    const c = ensureContext();
    if (c && decodedBuffers[key]) {
      const src = c.createBufferSource();
      src.buffer = decodedBuffers[key];
      const rate = rateMin + Math.random() * (rateMax - rateMin);
      src.playbackRate.setValueAtTime(rate, c.currentTime);
      const g = c.createGain();
      g.gain.setValueAtTime(volume, c.currentTime);
      src.connect(g);
      g.connect(masterGain);
      src.start(c.currentTime);
      return true;
    }

    // Segundo fallback: HTMLAudioElement direto do Data URI enquanto decodeAudioData termina
    const dataUri = (window.CIEC_SFX_B64 && window.CIEC_SFX_B64[key]) || `assets/sfx/${key}.mp3`;
    if (window.CIEC_SFX_B64 && window.CIEC_SFX_B64[key]) {
      try {
        const a = new Audio(dataUri);
        a.volume = Math.max(0, Math.min(1, volume * (isVoicePlaying() ? 0.28 : 0.78)));
        a.play().catch(() => {
          if (fallbackFn && c) fallbackFn(c);
        });
        return true;
      } catch (_) {}
    }

    if (fallbackFn && c) {
      fallbackFn(c);
      return true;
    }
    return false;
  }

  function startOrUpdateBufferLoop(slot, key, active, targetVol, rateVal) {
    const c = ensureContext();
    if (!active || !enabled) {
      if (slot.gain && c && slot.active) {
        const now = c.currentTime;
        slot.gain.gain.cancelScheduledValues(now);
        slot.gain.gain.setTargetAtTime(0, now, 0.06);
      }
      if (slot.fallbackGain && c && slot.active) {
        const now = c.currentTime;
        slot.fallbackGain.gain.cancelScheduledValues(now);
        slot.fallbackGain.gain.setTargetAtTime(0, now, 0.06);
      }
      slot.active = false;
      return false;
    }

    if (!c) return false;

    if (decodedBuffers[key]) {
      // Silencia fallback procedural se estava ativo
      if (slot.fallbackGain) {
        slot.fallbackGain.gain.setTargetAtTime(0, c.currentTime, 0.03);
      }
      if (!slot.src) {
        const src = c.createBufferSource();
        src.buffer = decodedBuffers[key];
        src.loop = true;
        const g = c.createGain();
        g.gain.setValueAtTime(0, c.currentTime);
        src.connect(g);
        g.connect(masterGain);
        src.start(c.currentTime);
        slot.src = src;
        slot.gain = g;
      }
      const now = c.currentTime;
      if (typeof rateVal === "number") {
        slot.src.playbackRate.setTargetAtTime(rateVal, now, 0.05);
      }
      slot.gain.gain.setTargetAtTime(targetVol, now, 0.06);
      slot.active = true;
      return true;
    }

    return false; // Sinaliza para usar fallback procedural enquanto carrega
  }

  // =========================================================================
  // CATÁLOGO PÚBLICO DE EFEITOS SONOROS
  // =========================================================================
  function click() {
    if (!canTrigger("click", 35)) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  function glassClink() {
    if (!canTrigger("glassClink", 70)) return;
    playSample("sfx_glass_clink", {
      volume: 0.78,
      rateMin: 0.95,
      rateMax: 1.05,
      fallback(c) {
        const now = c.currentTime;
        [2180, 3450].forEach((freq, idx) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 0.095);
        });
      }
    });
  }

  function waterDrop() {
    if (!canTrigger("waterDrop", 90)) return;
    playSample("sfx_water_drop", {
      volume: 0.72,
      rateMin: 0.92,
      rateMax: 1.08,
      fallback(c) {
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        const base = 380 + Math.random() * 70;
        osc.type = "sine";
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 2.4, now + 0.055);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    });
  }

  function setPouring(active, intensity = 1) {
    const clamped = Math.max(0.2, Math.min(1.1, intensity));
    const handled = startOrUpdateBufferLoop(loopNodes.pour, "sfx_water_pour", active, 0.55 * clamped, 1.0);
    if (!active || !enabled || handled) return;

    // Fallback procedural enquanto buffer real decodifica
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    if (!loopNodes.pour.fallbackGain) {
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.8;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0, c.currentTime);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      src.start();
      loopNodes.pour.fallbackFilter = filter;
      loopNodes.pour.fallbackGain = gain;
    }
    const now = c.currentTime;
    loopNodes.pour.fallbackFilter.frequency.setTargetAtTime(700 + clamped * 380, now, 0.06);
    loopNodes.pour.fallbackGain.gain.setTargetAtTime(0.11 * clamped, now, 0.06);
    loopNodes.pour.active = true;
  }

  function setBoiling(active) {
    startOrUpdateBufferLoop(loopNodes.boil, "sfx_boiling_bubbles", active, 0.5, 1.0);
  }

  function bubblePop() {
    if (!canTrigger("bubblePop", 220)) return;
    playSample("sfx_boiling_bubbles", { volume: 0.45, rateMin: 0.96, rateMax: 1.06 });
  }

  function steamHiss(intensity = 0.6) {
    if (!canTrigger("steamHiss", 650)) return;
    playSample("sfx_steam_hiss", {
      volume: 0.42 * Math.max(0.3, Math.min(1, intensity)),
      rateMin: 0.96,
      rateMax: 1.04,
      fallback(c) {
        if (!noiseBuffer) return;
        const now = c.currentTime;
        const src = c.createBufferSource();
        src.buffer = noiseBuffer;
        const hp = c.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(2200, now);
        const gain = c.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.07, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(masterGain);
        src.start(now, Math.random() * 1.2, 0.16);
      }
    });
  }

  function crystalSparkle() {
    if (!canTrigger("crystalSparkle", 380)) return;
    playSample("sfx_salt_crystals", {
      volume: 0.52,
      rateMin: 0.94,
      rateMax: 1.08,
      fallback(c) {
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(2700 + Math.random() * 900, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.048);
      }
    });
  }

  function granuleShake(intensity = 1) {
    if (!canTrigger("granuleShake", 250)) return;
    playSample("sfx_granule_shake", {
      volume: 0.7 * Math.max(0.4, Math.min(1, intensity)),
      rateMin: 0.94,
      rateMax: 1.06,
      fallback(c) {
        if (!noiseBuffer) return;
        const now = c.currentTime;
        const src = c.createBufferSource();
        src.buffer = noiseBuffer;
        const bp = c.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1500, now);
        const gain = c.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        src.connect(bp);
        bp.connect(gain);
        gain.connect(masterGain);
        src.start(now, Math.random() * 1.1, 0.16);
      }
    });
  }

  function magnetSnap() {
    if (!canTrigger("magnetSnap", 80)) return;
    playSample("sfx_magnet_snap", {
      volume: 0.72,
      rateMin: 0.94,
      rateMax: 1.08,
      fallback(c) {
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1850, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.028);
      }
    });
  }

  function ironRelease() {
    if (!canTrigger("ironRelease", 180)) return;
    playSample("sfx_iron_drop", {
      volume: 0.78,
      rateMin: 0.96,
      rateMax: 1.04
    });
  }

  function setCentrifugeMotor(spinning, rpm) {
    const ratio = Math.max(0, Math.min(1, (rpm || 0) / 3500));
    const rate = 0.85 + ratio * 0.33;
    const handled = startOrUpdateBufferLoop(
      loopNodes.motor,
      "sfx_centrifuge_spin",
      spinning,
      0.58 + ratio * 0.25,
      rate
    );

    if (!spinning || !enabled || handled) return;

    // Fallback procedural caso o sample ainda esteja decodificando
    const c = ensureContext();
    if (!c) return;
    if (!loopNodes.motor.fallbackGain) {
      const osc1 = c.createOscillator();
      osc1.type = "triangle";
      const osc2 = c.createOscillator();
      osc2.type = "sine";
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 950;
      const g = c.createGain();
      g.gain.setValueAtTime(0, c.currentTime);
      const hg = c.createGain();
      hg.gain.value = 0.4;
      osc1.connect(filter);
      osc2.connect(hg);
      hg.connect(filter);
      filter.connect(g);
      g.connect(masterGain);
      osc1.start();
      osc2.start();
      loopNodes.motor.osc1 = osc1;
      loopNodes.motor.osc2 = osc2;
      loopNodes.motor.fallbackGain = g;
    }
    const freq = 80 + ratio * 350;
    const now = c.currentTime;
    loopNodes.motor.osc1.frequency.setTargetAtTime(freq, now, 0.05);
    loopNodes.motor.osc2.frequency.setTargetAtTime(freq * 2, now, 0.05);
    loopNodes.motor.fallbackGain.gain.setTargetAtTime(0.06 + ratio * 0.08, now, 0.06);
    loopNodes.motor.active = true;
  }

  function centrifugeRattle() {
    if (!canTrigger("centrifugeRattle", 350)) return;
    playSample("sfx_centrifuge_rattle", {
      volume: 0.85,
      fallback(c) {
        for (let i = 0; i < 4; i++) {
          const start = c.currentTime + i * 0.11;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(115 - i * 8, start);
          gain.gain.setValueAtTime(0.16, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.09);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(start);
          osc.stop(start + 0.095);
        }
      }
    });
  }

  function warningBeep() {
    if (!canTrigger("warningBeep", 600)) return;
    playSample("sfx_lab_warning", {
      volume: 0.65,
      fallback(c) {
        [0, 0.11].forEach((offset, idx) => {
          const start = c.currentTime + offset;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(idx === 0 ? 640 : 480, start);
          gain.gain.setValueAtTime(0.06, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.085);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(start);
          osc.stop(start + 0.09);
        });
      }
    });
  }

  function tweezersPick() {
    if (!canTrigger("tweezersPick", 80)) return;
    playSample("sfx_tweezers_pick", {
      volume: 0.78,
      rateMin: 0.96,
      rateMax: 1.05,
      fallback(c) {
        const now = c.currentTime;
        const o1 = c.createOscillator();
        const g1 = c.createGain();
        o1.type = "triangle";
        o1.frequency.setValueAtTime(2450, now);
        g1.gain.setValueAtTime(0.1, now);
        g1.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        o1.connect(g1);
        g1.connect(masterGain);
        o1.start(now);
        o1.stop(now + 0.035);
      }
    });
  }

  function successChime() {
    if (!canTrigger("successChime", 500)) return;
    playSample("sfx_lab_success", {
      volume: 0.75,
      fallback(c) {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const start = c.currentTime + idx * 0.09;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.14, start + 0.018);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(start);
          osc.stop(start + 0.25);
        });
      }
    });
  }

  function stopContinuous() {
    setPouring(false, 0);
    setBoiling(false);
    setCentrifugeMotor(false, 0);
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    saveEnabled();
    if (!enabled) {
      stopContinuous();
    }
    syncMasterGain(true);
    return enabled;
  }

  function toggle() {
    const next = setEnabled(!enabled);
    if (next) click();
    return next;
  }

  window.CIEC_SFX = {
    isEnabled: () => enabled,
    setEnabled,
    toggle,
    stopContinuous,
    loadedSamplesCount: () => Object.keys(decodedBuffers).length,
    click,
    glassClink,
    waterDrop,
    setPouring,
    setBoiling,
    bubblePop,
    steamHiss,
    crystalSparkle,
    magnetSnap,
    granuleShake,
    ironRelease,
    setCentrifugeMotor,
    centrifugeRattle,
    warningBeep,
    tweezersPick,
    successChime
  };
})();
