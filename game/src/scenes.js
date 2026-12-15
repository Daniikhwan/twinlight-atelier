// The six paintings of the atelier, in campaign order. Difficulty climbs:
// 7 differences at dawn in the harbour, 12 by dusk at the station.
import { harborScene } from './scenes-harbor.js';
import { marketScene } from './scenes-market.js';
import { observatoryScene, reefScene } from './scenes-wild.js';
import { bakeryScene, stationScene } from './scenes-town.js';

export const SCENES = [
  harborScene,
  marketScene,
  observatoryScene,
  reefScene,
  bakeryScene,
  stationScene,
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) || null;
}
