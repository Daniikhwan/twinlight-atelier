// Found-difference rings, mistake crosses, hint glow, particles and the
// keyboard reticle — everything drawn on top of the two paintings.
import { circ, line, text } from './paint.js';
import { PANELS } from './hud.js';

// A gold ring with a soft halo, pulsing gently; drawn on BOTH panels.
export function drawFoundRings(ctx, game, t) {
  for (const d of game.activeDiffs) {
    if (!game.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(t * 3.2 + d.x * 0.02) * 0.06;
    for (const p of PANELS) {
      const x = p.x + d.x;
      const y = p.y + d.y;
      const r = Math.max(26, d.r * 0.92) * pulse;
      ctx.beginPath();
      ctx.arc(x, y, r + 7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(232,161,58,0.35)';
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd76e';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(90,50,10,0.55)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Little star badge at the top of the ring.
      circ(ctx, x, y - r, 10, '#e8a13a', '#ffd98e');
      text(ctx, '✓', x, y - r + 1, 12, '#3a2410');
    }
  }
}

// Dashed reveal rings for differences never found (time-up screen).
export function drawRevealRings(ctx, game, t) {
  ctx.save();
  ctx.setLineDash([8, 7]);
  ctx.lineDashOffset = -t * 22;
  for (const d of game.activeDiffs) {
    if (game.found.has(d.id)) continue;
    for (const p of PANELS) {
      ctx.beginPath();
      ctx.arc(p.x + d.x, p.y + d.y, Math.max(26, d.r * 0.92), 0, Math.PI * 2);
      ctx.strokeStyle = '#ff8a7a';
      ctx.lineWidth = 3.6;
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Red X where a wrong click landed, fading out.
export function drawWrongMarks(ctx, game) {
  for (const mark of game.wrongMarks) {
    const age = game.now - mark.at;
    if (age > 0.9) continue;
    const p = PANELS[mark.panel];
    const x = p.x + mark.x;
    const y = p.y + mark.y;
    const s = 15 + age * 8;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.beginPath();
    ctx.arc(x, y, s + 8, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(225,75,75,0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, x - s, y - s, x + s, y + s, '#e14b4b', 6);
    line(ctx, x - s, y + s, x + s, y - s, '#e14b4b', 6);
    ctx.restore();
  }
}

// Hint: a warm pool of light over one quadrant of both panels for 2 seconds.
// It narrows the search without ever pointing at the exact spot.
export function drawHintGlow(ctx, game) {
  if (!game.hintGlow || game.now > game.hintGlow.until) return;
  const left = game.hintGlow.until - game.now;
  const alpha = Math.min(1, left / 0.5) * (0.75 + 0.25 * Math.sin(game.now * 6));
  for (const p of PANELS) {
    const x = p.x + game.hintGlow.quadrantX;
    const y = p.y + game.hintGlow.quadrantY;
    const g = ctx.createRadialGradient(x + 140, y + 125, 20, x + 140, y + 125, 230);
    g.addColorStop(0, `rgba(255,215,110,${0.34 * alpha})`);
    g.addColorStop(1, 'rgba(255,215,110,0)');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 16);
    ctx.clip();
    ctx.fillStyle = g;
    ctx.fillRect(x - 60, y - 60, 400, 370);
    ctx.strokeStyle = `rgba(255,215,110,${0.65 * alpha})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 9]);
    ctx.strokeRect(x + 6, y + 6, 268, 238);
    ctx.restore();
  }
}

export function spawnBurst(game, panel, x, y) {
  const p = PANELS[panel];
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 60 + Math.random() * 150;
    game.particles.push({
      x: p.x + x, y: p.y + y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      born: game.now, life: 0.75 + Math.random() * 0.4,
      size: 2.4 + Math.random() * 3.4,
      color: ['#ffd76e', '#ffb056', '#fdf0d0', '#8fe3d0'][i % 4],
    });
  }
}

export function drawParticles(ctx, game) {
  for (const pt of game.particles) {
    const age = game.now - pt.born;
    if (age > pt.life) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / pt.life;
    circ(ctx, pt.x, pt.y, pt.size, pt.color);
    ctx.restore();
  }
}

export function drawFloaters(ctx, game) {
  for (const f of game.floaters) {
    const age = game.now - f.born;
    if (age > 1.25) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 1.25;
    text(ctx, f.text, f.x, f.y - age * 52, 27, f.color);
    ctx.restore();
  }
}

// Keyboard reticle: a clear crosshair ring on the active panel.
export function drawReticle(ctx, game, t) {
  if (!game.reticle.visible || game.mode !== 'playing') return;
  const p = PANELS[game.reticle.panel];
  const x = p.x + game.reticle.x;
  const y = p.y + game.reticle.y;
  const r = 24 + Math.sin(t * 5) * 2.5;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(40,24,54,0.7)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    line(ctx, x + dx * (r - 7), y + dy * (r - 7), x + dx * (r + 9), y + dy * (r + 9), '#ffffff', 3.4);
  }
  circ(ctx, x, y, 3, '#ffd76e');
  ctx.restore();
}
