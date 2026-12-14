// The line's counts (core `CountDef`; synthesis 13.6, LN172, LN174, LN177): one for each count a fight shows, each read
// as the screen shows it, each set as a card or a rule would set it, and each sentence's claims shown on a fight: what
// raises it and what lowers it, played through the engine, and what it does, read as the harness reads it (sim
// counts.ts: the count taken away on a copy of the fight, the same step taken, the two compared). The probes stage
// reads the same counts in whole runs (`content.counts-explained`, `content.count-twice`).
//
// Played on the line's fixture game (test/helpers/fixture.ts) until the pack's whole.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { COUNT_GATES, COUNT_MOVES, createLog, legalAction, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import type { CountRef } from "../../../packages/sim/src/index.ts";
import { countRefs, makeBot, movesOf, publicModel, readCount, withCount } from "../../../packages/sim/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, STATUS, part } from "../content/keys.ts";
import { CORE_MECHANICS, LINE_COUNT_IDS, lineCounts } from "../mechanics/line/counts.ts";
import type { LineView } from "../mechanics/line/observe.ts";
import { lineDataOf } from "../mechanics/line/cards.ts";
import type { DebtRun, LineState } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { act, edit, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { FX, fixture, foesOn, plantHand } from "./helpers/fixture.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

type Id = (typeof LINE_COUNT_IDS)[number];
const game = fixture;

const ref = (id: Id): CountRef => countRefs(game).find((c) => c.key === `${LINE}.${id}`)!;
const def = (id: Id) => lineCounts().find((c) => c.id === id)!;
/** A count's value in a state's fight, as the harness reads it (0 outside a fight). */
function count(s: GameState, id: Id): number {
  const v = readCount(game, s, ref(id));
  return v === null ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0);
}
const lineOf = (s: GameState): LineState => lineIn(game, s);
const change = (s: GameState, f: (t: LineState, s0: GameState) => void): GameState => edit(game, s, (es) => f(es.enc.mech![LINE] as unknown as LineState, s));
const viewOf = (s: GameState): LineView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("not in a fight");
  return o.screen.mech![LINE] as unknown as LineView;
};

/** The state after playing these cards from the hand, in order. */
function playAll(s: GameState, keys: readonly CardKey[]): GameState {
  let x = s;
  for (const k of keys) x = play(game, x, inHand(game, x, k)[0]!).state;
  return x;
}

/** A fight of the fixture with this hand played: `extra` joins the starter, `keys` are planted in the hand and played. */
function line(fight: string, keys: readonly CardKey[], o: { readonly extra?: readonly CardKey[]; readonly parts?: readonly string[]; readonly debt?: (r: DebtRun) => DebtRun } = {}): GameState {
  const deck = [...STARTER, ...(o.extra ?? []), ...keys.filter((k) => !STARTER.includes(k))];
  const s = fightOf(game, fight, deck, { ...(o.parts === undefined ? {} : { parts: o.parts }), ...(o.debt === undefined ? {} : { debt: o.debt }) });
  return playAll(plantHand(game, s, keys), keys);
}

/** The moves taking a count away makes on one step, as sim counts.ts reads them (a turn's end the copy refuses is taken on its first listed end). */
function movesTakingAway(s: GameState, key: string, id: Id) {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const a = step(game, s, l.action, { events: true });
  if (!a.ok) throw new Error(`${key} was refused`);
  const away = withCount(game, s, ref(id), 0);
  const b = step(game, away, l.action, { events: true });
  let taken: Parameters<typeof movesOf>[3] = b.ok ? { ok: true, state: b.state, events: b.events } : { ok: false };
  if (!b.ok && l.action.t === "endTurn") {
    const first = payloadsOf(game).menu(read(game, away))[0] ?? payloadsOf(game).none(read(game, away));
    const again = step(game, away, { t: "endTurn", payload: first }, { events: true });
    if (again.ok) taken = { ok: true, state: again.state, events: again.events, refused: true };
  }
  return movesOf(game, l.action, { ok: true, state: a.state, events: a.events }, taken, countRefs(game), ref(id));
}

/**
 * The moves a count raised from none at a turn's end makes in the rest of the step, as sim counts.ts reads them: the
 * same step again with the count set back to 0 after the turn's end and before their turn (core `betweenTurns`), the
 * setting itself unlogged.
 */
function movesRaisedBack(s: GameState, key: string, id: Id) {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const a = step(game, s, l.action, { events: true });
  if (!a.ok) throw new Error(`${key} was refused`);
  const b = step(game, s, l.action, {
    events: true,
    betweenTurns: (es) => {
      const log = es.log;
      Object.assign(es, { log: createLog(false) });
      def(id).set(es, es.enc.mech![LINE] as unknown as LineState, 0);
      Object.assign(es, { log });
    },
  });
  if (!b.ok) throw new Error(`${key} was refused with ${id} set back`);
  return movesOf(game, l.action, { ok: true, state: a.state, events: a.events }, { ok: true, state: b.state, events: b.events }, countRefs(game), ref(id));
}

const foe = (s: GameState, i = 0): number => foesOn(game, s)[i]!;
const owing = (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, gift: null, from: "card" }], nextId: 2 });

/** A line ridden through the Trooper's 6 behind its own cover and three Braces: these cards, then the ride, then her next turn. */
const riding = (keys: readonly CardKey[], o: Parameters<typeof line>[2] = {}): GameState => act(game, line(FX.rail, [...keys, "brace", "brace", "brace"], o), "endTurn:ride").state;

/**
 * A position, and the step on it that shows what a count does: taken away before the step, or (`back`) raised from none
 * at the step's turn's end and set back there.
 */
const MOVES: Readonly<Record<Id, readonly (() => { readonly s: GameState; readonly key: string; readonly shows: string; readonly back?: true })[]>> = {
  line: [
    // An Ollie and a Boneless landed on the Trooper.
    () => {
      const s = line(FX.rail, ["ollie", "boneless"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "hurts at turn-end" };
    },
  ],
  ridden: [
    // The first ride, a Tail Grab's Hold and no Block: the Trooper's 6 and closing in's 2 pass the Hold (set back, his 6).
    () => ({ s: line(FX.rail, ["tail_grab", "ollie"]), key: "endTurn:ride", shows: "costs at foes", back: true }),
  ],
  hold: [
    // A Tail Grab's Hold rides into the Trooper's 6 with no Block: it keeps the line (taken away, the line bails).
    () => ({ s: line(FX.rail, ["tail_grab", "ollie"]), key: "endTurn:ride", shows: "count at foes" }),
  ],
  held: [
    // Hang On landed with one hit held through: 20 more.
    () => {
      const s = change(line(FX.rail, ["hang_on", "ollie"]), (t) => void (t.held = 1));
      return { s, key: `endTurn:land:${foe(s)}`, shows: "hurts at turn-end" };
    },
  ],
  sand: [
    // An Ollie and a Boneless landed through the lord's 6 of sand: 4 of the 10 (taken away, the landing takes all 10).
    () => {
      const s = change(line(FX.rail, ["ollie", "boneless"]), (t) => void (t.sand = 6));
      return { s, key: `endTurn:land:${foe(s)}`, shows: "objective at turn-end" };
    },
  ],
  spin: [
    // A 360 landed: x1.5.
    () => {
      const s = line(FX.rail, ["three_sixty", "ollie"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "hurts at turn-end" };
    },
    // A 720 landed while she owes: the gods let the debt go (taken away, she owes it still).
    () => {
      const s = line(FX.boss, ["five_forty", "kick_turn"], { debt: owing });
      return { s, key: `endTurn:land:${foe(s)}`, shows: "count at turn-end" };
    },
  ],
};

describe("the line's counts: one for each count a fight shows", () => {
  it("six counts, in 13.6's order, each with the sentence a player would say, claims in core's terms, and a core mechanic of 13.1 but sand", () => {
    expect(lineCounts().map((c) => c.id)).toEqual([...LINE_COUNT_IDS]);
    expect(game.rules.mechanics.defining.counts!.map((c) => c.id)).toEqual([...LINE_COUNT_IDS]);
    for (const c of lineCounts()) {
      expect(c.on).toBe("fight");
      expect(c.says, c.id).toMatch(/^[A-Z].*\.$/);
      expect(c.claims.raisedBy.length, c.id).toBeGreaterThan(0);
      expect(c.claims.does.length, c.id).toBeGreaterThan(0);
      for (const d of c.claims.does) {
        expect(COUNT_MOVES).toContain(d.move);
        expect(COUNT_GATES).toContain(d.when);
      }
      if (c.id === "sand") expect(c.mechanic).toBeUndefined();
      else expect(CORE_MECHANICS as readonly string[]).toContain(c.mechanic);
      expect(c.empties).toBeUndefined();
    }
    expect(def("spin").mechanic).toBe("spin");
  });

  it("each count reads what the screen shows, at every state of the fights the greedy player plays", () => {
    let seen = 0;
    const decks: readonly (readonly CardKey[])[] = [
      [...STARTER, "five_forty", "three_sixty", "wind_up", "tail_grab", "hang_on", "pop_out", "fifty_fifty"],
      [...STARTER, "stalefish", "melon", "kick_turn", "frontside_180", "boardslide", "lockdown"],
    ];
    for (const fight of [FX.rail, FX.carry, FX.boss]) {
      for (const deck of decks) {
        const player = makeBot(game, { bot: "greedy" });
        player.reset();
        let s = fightOf(game, fight, deck);
        for (let i = 0; i < 80 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; i++) {
          const v = viewOf(s);
          expect([count(s, "line"), count(s, "ridden"), count(s, "hold"), count(s, "held"), count(s, "spin"), count(s, "sand")]).toEqual([v.line, v.ridden, v.hold, v.held, v.half, v.sand]);
          seen++;
          s = act(game, s, player.decide(observe(game, s), publicModel(game, s)).key).state;
        }
      }
    }
    expect(seen).toBeGreaterThan(30);
  });

  it("each count's set is read back, and leaves a state the rules reach", () => {
    const s = line(FX.carry, ["fifty_fifty", "pop_out", "three_sixty", "wind_up", "tail_grab"]);
    const set = (id: Id, n: number, from = s) => withCount(game, from, ref(id), n);
    for (const id of LINE_COUNT_IDS) for (const n of [0, 1, 7]) expect(count(set(id, n), id), `${id} ${n}`).toBe(n);
    // Sand, which no fight of the fixture throws, is on the screen as its count reads it.
    expect(viewOf(set("sand", 7)).sand).toBe(7);
    // The line to 0 is a new empty line, its spin and closing in gone with its tricks.
    const empty = lineOf(set("line", 0));
    expect([empty.tricks, empty.half, empty.windUps, empty.ridden]).toEqual([[], 0, 0, 0]);
    // Lower: its last tricks go, as a polish takes them. Higher: a plain trick held by no card joins it.
    // 50-50 4, Pop Out 9 (one grind), 360 4, Tail Grab 4: to 5, the last three go and a plain 1 joins the 50-50.
    const t = lineOf(s);
    expect(count(s, "line")).toBe(21);
    expect(lineOf(set("line", 5)).tricks.map((x) => [x.key, x.adds])).toEqual([["fifty_fifty", 4], ["line", 1]]);
    const higher = lineOf(set("line", count(s, "line") + 9));
    expect(higher.tricks.slice(0, -1)).toEqual(t.tricks);
    expect(higher.tricks.at(-1)).toEqual({ uid: 0, key: "line", tier: 0, kind: null, adds: 9 });
    // Ridden moves closing in on every foe with it, as a ride sets it.
    const two = set("ridden", 2);
    expect(read(game, two).enc.enemies.map((e) => (e.statuses as Record<string, number>)[STATUS.closing])).toEqual([4, 4]);
    expect(read(game, set("ridden", 0, two)).enc.enemies.map((e) => (e.statuses as Record<string, number>)[STATUS.closing] ?? 0)).toEqual([0, 0]);
    // Spin: the 360's two and the Wind Up's one; fewer takes the Wind Up first.
    expect(count(s, "spin")).toBe(3);
    expect([lineOf(set("spin", 2)).half, lineOf(set("spin", 2)).windUps]).toEqual([1, 1]);
    expect([lineOf(set("spin", 0)).half, lineOf(set("spin", 0)).windUps]).toEqual([0, 0]);
    expect([lineOf(set("spin", 5)).half, lineOf(set("spin", 5)).windUps]).toEqual([4, 1]);
  });

  it("each sentence claims the sources play shows raising and lowering its count", () => {
    const seen = Object.fromEntries(LINE_COUNT_IDS.map((id) => [id, { raisedBy: new Set<string>(), loweredBy: new Set<string>() }])) as Record<Id, { raisedBy: Set<string>; loweredBy: Set<string> }>;
    /** One step's move of a count: a card's play or the turn. */
    const step1 = (id: Id, before: GameState, key: string, on: Game = game): void => {
      const after = act(on, before, key).state;
      const d = count(after, id) - count(before, id);
      const source = key.startsWith("play:") ? "card" : "turn";
      if (d > 0) seen[id].raisedBy.add(source);
      if (d < 0) seen[id].loweredBy.add(source);
    };
    const hand = (keys: readonly CardKey[], extra: readonly CardKey[] = []) => plantHand(game, fightOf(game, FX.rail, [...STARTER, ...extra, ...keys.filter((k) => !STARTER.includes(k))]), keys);
    const playKey = (s: GameState, k: CardKey) => `play:${inHand(game, s, k)[0]}`;
    // The line: a trick played raises it; a landing ends it.
    const ollie = hand(["ollie"]);
    step1("line", ollie, playKey(ollie, "ollie"));
    const landed = line(FX.rail, ["ollie"]);
    step1("line", landed, `endTurn:land:${foe(landed)}`);
    // Ridden: a ride raises it; a landing ends it.
    step1("ridden", line(FX.rail, ["ollie", "brace", "brace"]), "endTurn:ride");
    const rode = riding(["ollie"]);
    step1("ridden", rode, `endTurn:land:${foe(rode)}`);
    // Hold: a grab raises it; a hit Block does not cover spends it in their turn.
    const grab = hand(["tail_grab"]);
    step1("hold", grab, playKey(grab, "tail_grab"));
    step1("hold", line(FX.rail, ["tail_grab", "ollie"]), "endTurn:ride");
    // ...and with Slate Grip Tape, a line that spent its Hold lands and the new line starts with one.
    const spent = change(line(FX.rail, ["ollie"], { parts: [part("slate_grip_tape")] }), (t) => void (t.hold = 0));
    step1("hold", spent, `endTurn:land:${foe(spent)}`);
    // Held: the hit the Hold took is a spent pip, in their turn; a landing ends the line and its pips.
    step1("held", line(FX.rail, ["tail_grab", "ollie"]), "endTurn:ride");
    const pips = change(line(FX.rail, ["tail_grab", "ollie"]), (t) => void (t.held = 1));
    step1("held", pips, `endTurn:land:${foe(pips)}`);
    // Spin: a spin trick raises it; a landing ends it, and a riding line unwinds as she comes through.
    const turn = hand(["frontside_180"]);
    step1("spin", turn, playKey(turn, "frontside_180"));
    const spun = line(FX.rail, ["three_sixty"]);
    step1("spin", spun, `endTurn:land:${foe(spun)}`);
    step1("spin", line(FX.rail, ["three_sixty", "brace", "brace", "brace"]), "endTurn:ride");
    // Sand: the lord's word in their turn raises it; the landing it takes from ends it.
    const lord = withTestFoes(fixture);
    const thrown = plantHand(lord, fightOf(lord, testFight("sand"), [...STARTER]), ["ollie"]);
    step1("sand", play(lord, thrown, inHand(lord, thrown, "ollie")[0]!).state, `endTurn:land:${foesOn(lord, thrown)[0]}`, lord);
    const sanded = change(line(FX.rail, ["ollie"]), (t) => void (t.sand = 6));
    step1("sand", sanded, `endTurn:land:${foe(sanded)}`);

    for (const id of LINE_COUNT_IDS) {
      const { raisedBy, loweredBy } = def(id).claims;
      expect([...seen[id].raisedBy].every((x) => (raisedBy as readonly string[]).includes(x)), `${id} raised by ${[...seen[id].raisedBy]}`).toBe(true);
      expect([...raisedBy].every((x) => seen[id].raisedBy.has(x)), `${id} claims ${raisedBy}`).toBe(true);
      expect({ id, loweredBy: [...seen[id].loweredBy].sort() }).toEqual({ id, loweredBy: [...loweredBy].sort() });
    }
  });

  it("the turn raises the line once, by a rule its sentence does not claim: Hang On's count when a hit spends a Hold (no plain run of the pack showed it)", () => {
    // Hang On in a line whose Tail Grab's Hold takes the Trooper's 6: 20 more for the pip.
    const hang = line(FX.rail, ["hang_on", "tail_grab"]);
    const through = act(game, hang, "endTurn:ride").state;
    expect(count(through, "held")).toBe(1);
    expect(count(through, "line") - count(hang, "line")).toBe(lineDataOf("hang_on")!.reader!.per[0]);
    expect(def("line").claims.raisedBy).toEqual(["card"]);
  });

  for (const id of LINE_COUNT_IDS)
    it(`what the ${id} count's sentence says it does shows when it is taken away on a copy of the fight, each claimed move at its gate`, () => {
      const shown = new Set<string>();
      for (const position of MOVES[id]) {
        const { s, key, shows: claim, back } = position();
        if (back === true) expect(count(s, id), `${id} is raised from none at ${claim}`).toBe(0);
        else expect(count(s, id), `${id} stands at ${claim}`).toBeGreaterThan(0);
        const moves = back === true ? movesRaisedBack(s, key, id) : movesTakingAway(s, key, id);
        expect(moves.map((m) => `${m.move} at ${m.when}`), `${id}: ${claim}`).toContain(claim);
        shown.add(claim);
      }
      expect([...shown].sort()).toEqual(def(id).claims.does.map((d) => `${d.move} at ${d.when}`).sort());
    });
});
