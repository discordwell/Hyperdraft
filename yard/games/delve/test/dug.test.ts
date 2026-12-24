// Her way through the run as the last page reads it (2026-12-23; mechanics/course/dug.ts), in runs the pack plays itself:
// every stop with her health in and out, whom she felled and what she took, the biggest Work, and what is left of all that
// for a run begun before the way was kept.
//
// The runs are played with every foe at 1 health, so the engine's quick player wins them in seconds.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { Dig } from "../mechanics/course/dug.ts";
import { digOf, dugHere } from "../mechanics/course/dug.ts";
import type { CourseRun } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";

const quick: Game = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) as Game["content"]["enemies"] } };

const press = (s: GameState, key: string): GameState => {
  const a = legalAction(quick, s, key);
  const r = a === null ? null : step(quick, s, a.action, { events: false });
  if (r === null || !r.ok) throw new Error(`${key} is not legal here`);
  return r.state;
};
const courseIn = (s: GameState): CourseRun => s.run.mech![COURSE] as unknown as CourseRun;
/** The run as a build from before the way was kept would have saved it. */
function older(s: GameState): GameState {
  const out = cloneState(s), { dug: _dug, ...rest } = courseIn(out);
  out.run.mech = { ...out.run.mech, [COURSE]: rest as unknown as Json };
  return out;
}

/** A whole run, state by state; `nights` says how each night of it is spent, in order. */
function played(n: number, nights: readonly RegExp[] = []): readonly GameState[] {
  const bot = makeBot(quick, { bot: "t2", t2: { beam: 2, maxNodes: 6 } });
  const all = [newRun(quick, { seed: seed(n), difficulty: "regular" })];
  let night = 0;
  for (let i = 0; i < 4000 && all.at(-1)!.screen.screen !== "over"; i++) {
    const s = all.at(-1)!, seen = observe(quick, s);
    const wish = nights[night], spend = wish === undefined ? undefined : seen.legal.find((l) => wish.test(l.key));
    if (spend !== undefined) night++;
    const free = seen.legal.filter((l) => l.action.t !== "mech");
    all.push(press(s, spend?.key ?? bot.decide(free.length === 0 ? seen : { ...seen, legal: free }, publicModel(quick, s)).key));
  }
  expect(all.at(-1)!.screen.screen).toBe("over");
  return all;
}

const run = played(1, [/^mech:course:sit:/, /^mech:course:burn:/, /^offDuty:rest/]);
const end = run.at(-1)!;
const dig = digOf(quick, end.run);

/** The run lost in the first fight of an act: she has 1 health, her foes their own, and she lays nothing. */
function lostIn(act: number): GameState {
  const from = run.find((s) => s.run.act === act && s.screen.screen === "encounter")!;
  let s = cloneState(from);
  s.run.hp = 1;
  for (let i = 0; i < 40 && s.screen.screen === "encounter"; i++) {
    const r = step(quick, s, { t: "endTurn", payload: "" } as never, { events: false });
    if (!r.ok) throw new Error(r.rejected.reason);
    s = r.state;
  }
  expect(s.screen).toMatchObject({ screen: "over", result: "lost" });
  return s;
}

describe("the way through the run", () => {
  it("holds every stop of every act once, in order, with its kind on the map", () => {
    expect(end.screen).toMatchObject({ screen: "over", result: "won" });
    expect(dig.stops.map((s) => [s.act, s.row])).toEqual([1, 2, 3].flatMap((act) => [0, 1, 2, 3, 4, 5, 6].map((row) => [act, row])));
    for (const s of run) {
      const map = s.run.map, at = map?.stops.find((x) => x.id === map.at);
      if (at !== undefined) expect(dig.stops.find((x) => x.act === map!.act && x.row === at.row)?.kind).toBe(at.kind);
    }
    expect(dig.ahead).toEqual([]);
  });

  it("holds a fight's foes and turns, and her health as she came and as it ended", () => {
    const fights = dig.stops.filter((s) => s.case !== undefined);
    expect(fights.map((s) => s.case)).toEqual(end.run.closed);
    for (const f of fights) {
      expect(f.felled!.length).toBeGreaterThan(0);
      expect(f.stood).toBeUndefined();
      expect(f.turns).toBeGreaterThan(0);
      const first = run.find((s) => s.run.act === f.act && s.screen.screen === "encounter" && s.screen.enc.caseId === f.case)!;
      expect(f.came).toBeGreaterThanOrEqual(first.run.hp);
      expect(f.left).toBeLessThanOrEqual(f.came! + 30);
    }
  });

  it("holds each keepsake at the one stop she took it from", () => {
    const got = dig.stops.flatMap((s) => s.got ?? []);
    expect(got.length).toBeGreaterThan(0);
    expect([...got].sort()).toEqual([...new Set(got)].sort());
    for (const id of end.run.relics) if (!run[0]!.run.relics.includes(id)) expect(got).toContain(id);
  });

  it("says how each night was spent", () => {
    expect(dig.stops.filter((s) => s.kind === "bunk").slice(0, 3).map((s) => s.did ?? "sleep")).toEqual(["sit", "burn", "sleep"]);
  });

  it("holds the most health one Work took from foes, and never less later on", () => {
    let most = 0;
    for (const s of run) {
      const best = digOf(quick, s.run).best ?? 0;
      expect(best).toBeGreaterThanOrEqual(most);
      most = best;
    }
    expect(most).toBeGreaterThan(0);
    expect(dig.best).toBe(most);
  });

  it("holds, on the act's map, the stops she has made of that act, and what the night just spent was spent on", () => {
    let nights = 0;
    for (const [i, s] of run.entries()) {
      if (s.screen.screen !== "board") continue;
      const map = s.run.map!, here = dugHere(quick, s.run), taken = map.stops.filter((x) => map.taken.includes(x.id));
      expect(here.map((x) => [x.act, x.row, x.kind])).toEqual(taken.map((x) => [map.act, x.row, x.kind]).sort((a, b) => (a[1] as number) - (b[1] as number)));
      const last = here.at(-1), before = run[i - 1]!;
      if (last?.kind !== "bunk" || before.screen.screen !== "board" || before.run.map!.at !== map.at) continue;
      nights++;
      expect(last.did).toBe(dig.stops.find((x) => x.act === last.act && x.row === last.row)!.did);
    }
    expect(nights).toBeGreaterThan(0);
  });

  it("knows in a fight who stands and whom she has felled, and has them all felled once it is won", () => {
    let mid = 0;
    for (const [i, s] of run.entries()) {
      if (s.screen.screen !== "encounter") continue;
      const { enc } = s.screen, here = dugHere(quick, s.run, enc).at(-1)!, up = enc.enemies.map((e) => e.enemy);
      expect(here.stood).toEqual(up);
      if (here.felled !== undefined) mid++;
      const then = run[i + 1]!;
      if (then.screen.screen === "reward") expect(dugHere(quick, then.run).at(-1)).toMatchObject({ row: here.row, felled: expect.arrayContaining([...up]) });
      expect(dugHere(quick, older(s).run, enc).at(-1)).toMatchObject({ row: here.row, case: enc.caseId, stood: up });
    }
    expect(mid).toBeGreaterThan(0);
  });

  it("ends a lost run in the fight she fell in, with who stood over her, and knows what waited below", () => {
    const lost = digOf(quick, lostIn(1).run), last = lost.stops.at(-1)!;
    expect([last.act, last.row, last.left]).toEqual([1, 0, 0]);
    expect(last.stood!.length).toBeGreaterThan(0);
    expect(lost.ahead.map((s) => [s.act, s.row])).toEqual([...[1, 2, 3, 4, 5, 6].map((row) => [1, row]), ...[2, 3].flatMap((act) => [0, 1, 2, 3, 4, 5, 6].map((row) => [act, row]))]);
    for (const s of lost.ahead) expect(s.kind === "bunk" || s.kind === "bench" || s.kind === "door" || s.foes.length > 0).toBe(true);
  });
});

describe("a run begun before the way was kept", () => {
  it("goes on, and holds its way from there", () => {
    const from = run.findIndex((s) => s.run.act === 2 && s.screen.screen === "board");
    const bot = makeBot(quick, { bot: "t2", t2: { beam: 2, maxNodes: 6 } });
    let s = older(run[from]!);
    for (let i = 0; i < 4000 && s.screen.screen !== "over"; i++) s = press(s, bot.decide(observe(quick, s), publicModel(quick, s)).key);
    const seen = digOf(quick, s.run), of = (d: Dig, act: number) => d.stops.filter((x) => x.act === act);
    for (const act of [2, 3]) expect(of(seen, act).map((x) => [x.row, x.kind])).toEqual(of(dig, act).map((x) => [x.row, x.kind]));
    expect(seen.stops.at(-1)!.came).toBeGreaterThan(0);
    // Of the act before, all but the trader's stops, each on a row of its own.
    expect(of(seen, 1)).toHaveLength(of(dig, 1).filter((x) => x.kind !== "door").length);
    expect(new Set(of(seen, 1).map((x) => x.row)).size).toBe(of(seen, 1).length);
  });

  it("shows the fights it has won and the map it stands on, and no health it was not told", () => {
    const seen = digOf(quick, older(end).run);
    expect(seen.best).toBeNull();
    expect(new Set(seen.stops.flatMap((s) => s.case ?? []))).toEqual(new Set(end.run.closed));
    expect(new Set(seen.stops.map((s) => `${s.act}.${s.row}`)).size).toBe(seen.stops.length);
    for (const s of seen.stops) expect([s.came, s.left, s.got]).toEqual([undefined, undefined, undefined]);
    // The act it stands in is known whole, by its map.
    expect(seen.stops.filter((s) => s.act === 3).map((s) => s.kind)).toEqual(dig.stops.filter((s) => s.act === 3).map((s) => s.kind));
  });

  it("lost, ends in the fight she fell in", () => {
    const lost = lostIn(2), seen = digOf(quick, older(lost).run).stops.at(-1)!;
    expect([seen.act, seen.row, seen.left, seen.case]).toEqual([2, 0, 0, lost.run.lastEncounter!.case]);
  });
});
