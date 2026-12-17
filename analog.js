// analog.js - Smooth Mobile Touch Controls (No Double-Fire, No Keyboard Overwrite, GPU Translate3D)
const MobileAnalog = (() => {
  let moveVec = { x: 0, y: 0, active: false };
  let aimVec = { x: 1, y: 0, active: false };
  let isBlocking = false;
  let touchUsedRecently = false;
  let inputLocked = false;
  let callbacks = null;
  let lastTouchStamp = 0;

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
      knob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      onChange(dx / maxRadius, dy / maxRadius, true);
    }

    function resetKnob() {
      activeTouchId = null;
      knob.style.transform = "translate3d(0px, 0px, 0)";
      onChange(0, 0, false);
    }

    zone.addEventListener("touchstart", (e) => {
      e.preventDefault();
      SoundFX.unlock();
      touchUsedRecently = true;
      lastTouchStamp = performance.now();
      const t = e.changedTouches[0];
      activeTouchId = t.identifier;
      updateFromClient(t.clientX, t.clientY);
    }, { passive: false });

    zone.addEventListener("touchmove", (e) => {
      e.preventDefault();
      lastTouchStamp = performance.now();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === activeTouchId) updateFromClient(t.clientX, t.clientY);
      }
    }, { passive: false });

    zone.addEventListener("touchend", (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) resetKnob();
      }
    });

    zone.addEventListener("touchcancel", resetKnob);
  }

  function init(canvas, actionCallbacks) {
    callbacks = actionCallbacks;

    setupJoystick("moveAnalogZone", "moveAnalogKnob", (nx, ny, active) => {
      moveVec.x = Math.abs(nx) > 0.16 ? nx : 0;
      moveVec.y = Math.abs(ny) > 0.25 ? ny : 0;
      moveVec.active = active;
    });

    setupJoystick("aimAnalogZone", "aimAnalogKnob", (nx, ny, active) => {
      if (active && Math.hypot(nx, ny) > 0.15) {
        aimVec.x = nx;
        aimVec.y = ny;
        aimVec.active = true;
      } else {
        aimVec.active = false;
      }
    });

    canvas.addEventListener("touchstart", (e) => {
      touchUsedRecently = true;
      lastTouchStamp = performance.now();
      const settings = GameData.getSettings();
      if (!settings.mobileDualAnalog || inputLocked) return;
      const t = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const lw = canvas._logicalW || canvas.width;
      const lh = canvas._logicalH || canvas.height;
      const sx = ((t.clientX - rect.left) / rect.width) * lw;
      const sy = ((t.clientY - rect.top) / rect.height) * lh;
      const world = FightCamera.screenToWorld(sx, sy, lw, lh);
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

    const bindBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("touchstart", (e) => {
        e.preventDefault();
        SoundFX.unlock();
        touchUsedRecently = true;
        lastTouchStamp = performance.now();
        el.classList.add("btn-pressed");
        if (!inputLocked) fn();
      }, { passive: false });
      el.addEventListener("touchend", () => el.classList.remove("btn-pressed"));
      el.addEventListener("touchcancel", () => el.classList.remove("btn-pressed"));
      el.addEventListener("click", (e) => {
        e.preventDefault();
        // Prevent synthetic double-fire right after touchstart
        if (performance.now() - lastTouchStamp < 420) return;
        SoundFX.unlock();
        if (!inputLocked) fn();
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
      const startBlk = (e) => {
        if (e.cancelable) e.preventDefault();
        touchUsedRecently = true;
        lastTouchStamp = performance.now();
        isBlocking = true;
        blockBtn.classList.add("btn-pressed");
      };
      const endBlk = () => {
        isBlocking = false;
        blockBtn.classList.remove("btn-pressed");
      };
      blockBtn.addEventListener("touchstart", startBlk, { passive: false });
      blockBtn.addEventListener("touchend", endBlk);
      blockBtn.addEventListener("touchcancel", endBlk);
      blockBtn.addEventListener("mousedown", startBlk);
      blockBtn.addEventListener("mouseup", endBlk);
      blockBtn.addEventListener("mouseleave", endBlk);
    }
  }

  function update(player, opponent) {
    if (!player) return;
    const settings = GameData.getSettings();
    if (settings.controlMode === "keybind") {
      player.moveInputX = 0;
      player.moveInputY = 0;
      player.setBlock(false);
      return;
    }
    const aimZone = document.getElementById("aimAnalogZone");
    if (aimZone) {
      const want = settings.mobileDualAnalog ? "flex" : "none";
      if (aimZone.style.display !== want) aimZone.style.display = want;
    }

    if (inputLocked) return;

    if (touchUsedRecently) {
      if (moveVec.active || (performance.now() - lastTouchStamp < 1200)) {
        player.moveInputX = moveVec.x;
        player.moveInputY = moveVec.y;
      }
      if (isBlocking) {
        player.setBlock(true);
      } else if (performance.now() - lastTouchStamp < 1200) {
        player.setBlock(false);
      }

      if (!settings.mobileDualAnalog) {
        if (opponent && (moveVec.active || performance.now() - lastTouchStamp < 2000)) {
          const dx = opponent.x - player.x;
          const dy = (opponent.y - 95) - (player.y - 110);
          if (Math.hypot(dx, dy) > 12) {
            player.aimAngle = Math.atan2(dy, dx);
          }
          if (Math.abs(moveVec.x) < 0.1 && Math.abs(dx) > 14 && player.stunTimer <= 0) {
            player.facing = dx >= 0 ? 1 : -1;
          }
        }
      } else if (aimVec.active) {
        player.aimAngle = Math.atan2(aimVec.y, aimVec.x);
        if (Math.abs(aimVec.x) > 0.15 && player.stunTimer <= 0) {
          player.facing = aimVec.x >= 0 ? 1 : -1;
        }
      }
    }
  }

  return {
    init,
    update,
    isTouchActive: () => touchUsedRecently && (performance.now() - lastTouchStamp < 4000),
    setInputLocked: (val) => {
      inputLocked = Boolean(val);
      if (inputLocked) {
        isBlocking = false;
        moveVec.x = 0; moveVec.y = 0; moveVec.active = false;
      }
    }
  };
})();
