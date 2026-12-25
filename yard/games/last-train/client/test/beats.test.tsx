// Last Train's cue table (beats.tsx; the early slice's contract.md section 5), laid out by the shell's own replay
// timeline (packages/shell/src/stage/timeline.ts) over real steps of the engine: a whistle with two cards laid fires
// car 1 (its card's pose, then its shot) before car 2 (LN215, LN330), each laid card flies from its flatcar onto its car
// as it couples, a lay and a lift fly the card between the hand and its flatcar, Daisy takes a played card's pose before
// her shot, and a foe whose hit knocks the rear car loose aims at that car. The fights are the plan's worked encounter
// (synthesis section 9, the Rail Gang; games/last-train/test/example.test.ts's fixture) and the Low Country's heelers,
// each on section 9's deck in its stated order.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, RngKey } from "../../../../packages/core/src/index.ts";
import { SCHEMA, contentHash, createLog, encounterKey, initialRun, rngKeys, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Beat, Block, Cue, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { ROOMS } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { EXAMPLE, card, fight } from "../../content/keys.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import type { AshState, TrainRun, TrainState } from "../../mechanics/types.ts";
import { ASH, TRAIN } from "../../mechanics/types.ts";
import { paintedAtWork, stage } from "../art.tsx";
import { audio } from "../audio.ts";
import { heardIn } from "../heard.ts";
import { cues } from "../beats.tsx";
import { BOARDS } from "../blow.ts";
import { engine } from "../engine.tsx";
import type { LtEvent, LtState, Shape } from "../shape.tsx";
import { FIG, ZONE, layKey, liftKey } from "../shape.tsx";
import { throwsOf } from "../rail/ride.ts";
import { slice } from "../slice.tsx";
import { PAN_LUMP, presentedHand } from "../table.tsx";
import { hurryShows } from "../taught.tsx";
import { COAL, poursFor } from "../thrown.tsx";

const DEV = seedsOf("dev", 1)[0]!;
const HB = [1, 2, 3, 4, 5] as const;
const BR = [6, 7, 8, 9, 10] as const;
const [SHOVEL, HAMMER] = [11, 12] as const;
/** Section 9's first draw pile, top first: the first hand is the Shovel, the Hammer, a Headbutt and two Braces. */
const FIRST: readonly number[] = [SHOVEL, HAMMER, HB[0], BR[0], BR[1], 13, HB[1], HB[2], HB[3], BR[2], HB[4], BR[3], BR[4]];

/** A fight on section 9's deck and draw order, with four flatcars (example.test.ts `exampleStart`, for any fight). */
function fightStart(g: Game, key: FightKey): LtState {
  const shuffle = (n: number): RngKey => rngKeys.shuffle(encounterKey(fight(key), null), n);
  const deck = EXAMPLE.deck.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));
  const run = initialRun(g, { seed: seed(DEV), difficulty: "regular", deck, hp: EXAMPLE.hp, forced: { [shuffle(1)]: { forced: "order", uids: FIRST as CardUid[] } } });
  const r = run.mech?.[TRAIN] as unknown as TrainRun;
  run.mech = { ...run.mech, [TRAIN]: { ...r, flatcars: EXAMPLE.flatcars } };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(g.content), run, screen: { screen: "board" } };
  startEncounter({ game: g, state, log: createLog(false) }, { caseId: fight(key), soured: false, street: null });
  return engine.pack!.enter!(state);
}

type Stepped = { readonly state: LtState; readonly laid: readonly Laid<Shape>[] };

/** One step by key, its replay laid out at light motion, at Normal, as the page plays it. */
function stepLaid(s: LtState, key: string, level: MotionLevel = "light"): Stepped {
  const before = engine.observe(s);
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const laid = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal").cues;
  return { state: r.state, laid };
}

/** Keys taken in turn; the last one's replay. */
function steps(s: LtState, keys: readonly string[]): Stepped {
  let at: Stepped = { state: s, laid: [] };
  for (const k of keys) at = stepLaid(at.state, k);
  return at;
}

/** Every beat of a replay with the place of its cue, in the order laid. */
const beats = (laid: readonly Laid<Shape>[]): { readonly i: number; readonly b: Beat }[] => laid.flatMap((c, i) => c.beats.map((b) => ({ i, b })));
const first = (laid: readonly Laid<Shape>[], test: (b: Beat) => boolean): { readonly i: number; readonly b: Beat } => {
  const at = beats(laid).find((x) => test(x.b));
  if (at === undefined) throw new Error("no such beat");
  return at;
};
const posed = (who: string, pose: string) => (b: Beat) => b.beat === "pose" && b.who === who && b.pose === pose;
const shoots = (who: string) => (b: Beat) => b.beat === "attack" && b.who === who;

/**
 * Each Heat or Drag the train tells in a replay: its cue's place, its number, and the place of the start of the car's
 * fire and of the foe's act it is told in (null: none).
 */
function stamps(laid: readonly Laid<Shape>[]): { readonly i: number; readonly ev: "heat" | "drag"; readonly n: number; readonly car: number | null; readonly act: number | null }[] {
  const startOf = (b: Block<LtEvent> | undefined): number | null => (b === undefined ? null : laid.findIndex((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block === b));
  return laid.flatMap((c, i) => {
    const cue = c.cue;
    if (cue.t !== "event" || cue.event.e !== "mech" || cue.event.by !== TRAIN || (cue.event.ev !== "heat" && cue.event.ev !== "drag")) return [];
    return [{ i, ev: cue.event.ev, n: cue.event.n, car: startOf(cue.within.findLast((b) => b.block === "car")), act: startOf(cue.within.findLast((b) => b.block === "enemyAct")) }];
  });
}

const gangOf = (s: LtState): number => (s.inner.screen.screen === "encounter" ? (s.inner.screen.enc.enemies[0]!.uid as number) : 0);

describe("that a press hurries a turn on", () => {
  // Regression (2026-12-23): the lever said it only in turns of five seconds and more, and as turns got shorter none was.
  it("stands on the lever through the middle of a turn with one carriage, for more than half a second", () => {
    const from = steps(fightStart(game, EXAMPLE.fight), [layKey({ card: HB[0], flatcar: 1 })]).state;
    const { laid } = stepLaid(from, "endTurn:");
    const total = Math.max(...laid.map((c) => c.at + c.dur));
    const shows = Array.from({ length: Math.ceil(total) }, (_, t) => hurryShows({ t, total })).filter((on) => on).length;
    expect(shows).toBeGreaterThan(500);
    expect(hurryShows({ t: 0, total })).toBe(false);
    expect(hurryShows({ t: total, total })).toBe(false);
  });
});

describe("the Cinders of the ash pan", () => {
  // Regression (a player's run, 2026-12-23): nothing was seen of them as they went, and a hand was full of Cinders.
  it("fall in as many as the lever says, once the pass is over and before a foe acts, and the turn hardly waits for them", () => {
    const s = steps(fightStart(game, EXAMPLE.fight), [layKey({ card: HB[0], flatcar: 1 }), layKey({ card: SHOVEL, flatcar: 2 }), "endTurn:"]).state;
    const key = engine.observe(s).legal.map((l) => l.key as string).find((k) => k.startsWith("endTurn:") && k.endsWith(":hb"))!;
    const { laid } = stepLaid(s, key);
    const coal = laid.findIndex((c) => c.beats.some((b) => b.beat === "status" && b.glyph === "cinder"));
    const o = engine.observe(s), n = o.fight!.pulls.highball.cinders;
    expect(laid[coal]!.beats).toContainEqual(expect.objectContaining({ beat: "status", who: FIG.engine, delta: n }));
    // The pan counts them from then on, and the draw pile never does.
    const view = (cues: number) => laid.slice(0, cues).reduce((v, c) => (c.cue.t === "event" ? engine.fold(v, c.cue.event) : v), engine.present(s));
    const draw = (cues: number): number => presentedHand({ obs: o, shown: o, view: view(cues) })!.draw!;
    expect([view(coal).pan, view(coal + 1).pan, draw(coal + 1) - draw(coal)]).toEqual([0, n, 0]);
    const act = laid.findIndex((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "enemyAct");
    const pass = laid.findLastIndex((c, i) => i < act && c.cue.t === "block" && c.cue.block.block === "car");
    expect(pass).toBeLessThan(coal);
    expect(coal).toBeLessThan(act);
    expect(laid[coal + 1]!.at - laid[coal]!.at).toBeLessThanOrEqual(80);
  });

  /** The fight with so many Cinders in the pan, and what else is changed in it. */
  const panned = (s: LtState, pan: number, change: (enc: Extract<GameState["screen"], { screen: "encounter" }>["enc"]) => void = () => undefined): LtState => {
    const out = structuredClone(s);
    if (out.inner.screen.screen !== "encounter") throw new Error("no fight");
    (out.inner.screen.enc.mech![ASH] as unknown as AshState).pan = pan;
    change(out.inner.screen.enc);
    return out;
  };

  it("go back into the draw pile as the discard pile is shuffled, and no card flies from the deck for one", () => {
    const s = panned(fightStart(game, EXAMPLE.fight), 3, ({ piles }) => {
      piles.discard.push(...piles.window.splice(0), ...piles.unseen.splice(0));
    });
    const { state, laid } = stepLaid(s, "endTurn:");
    const end = laid.reduce((v, c) => (c.cue.t === "event" ? engine.fold(v, c.cue.event) : v), engine.present(s));
    expect([end.pan, engine.present(state).pan, engine.observe(state).fight!.ash!.pan]).toEqual([0, 0, 0]);
    expect(beats(laid).filter(({ b }) => b.beat === "card" && b.from === ZONE.deck)).toEqual([]);
    // They are seen to be poured, and the first card off the new pile waits for the last of them.
    const pours = first(laid, (b) => b.beat === "status" && b.glyph === COAL.pours);
    expect(pours.b).toMatchObject({ who: FIG.engine, delta: 3 });
    const deals = laid.slice(pours.i + 1).find((c) => c.beats.some((b) => b.beat === "card" && b.to === ZONE.hand))!;
    expect(deals.at - laid[pours.i]!.at).toBeGreaterThanOrEqual(poursFor(3));
  });

  it("go up to the carriage that burns them, each before the carriage throws for it", () => {
    const own = fightStart(game, EXAMPLE.fight);
    own.inner.run.deck[SHOVEL as CardUid] = { ...own.inner.run.deck[SHOVEL as CardUid]!, card: card("ash_hopper") };
    const { laid } = stepLaid(panned(steps(own, [layKey({ card: SHOVEL, flatcar: 1 })]).state, 3), "endTurn:");
    const outs = beats(laid).filter(({ b }) => b.beat === "status" && b.glyph === COAL.out);
    const shots = beats(laid).filter(({ b }) => b.beat === "scenery" && b.cue.startsWith("shot:"));
    expect(outs.length).toBeGreaterThan(1);
    expect(new Set(outs.map(({ b }) => (b as { who: string }).who))).toEqual(new Set([FIG.car(1)]));
    expect(shots.map(({ i }) => outs.filter((o) => o.i < i).length)).toEqual(outs.map((_, n) => n + 1));
  });

  it("are thrown at a foe with the Slingshot on the train: a step with a name, which hits it and is taken back like a play", () => {
    const own = fightStart(game, EXAMPLE.fight);
    own.inner.run.deck[SHOVEL as CardUid] = { ...own.inner.run.deck[SHOVEL as CardUid]!, card: card("slingshot") };
    const s = panned(steps(own, [layKey({ card: SHOVEL, flatcar: 1 }), "endTurn:"]).state, 2);
    const foe = gangOf(s);
    const key = `mech:${TRAIN}:cinder:${foe}`;
    expect(engine.observe(s).legal.map((l) => l.key as string)).toContain(key);
    expect(engine.name(engine.observe(s), key as ActionKey)).toMatch(/^Throw a Cinder from your ash pan at /);
    // Picked up, it waits for as long as one can be thrown.
    const aims = (at: LtState) => slice.onSettle!(engine.observe(at), slice.update(slice.init(), { t: "aim", card: PAN_LUMP }, null)).aim;
    expect([aims(s), aims(panned(s, 0))]).toEqual([PAN_LUMP, null]);
    const { state, laid } = stepLaid(s, key);
    // It sets out at the press, to the carriage that throws it, which is at work as it gets there and whose shot it is.
    const out = first(laid, (b) => b.beat === "status" && b.glyph === COAL.out);
    const hit = first(laid, (b) => b.beat === "hit" && b.who === FIG.foe(foe));
    expect(out.b).toMatchObject({ who: FIG.car(1) });
    expect(laid[out.i]!.at).toBe(0);
    expect(first(laid, (b) => b.beat === "attack").b).toMatchObject({ who: FIG.car(1), at: [FIG.foe(foe)], swing: "shot" });
    expect(hit.b).toMatchObject({ blocked: false });
    expect(engine.present(state).pan).toBe(1);
    const r = engine.step(s, key as ActionKey);
    expect(r.ok && engine.undoable!({ t: "inner", action: { t: "mech", id: TRAIN, payload: `cinder:${foe}` } } as never, r.log, s)).toBe(true);
  });
});

describe("the cue table on the train's whistle", () => {
  // Regression (the carriages painted at work, 2026-12-24): the stage has no pose by a card's name, so a carriage that hit
  // nothing never showed its picture at work, and one that hit showed it for five frames.
  it("shows a carriage at work in its picture at work, which the stage has under another name than the card's", () => {
    const { laid } = steps(fightStart(game, EXAMPLE.fight), [layKey({ card: HB[0], flatcar: 1 }), layKey({ card: SHOVEL, flatcar: 2 }), "endTurn:"]);
    for (const [n, kind] of [[1, "headbutt"], [2, "coal_shovel"]] as const) {
      expect(first(laid, posed(FIG.car(n), kind)).b, kind).toMatchObject({ as: "attack" });
      expect(stage.poses(`car_${kind}`), kind).toEqual(["idle", "attack"]);
      expect(paintedAtWork(kind), kind).toBe(true);
      // It changes from one picture to the other as a thing does: at once, and never swelling into its rest.
      expect(stage.looks(`car_${kind}`).rigid, kind).toBe(true);
    }
  });

  // Regression (the same day): a draw is told outside the carriage's own block, so one whose whole work is a draw was never seen at it.
  it("shows a carriage that only draws in its picture at work, and one with nothing to do as it stands", () => {
    const own = structuredClone(fightStart(game, EXAMPLE.fight)) as LtState;
    for (const [uid, kind] of [[HB[0], "mail_car"], [SHOVEL, "get_off_my_train"]] as const) own.inner.run.deck[uid as CardUid] = { ...own.inner.run.deck[uid as CardUid]!, card: card(kind) };
    const { state, laid } = steps(own, [layKey({ card: HB[0], flatcar: 1 }), layKey({ card: SHOVEL, flatcar: 2 }), "endTurn:"]);
    // As it is coupled, when what it draws comes next turn, and in the turn after.
    for (const turn of [laid, stepLaid(state, "endTurn:").laid]) expect(first(turn, posed(FIG.car(1), "mail_car")).b).toMatchObject({ as: "attack" });
    expect(paintedAtWork("get_off_my_train")).toBe(true);
    expect(first(laid, posed(FIG.car(2), "get_off_my_train")).b).not.toHaveProperty("as");
  });

  // Regression (the carriages painted anew, 2026-12-24): a Cinder that drops cut a carriage's own hit out of its turn, and
  // one that only sets another off, or changes two about, was told as doing nothing: none of them was seen at work.
  it("shows a carriage in its picture at work whatever its act is told as: a Cinder dropped, another set off, two changed about", () => {
    const coupled = (...kinds: readonly CardKey[]): Stepped => {
      const own = structuredClone(fightStart(game, EXAMPLE.fight)) as LtState;
      const uids = [HB[0], BR[0], BR[1]].slice(0, kinds.length);
      uids.forEach((uid, i) => void (own.inner.run.deck[uid as CardUid] = { ...own.inner.run.deck[uid as CardUid]!, card: card(kinds[i]!) }));
      const { state } = steps(own, uids.map((uid, i) => layKey({ card: uid, flatcar: i + 1 })));
      return stepLaid(state, "endTurn:");
    };
    const slag = coupled("slag_shot").laid;
    expect(first(slag, posed(FIG.car(1), "slag_shot")).b).toMatchObject({ as: "attack" });
    expect(first(slag, posed(FIG.car(1), "slag_shot")).i).toBeLessThan(first(slag, (b) => b.beat === "hit").i);
    expect(first(coupled("headbutt", "double_shift").laid, posed(FIG.car(2), "double_shift")).b).toMatchObject({ as: "attack" });
    expect(first(coupled("headbutt", "coupling_rod", "brace").laid, posed(FIG.car(2), "coupling_rod")).b).toMatchObject({ as: "attack" });
    // With nothing ahead of it to set off, it does nothing, and stands as it is.
    expect(first(coupled("double_shift").laid, posed(FIG.car(1), "double_shift")).b).not.toHaveProperty("as");
  });

  // Regression (a stranger's look, 2026-12-24): Beef Up, Cow Pie, Tune-Up, Return Ticket and Dine and Dash only hopped, turn after
  // turn: their rule holds all along, so nothing of it is told in their own turn. But the Slingshot is painted as it shoots a
  // Cinder, which was seen to fly at the foe each turn and hit nobody (2026-12-25): it is at work as one is thrown.
  it("shows a carriage whose rule holds all along in its picture at work each time it has its turn", () => {
    const kinds = (Object.keys(KINDS) as CardKey[]).filter((k) => KINDS[k as keyof typeof KINDS].coupled[0].length > 0 && KINDS[k as keyof typeof KINDS].coupled[0].every((a) => a.do === "while") && k !== "slingshot");
    expect(kinds).toEqual(expect.arrayContaining(["beef_up", "cow_pie", "tune_up", "return_ticket", "dine_and_dash"]));
    for (const kind of kinds) {
      expect(paintedAtWork(kind), kind).toBe(true);
      const own = structuredClone(fightStart(game, EXAMPLE.fight)) as LtState;
      own.inner.run.deck[HB[0] as CardUid] = { ...own.inner.run.deck[HB[0] as CardUid]!, card: card(kind) };
      const turn = steps(own, [layKey({ card: HB[0], flatcar: 1 }), "endTurn:"]);
      for (const b of beats(turn.laid)) if (posed(FIG.car(1), kind)(b.b)) expect(b.b, kind).toMatchObject({ as: "attack" });
      expect(beats(turn.laid).some(({ b }) => posed(FIG.car(1), kind)(b)), kind).toBe(true);
    }
  });

  it("activates carriage 1 before carriage 2: each carriage's card pose, then its shot at the foe it hits, its hit after it; a carriage that hits nothing holds", () => {
    const s = fightStart(game, EXAMPLE.fight);
    const gang = FIG.foe(gangOf(s));
    const { laid } = steps(s, [layKey({ card: HB[0], flatcar: 1 }), layKey({ card: SHOVEL, flatcar: 2 }), "endTurn:"]);
    const pose1 = first(laid, posed(FIG.car(1), "headbutt"));
    const shot1 = first(laid, shoots(FIG.car(1)));
    const pose2 = first(laid, posed(FIG.car(2), "coal_shovel"));
    expect(shot1.b).toMatchObject({ at: [gang], hits: 1, swing: "shot" });
    // The pose and the shot ride car 1's block start, in that order, before its hit lands and before car 2 moves.
    expect(laid[pose1.i]!.cue).toMatchObject({ t: "block", edge: "start", block: { block: "car", label: "1" } });
    expect(shot1.i).toBe(pose1.i);
    expect(laid[pose1.i]!.beats.indexOf(pose1.b)).toBeLessThan(laid[pose1.i]!.beats.indexOf(shot1.b));
    const hit = first(laid, (b) => b.beat === "hit" && b.who === gang);
    expect(hit.i).toBeGreaterThan(shot1.i);
    expect(pose2.i).toBeGreaterThan(hit.i);
    // The train's own motion hears the run begin at its first car, each car's turn, and the last one done.
    const said = (i: number) => laid[i]!.beats.filter((b) => b.beat !== "pace");
    expect(said(pose1.i).slice(0, 2)).toEqual([{ beat: "scenery", cue: "pass", n: 2 }, { beat: "scenery", cue: "car", who: FIG.car(1), n: 1 }]);
    expect(laid.filter((c) => c.beats.some((b) => b.beat === "scenery" && b.cue === "ran")).map((c) => c.cue)[0]).toMatchObject({ t: "block", edge: "end", block: { block: "car", label: "2" } });
    expect(said(pose2.i)).toMatchObject([{ beat: "scenery", cue: "car", who: FIG.car(2), n: 2 }, { beat: "pose", who: FIG.car(2), pose: "coal_shovel" }, { beat: "hold", ms: 140 }, { beat: "under", ms: 140 }]);
    expect(laid[pose2.i]!.at).toBeGreaterThan(laid[shot1.i]!.at);
    // Heat and Drag stamp their vehicles as the step's own log tells them, each on its own cue, by its own number (the
    // architect's shape rule 1: the trunk's train module tells no Heat, the probes' stage tells each car's): Heat the
    // engine, after the car that made it fires; Drag the caboose, after the act of the foe that laid it.
    for (const t of stamps(laid)) {
      expect(laid[t.i]!.beats, `${t.ev} ${t.n}`).toContainEqual(expect.objectContaining({ beat: "status", who: t.ev === "heat" ? FIG.engine : FIG.caboose, glyph: t.ev, delta: t.n }));
      for (const start of [t.car, t.act]) if (start !== null) expect(t.i).toBeGreaterThan(start);
    }
    // The gang stays on its own car, on its rail, and what it strikes with crosses to her.
    const act = laid.findIndex((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "enemyAct");
    expect(laid[act]!.beats).toMatchObject([{ beat: "turn", who: gang }, { beat: "attack", who: gang, at: [FIG.hero], hits: 1, swing: "shot", weight: "medium", stays: true }, { beat: "scenery", cue: "drives:1", who: gang, n: 0 }]);
  });

  // Regression (a stranger's look, 2026-12-24): the Mail Van stood still for all of its turn, and who had stopped the third
  // carriage could not be seen.
  it("has one that only stops a carriage throw something at it, and one that strikes as well strike once", () => {
    const three = (key: FightKey) => steps(fightStart(game, key), [...[HB[0], BR[0], BR[1]].map((c, i) => layKey({ card: c, flatcar: i + 1 })), "endTurn:"]);
    const actOf = (laid: readonly Laid<Shape>[], kind: string, s: LtState) => {
      const { screen } = engine.observe(s).inner;
      const who = FIG.foe((screen.view === "encounter" ? screen.enemies : []).find((e) => (e.enemy as string) === kind)!.uid as number);
      return { who, at: laid.findIndex((c) => c.beats.some((b) => b.beat === "turn" && b.who === who)) };
    };
    const mail = three("a3_mail"), van = actOf(mail.laid, "mail_van", mail.state);
    expect(mail.laid[van.at]!.beats).toMatchObject([{ beat: "turn" }, { beat: "attack", who: van.who, at: [FIG.car(3)], hits: 1, stays: true }, { beat: "scenery", cue: "drives:1", who: van.who, n: 3 }]);
    expect(throwsOf("enemy/mail_van")).toBe("mail");
    // It lands as the drive ends.
    const lands = mail.laid.slice(van.at + 1).find((c) => c.beats.some((b) => b.beat === "hit"))!;
    expect(lands.beats).toContainEqual(expect.objectContaining({ beat: "hit", who: FIG.car(3), amount: 0, blocked: false }));
    expect(lands.at).toBeCloseTo(mail.laid[van.at]!.at + mail.laid[van.at]!.dur, 0);
    // The Ice Car freezes one and hits her in the same act: what it throws is its hit.
    const cold = three("a2_cold"), ice = actOf(cold.laid, "cold_front", cold.state);
    const hits = cold.laid.slice(ice.at).flatMap((c) => c.beats).filter((b) => b.beat === "hit");
    expect(cold.laid.slice(ice.at).some((c) => c.cue.t === "event" && c.cue.event.e === "mech" && c.cue.event.ev === "freeze")).toBe(true);
    expect(hits.filter((b) => b.beat === "hit" && b.amount === 0)).toEqual([]);
  });

  it("has a dog run at her itself", () => {
    const { laid } = stepLaid(fightStart(game, "a1_heelers" as FightKey), "endTurn:");
    const blow = first(laid, (b) => b.beat === "attack" && b.who !== FIG.hero).b;
    expect(blow).toMatchObject({ swing: "bite" });
    expect(blow).not.toHaveProperty("stays");
  });

  // Regression (played, 2026-12-22): with a long train a turn took six to ten seconds, a fifth of them after a blow had
  // landed or a number been read, before the next carriage went.
  it("lets the next carriage go as the one before has shown its blow or its number", () => {
    const s = fightStart(game, EXAMPLE.fight);
    const lays = [[HB[0], 1], [BR[0], 2], [BR[1], 3]] as const;
    const { laid } = steps(s, [...lays.map(([c, f]) => layKey({ card: c, flatcar: f })), "endTurn:"]);
    const car = (edge: "start" | "end") => laid.filter((c) => c.cue.t === "block" && c.cue.block.block === "car" && c.cue.edge === edge).slice(0, lays.length);
    const ends = car("end");
    for (const [i, start] of car("start").entries()) {
      const shown = laid.filter((c) => c.at >= start.at && c.at <= ends[i]!.at && c.beats.some((b) => b.beat === "hit" || b.beat === "guard"));
      expect(shown, `carriage ${i + 1}`).toHaveLength(1);
      expect(ends[i]!.at - (shown[0]!.at + shown[0]!.dur), `after carriage ${i + 1}`).toBeLessThanOrEqual(100);
    }
  });

  // Regression (a stranger's first game, 2026-12-23): "An ordinary end of turn runs three to four seconds."
  it("has the lever's answer over in about two seconds with up to three carriages, each blow and each number seen before the next", () => {
    const table = heardIn(cues);
    for (const n of [1, 3]) {
      let s = fightStart(game, "a1_heelers" as FightKey);
      const hand = s.inner.screen.screen === "encounter" ? s.inner.screen.enc.piles.hand.map((h) => h.uid as unknown as number) : [];
      const cars = [...BR, ...HB].filter((uid) => hand.includes(uid)).slice(0, n);
      s = steps(s, [...cars.map((card, i) => layKey({ card, flatcar: i + 1 })), "endTurn:"]).state;
      const before = engine.observe(s), r = engine.step(s, "endTurn:" as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      const after = engine.observe(r.state);
      const { cues: laid, total } = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues: table, obs: after, before, timing: { level: "light", reach: () => 200 } }, "normal");
      expect(cars).toHaveLength(n);
      expect(total, `${n} carriages`).toBeLessThanOrEqual(2250);
      const shown = laid.filter((c) => c.beats.some((b) => b.beat === "hit" || b.beat === "guard")).map((c) => c.at);
      for (const [i, at] of shown.slice(1).entries()) expect(at - shown[i]!, `${n} carriages, number ${i + 2}`).toBeGreaterThanOrEqual(200);
    }
  });

  it("stamps the engine with each Heat the train tells and the caboose with each Drag, by its own number", () => {
    const s = fightStart(game, EXAMPLE.fight);
    const at = { view: engine.present(s), obs: engine.observe(s), before: null };
    const tell = (ev: string, n: number): Cue<LtEvent> => ({ t: "event", event: { e: "mech", by: TRAIN, ev, n }, within: [] });
    expect(cues.beats(tell("heat", 3), at)).toMatchObject([{ beat: "status", who: FIG.engine, glyph: "heat", delta: 3 }]);
    expect(cues.beats(tell("drag", 2), at)).toMatchObject([{ beat: "status", who: FIG.caboose, glyph: "drag", delta: 2 }]);
  });

  // The design's words of 2026-12-22: "A second pass in a turn plays at twice the speed, a third at twice that, and a
  // click ends it. Nothing the player must read is lost by it."
  it("goes past twice as fast the second time a carriage activates in a turn and four times the third, a press ending it, and never hurries the blow that wins", () => {
    const paces = (laid: readonly Laid<Shape>[]) => laid.filter((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "car").map((c) => c.beats.find((b) => b.beat === "pace"));
    const opened = steps(fightStart(game, EXAMPLE.fight), [layKey({ card: HB[0], flatcar: 1 }), layKey({ card: SHOVEL, flatcar: 2 }), "endTurn:"]);
    expect(paces(opened.laid).length).toBeGreaterThan(1);
    for (const p of paces(opened.laid)) expect(p).toEqual({ beat: "pace", rate: 1 });
    const wide = stepLaid(opened.state, "endTurn::wo");
    // Each carriage goes twice in place. The front one has activated once this turn already, the other sat the start out.
    expect(paces(wide.laid).slice(0, 4)).toEqual([{ beat: "pace", rate: 2, press: "ends" }, { beat: "pace", rate: 4, press: "ends" }, { beat: "pace", rate: 1 }, { beat: "pace", rate: 2, press: "ends" }]);
    // What comes after the pass, the foes' turn first, is at the player's own speed, whatever a press ended.
    const last = wide.laid.findLastIndex((c) => c.beats.some((b) => b.beat === "pace" && b.press === "ends"));
    const next = wide.laid.slice(last + 1).flatMap((c) => c.beats).find((b) => b.beat === "pace" || b.beat === "attack" || b.beat === "turn");
    expect(next).toEqual({ beat: "pace", rate: 1 });

    // The same pull at a foe with as much health as three of its blows.
    const weak = structuredClone(opened.state);
    const dealt = beats(wide.laid).flatMap((x) => (x.b.beat === "hit" && x.b.who !== FIG.hero ? [x.b.amount] : []));
    const enc = weak.inner.screen.screen === "encounter" ? weak.inner.screen.enc : null;
    enc!.enemies[0]!.hp = 1 + dealt[0]!;
    enc!.enemies[0]!.block = 0;
    const won = stepLaid(weak, "endTurn::wo");
    expect(paces(won.laid).at(-1)).toEqual({ beat: "pace", rate: 1 });
    // The burning train is held on the land it won on: the page has turned to the pay as the foe fell (slice.tsx), and no cut takes the land away.
    const held = first(won.laid, (b) => b.beat === "scenery" && b.cue === "won");
    expect(held.i).toBe(first(won.laid, (b) => b.beat === "defeat").i);
    expect(beats(won.laid).some((x) => x.b.beat === "cut")).toBe(false);
  });

  it("leaves a felled foe behind, at its weight, the win heard with his fall, and no cut after it", () => {
    const s = fightStart(game, EXAMPLE.fight);
    const low = structuredClone(s);
    if (low.inner.screen.screen === "encounter") low.inner.screen.enc.enemies[0]!.hp = 1;
    const gang = FIG.foe(gangOf(s));
    const { laid } = stepLaid(low, `play:${HB[0]}:${gang}`);
    const fell = first(laid, (b) => b.beat === "defeat");
    expect(fell.b).toEqual({ beat: "defeat", who: gang, how: "fall", weight: "medium" });
    expect(beats(laid).some((x) => x.b.beat === "cut")).toBe(false);
    const heardAt = (sound: string): readonly number[] => beats(laid).filter((x) => x.b.beat === "sound" && x.b.sound === sound).map((x) => x.i);
    expect(heardAt("case.closed")).toEqual([fell.i]);
    // Regression (the look at the wagon, 2026-12-23): the money was heard a second before it was there. The page says when (going.ts `PAID_HEARD`; touch.test.tsx).
    expect(heardAt("scrip.in")).toEqual([]);
  });

  it("couples each laid card from its carriage onto its carriage, in carriage order, before the first carriage activates", () => {
    const s = fightStart(game, EXAMPLE.fight);
    const { laid } = steps(s, [layKey({ card: SHOVEL, flatcar: 1 }), layKey({ card: HAMMER, flatcar: 2 }), "endTurn:"]);
    const on1 = first(laid, (b) => b.beat === "card" && b.uid === SHOVEL && b.from === ZONE.lay(1) && b.to === ZONE.car(1));
    const on2 = first(laid, (b) => b.beat === "card" && b.uid === HAMMER && b.from === ZONE.lay(2) && b.to === ZONE.car(2));
    const fire1 = first(laid, posed(FIG.car(1), "coal_shovel"));
    expect(on1.i).toBeLessThan(on2.i);
    expect(on2.i).toBeLessThan(fire1.i);
    // The light comes to the engine as the whistle blows, and the Hammer spends the Shovel's Heat for its shot.
    expect(first(laid, (b) => b.beat === "turn" && b.who === FIG.engine).i).toBeLessThan(on1.i);
    expect(first(laid, shoots(FIG.car(2))).i).toBeGreaterThan(fire1.i);
  });

  it("flies a marked card from the hand onto its carriage, and back on a lift", () => {
    const s = fightStart(game, EXAMPLE.fight);
    const marked = stepLaid(s, layKey({ card: HAMMER, flatcar: 3 }));
    expect(beats(marked.laid).map((x) => x.b)).toEqual([{ beat: "card", uid: HAMMER, from: ZONE.hand, to: ZONE.lay(3) }]);
    const lifted = stepLaid(marked.state, liftKey(HAMMER));
    expect(beats(lifted.laid).map((x) => x.b)).toEqual([{ beat: "card", uid: HAMMER, from: ZONE.lay(3), to: ZONE.hand }]);
  });

  it("gives Daisy the played card's pose, then her shot at the foe it strikes", () => {
    const s = fightStart(game, EXAMPLE.fight);
    const gang = FIG.foe(gangOf(s));
    const { laid } = stepLaid(s, `play:${HB[0]}:${gang}`);
    const start = laid.find((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "play")!;
    expect(start.beats).toMatchObject([{ beat: "pose", who: FIG.hero, pose: "headbutt" }, { beat: "scenery", who: gang }, { beat: "attack", who: FIG.hero, at: [gang], hits: 1, swing: "shot", weight: "medium" }]);
  });
});

// Regression (filmed, 2026-12-23): the new hand came in at the foot of the page while the train fired at its top.
describe("the new hand and the train's run", () => {
  it("come one after the other: the light sets out as the last card lies, and no carriage goes before that", () => {
    const { laid } = steps(fightStart(game, EXAMPLE.fight), [layKey({ card: HB[0], flatcar: 1 }), layKey({ card: BR[0], flatcar: 2 }), layKey({ card: BR[1], flatcar: 3 }), "endTurn:", "endTurn:"]);
    const dealt = laid.filter((c) => c.beats.some((b) => b.beat === "card" && b.to === "hand"));
    const lies = Math.max(...dealt.map((c) => c.at + c.dur));
    const then = laid.slice(laid.indexOf(dealt.at(-1)!));
    const at = (test: (b: Beat) => boolean): number => then[first(then, test).i]!.at;
    expect(dealt).toHaveLength(5);
    expect(lies).toBeLessThanOrEqual(dealt.at(-1)!.at + 150);
    expect(at((b) => b.beat === "scenery" && b.cue === "next")).toBe(lies);
    const train = at((b) => b.beat === "scenery" && b.cue === "pass");
    expect(train).toBeGreaterThanOrEqual(lies);
    // The wait is no longer than what the quicker deal saves, and a little.
    expect(train - dealt[0]!.at).toBeLessThanOrEqual(270);
  });
});

describe("the new hand with Motion off", () => {
  // Regression (a film, 2026-12-23): the hand, the chuff, the shot and its number were all there in one frame.
  it("is there for the eye to see before the train does anything", () => {
    const { state } = steps(fightStart(game, EXAMPLE.fight), [layKey({ card: HB[0], flatcar: 1 }), layKey({ card: BR[0], flatcar: 2 }), layKey({ card: BR[1], flatcar: 3 }), "endTurn:"]);
    const { laid } = stepLaid(state, "endTurn:", "off");
    const dealt = laid.filter((c) => c.beats.some((b) => b.beat === "card" && b.to === "hand"));
    const then = laid.slice(laid.indexOf(dealt.at(-1)!));
    const train = then[first(then, (b) => b.beat === "scenery" && b.cue === "pass").i]!.at;
    expect(dealt).toHaveLength(5);
    expect(train - dealt.at(-1)!.at).toBeGreaterThanOrEqual(150);
  });
});

describe("a carriage that burned up", () => {
  it("has its card fly from where it stood into the next hand, before the first card drawn, and never to the discard pile", () => {
    const s = structuredClone(steps(fightStart(game, EXAMPLE.fight), [layKey({ card: HB[0], flatcar: 1 }), layKey({ card: BR[0], flatcar: 2 }), "endTurn:"]).state);
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    (s.inner.screen.enc.mech![TRAIN] as unknown as TrainState).alight = { [HB[0]]: 1, [BR[0]]: 1 };
    const { state, laid } = stepLaid(s, "endTurn:");
    const flown = beats(laid).flatMap(({ i, b }) => (b.beat === "card" ? [{ i, uid: b.uid, from: b.from, to: b.to }] : []));
    const burnt = flown.filter((c) => c.uid === HB[0] || c.uid === BR[0]);
    expect(burnt.map(({ uid, from, to }) => [uid, from, to])).toEqual([[HB[0], ZONE.car(1), ZONE.hand], [BR[0], ZONE.car(2), ZONE.hand]]);
    const drawn = flown.find((c) => c.to === ZONE.hand && !burnt.includes(c))!;
    expect(burnt.at(-1)!.i).toBeLessThan(drawn.i);
    // Slowly enough to be seen, one behind the other.
    expect(laid[burnt[1]!.i]!.at - laid[burnt[0]!.i]!.at).toBeGreaterThanOrEqual(50);
    expect(state.inner.screen.screen === "encounter" && state.inner.screen.enc.piles.hand.slice(0, 2).map((h) => h.uid)).toEqual([HB[0], BR[0]]);
  });
});

describe("the cue table on the foes' turn", () => {
  it("aims a foe's hit that knocks the back carriage loose at that carriage, the carriage struck and its card gone to the discard pile; the next hit, with no carriage left, at Daisy", () => {
    // From turn 3 on one heeler snaps at Daisy and the other nips the rear car: a Brace laid on flatcar 1 is the rear car.
    const s = steps(fightStart(game, "a1_heelers" as FightKey), ["endTurn:", "endTurn:"]).state;
    const inHand = s.inner.screen.screen === "encounter" ? s.inner.screen.enc.piles.hand.map((h) => h.uid as unknown as number) : [];
    const brace = BR.find((uid) => inHand.includes(uid))!;
    const on = steps(s, [layKey({ card: brace, flatcar: 1 })]).state;
    const { laid, state } = stepLaid(on, "endTurn:");
    expect(engine.present(state).cars).toEqual({});
    const actsOf = (l: typeof laid) => l.filter((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "enemyAct");
    const swingOf = (c: (typeof laid)[number]) => c.beats.find((b): b is Extract<Beat, { beat: "attack" }> => b.beat === "attack")!;
    const acts = actsOf(laid);
    expect(acts).toHaveLength(2);
    const nip = acts.find((c) => (swingOf(c).at as readonly string[]).includes(FIG.car(1)))!;
    expect(swingOf(nip)).toMatchObject({ at: [FIG.car(1)], hits: 1, swing: "bite", weight: "medium" });
    expect(acts.filter((c) => c !== nip).map((c) => swingOf(c).at)).toEqual([[FIG.hero]]);
    expect(nip.beats[0]).toMatchObject({ beat: "turn" });
    // The turn after, the other one goes for the rear car, and there is none.
    expect(actsOf(stepLaid(state, "endTurn:").laid).map((c) => swingOf(c).at)).toEqual([[FIG.hero], [FIG.hero]]);
    const struck = first(laid, (b) => b.beat === "hit" && b.who === FIG.car(1));
    const gone = first(laid, (b) => b.beat === "card" && b.uid === brace && b.from === ZONE.car(1) && b.to === ZONE.discard);
    expect(struck.i).toBeGreaterThan(laid.indexOf(nip));
    expect(gone.i).toBeGreaterThanOrEqual(struck.i);
    const after = acts[acts.indexOf(nip) + 1];
    if (after !== undefined) expect(struck.i).toBeLessThan(laid.indexOf(after));
  });

  // Regression (looked at, 2026-12-23): the Company Town shells the engine and then a carriage. Its attack was aimed at the
  // carriage alone, so the engine was struck while the town still stood, and only then it drove on and fired.
  it("strikes the engine and then a carriage with one act of the Company Town: its drive ends with the first of its blows", () => {
    const opened = fightStart(game, "a2_town");
    const { laid } = steps(opened, [layKey({ card: BR[0], flatcar: 1 }), layKey({ card: HB[0], flatcar: 2 }), "endTurn:"]);
    const { i, b } = first(laid, (x) => x.beat === "attack" && x.who.startsWith("e"));
    const blows = beats(laid).filter((x) => x.b.beat === "hit" && (x.b.who === FIG.hero || x.b.who.startsWith("car:")));
    // A carriage takes 10 of a shell, and what is over goes on to Daisy.
    expect(blows.map((x) => (x.b as Extract<Beat, { beat: "hit" }>).who)).toEqual([FIG.hero, FIG.car(2), FIG.hero]);
    expect(b).toMatchObject({ at: [FIG.hero, FIG.car(2)], hits: 3 });
    expect(laid[i]!.at + laid[i]!.dur).toBe(laid[blows[0]!.i]!.at);
  });

  // Regression (filmed, 2026-12-25): with a Cow Pie on the train the first Slag Ladle's 7 came to nothing and was told as
  // nothing: the ladle tipped, no blow landed, and it stood tipped through her next pass.
  it("lands each blow a foe sets out on, one that comes to nothing too", () => {
    const opened = structuredClone(fightStart(game, "a2_slag"));
    Object.assign(opened.inner.run.deck[BR[0] as CardUid]!, { card: card("cow_pie"), tier: 1 });
    const { laid } = steps(opened, [layKey({ card: BR[0], flatcar: 1 }), "endTurn:"]);
    const told = beats(laid).flatMap(({ b }) => (b.beat === "attack" && b.who.startsWith("e") ? [`${b.who} at ${b.at.join()} ${b.hits}`] : b.beat === "hit" && b.who === FIG.hero ? [`${b.amount}${b.blocked ? " stopped" : ""}`] : []));
    expect(told).toEqual(["e1 at hero 1", "7 stopped", "e2 at hero 1", "9"]);
  });

  // Regression (a player's look, 2026-12-24): the train's run into the house was two things a page apart, a star on Daisy's
  // cab, and the house in pieces under the cowcatcher.
  it("lands what Daisy takes of running into the house on the house", () => {
    const opened = structuredClone(fightStart(game, "a2_town"));
    if (opened.inner.screen.screen !== "encounter") throw new Error("no fight");
    (opened.inner.screen.enc.enemies[0] as { hp: number }).hp = 281;
    Object.assign(opened.inner.run, { hp: 200, maxHp: 200 });
    const card = engine.legal(engine.observe(opened)).map((l) => String(l.key)).find((k) => k.startsWith("play:") && k.endsWith(":e1"))!;
    const { laid, state } = stepLaid(steps(opened, [card, "endTurn:"]).state, "endTurn:");
    expect(engine.present(state).inner.encounter?.enemies).toHaveLength(1);
    const { i, b } = first(laid, (x) => x.beat === "hit" && x.who === FIG.hero && x.on !== undefined);
    expect(b).toMatchObject({ on: "e2" });
    expect(first(laid, (x) => x.beat === "scenery" && x.cue === "rams").i).toBe(i - 1);
    // Whatever else hits her that turn lands on her.
    expect(beats(laid).filter((x) => x.b.beat === "hit" && x.b.on !== undefined)).toHaveLength(1);
  });
});

describe("health given back", () => {
  // Regression (a film, 2026-12-23): it sounded like a wound, after every fight and at every drink.
  it("has a sound of its own, wherever it is given", () => {
    const healed = (view: "board" | "encounter"): readonly string[] => {
      const at = { screen: { view, enemies: [] }, run: { gold: 0, hp: 49 } };
      const beats = heardIn(cues).beats({ t: "event", event: { e: "hp", unit: { unit: "player" }, delta: 26, after: 75, cause: "heal" } } as unknown as Cue<LtEvent>, { level: "full", before: { inner: at }, obs: { inner: at, seam: [] }, view: { inner: { encounter: null } } } as never) as readonly Beat[];
      return beats.flatMap((b) => (b.beat === "sound" ? [b.sound] : [audio.beat!(b) as string | null].flatMap((x) => x ?? [])));
    };
    expect([healed("board"), healed("encounter")]).toEqual([["mark.heals"], ["mark.heals"]]);
  });
});

describe("a foe's coming on", () => {
  // Regression (played, 2026-12-21): the Yard Bull slid in from the right, through the whole train, to his gate ahead of it.
  it("is from the end of the line it stands at: ahead from the left, beside or aboard from behind", () => {
    const from = (def: string) => (cues.beats({ t: "event", event: { e: "arrived", enemy: 1, def, hp: 10 } } as unknown as Cue<LtEvent>, {} as never) as readonly Beat[]).map((b) => (b.beat === "arrive" ? b.from : b.beat));
    expect(["yard_bull", "rail_gang", "tie_burner", "heeler", "rustler", "devil"].map((d) => [d, ...from(d)])).toEqual([["yard_bull", "left"], ["rail_gang", "left"], ["tie_burner", "left"], ["heeler", "right"], ["rustler", "right"], ["devil", "right"]]);
  });
});

// Regression (a player's look, 2026-12-23): the Rustler set out for his carriage 150 ms before his blow landed, so it never
// reached the engine, and his Strength was on him while he was still in the air.
describe("a foe who comes aboard", () => {
  const BOARDS_AT = Object.entries(ROOMS).filter(([, room]) => room.some((kind) => /"board"|"?board:/.test(JSON.stringify(game.content.enemies[kind as keyof typeof game.content.enemies]))));

  // Regression (seen on a film, 2026-12-23): with Motion off he stood aboard as his blow landed, and his boots were heard
  // 130 ms after his Strength, at the end of a way there that was not to be seen.
  it.each(["light", "off"] as const)("lands his blow as he goes, and is told no more of until he stands there (motion %s)", (level) => {
    const there = level === "off" ? { after: 0, leaps: 0 } : BOARDS;
    const seen = { blows: 0, strong: 0 };
    for (const [key] of BOARDS_AT) {
      // Three cards laid on the train, and turns ended.
      let { state: s } = steps(fightStart(game, key as FightKey), [HB[0], BR[0], BR[1]].map((card, i) => layKey({ card, flatcar: i + 1 }) as string));
      for (let turn = 0; turn < 4 && engine.observe(s).inner.screen.view === "encounter"; turn++) {
        const { state, laid } = stepLaid(s, engine.observe(s).inner.legal.map((l) => l.key as string).find((k) => k.startsWith("endTurn:"))!, level);
        s = state;
        const acts = laid.flatMap((c) => (c.cue.t === "event" ? [{ at: c.at, boots: c.beats.flatMap((b) => (b.beat === "sound" && b.sound === "wood.0" ? [c.at + (b.after ?? 0)] : [])), e: c.cue.event as { readonly e: string; readonly ev?: string; readonly about?: { readonly foe?: number }; readonly unit?: { readonly uid?: number } }, within: c.cue.within.at(-1) }] : []));
        for (const [n, { at, boots, e, within }] of acts.entries()) {
          if (e.ev !== "board") continue;
          const rest = acts.slice(n + 1).filter((x) => x.within === within);
          const blows = rest.filter((x) => ["hit", "soak", "through"].includes(x.e.e));
          const strong = rest.find((x) => x.e.e === "status" && x.e.unit?.uid === e.about?.foe);
          if (blows.length > 0) {
            seen.blows++;
            expect(blows[0]!.at, `${key}: his blow`).toBe(at);
          }
          const lands = blows.length === 0 ? at + there.leaps : blows.at(-1)!.at + there.after;
          expect(blows.length === 0 ? boots : blows.at(-1)!.boots, `${key}: his boots`).toEqual([lands]);
          if (strong === undefined) continue;
          seen.strong++;
          expect(strong.at, `${key}: his Strength`).toBeGreaterThanOrEqual(lands);
        }
      }
    }
    expect(seen.blows).toBeGreaterThan(3);
    expect(seen.strong).toBeGreaterThan(3);
  });
});
