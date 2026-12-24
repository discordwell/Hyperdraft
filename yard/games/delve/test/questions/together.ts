// The proofs of what two cards, or a card and a rule, do together (wiki/questions.ts), each by its question's id: the
// answer played through the game's real `step`, and the contrast with it (helpers/proof.ts).
//
// The fights are the pack's: its cards, tuning, statuses and both modules, on Regular. Only the foes are this file's own,
// each with one move it makes for ever. No number of the pack is written down: a proof measures a card in one fight and
// holds the other fight to it, or finds in the answer the number it measured (`told`).

import { expect } from "vitest";
import type { ActionDef, CardUid, CaseDef, EnemyDef, EnemyUid, Game, GameEvent, GameState, Op, StatusKey } from "../../../../packages/core/src/index.ts";
import { RULE_FACTORS, actionId, caseId, enemyId, legalAction, relicId, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game as pack } from "../../content/index.ts";
import { BLINDED, CRACKS, RISE, UNDERMINED } from "../../content/statuses.ts";
import { forecastWork } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import type { Built, CourseCaseData, CourseFoeData, CourseState, Place } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { courseIn, flat, noneSleeps, read } from "../helpers/course-fixture.ts";
import type { Proofs } from "../helpers/proof.ts";

// ---- a fight -----------------------------------------------------------------------------------------------------------

const HP = 70;
/** A foe that hits `times` for `hit` every turn, or with no hit gains a point of Rise, which strikes nobody. */
type Foe = { readonly hp?: number; readonly hit?: number; readonly times?: number; /** What it snaps back for. */ readonly snaps?: number };
type Card = KindKey | "rubble" | readonly [KindKey, number];
type Setup = { readonly foes?: readonly Foe[]; readonly place?: Place; /** The ore of the seam: none, so that no card digs, unless it says. */ readonly ore?: number; readonly relics?: readonly string[]; readonly seed?: number };

const foeDef = (f: Foe, i: number): EnemyDef => {
  const does: Op = f.hit === undefined ? { op: "applyStatus", status: RISE, stacks: 1, target: { sel: "self" } } : { op: "attack", amount: f.hit, times: f.times ?? 1 };
  const move: ActionDef = { id: actionId(`together_${i}`), name: "Move", effect: [does], how: "bite" };
  return { id: enemyId(`together_${i}`), name: `Foe ${i + 1}`, acts: [1, 2, 3], role: "regular", hp: f.hp ?? 9000, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [COURSE]: { night: false, ...(f.snaps === undefined ? {} : { snaps: f.snaps }) } satisfies CourseFoeData } };
};
const cardOf = (k: KindKey | "rubble") => (k === "rubble" ? pack.content.hardJunk : kindId(k));

/** The fight at one moment. */
class Board {
  private readonly game: Game;
  private readonly s: GameState;
  /** The foes the fight opened with, front first, the fallen among them. */
  private readonly foes: readonly EnemyUid[];
  constructor(game: Game, s: GameState, foes: readonly EnemyUid[]) {
    this.game = game;
    this.s = s;
    this.foes = foes;
  }
  private get enc() {
    return read(this.s, this.game).enc;
  }
  private foe(i: number) {
    return this.enc.enemies.find((e) => e.uid === this.foes[i]);
  }
  stands(i = 0): boolean {
    return this.foe(i) !== undefined;
  }
  /** The health a foe that stands has lost. */
  hurt(i = 0): number {
    const e = this.foe(i);
    if (e === undefined) throw new Error(`foe ${i + 1} has fallen`);
    return e.maxHp - e.hp;
  }
  has(status: StatusKey, i = 0): number {
    return (this.foe(i)?.statuses as Readonly<Record<string, number>> | undefined)?.[status] ?? 0;
  }
  get course(): CourseState {
    return courseIn(this.s, this.game);
  }
  /** What stands on a block, counted from 1. */
  on(block: number): Built | undefined {
    return this.course.built.find((b) => b.at >= 0 && b.at < block && block <= b.at + b.width);
  }
  /** The health of the wall on a block. */
  wall(block: number): number {
    const b = this.on(block);
    if (b === undefined) throw new Error(`nothing stands on block ${block}`);
    return b.health;
  }
  get blocks(): number {
    return this.course.len;
  }
  get lights(): number {
    return lightsLit(this.course, (id) => KINDS[id.replace(/^delve_/, "") as KindKey].course);
  }
  get guard(): number {
    return this.enc.player.block;
  }
  get hp(): number {
    return this.s.run.hp;
  }
  private kinds(uids: readonly { readonly uid: CardUid }[]): string[] {
    return uids.map(({ uid }) => (this.s.run.deck[uid]!.card === pack.content.hardJunk ? "rubble" : this.s.run.deck[uid]!.card.replace(/^delve_/, "")));
  }
  get hand(): string[] {
    return this.kinds(this.enc.piles.hand);
  }
}

/** A fight under way. A deck of six cards or fewer is the whole hand each turn; each card is called by its kind ("pick", a second "pick2"). */
class Fight {
  private readonly game: Game;
  private s: GameState;
  private readonly foes: readonly EnemyUid[];
  private said: readonly GameEvent[] = [];
  private left: Board | null = null;

  constructor(deck: readonly Card[], { foes = [{}], place = "fell", ore = 0, relics = [], seed = 1 }: Setup = {}) {
    const defs = foes.map(foeDef);
    const base = pack.content.cases[fightId(1)] as CaseDef;
    // The pack's first fight with its foes, place, seam and waves changed, and nobody asleep by the seam.
    const seam: CourseCaseData = { place, seam: { metal: 2, ore } };
    const own: CaseDef = { ...base, id: caseId("together"), enemies: defs.map((d) => ({ enemy: d.id, cast: null, ownStep: null })), waves: [], mech: { ...base.mech, [COURSE]: seam } };
    this.game = { ...pack, content: { ...pack.content, enemies: { ...pack.content.enemies, ...Object.fromEntries(defs.map((d) => [d.id, d])) }, cases: { ...pack.content.cases, [own.id]: own } } };
    const cards = deck.map((c) => (typeof c === "string" ? ([c, 1] as const) : c));
    this.s = encounterState(this.game, { caseId: own.id, difficulty: "regular", soured: false, deck: cards.map(([k, tier]) => ({ card: cardOf(k), upgraded: tier > 1, tier })), relics: relics.map((r) => relicId(`delve_${r}`)), flags: [], hp: HP }, seed);
    const { enc } = read(this.s, this.game);
    noneSleeps(enc);
    this.foes = enc.enemies.map((e) => e.uid);
  }

  private uid(name: string): CardUid {
    const [, kind, nth] = /^([a-z]+)(\d*)$/.exec(name)!;
    const uid = (Object.keys(this.s.run.deck).map(Number) as CardUid[]).filter((u) => this.s.run.deck[u]!.card === cardOf(kind as KindKey)).sort((a, b) => a - b)[Number(nth === "" ? 1 : nth) - 1];
    if (uid === undefined) throw new Error(`the deck holds no ${name}`);
    return uid;
  }

  /** Lays the row, "cairn@1 pick@2" a Cairn on block 1 and a Pick on block 2, and ends the turn: the Work, the foes' turn, and the next turn's start. */
  work(row = ""): this {
    const payload = row.split(" ").filter((x) => x !== "").map((x) => x.split("@") as [string, string]).map(([name, block]) => `${this.uid(name)}@${Number(block) - 1}`).join(",");
    const l = legalAction(this.game, this.s, `endTurn:${payload}`);
    if (l === null) throw new Error(`"${row}" may not be laid now`);
    const work = forecastWork(this.game, this.s, payload)!;
    const r = step(this.game, this.s, l.action, { events: true });
    if (!r.ok) throw new Error(`"${row}" was refused`);
    this.said = flat(r.events);
    const told = flat(work.events);
    // The Work the page shows before the press is the one the step made, so `after` is the fight the step went through.
    expect(this.said.slice(0, told.length)).toEqual(told);
    this.left = new Board(this.game, work.after, this.foes);
    this.s = r.state;
    return this;
  }

  /** The fight as the last Work left it, the foes' turn not yet come. */
  get after(): Board {
    if (this.left === null) throw new Error("no Work yet");
    return this.left;
  }
  /** The fight as the turn stands now. */
  get now(): Board {
    return new Board(this.game, this.s, this.foes);
  }
  get won(): boolean {
    return this.s.screen.screen !== "encounter" && this.s.run.lastEncounter?.result === "victory";
  }
  get hp(): number {
    return this.s.run.hp;
  }
  /** How many cards of a kind the run's deck holds. */
  inDeck(kind: KindKey | "rubble"): number {
    return Object.values(this.s.run.deck).filter((c) => c.card === cardOf(kind)).length;
  }
  /** The level a card activated at in the last Work, once for each time it did. */
  fired(name: string): number[] {
    const uid = this.uid(name);
    return this.said.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === uid ? [e.n] : []));
  }
  /** What the last Work and the foes' turn after it said of one kind, the numbers of it. */
  events(ev: string): number[] {
    return this.said.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === ev ? [e.n] : []));
  }
}

const fight = (deck: readonly Card[], setup?: Setup): Fight => new Fight(deck, setup);
/** A fight of a deck larger than the hand whose first hand holds these kinds. */
function dealt(kinds: readonly KindKey[], deck: readonly Card[], setup: Setup = {}): Fight {
  for (let seed = 1; seed < 500; seed++) {
    const f = fight(deck, { ...setup, seed });
    if (kinds.every((k) => f.now.hand.includes(k))) return f;
  }
  throw new Error(`no hand of ${kinds.join(", ")}`);
}
/** What one Work of `row` takes from the front foe's health, against a foe that strikes nobody. */
const hits = (row: string, deck: readonly Card[], setup?: Setup): number => fight(deck, setup).work(row).after.hurt();
/** The levels a card activates at in one Work of `row`. */
const levels = (name: string, row: string, deck: readonly Card[], setup?: Setup): number[] => fight(deck, setup).work(row).fired(name);
/** What a foe's hit for `n` does while it is Blinded. */
const blinded = (n: number): number => Math.floor((n * RULE_FACTORS.shaken) / 10000);
const more = (n: number): Card[] => Array.from({ length: n }, () => "brace" as const);
/** Every number the answer to a question says. */
const told = (id: string): number[] => [...Object.values(QUESTIONS).flat().find((x) => x.id === id)!.a.matchAll(/\d+/g)].map((m) => Number(m[0]));

// ---- the proofs --------------------------------------------------------------------------------------------------------

export const PROOFS: Proofs = {
  "next-over-a-gap": {
    says: "no",
    shows: "a Step Up and a Chisel each lift a Pick on the very next block, and not one with an empty block between",
    play: () => {
      const deck: Card[] = ["shim", "chisel", "pick"];
      for (const by of ["shim", "chisel"] as const) {
        expect(levels("pick", `${by}@1 pick@2`, deck)[0]).toBeGreaterThan(1);
        expect(levels("pick", `${by}@1 pick@3`, deck)).toEqual([1]);
      }
    },
  },
  "wall-keeps-its-health": {
    says: "yes",
    shows: "a Drystone Wall laid after a Step Up stands with more than one laid alone, still has it all a turn later and gains by then what the other gains; one lifted by a Cairn keeps it when a Landslide has thrown the Cairn",
    play: () => {
      const deck: Card[] = ["shim", "wall", "cairn", "landslide"];
      const plain = fight(deck).work("wall@2"), high = fight(deck).work("shim@1 wall@2");
      const [bare, built] = [plain.after.wall(2), high.after.wall(2)];
      const gains = plain.work().after.wall(2) - bare;
      expect(told("wall-keeps-its-health")).toEqual([built, bare, gains]);
      expect(built).toBeGreaterThan(bare);
      expect(high.now.wall(2)).toBe(built);
      expect(high.work().after.wall(2)).toBe(built + gains);
      const cairn = fight(deck).work("cairn@1 wall@2");
      const lifted = cairn.after.wall(2);
      expect(lifted).toBeGreaterThan(bare);
      cairn.work("landslide@3");
      expect([cairn.after.on(1), cairn.after.wall(2) >= lifted]).toEqual([undefined, true]);
      const then = cairn.after.wall(2);
      expect(cairn.work().after.wall(2)).toBe(then + gains);
    },
  },
  "after-the-last-foe": {
    says: "no",
    shows: "a Pick on the last block digs after a Pick that leaves a foe standing; where that Pick fells the only foe, the second never activates and no ore is dug",
    play: () => {
      const deck: Card[] = ["pick", "pick"];
      const one = hits("pick@1", deck);
      const on = fight(deck, { ore: 9, foes: [{ hp: one + 1 }] }).work("pick@1 pick2@4");
      expect([on.fired("pick2").length, on.events("dug").length, on.won]).toEqual([1, 1, false]);
      const won = fight(deck, { ore: 9, foes: [{ hp: one }] }).work("pick@1 pick2@4");
      expect([won.fired("pick2").length, won.events("dug").length, won.won]).toEqual([0, 0, true]);
    },
  },
  "shim-on-what-stands": {
    says: "yes",
    shows: "a Step Up laid just before a Drystone Wall of last turn has it gain more health that turn; with a block between it gains the usual; a Once More has the standing wall gain twice",
    play: () => {
      const deck: Card[] = ["wall", "shim", "swing"];
      const gained = (row: string): number => {
        const f = fight(deck).work("wall@4"), before = f.now.wall(4);
        return f.work(row).after.wall(4) - before;
      };
      const usual = gained("");
      expect(told("shim-on-what-stands")).toEqual([gained("shim@3"), usual]);
      expect(gained("shim@3")).toBeGreaterThan(usual);
      expect([gained("shim@2"), gained("swing@3")]).toEqual([usual, 2 * usual]);
    },
  },
  "swing-on-what-stays": {
    says: "fact",
    shows: "after a Once More a Cairn lifts the Pick by twice as much and next turn by as much as any Cairn; a Drystone Wall stands with its health and one turn's gain; a Lampstone is one light as it is without",
    play: () => {
      const deck: Card[] = ["swing", "cairn", "pick", "wall", "lamp"];
      const [plain] = levels("pick", "cairn@2 pick@3", deck), f = fight(deck).work("swing@1 cairn@2 pick@3");
      const w = fight(deck).work("wall@2"), bare = w.after.wall(2), gains = w.work().after.wall(2) - bare;
      expect(told("swing-on-what-stays")).toEqual([2 * (plain! - 1), bare, gains]);
      expect(f.fired("pick")).toEqual([1 + 2 * (plain! - 1)]);
      expect(f.work("pick@3").fired("pick")).toEqual([plain]);
      expect(fight(deck).work("swing@1 wall@2").after.wall(2)).toBe(bare + gains);
      expect([fight(deck).work("lamp@2").after.lights, fight(deck).work("swing@1 lamp@2").after.lights]).toEqual([1, 1]);
    },
  },
  "two-swings": {
    says: "fact",
    shows: "a Pick activates once alone, twice after one Once More and 3 times after two in a row, the second of which activates twice, and hits as often",
    play: () => {
      const deck: Card[] = ["swing", "swing", "pick"];
      const f = fight(deck).work("swing@1 swing2@2 pick@3");
      expect([levels("pick", "pick@3", deck).length, levels("pick", "swing@2 pick@3", deck).length]).toEqual([1, 2]);
      expect([f.fired("swing").length, f.fired("swing2").length, f.fired("pick").length]).toEqual([1, 2, 3]);
      expect(told("two-swings")).toEqual([3]);
      expect(f.after.hurt()).toBe(3 * hits("pick@3", deck));
    },
  },
  "double-shift-and-swing": {
    says: "fact",
    shows: "a Pick after either activates twice; after Double Shift and then Once More, which itself activates twice, 4 times; after Once More and then Double Shift 3 times",
    play: () => {
      const deck: Card[] = ["doubleshift", "swing", "pick"], caves: Setup = { place: "salt" };
      expect([levels("pick", "doubleshift@1 pick@3", deck, caves).length, levels("pick", "swing@1 pick@2", deck, caves).length]).toEqual([2, 2]);
      const first = fight(deck, caves).work("doubleshift@1 swing@3 pick@4"), last = fight(deck, caves).work("swing@1 doubleshift@2 pick@4");
      expect(first.fired("swing").length).toBe(2);
      expect(told("double-shift-and-swing")).toEqual([first.fired("pick").length, last.fired("pick").length]);
      expect([first.after.hurt(), last.after.hurt()]).toEqual([4, 3].map((n) => n * hits("pick@1", deck, caves)));
    },
  },
  "gap-right-after": {
    says: "fact",
    shows: "a Pick past one, two and three empty blocks activates 2, 3 and 4 times; with the Pick or a Brace on the very next block, whatever is empty after it, once",
    play: () => {
      const deck: Card[] = ["gap", "pick", "brace"];
      const times = (row: string): number => levels("pick", row, deck, { place: "salt" }).length;
      expect([times("gap@1 pick@3"), times("gap@1 pick@4"), times("gap@1 pick@5")]).toEqual([2, 3, 4]);
      expect([times("gap@1 pick@2"), times("gap@1 brace@2 pick@5"), times("pick@1 gap@2")]).toEqual([1, 1, 1]);
    },
  },
  "drive-fresh-cairn": {
    says: "yes",
    shows: "Drive Home hits twice after a Cairn laid to its left in the same row, once before one laid to its right, and twice the turn after that",
    play: () => {
      const deck: Card[] = ["cairn", "drive"];
      const times = (f: Fight): number => {
        const [level] = f.fired("drive");
        return f.after.hurt() / hits("drive@1", [["drive", level!]]);
      };
      expect(times(fight(deck).work("cairn@1 drive@2"))).toBe(2);
      const right = fight(deck).work("drive@1 cairn@2");
      expect(times(right)).toBe(1);
      const before = right.now.hurt();
      right.work("drive@1");
      expect(right.after.hurt() - before).toBe(2 * hits("drive@1", deck));
    },
  },
  "drive-hits-go-on": {
    says: "fact",
    shows: "Drive Home with two Cairns hits a strong front foe with every hit and the one behind with none; a front foe that one hit fells takes one, and the foe behind all the rest",
    play: () => {
      const deck: Card[] = ["cairn", "cairn", "drive"], row = "cairn@1 cairn2@2 drive@3";
      const strong = fight(deck, { foes: [{}, {}] }).work(row), all = strong.after.hurt(0);
      expect(strong.after.hurt(1)).toBe(0);
      const one = hits("drive@1", [["drive", strong.fired("drive")[0]!]]);
      expect(all).toBeGreaterThan(2 * one);
      const weak = fight(deck, { foes: [{ hp: 1 }, {}] }).work(row);
      expect([weak.after.stands(0), weak.after.hurt(1)]).toEqual([false, all - one]);
    },
  },
  "landslide-both-sides": {
    says: "yes",
    shows: "Landslide hits nobody with nothing standing, or with a Drystone Wall, which stays; with a Cairn to its right it hits, and as hard with a Cairn Wall or a Digging Cairn there or to its left, and that thing is gone; with one Cairn on each side it hits as with two on its left, and both are gone; a Cairn laid to its right in the same Work adds no hit and stays; with Cairn Mortar the Drystone Wall is as good as a Cairn and falls",
    play: () => {
      const deck: Card[] = ["landslide", "cairn", "throughstone", "claimcairn", "wall"];
      const slide = (stood: string, at: number): readonly [number, boolean] => {
        const f = fight(deck).work(stood).work(`landslide@${at}`), block = stood.split("@")[1];
        return [f.after.hurt(), block !== undefined && f.after.on(Number(block)) !== undefined];
      };
      const [one, stays] = slide("cairn@3", 1);
      expect([one > 0, stays]).toEqual([true, false]);
      expect([slide("", 2), slide("wall@1", 2)]).toEqual([[0, false], [0, true]]);
      for (const k of ["throughstone", "claimcairn"]) expect([k, slide(`${k}@1`, 2), slide(`${k}@3`, 1)]).toEqual([k, [one, false], [one, false]]);
      const mortar = fight(deck, { relics: ["dovetail"] }).work("wall@1").work("landslide@2");
      expect([mortar.after.hurt(), mortar.after.on(1)]).toEqual([one, undefined]);
      const two = (stood: string, at: number) => {
        const f = fight(deck).work(stood).work(`landslide@${at}`);
        return [f.after.hurt(), f.after.course.built.length];
      };
      expect(two("cairn@1 throughstone@3", 2)).toEqual(two("cairn@1 throughstone@2", 3));
      expect(two("cairn@1 throughstone@3", 2)).toEqual([expect.any(Number), 0]);
      const same = fight(deck).work("landslide@1 cairn@2");
      expect([same.after.hurt(), same.after.on(2) !== undefined]).toEqual([0, true]);
    },
  },
  "foot-again": {
    says: "no",
    shows: "a Rocking Stone laid gives a block and a card a turn; thrown down by a Landslide it leaves both; laid again it gives no more; a second one gives its own",
    play: () => {
      const f = dealt(["foot", "landslide"], ["foot", "landslide", ...more(20)]);
      const had = [f.now.blocks, f.now.hand.length] as const;
      const now = (): readonly [number, number] => [f.now.blocks - had[0], f.now.hand.length - had[1]];
      f.work("foot@1");
      expect(now()).toEqual([1, 1]);
      f.work();
      expect(now()).toEqual([1, 1]);
      while (!f.now.hand.includes("landslide")) f.work();
      f.work("landslide@2");
      expect([f.after.on(1), now()]).toEqual([undefined, [1, 1]]);
      while (!f.now.hand.includes("foot")) f.work();
      f.work("foot@1");
      expect(now()).toEqual([1, 1]);
      const two = fight(["foot", "foot"]), len = two.now.blocks;
      expect(two.work("foot@1 foot2@2").now.blocks).toBe(len + 2);
    },
  },
  "foot-sides": {
    says: "fact",
    shows: "a Rocking Stone alone hits, and so with a Brace on each side, with a wide Mattock for one of them or a wall that stands; with one side fuller it does not, however many empty blocks are on the other",
    play: () => {
      const deck: Card[] = ["foot", "brace", "brace", "mattock", "wall"];
      const hit = (row: string, stands = ""): boolean => fight(deck).work(stands).work(row).after.hurt() > 0;
      expect([hit("foot@1"), hit("brace@1 foot@2 brace2@3"), hit("brace@1 foot@2 brace2@4"), hit("foot@2 brace@3", "wall@1")]).toEqual([true, true, true, true]);
      expect([hit("brace@1 foot@2"), hit("brace@1 brace2@2 foot@3"), hit("foot@2", "wall@1"), hit("foot@1 brace@4")]).toEqual([false, false, false, false]);
      // The Mattock hits too, so what Rocking Stone adds is what it takes beyond that.
      const beside = (row: string): number => fight(deck).work(row).after.hurt();
      expect(beside("brace@1 foot@2 mattock@3") - beside("brace@1 mattock@3")).toBeGreaterThan(0);
    },
  },
  "counting-block": {
    says: "fact",
    shows: "with Counting Stones on block 1, or on the block after it, the card on block 4 activates twice and no other does; a wall that stands there gains twice; on block 4 itself nothing goes twice; with two of them block 4 goes three times",
    play: () => {
      const [block] = told("counting-block"), deck: Card[] = ["counting", "counting", "pick", "brace", "wall"];
      const f = fight(deck, { place: "salt" }).work(`counting@1 brace@3 pick@${block}`);
      expect([f.fired("brace"), f.fired("pick")].map((x) => x.length)).toEqual([1, 2]);
      expect(fight(deck, { place: "salt" }).work(`pick@${block} counting@5`).fired("pick").length).toBe(2);
      const gained = (row: string): number => {
        const g = fight(deck, { place: "salt" }).work(`wall@${block}`), was = g.now.wall(block!);
        return g.work(row).after.wall(block!) - was;
      };
      expect(gained("counting@1")).toBe(2 * gained(""));
      expect(fight(deck, { place: "salt" }).work(`pick@3 counting@${block} brace@5`).fired("pick").length).toBe(1);
      expect(fight(deck, { place: "salt" }).work(`counting@1 counting2@2 pick@${block}`).fired("pick").length).toBe(3);
    },
  },
  "two-mirrors": {
    says: "fact",
    shows: "one Lampstone is 1 light, 2 with a Mirror Stone and 4 with two, and Lamp in the Eyes hits for 4 times as much",
    play: () => {
      const deck: Card[] = ["lamp", "mirror", "mirror", "ineyes"];
      const eyes = (f: Fight, row: string): number => {
        const before = f.now.hurt();
        return f.work(row).after.hurt() - before;
      };
      const one = fight(deck).work("lamp@1"), two = fight(deck).work("lamp@1 mirror@2"), four = fight(deck).work("lamp@1 mirror@2 mirror2@3");
      expect([one.after.lights, two.after.lights, four.after.lights]).toEqual([1, 2, 4]);
      expect(told("two-mirrors")).toEqual([4, 2]);
      const by = eyes(one, "ineyes@4");
      expect([eyes(two, "ineyes@4"), eyes(four, "ineyes@4")]).toEqual([2 * by, 4 * by]);
    },
  },
  "lightroom-beside-next": {
    says: "fact",
    shows: "the turn after Light the Room is laid, a Pick on block 1 activates a level higher and one on block 2 does not, with block 1 empty or taken",
    play: () => {
      const deck: Card[] = ["lightroom", "pick", "pick"];
      const next = (row: string): Fight => fight(deck).work("lightroom@1").work(row);
      const both = next("pick@1 pick2@2");
      expect([both.fired("pick"), both.fired("pick2")]).toEqual([[2], [1]]);
      expect(next("pick@2").fired("pick")).toEqual([1]);
    },
  },
  "eyes-no-light": {
    says: "no",
    shows: "after Night Eyes no light is lit, Dazzle takes nothing from the foe behind and Lamp in the Eyes hits for nothing; after a Lampstone there is one, and both do",
    play: () => {
      const deck: Card[] = ["eyes", "lamp", "dazzle", "ineyes"], two: Setup = { foes: [{}, {}] };
      const after = (light: string) => {
        const f = fight(deck, two).work(`${light}@1`), { lights } = f.after;
        const dark = f.work("dazzle@1").after.hurt(1), before = f.now.hurt();
        return [lights, dark > 0, f.work("ineyes@1").after.hurt() > before];
      };
      expect(after("eyes")).toEqual([0, false, false]);
      expect(after("lamp")).toEqual([1, true, true]);
    },
  },
  "echo-same-turn": {
    says: "no",
    shows: "Strip the Seam digs ore enough for the dark to hear, and Deep Echo to its right in that Work has the Pick activate once; the turn after, twice",
    play: () => {
      const deck: Card[] = ["gad", "echo", "pick"];
      const f = fight(deck, { ore: 3 }).work("gad@1 echo@3 pick@4");
      expect([f.events("dug"), f.fired("pick").length]).toEqual([[3], 1]);
      expect(f.work("echo@1 pick@2").fired("pick").length).toBe(2);
      // With nothing heard it never does.
      expect(fight(deck).work("echo@1 pick@2").work("echo@1 pick@2").fired("pick").length).toBe(1);
    },
  },
  "drive-is-no-tool": {
    says: "no",
    shows: "after a Temper or an Anvil a Pick is lifted and Drive Home, Hail of Stones and Topple are not; Rock Breaker has the Pick hit harder and none of the three",
    play: () => {
      const no = ["drive", "hail", "topple"] as const;
      for (const by of ["temper", "anvil"] as const) {
        const deck: Card[] = [by, "pick", ...no];
        expect(levels("pick", `${by}@1 pick@2`, deck)[0]).toBeGreaterThan(1);
        for (const k of no) expect([by, k, levels(k, `${by}@1 ${k}@2`, deck)]).toEqual([by, k, [1]]);
      }
      const deck: Card[] = ["bar", "pick", ...no];
      expect(hits("bar@1 pick@2", deck)).toBeGreaterThan(hits("pick@2", deck));
      for (const k of no) expect([k, hits(`bar@1 ${k}@2`, deck)]).toEqual([k, hits(`${k}@2`, deck)]);
    },
  },
  "hand-takes-no-levels": {
    says: "no",
    shows: "a Pick that Bright as Day or Tool on Tool activates from the hand does so at its own level right of a Cairn, a Temper or an Anvil, which each lift the Pick that is laid; Spit on Your Hands has it hit harder",
    play: () => {
      for (const by of ["cairn", "temper", "anvil"] as const) {
        const f = fight([by, "edgeonedge", "pick", "pick"]).work(`${by}@1 edgeonedge@2 pick@3`);
        expect([by, f.fired("pick")[0]! > 1, f.fired("pick2")]).toEqual([by, true, [1]]);
      }
      const deck: Card[] = ["cairn", "noon", "lamp", "pick", "spit"];
      const lit = (row: string): Fight => fight(deck).work("lamp@1").work(row);
      const plain = lit("noon@2"), lifted = lit("cairn@1 noon@2");
      expect([plain.fired("pick"), lifted.fired("noon")[0]! > 1, lifted.fired("pick")]).toEqual([[1], true, [1]]);
      expect([lifted.after.hurt() === plain.after.hurt(), lit("spit@1 noon@2").after.hurt() > plain.after.hurt()]).toEqual([true, true]);
    },
  },
  "barrow-once-a-fight": {
    says: "no",
    shows: "a Pick after Wheelbarrow is in the next hand beside the whole draw; Crust of Bread, Keld's Favour and Cave-In are not, nor in any hand after",
    play: () => {
      const deck: Card[] = ["barrow", "pick", "crust", "commission", "cavein", ...more(3)];
      const long: Card[] = [...deck, ...more(12)];
      const back = (k: KindKey): readonly [boolean, number] => {
        const f = dealt(["barrow", k], long), was = f.now.hand.length;
        f.work(`barrow@1 ${k}@2`);
        return [f.now.hand.includes(k), f.now.hand.length - was];
      };
      expect(back("pick")).toEqual([true, 1]);
      for (const k of ["crust", "commission", "cavein"] as const) {
        expect([k, back(k)]).toEqual([k, [false, 0]]);
        const f = dealt(["barrow", k], deck).work(`barrow@1 ${k}@2`);
        for (let i = 0; i < 6; i++) expect([k, i, f.work().now.hand.includes(k)]).toEqual([k, i, false]);
      }
    },
  },
  "prop-twice": {
    says: "yes",
    shows: "Set a Prop gives a block and a card from the next turn, and after a Once More twice as many of both, which stay; it is in no hand of the fight after that",
    play: () => {
      const deck: Card[] = ["swing", "prop", ...more(4)], long: Card[] = [...deck, ...more(16)];
      const gives = (row: string): readonly [number, number] => {
        const f = dealt(["swing", "prop"], long), was = [f.now.blocks, f.now.hand.length] as const;
        f.work(row);
        const now = [f.now.blocks - was[0], f.now.hand.length - was[1]] as const;
        f.work();
        expect([f.now.blocks - was[0], f.now.hand.length - was[1]]).toEqual(now);
        return now;
      };
      const [once, twice] = [gives("prop@2"), gives("swing@1 prop@2")];
      expect(once).toEqual([1, 1]);
      expect([twice, told("prop-twice")]).toEqual([[2, 2], [2]]);
      const f = fight(deck).work("swing@1 prop@2");
      for (let i = 0; i < 4; i++) expect(f.work().now.hand).not.toContain("prop");
    },
  },
  "pouch-and-set-aside": {
    says: "no",
    shows: "with nothing kept the next hand is the draw; Deep Pocket adds one card to it, Set Aside two, and both together the same two",
    play: () => {
      const deck: Card[] = ["aside", "pick", "mattock", "chisel", "wedge", "hammer", "adze", "hatchet", "auger", "shim", "sap", "peg", "hail", "crowbar", "muffle", "hush", "wind", "spit"];
      const kept = (relics: readonly string[], row: string): readonly [number, readonly string[]] => {
        const f = dealt(["aside"], deck, { relics }), was = f.now.hand;
        f.work(row);
        // The kept are the first of the hand: they never left it.
        const n = f.now.hand.length - was.length;
        return [n, f.now.hand.slice(0, n)];
      };
      const [none, pouch, aside, both] = [kept([], ""), kept(["saltpouch"], ""), kept([], "aside@1"), kept(["saltpouch"], "aside@1")];
      expect([none[0], pouch[0], aside[0], both[0]]).toEqual([0, 1, 2, 2]);
      expect([both[1], both[1][0]]).toEqual([aside[1], pouch[1][0]]);
      expect(told("pouch-and-set-aside")).toEqual([aside[0]]);
    },
  },
  "spit-on-the-left": {
    says: "no",
    shows: "a Pick left of Spit on Your Hands hits as without it, and one right of it for more; the next turn a Pick anywhere hits for that much more",
    play: () => {
      const deck: Card[] = ["spit", "pick"];
      const plain = hits("pick@1", deck), right = hits("spit@1 pick@2", deck);
      const f = fight(deck).work("pick@1 spit@2");
      expect(f.after.hurt()).toBe(plain);
      expect(told("spit-on-the-left")).toEqual([right - plain]);
      expect(right).toBeGreaterThan(plain);
      expect(f.work("pick@1").after.hurt() - plain).toBe(right);
      expect(f.work().work("pick@4").after.hurt() - plain - right).toBe(right);
    },
  },
  "rise-on-walls": {
    says: "yes",
    shows: "with Rise from Spit on Your Hands, and with Heavy Gloves, a Turf Wall's own hit does as much more as a Pick's; so do a wall a Fold has hit, one Topple throws and one Rebuild throws, and a Bounce Back that hits back",
    play: () => {
      const rise = hits("spit@1 pick@2", ["spit", "pick"]) - hits("pick@2", ["spit", "pick"]);
      expect(rise).toBeGreaterThan(0);
      /** What the row does to the foe with Spit on Your Hands laid the turn before, and without it, after what `stands` was laid. */
      const gains = (stands: string, row: string, deck: readonly Card[], foe: Foe = {}): number => {
        const [with_, without] = [["spit@4"], []].map((first) => {
          const f = fight(["spit", ...deck], { foes: [foe] }).work([stands, ...first].join(" "));
          const before = f.now.hurt();
          return f.work(row).now.hurt() - before;
        });
        return with_! - without!;
      };
      // The Pick's hit and the Turf Wall's; Topple's own and the thrown wall's; the rest one hit alone.
      expect(gains("turf@1", "pick@2", ["turf", "pick"])).toBe(2 * rise);
      expect(gains("wall@1", "topple@2", ["wall", "topple"])).toBe(2 * rise);
      expect(gains("wall@1", "rebuild@2", ["wall", "rebuild"])).toBe(rise);
      expect(gains("fold@1", "brace@2", ["fold", "brace"])).toBe(rise);
      expect(gains("buttress@1 wall@2", "", ["buttress", "wall"], { hit: 1 })).toBe(rise);
      const gloves = (row: string) => hits(row, ["turf", "pick"], { relics: ["gloves"] }) - hits(row, ["turf", "pick"]);
      expect(gloves("pick@2")).toBeGreaterThan(0);
      expect(gloves("turf@1 pick@2")).toBe(2 * gloves("pick@2"));
    },
  },
  "cracks-and-rise": {
    says: "no",
    shows: "a foe with Cracks loses as many health as its turn starts, and as many to Split the Stone, with Rise on Wren and Undermined on it as with neither, where a Pick then hits for more",
    play: () => {
      const deck: Card[] = ["wedge", "spit", "findgrain", "split", "pick"];
      for (const [row, status] of [["spit@1", null], ["findgrain@1", UNDERMINED]] as const) {
        const f = fight(deck).work(`${row} wedge@2`), n = f.after.has(CRACKS);
        expect([n > 0, f.after.hurt(), f.now.hurt()]).toEqual([true, 0, n]);
        if (status !== null) expect(f.after.has(status)).toBeGreaterThan(0);
        expect(hits(`${row} split@2`, deck)).toBe(hits("split@2", deck));
        expect(hits(`${row} pick@2`, deck)).toBeGreaterThan(hits("pick@2", deck));
      }
    },
  },
  "cracks-before-it-acts": {
    says: "yes",
    shows: "a Wedge on a foe with no more health than its Cracks: it falls and Wren loses nothing, alone or before another; one with a point more loses them and strikes her",
    play: () => {
      const deck: Card[] = ["wedge"], n = fight(deck).work("wedge@1").after.has(CRACKS);
      const alone = fight(deck, { foes: [{ hp: n, hit: 9 }] }).work("wedge@1");
      expect([alone.after.stands(), alone.won]).toEqual([true, true]);
      const first = fight(deck, { foes: [{ hp: n, hit: 9 }, { hit: 2 }] }).work("wedge@1");
      expect([first.after.stands(0), first.now.stands(0), HP - first.hp]).toEqual([true, false, 2]);
      const lives = fight(deck, { foes: [{ hp: n + 1, hit: 9 }] }).work("wedge@1");
      expect([lives.now.hurt(), HP - lives.hp]).toEqual([n, 9]);
    },
  },
  "undermined-points": {
    says: "no",
    shows: "a Pick hits for the same with 1 Undermined on the foe and with 3, and for more than with none, and the 3 are there two turns longer; a foe with 1 Blinded takes as much from Wren as one with 2, and less than one with none",
    play: () => {
      const grain = (tier: number): Fight => fight([["findgrain", tier], "findgrain", "pick"]);
      const [one, many] = [grain(1).work("findgrain@1 pick@3"), grain(2).work("findgrain@1 findgrain2@2 pick@3")];
      expect([one.after.has(UNDERMINED), many.after.has(UNDERMINED)]).toEqual([1, 3]);
      expect(many.after.hurt()).toBe(one.after.hurt());
      expect(one.after.hurt()).toBe(Math.floor((hits("pick@3", ["pick"]) * RULE_FACTORS.exposed) / 10000));
      expect(one.after.hurt()).toBeGreaterThan(hits("pick@3", ["pick"]));
      /** The turns after this one on which the foe still has any. */
      const lasts = (f: Fight): number => {
        for (let n = 0; ; n++, f.work()) if (f.now.has(UNDERMINED) === 0) return n;
      };
      expect(lasts(many) - lasts(one)).toBe(2);
      const lost = (row: string): readonly [number, number] => {
        const f = fight([["lamp", 2], "moonstone"], { foes: [{ hit: 30 }] }).work(row);
        return [f.after.has(BLINDED), HP - f.hp];
      };
      expect([lost(""), lost("moonstone@1"), lost("lamp@1 moonstone@2")]).toEqual([[0, 30], [1, blinded(30)], [2, blinded(30)]]);
    },
  },
  "shatter-twice": {
    says: "no",
    shows: "Shatter on a foe with Cracks hits for as much after a Once More, where it activates twice, as alone, and the Cracks are gone either way",
    play: () => {
      const deck: Card[] = ["wedge", "swing", "shatter"];
      const shatter = (row: string) => {
        const f = fight(deck).work("wedge@1"), before = f.now.hurt();
        expect(f.now.has(CRACKS)).toBeGreaterThan(0);
        f.work(row);
        return [f.fired("shatter").length, f.after.hurt() - before, f.after.has(CRACKS)] as const;
      };
      const [once, twice] = [shatter("shatter@2"), shatter("swing@1 shatter@2")];
      expect(once[1]).toBeGreaterThan(0);
      expect([once, twice]).toEqual([[1, once[1], 0], [2, once[1], 0]]);
    },
  },
  "scoring-that-many": {
    says: "fact",
    shows: "Starter Crack alone gives no Cracks; before a Mattock as many as the Mattock hits for, before a Hammer as many as one of its two hits, and on an Undermined foe as many as the Pick then takes",
    play: () => {
      const deck: Card[] = ["scoring", "mattock", "hammer", "pick", "findgrain"];
      const gives = (row: string): number => fight(deck).work(row).after.has(CRACKS);
      const mattock = hits("mattock@2", deck);
      expect([gives("scoring@1"), gives("mattock@2"), gives("scoring@1 mattock@2")]).toEqual([0, 0, mattock]);
      expect(told("scoring-that-many")).toEqual([mattock, mattock, hits("scoring@1", deck)]);
      expect(gives("scoring@1 hammer@2")).toBe(hits("hammer@2", deck) / 2);
      const pick = hits("findgrain@1 scoring@2 pick@3", deck) - hits("findgrain@1 scoring@2", deck);
      expect(pick).toBeGreaterThan(hits("pick@3", deck));
      expect(gives("findgrain@1 scoring@2 pick@3")).toBe(pick);
    },
  },
  "two-fault-lines": {
    says: "fact",
    shows: "each Fault Line laid gives every foe its Cracks and no more on later turns; when a Pick fells the front foe with one standing, the next gains what it had once, with two twice, with none nothing, and the same when its Cracks fell it",
    play: () => {
      const deck: Card[] = ["faultline", "faultline", "wedge", "pick"], strong: Setup = { foes: [{}, {}] };
      const each = fight(deck, strong).work("faultline@1").after.has(CRACKS, 1);
      expect(told("two-fault-lines")).toEqual([each]);
      const two = fight(deck, strong).work("faultline@1 faultline2@2");
      expect([two.after.has(CRACKS, 0), two.after.has(CRACKS, 1), two.work().after.has(CRACKS, 1)]).toEqual([2 * each, 2 * each, 2 * each]);
      /** What the foe behind gains as the front one falls to a Pick, and what the front one had then. */
      const passed = (lines: string): readonly [number, number] => {
        // As much health as falls to the Cracks of the first turn, and one more for the Pick.
        const n = fight(deck, strong).work(`${lines} wedge@3`).after.has(CRACKS, 0);
        const f = fight(deck, { foes: [{ hp: n + 1 }, {}] }).work(`${lines} wedge@3`), was = f.now.has(CRACKS, 1);
        expect([f.now.stands(0), f.now.has(CRACKS, 0)]).toEqual([true, n]);
        f.work("pick@1");
        expect(f.after.stands(0)).toBe(false);
        return [f.after.has(CRACKS, 1) - was, n];
      };
      const [none, one, both] = [passed(""), passed("faultline@1"), passed("faultline@1 faultline2@2")];
      expect([none[0], one[0], both[0]]).toEqual([0, one[1], 2 * both[1]]);
      /** The same where the front foe falls to its Cracks as its turn starts. */
      const bled = (lines: string): readonly [number, number] => {
        const n = fight(deck, strong).work(`${lines} wedge@3`).after.has(CRACKS, 0);
        const f = fight(deck, { foes: [{ hp: n }, {}] }).work(`${lines} wedge@3`);
        expect([f.after.stands(0), f.now.stands(0)]).toEqual([true, false]);
        return [f.now.has(CRACKS, 1) - f.after.has(CRACKS, 1), n];
      };
      const [no, once, twice] = [bled(""), bled("faultline@1"), bled("faultline@1 faultline2@2")];
      expect([no[0], once[0], twice[0]]).toEqual([0, once[1], 2 * twice[1]]);
    },
  },
  "hurdle-line": {
    says: "fact",
    shows: "a foe that strikes twice, with another behind it: at a Swinging Gate both blows land, for what a Drystone Wall lets through, and next turn the other foe is in front and a Pick hits that one; one that stands alone stays, and strikes as before",
    play: () => {
      const two: Setup = { foes: [{ hit: 9, times: 2 }, {}] };
      const row = (wall: "wall" | "hurdle", foes: Setup) => fight([wall, "pick"], foes).work(`${wall}@1`);
      const [plain, gate] = [row("wall", two), row("hurdle", two)];
      expect(HP - gate.hp + gate.after.wall(1)).toBe(HP - plain.hp + plain.after.wall(1));
      expect([plain.work("pick@3").after.hurt(1), gate.work("pick@3").after.hurt(0)]).toEqual([0, 0]);
      expect([plain.after.hurt(0) > 0, gate.after.hurt(1) > 0]).toEqual([true, true]);
      const alone = row("hurdle", { foes: [{ hit: 9, times: 2 }] });
      expect([alone.events("sentBack"), alone.work("pick@3").after.hurt(0) > 0]).toEqual([[], true]);
    },
  },
  "buttress-behind-guard": {
    says: "no",
    shows: "a blow as large as the Guard of a Brace leaves the walls whole, and Bounce Back, Shale Wall and Swinging Gate do nothing; one point larger, or with no Brace, each does what it says in full",
    play: () => {
      const guard = fight(["brace"]).work("brace@1").after.guard;
      const answers = (hit: number, brace: boolean) => {
        const by = (row: string) => fight(["buttress", "wall", "shalewall", "hurdle", "brace"], { foes: [{ hit }, {}] }).work(`${row}${brace ? " brace@4" : ""}`);
        const back = by("buttress@1 wall@2");
        return [back.now.wall(2) < back.after.wall(2), back.now.hurt(), by("shalewall@1").now.has(CRACKS), by("hurdle@1").events("sentBack").length] as const;
      };
      const bare = answers(guard, false);
      expect(bare.every((x) => x === true || Number(x) > 0)).toBe(true);
      expect(answers(guard, true)).toEqual([false, 0, 0, 0]);
      expect(answers(guard + 1, true)).toEqual(bare);
    },
  },
  "two-standing-stones": {
    says: "no",
    shows: "with none standing no Guard stays; with one, and with two, half of what a turn left stays; and two give twice what one gives",
    play: () => {
      const deck: Card[] = ["standing", "standing", "brace", "brace"];
      const turn = (row: string): readonly [number, number] => {
        const f = fight(deck).work(row);
        return [f.after.guard, f.now.guard];
      };
      const [none, one, two] = [turn("brace@1 brace2@2"), turn("standing@1 brace@2 brace2@3"), turn("standing@1 standing2@2 brace@3 brace2@4")];
      expect([none[0] > 0, none[1]]).toEqual([true, 0]);
      expect([one[1], two[1]]).toEqual([Math.floor(one[0] / 2), Math.floor(two[0] / 2)]);
      const each = fight(deck).work("standing@1").after.guard;
      expect([told("two-standing-stones"), fight(deck).work("standing@1 standing2@2").after.guard]).toEqual([[each], 2 * each]);
    },
  },
  "digin-cards": {
    says: "fact",
    shows: "a Pick and a wall laid right of Hunker Down give Guard, hit nobody and build nothing, and both are in the hand again later; a wall that stands there gains as always; a card left of it activates",
    play: () => {
      const deck: Card[] = ["digin", "pick", "wall", "brace"];
      const f = fight(deck).work("digin@1 pick@2 wall@3");
      const one = fight(deck).work("digin@1 pick@2").after.guard;
      expect([one > 0, f.after.guard, f.after.hurt(), f.after.on(3)]).toEqual([true, 2 * one, 0, undefined]);
      expect(["pick", "wall"].every((k) => f.now.hand.includes(k))).toBe(true);
      const stands = (row: string): number => fight(deck).work("wall@3").work(row).after.wall(3);
      expect(stands("digin@1")).toBe(stands(""));
      expect(fight(deck).work("pick@1 digin@2").after.hurt()).toBe(hits("pick@1", deck));
    },
  },
  "guard-i-have": {
    says: "no",
    shows: "a Brace left of Drop Your Guard gives its Guard and hits nobody; one right of it hits the front foe for that much and gives none; with one on each side Wren keeps the first's",
    play: () => {
      const deck: Card[] = ["counterweight", "brace", "brace"];
      const turn = (row: string): readonly [number, number] => ((f) => [f.after.guard, f.after.hurt()])(fight(deck).work(row));
      const [guard] = turn("brace@1");
      expect([turn("brace@1 counterweight@2"), turn("counterweight@1 brace@2"), turn("brace@1 counterweight@2 brace2@3")]).toEqual([[guard, 0], [0, guard], [guard, guard]]);
    },
  },
  "weakspot-what-counts": {
    says: "fact",
    shows: "Every Weak Spot after a Pick takes half of what the Pick took, and after a wall's own hits half of those; laid first, or on the turn after, it takes nothing; after Cracks bit in the Work it counts them",
    play: () => {
      const deck: Card[] = [["pick", 3], "weakspot", "turf"];
      const pick = hits("pick@1", deck);
      expect(hits("pick@1 weakspot@2", deck)).toBe(pick + Math.floor(pick / 2));
      expect(hits("weakspot@1 pick@2", deck)).toBe(pick);
      expect(fight(deck).work("pick@1").work("weakspot@1").after.hurt()).toBe(pick);
      const wall = (row: string): number => ((f) => f.work(row).after.hurt())(fight(deck).work("turf@1"));
      const both = wall("pick@2");
      expect([both > pick, wall("pick@2 weakspot@3")]).toEqual([true, both + Math.floor(both / 2)]);
    },
  },
  "sharpen-level": {
    says: "yes",
    shows: "a Pick at level 1 after a level-3 Brace and Sharpen activates at level 3, and at the level a Step Up brought the Brace to; at level 4 it stays there; next turn it is level 1 again",
    play: () => {
      const deck: Card[] = [["brace", 3], "drawedge", "pick", "shim", ["chisel", 4]];
      expect(levels("pick", "brace@1 drawedge@2 pick@3", deck)).toEqual([3]);
      const up = levels("brace", "shim@1 brace@2 drawedge@3 pick@4", deck)[0]!;
      expect([up > 3, levels("pick", "shim@1 brace@2 drawedge@3 pick@4", deck)]).toEqual([true, [up]]);
      expect(levels("chisel", "brace@1 drawedge@2 chisel@3", deck)).toEqual([4]);
      expect(fight(deck).work("brace@1 drawedge@2 pick@3").work("pick@1").fired("pick")).toEqual([1]);
    },
  },
  "turf-and-many-hits": {
    says: "no",
    shows: "beside a Turf Wall, Drive Home that hits twice has it hit once for its health and lose half; after a Once More, where it activates twice, the wall hits twice",
    play: () => {
      const deck: Card[] = ["cairn", "turf", "drive", "swing"];
      const standing = (): Fight => fight(deck, { place: "salt" }).work("turf@1 cairn@5");
      const f = standing().work("drive@2");
      // The Cairn to its right lifts nothing: two hits of Drive Home's own, then the wall's.
      const health = standing().work().after.wall(1), two = 2 * hits("drive@1", deck);
      expect([f.events("wallHits"), f.after.hurt()]).toEqual([[health], two + health]);
      expect(f.after.wall(1)).toBe(health - Math.floor(health / 2));
      const again = fight(deck, { place: "salt" }).work("cairn@1").work("swing@2 drive@3 turf@4").work("swing@2 drive@3");
      expect([again.fired("drive").length, again.events("wallHits").length]).toEqual([2, 2]);
    },
  },
  "fold-any-card": {
    says: "no",
    shows: "with a Fold standing, a Brace and a Lampstone laid just left of a wall heal it as a Pick does, and these and a Cairn laid just right have it hit for as much as the Pick does, though none of them hits; a Brace two blocks off does neither",
    play: () => {
      const deck: Card[] = ["fold", "wall", "pick", "brace", "cairn", "lamp"], caves: Setup = { place: "salt" };
      /** What a card laid at a block, with the wall on 2 and the Fold on 5, does to the wall's health past its own gain, and to the foe. */
      const does = (row: string) => {
        const at = (r: string) => fight(deck, caves).work("wall@2 fold@5").work(r).after;
        const [bare, laid] = [at(""), at(row)];
        return [laid.wall(2) - bare.wall(2), laid.hurt() - bare.hurt()] as const;
      };
      const [heals] = does("pick@1"), [, struck] = does("pick@3"), own = hits("pick@1", deck, caves);
      expect([heals > 0, struck - own > 0]).toEqual([true, true]);
      for (const k of ["brace", "lamp"]) expect([k, does(`${k}@1`), does(`${k}@3`)]).toEqual([k, [heals, 0], [0, struck - own]]);
      expect(does("cairn@3")).toEqual([0, struck - own]);
      expect(does("brace@4")).toEqual([0, 0]);
    },
  },
  "topple-three-walls": {
    says: "fact",
    shows: "Topple alone hits for its own number; right of three Drystone Walls once more for each, each time for the health of all three; on three weak foes each hit fells one",
    play: () => {
      const deck: Card[] = ["wall", "wall", "wall", "topple"], row = "wall@1 wall2@2 wall3@3 topple@4";
      const own = hits("topple@4", deck), health = fight(deck).work("wall@1").after.wall(1);
      expect(told("topple-three-walls")).toEqual([own, health, 3, 3 * health]);
      const f = fight(deck).work(row);
      expect([f.after.hurt(), f.after.course.built.length]).toEqual([own + 3 * (3 * health), 0]);
      expect(hits("wall@1 wall2@2 topple@3", deck)).toBe(own + 2 * (2 * health));
      const weak = fight(deck, { foes: [{ hp: own + 1 }, { hp: 1 }, { hp: 1 }, {}] }).work(row);
      expect([weak.after.stands(0), weak.after.stands(1), weak.after.stands(2), weak.after.hurt(3)]).toEqual([false, false, false, 0]);
    },
  },
  "crust-and-walls": {
    says: "yes",
    shows: "a blow the wall takes whole: Crust of Bread hits for it and heals nothing; one that breaks the wall and goes on to Wren: it hits for both losses and heals hers; a blow past its limit: it hits for all of it and heals the limit; a foe that only snaps, struck with no wall standing: it hits for the snap",
    play: () => {
      const deck: Card[] = ["crust", "wall"], wall = fight(deck).work("wall@1").after.wall(1), most = told("crust-and-walls")[0]!;
      const after = (hit: number, row: string): readonly [number, number, number] => {
        const f = fight(deck, { foes: [{ hit }] }).work(row), hp = f.hp;
        f.work("crust@3");
        return [f.after.hurt(), HP - hp, f.after.hp - hp];
      };
      expect(after(wall - 1, "wall@1")).toEqual([wall - 1, 0, 0]);
      expect(after(wall + 2, "wall@1")).toEqual([wall + 2, 2, 2]);
      expect(after(3 * most, "")).toEqual([3 * most, 3 * most, most]);
      const bitten = fight(["crust", "pick"], { foes: [{ snaps: 4 }] }).work("pick@1"), was = bitten.after.hurt();
      expect([HP - bitten.hp, bitten.work("crust@1").after.hurt() - was]).toEqual([4, 4]);
      expect(hits("crust@1", deck)).toBe(0);
    },
  },
  "tailings-once": {
    says: "no",
    shows: "a Dirt Heap laid left of the Pick that digs has a number for each ore of that Work, and the same health after a Work that digs more; laid only then, with the ore of both, it has more",
    play: () => {
      const deck: Card[] = ["tailings", "pick"], rich: Setup = { ore: 90 };
      const f = fight(deck, rich).work("tailings@1 pick@4"), [each] = told("tailings-once");
      const { dug } = f.after.course, health = f.after.wall(1);
      expect([dug > 0, health]).toEqual([true, dug * each!]);
      f.work("pick@4");
      expect([f.after.course.dug, f.after.wall(1)]).toEqual([2 * dug, health]);
      expect(f.work().after.wall(1)).toBe(health);
      expect(fight(deck, rich).work("pick@4").work("tailings@1 pick@4").after.wall(1)).toBe(2 * dug * each!);
    },
  },
  "lode-and-loose-ore": {
    says: "no",
    shows: "with a Struck Lode standing, a Work of a Pick that digs, or of a Digging Cairn, hits for more than an empty one, by the same for each ore; Shake Loose adds its own hit and no more, and the ore the Lode shakes loose each turn nothing",
    play: () => {
      const deck: Card[] = ["lode", "pick", "shake", "claimcairn"], rich: Setup = { ore: 90 };
      const adds = (row: string): readonly [number, number, number] => {
        const at = (r: string) => {
          const f = fight(deck, rich).work("lode@1"), before = f.now.hurt(), { dug, loose } = f.now.course;
          f.work(r);
          return [f.after.hurt() - before, f.after.course.dug - dug, f.after.course.loose - loose] as const;
        };
        const [bare, laid] = [at(""), at(row)];
        return [laid[0] - bare[0], laid[1], laid[2] - bare[2]];
      };
      const [pick, dug] = adds("pick@4");
      expect([dug > 0, pick > 0]).toEqual([true, true]);
      const [cairn, own] = adds("claimcairn@2");
      expect(cairn / own).toBe(pick / dug);
      const [shake, none, loose] = adds("shake@2");
      expect([none, loose > 0, shake]).toEqual([0, true, hits("shake@2", deck, rich)]);
      // The Lode's own growth is all that a Work with one ore shaken loose does.
      const f = fight(deck, rich).work("lode@1"), first = f.after.hurt();
      expect([f.after.course.loose, f.work().after.hurt() - first]).toEqual([1, 2 * first]);
    },
  },
};
