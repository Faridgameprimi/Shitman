// game.js - Engine Pertarungan 2D Shadow Fight x Alan Becker, VFX, Training & UI Controller
const StickmanGame = (() => {
  const canvas = document.getElementById("battle-canvas");
  const ctx = canvas.getContext("2d");
  const FLOOR_Y = 595;

  let mode = "bot"; // "bot" atau "training"
  let botDifficulty = "normal";
  let selectedEnemyId = "tco";
  let player = null;
  let enemy = null;
  let botAI = new BotAI("normal");

  let projectiles = [];
  let beams = [];
  let particles = [];
  let floatingTexts = [];
  let turrets = [];
  let clones = [];

  let comboCount = 0;
  let comboTimer = 0;
  let screenShake = 0;
  let matchActive = false;
  let matchTime = 99;
  let lastFrameTime = 0;

  // Training toggles
  let trainInfHp = true;
  let trainInfEn = true;
  let trainDummyAi = false;

  // Web Audio API procedural SFX
  const audioCtx = typeof AudioContext !== "undefined" ? new AudioContext() : null;
  function playSfx(type) {
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;

    if (type === "hit") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === "beam") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.25);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "ult") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.4);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  }

  function init() {
    KeybindManager.init(canvas, handlePlayerAction);
    MobileAnalogManager.init(canvas, handlePlayerAction);
    bindUIEvents();
    refreshAuthState();
    requestAnimationFrame(gameLoop);
  }

  function bindUIEvents() {
    // Login & Register
    document.getElementById("btn-login").onclick = () => {
      const u = document.getElementById("auth-username").value;
      const p = document.getElementById("auth-password").value;
      const res = DataManager.login(u, p);
      showAuthMsg(res.message, res.ok);
      if (res.ok) refreshAuthState();
    };

    document.getElementById("btn-register").onclick = () => {
      const u = document.getElementById("auth-username").value;
      const p = document.getElementById("auth-password").value;
      const res = DataManager.register(u, p);
      showAuthMsg(res.message, res.ok);
      if (res.ok) refreshAuthState();
    };

    document.getElementById("btn-logout").onclick = () => {
      DataManager.logout();
      matchActive = false;
      refreshAuthState();
    };

    // Navigasi Tab Main Menu
    document.querySelectorAll("[data-nav]").forEach(btn => {
      btn.onclick = () => {
        const target = btn.getAttribute("data-nav");
        document.querySelectorAll(".menu-panel").forEach(p => p.classList.add("hidden"));
        document.getElementById("panel-" + target).classList.remove("hidden");
        document.querySelectorAll("[data-nav]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        if (target === "shop" || target === "info") {
          ShopManager.renderShopAndInfo(refreshMenuData);
        }
        if (target === "controls") {
          renderKeybindSettings();
        }
      };
    });

    // Difficulty buttons
    document.querySelectorAll("[data-diff]").forEach(btn => {
      btn.onclick = () => {
        botDifficulty = btn.getAttribute("data-diff");
        document.querySelectorAll("[data-diff]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      };
    });

    // Start Fight & Training
    document.getElementById("btn-start-fight").onclick = () => startBattle("bot");
    document.getElementById("btn-start-training").onclick = () => startBattle("training");

    // Exit battle
    document.getElementById("btn-exit-battle").onclick = () => {
      matchActive = false;
      document.getElementById("battle-screen").classList.add("hidden");
      document.getElementById("main-menu-screen").classList.remove("hidden");
      refreshMenuData();
    };

    // Toggle Mobile Analog / PC Controls
    document.getElementById("btn-toggle-controls").onclick = () => {
      const isMob = MobileAnalogManager.toggle();
      document.getElementById("btn-toggle-controls").textContent = isMob ? "📱 Kontrol: Mobile Analog" : "⌨️ Kontrol: PC Keybind";
    };

    // Training toolbar
    document.getElementById("tr-inf-hp").onchange = e => { trainInfHp = e.target.checked; };
    document.getElementById("tr-inf-en").onchange = e => { trainInfEn = e.target.checked; };
    document.getElementById("tr-dummy-ai").onchange = e => { trainDummyAi = e.target.checked; };
    document.getElementById("tr-reset").onclick = () => {
      if (!player || !enemy) return;
      player.hp = player.maxHp;
      player.energy = player.maxEnergy;
      player.x = 280;
      enemy.hp = enemy.maxHp;
      enemy.energy = enemy.maxEnergy;
      enemy.x = 980;
      comboCount = 0;
    };

    // Result modal buttons
    document.getElementById("btn-rematch").onclick = () => {
      document.getElementById("result-modal").classList.add("hidden");
      startBattle(mode);
    };
    document.getElementById("btn-result-menu").onclick = () => {
      document.getElementById("result-modal").classList.add("hidden");
      document.getElementById("battle-screen").classList.add("hidden");
      document.getElementById("main-menu-screen").classList.remove("hidden");
      refreshMenuData();
    };

    // Developer Panel
    document.getElementById("btn-open-dev").onclick = () => DevPanelManager.openPanel(refreshMenuData);
    document.getElementById("btn-close-dev").onclick = () => {
      document.getElementById("dev-modal").classList.add("hidden");
    };
    document.getElementById("btn-dev-login").onclick = () => {
      const u = document.getElementById("dev-user-in").value;
      const p = document.getElementById("dev-pass-in").value;
      if (DevPanelManager.verifyCredentials(u, p)) {
        DevPanelManager.openPanel(refreshMenuData);
      } else {
        alert("Username atau Password Developer salah!");
      }
    };
    document.querySelectorAll("[data-dev-tab]").forEach(btn => {
      btn.onclick = () => {
        const t = btn.getAttribute("data-dev-tab");
        document.querySelectorAll(".dev-tab-body").forEach(b => b.classList.add("hidden"));
        document.getElementById("dev-tab-" + t).classList.remove("hidden");
        document.querySelectorAll("[data-dev-tab]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      };
    });
  }

  function showAuthMsg(msg, ok) {
    const el = document.getElementById("auth-message");
    el.textContent = msg;
    el.style.color = ok ? "#4ade80" : "#f87171";
  }

  function refreshAuthState() {
    const user = DataManager.getCurrentUser();
    const authScreen = document.getElementById("auth-screen");
    const menuScreen = document.getElementById("main-menu-screen");
    if (!user) {
      authScreen.classList.remove("hidden");
      menuScreen.classList.add("hidden");
      return;
    }
    authScreen.classList.add("hidden");
    menuScreen.classList.remove("hidden");
    refreshMenuData();
  }

  function refreshMenuData() {
    const user = DataManager.getCurrentUser();
    if (!user) return;

    document.getElementById("hud-username").textContent = user.username + (user.role === "developer" ? " [DEV]" : "");
    document.getElementById("hud-level").textContent = "Lv. " + user.level;
    document.getElementById("hud-money").textContent = user.money.toLocaleString() + " 🪙";
    document.getElementById("hud-unlocked").textContent = user.unlockedCharacters.length + " / 11 Karakter";

    const xpNeeded = user.level * 250;
    const xpPct = Math.min(100, Math.round((user.xp / xpNeeded) * 100));
    document.getElementById("hud-xp-fill").style.width = xpPct + "%";
    document.getElementById("hud-xp-text").textContent = `${user.xp} / ${xpNeeded} XP`;

    renderCharacterSelectors(user);
    renderStageSelector();
  }

  function renderCharacterSelectors(user) {
    const pGrid = document.getElementById("player-char-grid");
    const eGrid = document.getElementById("enemy-char-grid");
    if (!pGrid || !eGrid) return;

    pGrid.innerHTML = Object.values(CHARACTER_ROSTER).map(ch => {
      const unlocked = user.unlockedCharacters.includes(ch.id);
      const selected = user.equippedCharacter === ch.id;
      return `
        <div class="char-tile ${selected ? "selected" : ""} ${unlocked ? "" : "locked"}" data-pick-player="${ch.id}">
          <img src="${ch.portrait}" alt="${ch.name}">
          <div class="char-tile-name">${ch.shortName}</div>
          ${unlocked ? "" : `<div class="lock-badge">🔒 ${ch.price}</div>`}
        </div>
      `;
    }).join("");

    pGrid.querySelectorAll("[data-pick-player]").forEach(tile => {
      tile.onclick = () => {
        const cid = tile.getAttribute("data-pick-player");
        if (!user.unlockedCharacters.includes(cid)) {
          alert("Karakter terkunci! Kumpulkan koin dari bertarung lalu beli di Toko Stickman.");
          return;
        }
        DataManager.updateCurrentUser(u => { u.equippedCharacter = cid; });
        refreshMenuData();
      };
    });

    eGrid.innerHTML = Object.values(CHARACTER_ROSTER).map(ch => {
      const selected = selectedEnemyId === ch.id;
      return `
        <div class="char-tile ${selected ? "selected-enemy" : ""}" data-pick-enemy="${ch.id}">
          <img src="${ch.portrait}" alt="${ch.name}">
          <div class="char-tile-name">${ch.shortName}</div>
        </div>
      `;
    }).join("");

    eGrid.querySelectorAll("[data-pick-enemy]").forEach(tile => {
      tile.onclick = () => {
        selectedEnemyId = tile.getAttribute("data-pick-enemy");
        refreshMenuData();
      };
    });

    // Tampilkan preview karakter terpilih
    const activeChar = CHARACTER_ROSTER[user.equippedCharacter] || CHARACTER_ROSTER.tsc;
    const activeStats = DamageManager.getStats(activeChar.id);
    document.getElementById("selected-char-preview").innerHTML = `
      <img src="${activeChar.portrait}" alt="${activeChar.name}">
      <div>
        <h3>${activeChar.name}</h3>
        <p>${activeChar.title} • ❤️ ${activeStats.hp} HP | ⚡ ${activeStats.maxEnergy} EN</p>
        <div class="skill-tags">${activeChar.allSkillsList.map(s => `<span>${s}</span>`).join("")}</div>
      </div>
    `;
  }

  function renderStageSelector() {
    const row = document.getElementById("stage-selector-row");
    if (!row) return;
    const cur = BackgroundManager.getSelectedStage();
    row.innerHTML = BackgroundManager.getStages().map(st => `
      <div class="stage-pill ${st.id === cur.id ? "active" : ""}" data-stage="${st.id}">
        <img src="${st.image}" alt="${st.name}">
        <span>${st.name}</span>
      </div>
    `).join("");
    row.querySelectorAll("[data-stage]").forEach(el => {
      el.onclick = () => {
        BackgroundManager.setSelectedStage(el.getAttribute("data-stage"));
        renderStageSelector();
      };
    });
  }

  function renderKeybindSettings() {
    const list = document.getElementById("keybind-settings-list");
    if (!list) return;
    const binds = KeybindManager.getBinds();
    const labels = {
      left: "Jalan Kiri", right: "Jalan Kanan", jump: "Lompat / Terbang",
      block: "Tangkis (Block)", attack: "Serangan Dasar (Basic)", heavy: "Serangan Berat (Heavy)",
      s1: "Skill 1", s2: "Skill 2", s3: "Skill 3", s4: "Skill 4", ult: "Ultimate Skill"
    };
    list.innerHTML = Object.keys(labels).map(act => `
      <div class="keybind-row">
        <span>${labels[act]}</span>
        <button class="btn-secondary small" data-rebind="${act}">${KeybindManager.formatKeyCode(binds[act])}</button>
      </div>
    `).join("");

    list.querySelectorAll("[data-rebind]").forEach(btn => {
      btn.onclick = () => {
        const act = btn.getAttribute("data-rebind");
        btn.textContent = "Tekan tombol...";
        const listener = e => {
          e.preventDefault();
          KeybindManager.setBind(act, e.code);
          window.removeEventListener("keydown", listener);
          renderKeybindSettings();
        };
        window.addEventListener("keydown", listener);
      };
    });
  }

  function startBattle(battleMode) {
    const user = DataManager.getCurrentUser();
    if (!user) return;
    mode = battleMode;

    const pCharId = user.equippedCharacter || "tsc";
    player = new StickmanFighter(pCharId, 280, FLOOR_Y, 1, true, user.equippedCosmetic);
    enemy = new StickmanFighter(selectedEnemyId, 980, FLOOR_Y, -1, false, null);

    botAI.setDifficulty(botDifficulty);
    projectiles = [];
    beams = [];
    particles = [];
    floatingTexts = [];
    turrets = [];
    clones = [];
    comboCount = 0;
    matchTime = 99;
    matchActive = true;

    document.getElementById("main-menu-screen").classList.add("hidden");
    document.getElementById("battle-screen").classList.remove("hidden");
    document.getElementById("training-toolbar").classList.toggle("hidden", mode !== "training");

    document.getElementById("p1-hud-name").textContent = `${user.username} (${player.meta.shortName})`;
    document.getElementById("p2-hud-name").textContent = mode === "training"
      ? `TRAINING DUMMY (${enemy.meta.shortName})`
      : `BOT [${botDifficulty.toUpperCase()}] (${enemy.meta.shortName})`;

    setupBattleSkillBar();
  }

  function setupBattleSkillBar() {
    const bar = document.getElementById("pc-skill-bar");
    const binds = KeybindManager.getBinds();
    if (!bar || !player) return;

    bar.innerHTML = player.meta.skills.map((sk, idx) => {
      const keyLabel = KeybindManager.formatKeyCode(binds[sk.key] || String(idx + 1));
      return `
        <div class="hud-skill-slot" id="hud-slot-${sk.key}" onclick="StickmanGame.triggerSkillFromUI('${sk.key}')">
          <img src="${sk.icon}" alt="${sk.name}">
          <span class="key-cap">${keyLabel}</span>
          <span class="sk-name">${sk.name}</span>
          <div class="cd-overlay" id="cd-ov-${sk.key}"></div>
        </div>
      `;
    }).join("");
  }

  function handlePlayerAction(action) {
    if (!matchActive || !player || player.hp <= 0 || player.stunTimer > 0) return;
    if (action === "jump") player.jumpOrFly();
    else if (action === "attack") basicAttack(player);
    else if (action === "heavy") heavyAttack(player);
    else if (["s1", "s2", "s3", "s4", "ult"].includes(action)) useSkill(player, action);
  }

  function basicAttack(attacker) {
    if (attacker.isAttacking()) return;
    attacker.triggerAction("attack", 0.22);
    const target = attacker === player ? enemy : player;
    const reach = attacker.meta.weapon === "command_staff" ? 118 : 88;
    const dist = Math.abs(target.x - attacker.x);
    if (dist <= reach && Math.abs(target.y - attacker.y) < 85 && Math.sign(target.x - attacker.x) === attacker.facing) {
      const dmg = attacker.stats.basicDamage * (attacker.awakenedTimer > 0 ? 1.4 : 1);
      dealDamage(attacker, target, dmg, attacker.meta.glowColor);
    }
  }

  function heavyAttack(attacker) {
    if (attacker.isAttacking()) return;
    attacker.triggerAction("heavy", 0.34);
    attacker.vx += attacker.facing * 5.5;
    const target = attacker === player ? enemy : player;
    const reach = attacker.meta.weapon === "command_staff" ? 132 : 102;
    const dist = Math.abs(target.x - attacker.x);
    if (dist <= reach && Math.abs(target.y - attacker.y) < 95 && Math.sign(target.x - attacker.x) === attacker.facing) {
      const dmg = attacker.stats.heavyDamage * (attacker.awakenedTimer > 0 ? 1.45 : 1);
      dealDamage(attacker, target, dmg, attacker.meta.glowColor, true);
    }
  }

  function useSkill(attacker, key) {
    const skDef = attacker.meta.skills.find(s => s.key === key);
    const skStat = attacker.stats.skills[key];
    if (!skDef || !skStat) return;
    if (attacker.cooldowns[key] > 0 || attacker.energy < skStat.energy) return;

    attacker.energy -= skStat.energy;
    attacker.cooldowns[key] = skStat.cooldown;
    attacker.triggerAction("skill", 0.35);

    const target = attacker === player ? enemy : player;
    const head = attacker.getHeadPosition();
    const angle = attacker.aimAngle;
    const mult = attacker.awakenedTimer > 0 ? 1.45 : 1.0;
    const finalDmg = Math.round(skStat.damage * mult);

    if (skDef.type === "projectile" || skDef.type === "stun_projectile") {
      playSfx("beam");
      projectiles.push({
        owner: attacker,
        x: head.x + Math.cos(angle) * 26,
        y: head.y + Math.sin(angle) * 26,
        vx: Math.cos(angle) * 14.5,
        vy: Math.sin(angle) * 14.5,
        radius: key === "s2" ? 16 : 12,
        color: skDef.color,
        damage: finalDmg,
        stun: skDef.type === "stun_projectile" ? 1.3 : 0,
        life: 2.2
      });
    } else if (skDef.type === "beam") {
      playSfx("beam");
      beams.push({
        owner: attacker,
        x1: head.x,
        y1: head.y,
        angle,
        length: 850,
        color: skDef.color,
        timer: 0.28
      });
      // Cek tabrakan garis sinar dengan musuh
      const tHead = target.getHeadPosition();
      const dx = tHead.x - head.x;
      const dy = tHead.y - head.y;
      const projDist = dx * Math.cos(angle) + dy * Math.sin(angle);
      const perpDist = Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle));
      if (projDist > 0 && projDist < 850 && perpDist < 58) {
        dealDamage(attacker, target, finalDmg, skDef.color, true);
      }
    } else if (skDef.type === "dash_strike") {
      playSfx("hit");
      attacker.vx = attacker.facing * 24;
      attacker.invulnTimer = 0.28;
      spawnParticles(attacker.x, attacker.y - 50, skDef.color, 18);
      if (Math.abs(target.x - attacker.x) < 220) {
        dealDamage(attacker, target, finalDmg, skDef.color, true);
      }
    } else if (skDef.type === "teleport") {
      playSfx("beam");
      spawnParticles(attacker.x, attacker.y - 50, skDef.color, 20);
      attacker.x = Math.max(60, Math.min(canvas.width - 60, target.x - target.facing * 65));
      attacker.y = target.y;
      attacker.facing = Math.sign(target.x - attacker.x) || 1;
      spawnParticles(attacker.x, attacker.y - 50, skDef.color, 20);
      dealDamage(attacker, target, finalDmg, skDef.color, true);
    } else if (skDef.type === "slam" || skDef.type === "wave") {
      playSfx("hit");
      screenShake = 8;
      spawnParticles(attacker.x + attacker.facing * 50, FLOOR_Y - 10, skDef.color, 22);
      if (Math.abs(target.x - attacker.x) < 190 && Math.abs(target.y - attacker.y) < 110) {
        dealDamage(attacker, target, finalDmg, skDef.color, true);
      }
    } else if (skDef.type === "awaken_ult") {
      playSfx("ult");
      screenShake = 14;
      attacker.awakenedTimer = 10.0;
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + attacker.maxHp * 0.22);
      spawnParticles(attacker.x, attacker.y - 55, skDef.color, 36);
      floatingTexts.push({ x: attacker.x, y: attacker.y - 125, text: "AWAKENED!", color: skDef.color, life: 1.3 });
      if (Math.abs(target.x - attacker.x) < 260) {
        dealDamage(attacker, target, finalDmg, skDef.color, true);
      }
    } else if (skDef.type === "nova_ult") {
      playSfx("ult");
      screenShake = 16;
      spawnParticles(target.x, target.y - 50, skDef.color, 45);
      if (Math.abs(target.x - attacker.x) < 420) {
        dealDamage(attacker, target, finalDmg, skDef.color, true);
      }
    } else if (skDef.type === "turret") {
      playSfx("beam");
      turrets.push({
        owner: attacker,
        x: attacker.x + attacker.facing * 45,
        y: FLOOR_Y - 26,
        color: skDef.color,
        damage: Math.round(finalDmg * 0.35),
        fireTimer: 0.4,
        life: 6.5
      });
    } else if (skDef.type === "clone_rush") {
      playSfx("hit");
      clones.push({
        owner: attacker,
        x: attacker.x + attacker.facing * 30,
        y: attacker.y,
        vx: attacker.facing * 12,
        color: skDef.color,
        damage: finalDmg,
        life: 1.4
      });
    } else if (skDef.type === "heal_buff" || skDef.type === "counter_shield") {
      playSfx("ult");
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + finalDmg * 2.2);
      attacker.buffTimer = 6.0;
      spawnParticles(attacker.x, attacker.y - 55, skDef.color, 24);
      floatingTexts.push({ x: attacker.x, y: attacker.y - 120, text: "+" + Math.round(finalDmg * 2.2) + " HP", color: "#4ade80", life: 1.2 });
    }
  }

  function dealDamage(attacker, target, rawDmg, color, knockback = false) {
    if (target.invulnTimer > 0 || target.hp <= 0) return;

    let dmg = rawDmg * (1 - target.stats.defense);
    if (target.isBlocking) {
      dmg *= 0.25;
      floatingTexts.push({ x: target.x, y: target.y - 110, text: "BLOCK!", color: "#38bdf8", life: 0.8 });
    } else {
      target.hitFlashTimer = 0.14;
      if (knockback) {
        target.vx += (Math.sign(target.x - attacker.x) || 1) * 9;
        target.vy = -4.5;
        target.onGround = false;
      }
    }

    dmg = Math.max(4, Math.round(dmg));
    target.hp = Math.max(0, target.hp - dmg);
    attacker.energy = Math.min(attacker.maxEnergy, attacker.energy + 6);
    playSfx("hit");

    spawnParticles(target.x, target.y - 55, color, 12);
    floatingTexts.push({ x: target.x, y: target.y - 95, text: "-" + dmg, color: "#facc15", life: 0.95 });

    if (attacker === player) {
      comboCount += 1;
      comboTimer = 2.4;
      const comboEl = document.getElementById("combo-banner");
      if (comboEl && comboCount >= 2) {
        comboEl.textContent = `${comboCount} HIT COMBO!`;
        comboEl.classList.remove("hidden");
      }
    }
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 7;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 2,
        color,
        size: 2.5 + Math.random() * 4,
        life: 0.4 + Math.random() * 0.4
      });
    }
  }

  function gameLoop(timestamp) {
    const dt = Math.min(0.05, (timestamp - lastFrameTime) / 1000 || 0.016);
    lastFrameTime = timestamp;

    if (matchActive && player && enemy) {
      updateBattle(dt, timestamp / 1000);
      renderBattle(timestamp / 1000);
    }
    requestAnimationFrame(gameLoop);
  }

  function updateBattle(dt, timeSec) {
    MobileAnalogManager.tick();

    // Training mode infinite toggles
    if (mode === "training") {
      if (trainInfHp) {
        player.hp = player.maxHp;
        enemy.hp = enemy.maxHp;
      }
      if (trainInfEn) {
        player.energy = player.maxEnergy;
      }
    } else {
      matchTime = Math.max(0, matchTime - dt);
      document.getElementById("match-timer").textContent = Math.ceil(matchTime);
    }

    // Input Player (Keybind PC + Mobile Analog digabung bersih)
    const kbMove = KeybindManager.getMovementState();
    const mobState = MobileAnalogManager.getState();
    const moveX = Math.abs(mobState.moveX) > 0 ? mobState.moveX : kbMove.moveX;
    player.isBlocking = kbMove.blocking || mobState.blocking;

    if (!player.isBlocking && player.stunTimer <= 0) {
      const spd = player.stats.speed * (player.awakenedTimer > 0 ? 1.25 : 1.0);
      player.vx += moveX * spd * 0.28;
    }

    // Arahkan kepala Player ke Mouse (PC) atau Touch Screen (Mobile)
    if (MobileAnalogManager.isEnabled() && mobState.touchAim.active) {
      player.aimHeadAt(mobState.touchAim.x, mobState.touchAim.y);
    } else {
      const mAim = KeybindManager.getMouseAim();
      player.aimHeadAt(mAim.x, mAim.y);
    }

    // Bot AI (aktif di mode VS Bot, atau jika diaktifkan di Training)
    if (mode === "bot" || trainDummyAi) {
      botAI.update(dt, enemy, player, projectiles, { useSkill, basicAttack, heavyAttack });
    } else {
      const eHead = enemy.getHeadPosition();
      enemy.facing = Math.sign(player.x - enemy.x) || -1;
      enemy.aimHeadAt(player.x, eHead.y);
    }

    player.update(dt, canvas.width);
    enemy.update(dt, canvas.width);

    // Update projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt;
      const target = p.owner === player ? enemy : player;
      if (Math.hypot(p.x - target.x, p.y - (target.y - 52)) < p.radius + 32) {
        dealDamage(p.owner, target, p.damage, p.color, true);
        if (p.stun > 0) target.stunTimer = p.stun;
        projectiles.splice(i, 1);
        continue;
      }
      if (p.life <= 0 || p.x < 0 || p.x > canvas.width || p.y > FLOOR_Y) {
        projectiles.splice(i, 1);
      }
    }

    // Update turrets (Yellow's Technology Creation)
    for (let i = turrets.length - 1; i >= 0; i--) {
      const t = turrets[i];
      t.life -= dt;
      t.fireTimer -= dt;
      if (t.fireTimer <= 0) {
        t.fireTimer = 0.85;
        const target = t.owner === player ? enemy : player;
        const ang = Math.atan2((target.y - 50) - t.y, target.x - t.x);
        projectiles.push({
          owner: t.owner, x: t.x, y: t.y - 10,
          vx: Math.cos(ang) * 12, vy: Math.sin(ang) * 12,
          radius: 8, color: t.color, damage: t.damage, stun: 0, life: 1.8
        });
      }
      if (t.life <= 0) turrets.splice(i, 1);
    }

    // Update clones / summoned animals
    for (let i = clones.length - 1; i >= 0; i--) {
      const c = clones[i];
      c.x += c.vx;
      c.life -= dt;
      const target = c.owner === player ? enemy : player;
      if (Math.abs(c.x - target.x) < 42) {
        dealDamage(c.owner, target, c.damage, c.color, true);
        clones.splice(i, 1);
        continue;
      }
      if (c.life <= 0) clones.splice(i, 1);
    }

    // Update beams, particles, floatingTexts
    beams.forEach(b => b.timer -= dt);
    beams = beams.filter(b => b.timer > 0);

    particles.forEach(pt => { pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.25; pt.life -= dt; });
    particles = particles.filter(pt => pt.life > 0);

    floatingTexts.forEach(ft => { ft.y -= 36 * dt; ft.life -= dt; });
    floatingTexts = floatingTexts.filter(ft => ft.life > 0);

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        comboCount = 0;
        const comboEl = document.getElementById("combo-banner");
        if (comboEl) comboEl.classList.add("hidden");
      }
    }
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 35);

    updateBattleHUD();

    // Cek akhir pertarungan (hanya pada mode VS Bot)
    if (mode === "bot" && (player.hp <= 0 || enemy.hp <= 0 || matchTime <= 0)) {
      finishMatch();
    }
  }

  function updateBattleHUD() {
    document.getElementById("p1-hp-bar").style.width = `${(player.hp / player.maxHp) * 100}%`;
    document.getElementById("p1-hp-text").textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    document.getElementById("p1-en-bar").style.width = `${(player.energy / player.maxEnergy) * 100}%`;

    document.getElementById("p2-hp-bar").style.width = `${(enemy.hp / enemy.maxHp) * 100}%`;
    document.getElementById("p2-hp-text").textContent = `${Math.ceil(enemy.hp)} / ${enemy.maxHp}`;
    document.getElementById("p2-en-bar").style.width = `${(enemy.energy / enemy.maxEnergy) * 100}%`;

    ["s1", "s2", "s3", "s4", "ult"].forEach(k => {
      const ov = document.getElementById("cd-ov-" + k);
      if (ov) {
        const cd = player.cooldowns[k];
        ov.textContent = cd > 0 ? cd.toFixed(1) + "s" : "";
        ov.style.display = cd > 0 ? "flex" : "none";
      }
    });
  }

  function renderBattle(timeSec) {
    ctx.save();
    if (screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
    }

    BackgroundManager.drawBackground(ctx, canvas.width, canvas.height, FLOOR_Y, timeSec);

    // Draw turrets
    turrets.forEach(t => {
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(t.x - 14, t.y, 28, 26);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(t.x - 8, t.y - 10, 16, 12);
    });

    // Draw clones / animal spirits
    clones.forEach(c => {
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.arc(c.x, c.y - 35, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    player.draw(ctx, timeSec);
    enemy.draw(ctx, timeSec);

    // Draw beams
    beams.forEach(b => {
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 18 * (b.timer / 0.28);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x1 + Math.cos(b.angle) * b.length, b.y1 + Math.sin(b.angle) * b.length);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 6 * (b.timer / 0.28);
      ctx.stroke();
      ctx.restore();
    });

    // Draw projectiles
    projectiles.forEach(p => {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Draw particles
    particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life * 1.5);
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    });
    ctx.globalAlpha = 1;

    // Floating damage numbers
    floatingTexts.forEach(ft => {
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillStyle = ft.color;
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
    });

    ctx.restore();
  }

  function finishMatch() {
    matchActive = false;
    const playerWon = player.hp >= enemy.hp;
    const rewardTable = {
      easy:       { winCoins: 150,  winXp: 90,  loseCoins: 35,  loseXp: 25 },
      normal:     { winCoins: 300,  winXp: 160, loseCoins: 60,  loseXp: 40 },
      hard:       { winCoins: 600,  winXp: 280, loseCoins: 100, loseXp: 65 },
      impossible: { winCoins: 1200, winXp: 500, loseCoins: 180, loseXp: 100 }
    };
    const r = rewardTable[botDifficulty] || rewardTable.normal;
    const coins = playerWon ? r.winCoins : r.loseCoins;
    const xp = playerWon ? r.winXp : r.loseXp;

    const { leveledUp } = DataManager.addMatchReward(coins, xp, playerWon);

    document.getElementById("result-title").textContent = playerWon ? "VICTORY! 🏆" : "DEFEAT 💀";
    document.getElementById("result-title").style.color = playerWon ? "#4ade80" : "#f87171";
    document.getElementById("result-rewards").innerHTML = `
      <p>Koin Didapat: <b>+${coins} 🪙</b></p>
      <p>XP Didapat: <b>+${xp} XP</b></p>
      ${leveledUp ? `<p style="color:#facc15"><b>🎉 LEVEL UP! Level karaktermu naik!</b></p>` : ""}
    `;
    document.getElementById("result-modal").classList.remove("hidden");
  }

  return {
    init,
    triggerSkillFromUI: key => handlePlayerAction(key)
  };
})();

window.addEventListener("DOMContentLoaded", () => StickmanGame.init());
