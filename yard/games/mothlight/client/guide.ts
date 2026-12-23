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
/** The first card of the hand that is played onto a foe. */
const thrown = (s: Seen): string | null => (s.obs?.legal ?? []).map((l) => /^play:(\d+):/.exec(l.key)?.[1]).find((uid) => uid !== undefined) ?? null;
/** The words wait until the hand is dealt, and while a card is held: the stage says where it goes then. A fight that is won asks nothing. */
const when = (s: Seen): boolean => ((e) => e !== null && e.enemies.length > 0 && e.pending == null)(enc(s)) && !s.model.waits && s.model.aim === null;

/** The place of a card in the hand, or of any: at a desk the shared hand's, on a phone this game's own (phone/hand.tsx). */
const inHand = (uid: string | null): string => (uid === null ? '[data-hand-card], .ph-slot' : `[data-hand-card="${uid}"], .ph-slot:has([data-card-uid="${uid}"])`);

/** What the words never stand on: the plates, what each foe is about to do, and on a phone Pip and the foes themselves. */
const clear = "[data-plate-of], [data-intent-of], .ph-body";

export const tutorial: readonly TutorialStep<Shape>[] = [
  {
    id: "play",
    at: (s) => inHand(thrown(s)),
    clear,
    when,
    says: (s) => ((on) => (s.input === "touch" ? `Tap a card, then tap ${on}.` : `Drag a card onto ${on}.`))(thrown(s) === null ? "the sea" : "a foe"),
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
