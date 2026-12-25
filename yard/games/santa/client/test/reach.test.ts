// A blow pressed on a foe nothing gets at was played on the one foe left: on Krampus, with his basket shut (a reader, 25 December 2026).
// The page refuses the press where it has a reason to say, so there is one for every foe a blow cannot be put on.

import { expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { FIGHTS, LAST_FIGHTS } from "../../content/fights.ts";
import { type Tried, engine } from "../engine.tsx";
import { outOfReach } from "../table.tsx";
import { after, enc, game, into } from "../../test/fight.ts";

it("every foe a blow cannot be put on says why", () => {
  const said = new Set<string>();
  for (const f of [...FIGHTS, ...LAST_FIGHTS]) {
    let s = into(f.id, ["fix", "fix", "fix", "fix", "fix"], []);
    for (let plays = 0; plays < 6; plays++) {
      const o = observe(game, s);
      if (o.screen.view !== "encounter") break;
      const all = o.screen.enemies, blows = o.legal.flatMap((l) => (l.action.t === "play" && l.action.target != null ? [l.action] : []));
      if (blows.length === 0) break;
      for (const e of all.filter((x) => !blows.some((b) => b.target === x.uid))) {
        const why = outOfReach(e, all, (engine.observe(s) as Tried).rule?.hidden ?? []);
        expect(why, `${e.name} in ${f.id}`).toBeDefined();
        said.add(why!);
      }
      s = after(s, blows.at(-1)!);
      for (const e of enc(s)?.enemies ?? []) if (e.hp > 0) e.hp = e.maxHp;
    }
  }
  expect([...said].sort()).toEqual(["Behind the banner", "Gone till next turn", "Shut till next turn"]);
});
