// keybind.js - PC Keyboard Controls & Smooth Mouse Head/Skill Aiming
const PCKeybinds = (() => {
  const keys = {};
  let mouseScreenX = 640;
  let mouseScreenY = 360;
  let enabled = false;
  let callbacks = null;

  function init(canvas, actionCallbacks) {
    callbacks = actionCallbacks;

    window.addEventListener("keydown", (e) => {
      if (!enabled) return;
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      if (!keys[code]) {
        keys[code] = true;
        handleKeyPress(code);
      }
    });

    window.addEventListener("keyup", (e) => {
      keys[e.code] = false;
    });

    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseScreenX = ((e.clientX - rect.left) / rect.width) * canvas.width;
      mouseScreenY = ((e.clientY - rect.top) / rect.height) * canvas.height;
    });

    canvas.addEventListener("mousedown", (e) => {
      if (!enabled || !callbacks) return;
      const rect = canvas.getBoundingClientRect();
      mouseScreenX = ((e.clientX - rect.left) / rect.width) * canvas.width;
      mouseScreenY = ((e.clientY - rect.top) / rect.height) * canvas.height;

      if (e.button === 0) callbacks.onPunch();
      if (e.button === 2) callbacks.onKick();
    });

    canvas.addEventListener("contextmenu", (e) => {
      if (enabled) e.preventDefault();
    });
  }

  function handleKeyPress(code) {
    if (!callbacks) return;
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

    let moveX = 0;
    if (keys["KeyA"] || keys["ArrowLeft"]) moveX -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) moveX += 1;

    let dirY = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) dirY -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) dirY += 1;

    const blocking = Boolean(keys["ShiftLeft"] || keys["ShiftRight"] || keys["KeyL"]);

    player.moveInputX = moveX;
    player.moveInputY = dirY;
    player.setBlock(blocking);

    // PC Mouse Head Aiming with deadzone around head center so cursor near head never snaps
    const worldPos = FightCamera.screenToWorld(mouseScreenX, mouseScreenY, canvas.width, canvas.height);
    const headOriginY = player.y - 110;
    const dx = worldPos.x - player.x;
    const dy = worldPos.y - headOriginY;
    if (Math.hypot(dx, dy) > 18) {
      player.aimAngle = Math.atan2(dy, dx);
      if (Math.abs(moveX) === 0 && Math.abs(dx) > 14 && player.stunTimer <= 0) {
        player.facing = dx >= 0 ? 1 : -1;
      }
    }
  }

  return {
    init,
    setEnabled: (val) => { enabled = Boolean(val); },
    update
  };
})();
