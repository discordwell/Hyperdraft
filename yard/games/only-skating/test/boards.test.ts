// The boards Wheels lends out (deals/): every file of the folder is listed, each starts a run that names it, every rule that
// asks for a board asks for one there is, each does in a fight what its sentence says, and a run on her own board has none
// of it. A run on a board saved by an earlier build goes on on that board.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Action, Game, GameState } from "../../../packages/core/src/index.ts";
import { contentHash, continueRetired, dealsOf, gameForRun, legalActions, newRun, observe, playsDeal, rewardCards, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { card, fight } from "../content/keys.ts";
import { boards } from "../deals/index.ts";
import { ENCORE, HOLD_TIMES, NO_SKIN, NO_TIMES, ONE_A_TURN, PONY_TIMES, RIDE_FIRST, SKIN_COSTS, TEN_BETTER, godsMayShow } from "../mechanics/line/boards.ts";
import { PRINTED, cardLineOf, lineHeld } from "../mechanics/line/data.ts";
import { numberWord } from "../mechanics/line/words.ts";
import { lineRunOf } from "../mechanics/state.ts";
import type { LineView } from "../mechanics/types.ts";
import { endTurn, fightOf, inHand, lineIn, nextFight, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";

const ROOT = join(import.meta.dirname, "..");
const BOARDS = boards(game.content);
const under = (id: string): Game => gameForRun(game, { tuning: `deal-${id}` });
const RAIL = "a1-first-boots";
const LINE_CARDS = ["kickflip", "kickflip", "kickflip", "fifty_fifty", "ollie", "stomp", "tail_grab"];

/** What the run's map says of its stops of this kind. */
const stopSays = (g: Game, kind: string): string[] => {
  const s = newRun(g, { seed: seed(40), difficulty: "hard" });
  return [...new Set((observe(g, s).run.map?.stops ?? []).filter((x) => x.kind === kind).map((x) => x.says as string))];
};
/** A run walked to its end or `steps` in, every fight's foes at 1 health and every page answered by the seed: the state after each step. */
function* walked(g: Game, n: number, steps = 900): Generator<GameState> {
  let s = newRun(g, { seed: seed(n), difficulty: "hard" });
  for (let i = 0, r = n * 7919; i < steps && s.screen.screen !== "over"; i++) {
    r = (r * 1103515245 + 12345) & 0x7fffffff;
    if (s.screen.screen === "encounter") {
      s = structuredClone(s);
      s.run.hp = s.run.maxHp;
      for (const e of read(g, s).enc.enemies) Object.assign(e, { hp: 1, block: 0 });
    }
    const legal = legalActions(g, s);
    const fighting = s.screen.screen === "encounter" ? (legal.find((l) => l.action.t === "play") ?? legal.find((l) => (l.key as string).startsWith("endTurn:land"))) : undefined;
    const done = step(g, s, (fighting ?? legal[r % legal.length]!).action);
    if (!done.ok) throw new Error(JSON.stringify(done.rejected));
    yield (s = done.state);
  }
}

/** A fight on a board with this hand, against one foe; more energy than it can spend. */
function table(g: Game, hand: readonly string[], opts: Parameters<typeof fightOf>[3] = {}): GameState {
  const s = plantHand(g, fightOf(g, fight(RAIL), LINE_CARDS, opts), [...hand]);
  read(g, s).enc.player.energy = 9;
  read(g, s).enc.enemies.splice(1);
  return s;
}
const plays = (g: Game, s: GameState, key: string): GameState => play(g, s, inHand(g, s, key)[0]!).state;
const view = (g: Game, s: GameState): LineView => (observe(g, s).screen as unknown as { mech: { line: LineView } }).mech.line;
const ends = (g: Game, s: GameState): string[] => legalActions(g, s).map((l) => l.key as string).filter((k) => k.startsWith("endTurn:"));

describe("the boards", () => {
  it("every file of deals/ is listed by its own name", () => {
    const files = readdirSync(join(ROOT, "deals")).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.replace(/\.ts$/, ""));
    expect(Object.keys(BOARDS).sort()).toEqual(files.sort());
  });

  it("every rule that asks for a board asks for one of these", () => {
    const src = readdirSync(join(ROOT, "mechanics"), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts")).map((f) => readFileSync(join(ROOT, "mechanics", f), "utf8")).join("\n");
    const asked = [...src.matchAll(/playsDeal\([^"()]*"([^"]*)"\)/g)].map((m) => m[1]!);
    expect(asked.filter((id) => !(id in BOARDS))).toEqual([]);
  });

  it("each says the number its rule plays", () => {
    const says = Object.fromEntries(dealsOf(game).map((d) => [d.id, d.face]));
    const by = (n: number): string => ({ 2: "double", 3: "triples" })[n] ?? "";
    expect(says).toMatchObject({
      "hold-it": expect.stringContaining(by(HOLD_TIMES)),
      no: expect.stringContaining(by(NO_TIMES)),
      encore: expect.stringContaining(by(ENCORE.times)),
      "all-the-skin": expect.stringContaining(`costs ${numberWord(SKIN_COSTS)},`),
      "the-same-ten": expect.stringContaining(`gets ${TEN_BETTER} better`),
      "one-trick-pony": expect.stringContaining(`${numberWord(PONY_TIMES)} times`),
    });
  });

  it.each(dealsOf(game))("$name starts a run that names it, and an earlier build's save of it goes on", (deal) => {
    const state = newRun(game, { seed: seed(1), difficulty: "hard", tuning: deal.tuning });
    const g = gameForRun(game, state.run);
    expect(playsDeal(g, deal.id)).toBe(true);
    expect(observe(g, state).run.tuning).toMatchObject({ title: deal.name, deal: deal.face });
    const again = continueRetired(game, { ...state, contentHash: "an earlier build" });
    expect(again?.run.tuning).toBe(deal.tuning);
    expect(again?.contentHash).toBe(contentHash(g.content));
  });
});

describe("Hold It", () => {
  const g = under("hold-it");
  const held = plays(g, plays(g, table(g, ["kickflip", "ollie", "stomp"]), "kickflip"), "ollie");

  it("takes no landing before a ride, by the button or by a card, and says why", () => {
    expect(ends(g, held)).toEqual(["endTurn:ride"]);
    expect(view(g, held).board).toMatchObject({ on: "hold-it", held: true });
    const stomp = observe(g, held).screen as unknown as { hand: readonly { name: string; blocked?: string | null; why?: string | null }[] };
    expect(JSON.stringify(stomp.hand.find((c) => c.name === "Stomp"))).toContain(RIDE_FIRST);
    expect(ends(game, plays(game, table(game, ["kickflip"]), "kickflip")).some((k) => k.startsWith("endTurn:land"))).toBe(true);
  });

  it("triples every point in the line on a ride, as the ride says beforehand, and then lands", () => {
    const was = lineIn(g, held);
    const [tricks, plain] = [was.trickPoints, was.plainPoints];
    expect(view(g, held).ride.words).toContain(`${tricks + plain} points to ${(tricks + plain) * HOLD_TIMES}.`);
    const s = endTurn(g, held).state;
    expect([lineIn(g, s).trickPoints, lineIn(g, s).plainPoints]).toEqual([tricks * HOLD_TIMES, plain * HOLD_TIMES]);
    expect(ends(g, s).some((k) => k.startsWith("endTurn:land"))).toBe(true);
    const twice = endTurn(g, s).state;
    expect(lineIn(g, twice).trickPoints).toBe(tricks * HOLD_TIMES ** 2);
  });

  it("lands at once on a turn she may not ride", () => {
    const s = structuredClone(held);
    lineIn(g, s).whistled = true;
    expect(ends(g, s).length).toBeGreaterThan(0);
    expect(ends(g, s)).not.toContain("endTurn:ride");
  });
});

describe("No.", () => {
  const g = under("no");

  it("refuses nothing in the first fight, and counts every trick double and a plain card once, as the cards say", () => {
    const s = table(g, ["kickflip", "ollie"]);
    const [flip, ollie] = (["kickflip", "ollie"] as const).map((k) => cardLineOf(g, Object.values(g.content.cards).find((c) => (c.id as string) === k)!)!);
    const landed = plays(g, plays(g, s, "kickflip"), "ollie");
    expect(lineIn(g, landed).trickPoints).toBe(flip!.points[0] * NO_TIMES);
    expect(lineIn(g, landed).plainPoints).toBe(ollie!.points[0]);
    expect(lineHeld(g, flip!, 0, { relics: [], spot: null, notches: {} }).d.points[0]).toBe(flip!.points[0] * NO_TIMES);
    const says = (id: string): string => (observe(g, s).screen as { readonly hand: readonly { readonly card: string; readonly text: string }[] }).hand.find((c) => c.card === id)!.text;
    expect([says("kickflip"), says("ollie")]).toEqual([expect.stringContaining(`+${lineIn(g, landed).trickPoints} to the line`), expect.stringContaining(`+${lineIn(g, landed).plainPoints} damage`)]);
    expect(view(g, s).board).toMatchObject({ on: "no", refused: null });
  });

  it("counts the kind done most in the last fight for nothing in the next, the later of two level", () => {
    let s = plays(g, plays(g, table(g, ["kickflip", "fifty_fifty"]), "kickflip"), "fifty_fifty");
    expect(view(g, s).board).toMatchObject({ next: "grind" });
    for (const e of read(g, s).enc.enemies) e.hp = 1;
    s = endTurn(g, s, `land:${read(g, s).enc.enemies[0]!.uid}`).state;
    expect(lineRunOf(s.run)?.refused).toBe("grind");
    let next = plantHand(g, nextFight(g, s, fight(RAIL)), ["fifty_fifty", "kickflip"]);
    expect(view(g, next).board).toMatchObject({ refused: "grind" });
    next = plays(g, next, "fifty_fifty");
    expect(lineIn(g, next)).toMatchObject({ trickPoints: 0, plainPoints: 0, tricksThisTurn: 0, bar: { grind: 0 } });
    next = plays(g, next, "kickflip");
    expect(lineIn(g, next)).toMatchObject({ tricksThisTurn: 1, bar: { flip: 1 } });
    expect(lineIn(g, next).trickPoints).toBeGreaterThan(0);
  });

  it("keeps no refusal on her own board, and the run's counts on any", () => {
    let s = plays(game, table(game, ["kickflip"]), "kickflip");
    for (const e of read(game, s).enc.enemies) e.hp = 1;
    s = endTurn(game, s, `land:${read(game, s).enc.enemies[0]!.uid}`).state;
    expect(lineRunOf(s.run)).toMatchObject({ tally: { did: { flip: 1 }, turn: 1 } });
    expect(lineRunOf(s.run)?.refused).toBeUndefined();
  });
});

describe("Encore", () => {
  const g = under("encore");
  const line = (s: GameState): GameState => plays(g, s, "kickflip");
  const foe = (s: GameState) => read(g, s).enc.enemies[0]!;

  it("gets everybody up once, with a quarter of their health in Act 1 and half after it, whatever the line", () => {
    for (const [act, share] of [[1, ENCORE.up.first], [2, ENCORE.up.later]] as const) {
      let s = line(table(g, ["kickflip", "kickflip"], { act }));
      const { uid, maxHp } = foe(s);
      Object.assign(lineIn(g, s).bar, { spin: 1, grind: 1, hands: 1 });
      foe(s).hp = 1;
      expect(view(g, s).lands[0]!.landing.up).toEqual([uid]);
      expect(view(g, s).lands[0]!.landing.endsFight).toBe(false);
      s = endTurn(g, s, `land:${uid}`).state;
      expect(foe(s).hp).toBe(Math.ceil(maxHp * share));
      s = line(plantHand(g, s, ["kickflip"]));
      foe(s).hp = 1;
      expect(view(g, s).lands[0]!.landing.endsFight).toBe(true);
    }
  });

  it("counts each landing double the one before, as the button says", () => {
    let s = line(table(g, ["kickflip"]));
    foe(s).hp = foe(s).maxHp = 4000;
    const first = view(g, s).lands[0]!.landing.deals;
    for (const n of [1, 2]) {
      s = endTurn(g, s, `land:${foe(s).uid}`).state;
      s = line(plantHand(g, s, ["kickflip"]));
      const was = foe(s).hp;
      const { landing, words } = view(g, s).lands[0]!;
      expect(view(g, s).board).toEqual({ on: "encore", times: ENCORE.times ** n });
      expect([landing.deals, words]).toEqual([first * ENCORE.times ** n, expect.stringContaining(`× ${ENCORE.times ** n} for the encore`)]);
      expect(was - foe(endTurn(g, s, `land:${foe(s).uid}`).state).hp).toBe(landing.deals);
    }
  });

  it("says of nobody that three kinds keep him down", () => {
    expect(JSON.stringify(g.content.enemies)).not.toContain("keeps him down");
    expect(JSON.stringify(game.content.enemies)).toContain("keeps him down");
  });
});

/** Why a card in hand cannot be played, as the page has it. */
const whyNot = (g: Game, s: GameState, name: string): string => JSON.stringify((observe(g, s).screen as unknown as { hand: readonly { name: string }[] }).hand.find((c) => c.name === name));

describe("All the Skin You've Got", () => {
  const g = under("all-the-skin");

  it("takes its health for each trick and for no other card, and refuses the trick that would take the last of it", () => {
    const s = table(g, ["kickflip", "kickflip", "ollie"], { hp: SKIN_COSTS * 2 });
    const one = plays(g, s, "kickflip");
    expect(one.run.hp).toBe(SKIN_COSTS);
    expect(whyNot(g, one, "Kickflip")).toContain(NO_SKIN);
    expect(plays(g, one, "ollie").run.hp).toBe(SKIN_COSTS);
    expect(plays(game, table(game, ["kickflip"], { hp: 9 }), "kickflip").run.hp).toBe(9);
  });

  it("starts with six hundred health, and nothing in the pack gives any back", () => {
    expect(newRun(game, { seed: seed(1), difficulty: "hard", tuning: "deal-all-the-skin" }).run).toMatchObject({ hp: 600, maxHp: 600 });
    const { economy, acts, cards, relics, notOffered } = g.content;
    expect([economy.restHeal, economy.bossHealMissing.hard, ...acts.map((a) => a.healsIn?.hard ?? 0)].every((n) => n === 0)).toBe(true);
    const left = new Set<string>(notOffered ?? []);
    const heals = [...Object.values(cards), ...Object.values(relics)].filter((x) => /\bheals?\b|most health|get \d+ health/i.test(JSON.stringify(x))).map((x) => x.id as string);
    expect(heals.filter((id) => !left.has(id))).toEqual([]);
    expect([godsMayShow(g, "regrowth"), godsMayShow(game, "regrowth")]).toEqual([false, true]);
    expect([stopSays(g, "rest"), stopSays(game, "rest")]).toEqual([["make 1 card better"], [expect.stringContaining("heal 21")]]);
  });
});

describe("One-Trick Pony", () => {
  const g = under("one-trick-pony");

  it("does the turn's one trick three times with its words, refuses a second, and takes any other card", () => {
    const s = plays(g, table(g, ["fifty_fifty", "kickflip", "ollie"]), "fifty_fifty");
    const own = plays(game, table(game, ["fifty_fifty"]), "fifty_fifty");
    expect(lineIn(g, s).trickPoints).toBe(lineIn(game, own).trickPoints * PONY_TIMES);
    expect(lineIn(g, s).bar.grind).toBe(lineIn(game, own).bar.grind * PONY_TIMES);
    expect(read(g, s).enc.player.block).toBe(read(game, own).enc.player.block * PONY_TIMES);
    expect(read(g, s).enc.player.energy).toBe(read(game, own).enc.player.energy);
    expect(whyNot(g, s, "Kickflip")).toContain(ONE_A_TURN);
    expect(lineIn(g, plays(g, s, "ollie")).cards.length).toBe(PONY_TIMES + 1);
    const next = plantHand(g, endTurn(g, s).state, ["kickflip"]);
    expect(whyNot(g, next, "Kickflip")).not.toContain(ONE_A_TURN);
  });
});

describe("Everything Must Go", () => {
  const g = under("everything-must-go");
  const deck = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card as string);
  const start = (n: number): GameState => newRun(game, { seed: seed(n), difficulty: "hard", tuning: "deal-everything-must-go" });
  const does = (s: GameState, is: (a: Action) => boolean): GameState => {
    const r = step(g, s, legalActions(g, s).find((l) => is(l.action))!.action);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
    return r.state;
  };
  /** A run's first fight won at once, and what it paid: the first seed that deals a Kickflip to win it with. */
  const won = (): GameState => {
    const s = structuredClone(Array.from({ length: 40 }, (_, n) => start(n + 1)).find((x) => deck(x).includes("kickflip"))!);
    read(g, s).enc.enemies.splice(1);
    read(g, s).enc.enemies[0]!.hp = 1;
    const up = plantHand(g, s, ["kickflip"]);
    const line = plays(g, up, "kickflip");
    return endTurn(g, line, `land:${read(g, line).enc.enemies[0]!.uid}`).state;
  };

  it("starts with sixty different cards by the seed, and what Hard puts in", () => {
    const [one, two] = [deck(start(1)), deck(start(2))];
    expect(one).toHaveLength(61);
    expect(new Set(one).size).toBe(61);
    expect(one.at(-1)).toBe(g.content.hardJunk);
    expect(one.toSorted()).not.toEqual(two.toSorted());
    expect(deck(start(1))).toEqual(one);
  });

  it("shows three of her own cards after a fight, keeps the one she takes and loses the others, and is never passed", () => {
    let s = won();
    for (let i = 0; i < 5 && s.screen.screen === "reward" && s.screen.queue[0]?.choice !== "card"; i++) s = does(s, () => true);
    const was = deck(s);
    const choice = (observe(g, s).screen as unknown as { choice: { own?: true; options: readonly { card: string }[] } }).choice;
    const shown = choice.options.map((o) => o.card);
    expect([choice.own, shown.length, shown.every((c) => was.includes(c))]).toEqual([true, 3, true]);
    const legal = legalActions(g, s);
    expect(legal.some((l) => l.action.t === "skipCard")).toBe(false);
    const after = deck(does(s, (a) => a.t === "takeCard" && a.card === shown[1]));
    expect(was.filter((c) => !after.includes(c)).toSorted()).toEqual([shown[0]!, shown[2]!].toSorted());
    expect(after).toHaveLength(was.length - 2);
  });
});

describe("The Same Ten", () => {
  const g = under("the-same-ten");

  // An Ollie never grew under it, and nothing said so.
  it("makes a card worth more each time it goes on the line on turn 1, for good, an Ollie as much as a trick", () => {
    const { trickPoints: base, plainPoints: plain } = lineIn(game, plays(game, plays(game, table(game, ["kickflip", "ollie"]), "kickflip"), "ollie"));
    const s = plays(g, plays(g, table(g, ["kickflip", "ollie"]), "kickflip"), "ollie");
    const [kickflip, ollie] = lineIn(g, s).cards.map((c) => c.uid);
    const better = { [kickflip!]: TEN_BETTER, [ollie!]: TEN_BETTER };
    expect(lineIn(g, s)).toMatchObject({ trickPoints: base, plainPoints: plain, notches: better });
    expect(lineHeld(g, cardLineOf(game, game.content.cards[card("ollie")]!)!, 0, { ...PRINTED, notches: better }, ollie).more).toBe(TEN_BETTER);
    for (const e of read(g, s).enc.enemies) e.hp = 1;
    const won = endTurn(g, s, `land:${read(g, s).enc.enemies[0]!.uid}`).state;
    expect(lineRunOf(won.run)?.notches).toEqual(better);
  });

  it("offers no card, sells none and takes none out", () => {
    expect(rewardCards(g)).toEqual([]);
    expect(g.content.economy.fence.removal).toBe("none");
  });

  it("keeps the deck it started with to the end of a run, and no stop says otherwise", () => {
    const size = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.lifetime === "run").length;
    const acts = new Set<number>();
    for (const n of [1, 2, 3]) for (const s of walked(g, n)) (acts.add(s.run.act), expect(size(s)).toBe(11));
    expect([...acts]).toEqual([1, 2, 3, 4]);
    expect([stopSays(g, "stash"), stopSays(g, "shop")]).toEqual([["one of 2: 2 cards made better or 120 coin"], ["spend coin on parts"]]);
  });
});
