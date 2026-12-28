// What a run is offered, and what taking it or passing it does (KEPT.md).

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardDef, CardId, Game, GameState, RelicDef, RelicId, RunState } from "../../src/index.ts";
import { cardId, createCard, economyFaults, observe, rngKeys, rollCardOffer, rollFenceStock, rollRelics, roadRelics } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import { changed, press, rewards, start, withEconomy, withModule } from "../play.ts";

const game = noir as unknown as Game;
const RELICS = Object.keys(game.content.relics) as RelicId[];
const BOSSES = Object.values(game.content.relics).filter((r) => r.rarity === "boss").map((r) => r.id);
const SEEDS = Array.from({ length: 8 }, (_, i) => i + 1);

const withRelic = (id: RelicId, more: Partial<RelicDef>, g = game): Game => ({ ...g, content: { ...g.content, relics: { ...g.content.relics, [id]: { ...g.content.relics[id]!, ...more } as RelicDef } } });

describe("a keepsake", () => {
  // 2026-12-22, a ruling: a gift with a drawback can be left, in every game.
  it.each(["eliteRelic", "bossRelic"] as const)("offered (%s) can be left, taking none", (choice) => {
    const s = rewards(game, 2, [{ choice, options: RELICS.slice(0, 2) }]);
    expect(press(game, s, "leaveRelic").s.run.relics).toEqual(s.run.relics);
  });

  /** What the next boss lays out, after `left` was laid out and left, or one of them taken. */
  function next(g: Game, n: number, left: readonly RelicId[], holds: readonly RelicId[] = [], how = "leaveRelic"): readonly RelicId[] {
    const s = rewards(g, n, [{ choice: "bossRelic", options: left }], (run) => void (run.relics = [...holds]), [{ choice: "bossRelic", key: rngKeys.bossRelics(2) }]);
    const after = press(g, s, how).s.screen;
    return after.screen === "reward" && after.queue[0]?.choice === "bossRelic" ? after.queue[0].options : [];
  }

  // 2026-12-22: a run was offered, after its second boss, what it had passed over after its first.
  it("passed over at one boss comes last at the next, and only where the others are too few", () => {
    const g = withEconomy(game, { leftLast: true });
    const left = BOSSES.slice(0, 4);
    for (const n of SEEDS) {
      for (const how of ["leaveRelic", `takeRelic:${left[0]}`]) expect(next(g, n, left.slice(0, 3), [], how).filter((r) => left.slice(0, 3).includes(r)), `seed ${n}`).toEqual([]);
      const few = next(g, n, left, BOSSES.slice(5));
      expect([few.length, few[0], few.slice(1).every((r) => left.includes(r))], `seed ${n}`).toEqual([3, BOSSES[4], true]);
    }
  });

  // 2026-12-24: twice in an evening two of a boss's three had one and the same drawback.
  it("stands beside none with the same drawback while there are others", () => {
    const g = BOSSES.slice(0, -3).reduce((x, r) => withRelic(r, { apart: "a drawback" }, x), game);
    for (const n of SEEDS) expect(next(g, n, []).filter((r) => BOSSES.slice(0, -3).includes(r)).length, `seed ${n}`).toBeLessThan(2);
  });

  // 2026-12-19: one was worded and priced and did nothing, for no rule raised the most health of a run; and each boss gave the other boss's too.
  it("that says it adds health adds it, and heals as much", () => {
    const g = withRelic(RELICS[0]!, { maxHp: 6 });
    const s = rewards(g, 3, [{ choice: "eliteRelic", options: RELICS.slice(0, 2) }], (run) => void (run.hp = run.maxHp - 10));
    const { run } = press(g, s, `takeRelic:${RELICS[0]}`).s;
    expect([run.maxHp - s.run.maxHp, run.hp - s.run.hp]).toEqual([6, 6]);
  });
  it("that names its acts comes in those acts alone", () => {
    const g = withRelic(BOSSES[0]!, { acts: [1] });
    const laid = (act: 1 | 2): boolean => Array.from({ length: 40 }, (_, n) => {
      const s = rewards(g, n + 1, [{ choice: "bossRelic", options: [] }], (run) => void (run.act = act), [{ choice: "bossRelic", key: rngKeys.bossRelics(act) }]);
      const after = press(g, s, "leaveRelic").s.screen;
      return after.screen === "reward" && after.queue[0]?.choice === "bossRelic" && after.queue[0].options.includes(BOSSES[0]!);
    }).some(Boolean);
    expect([laid(1), laid(2)]).toEqual([true, false]);
  });
  // 2026-12-22: the observation showed such a one with no words at all.
  it("with no words of its own is shown in those its module makes", () => {
    const { says: _none, ...bare } = game.content.relics[RELICS[0]!]!;
    const g = withModule({ ...game, content: { ...game.content, relics: { ...game.content.relics, [RELICS[0]!]: bare } } }, { relicText: () => "Its module's words." });
    const o = observe(g, rewards(g, 1, [{ choice: "eliteRelic", options: RELICS.slice(0, 2) }])).screen;
    expect(o.view === "reward" && "options" in o.choice && JSON.stringify(o.choice.options[0])).toContain("Its module's words.");
  });
});

describe("a card", () => {
  // 2026-12-24: one rare card was offered four times in an evening, three of them in one run.
  it("that is rare and was passed over comes back only when every other rare has been", () => {
    const { run } = changed(start(game, 3, "hard"), () => {});
    const shown: string[] = [];
    const offer = (n: number) => rollCardOffer(game, run, rngKeys.offer(`a1-boss-${n}` as never), "boss").map((o) => o.card);
    const rares = Object.values(game.content.cards).filter((c) => c.type !== "junk" && c.rarity === "rare").length;
    for (let boss = 1; shown.length + 6 <= rares; boss++) {
      shown.push(...offer(boss));
      run.leftBehind = { cards: shown as CardId[], relics: [] };
    }
    expect(new Set(shown).size).toBe(shown.length);
  });

  // 2026-12-22: cards that only make a thing were paid out and sold to a deck in which nothing uses it.
  const look = Object.values(scaffold.content.cards).find((c): c is ActionCardDef => c.type !== "junk" && c.rarity === "common")!;
  const like = (name: string, more: Partial<ActionCardDef> = {}): ActionCardDef => ({ ...look, id: cardId(`scaffold_use_${name}`), name, ...more });
  const [maker, spender] = [like("shovel", { onlyMakes: "heat" }), like("hammer", { spends: ["heat"] })];
  const only = (...cards: CardDef[]): Game => ({ ...scaffold, content: { ...scaffold.content, cards: Object.fromEntries([...Object.values(scaffold.content.cards).filter((c) => c.rarity !== "common" && c.rarity !== "uncommon" && c.rarity !== "rare"), ...cards].map((c) => [c.id, c])) as Game["content"]["cards"] } });
  it.each([
    ["a reward", (g: Game, run: RunState) => rollCardOffer(g, run, rngKeys.offer("use" as never), "normal").map((o) => o.card)],
    ["the shop", (g: Game, run: RunState) => rollFenceStock(g, run).cards.map((c) => c.offer.card)],
  ])("that only makes a thing is in %s once the deck, or a card before it there, uses the thing", (_where, offer) => {
    const g = only(maker, spender, ...["a", "b", "c", "d", "e", "f"].map((x) => like(x)));
    const met = { beside: 0, held: 0 };
    for (let n = 1; n <= 200; n++) {
      const { run } = changed(start(g, n), () => {});
      const cards = offer(g, run), at = cards.indexOf(maker.id);
      if (at >= 0) expect(cards.slice(0, at), `seed ${n}`).toContain(spender.id), met.beside++;
      createCard(run, spender.id, 0, "run", "start");
      if (offer(g, run)[0] === maker.id) met.held++;
    }
    expect([met.beside > 0, met.held > 0]).toEqual([true, true]);
  });
  it("that only makes a thing no card uses is a fault of its game", () => {
    expect(economyFaults(only(maker, like("a")).content).some((f) => f.includes(maker.id))).toBe(true);
    expect(economyFaults(only(maker, spender).content).some((f) => f.includes(maker.id))).toBe(false);
  });

  // BRIEF 5.95: a card or a little something for passing it, and the page says exactly what.
  it.each([0, 1, 30])("passed over pays what the page says, %i under full health, and one taken pays nothing", (short) => {
    const g = withEconomy(game, { passPays: { health: 2, gold: 4 } });
    const card = { choice: "card", options: (Object.keys(game.content.cards).slice(0, 3) as CardId[]).map((c) => ({ card: c, tier: 0 })) } as const;
    const s = rewards(g, 2, [card, card], (run) => void (run.hp = run.maxHp - short));
    const said = (x: GameState) => {
      const v = observe(g, x).screen;
      return v.view === "reward" && v.choice.choice === "card" ? v.choice.pass : undefined;
    };
    const paid = (a: GameState, b: GameState) => ({ health: b.run.hp - a.run.hp, gold: b.run.gold - a.run.gold });
    const once = press(g, s, "skipCard").s;
    expect(said(s)).toEqual({ health: Math.min(short, 2), gold: 4 });
    expect(paid(s, once)).toEqual(said(s));
    expect(paid(once, press(g, once, "skipCard").s)).toEqual(said(once));
    expect(paid(s, press(g, s, "takeCard").s)).toEqual({ health: 0, gold: 0 });
    // The run's own first choice is no card passed over.
    const first = rewards(g, 2, [{ ...card, opening: true }], (run) => void (run.hp = run.maxHp - short));
    expect([said(first), paid(first, press(g, first, "skipCard").s)]).toEqual([undefined, { health: 0, gold: 0 }]);
  });
});

// 2026-12-23: nobody ever met both halves of a pair, for the second was one of forty. What leans an offer toward the deck:
// a reward's card (`offerWeight`), and a keepsake or a card of the shop (`likelier`).
it("a thing its module makes likelier comes that much more often, and where all weigh the same the run is offered what it was", () => {
  const cards = Object.values(game.content.cards).filter((c) => c.type !== "junk" && c.rarity === "common").map((c) => c.id), [card] = cards, [relic] = BOSSES;
  const leans = (n: number): Game => withModule(game, { offerWeight: (_g, _run, c) => (c === card ? n : 1), likelier: (_g, _run, thing) => (thing === card || thing === relic ? n : 1) });
  const offers = (g: Game, n: number) => {
    const { run } = start(g, n);
    return { reward: rollCardOffer(g, structuredClone(run), rngKeys.offer("x" as never), "normal").map((o) => o.card), shop: rollFenceStock(g, run).cards.map((c) => c.offer.card), relics: rollRelics(g, run, rngKeys.bossRelics(1), [...BOSSES], 1, 0) };
  };
  const often = (g: Game): number[] => {
    const all = Array.from({ length: 200 }, (_, n) => offers(g, n + 1));
    return [all.filter((o) => o.reward.includes(card!)).length, all.filter((o) => o.shop.includes(card!)).length, all.filter((o) => o.relics.includes(relic!)).length];
  };
  const plain = often(game);
  often(leans(5)).forEach((n, i) => expect(n, `${i}: ${plain[i]}`).toBeGreaterThan(plain[i]! * 2));
  for (const n of SEEDS) expect(offers(leans(1), n)).toEqual(offers(game, n));
});

// BRIEF 5.236 (the owner, 2026-12-27): "if you find a combo enabler early you can build your run around it". A game that asks for it
// has a boss's relic on the road too, one an act, and its rarities say how often a relic comes and not only what it costs.
describe("a find of the road", () => {
  const FINDS = BOSSES.slice(0, 5);
  // Four Dollars has finds and rarities of its own, and its shop sells any boss's relic under its counter as well: this game has none of the three.
  const { finds: _finds, relicOdds: _odds, fence: { counter: _, ...fence }, ...economy } = game.content.economy;
  const bare: Game = { ...game, content: { ...game.content, economy: { ...economy, fence }, relics: Object.fromEntries(Object.entries(game.content.relics).map(([id, { found: _found, ...r }]) => [id, r])) as Game["content"]["relics"] } };
  const g = withEconomy(FINDS.reduce((x, r) => withRelic(r, { found: true }, x), bare), { finds: { odds: 6, price: 300 } });
  const laid = (at: Game, n: number, act: 1 | 2, of: string | undefined, holds: readonly RelicId[] = []): readonly RelicId[] => {
    const s = rewards(at, n, [{ choice: "bossRelic", options: [] }], (run) => { run.act = act; run.relics = [...holds]; }, [{ choice: "eliteRelic", key: rngKeys.relic(`x${of}` as never), ...(of === undefined ? {} : { of: of as never }) }]);
    const after = press(at, s, "leaveRelic").s.screen;
    return after.screen === "reward" && after.queue[0]?.choice === "eliteRelic" ? after.queue[0].options : [];
  };
  it("lies at hard fights and in shops, one and the same all act, until it is held; never at an ordinary fight's table, nor in a game that names none", () => {
    const met = new Set<RelicId>();
    for (let n = 1; n <= 40; n++) {
      const { run } = start(g, n);
      const at = Array.from({ length: 12 }, (_, i) => laid(g, n, 1, `t${i}`)).flat();
      const shop = Array.from({ length: 6 }, (_, i) => rollFenceStock(g, { ...structuredClone(run), fenceVisits: i }).relics).flat().filter((r) => FINDS.includes(r.relic));
      const seen = new Set([...at.filter((r) => BOSSES.includes(r)), ...shop.map((r) => r.relic)]);
      expect(seen.size, `seed ${n}`).toBeLessThan(2);
      for (const r of seen) met.add(r), expect(roadRelics(g, { ...run, relics: [r] }).filter((x) => BOSSES.includes(x)), `seed ${n}, held`).toEqual([]);
      expect(shop.every((r) => r.price === 300)).toBe(true);
      for (const none of [laid(g, n, 1, undefined), laid(bare, n, 1, "t0")]) expect(none.filter((r) => BOSSES.includes(r)), `seed ${n}`).toEqual([]);
    }
    expect([...met].sort()).toEqual([...FINDS].sort());
  });
  it("comes no more often than its odds say, and a rare one less often than a common one", () => {
    const drawn = (at: Game): Record<string, number> => {
      const by: Record<string, number> = {};
      for (let n = 1; n <= 300; n++) for (const r of laid(at, n, 1, "t0")) by[at.content.relics[r]!.rarity] = (by[at.content.relics[r]!.rarity] ?? 0) + 1;
      return by;
    };
    const all = drawn(g), weighed = drawn(withEconomy(g, { relicOdds: { common: 6, uncommon: 3, rare: 1 } }));
    expect(weighed["rare"]! * 2).toBeLessThan(all["rare"]!);
    expect(weighed["common"]!).toBeGreaterThan(all["common"]!);
  });
});

// Only Skating, 2026-12-28: a rare part lay before 23 runs of 100 in their first act and a common one before 12, for one of three always suits
// the deck and that one suited nearly every deck; and where no boss's part suited, a boss's page had an ordinary one.
it("what suits the run says who comes of a rarity, and never how often the rarity comes or whose page it is", () => {
  const odds = withEconomy(game, { relicOdds: { common: 6, uncommon: 3, rare: 1 } });
  const [rare] = Object.values(game.content.relics).filter((r) => r.rarity === "rare" && r.place === undefined).map((r) => r.id);
  const suiting = withModule(odds, { relicSuits: () => (r: RelicId) => r === rare });
  const lie = (g: Game, choice: "eliteRelic" | "bossRelic", n: number): readonly RelicId[] => {
    const s = press(g, rewards(g, n, [{ choice: "bossRelic", options: [] }], () => {}, [{ choice, key: rngKeys.relic("x" as never) }]), "leaveRelic").s.screen;
    return s.screen === "reward" && s.queue[0]?.choice === choice ? s.queue[0].options : [];
  };
  const seeds = Array.from({ length: 300 }, (_, n) => n + 1), rarity = (r: RelicId) => game.content.relics[r]!.rarity;
  for (const laid of [(g: Game, n: number) => lie(g, "eliteRelic", n), (g: Game, n: number) => rollFenceStock(g, start(g, n).run).relics.map((r) => r.relic)]) {
    const [plain, suited] = [odds, suiting].map((g) => seeds.flatMap((n) => laid(g, n)));
    const rares = (of: readonly RelicId[]): number => of.filter((r) => rarity(r) === "rare").length, it = (of: readonly RelicId[]): number => of.filter((r) => r === rare).length;
    expect(rares(suited!)).toBeLessThan(rares(plain!) * 1.5);
    expect(it(suited!)).toBeGreaterThan(it(plain!) * 1.5);
  }
  for (const n of SEEDS) expect(lie(suiting, "bossRelic", n).map(rarity), `seed ${n}`).toEqual(["boss", "boss", "boss"]);
});

// 2026-12-22: things unlike one another, of which one is taken: work on the deck can be looked at and left.
it("work on the deck among other things can be looked at and left, and is the one taken once a card is worked on", () => {
  const s = rewards(game, 2, [{ choice: "thing", options: [{ gives: "gold", n: 50 }, { gives: "deck", does: "upgrade", n: 2 }] }]);
  const back = press(game, press(game, s, "takeThing:1").s, "finishStudy").s;
  expect(back.screen).toEqual(s.screen);
  expect(press(game, back, "takeThing:0").s.run.gold).toBe(s.run.gold + 50);
  const worked = press(game, press(game, back, "takeThing:1").s, "upgrade").s;
  expect(press(game, worked, "finishStudy").s.screen.screen).not.toBe("reward");
});
