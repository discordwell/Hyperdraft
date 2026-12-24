// Between fights beside the map's own stops: an Unknown's ways as forced offers on core's event stop, through the engine
// on the pack's own map, and a card practised at the shop once cards can stay at home.

import { describe, expect, it } from "vitest";
import type { CardId, CardUid, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, deckCards, eventAt, legalAction, legalActions, observe, publicSample, seed, step } from "../../../packages/core/src/index.ts";
import { choices } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { STOP } from "../content/keys.ts";
import { UNKNOWN_WAYS, unknownOrder, unknownPool } from "../mechanics/fall/gang.ts";
import { plainSources } from "../mechanics/fall/button.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallRunOf } from "../mechanics/state.ts";
import type { FallRun } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { events } from "../wiki/events.ts";
import { terms } from "../wiki/terms.ts";
import { collecting, fresh, plain, runOf, shopping, take as takeIn, taking, uidOf as uidIn } from "./helpers/run.ts";

const mapped = collecting(false);
const amounts = fallTuning(mapped).unknown;
const keys = (s: GameState, g = mapped): string[] => legalActions(g, s).map((l) => l.key as string);
const way = (piece: string, i: number): string => `mech:${FALL}:way:${piece}:${i}`;
/** Every act is held to say what it did: its events add up to the new state. */
const take = (s: GameState, key: string, g = mapped): GameState => takeIn(g, s, key);

type At = { readonly act?: 1 | 2 | 3; readonly gold?: number; readonly hp?: number };

/**
 * A run standing on an event stop where this Unknown is dealt: the map's first stop made an event stop, and the act's
 * Unknowns before it in the order planted as met elsewhere.
 */
function atUnknown(piece: string, at: At = {}, g = mapped): GameState {
  const s = cloneState(fresh(g));
  const act = at.act ?? 1;
  s.run.act = act;
  if (at.gold !== undefined) s.run.gold = at.gold;
  if (at.hp !== undefined) s.run.hp = at.hp;
  const map = s.run.map!;
  const first = map.stops[0]!;
  s.run.map = { ...map, stops: map.stops.map((x) => (x.id === first.id ? { ...x, kind: STOP.unknown, case: null } : x)) };
  const order = unknownOrder(s.run);
  const k = order.indexOf(piece);
  if (k < 0) throw new Error(`${piece} is not in act ${act}'s pool`);
  const r: FallRun = { ...runOf(s), met: order.slice(0, k).map((p, i) => ({ act, stop: `elsewhere${i}`, piece: p })) };
  s.run.mech = { ...s.run.mech, [FALL]: r as unknown as Json };
  return take(s, `travel:${first.id}`, g);
}

/** Whether the stop's day has ended: no Unknown's offer is listed and the map goes on. */
function dayEnded(s: GameState): void {
  expect(eventAt(mapped, s.run)).toBeNull();
  expect(keys(s).some((k) => k.startsWith(`mech:${FALL}:`))).toBe(false);
  expect(keys(s).some((k) => k.startsWith("travel:"))).toBe(true);
}

/** The card uid an offer's key ends with (`give:<uid>`, `practise:<uid>`, `out:<uid>`). */
const uidOf = (k: string): CardUid => Number(k.split(":").at(-1)) as CardUid;

describe("an Unknown", () => {
  it("the act's pool holds the story's Unknowns with two ways or more that core can do", () => {
    expect([...unknownPool(1)].sort()).toEqual(["a1-hatchets", "a1-lanterns", "a1-net", "a1-swarm"]);
    expect([...unknownPool(2)].sort()).toEqual(["a2-left", "a2-rainbows", "a2-snow", "a2-trick"]);
    expect([...unknownPool(3)].sort()).toEqual(["a3-lake", "a3-walkers", "a3-warm"]);
    // Every Unknown's ways are the story's, one for one.
    for (const [piece, ways] of Object.entries(UNKNOWN_WAYS)) expect(ways.length, piece).toBe(choices[piece]?.length);
  });

  // The Unknown a stop shows was once read from the run's seed: a copy with its hidden parts drawn again showed another
  // one and refused the way the page listed, and the player that looks ahead stopped there.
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
    expect(after.run.gold).toBe(s.run.gold + amounts.someCatch);
    dayEnded(after);
    expect(runOf(after).met?.at(-1)).toEqual({ act: 1, stop: s.run.map!.at, piece: "a1-lanterns" });
    expect(runOf(after).pending).toBeUndefined();
  });

  it("a way that brings a kit piece adds it to the kit, and takes its price in health", () => {
    const s = atUnknown("a1-net", { hp: amounts.littleHealth + 1 });
    const after = take(s, way("a1-net", 0));
    expect(fallRunOf(after.run).kit).toEqual(["kit-freed"]);
    expect(after.run.hp).toBe(1);
    dayEnded(after);
  });

  it("a way is dealt only when it can be taken on arrival: no card at the shop's price without the catch", () => {
    const price = mapped.content.economy.cardPrice.common;
    expect(keys(atUnknown("a1-lanterns", { gold: price - 1 }))).toEqual([way("a1-lanterns", 1), way("a1-lanterns", 2)]);
  });

  it("and no way at a price in health she does not have: she always has some left", () => {
    // Regression (played on the Mac, 2026-12-24): at 3 health a way for 5 was offered, and left her at 1.
    const { littleHealth } = amounts;
    expect(keys(atUnknown("a1-net", { hp: littleHealth }))).toEqual([way("a1-net", 1)]);
    const s = atUnknown("a1-net", { hp: littleHealth + 1 });
    expect(keys(s)).toEqual([way("a1-net", 0), way("a1-net", 1)]);
    expect(take(s, way("a1-net", 0)).run.hp).toBe(1);
  });

  it("where every way has a price she can swim on, and pays and gets nothing", () => {
    const s = atUnknown("a1-hatchets");
    const past = `mech:${FALL}:way:a1-hatchets:past`;
    expect(keys(s)).toEqual([way("a1-hatchets", 0), way("a1-hatchets", 1), way("a1-hatchets", 2), past]);
    const after = take(s, past);
    expect([after.run.hp, after.run.gold, deckCards(after.run).length]).toEqual([s.run.hp, s.run.gold, deckCards(s.run).length]);
    dayEnded(after);
    expect(keys(atUnknown("a1-net"))).toEqual([way("a1-net", 0), way("a1-net", 1)]);
  });

  it("gives a card only for a card given up or at the shop's price", () => {
    for (const [piece, ways] of Object.entries(UNKNOWN_WAYS))
      for (const w of ways) {
        if (w.gain.get !== "pick") continue;
        const takes = w.cost.pay === "follower" || w.cost.pay === "trick" || (w.cost.pay === "catch" && w.cost.size === "shop");
        expect(takes, `${piece}: ${JSON.stringify(w)}`).toBe(true);
      }
  });

  it("at the shop's price, the catch is paid first and then one of three cards is taken", () => {
    const price = mapped.content.economy.cardPrice.common;
    const s = atUnknown("a1-lanterns");
    const paid = take(s, way("a1-lanterns", 0));
    expect(paid.run.gold).toBe(s.run.gold - price);
    const offers = keys(paid);
    expect(offers.length).toBe(3);
    expect(offers.every((k) => k.startsWith(`mech:${FALL}:take:`))).toBe(true);
    const card = offers[0]!.slice(`mech:${FALL}:take:`.length);
    const after = take(paid, offers[0]!);
    expect(deckCards(after.run).filter((c) => c.card === card)).toHaveLength(1);
    expect(plain(after)).toEqual(plainSources(mapped, deckCards(after.run)));
    dayEnded(after);
  });

  it("for a follower given up, one of three is taken; and the sea pigs come to the whale whatever is chosen", () => {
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
    expect(plain(after)).toEqual(plainSources(mapped, deckCards(after.run)));
    expect(fallRunOf(after.run).kit).toEqual(["kit-pigs"]);
    dayEnded(after);
    // A way that gives no card brings them too.
    expect(fallRunOf(take(atUnknown("a3-walkers", { act: 3 }), way("a3-walkers", 0)).run).kit).toEqual(["kit-pigs"]);
  });

  it("what a way says it gives is what it gives, and a copy that draws the hidden parts again says the same", () => {
    const said = (s: GameState): readonly (string | undefined)[] => {
      const v = observe(mapped, s).screen;
      return v.view === "board" ? (v.hub ?? []).map((h) => h.gives) : [];
    };
    for (const [piece, ways] of Object.entries(UNKNOWN_WAYS)) {
      const act = Number(piece[1]) as 1 | 2 | 3;
      if (!unknownPool(act).includes(piece)) continue;
      const s = atUnknown(piece, { act, gold: 400 });
      for (let k = 1; k <= 3; k++) expect(said(publicSample(mapped, s, seed(1000 + k))), piece).toEqual(said(s));
      ways.forEach((w, i) => {
        if (w.gain.get !== "keepsake" && w.gain.get !== "pick") return;
        const gives = said(s)[keys(s).indexOf(way(piece, i))]!;
        const after = take(s, way(piece, i));
        if (w.gain.get === "keepsake") return expect(gives, piece).toContain(mapped.content.relics[after.run.relics.at(-1)!]!.name);
        // Any card given up: the three stay the three she was shown.
        for (const up of w.cost.pay === "catch" ? [null] : keys(after)) {
          const three = up === null ? after : take(after, up);
          expect(keys(three)).toHaveLength(3);
          for (const k of keys(three)) expect(gives, piece).toContain(mapped.content.cards[k.split(":").at(-1) as CardId]!.name);
        }
      });
    }
  });

  it("has its page in RULES and its entry in the wiki, with every way a run is offered there, at its price", () => {
    expect(events.map((e) => e.id)).toEqual(([1, 2, 3] as const).flatMap(unknownPool));
    for (const { id, act, ways = [] } of events) {
      const v = observe(game, atUnknown(id, { act: act as 1 | 2 | 3, gold: 400 }, game)).screen;
      const offered = v.view === "board" ? (v.hub ?? []).map((h) => ({ name: h.name, price: h.price })) : [];
      expect(ways.map((w) => ({ name: w.name, price: w.asks?.toLowerCase() ?? "free" })), id).toEqual(offered);
      const page = terms.pages?.find((p) => p.id === id)?.text.split("\n") ?? [];
      for (const { name, price } of offered) expect(page.filter((line) => line.startsWith(`${name}: ${price === "free" ? "Free" : `Costs ${price}`}.`)), `${id}, ${name}`).toHaveLength(1);
    }
  });

  it("a card practised: health paid, then a card of the deck chosen goes up a tier; no source is offered", () => {
    const s = atUnknown("a1-hatchets");
    const paid = take(s, way("a1-hatchets", 0));
    expect(paid.run.hp).toBe(s.run.hp - amounts.littleHealth);
    const offers = keys(paid);
    expect(offers.every((k) => k.startsWith(`mech:${FALL}:practise:`))).toBe(true);
    const uids = offers.map(uidOf);
    expect(uids.some((u) => paid.run.deck[u]!.card.startsWith("source_"))).toBe(false);
    const after = take(paid, offers[0]!);
    expect(after.run.deck[uids[0]!]!.tier).toBe(paid.run.deck[uids[0]!]!.tier + 1);
    dayEnded(after);
  });

  it("a card left out: catch paid, then a card of the deck chosen leaves it; no source is offered", () => {
    const s = atUnknown("a1-hatchets");
    const paid = take(s, way("a1-hatchets", 1));
    expect(paid.run.gold).toBe(s.run.gold - amounts.littleCatch);
    const offers = keys(paid);
    expect(offers.every((k) => k.startsWith(`mech:${FALL}:out:`))).toBe(true);
    const uids = offers.map(uidOf);
    expect(uids.some((u) => paid.run.deck[u]!.card.startsWith("source_"))).toBe(false);
    const after = take(paid, offers[0]!);
    expect(after.run.deck[uids[0]!]).toBeUndefined();
    dayEnded(after);
  });

  it("takes no card out of a deck whose cards can stay at home", () => {
    const g = collecting(true);
    const s = atUnknown("a1-hatchets", {}, g);
    expect(keys(s, g).filter((k) => k.startsWith(`mech:${FALL}:way:`))).toEqual([way("a1-hatchets", 0), way("a1-hatchets", 2), `mech:${FALL}:way:a1-hatchets:past`]);
  });
});

describe("a card practised at the shop", () => {
  const g = collecting(true);
  const board = { ...taking(g, fresh(g), ["lanternfish"]), screen: { screen: "board" } } as GameState;
  const PRACTICE = `mech:${FALL}:practice:`;
  const offers = (s: GameState) => keys(s, g).filter((k) => k.startsWith(PRACTICE));

  it("is sold in place of the clean-out, for 75 and 25 more each time", () => {
    const s = shopping(g, board, 400);
    expect(keys(s, g).some((k) => k.startsWith("removeCard:"))).toBe(false);
    const v = observe(g, s).screen;
    if (v.view !== "fence") throw new Error(v.view);
    expect([v.noRemoval, v.hub?.every((h) => h.price === "75 catch, the next 100")]).toEqual([true, true]);
    const uid = uidIn(s, "lanternfish");
    const once = take(s, `${PRACTICE}${uid}`, g);
    expect([once.run.gold, once.run.deck[uid]!.tier, once.screen.screen]).toEqual([325, 1, "fence"]);
    expect(offers(once)).not.toContain(`${PRACTICE}${uid}`);
    const twice = take(once, offers(once)[0]!, g);
    expect(once.run.gold - twice.run.gold).toBe(100);
  });

  it("is of a copy that goes down, not of its like at home", () => {
    // Regression (the deck's page, 2026-12-22): one of each was the first she came by, the very one that had stayed home.
    const { home } = fallRunOf(board.run);
    const rockfish = deckCards(board.run).filter((c) => c.card === board.run.deck[home[0] as CardUid]!.card);
    expect(rockfish.length).toBeGreaterThan(1);
    const sold = offers(shopping(g, board, 400)).map((k) => Number(k.slice(PRACTICE.length)));
    expect(sold.filter((uid) => rockfish.some((c) => c.uid === uid))).toHaveLength(1);
    expect(sold).not.toContain(home[0]);
  });

  it("offers no source and no junk, and nothing she cannot pay", () => {
    const s = shopping(g, board, 400);
    for (const k of offers(s)) expect(s.run.deck[Number(k.slice(PRACTICE.length)) as CardUid]!.card).not.toMatch(/^source_|^silt$/);
    expect(offers(shopping(g, board, 74))).toEqual([]);
  });

  it("is not sold while the shop takes cards out", () => {
    const s = shopping(mapped, { ...fresh(mapped), screen: { screen: "board" } } as GameState, 400);
    expect(keys(s).some((k) => k.startsWith("removeCard:"))).toBe(true);
    expect(keys(s).some((k) => k.startsWith(PRACTICE))).toBe(false);
  });
});
