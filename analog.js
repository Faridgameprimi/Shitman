// analog.js - Separate Mobile Touch Controls with Dynamic Control Size & Dual/Single Analog Modes
const MobileAnalog = (() => {
  let moveVec = { x: 0, y: 0, active: false };
  let aimVec = { x: 1, y: 0, active: false };
  let isBlocking = false;
  let touchUsedRecently = false;
  let callbacks = null;

  function setupJoystick(zoneId, knobId, onChange) {
    const zone = document.getElementById(zoneId);
    const knob = document.getElementById(knobId);
    if (!zone || !knob) return;

    let activeTouchId = null;

    function getMaxRadius() {
      const s = GameData.getSettings();
      const scale = Math.max(0.6, Math.min(1.5, (Number(s.controlSize) || 100) / 100));
      return 42 * scale;
    }

    function updateFromClient(clientX, clientY) {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxRadius = getMaxRadius();
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      onChange(dx / maxRadius, dy / maxRadius, true);
    }

    function resetKnob() {
      activeTouchId = null;
      knob.style.transform = "translate(0px, 0px)";
      onChange(0, 0, false);
    }

    zone.addEventListener("touchstart", (e) => {
      e.preventDefault();
      touchUsedRecently = true;
      const t = e.changedTouches[0];
      activeTouchId = t.identifier;
      updateFromClient(t.clientX, t.clientY);
    }, { passive: false });

    zone.addEventListener("touchmove", (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === activeTouchId) {
          updateFromClient(t.clientX, t.clientY);
        }
      }
    }, { passive: false });

    zone.addEventListener("touchend", (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) {
          resetKnob();
        }
      }
    });

    zone.addEventListener("touchcancel", resetKnob);
  }

  function init(canvas, actionCallbacks) {
    callbacks = actionCallbacks;

    // Left Analog: Movement & Directional Punch/Kick
    setupJoystick("moveAnalogZone", "moveAnalogKnob", (nx, ny, active) => {
      moveVec.x = Math.abs(nx) > 0.18 ? nx : 0;
      moveVec.y = Math.abs(ny) > 0.25 ? ny : 0;
      moveVec.active = active;
    });

    // Right Analog: Head & Skill Aiming (visible when 2-Analog Mode is enabled)
    setupJoystick("aimAnalogZone", "aimAnalogKnob", (nx, ny, active) => {
      if (active && Math.hypot(nx, ny) > 0.15) {
        aimVec.x = nx;
        aimVec.y = ny;
        aimVec.active = true;
      } else {
        aimVec.active = false;
      }
    });

    // Direct touch drag on canvas to aim head toward touched target
    canvas.addEventListener("touchstart", (e) => {
      touchUsedRecently = true;
      const settings = GameData.getSettings();
      if (!settings.mobileDualAnalog) return;
      const t = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const sx = ((t.clientX - rect.left) / rect.width) * canvas.width;
      const sy = ((t.clientY - rect.top) / rect.height) * canvas.height;
      const world = FightCamera.screenToWorld(sx, sy, canvas.width, canvas.height);
      if (callbacks && callbacks.getPlayer) {
        const p = callbacks.getPlayer();
        if (p) {
          const ang = Math.atan2(world.y - (p.y - 110), world.x - p.x);
          aimVec.x = Math.cos(ang);
          aimVec.y = Math.sin(ang);
          aimVec.active = true;
        }
      }
    }, { passive: true });

    // Bind Mobile Action Buttons
    const bindBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("touchstart", (e) => {
        e.preventDefault();
        touchUsedRecently = true;
        fn();
      }, { passive: false });
      el.addEventListener("click", (e) => {
        e.preventDefault();
        fn();
      });
    };

    bindBtn("mBtnJump", () => callbacks && callbacks.onJump());
    bindBtn("mBtnPunch", () => callbacks && callbacks.onPunch());
    bindBtn("mBtnKick", () => callbacks && callbacks.onKick());
    bindBtn("mBtnBasic", () => callbacks && callbacks.onSkill("basic"));
    bindBtn("mBtnS1", () => callbacks && callbacks.onSkill("s1"));
    bindBtn("mBtnS2", () => callbacks && callbacks.onSkill("s2"));
    bindBtn("mBtnS3", () => callbacks && callbacks.onSkill("s3"));
    bindBtn("mBtnS4", () => callbacks && callbacks.onSkill("s4"));
    bindBtn("mBtnAwaken", () => callbacks && callbacks.onAwaken());

    const blockBtn = document.getElementById("mBtnBlock");
    if (blockBtn) {
      blockBtn.addEventListener("touchstart", (e) => { e.preventDefault(); touchUsedRecently = true; isBlocking = true; }, { passive: false });
      blockBtn.addEventListener("touchend", () => { isBlocking = false; });
      blockBtn.addEventListener("mousedown", () => { isBlocking = true; });
      blockBtn.addEventListener("mouseup", () => { isBlocking = false; });
    }
  }

  function update(player, opponent) {
    if (!player) return;
    const settings = GameData.getSettings();
    const isSmallTouchScreen = window.innerWidth <= 960;

    // Show/hide Right Aim Analog based on Dual Analog Setting
    const aimZone = document.getElementById("aimAnalogZone");
    if (aimZone) {
      aimZone.style.display = settings.mobileDualAnalog ? "flex" : "none";
    }

    // Only apply touch inputs when touch controls are actively used or on mobile viewport
    if (touchUsedRecently || isSmallTouchScreen) {
      if (moveVec.active || isSmallTouchScreen) {
        player.moveInputX = moveVec.x;
        player.moveInputY = moveVec.y;
      }
      if (isBlocking) {
        player.setBlock(true);
      } else if (isSmallTouchScreen && player.isBlocking) {
        player.setBlock(false);
      }

      if (!settings.mobileDualAnalog) {
        // MODE 1: Mobile Auto-Aim with horizontal deadzone so crossover jumps turn head smoothly
        if (opponent && (isSmallTouchScreen || moveVec.active)) {
          const dx = opponent.x - player.x;
          const dy = (opponent.y - 95) - (player.y - 110);
          if (Math.hypot(dx, dy) > 12) {
            player.aimAngle = Math.atan2(dy, dx);
          }
          if (Math.abs(moveVec.x) < 0.1 && Math.abs(dx) > 14 && player.stunTimer <= 0) {
            player.facing = dx >= 0 ? 1 : -1;
          }
        }
      } else {
        // MODE 2: Dual Analog Manual Head & Skill Aim
        if (aimVec.active) {
          player.aimAngle = Math.atan2(aimVec.y, aimVec.x);
          if (Math.abs(aimVec.x) > 0.15 && player.stunTimer <= 0) {
            player.facing = aimVec.x >= 0 ? 1 : -1;
          }
        }
      }
    }
  }

  return { init, update };
})();
