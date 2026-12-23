// The pilot learns the game (stage A2; harness/stages/A2.md): a behaviour test for each mechanic action. The actions are
// the course's end-turn payload (mechanics/course/index.ts `endTurn`: its menu, and what `search.seeds` and
// `search.grow` build: a Work laying no card, and a card laid on a block, by what the card does there) and the plan's
// promises (bible/plan.ts): the hit, the dig on the face (7), Guard (6), a wall laid left of the hits (24), a light (14,
// 21), a card that lifts the cards to its right laid before them (LN89, LN90), the three roads' scalers (25, 28, 29), a
// card laid over a thing standing on a full course (26), and the forge between fights (23). For each, one position
// where the action is plainly right and one where it is plainly wrong, and the pilot's choice in both. The run's
// results/A2/r1/p1/solo.md tables them.
//
// The pilot is the measuring player (harness/jobs/ladder.ts `measuringRung`: the turn search with its two probes, the
// game's beam, its run policy and the run search over the forge's acts), which every later measure plays by, and the
// job's pilot (the turn search on the prior run policy, harness/jobs/A2.job.ts). Each position is a fight of the pack
// with the deck it names, small enough that the first hand draws all of it, so the hand is the deck less what is
// raised on the course.
//
// 2026-12-23: beside a Digger at 2 health the measuring player, which looks one turn on (sim `--ahead`), dug before it
// felled him. An ore is priced by how often the card it raises comes up (value.ts `orePrice`), and in a deck of two cards
// that is every turn, 25 health an ore. Those positions hold a run's deck behind the hand (`RUN`), and ask that the fight
// is won for no health that lasts (`unhurt`), since a turn more that costs nothing is no fault.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { CardUid, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { actionId, cloneState, createLog, encSim, legalAction, newRun, observe, seed, step, toExhausted } from "../../../packages/core/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { cardFeatures, deckShares, encounterState, loadTable, makeBot, moduleCardKey, parseFlags, publicModel, runChoice } from "../../../packages/sim/src/index.ts";
import { measuringRung } from "../../../harness/jobs/ladder.ts";
import { game as pack } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import type { RunPlan } from "../players/runs.ts";
import { forgeChoice } from "../players/runs.ts";
import { forgeMenu } from "../mechanics/course/forge.ts";
import type { CourseState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));

/** The flags of a player, with a run policy named by its path from `yard/` read from there. */
function spec(flags: readonly string[]) {
  const at = flags.indexOf("--policy");
  const own = at >= 0 && flags[at + 1]!.includes("/") ? flags.map((f, i) => (i === at + 1 ? `${YARD}${f}` : f)) : [...flags];
  return parseFlags(["--game", "delve", ...own]).spec;
}

/** The pilots every position asks: the measuring player and the job's. */
const PILOTS: readonly { readonly name: string; readonly bot: () => Bot }[] = [
  { name: "the measuring player", bot: () => makeBot(pack, spec(measuringRung(readManifest("delve"))!.flags)) },
  { name: "the job's pilot", bot: () => makeBot(pack, spec(["--bot", "t2", "--policy", "prior"])) },
];

type Entry = KindKey | readonly [KindKey, number];
type Foe = { readonly hp?: number; readonly does?: string };
type Position = {
  /** The pack's fight, by its number (content/fights.ts). */
  readonly fight: number;
  /** The deck, all of it drawn: the hand, and what `built` raises from it. */
  readonly deck: readonly Entry[];
  /** The rest of the deck, in the draw pile in this order, `deck` then being the hand; absent: none. */
  readonly pile?: readonly KindKey[];
  /** The foes kept, front first, each with its health and the move it will make (by its name); absent: as dealt. */
  readonly foes?: readonly Foe[];
  /** Kinds of the deck standing on the course as the turn opens, each at its block, with its health. */
  readonly built?: readonly { readonly kind: KindKey; readonly at: number; readonly health?: number }[];
  /** The rightmost free blocks frozen this turn (rime). */
  readonly rime?: number;
  /** Wren's health. */
  readonly hp?: number;
};

/** The position as a state of the pack: the fight dealt on a seed, then set as the position says. */
function position(p: Position): GameState {
  const pile = p.pile ?? [];
  const entries = [...p.deck, ...pile].map((e) => (typeof e === "string" ? ([e, 1] as const) : e));
  const s0 = encounterState(pack, { caseId: fightId(p.fight), difficulty: "hard", soured: false, deck: entries.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 1, tier })), relics: [], flags: [], hp: p.hp ?? 70 }, 1);
  const s = cloneState(s0);
  const es = encSim({ game: pack, state: s, log: createLog(false) });
  const c = es.enc.mech![COURSE] as unknown as CourseState;
  const piles = es.enc.piles;
  if (pile.length > 0) {
    const uids = (Object.keys(s.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
    piles.hand = uids.slice(0, p.deck.length).map((uid) => ({ uid, paired: false }));
    piles.unseen = uids.slice(p.deck.length);
    piles.window = [];
    piles.discard = [];
  } else expect(piles.window.length + piles.unseen.length, "the position's deck is drawn whole").toBe(0);
  for (const b of p.built ?? []) {
    const uid = piles.hand.map((h) => h.uid).find((u) => s.run.deck[u]!.card === kindId(b.kind))!;
    toExhausted(es, uid);
    const inst = s.run.deck[uid]!;
    c.built.push({ uid, card: inst.card, tier: inst.tier, at: b.at, width: 1, health: b.health ?? 0, flat: false, n: 0 });
    c.built.sort((a, x) => a.at - x.at);
  }
  if (p.rime !== undefined) c.rime = { n: p.rime, until: es.enc.turn };
  if (p.foes !== undefined) {
    es.enc.enemies = es.enc.enemies.slice(0, p.foes.length);
    p.foes.forEach((f, i) => {
      const e = es.enc.enemies[i]!;
      if (f.hp !== undefined) e.hp = f.hp;
      if (f.does !== undefined) {
        const a = pack.content.enemies[e.enemy]!.pattern.actions.find((x) => x.name === f.does);
        if (a === undefined) throw new Error(`${e.enemy} has no move ${f.does}`);
        e.intent = { action: actionId(a.id), hesitate: false };
      }
    });
  }
  return s;
}

/** The pilot's row on a position: each card laid as `kind@block`, blocks from 1, left to right. */
function rowOf(bot: Bot, s: GameState): string[] {
  bot.reset();
  const key = bot.decide(observe(pack, s), publicModel(pack, s)).key;
  expect(key.startsWith("endTurn:"), `the pilot ends its turn with a row, not ${key}`).toBe(true);
  return key
    .slice("endTurn:".length)
    .split(",")
    .filter((x) => x !== "")
    .map((x) => {
      const [uid, at] = x.split("@");
      return `${s.run.deck[Number(uid) as CardUid]!.card.replace(/^delve_/, "")}@${Number(at) + 1}`;
    });
}

/** What a run's deck holds behind the hand: the first deck and what a run adds to it, no card of it a worked edge. */
const RUN: readonly KindKey[] = [...STARTER, "split", "shim", "cairn", "rampart", "tailings", "hush", "cavein", "waymark"];

/** Plays the position to its end: it is won, and no health is lost that the heal after a fight does not give back. */
function unhurt(bot: Bot, from: GameState): void {
  bot.reset();
  let s = from;
  for (let turns = 0; s.screen.screen === "encounter"; turns++) {
    expect(turns, "the fight ends").toBeLessThan(30);
    const r = step(pack, s, legalAction(pack, s, bot.decide(observe(pack, s), publicModel(pack, s)).key)!.action);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
    s = r.state;
  }
  expect(s.run.lastEncounter?.result).toBe("victory");
  // The heal after a won fight is in it (core run/rewards.ts `healAfterCase`).
  expect(s.run.hp, "Wren's health as the fight is behind her").toBeGreaterThanOrEqual(from.run.hp);
}

const kinds = (row: readonly string[]): string[] => row.map((x) => x.split("@")[0]!);
const blockOf = (row: readonly string[], k: string): number => Number(row.find((x) => x.startsWith(`${k}@`))?.split("@")[1] ?? NaN);
const blocksOf = (row: readonly string[], k: string): number[] => row.filter((x) => x.startsWith(`${k}@`)).map((x) => Number(x.split("@")[1]));
/** The meadow's face: its last block, from 1. */
const FACE = 4;

/** A position and what it asks: of the pilot's row there, or of the fight played on from it (`unhurt`). */
type Asked = { readonly what: string; readonly at: Position } & ({ readonly holds: (row: string[]) => void } | { readonly unhurt: true });
const ask = (bot: Bot, a: Asked): void => ("unhurt" in a ? unhurt(bot, position(a.at)) : a.holds(rowOf(bot, position(a.at))));

/** Each action's two positions; each test asks every pilot. */
function both(action: string, right: Asked, wrong: Asked): void {
  describe(action, () => {
    for (const pilot of PILOTS) {
      it(`plainly right (${right.what}): ${pilot.name} takes it`, () => ask(pilot.bot(), right), 60_000);
      it(`plainly wrong (${wrong.what}): ${pilot.name} does not`, () => ask(pilot.bot(), wrong), 60_000);
    }
  });
}

// ---- the end-turn payload's actions ---------------------------------------------------------------------------------

// The Great Tor snaps back 6 at each hit a card lands on it while no wall stands (rule course.snaps).
both(
  "a Work laying no card",
  {
    what: "the Great Tor at full health and only a Chisel in hand, which hits it for 3 and is snapped at for 6",
    at: { fight: 7, deck: ["chisel"], foes: [{ does: "Gather" }] },
    holds: (row) => expect(row).toEqual([]),
  },
  {
    what: "a Digger about to strike for 7 and a Brace in hand",
    at: { fight: 3, deck: ["brace"], foes: [{ does: "Strike" }] },
    holds: (row) => expect(row).toEqual(["brace@1"]),
  },
);

both(
  "a card laid to hit (an edge off the face)",
  {
    what: "the last Digger at 2 health, about to strike for 7, and a Pick",
    at: { fight: 3, deck: ["pick", "brace"], pile: RUN, foes: [{ hp: 2, does: "Strike" }] },
    unhurt: true,
  },
  {
    what: "the Great Tor at full health and only a Pick: a hit off the face is snapped at for twice what it deals",
    at: { fight: 7, deck: ["pick"], foes: [{ does: "Gather" }] },
    holds: (row) => expect(blocksOf(row, "pick").filter((b) => b !== FACE)).toEqual([]),
  },
);

both(
  "a digging card laid on the face (promise 7)",
  {
    what: "the Great Tor at full health, gathering, and only a Pick: on the face it digs and is not snapped at",
    at: { fight: 7, deck: ["pick"], foes: [{ does: "Gather" }] },
    holds: (row) => expect(row).toEqual([`pick@${FACE}`]),
  },
  {
    what: "the last Digger at 2 health, about to strike for 7, and only a Pick in hand: off the face it ends the fight",
    at: { fight: 3, deck: ["pick"], pile: RUN, foes: [{ hp: 2, does: "Strike" }] },
    unhurt: true,
  },
);

both(
  "Guard laid (promise 6)",
  {
    what: "a Digger about to strike for 7, a Brace and a block free",
    at: { fight: 3, deck: ["brace", "pick"], foes: [{ does: "Strike" }] },
    holds: (row) => expect(kinds(row)).toContain("brace"),
  },
  {
    what: "one block free, the last Digger at 2 health about to strike, a Brace and a Pick",
    at: { fight: 3, deck: ["brace", "pick"], pile: RUN, foes: [{ hp: 2, does: "Strike" }], rime: 3 },
    unhurt: true,
  },
);

both(
  "a drystone wall built (promises 18 and 24)",
  {
    what: "the Great Tor, which snaps, two Picks and a wall: the wall laid left of the hits turns every snap",
    at: { fight: 7, deck: ["wall", "pick", "pick", "brace"], foes: [{ does: "Gather" }] },
    holds: (row) => {
      expect(kinds(row)).toContain("wall");
      for (const b of blocksOf(row, "pick").filter((x) => x !== FACE)) expect(blockOf(row, "wall")).toBeLessThan(b);
    },
  },
  {
    what: "one block free, the last Digger at 2 health about to strike, a wall and a Pick",
    at: { fight: 3, deck: ["wall", "pick"], pile: RUN, foes: [{ hp: 2, does: "Strike" }], rime: 3 },
    unhurt: true,
  },
);

both(
  "a light set down (promises 14 and 21)",
  {
    what: "two Starving Wolves on the meadow, the one behind unread in the dark: a Lampstone shows it and makes it shy",
    at: { fight: 1, deck: ["lamp", "brace", "brace", "pick"], foes: [{ hp: 12, does: "Bite" }, { hp: 12, does: "Bite" }] },
    holds: (row) => expect(kinds(row)).toContain("lamp"),
  },
  {
    what: "one foe on the meadow, which Wren's own lamp lights, one block free, and a Brace beside the Lampstone",
    at: { fight: 3, deck: ["lamp", "brace"], foes: [{ does: "Strike" }], rime: 3 },
    holds: (row) => expect(row).toEqual(["brace@1"]),
  },
);

both(
  "a card that lifts the cards to its right laid before them (LN89, LN90)",
  {
    what: "a Cairn and two Picks against two Diggers: the Cairn in the first place of the row",
    at: { fight: 3, deck: ["cairn", "pick", "pick", "brace"], foes: [{ does: "Stand Firm" }, { does: "Stand Firm" }] },
    holds: (row) => {
      expect(kinds(row)[0]).toBe("cairn");
      expect(blockOf(row, "cairn")).toBe(1);
    },
  },
  {
    what: "one block free, the last Digger at 2 health about to strike, a Cairn and a Pick",
    at: { fight: 3, deck: ["cairn", "pick"], pile: RUN, foes: [{ hp: 2, does: "Strike" }], rime: 3 },
    unhurt: true,
  },
);

both(
  "Drive Home laid right of the Cairns it counts (promise 25)",
  {
    what: "two Cairns standing on blocks 1 and 2, the Great Tor at 30, and Drive Home and a Brace in hand",
    at: { fight: 7, deck: ["cairn", "cairn", "drive", "brace", "wall"], built: [{ kind: "cairn", at: 0 }, { kind: "cairn", at: 1 }], foes: [{ hp: 30, does: "Gather" }] },
    holds: (row) => {
      expect(kinds(row)).toContain("drive");
      expect(blockOf(row, "drive")).toBeGreaterThan(2);
    },
  },
  {
    what: "no Cairn, no wall, the Great Tor at full health about to Slam for 14, which snaps back 6 at a hit, Drive Home and a Brace",
    at: { fight: 7, deck: ["drive", "brace"], foes: [{ does: "Slam" }] },
    holds: (row) => {
      expect(kinds(row)).not.toContain("drive");
      expect(kinds(row)).toContain("brace");
    },
  },
);

both(
  "Raise the Fold set before the walls it mends (promise 28)",
  {
    // 2026-12-23: a run's deck behind the hand, since a wall under the Fold hits or is mended by where a card is laid, and
    // the Brace alone was one card a turn to lay.
    what: "two drystone walls standing, the Great Tor at full health, and the Fold in hand",
    at: { fight: 7, deck: ["wall", "wall", "fold", "brace"], pile: RUN, built: [{ kind: "wall", at: 0, health: 6 }, { kind: "wall", at: 1, health: 6 }], foes: [{ does: "Gather" }] },
    holds: (row) => expect(kinds(row)).toContain("fold"),
  },
  {
    what: "no wall in the deck, one block free, the last Digger at 2 health about to strike, the Fold and a Pick",
    at: { fight: 3, deck: ["fold", "pick"], pile: RUN.filter((k) => k !== "wall" && k !== "rampart"), foes: [{ hp: 2, does: "Strike" }], rime: 3 },
    unhurt: true,
  },
);

both(
  "Temper set before the worked edges it lifts (promise 29)",
  {
    what: "a deck of worked edges against the Great Tor at full health, gathering, with a wall standing",
    // A3 r2 (bold R1): Keld's Heirlooms are the worked edges, since under the bar "card" no metal works an edge.
    at: { fight: 7, deck: ["temper", ["heirloom", 2], ["heirloom", 2], "wall"], built: [{ kind: "wall", at: 0, health: 6 }], foes: [{ does: "Gather" }] },
    holds: (row) => {
      expect(kinds(row)).toContain("temper");
      for (const b of blocksOf(row, "heirloom")) expect(blockOf(row, "temper")).toBeLessThan(b);
    },
  },
  {
    what: "no worked edge in the deck, one block free, the last Digger at 2 health about to strike, Temper and a Pick",
    at: { fight: 3, deck: ["temper", "pick"], pile: RUN, foes: [{ hp: 2, does: "Strike" }], rime: 3 },
    unhurt: true,
  },
);

both(
  "a card laid over a thing standing on a full course (promise 26)",
  {
    what: "four walls standing, the last Digger at 2 health about to strike, and a Pick",
    at: { fight: 3, deck: ["wall", "wall", "wall", "wall", "pick"], built: [0, 1, 2, 3].map((at) => ({ kind: "wall" as const, at, health: 6 })), foes: [{ hp: 2, does: "Strike" }] },
    holds: (row) => expect(row).toEqual([expect.stringMatching(/^pick@[1234]$/)]),
  },
  {
    what: "four walls standing, a Digger at full health about to strike for 7, which the walls take, and only a Brace",
    at: { fight: 3, deck: ["wall", "wall", "wall", "wall", "brace"], built: [0, 1, 2, 3].map((at) => ({ kind: "wall" as const, at, health: 6 })), foes: [{ does: "Strike" }] },
    holds: (row) => expect(row).toEqual([]),
  },
);

// ---- a foe's fall is worth more than the light that stands against it (value.ts `lightWorth`) ----------------------------

describe("a card laid to fell a foe a light stands against", () => {
  // The state the job's pilot met on dev seed 1000045 (regular), the Great Tor's sixth turn: a Lampstone beside the
  // course, the Tor at 103, a wolf at 8 and one at 5 behind it, three Braces, a Chisel and two Picks in hand, the face's
  // ore dug out. The Chisel on the last block strikes the farthest foe, the wolf at 5, and fells it before it bites. Every
  // pilot held it with the block free: the leaf priced the light by the hits of every foe behind the front, with no
  // bound, so the wolf's fall cost the leaf 16 and gave it 9 (count.ts in the seat's scratch: 4 such Works in 100 runs).
  const saved = JSON.parse(readFileSync(new URL("./fixtures/a2-chisel-held.json", import.meta.url), "utf8")) as { readonly made: string; readonly state: GameState };
  for (const pilot of PILOTS)
    it(`plainly right: ${pilot.name} lays the Chisel that fells the wolf at 5 (it laid ${saved.made})`, () => {
      expect(kinds(rowOf(pilot.bot(), saved.state))).toContain("chisel");
    }, 60_000);
});

// ---- a card that lifts what follows moved past one card to lift the next (row.ts `swapped`) ----------------------------

describe("a Chisel laid where it lifts the card worth lifting", () => {
  // The state the job's pilot met on dev seed 1000101 (regular), the Ice Cave's sixth turn: a Chisel, a wall and two
  // Braces laid, the Thaw and two wolves. It laid "Chisel, wall, Brace, Brace", where "wall, Chisel, Brace, Brace" is
  // better on every public sample by 3 health and at its own leaf: the search swapped a card only to move one that lifts
  // before one it lifts, never past one, and at a beam of 10 with no probe it never met the better row (3 Works in 100
  // runs). The measuring player's probe found it.
  const saved = JSON.parse(readFileSync(new URL("./fixtures/a2-wall-first.json", import.meta.url), "utf8")) as { readonly made: string; readonly state: GameState };
  for (const pilot of PILOTS)
    it(`plainly wrong: ${pilot.name} does not lay ${saved.made}`, () => {
      expect(rowOf(pilot.bot(), saved.state).join(", ")).not.toBe(saved.made);
    }, 60_000);
});

// ---- a card taken between fights (the run policy; LN164) --------------------------------------------------------------

describe("the run's first choice: a road's card taken (promise 31; content firstChoice, LN122)", () => {
  // The run policy read a card by its face, and every delve face is empty (the course fires the card): every card scored
  // its width's cost and the take below a skip, so every harness player skipped every reward and the first morning (the
  // job: 0 of some 600 offers; notes/delve-balance/his-runs.md: 0 of 6,645). A card its module fires now has a feature of
  // its own, which the game's fitted table (players/run-policy.json, sim:fit) values.
  const opening = (): GameState => newRun(pack, { seed: seed(1), difficulty: "hard" });
  const table = loadTable(`${YARD}games/delve/players/run-policy.json`);

  it("plainly right: with the game's run policy the pilot takes one of the three, not the skip", () => {
    const s = opening();
    const best = runChoice(pack, observe(pack, s), { weights: table.weights, rates: table.rates })[0]!;
    expect(best.legal.action.t).toBe("takeCard");
  });

  it("plainly wrong: no card the course fires reads as nothing to the run policy", () => {
    for (const card of ["delve_drive", "delve_fold", "delve_temper"]) expect(cardFeatures(pack, card, false, table.rates, deckShares(observe(pack, opening())))[moduleCardKey(card)]).toBe(1);
  });
});

// ---- the forge between fights (promise 23; ask T5-forge-fold) ---------------------------------------------------------

describe("the forge raises the Raise the Fold that counts, never the other (rule course.fold-strike: two Folds do not add up)", () => {
  /** A run holding two Folds, one raised, and ore for one raise, at the forge's offers. */
  function twoFolds(): { readonly run: GameState["run"]; readonly offered: readonly LegalAction[] } {
    const s = newRun(pack, { seed: seed(1), difficulty: "hard", deck: (["fold", "fold", "wall", "wall", "pick"] as const).map((k, i) => ({ card: kindId(k), upgraded: false, tier: k === "fold" && i === 1 ? 2 : 1 })) });
    const folds = Object.values(s.run.deck).filter((c) => c.card === kindId("fold"));
    const offered = folds.map((c) => ({ key: `mech:${COURSE}:raise:${c.uid}`, action: { t: "mech", id: COURSE, payload: `raise:${c.uid}` } }) as unknown as LegalAction);
    return { run: s.run, offered };
  }
  const plan: RunPlan = { road: "mason", grants: [], forge: ["fold", "wall"], raisedCap: null };

  it("plainly right: the forks' run player raises the Fold at bluesilver, the one the Work counts", () => {
    const { run, offered } = twoFolds();
    const a = forgeChoice(pack, run, plan, offered)!;
    const uid = Number(/raise:(\d+)/.exec(a.key)![1]) as CardUid;
    expect(run.deck[uid]!.tier).toBe(2);
  });

  it("plainly wrong: it never raises the stone Fold, which the Work does not count while the other stands", () => {
    const { run, offered } = twoFolds();
    const stone = offered.filter((a) => run.deck[Number(/raise:(\d+)/.exec(a.key)![1]) as CardUid]!.tier === 1);
    expect(forgeChoice(pack, run, plan, stone)).toBeNull();
  });

  // The pilot on the prior or a fitted run policy takes a module's first act between fights (sim run-policy.ts
  // HUB_FIRST): the forge's first offer is its choice.
  /** The Folds the forge offers, in its order, by tier, with ore of both metals. */
  const foldOffers = (): number[] => {
    const { run } = twoFolds();
    const inst = (o: { readonly payload: string }) => run.deck[Number(/raise:(\d+)/.exec(o.payload)![1]) as CardUid]!;
    return forgeMenu(pack, run, { ore: { 2: 10, 3: 10 } }).filter((o) => inst(o).card === kindId("fold")).map((o) => inst(o).tier);
  };

  // A3 r1 (cap 5, LN167 R3: copies add, 2026-12-12): with every Fold counting, neither is passed over, and the forge
  // offers them in its own order; the order above holds on the switch's other arm, where only the larger counts.
  const largestOnly = (() => {
    const t = pack.content.tuning as typeof pack.content.tuning & { readonly mech: { readonly course: object } };
    return { ...pack, content: { ...pack.content, tuning: { ...t, mech: { ...t.mech, course: { ...t.mech.course, foldCopies: "largest" } } } as typeof pack.content.tuning } };
  })();
  const foldOffersOn = (g: typeof pack): number[] => {
    const { run } = twoFolds();
    const inst = (o: { readonly payload: string }) => run.deck[Number(/raise:(\d+)/.exec(o.payload)![1]) as CardUid]!;
    return forgeMenu(g, run, { ore: { 2: 10, 3: 10 } }).filter((o) => inst(o).card === kindId("fold")).map((o) => inst(o).tier);
  };

  it("plainly right: of the Folds, where only the larger counts, the forge offers first the one that counts, which a player taking the first offer raises", () => {
    expect(foldOffersOn(largestOnly)[0]).toBe(2);
  });

  it("plainly wrong: where only the larger counts, the stone Fold is offered only after the Fold that counts; where every Fold counts, both are offered", () => {
    expect(foldOffersOn(largestOnly)).toEqual([2, 1]);
    expect([...foldOffers()].sort()).toEqual([1, 2]);
  });
});
