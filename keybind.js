// keybind.js - PC Keyboard Controls, Mouse Aim, Input Lock & Blur Cleanup
const PCKeybinds = (() => {
  const keys = {};
  let mouseScreenX = 640;
  let mouseScreenY = 360;
  let enabled = false;
  let inputLocked = false;
  let callbacks = null;
  let lastKbTime = 0;

  function clearKeys() {
    Object.keys(keys).forEach((k) => { keys[k] = false; });
  }

  function isTypingInField(e) {
    const tag = e.target && e.target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  }

  function init(canvas, actionCallbacks) {
    callbacks = actionCallbacks;

    window.addEventListener("blur", clearKeys);

    window.addEventListener("keydown", (e) => {
      if (isTypingInField(e)) return;
      if (e.code === "Escape" && enabled && callbacks && callbacks.onPauseToggle) {
        callbacks.onPauseToggle();
        return;
      }
      if (!enabled) return;
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      lastKbTime = performance.now();
      if (!keys[code]) {
        keys[code] = true;
        if (!inputLocked) handleKeyPress(code);
      }
    });

    window.addEventListener("keyup", (e) => {
      keys[e.code] = false;
    });

    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseScreenX = ((e.clientX - rect.left) / rect.width) * (canvas._logicalW || canvas.width);
      mouseScreenY = ((e.clientY - rect.top) / rect.height) * (canvas._logicalH || canvas.height);
    });

    canvas.addEventListener("mousedown", (e) => {
      if (!enabled || inputLocked || !callbacks) return;
      SoundFX.unlock();
      const rect = canvas.getBoundingClientRect();
      mouseScreenX = ((e.clientX - rect.left) / rect.width) * (canvas._logicalW || canvas.width);
      mouseScreenY = ((e.clientY - rect.top) / rect.height) * (canvas._logicalH || canvas.height);
      if (e.button === 0) callbacks.onPunch();
      if (e.button === 2) callbacks.onKick();
    });

    canvas.addEventListener("contextmenu", (e) => {
      if (enabled) e.preventDefault();
    });
  }

  function handleKeyPress(code) {
    if (!callbacks) return;
    SoundFX.unlock();
    if (code === "KeyW" || code === "ArrowUp" || code === "Space") callbacks.onJump();
    else if (code === "KeyJ") callbacks.onPunch();
    else if (code === "KeyK") callbacks.onKick();
    else if (code === "KeyU" || code === "KeyQ") callbacks.onSkill("basic");
    else if (code === "Digit1" || code === "KeyZ") callbacks.onSkill("s1");
    else if (code === "Digit2" || code === "KeyX") callbacks.onSkill("s2");
    else if (code === "Digit3" || code === "KeyC") callbacks.onSkill("s3");
    else if (code === "Digit4" || code === "KeyV") callbacks.onSkill("s4");
    else if (code === "KeyR") callbacks.onAwaken();
  }

  function update(player, canvas) {
    if (!enabled || !player) return;
    const controlMode = GameData.getSettings().controlMode || "hybrid";
    if (controlMode === "analog") return;

    if (inputLocked) {
      player.moveInputX = 0;
      player.moveInputY = 0;
      player.setBlock(false);
      return;
    }

    let moveX = 0;
    if (keys["KeyA"] || keys["ArrowLeft"]) moveX -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) moveX += 1;

    let dirY = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) dirY -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) dirY += 1;

    const blocking = Boolean(keys["ShiftLeft"] || keys["ShiftRight"] || keys["KeyL"]);

    // Only write keyboard axes if keyboard used recently or active (prevents clobbering touch!)
    if (moveX !== 0 || dirY !== 0 || blocking || (performance.now() - lastKbTime < 1500)) {
      player.moveInputX = moveX;
      player.moveInputY = dirY;
      player.setBlock(blocking);
    }

    const lw = canvas._logicalW || canvas.width;
    const lh = canvas._logicalH || canvas.height;
    const worldPos = FightCamera.screenToWorld(mouseScreenX, mouseScreenY, lw, lh);
    const dx = worldPos.x - player.x;
    const dy = worldPos.y - (player.y - 110);
    if (Math.hypot(dx, dy) > 18 && (performance.now() - lastKbTime < 8000 || !MobileAnalog.isTouchActive())) {
      player.aimAngle = Math.atan2(dy, dx);
      if (Math.abs(moveX) === 0 && Math.abs(dx) > 14 && player.stunTimer <= 0) {
        player.facing = dx >= 0 ? 1 : -1;
      }
    }
  }

  return {
    init,
    clearKeys,
    setEnabled: (val) => {
      enabled = Boolean(val);
      if (!enabled) clearKeys();
    },
    setInputLocked: (val) => { inputLocked = Boolean(val); },
    update
  };
})();
