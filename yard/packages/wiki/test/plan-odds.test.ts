// How likely a run is to be offered a thing by each act's end (src/plan/odds.ts), as "Plan a run" says it: held against
// runs dealt from the same plan a draw at a time, by a dealer below that shares nothing with it. Each rule that a game
// deals by has a plan of its own, and a plan that leaves the rule out is found. A game's own plan against its own runs is
// its run-plan.test.ts.

import { expect, it } from "vitest";
import { held, rolls } from "../src/plan/held.ts";
import type { Deal, Dealt } from "../src/plan/held.ts";
import { metBy, onAverage } from "../src/plan/met.ts";
import { alike, oddsAlong, standsAt } from "../src/plan/odds.ts";
import type { Act, Draw, Offer, Pool, RunPlan, Stop, Thing } from "../src/plan/plan.ts";
import { planFaults } from "../src/plan/plan.ts";

const things = (kind: string, rarity: string, n: number): Thing[] => Array.from({ length: n }, (_, i) => ({ id: `${kind}:${rarity}${i}`, kind, name: `${rarity} ${i}`, rarity, forms: [{ text: "Deal 6." }] }));
const all = (of: readonly Thing[], more: Partial<Pool> = {}): Pool => ({ holds: of.map((t) => ({ id: t.id })), ...more });
const act = (stops: readonly string[], more: Partial<Act> = {}): Act => ({ name: "Act 1", holds: Object.fromEntries([...new Set(stops.map((s) => standsAt(s).kind))].map((k) => [k, { least: 1, mean: 5, most: 9 }])), ways: [{ name: "The usual way", stops }], ...more });
const stop = (id: string, as: Stop["as"], ...offers: Offer[]): Stop => ({ id, name: id, as, offers });
const plan = (more: Pick<RunPlan, "things" | "pools" | "stops" | "acts"> & Partial<RunPlan>): RunPlan => ({ game: "toy", title: "Toy", kinds: [...new Set(more.things.map((t) => t.kind))].map((id) => ({ id, one: id, many: `${id}s` })), ...more });
const wayOf = (p: RunPlan) => p.acts.map((a) => a.ways[0]!.stops);
/** The chance of its having been his to have after each stop, to six places. */
const free = (p: RunPlan, id: string): number[] => (expect(planFaults(p)).toEqual([]), oddsAlong(p, wayOf(p), id).slice(1).map((x) => x.free));
const near = (got: readonly number[], want: readonly number[]): void => expect(got.map((x) => x.toFixed(6))).toEqual(want.map((x) => x.toFixed(6)));

/** Rolls a run out of a plan, a draw at a time, as a dealer would: written apart from odds.ts on purpose. */
function dealt(p: RunPlan): Deal {
  const things = new Map(p.things.map((t) => [t.id, t])), stops = new Map(p.stops.map((s) => [s.id, s]));
  return (run, route, pick) => {
    const roll = rolls(run + 1_000_003), had = new Set<string>(), took: string[] = [], shown = new Set<string>(), passed = new Set<string>(), now = new Set<string>();
    const luck = new Map(Object.entries(p.luck ?? {}).map(([k, l]) => [k, l.start]));
    /** One of them by its weight. */
    const by = <T>(of: readonly T[], weighs: (x: T) => number): T => {
      let at = roll() * of.reduce((a, x) => a + weighs(x), 0);
      return of.find((x) => (at -= weighs(x)) < 0)!;
    };
    const one = (d: Draw, act: number, laid: readonly string[], sold: boolean): string | null => {
      const pool = p.pools[d.pool]!, here = pool.holds.filter((h) => h.acts?.includes(act + 1) ?? true), may = here.filter((h) => !laid.includes(h.id));
      const not = (gone: ReadonlySet<string>) => may.filter((h) => !gone.has(h.id));
      let left = pool.leaves === undefined ? may : pool.leaves === "seen" ? (not(shown).length === 0 ? may : not(shown)) : not(had);
      if (pool.leaves === "left" && !sold && left.some((h) => !passed.has(h.id))) left = left.filter((h) => !passed.has(h.id));
      if (pool.rests !== undefined && here.filter((h) => !had.has(h.id) && !now.has(h.id)).length >= pool.rests) left = left.filter((h) => !now.has(h.id));
      if (left.length === 0) return null;
      const last = left.filter((h) => things.get(h.id)!.rarity === pool.leftLast);
      if (!sold && last.some((h) => !passed.has(h.id))) left = left.filter((h) => !last.includes(h) || !passed.has(h.id));
      const l = d.luck === undefined ? undefined : p.luck![d.luck]!;
      if (d.odds !== undefined) {
        const odds = { ...d.odds }, whole = l === undefined ? 0 : (odds[l.raises] ?? 0) + (odds[l.from!] ?? 0);
        if (l !== undefined && odds[l.raises] !== undefined && odds[l.from!] !== undefined) {
          odds[l.raises] = Math.min(whole, Math.max(0, odds[l.raises]! + luck.get(d.luck!)!));
          odds[l.from!] = whole - odds[l.raises]!;
        }
        const rarity = by(Object.keys(odds), (r) => odds[r]!), of = left.filter((h) => things.get(h.id)!.rarity === rarity);
        if (of.length > 0) left = of;
      }
      const got = by(left, (h) => (h.leans !== undefined && p.sets![h.leans.once]!.some((x) => had.has(x)) ? h.leans.weight : (h.weight ?? 1))).id, rarity = things.get(got)!.rarity!;
      if (l !== undefined) luck.set(d.luck!, rarity === l.raises ? l.start : luck.get(d.luck!)! + (l.adds[rarity] ?? 0));
      return got;
    };
    const meet = (offers: readonly Offer[], act: number): Dealt => {
      const free: string[] = [], sale: string[] = [];
      for (const o of offers) {
        if (!(o.acts?.includes(act + 1) ?? true) || roll() >= (o.chance ?? 1)) continue;
        const laid: string[] = [], keep = o.keeps === undefined ? undefined : p.keeps![o.keeps]!, draws = o.draws.flatMap((d) => Array.from({ length: d.times ?? 1 }, () => d));
        // How many he has of each group he has enough of, a thing he has twice counted twice.
        const groups = (keep?.pools ?? []).map((k) => ({ k, n: took.filter((x) => p.pools[k]!.holds.some((h) => h.id === x)).length })).filter((g) => g.n >= keep!.of);
        if (groups.length > 0 && roll() < keep!.chance) draws[draws.length - 1] = { ...draws.at(-1)!, pool: by(groups, (g) => g.n).k };
        for (const d of draws) laid.push(...[one(d, act, laid, o.how === "buy")].filter((x) => x !== null));
        laid.forEach((x) => (shown.add(x), now.add(x)));
        (o.how === "buy" ? sale : free).push(...laid);
        const got = o.how === "given" ? laid : o.how === "buy" ? [] : Array.from({ length: Math.min(o.take ?? 1, laid.length) }, () => laid.splice(pick(laid.length), 1)[0]!);
        got.forEach((x) => (had.add(x), took.push(x)));
        if (o.how !== "buy") laid.forEach((x) => passed.add(x));
      }
      return { free, sale };
    };
    return [meet(p.opens ?? [], 0), ...route.flatMap((way, act) => {
      const been = new Set<string>();
      if (act > 0) now.clear();
      return way.map((at) => {
        const { kind } = standsAt(at), here = stops.get(kind)!, crew = (p.acts[act]!.who?.[kind] ?? []).filter((w) => here.once !== true || !been.has(w.name));
        const who = crew.length === 0 ? undefined : by(crew, (w) => w.chance);
        if (who !== undefined) been.add(who.name);
        return meet([...(here.offers ?? []), ...(who?.offers ?? [])], act);
      });
    })];
  };
}

const cards = [...things("card", "common", 14), ...things("card", "uncommon", 9), ...things("card", "rare", 5)], odds = { common: 60, uncommon: 35, rare: 5 };
const relics = [...things("relic", "common", 7), ...things("relic", "uncommon", 5), ...things("relic", "rare", 3), ...things("relic", "shop", 3)];
/** Two acts of a run with every rule most games deal by: rarities and a luck that climbs, weights, acts, what leans on what he has, and what he has staying away. */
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
    stop("fight", "fight", { how: "choose", draws: [{ pool: "cards", odds, luck: "rare", times: 3 }] }, { how: "given", draws: [{ pool: "found" }], chance: 0.15 }),
    stop("hard", "hard", { how: "given", draws: [{ pool: "found", odds: { common: 50, uncommon: 33, rare: 17 } }] }, { how: "choose", draws: [{ pool: "cards", odds: { common: 0, uncommon: 60, rare: 40 }, luck: "rare", times: 3 }] }),
    stop("shop", "shop", { how: "buy", draws: [{ pool: "cards", odds, times: 5 }] }, { how: "buy", draws: [{ pool: "sold", times: 2 }] }),
    stop("treasure", "treasure", { how: "choose", take: 2, draws: [{ pool: "found", times: 4 }] }),
    stop("boss", "boss", { how: "choose", draws: [{ pool: "cards", odds: { rare: 1 }, luck: "rare", times: 3 }] }),
  ],
  acts: [act(["fight", "fight", "shop", "hard", "treasure", "fight", "boss"]), { ...act(["fight", "hard", "shop", "fight", "hard", "boss"]), name: "Act 2" }],
});
const relicsBy = (more: Partial<Pool>): RunPlan => ({ ...full, pools: { ...full.pools, found: { ...full.pools["found"]!, ...more }, sold: { ...full.pools["sold"]!, ...more } } });
const people = things("person", "", 5), parts = things("part", "", 6), some = [...things("card", "common", 16), ...things("card", "uncommon", 12)];
const group = (n: number): Pool => all(some.filter((_, i) => i % 5 === n || i % 7 === n)), page: Offer = { how: "choose", draws: [{ pool: "cards", odds: { common: 60, uncommon: 40 }, times: 3 }] };
const boats = plan({
  things: [...people, ...parts],
  pools: { people: all(people, { leaves: "seen" }), a: all(parts.slice(0, 4)), b: all(parts.slice(2)) },
  stops: [stop("boat", "other", { how: "choose", draws: [{ pool: "people", times: 2 }], chance: 0.6 }), { id: "fight", name: "Fight", as: "fight", once: true }],
  acts: [act(["boat", "fight", "boat", "fight", "boat", "fight", "boat", "boat"], { who: { fight: [{ name: "A", chance: 0.25, offers: [{ how: "choose", draws: [{ pool: "a", times: 2 }] }] }, { name: "B", chance: 0.25, offers: [{ how: "choose", draws: [{ pool: "b" }] }] }, { name: "C", chance: 0.25 }, { name: "D", chance: 0.25 }] } })],
});
const keeping = plan({
  things: some, pools: { cards: all(some), a: group(0), b: group(1), c: group(2) }, keeps: { more: { pools: ["a", "b", "c"], of: 2, chance: 0.8 } },
  stops: [stop("fight", "fight", { ...page, keeps: "more" }), stop("shop", "shop", { ...page, how: "buy" })],
  acts: [act(["fight", "fight", "fight", "fight", "shop", "fight", "fight"]), { ...act(["fight", "fight", "fight", "fight", "fight"]), name: "Act 2" }],
});

// 2026-12-22: Delve! and The Beast draw what was left last, and a trophy offered in 60 runs of a hundred was told as 53; Only
// Skating rests a part it has shown for the act, and each stood 2 to 10 points low. 2026-12-25: Harrow offers a rare he left
// only after the others, and the plan told 42 runs of a hundred for one that comes in 49.
it.each<[string, RunPlan, RunPlan?]>([
  ["rarities, a luck that climbs, weights, acts, leanings and what he has", full, { ...full, luck: { rare: { ...full.luck!["rare"]!, adds: { common: 10 } } } }],
  ["what he left, which is drawn last", relicsBy({ leaves: "left" }), full],
  ["a rare he left, which comes after the other rares", { ...full, pools: { ...full.pools, cards: { ...full.pools["cards"]!, leftLast: "rare" } } }, full],
  ["what an act has shown, which waits for the next", relicsBy({ rests: 3 }), full],
  ["people who ask again once all have asked, and a foe who stands in an act once", boats],
  ["a place kept for more of what he has", keeping, { ...keeping, stops: keeping.stops.map((s) => ({ ...s, offers: s.offers!.map(({ keeps: _, ...o }) => o) })) }],
])("tells the chance runs bear out, and finds a plan that leaves the rule out: %s", (_, p, without) => {
  expect(planFaults(p)).toEqual([]);
  expect(held(p, dealt(p), { runs: 5000 }).apart).toEqual([]);
  if (without !== undefined) expect(held(without, dealt(p), { runs: 3000 }).apart).not.toEqual([]);
});

it("tells the chance a hand works out: three of ten, one that rests, and one listed for no act", () => {
  const ten = things("card", "common", 10), nine = things("relic", "common", 9), three = (pool: string): Offer => ({ how: "choose", draws: [{ pool, times: 3 }] });
  near(free(plan({ things: ten, pools: { all: all(ten) }, stops: [stop("fight", "fight", three("all"))], acts: [act(["fight", "fight", "fight"])] }), "card:common0"), [0.3, 0.51, 0.657]);
  // Three of nine, then three of the six not shown yet; in the next act he has two, and the other seven may come.
  near(free(plan({ things: nine, pools: { all: all(nine, { leaves: "owned", rests: 3 }) }, stops: [stop("treasure", "treasure", three("all"))], acts: [act(["treasure", "treasure"]), act(["treasure"])] }), "relic:common0"), [3 / 9, 6 / 9, 6 / 9 + (3 / 9) * (3 / 7)]);
  // A shop shows him both there are: what he has seen may come again once there is nothing else.
  const two = things("card", "common", 2), again = stop("shop", "shop", { how: "buy", draws: [{ pool: "all", times: 2 }] });
  near(free(plan({ things: two, pools: { all: all(two, { leaves: "seen" }) }, stops: [again, stop("fight", "fight", { how: "choose", draws: [{ pool: "all" }] })], acts: [act(["shop", "fight"])] }), "card:common0"), [0, 1 / 2]);
  // Harrow, 2026-12-25: two of its boss's relics never lie in one choice, and the plan told 50 runs of a hundred for 46.
  const four = things("relic", "boss", 4), pair = plan({ things: four, pools: { all: { holds: four.map((t, i) => ({ id: t.id, ...(i < 2 ? { apart: "no Hunch" } : {}) })) } }, stops: [stop("boss", "boss", { how: "choose", draws: [{ pool: "all", times: 2 }] })], acts: [act(["boss"])] });
  near([...free(pair, "relic:boss0"), ...free(pair, "relic:boss2")], [5 / 12, 7 / 12]);
  // Last Train, 2026-12-22: two of its fittings are listed so, and lent their chance to the rares of every act.
  const none = plan({ things: ten.slice(0, 3), pools: { all: { holds: ten.slice(0, 3).map((t, i) => ({ id: t.id, ...(i === 0 ? { acts: [] } : {}) })) } }, stops: [stop("fight", "fight", { how: "choose", draws: [{ pool: "all" }] })], acts: [act(["fight", "fight"])] });
  near([...free(none, "card:common0"), ...free(none, "card:common1")], [0, 0, 1 / 2, 3 / 4]);
  expect(alike(none, "card").map((g) => g.ids)).toEqual([["card:common0"], ["card:common1", "card:common2"]]);
});

// Delve!, 2026-12-22: after the last fight that pays it offers no keepsake that needs another one, and the plan told twice their chance.
it("in the last act counts a thing that waits for a stop only while one is still ahead", () => {
  const two = things("relic", "common", 2), pools = { all: { holds: [{ id: "relic:common0", atLast: [["fight"], ["shop", "event"]] }, { id: "relic:common1" }] } as Pool };
  const stops = [stop("hard", "hard", { how: "choose", draws: [{ pool: "all" }] }), ...(["fight", "shop", "event", "boss"] as const).map((x) => stop(x, x))];
  const by = (...last: string[]) => free(plan({ things: two, pools, stops, acts: [act(["hard", "boss"]), act([...last, "boss"])] }), "relic:common0").slice(2);
  near(by("hard", "fight", "hard"), [3 / 4, 3 / 4, 3 / 4, 3 / 4]);
  near(by("hard", "event", "shop"), [1 / 2, 1 / 2, 1 / 2, 1 / 2]);
});

// Only Skating, 2026-12-22: down the way with the most hard fights its parts came to millions of ways: 47 seconds for one of
// them in the reader's browser, and 3 points low by the end.
it("follows a long act of a resting pool whose things are of many sorts, and quickly", () => {
  const its = [["common", 8], ["uncommon", 9], ["rare", 10], ["shop", 4]].flatMap(([r, n]) => things("part", r as string, n as number)), rests = { leaves: "owned", rests: 3 } as const;
  const first = its.filter((t) => ["common0", "common1", "uncommon0", "uncommon1", "rare0", "rare1", "rare2", "rare3"].includes(t.id.slice(5))), way = ["hard", "shop", "hard", "shop", "shop", "hard", "shop"];
  const p = plan({
    things: its, pools: { found: all(its.slice(0, 27), rests), sold: all(its.slice(27), rests), first: all(first, { leaves: "owned" }), keeper: all(its.slice(0, 1), { leaves: "owned" }) },
    stops: [stop("hard", "hard", { how: "choose", draws: [{ pool: "keeper" }, { pool: "found", times: 2 }] }), stop("shop", "shop", { how: "buy", draws: [{ pool: "sold" }, { pool: "found", times: 2 }] })],
    opens: [{ how: "choose", draws: [{ pool: "first", times: 3 }] }], acts: [act(way), act(way), act(way)],
  });
  const began = performance.now();
  for (const same of alike(p, "part")) oddsAlong(p, wayOf(p), same.ids[0]!);
  expect(performance.now() - began, "a page works them all out at each press").toBeLessThan(6000);
  expect(held(p, dealt(p), { runs: 3000 }).apart).toEqual([]);
});

it("tells how often a run is offered at least one of several, and how many of them on average", () => {
  const route = wayOf(full), deal = dealt(full), runs = 5000, groups = [[cards[0]!.id, cards[17]!.id, cards[26]!.id], [relics[2]!.id, relics[8]!.id, relics[16]!.id]], met = groups.map(() => 0);
  for (let run = 0; run < runs; run++) {
    const next = rolls(run * 7919 + 17), free = new Set(deal(run, route, (below) => Math.floor(next() * below)).flatMap((d) => d.free));
    groups.forEach((g, i) => { if (g.some((id) => free.has(id))) met[i]!++; });
  }
  groups.forEach((g, i) => expect(Math.abs(oddsAlong(full, route, g).at(-1)!.free - met[i]! / runs), g.join()).toBeLessThan(0.025));
  // Two of four in each fight: each of these half the time, and neither of them once in six.
  const four = things("card", "common", 4), p = plan({ things: four, pools: { all: all(four) }, stops: [stop("fight", "fight", { how: "choose", draws: [{ pool: "all", times: 2 }] })], acts: [act(["fight"]), act(["fight", "fight"])] });
  const two = [four[0]!.id, four[1]!.id], by = metBy(wayOf(p), two.map((id) => oddsAlong(p, wayOf(p), id)), oddsAlong(p, wayOf(p), two), "free");
  near(by.flatMap((m) => [m.n, m.any]), [1, 5 / 6, 2 * (7 / 8), 1 - 1 / 216]);
  expect([0, 0.04, 1, 1.75, 9.94, 9.96, 23.4].map(onAverage)).toEqual(["0", "<0.1", "1", "1.8", "9.9", "10", "23"]);
});
