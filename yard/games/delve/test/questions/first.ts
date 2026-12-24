// The proofs of what a newcomer asks in the first evening (wiki/questions.ts), each by its question's id: the answer played
// through the game's real `step`, and the contrast with it (helpers/proof.ts).
//
// The fights are the pack's: its cards, tuning, statuses and both modules. A foe is the pack's own by its key, held to one
// of its moves where the proof says which, or one of this file's, which makes one move for ever. No number of the pack is
// written down: it is read from the pack or measured in another fight.

import { expect } from "vitest";
import type { ActionDef, CardUid, CaseDef, CaseId, EnemyDef, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Op } from "../../../../packages/core/src/index.ts";
import { SCHEMA, actionId, caseId, cloneState, contentHash, createCard, createLog, endDay, endTurnPlan, enemyId, initialRun, legalAction, legalActions, makeMap, newRun, observe, rollFenceStock, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { IDS } from "../../content/act1/index.ts";
import { COLD_OPENS, MIDDLES } from "../../content/fights.ts";
import type { FoeKey } from "../../content/foes.ts";
import { ENEMIES, foeId } from "../../content/foes.ts";
import { game as pack } from "../../content/index.ts";
import { RISE } from "../../content/statuses.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import type { CourseView } from "../../mechanics/course/words.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { NoiseView } from "../../mechanics/noise/index.ts";
import { noiseTuning } from "../../mechanics/noise/tuning.ts";
import type { CourseCaseData, CourseFoeData, CourseRun, HitFlag, Place } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { DIGS, HEAVIER, PICK, SNAP, TOUGHER, WAKES, WALL, driven } from "../../wiki/questions.ts";
import { noneSleeps } from "../helpers/course-fixture.ts";
import { intoFirstFight } from "../helpers/first-fight.ts";
import type { Proofs } from "../helpers/proof.ts";

const n = noiseTuning(pack);

// ---- the foes ----------------------------------------------------------------------------------------------------------

/** A foe of this file's own: it hits for `hit` every turn, or with none gains a point of Rise, which strikes nobody. */
type Own = { readonly hp?: number; readonly hit?: number; readonly times?: number; readonly flags?: readonly HitFlag[]; readonly night?: boolean; readonly snaps?: number };
/** A foe of the pack: as it is, or making the moves of `only` by turns. */
type Packs = { readonly is: FoeKey; readonly only?: readonly string[]; readonly hp?: number };
type Foe = Own | Packs;

export const IDLE: Own = {};
export const FRAIL: Own = { hp: 1 };
/** The pack's own foe, by its key. */
export const packFoe = (key: FoeKey): EnemyDef => ENEMIES.find((e) => e.id === foeId(key))!;

function defOf(f: Foe, i: number): EnemyDef {
  if ("is" in f) {
    const def = packFoe(f.is);
    if (f.only === undefined) return { ...def, ...(f.hp === undefined ? {} : { hp: f.hp }) };
    const order = f.only.map((name) => def.pattern.actions.find((a) => a.name === name)!.id) as [ActionDef["id"], ...ActionDef["id"][]];
    return { ...def, ...(f.hp === undefined ? {} : { hp: f.hp }), pattern: { ...def.pattern, opener: [], then: { kind: "cycle", order } } };
  }
  const does: Op = f.hit === undefined ? { op: "applyStatus", status: RISE, stacks: 1, target: { sel: "self" } } : { op: "attack", amount: f.hit, times: f.times ?? 1, ...(f.flags === undefined ? {} : { flags: f.flags }) };
  const move: ActionDef = { id: actionId(`first_${i}`), name: "Move", effect: [does], how: "bite" };
  const course: CourseFoeData = { night: f.night === true, ...(f.snaps === undefined ? {} : { snaps: f.snaps }) };
  return { id: enemyId(`first_${i}`), name: `Foe ${i + 1}`, acts: [1, 2, 3], role: "regular", hp: f.hp ?? 9000, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [COURSE]: course } };
}

// ---- a fight -----------------------------------------------------------------------------------------------------------

export type Card = KindKey | readonly [KindKey, number];
export type Setup = {
  readonly foes?: readonly Foe[];
  /** A fight of the pack in place of the foes: its own foes, waves and seam. */
  readonly room?: CaseId;
  /** Every foe of the room falls to one hit. */
  readonly weak?: true;
  readonly wave?: { readonly foes: readonly Foe[]; readonly turn?: number };
  readonly place?: Place;
  readonly seam?: CourseCaseData["seam"];
  readonly hp?: number;
  readonly seed?: number;
  readonly hard?: true;
  readonly act?: 1 | 2 | 3;
  /** What the run holds of the modules' as the fight opens. */
  readonly run?: Readonly<Record<string, Json>>;
  /** Nobody sleeps by the seam. */
  readonly alone?: true;
};

export const HP = 70;
export const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** A fight under way: a deck small enough to be the whole hand each turn, each card called by its kind ("pick", a second "pick2"). */
export class Fight {
  readonly game: Game;
  s: GameState;
  private said: readonly EventBlock[] = [];

  constructor(deck: readonly Card[], o: Setup = {}) {
    const act = o.act ?? 1;
    const base = pack.content.cases[o.room ?? IDS.wolves] as CaseDef;
    const defs = [...(o.foes ?? [IDLE]), ...(o.wave?.foes ?? [])].map(defOf);
    const slot = (d: EnemyDef) => ({ enemy: d.id, cast: null, ownStep: null });
    const first = (o.foes ?? [IDLE]).length;
    const own: CaseDef =
      o.room !== undefined
        ? base
        : {
            ...base,
            id: caseId("first"),
            act,
            enemies: defs.slice(0, first).map(slot),
            waves: o.wave === undefined ? [] : [{ enemies: defs.slice(first).map(slot) as never, turn: o.wave.turn ?? null }],
            mech: { ...base.mech, [COURSE]: { place: o.place ?? "fell", ...(o.seam === undefined ? {} : { seam: o.seam }) } },
          };
    const map = pack.content.map!;
    // It stands where the pack's cold open does, on every path, so it pays the ore dug in it and no more.
    const open = { ...map.kinds["open"]!, does: { does: "fight", tier: "normal", cases: [own.id] } } as const;
    const enemies = { ...pack.content.enemies, ...(o.room === undefined ? Object.fromEntries(defs.map((d) => [d.id, d])) : {}) };
    this.game = {
      ...pack,
      content: {
        ...pack.content,
        ...(o.room === undefined ? { map: { ...map, kinds: { ...map.kinds, open } }, cases: { ...pack.content.cases, [own.id]: own } } : {}),
        enemies: o.weak === true ? Object.fromEntries(Object.entries<EnemyDef>(enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) : enemies,
      },
    };
    const cards = deck.map((c) => (typeof c === "string" ? ([c, 1] as const) : c));
    const run = initialRun(this.game, { seed: seed(o.seed ?? 1), difficulty: o.hard === true ? "hard" : "regular", forced: {}, deck: cards.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier })), relics: [], flags: [], hp: o.hp ?? HP, gold: 0 });
    run.act = o.room === undefined ? act : own.act;
    if (o.run !== undefined) run.mech = { ...run.mech, ...o.run };
    this.s = { schema: SCHEMA, contentHash: contentHash(this.game.content), run, screen: { screen: "board" } };
    startEncounter({ game: this.game, state: this.s, log: createLog(false) }, { caseId: own.id, soured: false, street: null });
    if (o.alone === true) noneSleeps(this.enc);
  }

  uid(name: string): CardUid {
    const [, kind, nth] = /^([a-z]+)(\d*)$/.exec(name)!;
    const uid = (Object.keys(this.s.run.deck).map(Number) as CardUid[]).filter((u) => this.s.run.deck[u]!.card === kindId(kind as KindKey)).sort((a, b) => a - b)[Number(nth === "" ? 1 : nth) - 1];
    if (uid === undefined) throw new Error(`the deck holds no ${name}`);
    return uid;
  }
  /** A row as a player counts it: "cairn@1 pick@2" is a Cairn on block 1 and a Pick on block 2. */
  payload(row: string): string {
    return row.split(" ").filter((x) => x !== "").map((x) => x.split("@") as [string, string]).map(([name, block]) => `${this.uid(name)}@${Number(block) - 1}`).join(",");
  }
  may(row: string): boolean {
    return legalAction(this.game, this.s, `endTurn:${this.payload(row)}`) !== null;
  }
  act(key: string): this {
    const l = legalAction(this.game, this.s, key);
    if (l === null) throw new Error(`${key} is not legal`);
    const r = step(this.game, this.s, l.action, { events: true });
    if (!r.ok) throw new Error(`${key} was refused`);
    this.s = r.state;
    this.said = r.events;
    return this;
  }
  /** Lays the row and presses Work: the Work, the foes' turn, and the next turn's start. */
  work(row = ""): this {
    return this.act(`endTurn:${this.payload(row)}`);
  }

  get told(): GameEvent[] {
    return flat(this.said);
  }
  /** The numbers of the last action's events of one name. */
  events(ev: string, by: string = COURSE): number[] {
    return this.told.flatMap((e) => (e.e === "mech" && e.by === by && e.ev === ev ? [e.n] : []));
  }
  /** Every hit on a foe in the last action, by the foe's uid, in order. */
  get hits(): [foe: number, n: number][] {
    return this.told.flatMap((e): [number, number][] => (e.e === "hit" && e.target.unit === "enemy" ? [[e.target.uid as number, e.amount]] : []));
  }
  get enc() {
    if (this.s.screen.screen !== "encounter") throw new Error("the fight is over");
    return this.s.screen.enc;
  }
  get won(): boolean {
    return this.s.screen.screen !== "encounter" && this.s.run.lastEncounter?.result === "victory";
  }
  get hp(): number {
    return this.s.run.hp;
  }
  get foes() {
    return this.enc.enemies;
  }
  /** The health the foe at a place in the line has lost, the front foe's first. */
  hurt(i = 0): number {
    return this.foes[i]!.maxHp - this.foes[i]!.hp;
  }
  stacks(status: string, i = 0): number {
    return (this.foes[i]!.statuses as Readonly<Record<string, number>>)[status] ?? 0;
  }
  get screen() {
    const { screen } = observe(this.game, this.s);
    if (screen.view !== "encounter") throw new Error(`the screen is ${screen.view}`);
    return screen;
  }
  get course(): CourseView {
    return this.screen.mech![COURSE] as unknown as CourseView;
  }
  get noise(): NoiseView {
    return this.screen.mech![NOISE] as unknown as NoiseView;
  }
  /** What stands on a block, counted from 1. */
  on(block: number) {
    return this.course.blocks[block - 1]!.stands;
  }
  get hand(): number {
    return this.enc.piles.hand.length;
  }
  get ore(): Readonly<Record<string, number>> {
    return ((this.s.run.mech?.[COURSE] as unknown as CourseRun | undefined)?.ore ?? {}) as Readonly<Record<string, number>>;
  }
  get oreAll(): number {
    return Object.values(this.ore).reduce((a, n) => a + n, 0);
  }
  /** What the plate shows of her health when her next turn starts, with the row laid. */
  next(row = "") {
    return endTurnPlan(this.game, this.s, this.payload(row));
  }
}

export const fight = (deck: readonly Card[], o?: Setup): Fight => new Fight(deck, o);
/** The health Wren loses in one turn of `row`. */
export const lost = (row: string, deck: readonly Card[], o: Setup = {}): number => {
  const f = fight(deck, o), was = f.hp;
  return was - f.work(row).hp;
};

/** The pack with every foe at 1 health, so that a fight is won by whatever hits it. */
const FRAILER: Game = { ...pack, content: { ...pack.content, enemies: Object.fromEntries(Object.entries(pack.content.enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) } };

/** A run of the pack, its first morning's pair left, in its first fight; `deck` in place of the starting one. */
class Run {
  readonly game: Game;
  s: GameState;
  constructor(o: { readonly deck?: readonly KindKey[]; readonly difficulty?: "regular" | "hard"; readonly seed?: number; readonly game?: Game } = {}) {
    this.game = o.game ?? FRAILER;
    this.s = intoFirstFight(this.game, newRun(this.game, { seed: seed(o.seed ?? 3), difficulty: o.difficulty ?? "regular", ...(o.deck === undefined ? {} : { deck: o.deck.map((k) => ({ card: kindId(k), upgraded: false })) }) }));
  }
  get cards(): string[] {
    return Object.values(this.s.run.deck).map((c) => `${c.card.replace(/^delve_/, "")}@${c.tier}`).sort();
  }
  uid(kind: KindKey, nth = 0): CardUid {
    return Object.values(this.s.run.deck).filter((c) => c.card === kindId(kind)).map((c) => c.uid).sort((a, b) => a - b)[nth]!;
  }
  act(key: string): this {
    const l = legalAction(this.game, this.s, key);
    if (l === null) throw new Error(`${key} is not legal: ${legalActions(this.game, this.s).map((x) => x.key).join(" ")}`);
    const r = step(this.game, this.s, l.action, { events: true });
    if (!r.ok) throw new Error(`${key} was refused`);
    this.s = r.state;
    return this;
  }
  /** Lays the row and presses Work: "cairn@1 wall@2". */
  work(row: string): this {
    return this.act(`endTurn:${row.split(" ").map((x) => x.split("@") as [KindKey, string]).map(([k, b]) => `${this.uid(k)}@${Number(b) - 1}`).join(",")}`);
  }
  get fighting(): boolean {
    return this.s.screen.screen === "encounter";
  }
  /** Lays the same row until the fight is won. */
  win(row: string): this {
    for (let i = 0; i < 8 && this.fighting; i++) this.work(row);
    expect(this.s.run.lastEncounter?.result, "the fight is won").toBe("victory");
    return this;
  }
  /** Takes nothing, and goes on to the next fight. */
  onward(): this {
    for (let i = 0; i < 8 && !this.fighting; i++) {
      const keys: string[] = legalActions(this.game, this.s).map((x) => x.key);
      this.act(keys.find((k) => k.startsWith("skip")) ?? this.ways().find((k) => keys.includes(k)) ?? keys[0]!);
    }
    expect(this.fighting, "on to the next fight").toBe(true);
    return this;
  }
  /** The ways on that lead to a fight. */
  private ways(): string[] {
    const map = this.s.run.map;
    return (map?.stops ?? []).filter((x) => x.kind === "hollow" || x.kind === "vein" || x.kind === "middle").map((x) => `travel:${x.id}`);
  }
  /** The names of what stands on the blocks, null for an empty one. */
  get standing(): (string | null)[] {
    return this.view<CourseView>(COURSE).blocks.map((b) => b.stands?.name ?? null);
  }
  view<T>(id: string): T {
    const { screen } = observe(this.game, this.s);
    if (screen.view !== "encounter") throw new Error(`the screen is ${screen.view}`);
    return screen.mech![id] as unknown as T;
  }
}

/** A wolf that only howls, and a rock that only rolls: what each costs is its snap, or its Roll. */
const WOLF: Packs = { is: "wolf", only: ["Howl"], hp: 900 };
const ROCK: Packs = { is: "pebble", only: ["Roll"], hp: 900 };
const rollOf = (packFoe("pebble").pattern.actions.find((a) => a.name === "Roll")!.effect[0] as Extract<Op, { op: "attack" }>).amount as number;
const seam = (ore: number, metal = 2) => ({ metal, ore });
const kinds = (f: Fight): string[] => f.enc.piles.hand.map((h) => f.s.run.deck[h.uid]!.card.replace(/^delve_/, "")).sort();

export const PROOFS: Proofs = {
  "snap-why": {
    says: "fact",
    shows: "a Pick on a wolf that only howls costs its snap and one on a wolf that bites the bite more; behind a wall, and with no hit at all, nothing is snapped",
    play: () => {
      const bites: Packs = { is: "wolf", only: ["Bite"], hp: 900 };
      const bite = lost("", ["pick"], { foes: [bites] });
      expect(bite).toBeGreaterThan(0);
      const f = fight(["pick", "wall"], { foes: [WOLF] }).work("pick@1");
      expect([HP - f.hp, f.events("snapped")]).toEqual([SNAP, [SNAP]]);
      // In the middle of the Work: it is gone before the foes' turn.
      const g = fight(["pick"], { foes: [bites] });
      expect(preview(g.game, g.s, g.payload("pick@1"))!.after.run.hp).toBe(HP - SNAP);
      expect(lost("pick@1", ["pick"], { foes: [bites] })).toBe(SNAP + bite);
      expect(lost("wall@1 pick@2", ["pick", "wall"], { foes: [WOLF] })).toBe(0);
      expect(lost("", ["pick", "wall"], { foes: [WOLF] })).toBe(0);
    },
  },
  "snap-once-a-hit": {
    says: "yes",
    shows: "Drive Home with two Cairns hits a wolf 4 times and is snapped at 4 times, Hail of Stones twice; a hit that fells it draws none, and with a wall up none does",
    play: () => {
      const deck: Card[] = ["cairn", "cairn", "drive", "wall", "hail"];
      const f = fight(deck, { foes: [WOLF] }).work("cairn@1 cairn2@2 drive@3");
      expect([f.hits.length, f.events("snapped")]).toEqual([4, [SNAP, SNAP, SNAP, SNAP]]);
      expect(f.hp).toBe(HP - 4 * SNAP);
      expect(fight(deck, { foes: [WOLF] }).work("hail@1").events("snapped")).toEqual([SNAP, SNAP]);
      const frail = fight(deck, { foes: [{ ...WOLF, hp: 1 }, IDLE] }).work("cairn@1 cairn2@2 drive@3");
      expect([frail.foes.length, frail.events("snapped"), frail.hp]).toEqual([1, [], HP]);
      expect(fight(deck, { foes: [WOLF] }).work("wall@1 cairn@2 drive@3").hp).toBe(HP);
    },
  },
  "guard-takes-a-roll": {
    says: "yes",
    shows: "a Roll takes its whole number with nothing laid and past a wall on another block; with one Brace it takes the Brace's Guard less, and with two nothing; three rocks of the pack behind three Braces take nothing",
    play: () => {
      const deck: Card[] = ["brace", "brace", "brace", "wall"];
      const o: Setup = { foes: [ROCK] };
      const guard = fight(deck, o).work("brace@1").told.flatMap((e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? [e.delta] : []))[0]!;
      expect([lost("", deck, o), lost("wall@1", deck, o)]).toEqual([rollOf, rollOf]);
      expect([lost("brace@1", deck, o), lost("brace@1 brace2@2", deck, o)]).toEqual([rollOf - guard, 0]);
      expect(lost("brace@1 brace2@2 brace3@3", deck, { room: IDS.rocks })).toBe(Math.max(0, 2 * rollOf - 3 * guard));
      expect(lost("brace@1 brace2@2 brace3@3", [["brace", 2], ["brace", 2], ["brace", 2]], { room: IDS.rocks })).toBe(0);
    },
  },
  "roll-what-stops": {
    says: "fact",
    shows: "on the block the rock is marked on, a Drystone Wall and a Cairn stop the Roll, and the Cairn is thrown down; a Pick, a Brace less its Guard, and a Lampstone do not, and the Lampstone stands beside the blocks",
    play: () => {
      const deck: Card[] = ["wall", "cairn", "chisel", "lamp"];
      const o: Setup = { foes: [ROCK], seam: seam(0) };
      expect(at(fight(deck, o))).toBe(4);
      expect([lost("wall@4", deck, o), lost("cairn@4", deck, o)]).toEqual([0, 0]);
      expect([fight(deck, o).work("wall@4").on(4)?.name, fight(deck, o).work("cairn@4").on(4)]).toEqual(["Drystone Wall", null]);
      expect([lost("chisel@4", deck, o), lost("lamp@4", deck, o)]).toEqual([rollOf, rollOf]);
      expect(fight(deck, o).work("lamp@4").course.beside.map((b) => b.name)).toEqual(["Lampstone"]);
      const brace = fight(["brace", "brace"], o);
      expect(brace.work("brace@4").hp).toBeLessThan(HP);
      const pick = fight(["pick"], o);
      expect(pick.work("pick@4").hp).toBe(HP - rollOf);
    },
  },
  "roll-breaks-wall": {
    says: "no",
    shows: "a rock that settled until its Roll is harder than the wall has health breaks the wall on the marked block, and Wren loses nothing; a plain hit as hard goes on into her",
    play: () => {
      const f = fight(["wall"], { foes: [{ is: "pebble", only: ["Settle", "Settle", "Settle", "Settle", "Roll"], hp: 900 }], alone: true });
      for (let i = 0; i < 4; i++) f.work();
      const roll = rollOf + f.stacks(RISE);
      expect(roll).toBeGreaterThan(WALL.health);
      f.work("wall@4");
      expect([f.on(4), f.events("broke").length, f.hp]).toEqual([null, 1, HP]);
      expect(lost("wall@4", ["wall"], { foes: [{ hit: roll }] })).toBe(roll - WALL.health);
    },
  },
  "wall-any-block": {
    says: "no",
    shows: "a hit is taken by a wall on each of the four blocks alike, and by the one nearest the foes of two; a Roll marked on block 4 passes a wall on block 1 and stops at one on block 4",
    play: () => {
      const deck: Card[] = ["wall", "wall"];
      for (const b of [1, 2, 3, 4]) {
        const f = fight(deck, { foes: [{ hit: 4 }] }).work(`wall@${b}`);
        expect([b, f.hp, f.on(b)!.health]).toEqual([b, HP, WALL.health - 4]);
      }
      const two = fight(deck, { foes: [{ hit: 4 }] }).work("wall@1 wall2@3");
      expect([two.on(1)!.health, two.on(3)!.health]).toEqual([WALL.health, WALL.health - 4]);
      expect([lost("wall@1", deck, { foes: [ROCK] }), lost("wall@4", deck, { foes: [ROCK] })]).toEqual([rollOf, 0]);
    },
  },
  "wall-first-gain": {
    says: "no",
    shows: "a new wall is left its first health less the hit of that turn; a turn on it has gained once before the second hit lands",
    play: () => {
      const f = fight(["wall"], { foes: [{ hit: 3 }] }).work("wall@1");
      expect(f.on(1)!.health).toBe(WALL.health - 3);
      f.work();
      expect(f.on(1)!.health).toBe(WALL.health - 3 + WALL.gains - 3);
      // One over its first health breaks it on the turn it is laid.
      expect(lost("wall@1", ["wall"], { foes: [{ hit: WALL.health + 1 }] })).toBe(1);
    },
  },
  "stone-no-health": {
    says: "fact",
    shows: "Drive Home's 4 hits take nothing from a Risen Stone, and the Pick after it does what it does to any foe; on another foe Drive Home does all its damage",
    play: () => {
      const deck: Card[] = ["cairn", "cairn", "drive", "pick"];
      const row = "cairn@1 cairn2@2 drive@3";
      const stone: Setup = { foes: [{ is: "stone", only: ["Settle"], hp: 900 }], alone: true };
      const f = fight(deck, stone).work(row);
      expect([f.hurt(), f.hits]).toEqual([0, []]);
      expect(fight(deck, { foes: [IDLE], alone: true }).work(row).hurt()).toBeGreaterThan(0);
      const both = fight(["chisel", "pick", "brace"], stone).work("brace@1 chisel@2 pick@3");
      expect(both.hurt()).toBe(fight(["chisel", "pick"], { foes: [IDLE] }).work("chisel@1 pick@2").hurt() - fight(["chisel"], { foes: [IDLE] }).work("chisel@1").hurt());
    },
  },
  "stone-card-back": {
    says: "no",
    shows: "a Drive Home stuck in the stone is in no hand while it stands; the turn after a Pick fells the stone it is in the hand, among more cards than a turn draws; and the third card to stick fells a stone of any health",
    play: () => {
      // Twelve cards, six a turn: a first hand with the Drive Home and no Pick leaves both Picks to the second.
      const many: Card[] = ["drive", "pick", "pick", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace"];
      let seen = 0;
      for (let s = 1; s <= 60 && seen < 4; s++) {
        const f = fight(many, { foes: [{ is: "stone", only: ["Crush"], hp: 5 }, IDLE], alone: true, seed: s, hp: 900 });
        if (!kinds(f).includes("drive") || kinds(f).includes("pick")) continue;
        f.act(`endTurn:${f.uid("drive")}@0`);
        expect([f.foes.length, kinds(f).includes("drive")]).toEqual([2, false]);
        // The first Pick of the Work sticks, and the second fells it.
        f.work("pick@1 pick2@2");
        expect([f.foes.length, kinds(f).includes("drive")]).toEqual([1, true]);
        seen++;
      }
      expect(seen).toBe(4);
      const split = fight(["drive", "pick", "hail"], { foes: [{ is: "stone", only: ["Settle"], hp: 900 }, IDLE], alone: true });
      split.work("drive@1").work("pick@1");
      expect([split.foes.length, kinds(split)]).toEqual([2, ["hail"]]);
      split.work("hail@1");
      expect([split.foes.length, kinds(split)]).toEqual([1, ["drive", "hail", "pick"]]);
    },
  },
  "stone-and-every-foe": {
    says: "yes",
    shows: "Hail of Stones takes nothing from the stone at the front and all it does from the foe behind it, and goes into the stone",
    play: () => {
      const alone = fight(["hail"], { foes: [IDLE], alone: true }).work("hail@1").hurt();
      const f = fight(["hail"], { foes: [{ is: "stone", only: ["Settle"], hp: 900 }, IDLE], alone: true }).work("hail@1");
      expect([f.hurt(0), f.hurt(1), kinds(f)]).toEqual([0, alone, []]);
    },
  },
  "choose-foe": {
    says: "no",
    shows: "with three foes a Pick hurts the front one, a Chisel the last and Hail of Stones all three, from any block; and of the cards that hit, the ones that hit another than the front foe all say so",
    play: () => {
      const deck: Card[] = ["pick", "chisel", "hail"];
      const o: Setup = { foes: [IDLE, IDLE, IDLE] };
      const who = (row: string): boolean[] => {
        const f = fight(deck, o).work(row);
        return [0, 1, 2].map((i) => f.hurt(i) > 0);
      };
      for (const b of [1, 2, 3]) expect([who(`pick@${b}`), who(`chisel@${b}`), who(`hail@${b}`)]).toEqual([[true, false, false], [false, false, true], [true, true, true]]);
      // Every card that hits says so where it hits another than the front foe, and says nothing where it hits the front one.
      for (const [k, kind] of Object.entries(KINDS)) {
        const whom = kind.course.ops.flatMap((op) => (op.op === "hit" ? [op.who as string] : []));
        if (whom.length === 0) continue;
        const text = cardText(pack, pack.content.cards[kindId(k as KindKey)]!, 1)!;
        expect([k, /\bHit (?:the last foe|every)\b/.test(text)]).toEqual([k, whom.some((w) => w !== "front")]);
      }
    },
  },
  "hit-too-much": {
    says: "no",
    shows: "a level 4 Pick fells a foe of 5 and the one behind loses nothing; a Crowbar in its place takes from the second twice what the first did not need",
    play: () => {
      const o: Setup = { foes: [{ hp: 5 }, IDLE] };
      const f = fight([["pick", 4]], o).work("pick@1");
      expect([f.foes.length, f.hurt()]).toEqual([1, 0]);
      const bar = fight(["crowbar"], { foes: [IDLE] }).work("crowbar@1").hurt();
      expect(bar).toBeGreaterThan(5);
      const g = fight(["crowbar"], o).work("crowbar@1");
      expect([g.foes.length, g.hurt()]).toEqual([1, 2 * (bar - 5)]);
    },
  },
  "third-cairn": {
    says: "fact",
    shows: "in the caves' five blocks Drive Home hits as often as the answer says with none to four Cairns, and each Cairn adds a hit more than the one before",
    play: () => {
      const times = [0, 1, 2, 3, 4].map((c) => {
        const f = fight(["cairn", "cairn", "cairn", "cairn", "drive"], { act: 2, place: "salt", foes: [IDLE], alone: true, seam: seam(0) });
        return f.work([...Array.from({ length: c }, (_, i) => `cairn${i === 0 ? "" : i + 1}@${i + 1}`), "drive@5"].join(" ")).hits.length;
      });
      expect(times).toEqual([0, 1, 2, 3, 4].map(driven));
      expect(times.slice(1).map((x, i) => x - times[i]!)).toEqual([1, 2, 3, 4]);
    },
  },
  "new-foe-mid-work": {
    says: "yes",
    shows: "a Pick fells the last foe, the fight's next steps in and the second Pick of the row hits it; a wolf the row's own dig wakes has lost nothing as the Work ends, though a card to the right of the dig's lift hits every foe",
    play: () => {
      const f = fight(["pick", "pick"], { foes: [{ hp: 5 }], wave: { foes: [IDLE] }, alone: true }).work("pick@1 pick2@2");
      expect([f.foes.length, f.hurt()]).toEqual([1, PICK[0]]);
      const g = fight(["gad", "hail"], { foes: [IDLE], seam: seam(4) }).work("gad@1 hail@3");
      expect(g.foes.map((e) => e.enemy)).toEqual([foeId("wolf"), "first_0"]);
      expect([g.hurt(0), g.hurt(1) > 0]).toEqual([0, true]);
    },
  },
  "foe-of-the-fight": {
    says: "fact",
    shows: "in the pack's fights with a foe held back no card is laid and no noise made: the third wolf and the second Digger stand as turn 2 starts; the third rock is not there until the first two have fallen, and then it is; a fight with nobody held back keeps to its first foes; and every fight of the pack with a foe held back shows it on turn 1",
    play: () => {
      for (const room of [IDS.wolves, IDS.floor]) {
        const f = fight(["brace"], { room, hp: 900 }), were = f.foes.length;
        f.work();
        expect([room, f.foes.length, f.noise.rings, f.events("arrived", NOISE)]).toEqual([room, were + 1, 0, []]);
      }
      const rocks = fight([["hail", 3]], { room: IDS.walking, hp: 900 }), were = rocks.foes.length;
      rocks.work().work().work();
      expect([rocks.foes.length, rocks.noise.rings]).toEqual([were, 0]);
      for (let i = 0; i < 4 && rocks.foes.length === were; i++) rocks.work("hail@1");
      expect([rocks.won, rocks.foes.length, rocks.noise.rings]).toEqual([false, 1, 0]);
      const flock = fight(["brace"], { room: IDS.flock, hp: 900 }), three = flock.foes.length;
      for (let i = 0; i < 4; i++) flock.work();
      expect(flock.foes.length).toBe(three);
      const held = Object.values(pack.content.cases).filter((c) => c.waves.length > 0);
      expect(held.length).toBeGreaterThan(5);
      for (const c of held) {
        const { scene, ifCleared } = fight(["pick"], { room: c.id }).screen;
        const waits = [...(scene.tell?.arrivals ?? []), ...(ifCleared?.then === "next" ? ifCleared.comes : [])].map((x) => x.enemy as string);
        expect(waits, c.name).toEqual(expect.arrayContaining(c.waves[0]!.enemies.map((x) => x.enemy as string)));
      }
    },
  },
  "number-after-arrow": {
    says: "fact",
    shows: "over eight rows of cards and three fights where every foe's move shows, the health the page works out before the press is what Wren has as her next turn starts, with the snap, the Guard and the wall in it",
    play: () => {
      const deck: Card[] = ["brace", "wall", "pick", "cairn", "lamp"];
      const fell = new Set<number>();
      for (const foes of [[{ hit: 14 }], [{ hit: 9, times: 2 }], [{ hit: 7, flags: ["reach"] as const, snaps: 6 }]] as const)
        for (const row of ["", "brace@1", "wall@1", "pick@1", "wall@1 pick@2", "pick@1 wall@2", "brace@1 pick@2", "cairn@1 brace@2 pick@3"]) {
          const f = fight(deck, { foes }), plan = f.next(row)!;
          expect(plan.unknown).toEqual([]);
          const said = f.hp - plan.lost;
          expect([row, f.work(row).hp]).toEqual([row, said]);
          fell.add(plan.lost);
        }
      expect(fell.size).toBeGreaterThan(4);
    },
  },
  "hard-act-one": {
    says: "yes",
    shows: "a run on Hard has the starting deck and a Rubble, and its first fight won gives back less, as much as said; the boss's and the harder fights' foes have the health said more, and every foe of the act's other fights has the same health and the same moves",
    play: () => {
      const [regular, hard] = (["regular", "hard"] as const).map((difficulty) => new Run({ difficulty, game: pack }));
      const more = [...hard!.cards];
      for (const c of regular!.cards) more.splice(more.indexOf(c), 1);
      expect(more.map((c) => c.replace(/@.*/, ""))).toEqual(["rubble"]);
      const heals = (["regular", "hard"] as const).map((difficulty) => {
        const r = new Run({ difficulty, deck: ["hail", "hail"] });
        r.s.run.hp = 20;
        while (r.fighting) {
          const was = r.s.run.hp;
          r.work("hail@1");
          if (!r.fighting) return r.s.run.hp - was;
        }
        throw new Error("no first fight");
      });
      expect(heals).toEqual([pack.content.economy.healAfterCase.regular, pack.content.economy.healAfterCase.hard]);
      for (const c of Object.values(pack.content.cases).filter((x) => x.act === 1)) {
        const [r, h] = [false, true].map((on) => fight(["brace"], { room: c.id, hp: 900, ...(on ? { hard: true as const } : {}) }));
        const full = (f: Fight) => f.foes.map((e) => e.maxHp);
        const tougher = c.tier === "elite" || c.tier === "boss";
        expect([c.name, full(h!)]).toEqual([c.name, full(r!).map((x) => (tougher ? Math.ceil(x * (1 + TOUGHER / 100)) : x))]);
        // The same foes, moves and hits for four turns.
        for (let i = 0; i < 4 && !tougher; i++) {
          expect([c.name, i, h!.foes.map((e) => [e.enemy, e.intent?.action])]).toEqual([c.name, i, r!.foes.map((e) => [e.enemy, e.intent?.action])]);
          r!.work();
          h!.work();
          expect([c.name, i, h!.hp]).toEqual([c.name, i, r!.hp]);
        }
      }
    },
  },
  "just-in-hits": {
    says: "no",
    shows: "a wolf the noise woke, and one that steps in as the last foe falls, cost nothing that turn and hit in the next; a foe that comes as turn 2 starts hits at that turn's end",
    play: () => {
      const wakes = fight(["mattock"], { foes: [IDLE], seam: seam(4) }).work("mattock@3");
      expect([wakes.foes.length, wakes.hp]).toEqual([2, HP]);
      let bitten = false;
      for (let s = 1; s <= 8; s++) bitten ||= fight(["mattock"], { foes: [IDLE], seam: seam(4), seed: s }).work("mattock@3").work().hp < HP;
      expect(bitten).toBe(true);
      const next: Setup = { foes: [{ hp: 5 }], wave: { foes: [{ hit: 7 }] }, alone: true };
      const f = fight(["pick"], next).work("pick@1");
      expect([f.foes.length, f.hp, f.work().hp]).toEqual([1, HP, HP - 7]);
      const set = fight(["pick"], { foes: [IDLE], wave: { foes: [{ hit: 7 }], turn: 2 }, alone: true }).work();
      expect([set.foes.length, set.hp, set.work().hp]).toEqual([2, HP, HP - 7]);
    },
  },
  "ore-before-it-wakes": {
    says: "fact",
    shows: "in each act a seam dug an ore short of the act's number leaves the sleeper asleep, and the ore after it wakes him; a noisy card with no ore dug wakes him too",
    play: () => {
      WAKES.forEach((wakes, i) => {
        const act = (i + 1) as 1 | 2 | 3;
        const dug = (ore: number): number => {
          const f = fight(["gad"], { act, place: (["fell", "salt", "hall"] as const)[i]!, foes: [IDLE], seam: seam(ore) }).work("gad@1");
          expect(f.course.dug).toBe(ore);
          return f.foes.length;
        };
        expect([act, dug(wakes - 1), dug(wakes)]).toEqual([act, 1, 2]);
      });
    },
  },
  "noise-next-fight": {
    says: "no",
    shows: "a run digs in its first fight and opens the next at no noise; an act's count a noise short of the step leaves the next wolf as it was, and at the step it has the health and the hits said more",
    play: () => {
      const r = new Run({ deck: ["hail", "hail", "pick"] });
      r.work("pick@4");
      expect(r.view<NoiseView>(NOISE).heard).toBeGreaterThan(0);
      r.win("hail@1");
      const count = (r.s.run.mech![NOISE] as { readonly count: number }).count;
      expect(count).toBeGreaterThan(0);
      r.onward();
      const now = r.view<NoiseView>(NOISE);
      expect([now.heard, now.rings, now.marks]).toEqual([0, 0, 0]);
      const wolf = (heard: number) => {
        const { hp, rise, level } = fight(["pick"], { run: { [NOISE]: { act: 1, count: heard * n.unit } } }).noise.next!;
        return { hp, rise, level };
      };
      const own = wolf(0);
      expect(wolf(n.actStep - 1)).toEqual(own);
      expect(wolf(n.actStep)).toEqual({ hp: Math.round(own.hp * (1 + n.hpPerLevel / 10_000)), rise: own.rise + n.hitPerLevel, level: own.level + 1 });
      expect(wolf(2 * n.actStep).level).toBe(own.level + 2);
    },
  },
  "wait-behind-walls": {
    says: "no",
    shows: "behind a wall no foe can break, with no card laid, a foe hits for its own number through turn 6, and from turn 7 on it has 1 more, then 2 more, then 4 and 8; one that loses a quarter of its health then gets no more",
    play: () => {
      const f = fight([["wall", 4], ["pick", 4]], { foes: [{ hit: 1, hp: 80 }], alone: true }).work("wall@1");
      const rise = [0];
      for (let turn = 2; turn <= n.drawsInAfter + 4; turn++) {
        rise.push(f.stacks(RISE));
        f.work();
      }
      expect(rise).toEqual([...Array.from({ length: n.drawsInAfter }, () => 0), 1, 3, 7, 15]);
      const before = f.stacks(RISE);
      f.work("pick@2");
      expect(f.hurt()).toBeGreaterThanOrEqual(20);
      const after = f.stacks(RISE);
      f.work();
      expect([after, f.stacks(RISE)]).toEqual([before, before]);
    },
  },
  "ore-left-behind": {
    says: "fact",
    shows: "a seam of 4, two of them dug and then the fight won: the pack holds two; with none left in the seam it holds four",
    play: () => {
      const f = fight(["pick", "chisel"], { foes: [{ hp: 5 }], seam: seam(4), alone: true }).work("pick@4");
      const [dug, left] = [f.course.dug, f.course.seam.ore];
      expect([dug > 0, left > 0]).toEqual([true, true]);
      f.work("chisel@1");
      expect([f.won, f.oreAll]).toEqual([true, dug]);
      const all = fight(["pick", "chisel"], { foes: [{ hp: 5 }], seam: seam(4), alone: true }).work("pick@4").work("pick@4").work("chisel@1");
      expect([all.won, all.oreAll]).toEqual([true, 4]);
    },
  },
  "ore-without-digging": {
    says: "yes",
    shows: "each act's fights won with no ore dug: every one a player chooses on the map pays its act's ore, and the cold opens, the middles, the harder fights and the bosses pay none",
    play: () => {
      const everyPath = new Set<CaseId>([...COLD_OPENS, ...MIDDLES].flat());
      const paid = (room: CaseId): number | null => {
        const f = fight([["hail", 4], ["hail", 4], ["hail", 4], ["pick", 4], ["pick", 4]], { room, weak: true, hp: 900_000 });
        for (let k = 0; k < 14 && !f.won; k++) f.work(["hail@1 hail2@2 hail3@3", "hail@1", "hail2@1", "hail3@1", "pick@1", "pick2@1", ""].find((row) => f.may(row))!);
        return f.won ? f.oreAll : null;
      };
      courseTuning(pack).plainOre.forEach((ore, i) => {
        const fights = Object.values(pack.content.cases).filter((c) => c.act === i + 1);
        const chosen = fights.filter((c) => c.tier === "normal" && !everyPath.has(c.id)), rest = fights.filter((c) => !chosen.includes(c));
        const of = (cs: readonly CaseDef[]) => cs.map((c) => paid(c.id)).filter((x) => x !== null);
        const [picked, others] = [of(chosen), of(rest)];
        expect([i + 1, picked.length, new Set(picked)]).toEqual([i + 1, chosen.length, new Set([ore])]);
        expect([i + 1, others.length, new Set(others)]).toEqual([i + 1, rest.length, new Set([0])]);
      });
      // The rows every path runs through: the first and the fourth hold a fight of their own.
      const through = pack.content.map!.spacing!.through!;
      expect(Object.entries(through).filter(([, k]) => k === "open" || k === "middle").map(([row]) => Number(row) + 1)).toEqual([1, 4]);
    },
  },
  "digger-takes-ore": {
    says: "no",
    shows: "two turns with nothing laid take two ore off the seam, and each blow is so much harder; the Digger felled and the fight won, the pack holds both, and with none let to dig nothing",
    play: () => {
      const f = fight([["pick", 4]], { foes: [{ is: "noonman", only: ["Strike"], hp: 20 }], seam: seam(4), alone: true });
      const strike = (packFoe("noonman").pattern.actions.find((a) => a.name === "Strike")!.effect[0] as Extract<Op, { op: "attack" }>).amount as number;
      f.work();
      expect([f.course.seam.ore, HP - f.hp]).toEqual([3, strike + HEAVIER]);
      const was = f.hp;
      f.work();
      expect([f.course.seam.ore, was - f.hp]).toEqual([2, strike + 2 * HEAVIER]);
      f.work("pick@1");
      expect([f.won, f.oreAll]).toEqual([true, 2]);
      const quick = fight([["pick", 4]], { foes: [{ is: "noonman", hp: 20 }], seam: seam(4), alone: true }).work("pick@1");
      expect([quick.won, quick.oreAll]).toEqual([true, 0]);
    },
  },
  "wall-on-the-ore": {
    says: "no",
    shows: "with a wall on the last block neither a Pick nor a Mattock may be laid there, and one laid elsewhere hits; Hammer and Gad digs the seam from block 1; a hit breaks the wall, and the Pick digs there again; on four blocks with a wall on each the Pick may be laid over the last, digs, and that wall no longer stands",
    play: () => {
      const deck: Card[] = ["wall", "pick", "mattock", "gad"];
      const f = fight(deck, { foes: [IDLE], seam: seam(4), alone: true }).work("wall@4");
      expect([f.may("pick@4"), f.may("mattock@3"), f.may("pick@3")]).toEqual([false, false, true]);
      f.work("pick@3");
      expect([f.course.dug, f.hurt() > 0]).toEqual([0, true]);
      expect(f.work("gad@1").course.dug).toBe(4);
      const g = fight(deck, { foes: [{ hit: WALL.health }], seam: seam(4), alone: true }).work("wall@4");
      expect([g.on(4), g.work("pick@4").course.dug > 0]).toEqual([null, true]);
      const full = fight(["wall", "wall", "wall", "wall", "pick"], { foes: [IDLE], seam: seam(4), alone: true }).work("wall@1 wall2@2 wall3@3 wall4@4").work("pick@4");
      expect([full.course.dug > 0, [1, 2, 3, 4].map((b) => full.on(b) !== null)]).toEqual([true, [true, true, true, false]]);
    },
  },
  "mattock-half": {
    says: "yes",
    shows: "a Mattock on blocks 3 and 4 digs as much as said and hits nobody; on 1 and 2 and on 2 and 3 it hits and digs nothing; past the last block it can't be laid",
    play: () => {
      const o: Setup = { foes: [IDLE], seam: seam(90), alone: true };
      const f = fight(["mattock"], o).work("mattock@3");
      expect([f.course.dug, f.hurt()]).toEqual([DIGS, 0]);
      for (const b of [1, 2]) {
        const g = fight(["mattock"], o).work(`mattock@${b}`);
        expect([b, g.course.dug, g.hurt() > 0]).toEqual([b, 0, true]);
      }
      expect(fight(["mattock"], o).may("mattock@4")).toBe(false);
    },
  },
  "mattock-no-room": {
    says: "fact",
    shows: "walls on blocks 2 and 4 leave two free blocks that hold two Picks and no Mattock; walls on 1 and 2 leave two that touch, and it is laid; a Pick laid between them in the same row keeps it out too",
    play: () => {
      const deck: Card[] = ["wall", "wall", "mattock", "pick", "pick"];
      const apart = fight(deck, { foes: [IDLE] }).work("wall@2 wall2@4");
      expect([1, 2, 3, 4].map((b) => apart.may(`mattock@${b}`))).toEqual([false, false, false, false]);
      expect(apart.may("pick@1 pick2@3")).toBe(true);
      expect(fight(deck, { foes: [IDLE] }).work("wall@1 wall2@2").may("mattock@3")).toBe(true);
      expect([fight(deck, { foes: [IDLE] }).work("wall@1").may("pick@3 mattock@3"), fight(deck, { foes: [IDLE] }).work("wall@1").may("pick@2 mattock@3")]).toEqual([false, true]);
    },
  },
  "number-on-the-block": {
    says: "fact",
    shows: "the card in the hand says a Pick's own number and the Work worked out before the press says what it will hit for right of a Cairn, which is what it hits for; left of the Cairn it is the hand's number",
    play: () => {
      const f = fight(["cairn", "pick"], { foes: [IDLE], alone: true });
      const inHand = f.screen.hand.find((h) => h.uid === f.uid("pick"))!;
      const own = Number(/\d+/.exec((inHand as unknown as { readonly text: string }).text)![0]);
      const shown = (row: string) => preview(f.game, f.s, f.payload(row))!.dealt.map((d) => d.amount);
      expect(own).toBe(PICK[0]);
      expect([shown("cairn@1 pick@2"), shown("pick@1 cairn@2")]).toEqual([[PICK[1]], [PICK[0]]]);
      f.work("cairn@1 pick@2");
      expect([f.hits.map(([, x]) => x), f.s.run.deck[f.uid("pick")]!.tier]).toEqual([[PICK[1]], 1]);
    },
  },
  "temper-next-fight": {
    says: "yes",
    shows: "in a run's first fight the Pick beside a Temper hits harder each turn; in the next fight the same row hits as the first turn's did, and with the Temper raised at the forge between the two it hits harder from the first",
    play: () => {
      const big: Game = { ...pack, content: { ...pack.content, enemies: Object.fromEntries(Object.entries(pack.content.enemies).map(([k, v]) => [k, { ...v, hp: 60, pattern: { ...v.pattern, actions: v.pattern.actions.map((a) => ({ ...a, effect: [] })) } }])) as unknown as Game["content"]["enemies"] } };
      const r = new Run({ deck: ["temper", "pick", "hail"], game: big, seed: 3 });
      const hitsNow = (row: string): number => {
        const before = structuredClone(r.s);
        const l = legalAction(big, before, `endTurn:${row.split(" ").map((x) => x.split("@") as [KindKey, string]).map(([k, b]) => `${r.uid(k)}@${Number(b) - 1}`).join(",")}`)!;
        const made = preview(big, before, (l.action as { readonly payload: string }).payload)!;
        r.work(row);
        return made.dealt[0]!.amount;
      };
      const first = [hitsNow("temper@1 pick@2"), hitsNow("pick@2"), hitsNow("pick@2")];
      expect(first[1]! > first[0]! && first[2]! > first[1]!).toBe(true);
      for (let i = 0; i < 12 && r.fighting; i++) r.work("pick@2 hail@3");
      // The forge raises the Temper in a copy of the run, and the next fight is come to both ways.
      const plain = r.s;
      const from = (s: GameState, row: string): number => {
        r.s = s;
        r.onward();
        return hitsNow(row);
      };
      const raised = cloneState(plain);
      raised.run.mech = { ...raised.run.mech, [COURSE]: { ...(raised.run.mech![COURSE] as object), ore: { 2: 9 } } as Json };
      r.s = raised;
      r.act(`mech:${COURSE}:raise:${r.uid("temper")}`);
      const up = r.s;
      expect(from(plain, "temper@1 pick@2")).toBe(first[0]);
      expect(from(up, "temper@1 pick@2")).toBeGreaterThan(first[0]!);
      expect(r.s.run.deck[r.uid("temper")]!.tier).toBe(2);
    },
  },
  "lamp-gone": {
    says: "fact",
    shows: "a Lampstone laid on block 2 is not on it a turn later: it stands beside the blocks, one light is lit then and three turns on, and a card may be laid on block 2",
    play: () => {
      const f = fight(["lamp", "pick"], { foes: [IDLE] }).work("lamp@2");
      expect([f.on(2), f.course.beside.map((b) => b.name), f.course.lights, f.may("pick@2")]).toEqual([null, ["Lampstone"], 1, true]);
      f.work().work().work();
      expect([f.course.lights, kinds(f)]).toEqual([1, ["pick"]]);
    },
  },
  "front-not-shy": {
    says: "fact",
    shows: "two wolves that bite, and a Lampstone: the front one bites and the one behind loses its move; with no light both bite; and one night thing in front of a Digger loses nothing to the light",
    play: () => {
      const bites: Packs = { is: "wolf", only: ["Bite"], hp: 900 };
      const two: Setup = { foes: [bites, bites] };
      const both = lost("", ["lamp"], two), one = lost("", ["lamp"], { foes: [bites] });
      expect(both).toBe(2 * one);
      const f = fight(["lamp"], two).work("lamp@1");
      expect([HP - f.hp, f.events("shied").length]).toEqual([one, 1]);
      const front = fight(["lamp"], { foes: [bites, IDLE] }).work("lamp@1");
      expect([HP - front.hp, front.events("shied")]).toEqual([one, []]);
    },
  },
  "guard-in-the-dark": {
    says: "yes",
    shows: "a foe behind the front one on the meadow hides its move and hits for 5: a Brace takes all of it and so does a wall; the same foe in front takes no more and no less",
    play: () => {
      const deck: Card[] = ["brace", "wall"];
      const dark: Setup = { foes: [IDLE, { hit: 5 }] }, front: Setup = { foes: [{ hit: 5 }] };
      expect(fight(deck, dark).screen.enemies.map((e) => e.intent === null)).toEqual([false, true]);
      for (const o of [dark, front]) expect([lost("", deck, o), lost("brace@1", deck, o), lost("wall@1", deck, o)]).toEqual([5, 0, 0]);
    },
  },
  "hidden-mark": {
    says: "fact",
    shows: "the turn worked out before the press leaves out the hit of a foe in the dark and names it as unknown, and Wren loses more than it counts; with a Lampstone standing nothing is unknown and the count is what she loses",
    play: () => {
      const f = fight(["lamp", "brace"], { foes: [{ hit: 3 }, { hit: 11 }] });
      const plan = f.next("")!;
      expect([plan.unknown.length, plan.afterBlock]).toEqual([1, 3]);
      expect(f.work("lamp@1").hp).toBe(HP - 14);
      const lit = f.next("")!, was = f.hp;
      expect([lit.unknown.length, lit.lost, was - f.work().hp]).toEqual([0, 14, 14]);
    },
  },
  "guard-next-turn": {
    says: "no",
    shows: "Guard no foe took is 0 as the next turn starts, and the hit after it lands whole; with a Standing Stone half of what is left is there",
    play: () => {
      const f = fight([["brace", 3]], { foes: [IDLE] });
      const gives = f.work("brace@1").told.flatMap((e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? [e.delta] : []))[0]!;
      expect([gives > 0, f.enc.player.block]).toEqual([true, 0]);
      const g = fight([["brace", 3], "standing"], { foes: [IDLE] });
      const all = g.work("brace@1 standing@4").told.flatMap((e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? [e.delta] : [])).reduce((a, x) => a + x, 0);
      expect(g.enc.player.block).toBe(Math.floor(all / 2));
    },
  },
  "stands-next-fight": {
    says: "no",
    shows: "a run's first fight is won with a Cairn and a wall standing; the next opens on four empty blocks, and the deck holds the same cards as before",
    play: () => {
      const r = new Run({ deck: ["hail", "cairn", "wall", "pick"] }), before = r.cards;
      r.work("cairn@1 wall@2");
      expect(r.standing).toEqual(["Cairn", "Drystone Wall", null, null]);
      r.win("hail@3").onward();
      expect([r.standing, r.cards]).toEqual([[null, null, null, null], before]);
      const hand = observe(r.game, r.s).screen;
      if (hand.view !== "encounter") throw new Error("no fight");
      expect(hand.hand.map((h) => r.s.run.deck[h.uid]!.card)).toEqual(expect.arrayContaining([kindId("cairn"), kindId("wall")]));
    },
  },
  "more-cards-a-turn": {
    says: "fact",
    shows: "a deck with every starting card draws two more than the blocks; with three kinds of found cards the same, with a fourth one more, with a second copy of one no more, with eight two more; the first morning's pair counts, as both its cards are found cards",
    play: () => {
      const many = [...STARTER, ...STARTER];
      const found: KindKey[] = ["wedge", "hone", "hail", "cairn", "drive", "temper", "landslide", "gad"];
      const hand = (n: number, more: readonly KindKey[] = []): number => fight([...many, ...found.slice(0, n), ...more]).hand;
      const plain = hand(0);
      expect(plain).toBe(courseTuning(pack).lengths[0]! + 2);
      const per = courseTuning(pack).drawPerFound;
      expect([hand(per - 1), hand(per - 1, ["wedge"]), hand(per), hand(2 * per)]).toEqual([plain, plain, plain + 1, plain + 2]);
      for (const seedOf of [1, 2, 3]) {
        const s = newRun(pack, { seed: seed(seedOf), difficulty: "regular" });
        const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
        if (head?.choice !== "card") throw new Error("the run did not open on the first morning");
        for (const o of head.options) for (const card of [o.card, o.partner!.card]) expect(["common", "uncommon", "rare"]).toContain((pack.content.cards[card] as { readonly rarity: string }).rarity);
      }
    },
  },
  "raise-one-copy": {
    says: "no",
    shows: "a fight won with ore for one raise and three Picks in the deck: the raise leaves one Pick a level up and two as they were",
    play: () => {
      const f = fight(["pick", "pick", "pick"], { foes: [FRAIL], run: { [COURSE]: { ore: { 2: 3 } } } }).work("pick@1");
      expect(f.won).toBe(true);
      f.act(`mech:${COURSE}:raise:${f.uid("pick")}`);
      expect(["pick", "pick2", "pick3"].map((p) => f.s.run.deck[f.uid(p)]!.tier)).toEqual([2, 1, 1]);
    },
  },
  "burn-the-same-level": {
    says: "no",
    shows: "at a Rest with a Pick raised, burning a plain Pick takes both plain ones and leaves the raised one; burning the raised one leaves the plain ones",
    play: () => {
      const s = atRest((x) => {
        const [first] = Object.values(x.run.deck).filter((c) => c.card === kindId("pick"));
        (first as { tier: number }).tier = 2;
      });
      const picks = (x: GameState): number[] => Object.values(x.run.deck).filter((c) => c.card === kindId("pick")).map((c) => c.tier).sort();
      expect(picks(s)).toEqual([1, 1, 2]);
      const burn = (tier: number): GameState => {
        const l = legalActions(pack, s).find(({ action: a }) => a.t === "mech" && /^burn:/.test(a.payload) && s.run.deck[Number(a.payload.slice(5)) as CardUid]!.card === kindId("pick") && s.run.deck[Number(a.payload.slice(5)) as CardUid]!.tier === tier)!;
        const r = step(pack, s, l.action);
        if (!r.ok) throw new Error(r.rejected.reason);
        return r.state;
      };
      expect([picks(burn(1)), picks(burn(2))]).toEqual([[2], [1, 1]]);
    },
  },
  "rubble-stays": {
    says: "fact",
    shows: "with a Rubble in the deck no fire at a Rest and no stall takes it, by crusher or by trade, where both take a Pick; it may not be laid; Clear the Rubble takes it out of the fight, and it is in the deck and the next fight's cards",
    play: () => {
      const rest = atRest((s) => void addRubble(s));
      const rubble = (s: GameState): CardUid => Object.values(s.run.deck).find((c) => c.card === pack.content.hardJunk)!.uid;
      const burns = legalActions(pack, rest).flatMap(({ action: a }) => (a.t === "mech" && /^burn:/.test(a.payload) ? [Number(a.payload.slice(5))] : []));
      expect([burns.length > 3, burns.includes(rubble(rest) as number)]).toEqual([true, false]);
      const stall = atStall((s) => void addRubble(s));
      const gives = legalActions(pack, stall).flatMap(({ action: a }) => (a.t === "removeCard" ? [a.card] : a.t === "tradeCard" ? [a.give] : []));
      const pick = Object.values(stall.run.deck).find((c) => c.card === kindId("pick"))!.uid;
      expect([gives.includes(pick), gives.includes(rubble(stall))]).toEqual([true, false]);
      const r = new Run({ deck: ["hail", "clear", "pick"], difficulty: "hard" });
      addRubble(r.s);
      r.win("hail@1").onward();
      const uid = rubble(r.s);
      const inHand = (): boolean => r.s.screen.screen === "encounter" && r.s.screen.enc.piles.hand.some((h) => h.uid === uid);
      expect([inHand(), legalAction(r.game, r.s, `endTurn:${uid}@0`)]).toEqual([true, null]);
      const strong = fight(["clear", "pick"], { foes: [IDLE] });
      const own = createCard(strong.s.run, pack.content.hardJunk, 0, "run", "start");
      strong.enc.piles.hand.push({ uid: own, paired: false });
      strong.work("clear@1");
      expect([strong.enc.piles.exhausted.map(Number).includes(own as number), strong.s.run.deck[own] !== undefined]).toEqual([true, true]);
    },
  },
  "boss-falls-first": {
    says: "no",
    shows: "a boss and the wolf the row's dig woke: the boss felled, the fight is won with the wolf standing at full health; the wolf felled first, it goes on",
    play: () => {
      {
        const room = IDS.tor;
        const loud = fight(["mattock", ["pick", 4], ["pick", 4], ["pick", 4], ["pick", 4]], { room, hp: 9000 }).work("mattock@3");
        expect(loud.foes.map((e) => e.enemy)).toEqual([foeId("wolf"), foeId("tor")]);
        const boss = loud.foes[1]!;
        // Chisels strike the last foe, the boss behind the wolf.
        const f = fight(["mattock", ["chisel", 4], ["chisel", 4], ["chisel", 4], "wall"], { room, hp: 9000 }).work("mattock@3");
        let rows = 0;
        while (!f.won && rows++ < 12) {
          expect(f.foes.map((e) => e.enemy)).toEqual([foeId("wolf"), foeId("tor")]);
          expect(f.hurt(0)).toBe(0);
          f.work("chisel@1 chisel2@2 chisel3@3");
        }
        expect(f.won).toBe(true);
        expect(boss.hp).toBeGreaterThan(0);
        let turns = 0;
        while (loud.foes.length === 2 && turns++ < 12) loud.work("pick@1");
        expect([loud.won, loud.foes.map((e) => e.enemy)]).toEqual([false, [foeId("tor")]]);
      }
    },
  },
};

/** The block a rock's Roll is marked on, counted from 1. */
function at(f: Fight): number {
  return (f.course.foes[0] as unknown as { readonly at: number }).at + 1;
}

function addRubble(s: GameState): void {
  createCard(s.run, pack.content.hardJunk, 0, "run", "start");
}

/** Wren come to a Rest of the first act, `change`d on the way. */
function atRest(change: (s: GameState) => void): GameState {
  const s = cloneState(intoFirstFight(pack, newRun(pack, { seed: seed(5), difficulty: "regular" })));
  s.screen = { screen: "board" };
  s.run.act = 1;
  s.run.day = 5;
  change(s);
  const map = makeMap(pack, s.run, 1);
  map.at = map.stops.find((x) => x.row === 4 && x.kind !== "bench")!.id;
  s.run.map = map;
  endDay({ game: pack, state: s, log: createLog(false) });
  const on = legalActions(pack, s).find((l) => l.action.t === "travel")!;
  const r = step(pack, s, on.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}

/** Wren at a stall with gold for anything, `change`d before it. */
function atStall(change: (s: GameState) => void): GameState {
  const s = structuredClone(newRun(pack, { seed: seed(1), difficulty: "regular" }));
  change(s);
  s.run.gold = 999;
  s.run.fenceVisits = 1;
  s.screen = { screen: "fence", stock: rollFenceStock(pack, s.run) } as GameState["screen"];
  return s;
}
