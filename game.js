// game.js - Main Game Loop, Liquid Glass Lobby UI, Match Flow, Projectiles & HUD Updates
(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  let gameMode = "lobby"; // 'lobby' | 'versus' | 'training'
  let player = null;
  let enemy = null;
  let projectiles = [];
  let particles = [];
  let lastTimestamp = 0;
  let matchEnded = false;
  let pendingReward = { coins: 0, xp: 0, won: false };

  // Populate Character Select Grid
  function renderCharacterSelect() {
    const grid = document.getElementById("characterSelectGrid");
    const enemySelect = document.getElementById("enemyCharSelect");
    const stageSelect = document.getElementById("stageSelect");
    if (!grid) return;

    const settings = GameData.getSettings();
    const user = GameData.getCurrentUser();
    const unlocked = user ? user.unlockedCharacters : ["tsc", "red", "blue"];

    if (!unlocked.includes(settings.selectedCharacter)) {
      settings.selectedCharacter = "tsc";
      GameData.saveSettings({ selectedCharacter: "tsc" });
    }

    grid.innerHTML = CHARACTER_LIST.map((ch) => {
      const isUnlocked = unlocked.includes(ch.id);
      const isSelected = settings.selectedCharacter === ch.id;
      const stats = DamageSystem.getCharacterStats(ch.id);
      return `
        <div class="char-select-card ${isSelected ? "selected" : ""} ${!isUnlocked ? "locked" : ""}"
             onclick="selectPlayableCharacter('${ch.id}')">
          <div class="char-avatar-ring" style="border-color:${ch.color}; box-shadow:0 0 12px ${ch.color}66">
            <img src="${ch.icon}" alt="${ch.shortName}" />
          </div>
          <div class="char-card-name">${ch.shortName}</div>
          <div class="char-card-hp">❤️ ${stats.hp}</div>
          ${!isUnlocked ? `<span class="lock-badge">🔒 ${ch.price}</span>` : ""}
        </div>
      `;
    }).join("");

    if (enemySelect) {
      enemySelect.innerHTML = CHARACTER_LIST.map(
        (ch) => `<option value="${ch.id}" ${ch.id === settings.enemyCharacter ? "selected" : ""}>${ch.name}</option>`
      ).join("");
    }

    if (stageSelect) {
      stageSelect.innerHTML = ArenaBackgrounds.STAGE_LIST.map(
        (st) => `<option value="${st.id}" ${st.id === settings.selectedStage ? "selected" : ""}>${st.name}</option>`
      ).join("");
    }
  }

  window.selectPlayableCharacter = (charId) => {
    const user = GameData.getCurrentUser();
    const unlocked = user ? user.unlockedCharacters : ["tsc", "red", "blue"];
    if (!unlocked.includes(charId)) {
      alert("Karakter ini masih terkunci! Kumpulkan Money dari bertarung dan beli di menu Shop.");
      return;
    }
    GameData.saveSettings({ selectedCharacter: charId });
    renderCharacterSelect();
  };

  window.refreshLobbyUI = () => {
    const user = GameData.getCurrentUser();
    const settings = GameData.getSettings();

    const guestPanel = document.getElementById("authGuestBox");
    const profilePanel = document.getElementById("playerProfileBox");

    if (user) {
      if (guestPanel) guestPanel.style.display = "none";
      if (profilePanel) profilePanel.style.display = "flex";
      document.getElementById("hudPlayerName").textContent = user.username;
      document.getElementById("hudPlayerLevel").textContent = "Lv. " + user.level;
      document.getElementById("hudPlayerMoney").textContent = user.money + " 💰";
      document.getElementById("hudPlayerUnlocks").textContent = user.unlockedCharacters.length + "/11 Stickmen";
    } else {
      if (guestPanel) guestPanel.style.display = "flex";
      if (profilePanel) profilePanel.style.display = "none";
    }

    // Update Mobile Aim Mode label
    const aimModeLabel = document.getElementById("aimModeToggleText");
    if (aimModeLabel) {
      aimModeLabel.textContent = settings.mobileDualAnalog ? "2 Analog (Manual Aim)" : "1 Analog (Auto-Aim)";
    }
    const hudAimToggle = document.getElementById("hudAimModeBtn");
    if (hudAimToggle) {
      hudAimToggle.textContent = settings.mobileDualAnalog ? "AIM: 2-ANALOG" : "AIM: AUTO";
    }

    renderCharacterSelect();
    StickmanShop.renderShopUI();
  };

  // Start Match (Versus Bot or Training)
  window.startMatch = (mode) => {
    const settings = GameData.getSettings();
    const user = GameData.getCurrentUser();
    const cosmetic = user ? user.equippedCosmetic : "none";

    gameMode = mode; // 'versus' | 'training'
    matchEnded = false;
    projectiles = [];
    particles = [];

    const stageId = mode === "training" ? "training_dojo" : settings.selectedStage;
    ArenaBackgrounds.setStage(stageId);
    ArenaBackgrounds.clearCracks();

    player = new StickmanPhysics.Fighter(settings.selectedCharacter, 460, 1, true, cosmetic);
    enemy = new StickmanPhysics.Fighter(settings.enemyCharacter, 1140, -1, false, "none");

    FightBot.reset();
    FightCamera.reset(StickmanPhysics.WORLD_WIDTH, StickmanPhysics.GROUND_Y);

    // Update HUD names & skill labels
    document.getElementById("fightP1Name").textContent = (user ? user.username : "P1") + " (" + player.profile.shortName + ")";
    document.getElementById("fightP2Name").textContent = (mode === "training" ? "TRAINING DUMMY" : "BOT (" + settings.botDifficulty.toUpperCase() + ")") + " - " + enemy.profile.shortName;

    updateSkillButtonLabels();

    document.getElementById("lobbyScreen").style.display = "none";
    document.getElementById("fightScreen").style.display = "block";
    document.getElementById("matchEndModal").style.display = "none";
    document.getElementById("trainingControlsBar").style.display = mode === "training" ? "flex" : "none";

    PCKeybinds.setEnabled(true);
    SoundFX.startMusic();
  };

  window.returnToLobby = () => {
    gameMode = "lobby";
    PCKeybinds.setEnabled(false);
    SoundFX.stopMusic();
    document.getElementById("fightScreen").style.display = "none";
    document.getElementById("lobbyScreen").style.display = "flex";
    window.refreshLobbyUI();
  };

  window.claimMatchReward = () => {
    if (pendingReward.coins > 0 || pendingReward.xp > 0) {
      const user = GameData.getCurrentUser();
      if (user) {
        GameData.addMatchReward(pendingReward.coins, pendingReward.xp, pendingReward.won);
      }
      pendingReward = { coins: 0, xp: 0, won: false };
    }
    window.returnToLobby();
  };

  window.toggleMobileAimMode = () => {
    const s = GameData.getSettings();
    GameData.saveSettings({ mobileDualAnalog: !s.mobileDualAnalog });
    window.refreshLobbyUI();
  };

  function updateSkillButtonLabels() {
    if (!player) return;
    const map = [
      { id: "pcSkillBasicName", mId: "mBtnBasicName", name: player.profile.basicSkill.name },
      { id: "pcSkill1Name", mId: "mBtnS1Name", name: player.profile.skills[0].name },
      { id: "pcSkill2Name", mId: "mBtnS2Name", name: player.profile.skills[1].name },
      { id: "pcSkill3Name", mId: "mBtnS3Name", name: player.profile.skills[2].name },
      { id: "pcSkill4Name", mId: "mBtnS4Name", name: player.profile.skills[3].name }
    ];
    map.forEach((item) => {
      const el1 = document.getElementById(item.id);
      const el2 = document.getElementById(item.mId);
      if (el1) el1.textContent = item.name;
      if (el2) el2.textContent = item.name.split(" ")[0];
    });
  }

  function updateFightHUD() {
    if (!player || !enemy) return;

    // HP & Awakening Bars
    document.getElementById("p1HpBar").style.width = Math.max(0, (player.hp / player.maxHp) * 100) + "%";
    document.getElementById("p1HpText").textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    document.getElementById("p1AwakenBar").style.width = (player.isAwakened ? 100 : player.awakeningGauge) + "%";

    document.getElementById("p2HpBar").style.width = Math.max(0, (enemy.hp / enemy.maxHp) * 100) + "%";
    document.getElementById("p2HpText").textContent = `${Math.ceil(enemy.hp)} / ${enemy.maxHp}`;
    document.getElementById("p2AwakenBar").style.width = (enemy.isAwakened ? 100 : enemy.awakeningGauge) + "%";

    // Cooldown timers in seconds on every skill button
    const slots = ["basic", "s1", "s2", "s3", "s4"];
    slots.forEach((slot) => {
      const rem = player.cooldowns[slot];
      const text = rem > 0 ? rem.toFixed(1) + "s" : "READY";
      const pcCd = document.getElementById("pcCd_" + slot);
      const mobCd = document.getElementById("mobCd_" + slot);
      if (pcCd) pcCd.textContent = text;
      if (mobCd) mobCd.textContent = rem > 0 ? rem.toFixed(1) + "s" : "";
    });

    // Awaken button ready highlight
    const awakenReady = player.awakeningGauge >= 100 && !player.isAwakened;
    const pcAwk = document.getElementById("pcAwakenPill");
    const mAwk = document.getElementById("mBtnAwaken");
    if (pcAwk) pcAwk.classList.toggle("ready-pulse", awakenReady);
    if (mAwk) mAwk.classList.toggle("ready-pulse", awakenReady);
  }

  function updateProjectilesAndParticles(dt) {
    // Update projectiles & beams
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.life -= dt;
      if (p.life <= 0) {
        projectiles.splice(i, 1);
        continue;
      }

      const target = p.owner === player ? enemy : player;

      if (p.isBeam) {
        if (!p.hitDone && target && !target.isDead) {
          // Point-to-segment distance check for beam
          const ex = p.x + Math.cos(p.angle) * p.length;
          const ey = p.y + Math.sin(p.angle) * p.length;
          const tx = target.x;
          const ty = target.y - 65;

          const l2 = (ex - p.x) ** 2 + (ey - p.y) ** 2;
          let t = ((tx - p.x) * (ex - p.x) + (ty - p.y) * (ey - p.y)) / l2;
          t = Math.max(0, Math.min(1, t));
          const projX = p.x + t * (ex - p.x);
          const projY = p.y + t * (ey - p.y);
          const dist = Math.hypot(tx - projX, ty - projY);

          if (dist <= p.width + 24) {
            p.hitDone = true;
            const kbDir = Math.cos(p.angle) >= 0 ? 1 : -1;
            target.receiveHit(p.damage, kbDir * p.knockback, p.knockdown, p.owner, particles);
          }
        }
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Trail particle
      particles.push({
        x: p.x,
        y: p.y,
        vx: (Math.random() - 0.5) * 40,
        vy: (Math.random() - 0.5) * 40,
        life: 0.22,
        maxLife: 0.22,
        size: p.radius * 0.45,
        color: p.color
      });

      // Hit target check
      if (target && !target.isDead) {
        const dist = Math.hypot(target.x - p.x, (target.y - 65) - p.y);
        if (dist <= p.radius + 26) {
          const kbDir = p.vx >= 0 ? 1 : -1;
          target.receiveHit(p.damage, kbDir * p.knockback, p.knockdown, p.owner, particles);
          projectiles.splice(i, 1);
          continue;
        }
      }

      // Ground impact crack
      if (p.y >= StickmanPhysics.GROUND_Y) {
        ArenaBackgrounds.addCrack(p.x, 0.8);
        projectiles.splice(i, 1);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
  }

  function drawProjectilesAndParticles(ctx) {
    projectiles.forEach((p) => {
      ctx.save();
      if (p.isBeam) {
        const alpha = Math.min(1, p.life * 4);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 24;
        ctx.lineWidth = p.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + Math.cos(p.angle) * p.length, p.y + Math.sin(p.angle) * p.length);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = p.width * 0.4;
        ctx.stroke();
      } else {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 16;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        if (p.icon && p.icon.complete && p.icon.naturalWidth > 0) {
          ctx.drawImage(p.icon, p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
        }
      }
      ctx.restore();
    });

    particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function checkMatchOutcome() {
    if (matchEnded || gameMode === "lobby") return;

    if (gameMode === "training") {
      // Auto-revive in Training Mode so player can practice endlessly
      if (enemy.isDead && enemy.deathAnimProgress >= 1) {
        enemy.hp = enemy.maxHp;
        enemy.isDead = false;
        enemy.stunTimer = 0;
      }
      if (player.isDead && player.deathAnimProgress >= 1) {
        player.hp = player.maxHp;
        player.isDead = false;
        player.stunTimer = 0;
      }
      return;
    }

    if ((player.isDead && player.deathAnimProgress >= 0.95) || (enemy.isDead && enemy.deathAnimProgress >= 0.95)) {
      matchEnded = true;
      const playerWon = enemy.isDead && !player.isDead;
      const settings = GameData.getSettings();
      const diffMult = { easy: 1, normal: 1.5, hard: 2.2, impossible: 3.2 }[settings.botDifficulty] || 1;

      const coins = playerWon ? Math.round(180 * diffMult) : 35;
      const xp = playerWon ? Math.round(120 * diffMult) : 25;
      pendingReward = { coins, xp, won: playerWon };

      const modal = document.getElementById("matchEndModal");
      const title = document.getElementById("matchEndTitle");
      const desc = document.getElementById("matchEndDesc");
      const claimBtn = document.getElementById("claimRewardBtn");
      const retryBtn = document.getElementById("tryAgainBtn");

      modal.style.display = "flex";
      if (playerWon) {
        title.textContent = "🏆 VICTORY!";
        title.style.color = "#4ade80";
        desc.textContent = `Kamu mengalahkan ${enemy.profile.name}! Hadiah: +${coins} Money & +${xp} XP.`;
        claimBtn.style.display = "inline-flex";
        retryBtn.style.display = "none";
      } else {
        title.textContent = "💀 DEFEAT!";
        title.style.color = "#fb7185";
        desc.textContent = `Kamu dikalahkan oleh ${enemy.profile.name}. Hadiah hiburan: +${coins} Money.`;
        claimBtn.style.display = "none";
        retryBtn.style.display = "inline-flex";
      }
    }
  }

  function gameLoop(timestamp) {
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0.016);
    lastTimestamp = timestamp;

    if (gameMode !== "lobby" && player && enemy) {
      PCKeybinds.update(player, canvas);
      MobileAnalog.update(player, enemy);
      FightBot.update(dt, enemy, player, projectiles, particles, gameMode === "training", GameData.getSettings().botDifficulty);

      player.update(dt, enemy, particles);
      enemy.update(dt, player, particles);
      updateProjectilesAndParticles(dt);
      ArenaBackgrounds.update(dt);
      FightCamera.update(dt, player, enemy, canvas.width, canvas.height, StickmanPhysics.WORLD_WIDTH, StickmanPhysics.GROUND_Y);

      // Render Scene
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      FightCamera.applyTransform(ctx, canvas.width, canvas.height);
      ArenaBackgrounds.draw(ctx, StickmanPhysics.WORLD_WIDTH, 720, StickmanPhysics.GROUND_Y);
      enemy.draw(ctx);
      player.draw(ctx);
      drawProjectilesAndParticles(ctx);
      ctx.restore();

      updateFightHUD();
      checkMatchOutcome();
    }

    requestAnimationFrame(gameLoop);
  }

  // Action Callbacks shared by PCKeybinds & MobileAnalog
  const actionCallbacks = {
    getPlayer: () => player,
    onJump: () => player && player.jump(),
    onPunch: () => player && player.triggerPunch(player.moveInputY),
    onKick: () => player && player.triggerKick(player.moveInputY),
    onSkill: (slot) => player && player.triggerSkill(slot, enemy, projectiles, particles),
    onAwaken: () => player && player.triggerAwakening(particles)
  };

  // Training Bar Helpers
  window.trainingResetStats = () => {
    if (!player || !enemy) return;
    player.hp = player.maxHp;
    player.awakeningGauge = 100;
    Object.keys(player.cooldowns).forEach((k) => (player.cooldowns[k] = 0));
    enemy.hp = enemy.maxHp;
    enemy.stunTimer = 0;
  };

  // Initialize Input & Lobby Listeners
  window.addEventListener("DOMContentLoaded", () => {
    PCKeybinds.init(canvas, actionCallbacks);
    MobileAnalog.init(canvas, actionCallbacks);

    // Tab Navigation in Lobby
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll("[data-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".lobby-section").forEach((sec) => {
          sec.style.display = sec.id === target ? "block" : "none";
        });
        if (target === "tabDev") DevPanel.renderPanel();
        if (target === "tabShop") StickmanShop.renderShopUI();
      });
    });

    // Auth Handlers
    document.getElementById("btnRegister").addEventListener("click", () => {
      const u = document.getElementById("authUserInput").value;
      const p = document.getElementById("authPassInput").value;
      const res = GameData.register(u, p);
      document.getElementById("authFeedback").textContent = res.message;
      if (res.ok) window.refreshLobbyUI();
    });

    document.getElementById("btnLogin").addEventListener("click", () => {
      const u = document.getElementById("authUserInput").value;
      const p = document.getElementById("authPassInput").value;
      const res = GameData.login(u, p);
      document.getElementById("authFeedback").textContent = res.message;
      if (res.ok) window.refreshLobbyUI();
    });

    document.getElementById("btnLogout").addEventListener("click", () => {
      GameData.logout();
      window.refreshLobbyUI();
    });

    // Dev Login Handler
    document.getElementById("btnDevLogin").addEventListener("click", () => {
      const u = document.getElementById("devUserInput").value;
      const p = document.getElementById("devPassInput").value;
      const res = DevPanel.authenticate(u, p);
      document.getElementById("devAuthMsg").textContent = res.message;
      if (res.ok) DevPanel.renderPanel();
    });

    // Settings Selectors
    document.getElementById("enemyCharSelect").addEventListener("change", (e) => {
      GameData.saveSettings({ enemyCharacter: e.target.value });
    });
    document.getElementById("botDiffSelect").addEventListener("change", (e) => {
      GameData.saveSettings({ botDifficulty: e.target.value });
    });
    document.getElementById("stageSelect").addEventListener("change", (e) => {
      GameData.saveSettings({ selectedStage: e.target.value });
    });

    StickmanShop.openCharacterInfo("tsc");
    window.refreshLobbyUI();
    requestAnimationFrame(gameLoop);
  });
})();
