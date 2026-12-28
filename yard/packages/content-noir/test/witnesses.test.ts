// The witnesses (src/witnesses/): under each of them the turn can be ended and a case closed, and the pages promise what he pays.

import { describe, expect, it } from "vitest";
import type { Action, CaseDef, Game, GameState, LogEntry, PlayableCardDef } from "@yard/core";
import { cardText, continueRetired, dealsOf, endTurnPlan, gameForRun, isOffered, legalActions, newRun, observe, relicPool, relicText, rewardsOf, seed, spendAction, spendPayload, step, withNamedTuning } from "@yard/core";
import { damage } from "../src/dsl.ts";
import { content, noir as shipped } from "../src/index.ts";
import { BITER, POST, act, attackCard, caseOf, caseShape, edit, enc, end, gameWith, play, see, setHand, skill, start, symbolsGoal } from "./verify/helpers.ts";

const opened = (id: string): GameState => newRun(shipped, { seed: seed(1), difficulty: "hard", tuning: `deal-${id}` });
const gameOf = (s: GameState): Game => gameForRun(shipped, s.run);
const go = (s: GameState, a: Action): GameState => act(gameOf(s), s, a).state;

const legs = (n: number) => ({ key: "legs", goals: [symbolsGoal(n, "boot")] as never });
const QUIET = caseOf("verify_quiet", { enemies: [POST], steps: [legs(3), { key: "knock", goals: [symbolsGoal(1, "key")] }], beats: [[0, 1]] });
const HARD: CaseDef = { ...caseOf("verify_hard", { enemies: [POST], steps: [{ key: "him", goals: [{ goal: "defeat", enemy: POST }] }, legs(2)], beats: [[0, 1]] }), tier: "elite" };
const FOUR: CaseDef = { ...caseOf("verify_four", { enemies: [BITER, BITER, BITER, BITER], steps: [legs(20)] }), lastBlows: true };
const pack = gameWith({
  cases: [QUIET, HARD, FOUR],
  cards: [
    attackCard("verify_hit", ["boot"], [damage(200)]), attackCard("verify_tap", ["boot"], [damage(3)], 1), attackCard("verify_dear", ["boot"], [damage(1)], 3),
    attackCard("verify_pocket", ["key"], [damage(1)], 1, ["pocket"]), skill("verify_gin", ["lips"], [{ op: "gainEnergy", n: 3 }]),
    // One that goes back to the hand, and one that draws two: a pair of these would bring each other round without end.
    attackCard("verify_back", ["boot"], [damage(1), { op: "comeBack", to: "hand" }], 1), skill("verify_round", ["book"], [{ op: "draw", n: 2 }], 1),
  ],
});
const under = (id: string): Game => withNamedTuning({ ...pack, tunings: { ...shipped.tunings!, base: pack.content } }, `deal-${id}`);
const of = (n: number, card: string): string[] => Array<string>(n).fill(card);
const at = (game: Game, kase: string, deck: string[]): GameState => start(game, { case: kase, deck });
const uids = (s: GameState, card?: string): number[] => enc(s).piles.hand.filter((h) => card === undefined || (s.run.deck[h.uid]!.card as string) === card).map((h) => h.uid);
/** The choice of cards after a case is closed. */
const offered = (game: Game, s: GameState) => { const v = observe(game, s).screen; if (v.view !== "reward") throw new Error(v.view); return v.choice; };

// A promise of the game: a saved run opens.
it("a run under a witness, saved by an earlier build, goes on under him", () => {
  for (const { id, tuning } of dealsOf(shipped)) {
    const s = opened(id);
    expect([s.run.tuning, continueRetired(shipped, s), continueRetired(shipped, { ...s, contentHash: "of-yesterday" })]).toEqual([tuning, s, s]);
  }
});

it("June Lacey: starts in Act 3, drafts her deck and her relics, and then the act begins with its own morning", () => {
  let s = opened("june");
  expect(s.run.act).toBe(3);
  while (s.screen.screen === "reward") {
    const c = offered(gameOf(s), s), legal = legalActions(gameOf(s), s).map((l) => l.action.t);
    // Only a boss relic may be left: it can cost more than it gives.
    expect([legal.includes("skipCard"), legal.includes("leaveRelic")]).toEqual([false, c.choice === "bossRelic"]);
    s = go(s, c.choice === "card" ? { t: "takeCard", card: c.options[0]!.card } : { t: "takeRelic", relic: (c.options[0] as unknown as { relic: never }).relic });
  }
  expect([s.run.act, s.run.day, Object.keys(s.run.deck).length > 15, s.run.relics.length > 2, s.run.kit !== undefined]).toEqual([3, 1, true, true, true]);
  // Regression (a player's report, 2026-12-23): Act 2's first morning, the one after a man this run never met, came first.
  const board = observe(gameOf(s), s).screen;
  expect(board.view === "board" && board.caller?.name).toBe("Old Tuesday on Crown Hill");
});

describe("Dot Pruitt", () => {
  const game = under("dot");

  it("beating everybody closes nothing, in a hard case too: he gets up, the page offers no way through by fighting, and the steps close it", () => {
    const quiet = play(game, at(game, "verify_quiet", of(12, "verify_hit")), 1, 1);
    expect([enc(quiet).outcome, enc(quiet).down!.length, see(quiet, game).fightThrough]).toEqual([null, 1, null]);
    let s = play(game, at(game, "verify_hard", of(12, "verify_hit")), 1, 1);
    expect([caseShape(s)[0], enc(s).outcome]).toEqual(["done", null]);
    s = end(game, end(game, end(game, s)));
    expect(enc(s).enemies.length).toBe(1);
    expect(end(game, s, uids(s).slice(0, 3)).run.lastEncounter?.result).toBe("victory");
  });

  // Regression (2026-12-24): the rooms were told of nobody who would get up again. The game broke as Mrs. Abernathy's
  // doorman went down with the glass in his hand, the lamp of the Breakwater Light stayed on nobody, and no sack fell.
  it("a room hears of every man who goes down, whether he gets up or not", () => {
    const tries = (g: Game, s: GameState, a: Action): GameState | null => { const r = step(g, s, a); return r.ok && r.state.screen.screen === "encounter" ? r.state : null; };
    /** The man goes down on turn 2, given his answer first or not. */
    const down = (g: Game, id: string, uid: number, given: boolean): GameState | null => {
      const two = end(g, start(g, { case: id, deck: of(20, "jab"), hp: 900 }));
      const met = given ? tries(g, two, { t: "answer", enemy: uid, card: uids(two)[0]! } as unknown as Action) : two;
      if (met === null) return null;
      const s = edit(met, (x) => { enc(x).player.energy = 9; for (const e of enc(x).enemies) if (e.uid === uid) { e.hp = 1; e.block = 0; } });
      return tries(g, s, { t: "play", card: uids(s)[0]!, target: uid } as Action);
    };
    const odd: string[] = [];
    let fell = 0;
    for (const c of Object.values(shipped.content.cases).filter((x) => x.mech !== undefined)) for (const given of [false, true]) for (const uid of [1, 2, 3, 4]) {
      const [a, b] = [down(pack, c.id, uid, given), down(game, c.id, uid, given)];
      if (a === null || b === null) continue;
      fell++;
      see(b, game);
      // Whoever comes once the room is clear comes later here, where nobody is out of it for good.
      const both = enc(a).enemies.filter((e) => enc(b).enemies.some((x) => x.uid === e.uid)).map((e) => e.uid);
      const [x, y] = [a, b].map((s) => JSON.stringify([enc(s).mech, enc(s).enemies.filter((e) => both.includes(e.uid)).map((e) => [e.uid, e.intent?.action])]));
      if (x !== y) odd.push(`${c.id} ${uid}: ${x} but ${y}`);
    }
    expect(odd).toEqual([]);
    expect(fell).toBeGreaterThan(50);
  });

  // A promise of the game: what the page foretells is what happens (2026-12-24, room-turns.md 9). For each card past the limit
  // the page lights one more of them, and those and nobody else move before a symbol lands, once each, for what the number says.
  // The next place names who moves for a card more, and nobody once all have (2026-12-25, a player: it was red all the same).
  it("past the limit whoever the page lights goes first, and takes what it says", () => {
    /** The game as it is played: nobody the case opens with swings on turn 1 (content `Tuning.firstInWait`). */
    const waits: Game = { ...game, content: { ...game.content, tuning: { ...game.content.tuning, firstInWait: true } } };
    const ten = (s: GameState): GameState => setHand(s, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const one = at(waits, "verify_four", of(14, "verify_hit")), second = ten(end(waits, one));
    const rooms: readonly (readonly [string, GameState, number])[] = [
      ["on turn 1", ten(one), 4],
      ["on turn 2", second, 4],
      ["one of them down", play(waits, second, 10, 1), 3],
      ["one of them stopped", edit(second, (x) => { enc(x).enemies[1]!.intent!.hesitate = true; }), 3],
      ["one of them just come in", edit(second, (x) => { enc(x).enemies[0]!.justIn = true; }), 3],
    ];
    for (const [room, s, able] of rooms) {
      const { spendLimit: limit, pastLimit: next } = see(s, waits);
      const hand = enc(s).piles.hand.map((h) => h.uid);
      for (const n of [limit, limit + 1, limit + 3, hand.length]) {
        const laid = hand.slice(0, n), plan = endTurnPlan(waits, s, spendPayload(laid, false))!;
        const lit = plan.actors.flatMap((x) => (x.first === true ? [x.uid as number] : []));
        const before: number[] = [], after: number[] = [];
        let landed = false;
        const walk = (xs: readonly LogEntry[]): void => xs.forEach((x) => {
          if ("block" in x && x.block === "enemyAct") (landed ? after : before).push(x.actor!);
          else if ("block" in x) walk(x.children);
          else landed ||= x.e === "placed";
        });
        const r = act(waits, s, spendAction(laid, false));
        walk(r.events);
        const said = `${room}, ${n} laid at a limit of ${limit}`;
        expect([before, next!.slice(0, n - limit)], said).toEqual([lit, lit]);
        expect(lit, said).toHaveLength(Math.min(n - limit, able));
        expect(new Set([...before, ...after]).size, said).toBe(before.length + after.length);
        if (r.state.screen.screen === "encounter") expect(s.run.hp - r.state.run.hp, said).toBe(plan.lost);
      }
    }
  });
});

// Found on his board (2026-12-23): every lead promised the card a case under him never pays.
it("Abe Sorkin: a lead promises a relic and no card, and that is what the case pays", () => {
  const game = under("sorkin"), s = at(game, "verify_quiet", ["verify_hit"]);
  expect([rewardsOf(pack, s.run, QUIET, false), rewardsOf(game, s.run, QUIET, false)].map(([p]) => [p!.card, p!.relic])).toEqual([[true, false], [false, true]]);
  expect(offered(game, play(game, s, 1, 1)).choice).toBe("eliteRelic");
});

describe("Mrs. Abernathy", () => {
  const game = under("mrs-abernathy");

  it("what is thrown away as the turn ends is out of the deck for good, the cards the page names; what is played, spent or in a pocket is not", () => {
    let s = at(game, "verify_quiet", [...of(4, "verify_dear"), "verify_pocket"]);
    const [played, spent, ...thrown] = uids(s, "verify_dear");
    s = edit(s, (x) => { enc(x).player.energy = 3; });
    expect(see(s, game).goneAtEnd).toEqual([played, spent, ...thrown]);
    s = end(game, play(game, s, played!, 1), [spent!]);
    expect(enc(s).piles.exhausted.map(Number).sort()).toEqual(thrown);
    while (s.screen.screen === "encounter") s = end(game, s, uids(s).slice(0, 2));
    expect([...thrown, 5].map((u) => u in s.run.deck)).toEqual([false, false, true]);
  });

  // Regression (a player, 2026-12-23): the Hangover said "Can never be removed" and the hatchet removed it.
  it("the Hangover says the hatchet takes it out, and says it nowhere else", () => {
    const says = [game, shipped].map((g) => cardText({ game: g, combat: null }, g.content.cards[g.content.hardJunk]!, false));
    expect(says.map((x) => x.includes("hatchet"))).toEqual([true, false]);
  });

  it("the turn can be ended with no card left anywhere, and the fight goes on", () => {
    let s = at(game, "verify_quiet", ["verify_dear"]);
    for (let i = 0; i < 3; i++) s = end(game, s);
    expect([uids(s), enc(s).outcome]).toEqual([[], null]);
  });
});

it("Judge Birdsall: a case pays its card and people who owe you, none twice; past six he asks who goes; and there is no relic to find", () => {
  const s = opened("judge-birdsall"), game = under("judge-birdsall");
  expect([new Set(s.run.favors).size, relicPool(gameOf(s), s.run, ["common", "uncommon", "rare", "boss", "fence"])]).toEqual([3, []]);
  const won = (favors: string[]) => {
    const f = at(game, "verify_quiet", ["verify_hit"]);
    f.run.favors = favors as never;
    return act(game, play(game, f, 1, 1), { t: "skipCard" }).state;
  };
  const seven = won(Object.keys(content.favors!).slice(0, 6));
  expect([won([]).run.favors!.length, new Set(seven.run.favors).size, new Set(legalActions(game, seven).map((l) => l.action.t))]).toEqual([1, 7, new Set(["letGo"])]);
});

describe("Fingers Farrow", () => {
  // Jab+ goes back to the hand and costs nothing here: it was played until everybody was down, on turn 1 of every case.
  it("plays no card twice in a turn: not one that comes back, nor one a shuffle brings round; next turn it plays again", () => {
    const game = under("fingers-farrow");
    let s = at(game, "verify_quiet", ["verify_back", "verify_round", "verify_round"]);
    const [jab] = uids(s, "verify_back");
    s = play(game, s, jab!, 1);
    expect([uids(s, "verify_back"), see(s, game).hand.find((c) => c.uid === jab)!.why === null]).toEqual([[jab], false]);
    for (const uid of uids(s, "verify_round")) s = play(game, s, uid);
    expect(uids(s, "verify_round")).toEqual([]);
    expect(see(end(game, s), game).hand.map((c) => c.why)).toEqual([null, null, null]);
  });

  // Lot Thirty-One must be followed, and there a card you spend pays what it costs. Free, no card paid anything.
  it.each(["fingers-farrow", "big-sal"])("under %s a card is worth at the auction what it is worth in any run", (id) => {
    const lot = (game: Game) => see(at(game, "lot_thirty_one", ["jab", "rough_up", "duck", "gumshoe"]), game).hand.map((c) => c.symbols.length).sort();
    expect(lot(withNamedTuning(shipped, `deal-${id}`))).toEqual(lot(shipped));
  });

  // The page of cards to choose from said 1 for a card that took 2 gold in the next fight.
  it.each([["fingers-farrow", 0], ["big-sal", 2]] as const)("under %s a card on offer says what it will take to play it: %i for each point", (id, each) => {
    const game = under(id), c = offered(game, play(game, at(game, "verify_quiet", ["verify_hit"]), 1, 1));
    if (c.choice !== "card") throw new Error(c.choice);
    expect(c.options.map((o) => o.cost)).toEqual(c.options.map((o) => (game.content.cards[o.card] as PlayableCardDef).base.cost * each));
  });
});

it("Old Tuesday: stays at seven Drunk; an attack that lands does all it does twice and says so, one marked to miss does nothing", () => {
  const game = under("old-tuesday"), did = { hits: 0, misses: 0 };
  let s = at(game, "verify_quiet", of(12, "verify_tap"));
  for (let turn = 1; turn <= 5; turn++, s = end(game, s)) {
    expect(enc(s).player.drunk).toBe(7);
    for (const c of see(s, game).hand) {
      const took = enc(s).enemies[0]!.hp - enc(play(game, s, c.uid as number, 1)).enemies[0]!.hp;
      expect([c.miss, c.twice, took]).toEqual(c.miss === "misses" ? ["misses", undefined, 0] : [null, "deal", 6]);
      did[took === 0 ? "misses" : "hits"]++;
    }
  }
  expect([did.hits > 3, did.misses > 3]).toEqual([true, true]);
});

describe("Big Sal", () => {
  const game = under("big-sal");
  const rich = (gold: number): GameState => edit(at(game, "verify_quiet", [...of(4, "verify_tap"), "verify_gin"]), (s) => { s.run.gold = enc(s).player.energy = gold; });

  it("a card is paid in gold and what gives energy gives gold; with none left the turn can be ended and cards spent on the case", () => {
    const s = rich(3), [tap, second] = uids(s, "verify_tap"), poor = play(game, s, tap!, 1);
    expect(poor.run.gold).toBeLessThan(3);
    expect(legalActions(game, poor).some((l) => l.action.t === "play" && (l.action.card as number) === second)).toBe(false);
    expect([caseShape(end(game, poor, [second!]))[0], play(game, poor, uids(s, "verify_gin")[0]!).run.gold > 3]).toEqual(["1/3", true]);
  });

  // The money is dollars everywhere, and there is no energy. Regression (2026-12-25): Shot of Rye said "Gain 2 gold."
  it("no card or relic he can meet speaks of gold or energy, nor does what refuses a card", () => {
    const g = gameOf(opened("big-sal")), tc = { game: g, combat: null };
    const says = [
      ...Object.values(g.content.cards).filter((c) => isOffered(g, c.id)).flatMap((c) => [false, true].map((up) => cardText(tc, c, up))),
      ...Object.values(g.content.relics).filter((r) => isOffered(g, r.id)).map((r) => relicText(tc, r)),
      ...see(rich(1), game).hand.flatMap((c) => c.why ?? []),
    ];
    expect(says.length).toBeGreaterThan(100);
    expect(says.filter((x) => /\b(gold|energy)\b/.test(x))).toEqual([]);
  });
});
