// physics.js - 2D Shadow-Fight Style Stickman Physics, Articulated Skeleton Animation,
// Grounded Walk/Jump (No Infinite Flying), Head Aiming, Block Physics, Fall Stun & Death Animation

const StickmanPhysics = (() => {
  const GRAVITY = 2150;
  const GROUND_Y = 575;
  const WORLD_WIDTH = 1600;

  // Load skill sprite cache
  const skillImages = {};
  Object.values(CHARACTERS).forEach((ch) => {
    const img = new Image();
    img.src = ch.icon;
    skillImages[ch.id] = img;
  });

  class Fighter {
    constructor(charId, x, facing, isPlayer, cosmeticId = "none") {
      this.charId = charId;
      this.profile = CHARACTERS[charId] || CHARACTERS.tsc;
      this.stats = DamageSystem.getCharacterStats(charId);
      this.isPlayer = isPlayer;
      this.cosmeticId = cosmeticId;

      this.x = x;
      this.y = GROUND_Y;
      this.vx = 0;
      this.vy = 0;
      this.facing = facing; // 1 = right, -1 = left

      this.maxHp = this.stats.hp;
      this.hp = this.maxHp;
      this.energy = 100;
      this.awakeningGauge = 0; // 0 to 100
      this.isAwakened = false;
      this.awakenedTimer = 0;

      // Grounded jump tracking (Fixes flying bug: only walk & double jump allowed!)
      this.onGround = true;
      this.jumpCount = 0;
      this.maxJumps = 2;
      this.airHoverTimer = 0; // Brief hover only during tactical dash skills

      // Head & Skill aiming angle in radians
      this.aimAngle = facing === 1 ? 0 : Math.PI;

      // States
      this.moveInputX = 0; // -1, 0, 1
      this.moveInputY = 0; // -1 (up), 0, 1 (down)
      this.isBlocking = false;
      this.stunTimer = 0;
      this.wasLaunched = false; // Triggers fall stun + arena crack upon landing
      this.hitFlashTimer = 0;
      this.isDead = false;
      this.deathAnimProgress = 0;

      // Attack animation state
      this.attackState = null; // { kind: 'punch'|'kick'|'skill', subType, timer, duration, hitApplied, aimAngle, damage, knockback, knockdown, color }
      this.walkCycle = 0;
      this.idleCycle = 0;

      // Cooldowns in seconds for basic skill + 4 character skills
      this.cooldowns = {
        basic: 0,
        s1: 0,
        s2: 0,
        s3: 0,
        s4: 0
      };
    }

    getAttackMultiplier() {
      return this.isAwakened ? 1.32 : 1.0;
    }

    getSpeedMultiplier() {
      return this.isAwakened ? 1.24 : 1.0;
    }

    jump() {
      if (this.isDead || this.stunTimer > 0 || this.isBlocking) return;
      if (this.onGround || this.jumpCount < this.maxJumps) {
        this.vy = -790;
        this.onGround = false;
        this.jumpCount += 1;
        this.airHoverTimer = 0;
      }
    }

    setBlock(active) {
      if (this.isDead || this.stunTimer > 0) {
        this.isBlocking = false;
        return;
      }
      this.isBlocking = Boolean(active) && !this.attackState;
    }

    triggerAwakening(particles) {
      if (this.isDead || this.isAwakened || this.awakeningGauge < 100) return false;
      this.isAwakened = true;
      this.awakenedTimer = 14.0;
      this.awakeningGauge = 0;
      this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.15));
      SoundFX.play("awaken");
      FightCamera.addShake(11, 0.35);

      for (let i = 0; i < 36; i++) {
        const ang = (Math.PI * 2 * i) / 36;
        const spd = 140 + Math.random() * 240;
        particles.push({
          x: this.x,
          y: this.y - 65,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          life: 0.65,
          maxLife: 0.65,
          size: 5 + Math.random() * 4,
          color: this.profile.awakenedEyeGlow || this.profile.secondaryColor || this.profile.color
        });
      }
      return true;
    }

    triggerPunch(dirInput) {
      if (this.isDead || this.stunTimer > 0 || this.isBlocking || this.attackState) return;
      const dir = dirInput < -0.35 ? "up" : dirInput > 0.35 ? "down" : "neutral";
      const key = "punch_" + dir;
      const info = DamageSystem.getBasicAttack(key);
      SoundFX.play("punch");

      this.attackState = {
        kind: "punch",
        subType: dir,
        timer: 0,
        duration: 0.24,
        hitApplied: false,
        aimAngle: this.aimAngle,
        damage: Math.round(info.damage * this.getAttackMultiplier()),
        knockback: info.knockback,
        knockdown: info.knockdown,
        range: 92,
        color: this.profile.color
      };
    }

    triggerKick(dirInput) {
      if (this.isDead || this.stunTimer > 0 || this.isBlocking || this.attackState) return;
      const dir = dirInput < -0.35 ? "up" : dirInput > 0.35 ? "down" : "neutral";
      const key = "kick_" + dir;
      const info = DamageSystem.getBasicAttack(key);
      SoundFX.play("kick");

      this.attackState = {
        kind: "kick",
        subType: dir,
        timer: 0,
        duration: 0.30,
        hitApplied: false,
        aimAngle: this.aimAngle,
        damage: Math.round(info.damage * this.getAttackMultiplier()),
        knockback: info.knockback,
        knockdown: info.knockdown,
        range: 108,
        color: this.profile.secondaryColor || this.profile.color
      };
    }

    triggerSkill(slotKey, opponent, projectiles, particles) {
      // slotKey: 'basic', 's1', 's2', 's3', 's4'
      if (this.isDead || this.stunTimer > 0 || this.isBlocking || this.attackState) return false;
      if (this.cooldowns[slotKey] > 0) return false;

      const skillDef = slotKey === "basic"
        ? this.profile.basicSkill
        : this.profile.skills[Number(slotKey.replace("s", "")) - 1];
      if (!skillDef) return false;

      const stats = DamageSystem.getSkillStats(skillDef.id);
      this.cooldowns[slotKey] = stats.cooldown;
      SoundFX.play("skill");

      const dmg = Math.round(stats.damage * this.getAttackMultiplier());
      const angle = this.aimAngle;
      const dirX = Math.cos(angle) >= 0 ? 1 : -1;
      this.facing = dirX;

      if (skillDef.type === "heal") {
        const heal = Math.round((stats.healAmount || 140) * this.getAttackMultiplier());
        this.hp = Math.min(this.maxHp, this.hp + heal);
        this.energy = Math.min(100, this.energy + 30);
        for (let i = 0; i < 22; i++) {
          particles.push({
            x: this.x + (Math.random() - 0.5) * 40,
            y: this.y - Math.random() * 110,
            vx: (Math.random() - 0.5) * 60,
            vy: -80 - Math.random() * 110,
            life: 0.7,
            maxLife: 0.7,
            size: 5,
            color: "#22c55e"
          });
        }
        return true;
      }

      if (skillDef.type === "projectile") {
        const count = this.isAwakened ? 2 : 1;
        for (let c = 0; c < count; c++) {
          const spread = count === 2 ? (c === 0 ? -0.07 : 0.07) : 0;
          const a = angle + spread;
          projectiles.push({
            owner: this,
            x: this.x + Math.cos(a) * 38,
            y: this.y - 78 + Math.sin(a) * 38,
            vx: Math.cos(a) * 860,
            vy: Math.sin(a) * 860,
            radius: 18,
            damage: dmg,
            knockback: stats.knockback,
            knockdown: stats.knockdown,
            color: skillDef.color,
            icon: skillImages[this.charId],
            life: 1.8
          });
        }
      } else if (skillDef.type === "beam") {
        FightCamera.addShake(9, 0.25);
        projectiles.push({
          owner: this,
          isBeam: true,
          x: this.x + Math.cos(angle) * 34,
          y: this.y - 82 + Math.sin(angle) * 34,
          angle: angle,
          length: 680,
          width: this.isAwakened ? 34 : 22,
          damage: dmg,
          knockback: stats.knockback,
          knockdown: stats.knockdown,
          color: skillDef.color,
          life: 0.28,
          hitDone: false
        });
      } else if (skillDef.type === "teleport") {
        // Blink behind opponent with shadow trail
        for (let i = 0; i < 14; i++) {
          particles.push({
            x: this.x,
            y: this.y - 60 + (Math.random() - 0.5) * 80,
            vx: (Math.random() - 0.5) * 140,
            vy: (Math.random() - 0.5) * 140,
            life: 0.35,
            maxLife: 0.35,
            size: 5,
            color: skillDef.color
          });
        }
        const behindX = opponent.x - opponent.facing * 78;
        this.x = Math.max(70, Math.min(WORLD_WIDTH - 70, behindX));
        this.facing = opponent.x >= this.x ? 1 : -1;
        this.aimAngle = this.facing === 1 ? 0 : Math.PI;
      } else if (skillDef.type === "air_dash") {
        // Controlled tactical dash (never infinite flight!)
        this.vx = Math.cos(angle) * 760;
        this.vy = Math.max(-320, Math.sin(angle) * 420);
        this.onGround = false;
        this.airHoverTimer = 0.22;
      } else if (skillDef.type === "dash_melee" || skillDef.type === "rush") {
        this.vx = dirX * 580;
      } else if (skillDef.type === "nova") {
        FightCamera.addShake(10, 0.28);
        if (this.onGround) {
          ArenaBackgrounds.addCrack(this.x, 1.25);
          SoundFX.play("slam");
        }
      }

      this.attackState = {
        kind: "skill",
        subType: skillDef.type,
        timer: 0,
        duration: 0.34,
        hitApplied: skillDef.type === "projectile" || skillDef.type === "beam",
        aimAngle: angle,
        damage: dmg,
        knockback: stats.knockback,
        knockdown: stats.knockdown,
        range: skillDef.type === "nova" ? 175 : 122,
        color: skillDef.color
      };

      return true;
    }

    receiveHit(damage, knockbackX, knockdown, attacker, particles) {
      if (this.isDead) return;

      // Block Physics
      if (this.isBlocking && this.stunTimer <= 0) {
        const reduced = Math.max(3, Math.round((damage * 0.28) / this.stats.defense));
        this.hp = Math.max(0, this.hp - reduced);
        this.vx = knockbackX * 0.45;
        this.awakeningGauge = Math.min(100, this.awakeningGauge + 7);
        SoundFX.play("block");
        FightCamera.addShake(4, 0.12);

        for (let i = 0; i < 12; i++) {
          particles.push({
            x: this.x + this.facing * 26,
            y: this.y - 72,
            vx: -this.facing * (80 + Math.random() * 180),
            vy: (Math.random() - 0.5) * 200,
            life: 0.28,
            maxLife: 0.28,
            size: 4,
            color: "#38bdf8"
          });
        }
        if (this.hp <= 0) this.die(particles);
        return;
      }

      const finalDmg = Math.max(5, Math.round(damage / this.stats.defense));
      this.hp = Math.max(0, this.hp - finalDmg);
      this.hitFlashTimer = 0.14;
      this.attackState = null;

      // Build Awakening gauges
      this.awakeningGauge = Math.min(100, this.awakeningGauge + Math.min(18, finalDmg * 0.14));
      if (attacker) {
        attacker.awakeningGauge = Math.min(100, attacker.awakeningGauge + Math.min(16, finalDmg * 0.12));
      }

      this.vx = knockbackX;
      if (knockdown) {
        this.vy = -440;
        this.onGround = false;
        this.wasLaunched = true;
        FightCamera.addShake(9, 0.22);
      } else {
        this.stunTimer = Math.max(this.stunTimer, 0.22);
        FightCamera.addShake(5, 0.14);
      }

      for (let i = 0; i < 14; i++) {
        particles.push({
          x: this.x,
          y: this.y - 68,
          vx: (Math.random() - 0.5) * 320 + knockbackX * 0.3,
          vy: -60 - Math.random() * 220,
          life: 0.36,
          maxLife: 0.36,
          size: 4 + Math.random() * 3,
          color: attacker ? attacker.profile.color : "#ffffff"
        });
      }

      if (this.hp <= 0) {
        this.die(particles);
      }
    }

    die(particles) {
      if (this.isDead) return;
      this.hp = 0;
      this.isDead = true;
      this.deathAnimProgress = 0;
      this.vy = -380;
      this.onGround = false;
      SoundFX.play("slam");
      FightCamera.addShake(14, 0.42);
      ArenaBackgrounds.addCrack(this.x, 1.4);

      for (let i = 0; i < 30; i++) {
        particles.push({
          x: this.x,
          y: this.y - 55,
          vx: (Math.random() - 0.5) * 420,
          vy: -80 - Math.random() * 320,
          life: 0.75,
          maxLife: 0.75,
          size: 5,
          color: this.profile.color
        });
      }
    }

    update(dt, opponent, particles) {
      // Update cooldowns
      Object.keys(this.cooldowns).forEach((k) => {
        if (this.cooldowns[k] > 0) {
          this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
        }
      });

      if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

      if (this.isAwakened) {
        this.awakenedTimer -= dt;
        if (Math.random() < 0.45) {
          particles.push({
            x: this.x + (Math.random() - 0.5) * 34,
            y: this.y - 20 - Math.random() * 95,
            vx: (Math.random() - 0.5) * 40,
            vy: -70 - Math.random() * 90,
            life: 0.45,
            maxLife: 0.45,
            size: 3.5,
            color: this.profile.awakenedEyeGlow || this.profile.secondaryColor || this.profile.color
          });
        }
        if (this.awakenedTimer <= 0) {
          this.isAwakened = false;
        }
      }

      if (this.isDead) {
        this.deathAnimProgress = Math.min(1, this.deathAnimProgress + dt * 1.8);
        this.vy += GRAVITY * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        if (this.y >= GROUND_Y) {
          this.y = GROUND_Y;
          this.vy = 0;
          this.vx *= 0.82;
        }
        this.x = Math.max(60, Math.min(WORLD_WIDTH - 60, this.x));
        return;
      }

      // Stun countdown
      if (this.stunTimer > 0) {
        this.stunTimer = Math.max(0, this.stunTimer - dt);
      }

      // Horizontal movement (Grounded walking & air control)
      const baseSpeed = this.stats.speed * this.getSpeedMultiplier();
      if (this.stunTimer <= 0 && !this.isBlocking && (!this.attackState || this.attackState.kind !== "skill")) {
        const targetVx = this.moveInputX * baseSpeed;
        this.vx += (targetVx - this.vx) * Math.min(1, dt * 14);
        if (Math.abs(this.moveInputX) > 0.1) {
          this.facing = this.moveInputX > 0 ? 1 : -1;
        }
      } else {
        this.vx *= Math.pow(0.08, dt);
      }

      // Gravity & grounded jump physics (prevents infinite flying bug!)
      if (this.airHoverTimer > 0) {
        this.airHoverTimer -= dt;
      } else {
        this.vy += GRAVITY * dt;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Arena walls
      if (this.x < 65) { this.x = 65; this.vx = 0; }
      if (this.x > WORLD_WIDTH - 65) { this.x = WORLD_WIDTH - 65; this.vx = 0; }

      // Ground landing check + Fall Stun & Arena Crack
      if (this.y >= GROUND_Y) {
        if (!this.onGround && this.wasLaunched) {
          this.wasLaunched = false;
          this.stunTimer = 1.05; // Stun when slammed onto the ground
          SoundFX.play("slam");
          FightCamera.addShake(10, 0.25);
          ArenaBackgrounds.addCrack(this.x, 1.15);

          for (let i = 0; i < 18; i++) {
            particles.push({
              x: this.x + (Math.random() - 0.5) * 44,
              y: GROUND_Y - 2,
              vx: (Math.random() - 0.5) * 280,
              vy: -60 - Math.random() * 180,
              life: 0.48,
              maxLife: 0.48,
              size: 4 + Math.random() * 3,
              color: "#94a3b8"
            });
          }
        }
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.jumpCount = 0;
      }

      // Animation timers
      if (Math.abs(this.vx) > 25 && this.onGround) {
        this.walkCycle += dt * (Math.abs(this.vx) * 0.042);
      } else {
        this.idleCycle += dt * 4.2;
      }

      // Attack hitbox execution
      if (this.attackState) {
        this.attackState.timer += dt;
        const progress = this.attackState.timer / this.attackState.duration;

        if (!this.attackState.hitApplied && progress >= 0.35 && progress <= 0.75) {
          const dx = opponent.x - this.x;
          const dy = (opponent.y - 60) - (this.y - 60);
          const dist = Math.hypot(dx, dy);

          const isNova = this.attackState.subType === "nova";
          const inFront = isNova || (dx * this.facing >= -25);

          if (dist <= this.attackState.range && inFront) {
            this.attackState.hitApplied = true;
            const kbDir = dx >= 0 ? 1 : -1;
            opponent.receiveHit(
              this.attackState.damage,
              kbDir * this.attackState.knockback,
              this.attackState.knockdown,
              this,
              particles
            );
          }
        }

        if (this.attackState.timer >= this.attackState.duration) {
          this.attackState = null;
        }
      }
    }

    draw(ctx) {
      const c = this.hitFlashTimer > 0 ? "#ffffff" : this.profile.color;
      const glowColor = this.isAwakened
        ? (this.profile.awakenedEyeGlow || this.profile.secondaryColor || c)
        : (this.cosmeticId === "gold_aura" ? "#facc15" : this.cosmeticId === "lightning_aura" ? "#38bdf8" : null);

      ctx.save();
      ctx.translate(this.x, this.y);

      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Player vs Enemy Clear Indicator Marker above stickman
      if (!this.isDead) {
        ctx.save();
        const badgeY = -148;
        const label = this.isPlayer ? "▼ YOU (P1)" : "▼ ENEMY";
        const badgeBg = this.isPlayer ? "rgba(14, 165, 233, 0.88)" : "rgba(244, 63, 94, 0.88)";
        ctx.font = "bold 12px Inter, sans-serif";
        const tw = ctx.measureText(label).width + 16;
        ctx.fillStyle = badgeBg;
        ctx.beginPath();
        ctx.roundRect(-tw * 0.5, badgeY - 13, tw, 20, 8);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(label, 0, badgeY + 1);
        ctx.restore();
      }

      // Death collapse transform
      if (this.isDead) {
        ctx.rotate(this.facing * this.deathAnimProgress * (Math.PI * 0.48));
        ctx.translate(0, this.deathAnimProgress * 14);
      } else if (this.stunTimer > 0) {
        // Knockdown / Stunned pose
        ctx.rotate(this.facing * 0.42);
      }

      if (glowColor) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = this.isAwakened ? 22 : 14;
      }

      ctx.strokeStyle = c;
      ctx.fillStyle = c;
      ctx.lineWidth = 7.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Skeleton Joint Coordinates (Alan Becker crisp proportions)
      const bob = this.onGround ? Math.sin(this.idleCycle) * 2.5 : 0;
      const hip = { x: 0, y: -52 + bob };
      const shoulder = { x: this.facing * 3, y: -92 + bob };

      // Head rotates smoothly along aimAngle!
      let localAim = this.aimAngle;
      const headOffsetX = Math.cos(localAim) * 6;
      const headOffsetY = Math.sin(localAim) * 6;
      const headCenter = { x: shoulder.x + headOffsetX, y: shoulder.y - 21 + headOffsetY };

      // Legs animation (Walk, Jump, Kick, Stun)
      let lKnee, lFoot, rKnee, rFoot;
      if (this.attackState && this.attackState.kind === "kick") {
        const p = Math.sin((this.attackState.timer / this.attackState.duration) * Math.PI);
        const sub = this.attackState.subType;
        const kickAngle = sub === "up" ? -0.85 : sub === "down" ? 0.35 : -0.15;
        const reach = 56 * p;
        lKnee = { x: -this.facing * 8, y: -26 };
        lFoot = { x: -this.facing * 12, y: 0 };
        rKnee = { x: hip.x + Math.cos(kickAngle) * (28 * p) * this.facing, y: hip.y + Math.sin(kickAngle) * (28 * p) };
        rFoot = { x: hip.x + Math.cos(kickAngle) * reach * this.facing, y: hip.y + Math.sin(kickAngle) * reach };
      } else if (!this.onGround) {
        lKnee = { x: -12, y: -32 };
        lFoot = { x: -18, y: -12 };
        rKnee = { x: 14, y: -36 };
        rFoot = { x: 10, y: -14 };
      } else if (Math.abs(this.vx) > 25) {
        const s1 = Math.sin(this.walkCycle);
        const s2 = Math.sin(this.walkCycle + Math.PI);
        lKnee = { x: s1 * 16, y: -26 };
        lFoot = { x: s1 * 24, y: Math.min(0, -Math.abs(s1) * 8) };
        rKnee = { x: s2 * 16, y: -26 };
        rFoot = { x: s2 * 24, y: Math.min(0, -Math.abs(s2) * 8) };
      } else {
        lKnee = { x: -10, y: -26 };
        lFoot = { x: -14, y: 0 };
        rKnee = { x: 10, y: -26 };
        rFoot = { x: 14, y: 0 };
      }

      // Draw Legs
      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(lKnee.x, lKnee.y);
      ctx.lineTo(lFoot.x, lFoot.y);
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(rKnee.x, rKnee.y);
      ctx.lineTo(rFoot.x, rFoot.y);
      ctx.stroke();

      // Draw Torso
      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(shoulder.x, shoulder.y);
      ctx.stroke();

      // Cosmetic Scarf
      if (this.cosmeticId === "scarf") {
        ctx.save();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(shoulder.x - 8, shoulder.y + 2);
        ctx.lineTo(shoulder.x + 8, shoulder.y + 2);
        ctx.lineTo(shoulder.x - this.facing * 22, shoulder.y + 16 + Math.sin(this.idleCycle * 2) * 4);
        ctx.stroke();
        ctx.restore();
      }

      // Arms animation (Block, Punch, Skill, Idle/Walk)
      let lHand, rHand;
      if (this.isBlocking) {
        lHand = { x: shoulder.x + this.facing * 20, y: shoulder.y - 12 };
        rHand = { x: shoulder.x + this.facing * 24, y: shoulder.y + 8 };
      } else if (this.attackState && (this.attackState.kind === "punch" || this.attackState.kind === "skill")) {
        const p = Math.sin((this.attackState.timer / this.attackState.duration) * Math.PI);
        const sub = this.attackState.subType;
        const pAng = sub === "up" ? -0.9 : sub === "down" ? 0.45 : 0;
        const ext = 52 * p;
        rHand = {
          x: shoulder.x + Math.cos(pAng) * ext * this.facing,
          y: shoulder.y + Math.sin(pAng) * ext
        };
        lHand = { x: shoulder.x - this.facing * 14, y: shoulder.y + 14 };
      } else {
        const swing = Math.abs(this.vx) > 25 ? Math.sin(this.walkCycle + Math.PI) * 18 : Math.sin(this.idleCycle) * 3;
        lHand = { x: shoulder.x - 14 + swing, y: shoulder.y + 26 };
        rHand = { x: shoulder.x + 14 - swing, y: shoulder.y + 26 };
      }

      // Draw Arms
      ctx.beginPath();
      ctx.moveTo(shoulder.x, shoulder.y);
      ctx.lineTo(lHand.x, lHand.y);
      ctx.moveTo(shoulder.x, shoulder.y);
      ctx.lineTo(rHand.x, rHand.y);
      ctx.stroke();

      // Draw Head (Hollow Head vs Solid Head — authentic Alan Becker design!)
      ctx.beginPath();
      ctx.arc(headCenter.x, headCenter.y, 15.5, 0, Math.PI * 2);
      if (this.profile.hollowHead) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
        ctx.fill();
        ctx.lineWidth = 6.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = c;
        ctx.fill();
      }

      // Eye Glows (TCO, TDL, Herobrine white eyes, TSC Awakened green eyes, Vira cosmetic)
      const activeEyeColor = this.isAwakened && this.profile.awakenedEyeGlow
        ? this.profile.awakenedEyeGlow
        : (this.profile.whiteEyes ? "#ffffff" : (this.cosmeticId === "vira_eyes" ? "#ef4444" : this.profile.eyeGlow));

      if (activeEyeColor) {
        ctx.save();
        ctx.fillStyle = activeEyeColor;
        ctx.shadowColor = activeEyeColor;
        ctx.shadowBlur = 10;
        const eyeX = headCenter.x + Math.cos(localAim) * 6;
        const eyeY = headCenter.y + Math.sin(localAim) * 4;
        ctx.fillRect(eyeX - 5, eyeY - 2, 4, 3);
        ctx.fillRect(eyeX + 2, eyeY - 2, 4, 3);
        ctx.restore();
      }

      // King Orange Crown or Diamond Crown Cosmetic
      if (this.profile.hasCrown || this.cosmeticId === "diamond_crown") {
        ctx.save();
        ctx.fillStyle = this.cosmeticId === "diamond_crown" ? "#38bdf8" : "#facc15";
        const cy = headCenter.y - 16;
        ctx.beginPath();
        ctx.moveTo(headCenter.x - 11, cy);
        ctx.lineTo(headCenter.x - 11, cy - 10);
        ctx.lineTo(headCenter.x - 5, cy - 4);
        ctx.lineTo(headCenter.x, cy - 12);
        ctx.lineTo(headCenter.x + 5, cy - 4);
        ctx.lineTo(headCenter.x + 11, cy - 10);
        ctx.lineTo(headCenter.x + 11, cy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Block Shield Visual
      if (this.isBlocking) {
        ctx.save();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(shoulder.x + this.facing * 16, shoulder.y + 8, 34, -Math.PI * 0.4, Math.PI * 0.4, this.facing === -1);
        ctx.stroke();
        ctx.restore();
      }

      // Stun Stars Visual
      if (this.stunTimer > 0 && !this.isDead) {
        ctx.save();
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText("★ STUN ★", 0, headCenter.y - 26);
        ctx.restore();
      }

      // Head Aim Direction Indicator Line (shows exact direction head & skills are aimed)
      if (this.isPlayer && !this.isDead) {
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(headCenter.x + Math.cos(localAim) * 20, headCenter.y + Math.sin(localAim) * 20);
        ctx.lineTo(headCenter.x + Math.cos(localAim) * 65, headCenter.y + Math.sin(localAim) * 65);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }
  }

  return {
    Fighter,
    GROUND_Y,
    WORLD_WIDTH
  };
})();
