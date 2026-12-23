// What several foes do in the same way.

import type { Act, C, SeenFoe, SeenThing } from "../../fight/types.ts";

/** The moment it is caught, what it took is adrift again, and a free hand can have it back in the same turn. */
export const dropsWhenCaught = (c: C, f: SeenFoe): void => { if (f.has.length > 0 && c.caught(f)) c.drops(f); };

/** What it takes if there is something to take, and otherwise the shot it had planned. Told again after every act of hers. */
export function takesOrFires(c: C, f: SeenFoe, prey: SeenThing | undefined): void {
  dropsWhenCaught(c, f);
  const a = f.acts[0];
  if (a?.t !== "shot" && a?.t !== "seize") return;
  if (prey && a.id !== prey.id) {
    if (a.t === "shot") {
      c.memo(f, "rib", a.rib ?? 0);
      c.memo(f, "n", a.n ?? 0);
    }
    c.setActs(f, [{ t: "seize", id: prey.id }]);
  } else if (!prey && a.t === "seize") c.setActs(f, [{ t: "shot", rib: Number(f.memo["rib"]), n: Number(f.memo["n"]) }]);
}

/**
 * What no hand takes, no container stops and catching doesn't end: such a ship is to be broken, not held. A little of it on nearly every ship, as the price
 * of fights that a perfect turn makes free, asked nothing of whoever plays. So it is the whole nature of two (Oxpecker, Eider), large enough to change
 * what one does, and nobody else has it (asked for so, 2026-12-23).
 */
export const graze = (n: number): Act => ({ t: "graze", n, always: true });
export const GRAZES = { graze: { text: "Burns us for {n}.", run: (c: C, _f: SeenFoe, _n: never, act: Act): void => c.lose(act.n ?? 0) } } as const;
