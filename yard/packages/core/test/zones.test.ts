// Zones: drawing, shuffling, discarding and the hand cap (rules 8, 14, 16,
// 18-20, 25, 63, 88-89, 95, 144). Unit: drink, scry and pairs (U4).
//
// The collaborators other units fill (rng, triggers, interpreter) are faked
// here, so these tests run on hand-built states whatever state those units
// are in. The fakes follow the documented contracts: a forced shuffle order
// is honoured, triggers push frames (relics, then Habits), and drive runs the
// stack top first.

import { freshTurnState } from "../src/index.ts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CardDef, Content, EncSim, Frame, GameEvent, GameState, Keyword, RelicDef, RngKey, Symbols, Effect, CardUid, Choice, EffectSource, Passives } from "../src/index.ts";
import { caseId, cardId, relicId, seed, stepKey } from "../src/ids.ts";
import { encounterKey } from "../src/rng-keys.ts";
import { noStatuses } from "../src/statuses.ts";
import { createCard, gainPlace } from "../src/engine/lookup.ts";
import {
  discardHandAtEndOfTurn,
  drawCards,
  formDrawPile,
  removeFromHand,
  shuffleDiscardIntoDraw,
  shuffleIn,
  toDiscard,
  toDrawTop,
  toHandOrDiscard,
  zoneOf,
} from "../src/engine/zones.ts";
import { makePaired } from "../src/engine/pairs.ts";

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
  staticsOf: () => [],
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
  { id: cardId("bruise"), name: "Bruise", rarity: "special", type: "junk", leaves: "encounter" },
  {
    id: cardId("master_plan"), name: "Master Plan", rarity: "rare", archetype: "fixer", type: "habit", symbols: ["key", "key"],
    base: { cost: 2, keywords: [], effect: [], passives: { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] } },
    upgraded: { cost: 1, keywords: [], effect: [], passives: { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] } },
  },
];

const RELICS: RelicDef[] = [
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
  const es: EncSim = { game: { content: CONTENT, rules: { mechanics: { defining: { hooks: {} } } } as never }, state, log, enc: state.screen.enc, run: state.run, stack: [] };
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

describe("forming the draw pile (rule 95)", () => {
  it("rule 95: the whole deck forms the draw pile by shuffle 1, in the stated order, with an empty window", () => {
    const b = build(CELLAR_DECK);
    const order = ["JabA", "DuckA", "RoughUp", "Snoop", "Shot", "DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"];
    force(b, 1, order);
    formDrawPile(b.es);
    expect(fake.shuffleKeys).toEqual(["shuffle/cellar/1"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(order);
    expect(b.es.enc.piles.window).toEqual([]);
    expect(b.es.enc.shuffles).toBe(1);
    expect(b.events).toEqual([{ e: "shuffled", from: "deck", order: order.map(b.u) }]);
  });
});

describe("drawing (rules 14, 18-20, 88)", () => {
  it("rule 14: each drawn card goes to the right end of the hand, in draw order", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["DuckB"]);
    put(b, "unseen", ["JabA", "Snoop", "Shot"]);
    expect(drawCards(b.es, 2)).toBe(2);
    expect(hand(b)).toEqual(["DuckB", "JabA", "Snoop"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Shot"]);
    expect(b.events.filter((e) => e.e === "cardMoved")).toEqual([
      { e: "cardMoved", card: b.u("JabA"), from: "unseen", to: "hand", index: 1 },
      { e: "cardMoved", card: b.u("Snoop"), from: "unseen", to: "hand", index: 2 },
    ]);
  });

  it("rule 88 (order): the front of the window is drawn before any unseen card", () => {
    const b = build(CELLAR_DECK);
    put(b, "window", ["CaseFile", "JabB"]);
    put(b, "unseen", ["Gumshoe", "SweetTalk"]);
    drawCards(b.es, 3);
    expect(hand(b)).toEqual(["CaseFile", "JabB", "Gumshoe"]);
    expect(b.es.enc.piles.window).toEqual([]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["SweetTalk"]);
    expect(b.events.filter((e) => e.e === "cardMoved").map((e) => (e.e === "cardMoved" ? e.from : ""))).toEqual(["window", "window", "unseen"]);
  });

  it("rule 18: a card drawn into a full hand stays on top of the draw pile and ends that draw", () => {
    const b = build({ ...CELLAR_DECK, X1: "jab", X2: "duck" });
    putHand(b, ["JabA", "JabB", "DuckA", "DuckB", "RoughUp", "Snoop", "Shot", "CaseFile"]);
    put(b, "window", ["Gumshoe"]);
    put(b, "unseen", ["SweetTalk", "X1", "X2"]);
    expect(drawCards(b.es, 5)).toBe(2);
    expect(b.es.enc.piles.hand).toHaveLength(10);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["X1", "X2"]);
    expect(b.events.at(-1)).toEqual({ e: "handFull" });
    // The draw ended: a later draw into the still-full hand draws nothing either.
    expect(drawCards(b.es, 1)).toBe(0);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["X1", "X2"]);
  });

  it("rule 18 before rule 19: a full hand with an empty draw pile draws nothing and does not shuffle", () => {
    const b = build({ ...CELLAR_DECK, X1: "jab" });
    putHand(b, ["JabA", "JabB", "DuckA", "DuckB", "RoughUp", "Snoop", "Shot", "CaseFile", "Gumshoe", "SweetTalk"]);
    put(b, "discard", ["X1"]);
    expect(drawCards(b.es, 1)).toBe(0);
    expect(fake.shuffleKeys).toEqual([]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["X1"]);
  });

  it("rule 19 (order): the draw pile is used up first, then the discard pile is shuffled in with the next shuffle key (the cellar's turn 3)", () => {
    const b = build(CELLAR_DECK);
    b.es.enc.shuffles = 2;
    put(b, "unseen", ["Snoop", "JabA", "RoughUp"]);
    put(b, "discard", ["CaseFile", "JabB", "DuckA", "SweetTalk", "Shot", "Gumshoe", "DuckB"]);
    const order = ["SweetTalk", "DuckB", "CaseFile", "Gumshoe", "JabB", "Shot", "DuckA"];
    force(b, 3, order);
    expect(drawCards(b.es, 5)).toBe(5);
    expect(hand(b)).toEqual(["Snoop", "JabA", "RoughUp", "SweetTalk", "DuckB"]);
    expect(fake.shuffleKeys).toEqual(["shuffle/cellar/3"]);
    expect(b.es.enc.shuffles).toBe(3);
    expect(b.es.enc.piles.discard).toEqual([]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["CaseFile", "Gumshoe", "JabB", "Shot", "DuckA"]);
    // The shuffle happens after the third card, not before the draw.
    const kinds = b.events.filter((e) => e.e === "cardMoved" || e.e === "shuffled").map((e) => e.e);
    expect(kinds).toEqual(["cardMoved", "cardMoved", "cardMoved", "shuffled", "cardMoved", "cardMoved"]);
    // Rule 91 on the way: Rough Up shares boot with Jab A.
    expect(paired(b)).toEqual(["JabA", "RoughUp"]);
  });

  it("rule 16 with rule 19: the card being played is not shuffled in (the cellar's Case File on turn 2)", () => {
    const b = build(CELLAR_DECK);
    b.es.enc.shuffles = 1;
    putHand(b, ["DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"]);
    put(b, "discard", ["JabA", "RoughUp", "Shot", "Snoop", "DuckA"]);
    removeFromHand(b.es, b.u("CaseFile"));
    expect(zoneOf(b.es.enc, b.u("CaseFile"))).toBe("resolving");
    // A forced order naming Case File would not be a permutation of the discard pile.
    force(b, 2, ["Shot", "DuckA", "Snoop", "JabA", "RoughUp"]);
    expect(drawCards(b.es, 2)).toBe(2);
    expect(hand(b)).toEqual(["DuckB", "JabB", "Gumshoe", "SweetTalk", "Shot", "DuckA"]);
    expect(paired(b)).toEqual(["SweetTalk", "Shot"]);
    expect(b.es.enc.piles.resolving).toBe(b.u("CaseFile"));
    toDiscard(b.es, b.u("CaseFile"));
    expect(names(b, b.es.enc.piles.discard)).toEqual(["CaseFile"]);
    expect(b.es.enc.piles.resolving).toBeNull();
  });

  it("rule 20: with the draw pile and the discard pile both empty, the rest of the draw is lost", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA", "DuckA"]);
    expect(drawCards(b.es, 5)).toBe(2);
    expect(hand(b)).toEqual(["JabA", "DuckA"]);
    expect(b.es.enc.shuffles).toBe(0);
    expect(fake.shuffleKeys).toEqual([]);
    expect(b.events.some((e) => e.e === "shuffled")).toBe(false);
  });

  it("rule 20: a draw from nothing at all draws nothing", () => {
    const b = build(CELLAR_DECK);
    expect(drawCards(b.es, 3)).toBe(0);
    expect(b.events).toEqual([]);
  });

  it("rules 19 and 90: shuffling refuses while unseen cards are left, and goes below a window", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA"]);
    put(b, "discard", ["DuckA"]);
    expect(() => shuffleDiscardIntoDraw(b.es)).toThrow(/unseen cards are left/);
    put(b, "unseen", []);
    put(b, "window", ["JabA"]);
    shuffleDiscardIntoDraw(b.es);
    expect([names(b, b.es.enc.piles.window), names(b, b.es.enc.piles.unseen), b.es.enc.piles.discard]).toEqual([["JabA"], ["DuckA"], []]);
  });

  it("a module's shuffle sends the discard pile into what is left of the draw pile, below a window, and does nothing with none to send", () => {
    const b = build(CELLAR_DECK);
    put(b, "window", ["Snoop"]);
    put(b, "unseen", ["JabA"]);
    expect([shuffleIn(b.es), b.es.enc.shuffles, names(b, b.es.enc.piles.unseen)]).toEqual([0, 0, ["JabA"]]);
    put(b, "discard", ["DuckA", "RoughUp"]);
    expect([shuffleIn(b.es), b.es.enc.shuffles, b.es.enc.piles.discard]).toEqual([2, 1, []]);
    expect(names(b, b.es.enc.piles.window)).toEqual(["Snoop"]);
    expect(names(b, b.es.enc.piles.unseen).sort()).toEqual(["DuckA", "JabA", "RoughUp"]);
  });

  it("what a module puts in the discard pile as it is about to be shuffled goes in with it (`hooks.shuffling`); with no discard pile it is not asked", () => {
    const b = build(CELLAR_DECK);
    let asked = 0;
    const shuffling = (es: EncSim): void => {
      asked += 1;
      toDiscard(es, b.u("Snoop"));
    };
    const { game } = b.es;
    const es = { ...b.es, enc: { ...b.es.enc, mech: { pan: {} } }, game: { ...game, rules: { ...game.rules, mechanics: { defining: { id: "pan", role: "defining", hooks: { shuffling } } } } } } as unknown as EncSim;
    expect([shuffleIn(es), asked]).toEqual([0, 0]);
    es.enc.piles.discard = [b.u("DuckA")];
    expect([shuffleIn(es), asked, es.enc.piles.discard]).toEqual([2, 1, []]);
    expect(names(b, es.enc.piles.unseen).sort()).toEqual(["DuckA", "Snoop"]);
  });

  it("hooks (order): each drawn card's pair check runs before its cardDrawn hook, and its triggers finish before the next card is drawn", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["JabA"]);
    put(b, "unseen", ["RoughUp", "Snoop"]);
    drawCards(b.es, 2);
    const r = b.u("RoughUp");
    const s = b.u("Snoop");
    expect(fake.hooks).toEqual([`cardDrawnPaired:${r}`, `cardDrawn:${r}`, `cardDrawn:${s}`]);
    // Nothing is left on the running stack: the draw ran its own triggers.
    expect(b.es.stack).toEqual([]);
  });
});

describe("moving cards (rules 8, 16, 25, 63, 89, 144)", () => {
  it("rule 16: a played card leaves the hand at once and waits in resolving", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["JabA", "Snoop"]);
    removeFromHand(b.es, b.u("JabA"));
    expect(hand(b)).toEqual(["Snoop"]);
    expect(b.es.enc.piles.resolving).toBe(b.u("JabA"));
    expect(b.events).toEqual([{ e: "cardMoved", card: b.u("JabA"), from: "hand", to: "resolving", index: 0 }]);
    expect(() => removeFromHand(b.es, b.u("JabA"))).toThrow(/not in the hand/);
  });

  it("rule 25: a spent card goes from the hand to the end of the discard pile", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["Shot", "Snoop"]);
    put(b, "discard", ["JabA"]);
    toDiscard(b.es, b.u("Snoop"));
    expect(names(b, b.es.enc.piles.discard)).toEqual(["JabA", "Snoop"]);
    expect(b.events).toEqual([{ e: "cardMoved", card: b.u("Snoop"), from: "hand", to: "discard", index: 1 }]);
  });

  it("rule 89: a card put on top of the draw pile joins the front of the window and is drawn first", () => {
    const b = build(CELLAR_DECK);
    put(b, "window", ["CaseFile"]);
    put(b, "unseen", ["JabB"]);
    put(b, "discard", ["DuckA"]);
    toDrawTop(b.es, b.u("DuckA"));
    expect(names(b, b.es.enc.piles.window)).toEqual(["DuckA", "CaseFile"]);
    expect(b.events).toEqual([{ e: "cardMoved", card: b.u("DuckA"), from: "discard", to: "window", index: 0 }]);
    drawCards(b.es, 1);
    expect(hand(b)).toEqual(["DuckA"]);
  });

  it("rule 63: a new Junk card goes to the discard pile or the top of the draw pile", () => {
    const b = build(CELLAR_DECK);
    put(b, "window", ["JabA"]);
    put(b, "discard", ["DuckA"]);
    const one = createCard(b.es.run, cardId("bruise"), 0, "encounter", gainPlace(b.es.state));
    const two = createCard(b.es.run, cardId("bruise"), 0, "encounter", gainPlace(b.es.state));
    expect(zoneOf(b.es.enc, one)).toBe("deck");
    toDiscard(b.es, one);
    toDrawTop(b.es, two);
    expect(b.es.enc.piles.discard).toEqual([b.u("DuckA"), one]);
    expect(b.es.enc.piles.window).toEqual([two, b.u("JabA")]);
    expect(b.events).toEqual([
      { e: "cardMoved", card: one, from: "deck", to: "discard", index: 1 },
      { e: "cardMoved", card: two, from: "deck", to: "window", index: 0 },
    ]);
  });

  it("rule 144: an added card goes to the right end of the hand unpaired, or to the discard pile when the hand is full", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["JabA"]);
    const jab = createCard(b.es.run, cardId("jab"), 0, "encounter", gainPlace(b.es.state));
    toHandOrDiscard(b.es, jab);
    // It shares boot with Jab A, but rule 91 pairs only drawn cards.
    expect(b.es.enc.piles.hand).toEqual([{ uid: b.u("JabA"), paired: false }, { uid: jab, paired: false }]);
    putHand(b, ["JabA", "JabB", "DuckA", "DuckB", "RoughUp", "Snoop", "Shot", "CaseFile", "Gumshoe", "SweetTalk"]);
    const extra = createCard(b.es.run, cardId("jab"), 0, "encounter", gainPlace(b.es.state));
    toHandOrDiscard(b.es, extra);
    expect(b.es.enc.piles.hand).toHaveLength(10);
    expect(b.es.enc.piles.discard).toEqual([extra]);
    // A card a module puts back where it stood goes there; past the end is the end.
    putHand(b, ["JabA", "DuckA"]);
    put(b, "discard", ["Shot", "Snoop"]);
    toHandOrDiscard(b.es, b.u("Shot"), 1);
    toHandOrDiscard(b.es, b.u("Snoop"), 9);
    expect(b.es.enc.piles.hand.map((h) => h.uid)).toEqual([b.u("JabA"), b.u("Shot"), b.u("DuckA"), b.u("Snoop")]);
  });

  it("rule 8: at the end of the turn the hand is discarded left to right, except Pocket cards, which keep their place and Paired (rule 93)", () => {
    const b = build({ ...CELLAR_DECK, Ace: "ace", Junk: "bruise" });
    b.es.enc.piles.hand = [
      { uid: b.u("Shot"), paired: true },
      { uid: b.u("Ace"), paired: true },
      { uid: b.u("Junk"), paired: false },
      { uid: b.u("DuckA"), paired: false },
    ];
    put(b, "discard", ["JabA"]);
    discardHandAtEndOfTurn(b.es);
    expect(b.es.enc.piles.hand).toEqual([{ uid: b.u("Ace"), paired: true }]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["JabA", "Shot", "Junk", "DuckA"]);
  });

  it("rule 8 with rule 91: next turn's first drawn card goes right of the Pocket card and pairs with it", () => {
    const b = build({ ...CELLAR_DECK, Ace: "ace" });
    putHand(b, ["Ace", "JabA"]);
    discardHandAtEndOfTurn(b.es);
    put(b, "unseen", ["Shot", "DuckA"]);
    drawCards(b.es, 2);
    expect(hand(b)).toEqual(["Ace", "Shot", "DuckA"]);
    expect(paired(b)).toEqual(["Ace", "Shot"]);
  });

  it("zoneOf names every zone, the scried card included", () => {
    const b = build({ ...CELLAR_DECK, Ace: "ace", Plan: "master_plan" });
    put(b, "window", ["JabA"]);
    put(b, "unseen", ["JabB"]);
    putHand(b, ["DuckA"]);
    put(b, "discard", ["DuckB"]);
    b.es.enc.piles.exhausted = [b.u("RoughUp")];
    b.es.enc.piles.habits = [b.u("Plan")];
    b.es.enc.piles.resolving = b.u("Snoop");
    b.es.enc.pending = { choice: { choice: "scryPlace", revealed: [b.u("Shot")], shuffledAt: null }, stack: [] };
    const zones = ["JabA", "JabB", "DuckA", "DuckB", "RoughUp", "Plan", "Snoop", "Shot", "Ace"].map((l) => zoneOf(b.es.enc, b.u(l)));
    expect(zones).toEqual(["window", "unseen", "hand", "discard", "exhausted", "habits", "resolving", "revealed", "deck"]);
    expect(() => toDiscard(b.es, b.u("Shot"))).toThrow(/scry/);
  });
});
