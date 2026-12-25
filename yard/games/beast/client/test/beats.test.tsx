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
import { NEW_PROFILE, foldEvents, legalAction, newRun, observe, playerEvents, playerView, seed, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Block, Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { readMs } from "../../../../packages/shell/src/stage/timing.ts";
import { PACK_BOSSES, soundOf } from "../../audio/cues.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { CORNERED, COUNTED } from "../../content/keys.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { BOSSES_LATER } from "../acts.ts";
import type { BeastEvent, BeastObs, CageTurn, CageView, DareView, Shape } from "../shape.tsx";
import { HERO, RUTH_FIGURE, ZONE, thingFigure } from "../shape.tsx";
import { ACT_LEAD, CHASE, staying } from "../skin/acts.ts";
import { FLEES } from "../skin/foe-acts.ts";
import { slamOf } from "../skin/foe-bodies.ts";
import { OPENS } from "../last-opens.ts";
import { ROOM_ACTS, SITS_FROM, ruthAt, ruthWorks } from "../skin/room-acts.ts";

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
  return { cage, dare: (o.screen.mech?.["dare"] ?? { open: [], due: [] }) as unknown as DareView, ends: [], previews: {}, signs: [], typed: {}, tramples: {}, alone: {}, runs: [], kept: [], doors: null, field: null, played, asked: {}, chalk: 0 };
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
 * thing runs into the cage on the second scare, and pushes harder than one card of bars: The Moth Catcher's D-Class.
 */
function coldOpen(): Fight {
  for (let n = 7; n < 87; n++) {
    const f = new Fight(newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE, coldOpen: pieceCaseId({ key: "catcher" }) }));
    if (f.o.screen.view !== "encounter") continue;
    const hand = enc(f.o).hand.map((h) => h.name);
    if (hand.filter((h) => h === "Surprise!").length < 2 || !hand.includes("Put Up Bars")) continue;
    const weakest = enc(f.o).enemies.find((e) => (e.uid as number) === f.weakest)!;
    if (weakest.maxHp > 12) continue;
    return f;
  }
  throw new Error("no seed from 7 to 86 opens on two Surprise!, a Put Up Bars and a D-Class");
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

  // Regression (2026-12-22): what the Doorman let in ran on to the stage and was struck white for "-198", the nerve that
  // had gone while it waited at the gate.
  it("pops no Fright on a thing that waited at the gate as it comes in, only what lands on it after", () => {
    const f = foeFight(["moth"]);
    const [view, obs] = [playerView(f.s), beastObs(observe(game, f.s))];
    const [a] = f.things as [number];
    const laid = layOut(view, [block("enemyAct", cage("arrived", 1, a), nerveGone(a, 3, 5)), block("play", fright(a, 2, 3))], obs, obs);
    expect(all(laid, "hit").map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(a), 2]]);
  });

  // Regression (seen on film, 2026-12-23): Ruth was there in the same moment as the script's first line. The owner's ruling, BRIEF
  // 5.168 (2026-12-25): she comes in, asks him, and only then gets on the terminal.
  it("has Ruth come in and stop before she speaks, and sit down once he has told her to", () => {
    const { view, obs } = handOpen();
    const arrived = { e: "arrived", enemy: 9, def: BOSSES_LATER.enemies.terminal, hp: 1, cast: null, from: null } as unknown as BeastEvent;
    const laid = layOut(view, [block("endTurn", arrived, cage("script", 2), cage("terminalWakes", 1))], obs, obs);
    const [comes] = all(laid, "arrive"), [sits] = all(laid, "pose");
    expect(comes!.b).toEqual({ beat: "arrive", who: RUTH_FIGURE, from: "right", by: { pose: "comesIn", ms: ROOM_ACTS.comesIn.ms } });
    const speaks = cageCue(laid, "script");
    expect(speaks.at).toBeGreaterThanOrEqual(comes!.c.at + ROOM_ACTS.comesIn.ms);
    expect([sits!.b.who, sits!.b.pose]).toEqual([RUTH_FIGURE, "sitsDown"]);
    expect(sits!.c.at).toBeGreaterThan(speaks.at);
    // She ends where the talk has her stand, and at the keys.
    const [comes_, talks, sat] = [ruthAt(ROOM_ACTS.comesIn.ms), ruthAt("talks"), ruthAt(SITS_FROM + ROOM_ACTS.sitsDown.ms)], place = ({ x, y, size }: typeof talks) => [x, y, size];
    expect(place(comes_)).toEqual(place(talks));
    expect([sat.does, place(sat)]).toEqual(["types", place(ruthWorks(0, 0))]);
  });

  // The owner's ruling, BRIEF 5.168 (2026-12-25): the second fight begins in the game, the camera on the number and then on him;
  // and a press goes on from each part, as from every scene.
  it("opens SCP-3125's second fight on its field and then on him, one after the other, and a press goes on from both", () => {
    const { view, obs } = handOpen();
    const laid = layOut(view, [block("encounterStart", cage("fieldUp", 2), cage("beastMode", 1))], obs, obs);
    const [field, mode] = [cageCue(laid, "fieldUp"), cageCue(laid, "beastMode")];
    expect(mode.at).toBeGreaterThanOrEqual(field.at + OPENS.field.turns);
    for (const c of [field, mode]) expect(beatsOf(c, "hold").map((x) => x.press)).toEqual(["over"]);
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

  it("stamps no count and no Cornered as the last room's script comes to its close, on whose turn nothing hits", () => {
    const { view, obs, things } = handOpen();
    const opens = (turn: number) => layOut(view, [block("turnStart", { e: "turnStarted", turn: 9 } as BeastEvent, status(things[0]!, COUNTED, 5), status(things[0]!, CORNERED, 2), cage("script", turn))], obs, obs);
    expect(all(opens(7), "status").map((x) => x.b.glyph)).toEqual(["counted", "cornered"]);
    expect(all(opens(8), "status")).toEqual([]);
    // Nor are they heard: a status has a sound of its own, which another stands in for.
    const heard = opens(8).filter((c) => eventOf(c)?.e === "status").map((c) => beatsOf(c, "sound"));
    expect(heard).toEqual([0, 1].map(() => [expect.objectContaining({ gain: -80, instead: true })]));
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
});
