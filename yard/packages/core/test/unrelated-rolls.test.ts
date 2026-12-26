// Rule 129 (KEPT.md, bug 32; 2026-12-03): a choice you make never changes how an unrelated roll falls. A deal, an offer and a foe's
// moves were rolled by counters that every earlier choice moved on.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardId, CardUid, CaseId, CastRef, EnemyDef, Game, GameState, Op, RewardChoice } from "../src/index.ts";
import { cardId, createLog, rngKeys, rollCardOffer, rollFenceStock } from "../src/index.ts";
import { castName } from "../src/engine/encounter.ts";
import { noir } from "../../content-noir/src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { changed, keys, press, rewards, start } from "./play.ts";

const game = noir as unknown as Game;
const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);
const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`no fight on ${s.screen.screen}`);
  return s.screen.enc;
};

describe("the order of a deal", () => {
  const rare = Object.values(game.content.cards).filter((c) => c.rarity === "rare").map((c) => c.id);
  /** The next fight's cards as they are dealt, but for the first card, of a run that took or passed it and then took the second. */
  function dealt(n: number, first: "takeCard" | "skipCard"): CardId[] {
    const page = (card: CardId): RewardChoice => ({ choice: "card", options: [{ card, tier: 0 }] });
    let s = press(game, press(game, rewards(game, n, [page(rare[0]!), page(rare[1]!)]), first).s, "takeCard").s;
    for (let i = 0; i < 40 && s.screen.screen !== "encounter"; i++) s = press(game, s, keys(game, s)[0]!).s;
    const { hand, unseen } = enc(s).piles;
    return [...hand.map((h) => h.uid), ...unseen].map((u) => s.run.deck[u]!.card).filter((c) => c !== rare[0]);
  }
  it("is the same but for the card itself, whether an earlier one was taken or passed", () => {
    for (const n of SEEDS.slice(0, 12)) expect(dealt(n, "takeCard"), `seed ${n}`).toEqual(dealt(n, "skipCard"));
  });

  it("is the same in whatever order the cards were played before, and without one that is gone", () => {
    const fight = start(game, 3);
    const next = (n: number, order: (pile: CardUid[]) => CardUid[]): CardUid[] => {
      const s = changed(fight, (x) => {
        (x.run as { seed: unknown }).seed = n;
        const { piles } = enc(x), all = [...piles.hand.map((h) => h.uid), ...piles.unseen];
        Object.assign(piles, { hand: [], unseen: [], discard: order(all) });
      });
      const after = enc(press(game, s, "endTurn").s).piles;
      return [...after.hand.map((h) => h.uid), ...after.unseen];
    };
    for (const n of SEEDS) {
      const first = next(n, (p) => p);
      expect(first.length).toBeGreaterThan(6);
      expect(next(n, (p) => p.toReversed()), `seed ${n}`).toEqual(first);
      expect(next(n, (p) => p.filter((u) => u !== first[2])), `seed ${n}`).toEqual(first.filter((u) => u !== first[2]));
    }
    expect(new Set(SEEDS.map((n) => next(n, (p) => p).join())).size).toBeGreaterThan(20);
  });
});

it("a foe's moves are the same whoever else came in before him", () => {
  const foe = Object.values(scaffold.content.enemies)[0]!, [a, b] = foe.pattern.actions.map((x) => x.id);
  const rolls: EnemyDef = { ...foe, hp: 900, pattern: { ...foe.pattern, then: { kind: "pick", options: [{ action: a!, weight: 1, notTwice: false }, { action: b!, weight: 1, notTwice: false }] } } };
  const face = { cost: 0, keywords: [], effect: [{ op: "summon", enemy: foe.id, count: 1, upTo: null } as Op] };
  const call = { ...Object.values(scaffold.content.cards).find((c) => c.type !== "junk")!, id: cardId("call"), type: "skill", base: face, upgraded: face } as ActionCardDef;
  const g = { ...scaffold, content: { ...scaffold.content, enemies: { ...scaffold.content.enemies, [foe.id]: rolls }, cards: { ...scaffold.content.cards, [call.id]: call }, starterDeck: Array.from({ length: 12 }, () => call.id) } } as Game;
  /** What the one who comes on turn 2 shows for eight turns, `before` of his kind having come on turn 1. */
  const shows = (n: number, before: number): string => {
    let s = changed(start(g, n), (x) => void (x.run.hp = x.run.maxHp = 9999));
    for (let i = 0; i < before; i++) s = press(g, s, "play").s;
    s = press(g, press(g, s, "endTurn").s, "play").s;
    const { uid } = enc(s).enemies.at(-1)!, all: unknown[] = [];
    for (let i = 0; i < 8; i++) {
      all.push(enc(s).enemies.find((e) => e.uid === uid)!.intent?.action);
      s = press(g, s, "endTurn").s;
    }
    return all.join();
  };
  for (const n of SEEDS.slice(0, 12)) expect([1, 2].map((k) => shows(n, k)), `seed ${n}`).toEqual([shows(n, 0), shows(n, 0)]);
  expect(new Set(SEEDS.map((n) => shows(n, 0))).size).toBeGreaterThan(5);
});

describe("one of a pool that is gone changes a draw only where it was drawn", () => {
  const without = (id: string | null): Game => (id === null ? game : { ...game, content: { ...game.content, cards: Object.fromEntries(Object.entries(game.content.cards).filter(([k]) => k !== id)) as Game["content"]["cards"] } });
  const cards = Object.values(game.content.cards).filter((c) => ["common", "uncommon", "rare"].includes(c.rarity)).map((c) => c.id as string);
  const relics = Object.values(game.content.relics).filter((r) => r.rarity !== "boss").map((r) => r.id as string);
  const owning = (n: number, gone: string | null) => changed(start(game, n), (s) => void (s.run.relics = (gone === null ? [] : [gone]) as typeof s.run.relics)).run;
  const names: CastRef = { cast: "fromClosed", choices: ["k1", "k2", "k3", "k4", "k5"].map((c) => ({ case: c as CaseId, name: c })), fallback: "nobody" };

  it.each<[string, readonly string[], (n: number, gone: string | null) => readonly string[]]>([
    ["the cards a fight offers", cards, (n, gone) => rollCardOffer(without(gone), start(game, n).run, rngKeys.offer("x" as never), "elite").map((o) => o.card)],
    ["the cards a shop sells", cards, (n, gone) => rollFenceStock(without(gone), start(game, n).run).cards.map((c) => c.offer.card)],
    ["the keepsakes a shop sells, one owned", relics, (n, gone) => rollFenceStock(game, owning(n, gone)).relics.map((r) => r.relic)],
    ["the name of somebody met before", ["k1", "k2", "k3", "k4", "k5"], (n, gone) => {
      const state = changed(start(game, n), (x) => Object.assign(x.run, { closed: ["k1", "k2", "k3", "k4", "k5"].filter((c) => c !== gone) }));
      return [castName({ game, state, log: createLog(false) }, rngKeys.cast("x" as never, 1), names)!];
    }],
  ])("%s", (_what, all, draw) => {
    let same = 0, other = 0;
    for (const n of SEEDS) {
      const was = draw(n, null), rest = all.filter((x) => !was.includes(x));
      for (const gone of [...was, ...rest.slice(0, 12)]) {
        const now = draw(n, gone), at = was.indexOf(gone);
        if (at === -1) expect(now, `seed ${n}, without ${gone}`).toEqual(was), same++;
        else {
          expect([now.length, now.slice(0, at), now.includes(gone), was.filter((x) => x !== gone && !now.includes(x))], `seed ${n}, without ${gone}`).toEqual([was.length, was.slice(0, at), false, []]);
          other++;
        }
      }
    }
    expect([same > 10, other > 10]).toEqual([true, true]);
  });
});

// LN540: money became a range, and no run of a seed was to change by it.
it("what a fight pays from a range moves nothing else in a run", () => {
  const { economy } = scaffold.content;
  const paying = (gold: Partial<typeof economy.gold>): Game => ({ ...scaffold, content: { ...scaffold.content, economy: { ...economy, gold: { ...economy.gold, ...gold } } } }) as unknown as Game;
  const run = (g: Game, n: number): { pages: string[]; gold: number } => {
    const pages: string[] = [];
    let s = start(g, n);
    for (let i = 0; i < 400 && s.screen.screen !== "over"; i++) {
      const { gold: _, ...rest } = s.run;
      pages.push(JSON.stringify([s.screen, { ...rest, contentHash: null }]));
      const k = keys(g, s);
      s = press(g, s, k.find((x) => x === "offDuty:fence") ?? k.find((x) => x === "leaveFence") ?? k[0]!).s;
    }
    return { pages, gold: s.run.gold };
  };
  const golds = new Set<number>();
  for (const n of SEEDS.slice(0, 8)) {
    const flat = run(paying({ normal: 200 }), n), range = run(paying({ normal: { min: 200, max: 260 } }), n);
    expect(range.pages, `seed ${n}`).toEqual(flat.pages);
    golds.add(range.gold - flat.gold);
  }
  expect(golds.size).toBeGreaterThan(2);
});
