// What a gift of the gods costs (docs/yard/only-skating/daemons.md): the road of its debt, who stands on it and beside the boss, and how it
// ends. The owner, 31 December 2026: "maybe they give you a few "free" fights before coming to collect. Maybe some things get harder, like they
// mark some fights with a hazard and you have to path around them then kick the daemon's ass to pass. Daemons always show up for act bosses."

import { type CardKey } from "../content/keys.ts";
import { expect, it } from "vitest";
import type { ActNo, GameState, MapStop, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseAt, initialRun, makeMap, observe, seed } from "../../../packages/core/src/index.ts";
import { DEBTS } from "../client/doors.ts";
import { game } from "../content/index.ts";
import { PAST, sizeAt } from "../mechanics/debt/daemons.ts";
import { comerAt, giftPrice } from "../mechanics/debt/price.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { FREE, layRoad } from "../mechanics/debt/road.ts";
import { wholeSave } from "../mechanics/saved.ts";
import type { Debt, Kind } from "../mechanics/types.ts";
import { DEBT, KINDS } from "../mechanics/types.ts";
import { debtIn, debtRunIn, edit, endTurn, giftOf, hadTurn, holding, inHand, lineIn, plantHand, play, read } from "./helpers/fight.ts";
import { spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";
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
  let s = edit(game, hadTurn(game, unhurt(into(DEBTS["him-1-spin"]!(1)))), (es) => es.enc.enemies.forEach((e) => void (e.hp = 900)));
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

// ---- what each of them does, and the marks ---------------------------------------------------------------------------------------

const line = (s: GameState) => viewOf(s);
/** One of his before her, past the turn he comes in, with health enough, and no trick of a place. */
const before = (door: string, seedOf = 1): { readonly s: GameState; readonly uid: number; readonly i: number } => {
  const s = edit(game, unhurt(into(DEBTS[door]!(seedOf))), (es) => {
    lineIn(game, es.state).spot.trick = null;
    for (const e of es.enc.enemies) e.hp = e.maxHp = 90_000;
  });
  let next = s;
  while (debtIn(game, next).standing[0]!.from > read(game, next).enc.turn) next = turns(next, "ride");
  const { uid } = debtIn(game, next).standing[0]!;
  return { s: next, uid, i: standing(next).findIndex((e) => e.uid === uid) };
};
/** Nothing hurts her, and nobody has hold of her. */
const free = (s: GameState): GameState => edit(game, unhurt(s), (es) => void (lineIn(game, es.state).grabbedBy = null));
/** Her turn ended with these tricks laid in it: a landing on one of them by his uid, or a ride. */
const turns = (s: GameState, on: number | "ride", tricks: readonly Kind[] = ["flip"], points = 1): GameState => free(endTurn(game, tricksFor(s, tricks.map((k) => [points, k] as const)), on === "ride" ? "ride" : `land:${on}`).state);
/** What he hits her for after each end of this turn. */
const blows = (s: GameState, uid: number, tricks: readonly Kind[] = ["flip"], points = 1) => {
  const v = line(tricksFor(s, tricks.map((k) => [points, k] as const)));
  return { ride: v.ride.blows![uid]!, land: v.lands.find((l) => l.foe === uid)!.blows![uid]!, v };
};

it("each of the bigger ones does what he says", () => {
  // Hill Bomb: twice as hard for each turn he is left alone, and from the start again once she has landed on him.
  const bomb = before("gate-1-spin"), first = blows(bomb.s, bomb.uid), second = blows(turns(bomb.s, "ride"), bomb.uid);
  expect([second.ride, second.land, blows(turns(turns(bomb.s, "ride"), bomb.uid), bomb.uid).ride]).toEqual([2 * first.ride, first.ride, first.ride]);
  // Good Boy: he jumps at a landing that doesn't fell him, past her Block, and sits otherwise.
  const boy = before("gate-1-grind"), { ride, land } = blows(boy.s, boy.uid), blocked = edit(game, tricksFor(boy.s, [[1, "flip"]]), (es) => void (es.enc.player.block = 500));
  expect([ride, land > 0, 999 - endTurn(game, blocked, `land:${boy.uid}`).state.run.hp >= land]).toEqual([0, true, true]);
  // Seen It: still for a kind she didn't do in her last turn.
  const seen = before("gate-1-flip"), does = (s: GameState, k: CardKey): GameState => { const x = plantHand(game, s, [k]); return play(game, x, inHand(game, x, k)[0]!).state; };
  const after = unhurt(endTurn(game, does(seen.s, "ollie_flip")).state), whips = (s: GameState): boolean => line(s).ride.blows![seen.uid]! > 0;
  expect([after, does(after, "ollie_flip"), does(after, "ollie_180")].map(whips)).toEqual([true, true, false]);
  // The Fine Print: the last trick's worth, and no other's.
  const print = before("gate-1-hands"), worth = (tricks: readonly (readonly [number, Kind])[]): number => line(tricksFor(print.s, tricks)).ride.blows![print.uid]!;
  expect([worth([[40, "flip"], [3, "spin"]]) / worth([[1, "flip"], [1, "spin"]]), worth([[3, "spin"], [40, "flip"]]) / worth([[1, "flip"]])]).toEqual([3, 40]);
  // Butcher's Bill: the axe and the whip by turns, and what lands on him knocks off the axe alone.
  const bill = before("gate-2-spin"), axe = blows(bill.s, bill.uid, ["flip"], 300), whip = blows(turns(bill.s, "ride"), bill.uid, ["flip"], 300);
  expect([axe.land < axe.ride, whip.land === whip.ride, whip.ride < axe.ride]).toEqual([true, true, true]);
  // Old Bellyful: what is under his number lies in his belly, and comes out with one that reaches it.
  const belly = before("gate-2-grind"), hp = (s: GameState): number => standing(s).find((e) => e.uid === belly.uid)!.hp, has = (s: GameState): number => line(s).daemons[0]!.belly!;
  const deals = (s: GameState, points: number): number => line(tricksFor(s, [[points, "flip"]])).lands.find((l) => l.foe === belly.uid)!.landing.deals;
  const small = deals(belly.s, 1), fed = turns(belly.s, belly.uid), big = deals(fed, line(fed).daemons[0]!.under!), full = turns(fed, belly.uid, ["flip"], line(fed).daemons[0]!.under!);
  expect([hp(fed) - hp(belly.s), has(fed), hp(full) - hp(fed), has(full)]).toEqual([0, small, -(big + small), 0]);
  // Too Much: an arm is held back for each kind in the line.
  const much = before("gate-2-flip"), arms = KINDS.map((_, n) => blows(much.s, much.uid, KINDS.slice(0, n + 1)).ride);
  expect(arms).toEqual([3, 2, 1, 0].map((n) => (arms[0]! / 3) * n));
  // Told You So: what his first board says, and never three boards alike.
  for (let n = 1; n <= 6; n++) {
    const told = before("gate-2-hands", n), [now, ...then] = line(told.s).daemons[0]!.boards!, { ride: r, land: l } = blows(told.s, told.uid);
    expect([r > 0, l > 0, new Set([now, ...then]).size], `${n}`).toEqual([now === "ride", now === "land", 2]);
  }
});

// The owner, 21 December 2026: "Taking unavoidable T1 damage feels bad."
it("none of the bigger ones, no axe and no whip comes down on a fight's first turn", () => {
  for (const act of ACTS) for (const k of KINDS) for (const at of ["gate", "mark"]) {
    const { ride, lands, daemons } = line(tricksFor(unhurt(into(DEBTS[`${at}-${act}-${k}`]!(1))), [[1, "flip"]]));
    for (const end of [ride, ...lands]) expect([end.mark?.n ?? 0, ...Object.values(end.blows ?? {})].every((n) => n === 0), `${at} ${act} ${k}`).toBe(true);
    expect(daemons.every((d) => d.hits === 0)).toBe(true);
  }
});

it("a fight under a mark pays twice what it would, and as much as the map said", () => {
  for (const act of ACTS) {
    const before = DEBTS[`mark-${act}-grind`]!(1), id = keysOf(before).find((k) => k.startsWith("travel:"))!.slice("travel:".length), stop = (s: GameState) => observe(game, s).run.map!.stops.find((x) => x.id === id)!;
    const free = structuredClone(before);
    for (const d of debtRunIn(free.run).owed) (d.road as { marks: readonly string[] }).marks = [];
    const said = stop(before).pays!.goldRange!, once = stop(free).pays!.goldRange!;
    expect([said.min, said.max]).toEqual([once.min * 2, once.max * 2]);
    const fight = into(before), paid = wonHere(fight).run.gold - fight.run.gold;
    expect(paid >= said.min && paid <= said.max, `act ${act}: ${paid} of ${said.min} to ${said.max}`).toBe(true);
  }
});

it("he gets one turn before his trick counts, and LAND says so: the same line lands on his first turn and he stands, and on the next he goes home", () => {
  // Act 1's small ones are at it from turn 1; beside a boss he does nothing on turn 1, and has his turn on the second.
  for (const [door, line, first] of [["him-1-spin", ["spin", "spin", "spin", "spin"], 1], ["gate-1-spin", ["spin", "spin", "spin", "spin", "flip", "grind", "hands"], 2]] as const) {
    let s = edit(game, unhurt(into(DEBTS[door]!(1))), (es) => { lineIn(game, es.state).spot.trick = null; for (const e of es.enc.enemies) e.hp = 90_000; });
    const uid = debtIn(game, s).standing[0]!.uid, his = (x: GameState): number => debtIn(game, x).standing.length, tricks = line.map((k) => [1, k] as const);
    for (let turn = 1; turn <= first + 1; turn++) {
      const held = tricksFor(unhurt(s), tricks), says = viewOf(held).lands.find((l) => l.foe === uid)!.words, counts = turn > first;
      expect([/home yet/.test(says), / (goes|go) home\./.test(says)], `${door}, turn ${turn}: ${says}`).toEqual([!counts, counts]);
      const landed = endTurn(game, held, `land:${uid}`).state;
      expect(his(landed), `${door}, turn ${turn}`).toBe(his(s) - (counts ? 1 : 0));
      s = landed;
    }
  }
});

// Regression (counted, 2027-01-01): the next came as the room was cleared, so she left two of his people there with 2 and 3 health and built up her
// line behind her Block: nearly half of his fights in Act 2 went on past nine turns.
it("in his own fight the next steps in as every second turn ends, whoever still stands: so nobody sits his people out, and the button says it", () => {
  for (const act of [2, 3] as const) for (const god of KINDS) {
    let s = withHealth(into(DEBTS[`him-${act}-${god}`]!(1)), 90_000);
    const came: number[] = [];
    for (let turn = 1; turn <= 5; turn++) {
      const left = (x: GameState): number => x.screen.screen === "encounter" ? x.screen.enc.waves.filter((w) => w.came === 0).length : 0, before = left(s), says = viewOf(unhurt(s)).ride.words;
      const after = endTurn(game, unhurt(s), "ride").state;
      if (left(after) < before) came.push(turn);
      expect(/the next steps? in and hits? you for/i.test(says), `act ${act}, ${god}, turn ${turn}: ${says}`).toBe(left(after) < before);
      s = after;
    }
    expect(came, `act ${act}, ${god}`).toEqual(act === 2 ? [2] : [2, 4]);
  }
});

it("Good Boy bites for a landing on him and for none on another that runs on to him", () => {
  let s = into(DEBTS["him-2-grind"]!(1));
  // He steps in as turn 2 ends, and under Loophole sits out the next.
  for (let turn = 1; turn <= 3; turn++) s = endTurn(game, unhurt(s), "ride").state;
  const [weepers, dog] = ["weeper", "good_boy"].map((k) => standing(s).find((e) => e.enemy === k)!.uid), by = (on: number, n: number) => viewOf(tricksFor(unhurt(s), [[n, "flip"]])).lands.find((l) => l.foe === on)!;
  const runsOn = by(weepers!, 300), onHim = by(dog!, 20);
  expect([runsOn.landing.fells, runsOn.blows?.[dog!], (onHim.blows?.[dog!] ?? 0) > 0]).toEqual([[weepers], 0, true]);
  // It did reach him.
  const after = endTurn(game, tricksFor(unhurt(s), [[300, "flip"]]), `land:${weepers}`).state;
  expect(standing(after).find((e) => e.uid === dog)!.hp).toBeLessThan(standing(s).find((e) => e.uid === dog)!.hp);
});

it("Old Bellyful never swallows a landing that would fell him", () => {
  for (const door of ["him-3-grind", "gate-2-grind"]) {
    const at = withHealth(into(DEBTS[door]!(1)), 90_000);
    // At his own stop he comes last, as turn 4 ends.
    let s = at;
    for (let i = 0; i < 6 && debtIn(game, s).standing.every((x) => x.size !== "great"); i++) s = endTurn(game, unhurt(s), "ride").state;
    const him = debtIn(game, s).standing.find((x) => x.size === "great")!.uid, left = edit(game, unhurt(s), (es) => { lineIn(game, es.state).spot.trick = null; for (const e of es.enc.enemies) if ((e.uid as number) === him) e.hp = 40; });
    const lands = (n: number) => viewOf(tricksFor(left, [[n, "flip"]])).lands.find((l) => l.foe === him)!.landing;
    expect([lands(10).fells.includes(him as never), lands(60).fells.includes(him as never)], door).toEqual([false, true]);
  }
});

it("each blessing she holds makes the next daemon bigger: he is what the offer said of him, twice himself with four held in health and in every blow her Block can stop, in no other, and his people before him are as ever", () => {
  const t = debtTuning(game), withHeld = (s: GameState, held: number): GameState => { const x = structuredClone(s); for (const d of debtRunIn(x.run).owed) (d as { held?: number }).held = held; return x; };
  // What stands there for the debt, lot after lot: who, his health, and the blow of his that is not hung on what she does.
  const stand = (door: GameState) => {
    const seen: { readonly key: string; readonly hp: number; readonly each: number }[] = [];
    let s = into(door);
    for (let i = 0; i < 6 && s.screen.screen === "encounter"; i++) {
      const deeds = viewOf(s).daemons, foes = standing(s);
      for (const x of debtIn(game, s).standing) if (x.debt > 0 && !seen.some((y) => y.key === foes.find((e) => e.uid === x.uid)!.enemy)) { const e = foes.find((y) => y.uid === x.uid)!; seen.push({ key: e.enemy, hp: e.hp, each: deeds.find((d) => d.uid === x.uid)!.each }); }
      if (debtIn(game, s).here!.is === "gate") break;
      s = endTurn(game, tricksFor(unhurt(s), [[1_000_000, "flip"]]), `land:${foes[0]!.uid}`).state;
    }
    return seen;
  };
  for (const act of ACTS) for (const god of KINDS) for (const [door, where] of [["him", "road"], ["gate", "gate"]] as const) {
    const at = DEBTS[`${door}-${act}-${god}`]!(1), none = stand(withHeld(at, 0)), four = stand(withHeld(at, 4)), said = comerAt(t, god, act, where, at.run.difficulty === "hard", 4), name = `${door}, act ${act}, ${god}`;
    const he = (xs: typeof none) => xs.find((x) => x.key === said.key)!;
    expect([he(four).hp, he(four).hp], name).toEqual([said.hp, he(none).hp * 2]);
    // Regular's half of a blow is rounded, so twice it may be one off.
    expect(Math.abs(he(four).each - he(none).each * (PAST.has(said.key) ? 1 : 2)), name).toBeLessThanOrEqual(PAST.has(said.key) ? 0 : 1);
    expect(said.blow === comerAt(t, god, act, where, at.run.difficulty === "hard").blow, name).toBe(PAST.has(said.key));
    const people = (xs: typeof none) => xs.slice(0, xs.findIndex((x) => x.key === said.key));
    expect(people(four), name).toEqual(people(none));
  }
  // What the offer shows is what taking it then owes, by what she holds there.
  const offer = DEBTS["offer-2"]!(1), price = giftPrice(game, offer.run, "spin"), took = stepped(offer, keysOf(offer).find((k) => k.startsWith("mech:debt:take:"))!);
  expect([price.held, debtRunIn(took.run).owed.at(-1)!.held]).toEqual([debtRunIn(offer.run).blessings.length, debtRunIn(offer.run).blessings.length]);
});
