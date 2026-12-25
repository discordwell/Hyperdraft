// What Augie does as a card that is no blow is played, where its pose alone (shared/theme/poses.ts `playPose`) would make
// it look like the next one: which of his bodies he takes one after another, what his joints do over them, and where his
// feet go. The director plays it (`playCard`); standing.ts bends the body.

import type { CardDef } from "@yard/core";
import type { Pose } from "./body-file.ts";

/** Times are in ms at Normal, from when the card is played. */
export type Gesture = {
  /** The bodies he takes, each from when. The last is the one he stays in, and the only one seen with motion off. */
  readonly bodies: readonly (readonly [at: number, pose: string])[];
  /** What his joints do over whichever he stands in: `over` whole at 1, `under` whole at -1. */
  readonly over?: Pose;
  readonly under?: Pose;
  /** How that goes: from when, how long it takes, to how much. */
  readonly bends?: readonly (readonly [at: number, ms: number, to: number])[];
  /** Where he goes from his place, in px at 1440 wide, positive toward the men. */
  readonly goes?: readonly (readonly [at: number, ms: number, to: number])[];
};

const DRINKS = {
  under: { chest: { z: -0.1 }, head: { z: -0.3 }, upB: { z: -0.35 }, loB: { z: -0.35 } },
  over: { hips: { across: 10 }, chest: { z: 0.16 }, head: { z: 0.16 }, upB: { z: 0.12 } },
} as const;
const GUARDED: Pose = { hips: { across: -20, up: -200 }, chest: { z: -0.3 }, head: { z: 0.15 } };

export const GESTURES = {
  /** Down under it behind his forearms, and half up again. */
  ducks: { bodies: [[0, "guard"]], over: GUARDED, bends: [[0, 120, 1], [250, 280, 0.35]], goes: [[0, 120, -14]] },
  /** He folds up and sinks: it looks as if he had had enough. */
  playsDead: { bodies: [[0, "recover"]], over: { hips: { up: -120 }, chest: { z: -0.3 }, head: { z: -0.3 } }, bends: [[0, 130, 0.45], [170, 420, 1]], goes: [[0, 180, -26]] },
  /** Away from them in quick steps with his face to them, his fists coming up to his guard. */
  backsOff: {
    bodies: [[0, "idle"], [290, "guard"]],
    under: { chest: { z: 0.1 }, head: { z: -0.06 }, upA: { z: 0.16 }, loA: { z: 0.3 }, upB: { z: 0.2 }, loB: { z: 0.3 }, coatA: { z: -0.1 }, coatB: { z: -0.1 } },
    over: GUARDED,
    bends: [[0, 120, -1], [290, 110, 0.35], [420, 240, 0.1]],
    goes: [[0, 330, -110]],
  },
  /** He turns and runs, and is round again with his guard up. */
  runs: {
    bodies: [[0, "away"], [330, "guard"]],
    under: { hips: { across: 16, up: -24 }, chest: { z: -0.24 }, head: { z: 0.14 }, upA: { z: 0.12 }, upB: { z: 0.12 }, coatA: { z: -0.24 }, coatB: { z: -0.24 } },
    over: GUARDED,
    bends: [[0, 70, -1], [330, 120, 0.4], [460, 260, 0.1]],
    goes: [[0, 330, -150]],
  },
  /** Fists down, chest out: he holds his chin out to them. */
  offersHisChin: {
    bodies: [[0, "idle"]],
    under: { hips: { across: -10, up: -6 }, chest: { z: 0.04 }, head: { z: -0.12 } },
    over: { hips: { across: 28, up: -18 }, chest: { y: 0.1, z: 0.02 }, head: { z: 0.31, across: 15 }, upA: { z: -0.3 }, loA: { z: -0.62 }, upB: { z: -0.25 }, loB: { z: -0.6 } },
    bends: [[0, 90, -1], [90, 130, 1], [420, 500, 0.8]],
    goes: [[90, 130, 16]],
  },
  /** He takes his coat by the lapels and sets it right: this is how it is from now on. */
  settlesHisCoat: {
    bodies: [[0, "idle"]],
    under: { hips: { up: -6 }, chest: { y: 0.12, z: -0.05 }, head: { z: -0.16 }, upA: { z: -0.12 }, loA: { z: -0.3 }, upB: { z: -0.12 }, loB: { z: -0.3 } },
    over: { hips: { up: 6 }, chest: { z: 0.06 }, head: { z: 0.14 }, upA: { z: 0.16 }, loA: { z: 0.3 }, upB: { z: 0.16 }, loB: { z: 0.3 }, coatA: { z: 0.05 }, coatB: { z: 0.05 } },
    bends: [[0, 130, -1], [150, 90, 1], [330, 400, 0.15]],
  },
  /** A step back with his hand to his chin, to have all of it before him. */
  stepsBack: { bodies: [[0, "look"]], under: { chest: { z: -0.06 }, head: { z: -0.1 } }, over: { chest: { z: 0.08 }, head: { z: 0.1 } }, bends: [[0, 200, 1], [300, 240, -1], [620, 400, 0]], goes: [[0, 220, -44]] },
  /** On his heels over what lies there, then up, and it goes into the book. */
  takesItDown: { bodies: [[0, "lens"], [340, "book"]], over: { chest: { z: -0.05 }, head: { z: -0.12 } }, bends: [[340, 260, 1]], goes: [[0, 160, 26], [340, 260, 0]] },
  /** One for him, and one with him. */
  standsHimOne: { bodies: [[0, "lips"], [300, "drink"]], ...DRINKS, bends: [[300, 40, -0.6], [350, 130, 1], [560, 240, 0.2]], goes: [[0, 140, 30], [320, 260, 0]] },
  /** Down in one. */
  drinks: { bodies: [[0, "drink"]], ...DRINKS, bends: [[0, 60, -0.7], [70, 130, 1], [330, 260, 0.1]] },
  /** Down, and the next. */
  drinksTwice: { bodies: [[0, "drink"]], ...DRINKS, bends: [[0, 50, -0.7], [50, 110, 1], [210, 100, -1], [320, 110, 1], [520, 240, 0.1]] },
} as const satisfies Readonly<Record<string, Gesture>>;

/** What the master of a house does as it strikes at his word (room-blow.ts `master`), one who faces left: his hand goes back, and out at the man. */
export const GIVES_THE_WORD: Gesture = {
  bodies: [],
  under: { hips: { across: 10 }, chest: { z: -0.1, y: 0.1 }, head: { z: 0.06 }, upA: { z: 0.5 }, loA: { z: -0.7 }, coatA: { z: 0.08 }, coatB: { z: 0.08 } },
  over: { hips: { across: -22, up: -8 }, chest: { z: 0.13, y: -0.1 }, head: { z: -0.05 }, upA: { z: -1.42 }, loA: { z: -0.12 }, handA: { z: -0.2 }, coatA: { z: -0.12 }, coatB: { z: -0.12 } },
};

/** The cards with a gesture of their own: the most played of those that shared one (his guard, or his book). */
const OF: Readonly<Record<string, keyof typeof GESTURES>> = {
  duck: "ducks",
  rope_a_dope: "playsDead",
  fire_escape: "backsOff",
  run_for_it: "runs",
  lead_with_your_chin: "offersHisChin",
  the_big_picture: "stepsBack",
  crime_scene: "takesItDown",
  buy_him_a_drink: "standsHimOne",
};

/** What he does as this card is played, or null for its pose alone: its own, a drink's by how much it is, or a habit's. */
export function gestureOf(def: CardDef): Gesture | null {
  const own = OF[def.id];
  if (own !== undefined) return GESTURES[own];
  if (def.type === "habit") return GESTURES.settlesHisCoat;
  const drink = def.type === "attack" || def.type === "junk" ? undefined : def.base.effect.find((op) => op.op === "drink");
  return drink === undefined ? null : typeof drink.n === "number" && drink.n > 1 ? GESTURES.drinksTwice : GESTURES.drinks;
}
