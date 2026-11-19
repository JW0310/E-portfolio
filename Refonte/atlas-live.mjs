import {createAtlasScene} from './motion/atlas-vol/scene/motion.mjs';

export async function mountLiveAtlas(container, {onFrame, onFailure, ambientClock}) {
  const scene = await createAtlasScene({live: true});
  const {canvas} = scene;
  canvas.className = 'live-scene';
  container.append(canvas);

  const started = performance.now();
  let frame = 0;
  let storyTime = 0;
  let visible = false;
  let needsResize = true;
  let ready = false;

  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
  }

  function render(now) {
    frame = 0;
    try {
      if (needsResize) {
        const {clientWidth: width, clientHeight: height} = container;
        if (!width || !height) return;
        const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(2_100_000 / (width * height)));
        scene.resize(width, height, ratio);
        needsResize = false;
      }
      const ambient = ambientClock?.() ?? Math.max(0, now - started) / 1000;
      scene.renderAt(storyTime, ambient);
      if (!ready) {
        ready = true;
        onFrame();
      }
      schedule();
    } catch (error) {
      fail(error);
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function syncVisibility() {
    if (document.hidden) stop();
    else schedule();
  }

  function fail() {
    stop();
    observer.disconnect();
    document.removeEventListener('visibilitychange', syncVisibility);
    canvas.removeEventListener('webglcontextlost', fail);
    canvas.remove();
    try { scene.dispose(); }
    finally { onFailure(); }
  }

  const observer = new ResizeObserver(() => {
    needsResize = true;
    schedule();
  });
  observer.observe(container);
  document.addEventListener('visibilitychange', syncVisibility);
  canvas.addEventListener('webglcontextlost', fail);

  return {
    canvas,
    setView(time, show) {
      const changed = storyTime !== time || visible !== show;
      storyTime = time;
      visible = show;
      if (!visible) stop();
      else if (changed) schedule();
    }
  };
}
