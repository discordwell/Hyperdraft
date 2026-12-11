// The motion unit's tests (the T7 architect's plan, unit "motion"): what beast's cue table makes of a step's log, laid
// out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts), as the stage and the overlay receive it.
// Logs written by hand copy the shapes the pack's steps make (the unit's probes of the sim's expert, 2026-12-11); one
// test plays a real step of a new run.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, Observation, View } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, foldEvents, legalAction, newRun, observe, playerEvents, playerView, seed, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Block, Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { readMs } from "../../../../packages/shell/src/stage/timing.ts";
import { game } from "../../content/index.ts";
import { cues } from "../beats.tsx";
import type { BeastEvent, BeastObs, PenTurn, Shape } from "../shape.tsx";
import { HERO, ZONE, thingFigure } from "../shape.tsx";

const STATUSES = statusTableOf(game);

/** The contract's fold (shape.tsx): a door step folds into nothing, every other event into the pack's view. */
function fold(v: View, e: BeastEvent): View {
  return e.e === "door" ? v : foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], STATUSES);
}

const beastObs = (o: Observation, turn: PenTurn | null = null): BeastObs => ({ ...o, door: "hold", turn, inCells: 0, wonLast: null, owed: [] });

/** Lays a step's shown log out as the replay does, at Normal speed, with figures that reach each other where they stand. */
function layOut(from: View, shown: Log<BeastEvent>, after: BeastObs, before: BeastObs, level: MotionLevel = "light"): readonly Laid<Shape>[] {
  return layoutReplay<Shape>(from, { shown, panels: [] }, { engine: { fold }, cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal").cues;
}

const beatsOf = <K extends Beat["beat"]>(c: Laid<Shape>, kind: K): Extract<Beat, { readonly beat: K }>[] => c.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind);
const all = <K extends Beat["beat"]>(laid: readonly Laid<Shape>[], kind: K) => laid.flatMap((c) => beatsOf(c, kind).map((b) => ({ b, c })));
const eventOf = (c: Laid<Shape>): BeastEvent | null => (c.cue.t === "event" ? c.cue.event : null);

// ---- logs by hand ------------------------------------------------------------------------------------------------

const block = (kind: string, ...children: (BeastEvent | Block<BeastEvent>)[]): Block<BeastEvent> => ({ block: kind, label: "", children });
const fright = (uid: number, n: number, after: number): BeastEvent => ({ e: "hp", unit: { unit: "enemy", uid: uid as never }, delta: -n, after, cause: "bleeding" });
const pen = (ev: string, n: number, foe?: number): BeastEvent => (foe === undefined ? { e: "mech", by: "pen", ev, n } : { e: "mech", by: "pen", ev, n, about: { foe: foe as never } });
const moved = (card: number, from: string, to: string): BeastEvent => ({ e: "cardMoved", card: card as never, from: from as never, to: to as never, index: 0 });
const caged = (uid: number): BeastEvent => ({ e: "defeated", enemy: uid as never, how: "killed", caged: true });
const riled = (uid: number, delta: number): BeastEvent => ({ e: "status", unit: { unit: "enemy", uid: uid as never }, status: "riled" as never, delta, after: Math.max(0, delta) });

/**
 * A new run on Regular whose cold open holds two things or more and whose first hand passes `test` (seed 7, two Night
 * Guards, when the pack is as the unit found it), with the starter in its deck.
 */
function coldOpen(test: (o: Observation) => boolean = () => true) {
  for (let n = 7; n < 47; n++) {
    const s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    const o = observe(game, s);
    if (o.screen.view !== "encounter" || o.screen.enemies.length < 2 || !test(o)) continue;
    const card = (name: string): number => {
      const c = o.run.deck.find((x) => x.name === name);
      if (c === undefined) throw new Error(`no ${name} in the starter`);
      return c.uid as number;
    };
    const things = o.screen.enemies.map((e) => e.uid as number);
    return { s, o, view: playerView(s), obs: beastObs(o), card, things };
  }
  throw new Error("no seed from 7 to 46 opens on two things with such a hand");
}

/** The first hand's legal play of a Surprise! aimed at a thing. */
const aimedSurprise = (o: Observation) =>
  o.screen.view === "encounter"
    ? o.legal.find((l) => l.action.t === "play" && l.action.target !== null && (o.screen as Extract<Observation["screen"], { view: "encounter" }>).hand.find((h) => h.uid === (l.action as { card: number }).card)?.name === "Surprise!")
    : undefined;

describe("beast's cue table", () => {
  it("flies a play from the hand to played, and leaves it there until the turn ends", () => {
    const { view, obs, card } = coldOpen();
    const duck = card("Duck");
    const log = [block("play", moved(duck, "hand", "resolving"), { e: "block", unit: { unit: "player" }, delta: 6, after: 6 }, moved(duck, "resolving", "discard"))];
    const flights = all(layOut(view, log, obs, obs), "card").map((x) => x.b);
    expect(flights).toEqual([{ beat: "card", uid: duck, from: ZONE.hand, to: ZONE.played }]);
  });

  it("flies the turn's played cards from played to the discard as the turn ends", () => {
    const { view, obs, card } = coldOpen();
    const [a, b] = [card("Duck"), card("Hello, Everybody!")];
    // The press's step begins on a turn whose played cards lie in the discard pile (core playedStaysOut).
    const screen = { ...(obs.screen as Extract<Observation["screen"], { view: "encounter" }>), discard: [{ uid: a }, { uid: b }] };
    const before = { ...obs, screen, turn: { played: [a, b] } } as unknown as BeastObs;
    const log = [block("endTurn", moved(5, "hand", "discard"))];
    const laid = layOut(view, log, obs, before);
    const flights = all(laid, "card");
    expect(flights.map((x) => x.b)).toEqual([
      { beat: "card", uid: 5, from: ZONE.hand, to: ZONE.discard },
      { beat: "card", uid: a, from: ZONE.played, to: ZONE.discard },
      { beat: "card", uid: b, from: ZONE.played, to: ZONE.discard },
    ]);
    expect(flights[1]!.c.cue).toMatchObject({ t: "block", edge: "end" });
  });

  it.each(["off", "light", "lively"] as const)("gives a scare his attack and then its hit, at motion %s", (level) => {
    const { view, obs, card, things } = coldOpen();
    const [front, back] = things as [number, number];
    const scare = card("Surprise!");
    // Surprise! at the front Night Guard: scare 5, then its Loud 1 on every loose thing.
    const log = [block("play", moved(scare, "hand", "resolving"), fright(front, 5, 9), fright(front, 1, 8), fright(back, 1, 13), moved(scare, "resolving", "discard"))];
    const laid = layOut(view, log, obs, obs, level);
    const [attack] = all(laid, "attack");
    expect(attack!.b).toEqual({ beat: "attack", who: HERO, at: [thingFigure(front)], hits: 1, swing: "blow", weight: "medium" });
    expect(attack!.c.cue).toMatchObject({ t: "block", edge: "start" });
    const hits = all(laid, "hit");
    const blow = hits[0]!;
    expect(blow.b).toMatchObject({ who: thingFigure(front), amount: 5, blocked: false });
    expect(blow.c.at).toBeGreaterThanOrEqual(attack!.c.at);
    // The replay holds his wind-up until the blow lands.
    expect(attack!.c.dur).toBe(blow.c.at - attack!.c.at);
    if (level !== "off") expect(blow.c.at).toBeGreaterThan(attack!.c.at);
  });

  // The client template read a blow from `hit` events, which a scare never makes (the pen takes nerve by core `loseHp`),
  // and gave an `hp` of cause "bleeding" no beat: he never wound up, and no Fright ever popped (the motion unit,
  // 2026-12-11).
  it("pops a Loud number's Fright on every loose thing at one moment, after the scare's blow", () => {
    const { view, obs, card, things } = coldOpen();
    const [front, back] = things as [number, number];
    const scare = card("Surprise!");
    const log = [block("play", moved(scare, "hand", "resolving"), fright(front, 5, 9), fright(front, 1, 8), fright(back, 1, 13), moved(scare, "resolving", "discard"))];
    const laid = layOut(view, log, obs, obs);
    const frights = laid.filter((c) => eventOf(c)?.e === "hp");
    expect(frights.map((c) => beatsOf(c, "hit").map((b) => [b.who, b.amount]))).toEqual([[[thingFigure(front), 5]], [[thingFigure(front), 1], [thingFigure(back), 1]], []]);
    // The Loud's two pops start together; the second folds on the first's moment.
    expect(frights[2]!.at).toBe(frights[1]!.at);
    expect(frights[1]!.at).toBeGreaterThan(frights[0]!.at);
    // Nobody threw the Loud: its pops take no attacker's weight.
    for (const b of beatsOf(frights[1]!, "hit")) expect(b.by).toBeNull();
  });

  it("has him shout a Loud card with no Fright of its own, and never lunge", () => {
    const { view, obs, card, things } = coldOpen();
    const hello = card("Hello, Everybody!");
    const log = [block("play", moved(hello, "hand", "resolving"), ...things.map((u) => fright(u, 4, 10)), moved(hello, "resolving", "discard"))];
    const laid = layOut(view, log, obs, obs);
    expect(all(laid, "attack")).toEqual([]);
    expect(all(laid, "pose").map((x) => x.b)).toEqual([{ beat: "pose", who: HERO, pose: "attack" }]);
    expect(all(laid, "hit").map((x) => x.b.who)).toEqual(things.map(thingFigure));
  });

  // A scare that takes a thing's last nerve, then the Loud's panic on it: read forward, the two are one landing of 6 and
  // his attack owes one hit; read from the end with the Loud known, they are the scare's 5 and the Loud's 1.
  it("tells a scare's last nerve from the Loud's panic after it, and pops a panic alone", () => {
    const { view, obs, card, things } = coldOpen();
    const [front, back] = things as [number, number];
    const scare = card("Surprise!");
    const log = [block("play", moved(scare, "hand", "resolving"), fright(front, 5, 0), pen("panicked", 1, front), fright(back, 1, 13), moved(scare, "resolving", "discard"))];
    const laid = layOut(view, log, obs, obs);
    expect(all(laid, "attack")[0]!.b).toMatchObject({ at: [thingFigure(front)], hits: 1 });
    expect(all(laid, "hit").map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(front), 5], [thingFigure(front), 1], [thingFigure(back), 1]]);
  });

  it("sweeps a scare at a thing behind the front one from where he stands", () => {
    const { view, obs, card, things } = coldOpen();
    const [front, back] = things as [number, number];
    const scare = card("Surprise!");
    const log = [block("play", moved(scare, "hand", "resolving"), fright(back, 5, 9), fright(front, 1, 13), fright(back, 1, 8), moved(scare, "resolving", "discard"))];
    expect(all(layOut(view, log, obs, obs), "attack")[0]!.b).toMatchObject({ at: [thingFigure(back)], hits: 1, swing: "sweep" });
  });

  it("gives a press that shuts on two his slam and two defeat beats at once, that stay", () => {
    const { view, obs, things } = coldOpen();
    const [a, b] = things as [number, number];
    const log = [block("endTurn", pen("ran", 6, a), pen("ran", 6, b), pen("shut", 2), caged(a), caged(b), moved(9, "hand", "discard"))];
    const laid = layOut(view, log, obs, obs);
    const falls = all(laid, "defeat");
    expect(falls.map((x) => x.b)).toEqual([
      { beat: "defeat", who: thingFigure(a), how: "fall", weight: "medium" },
      { beat: "defeat", who: thingFigure(b), how: "fall", weight: "medium" },
    ]);
    // One cell: both on one cue, the first caged event's, after his slam on the shut's own.
    const cell = falls[0]!.c;
    expect(falls[1]!.c).toBe(cell);
    expect(eventOf(cell)).toMatchObject({ e: "defeated", enemy: a });
    const slam = laid.find((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "shut")!;
    expect(beatsOf(slam, "pose")).toEqual([{ beat: "pose", who: HERO, pose: "attack" }]);
    expect(cell.at).toBeGreaterThan(slam.at);
    // Nothing after them takes them off the stage: no flight, no other fall, no cut.
    const after = laid.filter((c) => c.seq > cell.seq).flatMap((c) => c.beats);
    expect(after.filter((x) => x.beat === "defeat" || x.beat === "cut" || x.beat === "arrive")).toEqual([]);
    // Each thing stamped with the open door as it ran in.
    expect(all(laid, "status").map((x) => [x.b.who, x.b.glyph])).toEqual([[thingFigure(a), "held"], [thingFigure(b), "held"]]);
  });

  it("holds the fight's last cell a moment before the cut, and sits a caged boss down as a boss", () => {
    const { view, obs } = coldOpen();
    const boss = { ...obs, screen: { ...(obs.screen as Extract<Observation["screen"], { view: "encounter" }>), enemies: [{ uid: 1, enemy: "beast_counting", intent: null }] } } as unknown as BeastObs;
    const reward = { ...obs, screen: { view: "reward" } } as unknown as BeastObs;
    const log = [block("endTurn", pen("ran", 40, 1), pen("locked", 1), caged(1)), block("encounterEnd", { e: "encounterEnded", result: "victory", way: "passed", turn: 9 })];
    const laid = layOut(view, log, reward, boss);
    const lock = laid.find((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "locked")!;
    const cell = laid.find((c) => eventOf(c)?.e === "defeated")!;
    expect(beatsOf(cell, "defeat")).toEqual([{ beat: "defeat", who: thingFigure(1), how: "fall", weight: "boss" }]);
    expect(beatsOf(cell, "hold").map((h) => h.ms).some((ms) => ms >= 500)).toBe(true);
    expect(cell.at).toBeGreaterThan(lock.at);
    // No slam: the door locked by itself.
    expect(all(laid, "pose")).toEqual([]);
  });

  it("lets everything in a burst pen out at once, in its attack pose with its Riled stamp", () => {
    const { view, obs, things } = coldOpen();
    const [a, b] = things as [number, number];
    const log = [block("endTurn", pen("ran", 35, a), pen("ran", 10, b), riled(a, 4), riled(b, 4), pen("burst", 2))];
    const laid = layOut(view, log, obs, obs);
    const burst = laid.find((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "burst")!;
    expect(beatsOf(burst, "pose")).toEqual([
      { beat: "pose", who: thingFigure(a), pose: "attack" },
      { beat: "pose", who: thingFigure(b), pose: "attack" },
    ]);
    expect(beatsOf(burst, "status")).toEqual([
      { beat: "status", who: thingFigure(a), glyph: "riled", delta: 4 },
      { beat: "status", who: thingFigure(b), glyph: "riled", delta: 4 },
    ]);
    // The Riled events before it stamp nothing of their own.
    const statuses = laid.filter((c) => eventOf(c)?.e === "status");
    expect(statuses.flatMap((c) => c.beats)).toEqual([]);
  });

  it("stamps the door on a thing held from an earlier turn, and not again on one that just ran in", () => {
    const { view, obs, things } = coldOpen();
    const [a, b] = things as [number, number];
    const log = [block("endTurn", pen("ran", 9, b), pen("held", 1, a), pen("held", 1, b))];
    expect(all(layOut(view, log, obs, obs), "status").map((x) => [x.b.who, x.b.glyph])).toEqual([[thingFigure(b), "held"], [thingFigure(a), "held"]]);
    // At off the overlay draws no stamp, and a beat with no number holds nothing.
    expect(all(layOut(view, log, obs, obs, "off"), "status")).toEqual([]);
  });

  // A status lost held the replay for nothing: the template gave every status its stamp's timing (180 ms to the next
  // cue at light, a number's read at off), and the overlay draws no stamp for a loss (the motion unit, 2026-12-11).
  it("holds nothing for a status lost", () => {
    const { view, obs, things } = coldOpen();
    const log = [block("turnStart", { e: "turnStarted", turn: 3 }, riled(things[0]!, -4))];
    const laid = layOut(view, log, obs, obs);
    expect(laid.filter((c) => eventOf(c)?.e === "status").flatMap((c) => c.beats)).toEqual([]);
  });

  it("holds the pen's numbers at light, and at off only as long as each number takes to read", () => {
    const { view, obs, things } = coldOpen();
    const log = [block("turnStart", pen("rattled", 2, things[0]!), pen("chalked", 12), pen("sagged", 0))];
    const holds = (level: MotionLevel) => layOut(view, log, obs, obs, level).map((c) => beatsOf(c, "hold").map((h) => h.ms));
    // At light a moment of the pen's is one length whatever its number; a sag of nothing holds nothing.
    const light = holds("light").filter((h) => h.length > 0);
    expect(light.length).toBe(2);
    expect(light[0]![0]).toBeGreaterThan(0);
    expect(light[1]).toEqual(light[0]);
    expect(holds("off").filter((h) => h.length > 0)).toEqual([[readMs(2)], [readMs(12)]]);
  });

  it("plays a real Surprise! of a new run: his blow on its thing, the Loud's pops, and the card out to played", () => {
    const { s, o, view } = coldOpen((x) => aimedSurprise(x) !== undefined);
    const l = legalAction(game, s, aimedSurprise(o)!.key)!;
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error("the play was refused");
    const after = observe(game, r.state);
    const shown = playerEvents(r.events, o, after) as readonly EventBlock[] as Log<GameEvent>;
    const laid = layOut(view, shown, beastObs(after), beastObs(o));
    const target = thingFigure((l.action as { target: number }).target);
    const [attack] = all(laid, "attack");
    expect(attack!.b).toMatchObject({ who: HERO, at: [target], hits: 1 });
    const hits = all(laid, "hit");
    expect(hits[0]!.b.who).toBe(target);
    expect(hits[0]!.c.at).toBeGreaterThan(attack!.c.at);
    expect(hits.length).toBeGreaterThan(1);
    expect(all(laid, "card").map((x) => [x.b.from, x.b.to])).toEqual([[ZONE.hand, ZONE.played]]);
  });
});
