// The starts `?trial` opens, each through this client's engine: what it is asked for by stands there.

import { expect, it } from "vitest";
import { RIDERS } from "../../content/riders.ts";
import { ownersName } from "../../mechanics/road/terms.ts";
import { engine } from "../engine.tsx";
import { NAMES, RIDER_STARTS, TRIAL_STARTS, wayIn } from "../trial.tsx";

/** The fight a start goes into, by the way the page takes. */
function fightOf(name: string, kind: Parameters<typeof wayIn>[1]) {
  const s = TRIAL_STARTS[name]!(1);
  const r = engine.step(s, wayIn(engine.observe(s).inner.run.map!, kind));
  if (!r.ok) throw new Error(`${name} does not open: ${r.reason}`);
  const o = engine.observe(r.state);
  if (o.inner.screen.view !== "encounter") throw new Error(`${name} opens on ${o.inner.screen.view}`);
  return o;
}

it("each boss is met by his name, on plain carriages", () => {
  for (const [name, boss] of NAMES) {
    const o = fightOf(name, "last");
    expect([name, o.inner.screen.view === "encounter" && o.inner.screen.case.name.length > 0, o.fight!.train.flatcars.some((f) => f.whose !== undefined)]).toEqual([name, true, false]);
    expect(o.inner.run.act).toBe(boss.act);
  }
});

it("each rider's carriage is on a train of her act by her name, and no other rider's", () => {
  expect(RIDER_STARTS).toHaveLength(9);
  for (const [name, rider] of RIDER_STARTS) {
    const o = fightOf(name, "hard");
    expect([name, o.inner.run.act, o.fight!.train.flatcars.flatMap((f) => f.whose?.name ?? [])]).toEqual([name, RIDERS[rider].act, [ownersName(RIDERS[rider].name)]]);
  }
});
