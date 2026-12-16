// physics.js - 120 FPS Fluid Organic Stickman Animation, 2-Bone IK, Bezier Limbs,
// Smooth Head Turning, Lying-Down Stun (Terbaring), Squash & Stretch & Signature Weapons

const StickmanPhysics = (() => {
  const BASE_GRAVITY = 2150;
  const GROUND_Y = 575;
  const WORLD_WIDTH = 1600;

  // Load skill sprite cache
  const skillImages = {};
  Object.values(CHARACTERS).forEach((ch) => {
    const img = new Image();
    img.src = ch.icon;
    skillImages[ch.id] = img;
  });

  // Shortest-angle linear interpolation for smooth 120 FPS limb/weapon rotation
  function lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  // Analytical 2-Bone Inverse Kinematics solver (root -> mid joint -> end effector)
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

  // Draws a fluid, organic curved limb (Alan Becker style) guided by the 2-Bone IK joint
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

  // Renders signature weapon held naturally in fighter's hand
  function drawCharacterWeapon(ctx, weaponType, handX, handY, angle, color, secondaryColor, isAwakened) {
    if (!weaponType || weaponType === "none") return;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(angle);

    if (weaponType === "pencil") {
      // TSC's iconic orange pencil
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = "#ff7b00";
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(32, 0);
      ctx.stroke();
      // Eraser end
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-10, 0);
      ctx.stroke();
      // Tip
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.moveTo(32, -2.3);
      ctx.lineTo(41, 0);
      ctx.lineTo(32, 2.3);
      ctx.closePath();
      ctx.fill();
    } else if (weaponType === "virablade") {
      // TDL's Vira-Blade
      ctx.strokeStyle = "#ef4444";
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(46, 0);
      ctx.stroke();
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(38, 0);
      ctx.stroke();
    } else if (weaponType === "ko_staff") {
      // King Orange's Staff with glowing Minecraft/Command cube
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(38, 0);
      ctx.stroke();
      ctx.fillStyle = isAwakened ? "#facc15" : "#f97316";
      ctx.shadowColor = "#f97316";
      ctx.shadowBlur = 10;
      ctx.fillRect(38, -6, 12, 12);
    } else if (weaponType === "purple_sword" || weaponType === "katana") {
      ctx.strokeStyle = weaponType === "purple_sword" ? "#c084fc" : "#f87171";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(42, 0);
      ctx.stroke();
      // Crossguard
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(6, -6.5);
      ctx.lineTo(6, 6.5);
      ctx.stroke();
    } else if (weaponType === "note_staff" || weaponType === "redstone_staff") {
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(34, 0);
      ctx.stroke();
      ctx.fillStyle = weaponType === "note_staff" ? "#4ade80" : "#ef4444";
      ctx.beginPath();
      ctx.arc(38, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (weaponType === "potion") {
      ctx.fillStyle = "#3b82f6";
      ctx.shadowColor = "#60a5fa";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(6, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (weaponType === "lasso") {
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(13, 0, 8.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (weaponType === "fire_hands") {
      ctx.fillStyle = "#ff5500";
      ctx.shadowColor = "#ffbe0b";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(4, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Character-specific natural idle arm targets (inspired by Alan Becker reference poses)
  function getSignatureIdleHands(charId, shoulder, turnSign, idleCycle) {
    const wave = Math.sin(idleCycle) * 2.2;
    const waveAlt = Math.cos(idleCycle * 0.9) * 2.0;

    switch (charId) {
      case "tco":
        // Reference #8: curved outward/downward blazing fire arms
        return {
          lHand: { x: shoulder.x - turnSign * 17, y: shoulder.y + 22 + wave },
          rHand: { x: shoulder.x + turnSign * 17, y: shoulder.y + 22 - wave },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: 0.15
        };
      case "tdl":
        // Reference #9: rear hand poised near hip, lead arm relaxed at side/diagonal with Vira-Blade
        return {
          lHand: { x: shoulder.x - turnSign * 10, y: shoulder.y + 30 + wave * 0.5 },
          rHand: { x: shoulder.x + turnSign * 15, y: shoulder.y + 22 - wave },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: 0.25
        };
      case "ko":
        // Reference #16 & Wheel: regal poised stance holding Command Staff diagonally
        return {
          lHand: { x: shoulder.x - turnSign * 8, y: shoulder.y + 22 + wave * 0.6 },
          rHand: { x: shoulder.x + turnSign * 13, y: shoulder.y + 18 - wave * 0.6 },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: -0.65
        };
      case "green":
        // Reference #13 & Wheel: rhythmic martial arts poise
        return {
          lHand: { x: shoulder.x - turnSign * 11, y: shoulder.y + 26 + wave * 0.7 },
          rHand: { x: shoulder.x + turnSign * 16, y: shoulder.y + 14 - wave },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: -0.35
        };
      case "blue":
        // Reference #11 & Wheel: graceful alchemist/archer poise
        return {
          lHand: { x: shoulder.x - turnSign * 15, y: shoulder.y + 24 + wave },
          rHand: { x: shoulder.x + turnSign * 15, y: shoulder.y + 16 - wave },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: 0.0
        };
      case "yellow":
        // Reference #12 & Wheel: clever poised stance
        return {
          lHand: { x: shoulder.x - turnSign * 13, y: shoulder.y + 23 + wave },
          rHand: { x: shoulder.x + turnSign * 15, y: shoulder.y + 18 - wave },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: -0.25
        };
      case "red":
        // Reference #14: agile martial arts ready stance
        return {
          lHand: { x: shoulder.x - turnSign * 15, y: shoulder.y + 16 + wave },
          rHand: { x: shoulder.x + turnSign * 17, y: shoulder.y + 15 - wave },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: -0.3
        };
      case "purple":
        // Reference #15: balanced acrobatic stance
        return {
          lHand: { x: shoulder.x - turnSign * 13, y: shoulder.y + 21 + wave },
          rHand: { x: shoulder.x + turnSign * 15, y: shoulder.y + 17 - wave },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: -0.28
        };
      case "tsc":
      default:
        // Reference #10 & Wheel: fluid relaxed stance with natural curved arms & downward-angled pencil
        return {
          lHand: { x: shoulder.x - turnSign * 14, y: shoulder.y + 23 + wave },
          rHand: { x: shoulder.x + turnSign * 14, y: shoulder.y + 21 + waveAlt },
          lBend: -turnSign,
          rBend: turnSign,
          weaponGripOffset: 0.22
        };
    }
  }

  // Core procedural articulated stickman renderer (used by both live Fight Arena & 120 FPS Lobby Preview)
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
      alphaOverride = 1
    } = opts;

    const turnSign = smoothFacing >= 0 ? 1 : -1;
    const easeDeath = isDead ? (1 - Math.pow(1 - deathProgress, 3)) : 0;
    const lieProgress = Math.max(easeDeath, stunLieBlend);
    const uprightWeight = 1 - lieProgress;

    const c = hitFlashTimer > 0 ? "#ffffff" : profile.color;
    const glowColor = isAwakened
      ? (profile.awakenedEyeGlow || profile.secondaryColor || c)
      : (cosmeticId === "gold_aura" ? "#facc15" : cosmeticId === "lightning_aura" ? "#38bdf8" : null);

    ctx.save();
    ctx.globalAlpha = alphaOverride;
    ctx.translate(x, y);

    // Ground contact shadow (widens cleanly when lying down / stunned)
    if (alphaOverride >= 0.9) {
      const heightAboveGround = Math.max(0, GROUND_Y - y);
      const shadowScale = Math.max(0.45, 1 - heightAboveGround / 420);
      const shadowRx = (28 + lieProgress * 30) * shadowScale;
      ctx.fillStyle = `rgba(0, 0, 0, ${0.32 * shadowScale})`;
      ctx.beginPath();
      ctx.ellipse(turnSign * lieProgress * 36, 2 + heightAboveGround, shadowRx, 7 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player vs Enemy Clear Indicator Marker above stickman
    if (showIndicator && !isDead && alphaOverride >= 0.9) {
      ctx.save();
      const badgeY = -152 + lieProgress * 78;
      const label = isPlayer ? "▼ YOU (P1)" : "▼ ENEMY";
      const badgeBg = isPlayer ? "rgba(14, 165, 233, 0.9)" : "rgba(244, 63, 94, 0.9)";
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

    // Squash & Stretch transform around feet (damped out when lying down)
    const effectiveSquashY = 1 + (squashY - 1) * uprightWeight;
    const invSquashX = 1 + (1 - effectiveSquashY) * 0.45;
    ctx.scale(invSquashX, effectiveSquashY);

    // Smooth Knockdown / Stun Lying Down ("terbaring") & Death Collapse transform
    if (lieProgress > 0.001) {
      // Rotate ~85 degrees onto back/side and rest cleanly along the floor line
      ctx.translate(0, -lieProgress * 7);
      ctx.rotate(turnSign * lieProgress * (Math.PI * 0.472));
    }

    if (glowColor) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = isAwakened ? 22 : 14;
    }

    ctx.strokeStyle = c;
    ctx.fillStyle = c;
    ctx.lineWidth = 7.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Calculate dynamic attack curve & torso lean
    let attackExt = 0;
    let attackTorque = 0;
    let slashArc = null;

    if (attackState && lieProgress < 0.2) {
      const prog = Math.min(1, attackState.timer / attackState.duration);
      // 3-phase animation curve: Wind-up (0..0.22) -> Snap strike (0.22..0.58) -> Follow-through (0.58..1)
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

    // Idle breathing, supernatural Herobrine subtle float, & weight shift
    const herobrineHover = (profile.id === "herobrine" && uprightWeight > 0.5)
      ? Math.sin(idleCycle * 0.75) * 4.5 * (1 - runBlend)
      : 0;
    const breathe = Math.sin(idleCycle) * 2.4 * (1 - runBlend * 0.6) * uprightWeight;
    const runBounce = Math.abs(Math.sin(walkCycle)) * 4.5 * runBlend * (1 - airBlend) * uprightWeight;
    const crouchOffset = (blockBlend * 6 + (attackState && attackState.subType === "down" ? 12 : 0)) * uprightWeight;

    const totalLean = (lean + turnSign * attackTorque - (attackState && attackState.kind === "kick" ? turnSign * 0.24 * Math.max(0, attackExt) : 0)) * uprightWeight;

    // Hip / Pelvis Position
    const hip = {
      x: Math.sin(idleCycle * 0.5) * 1.8 * (1 - runBlend) * uprightWeight,
      y: -52 + breathe - runBounce + crouchOffset - herobrineHover
    };

    // Shoulder Position (rotated by torso lean)
    const torsoLen = 40;
    const shoulder = {
      x: hip.x + Math.sin(totalLean) * torsoLen + smoothFacing * 2.0 * uprightWeight,
      y: hip.y - Math.cos(totalLean) * torsoLen
    };

    // Curved Bezier Spine Control Point (creates organic S-curve instead of stiff stick!)
    const spineMid = {
      x: (hip.x + shoulder.x) * 0.5 - smoothFacing * (2.6 - attackExt * 3) * uprightWeight,
      y: (hip.y + shoulder.y) * 0.5
    };

    // --- SILKY-SMOOTH HEAD TURNING (Zero snapping or chest-sinking!) ---
    // smoothLookX glides continuously between -1 and +1; smoothLookY tilts cleanly up/down
    const turnLift = (1 - Math.abs(smoothLookX)) * 1.4; // subtle natural neck lift mid-turn
    const headTiltX = smoothLookX * 5.2 * uprightWeight;
    const headTiltY = smoothLookY * 3.8 * uprightWeight - turnLift * uprightWeight;
    const neck = {
      x: shoulder.x + Math.sin(totalLean) * 6,
      y: shoulder.y - Math.cos(totalLean) * 6
    };
    const headCenter = {
      x: neck.x + headTiltX,
      y: neck.y - 16.5 + headTiltY
    };

    // --- 2-BONE INVERSE KINEMATICS LEGS (Hip -> Knee -> Foot) ---
    const thighLen = 27;
    const shinLen = 27;

    // Idle foot targets (natural martial arts stance with smooth facing transition)
    let lFootTarget = { x: -smoothFacing * 14, y: -herobrineHover * 0.5 };
    let rFootTarget = { x: smoothFacing * 16, y: -herobrineHover * 0.7 };

    // Blend in Running Stride (elliptical stride with knee lift)
    if (runBlend > 0.01 && uprightWeight > 0.05) {
      const s1 = Math.sin(walkCycle);
      const c1 = Math.cos(walkCycle);
      const s2 = Math.sin(walkCycle + Math.PI);
      const c2 = Math.cos(walkCycle + Math.PI);

      const runLFoot = {
        x: s1 * 27,
        y: Math.min(0, -c1 * 14 - 4)
      };
      const runRFoot = {
        x: s2 * 27,
        y: Math.min(0, -c2 * 14 - 4)
      };

      lFootTarget.x += (runLFoot.x - lFootTarget.x) * runBlend;
      lFootTarget.y += (runLFoot.y - lFootTarget.y) * runBlend;
      rFootTarget.x += (runRFoot.x - rFootTarget.x) * runBlend;
      rFootTarget.y += (runRFoot.y - rFootTarget.y) * runBlend;
    }

    // Blend in Airborne Pose (tuck knees rising, extend legs falling)
    if (airBlend > 0.01 && uprightWeight > 0.05) {
      const rising = vy < 0 ? 1 : 0;
      const airLFoot = { x: -turnSign * (14 + rising * 4), y: -14 - rising * 10 };
      const airRFoot = { x: turnSign * (16 - rising * 2), y: -18 - rising * 12 };
      lFootTarget.x += (airLFoot.x - lFootTarget.x) * airBlend;
      lFootTarget.y += (airLFoot.y - lFootTarget.y) * airBlend;
      rFootTarget.x += (airRFoot.x - rFootTarget.x) * airBlend;
      rFootTarget.y += (airRFoot.y - rFootTarget.y) * airBlend;
    }

    // Override kicking leg with dynamic 2-Bone IK Kick Trajectory
    if (attackState && attackState.kind === "kick" && lieProgress < 0.2) {
      const sub = attackState.subType;
      const kickAngle = sub === "up" ? -0.82 : sub === "down" ? 0.34 : -0.14;
      const extRatio = Math.max(-0.2, attackExt);
      const kickDist = 24 + extRatio * 34;
      lFootTarget = { x: -turnSign * 14, y: 0 };
      rFootTarget = {
        x: hip.x + Math.cos(kickAngle) * kickDist * turnSign,
        y: hip.y + Math.sin(kickAngle) * kickDist
      };
    }

    // Relaxed limp leg targets when lying down (stunned / knocked down)
    if (lieProgress > 0.01) {
      const limpLFoot = { x: -turnSign * 5, y: -3 };
      const limpRFoot = { x: turnSign * 9, y: -1 };
      lFootTarget.x += (limpLFoot.x - lFootTarget.x) * lieProgress;
      lFootTarget.y += (limpLFoot.y - lFootTarget.y) * lieProgress;
      rFootTarget.x += (limpRFoot.x - rFootTarget.x) * lieProgress;
      rFootTarget.y += (limpRFoot.y - rFootTarget.y) * lieProgress;
    }

    const leftLegIK = solveTwoBoneIK(hip.x - smoothFacing * 2, hip.y, lFootTarget.x, lFootTarget.y, thighLen, shinLen, turnSign);
    const rightLegIK = solveTwoBoneIK(hip.x + smoothFacing * 2, hip.y, rFootTarget.x, rFootTarget.y, thighLen, shinLen, turnSign);

    // Draw Smooth Organic Curved Legs
    drawOrganicLimb(ctx, hip.x - smoothFacing * 2, hip.y, leftLegIK.midX, leftLegIK.midY, leftLegIK.endX, leftLegIK.endY, 0.85);
    drawOrganicLimb(ctx, hip.x + smoothFacing * 2, hip.y, rightLegIK.midX, rightLegIK.midY, rightLegIK.endX, rightLegIK.endY, 0.85);

    // Draw Curved Bezier Spine + Neck
    ctx.beginPath();
    ctx.moveTo(hip.x, hip.y);
    ctx.quadraticCurveTo(spineMid.x, spineMid.y, shoulder.x, shoulder.y);
    ctx.lineTo(neck.x, neck.y);
    ctx.stroke();

    // Cosmetic Flowing Scarf (multi-segment dynamic wave)
    if (cosmeticId === "scarf") {
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 5.5;
      const wave1 = Math.sin(idleCycle * 2.2 + walkCycle) * 5;
      const wave2 = Math.cos(idleCycle * 2.2 + walkCycle) * 7;
      ctx.beginPath();
      ctx.moveTo(shoulder.x - 7, shoulder.y + 1);
      ctx.lineTo(shoulder.x + 7, shoulder.y + 1);
      ctx.quadraticCurveTo(
        shoulder.x - turnSign * 14,
        shoulder.y + 8 + wave1,
        shoulder.x - turnSign * 28,
        shoulder.y + 15 + wave2
      );
      ctx.stroke();
      ctx.restore();
    }

    // --- 2-BONE INVERSE KINEMATICS ARMS (Smooth Organic Bezier Arms, Fixed Elbow Bend!) ---
    const upperArmLen = 21;
    const forearmLen = 22;

    // Character-specific natural idle guard hands
    const sigPose = getSignatureIdleHands(profile.id, shoulder, smoothFacing, idleCycle);
    let lHandTarget = { x: sigPose.lHand.x, y: sigPose.lHand.y };
    let rHandTarget = { x: sigPose.rHand.x, y: sigPose.rHand.y };

    // Subtle natural aim-pitch tracking on lead arm when aiming up/down (never rigid!)
    if (!attackState && !isBlocking && runBlend < 0.3 && lieProgress < 0.1) {
      rHandTarget.y += smoothLookY * 8.5;
      rHandTarget.x += (1 - Math.abs(smoothLookY)) * smoothFacing * 2.0;
    }

    // Blend in Running Arm Counter-Swing
    if (runBlend > 0.01 && uprightWeight > 0.05) {
      const armSwing = Math.sin(walkCycle + Math.PI) * 19;
      const runL = { x: shoulder.x + armSwing, y: shoulder.y + 19 - Math.abs(armSwing) * 0.22 };
      const runR = { x: shoulder.x - armSwing, y: shoulder.y + 19 - Math.abs(armSwing) * 0.22 };
      lHandTarget.x += (runL.x - lHandTarget.x) * runBlend;
      lHandTarget.y += (runL.y - lHandTarget.y) * runBlend;
      rHandTarget.x += (runR.x - rHandTarget.x) * runBlend;
      rHandTarget.y += (runR.y - rHandTarget.y) * runBlend;
    }

    // Blend in Defensive Block Guard
    if (blockBlend > 0.01 && uprightWeight > 0.05) {
      const blkL = { x: shoulder.x + turnSign * 17, y: shoulder.y - 8 };
      const blkR = { x: shoulder.x + turnSign * 21, y: shoulder.y + 6 };
      lHandTarget.x += (blkL.x - lHandTarget.x) * blockBlend;
      lHandTarget.y += (blkL.y - lHandTarget.y) * blockBlend;
      rHandTarget.x += (blkR.x - rHandTarget.x) * blockBlend;
      rHandTarget.y += (blkR.y - rHandTarget.y) * blockBlend;
    }

    // Punch or Skill Arm Extension
    let isStriking = false;
    let strikeAngle = turnSign === 1 ? 0 : Math.PI;
    if (attackState && (attackState.kind === "punch" || attackState.kind === "skill") && lieProgress < 0.2) {
      isStriking = true;
      const sub = attackState.subType;
      const pAng = sub === "up" ? -0.88 : sub === "down" ? 0.44 : smoothLookY * 0.35;
      const reach = 20 + attackExt * 32;
      rHandTarget = {
        x: shoulder.x + Math.cos(pAng) * reach * turnSign,
        y: shoulder.y + Math.sin(pAng) * reach
      };
      lHandTarget = {
        x: shoulder.x - turnSign * (13 + attackExt * 5),
        y: shoulder.y + 16
      };
      strikeAngle = turnSign === 1 ? pAng : Math.PI - pAng;
    }

    // Relaxed sprawled arms when stunned / knocked down ("terbaring")
    if (lieProgress > 0.01) {
      const limpLHand = { x: shoulder.x - turnSign * 12, y: shoulder.y + 28 };
      const limpRHand = { x: shoulder.x + turnSign * 10, y: shoulder.y + 30 };
      lHandTarget.x += (limpLHand.x - lHandTarget.x) * lieProgress;
      lHandTarget.y += (limpLHand.y - lHandTarget.y) * lieProgress;
      rHandTarget.x += (limpRHand.x - rHandTarget.x) * lieProgress;
      rHandTarget.y += (limpRHand.y - rHandTarget.y) * lieProgress;
    }

    // Anatomical elbow bend: rear arm bends backward (-turnSign), lead arm bends downward/back (+turnSign)
    const leftArmIK = solveTwoBoneIK(shoulder.x, shoulder.y, lHandTarget.x, lHandTarget.y, upperArmLen, forearmLen, -turnSign);
    const rightArmIK = solveTwoBoneIK(shoulder.x, shoulder.y, rHandTarget.x, rHandTarget.y, upperArmLen, forearmLen, turnSign);

    // Draw Smooth Organic Curved Arms (Zero jagged corners!)
    drawOrganicLimb(ctx, shoulder.x, shoulder.y, leftArmIK.midX, leftArmIK.midY, leftArmIK.endX, leftArmIK.endY, 0.80);
    drawOrganicLimb(ctx, shoulder.x, shoulder.y, rightArmIK.midX, rightArmIK.midY, rightArmIK.endX, rightArmIK.endY, 0.80);

    // Draw Signature Weapon naturally aligned with lead forearm (or strike angle during attacks)
    if (alphaOverride >= 0.85 && !isDead) {
      const forearmAng = Math.atan2(rightArmIK.endY - rightArmIK.midY, rightArmIK.endX - rightArmIK.midX);
      const naturalGripAng = forearmAng + turnSign * (sigPose.weaponGripOffset || 0.2);
      const weaponAngle = isStriking ? strikeAngle : naturalGripAng;

      drawCharacterWeapon(
        ctx,
        profile.weaponType,
        rightArmIK.endX,
        rightArmIK.endY,
        weaponAngle,
        profile.color,
        profile.secondaryColor,
        isAwakened
      );
    }

    // Draw Motion Slash Crescent Trail during active strikes
    if (slashArc && alphaOverride >= 0.85) {
      ctx.save();
      const trailAlpha = (1 - slashArc.prog) * 0.75;
      ctx.globalAlpha = trailAlpha;
      ctx.strokeStyle = slashArc.color || c;
      ctx.shadowColor = slashArc.color || c;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 7 * (1 - slashArc.prog * 0.5);

      const center = slashArc.kind === "kick" ? hip : shoulder;
      const rad = slashArc.kind === "kick" ? 56 : 50;
      const baseSweep = slashArc.subType === "up" ? -0.75 : slashArc.subType === "down" ? 0.35 : -0.15;
      ctx.beginPath();
      if (turnSign === 1) {
        ctx.arc(center.x, center.y, rad, baseSweep - 0.55, baseSweep + 0.55);
      } else {
        ctx.arc(center.x, center.y, rad, Math.PI - baseSweep - 0.55, Math.PI - baseSweep + 0.55);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Draw Head (Hollow Head vs Solid Head — authentic Alan Becker design!)
    ctx.beginPath();
    ctx.arc(headCenter.x, headCenter.y, 15.5, 0, Math.PI * 2);
    if (profile.hollowHead) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
      ctx.fill();
      ctx.lineWidth = 6.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = c;
      ctx.fill();
    }

    // Eye Glows (smoothly gliding across the face during head turns!)
    const activeEyeColor = isAwakened && profile.awakenedEyeGlow
      ? profile.awakenedEyeGlow
      : (profile.whiteEyes ? "#ffffff" : (cosmeticId === "vira_eyes" ? "#ef4444" : profile.eyeGlow));

    if (activeEyeColor && alphaOverride >= 0.85) {
      ctx.save();
      ctx.fillStyle = activeEyeColor;
      ctx.shadowColor = activeEyeColor;
      ctx.shadowBlur = 10;
      const eyeX = headCenter.x + smoothLookX * 6.5;
      const eyeY = headCenter.y + smoothLookY * 4.2;
      const eyeWidthScale = 0.65 + 0.35 * Math.abs(smoothLookX);
      ctx.fillRect(eyeX - 4.5 * eyeWidthScale, eyeY - 2, 3.8 * eyeWidthScale, 3);
      ctx.fillRect(eyeX + 1.5 * eyeWidthScale, eyeY - 2, 3.8 * eyeWidthScale, 3);
      ctx.restore();
    }

    // King Orange Crown or Diamond Crown Cosmetic
    if ((profile.hasCrown || cosmeticId === "diamond_crown") && alphaOverride >= 0.85) {
      ctx.save();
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
      ctx.restore();
    }

    // Block Shield Visual
    if (isBlocking && alphaOverride >= 0.85) {
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(shoulder.x + turnSign * 16, shoulder.y + 6, 35, -Math.PI * 0.42, Math.PI * 0.42, turnSign === -1);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Dizzy Orbiting Stars Visual above lying-down stunned stickman (drawn in upright world space!)
    if (stunTimer > 0 && !isDead && alphaOverride >= 0.85) {
      ctx.save();
      ctx.translate(x + turnSign * lieProgress * 95, y - 28 - uprightWeight * 95);
      ctx.fillStyle = "#facc15";
      ctx.shadowColor = "#facc15";
      ctx.shadowBlur = 8;
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      const orbit1 = Math.cos(idleCycle * 1.8) * 18;
      const orbit2 = Math.cos(idleCycle * 1.8 + Math.PI) * 18;
      ctx.fillText("★", orbit1, Math.sin(idleCycle * 1.8) * 4 - 8);
      ctx.fillText("★", orbit2, Math.sin(idleCycle * 1.8 + Math.PI) * 4 - 8);
      ctx.fillText("STUN", 0, 5);
      ctx.restore();
    }

    // Head Aim Direction Indicator Line (shows exact direction head & skills are aimed)
    if (showIndicator && isPlayer && !isDead && lieProgress < 0.3 && alphaOverride >= 0.85) {
      ctx.save();
      ctx.translate(x, y);
      const aimOriginX = smoothFacing * 4;
      const aimOriginY = -112;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.48)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(aimOriginX + Math.cos(aimAngle) * 22, aimOriginY + Math.sin(aimAngle) * 22);
      ctx.lineTo(aimOriginX + Math.cos(aimAngle) * 65, aimOriginY + Math.sin(aimAngle) * 65);
      ctx.stroke();
      ctx.restore();
    }
  }

  class Fighter {
    constructor(charId, x, facing, isPlayer, cosmeticId = "none") {
      this.charId = charId;
      this.profile = CHARACTERS[charId] || CHARACTERS.tsc;
      this.stats = DamageSystem.getCharacterStats(charId);
      this.isPlayer = isPlayer;
      this.cosmeticId = cosmeticId;

      this.x = x;
      this.y = GROUND_Y;
      this.prevX = x;
      this.prevY = GROUND_Y;
      this.vx = 0;
      this.vy = 0;
      this.facing = facing; // 1 = right, -1 = left
      this.smoothFacing = facing;

      this.maxHp = this.stats.hp;
      this.hp = this.maxHp;
      this.energy = 100;
      this.awakeningGauge = 0; // 0 to 100
      this.isAwakened = false;
      this.awakenedTimer = 0;

      // Grounded jump tracking (Only walk & double jump allowed!)
      this.onGround = true;
      this.jumpCount = 0;
      this.maxJumps = 2;
      this.airHoverTimer = 0;

      // Head & Skill aiming angle + silky-smooth 2D head turn state
      this.aimAngle = facing === 1 ? 0 : Math.PI;
      this.smoothAimAngle = this.aimAngle;
      this.smoothLookX = facing;
      this.smoothLookY = 0;

      // States
      this.moveInputX = 0;
      this.moveInputY = 0;
      this.isBlocking = false;
      this.stunTimer = 0;
      this.stunLieBlend = 0;
      this.wasLaunched = false;
      this.hitFlashTimer = 0;
      this.isDead = false;
      this.deathAnimProgress = 0;

      // Attack animation state
      this.attackState = null;
      this.walkCycle = 0;
      this.idleCycle = 0;

      // 120 FPS Smooth Animation Blending & Spring-Damper Physics
      this.animRunBlend = 0;
      this.animAirBlend = 0;
      this.animBlockBlend = 0;
      this.animSquashY = 1.0;
      this.animSquashVel = 0;
      this.animLean = 0;
      this.afterimages = [];
      this.afterimageTimer = 0;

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
        this.animSquashY = 1.16;
        this.animSquashVel = 0.8;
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
      this.animSquashY = 1.18;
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
        duration: 0.25,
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
        duration: 0.31,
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

      return true;
    }

    receiveHit(damage, knockbackX, knockdown, attacker, particles) {
      if (this.isDead) return;
      const settings = GameData.getSettings();
      const awakenMult = Number(settings.awakenRate) || 1.0;

      // Block Physics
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
      if (!(this.isPlayer && settings.devGodMode)) {
        this.hp = Math.max(0, this.hp - finalDmg);
      }
      this.hitFlashTimer = 0.14;
      this.attackState = null;
      this.animSquashY = 0.86;
      this.animLean = (knockbackX >= 0 ? 1 : -1) * 0.28;

      // Build Awakening gauges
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
        // Stun causes stickman to collapse & lie down ("terbaring") on the arena floor
        this.stunTimer = Math.max(this.stunTimer, 0.58);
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
      const settings = GameData.getSettings();
      const gravity = BASE_GRAVITY * (Number(settings.gravityScale) || 1.0);

      // Save previous coordinates for 120 FPS sub-frame render interpolation
      this.prevX = this.x;
      this.prevY = this.y;

      // Developer God Mode keep-alive
      if (this.isPlayer && settings.devGodMode && !this.isDead) {
        this.hp = this.maxHp;
        if (!this.isAwakened) this.awakeningGauge = 100;
      }

      // Update cooldowns
      Object.keys(this.cooldowns).forEach((k) => {
        if (this.cooldowns[k] > 0) {
          this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
        }
      });

      if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

      // --- SILKY-SMOOTH 120 FPS HEAD TURN & BODY FACING INTERPOLATION ---
      // Smoothly glides head look direction across the neck with zero snapping or teleporting
      const headTurnAlpha = 1 - Math.exp(-10.5 * dt);
      const targetLookX = Math.cos(this.aimAngle);
      const targetLookY = Math.max(-0.65, Math.min(0.55, Math.sin(this.aimAngle)));
      this.smoothLookX += (targetLookX - this.smoothLookX) * headTurnAlpha;
      this.smoothLookY += (targetLookY - this.smoothLookY) * headTurnAlpha;
      this.smoothAimAngle = Math.atan2(this.smoothLookY, this.smoothLookX);

      const bodyTurnAlpha = 1 - Math.exp(-12.5 * dt);
      this.smoothFacing += (this.facing - this.smoothFacing) * bodyTurnAlpha;
      if (Math.abs(this.smoothFacing) < 0.06) {
        this.smoothFacing = this.facing >= 0 ? 0.06 : -0.06;
      }

      // Spring-damper squash & stretch recovery
      const springForce = (1.0 - this.animSquashY) * 180;
      this.animSquashVel = (this.animSquashVel + springForce * dt) * Math.exp(-14 * dt);
      this.animSquashY += this.animSquashVel * dt;

      // Update motion afterimages
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) {
          this.afterimages.splice(i, 1);
        }
      }

      if (this.isAwakened) {
        this.awakenedTimer -= dt;
        if (Math.random() < 0.35) {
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
        this.vy += gravity * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        if (this.y >= GROUND_Y) {
          this.y = GROUND_Y;
          this.vy = 0;
          this.vx *= Math.pow(0.05, dt);
        }
        this.x = Math.max(60, Math.min(WORLD_WIDTH - 60, this.x));
        return;
      }

      if (this.stunTimer > 0) {
        this.stunTimer = Math.max(0, this.stunTimer - dt);
      }

      // Smoothly transition into lying-down ("terbaring") pose while stunned or launched
      const wantLieDown = (this.stunTimer > 0 || this.wasLaunched) ? 1.0 : 0.0;
      const lieSpeed = wantLieDown > 0 ? (1 - Math.exp(-15 * dt)) : (1 - Math.exp(-11 * dt));
      this.stunLieBlend += (wantLieDown - this.stunLieBlend) * lieSpeed;

      // Horizontal movement (Grounded walking & air control)
      const baseSpeed = this.stats.speed * this.getSpeedMultiplier();
      if (this.stunTimer <= 0 && !this.isBlocking && (!this.attackState || this.attackState.kind !== "skill")) {
        const targetVx = this.moveInputX * baseSpeed;
        this.vx += (targetVx - this.vx) * (1 - Math.exp(-16 * dt));
        if (Math.abs(this.moveInputX) > 0.1) {
          this.facing = this.moveInputX > 0 ? 1 : -1;
        }
      } else {
        this.vx *= Math.pow(0.04, dt);
      }

      // Gravity & grounded jump physics
      if (this.airHoverTimer > 0) {
        this.airHoverTimer -= dt;
      } else {
        this.vy += gravity * dt;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Arena walls
      if (this.x < 65) { this.x = 65; this.vx = 0; }
      if (this.x > WORLD_WIDTH - 65) { this.x = WORLD_WIDTH - 65; this.vx = 0; }

      // Ground landing check + Landing Squash + Fall Stun & Arena Crack
      if (this.y >= GROUND_Y) {
        if (!this.onGround) {
          // Impact squash upon touching ground
          const impactStrength = Math.min(1, Math.abs(this.vy) / 900);
          this.animSquashY = 1.0 - 0.22 * impactStrength;
          this.animSquashVel = -1.2 * impactStrength;

          if (this.wasLaunched) {
            this.wasLaunched = false;
            this.stunTimer = 1.25;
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
        }
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.jumpCount = 0;
      }

      // Smooth state blend factors (120 FPS fluid transitions)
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

      // Animation stride & idle breathing clocks
      if (isRunning) {
        this.walkCycle += dt * (Math.abs(this.vx) * 0.044);
      }
      this.idleCycle += dt * 4.5;

      // Spawn motion afterimages during fast movement, dashes, or Awakening
      if (Math.abs(this.vx) > 440 || (this.isAwakened && Math.abs(this.vx) > 140)) {
        this.afterimageTimer -= dt;
        if (this.afterimageTimer <= 0) {
          this.afterimageTimer = 0.032;
          this.afterimages.push({
            x: this.x,
            y: this.y,
            facing: this.facing,
            smoothFacing: this.smoothFacing,
            smoothLookX: this.smoothLookX,
            smoothLookY: this.smoothLookY,
            aimAngle: this.smoothAimAngle,
            runBlend: this.animRunBlend,
            airBlend: this.animAirBlend,
            lean: this.animLean,
            walkCycle: this.walkCycle,
            idleCycle: this.idleCycle,
            vy: this.vy,
            life: 0.16,
            maxLife: 0.16
          });
        }
      }

      // Attack hitbox execution
      if (this.attackState) {
        this.attackState.timer += dt;
        const progress = this.attackState.timer / this.attackState.duration;

        if (!this.attackState.hitApplied && progress >= 0.26 && progress <= 0.72) {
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

      // Render translucent motion afterimages behind fighter
      for (let i = 0; i < this.afterimages.length; i++) {
        const ghost = this.afterimages[i];
        const ghostAlpha = Math.max(0, (ghost.life / ghost.maxLife) * 0.28);
        renderArticulatedStickman(ctx, {
          profile: this.profile,
          cosmeticId: "none",
          x: ghost.x,
          y: ghost.y,
          facing: ghost.facing,
          smoothFacing: ghost.smoothFacing,
          smoothLookX: ghost.smoothLookX,
          smoothLookY: ghost.smoothLookY,
          aimAngle: ghost.aimAngle,
          isAwakened: this.isAwakened,
          runBlend: ghost.runBlend,
          airBlend: ghost.airBlend,
          lean: ghost.lean,
          walkCycle: ghost.walkCycle,
          idleCycle: ghost.idleCycle,
          vy: ghost.vy,
          showIndicator: false,
          alphaOverride: ghostAlpha
        });
      }

      // Render main articulated stickman
      renderArticulatedStickman(ctx, {
        profile: this.profile,
        cosmeticId: this.cosmeticId,
        x: rx,
        y: ry,
        facing: this.facing,
        smoothFacing: this.smoothFacing,
        smoothLookX: this.smoothLookX,
        smoothLookY: this.smoothLookY,
        aimAngle: this.smoothAimAngle,
        isAwakened: this.isAwakened,
        isBlocking: this.isBlocking,
        isDead: this.isDead,
        deathProgress: this.deathAnimProgress,
        stunTimer: this.stunTimer,
        stunLieBlend: this.stunLieBlend,
        hitFlashTimer: this.hitFlashTimer,
        runBlend: this.animRunBlend,
        airBlend: this.animAirBlend,
        blockBlend: this.animBlockBlend,
        squashY: this.animSquashY,
        lean: this.animLean,
        walkCycle: this.walkCycle,
        idleCycle: this.idleCycle,
        vy: this.vy,
        attackState: this.attackState,
        showIndicator: true,
        isPlayer: this.isPlayer,
        alphaOverride: 1.0
      });

      // Developer Hitbox Debug Visualizer (when enabled in Developer Panel)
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

  // Standalone helper for Main Menu Live Animated Stickman Preview
  function drawLobbyPreview(ctx, charId, cosmeticId, timeSec, centerX, groundY) {
    const profile = CHARACTERS[charId] || CHARACTERS.tsc;
    const idleCycle = timeSec * 4.0;
    const lookPitch = Math.sin(timeSec * 1.5) * 0.14;
    const lookYaw = Math.cos(timeSec * 0.9) * 0.12 + 0.88; // gentle natural look-around without snapping
    const norm = Math.hypot(lookYaw, lookPitch) || 1;
    const smoothLookX = lookYaw / norm;
    const smoothLookY = lookPitch / norm;

    renderArticulatedStickman(ctx, {
      profile,
      cosmeticId: cosmeticId || "none",
      x: centerX,
      y: groundY,
      facing: 1,
      smoothFacing: 1,
      smoothLookX,
      smoothLookY,
      aimAngle: Math.atan2(smoothLookY, smoothLookX),
      isAwakened: false,
      idleCycle,
      squashY: 1 + Math.sin(idleCycle) * 0.015,
      lean: 0.04,
      showIndicator: false,
      alphaOverride: 1.0
    });
  }

  return {
    Fighter,
    drawLobbyPreview,
    GROUND_Y,
    WORLD_WIDTH
  };
})();
