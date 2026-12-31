// Cartridge part: perf-probe 0.1.0 (RUN-A0578).
// Counts what the game optimizer reads: FPS, draw calls, triangles and network lag.
// The game passes small functions that return its own numbers; the probe samples
// them once per interval and keeps recent sessions in the browser, where the
// Genesis Turbo Button companion (the game optimizer) on the same site reads them.

const VERSION = '0.1.0';
const SESSIONS_KEPT = 5;

export const storageKey = (game) => `cartridge.perf.${game}`;

export function readSessions(game, storage = globalThis.localStorage) {
  try { return JSON.parse(storage.getItem(storageKey(game)) || '{"sessions":[]}').sessions || []; }
  catch { return []; }
}

export function startProbe({
  game,
  drawCalls = null,   // () => number, for Three.js: () => renderer.info.render.calls
  triangles = null,   // () => number, for Three.js: () => renderer.info.render.triangles
  lag = null,         // () => round trip in ms, or null when offline
  sampleMs = 1000,
  keepSamples = 900,  // 15 minutes at one sample a second
  storage = globalThis.localStorage,
  raf = globalThis.requestAnimationFrame?.bind(globalThis),
  now = () => performance.now(),
} = {}) {
  if (!game) throw new Error('perf-probe: game id is required');
  const read = (fn) => { try { const v = fn ? fn() : null; return Number.isFinite(v) ? v : null; } catch { return null; } };
  const session = { probe: VERSION, started: new Date().toISOString(), agent: globalThis.navigator?.userAgent || '', samples: [] };
  const all = readSessions(game, storage);
  all.push(session);
  while (all.length > SESSIONS_KEPT) all.shift();

  let frames = 0, worst = 0, last = now(), windowStart = last, running = true, unsaved = 0;

  const save = () => {
    try { storage.setItem(storageKey(game), JSON.stringify({ sessions: all })); } catch { /* storage full or blocked */ }
    unsaved = 0;
  };

  const sample = (t) => {
    const span = (t - windowStart) / 1000;
    session.samples.push({
      t: Date.now(),
      fps: span > 0 ? Math.round(frames / span) : null,
      minFps: worst > 0 ? Math.round(1000 / worst) : null,
      drawCalls: read(drawCalls),
      triangles: read(triangles),
      lag: read(lag),
    });
    if (session.samples.length > keepSamples) session.samples.shift();
    frames = 0; worst = 0; windowStart = t;
    if (++unsaved >= 5) save();
  };

  const tick = () => {
    if (!running) return;
    const t = now();
    frames++;
    worst = Math.max(worst, t - last);
    last = t;
    if (t - windowStart >= sampleMs) sample(t);
    raf && raf(tick);
  };
  raf && raf(tick);

  return {
    version: VERSION,
    tick,                      // call yourself each frame when there is no requestAnimationFrame
    current: () => session.samples[session.samples.length - 1] || null,
    stop: () => { running = false; save(); },
  };
}
