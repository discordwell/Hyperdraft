// The events (A4 r3, the author of act three, 2026-12-19; LN469, LN480): content/events.ts's pool, played by the
// course's acts between fights (mechanics/course/events.ts) at the map's event stops (content/map.ts `bench`).

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, MapState, MapStop } from "../../../packages/core/src/index.ts";
import { cloneState, initialRun, legalAction, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { EVENTS, betOf, walksOn } from "../content/events.ts";
import type { Change, EventDef } from "../content/events.ts";
import { choicePayload, eventHere, metOf } from "../mechanics/course/events.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE } from "../mechanics/types.ts";
import type { CourseRun } from "../mechanics/types.ts";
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
});

describe("an event stop on the map", () => {
  const stops = eventStops(60);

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
    expect(given(holding(...deck))).toEqual({ said: "your level 2 Cairn for a rare keepsake", gone: [4], got: ["rare"] });
    expect(given(holding(deck[0]!, deck[4]!))).toMatchObject({ gone: [5] });
    // With nothing but starters there is no swap, and his price in gold stands.
    const bare = holding(deck[0]!, deck[1]!);
    expect(given(bare)).toBeNull();
    expect(mechKeys(bare)).toContain(buy);
  });
});
