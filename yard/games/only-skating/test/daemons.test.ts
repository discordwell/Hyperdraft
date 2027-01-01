// What a gift of the gods costs (docs/yard/only-skating/daemons.md): the road of its debt, who stands on it and beside the boss, and how it
// ends. The owner, 31 December 2026: "maybe they give you a few "free" fights before coming to collect. Maybe some things get harder, like they
// mark some fights with a hazard and you have to path around them then kick the daemon's ass to pass. Daemons always show up for act bosses."

import { expect, it } from "vitest";
import type { ActNo, GameState, MapStop, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseAt, initialRun, makeMap, observe, seed } from "../../../packages/core/src/index.ts";
import { DEBTS } from "../client/doors.ts";
import { game } from "../content/index.ts";
import { sizeAt } from "../mechanics/debt/daemons.ts";
import { giftPrice } from "../mechanics/debt/price.ts";
import { FREE, layRoad } from "../mechanics/debt/road.ts";
import { wholeSave } from "../mechanics/saved.ts";
import type { Debt } from "../mechanics/types.ts";
import { DEBT, KINDS } from "../mechanics/types.ts";
import { debtIn, debtRunIn, edit, endTurn, giftOf, holding, lineIn, read } from "./helpers/fight.ts";
import { spotFight, standing, tricksFor, unhurt } from "./helpers/spots.ts";
import { keysOf, stepped, wonHere } from "./helpers/stops.ts";

const ACTS: readonly ActNo[] = [1, 2, 3];
/** Every road from a stop to the act's last row, off the undercity, without the stop itself. */
function roads(run: RunState, from: MapStop): readonly (readonly MapStop[])[] {
  const ways = from.to.map((id) => run.map!.stops.find((s) => s.id === id)!).filter((s) => s.detour !== true && s.kind !== LAST_STOP);
  return ways.length === 0 ? [[]] : ways.flatMap((s) => roads(run, s).map((r) => [s, ...r]));
}
/** On into the stop that a door has left open. */
const into = (s: GameState): GameState => stepped(s, keysOf(s).find((k) => k.startsWith("travel:"))!);
/** The state with everybody's health so, by uid, and nothing that hurts her. */
const withHealth = (s: GameState, hp: number): GameState => edit(game, unhurt(s), (es) => es.enc.enemies.forEach((e) => void (e.hp = Math.min(e.hp, hp))));

it("after three free stops one fight a row is his, all of it plain; one road misses everything of any god's, and one comes to each of them past no mark", () => {
  for (const act of ACTS)
    for (let n = 1; n <= 40; n++) {
      const run = { ...initialRun(game, { seed: seed(n), difficulty: "hard" }), act } as RunState;
      run.map = makeMap(game, run);
      for (const from of run.map.stops.filter((s) => s.row === n % 3 && s.detour !== true)) {
        run.map.at = from.id;
        const owed: Debt[] = [], ways = roads(run, from), at = `act ${act}, map ${n}, from ${from.id}`, stop = (id: string) => run.map!.stops.find((s) => s.id === id)!;
        for (const god of ["spin", "hands"] as const) owed.push({ id: owed.length + 1, god, blessing: null, act, from: "stash", road: layRoad(game, run.map, owed) });
        const his = owed.flatMap((d) => d.road.his ?? []), marks = owed.flatMap((d) => d.road.marks), all = [...his, ...marks];
        expect(new Set(all).size, at).toBe(all.length);
        for (const d of owed) expect(new Set([...d.road.marks, ...(d.road.his === null ? [] : [d.road.his])].map((id) => stop(id).row)).size, at).toBe(d.road.marks.length + (d.road.his === null ? 0 : 1));
        for (const id of all) expect([stop(id).row > from.row + FREE, ["fight", "again"].includes(stop(id).kind), stop(id).detour], `${at}, ${id}`).toEqual([true, true, undefined]);
        expect(ways.some((r) => r.every((s) => !all.includes(s.id))), at).toBe(true);
        for (const him of his) expect(ways.some((r) => r.some((s) => s.id === him) && r.slice(0, r.findIndex((s) => s.id === him)).every((s) => !marks.includes(s.id))), `${at}, ${him}`).toBe(true);
      }
    }
});

it("what the offer shows is what taking the gift lays, and it never moves", () => {
  for (const act of ACTS) {
    const offer = DEBTS[`offer-${act}`]!(3), key = keysOf(offer).find((k) => k.startsWith("mech:debt:take:"))!;
    const taken = stepped(offer, key), [debt] = debtRunIn(taken.run).owed;
    expect(debt!.road).toEqual(giftPrice(game, offer.run, debt!.god).road);
    expect(debt!.road.his === null ? null : caseAt(taken.run.map!, taken.run.map!.stops.find((s) => s.id === debt!.road.his)!)).toBe(debt!.road.his === null ? null : `daemon_${act}_${debt!.god}`);
    const walked = stepped(taken, keysOf(taken).find((k) => k === "mech:debt:walk") ?? keysOf(taken)[0]!);
    expect(debtRunIn(walked.run).owed[0]?.road).toEqual(debt!.road);
  }
});

it("his own fight won, he and his marks are off the map and nobody waits at the boss; gone round, he stands beside the boss, and with the boss down he still has to be beaten", () => {
  for (const act of ACTS) {
    const beaten = wonHere(into(DEBTS[`him-${act}-grind`]!(1)));
    expect([debtRunIn(beaten.run).owed, debtRunIn(beaten.run).letGo.length > 0, Object.keys(beaten.run.map!.dealt ?? {}).filter((id) => !beaten.run.map!.taken.includes(id as never))]).toEqual([[], true, []]);
    const gate = into(DEBTS[`gate-${act}-grind`]!(1)), his = debtIn(game, gate).standing;
    expect(his.map((x) => [x.size, x.debt > 0])).toEqual([[sizeAt(act, "gate"), true]]);
    // Whatever his own rule is, every boss falls at once here, and he alone is left.
    const row = gate.screen.screen === "encounter" ? gate.screen.enc.enemies.filter((e) => (e.uid as number) !== his[0]!.uid) : [];
    const alone = edit(game, unhurt(gate), (es) => { lineIn(game, es.state).spot.trick = null; es.enc.enemies.splice(0, es.enc.enemies.length, ...es.enc.enemies.filter((e) => (e.uid as number) === his[0]!.uid)); });
    expect([row.length > 0, alone.screen.screen === "encounter" && alone.screen.enc.outcome]).toEqual([true, null]);
  }
});

it("two debts at a boss: the second steps in as the first is gone, and the fight is won when both are", () => {
  let s = withHealth(into(DEBTS["gates-1-spin-grind"]!(1)), 20);
  s = edit(game, s, (es) => void (lineIn(game, es.state).spot.trick = null));
  const [first] = debtIn(game, s).standing;
  s = endTurn(game, tricksFor(s, [[25, "flip"]]), `land:${first!.uid}`).state;
  const [second] = debtIn(game, s).standing;
  expect([second?.uid !== first!.uid, second?.god, debtIn(game, s).owed.length]).toEqual([true, "grind", 1]);
  expect(s.screen.screen).toBe("encounter");
});

// The owner: "Taking unavoidable T1 damage feels bad." (2026-12-21)
it("no middle or great one strikes on a fight's first turn", () => {
  for (const god of KINDS)
    for (const act of ACTS) {
      const s = edit(game, unhurt(into(DEBTS[`gate-${act}-${god}`]!(2))), (es) => void (es.enc.player.block = 0)), his = debtIn(game, s).standing.map((x) => x.uid);
      const hits = JSON.stringify(endTurn(game, s, "ride").events.filter((b) => b.block === "enemyTurn")).split('"block":"enemyAct"').filter((x) => his.some((uid) => x.includes(`"actor":${uid},`)) && x.includes('"e":"hit"'));
      expect(hits, `${god}, act ${act}`).toEqual([]);
    }
});

it("the trick counts right in front of him: a small one goes home by it, whatever health he has, and with the last of them the debt and its god's line", () => {
  let s = edit(game, unhurt(into(DEBTS["him-1-spin"]!(1))), (es) => es.enc.enemies.forEach((e) => void (e.hp = 900)));
  const seven20 = [[1, "spin"], [1, "spin"], [1, "spin"], [1, "spin"]] as const, debt = debtIn(game, s).here!.debt, left: number[] = [];
  for (let k = 0; k < 3; k++) {
    left.push(standing(s).length);
    const landed = endTurn(game, tricksFor(s, seven20), `land:${standing(s)[0]!.uid}`);
    s = landed.state;
  }
  expect([left, s.screen.screen, debtRunIn(s.run).owed.some((d) => d.id === debt), debtRunIn(s.run).freed.at(-1)]).toEqual([[3, 2, 1], "reward", false, debt]);
  // Where only his mark hangs it does nothing.
  const free = edit(game, unhurt(into(DEBTS["mark-1-spin"]!(1))), (es) => es.enc.enemies.forEach((e) => void (e.hp = 900)));
  expect(debtIn(game, endTurn(game, tricksFor(free, seven20), `land:${standing(free)[0]!.uid}`).state).owed.length).toBe(1);
});

it("a run saved while a Bailiff came to every fight goes on: its two newest debts have a road from where she stands, the others are let go, and who stood there stands there still", () => {
  const now = DEBTS["two-2-spin-hands"]!(1), debts = debtRunIn(now.run), { freed: _, ...rest } = debts;
  const old = { ...rest, owed: [{ id: 90, god: "flip", blessing: null, act: 1, from: "stash" }, ...debts.owed.map(({ road: _r, ...d }) => ({ ...d, act: 1 }))], seen: [] };
  const was = structuredClone(now);
  was.run.mech = { ...was.run.mech, [DEBT]: old as never };
  delete was.run.map!.dealt;
  const kept = debtRunIn(wholeSave(game, was).run);
  expect([kept.owed.map((d) => d.road), kept.letGo.includes(90)]).toEqual([debts.owed.map((d) => d.road), true]);
  // And a fight with one of them in it.
  const fight = JSON.parse(JSON.stringify(into(DEBTS["him-1-spin"]!(1))).replaceAll('"skinner', '"bailiff_spin')) as GameState, { freed: _f, ...run } = debtRunIn(fight.run);
  if (fight.screen.screen !== "encounter") throw new Error("no fight");
  const { here: _h, waiting: _w, freed: _g, ...enc } = fight.screen.enc.mech![DEBT] as unknown as ReturnType<typeof debtIn>, uid = fight.screen.enc.enemies[0]!.uid as number, debt = run.owed[0]!.id;
  fight.run.mech = { ...fight.run.mech, [DEBT]: { ...run, seen: [] } as never };
  fight.screen.enc.mech = { ...fight.screen.enc.mech, [DEBT]: { ...enc, seen: [], out: [], arrived: true, standing: [{ uid, debt, god: "spin", turn: 2 }] } as never };
  const on = wholeSave(game, fight), after = endTurn(game, tricksFor(unhurt(on), [[999, "flip"]]), `land:${uid}`).state;
  expect([standing(on)[0]!.enemy, debtIn(game, on).owed.length, debtRunIn(after.run).owed.length]).toEqual(["skinner", 1, 0]);
});

// Regression (2026-12-24, played by hand): a Bailiff who had come for a debt bore the Gatehouse Clock's sign over his head too.
it("what a boss does by himself stands over him alone", () => {
  const s = spotFight("a1-clock", { debt: holding([giftOf("grind")]) }), page = observe(game, s).screen, strikes = page.view === "encounter" ? page.enemies.filter((e) => e.traits?.some((t) => (t.id as string).startsWith("strikes_"))) : [];
  expect([strikes.map((e) => e.enemy as string), debtIn(game, s).standing.length]).toEqual([["town_clock"], 1]);
});
