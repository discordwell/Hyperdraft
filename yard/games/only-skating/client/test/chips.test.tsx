// The stickers on the line say all their cards give, at every width they are drawn in: their points add up to the sum
// beside them, and their signs to what lies on the bar.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { act, endTurn, fightOf } from "../../test/helpers/fight.ts";
import { tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { keysOf } from "../../test/helpers/stops.ts";
import { lineChips } from "../fight.tsx";
import { Stuck, splitOf } from "../kerb-line.tsx";
import type { SkateObs } from "../shape.tsx";
import { KINDS, mechOf } from "../shape.tsx";
import { handUid, lay } from "./pack.tsx";
import { boxAt, elements, markup, storeAt } from "./page.tsx";

const from = unhurt(fightOf(game, fight("a1-first-boots"), STARTER));
const on = (s: GameState) => {
  const o = observe(game, s) as unknown as SkateObs, { line } = mechOf(o)!;
  return { line, chips: lineChips(line, o) };
};

// Regression (2026-12-23): of six cards up the last showed its grind and not its +11, and a sticker of two kinds one of them.
it("add up to the sum beside them, and their signs to the bar, for every card there is", () => {
  let laid = 0;
  for (const [k, def] of Object.entries(game.content.cards)) for (const card of def.type === "junk" ? [] : [k, `${k}+`]) for (const plays of [[card], ["ollie", card]]) {
    // As the first of a line and after an Ollie, where it can be played at all.
    const before = lay(from, plays, plays.slice(0, -1)), key = keysOf(before).find((k) => `${k}:`.startsWith(`play:${handUid(before, card)}:`));
    if (key === undefined) continue;
    const { line, chips } = on(act(game, before, key).state), sums = chips.map(splitOf);
    laid += chips.length;
    expect([sums.reduce((n, x) => n + x.line, 0), sums.reduce((n, x) => n + x.after, 0)], plays.join()).toEqual([expect.closeTo(line.points.tricks, 6), expect.closeTo(line.points.plain, 6)]);
    for (const kind of KINDS) expect(chips.reduce((n, x) => n + (x.put[kind] ?? 0), 0), `${plays.join()}: ${kind}`).toBe(line.bar[kind]);
  }
  expect(laid).toBeGreaterThan(300);
});

// Regression (2026-12-23, a stranger's first runs): a ride took signs off the bar, and each card went on showing the one it had put there.
it("have as many signs lit as the bar has, after each ride too", () => {
  let s = tricksFor(from, [[4, "spin"], [5, "hands"], [4, "spin"], [6, "grind"], [4, "spin"]]);
  for (let rides = 0; rides < 3; s = endTurn(game, s, "ride").state, rides++) {
    const { line, chips } = on(s), signs = elements(markup(storeAt(s), boxAt("desk"), chips.map((card) => <Stuck key={card.uid} card={card} />))).filter((e) => "data-puts" in e.attrs);
    expect(signs).toHaveLength(5);
    for (const kind of KINDS) expect(signs.filter((e) => e.attrs["data-puts"] === `${kind}:1` && !("data-off" in e.attrs)).length, `${kind} after ${rides} rides`).toBe(line.bar[kind]);
    expect(signs.some((e) => "data-off" in e.attrs)).toBe(rides > 0);
  }
});
