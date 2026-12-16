// physics.js - Engine Fisika 2D & Animasi Sendi Stickman Alan Becker (Shadow Fight Style)
class StickmanFighter {
  constructor(charId, x, floorY, facing, isPlayer = true, cosmeticId = null) {
    this.charId = charId;
    this.meta = CHARACTER_ROSTER[charId] || CHARACTER_ROSTER.tsc;
    this.stats = DamageManager.getStats(charId);
    this.isPlayer = isPlayer;
    this.cosmeticId = cosmeticId;

    this.x = x;
    this.y = floorY;
    this.vx = 0;
    this.vy = 0;
    this.floorY = floorY;
    this.facing = facing; // 1 = kanan, -1 = kiri

    this.maxHp = this.stats.hp;
    this.hp = this.maxHp;
    this.maxEnergy = this.stats.maxEnergy;
    this.energy = this.maxEnergy * 0.5;

    this.onGround = true;
    this.jumpCount = 0;
    this.isFlying = false;
    this.isBlocking = false;
    this.isCrouching = false;

    // Head Aiming (arah kepala mengikuti mouse atau sentuhan layar)
    this.aimAngle = facing === 1 ? 0 : Math.PI;
    this.headTilt = 0;

    // Status & Buffs
    this.awakenedTimer = 0;
    this.buffTimer = 0;
    this.stunTimer = 0;
    this.invulnTimer = 0;
    this.hitFlashTimer = 0;

    // Animation state machine
    this.animState = "idle"; // idle, run, jump, fly, block, attack, heavy, skill, hurt, ko
    this.animTimer = 0;
    this.walkCycle = 0;
    this.cooldowns = { s1: 0, s2: 0, s3: 0, s4: 0, ult: 0 };
  }

  getHeadPosition() {
    const crouchOffset = this.isCrouching ? 18 : 0;
    return {
      x: this.x + this.facing * 4,
      y: this.y - 98 + crouchOffset
    };
  }

  aimHeadAt(targetX, targetY) {
    const head = this.getHeadPosition();
    const dx = targetX - head.x;
    const dy = targetY - head.y;
    if (Math.hypot(dx, dy) > 4) {
      this.aimAngle = Math.atan2(dy, dx);
      if (!this.isAttacking()) {
        this.facing = dx >= 0 ? 1 : -1;
      }
      // Batasi kemiringan visual kepala agar alami (-45 deg sampai +45 deg)
      const localAngle = Math.atan2(dy, Math.abs(dx));
      this.headTilt = Math.max(-0.75, Math.min(0.75, localAngle));
    }
  }

  isAttacking() {
    return ["attack", "heavy", "skill"].includes(this.animState) && this.animTimer > 0;
  }

  triggerAction(state, duration = 0.28) {
    this.animState = state;
    this.animTimer = duration;
  }

  jumpOrFly() {
    if (this.stunTimer > 0 || this.hp <= 0) return;
    const canAirFly = this.meta.canFly || this.awakenedTimer > 0;

    if (this.onGround) {
      this.vy = -13.5;
      this.onGround = false;
      this.jumpCount = 1;
      this.animState = "jump";
    } else if (canAirFly) {
      this.isFlying = true;
      this.vy = -8.5;
      this.animState = "fly";
    } else if (this.jumpCount < 2) {
      this.vy = -12.0;
      this.jumpCount = 2;
      this.animState = "jump";
    }
  }

  update(dt, arenaWidth, gravity = 0.65) {
    // Update timers
    if (this.awakenedTimer > 0) this.awakenedTimer = Math.max(0, this.awakenedTimer - dt);
    if (this.buffTimer > 0) this.buffTimer = Math.max(0, this.buffTimer - dt);
    if (this.stunTimer > 0) this.stunTimer = Math.max(0, this.stunTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

    for (const k in this.cooldowns) {
      if (this.cooldowns[k] > 0) {
        this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
      }
    }

    // Regenerasi energi pasif
    if (this.hp > 0) {
      const regenRate = this.awakenedTimer > 0 ? 11 : 6.5;
      this.energy = Math.min(this.maxEnergy, this.energy + regenRate * dt);
    }

    // Fisika posisi & gravitasi
    const effectiveGravity = this.isFlying ? gravity * 0.28 : gravity;
    this.x += this.vx;
    this.y += this.vy;

    if (!this.onGround) {
      this.vy += effectiveGravity;
    }

    if (this.y >= this.floorY) {
      this.y = this.floorY;
      this.vy = 0;
      this.onGround = true;
      this.jumpCount = 0;
      this.isFlying = false;
    }

    // Batas arena kiri & kanan
    const margin = 44;
    if (this.x < margin) {
      this.x = margin;
      this.vx = 0;
    } else if (this.x > arenaWidth - margin) {
      this.x = arenaWidth - margin;
      this.vx = 0;
    }

    // Friksi horizontal
    this.vx *= this.onGround ? 0.78 : 0.88;

    // Update animasi sendi
    if (this.hp <= 0) {
      this.animState = "ko";
      return;
    }

    if (this.animTimer > 0) {
      this.animTimer -= dt;
      if (this.animTimer <= 0) {
        this.animState = this.onGround ? "idle" : (this.isFlying ? "fly" : "jump");
      }
    } else if (this.stunTimer > 0) {
      this.animState = "hurt";
    } else if (this.isBlocking) {
      this.animState = "block";
    } else if (!this.onGround) {
      this.animState = this.isFlying ? "fly" : "jump";
    } else if (Math.abs(this.vx) > 0.6) {
      this.animState = "run";
      this.walkCycle += Math.abs(this.vx) * 0.14;
    } else {
      this.animState = "idle";
      this.walkCycle += dt * 3.5;
    }
  }

  draw(ctx, time) {
    ctx.save();
    const isAwakened = this.awakenedTimer > 0;
    const mainColor = this.hitFlashTimer > 0 ? "#ffffff" : this.meta.color;
    const auraColor = isAwakened ? "#22ff66" : this.meta.glowColor;

    // Bayangan di lantai (Shadow Fight style)
    const heightAboveFloor = Math.max(0, this.floorY - this.y);
    const shadowScale = Math.max(0.35, 1 - heightAboveFloor / 260);
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(this.x, this.floorY + 3, 28 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Aura kosmetik atau Awakened Form
    if (isAwakened || this.cosmeticId === "aura_awakened" || this.cosmeticId === "mist_shadow" || this.buffTimer > 0) {
      const aCol = isAwakened ? "rgba(34, 255, 102, 0.25)" :
                   this.cosmeticId === "mist_shadow" ? "rgba(15, 23, 42, 0.45)" :
                   "rgba(56, 189, 248, 0.22)";
      ctx.fillStyle = aCol;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y - 55, 34 + Math.sin(time * 8) * 4, 62, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hitung posisi sendi (Joints)
    const f = this.facing;
    const crouch = this.isCrouching ? 16 : 0;
    const koDrop = this.animState === "ko" ? 68 : 0;

    const hipX = this.x;
    const hipY = this.y - 46 + crouch + koDrop;

    let torsoLean = f * 0.08;
    if (this.animState === "run") torsoLean = f * 0.24;
    if (this.animState === "attack" || this.animState === "heavy") torsoLean = f * 0.35;
    if (this.animState === "hurt") torsoLean = -f * 0.28;
    if (this.animState === "ko") torsoLean = -f * 1.45;

    const shoulderX = hipX + Math.sin(torsoLean) * 34;
    const shoulderY = hipY - Math.cos(torsoLean) * 34;

    const headX = shoulderX + Math.sin(torsoLean) * 18;
    const headY = shoulderY - Math.cos(torsoLean) * 18;

    // Kaki (Thigh -> Knee -> Foot)
    let leftFootX = hipX - f * 12;
    let leftFootY = this.y;
    let rightFootX = hipX + f * 14;
    let rightFootY = this.y;

    if (this.animState === "run") {
      leftFootX = hipX + Math.sin(this.walkCycle) * 22;
      leftFootY = this.y - Math.max(0, Math.cos(this.walkCycle) * 10);
      rightFootX = hipX - Math.sin(this.walkCycle) * 22;
      rightFootY = this.y - Math.max(0, -Math.cos(this.walkCycle) * 10);
    } else if (!this.onGround && this.animState !== "ko") {
      leftFootX = hipX - f * 14;
      leftFootY = hipY + 34;
      rightFootX = hipX + f * 18;
      rightFootY = hipY + 26;
    } else if (this.animState === "ko") {
      leftFootX = hipX - f * 44;
      leftFootY = this.y - 6;
      rightFootX = hipX - f * 38;
      rightFootY = this.y - 2;
    }

    const leftKneeX = (hipX + leftFootX) * 0.5 + f * 6;
    const leftKneeY = (hipY + leftFootY) * 0.5 - 3;
    const rightKneeX = (hipX + rightFootX) * 0.5 + f * 8;
    const rightKneeY = (hipY + rightFootY) * 0.5 - 3;

    // Tangan (Shoulder -> Elbow -> Hand)
    let frontHandX = shoulderX + f * 24;
    let frontHandY = shoulderY + 12;
    let backHandX = shoulderX - f * 16;
    let backHandY = shoulderY + 16;

    if (this.animState === "attack") {
      frontHandX = shoulderX + f * 46;
      frontHandY = shoulderY - 4;
    } else if (this.animState === "heavy") {
      frontHandX = shoulderX + f * 50;
      frontHandY = shoulderY + 16;
      backHandX = shoulderX + f * 42;
      backHandY = shoulderY + 12;
    } else if (this.animState === "skill") {
      frontHandX = shoulderX + Math.cos(this.aimAngle) * 44;
      frontHandY = shoulderY + Math.sin(this.aimAngle) * 44;
    } else if (this.animState === "block") {
      frontHandX = shoulderX + f * 16;
      frontHandY = shoulderY - 12;
      backHandX = shoulderX + f * 12;
      backHandY = shoulderY - 6;
    } else if (this.animState === "idle") {
      const bob = Math.sin(this.walkCycle) * 3;
      frontHandY += bob;
      backHandY -= bob;
    }

    const frontElbowX = (shoulderX + frontHandX) * 0.5;
    const frontElbowY = (shoulderY + frontHandY) * 0.5 + 6;
    const backElbowX = (shoulderX + backHandX) * 0.5;
    const backElbowY = (shoulderY + backHandY) * 0.5 + 6;

    // Kosmetik Sayap Elytra (jika dipakai)
    if (this.cosmeticId === "wings_elytra") {
      ctx.fillStyle = "rgba(168, 85, 247, 0.7)";
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.lineTo(shoulderX - f * 32, shoulderY + 28);
      ctx.lineTo(shoulderX - f * 10, shoulderY + 34);
      ctx.closePath();
      ctx.fill();
    }

    // Gambar tubuh stickman (garis tebal halus khas Alan Becker)
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 6.5;

    if (isAwakened) {
      ctx.shadowColor = "#22ff66";
      ctx.shadowBlur = 14;
    }

    // Kaki belakang & depan
    this._drawLimb(ctx, hipX, hipY, leftKneeX, leftKneeY, leftFootX, leftFootY);
    this._drawLimb(ctx, hipX, hipY, rightKneeX, rightKneeY, rightFootX, rightFootY);

    // Tangan belakang
    this._drawLimb(ctx, shoulderX, shoulderY, backElbowX, backElbowY, backHandX, backHandY);

    // Torso
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(shoulderX, shoulderY);
    ctx.stroke();

    // Tangan depan
    this._drawLimb(ctx, shoulderX, shoulderY, frontElbowX, frontElbowY, frontHandX, frontHandY);

    // Senjata bawaan atau kosmetik
    if (this.meta.weapon === "command_staff") {
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(frontHandX - f * 10, frontHandY + 32);
      ctx.lineTo(frontHandX + f * 16, frontHandY - 38);
      ctx.stroke();
      ctx.fillStyle = "#ff8800";
      ctx.fillRect(frontHandX + f * 10, frontHandY - 46, 12, 12);
    } else if (this.cosmeticId === "sword_diamond") {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(frontHandX, frontHandY);
      ctx.lineTo(frontHandX + f * 34, frontHandY - 24);
      ctx.stroke();
    }

    if (this.cosmeticId === "virabands") {
      ctx.fillStyle = "#ff1a3c";
      ctx.fillRect(frontHandX - 5, frontHandY - 5, 10, 10);
    }

    // KEPALA STICKMAN (Berputar mengikuti headTilt / arah bidikan skill!)
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(this.headTilt * f);

    const headRadius = 15.5;
    if (this.meta.hollowHead) {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, headRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 4.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = mainColor;
      ctx.beginPath();
      ctx.arc(0, 0, headRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mata putih Herobrine
    if (this.charId === "herobrine") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(f * 3, -3, 5, 3);
      ctx.fillRect(f * 10, -3, 5, 3);
    }

    // Kosmetik Kepala (Crown / Halo / Headphones / Visor)
    if (this.cosmeticId === "crown_flame") {
      ctx.fillStyle = "#ff6b00";
      ctx.beginPath();
      ctx.moveTo(-10, -15);
      ctx.lineTo(-5, -24);
      ctx.lineTo(0, -17);
      ctx.lineTo(5, -24);
      ctx.lineTo(10, -15);
      ctx.closePath();
      ctx.fill();
    } else if (this.cosmeticId === "halo_command") {
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-9, -25, 18, 6);
    } else if (this.cosmeticId === "visor_redstone") {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(f * 2, -4, 12, 4);
    }
    ctx.restore();

    // Perisai jika sedang Block
    if (this.isBlocking && this.hp > 0) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.arc(this.x + f * 18, this.y - 58, 34, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    }

    // Garis bidikan tipis dari kepala (khusus Player) agar mudah mengarahkan skill
    if (this.isPlayer && this.hp > 0) {
      const hPos = this.getHeadPosition();
      ctx.strokeStyle = auraColor;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(hPos.x + Math.cos(this.aimAngle) * 20, hPos.y + Math.sin(this.aimAngle) * 20);
      ctx.lineTo(hPos.x + Math.cos(this.aimAngle) * 95, hPos.y + Math.sin(this.aimAngle) * 95);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  _drawLimb(ctx, x1, y1, x2, y2, x3, y3) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  }
}
