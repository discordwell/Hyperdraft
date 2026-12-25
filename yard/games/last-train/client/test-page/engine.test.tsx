// Last Train's client engine: a whole run played by the page's keys, and at every step the log the page plays leads from
// what it showed to what now is.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS } from "../../content/keys.ts";
import { winFight } from "../../test/helpers/chart-walk.ts";
import { between, inFight } from "../../test/helpers/road-stops.ts";
import { engine } from "../engine.tsx";
import type { LtEvent, LtState } from "../shape.tsx";
import { begun, dice, encOf, keysOf, rolled } from "./play.ts";

const events = (log: Log<LtEvent>): LtEvent[] => log.flatMap((x: LogEntry<LtEvent>): LtEvent[] => ("children" in x ? events(x.children) : [x]));

/** One step by key: the page's view folded through what it is shown of the step is the view of the state it comes to. */
function act(s: LtState, key: string, before = engine.observe(s)) {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state), shown = events(engine.shown(r.log, before, after));
  expect(engine.differ(shown.reduce((v, e) => engine.fold(v, e), engine.present(s)), engine.present(r.state)), key).toBeNull();
  return { state: r.state, before, after, log: r.log, shown };
}
const start = (n: number): LtState => engine.newRun({ seed: n, difficulty: "hard", variant: null }, engine.profiles.fresh);

describe("the page's train", () => {
  // A promise: a run is played to its end by the keys the page offers, and the same keys give the same run.
  it("goes where the run goes, from a new one on Hard to its end, and the same keys lead there again", () => {
    const from = seedsOf("dev", 1)[0]!, keys: string[] = [], roll = dice(from);
    let s = start(from), ended = false, laid = 0;
    while (!ended && keys.length < 1500) {
      const can = keysOf(s), fights = encOf(s) !== null, lays = can.filter((k) => k.startsWith("lay:")), plays = can.filter((k) => k.startsWith("play:"));
      const key = (fights ? [lays, lays, plays][roll(3)]![0] ?? plays[0] ?? can.find((k) => k.startsWith("endTurn:")) : can.find((k) => k.startsWith("takeCard:"))) ?? can[roll(can.length)]!;
      const a = act(s, key);
      keys.push(key);
      laid += key.startsWith("lay:") ? 1 : 0;
      s = a.state;
      ended = engine.ended(a.log) !== null;
    }
    expect([ended, keys.length > 40, laid > 5]).toEqual([true, true, true]);
    const again = keys.reduce((q, k) => { const r = engine.step(q, k as ActionKey); if (!r.ok) throw new Error(k); return r.state; }, start(from));
    expect(JSON.stringify(again)).toBe(JSON.stringify(s));
  }, 60_000);

  // 21 to 23 December, players: it came apart from the engine's by a Coupling Rod's swap, the boxcars a fight opens with, a foe thrown off, a train turned end for end.
  it("keeps to the engine's in every fight, whatever moves the carriages", () => {
    const told = new Set<string>();
    const plays = (s: LtState, roll: (n: number) => number): void => {
      for (let n = 0, o = engine.observe(s); n < 14 && encOf(s) !== null; n++) {
        const can = engine.legal(o).map((l) => String(l.key)).filter((k) => !k.startsWith("lift:")), some = can.filter((k) => !k.startsWith("endTurn:"));
        const a = act(s, n % 5 === 4 || some.length === 0 ? can.filter((k) => k.startsWith("endTurn:")).at(-1) ?? can[0]! : some[roll(some.length)]!, o);
        const [was, now] = [engine.present(s).cars, engine.present(a.state).cars];
        for (const e of a.shown) if (e.e === "mech") told.add(e.ev !== "closeUp" ? String(e.ev) : Object.entries(was).some(([k, uid]) => Number(k) > e.about!.block! + 1 && now[Number(k) - 1] === uid) ? "moved up" : "closed up");
        [s, o] = [a.state, a.after];
      }
    };
    for (const [i, key] of FIGHT_KEYS.entries()) plays(rolled(key, dice(31 * (i + 1)), i % 2 === 0 ? ["turnstile"] : ["swing_coupling"]), dice(i + 1));
    for (const [i, key] of (["a1_rustlers", "a1_gate", "a2_town"] as const).entries()) plays(begun(key, ["coupling_rod", "coupling_rod", "brace", "brace", "headbutt"], { fittings: ["turnstile"], hp: 200 }), dice(i + 7));
    // A run's own way into a fight, with boxcars on its rear.
    let s: LtState = { inner: between({ fittings: ["long_siding"] }), seam: [] };
    for (let n = 0; n < 12 && encOf(s) === null; n++) s = act(s, keysOf(s).find((k) => k.startsWith("travel:")) ?? keysOf(s).at(-1)!).state;
    expect(Object.keys(engine.present(s).cars)).toHaveLength(2);
    plays(s, dice(5));
    for (const key of ["a1_heelers", "a2_repo", "a2_committee"] as const) plays({ inner: inFight(between({ fittings: ["long_siding"] }), key), seam: [] }, dice(1));
    for (const what of ["swap", "off", "moved up"]) expect([...told], what).toContain(what);
  }, 60_000);
});

describe("what a step tells", () => {
  // 22 December, a player: a screen reader heard the whole scene between two acts the moment the first ended, before its first page.
  it("is not the scene of the act that follows, whose pages say it as they come", () => {
    const at = start(seedsOf("dev", 1)[0]!).inner, map = at.run.map!, boss = map.stops.find((x) => x.kind === LAST_STOP)!;
    const won: GameState = { ...at, run: { ...at.run, hp: 40, day: boss.row, map: { ...map, at: boss.id } }, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options: Object.keys(game.content.relics).slice(0, 2) as never }], later: [], followUps: [], bossClosed: true } as never };
    const a = act({ inner: won, seam: [] }, "leaveRelic");
    const told = engine.narrate(a.log, a.before, a.after).join(" "), lines = a.state.seam.flatMap((p) => p.lines.map((l) => l.says));
    expect([a.state.inner.run.act, lines.length > 1]).toEqual([2, true]);
    for (const l of lines) expect(told).not.toContain(l);
  });

  // 23 December, a stranger: the Hangman took her back carriage before stop 10, and no page said she had one fewer.
  it("is the carriage the Hangman takes, once, and it stands behind him until he is beaten", () => {
    let s: LtState = { inner: seedsOf("dev", 40).map((n) => start(n).inner).find((inner) => String(engine.observe({ inner, seam: [] }).bosses?.[0]) === "a1_hangman")!, seam: [] };
    let [took, cars, since] = [0, 0, 0];
    for (let n = 0; n < 400 && s.inner.run.act === 1 && since < 4; n++) {
      if (encOf(s) !== null) s = { ...s, inner: winFight(s.inner).state };
      if (took === 0) cars = engine.observe(s).road?.train.cars.length ?? cars;
      const keys = keysOf(s);
      s = act(s, keys.find((k) => /^(skip|leave)|:(pass|on)$/.test(k)) ?? keys.find((k) => k.startsWith("travel:")) ?? keys[0]!).state;
      took += s.did?.lost === true ? 1 : 0;
      since += took;
    }
    const { train } = engine.observe(s).road!;
    expect([took, train.hauled, train.cars.length]).toEqual([1, true, cars - 1]);
  });
});

// 22 December, the live build: a new build refused the run under way.
it("a save is known by the number the runs under way were kept by, which must not move", () => {
  expect(engine.schema).toBe(SCHEMA * 100 + 4);
});
