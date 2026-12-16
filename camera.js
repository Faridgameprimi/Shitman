// camera.js - Dynamic 2D Fighting Camera (Zooms In/Out with Fighter Distance + Screen Shake)
const FightCamera = (() => {
  let x = 800;
  let y = 420;
  let zoom = 1.0;
  let shakeTime = 0;
  let shakeMagnitude = 0;

  function reset(worldWidth, groundY) {
    x = worldWidth * 0.5;
    y = groundY - 145;
    zoom = 1.0;
    shakeTime = 0;
    shakeMagnitude = 0;
  }

  function addShake(magnitude = 8, duration = 0.22) {
    shakeMagnitude = Math.max(shakeMagnitude, magnitude);
    shakeTime = Math.max(shakeTime, duration);
  }

  function update(dt, p1, p2, viewWidth, viewHeight, worldWidth, groundY) {
    const midX = (p1.x + p2.x) * 0.5;
    const midY = Math.min(p1.y, p2.y) - 95;
    const dist = Math.abs(p1.x - p2.x);

    // Zoom in when fighters are close, zoom out smoothly when fighters move apart
    const minZoom = 0.78;
    const maxZoom = 1.24;
    const t = Math.min(1, Math.max(0, (dist - 160) / 820));
    const targetZoom = maxZoom - t * (maxZoom - minZoom);

    zoom += (targetZoom - zoom) * Math.min(1, dt * 5.5);

    const halfViewW = (viewWidth * 0.5) / zoom;
    const clampedX = Math.max(halfViewW, Math.min(worldWidth - halfViewW, midX));
    const targetY = Math.min(groundY - 115, Math.max(260, midY));

    x += (clampedX - x) * Math.min(1, dt * 7.0);
    y += (targetY - y) * Math.min(1, dt * 6.0);

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeMagnitude = 0;
    }
  }

  function applyTransform(ctx, viewWidth, viewHeight) {
    const sx = shakeTime > 0 ? (Math.random() - 0.5) * 2 * shakeMagnitude : 0;
    const sy = shakeTime > 0 ? (Math.random() - 0.5) * 2 * shakeMagnitude : 0;

    ctx.translate(viewWidth * 0.5 + sx, viewHeight * 0.58 + sy);
    ctx.scale(zoom, zoom);
    ctx.translate(-x, -y);
  }

  function screenToWorld(screenX, screenY, viewWidth, viewHeight) {
    const wx = (screenX - viewWidth * 0.5) / zoom + x;
    const wy = (screenY - viewHeight * 0.58) / zoom + y;
    return { x: wx, y: wy };
  }

  return {
    reset,
    addShake,
    update,
    applyTransform,
    screenToWorld,
    getState: () => ({ x, y, zoom })
  };
})();
