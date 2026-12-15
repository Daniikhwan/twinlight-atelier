// Layout constants, clickable regions and the heads-up display: the big
// "SISA" counter, difference pips, fading-light timer bar and buttons.
// The counter is deliberately huge so it reads even in a thumbnail.
import { rr, circ, text, line } from './paint.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANELS = [
  { x: 36, y: 124, w: 560, h: 500 },
  { x: 684, y: 124, w: 560, h: 500 },
];

export function panelAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      return { panel: i, localX: x - p.x, localY: y - p.y };
    }
  }
  return null;
}

// Bottom-bar buttons shown while playing.
export function playButtons(game) {
  return [
    { id: 'hint', x: 36, y: 642, w: 176, h: 54, label: `Petunjuk (${game.hintsLeft})` },
    { id: 'pause', x: 224, y: 642, w: 118, h: 54, label: 'Jeda' },
    { id: 'mute', x: 354, y: 642, w: 118, h: 54, label: game.audio.muted ? 'Suara: mati' : 'Suara: hidup' },
    { id: 'help', x: 484, y: 642, w: 128, h: 54, label: 'Bantuan' },
    { id: 'menu', x: 1130, y: 642, w: 114, h: 54, label: 'Menu' },
  ];
}

// Scene-select cards on the menu (3 columns x 2 rows) plus remix/help.
export function menuRegions(game) {
  const regions = [];
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    regions.push({
      id: `scene-${i}`,
      x: 56 + col * 404, y: 196 + row * 196, w: 376, h: 178,
      locked: i >= game.unlocked,
    });
  }
  regions.push({ id: 'remix', x: 356, y: 606, w: 300, h: 58, label: 'Remix Harian' });
  regions.push({ id: 'help', x: 676, y: 606, w: 248, h: 58, label: 'Cara Main' });
  return regions;
}

export function overlayButtons(game) {
  if (game.mode === 'complete') {
    return [
      { id: 'next', x: 470, y: 478, w: 340, h: 58, label: game.sceneIndex >= 5 && !game.remix ? 'Lihat Hasil Akhir' : 'Lukisan Berikutnya' },
      { id: 'replay', x: 470, y: 548, w: 164, h: 50, label: 'Ulangi' },
      { id: 'menu', x: 646, y: 548, w: 164, h: 50, label: 'Menu' },
    ];
  }
  if (game.mode === 'failed') {
    return [
      { id: 'replay', x: 452, y: 606, w: 180, h: 54, label: 'Coba Lagi' },
      { id: 'menu', x: 648, y: 606, w: 180, h: 54, label: 'Menu' },
    ];
  }
  if (game.mode === 'paused') {
    return [
      { id: 'resume', x: 490, y: 360, w: 300, h: 56, label: 'Lanjut Main' },
      { id: 'replay', x: 490, y: 428, w: 300, h: 52, label: 'Ulangi Lukisan' },
      { id: 'menu', x: 490, y: 492, w: 300, h: 52, label: 'Menu Utama' },
    ];
  }
  if (game.mode === 'help') {
    return [{ id: 'close-help', x: 520, y: 596, w: 240, h: 54, label: 'Mengerti!' }];
  }
  if (game.mode === 'campaign') {
    return [
      { id: 'remix', x: 420, y: 520, w: 210, h: 56, label: 'Remix Harian' },
      { id: 'menu', x: 650, y: 520, w: 210, h: 56, label: 'Menu Utama' },
    ];
  }
  return [];
}

export function drawButton(ctx, b, opts = {}) {
  const { primary = false, disabled = false, hover = false } = opts;
  rr(ctx, b.x, b.y, b.w, b.h, 14,
    disabled ? 'rgba(90,80,110,0.55)' : primary ? '#e8a13a' : hover ? 'rgba(255,220,170,0.28)' : 'rgba(255,240,220,0.14)',
    primary ? '#ffd98e' : 'rgba(255,220,170,0.55)');
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.h > 54 ? 23 : 20,
    disabled ? 'rgba(230,220,240,0.6)' : primary ? '#3a2410' : '#fdf0d0');
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawHud(ctx, game, t) {
  // Scene name, top-left.
  text(ctx, game.remix ? 'REMIX HARIAN' : `LUKISAN ${game.sceneIndex + 1} / 6`, 40, 30, 17, '#e8b64c', 'left');
  text(ctx, game.scene.name, 40, 62, 33, '#fdf0d0', 'left');
  text(ctx, `Ketemu ${game.found.size} dari ${game.activeDiffs.length}`, 40, 94, 19, 'rgba(253,240,208,0.75)', 'left');

  // The big remaining counter, centre stage.
  const remaining = game.activeDiffs.length - game.found.size;
  const pillW = 300;
  const pillX = (VIEW_W - pillW) / 2;
  rr(ctx, pillX, 10, pillW, 72, 20, 'rgba(38,24,54,0.88)', '#e8b64c');
  text(ctx, `SISA ${remaining}`, VIEW_W / 2, 48, 52, remaining <= 2 ? '#ffd76e' : '#fdf6e3');
  // Pips: one per difference, gold once found.
  const pipGap = 26;
  const pipStart = VIEW_W / 2 - ((game.activeDiffs.length - 1) * pipGap) / 2;
  game.activeDiffs.forEach((d, i) => {
    const found = game.found.has(d.id);
    circ(ctx, pipStart + i * pipGap, 100, 8, found ? '#e8b64c' : 'rgba(253,240,208,0.18)',
      found ? '#ffd98e' : 'rgba(253,240,208,0.5)');
    if (found) text(ctx, '✓', pipStart + i * pipGap, 101, 11, '#3a2410');
  });

  // Score, combo and clock, top-right.
  text(ctx, `Skor ${game.score}`, 1240, 32, 26, '#fdf0d0', 'right');
  const comboText = game.combo >= 2 ? `Combo x${game.combo} 🔥` : `Combo x${game.combo}`;
  text(ctx, comboText, 1240, 62, 20, game.combo >= 2 ? '#ffb056' : 'rgba(253,240,208,0.7)', 'right');
  const urgent = game.timeLeft < 30 && game.mode === 'playing';
  const pulse = urgent ? 0.65 + 0.35 * Math.sin(t * 8) : 1;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, `⏳ ${formatTime(game.timeLeft)}`, 1240, 94, urgent ? 27 : 23,
    urgent ? '#ff7a6e' : 'rgba(253,240,208,0.85)', 'right');
  ctx.restore();

  // Fading-light timer bar above the panels.
  const ratio = Math.max(0, Math.min(1, game.timeLeft / game.timeTotal));
  rr(ctx, PANELS[0].x, 112, PANELS[1].x + PANELS[1].w - PANELS[0].x, 8, 4, 'rgba(255,240,220,0.16)');
  const barW = (PANELS[1].x + PANELS[1].w - PANELS[0].x) * ratio;
  const barColor = ratio < 0.18 ? '#e14b4b' : ratio < 0.4 ? '#f28c38' : '#e8b64c';
  if (barW > 4) rr(ctx, PANELS[0].x, 112, barW, 8, 4, barColor);
  line(ctx, PANELS[0].x, 116, PANELS[0].x + barW, 116, 'rgba(255,255,255,0.35)', 2);
}

export function drawBottomBar(ctx, game, mouse) {
  for (const b of playButtons(game)) {
    const hover = mouse && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
    drawButton(ctx, b, { primary: b.id === 'hint' && game.hintsLeft > 0, disabled: b.id === 'hint' && game.hintsLeft <= 0, hover });
  }
  // Centre message: last discovery, penalty, or a gentle prompt.
  const msg = game.toast && game.now < game.toast.until
    ? game.toast.text
    : 'Klik perbedaan di panel mana pun · tahan klik kanan / Z untuk kaca pembesar';
  const isToast = game.toast && game.now < game.toast.until;
  text(ctx, msg, 866, 670, isToast ? 22 : 17, isToast ? '#ffd98e' : 'rgba(253,240,208,0.62)');
}
