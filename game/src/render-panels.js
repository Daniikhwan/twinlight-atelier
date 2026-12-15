// Rendering: the atelier backdrop, twin framed paintings (each painted to
// its own offscreen canvas so the magnifier can enlarge the real thing),
// the scene-select menu with painted thumbnails, and all overlays.
import { rr, circ, ell, text, glow, line } from './paint.js';
import { PANELS, VIEW_W, VIEW_H, drawHud, drawBottomBar, drawButton, menuRegions, overlayButtons } from './hud.js';
import { drawFoundRings, drawRevealRings, drawWrongMarks, drawHintGlow, drawParticles, drawFloaters, drawReticle } from './markers.js';
import { drawMagnifier } from './magnifier.js';
import { SCENES } from './scenes.js';

const panelCanvases = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of panelCanvases) { c.width = 560; c.height = 500; }
const thumbnailCache = new Map();

function thumbnail(scene) {
  if (!thumbnailCache.has(scene.id)) {
    const c = document.createElement('canvas');
    c.width = 560; c.height = 500;
    scene.paint(c.getContext('2d'), new Set(), 2.4);
    thumbnailCache.set(scene.id, c);
  }
  return thumbnailCache.get(scene.id);
}

function backdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#2b1d3d');
  g.addColorStop(0.55, '#211631');
  g.addColorStop(1, '#17101f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Two soft pools of gallery light behind the twin frames.
  glow(ctx, 316, 340, 420, 'rgba(255,190,110,0.13)');
  glow(ctx, 964, 340, 420, 'rgba(255,190,110,0.13)');
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % VIEW_W;
    const y = (i * 97) % VIEW_H;
    const tw = 0.35 + 0.3 * Math.sin(t * 1.6 + i * 2.1);
    circ(ctx, x, y, 1.6, `rgba(255,230,190,${tw})`);
  }
}

function paintPanels(game, t) {
  const mutated = new Set(game.activeDiffs.map((d) => d.id));
  game.scene.paint(panelCanvases[0].getContext('2d'), new Set(), t);
  game.scene.paint(panelCanvases[1].getContext('2d'), mutated, t);
}

function drawPanels(ctx, game, t) {
  paintPanels(game, t);
  const shake = game.now < game.shakeUntil
    ? Math.sin(game.now * 90) * 5 * (game.shakeUntil - game.now) : 0;
  const fade = Math.min(1, (game.now - game.sceneStartedAt) / 0.55);
  PANELS.forEach((p, i) => {
    const slide = (1 - fade) * (i === 0 ? -46 : 46);
    ctx.save();
    ctx.translate(shake + slide, 0);
    ctx.globalAlpha = 0.25 + 0.75 * fade;
    // Gilded frame with a soft shadow.
    rr(ctx, p.x - 10, p.y - 6, p.w + 20, p.h + 20, 20, 'rgba(8,4,16,0.55)');
    rr(ctx, p.x - 9, p.y - 9, p.w + 18, p.h + 18, 19, '#8a5f2e');
    rr(ctx, p.x - 5, p.y - 5, p.w + 10, p.h + 10, 16, '#c9933a');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 13);
    ctx.clip();
    ctx.drawImage(panelCanvases[i], p.x, p.y);
    ctx.restore();
    rr(ctx, p.x, p.y, p.w, p.h, 13, null, 'rgba(60,36,16,0.8)');
    // Brass name plate on the frame.
    const label = i === 0 ? 'LUKISAN ASLI' : 'LUKISAN KEMBAR';
    rr(ctx, p.x + p.w / 2 - 92, p.y + p.h - 15, 184, 26, 8, 'rgba(38,24,54,0.9)', '#c9933a');
    text(ctx, label, p.x + p.w / 2, p.y + p.h - 1, 15, '#ffd98e');
    ctx.restore();
  });
  // Centre divider: a little twin-flame emblem between the paintings.
  const cx = VIEW_W / 2;
  const cy = 374;
  glow(ctx, cx, cy, 54, 'rgba(255,190,110,0.4)');
  circ(ctx, cx, cy, 27, 'rgba(38,24,54,0.95)', '#e8b64c');
  ell(ctx, cx - 8, cy + 2, 6, 13, '#ffb056', -0.18);
  ell(ctx, cx + 8, cy + 2, 6, 13, '#ffd76e', 0.18);
  ell(ctx, cx - 8, cy + 6, 3, 7, '#fff3cf', -0.18);
  ell(ctx, cx + 8, cy + 6, 3, 7, '#fff3cf', 0.18);
}

function drawStars(ctx, x, y, count, size = 21) {
  for (let i = 0; i < 3; i++) {
    text(ctx, i < count ? '★' : '☆', x + (i - 1) * (size + 7), y, size,
      i < count ? '#ffd76e' : 'rgba(253,240,208,0.35)');
  }
}

function drawMenu(ctx, game, t) {
  text(ctx, 'TWINLIGHT ATELIER', VIEW_W / 2, 66, 58, '#fdf0d0');
  text(ctx, 'Setiap lukisan dilukis dua kali — versi kembarnya diam-diam diubah.',
    VIEW_W / 2, 108, 21, 'rgba(253,240,208,0.8)');
  text(ctx, 'Temukan semua perbedaan sebelum cahayanya memudar.',
    VIEW_W / 2, 136, 21, 'rgba(253,240,208,0.8)');
  text(ctx, `★ ${game.totalStars()} / 18`, 1216, 60, 24, '#ffd76e', 'right');
  const regions = menuRegions(game);
  regions.slice(0, 6).forEach((region, i) => {
    const scene = SCENES[i];
    const hover = game.mouse.x >= region.x && game.mouse.x <= region.x + region.w &&
      game.mouse.y >= region.y && game.mouse.y <= region.y + region.h;
    rr(ctx, region.x - 4, region.y - 2, region.w + 8, region.h + 8, 18, 'rgba(8,4,16,0.5)');
    rr(ctx, region.x, region.y, region.w, region.h, 16,
      hover && !region.locked ? '#3d2a55' : '#2e2145', hover && !region.locked ? '#ffd98e' : '#8a6a9e');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(region.x + 10, region.y + 10, region.w - 20, 104, 10);
    ctx.clip();
    ctx.drawImage(thumbnail(scene), 0, 60, 560, 300, region.x + 10, region.y + 10, region.w - 20, 104);
    if (region.locked) {
      ctx.fillStyle = 'rgba(23,16,31,0.72)';
      ctx.fillRect(region.x + 10, region.y + 10, region.w - 20, 104);
    }
    ctx.restore();
    if (region.locked) text(ctx, '🔒', region.x + region.w / 2, region.y + 62, 40, '#fdf0d0');
    text(ctx, `${i + 1}. ${scene.name}`, region.x + 16, region.y + 134, 23, '#fdf0d0', 'left');
    text(ctx, region.locked ? 'Selesaikan lukisan sebelumnya'
      : `${scene.diffs.length} perbedaan · ${Math.floor(scene.timeLimit / 60)}:${String(scene.timeLimit % 60).padStart(2, '0')}`,
      region.x + 16, region.y + 160, 17, 'rgba(253,240,208,0.65)', 'left');
    drawStars(ctx, region.x + region.w - 58, region.y + 158, game.stars[i], 20);
  });
  for (const b of regions.slice(6)) {
    const hover = game.mouse.x >= b.x && game.mouse.x <= b.x + b.w &&
      game.mouse.y >= b.y && game.mouse.y <= b.y + b.h;
    drawButton(ctx, b, { primary: b.id === 'remix', hover });
  }
  text(ctx, 'Remix Harian: subset perbedaan teracak dari seed tanggal hari ini — sama untuk semua pemain.',
    VIEW_W / 2, 692, 16, 'rgba(253,240,208,0.55)');
}

function card(ctx, x, y, w, h) {
  rr(ctx, x - 5, y - 3, w + 10, h + 10, 24, 'rgba(8,4,16,0.55)');
  rr(ctx, x, y, w, h, 22, 'rgba(43,29,61,0.97)', '#c9933a');
}

function dim(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(18,11,28,${alpha})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawOverlayButtons(ctx, game) {
  for (const b of overlayButtons(game)) {
    const hover = game.mouse.x >= b.x && game.mouse.x <= b.x + b.w &&
      game.mouse.y >= b.y && game.mouse.y <= b.y + b.h;
    drawButton(ctx, b, { primary: b.id === 'next' || b.id === 'resume' || b.id === 'close-help', hover });
  }
}

function drawComplete(ctx, game, t) {
  dim(ctx, 0.45);
  card(ctx, 390, 150, 500, 470);
  text(ctx, 'LUKISAN SELESAI!', VIEW_W / 2, 206, 40, '#fdf0d0');
  text(ctx, game.scene.name, VIEW_W / 2, 244, 24, '#e8b64c');
  const pop = 1 + Math.max(0, 0.35 - (game.now % 2)) * 0.4;
  ctx.save();
  ctx.translate(VIEW_W / 2, 308);
  ctx.scale(pop, pop);
  drawStars(ctx, 0, 0, game.lastStars, 54);
  ctx.restore();
  text(ctx, `Skor akhir ${game.score}`, VIEW_W / 2, 366, 30, '#fdf6e3');
  text(ctx, `Combo terbaik x${game.bestCombo} · Salah ${game.mistakes} · Petunjuk dipakai ${game.hintsUsed}`,
    VIEW_W / 2, 404, 19, 'rgba(253,240,208,0.8)');
  text(ctx, `Sisa cahaya ${Math.max(0, Math.ceil(game.timeLeft))} detik (bonus +${Math.max(0, Math.round(game.timeLeft)) * 5})`,
    VIEW_W / 2, 434, 19, 'rgba(253,240,208,0.8)');
  drawOverlayButtons(ctx, game);
}

function drawFailed(ctx, game) {
  // Keep the paintings visible: dashed rings reveal what was missed, and a
  // slim card at the bottom offers the retry.
  card(ctx, 340, 500, 600, 160);
  text(ctx, 'Cahayanya memudar…', VIEW_W / 2, 538, 32, '#fdf0d0');
  text(ctx, `Sisa ${game.activeDiffs.length - game.found.size} perbedaan ditandai garis putus-putus merah.`,
    VIEW_W / 2, 574, 19, 'rgba(253,240,208,0.85)');
  drawOverlayButtons(ctx, game);
}

function drawPaused(ctx, game) {
  dim(ctx, 0.62);
  card(ctx, 440, 196, 400, 372);
  text(ctx, 'JEDA', VIEW_W / 2, 258, 44, '#fdf0d0');
  text(ctx, 'Lilinnya kami jaga tetap menyala.', VIEW_W / 2, 300, 19, 'rgba(253,240,208,0.8)');
  drawOverlayButtons(ctx, game);
}

function drawHelp(ctx, game) {
  dim(ctx, 0.66);
  card(ctx, 290, 84, 700, 580);
  text(ctx, 'CARA MAIN', VIEW_W / 2, 136, 40, '#fdf0d0');
  const lines = [
    ['🖱️  Klik perbedaan di panel mana pun — cincin emas', 192],
    ['menandainya di kedua lukisan sekaligus.', 218],
    ['⏳  Klik salah: −5 detik dan combo putus.', 254],
    ['💡  Petunjuk (H, 3 per lukisan): cahaya menyorot satu sudut,', 290],
    ['bukan titik persisnya.', 316],
    ['🔍  Kaca pembesar: tahan klik kanan / Z / Space (2×).', 352],
    ['⌨️  Panah/WASD reticle · Tab panel · Enter tandai.', 388],
    ['P jeda · M suara · R ulangi · Esc menu.', 424],
    ['🎨  Warna, benda hilang/muncul, jumlah, huruf, arah, lampu.', 460],
    ['🌀  Remix Harian: subset teracak dari seed tanggal.', 496],
  ];
  for (const [lineText, y] of lines) {
    text(ctx, lineText, VIEW_W / 2, y, 19, 'rgba(253,240,208,0.92)');
  }
  text(ctx, 'Animasi (burung, air, gelembung) selalu sinkron di kedua panel — bukan perbedaan.',
    VIEW_W / 2, 544, 17, '#ffd98e');
  drawOverlayButtons(ctx, game);
}

function drawCampaign(ctx, game) {
  dim(ctx, 0.5);
  card(ctx, 340, 140, 600, 470);
  text(ctx, 'GALERI SELESAI!', VIEW_W / 2, 212, 46, '#fdf0d0');
  text(ctx, 'Keenam lukisan kembar sudah kamu jinakkan.', VIEW_W / 2, 258, 22, 'rgba(253,240,208,0.85)');
  drawStars(ctx, VIEW_W / 2, 330, Math.min(3, Math.ceil(game.totalStars() / 6)), 60);
  text(ctx, `Total ${game.totalStars()} dari 18 bintang`, VIEW_W / 2, 398, 30, '#ffd76e');
  text(ctx, 'Masih ada Remix Harian untuk tantangan baru setiap hari.',
    VIEW_W / 2, 444, 19, 'rgba(253,240,208,0.8)');
  drawOverlayButtons(ctx, game);
}

export function drawGame(ctx, game, t) {
  backdrop(ctx, t);
  if (game.mode === 'menu') {
    drawMenu(ctx, game, t);
    return;
  }
  drawPanels(ctx, game, t);
  drawHintGlow(ctx, game);
  drawFoundRings(ctx, game, t);
  if (game.mode === 'failed') drawRevealRings(ctx, game, t);
  drawWrongMarks(ctx, game);
  drawParticles(ctx, game);
  drawFloaters(ctx, game);
  drawReticle(ctx, game, t);
  drawMagnifier(ctx, game, panelCanvases);
  drawHud(ctx, game, t);
  if (game.mode === 'playing') drawBottomBar(ctx, game, game.mouse);
  if (game.mode === 'complete') drawComplete(ctx, game, t);
  else if (game.mode === 'failed') drawFailed(ctx, game);
  else if (game.mode === 'paused') drawPaused(ctx, game);
  else if (game.mode === 'help') drawHelp(ctx, game);
  else if (game.mode === 'campaign') drawCampaign(ctx, game);
}
