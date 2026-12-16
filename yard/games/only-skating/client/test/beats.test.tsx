// The motion unit's tests (T7 r1, the architect's plan, unit "motion", 2026-12-14): what Only Skating's cue table makes
// of a step's log, laid out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts) as the stage and
// the overlay receive it. Every log is the engine's: fights built by the game's own test helpers, each hand planted, and
// the plan's worked fight (docs/yard/only-skating/mechanic/synthesis.md 9; test/example.test.ts) played turn by turn.
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/beats.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, Observation, View } from "../../../../packages/core/src/index.ts";
import { foldEvents, legalAction, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { READ_MS } from "../../../../packages/shell/src/stage/timing.ts";
import { ACT_LEAD } from "../../../../packages/shell/src/stage/weight.ts";
import { seedsOf } from "../../../../packages/sim/src/seeds.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight, foe } from "../../content/keys.ts";
import { DEBT, DEBT_EV, LINE, LINE_EV } from "../../mechanics/types.ts";
import type { DebtRun } from "../../mechanics/types.ts";
import { fightOf, read } from "../../test/helpers/fight.ts";
import { handUid, plantHand } from "../../test/helpers/fixture.ts";
import { AS, BAIL_POSE, HOLD, cues } from "../beats.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { FIG, SEVEN_TWENTY, ZONE } from "../shape.tsx";

const STATUSES = statusTableOf(game);
const SEED = seedsOf("dev", 1)[0]!;
const LEVELS: readonly MotionLevel[] = ["off", "light", "lively"];

/** The engine's fold (engine.tsx): one event into the presented view. */
const fold = (v: View, e: GameEvent): View => foldEvents(v, [{ block: "play", label: "", children: [e] }], STATUSES);

/** The pack's observation as the client's (shape.tsx `SkateObs`): the cue table reads only the pack's part. */
const skate = (o: Observation): SkateObs => ({ ...o, turn: null, owed: { owed: [], free: [] } });

type Step = { readonly state: GameState; readonly laid: readonly Laid<Shape>[] };

/** Takes one action by its key and lays its shown log out as the replay does, at Normal speed. */
function take(s: GameState, key: string, level: MotionLevel = "light"): Step {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  const before = observe(game, s);
  const after = observe(game, r.state);
  const shown = playerEvents(r.events, before, after) as unknown as Log<GameEvent>;
  const laid = layoutReplay<Shape>(playerView(s), { shown, panels: [] }, { engine: { fold }, cues, obs: skate(after), before: skate(before), timing: { level, reach: () => 0 } }, "normal").cues;
  return { state: r.state, laid };
}

const beatsOf = <K extends Beat["beat"]>(laid: readonly Laid<Shape>[], kind: K): Extract<Beat, { readonly beat: K }>[] =>
  laid.flatMap((c) => c.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind));
const eventOf = (c: Laid<Shape>): GameEvent | null => (c.cue.t === "event" ? c.cue.event : null);
const isMech = (c: Laid<Shape>, by: string, ev: string): boolean => {
  const e = eventOf(c);
  return e?.e === "mech" && e.by === by && e.ev === ev;
};
const only = <T,>(xs: readonly T[], what: string): T => {
  if (xs.length !== 1) throw new Error(`${xs.length} ${what}, not one`);
  return xs[0]!;
};

/** A hand planted with these cards and the turn's energy as dealt, then each played in order: each play's step, and the state after. */
function plays(s0: GameState, hand: readonly CardKey[], cards: readonly CardKey[], level: MotionLevel = "light"): { readonly state: GameState; readonly steps: readonly Step[] } {
  let s = plantHand(game, s0, hand, read(game, s0).enc.player.energy);
  const steps: Step[] = [];
  for (const k of cards) {
    const st = take(s, `play:${handUid(game, s, k)}`, level);
    steps.push(st);
    s = st.state;
  }
  return { state: s, steps };
}

// ---- the fights --------------------------------------------------------------------------------------------------

/** Act 1's first fight on the stair: three Troopers of the Levy, the starter deck. */
const boots = (): GameState => fightOf(game, fight("a1-first-boots"), STARTER, { seed: SEED });

/** Three Ollies played at the boots: a line of 18 open. */
const lineOfThree = (level: MotionLevel = "light") => plays(boots(), ["ollie", "ollie", "ollie", "brace", "boneless"], ["ollie", "ollie", "ollie"], level);

/** The plan's worked fight (synthesis 9): seed 3038's deck, Slate Grip Tape, one debt owed for Speed, at the Pay Wagon. */
const SECTION9_DECK: readonly CardKey[] = [...STARTER, "three_sixty", "frontside_180", "kick_turn", "wind_up", "pop_out", "fifty_fifty", "boardslide", "stalefish"];
const wagonFight = (): GameState =>
  fightOf(game, fight("a1-boss"), SECTION9_DECK, { seed: SEED, parts: ["slate_grip_tape"], act: 1, debt: (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, gift: "speed", from: "stash" }], nextId: 2 }) });

const foeUid = (s: GameState, k: Parameters<typeof foe>[0]): number => {
  const e = read(game, s).enc.enemies.find((x) => x.enemy === foe(k));
  if (e === undefined) throw new Error(`no ${k} on the board`);
  return e.uid;
};

type Turn = { readonly hand: readonly CardKey[]; readonly cards: readonly CardKey[]; readonly end: (s: GameState) => string };
const landOn = (k: Parameters<typeof foe>[0]) => (s: GameState) => `endTurn:land:${foeUid(s, k)}`;
const rideOn = () => "endTurn:ride";

/** Section 9's turns, as test/example.test.ts plays them. */
const SECTION9: readonly Turn[] = [
  { hand: ["ollie", "ollie", "ollie", "pop_out"], cards: ["ollie", "ollie", "ollie"], end: landOn("pay_wagon") },
  { hand: ["brace", "brace", "boardslide", "stalefish"], cards: ["boardslide", "brace", "brace"], end: landOn("bailiff") },
  { hand: ["three_sixty", "kick_turn", "wind_up", "boneless"], cards: ["wind_up", "kick_turn", "three_sixty"], end: landOn("pay_wagon") },
  { hand: ["fifty_fifty", "brace", "ollie", "ollie", "brace"], cards: ["fifty_fifty", "brace", "ollie"], end: rideOn },
  { hand: ["frontside_180", "brace", "brace", "ollie", "boneless"], cards: ["frontside_180", "brace", "brace", "ollie"], end: landOn("trooper") },
  { hand: ["fifty_fifty", "kick_turn", "stalefish", "ollie", "brace"], cards: ["fifty_fifty", "kick_turn", "stalefish"], end: rideOn },
];

/** The end of section 9's turn `n` (from 1), the turns before it played, laid at `level`. */
function section9End(n: number, level: MotionLevel = "light"): Step {
  let s = wagonFight();
  for (const [i, t] of SECTION9.slice(0, n).entries()) {
    const p = plays(s, t.hand, t.cards, level);
    const end = take(p.state, t.end(p.state), level);
    if (i === n - 1) return end;
    s = end.state;
  }
  throw new Error(`section 9 has no turn ${n}`);
}

// ---- the tests ---------------------------------------------------------------------------------------------------

describe("a card played", () => {
  it("is Scuff's pose by the card's slug, then the trick flies from the hand to the line; its move to the discard pile is silent", () => {
    const first = lineOfThree().steps[0]!;
    const pose = only(beatsOf(first.laid, "pose"), "poses");
    expect(pose).toEqual({ beat: "pose", who: FIG.hero, pose: "ollie", as: AS.trick });
    const flights = beatsOf(first.laid, "card");
    expect(flights).toHaveLength(1);
    expect(flights[0]).toMatchObject({ from: ZONE.hand, to: ZONE.line });
    // The pose comes first: the card leaves her hand as she pops.
    const at = (k: Beat["beat"]) => first.laid.find((c) => c.beats.some((b) => b.beat === k))!.seq;
    expect(at("pose")).toBeLessThan(at("card"));
  });

  it("is a card that is no trick flying to the pile its play leaves it in, her pose falling back to the shell's play", () => {
    const p = plays(boots(), ["brace", "ollie", "ollie", "ollie", "boneless"], ["brace"]);
    const brace = p.steps[0]!;
    expect(only(beatsOf(brace.laid, "pose"), "poses")).toEqual({ beat: "pose", who: FIG.hero, pose: "brace", as: AS.card });
    expect(only(beatsOf(brace.laid, "card"), "flights")).toMatchObject({ from: ZONE.hand, to: ZONE.discard });
    expect(beatsOf(brace.laid, "guard")).toEqual([{ beat: "guard", who: FIG.hero, amount: expect.any(Number) }]);
  });
});

describe("a landing", () => {
  it.each(LEVELS)("gives her pose before her attack, on one cue, and the blow lands on its first hit's cue (motion %s)", (level) => {
    const l = lineOfThree(level);
    const land = take(l.state, "endTurn:land:1", level);
    const landed = only(land.laid.filter((c) => isMech(c, LINE, LINE_EV.landed)), "landings");
    expect(landed.beats.map((b) => b.beat)).toEqual(["pose", "attack"]);
    const firstHit = land.laid.find((c) => c.beats.some((b) => b.beat === "hit"))!;
    expect(landed.at + landed.dur).toBe(firstHit.at);
  });

  it("that carries on is one attack at both foes it reaches, the named foe first, and the one it fells falls", () => {
    const l = lineOfThree();
    const land = take(l.state, "endTurn:land:1");
    const attack = only(beatsOf(land.laid.filter((c) => isMech(c, LINE, LINE_EV.landed)), "attack"), "attacks");
    expect(attack).toEqual({ beat: "attack", who: FIG.hero, at: [FIG.foe(1), FIG.foe(2)], hits: 2, swing: "blow", weight: "small" });
    expect(beatsOf(land.laid, "hit").slice(0, 2).map((h) => h.who)).toEqual([FIG.foe(1), FIG.foe(2)]);
    expect(beatsOf(land.laid, "defeat")).toEqual([{ beat: "defeat", who: FIG.foe(1), how: "fall", weight: "medium" }]);
    // Their turn is the two left standing, each by its own id.
    expect(beatsOf(land.laid, "turn").filter((t) => t.who !== FIG.hero).map((t) => t.who)).toEqual([FIG.foe(2), FIG.foe(3)]);
  });

  it("with less than a 720 takes the pose of the line's last trick", () => {
    const p = plays(boots(), ["ollie", "boneless", "brace", "brace", "brace"], ["ollie", "boneless", "brace"]);
    // Boneless is a trick with Block: it flies to the line, and her guard shows.
    expect(beatsOf(p.steps[1]!.laid, "card")).toEqual([{ beat: "card", uid: expect.any(Number), from: ZONE.hand, to: ZONE.line }]);
    expect(beatsOf(p.steps[1]!.laid, "guard")).toHaveLength(1);
    const land = take(p.state, "endTurn:land:2");
    expect(beatsOf(land.laid, "pose")[0]).toEqual({ beat: "pose", who: FIG.hero, pose: "boneless", as: AS.trick });
  });

  // The verifier's break M41 (T7 r1, 2026-12-15): a 540 posed as seven_twenty passed; the line above held no spin.
  it("of a 540, a half turn short of a 720, takes the pose of the line's last trick", () => {
    const p = plays(fightOf(game, fight("a1-first-boots"), [...STARTER, "three_sixty", "frontside_180"], { seed: SEED }), ["three_sixty", "frontside_180", "brace", "brace", "brace"], ["three_sixty", "frontside_180"]);
    const land = take(p.state, "endTurn:land:2");
    const spun = only(land.laid.filter((c) => isMech(c, LINE, LINE_EV.spun)), "spins");
    expect(eventOf(spun)).toMatchObject({ n: 3 });
    expect(beatsOf(land.laid, "pose")[0]).toEqual({ beat: "pose", who: FIG.hero, pose: "frontside_180", as: AS.trick });
  });

  it("of a 720 takes the pose seven_twenty, then the gods' line holds before the Bailiff walks off (section 9, turn 3)", () => {
    const t3 = section9End(3);
    const landed = only(t3.laid.filter((c) => isMech(c, LINE, LINE_EV.landed)), "landings");
    expect(landed.beats[0]).toEqual({ beat: "pose", who: FIG.hero, pose: SEVEN_TWENTY, as: AS.trick });
    expect(landed.beats[1]).toMatchObject({ beat: "attack", who: FIG.hero });
    const letOff = only(t3.laid.filter((c) => isMech(c, DEBT, DEBT_EV.letOff)), "let-offs");
    expect(letOff.beats).toEqual([{ beat: "hold", ms: HOLD.letOff }]);
    const flee = t3.laid.find((c) => c.beats.some((b) => b.beat === "defeat" && b.how === "flee"))!;
    expect(flee.seq).toBeGreaterThan(letOff.seq);
    expect(flee.at).toBeGreaterThanOrEqual(letOff.at + HOLD.letOff);
  });
});

describe("a ride and their turn", () => {
  it("stamps Ridden on each foe and holds on the line's count", () => {
    const one = plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]);
    const ride = take(one.state, "endTurn:ride");
    expect(beatsOf(ride.laid, "status").filter((b) => b.glyph === "closing").map((b) => b.who)).toEqual([FIG.foe(1), FIG.foe(2), FIG.foe(3)]);
    expect(only(ride.laid.filter((c) => isMech(c, LINE, LINE_EV.rides)), "rides").beats).toEqual([{ beat: "hold", ms: HOLD.ride }]);
  });

  it("lands the bail and the loot on the blow that makes them: she comes off the board, the bail is stamped, the coin on the trooper who took it", () => {
    const one = plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]);
    const ride = take(one.state, "endTurn:ride");
    // The pack logs the bail and the loot after the hit they come of (line/ride.ts lineAfterHit): their own cues hold
    // nothing, and the blow carries them (T7 r2, looker-rules 10: the riders were read before the hit and came a blow late).
    for (const ev of [LINE_EV.bailed, "paid"]) for (const c of ride.laid.filter((x) => isMech(x, LINE, ev))) expect(c.beats).toEqual([]);
    const blow = ride.laid.find((c) => c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero))!;
    expect(blow.beats[0]).toMatchObject({ beat: "hit", who: FIG.hero });
    expect(blow.beats.slice(1)).toEqual([
      { beat: "pose", who: FIG.hero, pose: BAIL_POSE, as: AS.bail },
      { beat: "status", who: FIG.hero, glyph: "bail", delta: 1 },
      { beat: "status", who: FIG.foe(1), glyph: "gold", delta: expect.any(Number) },
    ]);
  });

  // Regression (the motion unit, 2026-12-14): the client template stamped every status change, a fall to 0 too, and
  // the overlay draws no stamp for one; a bail clears Ridden off each foe inside the trooper's act, so the trooper's
  // wind-up held 540 ms of nothing (three 180 ms stamps) before his blow. A status that goes down now takes no time.
  it("winds the trooper up and lands his blow with nothing between, though the bail clears Ridden off three foes first", () => {
    const one = plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]);
    const ride = take(one.state, "endTurn:ride");
    const act = ride.laid.find((c) => c.beats.some((b) => b.beat === "attack" && b.who === FIG.foe(1)))!;
    expect(act.beats[0]).toEqual({ beat: "turn", who: FIG.foe(1) });
    expect(act.dur).toBe(ACT_LEAD.medium);
    expect(beatsOf(ride.laid, "status").every((b) => b.delta > 0)).toBe(true);
  });

  it("names the wagon as the actor while the Bailiff just in sits out, and the wagon shoots as a boss (section 9, turn 1)", () => {
    const t1 = section9End(1);
    const attacks = beatsOf(t1.laid, "attack").filter((a) => a.who !== FIG.hero);
    const wagon = FIG.foe(foeUid(wagonFight(), "pay_wagon"));
    expect(attacks).toEqual([{ beat: "attack", who: wagon, at: [FIG.hero], hits: 1, swing: "shot", weight: "boss" }]);
  });

  // The integrator, 2026-12-14: the beats weighed a foe by its role alone while the scene weighed it by role and size,
  // so a Sentry stood as a big heavy figure and swung as a man.
  it("swings a big foe as heavy as its figure stands: the Unbending Sentry's hammer is a heavy blow", () => {
    const s0 = fightOf(game, fight("a1-bridge"), STARTER, { seed: SEED });
    const sentry = FIG.foe(foeUid(s0, "knight"));
    let s = s0;
    const swings: Extract<Beat, { readonly beat: "attack" }>[] = [];
    for (let i = 0; i < 3 && swings.length === 0; i++) {
      const t = take(s, "endTurn:");
      swings.push(...beatsOf(t.laid, "attack").filter((a) => a.who === sentry && a.hits > 0));
      s = t.state;
    }
    expect(swings.length).toBeGreaterThan(0);
    for (const a of swings) expect(a.weight).toBe("heavy");
  });

  it("stamps a Hold spent on the blow it keeps the line through (section 9, turn 6)", () => {
    const t6 = section9End(6);
    const blow = t6.laid.find((c) => c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero))!;
    expect(blow.beats.slice(1)).toEqual([{ beat: "status", who: FIG.hero, glyph: "hold", delta: 1 }]);
    expect(t6.laid.filter((c) => isMech(c, LINE, LINE_EV.held)).every((c) => c.beats.length === 0)).toBe(true);
  });
});

describe("the gods' debts", () => {
  it("hold for a Bailiff told after a bail, walk him in from the right, and stamp her Winded while he stands", () => {
    const owing = fightOf(game, fight("a1-first-boots"), STARTER, { seed: SEED, debt: (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, gift: "speed", from: "stash" }], nextId: 2 }) });
    const one = plays(owing, ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]);
    const ride = take(one.state, "endTurn:ride");
    const told = only(ride.laid.filter((c) => isMech(c, DEBT, DEBT_EV.told)), "tellings");
    expect(told.beats).toEqual([{ beat: "hold", ms: HOLD.told }]);
    const bailiff = FIG.foe(foeUid(ride.state, "bailiff"));
    const arrive = ride.laid.find((c) => c.beats.some((b) => b.beat === "arrive"))!;
    expect(arrive.beats).toEqual([{ beat: "arrive", who: bailiff, from: "right" }]);
    expect(arrive.seq).toBeGreaterThan(told.seq);
    const winded = ride.laid.find((c) => isMech(c, DEBT, DEBT_EV.winded))!;
    expect(winded.beats).toEqual([{ beat: "status", who: FIG.hero, glyph: "winded", delta: 1 }]);
  });

  it("hold every one of the game's own moments to one look at a number with motion off, but the gods' line", () => {
    const one = plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"], "off");
    const ride = take(one.state, "endTurn:ride", "off");
    expect(only(ride.laid.filter((c) => isMech(c, LINE, LINE_EV.rides)), "rides").beats).toEqual([{ beat: "hold", ms: READ_MS }]);
    expect(only(beatsOf(section9End(3, "off").laid, "hold"), "holds")).toEqual({ beat: "hold", ms: HOLD.letOff });
  });
});
