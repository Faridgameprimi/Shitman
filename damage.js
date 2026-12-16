// damage.js - Character HP (Nyawa), Defense, Skill Damage & Cooldowns (Editable via Dev Panel)
const DamageSystem = (() => {
  const STORAGE_KEY = "ab_damage_config_v1";

  const DEFAULT_CONFIG = {
    basicAttacks: {
      punch_neutral: { name: "Straight Punch", damage: 28, knockback: 180, knockdown: false },
      punch_up:      { name: "Rising Uppercut", damage: 34, knockback: 220, knockdown: true },
      punch_down:    { name: "Low Body Jab", damage: 24, knockback: 140, knockdown: false },
      kick_neutral:  { name: "Side Kick", damage: 38, knockback: 260, knockdown: false },
      kick_up:       { name: "High Roundhouse", damage: 46, knockback: 310, knockdown: true },
      kick_down:     { name: "Low Sweep Kick", damage: 32, knockback: 160, knockdown: true }
    },
    characters: {
      tsc:       { hp: 1100, defense: 1.05, speed: 340 },
      tco:       { hp: 1150, defense: 1.08, speed: 350 },
      tdl:       { hp: 1150, defense: 1.08, speed: 345 },
      ko:        { hp: 1250, defense: 1.12, speed: 310 },
      victim:    { hp: 1050, defense: 1.04, speed: 330 },
      herobrine: { hp: 1120, defense: 1.06, speed: 345 },
      purple:    { hp: 980,  defense: 0.98, speed: 375 },
      green:     { hp: 1000, defense: 1.00, speed: 365 },
      yellow:    { hp: 980,  defense: 0.98, speed: 350 },
      red:       { hp: 1020, defense: 1.00, speed: 370 },
      blue:      { hp: 1000, defense: 1.00, speed: 355 }
    },
    skills: {
      // TSC
      tsc_basic: { damage: 48,  cooldown: 2.5, knockback: 240, knockdown: false },
      tsc_s1:    { damage: 75,  cooldown: 4.0, knockback: 280, knockdown: false },
      tsc_s2:    { damage: 95,  cooldown: 5.5, knockback: 340, knockdown: true },
      tsc_s3:    { damage: 85,  cooldown: 6.0, knockback: 320, knockdown: true },
      tsc_s4:    { damage: 155, cooldown: 9.0, knockback: 460, knockdown: true },
      // TCO
      tco_basic: { damage: 50,  cooldown: 2.5, knockback: 240, knockdown: false },
      tco_s1:    { damage: 80,  cooldown: 4.5, knockback: 280, knockdown: false },
      tco_s2:    { damage: 110, cooldown: 6.0, knockback: 360, knockdown: true },
      tco_s3:    { damage: 90,  cooldown: 6.0, knockback: 340, knockdown: true },
      tco_s4:    { damage: 150, cooldown: 8.5, knockback: 450, knockdown: true },
      // TDL
      tdl_basic: { damage: 52,  cooldown: 2.5, knockback: 250, knockdown: false },
      tdl_s1:    { damage: 85,  cooldown: 5.0, knockback: 300, knockdown: false },
      tdl_s2:    { damage: 95,  cooldown: 5.5, knockback: 320, knockdown: true },
      tdl_s3:    { damage: 105, cooldown: 6.5, knockback: 360, knockdown: true },
      tdl_s4:    { damage: 155, cooldown: 9.0, knockback: 460, knockdown: true },
      // King Orange
      ko_basic:  { damage: 54,  cooldown: 2.8, knockback: 260, knockdown: false },
      ko_s1:     { damage: 88,  cooldown: 4.5, knockback: 310, knockdown: true },
      ko_s2:     { damage: 96,  cooldown: 5.5, knockback: 320, knockdown: false },
      ko_s3:     { damage: 125, cooldown: 7.0, knockback: 400, knockdown: true },
      ko_s4:     { damage: 165, cooldown: 9.5, knockback: 480, knockdown: true },
      // Victim
      vic_basic: { damage: 46,  cooldown: 2.4, knockback: 230, knockdown: false },
      vic_s1:    { damage: 78,  cooldown: 5.0, knockback: 260, knockdown: true },
      vic_s2:    { damage: 88,  cooldown: 4.8, knockback: 300, knockdown: false },
      vic_s3:    { damage: 110, cooldown: 6.2, knockback: 380, knockdown: true },
      vic_s4:    { damage: 135, cooldown: 8.0, knockback: 420, knockdown: true },
      // Herobrine
      hb_basic:  { damage: 50,  cooldown: 2.5, knockback: 240, knockdown: false },
      hb_s1:     { damage: 82,  cooldown: 4.5, knockback: 290, knockdown: false },
      hb_s2:     { damage: 96,  cooldown: 5.5, knockback: 330, knockdown: true },
      hb_s3:     { damage: 105, cooldown: 6.0, knockback: 360, knockdown: true },
      hb_s4:     { damage: 150, cooldown: 8.5, knockback: 450, knockdown: true },
      // Purple
      pur_basic: { damage: 45,  cooldown: 2.3, knockback: 230, knockdown: false },
      pur_s1:    { damage: 72,  cooldown: 4.0, knockback: 260, knockdown: false },
      pur_s2:    { damage: 86,  cooldown: 4.8, knockback: 310, knockdown: true },
      pur_s3:    { damage: 82,  cooldown: 5.0, knockback: 300, knockdown: false },
      pur_s4:    { damage: 130, cooldown: 7.5, knockback: 410, knockdown: true },
      // Green
      grn_basic: { damage: 45,  cooldown: 2.3, knockback: 230, knockdown: false },
      grn_s1:    { damage: 74,  cooldown: 4.2, knockback: 280, knockdown: false },
      grn_s2:    { damage: 85,  cooldown: 4.8, knockback: 300, knockdown: true },
      grn_s3:    { damage: 80,  cooldown: 5.0, knockback: 290, knockdown: false },
      grn_s4:    { damage: 132, cooldown: 7.5, knockback: 420, knockdown: true },
      // Yellow
      yel_basic: { damage: 44,  cooldown: 2.4, knockback: 220, knockdown: false },
      yel_s1:    { damage: 76,  cooldown: 4.5, knockback: 270, knockdown: false },
      yel_s2:    { damage: 84,  cooldown: 5.5, knockback: 290, knockdown: true },
      yel_s3:    { damage: 90,  cooldown: 5.5, knockback: 310, knockdown: false },
      yel_s4:    { damage: 138, cooldown: 8.0, knockback: 430, knockdown: true },
      // Red
      red_basic: { damage: 46,  cooldown: 2.2, knockback: 235, knockdown: false },
      red_s1:    { damage: 75,  cooldown: 4.5, knockback: 280, knockdown: false },
      red_s2:    { damage: 88,  cooldown: 4.8, knockback: 310, knockdown: true },
      red_s3:    { damage: 80,  cooldown: 5.0, knockback: 295, knockdown: false },
      red_s4:    { damage: 132, cooldown: 7.5, knockback: 410, knockdown: true },
      // Blue
      blu_basic: { damage: 44,  cooldown: 2.3, knockback: 220, knockdown: false },
      blu_s1:    { damage: 74,  cooldown: 4.2, knockback: 260, knockdown: false },
      blu_s2:    { damage: 0,   cooldown: 6.5, knockback: 0,   knockdown: false, healAmount: 145 },
      blu_s3:    { damage: 84,  cooldown: 4.8, knockback: 290, knockdown: false },
      blu_s4:    { damage: 130, cooldown: 7.8, knockback: 415, knockdown: true }
    }
  };

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
      const parsed = JSON.parse(raw);
      return {
        basicAttacks: { ...DEFAULT_CONFIG.basicAttacks, ...(parsed.basicAttacks || {}) },
        characters: { ...DEFAULT_CONFIG.characters, ...(parsed.characters || {}) },
        skills: { ...DEFAULT_CONFIG.skills, ...(parsed.skills || {}) }
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    }
  }

  let config = loadConfig();

  function saveConfig() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }

  function resetDefaults() {
    config = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    saveConfig();
    return config;
  }

  function getCharacterStats(charId) {
    return config.characters[charId] || { hp: 1000, defense: 1.0, speed: 340 };
  }

  function getSkillStats(skillId) {
    return config.skills[skillId] || { damage: 60, cooldown: 4.0, knockback: 250, knockdown: false };
  }

  function getBasicAttack(typeKey) {
    return config.basicAttacks[typeKey] || { damage: 25, knockback: 180, knockdown: false };
  }

  function setCharacterHP(charId, newHp) {
    if (config.characters[charId]) {
      config.characters[charId].hp = Math.max(100, Math.min(99999, Number(newHp) || 1000));
      saveConfig();
    }
  }

  function setSkillDamage(skillId, newDamage, newCooldown) {
    if (config.skills[skillId]) {
      if (newDamage !== undefined && !isNaN(newDamage)) {
        config.skills[skillId].damage = Math.max(0, Math.min(9999, Number(newDamage)));
      }
      if (newCooldown !== undefined && !isNaN(newCooldown)) {
        config.skills[skillId].cooldown = Math.max(0.5, Math.min(60, Number(newCooldown)));
      }
      saveConfig();
    }
  }

  return {
    getConfig: () => config,
    getCharacterStats,
    getSkillStats,
    getBasicAttack,
    setCharacterHP,
    setSkillDamage,
    resetDefaults
  };
})();
