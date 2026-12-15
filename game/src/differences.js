// Pure difference logic: hit-testing, hint choice, remix subsets and star
// scoring. Kept free of DOM/canvas so it can be simulated headlessly.
import { makeRng, shuffleWith } from './rng.js';

// The unfound difference whose tolerance circle contains (x, y), nearest first.
export function hitDifference(diffs, foundIds, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of diffs) {
    if (foundIds.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

export function remainingDiffs(diffs, foundIds) {
  return diffs.filter((d) => !foundIds.has(d.id));
}

// A hint never points exactly: it lights the quadrant (panel-local 280x250
// cell) that holds one remaining difference, chosen with the given rng.
export function pickHint(diffs, foundIds, rng) {
  const left = remainingDiffs(diffs, foundIds);
  if (!left.length) return null;
  const d = left[Math.floor(rng() * left.length)];
  return {
    diffId: d.id,
    quadrantX: d.x < 280 ? 0 : 280,
    quadrantY: d.y < 250 ? 0 : 250,
    quadrantW: 280,
    quadrantH: 250,
  };
}

// Daily remix: a seeded subset of a scene's differences, so the same scene
// plays differently while staying identical for everyone on the same day.
export function remixSubset(diffs, seed, count) {
  const rng = makeRng(seed);
  const shuffled = shuffleWith(rng, diffs);
  return shuffled.slice(0, Math.min(count, diffs.length))
    .slice()
    .sort((a, b) => diffs.indexOf(a) - diffs.indexOf(b));
}

export function remixSceneIndex(sceneCount, seed) {
  return Math.floor(makeRng(seed ^ 0x9e3779b9)() * sceneCount);
}

// 1-3 stars from time left, mistakes and hints spent.
export function starRating({ timeLeft, timeTotal, mistakes, hintsUsed }) {
  const timeRatio = timeTotal > 0 ? timeLeft / timeTotal : 0;
  let points = timeRatio * 2;
  if (mistakes === 0) points += 1;
  else if (mistakes <= 2) points += 0.5;
  if (hintsUsed === 0) points += 0.5;
  if (points >= 2.2) return 3;
  if (points >= 1.1) return 2;
  return 1;
}

export function findScore(combo) {
  return 100 + Math.min(combo, 8) * 25;
}
