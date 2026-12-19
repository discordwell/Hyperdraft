// The fall's counts (T4 unit fall-value, 2026-12-19; core `CountDef`; synthesis 14.4, LN2078): one for each count a
// fight shows, each read as the screen shows it, each set as a card or a rule would set it, and each sentence's claims
// shown on a fight: what raises it and what lowers it, played through the engine, and what it does, read as the harness
// reads it (sim counts.ts: the count taken away on a copy of the fight, the same step taken, the two compared).
// `content.counts-explained` reads the same counts in whole runs of the pack at T5.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { COUNT_GATES, COUNT_MOVES, actionId, legalAction, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import type { CountRef } from "../../../packages/sim/src/index.ts";
import { countRefs, makeBot, movesOf, publicModel, readCount, withCount } from "../../../packages/sim/src/index.ts";
import { STATUS } from "../content/keys.ts";
import { CORE_MECHANICS, FALL_COUNT_IDS, boldTimes, fallCounts } from "../mechanics/fall/counts.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { join, theHunter } from "../mechanics/fall/floor.ts";
import type { FallView } from "../mechanics/fall/observe.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallState, Follower } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { act, inHand, read } from "./helpers/fight.ts";
import { HUNT, deal, game as fixture, withFall } from "./helpers/fixture.ts";
import { testKey, withTestFoes } from "./helpers/foes.ts";

type Id = (typeof FALL_COUNT_IDS)[number];
const game = withTestFoes(fixture);

/** A small deck the opening deals whole (seven or fewer): a source among them, so no deal again. */
const DECK = ["source-drift", "rockfish"];
/** The makers and their sources, for the greedy player's fights. */
const MAKERS = ["source-heat", "source-heat", "source-drift", "source-drift", "settle", "spout", "vent-shrimp", "glass-shrimp", "vent-keeper", "grouper", "rockfish", "hot-plume"];

const ref = (id: Id): CountRef => countRefs(game).find((c) => c.key === `${FALL}.${id}`)!;
const def = (id: Id) => fallCounts().find((c) => c.id === id)!;
const fallIn = (s: GameState): FallState => fallOf(read(game, s))!;
const hunterOf = (s: GameState): number => theHunter(read(game, s)) as number;

/** A count's value in a state's fight, as the harness reads it: a number, or each foe's by uid. */
const value = (s: GameState, id: Id) => readCount(game, s, ref(id));
/** A count summed over its foes (0 outside a fight). */
function count(s: GameState, id: Id): number {
  const v = value(s, id);
  return v === null ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0);
}

/** A fight of `hunt` with this deck, the fall changed by `change`. */
const scene = (hunt: string, keys: readonly string[], change: (f: FallState, es: EncSim) => void = () => {}): GameState => withFall(game, deal(game, hunt, keys), change);
/** A follower joined ready (not new), with bites eaten. */
function ready(es: EncSim, f: FallState, kind: string, bites = 0): Follower {
  const x = join(es, f, kind === "fry" ? "fry" : idOf(kind), null, 0);
  if (x === null) throw new Error("the floor is full");
  x.isNew = false;
  x.bites = bites;
  return x;
}
/** A foe's intent set to its move by the action's id. */
function shows(es: EncSim, uid: number, action: string): void {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  if (e === undefined) throw new Error(`no foe ${uid}`);
  e.intent = { action: actionId(action), hesitate: false };
}
/** A count set as the module sets it. */
const setCount = (es: EncSim, f: FallState, id: Id, n: number, foe?: number): void => def(id).set(es, f, n, foe as never);
const uidOf = (s: GameState, key: string): number => inHand(game, s, idOf(key))[0]!;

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
    const first = payloadsOf(game).menu(read(game, away))[0];
    const again = first === undefined ? null : step(game, away, { t: "endTurn", payload: first }, { events: true });
    if (again?.ok === true) taken = { ok: true, state: again.state, events: again.events, refused: true };
  }
  return movesOf(game, l.action, { ok: true, state: a.state, events: a.events }, taken, countRefs(game), ref(id)).map((m) => `${m.move} at ${m.when}`);
}

/** Positions, and the step on each that shows what a count does. */
const MOVES: Readonly<Record<Id, readonly (() => { readonly s: GameState; readonly key: string; readonly shows: string })[]>> = {
  mana: [
    // Spout with just its cost in Heat: taken away, the play is refused.
    () => {
      const s = scene(HUNT.alone, ["spout", ...DECK], (f) => void (f.mana.heat = 2));
      return { s, key: `play:${uidOf(s, "spout")}`, shows: "play at card" };
    },
  ],
  fall: [
    // Spout over a fall of 4: the hunter takes 16.
    () => {
      const s = scene(HUNT.alone, ["spout", ...DECK], (f) => ((f.mana.heat = 2), (f.fall = 4)));
      return { s, key: `play:${uidOf(s, "spout")}`, shows: "hurts at card" };
    },
    // A Glass Shrimp (Gulp 1) strikes over a fall of 3: it gulps 1 first and strikes 2.
    () => ({ s: scene(HUNT.alone, DECK, (f, es) => (ready(es, f, "glass-shrimp"), (f.fall = 3))), key: "endTurn:1:s", shows: "hurts at turn-end" }),
    // The hunter shows Eat over a fall of 3: it eats 2, and its Grown rises.
    () => {
      const s = scene(HUNT.alone, DECK, (f) => void (f.fall = 3));
      return { s: withFall(game, s, (_f, es) => shows(es, hunterOf(s), "eat")), key: "endTurn:", shows: "count at foes" };
    },
    // A Rockfish told to Eat over a fall of 2: taken away, the order is refused, and the turn played instead strikes.
    () => ({ s: scene(HUNT.alone, DECK, (f, es) => (ready(es, f, "rockfish"), (f.fall = 2))), key: "endTurn:1:e", shows: "play at turn-end" }),
    () => ({ s: scene(HUNT.alone, DECK, (f, es) => (ready(es, f, "rockfish"), (f.fall = 2))), key: "endTurn:1:e", shows: "objective at turn-end" }),
  ],
  grown: [
    // The hunter Grown 2 strikes 3: she takes the 2 more.
    () => {
      const s = scene(HUNT.alone, DECK);
      return { s: withFall(game, s, (f, es) => setCount(es, f, "grown", 2, hunterOf(s))), key: "endTurn:", shows: "costs at foes" };
    },
    // A stone kin Grown 2 blocks a fry that ate 2 (3/3) and lives; taken away, the stone it was dies to the fry.
    () => {
      const s = scene(testKey("wall"), DECK, (f, es) => void ready(es, f, "fry", 2));
      const stone = read(game, s).enc.enemies[1]!.uid as number;
      return { s: withFall(game, s, (f, es) => setCount(es, f, "grown", 2, stone)), key: "endTurn:1:s", shows: "keeps at turn-end" };
    },
  ],
  "put-down": [
    // A Vent Keeper with 2 put down this turn and 2 in the fall: it vents 2 at the turn's end, 8 to the hunter.
    () => ({ s: scene(HUNT.alone, DECK, (f, es) => (ready(es, f, "vent-keeper"), (f.putDown = 2), (f.fall = 2))), key: "endTurn:", shows: "hurts at turn-end" }),
    // The same vent of 8 at a hunter with 8 left fells it: taken away, the hunter stands.
    () => ({ s: scene(HUNT.alone, DECK, (f, es) => (ready(es, f, "vent-keeper"), (f.putDown = 2), (f.fall = 2), (es.enc.enemies[0]!.hp = 8))), key: "endTurn:", shows: "out at turn-end" }),
  ],
  bold: [
    // The hunter Bold 3 strikes 3: she takes the 3 more.
    () => {
      const s = scene(HUNT.alone, DECK);
      return { s: withFall(game, s, (f, es) => setCount(es, f, "bold", 3, hunterOf(s))), key: "endTurn:", shows: "costs at foes" };
    },
  ],
};

/** The greedy player's fights, each step's state before it is taken. */
function greedySteps(): { readonly before: GameState; readonly key: string; readonly after: GameState }[] {
  const out: { before: GameState; key: string; after: GameState }[] = [];
  for (const hunt of [HUNT.pack, HUNT.fed, testKey("eats"), testKey("wall")]) {
    const player = makeBot(game, { bot: "greedy" });
    player.reset();
    let s = deal(game, hunt, MAKERS, { hp: 60 });
    for (let i = 0; i < 60 && s.screen.screen === "encounter"; i++) {
      const key = player.decide(observe(game, s), publicModel(game, s)).key;
      const after = act(game, s, key).state;
      out.push({ before: s, key, after });
      s = after;
    }
  }
  return out;
}
const GREEDY = greedySteps();

describe("the fall's counts: one for each count a fight shows (14.4)", () => {
  it("five counts in 14.4's order, each with the sentence a player would say, claims in core's terms, and the plan's core mechanics: mana and the fall; Bold none; no count of the fall names the ink (LN2078)", () => {
    expect(fallCounts().map((c) => c.id)).toEqual([...FALL_COUNT_IDS]);
    expect(game.rules.mechanics.defining.counts!.map((c) => c.id)).toEqual([...FALL_COUNT_IDS]);
    for (const c of fallCounts()) {
      expect(c.says, c.id).toMatch(/^[A-Z].*\.$/);
      expect(c.claims.raisedBy.length, c.id).toBeGreaterThan(0);
      expect(c.claims.does.length, c.id).toBeGreaterThan(0);
      for (const d of c.claims.does) {
        expect(COUNT_MOVES).toContain(d.move);
        expect(COUNT_GATES).toContain(d.when);
      }
      if (c.id === "bold") expect(c.mechanic).toBeUndefined();
      else expect(CORE_MECHANICS as readonly string[]).toContain(c.mechanic);
      expect(c.mechanic).not.toBe("ink");
    }
    expect(Object.fromEntries(fallCounts().map((c) => [c.id, c.on]))).toEqual({ mana: "fight", fall: "fight", grown: "foe", "put-down": "fight", bold: "foe" });
    expect(fallCounts().filter((c) => c.empties === "turn-end").map((c) => c.id)).toEqual(["mana", "put-down"]);
  });

  it("each count reads what the screen shows, at every state of the fights the greedy player plays", () => {
    let seen = 0;
    for (const { before: s } of GREEDY) {
      const v = observe(game, s).screen;
      if (v.view !== "encounter") continue;
      const view = v.mech?.[FALL] as unknown as FallView;
      const es = read(game, s);
      expect(count(s, "mana")).toBe(view.manaNow);
      expect(count(s, "fall")).toBe(view.fall);
      expect(count(s, "put-down")).toBe(view.putDown);
      const standing = es.enc.enemies.filter((e) => e.hp > 0);
      expect(value(s, "grown")).toEqual(Object.fromEntries(standing.map((e) => [e.uid, view.grown[String(e.uid)] ?? 0])));
      const hunter = theHunter(es);
      expect(value(s, "bold")).toEqual(hunter === null ? {} : { [hunter]: view.bold });
      seen++;
    }
    expect(seen).toBeGreaterThan(40);
  });

  it("each count's set is read back, and leaves the state the rules would", () => {
    const s = scene(HUNT.pack, DECK, (f, es) => {
      ready(es, f, "rockfish");
      f.sources.push({ card: 1, colours: ["drift", "heat"], laid: 1, rested: false }, { card: 2, colours: ["glow", "heat"], laid: 1, rested: false });
      f.mana = { glow: 1, drift: 1, heat: 0, any: 1 };
    });
    const set = (id: Id, n: number, foe?: number) => withFall(game, s, (f, es) => setCount(es, f, id, n, foe));
    // Mana: the pool and the two ready seams; more comes as mana of any colour; less takes any, then the pool, then rests the seams laid last.
    expect(count(s, "mana")).toBe(5);
    expect(fallIn(set("mana", 7)).mana).toEqual({ glow: 1, drift: 1, heat: 0, any: 3 });
    expect(fallIn(set("mana", 3)).mana).toEqual({ glow: 0, drift: 1, heat: 0, any: 0 });
    expect(fallIn(set("mana", 1)).sources.map((x) => x.rested)).toEqual([false, true]);
    for (const n of [0, 1, 3, 7]) expect(count(set("mana", n), "mana")).toBe(n);
    // The fall and what was put down this turn.
    for (const id of ["fall", "put-down"] as const) for (const n of [0, 4]) expect(count(set(id, n), id)).toBe(n);
    // Grown on a kin: its strikes by the status, its toughness (health and most health) with it; on the hunter, its strikes.
    const kin = read(game, s).enc.enemies[1]!;
    const grownKin = set("grown", 2, kin.uid);
    const after = read(game, grownKin).enc.enemies[1]!;
    expect(value(grownKin, "grown")).toMatchObject({ [kin.uid]: 2 });
    expect([after.hp - kin.hp, after.maxHp - kin.maxHp, (after.statuses as Readonly<Record<string, number>>)[STATUS.grown]]).toEqual([2, 2, 2]);
    const back = read(game, withFall(game, grownKin, (f, es) => setCount(es, f, "grown", 0, kin.uid))).enc.enemies[1]!;
    expect([back.hp, back.maxHp, (back.statuses as Readonly<Record<string, number>>)[STATUS.grown] ?? 0]).toEqual([kin.hp, kin.maxHp, 0]);
    expect(value(set("grown", 3, hunterOf(s)), "grown")).toMatchObject({ [hunterOf(s)]: 3 });
    // Bold on the hunter: the sum of its rises, and the rises it took (rising: 1, 2, 3 ... so a sum of 6 is three).
    const bold = set("bold", 6, hunterOf(s));
    expect(value(bold, "bold")).toEqual({ [hunterOf(s)]: 6 });
    expect([fallIn(bold).bold, fallIn(bold).boldSum]).toEqual([3, 6]);
    expect((read(game, bold).enc.enemies[0]!.statuses as Readonly<Record<string, number>>)[STATUS.bold]).toBe(6);
    expect([boldTimes(true, 0), boldTimes(true, 1), boldTimes(true, 2), boldTimes(true, 3), boldTimes(true, 5), boldTimes(false, 4)]).toEqual([0, 1, 1, 2, 2, 4]);
    // Set on a foe it is not on, nothing changes.
    expect(value(set("bold", 2, kin.uid), "bold")).toEqual({ [hunterOf(s)]: 0 });
  });

  it("each sentence claims exactly the sources play shows raising its count (and lowering it), no more and no fewer", () => {
    type Seen = { raisedBy: Set<string>; loweredBy: Set<string> };
    const seen = Object.fromEntries(FALL_COUNT_IDS.map((id) => [id, { raisedBy: new Set<string>(), loweredBy: new Set<string>() }])) as Record<Id, Seen>;
    /** One step's move of a count, foe by foe for a count on foes (a foe that left is no move of it). */
    const note = (id: Id, before: GameState, key: string, after: GameState = act(game, before, key).state): void => {
      const source = key.startsWith("play:") ? "card" : "turn";
      if (after.screen.screen !== "encounter") return;
      const a = value(before, id);
      const b = value(after, id);
      const deltas = typeof a === "number" || typeof b === "number" ? [Number(b ?? 0) - Number(a ?? 0)] : Object.keys(a ?? {}).filter((u) => (b ?? {})[Number(u)] !== undefined).map((u) => b![Number(u)]! - a![Number(u)]!);
      for (const d of deltas) {
        if (d > 0) seen[id].raisedBy.add(source);
        if (d < 0) seen[id].loweredBy.add(source);
      }
    };
    // Mana: a source laid and Change Colour raise it; the turn's start fills it; a cost lowers it; the turn's end takes what is left.
    const laid = deal(game, HUNT.alone, ["source-drift", "change-colour", "rockfish"]);
    note("mana", laid, `play:${uidOf(laid, "source-drift")}`);
    note("mana", laid, `play:${uidOf(laid, "change-colour")}`);
    const spent = withFall(game, act(game, laid, `play:${uidOf(laid, "source-drift")}`).state, (f) => void (f.mana.drift = 0));
    note("mana", spent, "endTurn:");
    const spout = scene(HUNT.alone, ["spout", ...DECK], (f) => ((f.mana.heat = 2), (f.fall = 4)));
    note("mana", spout, `play:${uidOf(spout, "spout")}`);
    note("mana", scene(HUNT.alone, DECK, (f) => void (f.mana.any = 5)), "endTurn:");
    // The fall: Settle feeds it, and a follower's Tend; an Eat order and Spout take from it.
    const settle = scene(HUNT.alone, ["settle", ...DECK], (f) => void (f.mana.drift = 2));
    note("fall", settle, `play:${uidOf(settle, "settle")}`);
    note("fall", scene(HUNT.alone, DECK, (f, es) => void ready(es, f, "vent-shrimp")), "endTurn:1:t");
    note("fall", scene(HUNT.alone, DECK, (f, es) => (ready(es, f, "rockfish"), (f.fall = 2))), "endTurn:1:e");
    note("fall", spout, `play:${uidOf(spout, "spout")}`);
    // Grown: the hunt's Eat.
    const eat = scene(HUNT.alone, DECK, (f) => void (f.fall = 3));
    note("grown", withFall(game, eat, (_f, es) => shows(es, hunterOf(eat), "eat")), "endTurn:");
    // Put down: Settle puts it down; the turn's end empties it.
    note("put-down", settle, `play:${uidOf(settle, "settle")}`);
    note("put-down", act(game, settle, `play:${uidOf(settle, "settle")}`).state, "endTurn:");
    // Bold: a turn that cost the hunter nothing while a follower that could strike waited.
    note("bold", scene(HUNT.alone, DECK, (f, es) => void ready(es, f, "rockfish")), "endTurn:1:w");
    // And every step of the greedy player's fights.
    for (const { before, key, after } of GREEDY) for (const id of FALL_COUNT_IDS) note(id, before, key, after);
    for (const c of fallCounts()) {
      expect([...seen[c.id as Id].raisedBy].sort(), `${c.id} raised by`).toEqual([...c.claims.raisedBy].sort());
      expect([...seen[c.id as Id].loweredBy].sort(), `${c.id} lowered by`).toEqual([...c.claims.loweredBy].sort());
    }
  });

  it("each claimed move shows where its sentence says, read as the harness reads it", () => {
    for (const c of fallCounts()) {
      const id = c.id as Id;
      const shown = MOVES[id].map((m) => m());
      for (const m of shown) expect(movesTakingAway(m.s, m.key, id), `${id}: ${m.shows}`).toContain(m.shows);
      // Every claim has a position that shows it.
      expect(c.claims.does.map((d) => `${d.move} at ${d.when}`).sort(), id).toEqual([...new Set(shown.map((m) => m.shows))].sort());
    }
  });

  it("put down by you this turn is raised by no turn: the round puts down her dead and her Tend after any step could read it, and empties it (the claim 14.4 made, corrected)", () => {
    // A Vent Shrimp tends and a fry guarding the hunter's strike of 3 dies: both put down, both gone when the next turn starts.
    const s = scene(HUNT.alone, DECK, (f, es) => (ready(es, f, "vent-shrimp"), ready(es, f, "fry")));
    const after = act(game, s, "endTurn:1:t,2:g>h").state;
    expect(fallIn(after).fall).toBeGreaterThan(fallIn(s).fall);
    expect(count(after, "put-down")).toBe(0);
  });
});
