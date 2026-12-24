// Pairs (rules 91-94), Matchbook and Master Plan. Unit: drink, scry and pairs (U4).
//
// Rule 94 ("Paired:" text reads the card's Paired as it left the hand) is the
// interpreter's `paired` condition (U2); here it is checked that Paired is
// kept on the hand card until it leaves. Collaborators other units fill are
// faked as in zones.test.ts.

import { freshTurnState } from "../src/index.ts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CardDef, Content, EncSim, Frame, GameEvent, GameState, Keyword, RelicDef, RngKey, Symbols, Effect, CardUid, Choice, EffectSource, Passives } from "../src/index.ts";
import { caseId, cardId, relicId, seed, stepKey } from "../src/ids.ts";
import { encounterKey } from "../src/rng-keys.ts";
import { noStatuses } from "../src/statuses.ts";
import { createCard } from "../src/engine/lookup.ts";
import { drawCards, removeFromHand, toDiscard, toDrawTop } from "../src/engine/zones.ts";
import { checkPairOnDraw, makePaired, sharesSymbol } from "../src/engine/pairs.ts";

const fake = vi.hoisted(() => {
  const real: { makePaired: ((es: EncSim, uid: CardUid) => void) | null } = { makePaired: null };
  const shuffleKeys: string[] = [];
  const hooks: string[] = [];

  function passives(es: EncSim): { source: EffectSource; p: Passives }[] {
    const out: { source: EffectSource; p: Passives }[] = [];
    for (const relic of es.run.relics) out.push({ source: { src: "relic", relic }, p: es.game.content.relics[relic]!.passives });
    for (const uid of es.enc.piles.habits) {
      const inst = es.run.deck[uid]!;
      const def = es.game.content.cards[inst.card]!;
      if (def.type === "habit") out.push({ source: { src: "habit", card: uid }, p: (inst.tier > 0 ? def.upgraded : def.base).passives });
    }
    return out;
  }

  return {
    real,
    shuffleKeys,
    hooks,
    rollShuffle(run: GameState["run"], key: RngKey, uids: readonly CardUid[]): CardUid[] {
      shuffleKeys.push(key);
      const forced = run.forced[key];
      if (forced === undefined) return [...uids].reverse();
      if (forced.forced !== "order") throw new Error("not an order");
      const want = [...uids].sort((a, b) => a - b).join();
      if ([...forced.uids].sort((a, b) => a - b).join() !== want) throw new Error(`forced order for ${key} is not a permutation`);
      return [...forced.uids];
    },
    fireHook(es: EncSim, event: { on: string; card?: CardUid }): void {
      hooks.push(`${event.on}:${event.card ?? ""}`);
      const frames: Frame[] = [];
      for (const { source, p } of passives(es)) {
        for (const t of p.triggers) {
          if (t.on !== event.on) continue;
          const subject = event.card === undefined ? null : ({ subj: "card", uid: event.card } as const);
          frames.push({ effect: t.effect, next: 0, ctx: { source, target: null, subject, paired: false }, done: null });
        }
      }
      for (let i = frames.length - 1; i >= 0; i--) es.stack.push(frames[i]!);
    },
    effectiveSymbols(es: EncSim, uid: CardUid): string[] {
      const def = es.game.content.cards[es.run.deck[uid]!.card]!;
      if (def.type === "junk") return [];
      const wild = passives(es).flatMap((x) => x.p.statics).flatMap((m) => (m.mod === "symbolIsWild" ? [m.symbol] : []));
      return def.symbols.map((s) => (s !== "wild" && wild.includes(s) ? "wild" : s));
    },
    staticTotal(es: EncSim, kind: string): number {
      let n = 0;
      for (const m of passives(es).flatMap((x) => x.p.statics)) if (m.mod === kind && "n" in m) n += m.n;
      return n;
    },
    drive(es: EncSim): void {
      while (es.stack.length > 0 && es.enc.pending === null) {
        const top = es.stack[es.stack.length - 1]!;
        const op = top.effect[top.next];
        if (op === undefined) {
          es.stack.pop();
          continue;
        }
        top.next += 1;
        if (op.op === "block" && typeof op.amount === "number") {
          es.enc.player.block += op.amount;
          es.log.emit({ e: "block", unit: { unit: "player" }, delta: op.amount, after: es.enc.player.block });
        } else if (op.op === "setPaired" && top.ctx.subject?.subj === "card") {
          real.makePaired!(es, top.ctx.subject.uid);
        } else throw new Error(`fake drive: ${op.op}`);
      }
    },
    pause(es: EncSim, choice: Choice): void {
      es.enc.pending = { choice, stack: es.stack.splice(0) };
    },
  };
});

vi.mock("../src/rng.ts", () => ({ rollShuffle: fake.rollShuffle }));
vi.mock("../src/engine/triggers.ts", () => ({
  fireHook: fake.fireHook,
  effectiveSymbols: fake.effectiveSymbols,
  staticTotal: fake.staticTotal,
}));
vi.mock("../src/engine/interpreter.ts", () => ({ drive: fake.drive, pause: fake.pause }));

fake.real.makePaired = makePaired;

// ---------------------------------------------------------------------------
// A small hand-built game: section 6.1's starters plus the few cards these rules need.

function card(id: string, symbols: Symbols, keywords: Keyword[] = [], effect: Effect = []): CardDef {
  const face = { cost: 0, keywords, effect };
  return { id: cardId(id), name: id, rarity: "common", archetype: "neutral", type: "skill", symbols, base: face, upgraded: face };
}

const CARDS: CardDef[] = [
  card("jab", ["boot"]),
  card("duck", ["key"]),
  card("rough_up", ["boot"]),
  card("snoop", ["lens"]),
  card("shot", ["lips"]),
  card("case_file", ["book", "lens"]),
  card("gumshoe", ["lens", "key"]),
  card("sweet_talk", ["lips"]),
  card("ace", ["key", "lips"], ["pocket"]),
  card("gin", ["wild"]),
  card("cross_reference", ["book", "lens", "key"]),
  { id: cardId("bruise"), name: "Bruise", rarity: "special", type: "junk", leaves: "encounter" },
  {
    id: cardId("master_plan"), name: "Master Plan", rarity: "rare", archetype: "fixer", type: "habit", symbols: ["key", "key"],
    base: { cost: 2, keywords: [], effect: [], passives: { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] } },
    upgraded: { cost: 1, keywords: [], effect: [], passives: { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] } },
  },
];

const RELICS: RelicDef[] = [
  { id: relicId("little_black_book"), name: "Little Black Book", rarity: "rare", passives: { triggers: [], statics: [{ mod: "symbolIsWild", symbol: "book" }] } },
  { id: relicId("matchbook"), name: "Matchbook", rarity: "common", passives: { triggers: [{ on: "cardDrawnPaired", when: null, effect: [{ op: "block", amount: 2 }] }], statics: [] } },
];

const CONTENT = {
  name: "test",
  economy: { handCap: 10, drunkCap: 4 },
  tuning: { spendLimit: 2, draw: 5, hunch: { threshold: 4, wilds: 1, allFive: 2 }, floor: { minSpent: 2, wilds: 1 }, drunkCap: 10, missByDrunk: [0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000, 8000], deadByDrunk: [0, 0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000] },
  cards: Object.fromEntries(CARDS.map((c) => [c.id, c])),
  relics: Object.fromEntries(RELICS.map((r) => [r.id, r])),
  cases: {},
} as unknown as Content;

type Built = { es: EncSim; events: GameEvent[]; u: (label: string) => CardUid; label: (uid: CardUid) => string };

/** A deck of labelled cards ("JabA" -> jab), every card outside the piles until a test places it. */
function build(deck: Record<string, string>, relics: string[] = []): Built {
  const state: GameState = {
    schema: 13,
    contentHash: "test",
    run: {
      seed: seed(7), forced: {}, difficulty: "regular", coldOpen: caseId("cellar"), act: 1, day: 1, hp: 70, maxHp: 70, gold: 99,
      deck: {}, nextCardUid: 1, relics: relics.map(relicId), flags: [], leads: [], offered: [], closed: [], offDutyLeft: 4, actLog: { followed: 0, lastOffDuty: 0 },
      removals: 0, rarePity: -500, fenceVisits: 0, lastEncounter: null,
    },
    screen: {
      screen: "encounter",
      enc: {
        key: encounterKey(caseId("cellar"), null), caseId: caseId("cellar"), tier: "normal", soured: false, turn: 1, phase: "player", outcome: null,
        player: { energy: 3, block: 0, drunk: 0, statuses: noStatuses(), firstDrinkUsed: false },
        piles: { window: [], unseen: [], hand: [], discard: [], exhausted: [], habits: [], resolving: null },
        enemies: [], arrived: [], defeated: [], scene: { cursor: { taken: 0, lastPick: null, prevPick: null }, intent: null }, waves: [],
        progress: { beats: [], optional: null, meter: null, held: { symbols: [], wilds: 0 } }, stage: { augie: stepKey("none"), line: null }, swaps: [], turnState: freshTurnState(),
        encounterSpendDelta: 0, shuffles: 0, scried: 0, bonusRewards: [], delayed: [], pending: null,
      },
    },
  };
  const labels = new Map<string, CardUid>();
  for (const [label, id] of Object.entries(deck)) labels.set(label, createCard(state.run, cardId(id), 0, "run", "start"));
  const events: GameEvent[] = [];
  const log = { enabled: true, emit: (e: GameEvent) => void events.push(e), open() {}, close() {}, take: () => [] };
  if (state.screen.screen !== "encounter") throw new Error("unreachable");
  const es: EncSim = { game: { content: CONTENT, rules: {} as never }, state, log, enc: state.screen.enc, run: state.run, stack: [] };
  const u = (label: string): CardUid => {
    const uid = labels.get(label);
    if (uid === undefined) throw new Error(`no card ${label}`);
    return uid;
  };
  const label = (uid: CardUid): string => [...labels].find(([, v]) => v === uid)?.[0] ?? `#${uid}`;
  return { es, events, u, label };
}

const CELLAR_DECK = {
  JabA: "jab", JabB: "jab", DuckA: "duck", DuckB: "duck", RoughUp: "rough_up",
  Snoop: "snoop", Shot: "shot", CaseFile: "case_file", Gumshoe: "gumshoe", SweetTalk: "sweet_talk",
};

const hand = (b: Built) => b.es.enc.piles.hand.map((h) => b.label(h.uid));
const paired = (b: Built) => b.es.enc.piles.hand.filter((h) => h.paired).map((h) => b.label(h.uid));
const names = (b: Built, uids: readonly CardUid[]) => uids.map(b.label);
const force = (b: Built, n: number, labels: string[]) => {
  (b.es.run.forced as Record<string, unknown>)[`shuffle/${b.es.enc.key}/${n}`] = { forced: "order", uids: labels.map(b.u) };
};
const put = (b: Built, zone: "window" | "unseen" | "discard", labels: string[]) => {
  b.es.enc.piles[zone] = labels.map(b.u);
};
const putHand = (b: Built, labels: string[]) => {
  b.es.enc.piles.hand = labels.map((l) => ({ uid: b.u(l), paired: false }));
};

beforeEach(() => {
  fake.shuffleKeys.length = 0;
  fake.hooks.length = 0;
});

// ---------------------------------------------------------------------------

describe("sharing a symbol (rule 92)", () => {
  it.each([
    ["one symbol in common", ["book", "lens"], ["lens", "key"], true],
    ["no symbol in common", ["boot"], ["lens", "key"], false],
    ["a wild shares with any card that has a symbol", ["wild"], ["book"], true],
    ["... from either side", ["lips"], ["wild"], true],
    ["two wilds share", ["wild"], ["wild"], true],
    ["a card with no symbols shares none, even with a wild", [], ["wild"], false],
    ["... from either side", ["wild"], [], false],
    ["two cards with no symbols share none", [], [], false],
  ] as const)("rule 92: %s", (_name, a, b, expected) => {
    expect(sharesSymbol(a, b)).toBe(expected);
  });
});

describe("pairs on draw (rules 91-93)", () => {
  it("rule 91: a drawn card that shares a symbol with the card just to its left makes both Paired, and the hook names the drawn card", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["Snoop", "JabA"]);
    put(b, "unseen", ["RoughUp"]);
    drawCards(b.es, 1);
    expect(paired(b)).toEqual(["JabA", "RoughUp"]);
    expect(b.events.filter((e) => e.e === "paired")).toEqual([{ e: "paired", cards: [b.u("JabA"), b.u("RoughUp")] }]);
    expect(fake.hooks).toEqual([`cardDrawnPaired:${b.u("RoughUp")}`, `cardDrawn:${b.u("RoughUp")}`]);
  });

  it("rule 91: only the card just to its left counts", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["JabA", "Snoop"]);
    put(b, "unseen", ["RoughUp"]);
    drawCards(b.es, 1);
    expect(paired(b)).toEqual([]);
    expect(fake.hooks).toEqual([`cardDrawn:${b.u("RoughUp")}`]);
  });

  it("rule 91: the first card into an empty hand has no neighbour and is not Paired", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA"]);
    drawCards(b.es, 1);
    expect(paired(b)).toEqual([]);
    const b2 = build(CELLAR_DECK);
    putHand(b2, ["JabA"]);
    checkPairOnDraw(b2.es, 0);
    expect(paired(b2)).toEqual([]);
  });

  it("rule 91: a run of matching draws pairs each card with the one before it", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["JabA"]);
    put(b, "unseen", ["RoughUp", "JabB", "Shot"]);
    drawCards(b.es, 3);
    expect(paired(b)).toEqual(["JabA", "RoughUp", "JabB"]);
    expect(b.events.filter((e) => e.e === "paired")).toHaveLength(2);
  });

  it("rule 92: a wild card pairs with a neighbour that has symbols, and never with a Junk card", () => {
    const b = build({ ...CELLAR_DECK, Gin: "gin", Gin2: "gin", Junk: "bruise" });
    putHand(b, ["DuckA"]);
    put(b, "unseen", ["Gin", "Junk", "Gin2"]);
    drawCards(b.es, 3);
    expect(hand(b)).toEqual(["DuckA", "Gin", "Junk", "Gin2"]);
    expect(paired(b)).toEqual(["DuckA", "Gin"]);
  });

  it("Little Black Book (DESIGN 5.3): book is wild for pairs, so a book card pairs with any card that has a symbol", () => {
    const without = build(CELLAR_DECK);
    putHand(without, ["Shot"]);
    put(without, "unseen", ["CaseFile"]);
    drawCards(without.es, 1);
    expect(paired(without)).toEqual([]);

    const withBook = build(CELLAR_DECK, ["little_black_book"]);
    putHand(withBook, ["Shot"]);
    put(withBook, "unseen", ["CaseFile"]);
    drawCards(withBook.es, 1);
    expect(paired(withBook)).toEqual(["Shot", "CaseFile"]);
  });

  it("rule 93: a card stays Paired when its neighbour is played or spent", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["Snoop", "JabA"]);
    put(b, "unseen", ["RoughUp", "Shot"]);
    drawCards(b.es, 1);
    removeFromHand(b.es, b.u("JabA"));
    expect(paired(b)).toEqual(["RoughUp"]);
    // A card drawn now pairs by its new left neighbour, Rough Up, by symbols, not by Paired.
    drawCards(b.es, 1);
    expect(hand(b)).toEqual(["Snoop", "RoughUp", "Shot"]);
    expect(paired(b)).toEqual(["RoughUp"]);
  });

  it("rule 93: Paired ends when the card leaves the hand", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["JabA"]);
    put(b, "unseen", ["RoughUp"]);
    drawCards(b.es, 1);
    toDrawTop(b.es, b.u("JabA"));
    toDiscard(b.es, b.u("RoughUp"));
    putHand(b, ["Snoop"]);
    drawCards(b.es, 1);
    expect(b.es.enc.piles.hand).toEqual([{ uid: b.u("Snoop"), paired: false }, { uid: b.u("JabA"), paired: false }]);
  });
});

describe("Matchbook and Master Plan (DESIGN 2.3 cardDrawn, 5.2)", () => {
  it("Matchbook (DESIGN 5.2): a pair formed by a draw gains 2 Block once, for the drawn card, not for its neighbour", () => {
    const b = build(CELLAR_DECK, ["matchbook"]);
    putHand(b, ["JabA"]);
    put(b, "unseen", ["RoughUp"]);
    drawCards(b.es, 1);
    expect(b.es.enc.player.block).toBe(2);
  });

  it("Master Plan with Matchbook (order): every drawn card is Paired and gains 2 Block once, each card's triggers finishing before the next draw", () => {
    const b = build({ ...CELLAR_DECK, Plan: "master_plan" }, ["matchbook"]);
    b.es.enc.piles.habits = [b.u("Plan")];
    put(b, "unseen", ["JabA", "RoughUp", "Snoop"]);
    expect(drawCards(b.es, 3)).toBe(3);
    expect(paired(b)).toEqual(["JabA", "RoughUp", "Snoop"]);
    // Jab A: Master Plan pairs it (+2). Rough Up: rule 91 pairs it with Jab A (+2), and Master Plan
    // finds it already Paired. Snoop: Master Plan (+2). Had Jab A's Master Plan trigger waited for
    // the whole draw, Rough Up would have paired Jab A first and Jab A would have gained nothing.
    expect(b.es.enc.player.block).toBe(6);
    const [j, r, s] = [b.u("JabA"), b.u("RoughUp"), b.u("Snoop")];
    expect(fake.hooks).toEqual([
      `cardDrawn:${j}`, `cardDrawnPaired:${j}`,
      `cardDrawnPaired:${r}`, `cardDrawn:${r}`,
      `cardDrawn:${s}`, `cardDrawnPaired:${s}`,
    ]);
    expect(b.es.stack).toEqual([]);
  });

  it("makePaired: pairs a card in hand once, firing cardDrawnPaired only when it was not Paired, and ignores a card not in hand", () => {
    const b = build(CELLAR_DECK, ["matchbook"]);
    putHand(b, ["JabA"]);
    makePaired(b.es, b.u("JabA"));
    makePaired(b.es, b.u("JabA"));
    makePaired(b.es, b.u("Snoop"));
    expect(paired(b)).toEqual(["JabA"]);
    expect(fake.hooks).toEqual([`cardDrawnPaired:${b.u("JabA")}`]);
    expect(b.events).toEqual([{ e: "paired", cards: [b.u("JabA")] }]);
  });
});
