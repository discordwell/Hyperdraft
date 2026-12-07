// Scry and the window (rules 85-90). Unit: drink, scry and pairs (U4).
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
import { beginScry, placeScried, scryOptions } from "../src/engine/scry.ts";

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
      if (def.type === "habit") out.push({ source: { src: "habit", card: uid }, p: (inst.upgraded ? def.upgraded : def.base).passives });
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
} as unknown as Content;

type Built = { es: EncSim; events: GameEvent[]; u: (label: string) => CardUid; label: (uid: CardUid) => string };

/** A deck of labelled cards ("JabA" -> jab), every card outside the piles until a test places it. */
function build(deck: Record<string, string>, relics: string[] = []): Built {
  const state: GameState = {
    schema: 11,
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
  for (const [label, id] of Object.entries(deck)) labels.set(label, createCard(state.run, cardId(id), false, "run", "start"));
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

const choice = (b: Built) => {
  const p = b.es.enc.pending;
  return p === null || p.choice.choice !== "scryPlace" ? null : { card: b.label(p.choice.card), remaining: p.choice.remaining };
};

describe("scry (rules 85-90)", () => {
  it("rule 86: scry reveals the next unseen cards one at a time, each placed anywhere in the window before the next is shown", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA", "DuckA", "RoughUp", "Snoop"]);
    runEffect(b, [{ op: "scry", n: 3 }], "Shot");
    expect(choice(b)).toEqual({ card: "JabA", remaining: 2 });
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["DuckA", "RoughUp", "Snoop"]);
    placeScried(b.es, 0);
    expect(choice(b)).toEqual({ card: "DuckA", remaining: 1 });
    placeScried(b.es, 0);
    expect(names(b, b.es.enc.piles.window)).toEqual(["DuckA", "JabA"]);
    expect(choice(b)).toEqual({ card: "RoughUp", remaining: 0 });
    placeScried(b.es, 1);
    expect(choice(b)).toBeNull();
    expect(names(b, b.es.enc.piles.window)).toEqual(["DuckA", "RoughUp", "JabA"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Snoop"]);
    expect(b.events.filter((e) => e.e === "cardMoved")).toEqual([
      { e: "cardMoved", card: b.u("JabA"), from: "unseen", to: "revealed", index: 0 },
      { e: "cardMoved", card: b.u("JabA"), from: "revealed", to: "window", index: 0 },
      { e: "cardMoved", card: b.u("DuckA"), from: "unseen", to: "revealed", index: 0 },
      { e: "cardMoved", card: b.u("DuckA"), from: "revealed", to: "window", index: 0 },
      { e: "cardMoved", card: b.u("RoughUp"), from: "unseen", to: "revealed", index: 0 },
      { e: "cardMoved", card: b.u("RoughUp"), from: "revealed", to: "window", index: 1 },
    ]);
  });

  it("rule 86 then rule 88: the cellar's line B, Snoop shows Duck B, Case File, Jab B; two are discarded and Draw 1 takes Case File", () => {
    const b = build(CELLAR_DECK);
    putHand(b, ["JabA", "DuckA", "RoughUp", "Shot"]);
    b.es.enc.piles.resolving = b.u("Snoop");
    put(b, "unseen", ["DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"]);
    runEffect(b, [{ op: "scry", n: 3 }, { op: "draw", n: 1 }]);
    expect(choice(b)).toEqual({ card: "DuckB", remaining: 2 });
    expect(b.es.stack).toEqual([]);
    placeScried(b.es, "discard");
    placeScried(b.es, 0);
    expect(choice(b)).toEqual({ card: "JabB", remaining: 0 });
    // The draw has not happened yet: the effect waits for the last placement.
    expect(hand(b)).toEqual(["JabA", "DuckA", "RoughUp", "Shot"]);
    placeScried(b.es, "discard");
    expect(choice(b)).toBeNull();
    expect(hand(b)).toEqual(["JabA", "DuckA", "RoughUp", "Shot", "CaseFile"]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["DuckB", "JabB"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Gumshoe", "SweetTalk"]);
    expect(b.es.enc.piles.window).toEqual([]);
    expect(b.es.stack).toEqual([]);
  });

  it("rule 87: scry 3 then scry 1 orders three cards and then places the fourth anywhere among them", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA", "DuckA", "RoughUp", "Snoop", "Shot"]);
    runEffect(b, [{ op: "scry", n: 3 }, { op: "scry", n: 1 }], "Gumshoe");
    placeScried(b.es, 0);
    placeScried(b.es, 1);
    placeScried(b.es, 2);
    expect(names(b, b.es.enc.piles.window)).toEqual(["JabA", "DuckA", "RoughUp"]);
    // The second scry reveals the next unseen card, never a card already in the window.
    expect(choice(b)).toEqual({ card: "Snoop", remaining: 0 });
    expect(scryOptions(b.es.enc)).toEqual([0, 1, 2, 3, "discard"]);
    placeScried(b.es, 1);
    expect(names(b, b.es.enc.piles.window)).toEqual(["JabA", "Snoop", "DuckA", "RoughUp"]);
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Shot"]);
  });

  it("rule 90: with fewer unseen cards than asked, the scry reveals what is there and does not shuffle", () => {
    const b = build(CELLAR_DECK);
    put(b, "window", ["JabA"]);
    put(b, "unseen", ["DuckA", "RoughUp"]);
    put(b, "discard", ["Snoop", "Shot"]);
    runEffect(b, [{ op: "scry", n: 3 }], "Gumshoe");
    expect(choice(b)).toEqual({ card: "DuckA", remaining: 1 });
    placeScried(b.es, 1);
    expect(choice(b)).toEqual({ card: "RoughUp", remaining: 0 });
    placeScried(b.es, 2);
    expect(choice(b)).toBeNull();
    expect(names(b, b.es.enc.piles.window)).toEqual(["JabA", "DuckA", "RoughUp"]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["Snoop", "Shot"]);
    expect(fake.shuffleKeys).toEqual([]);
    expect(b.events.some((e) => e.e === "shuffled")).toBe(false);
  });

  it("rule 90: with no unseen card the scry does nothing and the effect goes on (the draw takes the window's front)", () => {
    const b = build(CELLAR_DECK);
    put(b, "window", ["JabA"]);
    put(b, "discard", ["Shot"]);
    runEffect(b, [{ op: "scry", n: 3 }, { op: "draw", n: 1 }]);
    expect(b.es.enc.pending).toBeNull();
    expect(hand(b)).toEqual(["JabA"]);
    expect(names(b, b.es.enc.piles.discard)).toEqual(["Shot"]);
    expect(fake.shuffleKeys).toEqual([]);
  });

  it("Pocket Loupe: Whenever you scry, scry 1 more", () => {
    const b = build(CELLAR_DECK, ["pocket_loupe"]);
    put(b, "unseen", ["JabA", "DuckA", "RoughUp", "Snoop", "Shot"]);
    runEffect(b, [{ op: "scry", n: 3 }], "Gumshoe");
    expect(choice(b)).toEqual({ card: "JabA", remaining: 3 });
    for (let i = 0; i < 4; i++) placeScried(b.es, "discard");
    expect(choice(b)).toBeNull();
    expect(names(b, b.es.enc.piles.unseen)).toEqual(["Shot"]);
  });

  it("the paused effect resumes once, with the frames that were below the scry", () => {
    const b = build(CELLAR_DECK);
    put(b, "unseen", ["JabA", "DuckA"]);
    b.es.stack.push({ effect: [{ op: "draw", n: 1 }], next: 0, ctx: { source: { src: "card", card: b.u("Shot"), attack: false }, target: null, subject: null, paired: false }, done: null });
    runEffect(b, [{ op: "scry", n: 1 }], "Gumshoe");
    expect(b.es.enc.pending?.stack).toHaveLength(2);
    fake.drives.length = 0;
    placeScried(b.es, 0);
    expect(fake.drives).toEqual([2]);
    // The outer frame's draw ran after the scry: it took the card just placed on the window's front.
    expect(hand(b)).toEqual(["JabA"]);
    expect(b.es.stack).toEqual([]);
  });

  it("scry answers: 0 to the window's length, then discard; nothing when no scry is pending; a bad answer throws", () => {
    const b = build(CELLAR_DECK);
    expect(scryOptions(b.es.enc)).toEqual([]);
    expect(() => placeScried(b.es, 0)).toThrow(/no scry/);
    put(b, "window", ["JabA", "DuckA"]);
    put(b, "unseen", ["RoughUp"]);
    runEffect(b, [{ op: "scry", n: 1 }], "Gumshoe");
    expect(scryOptions(b.es.enc)).toEqual([0, 1, 2, "discard"]);
    expect(() => placeScried(b.es, 3)).toThrow(/outside the window/);
    expect(() => placeScried(b.es, -1)).toThrow(/outside the window/);
  });
});
