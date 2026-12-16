// bot.js - AI Bot Pintar dengan 4 Tingkat Kesulitan (Easy, Normal, Hard, Impossible)
class BotAI {
  constructor(difficulty = "normal") {
    this.setDifficulty(difficulty);
    this.decisionTimer = 0;
    this.desiredMove = 0;
    this.wantsBlock = false;
  }

  setDifficulty(diff) {
    this.difficulty = (diff || "normal").toLowerCase();
    const presets = {
      easy:       { reaction: 0.65, skillChance: 0.25, blockChance: 0.15, aimJitter: 110, aggro: 0.45 },
      normal:     { reaction: 0.36, skillChance: 0.55, blockChance: 0.40, aimJitter: 55,  aggro: 0.68 },
      hard:       { reaction: 0.18, skillChance: 0.80, blockChance: 0.68, aimJitter: 20,  aggro: 0.85 },
      impossible: { reaction: 0.07, skillChance: 0.96, blockChance: 0.88, aimJitter: 4,   aggro: 0.98 }
    };
    this.cfg = presets[this.difficulty] || presets.normal;
  }

  update(dt, botFighter, playerFighter, projectiles, gameCallbacks) {
    if (!botFighter || botFighter.hp <= 0 || playerFighter.hp <= 0) return;

    // Arahkan kepala bot menuju posisi player (dengan akurasi sesuai tingkat kesulitan)
    const pHead = playerFighter.getHeadPosition();
    const jitterY = Math.sin(performance.now() * 0.005) * this.cfg.aimJitter;
    botFighter.aimHeadAt(pHead.x, pHead.y + jitterY);

    // Gerakan kontinu
    botFighter.isBlocking = this.wantsBlock;
    if (!botFighter.isBlocking && botFighter.stunTimer <= 0) {
      const spd = botFighter.stats.speed * (botFighter.awakenedTimer > 0 ? 1.25 : 1.0);
      botFighter.vx += this.desiredMove * spd * 0.24;
    }

    this.decisionTimer -= dt;
    if (this.decisionTimer > 0) return;
    this.decisionTimer = this.cfg.reaction;

    const dx = playerFighter.x - botFighter.x;
    const dist = Math.abs(dx);
    const dir = dx >= 0 ? 1 : -1;
    const archetype = botFighter.meta.archetype;

    // 1. Cek proyektil musuh yang mendekat untuk menghindar / bertahan
    const incomingProj = projectiles.find(p => p.owner !== botFighter && Math.abs(p.x - botFighter.x) < 170);
    if (incomingProj && Math.random() < this.cfg.blockChance) {
      if (Math.random() < 0.5 && botFighter.onGround) {
        botFighter.jumpOrFly();
        this.wantsBlock = false;
      } else {
        this.wantsBlock = true;
      }
      return;
    }

    // 2. Bertahan jika player sedang menyerang di jarak dekat
    if (playerFighter.isAttacking() && dist < 115 && Math.random() < this.cfg.blockChance) {
      this.wantsBlock = true;
      this.desiredMove = -dir * 0.5;
      return;
    }
    this.wantsBlock = false;

    // 3. Logika jarak berdasarkan tipe karakter (zoner vs rushdown vs trickster)
    const idealRange = archetype === "zoner" ? 310 : (archetype === "trickster" ? 180 : 85);
    if (dist > idealRange + 45) {
      this.desiredMove = dir;
    } else if (dist < idealRange - 55 && archetype === "zoner") {
      this.desiredMove = -dir;
    } else {
      this.desiredMove = (Math.random() - 0.5) * 0.6;
    }

    // Lompat jika player melayang tinggi
    if (playerFighter.y < botFighter.y - 95 && Math.random() < 0.45) {
      botFighter.jumpOrFly();
    }

    // 4. Pilih Skill atau Serangan Melee
    if (Math.random() < this.cfg.skillChance) {
      // Prioritaskan Ultimate jika energi cukup & siap
      if (this._canUse(botFighter, "ult") && (botFighter.hp < botFighter.maxHp * 0.75 || this.difficulty === "impossible")) {
        gameCallbacks.useSkill(botFighter, "ult");
        return;
      }
      // Prioritaskan heal/buff jika HP rendah (Blue / Victim)
      if (botFighter.hp < botFighter.maxHp * 0.55 && this._canUse(botFighter, "s2") && botFighter.charId === "blue") {
        gameCallbacks.useSkill(botFighter, "s2");
        return;
      }

      const skillOrder = dist > 170 ? ["s2", "s1", "s4", "s3"] : ["s3", "s4", "s1", "s2"];
      for (const skKey of skillOrder) {
        if (this._canUse(botFighter, skKey)) {
          gameCallbacks.useSkill(botFighter, skKey);
          return;
        }
      }
    }

    // 5. Serangan jarak dekat (Basic / Heavy)
    if (dist < 105 && Math.random() < this.cfg.aggro) {
      if (Math.random() < 0.35) {
        gameCallbacks.heavyAttack(botFighter);
      } else {
        gameCallbacks.basicAttack(botFighter);
      }
    }
  }

  _canUse(fighter, key) {
    const sk = fighter.stats.skills[key];
    return sk && fighter.cooldowns[key] <= 0 && fighter.energy >= sk.energy;
  }
}
