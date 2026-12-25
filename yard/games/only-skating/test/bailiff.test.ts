// A debt's Bailiff, and whoever else hits her: what a run may end of is a blow she had a turn to answer.

import { expect, it } from "vitest";
import type { EventBlock, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fight } from "../content/keys.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { debtPrice } from "../mechanics/debt/price.ts";
import { BLESSINGS, KINDS } from "../mechanics/types.ts";
import { debtIn, debtRunIn, edit, endTurn, giftOf, holding, lineIn, nextFight, read } from "./helpers/fight.ts";
import { spotFight, standing, tricksFor, unhurt } from "./helpers/spots.ts";
import { wonHere } from "./helpers/stops.ts";

const his = (s: GameState): number[] => debtIn(game, s).standing.map((b) => b.uid);

/** What each of them hits her for in this turn of theirs, by uid. */
function blows(events: readonly EventBlock[]): readonly { readonly by: number; readonly n: number }[] {
  const by = new Map<number, number>();
  const within = (xs: readonly LogEntry[], who: number | null): void => {
    for (const x of xs)
      if ("block" in x) within(x.children, x.block === "enemyAct" ? (x.actor as number) : who);
      else if (who !== null && x.e === "hit" && x.target.unit === "player") by.set(who, (by.get(who) ?? 0) + x.amount);
  };
  within(events, null);
  return [...by].map(([who, n]) => ({ by: who, n }));
}

// Regression (whole runs, 2026-12-22 and 23): a debt's man hit for 54 to 72 on turn 1 at Lord Alabaster, two and three of them at once on turn 2,
// and one for 150 in a plain fight of Act 3, for whoever held many gifts; and three soldiers of a plain fight came to 90 on turn 1, with
// nothing owed. And the Carver's, who hits half as hard again, came to 90 in Acts 3 and 4 (2026-12-25): he is asked by himself.
it("nobody with all her health falls to one blow, whoever stands there; a debt's man hits from turn 2 on, one of them a turn", { timeout: 60_000 }, () => {
  const most = game.content.economy.maxHp, others = BLESSINGS.filter((id) => blessingDef(id).god !== "spin" && id !== "loophole").slice(0, 8);
  for (const [key, held] of [...Object.keys(FIGHTS).map((k) => [k, others] as const), ["a3-first-play", [giftOf("spin")]] as const]) {
    let s = spotFight(key, { debt: holding(held, 4) });
    for (let turn = 1; turn <= 4 && s.screen.screen === "encounter"; turn++) {
      s = edit(game, unhurt(s), (es) => (void (es.enc.player.block = 0), void (lineIn(game, es.state).grip = 9)));
      const men = his(s), r = endTurn(game, s), hits = blows(r.events), theirs = hits.filter((x) => men.includes(x.by)), at = `${key}, turn ${turn}: ${JSON.stringify(hits)}`;
      expect(theirs.length, at).toBeLessThanOrEqual(turn === 1 ? 0 : 1);
      for (const x of turn <= 2 ? hits : theirs) expect(x.n, at).toBeLessThan(most);
      if (turn === 1) expect(hits.reduce((n, x) => n + x.n, 0), at).toBeLessThan(most / 2);
      s = r.state;
    }
  }
});

// 5.58, LN566. Knocked out he is gone for that fight, and back in the next, and the gift is hers all along.
it("a Bailiff knocked out takes no gift away and comes again", () => {
  const s = edit(game, unhurt(spotFight("a1-label", { debt: holding([giftOf("grind")]) })), (es) => es.enc.enemies.forEach((e) => void (e.hp = his(es.state).includes(e.uid as number) ? 5 : 900)));
  const [him] = his(s), gifts = debtRunIn(s.run).blessings;
  const down = endTurn(game, tricksFor(s, [[9, "spin"]]), `land:${him!}`).state, after = nextFight(game, wonHere(down), fight("a1-label"));
  expect([standing(down).some((e) => e.uid === him), debtIn(game, down).owed.length]).toEqual([false, 1]);
  for (const x of [down, after]) expect(debtIn(game, x).blessings).toEqual(gifts);
  expect(standing(after).some((e) => his(after).includes(e.uid))).toBe(true);
});

// 5.116, the owner, 2026-12-23: "The 'Baliffs' do not need to fight on your side; having the blessings is sufficient."
it("a Bailiff who is paid leaves, hits nobody for her, comes to no later fight, and the gift stays", () => {
  const s = edit(game, unhurt(spotFight("a1-label", { debt: holding([giftOf("spin")]) })), (es) => es.enc.enemies.forEach((e) => void (e.hp = 900)));
  const others = standing(s).filter((e) => e.uid !== his(s)[0]);
  const paid = endTurn(game, tricksFor(s, [[9, "spin"], [9, "spin"], [9, "spin"], [9, "spin"]]), `land:${others[0]!.uid}`).state;
  expect([debtIn(game, paid).owed, standing(paid).map((e) => e.uid), standing(paid)[1]!.hp]).toEqual([[], others.map((e) => e.uid), 900]);
  expect(standing(endTurn(game, paid).state)).toEqual(standing(paid));
  const next = nextFight(game, wonHere(paid), fight("a1-label"));
  expect([his(next), debtRunIn(next.run).blessings.length, read(game, next).enc.enemies.length]).toEqual([[], 1, 2]);
});

// Regression (2026-12-23, a fresh player): Act 4's had less health than Act 3's, and hit for less than half as much.
it("a debt taken later brings a man who is no weaker", () => {
  for (const god of KINDS)
    for (const held of [0, 4, 7]) {
      const men = [1, 2, 3, 4].map((act) => debtPrice(game, god, act, held, []).bailiff);
      for (const [i, m] of men.slice(1).entries()) expect([m.hp > men[i]!.hp, m.hit >= men[i]!.hit], `${god}, holding ${held}, act ${i + 2}`).toEqual([true, true]);
    }
});
