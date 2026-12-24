class SoundSynth {
  private ctx: AudioContext | null = null;
  public muted = false;

  // Ambient Southeast Desert wind loop (lazily created only when entering desert unmuted)
  private windSrc: AudioBufferSourceNode | null = null;
  private windLp: BiquadFilterNode | null = null;
  private windBp: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private windStarted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted && this.windGain && this.ctx) {
      this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  public playSwing(pitchMult = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const jitter = 0.92 + Math.random() * 0.16;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280 * pitchMult * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(85 * pitchMult, now + 0.11);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playCast(element: 'arcane' | 'fire' | 'light' | 'shadow' = 'arcane'): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const base = element === 'fire' ? 220 : element === 'light' ? 520 : element === 'shadow' ? 190 : 390;
    const jitter = 0.94 + Math.random() * 0.12;
    osc.type = element === 'fire' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(base * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.75, now + 0.16);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playHit(heavy = false): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const jitter = 0.92 + Math.random() * 0.16;
    osc.type = heavy ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime((heavy ? 140 : 195) * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + (heavy ? 0.16 : 0.09));
    gain.gain.setValueAtTime(heavy ? 0.18 : 0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.17 : 0.1));
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (heavy ? 0.18 : 0.11));
  }

  public playDash(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playPickup(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.1, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.14);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.15);
    });
  }

  public playLevelUp(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.12, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.3);
    });
  }

  public playBossHorn(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [98, 73.4].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.15);
      osc.frequency.linearRampToValueAtTime(freq * 0.92, now + 0.9);
      gain.gain.setValueAtTime(0.16, now + idx * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.15);
      osc.stop(now + 1.05);
    });
  }

  public playVictory(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      gain.gain.setValueAtTime(0.14, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.45);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.48);
    });
  }

  public playDefeat(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 196, 164.81, 130.81].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.11, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.38);
    });
  }

  public playIdolGrunt(pitchMult = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;
    const baseFreq = 92 * pitchMult * jitter;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340 * pitchMult, now);
    filter.frequency.exponentialRampToValueAtTime(145, now + 0.28);
    filter.Q.value = 2.8;

    const oscMain = ctx.createOscillator();
    oscMain.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(baseFreq, now);
    oscMain.frequency.exponentialRampToValueAtTime(baseFreq * 0.62, now + 0.26);

    const oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.setValueAtTime(baseFreq * 0.5, now);
    oscSub.frequency.exponentialRampToValueAtTime(baseFreq * 0.36, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.31);

    oscMain.connect(filter);
    oscSub.connect(filter);
    filter.connect(gain).connect(ctx.destination);

    oscMain.start(now);
    oscSub.start(now);
    oscMain.stop(now + 0.32);
    oscSub.stop(now + 0.32);
  }

  /**
   * Procedural harsh raspy crow caw (double croak) synced to swamp crow takeoff
   */
  public playCrowCaw(pitchMult = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;
    const calls = [
      { delay: 0, dur: 0.24, base: 540 * pitchMult * jitter, peak: 1.0 },
      { delay: 0.29, dur: 0.21, base: 500 * pitchMult * jitter, peak: 0.78 },
    ];

    for (const c of calls) {
      const t0 = now + c.delay;

      // Harsh nasal formant bandpass
      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(1420 * pitchMult, t0);
      formant.frequency.exponentialRampToValueAtTime(980 * pitchMult, t0 + c.dur);
      formant.Q.value = 3.2;

      // Primary raspy sawtooth + rough FM vibrato
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(c.base * 1.08, t0);
      osc.frequency.exponentialRampToValueAtTime(c.base * 0.72, t0 + c.dur);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'triangle';
      lfo.frequency.setValueAtTime(42, t0);
      lfoGain.gain.setValueAtTime(46, t0);
      lfo.connect(lfoGain).connect(osc.frequency);

      // Breathy noise burst for feather/throat rasp
      const noiseLen = Math.max(1, Math.floor(ctx.sampleRate * c.dur));
      const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.45;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14 * c.peak, t0 + 0.025);
      gain.gain.setValueAtTime(0.13 * c.peak, t0 + c.dur * 0.55);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + c.dur);

      osc.connect(formant);
      noiseSrc.connect(formant);
      formant.connect(gain).connect(ctx.destination);

      osc.start(t0);
      lfo.start(t0);
      noiseSrc.start(t0);
      osc.stop(t0 + c.dur + 0.02);
      lfo.stop(t0 + c.dur + 0.02);
      noiseSrc.stop(t0 + c.dur + 0.02);
    }
  }

  /**
   * Hollow ceramic rattle & rocky limb pop when a disguised Living Jar awakens
   */
  public playJarWake(pitchMult = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const taps = [0, 0.09, 0.19, 0.31];
    for (let i = 0; i < taps.length; i++) {
      const t0 = now + taps[i];
      const osc = ctx.createOscillator();
      osc.type = i === taps.length - 1 ? 'triangle' : 'sine';
      const f = (240 + i * 55) * pitchMult * (0.94 + Math.random() * 0.12);
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 0.58, t0 + 0.09);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520 * pitchMult, t0);
      bp.Q.value = 4.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(i === taps.length - 1 ? 0.16 : 0.1, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);

      osc.connect(bp).connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.12);
    }
  }

  /**
   * Explosive blast + crisp shattering clay pottery clatter for Living Jar detonation
   */
  public playJarExplosion(sizeMult = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clampedSize = Math.max(0.75, Math.min(1.4, sizeMult));

    // 1. Deep explosive punch sub-thump
    const subOsc = ctx.createOscillator();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(125 / Math.sqrt(clampedSize), now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.42);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.28 * clampedSize, now + 0.016);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    subOsc.connect(subGain).connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.5);

    // 2. Fiery detonation roar (low-passed white noise burst)
    const blastDur = 0.52;
    const blastLen = Math.max(1, Math.floor(ctx.sampleRate * blastDur));
    const blastBuf = ctx.createBuffer(1, blastLen, ctx.sampleRate);
    const blastData = blastBuf.getChannelData(0);
    for (let i = 0; i < blastLen; i++) {
      blastData[i] = (Math.random() * 2 - 1) * Math.exp((-i / blastLen) * 3.4);
    }
    const blastSrc = ctx.createBufferSource();
    blastSrc.buffer = blastBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1450, now);
    lp.frequency.exponentialRampToValueAtTime(210, now + blastDur);
    const blastGain = ctx.createGain();
    blastGain.gain.setValueAtTime(0.24 * clampedSize, now);
    blastGain.gain.exponentialRampToValueAtTime(0.001, now + blastDur);
    blastSrc.connect(lp).connect(blastGain).connect(ctx.destination);
    blastSrc.start(now);

    // 3. High-frequency shattering ceramic shards cascade (multiple crisp pings & clinks)
    const shardClinks = 9;
    for (let i = 0; i < shardClinks; i++) {
      const delay = 0.015 + i * 0.032 + Math.random() * 0.035;
      const t0 = now + delay;
      const dur = 0.065 + Math.random() * 0.06;
      const clinkOsc = ctx.createOscillator();
      clinkOsc.type = 'triangle';
      const freq = (1350 + Math.random() * 2250) / Math.pow(clampedSize, 0.3);
      clinkOsc.frequency.setValueAtTime(freq, t0);
      clinkOsc.frequency.exponentialRampToValueAtTime(freq * 0.72, t0 + dur);

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(freq * 1.1, t0);
      hp.Q.value = 5.5;

      const cGain = ctx.createGain();
      const vol = (0.095 - i * 0.007) * clampedSize;
      cGain.gain.setValueAtTime(0.001, t0);
      cGain.gain.linearRampToValueAtTime(Math.max(0.02, vol), t0 + 0.005);
      cGain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      clinkOsc.connect(hp).connect(cGain).connect(ctx.destination);
      clinkOsc.start(t0);
      clinkOsc.stop(t0 + dur + 0.01);
    }
  }

  /**
   * Deep distorted spectral beast growl/shriek for the Cursed Avian Hero (Praia Distante Epic Boss)
   */
  public playCursedHeroRoar(pitch = 1.0): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.78;

    // Distorted low growl oscillator + eerie hollow harmonic
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i / 128) - 1;
      curve[i] = Math.tanh(x * 3.8);
    }
    shaper.curve = curve;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(118 * pitch, now);
    osc1.frequency.exponentialRampToValueAtTime(52 * pitch, now + dur);

    const osc2 = ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(176 * pitch, now);
    osc2.frequency.exponentialRampToValueAtTime(74 * pitch, now + dur);

    // Subtle spectral wobble LFO
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 18;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 14;
    lfo.connect(lfoGain).connect(osc1.frequency);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, now);
    bp.frequency.exponentialRampToValueAtTime(185, now + dur);
    bp.Q.value = 2.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc1.connect(shaper);
    osc2.connect(shaper);
    shaper.connect(bp).connect(gain).connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);
    osc1.stop(now + dur + 0.02);
    osc2.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  /**
   * Heavy Black-Light dual-sword slash sound (stages 1, 2, 3)
   */
  public playCursedHeroSlash(stage: 1 | 2 | 3): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = stage === 3 ? 0.36 : 0.24;

    // 1. Dark void sub-swipe
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const startFreq = stage === 3 ? 210 : stage === 2 ? 260 : 230;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(stage === 3 ? 1100 : 880, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(stage === 3 ? 0.24 : 0.16, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(lp).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    // 2. Metallic spectral blade ring
    const ring = ctx.createOscillator();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(stage === 3 ? 980 : 1240, now);
    ring.frequency.exponentialRampToValueAtTime(stage === 3 ? 320 : 480, now + dur * 0.85);
    const rGain = ctx.createGain();
    rGain.gain.setValueAtTime(stage === 3 ? 0.12 : 0.075, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.85);
    ring.connect(rGain).connect(ctx.destination);
    ring.start(now);
    ring.stop(now + dur);
  }

  /**
   * Heavy airy wing flap beat for the Cursed Avian Hero hovering & lifting off
   */
  public playCursedHeroWingBeat(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.28;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * Math.exp(-t * 1.4);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, now);
    lp.frequency.exponentialRampToValueAtTime(110, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(lp).connect(g).connect(ctx.destination);
    src.start(now);
  }

  /**
   * High-speed Black-Light aerial swoop ("Rasante Cruzado") wind-rending rush
   */
  public playCursedHeroSwoop(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.56;

    // Rushing wind noise sweep
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.frequency.exponentialRampToValueAtTime(220, now + dur);
    bp.Q.value = 1.8;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp).connect(nGain).connect(ctx.destination);
    src.start(now);

    // Deep dark-energy doppler hum
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 460;
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.16, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(lp).connect(oGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Deep heavy stone-shaking footstep thud for the Dungeon 1 Masked Colossus Boss
   */
  public playColossusFootstep(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.14;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(62 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.22);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);

    // Muffled gritty stone scuff
    const len = Math.max(1, Math.floor(ctx.sampleRate * 0.14));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / len) * 5.0);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.11, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(lp).connect(ng).connect(ctx.destination);
    src.start(now);
  }

  /**
   * Heavy low-frequency air-cleaving whoosh when swinging the colossal stone/iron greatclub
   */
  public playColossusSwing(heavy = false): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = heavy ? 0.38 : 0.30;

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(heavy ? 360 : 440, now);
    bp.frequency.exponentialRampToValueAtTime(95, now + dur);
    bp.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.26 : 0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 125 : 148, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + dur);
    const og = ctx.createGain();
    og.gain.setValueAtTime(heavy ? 0.2 : 0.15, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(og).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Earth-shattering seismic club slam with deep sub boom, cracking stone debris, and low iron clang
   */
  public playColossusSlam(isSeismic = false): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = isSeismic ? 0.72 : 0.48;

    // 1. Massive seismic sub-bass shockwave boom
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isSeismic ? 82 : 95, now);
    sub.frequency.exponentialRampToValueAtTime(20, now + dur);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(isSeismic ? 0.38 : 0.28, now + 0.014);
    sg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + dur + 0.03);

    // 2. Cracking dungeon flagstone rumble & gravel burst
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / len) * (isSeismic ? 3.0 : 4.2));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isSeismic ? 1200 : 880, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + dur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(isSeismic ? 0.30 : 0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp).connect(ng).connect(ctx.destination);
    src.start(now);

    // 3. Heavy dull stone/iron impact crunch
    const clang = ctx.createOscillator();
    clang.type = 'sawtooth';
    clang.frequency.setValueAtTime(isSeismic ? 190 : 230, now);
    clang.frequency.exponentialRampToValueAtTime(48, now + 0.24);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 320;
    bp.Q.value = 2.4;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(isSeismic ? 0.18 : 0.13, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    clang.connect(bp).connect(cg).connect(ctx.destination);
    clang.start(now);
    clang.stop(now + 0.28);
  }

  /**
   * Deep resonant stone-and-mist whoosh when a dungeon boss fog wall seals the arena
   */
  public playFogGateSeal(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.65;

    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(112, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + dur);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.22, now + 0.06);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + dur + 0.03);

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.7;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(480, now);
    bp.frequency.exponentialRampToValueAtTime(175, now + dur);
    bp.Q.value = 1.9;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp).connect(nGain).connect(ctx.destination);
    noise.start(now);
  }

  /**
   * Low, hollow exhaling rumble & soft misty fade when boss fog walls dissipate after victory
   */
  public playFogGateDissipate(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 1.05;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(76, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + dur);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.001, now);
    oGain.gain.linearRampToValueAtTime(0.18, now + 0.12);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(oGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.04);

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.5) * 0.65;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(110, now + dur);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(lp).connect(nGain).connect(ctx.destination);
    noise.start(now);
  }

  /**
   * Raspy insectoid shriek/chitter warning before the Swamp Wraith lunges onto a hero's back
   */
  public playSwampWraithScreech(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.34;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(420, now + dur);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(980, now);
    bp.Q.value = 3.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(bp).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Quick sharp claw slash swipe for the 3-hit melee combo
   */
  public playSwampWraithClaw(comboStep = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.14;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const baseFreq = 1250 + comboStep * 220;
    bp.frequency.setValueAtTime(baseFreq, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + dur);
    bp.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  /**
   * Wet acidic glob launch sound for the long-range poison spit
   */
  public playSwampWraithSpit(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.22;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(140, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Visceral gnaw/bite sound tick while latched onto a hero's back
   */
  public playSwampWraithBite(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.13;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(lp).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Rising pressurized steam hiss + resonant amber core hum during the 2.5–3s red-zone charge
   */
  public playAmberWispCharge(durationSec = 2.6): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = Math.max(0.8, Math.min(3.0, durationSec));

    // 1. Building pressurized steam hiss
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * (0.15 + 0.85 * t * t);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + dur);
    bp.Q.value = 2.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.008, now);
    nGain.gain.exponentialRampToValueAtTime(0.14, now + dur * 0.92);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp).connect(nGain).connect(ctx.destination);
    noise.start(now);

    // 2. Warm rising thermal core pressure tone
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + dur);

    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.006, now);
    oGain.gain.linearRampToValueAtTime(0.09, now + dur * 0.88);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(oGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * 360-degree scalding hot mist burst (pressurized steam release + fiery sear)
   */
  public playAmberWispMistBlast(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.72;

    // Pressurized steam cloud eruption
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 2.4);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.frequency.exponentialRampToValueAtTime(280, now + dur);
    bp.Q.value = 0.9;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp).connect(nGain).connect(ctx.destination);
    noise.start(now);

    // Deep thermal thump
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.34);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.2, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    sub.connect(sGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.38);
  }

  /**
   * Subtle shallow cave puddle footstep splash / wet squelch
   */
  public playWaterFootstep(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.11;

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * Math.exp(-t * 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const fBase = 680 + Math.random() * 340;
    bp.frequency.setValueAtTime(fBase, now);
    bp.frequency.exponentialRampToValueAtTime(fBase * 1.65, now + dur);
    bp.Q.value = 2.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  /**
   * Cold spectral steel slash whoosh for Fantasma Espadachim
   */
  public playGhostSlash(step: 1 | 2 | 3 = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = step === 3 ? 0.24 : 0.16;

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * Math.exp(-t * 1.4);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const startFreq = step === 3 ? 1900 : step === 2 ? 1600 : 1250;
    bp.frequency.setValueAtTime(startFreq, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    bp.Q.value = 3.2;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp).connect(nGain).connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const pitch = step === 3 ? 620 : step === 2 ? 540 : 460;
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.52, now + dur);

    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.075, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(oGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Eerie phantom shimmer telegraph before a mid-range feint lunge
   */
  public playGhostFeint(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.26;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + dur * 0.55);
    osc.frequency.exponentialRampToValueAtTime(480, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.004, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Spectral possession / expulsion resonant chill chime
   */
  public playGhostPossess(expel = false): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.48;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    if (expel) {
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + dur * 0.7);
    } else {
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + dur * 0.85);
    }

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(expel ? 360 : 420, now);
    osc2.frequency.exponentialRampToValueAtTime(expel ? 820 : 120, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.005, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.02);
    osc2.stop(now + dur + 0.02);
  }

  /**
   * Eerie guttural/distorted shriek for the Poison Swamp Mire Stalker (pure horror ambiance)
   */
  public playSwampStalkerShriek(volumeScale = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.15, Math.min(1, volumeScale));
    const dur = 0.86;

    // 1. Warbling FM-modulated guttural throat sawtooth
    const carrier = ctx.createOscillator();
    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(240, now);
    carrier.frequency.exponentialRampToValueAtTime(760, now + 0.17);
    carrier.frequency.exponentialRampToValueAtTime(510, now + 0.45);
    carrier.frequency.exponentialRampToValueAtTime(195, now + dur);

    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(36, now);
    mod.frequency.linearRampToValueAtTime(52, now + 0.25);
    mod.frequency.linearRampToValueAtTime(24, now + dur);

    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(95, now);
    modGain.gain.exponentialRampToValueAtTime(170, now + 0.2);
    modGain.gain.exponentialRampToValueAtTime(42, now + dur);

    mod.connect(modGain).connect(carrier.frequency);

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(920, now);
    formant.frequency.exponentialRampToValueAtTime(1480, now + 0.22);
    formant.frequency.exponentialRampToValueAtTime(540, now + dur);
    formant.Q.value = 3.1;

    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.001, now);
    cGain.gain.linearRampToValueAtTime(0.15 * vol, now + 0.08);
    cGain.gain.setValueAtTime(0.13 * vol, now + 0.34);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    carrier.connect(formant).connect(cGain).connect(ctx.destination);
    carrier.start(now);
    mod.start(now);
    carrier.stop(now + dur + 0.03);
    mod.stop(now + dur + 0.03);

    // 2. Raspy breathy distortion scream layer
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const rasp = 0.65 + 0.35 * Math.sin(t * 210);
      data[i] = (Math.random() * 2 - 1) * rasp * Math.sin(Math.min(1, t * 4.5) * Math.PI * 0.5) * Math.pow(1 - t, 1.15);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1240, now);
    bp.frequency.exponentialRampToValueAtTime(1850, now + 0.2);
    bp.frequency.exponentialRampToValueAtTime(620, now + dur);
    bp.Q.value = 2.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.13 * vol, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp).connect(nGain).connect(ctx.destination);
    noise.start(now);
  }

  /**
   * Wet heavy mud splatter when a mud projectile impacts a player or their screen
   */
  public playMudSplat(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.32;

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 5.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1450, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + dur);
    lp.Q.value = 3.8;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(lp).connect(nGain).connect(ctx.destination);
    noise.start(now);

    const squelch = ctx.createOscillator();
    squelch.type = 'triangle';
    squelch.frequency.setValueAtTime(290, now);
    squelch.frequency.exponentialRampToValueAtTime(68, now + 0.16);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.18, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    squelch.connect(sGain).connect(ctx.destination);
    squelch.start(now);
    squelch.stop(now + 0.2);
  }

  /**
   * Earthy wet dirt digging / eruption rumble for underground burrow & emerge
   */
  public playBurrowDig(emerging = false): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = emerging ? 0.44 : 0.56;

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = emerging ? Math.exp(-t * 3.4) : Math.sin(t * Math.PI);
      const grit = 0.65 + 0.35 * Math.sin(t * 75);
      data[i] = (Math.random() * 2 - 1) * env * grit;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(emerging ? 980 : 620, now);
    lp.frequency.exponentialRampToValueAtTime(emerging ? 240 : 180, now + dur);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(emerging ? 0.22 : 0.16, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(lp).connect(nGain).connect(ctx.destination);
    noise.start(now);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(emerging ? 128 : 88, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + dur * 0.8);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(emerging ? 0.2 : 0.12, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.85);

    sub.connect(sGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + dur);
  }

  /**
   * Deep, sinister metallic bronze bell toll synced with the Bell Giant's heavy wandering strides
   */
  public playBellGiantToll(volumeScale = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.08, Math.min(1, volumeScale));
    const baseHz = 142 + (Math.random() - 0.5) * 7;

    // Classic minor-third church bell inharmonic partials
    const partials: Array<{ ratio: number; amp: number; decay: number }> = [
      { ratio: 0.5, amp: 0.12, decay: 2.35 },
      { ratio: 1.0, amp: 0.16, decay: 1.95 },
      { ratio: 1.186, amp: 0.11, decay: 1.45 },
      { ratio: 1.504, amp: 0.065, decay: 1.05 },
      { ratio: 2.01, amp: 0.055, decay: 0.85 },
      { ratio: 2.74, amp: 0.032, decay: 0.48 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseHz * p.ratio, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(p.amp * vol, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0005, now + p.decay);

      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.04);
    }

    // Iron clapper strike transient
    const clapper = ctx.createOscillator();
    clapper.type = 'triangle';
    clapper.frequency.setValueAtTime(860, now);
    clapper.frequency.exponentialRampToValueAtTime(320, now + 0.06);
    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.09 * vol, now);
    cGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
    clapper.connect(cGain).connect(ctx.destination);
    clapper.start(now);
    clapper.stop(now + 0.08);
  }

  /**
   * Gritty metallic scraping sound as the Bell Giant drags its colossal axe blade across the village road
   */
  public playBellGiantAxeScrape(volumeScale = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.08, Math.min(1, volumeScale));
    const dur = 0.42;

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.sin(t * Math.PI);
      const rasp = 0.55 + 0.45 * Math.sin(t * 145);
      data[i] = (Math.random() * 2 - 1) * env * rasp;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650 + Math.random() * 350, now);
    bp.frequency.linearRampToValueAtTime(1180, now + dur);
    bp.Q.value = 4.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09 * vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);

    // Subtle heavy iron resonance
    const iron = ctx.createOscillator();
    iron.type = 'sawtooth';
    iron.frequency.setValueAtTime(340, now);
    iron.frequency.linearRampToValueAtTime(285, now + dur);

    const ironLp = ctx.createBiquadFilter();
    ironLp.type = 'bandpass';
    ironLp.frequency.setValueAtTime(980, now);
    ironLp.Q.value = 6;

    const iGain = ctx.createGain();
    iGain.gain.setValueAtTime(0.025 * vol, now);
    iGain.gain.exponentialRampToValueAtTime(0.0006, now + dur);

    iron.connect(ironLp).connect(iGain).connect(ctx.destination);
    iron.start(now);
    iron.stop(now + dur + 0.02);
  }

  /**
   * Low menacing metallic warning chime + hollow groan before the Bell Giant's grab attack
   */
  public playBellGiantGrabTelegraph(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const groan = ctx.createOscillator();
    groan.type = 'sawtooth';
    groan.frequency.setValueAtTime(94, now);
    groan.frequency.exponentialRampToValueAtTime(148, now + 0.24);
    groan.frequency.exponentialRampToValueAtTime(78, now + 0.46);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    groan.connect(lp).connect(g).connect(ctx.destination);
    groan.start(now);
    groan.stop(now + 0.5);

    // Brief sharp metallic clink warning
    const warn = ctx.createOscillator();
    warn.type = 'triangle';
    warn.frequency.setValueAtTime(520, now);
    warn.frequency.exponentialRampToValueAtTime(390, now + 0.16);
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.08, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    warn.connect(wg).connect(ctx.destination);
    warn.start(now);
    warn.stop(now + 0.2);
  }

  /**
   * Heavy physical impacts for Bell Giant vertical axe slam, knockdown kick, and throw crash
   */
  public playBellGiantImpact(kind: 'slam' | 'kick' | 'throw'): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = kind === 'slam' ? 0.58 : kind === 'throw' ? 0.42 : 0.34;

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(kind === 'slam' ? 118 : kind === 'kick' ? 142 : 110, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + dur * 0.85);

    const sg = ctx.createGain();
    sg.gain.setValueAtTime(kind === 'slam' ? 0.3 : 0.22, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + dur);

    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + dur + 0.03);

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * (kind === 'slam' ? 4.2 : 6.4));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(kind === 'slam' ? 1350 : 960, now);
    lp.frequency.exponentialRampToValueAtTime(190, now + dur);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(kind === 'slam' ? 0.25 : 0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(lp).connect(ng).connect(ctx.destination);
    noise.start(now);

    if (kind === 'slam') {
      // Resonant bronze bell shudder on slam impact
      this.playBellGiantToll(0.45);
    }
  }

  /**
   * Quick damp webbed-foot hop slap for Pescador-Peixe das Adagas
   */
  public playFishmanHop(volume = 0.55): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.05, Math.min(1, volume));
    const dur = 0.085;

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * Math.exp(-t * 3.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const baseF = 540 + Math.random() * 220;
    bp.frequency.setValueAtTime(baseF, now);
    bp.frequency.exponentialRampToValueAtTime(baseF * 1.45, now + dur);
    bp.Q.value = 2.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  /**
   * Sharp metallic flick whoosh for single dagger throw or rapid 3-dagger fan
   */
  public playFishmanDaggerThrow(isFan = false): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const count = isFan ? 3 : 1;

    for (let i = 0; i < count; i++) {
      const t0 = now + i * 0.032;
      const dur = 0.13;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let k = 0; k < len; k++) {
        const u = k / len;
        data[k] = (Math.random() * 2 - 1) * Math.sin(u * Math.PI) * Math.exp(-u * 2.5);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400 + i * 260, t0);
      bp.frequency.exponentialRampToValueAtTime(780, t0 + dur);
      bp.Q.value = 3.6;

      const ng = ctx.createGain();
      ng.gain.setValueAtTime(isFan ? 0.12 : 0.13, t0);
      ng.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      noise.connect(bp).connect(ng).connect(ctx.destination);
      noise.start(t0);

      // High metallic dagger zing
      const zing = ctx.createOscillator();
      zing.type = 'triangle';
      zing.frequency.setValueAtTime(1480 + i * 190, t0);
      zing.frequency.exponentialRampToValueAtTime(620, t0 + 0.11);
      const zg = ctx.createGain();
      zg.gain.setValueAtTime(0.06, t0);
      zg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      zing.connect(zg).connect(ctx.destination);
      zing.start(t0);
      zing.stop(t0 + 0.13);
    }
  }

  /**
   * Springy wet evasive back-leap + raspy aquatic hiss
   */
  public playFishmanEvadeLeap(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.22;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(340, now + dur);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.004, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(bp).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
    this.playFishmanHop(0.85);
  }

  /**
   * Wet bubbling organic inflation telegraph before Clot Host 360° poison spray
   */
  public playClotHostSwell(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.58;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + dur * 0.7);
    osc.frequency.exponentialRampToValueAtTime(220, now + dur);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 18;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain).connect(osc.frequency);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.005, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.03);
    lfo.stop(now + dur + 0.03);
  }

  /**
   * Pressurized multi-directional viscous purple venom spray
   */
  public playClotHostSpray(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.42;

    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * Math.exp(-t * 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    bp.Q.value = 1.6;

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.2, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp).connect(ng).connect(ctx.destination);
    noise.start(now);
  }

  /**
   * Visceral wet organic clot-head pop explosion on death
   */
  public playClotHostHeadPop(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.48;

    // Deep organic pop thump
    const pop = ctx.createOscillator();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(220, now);
    pop.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.28, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    pop.connect(pg).connect(ctx.destination);
    pop.start(now);
    pop.stop(now + 0.28);

    // Wet splatter burst
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 4.5);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.frequency.exponentialRampToValueAtTime(260, now + dur);
    bp.Q.value = 1.1;

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.26, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp).connect(ng).connect(ctx.destination);
    noise.start(now);
  }

  private ensureDesertWindNodes(ctx: AudioContext): void {
    if (this.windStarted) return;
    // Build a seamless 2.5s soft pink/brown-weighted noise buffer for dry sand wind
    const duration = 2.5;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    let slow = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.06 * white) / 1.06;
      slow = (slow + 0.015 * white) / 1.015;
      data[i] = (last * 1.65 + slow * 1.35 + white * 0.14);
    }
    // Cross-fade buffer ends so looping has zero click
    const fadeLen = Math.min(2048, Math.floor(len * 0.08));
    for (let i = 0; i < fadeLen; i++) {
      const w = i / fadeLen;
      data[len - fadeLen + i] = data[len - fadeLen + i] * (1 - w) + data[i] * w;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 280;
    lp.Q.value = 0.6;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 680;
    bp.Q.value = 1.5;

    const lpMix = ctx.createGain();
    lpMix.gain.value = 0.72;
    const bpMix = ctx.createGain();
    bpMix.gain.value = 0.34;

    const master = ctx.createGain();
    master.gain.value = 0;

    src.connect(lp).connect(lpMix).connect(master);
    src.connect(bp).connect(bpMix).connect(master);
    master.connect(ctx.destination);
    src.start();

    this.windSrc = src;
    this.windLp = lp;
    this.windBp = bp;
    this.windGain = master;
    this.windStarted = true;
  }

  public updateDesertWind(intensity: number, gust: number, isPlaying: boolean): void {
    const active = isPlaying && !this.muted && intensity > 0.005;
    if (!active) {
      if (this.windGain && this.ctx) {
        this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, this.muted ? 0.05 : 0.28);
      }
      return;
    }
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.ensureDesertWindNodes(ctx);
    if (!this.windGain || !this.windLp || !this.windBp) return;

    const now = ctx.currentTime;
    const clampedI = Math.min(1, Math.max(0, intensity));
    const clampedG = Math.min(1, Math.max(0, gust));
    // Kept discreet so footsteps, combat hits, and spell casts remain crisp
    const targetGain = clampedI * (0.048 + clampedG * 0.032);
    this.windGain.gain.setTargetAtTime(targetGain, now, 0.26);
    this.windLp.frequency.setTargetAtTime(210 + clampedG * 165, now, 0.35);
    this.windBp.frequency.setTargetAtTime(520 + clampedG * 460, now, 0.32);
  }

  public stopDesertWind(): void {
    if (this.windGain && this.ctx) {
      try {
        this.windGain.gain.setValueAtTime(0, this.ctx.currentTime);
      } catch {
        // Ignore if context already closed
      }
    }
    if (this.windSrc) {
      try {
        this.windSrc.stop();
        this.windSrc.disconnect();
      } catch {
        // Ignore if already stopped
      }
    }
    try {
      this.windLp?.disconnect();
      this.windBp?.disconnect();
      this.windGain?.disconnect();
    } catch {
      // Ignore disconnect errors during teardown
    }
    this.windSrc = null;
    this.windLp = null;
    this.windBp = null;
    this.windGain = null;
    this.windStarted = false;
  }

  /** Deep subterranean rock-cracking & earth-trembling rumble approaching under the cave floor. */
  public playWormRumble(intensity = 1, duration = 1.3): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const amp = Math.min(1.4, Math.max(0.25, intensity));

    // Swelling filtered noise for breaking stone & sliding earth
    const len = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const rumbleGrain = Math.sin(i * 0.018) * 0.35 + (Math.random() * 2 - 1);
      data[i] = rumbleGrain * 0.55;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(95, now);
    lp.frequency.exponentialRampToValueAtTime(240, now + duration * 0.72);
    lp.frequency.exponentialRampToValueAtTime(80, now + duration);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.01, now);
    nGain.gain.linearRampToValueAtTime(0.18 * amp, now + duration * 0.65);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(lp).connect(nGain).connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.04);

    // Sub-bass tectonic drone
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(46, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + duration);
    const oLp = ctx.createBiquadFilter();
    oLp.type = 'lowpass';
    oLp.frequency.setValueAtTime(110, now);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.005, now);
    oGain.gain.linearRampToValueAtTime(0.14 * amp, now + duration * 0.7);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(oLp).connect(oGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  /** Massive burst of rock, mud, and hollow chitin roar when the Venom Worm erupts or collapses. */
  public playWormErupt(heavy = true): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = heavy ? 0.65 : 0.42;

    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * (heavy ? 0.24 : 0.14)));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.setValueAtTime(heavy ? 620 : 480, now);
    bp.frequency.exponentialRampToValueAtTime(120, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.28 : 0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.03);

    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(heavy ? 115 : 95, now);
    thud.frequency.exponentialRampToValueAtTime(29, now + 0.34);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(heavy ? 0.28 : 0.18, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    thud.connect(tg).connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.38);
  }

  /** Sharp chitin snap followed by toxic acid hiss for the Venom Worm pincer tail. */
  public playWormPoisonWhip(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const snap = ctx.createOscillator();
    snap.type = 'square';
    snap.frequency.setValueAtTime(290, now);
    snap.frequency.exponentialRampToValueAtTime(68, now + 0.11);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.11, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    snap.connect(sg).connect(ctx.destination);
    snap.start(now);
    snap.stop(now + 0.14);

    // Acidic green hiss
    const dur = 0.28;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.12));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.setValueAtTime(2.6, now);
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(0.085, now);
    hg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(hg).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /** Heroic resonant Warcry shout + steel resonance for Espada Longa's Grito de Guerra. */
  public playWarCry(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Formant-filtered roaring shout (two stacked sawtooth harmonics)
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.linearRampToValueAtTime(920, now + 0.18);
    bp.frequency.exponentialRampToValueAtTime(410, now + 0.62);
    bp.Q.setValueAtTime(2.2, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.22, now + 0.08);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    bp.connect(masterGain).connect(ctx.destination);

    [155, 232, 310].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 2 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq * 0.88, now);
      osc.frequency.linearRampToValueAtTime(freq * 1.14, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.78, now + 0.65);
      osc.connect(bp);
      osc.start(now);
      osc.stop(now + 0.68);
    });

    // Subtle steel ring harmonic
    const chime = ctx.createOscillator();
    const cg = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(880, now + 0.04);
    chime.frequency.exponentialRampToValueAtTime(660, now + 0.5);
    cg.gain.setValueAtTime(0.06, now + 0.04);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    chime.connect(cg).connect(ctx.destination);
    chime.start(now + 0.04);
    chime.stop(now + 0.54);
  }

  /** Crisp double metallic cross-slash SFX for Espada do Caçador's Corte em X. */
  public playXSlash(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    [0, 0.095].forEach((offset, idx) => {
      const t0 = now + offset;
      const dur = 0.15;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.048));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(idx === 0 ? 1950 : 2550, t0);
      hp.frequency.exponentialRampToValueAtTime(620, t0 + dur);
      hp.Q.setValueAtTime(1.8, t0);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      src.connect(hp).connect(g).connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.02);

      // Metallic edge ping
      const ping = ctx.createOscillator();
      const pg = ctx.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(idx === 0 ? 740 : 940, t0);
      ping.frequency.exponentialRampToValueAtTime(240, t0 + 0.12);
      pg.gain.setValueAtTime(0.085, t0);
      pg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.13);
      ping.connect(pg).connect(ctx.destination);
      ping.start(t0);
      ping.stop(t0 + 0.14);
    });
  }

  /** Heavy metallic whoosh for throwing the Rusty Sword. */
  public playBladeThrow(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.2);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(980, now);
    osc.connect(lp).connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  /** Visceral metallic scrape + rip for yanking the embedded Rusty Sword free. */
  public playBladePull(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.16);
    g.gain.setValueAtTime(0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Crisp crystalline light-blue chime + bolt launch for Espada do Aprendiz de Mago. */
  public playMinorArcaneBolt(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.24);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  /** Crisp piercing air-cut & metallic dart sound for spear thrusts. */
  public playSpearThrust(pitch = 1.0): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.14;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.036));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200 * pitch, now);
    bp.frequency.exponentialRampToValueAtTime(720 * pitch, now + dur);
    bp.Q.setValueAtTime(2.6, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);

    const ping = ctx.createOscillator();
    const pg = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(640 * pitch, now);
    ping.frequency.exponentialRampToValueAtTime(240 * pitch, now + 0.09);
    pg.gain.setValueAtTime(0.065, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    ping.connect(pg).connect(ctx.destination);
    ping.start(now);
    ping.stop(now + 0.11);
  }

  /** Heavy forward wind-rush + metallic lock for Lança de Espinhos piercing charge. */
  public playSpearCharge(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.34;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.9;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(650, now);
    bp.frequency.exponentialRampToValueAtTime(1750, now + dur * 0.65);
    bp.Q.setValueAtTime(1.5, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(68, now + 0.28);
    sg.gain.setValueAtTime(0.11, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.32);
  }

  /** Blazing whoosh + fire crackle for Pilar de Tocha Empurrão Flamejante. */
  public playFlameThrust(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.36;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 2.8);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1850, now);
    lp.frequency.exponentialRampToValueAtTime(320, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const roar = ctx.createOscillator();
    const rg = ctx.createGain();
    roar.type = 'sawtooth';
    roar.frequency.setValueAtTime(210, now);
    roar.frequency.exponentialRampToValueAtTime(75, now + 0.25);
    rg.gain.setValueAtTime(0.09, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    roar.connect(rg).connect(ctx.destination);
    roar.start(now);
    roar.stop(now + 0.29);
  }

  /** Dry wooden snap & splinter crack when Lança de Madeira breaks. */
  public playWoodBreak(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    [0, 0.055, 0.11].forEach((delay, idx) => {
      const t0 = now + delay;
      const dur = idx === 0 ? 0.12 : 0.08;
      const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx === 0 ? 920 : 1450 + idx * 320, t0);
      bp.Q.setValueAtTime(2.2, t0);

      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.28 : 0.16, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(bp).connect(g).connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.01);
    });

    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(260, now);
    thud.frequency.exponentialRampToValueAtTime(72, now + 0.14);
    tg.gain.setValueAtTime(0.18, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thud.connect(tg).connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.17);
  }

  /** Crisp steel-lock chime when entering Lança de Metal Postura de Defesa. */
  public playDefensiveStance(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    [520, 780].forEach((freq, idx) => {
      const t0 = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, t0 + 0.24);
      g.gain.setValueAtTime(0.11, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.28);
    });
  }

  /** Heavy low-pitched axe cleave whoosh; pass isSpin = true for the 360-degree combo finisher. */
  public playAxeSwing(isSpin = false): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = isSpin ? 0.36 : 0.24;

    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isSpin ? 580 : 460, now);
    bp.frequency.exponentialRampToValueAtTime(isSpin ? 180 : 140, now + dur);
    bp.Q.setValueAtTime(1.5, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(isSpin ? 0.25 : 0.19, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const weight = ctx.createOscillator();
    const wg = ctx.createGain();
    weight.type = 'triangle';
    weight.frequency.setValueAtTime(isSpin ? 185 : 155, now);
    weight.frequency.exponentialRampToValueAtTime(52, now + dur);
    wg.gain.setValueAtTime(isSpin ? 0.15 : 0.11, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    weight.connect(wg).connect(ctx.destination);
    weight.start(now);
    weight.stop(now + dur + 0.02);
  }

  /** Whirring spinning whoosh for Hand Axe throw. */
  public playAxeThrow(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.26;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      const spinPulse = 0.55 + 0.45 * Math.sin(t * Math.PI * 6);
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * spinPulse;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(980, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    bp.Q.setValueAtTime(2.0, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.21, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /** Sharp serrated crimson crescent arc slash for Forked Hatchet. */
  public playCrescentSlash(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.28;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 3.0);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2100, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + dur);
    bp.Q.setValueAtTime(2.2, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const ring = ctx.createOscillator();
    const rg = ctx.createGain();
    ring.type = 'sawtooth';
    ring.frequency.setValueAtTime(760, now);
    ring.frequency.exponentialRampToValueAtTime(210, now + 0.16);
    rg.gain.setValueAtTime(0.075, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    ring.connect(rg).connect(ctx.destination);
    ring.start(now);
    ring.stop(now + 0.19);
  }

  /** Heavy ground-cracking overhead axe impact for Woodcutter's Two-Handed Smash. */
  public playAxeSmash(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.42;

    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(108, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + dur);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.32, now + 0.012);
    sg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + dur + 0.02);

    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / bufLen) * 4.4);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(160, now + dur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp).connect(ng).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /** Deep resonant iron-tension swell while raising the Battle Axe for Égide de Ferro. */
  public playIronAegisCharge(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.72;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /** Heavy metallic iron-shield lock chime when Égide de Ferro completes. */
  public playIronAegisReady(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [220, 330, 520].forEach((freq, idx) => {
      const t0 = now + idx * 0.04;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1200;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, t0 + 0.38);
      g.gain.setValueAtTime(idx === 0 ? 0.1 : 0.12, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(lp).connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.44);
    });
  }

  /** Dark hissing obsidian flame whoosh when imbuing Espada Curva Negra with Chamas Negras. */
  public playBlackFlamesIgnite(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.56;

    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      const env = Math.sin(Math.min(1, t * 2.5) * Math.PI * 0.5) * Math.exp(-t * 2.3);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, now);
    bp.frequency.exponentialRampToValueAtTime(1450, now + 0.24);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    bp.Q.setValueAtTime(1.6, now);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(ng).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    sub.frequency.setValueAtTime(92, now);
    sub.frequency.exponentialRampToValueAtTime(58, now + dur);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.16, now + 0.08);
    sg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    sub.connect(lp).connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + dur + 0.02);
  }

  /** Fast slender fencing whip thrust for Florete Real. */
  public playRapierThrust(pitchMult = 1): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.14;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 5.2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400 * pitchMult, now);
    bp.frequency.exponentialRampToValueAtTime(950 * pitchMult, now + dur);
    bp.Q.setValueAtTime(2.6, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.19, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const ring = ctx.createOscillator();
    const rg = ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(1420 * pitchMult, now);
    ring.frequency.exponentialRampToValueAtTime(840 * pitchMult, now + 0.09);
    rg.gain.setValueAtTime(0.045, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    ring.connect(rg).connect(ctx.destination);
    ring.start(now);
    ring.stop(now + 0.11);
  }

  /** Noble steel gleam chime when entering Aparar Real parry stance. */
  public playParryStance(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [880, 1320].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.025);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.22);
      g.gain.setValueAtTime(0.075, now + idx * 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + idx * 0.025);
      osc.stop(now + 0.26);
    });
  }

  /** Crisp high-impact metallic blade clash + steel ring when successfully parrying! */
  public playParryDeflect(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Sharp metallic clang overtones
    [1180, 1785, 2640, 3510].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 0.48);
      g.gain.setValueAtTime(idx < 2 ? 0.14 : 0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.52);
    });

    // Crisp impact transient burst
    const dur = 0.12;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / bufLen) * 6.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1600;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hp).connect(ng).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /** Rattling bone crack + 3 whistling homing bone spike launches for Espada de Ossos. */
  public playBoneSpikesLaunch(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [0, 0.055, 0.11].forEach((delay, idx) => {
      const t0 = now + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1150 + idx * 140, t0);
      bp.frequency.exponentialRampToValueAtTime(480, t0 + 0.18);
      bp.Q.value = 2.4;
      osc.frequency.setValueAtTime(620 + idx * 70, t0);
      osc.frequency.exponentialRampToValueAtTime(240, t0 + 0.18);
      g.gain.setValueAtTime(0.11, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.19);
      osc.connect(bp).connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.21);
    });
  }

  /** Fast spinning curved-blade air slice for Cimitarra Torvelinho Defensivo. */
  public playScimitarWhirlTick(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.16;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(980, now);
    bp.frequency.exponentialRampToValueAtTime(1950, now + dur * 0.5);
    bp.frequency.exponentialRampToValueAtTime(760, now + dur);
    bp.Q.value = 2.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /** Crisp steel deflection ping when Cimitarra's spinning guard blocks a frontal hit or projectile. */
  public playScimitarDeflect(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [1520, 2280].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.18);
      g.gain.setValueAtTime(idx === 0 ? 0.11 : 0.075, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    });
  }

  /** Ceremonial cool arcane hum while holding O Anzol to chest during Voto Arcano. */
  public playArcaneVowCharge(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.85;
    [293.66, 440].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + dur);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.09 : 0.06, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  }

  /** Cool crystalline protective chord when Voto Arcano completes (-48% magic damage). */
  public playArcaneVowReady(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [440, 659.25, 880, 1174.66].forEach((freq, idx) => {
      const t0 = now + idx * 0.04;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.09, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.55);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.58);
    });
  }

  /** Snappy high-speed metallic flick for agile dagger slashes & Rajada Tripla. */
  public playDaggerSlash(pitch = 1.0): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.085;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * Math.exp(-t * 2.8);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400 * pitch, now);
    bp.frequency.exponentialRampToValueAtTime(980 * pitch, now + dur);
    bp.Q.value = 2.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.015);

    // Subtle crisp steel edge glint
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(920 * pitch, now + 0.065);
    og.gain.setValueAtTime(0.055, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(og).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /** Crisp warm ivory-gold chime when activating Adaga de Marfim's Foco de Marfim (+ATK). */
  public playIvoryFocus(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, idx) => {
      const t0 = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t0 + 0.28);
      g.gain.setValueAtTime(0.085, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.3);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.32);
    });
  }

  /** Light agile wind-rush swoosh when activating Adaga de Cavalheiro's Passo Ligeiro (+Speed). */
  public playSwiftStep(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.24;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + dur * 0.55);
    bp.frequency.exponentialRampToValueAtTime(950, now + dur);
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.16);
    og.gain.setValueAtTime(0.06, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(og).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Heavy wide crescent cleaver slash for Faca de Açougueiro's Corte em Meia-Lua. */
  public playButcherCrescent(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.22;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * Math.exp(-t * 1.4);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1350, now);
    bp.frequency.exponentialRampToValueAtTime(340, now + dur);
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.18);
    og.gain.setValueAtTime(0.09, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(og).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  /** Brutal heavy counter-slash + kinetic knockback thud for Adaga de Aparagem's riposte! */
  public playDaggerRiposte(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Deep kinetic impact punch
    const bass = ctx.createOscillator();
    const bg = ctx.createGain();
    bass.type = 'triangle';
    bass.frequency.setValueAtTime(195, now + 0.04);
    bass.frequency.exponentialRampToValueAtTime(42, now + 0.34);
    bg.gain.setValueAtTime(0.28, now + 0.04);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    bass.connect(bg).connect(ctx.destination);
    bass.start(now + 0.04);
    bass.stop(now + 0.38);

    // Razor steel riposte slice overtone
    const slice = ctx.createOscillator();
    const sg = ctx.createGain();
    slice.type = 'sawtooth';
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1100;
    slice.frequency.setValueAtTime(2150, now + 0.03);
    slice.frequency.exponentialRampToValueAtTime(640, now + 0.24);
    sg.gain.setValueAtTime(0.16, now + 0.03);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    slice.connect(hp).connect(sg).connect(ctx.destination);
    slice.start(now + 0.03);
    slice.stop(now + 0.28);
  }

  /** Colossal heavy steel-on-stone smash for Zweihander's Esmagamento Colossal. */
  public playColossalSmash(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Deep earth-shaking impact thump
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(105, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.44);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.36, now + 0.012);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.5);

    // Metallic greatsword ring + stone crack noise
    const dur = 0.36;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / len) * 4.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1450, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + dur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.28, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp).connect(ng).connect(ctx.destination);
    src.start(now);

    const clang = ctx.createOscillator();
    const cg = ctx.createGain();
    clang.type = 'triangle';
    clang.frequency.setValueAtTime(420, now);
    clang.frequency.exponentialRampToValueAtTime(145, now + 0.28);
    cg.gain.setValueAtTime(0.14, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    clang.connect(cg).connect(ctx.destination);
    clang.start(now);
    clang.stop(now + 0.32);
  }

  /** Subtle steel draw/sheath chime when toggling Katana Defensive Stance. */
  public playKatanaStanceToggle(active: boolean): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(active ? 860 : 1220, now);
    osc.frequency.exponentialRampToValueAtTime(active ? 1480 : 620, now + 0.16);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Crisp metallic steel clash when Katana Defensive Stance auto-blocks an incoming attack. */
  public playKatanaAutoBlock(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    for (const [freq, decay, vol] of [
      [1920, 0.22, 0.15],
      [2740, 0.18, 0.11],
      [1180, 0.26, 0.10],
    ] as const) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + decay);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + decay);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decay + 0.02);
    }

    // Crisp spark impact transient
    const len = Math.max(1, Math.floor(ctx.sampleRate * 0.08));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / len) * 9.0);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.2, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    src.connect(hp).connect(ng).connect(ctx.destination);
    src.start(now);
  }

  /** Crackling 360° thunderclap & electric discharge for Espada de Dente de Enguia. */
  public playElectricDischarge(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.46;

    // Electric snap crackle noise
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const crack = Math.random() > 0.82 ? 1.8 : 0.7;
      data[i] = (Math.random() * 2 - 1) * crack * Math.exp(-t * 4.2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    bp.Q.value = 1.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.28, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(ng).connect(ctx.destination);
    src.start(now);

    // Sub-thunder punch
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    sub.frequency.setValueAtTime(145, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.36);
    sg.gain.setValueAtTime(0.22, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    sub.connect(lp).connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.4);
  }

  /** Soft reverent golden chime while kneeling for Prece Dourada. */
  public playGoldenPrayerCharge(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    for (const [freq, delay] of [
      [440, 0],
      [659.25, 0.14],
    ] as const) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(0.085, now + delay + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.65);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.68);
    }
  }

  /** Radiant harmonic triad when Prece Dourada completes and stamina blessing activates. */
  public playGoldenPrayerReady(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    for (const [freq, delay] of [
      [523.25, 0],
      [659.25, 0.06],
      [783.99, 0.12],
      [1046.5, 0.18],
    ] as const) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(0.095, now + delay + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.56);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.6);
    }
  }

  /** Crystalline frost lock sound when Freeze procs on an enemy. */
  public playIceFreeze(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    for (const [freq, delay] of [
      [1680, 0],
      [2340, 0.035],
      [3120, 0.07],
    ] as const) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + delay + 0.24);
      g.gain.setValueAtTime(0.09, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.26);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.28);
    }
  }

  /** Crisp shattering glass/ice crack when Freeze ends or frozen enemy breaks. */
  public playIceShatter(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.24;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / len) * 6.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2600;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hp).connect(g).connect(ctx.destination);
    src.start(now);

    for (const freq of [2950, 3840]) {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, now + 0.14);
      og.gain.setValueAtTime(0.06, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(og).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }
  }

  /** Swift icy needle thrust whistle for Rapieira Congelada's Rajada Gélida. */
  public playFrostThrust(step = 0): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const pitch = 1 + step * 0.11;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1480 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(640 * pitch, now + 0.1);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Short organic double-gulp followed by a gentle restorative chime shimmer for HP/MP potions. */
  public playPotionDrink(kind: 'hp' | 'mp'): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Two soft liquid gulp envelopes
    const gulps = [
      { t: 0.0, f0: 215, f1: 118, dur: 0.11 },
      { t: 0.13, f0: 268, f1: 142, dur: 0.12 },
    ];
    for (const g of gulps) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(g.f0, now + g.t);
      osc.frequency.exponentialRampToValueAtTime(g.f1, now + g.t + g.dur);
      gain.gain.setValueAtTime(0.001, now + g.t);
      gain.gain.linearRampToValueAtTime(0.11, now + g.t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + g.t + g.dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + g.t);
      osc.stop(now + g.t + g.dur + 0.02);
    }

    // Soft airy restorative shimmer (ruby warmth for HP, sapphire crystal for MP)
    const freqs = kind === 'hp' ? [523.25, 659.25, 783.99] : [587.33, 880.0, 1174.66];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + 0.16 + idx * 0.045;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.055, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  /** Dry sharp metallic pickaxe strike for Picareta de Mineração's triple overhead slam. */
  public playPickaxeStrike(step = 0): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.22;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const base = 760 + step * 65;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    const clink = ctx.createOscillator();
    const cg = ctx.createGain();
    clink.type = 'sine';
    clink.frequency.setValueAtTime(1680 + step * 110, now);
    clink.frequency.exponentialRampToValueAtTime(1120, now + 0.14);
    cg.gain.setValueAtTime(0.11, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    clink.connect(cg).connect(ctx.destination);
    clink.start(now);
    clink.stop(now + 0.16);
  }

  /** Heavy upward stone-club thud and launch whoosh for Martelo de Pedra. */
  public playStoneUppercut(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(64, now);
    sub.frequency.exponentialRampToValueAtTime(185, now + 0.16);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.44);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.32, now + 0.02);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.48);
  }

  /** Radiant descending sacred beam chord for Machado Sagrado's Luz Celestial. */
  public playHeavenlyLightBlast(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const freqs = [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.02);
      g.gain.setValueAtTime(0.001, now + idx * 0.02);
      g.gain.linearRampToValueAtTime(idx < 2 ? 0.11 : 0.075, now + 0.08 + idx * 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + idx * 0.02);
      osc.stop(now + 1.1);
    });
  }

  /** Deep earth-shaking radial shockwave boom for Machado Bi-Laminado's Pisão Sísmico. */
  public playSeismicStomp(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.56;
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(124, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + dur);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.38, now + 0.01);
    sg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + dur + 0.03);

    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / bufLen) * 3.8);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(760, now);
    lp.frequency.exponentialRampToValueAtTime(110, now + dur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.28, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp).connect(ng).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /** Ground-splitting crunch + bone rattle for Machado de Ossos's Erupção de Espinhos Ósseos. */
  public playBoneSpikeEruption(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.42);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.28, now + 0.015);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    sub.connect(lp).connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.46);

    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.045;
      const clack = ctx.createOscillator();
      const cg = ctx.createGain();
      clack.type = 'triangle';
      clack.frequency.setValueAtTime(640 + i * 115, t);
      clack.frequency.exponentialRampToValueAtTime(220, t + 0.08);
      cg.gain.setValueAtTime(0.11, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      clack.connect(cg).connect(ctx.destination);
      clack.start(t);
      clack.stop(t + 0.1);
    }
  }

  /** Crystalline freezing gale wave for Machado da Geada's Onda de Neblina Gélida. */
  public playFrostMistWave(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.65;
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufLen) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(2600, now + dur * 0.6);
    bp.Q.value = 1.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(ng).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    for (const f of [1396.9, 1760, 2093]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(f * 1.06, now + 0.48);
      g.gain.setValueAtTime(0.06, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + 0.04);
      osc.stop(now + 0.52);
    }
  }

  /** Deep earth-trembling colossal war roar for Maça Grande. */
  public playColossalRoar(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.85;
    for (const baseF of [74, 98, 111]) {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseF * 1.15, now);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.68, now + dur);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(580, now);
      lp.frequency.exponentialRampToValueAtTime(190, now + dur);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(lp).connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }
  }

  /** Noble metallic pin + radiant light chime for Machado Real. */
  public playRoyalAxePin(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.25);
    sg.gain.setValueAtTime(0.32, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.28);

    for (const f of [523.25, 783.99, 1046.5]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + 0.04);
      g.gain.setValueAtTime(0.075, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + 0.04);
      osc.stop(now + 0.68);
    }
  }

  /** Low spreading darkness rumble for Lança de Sangue Negro. */
  public playDarkGroundWave(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const g = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.58);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.exponentialRampToValueAtTime(95, now + 0.58);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    sub.connect(lp).connect(g).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.65);
  }

  /** Rhythmic ritual chime & bone rattle for Lança de Ritual dance. */
  public playRitualDance(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.095, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /** Fast metallic whirr for Lança Multifaceta boomerang orbit. */
  public playTwinbladeOrbit(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.16;
      const osc = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190 + i * 25, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.09);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.18);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(640, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      osc.connect(bp).connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }

  /** Metallic silver detach chime for Castiçal do Inquisitor floating prongs. */
  public playInquisitorDetach(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    for (const f of [659.25, 987.77, 1318.51]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.03, now + 0.42);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    }
  }

  /** Liquid hiss/splash for Adaga de Presa Venenosa. */
  public playVenomSplash(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.24);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(340, now + 0.24);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(bp).connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  /** Crisp fast wind dash whoosh for Adaga Nobre Antiga / Adaga de Bandido. */
  public playQuickDodge(pitch = 1.0): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(125 * pitch, now + 0.16);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /** Fine metallic blade spin chime for Adaga Curva Postura de Combate. */
  public playCurvedStance(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    for (const f of [880, 1318.51]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.24);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  }

  /** Wet crimson slash arc throw SFX for Adaga Ritualística. */
  public playBloodArcThrow(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.26);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(280, now + 0.26);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(lp).connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Crystalline shard chime burst for Adaga de Cristal. */
  public playCrystalVolley(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const freqs = [1174.66, 1567.98, 2093.0];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.032;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, t + 0.14);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  /** Dark wet slice + low pulse for Adaga Turva Pacto de Sangue arm cut. */
  public playBloodPactCut(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.28);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.31);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.33);
  }

  /** Crisp silver-gold blink flash SFX for Adaga do Antigo Herói. */
  public playBlinkStep(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.22);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.13, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** Ethereal spectral shimmer for Adaga Umbral Passagem para o Umbral. */
  public playUmbralPhase(): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    for (const f of [329.63, 493.88, 659.25]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.78, now + 0.55);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.065, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    }
  }

  /** Soft serpent hiss for Adaga da Serpente summon & bite. */
  public playSerpentHiss(isBite = false): void {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isBite ? 420 : 290, now);
    osc.frequency.exponentialRampToValueAtTime(isBite ? 120 : 195, now + (isBite ? 0.16 : 0.36));
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isBite ? 1600 : 2100, now);
    bp.Q.value = 2.4;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(isBite ? 0.11 : 0.09, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isBite ? 0.18 : 0.38));
    osc.connect(bp).connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isBite ? 0.2 : 0.4));
  }
}

export const soundSynth = new SoundSynth();
