// damage.js - Konfigurasi Nyawa (HP), Energi, Defense, Speed & Damage Setiap Skill
const DamageManager = (() => {
  const STORAGE_KEY = "ab_stickman_damage_cfg_v1";

  const DEFAULT_CONFIG = {
    tsc: {
      hp: 1150,
      maxEnergy: 100,
      speed: 6.4,
      defense: 0.20,
      basicDamage: 32,
      heavyDamage: 62,
      skills: {
        s1: { name: "Energy Manipulation", damage: 85, energy: 20, cooldown: 2.2 },
        s2: { name: "Energy Projection", damage: 135, energy: 35, cooldown: 4.5 },
        s3: { name: "Super Strength", damage: 110, energy: 25, cooldown: 3.5 },
        s4: { name: "Super Speed", damage: 95, energy: 25, cooldown: 3.8 },
        ult: { name: "Awakened Form", damage: 240, energy: 80, cooldown: 12.0 }
      }
    },
    tco: {
      hp: 1200,
      maxEnergy: 100,
      speed: 6.8,
      defense: 0.24,
      basicDamage: 36,
      heavyDamage: 68,
      skills: {
        s1: { name: "Fire Manipulation", damage: 95, energy: 20, cooldown: 2.0 },
        s2: { name: "Energy Projection", damage: 145, energy: 35, cooldown: 4.5 },
        s3: { name: "Super Strength", damage: 120, energy: 28, cooldown: 3.6 },
        s4: { name: "Super Speed", damage: 100, energy: 25, cooldown: 3.5 },
        ult: { name: "Energy Manipulation", damage: 265, energy: 85, cooldown: 12.5 }
      }
    },
    tdl: {
      hp: 1220,
      maxEnergy: 100,
      speed: 6.7,
      defense: 0.24,
      basicDamage: 38,
      heavyDamage: 72,
      skills: {
        s1: { name: "Virus Manipulation", damage: 100, energy: 22, cooldown: 2.3 },
        s2: { name: "Technology Manipulation", damage: 125, energy: 28, cooldown: 3.2 },
        s3: { name: "Energy Projection", damage: 150, energy: 38, cooldown: 4.8 },
        s4: { name: "Teleportation", damage: 90, energy: 25, cooldown: 3.6 },
        ult: { name: "Super Strength", damage: 275, energy: 85, cooldown: 13.0 }
      }
    },
    king_orange: {
      hp: 1300,
      maxEnergy: 110,
      speed: 5.5,
      defense: 0.26,
      basicDamage: 42,
      heavyDamage: 78,
      skills: {
        s1: { name: "Block Manipulation", damage: 105, energy: 22, cooldown: 2.4 },
        s2: { name: "Minecraft Icon Manipulation", damage: 115, energy: 25, cooldown: 3.0 },
        s3: { name: "Item Manipulation", damage: 130, energy: 30, cooldown: 3.6 },
        s4: { name: "Energy Projection", damage: 160, energy: 40, cooldown: 5.0 },
        ult: { name: "Reality Manipulation (Minecraft World)", damage: 300, energy: 90, cooldown: 14.0 }
      }
    },
    victim: {
      hp: 1120,
      maxEnergy: 100,
      speed: 6.1,
      defense: 0.22,
      basicDamage: 33,
      heavyDamage: 64,
      skills: {
        s1: { name: "Animation Manipulation", damage: 85, energy: 24, cooldown: 3.2 },
        s2: { name: "Combat Skills", damage: 110, energy: 25, cooldown: 2.8 },
        s3: { name: "Tactical Intelligence", damage: 135, energy: 28, cooldown: 4.0 },
        s4: { name: "Super Strength", damage: 125, energy: 30, cooldown: 3.8 },
        ult: { name: "Enhanced Durability", damage: 220, energy: 80, cooldown: 11.5 }
      }
    },
    herobrine: {
      hp: 1250,
      maxEnergy: 110,
      speed: 6.9,
      defense: 0.22,
      basicDamage: 37,
      heavyDamage: 70,
      skills: {
        s1: { name: "Teleportation", damage: 85, energy: 20, cooldown: 2.5 },
        s2: { name: "Illusion", damage: 115, energy: 30, cooldown: 4.2 },
        s3: { name: "Block Manipulation", damage: 130, energy: 30, cooldown: 3.6 },
        s4: { name: "Supernatural Powers", damage: 155, energy: 40, cooldown: 5.0 },
        ult: { name: "Supernatural Powers", damage: 285, energy: 85, cooldown: 13.0 }
      }
    },
    purple: {
      hp: 1020,
      maxEnergy: 100,
      speed: 7.4,
      defense: 0.14,
      basicDamage: 30,
      heavyDamage: 56,
      skills: {
        s1: { name: "Weapon Mastery", damage: 88, energy: 20, cooldown: 2.0 },
        s2: { name: "Parkour", damage: 96, energy: 22, cooldown: 2.6 },
        s3: { name: "Agility", damage: 82, energy: 20, cooldown: 2.8 },
        s4: { name: "Tactical Intelligence", damage: 118, energy: 30, cooldown: 3.8 },
        ult: { name: "Combat Skills", damage: 230, energy: 75, cooldown: 11.0 }
      }
    },
    green: {
      hp: 1060,
      maxEnergy: 100,
      speed: 7.1,
      defense: 0.16,
      basicDamage: 32,
      heavyDamage: 60,
      skills: {
        s1: { name: "Sound Manipulation (Music)", damage: 92, energy: 20, cooldown: 2.1 },
        s2: { name: "Weapon Skills", damage: 105, energy: 25, cooldown: 3.0 },
        s3: { name: "Agility", damage: 95, energy: 22, cooldown: 2.7 },
        s4: { name: "Combat Skills", damage: 120, energy: 30, cooldown: 3.6 },
        ult: { name: "Sound Manipulation (Music)", damage: 245, energy: 80, cooldown: 11.5 }
      }
    },
    yellow: {
      hp: 1000,
      maxEnergy: 115,
      speed: 6.2,
      defense: 0.15,
      basicDamage: 28,
      heavyDamage: 54,
      skills: {
        s1: { name: "Redstone Manipulation", damage: 94, energy: 20, cooldown: 2.1 },
        s2: { name: "Technology Creation", damage: 110, energy: 32, cooldown: 4.8 },
        s3: { name: "Engineering", damage: 102, energy: 24, cooldown: 3.0 },
        s4: { name: "Hacking", damage: 115, energy: 35, cooldown: 4.6 },
        ult: { name: "Technology Creation", damage: 250, energy: 80, cooldown: 12.0 }
      }
    },
    red: {
      hp: 1080,
      maxEnergy: 100,
      speed: 7.0,
      defense: 0.17,
      basicDamage: 34,
      heavyDamage: 64,
      skills: {
        s1: { name: "Animal Control", damage: 104, energy: 24, cooldown: 2.8 },
        s2: { name: "Weapon Skills", damage: 112, energy: 26, cooldown: 3.1 },
        s3: { name: "Agility", damage: 88, energy: 20, cooldown: 2.5 },
        s4: { name: "Combat Skills", damage: 122, energy: 30, cooldown: 3.6 },
        ult: { name: "Animal Control", damage: 245, energy: 80, cooldown: 11.5 }
      }
    },
    blue: {
      hp: 1010,
      maxEnergy: 115,
      speed: 6.4,
      defense: 0.15,
      basicDamage: 29,
      heavyDamage: 55,
      skills: {
        s1: { name: "Potion Brewing", damage: 96, energy: 22, cooldown: 2.3 },
        s2: { name: "Alchemy", damage: 60, energy: 28, cooldown: 4.5 },
        s3: { name: "Item Usage", damage: 108, energy: 26, cooldown: 3.0 },
        s4: { name: "Survival Skills", damage: 95, energy: 22, cooldown: 3.2 },
        ult: { name: "Potion Brewing", damage: 240, energy: 80, cooldown: 11.5 }
      }
    }
  };

  let currentConfig = loadConfig();

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return deepMerge(JSON.parse(JSON.stringify(DEFAULT_CONFIG)), parsed);
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }

  function deepMerge(target, source) {
    for (const key in source) {
      if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
    return target;
  }

  function saveConfig() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentConfig));
  }

  function getStats(charId) {
    return currentConfig[charId] || currentConfig.tsc;
  }

  function getAll() {
    return currentConfig;
  }

  function updateCharacterStats(charId, newStats) {
    if (!currentConfig[charId]) return;
    deepMerge(currentConfig[charId], newStats);
    saveConfig();
  }

  function resetToDefault() {
    currentConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    saveConfig();
    return currentConfig;
  }

  return {
    getStats,
    getAll,
    updateCharacterStats,
    resetToDefault
  };
})();
