// What is told of a step, and how: nobody is there before he comes, no number before its blow, and what happens once is heard once (KEPT.md B12 to B14).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/replay.test.tsx

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { act, createElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type Action, bossesOf, type CardFaceView, caseId, caseSlots, cloneState, type EventBlock, foldEvents, type GameEvent, gameForRun, type GameState, legalAction, legalActions, NEW_PROFILE, newRun, type Observation, observe, playerEvents, playerView, seed, statusTableOf, step, type View } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Beat, Block, DesignBox, GameShape, Log, MotionLevel, Replayer, ReplayerDeps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer, type Laid, layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { readMs } from "../../../../packages/shell/src/stage/timing.ts";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fallenIn } from "../../art/fallen.ts";
import { PACK_BOSSES, soundOf } from "../../audio/cues.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { CORNERED, COUNTED, PREFIX } from "../../content/keys.ts";
import { kindId, STARTER } from "../../mechanics/cage/cards.ts";
import { STRIKE } from "../../mechanics/cage/foes/scp_1471.ts";
import { foeFight, type FoeFight, playIn, press } from "../../test/helpers/foe-fight.ts";
import { BOSSES_LATER } from "../acts.ts";
import { cues } from "../beats.tsx";
import { bossOf } from "../boss-says.ts";
import { CageBars, useStanding } from "../door.tsx";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { cageNow } from "../fight.tsx";
import { Films } from "../filming.tsx";
import client from "../index.tsx";
import { LAST_DOOR } from "../last-door.ts";
import { OPENS } from "../last-opens.ts";
import { awaited, nameOver } from "../quiet.ts";
import { openRaised, RAISE_LINE, raisedOf } from "../raised.tsx";
import { wonModel } from "../room-behind.tsx";
import { type BeastEvent, type BeastObs, type BeastState, type CageTold, type CageTurn, type CageView, type DareView, HERO, type Model, RUTH_FIGURE, type Shape, thingFigure, ZONE } from "../shape.tsx";
import { ACT_LEAD, CHASE, staying } from "../skin/acts.ts";
import type { Brush, Pen } from "../skin/brush.ts";
import { FLEES, POUNCE, POUNCES } from "../skin/foe-acts.ts";
import { slamOf } from "../skin/foe-bodies.ts";
import { ROOM_ACTS, ruthAt, ruthWorks, SITS_FROM } from "../skin/room-acts.ts";
import { toldAfter } from "../slice.tsx";
import { encounterOf, lastShut, sceneOf, sceneWith } from "../table.tsx";
import { route } from "../views.tsx";
import { openDocument } from "./small-dom.ts";

const STATUSES = statusTableOf(game);
/** A pen that draws nowhere: any call of it, or of what it makes, is taken. */
const nowhere: unknown = new Proxy(function () {}, { get: (_, name) => (name === Symbol.toPrimitive ? () => 0 : nowhere), apply: () => nowhere, construct: () => nowhere as object, set: () => true });
vi.stubGlobal("Path2D", nowhere);
vi.mock("../skin/painted.tsx", async () => {
  const { brush, DEEP_CELLS } = await vi.importActual<typeof import("../skin/brush.ts")>("../skin/brush.ts");
  return { Painted: (p: { readonly draw: (b: Brush, pen: Pen) => void }) => (p.draw(brush(nowhere as Pen, DEEP_CELLS), nowhere as Pen), null) };
});

// The motion unit's tests (the T7 architect's plan, round 10, unit "motion"): what beast's cue table makes of a step's
// log on the cage, laid out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts), as the stage and
// the overlay receive it. Real steps of a new run where the pack gives them; logs by hand copy the shapes the pack's
// steps make (the unit's probes of beast's pack, 2026-12-14) for what a first hand cannot reach.
// The client template's table, copied in by the recipe, fails every one of these on beast's pack (the motion unit ran
// them against it, 2026-12-14). Its defects: it gave a Fright (core `hp` of cause "bleeding") no beat, so no scare
// wound up and no Fright popped; it gave a held door's price (his `hp` of cause "bleeding") no beat; it stamped the
// Counting Man's count by its status key, "grit", a glyph beast has not; and it held the replay for a status lost.
describe("the cues", () => {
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
});

// What a thing's body does as its own rule works (skin/foe-acts.ts; 2026-12-22): a row for every sign, seen by the time
describe("what the things do", () => {
  const obsOf = (s: FoeFight["s"]): BeastObs => ({ ...observe(game, s), turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] });
  /** The cues of one press, as the replay lays them out at Normal speed. */
  function cuesOf(f: FoeFight, key: string, level: MotionLevel = "light", sees: (s: FoeFight["s"]) => BeastObs = obsOf): readonly Laid<Shape>[] {
    const l = legalAction(game, f.s, key);
    if (l === null || l === undefined) throw new Error(`${key} is no legal action`);
    const r = step(game, f.s, l.action);
    if (!r.ok) throw new Error(`${key} was refused`);
    const shown = playerEvents(r.events, observe(game, f.s), observe(game, r.state)) as readonly EventBlock[] as Log<BeastEvent>;
    const fold = (v: ReturnType<typeof playerView>, e: BeastEvent) => foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], STATUSES);
    return layoutReplay<Shape>(playerView(f.s), { shown, panels: [] }, { engine: { fold }, cues, obs: sees(r.state), before: sees(f.s), timing: { level, reach: () => 0 } }, "normal").cues;
  }
  const playKey = (f: FoeFight, i: number, at: number | null = null): string => observe(game, f.s).legal.find((l) => l.action.t === "play" && l.action.card === f.hand[i] && (at === null || l.action.target === f.things[at]))!.key;

  describe("the rules as they are played", () => {
    // 2026-12-24, as asked: "a bit easy because they all politely waited their turn / they should all attack at once".
    it("have every loose limb leap at him in the same moment, and land on him one close behind the other", () => {
      const f = foeFight([{ key: "spider", in: true }, "spider", "spider", "spider"], ["duck"], { bars: 60, hp: 200 }), [, ...loose] = f.things.map(thingFigure);
      const laid = cuesOf(f, "endTurn:press"), leaps = laid.filter((c) => c.beats.some((b) => b.beat === "pose" && b.pose === POUNCES));
      expect(leaps, "one moment for all of them").toHaveLength(1);
      const [leap] = leaps, does = leap!.beats;
      expect(does.flatMap((b) => (b.beat === "pose" && b.pose === POUNCES ? [b.who] : [])).toSorted()).toEqual([...loose].toSorted());
      // The one in the cage has no part in it, and nobody attacks in a moment of its own.
      expect(laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "attack" ? [b.who] : []))).toSorted()).toEqual([...loose].toSorted());
      expect(does.filter((b) => b.beat === "sound"), "each heard").toHaveLength(3);
      const lands = laid.filter((c) => c.beats.some((b) => b.beat === "hit" && b.who === HERO && !b.blocked));
      expect(lands.map((c) => c.beats.flatMap((b) => (b.beat === "hit" ? [b.amount] : [])))).toEqual([[25], [25], [25]]);
      const at = lands.map((c) => c.at);
      expect(at[0]! - leap!.at, "the crouch and the leap").toBeGreaterThanOrEqual(POUNCE.flies);
      expect([at[1]! - at[0]!, at[2]! - at[1]!]).toEqual([POUNCE.next, POUNCE.next]);
      // Who strikes first is the first of them, as their numbers stand from the left: the stage gives a blow to the newest attack that still owes one.
      expect(does.flatMap((b) => (b.beat === "attack" ? [b.who] : []))).toEqual(loose.toReversed());
    });

    // Regression (filmed, 2026-12-24): a second bang was heard half a second after SCP-7598's flash with nothing to see, and those behind it were thrown back later still.
    // Regression (filmed, 2026-12-25): SCP-096 slid over the floor to him and back in its seat.
    it("have SCP-096 stay where it sits to sob, and run at him once a card was aimed at it", () => {
      const f = foeFight(["scp_096"], ["surprise", "duck"], { hp: 60 }), it = thingFigure(f.things[0]!);
      const swings = (g: FoeFight) => cuesOf(g, "endTurn:press").flatMap((c) => c.beats.flatMap((b) => (b.beat === "attack" && b.who === it ? [b.swing] : [])));
      // On turn one it hits nobody, unless he aims at it.
      expect(swings(press(f).after)).toEqual(["sweep"]);
      expect(swings(playIn(f, 0, 0))).toEqual(["blow"]);
    });

    it("have SCP-7598 go off once: one bang, and everybody it reaches hit in that moment", () => {
      const f = foeFight(["penguin", "monitor", "monitor"]), laid = cuesOf(f, "endTurn:press");
      const heard = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound === "fry.whoomp" ? [c.at + (b.after ?? 0)] : [])));
      expect(heard.length).toBe(1);
      const hits = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" ? [{ who: b.who, at: c.at + (b.after ?? 0) }] : [])));
      const his = hits.find((h) => h.who === HERO)!.at;
      expect(hits.filter((h) => h.who !== HERO).map((h) => h.at - his).every((ms) => ms >= 0 && ms < 120)).toBe(true);
      expect(hits.length).toBeGreaterThan(2);
    });

    // Regression (filmed, 2026-12-24): the scream was heard 0.9 s after the scare, over a whole animal already on its way to the cage.
    it("have SCP-4743 pop and scream as it breaks, before it is on its way, and only where it breaks", () => {
      const f = foeFight([{ key: "balloons", fright: 6 }, "monitor"], ["surprise", "pay_you_to_get_in"], { bars: 20 }), who = thingFigure(f.things[0]!);
      const poses = (key: string) => cuesOf(f, key).flatMap((c) => c.beats.flatMap((b) => (b.beat === "pose" && b.who === who ? [{ pose: b.pose, screams: c.beats.some((x) => x.beat === "sound" && x.sound === "fry.scream") }] : [])));
      expect(poses(playKey(f, 0, 0))).toEqual([{ pose: "pops", screams: true }]);
      expect(poses(playKey(f, 1, 0))).toEqual([{ pose: "flees", screams: false }]);
    });
  });
});

// A page he leaves, while the step that leaves it is told: the page stands there still, and the run is on the next one.
// Every page of a stop and of a reward, by every kind of step off it, on a desk and on a phone.
// Regression (2026-12-23, both seen): as he went into a fight, the fight's actions stood over the plan as buttons, eleven
// reading PLAY; and with every action taken off such a page the Rest room had no bay left to paint, so MAKE THREE CARDS
// BETTER threw and the whole page was gone. A painting is made in an effect, which markup never runs, so it is made here
// as its page is drawn.
describe("the page he leaves", () => {
  /** A step in the middle of its telling, for good: the page has not come to its cut. */
  function telling<G extends GameShape>(deps: ReplayerDeps<G>): Replayer<G> {
    let tells = false;
    return { ...fakeReplayer(deps), play: () => void (tells = true), busy: () => tells };
  }

  const obsOf = (s: GameState): BeastObs => client.engine.observe(s as BeastState);

  /** The page a step is taken on, and what the step does. */
  function kindOf(o: BeastObs, a: Action): string {
    const s = o.screen;
    const page = s.view === "reward" ? s.choice.choice : s.view === "study" ? (s.does ?? "upgrade") : s.view;
    return `${page}: ${a.t === "offDuty" ? a.what : a.t}`;
  }

  /** Every kind of step off a page between fights in the quick bot's runs of these seeds, healed at each step so they go on to the end: the first state it is taken from. */
  function stepsOf(seeds: number): ReadonlyMap<string, { readonly state: GameState; readonly key: ActionKey }> {
    const found = new Map<string, { readonly state: GameState; readonly key: ActionKey }>();
    for (let n = 1; n <= seeds; n++) {
      const luck = rand(3);
      let s: GameState = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
      for (let i = 0; i < 4000 && s.screen.screen !== "over"; i++) {
        const g = gameForRun(game, s.run);
        if (s.screen.screen !== "encounter") {
          const o = obsOf(s);
          // The painted scene he is asked on has buttons of its own.
          if (o.run.onward === undefined) for (const l of o.legal) if (!found.has(kindOf(o, l.action))) found.set(kindOf(o, l.action), { state: s, key: l.key as unknown as ActionKey });
        }
        const r = step(g, s, greedyPolicy(luck, legalActions(g, s), s, g).action);
        if (!r.ok) throw new Error(`seed ${n}: the bot was refused`);
        s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
      }
    }
    return found;
  }

  const STEPS = stepsOf(8);

  const FORMS = [[1728, 934], [844, 390]] as const;
  function boxAt(w: number, h: number): DesignBox {
    const b = h < 500 ? boxFor({ w, h }, "phone") : boxFor({ w, h });
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return b.box as DesignBox;
  }

  function storeOf(state: GameState, replayer: typeof telling): Store<Shape> {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer });
    store.loadFixture(structuredClone(state) as BeastState);
    return store;
  }

  const pageOf = (store: Store<Shape>, w: number, h: number): string =>
    renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(w, h) })));

  describe("a page that leaves", () => {
    it.each([...STEPS])("keeps its own controls and is drawn whole, %s", (_, { state, key }) => {
      const store = storeOf(state, telling);
      const draw = (page: (box: DesignBox) => ReactElement) =>
        FORMS.map(([w, h]) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, page(boxAt(w, h)))));
      const controls = () => FORMS.map(([w, h]) => [...pageOf(store, w, h).matchAll(/<button[^>]* data-action-key="([^"]*)"/g)].map((m) => m[1]!));
      const here = store.getSnapshot().model as Model, stood = controls();
      expect(stood.every((x) => x.length > 0)).toBe(true);
      expect(store.press(key)).toBeNull();
      const next = store.getSnapshot();
      expect(next.shown, "the page he leaves still stands").toBe(here.obs);
      expect(controls(), "it keeps its own controls and has none of the next page's").toEqual(stood);
      // What it puts over the page does not go by itself with the page. Regression (seen, 2026-12-23): GO ON stood over the
      // Rest room for the 0.3 s his sleep was told, and nobody could press it.
      const over = (s: Store<Shape>): string | null => client.views.over(s.getSnapshot().model as Model)?.name ?? null;
      const told = over(store), after = storeOf(state, fakeReplayer);
      expect(after.press(key)).toBeNull();
      after.settleNow();
      expect([null, over(after)]).toContain(told);
      // Whatever it is given to offer, the page he leaves is drawn.
      const at = route(here), { views } = client;
      const View = (at.view === "service" ? views.services[at.service] : views[at.view]) as Parameters<typeof createElement>[0];
      for (const legal of [[], here.legal, next.legal])
        for (const markup of draw((box) => createElement(View, { model: { ...(next.model as Model), shown: here.obs, legal }, send: () => {}, box } as never))) expect(markup.length).toBeGreaterThan(500);
    });
  });
});

describe("a cell opened again", () => {
  const seen = (f: FoeFight): BeastObs => engine.observe(f.s as unknown as BeastState) as BeastObs;
  const flat = (xs: readonly (GameEvent | EventBlock)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children as never) : [x]));

  // Regression (filmed, 2026-12-25): where the cell it opened was the only one, the cage stood there with all its bars up again until the next turn, and the
  // row was laid for one more, so the snake was half as large for a second and a half.
  it("leaves the cage empty and itself as large as it was, from the moment it has opened the only cell", () => {
    const f = foeFight(["snake", { key: "brass", in: true }], [], { bars: 6 }), { after, events } = press(f), now = seen(after), shown = seen(f);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(after.s as Shape["state"]);
    store.settleNow();
    const base = store.getSnapshot().model, b = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
    if (!b.ok) throw new Error("no box");
    let told: CageTold | null = null, view = playerView(f.s), out = false;
    const tall: number[] = [], bars: number[] = [];
    for (const event of flat(playerEvents(events, shown as never, now as never))) {
      told = toldAfter(told, { cue: { t: "event", event: event as BeastEvent, within: [] } as never });
      view = foldEvents(view, [{ block: "turn", label: "", children: [event] } as never], statusTableOf(f.game));
      const m = { ...base, obs: now, shown, view, told } as unknown as Model;
      tall.push(Math.round(sceneWith(DRESS)(m, b.box)!.figures.find((g) => g.id === thingFigure(f.things[0]!))!.height));
      out ||= event.e === "arrived";
      if (out) bars.push(cageNow(m)!.bars);
    }
    expect([out, new Set(tall).size, new Set(bars)]).toEqual([true, 1, new Set([0])]);
  });
});

// What the page does with a thing's blow: the sign over it goes with it, END TURN's price goes as it lands, and it passes
// in front of what hangs on the cage. Regressions (one blow of SCP-2006's filmed, 2026-12-24): the sign stayed over an
// empty floor, "-5 HEALTH" stood under END TURN into his next hand, and the price tag and the door cards lay on its sheet.
describe("the blow", () => {
  /** A fight on the first seed whose first turn, ended as it is dealt, costs him health; and the page over it. */
  function costly(form: "desk" | "phone", w: number, h: number) {
    const { box } = boxFor({ w, h }, form, form === "phone") as { box: DesignBox };
    for (let n = 1; n < 30; n++) {
      const clock = new ManualClock();
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "normal" });
      store.loadFixture(newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE }) as BeastState as Shape["state"]);
      store.settleNow();
      const legal = (of: string) => store.obs()!.legal.find((l) => l.key.startsWith(of))?.key;
      for (let i = 0; i < 6 && encounterOf(store.obs() as Model["obs"]) === null; i++) {
        const key = legal("travel:") ?? store.obs()!.legal[0]!.key;
        expect(store.send({ kind: "act", key: key as never })).toBeNull();
        store.settleNow();
      }
      const markup = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
      if (/HEALTH</.test(markup()) && legal("endTurn:press") !== undefined) return { store, clock, markup };
    }
    throw new Error("no seed from 1 to 29 opens on a turn that costs health to end");
  }

  describe.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("a turn ended into a blow: %s", (form, w, h) => {
    it("has its price under END TURN until the first blow lands, and not after; and the sign goes with the one who hits", () => {
      const { store, clock, markup } = costly(form, w, h);
      expect(store.send({ kind: "act", key: "endTurn:press" as never })).toBeNull();
      const model = (): Model => store.getSnapshot().model as unknown as Model;
      const seen = { before: 0, struck: 0 };
      for (let t = 0; t < 600 && model().shown !== null; t++) {
        const page = markup(), struck = (model().told?.struck?.length ?? 0) > 0;
        expect(/HEALTH</.test(page), `${t * 25} ms in`).toBe(!struck);
        const by = model().told?.strikes;
        if (by !== undefined) expect(page.slice(page.indexOf(`data-steps-with="${by}"`)), "its sign").toMatch(new RegExp(`^data-steps-with="${by}"[^>]*>[^]{0,40}<div role="group" data-intent-of="${by}"`));
        seen[struck ? "struck" : "before"]++;
        clock.advance(25);
      }
      expect(Math.min(seen.before, seen.struck)).toBeGreaterThan(5);
    });
  });
});

// SCP-1471 on the page (client/from-far.ts; 2026-12-24): it stands as many steps off as it has left, the number over it with
describe("SCP-1471 falls", () => {
  const SIZES = [["a desk", 1728, 934], ["a phone", 844, 390]] as const;
  type Wide = readonly [number, number];

  function storeOf(f: FoeFight): Store<Shape> {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(f.s as Shape["state"]);
    store.settleNow();
    return store;
  }
  const boxOf = ([w, h]: Wide) => {
    const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return b.box;
  };
  /** The fight's page, with a card of the hand held or none. */
  function page(f: FoeFight, size: Wide, held: number | null = null): string {
    const store = storeOf(f);
    if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxOf(size) })));
  }
  const at = (steps: number): readonly string[] => [`hit ${STRIKE}${steps === 1 ? "" : " later"}`, `steps ${steps}`];

  // Asked for so (2026-12-24): it is only there while he films. His camera goes off and on again, once, over the shut cage.
  describe("the moment it falls", () => {
    const FRAME = 20;
    type Seen = { readonly t: number; readonly rec: string; readonly corners: boolean; readonly there: boolean; readonly still: boolean; readonly rest: string };
    /** The win over one thing shut in alone, a picture each `FRAME`, with a press at each of `presses` (ms from END TURN). */
    async function won(key: string, size: Wide, settings: Partial<Shape["model"]["shell"]["settings"]> = {}, presses: readonly ((x: Seen) => boolean)[] = []) {
      const f = foeFight([{ key, in: true }], ["put_up_bars"], { bars: 200 }), id = thingFigure(f.things[0]!), clock = new ManualClock(), box = boxOf(size);
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
      store.setSettings(settings);
      store.loadFixture(f.s as Shape["state"]);
      const within = (what: ReactNode) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, what);
      const Camera = () => createElement(Films, { m: useSnap().model as unknown as Model });
      const heard = new Map<string, number>(), began = clock.now();
      store.replayer.subscribe((d) => (d.beats ?? []).forEach((b) => b.beat === "sound" && b.sound.startsWith("film.") && heard.set(b.sound, d.at! - began + (b.after ?? 0))));
      const page = await mounted(within(createElement(Camera))), seen: Seen[] = [], left = [...presses];
      await page.after(() => store.send({ kind: "act", key: "endTurn:press" as never }));
      for (let t = 0; store.replayer.busy() && t < 8000; t += FRAME) {
        const m = store.getSnapshot().model, scene = sceneOf(m, box);
        if (m.shown === null || scene === null || !scene.figures.some((x) => x.id === HERO)) break;
        const markup = renderToStaticMarkup(within(createElement(Page, { box }))), rec = /<span[^>]* data-rec="(on|off)".*?REC<\/span><\/span>/, corners = /<svg data-dress="item" aria-hidden="true"[^>]*z-live[^>]*><path.*?<\/svg>/;
        const now: Seen = { t, rec: rec.exec(markup)![1]!, corners: corners.test(markup), there: scene.figures.some((x) => x.id === id), still: lastShut(m) === "boss", rest: markup.replace(rec, "").replace(corners, "") };
        seen.push(now);
        if (left[0]?.(now) === true) await page.after(() => { left.shift(); store.replayer.skip(); });
        await page.after(() => clock.advance(FRAME));
      }
      return { seen, heard, id, box, after: store.getSnapshot().model };
    }
    const dark = (x: Seen): boolean => x.rec === "off";

    it.each(SIZES)("puts REC, the corners and it out together for half a second, all else as it was, and has them back before anything moves: %s", async (_, w, h) => {
      const { seen, heard } = await won("scp_1471", [w, h]), still = seen.filter((x) => x.still), off = seen.filter(dark);
      for (const x of seen) expect([x.corners, x.there], `${x.t} ms`).toEqual([!dark(x), !dark(x)]);
      expect(off.length * FRAME).toBeGreaterThanOrEqual(LAST_DOOR.boss.still / 3 - FRAME);
      expect(off.at(-1)!.t - off[0]!.t, "once, and not in pieces").toBe((off.length - 1) * FRAME);
      // It stands in the shut cage before and after, and what is besides them never changes.
      for (const [side, xs, least] of [["before", still.filter((x) => x.t < off[0]!.t), 700], ["after", still.filter((x) => x.t > off.at(-1)!.t), 200]] as const) expect(xs.length * FRAME, side).toBeGreaterThan(least);
      expect(off.every((x) => x.still)).toBe(true);
      // His camera is heard as it goes off, and as it goes on again.
      for (const [sound, t] of [["film.off", off[0]!.t], ["film.on", off.at(-1)!.t + FRAME]] as const) expect(Math.abs(heard.get(sound)! - t), `${sound} ${heard.get(sound)}`).toBeLessThanOrEqual(2 * FRAME);
      const [last] = still.filter((x) => x.t < off[0]!.t).slice(-1);
      for (const x of off) expect(x.rest === last!.rest, `${x.t} ms`).toBe(true);
    });

    it("never leaves the cage empty behind a press while it is", async () => {
      const { seen, id, box, after } = await won("scp_1471", [1728, 934], {}, [dark, dark]);
      expect(dark(seen.at(-1)!)).toBe(true);
      const behind = wonModel(after)!;
      expect(sceneOf(behind, box)!.figures.map((x) => x.id)).toContain(id);
    });
  });
});

// A card's raised face (raised.tsx; the G2 fight unit, 2026-12-17): the card made better, read off the observation's own
// `CardFaceView.upgrade` and drawn by `faceOf`; none for a card with nothing to raise; opened on a right-click, a long
// press or a frame's tag, it stands beside its card, above a card of the hand and clear of what is in the way; Escape or
describe("what is raised", () => {
  /** The moths' room on Regular, the starter in hand. */
  function moths(): GameState {
    return cloneState(encounterState(game, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
  }

  function storeOn(s: GameState): Store<Shape> {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    return store;
  }

  const box = boxFor({ w: 1280, h: 720 });
  if (!box.ok) throw new Error("no box at 1280 by 720");
  const page = (store: Store<Shape>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box })));

  /** The hand of the fight on `s`, as the observation shows it. */
  function handOf(s: GameState): readonly (CardFaceView & { readonly uid: number })[] {
    const o = engine.observe(s);
    if (o.screen.view !== "encounter") throw new Error("no fight");
    return o.screen.hand as unknown as readonly (CardFaceView & { readonly uid: number })[];
  }

  afterEach(() => openRaised(null));

  describe("a card's raised face", () => {
    // As asked, 2026-12-24: under the words on such a card the shell said that a right click keeps them open.
    it("takes the right click of its card for itself, and says so, as the room does while a card is picked up", () => {
      const store = storeOn(moths()), taken = 'data-right-click="taken"';
      const cards = page(store).match(/<span data-raisable="[^>]*>/g)!;
      expect(cards.length).toBeGreaterThan(0);
      expect(cards.filter((c) => !c.includes(taken))).toEqual([]);
      const room = (): string => /<div data-region="fight"[^>]*>/.exec(page(store))![0];
      expect(room()).not.toContain(taken);
      store.send({ kind: "local", msg: { t: "aim", card: handOf(moths())[0]!.uid } });
      expect(room()).toContain(taken);
    });

    // That a card opens so is said on the page of rules (wiki/questions.ts), no more over each card of the hand (2026-12-23).
    it("opens over the hand's card on its frame's tag, and takes no action and moves no card", () => {
      const s = moths();
      const store = storeOn(s);
      const card = handOf(s).find((c) => raisedOf(c, c.uid, engine.observe(s)) !== null)!;
      const before = page(store);
      expect(before).not.toContain("data-region=\"raised\"");
      expect(before).not.toContain(RAISE_LINE);
      const revision = store.getSnapshot().shell.revision;
      const local = store.getSnapshot().model;
      openRaised(card.uid);
      const after = page(store);
      expect(after).toContain(`data-raised-of="${card.uid}"`);
      expect(after).toContain(card.upgrade!.to.text.split(".")[0]!);
      expect(store.getSnapshot().shell.revision).toBe(revision);
      expect((store.getSnapshot().model as { aim: unknown }).aim).toBe((local as { aim: unknown }).aim);
    });
  });
});

// The fallen on a room's floor (LN203 to LN208; T7 round 10, the fallen unit, 2026-12-15): the game's data says which
// rooms hold whom (../art/fallen.ts), the same every time, most in the run's first rooms; no rule reads it; the page lays
// each body on the floor behind the fighters and draws a hover over it that says who they were and their viewer status,
describe("the fallen", () => {
  const YARD = join(import.meta.dirname, "../../../..");

  /** The plan's rows a run fights on (the bible's: 1 the cold open, 12 the stair), and a run's fallen by row over many seeds. */
  const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12] as const;
  const SEEDS = Array.from({ length: 3000 }, (_, i) => 1_000_000 + i * 7919);

  describe("which rooms hold whom (art/fallen.ts)", () => {
    it("gives the same people for the same run, act, row and room, and other people in other runs", () => {
      for (const seed of SEEDS.slice(0, 200)) for (const row of ROWS) expect(fallenIn(seed, 1, row, "beast_x")).toEqual(fallenIn(seed, 1, row, "beast_x"));
      const firstRooms = SEEDS.slice(0, 200).map((s) => JSON.stringify(fallenIn(s, 1, 1, "beast_open")));
      expect(new Set(firstRooms).size).toBeGreaterThan(100);
    });

    it("puts most of them in the run's first rooms, and now and then one later (LN203)", () => {
      const perRow = (row: number) => SEEDS.reduce((a, s) => a + fallenIn(s, 1, row, `beast_room_${row}`).length, 0) / SEEDS.length;
      const first = [1, 2, 3].map(perRow);
      const later = ROWS.filter((r) => r > 3).map(perRow);
      expect(Math.min(...first)).toBeGreaterThan(3 * Math.max(...later));
      // Now and then later: about one room in eight past the third.
      for (const n of later) expect(n).toBeGreaterThan(0.05);
      const share = first.reduce((a, b) => a + b, 0) / (first.reduce((a, b) => a + b, 0) + later.reduce((a, b) => a + b, 0));
      expect(share).toBeGreaterThan(0.65);
      expect(share).toBeLessThan(0.9);
      // A later act's first rooms are later rooms of the run.
      const actTwo = SEEDS.reduce((a, s) => a + fallenIn(s, 2, 1, "beast_room_1").length, 0) / SEEDS.length;
      expect(actTwo).toBeLessThan(first[0]! / 3);
    });

    it("is read by no rule: no file of the game's rules or the chassis imports it (LN206, LN208)", () => {
      const files = (dir: string): string[] =>
        readdirSync(dir).flatMap((f) => {
          const p = join(dir, f);
          if (f === "node_modules") return [];
          return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
        });
      const rules = [...["content", "mechanics", "bible", "players", "variants"].map((d) => join(YARD, "games/beast", d)), join(YARD, "packages/core/src"), join(YARD, "packages/sim/src")];
      const readers = rules.flatMap(files).filter((f) => /art\/fallen(\.ts)?["']/.test(readFileSync(f, "utf8")));
      expect(readers).toEqual([]);
    });
  });
});

// The open cage is as tall as what stands in it (table.tsx): it is drawn at that height from the moment something is in
// it, and low again once it is out. Regression (seen on the pages, 2026-12-24): it stood at the height it was first drawn
describe("the bars that drop in", () => {
  // Regression (heard at the way back's list, 2026-12-24): gone forward again to a fight with bars up, nine of them dropped
  // in and rang, where a page one goes to stands finished and silent (ShellState.back). Out again they still go as they went.
  it.each([false, true])("bars drop in one after another as they are put up, and stand at once and silent on a page gone to: gone to %s", async (back) => {
    // A clock that runs: on a held one everything stands as it ends up.
    const clock = Object.assign(new ManualClock(), { frozen: () => false }), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    // As the store has it once one has gone (`goes`), and until the next step.
    (store as unknown as { back: boolean }).back = back;
    store.setSettings({ motion: "full", speed: "normal" });
    const page = openDocument();
    const { createRoot } = await import("react-dom/client");
    const root = createRoot(page as never), rang: number[] = [], counted: number[] = [];
    const Cage = (props: { readonly up: number }) => {
      counted.push(useStanding(props.up));
      return createElement(CageBars, { size: { w: 200, h: 140 }, inside: [], onLands: () => {}, tight: false, burst: false, up: props.up, old: props.up, wall: 0, more: 0, onRod: (step) => void rang.push(step) });
    };
    const stands = async (up: number): Promise<void> => act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cage, { up }))));
    await stands(0);
    await stands(9);
    const atOnce = counted.at(-1);
    await act(async () => clock.advance(2000));
    expect({ atOnce, then: counted.at(-1), rang: rang.length }).toEqual(back ? { atOnce: 9, then: 9, rang: 0 } : { atOnce: 0, then: 9, rang: 9 });
    await act(async () => root.unmount());
  });
});

// The quiet before a boss, and the Beast's No (client/quiet.ts, client/skin/no.ts; asked for so, 2026-12-23: "Find your own
describe("the quiet before a boss", () => {
  const { director, gate } = BOSSES_LATER.cases;

  describe("the quiet before a boss", () => {
    // Regression (seen on film, 2026-12-24): four bosses that came later stood in their rooms at once, under the block's own sign.
    it("is before every boss but the Grey Man, who has the dark, and his name is over the door while he is in the room", () => {
      const m = { told: null } as Pick<Model, "told">;
      const names = game.content.acts.flatMap((a) => bossesOf(a).map((b) => {
        const kase = game.content.cases[b.fallback]!;
        return [bossOf(game, kase)!.name.toUpperCase(), nameOver(m, kase.id, caseSlots(kase).map((x) => x.enemy as string)), nameOver(m, kase.id, [])];
      }));
      expect(names.filter((x) => x[0] !== x[1])).toEqual([["THE GREY MAN", null, null]]);
      expect(names.map((x) => x[2])).toEqual(names.map(() => null));
    });
  });

  describe("what END TURN costs", () => {
    // Regression (seen on film, 2026-12-23): "-5" stood under END TURN in the Doorman's quiet, before he was in the room.
    it("waits for the boss: for nobody yet in the quiet, then for him, and for no one in any other fight", () => {
      const m = (quiet?: "tape" | "named") => ({ told: quiet === undefined ? null : { quiet } }) as unknown as Pick<Model, "told">;
      const him = [{ enemy: BOSSES_LATER.enemies.doorman, uid: 4 }];
      expect([awaited(m("tape"), gate as string, []), awaited(m("named"), gate as string, [])]).toEqual(["nobody", "nobody"]);
      expect(awaited(m(), gate as string, him)).toBe(thingFigure(4));
      expect([awaited(m(), gate as string, []), awaited(m(), "beast_moths", [{ enemy: "beast_moth", uid: 4 }])]).toEqual([null, null]);
    });
  });
});
