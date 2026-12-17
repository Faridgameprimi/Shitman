// physics.js - Ultra-Fast High-FPS Organic 2-Bone IK Stickman Engine (Zero shadowBlur, Layered Glow, MP Hooks)
const StickmanPhysics = (() => {
  const BASE_GRAVITY = 2150;
  const GROUND_Y = 575;
  const WORLD_WIDTH = 1600;

  let onActionHook = null;
  let onHitHook = null;

  function setActionCallback(fn) {
    onActionHook = typeof fn === "function" ? fn : null;
  }

  function setHitCallback(fn) {
    onHitHook = typeof fn === "function" ? fn : null;
  }

  // Analytical 2-Bone Inverse Kinematics solver
  function solveTwoBoneIK(rootX, rootY, targetX, targetY, len1, len2, bendDir) {
    const dx = targetX - rootX;
    const dy = targetY - rootY;
    const rawDist = Math.hypot(dx, dy);
    const minDist = Math.abs(len1 - len2) + 0.5;
    const maxDist = len1 + len2 - 0.5;
    const d = Math.max(minDist, Math.min(maxDist, rawDist));

    const baseAng = Math.atan2(dy, dx);
    const cosAngle = Math.max(-1, Math.min(1, (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d)));
    const offsetAng = Math.acos(cosAngle) * (bendDir >= 0 ? 1 : -1);

    const jointAng = baseAng + offsetAng;
    const midX = rootX + Math.cos(jointAng) * len1;
    const midY = rootY + Math.sin(jointAng) * len1;

    const endX = rawDist > maxDist ? rootX + Math.cos(baseAng) * maxDist : targetX;
    const endY = rawDist > maxDist ? rootY + Math.sin(baseAng) * maxDist : targetY;

    return { midX, midY, endX, endY };
  }

  function drawOrganicLimb(ctx, rootX, rootY, midX, midY, endX, endY, curveSoftness = 0.84) {
    const exactCtrlX = 2 * midX - 0.5 * (rootX + endX);
    const exactCtrlY = 2 * midY - 0.5 * (rootY + endY);
    const ctrlX = midX + (exactCtrlX - midX) * curveSoftness;
    const ctrlY = midY + (exactCtrlY - midY) * curveSoftness;
    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    ctx.stroke();
  }

  function buildSkeletonPath(ctx, hip, spineMid, shoulder, neck, leftLegIK, rightLegIK, leftArmIK, rightArmIK, smoothFacing) {
    ctx.beginPath();
    // Legs
    const drawCurve = (rx, ry, mx, my, ex, ey, s) => {
      const ecx = 2 * mx - 0.5 * (rx + ex);
      const ecy = 2 * my - 0.5 * (ry + ey);
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(mx + (ecx - mx) * s, my + (ecy - my) * s, ex, ey);
    };
    drawCurve(hip.x - smoothFacing * 2, hip.y, leftLegIK.midX, leftLegIK.midY, leftLegIK.endX, leftLegIK.endY, 0.85);
    drawCurve(hip.x + smoothFacing * 2, hip.y, rightLegIK.midX, rightLegIK.midY, rightLegIK.endX, rightLegIK.endY, 0.85);
    // Spine + neck
    ctx.moveTo(hip.x, hip.y);
    ctx.quadraticCurveTo(spineMid.x, spineMid.y, shoulder.x, shoulder.y);
    ctx.lineTo(neck.x, neck.y);
    // Arms
    drawCurve(shoulder.x, shoulder.y, leftArmIK.midX, leftArmIK.midY, leftArmIK.endX, leftArmIK.endY, 0.80);
    drawCurve(shoulder.x, shoulder.y, rightArmIK.midX, rightArmIK.midY, rightArmIK.endX, rightArmIK.endY, 0.80);
  }

  // Signature weapon renderer (ZERO shadowBlur — ultra-fast layered glow!)
  function drawCharacterWeapon(ctx, weaponType, handX, handY, angle, isAwakened, turnSign = 1) {
    if (!weaponType || weaponType === "none") return;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(angle);
    if (turnSign < 0) ctx.scale(1, -1);

    if (weaponType === "pencil") {
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = "#ff7b00";
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(32, 0);
      ctx.stroke();
      ctx.strokeStyle = "#fb7185";
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-10, 0);
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.moveTo(32, -2.3);
      ctx.lineTo(41, 0);
      ctx.lineTo(32, 2.3);
      ctx.closePath();
      ctx.fill();
    } else if (weaponType === "virablade") {
      ctx.strokeStyle = "rgba(239, 68, 68, 0.35)";
      ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(46, 0); ctx.stroke();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(46, 0); ctx.stroke();
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(38, 0); ctx.stroke();
    } else if (weaponType === "ko_staff") {
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(38, 0); ctx.stroke();
      ctx.fillStyle = isAwakened ? "rgba(250,204,21,0.3)" : "rgba(249,115,22,0.3)";
      ctx.fillRect(34, -10, 20, 20);
      ctx.fillStyle = isAwakened ? "#facc15" : "#f97316";
      ctx.fillRect(38, -6, 12, 12);
    } else if (weaponType === "purple_sword" || weaponType === "katana") {
      ctx.strokeStyle = weaponType === "purple_sword" ? "#c084fc" : "#f87171";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(42, 0); ctx.stroke();
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(6, -6.5); ctx.lineTo(6, 6.5); ctx.stroke();
    } else if (weaponType === "note_staff" || weaponType === "redstone_staff") {
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(34, 0); ctx.stroke();
      ctx.fillStyle = weaponType === "note_staff" ? "#4ade80" : "#ef4444";
      ctx.beginPath(); ctx.arc(38, 0, 5.2, 0, Math.PI * 2); ctx.fill();
    } else if (weaponType === "potion") {
      ctx.fillStyle = "rgba(96,165,250,0.35)";
      ctx.beginPath(); ctx.arc(6, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3b82f6";
      ctx.beginPath(); ctx.arc(6, 0, 6.5, 0, Math.PI * 2); ctx.fill();
    } else if (weaponType === "lasso") {
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(13, 0, 8.5, 0, Math.PI * 2); ctx.stroke();
    } else if (weaponType === "fire_hands") {
      ctx.fillStyle = "rgba(255, 190, 11, 0.35)";
      ctx.beginPath(); ctx.arc(4, 0, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff5500";
      ctx.beginPath(); ctx.arc(4, 0, 6.2, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  function getSignatureIdleHands(charId, shoulder, turnSign, idleCycle) {
    const wave = Math.sin(idleCycle) * 2.2;
    const waveAlt = Math.cos(idleCycle * 0.9) * 2.0;

    switch (charId) {
      case "tco":
        return {
          lHand: { x: shoulder.x - turnSign * 18, y: shoulder.y + 28 + wave },
          rHand: { x: shoulder.x + turnSign * 19, y: shoulder.y + 27 - wave },
          weaponGripOffset: 0.12
        };
      case "tdl":
        return {
          lHand: { x: shoulder.x - turnSign * 13, y: shoulder.y + 33 + wave * 0.5 },
          rHand: { x: shoulder.x + turnSign * 19, y: shoulder.y + 26 - wave },
          weaponGripOffset: 0.22
        };
      case "ko":
        return {
          lHand: { x: shoulder.x - turnSign * 12, y: shoulder.y + 31 + wave * 0.6 },
          rHand: { x: shoulder.x + turnSign * 18, y: shoulder.y + 22 - wave * 0.6 },
          weaponGripOffset: -0.62
        };
      case "green":
        return {
          lHand: { x: shoulder.x - turnSign * 14, y: shoulder.y + 30 + wave * 0.7 },
          rHand: { x: shoulder.x + turnSign * 21, y: shoulder.y + 18 - wave },
          weaponGripOffset: -0.32
        };
      case "blue":
        return {
          lHand: { x: shoulder.x - turnSign * 16, y: shoulder.y + 30 + wave },
          rHand: { x: shoulder.x + turnSign * 19, y: shoulder.y + 21 - wave },
          weaponGripOffset: 0.05
        };
      case "yellow":
        return {
          lHand: { x: shoulder.x - turnSign * 15, y: shoulder.y + 30 + wave },
          rHand: { x: shoulder.x + turnSign * 19, y: shoulder.y + 23 - wave },
          weaponGripOffset: -0.24
        };
      case "red":
        return {
          lHand: { x: shoulder.x - turnSign * 17, y: shoulder.y + 23 + wave },
          rHand: { x: shoulder.x + turnSign * 21, y: shoulder.y + 18 - wave },
          weaponGripOffset: -0.28
        };
      case "purple":
        return {
          lHand: { x: shoulder.x - turnSign * 15, y: shoulder.y + 27 + wave },
          rHand: { x: shoulder.x + turnSign * 20, y: shoulder.y + 20 - wave },
          weaponGripOffset: -0.25
        };
      case "victim":
      case "herobrine":
        return {
          lHand: { x: shoulder.x - turnSign * 15, y: shoulder.y + 30 + wave },
          rHand: { x: shoulder.x + turnSign * 18, y: shoulder.y + 24 - wave },
          weaponGripOffset: 0.12
        };
      case "tsc":
      default:
        return {
          lHand: { x: shoulder.x - turnSign * 14, y: shoulder.y + 31 + wave },
          rHand: { x: shoulder.x + turnSign * 17, y: shoulder.y + 27 + waveAlt },
          weaponGripOffset: 0.18
        };
    }
  }

  function renderArticulatedStickman(ctx, opts) {
    const {
      profile,
      cosmeticId = "none",
      x,
      y,
      facing = 1,
      smoothFacing = facing,
      smoothLookX = facing,
      smoothLookY = 0,
      aimAngle = 0,
      isAwakened = false,
      isBlocking = false,
      isDead = false,
      deathProgress = 0,
      stunTimer = 0,
      stunLieBlend = 0,
      hitFlashTimer = 0,
      runBlend = 0,
      airBlend = 0,
      blockBlend = 0,
      squashY = 1,
      lean = 0,
      walkCycle = 0,
      idleCycle = 0,
      vy = 0,
      attackState = null,
      showIndicator = false,
      isPlayer = true,
      labelText = "",
      alphaOverride = 1
    } = opts;

    const turnSign = smoothFacing >= 0 ? 1 : -1;
    const easeDeath = isDead ? (1 - Math.pow(1 - deathProgress, 3)) : 0;
    const lieProgress = Math.max(easeDeath, stunLieBlend);
    const uprightWeight = 1 - lieProgress;

    const c = hitFlashTimer > 0 ? "#ffffff" : profile.color;
    const glowColor = isAwakened
      ? (profile.awakenedEyeGlow || profile.secondaryColor || c)
      : (cosmeticId === "gold_aura" ? "#facc15" : cosmeticId === "lightning_aura" ? "#38bdf8" : (profile.color === "#18181b" ? "#ff5500" : null));

    ctx.save();
    ctx.globalAlpha = alphaOverride;
    ctx.translate(x, y);

    // Ground contact shadow
    if (alphaOverride >= 0.9) {
      const heightAboveGround = Math.max(0, GROUND_Y - y);
      const shadowScale = Math.max(0.42, 1 - heightAboveGround / 420);
      const shadowRx = (28 + lieProgress * 30) * shadowScale;
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.32 * shadowScale).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(-turnSign * lieProgress * 36, 2 + heightAboveGround, shadowRx, 7 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player / Opponent tag badge above stickman
    if (showIndicator && !isDead && alphaOverride >= 0.9) {
      const badgeY = -148 + lieProgress * 76;
      const label = labelText || (isPlayer ? "▼ YOU" : "▼ ENEMY");
      const badgeBg = isPlayer ? "rgba(14, 165, 233, 0.92)" : "rgba(244, 63, 94, 0.92)";
      ctx.font = "700 11.5px system-ui, Segoe UI, sans-serif";
      const tw = ctx.measureText(label).width + 14;
      ctx.fillStyle = badgeBg;
      ctx.beginPath();
      ctx.roundRect(-tw * 0.5, badgeY - 12, tw, 19, 7);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(label, 0, badgeY + 1.5);
    }

    const effectiveSquashY = 1 + (squashY - 1) * uprightWeight;
    const invSquashX = 1 + (1 - effectiveSquashY) * 0.45;
    ctx.scale(invSquashX, effectiveSquashY);

    if (lieProgress > 0.001) {
      ctx.translate(0, -lieProgress * 7);
      ctx.rotate(-turnSign * lieProgress * (Math.PI * 0.472));
    }

    let attackExt = 0;
    let attackTorque = 0;
    let slashArc = null;

    if (attackState && lieProgress < 0.2) {
      const prog = Math.min(1, attackState.timer / attackState.duration);
      if (prog < 0.22) {
        const w = prog / 0.22;
        attackExt = -0.35 * Math.sin(w * Math.PI * 0.5);
        attackTorque = -0.14 * w;
      } else if (prog < 0.58) {
        const s = (prog - 0.22) / 0.36;
        const snap = 1 - Math.pow(1 - s, 3);
        attackExt = -0.35 + 1.45 * snap;
        attackTorque = 0.22 * snap;
        if (s > 0.2) {
          slashArc = { prog: s, kind: attackState.kind, subType: attackState.subType, color: attackState.color };
        }
      } else {
        const r = (prog - 0.58) / 0.42;
        const easeOut = 1 - r * r;
        attackExt = 1.1 * easeOut;
        attackTorque = 0.22 * easeOut;
      }
    }

    const herobrineHover = (profile.id === "herobrine" && uprightWeight > 0.5)
      ? Math.sin(idleCycle * 0.75) * 4.5 * (1 - runBlend)
      : 0;
    const breathe = Math.sin(idleCycle) * 2.2 * (1 - runBlend * 0.6) * uprightWeight;
    const runBounce = Math.abs(Math.sin(walkCycle)) * 4.2 * runBlend * (1 - airBlend) * uprightWeight;
    const crouchOffset = (blockBlend * 6 + (attackState && attackState.subType === "down" ? 12 : 0)) * uprightWeight;

    const totalLean = (lean + turnSign * attackTorque - (attackState && attackState.kind === "kick" ? turnSign * 0.24 * Math.max(0, attackExt) : 0)) * uprightWeight;

    const hip = {
      x: Math.sin(idleCycle * 0.5) * 1.6 * (1 - runBlend) * uprightWeight,
      y: -48 + breathe - runBounce + crouchOffset - herobrineHover
    };

    const torsoLen = 39;
    const shoulder = {
      x: hip.x + Math.sin(totalLean) * torsoLen + smoothFacing * 2.0 * uprightWeight,
      y: hip.y - Math.cos(totalLean) * torsoLen
    };
    const spineMid = {
      x: (hip.x + shoulder.x) * 0.5 - smoothFacing * (2.6 - attackExt * 3) * uprightWeight,
      y: (hip.y + shoulder.y) * 0.5
    };

    const turnLift = (1 - Math.abs(smoothLookX)) * 1.4;
    const headTiltX = smoothLookX * 5.0 * uprightWeight;
    const headTiltY = smoothLookY * 3.6 * uprightWeight - turnLift * uprightWeight;
    const neck = {
      x: shoulder.x + Math.sin(totalLean) * 6,
      y: shoulder.y - Math.cos(totalLean) * 6
    };
    const headCenter = {
      x: neck.x + headTiltX,
      y: neck.y - 16.0 + headTiltY
    };

    // Legs IK
    const thighLen = 26;
    const shinLen = 26;
    let lFootTarget = { x: -smoothFacing * 13, y: -herobrineHover * 0.5 };
    let rFootTarget = { x: smoothFacing * 15, y: -herobrineHover * 0.7 };

    if (runBlend > 0.01 && uprightWeight > 0.05) {
      const s1 = Math.sin(walkCycle);
      const c1 = Math.cos(walkCycle);
      const s2 = Math.sin(walkCycle + Math.PI);
      const c2 = Math.cos(walkCycle + Math.PI);
      const strideX = 27 * turnSign;
      lFootTarget.x += (s1 * strideX - lFootTarget.x) * runBlend;
      lFootTarget.y += (Math.min(0, -c1 * 15 - 2) - lFootTarget.y) * runBlend;
      rFootTarget.x += (s2 * strideX - rFootTarget.x) * runBlend;
      rFootTarget.y += (Math.min(0, -c2 * 15 - 2) - rFootTarget.y) * runBlend;
    }

    if (airBlend > 0.01 && uprightWeight > 0.05) {
      const rising = vy < 0 ? 1 : 0;
      lFootTarget.x += (-turnSign * (13 + rising * 4) - lFootTarget.x) * airBlend;
      lFootTarget.y += (-14 - rising * 10 - lFootTarget.y) * airBlend;
      rFootTarget.x += (turnSign * (15 - rising * 2) - rFootTarget.x) * airBlend;
      rFootTarget.y += (-18 - rising * 12 - rFootTarget.y) * airBlend;
    }

    if (attackState && attackState.kind === "kick" && lieProgress < 0.2) {
      const sub = attackState.subType;
      const kickAngle = sub === "up" ? -0.82 : sub === "down" ? 0.34 : -0.14;
      const extRatio = Math.max(-0.2, attackExt);
      const kickDist = 24 + extRatio * 32;
      lFootTarget = { x: -turnSign * 13, y: 0 };
      rFootTarget = {
        x: hip.x + Math.cos(kickAngle) * kickDist * turnSign,
        y: hip.y + Math.sin(kickAngle) * kickDist
      };
    }

    if (lieProgress > 0.01) {
      lFootTarget.x += (-turnSign * 5 - lFootTarget.x) * lieProgress;
      lFootTarget.y += (-3 - lFootTarget.y) * lieProgress;
      rFootTarget.x += (turnSign * 9 - rFootTarget.x) * lieProgress;
      rFootTarget.y += (-1 - rFootTarget.y) * lieProgress;
    }

    const kneeBendDir = -turnSign;
    const leftLegIK = solveTwoBoneIK(hip.x - smoothFacing * 2, hip.y, lFootTarget.x, lFootTarget.y, thighLen, shinLen, kneeBendDir);
    const rightLegIK = solveTwoBoneIK(hip.x + smoothFacing * 2, hip.y, rFootTarget.x, rFootTarget.y, thighLen, shinLen, kneeBendDir);

    // Arms IK
    const upperArmLen = 20;
    const forearmLen = 20;
    const sigPose = getSignatureIdleHands(profile.id, shoulder, turnSign, idleCycle);
    let lHandTarget = { x: sigPose.lHand.x, y: sigPose.lHand.y };
    let rHandTarget = { x: sigPose.rHand.x, y: sigPose.rHand.y };

    if (!attackState && !isBlocking && runBlend < 0.3 && lieProgress < 0.1) {
      rHandTarget.y += smoothLookY * 8.0;
      rHandTarget.x += (1 - Math.abs(smoothLookY)) * turnSign * 2.0;
    }

    if (runBlend > 0.01 && uprightWeight > 0.05) {
      const s1 = Math.sin(walkCycle);
      const s2 = Math.sin(walkCycle + Math.PI);
      lHandTarget.x += ((shoulder.x + turnSign * s2 * 20) - lHandTarget.x) * runBlend;
      lHandTarget.y += ((shoulder.y + 24 - Math.max(0, s2) * 9) - lHandTarget.y) * runBlend;
      rHandTarget.x += ((shoulder.x + turnSign * s1 * 20) - rHandTarget.x) * runBlend;
      rHandTarget.y += ((shoulder.y + 24 - Math.max(0, s1) * 9) - rHandTarget.y) * runBlend;
    }

    if (blockBlend > 0.01 && uprightWeight > 0.05) {
      lHandTarget.x += ((shoulder.x + turnSign * 17) - lHandTarget.x) * blockBlend;
      lHandTarget.y += ((shoulder.y - 6) - lHandTarget.y) * blockBlend;
      rHandTarget.x += ((shoulder.x + turnSign * 21) - rHandTarget.x) * blockBlend;
      rHandTarget.y += ((shoulder.y + 8) - rHandTarget.y) * blockBlend;
    }

    let isStriking = false;
    let strikeAngle = turnSign === 1 ? 0 : Math.PI;
    if (attackState && (attackState.kind === "punch" || attackState.kind === "skill") && lieProgress < 0.2) {
      isStriking = true;
      const sub = attackState.subType;
      const pAng = sub === "up" ? -0.88 : sub === "down" ? 0.44 : smoothLookY * 0.35;
      const reach = 20 + attackExt * 30;
      rHandTarget = {
        x: shoulder.x + Math.cos(pAng) * reach * turnSign,
        y: shoulder.y + Math.sin(pAng) * reach
      };
      lHandTarget = {
        x: shoulder.x - turnSign * (13 + attackExt * 5),
        y: shoulder.y + 22
      };
      strikeAngle = turnSign === 1 ? pAng : Math.PI - pAng;
    }

    if (lieProgress > 0.01) {
      lHandTarget.x += ((shoulder.x - turnSign * 12) - lHandTarget.x) * lieProgress;
      lHandTarget.y += ((shoulder.y + 30) - lHandTarget.y) * lieProgress;
      rHandTarget.x += ((shoulder.x + turnSign * 10) - rHandTarget.x) * lieProgress;
      rHandTarget.y += ((shoulder.y + 32) - rHandTarget.y) * lieProgress;
    }

    const elbowBendDir = turnSign;
    const leftArmIK = solveTwoBoneIK(shoulder.x, shoulder.y, lHandTarget.x, lHandTarget.y, upperArmLen, forearmLen, elbowBendDir);
    const rightArmIK = solveTwoBoneIK(shoulder.x, shoulder.y, rHandTarget.x, rHandTarget.y, upperArmLen, forearmLen, elbowBendDir);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Ultra-fast Layered Glow Pass (replaces slow GPU shadowBlur completely!)
    if (glowColor && alphaOverride >= 0.85) {
      ctx.strokeStyle = glowColor;
      ctx.globalAlpha = isAwakened ? 0.28 : 0.20;
      ctx.lineWidth = isAwakened ? 16 : 12;
      buildSkeletonPath(ctx, hip, spineMid, shoulder, neck, leftLegIK, rightLegIK, leftArmIK, rightArmIK, smoothFacing);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(headCenter.x, headCenter.y, profile.hollowHead ? 15.5 : 19, 0, Math.PI * 2);
      if (profile.hollowHead) ctx.stroke();
      else {
        ctx.fillStyle = glowColor;
        ctx.fill();
      }
      ctx.globalAlpha = alphaOverride;
    }

    // Core crisp stickman skeleton pass (batched into 1 path!)
    ctx.strokeStyle = c;
    ctx.lineWidth = 7.2;
    buildSkeletonPath(ctx, hip, spineMid, shoulder, neck, leftLegIK, rightLegIK, leftArmIK, rightArmIK, smoothFacing);
    ctx.stroke();

    // Cosmetic Flowing Scarf
    if (cosmeticId === "scarf" && alphaOverride >= 0.85) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 5.5;
      const wave1 = Math.sin(idleCycle * 2.2 + walkCycle) * 5;
      const wave2 = Math.cos(idleCycle * 2.2 + walkCycle) * 7;
      ctx.beginPath();
      ctx.moveTo(shoulder.x - 7, shoulder.y + 1);
      ctx.lineTo(shoulder.x + 7, shoulder.y + 1);
      ctx.quadraticCurveTo(shoulder.x - turnSign * 14, shoulder.y + 8 + wave1, shoulder.x - turnSign * 28, shoulder.y + 15 + wave2);
      ctx.stroke();
    }

    // Signature weapon
    if (alphaOverride >= 0.85 && !isDead) {
      const forearmAng = Math.atan2(rightArmIK.endY - rightArmIK.midY, rightArmIK.endX - rightArmIK.midX);
      const naturalGripAng = forearmAng + turnSign * (sigPose.weaponGripOffset || 0.2);
      const weaponAngle = isStriking ? strikeAngle : naturalGripAng;
      drawCharacterWeapon(ctx, profile.weaponType, rightArmIK.endX, rightArmIK.endY, weaponAngle, isAwakened, turnSign);
    }

    // Layered Slash Arc (zero shadowBlur!)
    if (slashArc && alphaOverride >= 0.85) {
      const trailAlpha = (1 - slashArc.prog) * 0.72;
      const center = slashArc.kind === "kick" ? hip : shoulder;
      const rad = slashArc.kind === "kick" ? 54 : 48;
      const baseSweep = slashArc.subType === "up" ? -0.75 : slashArc.subType === "down" ? 0.35 : -0.15;
      const a0 = turnSign === 1 ? baseSweep - 0.55 : Math.PI - baseSweep - 0.55;
      const a1 = turnSign === 1 ? baseSweep + 0.55 : Math.PI - baseSweep + 0.55;

      ctx.strokeStyle = slashArc.color || c;
      ctx.globalAlpha = trailAlpha * 0.45;
      ctx.lineWidth = 14 * (1 - slashArc.prog * 0.4);
      ctx.beginPath(); ctx.arc(center.x, center.y, rad, a0, a1); ctx.stroke();

      ctx.globalAlpha = trailAlpha;
      ctx.lineWidth = 6 * (1 - slashArc.prog * 0.5);
      ctx.beginPath(); ctx.arc(center.x, center.y, rad, a0, a1); ctx.stroke();
      ctx.globalAlpha = alphaOverride;
    }

    // Head (Hollow or Solid)
    ctx.beginPath();
    ctx.arc(headCenter.x, headCenter.y, 15.5, 0, Math.PI * 2);
    if (profile.hollowHead) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 6.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = c;
      ctx.fill();
    }

    // Eyes (layered soft dot behind crisp eye!)
    const activeEyeColor = isAwakened && profile.awakenedEyeGlow
      ? profile.awakenedEyeGlow
      : (profile.whiteEyes ? "#ffffff" : (cosmeticId === "vira_eyes" ? "#ef4444" : profile.eyeGlow));

    if (activeEyeColor && alphaOverride >= 0.85) {
      const eyeX = headCenter.x + smoothLookX * 6.5;
      const eyeY = headCenter.y + smoothLookY * 4.2;
      const ews = 0.65 + 0.35 * Math.abs(smoothLookX);
      ctx.fillStyle = activeEyeColor;
      ctx.globalAlpha = 0.32;
      ctx.fillRect(eyeX - 6.5 * ews, eyeY - 4, 14 * ews, 7);
      ctx.globalAlpha = 1;
      ctx.fillRect(eyeX - 4.5 * ews, eyeY - 2, 3.8 * ews, 3);
      ctx.fillRect(eyeX + 1.5 * ews, eyeY - 2, 3.8 * ews, 3);
    }

    // Crown
    if ((profile.hasCrown || cosmeticId === "diamond_crown") && alphaOverride >= 0.85) {
      ctx.fillStyle = cosmeticId === "diamond_crown" ? "#38bdf8" : "#facc15";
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
    }

    // Block Shield (zero shadowBlur!)
    if (isBlocking && alphaOverride >= 0.85) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(shoulder.x + turnSign * 16, shoulder.y + 6, 35, -Math.PI * 0.42, Math.PI * 0.42, turnSign === -1);
      ctx.stroke();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(shoulder.x + turnSign * 16, shoulder.y + 6, 35, -Math.PI * 0.42, Math.PI * 0.42, turnSign === -1);
      ctx.stroke();
    }

    ctx.restore();

    // Dizzy stars when stunned
    if (stunTimer > 0 && !isDead && alphaOverride >= 0.85) {
      ctx.save();
      ctx.translate(x - turnSign * lieProgress * 92, y - 28 - uprightWeight * 92);
      ctx.fillStyle = "#facc15";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      const o1 = Math.cos(idleCycle * 1.8) * 18;
      const o2 = Math.cos(idleCycle * 1.8 + Math.PI) * 18;
      ctx.fillText("★", o1, Math.sin(idleCycle * 1.8) * 4 - 8);
      ctx.fillText("★", o2, Math.sin(idleCycle * 1.8 + Math.PI) * 4 - 8);
      ctx.fillText("STUN", 0, 5);
      ctx.restore();
    }

    // Aim direction indicator for local player
    if (showIndicator && isPlayer && !isDead && lieProgress < 0.3 && alphaOverride >= 0.85) {
      ctx.save();
      ctx.translate(x, y);
      const ax = smoothFacing * 4;
      const ay = -108;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax + Math.cos(aimAngle) * 22, ay + Math.sin(aimAngle) * 22);
      ctx.lineTo(ax + Math.cos(aimAngle) * 62, ay + Math.sin(aimAngle) * 62);
      ctx.stroke();
      ctx.restore();
    }
  }

  class Fighter {
    constructor(charId, x, facing, isPlayer, cosmeticId = "none", customLabel = "") {
      this.charId = charId;
      this.profile = CHARACTERS[charId] || CHARACTERS.tsc;
      this.stats = DamageSystem.getCharacterStats(charId);
      this.isPlayer = isPlayer;
      this.cosmeticId = cosmeticId;
      this.customLabel = customLabel;
      this.isRemoteControlled = false;

      this.x = x;
      this.y = GROUND_Y;
      this.prevX = x;
      this.prevY = GROUND_Y;
      this.vx = 0;
      this.vy = 0;
      this.facing = facing;
      this.smoothFacing = facing;

      this.maxHp = this.stats.hp;
      this.hp = this.maxHp;
      this.energy = 100;
      this.awakeningGauge = 0;
      this.isAwakened = false;
      this.awakenedTimer = 0;

      this.onGround = true;
      this.jumpCount = 0;
      this.maxJumps = 2;
      this.airHoverTimer = 0;

      this.aimAngle = facing === 1 ? 0 : Math.PI;
      this.smoothAimAngle = this.aimAngle;
      this.smoothLookX = facing;
      this.smoothLookY = 0;

      this.moveInputX = 0;
      this.moveInputY = 0;
      this.isBlocking = false;
      this.stunTimer = 0;
      this.stunLieBlend = 0;
      this.wasLaunched = false;
      this.hitFlashTimer = 0;
      this.isDead = false;
      this.deathAnimProgress = 0;

      this.attackState = null;
      this.walkCycle = 0;
      this.idleCycle = 0;

      this.animRunBlend = 0;
      this.animAirBlend = 0;
      this.animBlockBlend = 0;
      this.animSquashY = 1.0;
      this.animSquashVel = 0;
      this.animLean = 0;
      this.afterimages = [];
      this.afterimageTimer = 0;

      this.cooldowns = { basic: 0, s1: 0, s2: 0, s3: 0, s4: 0 };
      this.maxCooldowns = {
        basic: DamageSystem.getSkillStats(this.profile.basicSkill.id).cooldown,
        s1: DamageSystem.getSkillStats(this.profile.skills[0].id).cooldown,
        s2: DamageSystem.getSkillStats(this.profile.skills[1].id).cooldown,
        s3: DamageSystem.getSkillStats(this.profile.skills[2].id).cooldown,
        s4: DamageSystem.getSkillStats(this.profile.skills[3].id).cooldown
      };
    }

    getAttackMultiplier() { return this.isAwakened ? 1.32 : 1.0; }
    getSpeedMultiplier() { return this.isAwakened ? 1.24 : 1.0; }

    jump(silent = false) {
      if (this.isDead || this.stunTimer > 0 || this.isBlocking) return false;
      if (this.onGround || this.jumpCount < this.maxJumps) {
        this.vy = -790;
        this.onGround = false;
        this.jumpCount += 1;
        this.airHoverTimer = 0;
        this.animSquashY = 1.16;
        this.animSquashVel = 0.8;
        if (!silent && this.isPlayer && onActionHook) {
          onActionHook({ type: "jump" });
        }
        return true;
      }
      return false;
    }

    setBlock(active) {
      if (this.isDead || this.stunTimer > 0) {
        this.isBlocking = false;
        return;
      }
      this.isBlocking = Boolean(active) && !this.attackState;
    }

    triggerAwakening(particles, silent = false) {
      if (this.isDead || this.isAwakened || (!silent && this.awakeningGauge < 100)) return false;
      this.isAwakened = true;
      this.awakenedTimer = 14.0;
      this.awakeningGauge = 0;
      this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.15));
      this.animSquashY = 1.18;
      SoundFX.play("awaken");
      FightCamera.addShake(11, 0.35);

      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24;
        const spd = 140 + Math.random() * 220;
        particles.push({
          x: this.x, y: this.y - 65,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 60,
          life: 0.55, maxLife: 0.55, size: 4 + Math.random() * 3.5,
          color: this.profile.awakenedEyeGlow || this.profile.secondaryColor || this.profile.color
        });
      }
      if (onHitHook) {
        onHitHook({ target: this, text: "AWAKEN!", color: "#facc15", kind: "awaken" });
      }
      if (!silent && this.isPlayer && onActionHook) {
        onActionHook({ type: "awaken" });
      }
      return true;
    }

    triggerPunch(dirInput, silent = false) {
      if (this.isDead || this.stunTimer > 0 || this.isBlocking || this.attackState) return false;
      const dir = dirInput < -0.35 ? "up" : dirInput > 0.35 ? "down" : "neutral";
      const info = DamageSystem.getBasicAttack("punch_" + dir);
      SoundFX.play("punch");
      this.attackState = {
        kind: "punch",
        subType: dir,
        timer: 0,
        duration: 0.25,
        hitApplied: false,
        aimAngle: this.aimAngle,
        damage: Math.round(info.damage * this.getAttackMultiplier()),
        knockback: info.knockback,
        knockdown: info.knockdown,
        range: 92,
        color: this.profile.color
      };
      if (!silent && this.isPlayer && onActionHook) {
        onActionHook({ type: "punch", dir: dirInput });
      }
      return true;
    }

    triggerKick(dirInput, silent = false) {
      if (this.isDead || this.stunTimer > 0 || this.isBlocking || this.attackState) return false;
      const dir = dirInput < -0.35 ? "up" : dirInput > 0.35 ? "down" : "neutral";
      const info = DamageSystem.getBasicAttack("kick_" + dir);
      SoundFX.play("kick");
      this.attackState = {
        kind: "kick",
        subType: dir,
        timer: 0,
        duration: 0.31,
        hitApplied: false,
        aimAngle: this.aimAngle,
        damage: Math.round(info.damage * this.getAttackMultiplier()),
        knockback: info.knockback,
        knockdown: info.knockdown,
        range: 108,
        color: this.profile.secondaryColor || this.profile.color
      };
      if (!silent && this.isPlayer && onActionHook) {
        onActionHook({ type: "kick", dir: dirInput });
      }
      return true;
    }

    triggerSkill(slotKey, opponent, projectiles, particles, silent = false, angleOverride = null) {
      if (this.isDead || (!silent && (this.stunTimer > 0 || this.isBlocking || this.attackState))) return false;
      if (!silent && this.cooldowns[slotKey] > 0) return false;

      const skillDef = slotKey === "basic"
        ? this.profile.basicSkill
        : this.profile.skills[Number(slotKey.replace("s", "")) - 1];
      if (!skillDef) return false;

      const stats = DamageSystem.getSkillStats(skillDef.id);
      this.cooldowns[slotKey] = stats.cooldown;
      this.maxCooldowns[slotKey] = stats.cooldown;
      SoundFX.play("skill");

      const dmg = Math.round(stats.damage * this.getAttackMultiplier());
      const angle = angleOverride !== null ? angleOverride : this.aimAngle;
      const dirX = Math.cos(angle) >= 0 ? 1 : -1;
      this.facing = dirX;

      if (skillDef.type === "heal") {
        const heal = Math.round((stats.healAmount || 140) * this.getAttackMultiplier());
        this.hp = Math.min(this.maxHp, this.hp + heal);
        this.energy = Math.min(100, this.energy + 30);
        for (let i = 0; i < 16; i++) {
          particles.push({
            x: this.x + (Math.random() - 0.5) * 40,
            y: this.y - Math.random() * 110,
            vx: (Math.random() - 0.5) * 60,
            vy: -80 - Math.random() * 110,
            life: 0.6, maxLife: 0.6, size: 4.5, color: "#22c55e"
          });
        }
        if (onHitHook) {
          onHitHook({ target: this, text: "+" + heal, color: "#4ade80", kind: "heal" });
        }
        if (!silent && this.isPlayer && onActionHook) {
          onActionHook({ type: "skill", slot: slotKey, angle });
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
            radius: 17,
            damage: dmg,
            knockback: stats.knockback,
            knockdown: stats.knockdown,
            color: skillDef.color,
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
      } else if (skillDef.type === "teleport" && opponent) {
        for (let i = 0; i < 12; i++) {
          particles.push({
            x: this.x, y: this.y - 60 + (Math.random() - 0.5) * 80,
            vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 140,
            life: 0.3, maxLife: 0.3, size: 4.5, color: skillDef.color
          });
        }
        const behindX = opponent.x - opponent.facing * 78;
        this.x = Math.max(70, Math.min(WORLD_WIDTH - 70, behindX));
        this.prevX = this.x;
        this.facing = opponent.x >= this.x ? 1 : -1;
        this.aimAngle = this.facing === 1 ? 0 : Math.PI;
      } else if (skillDef.type === "air_dash") {
        this.vx = Math.cos(angle) * 760;
        this.vy = Math.max(-320, Math.sin(angle) * 420);
        this.onGround = false;
        this.airHoverTimer = 0.22;
      } else if (skillDef.type === "dash_melee" || skillDef.type === "rush") {
        this.vx = dirX * 580;
      } else if (skillDef.type === "nova") {
        FightCamera.addShake(10, 0.28);
        this.animSquashY = 0.80;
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

      if (!silent && this.isPlayer && onActionHook) {
        onActionHook({ type: "skill", slot: slotKey, angle });
      }
      return true;
    }

    receiveHit(damage, knockbackX, knockdown, attacker, particles, fromNetwork = false) {
      if (this.isDead) return;
      const settings = GameData.getSettings();
      const awakenMult = Number(settings.awakenRate) || 1.0;

      if (this.isBlocking && this.stunTimer <= 0) {
        const reduced = Math.max(3, Math.round((damage * 0.28) / this.stats.defense));
        if (!(this.isPlayer && settings.devGodMode)) {
          this.hp = Math.max(0, this.hp - reduced);
        }
        this.vx = knockbackX * 0.45;
        this.animLean = -this.facing * 0.18;
        this.awakeningGauge = Math.min(100, this.awakeningGauge + 7 * awakenMult);
        SoundFX.play("block");
        FightCamera.addShake(4, 0.12);

        for (let i = 0; i < 8; i++) {
          particles.push({
            x: this.x + this.facing * 26, y: this.y - 72,
            vx: -this.facing * (80 + Math.random() * 160), vy: (Math.random() - 0.5) * 180,
            life: 0.25, maxLife: 0.25, size: 3.8, color: "#38bdf8"
          });
        }
        if (onHitHook) {
          onHitHook({ target: this, attacker, amount: reduced, blocked: true, fromNetwork });
        }
        if (this.hp <= 0) this.die(particles);
        return;
      }

      const finalDmg = Math.max(5, Math.round(damage / this.stats.defense));
      if (!(this.isPlayer && settings.devGodMode)) {
        this.hp = Math.max(0, this.hp - finalDmg);
      }
      this.hitFlashTimer = 0.13;
      this.attackState = null;
      this.animSquashY = 0.86;
      this.animLean = (knockbackX >= 0 ? 1 : -1) * 0.28;

      this.awakeningGauge = Math.min(100, this.awakeningGauge + Math.min(18, finalDmg * 0.14) * awakenMult);
      if (attacker) {
        attacker.awakeningGauge = Math.min(100, attacker.awakeningGauge + Math.min(16, finalDmg * 0.12) * awakenMult);
      }

      this.vx = knockbackX;
      if (knockdown) {
        this.vy = -440;
        this.onGround = false;
        this.wasLaunched = true;
        this.stunTimer = Math.max(this.stunTimer, 0.45);
        FightCamera.addShake(9, 0.22);
      } else {
        this.stunTimer = Math.max(this.stunTimer, 0.58);
        FightCamera.addShake(5, 0.14);
      }

      for (let i = 0; i < 10; i++) {
        particles.push({
          x: this.x, y: this.y - 68,
          vx: (Math.random() - 0.5) * 300 + knockbackX * 0.25, vy: -60 - Math.random() * 200,
          life: 0.32, maxLife: 0.32, size: 3.8 + Math.random() * 2.5,
          color: attacker ? attacker.profile.color : "#ffffff"
        });
      }

      if (onHitHook) {
        onHitHook({ target: this, attacker, amount: finalDmg, blocked: false, knockdown, fromNetwork });
      }
      if (this.hp <= 0) this.die(particles);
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

      for (let i = 0; i < 24; i++) {
        particles.push({
          x: this.x, y: this.y - 55,
          vx: (Math.random() - 0.5) * 400, vy: -80 - Math.random() * 300,
          life: 0.65, maxLife: 0.65, size: 4.5, color: this.profile.color
        });
      }
    }

    update(dt, opponent, particles, isInputLocked = false) {
      const settings = GameData.getSettings();
      const gravity = BASE_GRAVITY * (Number(settings.gravityScale) || 1.0);

      this.prevX = this.x;
      this.prevY = this.y;

      if (this.isPlayer && settings.devGodMode && !this.isDead && !this.isRemoteControlled) {
        this.hp = this.maxHp;
        if (!this.isAwakened) this.awakeningGauge = 100;
      }

      // Tick cooldowns
      for (const k in this.cooldowns) {
        if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
      }

      if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

      // Smooth head & facing interpolation
      const headTurnAlpha = 1 - Math.exp(-11 * dt);
      this.smoothLookX += (Math.cos(this.aimAngle) - this.smoothLookX) * headTurnAlpha;
      this.smoothLookY += (Math.max(-0.65, Math.min(0.55, Math.sin(this.aimAngle))) - this.smoothLookY) * headTurnAlpha;
      this.smoothAimAngle = Math.atan2(this.smoothLookY, this.smoothLookX);

      const bodyTurnAlpha = 1 - Math.exp(-13 * dt);
      this.smoothFacing += (this.facing - this.smoothFacing) * bodyTurnAlpha;
      if (Math.abs(this.smoothFacing) < 0.06) this.smoothFacing = this.facing >= 0 ? 0.06 : -0.06;

      // Squash & stretch recovery
      const springForce = (1.0 - this.animSquashY) * 180;
      this.animSquashVel = (this.animSquashVel + springForce * dt) * Math.exp(-14 * dt);
      this.animSquashY += this.animSquashVel * dt;

      // Update afterimages
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
      }

      if (this.isAwakened) {
        this.awakenedTimer -= dt;
        if (Math.random() < 0.25 && particles.length < 130) {
          particles.push({
            x: this.x + (Math.random() - 0.5) * 34,
            y: this.y - 20 - Math.random() * 95,
            vx: (Math.random() - 0.5) * 40,
            vy: -70 - Math.random() * 80,
            life: 0.4, maxLife: 0.4, size: 3.2,
            color: this.profile.awakenedEyeGlow || this.profile.secondaryColor || this.profile.color
          });
        }
        if (this.awakenedTimer <= 0) this.isAwakened = false;
      }

      if (this.isDead) {
        this.deathAnimProgress = Math.min(1, this.deathAnimProgress + dt * 1.8);
        if (!this.isRemoteControlled) {
          this.vy += gravity * dt;
          this.x += this.vx * dt;
          this.y += this.vy * dt;
          if (this.y >= GROUND_Y) {
            this.y = GROUND_Y;
            this.vy = 0;
            this.vx *= Math.pow(0.05, dt);
          }
          this.x = Math.max(60, Math.min(WORLD_WIDTH - 60, this.x));
        }
        return;
      }

      if (this.stunTimer > 0) this.stunTimer = Math.max(0, this.stunTimer - dt);

      const wantLieDown = (this.stunTimer > 0 || this.wasLaunched) ? 1.0 : 0.0;
      const lieSpeed = wantLieDown > 0 ? (1 - Math.exp(-15 * dt)) : (1 - Math.exp(-11 * dt));
      this.stunLieBlend += (wantLieDown - this.stunLieBlend) * lieSpeed;

      // Skip local physics integration for remote multiplayer fighter (position driven by net interpolation!)
      if (!this.isRemoteControlled) {
        const baseSpeed = this.stats.speed * this.getSpeedMultiplier();
        if (!isInputLocked && this.stunTimer <= 0 && !this.isBlocking && (!this.attackState || this.attackState.kind !== "skill")) {
          const targetVx = this.moveInputX * baseSpeed;
          this.vx += (targetVx - this.vx) * (1 - Math.exp(-16 * dt));
          if (Math.abs(this.moveInputX) > 0.1) this.facing = this.moveInputX > 0 ? 1 : -1;
        } else {
          this.vx *= Math.pow(0.04, dt);
        }

        if (this.airHoverTimer > 0) this.airHoverTimer -= dt;
        else this.vy += gravity * dt;

        this.x += this.vx * dt;
        this.y += this.vy * dt;

        if (this.x < 65) { this.x = 65; this.vx = 0; }
        if (this.x > WORLD_WIDTH - 65) { this.x = WORLD_WIDTH - 65; this.vx = 0; }

        if (this.y >= GROUND_Y) {
          if (!this.onGround) {
            const impact = Math.min(1, Math.abs(this.vy) / 900);
            this.animSquashY = 1.0 - 0.22 * impact;
            this.animSquashVel = -1.2 * impact;

            if (this.wasLaunched) {
              this.wasLaunched = false;
              this.stunTimer = 1.25;
              SoundFX.play("slam");
              FightCamera.addShake(10, 0.25);
              ArenaBackgrounds.addCrack(this.x, 1.15);
              for (let i = 0; i < 12; i++) {
                particles.push({
                  x: this.x + (Math.random() - 0.5) * 44, y: GROUND_Y - 2,
                  vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 170,
                  life: 0.42, maxLife: 0.42, size: 3.8, color: "#94a3b8"
                });
              }
            }
          }
          this.y = GROUND_Y;
          this.vy = 0;
          this.onGround = true;
          this.jumpCount = 0;
        }
      } else {
        this.onGround = this.y >= GROUND_Y - 2;
      }

      const isRunning = Math.abs(this.vx) > 25 && this.onGround && this.stunTimer <= 0;
      const targetRunBlend = isRunning ? Math.min(1, Math.abs(this.vx) / 260) : 0;
      const targetAirBlend = this.onGround ? 0 : 1;
      const targetBlockBlend = this.isBlocking ? 1 : 0;
      const targetLean = (this.vx / 420) * 0.24;

      const blendSpeed = 1 - Math.exp(-18 * dt);
      this.animRunBlend += (targetRunBlend - this.animRunBlend) * blendSpeed;
      this.animAirBlend += (targetAirBlend - this.animAirBlend) * blendSpeed;
      this.animBlockBlend += (targetBlockBlend - this.animBlockBlend) * blendSpeed;
      this.animLean += (targetLean - this.animLean) * (1 - Math.exp(-14 * dt));

      if (isRunning && !this.isRemoteControlled) {
        this.walkCycle += dt * (Math.abs(this.vx) * 0.044);
      }
      this.idleCycle += dt * 4.5;

      // Cap afterimages at 3 for silky performance
      if ((Math.abs(this.vx) > 440 || (this.isAwakened && Math.abs(this.vx) > 150)) && this.afterimages.length < 3) {
        this.afterimageTimer -= dt;
        if (this.afterimageTimer <= 0) {
          this.afterimageTimer = 0.04;
          this.afterimages.push({
            x: this.x, y: this.y, facing: this.facing, smoothFacing: this.smoothFacing,
            smoothLookX: this.smoothLookX, smoothLookY: this.smoothLookY, aimAngle: this.smoothAimAngle,
            runBlend: this.animRunBlend, airBlend: this.animAirBlend, lean: this.animLean,
            walkCycle: this.walkCycle, idleCycle: this.idleCycle, vy: this.vy, life: 0.14, maxLife: 0.14
          });
        }
      }

      // Attack hitbox execution
      if (this.attackState) {
        this.attackState.timer += dt;
        const progress = this.attackState.timer / this.attackState.duration;

        // Only local owner evaluates hits in Multiplayer (remote hits come via authoritative damage event!)
        if (!this.isRemoteControlled && opponent && !this.attackState.hitApplied && progress >= 0.26 && progress <= 0.72) {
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

    draw(ctx, alpha = 1.0) {
      const rx = this.prevX + (this.x - this.prevX) * alpha;
      const ry = this.prevY + (this.y - this.prevY) * alpha;

      for (let i = 0; i < this.afterimages.length; i++) {
        const ghost = this.afterimages[i];
        const ghostAlpha = Math.max(0, (ghost.life / ghost.maxLife) * 0.24);
        renderArticulatedStickman(ctx, {
          profile: this.profile, cosmeticId: "none",
          x: ghost.x, y: ghost.y, facing: ghost.facing, smoothFacing: ghost.smoothFacing,
          smoothLookX: ghost.smoothLookX, smoothLookY: ghost.smoothLookY, aimAngle: ghost.aimAngle,
          isAwakened: this.isAwakened, runBlend: ghost.runBlend, airBlend: ghost.airBlend,
          lean: ghost.lean, walkCycle: ghost.walkCycle, idleCycle: ghost.idleCycle,
          vy: ghost.vy, showIndicator: false, alphaOverride: ghostAlpha
        });
      }

      renderArticulatedStickman(ctx, {
        profile: this.profile, cosmeticId: this.cosmeticId,
        x: rx, y: ry, facing: this.facing, smoothFacing: this.smoothFacing,
        smoothLookX: this.smoothLookX, smoothLookY: this.smoothLookY, aimAngle: this.smoothAimAngle,
        isAwakened: this.isAwakened, isBlocking: this.isBlocking, isDead: this.isDead,
        deathProgress: this.deathAnimProgress, stunTimer: this.stunTimer, stunLieBlend: this.stunLieBlend,
        hitFlashTimer: this.hitFlashTimer, runBlend: this.animRunBlend, airBlend: this.animAirBlend,
        blockBlend: this.animBlockBlend, squashY: this.animSquashY, lean: this.animLean,
        walkCycle: this.walkCycle, idleCycle: this.idleCycle, vy: this.vy,
        attackState: this.attackState, showIndicator: true, isPlayer: this.isPlayer,
        labelText: this.customLabel, alphaOverride: 1.0
      });

      if (GameData.getSettings().hitboxDebug && !this.isDead) {
        ctx.save();
        ctx.strokeStyle = this.isPlayer ? "#38bdf8" : "#fb7185";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rx - 24, ry - 122, 48, 122);
        if (this.attackState) {
          ctx.strokeStyle = "#facc15";
          ctx.beginPath();
          ctx.arc(rx, ry - 65, this.attackState.range, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawLobbyPreview(ctx, charId, cosmeticId, timeSec, centerX, groundY) {
    const profile = CHARACTERS[charId] || CHARACTERS.tsc;
    const idleCycle = timeSec * 4.0;
    const lookPitch = Math.sin(timeSec * 1.5) * 0.14;
    const lookYaw = Math.cos(timeSec * 0.9) * 0.12 + 0.88;
    const norm = Math.hypot(lookYaw, lookPitch) || 1;

    renderArticulatedStickman(ctx, {
      profile, cosmeticId: cosmeticId || "none",
      x: centerX, y: groundY, facing: 1, smoothFacing: 1,
      smoothLookX: lookYaw / norm, smoothLookY: lookPitch / norm,
      aimAngle: Math.atan2(lookPitch / norm, lookYaw / norm),
      isAwakened: false, idleCycle,
      squashY: 1 + Math.sin(idleCycle) * 0.015,
      lean: 0.04, showIndicator: false, alphaOverride: 1.0
    });
  }

  return {
    Fighter,
    drawLobbyPreview,
    GROUND_Y,
    WORLD_WIDTH,
    setActionCallback,
    setHitCallback
  };
})();
