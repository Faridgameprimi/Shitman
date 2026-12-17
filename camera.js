// camera.js - Silky High-FPS Dynamic 2D Fighting Camera (Smooth Exponential Zoom + Wide-Aspect Safe Clamp)
const FightCamera = (() => {
  let x = 800;
  let y = 420;
  let zoom = 1.0;
  let impactZoomPulse = 0;
  let shakeTime = 0;
  let shakeMagnitude = 0;
  let shakeX = 0;
  let shakeY = 0;

  function reset(worldWidth, groundY) {
    x = worldWidth * 0.5;
    y = groundY - 145;
    zoom = 1.0;
    impactZoomPulse = 0;
    shakeTime = 0;
    shakeMagnitude = 0;
    shakeX = 0;
    shakeY = 0;
  }

  function addShake(magnitude = 8, duration = 0.22) {
    shakeMagnitude = Math.max(shakeMagnitude, magnitude);
    shakeTime = Math.max(shakeTime, duration);
    if (magnitude >= 9) {
      impactZoomPulse = Math.min(0.045, impactZoomPulse + 0.022);
    }
  }

  function update(dt, p1, p2, viewWidth, viewHeight, worldWidth, groundY) {
    const midX = (p1.x + p2.x) * 0.5;
    const midY = Math.min(p1.y, p2.y) - 98;
    const dist = Math.abs(p1.x - p2.x);

    const minZoom = Math.max(0.82, viewWidth / worldWidth);
    const maxZoom = 1.24;
    const t = Math.min(1, Math.max(0, (dist - 160) / 820));
    const targetZoom = maxZoom - t * (maxZoom - Math.min(maxZoom, minZoom));

    const zoomAlpha = 1 - Math.exp(-6.5 * dt);
    zoom += (targetZoom - zoom) * zoomAlpha;
    impactZoomPulse *= Math.exp(-14 * dt);

    const effZoom = Math.max(minZoom, zoom + impactZoomPulse);
    const halfViewW = (viewWidth * 0.5) / effZoom;
    let clampedX = worldWidth * 0.5;
    if (halfViewW < worldWidth * 0.5) {
      clampedX = Math.max(halfViewW, Math.min(worldWidth - halfViewW, midX));
    }

    const targetY = Math.min(groundY - 122, Math.max(255, midY));
    const posAlpha = 1 - Math.exp(-8.5 * dt);
    x += (clampedX - x) * posAlpha;
    y += (targetY - y) * posAlpha;

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      const decay = shakeTime > 0 ? Math.min(1, shakeTime * 7) : 0;
      shakeX = (Math.random() - 0.5) * 2 * shakeMagnitude * decay;
      shakeY = (Math.random() - 0.5) * 2 * shakeMagnitude * decay;
      if (shakeTime === 0) {
        shakeMagnitude = 0;
        shakeX = 0;
        shakeY = 0;
      }
    }
  }

  function applyTransform(ctx, viewWidth, viewHeight) {
    const effZoom = zoom + impactZoomPulse;
    ctx.translate(viewWidth * 0.5 + shakeX, viewHeight * 0.59 + shakeY);
    ctx.scale(effZoom, effZoom);
    ctx.translate(-x, -y);
  }

  function screenToWorld(screenX, screenY, viewWidth, viewHeight) {
    const effZoom = zoom + impactZoomPulse;
    return {
      x: (screenX - viewWidth * 0.5) / effZoom + x,
      y: (screenY - viewHeight * 0.59) / effZoom + y
    };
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
