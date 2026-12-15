// Scene 2 — Pasar Malam (night market). Lanterns sway on the shared clock;
// eight quiet changes hide among the stalls of the right-hand painting.
import { sky, rr, circ, ell, poly, line, curve, text, glow, speckles, vignette, planks, INK } from './paint.js';

function lantern(ctx, x, y, r, body, t, phase) {
  const sway = Math.sin(t * 1.3 + phase) * 3;
  line(ctx, x, y - r - 26, x + sway, y - r, 'rgba(20,14,30,0.8)', 2);
  glow(ctx, x + sway, y, r * 2.1, 'rgba(255,190,100,0.35)');
  ell(ctx, x + sway, y, r * 0.82, r, body);
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x + sway, y, Math.abs(r * 0.82 * Math.cos(k * 1.2)) + 2, r, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(90,30,40,0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  rr(ctx, x + sway - 7, y - r - 4, 14, 7, 2, '#8a2f3a');
  rr(ctx, x + sway - 7, y + r - 3, 14, 7, 2, '#8a2f3a');
  line(ctx, x + sway, y + r + 4, x + sway, y + r + 18, '#e8b64c', 3);
}

export const marketScene = {
  id: 'market',
  name: 'Pasar Malam',
  subtitle: 'Lampion, sate, dan seribu bau enak',
  timeLimit: 165,
  ambience: 'market',
  diffs: [
    { id: 'bulb', x: 280, y: 76, r: 30, label: 'Satu bohlam padam' },
    { id: 'lantern', x: 148, y: 128, r: 34, label: 'Lampion berganti warna' },
    { id: 'sign', x: 428, y: 150, r: 36, label: 'Huruf papan berubah' },
    { id: 'fishsign', x: 298, y: 196, r: 32, label: 'Papan ikan hilang' },
    { id: 'awning', x: 128, y: 248, r: 36, label: 'Polkadot tenda hilang' },
    { id: 'umbrella', x: 452, y: 262, r: 44, label: 'Payung berganti warna' },
    { id: 'fruit', x: 112, y: 434, r: 38, label: 'Jeruk jadi apel' },
    { id: 'bowls', x: 486, y: 442, r: 34, label: 'Mangkuk berkurang satu' },
  ],
  paint(ctx, m, t) {
    sky(ctx, [[0, '#1d1838'], [0.45, '#3a2653'], [0.75, '#6e3560'], [1, '#8a4a5a']]);
    speckles(ctx, 77, 70, 0, 0, 560, 190, '#ffe9c9', 1.4);
    circ(ctx, 512, 52, 20, '#fdf0d0');
    circ(ctx, 504, 46, 17, '#2a2148');
    // Rooftops behind the stalls.
    poly(ctx, [[0, 210], [0, 130], [70, 104], [150, 130], [150, 210]], '#2c2145');
    poly(ctx, [[400, 210], [400, 124], [480, 98], [560, 126], [560, 210]], '#2c2145');
    for (const [x, y] of [[34, 150], [84, 168], [436, 146], [506, 164], [118, 188], [472, 188]]) {
      rr(ctx, x, y, 15, 19, 2, '#ffd76e', INK);
      line(ctx, x + 7.5, y, x + 7.5, y + 19, INK, 1.6);
    }
    // Strings of festoon bulbs sagging across the alley.
    for (const [y0, sag] of [[38, 34], [86, 30]]) {
      curve(ctx, -6, y0, 280, y0 + sag * 2, 566, y0 - 6, 'rgba(15,10,26,0.9)', 2.4);
      for (let i = 0; i <= 12; i++) {
        const k = i / 12;
        const x = -6 + k * 572;
        const y = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * (y0 + sag * 2) + k * k * (y0 - 6);
        const isDiffBulb = y0 === 38 && i === 6;
        const lit = !(isDiffBulb && m.has('bulb')); // <- one bulb goes dark
        if (lit) glow(ctx, x, y + 9, 17, 'rgba(255,205,120,0.5)');
        circ(ctx, x, y + 9, 5.5, lit ? ['#ffd76e', '#ff9d76', '#8fe3d0', '#ffb7d5'][i % 4] : '#4a4258', INK);
      }
    }
    // Hanging lanterns, swaying together.
    lantern(ctx, 148, 128, 27, m.has('lantern') ? '#2e9d8f' : '#e14b4b', t, 0); // <- recolour
    lantern(ctx, 64, 176, 20, '#f2a65a', t, 1.6);
    lantern(ctx, 238, 118, 21, '#e88ab0', t, 3.1);
    lantern(ctx, 356, 104, 19, '#f2c14e', t, 4.4);
    // Ground: warm packed earth with puddle reflections.
    const ground = ctx.createLinearGradient(0, 400, 0, 500);
    ground.addColorStop(0, '#5a3550'); ground.addColorStop(1, '#3a2440');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 400, 560, 100);
    for (const [x, y, w] of [[200, 462, 90], [360, 482, 120], [90, 486, 70]]) {
      ell(ctx, x, y, w / 2, 7, 'rgba(255,190,130,0.18)');
    }
    // Left stall: striped, polka-dotted awning over skewers and jars.
    line(ctx, 34, 250, 34, 452, '#4a2c34', 6);
    line(ctx, 226, 250, 226, 452, '#4a2c34', 6);
    poly(ctx, [[16, 258], [244, 258], [222, 214], [38, 214]], '#c73e54', INK);
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[38 + i * 34, 214], [55 + i * 34, 214], [62 + i * 34, 258], [30 + i * 34, 258]],
        i % 2 ? '#fdf0d0' : '#c73e54');
    }
    if (!m.has('awning')) { // <- the polka dots vanish
      for (const [x, y] of [[70, 232], [112, 244], [128, 226], [168, 240], [196, 228], [92, 252], [150, 252]]) {
        circ(ctx, x, y, 5, 'rgba(46,157,143,0.9)');
      }
    }
    for (let i = 0; i < 8; i++) circ(ctx, 30 + i * 29, 262, 8, i % 2 ? '#fdf0d0' : '#c73e54');
    planks(ctx, 26, 372, 210, 84, '#7a4a3a', 'rgba(46,26,30,0.6)', 3);
    rr(ctx, 26, 356, 210, 18, 4, '#9a6a42', INK);
    // Grill with skewers and rising steam (shared clock).
    rr(ctx, 44, 330, 92, 28, 4, '#33284a', INK);
    for (let i = 0; i < 5; i++) {
      const x = 56 + i * 18;
      line(ctx, x, 356, x + 8, 318, '#d9c39a', 2.4);
      for (let j = 0; j < 3; j++) rr(ctx, x + 2 + j * 2, 322 + j * 9, 11, 8, 3, j % 2 ? '#b85a3a' : '#8a4a34', INK);
    }
    for (let i = 0; i < 3; i++) {
      const rise = ((t * 22 + i * 26) % 52);
      ell(ctx, 66 + i * 26 + Math.sin(t * 2 + i) * 4, 316 - rise, 7 + rise / 6, 5 + rise / 8,
        `rgba(255,240,220,${0.32 - rise / 200})`);
    }
    // Jars of pickles and sauces.
    for (const [x, c] of [[156, '#7fb069'], [182, '#e14b4b'], [206, '#f2c14e']]) {
      rr(ctx, x, 322, 20, 34, 5, c, INK);
      rr(ctx, x + 2, 316, 16, 8, 3, '#8a2f3a', INK);
      circ(ctx, x + 7, 336, 3, 'rgba(255,255,255,0.5)');
    }
    // Vendor silhouette behind the counter.
    circ(ctx, 118, 300, 15, '#e8b08a', INK);
    poly(ctx, [[96, 356], [104, 318], [132, 318], [142, 356]], '#2e7d7b', INK);
    poly(ctx, [[100, 292], [118, 274], [136, 292]], '#f2c14e', INK);
    circ(ctx, 112, 300, 2.2, '#33284a'); circ(ctx, 124, 300, 2.2, '#33284a');
    curve(ctx, 112, 308, 118, 312, 124, 308, '#8a4a3a', 2);
    // Right stall: noodle sign, umbrella, stacked bowls.
    line(ctx, 356, 268, 356, 452, '#4a2c34', 6);
    line(ctx, 528, 268, 528, 452, '#4a2c34', 6);
    rr(ctx, 372, 118, 112, 62, 8, '#fdf0d0', INK);
    rr(ctx, 378, 124, 100, 50, 6, '#c73e54');
    text(ctx, m.has('sign') ? 'MIA' : 'MIE', 428, 142, 34, '#fdf0d0'); // <- letter changes
    text(ctx, 'AYAM', 428, 166, 17, '#ffd76e');
    for (const x of [386, 470]) circ(ctx, x, 128, 4, '#ffd76e');
    // Big market umbrella over the right counter.
    line(ctx, 452, 452, 452, 288, '#4a2c34', 5);
    const umbA = m.has('umbrella') ? '#7a4a9e' : '#2e9d8f'; // <- umbrella recolours
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + (i * Math.PI) / 6;
      const a1 = Math.PI + ((i + 1) * Math.PI) / 6;
      poly(ctx, [[452, 288],
        [452 + Math.cos(a0) * 104, 288 + Math.sin(a0) * 62],
        [452 + Math.cos(a1) * 104, 288 + Math.sin(a1) * 62]],
        i % 2 ? '#fdf0d0' : umbA, INK);
    }
    circ(ctx, 452, 222, 6, '#e8b64c', INK);
    planks(ctx, 348, 378, 196, 78, '#7a4a3a', 'rgba(46,26,30,0.6)', 3);
    rr(ctx, 348, 362, 196, 18, 4, '#9a6a42', INK);
    // Steaming noodle pot and hanging ladles.
    rr(ctx, 372, 326, 58, 38, 6, '#8a93a8', INK);
    ell(ctx, 401, 328, 29, 7, '#f2d492');
    for (let i = 0; i < 4; i++) curve(ctx, 382 + i * 13, 328, 388 + i * 13, 320, 396 + i * 13, 328, '#e8b64c', 2.4);
    const steamRise = (t * 18) % 40;
    ell(ctx, 401 + Math.sin(t * 1.7) * 5, 312 - steamRise, 9, 6, `rgba(255,240,220,${0.3 - steamRise / 160})`);
    // Stack of bowls — one quietly goes missing.
    const bowlCount = m.has('bowls') ? 3 : 4; // <- count changes
    for (let i = 0; i < bowlCount; i++) {
      const y = 456 - i * 17;
      poly(ctx, [[462, y], [510, y], [500, y + 15], [472, y + 15]], i % 2 ? '#fdf0d0' : '#8fe3d0', INK);
      ell(ctx, 486, y, 24, 5, '#fdf6e3', );
      line(ctx, 466, y + 6, 506, y + 6, '#c73e54', 2);
    }
    // Bottles and a crate of eggs beside the pot.
    for (const [x, c] of [[446, '#e14b4b'], [464, '#7fb069']]) {
      rr(ctx, x, 332, 13, 30, 4, c, INK);
      rr(ctx, x + 3, 324, 7, 9, 2, c, INK);
    }
    planks(ctx, 496, 396, 52, 34, '#b08954', 'rgba(90,58,34,0.6)', 2);
    for (let i = 0; i < 6; i++) ell(ctx, 508 + (i % 3) * 15, 398 + Math.floor(i / 3) * 4, 6, 7, '#fdf0d0');
    // Centre alley: hanging fish sign between the stalls.
    if (!m.has('fishsign')) { // <- the little sign disappears
      line(ctx, 298, 150, 298, 176, 'rgba(15,10,26,0.9)', 2.4);
      rr(ctx, 262, 176, 72, 40, 8, '#2e7d7b', INK);
      ell(ctx, 292, 196, 17, 9, '#fdf0d0');
      poly(ctx, [[306, 196], [322, 186], [322, 206]], '#fdf0d0');
      circ(ctx, 282, 193, 2.6, '#2e7d7b');
    }
    // Fruit crates in the foreground: oranges that become apples.
    planks(ctx, 52, 440, 124, 52, '#8a5f42', 'rgba(60,36,24,0.6)', 3);
    const fruitColor = m.has('fruit') ? '#d64550' : '#f28c38'; // <- fruit swap
    const fruitRows = [[76, 446], [104, 442], [132, 446], [158, 444], [90, 428], [118, 424], [146, 428], [104, 412], [132, 412]];
    for (const [x, y] of fruitRows) {
      circ(ctx, x, y, 14, fruitColor, INK);
      ell(ctx, x + 5, y - 13, 6, 3.4, '#5a9e4a', -0.6);
      circ(ctx, x - 5, y - 5, 3.4, 'rgba(255,255,255,0.55)');
    }
    // Second crate: mangoes, unchanged, for camouflage.
    planks(ctx, 196, 452, 104, 42, '#8a5f42', 'rgba(60,36,24,0.6)', 2);
    for (const [x, y] of [[222, 452], [250, 448], [278, 452], [236, 436], [264, 436]]) {
      ell(ctx, x, y, 15, 11, '#f2c14e', 0.4);
      ell(ctx, x - 4, y - 4, 5, 3, 'rgba(255,255,255,0.5)', 0.4);
    }
    // A cat watching from a stool in the alley.
    rr(ctx, 316, 440, 34, 8, 3, '#9a6a42', INK);
    line(ctx, 322, 448, 320, 478, '#7a4a3a', 4);
    line(ctx, 344, 448, 346, 478, '#7a4a3a', 4);
    ell(ctx, 333, 422, 17, 19, '#3a3550');
    circ(ctx, 333, 398, 13, '#3a3550');
    poly(ctx, [[323, 390], [326, 378], [333, 388]], '#3a3550');
    poly(ctx, [[343, 390], [340, 378], [333, 388]], '#3a3550');
    circ(ctx, 328, 398, 2.4, '#ffd76e'); circ(ctx, 338, 398, 2.4, '#ffd76e');
    curve(ctx, 348, 434, 368, 430 + Math.sin(t * 2.2) * 4, 364, 408, '#3a3550', 6);
    vignette(ctx);
  },
};
