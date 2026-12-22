// The cage's counts (core `CountDef`; LN172, LN174, LN229, LN232): one for each count a fight shows, each read as the
// screen shows it, each set as a card or a rule would set it, and each sentence's claims shown on a fixture fight: what
// raises it and lowers it, played through the engine, and what it does, read as the harness reads it (sim counts.ts:
// the count taken away on a copy of the fight, the same step taken, the two compared). `content.counts-explained` and
// `content.count-twice` read the same counts in whole runs at T5.

import { describe, expect, it } from "vitest";
import type { CountDef, EncSim, GameState, Json, StatusStacks } from "../../../packages/core/src/index.ts";
import { COUNT_GATES, COUNT_MOVES, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import type { CountRef } from "../../../packages/sim/src/index.ts";
import { countRefs, makeBot, movesOf, publicModel, readCount, readCounts, withCount } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { CORNERED } from "../content/keys.ts";
import { answersTo } from "../content/statuses.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../mechanics/cage/cards.ts";
import { CAGE_COUNT_IDS, CORE_MECHANICS, cageCounts } from "../mechanics/cage/counts.ts";
import { cage } from "../mechanics/cage/index.ts";
import { trophiesOf } from "../mechanics/cage/data.ts";
import { corneredStacks } from "../mechanics/cage/rules.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { viewOf } from "../mechanics/cage/port.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { STARTER_DECK, THING, act, cageIn, edit, endTurn, fightOf, fixture, frighten, inHand, play, putIn, read, thingAt } from "./helpers/cage-fixture.ts";

const def = (id: (typeof CAGE_COUNT_IDS)[number]): CountDef => cage.counts!.find((c) => c.id === id)!;
const ref = (id: (typeof CAGE_COUNT_IDS)[number]): CountRef => countRefs(fixture).find((c) => c.key === `cage.${id}`)!;
/** A count's value in a state's fight, as the harness reads it. */
const count = (s: GameState, id: (typeof CAGE_COUNT_IDS)[number]) => readCount(fixture, s, ref(id));
/** A count's value summed over its foes. */
const total = (v: ReturnType<typeof count>): number => (v === null ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0));
/** One foe's value of a count on each foe. */
const on = (s: GameState, id: (typeof CAGE_COUNT_IDS)[number], i: number): number => (count(s, id) as Readonly<Record<number, number>>)[thingAt(s, i)]!;

/** The hand made of the given kinds' first cards, every other card in the draw pile (a position). */
const handOf = (s: GameState, kinds: readonly KindKey[]): GameState =>
  edit(s, (es) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const hand = kinds.map((k) => all.find((u) => s.run.deck[u]!.card === kindId(k))!);
    p.hand = hand.map((uid) => ({ uid, paired: false }));
    p.unseen = all.filter((u) => !hand.includes(u));
    p.window = [];
    p.discard = [];
  });

const view = (s: GameState): CageView => cage.observe!(read(s), cageIn(s) as unknown as Json) as unknown as CageView;

/** The moves taking a count away makes on one step, as sim counts.ts reads them. */
function movesTakingAway(s: GameState, action: string, id: (typeof CAGE_COUNT_IDS)[number]) {
  const l = legalAction(fixture, s, action);
  if (l === null) throw new Error(`${action} is not legal`);
  const a = step(fixture, s, l.action, { events: true });
  if (!a.ok) throw new Error(`${action} was refused`);
  const b = step(fixture, withCount(fixture, s, ref(id), 0), l.action, { events: true });
  const taken = b.ok ? { ok: true as const, state: b.state, events: b.events } : { ok: false as const };
  return movesOf(fixture, l.action, { ok: true, state: a.state, events: a.events }, taken, countRefs(fixture), ref(id));
}

/** A position, and the step on it that shows what a count does. */
const MOVES: Readonly<Record<(typeof CAGE_COUNT_IDS)[number], () => { readonly s: GameState; readonly action: string }>> = {
  // A moth in the cage on bars that hold it, the other loose: the door shuts on it.
  fright: () => ({ s: edit(fightOf("moths", []), (es, c) => (putIn(es, c, es.enc.enemies[0]!.uid), (c.bars = THING.moth.push))), action: "endTurn:press" }),
  bars: () => ({ s: edit(fightOf("moths", []), (es, c) => (putIn(es, c, es.enc.enemies[0]!.uid), (c.bars = THING.moth.push))), action: "endTurn:press" }),
  // The same moth 2 past its nerve: the cage bursts.
  panic: () => ({ s: edit(fightOf("moths", []), (es, c) => (putIn(es, c, es.enc.enemies[0]!.uid, 2), (c.bars = THING.moth.push))), action: "endTurn:press" }),
  push: () => ({ s: edit(fightOf("moths", []), (es, c) => (putIn(es, c, es.enc.enemies[0]!.uid, 2), (c.bars = THING.moth.push))), action: "endTurn:press" }),
  // The moth at its nerve, and 2 panic of the cage's own.
  own: () => ({ s: edit(fightOf("moths", []), (es, c) => (putIn(es, c, es.enc.enemies[0]!.uid), (c.bars = THING.moth.push), (c.own = 2))), action: "endTurn:press" }),
  // The Unboxing on the eyes at Hype 5.
  hype: () => {
    const s = edit(handOf(fightOf("eyes", [...STARTER_DECK, "unboxing"]), ["unboxing"]), (_es, c) => void (c.hype = 5));
    return { s, action: `play:${inHand(s, "unboxing")[0]}:e${thingAt(s, 0)}` };
  },
  // A moth that got out once, loose: its next hit.
  cornered: () => {
    const s = edit(fightOf("moth", []), (es, c) => def("cornered").set(es, c as unknown as Json, 1, es.enc.enemies[0]!.uid));
    return { s, action: "endTurn:press" };
  },
  // A3 r1 (B7): Lights Out on the eyes, Spooked twice: its Loud lands three times on it.
  spooked: () => {
    const s = edit(handOf(fightOf("eyes", [...STARTER_DECK, "lights_out"]), ["lights_out"]), (es, c) => void c.spooked.push(es.enc.enemies[0]!.uid, es.enc.enemies[0]!.uid));
    return { s, action: `play:${inHand(s, "lights_out")[0]}` };
  },
  // Air Horn after a big noise of 4.
  noise: () => {
    const s = edit(handOf(fightOf("eyes", [...STARTER_DECK, "air_horn"]), ["air_horn"]), (_es, c) => void (c.noise = 4));
    return { s, action: `play:${inHand(s, "air_horn")[0]}` };
  },
};

describe("the cage's counts: one for each count a fight shows", () => {
  it("LN232: one count for each id, in order, each with the sentence a player would say, claims in core's terms, and a core mechanic", () => {
    // A3 r1: the cage's own seven first, in order, then each pool family's (ops/family.ts `counts`), which its part tests.
    const all = cageCounts();
    const counts = all.slice(0, CAGE_COUNT_IDS.length);
    expect(counts.map((c) => c.id)).toEqual([...CAGE_COUNT_IDS]);
    expect(cage.counts!.map((c) => c.id)).toEqual(all.map((c) => c.id));
    expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
    for (const c of counts) {
      expect(c.says, c.id).toMatch(/^[A-Z].*\.$/);
      expect(c.claims.raisedBy.length, c.id).toBeGreaterThan(0);
      expect(c.claims.does.length, c.id).toBeGreaterThan(0);
      for (const d of c.claims.does) {
        expect(COUNT_MOVES).toContain(d.move);
        expect(COUNT_GATES).toContain(d.when);
      }
      expect(CORE_MECHANICS as readonly string[]).toContain(c.mechanic);
    }
    // Both core mechanics are made of counts: the show of Hype alone.
    expect(counts.filter((c) => c.mechanic === "the show").map((c) => c.id)).toEqual(["hype"]);
  });

  it("each count reads what the screen shows, at every state of a fight the greedy player plays", () => {
    const decks: readonly (readonly [string, readonly Entry[]])[] = [
      ["boss", STARTER_DECK],
      ["mixed", [...STARTER_DECK, "turn_it_up", "unboxing", "hype_man", "air_horn", "creepy_mask"]],
    ];
    let seen = 0;
    for (const [fight, deck] of decks) {
      const player = makeBot(fixture, { bot: "greedy" });
      player.reset();
      let s = fightOf(fight, deck, { seed: 5 });
      for (let i = 0; i < 120 && s.screen.screen === "encounter"; i++) {
        const v = view(s);
        const things = (f: (t: CageView["things"][number]) => number) => Object.fromEntries(v.things.map((t) => [t.uid, f(t)]));
        expect(count(s, "fright")).toEqual(things((t) => t.fright));
        expect(count(s, "panic")).toEqual(things((t) => t.panic));
        expect(count(s, "cornered")).toEqual(things((t) => t.out));
        expect(count(s, "push")).toBe(v.push);
        expect(count(s, "own")).toBe(v.own);
        expect(count(s, "bars")).toBe(v.bars);
        expect(count(s, "hype")).toBe(v.hype ?? 0);
        expect(count(s, "noise")).toBe(v.noise ?? 0);
        seen++;
        s = act(s, player.decide(observe(fixture, s), publicModel(fixture, s)).key).state;
      }
    }
    expect(seen).toBeGreaterThan(10);
  });

  it("each count's set is read back, and leaves a state the rules reach: under its nerve a thing is out of the cage, with panic it is at its nerve", () => {
    const s = edit(fightOf("moths", STARTER_DECK), (es, c) => putIn(es, c, es.enc.enemies[0]!.uid, 3));
    const set = (id: (typeof CAGE_COUNT_IDS)[number], n: number, i?: number) =>
      edit(s, (es, c) => def(id).set(es, c as unknown as Json, n, i === undefined ? undefined : es.enc.enemies[i]!.uid));
    // Fright past the nerve is panic; under it, the thing is out of the cage and has none.
    expect(on(set("fright", 10, 0), "fright", 0)).toBe(10);
    expect(on(set("fright", 10, 0), "panic", 0)).toBe(2);
    const under = set("fright", 5, 0);
    expect(on(under, "fright", 0)).toBe(5);
    expect(cageIn(under).inCage).toEqual([]);
    expect(on(under, "panic", 0)).toBe(0);
    // Panic puts a loose thing at its nerve.
    const panicked = set("panic", 2, 1);
    expect(on(panicked, "panic", 1)).toBe(2);
    expect(read(panicked).enc.enemies[1]!.hp).toBe(0);
    // The push moves through its panic, and falls no lower than the things' own push.
    expect(count(set("push", 10), "push")).toBe(10);
    expect(count(set("push", 5), "push")).toBe(5);
    expect(count(set("push", 0), "push")).toBe(THING.moth.push);
    expect(on(set("push", 0), "panic", 0)).toBe(0);
    // The cage's own panic comes off the push last.
    const dug = edit(s, (es, c) => def("own").set(es, c as unknown as Json, 3));
    expect([count(dug, "own"), count(dug, "push")]).toEqual([3, THING.moth.push + 3 + 3]);
    const eased = edit(dug, (es, c) => def("push").set(es, c as unknown as Json, THING.moth.push + 1));
    expect([count(eased, "own"), on(eased, "panic", 0)]).toEqual([1, 0]);
    expect(count(set("bars", 7), "bars")).toBe(7);
    // Hype is set as it stands, and read only in a deck that holds a card that reads it (T5 r5 triage F8).
    expect(count(set("hype", 7), "hype")).toBe(0);
    expect(cageIn(set("hype", 7)).hype).toBe(7);
    const showDeck = edit(fightOf("moths", [...STARTER_DECK, "unboxing"]), (es, c) => def("hype").set(es, c as unknown as Json, 7));
    expect(count(showDeck, "hype")).toBe(7);
    // Cornered's stacks are sized from the times it got out, as a burst sizes them.
    const cornered = set("cornered", 2, 1);
    expect(on(cornered, "cornered", 1)).toBe(2);
    const es: EncSim = read(cornered);
    const e = es.enc.enemies[1]!;
    expect((e.statuses as unknown as StatusStacks)[CORNERED]).toBe(corneredStacks(viewOf(es, e), 2, { t: cageTuning(fixture), r: trophiesOf(es) }));
    expect(on(set("cornered", 0, 1), "cornered", 1)).toBe(0);
    // The big noise is set as it stands, and read only while a card in his hand reads it (T5 r6).
    expect(count(set("noise", 4), "noise")).toBe(0);
    expect(cageIn(set("noise", 4)).noise).toBe(4);
    const loudDeck = edit(handOf(fightOf("moths", [...STARTER_DECK, "wall_of_sound"]), ["wall_of_sound"]), (es, c) => def("noise").set(es, c as unknown as Json, 4));
    expect(count(loudDeck, "noise")).toBe(4);
  });

  it("LN232: what each sentence says raises and lowers its count does so in play", () => {
    // Fright: a card raises it; a card (Duck's calm) and the turn's end (a burst) lower it.
    const moth = handOf(fightOf("moth", STARTER_DECK), ["surprise", "duck"]);
    expect(on(play(moth, inHand(moth, "surprise")[0]!, thingAt(moth, 0)).state, "fright", 0)).toBeGreaterThan(on(moth, "fright", 0));
    const panicky = edit(moth, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid, 3));
    expect(on(play(panicky, inHand(panicky, "duck")[0]!).state, "fright", 0)).toBeLessThan(on(panicky, "fright", 0));
    // Duck takes half of it off, and the rest stays as panic (LN743).
    expect(on(play(panicky, inHand(panicky, "duck")[0]!).state, "panic", 0)).toBe(1);
    expect(on(endTurn(panicky, "press").state, "fright", 0)).toBeLessThan(on(panicky, "fright", 0));
    expect(on(endTurn(panicky, "press").state, "panic", 0)).toBe(0);
    // Panic and the push: a loud card after a thing is in the cage raises both; Duck lowers both.
    const inside = handOf(edit(fightOf("eyes", STARTER_DECK), (es, c) => putIn(es, c, es.enc.enemies[1]!.uid)), ["hello", "duck"]);
    const loud = play(inside, inHand(inside, "hello")[0]!).state;
    expect(on(loud, "panic", 1)).toBeGreaterThan(0);
    expect(count(loud, "push")).toBeGreaterThan(count(inside, "push") as number);
    expect(count(play(loud, inHand(loud, "duck")[0]!).state, "push")).toBe(THING.moth.push + Math.floor(on(loud, "panic", 1) / 2));
    // The push: a thing running in raises it, with the panic Surprise! put past its nerve: 4 from its 5, and its Loud 1.
    const near = handOf(edit(fightOf("moth", STARTER_DECK), (es) => frighten(es, es.enc.enemies[0]!.uid, THING.moth.nerve - 1)), ["surprise"]);
    expect(count(near, "push")).toBe(0);
    expect(count(play(near, inHand(near, "surprise")[0]!, thingAt(near, 0)).state, "push")).toBe(THING.moth.push + 4 + 1);
    // Bars: Put Up Bars raises them; Rattle the Bars and a door lower them.
    const bars = handOf(edit(fightOf("moths", [...STARTER_DECK, "rattle"]), (_es, c) => void (c.bars = 10)), ["put_up_bars", "rattle"]);
    expect(count(play(bars, inHand(bars, "put_up_bars")[0]!).state, "bars")).toBeGreaterThan(10);
    expect(count(play(bars, inHand(bars, "rattle")[0]!).state, "bars")).toBeLessThan(10);
    const door = edit(bars, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid));
    expect(count(endTurn(door, "press").state, "bars")).toBe(0);
    // Hype: Turn It Up raises it; The Big Reveal spends it.
    const hype = handOf(edit(fightOf("moths", [...STARTER_DECK, "turn_it_up", "big_reveal"]), (_es, c) => void (c.hype = 4)), ["turn_it_up", "big_reveal"]);
    expect(count(play(hype, inHand(hype, "turn_it_up")[0]!).state, "hype")).toBeGreaterThan(4);
    expect(count(play(hype, inHand(hype, "big_reveal")[0]!).state, "hype")).toBe(0);
    // Cornered: a burst at the turn's end raises it.
    const burst = edit(fightOf("moths", []), (es, c) => putIn(es, c, es.enc.enemies[0]!.uid, 2));
    expect(on(endTurn(burst, "press").state, "cornered", 0)).toBe(1);
    // The big noise: a card of Loud 3 or more raises it while a card in his hand reads it; the next turn's start lowers it.
    const noisy = handOf(fightOf("moths", [...STARTER_DECK, "air_horn", "lights_out"]), ["lights_out", "air_horn"]);
    const after = play(noisy, inHand(noisy, "lights_out")[0]!).state;
    expect(count(after, "noise")).toBeGreaterThan(0);
    expect(count(endTurn(after, "press").state, "noise")).toBe(0);
    // In a deck with no card that reads it, the screen shows no big noise; nor with the reader in the draw pile (T5 r6).
    const quiet = handOf(fightOf("moths", [...STARTER_DECK, "lights_out"]), ["lights_out"]);
    expect(count(play(quiet, inHand(quiet, "lights_out")[0]!).state, "noise")).toBe(0);
    const drawn = handOf(fightOf("moths", [...STARTER_DECK, "air_horn", "lights_out"]), ["lights_out"]);
    const helloed = play(drawn, inHand(drawn, "lights_out")[0]!).state;
    expect(cageIn(helloed).noise).toBeGreaterThan(0);
    expect(count(helloed, "noise")).toBe(0);
  });

  // Regression (T4 r2 verifier, finding 13): the test above holds each named source to play one way only, so a claim
  // that left out a source play shows (the turn lowering the bars), or named one play never shows (the turn lowering
  // Hype), passed. Here each count's sources are read from play, and the claims must be exactly those.
  it("LN232: each sentence claims exactly the sources play shows raising and lowering its count, no more and no fewer", () => {
    type Seen = { readonly raisedBy: Set<string>; readonly loweredBy: Set<string> };
    const seen = Object.fromEntries(CAGE_COUNT_IDS.map((id) => [id, { raisedBy: new Set<string>(), loweredBy: new Set<string>() }])) as Record<(typeof CAGE_COUNT_IDS)[number], Seen>;
    /** One step's move of a count, on the fight or on one foe (by its place on the board, which the step keeps). */
    const step1 = (id: (typeof CAGE_COUNT_IDS)[number], source: "card" | "turn", before: GameState, after: GameState, foe?: number): void => {
      const v = (x: GameState) => (foe === undefined ? total(count(x, id)) : on(x, id, foe));
      const d = v(after) - v(before);
      if (d > 0) seen[id].raisedBy.add(source);
      if (d < 0) seen[id].loweredBy.add(source);
    };
    const playOf = (s: GameState, k: KindKey, at?: number): GameState => play(s, inHand(s, k)[0]!, at === undefined ? null : thingAt(s, at)).state;
    // A moth alone and a big thing beside two moths, each with the starter and every card a source needs.
    const deck: readonly Entry[] = [...STARTER_DECK, "rattle", "turn_it_up", "big_reveal", "air_horn", "lights_out", "creepy_mask", "head_count"];
    const moth = handOf(fightOf("moth", deck), ["surprise", "duck"]);
    step1("fright", "card", moth, playOf(moth, "surprise", 0), 0);
    const panicky = edit(moth, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid, 3));
    for (const id of ["fright", "panic"] as const) {
      step1(id, "card", panicky, playOf(panicky, "duck"), 0);
      step1(id, "turn", panicky, endTurn(panicky, "press").state, 0);
    }
    step1("push", "card", panicky, playOf(panicky, "duck"));
    // A3 r1 (B7): Creepy Mask puts a Spooked on its thing.
    const masked = handOf(fightOf("moth", deck), ["creepy_mask"]);
    step1("spooked", "card", masked, playOf(masked, "creepy_mask", 0), 0);
    step1("push", "turn", panicky, endTurn(panicky, "press").state);
    // The cage's own panic: a card a loose thing counts raises it; a calm and the turn's door lower it, and a burst
    // leaves it.
    const drawn = handOf(edit(fightOf("typing", deck), (es, c) => (putIn(es, c, es.enc.enemies[0]!.uid), (c.bars = 40), (c.own = 3))), ["head_count", "duck"]);
    step1("own", "card", drawn, playOf(drawn, "head_count"));
    step1("own", "card", drawn, playOf(drawn, "duck"));
    step1("own", "turn", drawn, endTurn(drawn, "press").state);
    const short = edit(drawn, (_es, c) => void (c.bars = 0));
    expect(count(endTurn(short, "press").state, "own")).toBe(3);
    // A big card (T5 r9: Hello, Everybody! is Loud 2, under the big line): Lights Out's 5.
    const inside = handOf(edit(fightOf("eyes", deck), (es, c) => putIn(es, c, es.enc.enemies[1]!.uid)), ["lights_out", "air_horn"]);
    for (const id of ["panic"] as const) step1(id, "card", inside, playOf(inside, "lights_out"), 1);
    step1("push", "card", inside, playOf(inside, "lights_out"));
    step1("noise", "card", inside, playOf(inside, "lights_out"));
    const loud = playOf(inside, "lights_out");
    step1("noise", "turn", loud, endTurn(loud, "press").state);
    // A3 r1 fixer: Echo Chamber carries a share of the big noise into the next turn, as that turn starts.
    const echo = handOf(edit(fightOf("eyes", deck, { trophies: ["echo_chamber"] }), (es, c) => putIn(es, c, es.enc.enemies[1]!.uid)), ["lights_out", "air_horn"]);
    const echoed = playOf(echo, "lights_out");
    const next = endTurn(echoed, "press").state;
    step1("noise", "turn", edit(next, (_es, c) => void (c.noise = 0)), next);
    const bars = handOf(edit(fightOf("moths", deck), (_es, c) => void (c.bars = 10)), ["put_up_bars", "rattle"]);
    step1("bars", "card", bars, playOf(bars, "put_up_bars"));
    step1("bars", "card", bars, playOf(bars, "rattle"));
    // A turn's end with the cage empty keeps the bars; a door takes them.
    step1("bars", "turn", bars, endTurn(bars, "press").state);
    const door = edit(bars, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid));
    step1("bars", "turn", door, endTurn(door, "press").state);
    const hype = handOf(edit(fightOf("moths", deck), (_es, c) => void (c.hype = 4)), ["turn_it_up", "big_reveal"]);
    step1("hype", "card", hype, playOf(hype, "turn_it_up"));
    step1("hype", "card", hype, playOf(hype, "big_reveal"));
    // Hype over a door, a burst and two turns' ends with no card played.
    const held = edit(hype, (es, c) => (putIn(es, c, es.enc.enemies[0]!.uid), (c.bars = 10)));
    step1("hype", "turn", held, endTurn(held, "press").state);
    const bursting = edit(hype, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid, 2));
    step1("hype", "turn", bursting, endTurn(endTurn(bursting, "press").state, "press").state);
    // Cornered: a burst raises it on the thing that got out; a later turn's end leaves it.
    const corner = edit(fightOf("moths", []), (es, c) => putIn(es, c, es.enc.enemies[0]!.uid, 2));
    const out = endTurn(corner, "press").state;
    step1("cornered", "turn", corner, out, 0);
    step1("cornered", "turn", out, endTurn(out, "press").state, 0);
    // A card takes it off a thing that got out, where the pack has one that answers Cornered.
    for (const k of (Object.keys(KINDS) as KindKey[]).filter((x) => answersTo(CORNERED, [KINDS[x]]).length > 0)) {
      const out = handOf(edit(fightOf("moths", [...STARTER_DECK, k]), (es, c) => def("cornered").set(es, c as unknown as Json, 1, es.enc.enemies[0]!.uid)), [k]);
      step1("cornered", "card", out, playOf(out, k, 0), 0);
    }

    for (const id of CAGE_COUNT_IDS) {
      const { raisedBy, loweredBy } = def(id).claims;
      expect({ raisedBy: [...seen[id].raisedBy].sort(), loweredBy: [...seen[id].loweredBy].sort() }, id).toEqual({ raisedBy: [...raisedBy].sort(), loweredBy: [...loweredBy].sort() });
    }
  });

  for (const id of CAGE_COUNT_IDS)
    it(`LN232: what the ${id} count's sentence says it does shows when it is taken away on a copy of the fight`, () => {
      const { s, action } = MOVES[id]();
      expect(total(count(s, id))).toBeGreaterThan(0);
      const moves = movesTakingAway(s, action, id);
      for (const d of def(id).claims.does) expect(moves, `${id}: ${JSON.stringify(moves)}`).toContainEqual(expect.objectContaining({ move: d.move, when: d.when }));
    });


  // LN354 (T5 r7): a count the module empties at every turn's end states it (core `CountDef.empties`), so the reading of
  // fights that cannot end does not read it as his work undone; one it does not empty does not state it. The push and
  // the panic are none as every turn starts, played; the bars an empty cage kept stand at a turn's start.
  it("LN354: the push and the panic state that every turn's end empties them, and are none as each turn starts; the bars do not, and stand", () => {
    expect(cage.counts!.filter((c) => c.empties === "turn-end").map((c) => c.id)).toEqual(["panic", "push"]);
    const player = makeBot(fixture, { bot: "greedy" });
    player.reset();
    let s = fightOf("boss", [...STARTER_DECK, "steel_bars", "steel_bars"], { seed: 5 });
    let starts = 0;
    let turn = read(s).enc.turn;
    for (let i = 0; i < 200 && s.screen.screen === "encounter"; i++) {
      if (read(s).enc.turn !== turn) {
        turn = read(s).enc.turn;
        starts++;
        expect([turn, total(count(s, "push")), total(count(s, "panic"))]).toEqual([turn, 0, 0]);
      }
      s = act(s, player.decide(observe(fixture, s), publicModel(fixture, s)).key).state;
    }
    expect(starts).toBeGreaterThan(1);
    // An empty cage keeps its bars into the next turn.
    const kept = endTurn(edit(fightOf("moths", []), (_es, c) => void (c.bars = 9)), "press").state;
    expect(total(count(kept, "bars"))).toBe(9);
  });
});

// A3 r1 fixer: the counts reading (sim counts.ts) read every step but a card's play as the turn, so Give It Away's pick
// from the hand, a choice its play pauses for, read as the turn raising Used up (content.counts-explained: "the turn
// raised it in 10 fights, and its sentence does not say so").
describe("the counts reading reads a choice a card's play pauses for as that card's", () => {
  it("Give It Away's pick raises Used up as a card, never as the turn", () => {
    const r = readCounts(pack, makeBot(pack, { bot: "greedy" }), "give-aways", { seeds: [1, 2], difficulty: "hard", steps: 40, fightTurns: 6, cards: [kindId("give_away"), kindId("give_away"), kindId("give_away")] });
    const used = r.counts.find((c) => c.key === "cage.used")!;
    expect(used.raised.turn).toBe(0);
    expect(used.raised.cards[kindId("give_away")]).toBeGreaterThan(0);
  });
});
