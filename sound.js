// sound.js - Zero-Latency Pooled Sound Effects & Fight Soundtrack Engine (WAV + WebAudio Fallback)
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

  // Pre-warm audio pool for smooth 120 FPS playback with zero hitches
  const audioPool = {};
  Object.entries(files).forEach(([key, src]) => {
    if (key === "soundtrack") return;
    audioPool[key] = [];
    for (let i = 0; i < 4; i++) {
      const a = new Audio(src);
      a.preload = "auto";
      audioPool[key].push(a);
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

  function synthFallback(type) {
    try {
      ensureCtx();
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const now = audioCtx.currentTime;
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "punch") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.14);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (type === "kick") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.2);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (type === "block") {
        osc.type = "square";
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === "awaken") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(540, now + 0.45);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.linearRampToValueAtTime(680, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    } catch (e) {}
  }

  function play(type) {
    const settings = GameData.getSettings();
    if (!settings.soundEnabled) return;
    ensureCtx();

    const pool = audioPool[type];
    if (pool && pool.length > 0) {
      try {
        const idx = (poolIndex[type] || 0) % pool.length;
        poolIndex[type] = idx + 1;
        const audio = pool[idx];
        audio.currentTime = 0;
        audio.volume = type === "slam" ? 0.8 : 0.65;
        audio.play().catch(() => synthFallback(type));
        return;
      } catch (e) {}
    }
    synthFallback(type);
  }

  function startMusic() {
    const settings = GameData.getSettings();
    if (!settings.musicEnabled) return;
    ensureCtx();
    try {
      if (!bgmAudio) {
        bgmAudio = new Audio(files.soundtrack);
        bgmAudio.loop = true;
        bgmAudio.volume = 0.32;
      }
      bgmAudio.play().catch(() => {});
    } catch (e) {}
  }

  function stopMusic() {
    if (bgmAudio) {
      bgmAudio.pause();
      bgmAudio.currentTime = 0;
    }
  }

  return { play, startMusic, stopMusic };
})();
