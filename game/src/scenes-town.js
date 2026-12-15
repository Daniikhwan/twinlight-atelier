// Scenes 5 & 6 — Toko Roti Senja (cosy bakery) and Stasiun Senja (dusk
// station). The busiest paintings: eleven and twelve changes to hunt down.
import { sky, rr, circ, ell, poly, line, curve, text, glow, bird, vignette, planks, INK } from './paint.js';

function croissant(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ell(ctx, 0, 0, 17, 10, '#e0a458');
  ell(ctx, -14, 3, 9, 7, '#d18f3e', 0.5);
  ell(ctx, 14, 3, 9, 7, '#d18f3e', -0.5);
  curve(ctx, -8, -8, -6, 0, -8, 8, '#b87a34', 2.2);
  curve(ctx, 8, -8, 6, 0, 8, 8, '#b87a34', 2.2);
  ctx.restore();
}

export const bakeryScene = {
  id: 'bakery',
  name: 'Toko Roti Senja',
  subtitle: 'Hangat, manis, dan kucing penjaga etalase',
  timeLimit: 210,
  ambience: 'bakery',
  diffs: [
    { id: 'bunting', x: 280, y: 62, r: 30, label: 'Bendera hias berganti warna' },
    { id: 'sign', x: 148, y: 92, r: 38, label: 'Huruf papan toko berubah' },
    { id: 'clock', x: 452, y: 112, r: 36, label: 'Jarum jam berpindah' },
    { id: 'jar', x: 104, y: 204, r: 30, label: 'Toples berganti warna' },
    { id: 'oven', x: 262, y: 258, r: 38, label: 'Api oven padam' },
    { id: 'menu', x: 474, y: 216, r: 34, label: 'Harga di menu berubah' },
    { id: 'cherry', x: 118, y: 302, r: 32, label: 'Ceri kue hilang' },
    { id: 'croissants', x: 242, y: 352, r: 36, label: 'Croissant berkurang satu' },
    { id: 'cup', x: 372, y: 360, r: 30, label: 'Cangkir berganti warna' },
    { id: 'plant', x: 514, y: 306, r: 32, label: 'Daun tanaman hilang' },
    { id: 'cat', x: 452, y: 414, r: 36, label: 'Kucing tertidur' },
  ],
  paint(ctx, m, t) {
    sky(ctx, [[0, '#f7e3c2'], [0.6, '#f2d3a8'], [1, '#e8bc8a']]);
    // Wallpaper dots and wainscot.
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 14; col++) {
        circ(ctx, 24 + col * 40 + (row % 2) * 20, 30 + row * 44, 3, 'rgba(190,130,90,0.35)');
      }
    }
    rr(ctx, 0, 408, 560, 92, 0, '#a8744e');
    for (let i = 0; i < 9; i++) line(ctx, i * 68, 408, i * 68, 500, 'rgba(90,55,35,0.5)', 3);
    line(ctx, 0, 408, 560, 408, '#8a5a3a', 5);
    // Bunting across the top; the middle flag changes colour.
    curve(ctx, -4, 26, 280, 84, 564, 22, '#8a5a3a', 2.6);
    const flagColors = ['#e14b6e', '#f2a65a', '#3ec8a8', '#f2c14e', '#8a6ab8', '#e88ab0', '#5ab0e8'];
    for (let i = 0; i < 11; i++) {
      const k = (i + 0.5) / 11;
      const x = -4 + k * 568;
      const y = (1 - k) * (1 - k) * 26 + 2 * (1 - k) * k * 84 + k * k * 22;
      let color = flagColors[i % flagColors.length];
      if (i === 5 && m.has('bunting')) color = '#2c4a8a'; // <- flag recolours
      poly(ctx, [[x - 15, y], [x + 15, y], [x, y + 30]], color, INK);
    }
    // Shop sign.
    rr(ctx, 58, 66, 180, 54, 10, '#7a3a4a', INK);
    rr(ctx, 64, 72, 168, 42, 8, '#fdf0d0');
    text(ctx, m.has('sign') ? 'ROTA' : 'ROTI', 148, 94, 36, '#7a3a4a'); // <- letter changes
    croissant(ctx, 84, 94, 0.7);
    croissant(ctx, 212, 94, 0.7);
    // Wall clock; the hands jump an hour in the twin.
    circ(ctx, 452, 112, 40, '#fdf6e3', INK);
    circ(ctx, 452, 112, 34, '#fffaf0');
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(ctx, 452 + Math.cos(a) * 28, 112 + Math.sin(a) * 28,
        452 + Math.cos(a) * 32, 112 + Math.sin(a) * 32, '#7a5a44', 2.4);
    }
    const hourAngle = m.has('clock') ? -Math.PI / 2 + (5 * Math.PI) / 6 : -Math.PI / 2 + (4 * Math.PI) / 6; // <- hour moves
    line(ctx, 452, 112, 452 + Math.cos(hourAngle) * 18, 112 + Math.sin(hourAngle) * 18, '#4a2c34', 5);
    line(ctx, 452, 112, 452 + 24, 112 - 10, '#4a2c34', 3.4);
    circ(ctx, 452, 112, 4, '#c73e54');
    // Shelves with jars, loaves and tins.
    const shelf = (y) => { rr(ctx, 34, y, 196, 10, 3, '#8a5a3a', INK); };
    shelf(222); shelf(158);
    const jar = (x, y, body, lid) => {
      rr(ctx, x - 15, y - 34, 30, 34, 6, body, INK);
      rr(ctx, x - 12, y - 42, 24, 10, 3, lid, INK);
      circ(ctx, x - 6, y - 20, 3.4, 'rgba(255,255,255,0.55)');
    };
    jar(62, 222, '#e88ab0', '#8a2f3a');
    jar(104, 222, m.has('jar') ? '#5ab0e8' : '#f2c14e', '#8a2f3a'); // <- jar recolours
    jar(146, 222, '#7fb069', '#5a7d3a');
    jar(190, 222, '#f28c38', '#8a4a2a');
    for (const [x, c] of [[66, '#d18f3e'], [112, '#e0a458'], [158, '#c47f34'], [202, '#e0a458']]) {
      ell(ctx, x, 146, 20, 12, c);
      for (const dx of [-10, 0, 10]) curve(ctx, x + dx - 4, 138, x + dx, 142, x + dx + 4, 138, '#a86a28', 2.2);
    }
    // Brick oven with a living fire — or cold ashes in the twin.
    rr(ctx, 196, 176, 132, 132, 10, '#b85a44', INK);
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 4; col++) {
        rr(ctx, 202 + col * 32 + (row % 2) * 15, 182 + row * 21, 28, 17, 3, 'rgba(255,220,200,0.16)');
      }
    }
    ctx.beginPath();
    ctx.arc(262, 268, 44, Math.PI, 0);
    ctx.lineTo(306, 308); ctx.lineTo(218, 308);
    ctx.closePath();
    ctx.fillStyle = '#3a2430';
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    if (!m.has('oven')) { // <- the fire goes out
      const flicker = Math.sin(t * 9) * 3 + Math.sin(t * 23) * 1.6;
      glow(ctx, 262, 272, 56, 'rgba(255,150,70,0.55)');
      poly(ctx, [[238, 300], [250, 262 + flicker], [262, 292], [274, 256 - flicker], [288, 300]], '#f28c38');
      poly(ctx, [[248, 300], [258, 276 - flicker], [268, 300]], '#ffd76e');
      ell(ctx, 262, 302, 30, 6, '#8a3a2a');
    } else {
      ell(ctx, 262, 298, 32, 8, '#6e6a72');
      ell(ctx, 248, 292, 12, 6, '#8a8692');
      ell(ctx, 278, 293, 10, 5, '#7a7682');
    }
    rr(ctx, 238, 152, 48, 26, 4, '#8a6a72', INK);
    // Menu board with chalk prices.
    rr(ctx, 420, 172, 108, 92, 6, '#3a4a44', INK);
    rr(ctx, 426, 178, 96, 80, 4, '#2e3d38');
    text(ctx, 'MENU', 474, 192, 16, '#ffd76e');
    text(ctx, 'roti .... 8', 474, 212, 14, '#e8f0e8');
    text(ctx, m.has('menu') ? 'kue .... 17' : 'kue .... 12', 474, 232, 14, '#e8f0e8'); // <- price changes
    text(ctx, 'kopi .... 6', 474, 252, 14, '#e8f0e8');
    // Glass display case with cakes.
    planks(ctx, 36, 386, 300, 78, '#8a5a3a', 'rgba(70,40,26,0.55)', 3);
    rr(ctx, 44, 300, 284, 90, 8, 'rgba(200,235,245,0.34)', INK);
    line(ctx, 58, 386, 150, 306, 'rgba(255,255,255,0.5)', 7);
    line(ctx, 210, 386, 272, 306, 'rgba(255,255,255,0.35)', 5);
    rr(ctx, 44, 344, 284, 6, 3, '#c9a86a');
    // Layer cake with its cherry.
    ell(ctx, 118, 342, 44, 8, '#fdf6e3');
    rr(ctx, 84, 316, 68, 24, 5, '#e88ab0', INK);
    rr(ctx, 92, 296, 52, 22, 5, '#fdf0d0', INK);
    for (let i = 0; i < 5; i++) circ(ctx, 96 + i * 12, 318, 5, '#fdf0d0');
    if (!m.has('cherry')) { // <- cherry missing
      circ(ctx, 118, 288, 9, '#d61f3a', INK);
      curve(ctx, 118, 280, 124, 272, 130, 270, '#5a7d3a', 2.4);
      circ(ctx, 114, 285, 2.6, 'rgba(255,255,255,0.8)');
    }
    // Cupcakes row.
    for (const [x, c] of [[196, '#8a6ab8'], [232, '#5ab0e8'], [268, '#e14b6e']]) {
      poly(ctx, [[x - 15, 342], [x + 15, 342], [x + 11, 318], [x - 11, 318]], '#e8c39a', INK);
      ell(ctx, x, 316, 16, 10, c);
      circ(ctx, x, 304, 5, '#d61f3a');
    }
    // Croissant tray — one fewer in the twin.
    ell(ctx, 242, 384, 74, 10, '#fdf6e3');
    const croissantSpots = [[196, 368], [242, 362], [288, 368], [220, 380], [266, 380]];
    croissantSpots.forEach(([x, y], i) => {
      if (i === 1 && m.has('croissants')) return; // <- one croissant eaten
      croissant(ctx, x, y, 1.05);
    });
    // Donuts and tarts on the lower shelf.
    for (const [x, c] of [[84, '#e88ab0'], [126, '#7a4a34'], [168, '#f2c14e']]) {
      circ(ctx, x, 372, 17, '#e0a458', INK);
      circ(ctx, x, 372, 15, c);
      circ(ctx, x, 372, 6, '#f7e3c2', INK);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        line(ctx, x + Math.cos(a) * 10, 372 + Math.sin(a) * 10,
          x + Math.cos(a) * 13, 372 + Math.sin(a) * 13, '#fdf6e3', 2.2);
      }
    }
    // Cafe table with a steaming cup that changes colour.
    ell(ctx, 404, 384, 72, 14, '#fdf6e3');
    rr(ctx, 398, 384, 12, 66, 4, '#8a5a3a');
    ell(ctx, 404, 454, 34, 8, '#7a4a34');
    ell(ctx, 372, 374, 24, 6, '#e8dcc8');
    const cupColor = m.has('cup') ? '#3ec8a8' : '#e14b6e'; // <- cup recolours
    poly(ctx, [[354, 348], [390, 348], [385, 372], [359, 372]], cupColor, INK);
    ell(ctx, 372, 348, 18, 5, '#6e4530');
    ctx.beginPath();
    ctx.arc(394, 360, 9, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = cupColor; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 2; i++) {
      const rise = (t * 15 + i * 18) % 36;
      curve(ctx, 364 + i * 14, 342 - rise, 370 + i * 14, 334 - rise, 364 + i * 14, 326 - rise,
        `rgba(255,255,255,${0.55 - rise / 90})`, 3);
    }
    croissant(ctx, 428, 372, 0.95);
    ell(ctx, 428, 382, 28, 6, '#e8dcc8');
    // Potted plant by the table; a leaf drops in the twin.
    poly(ctx, [[496, 336], [532, 336], [526, 372], [502, 372]], '#c73e54', INK);
    rr(ctx, 492, 328, 44, 12, 4, '#a83248', INK);
    const leaf = (x, y, rot, s) => ell(ctx, x, y, 9 * s, 20 * s, '#4a9e5a', rot);
    leaf(514, 300, 0, 1.15);
    leaf(494, 312, -0.7, 1);
    if (!m.has('plant')) leaf(534, 310, 0.75, 1.05); // <- leaf missing
    leaf(504, 292, -0.35, 0.9);
    leaf(526, 294, 0.4, 0.85);
    // The bakery cat asleep (or awake) on a cushion.
    ell(ctx, 452, 452, 52, 16, '#8a6ab8');
    ell(ctx, 452, 446, 46, 13, '#a88ad0');
    ell(ctx, 452, 424, 38, 22, '#e8a13a');
    for (const dx of [-22, -8, 8, 22]) curve(ctx, 452 + dx, 406, 452 + dx + 3, 420, 452 + dx, 434, '#c47f28', 4);
    circ(ctx, 420, 414, 19, '#f0ac4e');
    poly(ctx, [[406, 402], [408, 388], [418, 398]], '#e8a13a');
    poly(ctx, [[432, 400], [436, 387], [440, 400]], '#e8a13a');
    if (m.has('cat')) { // <- eyes shut
      curve(ctx, 408, 414, 413, 418, 418, 414, '#7a4a1e', 2.6);
      curve(ctx, 424, 414, 429, 418, 434, 414, '#7a4a1e', 2.6);
      text(ctx, 'z', 448, 392, 19, '#8a6ab8');
    } else {
      circ(ctx, 413, 414, 3.4, '#2c1e14'); circ(ctx, 429, 414, 3.4, '#2c1e14');
    }
    poly(ctx, [[418, 422], [424, 422], [421, 427]], '#d66a7d');
    curve(ctx, 488, 436, 516, 430 + Math.sin(t * 1.8) * 4, 510, 404, '#e8a13a', 9);
    // Warm pools of light from off-frame pendants (kept clear of the bunting).
    glow(ctx, 120, 130, 130, 'rgba(255,205,130,0.16)');
    glow(ctx, 440, 140, 130, 'rgba(255,205,130,0.14)');
    vignette(ctx);
  },
};

export const stationScene = {
  id: 'station',
  name: 'Stasiun Senja',
  subtitle: 'Kereta terakhir sebelum malam',
  timeLimit: 225,
  ambience: 'station',
  diffs: [
    { id: 'birds', x: 150, y: 164, r: 34, label: 'Burung di kabel berkurang' },
    { id: 'clock', x: 448, y: 104, r: 36, label: 'Jarum jam stasiun berpindah' },
    { id: 'sign', x: 268, y: 118, r: 40, label: 'Nomor peron berubah' },
    { id: 'lamp', x: 66, y: 210, r: 32, label: 'Lampu peron padam' },
    { id: 'poster', x: 522, y: 330, r: 34, label: 'Poster berganti warna' },
    { id: 'window', x: 227, y: 279, r: 32, label: 'Jendela kereta padam' },
    { id: 'steam', x: 462, y: 172, r: 42, label: 'Kepulan uap hilang' },
    { id: 'scarf', x: 330, y: 356, r: 32, label: 'Syal penumpang berganti warna' },
    { id: 'suitcase', x: 118, y: 428, r: 36, label: 'Koper berganti warna' },
    { id: 'plant', x: 512, y: 420, r: 32, label: 'Bunga pot hilang' },
    { id: 'bench', x: 262, y: 442, r: 36, label: 'Papan bangku hilang' },
    { id: 'cat', x: 420, y: 456, r: 32, label: 'Kucing stasiun hilang' },
  ],
  paint(ctx, m, t) {
    sky(ctx, [[0, '#4a3568'], [0.42, '#a85a72'], [0.68, '#f2a65a'], [0.82, '#ffd98e']]);
    glow(ctx, 120, 300, 130, 'rgba(255,190,110,0.5)');
    circ(ctx, 120, 302, 30, '#ffe9b0');
    for (const [x, y, w, c] of [[300, 70, 210, 'rgba(90,60,110,0.65)'], [480, 130, 160, 'rgba(160,90,110,0.55)'],
      [120, 150, 180, 'rgba(200,120,110,0.5)']]) {
      ell(ctx, x, y, w / 2, 12, c);
      ell(ctx, x - w / 4, y + 8, w / 3, 9, c);
    }
    bird(ctx, 356, 56, 0.8, '#3a2a4e', t, 1);
    bird(ctx, 392, 76, 0.65, '#3a2a4e', t, 3);
    // Distant rooftops and a water tower.
    poly(ctx, [[0, 318], [0, 262], [60, 240], [120, 262], [120, 318]], '#5d4066');
    poly(ctx, [[470, 318], [470, 268], [520, 246], [560, 264], [560, 318]], '#5d4066');
    rr(ctx, 496, 196, 44, 40, 6, '#6e4a72', INK);
    poly(ctx, [[492, 196], [518, 176], [544, 196]], '#4a3560', INK);
    line(ctx, 502, 236, 496, 282, '#4a3560', 5);
    line(ctx, 534, 236, 540, 282, '#4a3560', 5);
    // Telegraph wires with perched birds; one flies off in the twin.
    line(ctx, 36, 120, 36, 330, '#3a2a44', 6);
    line(ctx, 8, 138, 64, 138, '#3a2a44', 5);
    curve(ctx, 10, 138, 280, 196, 560, 120, 'rgba(40,28,54,0.85)', 2.4);
    curve(ctx, 62, 138, 300, 178, 560, 96, 'rgba(40,28,54,0.7)', 2);
    const perched = (x, y) => {
      ell(ctx, x, y, 10, 8, '#2c2140');
      circ(ctx, x + 8, y - 7, 6, '#2c2140');
      poly(ctx, [[x + 13, y - 7], [x + 20, y - 5], [x + 13, y - 3]], '#e8a13a');
      poly(ctx, [[x - 9, y + 2], [x - 20, y + 10], [x - 7, y + 8]], '#2c2140');
      circ(ctx, x + 9, y - 8, 1.6, '#ffd76e');
    };
    perched(112, 158);
    if (!m.has('birds')) perched(150, 166); // <- one bird fewer
    perched(190, 172);
    perched(232, 174);
    // Station canopy and hanging sign.
    poly(ctx, [[0, 176], [560, 150], [560, 176], [0, 202]], '#4a3560', INK);
    for (let i = 0; i < 12; i++) {
      line(ctx, i * 48, 198 - i * 2.2, i * 48 + 24, 176 - i * 2.2, 'rgba(255,220,180,0.22)', 5);
    }
    line(ctx, 268, 168, 268, 92, '#3a2a44', 4);
    rr(ctx, 206, 88, 124, 58, 8, '#fdf0d0', INK);
    rr(ctx, 212, 94, 112, 46, 6, '#2e5e6e');
    text(ctx, m.has('sign') ? 'PERON 3' : 'PERON 2', 268, 118, 27, '#fdf0d0'); // <- number changes
    // Station clock.
    circ(ctx, 448, 104, 38, '#fdf6e3', INK);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(ctx, 448 + Math.cos(a) * 29, 104 + Math.sin(a) * 29,
        448 + Math.cos(a) * 33, 104 + Math.sin(a) * 33, '#5a4460', 2.6);
    }
    const hourA = m.has('clock') ? -Math.PI / 2 + (6 * Math.PI) / 6 : -Math.PI / 2 + (5 * Math.PI) / 6; // <- hour moves
    line(ctx, 448, 104, 448 + Math.cos(hourA) * 17, 104 + Math.sin(hourA) * 17, '#33284a', 5);
    line(ctx, 448, 104, 448 + 15, 104 - 20, '#33284a', 3.4);
    circ(ctx, 448, 104, 4, '#c73e54');
    // The train: two carriages and a locomotive nose at the right.
    rr(ctx, 84, 226, 330, 104, 14, '#2e7d7b', INK);
    rr(ctx, 84, 226, 330, 26, 12, '#fdf0d0');
    rr(ctx, 84, 300, 330, 30, 10, '#256664');
    text(ctx, 'SENJA EKSPRES', 250, 240, 19, '#2e5e6e');
    for (let i = 0; i < 6; i++) {
      const x = 104 + i * 52;
      const lit = !(i === 2 && m.has('window')); // <- one window dark
      rr(ctx, x, 262, 38, 34, 6, lit ? '#ffd76e' : '#2c3a52', INK);
      if (lit && i % 2 === 0) {
        circ(ctx, x + 19, 282, 8, 'rgba(90,50,50,0.75)');
        ell(ctx, x + 19, 296, 11, 7, 'rgba(90,50,50,0.75)');
      }
      line(ctx, x + 19, 262, x + 19, 296, INK, 1.8);
    }
    rr(ctx, 386, 252, 30, 78, 6, '#256664', INK);
    rr(ctx, 392, 262, 18, 26, 4, '#ffd76e', INK);
    // Locomotive front with chimney steam.
    poly(ctx, [[414, 330], [414, 244], [478, 244], [520, 286], [520, 330]], '#8a3a4a', INK);
    rr(ctx, 428, 258, 40, 34, 6, '#ffd76e', INK);
    circ(ctx, 500, 312, 13, '#ffe9b0', INK);
    glow(ctx, 500, 312, 40, 'rgba(255,220,150,0.5)');
    rr(ctx, 438, 214, 26, 34, 4, '#33284a', INK);
    rr(ctx, 432, 206, 38, 12, 4, '#4a3560', INK);
    if (!m.has('steam')) { // <- steam cloud missing
      for (let i = 0; i < 4; i++) {
        const rise = (t * 20 + i * 30) % 96;
        ell(ctx, 452 + rise * 0.45, 196 - rise * 0.72, 13 + rise / 4.5, 10 + rise / 6,
          `rgba(253,246,235,${0.75 - rise / 150})`);
      }
    }
    // Wheels and track.
    for (const [x, r] of [[130, 17], [196, 17], [300, 17], [368, 17], [452, 21], [500, 15]]) {
      circ(ctx, x, 344, r, '#33284a');
      circ(ctx, x, 344, r * 0.55, '#6e5a72');
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3 + 0.4;
        line(ctx, x - Math.cos(a) * r * 0.8, 344 - Math.sin(a) * r * 0.8,
          x + Math.cos(a) * r * 0.8, 344 + Math.sin(a) * r * 0.8, '#4a3a58', 3.4);
      }
    }
    rr(ctx, 0, 360, 560, 8, 2, '#8a93a8');
    for (let i = 0; i < 14; i++) rr(ctx, 8 + i * 40, 368, 26, 9, 2, '#5a4038');
    // Platform.
    const platform = ctx.createLinearGradient(0, 378, 0, 500);
    platform.addColorStop(0, '#8a6a72'); platform.addColorStop(1, '#5d4460');
    ctx.fillStyle = platform;
    ctx.fillRect(0, 378, 560, 122);
    for (let i = 0; i < 10; i++) line(ctx, i * 60, 378, i * 60 - 26, 500, 'rgba(50,34,54,0.4)', 2.4);
    line(ctx, 0, 392, 560, 392, '#ffd76e', 4);
    // Platform lamp that goes out.
    line(ctx, 66, 392, 66, 238, '#33284a', 6);
    curve(ctx, 66, 238, 66, 218, 84, 214, '#33284a', 5);
    if (!m.has('lamp')) glow(ctx, 66, 210, 48, 'rgba(255,210,130,0.6)'); // <- lamp dark
    circ(ctx, 66, 210, 13, m.has('lamp') ? '#4a4258' : '#ffd76e', INK);
    poly(ctx, [[50, 202], [66, 188], [82, 202]], '#33284a', INK);
    // Travel poster on a pillar at the platform's right edge.
    rr(ctx, 492, 288, 60, 88, 5, '#fdf0d0', INK);
    rr(ctx, 498, 294, 48, 52, 3, m.has('poster') ? '#2e9d8f' : '#e88a5a'); // <- poster recolours
    circ(ctx, 522, 314, 11, '#ffe9b0');
    poly(ctx, [[498, 346], [514, 324], [528, 338], [540, 328], [546, 346]], '#4a3560');
    text(ctx, 'WISATA', 522, 358, 13, '#7a3a4a');
    text(ctx, 'SENJA', 522, 372, 13, '#7a3a4a');
    // Waiting passenger with a scarf that changes colour.
    circ(ctx, 330, 330, 15, '#e8b08a', INK);
    poly(ctx, [[312, 318], [330, 300], [348, 318]], '#4a3560', INK);
    rr(ctx, 308, 344, 44, 62, 10, '#5a6e9e', INK);
    const scarf = m.has('scarf') ? '#3ec8a8' : '#e14b6e'; // <- scarf recolours
    rr(ctx, 312, 340, 36, 13, 6, scarf, INK);
    rr(ctx, 336, 350, 13, 34, 5, scarf, INK);
    line(ctx, 316, 406, 314, 448, '#3a3f5e', 9);
    line(ctx, 344, 406, 346, 448, '#3a3f5e', 9);
    ell(ctx, 312, 452, 11, 5, '#2c2140');
    ell(ctx, 348, 452, 11, 5, '#2c2140');
    circ(ctx, 325, 330, 2.2, '#33284a'); circ(ctx, 337, 330, 2.2, '#33284a');
    curve(ctx, 325, 338, 331, 341, 337, 338, '#8a4a3a', 2);
    rr(ctx, 356, 386, 30, 40, 6, '#8a5a3a', INK);
    curve(ctx, 362, 386, 371, 372, 380, 386, '#5a3a2e', 4);
    // Suitcases stacked on the platform; the big one changes colour.
    const suitcase = (x, y, w, h, body) => {
      rr(ctx, x, y, w, h, 8, body, INK);
      line(ctx, x + w * 0.3, y, x + w * 0.3, y + h, 'rgba(50,30,30,0.55)', 5);
      line(ctx, x + w * 0.7, y, x + w * 0.7, y + h, 'rgba(50,30,30,0.55)', 5);
      curve(ctx, x + w * 0.38, y, x + w / 2, y - 13, x + w * 0.62, y, '#4a2c34', 4.4);
      rr(ctx, x + w * 0.42, y + h * 0.34, 20, 14, 2, '#fdf0d0', INK);
    };
    suitcase(76, 402, 86, 56, m.has('suitcase') ? '#2e9d8f' : '#c73e54'); // <- recolour
    suitcase(92, 364, 58, 40, '#e8a13a');
    // Bench; one back slat is missing in the twin.
    for (let i = 0; i < 3; i++) {
      if (i === 1 && m.has('bench')) continue; // <- slat missing
      rr(ctx, 196, 418 + i * 15, 132, 10, 4, '#9a6a42', INK);
    }
    rr(ctx, 196, 464, 132, 11, 4, '#8a5f42', INK);
    line(ctx, 208, 475, 206, 496, '#4a3560', 6);
    line(ctx, 316, 475, 318, 496, '#4a3560', 6);
    // Potted flowers; the blooms vanish in the twin.
    poly(ctx, [[492, 440], [532, 440], [526, 476], [498, 476]], '#b85a44', INK);
    rr(ctx, 488, 432, 48, 12, 4, '#9a4a38', INK);
    for (const [dx, dy, rot] of [[-12, -16, -0.6], [0, -24, 0], [12, -16, 0.6], [-6, -8, -0.3], [7, -9, 0.35]]) {
      ell(ctx, 512 + dx, 432 + dy, 7, 13, '#4a9e5a', rot);
    }
    if (!m.has('plant')) { // <- flowers missing
      for (const [x, y, c] of [[496, 404, '#e14b6e'], [514, 396, '#f2c14e'], [528, 408, '#e88ab0'], [505, 416, '#fdf0d0']]) {
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * Math.PI) / 5;
          circ(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, c);
        }
        circ(ctx, x, y, 3.6, '#e8a13a');
      }
    }
    // Station cat sitting by the bench; gone in the twin.
    if (!m.has('cat')) { // <- cat missing
      ell(ctx, 420, 462, 20, 24, '#3a3550');
      circ(ctx, 420, 432, 14, '#3a3550');
      poly(ctx, [[409, 423], [411, 410], [419, 420]], '#3a3550');
      poly(ctx, [[431, 423], [429, 410], [421, 420]], '#3a3550');
      circ(ctx, 415, 432, 2.6, '#ffd76e'); circ(ctx, 425, 432, 2.6, '#ffd76e');
      curve(ctx, 438, 478, 462, 474 + Math.sin(t * 2) * 3, 458, 452, '#3a3550', 7);
      ell(ctx, 408, 484, 10, 5, '#3a3550');
      ell(ctx, 432, 484, 10, 5, '#3a3550');
    }
    vignette(ctx);
  },
};
