// The row and the hand (the cards round, 2026-12-22): the cards she does not lay stay, fire or count, and a block left
// empty is a move of its own. Each card is laid in the pack's own fight at every tier, wood to a tier past roots-metal,
// Work is pressed, and the board and her next hand are read. What the page forecasts before the press is held to be what
// the Work then says.

import { describe, expect, it } from "vitest";
import type { CardId, CardUid, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { Fire } from "../../mechanics/course/forecast.ts";
import { forecast, forecastWork } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { LIFT, sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE, FROM_HAND } from "../../mechanics/types.ts";
import { courseIn, edit, flat, raise, read, work } from "../helpers/course-fixture.ts";

const TIERS = [0, 1, 2, 3, 4, 5] as const;
const M = (tier: number): number => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, tier);
const D = (tier: number): number => sizeAt(COURSE_TUNING, { m: 0, plus: 0, d: 1 }, tier);
const L = (tier: number): number => stepsAt(LIFT, tier);

/** A card of a test: its kind, or "rubble", and its tier (stone). */
type Card = KindKey | "rubble" | readonly [KindKey, number];
const keyOf = (c: Card): KindKey | "rubble" => (typeof c === "string" ? c : c[0]);

type Play = {
  /** The row: each card and its first block, from 0. */
  readonly row: readonly (readonly [Card, number])[];
  /** The cards left in the hand, left to right. */
  readonly held?: readonly Card[];
  /** What stands already: on a block, or beside the course at -1. */
  readonly standing?: readonly (readonly [Card, number])[];
  /** The deck beside them. */
  readonly pile?: readonly Card[];
  readonly relics?: readonly string[];
  readonly len?: number;
  readonly fight?: (c: CourseState, s: GameState) => void;
};

type Board = {
  readonly row: readonly CardUid[];
  readonly held: readonly CardUid[];
  readonly fires: readonly Fire[];
  /** The tiers a card fired at, in order. */
  readonly tiers: (uid: CardUid) => number[];
  /** What each foe and the front one lost, and Wren's Guard, once the Work is done. */
  readonly lost: readonly number[];
  readonly hurt: number;
  readonly guard: number;
  readonly course: CourseState;
  /** What the course said of the Work, `event:n`. */
  readonly said: readonly string[];
  /** Her next turn: her hand, and the piles. */
  readonly next: GameState;
  readonly hand: readonly CardUid[];
  readonly discard: readonly CardUid[];
};

/** Deals the fight, presses Work, and reads the forecast, the board after the Work and her next turn. */
function press(p: Play): Board {
  const cards = [...p.row.map(([c]) => c), ...(p.held ?? []), ...(p.standing ?? []).map(([c]) => c), ...(p.pile ?? [])];
  const deck = cards.map((c) => {
    const tier = typeof c === "string" ? 1 : c[1];
    const key = keyOf(c);
    return { card: key === "rubble" ? (game.content.hardJunk as CardId) : kindId(key), upgraded: tier > 0 && key !== "rubble", tier };
  });
  const s0 = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck, relics: (p.relics ?? []) as RelicId[], flags: [], hp: 70 }, 1);
  const uids = (Object.keys(s0.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
  const n = p.row.length;
  const h = p.held?.length ?? 0;
  const row = uids.slice(0, n);
  const held = uids.slice(n, n + h);
  const s = edit(s0, (es, c) => {
    for (const e of es.enc.enemies) e.hp = 9999;
    if (p.len !== undefined) c.len = p.len;
    const piles = es.enc.piles;
    piles.hand = [...row, ...held].map((uid) => ({ uid, paired: false }));
    piles.window = [];
    piles.unseen = uids.slice(n + h + (p.standing?.length ?? 0), cards.length);
    for (const [i, [card, at]] of (p.standing ?? []).entries()) {
      const uid = uids[n + h + i]!;
      piles.unseen = [uid, ...piles.unseen];
      raise(es, c, uid, at, { width: at < 0 ? 0 : KINDS[keyOf(card) as KindKey].width });
    }
    p.fight?.(c, es.state);
  }, game);
  const payload = p.row.map(([, at], i) => `${row[i]!}@${at}`).join(",");
  const said = forecastWork(game, s, payload)!;
  const pressed = work(s, payload, game);
  const shown = flat(said.events);
  expect(flat(pressed.events).slice(0, shown.length), "the forecast says what the Work does").toEqual(shown);
  const after = read(said.after, game);
  const next = read(pressed.state, game).enc.piles;
  return {
    row,
    held,
    fires: forecast(game, s, payload)!,
    tiers: (uid) => shown.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === uid ? [e.n] : [])),
    lost: after.enc.enemies.map((e) => 9999 - e.hp),
    hurt: 9999 - after.enc.enemies[0]!.hp,
    guard: after.enc.player.block,
    course: courseIn(said.after, game),
    said: shown.flatMap((e) => (e.e === "mech" && e.by === COURSE ? [`${e.ev}:${e.n}`] : [])),
    next: pressed.state,
    hand: next.hand.map((x) => x.uid),
    discard: next.discard,
  };
}

/** The words of a card at a tier, without its width. */
const text = (key: KindKey, tier = 1): string => cardText(game, game.content.cards[kindId(key)]!, tier)!.replace(/ Width \d\.$/, "");
const BRACES = ["brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace"] as const;

describe("Read the Grain", () => {
  it("each card to the right gains a tier more than the one before it, and the last L more", () => {
    for (const t of TIERS) {
      const b = press({ len: 6, row: [[["grain", t], 0], ["brace", 1], ["brace", 3], ["pick", 4]] });
      expect([t, ...b.row.slice(1).map(b.tiers)]).toEqual([t, [1], [2], [3 + L(t)]]);
    }
  });

  it("counts what stands to its right, and lifts by its own metal, not by what lifted it", () => {
    const b = press({ len: 6, standing: [["cairn", 0], ["wall", 3]], row: [["grain", 1], ["brace", 2], ["pick", 4]] });
    // The Cairn gives everything to its right a tier.
    expect(b.row.slice(1).map(b.tiers)).toEqual([[2], [4]]);
  });

  it("with one card to its right it gives nothing under bluesilver, and the Work says so", () => {
    const one = (t: number) => press({ row: [[["grain", t], 0], ["pick", 1]] });
    expect([one(1).tiers(one(1).row[1]!), one(1).said.includes("alone:1")]).toEqual([[1], true]);
    expect([one(2).tiers(one(2).row[1]!), one(2).said.includes("alone:1")]).toEqual([[2], false]);
    expect(press({ row: [["grain", 0]] }).said).toContain("alone:0");
  });

  it("says it", () => {
    expect(text("grain")).toBe("The second card to the right gains a tier, the third 2, the fourth 3, and so on.");
    expect(text("grain", 3)).toBe("The second card to the right gains a tier, the third 2, the fourth 3, and so on. The last gains 2 tiers more.");
  });
});

describe("Leave a Gap", () => {
  it("the first card past the empty blocks fires once more for each, L tiers higher", () => {
    for (const t of TIERS) {
      const b = press({ len: 6, row: [[["gap", t], 0], ["pick", 3], ["brace", 5]] });
      expect([t, b.tiers(b.row[1]!), b.tiers(b.row[2]!)]).toEqual([t, [1 + L(t), 1 + L(t), 1 + L(t)], [1]]);
    }
  });

  it("a frozen block is an empty one, a wide card is reached at its first block, and with no gap it does nothing and says so", () => {
    const frozen = press({ len: 5, standing: [["wall", 3]], row: [["gap", 1]], fight: (c, s) => void (c.rime = { n: 1, until: s.screen.screen === "encounter" ? s.screen.enc.turn : 0 }) });
    expect(frozen.fires.filter((f) => f.at === 3).length).toBe(2);
    const wide = press({ len: 5, row: [["gap", 0], ["mattock", 2]] });
    expect(wide.tiers(wide.row[1]!).length).toBe(2);
    const none = press({ row: [["gap", 0], ["pick", 1]] });
    expect([none.tiers(none.row[1]!), none.said.includes("alone:0")]).toEqual([[1], true]);
  });

  it("says it, on one block", () => {
    expect([text("gap"), KINDS.gap.width]).toEqual(["The first card past the empty blocks to its right fires once more for each of them.", 1]);
    expect(text("gap", 2)).toBe("The first card past the empty blocks to its right fires once more for each of them, and gains a tier.");
  });
});

describe("Clear the Rubble", () => {
  it("hits every foe for D for each card left in the hand, Rubble among them, and every Rubble leaves the fight", () => {
    for (const t of TIERS) {
      const b = press({ row: [[["clear", t], 0], ["wall", 1], ["brace", 2]], held: ["pick", "rubble", "brace", "rubble"], pile: BRACES });
      expect([t, ...b.lost]).toEqual([t, ...b.lost.map(() => 4 * D(t))]);
      const piles = read(b.next, game).enc.piles;
      const gone = [b.held[1]!, b.held[3]!];
      expect(gone.map((u) => piles.exhausted.includes(u))).toEqual([true, true]);
      expect(gone.some((u) => piles.discard.includes(u) || b.hand.includes(u))).toBe(false);
    }
  });

  it("fired twice it counts the Rubble once, since it has left; with nothing left in the hand it hits no one", () => {
    expect(press({ row: [["swing", 0], ["clear", 1]], held: ["pick", "rubble"] }).hurt).toBe(2 * D(1) + D(1));
    expect(press({ row: [["clear", 0], ["brace", 1]] }).hurt).toBe(0);
  });

  it("says it", () => {
    expect(text("clear")).toBe(`Hit every foe once, for ${D(1)} for each card left in your hand. Every Rubble among them leaves the fight.`);
  });
});

describe("Set Aside", () => {
  const keep = (t: number) => stepsAt([1, 2, 3, 4, 5], t);

  it("the first cards left in the hand stay there for next turn, a tier higher for the rest of the fight, beside the turn's whole draw", () => {
    const held: Card[] = ["pick", "mattock", "brace", "pick", "brace", "pick", "brace"];
    const plain = press({ row: [["brace", 0]], held, pile: BRACES });
    for (const t of TIERS) {
      const b = press({ row: [[["aside", t], 0]], held, pile: BRACES });
      const stay = b.held.slice(0, keep(t));
      expect([t, b.hand.slice(0, keep(t))]).toEqual([t, stay]);
      expect(b.hand.length - plain.hand.length).toBe(keep(t));
      expect(b.held.slice(keep(t)).every((u) => b.discard.includes(u))).toBe(true);
      expect(b.course.kept).toEqual(Object.fromEntries(stay.map((u) => [String(u), 1])));
    }
  });

  it("the tier is on the card when it is laid, and Rubble is passed over", () => {
    const b = press({ row: [["aside", 0]], held: ["rubble", "pick", "brace"], pile: BRACES });
    const pick = b.held[1]!;
    expect(b.hand.slice(0, 2)).toEqual([pick, b.held[2]!]);
    expect(forecast(game, b.next, `${pick}@0`)!.find((f) => f.uid === pick)!.tier).toBe(2);
    expect(b.discard).toContain(b.held[0]!);
  });

  it("a second fire of it is a second tier for the same cards", () => {
    const b = press({ row: [["swing", 0], ["aside", 1]], held: ["pick", "brace", "brace"], pile: BRACES });
    expect([b.course.kept, b.hand.slice(0, 2)]).toEqual([{ [String(b.held[0]!)]: 2, [String(b.held[1]!)]: 2 }, b.held.slice(0, 2)]);
  });

  it("says it", () => {
    expect(text("aside")).toBe("After this Work, the first 2 cards left in your hand stay there for next turn, a tier higher for the rest of the fight.");
    expect(text("aside", 0)).toBe("After this Work, the first card left in your hand stays there for next turn, a tier higher for the rest of the fight.");
  });
});

describe("Second Wind", () => {
  it("gives Guard M and the draw of its metal", () => {
    const plain = press({ row: [["brace", 0]], pile: BRACES });
    for (const t of TIERS) {
      const b = press({ row: [[["wind", t], 0]], pile: BRACES });
      expect([t, b.guard, b.hand.length - plain.hand.length]).toEqual([t, M(t), stepsAt([2, 2, 3, 3, 4], t)]);
    }
  });

  it("says it", () => {
    expect(text("wind")).toBe(`Guard ${M(1)}. Draw 2 cards more next turn.`);
  });
});

describe("Sand the Blocks", () => {
  const S = (t: number) => stepsAt([2, 2, 3, 4, 5], t);
  /** The tier the pick of the next hand fires at on block `at` of `s`. */
  const nextAt = (s: GameState, uid: CardUid, at: number): number => forecast(game, s, `${uid}@${at}`)!.find((f) => f.uid === uid)!.tier;

  it("its own block and every block left empty give the card laid there next turn its tiers; any other block laid on or stood on gives none", () => {
    for (const t of TIERS) {
      const b = press({ len: 5, standing: [["wall", 3]], row: [[["salt", t], 0], ["brace", 1], ["aside", 4]], held: ["pick", "mattock"], pile: BRACES });
      const [pick, mattock] = b.held as [CardUid, CardUid];
      expect([t, b.course.sand]).toEqual([t, { "0": S(t), "2": S(t) }]);
      // Set Aside kept both, a tier up.
      expect([nextAt(b.next, pick, 0), nextAt(b.next, pick, 2), nextAt(b.next, pick, 1), nextAt(b.next, mattock, 1)]).toEqual([2 + S(t), 2 + S(t), 2, 2 + S(t)]);
    }
  });

  it("a wide card over two sanded blocks gains once, the more of the two, and the Work it is read in spends all of it", () => {
    const b = press({ row: [["mattock", 1]], held: ["pick"], pile: BRACES, fight: (c) => void (c.sand = { "0": 9, "1": 2, "2": 5 }) });
    expect([b.tiers(b.row[0]!), b.course.sand]).toEqual([[1 + 5], undefined]);
  });

  it("fired twice it sands twice as deep, a thawed block is sanded, and none freezes; Long Shift's round leaves the sand", () => {
    const b = press({ len: 5, standing: [["cairn", 0]], row: [["swing", 1], ["salt", 2], ["longshift", 3]], fight: (c, s) => void (c.rime = { n: 1, until: s.screen.screen === "encounter" ? s.screen.enc.turn : 0 }) });
    expect([b.course.sand, b.course.rime.n, b.said.filter((e) => /^(thawed|sanded|again)/.test(e))]).toEqual([{ "2": 4, "4": 4 }, 0, ["thawed:1", "again:1", "sanded:2"]]);
  });

  it("says it", () => {
    expect(text("salt")).toBe("Frozen blocks thaw, and none freezes before your next Work. This block and every block you leave empty this Work are sanded: next turn the card laid there gains 2 tiers.");
  });
});

describe("Crust of Bread", () => {
  const crust = (t: number, lost: number | undefined, extra: Partial<Play> = {}) =>
    press({ row: [[["crust", t], 0]], ...extra, fight: (c, s) => { s.run.hp = 20; s.run.maxHp = 200; if (lost !== undefined) c.lost = lost; } });
  /** The health she mended in the Work. */
  const mended = (b: Board): number => b.said.reduce((n, e) => n + (e.startsWith("healed:") ? Number(e.slice(7)) : 0), 0);

  it("mends what the foes' last turn took, at most 2M, and is gone for the fight", () => {
    for (const t of TIERS) {
      expect([t, mended(crust(t, 1000)), mended(crust(t, 4))]).toEqual([t, 2 * M(t), 4]);
      const b = crust(t, 1000);
      expect(read(b.next, game).enc.piles.exhausted).toContain(b.row[0]!);
    }
  });

  it("hits the front foe for all the turn took, however much of it is mended, at every fire; the mend is never more than it took", () => {
    for (const t of TIERS) expect([t, crust(t, 60).hurt, crust(t, 4).hurt]).toEqual([t, 60, 4]);
    const twice = press({ row: [["swing", 0], ["crust", 1]], fight: (c, s) => { s.run.hp = 20; c.lost = 13; } });
    expect([twice.said.filter((e) => e.startsWith("healed")), twice.hurt]).toEqual([["healed:10", "healed:3"], 26]);
  });

  it("counts what the walls lost in that turn as well, a wall that broke among them, for the hit and not for the mend", () => {
    const health = (c: CourseState): number => c.built.reduce((n, b) => n + b.health, 0);
    const first = press({ standing: [["wall", 1], ["wall", 2]], row: [["brace", 0]], pile: BRACES, fight: (c, now) => { now.run.hp = 900; now.run.maxHp = 900; c.built[0]!.health = 30; c.built[1]!.health = 3; } });
    let [s, walls, took] = [first.next, health(first.course), 0];
    for (let turn = 0; turn < 6; turn++) {
      const c = courseIn(s, game);
      expect([turn, c.wallsLost ?? 0]).toEqual([turn, walls - health(c)]);
      took += c.wallsLost ?? 0;
      walls = health(courseIn(forecastWork(game, s, "")!.after, game));
      s = work(s, "", game).state;
    }
    expect(took).toBeGreaterThan(0);
    const b = press({ row: [["crust", 0]], fight: (c, now) => { now.run.hp = 20; c.lost = 4; c.wallsLost = 22; } });
    expect([mended(b), b.hurt]).toEqual([4, 26]);
  });

  it("with nothing lost it mends nothing and hits for nothing", () => {
    const b = crust(1, undefined);
    expect([mended(b), b.hurt]).toEqual([0, 0]);
  });

  it("is an attack: Bright as Day fires it from the hand, and it is gone for the fight", () => {
    const b = press({ standing: [["lamp", -1]], row: [["noon", 0]], held: ["crust"], fight: (c, s) => { s.run.hp = 20; c.lost = 13; } });
    expect([mended(b), b.hurt, read(b.next, game).enc.piles.exhausted.includes(b.held[0]!)]).toEqual([10, 13, true]);
  });

  it("the course counts what the foes' turn took, that turn alone, and never what a Work's own snap took", () => {
    let s = press({ row: [["brace", 0]], pile: BRACES, fight: (_c, now) => { now.run.hp = 900; now.run.maxHp = 900; } }).next;
    let hp = 900;
    let hurt = 0;
    for (let turn = 0; turn < 6; turn++) {
      const now = read(s, game).run.hp;
      expect([turn, courseIn(s, game).lost ?? 0]).toEqual([turn, hp - now]);
      if (hp > now) hurt++;
      hp = now;
      s = work(s, "", game).state;
    }
    expect(hurt).toBeGreaterThan(0);
  });

  it("says it", () => {
    expect(text("crust")).toBe(`Once it fires, it is gone for the rest of the fight. Mend what the foes' last turn took from you, at most ${2 * M(1)}, and hit the front foe for what it took from you and your walls.`);
  });
});

describe("Bright as Day", () => {
  const thrown = (b: Board) => b.fires.filter((f) => f.at === FROM_HAND).map((f) => [f.uid, f.tier]);

  it("the attacks left in the hand fire after the Work, the widest first and then from the left, one for each light, L tiers higher, and go to the discard pile", () => {
    const held: Card[] = ["brace", "pick", "crowbar", "sledge", "pick", "mattock"];
    for (const t of TIERS) {
      const b = press({ len: 5, standing: [["lamp", -1], ["lamp", -1], ["moonstone", 4]], row: [[["noon", t], 0], ["pick", 1]], held, pile: BRACES });
      const [, pick, crowbar, sledge, , mattock] = b.held as CardUid[];
      expect([t, thrown(b)]).toEqual([t, [[sledge, 1 + L(t)], [crowbar, 1 + L(t)], [mattock, 1 + L(t)], [pick, 1 + L(t)]]]);
      // After the row's own fires.
      expect(b.fires.findIndex((f) => f.at === FROM_HAND)).toBeGreaterThan(b.fires.findIndex((f) => f.uid === b.row[1]!));
      expect(b.held.every((u) => b.discard.includes(u) || b.hand.includes(u))).toBe(true);
      expect(b.hurt).toBeGreaterThan(0);
    }
  });

  it("with no light nothing fires; a light laid in the same Work counts", () => {
    expect(thrown(press({ row: [["noon", 0]], held: ["pick"] }))).toEqual([]);
    const b = press({ row: [["noon", 0], ["lamp", 1]], held: ["pick"] });
    expect(thrown(b)).toEqual([[b.held[0]!, 1]]);
  });

  it("a card thrown finds nothing beside it: a Chisel lifts no card of the row, a Pick digs no seam, a Temper lifts no edge, and no foe snaps", () => {
    // The one "changes nothing" said is the standing Temper's own: two cards to its right, and no edge.
    const b = press({ len: 5, standing: [["lamp", -1], ["lamp", -1], ["temper", 0]], row: [["noon", 1], ["brace", 2]], held: ["chisel", ["pick", 4]], fight: (c) => void (c.seam.ore = 9) });
    expect([thrown(b).map(([, t]) => t), b.tiers(b.row[1]!), b.course.dug, b.said.filter((e) => /^(nothing|alone|snapped)/.test(e))]).toEqual([[1, 4], [1], 0, ["alone:2"]]);
  });

  it("a second fire throws the same cards again, one the hand kept fires at its tier and still stays, and a used-up card leaves the fight", () => {
    const twice = press({ standing: [["lamp", -1]], row: [["swing", 0], ["noon", 1]], held: ["pick", "mattock"] });
    expect(thrown(twice).map(([u]) => u)).toEqual([twice.held[1]!, twice.held[1]!]);
    const both = press({ standing: [["lamp", -1]], row: [["aside", 0], ["noon", 1]], held: ["mattock", "pick"], pile: BRACES });
    expect([thrown(both), both.hand[0]]).toEqual([[[both.held[0]!, 2]], both.held[0]!]);
    const gone = press({ standing: [["lamp", -1]], row: [["noon", 0]], held: ["pick", "cavein"] });
    expect([thrown(gone).map(([u]) => u), read(gone.next, game).enc.piles.exhausted.includes(gone.held[1]!)]).toEqual([[gone.held[1]!], true]);
  });

  // Regression (2026-12-22): Hone's "each time it fires" was read after a fire of the row alone.
  it("a honed card climbs when it is thrown, as when it is laid", () => {
    const b = press({ standing: [["lamp", -1]], row: [["swing", 0], ["noon", 1]], held: ["pick"], fight: (c, s) => void (c.honed = Object.fromEntries(Object.keys(s.run.deck).map((u) => [u, 1]))) });
    expect(thrown(b).map(([, t]) => t)).toEqual([1, 2]);
  });

  it("the front foe takes from a thrown card what the forecast said, and its line names the hand", () => {
    const b = press({ standing: [["lamp", -1]], row: [["noon", 0]], held: ["mattock"] });
    expect(b.hurt).toBe(2 * M(1) + 2);
  });

  it("says it", () => {
    expect(text("noon")).toBe("After this Work, attacks left in your hand fire, the widest first, one for each light lit.");
    expect(text("noon", 3)).toBe("After this Work, attacks left in your hand fire, the widest first, one for each light lit, each 2 tiers higher.");
  });
});

describe("Edge on Edge", () => {
  const thrown = (b: Board) => b.fires.filter((f) => f.at === FROM_HAND).map((f) => [f.uid, f.tier]);
  const order = (row: Parameters<typeof press>[0]["row"], held: Card[], standing: Parameters<typeof press>[0]["standing"] = []) => {
    const b = press({ len: 6, standing, row, held });
    return thrown(b).map(([u]) => held[b.held.indexOf(u as CardUid)]);
  };

  it("after the Work the hand's edges fire, the widest first and then from the left, one for each edge side by side on its right", () => {
    expect(order([["edgeonedge", 0], ["pick", 1], ["pick", 2]], ["brace", "chisel", "sledge", "adze", "rubble"])).toEqual(["sledge", "chisel"]);
    expect(order([["pick", 0], ["edgeonedge", 1], ["pick", 2]], ["brace", "hammer", "adze"])).toEqual(["hammer"]);
    expect(order([["edgeonedge", 0], ["sledge", 1]], ["hammer", "adze", "pick"])).toEqual(["hammer", "adze"]);
  });

  it("a card that is no edge, a thing that stands and an empty block each break the row, and an edge past it counts for nothing", () => {
    const held: Card[] = ["hammer", "adze", "hatchet"];
    expect(order([["edgeonedge", 0], ["pick", 1], ["brace", 2], ["pick", 3]], held)).toEqual(["hammer"]);
    expect(order([["edgeonedge", 0], ["pick", 1], ["pick", 3]], held, [["temper", 2]])).toEqual(["hammer"]);
    expect(order([["edgeonedge", 0], ["pick", 1], ["pick", 3]], held)).toEqual(["hammer"]);
    expect(order([["edgeonedge", 0], ["wall", 1], ["pick", 2]], held)).toEqual([]);
  });

  it("each fires at its own tier and is not laid: no Temper lifts it, nothing counts it, and no Edge on Edge fires from a hand", () => {
    const row: Parameters<typeof press>[0]["row"] = [["edgeonedge", 1], ["pick", 2], ["pick", 3]];
    const b = press({ len: 5, standing: [["temper", 0]], row, held: [["hammer", 3], "edgeonedge", "adze"] });
    expect(thrown(b)).toEqual([[b.held[0]!, 3], [b.held[2]!, 1]]);
    expect(b.tiers(b.row[1]!)).toEqual(press({ len: 5, standing: [["temper", 0]], row, held: [] }).tiers(b.row[1]!));
  });

  it("the front foe takes from them what the row's forecast said", () => {
    const by = (held: Card[]) => press({ len: 5, row: [["edgeonedge", 0], ["pick", 1], ["pick", 2]], held }).hurt;
    expect(by(["pick", "hammer"]) - by([])).toBe(3 * M(1));
  });

  it("a raise is for the next card, and the cards of the hand keep their own", () => {
    const b = press({ len: 5, row: [[["edgeonedge", 3], 0], ["pick", 1]], held: ["pick"] });
    expect([b.tiers(b.row[1]!), thrown(b)]).toEqual([[1 + L(3)], [[b.held[0]!, 1]]]);
  });
});

describe("Salt Pouch", () => {
  const relics = ["delve_saltpouch"];

  it("after each Work the first card left in the hand stays for next turn, no tier higher; without it none does", () => {
    const held: Card[] = ["rubble", "pick", "brace"];
    const b = press({ row: [["brace", 0]], held, pile: BRACES, relics });
    const plain = press({ row: [["brace", 0]], held, pile: BRACES });
    expect([b.hand[0], b.hand.length - plain.hand.length, b.course.kept ?? {}]).toEqual([b.held[1]!, 1, {}]);
    expect(plain.discard).toContain(plain.held[1]!);
    // The next Work with nothing laid: the same card is still the first, and stays again.
    expect(read(work(b.next, "", game).state, game).enc.piles.hand[0]!.uid).toBe(b.held[1]!);
  });

  it("the first card is the first, whatever Set Aside keeps", () => {
    const b = press({ row: [["aside", 0]], held: ["pick", "brace", "brace"], pile: BRACES, relics });
    expect([b.hand.slice(0, 2), b.said.filter((e) => e.startsWith("stayed"))]).toEqual([b.held.slice(0, 2), ["stayed:2"]]);
  });
});
