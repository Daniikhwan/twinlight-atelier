// The atelier magnifying glass: hold right-click, Z, or Space to enlarge
// the painting under the cursor 2x inside a brass-rimmed lens. It redraws
// from the panel's offscreen canvas, so what you see is the real painting.
import { PANELS } from './hud.js';
import { circ, line } from './paint.js';

const LENS_R = 112;
const ZOOM = 2;

export function drawMagnifier(ctx, game, panelCanvases) {
  const mag = game.magnifier;
  if (!mag.active || game.mode !== 'playing') return;
  const p = PANELS[mag.panel];
  const localX = mag.x - p.x;
  const localY = mag.y - p.y;
  const source = panelCanvases[mag.panel];
  const srcW = (LENS_R * 2) / ZOOM;
  const srcH = (LENS_R * 2) / ZOOM;

  ctx.save();
  // Soft shadow under the lens.
  ctx.beginPath();
  ctx.arc(mag.x + 6, mag.y + 10, LENS_R, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10,6,20,0.45)';
  ctx.fill();
  // Enlarged painting, clipped to the lens.
  ctx.beginPath();
  ctx.arc(mag.x, mag.y, LENS_R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#241832';
  ctx.fillRect(mag.x - LENS_R, mag.y - LENS_R, LENS_R * 2, LENS_R * 2);
  ctx.drawImage(source,
    localX - srcW / 2, localY - srcH / 2, srcW, srcH,
    mag.x - LENS_R, mag.y - LENS_R, LENS_R * 2, LENS_R * 2);
  // Glass sheen.
  const sheen = ctx.createLinearGradient(mag.x - LENS_R, mag.y - LENS_R, mag.x + LENS_R, mag.y + LENS_R);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(mag.x - LENS_R, mag.y - LENS_R, LENS_R * 2, LENS_R * 2);
  ctx.restore();

  // Brass rim and handle.
  ctx.beginPath();
  ctx.arc(mag.x, mag.y, LENS_R, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9933a';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mag.x, mag.y, LENS_R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(90,58,20,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mag.x, mag.y, LENS_R - 6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,220,160,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const hx = mag.x + Math.cos(Math.PI / 4) * (LENS_R + 4);
  const hy = mag.y + Math.sin(Math.PI / 4) * (LENS_R + 4);
  line(ctx, hx, hy, hx + 52, hy + 52, '#7a4a2e', 17);
  line(ctx, hx, hy, hx + 52, hy + 52, '#9a6238', 9);
  circ(ctx, mag.x, mag.y, 3.4, 'rgba(255,215,110,0.9)');
}
