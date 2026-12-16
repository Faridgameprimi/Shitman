// bot.js - Tactical Fighting AI (Easy, Normal, Hard, Impossible) & Training Dummy Controller
const FightBot = (() => {
  let decisionTimer = 0;
  let desiredMoveX = 0;
  let wantBlock = false;
  let currentAimJitter = 0;
  let trainingBehavior = "idle"; // 'idle', 'block', 'dodge', 'spar'

  const DIFFICULTY_PARAMS = {
    easy:       { reaction: 0.48, skillChance: 0.25, blockChance: 0.15, comboChance: 0.20, accuracy: 0.65 },
    normal:     { reaction: 0.28, skillChance: 0.48, blockChance: 0.38, comboChance: 0.48, accuracy: 0.82 },
    hard:       { reaction: 0.16, skillChance: 0.72, blockChance: 0.68, comboChance: 0.76, accuracy: 0.94 },
    impossible: { reaction: 0.08, skillChance: 0.92, blockChance: 0.88, comboChance: 0.95, accuracy: 1.00 }
  };

  function reset() {
    decisionTimer = 0;
    desiredMoveX = 0;
    wantBlock = false;
    currentAimJitter = 0;
  }

  function setTrainingBehavior(mode) {
    trainingBehavior = mode;
  }

  function update(dt, bot, player, projectiles, particles, isTraining, difficulty) {
    if (!bot || bot.isDead) return;

    // Training Mode Dummy Logic
    if (isTraining) {
      if (trainingBehavior === "idle") {
        bot.moveInputX = 0;
        bot.setBlock(false);
        return;
      }
      if (trainingBehavior === "block") {
        bot.moveInputX = 0;
        if (Math.abs(player.x - bot.x) > 14) {
          bot.facing = player.x >= bot.x ? 1 : -1;
        }
        bot.setBlock(true);
        return;
      }
      if (trainingBehavior === "dodge") {
        decisionTimer -= dt;
        if (decisionTimer <= 0) {
          decisionTimer = 0.65;
          desiredMoveX = Math.random() < 0.5 ? -1 : 1;
          if (Math.random() < 0.45) bot.jump();
        }
        bot.moveInputX = desiredMoveX;
        bot.setBlock(false);
        return;
      }
      // If 'spar', fall through to Normal AI!
    }

    const params = DIFFICULTY_PARAMS[isTraining ? "normal" : (difficulty || "normal")] || DIFFICULTY_PARAMS.normal;
    const dx = player.x - bot.x;
    const dy = (player.y - 95) - (bot.y - 110);
    const dist = Math.abs(dx);
    const dirToPlayer = dx >= 0 ? 1 : -1;

    // Smooth head aim toward player (jitter only updates on decision ticks so head never twitches at 120 FPS)
    if (Math.hypot(dx, dy) > 14) {
      bot.aimAngle = Math.atan2(dy, dx) + currentAimJitter;
    }

    // React to incoming projectiles
    const incomingProj = projectiles.find(
      (p) => p.owner === player && Math.abs(p.x - bot.x) < 230 && (p.vx * (bot.x - p.x) > 0)
    );
    if (incomingProj && Math.random() < params.blockChance) {
      if (Math.random() < 0.5 && bot.onGround) {
        bot.jump();
      } else {
        bot.setBlock(true);
        bot.moveInputX = 0;
        return;
      }
    }

    decisionTimer -= dt;
    if (decisionTimer <= 0) {
      decisionTimer = params.reaction;
      wantBlock = false;
      currentAimJitter = (1 - params.accuracy) * (Math.random() - 0.5) * 0.36;

      // Trigger Awakening when ready
      if (bot.awakeningGauge >= 100) {
        bot.triggerAwakening(particles);
      }

      // Heal skill check (e.g., Blue Alchemy)
      if (bot.hp < bot.maxHp * 0.55 && bot.charId === "blue" && bot.cooldowns.s2 <= 0) {
        bot.triggerSkill("s2", player, projectiles, particles);
      }

      // Close range combat
      if (dist < 105) {
        desiredMoveX = 0;
        if (dist > 14) {
          bot.facing = dirToPlayer;
        }

        if (player.attackState && Math.random() < params.blockChance) {
          wantBlock = true;
        } else if (Math.random() < params.comboChance) {
          const r = Math.random();
          if (r < 0.28) {
            bot.triggerPunch(Math.random() < 0.4 ? -1 : 0);
          } else if (r < 0.56) {
            bot.triggerKick(Math.random() < 0.45 ? 1 : -1);
          } else {
            const meleeSlots = ["basic", "s2", "s3", "s4"].filter((s) => bot.cooldowns[s] <= 0);
            if (meleeSlots.length > 0) {
              bot.triggerSkill(meleeSlots[Math.floor(Math.random() * meleeSlots.length)], player, projectiles, particles);
            } else {
              bot.triggerPunch(0);
            }
          }
        }
      } else if (dist < 480) {
        // Mid-range: fire ranged skills or close distance
        if (Math.random() < params.skillChance) {
          const readySkills = ["s1", "s4", "s3", "basic"].filter((s) => bot.cooldowns[s] <= 0);
          if (readySkills.length > 0) {
            bot.triggerSkill(readySkills[0], player, projectiles, particles);
          }
        }
        desiredMoveX = dirToPlayer;
        if (player.y < bot.y - 90 && bot.onGround && Math.random() < 0.4) {
          bot.jump();
        }
      } else {
        // Far range: approach or snipe
        desiredMoveX = dirToPlayer;
        if (bot.cooldowns.s1 <= 0 && Math.random() < params.skillChance) {
          bot.triggerSkill("s1", player, projectiles, particles);
        }
      }
    }

    bot.setBlock(wantBlock);
    bot.moveInputX = wantBlock ? 0 : desiredMoveX;
  }

  return {
    reset,
    setTrainingBehavior,
    getTrainingBehavior: () => trainingBehavior,
    update
  };
})();
