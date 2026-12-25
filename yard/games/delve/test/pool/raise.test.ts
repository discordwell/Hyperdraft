// The rule for the forge (2026-12-22): a raise adds to every card, and a card that changes the cards after it gives the
// next one tiers more (tiers.ts `LIFT`). Each card is laid in the pack's own fight at every tier, wood to a tier past
// roots-metal, Work is pressed, and the board is read. The forecast shown before the press is held to say every event the
// Work then says.

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { StatusWord } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import type { NoiseView } from "../../mechanics/noise/index.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import { forecastWork } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import type { Entry } from "../helpers/course-fixture.ts";
import { courseIn, deckOf, edit, flat, raise, read, work } from "../helpers/course-fixture.ts";

type Stand = readonly [KindKey, number, { readonly health?: number }?];
type Board = {
  /** The tiers each laid card fired at, by its place in the row. */
  readonly tiers: readonly (readonly number[])[];
  /** The health the front foe lost. */
  readonly hurt: number;
  readonly guard: number;
  readonly lights: number;
  readonly heard: number;
  readonly foe: (status: StatusWord, i?: number) => number;
  readonly course: ReturnType<typeof courseIn>;
  readonly fired: (key: KindKey) => number[];
};

/** Lays `row` from the first block, against two foes that stand through anything, with `standing` built already, presses Work, and reads the board. */
function press(row: readonly Entry[], standing: readonly Stand[] = [], cracks = 0): Board {
  const entries = [...row, ...standing.map(([k]) => k)].map((e) => (typeof e === "string" ? ([e, 1] as const) : e));
  const s0 = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: entries.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier })), relics: [], flags: [], hp: 70 }, 1);
  const uids = (Object.keys(s0.run.deck).map(Number) as ReturnType<typeof deckOf>).sort((a, b) => a - b);
  const s = edit(s0, (es, c) => {
    for (const e of es.enc.enemies) e.hp = 9999;
    if (cracks > 0) (es.enc.enemies[0]!.statuses as Record<string, number>)[STATUS_ID.cracks] = cracks;
    for (const [i, [, at, extra]] of standing.entries()) raise(es, c, uids[row.length + i]!, at, extra);
  }, game);
  let at = 0;
  const payload = row.map((e, i) => {
    const here = at;
    at += KINDS[typeof e === "string" ? e : e[0]].width;
    return `${uids[i]!}@${here}`;
  }).join(",");
  const said = forecastWork(game, s, payload)!;
  const pressed = work(s, payload, game);
  const events = flat(pressed.events);
  const shown = flat(said.events);
  expect(events.slice(0, shown.length), "the forecast says what the Work does").toEqual(shown);
  const firedBy = (uid: number): number[] => events.flatMap((e: GameEvent) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === uid ? [e.n] : []));
  const after = read(said.after, game);
  const noise = (observe(game, said.after).screen as unknown as { readonly mech: Record<string, NoiseView> }).mech[NOISE]!;
  return {
    tiers: row.map((_, i) => firedBy(uids[i]!)),
    hurt: 9999 - after.enc.enemies[0]!.hp,
    guard: after.enc.player.block,
    lights: lightsLit(courseIn(said.after, game), (id) => KINDS[id.replace(/^delve_/, "") as KindKey].course),
    heard: noise.level * noise.of + noise.heard,
    foe: (status, i = 0) => (after.enc.enemies[i]!.statuses as Readonly<Record<string, number>>)[STATUS_ID[status]] ?? 0,
    course: courseIn(said.after, game),
    fired: (key) => deckOf(s, key).flatMap(firedBy),
  };
}

// Regression (2026-12-22; LN563): Muffle quieted ore shaken loose, so Muffle beside Shake Loose dug ore for as long as a
// slow foe let them, with nothing coming for it.
describe("ore shaken loose is heard after a Muffle", () => {
  it.each(["shake", "lode"] as const)("%s makes the noise after a Muffle that it makes alone", (key) => {
    const alone = press([key]).heard;
    expect(alone).toBeGreaterThan(0);
    expect(press(["muffle", key]).heard).toBe(alone);
  });
});
