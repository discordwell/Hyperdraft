// The beasts of Act 2, the Hasp and what lives in it, each as the design says it moves (beasts.ts).

import type { Beast } from "./kinds.ts";
import { PLAIN, bite, crumple, point, quiet, rush } from "./kinds.ts";

/** Four of them are one line, and each blow is the whole line's: the front man's is the heaviest. */
const queued = (force: number, heavy: number, fists = false): Beast => ({
  ...PLAIN, breath: [3000, 0.01], heavy, hurt: { x: -0.06, lean: -0.1, bend: 0.06 }, falls: { ...crumple, ms: 480 },
  moves: {
    hits: point({ wind: 220, wait: 90, go: 90, step: fists ? 1 : 0.6, draw: { lean: -0.1 }, hit: { lean: 0.2, reach: 0.12 }, mark: fists ? "butt" : "stab", at: 0.6, force }),
    steps: quiet({ wind: 360, stay: 120, draw: { lean: 0.08, y: 0.02 }, hit: { x: 0.06, lean: 0.04 }, poses: ["rest", "rest"] }),
    lunge: point({ wind: 70, wait: 0, go: 120, step: fists ? 1 : 0.7, draw: {}, hit: { lean: 0.26, reach: 0.12 }, poses: ["rest", "strike"], mark: fists ? "butt" : "stab", at: 0.6, force }),
  },
});

export const ACT2: Readonly<Record<string, Beast>> = {
  // From the wrists only. Hit, he looks at his apron; dead, he lies down tidily.
  victuallers_man: {
    ...PLAIN, breath: [3200, 0.01], heavy: 0.9, hurt: { x: -0.08, bend: 0.2, sy: 0.97 }, falls: { ms: 900, to: { rot: -1.4, sy: 0.9 }, pose: "dead", lands: 0.7, force: 0.15 },
    moves: {
      sharpens: quiet({ wind: 420, stay: 240, draw: { bend: 0.1, lean: -0.03, shake: 0.012 }, hit: { bend: 0.1, shake: 0.008 } }),
      opens: rush({ wind: 340, wait: 160, go: 80, stop: 150, draw: { x: -0.06, lean: -0.18, sy: 0.97 }, hit: { lean: 0.24, reach: 0.08, sy: 0.97 }, mark: "crush", at: 0.65, force: 0.6, sounds: [null, "wedge"] }),
      lunge: point({ wind: 60, wait: 0, go: 120, draw: {}, hit: { lean: 0.2, reach: 0.12 }, poses: ["rest", "strike"], mark: "snip", force: 0.35 }),
    },
  },
  // Up on her toes, the needle comes under, and she leans on it. Hit, she is blown back a yard; dead, the drill holds her up.
  sabre_wasp: {
    ...PLAIN, breath: [1300, 0.012], heavy: 1.2, hurt: { x: -0.32, rot: -0.12, rear: 0.1 }, falls: { ms: 760, to: { rear: -0.18, sy: 0.9, bend: 0.14 }, pose: "dead", lands: 0.5, force: 0.1, stays: true },
    moves: {
      buffets: rush({ wind: 200, wait: 40, go: 110, draw: { rear: 0.14, y: 0.05, shake: 0.01 }, hit: { rear: -0.08, reach: 0.08 }, at: 0.65, force: 0.5 }),
      feels: quiet({ wind: 480, stay: 260, draw: { reach: 0.1, lean: 0.06, shake: 0.008 }, hit: { reach: 0.15, lean: 0.09, shake: 0.006 } }),
      drill: point({ wind: 380, wait: 120, go: 300, stop: 130, stay: 280, back: 420, draw: { sy: 1.1, rear: 0.1, bend: -0.06 }, hit: { lean: 0.16, bend: 0.2, shake: 0.022 }, at: 0.55, force: 0.75 }),
      lunge: point({ wind: 70, wait: 0, go: 100, draw: {}, hit: { reach: 0.16, lean: 0.12, rot: 0.05 }, poses: ["rest", "strike"], force: 0.5 }),
    },
  },
  // Out from under something and on her. Hit flat, a slap and nothing; full, it rocks; dead, it bursts once.
  chinch: {
    ...PLAIN, breath: [2100, 0.01], sheds: "wet", heavy: 1.3, hurt: { x: -0.06, sy: 0.78, sx: 1.12 }, falls: { ms: 420, to: { sy: 0.34, sx: 1.25 }, pose: "dead", lands: 0.45, force: 0.2 },
    moves: {
      bite: bite({ wind: 60, wait: 70, go: 90, draw: { x: 0.03, sy: 0.8, sx: 1.08 }, hit: { reach: 0.1, lean: 0.05 }, at: 0.25, force: 0.3 }),
      full: quiet({ wind: 560, stay: 260, draw: { rot: 0.04, sx: 1.04, shake: 0.004 }, hit: { rot: -0.04, sx: 1.06 }, poses: ["full", "full"] }),
    },
  },
  // From below and quick, as one threads a needle. Hit, he covers his hands first; dead, he is on his knees, forward.
  dubber: {
    ...PLAIN, breath: [2600, 0.012], heavy: 1.1, hurt: { x: -0.12, bend: 0.24, lean: 0.05 }, falls: { ms: 780, to: { sy: 0.62, bend: 0.34, lean: 0.28 }, pose: "dead", lands: 0.6, force: 0.15, how: "sits" },
    moves: {
      undoes: quiet({ wind: 360, stay: 220, draw: { sy: 0.92, lean: 0.12, bend: 0.1 }, hit: { lean: 0.2, reach: 0.12, bend: 0.06 }, poses: ["wind", "strike"] }),
      bodkin: point({ wind: 140, wait: 50, go: 45, stop: 60, stay: 20, back: 220, draw: { sy: 0.85, bend: 0.12, x: -0.04 }, hit: { sy: 1.02, reach: 0.16, lean: 0.12 }, at: 0.32, force: 0.4 }),
      picks: point({ wind: 170, wait: 70, go: 45, stop: 80, stay: 170, back: 260, draw: { sy: 0.83, bend: 0.14, x: -0.05 }, hit: { sy: 1, reach: 0.18, lean: 0.12, bend: -0.06 }, at: 0.32, force: 0.4 }),
      lunge: point({ wind: 40, wait: 0, go: 90, draw: {}, hit: { reach: 0.2, lean: 0.2, rot: 0.04 }, poses: ["rest", "strike"], at: 0.4, force: 0.45 }),
    },
  },
  // A shiver, and it is over her; then it walks, taking its time. Dead, it folds straight down like a stool.
  spitter: {
    ...PLAIN, breath: [3800, 0.01], heavy: 0.8, hurt: { x: -0.05, rot: -0.06, shake: 0.01 }, falls: { ms: 520, to: { sy: 0.4, sx: 1.2 }, pose: "dead", lands: 0.6, force: 0.25 },
    moves: {
      spit: point({ wind: 260, wait: 60, go: 120, stop: 60, stay: 220, back: 260, step: 0, draw: { sy: 0.95, rear: 0.05 }, hit: { shake: 0.05, reach: 0.03 }, mark: "splash", at: 0.5, force: 0.35, flies: "spray", sounds: [null, "spray"] }),
      walks_up: quiet({ wind: 720, stay: 200, draw: { x: 0.09, rot: 0.02 }, hit: { x: 0.17, rot: -0.02 }, poses: ["rest", "rest"] }),
      bite: bite({ wind: 280, wait: 170, go: 110, stop: 120, draw: { x: -0.05, rear: 0.12, sy: 0.96 }, hit: { reach: 0.14, lean: 0.06, rear: -0.05 }, force: 0.65 }),
      lunge: bite({ wind: 60, wait: 0, go: 120, draw: {}, hit: { reach: 0.16, rot: 0.05 }, poses: ["rest", "strike"], force: 0.5 }),
    },
  },
  // One leg comes down from far away and hooks. Hit, the body is a grey ring, and slows; dead, it hangs.
  long_legs: {
    ...PLAIN, breath: [2100, 0.02], heavy: 1.5, hurt: { x: -0.04, shake: 0.06, rot: 0.06 }, falls: { ms: 1000, reels: { shake: 0.05 }, to: { sy: 0.62, sx: 1.06 }, pose: "dead", lands: 0.7, force: 0.05 },
    moves: {
      reaches: point({ wind: 260, wait: 140, go: 90, step: 0.2, draw: { y: 0.04, rear: 0.08 }, hit: { reach: 0.34, lean: 0.06 }, at: 0.8, force: 0.35 }),
      line: quiet({ wind: 440, stay: 200, draw: { lean: -0.07, rear: 0.08 }, hit: { lean: 0.09, reach: 0.12 } }),
      hook: point({ wind: 330, wait: 210, go: 110, stop: 150, stay: 210, back: 520, step: 0.25, draw: { y: 0.05, rear: 0.12 }, hit: { reach: 0.38, lean: 0.1 }, mark: "rake", at: 0.7, force: 0.65 }),
      lunge: rush({ wind: 90, wait: 0, go: 200, step: 0.9, leap: 0.25, draw: { y: 0.06 }, hit: { sy: 0.8, sx: 1.04 }, poses: ["rest", "strike"], mark: "press", at: 0.8, force: 0.5 }),
    },
  },
  // A rush, a stop, a rush. Hit, it turns on the spot and is somewhere else.
  blackbeetle: {
    ...PLAIN, breath: [800, 0.01], heavy: 1.2, hurt: { x: -0.36, sx: 0.84, shake: 0.02 }, falls: { ...crumple, ms: 460 },
    moves: {
      bite: bite({ wind: 60, wait: 110, go: 80, stop: 50, back: 220, draw: { x: 0.1 }, hit: { reach: 0.08, lean: 0.05 }, at: 0.25, force: 0.35 }),
      bites: bite({ wind: 60, wait: 110, go: 80, stop: 50, back: 220, draw: { x: 0.1 }, hit: { reach: 0.08, lean: 0.05 }, at: 0.25, force: 0.35 }),
      feelers: quiet({ wind: 420, stay: 280, draw: { rear: 0.05, shake: 0.006 }, hit: { rear: 0.07, shake: 0.01 }, poses: ["rest", "rest"] }),
      kicks: rush({ wind: 160, wait: 60, go: 90, draw: { x: -0.05, sy: 0.88 }, hit: { rear: -0.22, x: 0.06 }, mark: "butt", at: 0.3, force: 0.55, sounds: [null, "blow.kick"] }),
      blunders: quiet({ wind: 300, stay: 60, draw: { x: -0.12, rot: 0.05, shake: 0.02 }, hit: { x: 0.12, rot: -0.05, shake: 0.03 }, poses: ["rest", "rest"] }),
      lunge: bite({ wind: 30, wait: 0, go: 120, draw: {}, hit: { reach: 0.1, lean: 0.08 }, poses: ["rest", "strike"], at: 0.3, force: 0.5 }),
    },
  },
  // A whole step and a swing from the hip. Hit, the claw comes across his face; dead, the claw lands first.
  chucker_out: {
    ...PLAIN, breath: [3600, 0.012], heavy: 0.7, hurt: { x: -0.05, bend: 0.14, reach: -0.05 }, falls: { ms: 1000, reels: { lean: 0.12 }, to: { sy: 0.64, bend: 0.22, lean: 0.4 }, pose: "dead", lands: 0.5, force: 0.7 },
    moves: {
      waves: quiet({ wind: 520, stay: 260, draw: { lean: -0.12, rear: 0.08 }, hit: { lean: 0.07, rear: 0.1 }, sounds: ["crusher.opens", null] }),
      claw: rush({ wind: 420, wait: 230, go: 140, stop: 200, stay: 170, back: 620, draw: { x: -0.17, lean: -0.24, sy: 0.95 }, hit: { lean: 0.28, rot: 0.06, sx: 1.05 }, mark: "crush", at: 0.55, force: 1, sounds: ["crusher.opens", "blow.crusher"] }),
      boots: rush({ wind: 200, wait: 60, go: 90, draw: { lean: 0.06, sy: 0.93 }, hit: { lean: -0.14, reach: 0.1 }, poses: ["rest", "rest"], mark: "butt", at: 0.15, force: 0.55, sounds: [null, "blow.kick"] }),
      lunge: point({ wind: 60, wait: 0, go: 90, draw: {}, hit: { reach: 0.12, lean: 0.14 }, poses: ["rest", "rest"], mark: "snip", force: 0.4 }),
    },
  },
  // Backwards, the tail coming over. Hit, it does not leave the eggs; dead, it is still curled round them.
  earwig: {
    ...PLAIN, breath: [3700, 0.011], heavy: 0.45, hurt: { sy: 0.94, bend: 0.05, shake: 0.012 }, falls: { ms: 1200, to: { sy: 0.82, bend: 0.26 }, pose: "dead", lands: 0.6, force: 0.3, stays: true },
    moves: {
      cleans: quiet({ wind: 460, stay: 280, draw: { bend: 0.14, reach: -0.04 }, hit: { bend: 0.17, shake: 0.006 }, poses: ["rest", "rest"] }),
      pincers: point({ wind: 340, wait: 180, go: 100, stop: 140, stay: 110, back: 460, step: 0.7, draw: { rear: -0.1, sy: 0.93 }, hit: { rear: 0.16, reach: 0.16, lean: 0.06 }, mark: "crush", at: 0.65, force: 0.7 }),
      nips: point({ wind: 190, wait: 60, go: 80, stop: 60, stay: 60, step: 0.7, draw: { rear: -0.08, sy: 0.95 }, hit: { rear: 0.12, reach: 0.15 }, mark: "snip", at: 0.6, force: 0.4 }),
      lunge: rush({ wind: 80, wait: 0, go: 150, draw: {}, hit: { rot: -0.06, lean: 0.14, reach: 0.12 }, poses: ["rest", "strike"], mark: "crush", force: 0.7 }),
    },
  },
  earwig_young: { ...PLAIN, sheds: "wet", breath: [1500, 0.03], heavy: 1.6, moves: { bite: bite({ wind: 70, wait: 0, go: 100, leap: 0.25, draw: { sy: 0.82, sx: 1.1 }, hit: { sy: 1.08, reach: 0.06 }, poses: ["rest", "rest"], at: 0.15, force: 0.12, sounds: [null, "bite.small"] }) } },

  // ---- hard ones
  // Nothing, and then she is further back and there is a second noise. Hit, the eyes turn; dead, the arm unfolds slowly by itself.
  thumb_splitter: {
    ...PLAIN, breath: [2600, 0.008], heavy: 0.28, hurt: { x: -0.02, shake: 0.018 }, falls: { ms: 1800, reels: { rear: 0.1, shake: 0.008 }, to: { sy: 0.78, bend: 0.2, lean: 0.24, reach: 0.12 }, pose: "dead", lands: 0.75, force: 0.6, stays: true },
    moves: {
      jab: rush({ wind: 220, wait: 260, go: 16, stop: 120, stay: 30, back: 320, step: 1, draw: { sy: 0.985 }, hit: { reach: 0.18, lean: 0.08 }, mark: "crush", at: 0.55, force: 0.75, sounds: [null, "jaws.go"] }),
      folds: quiet({ wind: 620, stay: 260, draw: { reach: -0.1, lean: -0.08, sy: 0.96 }, hit: { reach: -0.13, lean: -0.1, sy: 0.95 } }),
      blow: rush({ wind: 340, wait: 440, go: 16, stop: 260, stay: 90, back: 520, step: 1, draw: { sy: 0.97, reach: -0.12, lean: -0.08 }, hit: { reach: 0.24, lean: 0.12 }, mark: "crush", at: 0.6, force: 1, sounds: [null, "jaws.go"] }),
      lunge: rush({ wind: 40, wait: 0, go: 24, stop: 130, back: 380, step: 1, draw: {}, hit: { reach: 0.16, lean: 0.12, rot: 0.04 }, poses: ["rest", "strike"], mark: "crush", force: 0.8, sounds: [null, "jaws.go"] }),
    },
  },
  queue_1: queued(0.65, 0.4), queue_2: queued(0.4, 0.7), queue_3: queued(0.3, 1), queue_4: queued(0.15, 1.4, true),
  // Half out of its hole, and falls the rest. Hit, back in, and dust; dead, the head stays out and nods.
  death_watch: {
    ...PLAIN, breath: [4200, 0.009], heavy: 0.35, hurt: { x: -0.14, reach: -0.12, shake: 0.01 }, falls: { ms: 1600, reels: { bend: 0.12 }, to: { bend: 0.3, sy: 0.9 }, pose: "dead", lands: 0.7, force: 0.6, stays: true },
    moves: {
      butts: rush({ wind: 360, wait: 150, go: 110, stop: 170, stay: 80, back: 500, draw: { x: -0.1, reach: -0.14, rear: 0.06 }, hit: { reach: 0.2, lean: 0.1, rear: -0.06 }, mark: "butt", at: 0.6, force: 0.8, sounds: [null, "blow.head"] }),
      plaster: point({ wind: 260, wait: 60, go: 240, stop: 50, stay: 60, step: 0, draw: { bend: 0.14, reach: -0.05 }, hit: { bend: -0.08, shake: 0.024 }, mark: "splash", at: 0.95, force: 0.4, flies: "sand", sounds: [null, "sand"] }),
      listens: quiet({ wind: 560, stay: 320, draw: { bend: 0.1, lean: 0.05 }, hit: { bend: 0.1, lean: 0.05 }, poses: ["rest", "rest"] }),
      lunge: rush({ wind: 100, wait: 0, go: 210, stop: 150, step: 1.05, leap: 0.14, draw: {}, hit: { rot: 0.12, reach: 0.12 }, poses: ["rest", "strike"], mark: "press", at: 0.7, force: 0.85 }),
    },
  },

  // ---- bosses
  // The door is open and shut again and she has been moved a yard. Hit, it pulls the door to; dead, the door opens by itself.
  number_nine: {
    ...PLAIN, breath: [4800, 0.008], heavy: 0.2, hurt: { reach: -0.07, shake: 0.006 }, falls: { ms: 2100, reels: { reach: -0.08, shake: 0.008 }, to: { rear: 0.22, rot: -0.1, sy: 0.95 }, pose: "dead", lands: 0.6, force: 0.7, stays: true }, holds: { shut: "shut" },
    moves: {
      drags: point({ wind: 300, wait: 260, go: 60, stop: 130, stay: 0, back: 210, step: 0.8, draw: { reach: -0.08 }, hit: { reach: 0.22 }, mark: "rake", at: 0.4, force: 0.75 }),
      shut: quiet({ wind: 240, stay: 260, draw: { reach: -0.09 }, hit: { reach: -0.1, sy: 0.98 }, poses: ["shut", "shut"] }),
      comes: bite({ wind: 260, wait: 90, go: 180, step: 0.8, draw: { reach: -0.05, rear: 0.05 }, hit: { reach: 0.14, lean: 0.05 }, force: 0.5 }),
      fangs: bite({ wind: 460, wait: 360, go: 60, stop: 250, stay: 220, back: 600, draw: { rear: 0.18, reach: -0.1 }, hit: { rear: -0.1, reach: 0.22, lean: 0.06 }, at: 0.65, force: 1, sounds: [null, "jaws.great"] }),
      lunge: bite({ wind: 60, wait: 0, go: 90, stop: 150, back: 420, draw: {}, hit: { reach: 0.24, rear: -0.04 }, poses: ["shut", "strike"], force: 0.85 }),
    },
  },
  // Reaches down without looking. Hit, holds on tighter; dead, lets go one leg at a time.
  robber: {
    ...PLAIN, breath: [5000, 0.009], heavy: 0.25, hurt: { sy: 0.965, shake: 0.006 }, falls: { ms: 2300, reels: { rot: 0.12, shake: 0.012 }, to: { rot: -2.3, about: 1, y: -0.05 }, pose: "dead", lands: 0.62, force: 1, how: "drops" },
    moves: {
      pinch: point({ wind: 300, wait: 170, go: 90, stop: 130, stay: 100, back: 460, step: 0.7, draw: { rear: 0.12, lean: -0.05 }, hit: { reach: 0.24, rear: -0.08 }, mark: "crush", at: 0.75, force: 0.7 }),
      climbs: quiet({ wind: 660, stay: 300, draw: { sy: 0.93 }, hit: { y: 0.12, rear: 0.14 } }),
      drops: rush({ wind: 420, wait: 210, go: 240, stop: 250, stay: 220, back: 780, step: 1, leap: 0.5, draw: { y: 0.18, rear: 0.12 }, hit: { sy: 0.82, sx: 1.08 }, mark: "press", at: 0.9, force: 1 }),
      pinches: point({ wind: 200, wait: 80, go: 80, stop: 70, stay: 60, back: 380, step: 0.7, draw: { rear: 0.1 }, hit: { reach: 0.22, rear: -0.06 }, mark: "snip", at: 0.7, force: 0.5 }),
      lunge: point({ wind: 90, wait: 0, go: 120, stop: 140, back: 440, step: 0.75, draw: {}, hit: { reach: 0.26, rot: 0.06 }, poses: ["rest", "strike"], mark: "crush", at: 0.7, force: 0.8 }),
    },
  },
  // Carves, never swings. Hit, he puts the lid back on before he looks; dead, he sits down in his own chair.
  victualler: {
    ...PLAIN, breath: [5400, 0.014], heavy: 0.18, hurt: { bend: 0.06, sy: 0.98 }, falls: { ms: 2100, reels: { lean: -0.05, bend: 0.05 }, to: { sy: 0.76, bend: 0.1 }, pose: "dead", lands: 0.55, force: 0.9, how: "sits", stays: true },
    moves: {
      ladle: rush({ wind: 300, wait: 130, go: 140, stop: 140, draw: { lean: -0.1, rear: 0.08 }, hit: { lean: 0.2, reach: 0.08 }, mark: "butt", at: 0.85, force: 0.7 }),
      rakes: quiet({ wind: 540, stay: 260, draw: { bend: 0.18, lean: 0.06 }, hit: { bend: 0.14, shake: 0.012 } }),
      cleaver: rush({ wind: 440, wait: 320, go: 170, stop: 210, stay: 220, back: 640, draw: { lean: -0.08, rear: 0.16 }, hit: { lean: 0.2, reach: 0.12, bend: 0.06 }, mark: "rake", at: 0.6, force: 1 }),
      skewers: point({ wind: 220, wait: 70, go: 55, stop: 60, stay: 40, draw: { lean: -0.05 }, hit: { reach: 0.18, lean: 0.08 }, at: 0.55, force: 0.45 }),
      eats: bite({ wind: 520, wait: 420, go: 130, stop: 270, stay: 420, back: 760, draw: { sy: 0.9, rear: 0.12 }, hit: { lean: 0.26, reach: 0.18, bend: 0.1 }, mark: "crush", at: 0.6, force: 1, sounds: [null, "jaws.great"] }),
      lunge: point({ wind: 80, wait: 0, go: 110, stop: 130, draw: {}, hit: { reach: 0.2, lean: 0.12 }, poses: ["rest", "strike"], force: 0.7 }),
    },
  },
};
