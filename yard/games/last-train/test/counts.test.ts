// The train's counts (core `CountDef`; synthesis 12.4, LN172, LN174, LN286): one for each count a fight shows, each read
// as the screen shows it, each set as a card or a rule would set it, and each sentence's claims shown on a fight of the
// probe pack: what raises it and what lowers it, played through the engine, and what it does, read as the harness
// reads it (sim counts.ts: the count taken away on a copy of the fight, the same step taken, the two compared).
// `content.counts-explained` and `content.count-twice` read the same counts in whole runs at T5.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { COUNT_GATES, COUNT_MOVES, SCHEMA, cloneState, contentHash, createLog, encSim, initialRun, legalAction, observe, payloadsOf, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { CountRef } from "../../../packages/sim/src/index.ts";
import { countRefs, makeBot, movesOf, publicModel, readCount, seedsOf, withCount } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { STARTER, card, fight } from "../content/keys.ts";
import { CORE_MECHANICS, TRAIN_COUNTS, TRAIN_COUNT_IDS, freeFlatcars, setFree } from "../mechanics/train/counts.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import type { TrainState } from "../mechanics/types.ts";
import { TRAIN, countOf } from "../mechanics/types.ts";

type Id = (typeof TRAIN_COUNT_IDS)[number];
const DEV = seedsOf("dev", 1)[0]!;

const ref = (id: Id): CountRef => countRefs(game).find((c) => c.key === `train.${id}`)!;
const def = (id: Id) => TRAIN_COUNTS.find((c) => c.id === id)!;
const read = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });
const trainOf = (s: GameState): TrainState => read(s).enc.mech![TRAIN] as unknown as TrainState;
/** A count's value in a state's fight, as the harness reads it, summed over its foes (0 outside a fight). */
function count(s: GameState, id: Id): number {
  const v = readCount(game, s, ref(id));
  return v === null ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0);
}

/** A fight of the pack with the starter and `extra` (their uids 11, 12, ... in order), changed by `setup`. */
function scene(key: FightKey, extra: readonly CardKey[], setup: (es: EncSim, t: TrainState) => void = () => {}): GameState {
  const run = initialRun(game, { seed: seed(DEV), difficulty: "regular", deck: [...STARTER, ...extra].map((k) => ({ card: card(k), upgraded: false, tier: 0 })), hp: 80, forced: {} });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight(key), soured: false, street: null });
  return edit(state, setup);
}
/** The uid of `extra[i]` in a scene. */
const X = (i: number): number => STARTER.length + 1 + i;

function edit(s: GameState, change: (es: EncSim, t: TrainState) => void): GameState {
  const c = cloneState(s);
  const es = read(c);
  change(es, es.enc.mech![TRAIN] as unknown as TrainState);
  return c;
}
/** The fight's cards but these, out of the hand: these in the hand, the rest in the draw pile. */
function hand(es: EncSim, uids: readonly number[]): void {
  const p = es.enc.piles;
  const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
  p.hand = uids.map((uid) => ({ uid: uid as CardUid, paired: false }));
  p.unseen = all.filter((u) => !uids.includes(u));
  p.window = [];
  p.discard = [];
}
/** These cards coupled on flatcars 1, 2, ... (standing in the exhausted pile), the train `flatcars` long. */
function couple(es: EncSim, t: TrainState, uids: readonly number[], flatcars = Math.max(3, uids.length)): void {
  const p = es.enc.piles;
  const out = new Set(uids);
  p.hand = p.hand.filter((h) => !out.has(h.uid));
  for (const k of ["unseen", "window", "discard"] as const) p[k] = p[k].filter((u) => !out.has(u));
  p.exhausted.push(...(uids as CardUid[]));
  t.flatcars = flatcars;
  uids.forEach((u, i) => (t.cars[String(i + 1)] = u));
}
/** The foe's intent set to its move at `index` in its pattern. */
function shows(es: EncSim, foe: number, index: number): void {
  const e = es.enc.enemies[foe]!;
  e.intent = { action: es.game.content.enemies[e.enemy]!.pattern.actions[index]!.id, hesitate: false };
}
/** A count set as the module sets it. */
const setCount = (es: EncSim, t: TrainState, id: Id, n: number, foe?: number) => def(id).set(es, t, n, foe as never);

/** One action by its key, which must be legal. */
function act(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return r.state;
}
const foeAt = (s: GameState, i: number): number => read(s).enc.enemies[i]!.uid;

/**
 * The moves taking a count away makes on one step, as sim counts.ts reads them: a turn's end the copy refuses is taken
 * on its first listed end instead, the refusal read beside what the turn then does (counts.ts `takeStep`).
 */
function movesTakingAway(s: GameState, key: string, id: Id) {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const a = step(game, s, l.action, { events: true });
  if (!a.ok) throw new Error(`${key} was refused`);
  const away = withCount(game, s, ref(id), 0);
  const b = step(game, away, l.action, { events: true });
  let taken: Parameters<typeof movesOf>[3] = b.ok ? { ok: true, state: b.state, events: b.events } : { ok: false };
  if (!b.ok && l.action.t === "endTurn") {
    const first = payloadsOf(game).menu(read(away))[0];
    const again = first === undefined ? null : step(game, away, { t: "endTurn", payload: first }, { events: true });
    if (again?.ok === true) taken = { ok: true, state: again.state, events: again.events, refused: true };
  }
  return movesOf(game, l.action, { ok: true, state: a.state, events: a.events }, taken, countRefs(game), ref(id));
}

/** A position, and the step on it that shows what a count does. */
const MOVES: Readonly<Record<Id, readonly (() => { readonly s: GameState; readonly key: string; readonly shows: string })[]>> = {
  heat: [
    // A Steam Hammer laid on Heat 2: its first fire at the whistle.
    () => ({ s: scene("a2_gang", ["steam_hammer"], (es, t) => (hand(es, [X(0)]), (t.heat = 2))), key: `endTurn:${X(0)}@1`, shows: "hurts at turn-end" }),
    // A Steam Hammer played on Heat 2.
    () => {
      const s = scene("a2_gang", ["steam_hammer"], (es, t) => (hand(es, [X(0)]), (t.heat = 2)));
      return { s, key: `play:${X(0)}:e${foeAt(s, 0)}`, shows: "hurts at card" };
    },
    // A Steam Hammer coupled on Heat 2: the next run.
    () => ({ s: scene("a2_gang", ["steam_hammer"], (es, t) => (couple(es, t, [X(0)]), (t.heat = 2), shows(es, 0, 1))), key: "endTurn:", shows: "hurts at turn-start" }),
    // Runaway Boiler fired this turn, 10 Heat left: its clause at the whistle.
    () => ({ s: scene("a2_gang", ["runaway_boiler"], (es, t) => (couple(es, t, [X(0)]), (t.heat = 10), (t.turn.boilers = 1))), key: "endTurn:", shows: "costs at turn-end" }),
  ],
  drag: [
    // A Brace on the rear car under Drag 1, the Gang swinging its Sledgehammer: the next run's Block.
    () => ({ s: scene("a2_gang", ["brace"], (es, t) => (couple(es, t, [X(0)]), (t.drag = 1), shows(es, 0, 1))), key: "endTurn:", shows: "costs at turn-start" }),
  ],
  free: [
    // A Rivet Gun laid on the one free flatcar: its first fire's hit.
    () => ({ s: scene("a2_gang", ["rivet_gun"], (es, t) => (hand(es, [X(0)]), (t.flatcars = 1))), key: `endTurn:${X(0)}@1`, shows: "hurts at turn-end" }),
    // A Brace laid there: its first fire's Block against the Gang's 6.
    () => ({ s: scene("a2_gang", ["brace"], (es, t) => (hand(es, [X(0)]), (t.flatcars = 1))), key: `endTurn:${X(0)}@1`, shows: "guards at turn-end" }),
  ],
  repeats: [
    // Flywheel played after two repeat fires.
    () => {
      const s = scene("a2_gang", ["flywheel"], (es, t) => (hand(es, [X(0)]), setCount(es, t, "repeats", 2)));
      return { s, key: `play:${X(0)}:e${foeAt(s, 0)}`, shows: "hurts at card" };
    },
    // Flywheel laid after them.
    () => ({ s: scene("a2_gang", ["flywheel"], (es, t) => (hand(es, [X(0)]), setCount(es, t, "repeats", 2))), key: `endTurn:${X(0)}@1`, shows: "hurts at turn-end" }),
  ],
  drawn: [
    // Whistle Stop played, and laid, after two cards drawn past the hand.
    () => {
      const s = scene("a2_gang", ["whistle_stop"], (es, t) => (hand(es, [X(0)]), setCount(es, t, "drawn", 2)));
      return { s, key: `play:${X(0)}:e${foeAt(s, 0)}`, shows: "hurts at card" };
    },
    () => ({ s: scene("a2_gang", ["whistle_stop"], (es, t) => (hand(es, [X(0)]), setCount(es, t, "drawn", 2))), key: `endTurn:${X(0)}@1`, shows: "hurts at turn-end" }),
  ],
  hook: [
    // Two cards on the hook, the engine at Full Steam.
    () => ({ s: scene("a1_hangman", ["brace", "brace", "brace"], (es, t) => (couple(es, t, [X(0), X(1), X(2)]), setCount(es, t, "hook", 2), shows(es, 0, 0))), key: "endTurn:", shows: "costs at turn-end" }),
    // The same with the draw pile spent: the next draw shuffles the discard pile, where the hook's cards are when it is taken away.
    () => ({
      s: scene("a1_hangman", ["brace", "brace", "brace"], (es, t) => {
        couple(es, t, [X(0), X(1), X(2)]);
        setCount(es, t, "hook", 2);
        shows(es, 0, 0);
        const p = es.enc.piles;
        p.hand = p.unseen.slice(0, 5).map((uid) => ({ uid, paired: false }));
        p.exhausted.push(...p.unseen.slice(5));
        p.unseen = [];
      }),
      key: "endTurn:",
      shows: "hand at turn-end",
    }),
  ],
  built: [
    // Three models built, none standing, a train of 35 a run and a Brace behind it for the shells: the next model stands at 46, and one that counts for none, at 34, does not outlive the run.
    () => {
      const s = scene("a2_town", ["rivet_gun", "steam_hammer", "steam_hammer", "brace"], (es, t) => (couple(es, t, [X(0), X(1), X(2), X(3)]), (t.heat = 4)));
      return { s: edit(s, (es, t) => setCount(es, t, "built", 3, foeAt(s, 0))), key: "endTurn:", shows: "keeps at foes" };
    },
    () => {
      const s = scene("a2_town", ["coal_shovel", "steam_hammer", "steam_hammer", "brace"], (es, t) => (couple(es, t, [X(0), X(1), X(2), X(3)]), (t.heat = 4)));
      return { s: edit(s, (es, t) => setCount(es, t, "built", 3, foeAt(s, 0))), key: "endTurn:", shows: "hurts at foes" };
    },
  ],
  hardest: [
    // The Devil reaching, the Hammer the hardest car last run: taken away, he pulls the Shovel at the front instead.
    () => ({
      s: scene("a3_devil", ["coal_shovel", "steam_hammer", "steam_hammer"], (es, t) => {
        couple(es, t, [X(0), X(1), X(2)]);
        t.heat = 4;
        t.lastRun = { [X(0)]: 0, [X(1)]: 12, [X(2)]: 12 };
        shows(es, 0, 2);
      }),
      key: "endTurn:",
      shows: "count at foes",
    }),
  ],
};

describe("the train's counts: one for each count a fight shows", () => {
  it("one count for each id, in order, each with the sentence a player would say, claims in core's terms, and a core mechanic (Cards drawn past the hand is no core mechanic's)", () => {
    expect(TRAIN_COUNTS.map((c) => c.id)).toEqual([...TRAIN_COUNT_IDS]);
    expect(game.rules.mechanics.defining.counts!.map((c) => c.id)).toEqual([...TRAIN_COUNT_IDS]);
    for (const c of TRAIN_COUNTS) {
      expect(c.says, c.id).toMatch(/^[A-Z].*\.$/);
      expect(c.claims.raisedBy.length, c.id).toBeGreaterThan(0);
      expect(c.claims.does.length, c.id).toBeGreaterThan(0);
      for (const d of c.claims.does) {
        expect(COUNT_MOVES).toContain(d.move);
        expect(COUNT_GATES).toContain(d.when);
      }
      if (c.id === "drawn") expect(c.mechanic).toBeUndefined();
      else expect(CORE_MECHANICS as readonly string[]).toContain(c.mechanic);
    }
    // LN286's three are declared with their sentences.
    expect(["hook", "built", "hardest"].every((id) => TRAIN_COUNT_IDS.includes(id as Id))).toBe(true);
    // A boss's own count names the one fight it stands in, so a reading no run took there lists it apart.
    expect(Object.fromEntries(TRAIN_COUNTS.filter((c) => c.standsIn !== undefined).map((c) => [c.id, c.standsIn]))).toEqual({ built: ["a2_town"], hardest: ["a3_devil"] });
    for (const c of TRAIN_COUNTS) for (const k of c.standsIn ?? []) expect(game.content.cases[k as never], k).toBeDefined();
  });

  it("each count reads what the screen shows, at every state of the fights the greedy player plays", () => {
    let seen = 0;
    for (const key of ["a2_gang", "a1_hangman", "a2_town", "a3_devil"] as const) {
      const player = makeBot(game, { bot: "greedy" });
      player.reset();
      let s = scene(key, ["coal_shovel", "steam_hammer", "brace", "mail_car", "double_shift"]);
      for (let i = 0; i < 60 && s.screen.screen === "encounter"; i++) {
        const v = observe(game, s);
        const view = (v.screen.view === "encounter" ? v.screen.mech?.[TRAIN] : null) as unknown as TrainView;
        const es = read(s);
        const t = trainOf(s);
        expect(count(s, "heat")).toBe(view.heat);
        expect(count(s, "drag")).toBe(view.drag);
        expect(count(s, "free")).toBe(view.free);
        // The hook and the models on the foe that holds them, while it stands.
        const stands = (role: string) => es.enc.enemies.some((e) => e.hp > 0 && (es.game.content.enemies[e.enemy]!.mech?.[TRAIN] as { readonly role?: string } | undefined)?.role === role);
        expect(count(s, "hook")).toBe(stands("hook") ? view.hook.length : 0);
        expect(count(s, "built")).toBe(stands("town") ? view.built : 0);
        // The tallies are on the screen too (the T4 integrator: the view lacked them), each from the view.
        expect(count(s, "repeats")).toBe(view.repeats);
        expect(count(s, "drawn")).toBe(view.drawnPast);
        expect(count(s, "hardest")).toBe(stands("devil") ? Math.max(0, ...view.flatcars.map((f) => f.last)) : 0);
        expect(view.flatcars.map((f) => f.last)).toEqual(view.flatcars.map((f) => t.lastRun[String(t.cars[String(f.flatcar)])] ?? 0));
        seen++;
        s = act(s, player.decide(observe(game, s), publicModel(game, s)).key);
      }
    }
    expect(seen).toBeGreaterThan(20);
  });

  it("each count's set is read back, and leaves a state the rules reach", () => {
    const s = scene("a2_gang", ["coal_shovel", "steam_hammer", "brace"], (es, t) => couple(es, t, [X(0), X(1), X(2)], 5));
    const set = (id: Id, n: number, from = s, foe?: number) => edit(from, (es, t) => setCount(es, t, id, n, foe));
    for (const id of ["heat", "drag", "repeats", "drawn"] as const) expect(count(set(id, 7), id)).toBe(7);
    // The repeats are the turn's, which the cards read; a card drawn past the hand raises the turn's drawn cards with it.
    expect(countOf(trainOf(set("repeats", 3)).turn, "repeat")).toBe(3);
    const { turn } = trainOf(s);
    expect(countOf(trainOf(set("drawn", 2)).turn, "drawn")).toBe(countOf(turn, "drawn") + 2 - countOf(turn, "drawnPast"));
    // Free flatcars: more behind the last; fewer takes the free ones from the back, the cars behind moving up in order.
    expect(count(set("free", 4), "free")).toBe(4);
    expect(trainOf(set("free", 4)).flatcars).toBe(7);
    const gappy = edit(s, (_es, t) => {
      t.cars = { "1": X(0), "3": X(1), "5": X(2) };
      t.lastRun = { [X(1)]: 12, [X(2)]: 2 };
      t.boarders = { "5": 99 };
    });
    expect(freeFlatcars(trainOf(gappy))).toBe(2);
    const packed = trainOf(set("free", 0, gappy));
    expect([packed.flatcars, packed.cars, packed.lastRun, packed.boarders]).toEqual([3, { "1": X(0), "2": X(1), "3": X(2) }, { [X(1)]: 12, [X(2)]: 2 }, { "3": 99 }]);
    const one = trainOf(set("free", 1, gappy));
    expect([one.flatcars, one.cars]).toEqual([4, { "1": X(0), "3": X(1), "4": X(2) }]);
    const bare: TrainState = { ...trainOf(s), cars: {}, flatcars: 3 };
    setFree(bare, 0);
    expect(bare.flatcars).toBe(0);
    // The hook: hooked from the rear car by its own word, with the engine's Strength; dropped to the discard pile.
    const hang = scene("a1_hangman", ["brace", "cowcatcher", "rivet_gun"], (es, t) => couple(es, t, [X(0), X(1), X(2)]));
    const hookCar = foeAt(hang, 1);
    const strength = (x: GameState) => (read(x).enc.enemies[0]!.statuses as unknown as Readonly<Record<string, number>>)["grit"] ?? 0;
    const two = set("hook", 2, hang, hookCar);
    expect(trainOf(two).hook).toEqual([X(2), X(1)]);
    expect(trainOf(two).cars).toEqual({ "1": X(0) });
    expect(strength(two)).toBe(2 * trainTuning(game).hangmanStep);
    expect(readCount(game, two, ref("hook"))).toEqual({ [hookCar]: 2 });
    const none = set("hook", 0, two, hookCar);
    expect(trainOf(none).hook).toEqual([]);
    expect(strength(none)).toBe(0);
    expect(read(none).enc.piles.discard).toEqual(expect.arrayContaining([X(1), X(2)]));
    // Regression: the hook's word takes no carriage that burns up as the turn ends, and the set asked for one without end.
    const burning = edit(hang, (_es, t) => void (t.alight[String(X(0))] = 1));
    expect([trainOf(set("hook", 3, burning, hookCar)).hook, trainOf(set("hook", 3, burning, hookCar)).cars]).toEqual([[X(2), X(1)], { "1": X(0) }]);
    // Models built, on the Town.
    const town = scene("a2_town", []);
    expect(readCount(game, set("built", 3, town, foeAt(town, 0)), ref("built"))).toEqual({ [foeAt(town, 0)]: 3 });
    // The hardest car's damage: the car that dealt the most is set, and no car more; 0 clears it. Read where the Devil stands.
    const devil = scene("a3_devil", ["coal_shovel", "steam_hammer", "brace"], (es, t) => (couple(es, t, [X(0), X(1), X(2)]), (t.lastRun = { [X(0)]: 4, [X(1)]: 12, [X(2)]: 9 })));
    expect(count(devil, "hardest")).toBe(12);
    expect(trainOf(set("hardest", 5, devil)).lastRun).toEqual({ [X(0)]: 4, [X(1)]: 5, [X(2)]: 5 });
    expect(trainOf(set("hardest", 0, devil)).lastRun).toEqual({});
    expect(count(edit(s, (_es, t) => void (t.lastRun = { [X(0)]: 30 })), "hardest")).toBe(0);
  });

  it("each sentence claims exactly the sources play shows raising and lowering its count, no more and no fewer", () => {
    const seen = Object.fromEntries(TRAIN_COUNT_IDS.map((id) => [id, { raisedBy: new Set<string>(), loweredBy: new Set<string>() }])) as Record<Id, { raisedBy: Set<string>; loweredBy: Set<string> }>;
    /** One step's move of a count: a card's play or the turn. */
    const step1 = (id: Id, before: GameState, key: string): void => {
      const after = act(before, key);
      const d = count(after, id) - count(before, id);
      const source = key.startsWith("play:") ? "card" : "turn";
      if (d > 0) seen[id].raisedBy.add(source);
      if (d < 0) seen[id].loweredBy.add(source);
    };
    const at = (s: GameState) => `:e${foeAt(s, 0)}`;
    // Heat: Coal Shovel played and coupled raise it; Steam Hammer played and coupled spend it.
    step1("heat", scene("a2_gang", ["coal_shovel"], (es) => hand(es, [X(0)])), `play:${X(0)}`);
    step1("heat", scene("a2_gang", ["coal_shovel"], (es, t) => (couple(es, t, [X(0)]), shows(es, 0, 1))), "endTurn:");
    const hammer = scene("a2_gang", ["steam_hammer"], (es, t) => (hand(es, [X(0)]), (t.heat = 4)));
    step1("heat", hammer, `play:${X(0)}${at(hammer)}`);
    step1("heat", scene("a2_gang", ["steam_hammer"], (es, t) => (couple(es, t, [X(0)]), (t.heat = 4), shows(es, 0, 1))), "endTurn:");
    // Drag: the Gang lays it; a highball clears it at the whistle, and Open Her Up's from the hand. (Elsewhere the Gang
    // swings its Sledgehammer, so no Drag stops the car a step reads.)
    step1("drag", scene("a2_gang", ["brace"], (es, t) => couple(es, t, [X(0)])), "endTurn:");
    step1("drag", scene("a2_gang", ["brace"], (es, t) => (couple(es, t, [X(0)]), (t.drag = 1), shows(es, 0, 1))), "endTurn::hb");
    step1("drag", scene("a2_gang", ["brace", "open_her_up"], (es, t) => (couple(es, t, [X(0)]), hand(es, [X(1)]), (t.drag = 1))), `play:${X(1)}`);
    // Free flatcars: a Heeler's hit knocks the rear car loose; Cut Loose takes it off; the whistle couples a laid card.
    step1("free", scene("a1_heelers", ["brace"], (es, t) => (couple(es, t, [X(0)]), shows(es, 0, 2))), "endTurn:");
    step1("free", scene("a2_gang", ["brace", "cut_loose"], (es, t) => (couple(es, t, [X(0)]), hand(es, [X(1)]))), `play:${X(1)}`);
    step1("free", scene("a2_gang", ["brace"], (es) => hand(es, [X(0)])), `endTurn:${X(0)}@1`);
    // Repeat fires: Double Shift coupled behind a car and Double Shift played raise them; the next run starts afresh.
    step1("repeats", scene("a2_gang", ["rivet_gun", "double_shift"], (es, t) => (couple(es, t, [X(0), X(1)]), shows(es, 0, 1))), "endTurn:");
    step1("repeats", scene("a2_gang", ["rivet_gun", "double_shift"], (es, t) => (couple(es, t, [X(0)]), hand(es, [X(1)]), (t.turn.acted[X(0)] = 1))), `play:${X(1)}`);
    step1("repeats", scene("a2_gang", ["rivet_gun", "double_shift"], (es, t) => (couple(es, t, [X(0), X(1)]), setCount(es, t, "repeats", 3), shows(es, 0, 1))), "endTurn:");
    // Cards drawn past the hand: Mail Car played and coupled draw them; the next turn starts afresh.
    step1("drawn", scene("a2_gang", ["mail_car"], (es) => hand(es, [X(0)])), `play:${X(0)}`);
    step1("drawn", scene("a2_gang", ["mail_car"], (es, t) => (couple(es, t, [X(0)]), shows(es, 0, 1))), "endTurn:");
    step1("drawn", scene("a2_gang", ["mail_car"], (es, t) => (couple(es, t, [X(0)]), setCount(es, t, "drawn", 3), shows(es, 0, 1))), "endTurn:");
    // The hook takes the rear car; felled by a played Headbutt, the hook car goes with the count.
    step1("hook", scene("a1_hangman", ["brace"], (es, t) => (couple(es, t, [X(0)]), shows(es, 1, 0))), "endTurn:");
    const weak = scene("a1_hangman", ["brace", "brace"], (es, t) => {
      couple(es, t, [X(0), X(1)]);
      setCount(es, t, "hook", 1);
      es.enc.enemies[1]!.hp = 3;
      hand(es, [1]);
    });
    step1("hook", weak, `play:1:e${foeAt(weak, 1)}`);
    // The Town builds a model.
    step1("built", scene("a2_town", []), "endTurn:");
    // The hardest car's damage, where the Devil stands: a run sets it, up from none and down from more. A Brace is there for his Drag to hold.
    step1("hardest", scene("a3_devil", ["rivet_gun", "brace"], (es, t) => (couple(es, t, [X(0), X(1)]), shows(es, 0, 0))), "endTurn:");
    step1("hardest", scene("a3_devil", ["rivet_gun", "brace"], (es, t) => (couple(es, t, [X(0), X(1)]), (t.lastRun = { "1": 40 }), shows(es, 0, 0))), "endTurn:");

    for (const id of TRAIN_COUNT_IDS) {
      const { raisedBy, loweredBy } = def(id).claims;
      expect({ raisedBy: [...seen[id].raisedBy].sort(), loweredBy: [...seen[id].loweredBy].sort() }, id).toEqual({ raisedBy: [...raisedBy].sort(), loweredBy: [...loweredBy].sort() });
    }
  });

  for (const id of TRAIN_COUNT_IDS)
    it(`what the ${id} count's sentence says it does shows when it is taken away on a copy of the fight, each claimed move at its gate`, () => {
      const shown = new Set<string>();
      for (const position of MOVES[id]) {
        const { s, key, shows: claim } = position();
        expect(count(s, id), `${id} stands at ${claim}`).toBeGreaterThan(0);
        const moves = movesTakingAway(s, key, id);
        expect(moves.map((m) => `${m.move} at ${m.when}`), `${id}: ${claim}`).toContain(claim);
        shown.add(claim);
      }
      expect([...shown].sort()).toEqual(def(id).claims.does.map((d) => `${d.move} at ${d.when}`).sort());
    });
});
