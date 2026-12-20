// The Gang page (T4 unit fall-run): the basic sources as core's setting, and the Unknowns' ways as forced offers on
// core's event stop (story 7.5), through the engine on a map; an Unknown gives a card only for a card given up or at the
// cleaners' price (promise 21's third part).

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, deckCards, eventAt, legalAction, legalActions, newRun, observe, publicSample, seed, step } from "../../../packages/core/src/index.ts";
import { MAP } from "../../stub-map/content/index.ts";
import { choices } from "../bible/story.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { UNKNOWN_AMOUNTS, UNKNOWN_WAYS, fallHub, fallSettings, unknownOrder, unknownPool } from "../mechanics/fall/gang.ts";
import { leanWeight } from "../mechanics/fall/lean.ts";
import { fallRunOf } from "../mechanics/state.ts";
import type { FallRun } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { game, withFallModule } from "./helpers/fixture.ts";

const EVENT = "unknown";

/**
 * The fixture with the fall's setting and weight wired, on the map's fixture rows with an event stop kind; its one act
 * stands for Acts 2 and 3 too, so a stop of a later act's Unknown can end its day.
 */
const mapped: Game = (() => {
  const g = withFallModule(game, { settings: fallSettings, offerWeight: leanWeight });
  const one = g.content.acts[0]!;
  const acts: Game["content"]["acts"] = [one, { ...one, act: 2 }, { ...one, act: 3 }];
  return { ...g, content: { ...g.content, acts, map: { ...MAP, kinds: { ...MAP.kinds, [EVENT]: { does: { does: "prize" }, word: "Unknown", weight: 1 } } } } };
})();

const keys = (s: GameState): string[] => legalActions(mapped, s).map((l) => l.key as string);
const way = (piece: string, i: number): string => `mech:${FALL}:way:${piece}:${i}`;
const gang = (s: GameState): FallRun => fallRunOf(s.run);

function take(s: GameState, key: string): GameState {
  const l = legalAction(mapped, s, key);
  if (l === null) throw new Error(`${key} is not taken here`);
  const r = step(mapped, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
  return r.state;
}

type At = { readonly act?: 1 | 2 | 3; readonly gold?: number; readonly hp?: number };

/**
 * A run standing on an event stop where this Unknown is dealt: the map's first stop made an event stop, and the act's
 * Unknowns before it in the keyed order planted as met elsewhere (so the order deals this one next).
 */
function atUnknown(piece: string, at: At = {}): GameState {
  const s = cloneState(newRun(mapped, { seed: seed(1), difficulty: "regular" }));
  const act = at.act ?? 1;
  s.run.act = act;
  if (at.gold !== undefined) s.run.gold = at.gold;
  if (at.hp !== undefined) s.run.hp = at.hp;
  const map = s.run.map!;
  const first = map.stops[0]!;
  s.run.map = { ...map, stops: map.stops.map((x) => (x.id === first.id ? { ...x, kind: EVENT, case: null } : x)) };
  const order = unknownOrder(s.run);
  const k = order.indexOf(piece);
  if (k < 0) throw new Error(`${piece} is not in act ${act}'s pool`);
  const r: FallRun = { kit: [], met: order.slice(0, k).map((p, i) => ({ act, stop: `elsewhere${i}`, piece: p })) };
  s.run.mech = { ...s.run.mech, [FALL]: r as unknown as Json };
  return take(s, `travel:${first.id}`);
}

/** Whether the stop's day has ended: no Unknown's offer is listed and the map goes on. */
function dayEnded(s: GameState): void {
  expect(eventAt(mapped, s.run)).toBeNull();
  expect(keys(s).some((k) => k.startsWith(`mech:${FALL}:`) && k !== `mech:${FALL}:button`)).toBe(false);
  expect(keys(s).some((k) => k.startsWith("travel:"))).toBe(true);
}

/** The card uid an offer's key ends with (`give:<uid>`, `practise:<uid>`, `out:<uid>`). */
const uidOf = (k: string): CardUid => Number(k.split(":").at(-1)) as CardUid;

/** A finite offer's worth to the cheap run policy. */
function worth(payload: string): number {
  const w = fallHub.leave?.worth;
  if (w === undefined) throw new Error("the Gang page states no worth");
  return w(game, payload);
}

const count = (s: GameState, key: string): number => deckCards(s.run).filter((c) => c.card === idOf(key)).length;

describe("the basic sources", () => {
  const board = newRun(mapped, { seed: seed(1), difficulty: "regular" });

  it("are a setting on the board: add one of any colour, take one out while the deck holds one", () => {
    const v = observe(mapped, board).screen;
    if (v.view !== "board") throw new Error(v.view);
    expect(v.settings?.map((x) => x.name)).toEqual(["Add a Glow Source", "Take out a Glow Source", "Add a Drift Source", "Take out a Drift Source", "Add a Heat Source"]);
    expect(v.settings?.[0]?.now).toBe("3 Glow Sources");
    expect(keys(board).some((k) => k.startsWith("setting:"))).toBe(false);
    const heat = take(board, `setting:${FALL}:add:heat`);
    expect(count(heat, "source-heat")).toBe(1);
    const none = take(heat, `setting:${FALL}:remove:heat`);
    expect(count(none, "source-heat")).toBe(0);
    expect(deckCards(none.run).length).toBe(deckCards(board.run).length);
  });

  it("taking one out takes the newest of its colour", () => {
    const added = take(board, `setting:${FALL}:add:glow`);
    const newest = Math.max(...deckCards(added.run).filter((c) => c.card === idOf("source-glow")).map((c) => c.uid)) as CardUid;
    const after = take(added, `setting:${FALL}:remove:glow`);
    expect(after.run.deck[newest]).toBeUndefined();
    expect(count(after, "source-glow")).toBe(3);
  });
});

describe("an Unknown", () => {
  it("the act's pool holds the story's Unknowns with two ways or more that core can do", () => {
    expect([...unknownPool(1)].sort()).toEqual(["a1-hatchets", "a1-lanterns", "a1-net", "a1-swarm"]);
    expect([...unknownPool(2)].sort()).toEqual(["a2-left", "a2-rainbows", "a2-snow", "a2-trick"]);
    expect([...unknownPool(3)].sort()).toEqual(["a3-lake", "a3-walkers", "a3-warm"]);
    // Every Unknown's ways are the story's, one for one.
    for (const [piece, ways] of Object.entries(UNKNOWN_WAYS)) expect(ways.length, piece).toBe(choices[piece]?.length);
  });

  // T5's job stopped at its first chunk on this (2026-12-20): the Unknown a stop showed was read from the run's seed, and
  // the sim's lookahead player values each way on copies of the state whose hidden parts, the seed among them, are drawn
  // again. A copy showed another Unknown and refused the way the page listed ("lookahead option mech was rejected").
  it("an Unknown on the page is the same in every copy that draws the run's hidden parts again, and its ways are taken there", () => {
    for (const act of [1, 2, 3] as const) {
      const piece = unknownOrder(atUnknown(unknownPool(act)[0]!, { act }).run)[0]!;
      const s = atUnknown(piece, { act });
      const ways = keys(s).filter((k) => k.startsWith(`mech:${FALL}:way:`));
      expect(ways.length, piece).toBeGreaterThanOrEqual(2);
      for (let k = 1; k <= 8; k++) {
        const copy = publicSample(mapped, s, seed(1000 + k));
        expect(copy.run.seed).not.toBe(s.run.seed);
        expect(legalActions(mapped, copy).map((l) => l.key as string).filter((x) => x.startsWith(`mech:${FALL}:way:`)), `${piece}, copy ${k}`).toEqual(ways);
        const taken = step(mapped, copy, legalAction(mapped, s, ways[0]!)!.action, { events: false });
        expect(taken.ok, `${piece}, copy ${k}`).toBe(true);
      }
    }
  });

  it("stands on an event stop: its ways are the only offers, each forced, named as the story names them", () => {
    const s = atUnknown("a1-lanterns");
    expect(s.screen.screen).toBe("board");
    expect(keys(s)).toEqual([way("a1-lanterns", 0), way("a1-lanterns", 1), way("a1-lanterns", 2)]);
    const v = observe(mapped, s).screen;
    if (v.view !== "board") throw new Error(v.view);
    expect(v.hub?.map((h) => [h.name, h.price])).toEqual([
      ["Lead them a while", `${mapped.content.economy.cardPrice.common} catch`],
      ["Eat a few", "free"],
      ["Catch some for later", "free"],
    ]);
  });

  it("a way taken does what it says and ends the stop's day; the next Unknown of the act is another", () => {
    const s = atUnknown("a1-lanterns");
    const after = take(s, way("a1-lanterns", 2));
    expect(after.run.gold).toBe(s.run.gold + UNKNOWN_AMOUNTS.someCatch);
    dayEnded(after);
    expect(gang(after).met?.at(-1)).toEqual({ act: 1, stop: s.run.map!.at, piece: "a1-lanterns" });
    expect(gang(after).pending).toBeUndefined();
  });

  it("a way that brings a kit piece adds it to the kit, and a price in health never takes her below 1", () => {
    const s = atUnknown("a1-net", { hp: 2 });
    const after = take(s, way("a1-net", 0));
    expect(fallRunOf(after.run).kit).toEqual(["kit-freed"]);
    expect(after.run.hp).toBe(1);
    dayEnded(after);
  });

  it("a way is dealt only when it can be taken on arrival: no card at the cleaners' price without the catch", () => {
    const price = mapped.content.economy.cardPrice.common;
    expect(keys(atUnknown("a1-lanterns", { gold: price - 1 }))).toEqual([way("a1-lanterns", 1), way("a1-lanterns", 2)]);
  });

  it("promise 21: an Unknown gives a card only for a card given up or at the cleaners' price", () => {
    for (const [piece, ways] of Object.entries(UNKNOWN_WAYS))
      for (const w of ways) {
        if (w.gain.get !== "pick") continue;
        const takes = w.cost.pay === "follower" || w.cost.pay === "trick" || (w.cost.pay === "catch" && w.cost.size === "cleaners");
        expect(takes, `${piece}: ${JSON.stringify(w)}`).toBe(true);
      }
  });

  it("promise 21: at the cleaners' price, the catch is paid first and then one of three cards is taken", () => {
    const price = mapped.content.economy.cardPrice.common;
    const s = atUnknown("a1-lanterns");
    const paid = take(s, way("a1-lanterns", 0));
    expect(paid.run.gold).toBe(s.run.gold - price);
    const offers = keys(paid);
    expect(offers.length).toBe(3);
    expect(offers.every((k) => k.startsWith(`mech:${FALL}:take:`))).toBe(true);
    const card = offers[0]!.slice(`mech:${FALL}:take:`.length);
    const after = take(paid, offers[0]!);
    expect(deckCards(after.run).length).toBe(deckCards(s.run).length + 1);
    expect(deckCards(after.run).some((c) => c.card === card)).toBe(true);
    dayEnded(after);
  });

  it("promise 21: for a follower given up, one of three is taken; and the sea pigs come to the whale whatever is chosen", () => {
    const s = atUnknown("a3-walkers", { act: 3 });
    const given = take(s, way("a3-walkers", 1));
    const gives = keys(given);
    expect(gives.length).toBeGreaterThan(0);
    expect(gives.every((k) => k.startsWith(`mech:${FALL}:give:`))).toBe(true);
    const gaveUp = uidOf(gives[0]!);
    const taking = take(given, gives[0]!);
    expect(taking.run.deck[gaveUp]).toBeUndefined();
    const offers = keys(taking);
    expect(offers.length).toBe(3);
    const after = take(taking, offers[0]!);
    expect(deckCards(after.run).length).toBe(deckCards(s.run).length);
    expect(fallRunOf(after.run).kit).toEqual(["kit-pigs"]);
    dayEnded(after);
    // A way that gives no card brings them too.
    expect(fallRunOf(take(atUnknown("a3-walkers", { act: 3 }), way("a3-walkers", 0)).run).kit).toEqual(["kit-pigs"]);
  });

  it("a card practised: health paid, then a card of the deck chosen goes up a tier; no basic source is offered", () => {
    const s = atUnknown("a1-hatchets");
    const paid = take(s, way("a1-hatchets", 0));
    expect(paid.run.hp).toBe(s.run.hp - UNKNOWN_AMOUNTS.littleHealth);
    const offers = keys(paid);
    expect(offers.every((k) => k.startsWith(`mech:${FALL}:practise:`))).toBe(true);
    const uids = offers.map(uidOf);
    expect(uids.some((u) => paid.run.deck[u]!.card.startsWith("source_"))).toBe(false);
    const after = take(paid, offers[0]!);
    expect(after.run.deck[uids[0]!]!.tier).toBe(paid.run.deck[uids[0]!]!.tier + 1);
    dayEnded(after);
  });

  it("a card left out: catch paid, then a card of the deck chosen leaves it; no basic source is offered", () => {
    const s = atUnknown("a1-hatchets");
    const paid = take(s, way("a1-hatchets", 1));
    expect(paid.run.gold).toBe(s.run.gold - UNKNOWN_AMOUNTS.littleCatch);
    const offers = keys(paid);
    expect(offers.every((k) => k.startsWith(`mech:${FALL}:out:`))).toBe(true);
    const uids = offers.map(uidOf);
    expect(uids.some((u) => paid.run.deck[u]!.card.startsWith("source_"))).toBe(false);
    const after = take(paid, offers[0]!);
    expect(after.run.deck[uids[0]!]).toBeUndefined();
    dayEnded(after);
  });

  it("each way is a finite offer the players may leave, by its gain less its price", () => {
    for (const [piece, ways] of Object.entries(UNKNOWN_WAYS)) ways.forEach((_, i) => expect(Number.isFinite(worth(`way:${piece}:${i}`)), `${piece} ${i}`).toBe(true));
  });
});
