// The guide of a player's first fight (the shell's wiki/Tutorial.tsx), about the one energy saved and nothing else: stop at
// 1, see the Flame it gave, and hear that the lantern asks the same of a win. A line at a time beside what it speaks of,
// each gone once the player has done it, all of it gone with one press of Skip. It comes back only when Settings is asked.
//
// To leave it out, take `tutorial` out of index.tsx. Nothing else reads this file but client/test/guide.test.tsx.

import type { TutorialSeen, TutorialStep } from "../../../packages/shell/src/game.ts";
import { flameOf, wickOf } from "../mechanics/wick.ts";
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
    id: "save",
    at: '[data-tip="Energy"], [data-value-of="energy"]',
    clear,
    when,
    says: (s) =>
      lights(enc(s)) ? `You have ${energy(s)} energy left. End your turn now and the wick lights.`
      : energy(s) === 0 ? "No energy is left, so the wick stays dark. Next turn, stop at 1."
      : "Play cards until 1 energy is left.",
    done: (s) => last(s).startsWith("endTurn") && lights(encounterOf(s.step!.before)),
  },
  {
    id: "flame",
    at: `[data-plate-of="${HERO}"]`,
    clear,
    when,
    says: (s) => `The wick lit: you have ${flame(s)} Flame. Every hit of your cards does ${flame(s)} more until the fight ends.`,
    done: (s) => last(s).startsWith("play:"),
  },
  {
    id: "lantern",
    at: '[data-region="lantern"]',
    clear,
    when,
    says: () => `Win with 1 energy left too and your lantern stays lit: the next fight starts with ${flameOf(1)} Flame.`,
    done: (s) => last(s).startsWith("endTurn"),
  },
];
