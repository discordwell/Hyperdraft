// The share probe and the run's trophies (beast A4 r2, content.core-share and content.counts-explained). Two defects of
// the reading, each held on the herd fixture with its ropes declared as a count:
//
// - A card is probed in a turn of the plain player's run, and a trophy that run holds was read as the card's own: beast's
//   Running Commentary reads Hype on every card that frightens, so in a state holding it 104 card kinds read as paying
//   Hype, and the counts reading took three starter cards for Hype's payers. Here Echo gives Block for the ropes standing
//   as Call Out is played; held, Call Out read as paying the ropes, which on its own it never reads.
// - A trophy that acts as the count rises (the reference's Charon's Ashes, "whenever you exhaust a card") acts alike with
//   the count standing and taken away at a fight's start, so it read as acting on nothing: beast's Gift Bag and The Prize
//   Wheel on the cards used up. Here Knot gives a point of Block for each rope thrown.
//
// And one the first fix made: with the trophies only set aside, what a trophy made of the fight stays while its rule
// goes. only-skating's Slate Grip Tape starts every line with Hold; a probe state's line held it, the probe took the line
// away, and the line started again with none, so every card kind read as paying the line. Here Spool starts every fold
// with 2 slack, and taking the ropes away starts the fold again.

import { describe, expect, it } from "vitest";
import type { CountDef, Game, Json, Mechanic, RelicDef } from "@yard/core";
import { addBlock, cardId, indexById, relicId } from "@yard/core";
import { SCAFFOLD_PREFIX } from "../../../harness/scaffold/content/index.ts";
import { makeBot, readShare, seedsOf } from "../src/index.ts";
import { BELL, CALLOUT, LASSO, herd, herdGame } from "./contract/herd.ts";
import type { HerdState } from "./contract/herd.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;
const KNOT = id("knot");
const ECHO = id("echo");
const ROPES = "herd.ropes";

const ropesOf = (s: Json): HerdState => s as unknown as HerdState;

const ROPES_COUNT: CountDef = {
  id: "ropes",
  name: "ropes",
  on: "fight",
  read: (_es, s) => ropesOf(s).ropes,
  set: (_es, s, n) => void (ropesOf(s).ropes = Math.max(0, Math.round(n))),
  says: "Lasso throws them, and closing the fold takes them in.",
  claims: { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "guards", when: "card" }] },
  mechanic: "the fold",
};

/** Read by the module by its id: its passives say nothing. */
const trophy = (key: string, name: string, says: string): RelicDef => ({ id: relicId(key), name, rarity: "common", passives: { triggers: [], statics: [] }, says });

/** The herd, its ropes declared, hearing Knot as each rope is thrown and Echo as a card singles a foe out. */
const herdCounted: Mechanic = {
  ...herd,
  counts: [ROPES_COUNT],
  // A rope is worth a point at a search's leaf, so the plain player throws them.
  value: (es, s) => herd.value!(es, s) + ropesOf(s).ropes,
  cardOp: {
    ...herd.cardOp!,
    apply: (es, s, ev, n, at) => {
      herd.cardOp!.apply(es, s, ev, n, at);
      const held = es.run.relics as readonly string[];
      if (ev === "rope" && held.includes(KNOT)) addBlock(es, { unit: "player" }, n);
      if (ev === "aimed" && held.includes(ECHO)) addBlock(es, { unit: "player" }, ropesOf(s).ropes);
    },
  },
};

const game: Game = {
  ...herdGame,
  content: {
    ...herdGame.content,
    relics: { ...herdGame.content.relics, ...indexById([trophy(KNOT, "Knot", "Each rope you throw gives you 1 Block."), trophy(ECHO, "Echo", "Each card that singles a foe out gives you 1 Block for each rope.")]) },
    starterDeck: [LASSO, LASSO, LASSO, CALLOUT, CALLOUT, id("strike"), id("strike"), id("strike"), id("guard"), id("guard")].map((k) => cardId(k)),
  },
  rules: { ...herdGame.rules, mechanics: { ...herdGame.rules.mechanics, defining: herdCounted } },
};

const read = (o: { readonly relicFights: number; readonly relics?: readonly string[] }) =>
  readShare(game, makeBot(game, { bot: "greedy" }), { seeds: seedsOf("dev", 2), difficulty: "hard", probes: 8, ...o });

describe("the share probe reads a card apart from the trophies its probe run holds", () => {
  // Stays: the Beast: a trophy's work was told as the card's, 19 December 2026.
  it("Call Out, which never reads the ropes, does not pay them though the run holds Echo; Lasso makes them", () => {
    const share = read({ relicFights: 0, relics: [ECHO] });
    expect(share.cards[cardId(LASSO)]?.[ROPES]).toContain("makes");
    expect(share.cards[cardId(CALLOUT)]?.[ROPES] ?? []).not.toContain("pays");
  });
});

describe("the share probe reads a card on what it does with the trophies held and set aside", () => {
  const SPOOL = id("spool");
  type Spooled = HerdState & { slack: number };
  const spooledOf = (s: Json): Spooled => s as unknown as Spooled;
  const spooled = (es: { readonly run: { readonly relics: readonly string[] } }): number => (es.run.relics.includes(SPOOL) ? 2 : 0);
  const SLACK_COUNT: CountDef = {
    id: "slack",
    name: "slack",
    on: "fight",
    read: (_es, s) => spooledOf(s).slack,
    set: (_es, s, n) => void (spooledOf(s).slack = Math.max(0, Math.round(n))),
    says: "Spool starts every fold with it.",
    claims: { raisedBy: ["turn"], loweredBy: [], does: [] },
    mechanic: "the fold",
  };
  // Taking the ropes away starts the fold again, with the slack Spool gives a new fold.
  const ropes: CountDef = {
    ...ROPES_COUNT,
    set: (es, s, n) => {
      ROPES_COUNT.set(es, s, n);
      if (Math.round(n) <= 0) spooledOf(s).slack = spooled(es);
    },
  };
  const spoolGame: Game = {
    ...game,
    content: { ...game.content, relics: { ...game.content.relics, ...indexById([trophy(SPOOL, "Spool", "Every fold starts with 2 slack.")]) } },
    rules: {
      ...game.rules,
      mechanics: { ...game.rules.mechanics, defining: { ...herdCounted, counts: [ropes, SLACK_COUNT], init: (es) => ({ ropes: 0, heard: [], slack: spooled(es) }) } },
    },
  };

  it("Strike, which never reads the ropes, does not pay them in a run that holds Spool", () => {
    const share = readShare(spoolGame, makeBot(spoolGame, { bot: "greedy" }), { seeds: seedsOf("dev", 2), difficulty: "hard", probes: 8, relicFights: 0, relics: [SPOOL] });
    expect(share.cards[cardId(LASSO)]?.[ROPES]).toContain("makes");
    expect(share.cards[cardId(id("strike"))]?.[ROPES] ?? []).toEqual([]);
  });
});

describe("the share probe reads a trophy that acts as a count rises", () => {
  const share = read({ relicFights: 4 });

  // Stays: the Beast: a trophy that acts was told to do nothing, 19 December 2026.
  it("Knot, a point of Block for each rope thrown, pays the ropes", () => {
    expect(share.relics[relicId(KNOT)]?.[ROPES]).toContain("pays");
  });

  it("Bell, Block as a foe is roped in, does not: it acts on no step that throws a rope", () => {
    expect(share.relics[relicId(BELL)]?.[ROPES] ?? []).toEqual([]);
  });
});
