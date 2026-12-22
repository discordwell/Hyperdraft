// The weighing (unit debt-hub; mechanics/debt/weigh.ts; LN345, LN322, LN323): the road ahead read from the map, the
// rule that makes the table of what a fight costs, the chance a line holds a god's feat, and what a blessing is worth
// against its debt for a deck, an act and the debts she owes.

import { describe, expect, it } from "vitest";
import type { ActNo, Game, GameState, Json, MapState, MapStop, StopKind } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, cardId, caseId, contentHash, initialRun, seed, stopId } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { debtRunInit } from "../mechanics/debt/run.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { fightCostTable, featChance, linePerTurn, roadAhead, sessionLife, shareOf, weighBlessing, weighKeeping } from "../mechanics/debt/weigh.ts";
import type { Bar, DebtRun, DebtTuning } from "../mechanics/types.ts";
import { DEBT, emptyBar } from "../mechanics/types.ts";
import { FX, PLAIN_STARTER, fixture, withContent, withTuning } from "./helpers/fixture.ts";

// ---- a run on a road of one stop a row ----------------------------------------------------------------------------------

const KINDS = {
  first: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 0 },
  fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 6 },
  hard: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 3 },
  stash: { does: { does: "prize", relics: 2 }, word: "Stash", weight: 2 },
  rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 2 },
  shop: { does: { does: "fence" }, word: "Shop", weight: 2 },
} as const;
/** Every kind of stop, a Rest at row 5 and the last Rest at row 10, then the boss. */
const ROAD: readonly StopKind[] = ["first", "fight", "stash", "fight", "fight", "rest", "hard", "fight", "shop", "fight", "rest"];
const STASH = 0;
const REST = 5;
const LAST_REST = 10;

const onMap = (game: Game): Game =>
  withContent((c) => ({ ...c, map: { kinds: KINDS, last: { word: "Boss" }, rows: ROAD.length, width: [1, 1], spacing: { through: { 0: "first" } } }, acts: [c.acts[0], { ...c.acts[0], act: 2 }, { ...c.acts[0], act: 3 }] }), game);
const game3 = onMap(fixture);
const tuned = (d: Partial<DebtTuning>): Game => onMap(withTuning({}, fixture, d));

function roadMap(act: ActNo, at: number | null): MapState {
  const stops: MapStop[] = ROAD.map((kind, row) => ({ id: stopId(row, 0), row, col: 0, kind, case: kind === "hard" ? caseId(FX.hard) : kind === "first" || kind === "fight" ? caseId(FX.rail) : null, to: [stopId(row + 1, 0)] }));
  stops.push({ id: stopId(ROAD.length, 0), row: ROAD.length, col: 0, kind: LAST_STOP, case: null, to: [] });
  return { act, stops, at: at === null ? null : stopId(at, 0), taken: at === null ? [] : stops.slice(0, at + 1).map((s) => s.id), passed: [] };
}

type At = { readonly act?: ActNo; readonly deck?: readonly string[]; readonly debt?: (r: DebtRun) => DebtRun; readonly hp?: number };

function boardAt(game: Game, row: number | null, o: At = {}): GameState {
  const run = initialRun(game, { seed: seed(1), difficulty: "regular", forced: {}, deck: (o.deck ?? STARTER).map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })), hp: o.hp ?? 70, gold: 99, relics: [], flags: [] });
  run.act = o.act ?? 1;
  run.map = roadMap(run.act, row);
  run.closed = [caseId(FX.rail)];
  const r = debtRunInit(game, run);
  run.mech = { ...run.mech, [DEBT]: (o.debt?.(r) ?? r) as unknown as Json };
  return { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
}

const debtOf = (s: GameState): DebtRun => s.run.mech![DEBT] as unknown as DebtRun;

/** Decks: the starter; a plain starter (before LN661) and a deep spin package; the same and a deep grind package, so each is of one kind. */
const SPIN = [...PLAIN_STARTER, "five_forty", "five_forty", "three_sixty", "three_sixty", "nine_hundred", "frontside_180", "kick_turn", "carve"];
const GRIND = [...PLAIN_STARTER, "long_rail", "long_rail", "fifty_fifty", "fifty_fifty", "boardslide", "smith", "darkslide", "dig_in"];

const bar = (b: Partial<Bar>): Bar => ({ ...emptyBar(), ...b });

describe("the road ahead", () => {
  it("reads the rest of the act from its map, row by row, then the boss, then each later act as its map rules lay it", () => {
    const road = roadAhead(game3, boardAt(game3, REST).run);
    const act1 = road.filter((f) => f.act === 1);
    // Rows 6 to 10: a hard fight, two fights, a shop and a Rest; then the boss.
    expect(act1).toEqual([
      { act: 1, tier: "hard", n: 1 },
      { act: 1, tier: "plain", n: 1 },
      { act: 1, tier: "plain", n: 1 },
      { act: 1, tier: "boss", n: 1 },
    ]);
    // A later act: row 0 holds the first fight, the last row a Rest (core's default), the rows between their kinds by
    // weight where each may stand; and its boss.
    const act2 = road.filter((f) => f.act === 2);
    expect(act2.at(-1)).toEqual({ act: 2, tier: "boss", n: 1 });
    const plain = act2.filter((f) => f.tier === "plain").reduce((a, f) => a + f.n, 0);
    const hard = act2.filter((f) => f.tier === "hard").reduce((a, f) => a + f.n, 0);
    expect(plain).toBeGreaterThan(3);
    expect(plain).toBeLessThan(ROAD.length);
    expect(hard).toBeGreaterThan(0.5);
    expect(road.filter((f) => f.act === 3).at(-1)).toEqual({ act: 3, tier: "boss", n: 1 });
    // At the last Rest only the boss is left in the act.
    expect(roadAhead(game3, boardAt(game3, LAST_REST).run).filter((f) => f.act === 1)).toEqual([{ act: 1, tier: "boss", n: 1 }]);
  });

  it("LN345: the rule that makes the table of what a fight costs: each act's and tier's mean health taken, a lost fight counted at all it began with", () => {
    const t = fightCostTable([
      { act: 1, tier: "plain", hpBefore: 70, hpLost: 6, lost: false },
      { act: 1, tier: "plain", hpBefore: 64, hpLost: 10, lost: false },
      { act: 2, tier: "boss", hpBefore: 30, hpLost: 30, lost: true },
      { act: 2, tier: "boss", hpBefore: 50, hpLost: 12, lost: false },
    ]);
    expect(t["1"].plain).toBe(8);
    expect(t["2"].boss).toBe(21);
    expect(t["1"].hard).toBeNull();
  });
});

describe("the chance a line holds the feat", () => {
  it("is none for a deck that prints nothing, and a deep spin line holds the Carver's Ultimate more often than another god's feat", () => {
    expect(featChance("session", 1, "spin", emptyBar(), [], true)).toBe(0);
    const spin = bar({ spin: 4 });
    expect(featChance("session", 1, "spin", spin, [], true)).toBeGreaterThan(0.4);
    expect(featChance("session", 1, "grind", spin, [], true)).toBe(0);
    // Any kind pays any god in the codex arm.
    expect(featChance("codex", 1, "grind", spin, [], true)).toBeCloseTo(featChance("session", 1, "spin", spin, [], true), 6);
  });

  it("asks the act's feat: the 4x4 in Act 2 and the Groove from Act 3 are rarer than Act 1's", () => {
    const mix = bar({ spin: 4, grind: 2, hands: 2, flip: 2 });
    const a1 = featChance("session", 1, "spin", mix, [], true);
    const a2 = featChance("session", 2, "spin", mix, [], true);
    const a3 = featChance("session", 3, "spin", mix, [], true);
    expect(a1).toBeGreaterThan(a2);
    expect(a2).toBeGreaterThan(a3);
    expect(a3).toBeGreaterThan(0);
  });

  it("in Act 1 a feat the gods have seen counts for nothing, and the rule's switch turns it off", () => {
    const mix = bar({ spin: 4, grind: 2, hands: 2, flip: 2 });
    expect(featChance("session", 1, "spin", mix, ["ultimate-spin", "hatTrick"], true)).toBe(0);
    expect(featChance("session", 1, "spin", mix, ["ultimate-spin"], true)).toBeGreaterThan(0);
    expect(featChance("session", 1, "spin", mix, ["ultimate-spin", "hatTrick"], false)).toBeGreaterThan(0);
    expect(featChance("session", 2, "spin", mix, ["ultimate-spin", "hatTrick"], true)).toBeGreaterThan(0);
  });

  it("reads the deck's symbols a card, a hand's worth to a line", () => {
    // LN661: the starter's one trick of each kind, five cards of ten drawn a turn: half a symbol of each.
    expect(linePerTurn(game3, boardAt(game3, REST).run)).toEqual({ spin: 0.5, grind: 0.5, hands: 0.5, flip: 0.5 });
    expect(linePerTurn(game3, boardAt(game3, REST, { deck: PLAIN_STARTER }).run)).toEqual(emptyBar());
    const spin = linePerTurn(game3, boardAt(game3, REST, { deck: SPIN }).run);
    expect(spin.spin).toBeGreaterThan(2);
    expect(spin.grind).toBe(0);
  });
});

describe("what a blessing is worth against its debt", () => {
  it("LN323, LN324: a deck that prints nothing (the starter before LN661) weighs every blessing below its debt at the stash: it can land no feat to pay", () => {
    const s = boardAt(game3, STASH, { deck: PLAIN_STARTER });
    for (const id of ["frenzy", "callus", "more", "foresight"] as const) expect(weighBlessing(game3, s.run, debtOf(s), id), id).toBeLessThan(DEBT_TUNING.weigh.margin);
  });

  it("session: a deck weighs its own god's blessing above another god's, and a deep spin deck takes the Carver's", () => {
    const spin = boardAt(game3, STASH, { deck: SPIN });
    expect(weighBlessing(game3, spin.run, debtOf(spin), "frenzy")).toBeGreaterThan(DEBT_TUNING.weigh.margin);
    expect(weighBlessing(game3, spin.run, debtOf(spin), "frenzy")).toBeGreaterThan(weighBlessing(game3, spin.run, debtOf(spin), "callus"));
    const grind = boardAt(game3, STASH, { deck: GRIND });
    expect(weighBlessing(game3, grind.run, debtOf(grind), "callus")).toBeGreaterThan(weighBlessing(game3, grind.run, debtOf(grind), "frenzy"));
  });

  it("a blessing is worth less late in the run, and less with a debt to the same god already owed", () => {
    const early = boardAt(game3, STASH, { deck: SPIN });
    const late = boardAt(game3, LAST_REST, { act: 3, deck: SPIN });
    expect(weighBlessing(game3, late.run, debtOf(late), "frenzy")).toBeLessThan(weighBlessing(game3, early.run, debtOf(early), "frenzy"));
    const owing = boardAt(game3, STASH, { deck: SPIN, debt: (r) => ({ ...r, blessings: [{ id: "edge", god: "spin", act: 1, debt: 1, awake: false }], owed: [{ id: 1, god: "spin", blessing: "edge", act: 1, from: "stash" }], nextId: 2 }) });
    expect(weighBlessing(game3, owing.run, debtOf(owing), "frenzy")).toBeLessThan(weighBlessing(game3, early.run, debtOf(early), "frenzy"));
  });

  it("a debt's life: its Bailiff costs more the less the deck can pay, and the cut stops at the floor", () => {
    const spin = boardAt(game3, STASH, { deck: SPIN });
    // A deck that can land no feat (LN661's starter lands a Hat Trick on some hands).
    const starter = boardAt(game3, STASH, { deck: PLAIN_STARTER });
    const paying = sessionLife(game3, spin.run, debtOf(spin), { god: "spin", heldBefore: 0, ahead: 0 });
    const never = sessionLife(game3, starter.run, debtOf(starter), { god: "spin", heldBefore: 0, ahead: 0 });
    expect(never.paid).toBe(0);
    expect(never.awake).toBe(0);
    expect(paying.paid).toBeGreaterThan(0.9);
    expect(never.cost).toBeGreaterThan(paying.cost);
    // Never paid, the cut takes her most health down to the floor and no further.
    const hits = sessionLife(withTuning({}, game3, { cut: { maxHp: 0, floor: 30 } }), starter.run, debtOf(starter), { god: "spin", heldBefore: 0, ahead: 0 }).cost;
    expect(never.cost - hits).toBeCloseTo(70 - 30, 6);
  });

  it("codex: any kind pays any god and a blessing works at once, so a grind deck weighs the Carver's blessing above the session arm does; its price is counted", () => {
    const codex = tuned({ bargain: "codex" });
    const s = boardAt(codex, STASH, { deck: GRIND });
    const session = boardAt(game3, STASH, { deck: GRIND });
    expect(weighBlessing(codex, s.run, debtOf(s), "frenzy")).toBeGreaterThan(weighBlessing(game3, session.run, debtOf(session), "frenzy"));
    const dear = tuned({ bargain: "codex", codex: { ...DEBT_TUNING.codex, priceHp: 60, priceMaxHp: 60 } });
    expect(weighBlessing(dear, boardAt(dear, STASH, { deck: GRIND }).run, debtOf(s), "frenzy")).toBeLessThan(weighBlessing(codex, s.run, debtOf(s), "frenzy"));
  });

  it("each blessing saves a share of a fight from its own numbers, so a tuning that moves a number moves its worth", () => {
    expect(shareOf("session", "frenzy", DEBT_TUNING)).toBeCloseTo(0.25, 6);
    const more = { ...DEBT_TUNING, blessings: { ...DEBT_TUNING.blessings, frenzy: { energy: 2 } } };
    expect(shareOf("session", "frenzy", more)).toBeCloseTo(0.5, 6);
    for (const id of ["frenzy", "edge", "bloodIn", "callus", "overgrowth", "regrowth", "more", "again", "afterglow", "foresight", "loophole", "upTheSleeve"] as const) {
      expect(shareOf("session", id, DEBT_TUNING), id).toBeGreaterThan(0);
      expect(shareOf("session", id, DEBT_TUNING), id).toBeLessThan(1);
    }
  });

  it("the hand-back's weighing: keeping a blessing still asleep is worth less than nothing to a deck that cannot pay it, and more to one that can", () => {
    const owe = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "frenzy", god: "spin", act: 1, debt: 1, awake: false }], owed: [{ id: 1, god: "spin", blessing: "frenzy", act: 1, from: "stash" }], nextId: 2 });
    const starter = boardAt(game3, REST, { debt: owe });
    const spin = boardAt(game3, REST, { deck: SPIN, debt: owe });
    expect(weighKeeping(game3, starter.run, debtOf(starter), 1)).toBeLessThan(0);
    expect(weighKeeping(game3, spin.run, debtOf(spin), 1)).toBeGreaterThan(weighKeeping(game3, starter.run, debtOf(starter), 1));
    expect(weighKeeping(game3, spin.run, debtOf(spin), 99)).toBe(0);
  });
});
