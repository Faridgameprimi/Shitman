// camera.js - Silky 120 FPS Dynamic 2D Fighting Camera (Smooth Exponential Zoom + Screen Shake)
const FightCamera = (() => {
  let x = 800;
  let y = 420;
  let zoom = 1.0;
  let impactZoomPulse = 0;
  let shakeTime = 0;
  let shakeMagnitude = 0;

  function reset(worldWidth, groundY) {
    x = worldWidth * 0.5;
    y = groundY - 145;
    zoom = 1.0;
    impactZoomPulse = 0;
    shakeTime = 0;
    shakeMagnitude = 0;
  }

  function addShake(magnitude = 8, duration = 0.22) {
    shakeMagnitude = Math.max(shakeMagnitude, magnitude);
    shakeTime = Math.max(shakeTime, duration);
    if (magnitude >= 9) {
      impactZoomPulse = Math.min(0.045, impactZoomPulse + 0.024);
    }
  }

  function update(dt, p1, p2, viewWidth, viewHeight, worldWidth, groundY) {
    const midX = (p1.x + p2.x) * 0.5;
    const midY = Math.min(p1.y, p2.y) - 95;
    const dist = Math.abs(p1.x - p2.x);

    // Zoom in smoothly when fighters are close, zoom out smoothly when fighters move apart
    const minZoom = 0.78;
    const maxZoom = 1.24;
    const t = Math.min(1, Math.max(0, (dist - 160) / 820));
    const targetZoom = maxZoom - t * (maxZoom - minZoom);

    // Frame-rate independent exponential smoothing for 120 FPS silkiness
    const zoomAlpha = 1 - Math.exp(-6.5 * dt);
    zoom += (targetZoom - zoom) * zoomAlpha;
    impactZoomPulse *= Math.exp(-14 * dt);

    const effZoom = zoom + impactZoomPulse;
    const halfViewW = (viewWidth * 0.5) / effZoom;
    const clampedX = Math.max(halfViewW, Math.min(worldWidth - halfViewW, midX));
    const targetY = Math.min(groundY - 115, Math.max(260, midY));

    const posAlpha = 1 - Math.exp(-8.5 * dt);
    x += (clampedX - x) * posAlpha;
    y += (targetY - y) * posAlpha;

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeMagnitude = 0;
    }
  }

  function applyTransform(ctx, viewWidth, viewHeight) {
    const sx = shakeTime > 0 ? (Math.random() - 0.5) * 2 * shakeMagnitude : 0;
    const sy = shakeTime > 0 ? (Math.random() - 0.5) * 2 * shakeMagnitude : 0;
    const effZoom = zoom + impactZoomPulse;

    ctx.translate(viewWidth * 0.5 + sx, viewHeight * 0.58 + sy);
    ctx.scale(effZoom, effZoom);
    ctx.translate(-x, -y);
  }

  function screenToWorld(screenX, screenY, viewWidth, viewHeight) {
    const effZoom = zoom + impactZoomPulse;
    const wx = (screenX - viewWidth * 0.5) / effZoom + x;
    const wy = (screenY - viewHeight * 0.58) / effZoom + y;
    return { x: wx, y: wy };
  }

  return {
    reset,
    addShake,
    update,
    applyTransform,
    screenToWorld,
    getState: () => ({ x, y, zoom: zoom + impactZoomPulse })
  };
})();
