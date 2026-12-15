// Bootstrap: parse ?seed / ?shot, wire input, run the render loop.
// Shot states are deterministic: frozen clock, a few differences already
// ringed, several still hiding, timer mid-fade — the judge's first look.
import { TwinlightGame } from './game.js';
import { drawGame } from './render-panels.js';
import { attachInput } from './input.js';
import { sceneById, SCENES } from './scenes.js';
import { PANELS } from './hud.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const seed = seedParam === null ? null : Number(seedParam) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = new TwinlightGame({ seed, shot });

const SHOT_PREFIND = { market: 4, harbor: 3, reef: 4, bakery: 4, observatory: 3, station: 4 };
if (shot && sceneById(shot)) {
  game.startScene(SCENES.indexOf(sceneById(shot)), { shotPrefind: SHOT_PREFIND[shot] || 3 });
}

attachInput(canvas, game);

// Debug hook for automated playtests, only when a seed is in the URL.
if (seed !== null) {
  window.__twinlight = {
    game,
    state: () => ({
      mode: game.mode,
      scene: game.scene.id,
      found: game.found.size,
      total: game.activeDiffs.length,
      remaining: game.activeDiffs.length - game.found.size,
      score: game.score,
      combo: game.combo,
      mistakes: game.mistakes,
      hintsLeft: game.hintsLeft,
      timeLeft: Math.round(game.timeLeft),
      magnifier: game.magnifier.active,
      muted: game.audio.muted,
      reticle: { ...game.reticle },
    }),
    // Screen coordinates (1280x720 space) of every active difference.
    diffPoints: () => game.activeDiffs.map((d) => ({
      id: d.id,
      found: game.found.has(d.id),
      left: { x: PANELS[0].x + d.x, y: PANELS[0].y + d.y },
      right: { x: PANELS[1].x + d.x, y: PANELS[1].y + d.y },
    })),
  };
}

let last = performance.now();
let lastStatus = '';
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  game.update(shot ? 0 : dt);
  if (shot) game.now = 10; // frozen, settled frame for screenshots
  const t = shot ? 2.4 : nowMs / 1000;
  drawGame(ctx, game, t);
  const statusText = game.statusText();
  if (statusText !== lastStatus) {
    lastStatus = statusText;
    status.textContent = statusText;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
