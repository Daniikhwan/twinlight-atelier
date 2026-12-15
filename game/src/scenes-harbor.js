// Scene 1 — Pelabuhan Fajar (dawn harbour). The right-hand painting quietly
// changes seven things; `m` is the set of active difference ids for a panel.
import { sky, rr, circ, ell, poly, line, curve, text, glow, bird, vignette, planks, INK } from './paint.js';

export const harborScene = {
  id: 'harbor',
  name: 'Pelabuhan Fajar',
  subtitle: 'Perahu pulang sebelum matahari naik',
  timeLimit: 150,
  ambience: 'waves',
  diffs: [
    { id: 'flag', x: 196, y: 108, r: 34, label: 'Bendera perahu hilang' },
    { id: 'bird', x: 418, y: 74, r: 32, label: 'Satu burung pergi' },
    { id: 'stripe', x: 482, y: 220, r: 34, label: 'Garis mercusuar berganti warna' },
    { id: 'window', x: 76, y: 232, r: 30, label: 'Jendela rumah padam' },
    { id: 'buoy', x: 332, y: 356, r: 32, label: 'Pelampung berganti warna' },
    { id: 'sign', x: 62, y: 424, r: 34, label: 'Nomor dermaga berubah' },
    { id: 'barrel', x: 398, y: 442, r: 34, label: 'Tong berganti warna' },
  ],
  paint(ctx, m, t) {
    sky(ctx, [[0, '#3d3a6e'], [0.38, '#b45a7d'], [0.62, '#f2a65a'], [0.78, '#ffd98e']]);
    // Rising sun and its halo, low over the water.
    glow(ctx, 205, 262, 150, 'rgba(255,196,110,0.55)');
    circ(ctx, 205, 262, 34, '#ffe9b0');
    circ(ctx, 205, 262, 27, '#fff3cf');
    // Layered dawn clouds.
    for (const [x, y, w, c] of [[90, 70, 150, 'rgba(90,64,120,0.75)'], [330, 48, 190, 'rgba(80,58,112,0.7)'],
      [470, 112, 130, 'rgba(150,84,110,0.65)'], [140, 140, 170, 'rgba(190,100,110,0.55)'], [390, 168, 150, 'rgba(220,130,105,0.5)']]) {
      ell(ctx, x, y, w / 2, 13, c);
      ell(ctx, x - w / 4, y + 8, w / 3, 10, c);
      ell(ctx, x + w / 4, y + 7, w / 3.4, 9, c);
    }
    // Gulls drifting on the shared clock — identical in both panels.
    const drift = Math.sin(t * 0.25) * 6;
    bird(ctx, 368 + drift, 92, 1, '#33284a', t, 0);
    bird(ctx, 392 + drift, 66, 0.85, '#33284a', t, 1.4);
    if (!m.has('bird')) bird(ctx, 418 + drift, 74, 0.95, '#33284a', t, 2.6);
    bird(ctx, 446 + drift, 98, 0.8, '#33284a', t, 4.1);
    bird(ctx, 96 - drift, 104, 0.8, '#4a3560', t, 0.8);
    bird(ctx, 128 - drift, 84, 0.65, '#4a3560', t, 3.3);
    // Far headlands.
    poly(ctx, [[0, 268], [90, 226], [190, 258], [260, 268]], '#5d4470');
    poly(ctx, [[330, 268], [430, 232], [560, 262], [560, 268]], '#6b4a72');
    // Harbour houses on the left shore, windows still lit.
    for (const [x, w, h, roof] of [[18, 58, 52, '#7c3f52'], [82, 50, 42, '#8a4a4a'], [136, 44, 34, '#6e4460']]) {
      rr(ctx, x, 268 - h, w, h, 2, '#e8c39a', INK);
      poly(ctx, [[x - 5, 268 - h], [x + w / 2, 268 - h - 20], [x + w + 5, 268 - h]], roof, INK);
    }
    const win = (x, y, lit) => rr(ctx, x, y, 13, 16, 2, lit ? '#ffd76e' : '#4a3a58', INK);
    win(30, 232, true); win(52, 232, true);
    win(69, 224, !m.has('window')); // <- difference: this window goes dark
    win(96, 238, true); win(150, 244, true);
    rr(ctx, 40, 250, 14, 18, 2, '#7a4a3a', INK);
    // Sea with a glittering sun path.
    const sea = ctx.createLinearGradient(0, 268, 0, 402);
    sea.addColorStop(0, '#e88a5f'); sea.addColorStop(0.35, '#7a5a8c'); sea.addColorStop(1, '#3d4a7d');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 268, 560, 134);
    for (let i = 0; i < 26; i++) {
      const y = 278 + i * 4.8;
      const wob = Math.sin(t * 1.6 + i * 1.7) * 7;
      const spread = 14 + i * 2.6;
      line(ctx, 205 - spread + wob, y, 205 + spread + wob, y, 'rgba(255,214,140,0.5)', 2);
    }
    for (let i = 0; i < 18; i++) {
      const x = (i * 67) % 560;
      const y = 284 + ((i * 37) % 104);
      const wob = Math.sin(t * 2 + i * 2.3) * 4;
      line(ctx, x + wob, y, x + 22 + wob, y, 'rgba(210,220,255,0.28)', 1.8);
    }
    // The fishing boat, sail furled, flag at the masthead.
    const bob = Math.sin(t * 1.1) * 2.5;
    ctx.save();
    ctx.translate(0, bob);
    line(ctx, 196, 118, 196, 330, '#5a3a2e', 5);
    line(ctx, 196, 128, 118, 322, 'rgba(60,40,50,0.7)', 1.8);
    line(ctx, 196, 128, 282, 318, 'rgba(60,40,50,0.7)', 1.8);
    if (!m.has('flag')) { // <- difference: the pennant vanishes
      poly(ctx, [[196, 96], [232, 106], [196, 120]], '#e14b4b', INK);
    }
    // Furled sail bundle along the boom.
    curve(ctx, 150, 300, 205, 288, 268, 300, '#f3e3c2', 13);
    curve(ctx, 150, 300, 205, 288, 268, 300, INK, 1.6);
    for (const x of [176, 208, 240]) line(ctx, x, 290, x + 4, 304, '#b08954', 2.4);
    // Hull with painted stripe and portholes.
    poly(ctx, [[104, 322], [300, 322], [272, 362], [140, 362]], '#8a4a34', INK);
    poly(ctx, [[104, 322], [300, 322], [292, 336], [114, 336]], '#2e7d7b');
    for (const x of [156, 196, 236]) circ(ctx, x, 348, 7, '#ffd76e', INK);
    rr(ctx, 228, 292, 40, 30, 3, '#e8c39a', INK);
    rr(ctx, 238, 298, 18, 14, 2, '#ffd76e', INK);
    poly(ctx, [[224, 292], [248, 278], [272, 292]], '#7c3f52', INK);
    // Nets and floats draped on the stern.
    curve(ctx, 112, 326, 128, 352, 150, 330, 'rgba(240,230,200,0.8)', 2);
    for (const x of [118, 132, 146]) circ(ctx, x, 340 + Math.abs(x - 132) / 3, 4, '#f2a65a', INK);
    ctx.restore();
    ell(ctx, 202, 368, 104, 8, 'rgba(30,30,70,0.35)');
    // Buoy bobbing right of the boat.
    const buoyBob = Math.sin(t * 1.4 + 2) * 3;
    circ(ctx, 332, 356 + buoyBob, 15, m.has('buoy') ? '#3a6fd8' : '#e14b4b', INK); // <- colour swap
    rr(ctx, 318, 350 + buoyBob, 28, 9, 4, '#fdf6e3');
    circ(ctx, 332, 338 + buoyBob, 5, '#ffd76e', INK);
    ell(ctx, 332, 374, 26, 5, 'rgba(30,30,70,0.3)');
    // Lighthouse on its rocks.
    poly(ctx, [[428, 402], [452, 352], [516, 348], [544, 402]], '#4a3a58', INK);
    poly(ctx, [[452, 352], [482, 330], [516, 348]], '#5d4a6e');
    poly(ctx, [[464, 352], [470, 196], [494, 196], [500, 352]], '#fdf6e3', INK);
    poly(ctx, [[466, 316], [468, 272], [496, 272], [498, 316]], '#e14b4b');
    poly(ctx, [[469, 238], [470, 206], [494, 206], [495, 238]],
      m.has('stripe') ? '#2e9d8f' : '#e14b4b'); // <- stripe recolours
    rr(ctx, 476, 248, 12, 16, 5, '#ffd76e', INK);
    rr(ctx, 476, 324, 12, 24, 5, '#5a3a2e', INK);
    rr(ctx, 462, 184, 40, 14, 3, '#33284a', INK);
    glow(ctx, 482, 168, 46, 'rgba(255,220,140,0.6)');
    rr(ctx, 470, 152, 24, 32, 3, '#ffe9b0', INK);
    circ(ctx, 482, 168, 8, '#fff7d6');
    poly(ctx, [[464, 152], [482, 132], [500, 152]], '#33284a', INK);
    // Sweeping light beam, same angle in both paintings.
    const beam = Math.sin(t * 0.5) * 0.16;
    ctx.save();
    ctx.translate(482, 168);
    ctx.rotate(beam);
    poly(ctx, [[0, 0], [-240, -34], [-240, 26]], 'rgba(255,230,160,0.16)');
    ctx.restore();
    // Wooden dock in the foreground.
    planks(ctx, 0, 402, 560, 98, '#8a5f42', 'rgba(60,36,24,0.55)', 4);
    for (const x of [30, 150, 300, 470]) rr(ctx, x, 402, 14, 98, 2, 'rgba(70,44,30,0.5)');
    // Dock sign with its painted number.
    rr(ctx, 56, 442, 10, 52, 2, '#5a3a2e');
    rr(ctx, 30, 402, 64, 46, 6, '#fdf6e3', INK);
    text(ctx, m.has('sign') ? '9' : '7', 62, 426, 34, '#7c3f52'); // <- digit changes
    // Crates, sacks and the barrel that changes colour.
    planks(ctx, 128, 438, 62, 52, '#b08954', 'rgba(90,58,34,0.6)', 3);
    planks(ctx, 142, 404, 48, 38, '#c49a62', 'rgba(90,58,34,0.6)', 2);
    ell(ctx, 232, 472, 30, 20, '#d9c39a');
    ell(ctx, 268, 478, 24, 15, '#cbb086');
    curve(ctx, 214, 462, 232, 450, 250, 462, '#a98a5f', 3);
    const barrel = (x, y, body) => {
      rr(ctx, x - 20, y - 30, 40, 60, 12, body, INK);
      line(ctx, x - 20, y - 12, x + 20, y - 12, 'rgba(50,30,30,0.6)', 3);
      line(ctx, x - 20, y + 12, x + 20, y + 12, 'rgba(50,30,30,0.6)', 3);
      ell(ctx, x, y - 30, 20, 6, 'rgba(255,240,210,0.35)');
    };
    barrel(344, 458, '#9a6a42');
    barrel(398, 452, m.has('barrel') ? '#3f8a5a' : '#9a6a42'); // <- barrel recolours
    // Coiled rope and a lantern post.
    for (const r of [20, 14, 8]) {
      ctx.beginPath(); ctx.arc(472, 472, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4; ctx.stroke();
    }
    line(ctx, 522, 402, 522, 330, '#33284a', 5);
    glow(ctx, 522, 318, 34, 'rgba(255,210,130,0.55)');
    rr(ctx, 510, 302, 24, 30, 4, '#ffd76e', INK);
    poly(ctx, [[506, 302], [522, 288], [538, 302]], '#33284a', INK);
    vignette(ctx);
  },
};
