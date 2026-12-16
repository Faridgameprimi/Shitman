// data.js - Sistem Penyimpanan Data Pemain, Akun, Ekonomi & Level
const DataManager = (() => {
  const DB_KEY = "ab_stickman_users_db_v1";
  const SESSION_KEY = "ab_stickman_current_user_v1";

  const DEV_ACCOUNT = {
    username: "Mrfarid",
    password: "farid@255",
    role: "developer",
    level: 99,
    xp: 0,
    money: 999999,
    unlockedCharacters: [
      "tsc", "tco", "tdl", "king_orange", "victim",
      "herobrine", "purple", "green", "yellow", "red", "blue"
    ],
    equippedCharacter: "tsc",
    ownedCosmetics: [
      "aura_awakened", "crown_flame", "virabands", "halo_command",
      "sword_diamond", "wings_elytra", "headphones_green",
      "visor_redstone", "cape_alchemist", "mist_shadow"
    ],
    equippedCosmetic: "aura_awakened",
    wins: 99,
    matches: 99,
    keybinds: null
  };

  function getDB() {
    let db = {};
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) db = JSON.parse(raw);
    } catch (e) {
      db = {};
    }
    // Pastikan akun developer Mrfarid selalu terdaftar di database
    if (!db["Mrfarid"]) {
      db["Mrfarid"] = JSON.parse(JSON.stringify(DEV_ACCOUNT));
      saveDB(db);
    }
    return db;
  }

  function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function findUsernameKey(db, username) {
    const lower = username.trim().toLowerCase();
    return Object.keys(db).find(k => k.toLowerCase() === lower) || null;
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

    const db = getDB();
    // Cek apakah akun sudah pernah didaftarkan (tidak bisa didaftarkan lagi!)
    if (findUsernameKey(db, cleanUser)) {
      return { ok: false, message: "Username '" + cleanUser + "' sudah terdaftar! Tidak bisa daftar ulang dengan nama yang sama." };
    }

    const newUser = {
      username: cleanUser,
      password: cleanPass,
      role: "player",
      level: 1,
      xp: 0,
      money: 500,
      unlockedCharacters: ["tsc"],
      equippedCharacter: "tsc",
      ownedCosmetics: [],
      equippedCosmetic: null,
      wins: 0,
      matches: 0,
      keybinds: null
    };

    db[cleanUser] = newUser;
    saveDB(db);
    localStorage.setItem(SESSION_KEY, cleanUser);
    return { ok: true, user: newUser, message: "Registrasi berhasil! Selamat datang, " + cleanUser + "!" };
  }

  function login(username, password) {
    const cleanUser = (username || "").trim();
    const cleanPass = (password || "").trim();

    if (!cleanUser || !cleanPass) {
      return { ok: false, message: "Masukkan username dan password!" };
    }

    const db = getDB();
    const exactKey = findUsernameKey(db, cleanUser);
    if (!exactKey) {
      return { ok: false, message: "Akun tidak ditemukan! Silakan register terlebih dahulu." };
    }

    const user = db[exactKey];
    if (user.password !== cleanPass) {
      return { ok: false, message: "Password salah!" };
    }

    localStorage.setItem(SESSION_KEY, exactKey);
    return { ok: true, user, message: "Login berhasil! Selamat datang kembali, " + exactKey + "." };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getCurrentUser() {
    const sessionUser = localStorage.getItem(SESSION_KEY);
    if (!sessionUser) return null;
    const db = getDB();
    const exactKey = findUsernameKey(db, sessionUser);
    return exactKey ? db[exactKey] : null;
  }

  function updateCurrentUser(updaterFn) {
    const user = getCurrentUser();
    if (!user) return null;
    const db = getDB();
    updaterFn(user);
    db[user.username] = user;
    saveDB(db);
    return user;
  }

  function addMatchReward(coins, xpGain, isWin) {
    let leveledUp = false;
    const user = updateCurrentUser(u => {
      u.money = Math.max(0, (u.money || 0) + coins);
      u.xp = (u.xp || 0) + xpGain;
      u.matches = (u.matches || 0) + 1;
      if (isWin) u.wins = (u.wins || 0) + 1;

      let needed = u.level * 250;
      while (u.xp >= needed) {
        u.xp -= needed;
        u.level += 1;
        u.money += u.level * 100;
        leveledUp = true;
        needed = u.level * 250;
      }
    });
    return { user, leveledUp };
  }

  function isDeveloper() {
    const u = getCurrentUser();
    return u && (u.role === "developer" || u.username === "Mrfarid");
  }

  function adminUpdateUser(targetUsername, changes) {
    const db = getDB();
    const key = findUsernameKey(db, targetUsername);
    if (!key) return false;
    Object.assign(db[key], changes);
    saveDB(db);
    return true;
  }

  function adminDeleteUser(targetUsername) {
    if (targetUsername.toLowerCase() === "mrfarid") return false;
    const db = getDB();
    const key = findUsernameKey(db, targetUsername);
    if (!key) return false;
    delete db[key];
    saveDB(db);
    return true;
  }

  function exportJSON() {
    return JSON.stringify(getDB(), null, 2);
  }

  function importJSON(jsonStr) {
    try {
      const parsed = JSON.parse(jsonStr);
      if (typeof parsed !== "object" || !parsed) return false;
      saveDB(parsed);
      return true;
    } catch (e) {
      return false;
    }
  }

  return {
    getDB,
    saveDB,
    register,
    login,
    logout,
    getCurrentUser,
    updateCurrentUser,
    addMatchReward,
    isDeveloper,
    adminUpdateUser,
    adminDeleteUser,
    exportJSON,
    importJSON
  };
})();
