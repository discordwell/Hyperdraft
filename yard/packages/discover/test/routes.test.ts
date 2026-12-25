// What the lab says of a card that grows through a fight (BRIEF 5.24): whether it starts by itself, needs others, and
// which. On a lab whose every fight is a sum, so what is true is known.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, Game, GameEvent, GameState, LogEntry } from "@yard/core";
import { caseId, contentHash, enemyId, legalAction, observe, step } from "@yard/core";
import { encounterState, makeBot, publicModel } from "@yard/sim";
import { TARGETS } from "../../../harness/targets.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { CALLOUT, LASSO, RUMMAGE, herdGame } from "../../sim/test/contract/herd.ts";
import { Lab, ROUTE_SHAPE, handShare, judge, measureScalers, rides, scalersOf, shaped, touching } from "../src/index.ts";
import type { ArmOptions, Build, FightOut, Gauntlet, RoutesMeasured } from "../src/index.ts";

const LINE = TARGETS["routes.line"].value;
const SHARE = TARGETS["bold.spike-proved"].value;

/** Damage on turn `t` by a deck of `cards`, in the fights `g`. */
type Sum = (cards: readonly string[], g: Gauntlet, t: number) => number;
/** A roll for each text, the same every time. */
function roll(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
}
/** Every fight a sum, moved by up to a twentieth by the fight; a card held out adds nothing, and one whose count is held at nothing is `flat`. */
class SumLab extends Lab {
  private readonly sum: Sum;
  constructor(g: Gauntlet, sum: Sum) {
    super(undefined as never, { module: "sum", export: "game" }, g, { bot: { bot: "t2" }, rules: [] });
    this.sum = sum;
  }
  override outs(build: Build, o: ArmOptions = {}): Promise<FightOut[]> {
    const g = o.gauntlet ?? this.gauntlet;
    const held = new Map((o.masks ?? []).map((m) => [m.card, m.mode]));
    const cards = build.deck.map(([c]) => (held.has(c) ? (held.get(c) === "flat" ? `flat ${c}` : "") : c));
    return Promise.resolve(Array.from({ length: g.fights.length * g.shuffles }, (_, f) => {
      const luck = 0.95 + 0.1 * roll(`${g.seedBase}#${f}`);
      return { won: false, stopped: true, hpLeft: 50, hpLost: 0, turns: 9, uses: {}, dealt: Array.from({ length: 9 }, (_, i) => luck * this.sum(cards, g, i + 1)) };
    }));
  }
}
const fights = (shuffles: number, seedBase: number): Gauntlet => ({ fights: Array.from({ length: 6 }, (_, i) => ({ case: `f${i}`, difficulty: "hard", hp: 500 })), shuffles, seedBase, death: 0 });
const [WORKING, QUICK] = [(seed: number) => 6_100_000 + 1000 * seed, (seed: number) => 6_300_000 + 1000 * seed];

/** The cards `ids` as the lab reads them beside the cards of `pool`. */
async function read(seed: number, ids: readonly string[], pool: readonly string[], sum: Sum, { by = "module", ...o }: { readonly by?: "ops" | "module"; readonly drawGrows?: boolean; readonly baseWindow?: "late" } = {}) {
  const lab = new SumLab(fights(8, WORKING(seed)), sum);
  const census = { scalers: ids.map((id) => ({ id, kind: "card" as const, reads: ["a count"], adds: [], by, how: "" })), unread: [] };
  const starter: Build = { deck: Array.from({ length: 10 }, (_, i) => [`starter${i}`, false] as const), relics: [] };
  const m = await measureScalers({
    game: scaffold, gameId: "sum", contentHash: contentHash(scaffold.content), difficulty: "hard", stressed: lab, plain: lab, quick: fights(2, QUICK(seed)), starter, tier: false, census,
    pool: [...ids, ...pool], candidates: () => pool, shape: ROUTE_SHAPE, line: LINE, startsShare: SHARE, seed, log: () => {}, drawGrows: false, ...o,
  });
  const told = judge({ tool: "discover:routes", game: "sum", line: LINE, contentHash: "", difficulty: "hard", shape: ROUTE_SHAPE, pilot: "t2", fights: [], census, starter: [], base: m.base, reads: m.reads, runs: null } as RoutesMeasured, LINE, 1, SHARE);
  return { verdicts: told.scalers.map((v) => v.verdict), partners: m.reads.map((r) => r.partners.cards), hands: m.reads.map((r) => handShare(r.filler.hands, LINE)) };
}
const PLAIN = ["d1", "d2", "d3", "d4", "d5"];
const count = (cards: readonly string[], of: readonly string[]): number => cards.filter((c) => of.includes(c)).length;

describe("a card that grows through a fight", () => {
  // Bug 2026-12-10: what starts by itself (BRIEF 5.24) was told from what a deck arranges by the seed, at 4 of 12; and a partner that adds nothing was named.
  it("is told as it is at every seed: it starts by itself, the pool's own cards start it, or it needs those two", async () => {
    const FEED = ["c1", "c2", "c3", "c4", "c5"];
    for (let seed = 1; seed <= 6; seed++) {
      const seems = (g: Gauntlet): boolean => g.seedBase === WORKING(seed) || g.seedBase === QUICK(seed);
      const sum: Sum = (cards, g, t) =>
        10 + (count(cards, ["self"]) * 4 + count(cards, ["fed"]) * (count(cards, FEED) >= 2 ? 3.5 : 0.5) + count(cards, ["needs"]) * ([0.3, 1.1, 5][new Set(cards.filter((c) => c === "p1" || c === "p2")).size]! + (cards.includes("d1") && seems(g) ? 0.6 : 0))) * t;
      const told = await read(seed, ["self", "fed", "needs"], [...FEED, ...PLAIN, "p1", "p2"], sum);
      expect(told.verdicts, `seed ${seed}`).toEqual(["self-starting", "pool-fed", "arranged"]);
      expect([...told.partners[2]!].sort(), `seed ${seed}`).toEqual(["p1", "p2"]);
    }
  });

  // Bug 2026-12-10: the share of hands moved with the seed more than its interval said (63% and 24%).
  it("starts on a share of hands that lies inside the interval told, at nearly every seed", async () => {
    let outside = 0;
    for (let seed = 1; seed <= 6; seed++) {
      // Over the line on every other fight and under it on the rest, whatever the hand.
      const { hands } = await read(seed, ["near"], PLAIN, (cards, g, t) => 10 + (cards.includes("near") ? (count(cards, PLAIN) > 0 ? (roll(`${g.seedBase}`) < 0.5 ? 2.6 : 1.2) : 0.3) * t : 0));
      if (hands[0]!.lo > 0.5 || hands[0]!.hi < 0.5) outside++;
    }
    expect(outside).toBeLessThan(3);
  });

  // Bug 2026-12-11: a card that counts copies of another was read with one copy at most.
  it("is told with three copies of the card whose copies it counts", async () => {
    expect((await read(1, ["stack"], ["k", "d1", "d2"], (cards, _, t) => 10 + count(cards, ["stack"]) * (0.2 + 0.3 * count(cards, ["k"]) * t))).partners).toEqual([["k", "k", "k"]]);
  });

  // Bugs 2026-12-10 and 22: a bigger hand, and a board that fills up by itself, were told as growth.
  it("is no plain card in a game whose hand grows with the deck, or whose board fills up by itself", async () => {
    expect((await read(1, ["plain"], PLAIN, (cards) => cards.length ** 4, { drawGrows: true })).verdicts).toEqual(["dead"]);
    const board: Sum = (cards, _, t) => 3 * Math.min(t, 6) + count(cards, ["grows"]) * 6 * (t - 1);
    expect((await read(1, ["plain", "grows"], PLAIN, board, { baseWindow: "late" })).verdicts).toEqual(["dead", "self-starting"]);
  });

  // Bug 2026-12-09: a card that hits as hard with its count held at nothing was told as growing.
  // Bug 2026-12-10: so was one that only helps a card of the pool that grows without it.
  it("is not one carried by its size, nor one beside another that grows", async () => {
    const big: Sum = (cards, _, t) => 10 + count(cards, ["big", "flat big"]) * 4 * t;
    expect((await read(1, ["big"], PLAIN, big, { by: "ops" })).verdicts).toEqual(["strong"]);
    const beside: Sum = (cards, _, t) => 10 + (cards.includes("grows") ? 12 + 4 * count(cards, ["helps"]) : 0) * t;
    expect((await read(1, ["helps"], [...PLAIN, "grows"], beside)).verdicts).toEqual(["rides"]);
  });

  // BRIEF 5.24 (2026-12-10): "you need to look at how you are getting scaling": from the card's own data, and what cannot be read is said.
  it("is found in the game's cards, and one whose rule the lab cannot read is told as unread", () => {
    const { scalers, unread } = scalersOf(herdGame as unknown as Game, [LASSO, CALLOUT, RUMMAGE]);
    expect([scalers.filter((s) => s.kind === "card").map((s) => s.id), unread]).toEqual([[LASSO], [CALLOUT]]);
  });

  // Bug 2026-12-21: for a card that grows with Block no card that gives Block was looked at.
  it("has the cards that give Block looked at beside it where it grows with Block", () => {
    expect(touching(scaffold, ["scaffold_strike", "scaffold_guard"], ["block"], null)).toEqual(["scaffold_guard"]);
  });

  // Bug 2026-12-11: every deck was told as riding a route whose parts the starter already holds.
  it("is ridden by a deck that holds more of its partners than the starter does", () => {
    const route = { scalers: ["d"], partners: ["c"], kind: "arranged" as const, starts: [] };
    expect([rides(["c", "d", "x"], route, ["x"]), rides(["c", "c", "d"], route, ["c"])]).toEqual([false, true]);
  });
});

describe("the long fights a growing card is read in", () => {
  const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
  /** One fight of `g` as the lab lengthens it, to turn 9: what fell, how much of it caged, how many came, and who still stands. */
  function to9(g: Game, id: string) {
    const long = shaped(g, { masks: [], stress: 10 });
    let s: GameState = encounterState(long, { caseId: caseId(id), difficulty: "hard", soured: false, deck: Array.from({ length: 10 }, () => ({ card: "scaffold_strike" as never, upgraded: false })), relics: [], flags: [], hp: 600 }, 3);
    const foes = (): readonly { readonly uid: number; readonly enemy: string }[] => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []);
    const first = foes();
    const bot = makeBot(long, { bot: "t2" });
    bot.reset();
    const events: GameEvent[] = [];
    for (let i = 0; i < 400 && s.screen.screen === "encounter" && s.screen.enc.turn <= 9; i++) {
      const r = step(long, s, legalAction(long, s, bot.decide(observe(long, s), publicModel(long, s)).key)!.action, { events: true });
      if (!r.ok) throw new Error("refused");
      events.push(...flat(r.events));
      s = r.state;
    }
    const fell = events.flatMap((e) => (e.e === "defeated" ? [e] : []));
    return { fell: fell.map((e) => first.find((x) => x.uid === e.enemy)?.enemy), caged: fell.filter((e) => e.caged === true).length, came: events.filter((e) => e.e === "arrived").length, stand: foes().map((e) => e.enemy) };
  }

  // Bug 2026-12-10: no foe reached 0 in them, so what a game does with a foe at 0 was never read.
  it("still bring foes to 0 where a game's foes stay there, and more come in", () => {
    const { caged, came } = to9(herdGame as unknown as Game, "scaffold_first");
    expect(caged).toBeGreaterThan(1);
    expect(came).toBeGreaterThan(2);
  });

  // Bug 2026-12-22: the lesser foes were kept alive, so nothing that feeds on their fall was read.
  it("let the lesser foes fall where a game says so, and only the one it names stands", () => {
    const [hunter, kin] = [enemyId("scaffold_dummy"), enemyId("scaffold_kin")];
    const lesser: EnemyDef = { ...scaffold.content.enemies[hunter]!, id: kin, hp: 8 };
    const first = scaffold.content.cases[caseId("scaffold_first")]!;
    const hunt: CaseDef = { ...first, id: caseId("hunt"), enemies: [hunter, kin, kin].map((enemy) => ({ ...first.enemies[0]!, enemy })) as unknown as CaseDef["enemies"] };
    const { mechanics } = scaffold.rules;
    const defining = { ...mechanics.defining, fellToWin: ((es) => es.enc.enemies.filter((e) => e.enemy === hunter).map((e) => e.uid)) as NonNullable<typeof mechanics.defining.fellToWin>, measures: { stress: "named" as const } };
    const game: Game = { ...scaffold, content: { ...scaffold.content, enemies: { ...scaffold.content.enemies, [kin]: lesser }, cases: { ...scaffold.content.cases, [hunt.id]: hunt } }, rules: { ...scaffold.rules, mechanics: { ...mechanics, defining } } };
    expect(to9(game, "hunt")).toMatchObject({ fell: [kin, kin], stand: [hunter] });
  });
});
