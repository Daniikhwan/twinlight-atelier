// Scenes 3 & 4 — Observatorium Gunung (mountain observatory) and Terumbu
// Karang (coral reef). Starlight, pine silhouettes, fish and bubbles; the
// right-hand paintings hide nine and ten changes respectively.
import { sky, rr, circ, ell, poly, line, curve, text, glow, speckles, vignette, INK } from './paint.js';

function pine(ctx, x, baseY, h, color) {
  rr(ctx, x - 4, baseY - h * 0.22, 8, h * 0.22, 2, '#3a2a34');
  for (let i = 0; i < 3; i++) {
    const w = h * (0.52 - i * 0.13);
    const y = baseY - h * 0.16 - i * h * 0.26;
    poly(ctx, [[x - w / 2, y], [x, y - h * 0.42], [x + w / 2, y]], color);
  }
}

export const observatoryScene = {
  id: 'observatory',
  name: 'Observatorium Gunung',
  subtitle: 'Menghitung bintang di atas awan',
  timeLimit: 180,
  ambience: 'night',
  diffs: [
    { id: 'comet', x: 118, y: 78, r: 36, label: 'Komet menghilang' },
    { id: 'constellation', x: 252, y: 66, r: 30, label: 'Satu bintang rasi padam' },
    { id: 'moon', x: 474, y: 82, r: 36, label: 'Bayangan bulan bergeser' },
    { id: 'slit', x: 287, y: 220, r: 42, label: 'Celah kubah bergeser' },
    { id: 'telescope', x: 404, y: 286, r: 36, label: 'Teleskop berganti warna' },
    { id: 'window', x: 150, y: 366, r: 30, label: 'Jendela pondok padam' },
    { id: 'owl', x: 484, y: 336, r: 32, label: 'Burung hantu tertidur' },
    { id: 'pine', x: 74, y: 408, r: 34, label: 'Satu pinus tumbang' },
    { id: 'lantern', x: 398, y: 448, r: 30, label: 'Lentera jalan padam' },
  ],
  paint(ctx, m, t) {
    sky(ctx, [[0, '#141433'], [0.5, '#2c2a5e'], [0.8, '#4a3a72'], [1, '#5d4470']]);
    speckles(ctx, 1234, 150, 0, 0, 560, 300, '#e8ecff', 1.6);
    // Twinkling bright stars on the shared clock.
    for (let i = 0; i < 14; i++) {
      const x = (i * 83 + 30) % 540 + 10;
      const y = (i * 47) % 210 + 18;
      const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.9);
      glow(ctx, x, y, 9 + tw * 6, `rgba(220,230,255,${0.25 + tw * 0.3})`);
      circ(ctx, x, y, 2, '#ffffff');
    }
    // Comet with a fading tail.
    if (!m.has('comet')) { // <- the comet vanishes
      for (let i = 0; i < 5; i++) {
        line(ctx, 118 - i * 4, 78 + i * 2, 52 - i * 7, 40 + i * 5,
          `rgba(170,220,255,${0.5 - i * 0.09})`, 5 - i * 0.8);
      }
      glow(ctx, 118, 78, 26, 'rgba(190,230,255,0.7)');
      circ(ctx, 118, 78, 6, '#ffffff');
    }
    // A named constellation; one star quietly goes out.
    const stars = [[206, 96], [228, 74], [252, 66], [276, 82], [296, 58]];
    for (let i = 0; i < stars.length - 1; i++) {
      line(ctx, stars[i][0], stars[i][1], stars[i + 1][0], stars[i + 1][1], 'rgba(190,205,255,0.4)', 1.6);
    }
    stars.forEach(([x, y], i) => {
      if (i === 2 && m.has('constellation')) return; // <- star missing
      glow(ctx, x, y, 12, 'rgba(210,225,255,0.55)');
      circ(ctx, x, y, 3.2, '#ffffff');
    });
    // Moon; its shadow bite moves to the other side.
    glow(ctx, 474, 82, 66, 'rgba(240,240,210,0.35)');
    circ(ctx, 474, 82, 34, '#fdf3d0');
    circ(ctx, m.has('moon') ? 458 : 490, 72, 29, '#232350'); // <- shadow shifts
    circ(ctx, 466, 96, 5, 'rgba(210,195,160,0.6)');
    circ(ctx, 484, 104, 4, 'rgba(210,195,160,0.5)');
    // Layered mountain ridges with snow caps.
    poly(ctx, [[0, 320], [90, 220], [170, 300], [260, 236], [360, 316], [450, 248], [560, 318], [560, 500], [0, 500]], '#35305e');
    for (const [x, y] of [[90, 220], [260, 236], [450, 248]]) {
      poly(ctx, [[x - 22, y + 26], [x, y], [x + 22, y + 26], [x + 8, y + 18], [x, y + 28], [x - 9, y + 17]], '#e8ecff');
    }
    poly(ctx, [[0, 500], [0, 392], [150, 348], [330, 380], [470, 352], [560, 388], [560, 500]], '#26304e');
    // Drifting mist bands, identical in both paintings.
    for (let i = 0; i < 3; i++) {
      const y = 330 + i * 34;
      const drift = Math.sin(t * 0.18 + i * 2) * 18;
      ell(ctx, 150 + drift, y, 170, 13, 'rgba(210,220,245,0.13)');
      ell(ctx, 420 - drift, y + 10, 150, 11, 'rgba(210,220,245,0.1)');
    }
    // Observatory: stone base, great dome, open slit.
    rr(ctx, 196, 300, 168, 86, 6, '#8a7a96', INK);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        rr(ctx, 204 + col * 32 + (row % 2) * 14, 308 + row * 19, 28, 15, 3, 'rgba(255,255,255,0.1)');
      }
    }
    rr(ctx, 262, 338, 36, 48, 14, '#4a3560', INK);
    circ(ctx, 290, 364, 3.4, '#ffd76e');
    rr(ctx, 216, 322, 20, 26, 9, '#ffd76e', INK);
    rr(ctx, 326, 322, 20, 26, 9, '#ffd76e', INK);
    ctx.beginPath();
    ctx.arc(280, 302, 96, Math.PI, 0);
    ctx.closePath();
    const domeGrad = ctx.createLinearGradient(184, 206, 376, 302);
    domeGrad.addColorStop(0, '#cfd6ea'); domeGrad.addColorStop(0.55, '#8a93b8'); domeGrad.addColorStop(1, '#5d6690');
    ctx.fillStyle = domeGrad;
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (const dx of [-62, -32, 32, 62]) {
      curve(ctx, 280 + dx, 300, 280 + dx * 0.72, 238, 280, 208, 'rgba(60,66,100,0.5)', 2);
    }
    // The slit: a dark band up the dome, shifted in the twin painting.
    const slitX = m.has('slit') ? 306 : 268; // <- slit slides sideways
    poly(ctx, [[slitX - 15, 302], [slitX - 6, 214], [slitX + 16, 210], [slitX + 17, 302]], '#1d1d3d', INK);
    poly(ctx, [[slitX - 6, 214], [slitX + 16, 210], [slitX + 20, 196], [slitX - 2, 200]], '#3a3f66', INK);
    circ(ctx, 280, 200, 7, '#e8b64c', INK);
    // Telescope on the terrace, aimed at the constellation.
    ctx.save();
    ctx.translate(404, 300);
    ctx.rotate(-0.62);
    rr(ctx, -52, -13, 104, 26, 12, m.has('telescope') ? '#c73e54' : '#2e7d7b', INK); // <- recolour
    rr(ctx, 38, -16, 18, 32, 6, '#e8b64c', INK);
    rr(ctx, -64, -8, 14, 16, 4, '#33284a', INK);
    circ(ctx, 47, 0, 8, '#bfe8ff');
    ctx.restore();
    line(ctx, 404, 306, 382, 362, '#4a3a58', 6);
    line(ctx, 404, 306, 428, 362, '#4a3a58', 6);
    line(ctx, 404, 306, 404, 366, '#4a3a58', 6);
    rr(ctx, 368, 362, 76, 10, 3, '#5d4a6e', INK);
    // Astronomer's cabin with a smoking chimney.
    rr(ctx, 104, 352, 96, 58, 4, '#7a5240', INK);
    for (let i = 0; i < 4; i++) line(ctx, 106, 364 + i * 12, 198, 364 + i * 12, 'rgba(50,30,30,0.45)', 2);
    poly(ctx, [[94, 354], [152, 318], [210, 354]], '#4a3560', INK);
    poly(ctx, [[94, 354], [152, 318], [210, 354], [196, 354], [152, 328], [108, 354]], '#e8ecff');
    rr(ctx, 176, 322, 16, 26, 2, '#6e5a72', INK);
    for (let i = 0; i < 3; i++) {
      const rise = (t * 16 + i * 22) % 64;
      ell(ctx, 184 + rise * 0.35, 314 - rise, 7 + rise / 5, 5 + rise / 7,
        `rgba(230,235,250,${0.34 - rise / 220})`);
    }
    rr(ctx, 138, 354, 24, 24, 3, m.has('window') ? '#2c2a4a' : '#ffd76e', INK); // <- window dark
    line(ctx, 150, 354, 150, 378, INK, 2);
    line(ctx, 138, 366, 162, 366, INK, 2);
    rr(ctx, 112, 372, 20, 38, 8, '#4a2c34', INK);
    // Pine forest foreground; one tree is felled in the twin.
    pine(ctx, 34, 472, 130, '#1d2c44');
    if (!m.has('pine')) pine(ctx, 74, 462, 108, '#24365a'); // <- pine missing
    pine(ctx, 116, 486, 92, '#1d2c44');
    pine(ctx, 508, 478, 122, '#1d2c44');
    pine(ctx, 544, 462, 96, '#24365a');
    pine(ctx, 238, 494, 74, '#16223a');
    pine(ctx, 330, 498, 64, '#16223a');
    // Snowy ground and the lantern-lit path.
    ell(ctx, 280, 512, 340, 42, '#aebadd');
    poly(ctx, [[268, 500], [292, 500], [330, 404], [306, 404]], 'rgba(240,244,255,0.55)');
    const pathLantern = (x, y, lit) => {
      line(ctx, x, y + 26, x, y, '#2c2440', 4);
      if (lit) glow(ctx, x, y - 8, 30, 'rgba(255,210,130,0.55)');
      rr(ctx, x - 8, y - 18, 16, 20, 3, lit ? '#ffd76e' : '#3a3f5e', INK);
      poly(ctx, [[x - 11, y - 18], [x, y - 28], [x + 11, y - 18]], '#2c2440', INK);
    };
    pathLantern(300, 424, true);
    pathLantern(398, 456, !m.has('lantern')); // <- lantern goes out
    pathLantern(216, 462, true);
    // Owl on a branch, eyes open — or asleep in the twin painting.
    curve(ctx, 430, 372, 484, 356, 548, 366, '#3a2a34', 9);
    ell(ctx, 484, 338, 19, 24, '#8a6a52');
    ell(ctx, 484, 346, 12, 15, '#e8d3ae');
    circ(ctx, 484, 316, 15, '#9a7a5e');
    poly(ctx, [[472, 306], [476, 294], [482, 304]], '#8a6a52');
    poly(ctx, [[496, 306], [492, 294], [486, 304]], '#8a6a52');
    if (m.has('owl')) { // <- eyes closed, fast asleep
      curve(ctx, 472, 316, 477, 320, 482, 316, '#3a2a34', 2.6);
      curve(ctx, 486, 316, 491, 320, 496, 316, '#3a2a34', 2.6);
      text(ctx, 'z', 508, 296, 20, '#cfd6ea');
      text(ctx, 'z', 520, 280, 15, '#cfd6ea');
    } else {
      circ(ctx, 477, 316, 5.4, '#fdf3d0'); circ(ctx, 491, 316, 5.4, '#fdf3d0');
      circ(ctx, 477, 316, 2.6, '#241a30'); circ(ctx, 491, 316, 2.6, '#241a30');
    }
    poly(ctx, [[480, 324], [488, 324], [484, 330]], '#e8a13a');
    vignette(ctx);
  },
};

function fish(ctx, x, y, s, body, fin, flip = 1, stripes = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  ell(ctx, 0, 0, 26, 13, body);
  poly(ctx, [[-22, 0], [-40, -14], [-40, 14]], fin);
  poly(ctx, [[-2, -11], [10, -20], [14, -9]], fin);
  poly(ctx, [[2, 10], [12, 18], [16, 8]], fin);
  for (let i = 0; i < stripes; i++) {
    const sx = 8 - i * 13;
    curve(ctx, sx, -12, sx - 5, 0, sx, 12, '#fdf6e3', 5);
  }
  circ(ctx, 16, -3, 3.4, '#fdf6e3');
  circ(ctx, 17, -3, 1.8, '#1d2c44');
  curve(ctx, 20, 4, 24, 6, 20, 8, 'rgba(30,40,70,0.6)', 1.8);
  ctx.restore();
}

export const reefScene = {
  id: 'reef',
  name: 'Terumbu Karang',
  subtitle: 'Kota kecil di bawah permukaan',
  timeLimit: 195,
  ambience: 'bubbles',
  diffs: [
    { id: 'clownstripes', x: 148, y: 150, r: 36, label: 'Garis ikan badut berkurang' },
    { id: 'angelfish', x: 408, y: 118, r: 34, label: 'Ikan malaikat hilang' },
    { id: 'fishcolor', x: 300, y: 208, r: 36, label: 'Ikan berganti warna' },
    { id: 'jellyfish', x: 492, y: 210, r: 34, label: 'Ubur-ubur berganti warna' },
    { id: 'bubbles', x: 238, y: 292, r: 32, label: 'Gelembung berkurang' },
    { id: 'turtle', x: 120, y: 316, r: 68, label: 'Penyu menoleh arah lain' },
    { id: 'coral', x: 446, y: 356, r: 36, label: 'Cabang karang patah' },
    { id: 'shell', x: 316, y: 452, r: 32, label: 'Kerang berganti warna' },
    { id: 'starfish', x: 176, y: 458, r: 32, label: 'Bintang laut muncul' },
    { id: 'seaweed', x: 512, y: 398, r: 44, label: 'Rumput laut memendek' },
  ],
  paint(ctx, m, t) {
    sky(ctx, [[0, '#7fd4e8'], [0.35, '#3aa8c8'], [0.72, '#1d6f9e'], [1, '#144a78']]);
    // Sun rays slanting through the water, swaying together.
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(t * 0.4 + i) * 12;
      poly(ctx, [[40 + i * 118 + sway, 0], [96 + i * 118 + sway, 0],
        [150 + i * 118 + sway, 500], [60 + i * 118 + sway, 500]], 'rgba(255,246,200,0.09)');
    }
    speckles(ctx, 555, 90, 0, 0, 560, 470, '#e8fbff', 1.8);
    // Distant reef silhouettes and a far school of fish.
    poly(ctx, [[0, 500], [0, 380], [90, 340], [180, 396], [260, 500]], 'rgba(20,80,110,0.55)');
    poly(ctx, [[560, 500], [560, 366], [470, 330], [396, 400], [330, 500]], 'rgba(20,80,110,0.5)');
    for (let i = 0; i < 9; i++) {
      const x = 60 + i * 26 + Math.sin(t * 0.7 + i) * 5;
      const y = 66 + (i % 3) * 16;
      ell(ctx, x, y, 9, 4, 'rgba(230,248,255,0.65)');
      poly(ctx, [[x - 8, y], [x - 15, y - 5], [x - 15, y + 5]], 'rgba(230,248,255,0.65)');
    }
    // Sandy floor with ripples.
    const sand = ctx.createLinearGradient(0, 420, 0, 500);
    sand.addColorStop(0, '#f2ddae'); sand.addColorStop(1, '#dfc08a');
    ctx.fillStyle = sand;
    ctx.beginPath();
    ctx.moveTo(0, 446);
    ctx.quadraticCurveTo(180, 418, 330, 440);
    ctx.quadraticCurveTo(460, 458, 560, 438);
    ctx.lineTo(560, 500); ctx.lineTo(0, 500);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      curve(ctx, 30 + i * 76, 472 + (i % 2) * 12, 58 + i * 76, 464 + (i % 2) * 12, 88 + i * 76, 472 + (i % 2) * 12,
        'rgba(180,150,100,0.55)', 2.4);
    }
    // Anemone with the clownfish hovering over it.
    for (let i = 0; i < 12; i++) {
      const x = 104 + i * 8;
      const sway = Math.sin(t * 1.8 + i * 0.9) * 5;
      curve(ctx, x, 238, x + sway, 208, x + sway * 1.6, 192, i % 2 ? '#e88ab0' : '#d66a9e', 6);
      circ(ctx, x + sway * 1.6, 192, 4.4, '#ffd7e8');
    }
    ell(ctx, 148, 244, 58, 16, '#b84a7d');
    const clownBob = Math.sin(t * 1.5) * 4;
    fish(ctx, 148, 150 + clownBob, 1.05, '#f28c38', '#e06a28', 1, m.has('clownstripes') ? 2 : 3); // <- stripe lost
    fish(ctx, 96, 196 - clownBob, 0.62, '#f28c38', '#e06a28', 1, 3);
    // Angelfish pair near the top right; one vanishes.
    if (!m.has('angelfish')) fish(ctx, 408, 118 + Math.sin(t * 1.2) * 4, 0.95, '#f2c14e', '#2c2a4a', -1, 2); // <- gone
    fish(ctx, 462, 158 - Math.sin(t * 1.2) * 4, 0.8, '#f2c14e', '#2c2a4a', -1, 2);
    // The big blue tang that turns purple in the twin.
    fish(ctx, 300, 208 + Math.sin(t * 1.1 + 2) * 5, 1.25,
      m.has('fishcolor') ? '#8a5ac8' : '#2a6fd8', '#f2c14e', 1, 0); // <- recolour
    fish(ctx, 212, 96 + Math.sin(t * 1.3) * 4, 0.7, '#e14b6e', '#b83a5a', 1, 1);
    fish(ctx, 352, 300 - Math.sin(t * 1.4) * 4, 0.66, '#3ec8a8', '#2a9d84', -1, 1);
    // Jellyfish pulsing in the corner.
    const jellyY = 210 + Math.sin(t * 0.9) * 8;
    const jellyColor = m.has('jellyfish') ? 'rgba(120,220,255,0.75)' : 'rgba(255,160,210,0.75)'; // <- recolour
    ctx.beginPath();
    ctx.arc(492, jellyY, 30, Math.PI, 0);
    ctx.quadraticCurveTo(492, jellyY + 16, 462, jellyY);
    ctx.closePath();
    ctx.fillStyle = jellyColor;
    ctx.fill();
    circ(ctx, 480, jellyY - 14, 5, 'rgba(255,255,255,0.6)');
    circ(ctx, 500, jellyY - 20, 4, 'rgba(255,255,255,0.5)');
    for (let i = 0; i < 5; i++) {
      const x = 470 + i * 11;
      curve(ctx, x, jellyY + 6, x + Math.sin(t * 2.4 + i * 1.4) * 7, jellyY + 34,
        x + Math.sin(t * 2.4 + i * 1.4 + 1) * 9, jellyY + 58, jellyColor, 4);
    }
    // Turtle gliding left; in the twin it looks the other way.
    const turtleBob = Math.sin(t * 0.9) * 4;
    ctx.save();
    ctx.translate(120, 316 + turtleBob);
    ell(ctx, -34, 16, 20, 9, '#5a9e6a', 0.7);
    ell(ctx, 30, 18, 22, 9, '#5a9e6a', -0.6 + Math.sin(t * 1.6) * 0.14);
    ell(ctx, 0, 0, 52, 34, '#3f7d52');
    ell(ctx, 0, -3, 42, 26, '#5a9e6a');
    for (const [x, y, r] of [[-22, -9, 11], [2, -13, 13], [25, -5, 9], [-9, 9, 10], [15, 10, 9]]) {
      ell(ctx, x, y, r, r * 0.78, 'rgba(46,94,62,0.7)');
      ell(ctx, x - 2, y - 2, r * 0.55, r * 0.4, 'rgba(120,190,130,0.55)');
    }
    const headX = m.has('turtle') ? -62 : 62; // <- head turns around
    circ(ctx, headX, -8, 14, '#6ab07a');
    circ(ctx, headX + (m.has('turtle') ? -5 : 5), -12, 2.6, '#1d2c44');
    curve(ctx, headX + (m.has('turtle') ? -10 : 2), -2, headX + (m.has('turtle') ? -6 : 6), 1,
      headX + (m.has('turtle') ? -2 : 10), -2, '#2e5e3e', 2);
    ctx.restore();
    // Bubble column from the clam; fewer bubbles in the twin.
    const bubbleCount = m.has('bubbles') ? 3 : 6; // <- count changes
    for (let i = 0; i < bubbleCount; i++) {
      const rise = (t * 34 + i * 44) % 190;
      const x = 238 + Math.sin(t * 2 + i * 2.1) * 7;
      const y = 398 - rise;
      circ(ctx, x, y, 4 + (i % 3) * 2, 'rgba(230,250,255,0.35)', 'rgba(255,255,255,0.75)');
      circ(ctx, x - 2, y - 2, 1.6, 'rgba(255,255,255,0.9)');
    }
    // Giant clam with a pearl.
    ell(ctx, 238, 428, 42, 20, '#8a6ab8');
    ell(ctx, 238, 414, 40, 17, '#a88ad0');
    for (let i = 0; i < 6; i++) curve(ctx, 206 + i * 13, 402, 208 + i * 13, 416, 206 + i * 13, 430, 'rgba(90,60,140,0.6)', 2.4);
    circ(ctx, 238, 420, 9, '#fdf6ff');
    circ(ctx, 235, 417, 3, '#ffffff');
    // Branching coral; the top branch snaps off in the twin.
    const branch = (x, y, len, angle, w) => {
      const x2 = x + Math.cos(angle) * len;
      const y2 = y + Math.sin(angle) * len;
      line(ctx, x, y, x2, y2, '#e87a5a', w);
      circ(ctx, x2, y2, w / 2 + 1.5, '#ffb08a');
      return [x2, y2];
    };
    let [bx, by] = branch(446, 446, 52, -Math.PI / 2, 13);
    const [lx, ly] = branch(bx, by, 40, -Math.PI / 2 - 0.55, 9);
    branch(lx, ly, 28, -Math.PI / 2 - 0.9, 6);
    branch(lx, ly, 24, -Math.PI / 2 - 0.15, 6);
    const [rx, ry] = branch(bx, by, 42, -Math.PI / 2 + 0.5, 9);
    branch(rx, ry, 26, -Math.PI / 2 + 0.85, 6);
    if (!m.has('coral')) { // <- top branch missing
      const [tx, ty] = branch(bx, by, 44, -Math.PI / 2 + 0.05, 8);
      branch(tx, ty, 24, -Math.PI / 2 - 0.4, 5);
      branch(tx, ty, 22, -Math.PI / 2 + 0.45, 5);
    }
    // Tube sponges and brain coral for camouflage.
    for (const [x, h, c] of [[58, 64, '#f2c14e'], [84, 44, '#e8a13a'], [402, 52, '#b88ad8']]) {
      rr(ctx, x - 11, 448 - h, 22, h, 9, c, INK);
      ell(ctx, x, 448 - h, 11, 5, 'rgba(60,40,80,0.55)');
    }
    ell(ctx, 356, 448, 40, 24, '#d66a9e');
    for (let i = 0; i < 4; i++) {
      curve(ctx, 326, 436 + i * 9, 356, 428 + i * 9, 386, 436 + i * 9, 'rgba(150,60,110,0.7)', 3);
    }
    // Shell on the sand that changes colour.
    ctx.save();
    ctx.translate(316, 452);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i * Math.PI) / 6;
      line(ctx, 0, 8, Math.cos(a) * 24, 8 + Math.sin(a) * 24,
        m.has('shell') ? '#3ec8a8' : '#f2a65a', 7); // <- recolour
    }
    ell(ctx, 0, 10, 10, 6, m.has('shell') ? '#2a9d84' : '#d67f3a');
    ctx.restore();
    // Starfish that only exists in the twin painting.
    if (m.has('starfish')) { // <- extra creature
      ctx.save();
      ctx.translate(176, 458);
      ctx.rotate(0.4);
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 ? 11 : 26;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      poly(ctx, pts, '#f28c38', INK);
      circ(ctx, 0, 0, 4, '#ffd76e');
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        circ(ctx, Math.cos(a) * 15, Math.sin(a) * 15, 2.6, '#ffd76e');
      }
      ctx.restore();
    }
    // Pebbles where the starfish would be, so the sand is never bare.
    ell(ctx, 150, 472, 16, 7, '#cbb086');
    ell(ctx, 206, 478, 20, 8, '#bfa478');
    // Seaweed forest on the right; the tall blade is cropped in the twin.
    const weed = (x, h, c, phase) => {
      ctx.beginPath();
      ctx.moveTo(x, 462);
      for (let s = 1; s <= 4; s++) {
        const y = 462 - (h * s) / 4;
        const sway = Math.sin(t * 1.4 + phase + s * 0.8) * 7 * (s / 4);
        ctx.lineTo(x + sway, y);
      }
      ctx.strokeStyle = c;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.stroke();
    };
    weed(478, 96, '#2e8a5a', 0);
    weed(512, m.has('seaweed') ? 62 : 132, '#3aa86a', 1.7); // <- shortened
    weed(540, 108, '#2e8a5a', 3.2);
    weed(30, 84, '#2e8a5a', 2.4);
    vignette(ctx);
  },
};
