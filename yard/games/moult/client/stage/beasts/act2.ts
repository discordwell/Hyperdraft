// The beasts of Act 2, the Hasp and what lives in it, each as the design says it moves (beasts.ts).

import type { Beast } from "./kinds.ts";
import { PLAIN, bite, crumple, point, quiet, rush } from "./kinds.ts";

/** Four of them are one line, and each blow is the whole line's: the front man's is the heaviest. */
const queued = (force: number, heavy: number, mark: "butt" | "stab" = "butt"): Beast => ({
  ...PLAIN, breath: [3000, 0.01], heavy, hurt: { x: -0.06, lean: -0.1, bend: 0.06 }, falls: { ...crumple, ms: 560, how: "flat" },
  moves: {
    hits: point({ wind: 220, wait: 90, go: 90, step: 1, draw: { lean: -0.12 }, hit: { lean: 0.24, reach: 0.1 }, mark, at: mark === "stab" ? 0.4 : 0.6, force }),
    steps: quiet({ wind: 360, stay: 120, draw: { lean: 0.08, y: 0.02 }, hit: { x: 0.06, lean: 0.04 }, poses: ["rest", "rest"] }),
    lunge: point({ wind: 70, wait: 0, go: 120, step: 1, draw: {}, hit: { lean: 0.26, reach: 0.12 }, poses: ["rest", "strike"], mark, at: mark === "stab" ? 0.4 : 0.6, force }),
  },
});

export const ACT2: Readonly<Record<string, Beast>> = {
  // From the elbow only, and never in a hurry. Hit, he sets his feet again; dead, he lies down tidily.
  victuallers_man: {
    ...PLAIN, breath: [3200, 0.008], heavy: 0.9, hurt: { x: -0.1, rot: -0.09, sy: 0.98 }, falls: { ms: 900, to: { rot: -1.4, sy: 0.9 }, pose: "dead", lands: 0.7, force: 0.15, how: "flat" },
    limbs: [{ sways: 0.03, struck: 0.55, hangs: 0.2 }, { sways: 0, struck: 0, hangs: 0 }],
    moves: {
      sharpens: point({ wind: 260, wait: 40, go: 90, stop: 70, stay: 90, back: 300, step: 0.8, draw: { x: -0.03, rot: -0.03 }, hit: { rot: 0.05, reach: 0.03 }, limbs: [[1.75, 0.75, 0.5]], mark: "snip", at: 0.55, force: 0.25 }),
      opens: rush({ wind: 340, wait: 170, go: 80, stop: 150, stay: 110, back: 420, draw: { x: -0.06, rot: -0.08 }, hit: { rot: 0.1, lean: 0.05, sy: 0.98 }, limbs: [[2.3, 0.7, 0.35]], mark: "crush", at: 0.65, force: 0.6 }),
      lunge: point({ wind: 70, wait: 0, go: 120, draw: { rot: -0.03 }, hit: { rot: 0.09, reach: 0.05 }, limbs: [[1.9, 0.9, 0.6]], poses: ["rest", "strike"], mark: "snip", force: 0.35 }),
    },
  },
  // Up on her toes, the needle, trailed behind her to the ground, comes over straight, and she leans on it. Hit, she is blown back a yard; dead, the drill holds her up.
  sabre_wasp: {
    ...PLAIN, breath: [1300, 0.012], heavy: 1.2, hurt: { x: -0.32, rot: -0.12, rear: 0.1 }, falls: { ms: 760, to: { rear: -0.18, sy: 0.9, bend: 0.14 }, pose: "dead", lands: 0.5, force: 0.1, stays: true },
    limbs: [{ sways: 0.03, struck: 0.22, hangs: -0.3 }, { sways: 0.07, struck: 0.5, hangs: -0.25 }, { sways: 0.02, struck: 0.3, hangs: 0.35 }],
    moves: {
      buffets: rush({ wind: 200, wait: 40, go: 110, draw: { rear: 0.14, y: 0.05, shake: 0.01 }, hit: { rear: -0.08, reach: 0.08 }, limbs: [[-0.3, 0.12, 0], [0.8, 0.3, 0.5]], at: 0.65, force: 0.5 }),
      feels: quiet({ wind: 420, stay: 420, draw: { reach: 0.06, lean: 0.04 }, hit: { reach: 0.1, lean: 0.06, shake: 0.004 }, limbs: [[-0.25, -0.3, -0.35], [0.75, 0.2, 0.55]] }),
      // The needle comes over her head and stands in the plate for as long as she leans on it.
      drill: point({ wind: 460, wait: 120, go: 170, stop: 130, stay: 300, back: 520, step: 0.95, draw: { x: -0.05, sy: 0.95, rear: 0.06 }, hit: { sy: 1.04, lean: 0.05, shake: 0.014 }, limbs: [[-1.5, -3.32, -3.4], [0.5, 0.9, 0.9], [-0.4, [-0.77, 0, 0, 0.16], [-0.77, 0, 0, 0.16]]], at: 0.55, force: 0.75 }),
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
    ...PLAIN, breath: [2600, 0.01], heavy: 1.1, hurt: { x: -0.12, rot: -0.1, lean: -0.05 }, falls: { ms: 780, to: { sy: 0.62, bend: 0.34, lean: 0.28 }, pose: "dead", lands: 0.6, force: 0.15, how: "flat" },
    limbs: [{ sways: 0.05, struck: 0.6, hangs: -0.9 }, { sways: 0.06, struck: -0.5, hangs: -0.7 }],
    moves: {
      undoes: quiet({ wind: 360, stay: 320, draw: { sy: 0.97, lean: 0.06 }, hit: { lean: 0.1, reach: 0.1 }, limbs: [[0.45, -0.35, 0.3], [-0.35, 0.4, -0.2]], poses: ["wind", "strike"] }),
      bodkin: point({ wind: 160, wait: 60, go: 45, stop: 60, stay: 20, back: 240, draw: { sy: 0.95, x: -0.06, lean: -0.06 }, hit: { sy: 1.02, reach: 0.14, lean: 0.1 }, limbs: [[0.35, 0.1, 0], [0.85, -0.12, -0.3]], at: 0.32, force: 0.4 }),
      picks: point({ wind: 190, wait: 80, go: 45, stop: 80, stay: 190, back: 280, draw: { sy: 0.94, x: -0.06, lean: -0.06 }, hit: { sy: 1.01, reach: 0.16, lean: 0.1 }, limbs: [[0.8, -0.1, 0.35], [0.85, -0.12, -0.4]], at: 0.32, force: 0.4 }),
      lunge: point({ wind: 40, wait: 0, go: 90, draw: {}, hit: { reach: 0.18, lean: 0.14, rot: 0.04 }, limbs: [[0.4, 0, 0], [0.7, -0.1, -0.2]], poses: ["rest", "strike"], at: 0.4, force: 0.45 }),
    },
  },
  // A shiver, and it is over her; then it walks, taking its time. Dead, it folds straight down like a stool.
  spitter: {
    ...PLAIN, breath: [3800, 0.01], heavy: 0.8, hurt: { x: -0.05, rot: -0.06, shake: 0.01 }, falls: { ms: 520, to: { sy: 0.4, sx: 1.2 }, pose: "dead", lands: 0.6, force: 0.25 },
    limbs: [{ sways: 0.05, struck: 0.4, hangs: -0.5 }, { sways: 0.06, struck: 0.5, hangs: -0.4 }],
    moves: {
      spit: point({ limbs: [[0.45, 0.55, 0.5], [0.4, 0.5, 0.45]], wind: 260, wait: 60, go: 120, stop: 60, stay: 220, back: 260, step: 0, draw: { sy: 0.95, rear: 0.05 }, hit: { shake: 0.05, reach: 0.03 }, mark: "splash", at: 0.5, force: 0.35, flies: "spray" }),
      walks_up: quiet({ wind: 720, stay: 200, draw: { x: 0.09, rot: 0.02 }, hit: { x: 0.17, rot: -0.02 }, limbs: [[0.3, -0.15, 0.1], [-0.2, 0.25, 0]], poses: ["rest", "rest"] }),
      bite: bite({ wind: 280, wait: 170, go: 110, stop: 120, draw: { x: -0.05, rear: 0.12, sy: 0.96 }, hit: { reach: 0.1, lean: 0.06, rear: -0.05 }, limbs: [[0.7, -0.35, -0.6], [0.65, -0.2, -0.45]], force: 0.65 }),
      lunge: bite({ wind: 60, wait: 0, go: 120, draw: {}, hit: { reach: 0.12, rot: 0.05 }, limbs: [[0.5, -0.3, -0.4], [0.45, -0.15, -0.3]], poses: ["rest", "strike"], force: 0.5 }),
    },
  },
  // One leg comes down from far away and hooks. Hit, the body is a grey ring, and slows; dead, it hangs.
  long_legs: {
    ...PLAIN, breath: [2100, 0.02], heavy: 1.5, hurt: { x: -0.04, shake: 0.06, rot: 0.06 }, falls: { ms: 1000, reels: { shake: 0.05 }, to: { sy: 0.62, sx: 1.06 }, pose: "dead", lands: 0.7, force: 0.05 },
    limbs: [{ sways: 0.03, struck: 0.18, hangs: -0.12 }, { sways: 0.04, struck: 0.25, hangs: -0.2 }],
    moves: {
      reaches: point({ wind: 260, wait: 140, go: 90, step: 0.85, draw: { y: 0.02, rot: -0.03 }, hit: { x: 0.04, lean: 0.03 }, limbs: [[0.1, 0, 0], [0.95, 0.12, -0.1]], at: 0.8, force: 0.35 }),
      line: quiet({ wind: 440, stay: 200, draw: { lean: -0.04 }, hit: { lean: 0.05 }, limbs: [[0.55, 0.1, 0], [0.7, 0.2, 0]] }),
      hook: point({ wind: 330, wait: 210, go: 110, stop: 150, stay: 210, back: 520, step: 0.95, draw: { y: 0.03, rot: -0.05 }, hit: { x: 0.05, lean: 0.05 }, limbs: [[0.3, 0, 0], [1.25, 0.1, -0.25]], mark: "rake", at: 0.7, force: 0.65 }),
      lunge: rush({ wind: 90, wait: 0, go: 200, step: 0.9, leap: 0.25, draw: { y: 0.06 }, hit: { sy: 0.8, sx: 1.04 }, poses: ["rest", "strike"], mark: "press", at: 0.8, force: 0.5 }),
    },
  },
  // A rush, a stop, a rush. Hit, it turns on the spot and is somewhere else.
  blackbeetle: {
    ...PLAIN, breath: [800, 0.01], heavy: 1.2, hurt: { x: -0.36, sx: 0.9, shake: 0.02 }, falls: { ...crumple, ms: 460 },
    limbs: [{ sways: 0.1, struck: 0.7, hangs: -0.35 }, { sways: 0.12, struck: 0.8, hangs: -0.6 }],
    moves: {
      bite: bite({ wind: 60, wait: 110, go: 80, stop: 50, back: 220, draw: { x: 0.1 }, limbs: [[0.5, 0.95, 0.6], [0.5, 1.1, 0.7]], hit: { x: 0.34, reach: 0.1, lean: 0.06 }, at: 0.25, force: 0.35 }),
      bites: bite({ wind: 60, wait: 110, go: 80, stop: 50, back: 220, draw: { x: 0.1 }, limbs: [[0.5, 0.95, 0.6], [0.5, 1.1, 0.7]], hit: { x: 0.34, reach: 0.1, lean: 0.06 }, at: 0.25, force: 0.35 }),
      feelers: quiet({ wind: 420, stay: 420, draw: { rear: 0.05 }, hit: { rear: 0.06, shake: 0.004 }, limbs: [[0.6, 0.05, 0.4], [-0.45, 0.35, -0.2]], poses: ["rest", "rest"] }),
      kicks: rush({ wind: 160, wait: 60, go: 90, draw: { x: -0.05, sy: 0.88 }, hit: { rear: -0.22, x: 0.3 }, mark: "butt", at: 0.3, force: 0.55 }),
      blunders: quiet({ wind: 300, stay: 60, draw: { x: -0.12, rot: 0.05, shake: 0.02 }, hit: { x: 0.12, rot: -0.05, shake: 0.03 }, poses: ["rest", "rest"] }),
      lunge: bite({ wind: 30, wait: 0, go: 120, draw: {}, hit: { x: 0.34, reach: 0.12, lean: 0.08 }, limbs: [[0.2, 0.9, 0.5], [0.2, 1, 0.6]], poses: ["rest", "strike"], at: 0.3, force: 0.5 }),
    },
  },
  // A whole step and a swing from the hip. Hit, the claw comes across his face; dead, the claw lands first.
  chucker_out: {
    ...PLAIN, breath: [3600, 0.012], heavy: 0.7, hurt: { x: -0.05, bend: 0.14, reach: -0.05 }, falls: { ms: 1000, reels: { lean: 0.12 }, to: { sy: 0.64, bend: 0.22, lean: 0.4 }, pose: "dead", lands: 0.5, force: 0.7, how: "flat" },
    moves: {
      waves: quiet({ wind: 520, stay: 260, draw: { lean: -0.12, rear: 0.08 }, hit: { lean: 0.07, rear: 0.1 } }),
      claw: rush({ wind: 420, wait: 230, go: 140, stop: 200, stay: 170, back: 620, draw: { x: -0.17, lean: -0.24, sy: 0.95 }, hit: { lean: 0.28, rot: 0.06, sx: 1.05 }, mark: "crush", at: 0.55, force: 1 }),
      boots: rush({ wind: 200, wait: 60, go: 90, draw: { lean: 0.06, sy: 0.93 }, hit: { lean: -0.14, reach: 0.1 }, poses: ["rest", "rest"], mark: "butt", at: 0.15, force: 0.55 }),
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
  earwig_young: { ...PLAIN, sheds: "wet", breath: [1500, 0.03], heavy: 1.6, moves: { bite: bite({ wind: 70, wait: 0, go: 100, leap: 0.25, draw: { sy: 0.82, sx: 1.1 }, hit: { sy: 1.08, reach: 0.06 }, poses: ["rest", "rest"], at: 0.15, force: 0.12 }) } },

  // ---- hard ones
  // Nothing, and then she is further back and there is a second noise. Hit, the eyes turn; dead, the arm unfolds slowly by itself.
  thumb_splitter: {
    ...PLAIN, breath: [2600, 0.008], heavy: 0.28, hurt: { x: -0.02, shake: 0.018 }, falls: { ms: 1800, reels: { rear: 0.1, shake: 0.008 }, to: { sy: 0.78, bend: 0.2, lean: 0.24, reach: 0.12 }, pose: "dead", lands: 0.75, force: 0.6, stays: true },
    moves: {
      jab: rush({ wind: 220, wait: 260, go: 16, stop: 120, stay: 30, back: 320, step: 1, draw: { sy: 0.985 }, hit: { reach: 0.18, lean: 0.08 }, mark: "crush", at: 0.55, force: 0.75 }),
      folds: quiet({ wind: 620, stay: 260, draw: { reach: -0.1, lean: -0.08, sy: 0.96 }, hit: { reach: -0.13, lean: -0.1, sy: 0.95 } }),
      blow: rush({ wind: 340, wait: 440, go: 16, stop: 260, stay: 90, back: 520, step: 1, draw: { sy: 0.97, reach: -0.12, lean: -0.08 }, hit: { reach: 0.24, lean: 0.12 }, mark: "crush", at: 0.6, force: 1 }),
      lunge: rush({ wind: 40, wait: 0, go: 24, stop: 130, back: 380, step: 1, draw: {}, hit: { reach: 0.16, lean: 0.12, rot: 0.04 }, poses: ["rest", "strike"], mark: "crush", force: 0.8 }),
    },
  },
  queue_1: queued(0.65, 0.4), queue_2: queued(0.4, 0.7, "stab"), queue_3: queued(0.3, 1), queue_4: queued(0.15, 1.4),
  // Half out of its hole, and falls the rest. Hit, back in, and dust; dead, the head stays out and nods.
  // The beam stays where it is: only what is in it goes for her. Its parts: the beetle, and the beam it goes back under.
  death_watch: {
    ...PLAIN, breath: [4200, 0.002], heavy: 0.35, hurt: { shake: 0.01 }, falls: { ms: 1600, reels: { shake: 0.01 }, to: {}, pose: "dead", lands: 0.7, force: 0.6, stays: true },
    limbs: [{ sways: [0.012, 0.006, -0.004], struck: [0.05, -0.1, 0.06], hangs: [-0.3, 0.03, -0.05] }, { sways: 0, struck: 0, hangs: 0 }],
    moves: {
      butts: rush({ wind: 360, wait: 150, go: 110, stop: 170, stay: 80, back: 500, step: 0, draw: { shake: 0.003 }, hit: { shake: 0.012 }, limbs: [[[0.1, -0.12, 0.07], [-0.05, 0.7, -0.1], [-0.12, 0.68, -0.16]]], mark: "butt", at: 0.6, force: 0.8 }),
      plaster: point({ wind: 260, wait: 60, go: 240, stop: 50, stay: 60, step: 0, draw: { shake: 0.004 }, hit: { shake: 0.03 }, limbs: [[[0.06, -0.09, 0.05], [-0.04, 0.05, -0.03], [0.02, -0.04, 0.02]]], mark: "splash", at: 0.95, force: 0.4, flies: "sand" }),
      listens: quiet({ wind: 560, stay: 320, draw: {}, hit: {}, limbs: [[[-0.14, 0.05, -0.04], [-0.14, 0.05, -0.04], [-0.1, 0.07, -0.05]]], poses: ["rest", "rest"] }),
      lunge: rush({ wind: 100, wait: 0, go: 210, stop: 150, step: 0, draw: {}, hit: { shake: 0.014 }, limbs: [[[0.12, -0.06, 0.05], [-0.1, 0.72, 0.02], [-0.2, 0.7, -0.12]]], poses: ["rest", "strike"], mark: "press", at: 0.7, force: 0.85 }),
    },
  },

  // ---- bosses
  // The door is open and shut again and she has been moved a yard. Hit, it draws back into the dark; dead, the door opens by itself.
  // The house does not give: what is in the door comes out of it. Its parts: the spider, and on it the low leg, the top one, the one under that, the near one, the jaws.
  number_nine: {
    ...PLAIN, breath: [4800, 0], heavy: 0.2, hurt: { shake: 0.006 }, falls: { ms: 2100, reels: { shake: 0.002 }, to: {}, meets: {}, firm: true, pose: "dead", lands: 0.6, force: 0.7, stays: true }, holds: { shut: "shut" },
    limbs: [
      { sways: [0.006, 0, 0, 0.014], struck: [0.03, 0, 0, -0.12], hangs: [-0.14, 0, -0.07, -0.12] }, { sways: 0.02, struck: 0.25, hangs: 0.35 }, { sways: 0.03, struck: 0.45, hangs: -0.9 },
      { sways: 0.035, struck: 0.35, hangs: -0.7 }, { sways: 0.01, struck: 0.1, hangs: 0.2 }, { sways: 0.045, struck: 0.4, hangs: -0.2 },
    ],
    moves: {
      drags: point({ wind: 300, wait: 260, go: 60, stop: 130, stay: 0, back: 210, step: 0.7, draw: {}, hit: { shake: 0.004 }, limbs: [[[0.02, 0, 0, -0.05], [0, 0.03, 0, 0.14], [0, 0, 0, 0.02]], [0, 0, 0], [[0.5, 0, 0, 0.1], [-0.12, 0, 0, 1.1], [0.1, 0, 0, 0.3]], [[0.4, 0, 0, 0], [0.12, 0, 0, 1.2], [0, 0, 0, 0.3]], [0, 0, 0], [0.2, 0.5, 0.2]], mark: "rake", at: 0.4, force: 0.75 }),
      shut: quiet({ wind: 240, stay: 260, draw: {}, hit: {}, limbs: [[[0.02, 0, 0, -0.16], 0, 0]], poses: ["shut", "shut"] }),
      comes: bite({ wind: 260, wait: 90, go: 180, step: 0.75, draw: {}, hit: { shake: 0.004 }, limbs: [[[0.04, 0, 0, -0.06], [0, 0.05, 0, 0.2], [0, 0.03, 0, 0.16]], [0.2, 0.3, 0.1], [[0.4, 0, 0, 0], [0.15, 0, 0, 0.5], [0, 0, 0, 0.3]], [[0.3, 0, 0, 0], [0.25, 0, 0, 0.5], [0.1, 0, 0, 0.3]], [0, 0.1, 0], [0.5, [-0.1, 0, 0, 0.2], 0.2]], force: 0.5 }),
      fangs: bite({ wind: 460, wait: 360, go: 60, stop: 250, stay: 220, back: 600, step: 0.85, draw: {}, hit: { shake: 0.006 }, limbs: [[[0.1, 0, 0, 0.02], [-0.03, 0.05, 0, 0.22], [-0.05, 0.05, 0, 0.22]], [0.1, 0.2, 0.2], [[0.75, 0, 0, 0.1], [0.3, 0, 0, 0.45], [0, 0, 0, 0.5]], [[0.7, 0, 0, 0.1], [0.2, 0, 0, 0.5], [-0.1, 0, 0, 0.55]], [0, 0, 0], [[0.95, 0, 0, 0.15], [0.35, 0, 0, 0.6], [-0.1, 0, 0, 0.6]]], at: 0.65, force: 1 }),
      lunge: bite({ wind: 60, wait: 0, go: 90, stop: 150, back: 420, step: 0.7, draw: {}, hit: { shake: 0.006 }, limbs: [[0, [0, 0.05, 0, 0.22], [0, 0.03, 0, 0.18]], [0.2, 0.3, 0.1], [0.4, [0.15, 0, 0, 0.8], [0, 0, 0, 0.4]], [0.3, [0.2, 0, 0, 0.9], [0.1, 0, 0, 0.4]], [0, 0, 0], [0.8, [0.2, 0, 0, 0.4], 0]], poses: ["shut", "strike"], force: 0.85 }),
    },
  },
  // Reaches down without looking. Hit, holds on tighter; dead, lets go one leg at a time.
  // Its parts: the upper leg before and the one behind, the small claw, the great one, two feelers.
  robber: {
    ...PLAIN, breath: [5000, 0.009], heavy: 0.25, hurt: { sy: 0.975, shake: 0.006 }, falls: { ms: 2300, reels: { rot: 0.12, shake: 0.012 }, to: { rot: -2.3, about: 1, y: -0.05 }, meets: { rot: -3, about: 1, sy: 0.86 }, hop: 0.12, pose: "dead", lands: 0.62, force: 1, how: "drops" },
    limbs: [
      { sways: 0.03, struck: 0.3, hangs: -0.5 }, { sways: 0.03, struck: -0.3, hangs: 0.6 }, { sways: 0.04, struck: 0.3, hangs: 0.6 }, { sways: 0.03, struck: 0.22, hangs: 0.7 },
      { sways: 0.07, struck: 0.4, hangs: -0.4 }, { sways: 0.07, struck: -0.4, hangs: 0.4 },
    ],
    moves: {
      pinch: point({ wind: 300, wait: 170, go: 90, stop: 130, stay: 100, back: 460, step: 0.95, draw: { rear: 0.05, lean: -0.05, x: -0.05 }, hit: { lean: 0.05 }, limbs: [[0.35, -0.1, 0], [-0.2, 0, 0], [0.4, 0.1, 0.2], [-0.45, [1.35, 0.06, 0.05, 0.12], [1.05, 0.04, 0.03, 0.08]], [0.35, -0.1, 0], [-0.3, 0.1, 0]], mark: "crush", at: 0.6, force: 0.7 }),
      climbs: quiet({ wind: 660, stay: 300, draw: { sy: 0.95 }, hit: { y: 0.1, rot: 0.03 }, limbs: [[0.45, -0.1, 0.4], [-0.1, -0.45, -0.1], [0.5, 0.2, 0.4], [0.3, 0.5, 0.35], [0.3, 0.1, 0.3], [-0.3, -0.1, -0.3]] }),
      drops: rush({ wind: 420, wait: 210, go: 240, stop: 250, stay: 220, back: 780, step: 1, leap: 0.5, draw: { y: 0.18 }, hit: { sy: 0.88, sx: 1.05 }, limbs: [[0.55, -0.2, -0.1], [-0.55, 0.2, 0.1], [0.6, -0.1, 0], [[0.7, 0, 0.03], -0.15, 0], [0.5, -0.2, 0], [-0.5, 0.2, 0]], mark: "press", at: 0.9, force: 1 }),
      pinches: point({ wind: 200, wait: 80, go: 80, stop: 70, stay: 60, back: 380, step: 0.95, draw: { rear: 0.04 }, hit: { lean: 0.04 }, limbs: [[0.2, 0, 0], [-0.1, 0, 0], [-0.35, [1.1, 0.12, 0.08, 0.15], 0.5], [-0.3, [1, 0.04, 0.03, 0.06], 0.7], [0.2, 0, 0], [-0.2, 0, 0]], mark: "snip", at: 0.55, force: 0.5 }),
      lunge: point({ wind: 90, wait: 0, go: 120, stop: 140, back: 440, step: 0.95, draw: {}, hit: { lean: 0.06 }, limbs: [[0.4, -0.15, 0], [-0.3, 0, 0], [0.3, [0.9, 0.1, 0.05, 0.1], 0.3], [-0.2, [1.4, 0.08, 0.05, 0.14], 1], [0.3, -0.2, 0], [-0.3, 0.2, 0]], poses: ["rest", "strike"], mark: "crush", at: 0.6, force: 0.8 }),
    },
  },
  // Carves, never swings. Hit, he puts his hand on the lid before he looks; dead, he goes down behind his copper, the hand last.
  // Up on her hind legs with the piece held out, she steps in, lays it on, and steps back to look. Hit, she is blown back a little and hums.
  porter: {
    ...PLAIN, breath: [4200, 0.006], heavy: 0.35, hurt: { x: -0.06, rot: -0.03, shake: 0.008 }, falls: { ...crumple, ms: 1700, to: { sy: 0.5, bend: 0.1, lean: 0.06 }, lands: 0.55, force: 0.8, how: "sinks" },
    moves: {
      nips: point({ wind: 240, wait: 80, go: 80, stop: 60, stay: 40, back: 380, step: 0.95, draw: { x: -0.05 }, hit: { reach: 0.14, lean: 0.06 }, poses: ["rest", "rest"], mark: "snip", at: 0.6, force: 0.45 }),
      sets: point({ wind: 520, wait: 240, go: 150, stop: 160, stay: 160, back: 620, step: 0.9, draw: { sy: 1.06, rear: 0.14, y: -0.03 }, hit: { reach: 0.1, lean: 0.12, sy: 0.93 }, poses: ["rest", "rest"], mark: "press", at: 0.7, force: 0.9 }),
      backs: point({ wind: 220, wait: 60, go: 110, stop: 70, stay: 40, back: 420, step: 1.05, draw: { x: -0.07, lean: -0.05 }, hit: { reach: 0.08, lean: 0.1 }, poses: ["rest", "rest"], mark: "press", at: 0.5, force: 0.55 }),
      lunge: point({ wind: 70, wait: 0, go: 110, stop: 50, back: 380, step: 1, draw: {}, hit: { reach: 0.14, lean: 0.08 }, poses: ["rest", "rest"], mark: "snip", at: 0.6, force: 0.45 }),
    },
  },
  upholsterer: {
    ...PLAIN, breath: [1500, 0.012], heavy: 0.8, hurt: { x: -0.12, rot: -0.07, shake: 0.012 }, falls: { ...crumple, ms: 1500, to: { sy: 0.55, bend: 0.3, lean: 0.12 }, lands: 0.6, force: 0.5, how: "sinks" },
    moves: {
      cuts: point({ wind: 260, wait: 110, go: 90, stop: 70, stay: 60, back: 380, step: 0.95, draw: { x: -0.06, lean: -0.08 }, hit: { reach: 0.12, lean: 0.14 }, poses: ["rest", "cuts"], mark: "snip", at: 0.6, force: 0.55 }),
      folds: point({ wind: 300, wait: 60, go: 120, stop: 60, stay: 40, back: 360, step: 1.05, draw: { sy: 0.96, rear: 0.06 }, hit: { reach: 0.1, lean: 0.2, sy: 0.97 }, poses: ["rest", "folds"], mark: "press", at: 0.5, force: 0.45 }),
      tacks: point({ wind: 180, wait: 60, go: 60, stop: 40, stay: 20, back: 340, step: 1, draw: { x: -0.05 }, hit: { reach: 0.14, lean: 0.1 }, poses: ["rest", "cuts"], mark: "stab", at: 0.55, force: 0.35 }),
      lunge: point({ wind: 70, wait: 0, go: 110, stop: 50, back: 360, step: 1, draw: {}, hit: { reach: 0.14, lean: 0.12 }, poses: ["rest", "cuts"], mark: "stab", at: 0.5, force: 0.45 }),
    },
  },
  // Its parts: the man, on him the arm with the fork, the copper before him, the lid, his hand on it, the steam.
  victualler: {
    ...PLAIN, breath: [5400, 0], heavy: 0.18, hurt: { shake: 0.006 }, falls: { ms: 2100, reels: { shake: 0.004 }, to: {}, meets: { rot: -0.4, sy: 0.92 }, pose: "dead", lands: 0.55, force: 0.9, how: "sits", stays: true, alive: [[0.472, 0], [0.507, 0.27], [0.522, 0.335], [0.541, 0.597], [0.556, 0.696], [0.502, 0.823], [0.389, 0.904], [0.378, 1]] },
    limbs: [
      { sways: [0.008, 0, 0.004], struck: [0.11, -0.02, 0], hangs: [-0.1, 0, -0.42] }, { sways: 0.025, struck: 0.3, hangs: -0.5 }, { sways: 0, struck: 0, hangs: 0 },
      { sways: 0.004, struck: 0.05, hangs: 0 }, { sways: 0, struck: -0.1, hangs: [0.1, 0.03, 0.4] }, { sways: [0.09, 0, 0, 0.06], struck: 0.3, hangs: [0, 0, 0, -0.9] },
    ],
    // He and the copper stay at the fire: what is in it goes for her, and what he throws; for the cleaver he comes half way over it.
    moves: {
      ladle: point({ wind: 320, wait: 130, go: 190, stop: 110, stay: 160, back: 460, step: 0, draw: {}, hit: { shake: 0.006 }, limbs: [[0.06, -0.08, -0.04], [0.35, -0.75, -0.3], [0, 0, 0], [0.06, 0.32, 0.12], [0, 0, 0], [[0, 0, 0, 0.1], [0.3, 0, 0, 0.7], [0.1, 0, 0, 0.4]]], mark: "splash", at: 0.7, force: 0.7, flies: "spray", from: [0.5, 0.62] }),
      rakes: quiet({ wind: 540, stay: 260, draw: { shake: 0.006 }, hit: { shake: 0.01 }, limbs: [[[-0.1, 0, -0.05], [-0.08, 0, -0.05], 0], [-0.35, 0.1, -0.2], [0, 0, 0], [0.05, 0.14, 0.05], [0, 0, 0], [[0.1, 0, 0, 0.6], [-0.1, 0, 0, 0.9], [0, 0, 0, 0.5]]] }),
      cleaver: rush({ wind: 440, wait: 320, go: 150, stop: 210, stay: 220, back: 640, step: 0.65, draw: { x: -0.03 }, hit: { shake: 0.006 }, limbs: [[[0.12, -0.02, 0.02], [-0.24, 0.08, 0], [-0.26, 0.08, -0.02]], [0.55, [-1.1, 0, 0, 0.2], [-1.3, 0, 0, 0.2]], [0, 0, 0], [0, 0.04, 0], [0, 0.2, 0.2], [0, 0.3, 0]], mark: "rake", at: 0.7, force: 1 }),
      skewers: point({ wind: 220, wait: 70, go: 80, stop: 60, stay: 40, step: 0, draw: {}, hit: {}, limbs: [[0.08, -0.08, -0.03], [0.5, -0.6, -0.2], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0.1, 0]], at: 0.55, force: 0.45, flies: "dart", from: [0.5, 0.75] }),
      eats: bite({ wind: 520, wait: 420, go: 130, stop: 270, stay: 420, back: 760, step: 0.85, draw: {}, hit: { shake: 0.006 }, limbs: [[[0.12, 0, 0.03], [-0.26, 0.08, 0], [-0.22, 0.06, 0]], [0.45, [-1.2, 0, 0, 0.2], [-0.5, 0, 0, 0.1]], [0, 0, 0], [0.75, 0.8, 0.5], [[0, 0, 0.06], 0.2, 0], [[0, 0, 0, 0.4], [0.2, 0, 0, 0.9], [0, 0, 0, 0.6]]], mark: "crush", at: 0.6, force: 1 }),
      lunge: point({ wind: 80, wait: 0, go: 110, stop: 130, step: 0.65, draw: {}, hit: {}, limbs: [[0.06, [-0.2, 0.06, 0], [-0.2, 0.06, 0]], [0.3, [-1.1, 0, 0, 0.15], [-1.2, 0, 0, 0.15]], [0, 0, 0], [0, 0, 0], [0, 0.2, 0.2], [0, 0.2, 0]], poses: ["rest", "strike"], force: 0.7 }),
    },
  },
};
