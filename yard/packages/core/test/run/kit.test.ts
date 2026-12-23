// The kit (rules 189-193; story v2 BUILD R4; Her Mark stage 4, wave c): one case a sentence of rules 189 to 192 on the
// inline world, the last act of two keeping the kit. 189: the book and at most three pieces of the other kinds, a piece
// leaving only as rule 191 replaces it. 190: the chalk carried in from either Act 1 step as the last act starts, the
// midpoint's book, a find given as its case closes when the kit lacks its kind and holds fewer than three besides the
// book, else 15 gold. 191: an elite's piece goes in for the one of its kind; at a full kit the player says which of the
// three and the new one stays behind. 192: as the last boss case starts, a kit with fewer than two besides the book is topped up, the missing kind whose
// symbol the deck holds most first, ties in rule 1's order; the boss's form then reads the topped-up kit (rules 107, 193).
// A lead shows its find only when its case would give it today. Unit: run layer (U5).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BossDef, CardDef, CaseDef, FindDef, GameEvent, KitPiece, PlayableCardDef } from "../../src/index.ts";
import { cardId, caseId } from "../../src/ids.ts";
import { dealFind } from "../../src/run/kit.ts";
import { endDay } from "../../src/run/days.ts";
import { studyAction, studyActions } from "../../src/run/off-duty.ts";
import { playCase } from "../../src/run/leads.ts";
import { observe } from "../../src/observe.ts";
import { resetFakes } from "./fakes.ts";
import { C, F, L, mkAct, mkCase, mkLead, sim, skipRewards, win, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const TUESDAY = F("tuesday_taught");
const COPIED = F("mark_copied");
const find = (c: CaseDef, f: FindDef): CaseDef => ({ ...c, find: f });
const CANDLE: FindDef = { kind: "candle", name: "A tallow candle", picture: "piece/tallow" };
const CANDLE2: FindDef = { kind: "candle", name: "A lamplighter's taper", picture: "piece/taper" };
const BELL: FindDef = { kind: "bell", name: "A trolley bell" };
const CHANT: FindDef = { kind: "chant", name: "A hymn verse" };
const CHALK: FindDef = { kind: "chalk", name: "Yellow chalk" };
const BOOK: FindDef = { kind: "book", name: "The Trust's books", picture: "piece/page_one" };
const ELITE_BELL: FindDef = { kind: "bell", name: "A service bell" };
const ELITE_CHANT: FindDef = { kind: "chant", name: "The choir's hymn" };

const topUp: NonNullable<BossDef["topUp"]> = { bell: "The gate bell", candle: "A hall candle", chant: "The servants' hymn", chalk: "Tuesday's mark on the gate" };
// Rule 193's form by kit: a variant for the bell and the chant, else the fallback.
const variants: BossDef["variants"] = [
  {
    when: [
      { cond: "piece", kind: "bell", held: true },
      { cond: "piece", kind: "candle", held: false },
      { cond: "piece", kind: "chant", held: true },
      { cond: "piece", kind: "chalk", held: false },
    ],
    case: C("house_bell_chant"),
  },
];

/** Cards whose printed symbols the top-up counts (rule 192). */
const symCard = (id: string, symbols: PlayableCardDef["symbols"]): CardDef => ({ id: cardId(id), name: id, rarity: "common", archetype: "neutral", symbols, type: "skill", base: { cost: 1, keywords: [], effect: [] }, upgraded: { cost: 1, keywords: [], effect: [] } }) as CardDef;
const SYM_CARDS = [symCard("k_boot", ["boot"]), symCard("k_lens", ["lens"]), symCard("k_lips", ["lips"]), symCard("k_key", ["key"]), symCard("k_lips_key", ["lips", "key"])];

/** Two acts; the second, the last, keeps the kit: finds on its cases, Act 1's chalk carried in, a boss topped up. */
function game2() {
  const g = world({
    cases: [
      mkCase("cold2", { act: 2 }),
      mkCase("boss2", { tier: "boss", act: 2 }),
      mkCase("house_bell_chant", { tier: "boss", act: 2 }),
      find(mkCase("tallow", { act: 2 }), CANDLE),
      find(mkCase("taper", { act: 2 }), CANDLE2),
      find(mkCase("trolley", { act: 2, street: true }), BELL),
      find(mkCase("press", { act: 2 }), CHANT),
      find(mkCase("rain", { act: 2 }), CHALK),
      find(mkCase("reading", { act: 2 }), BOOK),
      find(mkCase("mirrors", { act: 2, tier: "elite" }), ELITE_BELL),
      find(mkCase("choir", { act: 2, tier: "elite" }), ELITE_CHANT),
      mkCase("plain", { act: 2 }),
    ],
    leads: [mkLead("tallow", { act: 2 }), mkLead("mirrors", { act: 2, kind: "elite" }), mkLead("split", { act: 2, routes: ["press", "plain"] }), mkLead("plain", { act: 2 })],
    acts: [
      mkAct({ boss: "boss" }),
      {
        ...mkAct({ act: 2, coldOpens: ["cold2"], boss: "boss2" }),
        boss: { variants, fallback: C("boss2"), topUp },
        carried: [
          { when: [{ cond: "flag", flag: TUESDAY, set: true }], find: { kind: "chalk", name: "Tuesday's mark" } },
          { when: [{ cond: "flag", flag: COPIED, set: true }], find: { kind: "chalk", name: "A mark in the notebook" } },
        ],
      },
    ],
  });
  const cards = g.content.cards as Record<string, CardDef>;
  for (const c of SYM_CARDS) cards[c.id] = c;
  return g;
}

const piece = (f: FindDef, from: KitPiece["from"], elite = false): KitPiece => ({ ...f, from, elite });

/** A run in the last act on `day`, its kit as given. */
function act2(kit: readonly KitPiece[], o: { day?: number; deck?: readonly string[]; gold?: number } = {}): TestSim {
  const s = sim(game2(), { gold: o.gold ?? 0, ...(o.deck === undefined ? {} : { deck: o.deck.map((c) => ({ card: cardId(c), upgraded: false })) }) });
  s.state.run.act = 2;
  s.state.run.day = o.day ?? 5;
  s.state.run.kit = [...kit];
  return s;
}

/** Plays and wins a case, answers its rewards, and returns the events of its close. */
function close(s: TestSim, c: string): GameEvent[] {
  playCase(s, C(c), false);
  const from = s.log.events.length;
  win(s);
  const events = s.log.events.slice(from);
  skipRewards(s);
  return events;
}

const kitEvents = (events: readonly GameEvent[]) => events.filter((e) => e.e === "piece" || e.e === "pieceRefused" || e.e === "gold");
const names = (s: TestSim) => (s.state.run.kit ?? []).map((p) => p.name);

describe("rule 190: a case's find as it closes", () => {
  it("goes into the kit when the kit lacks its kind and holds fewer than three besides the book, before the case's gold", () => {
    const s = act2([]);
    const events = kitEvents(close(s, "tallow"));
    expect(events).toEqual([
      { e: "piece", piece: piece(CANDLE, C("tallow")), replaced: null },
      { e: "gold", delta: 15, after: 15 },
    ]);
    expect(s.state.run.kit).toEqual([piece(CANDLE, C("tallow"))]);
  });

  it("is refused for a kind the kit holds, and pays 15 gold before the case's own", () => {
    const s = act2([piece(CANDLE, C("tallow"))]);
    expect(kitEvents(close(s, "taper"))).toEqual([
      { e: "pieceRefused", find: CANDLE2, case: C("taper") },
      { e: "gold", delta: 15, after: 15 },
      { e: "gold", delta: 15, after: 30 },
    ]);
    expect(names(s)).toEqual(["A tallow candle"]);
  });

  it("asks which of the four stays behind in a kit of three besides the book", () => {
    const s = act2([piece(BELL, C("trolley")), piece(CHANT, C("press")), piece(CHALK, C("rain"))]);
    expect(kitEvents(close(s, "tallow"))).toEqual([{ e: "gold", delta: 15, after: 15 }]);
    expect(s.state.run.kit).toHaveLength(3);
    studyAction(s, { t: "leavePiece", kind: "chant" });
    expect(names(s)).toEqual(["A trolley bell", "Yellow chalk", "A tallow candle"]);
  });

  it("the book is outside the cap: the midpoint's book goes into a full kit, which then still asks at a fourth kind", () => {
    const s = act2([piece(BELL, C("trolley")), piece(CHANT, C("press")), piece(CHALK, C("rain"))]);
    expect(kitEvents(close(s, "reading"))[0]).toEqual({ e: "piece", piece: piece(BOOK, C("reading")), replaced: null });
    expect(names(s)).toEqual(["A trolley bell", "A hymn verse", "Yellow chalk", "The Trust's books"]);
    expect(kitEvents(close(s, "tallow")).map((e) => e.e)).toEqual(["gold"]);
  });

  it("a case with no find deals nothing, and outside the act that keeps the kit a find is never dealt", () => {
    expect(kitEvents(close(act2([]), "plain"))).toEqual([{ e: "gold", delta: 15, after: 15 }]);
    const s = act2([]);
    s.state.run.act = 1;
    delete s.state.run.kit;
    expect(kitEvents(close(s, "tallow"))).toEqual([{ e: "gold", delta: 15, after: 15 }]);
    expect(s.state.run.kit).toBeUndefined();
  });
});

describe("rule 191: an elite's piece", () => {
  it("replaces the piece of its kind, the new piece going in last", () => {
    const s = act2([piece(BELL, C("trolley")), piece(CANDLE, C("tallow"))]);
    expect(kitEvents(close(s, "mirrors"))[0]).toEqual({ e: "piece", piece: piece(ELITE_BELL, C("mirrors"), true), replaced: piece(BELL, C("trolley")) });
    expect(names(s)).toEqual(["A tallow candle", "A service bell"]);
  });

  /** The Choir closes with a kit of three besides the book. */
  function full(): TestSim {
    const s = act2([piece(ELITE_BELL, C("mirrors"), true), piece(BOOK, C("reading")), piece(CANDLE, C("tallow")), piece(CHALK, "carried")]);
    playCase(s, C("choir"), false);
    win(s);
    return s;
  }
  const leave = (s: TestSim, kind: "bell" | "candle" | "chant" | "chalk"): GameEvent[] => {
    const from = s.log.events.length;
    studyAction(s, { t: "leavePiece", kind });
    return kitEvents(s.log.events.slice(from));
  };

  it("at a kit of three besides the book, asks which of the four stays behind, all shown at once, before the case's other choices", () => {
    const s = full();
    expect(kitEvents(s.log.events)).toEqual([{ e: "gold", delta: 30, after: 30 }]);
    expect(names(s)).toEqual(["A service bell", "The Trust's books", "A tallow candle", "Yellow chalk"]);
    expect(studyActions(s.game, s.state)).toEqual(["bell", "candle", "chalk", "chant"].map((kind) => ({ t: "leavePiece", kind })));
    const v = observe(s.game, s.state).screen;
    if (v.view !== "study") throw new Error("not asked");
    expect(v.pieces?.map((p) => [p.name, p.symbol, p.pays])).toEqual([["A service bell", "boot", undefined], ["A tallow candle", "lens", undefined], ["Yellow chalk", "key", undefined], ["The choir's hymn", "lips", 15]]);
  });

  it("goes in for the one left, whichever it is, and the case's other choices come", () => {
    for (const [kind, left] of [["bell", piece(ELITE_BELL, C("mirrors"), true)], ["candle", piece(CANDLE, C("tallow"))], ["chalk", piece(CHALK, "carried")]] as const) {
      const s = full();
      expect(leave(s, kind)).toEqual([{ e: "piece", piece: piece(ELITE_CHANT, C("choir"), true), replaced: left }]);
      expect(names(s)).toEqual([...["A service bell", "The Trust's books", "A tallow candle", "Yellow chalk"].filter((n) => n !== left.name), "The choir's hymn"]);
      expect(s.state.screen.screen).toBe("reward");
    }
  });

  it("is left itself for what a refused find pays, the kit as it was", () => {
    const s = full();
    expect(leave(s, "chant")).toEqual([{ e: "pieceRefused", find: ELITE_CHANT, case: C("choir") }, { e: "gold", delta: 15, after: 45 }]);
    expect(names(s)).toEqual(["A service bell", "The Trust's books", "A tallow candle", "Yellow chalk"]);
    expect(s.state.screen.screen).toBe("reward");
  });

  it("dealFind is pure: it says what closing would do and changes nothing", () => {
    const kit = [piece(BELL, C("trolley"))];
    const before = JSON.stringify(kit);
    expect(dealFind(kit, find(mkCase("x", { tier: "elite" }), ELITE_BELL))).toEqual({ piece: piece(ELITE_BELL, C("x"), true), replaced: kit[0] });
    const three = [piece(BELL, C("trolley")), piece(CANDLE, C("tallow")), piece(CHALK, "carried")];
    expect(dealFind(three, find(mkCase("w", { tier: "elite" }), ELITE_CHANT))).toEqual({ choose: piece(ELITE_CHANT, C("w"), true) });
    expect(dealFind(three, find(mkCase("v"), CHANT))).toEqual({ choose: piece(CHANT, C("v")) });
    expect(dealFind(kit, find(mkCase("y"), BELL))).toEqual({ refused: BELL, gold: 15 });
    expect(dealFind(kit, mkCase("z"))).toBeNull();
    expect(JSON.stringify(kit)).toBe(before);
  });
});

describe("rules 189, 190: the kit as the last act starts", () => {
  function intoAct2(flags: readonly string[]): TestSim {
    const s = sim(game2(), { flags: flags.map(F) });
    s.state.run.day = 12;
    playCase(s, C("boss"), false);
    win(s);
    skipRewards(s);
    return s;
  }

  it("the chalk comes in from either Act 1 step, the first that holds, after the act's card and before its day 1", () => {
    expect(names(intoAct2([TUESDAY]))).toEqual(["Tuesday's mark"]);
    expect(names(intoAct2([COPIED]))).toEqual(["A mark in the notebook"]);
    expect(names(intoAct2([TUESDAY, COPIED]))).toEqual(["Tuesday's mark"]);
    const s = intoAct2([]);
    expect(s.state.run).toMatchObject({ act: 2, day: 1, kit: [] });
    const order = intoAct2([COPIED]).log.events.filter((e) => ["actStarted", "piece", "day"].includes(e.e)).map((e) => e.e);
    expect(order).toEqual(["actStarted", "piece", "day"]);
    expect(intoAct2([COPIED]).state.run.kit).toEqual([{ kind: "chalk", name: "A mark in the notebook", from: "carried", elite: false }]);
  });

  it("the run's view holds the kit from that act's day 1, empty or not, and none before", () => {
    const s = sim(game2());
    expect(observe(s.game, s.state).run.kit).toBeUndefined();
    const t = intoAct2([]);
    t.state.screen = { screen: "board" };
    expect(observe(t.game, t.state).run.kit).toEqual([]);
    // A save from before the kit, in the last act, reads as an empty kit.
    delete t.state.run.kit;
    expect(observe(t.game, t.state).run.kit).toEqual([]);
  });
});

describe("rule 192: the top-up as the last boss case starts, and the form it chooses (rules 107, 193)", () => {
  /** Day 11 ends: day 12 starts the boss case. */
  function toBoss(kit: readonly KitPiece[], deck: readonly string[]): TestSim {
    const s = act2(kit, { day: 11, deck });
    endDay(s);
    return s;
  }
  const topped = (s: TestSim) => s.log.events.filter((e): e is Extract<GameEvent, { e: "piece" }> => e.e === "piece").map((e) => e.piece);

  it("a kit with only the book gets two: the missing kinds whose symbols the deck holds most", () => {
    // lips 3, key 2, lens 1, boot 0.
    const s = toBoss([piece(BOOK, C("reading"))], ["k_lips", "k_lips", "k_lips_key", "k_key", "k_lens"]);
    expect(topped(s)).toEqual([
      { kind: "chant", name: "The servants' hymn", from: "topUp", elite: false },
      { kind: "chalk", name: "Tuesday's mark on the gate", from: "topUp", elite: false },
    ]);
    expect(s.state.screen.screen === "encounter" && s.state.screen.enc.caseId).toBe(C("boss2"));
  });

  it("ties go to rule 1's order (bell, candle, chant, chalk), and a kind the kit holds is skipped", () => {
    // lens 2, key 2: the candle before the chalk. The chant is held, so one more comes in.
    const s = toBoss([piece(BOOK, C("reading")), piece(CHANT, C("press"))], ["k_lens", "k_lens", "k_key", "k_key"]);
    expect(topped(s).map((p) => p.kind)).toEqual(["candle"]);
    // A deck with no symbol at all: the bell, then the candle.
    expect(topped(toBoss([], ["jab"].filter(() => false))).map((p) => p.kind)).toEqual(["bell", "candle"]);
  });

  it("a kit of two or three besides the book gets nothing, and the boss's form is the one for its kinds", () => {
    const s = toBoss([piece(BOOK, C("reading")), piece(BELL, C("trolley")), piece(CHANT, C("press"))], ["k_boot"]);
    expect(topped(s)).toEqual([]);
    expect(s.state.screen.screen === "encounter" && s.state.screen.enc.caseId).toBe(C("house_bell_chant"));
  });

  it("the form reads the topped-up kit: a lone bell and a deck of lips is topped up with the chant, then its form", () => {
    const s = toBoss([piece(BOOK, C("reading")), piece(BELL, C("trolley"))], ["k_lips", "k_lips", "k_boot"]);
    expect(topped(s).map((p) => p.name)).toEqual(["The servants' hymn"]);
    expect(s.state.screen.screen === "encounter" && s.state.screen.enc.caseId).toBe(C("house_bell_chant"));
  });
});

describe("rule 190 on a lead: its find shown only when its case would give it today", () => {
  function board(kit: readonly KitPiece[], act: 1 | 2 = 2) {
    const s = act2(kit);
    s.state.run.act = act;
    s.state.run.leads = ["tallow", "mirrors", "split", "plain"].map((l) => ({ lead: L(l), lastDay: 9, soured: false }));
    s.state.screen = { screen: "board" };
    const v = observe(s.game, s.state).screen;
    if (v.view !== "board") throw new Error("not the board");
    return Object.fromEntries(v.leads.map((l) => [l.lead, l.find]));
  }

  it("a pool case's piece while the kit would take it, an elite's always, a split lead's first route's, none for a case with no find", () => {
    const empty = board([]);
    expect(empty["tallow"]).toEqual({ ...CANDLE, from: C("tallow"), elite: false, picture: "piece/tallow" });
    expect(empty["mirrors"]).toEqual({ ...ELITE_BELL, from: C("mirrors"), elite: true, picture: "piece/bell" });
    expect(empty["split"]).toEqual({ ...CHANT, from: C("press"), elite: false, picture: "piece/chant" });
    expect(empty["plain"]).toBeUndefined();
  });

  it("gone the day the kit holds its kind, but an elite's; both say when the kit is full; none before the last act", () => {
    const held = board([piece(CANDLE2, C("taper")), piece(BELL, C("trolley"))]);
    expect(held["tallow"]).toBeUndefined();
    expect(held["mirrors"]).toMatchObject({ name: "A service bell" });
    const full = board([piece(BELL, C("trolley")), piece(CHALK, C("rain")), piece(CANDLE2, C("taper"))]);
    expect(full["split"]).toMatchObject({ kind: "chant", full: true });
    expect([held["mirrors"]?.full, full["mirrors"]?.elite, full["mirrors"]?.full]).toEqual([undefined, true, undefined]);
    // A kit of three with none of its kind: it comes, and one stays behind.
    expect(board([piece(CHANT, C("press")), piece(CHALK, C("rain")), piece(CANDLE2, C("taper"))])["mirrors"]?.full).toBe(true);
    expect(Object.values(board([], 1)).every((f) => f === undefined)).toBe(true);
  });
});
