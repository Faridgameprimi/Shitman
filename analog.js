// analog.js - Analog Virtual Mobile, Tombol Skill & Touch Screen Head-Aiming
const MobileAnalogManager = (() => {
  let enabled = false;
  let stickVec = { x: 0, y: 0 };
  let blocking = false;
  let touchAim = { x: 640, y: 360, active: false };
  let jumpCooldown = 0;
  let actionCallback = null;

  function isTouchDevice() {
    return ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
  }

  function init(canvas, onAction) {
    actionCallback = onAction;
    enabled = isTouchDevice();
    syncVisibility();

    const base = document.getElementById("mobile-analog-base");
    const knob = document.getElementById("mobile-analog-knob");

    if (base && knob) {
      let dragging = false;
      const maxRadius = 46;

      const updateStick = (clientX, clientY) => {
        const rect = base.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxRadius) {
          dx = (dx / dist) * maxRadius;
          dy = (dy / dist) * maxRadius;
        }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        stickVec.x = dx / maxRadius;
        stickVec.y = dy / maxRadius;

        // Tarik analog ke atas = lompat / terbang
        if (stickVec.y < -0.58 && jumpCooldown <= 0 && actionCallback) {
          actionCallback("jump");
          jumpCooldown = 14;
        }
        // Tarik analog ke bawah = block / jongkok
        blocking = stickVec.y > 0.52;
      };

      const resetStick = () => {
        dragging = false;
        stickVec.x = 0;
        stickVec.y = 0;
        blocking = false;
        knob.style.transform = "translate(0px, 0px)";
      };

      base.addEventListener("touchstart", e => {
        e.preventDefault();
        dragging = true;
        const t = e.changedTouches[0];
        updateStick(t.clientX, t.clientY);
      }, { passive: false });

      base.addEventListener("touchmove", e => {
        e.preventDefault();
        if (!dragging) return;
        const t = e.changedTouches[0];
        updateStick(t.clientX, t.clientY);
      }, { passive: false });

      base.addEventListener("touchend", resetStick);
      base.addEventListener("touchcancel", resetStick);

      // Dukungan mouse agar bisa diuji juga di browser PC
      base.addEventListener("mousedown", e => {
        dragging = true;
        updateStick(e.clientX, e.clientY);
      });
      window.addEventListener("mousemove", e => {
        if (dragging) updateStick(e.clientX, e.clientY);
      });
      window.addEventListener("mouseup", () => {
        if (dragging) resetStick();
      });
    }

    // Bind tombol-tombol aksi mobile (ATK, HVY, BLK, S1..S4, ULT)
    document.querySelectorAll("[data-mobile-act]").forEach(btn => {
      const act = btn.getAttribute("data-mobile-act");
      const fire = e => {
        e.preventDefault();
        if (act === "block") {
          blocking = true;
          return;
        }
        if (actionCallback) actionCallback(act);
      };
      btn.addEventListener("touchstart", fire, { passive: false });
      btn.addEventListener("mousedown", fire);
      if (act === "block") {
        btn.addEventListener("touchend", () => { blocking = false; });
        btn.addEventListener("mouseup", () => { blocking = false; });
      }
    });

    // Touch Screen pada layar arena untuk mengarahkan kepala & skill stickman!
    if (canvas) {
      const handleTouchAim = e => {
        if (!e.touches || e.touches.length === 0) return;
        const t = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        touchAim.x = (t.clientX - rect.left) * (canvas.width / rect.width);
        touchAim.y = (t.clientY - rect.top) * (canvas.height / rect.height);
        touchAim.active = true;
      };
      canvas.addEventListener("touchstart", handleTouchAim, { passive: true });
      canvas.addEventListener("touchmove", handleTouchAim, { passive: true });
    }
  }

  function tick() {
    if (jumpCooldown > 0) jumpCooldown--;
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    syncVisibility();
  }

  function toggle() {
    setEnabled(!enabled);
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  function syncVisibility() {
    const hud = document.getElementById("mobile-controls-layer");
    if (hud) {
      hud.classList.toggle("hidden", !enabled);
    }
  }

  function getState() {
    return {
      moveX: Math.abs(stickVec.x) > 0.18 ? stickVec.x : 0,
      blocking,
      touchAim
    };
  }

  return {
    init,
    tick,
    setEnabled,
    toggle,
    isEnabled,
    getState
  };
})();
