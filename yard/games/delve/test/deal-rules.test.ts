// What each deal does on the course and between two fights (mechanics/course/deals.ts, deals/): played through the
// engine on the pack a run under the deal plays.

import { describe, expect, it } from "vitest";
import type { CardId, CaseId, Game, GameState } from "../../../packages/core/src/index.ts";
import { deckCards, gameForRun, newRun, relicPool, rewardCards, seed } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { IDS } from "../content/act1/index.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { canTake } from "../mechanics/course/events.ts";
import { forecast } from "../mechanics/course/forecast.ts";
import type { Kind, KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";
import { rowOf } from "../mechanics/course/row.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { courseEvents, courseIn, deckOf, edit, foeAt, read, work } from "./helpers/course-fixture.ts";

const KIND_KEYS = Object.keys(KINDS) as KindKey[];
/** The kind of a card in the deck. */
const kindOf = (s: GameState, uid: number): Kind => KINDS[KIND_KEYS.find((k) => kindId(k) === s.run.deck[uid as never]!.card)!];
/** The course as the dealt game holds it. */
const courseOf = (dealt: Game) => dealt.rules.mechanics.defining!;

type Deal = "double-or-nothing" | "borrow-what-you-like";
const DEALS: readonly Deal[] = ["double-or-nothing", "borrow-what-you-like"];

/** A new run under a deal, and the game it plays. */
function runOf(deal: Deal): { readonly dealt: Game; readonly state: GameState } {
  const state = newRun(game, { seed: seed(1), difficulty: "hard", tuning: `deal-${deal}` });
  return { dealt: gameForRun(game, state.run), state };
}

/** A fight under a deal with a deck small enough to be the first hand. */
function fightIn(dealt: Game, deck: readonly Entry[], at: CaseId = IDS.flock): GameState {
  const entries = deck.map((e) => (typeof e === "string" ? ([e, 1] as const) : e));
  const s = encounterState(dealt, { caseId: at, difficulty: "hard", soured: false, deck: entries.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 1, tier })), relics: [], flags: [], hp: 70 }, 3);
  expect(s.run.tuning ?? null).toBe(dealt.tuningName ?? null);
  expect(read(s, dealt).enc.piles.hand.length, "the whole deck is in the hand").toBeGreaterThanOrEqual(deck.length);
  return s;
}

/** A row's payload: a kind at a block, each card of the deck laid once. */
function row(s: GameState, ...laid: readonly (readonly [KindKey, number])[]): string {
  const used = new Set<number>();
  return laid
    .map(([k, at]) => {
      const uid = deckOf(s, k).find((u) => !used.has(u))!;
      used.add(uid);
      return `${uid}@${at}`;
    })
    .join(",");
}

const tierOf = (s: GameState, k: KindKey): number => s.run.deck[deckOf(s, k)[0]!]!.tier;
/** Every foe's health up to `n`, so the fight is over or is not. */
const foesAt = (s: GameState, n: number, dealt: Game): GameState => edit(s, (es) => es.enc.enemies.forEach((e) => (e.hp = n)), dealt);
const won = (s: GameState): boolean => s.screen.screen !== "encounter";

describe.each(DEALS)("%s", (deal) => {
  it("plays a pack its own check passes", () => {
    const { dealt } = runOf(deal);
    expect(courseOf(dealt).check!(dealt)).toEqual([]);
  });

  it("offers nothing it keeps out: no reward, no shop, no keepsake and no event", () => {
    const { dealt, state } = runOf(deal);
    const out = new Set<string>(dealt.content.notOffered);
    expect(out.size).toBeGreaterThan(0);
    expect(rewardCards(dealt).filter((c) => out.has(c.id))).toEqual([]);
    expect(relicPool(dealt, state.run, ["common", "uncommon", "rare", "boss"]).filter((r) => out.has(r))).toEqual([]);
    const gives = EVENTS.flatMap((e) => e.choices).filter((c) => JSON.stringify(c).match(/"k":"card","kind":"(\w+)"/g)?.some((x) => out.has(kindId(/"kind":"(\w+)"/.exec(x)![1] as KindKey))));
    for (const c of gives) expect(canTake(dealt, state.run, null, c), c.label).toBe(false);
  });
});

describe("Double or Nothing", () => {
  const deal = "double-or-nothing";
  const { dealt, state } = runOf(deal);

  it("the course is twice as long, and the deck holds twice the edges and Braces and no wall", () => {
    const count = (s: GameState, k: KindKey) => deckOf(s, k).length;
    const plain = newRun(game, { seed: seed(1), difficulty: "hard" });
    for (const k of ["pick", "mattock", "chisel", "brace"] as const) expect(count(state, k), k).toBe(2 * count(plain, k));
    expect(count(state, "wall")).toBe(0);
    expect(count(state, "lamp")).toBe(count(plain, "lamp"));
    expect(courseIn(fightIn(dealt, ["pick"]), dealt).len).toBe(2 * courseIn(fightIn(game, ["pick"]), game).len);
  });

  it("an edge beside an edge is refused; an empty block or a card that is no edge parts them", () => {
    const s = fightIn(dealt, ["pick", "mattock", "chisel", "brace"]);
    const refused = (payload: string) => expect(() => work(s, payload, dealt), payload).toThrow(/not legal/);
    refused(row(s, ["pick", 0], ["chisel", 1]));
    refused(row(s, ["mattock", 0], ["pick", 2]));
    work(s, row(s, ["pick", 0], ["chisel", 2]), dealt);
    work(s, row(s, ["mattock", 0], ["brace", 2], ["pick", 3]), dealt);
    expect(courseOf(dealt).endTurn!.problem(read(s, dealt), row(s, ["mattock", 0], ["pick", 2]))).toMatch(/Pick would touch Mattock, and no edge can touch another edge/);
    // A plain run lays them side by side as ever.
    const p = fightIn(game, ["pick", "chisel"]);
    work(p, row(p, ["pick", 0], ["chisel", 1]), game);
  });

  it("no row the search grows holds two edges that touch", () => {
    const s = fightIn(dealt, ["pick", "mattock", "chisel", "brace"]);
    const es = read(s, dealt);
    const isEdge = (uid: number) => (kindOf(s, uid).course as { readonly kind: string }).kind === "edge";
    const { seeds, grow } = courseOf(dealt).endTurn!.search!;
    let rows = [...seeds(es, false)];
    let seen = 0;
    for (let depth = 0; depth < 2; depth++) {
      rows = rows.flatMap((r) => grow!(es, r));
      for (const r of rows) {
        const laid = rowOf(r)!;
        for (const [i, l] of laid.entries()) {
          const next = laid[i + 1];
          if (next !== undefined && isEdge(l.uid) && isEdge(next.uid)) expect(next.at, r).toBeGreaterThan(l.at + kindOf(s, l.uid).width);
        }
        seen++;
      }
      rows = rows.slice(0, 60);
    }
    expect(seen).toBeGreaterThan(100);
  });
});

describe("Borrow What You Like", () => {
  const deal = "borrow-what-you-like";
  const { dealt, state } = runOf(deal);

  it("the first deck is the starter and one of every rare but Tansy's own, and the first morning has no choice", () => {
    const rares = KIND_KEYS.filter((k) => KINDS[k].rarity === "rare" && (KINDS[k] as Kind).fenceOnly !== true);
    expect(deckCards(state.run).map((c) => c.card).filter((c) => dealt.content.cards[c]!.type !== "junk").sort()).toEqual([...STARTER, ...rares].map(kindId).sort() as CardId[]);
    expect(state.screen.screen === "reward" && JSON.stringify(state.screen).includes("opening")).toBe(false);
  });

  it("the card laid after a lent one gains a tier for good, and fires at it in the same Work", () => {
    const s = foesAt(fightIn(dealt, ["guide", "pick", "brace"]), 40, dealt);
    const payload = row(s, ["brace", 0], ["guide", 1], ["pick", 2]);
    const pick = deckOf(s, "pick")[0]!;
    expect(forecast(dealt, s, payload)!.find((f) => f.uid === pick)!.tier).toBe(2);
    const r = work(s, payload, dealt);
    expect(courseEvents(r.events)).toContain("raised:1");
    expect([tierOf(r.state, "pick"), tierOf(r.state, "brace")]).toEqual([2, 1]);
    // The Guide Stone fires it twice, at its new tier's 8 and not the old one's 5.
    expect(40 - read(r.state, dealt).enc.enemies.find((e) => e.uid === foeAt(s, 0, dealt))!.hp).toBe(16);
  });

  it("a lent card after a lent one wastes it, and no raise goes past the metal of the act's seam", () => {
    const s = foesAt(fightIn(dealt, ["guide", "temper", ["pick", 2]]), 40, dealt);
    const r = work(s, row(s, ["guide", 0], ["temper", 1], ["pick", 2]), dealt);
    expect(courseEvents(r.events)).not.toContain("raised:1");
    expect([tierOf(r.state, "temper"), tierOf(r.state, "pick")]).toEqual([1, 2]);
  });

  it("only what was laid goes back, once the fight is won", () => {
    const s = foesAt(fightIn(dealt, ["guide", "temper", "mattock"]), 40, dealt);
    const first = work(s, row(s, ["guide", 0], ["mattock", 1]), dealt).state;
    expect(deckOf(first, "guide")).toHaveLength(1);
    let at = foesAt(first, 1, dealt);
    for (let turn = 0; turn < 6 && !won(at); turn++) {
      const m = read(at, dealt).enc.piles.hand.find((h) => at.run.deck[h.uid]!.card === kindId("mattock"));
      const after = work(at, m === undefined ? "" : `${m.uid}@1`, dealt).state;
      at = won(after) ? after : foesAt(after, 1, dealt);
    }
    expect(won(at)).toBe(true);
    expect([deckOf(at, "guide"), deckOf(at, "temper").length, tierOf(at, "mattock")]).toEqual([[], 1, 2]);
  });
});
