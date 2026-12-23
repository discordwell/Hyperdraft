// The first fight's guide (packages/shell/src/game.ts `TutorialStep`; the shell keeps it to the first fight of a browser's
// first run, SKIP ends it, Settings brings it back): what Pelagic does that no other game does, said beside the place it is
// done, as it first matters. The owner asked every game for this at its beginning (BRIEF 5.99).
//
// A turn has room for one or two of them: the source and the first follower on turn 1 (or 2, where the first source pays
// for none), the strike and the guard on the turn after, the ink when she has done those, and the food once some lies
// there. A step she passes by gives way as the turns go, so the ones behind it are still said.

import type { TutorialSeen, TutorialStep } from "../../../packages/shell/src/game.ts";
import type { OrderKind } from "../mechanics/types.ts";
import type { Shape } from "./shape.tsx";
import { DROP, mechOf, readKey } from "./shape.tsx";

type Seen = TutorialSeen<Shape>;

const fallOf = (s: Seen) => (s.obs === null ? null : (mechOf(s.obs)?.fall ?? null));
const food = (s: Seen): number => fallOf(s)?.fall ?? 0;
const roundOf = (s: Seen): number => (s.obs?.screen.view === "encounter" ? s.obs.screen.turn : 0);

/** Whether a follower may be put to `kind` now. */
const may = (s: Seen, kind: OrderKind): boolean =>
  s.model.legal.some((l) => {
    const k = readKey(l.key as string);
    return k?.t === "order" && k.order.kind === kind;
  });

/** Whether a follower stands to `kind` in the turn as she has planned it. */
const ordered = (s: Seen, kind: OrderKind): boolean => s.obs?.turn?.draft.orders.some((o) => o.kind === kind) ?? false;

/** The words for a hand that drags, and for the keys. */
const by = (drag: string, keys: string) => (s: Seen): string => (s.input === "keys" ? keys : drag);

/**
 * Maren, every creature and number in the water, where a strike may be met, her own strikes' way to the hunter and the
 * two ways a card may come in: the words never stand on one. Regression (the player of 2026-12-22): "Now a follower" lay
 * over the whole and the young, and "Drag a follower up here" over the strike it had just made.
 */
const CLEAR = "[data-tip-clear], [data-plate-of], [data-figure-of], [data-lane] [data-tip], [data-zone], [data-drop^='place:g'], [data-way], [data-strikes-way]";
const place = (drop: string): string => `[data-drop^="${drop}"]`;

export const tutorial: readonly TutorialStep<Shape>[] = [
  {
    id: "source",
    at: '[data-card-zone="hand"][data-card-kind="source"]',
    clear: CLEAR,
    says: by("Drag a source into the water. It gives you mana every turn.", "Lay a source. It gives you mana every turn."),
    when: (s) => (fallOf(s)?.lays ?? 0) > 0,
    done: (s) => (fallOf(s)?.sources.length ?? 0) > 0 || roundOf(s) > 1,
  },
  {
    id: "follower",
    // One she can pay for: a card no play takes now lies under a shade (fight.tsx), and can be lifted all the same, for ink.
    at: '[data-hand-card]:not([data-cant]) [data-card-zone="hand"][data-card-kind="follower"]',
    clear: CLEAR,
    says: () => "Now a follower. It is new this turn: it can guard, and it strikes from the next.",
    done: (s) => (fallOf(s)?.followers.length ?? 0) > 0 || roundOf(s) > 2,
  },
  {
    id: "strike",
    at: place(DROP.place({ kind: "s" })),
    clear: CLEAR,
    says: by("Drag a follower up here to strike the hunter as your turn ends. Kin may block it.", "Put a follower up here to strike the hunter as your turn ends. Kin may block it."),
    when: (s) => may(s, "s"),
    done: (s) => ordered(s, "s") || ordered(s, "g") || ordered(s, "e") || roundOf(s) > 3,
  },
  {
    id: "guard",
    at: place("place:g"),
    clear: CLEAR,
    says: by("A strike comes at Maren here. Drag a follower into its way to take it for her.", "A strike comes at Maren here. Put a follower in its way to take it for her."),
    when: (s) => may(s, "g") && (fallOf(s)?.strikes.length ?? 0) > 0,
    done: (s) => ordered(s, "g") || roundOf(s) > 4,
  },
  {
    id: "ink",
    // The arm that waits for a card, not all of her: the ring round her ran through the bar of her life.
    at: '[data-region="ink"]',
    clear: CLEAR,
    says: (s) => {
      const n = fallOf(s)?.ink.takes ?? 1;
      return `Once a turn, give Maren ${n === 1 ? "a card" : `${n} cards`} for ink. Glow stops the kin, Drift makes a guard, Heat burns them.`;
    },
    when: (s) => roundOf(s) > 1 && fallOf(s)?.ink.done === false,
    done: (s) => (fallOf(s)?.ink.inks ?? 0) > 0 || roundOf(s) > (food(s) > 0 ? 3 : 5),
  },
  // Last, for food may not lie there until late: said then to one who has not eaten yet.
  {
    id: "eat",
    at: place(DROP.place({ kind: "e" })),
    clear: CLEAR,
    says: () => "Down here a follower eats up to 2 food and grows 1 for each. The hunt eats here too.",
    when: (s) => may(s, "e") && food(s) > 0,
    done: (s) => ordered(s, "e") || (fallOf(s)?.followers.some((f) => f.growth > 0) ?? false),
  },
];

/**
 * The guide's ring in the water takes the outline of the place it stands round, and breathes: the shell draws one
 * square ring for every game, and round a pool of still water it looked like a mistake (the lead, 2026-12-23).
 */
export function GuideLook() {
  const round = (step: string, by: string): string => `[data-guide-ring]:has(+ [data-guide-step="${step}"]) { border-radius: ${by} !important; }`;
  return <style>{`${round("strike", "30% / 50%")} ${round("guard", "50%")} ${round("eat", "50%")} ${round("ink", "10px")}
@keyframes guide-ring { 50% { opacity: .35; } }
@media (prefers-reduced-motion: no-preference) { [data-guide-ring] { animation: guide-ring 1.5s ease-in-out infinite; } }`}</style>;
}
