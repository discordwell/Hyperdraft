// The beasts of Act 3, the King and who lives on him, each as the design says it moves (beasts.ts).

import type { Beast } from "./kinds.ts";
import { PLAIN, bite, crumple, point, quiet, rush } from "./kinds.ts";

/** Lets go of the wall, lands, holds; hit, some of the dinner comes out; dead, it goes flat. The three Lords are slower and fatter. */
const louse = (slow: number, fat: number, moves: Beast["moves"] = {}): Beast => ({
  ...PLAIN, sheds: "wet", breath: [1700 * slow, 0.016 * fat], heavy: 1.3 / fat, hurt: { x: -0.1, sy: 0.9, sx: 1.08 }, falls: { ms: 460 * slow, to: { sy: 0.34, sx: 1.22 }, pose: "dead", lands: 0.5, force: 0.12 * fat },
  moves: {
    hooks: bite({ wind: 120 * slow, wait: 40, go: 150 * slow, stop: 70, stay: 160 * slow, back: 300 * slow, leap: 0.55, draw: { y: 0.1, sy: 0.92 }, hit: { sy: 0.92, reach: 0.1 }, mark: "rake", at: 0.55, force: 0.3 * fat }),
    hook: bite({ wind: 110 * slow, wait: 30, go: 120 * slow, stop: 60, stay: 60, back: 280 * slow, leap: 0.3, draw: { y: 0.06, sy: 0.92 }, hit: { sy: 0.94, reach: 0.12 }, mark: "rake", at: 0.5, force: 0.28 * fat }),
    hook_on: bite({ wind: 110 * slow, wait: 30, go: 120 * slow, stop: 60, stay: 60, back: 280 * slow, leap: 0.3, draw: { y: 0.06, sy: 0.92 }, hit: { sy: 0.94, reach: 0.12 }, mark: "rake", at: 0.5, force: 0.28 * fat }),
    lunge: bite({ wind: 60, wait: 0, go: 130 * slow, leap: 0.4, draw: {}, hit: { rot: 0.14, reach: 0.12 }, poses: ["rest", "strike"], mark: "rake", force: 0.36 * fat }),
    ...moves,
  },
});
const drinks = quiet({ wind: 420, stay: 320, draw: { bend: 0.12, sy: 0.95 }, hit: { sx: 1.07, sy: 1.02 }, poses: ["rest", "rest"] });

/** A dead weight worked from inside by somebody who cannot see the others: each part on time, and none of them together. */
const lever = (moves: Beast["moves"]): Beast => ({
  ...PLAIN, breath: [2400, 0.012], heavy: 1, hurt: { x: -0.12, bend: 0.14, shake: 0.01 }, falls: crumple,
  moves: {
    pulls: rush({ wind: 240, wait: 90, go: 120, stop: 120, step: 0.6, draw: { lean: 0.2, bend: 0.14 }, hit: { lean: -0.2, sy: 0.92 }, mark: "press", at: 0.7, force: 0.7 }),
    kneels: quiet({ wind: 420, stay: 260, draw: { sy: 0.84, bend: 0.12 }, hit: { sy: 0.82, bend: 0.12 }, poses: ["rest", "rest"] }),
    ...moves,
  },
});

/** The Tongue: all of it comes forward out of the mouth and goes back. With the guards, a second blow comes after its own. */
const licks = rush({ wind: 420, wait: 200, go: 200, stop: 170, stay: 160, back: 640, step: 0.7, draw: { x: -0.08, reach: -0.12, sy: 1.03 }, hit: { reach: 0.3, lean: 0.06, sy: 0.92 }, mark: "press", at: 0.5, force: 0.8 });
const laps = rush({ wind: 520, wait: 300, go: 220, stop: 230, stay: 240, back: 760, step: 0.8, draw: { x: -0.1, reach: -0.16, sy: 1.05 }, hit: { reach: 0.38, lean: 0.08, sy: 0.88, sx: 1.05 }, mark: "press", at: 0.6, force: 1 });
const swells = quiet({ wind: 620, stay: 300, draw: { sy: 0.95 }, hit: { sx: 1.08, sy: 1.06 }, poses: ["rest", "rest"] });
const feet = point({ wind: 260, wait: 60, go: 70, stop: 50, stay: 40, back: 420, step: 0.6, draw: { rear: 0.08, shake: 0.01 }, hit: { reach: 0.14, shake: 0.03 }, mark: "rake", at: 0.4, force: 0.45 });
const tongueLunge = rush({ wind: 130, wait: 0, go: 170, stop: 200, back: 620, step: 0.85, draw: {}, hit: { reach: 0.4, lean: 0.1, rot: 0.03 }, poses: ["rest", "strike"], mark: "press", at: 0.6, force: 0.95 });

/** They come past it, and it only draws back for them. */
const guards = rush({ wind: 120, wait: 0, go: 110, stop: 170, back: 320, step: 0, draw: { reach: -0.04 }, hit: { reach: -0.08, sy: 1.02 }, poses: ["rest", "rest"], mark: "press", at: 0.7, force: 0.9 });

/** With a stick, from the elbow; hit, she remarks on it. Broken, she comes out of herself larger. */
const dowager = (size: number): Beast => ({
  ...PLAIN, breath: [3600 + 700 * size, 0.012], heavy: 0.8 / size, hurt: { x: -0.05, rear: 0.03, bend: -0.05 }, falls: { ms: 1300 + 260 * size, reels: { lean: -0.05 }, to: { sy: 0.72, bend: 0.2, lean: 0.1 }, pose: "dead", lands: 0.65, force: 0.3 * size, how: "sits", stays: true },
  moves: {
    stick: rush({ wind: 260 + 50 * size, wait: 130, go: 70, stop: 90 + 40 * size, stay: 60, back: 360, step: 0.8, draw: { rear: 0.06, lean: -0.04 }, hit: { lean: 0.08, reach: 0.14 }, mark: "butt", at: 0.8, force: Math.min(1, 0.4 + 0.2 * size) }),
    draws_up: quiet({ wind: 520, stay: 300, draw: { sy: 0.97 }, hit: { sy: 1.07, sx: 0.98, rear: 0.04 }, poses: ["rest", "rest"] }),
    skirts: rush({ wind: 220, wait: 60, go: 130, stop: 70 + 20 * size, stay: 40, back: 360, draw: { rot: 0.06 }, hit: { rot: -0.08, sx: 1.08 }, mark: "shove", at: 0.25, force: Math.min(0.9, 0.3 + 0.16 * size) }),
    steps_out: quiet({ wind: 520, stay: 260, draw: { bend: 0.14, sy: 0.92, shake: 0.006 }, hit: { sy: 1.03, shake: 0.004 }, poses: ["rest", "rest"] }),
    lunge: rush({ wind: 80, wait: 0, go: 90, stop: 100 + 40 * size, back: 400, draw: {}, hit: { lean: 0.14, reach: 0.16, rot: 0.03 }, poses: ["rest", "strike"], mark: "butt", at: 0.75, force: Math.min(1, 0.5 + 0.2 * size) }),
  },
});
/** What she came out of: nobody is in it, and it rings. */
const empty: Beast = { ...PLAIN, breath: [6000, 0.002], heavy: 0.6, hurt: { rot: -0.08, shake: 0.016 }, falls: { ms: 900, reels: { rot: 0.1 }, to: { sy: 0.5, sx: 1.12, rot: 0.16 }, pose: "husk", lands: 0.6, force: 0.7, how: "sinks", stays: true }, moves: { stands: quiet({ wind: 160, stay: 0, back: 120, draw: { shake: 0.003 }, hit: { shake: 0.003 }, poses: ["rest", "rest"] }) } };

/** Where the Vinegaroon's spray leaves it, at the root of its tail: of its front, and of its height. */
export const GLAND = [-0.15, 0.8] as const;

export const ACT3: Readonly<Record<string, Beast>> = {
  // Closes the ring; the spray comes from the wrong end, over its back. Hit, the wire whips round; dead, the arms open.
  vinegaroon: {
    ...PLAIN, strikes: 0.68, breath: [3000, 0.01], heavy: 0.8, hurt: { x: -0.1, rot: -0.07, shake: 0.012 }, falls: { ms: 720, to: { sy: 0.7, sx: 1.12 }, pose: "dead", lands: 0.55, force: 0.35 },
    moves: {
      claws: bite({ wind: 280, wait: 140, go: 110, stop: 130, stay: 120, back: 420, draw: { x: -0.06, sx: 1.06, sy: 0.94 }, hit: { reach: 0.16, sx: 0.94, lean: 0.05 }, mark: "crush", at: 0.4, force: 0.7 }),
      lifts: quiet({ wind: 560, stay: 280, draw: { rear: -0.12, sy: 0.96 }, hit: { rear: -0.18, sy: 0.95, shake: 0.004 } }),
      sprays: point({ wind: 220, wait: 140, go: 200, stop: 60, stay: 240, back: 420, step: 0, draw: { rear: -0.2, bend: -0.08 }, hit: { rear: -0.04, shake: 0.02 }, poses: ["rest", "sprays"], mark: "splash", at: 0.65, force: 0.6, flies: "vinegar", from: GLAND }),
      lunge: bite({ wind: 70, wait: 0, go: 130, stop: 110, draw: {}, hit: { reach: 0.18, lean: 0.08, rot: 0.04 }, poses: ["rest", "strike"], mark: "crush", force: 0.6 }),
    },
  },
  seam_louse: louse(1, 1),
  // Is there, and is past her, and is there again from the other side. Hit, it tumbles, and is up facing the wrong way.
  courser: {
    ...PLAIN, breath: [1000, 0.01], heavy: 1.4, hurt: { x: -0.4, rot: -1.1, about: 1 }, falls: { ms: 620, to: { x: 0.4, sy: 0.5, rot: 0.1 }, pose: "dead", lands: 0.4, force: 0.2 },
    moves: {
      looks: quiet({ wind: 340, stay: 320, draw: { sy: 0.96, rear: 0.03 }, hit: { sy: 0.95, rear: 0.05, shake: 0.002 }, poses: ["rest", "rest"] }),
      runs: bite({ wind: 170, wait: 60, go: 110, stop: 40, stay: 0, back: 380, step: 1.5, draw: { x: -0.2, sy: 0.88 }, hit: { lean: 0.04 }, poses: ["rest", "runs"], mark: "bite", at: 0.4, force: 0.4 }),
      runs_on: bite({ wind: 90, wait: 0, go: 110, stop: 40, stay: 0, back: 380, step: 1.5, draw: { x: -0.1, sy: 0.92 }, hit: { lean: 0.04 }, poses: ["rest", "runs"], mark: "bite", at: 0.4, force: 0.4 }),
    },
  },
  // The lid comes out a yard and goes back. Hit, a knock on a cask; dead, it falls inwards.
  doorhead: {
    ...PLAIN, breath: [5200, 0.006], heavy: 0.22, hurt: { x: -0.015, shake: 0.012 }, falls: { ms: 1100, reels: { rot: -0.05 }, to: { rot: -1.2, sy: 0.9 }, pose: "dead", lands: 0.7, force: 0.9 }, holds: { butts: "open" },
    moves: {
      shut: quiet({ wind: 260, stay: 200, draw: { sy: 0.98 }, hit: { sy: 1.01, shake: 0.004 }, poses: ["rest", "rest"] }),
      butts: rush({ wind: 380, wait: 160, go: 110, stop: 190, stay: 60, back: 460, step: 0.85, draw: { x: -0.1, sx: 0.96 }, hit: { x: 0.04, lean: 0.06 }, poses: ["open", "open"], mark: "butt", at: 0.5, force: 0.9 }),
      lunge: rush({ wind: 110, wait: 0, go: 130, stop: 170, back: 460, step: 0.9, draw: {}, hit: { lean: 0.1, rot: 0.03 }, poses: ["open", "open"], mark: "butt", at: 0.5, force: 0.85 }),
    },
  },
  // A click, everything jumps, and then the noise. Hit, he looks round as if somebody had spoken.
  master_gunner: {
    ...PLAIN, breath: [3400, 0.013], heavy: 0.75, hurt: { x: -0.06, rot: 0.05, bend: 0.06 }, falls: { ms: 900, reels: { rear: 0.2 }, to: { rot: -1.4, sy: 0.92 }, pose: "dead", lands: 0.6, force: 0.7, how: "flat" },
    moves: {
      loads: quiet({ wind: 560, stay: 260, draw: { bend: 0.14, lean: 0.04 }, hit: { rear: 0.08, reach: -0.06 } }),
      fires: point({ wind: 260, wait: 420, go: 30, stop: 130, stay: 60, back: 520, step: 0, draw: { lean: 0.05, sy: 0.98 }, hit: { x: -0.12, rear: 0.03, shake: 0.02 }, poses: ["rest", "fires"], mark: "butt", at: 0.6, force: 1, flies: "dart" }),
      lunge: point({ wind: 60, wait: 60, go: 30, stop: 120, back: 520, step: 0, draw: { lean: -0.04 }, hit: { x: -0.14, rear: 0.04, shake: 0.02 }, poses: ["rest", "fires"], mark: "butt", at: 0.45, force: 0.9, flies: "dart" }),
    },
  },
  // One snip, and he hands it to her. Hit, he wipes the tongs; dead, he puts everything down in the right order first.
  barber_surgeon: {
    ...PLAIN, breath: [3300, 0.011], heavy: 1.1, hurt: { x: -0.08, bend: 0.12, rot: -0.03 }, falls: { ms: 1300, reels: { bend: 0.1 }, to: { sy: 0.58, bend: 0.2 }, pose: "dead", lands: 0.75, force: 0.1, how: "flat" },
    moves: {
      trims: point({ wind: 300, wait: 240, go: 50, stop: 120, stay: 260, back: 420, step: 0.75, draw: { lean: 0.08, rear: 0.04 }, hit: { lean: 0.14, reach: 0.1 }, mark: "none", at: 0.6, force: 0.2 }),
      // The same, and he does not let go of her: in and out, three times.
      sews: point({ wind: 300, wait: 240, go: 50, stop: 120, stay: 1100, back: 420, step: 0.75, draw: { lean: 0.08, rear: 0.04 }, hit: { lean: 0.14, reach: 0.1, shake: 0.006 }, mark: "none", at: 0.6, force: 0.2 }),
      razor: point({ wind: 340, wait: 260, go: 70, stop: 160, stay: 120, back: 460, step: 0.85, draw: { rear: 0.1, lean: -0.1 }, hit: { lean: 0.04, reach: 0.06 }, poses: ["rest", "razor"], mark: "rake", at: 0.8, force: 0.85 }),
    },
  },
  // Leans in and prods, as if to see whether it is done. Hit, it spits something out; dead, it looks thoughtful, and sits.
  taster: {
    ...PLAIN, breath: [3100, 0.014], heavy: 1, hurt: { x: -0.07, lean: -0.12, bend: -0.08 }, falls: { ms: 1100, reels: { rear: 0.06 }, to: { sy: 0.68, bend: 0.12 }, pose: "dead", lands: 0.65, force: 0.12, how: "flat" },
    moves: {
      fork: point({ wind: 280, wait: 200, go: 80, stop: 90, stay: 160, back: 380, step: 0.95, draw: { lean: -0.1, rear: 0.05 }, hit: { lean: 0.22, reach: 0.12 }, at: 0.55, force: 0.5 }),
      forks: point({ wind: 280, wait: 200, go: 80, stop: 90, stay: 160, back: 380, step: 0.95, draw: { lean: -0.1, rear: 0.05 }, hit: { lean: 0.22, reach: 0.12 }, at: 0.55, force: 0.5 }),
      whets: quiet({ wind: 460, stay: 300, draw: { bend: 0.1, reach: -0.04 }, hit: { bend: 0.04, reach: 0.05 }, poses: ["rest", "rest"] }),
      wipes: quiet({ wind: 420, stay: 260, draw: { bend: 0.12 }, hit: { bend: 0.08, rear: 0.04 }, poses: ["rest", "rest"] }),
      lunge: point({ wind: 60, wait: 0, go: 100, stop: 90, draw: {}, hit: { lean: 0.28, reach: 0.14 }, poses: ["rest", "strike"], at: 0.5, force: 0.55 }),
    },
  },
  // Sway, sway, and it is already holding her. Hit, it sways back with it; dead, the head goes on turning to follow her.
  headsman: {
    ...PLAIN, breath: [2300, 0.02], heavy: 0.7, hurt: { rear: 0.1, lean: -0.1 }, falls: { ms: 1500, reels: { lean: 0.08 }, to: { sy: 0.66, bend: 0.24, lean: 0.12 }, pose: "dead", lands: 0.7, force: 0.4, stays: true },
    moves: {
      sways: rush({ wind: 480, wait: 80, go: 36, stop: 200, stay: 160, back: 520, step: 0.9, draw: { lean: -0.08, rot: 0.02 }, hit: { lean: 0.06, reach: 0.06 }, poses: ["rest", "strikes"], mark: "crush", at: 0.65, force: 0.8 }),
      // Down on the one beside it.
      spares: quiet({ wind: 560, stay: 460, draw: { lean: -0.08, rot: 0.02 }, hit: { lean: 0.06, reach: 0.06 }, poses: ["rest", "strikes"] }),
      strikes: rush({ wind: 360, wait: 300, go: 36, stop: 230, stay: 160, back: 560, step: 0.9, draw: { lean: -0.08, rear: 0.1 }, hit: { lean: 0.06, reach: 0.06 }, poses: ["rest", "strikes"], mark: "crush", at: 0.65, force: 1 }),
      holds: bite({ wind: 120, wait: 60, go: 60, stop: 110, stay: 120, back: 420, step: 0.9, draw: { lean: 0.1 }, hit: { lean: 0.05, shake: 0.01 }, poses: ["rest", "strikes"], mark: "crush", at: 0.6, force: 0.6 }),
      lunge: rush({ wind: 50, wait: 0, go: 40, stop: 170, back: 480, step: 0.95, draw: {}, hit: { lean: 0.06, reach: 0.06 }, poses: ["rest", "strikes"], mark: "crush", force: 0.9 }),
    },
  },
  // Is not where it was, and is on her arm. Hit, the same; dead, it unhooks, one jaw and then the other.
  petitioner: {
    ...PLAIN, sheds: "wet", breath: [1200, 0.02], heavy: 1.5, hurt: { x: -0.36, sy: 0.86 }, falls: { ms: 700, to: { sy: 0.44, sx: 1.1, rot: -0.3 }, pose: "dead", lands: 0.6, force: 0.05, how: "flat" },
    moves: {
      waves: quiet({ wind: 420, stay: 260, draw: { rot: 0.1, rear: 0.06 }, hit: { rot: -0.1, rear: 0.06 }, poses: ["rest", "rest"] }),
      sucks: bite({ wind: 80, wait: 60, go: 60, stop: 60, stay: 220, back: 260, leap: 0.4, draw: { sy: 0.8, bend: 0.2 }, hit: { sy: 1.1, bend: -0.1 }, at: 0.6, force: 0.25 }),
    },
  },

  // ---- hard ones
  // Well, one-handed, and turned so that she cannot get at the other side. Hit, he looks down at it first; dead, he is on his back.
  sir_aubrey: {
    ...PLAIN, breath: [3500, 0.012], heavy: 0.6, hurt: { x: -0.06, bend: 0.12, rot: -0.03 }, falls: { ms: 1500, reels: { bend: 0.1 }, to: { rot: -1.45, sy: 0.94 }, pose: "dead", lands: 0.7, force: 0.5, stays: true },
    moves: {
      sword: point({ wind: 240, wait: 110, go: 60, stop: 90, stay: 40, back: 300, draw: { x: -0.05, lean: -0.06 }, hit: { lean: 0.14, reach: 0.12 }, at: 0.6, force: 0.6 }),
      cuts: rush({ wind: 380, wait: 240, go: 80, stop: 190, stay: 120, back: 480, draw: { x: -0.08, lean: -0.16, rear: 0.08 }, hit: { lean: 0.24, reach: 0.12 }, mark: "rake", at: 0.7, force: 0.95 }),
      cuts_twice: point({ wind: 220, wait: 70, go: 60, stop: 60, stay: 30, back: 320, draw: { lean: -0.08 }, hit: { lean: 0.14, reach: 0.12 }, mark: "rake", at: 0.6, force: 0.5 }),
      fans: quiet({ wind: 460, stay: 300, draw: { bend: 0.16 }, hit: { bend: 0.14, shake: 0.004 }, poses: ["rest", "rest"] }),
      lunge: point({ wind: 60, wait: 0, go: 90, stop: 130, draw: {}, hit: { lean: 0.22, reach: 0.14 }, poses: ["rest", "strike"], at: 0.55, force: 0.8 }),
    },
  },
  sac: { ...PLAIN, sheds: "wet", breath: [1500, 0.035], heavy: 0.8, hurt: { sx: 1.14, sy: 0.86, shake: 0.01 }, falls: { ms: 500, to: { sy: 0.24, sx: 1.4 }, pose: "dead", lands: 0.4, force: 0.3 }, moves: { lies: quiet({ wind: 240, stay: 120, draw: { sy: 0.98 }, hit: { sy: 1.02 }, poses: ["rest", "rest"] }), feeds: quiet({ wind: 260, stay: 260, draw: { sy: 0.92, sx: 1.05 }, hit: { sy: 1.05, sx: 0.98 }, poses: ["rest", "rest"] }) } },
  // Dabs, she does not need to punch. Hit, she gets the flowers between them; beaten, she sits on the floor with her hands open.
  bet_hannaway: {
    ...PLAIN, breath: [1700, 0.014], heavy: 0.75, hurt: { x: -0.09, bend: 0.08, reach: 0.05 }, falls: { ms: 1300, reels: { x: -0.1, lean: -0.08 }, to: { sy: 0.66, sx: 1.05, bend: 0.06 }, pose: "dead", lands: 0.6, force: 0.4, how: "sits", stays: true },
    moves: {
      left: bite({ wind: 110, wait: 40, go: 50, stop: 60, stay: 20, back: 220, step: 0.95, draw: { x: -0.04, bend: 0.05 }, hit: { reach: 0.14, lean: 0.06 }, mark: "butt", at: 0.75, force: 0.45 }),
      right: bite({ wind: 220, wait: 90, go: 60, stop: 110, stay: 40, back: 300, draw: { x: -0.08, lean: -0.1 }, hit: { reach: 0.14, lean: 0.16 }, mark: "butt", at: 0.75, force: 0.65 }),
      covers: quiet({ wind: 280, stay: 280, draw: { bend: 0.12, sy: 0.94 }, hit: { bend: 0.14, sy: 0.93 } }),
      both: rush({ wind: 260, wait: 130, go: 60, stop: 100, stay: 40, back: 340, draw: { x: -0.1, sy: 0.92, bend: 0.06 }, hit: { reach: 0.18, lean: 0.14 }, mark: "butt", at: 0.7, force: 0.7 }),
      slaps: bite({ wind: 150, wait: 50, go: 60, stop: 60, draw: { lean: -0.08 }, hit: { lean: 0.12, reach: 0.1 }, mark: "shove", at: 0.8, force: 0.4 }),
      lunge: bite({ wind: 40, wait: 0, go: 60, stop: 120, draw: {}, hit: { reach: 0.2, lean: 0.12 }, poses: ["rest", "strike"], mark: "butt", at: 0.8, force: 0.8 }),
    },
  },
  stinger: { ...PLAIN, sheds: "wet", breath: [1100, 0.03], heavy: 1.2, hurt: { sy: 0.8, sx: 1.1, shake: 0.012 }, falls: { ms: 460, to: { sy: 0.3, sx: 1.2 }, pose: "dead", lands: 0.5, force: 0.05 }, moves: { lies: quiet({ wind: 160, stay: 80, draw: { rot: 0.05 }, hit: { rot: -0.05 }, poses: ["rest", "rest"] }) } },
  lord_left: louse(1.35, 1.35, { pours: quiet({ wind: 440, stay: 260, draw: { lean: -0.06, rear: 0.08 }, hit: { lean: 0.14, bend: 0.08 } }) }),
  lord_right: louse(1.2, 1.2),
  lord_nape: louse(1.5, 1.5, { drinks, drinks_on: drinks }),
  // A shadow first, for the whole turn; then slowly, all of it, and it drags.
  kings_leg: {
    ...PLAIN, breath: [5600, 0.003], heavy: 0.02, hurt: { shake: 0.002 }, falls: crumple,
    moves: {
      hangs: quiet({ wind: 200, stay: 100, draw: { y: 0.02 }, hit: { y: 0.02 }, poses: ["rest", "rest"] }),
      comes: quiet({ wind: 760, stay: 300, draw: { y: 0.1, rot: 0.02 }, hit: { y: 0.12, rot: 0.03 }, poses: ["rest", "rest"] }),
      scratches: rush({ wind: 420, wait: 160, go: 460, stop: 260, stay: 260, back: 900, step: 1, draw: { y: 0.16, rot: 0.04 }, hit: { rot: -0.05, sy: 0.98, shake: 0.006 }, poses: ["rest", "rest"], mark: "rake", at: 0.6, force: 1 }),
      scrapes: quiet({ wind: 700, stay: 260, draw: { y: 0.08, rot: 0.04 }, hit: { rot: -0.05, shake: 0.006 }, poses: ["rest", "rest"] }),
    },
  },
  kings_tongue: {
    ...PLAIN, sheds: "wet", breath: [4400, 0.014], heavy: 0.15, hurt: { reach: -0.05, sy: 0.97 }, falls: { ms: 2400, reels: { reach: -0.06, shake: 0.01 }, to: { sy: 0.6, sx: 1.1, bend: 0.14 }, pose: "dead", lands: 0.6, force: 0.9, how: "sinks", stays: true },
    moves: { licks, licks_g: licks, swells, swells_g: swells, laps, laps_g: laps, feet, feet_g: feet, lunge: tongueLunge, lunge_g: tongueLunge, guards },
  },
  dowager_1: dowager(1), dowager_2: dowager(2), dowager_3: dowager(3), dowager_empty_1: empty, dowager_empty_2: empty,
  // Each part on time and none of them together. Hit, it rings; dead, it comes down a joint at a time.
  king_at_nineteen: {
    ...PLAIN, breath: [6400, 0.004], heavy: 0.12, hurt: { shake: 0.01, rot: -0.01 }, falls: { ms: 2600, reels: { rot: 0.05, shake: 0.008 }, to: { sy: 0.46, sx: 1.1, bend: 0.12 }, pose: "dead", lands: 0.55, force: 1, how: "sinks", stays: true },
    moves: { stands: quiet({ wind: 260, stay: 60, draw: { shake: 0.004 }, hit: { shake: 0.004 }, poses: ["rest", "rest"] }) },
  },
  lord_claw: lever({
    lifts: quiet({ wind: 640, stay: 300, draw: { lean: 0.16, bend: 0.12 }, hit: { lean: -0.14, rear: 0.08 } }),
    falls: rush({ wind: 260, wait: 240, go: 150, stop: 250, stay: 180, back: 620, step: 1, arm: [0.25, -1.35, -1.7], draw: { lean: -0.16, rear: 0.12 }, hit: { lean: 0.16, sy: 0.94 }, mark: "crush", at: 0.7, force: 1 }),
  }),
  lord_legs: lever({
    tramples: rush({ wind: 200, wait: 50, go: 110, stop: 70, stay: 20, back: 340, step: 0.6, draw: { sy: 1.05, lean: -0.05 }, hit: { sy: 0.86, sx: 1.05 }, mark: "press", at: 0.3, force: 0.5 }),
    treads: rush({ wind: 200, wait: 50, go: 110, stop: 70, stay: 20, back: 340, step: 0.6, draw: { sy: 1.05, lean: -0.05 }, hit: { sy: 0.86, sx: 1.05 }, mark: "press", at: 0.3, force: 0.45 }),
  }),
  lord_head: lever({
    visor: quiet({ wind: 360, stay: 200, draw: { rear: 0.1 }, hit: { rear: -0.08, sy: 0.94 } }),
    bites: bite({ wind: 240, wait: 100, go: 70, stop: 100, draw: { rear: 0.12 }, hit: { rear: -0.1, reach: 0.12 }, at: 0.75, force: 0.5 }),
  }),
};
