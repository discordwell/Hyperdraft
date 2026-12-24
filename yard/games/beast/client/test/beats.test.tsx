// The motion unit's tests (the T7 architect's plan, round 10, unit "motion"): what beast's cue table makes of a step's
// log on the cage, laid out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts), as the stage and
// the overlay receive it. Real steps of a new run where the pack gives them; logs by hand copy the shapes the pack's
// steps make (the unit's probes of beast's pack, 2026-12-14) for what a first hand cannot reach.
//
// The client template's table, copied in by the recipe, fails every one of these on beast's pack (the motion unit ran
// them against it, 2026-12-14). Its defects: it gave a Fright (core `hp` of cause "bleeding") no beat, so no scare
// wound up and no Fright popped; it gave a held door's price (his `hp` of cause "bleeding") no beat; it stamped the
// Counting Man's count by its status key, "grit", a glyph beast has not; and it held the replay for a status lost.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState, Observation, View } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossesOf, foldEvents, legalAction, newRun, observe, playerEvents, playerView, seed, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Block, Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { walkMs } from "../../../../packages/shell/src/stage/director.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { readMs } from "../../../../packages/shell/src/stage/timing.ts";
import { BOSS_FALLS, FOLLOWS_STRIKES, FURNACE, HIS_SLAM, PACK_BOSSES, soundOf } from "../../audio/cues.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { GATES, RISEN } from "../../content/act3/index.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import { game } from "../../content/index.ts";
import { CORNERED, COUNTED, thingId } from "../../content/keys.ts";
import { foeFight, thingId as keyed } from "../../test/helpers/foe-fight.ts";
import { AT_THE_DOOR } from "../../content/hard.ts";
import { blowForce, carries, cues } from "../beats.tsx";
import { GATE_WAYS } from "../../mechanics/types.ts";
import { BOSSES_LATER } from "../acts.ts";
import { LAST_DOOR, offAir } from "../last-door.ts";
import { SCP_1471 } from "../from-far.ts";
import type { BeastEvent, BeastObs, CageTold, CageTurn, CageView, DareView, Model, Shape } from "../shape.tsx";
import { HERO, ZONE, thingFigure } from "../shape.tsx";
import { ACT_LEAD, CHASE, DOOR, DOOR_WINS, FALLS, FALLS_MS, THUMB, WON, staying } from "../skin/acts.ts";
import { BURSTS, FLEES, FOE_LEAD, RUNS_OFF, RUNS_OFF_MS, foeActOf } from "../skin/foe-acts.ts";
import { GOES_DOWN, slamOf } from "../skin/foe-bodies.ts";
import type { FoePose } from "../skin/foe-pose.ts";
import { LANDS } from "../skin/motions.ts";
import { INTO_THE_LIGHT, LIGHT_FALLS, LIGHT_FULL, STANDS_EMPTY, UNFOLDS } from "../room-door.ts";
import { ROOM_ACTS, ruthAt } from "../skin/room-acts.ts";
import { toldAfter } from "../slice.tsx";
import { CHANGES, FURNACE_OPENS } from "../unlocks.ts";
import { standing } from "../table.tsx";

const STATUSES = statusTableOf(game);
const fold = (v: View, e: BeastEvent): View => foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], STATUSES);

type Encounter = Extract<Observation["screen"], { readonly view: "encounter" }>;
const enc = (o: Observation): Encounter => {
  if (o.screen.view !== "encounter") throw new Error(`not a fight: ${o.screen.view}`);
  return o.screen;
};
/** The cage's view in a fight's observation (cage `observe`). */
const cageOf = (o: Observation): CageView | undefined => (o.screen.view === "encounter" ? (o.screen.mech?.["cage"] as unknown as CageView | undefined) : undefined);

/** The fight's turn as the engine unit's `turnOf` makes it, the parts the cue table reads: the cage's view and the cards played. */
function turnOf(o: Observation, played: readonly number[]): CageTurn | null {
  const cage = cageOf(o);
  if (o.screen.view !== "encounter" || cage === undefined) return null;
  return { cage, dare: (o.screen.mech?.["dare"] ?? { open: [], due: [] }) as unknown as DareView, ends: [], previews: {}, signs: [], typed: {}, tramples: {}, kept: [], doors: null, field: null, played, asked: {}, chalk: 0 };
}
const beastObs = (o: Observation, played: readonly number[] = []): BeastObs => ({ ...o, turn: turnOf(o, played), block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] });

/** Lays a step's shown log out as the replay does, at Normal speed, with figures that reach each other where they stand. */
function layOut(from: View, shown: Log<BeastEvent>, after: BeastObs, before: BeastObs, level: MotionLevel = "light"): readonly Laid<Shape>[] {
  return layoutReplay<Shape>(from, { shown, panels: [] }, { engine: { fold }, cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal").cues;
}

const beatsOf = <K extends Beat["beat"]>(c: Laid<Shape>, kind: K): Extract<Beat, { readonly beat: K }>[] => c.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind);
const all = <K extends Beat["beat"]>(laid: readonly Laid<Shape>[], kind: K) => laid.flatMap((c) => beatsOf(c, kind).map((b) => ({ b, c })));
const eventOf = (c: Laid<Shape>): BeastEvent | null => (c.cue.t === "event" ? c.cue.event : null);
const cageCue = (laid: readonly Laid<Shape>[], ev: string): Laid<Shape> => {
  const c = laid.find((x) => {
    const e = eventOf(x);
    return e?.e === "mech" && e.by === "cage" && e.ev === ev;
  });
  if (c === undefined) throw new Error(`no ${ev} in the log`);
  return c;
};

// ---- a new run, played by the card's name ------------------------------------------------------------------------

type Played = { readonly laid: readonly Laid<Shape>[]; readonly before: Observation; readonly after: Observation };

/** A new run's first fight, played a step at a time as the replay shows each step. */
class Fight {
  s: GameState;
  played: number[] = [];
  constructor(s: GameState) {
    this.s = s;
  }
  get o(): Observation {
    return observe(game, this.s);
  }
  /** The thing a plan aims at: the one with the least nerve, the first on the board on a tie. */
  get weakest(): number {
    const es = enc(this.o).enemies;
    return es.reduce((a, b) => (b.maxHp < a.maxHp ? b : a)).uid as number;
  }
  /** Plays the first card of that name in the hand (at `target` where it is aimed), or ends the turn (`press`, `hold`). */
  act(what: string, target: number | null = null, level: MotionLevel = "light"): Played {
    const o = this.o;
    const key =
      what === "press" || what === "hold"
        ? `endTurn:${what}`
        : o.legal.find((l) => {
            if (l.action.t !== "play") return false;
            const a = l.action;
            return enc(o).hand.find((h) => h.uid === a.card)?.name === what && (target === null || a.target === target);
          })?.key;
    const l = key === undefined ? undefined : legalAction(game, this.s, key);
    if (l === undefined || l === null) throw new Error(`${what} is not a legal action now: ${o.legal.map((x) => x.key).join(" ")}`);
    const view = playerView(this.s);
    const r = step(game, this.s, l.action);
    if (!r.ok) throw new Error(`${what} was refused`);
    const after = observe(game, r.state);
    const before = beastObs(o, this.played);
    if (l.action.t === "play") this.played = [...this.played, l.action.card as number];
    else this.played = [];
    this.s = r.state;
    const shown = playerEvents(r.events, o, after) as readonly EventBlock[] as Log<BeastEvent>;
    return { laid: layOut(view, shown, beastObs(after, this.played), before, level), before: o, after };
  }
}

/**
 * The first new run on Regular, from seed 7, whose first hand holds two Surprise! and a Put Up Bars and whose weakest
 * thing runs into the cage on the second scare: a moth or a chair (nerve 8) on the pack as the unit found it.
 */
function coldOpen(): Fight {
  for (let n = 7; n < 87; n++) {
    const f = new Fight(newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE }));
    if (f.o.screen.view !== "encounter") continue;
    const hand = enc(f.o).hand.map((h) => h.name);
    if (hand.filter((h) => h === "Surprise!").length < 2 || !hand.includes("Put Up Bars")) continue;
    const weakest = enc(f.o).enemies.find((e) => (e.uid as number) === f.weakest)!;
    if (weakest.maxHp > 12) continue;
    return f;
  }
  throw new Error("no seed from 7 to 86 opens on two Surprise!, a Put Up Bars and a thing of nerve 12 or less");
}

/** The cold open with the weakest thing frightened into the cage by two scares, and the bars put up short of its push. */
function shortCage(): { readonly f: Fight; readonly thing: number; readonly price: number } {
  const f = coldOpen();
  const thing = f.weakest;
  f.act("Surprise!", thing);
  f.act("Surprise!", thing);
  f.act("Put Up Bars");
  const cage = cageOf(f.o)!;
  if (cage.door.press !== "burst" || cage.door.hold === null) throw new Error(`the cage is not short: ${JSON.stringify(cage.door)}`);
  return { f, thing, price: cage.door.hold };
}

// ---- logs by hand --------------------------------------------------------------------------------------------------

const block = (kind: string, ...children: (BeastEvent | Block<BeastEvent>)[]): Block<BeastEvent> => ({ block: kind, label: "", children });
const fright = (uid: number, n: number, after: number): BeastEvent => ({ e: "hp", unit: { unit: "enemy", uid: uid as never }, delta: -n, after, cause: "bleeding" });
/** Nerve it came in without (mechanics/cage/port.ts `nerveGone`). */
const nerveGone = (uid: number, n: number, after: number): BeastEvent => ({ e: "hp", unit: { unit: "enemy", uid: uid as never }, delta: -n, after, cause: "damage" });
const cage = (ev: string, n: number, foe?: number): BeastEvent => (foe === undefined ? { e: "mech", by: "cage", ev, n } : { e: "mech", by: "cage", ev, n, about: { foe: foe as never } });
const moved = (card: number, from: string, to: string): BeastEvent => ({ e: "cardMoved", card: card as never, from: from as never, to: to as never, index: 0 });
const caged = (uid: number): BeastEvent => ({ e: "defeated", enemy: uid as never, how: "killed", caged: true });
const status = (uid: number, key: string, delta: number): BeastEvent => ({ e: "status", unit: { unit: "enemy", uid: uid as never }, status: key as never, delta, after: Math.max(0, delta) });
const heal = (uid: number, n: number): BeastEvent => ({ e: "hp", unit: { unit: "enemy", uid: uid as never }, delta: n, after: n, cause: "heal" });

/** A cold open's first observation as a hand log's step reads it: its things, its deck, its cage. */
function handOpen() {
  const f = coldOpen();
  const o = f.o;
  const card = (name: string): number => {
    const c = o.run.deck.find((x) => x.name === name);
    if (c === undefined) throw new Error(`no ${name} in the starter`);
    return c.uid as number;
  };
  return { view: playerView(f.s), obs: beastObs(o), card, things: enc(o).enemies.map((e) => e.uid as number) };
}

describe("beast's cue table on the cage", () => {
  it.each(["off", "light", "lively"] as const)("gives a scare his attack and then its hit, at motion %s (a real Surprise!)", (level) => {
    const f = coldOpen();
    const target = f.weakest;
    const { laid } = f.act("Surprise!", target, level);
    const [attack] = all(laid, "attack");
    expect(attack!.b).toMatchObject({ who: HERO, at: [thingFigure(target)], hits: 1, weight: "medium" });
    expect(attack!.c.cue).toMatchObject({ t: "block", edge: "start" });
    const blow = all(laid, "hit")[0]!;
    expect(blow.b).toMatchObject({ who: thingFigure(target), amount: 5, blocked: false });
    // The replay holds his wind-up until the blow lands.
    expect(attack!.c.dur).toBe(blow.c.at - attack!.c.at);
    // His act for the card begins at the play's start and lands `ACT_LEAD` into it; at off he goes nowhere and
    // nothing waits. The card flies out to played as he sets out, and no further.
    expect(attack!.c.dur).toBe(level === "off" ? 0 : ACT_LEAD);
    expect(beatsOf(attack!.c, "pose")).toEqual([{ beat: "pose", who: HERO, pose: level === "off" ? "play" : "beast_surprise", as: "play" }]);
    expect(beatsOf(attack!.c, "card")).toHaveLength(1);
    expect(all(laid, "card").map((x) => [x.b.from, x.b.to])).toEqual([[ZONE.hand, ZONE.played]]);
  });

  it("tells the bars of a card that puts them up as his gate comes down, not after it has gone (a real Put Up Bars)", () => {
    const { laid } = coldOpen().act("Put Up Bars");
    const [act] = all(laid, "pose");
    expect(cageCue(laid, "barsUp").at - act!.c.at).toBe(ACT_LEAD);
  });

  it("pops the Loud number's Fright on every thing in one cue, after the scare's blow, the near ones first (a real Surprise!)", () => {
    const f = coldOpen();
    const target = f.weakest;
    const things = enc(f.o).enemies.map((e) => e.uid as number);
    const { laid } = f.act("Surprise!", target);
    const pops = all(laid, "hit");
    expect(pops.map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(target), 5], ...things.map((u) => [thingFigure(u), 1])]);
    // The Loud's pops are one cue, a moment after the blow, pass along the row at 40 to 80 ms a place, and take no
    // attacker's weight.
    const loud = pops.slice(1);
    // Regression (a listener, 2026-12-23): one Surprise! was heard to land twice, on the blow and again on its noise.
    expect(all(laid, "sound").filter((x) => x.b.sound === "fright.land").map((x) => x.c)).toEqual([pops[0]!.c]);
    expect(new Set(loud.map((x) => x.c))).toEqual(new Set([loud[0]!.c]));
    expect(loud[0]!.c.at).toBeGreaterThan(pops[0]!.c.at);
    for (const x of loud) expect(x.b.by).toBeNull();
    // From the one he has just scared, whom he stands at.
    expect(loud.find((x) => x.b.after === 0)!.b.who).toBe(thingFigure(target));
    const after = loud.map((x) => x.b.after!).sort((a, b) => a - b);
    for (const [i, ms] of after.slice(1).entries()) expect([ms - after[i]! >= 40, ms - after[i]! <= 80]).toEqual([true, true]);
  });

  it("runs a thing into the cage after the card's beats: its flight and its stamp (a real second Surprise!)", () => {
    const f = coldOpen();
    const thing = f.weakest;
    f.act("Surprise!", thing);
    const { laid, after } = f.act("Surprise!", thing);
    expect(cageOf(after)!.things.find((x) => x.uid === thing)!.inCage).toBe(true);
    const ran = cageCue(laid, "ran");
    // Regression (2026-12-23, seen on a film): its panic was heard on the blow and again on the card's own noise.
    expect(all(laid, "hit").filter((x) => x.b.who === thingFigure(thing)).map((x) => x.b.amount)).toEqual([5, 1]);
    expect(all(laid, "sound").filter((x) => x.b.sound === "fright.panic").map((x) => x.c.at)).toEqual([all(laid, "hit")[0]!.c.at]);
    // He waited by it for that, and runs home behind it.
    expect(beatsOf(all(laid, "attack")[0]!.c, "pose")).toMatchObject([{ who: HERO, pose: staying("beast_surprise") }]);
    expect(beatsOf(ran, "pose")).toMatchObject([{ who: HERO, pose: CHASE }, { who: thingFigure(thing), pose: FLEES, as: "hit" }]);
    expect(beatsOf(ran, "status")).toEqual([{ beat: "status", who: thingFigure(thing), glyph: "runs", delta: 1 }]);
    // Every pop and his attack come before it; only the card's last flight (none: it stays out) may follow.
    const fright = laid.filter((c) => c.beats.some((b) => b.beat === "hit" || b.beat === "attack"));
    expect(fright.length).toBeGreaterThan(0);
    for (const c of fright) expect(c.seq).toBeLessThan(ran.seq);
    expect(ran.at).toBeGreaterThanOrEqual(Math.max(...fright.map((c) => c.at)));
    // It went past what it breaks at: the landing that did it stamps the push it gained.
    expect(all(laid, "status").some((x) => x.b.who === thingFigure(thing) && x.b.glyph === "push")).toBe(true);
  });

  // The clean break (2026-12-22, the cards round's Part 2b): a run-in with no panic is told from a panicked one, and a
  // stop and a halved push are seen on their thing as they land, each under the mark it then wears.
  it("tells a clean run-in from a panicked one, and stamps a stop and a halved push on their thing", () => {
    const f = foeFight(["moth", "moth"]);
    const [view, obs] = [playerView(f.s), beastObs(observe(game, f.s))];
    const [a, b] = f.things as [number, number];
    const laid = layOut(view, [block("play", fright(a, 8, 0), fright(b, 8, 0), cage("panicked", 3, b), cage("ran", 1, a), cage("ran", 1, b), cage("clean:stopped", 0, a), cage("calmed", 3, b), cage("clean:halved", 0, b))], obs, obs);
    const stamps = all(laid, "status").map((x) => [x.b.who, x.b.glyph]);
    expect(stamps).toEqual([
      [thingFigure(b), "push"],
      [thingFigure(a), "into"],
      [thingFigure(b), "runs"],
      [thingFigure(a), "oneShort"],
      [thingFigure(b), "calm"],
      [thingFigure(b), "push"],
    ]);
  });

  // Regression (2026-12-22): what the Doorman let in ran on to the stage and was struck white for "-198", the nerve that
  // had gone while it waited at the gate.
  it("pops no Fright on a thing that waited at the gate as it comes in, only what lands on it after", () => {
    const f = foeFight(["moth"]);
    const [view, obs] = [playerView(f.s), beastObs(observe(game, f.s))];
    const [a] = f.things as [number];
    const laid = layOut(view, [block("enemyAct", cage("arrived", 1, a), nerveGone(a, 3, 5)), block("play", fright(a, 2, 3))], obs, obs);
    expect(all(laid, "hit").map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(a), 2]]);
  });

  // 2026-12-22, asked for: "let each step out through it, blink, and take its place".
  it("brings what the Doorman Unlocked lets in out of his own little door, and everyone else on from the stage's edge", () => {
    const { view, obs } = handOpen();
    const came = (them: string) => {
      const room = { ...obs, screen: { ...enc(obs), enemies: [{ uid: 1, enemy: them, intent: null }] } } as unknown as BeastObs;
      const arrived = { e: "arrived", enemy: 9, def: thingId("moth"), hp: 10, cast: null, from: null } as unknown as BeastEvent;
      return all(layOut(view, [block("enemyAct", arrived, cage("arrived", 1, 9))], room, room), "arrive").map((x) => x.b);
    };
    expect(came(BOSSES_LATER.enemies.unlocked)).toEqual([{ beat: "arrive", who: thingFigure(9), from: "right", out: expect.objectContaining({ of: thingFigure(1) }) }]);
    expect(came(BOSSES_LATER.enemies.doorman)).toEqual([{ beat: "arrive", who: thingFigure(9), from: "right" }]);
  });

  // 2026-12-23, asked for so: the white lifts from an empty room, and what is in it comes out, with its sound, and is out before
  // his hand goes.
  it("lets the light fall on the empty room, then has SCP-3125 unfold with its sound, and waits for it", () => {
    const { view, obs } = handOpen();
    const { scp3125 } = BOSSES_LATER.enemies;
    const arrived = { e: "arrived", enemy: 9, def: scp3125, hp: 1, cast: null, from: null } as unknown as BeastEvent;
    const gone = { e: "defeated", enemy: 8, how: "fled" } as unknown as BeastEvent;
    const laid = layOut(view, [block("endTurn", arrived, cage("entered", 1, 9), gone)], obs, obs);
    const after = LIGHT_FALLS + STANDS_EMPTY;
    expect(all(laid, "pose").map((x) => x.b)).toEqual([{ beat: "pose", who: thingFigure(9), pose: "unfolds", ms: UNFOLDS, after }]);
    expect(all(laid, "sound").filter((x) => x.b.sound === "thing.arrive.boss").map((x) => x.b.after)).toEqual([after]);
    expect(all(laid, "hold").map((x) => x.b.ms)).toEqual([INTO_THE_LIGHT, LIGHT_FULL, after + UNFOLDS]);
  });

  // Regression (seen on film, 2026-12-23): as SCP-3125's part was shut in, Ruth, her desk and her laptop were there in the
  // same moment, and the script's first line with them.
  it("lets a breath go by after the door shuts on SCP-3125's part, then has Ruth run in, and waits for her", () => {
    const { view, obs } = handOpen();
    const { scp3125, terminal } = BOSSES_LATER.enemies;
    const room = { ...obs, screen: { ...enc(obs), enemies: [{ uid: 1, enemy: scp3125, intent: null }] } } as unknown as BeastObs;
    const arrived = { e: "arrived", enemy: 9, def: terminal, hp: 1, cast: null, from: null } as unknown as BeastEvent;
    const laid = layOut(view, [block("endTurn", cage("shut", 1), caged(1), arrived), cage("script", 1)], room, room);
    const [comes] = all(laid, "arrive");
    expect(comes!.b).toEqual({ beat: "arrive", who: thingFigure(9), from: "right", by: { pose: "runsIn", ms: ROOM_ACTS.runsIn.ms } });
    const quiet = all(laid, "hold").map((x) => x.b.ms);
    expect(Math.max(...quiet)).toBeGreaterThanOrEqual(1000);
    // She sits at her desk with the lid up as it ends, as she does from then on.
    expect(ruthAt(0).far).toBe(1);
    expect({ ...ruthAt(ROOM_ACTS.runsIn.ms), stride: 0 }).toEqual(ruthAt(null));
  });

  // The card SCP-3125's field takes is seen going to it (and the Grey Man's into his palm: grey-man.test.tsx).
  it("flies the card a field takes into SCP-3125's part, and to the discard pile under any other", () => {
    const { view, obs } = handOpen();
    const card = enc(obs).hand[0]!.uid as unknown as number;
    const taken = (enemy: string) => {
      const room = { ...obs, screen: { ...enc(obs), enemies: [{ uid: 1, enemy, intent: null }] } } as unknown as BeastObs;
      return all(layOut(view, [block("play", moved(card, "hand", "discard"), cage("field", 1))], room, room), "card").map((x) => [x.b.from, x.b.to]);
    };
    expect(taken(BOSSES_LATER.enemies.scp3125)).toEqual([[ZONE.hand, ZONE.field]]);
    expect(taken(BOSSES_LATER.enemies.doorman)).toEqual([[ZONE.hand, ZONE.discard]]);
  });

  // Regression (seen on film, 2026-12-23): as the Doorman was shut in for good, what was still loose was there in one
  // picture and gone in the next, without a sound, and the room's door opened on it.
  it("has what is still loose run out of the room as the Doorman is shut in for good, each heard, and the room empty before its door opens", () => {
    const { view, obs } = handOpen();
    const { unlocked, door } = BOSSES_LATER.enemies;
    const yard = { ...obs, screen: { ...enc(obs), enemies: [unlocked, "beast_moth", "beast_moth"].map((enemy, k) => ({ uid: k + 1, enemy, intent: null })) } } as unknown as BeastObs;
    const gone = (enemy: number) => ({ e: "defeated", enemy, how: "fled" }) as unknown as BeastEvent;
    const opens = { e: "arrived", enemy: 9, def: door, hp: 1, cast: null, from: null } as unknown as BeastEvent;
    const laid = layOut(view, [block("endTurn", cage("shut", 1), caged(1), gone(2), gone(3), opens)], yard, yard);
    const goes = all(laid, "defeat").filter((x) => x.b.how === "flee");
    expect(goes.map((x) => x.b)).toEqual([2, 3].map((uid) => expect.objectContaining({ who: thingFigure(uid), by: expect.objectContaining({ pose: RUNS_OFF }) })));
    expect(all(laid, "sound").filter((x) => x.b.sound === "thing.flees").map((x) => x.c.at)).toEqual(goes.map((x) => x.c.at));
    const opened = laid.find((c) => eventOf(c)?.e === "arrived")!;
    expect(opened.at).toBeGreaterThan(goes.at(-1)!.c.at + RUNS_OFF_MS);
    // As asked, 2026-12-24: the door that shuts him in for good is the stillest of all, so nobody runs before that is over.
    const slam = laid.find((c) => eventOf(c)?.e === "defeated")!;
    expect(goes[0]!.c.at - slam.at).toBeGreaterThan(LAST_DOOR.boss.still);
    // It starts where it stands, is off in a moment, and is out of the picture as it ends.
    const runs = (t: number) => foeActOf(RUNS_OFF)!.at(t, null).across ?? 0;
    expect([runs(0), Math.abs(runs(120)) < 0.1, runs(RUNS_OFF_MS) > 8]).toEqual([0, true, true]);
  });

  // 2026-12-24, as asked: "it decides the run, so it is the loudest and the stillest of all", and he goes with what he fought by.
  it("slams the door on the Doorman for good as it does for no other, with what he fought by under it, whichever way he fights", () => {
    const { view, obs } = handOpen();
    const opens = { e: "arrived", enemy: 9, def: BOSSES_LATER.enemies.door, hp: 1, cast: null, from: null } as unknown as BeastEvent;
    const own = GATE_WAYS.map((way) => {
      const yard = { ...obs, screen: { ...enc(obs), enemies: [{ uid: 1, enemy: RISEN[way], intent: null }] } } as unknown as BeastObs;
      const laid = layOut(view, [block("endTurn", cage("shut", 1), caged(1), opens)], yard, yard), slam = laid.find((c) => eventOf(c)?.e === "defeated")!;
      expect(all(laid, "pose").map((x) => x.b.pose)[0], way).toBe(DOOR_WINS);
      expect(beatsOf(slam, "defeat")[0], way).toMatchObject({ force: 1 });
      expect(laid.find((c) => eventOf(c)?.e === "arrived")!.at - slam.at, way).toBeGreaterThan(LAST_DOOR.boss.still);
      const heard = beatsOf(slam, "sound").map((s) => s.sound);
      expect(heard.slice(0, HIS_SLAM.length), way).toEqual(HIS_SLAM.map((s) => s.sound));
      return heard.slice(HIS_SLAM.length).join();
    });
    expect(new Set(own).size).toBe(GATE_WAYS.length);
  });

  // 2026-12-24, as asked: all six fell with one and the same sound; what each is made of goes down with it. SCP-1471 does not go
  // down: his camera is heard as it goes off and on again over it.
  it("has each act's boss go down with a sound of its own, as its figure does, once however many of it one door shuts in", () => {
    const { view, obs } = handOpen();
    const bosses = game.content.acts.slice(0, 2).flatMap((a) => bossesOf(a).map((b) => game.content.cases[b.fallback]!.enemies.map((e) => e.enemy as string).find((e) => PACK_BOSSES.has(e))!));
    const own = bosses.map((enemy) => {
      const room = { ...obs, screen: { ...enc(obs), enemies: [1, 2].map((uid) => ({ uid, enemy, intent: null })) } } as unknown as BeastObs;
      const slam = layOut(view, [block("endTurn", cage("shut", 2), caged(1), caged(2))], room, room).find((c) => eventOf(c)?.e === "defeated")!;
      const falls = beatsOf(slam, "sound").filter((s) => /^(fall|film)\./.test(s.sound)), { off, on } = offAir(LAST_DOOR.boss.still);
      expect(falls.map((s) => s.after), enemy).toEqual(enemy === SCP_1471 ? [off, on] : [GOES_DOWN]);
      return falls[0]!.sound;
    });
    expect(new Set(own).size).toBe(6);
  });

  // Regression (seen on film, 2026-12-23): on the script's last turn each spider was there in one picture and gone in the
  // next, from the front of the line, without a sound, and the ending cut in on the last.
  it("has the spiders fall apart one after another as the script ends, each a little higher than the one before, and a breath after the last", () => {
    const { view, obs } = handOpen();
    const { spider, terminal } = BOSSES_LATER.enemies;
    const room = { ...obs, screen: { ...enc(obs), enemies: [spider, spider, spider, terminal].map((enemy, k) => ({ uid: k + 1, enemy, intent: null })) } } as unknown as BeastObs;
    const gone = (enemy: number) => ({ e: "defeated", enemy, how: "fled" }) as unknown as BeastEvent;
    const laid = layOut(view, [block("endTurn", gone(3), gone(2), gone(1), gone(4))], room, room);
    const goes = all(laid, "defeat");
    expect(goes.map((x) => x.b)).toEqual([3, 2, 1].map((uid) => expect.objectContaining({ who: thingFigure(uid), by: expect.objectContaining({ pose: "goesOut" }) })));
    const rates = all(laid, "sound").filter((x) => x.b.sound === "spider.gone").map((x) => x.b.rate!);
    expect(rates).toHaveLength(3);
    expect([...rates].sort((a, b) => a - b)).toEqual(rates);
    expect(new Set(rates).size).toBe(3);
    // Ruth sits there until the page turns: she slid off to the right with her desk.
    expect(goes).toHaveLength(3);
    const still = (l: typeof laid) => all(l, "hold").some((x) => x.b.ms >= 1000);
    expect(still(laid)).toBe(true);
    // With every spider in its cell there is nobody to go, and the room is as still before the ending.
    expect(still(layOut(view, [block("endTurn", gone(4))], room, room))).toBe(true);
    // The view has let her go by then, as it has them: she is on the stage until the ending, and they are not.
    const left = { obs: room, shown: room, view: { ...view, encounter: { ...view.encounter!, enemies: [] } } } as unknown as Model;
    expect(standing(left).map((e) => e.enemy)).toEqual([terminal]);
  });

  // Regression (seen on film, 2026-12-23): the first spider of SCP-3125's room ran in from the stage's right edge, through
  // Ruth and her desk, and the star it comes out of did nothing.
  it("tears the star open where it stands, brings each spider out of it and closes it behind the last", () => {
    const { view, obs } = handOpen();
    const { portal, spider, terminal } = BOSSES_LATER.enemies;
    const room = (them: readonly string[]) => ({ ...obs, screen: { ...enc(obs), enemies: them.map((enemy, k) => ({ uid: k + 1, enemy, intent: null })) } }) as unknown as BeastObs;
    const arrived = (def: string) => ({ e: "arrived", enemy: 9, def, hp: 10, cast: null, from: null }) as unknown as BeastEvent;
    const star = thingFigure(2);
    const opens = all(layOut(view, [arrived(portal)], room([terminal]), room([terminal])), "arrive").map((x) => x.b);
    expect(opens).toEqual([{ beat: "arrive", who: thingFigure(9), from: "right", by: expect.objectContaining({ pose: "tearsOpen" }) }]);
    const o = room([terminal, portal]);
    const comes = layOut(view, [arrived(spider)], o, o);
    expect(all(comes, "arrive").map((x) => x.b)).toEqual([{ beat: "arrive", who: thingFigure(9), from: "right", by: expect.objectContaining({ pose: "comesOut", at: [star] }) }]);
    expect(all(comes, "pose").map((x) => [x.b.who, x.b.pose])).toEqual([[star, "yields"]]);
    const shuts = all(layOut(view, [{ e: "defeated", enemy: 2, how: "fled" } as unknown as BeastEvent], o, o), "defeat").map((x) => x.b);
    expect(shuts).toEqual([expect.objectContaining({ who: star, by: expect.objectContaining({ pose: "closesUp" }) })]);
    // On its way it is never further from its place than the star is.
    const { comesOut } = ROOM_ACTS;
    for (const across of [1.4, -0.8]) for (let t = 0; t <= comesOut.ms; t += 20) {
      const x = comesOut.at(t, { across, up: 0.9, tall: 1.6 }).across!;
      expect(x * Math.sign(across)).toBeGreaterThanOrEqual(0);
      expect(Math.abs(x)).toBeLessThanOrEqual(Math.abs(across));
    }
    for (const act of [ROOM_ACTS.tearsOpen, comesOut, ROOM_ACTS.yields]) {
      const { tall = 1, wide = 1, across = 0, up = 0, attack = 0, tip = 0 } = act.at(act.ms, null) as FoePose;
      for (const [is, rest] of [[tall, 1], [wide, 1], [across, 0], [up, 0], [attack, 0], [tip, 0]] as const) expect(is).toBeCloseTo(rest, 1);
    }
  });

  it("has a held door hit him for its price, which Block does not stop, before the door shuts (a real hold)", () => {
    const { f, thing, price } = shortCage();
    const { laid } = f.act("hold");
    const held = cageCue(laid, "held");
    expect(beatsOf(held, "hit")).toEqual([{ beat: "hit", who: HERO, amount: price, blocked: false, by: null, force: blowForce(price) }]);
    // His health lost is told once: the player's own `hp` gives no beat of its own.
    expect(all(laid, "hit").filter((x) => x.b.who === HERO && x.c.seq < cageCue(laid, "shut").seq)).toHaveLength(1);
    const cell = all(laid, "defeat");
    expect(cell.map((x) => x.b.who)).toEqual([thingFigure(thing)]);
    expect(cell[0]!.c.at).toBeGreaterThan(held.at);
  });

  // Asked for 2026-12-23: "Each kind has its voice", so that with his eyes shut he knows who hit him.
  it("lands each kind of body on him with its own sound on the blow, and a boss and what only stands with the blow's alone", () => {
    const heard = (key: string): readonly string[] => {
      const f = new Fight(foeFight([key], [], { hp: 200 }).s);
      for (let n = 0; n < 6; n++) {
        const { laid } = f.act("press");
        const blow = all(laid, "hit").find(({ b }) => b.who === HERO && b.force !== undefined && !b.blocked);
        if (blow === undefined) continue;
        const lunge = all(laid, "sound").filter((x) => x.c.seq < blow.c.seq && x.b.instead).at(-1)!;
        return [...beatsOf(lunge.c, "sound").map((b) => b.sound), ...beatsOf(blow.c, "sound").map((b) => b.sound).filter((s) => s !== "blow.deep")];
      }
      throw new Error(`${key} never hit him`);
    };
    const kinds = { moth: "person", vents: "paws", rats: "heap", scp_173: "stone", guard: "person" } as const;
    for (const [key, kind] of Object.entries(kinds)) expect(heard(key), key).toEqual([`comes.${kind}`, "hit.beast", `lands.${kind}`]);
    expect(heard("bear")).toEqual(["thing.lunge", "hit.beast"]);
    // A boss sets out with his own sound before that (2026-12-24, as asked), and lands as ever.
    expect(heard("director")).toEqual(["comes.person", "thing.lunge", "hit.beast"]);
  });

  // Asked for 2026-12-24: he was heard to run up on rubber soles and to land a boot, and he shoots.
  it("has the Fox Captain fire one shot for Sidearm and three close together for Open Fire, no two at one pitch, through Block too", () => {
    const f = new Fight(foeFight(["captain"], [], { hp: 200 }).s), fired = new Set<number>();
    for (let n = 0; n < 6; n++) {
      const { laid } = f.act("press"), hits = all(laid, "hit").filter(({ b }) => b.who === HERO), shots = all(laid, "sound").filter(({ b }) => b.sound === "gun.shot");
      if (hits.length === 0) continue;
      fired.add(shots.length);
      expect(shots.map(({ c }) => c.seq)).toEqual([...new Set(hits.map(({ c }) => c.seq))]);
      expect(new Set(shots.map(({ b }) => b.rate)).size).toBe(shots.length);
      for (const [i, { c }] of shots.entries()) if (i > 0) expect(c.at - shots[i - 1]!.c.at).toBeLessThan(200);
      const heard = all(laid, "sound").filter(({ b }) => (b.gain ?? 0) > -60).map(({ b }) => b.sound);
      for (const s of ["comes.person", "lands.person", "thing.lunge"]) expect(heard).not.toContain(s);
    }
    expect([...fired].sort()).toEqual([1, 3]);
  });

  // Asked for 2026-12-24: SCP-1471's blow is the heaviest it has, and there is silence right after it.
  it("strikes him with SCP-1471's own blow, by his card and by the turn's end, and the music is gone from there on", () => {
    for (const how of ["Put Up Bars", "press"]) {
      const s = edit(foeFight(["scp_1471"], ["put_up_bars"]).s, (_es, c) => void (Object.values(c.foes!)[0]!.away = 1));
      const { laid } = new Fight(s).act(how), blow = all(laid, "hit").find(({ b }) => b.who === HERO)!;
      const own = all(laid, "sound").filter(({ b }) => b.sound === "follows.strikes");
      expect(own.map(({ b }) => [b.instead, b.dip]), how).toEqual([[true, FOLLOWS_STRIKES.dip]]);
      expect(all(laid, "sound").map(({ b }) => b.sound), how).not.toContain("thing.lunge");
      const { b, c } = own[0]!, lands = b.lands === undefined ? c.at + FOE_LEAD : c.at + c.dur;
      expect(Math.abs(lands - blow.c.at), `${how}: its arms are down as the blow lands`).toBeLessThan(40);
      expect(c.at + b.dipFor! - blow.c.at, how).toBeGreaterThan(1500);
      // "Short, then it is far away again", and it takes no step for it: its arms are up till what follows the blow is told.
      let told: CageTold | null = null, over: number | null = null;
      for (const cue of laid) if (((told = toldAfter(told, cue)), told?.blowOver === true)) over ??= cue.at;
      expect(all(laid, "attack"), how).toEqual([]);
      const pose = all(laid, "pose").find(({ b }) => b.pose === "strikes")!;
      expect([over! > blow.c.at + 300, over! < pose.c.at + pose.b.ms!], `${how}: ${over}`).toEqual([true, true]);
    }
  });

  // Regression (every boss's sounds measured, 2026-12-24): SCP-3199 came in with nothing heard, since its eggs come in by the same
  // event and are silent; and SCP-682 came out of the Doorman's line as quietly as a chair, under a hand dealt.
  it("has every boss heard as it comes in, SCP-3199 and SCP-682 among them, and an egg only as it is laid", () => {
    const idle = foeFight(["bear"]), obs = beastObs(observe(game, idle.s)), view = playerView(idle.s);
    const sounds = (def: string, ...before: BeastEvent[]) => {
      const comes = { e: "arrived", enemy: 20, def, hp: 10, cast: null, from: null } as unknown as BeastEvent;
      const own = all(layOut(view, [block("endTurn", ...before, comes)], obs, obs), "sound").map(({ b }) => b), said = soundOf(comes as GameEvent);
      return [...(said === null || own.some((b) => b.instead === true) ? [] : [said]), ...own.map((b) => b.sound)];
    };
    for (const boss of PACK_BOSSES) expect(sounds(boss).length, boss).toBeGreaterThan(0);
    for (const def of ["beast_a2_scp_3199", "beast_a3_scp_682"]) expect(sounds(def), def).toContain("thing.arrive.boss");
    // 2026-12-24, as asked: each comes in with a sound of its own before the common one; the Doorman's later forms and SCP-3125 have their own ways in.
    const walkIn = [...PACK_BOSSES].filter((boss) => soundOf({ e: "arrived", enemy: 20, def: boss, hp: 10, cast: null, from: null } as unknown as GameEvent) === "thing.arrive.boss" || boss === "beast_a2_scp_3199");
    expect(walkIn.length).toBeGreaterThanOrEqual(6);
    expect(new Set(walkIn.map((boss) => sounds(boss)[0])).size).toBe(walkIn.length);
    for (const boss of walkIn) expect(sounds(boss).slice(1), boss).toEqual(["thing.arrive.boss"]);
    expect(sounds("beast_a2_scp_3199", { e: "mech", by: "cage", ev: "sign", n: 1, about: { foe: 1, own: { foe: 1, kind: "lays", on: { thing: 1 } } } } as unknown as BeastEvent)).not.toContain("thing.arrive.boss");
  });

  // Asked for 2026-12-23: "eyes shut, one tells who came"; of several the second and third 3 dB softer, and never more than three.
  it("brings each kind of body in with its own sound at its own moment, three of a crowd at most, and a boss as ever", () => {
    const idle = foeFight(["bear"]);
    const obs = beastObs(observe(game, idle.s)), view = playerView(idle.s);
    const arrives = (key: string, i: number, from: unknown = null) => ({ e: "arrived", enemy: 20 + i, def: keyed(key), hp: 10, cast: null, from }) as unknown as BeastEvent;
    const heard = (keys: readonly string[], from: unknown = null) => all(layOut(view, [block("endTurn", ...keys.map((k, i) => arrives(k, i, from)))], obs, obs), "sound").map(({ b, c }) => ({ sound: b.sound, gain: b.gain ?? 0, after: b.after ?? 0, instead: b.instead === true, at: c.at }));
    const kinds = { moth: "person", vents: "paws", rats: "heap", scp_173: "stone", guard: "person" } as const;
    for (const [key, kind] of Object.entries(kinds)) expect(heard([key]).map((x) => x.sound), key).toEqual([`enters.${kind}`]);
    expect(heard(["bear"]).map((x) => x.sound)).toEqual(["thing.arrive"]);
    expect(heard(["director"]).map((x) => x.sound)).toEqual(["comes.person", "thing.arrive.boss"]);
    const crowd = heard(["moth", "bear", "guard", "moth", "chair"]);
    expect(crowd.map((x) => [x.sound, x.gain])).toEqual([["enters.person", 0], ["thing.arrive", -3], ["enters.person", -3]]);
    expect(new Set(crowd.map((x) => x.at)).size, "each as it is seen to come").toBe(3);
    // By the side door: the door's own sound stays, and the steps are behind it.
    const [byDoor] = heard(["guard"], AT_THE_DOOR.at);
    expect(byDoor).toMatchObject({ sound: "enters.person", instead: false });
    expect(byDoor!.after).toBeGreaterThan(100);
  });

  // Regression (seen on film, 2026-12-23): he stood grinning at 0 health for a second, and then the page of the lost run came.
  it("lays him out for the blow that ends the run, after it is seen and a breath before the page, and for no other", () => {
    const lost = (level: MotionLevel): Played => {
      const p = new Fight(foeFight(["bear"], [], { hp: 1 }).s).act("press", null, level);
      expect(p.after.screen.view).toBe("over");
      return p;
    };
    const { laid } = lost("lively");
    const fall = all(laid, "pose").filter(({ b }) => b.pose === FALLS), blow = all(laid, "hit").filter(({ b }) => b.who === HERO).at(-1)!, cut = all(laid, "cut")[0]!;
    expect(fall.length).toBe(1);
    const from = fall[0]!.c.at + (fall[0]!.b.after ?? 0), down = from + LANDS * FALLS_MS;
    expect(from).toBeGreaterThan(blow.c.at);
    // His health is gone with the blow, not after his fall.
    expect(laid.find((c) => { const e = eventOf(c); return e?.e === "hp" && e.unit.unit === "player"; })!.at).toBe(blow.c.at);
    expect(cut.c.at - down).toBeGreaterThan(400);
    expect(cut.c.at - down).toBeLessThan(1200);
    // Who struck him is home again by then, from the far end of the room too (filmed 2026-12-24: he hung halfway, before the cage).
    const [landed] = laid.flatMap((c) => Object.values(c.blows ?? {})).flat().filter((b) => b.who === HERO).slice(-1);
    expect(landed!.at + landed!.dur + walkMs(1000, 1000)).toBeLessThan(cut.c.at);
    // He is still down as the page turns.
    expect(cut.c.at + cut.c.dur).toBeLessThan(from + FALLS_MS);
    expect(all(lost("off").laid, "pose").filter(({ b }) => b.pose === FALLS)).toEqual([]);
    const hurt = new Fight(foeFight(["bear"], [], { hp: 60 }).s).act("press", null, "lively");
    expect(all(hurt.laid, "hit").some(({ b }) => b.who === HERO)).toBe(true);
    expect(all(hurt.laid, "pose").filter(({ b }) => b.pose === FALLS)).toEqual([]);
  });

  it("lets a burst cage's things out each in its own body's way, with their Cornered stamp and their nerve back (a real press)", () => {
    const { f, thing } = shortCage();
    const { laid } = f.act("press");
    const burst = cageCue(laid, "burst");
    expect(beatsOf(burst, "pose")).toEqual([{ beat: "pose", who: thingFigure(thing), pose: BURSTS, as: "attack", ms: expect.any(Number) }]);
    expect(beatsOf(burst, "status")).toEqual([{ beat: "status", who: thingFigure(thing), glyph: "cornered", delta: expect.any(Number) }]);
    expect(beatsOf(burst, "heal").map((b) => b.who)).toEqual([thingFigure(thing)]);
    // The Cornered and the nerve given back before it stamp and pop nothing of their own.
    const parts = laid.filter((c) => c.seq < burst.seq && (eventOf(c)?.e === "status" || (eventOf(c)?.e === "hp" && (eventOf(c) as { cause: string }).cause === "heal")));
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.flatMap((c) => c.beats)).toEqual([]);
  });

  it("shuts the door on a calmed cage: his slam, then its defeat pose, which stays (a real Duck and press)", () => {
    const f = coldOpen();
    const thing = f.weakest;
    f.act("Surprise!", thing);
    f.act("Surprise!", thing);
    f.act("Put Up Bars");
    const duck = f.act("Duck");
    expect(beatsOf(cageCue(duck.laid, "calmed"), "status")).toEqual([{ beat: "status", who: thingFigure(thing), glyph: "calm", delta: 1 }]);
    const { laid } = f.act("press");
    const slam = cageCue(laid, "shut");
    expect(beatsOf(slam, "pose")).toMatchObject([{ who: HERO, pose: DOOR }]);
    const [fall] = all(laid, "defeat");
    expect(fall!.b).toEqual({ beat: "defeat", who: thingFigure(thing), how: "fall", weight: "medium" });
    // What the door does, its bars and then its cell, waits until it lands.
    expect(laid.find((c) => c.seq > slam.seq && c.beats.length > 0)!.at - slam.at).toBe(ACT_LEAD);
    expect(fall!.c.at).toBeGreaterThanOrEqual(slam.at + ACT_LEAD);
    // Nothing after it takes the caged thing off the stage, nor moves it.
    const after = laid.filter((c) => c.seq > fall!.c.seq).flatMap((c) => c.beats);
    expect(after.filter((b) => (b.beat === "defeat" || b.beat === "arrive" || b.beat === "pose" || b.beat === "attack" || b.beat === "turn") && "who" in b && b.who === thingFigure(thing))).toEqual([]);
    expect(after.filter((b) => b.beat === "cut")).toEqual([]);
  });

  // Regression (2026-12-22): the bars its cell takes are told between the door and what it caught, and the things behind it
  // went down one after another, 400 ms apart.
  it.each([["no bars", []], ["the bars its cell takes", [cage("taken", 8)]], ["those, and Scaffolding's", [cage("taken", 8), cage("barsUp", 6)]]] as const)("gives a press that shuts on two his slam and two defeat beats at once, that stay, with %s told between", (_, bars) => {
    const { view, obs, things } = handOpen();
    const [a, b] = things as [number, number];
    const log = [block("endTurn", cage("shut", 2), ...bars, caged(a), caged(b), moved(9, "hand", "discard"))];
    const laid = layOut(view, log, obs, obs);
    const falls = all(laid, "defeat");
    expect(falls.map((x) => x.b)).toEqual([
      { beat: "defeat", who: thingFigure(a), how: "fall", weight: "medium", force: slamOf(2) },
      { beat: "defeat", who: thingFigure(b), how: "fall", weight: "medium" },
    ]);
    // One cell: both on one cue, the first caged event's, after his slam on the shut's own.
    expect(falls[1]!.c).toBe(falls[0]!.c);
    expect(eventOf(falls[0]!.c)).toMatchObject({ e: "defeated", enemy: a });
    expect(falls[0]!.c.at).toBe(cageCue(laid, "shut").at + ACT_LEAD);
    // Regression (2026-12-22): the slam was heard as he set off for the door, 0.3 s before it hit.
    expect(all(laid, "sound").map((x) => [x.b.sound, x.c === falls[0]!.c])).toEqual([["beast.leaps", false], ["door.shut", true], ["door.quake", true]]);
    const after = laid.filter((c) => c.seq > falls[0]!.c.seq).flatMap((c) => c.beats);
    expect(after.filter((x) => x.beat === "defeat" || x.beat === "cut" || x.beat === "arrive")).toEqual([]);
  });

  it("locks A Hundred Days' one with no door's slam, holds the fight's last cell before the cut, and sits a boss down as a boss", () => {
    const { view, obs } = handOpen();
    const boss = { ...obs, screen: { ...enc(obs), enemies: [{ uid: 1, enemy: "beast_grey", intent: null }] } } as unknown as BeastObs;
    const reward = { ...obs, screen: { view: "reward" } } as unknown as BeastObs;
    const log = [block("play", moved(4, "hand", "resolving"), cage("locked", 1, 1), cage("taken", 6), caged(1), moved(4, "resolving", "exhausted")), block("encounterEnd", { e: "encounterEnded", result: "victory", way: "passed", turn: 9 } as never)];
    const laid = layOut(view, log, reward, boss);
    const lock = cageCue(laid, "locked");
    const cell = laid.find((c) => eventOf(c)?.e === "defeated")!;
    expect(beatsOf(cell, "defeat")).toEqual([{ beat: "defeat", who: thingFigure(1), how: "fall", weight: "boss", force: 1 }]);
    expect(beatsOf(cell, "hold").some((h) => h.ms >= 500)).toBe(true);
    expect(all(laid, "sound").map((x) => x.b.sound)).toEqual(["beast.leaps", "door.boss", "fall.photograph", "fight.won"]);
    // Regression (G2 r1 p1, the first-timer, 2026-12-17): at motion off the last cell held nothing, and the page cut to
    // the reward as the door shut.
    const off = layOut(view, log, reward, boss, "off").find((c) => eventOf(c)?.e === "defeated")!;
    expect(beatsOf(off, "hold").some((h) => h.ms >= readMs(1))).toBe(true);
    expect(cell.at).toBeGreaterThan(lock.at);
    expect(all(laid, "pose").filter((x) => x.b.pose === "attack")).toEqual([]);
    // A card used up flies on from played to the used-up pile.
    expect(all(laid, "card").map((x) => [x.b.from, x.b.to])).toEqual([[ZONE.hand, ZONE.played], [ZONE.played, ZONE.exhausted]]);
  });

  // Regression (G2 r1, 2026-12-17): the cue table found a thing's definition in Act 1 alone, so a later act's boss
  // (SCP-3125 at the front gate, the Director) fell as a medium thing with a plain blow. It reads the game the run plays
  // (acts.ts `gameAt`).
  it("sits the later acts' bosses down as bosses, read from the game the run plays", () => {
    const { view, obs } = handOpen();
    for (const enemy of [BOSSES_LATER.enemies.scp3125, BOSSES_LATER.enemies.director]) {
      const boss = { ...obs, screen: { ...enc(obs), enemies: [{ uid: 1, enemy, intent: null }] } } as unknown as BeastObs;
      const reward = { ...boss, screen: { view: "reward" } } as unknown as BeastObs;
      const log = [block("play", moved(4, "hand", "resolving"), cage("locked", 1, 1), caged(1), moved(4, "resolving", "exhausted")), block("encounterEnd", { e: "encounterEnded", result: "victory", way: "passed", turn: 9 } as never)];
      const cell = layOut(view, log, reward, boss).find((c) => eventOf(c)?.e === "defeated")!;
      expect(beatsOf(cell, "defeat"), enemy as string).toMatchObject([{ beat: "defeat", who: thingFigure(1), how: "fall", weight: "boss" }]);
    }
  });

  // As asked, 2026-12-23: the door that wins a fight gets more room than any other, and a boss's the most (last-door.ts).
  // The thumb is a boss's alone (as asked, 2026-12-23).
  it("tells the door that wins: the slam, a stillness, his turn to the lens with the win's sound, his thumb up for a boss alone, and only then the page", () => {
    const { view, obs } = handOpen();
    const room = (enemy: string, more: object = {}) => ({ ...obs, screen: { ...enc(obs), enemies: [{ uid: 1, enemy, intent: null }], ...more } }) as unknown as BeastObs;
    const reward = { ...obs, screen: { view: "reward" } } as unknown as BeastObs;
    const won = [block("endTurn", cage("shut", 1), cage("taken", 6), caged(1)), block("encounterEnd", { e: "encounterEnded", result: "victory", way: "passed", turn: 9 } as never)];
    const told = (before: BeastObs, level: "lively" | "off" = "lively", after = reward) => {
      const laid = layOut(view, won, after, before, level);
      const at = (is: (b: Beat) => boolean): number => { const c = laid.find((x) => x.beats.some(is)); return c === undefined ? -1 : c.at + ((c.beats.find(is) as { after?: number }).after ?? 0); };
      const slam = laid.find((c) => eventOf(c)?.e === "defeated")!;
      return {
        door: all(laid, "pose").map((x) => x.b.pose)[0], heard: beatsOf(slam, "sound").map((s) => s.sound), force: beatsOf(slam, "defeat")[0]!.force ?? 0,
        does: all(laid, "pose").map((x) => x.b.pose).filter((x) => (Object.values(WON) as string[]).includes(x)),
        turns: at((b) => b.beat === "pose" && (Object.values(WON) as string[]).includes(b.pose)) - slam.at, win: at((b) => b.beat === "sound" && b.sound === "fight.won") - slam.at, page: at((b) => b.beat === "cut") - slam.at,
        wins: all(laid, "sound").filter((x) => x.b.sound === "fight.won").length, won: laid.reduce<CageTold | null>((was, c) => toldAfter(was, c), null)?.won,
      };
    };
    const plain = told(room("beast_moth"));
    expect(plain).toMatchObject({ door: DOOR_WINS, heard: ["door.shut", "door.quake"], turns: 400, wins: 1, won: true });
    expect(plain.does).toEqual([WON.won_leans]);
    expect(plain.force).toBeGreaterThanOrEqual(0.5);
    expect(plain.win).toBeGreaterThan(plain.turns);
    expect(plain.page).toBeGreaterThan(plain.win + 500);
    for (const enemy of ["beast_grey", BOSSES_LATER.enemies.director as string]) {
      const boss = told(room(enemy));
      expect(boss, enemy).toMatchObject({ door: DOOR_WINS, heard: ["door.boss", ...BOSS_FALLS[enemy]!.map((x) => x.sound)], force: 1, does: [THUMB], wins: 1, won: true });
      expect(boss.turns, enemy).toBeGreaterThanOrEqual(1000);
      // His cell is carried off as he has his thumb up: the stage walks the longest way there is in 900 ms (director.ts `walkMax`).
      expect(boss.page - boss.turns, enemy).toBeGreaterThanOrEqual(900);
      expect(boss.page, enemy).toBeGreaterThan(plain.page);
    }
    // Reduced motion: he does nothing and nothing waits for it, and the win is heard.
    expect(told(room("beast_moth"), "off")).toMatchObject({ does: [], wins: 1, page: told(room("beast_moth"), "off").win });
    // A run lost with the door shut has none.
    expect(told(room("beast_moth"), "lively", { ...obs, screen: { view: "over", result: "lost" } } as unknown as BeastObs)).toMatchObject({ door: DOOR, won: undefined });
  });

  it("flies the turn's played cards from played to the discard as the turn ends", () => {
    const { view, obs, card } = handOpen();
    const [a, b] = [card("Duck"), card("Hello, Everybody!")];
    // The press's step begins on a turn whose played cards lie in the discard pile (core playedStaysOut).
    const before = { ...obs, screen: { ...enc(obs), discard: [{ uid: a }, { uid: b }] }, turn: { ...obs.turn!, played: [a, b] } } as unknown as BeastObs;
    const laid = layOut(view, [block("endTurn", moved(5, "hand", "discard"))], obs, before);
    const flights = all(laid, "card");
    expect(flights.map((x) => x.b)).toEqual([
      { beat: "card", uid: 5, from: ZONE.hand, to: ZONE.discard },
      { beat: "card", uid: a, from: ZONE.played, to: ZONE.discard },
      { beat: "card", uid: b, from: ZONE.played, to: ZONE.discard },
    ]);
    expect(flights[1]!.c.cue).toMatchObject({ t: "block", edge: "end" });
  });

  it("has him play a Loud card with no Fright of its own to the far end of the room, and never lunge", () => {
    const { view, obs, card, things } = handOpen();
    const hello = card("Hello, Everybody!");
    const log = [block("play", moved(hello, "hand", "resolving"), ...things.map((u) => fright(u, 4, 4)), moved(hello, "resolving", "discard"))];
    const laid = layOut(view, log, obs, obs);
    expect(all(laid, "attack")).toEqual([]);
    expect(all(laid, "pose").map((x) => x.b)).toMatchObject([{ pose: "beast_hello", at: [thingFigure(things.at(-1)!)] }]);
    const pops = all(laid, "hit");
    expect(pops.map((x) => x.b.who)).toEqual(things.map(thingFigure));
    expect(new Set(pops.map((x) => x.c.at - laid[0]!.at))).toEqual(new Set([ACT_LEAD]));
    // He cries out at the far end, so the far one has it first and throws the rest back toward the cage.
    expect(pops.map((x) => x.b.after! === 0)).toEqual(things.map((_, i) => i === things.length - 1));
    expect(pops.map((x) => x.b.toward)).toEqual(things.map((_, i) => (i === things.length - 1 ? 1 : -1)));
  });

  it("carries a shout to the near ones first, each as long after the one before, the last before it is over", () => {
    expect(carries([1, 2, 3, 4], 2).map((x) => [x.after, x.toward])).toEqual([[67, -1], [0, 1], [133, 1], [200, 1]]);
    expect(carries([1, 2], null).map((x) => x.after)).toEqual([0, 70]);
    expect(carries([7], 9)).toEqual([{ after: 0, toward: 1 }]);
  });

  // A scare that takes a thing's last nerve, then the Loud's panic on it: read forward they are one landing of 6; read
  // from the end with the Loud's number known, the scare's 5 and the Loud's 1.
  it("tells a scare's last nerve from the Loud's panic after it, and reads the Loud's number from its other landings", () => {
    const { view, obs, card, things } = handOpen();
    const [front, back] = things as [number, number];
    const scare = card("Surprise!");
    const plain = [block("play", moved(scare, "hand", "resolving"), fright(front, 5, 0), cage("panicked", 1, front), fright(back, 1, 7), moved(scare, "resolving", "discard"))];
    let laid = layOut(view, plain, obs, obs);
    expect(all(laid, "attack")[0]!.b).toMatchObject({ at: [thingFigure(front)], hits: 1 });
    expect(all(laid, "hit").map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(front), 5], [thingFigure(front), 1], [thingFigure(back), 1]]);
    // Under Louder! the same card lands 2 on each: the card says 1, its other landing says 2.
    const louder = [block("play", moved(scare, "hand", "resolving"), fright(front, 5, 0), cage("panicked", 2, front), fright(back, 2, 6), moved(scare, "resolving", "discard"))];
    laid = layOut(view, louder, obs, obs);
    expect(all(laid, "attack")[0]!.b).toMatchObject({ at: [thingFigure(front)], hits: 1 });
    expect(all(laid, "hit").map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(front), 5], [thingFigure(front), 2], [thingFigure(back), 2]]);
    // A Loud card that takes a thing's last nerve and runs past it is one landing.
    const hello = card("Hello, Everybody!");
    const past = [block("play", moved(hello, "hand", "resolving"), fright(front, 3, 0), cage("panicked", 1, front), fright(back, 4, 4), moved(hello, "resolving", "discard"))];
    expect(all(layOut(view, past, obs, obs), "hit").map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(front), 4], [thingFigure(back), 4]]);
  });

  it("pops Everybody Back In's echo after a run-in as a volley of its own", () => {
    const { view, obs, card, things } = handOpen();
    const [front, back] = things as [number, number];
    const scare = card("Surprise!");
    const log = [block("play", moved(scare, "hand", "resolving"), fright(front, 5, 0), fright(back, 1, 7), cage("ran", 1, front), fright(back, 2, 5), moved(scare, "resolving", "discard"))];
    const laid = layOut(view, log, obs, obs);
    expect(all(laid, "hit").map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(front), 5], [thingFigure(back), 1], [thingFigure(back), 2]]);
    const echo = laid.find((c) => c.seq > cageCue(laid, "ran").seq && c.beats.some((b) => b.beat === "hit"))!;
    expect(beatsOf(echo, "hold")).toHaveLength(1);
  });

  it("stamps the Counting Man's count with the game's own glyph, and Cornered with its own", () => {
    const { view, obs, things } = handOpen();
    const log = [block("turnStart", { e: "turnStarted", turn: 2 } as BeastEvent, status(things[0]!, COUNTED, 1), status(things[0]!, CORNERED, 2))];
    const laid = layOut(view, log, obs, obs);
    expect(all(laid, "status").map((x) => x.b.glyph)).toEqual(["counted", "cornered"]);
  });

  it("stamps a Cornered from the turn's end rule on a loose thing as its own, not as a thing let out", () => {
    const { view, obs, things } = handOpen();
    const [a, b] = things as [number, number];
    const log = [block("endTurn", status(b, CORNERED, 2), heal(a, 4), status(a, CORNERED, 2), cage("burst", 1))];
    const laid = layOut(view, log, obs, obs);
    expect(all(laid, "pose").map((x) => x.b.who)).toEqual([thingFigure(a)]);
    expect(beatsOf(laid.find((c) => eventOf(c) === log[0]!.children[0])!, "status")).toEqual([{ beat: "status", who: thingFigure(b), glyph: "cornered", delta: 2 }]);
  });

  // Regression (the last fight, filmed whole, 2026-12-23): with things Creeped Out in the cage, what each got back was told one by
  // one before the cage opened, two seconds of it for five.
  it("tells what each thing let out got back as the cage opens, also where its Creeped Out halves in between", () => {
    const { view, obs, things } = handOpen();
    const a = things[0]!, b = a + 1;
    const halves = (foe: number): BeastEvent => cage("dread:halved", 5, foe);
    const log = [block("endTurn", heal(b, 6), status(b, CORNERED, 1), halves(b), heal(a, 4), status(a, CORNERED, 2), halves(a), cage("burst", 2))];
    const laid = layOut(view, log, obs, obs);
    const burst = cageCue(laid, "burst");
    expect(burst.at).toBe(0);
    expect(beatsOf(burst, "heal").map((x) => [x.who, x.amount]).sort()).toEqual([[thingFigure(a), 4], [thingFigure(b), 6]].sort());
    expect(beatsOf(burst, "status").map((x) => x.who).sort()).toEqual([thingFigure(a), thingFigure(b)].sort());
    expect(laid.filter((c) => c.seq < burst.seq).flatMap((c) => c.beats)).toEqual([]);
  });

  it("stamps no count and no Cornered as the last room's script comes to its close, on whose turn nothing hits", () => {
    const { view, obs, things } = handOpen();
    const opens = (turn: number) => layOut(view, [block("turnStart", { e: "turnStarted", turn: 9 } as BeastEvent, status(things[0]!, COUNTED, 5), status(things[0]!, CORNERED, 2), cage("script", turn))], obs, obs);
    expect(all(opens(7), "status").map((x) => x.b.glyph)).toEqual(["counted", "cornered"]);
    expect(all(opens(8), "status")).toEqual([]);
    // Nor are they heard: a status has a sound of its own, which another stands in for.
    const heard = opens(8).filter((c) => eventOf(c)?.e === "status").map((c) => beatsOf(c, "sound"));
    expect(heard).toEqual([0, 1].map(() => [expect.objectContaining({ gain: -80, instead: true })]));
  });

  it("holds nothing for a status lost", () => {
    const { view, obs, things } = handOpen();
    const log = [block("turnStart", { e: "turnStarted", turn: 3 } as BeastEvent, status(things[0]!, CORNERED, -1))];
    expect(layOut(view, log, obs, obs).filter((c) => eventOf(c)?.e === "status").flatMap((c) => c.beats)).toEqual([]);
  });

  // Over real runs played at random (each step laid at off and at light): all of every Fright pops, once, on its thing;
  // every thing caged or felled falls once; every held door hits him for its price.
  it("pops every Fright once, fells every thing once and hits him for every held door, over random runs", () => {
    const wrong: string[] = [];
    const seen = new Set<string>();
    for (let n = 1; n <= 20; n++) {
      let r = n * 7919;
      const pick = (k: number): number => (r = (r * 48271) % 2147483647) % k;
      const f = new Fight(newRun(game, { seed: seed(n), difficulty: n % 2 === 0 ? "hard" : "regular", profile: NEW_PROFILE }));
      for (let k = 0; k < 60 && f.o.screen.view === "encounter"; k++) {
        const o = f.o;
        const plays = o.legal.filter((l) => l.action.t === "play");
        const ends = o.legal.filter((l) => l.action.t !== "play");
        const l = plays.length > 0 && pick(4) > 0 ? plays[pick(plays.length)]! : ends[pick(ends.length)]!;
        const view = playerView(f.s);
        const res = step(game, f.s, legalAction(game, f.s, l.key)!.action);
        if (!res.ok) throw new Error(`${l.key} was refused`);
        const after = observe(game, res.state);
        const shown = playerEvents(res.events, o, after) as readonly EventBlock[] as Log<BeastEvent>;
        f.played = l.action.t === "play" ? [...f.played, l.action.card as number] : [];
        layOut(view, shown, beastObs(after, f.played), beastObs(o), "off");
        const laid = layOut(view, shown, beastObs(after, f.played), beastObs(o));
        f.s = res.state;
        const evs = (shown as readonly (BeastEvent | Block<BeastEvent>)[]).flatMap(function flat(x: BeastEvent | Block<BeastEvent>): BeastEvent[] {
          return "children" in x ? x.children.flatMap(flat) : [x];
        });
        const told = new Map<string, number>();
        const add = (who: string, n2: number) => told.set(who, (told.get(who) ?? 0) + n2);
        for (const e of evs) {
          if (e.e === "mech" && e.by === "cage") seen.add(e.ev);
          if (e.e === "hp" && e.cause === "bleeding" && e.unit.unit === "enemy" && e.delta < 0) add(thingFigure(e.unit.uid), -e.delta);
          if (e.e === "mech" && e.by === "cage" && e.ev === "panicked") add(thingFigure(e.about!.foe as number), e.n);
        }
        const popped = new Map<string, number>();
        for (const c of laid) if (eventOf(c)?.e !== "hit") for (const b of beatsOf(c, "hit")) if (b.who !== HERO) popped.set(b.who, (popped.get(b.who) ?? 0) + b.amount);
        if (JSON.stringify([...told].sort()) !== JSON.stringify([...popped].sort())) wrong.push(`seed ${n}, ${l.key}: Fright told ${JSON.stringify([...told])}, popped ${JSON.stringify([...popped])}`);
        const fell = evs.filter((e) => e.e === "defeated").length;
        if (all(laid, "defeat").length !== fell) wrong.push(`seed ${n}, ${l.key}: ${fell} fell, ${all(laid, "defeat").length} defeat beats`);
        for (const e of evs) {
          if (e.e !== "mech" || e.by !== "cage" || e.ev !== "held") continue;
          const c = laid.find((x) => eventOf(x) === e)!;
          if (beatsOf(c, "hit")[0]?.amount !== e.n) wrong.push(`seed ${n}, ${l.key}: a door held for ${e.n}`);
        }
      }
    }
    expect(wrong).toEqual([]);
    // The runs met what the cage does at a turn's end and in its middle, so the three readings are not empty.
    expect(["ran", "panicked", "shut", "burst", "held", "calmed"].filter((ev) => !seen.has(ev))).toEqual([]);
  });

  it("hears the Doorman's furnace roar as its door swings open, once, and one short rush as a card burns", () => {
    const deck = ["duck", "duck", "hello", "hello", "surprise"].map((k) => ({ card: `beast_${k}`, upgraded: false, tier: 0 as const }));
    const first = encounterState(game, { caseId: GATES.fire, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1);
    const f = new Fight(edit(first, (es, c) => {
      for (const e of es.enc.enemies) {
        e.hp = 0;
        if (!c.inCage.includes(e.uid)) c.inCage.push(e.uid);
      }
      c.bars = 400;
    }, game));
    const fires = (laid: readonly Laid<Shape>[]) => all(laid, "sound").filter(({ b }) => [FURNACE.opens.rate, FURNACE.burns.rate].includes(b.rate as never)).map(({ b, c }) => ({ ...b, on: eventOf(c) }));
    // His first form is shut in, and he is back: its door swings when it stands there, which is once he is out of his cell.
    const roars = fires(f.act("press").laid);
    expect(roars).toMatchObject([{ ...FURNACE.opens, after: CHANGES + FURNACE_OPENS.after, on: { e: "mech", ev: "unlocked" } }]);
    const turn = f.act("press").laid;
    expect(fires(turn)).toMatchObject([{ ...FURNACE.burns, instead: true, on: { e: "mech", ev: "sign" } }]);
    // The card goes into the fire, and is not torn too.
    const into = all(turn, "card").find(({ b }) => b.to === ZONE.furnace)!;
    expect(beatsOf(into.c, "sound")).toEqual([{ beat: "sound", sound: "card.discard", instead: true }]);
  });

  it("holds the cage's numbers at light, and at off only as long as each number takes to read", () => {
    const { view, obs } = handOpen();
    const log = [block("play", cage("barsUp", 6), cage("hypeUp", 12), cage("barsDown", 0), cage("megaphone", 0))];
    const holds = (level: MotionLevel) => layOut(view, log, obs, obs, level).filter((c) => c.cue.t === "event").map((c) => beatsOf(c, "hold").map((h) => h.ms));
    const light = holds("light");
    expect(light[0]![0]).toBeGreaterThan(0);
    expect(light[1]).toEqual(light[0]);
    // A change of nothing holds nothing; a moment with no number holds nothing at off.
    expect(light[2]).toEqual([]);
    expect(light[3]![0]).toBeGreaterThan(0);
    expect(holds("off")).toEqual([[readMs(6)], [readMs(12)], [], [0]]);
  });
});
