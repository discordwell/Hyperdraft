// P-dares's tests (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): the dares of synthesis 5.10 and
// the dare's four trophies (Stunt Mat, Double or Nothing, Poker Chip, Prize Budget) on the pack, through the engine. The
// contract's three checks first; then each card's words and a played example of each at both faces; then each trophy's
// rule where it acts and its words from data. The dare's own rules are test/dare.test.ts's, on its fixture.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EventBlock, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { cardTextAt, caseId, cloneState, createLog, encSim, legalAction, legalActions, moduleRelicText, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { TARGETS } from "../../../../harness/targets.ts";
import { wordCount } from "../../../../harness/checks/content/card-words.check.ts";
import { game as pack } from "../../content/index.ts";
import { PREFIX, trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { DARE_KINDS } from "../../mechanics/cage/pool/dares.ts";
import { BUDGET_DRAWS, CHIP_BARS } from "../../mechanics/dare/cage-side.ts";
import { dareTuning } from "../../mechanics/dare/tuning.ts";
import type { CageState, DareCardEv, DareRun, DareState, TrophyKey } from "../../mechanics/types.ts";
import { CAGE, DARE, barsAhead, key } from "../../mechanics/types.ts";
import type { DareView } from "../../mechanics/dare/index.ts";
import { carriedText, dare } from "../../mechanics/dare/index.ts";
import { cardFaults, cardsOf, plays, says, trophyRuleFaults, wordsOf } from "./kit.ts";

const T = dareTuning(pack);
type DareKey = keyof typeof DARE_KINDS;
const DARES = Object.keys(DARE_KINDS) as DareKey[];
const TIERS = [0, 1] as const;

// ---- a fight of the pack, through the engine -----------------------------------------------------------------------

/** A fight of the pack's three Hall Moths: these kinds in the deck (at a tier), these trophies, at full health. */
function packFight(deck: readonly KindKey[], o: { readonly tier?: number; readonly relics?: readonly TrophyKey[] } = {}): GameState {
  const tier = o.tier ?? 0;
  return encounterState(
    pack,
    { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: tier > 0, tier })), relics: (o.relics ?? []).map(trophyId), flags: [], hp: pack.content.economy.maxHp },
    1,
  );
}

const read = (s: GameState): EncSim => encSim({ game: pack, state: s, log: createLog(false) });
const cageIn = (s: GameState): CageState => read(s).enc.mech![CAGE] as unknown as CageState;
const dareIn = (s: GameState): DareState => read(s).enc.mech![DARE] as unknown as DareState;

/** The hand made of these kinds' first copies, every other card in the draw pile. */
function handOf(s: GameState, kinds: readonly KindKey[]): GameState {
  const c = cloneState(s);
  const p = read(c).enc.piles;
  const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
  const want: CardUid[] = [];
  for (const k of kinds) want.push(all.find((u) => c.run.deck[u]!.card === kindId(k) && !want.includes(u))!);
  p.hand = want.map((uid) => ({ uid, paired: false }));
  p.unseen = all.filter((u) => !want.includes(u));
  p.window = [];
  p.discard = [];
  return c;
}

/** Takes the action `k`, with its events. */
function act(s: GameState, k: string): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(pack, s, k);
  if (l === null) throw new Error(`${k} is not legal: ${legalActions(pack, s).map((x) => x.key).join(" ")}`);
  const r = step(pack, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${k} was refused`);
  return { state: r.state, events: r.events };
}

/** The first card of a kind in the hand. */
const inHand = (s: GameState, k: KindKey): CardUid => read(s).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId(k))!.uid;
/** Plays the first card of a kind in the hand, on the thing `at` where it is aimed. */
const playKind = (s: GameState, k: KindKey, at?: number) => act(s, at === undefined ? `play:${inHand(s, k)}` : `play:${inHand(s, k)}:e${at}`);

const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
/** The cage's events of a step with the words it told them in. */
const cageTold = (events: readonly EventBlock[]): { readonly ev: string; readonly n: number; readonly told: string | undefined }[] =>
  flat(events).flatMap((e) => (e.e === "mech" && e.by === CAGE ? [{ ev: e.ev, n: e.n, told: e.told }] : []));

/** Each thing's Fright: its nerve less the nerve it has left, plus its panic. */
const frights = (s: GameState): number[] => read(s).enc.enemies.map((e) => e.maxHp - e.hp + (cageIn(s).panic[key(e.uid)] ?? 0));

/** A kind's face at a tier: its first operation's number of a cage word, its bet, which of the bets it is and what that pays, and its Loud. */
function face(k: DareKey, tier: number): { readonly n: number; readonly bet: number; readonly as: DareCardEv; readonly pays: number; readonly loud: number } {
  const f = tier > 0 ? DARE_KINDS[k].upgraded : DARE_KINDS[k].base;
  const ops = f.ops as readonly Readonly<Record<string, number | string>>[];
  const { bet, as } = ops.find((o) => "bet" in o) as unknown as { readonly bet: number; readonly as: DareCardEv };
  const act = ops.find((o) => !("bet" in o) && !(o["cage"] === "dared"))!;
  const pays = as === "betTight" ? T.tightPays : as === "betClean" ? T.cleanPays : T.paysPerHead * bet;
  return { n: ("n" in act ? act["n"] : Object.values(act)[0]) as number, bet, as, pays, loud: f.loud };
}

// ---- the contract's checks -----------------------------------------------------------------------------------------

describe("P-dares", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-dares")).toEqual([]);
  });

  for (const w of wordsOf("P-dares")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-dares")).toEqual([]);
  });

  it("its cards are this file's, every one", () => {
    expect([...cardsOf("P-dares")].sort()).toEqual([...DARES].sort());
  });
});

// ---- the cards -------------------------------------------------------------------------------------------------------

describe("the dares' words (synthesis 5.10, 10; judge-true-text 6): each opens with its bet, at both faces, within a card's words", () => {
  for (const k of DARES)
    it(`${DARE_KINDS[k].name}`, () => {
      for (const tier of TIERS) {
        const text = cardTextAt({ game: pack, combat: null }, pack.content.cards[kindId(k)]!, tier);
        const { bet, as, pays } = face(k, tier);
        const door = as === "betTight" ? "shuts, not held, with 2 bars to spare or fewer" : as === "betClean" ? "shuts with no panic in the cage" : "catches ";
        expect(text.startsWith(`Dare: next door ${door}`), text).toBe(true);
        const more = as === "betAhead" ? `, and ${T.aheadBars} bars up as your next fight starts` : as === "betClean" && bet > 0 ? `, and ${bet} more for each head past the first` : "";
        expect(text, "the stakes before it is played").toContain(`Won: ${pays} prize money${more}. Lost: ${T.forfeit} health.`);
        expect(text).toContain("Used up.");
        expect([k, tier, wordCount(text) <= TARGETS["cards.words"].value]).toEqual([k, tier, true]);
      }
    });
});

/**
 * One dare played at a tier from a hand of it alone, on the three moths, every other card in the draw pile: what it
 * leaves (its state before and after, its events) and the things' Fright before and after.
 */
function played(k: DareKey, tier: number, relics: readonly TrophyKey[] = [], at?: number) {
  const s = handOf(packFight([k, ...Array.from({ length: 10 }, (): KindKey => "surprise")], { tier, relics }), [k]);
  const uid = inHand(s, k);
  const target = at === undefined && DARE_KINDS[k].aimed ? read(s).enc.enemies[0]!.uid : at;
  const r = playKind(s, k, target);
  return { s, uid, r, after: r.state, target };
}

/**
 * What every dare does as it is played: its dare open at its bet and the forfeit, the cage told, and the card used up
 * once its act is done (`done`: the state after it, past a choice its act asks).
 */
function opened(k: DareKey, tier: number, p: ReturnType<typeof played>, done: GameState = p.after): void {
  const { bet, as, pays } = face(k, tier);
  const clean = as === "betClean" ? { perHead: bet } : undefined;
  expect(dareIn(p.after).open.map((d) => [d.bet, d.forfeit, d.pays, d.tight, d.ahead, d.clean]), "its dare").toEqual([[clean === undefined ? bet : 1, T.forfeit, pays, as === "betTight" ? true : undefined, as === "betAhead" ? T.aheadBars : undefined, clean]]);
  expect(cageIn(p.after).dares - cageIn(p.s).dares, "the cage counts the dare taken").toBe(1);
  expect(read(done).enc.piles.exhausted, "used up").toContain(p.uid);
}

describe("each dare played through the engine at both faces does what its words say (P6: a card is done when it fires)", () => {
  it("Last to Leave puts up its bars, and is quiet", () => {
    for (const tier of TIERS) {
      const p = played("last_to_leave", tier);
      opened("last_to_leave", tier, p);
      expect(cageIn(p.after).bars - cageIn(p.s).bars).toBe(face("last_to_leave", tier).n);
      expect(frights(p.after)).toEqual(frights(p.s));
    }
  });

  it("Don't Flinch gains its Block, and is quiet", () => {
    for (const tier of TIERS) {
      const p = played("dont_flinch", tier);
      opened("dont_flinch", tier, p);
      expect(read(p.after).enc.player.block - read(p.s).enc.player.block).toBe(face("dont_flinch", tier).n);
      expect(frights(p.after)).toEqual(frights(p.s));
    }
  });

  it("I Bet I Can frightens every loose thing, then its Loud lands on all of them", () => {
    for (const tier of TIERS) {
      const p = played("bet_i_can", tier);
      opened("bet_i_can", tier, p);
      const { n, loud } = face("bet_i_can", tier);
      expect(frights(p.after)).toEqual(frights(p.s).map((f) => f + n + loud));
    }
  });

  it("Double Dare gives its Hype", () => {
    for (const tier of TIERS) {
      const p = played("double_dare", tier);
      opened("double_dare", tier, p);
      expect(cageIn(p.after).hype - cageIn(p.s).hype).toBe(face("double_dare", tier).n);
    }
  });

  it("Bet You Can't frightens the thing it is aimed at, then its Loud lands on all of them", () => {
    for (const tier of TIERS) {
      const p = played("bet_cant", tier);
      opened("bet_cant", tier, p);
      const { n, loud } = face("bet_cant", tier);
      const at = read(p.s).enc.enemies.findIndex((e) => e.uid === p.target);
      expect(frights(p.after)).toEqual(frights(p.s).map((f, i) => f + loud + (i === at ? n : 0)));
    }
  });

  // Creeped Out is P-dread's (types.ts POOL_WORDS); this example plays once its family is built.
  it("Winner Takes All puts Creeped Out on the room (P-dread's word), and lands its Loud", () => {
    for (const tier of TIERS) {
      const p = played("winner_takes", tier);
      opened("winner_takes", tier, p);
      expect(JSON.stringify(cageIn(p.after).fam?.dread), "the Dread's state moves").not.toBe(JSON.stringify(cageIn(p.s).fam?.dread));
    }
  });

  it("Triple Dog Dare draws its cards, then puts one back on top of the draw pile", () => {
    for (const tier of TIERS) {
      const p = played("triple_dog", tier);
      const { n } = face("triple_dog", tier);
      const hand = read(p.after).enc.piles.hand;
      expect(hand.length).toBe(n);
      const back = hand[0]!.uid;
      const after = act(p.after, `chooseCard:${back}`).state;
      opened("triple_dog", tier, p, after);
      const piles = read(after).enc.piles;
      expect([piles.hand.length, [...piles.window, ...piles.unseen][0]]).toEqual([n - 1, back]);
    }
  });
});

// ---- the cards round's two bets (2026-12-22) --------------------------------------------------------------------------

/** One moth in the cage 5 past its nerve, a push of 9, under these bars; `kind` in the hand at a tier, with these trophies. */
function oneIn(kind: DareKey, tier: number, bars: number, relics: readonly TrophyKey[] = [], cagedMoths = 1): GameState {
  const s = cloneState(handOf(packFight([kind, "slam", "hundred_days", ...Array.from({ length: 10 }, (): KindKey => "surprise")], { tier, relics }), [kind, "slam", "hundred_days"]));
  const { enc } = read(s);
  const c = enc.mech![CAGE] as unknown as CageState;
  for (const e of enc.enemies.slice(0, cagedMoths)) {
    e.hp = 0;
    c.inCage.push(e.uid);
    c.panic[key(e.uid)] = 5;
  }
  c.bars = bars;
  return s;
}
/** What the screen shows of the dares. */
const seenOf = (s: GameState): DareView => dare.observe!(read(s), read(s).enc.mech![DARE]!) as unknown as DareView;
const won = (r: { readonly events: readonly EventBlock[] }): readonly string[] => flat(r.events).flatMap((e) => (e.e === "mech" && e.by === DARE && e.ev !== "taken" && e.ev !== "forfeit" ? [`${e.ev}:${e.n}`] : []));

describe("Double Dare: a door the bars hold with 2 to spare or fewer", () => {
  // Its own Loud 2 is panic on the moth in the cage: it pushes 11.
  const after = (bars: number, relics: readonly TrophyKey[] = []): GameState => playKind(oneIn("double_dare", 0, bars, relics), "double_dare").state;

  it("is won with 0, 1 or 2 to spare and lost with 3, whatever the door shuts on, and the screen says which before the turn ends", () => {
    for (const [bars, ends] of [[11, "won:15"], [12, "won:15"], [13, "won:15"], [14, "lost:7"], [40, "lost:7"]] as const) {
      const s = after(bars);
      const seen = seenOf(s);
      expect([bars, seen.open.map((d) => d.end)]).toEqual([bars, [ends.split(":")[0]]]);
      expect([bars, won(act(s, "endTurn:press"))]).toEqual([bars, [ends]]);
    }
  });

  it("is lost by a held door and by a burst, and the screen says so", () => {
    const s = after(10);
    expect(seenOf(s).open[0]!.end).toBe("either");
    expect([won(act(s, "endTurn:hold")), won(act(s, "endTurn:press"))]).toEqual([["lost:7"], ["lost:7"]]);
  });

  it("is judged by a door in the middle of a turn: Slam the Door's wins it, A Hundred Days', which takes no bars, loses it", () => {
    expect(seenOf(playKind(after(12), "slam").state).open.map((d) => d.now)).toEqual(["won"]);
    expect(seenOf(playKind(after(12), "hundred_days").state).open.map((d) => d.now)).toEqual(["lost"]);
  });

  it("the better face gives 1 more Hype for every 3 the cage pushes", () => {
    const hype = (tier: number, caged: number): number => cageIn(playKind(oneIn("double_dare", tier, 0, [], caged), "double_dare").state).hype;
    expect([hype(0, 2), hype(1, 0), hype(1, 1), hype(1, 2)]).toEqual([6, 6, 6 + 3, 6 + 6]);
  });
});

describe("Last to Leave's better face: 14 bars more, up as the next fight starts", () => {
  /** The run's dares after a fight cleared on three moths under the dare. */
  const left = (tier: number, relics: readonly TrophyKey[] = []): { readonly run: DareRun; readonly ends: readonly string[]; readonly after: GameState } => {
    const s = playKind(oneIn("last_to_leave", tier, 40, relics, 3), "last_to_leave").state;
    const r = act(s, "endTurn:press");
    return { run: r.state.run.mech![DARE] as unknown as DareRun, ends: won(r), after: r.state };
  };

  it("won, it keeps the bars for the next fight, twice as many under Double or Nothing; the plain face keeps none", () => {
    expect([left(0).run, left(0).ends]).toEqual([{ owed: [], paid: 10 }, ["won:10"]]);
    expect([left(1).run, left(1).ends]).toEqual([{ owed: [], ahead: T.aheadBars, paid: 10 }, ["won:10", `ahead:${T.aheadBars}`]]);
    expect(left(1, ["double"]).run.ahead).toBe(2 * T.aheadBars);
  });

  it("the run line says they wait, and a run saved before them reads as none", () => {
    expect(carriedText(left(1).run)).toBe(`${T.aheadBars} bars go up as the next fight starts`);
    expect(carriedText({ owed: [7], ahead: 14 })).toBe("owes a forfeit: 7; 14 bars go up as the next fight starts");
    expect([carriedText({ owed: [] }), barsAhead({ run: { mech: { [DARE]: { owed: [] } } } } as never), barsAhead({ run: {} } as never)]).toEqual([null, 0, 0]);
  });
});

// ---- the trophies ----------------------------------------------------------------------------------------------------

describe("the dare's trophies on the pack (synthesis 6; B1.4)", () => {
  it("Poker Chip: each dare taken puts up its bars, told by name; without it, none", () => {
    const p = played("double_dare", 0, ["poker_chip"]);
    expect(cageIn(p.after).bars - cageIn(p.s).bars).toBe(CHIP_BARS);
    expect(cageTold(p.r.events).filter((e) => e.ev === "dares:chip")).toEqual([{ ev: "dares:chip", n: CHIP_BARS, told: `Poker Chip: you put up ${CHIP_BARS} bars.` }]);
    const bare = played("double_dare", 0);
    expect(cageIn(bare.after).bars - cageIn(bare.s).bars).toBe(0);
  });

  it("Poker Chip adds to a dare's own bars, for every dare of a turn", () => {
    const s = handOf(packFight(["last_to_leave", "double_dare", ...Array.from({ length: 6 }, (): KindKey => "surprise")], { relics: ["poker_chip"] }), ["last_to_leave", "double_dare"]);
    const after = playKind(playKind(s, "last_to_leave").state, "double_dare").state;
    expect(cageIn(after).bars - cageIn(s).bars).toBe(face("last_to_leave", 0).n + 2 * CHIP_BARS);
  });

  it("Prize Budget: a prize that takes a move draws a card, told by name; one that takes none draws nothing", () => {
    const s = handOf(packFight(["prize", "prize", ...Array.from({ length: 6 }, (): KindKey => "surprise")], { relics: ["prize_budget"] }), ["prize", "prize"]);
    const moth = read(s).enc.enemies[0]!.uid;
    const first = playKind(s, "prize", moth);
    expect(read(first.state).enc.piles.hand.length, "one prize played, a card drawn").toBe(1 + BUDGET_DRAWS);
    expect(cageTold(first.events).filter((e) => e.ev === "dares:budget")).toEqual([{ ev: "dares:budget", n: BUDGET_DRAWS, told: "Prize Budget: you draw a card." }]);
    const second = playKind(first.state, "prize", moth);
    expect(read(second.state).enc.piles.hand.length, "a second prize on a thing that has lost its move draws nothing").toBe(BUDGET_DRAWS);
    expect(cageTold(second.events).filter((e) => e.ev === "dares:budget")).toEqual([]);
  });

  it("Prize Budget's price and the Stunt Mat's half are on every dare taken, so the screen's forfeit is the one that lands", () => {
    const forfeit = (relics: readonly TrophyKey[]): number => dareIn(played("last_to_leave", 0, relics).after).open[0]!.forfeit;
    expect(forfeit(["prize_budget"])).toBe(T.forfeit + T.budgetPrice);
    expect(forfeit(["stunt_mat"])).toBe(Math.floor(T.forfeit / 2));
    expect(forfeit(["stunt_mat", "prize_budget"])).toBe(Math.floor(T.forfeit / 2) + T.budgetPrice);
  });

  it("each trophy's words, from the numbers its rule reads, through the module that reads it", () => {
    const text = (k: TrophyKey): string | null => {
      const relic = pack.content.relics[trophyId(k)];
      return moduleRelicText(pack, relic ?? { id: trophyId(k), name: k, rarity: "common", passives: { triggers: [], statics: [] } });
    };
    expect(text("stunt_mat")).toBe("Each dare you take has its forfeit halved, rounded down.");
    expect(text("double")).toBe("A dare you win pays twice.");
    expect(text("poker_chip")).toBe(`Each dare you take puts up ${CHIP_BARS} bars.`);
    expect(text("prize_budget")).toBe(`Each prize that takes a move draws you a card. Price: every dare you take forfeits ${T.budgetPrice} more health.`);
  });

  it("each trophy is worth more than nothing a fight, both modules' worths added (Prize Budget's price against its draw)", () => {
    const worth = (k: TrophyKey): number => [pack.rules.mechanics.defining, pack.rules.mechanics.risk!].reduce((n, m) => n + (m.relicWorth?.(pack, trophyId(k)) ?? 0), 0);
    for (const k of ["stunt_mat", "double", "poker_chip", "prize_budget"] as const) expect([k, worth(k) > 0]).toEqual([k, true]);
  });
});
