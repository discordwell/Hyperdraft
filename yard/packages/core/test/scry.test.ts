// Scry and the window (rules 85-90). Unit: drink, scry and pairs (U4). A scry shows every card at once and takes
// one answer (2026-12-06, BRIEF 5.12).
//
// Collaborators other units fill are faked as in zones.test.ts. The fake
// interpreter runs `scry` and `draw` operations through the real beginScry and
// drawCards, and pauses the way interpreter.pause documents: the running stack
// moves into `enc.pending`.

import { freshTurnState } from "../src/index.ts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CardDef, Content, EncSim, Frame, GameEvent, GameState, Keyword, RelicDef, RngKey, Symbols, Effect, CardUid, Choice, EffectSource, Passives } from "../src/index.ts";
import { caseId, cardId, relicId, seed, stepKey } from "../src/ids.ts";
import { encounterKey } from "../src/rng-keys.ts";
import { noStatuses } from "../src/statuses.ts";
import { createCard } from "../src/engine/lookup.ts";
import { drawCards } from "../src/engine/zones.ts";
import { makePaired } from "../src/engine/pairs.ts";
import { beginScry, placeScried, scryAnswerProblem, scryMenu, scryShown } from "../src/engine/scry.ts";

const fake = vi.hoisted(() => {
  const real: {
    makePaired: ((es: EncSim, uid: CardUid) => void) | null;
    beginScry: ((es: EncSim, n: number) => void) | null;
    drawCards: ((es: EncSim, n: number) => number) | null;
  } = { makePaired: null, beginScry: null, drawCards: null };
  const drives: number[] = [];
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
    drives,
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
      drives.push(es.stack.length);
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
        } else if (op.op === "scry" && typeof op.n === "number") {
          real.beginScry!(es, op.n);
        } else if (op.op === "draw" && typeof op.n === "number") {
          real.drawCards!(es, op.n);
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
fake.real.beginScry = beginScry;
fake.real.drawCards = drawCards;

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
  card("snoop", ["lens"], [], [{ op: "scry", n: 3 }, { op: "draw", n: 1 }]),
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
  { id: relicId("pocket_loupe"), name: "Pocket Loupe", rarity: "common", passives: { triggers: [], statics: [{ mod: "scryBonus", n: 1 }] } },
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
  fake.drives.length = 0;
});

// ---------------------------------------------------------------------------

/** Runs an effect the way a played card's text runs: one frame, driven until it ends or pauses. */
function runEffect(b: Built, effect: Effect, by = "Snoop"): void {
  b.es.stack.push({ effect, next: 0, ctx: { source: { src: "card", card: b.u(by), attack: false }, target: null, subject: null, paired: false }, done: null });
  fake.drive(b.es);
}

/** The pending scry as labels: what it shows of the window, what it revealed, and where it shuffled. */
const choice = (b: Built) => {
  const p = b.es.enc.pending;
  return p === null || p.choice.choice !== "scryPlace" ? null : { window: names(b, b.es.enc.piles.window), revealed: names(b, p.choice.revealed), shuffledAt: p.choice.shuffledAt };
};
const answer = (b: Built, keep: string[]) => placeScried(b.es, keep.map(b.u));

describe("scry (rules 85-90)", () => {
  it("rule 86: scry reveals the next N unseen cards at once and waits for one answer that arranges them", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA", "DuckA", "RoughUp", "Snoop"]);
    runEffect(b, [{ op: "scry", n: 3 }], "Shot");
    expect(choice(b)).toEqual({ window: [], revealed: ["JabA", "DuckA", "RoughUp"], shuffledAt: null });
    expect(names(b, scryShown(b.es.enc))).toEqual(["JabA", "DuckA", "RoughUp"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Snoop"]);
    answer(b, ["DuckA", "RoughUp", "JabA"]);
    expect(choice(b)).toBeNull();
    expect(names(b, b.es.enc.piles.window)).toEqual(["DuckA", "RoughUp", "JabA"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Snoop"]);
    expect(b.events.filter((e) => e.e === "cardMoved")).toEqual([
      { e: "cardMoved", card: b.u("JabA"), from: "unseen", to: "revealed", index: 0 },
      { e: "cardMoved", card: b.u("DuckA"), from: "unseen", to: "revealed", index: 1 },
      { e: "cardMoved", card: b.u("RoughUp"), from: "unseen", to: "revealed", index: 2 },
      { e: "cardMoved", card: b.u("DuckA"), from: "revealed", to: "window", index: 0 },
      { e: "cardMoved", card: b.u("RoughUp"), from: "revealed", to: "window", index: 1 },
      { e: "cardMoved", card: b.u("JabA"), from: "revealed", to: "window", index: 2 },
    ]);
  });

  it("rule 86 then rule 88: the cellar's line B, Snoop shows Duck B, Case File, Jab B; two are discarded and Draw 1 takes Case File", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["JabA", "DuckA", "RoughUp", "Shot"]);
    b.es.enc.piles.resolving = b.u("Snoop");
    put(b, "unseen", ["DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"]);
    runEffect(b, [{ op: "scry", n: 3 }, { op: "draw", n: 1 }]);
    expect(choice(b)).toEqual({ window: [], revealed: ["DuckB", "CaseFile", "JabB"], shuffledAt: null });
    expect(b.es.stack).toEqual([]);
    // The draw has not happened yet: the effect waits for the answer.
    expect(hand(b)).toEqual(["JabA", "DuckA", "RoughUp", "Shot"]);
    answer(b, ["CaseFile"]);
    expect(choice(b)).toBeNull();
    expect(hand(b)).toEqual(["JabA", "DuckA", "RoughUp", "Shot", "CaseFile"]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["DuckB", "JabB"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Gumshoe", "SweetTalk"]);
    expect(b.es.enc.piles.window).toEqual([]);
    expect(b.es.stack).toEqual([]);
  });

  // 2026-12-06, BRIEF 5.12 (the owner): "if I, say, scry 3, take 2 of them, rearrange them, and put 1 into the
  // discard, and then I scry 3 again, then I should actually see 5 cards (with the default positioning of the 2 that
  // I've already placed). Then I see the next 3 and I can move them in between the first few."
  it("rule 87, the owner's example: scry 3, keep 2 rearranged, discard 1, scry 3 again shows 5 cards, the first 2 in their places", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA", "DuckA", "RoughUp", "Snoop", "Shot", "CaseFile", "Gumshoe"]);
    runEffect(b, [{ op: "scry", n: 3 }, { op: "scry", n: 3 }], "SweetTalk");
    answer(b, ["DuckA", "JabA"]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["RoughUp"]);
    // The second scry: the two kept cards in their places, then its three new ones; the discarded one is gone.
    expect(choice(b)).toEqual({ window: ["DuckA", "JabA"], revealed: ["Snoop", "Shot", "CaseFile"], shuffledAt: null });
    expect(names(b, scryShown(b.es.enc))).toEqual(["DuckA", "JabA", "Snoop", "Shot", "CaseFile"]);
    expect(scryAnswerProblem(b.es.enc, [b.u("RoughUp")])).toMatch(/not among the cards the scry shows/);
    // New cards go in between the first ones.
    answer(b, ["Snoop", "DuckA", "CaseFile", "JabA", "Shot"]);
    expect(names(b, b.es.enc.piles.window)).toEqual(["Snoop", "DuckA", "CaseFile", "JabA", "Shot"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Gumshoe"]);
  });

  it("rule 87: a later scry may reorder and discard cards an earlier scry kept", () => {
    const b = build(CELLAR_DECK);
    put(b, "window", ["JabA", "DuckA"]);
    put(b, "unseen", ["RoughUp", "Snoop"]);
    runEffect(b, [{ op: "scry", n: 1 }], "Gumshoe");
    expect(choice(b)).toEqual({ window: ["JabA", "DuckA"], revealed: ["RoughUp"], shuffledAt: null });
    answer(b, ["RoughUp", "JabA"]);
    expect(names(b, b.es.enc.piles.window)).toEqual(["RoughUp", "JabA"]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["DuckA"]);
    const moved = b.events.filter((e) => e.e === "cardMoved" && e.from !== "unseen");
    expect(moved).toEqual([
      { e: "cardMoved", card: b.u("DuckA"), from: "window", to: "discard", index: 0 },
      { e: "cardMoved", card: b.u("RoughUp"), from: "revealed", to: "window", index: 0 },
    ]);
  });

  it("rule 86: a discarded card is gone for good: the next scry does not show it", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA", "DuckA", "RoughUp"]);
    put(b, "discard", ["Shot"]);
    runEffect(b, [{ op: "scry", n: 1 }, { op: "scry", n: 1 }], "Gumshoe");
    answer(b, []);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["Shot", "JabA"]);
    expect(choice(b)).toEqual({ window: [], revealed: ["DuckA"], shuffledAt: null });
    expect(scryAnswerProblem(b.es.enc, [b.u("JabA")])).toMatch(/not among/);
    expect(() => answer(b, ["JabA"])).toThrow(/not among/);
  });

  it("rule 90: a scry larger than the unseen cards left shuffles the discard pile in below and reveals on, the window kept on top", () => {
    const b = build(CELLAR_DECK);
    put(b, "window", ["JabA"]);
    put(b, "unseen", ["DuckA"]);
    put(b, "discard", ["Snoop", "Shot", "CaseFile"]);
    force(b, 1, ["Shot", "CaseFile", "Snoop"]);
    runEffect(b, [{ op: "scry", n: 3 }], "Gumshoe");
    expect(fake.shuffleKeys).toEqual([`shuffle/${b.es.enc.key}/1`]);
    expect(b.es.enc.shuffles).toBe(1);
    expect(choice(b)).toEqual({ window: ["JabA"], revealed: ["DuckA", "Shot", "CaseFile"], shuffledAt: 1 });
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Snoop"]);
    expect(b.es.enc.piles.discard).toEqual([]);
    // What this scry discards goes to the discard pile after the shuffle, so it is not among the shuffled.
    answer(b, ["CaseFile", "JabA"]);
    expect(names(b, b.es.enc.piles.window)).toEqual(["CaseFile", "JabA"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Snoop"]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["DuckA", "Shot"]);
    const order = b.events.filter((e) => e.e === "cardMoved" || e.e === "shuffled").map((e) => (e.e === "shuffled" ? "shuffled" : `${b.label(e.card)}:${e.from}>${e.to}`));
    expect(order.slice(0, 4)).toEqual(["DuckA:unseen>revealed", "shuffled", "Shot:unseen>revealed", "CaseFile:unseen>revealed"]);
  });

  it("rule 90: the card being played is not shuffled in, and with nothing left anywhere the scry reveals what there is", () => {
    const b = build(CELLAR_DECK);
    b.es.enc.piles.resolving = b.u("Snoop");
    put(b, "unseen", ["DuckA"]);
    put(b, "discard", ["Shot"]);
    runEffect(b, [{ op: "scry", n: 4 }]);
    expect(choice(b)).toEqual({ window: [], revealed: ["DuckA", "Shot"], shuffledAt: 1 });
    expect(b.es.enc.piles.resolving).toBe(b.u("Snoop"));
    expect(fake.shuffleKeys).toHaveLength(1);
  });

  it("rule 86: a scry that finds no card anywhere still shows the window, to order or discard, and the effect goes on", () => {
    // Regression (scry look, defect 5, 2026-12-06): with a window and nothing to reveal, the scry did nothing at all.
    const b = build(CELLAR_DECK);
    put(b, "window", ["JabA", "DuckA"]);
    runEffect(b, [{ op: "scry", n: 3 }, { op: "draw", n: 1 }]);
    expect(choice(b)).toEqual({ window: ["JabA", "DuckA"], revealed: [], shuffledAt: null });
    expect(fake.shuffleKeys).toEqual([]);
    expect(scryMenu(b.es.enc)).toContainEqual([b.u("DuckA"), b.u("JabA")]);
    answer(b, ["DuckA"]);
    expect(hand(b)).toEqual(["DuckA"]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["JabA"]);
    expect(fake.hooks.filter((h) => h.startsWith("scried"))).toHaveLength(1);
  });

  // Rule 90 (teeth, 2026-12-07, carried across at the join): such a scry still counts as a scry, for "whenever you scry".
  it("rule 86: with no window and no card anywhere, a scry shows nothing, still counts as a scry, and the effect goes on", () => {
    const b = build(CELLAR_DECK);
    runEffect(b, [{ op: "scry", n: 3 }, { op: "draw", n: 1 }]);
    expect(b.es.enc.pending).toBeNull();
    expect(hand(b)).toEqual([]);
    expect(fake.hooks.filter((h) => h.startsWith("scried"))).toEqual(["scried:"]);
  });

  it("rule 90: a scry of 0 or less does nothing", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA"]);
    runEffect(b, [{ op: "scry", n: 0 }], "Gumshoe");
    expect(b.es.enc.pending).toBeNull();
  });

  it("Pocket Loupe: Whenever you scry, scry 1 more", () => {
    const b = build(CELLAR_DECK, ["pocket_loupe"]);
    put(b, "unseen", ["JabA", "DuckA", "RoughUp", "Snoop", "Shot"]);
    runEffect(b, [{ op: "scry", n: 3 }], "Gumshoe");
    expect(choice(b)?.revealed).toEqual(["JabA", "DuckA", "RoughUp", "Snoop"]);
    answer(b, []);
    expect(choice(b)).toBeNull();
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Shot"]);
  });

  it("the paused effect resumes once, with the frames that were below the scry, after `scried`", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA", "DuckA"]);
    b.es.stack.push({ effect: [{ op: "draw", n: 1 }], next: 0, ctx: { source: { src: "card", card: b.u("Shot"), attack: false }, target: null, subject: null, paired: false }, done: null });
    runEffect(b, [{ op: "scry", n: 1 }], "Gumshoe");
    expect(b.es.enc.pending?.stack).toHaveLength(2);
    fake.drives.length = 0;
    answer(b, ["JabA"]);
    expect(fake.drives).toEqual([2]);
    expect(fake.hooks).toContain("scried:");
    // The outer frame's draw ran after the scry: it took the card just put in the window.
    expect(hand(b)).toEqual(["JabA"]);
    expect(b.es.stack).toEqual([]);
  });

  it("scry answers: any order of any shown cards; the menu lists the cards as shown, each discarded alone, each moved to the front", () => {
    const b = build(CELLAR_DECK);
    expect(scryMenu(b.es.enc)).toEqual([]);
    expect(() => answer(b, [])).toThrow(/no scry/);
    put(b, "window", ["JabA", "DuckA"]);
    put(b, "unseen", ["RoughUp"]);
    runEffect(b, [{ op: "scry", n: 1 }], "Gumshoe");
    expect(scryMenu(b.es.enc).map((w) => names(b, w).join(","))).toEqual([
      "JabA,DuckA,RoughUp",
      "DuckA,RoughUp",
      "JabA,RoughUp",
      "JabA,DuckA",
      "DuckA,JabA,RoughUp",
      "RoughUp,JabA,DuckA",
    ]);
    expect(scryAnswerProblem(b.es.enc, [b.u("RoughUp"), b.u("DuckA")])).toBeNull();
    expect(scryAnswerProblem(b.es.enc, [b.u("RoughUp"), b.u("RoughUp")])).toMatch(/named twice/);
    expect(scryAnswerProblem(b.es.enc, [b.u("Shot")])).toMatch(/not among/);
    expect(() => answer(b, ["Shot"])).toThrow(/not among/);
  });
});
