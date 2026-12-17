// data.js - Player Accounts, Economy, Unlocks, Cosmetics, Controls, Graphics & Multiplayer Settings
const GameData = (() => {
  const STORAGE_KEY = "ab_stickman_fight_accounts_v1";
  const SESSION_KEY = "ab_stickman_fight_session_v1";
  const SETTINGS_KEY = "ab_stickman_fight_settings_v1";

  const DEFAULT_SETTINGS = {
    mobileDualAnalog: false,
    controlMode: "hybrid", // analog | keybind | hybrid
    soundEnabled: true,
    musicEnabled: true,
    selectedStage: "desktop_arena",
    selectedCharacter: "tsc",
    enemyCharacter: "tco",
    botDifficulty: "normal",
    // Control & Skill Size Settings (60% - 150%)
    controlSize: 100,
    skillSize: 100,
    controlOpacity: 92,
    showFpsCounter: true,
    // Performance & Match Timer Settings
    graphicsQuality: "balanced", // 'performance' | 'balanced' | 'high'
    roundDuration: 99,           // 60 | 99 | 120 | 0 (unlimited)
    // Optional custom internet JSON DB URL (e.g., Firebase Realtime DB)
    customRelayUrl: "",
    // Developer Physics & Debug Settings
    gravityScale: 1.0,
    gameSpeed: 1.0,
    awakenRate: 1.0,
    devGodMode: false,
    hitboxDebug: false
  };

  function getAccounts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveAccounts(accounts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    } catch (e) {}
  }

  let cachedSettings = null;

  function getSettings() {
    if (cachedSettings) return cachedSettings;
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      cachedSettings = raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
    } catch (e) {
      cachedSettings = { ...DEFAULT_SETTINGS };
    }
    return cachedSettings;
  }

  function saveSettings(partial) {
    const current = getSettings();
    const updated = { ...current, ...partial };
    cachedSettings = updated;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    } catch (e) {}
    applyControlVisualSettings(updated);
    return updated;
  }

  function resetSettings() {
    const fresh = { ...DEFAULT_SETTINGS };
    cachedSettings = fresh;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(fresh));
    } catch (e) {}
    applyControlVisualSettings(fresh);
    return fresh;
  }

  function applyControlVisualSettings(settingsObj) {
    const s = settingsObj || getSettings();
    const root = document.documentElement;
    const ctrlScale = Math.max(0.6, Math.min(1.5, (Number(s.controlSize) || 100) / 100));
    const skScale = Math.max(0.6, Math.min(1.5, (Number(s.skillSize) || 100) / 100));
    const opacity = Math.max(0.35, Math.min(1.0, (Number(s.controlOpacity) || 92) / 100));

    root.style.setProperty("--control-scale", ctrlScale.toFixed(3));
    root.style.setProperty("--skill-scale", skScale.toFixed(3));
    root.style.setProperty("--control-opacity", opacity.toFixed(2));
    document.body.setAttribute("data-gfx", s.graphicsQuality || "balanced");
    document.body.setAttribute("data-control-mode", s.controlMode || "hybrid");
  }

  function getCurrentUsername() {
    try {
      return localStorage.getItem(SESSION_KEY) || null;
    } catch (e) {
      return null;
    }
  }

  function getCurrentUser() {
    const username = getCurrentUsername();
    if (!username) return null;
    const accounts = getAccounts();
    return accounts[username.toLowerCase()] || null;
  }

  function register(username, password) {
    const cleanUser = (username || "").trim();
    const cleanPass = (password || "").trim();

    if (cleanUser.length < 3) {
      return { ok: false, message: "Username minimal 3 karakter!" };
    }
    if (cleanPass.length < 4) {
      return { ok: false, message: "Password minimal 4 karakter!" };
    }
    if (cleanUser.toLowerCase() === "mrfarid") {
      return { ok: false, message: "Username ini sudah terdaftar / reserved!" };
    }

    const accounts = getAccounts();
    const key = cleanUser.toLowerCase();
    if (accounts[key]) {
      return { ok: false, message: "Akun dengan username ini sudah terdaftar!" };
    }

    const newUser = {
      username: cleanUser,
      password: cleanPass,
      money: 600,
      level: 1,
      xp: 0,
      unlockedCharacters: ["tsc", "red", "blue"],
      ownedCosmetics: ["none"],
      equippedCosmetic: "none",
      wins: 0,
      losses: 0,
      createdAt: new Date().toISOString()
    };

    accounts[key] = newUser;
    saveAccounts(accounts);
    localStorage.setItem(SESSION_KEY, key);
    return { ok: true, user: newUser, message: "Registrasi berhasil! Selamat datang, " + cleanUser };
  }

  function login(username, password) {
    const cleanUser = (username || "").trim();
    const cleanPass = (password || "").trim();
    const accounts = getAccounts();
    const key = cleanUser.toLowerCase();
    const user = accounts[key];

    if (!user) {
      return { ok: false, message: "Akun tidak ditemukan! Silakan register dulu." };
    }
    if (user.password !== cleanPass) {
      return { ok: false, message: "Password salah! Coba lagi." };
    }

    localStorage.setItem(SESSION_KEY, key);
    return { ok: true, user, message: "Login berhasil! Selamat datang kembali, " + user.username };
  }

  function logout() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function updateCurrentUser(mutatorFn) {
    const key = getCurrentUsername();
    if (!key) return null;
    const accounts = getAccounts();
    if (!accounts[key]) return null;
    mutatorFn(accounts[key]);
    saveAccounts(accounts);
    return accounts[key];
  }

  function addMatchReward(coins, xpGain, isWin) {
    return updateCurrentUser((user) => {
      user.money = Math.max(0, (user.money || 0) + coins);
      user.xp = (user.xp || 0) + xpGain;
      if (isWin) user.wins = (user.wins || 0) + 1;
      else user.losses = (user.losses || 0) + 1;

      let needed = user.level * 150;
      while (user.xp >= needed) {
        user.xp -= needed;
        user.level += 1;
        user.money += 150;
        needed = user.level * 150;
      }
    });
  }

  function unlockCharacter(charId, cost) {
    const user = getCurrentUser();
    if (!user) return { ok: false, message: "Login dulu untuk membeli karakter!" };
    if (user.unlockedCharacters.includes(charId)) {
      return { ok: false, message: "Karakter sudah dimiliki!" };
    }
    if (user.money < cost) {
      return { ok: false, message: "Money tidak cukup! Butuh " + cost + " Coins." };
    }
    const updated = updateCurrentUser((u) => {
      u.money -= cost;
      u.unlockedCharacters.push(charId);
    });
    return { ok: true, user: updated, message: "Karakter berhasil di-unlock!" };
  }

  function buyOrEquipCosmetic(cosmeticId, cost) {
    const user = getCurrentUser();
    if (!user) return { ok: false, message: "Login dulu untuk memakai cosmetics!" };

    if (user.ownedCosmetics.includes(cosmeticId)) {
      const updated = updateCurrentUser((u) => {
        u.equippedCosmetic = cosmeticId;
      });
      return { ok: true, user: updated, message: "Cosmetic dipasang!" };
    }

    if (user.money < cost) {
      return { ok: false, message: "Money tidak cukup! Butuh " + cost + " Coins." };
    }

    const updated = updateCurrentUser((u) => {
      u.money -= cost;
      u.ownedCosmetics.push(cosmeticId);
      u.equippedCosmetic = cosmeticId;
    });
    return { ok: true, user: updated, message: "Cosmetic dibeli & dipasang!" };
  }

  function adminGetAllAccounts() {
    return Object.values(getAccounts());
  }

  function adminCreateAccount(username, password, money = 1000, level = 1) {
    const cleanUser = (username || "").trim();
    const cleanPass = (password || "").trim();
    if (cleanUser.length < 3 || cleanPass.length < 4) {
      return { ok: false, message: "Username min 3 huruf & password min 4 huruf!" };
    }
    const accounts = getAccounts();
    const key = cleanUser.toLowerCase();
    if (accounts[key]) {
      return { ok: false, message: "Username sudah ada!" };
    }
    accounts[key] = {
      username: cleanUser,
      password: cleanPass,
      money: Math.max(0, Number(money) || 0),
      level: Math.max(1, Number(level) || 1),
      xp: 0,
      unlockedCharacters: ["tsc", "red", "blue"],
      ownedCosmetics: ["none"],
      equippedCosmetic: "none",
      wins: 0,
      losses: 0,
      createdAt: new Date().toISOString()
    };
    saveAccounts(accounts);
    return { ok: true, message: "Akun player baru berhasil dibuat!" };
  }

  function adminUpdateAccount(username, patch) {
    const accounts = getAccounts();
    const key = username.toLowerCase();
    if (!accounts[key]) return false;
    accounts[key] = { ...accounts[key], ...patch };
    saveAccounts(accounts);
    return true;
  }

  function adminDeleteAccount(username) {
    const accounts = getAccounts();
    const key = username.toLowerCase();
    if (!accounts[key]) return false;
    delete accounts[key];
    saveAccounts(accounts);
    if (getCurrentUsername() === key) logout();
    return true;
  }

  return {
    DEFAULT_SETTINGS,
    getSettings,
    saveSettings,
    resetSettings,
    applyControlVisualSettings,
    getCurrentUser,
    register,
    login,
    logout,
    addMatchReward,
    unlockCharacter,
    buyOrEquipCosmetic,
    adminGetAllAccounts,
    adminCreateAccount,
    adminUpdateAccount,
    adminDeleteAccount
  };
})();
