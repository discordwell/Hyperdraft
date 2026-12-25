// The proofs of the wiki's answers about the run (wiki/questions.ts): what a fight pays, the stops, cards and parts, the
// foes who get back up, the crowd, the undercity, and the dark gods' deal. How one is written: test/helpers/proof.ts.

import { expect } from "vitest";
import type { Effect, GameState, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, contentHash, initialRun, legalActions, makeMap, opsIn, rollFenceStock, seed } from "../../../../packages/core/src/index.ts";
import { healsBetween } from "../../../../packages/wiki/src/heals.ts";
import { gods } from "../../bible/story.ts";
import { PEBBLE, game } from "../../content/index.ts";
import type { CardKey, PartKey } from "../../content/keys.ts";
import { STARTER, card, fight, foe, part } from "../../content/keys.ts";
import { PARTS } from "../../content/parts.ts";
import { debtRunOf } from "../../mechanics/state.ts";
import { fitOf, heldBy, lineSuits } from "../../mechanics/line/fit.ts";
import { lineTuning } from "../../mechanics/line/tuning.ts";
import type { Bar, BlessingId, DebtRun, Kind } from "../../mechanics/types.ts";
import { act, debtIn, edit, fightOf, nextFight, read } from "../helpers/fight.ts";
import { hints } from "../../wiki/hints.ts";
import type { Proofs } from "../helpers/proof.ts";
import { AT_PLAIN, foeHp, foes, hp, lands, legal, lined, rides, start, viewOf, wins } from "../helpers/proof.ts";

const SEEDS = Array.from({ length: 24 }, (_, i) => i + 1);
const runOf = (n: number, difficulty: "regular" | "hard" = "regular"): RunState => initialRun(game, { seed: seed(n), difficulty });
const on = (run: RunState, screen: GameState["screen"]): GameState => ({ schema: SCHEMA, contentHash: contentHash(game.content), run, screen });

/** A run come to a stop of this kind on Act 1's map, by the road. */
function at(kind: string, n = 3, change: (run: RunState) => void = () => {}): GameState {
  const map = makeMap(game, runOf(n), 1);
  for (const p of map.stops) {
    const run: RunState = { ...runOf(n), day: p.row + 2, map: { ...map, at: p.id, taken: [p.id] } };
    change(run);
    const s = on(run, { screen: "board" });
    const way = legal(s).find((k) => k.startsWith("travel:") && map.stops.find((x) => x.id === k.slice(7))?.kind === kind);
    if (way !== undefined) return act(game, s, way).state;
  }
  throw new Error(`no way to a ${kind} on seed ${n}`);
}
const shop = (n: number, change: (run: RunState) => void = () => {}, difficulty: "regular" | "hard" = "regular"): GameState => {
  const run = runOf(n, difficulty);
  change(run);
  return on(run, { screen: "fence", stock: rollFenceStock(game, run) });
};
const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card as string);
/** What a won fight gives, a choice at a time, each passed or, with no way past it, taken as it comes: the screens' names, with how many are shown. */
function pays(s0: GameState): { readonly shown: Readonly<Record<string, number>>; readonly after: GameState } {
  let s = s0;
  const shown: Record<string, number> = {};
  for (let i = 0; s.screen.screen === "reward" || s.screen.screen === "study"; i++) {
    if (i > 20) throw new Error("the rewards go on");
    if (s.screen.screen === "study") shown[s.screen.does ?? "upgrade"] = s.screen.left;
    else {
      const head = s.screen.queue[0]!;
      shown[head.choice] = "options" in head ? head.options.length : 0;
    }
    const all = legalActions(game, s);
    s = act(game, s, (all.find((l) => l.action.t === "skipCard" || l.action.t === "leaveRelic") ?? all[0]!).key).state;
  }
  return { shown, after: s };
}
/** A fight of the pack won outright, past the run's first. */
const won = (key: Parameters<typeof fight>[0], o: { readonly n?: number; readonly act?: 1 | 2; readonly gold?: number; readonly hp?: number } = {}): GameState => {
  const s = fightOf(game, fight(key), STARTER, { seed: o.n ?? 1, act: o.act ?? 1, gold: o.gold ?? 0, ...(o.hp === undefined ? {} : { hp: o.hp }) });
  s.run.closed = [fight(AT_PLAIN)];
  return wins(s);
};
/** The least and the most coin a fight paid, won over many runs. */
const range = (key: Parameters<typeof fight>[0], times = 1): string => {
  const all = Array.from({ length: 150 }, (_, i) => won(key, { n: i + 1 }).run.gold / times);
  return `${Math.min(...all)} to ${Math.max(...all)}`;
};

/** The one who gets back up in Act 2's hard fight, at `health` of his own, with this bar under a line that fells him. */
const upTo = (bar: Partial<Bar>): GameState => lands(lined(fightOf(game, fight("a2-hunt"), STARTER, { act: 2, hp: 70 }), 9999, bar));

/** Old No, who has a sign standing, felled for just his health with this bar under the line. */
function noAgain(bar: Partial<Bar>, s: GameState = edit(game, fightOf(game, fight("a1-under-last"), STARTER), (es) => void (es.run.hp = es.run.maxHp = 900))): GameState {
  const i = read(game, s).enc.enemies.findIndex((e) => e.enemy === foe("old_no"));
  return lands(lined(s, foeHp(s)[i]!, bar), i);
}

// ---- the gods ----------------------------------------------------------------------------------------------------------------

const GIFT: Readonly<Record<Kind, BlessingId>> = { spin: "frenzy", grind: "regrowth", hands: "loophole", flip: "afterglow" };
/** The debt's run state with a gift of each of these gods, owed for unless paid. */
const gifts =
  (gods: readonly Kind[], paid = false) =>
  (r: DebtRun): DebtRun => ({
    ...r,
    blessings: gods.map((god, i) => ({ id: GIFT[god], god, act: 1, debt: i + 1 })),
    owed: paid ? [] : gods.map((god, i) => ({ id: i + 1, god, blessing: GIFT[god], act: 1, from: "stash" as const })),
    letGo: paid ? gods.map((_, i) => i + 1) : [],
    nextId: gods.length + 1,
  });
const owes = (gods: readonly Kind[], paid = false, actNo: 1 | 2 | 3 | 4 = 1): GameState =>
  edit(game, fightOf(game, fight(AT_PLAIN), STARTER, { debt: gifts(gods, paid), act: actNo }), (es) => {
    es.run.hp = es.run.maxHp = 900;
    const his = debtIn(game, es.state).standing.map((x) => x.uid);
    for (const e of es.enc.enemies) if (!his.includes(e.uid)) e.hp = e.maxHp = 900;
  });
const standing = (s: GameState): number => debtIn(game, s).standing.length;

/** The middle one of many. */
const middle = (xs: readonly number[]): number => [...xs].sort((x, y) => x - y)[Math.floor(xs.length / 2)]!;

export const PROOFS: Proofs = {
  "what-hard-changes": {
    says: "fact",
    shows: "over the pack's foes: the middle one of their healths on Hard beside Regular's, and of the hits of the moves Hard has another of; the share of her missing health the seams give back",
    run: () => {
      const all = Object.values(game.content.enemies);
      const health = all.flatMap((e) => (e.hardBaseHp === undefined ? [] : [e.hardBaseHp / e.hp]));
      expect(health.length).toBeGreaterThan(all.length / 2);
      expect(middle(health)).toBeCloseTo(1.5, 0.5);
      const dealt = (e: Effect): number => opsIn(e).reduce((n, o) => n + (o.op === "attack" && typeof o.amount === "number" && typeof o.times === "number" ? o.amount * o.times : 0), 0);
      const hits = all.flatMap((e) => e.pattern.actions.flatMap((x) => (x.hardEffect === undefined || dealt(x.effect) === 0 ? [] : [dealt(x.hardEffect) / dealt(x.effect)])));
      expect(middle(hits)).toBeGreaterThan(1.7);
      expect(middle(hits)).toBeLessThan(2.3);
      for (const { into, share } of healsBetween(game)) expect(share.hard, `into Act ${into}`).toBeLessThan(share.regular);
    },
  },
  "how-long-is-a-run": {
    says: "fact",
    shows: "the pack's acts: all but the last have a map and a boss at its end; the last one is a Rest and a boss",
    run: () => {
      const { acts } = game.content;
      expect(acts).toHaveLength(4);
      expect(acts.map((x) => x.road ?? "a map")).toEqual(["a map", "a map", "a map", ["rest"]]);
      for (const x of acts) expect(makeMap(game, runOf(1), x.act).stops.filter((p) => p.kind === LAST_STOP), `Act ${x.act}`).toHaveLength(1);
    },
  },
  "a-good-deck": {
    says: "fact",
    shows: "the four are ways the wiki's own hints tell, each with cards of the pack",
    run: (a) => {
      const told: Readonly<Record<string, string>> = { "Big spins": "many spins", "Many free tricks": "many tricks that cost 0", "Throw your Block": "a lot of Block and cards that hit with it", "One of each kind": "one of each kind of trick" };
      for (const [name, says] of Object.entries(told)) {
        expect(a).toContain(says);
        expect(hints.ways!.find((w) => w.name === name)?.cards?.length, name).toBeGreaterThan(2);
      }
    },
  },
  "what-a-shop-costs": {
    says: "fact",
    shows: "over many shops of Act 1: every price asked of a card, but the one at half price, is its rarity's or half as much again where it comes fixed; every part's is between the two named; the first card out is the price named",
    run: (a) => {
      const eco = game.content.economy;
      const seen = new Set<number>();
      for (const n of SEEDS) {
        const { screen } = shop(n);
        if (screen.screen !== "fence") throw new Error("no shop");
        const { cards, relics, removalPrice } = screen.stock;
        expect(cards.filter((c) => c.full !== undefined)).toHaveLength(1);
        for (const c of cards) {
          const plain = eco.cardPrice[game.content.cards[c.offer.card]!.rarity as keyof typeof eco.cardPrice];
          expect([plain, plain * 1.5].map(Math.floor), `${c.offer.card} on seed ${n}`).toContain(c.full ?? c.price);
          seen.add(plain);
        }
        for (const r of relics) expect(r.price >= eco.relicPrice.common && r.price <= eco.relicPrice.rare).toBe(true);
        expect(a).toContain(`deck costs ${removalPrice}.`);
      }
      for (const price of seen) expect(a).toContain(String(price));
    },
  },
  "what-i-start-with": {
    says: "fact",
    shows: "a run's first deck on Regular is the cards the answer counts, and on Hard the Pebble as well",
    run: (a) => {
      const deck = (difficulty: "regular" | "hard"): string[] => Object.values(runOf(1, difficulty).deck).map((c) => game.content.cards[c.card]!.name).sort();
      const names = [...new Set(deck("regular"))];
      for (const n of names) expect(a, n).toMatch(new RegExp(`${["", "an? ", "two ", "three "][deck("regular").filter((x) => x === n).length]}${n}`));
      expect(a).toContain("Ten cards");
      expect(deck("regular")).toHaveLength(10);
      expect(deck("hard")).toEqual([...deck("regular"), PEBBLE.name].sort());
    },
  },
  // ---- cards --------------------------------------------------------------------------------------------------------------
  "take-a-card": {
    says: "fact",
    shows: "a hand is as many cards whatever the deck's size; the three may be left, and nothing comes for it",
    run: (a) => {
      const hand = (deck: readonly string[]): number => read(game, fightOf(game, fight(AT_PLAIN), deck)).enc.piles.hand.length;
      expect(hand([...STARTER, ...STARTER])).toBe(hand(STARTER));
      expect(a).toContain(`draw ${hand(STARTER)} cards`);
      const s = won("a1-bridge");
      const { shown, after } = pays(s);
      expect(a).toContain(`leave all ${shown["card"]}.`);
      expect([after.run.gold, deckOf(after)]).toEqual([s.run.gold, deckOf(s)]);
    },
  },
  "lose-a-card": {
    says: "fact",
    shows: "a shop's price twice, what a boss takes out for nothing, and a Stash that offers to",
    run: (a) => {
      const price = (s: GameState): number => (s.screen.screen === "fence" ? s.screen.stock.removalPrice! : NaN);
      const first = shop(1, (r) => void (r.gold = 500));
      const out = act(game, first, legal(first).find((k) => k.startsWith("removeCard:"))!).state;
      expect(deckOf(out)).toHaveLength(deckOf(first).length - 1);
      expect(first.run.gold - out.run.gold).toBe(price(first));
      expect(a).toContain(`for ${price(first)} coin, and ${price(on(out.run, { screen: "fence", stock: rollFenceStock(game, out.run) })) - price(first)} more`);
      const boss = won("a1-boss");
      expect(pays(boss).shown["remove"]).toBe(1);
      expect(pays(won("a1-bridge")).shown["remove"]).toBeUndefined();
      const stashes = SEEDS.flatMap((n) => {
        const s = at("stash", n).screen;
        return s.screen === "reward" && s.queue[0]?.choice === "thing" ? s.queue[0].options : [];
      });
      expect(stashes).toContainEqual({ gives: "deck", does: "remove", n: 1 });
      expect(a).toContain("may offer to take one");
    },
  },
  pebble: {
    says: "fact",
    shows: "Hard's deck holds one and Regular's none, and a shop with coin to spare lists every card of hers but it",
    run: () => {
      const pebbles = (s: GameState): number[] => Object.values(s.run.deck).filter((c) => c.card === PEBBLE.id).map((c) => c.uid);
      const s = shop(1, (r) => void (r.gold = 999), "hard");
      expect(pebbles(shop(1))).toEqual([]);
      expect(pebbles(s)).toHaveLength(1);
      const out = legal(s).filter((k) => k.startsWith("removeCard:"));
      expect(out).toHaveLength(deckOf(s).length - 1);
      expect(out).not.toContain(`removeCard:${pebbles(s)[0]}`);
    },
  },
  // ---- health and coin ----------------------------------------------------------------------------------------------------
  heal: {
    says: "fact",
    shows: "a Rest's health as the run starts, a plain and a hard fight's none, and that every act's boss gives some back on both settings (client/test/given-back.test.tsx: as much as stands under him on the map)",
    run: (a) => {
      const s = at("rest", 3, (r) => void (r.hp = 20));
      const rest = hp(act(game, s, legal(s).find((k) => k === "offDuty:rest")!).state) - 20;
      expect(a).toContain(`${rest} as you start`);
      expect(rest).toBe(Math.floor(s.run.maxHp * 0.3));
      const healed = (key: Parameters<typeof fight>[0]): number => pays(won(key, { hp: 20 })).after.run.hp - 20;
      expect([healed("a1-bridge"), healed("a1-orders")]).toEqual([0, 0]);
      for (const { into, share } of healsBetween(game)) for (const on of ["regular", "hard"] as const) expect(share[on], `into Act ${into} on ${on}`).toBeGreaterThan(0);
    },
  },
  "more-coin": {
    says: "fact",
    shows: "the least and the most of each kind of fight over a hundred and fifty runs, the undercity's twice that, and the coin a Stash shows",
    run: (a) => {
      expect(a).toContain(`A fight pays ${range("a1-bridge")}, a hard one ${range("a1-orders")}, a boss ${range("a1-boss")}.`);
      expect(range("a1-under-robe", 2)).toBe(range("a1-bridge"));
      const coin = SEEDS.flatMap((n) => {
        const s = at("stash", n).screen;
        return s.screen === "reward" && s.queue[0]?.choice === "thing" ? s.queue[0].options.flatMap((o) => (o.gives === "gold" ? [o.n] : [])) : [];
      });
      expect(coin.length).toBeGreaterThan(0);
      expect(coin.length).toBeLessThan(SEEDS.length);
      for (const n of coin) expect(a).toContain(`may have ${n} in it`);
    },
  },
  "hard-fight-worth-it": {
    says: "yes",
    shows: "a hard fight shows parts and pays its coin, and a plain one past the first shows none",
    run: (a) => {
      expect(a).toContain(`one of ${pays(won("a1-orders")).shown["eliteRelic"]}, and ${range("a1-orders")} coin. A plain fight pays ${range("a1-bridge")} and`);
      expect(Object.keys(pays(won("a1-bridge")).shown)).toEqual(["card"]);
    },
  },
  "rest-or-fix": {
    says: "fact",
    shows: "a Rest offers both; after either the other is gone, and the card fixed is fixed for the run",
    run: () => {
      const s = at("rest", 3, (r) => void (r.hp = 20));
      const has = (x: GameState, k: string): boolean => legal(x).some((l) => l.startsWith(k));
      expect([has(s, "offDuty:rest"), has(s, "offDuty:study")]).toEqual([true, true]);
      const rested = act(game, s, "offDuty:rest").state;
      expect([has(rested, "offDuty:rest"), has(rested, "offDuty:study")]).toEqual([false, false]);
      const into = act(game, s, legal(s).find((k) => k.startsWith("offDuty:study"))!).state;
      const fixed = act(game, into, legal(into).find((k) => k.startsWith("upgrade:"))!).state;
      expect([has(fixed, "offDuty:rest"), has(fixed, "offDuty:study"), fixed.run.hp]).toEqual([false, false, 20]);
      expect(Object.values(nextFight(game, fixed, fight(AT_PLAIN)).run.deck).filter((c) => c.tier > 0)).toHaveLength(1);
    },
  },
  "make-a-card-better": {
    says: "fact",
    shows: "a Rest fixes one, some Stash offers two, and a shop's shelf has three fixed",
    run: () => {
      expect(legal(at("rest")).some((k) => k.startsWith("offDuty:study"))).toBe(true);
      const offers = SEEDS.flatMap((n) => {
        const s = at("stash", n).screen;
        return s.screen === "reward" && s.queue[0]?.choice === "thing" ? s.queue[0].options : [];
      });
      expect(offers).toContainEqual({ gives: "deck", does: "upgrade", n: 2 });
      for (const n of SEEDS) {
        const s = shop(n).screen;
        expect(s.screen === "fence" && s.stock.cards.filter((c) => c.offer.tier > 0).length, `seed ${n}`).toBe(3);
      }
    },
  },
  // ---- parts --------------------------------------------------------------------------------------------------------------
  "parts-ask": {
    says: "fact",
    shows: "what the strip under a part draws (client/fit.tsx): it lights cards and counts them, more for a grind part over grinds than over none, and one of every three a hard fight shows suits the deck",
    run: () => {
      const fit = (deck: readonly CardKey[], p: PartKey) => fitOf(part(p), heldBy(fightOf(game, fight(AT_PLAIN), deck).run), lineTuning(game))!;
      const grinds = fit([...STARTER, "fifty_fifty", "fifty_fifty", "boardslide"], "organ_trucks");
      expect(grinds.lit).toBeGreaterThan(fit(STARTER, "organ_trucks").lit);
      expect(grinds.each).toHaveLength(STARTER.length + 3);
      for (const n of SEEDS) {
        const s = won("a1-orders", { n });
        const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
        if (head?.choice !== "eliteRelic") throw new Error("no parts");
        expect(head.options.some(lineSuits(game, s.run)), `seed ${n}`).toBe(true);
      }
    },
  },
  "picky-about-parts": {
    says: "fact",
    shows: "one of three taken after a hard fight leaves the deck as it was, stands beside the part she had, and offers no second",
    run: () => {
      const s = won("a1-orders");
      let x = s;
      while (x.screen.screen === "reward" && x.screen.queue[0]?.choice !== "eliteRelic") x = act(game, x, legal(x)[0]!).state;
      const after = act(game, x, legal(x)[0]!).state;
      expect(after.run.relics.length).toBe(x.run.relics.length + 1);
      expect(deckOf(after)).toEqual(deckOf(x));
      expect(after.screen.screen === "reward" ? after.screen.queue.map((q) => q.choice) : []).not.toContain("eliteRelic");
    },
  },
  "get-parts": {
    says: "fact",
    shows: "three to choose from after the first fight, a hard one and a boss, and three for sale at prices between the answer's",
    run: (a) => {
      const first = pays(wins(start({ health: 1 }))).shown["prizeRelic"];
      expect([first, pays(won("a1-orders")).shown["eliteRelic"], pays(won("a1-boss")).shown["bossRelic"]]).toEqual([3, 3, 3]);
      expect(a).toContain("One of 3 after");
      const prices = SEEDS.flatMap((n) => {
        const s = shop(n).screen;
        if (s.screen !== "fence") return [];
        expect(a).toContain(`A shop has ${s.stock.relics.length} for sale`);
        return s.stock.relics.map((r) => r.price);
      });
      expect(a).toContain(`for ${Math.min(...prices)} to ${Math.max(...prices)} coin`);
    },
  },
  // ---- the ones who get back up -------------------------------------------------------------------------------------------
  "got-up-again": {
    says: "fact",
    shows: "felled with two kinds on the bar he stands there with half his health, and his page says the sign's name; another foe does not",
    run: (a) => {
      const s = upTo({ spin: 1, flip: 1 });
      const { enemies } = read(game, s).enc;
      expect(enemies.map((e) => e.hp)).toEqual([Math.ceil(enemies[0]!.maxHp / 2)]);
      expect(JSON.stringify(game.content.enemies[enemies[0]!.enemy]!)).toContain("Gets Back Up");
      expect(a).toContain("Gets Back Up");
      expect(upTo({ spin: 1, flip: 1, hands: 1 }).screen.screen).not.toBe("encounter");
      expect(a).toContain("fewer than three kinds");
      expect(won("a1-orders").screen.screen).toBe("reward");
    },
  },
  "keep-him-down": {
    says: "fact",
    shows: "felled with three kinds on the bar he is gone and the fight won; with two, or eight of one, he is up; so is Old No with three, while a sign of his stands",
    run: (a) => {
      expect(a).toContain("Have three kinds");
      expect(upTo({ spin: 1, grind: 1, hands: 1 }).screen.screen).not.toBe("encounter");
      expect(upTo({ grind: 1, hands: 1 }).screen.screen).toBe("encounter");
      expect(upTo({ spin: 8 }).screen.screen).toBe("encounter");
      expect(noAgain({ spin: 1, grind: 1, hands: 1 }).screen.screen).toBe("encounter");
    },
  },
  "gets-up-once": {
    says: "no",
    shows: "up once, he is felled with nothing on the bar and stays down; Old No is up three times running, and what stands on him says so",
    run: () => {
      const up = upTo({});
      expect(up.screen.screen).toBe("encounter");
      expect(lands(lined(up, 9999)).screen.screen).not.toBe("encounter");
      const no = [1, 2].reduce((x) => noAgain({}, x), noAgain({}));
      expect(no.screen.screen).toBe("encounter");
      expect(JSON.stringify(viewOf(no))).toContain("As long as one of his signs stands he gets back up");
    },
  },
  // ---- the crowd ----------------------------------------------------------------------------------------------------------
  "crowd-counts": {
    says: "fact",
    shows: "called for spins: three cards of one spin and three of two add the same, a step more for each card, and a flip adds nothing",
    run: (a) => {
      const park = (keys: readonly CardKey[]): GameState => {
        const s = edit(game, fightOf(game, fight("a4-park"), keys, { act: 4, asks: true }), (es) => void (es.enc.player.energy = 9));
        return keys.reduce((x) => act(game, x, legal(x).find((k) => k.startsWith("play:"))!).state, act(game, s, "mech:line:call:spin").state);
      };
      const adds = (keys: readonly CardKey[]): number => viewOf(park(keys)).times.parts.find((p) => p.what === "crowd")?.adds ?? 0;
      const [one, two, three] = [1, 2, 3].map((n) => adds(Array.from({ length: n }, () => "frontside_180" as const))) as [number, number, number];
      expect(a).toContain(`The first adds ${one} to your multiplier, the second ${two - one}, the third ${three - two}, and so on.`);
      expect(adds(["three_sixty", "three_sixty", "three_sixty"])).toBe(three);
      expect(adds(["kickflip"])).toBe(0);
    },
  },
  "what-to-call": {
    says: "fact",
    shows: "with a deck of flips most of all, flips stand first, and neither a card nor the turn's end is there before she calls",
    run: () => {
      const s = fightOf(game, fight("a4-park"), ["kickflip", "kickflip", "kickflip", "three_sixty", "three_sixty"], { act: 4, asks: true });
      expect(viewOf(s).crowd!.asks![0]).toMatchObject({ kind: "flip", tricks: 3 });
      expect(legal(s).filter((k) => k.startsWith("play:") || k.startsWith("endTurn:"))).toEqual([]);
    },
  },
  // ---- the undercity --------------------------------------------------------------------------------------------------------
  "end-of-the-undercity": {
    says: "fact",
    shows: "the last fight of the road, and no other stop, holds a part nobody sells or gives, not the same on every run",
    run: () => {
      const road = Object.entries(PARTS).filter(([, p]) => p.from === "road").map(([k]) => part(k as PartKey) as string);
      const held = SEEDS.map((n) => {
        const holds = makeMap(game, runOf(n), 1).stops.filter((x) => x.holds !== undefined);
        expect(holds.map((x) => [x.kind, x.to.length > 0]), `seed ${n}`).toEqual([["under_hard", true]]);
        const s = shop(n).screen;
        if (s.screen === "fence") for (const r of s.stock.relics) expect(road).not.toContain(r.relic);
        return holds[0]!.holds as string;
      });
      for (const r of held) expect(road).toContain(r);
      expect(new Set(held).size).toBeGreaterThan(1);
    },
  },
  "must-i-go-down": {
    says: "no",
    shows: "beside the way down there is always one along the street; two fights and a Stash, then a way up or one more hard fight; double pay",
    run: () => {
      for (const n of SEEDS) {
        const { stops } = makeMap(game, runOf(n), 1);
        const by = (id: string) => stops.find((x) => x.id === id)!;
        const down = stops.filter((x) => x.detour);
        for (const x of stops.filter((y) => y.to.includes(down[0]!.id))) expect(x.to.some((t) => !by(t).detour), `seed ${n}`).toBe(true);
        expect(down.map((x) => x.kind)).toEqual(["door", "under", "stash", "under_hard"]);
        expect(down[2]!.to.map((t) => by(t).detour === true).sort()).toEqual([false, true]);
      }
      expect(range("a1-under-robe", 2)).toBe(range("a1-bridge"));
    },
  },
  // ---- the dark gods' deal --------------------------------------------------------------------------------------------------
  "take-a-blessing": {
    says: "fact",
    shows: "a gift of energy owed for gives it from the first turn; its Bailiff stands in this fight and the next, and his hits double",
    run: () => {
      const energy = (s: GameState): number => read(game, s).enc.player.energy;
      const s = owes(["spin"]);
      expect(energy(s)).toBe(energy(start()) - 9 + game.content.economy.energy + 1);
      expect(standing(s)).toBe(1);
      expect(standing(nextFight(game, s, fight(AT_PLAIN)))).toBe(1);
      const his = (x: GameState): number => {
        const only = edit(game, x, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => e.uid === debtIn(game, x).standing[0]!.uid)));
        return hp(only) - hp(rides(only)) - viewOf(only).closing.next;
      };
      // He takes aim on the fight's first turn, and swings from the second.
      const first = rides(s);
      expect(his(s)).toBe(0);
      expect(his(first)).toBeGreaterThan(0);
      expect(his(rides(first))).toBe(2 * his(first));
    },
  },
  "hand-a-blessing-back": {
    says: "no",
    shows: "at a later Rest nothing hands back what she took, and she may walk on and owe nobody",
    run: () => {
      const gods = (s: GameState): string[] => legal(s).filter((k) => k.startsWith("mech:debt:"));
      const s = at("rest");
      const took = act(game, s, gods(s)[0]!).state;
      expect(debtRunOf(took.run)!.owed).toHaveLength(1);
      const later = at("rest", 5, (r) => void (r.mech = took.run.mech!));
      expect(gods(later).filter((k) => !/^mech:debt:(take:\w+|walk)$/.test(k))).toEqual([]);
      expect(debtRunOf(act(game, s, "mech:debt:walk").state.run)!.owed).toEqual([]);
    },
  },
  "pay-a-debt": {
    says: "fact",
    shows: "owing the Carver in Act 1: four spins pay him, one each of three with a spin does, four flips do not, and four spins with him knocked out do not; four of a kind pay the god the answer gives that kind to; in Act 2 four spins pay nobody",
    run: (a) => {
      for (const [k, one] of [["spin", "spins"], ["grind", "grinds"], ["hands", "hand tricks"], ["flip", "flips"]] as const) {
        expect(a).toMatch(new RegExp(`\\b${gods[k].name}(?: wants)? ${one}\\b`, "i"));
        expect(debtIn(game, lands(lined(owes([k]), 5, { [k]: 4 }))).letGo).toHaveLength(1);
      }
      expect(debtIn(game, lands(lined(owes(["spin"], false, 2), 5, { spin: 4 }))).letGo).toHaveLength(0);
      const s = owes(["spin"]);
      const owed = (x: GameState, bar: Partial<Bar>): number => debtRunOf(lands(lined(x, 5, bar)).run)!.owed.length;
      const inFight = (x: GameState, bar: Partial<Bar>): number => debtIn(game, lands(lined(x, 5, bar))).letGo.length;
      expect([{ spin: 4 }, { spin: 1, grind: 1, hands: 1 }].map((b) => inFight(s, b))).toEqual([1, 1]);
      expect([{ flip: 4 }, { spin: 3 }, { flip: 1, grind: 1, hands: 1 }].map((b) => inFight(s, b))).toEqual([0, 0, 0]);
      expect(owed(s, { spin: 3 })).toBe(1);
    },
  },
  "after-paying": {
    says: "fact",
    shows: "a debt paid, no Bailiff is in the fight, and the gift still works",
    run: () => {
      const [owed, paid] = [owes(["spin"]), owes(["spin"], true)];
      expect([owed, paid].map((s) => debtIn(game, s).standing.length)).toEqual([1, 0]);
      expect(read(game, paid).enc.player.energy).toBe(game.content.economy.energy + 1);
    },
  },
  "knock-a-bailiff-out": {
    says: "no",
    shows: "landed on and felled with no feat, he is gone from the fight, the debt stands, and he is in the next one",
    run: () => {
      const s = owes(["spin"]);
      const him = debtIn(game, s).standing[0]!.uid;
      const out = lands(lined(s, 100), foes(s).indexOf(him));
      expect(foes(out)).not.toContain(him);
      const next = nextFight(game, wins(out), fight(AT_PLAIN));
      expect(debtRunOf(next.run)!.owed).toHaveLength(1);
      expect(standing(next)).toBe(1);
    },
  },
  "two-bailiffs": {
    says: "no",
    shows: "owing five, as many stand as the fight starts as the act's number and one more walks in each turn, in the order they were owed",
    run: () => {
      const gods = ["flip", "spin", "hands", "grind", "flip"] as const;
      for (const act of [1, 2, 3, 4] as const) expect(debtIn(game, owes(gods, false, act)).standing.map((x) => x.god)).toEqual(gods.slice(0, act));
      let s = owes(["flip", "spin", "hands"]);
      const seen = [1, 2, 3].map(() => {
        const now = debtIn(game, s).standing.map((x) => x.god);
        s = rides(s);
        return now;
      });
      expect(seen).toEqual([["flip"], ["flip", "spin"], ["flip", "spin", "hands"]]);
    },
  },
  "what-to-buy": {
    says: "fact",
    shows: "the first card taken out costs the price named, and it leaves the deck one card smaller",
    run: (a) => {
      const s = shop(1);
      if (s.screen.screen !== "fence") throw new Error("no shop");
      expect(a).toContain(`for ${s.screen.stock.removalPrice} coin`);
      const out = legal(s).find((k) => k.startsWith("removeCard:"));
      expect(out, "a card can be taken out").toBeDefined();
      expect(deckOf(act(game, s, out!).state).length).toBe(deckOf(s).length - 1);
    },
  },
  "where-is-the-shop": {
    says: "fact",
    shows: "over many maps of Acts 1 to 3 there is a shop on each, a road to one from every first stop, and later stops from which none leads to one",
    run: () => {
      let past = 0;
      for (const act of [1, 2, 3] as const)
        for (const n of SEEDS) {
          const { stops } = makeMap(game, { ...runOf(n), act }, act);
          expect(stops.filter((x) => x.kind === "shop").length, `act ${act}, seed ${n}`).toBeGreaterThan(0);
          const leads = (id: string): boolean => stops.find((x) => x.id === id)!.to.some((t) => stops.find((x) => x.id === t)?.kind === "shop" || leads(t));
          for (const x of stops.filter((y) => y.row === 0)) expect(x.kind === "shop" || leads(x.id), `act ${act}, seed ${n}, ${x.id}`).toBe(true);
          past += stops.filter((x) => !leads(x.id)).length;
        }
      expect(past).toBeGreaterThan(0);
    },
  },
};
