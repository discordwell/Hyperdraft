// The motion unit's tests (the T7 architect's plan, unit "motion"): what delve's cue table makes of a step's log, laid
// out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts), as the stage and the overlay receive it.
// Real Works are played on LN109's starter (round 9, 2026-12-11: plain hits and guards, a Drystone Wall and a
// Lampstone), with a reward card added to its deck where a test needs one.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, foldEvents, gameForRun, newRun, observe, playerEvents, playerView, seed, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import type { Laid as LaidCue } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { cueTiming } from "../../../../packages/shell/src/stage/timing.ts";
import { edit } from "../../test/helpers/course-fixture.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { COURSE } from "../../mechanics/types.ts";
import { cues } from "../beats.tsx";
import { FALLS_AGAIN, FALLS_IN, FELLED, ROLLS_INTO, RUNS_OUT, WREN_FALLS, CRACKS_OPEN, gapesAfter, COMES, KING_COMES, KING_NOTCH, ROW_LANDS } from "../foe-looks.ts";
import { bodyOf } from "../blow-sounds.ts";
import { planOf } from "../plan.ts";
import type { DelveEvent, DelveObs, DelveView, Laid, RowEvent, Shape } from "../shape.tsx";
import { HERO, HERO_OUT, ROW_BLOCK, ZONE, foeFigure } from "../shape.tsx";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { intoFirstFight } from "./first-fight.tsx";

const GAP_MOVES: readonly string[] = [RUNS_OUT, FALLS_IN, FALLS_AGAIN];

const STATUSES = statusTableOf(game);

/** The contract's fold (shape.tsx `DelveView`): a row event sets the row, a course fire counts, the rest folds into the pack's view. */
function fold(v: DelveView, e: DelveEvent): DelveView {
  if (e.e === "row") return { ...v, row: e.row };
  if (e.e === "walk" || e.e === "left") return v;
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

/** What is seen of a cue: its beats without the sounds, which have tests of their own ("what a fight's beats are heard as"). */
const seen = (beats: readonly Beat[]): readonly Beat[] => beats.filter((b) => b.beat !== "sound");
/** What is seen of the cue for `event` in a log made by hand. */
function beatsAt(log: Log<DelveEvent>, event: DelveEvent, view: DelveView, obs: Observation | null): readonly Beat[] {
  return seen(allAt(log, event, view, obs));
}
const heardAt = (log: Log<DelveEvent>, event: DelveEvent, view: DelveView): readonly string[] => allAt(log, event, view, null).flatMap((b) => (b.beat === "sound" ? [b.sound] : []));
function allAt(log: Log<DelveEvent>, event: DelveEvent, view: DelveView, obs: Observation | null): readonly Beat[] {
  const cue = cuesOf(log).find((c): c is Extract<Cue<DelveEvent>, { readonly t: "event" }> => c.t === "event" && c.event === event);
  if (cue === undefined) throw new Error("no cue for the event");
  return cues.beats(cue, { view, obs: obs === null ? null : obsOf(obs) });
}

const endTurn = (...children: DelveEvent[]): Block<DelveEvent> => ({ block: "endTurn", label: "", children });
const mech = (ev: string, n = 1, about?: { readonly card: number; readonly block: number }): DelveEvent => ({ e: "mech", by: COURSE, ev, n, ...(about !== undefined && { about }) }) as unknown as DelveEvent;

type Work = { readonly from: DelveView; readonly shown: Log<DelveEvent>; readonly after: Observation; readonly row: readonly Laid[] };

/**
 * A new run on Wolves at the Door played Work by Work: each call lays the cards named, left to right from block 0, out
 * of the hand as it stands, and Works the row. The deck is LN109's starter with `extra` added (its first hand: a
 * Drystone Wall, a Lampstone, two Braces, two Picks; with Struck Lode added, Struck Lode in place of a Pick). A1 r2
 * (2026-12-12): the run opens on its first choice and enters its first fight from the map, which keys the fight's
 * draws by its row, so the seeds were found again with the same hands, draws and wolves' moves (seed 1 before; with
 * Struck Lode, seed 1 too).
 */
const FIGHT_SEED: Readonly<Record<string, number>> = { "": 2734, lode: 137948 };

function fight(extra: readonly KindKey[] = [], health?: number): (names: readonly string[]) => Work {
  const tier = game.content.tuning.starterTier ?? 0;
  const deck = extra.length === 0 ? {} : { deck: [...game.content.starterDeck, ...extra.map(kindId)].map((card) => ({ card, upgraded: false, tier })) };
  const at = FIGHT_SEED[extra.join("+")];
  if (at === undefined) throw new Error(`no seed found for the starter with ${extra.join(" and ")}`);
  const fresh: GameState = newRun(game, { seed: seed(at), difficulty: "regular", profile: NEW_PROFILE, ...deck });
  const g = gameForRun(game, fresh.run);
  // The run's first choice left (LN122): its first fight is the cold open.
  const entered: GameState = intoFirstFight(g, fresh);
  let s: GameState = health === undefined ? entered : { ...entered, run: { ...entered.run, hp: health } };
  return (names) => {
    const o = observe(g, s);
    if (o.screen.view !== "encounter") throw new Error("the fight is over");
    const hand = [...o.screen.hand];
    const row: Laid[] = names.map((name, at) => {
      const i = hand.findIndex((h) => h.name === name);
      if (i < 0) throw new Error(`no ${name} in the hand`);
      return { uid: hand.splice(i, 1)[0]!.uid, at };
    });
    const r = step(g, s, { t: "endTurn", payload: payloadOf(row) });
    if (!r.ok) throw new Error(`the row was refused: ${JSON.stringify(r.rejected)}`);
    const after = observe(g, r.state);
    const shown: Log<DelveEvent> = [...(playerEvents(r.events, o, after) as readonly EventBlock[] as Log<GameEvent>), rowBlock({ e: "row", row: [], card: null, from: null, to: null })];
    const from: DelveView = { inner: playerView(s), row, fired: 0 };
    s = r.state;
    return { from, shown, after, row };
  };
}

/** The first Work of a new run of the starter on Wolves at the Fold. */
const firstWork = (names: readonly string[]): Work => fight()(names);

/** The cues of a laid Work at which Wren goes down for good. */
const wrenFallsIn = (laid: readonly LaidCue<Shape>[]) => laid.filter((c) => beatsOf(c, "own").some((b) => b.move === WREN_FALLS));

/** The course's moments of a laid Work in order: a fire by its card and block (`fired 7@0`), any other by its name. */
function courseMoments(laid: readonly LaidCue<Shape>[]): { readonly name: string; readonly c: LaidCue<Shape> }[] {
  return laid.flatMap((c) => {
    const e = eventOf(c);
    if (e?.e !== "mech" || e.by !== COURSE) return [];
    return [{ name: e.ev === "fired" ? `fired ${e.about?.card}@${e.about?.block}` : e.ev, c }];
  });
}

describe("delve's cue table", () => {
  it("flies a laid card from the hand to its block, and a lifted one back", () => {
    const lay: RowEvent = { e: "row", row: [{ uid: 7, at: 2 }], card: 7, from: ZONE.hand, to: ZONE.block(2) };
    const lift: RowEvent = { e: "row", row: [], card: 7, from: ZONE.block(2), to: ZONE.hand };
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 };
    expect(beatsAt([rowBlock(lay)], lay, view, null)).toEqual([{ beat: "card", uid: 7, from: "hand", to: "block:2" }]);
    expect(beatsAt([rowBlock(lift)], lift, view, null)).toEqual([{ beat: "card", uid: 7, from: "block:2", to: "hand" }]);
  });

  // Regression (a film of a lost run, 2026-12-23): the blow that took her last health threw her as any blow does, she got up
  // from it, walked home and stood there with no health until the page came.
  it.each(["light", "lively"] as const)("throws her down with the blow that takes her last health, and turns the page after a beat of quiet (motion %s)", (level) => {
    const w = fight([], 1)(["Brace", "Pick"]);
    expect(w.after.screen).toMatchObject({ view: "over", result: "lost" });
    const laid = layOut(w.from, w.shown, w.after, level), falls = wrenFallsIn(laid);
    expect(falls).toHaveLength(1);
    expect(falls[0]!.beats).toContainEqual(expect.objectContaining({ beat: "hit", who: HERO }));
    const turns = laid.find((c) => c.at >= falls[0]!.at && beatsOf(c, "cut").length > 0)!;
    expect(turns.at - falls[0]!.at).toBeGreaterThanOrEqual(1500);
    expect(turns.at - falls[0]!.at).toBeLessThanOrEqual(2600);
    // Her plate says so as the blow lands.
    expect(laid.filter((c) => { const e = eventOf(c); return e?.e === "hp" && e.unit.unit === "player" && e.after === 0; }).map((c) => c.at)).toEqual([falls[0]!.at]);
    // Her fall is the last thing heard before it.
    const after = laid.filter((c) => c.at > falls[0]!.at && c.at < turns.at).flatMap((c) => beatsOf(c, "sound"));
    expect(after).toEqual([]);
  });

  it("throws her down for no blow she lives through, and with motion off for none", () => {
    const w = firstWork(["Brace", "Pick"]), lost = fight([], 1)(["Brace", "Pick"]);
    expect(wrenFallsIn(layOut(w.from, w.shown, w.after))).toEqual([]);
    expect(wrenFallsIn(layOut(lost.from, lost.shown, lost.after, "off"))).toEqual([]);
  });

  // The client template set an attack on its hit's own cue, so the stage struck at once and never wound up (the motion
  // unit, 2026-12-09). Each attack now starts on an earlier cue, and the replay holds it until its first blow lands.
  it.each(["off", "light", "lively"] as const)("winds Wren up on her fire's cue and lands the blow on the hit's, and a snap the same way (motion %s)", (level) => {
    const w = firstWork(["Brace", "Pick"]);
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

    // The wolf struck bites back: its attack on the snap's cue, its blow on Wren's hit after it. It finds her out in her
    // row, and the number rises from there (2026-12-22: it rose over her plate, at home).
    const her = level === "off" ? HERO : HERO_OUT;
    const snapAt = work.findIndex((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "snapped");
    expect(snapAt).toBeGreaterThan(blowAt);
    expect(beatsOf(work[snapAt]!, "attack")).toEqual([{ beat: "attack", who: wren.at[0], at: [her], hits: 1, swing: "bite", weight: "medium" }]);
    const bitAt = work.findIndex((c, i) => i > snapAt && beatsOf(c, "hit").some((b) => b.who === her));
    expect(work[bitAt]!.at).toBeGreaterThanOrEqual(work[snapAt]!.at);
  });

  it("lights each block as it fires, and flies the laid cards that do not stand from their blocks", () => {
    const w = firstWork(["Drystone Wall", "Pick"]);
    const laid = layOut(w.from, w.shown, w.after);
    const fires = laid.filter((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "fired");
    expect(fires.length).toBe(2);
    for (const c of fires) expect(beatsOf(c, "hold")[0]?.ms).toBeGreaterThan(0);

    const [wall, pick] = w.row;
    const flights = laid.filter((c) => inBlock(c, "endTurn")).flatMap((c) => beatsOf(c, "card"));
    expect(flights.filter((b) => b.uid === wall!.uid)).toEqual([]);
    expect(flights.filter((b) => b.uid === pick!.uid)).toMatchObject([{ beat: "card", uid: pick!.uid, from: "block:1", to: "discard" }]);
    const rest = flights.filter((b) => b.uid !== pick!.uid && b.from === "hand");
    expect(rest.length).toBeGreaterThan(0);
    for (const b of rest) expect(b.to).toBe("discard");
  });

  // T7 r1 fixer, 2026-12-09 (the verifier's finding 5): every fire held the replay 280 ms before Wren's wind-up of 100,
  // so a fire that strikes took the hold's time and not the blow's, and a Work took 4.3 s to watch at the median. A
  // fire that strikes now lasts as long as Wren's wind-up, at every motion level. Her act (BRIEF 5.99, 2026-12-22) is her
  // way there and her wind-up in one, so a fire holds as long as that and no longer: a third of a second at most.
  it("holds a fire that strikes no longer than Wren's act takes to land it", () => {
    const w = firstWork(["Brace", "Pick"]);
    for (const level of ["off", "light", "lively"] as const) {
      const laid = layOut(w.from, w.shown, w.after, level);
      const strikes = laid.filter((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "fired" && beatsOf(c, "attack").some((b) => b.who === HERO));
      expect(strikes.length, level).toBeGreaterThan(0);
      for (const c of strikes) {
        const act = planOf(c.beats[0]!);
        expect(c.dur, level).toBe(level === "off" ? cueTiming(beatsOf(c, "attack"), { level, reach: () => 0 }).dur : act?.lead);
        expect(c.dur, level).toBeLessThanOrEqual(330);
      }
    }
  });

  it("gives each foe's act its attack before its blows, and a step into the light to an act that only rises", () => {
    const w = firstWork(["Brace", "Pick"]);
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

  // 2026-12-22: the rock struck its wall with no hit in the log, so the wall lost its health as the rock was still coming.
  it("a Fieldstone that rolls into a wall lands its one blow, and then the wall gives", () => {
    const f = foeFight([{ key: "pebble", move: "Roll" }], [null, null, null, "wall"], { meadow: true });
    const o = observe(game, f.s);
    const r = step(game, f.s, { t: "endTurn", payload: f.payload });
    if (!r.ok) throw new Error("the row was refused");
    const after = observe(game, r.state);
    const row: Laid[] = f.payload.split(",").map((x) => ({ uid: Number(x.split("@")[0]) as Laid["uid"], at: Number(x.split("@")[1]) }));
    const laid = layOut({ inner: playerView(f.s), row, fired: 0 }, playerEvents(r.events, o, after) as readonly EventBlock[] as Log<DelveEvent>, after);
    const rock = foeFigure(f.foes[0]!);
    // It rolls to the wall and strikes nobody else: its own move, and no attack on Wren.
    const rolls = laid.find((c) => beatsOf(c, "own").some((b) => b.who === rock && b.move === ROLLS_INTO))!;
    expect(laid.flatMap((c) => beatsOf(c, "attack")).filter((b) => b.who === rock)).toEqual([]);
    const hit = laid.find((c) => beatsOf(c, "hit").some((b) => b.who === HERO))!;
    expect(beatsOf(hit, "hit")).toMatchObject([{ who: HERO, blocked: true }]);
    const gives = laid.find((c) => (eventOf(c) as { ev?: string } | null)?.ev === "walled")!;
    expect([rolls.at + rolls.dur <= hit.at, laid.indexOf(hit) < laid.indexOf(gives)]).toEqual([true, true]);
    // Seen in the strips of a Work, 2026-12-23: it cracked 314 ms after the blow it was cracked by.
    expect(gives.at).toBe(hit.at);
  });

  // Regression, 2026-12-24: over a burnt bridge each foe ran at her and stood beside her for the rest of the fight, since no blow of his ever landed to send him home.
  // Since his fall is drawn, one who goes on his feet strikes at nobody: he runs out over it and goes down, once for each blow. A boss's still ends on her.
  it("ends each blow that falls into a burnt block's gap, with no number on her", () => {
    const f = foeFight([{ key: "tender2" }, { key: "crawler" }, { key: "badger" }], [null, null, null, "bridge"], { meadow: true });
    const o = observe(game, f.s), r = step(game, f.s, { t: "endTurn", payload: f.payload });
    if (!r.ok) throw new Error("the row was refused");
    const after = observe(game, r.state);
    const laid = layOut({ inner: playerView(f.s), row: [], fired: 0 }, playerEvents(r.events, o, after) as readonly EventBlock[] as Log<DelveEvent>, after);
    const attacks = laid.flatMap((c) => beatsOf(c, "attack")).filter((b) => b.at.includes(HERO)), hits = laid.flatMap((c) => beatsOf(c, "hit")).filter((b) => b.who === HERO);
    const fell = laid.flatMap((c) => (eventOf(c) as { ev?: string } | null)?.ev === "bridged" ? [(eventOf(c) as { about: { foe: number } }).about.foe] : []), boss = f.foes[2]!, walk = f.foes.slice(0, 2);
    expect(walk.map((uid) => laid.flatMap((c) => beatsOf(c, "own")).filter((b) => b.who === foeFigure(uid) && GAP_MOVES.includes(b.move)).map((b) => b.move)))
      .toEqual(walk.map((uid) => [RUNS_OUT, ...fell.filter((x) => x === uid).map((_, i) => (i === 0 ? FALLS_IN : FALLS_AGAIN))]));
    expect(attacks.map((b) => b.who)).toEqual([foeFigure(boss)]);
    expect(hits.map((b) => [b.amount, b.blocked])).toEqual(Array.from({ length: attacks.reduce((n, b) => n + b.hits, 0) }, () => [0, false]));
  });

  // 2026-12-24 (Throw It a Bone): the same, for a blow that lands on another foe: nothing of it is hers, and each ends on whom it strikes.
  it("a foe she threw a bone strikes the front foe, hit for hit, in his turn and as he snaps", () => {
    for (const [row, opens] of [[[null, null], "Tear"], [["sledge"], "Howl"]] as const) {
      const f = foeFight([{ key: "noonman", hp: 400, full: 400 }, { key: "wolf", hp: 400, full: 400, move: opens }], row, { meadow: true });
      const s = edit(f.s, (es) => void Object.assign(es.enc.mech!["noise"]!, { bone: 1, came: [{ uid: f.foes[1], level: 1 }] }), game), [front, wolf] = f.foes.map(foeFigure);
      const o = observe(game, s), r = step(game, s, { t: "endTurn", payload: f.payload });
      if (!r.ok) throw new Error("the row was refused");
      const after = observe(game, r.state), laid = layOut({ inner: playerView(s), row: [], fired: 0 }, playerEvents(r.events, o, after) as readonly EventBlock[] as Log<DelveEvent>, after);
      const his = laid.flatMap((c) => beatsOf(c, "attack")).filter((b) => b.who === wolf && b.hits > 0), hers = laid.flatMap((c) => beatsOf(c, "attack")).filter((b) => b.who === HERO);
      expect(his.map((b) => [b.at, b.hits]), opens).toEqual([[[front], opens === "Tear" ? 2 : 1]]);
      // Hers are the Sledgehammer's two, and his is none of them.
      expect(hers.map((b) => b.hits), opens).toEqual(opens === "Tear" ? [] : [2]);
      expect(laid.flatMap((c) => beatsOf(c, "hit")).filter((b) => b.who === front).length, opens).toBe(2);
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
    expect(beatsAt([endTurn(guarded)], guarded, view, null)).toEqual([{ beat: "hit", who: HERO, amount: 5, blocked: false, by: null, held: 3 }]);
    expect(beatsAt([endTurn(both)], both, view, null)).toEqual([{ beat: "hit", who: HERO, amount: 8, blocked: true, by: null, held: 3 }]);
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

  // T7 r4 fixer, 2026-12-09 (looker-first-timer F3): the reward cut the fight away while its last foe stood at 0
  // health, and the page held its last fall 900 ms. Since harness unit HI the shell's cut waits for every falling
  // figure, and the page's own hold went (LN49; T7 r9, the motion unit, 2026-12-11).
  it("holds no fall of its own: the shell's cut waits for the last foe's fall", () => {
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 };
    const first: DelveEvent = { e: "defeated", enemy: 1 as never, how: "killed" };
    const last: DelveEvent = { e: "defeated", enemy: 2 as never, how: "killed" };
    const log = [endTurn(first, last)];
    const reward = { run: {}, screen: { view: "reward", choice: { choice: "card", options: [], take: null } }, legal: [] } as unknown as Observation;
    expect(beatsAt(log, last, view, reward).filter((b) => b.beat !== "own" || b.ms > 0)).toEqual([{ beat: "defeat", who: foeFigure(2), how: "fall", weight: "medium" }]);
    expect(beatsAt(log, first, view, reward).filter((b) => b.beat !== "own" || b.ms > 0)).toEqual([{ beat: "defeat", who: foeFigure(1), how: "fall", weight: "medium" }]);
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
    // A thing beside the course stands on no block Wren could walk from: what it strikes is thrown, the front foe too
    // (T7 r9, ask T4-beside).
    const beside: DelveEvent = { e: "mech", by: COURSE, ev: "fired", n: 1, about: { card: 9 as never, block: -1 } };
    expect(beatsAt([endTurn(beside, hitOn(1))], beside, view, null).find((b) => b.beat === "attack")).toMatchObject({ who: HERO, at: [foeFigure(1)], swing: "throw" });
  });

  // 2026-12-23, as asked: "Each a step higher and 1 dB louder; the last deep, with dust off all blocks". Every block was struck at one pitch.
  it("strikes each block of a row higher and a decibel louder than the one before, and the last one deep, with dust", () => {
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 };
    const on = (block: number, ev = "fired"): DelveEvent => ({ e: "mech", by: COURSE, ev, n: 0, about: { card: 9 as never, block } });
    const all = (...work: DelveEvent[]) => work.map((e) => allAt([endTurn(...work)], e, view, null));
    const struck = (beats: readonly Beat[]) => beats.flatMap((b) => (b.beat === "sound" && b.sound === "fire.wood" ? [{ rate: b.rate ?? 1, gain: b.gain ?? 0 }] : []));
    const dusty = (beats: readonly Beat[]) => beats.some((b) => b.beat === "own" && b.move === ROW_LANDS), deep = (beats: readonly Beat[]) => beats.some((b) => b.beat === "sound" && b.sound === "blow.deep");

    // Four walls and two Picks.
    const six = all(...[0, 1, 2, 3, 4, 5].map((n) => on(n))), rates = six.map((b) => struck(b)[0]!.rate);
    // The last is struck an octave down, so it lasts twice as long: it is asked for softer and heard as the fullest (loudness.test.tsx).
    expect(six.map((b) => struck(b)[0]!.gain)).toEqual([0, 1, 2, 3, 4, 1.5]);
    for (let n = 1; n < 5; n++) expect(rates[n]).toBeGreaterThan(rates[n - 1]!);
    expect(rates[5]).toBeLessThan(1);
    expect([six.map(deep), six.map(dusty)]).toEqual([[false, false, false, false, false, true], [false, false, false, false, false, true]]);

    // One block is struck as ever, twice over too, and a thing beside the course is no part of the row.
    for (const work of [[on(3)], [on(3), on(3)], [on(-1), on(3)]]) for (const b of all(...work)) expect([struck(b), deep(b), dusty(b)]).toEqual([[{ rate: 1, gain: 0 }], false, false]);
    // A block that fires again stays on its step, and what a card does after the Work is the last of it.
    expect(all(on(0), on(1), on(1), on(2), on(0, "acted")).map((b) => struck(b)[0]!.gain)).toEqual([0, 1, 1, 2, 0]);
    expect(all(on(0), on(1), on(0, "acted")).map(deep)).toEqual([false, false, true]);
    // Past the eighth it climbs no more.
    const ten = all(...Array.from({ length: 11 }, (_, n) => on(n))).map((b) => struck(b)[0]!);
    expect([ten[8], ten[9]]).toEqual([ten[7], ten[7]]);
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

  // Seen in the strips of a kill, 2026-12-23: the wolf stood up again from the blow that felled it, and 440 ms after that
  // blow, as its fall was told, it lay there from one frame to the next.
  it("throws a foe down as the blow that fells it lands, and hears it meet the ground once", () => {
    const foe = { uid: 1, hp: 4, block: 0, statuses: {} }, view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [foe] } }, row: [], fired: 0 } as unknown as DelveView;
    const hit: DelveEvent = { e: "hit", target: { unit: "enemy", uid: 1 as never }, amount: 5, attack: true, absorbed: 0 }, fell = { e: "defeated", enemy: 1, how: "killed" } as unknown as DelveEvent;
    const down = { beat: "own", move: FELLED, who: foeFigure(1), ms: 0 }, falls = { beat: "defeat", who: foeFigure(1), how: "fall", weight: "medium" };
    const killed = [endTurn(mech("fired"), hit, fell)], sounds = (event: DelveEvent, log: Log<DelveEvent>) => heardAt(log, event, view).filter((s) => s === "foe.fall").length;
    expect(beatsAt(killed, hit, view, null)).toContainEqual(down);
    expect(beatsAt(killed, fell, view, null)).toEqual([falls]);
    // The shell lays a fall with the blow it is from, on a stage that runs it longer for that (stage/timeline.ts `withItsBlow`): this one has fallen by then, and falls once.
    const laid = layoutReplay<Shape>(view, { shown: killed, panels: [] }, { engine: { fold: (v) => v }, cues, obs: null, timing: { level: "light", reach: () => 0, going: (_who, _how, kill) => (kill === null ? 500 : 900) } }, "normal").cues;
    expect(laid.filter((c) => beatsOf(c, "defeat").length > 0).map(eventOf)).toEqual([fell]);
    expect([sounds(hit, killed), sounds(fell, killed)]).toEqual([1, 0]);
    // One whom no blow of hers fells goes down as its fall is told, and one that stands does not.
    const alone = [endTurn(mech("fired"), fell)];
    expect(beatsAt(alone, fell, view, null)).toEqual([falls, down]);
    expect(sounds(fell, alone)).toBe(1);
    expect(beatsAt([endTurn(mech("fired"), hit)], hit, view, null)).not.toContainEqual(down);
  });

  // 2026-12-23, found in The King's fight: his Cracks took 748 of him at once, and then the last of him, and nothing was seen or heard of either.
  it("opens a foe's Cracks as its turn starts: one number for all they take, heard, then its health, then its blow or its fall", () => {
    const foes = [{ uid: 1, hp: 30, block: 5, statuses: {} }], view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: foes } }, row: [], fired: 0 } as unknown as DelveView, who = foeFigure(1);
    const took = (delta: number): DelveEvent => ({ e: "hp", unit: { unit: "enemy", uid: 1 as never }, delta, after: 30 + delta, cause: "bleeding" });
    const guard: DelveEvent = { e: "block", unit: { unit: "enemy", uid: 1 as never }, delta: -5, after: 0 }, first = took(-9), second = took(-6);
    const strikes: DelveEvent = { e: "hit", target: { unit: "player" }, amount: 7, attack: true, absorbed: 0 }, fell = { e: "defeated", enemy: 1, how: "killed" } as unknown as DelveEvent;
    const act = (...children: DelveEvent[]): Log<DelveEvent> => [{ block: "enemyTurn", label: "", children: [{ block: "enemyAct", label: "", children }] }];
    const cuesIn = (log: Log<DelveEvent>, level: MotionLevel) => {
      const laid = layoutReplay<Shape>(view, { shown: log, panels: [] }, { engine: { fold: (v) => v }, cues, obs: null, timing: { level, reach: () => 0 } }, "normal").cues;
      return { at: (e: DelveEvent) => laid.find((c) => eventOf(c) === e)!, opens: laid.find((c) => c.cue.t === "block" && c.cue.edge === "start" && c.cue.block.block === "enemyAct")! };
    };
    const alive = cuesIn(act(guard, first, second, strikes), "light"), gapes = gapesAfter(15);
    expect(seen(alive.opens.beats)).toEqual([{ beat: "turn", who }, expect.objectContaining({ beat: "own", move: CRACKS_OPEN, who, n: 15 }), { beat: "hit", who, amount: 15, blocked: false, by: null, after: gapes }]);
    expect(alive.opens.beats).toContainEqual(expect.objectContaining({ beat: "sound", sound: "course.broke", after: gapes }));
    // Its health falls once the number is out, and it winds up only then.
    expect(alive.at(first).at).toBeGreaterThan(alive.opens.at + gapes);
    expect(beatsOf(alive.at(first), "attack")).toEqual([expect.objectContaining({ who, at: [HERO], hits: 1 })]);
    expect(seen(alive.at(second).beats)).toEqual([]);
    expect(alive.at(strikes).at).toBeGreaterThan(alive.at(first).at);
    // One that falls to them goes down with the last of its health, and strikes nobody.
    const dead = cuesIn(act(first, fell), "light");
    expect(dead.at(first).beats).toContainEqual({ beat: "own", move: FELLED, who, ms: 0 });
    expect([...dead.opens.beats, ...dead.at(first).beats].some((b) => b.beat === "attack")).toBe(false);
    expect(seen(dead.at(fell).beats)).toEqual([{ beat: "defeat", who, how: "fall", weight: "medium" }]);
    // With motion off the number stands to be read, and nothing runs.
    expect(seen(cuesIn(act(first, strikes), "off").opens.beats)).toEqual([{ beat: "turn", who }, { beat: "hit", who, amount: 9, blocked: false, by: null }]);
  });

  // Regression, 2026-12-23: each man who fled as The King fell dropped what he carried, and at each The King was heard to call.
  it("has nobody act for what a man drops as he flees from The King's fall", () => {
    const view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [] } }, row: [], fired: 0 } as unknown as DelveView;
    const gone = (enemy: number, how: string) => ({ e: "defeated", enemy, how }) as unknown as DelveEvent;
    const drops = { e: "mech", by: COURSE, ev: "sign", n: 1, told: "The block Hall Miner carried is yours again next turn.", about: { foe: 1, own: { kind: "gives", foe: 1, on: { foe: 1 } } } } as unknown as DelveEvent;
    const log: Log<DelveEvent> = [{ block: "enemyTurn", label: "", children: [{ block: "enemyAct", label: "The King", children: [gone(3, "killed"), gone(1, "fled"), drops] }] }];
    const laid = layoutReplay<Shape>(view, { shown: log, panels: [] }, { engine: { fold: (v) => v }, cues, obs: null, timing: { level: "lively", reach: () => 0 } }, "normal").cues;
    expect(laid.find((c) => eventOf(c) === drops)!.beats.filter((b) => b.beat === "attack" || b.beat === "own")).toEqual([]);
  });

  // 2026-12-23, as asked: "It opens, he stands in it, his name, then his words. That is his entrance, and no slide."
  it("brings The King in by his own gate, and the fight's first stamp waits until he stands; a press goes on to that", () => {
    const view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [] } }, row: [], fired: 0 } as unknown as DelveView, who = foeFigure(3);
    const comes = { e: "arrived", enemy: 3, def: "delve_stowe", name: "The King", hp: 980, cast: null, from: null } as unknown as DelveEvent, stamp: DelveEvent = { e: "status", unit: { unit: "enemy", uid: 3 as never }, status: "rise" as never, delta: 1, after: 1 };
    const log: Log<DelveEvent> = [{ block: "encounterStart", label: "", children: [comes, stamp] }];
    const at = (level: MotionLevel) => {
      const laid = layoutReplay<Shape>(view, { shown: log, panels: [] }, { engine: { fold: (v) => v }, cues, obs: null, timing: { level, reach: () => 0 } }, "normal").cues;
      return (e: DelveEvent) => laid.find((c) => eventOf(c) === e)!;
    };
    expect(seen(at("light")(comes).beats)).toEqual([{ beat: "arrive", who, from: "right", by: { pose: KING_COMES, ms: COMES.ms } }, { beat: "own", move: KING_COMES, who, ms: 0 }, { beat: "hold", ms: COMES.ms, press: "ends" }]);
    expect(at("light")(stamp).at - at("light")(comes).at).toBeGreaterThanOrEqual(COMES.home);
    expect(seen(at("off")(comes).beats)).toEqual([{ beat: "arrive", who, from: "right" }]);
  });

  // 2026-12-24, as asked: a boss comes in with "each its own kind before the common arrival, under half a second". Five of them
  // came in with one and the same sound. Regression: the eight treads of The King's house were all heard at once.
  it("has every boss come in with a sound of his own, and The King's house tread by tread", () => {
    const view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [] } }, row: [], fired: 0 } as unknown as DelveView;
    const bosses = Object.entries(game.content.enemies).filter(([, e]) => e.role === "boss").map(([id]) => id);
    const sounds = bosses.map((def) => {
      const comes = { e: "arrived", enemy: 3, def, name: "", hp: 100, cast: null, from: null } as unknown as DelveEvent, obs = { foes: [{ uid: 3, enemy: def }], inner: { screen: { view: "encounter", enemies: [] } } } as unknown as DelveObs;
      const laid = layoutReplay<Shape>(view, { shown: [{ block: "encounterStart", label: "", children: [comes] }], panels: [] }, { engine: { fold: (v) => v }, cues, obs, timing: { level: "light", reach: () => 0 } }, "normal").cues;
      return laid.flatMap((c) => c.beats).flatMap((b) => (b.beat === "sound" ? [b] : []));
    });
    const own = sounds.map((all) => all.filter((b) => (b.after ?? 0) < 500).map((b) => `${b.sound} ${b.rate ?? 1}`).join(", "));
    // The King in gold comes by the King's own gate.
    expect(new Set(own.filter((_, i) => bosses[i] !== "delve_kinggold")).size, own.join("\n")).toBe(bosses.length - 1);
    for (const [i, all] of sounds.entries()) expect(all.filter((b) => b.sound === "foe.arrive.boss"), bosses[i]).toHaveLength(1);
    const treads = sounds[bosses.indexOf("delve_kinghouse")]!.filter((b) => b.sound === "blow.deep").map((b) => b.after ?? 0);
    expect(Math.min(...treads.slice(1).map((t, i) => t - treads[i]!))).toBeGreaterThan(200);
  });

  // 2026-12-23, as asked: "whoever comes at a notch comes AT the notch: the crack in the bar is heard as it is passed, and the one it calls is seen to answer it".
  it("breaks a notch of The King's bar aloud as his health falls past it, and has the man who will step for it look up then", () => {
    const he = { uid: 3, enemy: "delve_stowe", hp: 500, maxHp: 980, block: 0, statuses: {} }, view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [{ uid: 1, hp: 9, block: 0, statuses: {} }, he] } }, row: [], fired: 0 } as unknown as DelveView;
    const before = { inner: { screen: { view: "encounter", enemies: [he] }, run: { tuning: null, deck: [] } }, row: [], foes: [] } as unknown as DelveObs;
    const lost = (delta: number, cause: "damage" | "bleeding"): DelveEvent => ({ e: "hp", unit: { unit: "enemy", uid: 3 as never }, delta, after: 500 + delta, cause });
    const steps = { e: "mech", by: COURSE, ev: "sign", n: 1, told: "Hall Miner steps onto block 4.", about: { own: { kind: "steps", foe: 1, on: { block: 3 } } } } as unknown as DelveEvent;
    const beats = (e: DelveEvent, log: Log<DelveEvent>) => cues.beats(cuesOf(log).find((c) => c.t === "event" && c.event === e)!, { view, obs: null, before, level: "light" } as never);
    const notch = (b: readonly Beat[]) => b.flatMap((x) => (x.beat === "sound" ? [x.sound] : [])).filter((s) => s === "course.broke" || s === "row.lift");
    const past = lost(-20, "damage"), short = lost(-5, "damage");
    expect(notch(beats(past, [endTurn(past)]))).toEqual(["course.broke", "row.lift"]);
    expect(notch(beats(short, [endTurn(short)]))).toEqual([]);
    const bite = lost(-20, "bleeding"), answered = beats(bite, [{ block: "enemyTurn", label: "", children: [{ block: "enemyAct", label: "The King", children: [bite, steps] }] }]);
    expect(notch(answered)).toEqual(["course.broke", "row.lift"]);
    expect(answered).toContainEqual({ beat: "own", move: KING_NOTCH, who: foeFigure(1), ms: 0 });
  });

  // 2026-12-22: a Watch throws his spear as he falls, and that act has begun under the blow that felled him.
  it("strikes Wren with a foe's last act without raising the foe that fell", () => {
    const view = { inner: { hp: 70, gold: 0, deck: [], encounter: { enemies: [] } }, row: [], fired: 0 } as unknown as DelveView;
    const own = { foe: 1, kind: "spear", on: { card: 1 }, n: 5 };
    const sign = { ...mech("sign"), about: { foe: 1, own } } as unknown as DelveEvent;
    const hit: DelveEvent = { e: "hit", target: { unit: "player" }, amount: 5, attack: true, absorbed: 0 };
    const fell = { e: "defeated", enemy: 1, how: "killed" } as unknown as DelveEvent;
    expect(beatsAt([endTurn(mech("fired"), sign, hit)], sign, view, null).map((b) => b.beat), "one that stands strikes").toEqual(["attack"]);
    expect(beatsAt([endTurn(mech("fired"), fell, sign, hit)], sign, view, null)).toEqual([]);
    expect(beatsAt([endTurn(mech("fired"), fell, sign, hit)], hit, view, null)).toEqual([{ beat: "hit", who: HERO, amount: 5, blocked: false, by: null }]);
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

  // T7 r9, the motion unit, 2026-12-11 (asks T4-beside, T5-loosed-beat; results/T5/r9/p0/looker-screen.md V8: the run
  // bar's ore turned "0 [+1]" with nothing on the course saying why). The starter's Lampstone holds its block only for
  // the Work it is laid and then stands beside the course; Struck Lode stands on its block and shakes ore loose at each
  // Work.
  it("moves a Lampstone beside the course after its Work, holds Struck Lode's ore on its block, and fires what stands beside the course first", () => {
    const next = fight(["lode"]);
    const w1 = next(["Lampstone", "Struck Lode", "Pick"]);
    const [lamp, lode, pick] = w1.row;
    const one = layOut(w1.from, w1.shown, w1.after).filter((c) => inBlock(c, "endTurn"));
    const m1 = courseMoments(one).filter((m) => /^(fired|loosed|rang|beside)/.test(m.name));
    expect(m1.map((m) => m.name)).toEqual([`fired ${lamp!.uid}@0`, `fired ${lode!.uid}@1`, "loosed", "rang", `fired ${pick!.uid}@2`, "beside"]);
    const [, , loosed, rang, , beside] = m1;
    // The ore shaken loose holds on Struck Lode's moment, and its ring, that ore falling, holds nothing more.
    expect(seen(loosed!.c.beats)).toEqual([{ beat: "hold", ms: expect.any(Number) }]);
    expect(loosed!.c.dur).toBeGreaterThan(0);
    expect(seen(rang!.c.beats)).toEqual([]);
    // After the Work the Lampstone flies from its block to beside the course; Struck Lode stands and never flies.
    expect(seen(beside!.c.beats)).toMatchObject([{ beat: "card", uid: lamp!.uid, from: "block:0", to: ZONE.beside }]);
    const flights = one.flatMap((c) => beatsOf(c, "card"));
    expect(flights.filter((b) => b.uid === lamp!.uid)).toMatchObject([{ beat: "card", uid: lamp!.uid, from: "block:0", to: ZONE.beside }]);
    expect(flights.filter((b) => b.uid === lode!.uid)).toEqual([]);

    // The next Work: the Lampstone beside the course fires first, on a moment of its own and from no block, before the
    // card on block 1; then Struck Lode shakes ore loose again. Nothing moves beside the course.
    const w2 = next(["Pick"]);
    const two = layOut(w2.from, w2.shown, w2.after).filter((c) => inBlock(c, "endTurn"));
    const m2 = courseMoments(two).filter((m) => /^(fired|loosed|rang|beside)/.test(m.name));
    expect(m2.map((m) => m.name)).toEqual([`fired ${lamp!.uid}@-1`, `fired ${w2.row[0]!.uid}@0`, `fired ${lode!.uid}@1`, "loosed", "rang"]);
    const [lit, first] = m2;
    // Its moment is Wren's lifting it (BRIEF 5.99, 2026-12-22).
    const [held] = beatsOf(lit!.c, "hold");
    expect(seen(lit!.c.beats)).toEqual([expect.objectContaining({ beat: "pose", who: HERO, pose: "delve_lamp" }), held]);
    expect(held!.ms).toBeGreaterThan(0);
    expect(first!.c.at).toBeGreaterThanOrEqual(lit!.c.at + held!.ms);
  });

  // The `beside` event names the card and the block it leaves: one built this Work, or a Cairn under a Capstone (2026-12-24).
  it("flies each thing a Work moves beside the course from its own block, in the order it was built", () => {
    const card = (uid: number, key: KindKey) => ({ uid, card: kindId(key) });
    // A3 r1 (bold B1): the second thing to leave its block is a Glowworm Jar, since Temper keeps its block.
    const obs = { run: { tuning: null, deck: [card(1, "lamp"), card(2, "pick"), card(3, "glowworm")] }, screen: { view: "encounter", enemies: [] }, legal: [] } as unknown as Observation;
    const view: DelveView = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [{ uid: 1, at: 0 }, { uid: 2, at: 1 }, { uid: 3, at: 2 }], fired: 0 };
    const first = mech("beside", 1, { card: 1, block: 0 });
    const second = mech("beside", 1, { card: 3, block: 2 });
    const log = [endTurn(mech("fired"), mech("built"), mech("fired"), mech("fired"), mech("built"), first, second)];
    expect(beatsAt(log, first, view, obs)).toMatchObject([{ beat: "card", uid: 1, from: "block:0", to: ZONE.beside }]);
    expect(beatsAt(log, second, view, obs)).toMatchObject([{ beat: "card", uid: 3, from: "block:2", to: ZONE.beside }]);
  });

  // LN39 (1): with motion off nothing winds up, and still no blow lands before the attack it is part of.
  it("lands every blow at or after its attack with motion off", () => {
    const next = fight(["lode"]);
    let attacks = 0;
    for (const names of [["Lampstone", "Struck Lode", "Pick"], ["Pick"]]) {
      const w = next(names);
      const laid = layOut(w.from, w.shown, w.after, "off");
      laid.forEach((c, i) => {
        for (const a of beatsOf(c, "attack")) {
          if (a.hits <= 0) continue;
          attacks++;
          const blow = laid.slice(i + 1).find((x) => beatsOf(x, "hit").some((h) => a.at.includes(h.who)));
          expect(blow, `${a.who}'s attack on ${a.at.join(", ")}`).toBeDefined();
          expect(blow!.at).toBeGreaterThanOrEqual(c.at);
        }
      });
    }
    expect(attacks).toBeGreaterThan(0);
  });
});

// 2026-12-23, as asked: "A blow has a WIND-UP, a CONTACT and a CONSEQUENCE, in picture and in sound".
describe("what a fight's beats are heard as", () => {
  const FIGHTS = [firstWork(["Drystone Wall", "Pick"]), firstWork(["Lampstone", "Pick"])];
  const laid = FIGHTS.flatMap((w) => [layOut(w.from, w.shown, w.after)]);
  const sounds = (c: LaidCue<Shape>) => beatsOf(c, "sound").map((b) => ({ sound: b.sound, at: c.at + (b.after ?? 0) }));

  // Regression (found in the sheet of a Work's sounds, 2026-12-23): an event that takes no time starts with the cue
  // before it, so a wall was heard set down as she set out for its block, 270 ms before she was there.
  it("hears a thing built as it is set down, not as she sets out to build it", () => {
    const cuesOfIt = laid.flatMap((l) => l.filter((c) => eventOf(c)?.e === "mech" && (eventOf(c) as { ev: string }).ev === "built").map((c) => ({ c, fire: l.findLast((f) => f.at <= c.at && planOf(f.beats[0] ?? { beat: "hold", ms: 0 }) !== null)! })));
    expect(cuesOfIt.length).toBeGreaterThan(0);
    for (const { c, fire } of cuesOfIt) expect(sounds(c)).toEqual([{ sound: "course.built", at: fire.at + planOf(fire.beats[0]!)!.lead }]);
  });

  it("hears each foe wind up before its blow, and every blow that lands as it lands", () => {
    const blows = laid.flatMap((l) => l.flatMap((c) => beatsOf(c, "attack").filter((b) => b.who !== HERO && b.hits > 0).map((b) => ({ c, b, lands: l.find((x) => x.seq > c.seq && beatsOf(x, "hit").length > 0)! }))));
    expect(blows.length).toBeGreaterThan(0);
    for (const { c, b, lands } of blows) {
      const wind = sounds(c).find((s) => s.sound.startsWith("wind."));
      expect(wind, b.who).toBeDefined();
      expect(wind!.at).toBeLessThan(lands.at);
    }
    for (const c of laid.flat()) if (beatsOf(c, "hit").length > 0) expect(sounds(c)[0]?.at).toBe(c.at);
  });

  it("knows what every foe of the pack is made of", () => {
    expect(Object.keys(game.content.enemies).filter((id) => bodyOf(id) === null)).toEqual([]);
  });

  it("hears a laid card as it lands on its block, not as it leaves the hand", () => {
    const lay: RowEvent = { e: "row", row: [{ uid: 7, at: 2 }], card: 7, from: ZONE.hand, to: ZONE.block(2) };
    const cue = layOut({ inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 }, [rowBlock(lay)], FIGHTS[0]!.after).find((c) => eventOf(c) === lay)!;
    const [flight] = cue.beats, heard = sounds(cue).filter((s) => s.sound === "row.lay").map((s) => s.at - cue.at);
    expect(flight).toMatchObject({ beat: "card", uid: 7 });
    expect(heard).toHaveLength(1);
    // The shell flies a card 200 ms (stage/timing.ts), and a sound within 80 ms of its contact is heard with it.
    expect(heard[0]).toBeGreaterThanOrEqual(120);
    expect(heard[0]).toBeLessThanOrEqual(200);
  });

  it("winds nobody up with motion off", () => {
    const w = FIGHTS[0]!;
    expect(layOut(w.from, w.shown, w.after, "off").flatMap(sounds).filter((s) => /^(wind|swing)\./.test(s.sound))).toEqual([]);
  });
});
