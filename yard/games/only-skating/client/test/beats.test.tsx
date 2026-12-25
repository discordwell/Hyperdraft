// The motion unit's tests (T7 r1, the architect's plan, unit "motion", 2026-12-14; brought to the T4 r4 rules by unit
// client, 2026-12-20): what Only Skating's cue table makes of a step's log, laid out by the shell's own replay timeline
// (packages/shell/src/stage/timeline.ts) as the stage and the overlay receive it. Every log is the engine's: fights built
// by the game's own test helpers, each hand planted from the pack's own cards (test/pack.tsx). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/beats.test.tsx

import { describe, expect, it } from "vitest";
import type { EncSim, GameEvent, GameState, Observation, View } from "../../../../packages/core/src/index.ts";
import { actionId, foldEvents, legalAction, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Log, MotionLevel, Speed } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { GOES_DOWN, READ_MS } from "../../../../packages/shell/src/stage/timing.ts";
import { melee } from "../../../../packages/shell/src/stage/beats.ts";
import { ACT_LEAD, blowPause } from "../../../../packages/shell/src/stage/weight.ts";
import { STAMP_MS } from "../../../../packages/shell/src/stage/fx/fx.ts";
import { seedsOf } from "../../../../packages/sim/src/seeds.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, card, fight, foe, part } from "../../content/keys.ts";
import { lineTuning } from "../../mechanics/line/tuning.ts";
import { FOE_EV } from "../../mechanics/line/foes.ts";
import { UP_SAYS } from "../../mechanics/line/habits.ts";
import { heldOf } from "../../mechanics/line/fit.ts";
import type { LineState } from "../../mechanics/types.ts";
import { BLESSINGS, DEBT, DEBT_EV, LINE, LINE_EV } from "../../mechanics/types.ts";
import { edit, fightOf, inHand, lineIn, play, read } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, standing, unhurt } from "../../test/helpers/spots.ts";
import { HELD, liftsOf, volley } from "../blows.ts";
import { BODIES, fallsFor, standsIn } from "../bodies.ts";
import { AS, HANG_POSE, HOLD, PAID, STRUCK, WIPE_OUT_POSE, cues, endingIn } from "../beats.tsx";
import { SAND_CART } from "../hung-at.ts";
import type { Shape, SkateObs } from "../shape.tsx";
import { FIG, ZONE, mechOf } from "../shape.tsx";
import { LET_OFF_MS } from "../let-off.tsx";
import { PACE } from "../pace.ts";
import { landingOn, playbackOf } from "../playback.ts";
import { art, look } from "../art.tsx";
import { lineChips } from "../fight.tsx";
import { DIPS, TIPS } from "../tips.ts";
import { fightIn, lesson, position, steps } from "../lesson.ts";
import { SHEET } from "../sheet.ts";
import { fallenAt, slice } from "../slice.tsx";
import { darkAt, lastPicture, lightOf } from "../last.tsx";
import { encounterOf, layoutFor, sceneOf } from "../table.tsx";
import { BOOT, LEAVES } from "../skin/below/names.ts";
import { BOSS_GOES, inLine, trickFor } from "../skin/plays.ts";
import { DIE, RISE, STRIKES } from "../skin/below/names.ts";
import { landLine } from "../bill-words.ts";
import { claimsOf, leavesAt, upAt } from "../line.tsx";
import { godsOfRun, turnOf } from "../turn.tsx";
import { blessingOfGod, handUid, lineData, owing, plantHand, tricksOf } from "./pack.tsx";

const STATUSES = statusTableOf(game);
const SEED = seedsOf("dev", 1)[0]!;
const LEVELS: readonly MotionLevel[] = ["off", "light", "lively"];

/** The engine's fold (engine.tsx): one event into the presented view. */
const fold = (v: View, e: GameEvent): View => foldEvents(v, [{ block: "play", label: "", children: [e] }], STATUSES);

/** The pack's observation as the client's (shape.tsx `SkateObs`): the cue table reads only the pack's part. */
const skate = (o: Observation): SkateObs => ({ ...o, turn: null, gods: godsOfRun(game, o.run.act, null), seized: [], held: heldOf([]) });

type Step = { readonly state: GameState; readonly laid: readonly Laid<Shape>[] };

/** Takes one action by its key and lays its shown log out as the replay does, at Normal speed. */
/** `flies`: how long a played card is on its way to whom it acts on, as the page has it; without it no card goes there. */
function take(s: GameState, key: string, level: MotionLevel = "light", speed: Speed = "normal", flies: number | null = null): Step {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  const before = observe(game, s);
  const after = observe(game, r.state);
  const shown = playerEvents(r.events, before, after) as unknown as Log<GameEvent>;
  const laid = layoutReplay<Shape>(playerView(s), { shown, panels: [] }, { engine: { fold }, cues, obs: skate(after), before: skate(before), timing: { level, reach: () => 0, ...(flies === null ? {} : { plays: () => flies }) } }, speed).cues;
  return { state: r.state, laid };
}

const beatsOf = <K extends Beat["beat"]>(laid: readonly Laid<Shape>[], kind: K): Extract<Beat, { readonly beat: K }>[] =>
  laid.flatMap((c) => c.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind));
const eventOf = (c: Laid<Shape>): GameEvent | null => (c.cue.t === "event" ? c.cue.event : null);
const isMech = (c: Laid<Shape>, by: string, ev: string): boolean => {
  const e = eventOf(c);
  return e?.e === "mech" && e.by === by && e.ev === ev;
};
/** The cue a landing's beats stand on: its turn end's start (beats.tsx `landingBeats`). */
const landingCue = (laid: readonly Laid<Shape>[]): Laid<Shape> => only(laid.filter((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "endTurn" && c.beats.length > 0), "landings");
const only = <T,>(xs: readonly T[], what: string): T => {
  if (xs.length !== 1) throw new Error(`${xs.length} ${what}, not one`);
  return xs[0]!;
};

/** A hand planted with these cards (energy enough for all), then each played in order: each play's step, and the state after. */
function plays(s0: GameState, hand: readonly CardKey[], cards: readonly CardKey[], level: MotionLevel = "light"): { readonly state: GameState; readonly steps: readonly Step[] } {
  let s = plantHand(s0, hand, 9);
  const steps: Step[] = [];
  for (const k of cards) {
    const uid = handUid(s, k);
    const key = legalAction(game, s, `play:${uid}`) !== null ? `play:${uid}` : `play:${uid}:e${read(game, s).enc.enemies[0]!.uid}`;
    const st = take(s, key, level);
    steps.push(st);
    s = st.state;
  }
  return { state: s, steps };
}

// ---- the fights --------------------------------------------------------------------------------------------------

/** Act 1's first fight on the stair: three Troopers of the Levy, the starter deck. */
const boots = (): GameState => fightOf(game, fight("a1-first-boots"), STARTER, { seed: SEED });

/** Three Ollies played at the boots: a line open. */
const lineOfThree = (level: MotionLevel = "light") => plays(boots(), ["ollie", "ollie", "ollie", "brace", "boneless"], ["ollie", "ollie", "ollie"], level);

/** A spin trick that puts one spin on the bar and nothing else, so a bar is built to the spin. */
const ONE_SPIN = tricksOf("spin").find((k) => {
  const s = lineData(k)!.symbols[0];
  return s.spin === 1 && Object.values(s).reduce((a, b) => a + (b ?? 0), 0) === 1;
})!;

/** Spin tricks of one spin played until the bar holds `n` spins. */
function spins(s0: GameState, n: number, level: MotionLevel = "light"): GameState {
  const spin = ONE_SPIN;
  let s = s0;
  for (let i = 0; i < 6 && lineIn(game, s).bar.spin < n; i++) {
    s = plays(s, [spin, spin, spin, spin, spin], [spin], level).state;
    // Each a card of its own: the same one again would count for less (mechanics/line/stale.ts).
    s = edit(game, s, (es) => {
      delete (es.enc.mech![LINE] as unknown as LineState).done;
    });
  }
  return s;
}

const foeUid = (s: GameState, k: Parameters<typeof foe>[0]): number => {
  const e = read(game, s).enc.enemies.find((x) => x.enemy === foe(k));
  if (e === undefined) throw new Error(`no ${k} on the board`);
  return e.uid;
};

/** The boots while she owes the Carver: his Bailiff walks in on the first turn. */
const owingTheCarver = (): GameState => fightOf(game, fight("a1-first-boots"), STARTER, { seed: SEED, debt: (r) => owing(r, [blessingOfGod("spin")]) });
/** Act 1's boss while she owes the Carver: the Pay Wagon and his Bailiff, just in. */
const wagonFight = (): GameState => fightOf(game, fight("a1-boss"), STARTER, { seed: SEED, act: 1, debt: (r) => owing(r, [blessingOfGod("spin")]) });

// ---- the tests ---------------------------------------------------------------------------------------------------

describe("a landing on Suet's pots", () => {
  /** His fight with a line in hand that lands so much. */
  const worth = (points: number): GameState =>
    edit(game, fightOf(game, fight("a2-boss"), STARTER, { act: 2, difficulty: "hard", hp: 90 }), (es) => {
      const l = es.enc.mech![LINE] as unknown as LineState;
      l.cards.push({ uid: es.enc.piles.hand[0]!.uid as number, key: "brace", tier: 0, points, plain: true, put: { spin: 0, grind: 0, hands: 0, flip: 0 } });
      l.plainPoints = points;
    });
  /** When each blow on him lands, from the pot's giving way, and how much it is. */
  const onHim = (points: number, level: MotionLevel = "light") => {
    const s = worth(points), him = foeUid(s, "cook"), { laid } = take(s, "endTurn:thing", level);
    const from = laid.find((c) => isMech(c, LINE, LINE_EV.spotDone))!.at;
    return laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" && b.who === FIG.foe(him) ? [{ at: c.at - from, amount: b.amount, force: b.force ?? 0 }] : [])));
  };

  it("tips them one after another, each harder than the last, all four within a second and three quarters, and what is over lands on him behind them", () => {
    for (const [points, heats, pots] of [[200, [150], 1], [400, [150, 220], 2], [1100, [150, 220, 290, 360, 80], 4]] as const) {
      const blows = onHim(points);
      expect(blows.map((b) => b.amount)).toEqual(heats);
      expect(blows[0]!.at).toBeCloseTo(TIPS.down + TIPS.along, 0);
      blows.slice(1).forEach((b, i) => expect(b.at - blows[i]!.at, `${points}, pot ${i + 2}`).toBeGreaterThanOrEqual(TIPS.apart - TIPS.along));
      expect(blows[pots - 1]!.at).toBeLessThanOrEqual(1750);
      // LAND says how many go.
      expect(turnOf(worth(points))!.ends.find((e) => e.kind === "thing")!.gives?.pours).toBe(pots);
    }
  });
  // Regression (the Field Kitchen, 2026-12-25): each Crawler wore the 36 health he had left, where a landing on a man writes the whole of its hit.
  it("writes all that comes down on each of them, however little he has left, pointed at and as it falls", () => {
    const s = lineFor(unhurt(spotFight("a2-pots")), 264), each = turnOf(s)!.ends.find((e) => e.kind === "thing")!;
    const falls = take(s, "endTurn:thing").laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" && b.who !== FIG.hero ? [b.amount] : [])));
    expect([each.over!.map((x) => x.n), falls]).toEqual([[132, 132], [132, 132]]);
  });
  it("gives each its own number with motion off as well", () => {
    expect(onHim(1100, "off").map((b) => b.amount)).toEqual([150, 220, 290, 360, 80]);
  });
  it("has him seen to dip her as she rides on under one, and it costs her as it is over her, before any of them makes his move", () => {
    const s = worth(100), cook = FIG.foe(foeUid(s, "cook")), dip = (level: MotionLevel) => {
      const { laid } = take(s, "endTurn:ride", level), i = laid.findIndex((c) => isMech(c, LINE, LINE_EV.spotMoved));
      return { laid, i, does: laid[i]!, hit: laid.slice(i).find((c) => beatsOf([c], "hit").length > 0)! };
    };
    const { laid, i, does, hit } = dip("light");
    expect(beatsOf([does], "attack")).toMatchObject([{ who: cook, at: [FIG.hero], hits: 1, swing: "shot", with: "flame" }]);
    expect(beatsOf([hit], "hit")).toMatchObject([{ who: FIG.hero, amount: 7, blocked: false }]);
    expect(hit.at - does.at).toBeCloseTo(DIPS.lid + DIPS.over, 0);
    // The boot of whoever stands in front meets her on the way, and nobody has made his move yet.
    expect(beatsOf(laid.slice(0, i), "attack").map((b) => b.with)).toEqual([BOOT]);
    const off = dip("off");
    expect(beatsOf([off.does], "attack")).toEqual([]);
    expect(beatsOf([off.hit], "hit")).toMatchObject([{ who: FIG.hero, amount: 7 }]);
  });
});

describe("a piece of the park that comes down on her", () => {
  it("is one blow with his hit: what gets past her Block goes off her as it lands, and beside it stands what her Block held", () => {
    const on = plays(fightOf(game, fight("a3-collection"), STARTER, { act: 3, difficulty: "hard", hp: 90 }), ["kickflip", "five_o"], ["kickflip", "five_o"]).state;
    for (const level of ["light", "off"] as const) for (const [block, amount, held] of [[102, 10, 30], [22, 20, 20]] as const) {
      const s = edit(game, on, (es) => void (es.enc.player.block = block)), { laid, state } = take(s, "endTurn:ride", level);
      // The boot that meets her on the way comes before it.
      const his = laid.findIndex((c) => c.cue.t === "block" && c.cue.block.block === "enemyAct");
      // What gets through that much Block has her off her board as well, which costs her after it.
      const [first, ...more] = beatsOf(laid.slice(his), "hit");
      expect(first, `${level}, ${block}`).toMatchObject({ amount, held, blocked: false });
      expect(s.run.hp - state.run.hp).toBe(amount + more.reduce((n, b) => n + b.amount, 0));
      // Her bar goes with the blow.
      const at = laid.find((c) => c.beats.includes(first!))!.at;
      expect(laid.slice(his).filter((c) => eventOf(c)?.e === "hp").slice(0, held === 30 ? 1 : 2).map((c) => Math.round(c.at - at))).toEqual(held === 30 ? [0] : [0, 0]);
    }
  });
});

describe("a card played", () => {
  it("leaves the hand on the press, she pops 60 after it, and the page's line has it as it is there; its move to the discard pile is silent", () => {
    const first = lineOfThree().steps[0]!;
    const pose = only(beatsOf(first.laid, "pose"), "poses");
    expect(pose).toMatchObject({ beat: "pose", who: FIG.hero, pose: "ollie", as: AS.trick });
    const flights = beatsOf(first.laid, "card");
    expect(flights).toHaveLength(1);
    expect(flights[0]).toMatchObject({ from: ZONE.hand, to: ZONE.line });
    const cue = (k: Beat["beat"]) => first.laid.find((c) => c.beats.some((b) => b.beat === k))!;
    expect(cue("card").at).toBe(0);
    expect(cue("pose").at + (pose.after ?? 0)).toBe(60);
    // The picture stays as the page is drawn anew, and nothing waits for it: she plays the next one.
    expect(cue("cut")).toMatchObject({ at: PACE.way, dur: 0, beats: [{ beat: "cut", same: true }] });
    expect(first.laid.at(-1)!.at).toBe(PACE.way);
    // With motion off it is there at once.
    expect(lineOfThree("off").steps[0]!.laid.at(-1)!.at).toBe(0);
  });

  it("flies a card to the line exactly when its play joins the line, else to the pile its play leaves it in", () => {
    for (const k of ["ollie", "brace", "boneless"] as const) {
      const p = plays(boots(), [k, "ollie", "ollie", "ollie", "brace"], [k]);
      const st = p.steps[0]!;
      const joins = st.laid.some((c) => isMech(c, LINE, LINE_EV.trick));
      expect(only(beatsOf(st.laid, "pose"), "poses"), k).toMatchObject({ beat: "pose", who: FIG.hero, pose: k, as: joins ? AS.trick : AS.card });
      expect(only(beatsOf(st.laid, "card"), "flights"), k).toMatchObject({ from: ZONE.hand, to: joins ? ZONE.line : ZONE.discard });
    }
  });

  // Regression (filmed, 2026-12-24): the first of them had struck her before she was past him, and no lap was to be seen.
  it("has a lap go all the way round before it pays and before anybody closes in, once and twice", () => {
    for (const tier of [0, 1]) {
      const on = plays(fightOf(game, fight("a1-first-boots"), STARTER, { seed: SEED }), ["slow_grind", "lap_of_honour"], ["slow_grind"]).state;
      const s = edit(game, on, (es) => void Object.values(es.run.deck).filter((c) => (c.card as string) === "lap_of_honour").forEach((c) => Object.assign(c, { tier })));
      const { laid } = take(s, `play:${handUid(s, "lap_of_honour")}`, "light", "normal", 200), long = trickFor("lap_of_honour").ms;
      const sets = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "pose" && b.who === FIG.hero && b.pose === "lap_of_honour" ? [c.at] : [])));
      const blow = laid.find((c) => c.beats.some((b) => b.beat === "attack" && b.who !== FIG.hero))!;
      expect(sets, `tier ${tier}`).toHaveLength(tier + 1);
      const card = laid.find((c) => c.plays !== undefined)!;
      expect(card.at + card.plays!.leaves, "the card is gone from her hand before she is back").toBeLessThan(sets[0]! + long / 2);
      expect(blow.at - sets.at(-1)!, "they step up to her once she is back").toBeGreaterThanOrEqual(long * 0.9);
      if (tier === 1) expect(sets[1]! - sets[0]!, "and she goes again once she is back").toBeGreaterThanOrEqual(long * 0.9);
    }
  });
});

/** The poses of a landing's cue: the line's tricks again, then the one she lands on. */
const posesOf = (landed: Laid<Shape>): readonly Extract<Beat, { readonly beat: "pose" }>[] => beatsOf([landed], "pose");

describe("a landing", () => {
  it.each(LEVELS)("does the line's tricks again and the landing's own move before her attack, on the turn end's cue, and the blow lands on its first hit's cue (motion %s)", (level) => {
    const l = lineOfThree(level);
    const land = take(l.state, "endTurn:land:1", level);
    const landed = landingCue(land.laid);
    const tricks = level === "off" ? 0 : 3;
    expect(landed.beats.map((b) => b.beat)).toEqual([...Array<string>(tricks).fill("pose"), "pose", "hold", "attack"]);
    expect(posesOf(landed).slice(0, tricks).map((b) => b.pose)).toEqual(Array<string>(tricks).fill(inLine("ollie")));
    const firstHit = land.laid.find((c) => c.beats.some((b) => b.beat === "hit"))!;
    expect(landed.at + landed.dur).toBe(firstHit.at);
  });

  it("that carries on is one attack at both foes it reaches, the named foe first, and the one it fells falls", () => {
    const l = lineOfThree();
    const s = edit(game, l.state, (es) => {
      es.enc.enemies[0]!.hp = 1;
    });
    const land = take(s, "endTurn:land:1");
    const attack = only(beatsOf([landingCue(land.laid)], "attack"), "attacks");
    expect(attack).toMatchObject({ beat: "attack", who: FIG.hero, swing: "blow", weight: "small" });
    expect(attack.at.slice(0, 2)).toEqual([FIG.foe(1), FIG.foe(2)]);
    expect(beatsOf(land.laid, "hit").slice(0, 2).map((h) => h.who)).toEqual([FIG.foe(1), FIG.foe(2)]);
    expect(beatsOf(land.laid, "defeat").map((d) => d.who)).toContain(FIG.foe(1));
  });

  it("goes through the row: the first has the whole stop, each next is struck 200 after the one before, and falls while she is at the one behind him", () => {
    const s = edit(game, lineOfThree().state, (es) => {
      for (const e of es.enc.enemies.slice(0, 2)) e.hp = 1;
    });
    const { laid } = take(s, "endTurn:land:1");
    const blows = laid.filter((c) => c.beats.some((b) => b.beat === "hit"));
    expect(blows).toHaveLength(3);
    expect(beatsOf(blows.slice(0, 2), "defeat").map((d) => [d.who, d.how])).toEqual([[FIG.foe(1), "down"], [FIG.foe(2), "down"]]);
    const [first, second, third] = blows;
    expect(second!.at - first!.at).toBe(blowPause(beatsOf([first!], "hit")[0]!) + 160);
    expect(third!.at - second!.at).toBe(200);
    // He is still on his way down as she strikes the next.
    expect(second!.at + second!.dur).toBeGreaterThan(third!.at);
    expect(blows.map((c) => laid.find((x) => x.blows?.[FIG.hero] !== undefined)!.blows![FIG.hero]!.find((b) => b.at === c.at)!.pause)).toEqual([blowPause(beatsOf([first!], "hit")[0]!), 40, 40]);
  });

  it("that ends the fight slows everything until he lies, is quiet a moment, and turns the page with nothing of its own added", () => {
    const won = (level: MotionLevel, speed?: Speed) => take(edit(game, lineOfThree(level).state, (es) => {
      es.enc.enemies.splice(1);
      es.enc.enemies[0]!.hp = 1;
    }), "endTurn:land:1", level, speed).laid;
    const laid = won("light"), at = (kind: Beat["beat"], from = 0) => laid.find((c) => c.at >= from && c.beats.some((b) => b.beat === kind))!;
    const hit = at("hit"), cut = at("cut");
    expect(beatsOf([hit], "pace").map((b) => b.rate < 1 && b.press === "ends")).toEqual([true]);
    const quiet = at("hold", hit.at + 1);
    expect(beatsOf([quiet], "pace").map((b) => b.rate)).toEqual([1]);
    expect(beatsOf([quiet], "hold").every((b) => b.press === "ends")).toBe(true);
    // Regression (filmed, 2026-12-24): the page came 160 ms after he was down, and at Fast before he was. He lies there a third of a second, and at Fast a fifth.
    const fast = won("light", "fast"), i = laid.indexOf(quiet);
    expect(cut.at - quiet.at).toBeGreaterThanOrEqual(350);
    expect(cut.at - quiet.at).toBeLessThan(500);
    expect(fast[laid.indexOf(cut)]!.at - fast[i]!.at).toBeGreaterThanOrEqual(200);
    expect(fast[laid.indexOf(cut)]!.at - fast[i]!.at).toBeLessThan(300);
    expect(only(beatsOf(laid, "attack"), "attacks").past).toBe(true);
    // Regression (2026-12-23): her hand and the line went off on the blow's own frame, while the eye was on the blow. They stay as long as it is held.
    const ends = endingIn({ ...hit, replay: 1 })!, held = blowPause(only(beatsOf([hit], "hit"), "blows"));
    expect(ends.how).toBe("won");
    expect(ends.after).toBeGreaterThanOrEqual(held / only(beatsOf([hit], "pace"), "paces").rate);
    expect(ends.after).toBeLessThan((cut.at - hit.at) / 2);
    // One that leaves somebody standing does none of it, and neither does a page with motion off.
    const goesOn = take(lineOfThree().state, "endTurn:land:1").laid;
    expect(beatsOf(goesOn, "pace")).toEqual([]);
    expect(beatsOf(won("off"), "pace")).toEqual([]);
  });

  // Regression (filmed, 2026-12-24): a Greedygut takes 580 to fall and not 320, and the page turned as he met the floor.
  it("that ends the fight stands until whoever it felled lies there, at the same hour however long his body takes to fall", () => {
    const ends = (of: "a1-first-boots" | "a2-larder") => {
      const alone = edit(game, fightOf(game, fight(of), STARTER, { seed: SEED }), (es) => { es.enc.enemies.length = 1; es.enc.enemies[0]!.hp = 1; es.enc.waves.length = 0; });
      const { laid } = take(plays(alone, ["ollie"], ["ollie"]).state, "endTurn:land:1");
      const hit = laid.find((c) => beatsOf([c], "hit").length > 0)!, quiet = laid.find((c) => c.at > hit.at && beatsOf([c], "hold").length > 0)!;
      return { lasts: quiet.at - hit.at, held: blowPause(only(beatsOf([hit], "hit"), "blows")), rate: only(beatsOf([hit], "pace"), "paces").rate };
    };
    standsIn(["brute", "trooper"]);
    try {
      const trooper = ends("a1-first-boots"), brute = ends("a2-larder");
      expect(fallsFor("brute")).toBeGreaterThan(GOES_DOWN.fall);
      expect(brute.lasts).toBeGreaterThanOrEqual(brute.held + fallsFor("brute"));
      expect(brute.lasts / brute.rate).toBeCloseTo((brute.held + GOES_DOWN.fall) / trooper.rate, 0);
    } finally {
      standsIn([]);
    }
  });

  // Regression (2026-12-22): a landing of 122 on a foe with 52 health left said 52 over him, the engine's hit being only as
  // big as it takes to fell him; the number is what she landed.
  it("says the whole of what it brings over the foe it fells, and over the next what the first left of it", () => {
    const l = lineOfThree();
    const s = edit(game, l.state, (es) => {
      es.enc.enemies[0]!.hp = 1;
    });
    const deals = landingOn(observe(game, s), 1)!.deals;
    expect(deals).toBeGreaterThan(2);
    const hits = beatsOf(take(s, "endTurn:land:1").laid, "hit");
    expect(hits.slice(0, 2).map((h) => [h.who, h.amount])).toEqual([[FIG.foe(1), deals], [FIG.foe(2), deals - 1]]);
    // With a Kicker what goes on counts for more, on him and in the number that lay there before (2026-12-24: both left it out).
    const kicks = edit(game, s, (es) => void es.run.relics.push(part("kicker")));
    const goesOn = (deals - 1) * lineTuning(game).parts.kicker;
    expect(beatsOf(take(kicks, "endTurn:land:1").laid, "hit").slice(0, 2).map((h) => h.amount)).toEqual([deals, goesOn]);
    expect(turnOf(kicks)!.ends.find((e) => e.key === "endTurn:land:1")!.over!.slice(0, 2)).toEqual([{ uid: 1, n: deals }, { uid: 2, n: goesOn }]);
  });

  it("says what stood on him while she pointed at it, through some Block, through none and where nothing comes through", () => {
    const l = lineOfThree(), deals = landingOn(observe(game, l.state), 1)!.deals;
    for (const [hp, block] of [[999, 0], [999, 1], [999, deals], [999, deals + 9], [1, 0], [1, 1]] as const) {
      const s = edit(game, l.state, (es) => {
        Object.assign(es.enc.enemies[0]!, { hp, maxHp: 999, block });
      });
      const end = turnOf(s)!.ends.find((e) => e.key === "endTurn:land:1")!;
      expect(beatsOf(take(s, "endTurn:land:1").laid, "hit")[0]!.amount, `${hp} health, ${block} Block`).toBe(end.over![0]!.n);
    }
  });

  it("puts what it set off before its blow on the blow, so nothing stands between her wind-up and the hit", () => {
    const land = take(spins(boots(), 4), "endTurn:land:2");
    const landed = landingCue(land.laid);
    const hit = land.laid.find((c) => c.beats.some((b) => b.beat === "hit"))!;
    expect(hit.at).toBe(landed.at + landed.dur);
  });

  // The verifier's break M41 (T7 r1, 2026-12-15): a landing one spin short of the 720 posed as seven_twenty passed.
  it("of three spins, one short of the 720, does not land on a 720", () => {
    const s = spins(boots(), 3);
    expect(lineIn(game, s).bar.spin).toBe(3);
    const land = take(s, "endTurn:land:2");
    const poses = posesOf(landingCue(land.laid));
    expect(poses[0]).toMatchObject({ who: FIG.hero, pose: inLine(ONE_SPIN), as: AS.trick });
    expect(poses.at(-1)!.pose).toMatch(/^slam\//);
  });

  // LN263, LN498: the 720 is spin's Ultimate, and the Carver's feat in Act 1 while his Bailiff stands.
  it("of a 720 lands on a 720; letting the Carver's debt go, the turn goes on under the gods' line as his Bailiff walks off", () => {
    const s = edit(game, spins(owingTheCarver(), 4), (es) => {
      for (const e of es.enc.enemies) e.hp = 90;
    });
    expect(lineIn(game, s).bar.spin).toBeGreaterThanOrEqual(4);
    const land = take(s, `endTurn:land:${read(game, s).enc.enemies[0]!.uid}`);
    const landed = landingCue(land.laid);
    expect(posesOf(landed).at(-1)!.pose).toMatch(/^slam-720\//);
    expect(landed.beats.at(-1)).toMatchObject({ beat: "attack", who: FIG.hero });
    const letGo = only(land.laid.filter((c) => isMech(c, DEBT, DEBT_EV.letGo)), "debts let go");
    expect(letGo.beats).toEqual([{ beat: "hold", ms: PAID.after }]);
    const goes = only(land.laid.filter((c) => beatsOf([c], "defeat").some((b) => b.by?.pose === LEAVES)), "Bailiffs walking off");
    const next = land.laid.find((c) => c.at >= goes.at && c.beats.some((b) => b.beat === "attack"))!;
    expect(next.at).toBeLessThan(goes.at + PAID.ms / 2);
  });

  // Regression (2026-12-24, a stranger who owed two debts): the next Bailiff came in 0.8 s after the gods' line began and
  // his own words took its place as its last letter was sprayed, so nothing seen said that one of the two was paid.
  it("of one debt of two keeps the next Bailiff and his words back until the gods' line has been read, at every level", () => {
    for (const level of ["light", "off"] as const) {
      const two = fightOf(game, fight("a1-first-boots"), STARTER, { seed: SEED, debt: (r) => owing(r, [blessingOfGod("spin"), blessingOfGod("flip")]) });
      const s = edit(game, spins(two, 4, level), (es) => {
        for (const e of es.enc.enemies) e.hp = 90;
      });
      const { laid } = take(s, `endTurn:land:${read(game, s).enc.enemies[0]!.uid}`, level);
      const paid = only(laid.filter((c) => isMech(c, DEBT, DEBT_EV.letGo)), "debts let go"), next = only(laid.filter((c) => isMech(c, DEBT, DEBT_EV.bailiff)), "Bailiffs come in");
      expect(next.at - paid.at, level).toBeGreaterThanOrEqual(LET_OFF_MS);
      const goes = laid.find((c) => beatsOf([c], "defeat").some((b) => b.how === "flee"))!;
      expect(goes.at - paid.at, "he walks off under it").toBeLessThan(LET_OFF_MS / 2);
    }
  });

  // Regression (2026-12-24): a landing in the foes' turn (Kick Out) paid nothing. It is paid as any other, and seen so.
  it("in the foes' own turn pays the debt under the same line, and his Bailiff walks off before anybody else moves", () => {
    const owes = fightOf(game, fight("a1-first-boots"), [...STARTER, "kick_out", "hang_on"], { seed: SEED, debt: (r) => owing(r, [blessingOfGod("hands")]) });
    const s = edit(game, plays(owes, ["kick_out", "hang_on"], ["kick_out", "hang_on"]).state, (es) => {
      for (const e of es.enc.enemies) e.hp = 90;
    });
    const { laid } = take(s, "endTurn:ride");
    const letGo = only(laid.filter((c) => isMech(c, DEBT, DEBT_EV.letGo)), "debts let go");
    expect(letGo.beats).toEqual([{ beat: "hold", ms: PAID.after }]);
    const kicked = only(laid.filter((c) => isMech(c, LINE, LINE_EV.landed)), "landings");
    expect(kicked.at).toBeLessThan(letGo.at);
    const goes = only(laid.filter((c) => beatsOf([c], "defeat").some((b) => b.by?.pose === LEAVES)), "Bailiffs walking off");
    expect(goes.at - letGo.at).toBeGreaterThanOrEqual(0);
    expect(goes.at - letGo.at, "he walks off under it").toBeLessThan(LET_OFF_MS / 2);
    const next = laid.find((c) => c.at > letGo.at && c.beats.some((b) => b.beat === "attack"));
    if (next !== undefined) expect(next.at).toBeGreaterThanOrEqual(goes.at);
  });

  it("that ends the fight on the feat itself keeps the page until the gods' line is read", () => {
    const s = edit(game, spins(owingTheCarver(), 4), (es) => {
      for (const e of es.enc.enemies) e.hp = 1;
    });
    const { laid } = take(s, `endTurn:land:${read(game, s).enc.enemies[0]!.uid}`);
    const letGo = only(laid.filter((c) => isMech(c, DEBT, DEBT_EV.letGo)), "debts let go"), cut = laid.find((c) => c.beats.some((b) => b.beat === "cut"))!;
    expect(cut.at - letGo.at).toBeGreaterThanOrEqual(HOLD.letGo);
  });
});

describe("the golden hand", () => {
  /** A line of `n` tricks landed. */
  const landed = (n: number, level: MotionLevel = "light") => take(edit(game, lineOfThree(level).state, (es) => {
    const l = es.enc.mech![LINE] as unknown as { cards: { plain: boolean }[] };
    l.cards = Array.from({ length: n }, () => ({ ...l.cards[0]!, plain: false }));
  }), "endTurn:land:1", level);
  const cueOf = (land: ReturnType<typeof landed>) => only(land.laid.filter((c) => isMech(c, LINE, LINE_EV.hand)), "hands");

  it("comes once the blow has landed: a high five for five tricks and a fist bump for six, held until its coin is paid, and a click ends it", () => {
    for (const [n, pose] of [[5, "golden_five"], [6, "fist_bump"]] as const) {
      const land = landed(n), cue = cueOf(land);
      expect(cue.at).toBeGreaterThan(land.laid.findLast((c) => c.beats.some((b) => b.beat === "hit" && b.who !== FIG.hero))!.at);
      expect(cue.beats).toMatchObject([{ beat: "pose", who: FIG.hero, pose }, { beat: "hold", press: "ends" }]);
      const pays = land.laid.find((c) => c.seq > cue.seq && c.beats.length > 0)!;
      expect(pays.beats).toMatchObject([{ beat: "pose", pose: "five_over" }, { beat: "status", who: FIG.hero, glyph: "gold", delta: 20 }]);
    }
  });

  it("stamps on her what High Five has it make better, once the coin's stamp is off that place", () => {
    const { laid } = take(edit(game, lineOfThree("light").state, (es) => {
      const l = es.enc.mech![LINE] as unknown as { cards: { uid: number; plain: boolean }[] }, first = { ...l.cards[0]!, plain: false }, last = { ...l.cards[2]!, plain: false };
      Object.assign(es.run.deck[last.uid as never]!, { card: card("high_five") });
      l.cards = [first, first, first, first, last];
    }), "endTurn:land:1");
    const at = (glyph: string): number => only(laid.flatMap((c) => c.beats.flatMap((b, i) => (b.beat === "status" && b.who === FIG.hero && b.glyph === glyph ? [c.at + c.beats.slice(0, i).reduce((n, x) => n + (x.beat === "hold" ? x.ms : 0), 0)] : []))), glyph);
    expect(at("upgrade") - at("gold")).toBeGreaterThanOrEqual(STAMP_MS);
    expect(at("upgrade") - at("gold")).toBeLessThan(2 * STAMP_MS);
  });

  it("with motion off, holds the two hands together long enough to be seen", () => {
    expect(cueOf(landed(5, "off")).beats).toMatchObject([{ beat: "pose", pose: "golden_five", ms: HOLD.handStill }, { beat: "hold", ms: HOLD.handStill }]);
  });
});

describe("the undercity's people", () => {
  const MANY = FIG.foe(1 as never);
  const robe = (level: MotionLevel) => take(edit(game, plays(fightOf(game, fight("a1-under-robe"), STARTER, { seed: SEED }), ["ollie", "ollie", "ollie"], ["ollie", "ollie", "ollie"], level).state, (es) => {
    es.enc.enemies[0]!.hp = 1;
  }), "endTurn:land:1", level).laid;

  it("Brother Many comes apart before he goes, a click cutting it short, and the Handfuls get up out of him", () => {
    const laid = robe("light");
    const end = only(laid.filter((c) => beatsOf([c], "pose").some((b) => b.pose === "die")), "ends");
    expect(end.beats).toMatchObject([{ beat: "hit", who: MANY }, { beat: "pose", who: MANY, pose: "die" }, { beat: "hold", press: "ends" }]);
    expect(beatsOf(laid, "pose").filter((b) => b.pose === "rise")).toHaveLength(2);
    expect(beatsOf(laid, "arrive")).toEqual([]);
  });

  // The regression (found on the page, 2026-12-22): his end was laid on the cue of his defeat, which takes a figure off
  // the stage from its first frame, and the Handfuls' getting up on the cue that puts them there, before they stood on it.
  it("his end is all but over before his defeat takes him off the stage, and a Handful stands there before it gets up", () => {
    const laid = robe("light");
    const gone = laid.find((c) => c.beats.some((b) => b.beat === "defeat"))!, end = laid.find((c) => beatsOf([c], "pose").some((b) => b.pose === "die"))!;
    const die = only(beatsOf([end], "pose"), "ends");
    expect(gone.at - end.at - die.after!).toBeGreaterThan(0.8 * die.ms!);
    for (const c of laid.filter((x) => beatsOf([x], "pose").some((b) => b.pose === "rise"))) {
      const who = only(beatsOf([c], "pose"), "poses").who;
      const came = laid.find((x) => { const e = eventOf(x); return e?.e === "arrived" && FIG.foe(e.enemy) === who; })!;
      expect(came.at, who).toBeLessThan(c.at);
    }
  });

  it("with motion off he lies where he stood as the blow lands, in no time, and they come in as anyone does", () => {
    const laid = robe("off");
    expect(beatsOf(laid, "pose").filter((b) => ["die", "rise"].includes(b.pose))).toMatchObject([{ pose: "die", ms: 0, stays: true }]);
    expect(beatsOf(laid, "arrive")).toHaveLength(2);
  });
});

describe("Old No", () => {
  it("brings his hammer down on his floor, and a sign swings up out of it", () => {
    const s = fightOf(game, fight("a1-under-last"), STARTER, { seed: SEED });
    const laid = take(s, "endTurn:ride").laid;
    const moves = laid.slice(laid.findIndex((c) => isMech(c, LINE, LINE_EV.spotMoved))).flatMap((c) => c.beats.flatMap((b) => (b.beat === "pose" && b.who !== FIG.hero ? [{ who: b.who, pose: b.pose, at: c.at }] : [])));
    expect(moves.map((m) => m.pose)).toEqual([STRIKES, RISE]);
    expect(moves[0]!.who).toBe(FIG.foe(read(game, s).enc.enemies.find((x) => x.enemy === foe("old_no"))!.uid));
    expect(moves[1]!.at, "the hammer is seen to fall first").toBeGreaterThan(moves[0]!.at);
  });

  it("has the sign itself whip down at her for a trick of its kind, and as she rides by, from where it stands", () => {
    const s = fightOf(game, fight("a1-under-last"), STARTER, { seed: SEED }), sign = (read(game, s).enc.enemies.find((x) => x.enemy !== foe("old_no"))!);
    const own = ({ [foe("no_spin")]: "ollie_180", [foe("no_grind")]: "five_o", [foe("no_flip")]: "ollie_flip", [foe("no_hands")]: "nose_grab" } as const)[sign.enemy as string]!;
    const who = FIG.foe(sign.uid);
    for (const laid of [plays(s, [own], [own]).steps[0]!.laid, take(plays(s, ["ollie"], ["ollie"]).state, "endTurn:ride").laid]) {
      const whips = laid.findIndex((c) => c.beats.some((b) => b.beat === "pose" && b.who === who && b.pose === STRIKES)), hurts = laid.findIndex((c) => c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero));
      expect(whips).toBeGreaterThanOrEqual(0);
      expect(laid[hurts]!.at, "it is down before she feels it").toBeGreaterThan(laid[whips]!.at);
      expect(beatsOf(laid, "attack").filter((b) => b.who === who), "it walks nowhere").toEqual([]);
    }
  });

  // Regression (2026-12-23): he fell to pieces, the page said that he got back up, and he lay there for the rest of the
  // fight and slid over the floor to hit her: his own end was played, and never backwards. That his body stands again is
  // vigil.test.tsx's.
  it("falls to pieces and gets up out of them", () => {
    const s = edit(game, plays(fightOf(game, fight("a1-under-last"), STARTER, { seed: SEED }), ["ollie", "ollie", "ollie"], ["ollie", "ollie"]).state, (es) => {
      es.enc.enemies.find((x) => x.enemy === foe("old_no"))!.hp = 1;
    });
    const him = FIG.foe(read(game, s).enc.enemies.find((x) => x.enemy === foe("old_no"))!.uid);
    const poses = beatsOf(take(s, `endTurn:land:${him.slice(1)}`).laid, "pose").filter((b) => b.who === him).map((b) => b.pose);
    expect(poses.slice(0, 2)).toEqual([DIE, RISE]);
  });
});

describe("a ride and their turn", () => {
  // Regression (2026-12-23): the rules call it no attack, so she was hurt by nobody: a number on her and every one of them still.
  it("has the one in front put his boot in as she comes by, where they close in, and holds on the line's count where they don't", () => {
    const one = plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]);
    const ride = take(one.state, "endTurn:ride");
    const by = only(ride.laid.filter((c) => isMech(c, LINE, LINE_EV.rode)), "rides");
    expect(by.beats).toMatchObject([{ beat: "attack", who: FIG.foe(1), at: [FIG.hero], hits: 1, swing: "blow", weight: "small", with: BOOT }]);
    const hurt = ride.laid.find((c) => c.at >= by.at && c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero))!;
    expect(hurt.at).toBe(by.at + by.dur);
    expect(take(one.state, "endTurn:ride", "off").laid.find((c) => isMech(c, LINE, LINE_EV.rode))!).toMatchObject({ dur: READ_MS, beats: [{ beat: "hold" }, { beat: "attack", with: BOOT }] });
  });

  // The regressions (the polish of the whole run, 2026-12-23): he had set out before she had pushed off, and the same man
  // came, went half back, and came again for his own blow.
  it("has her push off alone before he sets out, and his own blow struck from where his boot left him", () => {
    const { laid } = take(plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]).state, "endTurn:ride");
    const push = laid.find((c) => c.beats.some((b) => b.beat === "pose" && b.pose === "ride_on"))!;
    const [boot, blow] = laid.filter((c) => beatsOf([c], "attack").some((b) => b.who === FIG.foe(1)));
    expect(boot!.at - push.at).toBeGreaterThanOrEqual(200);
    const [kicks] = beatsOf([boot!], "attack"), [strikes] = beatsOf([blow!], "attack");
    expect(strikes).toMatchObject({ there: true });
    expect(kicks!.holds).toBeGreaterThan(blow!.at + blow!.dur - (boot!.at + boot!.dur));
  });

  // Regression (seen on film, 2026-12-23): the Pay Wagon came off its track for its boot and parked on top of her.
  it("has what never leaves its place strike her from there as she rides by", () => {
    const alone = edit(game, wagonFight(), (es) => { es.enc.enemies = es.enc.enemies.filter((x) => (x.enemy as string) === "pay_wagon"); });
    const boot = beatsOf(take(alone, "endTurn:ride").laid, "attack").find((b) => b.with === BOOT)!;
    expect(boot.at).toEqual([FIG.hero]);
    // Regression (2026-12-24): its Colonel hit out at the air from across the street, and her number stood on her with nothing between them.
    expect(boot.sends).toBe("blare");
    expect(melee(boot.swing)).toBe(false);
  });

  it("tells the Mummer's cue by what he does it with, and a cue on a line that rides from one on an empty line", () => {
    const s0 = fightOf(game, fight("a3-first-play"), STARTER, { act: 3 }), of = (s: GameState) => beatsOf(take(s, "endTurn:ride").laid, "attack").filter((b) => b.with?.startsWith("cue"));
    expect(new Set(of(s0).map((b) => b.with))).toEqual(new Set(["cue"]));
    const rides = beatsOf(take(plays(s0, ["ollie"], ["ollie"]).state, "endTurn:ride").laid, "attack").filter((b) => b.with?.startsWith("cue"));
    expect(new Set(rides.map((b) => b.with))).toEqual(new Set(["cueRiding"]));
  });

  // Regression (seen on film, 2026-12-23): the next Greedygut took 8 off her as he stood up in the fallen one's body, with no blow.
  it("has one who steps in with a hit for her strike it as he comes, once the one before him has fallen", () => {
    const s0 = edit(game, fightOf(game, fight("a2-larder"), STARTER, { seed: SEED }), (es) => { es.enc.enemies.length = 1; es.enc.enemies[0]!.hp = 1; });
    const { laid } = take(plays(s0, ["ollie"], ["ollie"]).state, "endTurn:land:1");
    const fell = laid.find((c) => c.beats.some((b) => b.beat === "defeat"))!, comes = only(laid.filter((c) => c.beats.some((b) => b.beat === "arrive")), "arrivals");
    const by = eventOf(comes) as Extract<GameEvent, { readonly e: "arrived" }>, hit = laid.find((c) => c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero))!;
    expect(comes.at).toBeGreaterThan(fell.at);
    expect(comes.beats).toContainEqual(expect.objectContaining({ beat: "attack", who: FIG.foe(by.enemy), at: [FIG.hero], hits: 1 }));
    expect(hit.at).toBe(comes.at + comes.dur);
  });

  // Regression (filmed, 2026-12-24): he came in through the one who was still going over, and struck while she was on her way home, so that he stood over all of her.
  it("has the next one set out only when the one before him lies, however long his body takes for it", () => {
    const s0 = edit(game, fightOf(game, fight("a2-larder"), STARTER, { seed: SEED }), (es) => { es.enc.enemies.length = 1; es.enc.enemies[0]!.hp = 1; });
    standsIn(["brute"]);
    try {
      const { laid } = take(plays(s0, ["ollie"], ["ollie"]).state, "endTurn:land:1"), blow = laid.find((c) => beatsOf([c], "hit").length > 0)!;
      expect(laid.find((c) => beatsOf([c], "arrive").length > 0)!.at).toBeGreaterThanOrEqual(blow.at + blowPause(only(beatsOf([blow], "hit"), "blows")) + fallsFor("brute"));
    } finally {
      standsIn([]);
    }
  });

  it("has the Crawler that is called come up out of the ground, once whoever called it has bitten, and keeps the turn no longer than one that walked in", () => {
    // Two in three of its turns it only bites; the third time she rides on it calls.
    const called = (): ReturnType<typeof take>["laid"] => {
      let s = edit(game, fightOf(game, fight("a2-first-swarm"), STARTER, { seed: SEED }), (es) => { es.enc.enemies.length = 1; });
      for (let turn = 0; turn < 4; turn++) {
        const { state, laid } = take(unhurt(s), "endTurn:ride");
        if (laid.some((c) => c.beats.some((b) => b.beat === "arrive"))) return laid;
        s = state;
      }
      throw new Error("nobody was called in four turns");
    };
    const walks = called();
    standsIn(["crawler"]);
    try {
      const comes = called(), [was, is] = [walks, comes].map((laid) => laid.find((c) => c.beats.some((b) => b.beat === "arrive"))!), arrive = is!.beats.find((b) => b.beat === "arrive")!;
      expect(was!.beats.find((b) => b.beat === "arrive")).not.toHaveProperty("by");
      expect(arrive).toMatchObject({ by: { pose: BODIES.crawler.comes.pose, dark: true } });
      expect(is!.at).toBe(was!.at);
      const next = [walks, comes].map((laid, i) => laid.find((c) => c.at > [was, is][i]!.at)!.at);
      expect(next[1]).toBe(next[0]);
    } finally {
      standsIn([]);
    }
  });

  // Regression (seen on film, 2026-12-23): it ran off backwards, through the one beside it, with its hole open behind its place.
  it("has a Crawler whose hole caves in under it go down into the ground, in the time one took that ran off", () => {
    const caves = () => only(take(plays(edit(game, fightOf(game, fight("a2-first-swarm"), STARTER, { seed: SEED }), () => {}), ["ollie"], ["ollie"]).state, "endTurn:land:1").laid.filter((c) => c.beats.some((b) => b.beat === "defeat" && b.how === "flee")), "Crawlers gone");
    const runs = caves();
    standsIn(["crawler"]);
    try {
      const sinks = caves(), of = (c: typeof sinks) => c.beats.find((b) => b.beat === "defeat")!;
      expect(of(runs)).not.toHaveProperty("by");
      expect(of(sinks)).toMatchObject({ by: { pose: BODIES.crawler.flees.pose, dark: true } });
      expect([sinks.at, sinks.dur]).toEqual([runs.at, runs.dur]);
    } finally {
      standsIn([]);
    }
  });

  // Regression (seen on film, 2026-12-24): on The Rubble a step was gone for each of them, and not one of them had moved.
  it("has the Crawlers she left up eat of the steps, each with a move of its own, and waits until they have", () => {
    const { laid } = take(edit(game, fightOf(game, fight("a2-rubble"), STARTER, { seed: SEED }), () => {}), "endTurn:ride");
    const eats = only(laid.filter((c) => isMech(c, LINE, LINE_EV.spotMoved)), "steps eaten"), meals = eats.beats.flatMap((b) => (b.beat === "pose" ? [b] : []));
    expect(meals.map((b) => b.pose)).toEqual(["eats", "eats"]);
    expect(new Set(meals.map((b) => b.who)).size).toBe(2);
    expect(eats.dur).toBeGreaterThanOrEqual(meals[0]!.ms!);
  });

  // Regression (seen on film, 2026-12-23): First Night's Critic stood still as he cut three cards of her next hand, and all three left as one.
  it("has one who steps in to take cards of her next hand do it with a move of his own, and waits until each of them has got to him", () => {
    const s = lineFor(unhurt(spotFight("a3-review")), 1000);
    const { laid } = take(s, `endTurn:land:${standing(s)[0]!.uid}`);
    const cut = only(laid.filter((c) => isMech(c, LINE, FOE_EV.lifted)), "cuts"), e = eventOf(cut) as Extract<GameEvent, { readonly e: "mech" }>;
    const { leaves, all } = liftsOf(e.n);
    expect(leaves).toHaveLength(3);
    expect(Math.min(...leaves.slice(1).map((t, i) => t - leaves[i]!))).toBeGreaterThanOrEqual(100);
    expect(cut.beats).toContainEqual(expect.objectContaining({ beat: "pose", who: FIG.foe(e.about!.foe as number), pose: "attack" }));
    expect(cut.dur).toBeGreaterThanOrEqual(all);
  });

  // Regression (a player at the Last Park, 2026-12-23): nine of her cards struck her within half a second, two frames apart at the end, and were taken for one.
  it("throws her own cards at her far enough apart that each is seen to strike", () => {
    for (const n of [2, 9, 20]) {
      const { lands } = volley(n);
      expect(Math.min(...lands.slice(1).map((t, i) => t - lands[i]!)), `${n} cards`).toBeGreaterThanOrEqual(50);
    }
  });

  it("brings each of them after the one before without a wait for him to be home, and the last is home as her turn starts", () => {
    // The first turn has one strike and two take aim; on the second all three come.
    const { laid } = take(take(boots(), "endTurn:ride").state, "endTurn:ride");
    const theirs = beatsOf(laid, "attack").filter((b) => b.who !== FIG.hero && b.with !== BOOT);
    expect(theirs.length).toBeGreaterThan(1);
    expect(theirs.slice(0, -1).every((b) => b.overlaps === true)).toBe(true);
    const hers = laid.find((c) => c.beats.some((b) => b.beat === "turn" && b.who === FIG.hero))!, last = laid.findLast((c) => c.at < hers.at && c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero))!;
    expect(hers.at - last.at).toBeGreaterThanOrEqual(theirs.at(-1)!.home!);
  });

  // LN501: with no Grip, a turn of theirs that takes her health wipes her out; she comes off the board and the line is kept.
  it("wipes her out with no Grip: she comes off the board, the wipe-out is stamped, and the coin a trooper takes is on him", () => {
    const one = edit(game, plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]).state, (es) => {
      lineIn(game, es.state).grip = 0;
    });
    const ride = take(one, "endTurn:ride");
    const wiped = only(ride.laid.filter((c) => isMech(c, LINE, LINE_EV.wipedOut)), "wipe-outs");
    // The regression (the polish of the whole run, 2026-12-23): her health went down by what the fall took with no number on her.
    expect(wiped.beats).toMatchObject([
      { beat: "hit", who: FIG.hero, amount: 4, blocked: false },
      { beat: "pose", who: FIG.hero, pose: WIPE_OUT_POSE, as: AS.wipeOut },
      { beat: "status", who: FIG.hero, glyph: "wipeout", delta: 1 },
    ]);
    expect(lineIn(game, ride.state).cards.length).toBe(lineIn(game, one).cards.length);
    // The coin a trooper's hit loots rides that blow, stamped on him (logged before the hit; nothing between his wind-up
    // and his blow), and its own cue holds nothing. Regression (a watcher's film, 2026-12-24): her purse went down as he drew back.
    for (const c of ride.laid.filter((x) => eventOf(x)?.e === "gold")) {
      expect(c).toMatchObject({ beats: [{ beat: "hold", ms: 0 }], dur: 0 });
      expect(ride.laid.slice(ride.laid.indexOf(c)).find((x) => x.beats.some((b) => b.beat === "hit"))!.at).toBe(c.at);
    }
    // The first trooper's blow (the closing-in hit before it is the line's own, in her turn's end).
    const inAct = (c: Laid<Shape>): boolean => c.cue.t === "event" && c.cue.within.some((b) => b.block === "enemyAct");
    const blow = ride.laid.find((c) => inAct(c) && c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero))!;
    expect(blow.beats[0]).toMatchObject({ beat: "hit", who: FIG.hero });
    expect(blow.beats.slice(1)).toEqual([{ beat: "status", who: FIG.foe(1), glyph: "gold", delta: expect.any(Number), by: FIG.hero, pieces: expect.any(Number) }]);
  });

  // Seen on film, 2026-12-24: he weighed a landing that had met them 3 s before, and nodded or turned away as her next turn began.
  it("has the Critic make up his mind about her first landing as it meets them", () => {
    for (const [points, before, then] of [[90, undefined, "enough"], [400, "weighs", undefined], [9000, "weighs", "praises"]] as const) {
      const s = lineFor(edit(game, unhurt(spotFight("a3-review")), (es) => void es.enc.enemies.forEach((e) => { e.hp = e.maxHp = 90000; })), points), met = standing(s).find((e) => (e.enemy as string) !== "critic")!.uid as number;
      const { state, laid } = take(s, `endTurn:land:${met}`), his = fightIn(s).enemies.findIndex((e) => (e.enemy as string) === "critic");
      let local = slice.init(), view = playerView(s);
      const minds = laid.map((d) => {
        local = slice.onCue!({ ...d, replay: 1 } as never, local);
        if (d.cue.t === "event") view = fold(view, d.cue.event);
        const scene = sceneOf({ obs: skate(observe(game, state)), shown: skate(observe(game, s)), view, landed: local.landed } as Parameters<typeof sceneOf>[0], { size: { w: 1728, h: 934 }, form: "desk" } as Parameters<typeof sceneOf>[1])!;
        const mood = scene.figures[1 + his]!.mood ?? {};
        return { at: d.at, thinks: ["weighs", "enough", "praises"].find((k) => mood[k] === 1) };
      });
      const lands = laid.find((c) => beatsOf([c], "hit").some((b) => b.who === FIG.foe(met)))!.at;
      expect([...new Set(minds.filter((m) => m.at < lands).map((m) => m.thinks))]).toEqual([before]);
      expect(minds.find((m) => m.thinks !== before)!.at, `${points}`).toBe(lands);
      expect([...new Set(minds.filter((m) => m.at > lands).map((m) => m.thinks))], `${points}`).toEqual([then]);
    }
  });

  // Seen on a phone, 2026-12-24: the lesson's words lay over the captain's head and hammer all through his kick and his blow.
  it("puts the lesson's words away as the first of them sets out for her, till she can act, and for no card of hers", () => {
    const ride = lesson.run(steps()[2]!.state) as GameState, card = lesson.run(steps()[0]!.state) as GameState;
    const away = (s: GameState, key: string) => {
      const { state, laid } = take(s, key);
      let local = slice.init();
      const on = laid.map((d) => ({ at: d.at, comes: d.beats.some((b) => b.beat === "attack" && b.who !== FIG.hero), away: (local = slice.onCue!({ ...d, replay: 1 } as never, local)).theirs === true }));
      return { on, after: slice.onSettle!(skate(observe(game, state)), local).theirs };
    };
    const { on, after } = away(ride, "endTurn:ride"), first = on.findIndex((x) => x.comes);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(on.map((x) => x.away)).toEqual(on.map((_, i) => i >= first));
    expect(after).toBe(false);
    expect(away(card, "play:1").on.some((x) => x.away)).toBe(false);
    expect(SHEET).toMatch(/body:has\(\[data-region="fight"\]:is\([^)]*\[data-theirs\]\)\) \[data-region="lesson"\] \{ visibility: hidden; \}/);
  });

  // Seen on film, 2026-12-23: he wiped at her line, and the trick he took lay on it until his whole turn was over.
  it("takes the trick an Attendant polishes off her line off the page as his blow lands, and no other", () => {
    const riding = position({ foes: [{ foe: "attendant", shows: 0 }], line: ["ollie_flip", "ollie_180"], energy: 0 });
    fightIn(riding).player.block = 99;
    const { state, laid } = take(riding, "endTurn:ride");
    const [kept, taken] = lineIn(game, riding).cards.map((c) => c.uid as number);
    expect(lineIn(game, state).cards.map((c) => c.uid)).toEqual([kept]);
    const o = skate(observe(game, riding)), line = mechOf(o)!.line;
    let local = slice.init();
    const off = laid.map((d) => {
      local = slice.onCue!({ ...d, replay: 1 } as never, local);
      return { at: d.at, uids: lineChips(line, o, local.wiped).filter((t) => t.wiped).map((t) => t.uid) };
    });
    const first = off.find((x) => x.uids.length > 0)!, blow = laid.findLast((c) => beatsOf([c], "hit").some((b) => b.who === FIG.hero))!;
    expect(first.uids).toEqual([taken]);
    expect(first.at - blow.at).toBeGreaterThanOrEqual(0);
    expect(first.at - blow.at).toBeLessThan(400);
    expect(slice.onSettle!(o, local).wiped).toEqual([]);
  });

  it("hangs the trick a Framer takes in his own frame as his blow lands, by the picture its card has in her hand, until she lands on him", () => {
    // The first frames her trick, and the other hits her.
    let riding = edit(game, fightOf(game, fight("a3-bids"), ["kickflip", "three_sixty", "ollie", "nose_grab", "fifty_fifty"], { seed: SEED, act: 3 }), (es) => {
      es.enc.enemies.forEach((e, i) => { e.intent = { action: actionId(`framer_${2 - i}`), hesitate: false }; });
      Object.assign(es.enc.player, { block: 99, energy: 9 });
    });
    for (const kind of ["kickflip", "three_sixty"] as const) riding = play(game, riding, inHand(game, riding, kind)[0]!).state;
    const at = (s: GameState, local: ReturnType<typeof slice.init>) => {
      const o = skate(observe(game, s)), scene = sceneOf({ obs: o, shown: o, view: playerView(s), framed: local.framed } as Parameters<typeof sceneOf>[0], { size: { w: 1728, h: 934 }, form: "desk" } as Parameters<typeof sceneOf>[1])!;
      return scene.figures.slice(1).map((f) => f.shows);
    };
    const { state, laid } = take(riding, "endTurn:ride");
    const taken = lineIn(game, state).cards.find((c) => c.framed !== undefined)!, his = fightIn(riding).enemies.findIndex((e) => (e.uid as number) === taken.framed), up = art.picture(look.cardArt(state.run.deck[taken.uid as never]!.card as string)!)!;
    let local = slice.init();
    const seen = laid.map((d) => {
      local = slice.onCue!({ ...d, replay: 1 } as never, local);
      return { at: d.at, up: at(riding, local) };
    });
    // The rail hits her first, for riding on, and then he does.
    const first = seen.find((x) => x.up.some((u) => u !== undefined))!, blow = laid.filter((c) => beatsOf([c], "hit").some((b) => b.who === FIG.hero))[1]!;
    expect(up).toMatch(/webp/);
    expect(at(riding, slice.init())).toEqual([undefined, undefined]);
    expect(first).toEqual({ at: blow.at, up: his === 0 ? [up, undefined] : [undefined, up] });
    // The page that comes of it says so by itself.
    expect(at(state, slice.init())).toEqual(first.up);
    const uid = taken.framed as number, landed = take(state, `endTurn:land:${uid}`).laid;
    local = slice.init();
    const gone = landed.map((d) => {
      local = slice.onCue!({ ...d, replay: 2 } as never, local);
      return { at: d.at, up: at(state, local) };
    }), met = landed.find((c) => beatsOf([c], "hit").some((b) => b.who === FIG.foe(uid)))!;
    expect(gone.find((x) => x.up.every((u) => u === undefined))!.at).toBe(met.at);
  });

  it("knocks her down for good on the blow that ends her, and the page waits until she has been seen to lie there", () => {
    const { laid } = take(edit(game, boots(), (es) => {
      es.run.hp = 3;
    }), "endTurn:ride");
    const blow = laid.findLast((c) => c.beats.some((b) => b.beat === "hit"))!;
    expect(posesOf(blow).map((b) => [b.who, b.pose])).toEqual([[FIG.hero, "falls/folds"]]);
    const cut = laid.find((c) => c.beats.some((b) => b.beat === "cut"))!;
    expect(cut.at - blow.at).toBeGreaterThanOrEqual(1200);
    expect(cut.at - blow.at).toBeLessThanOrEqual(1500);
    // Once: a press that went on from there stood before the dark for a second one.
    expect(beatsOf(laid, "cut")).toHaveLength(1);
  });

  // Regression (the owner's watcher's film, 2026-12-24): all went dark round her on the frame the last blow landed, so
  // neither it nor whoever struck it was seen, and he stood in the dark while she lay there.
  it("shows the blow that ends her, and who struck it: the light is on all of it, and once she lies there on the two of them", () => {
    const { laid } = take(edit(game, boots(), (es) => {
      es.run.hp = 3;
    }), "endTurn:ride");
    const cue = laid.find((c) => endingIn({ ...c, replay: 1 }) !== null)!, ends = endingIn({ ...cue, replay: 1 })!;
    if (ends.how !== "lost") throw new Error("she stands");
    const blow = only(beatsOf([cue], "hit"), "blows"), falls = only(posesOf(cue), "poses");
    expect(ends.by).toBe(FIG.foe(1));
    // As hard as the hardest however little it takes, and she is over what struck her for its whole stop before she goes.
    expect(blow.ends).toBe(true);
    expect(blow.force!).toBeGreaterThan(0.7);
    expect(falls.after).toBe(blow.pause);
    expect(ends.after).toBe(blow.pause);
    const enc = encounterOf(skate(observe(game, boots())))!;
    for (const [form, w, h] of [["desk", 1728, 934], ["phone", 844, 390]] as const) {
      const l = layoutFor({ size: { w, h }, form } as Parameters<typeof layoutFor>[0], enc), him = l.foes.find((f) => FIG.foe(f.uid) === ends.by)!;
      const lost = (ms: number, strays: number) => {
        const light = lightOf(lastPicture(l, ends.by, strays, 0, null), ms - ends.lies);
        const face = darkAt(light, him.feet.x + strays, him.feet.y - 0.85 * him.height), feet = darkAt(light, him.feet.x + strays, him.feet.y);
        return { her: darkAt(light, l.hero.feet.x - 0.6 * l.hero.height, l.hero.feet.y - 0.15 * l.hero.height), him: Math.max(face, feet), rest: darkAt(light, w - 8, 8) };
      };
      for (let ms = 0; ms <= ends.lies; ms += 10) expect(lost(ms, 0), `${form} at ${ms}`).toEqual({ her: 0, him: 0, rest: 0 });
      // Over her, and one that is still on his way.
      for (const strays of [l.hero.feet.x + 0.3 * him.height - him.feet.x, 0]) {
        const last = lost(cue.dur - 1, strays);
        expect(last.her, form).toBeLessThan(0.1);
        expect(last.him, form).toBeLessThan(0.25);
        expect(last.rest, form).toBeGreaterThan(0.85);
      }
    }
  });

  // Regression (seen on film, 2026-12-23): she did what the place asks and died of the ride it asks for: the page took the
  // trick for the fight's end, and hand, iron and signs were gone two seconds before anybody hit her.
  it("ends on the blow that ends her, not on the place's trick she did on the same ride", () => {
    const s = edit(game, plays(boots(), ["ollie", "ollie", "ollie", "brace", "boneless"], ["ollie", "ollie", "ollie"]).state, (es) => {
      es.run.hp = 1;
    });
    const { laid } = take(s, "endTurn:ride");
    expect(laid.some((c) => isMech(c, LINE, LINE_EV.spotDone))).toBe(true);
    const ends = laid.filter((c) => endingIn({ ...c, replay: 1 }) !== null);
    expect(ends.map((c) => endingIn({ ...c, replay: 1 })!.how)).toEqual(["lost"]);
    expect(beatsOf(ends, "hit").map((b) => b.who)).toEqual([FIG.hero]);
  });

  // Regression (seen on film, 2026-12-24): her bar ran down as the hammer went up, before the bell, and no number was hers.
  describe("the Town Clock's strike", () => {
    /** Turn 2 at five, a trick in hand, this much health and Block. */
    const clock = (hp: number, block: number): GameState => {
      const s = plantHand(spotFight("a1-clock"), ["ollie", "brace", "brace", "brace", "boneless"], 9);
      return edit(game, plays(s, ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]).state, (es) => {
        es.enc.turn = 2;
        es.run.hp = hp;
        es.enc.player.block = block;
      });
    };
    const blowsOnHer = (laid: readonly Laid<Shape>[]) => laid.filter((c) => c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero && !b.blocked));
    const moves = (laid: readonly Laid<Shape>[], thing: string) => laid.filter((c) => isMech(c, LINE, LINE_EV.spotMoved) && c.cue.t === "event" && c.cue.event.e === "mech" && (c.cue.event.about?.own as { thing?: string } | undefined)?.thing === thing);

    it("is a blow to her with its number, once the bell has rung and it has come over to her", () => {
      const s = plays(clock(40, 50), ["kickflip"], ["kickflip"]).state, n = mechOf(skate(observe(game, s)))!.line.spot.trick!.n;
      for (const key of ["endTurn:ride", `endTurn:land:${foeUid(s, "town_clock")}`]) {
        const { laid, state } = take(s, key), bell = only(moves(laid, "bell"), "bells"), blow = only(blowsOnHer(laid), "blows on her");
        expect(state.run.hp).toBe(40 - n);
        expect(eventOf(blow)).toMatchObject({ e: "hp", delta: -n });
        expect(blow.at - bell.at).toBe(STRUCK.there);
        // And only a landing has the hand drop, once that is over.
        expect(moves(laid, "falls").map((c) => c.at > blow.at)).toEqual(key === "endTurn:ride" ? [] : [true]);
      }
    });
    it("comes into a landing's sum by itself, once every trick is in it", () => {
      const s = plays(clock(40, 50), ["kickflip"], ["kickflip"]).state, landing = landingOn(skate(observe(game, s)), foeUid(s, "town_clock"))!, n = lineIn(game, s).spot.trick!.n;
      const [tricks, hour] = playbackOf(landing).steps.slice(-2);
      expect([tricks!.hour, hour!.hour, hour!.times]).toEqual([undefined, n, landing.times]);
      expect(hour!.times - tricks!.times).toBeCloseTo(n);
      expect(tricks!.parts.some((p) => p.what === "hour")).toBe(false);
    });
    it("knocks her down for good where it takes her last health, and no blow her Block stopped before it does", () => {
      const { laid, state } = take(clock(1, 50), "endTurn:ride");
      expect(state.run.hp).toBe(0);
      const ends = laid.filter((c) => endingIn({ ...c, replay: 1 }) !== null);
      expect(ends.map((c) => endingIn({ ...c, replay: 1 })!.how)).toEqual(["lost"]);
      expect(eventOf(ends[0]!)).toMatchObject({ e: "hp" });
      expect(laid.flatMap((c) => posesOf(c).flatMap((b) => (b.who === FIG.hero && b.pose.startsWith("falls") ? [b.pose] : [])))).toEqual(["falls/under"]);
    });
  });

  // Regression (seen on film, 2026-12-24): her health went as the cart began to tip, half a second before any sand, with no number of hers.
  it("has the sand of the Deep End cost her as it reaches her, a blow with its number", () => {
    const s = plays(spotFight("a3-deep"), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]).state;
    const { laid } = take(s, "endTurn:ride"), cart = only(laid.filter((c) => c.beats.some((b) => b.beat === "hold" && b.ms === SAND_CART.strikes)), "carts");
    const sand = laid.find((c) => c.seq > cart.seq && c.cue.t === "event" && c.cue.event.e === "hp")!;
    expect(beatsOf([sand], "hit")).toMatchObject([{ who: FIG.hero, amount: 8, blocked: false }]);
    expect(sand.at - cart.at).toBe(SAND_CART.strikes);
  });

  it("stamps a Grip spent covering their turn", () => {
    const one = edit(game, plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]).state, (es) => {
      lineIn(game, es.state).grip = 1;
    });
    const ride = take(one, "endTurn:ride");
    const spent = only(ride.laid.filter((c) => isMech(c, LINE, LINE_EV.grip)), "Grips spent");
    expect(spent.beats).toEqual([{ beat: "status", who: FIG.hero, glyph: "grip", delta: 1 }]);
    expect(ride.laid.some((c) => isMech(c, LINE, LINE_EV.wipedOut))).toBe(false);
  });

  // Regression (the motion unit, 2026-12-14): the client template stamped every status change, a fall to 0 too, and
  // the overlay draws no stamp for one, so a trooper's wind-up held time of nothing before his blow. A status that goes
  // down takes no time.
  it("winds the trooper up and lands his blow with nothing between", () => {
    const one = plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]);
    const ride = take(one.state, "endTurn:ride");
    const act = ride.laid.find((c) => c.cue.t === "block" && c.cue.block.block === "enemyAct" && c.beats.some((b) => b.beat === "attack" && b.who === FIG.foe(1)))!;
    expect(act.beats[0]).toEqual({ beat: "turn", who: FIG.foe(1) });
    const [swings] = beatsOf([act], "attack");
    expect(act.dur).toBe(ACT_LEAD.medium + swings!.raises!);
    expect(beatsOf(ride.laid, "status").every((b) => b.delta > 0)).toBe(true);
  });

  it("names each foe as the actor of its own act: the wagon shoots as a boss, the Bailiff come for the debt strikes", () => {
    // The Bailiff who opened the fight takes aim on its first turn, and swings on the second.
    const s = take(wagonFight(), "endTurn:ride").state;
    const t1 = take(s, "endTurn:ride");
    const attacks = beatsOf(t1.laid, "attack").filter((a) => a.who !== FIG.hero && a.hits > 0);
    const wagon = FIG.foe(foeUid(s, "pay_wagon"));
    const bailiff = FIG.foe(foeUid(s, "bailiff_spin"));
    expect(attacks.map((a) => a.who)).toEqual(expect.arrayContaining([wagon, bailiff]));
    expect(attacks.find((a) => a.who === wagon)).toMatchObject({ at: [FIG.hero], swing: "shot", weight: "boss" });
    expect(attacks.find((a) => a.who === bailiff)).toMatchObject({ at: [FIG.hero] });
  });

  // The integrator, 2026-12-14: the beats weighed a foe by its role alone while the scene weighed it by role and size,
  // so a Sentry stood as a big heavy figure and swung as a man.
  it("swings a big foe as heavy as its figure stands: the Unbending Sentry's hammer is a heavy blow", () => {
    const s0 = fightOf(game, fight("a1-bridge"), STARTER, { seed: SEED, hp: 400 });
    const sentry = FIG.foe(foeUid(s0, "knight"));
    let s = s0;
    const swings: Extract<Beat, { readonly beat: "attack" }>[] = [];
    for (let i = 0; i < 3 && swings.length === 0; i++) {
      const t = take(s, "endTurn:ride");
      swings.push(...beatsOf(t.laid.filter((c) => c.cue.t === "block"), "attack").filter((a) => a.who === sentry && a.hits > 0));
      s = t.state;
    }
    expect(swings.length).toBeGreaterThan(0);
    for (const a of swings) expect(a.weight).toBe("heavy");
  });
});

describe("the gods' moments", () => {
  /** The beats of one of the debt's events, as the table makes them. */
  const debtCue = (ev: string, level: MotionLevel = "light"): readonly Beat[] => {
    const event = { e: "mech", by: DEBT, ev, n: 1 } as unknown as GameEvent;
    const o = skate(observe(game, boots()));
    return cues.beats({ t: "event", event, within: [] }, { before: o, obs: o, view: playerView(boots()), level } as never);
  };

  it("hold for a Bailiff come in, and stamp a debt opened", () => {
    expect(debtCue(DEBT_EV.bailiff)).toEqual([{ beat: "hold", ms: HOLD.bailiff }]);
    expect(debtCue(DEBT_EV.owed)).toEqual([{ beat: "status", who: FIG.hero, glyph: "debt", delta: 1 }]);
  });

  it("hold every one of the game's own moments to one look at a number with motion off, but the gods' lines", () => {
    const one = plays(boots(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"], "off");
    const ride = take(one.state, "endTurn:ride", "off");
    expect(only(ride.laid.filter((c) => isMech(c, LINE, LINE_EV.rode)), "rides").beats.filter((b) => b.beat === "hold")).toEqual([{ beat: "hold", ms: READ_MS }]);
    expect(debtCue(DEBT_EV.bailiff, "off")).toEqual([{ beat: "hold", ms: READ_MS }]);
    // Theirs over a debt let go stands until she acts, so nothing waits for it to be read.
    expect(debtCue(DEBT_EV.letGo, "off")).toEqual([{ beat: "hold", ms: READ_MS }]);
  });
});

describe("a boss who gets back up", () => {
  /** The Hunt with one Ollie in the line that lands for more than he has. */
  const hunt = (): GameState =>
    edit(game, plays(fightOf(game, fight("a2-hunt"), STARTER, { seed: SEED, act: 2 }), ["ollie", "ollie", "ollie", "brace", "boneless"], ["ollie"]).state, (es) => {
      const l = lineAt(es);
      l.trickPoints = 9000;
      l.cards = l.cards.map((c) => ({ ...c, points: 9000 }));
    });
  const lineAt = (es: EncSim): LineState => es.enc.mech![LINE] as unknown as LineState;

  it("falls under the whole number, gets up where he lies with what he has left said over him, and makes his move", () => {
    const s = hunt();
    const him = foeUid(s, "huntsman");
    const full = read(game, s).enc.enemies.find((e) => e.uid === him)!.maxHp;
    const half = Math.ceil(full / 2);
    const land = take(s, `endTurn:land:${him}`);
    expect(beatsOf(land.laid, "hit").find((b) => b.who === FIG.foe(him))!.amount).toBeGreaterThan(full);
    // He goes over as his health runs out, his plate at 0 while he lies there, and he is never off the board between.
    const down = land.laid.find((c) => c.beats.some((b) => b.beat === "defeat"))!;
    expect(beatsOf(land.laid, "defeat").map((b) => [b.who, b.how])).toEqual([[FIG.foe(him), "down"]]);
    expect(down.view.encounter!.enemies.find((e) => e.uid === him)!.hp).toBe(0);
    const gone = land.laid.find((c) => c.cue.t === "event" && c.cue.event.e === "defeated")!;
    const back = land.laid.find((c) => c.beats.some((b) => b.beat === "arrive"))!;
    expect([gone.at, back.at]).toEqual([down.at + down.dur, down.at + down.dur]);
    expect(beatsOf(land.laid, "arrive")).toEqual([{ beat: "arrive", who: FIG.foe(him), from: "floor" }]);
    const up = land.laid.find((c) => isMech(c, LINE, FOE_EV.gotUp))!;
    expect(up.beats).toEqual([{ beat: "status", who: FIG.foe(him), glyph: "gets_up", delta: half }, { beat: "hold", ms: HOLD.up }]);
    expect(beatsOf(land.laid, "attack").filter((b) => b.who === FIG.foe(him)).length).toBeGreaterThan(0);
  });

  it("says over him what happened, his health filling as he rises", () => {
    const s = hunt();
    const him = foeUid(s, "huntsman");
    const land = take(s, `endTurn:land:${him}`);
    const up = land.laid.find((c) => c.beats.some((b) => b.beat === "arrive"))!;
    const fallen = fallenAt({ cue: up.cue, beats: up.beats, replay: 4, at: up.at }, null);
    expect(fallen).toEqual({ uid: him, up: Math.ceil(read(game, s).enc.enemies.find((e) => e.uid === him)!.maxHp / 2), replay: 4, at: up.at });
    expect(UP_SAYS.up).toBe("Gets Back Up");
  });

  it("falls for good under three kinds of trick, and says that three kinds did it", () => {
    const s = edit(game, hunt(), (es) => {
      const l = lineAt(es);
      l.bar = { spin: 3, grind: 3, hands: 1, flip: 3 };
    });
    const him = foeUid(s, "huntsman");
    const land = take(s, `endTurn:land:${him}`);
    // He goes over as one that will get up does, and goes only from there, once it has been read.
    expect(beatsOf(land.laid, "defeat").map((b) => [b.who, b.how])).toEqual([[FIG.foe(him), "down"], [FIG.foe(him), "fall"]]);
    expect(beatsOf(land.laid, "arrive").some((b) => b.from === "floor")).toBe(false);
    const kept = land.laid.find((c) => isMech(c, LINE, FOE_EV.staysDown))!;
    expect(kept.beats).toContainEqual({ beat: "hold", ms: HOLD.forGood });
    expect(fallenAt({ cue: kept.cue, beats: kept.beats, replay: 4, at: kept.at }, null)).toEqual({ uid: him, up: null, replay: 4, at: kept.at });
    expect(UP_SAYS.down).toBe("Three kinds: down for good");
  });

  it("is told on the Land button: down to 0, and up with half", () => {
    const s = hunt();
    const him = foeUid(s, "huntsman");
    const end = turnOf(s)!.ends.find((e) => e.foe === him)!;
    const full = read(game, s).enc.enemies.find((e) => e.uid === him)!.maxHp;
    expect([leavesAt(end, full), upAt(end)]).toEqual([0, Math.ceil(full / 2)]);
    expect(landLine(end, () => "He", full, s.run.hp)).toContain(`He falls and gets back up with ${Math.ceil(full / 2)}.`);
    // What the page claims of his health is no plain loss, so it claims none.
    expect(claimsOf(end).some((c) => c.what === "hits")).toBe(false);
  });
});

// LN620 (2026-12-19): beaten once, Velvet stands at 1; hit again, the thing the gods put in her comes out and the true last
// boss fight follows (T7 r5, the fight unit: her hang, and the Receiver's coming, where the stage showed a plain hold and
// Velvet walking off as a foe that flees).
describe("the Last Park", () => {
  /** The Last Park with Velvet at `hp` and three Ollies in the line. */
  const park = (hp: number): GameState => {
    const s = plays(fightOf(game, fight("a4-park"), STARTER, { seed: SEED, act: 3 }), ["ollie", "ollie", "ollie", "brace", "boneless"], ["ollie", "ollie", "ollie"]).state;
    return edit(game, s, (es) => {
      const v = es.enc.enemies.find((e) => e.enemy === foe("velvet"))!;
      v.hp = hp;
      v.block = 0;
    });
  };

  it("shows Velvet hanging as a landing stops her at 1, and holds", () => {
    const s = park(5);
    const v = foeUid(s, "velvet");
    const land = take(s, `endTurn:land:${v}`);
    const at = land.laid.find((c) => isMech(c, LINE, LINE_EV.velvet));
    expect(at, "the velvet event").toBeDefined();
    expect(at!.beats).toEqual(expect.arrayContaining([{ beat: "pose", who: FIG.foe(v), pose: HANG_POSE, as: "hit" }, { beat: "hold", ms: HOLD.hang }]));
    expect(read(game, land.state).enc.enemies.find((e) => e.uid === v)!.hp).toBe(1);
  });

  // Regression (2026-12-24): held up by her collar at 1, she put her hand in her pocket and came over to shove Scuff as the others closed in.
  it("leaves the boot to the next one after Velvet while she hangs at 1, and has what holds her reach out where only she is left", () => {
    const boots = (s: GameState) => take(s, "endTurn:ride").laid.filter((c) => isMech(c, LINE, LINE_EV.rode) || isMech(c, LINE, LINE_EV.closedIn)).flatMap((c) => beatsOf([c], "attack"));
    const up = park(5), hung = park(1), v = FIG.foe(foeUid(up, "velvet")), next = read(game, hung).enc.enemies.find((e) => e.enemy !== foe("velvet"))!;
    expect(boots(up).map((b) => [b.who, b.with])).toEqual([[v, BOOT]]);
    expect(boots(hung).map((b) => [b.who, b.with])).toEqual([[FIG.foe(next.uid), BOOT]]);
    const alone = edit(game, hung, (es) => { es.enc.enemies = es.enc.enemies.filter((e) => e.enemy === foe("velvet")); });
    expect(boots(alone)).toMatchObject([{ who: v, swing: "sweep", with: HELD, sends: "cord" }]);
  });

  it("stamps the gods' crack on Velvet hit at 1, holds for the Receiver, and takes her down into her shadow, never off the stage", () => {
    const s = park(1);
    const v = foeUid(s, "velvet");
    const land = take(s, `endTurn:land:${v}`);
    const at = land.laid.find((c) => isMech(c, LINE, LINE_EV.receiver));
    expect(at, "the receiver event").toBeDefined();
    expect(at!.beats).toEqual([{ beat: "status", who: FIG.foe(v), glyph: "debt", delta: 1 }, { beat: "hold", ms: HOLD.receiver }]);
    const down = beatsOf(land.laid, "defeat").filter((b) => b.who === FIG.foe(v));
    expect(down).toHaveLength(1);
    expect(down[0]!.how).toBe("fall");
    // The Receiver comes in.
    const receiver = read(game, land.state).enc.enemies.find((e) => e.enemy === foe("receiver"));
    expect(receiver).toBeDefined();
    expect(beatsOf(land.laid, "arrive").map((b) => b.who)).toContain(FIG.foe(receiver!.uid as number));
  });

  // Regression (filmed, 2026-12-24): the rules log no hit on her at 1, and Scuff went up and back down where she stood, the
  // landing's number beside her, and never came near Velvet.
  it("has the landing that finds Velvet at 1 strike her, with all it brought, before the Receiver comes", () => {
    const s = park(1), v = FIG.foe(foeUid(s, "velvet")), { laid } = take(s, `endTurn:land:${foeUid(s, "velvet")}`);
    expect(beatsOf(laid, "attack").filter((b) => b.who === FIG.hero)).toMatchObject([{ at: [v], hits: 1 }]);
    const met = beatsOf(laid, "hit").filter((b) => b.who === v);
    expect(met).toMatchObject([{ blocked: false }]);
    expect(met[0]!.amount).toBeGreaterThan(1);
    const first = (has: (c: (typeof laid)[number]) => boolean): number => laid.findIndex(has);
    expect(first((c) => c.beats.some((b) => b.beat === "hit" && b.who === v))).toBeLessThan(first((c) => c.beats.some((b) => b.beat === "arrive")));
  });

  // Regression (filmed, 2026-12-24): after "Skate with her" Velvet hung there for three and a half seconds in which nothing
  // happened, and then went down into her shadow, as where the Receiver takes her.
  it("has Velvet ride off with the rest where Scuff skates with her, soon, and turns the page when all of them are gone", () => {
    const eight = (r: Parameters<typeof owing>[0]) => ({ ...owing(r, BLESSINGS.slice(0, 8)), owed: [], letGo: [1, 2, 3, 4, 5, 6, 7, 8] });
    const s = edit(game, fightOf(game, fight("a4-park"), STARTER, { seed: SEED, act: 4, debt: eight }), (es) => {
      es.enc.enemies.find((e) => e.enemy === foe("velvet"))!.hp = 1;
      lineIn(game, es.state).doubled = true;
    });
    const v = foeUid(s, "velvet"), { laid } = take(s, `endTurn:skate:${v}`);
    const goes = laid.find((c) => beatsOf([c], "defeat").some((b) => b.who === FIG.foe(v)))!, free = laid.find((c) => isMech(c, LINE, LINE_EV.skated))!;
    expect(beatsOf(laid, "defeat").map((b) => b.how)).toEqual(read(game, s).enc.enemies.map(() => "flee"));
    expect(goes.at - free.at).toBeLessThanOrEqual(1000);
    const last = laid.findLast((c) => beatsOf([c], "defeat").length > 0)!;
    expect(laid.find((c) => beatsOf([c], "cut").length > 0)!.at - last.at).toBeGreaterThanOrEqual(HOLD.gone);
  });
});

describe("a boss", () => {
  /** The Lord as he stands in his own fight. */
  const lordOf = () => read(game, fightOf(game, fight("a3-boss"), STARTER, { seed: SEED, act: 3 })).enc.enemies.find((e) => e.enemy === foe("lord"))!;
  it("felled by a landing goes by his own wreck where he stands, and the page turns when he has been seen to lie", () => {
    const lord = edit(game, lineOfThree().state, (es) => {
      es.enc.enemies = [{ ...es.enc.enemies[0]!, ...lordOf(), uid: es.enc.enemies[0]!.uid, hp: 1 }];
    });
    const { laid } = take(lord, "endTurn:land:1");
    const blow = laid.find((c) => c.beats.some((b) => b.beat === "hit"))!;
    expect(beatsOf([blow], "defeat")).toMatchObject([{ who: FIG.foe(1), how: "down", own: BOSS_GOES }]);
    expect(laid.find((c) => c.beats.some((b) => b.beat === "cut"))!.at).toBe(blow.at + BOSS_GOES.ms);
    expect(beatsOf([blow], "hold")).toEqual([{ beat: "hold", ms: BOSS_GOES.ms, press: "ends" }]);
  });

  // Regression (filmed, 2026-12-24): the Cook had just sat down as the page came, and at Fast his lid still ran.
  it("whose body takes longer to come down is seen lying before the page turns, at Fast too", () => {
    standsIn(["cook"]);
    try {
      const cook = read(game, fightOf(game, fight("a2-boss"), STARTER, { seed: SEED, act: 2 })).enc.enemies.find((e) => e.enemy === foe("cook"))!;
      const s = edit(game, lineOfThree().state, (es) => { es.enc.enemies = [{ ...es.enc.enemies[0]!, ...cook, uid: es.enc.enemies[0]!.uid, hp: 1 }]; });
      for (const [speed, factor] of [["normal", 1], ["fast", 0.5]] as const) {
        const { laid } = take(s, "endTurn:land:1", "light", speed), blow = laid.find((c) => beatsOf([c], "hit").length > 0)!;
        const down = blow.at + (blowPause(only(beatsOf([blow], "hit"), "blows")) + fallsFor("cook")) * factor;
        expect(laid.find((c) => beatsOf([c], "cut").length > 0)!.at - down, speed).toBeGreaterThanOrEqual(200);
      }
    } finally {
      standsIn([]);
    }
  });
});

// Regression (seen by a player who was told the back two fall down the stairs, 2026-12-24): a place's trick was seen on its
// thing alone, and those it was done to stood as they had stood.
describe("what a place's trick does to somebody", () => {
  const trips = (laid: readonly Laid<Shape>[]) => beatsOf(laid, "trips");
  it("is seen on those it is done to, beside the trick, and takes no time of its own", () => {
    const { laid } = take(lineOfThree().state, "endTurn:ride"), trick = laid.find((c) => isMech(c, LINE, LINE_EV.spotDone))!;
    const [, second, third] = read(game, lineOfThree().state).enc.enemies.map((e) => FIG.foe(e.uid));
    expect(trips(laid).map((b) => b.who)).toEqual([second, third]);
    expect(trips([trick])).toHaveLength(2);
    for (const b of trips(laid)) expect(b.lies, b.who).toBeGreaterThan(0);
    expect(trick.dur).toBe(HOLD.trick);
  });
  it("is nobody's where nobody has lost his move, and nobody moves for it with motion off", () => {
    const s = lineOfThree().state;
    expect(trips(take(s, `endTurn:land:${read(game, s).enc.enemies[0]!.uid}`).laid)).toEqual([]);
    expect(trips(take(s, "endTurn:ride", "off").laid)).toEqual([]);
  });
});

describe("who strikes her", () => {
  it("is seen to with motion off too, by his boot as by his blow, in the time their numbers stand", () => {
    const { laid } = take(lineOfThree("off").state, "endTurn:ride", "off"), blows = laid.filter((c) => c.beats.some((b) => b.beat === "hit" && b.who === FIG.hero)), first = FIG.foe(read(game, lineOfThree().state).enc.enemies[0]!.uid);
    const strikes = beatsOf(laid, "attack").filter((b) => b.who === first);
    expect(strikes.map((b) => b.with)).toContain(BOOT);
    expect(strikes.length).toBe(blows.filter((c) => { const e = eventOf(c); return e?.e === "hit"; }).length);
  });
  it("from afar sends something over to her, each a thing of his own, and one who comes to her sends nothing", () => {
    const sent = (key: Parameters<typeof fight>[0], act: 1 | 2 | 3) => {
      const s = plays(fightOf(game, fight(key), STARTER, { seed: SEED, act }), ["ollie", "ollie", "ollie", "brace", "boneless"], ["ollie"]).state;
      return beatsOf(take(s, "endTurn:ride").laid, "attack").flatMap((b) => (b.sends === undefined ? [] : [b.sends]));
    };
    expect(sent("a3-boss", 3)).toEqual(["stones"]);
    expect(sent("a1-first-boots", 1)).toEqual([]);
  });
});
