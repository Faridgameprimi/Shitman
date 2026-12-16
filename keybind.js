// keybind.js - Kontrol Keyboard & Mouse PC (Terpisah dari Analog Mobile)
const KeybindManager = (() => {
  const DEFAULT_BINDS = {
    left: "KeyA",
    right: "KeyD",
    jump: "KeyW",
    block: "KeyS",
    attack: "KeyJ",
    heavy: "KeyK",
    s1: "Digit1",
    s2: "Digit2",
    s3: "Digit3",
    s4: "Digit4",
    ult: "Digit5"
  };

  let binds = { ...DEFAULT_BINDS };
  const keysDown = new Set();
  const mouse = { x: 640, y: 360, active: false };
  let actionCallback = null;

  function loadFromUser() {
    const user = DataManager.getCurrentUser();
    if (user && user.keybinds) {
      binds = { ...DEFAULT_BINDS, ...user.keybinds };
    } else {
      binds = { ...DEFAULT_BINDS };
    }
  }

  function saveToUser() {
    DataManager.updateCurrentUser(u => {
      u.keybinds = { ...binds };
    });
  }

  function setBind(action, code) {
    binds[action] = code;
    saveToUser();
  }

  function getBinds() {
    return { ...binds };
  }

  function resetBinds() {
    binds = { ...DEFAULT_BINDS };
    saveToUser();
  }

  function formatKeyCode(code) {
    return code
      .replace("Key", "")
      .replace("Digit", "")
      .replace("Arrow", "↑↓←→ ");
  }

  function init(canvas, onAction) {
    actionCallback = onAction;
    loadFromUser();

    window.addEventListener("keydown", e => {
      // Abaikan saat mengetik di input form
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      keysDown.add(e.code);

      if (!actionCallback) return;
      if (e.code === binds.jump || e.code === "Space" || e.code === "ArrowUp") actionCallback("jump");
      if (e.code === binds.attack) actionCallback("attack");
      if (e.code === binds.heavy) actionCallback("heavy");
      if (e.code === binds.s1) actionCallback("s1");
      if (e.code === binds.s2) actionCallback("s2");
      if (e.code === binds.s3) actionCallback("s3");
      if (e.code === binds.s4) actionCallback("s4");
      if (e.code === binds.ult) actionCallback("ult");
    });

    window.addEventListener("keyup", e => {
      keysDown.delete(e.code);
    });

    if (canvas) {
      canvas.addEventListener("mousemove", e => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        mouse.x = (e.clientX - rect.left) * scaleX;
        mouse.y = (e.clientY - rect.top) * scaleY;
        mouse.active = true;
      });

      canvas.addEventListener("mousedown", e => {
        if (!actionCallback) return;
        const rect = canvas.getBoundingClientRect();
        mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
        mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
        mouse.active = true;
        if (e.button === 0) actionCallback("attack");
        if (e.button === 2) actionCallback("heavy");
      });

      canvas.addEventListener("contextmenu", e => e.preventDefault());
    }
  }

  function getMovementState() {
    let moveX = 0;
    if (keysDown.has(binds.left) || keysDown.has("ArrowLeft")) moveX -= 1;
    if (keysDown.has(binds.right) || keysDown.has("ArrowRight")) moveX += 1;
    const blocking = keysDown.has(binds.block) || keysDown.has("ArrowDown");
    return { moveX, blocking };
  }

  function getMouseAim() {
    return mouse;
  }

  return {
    init,
    getBinds,
    setBind,
    resetBinds,
    formatKeyCode,
    getMovementState,
    getMouseAim
  };
})();
