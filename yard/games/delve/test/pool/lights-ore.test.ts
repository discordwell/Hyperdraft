// The lights' and the lode's cards of 2026-12-22 (Brace, Dazzle, Glowworm Jar, Night Eyes, Prospector's Lamp, Look for
// Flaws, Burst the Vein, Dowsing, Tailings Heap; Hard Hat the keepsake), each laid in the pack's own game at every tier,
// wood to a tier past roots-metal. Work is pressed and the board is read, and the forecast shown before the press is
// held to say every event the Work then says. Only the foes are this file's own: each makes one move for ever.

import { describe, expect, it } from "vitest";
import type { ActionDef, CaseDef, EnemyDef, Game, GameState } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game as PACK } from "../../content/index.ts";
import { RAVENOUS, RISE, STATUS_ID } from "../../content/statuses.ts";
import { forecastWork } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import { digAt, LIFT, sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import type { CourseCaseData, CourseFoeData, Place, StatusWord } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { courseIn, deckOf, edit, flat, read, work } from "../helpers/course-fixture.ts";

const TIERS = [0, 1, 2, 3, 4, 5] as const;
const M = (tier: number): number => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, tier);
const D = (tier: number): number => digAt(COURSE_TUNING, tier);
const L = (tier: number): number => stepsAt(LIFT, tier);

type Foe = { readonly hp?: number; readonly hit?: number; readonly night?: boolean; readonly holds?: Partial<Record<StatusWord, number>> };
type Card = KindKey | readonly [KindKey, number];
type Setup = { readonly place?: Place; readonly foes?: readonly Foe[]; readonly wave?: Foe; readonly seam?: CourseCaseData["seam"]; readonly relics?: readonly string[] };

const HP = 500;
const tierOf = (c: Card): number => (typeof c === "string" ? 1 : c[1]);
const keyOf = (c: Card): KindKey => (typeof c === "string" ? c : c[0]);

const foeDef = (f: Foe, i: number): EnemyDef => {
  const move: ActionDef = {
    id: actionId(`lo_${i}`), name: "Move", how: "bite",
    effect: [f.hit === undefined ? { op: "applyStatus", status: RISE, stacks: 1, target: { sel: "self" } } : { op: "attack", amount: f.hit, times: 1 }],
  };
  return {
    id: enemyId(`lo_${i}`), name: `Foe ${i + 1}`, acts: [1, 2, 3], role: "regular", hp: f.hp ?? 9999,
    pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [COURSE]: { night: f.night === true } satisfies CourseFoeData },
  };
};

/** A fight whose whole deck is in the hand each turn; a row is cards by their place in the deck, "0@3 1@1" (blocks from 0). */
class Fight {
  private readonly game: Game;
  private readonly deck: readonly Card[];
  s: GameState;
  /** What the last Work did, before the foes' turn. */
  private after: GameState | null = null;
  private told: ReturnType<typeof flat> = [];

  constructor(deck: readonly Card[], { place = "fell", foes = [{}, {}], wave, seam, relics = [] }: Setup = {}) {
    this.deck = deck;
    const defs = [...foes, ...(wave === undefined ? [] : [wave])].map(foeDef);
    const base = PACK.content.cases[fightId(1)] as CaseDef;
    const slot = (d: EnemyDef) => ({ enemy: d.id, cast: null, ownStep: null });
    const own: CaseDef = {
      ...base, id: caseId("lights_ore"), enemies: defs.slice(0, foes.length).map(slot),
      waves: wave === undefined ? [] : [{ enemies: [slot(defs[foes.length]!)], turn: 2 }],
      mech: { ...base.mech, [COURSE]: { place, ...(seam === undefined ? {} : { seam }) } },
    };
    this.game = { ...PACK, content: { ...PACK.content, enemies: { ...PACK.content.enemies, ...Object.fromEntries(defs.map((d) => [d.id, d])) }, cases: { ...PACK.content.cases, [own.id]: own } } };
    const s = encounterState(this.game, { caseId: own.id, difficulty: "regular", soured: false, deck: deck.map((c) => ({ card: kindId(keyOf(c)), upgraded: tierOf(c) > 0, tier: tierOf(c) })), relics: relics as never, flags: [], hp: HP }, 1);
    this.s = edit(s, (es) => {
      for (const [i, f] of foes.entries()) for (const [w, n] of Object.entries(f.holds ?? {})) (es.enc.enemies[i]!.statuses as Record<string, number>)[STATUS_ID[w as StatusWord]] = n;
    }, this.game);
  }

  private uid(i: number): number {
    const same = this.deck.slice(0, i).filter((c) => keyOf(c) === keyOf(this.deck[i]!)).length;
    return deckOf(this.s, keyOf(this.deck[i]!))[same]!;
  }

  /** Lays the row, holds the forecast to the Work, and ends the turn. */
  work(row = ""): this {
    const payload = row.split(" ").filter((x) => x !== "").map((x) => x.split("@").map(Number)).map(([i, at]) => `${this.uid(i!)}@${at!}`).join(",");
    const said = forecastWork(this.game, this.s, payload)!;
    const pressed = work(this.s, payload, this.game);
    const shown = flat(said.events);
    this.told = flat(pressed.events);
    expect(this.told.slice(0, shown.length), "the forecast says what the Work does").toEqual(shown);
    this.after = said.after;
    this.s = pressed.state;
    return this;
  }

  /** The state the Work left, the foes' turn not yet come. */
  private get board() {
    return read(this.after!, this.game).enc;
  }
  get guard(): number {
    return this.board.player.block;
  }
  hurt(i = 0): number {
    const e = this.board.enemies[i]!;
    return e.maxHp - e.hp;
  }
  foe(status: StatusWord, i = 0): number {
    return (this.board.enemies[i]!.statuses as Readonly<Record<string, number>>)[STATUS_ID[status]] ?? 0;
  }
  get course() {
    return courseIn(this.after!, this.game);
  }
  get lights(): number {
    return this.lit(this.after!);
  }
  /** The lights as the next turn starts. */
  get lightsNow(): number {
    return this.lit(this.s);
  }
  private lit(s: GameState): number {
    return lightsLit(courseIn(s, this.game), (id) => KINDS[id.replace(/^delve_/, "") as KindKey].course);
  }
  /** The tiers a card of the deck fired at. */
  fired(i: number): number[] {
    const uid = this.uid(i);
    return this.told.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === uid ? [e.n] : []));
  }
  /** The names of the course's events a card of the deck made, less its fires. */
  events(i: number): string[] {
    const uid = this.uid(i);
    return this.told.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev !== "fired" && e.about?.card === uid ? [e.ev] : []));
  }
  get hp(): number {
    return this.s.run.hp;
  }
  get hand(): number {
    return read(this.s, this.game).enc.piles.hand.length;
  }
  get screen() {
    const { screen } = observe(this.game, this.s);
    if (screen.view !== "encounter") throw new Error(`the screen is ${screen.view}`);
    return screen;
  }
  stacks(status: string, i = 0): number {
    return (read(this.s, this.game).enc.enemies[i]!.statuses as Readonly<Record<string, number>>)[status] ?? 0;
  }
}

const fight = (deck: readonly Card[], setup?: Setup): Fight => new Fight(deck, setup);
const at = <T>(f: (t: number) => T): T[] => TIERS.map(f);
/** A seam nothing here empties, of a metal every tier digs, and what a stone Pick on the face takes from it. */
const RICH = { metal: 0, ore: 5000 };

describe("Brace: Guard M+1, and M+1 more if the next card digs", () => {
  const guard = (t: number, next: KindKey, row = "0@0 1@1") => fight([["brace", t], next], { seam: RICH }).work(row).guard;
  it("gives it twice before a Pick, on the face or off it, and once before a card that does not dig, or none", () => {
    expect(at((t) => guard(t, "pick"))).toEqual(at((t) => 2 * (M(t) + 1)));
    expect(at((t) => guard(t, "pick", "0@2 1@3"))).toEqual(at((t) => 2 * (M(t) + 1)));
    expect(at((t) => guard(t, "chisel"))).toEqual(at((t) => M(t) + 1));
    expect(at((t) => guard(t, "pick", "0@0"))).toEqual(at((t) => M(t) + 1));
  });
  it("asks the card in the next block, not one after a gap or before it, and says nothing of an empty block", () => {
    expect([guard(1, "pick", "0@0 1@2"), guard(1, "pick", "1@0 0@1")]).toEqual([6, 6]);
    expect(fight(["brace"]).work("0@0").events(0)).toEqual([]);
  });
});

describe("Dazzle: every lit foe for M+1, and for M more for each Blinded it holds", () => {
  const foes: readonly Foe[] = [{ holds: { blinded: 3 } }, { holds: { blinded: 1 } }, {}];
  it("reads each foe's own Blinded, and hits only the lit", () => {
    for (const t of TIERS) {
      const dark = fight([["dazzle", t]], { foes }).work("0@0");
      expect([0, 1, 2].map((i) => dark.hurt(i))).toEqual([M(t) + 1 + 3 * M(t), 0, 0]);
      const lit = fight(["lamp", ["dazzle", t]], { foes }).work("0@0 1@1");
      expect([0, 1, 2].map((i) => lit.hurt(i))).toEqual([M(t) + 1 + 3 * M(t), M(t) + 1 + M(t), M(t) + 1]);
    }
  });
});

describe("Glowworm Jar: a light, and one more for each foe that has fallen", () => {
  const FRAIL: Foe = { hp: 1 };
  it("is one light, leaves its block and stays lit; as it is laid it draws a card for next turn and lifts the next card, and not again", () => {
    for (const t of TIERS) {
      const deck: Card[] = [["glowworm", t], ...Array.from({ length: 12 }, () => "brace" as const)];
      const f = fight(deck).work("0@0 1@1");
      const bare = fight(deck).work("1@1");
      expect([f.lights, f.course.built.map((b) => b.at)]).toEqual([1, [-1]]);
      expect(f.fired(1)).toEqual([1 + L(t)]);
      expect(f.hand).toBe(bare.hand + 1);
      expect([f.work("").lights, f.hand]).toEqual([1, bare.work("").hand]);
    }
  });
  it("counts the foes felled before it was set, those it sees fall, and one that came in later", () => {
    const f = fight(["pick", "glowworm", "chisel"], { foes: [FRAIL, FRAIL, {}], wave: FRAIL });
    expect(f.work("0@0").work("1@1").lights).toBe(2);
    // The Chisel hits the farthest foe, the one that came in.
    expect(f.work("2@0").lights).toBe(3);
    expect(f.work("0@0").lights).toBe(4);
  });
  it("counts a foe that Cracks fell in the foes' turn", () => {
    const f = fight(["glowworm"], { foes: [{ hp: 3, hit: 1, holds: { cracks: 9 } }, {}] }).work("0@0");
    expect([f.lights, f.lightsNow]).toEqual([1, 2]);
  });
  it("feeds a card that counts lights, and Mirror Stone doubles all of it", () => {
    const f = fight(["pick", "glowworm", "ineyes", "mirror"], { foes: [FRAIL, {}] }).work("0@0 1@1 2@2");
    expect([f.lights, f.hurt()]).toEqual([2, 2 * M(1)]);
    expect(f.work("3@0").lights).toBe(4);
  });
});

describe("Night Eyes: every next move shows for the fight; the next card gains a tier, and L more for each foe in the dark", () => {
  const foes: readonly Foe[] = [{}, {}, {}];
  it("counts the foes no light falls on", () => {
    // The meadow's front foe stands in Wren's own lamp: two of the three are in the dark.
    expect(at((t) => fight([["eyes", t], "brace", "brace"], { foes }).work("0@0 1@1 2@2").fired(1))).toEqual(at((t) => [2 + 2 * L(t)]));
    expect(at((t) => fight(["lamp", ["eyes", t], "brace"], { foes }).work("0@0 1@1 2@2").fired(2))).toEqual(at(() => [2]));
    expect(fight([["eyes", 2], "brace", "brace"], { foes }).work("0@0 1@1 2@2").fired(2)).toEqual([1]);
  });
  it("shows every foe's move in the Old Country for the rest of the fight", () => {
    const f = fight(["eyes", "brace"], { place: "hall", foes });
    const shown = () => f.screen.enemies.map((e) => e.intent !== null);
    expect(shown()).toEqual([false, false, false]);
    expect([f.work("0@0") && shown(), f.work("1@0") && shown()]).toEqual([[true, true, true], [true, true, true]]);
  });
});

describe("Prospector's Lamp: a light beside the course, and every card that digs digs D more", () => {
  const dug = (row: string, t: number, digger: Card = "pick"): Fight => fight([["prospector", t], digger, "pick"], { seam: RICH }).work(row);
  it("adds its own D to a dig, in the Work it is laid and in each after it", () => {
    const alone = at((t) => dug("1@3", t).course.dug);
    expect(at((t) => dug("0@0 1@3", t).course.dug)).toEqual(at((t) => alone[t]! + D(t)));
    for (const t of TIERS) {
      const f = dug("0@0", t);
      expect([f.lights, f.course.dug]).toEqual([1, 0]);
      expect(f.work("1@3").course.dug).toBe(alone[t]! + D(t));
    }
  });
  it("two add both", () => {
    const f = fight(["prospector", "prospector", "pick"], { seam: RICH }).work("0@0 1@1 2@3");
    expect(f.course.dug).toBe(dug("1@3", 1).course.dug + 2 * D(1));
  });
});

describe("Look for Flaws: every foe gains M Cracks for each light lit", () => {
  it("counts the lights as it fires", () => {
    expect(at((t) => [0, 1].map((i) => fight([["flaws", t]]).work("0@0").foe("cracks", i)))).toEqual(at(() => [0, 0]));
    expect(at((t) => [0, 1].map((i) => fight(["lamp", ["flaws", t]]).work("0@0 1@1").foe("cracks", i)))).toEqual(at((t) => [M(t), M(t)]));
    expect(at((t) => fight(["lamp", "moonstone", ["flaws", t]]).work("0@0 1@1 2@2").foe("cracks"))).toEqual(at((t) => 3 * M(t)));
  });
});

describe("Burst the Vein: after this Work, every foe once, for M for each ore dug this Work and each before it beyond the seam's own", () => {
  it("counts what the Pick on the face digs after it, wherever it lies", () => {
    for (const t of TIERS) {
      const f = fight([["burst", t], "pick"], { seam: RICH }).work("0@0 1@3");
      expect(f.course.dug).toBeGreaterThan(0);
      expect([f.hurt(0), f.hurt(1)]).toEqual([M(t) * f.course.dug, M(t) * f.course.dug]);
      expect(f.events(0)).toContain("acted");
    }
  });
  it("counts nothing of an earlier Work's dig within the seam's own ore, and nothing dug hits nobody", () => {
    const f = fight(["burst", "pick"], { seam: RICH }).work("1@3").work("0@0");
    expect(f.hurt()).toBe(0);
  });
  it("counts each ore once in the Work it is dug: ore past the seam's own is not counted twice", () => {
    // Shake Loose's ore is beyond the seam's own from the first.
    const f = fight(["burst", "shake"]).work("0@0 1@1");
    const loose = f.hurt(1) - M(1);
    expect(loose).toBe(2 * M(1));
    // The next Work, with nothing dug in it, counts them as beyond the seam's own.
    const before = f.hurt(1);
    expect(f.work("0@0").hurt(1) - before).toBe(2 * M(1));
  });
  it("counts Mother Lode's second count of an ore as one more", () => {
    const f = fight(["burst", "pick", "motherlode"], { seam: RICH }).work("2@0 0@1 1@3");
    expect(f.hurt()).toBe(M(1) * 2 * f.course.dug);
  });
});

describe("Dowsing: Guard D for each ore left in the seam", () => {
  it("counts the ore there as it fires, before the digger on the face", () => {
    expect(at((t) => fight([["dowsing", t], "pick"], { seam: { metal: 0, ore: 9 } }).work("0@0 1@3").guard)).toEqual(at((t) => 9 * D(t)));
    const f = fight(["dowsing", "pick"], { seam: { metal: 0, ore: 9 } }).work("1@3");
    const left = 9 - f.course.dug;
    expect(left).toBeGreaterThan(0);
    expect(f.work("0@0").guard).toBe(left * D(1));
  });
  it("gives nothing once the seam is dug out", () => {
    const f = fight(["dowsing", "pick"], { seam: { metal: 0, ore: 1 } });
    expect(f.work("1@3").work("0@0").guard).toBe(0);
  });
});

describe("Tailings Heap: after this Work, a wall of M for each ore dug this fight; at 0 it breaks", () => {
  it("stands with what this Work's digger brought, and what was dug before", () => {
    for (const t of TIERS) {
      const f = fight([["tailings", t], "pick"], { seam: RICH }).work("0@0 1@3");
      expect(f.course.dug).toBeGreaterThan(0);
      expect(f.course.built.map((b) => [b.at, b.health])).toEqual([[0, M(t) * f.course.dug]]);
      const g = fight([["tailings", t], "pick"], { seam: RICH }).work("1@3").work("0@0 1@3");
      expect(g.course.built[0]!.health).toBe(M(t) * g.course.dug);
    }
  });
  it("breaks with no ore dug, and goes to the discard pile", () => {
    const f = fight(["tailings"]).work("0@0");
    expect([f.course.built, f.events(0)]).toEqual([[], ["built", "acted", "broke"]]);
    expect(f.hand).toBe(1);
  });
});

describe("Hard Hat: hits from foes in the dark meet Guard, and no night thing is Ravenous", () => {
  const relics = ["delve_hardhat"];
  it("in the meadow, Guard meets the hit of a foe in the dark", () => {
    const lost = (held: readonly string[]) => HP - fight(["brace"], { foes: [{}, { hit: 6 }], relics: held }).work("0@0").hp;
    expect([lost([]), lost(relics)]).toEqual([6, 0]);
  });
  it("in the salt, a night thing in the dark has no Ravenous, and with no hat it has", () => {
    const foes: readonly Foe[] = [{ night: true, hit: 1 }, { night: true, hit: 1 }];
    const ravenous = (held: readonly string[]) => [0, 1].map((i) => fight(["brace"], { place: "salt", foes, relics: held }).stacks(RAVENOUS, i));
    expect([ravenous([]).every((n) => n > 0), ravenous(relics)]).toEqual([true, [0, 0]]);
  });
});
