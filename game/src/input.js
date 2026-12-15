// Pointer and keyboard input. Mouse clicks mark differences on either
// panel; holding right-click / Z / Space raises the magnifying glass;
// arrows + Tab + Enter give full keyboard play with a visible reticle.
import { PANELS, VIEW_W, VIEW_H, panelAt, playButtons, menuRegions, overlayButtons } from './hud.js';

function toViewCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const offsetX = (rect.width - VIEW_W * scale) / 2;
  const offsetY = (rect.height - VIEW_H * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

function hitRegion(regions, x, y) {
  return regions.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) || null;
}

export function attachInput(canvas, game) {
  let spaceDownAt = 0;

  function updateMagnifier() {
    if (!game.magnifier.active) return;
    const at = panelAt(game.mouse.x, game.mouse.y);
    if (at) {
      game.magnifier.panel = at.panel;
      game.magnifier.x = game.mouse.x;
      game.magnifier.y = game.mouse.y;
    } else if (game.reticle.visible) {
      const p = PANELS[game.reticle.panel];
      game.magnifier.panel = game.reticle.panel;
      game.magnifier.x = p.x + game.reticle.x;
      game.magnifier.y = p.y + game.reticle.y;
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    game.mouse = toViewCoords(canvas, event);
    updateMagnifier();
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  canvas.addEventListener('pointerdown', (event) => {
    game.audio.ensure();
    const { x, y } = toViewCoords(canvas, event);
    game.mouse = { x, y };
    if (event.button === 2) {
      if (game.mode === 'playing') {
        game.magnifier.active = true;
        updateMagnifier();
      }
      return;
    }
    if (event.button !== 0) return;
    if (game.mode === 'menu') {
      const region = hitRegion(menuRegions(game), x, y);
      if (region && !region.locked) game.handleAction(region.id);
      return;
    }
    if (game.mode !== 'playing') {
      const region = hitRegion(overlayButtons(game), x, y);
      if (region) game.handleAction(region.id);
      return;
    }
    const button = hitRegion(playButtons(game), x, y);
    if (button) {
      game.handleAction(button.id);
      return;
    }
    const at = panelAt(x, y);
    if (at) {
      game.reticle.panel = at.panel;
      game.reticle.x = at.localX;
      game.reticle.y = at.localY;
      game.markAt(at.panel, at.localX, at.localY);
    }
  });

  window.addEventListener('pointerup', (event) => {
    if (event.button === 2 && !spaceDownAt) game.magnifier.active = false;
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
    }
    game.audio.ensure();
    if (game.mode === 'menu') {
      if (key >= '1' && key <= '6') game.handleAction(`scene-${Number(key) - 1}`);
      else if (key === 'h') game.handleAction('help');
      else if (key === 'enter' || key === ' ') game.handleAction('scene-0');
      return;
    }
    if (key === 'escape') {
      if (game.mode === 'help') game.handleAction('close-help');
      else if (game.mode === 'paused') game.handleAction('resume');
      else game.handleAction('menu');
      return;
    }
    if (key === 'm') { game.handleAction('mute'); return; }
    if (game.mode === 'help') {
      if (key === 'enter' || key === 'h') game.handleAction('close-help');
      return;
    }
    if (game.mode === 'paused') {
      if (key === 'p' || key === 'enter') game.handleAction('resume');
      else if (key === 'r') game.handleAction('replay');
      return;
    }
    if (game.mode === 'complete' || game.mode === 'failed' || game.mode === 'campaign') {
      if (key === 'enter') game.handleAction(game.mode === 'failed' ? 'replay' : 'next');
      else if (key === 'r') game.handleAction('replay');
      return;
    }
    if (game.mode !== 'playing') return;
    const step = event.shiftKey ? 42 : 18;
    const move = (dx, dy) => {
      game.reticle.visible = true;
      game.reticle.x = Math.max(8, Math.min(552, game.reticle.x + dx));
      game.reticle.y = Math.max(8, Math.min(492, game.reticle.y + dy));
      updateMagnifier();
    };
    switch (key) {
      case 'arrowleft': case 'a': move(-step, 0); break;
      case 'arrowright': case 'd': move(step, 0); break;
      case 'arrowup': case 'w': move(0, -step); break;
      case 'arrowdown': case 's': move(0, step); break;
      case 'tab':
        game.reticle.visible = true;
        game.reticle.panel = 1 - game.reticle.panel;
        updateMagnifier();
        break;
      case 'enter':
        game.reticle.visible = true;
        game.markAt(game.reticle.panel, game.reticle.x, game.reticle.y);
        break;
      case ' ':
        if (!event.repeat) {
          spaceDownAt = performance.now();
          game.magnifier.active = true;
          updateMagnifier();
        }
        break;
      case 'z':
        if (!event.repeat) {
          game.magnifier.active = true;
          updateMagnifier();
        }
        break;
      case 'h': game.useHint(); break;
      case 'p': game.handleAction('pause'); break;
      case 'r': game.handleAction('replay'); break;
      default: break;
    }
  });

  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'z') game.magnifier.active = false;
    if (key === ' ' && spaceDownAt) {
      const held = performance.now() - spaceDownAt;
      spaceDownAt = 0;
      game.magnifier.active = false;
      // A quick tap of Space marks at the reticle; holding it was the lens.
      if (held < 260 && game.mode === 'playing') {
        game.reticle.visible = true;
        game.markAt(game.reticle.panel, game.reticle.x, game.reticle.y);
      }
    }
  });
}
