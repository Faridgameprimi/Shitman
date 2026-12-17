// sound.js - Zero-Latency Pooled SFX, Soundtrack & WebAudio Arcade Cues
const SoundFX = (() => {
  const files = {
    punch: "sound/punch.wav",
    kick: "sound/kick.wav",
    block: "sound/block.wav",
    skill: "sound/skill.wav",
    slam: "sound/slam_crack.wav",
    awaken: "sound/awaken.wav",
    soundtrack: "sound/soundtrack.wav"
  };

  const audioPool = {};
  Object.entries(files).forEach(([key, src]) => {
    if (key === "soundtrack") return;
    audioPool[key] = [];
    for (let i = 0; i < 3; i++) {
      try {
        const a = new Audio(src);
        a.preload = "auto";
        audioPool[key].push(a);
      } catch (e) {}
    }
  });
  const poolIndex = {};

  let bgmAudio = null;
  let audioCtx = null;

  function ensureCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function unlock() {
    ensureCtx();
  }

  function tone(freqStart, freqEnd, duration, type = "sine", vol = 0.2, delay = 0) {
    try {
      ensureCtx();
      if (!audioCtx) return;
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  function synthCue(type) {
    switch (type) {
      case "countdown_tick":
        tone(520, 440, 0.16, "triangle", 0.24, 0);
        tone(1040, 880, 0.08, "sine", 0.1, 0);
        break;
      case "countdown_go":
        tone(523.25, 523.25, 0.36, "sawtooth", 0.16, 0);
        tone(783.99, 783.99, 0.36, "triangle", 0.22, 0.02);
        tone(1046.5, 1046.5, 0.45, "sine", 0.22, 0.04);
        break;
      case "ko":
        tone(180, 38, 0.65, "sawtooth", 0.26, 0);
        tone(110, 30, 0.72, "triangle", 0.22, 0.05);
        break;
      case "mp_match":
        tone(587.33, 587.33, 0.14, "triangle", 0.18, 0);
        tone(880, 880, 0.22, "triangle", 0.2, 0.1);
        break;
      case "ui_click":
        tone(680, 520, 0.05, "sine", 0.07, 0);
        break;
      case "punch":
        tone(160, 45, 0.14, "triangle", 0.22, 0);
        break;
      case "kick":
        tone(120, 38, 0.19, "sawtooth", 0.24, 0);
        break;
      case "block":
        tone(520, 420, 0.1, "square", 0.14, 0);
        break;
      case "awaken":
        tone(220, 560, 0.42, "sawtooth", 0.2, 0);
        break;
      default:
        tone(340, 660, 0.2, "sine", 0.16, 0);
    }
  }

  function play(type) {
    const settings = GameData.getSettings();
    if (!settings.soundEnabled) return;

    if (
      type === "countdown_tick" ||
      type === "countdown_go" ||
      type === "ko" ||
      type === "mp_match" ||
      type === "ui_click"
    ) {
      synthCue(type);
      return;
    }

    ensureCtx();
    const pool = audioPool[type];
    if (pool && pool.length > 0) {
      try {
        const idx = (poolIndex[type] || 0) % pool.length;
        poolIndex[type] = idx + 1;
        const audio = pool[idx];
        audio.currentTime = 0;
        audio.volume = type === "slam" ? 0.78 : 0.62;
        audio.play().catch(() => synthCue(type));
        return;
      } catch (e) {}
    }
    synthCue(type);
  }

  function startMusic() {
    const settings = GameData.getSettings();
    if (!settings.musicEnabled) return;
    ensureCtx();
    try {
      if (!bgmAudio) {
        bgmAudio = new Audio(files.soundtrack);
        bgmAudio.loop = true;
        bgmAudio.volume = 0.26;
      }
      bgmAudio.play().catch(() => {});
    } catch (e) {}
  }

  function stopMusic() {
    if (bgmAudio) {
      try {
        bgmAudio.pause();
        bgmAudio.currentTime = 0;
      } catch (e) {}
    }
  }

  return { play, startMusic, stopMusic, unlock };
})();
