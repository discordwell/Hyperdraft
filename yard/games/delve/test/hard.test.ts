// What Hard does to the foes (content/hard.ts, 2026-12-22): it grows them and changes nothing Regular meets. The owner:
// "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy with full notes".
// And how much one blow may take, on both difficulties.

import { describe, expect, it } from "vitest";
import type { ActionId, CaseDef, Difficulty, EnemyDef, GameState, Op } from "../../../packages/core/src/index.ts";
import { actionDef, cloneState, enemyMaxHp, initialRun, seed } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { BADGER } from "../content/act1/foes.ts";
import { fightsIn } from "../content/act2/fights.ts";
import { GOLD, MINERS_PICK, THIEF } from "../content/act3/foes.ts";
import { ENEMIES } from "../content/foes.ts";
import type { Num } from "../content/hard.ts";
import { onEither } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";
import { FOES, shutBlocks } from "../mechanics/course/foes/index.ts";
import { SPEAR } from "../mechanics/course/foes/watch.ts";
import { SHOCK, SHOCK_HARDER } from "../mechanics/course/foes/eel.ts";
import { GEODE } from "../mechanics/course/foes/geode.ts";
import { LIT, LIT_MOST } from "../mechanics/course/foes/hungry.ts";
import { RING } from "../mechanics/course/foes/shell.ts";
import { rowView } from "../mechanics/course/data.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { allOps } from "../mechanics/course/ops/counts.ts";
import { rowProblem } from "../mechanics/course/row.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import type { CourseCaseData, Laid } from "../mechanics/types.ts";
import { COURSE, placeIndex } from "../mechanics/types.ts";
import { courseIn, flat, read, work } from "./helpers/course-fixture.ts";

const run = (difficulty: Difficulty) => initialRun(game, { seed: seed(1), difficulty, forced: {} });

/** Every number of an effect's hits, in order, a hit of three counted three times. */
const hits = (ops: readonly Op[]): number[] =>
  ops.flatMap((op) => (op.op === "attack" ? Array.from({ length: Number(op.times) }, () => Number(op.amount)) : op.op === "if" ? [...hits(op.then), ...hits(op.else)] : []));

const keyOf = (e: EnemyDef): string => e.id.replace(/^delve_/, "");

const movesOf = (e: EnemyDef, difficulty: Difficulty) => e.pattern.actions.map((a) => hits(actionDef(e.pattern, a.id, difficulty).effect));

/** Every foe a fight brings, its waves too. */
const foesOf = (c: CaseDef): EnemyDef[] => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((s) => game.content.enemies[s.enemy]!);

const STONE = fightsIn("boss").find((f) => f.foes.includes("geode"))!;
const lit = (on: Difficulty): number => LIT_MOST * onEither(LIT, on);
const rings = (on: Difficulty, turn: number): number => Math.min(6, 2 * (turn - 1)) * onEither(RING, on);
/** The number on the King's breastplate by a turn. The notches of his health, which put more on it, come when she brings them on. */
const worn = (on: Difficulty, turn: number): number => onEither(GOLD.starts, on) + ((GOLD.grows ** (turn - 1) - 1) / (GOLD.grows - 1)) * onEither(GOLD.each, on);
/**
 * What a foe's counted move takes at its worst, by the number its move says and its Rise by then (the foes' round,
 * 2026-12-22): the row, the sack or the lifts it counts at the most they can be. A foe whose head counts and whose number
 * is never more than its move says has an empty row.
 */
const COUNTED: Readonly<Record<string, Readonly<Record<string, (n: number, rise: number, on: Difficulty, turn: number) => number>>>> = {
  // One more blow for each noise of the Work, four at most.
  bear: { Swipe: (n, rise) => 4 * (n + rise) },
  // Two harder for each ore it has dug, one a turn over the six turns.
  noonman: { Strike: (n, rise) => n + rise + 12, "Two Blows": (n, rise) => 2 * (n + rise + 12) },
  // One bite for each of its pieces, all four still on it.
  adder: { Bite: (n, rise) => 4 * (n + rise) },
  // One hit, for each block of the caves' five, on Hard at a harder fight's number.
  eel: { Shock: (n, rise, on) => 5 * (on === "hard" ? SHOCK_HARDER : n) + rise },
  // One more blow for each card over or under his number, three at most.
  foreman: { Drive: (n, rise) => 3 * (n + rise), Sweep: (n, rise) => 3 * (n + rise), Bellow: (n, rise) => 3 * (n + rise) },
  // One for each light in the sack, up to his most.
  thief: { Snatch: (n, rise, on) => onEither(THIEF.most, on) * (n + rise) },
  // Lifted by her row to the most it can be, his Rise in it.
  household: { Pick: (_n, _rise, on) => onEither(MINERS_PICK.most, on) },
  // Woken at each of his notches: his Claw harder for all of them, and from below for the last, straight away.
  badger: { Claw: (n, rise) => n + rise + (BADGER.parts - 1) * BADGER.angrier, "Burst Up": (n, rise) => n + rise + (BADGER.parts - 2) * BADGER.deeper },
  // From under a wall of hers, 12 more in all (`FROM_UNDER`).
  hound: { Bite: (n, rise) => n + rise + 12, Worry: (n, rise) => 2 * (n + rise) + 12, Bay: (n, rise) => n + rise + 12 },
  // Its Break is less for the ore she digs, and never more than its move says.
  maren: {},
  // Its breath, for each block of gas: four at most, for with every block of the caves' five it goes off before its move.
  // The blast is no move of its own: test/foes-toad.test.ts has it.
  toad: { "Breathe Out": (n, rise) => 4 * n + rise },
  // One for each ore it comes with, and its lid harder each turn. The lid is in both its moves, so she first meets it on turn one.
  geode: {
    Throw: (n, rise, on, turn) => (n === onEither(GEODE.throws, on) ? STONE.seam!.ore * (n + rise) : n + rise + (turn - 1) * onEither(GEODE.harder, on)),
    Snap: (n, rise) => n + rise,
  },
  // His first hit is through her course or, with nothing marked there, over it (`COMES_UP`).
  stowe: {},
  // Its first steps, which are what its move says: they get twice as hard with every turn from then on.
  kinghouse: { Step: (n, rise) => 2 * (n + rise) },
  // His number, whatever his move says: what he hangs on after each of his moves in it, and nothing she knocked off.
  kinggold: { "First Blow": (_n, _rise, on, turn) => worn(on, turn), "Two Blows": (_n, _rise, on, turn) => 2 * worn(on, turn), "The Great Blow": (_n, _rise, on, turn) => worn(on, turn) },
  // The lights in it add to its blow, two at most. Two of them together strike half as hard.
  hungry: { Reach: (n, rise, on) => n + rise + lit(on), Grasp: (n, rise, on) => 2 * (n + rise) + lit(on), Feed: (n, rise, on) => n + rise + lit(on) },
  // Two rings grow on it a turn, six at most, and each adds to its blow where her row broke none.
  shell: { Snap: (n, rise, on, turn) => n + rise + rings(on, turn), Spines: (n, rise, on, turn) => 3 * (n + rise) + rings(on, turn), Uncoil: (n, rise, on, turn) => n + rise + rings(on, turn) },
};

/** A blow past walls that a foe strikes in her Work beside its move, once a turn at most, each hit of it with the foe's Rise in it. */
const IN_WORK: Readonly<Record<string, { readonly name: string; readonly amount: Num }>> = {
  watch: { name: "The spear in his lamplight", amount: SPEAR },
};

/** Whose first hit of a move comes up through her course from their second turn on, past her walls and her Guard, unless something stands there (2026-12-23). */
const COMES_UP: ReadonlySet<string> = new Set(["stowe"]);

/**
 * Whose blows come down on two blocks of hers that lie in shadow through her whole turn before, each on its own (2026-12-24):
 * the ordinary answer to them is a wall under one, which leaves her the other.
 */
const ON_ITS_BLOCK: ReadonlySet<string> = new Set(["kinghouse"]);

/**
 * Whose moves no dark hides, and whose blow is a number on him that she reads from the fight's first turn and brings down
 * with her cards (2026-12-24): she is told of each, in plain sight, a full turn before and longer, and whatever hits him
 * makes it smaller. So one who answers nothing falls to his Two Blows on turn four.
 */
const IN_SIGHT: ReadonlySet<string> = new Set(["kinggold"]);

type Blow = { readonly name: string; readonly turn: number; readonly past: number; readonly at: number };

/**
 * A foe's blows over its first six turns, its Rise by then in each hit: what a blow takes past walls and what
 * it takes at them. A foe that picks at random has each move once as it comes and once after it has raised itself.
 */
function blows(e: EnemyDef, difficulty: Difficulty): Blow[] {
  let rise = 0;
  const land = (id: ActionId, turn: number): Blow => {
    const { name, effect } = actionDef(e.pattern, id, difficulty);
    const blow = { name, turn, past: 0, at: 0 };
    const counted = FOES[keyOf(e)]?.blow === undefined ? undefined : COUNTED[keyOf(e)]?.[name];
    let up = turn > 1 && COMES_UP.has(keyOf(e));
    const play = (ops: readonly Op[]): void => {
      for (const op of ops) {
        if (op.op === "if") play(op.else);
        else if (op.op === "applyStatus" && op.status === RISE && op.target.sel === "self") rise += Number(op.stacks);
        else if (op.op === "attack" && up) {
          up = false;
          blow.past += Number(op.amount) + rise;
          blow[op.flags?.includes("reach") === true ? "past" : "at"] += (Number(op.amount) + rise) * (Number(op.times) - 1);
        }
        else if (op.op === "attack") blow[op.flags?.includes("reach") === true ? "past" : "at"] += counted === undefined ? (Number(op.amount) + rise) * Number(op.times) : counted(Number(op.amount), rise, difficulty, turn);
      }
    };
    play(effect);
    return blow;
  };
  const next = e.pattern.then;
  if (next.kind === "cycle") {
    const { opener } = e.pattern;
    const beside = IN_WORK[keyOf(e)];
    const order = Array.from({ length: 6 }, (_, i): Blow[] => [
      ...(beside === undefined ? [] : [{ name: beside.name, turn: i + 1, past: onEither(beside.amount, difficulty) + rise, at: 0 }]),
      land(opener[i] ?? next.order[(i - opener.length) % next.order.length]!, i + 1),
    ]).flat();
    // A move its own rule makes is in no order, so it may come on any turn: here with the Rise of the sixth.
    return [...order, ...e.pattern.actions.filter((a) => ![...opener, ...next.order].includes(a.id)).map((a) => land(a.id, 6))];
  }
  let raised = 0;
  const each = (turn: number): Blow[] =>
    e.pattern.actions.map((a) => {
      rise = raised * (turn - 1);
      const blow = land(a.id, turn);
      if (turn === 1) raised = Math.max(raised, rise);
      return blow;
    });
  return [...each(1), ...each(2)];
}

describe("Hard's foes", () => {
  // 2026-12-22, as asked: a few points off the Menders' hits, on Hard alone.
  const SOFTER = ["delve_tender", "delve_tender2"];
  /** Moves that strike on Hard alone (2026-12-24, as asked: the King's house has a foot down on turn one). */
  const HARD_ALONE = ["The King: Come Nearer", "The King: Put On the Gold"];
  it("are Regular's or stronger: none has less health, and no move hits for less but the Menders'", () => {
    for (const e of ENEMIES) {
      expect(enemyMaxHp(game, run("hard"), e), e.name).toBeGreaterThanOrEqual(enemyMaxHp(game, run("regular"), e));
      if (SOFTER.includes(e.id)) continue;
      const [hard, regular] = [movesOf(e, "hard"), movesOf(e, "regular")];
      regular.forEach((r, i) => {
        const [h, move] = [hard[i]!, `${e.name}: ${e.pattern.actions[i]!.name}`];
        expect(h.length, move).toBe(HARD_ALONE.includes(move) ? r.length + 1 : r.length);
        r.forEach((n, j) => expect(h[j]!, move).toBeGreaterThanOrEqual(n));
      });
    }
  });

  it("hit harder in every fight of Acts 2 and 3", () => {
    for (const c of Object.values(game.content.cases)) {
      if (c.act === 1) continue;
      const foes = foesOf(c);
      expect(foes.some((e) => JSON.stringify(movesOf(e, "hard")) !== JSON.stringify(movesOf(e, "regular"))), c.name).toBe(true);
    }
  });

  // 2026-12-10 and 2026-12-22, as asked: Act 1's balance is right as it is, so Hard grows nothing there, its harder fights
  // and its boss included. Regression: with those three grown, 16 of 55 runs with the sim's bold habits ended in act one, 5 of 31 without.
  it("are Regular's own in every fight of Act 1, its harder fights and its boss too", () => {
    const first = Object.values(game.content.cases).filter((c) => c.act === 1);
    expect(first.some((c) => c.tier !== "normal")).toBe(true);
    for (const e of first.flatMap(foesOf)) {
      expect(movesOf(e, "hard"), e.name).toEqual(movesOf(e, "regular"));
      expect(e.hardBaseHp, e.name).toBeUndefined();
    }
  });
});

// Regression (2026-12-22): Hard's growth of a foe's hits also grew the number its rule holds. The Eel's Shock hit for 8 a
// block where its line and the page said 6, and the Miner's page gave his Pick 14 where he strikes for 18.
it("a move whose number is its foe's rule's says that number on Hard, whatever the foe's other hits gain", () => {
  const says = (key: string, move: string): readonly number[] => {
    const e = game.content.enemies[`delve_${key}` as never] as EnemyDef;
    return [...new Set(movesOf(e, "hard")[e.pattern.actions.findIndex((x) => x.name === move)])];
  };
  expect([says("eel", "Shock"), says("household", "Pick"), says("thief", "Snatch")]).toEqual([[SHOCK[1]], [MINERS_PICK.from[1]], [THIEF.snatch[1]]]);
});

it("every foe whose blow is counted has it here at its worst", () => {
  // What a kind asks in one fight in place of its own strikes for its kind's blow and no more.
  expect(Object.keys(FOES).filter((k) => k in COUNTED === false && game.content.enemies[`delve_${k}` as never] !== undefined && FOES[k]!.blow !== undefined)).toEqual([]);
  expect([...IN_SIGHT].filter((k) => FOES[k]?.seen !== true)).toEqual([]);
});

// 2026-12-22, the rule as asked, for Hard and then for Regular too: "no single blow on Hard takes more than about half of
// full health (35) past walls unless the player was told of it a full turn before, in plain sight, whatever the light is;
// and it is never more than a full-health Wren with an ordinary answer can live through". Regression: on his second turn
// the King's Great Blow took 67 of her 70 past her walls on Hard and 52 on Regular, in a dark that hid it. Only the Old
// Country's dark hides a front foe's move.
describe.each(["regular", "hard"] as const)("a foe's blows on %s", (difficulty) => {
  const full = run(difficulty).maxHp;

  it("in the Old Country, whose dark hides every move, take about half of Wren's health past her walls at most", () => {
    for (const e of ENEMIES.filter((x) => x.acts.includes(3) && !IN_SIGHT.has(keyOf(x)))) for (const b of blows(e, difficulty)) expect(b.past, `${e.name}: ${b.name}, turn ${b.turn}`).toBeLessThanOrEqual(full / 2 + 1);
  });

  it("never take a full-health Wren who answers nothing at the first landing of a move, or a wall under one foot where the blocks are shown", () => {
    for (const e of ENEMIES.filter((x) => !IN_SIGHT.has(keyOf(x)))) {
      const met = new Set<string>();
      for (const b of blows(e, difficulty)) {
        if (!met.has(b.name)) expect(b.past + (ON_ITS_BLOCK.has(keyOf(e)) ? b.at / 2 : b.at), `${e.name}: ${b.name}, turn ${b.turn}`).toBeLessThan(full);
        met.add(b.name);
      }
    }
  });
});

// 2026-12-22, as asked with the foes' round: at 70 health, with no Guard and no wall, nothing she lays gets her killed on
// the first turn of any fight on Hard. Only snaps she brings on herself are left out. The turn is the step's own, so a
// blow counted from her row, a pick her cards lift and a bite in her Work are all in it, whatever foe comes to have one.
describe("the first turn of a fight on Hard", () => {
  const FULL = run("hard").maxHp;
  const PLENTY = 500;
  const GUARDS = new Set(["guard", "guardPer", "guardRise", "guardIfDigs", "hunker", "halfGuard", "braceDoor", "strip", "stone"]);
  /** Every card with no wall, no Guard and no stilling in it that a first row can hold (nothing stands yet, and one never laid is in none), once at stone and once at lake-iron: a worst row lifts high and fells nothing. */
  const CARDS = (Object.keys(KINDS) as KindKey[])
    .filter((k) => !("wall" in KINDS[k].course) && !("on" in KINDS[k].course) && !("unlaid" in KINDS[k].course) && !allOps(KINDS[k].course).some((o) => GUARDS.has(o.op)))
    .flatMap((k) => [1, 3].map((tier) => ({ kind: k, tier, width: KINDS[k].width as number })));

  /** The fight as it opens, every card in her hand, at a health no first turn takes. */
  function opened(c: CaseDef, on: number): GameState {
    const s = cloneState(encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck: CARDS.map((x) => ({ card: kindId(x.kind), upgraded: true, tier: x.tier })), relics: [], flags: [], hp: FULL }, on));
    s.run.hp = s.run.maxHp = PLENTY;
    const p = read(s, game).enc.piles;
    p.hand = Object.keys(s.run.deck).map((uid) => ({ uid: Number(uid) as (typeof p.unseen)[number], paired: false }));
    Object.assign(p, { window: [], unseen: [], discard: [] });
    return s;
  }

  /** Where each card of a row lies, block by block from the first. */
  function laidIn(row: readonly (number | null)[]): Laid[] {
    let at = 0;
    return row.flatMap((i) => {
      const from = at;
      at += i === null ? 1 : CARDS[i]!.width;
      return i === null ? [] : [{ uid: i + 1, at: from }];
    });
  }

  /** What the turn takes from her, less the snaps. */
  function lost(s: GameState, row: readonly (number | null)[]): number {
    const { state, events } = work(s, laidIn(row).map((l) => `${l.uid}@${l.at}`).join(","), game);
    const snapped = flat(events).reduce((a, e) => a + (e.e === "mech" && e.by === COURSE && e.ev === "snapped" ? e.n : 0), 0);
    return PLENTY - state.run.hp - snapped;
  }

  const dice = (from: number) => {
    let x = from;
    return (n: number): number => Math.floor(((x = (x * 48271) % 2147483647) / 2147483647) * n);
  };

  /** The worst row a climb finds: rows by lot, then the worst of them changed a card at a time while it gets no better for her. */
  function worst(s: GameState, len: number, roll: (n: number) => number): { readonly lost: number; readonly row: readonly (number | null)[] } {
    const c = courseIn(s, game), shut = shutBlocks(c), view = rowView(read(s, game), c);
    const fits = (row: readonly (number | null)[]): (number | null)[] => {
      const out: (number | null)[] = [];
      let at = 0;
      const put = (i: number | null, width: number): void => {
        out.push(i);
        at += width;
      };
      for (const i of row) {
        while (shut.has(at)) put(null, 1);
        const width = i === null ? 1 : CARDS[i]!.width;
        if (at + width <= len && !(i !== null && out.includes(i)) && !Array.from({ length: width }, (_, b) => at + b).some((b) => shut.has(b)) && (i === null || rowProblem(view, laidIn([...out, i])) === null)) put(i, width);
      }
      return out;
    };
    const any = (): number | null => (roll(8) === 0 ? null : roll(CARDS.length));
    let best = { lost: 0, row: [] as (number | null)[] };
    const take = (row: (number | null)[]): void => {
      const now = lost(s, row);
      if (now >= best.lost) best = { lost: now, row };
    };
    for (let k = 0; k < 20; k++) take(fits(Array.from({ length: len }, any)));
    for (let k = 0; k < 40; k++) take(fits([...best.row.map((i) => (roll(len) === 0 ? any() : i)), any()]));
    return best;
  }

  it.each(Object.values(game.content.cases).map((c) => [c.name, c] as const))("%s leaves her standing, whatever she lays", (_name, c) => {
    const len = courseTuning(game).lengths[placeIndex((c.mech![COURSE] as unknown as CourseCaseData).place)]!;
    const at = [1, 2].map((on) => worst(opened(c, on), len, dice(on))).sort((a, b) => b.lost - a.lost)[0]!;
    expect(at.lost, at.row.map((i) => (i === null ? "nothing" : `${CARDS[i]!.kind} at ${CARDS[i]!.tier}`)).join(", ")).toBeLessThan(FULL);
  });
});
