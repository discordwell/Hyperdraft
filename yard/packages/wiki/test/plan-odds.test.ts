// The chance of having met a thing by a point of a run (src/plan/odds.ts): by hand where a hand can work it out, and
// against runs rolled out one draw at a time from the same plan, by code that shares nothing with it.

import { describe, expect, it } from "vitest";
import { held, rolls } from "../src/plan/held.ts";
import type { Deal, Dealt } from "../src/plan/held.ts";
import { metBy, onAverage } from "../src/plan/met.ts";
import { alike, oddsAlong, standsAt } from "../src/plan/odds.ts";
import type { Act, Draw, Offer, Pool, RunPlan, Thing } from "../src/plan/plan.ts";
import { planFaults } from "../src/plan/plan.ts";

const things = (kind: string, rarity: string, n: number): Thing[] => Array.from({ length: n }, (_, i) => ({ id: `${kind}:${rarity}${i}`, kind, name: `${rarity} ${i}`, rarity, forms: [{ text: "Deal 6." }] }));
const all = (of: readonly Thing[], more: Partial<Pool> = {}): Pool => ({ holds: of.map((t) => ({ id: t.id })), ...more });
const act = (stops: readonly string[], more: Partial<Act> = {}): Act => ({
  name: "Act 1",
  holds: Object.fromEntries([...new Set(stops.map((s) => standsAt(s).kind))].map((k) => [k, { least: 1, mean: 5, most: 9 }])),
  ways: [{ name: "The usual way", stops }],
  ...more,
});
const plan = (more: Partial<RunPlan> & Pick<RunPlan, "things" | "pools" | "stops" | "acts">): RunPlan => ({ game: "toy", title: "Toy", kinds: [...new Set(more.things.map((t) => t.kind))].map((id) => ({ id, one: id, many: `${id}s` })), ...more });
/** The chance of having seen it, and of its having been his to have, after each stop. */
const along = (p: RunPlan, id: string): { seen: number[]; free: number[] } => {
  expect(planFaults(p)).toEqual([]);
  const points = oddsAlong(p, p.acts.map((a) => a.ways[0]!.stops), id).slice(1);
  return { seen: points.map((x) => x.seen), free: points.map((x) => x.free) };
};
const near = (got: readonly number[], want: readonly number[]): void => {
  expect(got).toHaveLength(want.length);
  got.forEach((g, i) => expect(g, `after stop ${i + 1}`).toBeCloseTo(want[i]!, 6));
};

describe("the chance of having met a thing, by hand", () => {
  it("three different of ten: three tenths each time, and what is not taken may come again", () => {
    const cards = things("card", "common", 10);
    const p = plan({ things: cards, pools: { all: all(cards) }, stops: [{ id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "all", times: 3 }] }] }], acts: [act(["fight", "fight", "fight"])] });
    near(along(p, "card:common0").free, [0.3, 0.51, 0.657]);
  });

  it("rolls the rarity first, then any of that rarity", () => {
    const cards = [...things("card", "common", 6), ...things("card", "rare", 2)];
    const one: Offer = { how: "choose", draws: [{ pool: "all", odds: { common: 90, rare: 10 } }] };
    const p = plan({ things: cards, pools: { all: all(cards) }, stops: [{ id: "fight", name: "Fight", as: "fight", offers: [one] }], acts: [act(["fight", "fight"])] });
    near(along(p, "card:rare0").free, [0.05, 1 - 0.95 ** 2]);
    near(along(p, "card:common0").free, [0.15, 1 - 0.85 ** 2]);
  });

  it("gives something else where the rarity rolled has run out", () => {
    const cards = [...things("card", "common", 3), ...things("card", "rare", 1)];
    // Two cards, both rolled rare: the one rare, then any of the three commons.
    const p = plan({ things: cards, pools: { all: all(cards) }, stops: [{ id: "boss", name: "Boss", as: "boss", offers: [{ how: "choose", draws: [{ pool: "all", times: 2, odds: { rare: 1 } }] }] }], acts: [act(["boss"])] });
    near(along(p, "card:rare0").free, [1]);
    near(along(p, "card:common0").free, [1 / 3]);
  });

  it("a place kept for some of the cards takes one from the rest of the same offer", () => {
    // Two that hit and two that do not; the first of two is one that hits (Last Train's shop, 2026-12-22).
    const cards = things("card", "common", 4);
    const shop: Offer = { how: "buy", draws: [{ pool: "hits" }, { pool: "all" }] };
    const p = plan({ things: cards, pools: { all: all(cards), hits: all(cards.slice(0, 2)) }, stops: [{ id: "shop", name: "Shop", as: "shop", offers: [shop] }], acts: [act(["shop"])] });
    near(along(p, "card:common0").seen, [1 / 2 + (1 / 2) * (1 / 3)]);
    near(along(p, "card:common3").seen, [1 / 3]);
  });

  it("follows a luck that climbs with every common and starts over with a rare", () => {
    const cards = [...things("card", "common", 5), ...things("card", "rare", 1)];
    const luck = { rare: { raises: "rare", from: "common", start: -10, adds: { common: 20 } } };
    const p = plan({ things: cards, pools: { all: all(cards) }, luck, stops: [{ id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "all", odds: { common: 90, rare: 10 }, luck: "rare" }] }] }], acts: [act(["fight", "fight", "fight"])] });
    // 10 - 10, then 10 + 10, then 10 + 30, of those that have not had it.
    near(along(p, "card:rare0").free, [0, 0.2, 0.2 + 0.8 * 0.4]);
  });

  it("three rares are three rares whatever the luck, and start it over", () => {
    const cards = [...things("card", "common", 9), ...things("card", "rare", 4)];
    const luck = { rare: { raises: "rare", from: "common", start: -10, adds: { common: 20 } } };
    const p = plan({
      things: cards, pools: { all: all(cards) }, luck,
      stops: [{ id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "all", odds: { common: 90, rare: 10 }, luck: "rare" }] }] }, { id: "boss", name: "Boss", as: "boss", offers: [{ how: "choose", draws: [{ pool: "all", odds: { rare: 1 }, times: 3, luck: "rare" }] }] }],
      acts: [act(["fight", "boss", "fight"])],
    });
    near(along(p, "card:rare0").free, [0, 0.75, 0.75]);
  });

  it("a thing weighs more once he has taken one of the set it leans on, and a set that is only sold turns nothing", () => {
    const [mine, hot, ...rest] = things("card", "common", 4);
    const holds = [{ id: mine!.id, leans: { once: "hot", weight: 3 } }, { id: hot!.id }, ...rest.map((t) => ({ id: t.id }))];
    const one: Offer = { how: "choose", draws: [{ pool: "all" }] };
    const p = plan({ things: [mine!, hot!, ...rest], sets: { hot: [hot!.id] }, pools: { all: { holds } }, stops: [{ id: "fight", name: "Fight", as: "fight", offers: [one] }, { id: "shop", name: "Shop", as: "shop", offers: [{ ...one, how: "buy" }] }], acts: [act(["fight", "fight"])] });
    // It first, or the hot one and then three in six, or either of the two others and then one in four.
    near(along(p, mine!.id).free, [1 / 4, 1 / 4 + (1 / 4) * (3 / 6) + (2 / 4) * (1 / 4)]);
    near(along({ ...p, acts: [act(["shop", "fight"])] }, mine!.id).free, [0, 1 / 4]);
    expect(planFaults({ ...p, sets: {} }).join()).toMatch(/leans on hot in the pool all, which is no set/);
  });

  it("a thing he has does not come again", () => {
    const relics = things("relic", "common", 5);
    const given = plan({ things: relics, pools: { all: all(relics, { leaves: "owned" }) }, stops: [{ id: "hard", name: "Hard fight", as: "hard", offers: [{ how: "given", draws: [{ pool: "all" }] }] }], acts: [act(["hard", "hard", "hard"])] });
    near(along(given, "relic:common0").free, [1 / 5, 2 / 5, 3 / 5]);
    const chosen = plan({ things: relics, pools: { all: all(relics, { leaves: "owned" }) }, stops: [{ id: "treasure", name: "Treasure", as: "treasure", offers: [{ how: "choose", draws: [{ pool: "all", times: 3 }] }] }], acts: [act(["treasure", "treasure"])] });
    near(along(chosen, "relic:common0").free, [3 / 5, 3 / 5 + (2 / 5) * (3 / 4)]);
  });

  it("a thing he has is gone from every pool that holds it", () => {
    const relics = [...things("relic", "common", 4), ...things("relic", "shop", 1)];
    const p = plan({
      things: relics,
      pools: { found: all(relics.slice(0, 4), { leaves: "owned" }), sold: all(relics, { leaves: "owned" }) },
      stops: [{ id: "hard", name: "Hard fight", as: "hard", offers: [{ how: "given", draws: [{ pool: "found", times: 2 }] }] }, { id: "shop", name: "Shop", as: "shop", offers: [{ how: "buy", draws: [{ pool: "sold" }] }] }],
      acts: [act(["hard", "shop"])],
    });
    // Two of four given; if it is not one of them, three things are left for the shop.
    near(along(p, "relic:common0").seen, [1 / 2, 1 / 2 + (1 / 2) * (1 / 3)]);
    near(along(p, "relic:common0").free, [1 / 2, 1 / 2]);
    near(along(p, "relic:shop0").seen, [0, 1 / 3]);
  });

  // Regression (2026-12-22): Delve! and The Beast draw what was offered and left last (core `Economy.leftLast`), and the
  // plan told 53 in a hundred of a boss's trophy that 60 runs in a hundred were offered.
  it("a thing he left comes again only once the others run out, and a shop may sell it all the same", () => {
    const relics = things("relic", "common", 8);
    const three: Offer = { how: "choose", draws: [{ pool: "all", times: 3 }] };
    const p = plan({
      things: relics, pools: { all: all(relics, { leaves: "left" }) },
      stops: [{ id: "boss", name: "Boss", as: "boss", offers: [three] }, { id: "shop", name: "Shop", as: "shop", offers: [{ how: "buy", draws: [{ pool: "all" }] }] }],
      acts: [act(["boss", "boss", "boss"])],
    });
    near(along(p, "relic:common0").free, [3 / 8, 6 / 8, 1]);
    // One of the three is his, and any of the other seven may stand in the shop, which marks none as left.
    near(along({ ...p, acts: [act(["boss", "shop", "boss"])] }, "relic:common0").seen, [3 / 8, 3 / 8 + (5 / 8) * (1 / 7), 3 / 8 + (5 / 8) * (1 / 7 + (6 / 7) * (3 / 5))]);
    // Of four, three are laid out and one is taken: the fourth comes next, and the two he left beside it.
    const four = { ...p, things: relics.slice(0, 4), pools: { all: all(relics.slice(0, 4), { leaves: "left" }) } };
    near(along({ ...four, acts: [act(["boss", "boss"])] }, "relic:common0").free, [3 / 4, 1]);
  });

  // Regression (2026-12-22): Only Skating rests a part it has shown for the act, and its plan, which did not know it, told
  // the chance of each 2 to 10 points low.
  it("one he was shown waits for the next act while enough others are left", () => {
    const relics = things("relic", "common", 9);
    const stops = [{ id: "treasure", name: "Treasure", as: "treasure" as const, offers: [{ how: "choose" as const, draws: [{ pool: "all", times: 3 }] }] }];
    const p = plan({ things: relics, pools: { all: all(relics, { leaves: "owned", rests: 3 }) }, stops, acts: [act(["treasure", "treasure"]), act(["treasure"])] });
    // Three of nine, then three of the six not shown yet; in the next act he has two, and the other seven may come.
    near(along(p, "relic:common0").free, [3 / 9, 3 / 9 + (6 / 9) * (3 / 6), 6 / 9 + (3 / 9) * (3 / 7)]);
    // With two others left where an offer wants three, what he was shown comes again: any of the four he does not have.
    const few = plan({ things: relics.slice(0, 5), pools: { all: all(relics.slice(0, 5), { leaves: "owned", rests: 3 }) }, stops, acts: [act(["treasure", "treasure"])] });
    near(along(few, "relic:common0").free, [3 / 5, 3 / 5 + (2 / 5) * (3 / 4)]);
    // One he saw in a shop rests as well, and one a fight gives him is gone and rests nothing.
    const shop = { id: "shop", name: "Shop", as: "shop" as const, offers: [{ how: "buy" as const, draws: [{ pool: "all", times: 2 }] }] };
    near(along({ ...p, stops: [...stops, shop], acts: [act(["shop", "treasure"])] }, "relic:common0").free, [0, (7 / 9) * (3 / 7)]);
    const gives = { id: "hard", name: "Hard fight", as: "hard" as const, offers: [{ how: "given" as const, draws: [{ pool: "all" }] }] };
    near(along({ ...p, stops: [...stops, gives], acts: [act(["hard", "treasure"])] }, "relic:common0").free, [1 / 9, 1 / 9 + (8 / 9) * (3 / 8)]);
    expect(planFaults({ ...p, pools: { all: all(relics, { rests: 3 }) } }).join()).toMatch(/the pool all rests what it has shown and does not leave what he has/);
  });

  it("nobody asks twice until all have asked", () => {
    const people = things("person", "", 9);
    const p = plan({ things: people, pools: { all: all(people, { leaves: "seen" }) }, stops: [{ id: "boat", name: "Lifeboat", as: "other", offers: [{ how: "choose", draws: [{ pool: "all", times: 3 }] }] }], acts: [act(["boat", "boat", "boat", "boat"])] });
    near(along(p, "person:0").free, [1 / 3, 2 / 3, 1, 1]);
  });

  it("a thing for sale is seen and not his; one seen in a shop still comes for nothing", () => {
    const cards = things("card", "common", 10);
    const p = plan({ things: cards, pools: { all: all(cards) }, stops: [{ id: "shop", name: "Shop", as: "shop", offers: [{ how: "buy", draws: [{ pool: "all", times: 5 }] }] }, { id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "all", times: 3 }] }] }], acts: [act(["shop", "fight"])] });
    near(along(p, "card:common0").seen, [0.5, 1 - 0.5 * 0.7]);
    near(along(p, "card:common0").free, [0, 0.3]);
  });

  it("a thing to be had for a card of his own is seen and not his, as one for sale", () => {
    const cards = things("card", "common", 10);
    const p = plan({ things: cards, pools: { all: all(cards) }, stops: [{ id: "shop", name: "Shop", as: "shop", offers: [{ how: "trade", draws: [{ pool: "all", times: 5 }] }] }, { id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "all", times: 3 }] }] }], acts: [act(["shop", "fight"])] });
    near(along(p, "card:common0").seen, [0.5, 1 - 0.5 * 0.7]);
    near(along(p, "card:common0").free, [0, 0.3]);
  });

  it("a part one foe carries comes when that foe stands there, and no foe stands in an act twice", () => {
    const parts = things("part", "", 8);
    const who = parts.map((t, i) => ({ name: `Foe ${i}`, chance: 1 / 8, offers: [{ how: "choose" as const, draws: [{ pool: `foe${i}` }], chance: 0.5 }] }));
    const pools = Object.fromEntries(parts.map((t, i) => [`foe${i}`, all([t])]));
    const stop = { id: "fight", name: "Fight", as: "fight" as const };
    const apart = plan({ things: parts, pools, stops: [{ ...stop, once: true }], acts: [act(["fight", "fight", "fight", "fight"], { who: { fight: who } })] });
    near(along(apart, "part:0").free, [1 / 16, 2 / 16, 3 / 16, 4 / 16]);
    const again = plan({ things: parts, pools, stops: [stop], acts: [act(["fight", "fight"], { who: { fight: who } })] });
    near(along(again, "part:0").free, [1 / 16, 1 - (15 / 16) ** 2]);
    const named = plan({ things: parts, pools, stops: [{ ...stop, once: true }], acts: [act(["fight@Foe 0", "fight@Foe 1", "fight"], { who: { fight: who } })] });
    near(along(named, "part:0").free, [1 / 2, 1 / 2, 1 / 2]);
    near(along(named, "part:2").free, [0, 0, 1 / 12]);
  });
});

/** Rolls a run out of a plan, a draw at a time, as a dealer would: written apart from odds.ts on purpose. */
function dealt(p: RunPlan): Deal {
  const things = new Map(p.things.map((t) => [t.id, t]));
  return (run, route, pick) => {
    const roll = rolls(run + 1_000_003);
    const had = new Set<string>();
    const took: string[] = [];
    const shown = new Set<string>();
    const passed = new Set<string>();
    // Shown in this act.
    const now = new Set<string>();
    const luck = new Map(Object.entries(p.luck ?? {}).map(([k, l]) => [k, l.start]));
    const one = (d: Draw, act: number, laid: readonly string[], sold: boolean): string | null => {
      const pool = p.pools[d.pool]!;
      const may = pool.holds.filter((h) => !laid.includes(h.id) && (h.acts?.includes(act + 1) ?? true));
      let left = may.filter((h) => !(pool.leaves === "owned" ? had : pool.leaves === "seen" ? shown : new Set()).has(h.id));
      if (left.length === 0 && pool.leaves === "seen") left = may;
      if (pool.leaves === "left") {
        const others = may.filter((h) => !had.has(h.id));
        const fresh = others.filter((h) => !passed.has(h.id));
        left = sold || fresh.length === 0 ? others : fresh;
      }
      if (pool.rests !== undefined && pool.holds.filter((h) => (h.acts?.includes(act + 1) ?? true) && !had.has(h.id) && !now.has(h.id)).length >= pool.rests) left = left.filter((h) => !now.has(h.id));
      if (left.length === 0) return null;
      if (d.odds !== undefined) {
        const l = d.luck === undefined ? undefined : p.luck![d.luck]!;
        const whole = Object.values(d.odds).reduce((a, b) => a + b, 0);
        const odds = { ...d.odds };
        if (l !== undefined && odds[l.raises] !== undefined && l.from !== undefined && odds[l.from] !== undefined) {
          const raised = Math.min(odds[l.raises]! + odds[l.from]!, Math.max(0, odds[l.raises]! + luck.get(d.luck!)!));
          odds[l.from] = odds[l.from]! + odds[l.raises]! - raised;
          odds[l.raises] = raised;
        }
        let at = roll() * whole;
        const rarity = Object.keys(odds).find((r) => (at -= odds[r]!) < 0)!;
        const of = left.filter((h) => things.get(h.id)!.rarity === rarity);
        if (of.length > 0) left = of;
      }
      const weighs = (h: Pool["holds"][number]): number => (h.leans !== undefined && p.sets![h.leans.once]!.some((x) => had.has(x)) ? h.leans.weight : (h.weight ?? 1));
      let at = roll() * left.reduce((a, h) => a + weighs(h), 0);
      const got = left.find((h) => (at -= weighs(h)) < 0)!.id;
      if (d.luck !== undefined) {
        const l = p.luck![d.luck]!;
        const rarity = things.get(got)!.rarity!;
        luck.set(d.luck, rarity === l.raises ? l.start : luck.get(d.luck)! + (l.adds[rarity] ?? 0));
      }
      return got;
    };
    const meet = (offers: readonly Offer[], act: number): Dealt => {
      const free: string[] = [];
      const sale: string[] = [];
      for (const o of offers) {
        if (!(o.acts?.includes(act + 1) ?? true) || roll() >= (o.chance ?? 1)) continue;
        const laid: string[] = [];
        const keep = o.keeps === undefined ? undefined : p.keeps![o.keeps]!;
        // How many he has of each group he has enough of, a thing he has twice counted twice.
        const groups = (keep?.pools ?? []).map((k) => ({ k, n: took.filter((x) => p.pools[k]!.holds.some((h) => h.id === x)).length })).filter((g) => g.n >= keep!.of);
        const draws = o.draws.flatMap((d) => Array.from({ length: d.times ?? 1 }, () => d));
        if (groups.length > 0 && roll() < keep!.chance) {
          let at = roll() * groups.reduce((a, g) => a + g.n, 0);
          draws[draws.length - 1] = { ...draws.at(-1)!, pool: groups.find((g) => (at -= g.n) < 0)!.k };
        }
        for (const d of draws) laid.push(...[one(d, act, laid, o.how === "buy")].filter((x) => x !== null));
        laid.forEach((x) => (shown.add(x), now.add(x)));
        if (o.how === "buy") sale.push(...laid);
        else free.push(...laid);
        const got = o.how === "given" ? laid : o.how === "buy" ? [] : Array.from({ length: Math.min(o.take ?? 1, laid.length) }, () => laid.splice(pick(laid.length), 1)[0]!);
        got.forEach((x) => (had.add(x), took.push(x)));
        if (o.how !== "buy") laid.forEach((x) => passed.add(x));
      }
      return { free, sale };
    };
    const stops = new Map(p.stops.map((s) => [s.id, s]));
    return [
      meet(p.opens ?? [], 0),
      ...route.flatMap((way, act) => {
        const been = new Set<string>();
        if (act > 0) now.clear();
        return way.map((at) => {
          const { kind } = standsAt(at);
          const stop = stops.get(kind)!;
          const crew = (p.acts[act]!.who?.[kind] ?? []).filter((w) => stop.once !== true || !been.has(w.name));
          let on = roll() * crew.reduce((a, w) => a + w.chance, 0);
          const who = crew.find((w) => (on -= w.chance) < 0);
          if (who !== undefined) been.add(who.name);
          return meet([...(stop.offers ?? []), ...(who?.offers ?? [])], act);
        });
      }),
    ];
  };
}

describe("the chance of having met a thing, against runs rolled out of the same plan", () => {
  const cards = [...things("card", "common", 14), ...things("card", "uncommon", 9), ...things("card", "rare", 5)];
  const relics = [...things("relic", "common", 7), ...things("relic", "uncommon", 5), ...things("relic", "rare", 3), ...things("relic", "shop", 3)];
  const odds = { common: 60, uncommon: 35, rare: 5 };
  const full = plan({
    things: [...cards, ...relics],
    luck: { rare: { raises: "rare", from: "common", start: -5, adds: { common: 1 } } },
    sets: { hot: [cards[3]!.id, cards[16]!.id, cards[25]!.id] },
    pools: {
      cards: { holds: cards.map((c, i) => ({ id: c.id, ...(i % 7 === 0 ? { weight: 3 } : {}), ...(i % 5 === 1 ? { acts: [2] } : {}), ...(i % 4 === 2 ? { leans: { once: "hot", weight: 4 } } : {}) })) },
      found: all(relics.slice(0, 15), { leaves: "owned" }),
      sold: all(relics, { leaves: "owned" }),
    },
    opens: [{ how: "choose", draws: [{ pool: "found", times: 2 }] }],
    stops: [
      { id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "cards", odds, luck: "rare", times: 3 }] }, { how: "given", draws: [{ pool: "found" }], chance: 0.15 }] },
      { id: "hard", name: "Hard fight", as: "hard", offers: [{ how: "given", draws: [{ pool: "found", odds: { common: 50, uncommon: 33, rare: 17 } }] }, { how: "choose", draws: [{ pool: "cards", odds: { common: 0, uncommon: 60, rare: 40 }, luck: "rare", times: 3 }] }] },
      { id: "shop", name: "Shop", as: "shop", offers: [{ how: "buy", draws: [{ pool: "cards", odds, times: 5 }] }, { how: "buy", draws: [{ pool: "sold", times: 2 }] }] },
      { id: "treasure", name: "Treasure", as: "treasure", offers: [{ how: "choose", take: 2, draws: [{ pool: "found", times: 4 }] }] },
      { id: "boss", name: "Boss", as: "boss", offers: [{ how: "choose", draws: [{ pool: "cards", odds: { rare: 1 }, luck: "rare", times: 3 }] }], },
    ],
    acts: [act(["fight", "fight", "shop", "hard", "treasure", "fight", "boss"]), { ...act(["fight", "hard", "shop", "fight", "hard", "boss"]), name: "Act 2" }],
  });

  it("agrees within a point over ten thousand runs, for every card and artifact", () => {
    expect(planFaults(full)).toEqual([]);
    const got = held(full, dealt(full));
    expect(got.apart).toEqual([]);
    expect(got.widest).toBeLessThan(1);
  });

  it("agrees where what he left is drawn last", () => {
    const pools = Object.fromEntries(Object.entries(full.pools).map(([k, p]): [string, Pool] => [k, p.leaves === "owned" ? { ...p, leaves: "left" } : p]));
    const last = { ...full, pools };
    expect(held(last, dealt(last)).apart).toEqual([]);
    expect(held(full, dealt(last)).apart).not.toEqual([]);
  });

  it("agrees where what an act has shown waits for the next", () => {
    const { found, sold } = full.pools;
    const p = { ...full, pools: { ...full.pools, found: { ...found!, rests: 3 }, sold: { ...sold!, rests: 3 } } };
    expect(planFaults(p)).toEqual([]);
    expect(held(p, dealt(p)).apart).toEqual([]);
    // The same runs held against the plan that does not know it.
    expect(held(full, dealt(p), { runs: 4000 }).apart).not.toEqual([]);
  });

  // Regression (2026-12-22): of a pool that rests, what is gone was counted for each sort of thing apart. Down the way with
  // the most hard fights Only Skating's parts came to millions of ways: 47 seconds for one of them, in the reader's own
  // browser, and its chance 3 points low by the end, for ways too unlikely to follow were let go.
  it("follows a long act of a resting pool whose things are of many sorts, and quickly", () => {
    const parts = [things("part", "common", 8), things("part", "uncommon", 9), things("part", "rare", 10), things("part", "shop", 4)].flat();
    const of = (...from: readonly (readonly [string, number])[]): readonly Thing[] => from.flatMap(([r, n]) => parts.filter((t) => t.rarity === r).slice(0, n));
    const rests = { leaves: "owned", rests: 3 } as const;
    const found = of(["common", 8], ["uncommon", 9], ["rare", 10]);
    const pools = { found: all(found, rests), sold: all(of(["shop", 4]), rests), first: all(of(["common", 2], ["uncommon", 2], ["rare", 4]), { leaves: "owned" }), keeper: all(of(["common", 1]), { leaves: "owned" }) };
    const stops = [
      { id: "hard", name: "Hard fight", as: "hard" as const, offers: [{ how: "choose" as const, draws: [{ pool: "keeper" }, { pool: "found", times: 2 }] }] },
      { id: "shop", name: "Shop", as: "shop" as const, offers: [{ how: "buy" as const, draws: [{ pool: "sold" }, { pool: "found", times: 2 }] }] },
    ];
    const way = ["hard", "shop", "hard", "shop", "shop", "hard", "shop"];
    const p = plan({ things: parts, pools, stops, opens: [{ how: "choose", draws: [{ pool: "first", times: 3 }] }], acts: [act(way), act(way), act(way)] });
    expect(planFaults(p)).toEqual([]);
    const began = performance.now();
    for (const same of alike(p, "part")) oddsAlong(p, p.acts.map(() => way), same.ids[0]!);
    expect(performance.now() - began, "a page works them all out at each press").toBeLessThan(3000);
    expect(held(p, dealt(p), { runs: 4000 }).apart).toEqual([]);
  }, 60_000);

  // What the plan's page says of the cards a search has found (browser.ts): how often a run is offered at least one of them.
  it("agrees for any one of several things, the first of them that comes", () => {
    const route = full.acts.map((a) => a.ways[0]!.stops);
    const deal = dealt(full);
    const runs = 10_000;
    const groups = [[cards[0]!.id, cards[17]!.id, cards[26]!.id], [relics[2]!.id, relics[8]!.id, relics[16]!.id], cards.slice(14, 19).map((c) => c.id)];
    const got = groups.map(() => ({ seen: 0, free: 0 }));
    for (let run = 0; run < runs; run++) {
      const next = rolls(run * 7919 + 17);
      const all = deal(run, route, (below) => Math.floor(next() * below));
      groups.forEach((g, i) => {
        const free = all.some((d) => d.free.some((id) => g.includes(id)));
        if (free) got[i]!.free++;
        if (free || all.some((d) => d.sale.some((id) => g.includes(id)))) got[i]!.seen++;
      });
    }
    groups.forEach((g, i) => {
      const end = oddsAlong(full, route, g).at(-1)!;
      expect(Math.abs(end.free - got[i]!.free / runs), `${g.join()} his to have`).toBeLessThan(0.02);
      expect(Math.abs(end.seen - got[i]!.seen / runs), `${g.join()} seen`).toBeLessThan(0.02);
      // One alone is what it was.
      expect(oddsAlong(full, route, [g[0]!])).toEqual(oddsAlong(full, route, g[0]!));
    });
    expect(oddsAlong(full, route, []).at(-1)).toMatchObject({ seen: 0, free: 0 });
  });

  it("counts how many of several a run meets by the end of each act, and how often at least one", () => {
    const cards = things("card", "common", 4);
    const p = plan({ things: cards, pools: { cards: all(cards) }, stops: [{ id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "cards", times: 2 }] }] }], acts: [act(["fight"]), act(["fight", "fight"])] });
    const route = p.acts.map((a) => a.ways[0]!.stops);
    const two = [cards[0]!.id, cards[1]!.id];
    const met = metBy(route, two.map((id) => oddsAlong(p, route, id)), oddsAlong(p, route, two), "free");
    // Two of the four in each fight: each of these half the time, and neither of them once in six.
    near(met.map((m) => m.n), [1, 2 * (7 / 8)]);
    near(met.map((m) => m.any), [5 / 6, 1 - 1 / 216]);
    expect([0, 0.04, 1, 1.75, 9.94, 9.96, 23.4].map(onAverage)).toEqual(["0", "<0.1", "1", "1.8", "9.9", "10", "23"]);
  });

  it("agrees where a pool is all seen and begins again, and where no foe stands twice", () => {
    const people = things("person", "", 5);
    const parts = things("part", "", 6);
    const p = plan({
      things: [...people, ...parts],
      pools: { people: all(people, { leaves: "seen" }), a: all(parts.slice(0, 4)), b: all(parts.slice(2)) },
      stops: [
        { id: "boat", name: "Lifeboat", as: "other", offers: [{ how: "choose", draws: [{ pool: "people", times: 2 }], chance: 0.6 }] },
        { id: "fight", name: "Fight", as: "fight", once: true },
      ],
      acts: [act(["boat", "fight", "boat", "fight", "boat", "fight", "boat", "boat"], {
        who: { fight: [{ name: "A", chance: 0.25, offers: [{ how: "choose", draws: [{ pool: "a", times: 2 }] }] }, { name: "B", chance: 0.25, offers: [{ how: "choose", draws: [{ pool: "b" }] }] }, { name: "C", chance: 0.25 }, { name: "D", chance: 0.25 }] },
      })],
    });
    expect(planFaults(p)).toEqual([]);
    expect(held(p, dealt(p)).apart).toEqual([]);
  });

  it("agrees where a page keeps a place for more of what he has", () => {
    const some = [...things("card", "common", 16), ...things("card", "uncommon", 12)];
    const group = (n: number): Pool => all(some.filter((_, i) => i % 5 === n || i % 7 === n));
    const page: Offer = { how: "choose", draws: [{ pool: "cards", odds: { common: 60, uncommon: 40 }, times: 3 }] };
    const p = plan({
      things: some,
      pools: { cards: all(some), a: group(0), b: group(1), c: group(2) },
      keeps: { more: { pools: ["a", "b", "c"], of: 2, chance: 0.8 } },
      stops: [{ id: "fight", name: "Fight", as: "fight", offers: [{ ...page, keeps: "more" }] }, { id: "shop", name: "Shop", as: "shop", offers: [{ ...page, how: "buy" }] }],
      acts: [act(["fight", "fight", "fight", "fight", "shop", "fight", "fight"]), { ...act(["fight", "fight", "fight", "fight", "fight"]), name: "Act 2" }],
    });
    expect(planFaults(p)).toEqual([]);
    expect(held(p, dealt(p)).apart).toEqual([]);
    // Any one of three, one of each group, by the runs that have been given none of them.
    const three = [some[0]!.id, some[1]!.id, some[2]!.id];
    const route = p.acts.map((a) => a.ways[0]!.stops);
    const deal = dealt(p);
    let met = 0;
    for (let run = 0; run < 10_000; run++) {
      const next = rolls(run * 7919 + 17);
      if (deal(run, route, (below) => Math.floor(next() * below)).some((d) => d.free.some((id) => three.includes(id)))) met++;
    }
    expect(Math.abs(oddsAlong(p, route, three).at(-1)!.free - met / 10_000)).toBeLessThan(0.02);
    // The same runs held against a plan that says nothing of the place kept.
    const { keeps: _keeps, ...silent } = p;
    const stops = p.stops.map((s) => ({ ...s, offers: s.offers!.map(({ keeps: _k, ...o }) => o) }));
    expect(held({ ...silent, stops }, dealt(p)).apart).not.toEqual([]);
  });

  it("shows a plan that says a rule wrongly", () => {
    const wrong = { ...full, luck: { rare: { ...full.luck!["rare"]!, adds: { common: 10 } } } };
    expect(held(wrong, dealt(full), { runs: 4000 }).apart.join("\n")).toMatch(/alike with card:rare/);
  });

  it("a thing listed for no act never comes, and lends none of the chance of the others of its rarity", () => {
    // Two of Last Train's fittings are listed so; they were drawn alike with the rares of every act (2026-12-22).
    const cards = things("card", "rare", 3);
    const some: Pool = { holds: [{ id: "card:rare0", acts: [] }, { id: "card:rare1" }, { id: "card:rare2" }] };
    const p = plan({ things: cards, pools: { all: some }, stops: [{ id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "all" }] }] }], acts: [act(["fight", "fight"])] });
    near(along(p, "card:rare0").free, [0, 0]);
    near(along(p, "card:rare1").free, [1 / 2, 3 / 4]);
    expect(alike(p, "card").map((g) => g.ids)).toEqual([["card:rare0"], ["card:rare1", "card:rare2"]]);
  });

  // Regression (2026-12-22): after the last fight that pays, Delve! offers no keepsake that needs another one, and the
  // plan told twice their chance of being his by the end of the run.
  it("in the last act a thing that waits for a stop comes only while one is still ahead", () => {
    const cards = things("relic", "common", 2);
    const some: Pool = { holds: [{ id: "relic:common0", atLast: [["fight"], ["shop", "event"]] }, { id: "relic:common1" }] };
    const none = (id: string, as: "fight" | "shop" | "event" | "boss") => ({ id, name: id, as });
    const stops = [{ id: "hard", name: "Hard fight", as: "hard" as const, offers: [{ how: "choose" as const, draws: [{ pool: "all" }] }] }, none("fight", "fight"), none("shop", "shop"), none("event", "event"), none("boss", "boss")];
    const p = (last: readonly string[]) => plan({ things: cards, pools: { all: some }, stops, acts: [act(["hard", "boss"]), act(last)] });
    near(along(p(["hard", "fight", "hard", "boss"]), "relic:common0").free, [1 / 2, 1 / 2, 3 / 4, 3 / 4, 3 / 4, 3 / 4]);
    near(along(p(["hard", "fight", "hard", "boss"]), "relic:common1").free, [1 / 2, 1 / 2, 3 / 4, 3 / 4, 1, 1]);
    near(along(p(["hard", "shop", "event", "boss"]), "relic:common0").free, [1 / 2, 1 / 2, 3 / 4, 3 / 4, 3 / 4, 3 / 4]);
    near(along(p(["hard", "event", "shop", "boss"]), "relic:common0").free, [1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2]);
    expect(alike(p(["boss"]), "relic").map((g) => g.ids)).toEqual([["relic:common0"], ["relic:common1"]]);
  });

  it("holds things together that no draw tells apart", () => {
    const groups = alike(full, "relic").map((g) => `${g.rarity} ${g.ids.length}`);
    expect(groups).toEqual(["common 7", "uncommon 5", "rare 3", "shop 3"]);
  });
});
