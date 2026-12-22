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
 * A little that always gets through: no hand takes it, no container stops it, and being caught doesn't end it. It is the price of a fight that a
 * perfect turn would make free, so it stays small, and stands in the ship's own words.
 */
export const graze = (n: number): Act => ({ t: "graze", n, always: true });
export const GRAZES = { graze: { text: "Scrapes {n} blood off us.", run: (c: C, _f: SeenFoe, _n: never, act: Act): void => c.lose(act.n ?? 0) } } as const;
