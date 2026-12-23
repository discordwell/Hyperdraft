// The guide of a player's first fight (the shell's wiki/Tutorial.tsx): how a card is played, then the one energy saved and
// nothing else: stop at 1, see the Flame it gave, and hear that the lantern asks the same of a win. One thing to do at a
// time, in eight words at most (as in the battleship's lesson, 2026-12-23), beside what it speaks of; each is gone once the
// player has done it, all of it gone with one press of Skip. It comes back only when Settings is asked.
//
// To leave it out, take `tutorial` out of index.tsx. Nothing else reads this file but client/test/guide.test.tsx.

import type { TutorialSeen, TutorialStep } from "../../../packages/shell/src/game.ts";
import { wickOf } from "../mechanics/wick.ts";
import type { Shape } from "./engine.tsx";
import { HERO, encounterOf } from "./table.tsx";

type Seen = TutorialSeen<Shape>;

type Page = ReturnType<typeof encounterOf>;

const enc = (s: Seen): Page => encounterOf(s.obs);
const energy = (s: Seen): number => enc(s)?.energy ?? 0;
const flame = (s: Seen): number => enc(s)?.statuses["grit"] ?? 0;
/** Whether ending the turn there lights the wick. */
const lights = (e: Page): boolean => e !== null && (wickOf(e)?.ones ?? [1]).includes(e.energy);
const last = (s: Seen): string => String(s.step?.key ?? "");
/** The words wait until the hand is dealt, and while a card is held: the stage says where it goes then. */
const when = (s: Seen): boolean => !s.model.waits && s.model.aim === null && enc(s)?.pending == null;

/** What the words never stand on: the plates, and what each foe is about to do. */
const clear = "[data-plate-of], [data-intent-of]";

export const tutorial: readonly TutorialStep<Shape>[] = [
  {
    id: "play",
    at: "[data-hand-card]",
    clear,
    when,
    says: (s) => (s.input === "touch" ? "Tap a card, then tap a foe." : "Drag a card onto a foe."),
    done: (s) => last(s).startsWith("play:"),
  },
  {
    id: "save",
    at: '[data-tip="Energy"], [data-value-of="energy"]',
    clear,
    when,
    says: (s) =>
      lights(enc(s)) ? `${energy(s)} energy left: end your turn now.`
      : energy(s) === 0 ? "None left. Next turn, stop at 1 energy."
      : "Play cards until 1 energy is left.",
    done: (s) => last(s).startsWith("endTurn") && lights(encounterOf(s.step!.before)),
  },
  {
    id: "flame",
    at: `[data-plate-of="${HERO}"]`,
    clear,
    when,
    says: (s) => `Your wick lit: every hit does ${flame(s)} more.`,
    done: (s) => last(s).startsWith("play:"),
  },
  {
    id: "lantern",
    at: '[data-region="lantern"]',
    clear,
    when,
    says: () => "Win with 1 left, and your lantern lights.",
    done: (s) => last(s).startsWith("endTurn"),
  },
];
