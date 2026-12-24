// The replay: a step's shown log laid out by its beats, folded event by event as each cue starts, delivered on the
// page's clock, skipped, finished, and checked against the new state's view at its end. Nothing here reads a game's
// event kinds: the fixture's cue table says what each cue means, and the shell times that.

import { describe, expect, it } from "vitest";
import type { Beat, Delivered, Log, Pressed } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import { APART_MS, PRESS_LEAD_MS, READ_DIGIT_MS, READ_MS, RETURN_MS, STAMP, cueTiming, readMs } from "../../src/stage/timing.ts";
import { LAST_BLOW_HOLD_MS, createReplayer, layoutReplay } from "../../src/stage/timeline.ts";
import { ACT_LEAD, windowPause } from "../../src/stage/weight.ts";
import type { FxEvent, FxShape, FxView } from "./fixture.ts";
import { act, fixtureCues, fixtureEngine, fold, view } from "./fixture.ts";

const CAST = [{ id: "e1" }, { id: "e2", weight: "heavy" as const }];
const V = view(CAST);

const lay = (log: Log<FxEvent>, o: { readonly level?: "off" | "light" | "lively"; readonly reach?: number; readonly speed?: "normal" | "fast" | "instant"; readonly panels?: readonly string[] } = {}) =>
  layoutReplay<FxShape>(V, { shown: log, panels: o.panels ?? [] }, { engine: fixtureEngine, cues: fixtureCues, obs: V, timing: { level: o.level ?? "light", reach: () => o.reach ?? 0 } }, o.speed ?? "normal");

const endOf = (log: Log<FxEvent>): FxView => {
  const flat = (l: Log<FxEvent>): FxEvent[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
  return flat(log).reduce(fold, V);
};

describe("the last blow of a fight (ask T7-last-blow-hold)", () => {
  // The third game's won fight turned to its reward in under 26 ms after its last blow at motion off.
  it("holds the page with the blow folded in for a beat before the cut, at every motion level, off among them", () => {
    for (const level of ["off", "light", "lively"] as const) {
      const log: Log<FxEvent> = [...act("hero", "e1", { amount: 6 }), { e: "won" } as FxEvent];
      const { cues } = lay(log, { level });
      const hit = cues.find((c) => c.beats.some((b) => b.beat === "hit"))!;
      const cut = cues.find((c) => c.beats.some((b) => b.beat === "cut"))!;
      expect(cut.at - (hit.at + hit.dur), level).toBeGreaterThanOrEqual(LAST_BLOW_HOLD_MS[level]);
    }
  });

  // 2026-12-23: a game that shows the last foe lie there for its own while had the beat above added to it.
  it("adds nothing to the hold a game puts after its last blow itself", () => {
    const { cues } = lay([...act("hero", "e1", { amount: 6 }), { e: "count", ms: 120 }, { e: "won" }] as Log<FxEvent>);
    const held = cues.find((c) => c.beats.some((b) => b.beat === "hold"))!;
    expect(cues.find((c) => c.beats.some((b) => b.beat === "cut"))!.at).toBe(held.at + held.dur);
  });

  it("holds nothing before a cut that follows no blow", () => {
    const { cues } = lay([{ e: "won" } as FxEvent], { level: "off" });
    expect(cues.find((c) => c.beats.some((b) => b.beat === "cut"))!.at).toBe(0);
  });
});

describe("the layout", () => {
  it("starts a cue nothing shows with the cue before it, so a number lands on the blow's frame", () => {
    const { cues } = lay(act("e1", "hero", { amount: 6 }));
    const hit = cues.find((c) => c.beats.some((b) => b.beat === "hit"))!;
    const hp = cues.find((c) => c.cue.t === "event" && c.cue.event.e === "hp")!;
    expect(hp.at).toBe(hit.at);
    expect(hp.beats).toEqual([]);
    // The hp's fold lands with it: the view the hit's cue was delivered with is the hit's, the hp's has the new health.
    expect(hp.view.hp["hero"]).toBe(14);
  });

  it("lays every cue where it stood when the cue table asks for sounds beside or in place of its beats", () => {
    const log = [...act("e1", "hero", { hits: 2, amount: 6 }), { e: "won" } as FxEvent];
    const heard: typeof fixtureCues = { ...fixtureCues, beats: (cue, at) => [...fixtureCues.beats(cue, at), { beat: "sound", sound: "any" }] };
    const laid = layoutReplay<FxShape>(V, { shown: log, panels: [] }, { engine: fixtureEngine, cues: heard, obs: V, timing: { level: "light", reach: () => 0 } }, "normal");
    const plain = lay(log);
    expect(laid.cues.map((c) => [c.at, c.dur])).toEqual(plain.cues.map((c) => [c.at, c.dur]));
    expect(laid.total).toBe(plain.total);
    expect(laid.cues.every((c) => c.beats.some((b) => b.beat === "sound"))).toBe(true);
  });

  it("begins what follows over a cue that says so, its block over with it and its striker on his way home; with motion off no sooner than the eye tells two apart", () => {
    const log = [...act("e1", "hero", { amount: 6 }), ...act("e2", "hero", { amount: 6 })];
    const told: typeof fixtureCues = { ...fixtureCues, beats: (cue, at) => fixtureCues.beats(cue, at).flatMap((b): readonly Beat[] => (b.beat === "hit" ? [b, { beat: "under", ms: 120 }] : [b])) };
    for (const level of ["light", "off"] as const) {
      const { cues } = layoutReplay<FxShape>(V, { shown: log, panels: [] }, { engine: fixtureEngine, cues: told, obs: V, timing: { level, reach: () => 0 } }, "normal");
      const hit = cues.find((c) => c.beats.some((b) => b.beat === "hit"))!;
      const next = cues.findLast((c) => c.beats.some((b) => b.beat === "turn"))!;
      expect([level, next.at - hit.at, hit.dur]).toEqual(level === "off" ? ["off", APART_MS, APART_MS] : ["light", 120, 120]);
    }
  });

  it("sends a hand off beside the blow it follows, a card each gap, and begins what comes next when both are done; with motion off after it, as without", () => {
    for (const n of [2, 6]) for (const level of ["light", "off"] as const) {
      const [turn] = act("e1", "hero", { amount: 6 }) as Extract<Log<FxEvent>[number], { readonly children: unknown }>[];
      const log = (cards: number): Log<FxEvent> => [{ ...turn!, children: [...turn!.children, ...Array.from({ length: cards }, (): FxEvent => ({ e: "brace", who: "hero", n: 1 }))] }, ...act("e2", "hero", { amount: 6 })];
      const told = (beside: boolean): typeof fixtureCues => ({ ...fixtureCues, beats: (cue, at) => fixtureCues.beats(cue, at).map((b): Beat => (b.beat === "guard" ? { beat: "card", uid: 1, from: "hand", to: "discard", behind: true, ...(beside ? { beside: 60 } : {}) } : b)) });
      const laid = (cards: number, beside: boolean) => layoutReplay<FxShape>(V, { shown: log(cards), panels: [] }, { engine: fixtureEngine, cues: told(beside), obs: V, timing: { level, reach: () => 0 } }, "normal").cues;
      const cues = laid(n, true), hit = cues.find((c) => c.beats.some((b) => b.beat === "hit"))!, next = (of: typeof cues) => of.findLast((c) => c.beats.some((b) => b.beat === "turn"))!.at;
      const out = cues.filter((c) => c.beats.some((b) => b.beat === "card")).map((c) => c.at - hit.at);
      if (level === "off") expect([out, next(cues)]).toEqual([laid(n, false).filter((c) => c.beats.some((b) => b.beat === "card")).map((c) => c.at - hit.at), next(laid(n, false))]);
      else expect([out, next(cues)]).toEqual([Array.from({ length: n }, (_, k) => 60 + 90 * k), Math.max(next(laid(0, false)), hit.at + 60 + 90 * n)]);
    }
  });

  // Regression (a foe that throws and then steps in to strike, 2026-12-24): the last thing it threw was counted among the
  // blows of the attack that began as it landed, so the first attack was told of one blow too few.
  it("tells each of two attacks its own blows where the second begins as the first's last blow lands", () => {
    const log = act("e1", "hero", { hits: 3, amount: 6 }), hits = log.flatMap((x) => ("children" in x ? x.children : [x])).filter((x) => !("children" in x) && x.e === "hurt");
    const twice: typeof fixtureCues = {
      ...fixtureCues,
      beats: (cue, at) => fixtureCues.beats(cue, at).map((b) => (b.beat === "attack" ? { ...b, hits: 2 } : b)).concat(cue.t === "event" && cue.event === hits[1] ? [{ beat: "attack", who: "e1", at: ["hero"], hits: 1, swing: "blow", weight: "medium" }] : []),
    };
    const { cues } = layoutReplay<FxShape>(V, { shown: log, panels: [] }, { engine: fixtureEngine, cues: twice, obs: V, timing: { level: "light", reach: () => 0 } }, "normal");
    expect(hits).toHaveLength(3);
    const lands = cues.filter((c) => c.beats.some((b) => b.beat === "hit")).map((c) => c.at);
    expect(cues.flatMap((c) => (c.beats.some((b) => b.beat === "attack") ? [c.blows?.["e1"]?.map((b) => b.at)] : []))).toEqual([lands.slice(0, 2), lands.slice(2)]);
  });

  it("lays an attack's wind-up by its weight and a step out where its blow cannot reach, and ends its cue on its first blow", () => {
    for (const [who, lead] of [["e1", ACT_LEAD.medium], ["e2", ACT_LEAD.heavy]] as const) {
      const near = lay(act(who, "hero"));
      const far = lay(act(who, "hero"), { reach: 210 });
      const at = (l: typeof near) => l.cues.find((c) => c.beats.some((b) => b.beat === "hit"))!.at - l.cues.find((c) => c.beats.some((b) => b.beat === "attack"))!.at;
      expect(at(near), who).toBe(lead);
      expect(at(far), who).toBe(lead + 210);
      // The attack's cue lasts until its first blow: the stage lands the blow on that frame.
      expect(far.cues.find((c) => c.beats.some((b) => b.beat === "attack"))!.dur, who).toBe(lead + 210);
    }
    // A shot, a throw and a sweep never step out.
    for (const swing of ["shot", "throw", "sweep"] as const) {
      const l = lay(act("e1", "hero", { swing }), { reach: 210 });
      expect(l.cues.find((c) => c.beats.some((b) => b.beat === "hit"))!.at, swing).toBe(ACT_LEAD.medium);
    }
  });

  it("ends an attack's cue on its first blow when something else comes between them", () => {
    const log: Log<FxEvent> = [{ block: "act", label: "e1", children: [{ e: "strike", who: "e1", at: ["hero"], hits: 1, swing: "blow" }, { e: "mark", who: "e1", glyph: "x", n: 1 }, { e: "hurt", who: "hero", amount: 4 }] }];
    const { cues } = lay(log);
    const attack = cues.find((c) => c.beats.some((b) => b.beat === "attack"))!;
    const hit = cues.find((c) => c.beats.some((b) => b.beat === "hit"))!;
    expect(hit.at - attack.at).toBe(ACT_LEAD.medium + STAMP.gap);
    expect(attack.dur).toBe(hit.at - attack.at);
  });

  it("holds the next cue for the attacker's walk home after its attack's last hit, and not between its hits", () => {
    const { cues } = lay([...act("e1", "hero", { hits: 2, amount: 6 }), ...act("e2", "hero")]);
    const hits = cues.filter((c) => c.beats.some((b) => b.beat === "hit"));
    const window = 220 + windowPause(6, "medium");
    expect(hits[1]!.at - hits[0]!.at).toBe(window);
    const next = cues.find((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.label === "e2")!;
    expect(next.at).toBe(hits[1]!.at + window + RETURN_MS);
  });

  // Regression (a player's look, 2026-12-22): a turn waited out a stamp's 460 ms for a status that went off, with nothing to see.
  it("gives a card and a status the time the game gives them, where it does", () => {
    const at = (level: "off" | "light", ...b: Parameters<typeof cueTiming>[0]) => cueTiming(b, { level, reach: () => 0 });
    const card = { beat: "card", uid: 1, from: "draw", to: "hand" } as const, status = { beat: "status", who: "e1", glyph: "x", delta: 1 } as const;
    expect(at("light", { ...card, ms: 120, gap: 30 })).toEqual({ dur: 120, gap: 30 });
    expect(at("light", { ...status, ms: 210 })).toEqual({ dur: 210, gap: 210 });
    // With the motion off a number stands as long as it takes to read, whatever the game says.
    expect(at("off", { ...status, ms: 210 })).toEqual(at("off", status));
    expect(at("off", { ...card, ms: 120, gap: 30 }).dur).toBe(0);
  });

  it("holds a turn for a status's stamp, and not for one that goes down", () => {
    const status = (delta: number) => cueTiming([{ beat: "status", who: "e1", glyph: "x", delta }], { level: "light", reach: () => 0 }).dur;
    expect(status(1)).toBe(STAMP.land + STAMP.hold + STAMP.drop);
    expect(status(-1)).toBeLessThan(120);
  });

  it("times a heavy blow's pause and a boss's fall longer only while the stage moves", () => {
    const heavy = (level: "off" | "light") => lay(act("e2", "hero", { amount: 6 }), { level }).cues.find((c) => c.beats.some((b) => b.beat === "hit"))!.dur;
    expect(heavy("light")).toBe(220 + windowPause(6, "heavy"));
    expect(heavy("light")).toBeGreaterThan(heavy("off"));
    const fall = (level: "off" | "light") => cueTiming([{ beat: "defeat", who: "e2", how: "fall", weight: "boss" }], { level, reach: () => 0 }).dur;
    expect(fall("light")).toBe(800);
    // A whole turn of heavies at off is as long as one of men, and longer at light.
    const turn = (level: "off" | "light") => lay([...act("e2", "hero"), ...act("e2", "hero")], { level, reach: 200 }).total;
    const men = lay([...act("e1", "hero"), ...act("e1", "hero")], { level: "off" }).total;
    expect(turn("off")).toBe(men);
    expect(turn("light")).toBeGreaterThan(men);
  });

  it("holds nothing up for a quick pose, at any motion level", () => {
    const pose = (quick?: boolean) => (level: "off" | "light" | "lively") => cueTiming([{ beat: "pose", who: "hero", pose: "guard", ...(quick === undefined ? {} : { quick }) }], { level, reach: () => 0 }).gap;
    for (const level of ["off", "light", "lively"] as const) expect(pose(true)(level), level).toBe(0);
    expect(pose()("light")).toBeGreaterThan(0);
    expect(pose(false)("light")).toBe(pose()("light"));
  });

  // The maintainer's ruling on ask T7-off-pace (2026-12-09): at OFF a Work of three cards held the page 5.1 s against
  // 6.1 at LIGHT, only stiller. With motion off a turn's replay is brisker: no wind-up lead and no hit stop, and each
  // hold only as long as its number needs to be read.
  it("plays a turn at off with no lead, no hit stop and no walk home, each number held as long as it takes to read", () => {
    const off = (b: Parameters<typeof cueTiming>[0][number]) => cueTiming([b], { level: "off", reach: () => 300 });
    expect(off({ beat: "attack", who: "e2", at: ["hero"], hits: 2, swing: "blow", weight: "boss" })).toEqual({ dur: 0, gap: 0 });
    expect(off({ beat: "hit", who: "hero", amount: 6, blocked: false, by: "boss" })).toEqual({ dur: READ_MS, gap: READ_MS });
    expect(off({ beat: "hit", who: "hero", amount: 14, blocked: false, by: "boss" }).dur).toBe(READ_MS + READ_DIGIT_MS);
    expect(off({ beat: "hit", who: "hero", amount: 14, blocked: true, by: null }).dur).toBe(READ_MS);
    expect(off({ beat: "guard", who: "hero", amount: 5 }).dur).toBe(READ_MS);
    expect(off({ beat: "status", who: "e1", glyph: "mark", delta: 2 })).toEqual({ dur: READ_MS, gap: READ_MS });
    expect(off({ beat: "arrive", who: "e3", from: "right" }).dur).toBe(READ_MS);
    for (const b of [{ beat: "turn", who: "e1" }, { beat: "defeat", who: "e1", how: "fall", weight: "boss" }, { beat: "pose", who: "hero", pose: "attack" }, { beat: "card", uid: 3, from: "hand", to: "discard" }, { beat: "cut" }] as const) expect(off(b), b.beat).toEqual({ dur: 0, gap: 0 });
    // A game's own hold is the game's.
    expect(off({ beat: "hold", ms: 180 }).dur).toBe(180);
    expect(readMs(-120)).toBe(READ_MS + 2 * READ_DIGIT_MS);
    // A blow's turn: at off its hits follow one on another, each as long as its number, and nobody walks home.
    const log = [...act("e1", "hero", { hits: 2, amount: 6 }), ...act("e2", "hero", { amount: 12 })];
    const hits = lay(log, { level: "off" }).cues.filter((c) => c.beats.some((b) => b.beat === "hit"));
    expect(hits.map((c) => c.at)).toEqual([0, READ_MS, 2 * READ_MS]);
    expect(lay(log, { level: "off" }).total).toBe(2 * READ_MS + READ_MS + READ_DIGIT_MS);
    expect(lay(log, { level: "light" }).total).toBeGreaterThan(1.5 * lay(log, { level: "off" }).total);
  });

  it("plays a panel before the events, for as long as its beats hold it", () => {
    const { cues } = lay(act("e1", "hero"), { panels: ["opening"] });
    expect(cues[0]!.cue).toMatchObject({ t: "panel", panel: "opening", edge: "start" });
    expect(cues[1]!.cue).toMatchObject({ t: "panel", edge: "end" });
    expect(cues[1]!.at).toBe(1000);
    expect(cues[2]!.at).toBe(1000);
  });

  it("halves every time at Fast and folds at once at Instant", () => {
    const normal = lay(act("e1", "hero"));
    const fast = lay(act("e1", "hero"), { speed: "fast" });
    expect(fast.total).toBe(normal.total / 2);
    expect(fast.cues.map((c) => c.at)).toEqual(normal.cues.map((c) => c.at / 2));
    expect(lay(act("e1", "hero"), { speed: "instant" }).total).toBe(0);
  });

  // Regression: at Fast a game's hold for its own control's move was half as long as the move, which goes by the page's
  // clock, so what the move sets off was seen and heard before it.
  it("keeps a hold of the page's own time as long at Fast, and halves any other", () => {
    const total = (real: boolean, speed: "normal" | "fast" | "instant") => {
      const cues: typeof fixtureCues = { ...fixtureCues, beats: () => [{ beat: "hold", ms: 185, ...(real ? { real } : {}) }] };
      return layoutReplay<FxShape>(V, { shown: [{ e: "won" } as FxEvent], panels: [] }, { engine: fixtureEngine, cues, obs: V, timing: { level: "light", reach: () => 0 } }, speed).total;
    };
    expect([total(true, "normal"), total(true, "fast"), total(true, "instant")]).toEqual([185, 185, 0]);
    expect([total(false, "normal"), total(false, "fast")]).toEqual([185, 92.5]);
  });
});

describe("the replayer", () => {
  const make = (strict = true) => {
    const clock = new ManualClock();
    const r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => "full", strict });
    r.reset(V);
    const got: Delivered<FxEvent>[] = [];
    r.subscribe((d) => got.push(d));
    const settled: { foldOk: boolean }[] = [];
    r.onSettle((s) => settled.push(s));
    return { clock, r, got, settled };
  };

  it("delivers each cue on the clock with its beats, folds as each starts, and settles on the expected view", () => {
    const { clock, r, got, settled } = make();
    const log = act("e1", "hero", { amount: 6 });
    r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    expect(r.busy()).toBe(true);
    expect(r.kind()).toBe("other");
    expect(got.map((d) => d.cue.t)).toEqual(["block", "event"]);
    expect(r.progress()).toEqual({ replay: 1, t: 0, factor: 1, total: lay(log).total });
    clock.advance(ACT_LEAD.medium);
    expect(got.some((d) => d.beats.some((b) => b.beat === "hit"))).toBe(true);
    expect(r.view().hp["hero"]).toBe(14);
    for (let i = 0; i < 100 && r.busy(); i++) clock.advance(16);
    expect(r.busy()).toBe(false);
    expect(r.progress()).toBeNull();
    expect(settled).toEqual([{ replay: 1, foldOk: true, mismatch: null }]);
    expect(got.every((d) => !d.snap)).toBe(true);
  });

  // Regression (2026-12-24): a game that pays a fight won on the fight's own page shows no cut as it ends, so the board that
  // was to stay was folded past the end, and nobody stood on it. Here the hero's guard is what comes after the fight.
  it.each([["turns the page", "won"], ["is told by nothing the page shows", "hp"]] as const)("ends a replay whose page stays before the event the fight is over by, where that %s", (_, by) => {
    const { clock, r, got, settled } = make();
    const over: FxEvent = by === "won" ? { e: "won" } : { e: "hp", who: "e1", hp: 0 };
    const log: Log<FxEvent> = [...act("hero", "e1", { amount: 6 }), over, { e: "hp", who: "hero", hp: 1 }];
    r.play({ shown: log, expected: endOf(log), kind: "own", panels: [], stays: (e) => e === over });
    for (let i = 0; i < 400 && r.busy(); i++) clock.advance(16);
    expect(settled).toEqual([{ replay: 1, foldOk: true, mismatch: null }]);
    expect(r.view()).toEqual(endOf(act("hero", "e1", { amount: 6 })));
    expect(got.some((d) => d.cue.t === "event" && d.cue.event === over)).toBe(false);
  });

  it("plays the rest at 4 times speed on a first skip and jumps to the end, as snaps, on a second", () => {
    const { clock, r, got } = make();
    const log = [...act("e1", "hero", { hits: 3 }), ...act("e2", "hero", { hits: 3 })];
    r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    clock.advance(20);
    r.skip();
    clock.advance(10);
    expect(r.progress()!.t).toBeCloseTo(20 + 40, 5);
    const before = got.length;
    r.skip();
    expect(r.busy()).toBe(false);
    expect(got.slice(before).length).toBeGreaterThan(0);
    expect(got.slice(before).every((d) => d.snap)).toBe(true);
    expect(r.view()).toEqual(endOf(log));
  });

  it("goes straight to what a count leads up to on a press during it, and plays that at its own speed", () => {
    const { clock, r } = make();
    const log: Log<FxEvent> = [{ e: "count", ms: 2000 }, ...act("e1", "hero")];
    r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    clock.advance(100);
    r.skip();
    clock.advance(10);
    expect(r.progress()!.t).toBeCloseTo(2000 - PRESS_LEAD_MS + 10, 5);
    // The count's lead is already under way: the next press is an ordinary skip.
    r.skip();
    clock.advance(10);
    expect(r.progress()!.t).toBeCloseTo(2000 - PRESS_LEAD_MS + 50, 5);
  });

  it("goes to the very end of a hold that says so, on a press during it", () => {
    const { clock, r } = make();
    const log: Log<FxEvent> = [{ e: "count", ms: 2000, over: true }, ...act("e1", "hero")];
    r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    clock.advance(100);
    r.skip();
    clock.advance(10);
    expect(r.progress()!.t).toBeCloseTo(2010, 5);
  });

  it("plays each stretch at the pace its cues ask, and what follows at its own, however late a frame comes", () => {
    const quick = act("e1", "hero", { hits: 2 });
    const log: Log<FxEvent> = [{ e: "pace", rate: 4 }, ...quick, { e: "pace", rate: 1 }, ...act("e2", "hero")];
    const { cues, total } = lay(log);
    // It takes no time itself: every cue stands where it would without it.
    expect(total).toBe(lay([...quick, ...act("e2", "hero")]).total);
    const steady = cues.findLast((c) => c.beats.some((b) => b.beat === "pace"))!.at;
    for (const frame of [16, 400]) {
      const { clock, r } = make();
      r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
      let ms = 0;
      while (r.progress()!.t < steady) {
        clock.advance(frame);
        ms += frame;
      }
      expect(r.progress()!.t, `a frame every ${frame} ms`).toBeCloseTo(steady + (ms - steady / 4), 5);
      clock.advance(10);
      expect(r.progress()!.t).toBeCloseTo(steady + (ms - steady / 4) + 10, 5);
    }
  });

  it("goes straight to a quick stretch's end on a press that ends it, and plays what follows at its own speed", () => {
    const { clock, r, got } = make();
    const log: Log<FxEvent> = [{ e: "pace", rate: 2, ends: true }, ...act("e1", "hero", { hits: 3 }), { e: "pace", rate: 4, ends: true }, ...act("e1", "hero", { hits: 3 }), { e: "pace", rate: 1 }, ...act("e2", "hero", { hits: 3 })];
    const steady = lay(log).cues.findLast((c) => c.beats.some((b) => b.beat === "pace"))!.at;
    r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    clock.advance(20);
    r.skip();
    clock.advance(10);
    expect(r.progress()!.t).toBeCloseTo(steady + 10, 5);
    expect(got.every((d) => !d.snap)).toBe(true);
    // The next press is an ordinary skip.
    r.skip();
    clock.advance(10);
    expect(r.progress()!.t).toBeCloseTo(steady + 50, 5);
  });

  // What a press does to the clock is told to what goes by a clock of its own: a sound laid ahead of its cue.
  it("says how much a press passed over, or how much quicker the rest goes by, and names the cues passed over", () => {
    const { clock, r, got } = make();
    const told: Pressed[] = [];
    r.onPress!((p) => told.push(p));
    const log: Log<FxEvent> = [{ e: "count", ms: 1000 }, { e: "pace", rate: 2, ends: true }, ...act("e1", "hero", { hits: 3 }), { e: "pace", rate: 1 }, ...act("e2", "hero")];
    const { cues } = lay(log);
    const [quick, steady] = cues.filter((c) => c.beats.some((b) => b.beat === "pace")).map((c) => c.at);
    r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    clock.advance(100);
    r.skip();
    expect(told).toEqual([{ replay: 1, over: 900 - PRESS_LEAD_MS, by: 1 }]);
    clock.advance(PRESS_LEAD_MS + 10);
    // In the quick stretch, 20 ms of it on: the rest of it would have taken half its length.
    r.skip();
    expect(told[1]).toEqual({ replay: 1, over: (steady! - quick! - 20) / 2, by: 1 });
    clock.advance(1);
    expect(got.filter((d) => d.passed === true).map((d) => d.at)).toEqual(cues.filter((c) => c.at > quick! + 20 && c.at < steady!).map((c) => c.at));
    r.skip();
    expect(told[2]).toEqual({ replay: 1, over: 0, by: 4 });
  });

  it("folds at once at Instant, every cue a snap", () => {
    const { r, got } = make();
    r.setSpeed("instant");
    const log = act("e1", "hero");
    r.play({ shown: log, expected: endOf(log), kind: "own", panels: [] });
    expect(r.busy()).toBe(false);
    expect(got.length).toBeGreaterThan(0);
    expect(got.every((d) => d.snap)).toBe(true);
  });

  it("checks the fold at the end: a mismatch throws in strict mode, else is counted and the expected view shown", () => {
    const strict = make(true);
    const log = act("e1", "hero", { amount: 6 });
    const wrong = { ...endOf(log), hp: { ...endOf(log).hp, hero: 1 } };
    strict.r.setSpeed("instant");
    expect(() => strict.r.play({ shown: log, expected: wrong, kind: "other", panels: [] })).toThrow(/fold mismatch after replay 1/);
    const loose = make(false);
    loose.r.setSpeed("instant");
    loose.r.play({ shown: log, expected: wrong, kind: "other", panels: [] });
    expect(loose.r.errors).toHaveLength(1);
    expect(loose.settled).toEqual([{ replay: 1, foldOk: false, mismatch: expect.any(String) }]);
    expect(loose.r.view()).toEqual(wrong);
  });

  it("finishes a replay still playing when the next starts, and reset ends one and shows the view given", () => {
    const { clock, r, settled } = make();
    const log = act("e1", "hero");
    r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    clock.advance(30);
    r.play({ shown: [], expected: endOf(log), kind: "own", panels: [] });
    expect(settled.length).toBe(2);
    r.play({ shown: log, expected: endOf(log), kind: "other", panels: [] });
    r.reset(V);
    expect(r.busy()).toBe(false);
    expect(r.view()).toEqual(V);
  });

  it("asks the stage how far a blow must travel, only for a blow struck hand to hand", () => {
    const { r } = make();
    const asked: string[] = [];
    r.setReach((who, at) => {
      asked.push(`${who}>${at}`);
      return 100;
    });
    r.play({ shown: [...act("e1", "hero"), ...act("e2", "hero", { swing: "shot" })], expected: V, kind: "other", panels: [] });
    expect(asked).toEqual(["e1>hero"]);
  });
});
