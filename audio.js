// ============================================================
// 16-bit 复古音频引擎（纯 Web Audio API 合成，零外部依赖）
// + 老张专属语音播放器（播放时自动暂停 BGM）
// ============================================================

(function () {
  const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50
  };

  // 温暖八音盒风圣诞组曲（We Wish You a Merry Christmas + 轻柔冬夜间奏）
  const BGM_SEQUENCE = [
    // Phrase 1: We wish you a Merry Christmas
    { m: "D4", b: "G3", d: 1 },
    { m: "G4", b: "G3", d: 1 }, { m: "G4", b: null, d: 0.5 }, { m: "A4", b: null, d: 0.5 }, { m: "G4", b: "B3", d: 0.5 }, { m: "Fs4", b: null, d: 0.5 },
    { m: "E4", b: "C3", d: 1 }, { m: "E4", b: null, d: 1 }, { m: "E4", b: "C3", d: 1 },
    // Phrase 2: We wish you a Merry Christmas
    { m: "A4", b: "A3", d: 1 }, { m: "A4", b: null, d: 0.5 }, { m: "B4", b: null, d: 0.5 }, { m: "A4", b: "A3", d: 0.5 }, { m: "G4", b: null, d: 0.5 },
    { m: "Fs4", b: "D3", d: 1 }, { m: "D4", b: null, d: 1 }, { m: "D4", b: "D3", d: 1 },
    // Phrase 3: We wish you a Merry Christmas
    { m: "B4", b: "G3", d: 1 }, { m: "B4", b: null, d: 0.5 }, { m: "C5", b: null, d: 0.5 }, { m: "B4", b: "G3", d: 0.5 }, { m: "A4", b: null, d: 0.5 },
    { m: "G4", b: "E3", d: 1 }, { m: "E4", b: null, d: 1 }, { m: "D4", b: "C3", d: 0.5 }, { m: "D4", b: null, d: 0.5 },
    // Phrase 4: And a Happy New Year
    { m: "E4", b: "C3", d: 1 }, { m: "A4", b: "D3", d: 1 }, { m: "Fs4", b: "D3", d: 1 },
    { m: "G4", b: "G3", d: 2 }, { m: null, b: "D3", d: 1 },
    // Gentle cozy music-box bridge (Jingle Bells cozy refrain)
    { m: "B4", b: "G3", d: 1 }, { m: "B4", b: null, d: 1 }, { m: "B4", b: "B3", d: 2 },
    { m: "B4", b: "G3", d: 1 }, { m: "B4", b: null, d: 1 }, { m: "B4", b: "B3", d: 2 },
    { m: "B4", b: "G3", d: 1 }, { m: "D5", b: null, d: 1 }, { m: "G4", b: "E3", d: 1.5 }, { m: "A4", b: null, d: 0.5 },
    { m: "B4", b: "G3", d: 3 }, { m: null, b: "D3", d: 1 },
    { m: "C5", b: "C3", d: 1 }, { m: "C5", b: null, d: 1 }, { m: "C5", b: "C3", d: 1.5 }, { m: "C5", b: null, d: 0.5 },
    { m: "C5", b: "G3", d: 1 }, { m: "B4", b: null, d: 1 }, { m: "B4", b: "G3", d: 1 }, { m: "B4", b: null, d: 1 },
    { m: "D5", b: "D3", d: 1 }, { m: "D5", b: null, d: 1 }, { m: "C5", b: "D3", d: 1 }, { m: "A4", b: null, d: 1 },
    { m: "G4", b: "G3", d: 3 }, { m: null, b: "D3", d: 1 }
  ];

  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.bgmEnabled = true;
      this.bgmPlaying = false;
      this.bgmPausedForVoice = false;
      this.stepIndex = 0;
      this.bgmTimer = null;
      this.beatMs = 310;
      this.voiceEl = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      this.ensureContext();
    }

    playTone(freq, duration, type = "triangle", volume = 0.08, delay = 0, slideTo = null) {
      const ctx = this.ensureContext();
      if (!ctx || !freq) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    }

    startBgm() {
      if (!this.bgmEnabled || this.bgmPausedForVoice || this.bgmPlaying) return;
      if (!this.ensureContext()) return;
      this.bgmPlaying = true;
      this.scheduleNextNote();
    }

    stopBgm() {
      this.bgmPlaying = false;
      if (this.bgmTimer) {
        clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    toggleBgm() {
      this.bgmEnabled = !this.bgmEnabled;
      if (this.bgmEnabled && !this.bgmPausedForVoice) {
        this.startBgm();
      } else {
        this.stopBgm();
      }
      return this.bgmEnabled;
    }

    pauseBgmForVoice() {
      this.bgmPausedForVoice = true;
      this.stopBgm();
    }

    resumeBgmAfterVoice() {
      this.bgmPausedForVoice = false;
      if (this.bgmEnabled) {
        this.startBgm();
      }
    }

    scheduleNextNote() {
      if (!this.bgmPlaying || !this.bgmEnabled || this.bgmPausedForVoice) return;
      const step = BGM_SEQUENCE[this.stepIndex % BGM_SEQUENCE.length];
      this.stepIndex = (this.stepIndex + 1) % BGM_SEQUENCE.length;

      const durSec = (step.d * this.beatMs) / 1000;
      if (step.m && NOTE_FREQ[step.m]) {
        // 温暖八音盒音色：主音三角波 + 极轻高八度泛音
        this.playTone(NOTE_FREQ[step.m], Math.max(0.18, durSec * 0.92), "triangle", 0.065);
        this.playTone(NOTE_FREQ[step.m] * 2, Math.max(0.1, durSec * 0.45), "sine", 0.016);
      }
      if (step.b && NOTE_FREQ[step.b]) {
        this.playTone(NOTE_FREQ[step.b], Math.max(0.24, durSec * 1.05), "sine", 0.045);
      }

      this.bgmTimer = setTimeout(() => this.scheduleNextNote(), step.d * this.beatMs);
    }

    // 各类 16-bit 交互音效
    sfxClick() {
      this.playTone(660, 0.06, "square", 0.045);
    }

    sfxKey() {
      this.playTone(540, 0.055, "triangle", 0.07);
    }

    sfxError() {
      this.playTone(220, 0.12, "sawtooth", 0.055, 0, 175);
      this.playTone(170, 0.16, "sawtooth", 0.055, 0.12, 130);
    }

    sfxUnlock() {
      const notes = ["C5", "E5", "G5", "C6"];
      notes.forEach((n, i) => {
        this.playTone(NOTE_FREQ[n], 0.16, "triangle", 0.08, i * 0.085);
      });
    }

    sfxStep() {
      this.playTone(150 + Math.random() * 35, 0.035, "triangle", 0.022, 0, 95);
    }

    sfxBlip(pitch = 520) {
      this.playTone(pitch + (Math.random() * 40 - 20), 0.03, "square", 0.022);
    }

    sfxChirp() {
      // 小太阳鹦鹉可爱清脆的“啾啾”声
      this.playTone(1320, 0.075, "sine", 0.075, 0, 1980);
      this.playTone(1480, 0.09, "sine", 0.075, 0.11, 2240);
    }

    sfxGift() {
      const notes = ["E5", "G5", "B5", "C6"];
      notes.forEach((n, i) => {
        this.playTone(NOTE_FREQ[n], 0.15, "triangle", 0.075, i * 0.075);
      });
    }

    sfxLightTier(tierIndex) {
      const scale = ["C5", "D5", "E5", "G5", "A5", "C6"];
      const f = NOTE_FREQ[scale[tierIndex % scale.length]];
      this.playTone(f, 0.28, "triangle", 0.09);
      this.playTone(f * 1.5, 0.22, "sine", 0.035, 0.04);
    }

    sfxFanfare() {
      const chord = [
        { n: "G4", t: 0, d: 0.14 },
        { n: "C5", t: 0.11, d: 0.14 },
        { n: "E5", t: 0.22, d: 0.16 },
        { n: "G5", t: 0.34, d: 0.48 },
        { n: "E5", t: 0.34, d: 0.48 },
        { n: "C5", t: 0.34, d: 0.48 }
      ];
      chord.forEach((c) => {
        this.playTone(NOTE_FREQ[c.n], c.d, "triangle", 0.08, c.t);
      });
    }

    sfxFirework() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      // 上升嗖声 + 烟花绽放白噪声
      this.playTone(340, 0.16, "sine", 0.03, 0, 880);
      const bufferSize = ctx.sampleRate * 0.22;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1100 + Math.random() * 600;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.06, ctx.currentTime + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.38);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(ctx.currentTime + 0.16);
    }
  }

  window.retroAudio = new RetroAudio();
})();
