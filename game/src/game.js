// Game state machine: menu, playing, paused, help, scene complete, time-up
// reveal and campaign finale. Owns scoring, combo, hints, the fading-light
// timer, saved stars/unlocks and the seeded daily remix.
import { SCENES } from './scenes.js';
import { hitDifference, pickHint, remixSubset, remixSceneIndex, starRating, findScore } from './differences.js';
import { makeRng, dailySeed } from './rng.js';
import { AtelierAudio } from './audio.js';
import { PANELS } from './hud.js';
import { spawnBurst } from './markers.js';

const SAVE_KEY = 'twinlight-atelier-save-v1';

export class TwinlightGame {
  constructor({ seed = null, shot = null } = {}) {
    this.seed = seed;
    this.shot = shot;
    this.seedMode = seed !== null;
    this.audio = new AtelierAudio();
    this.mode = 'menu';
    this.helpReturn = 'menu';
    this.now = 0;
    this.sceneIndex = 0;
    this.scene = SCENES[0];
    this.activeDiffs = this.scene.diffs;
    this.found = new Set();
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.mistakes = 0;
    this.hintsLeft = 3;
    this.hintsUsed = 0;
    this.timeLeft = this.scene.timeLimit;
    this.timeTotal = this.scene.timeLimit;
    this.remix = false;
    this.particles = [];
    this.floaters = [];
    this.wrongMarks = [];
    this.hintGlow = null;
    this.toast = null;
    this.shakeUntil = 0;
    this.sceneStartedAt = 0;
    this.lastStars = 0;
    this.mouse = { x: -100, y: -100 };
    this.reticle = { panel: 0, x: 280, y: 250, visible: false };
    this.magnifier = { active: false, panel: 0, x: 0, y: 0 };
    this.stars = [0, 0, 0, 0, 0, 0];
    this.unlocked = 1;
    if (!this.seedMode) this.loadSave();
    else this.unlocked = SCENES.length;
  }

  loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data.stars)) this.stars = data.stars.slice(0, 6).map((n) => n | 0);
      if (data.unlocked) this.unlocked = Math.max(1, Math.min(6, data.unlocked | 0));
    } catch { /* private mode: play without saving */ }
  }

  saveProgress() {
    if (this.seedMode) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ stars: this.stars, unlocked: this.unlocked }));
    } catch { /* ignore */ }
  }

  totalStars() {
    return this.stars.reduce((a, b) => a + b, 0);
  }

  startScene(index, { remix = false, remixSeed = null, shotPrefind = 0 } = {}) {
    this.sceneIndex = index;
    this.scene = SCENES[index];
    this.remix = remix;
    if (remix) {
      const seed = remixSeed ?? (this.seed ?? dailySeed());
      this.activeDiffs = remixSubset(this.scene.diffs, seed, 8);
      this.timeTotal = Math.round(this.scene.timeLimit * (this.activeDiffs.length / this.scene.diffs.length));
    } else {
      this.activeDiffs = this.scene.diffs;
      this.timeTotal = this.scene.timeLimit;
    }
    this.found = new Set();
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.mistakes = 0;
    this.hintsLeft = 3;
    this.hintsUsed = 0;
    this.timeLeft = this.timeTotal;
    this.particles = [];
    this.floaters = [];
    this.wrongMarks = [];
    this.hintGlow = null;
    this.toast = null;
    this.magnifier.active = false;
    this.reticle = { panel: 0, x: 280, y: 250, visible: false };
    this.sceneStartedAt = this.now;
    this.mode = 'playing';
    if (shotPrefind > 0) {
      // Deterministic screenshot state: a few found, several still hiding,
      // timer mid-fade, a believable score and combo on the board.
      const picks = [0, 2, 4, 6].slice(0, shotPrefind);
      for (const i of picks) if (this.activeDiffs[i]) this.found.add(this.activeDiffs[i].id);
      this.combo = shotPrefind;
      this.bestCombo = shotPrefind;
      this.score = 100 + 125 + 150 + 175;
      this.hintsLeft = 2;
      this.hintsUsed = 1;
      this.timeLeft = Math.round(this.timeTotal * 0.55);
      const last = this.activeDiffs[picks[picks.length - 1]];
      if (last) this.toast = { text: `Ketemu! ${last.label}`, until: this.now + 9999 };
    } else {
      this.toast = {
        text: `${this.scene.name} — temukan ${this.activeDiffs.length} perbedaan!`,
        until: this.now + 3.2,
      };
      this.audio.startAmbience(this.scene.ambience);
    }
  }

  startRemix() {
    const seed = this.seed ?? dailySeed();
    this.startScene(remixSceneIndex(SCENES.length, seed), { remix: true, remixSeed: seed });
  }

  toMenu() {
    this.mode = 'menu';
    this.magnifier.active = false;
    this.audio.stopAmbience();
  }

  // A click (or reticle mark) at panel-local coordinates.
  markAt(panel, x, y) {
    if (this.mode !== 'playing') return 'ignored';
    const already = this.activeDiffs.find(
      (d) => this.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
    if (already) {
      this.toast = { text: 'Itu sudah ketemu ✓', until: this.now + 1.6 };
      return 'already';
    }
    const hit = hitDifference(this.activeDiffs, this.found, x, y);
    if (hit) {
      this.found.add(hit.id);
      const gained = findScore(this.combo);
      this.score += gained;
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.audio.find(this.combo - 1);
      spawnBurst(this, 0, hit.x, hit.y);
      spawnBurst(this, 1, hit.x, hit.y);
      const p = PANELS[panel];
      this.floaters.push({ x: p.x + hit.x, y: p.y + hit.y - 34, text: `+${gained}`, color: '#ffd76e', born: this.now });
      const remaining = this.activeDiffs.length - this.found.size;
      this.toast = {
        text: remaining > 0 ? `Ketemu! ${hit.label} · sisa ${remaining}` : `Ketemu! ${hit.label}`,
        until: this.now + 2.6,
      };
      if (remaining === 0) this.completeScene();
      return 'found';
    }
    // Wrong: red X, combo reset, five seconds of light lost.
    this.mistakes += 1;
    this.combo = 0;
    this.timeLeft = Math.max(0, this.timeLeft - 5);
    this.wrongMarks.push({ panel, x, y, at: this.now });
    this.shakeUntil = this.now + 0.32;
    this.audio.wrong();
    const p = PANELS[panel];
    this.floaters.push({ x: p.x + x, y: p.y + y - 30, text: '-5 dtk', color: '#ff8a7a', born: this.now });
    this.toast = { text: 'Bukan di situ… cahaya berkurang 5 detik', until: this.now + 1.8 };
    if (this.timeLeft <= 0) this.failScene();
    return 'wrong';
  }

  useHint() {
    if (this.mode !== 'playing' || this.hintsLeft <= 0) return false;
    const rng = this.seedMode ? makeRng(this.seed + this.hintsUsed * 131) : Math.random;
    const hint = pickHint(this.activeDiffs, this.found, rng);
    if (!hint) return false;
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - 50);
    this.hintGlow = { ...hint, until: this.now + 2 };
    this.audio.hint();
    this.toast = { text: 'Cahaya menyorot satu sudut lukisan…', until: this.now + 2 };
    return true;
  }

  completeScene() {
    this.lastStars = starRating({
      timeLeft: this.timeLeft, timeTotal: this.timeTotal,
      mistakes: this.mistakes, hintsUsed: this.hintsUsed,
    });
    this.score += Math.round(this.timeLeft) * 5;
    if (!this.remix) {
      this.stars[this.sceneIndex] = Math.max(this.stars[this.sceneIndex], this.lastStars);
      this.unlocked = Math.max(this.unlocked, Math.min(6, this.sceneIndex + 2));
      this.saveProgress();
    }
    this.mode = 'complete';
    this.magnifier.active = false;
    this.audio.fanfare();
    this.audio.stopAmbience();
  }

  failScene() {
    this.mode = 'failed';
    this.magnifier.active = false;
    this.audio.lose();
    this.audio.stopAmbience();
  }

  // Button actions from HUD / menu / overlays.
  handleAction(id) {
    if (id.startsWith('scene-')) {
      const index = Number(id.slice(6));
      if (index < this.unlocked) this.startScene(index);
      return;
    }
    switch (id) {
      case 'remix': this.startRemix(); break;
      case 'hint': this.useHint(); break;
      case 'pause': if (this.mode === 'playing') this.mode = 'paused'; break;
      case 'resume': if (this.mode === 'paused') this.mode = 'playing'; break;
      case 'mute': {
        const muted = this.audio.toggleMute();
        if (!muted && this.mode === 'playing') this.audio.startAmbience(this.scene.ambience);
        break;
      }
      case 'help':
        this.helpReturn = this.mode;
        this.mode = 'help';
        break;
      case 'close-help': this.mode = this.helpReturn === 'help' ? 'menu' : this.helpReturn; break;
      case 'menu': this.toMenu(); break;
      case 'replay': this.startScene(this.sceneIndex, { remix: this.remix }); break;
      case 'next':
        if (this.remix || this.sceneIndex >= SCENES.length - 1) {
          if (!this.remix) { this.mode = 'campaign'; this.audio.fanfare(); }
          else this.toMenu();
        } else this.startScene(this.sceneIndex + 1);
        break;
      default: break;
    }
  }

  update(dt) {
    this.now += dt;
    if (this.mode === 'playing' && !this.shot) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.failScene();
      }
    }
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.vx *= 0.985;
    }
    this.particles = this.particles.filter((pt) => this.now - pt.born <= pt.life);
    this.floaters = this.floaters.filter((f) => this.now - f.born <= 1.25);
    this.wrongMarks = this.wrongMarks.filter((mk) => this.now - mk.at <= 0.9);
  }

  statusText() {
    if (this.mode === 'menu') return 'Menu Twinlight Atelier: pilih lukisan.';
    const remaining = this.activeDiffs.length - this.found.size;
    return `${this.scene.name}: ${this.found.size} ketemu, sisa ${remaining}, skor ${this.score}.`;
  }
}
