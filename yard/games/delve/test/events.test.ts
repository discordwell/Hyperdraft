// The events (A4 r3, the author of act three, 2026-12-19; LN469, LN480): content/events.ts's pool, played by the
// course's acts between fights (mechanics/course/events.ts) at the map's event stops (content/map.ts `bench`).

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, MapState, MapStop } from "../../../packages/core/src/index.ts";
import { cloneState, initialRun, legalAction, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { EVENTS, EVENT_SAYS, betOf, givesOf, walksOn } from "../content/events.ts";
import type { Change, EventChoice, EventDef } from "../content/events.ts";
import type { DigDef } from "../content/digs.ts";
import { DIGS } from "../content/digs.ts";
import { BENCH } from "../content/map.ts";
import { outPayload, swingPayload } from "../mechanics/course/digsite.ts";
import { GO_ON, choicePayload, eventHere, getsWords, isTrap, metOf, priceWords } from "../mechanics/course/events.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE } from "../mechanics/types.ts";
import type { CourseRun } from "../mechanics/types.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { flat } from "./helpers/course-fixture.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

const ACTS = [1, 2, 3] as const;
const EVENT_KIND = "bench";

/** Each act's map on run seed `n`, as a run of that seed makes it. */
function mapsOf(n: number): MapState[] {
  const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
  return ACTS.map((act) => makeMap(game, { ...run, act }, act));
}

/** A run of seed `n` on the board of act `act`'s map, one row before `stop`, with what the course's run state holds. */
function before(n: number, act: 1 | 2 | 3, stop: MapStop, map: MapState, more: Partial<GameState["run"]> = {}, course: Partial<CourseRun> = {}): GameState {
  const s = cloneState(intoFirstFight(game, newRun(game, { seed: seed(n), difficulty: "regular" })));
  s.screen = { screen: "board" };
  Object.assign(s.run, { act, day: stop.row, ...more });
  const m = structuredClone(map);
  m.at = stop.row === 0 ? null : m.stops.find((x) => x.row === stop.row - 1 && x.to.includes(stop.id))!.id;
  s.run.map = m;
  s.run.mech = { ...(s.run.mech ?? {}), [COURSE]: { ...((s.run.mech?.[COURSE] ?? { ore: {} }) as object), ...course } };
  return s;
}

/** Steps by an action's key, or fails the test. */
function act(s: GameState, key: string): { readonly state: GameState; readonly events: GameEvent[] } {
  const a = legalAction(game, s, key);
  if (a === null) throw new Error(`${key} is not legal here: ${observe(game, s).legal.map((l) => l.key).join(", ")}`);
  const r = step(game, s, a.action);
  if (!r.ok) throw new Error(`${key} failed: ${JSON.stringify(r.rejected)}`);
  return { state: r.state, events: flat(r.events) };
}

/** Every event stop of the first `seeds` seeds' maps, with its map. */
function eventStops(seeds: number): { readonly n: number; readonly act: 1 | 2 | 3; readonly map: MapState; readonly stop: MapStop }[] {
  const out: { n: number; act: 1 | 2 | 3; map: MapState; stop: MapStop }[] = [];
  for (let n = 1; n <= seeds; n++) {
    mapsOf(n).forEach((map, i) => {
      for (const stop of map.stops) if (stop.kind === EVENT_KIND) out.push({ n, act: ACTS[i]!, map, stop });
    });
  }
  return out;
}

const keyOf = (payload: string): string => `mech:${COURSE}:${payload}`;
const courseRun = (s: GameState): CourseRun => s.run.mech![COURSE] as CourseRun;
const mechKeys = (s: GameState): string[] => observe(game, s).legal.map((l) => l.key as string).filter((k) => k.startsWith("mech:"));

describe("the pool (LN469, LN480)", () => {
  it("is drawn from the map's event stops, which say what they are before they are reached", () => {
    expect(game.content.map!.kinds[EVENT_KIND]!.does).toEqual({ does: "event", says: EVENT_SAYS });
  });

  // 2026-12-19, LN469 (the owner: "there should be a random pool, each with like 2-3 options. guaranteed getting a card
  // really loses its luster in the end"): every event offers two or three choices, and Walk on is one of them.
  it("every event that is not dug offers two or three choices, one of them Walk on, each act's pool at least four", () => {
    for (const e of EVENTS) {
      if (e.dig !== undefined) {
        expect([e.id, e.choices]).toEqual([e.id, []]);
        continue;
      }
      expect([e.id, e.choices.length >= 2 && e.choices.length <= 3]).toEqual([e.id, true]);
      expect([e.id, e.choices.filter(walksOn).length]).toEqual([e.id, 1]);
    }
    for (const a of ACTS) expect([a, EVENTS.filter((e) => e.acts.includes(a)).length >= 4]).toEqual([a, true]);
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(EVENTS.length);
  });

  // 2026-12-23, as asked: an event is a place, and says one short sentence at most, only where its picture and its buttons
  // do not show what is there. Nobody of the story is named in one.
  it("says one short sentence at most and names nobody a run never meets", () => {
    for (const e of EVENTS) {
      const words = [e.name, e.opening ?? "", ...e.choices.flatMap((c) => [c.label, ...(betOf(c) ?? []).map((o) => o.says ?? "")])];
      expect([e.id, words.filter((w) => /\b(Tansy|Keld|Marl)\b/.test(w))]).toEqual([e.id, []]);
      expect([e.id, (e.opening ?? "").split(/\s+/).length <= 12, (e.opening ?? "").split(/[.!?](?:\s|$)/).filter((x) => x !== "").length <= 1]).toEqual([e.id, true, true]);
    }
  });

  // 2026-12-19, LN480 (the maintainer): no choice simply hands over a card; a choice costs or bets.
  it("no choice gives anything for nothing: each but Walk on has a price or is a gamble, and a gamble can go badly", () => {
    const bad = (xs: readonly Change[]): boolean => xs.length === 0 || xs.some((x) => (x.k === "hp" || x.k === "gold") && x.n < 0);
    for (const e of EVENTS)
      for (const c of e.choices) {
        if (walksOn(c)) continue;
        const bet = betOf(c);
        expect([e.id, c.label, c.pays.length > 0 || bet !== null]).toEqual([e.id, c.label, true]);
        if (bet !== null && c.pays.length === 0) expect([e.id, c.label, bet.some((o) => bad(o.gets))]).toEqual([e.id, c.label, true]);
      }
  });

  it("the cards the events make are the bench's, each for a price, on a gamble, or dug for", () => {
    const dug = Object.values(DIGS).flatMap((d: DigDef) => Object.values(d.finds).map((f) => f.gives));
    const made = new Set([...dug, ...EVENTS.flatMap((e) => e.choices.flatMap((c) => [...givesOf(c), ...(betOf(c)?.flatMap((o) => o.gets) ?? [])]))].flatMap((x) => (x.k === "card" ? [x.kind] : [])));
    expect([...made].sort()).toEqual([...BENCH].sort());
  });

  it("a gamble's words name every way it falls, with its odds", () => {
    const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
    const cottage = EVENTS.find((e) => e.id === "cottage")!;
    expect(getsWords(game, run, cottage.choices[1]!)).toBe("2 in 3: 35 gold; 1 in 3: lose 6 health");
    for (const e of EVENTS)
      for (const c of e.choices) {
        const bet = betOf(c);
        if (bet !== null) expect([e.id, getsWords(game, run, c).split("; ").length]).toEqual([e.id, bet.length]);
      }
  });
});

describe("an event stop on the map", () => {
  const stops = eventStops(60);
  /** The first stop of an act whose event has choices (one that is dug has a test of its own: dig-events.test.ts). */
  const choosing = (a: 1 | 2 | 3) => stops.find((y) => {
    if (y.act !== a) return false;
    const at = act(before(y.n, y.act, y.stop, y.map, { gold: 200 }), `travel:${y.stop.id}`).state;
    return eventHere(game, at.run, at.run.mech?.[COURSE] ?? null)!.def.dig === undefined;
  })!;

  it("stands on most runs' maps, about one an act", () => {
    expect(stops.length / 60).toBeGreaterThan(1.5);
  });

  // Regression (A4 r3; LN469): Keld's bench stood here and opened a card for the taking (core prize `cards`), the
  // Cairn taken for nothing. Every act at an event stop that adds a card to the deck now takes health, gold or a card,
  // or was a gamble.
  it("no act there adds a card to the deck for nothing", () => {
    let cards = 0;
    for (const x of stops.slice(0, 40)) {
      const s = before(x.n, x.act, x.stop, x.map, { gold: 200 });
      const at = act(s, `travel:${x.stop.id}`).state;
      const here = eventHere(game, at.run, at.run.mech?.[COURSE] ?? null);
      for (const key of observe(game, at).legal.map((l) => l.key as string)) {
        const { state, events } = act(at, key);
        const gained = events.filter((e) => e.e === "cardGained").length;
        if (gained === 0) continue;
        cards += gained;
        const paid = events.some((e) => (e.e === "hp" && e.delta < 0) || (e.e === "gold" && e.delta < 0) || e.e === "cardRemoved");
        const m = metOf(courseRun(state)).at(-1);
        const bet = here === null || m?.choice === undefined ? null : betOf(here.def.choices[m.choice]!);
        expect([x.n, x.act, key, paid || bet !== null]).toEqual([x.n, x.act, key, true]);
      }
    }
    expect(cards).toBeGreaterThan(0);
  });

  it("the board waits on the event as the run comes to it: only its choices, then Go on, then the way on", () => {
    const x = choosing(1);
    const s = before(x.n, x.act, x.stop, x.map, { gold: 200 });
    const at = act(s, `travel:${x.stop.id}`).state;
    expect(at.screen.screen).toBe("board");
    const here = eventHere(game, at.run, at.run.mech?.[COURSE] ?? null)!;
    const keys = observe(game, at).legal.map((l) => l.key as string);
    expect(keys.every((k) => k.startsWith(`mech:${COURSE}:event:${here.def.id}:`))).toBe(true);
    expect(keys).toContain(keyOf(choicePayload(here.def, here.def.choices.findIndex(walksOn) === -1 ? 0 : here.def.choices.findIndex((c) => !walksOn(c)))));
    // The text game names the event and each choice with its price.
    const text = renderObservation(observe(game, at));
    expect(text).toContain(here.def.name);
    const taken = act(at, keys.find((k) => k !== keyOf(choicePayload(here.def, here.def.choices.findIndex(walksOn))))!).state;
    expect(mechKeys(taken)).toEqual([keyOf(GO_ON)]);
    const on = act(taken, keyOf(GO_ON)).state;
    expect(mechKeys(on).some((k) => k.includes(":event:"))).toBe(false);
    expect(metOf(courseRun(on))).toEqual([expect.objectContaining({ act: 1, stop: x.stop.id, event: here.def.id, on: true })]);
  });

  it("Walk on takes nothing and goes on at once", () => {
    const x = choosing(2);
    const s = before(x.n, x.act, x.stop, x.map, { gold: 200 });
    const at = act(s, `travel:${x.stop.id}`).state;
    const here = eventHere(game, at.run, at.run.mech?.[COURSE] ?? null)!;
    const { state, events } = act(at, keyOf(choicePayload(here.def, here.def.choices.findIndex(walksOn))));
    expect(events.filter((e) => e.e === "hp" || e.e === "gold" || e.e === "cardGained" || e.e === "cardRemoved" || e.e === "relic")).toEqual([]);
    expect(mechKeys(state).some((k) => k.includes(":event:"))).toBe(false);
  });

  it("which event stands there is drawn at random from the act's pool, every one of them met on some seed", () => {
    const seen = new Map<number, Set<string>>();
    for (const x of stops) {
      const s = before(x.n, x.act, x.stop, x.map, { gold: 200 });
      const at = act(s, `travel:${x.stop.id}`).state;
      const here = eventHere(game, at.run, at.run.mech?.[COURSE] ?? null);
      if (here === null) throw new Error(`seed ${x.n} act ${x.act}: no event at ${x.stop.id}`);
      expect(here.def.acts).toContain(x.act);
      seen.set(x.act, (seen.get(x.act) ?? new Set()).add(here.def.id));
    }
    for (const a of ACTS) expect([a, [...(seen.get(a) ?? [])].sort()]).toEqual([a, EVENTS.filter((e) => e.acts.includes(a)).map((e) => e.id).sort()]);
  });

  it("the event at a stop stays as the run's seed changes (the search's futures), and none is met twice in a run", () => {
    const x = stops.find((y) => y.act === 2)!;
    const at = act(before(x.n, x.act, x.stop, x.map, { gold: 200 }), `travel:${x.stop.id}`).state;
    const r = at.run.mech?.[COURSE] ?? null;
    const here = eventHere(game, at.run, r)!;
    expect(eventHere(game, { ...at.run, seed: seed(x.n + 9999) }, r)!.def.id).toBe(here.def.id);
    // Every other event of the act met before: the one left, or none once that is met too.
    const others = EVENTS.filter((e) => e.acts.includes(2) && e.id !== here.def.id);
    const allBut = { ore: {}, met: others.map((e, i) => ({ act: 1, stop: `x${i}`, event: e.id, choice: 0, on: true as const })) };
    expect(eventHere(game, at.run, allBut)!.def.id).toBe(here.def.id);
    const all = { ore: {}, met: [...allBut.met, { act: 1, stop: "y", event: here.def.id, choice: 0, on: true as const }] };
    expect(eventHere(game, at.run, all)).toBeNull();
  });
});

describe("each choice does what its words say", () => {
  /** An event's stop on some seed's map in an act it stands in, with the run made to meet that event there. */
  function meet(e: EventDef): GameState {
    const a = e.acts[0]!;
    for (const x of eventStops(80)) {
      if (x.act !== a) continue;
      // The other events of the act met, so the draw comes to this one.
      const met = EVENTS.filter((o) => o.id !== e.id).map((o, i) => ({ act: 9, stop: `m${i}`, event: o.id, choice: 0, on: true as const }));
      const s = before(x.n, a, x.stop, x.map, { gold: 300, hp: 60 }, { met });
      // Two cards she took, for a keeper that picks one out.
      const one = Object.values(s.run.deck)[0]!;
      for (const [i, kind] of (["cairn", "hone"] as const).entries()) s.run.deck[(901 + i) as typeof one.uid] = { ...one, card: kindId(kind), uid: (901 + i) as typeof one.uid };
      const at = act(s, `travel:${x.stop.id}`).state;
      if (eventHere(game, at.run, at.run.mech?.[COURSE] ?? null)?.def.id === e.id) return at;
    }
    throw new Error(`no stop came to ${e.id}`);
  }

  const sumOf = (all: readonly Change[], k: Change["k"]): number => all.filter((x) => x.k === k).length;
  const total = (s: GameState) => Object.values((courseRun(s).ore ?? {}) as Record<string, number>).reduce((a, n) => a + n, 0);

  for (const e of EVENTS)
    e.choices.forEach((c: EventChoice, i) => {
      if (walksOn(c)) return;
      it(`${e.name}: ${c.label}`, () => {
        const at = meet(e);
        const s0 = cloneState(at);
        const { state } = act(at, keyOf(choicePayload(e, i)));
        const m = metOf(courseRun(state)).at(-1)!;
        expect([m.event, m.choice]).toEqual([e.id, i]);
        const gets = betOf(c)?.[m.fell!]?.gets ?? givesOf(c);
        const all = [...c.pays, ...gets];
        const sum = (k: Change["k"]) => all.reduce((a, x) => a + (x.k === k ? (x as { readonly n: number }).n : 0), 0);
        const healed = Math.min(sum("hp"), s0.run.maxHp - s0.run.hp);
        expect(state.run.hp - s0.run.hp).toBe(sum("hp") > 0 ? healed : sum("hp"));
        expect(state.run.gold - s0.run.gold).toBe(sum("gold"));
        expect(total(state) - total(s0)).toBe(sum("ore"));
        expect(((courseRun(state) as { free?: number }).free ?? 0) - ((courseRun(s0) as { free?: number }).free ?? 0)).toBe(sum("raise"));
        const kinds = (s: GameState, k: string) => Object.values(s.run.deck).filter((d) => d.card === kindId(k as never)).length;
        for (const x of all) if (x.k === "card") expect(kinds(state, x.kind) - kinds(s0, x.kind)).toBe(all.filter((y) => y.k === "card" && y.kind === x.kind).length);
        const cards = (s: GameState) => Object.keys(s.run.deck).length;
        expect(cards(state) - cards(s0)).toBe(sumOf(all, "card") - sumOf(all, "picked"));
        expect(state.run.relics.length - s0.run.relics.length).toBe(all.filter((x) => x.k === "keepsake").length);
        expect(mechKeys(state)).toEqual([keyOf(GO_ON)]);
      });
    });

  // Regression (a fresh player, 2026-12-23): the Tinker swapped a keepsake for a Brace, "a card I paid 75 gold to be rid of,
  // so this choice costs less than nothing; no choice at all"; Keld's Fire took a Pick or a Mattock for raises.
  it("a card given up is one she took and holds dear, never a starter: the second best, named before the choice, and for more than gold buys", () => {
    const tinker = EVENTS.find((e) => e.id === "tinker")!;
    const [buy, swap] = [0, 1].map((i) => keyOf(choicePayload(tinker, i))) as [string, string];
    const at = meet(tinker);
    const card = (kind: KindKey, tier: number, uid: number) => ({ ...Object.values(at.run.deck)[0]!, card: kindId(kind), tier, uid: uid as never });
    const holding = (...cards: ReturnType<typeof card>[]): GameState => {
      const s = cloneState(at);
      s.run.deck = Object.fromEntries(cards.map((c) => [c.uid, c]));
      return s;
    };
    const given = (s: GameState) => {
      const { screen } = observe(game, s);
      const offer = screen.view === "board" ? screen.hub?.find((h) => h.key === swap) : undefined;
      if (offer === undefined) return null;
      const { state, events } = act(s, swap);
      const gone = Object.values(s.run.deck).filter((c) => state.run.deck[c.uid] === undefined).map((c) => c.uid as number);
      const got = events.flatMap((e) => (e.e === "relic" ? [game.content.relics[e.relic]!.rarity] : []));
      return { said: `${offer.price} for ${offer.gives}`, gone, got };
    };
    // Starters raised high are passed over, and her best is left her.
    const deck = [card("pick", 4, 1), card("brace", 3, 2), card("guide", 3, 3), card("cairn", 2, 4), card("hone", 1, 5)];
    expect(given(holding(...deck))).toEqual({ said: "your bluesilver Cairn for a rare keepsake", gone: [4], got: ["rare"] });
    expect(given(holding(deck[0]!, deck[4]!))).toMatchObject({ gone: [5] });
    // With nothing but starters there is no swap, and his price in gold stands.
    const bare = holding(deck[0]!, deck[1]!);
    expect(given(bare)).toBeNull();
    expect(mechKeys(bare)).toContain(buy);
  });

  it("a gamble falls each of its ways on some seed", () => {
    for (const e of EVENTS)
      e.choices.forEach((c, i) => {
        const bet = betOf(c);
        if (bet === null) return;
        const fell = new Set<number>();
        const at = meet(e);
        for (let k = 0; k < 40 && fell.size < bet.length; k++) {
          const s = cloneState(at);
          Object.assign(s.run, { seed: seed(1000 + k) });
          fell.add(metOf(courseRun(act(s, keyOf(choicePayload(e, i))).state)).at(-1)!.fell!);
        }
        expect([e.id, i, fell.size]).toEqual([e.id, i, bet.length]);
      });
  });

  it("a choice the run cannot pay is not offered, health is paid only while some is left, and no event stands with nothing to take", () => {
    const bench = EVENTS.find((e) => e.id === "bench")!;
    const walk = (e: EventDef) => keyOf(choicePayload(e, e.choices.findIndex(walksOn)));
    const poor = cloneState(meet(bench));
    poor.run.gold = 40;
    expect(mechKeys(poor).sort()).toEqual([keyOf(choicePayload(bench, 1)), walk(bench)].sort());
    // At 6 health the climb to Tansy (4) can be paid, and a night that may take 6 cannot.
    const camp = EVENTS.find((e) => e.id === "camp")!;
    const weak = cloneState(meet(camp));
    weak.run.hp = 6;
    expect(mechKeys(weak).sort()).toEqual([keyOf(choicePayload(camp, 1)), walk(camp)].sort());
    // With 10 gold the bench has nothing but Walk on: it is not drawn, and with every other event met, none stands.
    poor.run.gold = 10;
    expect(eventHere(game, poor.run, poor.run.mech?.[COURSE] ?? null)).toBeNull();
    expect(mechKeys(poor).some((k) => k.includes(":event:"))).toBe(false);
  });
});

// The sim's bold player (packages/sim/src/habits.ts) takes every gift with a catch, which the course names (core `HubActs.trap`).
describe("the gifts with a catch", () => {
  it("are the choices whose own words take health, or may, for something else: no trade in gold, ore or cards, and no Walk on", () => {
    const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
    const said = EVENTS.map((e) => e.choices.map((c) => priceWords(game, run, c).includes("health") || /lose [0-9]+ health/.test(getsWords(game, run, c))));
    expect(EVENTS.map((e) => e.choices.map((_, i) => isTrap(choicePayload(e, i))))).toEqual(said);
    expect(said.flat().filter(Boolean).length).toBeGreaterThan(3);
    // Every swing at one that is dug is heard, and what hears it may wake.
    for (const e of EVENTS) if (e.dig !== undefined) expect([e.id, isTrap(swingPayload(e.id, 3)), isTrap(outPayload(e.id))]).toEqual([e.id, true, false]);
    expect(isTrap("event:camp:b3")).toBe(false);
    for (const other of [GO_ON, "raise:3", "event:nowhere:0"]) expect(isTrap(other)).toBe(false);
  });

  it("are taken by the bold player at every event that offers one, where the player under it walks on when hurt", () => {
    const bold = makeBot(game, { bot: "greedy", habits: "bold" });
    const plain = makeBot(game, { bot: "greedy" });
    let offered = 0;
    let walked = 0;
    for (const x of eventStops(30)) {
      const s = act(before(x.n, x.act, x.stop, x.map, { hp: 12 }), `travel:${x.stop.id}`).state;
      const gifts = mechKeys(s).filter((k) => isTrap(k.slice(keyOf("").length)));
      if (gifts.length === 0) continue;
      offered++;
      expect(gifts).toContain(bold.decide(observe(game, s), publicModel(game, s)).key);
      if (!gifts.includes(plain.decide(observe(game, s), publicModel(game, s)).key)) walked++;
    }
    expect(offered).toBeGreaterThan(10);
    expect(walked).toBeGreaterThan(0);
  });
});
