// Single source of truth for timing (frames @30fps). Audio script reads timeline.json generated from this.
export const FPS = 30;
export const DURATION = 1650; // 55s

export const SCENES = {
  intro: [0, 150],
  quick: [150, 480],
  translate: [480, 780],
  muse: [780, 1140],
  suno: [1140, 1500],
  outro: [1500, 1650],
} as const;
export type SceneKey = keyof typeof SCENES;
export const CUTS = [150, 480, 780, 1140, 1500];

// local (scene-relative) event frames
export const T = {
  intro: {cards: [6, 16, 26], three: 58, title: 70},
  quick: {brand: 6, title: 22, window: 52, wave: 70, type: 96, pill: 120, cmd: 200, edit: 236, note: 250},
  translate: {title: 8, phone: 30, a1: 70, a1out: 110, b1: 160, b1out: 200, chips: [236, 252], globe: 40},
  muse: {brand: 6, title: 20, net: 40, counter: [60, 150], chip: 160, panel: 196, sliders: [216, 240]},
  suno: {brand: 6, title: 20, ui: 40, sub: 64, moves: [96, 150, 204, 258], chips: [290, 302]},
  outro: {cards: [4, 12, 20], title: 40},
};
