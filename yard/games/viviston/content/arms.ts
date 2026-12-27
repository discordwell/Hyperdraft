// Kinds of arm, each a place for a hand: five plain ones to begin with, and one of three after each of the first two bosses.
// The words and the exact rules: D of the pool.

import { rule } from "../fight/types.ts";
import type { Hand } from "../fight/types.ts";
import type { Arm } from "../rules/types.ts";

export const ARMS = {
  plain: { looks: "arm" },
  davit: {
    // After the second boss: with a Ship Hook in it one ship is caught for a whole fight, and the Hook may come in the first act (2026-12-23).
    boss: 2, looks: "hook",
    fight: rule({
      n: {}, text: "The hand in it keeps its grip from turn to turn, and lets go only by throwing or when what it holds is gone.",
      on: { tire: (_c, _a, _n, t) => Math.min(0, t), slip: () => true, canDrop: () => false },
    }),
  },
  shyOne: {
    boss: 1, looks: "eye",
    fight: rule({
      n: { pays: 2 }, text: "A ship, container, wreck or missile held in it cannot be struck or taken. A wreck in it pays {pays:times}.",
      on: {
        canStand: (c, a, _n, id) => a === null || !c.held(a).includes(id), safe: () => true,
        // A place is told of the hand in it, though the type has nobody there.
        fightEnd: (c, a: Hand | null, n) => { for (const id of a === null ? [] : c.held(a)) { const x = c.thing(id); if (x?.kind === "wreck" && x.memo["pays"] !== 0) c.pays(x, n.pays); } },
      },
    }),
  },
  nightWatch: {
    boss: 1, looks: "lamp",
    fight: rule({
      n: {}, text: "The hand in it squeezes once more after the ships have acted.",
      // A place is told of the hand in it, though the type has nobody there.
      on: { foesDone: (c, a: Hand | null) => { if (a !== null && a.on !== null && a.stuck === null && a.out <= 0) c.squeeze(a); } },
    }),
  },
  backDoor: {
    boss: 2, looks: "maw",
    fight: rule({ n: {}, text: "It is filled with the hand that was spent last, not from the deck.", on: { fills: (c) => c.s.gone.at(-1) } }),
  },
  redArm: {
    boss: 2, looks: "heart",
    fight: rule({
      n: { places: 3, itself: 1 }, text: "{places:word} places, on turns that begin with a wound no hand is on. None on others.",
      on: { room: (c, _a, n, r) => r - n.itself + (c.openWounds().length > 0 ? n.places : 0) },
    }),
  },
  crane: {
    boss: 1, looks: "mast",
    fight: rule({
      n: { acts: 2, places: 2, itself: 1 }, text: "The hand in it may act {acts:times} each turn. One that takes {places:word} places takes only this one.",
      on: {
        suits: (_c, _a, n, places) => places >= n.places,
        places: (_c, _a, n, p) => Math.min(p, n.itself),
        // The memo: which turn, and how many acts it has done in it.
        acts: (c, a: Hand, n) => {
          const [turn, had] = String(a.memo["acts"] ?? "").split(":"), done = turn === `${c.s.turn}` ? Number(had) + 1 : 1;
          c.memo(a, "acts", `${c.s.turn}:${done}`);
          if (done < n.acts) c.again(a);
        },
      },
    }),
  },
} as const satisfies Record<string, Arm>;
