// What several foes do in the same way.

import type { C, SeenFoe, SeenThing } from "../../fight/types.ts";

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
