// The witnesses (src/witnesses/): each deal does what its sentence says, the turn can always be ended under it, and a run
// with none is the run it was before there were any.

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Action, CaseDef, Game, GameState, LogEntry, PlayableCardDef } from "@yard/core";
import { cardText, cardUid, continueRetired, contentHash, createLog, dealsOf, endTurnPlan, fightOffer, gameForRun, isOffered, legalActions, newRun, observe, relicPool, rewardsOf, seed, spendAction, spendPayload, step, withNamedTuning } from "@yard/core";
import { damage } from "../src/dsl.ts";
import { WITNESSES, content, noir as shipped, witnessOf } from "../src/index.ts";
import { DOT } from "../src/witnesses/dot.ts";
import { BITER, POST, act, attackCard, caseOf, caseShape, edit, enc, end, gameWith, play, setHand, skill, start, symbolsGoal } from "./verify/helpers.ts";

const opened = (id: string, n = 1): GameState => newRun(shipped, { seed: seed(n), difficulty: "hard", tuning: `deal-${id}` });
const gameOf = (s: GameState): Game => gameForRun(shipped, s.run);
const go = (s: GameState, a: Action): GameState => { const r = step(gameOf(s), s, a); if (!r.ok) throw new Error(JSON.stringify(r.rejected)); return r.state; };
const go2 = (game: Game, s: GameState, a: Action): GameState => { const r = step(game, s, a); if (!r.ok) throw new Error(JSON.stringify(r.rejected)); return r.state; };
const choice = (s: GameState) => { const v = observe(gameOf(s), s).screen; if (v.view !== "reward") throw new Error(v.view); return v.choice; };

describe("the witnesses", () => {
  it("each file is one of them, by its own name, and a run under one names it", () => {
    const files = readdirSync(join(import.meta.dirname, "../src/witnesses")).map((f) => f.replace(".ts", "")).filter((f) => !["index", "names", "witness"].includes(f));
    expect(Object.keys(WITNESSES).sort()).toEqual(files.sort());
    for (const { id, tuning, face } of dealsOf(shipped)) {
      const s = opened(id);
      expect([s.run.tuning, witnessOf(s.run.tuning)?.id, observe(gameOf(s), s).run.tuning?.deal]).toEqual([tuning, id, face]);
    }
  });

  it("a run with none is the run it was: the pack's own hash, and no tuning named", () => {
    const s = newRun(shipped, { seed: seed(3), difficulty: "hard" });
    expect(s.contentHash).toBe(contentHash(content));
    expect("tuning" in s.run).toBe(false);
  });

  it("a run under one saved by an earlier build goes on under it", () => {
    const s = opened("dot");
    expect(continueRetired(shipped, s)).toBeNull();
    expect(continueRetired(shipped, { ...s, contentHash: "of-yesterday" })).toEqual(s);
  });
});

describe("June Lacey", () => {
  it("starts in Act 3 with no deck, drafts twenty cards, three relics and a boss relic, and then the act begins", () => {
    let s = opened("june");
    expect([s.run.act, s.run.gold, Object.values(s.run.deck).map((c) => c.card)]).toEqual([3, 100, ["hangover"]]);
    const seen: string[] = [];
    while (s.screen.screen === "reward") {
      const c = choice(s);
      if (!("draft" in c) || c.draft === undefined) throw new Error("no draft");
      if (seen.at(-1)?.startsWith(`${c.choice}/${c.draft.after}/`) !== true) seen.push(`${c.choice}/${c.draft.after}/${c.options.length} take ${c.picks}`);
      // Only a boss relic may be left: it can cost more than it gives.
      const legal = legalActions(gameOf(s), s).map((l) => l.action.t);
      expect(legal.includes("skipCard")).toBe(false);
      expect(legal.includes("leaveRelic")).toBe(c.choice === "bossRelic");
      s = go(s, c.choice === "card" ? { t: "takeCard", card: c.options[0]!.card } : { t: "takeRelic", relic: (c.options[0] as unknown as { relic: never }).relic });
    }
    expect(seen).toEqual(["card/5/12 take 5", "card/4/12 take 5", "card/3/12 take 5", "card/2/12 take 5", "eliteRelic/1/10 take 3", "bossRelic/0/6 take 1"]);
    const boss = s.run.relics.filter((r) => content.relics[r]!.rarity === "boss").length;
    expect([Object.keys(s.run.deck).length, s.run.relics.length - boss, boss]).toEqual([21, 3, 1]);
    expect([s.run.act, s.run.day, s.screen.screen, s.run.kit !== undefined]).toEqual([3, 1, observe(gameOf(s), s).screen.view, true]);
    // Regression (a player's report, 2026-12-23): Act 2's first morning, the one after a man this run never met, came first.
    const mornings: string[] = [];
    for (let o = observe(gameOf(s), s).screen; o.view === "board" && o.caller !== undefined; o = observe(gameOf(s), s).screen) {
      mornings.push(o.caller.name);
      s = go(s, legalActions(gameOf(s), s)[0]!.action);
      while (s.screen.screen === "reward") s = go(s, legalActions(gameOf(s), s)[0]!.action);
    }
    expect(mornings).toEqual(["The Morning After"]);
  });
});

/** One ordinary case with a man in it, a step of three boots and one that asks for a single key; and a hard one that asks for him by name and for two boots. */
const QUIET = caseOf("verify_quiet", { enemies: [POST], steps: [{ key: "legs", goals: [symbolsGoal(3, "boot")] }, { key: "knock", goals: [symbolsGoal(1, "key")] }], beats: [[0, 1]] });
const HARD: CaseDef = { ...caseOf("verify_hard", { enemies: [POST], steps: [{ key: "him", goals: [{ goal: "defeat", enemy: POST }] }, { key: "legs", goals: [symbolsGoal(2, "boot")] }], beats: [[0, 1]] }), tier: "elite" };
const FOUR = { ...caseOf("verify_four", { enemies: [BITER, BITER, BITER, BITER], steps: [{ key: "legs", goals: [symbolsGoal(20, "boot")] }], beats: [[0]] }), lastBlows: true };
const BARE: CaseDef = { ...QUIET, id: "verify_bare" as CaseDef["id"], beats: [] };
const HIT = attackCard("verify_hit", ["boot"], [damage(200)]);
const pack = gameWith({ cases: [QUIET, HARD, BARE, FOUR], cards: [HIT] });
const under = (id: string): Game => withNamedTuning({ ...pack, tunings: { ...shipped.tunings!, base: pack.content } }, `deal-${id}`);
const HITS = Array<string>(12).fill("verify_hit");
const sizes = (s: GameState) => caseShape(s).flatMap((x) => (x.includes("/") ? [Number(x.split("/")[1])] : []));

describe("Dot Pruitt", () => {
  const game = under("dot");

  it("beating everybody closes nothing: he lies for two of your turns and stands with half his health", () => {
    expect(play(pack, start(pack, { case: "verify_quiet", deck: HITS }), 1, 1).screen.screen).not.toBe("encounter");
    let s = play(game, start(game, { case: "verify_quiet", deck: HITS }), 1, 1);
    expect([enc(s).outcome, enc(s).enemies.length, enc(s).down!.length]).toEqual([null, 0, 1]);
    s = end(game, end(game, s));
    expect(enc(s).enemies.length).toBe(0);
    s = end(game, s);
    expect(enc(s).enemies.map((e) => e.hp)).toEqual([100]);
  });

  // Regression (2026-12-24): the rooms were told of nobody who would get up again. The game broke as Mrs. Abernathy's
  // doorman went down with the glass in his hand, the lamp of the Breakwater Light stayed on nobody, and no sack fell.
  it("a room hears of every man who goes down, whether he gets up or not", () => {
    const tries = (g: Game, s: GameState, a: Action): GameState | null => { const r = step(g, s, a); return r.ok && r.state.screen.screen === "encounter" ? r.state : null; };
    /** The man goes down on this turn, given his answer first or not. */
    const down = (g: Game, id: string, turn: number, uid: number, given: boolean): GameState | null => {
      let s = start(g, { case: id, deck: Array<string>(20).fill("jab"), hp: 900 });
      for (let i = 1; i < turn; i++) s = end(g, s);
      const met = given ? tries(g, s, { t: "answer", enemy: uid, card: enc(s).piles.hand[0]!.uid } as unknown as Action) : s;
      if (met === null) return null;
      s = edit(met, (x) => { enc(x).player.energy = 9; for (const e of enc(x).enemies) if (e.uid === uid) { e.hp = 1; e.block = 0; } });
      return tries(g, s, { t: "play", card: enc(s).piles.hand[0]!.uid, target: uid } as Action);
    };
    const odd: string[] = [];
    let fell = 0;
    for (const c of Object.values(shipped.content.cases).filter((x) => x.mech !== undefined)) for (const turn of [1, 2]) for (const given of [false, true]) for (const uid of [1, 2, 3, 4, 5]) {
      const [a, b] = [down(pack, c.id, turn, uid, given), down(game, c.id, turn, uid, given)];
      if (a === null || b === null) continue;
      fell++;
      observe(game, b);
      // Whoever comes once the room is clear comes later here, where nobody is out of it for good.
      const both = enc(a).enemies.filter((e) => enc(b).enemies.some((x) => x.uid === e.uid)).map((e) => e.uid);
      const [x, y] = [a, b].map((s) => JSON.stringify([enc(s).mech, enc(s).enemies.filter((e) => both.includes(e.uid)).map((e) => [e.uid, e.intent?.action])]));
      if (x !== y) odd.push(`${c.id} ${uid} on turn ${turn}: ${x} but ${y}`);
    }
    expect(odd).toEqual([]);
    expect(fell).toBeGreaterThan(50);
  });

  it("a step of two symbols or more asks a quarter more, the page says so, and no page offers to close it by fighting", () => {
    expect([sizes(start(pack, { case: "verify_quiet", deck: HITS })), sizes(start(game, { case: "verify_quiet", deck: HITS }))]).toEqual([[3, 1], [4, 1]]);
    const o = observe(game, start(game, { case: "verify_quiet", deck: HITS })).screen;
    expect(o.view === "encounter" ? [o.fightThrough, o.beats[0]!.steps[0]!.goals[0]] : null).toMatchObject([null, { count: 4 }]);
  });

  it("the whole hand may be spent on the steps, and that closes the case", () => {
    const deck = [...Array<string>(5).fill("verify_hit"), ...Array<string>(5).fill("verify_hit")];
    const s = start(game, { case: "verify_quiet", deck });
    const hand = enc(s).piles.hand.map((h) => h.uid as number);
    expect(hand.length).toBe(5);
    expect(() => end(pack, start(pack, { case: "verify_quiet", deck }), hand)).toThrow();
    expect(caseShape(end(game, s, hand))[0]).toBe("done");
  });

  describe("past the limit one of them goes first for each card more", () => {
    /** Four who hit for 3 in a row before a long step, ten cards in the hand, on this turn. */
    const at = (g: Game, turn: number, kase = "verify_four"): GameState => {
      let s = start(g, { case: kase, deck: Array<string>(14).fill("verify_hit"), hp: 60 });
      for (let i = 1; i < turn; i++) s = end(g, s);
      return setHand(s, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    };
    /** The same game as it is played: nobody the case opens with swings on turn 1 (content `Tuning.firstInWait`). */
    const waits: Game = { ...game, content: { ...game.content, tuning: { ...game.content.tuning, firstInWait: true } } };
    const cards = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
    /** What the end of the turn did, in order: whose move ("his" in their own turn), and where the first symbol landed. */
    const order = (g: Game, s: GameState, n: number): (number | string)[] => {
      const out: (number | string)[] = [];
      const walk = (xs: readonly LogEntry[], theirs: boolean): void => {
        for (const x of xs) {
          if ("block" in x && x.block === "enemyAct") out.push(theirs ? `${x.actor} after` : x.actor!);
          else if ("block" in x) walk(x.children, theirs || x.block === "enemyTurn");
          else if (x.e === "placed" && out.at(-1) !== "symbols") out.push("symbols");
        }
      };
      walk(act(g, s, spendAction(cards(n).map(cardUid), false)).events, false);
      return out;
    };
    const lost = (g: Game, s: GameState, n: number): number => s.run.hp - end(g, s, cards(n)).run.hp;
    const plan = (g: Game, s: GameState, n: number) => endTurnPlan(g, s, spendPayload(cards(n).map(cardUid), false))!;
    const first = (g: Game, s: GameState, n: number): number[] => plan(g, s, n).actors.flatMap((a) => (a.first === true ? [a.uid as number] : []));

    it("six laid and nobody moves before them; eight, and the first two have, before a symbol lands, and neither moves again", () => {
      const s = at(game, 2);
      expect(order(game, s, 6)).toEqual(["symbols", "1 after", "2 after", "3 after", "4 after"]);
      expect(order(game, s, 8)).toEqual([1, 2, "symbols", "3 after", "4 after"]);
      expect([lost(game, s, 6), lost(game, s, 8)]).toEqual([12, 12]);
      // The turn after, each has a move again.
      expect(order(game, setHand(end(game, s, cards(8)), [11, 12]), 0)).toEqual(["1 after", "2 after", "3 after", "4 after"]);
    });

    it("on turn 1, when nobody swings, it is the move he shows for the next, and he has another then", () => {
      const s = at(waits, 1);
      expect([order(waits, s, 6), order(waits, s, 7)]).toEqual([["symbols"], [1, "symbols"]]);
      const then = end(waits, s, cards(7));
      expect([s.run.hp - then.run.hp, enc(then).enemies.map((e) => e.intent?.action)]).toEqual([3, Array(4).fill("act")]);
    });

    it("whoever is down or stopped is passed over, and with nobody left to move a card more is free", () => {
      const s = at(game, 2);
      expect(order(game, play(game, s, 10, 1), 7).slice(0, 2)).toEqual([2, "symbols"]);
      const stopped = edit(s, (x) => { enc(x).enemies[0]!.intent!.hesitate = true; });
      expect(order(game, stopped, 7).slice(0, 2)).toEqual([2, "symbols"]);
      const one = edit(s, (x) => { enc(x).enemies.splice(1); });
      expect([lost(game, one, 7), lost(game, one, 10)]).toEqual([3, 3]);
    });

    it("whoever came in this turn does not move, whatever is laid", () => {
      const s = edit(at(game, 2), (x) => { enc(x).enemies[0]!.justIn = true; });
      expect(order(game, s, 7)).toEqual([2, "symbols", "3 after", "4 after"]);
      const fresh = edit(at(waits, 1), (x) => { (enc(x).enemies[0] as { origin: string }).origin = "w0s0"; });
      expect(order(waits, fresh, 7)).toEqual([2, "symbols"]);
    });

    it("the numbers beside END TURN have his blow in them, and he is told from the others", () => {
      for (const turn of [1, 2]) {
        const s = at(waits, turn);
        for (const n of [6, 7, 9]) expect([turn, n, plan(waits, s, n).total, plan(waits, s, n).lost, first(waits, s, n)]).toEqual([turn, n, lost(waits, s, n), lost(waits, s, n), cards(n - 6)]);
      }
    });

    it("the page says that the limit can be passed, and nobody else's does", () => {
      const v = (g: Game) => observe(g, at(g, 2)).screen;
      const [hers, plain] = [v(game), v(pack)];
      if (hers.view !== "encounter" || plain.view !== "encounter") throw new Error("not in a fight");
      expect([hers.spendLimit, hers.pastLimit, plain.spendLimit, plain.pastLimit]).toEqual([6, true, pack.content.tuning.spendLimit, undefined]);
      expect(() => end(pack, at(pack, 2), cards(pack.content.tuning.spendLimit + 1))).toThrow();
    });

    it("a Chaser raises the six", () => {
      const s = edit(at(game, 2), (x) => { enc(x).turnState.spendDelta = 1; });
      expect(order(game, s, 7)[0]).toBe("symbols");
      expect(DOT.deal.leaves ?? []).toEqual([]);
    });

    it("whoever went first has no last blow as the case closes on Hard, and the others have theirs", () => {
      const s = edit(at(game, 2), (x) => { x.run.difficulty = "hard"; for (const st of enc(x).progress.beats[0]!.steps) st.placed = 21; });
      expect(order(game, s, 7)).toEqual([1, "symbols", "2 after", "3 after", "4 after"]);
      expect(lost(game, s, 7)).toBe(lost(game, s, 6));
    });
  });

  it("a step that asks for a man fills the first time he goes down, in a hard case too, and he gets up all the same", () => {
    let s = play(game, start(game, { case: "verify_hard", deck: HITS }), 1, 1);
    expect([caseShape(s), enc(s).outcome]).toEqual([["done", "0/3"], null]);
    s = end(game, end(game, end(game, s)));
    expect([enc(s).enemies.length, caseShape(s)]).toEqual([1, ["done", "0/3"]]);
    // The last symbols close it, with him on his feet.
    s = end(game, s, enc(s).piles.hand.slice(0, 3).map((h) => h.uid as number));
    expect(s.screen.screen).not.toBe("encounter");
  });

  it("a case with no steps closes as it always has", () => {
    expect(play(game, start(game, { case: "verify_bare", deck: HITS }), 1, 1).screen.screen).not.toBe("encounter");
  });
});

describe("Abe Sorkin", () => {
  it("starts with three relics; a case pays one of two and no card, and the fight's page promises no card", () => {
    expect(opened("sorkin").run.relics.length).toBe(3);
    const game = under("sorkin");
    const f = start(game, { case: "verify_quiet", deck: HITS });
    expect(fightOffer({ game, state: f, run: f.run, enc: enc(f), log: createLog(false) } as never)).toBe(0);
    const v = observe(game, play(game, f, 1, 1)).screen;
    expect(v.view === "reward" ? [v.choice.choice, v.choice.options.length] : v.view).toEqual(["eliteRelic", 2]);
  });

  // Found on his board (2026-12-23): every lead promised the card a case under him never pays.
  it("a lead says a relic where it said a card, and gold where it promised one by name", () => {
    const pays = (game: Game, kase: CaseDef) => rewardsOf(game, start(game, { case: "verify_quiet", deck: HITS }).run, kase, false).map((p) => [p.card, p.relic, p.takes.length, p.gives ?? []]);
    expect([pays(pack, QUIET), pays(under("sorkin"), QUIET)]).toEqual([[[true, false, 0, []]], [[false, true, 0, []]]]);
    const promised: CaseDef = { ...HARD, onClose: [{ op: "reward", grant: { grant: "card", tier: "rare" } }] };
    expect(pays(under("sorkin"), promised)).toEqual([[false, true, 0, ["$40 more"]]]);
  });
});

/** Two cards that ask for energy, one of them with a pocket. */
const POCKET = { ...attackCard("verify_pocket", ["key"], [damage(1)], 1, ["pocket"]) };
const DEAR = attackCard("verify_dear", ["boot"], [damage(1)], 3);
/** One that goes back to the hand, and one that draws two: a pair of these would bring each other round without end. */
const BACK = attackCard("verify_back", ["boot"], [damage(1), { op: "comeBack", to: "hand" }], 1);
const ROUND = skill("verify_round", ["book"], [{ op: "draw", n: 2 }], 1);
const more = gameWith({ cases: [QUIET, HARD, BARE], cards: [HIT, POCKET, DEAR] });
const told = (id: string): Game => withNamedTuning({ ...more, tunings: { ...shipped.tunings!, base: more.content } }, `deal-${id}`);

describe("Mrs. Abernathy", () => {
  const game = told("mrs-abernathy");
  const deck = [...Array<string>(4).fill("verify_dear"), "verify_pocket"];

  it("what is thrown away as the turn ends is out of the deck for good; what is played, spent or in a pocket is not", () => {
    let s = start(game, { case: "verify_quiet", deck });
    const held = enc(s).piles.hand.map((h) => h.uid as number);
    const pocket = held.find((u) => s.run.deck[u as never]!.card === ("verify_pocket" as never))!;
    const dear = held.filter((u) => u !== pocket);
    const v = observe(game, s).screen;
    expect(v.view === "encounter" ? v.goneAtEnd : null).toEqual(dear);
    s = end(game, play(game, s, dear[0]!, 1), [dear[1]!]);
    expect(enc(s).piles.exhausted.map(Number).sort()).toEqual([dear[2]!, dear[3]!].sort());
    // Once the case is closed the deck has none of it.
    while (s.screen.screen === "encounter") s = end(game, s, enc(s).piles.hand.slice(0, 2).map((h) => h.uid as number));
    const left = Object.keys(s.run.deck).map(Number);
    expect([left.includes(dear[2]!), left.includes(dear[3]!), left.includes(pocket)]).toEqual([false, false, true]);
  });

  // Regression (a player, 2026-12-23): the Hangover said "Can never be removed" and the hatchet removed it.
  it("the Hangover says the hatchet takes it out, and says it nowhere else", () => {
    const hangover = (g: Game) => cardText({ game: g, combat: null }, g.content.cards[g.content.hardJunk]!, false);
    expect([hangover(game), hangover(shipped)]).toEqual(["Stays in your deck until the hatchet takes it out.", "Can never be removed."]);
  });

  it("the turn can be ended with no card left anywhere, and the fight goes on", () => {
    let s = start(game, { case: "verify_quiet", deck: ["verify_dear"] });
    for (let i = 0; i < 3; i++) s = end(game, s);
    expect([enc(s).piles.hand.length, enc(s).piles.discard.length, enc(s).outcome]).toEqual([0, 0, null]);
  });

  it("one press takes all three of a case's cards, and they may be left", () => {
    const s = play(game, start(game, { case: "verify_quiet", deck: ["verify_hit"] }), 1, 1);
    const v = observe(game, s).screen;
    if (v.view !== "reward" || v.choice.choice !== "card") throw new Error(v.view);
    expect(v.choice.options.length).toBe(3);
    expect(legalActions(game, s).map((l) => l.action.t)).toContain("skipCard");
    const took = step(game, s, { t: "takeCard", card: v.choice.options[0]!.card });
    expect(took.ok && Object.keys(took.state.run.deck).length).toBe(4);
  });
});

describe("Judge Birdsall", () => {
  it("starts with three people who owe him one, and nobody comes twice before everybody has", () => {
    const s = opened("judge-birdsall");
    expect([s.run.relics.length, new Set(s.run.favors).size, s.run.favorsCome]).toEqual([0, 3, s.run.favors]);
  });

  it("a case pays its card and one more, an elite two; up to six are held, and past them he says who goes", () => {
    const game = told("judge-birdsall");
    const won = (kase: string, favors: string[]) => {
      const f = start(game, { case: kase, deck: ["verify_hit", ...Array<string>(9).fill("verify_pocket")] });
      f.run.favors = favors as never;
      let s = play(game, f, 1, 1);
      while (s.screen.screen === "encounter") s = end(game, s);
      return s;
    };
    let s = won("verify_quiet", []);
    s = go2(game, s, { t: "skipCard" });
    expect(s.run.favors!.length).toBe(1);
    const six = Object.keys(content.favors!).slice(0, 6);
    s = go2(game, won("verify_quiet", six), { t: "skipCard" });
    expect([s.run.favors!.length, legalActions(game, s).map((l) => l.action.t)]).toEqual([7, Array(7).fill("letGo")]);
    expect(rewardsOf(game, s.run, HARD, false)).toMatchObject([{ relic: false, gives: ["2 favors"] }]);
    expect(rewardsOf(game, s.run, QUIET, false)).toMatchObject([{ relic: false, card: true, gives: ["a favor"] }]);
  });

  it("there is no relic to find anywhere", () => {
    const s = opened("judge-birdsall");
    expect(relicPool(gameOf(s), s.run, ["common", "uncommon", "rare", "boss", "fence"])).toEqual([]);
  });
});

describe("Fingers Farrow", () => {
  const game = told("fingers-farrow");

  it("draws ten cards as a case starts and three a turn after, and they all cost nothing", () => {
    let s = start(game, { case: "verify_quiet", deck: Array<string>(20).fill("verify_dear") });
    expect(enc(s).piles.hand.length).toBe(10);
    const v = observe(game, s).screen;
    expect(v.view === "encounter" ? [v.playsFree, new Set(v.hand.map((c) => c.cost))] : null).toEqual([true, new Set([0])]);
    const energy = enc(s).player.energy;
    s = play(game, s, enc(s).piles.hand[0]!.uid as number, 1);
    expect(enc(s).player.energy).toBe(energy);
    expect(enc(end(game, s)).piles.hand.length).toBe(3);
  });

  // Jab+ goes back to the hand and costs nothing here: it was played until everybody was down, on turn 1 of every case.
  it("plays no card twice in a turn: not one that comes back, nor one a shuffle brings round; next turn it plays again", () => {
    const back = gameWith({ cases: [QUIET], cards: [BACK, ROUND] });
    const free = withNamedTuning({ ...back, tunings: { ...shipped.tunings!, base: back.content } }, "deal-fingers-farrow");
    let s = start(free, { case: "verify_quiet", deck: ["verify_back", "verify_round", "verify_round"] });
    const of = (id: string) => enc(s).piles.hand.map((h) => h.uid as number).filter((uid) => Object.entries(s.run.deck).some(([n, c]) => Number(n) === uid && c?.card === id));
    const jab = of("verify_back")[0]!;
    s = play(free, s, jab, 1);
    expect(of("verify_back")).toEqual([jab]);
    const v = observe(free, s).screen;
    expect(v.view === "encounter" ? v.hand.find((c) => c.uid === jab)?.why : null).toBe("it has been played this turn");
    for (const uid of of("verify_round")) s = play(free, s, uid);
    expect(of("verify_round")).toEqual([]);
    s = end(free, s);
    expect(observe(free, s).screen).toMatchObject({ hand: [{ why: null }, { why: null }, { why: null }] });
  });

  // Lot Thirty-One must be followed, and there a card you spend pays what it costs. Free, no card paid anything.
  it.each(["fingers-farrow", "big-sal"])("under %s a card is worth at the auction what it is worth in any run", (id) => {
    const lot = (game: Game) => {
      const v = observe(game, start(game, { case: "lot_thirty_one", deck: ["jab", "rough_up", "duck", "gumshoe"] })).screen;
      return v.view === "encounter" ? v.hand.map((c) => c.symbols.length).sort() : null;
    };
    expect(lot(withNamedTuning(shipped, `deal-${id}`))).toEqual(lot(shipped));
    expect(lot(shipped)).toEqual([1, 1, 1, 2]);
  });

  // The page of cards to choose from said 1 for a card that took 2 gold in the next fight.
  it.each([["fingers-farrow", 0], ["big-sal", 2]] as const)("under %s a card on offer says what it will take to play it: %i for each point", (id, each) => {
    const game = told(id);
    const s = play(game, start(game, { case: "verify_quiet", deck: ["verify_hit"] }), 1, 1);
    const v = observe(game, s).screen;
    if (v.view !== "reward" || v.choice.choice !== "card") throw new Error(v.view);
    expect(v.choice.options.map((o) => o.cost)).toEqual(v.choice.options.map((o) => (game.content.cards[o.card] as PlayableCardDef).base.cost * each));
  });

  it.each(["fingers-farrow", "big-sal"])("under %s nothing on offer counts the energy that is left", (id) => {
    const g = gameOf(opened(id));
    const counts = [...Object.values(content.cards), ...Object.values(content.relics)].filter((d) => JSON.stringify(d).includes('"count":"energy"')).map((d) => d.id);
    expect(counts.length).toBeGreaterThan(2);
    expect(counts.filter((c) => isOffered(g, c))).toEqual([]);
  });

  it("offers no card and no relic that only gives energy", () => {
    const g = gameOf(opened("fingers-farrow"));
    const only = (effect: readonly { readonly op: string }[]): boolean => effect.some((o) => o.op === "gainEnergy") && effect.every((o) => o.op === "gainEnergy" || o.op === "drink" || o.op === "exhaustFromHand");
    const idle = Object.values(content.cards).filter((c) => c.type !== "junk" && c.rarity !== "special" && c.rarity !== "starter" && only(c.base.effect) && !("passives" in c.base && c.base.passives !== undefined)).map((c) => c.id);
    expect(idle.length).toBeGreaterThan(3);
    expect(idle.filter((id) => isOffered(g, id))).toEqual([]);
    const relics = Object.values(content.relics).filter((r) => JSON.stringify(r).includes("energyPerTurn"));
    expect(relics.filter((r) => isOffered(g, r.id)).map((r) => r.id)).toEqual([]);
  });
});

/** An attack that is never marked, one that is weak enough to count, and a card that gives energy. */
const TAP = attackCard("verify_tap", ["boot"], [damage(3)], 1);
const GIN = skill("verify_gin", ["lips"], [{ op: "gainEnergy", n: 3 }], 0);
const paid = gameWith({ cases: [QUIET, HARD, BARE], cards: [TAP, GIN] });
const telling = (id: string): Game => withNamedTuning({ ...paid, tunings: { ...shipped.tunings!, base: paid.content } }, `deal-${id}`);

describe("Old Tuesday", () => {
  const game = telling("old-tuesday");
  const hp = (s: GameState): number => enc(s).enemies[0]!.hp;

  it("a case starts and stays at seven Drunk, whatever would sober him up", () => {
    let s = start(game, { case: "verify_quiet", deck: Array<string>(12).fill("verify_tap") });
    for (let i = 0; i < 3; i++) {
      expect([enc(s).player.drunk, enc(s).turnState.drunkRead]).toEqual([7, 7]);
      s = end(game, s);
    }
  });

  it("an attack that lands does all it does twice and says so before it is played; one marked to miss does nothing", () => {
    let hits = 0;
    let misses = 0;
    let s = start(game, { case: "verify_quiet", deck: Array<string>(12).fill("verify_tap") });
    for (let turn = 1; turn <= 8; turn++) {
      const v = observe(game, s).screen;
      if (v.view !== "encounter") throw new Error(v.view);
      for (const c of v.hand) {
        const did = hp(s) - hp(play(game, s, c.uid as number, 1));
        expect([c.miss, c.twice, did]).toEqual(c.miss === "misses" ? ["misses", undefined, 0] : [null, "deal", 6]);
        if (did === 0) misses += 1;
        else hits += 1;
      }
      s = end(game, s);
    }
    expect(Math.min(hits, misses)).toBeGreaterThan(5);
  });
});

describe("Big Sal", () => {
  const game = telling("big-sal");
  const rich = (gold: number): GameState => edit(start(game, { case: "verify_quiet", deck: [...Array<string>(4).fill("verify_tap"), "verify_gin"] }), (s) => {
    s.run.gold = enc(s).player.energy = gold;
  });

  it("a card costs two gold a point, what gives energy gives two gold a point, and what is left is kept", () => {
    let s = rich(5);
    const v = observe(game, s).screen;
    const of = (id: string) => enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === (id as never))!.uid as number;
    expect(v.view === "encounter" ? [v.paysGold, v.energy, v.hand.map((c) => c.cost).sort()] : null).toEqual([true, 5, [0, 2, 2, 2, 2]]);
    s = play(game, s, of("verify_tap"), 1);
    s = play(game, s, of("verify_tap"), 1);
    expect([s.run.gold, enc(s).player.energy, legalActions(game, s).some((l) => l.action.t === "play" && l.action.card === (of("verify_tap") as never))]).toEqual([1, 1, false]);
    s = play(game, s, of("verify_gin"));
    expect([s.run.gold, enc(s).player.energy]).toEqual([7, 7]);
    s = end(game, s);
    expect([s.run.gold, enc(s).player.energy]).toEqual([7, 7]);
  });

  it("with no gold the turn can still be ended and cards spent on the case", () => {
    const s = rich(0);
    const boot = enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === ("verify_tap" as never))!.uid as number;
    expect(caseShape(end(game, s, [boot]))[0]).toBe("1/3");
  });

  it("offers nothing that counts unused energy or gives more of it every turn", () => {
    const g = gameOf(opened("big-sal"));
    const odd = [...Object.values(content.cards).filter((c) => JSON.stringify(c).includes('"count":"energy"')), ...Object.values(content.relics).filter((r) => /"(energyPerTurn|energyCarry|missPaid)"|"count":"energy"/.test(JSON.stringify(r)))].map((x) => x.id);
    expect(odd.length).toBeGreaterThan(5);
    expect(odd.filter((id) => isOffered(g, id))).toEqual([]);
  });
});
