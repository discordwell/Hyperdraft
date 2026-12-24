// Enemy sentences say what the pattern does, and the simulator holds them to it.

import { describe, expect, it } from "vitest";
import type { ActionDef, ActionId, CaseDef, EnemyId, EnemySlot, FlagId, Game, PatternDef } from "@yard/core";
import { actionId, caseId, enemiesOfCase, enemyId, enemyMaxHp, stepKey, wordsOf } from "@yard/core";
import { BIG_SAL, CUFFLINK, GOON, MUGGER, RAGMAN, READ_THE_DEBTS, noir } from "@yard/content-noir";
import type { Behaviour, Claim } from "../src/behaviour.ts";
import { aboutPercent, describeEnemy, describePattern, foeHealth, foeOrder, healthBy, healthMet, longRunShares, movesAhead, pickOdds, plainSentence } from "../src/behaviour.ts";
import { foeMoves, moveDoes } from "../src/said.ts";
import type { Sighting, Track } from "../src/simulate.ts";
import { SEEDS, TURN_CAP, checkClaim, simulateFights } from "../src/simulate.ts";

const text = (id: EnemyId) => describeEnemy(noir, noir.content.enemies[id]!).sentences.map(plainSentence).join(" ");
const track = (...xs: ActionId[]): Track => ({ actions: new Map(xs.map((x, i) => [i, x])), shown: [], flags: new Set(), pieces: new Set() });
/** The claims of a Behaviour checked the way checks.ts claimResults checks them, with its swaps mapped back. */
const results = (b: Behaviour, tracks: readonly Track[]) => {
  const swaps = new Map<ActionId, ActionId[]>();
  for (const [to, from] of b.swapsBack) swaps.set(from, [...(swaps.get(from) ?? []), to]);
  return b.claims.map((c) => checkClaim(c, tracks, swaps));
};

describe("enemy sentences", () => {
  it("state fixed behaviour exactly", () => {
    // tune-attrition (2026-12-05): he swings from his first turn and grows (ruling 17).
    expect(text(MUGGER)).toBe("Every turn: Swing: 4 damage and gains 2 Grit.");
    expect(text(BIG_SAL)).toBe(
      // An action is written out the first time a page names it and by name after (tune-fights, 2026-12-06).
      "Always opens with Shakedown 13, then repeats in order: Call the Boys: 1 Goon arrives, up to 1 Goon, then Count the Money: gains 10 Block and 4 Grit, then Count the Money again. Once the step “The ledger” fills, Hesitate replaces Call the Boys.",
    );
  });

  it("say what a case's own swap does and which step makes it (the owner's late notes, 2026-12-06, item 10: Mayor Hale's \"Harrow Endures, Alone\" was named and never said)", () => {
    // Act 3's Hale went with the Spur (Her Mark 4c, C10); the Choir's Stop the singing swaps the Choristers' move. Hymnal
    // 14 on this tuning.
    expect(text(enemyId("chorister"))).toContain("In The Athenaeum Choir, once the step “Stop the singing” fills, Hymnal 14 replaces Hold the Note for the rest of the fight.");
  });

  // Regression (2026-12-22): a page said "HP 22" of an enemy whose plate in the fight said 33: Act 2's people have more
  // each day, and an elite of Act 1 has less on an early one.
  it("say what health a foe has, from the least to the most where the day changes it, and never a number no fight gives", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      for (const e of Object.values(noir.content.enemies)) {
        const cases = Object.values(noir.content.cases).filter((c) => enemiesOfCase(noir.content, c).has(e.id));
        // One who only gets up inside a fight is in no case's own rows.
        const met = new Set(cases.length === 0 ? [enemyMaxHp(noir, { difficulty }, e)] : cases.flatMap((c) => Array.from({ length: 12 }, (_, i) => enemyMaxHp(noir, { difficulty, day: i + 1 }, e, c))));
        expect(healthMet(noir, e, difficulty), e.id).toEqual([Math.min(...met), Math.max(...met)]);
      }
    }
    const torpedo = noir.content.enemies[enemyId("torpedo")]!;
    expect(foeHealth(noir, torpedo)).toEqual({ regular: healthMet(noir, torpedo, "regular").join(" to "), hard: null, byDay: true });
    expect(foeHealth(noir, noir.content.enemies[BIG_SAL]!)).toEqual({ regular: expect.stringMatching(/^\d+ to \d+$/), hard: expect.stringMatching(/^\d+ to \d+$/), byDay: true });
    expect(foeHealth(noir, noir.content.enemies[RAGMAN]!)).toEqual({ regular: "240", hard: "264", byDay: false });
    expect(healthBy(noir, torpedo)).toBe("How much depends on the case and the day you go in.");
    // Mothlight, 2026-12-22: a foe that stands alone has more, whatever the day.
    const cases = Object.fromEntries(Object.entries(noir.content.cases).map(([id, { grows: _g, ...c }]) => [id, c])) as typeof noir.content.cases;
    expect(healthBy({ ...noir, words: { ...wordsOf(noir), encounter: "fight" }, content: { ...noir.content, cases } }, torpedo)).toBe("How much depends on the fight.");
  });

  // Regression (2026-12-22): the page gave Regular's hits alone, so a player on Hard read a number no foe hit for.
  it("say what a move does on Hard where Hard has its own of it, and nothing more where it does not", () => {
    const mugger = noir.content.enemies[MUGGER]!;
    const actions = mugger.pattern.actions.map((a) => ({ ...a, hardEffect: a.effect.map((op) => (op.op === "attack" ? { ...op, amount: 5 } : op)) }));
    const pattern = { ...mugger.pattern, actions: actions as unknown as PatternDef["actions"] };
    expect(describePattern(noir, pattern).sentences.map(plainSentence)).toEqual(["Every turn: Swing: 4 damage and gains 2 Grit.", "On Hard: Swing: 5 damage and gains 2 Grit."]);
    const same = { ...mugger.pattern, actions: mugger.pattern.actions.map((a) => ({ ...a, hardEffect: a.effect })) as unknown as PatternDef["actions"] };
    expect(describePattern(noir, same).sentences).toHaveLength(1);
  });

  // Regression (review R37): the page said "each turn ... about 65% Punch", the long-run share, while a Goon's first pick,
  // the one every Goon shows and the only one 29% of them live to show, is an even chance.
  it("state random behaviour as rough odds with its never-twice rule, the first pick apart (section 6.4's Goon)", () => {
    expect(text(GOON)).toBe(
      "On its first turn it picks at random: Punch 9 (about 50%) or Grab: 4 damage and 2 Exposed on you (about 50%). After that, each turn it picks at random: Punch (about 65%) or Grab (about 35%). It never uses Grab twice in a row.",
    );
  });

  it("long-run shares honour never twice in a row", () => {
    const [punch, grab] = longRunShares([
      { action: actionId("punch"), weight: 1, notTwice: false },
      { action: actionId("grab"), weight: 1, notTwice: true },
    ]);
    expect(punch).toBeCloseTo(2 / 3, 6);
    expect(grab).toBeCloseTo(1 / 3, 6);
    expect([aboutPercent(2 / 3), aboutPercent(0.01), aboutPercent(0.996)]).toEqual([65, 1, 100]);
  });

  it("give a first pick apart only when its odds read differently from the later ones", () => {
    const a = actionId("a");
    const b = actionId("b");
    expect(pickOdds([{ action: a, weight: 1, notTwice: false }, { action: b, weight: 1, notTwice: true }]).first).toEqual([0.5, 0.5]);
    // Without "never twice in a row" every pick has the same odds: one sentence (the Wine Cellar's rats).
    expect(pickOdds([{ action: a, weight: 1, notTwice: false }, { action: b, weight: 3, notTwice: false }]).first).toBeNull();
    // After an opener the pick is "on its next turn", and each part is claimed over its own actions.
    const opened = describePattern(noir, { actions: [{ id: a, name: "A", effect: [] }, { id: b, name: "B", effect: [] }], opener: [b], then: { kind: "pick", options: [{ action: a, weight: 1, notTwice: true }, { action: b, weight: 1, notTwice: false }] }, swaps: [] });
    expect(opened.sentences.map(plainSentence)).toEqual(["Always opens with B. On its next turn it picks at random: A (about 50%) or B (about 50%).", "After that, each turn it picks at random: A (about 35%) or B (about 65%).", "It never uses A twice in a row."]);
    expect(opened.claims.filter((c) => c.kind === "odds").map((c) => [c.action, c.percent, c.from, c.through])).toEqual([[a, 50, 1, 1], [b, 50, 1, 1], [a, 35, 2, null], [b, 65, 2, null]]);
  });
});

// Regression (2026-12-22, the owner in BRIEF 5.95: "explain how the mechanic where the enemy decides when it's going to
// try to eat works"): a foe's page in every game gave its moves, and none said in what order they come.
describe("how a foe picks its next move, its moves named only", () => {
  const order = (id: EnemyId) => foeOrder(noir, noir.content.enemies[id]!);
  /** A pattern of moves by letter: `A7` is the move A hitting for 7, so A7 and A9 are one move that grows. */
  const said = (opener: string, round: string): string => {
    const ids = `${opener} ${round}`.split(" ").filter((x, i, all) => x !== "" && all.indexOf(x) === i);
    const hit = noir.content.enemies[GOON]!.pattern.actions.find((a) => a.effect.some((op) => op.op === "attack"))!.effect;
    const actions = ids.map((x) => ({ id: actionId(x.toLowerCase()), name: x[0]!, effect: x.length === 1 ? [] : hit.map((op) => (op.op === "attack" ? { ...op, amount: Number(x.slice(1)) } : op)) }));
    const list = (xs: string) => xs.split(" ").filter((x) => x !== "").map((x) => actionId(x.toLowerCase()));
    return foeOrder(noir, { pattern: { actions, opener: list(opener), then: { kind: "cycle", order: list(round) }, swaps: [] } as unknown as PatternDef });
  };

  it("says a round, an opening, a single move and a random pick with its odds", () => {
    expect(order(MUGGER)).toBe("It does the same every turn: Swing.");
    expect(order(GOON)).toBe("It picks its first move at random: Punch (about 50%) or Grab (about 50%). From then on: Punch (about 65%) or Grab (about 35%). It never uses Grab twice in a row.");
    expect(said("", "A B")).toBe("Its moves go in order: A, then B, then round again.");
    expect(said("A B", "C D")).toBe("It opens with A, then B. After that its moves go in order: C, then D, then round again.");
    expect(said("A", "B")).toBe("It opens with A. After that it uses B every turn.");
  });

  it("reads an opening that ends as the round does as a part of the round, and a move that grows as one move", () => {
    expect(said("S", "B C S")).toBe("Its moves go in order: S, then B, then C, then round again.");
    // Only Skating writes a hit that grows as an action a round: The Provost's opening is 27 moves long.
    expect(said("W P7 C W P9 C W P11 C", "W P13 C")).toBe("Its moves go in order: W, then P, then C, then round again.");
    expect(said("S P7 C P9 C", "P11 C")).toBe("It opens with S. After that its moves go in order: P, then C, then round again.");
  });

  it("tells two moves of one name apart by what they do", () => {
    // SCP-914's 1:1 calls one more in, and in its round mends.
    expect(said("A", "B A7")).toBe("It opens with A. After that its moves go in order: B, then A 7, then round again.");
  });

  it("says what changes it", () => {
    expect(order(RAGMAN)).toContain("Once the step “Read out their debts” fills, Two Hooks replaces Call Another Debtor, Hooked Pole replaces Collect, and Hesitate replaces Call a Debtor.");
  });
});

/** A list that is known to hold something. */
const some = <T>(xs: readonly T[]): readonly [T, ...T[]] => xs as readonly [T, ...T[]];

// Regression (the lead of Hyperdraft, 2026-12-23): a foe that a fight starts further on in its order (core `EnemySlot`:
// `opensOn`, `skip`) was told as one that begins at the top, which Only Skating's Lord Alabaster never does.
describe("where its fights have a foe start", () => {
  type Slot = Pick<EnemySlot, "opensOn" | "opensWith" | "hardOpensWith" | "skip">;
  const foe = enemyId("planted");
  const [a, b, c, w] = ["a", "b", "c", "w"].map((x) => actionId(x)) as [ActionId, ActionId, ActionId, ActionId];
  const move = (id: ActionId): ActionDef => ({ id, name: id.toUpperCase(), effect: [{ op: "attack", amount: 1, times: 1 }] });
  const top: Slot = {};
  type Met = { readonly first: readonly Slot[]; readonly later?: readonly Slot[] };
  /** Harrow with one more foe, whose order is A, then B, then C, and with these fights that bring it: each what it begins with, and what comes in later. */
  const met = (...fights: readonly Met[]): Game => {
    const base = Object.values(noir.content.cases).find((k) => k.enemies.length === 1 && k.waves.length === 0)!;
    const was = base.enemies[0]!.enemy;
    const slot = (s: Slot): EnemySlot => ({ enemy: foe, cast: null, ownStep: null, ...s });
    const cases = fights.map(({ first, later = [] }, i): CaseDef => ({
      ...(JSON.parse(JSON.stringify(base).replaceAll(`"${was}"`, `"${foe}"`)) as CaseDef),
      id: caseId(`planted_${i}`),
      enemies: first.map(slot),
      waves: later.length === 0 ? [] : [{ enemies: some(later.map(slot)), turn: 2 }],
    }));
    const pattern: PatternDef = { actions: some([a, b, c, w].map(move)), opener: [], then: { kind: "cycle", order: [a, b, c] }, swaps: [] };
    const planted = { ...noir.content.enemies[MUGGER]!, id: foe, pattern };
    return { ...noir, content: { ...noir.content, enemies: { ...noir.content.enemies, [foe]: planted }, cases: { ...noir.content.cases, ...Object.fromEntries(cases.map((k) => [k.id, k])) } } };
  };
  const of = (game: Game) => game.content.enemies[foe]!;
  const page = (game: Game): string => describeEnemy(game, of(game)).sentences.map(plainSentence).join(" ").replace(" When the fight calls for it, instead: W 1.", "");
  const order = (game: Game, next?: ActionId): string => foeOrder(game, of(game), undefined, false, next).replace(" When the fight calls for it, instead: W.", "");
  const ROUND = "Repeats in order: A 1, then B 1, then C 1.";

  it("says nothing of it where every one begins at the top, and who has it where some do not", () => {
    expect(page(met({ first: [top] }, { first: [top, top], later: [top] }))).toBe(ROUND);
    expect(page(met({ first: [top, { opensOn: b }] }))).toBe(`${ROUND} Of two together, one starts with B.`);
    expect(page(met({ first: [top] }, { first: [top, top, { skip: 2 }] }))).toBe(`${ROUND} Of three together, one starts with C.`);
    expect(page(met({ first: [top], later: [{ opensOn: b }] }))).toBe(`${ROUND} One that comes in later starts with B.`);
    expect(page(met({ first: [top] }, { first: [{ opensOn: b }] }, { first: [{ opensOn: b, skip: 1 }] }))).toBe(`${ROUND} In some fights it starts with B, or with C.`);
    // Two that stand together and both start there, or one that does so alone too, are no "one of two".
    expect(page(met({ first: [top] }, { first: [{ opensOn: b }, { opensOn: b }] }))).toBe(`${ROUND} In some fights it starts with B.`);
    expect(page(met({ first: [top, { opensOn: b }] }, { first: [{ opensOn: b }] }))).toBe(`${ROUND} In some fights it starts with B.`);
    // Once round is the top again.
    expect(page(met({ first: [{ skip: 3 }] }))).toBe(ROUND);
    expect(order(met({ first: [top, { opensOn: b }] }))).toBe("Its moves go in order: A, then B, then C, then round again. Of two together, one starts with B.");
  });

  it("tells the order from where it starts in every fight, as long as nothing else calls it in", () => {
    const every = met({ first: [{ opensOn: b }] }, { first: [{ skip: 1 }, { opensOn: b }], later: [{ opensOn: b }] });
    expect(page(every)).toBe("Repeats in order: B 1, then C 1, then A 1.");
    expect(order(every)).toBe("Its moves go in order: B, then C, then A, then round again.");
    // Whoever calls one in has it begin where the call says, which is the top where it says nothing.
    const caller = { ...noir.content.enemies[GOON]!, id: enemyId("caller"), triggers: [{ on: "death", effect: [{ op: "summon", enemy: foe, count: 1, cap: 1 }] }] } as unknown as typeof noir.content.enemies[EnemyId];
    expect(page({ ...every, content: { ...every.content, enemies: { ...every.content.enemies, [caller!.id]: caller! } } })).toBe(`${ROUND} In some fights it starts with B.`);
  });

  it("tells what every fight has it do before its order as how it opens, and otherwise says that some do", () => {
    const every = met({ first: [{ opensWith: [w], opensOn: b }] });
    expect(page(every)).toBe("Always opens with W 1, then repeats in order: B 1, then C 1, then A 1.");
    expect(order(every)).toBe("It opens with W. After that its moves go in order: B, then C, then A, then round again.");
    expect(page(met({ first: [top] }, { first: [{ opensWith: [w], opensOn: b }] }))).toBe(`${ROUND} In some fights it opens with W 1, then goes straight to B.`);
    // Its first move made once more before its order (the Beast's Fence Walker).
    expect(page(met({ first: [{ opensWith: [a] }, { skip: 1 }] }))).toBe(`${ROUND} In some fights it opens with A twice. Of two together, one starts with B.`);
    // Many such beginnings are not listed, unless one has a move that is told nowhere else.
    const many = [{ first: [{ opensWith: [b] }] }, { first: [{ opensWith: [c, b] }] }, { first: [{ opensWith: [a, c] }] }];
    expect(page(met({ first: [top] }, ...many))).toBe(`${ROUND} In some fights it begins in another order.`);
    expect(page(met({ first: [top] }, ...many, { first: [{ opensWith: [w] }] }))).toContain("or with W 1");
  });

  // Regression (2026-12-24): "In some fights it opens with Roll Up His Sleeves: winds up, and hits for 15 next turn, then
  // Baton and Net 15, or with Roll Up His Sleeves: winds up, and hits for 15 the turn after next, then Roll Up His Sleeves,
  // then Baton and Net" had to be read twice, and each move's own line says what it does.
  it("tells moves in words by their names where several open a fight, and a single one in its words", () => {
    const [v, d] = [actionId("v"), actionId("d")];
    const wind = (id: ActionId, amount: number): ActionDef => ({ id, name: "Wind Up", effect: [{ op: "gainBlock", amount, target: { sel: "self" } }] });
    const winding = (...fights: readonly Met[]): Game => {
      const game = met(...fights);
      const planted = { ...of(game), pattern: { ...of(game).pattern, actions: some([...[a, b, c, d].map(move), wind(w, 5), wind(v, 9)]) } };
      return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [foe]: planted } } };
    };
    const several = winding({ first: [top] }, { first: [{ opensWith: [w, d] }] }, { first: [{ opensWith: [v, w, d] }] }, { first: [{ opensWith: [v] }] });
    expect(page(several)).toBe(`${ROUND} In some fights it opens with Wind Up, then D 1, or with Wind Up twice, then D, or with just Wind Up.`);
    expect(order(several)).toContain("In some fights it opens with Wind Up, then D, or with Wind Up twice, then D, or with just Wind Up.");
    expect(page(winding({ first: [top] }, { first: [{ opensWith: [w, d] }] }))).toContain("In some fights it opens with Wind Up: gains 5 Block, then D 1.");
  });

  it("tells one who has the foe before him what is still to come, and no other fight's beginning", () => {
    const game = met({ first: [top] }, { first: [{ opensWith: [w], opensOn: b }, { opensOn: c }] });
    expect(order(game, w)).toBe("After this move its moves go in order: B, then C, then A, then round again.");
    expect(order(game, b)).toBe("Its moves go in order: A, then B, then C, then round again.");
    expect(movesAhead(game, of(game), w, 3)).toEqual(["W", "B", "C"]);
    expect(movesAhead(game, of(game), c, 3)).toEqual(["C", "A", "B"]);
  });

  it("is held to the fights: whoever a slot brings begins where the page says", () => {
    const game = met({ first: [top, { opensOn: b }], later: [{ opensOn: c }] }, { first: [{ opensWith: [w], opensOn: b }] });
    const tracks = simulateFights(game, 6, [caseId("planted_0"), caseId("planted_1")]).enemies.get(foe)!;
    const checked = results(describeEnemy(game, of(game)), tracks);
    expect(checked.map((r) => [r.claim.kind, r.ok, r.detail])).toEqual([["cycle", true, expect.any(String)], ["opensWith", true, "0 of 6 differ"], ["starts", true, "0 of 18 begin elsewhere"]]);
    const claim = checked[2]!.claim;
    expect(claim).toEqual({ kind: "starts", at: [0, 1, 2] });
    // Each of the three is seen, so that a page which leaves one out fails.
    for (const at of [0, 1, 2]) expect(checkClaim({ kind: "starts", at: [0, 1, 2].filter((x) => x !== at) }, tracks), `${at}`).toMatchObject({ ok: false, detail: "6 of 18 begin elsewhere" });
    // One that is called in begins where the call says, and the page speaks of the fights' own.
    expect(checkClaim({ kind: "starts", at: [0] }, tracks.map((t) => ({ ...t, slot: false }))).detail).toBe("never seen");
  });

  // Regression (2026-12-24): the Front Trooper opens apart from his order on Hard alone, no fight of the check was on Hard, and Only Skating's wiki did not build.
  it("is held to fights on Hard too, for one that opens apart from its order only there", () => {
    const game = met({ first: [top, { hardOpensWith: [w] }] });
    const of6 = results(describeEnemy(game, of(game)), simulateFights(game, 6, [caseId("planted_0")]).enemies.get(foe)!);
    expect(of6.map((r) => [r.claim.kind, r.ok, r.detail])).toEqual([["cycle", true, expect.any(String)], ["opensWith", true, "0 of 2 differ"]]);
  });
});

// Regression (2026-12-23): the fights a page is held to are played on Regular, so an opening that only one who comes in on
// Hard has was "never seen" there, and Delve!'s wiki check failed on its Lamp-eater.
describe("a foe that opens so only where it comes in on Hard alone", () => {
  const slot = (more: Partial<EnemySlot> = {}): EnemySlot => ({ enemy: enemyId("late"), cast: null, ownStep: null, ...more });
  const [a, w] = [actionId("a"), actionId("w")];
  const claims = (hard: boolean): readonly string[] => {
    const base = Object.values(noir.content.cases).find((k) => k.enemies.length === 1 && k.waves.length === 0)!, comes = some([{ enemies: some([slot({ opensWith: [w] })]), turn: 3 }]);
    const pattern: PatternDef = { actions: some([a, w].map((id): ActionDef => ({ id, name: id.toUpperCase(), effect: [{ op: "attack", amount: 1, times: 1 }] }))), opener: [], then: { kind: "cycle", order: [a] }, swaps: [] };
    const late = { ...noir.content.enemies[MUGGER]!, id: enemyId("late"), pattern };
    const kase: CaseDef = { ...base, id: caseId("late_0"), enemies: [slot()], ...(hard ? { hardWaves: comes } : { waves: comes }) };
    const game: Game = { ...noir, content: { ...noir.content, enemies: { ...noir.content.enemies, [late.id]: late }, cases: { ...noir.content.cases, [kase.id]: kase } } };
    const { sentences, claims: held } = describeEnemy(game, late);
    expect(sentences.map(plainSentence).join(" ")).toContain("In some fights it opens with W 1.");
    return held.map((c) => c.kind);
  };
  it("says so on its page, and holds it to no fight on Regular", () => {
    expect([claims(true).includes("opensWith"), claims(false).includes("opensWith")]).toEqual([false, true]);
  });
});

describe("what a foe's moves say", () => {
  const junk = Object.values(noir.content.cards).find((x) => x.type === "junk")!;
  const puts = { op: "addJunk" as const, card: junk.id, to: "drawTop" as const };
  /** A foe that makes these moves in order: each its name, what it hits for, and whether it puts a card on your pile too. */
  const said = (...moves: readonly (readonly [string, number, boolean])[]): string => {
    const actions = moves.map(([name, amount, also]): ActionDef => ({ id: actionId(name.toLowerCase()), name, effect: [{ op: "attack", amount, times: 1 }, ...(also ? [puts] : [])] }));
    return describePattern(noir, { actions: some(actions), opener: [], then: { kind: "cycle", order: some(actions.map((x) => x.id)) }, swaps: [] }).sentences.map(plainSentence).join(" ");
  };
  const PUTS = `puts a ${junk.name} on top of your draw pile`;

  // Regression (2026-12-24): the Beast's Doorman has the same door at each of his moves, and his page said what it does at each.
  it("says once what three of them or more do in the same long words, and at each of two", () => {
    expect(said(["A", 4, true], ["B", 5, true], ["C", 6, true], ["D", 7, false])).toBe(`Repeats in order: A 4, then B 5, then C 6, then D 7. With A, B and C it also ${PUTS}.`);
    expect(said(["A", 4, true], ["B", 5, true], ["D", 7, false])).toBe(`Repeats in order: A: 4 damage and ${PUTS}, then B: 5 damage and ${PUTS}, then D 7.`);
  });

  // Regression (2026-12-24): "Every turn: Sit and Stare 0." on the page of the Beast's Extra Dog.
  it("gives no figure for a hit of nothing", () => {
    expect(said(["Stare", 0, false])).toBe("Every turn: Stare.");
    expect(said(["Stare", 0, false], ["Bite", 10, false])).toBe("Alternates Stare and Bite 10, starting with Stare.");
    const foe = { ...noir.content.enemies[MUGGER]!, pattern: { actions: some([{ id: actionId("stare"), name: "Stare", effect: [{ op: "attack" as const, amount: 0, times: 1 }] }]), opener: [], then: { kind: "cycle" as const, order: some([actionId("stare")]) }, swaps: [] } };
    expect(foeMoves(noir, foe).map((m) => moveDoes(m.name, m.text))).toEqual(["does nothing"]);
  });
});

// Regression (2026-12-23): a hit that grows is written in the data as an action each time, and the pages of ten of Only
// Skating's foes, its bosses among them, gave it ten times, with the whole order between.
describe("a move that grows", () => {
  /** A pattern of hits by letter and number: `A7` hits for 7, and `A7/9` for 9 on Hard. */
  const pattern = (opener: string, round: string): PatternDef => {
    const words = (xs: string) => xs.split(" ").filter((x) => x !== "");
    const idOf = (x: string) => actionId(x.toLowerCase().replace("/", "_"));
    const list = (xs: string) => words(xs).map(idOf);
    const hits = (amount: string) => [{ op: "attack" as const, amount: Number(amount), times: 1 }];
    const actions = [...new Set([...words(opener), ...words(round)])].map((x): ActionDef => {
      const [regular, hard] = x.slice(1).split("/");
      return { id: idOf(x), name: x[0]!, effect: hits(regular!), ...(hard === undefined ? {} : { hardEffect: hits(hard) }) };
    });
    return { actions: some(actions), opener: list(opener), then: { kind: "cycle", order: some(list(round)) }, swaps: [] };
  };
  const said = (opener: string, round: string): string => describePattern(noir, pattern(opener, round)).sentences.map(plainSentence).join(" ");
  const moves = (opener: string, round: string) => foeMoves(noir, { ...noir.content.enemies[MUGGER]!, pattern: pattern(opener, round) }).map((m) => [m.text, m.hard]);

  it("is said once, with what it grows by and where it ends, on Hard too", () => {
    expect(said("W4 P10/17 C1 W4 P13/21 C1 W4 P16/25 C1", "W4 P19/29 C1")).toBe("Repeats in order: W 4, then P 10 (3 more each time it comes, up to 19), then C 1. On Hard: P 17 (4 more each time it comes, up to 29).");
    expect(moves("P10/17 C1 P13/21 C1", "P16/25 C1")).toEqual([
      ["P 10 (3 more each time it comes, up to 16)", "P 17 (4 more each time it comes, up to 25)"],
      ["C 1", null],
    ]);
    // After an opening of its own, and one that comes twice in a round.
    expect(said("S6 O3 G5 O4 G5", "O5 G5")).toBe("Always opens with S 6, then alternates O 3 (1 more each time it comes, up to 5) and G 5.");
    expect(said("A4 K10 B5 K12 A4 K14 B5 K16", "A4 K18 B5 K20")).toBe("Repeats in order: A 4, then K 10 (2 more each time it comes, up to 20), then B 5, then K again.");
    // One that comes twice in a round at one size (Only Skating's Pay Wagon).
    expect(said("A4 K10 B5 K10 A4 K12 B5 K12", "A4 K14 B5 K14")).toBe("Repeats in order: A 4, then K 10 (2 more each round, up to 14), then B 5, then K again.");
  });

  it("is held to the fights from its first size on, any of them where the order has the move", () => {
    const b = describePattern(noir, pattern("S6 O3 G5 O4 G5", "O5 G5"));
    expect(b.claims.map((x) => x.kind)).toEqual(["opens", "cycle"]);
    const seen = (...ids: string[]) => b.claims.map((x) => checkClaim(x, [track(...ids.map((id) => actionId(id)))]).ok);
    expect(seen("s6", "o3", "g5", "o4", "g5", "o5", "g5", "o5")).toEqual([true, true]);
    // A fight that ends while it still grows has seen the order go round all the same.
    expect(b.claims[1]).toMatchObject({ once: ["s6"], order: ["o3", "g5"] });
    expect(seen("s6", "o3", "g5", "o4")).toEqual([true, true]);
    // The next size comes too soon: the order holds, and not the sizes. The order does not: neither holds.
    expect(seen("s6", "o4", "g5", "o3", "g5")).toEqual([false, true]);
    expect(seen("s6", "g5", "o3", "g5", "o4")).toEqual([false, false]);
  });

  it("stays move by move where it does not go up by the same each time, or its last size is not the one that goes round", () => {
    expect(said("P10 C1 P13 C1", "P20 C1")).toBe("Always opens with P 10, then C 1, then P 13, then alternates C and P 20.");
    expect(said("P10/17 C1 P13/18", "C1 P16/25")).toContain("P 13");
    // Pelagic's leviathans come up a little more each time, and then do something else for good.
    expect(said("P1 P2", "Q3")).toBe("Always opens with P 1, then P 2, then Q 3 every turn.");
  });
});

describe("a move the pattern holds and never picks", () => {
  it("is named on the page as the fight's own, with no odds claimed for it", () => {
    // Regression (2026-12-21, ask A4-wiki-besides): a spider's Derealizing, set by a fight's script, was on no page.
    const a = actionId("a");
    const z = actionId("z");
    const b = describePattern(noir, { actions: [{ id: a, name: "A", effect: [] }, { id: z, name: "Z", effect: [] }], opener: [], then: { kind: "cycle", order: [a] }, swaps: [] });
    expect(b.sentences.map(plainSentence)).toEqual(["Every turn: A.", "When the fight calls for it, instead: Z."]);
    expect(b.claims.map((c) => c.kind)).toEqual(["cycle"]);
  });

  // Regression (2026-12-22): "Every turn: Swings Wide 8. When the fight calls for it, instead: Swings Wide 8.", and four
  // foes of Delve! whose old move is kept under its own id for the fights saved on it. The check still knows them all.
  it("is not named where it is the same as a move said already, and once where two of them are the same", () => {
    const move = (id: string, name: string, hits = 1) => ({ id: actionId(id), name, effect: [{ op: "attack" as const, amount: hits, times: 1, target: { sel: "you" as const } }] });
    const said = (...more: ReturnType<typeof move>[]) => {
      const b = describePattern(noir, { actions: [move("a", "A"), ...more], opener: [], then: { kind: "cycle", order: [actionId("a")] }, swaps: [] });
      return { says: b.sentences.map(plainSentence).slice(1), set: b.setByFight };
    };
    expect(said(move("old", "A"))).toEqual({ says: [], set: ["old"] });
    expect(said(move("z", "Z"), move("old", "A"), move("z2", "Z"))).toEqual({ says: ["When the fight calls for it, instead: Z 1."], set: ["z", "old", "z2"] });
    // One of the same name that does something else is another move.
    expect(said(move("a2", "A", 2)).says).toEqual(["When the fight calls for it, instead: A 2."]);
  });
});

describe("a first pick against the engine (review R37)", () => {
  const goonCases = Object.values(noir.content.cases).filter((c) => enemiesOfCase(noir.content, c).has(GOON)).map((c) => c.id);
  // The check's own seed count. At 100 seeds a fair first pick has a standard error of 1.9 points, so the
  // 5-point band failed whenever the roll keys changed and the draw fell 2.8 errors off (55.2%; 49.8% over 1600 seeds).
  const tracks = simulateFights(noir, SEEDS, goonCases).enemies.get(GOON)!;
  const goon = describeEnemy(noir, noir.content.enemies[GOON]!);

  it("holds as the page states it", () => {
    expect(results(goon, tracks).map((r) => [r.claim.kind, r.ok, r.detail])).toEqual(goon.claims.map((c) => [c.kind, true, expect.any(String)]));
  });

  it("fails if the page gave the long-run share for the first pick, as it once did", () => {
    const first = goon.claims.find((c): c is Extract<Claim, { kind: "odds" }> => c.kind === "odds" && c.through === 0 && c.action === actionId("punch"))!;
    const wrong = checkClaim({ ...first, percent: 65 }, tracks);
    expect(wrong.ok, wrong.detail).toBe(false);
    expect(wrong.measured!).toBeGreaterThan(40);
    expect(wrong.measured!).toBeLessThan(60);
  });
});

describe("claims against simulated tracks", () => {
  const a = actionId("a");
  const b = actionId("b");
  const pattern: PatternDef = {
    actions: [
      { id: a, name: "A", effect: [] },
      { id: b, name: "B", effect: [] },
    ],
    opener: [a],
    then: { kind: "cycle", order: [b, a] },
    swaps: [],
  };

  it("an always claim fails on one counterexample", () => {
    const [opens, cycle] = describePattern(noir, pattern).claims;
    expect(checkClaim(opens!, [track(a, b, a)]).ok).toBe(true);
    expect(checkClaim(cycle!, [track(a, b, a, b)]).ok).toBe(true);
    expect(checkClaim(cycle!, [track(a, b, a), track(a, b, b)]).ok).toBe(false);
    // A move a game's own rule shows, which no order holds, stands in the order's place, and the order runs on under it.
    const own = actionId("own");
    expect(checkClaim(cycle!, [track(a, b, own, b)]).ok).toBe(true);
    expect(checkClaim(cycle!, [track(a, b, own, a)]).ok).toBe(false);
    // So does one its rule chose of the order's own moves, where the track says so.
    expect(checkClaim(cycle!, [{ ...track(a, b, b, b), ruled: new Set([2]) }]).ok).toBe(true);
    expect(checkClaim(cycle!, [{ ...track(a, b, b, b), ruled: new Set([1]) }]).ok).toBe(false);
    expect(checkClaim(opens!, [track(b, b)]).ok).toBe(false);
    // An opener under a rule's own move likewise, as long as it is seen somewhere without one.
    const ruled = { ...track(b, b), ruled: new Set([0]) };
    expect(checkClaim(opens!, [track(a, b), ruled]).ok).toBe(true);
    expect(checkClaim(opens!, [ruled]).ok).toBe(false);
  });

  // Regression (2026-12-23): a boss whose hits grow for twenty turns turns to its cycle after the last turn a fight here
  // is played to, and its true sentence failed the check as "never seen".
  it("a cycle that begins after the last turn played is told apart, and holds nobody back", () => {
    // An opener of n moves, the last unlike the round's own last, so that none of it is a part of the round.
    const after = (n: number): Claim => describePattern(noir, { ...pattern, opener: [...Array.from({ length: n - 1 }, () => a), b] }).claims.find((c) => c.kind === "cycle")!;
    expect(checkClaim(after(TURN_CAP + 1), [track(a, a)])).toMatchObject({ ok: true, past: true, seen: 0 });
    expect(checkClaim(after(TURN_CAP), [track(a, a)]).ok).toBe(false);
  });

  it("a claim that was never seen does not pass", () => {
    const [opens] = describePattern(noir, pattern).claims;
    expect(checkClaim(opens!, []).ok).toBe(false);
  });

  // Regression (2026-12-22): Pelagic's hunters show the same turn without its bite when there is nothing to eat, a move
  // the fight sets and the pattern never gives. Counted as the pattern's own, it failed true sentences of three foes.
  it("a turn whose move the fight itself set is passed over, and the others still count", () => {
    const dry = actionId("dry");
    const b2 = describePattern(noir, { ...pattern, actions: [...pattern.actions, { id: dry, name: "Dry", effect: [] }] });
    expect(b2.setByFight).toEqual([dry]);
    const [opens, cycle] = b2.claims;
    const check = (claim: Claim, t: Track) => checkClaim(claim, [t], new Map(), new Map(), b2.setByFight).ok;
    expect(check(opens!, track(a, b))).toBe(true);
    expect(check(cycle!, track(dry, dry, a, b))).toBe(true);
    expect(check(cycle!, track(a, dry, b))).toBe(false);
    expect(check(opens!, track(dry, b, a))).toBe(false);
  });

  // A foe's own rule puts a move in, and the page says when. Regression (2026-12-22): the check took a move the fight sets for
  // a fault of that sentence (Delve!'s Root Gnawer once the dark has drawn in), and so one the foe had made in the player's
  // own turn (the King's Miner, whose pick strikes in her Work), so neither page could say when.
  describe("a sentence that says when a foe's own rule puts a move in", () => {
    const [put, set] = [actionId("put"), actionId("set")];
    const claim: Claim = { kind: "put", action: put, says: "It does this when it rains." };
    type Acted = NonNullable<Track["acted"]>[number];
    const check = (...acted: Acted[]) => checkClaim(claim, [{ ...track(), acted }], new Map(), new Map(), [set]);
    const dry: Acted = { action: a, base: a, made: true, holds: false };
    const wet: Acted = { action: put, base: a, made: true, holds: true };

    it("holds where the move comes when it says and the order's own at every other time, and fails where either does not", () => {
      expect(check(dry, wet)).toMatchObject({ ok: true, seen: 2 });
      expect(check(dry, wet, { ...wet, holds: false }).ok).toBe(false);
      expect(check(dry, wet, { ...dry, holds: true }).ok).toBe(false);
      expect(check(dry, wet, { ...wet, made: false }).ok).toBe(false);
      expect(check(dry, wet, { ...wet, holds: null }).detail).toContain("has no reading");
    });

    it("passes over a move the fight itself set, whether it says so or not", () => {
      expect(check(dry, wet, { ...dry, action: set }, { ...dry, action: set, holds: true })).toMatchObject({ ok: true, seen: 2 });
      expect(check(dry, { ...dry, action: set, holds: true }).ok).toBe(false);
    });

    it("counts one made in the player's own turn, which is not made again in the foe's", () => {
      const early: Acted = { ...wet, made: false, holds: "made" };
      expect(check(dry, early)).toMatchObject({ ok: true, seen: 2 });
      expect(check(dry, early, { ...early, made: true }).ok).toBe(false);
      expect(check(dry, early, { ...early, action: a }).ok).toBe(false);
    });
  });

  // Regression: the Jungle's Scene swaps its opening arrival for Quiet, an action it also does on its own.
  // Mapping every shown Quiet back to the arrival failed the Scene's true sentences on every seed.
  it("a swapped action counts as the one it replaced, and the target still counts as itself", () => {
    const q = actionId("q");
    const swapped: PatternDef = {
      actions: [
        { id: a, name: "A", effect: [] },
        { id: q, name: "Quiet", effect: [] },
      ],
      opener: [a, q],
      then: { kind: "cycle", order: [q] },
      swaps: [{ when: { swap: "stepFilled", step: "s" as never }, from: a, to: q }],
    };
    const b = describePattern(noir, swapped);
    const swaps = new Map([[a, [q]]]);
    const [opens, cycle] = b.claims;
    for (const claim of [opens!, cycle!]) expect(checkClaim(claim, [track(a, q, q, q), track(q, q, q)], swaps).ok, claim.kind).toBe(true);
    expect(checkClaim(opens!, [track(q, a, q)], swaps).ok).toBe(false);
    expect(checkClaim(cycle!, [track(a, q, a)], swaps).ok).toBe(false);
  });

  // Regression (review R35): no claim stood behind a swap sentence, and every claim counted the new action as the old,
  // so a swap that came early, late or never passed the build.
  describe("a swap sentence", () => {
    const c = actionId("c");
    const d = actionId("d");
    const s = stepKey("s");
    const stepSwap = { when: { swap: "stepFilled", step: s }, from: c, to: d } as const;
    const onStep: Claim = { kind: "swap", swap: stepSwap, order: [stepSwap] };
    const look = (at: number, action: ActionId, filled: boolean, base: ActionId = c): Sighting => ({ at, action, base, filled: new Set(filled ? [s] : []) });
    const fight = (shown: Sighting[], flags: readonly FlagId[] = []): Track => ({ actions: new Map(), shown, flags: new Set(flags), pieces: new Set() });

    it("holds when the swap comes the moment the step fills, wherever the pattern gives the old action", () => {
      expect(checkClaim(onStep, [fight([look(0, c, false), look(1, a, false, a), look(1, a, true, a), look(2, d, true)])]).ok).toBe(true);
      // A shown intent changes at once (rule 139): the same position shows the old action, then the new.
      expect(checkClaim(onStep, [fight([look(0, c, false), look(0, d, true)])]).ok).toBe(true);
    });

    // Regression (Harrow's Lot Thirty-One, 2026-12-23): the fight's own rule puts the same move in once three bids are made, and that failed a true sentence.
    it("says nothing of a look whose move the fight's own rule chose", () => {
      const ruled = { ...look(1, d, false), ruled: true as const };
      expect(checkClaim(onStep, [fight([look(0, c, false), ruled, look(2, d, true)])]).ok).toBe(true);
      expect(checkClaim(onStep, [fight([look(0, c, false), look(1, d, false), look(2, d, true)])]).ok).toBe(false);
    });

    it("fails when the new action shows before the step fills", () => {
      expect(checkClaim(onStep, [fight([look(0, d, false), look(2, d, true)])]).ok).toBe(false);
    });

    it("fails when the old action still shows after the step fills, a swap that comes late or never", () => {
      expect(checkClaim(onStep, [fight([look(0, c, false), look(0, c, true), look(2, d, true)])]).ok).toBe(false);
      expect(checkClaim(onStep, [fight([look(0, c, false), look(2, c, true)])]).ok).toBe(false);
    });

    it("is not checked until it has been seen both in force and not", () => {
      expect(checkClaim(onStep, [fight([look(0, c, false)])]).ok).toBe(false);
      expect(checkClaim(onStep, [fight([look(0, d, true)])]).ok).toBe(false);
    });

    it("on a flag holds for the whole fight when the flag was set as it began", () => {
      const flag = "f" as FlagId;
      const flagSwap = { when: { swap: "flag", flag }, from: c, to: d } as const;
      const onFlag: Claim = { kind: "swap", swap: flagSwap, order: [flagSwap] };
      expect(checkClaim(onFlag, [fight([look(0, d, false)], [flag]), fight([look(0, c, true)])]).ok).toBe(true);
      expect(checkClaim(onFlag, [fight([look(0, c, false)], [flag]), fight([look(0, c, true)])]).ok).toBe(false);
    });
  });
});

describe("swap sentences against the engine (review R35)", () => {
  const ragman = noir.content.enemies[RAGMAN]!;
  const bossCases = Object.values(noir.content.cases).filter((c) => c.enemies.some((e) => e.enemy === RAGMAN)).map((c) => c.id);
  const tracks = simulateFights(noir, 60, bossCases).enemies.get(RAGMAN)!;
  /** The Ragman described from `swaps` in place of his own, checked against fights with his real pattern. */
  const described = (swaps: PatternDef["swaps"]) => {
    const b = describePattern(noir, { ...ragman.pattern, swaps });
    return { sentences: b.sentences.map(plainSentence), swaps: results(b, tracks).filter((r) => r.claim.kind === "swap") };
  };
  const countItTwice = ragman.pattern.swaps.find((s) => s.when.swap === "stepFilled")!;
  const cufflink = ragman.pattern.swaps.find((s) => s.when.swap === "flag")!;

  it("hold as the Ragman's page states them", () => {
    const real = described(ragman.pattern.swaps);
    // The maintainer's ruling 1 (2026-12-04): after the read he fights. The two swaps on one step share a sentence; since
    // teeth (2026-12-06) his cycle names Two Hooks first, so the swap names it alone. Names and the flag's meaning in the
    // words table's words (2026-12-09).
    expect(real.sentences).toContain("Once the step “Read out their debts” fills, Two Hooks replaces Call Another Debtor, Hooked Pole replaces Collect, and Hesitate replaces Call a Debtor.");
    expect(real.sentences).toContain("If you took a cufflink off Mr. Ashworth's desk when the fight starts, Hesitate replaces Call a Debtor for the whole fight.");
    // tune-fights (2026-12-06), the maintainer's ruling 29: warned, he fights from his first turn; the cufflink's
    // Hesitate, tried first, still wins Call a Debtor (rule 139).
    expect(real.sentences).toContain("If the Ragman was warned when the fight starts, Hooked Pole replaces Call a Debtor (unless Hesitate does) and Collect, and Two Hooks replaces Call Another Debtor for the whole fight.");
    expect(real.swaps.map((r) => [r.ok, r.detail])).toEqual(ragman.pattern.swaps.map(() => [true, expect.any(String)]));
  });

  /** The Ragman's own swaps with the one at `i` replaced, checked against fights with his real pattern: that one fails. */
  const mutated = (i: number, swap: PatternDef["swaps"][number]) => described(ragman.pattern.swaps.map((s, k) => (k === i ? swap : s)));
  const at = (s: PatternDef["swaps"][number]) => ragman.pattern.swaps.indexOf(s);

  it("fail on a sentence that names the wrong step", () => {
    const wrong = mutated(at(countItTwice), { ...countItTwice, when: { swap: "stepFilled", step: stepKey("the_wire_cage") } });
    expect(wrong.sentences.some((s) => s.startsWith("Once the step “The wire cage” fills, Two Hooks"))).toBe(true);
    expect(wrong.swaps[at(countItTwice)]!.ok).toBe(false);
  });

  it("fail on a sentence that gives the wrong condition", () => {
    const wrong = mutated(at(countItTwice), { ...countItTwice, when: { swap: "flag", flag: CUFFLINK } });
    expect(wrong.sentences.some((s) => s.includes("when the fight starts, Two Hooks"))).toBe(true);
    expect(wrong.swaps[at(countItTwice)]!.ok).toBe(false);
  });

  it("fail on a sentence about a swap the Ragman never makes", () => {
    const wrong = mutated(at(cufflink), { ...cufflink, when: { swap: "stepFilled", step: READ_THE_DEBTS } });
    expect(wrong.swaps[at(cufflink)]!.ok).toBe(false);
  });

  // The trunk merge (2026-12-07): the simulated fights set each flag at even odds by a hash of its place, which set
  // Ashworth's letter_found and letter_burned together on every seed, so his second swap was never seen deciding.
  it("hold for two flag swaps on one action, each seen deciding without the other (Ashworth's letter, run-whole.md R4)", () => {
    // Graves holds the letter's two swaps since Ashworth became the last boss (Her Mark 4c, C9).
    const graves = noir.content.enemies[enemyId("graves")]!;
    const cases = Object.values(noir.content.cases).filter((c) => enemiesOfCase(noir.content, c).has(graves.id)).map((c) => c.id);
    const flagSwaps = graves.pattern.swaps.filter((s) => s.when.swap === "flag");
    expect(flagSwaps.length).toBe(2);
    expect(flagSwaps[0]!.from).toBe(flagSwaps[1]!.from);
    const checked = results(describeEnemy(noir, graves), simulateFights(noir, 60, cases).enemies.get(graves.id)!).filter((r) => r.claim.kind === "swap");
    expect(checked.map((r) => [r.ok, r.detail])).toEqual(graves.pattern.swaps.map(() => [true, expect.any(String)]));
  });

  it("hold for a piece's swaps, each seen deciding and not, the boss's forms played with the kits that choose them (rules 139, 193)", () => {
    const ashworth = noir.content.enemies[enemyId("ashworth")]!;
    const cases = Object.values(noir.content.cases).filter((c) => enemiesOfCase(noir.content, c).has(ashworth.id)).map((c) => c.id);
    const pieceSwaps = ashworth.pattern.swaps.filter((s) => s.when.swap === "piece");
    expect(pieceSwaps.map((s) => (s.when.swap === "piece" ? s.when.kind : null))).toEqual(["chant", "candle", "bell"]);
    const checked = results(describeEnemy(noir, ashworth), simulateFights(noir, 30, cases).enemies.get(ashworth.id)!).filter((r) => r.claim.kind === "swap");
    expect(checked.map((r) => [r.ok, r.detail])).toEqual(ashworth.pattern.swaps.map(() => [true, expect.any(String)]));
  });
});
