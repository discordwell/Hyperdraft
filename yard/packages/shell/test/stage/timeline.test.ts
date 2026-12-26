// The replay: a step's shown log, folded event by event as each cue starts and delivered on the page's clock. What it shows ends on what the
// engine says, however it is hurried.

import { expect, it } from "vitest";
import type { CueTable, Delivered, Log, Speed } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import { LAST_BLOW_HOLD_MS, createReplayer, layoutReplay } from "../../src/stage/timeline.ts";
import type { FxEvent, FxShape, FxView } from "./fixture.ts";
import { act, fixtureCues, fixtureEngine, fold, view } from "./fixture.ts";

const V = view([{ id: "e1" }, { id: "e2", weight: "heavy" }]);
const flat = (l: Log<FxEvent>): FxEvent[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
const endOf = (log: Log<FxEvent>): FxView => flat(log).reduce(fold, V);
const TURN: Log<FxEvent> = [...act("e1", "hero", { hits: 3, amount: 2 }), { e: "enter", who: "e3", from: "right" }, ...act("e2", "hero", { amount: 9 }), { e: "fall", who: "e1", how: "fall" }];

function make(o: { readonly motion?: "full" | "reduced"; readonly strict?: boolean; readonly cues?: CueTable<FxShape>; readonly held?: (due?: boolean) => boolean } = {}) {
  const clock = new ManualClock(), got: Delivered<FxEvent>[] = [], settled: { readonly foldOk: boolean }[] = [];
  const r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: o.cues ?? fixtureCues, obs: () => V, motion: () => o.motion ?? "full", strict: o.strict ?? true, ...(o.held === undefined ? {} : { held: o.held }) });
  r.reset(V);
  r.subscribe((d) => got.push(d));
  r.onSettle((s) => settled.push(s));
  const until = (over: () => boolean = () => !r.busy()): void => {
    for (let i = 0; i < 2000 && !over(); i++) clock.advance(16);
  };
  return { clock, r, got, settled, until };
}

it("a turn is told once from its first word to its last, and ends on the engine's view: at every speed, with motion off, skipped, or cut short by the next", () => {
  const all = make();
  all.r.play({ shown: TURN, expected: endOf(TURN), kind: "other", panels: [] });
  expect(all.r.view().hp["hero"], "nothing is told ahead").toBe(20);
  all.until(() => all.got.some((d) => d.beats.some((b) => b.beat === "hit")));
  expect(all.r.view().hp["hero"], "each number as its blow lands").toBe(18);
  all.until();
  const told = all.got.map((d) => d.cue);
  type Made = ReturnType<typeof make>;
  const ways: readonly { readonly name: string; readonly before?: (m: Made) => void; readonly during?: (m: Made) => void }[] = [
    { name: "Fast", before: (m) => m.r.setSpeed("fast") },
    { name: "Instant", before: (m) => m.r.setSpeed("instant") },
    { name: "one press", during: (m) => m.r.skip() },
    { name: "two presses", during: (m) => (m.r.skip(), m.r.skip()) },
    { name: "the next step", during: (m) => m.r.play({ shown: [], expected: endOf(TURN), kind: "own", panels: [] }) },
  ];
  for (const { name, before, during } of ways) for (const motion of ["full", "reduced"] as const) {
    const m = make({ motion });
    before?.(m);
    m.r.play({ shown: TURN, expected: endOf(TURN), kind: "other", panels: [] });
    m.clock.advance(200);
    during?.(m);
    m.until();
    expect([m.r.busy(), m.r.view(), m.settled.every((s) => s.foldOk)], `${name}, ${motion}`).toEqual([false, endOf(TURN), true]);
    expect(m.got.map((d) => d.cue), `${name}, ${motion}`).toEqual(told);
  }
});

it("a turn that was told otherwise than the engine has it ends on the engine's view all the same, and is an error where one looks for it", () => {
  const other = { ...endOf(TURN), hp: { hero: 1 } }, m = make({ strict: false });
  m.r.play({ shown: TURN, expected: other, kind: "other", panels: [] });
  m.until();
  expect([m.r.view(), m.settled.map((s) => s.foldOk), m.r.errors.length]).toEqual([other, [false], 1]);
  const strict = make();
  strict.r.setSpeed("instant");
  expect(() => strict.r.play({ shown: TURN, expected: other, kind: "other", panels: [] })).toThrow(/mismatch/);
});

const lay = (log: Log<FxEvent>, level: "off" | "light" | "lively", cues = fixtureCues) => layoutReplay<FxShape>(V, { shown: log, panels: [] }, { engine: fixtureEngine, cues, obs: V, timing: { level, reach: () => 0 } }, "normal").cues;

// Regression (2026-12-11): with motion off a won fight turned to its reward in under 26 ms after its last blow.
it("the last blow of a fight is seen before the page turns, with motion off too", () => {
  for (const level of ["off", "light", "lively"] as const) {
    const cues = lay([...act("hero", "e1"), { e: "won" }], level), at = (beat: string) => cues.find((c) => c.beats.some((b) => b.beat === beat))!;
    expect(at("cut").at - at("hit").at - at("hit").dur, level).toBeGreaterThanOrEqual(LAST_BLOW_HOLD_MS[level]);
  }
});

// Last Train's lead, 2026-12-23: a control of its own moves by the page's clock, and at Fast what the move sets off came before it was over.
it("a pause that goes by the page's own clock is as long at Fast, and any other is shorter", () => {
  const total = (speed: Speed, real: boolean): number =>
    layoutReplay<FxShape>(V, { shown: [{ e: "won" }], panels: [] }, { engine: fixtureEngine, cues: { ...fixtureCues, beats: () => [{ beat: "hold", ms: 300, ...(real ? { real } : {}) }] }, obs: V, timing: { level: "light", reach: () => 0 } }, speed).total;
  expect(total("fast", true)).toBe(total("normal", true));
  expect(total("fast", false)).toBeLessThan(total("normal", false));
});

// Regression (2026-12-24): of a foe that throws and then steps in to strike the last thing thrown was counted among the blows of the attack
// that began as it landed.
it("each of two attacks is told its own blows, where the second begins as the last blow of the first lands", () => {
  const log = act("e1", "hero", { hits: 3 }), second = flat(log).filter((x) => x.e === "hurt")[1];
  const cues = lay(log, "light", {
    ...fixtureCues,
    beats: (cue, at) => [...fixtureCues.beats(cue, at).map((b) => (b.beat === "attack" ? { ...b, hits: 2 } : b)), ...(cue.t === "event" && cue.event === second ? [{ beat: "attack", who: "e1", at: ["hero"], hits: 1, swing: "blow", weight: "medium" } as const] : [])],
  });
  const lands = cues.filter((c) => c.beats.some((b) => b.beat === "hit")).map((c) => c.at);
  expect(cues.flatMap((c) => (c.beats.some((b) => b.beat === "attack") ? [c.blows?.["e1"]?.map((b) => b.at)] : []))).toEqual([lands.slice(0, 2), lands.slice(2)]);
});

// Regression (2026-12-24): of a fight that is paid on its own page the board was folded past its end, and nobody stood on it.
it.each<FxEvent>([{ e: "won" }, { e: "hp", who: "e1", hp: 0 }])("a page that stays as the fight is won keeps the board as it was before that", (over) => {
  const m = make(), fight = act("hero", "e1"), log: Log<FxEvent> = [...fight, over, { e: "hp", who: "hero", hp: 1 }];
  m.r.play({ shown: log, expected: endOf(log), kind: "own", panels: [], stays: (e) => e === over });
  m.until();
  expect([m.r.view(), m.settled.map((s) => s.foldOk)]).toEqual([endOf(fight), [true]]);
});

it("a press during a count goes straight to what it leads up to, and plays that at its own pace", () => {
  const m = make(), blow = act("e1", "hero");
  m.r.play({ shown: [{ e: "count", ms: 2000, over: true }, ...blow], expected: endOf(blow), kind: "other", panels: [] });
  m.clock.advance(100);
  m.r.skip();
  m.clock.advance(10);
  expect(m.r.progress()).toMatchObject({ t: 2010, factor: 1 });
});

// Regressions (2026-12-21 to 23): behind a card that stood over the page the last boss had lost a fifth of his health before he was seen; at
// motion off a replay was over where the page still waited; and a page opened on a drawing whose picture was still on its way.
it.each([["full", 0], ["full", 3], ["reduced", 0]] as const)("while the page waits nothing goes on behind it, by %s motion and after %i presses, and then all of it does", (motion, presses) => {
  let here = false;
  const log: Log<FxEvent> = [{ e: "count", ms: 200 }, { e: "hp", who: "e1", hp: 14 }, { e: "hp", who: "hero", hp: 9 }];
  const turns: CueTable<FxShape> = { ...fixtureCues, beats: (c, at) => (c.t === "event" && c.event.e === "hp" && c.event.who === "e1" ? [{ beat: "cut" }] : fixtureCues.beats(c, at)) };
  for (const next of [true, false]) {
    here = false;
    // It waits before the page's turn, or on the page it turned to.
    const m = make({ motion, cues: turns, held: (due) => !here && (next ? due === true : m.r.view().hp["e1"] === 14) });
    m.r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    for (let i = 0; i < presses; i++) m.r.skip();
    m.until();
    expect([m.r.busy(), m.r.view().hp["e1"], m.r.view().hp["hero"]]).toEqual([true, next ? 20 : 14, 20]);
    here = true;
    m.until();
    expect([m.r.busy(), m.r.view()]).toEqual([false, endOf(log)]);
  }
});
