// The motion unit's tests (the T7 architect's plan, unit "motion"): what delve's cue table makes of a step's log, laid
// out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts), as the stage and the overlay receive it.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, foldEvents, gameForRun, newRun, observe, playerEvents, playerView, seed, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import type { Laid as LaidCue } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { cueTiming } from "../../../../packages/shell/src/stage/timing.ts";
import { game } from "../../content/index.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { COURSE } from "../../mechanics/types.ts";
import { cues } from "../beats.tsx";
import type { DelveEvent, DelveObs, DelveView, Laid, RowEvent, Shape } from "../shape.tsx";
import { HERO, ROW_BLOCK, ZONE, foeFigure } from "../shape.tsx";

const STATUSES = statusTableOf(game);

/** The contract's fold (shape.tsx `DelveView`): a row event sets the row, a course fire counts, the rest folds into the pack's view. */
function fold(v: DelveView, e: DelveEvent): DelveView {
  if (e.e === "row") return { ...v, row: e.row };
  if (e.e === "mech" && e.by === COURSE && e.ev === "fired") return { ...v, fired: v.fired + 1 };
  return { ...v, inner: foldEvents(v.inner, [{ block: "play", label: "", children: [e] }], STATUSES) };
}

const obsOf = (inner: Observation): DelveObs => ({ inner, row: [], ore: {}, turn: null, legal: [] });
const rowBlock = (e: RowEvent): Block<DelveEvent> => ({ block: ROW_BLOCK, label: "", children: [e] });

/** Lays a step's shown log out as the replay does, at Normal speed, with figures that reach each other where they stand. */
function layOut(from: DelveView, shown: Log<DelveEvent>, after: Observation, level: MotionLevel = "light"): readonly LaidCue<Shape>[] {
  return layoutReplay<Shape>(from, { shown, panels: [] }, { engine: { fold }, cues, obs: obsOf(after), timing: { level, reach: () => 0 } }, "normal").cues;
}

const beatsOf = <K extends Beat["beat"]>(c: LaidCue<Shape>, kind: K): Extract<Beat, { readonly beat: K }>[] => c.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind);
const eventOf = (c: LaidCue<Shape>): DelveEvent | null => (c.cue.t === "event" ? c.cue.event : null);
const inBlock = (c: LaidCue<Shape>, kind: string): boolean => c.cue.t !== "panel" && c.cue.within.some((b) => b.block === kind);

/** The beats of the cue for `event` in a log made by hand. */
function beatsAt(log: Log<DelveEvent>, event: DelveEvent, view: DelveView, obs: Observation | null): readonly Beat[] {
  const cue = cuesOf(log).find((c): c is Extract<Cue<DelveEvent>, { readonly t: "event" }> => c.t === "event" && c.event === event);
  if (cue === undefined) throw new Error("no cue for the event");
  return cues.beats(cue, { view, obs: obs === null ? null : obsOf(obs) });
}

const endTurn = (...children: DelveEvent[]): Block<DelveEvent> => ({ block: "endTurn", label: "", children });
const mech = (ev: string, n = 1): DelveEvent => ({ e: "mech", by: COURSE, ev, n });

/** The first Work of a new run on Wolves at the Fold, by the names of the cards laid, left to right from block 0. */
function firstWork(names: readonly string[]): { readonly from: DelveView; readonly shown: Log<DelveEvent>; readonly after: Observation; readonly row: readonly Laid[] } {
  const s0: GameState = newRun(game, { seed: seed(1), difficulty: "regular", profile: NEW_PROFILE });
  const g = gameForRun(game, s0.run);
  const o0 = observe(g, s0);
  if (o0.screen.view !== "encounter") throw new Error("a run opens on a fight");
  const hand = [...o0.screen.hand];
  const row: Laid[] = names.map((name, at) => {
    const i = hand.findIndex((h) => h.name === name);
    if (i < 0) throw new Error(`no ${name} in the first hand`);
    return { uid: hand.splice(i, 1)[0]!.uid, at };
  });
  const r = step(g, s0, { t: "endTurn", payload: payloadOf(row) });
  if (!r.ok) throw new Error(`the row was refused: ${JSON.stringify(r.rejected)}`);
  const after = observe(g, r.state);
  const shown: Log<DelveEvent> = [...(playerEvents(r.events, o0, after) as readonly EventBlock[] as Log<GameEvent>), rowBlock({ e: "row", row: [], card: null, from: null, to: null })];
  return { from: { inner: playerView(s0), row, fired: 0 }, shown, after, row };
}

describe("delve's cue table", () => {
  it("flies a laid card from the hand to its block, and a lifted one back", () => {
    const lay: RowEvent = { e: "row", row: [{ uid: 7, at: 2 }], card: 7, from: ZONE.hand, to: ZONE.block(2) };
    const lift: RowEvent = { e: "row", row: [], card: 7, from: ZONE.block(2), to: ZONE.hand };
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 };
    expect(beatsAt([rowBlock(lay)], lay, view, null)).toEqual([{ beat: "card", uid: 7, from: "hand", to: "block:2" }]);
    expect(beatsAt([rowBlock(lift)], lift, view, null)).toEqual([{ beat: "card", uid: 7, from: "block:2", to: "hand" }]);
  });

  // The client template set an attack on its hit's own cue, so the stage struck at once and never wound up (the motion
  // unit, 2026-12-09). Each attack now starts on an earlier cue, and the replay holds it until its first blow lands.
  it.each(["off", "light", "lively"] as const)("winds Wren up on her fire's cue and lands the blow on the hit's, and a snap the same way (motion %s)", (level) => {
    const w = firstWork(["Cairn", "Pick"]);
    const laid = layOut(w.from, w.shown, w.after, level);
    const work = laid.filter((c) => inBlock(c, "endTurn"));

    const wrenAt = work.findIndex((c) => beatsOf(c, "attack").some((b) => b.who === HERO));
    expect(wrenAt).toBeGreaterThan(-1);
    const wren = beatsOf(work[wrenAt]!, "attack")[0]!;
    expect(eventOf(work[wrenAt]!)).toMatchObject({ e: "mech", ev: "fired" });
    expect(wren).toMatchObject({ swing: "raise", hits: 1, weight: "medium" });
    const blowAt = work.findIndex((c) => beatsOf(c, "hit").some((b) => b.who !== HERO));
    const blow = work[blowAt]!;
    expect(blowAt).toBeGreaterThan(wrenAt);
    // At OFF nothing winds up, so the blow may land on Wren's own moment (LN39 (1)).
    expect(blow.at).toBeGreaterThanOrEqual(work[wrenAt]!.at);
    expect(work[wrenAt]!.dur).toBe(blow.at - work[wrenAt]!.at);
    expect(wren.at).toEqual([beatsOf(blow, "hit")[0]!.who]);
    expect(beatsOf(blow, "hit")[0]!.by).toBe("medium");

    // The wolf struck bites back: its attack on the snap's cue, its blow on Wren's hit after it.
    const snapAt = work.findIndex((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "snapped");
    expect(snapAt).toBeGreaterThan(blowAt);
    expect(beatsOf(work[snapAt]!, "attack")).toEqual([{ beat: "attack", who: wren.at[0], at: [HERO], hits: 1, swing: "bite", weight: "medium" }]);
    const bitAt = work.findIndex((c, i) => i > snapAt && beatsOf(c, "hit").some((b) => b.who === HERO));
    expect(work[bitAt]!.at).toBeGreaterThanOrEqual(work[snapAt]!.at);
  });

  it("lights each block as it fires, and flies the laid cards that do not stand from their blocks", () => {
    const w = firstWork(["Cairn", "Pick"]);
    const laid = layOut(w.from, w.shown, w.after);
    const fires = laid.filter((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "fired");
    expect(fires.length).toBe(2);
    for (const c of fires) expect(beatsOf(c, "hold")[0]?.ms).toBeGreaterThan(0);

    const [cairn, pick] = w.row;
    const flights = laid.filter((c) => inBlock(c, "endTurn")).flatMap((c) => beatsOf(c, "card"));
    expect(flights.filter((b) => b.uid === cairn!.uid)).toEqual([]);
    expect(flights.filter((b) => b.uid === pick!.uid)).toEqual([{ beat: "card", uid: pick!.uid, from: "block:1", to: "discard" }]);
    const rest = flights.filter((b) => b.uid !== pick!.uid && b.from === "hand");
    expect(rest.length).toBeGreaterThan(0);
    for (const b of rest) expect(b.to).toBe("discard");
  });

  // T7 r1 fixer, 2026-12-09 (the verifier's finding 5): every fire held the replay 280 ms before Wren's wind-up of 100,
  // so a fire that strikes took the hold's time and not the blow's, and a Work took 4.3 s to watch at the median. A
  // fire that strikes now lasts as long as Wren's wind-up, at every motion level.
  it("holds a fire that strikes no longer than Wren's wind-up", () => {
    const w = firstWork(["Cairn", "Pick"]);
    for (const level of ["off", "light", "lively"] as const) {
      const laid = layOut(w.from, w.shown, w.after, level);
      const strikes = laid.filter((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "fired" && beatsOf(c, "attack").some((b) => b.who === HERO));
      expect(strikes.length, level).toBeGreaterThan(0);
      for (const c of strikes) expect(c.dur, level).toBe(cueTiming(beatsOf(c, "attack"), { level, reach: () => 0 }).dur);
    }
  });

  it("gives each foe's act its attack before its blows, and a step into the light to an act that only rises", () => {
    const w = firstWork(["Cairn", "Pick"]);
    const laid = layOut(w.from, w.shown, w.after);
    const acts = laid.filter((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "enemyAct");
    expect(acts.length).toBeGreaterThan(0);
    for (const act of acts) {
      const block = (act.cue as { block: Block<DelveEvent> }).block;
      const hits = block.children.filter((e) => !("children" in e) && e.e === "hit" && e.target.unit === "player").length;
      const [attack] = beatsOf(act, "attack");
      expect(attack).toBeDefined();
      expect(attack!.hits).toBe(hits);
      expect(attack!.at).toEqual(hits > 0 ? [HERO] : []);
      // A wolf's every move bites.
      if (hits > 0) expect(attack!.swing).toBe("bite");
      const first = laid.find((c) => c.at >= act.at && c !== act && c.cue.t === "event" && c.cue.within.includes(block) && beatsOf(c, "hit").length > 0);
      if (hits > 0) expect(first!.at).toBeGreaterThan(act.at);
    }
  });

  // The template's `blocked` (amount 0 and Guard absorbing some) could never hold, so a hit the walls or Guard took whole
  // popped its full number (the motion unit, 2026-12-09).
  it("pops what reached health, and marks a hit that Guard and walls took whole as blocked", () => {
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 };
    const walled: DelveEvent = { e: "hit", target: { unit: "player" }, amount: 8, attack: true, absorbed: 0, taken: 8 };
    const guarded: DelveEvent = { e: "hit", target: { unit: "player" }, amount: 8, attack: true, absorbed: 3 };
    const both: DelveEvent = { e: "hit", target: { unit: "player" }, amount: 8, attack: true, absorbed: 3, taken: 5 };
    expect(beatsAt([endTurn(walled)], walled, view, null)).toEqual([{ beat: "hit", who: HERO, amount: 8, blocked: true, by: null }]);
    expect(beatsAt([endTurn(guarded)], guarded, view, null)).toEqual([{ beat: "hit", who: HERO, amount: 5, blocked: false, by: null }]);
    expect(beatsAt([endTurn(both)], both, view, null)).toEqual([{ beat: "hit", who: HERO, amount: 8, blocked: true, by: null }]);
  });

  // A foe the step fells is gone from the newest observation, so the template's lookup gave a boss a man's fall, and the
  // replay cut to the reward while the boss still fell (the motion unit, 2026-12-09).
  it("gives a boss felled by the Work that ends its fight a boss's fall", () => {
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 };
    const boss: DelveEvent = { e: "defeated", enemy: 1 as never, how: "killed" };
    const minion: DelveEvent = { e: "defeated", enemy: 4 as never, how: "killed" };
    const log = [endTurn(minion, boss)];
    const won = (choice: "bossRelic" | "card"): Observation =>
      ({ run: {}, screen: { view: "reward", choice: choice === "card" ? { choice, options: [], take: null } : { choice, options: [] } }, legal: [] }) as unknown as Observation;
    expect(beatsAt(log, boss, view, won("bossRelic"))[0]).toEqual({ beat: "defeat", who: foeFigure(1), how: "fall", weight: "boss" });
    expect(beatsAt(log, minion, view, won("bossRelic"))[0]).toEqual({ beat: "defeat", who: foeFigure(4), how: "fall", weight: "medium" });
    expect(beatsAt(log, boss, view, won("card"))[0]).toEqual({ beat: "defeat", who: foeFigure(1), how: "fall", weight: "medium" });
  });

  // T7 r4 fixer, 2026-12-09 (looker-first-timer F3): the shell holds a fall 400 ms, and the stage's fall and going run
  // past it, so the reward cut the fight away while its last foe stood at 0 health, with no frame of it falling.
  it("holds the fight's page through its last foe's fall, and holds no other fall", () => {
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 };
    const first: DelveEvent = { e: "defeated", enemy: 1 as never, how: "killed" };
    const last: DelveEvent = { e: "defeated", enemy: 2 as never, how: "killed" };
    const log = [endTurn(first, last)];
    const reward = { run: {}, screen: { view: "reward", choice: { choice: "card", options: [], take: null } }, legal: [] } as unknown as Observation;
    const still = { run: {}, screen: { view: "encounter", enemies: [] }, legal: [] } as unknown as Observation;
    const holds = (b: readonly Beat[]) => b.filter((x) => x.beat === "hold").map((x) => (x as { readonly ms: number }).ms);
    // The last fall holds the page past the stage's fall and going: 120 ms to fall, 170 held, then drained, after the
    // blow's pause and 60 ms (the shell's director).
    expect(holds(beatsAt(log, last, view, reward))).toEqual([900]);
    expect(holds(beatsAt(log, first, view, reward)), "a fall before the last").toEqual([]);
    expect(holds(beatsAt(log, last, view, still)), "a fall in a fight that goes on").toEqual([]);
  });

  it("flies a used-up card from its block to the exhausted pile, and leaves one that stands as the built thing", () => {
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [{ uid: 5, at: 0 }, { uid: 6, at: 1 }], fired: 0 };
    const builds: DelveEvent = { e: "cardMoved", card: 5 as never, from: "hand", to: "resolving", index: 0 };
    const usedUp: DelveEvent = { e: "cardMoved", card: 6 as never, from: "hand", to: "resolving", index: 0 };
    const log = [
      endTurn(
        mech("fired"),
        builds,
        { e: "cardMoved", card: 5 as never, from: "resolving", to: "exhausted", index: 0 },
        mech("built"),
        mech("fired"),
        mech("widened"),
        usedUp,
        { e: "cardMoved", card: 6 as never, from: "resolving", to: "exhausted", index: 1 },
      ),
    ];
    expect(beatsAt(log, builds, view, null)).toEqual([]);
    expect(beatsAt(log, usedUp, view, null)).toEqual([{ beat: "card", uid: 6, from: "block:1", to: "exhausted" }]);
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-screen 8): with a far hit Wren stepped in through the front wolf's body to strike
  // the one behind it. A fire that passes the front foe by is thrown over it; one that strikes the front foe is a blow.
  it("throws a fire that passes the front foe by, and swings one that strikes it", () => {
    const foe = (uid: number) => ({ uid, hp: 12, block: 0, statuses: {} });
    const view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [foe(1), foe(2)] } }, row: [], fired: 0 } as unknown as DelveView;
    const hitOn = (uid: number): DelveEvent => ({ e: "hit", target: { unit: "enemy", uid: uid as never }, amount: 5, attack: true, absorbed: 0 });
    const swingOf = (uid: number) => {
      const fired = mech("fired");
      return beatsAt([endTurn(fired, hitOn(uid))], fired, view, null).find((b) => b.beat === "attack");
    };
    expect(swingOf(2)).toMatchObject({ beat: "attack", who: HERO, at: [foeFigure(2)], swing: "throw" });
    expect(swingOf(1)).toMatchObject({ beat: "attack", who: HERO, at: [foeFigure(1)], swing: "raise" });
  });

  // T7 r5 fixer, 2026-12-09 (looker-first-timer F4): Pail of Daylight struck each of three wolves, and Wren walked to
  // each in turn: onto the front wolf's body, then between the first and second, then to the third.
  it("sweeps a fire that strikes more than one foe from where Wren stands, and walks to a fire's one foe", () => {
    const foe = (uid: number) => ({ uid, hp: 20, block: 0, statuses: {} });
    const view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [foe(1), foe(2), foe(3)] } }, row: [], fired: 0 } as unknown as DelveView;
    const hitOn = (uid: number): DelveEvent => ({ e: "hit", target: { unit: "enemy", uid: uid as never }, amount: 10, attack: true, absorbed: 0 });
    const blow = (...uids: number[]) => {
      const fired = mech("fired");
      return beatsAt([endTurn(fired, ...uids.map(hitOn))], fired, view, null).find((b) => b.beat === "attack");
    };
    expect(blow(1, 2, 3, 1, 2, 3)).toMatchObject({ beat: "attack", who: HERO, at: [foeFigure(1), foeFigure(2), foeFigure(3)], hits: 6, swing: "sweep" });
    expect(blow(2, 3)).toMatchObject({ swing: "sweep" });
    // Drive Home's two blows on the front foe are still a blow she walks in to land.
    expect(blow(1, 1)).toMatchObject({ at: [foeFigure(1)], hits: 2, swing: "raise" });
  });

  // T7 r6 fixer, 2026-12-09 (looker-first-timer F9): for Pail of Daylight on one Risen Stone, Wren walked to it and swung
  // her pick; the Pail's daylight is thrown from where she stands.
  it("throws a fire that turns its one foe to stone from where Wren stands", () => {
    const foe = (uid: number) => ({ uid, hp: 47, block: 0, statuses: {} });
    const view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [foe(1)] } }, row: [], fired: 0 } as unknown as DelveView;
    const hit: DelveEvent = { e: "hit", target: { unit: "enemy", uid: 1 as never }, amount: 10, attack: true, absorbed: 0 };
    const pail = mech("fired");
    expect(beatsAt([endTurn(pail, mech("stoned"), hit)], pail, view, null).find((b) => b.beat === "attack")).toMatchObject({ who: HERO, at: [foeFigure(1)], swing: "throw" });
    // A pick's blow on the same foe is still walked in to.
    const pick = mech("fired");
    expect(beatsAt([endTurn(pick, hit)], pick, view, null).find((b) => b.beat === "attack")).toMatchObject({ swing: "raise" });
  });

  it("stamps the foe a Work turns to stone and the foe that shies, and shows Wren's pick on a dig", () => {
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 };
    const stoned = mech("stoned");
    const struck: DelveEvent = { e: "hit", target: { unit: "enemy", uid: 2 as never }, amount: 10, attack: true, absorbed: 0 };
    expect(beatsAt([endTurn(mech("fired"), stoned, struck)], stoned, view, null)).toEqual([{ beat: "status", who: foeFigure(2), glyph: "stone", delta: 1 }]);
    const shied = mech("shied");
    const hesitates: DelveEvent = { e: "intent", actor: 3 as never, action: "hesitate" as never, hesitate: true };
    expect(beatsAt([endTurn(hesitates, shied)], shied, view, null)).toEqual([{ beat: "status", who: foeFigure(3), glyph: "lit", delta: 1 }]);
    const dug = mech("dug", 3);
    const beats = beatsAt([endTurn(mech("fired"), dug)], dug, view, null);
    expect(beats).toContainEqual({ beat: "pose", who: HERO, pose: "contact" });
    expect(beats.some((b) => b.beat === "hold")).toBe(true);
  });
});
