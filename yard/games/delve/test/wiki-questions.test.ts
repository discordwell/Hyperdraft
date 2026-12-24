// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the engine belies fails by the question's own words. As the Beast's
// (games/beast/test/wiki-questions.test.ts), each proof plays the contrast too.
//
// A proof plays the pack: its cards, its tuning, its statuses and both its modules, through the real `step`. Only the
// foes are this file's own, each with one move it repeats, so what a foe of the pack hits for changes nothing here. A
// card's number is never written down either: a proof measures it in one fight and holds the other fight to it.

import { describe, expect, it } from "vitest";
import type { Action, ActionDef, CardUid, CaseDef, EnemyDef, EnemyId, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Op, PassPay } from "../../../packages/core/src/index.ts";
import { actionId, caseId, cloneState, createLog, endDay, enemyId, legalAction, legalActions, makeMap, newRun, observe, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { CRACKS, RAVENOUS, RISE } from "../content/statuses.ts";
import { DIG_ON } from "../mechanics/course/digon.ts";
import { oreWonOf } from "../mechanics/course/ops/dig.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import type { CourseCaseData, CourseFoeData, CourseRun, HitFlag, Place } from "../mechanics/types.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import type { NoiseView } from "../mechanics/noise/index.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { noneSleeps } from "./helpers/course-fixture.ts";
import { atDigs, digPage, digStep } from "./helpers/dig-site.ts";
import { QUESTIONS } from "../wiki/questions.ts";

// ---- a fight of the pack against foes of the test's own ----------------------------------------------------------------

const HP = 70;

/** A foe that makes one move every turn: a hit of `hit`, or with none a point of Rise on itself, which strikes nobody. */
type Foe = { readonly hp?: number; readonly hit?: number; readonly flags?: readonly HitFlag[]; readonly night?: boolean; readonly snaps?: number };
const IDLE: Foe = {};
/** A foe that one hit fells. */
const FRAIL: Foe = { hp: 1 };

function foeDef(f: Foe, i: number): EnemyDef {
  const does: Op = f.hit === undefined ? { op: "applyStatus", status: RISE, stacks: 1, target: { sel: "self" } } : { op: "attack", amount: f.hit, times: 1, ...(f.flags === undefined ? {} : { flags: f.flags }) };
  const move: ActionDef = { id: actionId(`asked_${i}`), name: "Move", effect: [does], how: "bite" };
  const course: CourseFoeData = { night: f.night === true, ...(f.snaps === undefined ? {} : { snaps: f.snaps }) };
  return { id: enemyId(`asked_${i}`), name: `Foe ${i + 1}`, acts: [1, 2, 3], role: "regular", hp: f.hp ?? 900, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [COURSE]: course } };
}

type Card = KindKey | readonly [KindKey, number];
/** `foes` are the test's own, or the pack's as it writes them. */
type Setup = { readonly place?: Place; readonly foes?: readonly (Foe | EnemyDef)[]; readonly seam?: CourseCaseData["seam"]; readonly ore?: CourseRun["ore"]; readonly hp?: number; /** The act of a fight on Hard; else the fight is Regular's in Act 1. */ readonly hard?: 2 | 3; readonly seed?: number; /** Nobody sleeps by the seam. */ readonly alone?: true };

function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

/** A fight under way: a deck small enough to be the whole hand each turn, each card called by its kind ("pick", a second "pick2"). */
class Fight {
  private readonly game: Game;
  private s: GameState;
  private said: readonly EventBlock[] = [];

  constructor(deck: readonly Card[], { place = "fell", foes = [IDLE], seam, ore, hp = HP, seed = 1, alone, hard }: Setup = {}) {
    const defs = foes.map((f, i) => ("pattern" in f ? f : foeDef(f, i)));
    // The pack's first fight with its foes, place, seam and waves changed.
    const base = game.content.cases[fightId(1)] as CaseDef;
    const own: CaseDef = {
      ...base,
      id: caseId("asked"),
      ...(hard === undefined ? {} : { act: hard }),
      enemies: defs.map((d) => ({ enemy: d.id, cast: null, ownStep: null })),
      waves: [],
      mech: { ...base.mech, [COURSE]: { place, ...(seam === undefined ? {} : { seam }) } },
    };
    // It stands where the pack's first fight does, on every path, so it pays the ore dug in it and no more.
    const map = game.content.map!;
    const open = { ...map.kinds["open"]!, does: { does: "fight", tier: "normal", cases: [own.id] } } as const;
    this.game = { ...game, content: { ...game.content, map: { ...map, kinds: { ...map.kinds, open } }, enemies: { ...game.content.enemies, ...Object.fromEntries(defs.map((d) => [d.id, d])) }, cases: { ...game.content.cases, [own.id]: own } } };
    const cards = deck.map((c) => (typeof c === "string" ? ([c, 1] as const) : c));
    this.s = encounterState(this.game, { caseId: own.id, difficulty: hard === undefined ? "regular" : "hard", soured: false, deck: cards.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier })), relics: [], flags: [], hp }, seed);
    if (ore !== undefined) this.s.run.mech = { ...this.s.run.mech, [COURSE]: { ore: { ...ore } } satisfies CourseRun };
    if (alone) noneSleeps(this.enc);
  }

  private uid(name: string): CardUid {
    const [, kind, nth] = /^([a-z]+)(\d*)$/.exec(name)!;
    const uids = (Object.keys(this.s.run.deck).map(Number) as CardUid[]).filter((u) => this.s.run.deck[u]!.card === kindId(kind as KindKey)).sort((a, b) => a - b);
    const uid = uids[Number(nth === "" ? 1 : nth) - 1];
    if (uid === undefined) throw new Error(`the deck holds no ${name}`);
    return uid;
  }

  /** A row as a player counts it: "cairn@1 pick@2" is a Cairn on block 1 and a Pick on block 2. */
  private key(row: string): string {
    const laid = row.split(" ").filter((x) => x !== "").map((x) => x.split("@") as [string, string]);
    return `endTurn:${laid.map(([name, block]) => `${this.uid(name)}@${Number(block) - 1}`).join(",")}`;
  }

  /** Whether the row may be laid now. */
  may(row: string): boolean {
    return legalAction(this.game, this.s, this.key(row)) !== null;
  }

  private act(key: string): this {
    const l = legalAction(this.game, this.s, key);
    if (l === null) throw new Error(`${key} is not legal`);
    const r = step(this.game, this.s, l.action, { events: true });
    if (!r.ok) throw new Error(`${key} was refused`);
    this.s = r.state;
    this.said = r.events;
    return this;
  }

  /** Lays the row and ends the turn: the Work, the foes' turn, and the next turn's start. */
  work(row = ""): this {
    return this.act(this.key(row));
  }

  /** The names of the last action's events of a module, in order. */
  events(by: string): string[] {
    return flat(this.said).flatMap((e) => (e.e === "mech" && e.by === by ? [e.ev] : []));
  }

  get hp(): number {
    return this.s.run.hp;
  }
  private get enc() {
    if (this.s.screen.screen !== "encounter") throw new Error("the fight is over");
    return this.s.screen.enc;
  }
  get won(): boolean {
    return this.s.screen.screen !== "encounter" && this.s.run.lastEncounter?.result === "victory";
  }
  get standing(): number {
    return this.enc.enemies.length;
  }
  /** The health the foe at a place in the line has lost, the front foe's first. */
  hurt(i = 0): number {
    return this.enc.enemies[i]!.maxHp - this.enc.enemies[i]!.hp;
  }
  stacks(status: string, i = 0): number {
    return (this.enc.enemies[i]!.statuses as Readonly<Record<string, number>>)[status] ?? 0;
  }
  /** The fight's screen, as the observation carries it. */
  get screen() {
    const { screen } = observe(this.game, this.s);
    if (screen.view !== "encounter") throw new Error(`the screen is ${screen.view}`);
    return screen;
  }
  private view(id: string): Json {
    const v = this.screen.mech?.[id];
    if (v === undefined) throw new Error(`no view of ${id}`);
    return v;
  }
  get course(): CourseView {
    return this.view(COURSE) as unknown as CourseView;
  }
  get noise(): NoiseView {
    return this.view(NOISE) as unknown as NoiseView;
  }
  /** All the noise heard this fight. */
  get heard(): number {
    return this.noise.level * this.noise.of + this.noise.heard;
  }
  /** What stands on a block, counted from 1. */
  on(block: number) {
    return this.course.blocks[block - 1]!.stands;
  }
  /** The move a foe shows for this turn, by its name: null in the dark, and once the foe has gone. The foe by its place in the line, or the first of its kind. */
  next(foe: number | EnemyId = 0): string | null {
    return (typeof foe === "number" ? this.screen.enemies[foe] : this.screen.enemies.find((e) => e.enemy === foe))?.intent?.name ?? null;
  }
  /** Whether each foe's intent shows. */
  get shown(): boolean[] {
    return this.screen.enemies.map((e) => e.intent !== null);
  }

  // The forge, once the fight is won.
  mayRaise(name: string): boolean {
    return legalAction(this.game, this.s, `mech:${COURSE}:raise:${this.uid(name)}`) !== null;
  }
  raise(name: string): this {
    return this.act(`mech:${COURSE}:raise:${this.uid(name)}`);
  }
  tier(name: string): number {
    return this.s.run.deck[this.uid(name)]!.tier;
  }
  get ore(): CourseRun["ore"] {
    return (this.s.run.mech![COURSE] as unknown as CourseRun).ore;
  }

  // Dig on, while the face stands open.
  /** What its button says it gives and costs, or null where it is not offered. */
  get digOnSays(): { readonly ore: number; readonly health: readonly number[] } | null {
    const v = observe(this.game, this.s).screen;
    const h = "hub" in v ? v.hub?.find((x) => x.key === `mech:${COURSE}:${DIG_ON}`) : undefined;
    return h === undefined ? null : { ore: Number.parseInt(h.gives!, 10), health: [...h.price.matchAll(/\d+/g)].map((m) => Number(m[0])) };
  }
  digOn(): this {
    return this.act(`mech:${COURSE}:${DIG_ON}`);
  }

  // The cards the fight offers, once it is won and the forge is left.
  /** What Skip says it pays, or null where it says nothing. */
  get skipSays(): PassPay | null {
    const { screen } = observe(this.game, this.s);
    return screen.view === "reward" && screen.choice.choice === "card" ? (screen.choice.pass ?? null) : null;
  }
  skip(): this {
    return this.act("skipCard");
  }
  get gold(): number {
    return this.s.run.gold;
  }
  get deckSize(): number {
    return Object.keys(this.s.run.deck).length;
  }
}

const fight = (deck: readonly Card[], setup?: Setup): Fight => new Fight(deck, setup);
/** What one Work of `row` does to the front foe's health, against a foe that strikes nobody. */
const dealt = (row: string, deck: readonly Card[], setup?: Setup): number => fight(deck, setup).work(row).hurt();
/** The health Wren loses in the first turn. */
const lost = (row: string, deck: readonly Card[], setup?: Setup): number => HP - fight(deck, setup).work(row).hp;
/** The health a wall stands with once built. */
const wallHealth = (deck: readonly Card[], row: string, block: number): number => fight(deck).work(row).on(block)!.health;
/** A seam of the meadow's metal with this much ore. */
const seam = (ore: number, metal = 2) => ({ metal, ore });

// ---- a stop of the pack's map ------------------------------------------------------------------------------------------

/** Wren at the Trader with the first pack and a Wedge of tier 3, the Trader's cards `shelf`. */
function atTrader(shelf: readonly KindKey[], gold: number): GameState {
  const s = structuredClone(newRun(game, { seed: seed(1), difficulty: "regular", deck: [...STARTER, "wedge" as const].map((k) => ({ card: kindId(k), upgraded: false })) }));
  for (const c of Object.values(s.run.deck)) if (c.card === kindId("wedge")) (c as { tier: number }).tier = 3;
  s.run.gold = gold;
  s.run.fenceVisits = 1;
  const stock = rollFenceStock(game, s.run);
  stock.cards = shelf.map((k) => ({ offer: { card: kindId(k), tier: 1 }, price: 0, sold: false }));
  s.screen = { screen: "fence", stock } as GameState["screen"];
  return s;
}
/** Wren come to a Rest of the first act. */
function atRest(): GameState {
  const s = cloneState(newRun(game, { seed: seed(5), difficulty: "regular" }));
  s.screen = { screen: "board" };
  s.run.act = 1;
  s.run.day = 5;
  const map = makeMap(game, s.run, 1);
  map.at = map.stops.find((x) => x.row === 4 && x.kind !== "bench")!.id;
  s.run.map = map;
  endDay({ game, state: s, log: createLog(false) });
  // The map waits for the press before every stop (2026-12-23): the one way on from here is the rest.
  const [on, ...others] = legalActions(game, s).filter((l) => l.action.t === "travel");
  if (on === undefined || others.length > 0) throw new Error("no single way on to the rest");
  return after(s, on.action);
}
const after = (s: GameState, a: Action): GameState => {
  const r = step(game, s, a);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
const cardsOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => `${c.card}@${c.tier}`).sort();
const without = (cards: readonly string[], one: string): string[] => cards.filter((_, i) => i !== cards.indexOf(one));

// ---- the proofs --------------------------------------------------------------------------------------------------------

/** `says` is the way the answer goes, held against its first word; `shows` says in a line what is played. */
type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly play: () => void };

const PROOFS: Readonly<Record<string, Proof>> = {
  "give-cracks": {
    says: "fact",
    shows: "a Wedge cracks a bare foe; a Brittle Ground with a Pick gives a bare foe none, and adds to what a Wedge gave",
    play: () => {
      const deck: Card[] = ["wedge", "brittle", "pick"];
      const wedge = fight(deck).work("wedge@1").stacks(CRACKS);
      expect(wedge).toBeGreaterThan(0);
      expect(fight(deck).work("brittle@1 pick@2").stacks(CRACKS)).toBe(0);
      expect(fight(deck).work("wedge@1 brittle@2 pick@3").stacks(CRACKS)).toBeGreaterThan(wedge);
    },
  },
  "cracks-snap": {
    says: "no",
    shows: "a Wedge on a foe that snaps, and its Cracks taking its health on two turns, cost Wren nothing; a Pick costs her its snap, and none behind a wall",
    play: () => {
      const setup: Setup = { foes: [{ snaps: 7 }] };
      const deck: Card[] = ["wedge", "pick", "wall"];
      const cracked = fight(deck, setup).work("wedge@1");
      const once = cracked.hurt();
      expect(once).toBeGreaterThan(0);
      cracked.work();
      expect([cracked.hurt(), cracked.hp]).toEqual([2 * once, HP]);
      expect(lost("pick@1", deck, setup)).toBe(7);
      expect(lost("wall@1 pick@2", deck, setup)).toBe(0);
    },
  },
  "how-many-lights": {
    says: "fact",
    shows: "no light with Wren's lamp on the front foe; one Lampstone, beside the course, is 1 and lights both foes; a second is 2 and changes only what a card counts",
    play: () => {
      const f = fight(["lamp", "lamp", "ineyes"], { foes: [IDLE, IDLE] });
      const lit = () => f.course.foes.map((x) => x.lit);
      expect([f.course.lights, lit()]).toEqual([0, [true, false]]);
      f.work("lamp@1");
      expect([f.course.lights, lit(), f.course.beside.map((b) => b.name)]).toEqual([1, [true, true], ["Lampstone"]]);
      f.work("ineyes@1");
      const byOne = f.hurt();
      expect(byOne).toBeGreaterThan(0);
      f.work("lamp2@1");
      expect([f.course.lights, lit()]).toEqual([2, [true, true]]);
      f.work("ineyes@1");
      expect(f.hurt() - byOne).toBe(2 * byOne);
    },
  },
  "light-this-turn": {
    says: "yes",
    shows: "a Lampstone laid this turn: on the meadow the Brace takes the hit from behind the front, in the caves the night thing hits for its own number; with none, the hit passes the Brace, and lands harder in the caves",
    play: () => {
      const deck: Card[] = ["brace", "lamp"];
      const meadow: Setup = { foes: [IDLE, { hit: 2 }] };
      expect([lost("brace@1", deck, meadow), lost("brace@1 lamp@2", deck, meadow)]).toEqual([2, 0]);
      const caves: Setup = { place: "salt", foes: [{ hit: 2, night: true }] };
      expect(fight(deck, caves).stacks(RAVENOUS)).toBeGreaterThan(0);
      expect(lost("", deck, caves)).toBeGreaterThan(2);
      expect(lost("lamp@1", deck, caves)).toBe(2);
    },
  },
  "see-in-the-dark": {
    says: "fact",
    shows: "on the meadow the front foe's intent shows and the one behind hides, in the Old Country both hide; after a Lampstone's Work all show, and after a Work without one nothing changes",
    play: () => {
      for (const [place, dark] of [["fell", [true, false]], ["hall", [false, false]]] as const) {
        const f = fight(["lamp", "brace"], { place, foes: [{ hit: 1 }, { hit: 1 }] });
        expect(f.shown).toEqual(dark);
        expect(f.work("brace@1").shown).toEqual(dark);
        expect(f.work("lamp@1").shown).toEqual([true, true]);
        expect(f.work("brace@1").shown).toEqual([true, true]);
      }
    },
  },
  "next-move": {
    says: "fact",
    shows: "every foe of the pack at the front: one that repeats its moves makes them in its order twice round in two runs, cards laid or not; the front Miner uses his pick instead, and the one behind him makes his in order; a Crawler over block 1 Drops in the place of one; one that picks makes only the moves it lists, in another order in another run; a night thing that shies from a light makes the move after the one it lost",
    play: () => {
      const foes = Object.values(game.content.enemies) as EnemyDef[];
      const named = (d: EnemyDef, id: string): string => d.pattern.actions.find((a) => a.id === id)!.name;
      const orderOf = (d: EnemyDef): string[] => (d.pattern.then.kind === "cycle" ? [...d.pattern.opener, ...d.pattern.then.order, ...d.pattern.then.order] : []).map((id) => named(d, id));
      const TURNS = 9;
      const moves = (d: EnemyDef, seed: number, rows: readonly string[] = [""]): (string | null)[] => {
        // In the caves every foe's move shows, one's that hangs over the course too.
        const f = fight(["wedge", "pick"], { place: "salt", foes: [{ ...d, hp: 90_000 }], hp: 90_000, seed });
        return Array.from({ length: TURNS }, (_, turn) => {
          // The foe itself, wherever it stands in the line: one it calls stands in front of it.
          const shown = f.next(d.id);
          // Some foes take a card or a block: the row is laid on the turns it may be.
          const row = rows[turn % rows.length]!;
          f.work(f.may(row) ? row : "");
          return shown;
        });
      };
      for (const d of foes) {
        const runs = [moves(d, 1), moves(d, 2, ["wedge@1 pick@2", "pick@3", ""])];
        if (d.pattern.then.kind === "cycle") {
          const order = orderOf(d).slice(0, TURNS);
          // A move of its own that its order does not hold stands in the order's place.
          const own = d.pattern.actions.map((a) => a.name).filter((n) => !order.includes(n));
          // One that does nothing shows nothing (packages/core/src/plan.ts `intentView`).
          const does = order.map((n) => (d.pattern.actions.find((a) => a.name === n)!.effect.length === 0 ? null : n));
          for (const run of runs) expect(run.slice(0, order.length).map((m, i) => (own.includes(m!) ? does[i] : m)), d.name).toEqual(does);
        } else {
          const listed = d.pattern.then.options.map((o) => named(d, o.action));
          for (const run of runs) for (const move of run) expect(listed, d.name).toContain(move);
          expect(runs[0], d.name).not.toEqual(runs[1]);
        }
      }
      const miner = foes.find((d) => d.name === "King's Miner")!;
      const two = fight(["brace"], { place: "salt", foes: [{ ...miner, hp: 90_000 }, { ...miner, hp: 90_000 }], hp: 90_000 });
      const seen = orderOf(miner).map(() => {
        const now = [two.next(0), two.next(1)];
        two.work("");
        return now;
      });
      expect(seen).toEqual(orderOf(miner).map((move, i) => [i % 2 === 0 ? "Pick" : move, move]));
      const shy = foes.find((d) => d.pattern.then.kind === "cycle" && (d.mech?.[COURSE] as CourseFoeData | undefined)?.night === true)!;
      const behind = fight(["lamp"], { foes: [IDLE, { ...shy, hp: 90_000 }] });
      expect(behind.next(1)).toBeNull();
      behind.work("lamp@1");
      expect(behind.events(COURSE)).toContain("shied");
      expect([behind.next(1), behind.hp]).toEqual([orderOf(shy)[1], HP]);
    },
  },
  "cairn-left": {
    says: "no",
    shows: "a Pick left of a Cairn hits as with no Cairn, and right of it harder; a wall standing right of a new Cairn gains more in that Work than one standing left of it",
    play: () => {
      const deck: Card[] = ["cairn", "pick", "wall"];
      const plain = dealt("pick@1", deck);
      expect(dealt("pick@1 cairn@2", deck)).toBe(plain);
      expect(dealt("cairn@1 pick@2", deck)).toBeGreaterThan(plain);
      const gains = (cairn: string): number => {
        const f = fight(deck).work("wall@2");
        const before = f.on(2)!.health;
        return f.work(cairn).on(2)!.health - before;
      };
      expect(gains("cairn@3")).toBe(gains(""));
      expect(gains("cairn@1")).toBeGreaterThan(gains(""));
    },
  },
  "guard-reach": {
    says: "yes",
    shows: "a hit that reaches passes a wall and stops at a Brace from the front; from the meadow's dark it passes both, and with a Lampstone the Brace takes it; with a Get Behind the Wall laid, or a Gatepost to its left, the wall takes it",
    play: () => {
      const deck: Card[] = ["brace", "wall", "lamp"];
      const reach: Foe = { hit: 2, flags: ["reach"] };
      expect([lost("wall@1", deck, { foes: [reach] }), lost("brace@1", deck, { foes: [reach] })]).toEqual([2, 0]);
      expect(lost("wall@1", deck, { foes: [{ hit: 2 }] })).toBe(0);
      const dark: Setup = { foes: [IDLE, reach] };
      expect([lost("wall@1 brace@2", deck, dark), lost("wall@1 brace@2 lamp@3", deck, dark)]).toEqual([2, 0]);
      // 2026-12-22: a hit past what Get Behind the Wall itself guards for, so the wall has to take it.
      const more: Card[] = ["wall", "getbehind", "gatepost"];
      const far: Setup = { foes: [{ hit: 9, flags: ["reach"] }] };
      expect([lost("wall@1", more, far), lost("wall@1 getbehind@2", more, far), lost("gatepost@1 wall@2", more, far)]).toEqual([9, 0, 0]);
    },
  },
  "behind-stops": {
    says: "fact",
    shows: "on Hard in Act 2 from the second turn half of a hit of 8 passes a wall it could not break; a Brace, or a Stand Behind the Stones with no Cairn, takes that half and leaves the wall the other; with Get Behind the Wall laid the wall takes the whole hit; on turn one it takes it whole with none",
    play: () => {
      const deck: Card[] = [["wall", 3], "brace", "behindstones", "getbehind"];
      const hole: Setup = { place: "salt", foes: [{ hit: 8 }], hard: 2 };
      const second = (row: string) => {
        const f = fight(deck, hole).work("wall@1");
        expect(f.hp).toBe(HP);
        const stood = f.on(1)!.health;
        f.work(row);
        return { lost: HP - f.hp, wall: f.on(1)!.health - stood };
      };
      const none = second("");
      expect(none.lost).toBe(4);
      for (const row of ["brace@2", "behindstones@2"]) expect(second(row).lost, row).toBe(0);
      const all = second("getbehind@2");
      expect([all.lost, none.wall - all.wall]).toEqual([0, 4]);
    },
  },
  "wall-breaks": {
    says: "no",
    shows: "a hit 5 over a wall's health costs Wren 5, and with a second wall costs that wall the 5; a battering hit of the wall's own health breaks it and half goes on, where a plain one stops",
    play: () => {
      const deck: Card[] = ["wall", "wall"];
      const health = wallHealth(deck, "wall@1", 1);
      const over: Setup = { foes: [{ hit: health + 5 }] };
      expect(lost("wall@1", deck, over)).toBe(5);
      const two = fight(deck, over).work("wall@1 wall2@2");
      expect([two.hp, two.on(1)?.health, two.on(2)]).toEqual([HP, health - 5, null]);
      expect(lost("wall@1", deck, { foes: [{ hit: health }] })).toBe(0);
      expect(lost("wall@1", deck, { foes: [{ hit: health, flags: ["batter"] }] })).toBe(Math.floor(health / 2));
    },
  },
  "wall-again": {
    says: "no",
    shows: "a Drystone Wall stands two Works and gains, breaks, and laid again stands as it first did; a Turf Wall laid flat stands again with one gain; with a Rebuild standing the broken wall is laid again as a wall a level higher is first laid",
    play: () => {
      const first = wallHealth(["wall"], "wall@1", 1);
      const grown = fight(["wall"]).work("wall@1").work().on(1)!.health;
      expect(grown).toBeGreaterThan(first);
      // A hit one short of its first health leaves it 1; the next Work it gains, and the second hit breaks it.
      const f = fight(["wall"], { foes: [{ hit: first - 1 }] }).work("wall@1");
      expect(f.on(1)!.health).toBe(1);
      f.work();
      expect(f.on(1)).toBeNull();
      expect(f.events(COURSE)).toEqual(expect.arrayContaining(["mended", "broke"]));
      // Laid again it meets the same hit as the first time, and is left the same 1.
      expect(f.work("wall@1").on(1)!.health).toBe(1);

      // 2026-12-22: Rebuild's gift is the metal, and none of the health the wall had.
      const r = fight(["rebuild", "wall"], { foes: [{ hit: grown }] }).work("rebuild@1 wall@2");
      expect(r.on(2)).toBeNull();
      expect(r.work("wall@2").on(2)?.health ?? 0).toBe(Math.max(0, wallHealth([["wall", 2]], "wall@1", 1) - grown));

      const turf = wallHealth(["turf"], "turf@1", 1);
      const gain = fight(["turf"]).work("turf@1").work().on(1)!.health - turf;
      const t = fight(["turf"], { foes: [{ hit: turf }] }).work("turf@1");
      expect([t.on(1)!.flat, t.on(1)!.health]).toEqual([true, 0]);
      const hp = t.hp;
      t.work();
      // It stood with its gain alone, so the hit passed all but that.
      expect(hp - t.hp).toBe(turf - gain);
    },
  },
  "leaves-its-block": {
    says: "fact",
    shows: "a Cairn stands Work after Work and no card may be laid over it while a block is free; on a full course a Pick is laid over it and it goes; a wall goes when it breaks, or when Topple throws it down; a Cairn goes when a Root Gnawer brings it down",
    play: () => {
      const f = fight(["cairn", "cairn", "cairn", "cairn", "pick"]).work("cairn@1 cairn2@2 cairn3@3");
      for (let i = 0; i < 3; i++) f.work();
      expect([f.on(1)?.name, f.may("pick@1"), f.may("pick@4")]).toEqual(["Cairn", false, true]);
      f.work("cairn4@4");
      expect(f.may("pick@1")).toBe(true);
      f.work("pick@1");
      expect([f.on(1), f.on(2)?.name, f.may("cairn@1")]).toEqual([null, "Cairn", true]);

      expect(fight(["wall"], { foes: [{ hit: 60 }] }).work("wall@1").on(1)).toBeNull();
      const t = fight(["wall", "topple"]).work("wall@1");
      expect(t.on(1)?.name).toBe("Drystone Wall");
      expect(t.work("topple@2").on(1)).toBeNull();
      // Regression (2026-12-23): the answer said that only a card throws a thing down.
      const gnawed = fight(["cairn"], { foes: [{ ...(game.content.enemies["delve_gnawer" as EnemyId] as EnemyDef), hp: 90_000 }], hp: 90_000 }).work("cairn@1");
      for (let i = 0; i < 4 && gnawed.on(1) !== null; i++) gnawed.work();
      expect(gnawed.on(1)).toBeNull();

      const won = fight(["cairn", "pick"], { foes: [FRAIL] }).work("cairn@1 pick@2");
      expect(won.won).toBe(true);
    },
  },
  "fires-twice-on-the-face": {
    says: "fact",
    shows: "Swing Through and a Pick on the face with 1 ore left: it digs the ore, then hits as a Pick does; with ore for both activates it digs twice and hits nothing",
    play: () => {
      const deck: Card[] = ["swing", "pick"];
      const f = fight(deck, { seam: seam(1) }).work("swing@3 pick@4");
      expect([f.course.dug, f.hurt()]).toEqual([1, dealt("pick@1", deck)]);
      const once = fight(deck, { seam: seam(90) }).work("pick@4").course.dug;
      const twice = fight(deck, { seam: seam(90) }).work("swing@3 pick@4");
      expect([twice.course.dug, twice.hurt()]).toEqual([2 * once, 0]);
    },
  },
  "lifted-cairn": {
    says: "no",
    shows: "a Pick after two Cairns hits for the same next to the second as a block further on; after a bluesilver Cairn it hits for more than after a stone one",
    play: () => {
      const deck: Card[] = ["cairn", "cairn", "brace", "pick"];
      expect(dealt("cairn@1 cairn2@2 pick@3", deck)).toBe(dealt("cairn@1 cairn2@2 brace@3 pick@4", deck, { seam: seam(0) }));
      expect(dealt("cairn@1 pick@2", [["cairn", 2], "pick"])).toBeGreaterThan(dealt("cairn@1 pick@2", ["cairn", "pick"]));
    },
  },
  "muffled-loose-ore": {
    says: "no",
    shows: "a Muffle quiets the Pick that digs to its right; Shake Loose and Struck Lode after it are heard as they are alone",
    play: () => {
      const heard = (row: string, deck: readonly Card[]): number => fight(deck, { seam: seam(90) }).work(row).heard;
      expect(heard("pick@4", ["muffle", ["pick", 2]])).toBeGreaterThan(0);
      expect(heard("muffle@1 pick@4", ["muffle", ["pick", 2]])).toBe(0);
      for (const k of ["shake", "lode"] as const) {
        expect(heard(`${k}@2`, ["muffle", k])).toBeGreaterThan(0);
        expect(heard(`muffle@1 ${k}@2`, ["muffle", k])).toBe(heard(`${k}@2`, ["muffle", k]));
      }
    },
  },
  "lifted-dig": {
    says: "yes",
    shows: "a Pick on the face right of a Cairn digs more ore than alone; a stone Pick digs nothing of a lake-iron seam, and right of a Cairn it digs",
    play: () => {
      const deck: Card[] = ["cairn", "pick"];
      const dug = (row: string, metal: number): number => fight(deck, { seam: seam(90, metal) }).work(row).course.dug;
      expect(dug("pick@4", 2)).toBeGreaterThan(0);
      expect(dug("cairn@1 pick@4", 2)).toBeGreaterThan(dug("pick@4", 2));
      expect(dug("pick@4", 3)).toBe(0);
      expect(dug("cairn@1 pick@4", 3)).toBeGreaterThan(0);
    },
  },
  "next-card-digs": {
    says: "yes",
    shows: "a Brace before a Pick on the face, or before Hammer and Gad on any block, gives twice what it gives before a Chisel; before a Pick that hits, or that finds no ore or too hard a seam, only as much",
    play: () => {
      const deck: Card[] = ["brace", "pick", "chisel", "gad"];
      const big = (ore: Setup["seam"]): Setup => ({ foes: [{ hit: 40 }], seam: ore });
      const guard = (row: string, ore = seam(90)) => lost("", deck, big(ore)) - lost(row, deck, big(ore));
      const once = guard("brace@1 chisel@2");
      expect(once).toBeGreaterThan(0);
      expect([guard("brace@3 pick@4"), guard("brace@1 gad@2")]).toEqual([2 * once, 2 * once]);
      expect([guard("brace@1 pick@2"), guard("brace@3 pick@4", seam(0)), guard("brace@3 pick@4", seam(90, 5))]).toEqual([once, once, once]);
      expect(fight(deck, { seam: seam(90) }).work("brace@1 pick@2").hurt()).toBeGreaterThan(0);
    },
  },
  "burst-this-work": {
    says: "yes",
    shows: "Burst the Vein on block 1 hits for what a Pick on the face digs, as much as laid just before it; the next Work, with nothing dug, it hits for less: only the ore it shook loose itself, then and now, counts; and the purse holds half of what the first dug and shook loose, and not the one ore of the next, since the half that goes is rounded up",
    play: () => {
      const deck: Card[] = ["burst", "pick"];
      const rich: Setup = { seam: seam(90), alone: true };
      const f = fight(deck, rich).work("burst@1 pick@4");
      expect(f.course.dug).toBeGreaterThan(0);
      expect(f.hurt()).toBeGreaterThan(0);
      expect(fight(deck, rich).work("burst@3 pick@4").hurt()).toBe(f.hurt());
      const once = f.hurt();
      const again = f.work("burst@1").hurt() - once;
      expect(again).toBeLessThan(once);
      expect(oreWonOf(f.course)).toBe(Math.floor((f.course.dug + 1) / 2));
      // As much as laid twice in a fight with no dig at all.
      const bare = fight(deck, rich).work("burst@1");
      const first = bare.hurt();
      expect(bare.work("burst@1").hurt() - first).toBe(again);
    },
  },
  "edge-on-the-face": {
    says: "no",
    shows: "a Pick on the face digs and hits nothing; a Chisel there hits as from block 1, and so does a stone Pick on a lake-iron seam",
    play: () => {
      const deck: Card[] = ["pick", "chisel"];
      const rich: Setup = { seam: seam(90) };
      const dug = fight(deck, rich).work("pick@4");
      expect(dug.course.dug).toBeGreaterThan(0);
      expect(dug.hurt()).toBe(0);
      const chisel = fight(deck, rich).work("chisel@4");
      expect([chisel.course.dug, chisel.hurt()]).toEqual([0, dealt("chisel@1", deck)]);
      expect(chisel.hurt()).toBeGreaterThan(0);
      const soft = fight(deck, { seam: seam(90, 3) }).work("pick@4");
      expect([soft.course.dug, soft.hurt()]).toEqual([0, dealt("pick@1", deck)]);
    },
  },
  "two-tempers": {
    says: "yes",
    shows: "a Pick right of two Tempers hits harder than right of one, and harder there than between them; both ring in a Work that lifts it, and neither in a later Work with no tool laid",
    play: () => {
      const deck: Card[] = ["temper", "temper", "pick"];
      const none = dealt("pick@3", deck);
      const one = dealt("temper@1 pick@3", deck);
      const both = dealt("temper@1 temper2@2 pick@3", deck);
      expect(one).toBeGreaterThan(none);
      expect(both).toBeGreaterThan(one);
      expect(dealt("temper@1 pick@2 temper2@3", deck)).toBe(one);
      const rings = (f: Fight): number => f.events(COURSE).filter((e) => e === "rang").length;
      const f = fight(deck).work("temper@1 temper2@2");
      expect(rings(f.work("pick@3"))).toBe(2);
      expect(rings(f.work())).toBe(0);
    },
  },
  "two-folds": {
    says: "yes",
    shows: "a Brace just right of a wall has it hit for more with two Folds standing than with one, by as much again, where the walls that are no Fold are the same, and one just left of it heals it for as much; both ring; and a second Fold raises what the first gives by nothing, where a second Drystone does",
    play: () => {
      const deck: Card[] = ["fold", "fold", "wall", "wall", "brace"];
      // The walls laid in one Work, and in the next a Brace beside the Drystone on block 1: what its wall hits the foe for.
      const brace = (walls: string, at: number): number => {
        const f = fight(deck, { alone: true }).work(walls), before = f.hurt();
        return f.work(`brace@${at}`).hurt() - before;
      };
      const one = brace("wall@1 fold@3", 2);
      const two = brace("wall@1 fold@3 fold2@4", 2);
      const drystones = brace("wall@1 fold@3 wall2@4", 2);
      expect(one).toBeGreaterThan(0);
      expect(two).toBe(2 * one);
      expect(drystones).toBeGreaterThan(2 * one);
      // Just left of that wall on block 2, what the Brace mends it by, past what it mends by itself.
      const mended = (folds: string): number => {
        const health = (row: string) => fight(deck, { alone: true }).work(`wall@2 ${folds}`).work(row).on(2)!.health;
        return health("brace@1") - health("");
      };
      expect([mended("fold@3"), mended("fold@3 fold2@4")]).toEqual([one, two]);
      const f = fight(deck, { alone: true }).work("wall@1 fold@3 fold2@4");
      expect(f.events(COURSE).filter((e) => e === "rang")).toHaveLength(2);
    },
  },
  "drawn-edge": {
    says: "yes",
    shows: "a Temper lifts a Drive Home after Sharpen and no other Drive Home; Drill the Line cracks more for the drawn one than for a Pick; laid again with no Sharpen, the Drive Home hits as it always did",
    play: () => {
      const deck: Card[] = ["temper", "drawedge", "drive", "pick", "pick"];
      expect(dealt("temper@1 drive@2", deck)).toBe(dealt("drive@1", deck));
      expect(dealt("temper@1 drawedge@2 drive@3", deck)).toBeGreaterThan(dealt("drawedge@1 drive@2", deck));
      // Drill the Line's Cracks go by how many edges are laid.
      const cracks = (row: string): number => dealt(`drillline@1 ${row}`, ["drillline", ...deck]) - dealt(row, ["drillline", ...deck]);
      expect(cracks("drawedge@2 drive@3")).toBeGreaterThan(cracks("pick@2"));
      expect(fight(deck).work("drawedge@1 drive@2").work("drive@1").hurt()).toBe(dealt("drawedge@1 drive@2", deck) + dealt("drive@1", deck));
    },
  },
  "honed-twice": {
    says: "yes",
    shows: "a Pick after Hone and Swing Through hits as it is and then a level higher, and gains two levels at the next Work; after two Hones it climbs two levels each time",
    play: () => {
      const deck: Card[] = ["hone", "hone", "swing", "pick"];
      const at = (tier: number): number => dealt("pick@1", [["pick", tier]]);
      const f = fight(deck).work("hone@1 pick@2").work("swing@1 pick@2");
      expect(f.hurt()).toBe(at(1) + at(2) + at(3));
      expect(f.work("pick@1").hurt()).toBe(at(1) + at(2) + at(3) + at(4));
      expect(fight(deck).work("hone@1 pick@2").work("hone2@1 pick@2").work("pick@1").hurt()).toBe(at(1) + at(2) + at(4));
    },
  },
  "dig-past-the-seam": {
    says: "no",
    shows: "a Mattock that digs more than 1 ore takes the 1 a seam holds, and 1 noise is heard; laid there again, it hits, and nothing more is heard",
    play: () => {
      const deck: Card[] = ["mattock"];
      const full = fight(deck, { seam: seam(90) }).work("mattock@3");
      expect(full.course.dug).toBeGreaterThan(1);
      expect(full.heard).toBe(full.course.dug);
      const f = fight(deck, { seam: seam(1) }).work("mattock@3");
      expect([f.course.dug, f.heard, f.hurt()]).toEqual([1, 1, 0]);
      f.work("mattock@3");
      expect([f.course.dug, f.heard, f.hurt()]).toEqual([1, 1, dealt("mattock@1", deck)]);
    },
  },
  "noise-falls": {
    says: "no",
    shows: "2 noise stands at 2 through three quiet turns, and a Hush takes it down; once the dark has heard Wren, a Hush leaves the noise level where it was",
    play: () => {
      const f = fight(["pick", "hush"], { seam: seam(2) }).work("pick@4");
      expect(f.heard).toBe(2);
      for (let i = 0; i < 3; i++) expect(f.work().heard).toBe(2);
      expect(f.work("hush@1").heard).toBe(0);

      const g = fight(["mattock", "hush"], { seam: seam(4) }).work("mattock@3");
      expect([g.heard, g.noise.level]).toEqual([4, 1]);
      g.work("hush@1");
      expect([g.heard, g.noise.level]).toEqual([3, 1]);
    },
  },
  "stop-what-comes": {
    says: "yes",
    shows: "four ore dug wake a thing, and with a Hush in the same Work it sleeps on; a Hush laid the turn after does nothing to it; with a Brace the Door in that Work it first strikes a turn later; and where that Work wins the fight, it goes on to wait with the boss",
    play: () => {
      const loud = (...more: Card[]): Fight => fight(["mattock", ...more], { seam: seam(4) });
      expect(loud().work("mattock@3").standing).toBe(2);
      expect(loud("hush").work("hush@1 mattock@3").standing).toBe(1);
      expect(loud("hush").work("mattock@3").work("hush@1").standing).toBe(2);
      /** The most it takes from Wren in the foes' turns of the Work that woke it and the `n` after, over eight of its orders. */
      const taken = (row: string, n: number): number =>
        Math.max(...[1, 2, 3, 4, 5, 6, 7, 8].map((seed) => {
          const f = fight(["mattock", "door"], { seam: seam(4), seed }).work(row);
          for (let i = 0; i < n; i++) f.work();
          return HP - f.hp;
        }));
      expect([taken("mattock@3", 0), taken("mattock@3", 1) > 0]).toEqual([0, true]);
      expect([taken("door@1 mattock@3", 1), taken("door@1 mattock@3", 2) > 0]).toEqual([0, true]);
      const won = fight(["mattock", "burst"], { foes: [FRAIL], seam: seam(4) }).work("burst@1 mattock@3");
      expect([won.won, won.events(NOISE).filter((e) => e === "waits")]).toEqual([true, ["waits"]]);
    },
  },
  "forge-metals": {
    says: "fact",
    shows: "a fight won with stated ore in the pack: one short of each of two metals' prices raises nothing, a price's worth of one does; a card of that metal needs a harder one, and the same stone Pick costs more of the harder metal",
    play: () => {
      const won = (ore: CourseRun["ore"]): Fight => {
        const f = fight(["pick", ["mattock", 2]], { foes: [FRAIL], ore }).work("pick@1");
        expect([f.won, f.ore]).toEqual([true, ore]);
        return f;
      };
      const price = (metal: number): number => {
        for (let n = 1; ; n++) if (won({ [metal]: n }).mayRaise("pick")) return n;
      };
      const [soft, hard] = [price(2), price(3)];
      expect(hard).toBeGreaterThan(soft);
      expect(won({ 2: soft - 1, 3: hard - 1 }).mayRaise("pick")).toBe(false);
      const paid = won({ 2: soft }).raise("pick");
      expect([paid.tier("pick"), paid.ore[2]]).toEqual([2, 0]);
      // The bluesilver Mattock: no bluesilver raises it, and lake-iron does.
      expect(won({ 2: 99 }).mayRaise("mattock")).toBe(false);
      expect(won({ 3: hard }).raise("mattock").tier("mattock")).toBe(3);
    },
  },
  "dig-on-pays": {
    says: "fact",
    shows: "a fight won with no ore dug: each press puts in the pack the ore the button said, and he who then waits has the health it said; past the third it is gone",
    play: () => {
      const f = fight(["pick"], { foes: [FRAIL], ore: {} }).work("pick@1");
      const all = (): number => Object.values(f.ore ?? {}).reduce((a, n) => a + n, 0);
      let waits: number | null = null;
      for (let n = 0; n < 3; n++) {
        const [was, says] = [all(), f.digOnSays!];
        // The first says who comes, "(36 health)"; each after him, "76 health, not 36".
        expect([says.health[1] ?? null, says.ore > 0]).toEqual([waits, true]);
        expect(says.health[0]).toBeGreaterThan(waits ?? 0);
        waits = says.health[0]!;
        f.digOn();
        expect(all() - was).toBe(says.ore);
      }
      expect(f.digOnSays).toBeNull();
    },
  },
  "dig-at-an-event": {
    says: "fact",
    shows: "a well dug to its bottom: each block held the gold the page said, and the way out took the health it said; the digging and the climb together were a whole level of the act's count, and the first a later fight wakes comes heavier for it",
    play: () => {
      const [run] = atDigs("well", 1, 1);
      let s = run!;
      const from = digPage(s)!.noise;
      expect(from.then.hp).toBeGreaterThan(from.now.hp);
      let noise = 0;
      for (;;) {
        const page = digPage(s)!;
        const block = page.blocks.find((b) => b.swing !== null);
        if (block === undefined) break;
        const gold = s.run.gold;
        s = digStep(s, block.swing!.payload).state;
        noise += block.swing!.noise;
        if (block.holds?.k === "gold") expect(s.run.gold - gold).toBe(block.holds.n);
      }
      const end = digPage(s)!;
      expect(end.sleepers.every((x) => x.awake)).toBe(true);
      expect(end.out.noise + noise).toBeGreaterThanOrEqual(from.of);
      expect(digStep(s, end.out.payload).state.run.hp).toBe(s.run.hp - end.out.hp);
    },
  },
  "skip-pays": {
    says: "fact",
    shows: "a fight won with Wren hurt, and with her whole: Skip says no pay, and after it the health, the gold and the deck are what they were",
    play: () => {
      for (const hp of [HP - 40, HP]) {
        const f = fight(["pick"], { foes: [FRAIL], hp }).work("pick@1");
        const before = [f.hp, f.gold, f.deckSize];
        expect(f.skipSays).toBeNull();
        f.skip();
        expect([f.hp, f.gold, f.deckSize]).toEqual(before);
      }
    },
  },
  "shop-gives": {
    says: "fact",
    shows: "a common of level 3 pays for a common of the Trader's alone, which comes at level 3; a starting card pays for it with gold and never without; a keepsake, a card no fight gives and a card taken out each cost gold",
    play: () => {
      const s = atTrader(["hone", "staggered"], 999);
      const trades = (at: GameState, from: KindKey) => legalActions(game, at).flatMap(({ action: a }) => (a.t === "tradeCard" && at.run.deck[a.give]!.card === kindId(from) ? [a] : []));
      const rarity = (k: KindKey) => { const d = game.content.cards[kindId(k)]!; return d.type === "junk" ? null : d.rarity; };
      expect([rarity("wedge"), rarity("hone")]).toEqual(["common", "common"]);
      expect(rarity("staggered")).toBe("uncommon");
      expect(trades(s, "wedge").map((a) => a.card)).toEqual([kindId("hone")]);
      const got = after(s, trades(s, "wedge")[0]!);
      expect(cardsOf(got)).toEqual([...without(cardsOf(s), `${kindId("wedge")}@3`), `${kindId("hone")}@3`].sort());
      expect(got.run.gold).toBe(s.run.gold);
      expect(after(s, trades(s, "pick")[0]!).run.gold).toBeLessThan(s.run.gold);
      const poor = atTrader(["hone", "staggered"], 0);
      expect([trades(poor, "pick").length, trades(poor, "wedge").length]).toEqual([0, 1]);
      for (const t of ["buyRelic", "buyCard", "removeCard"] as const) {
        const one = legalActions(game, s).find((l) => l.action.t === t)!;
        expect([t, after(s, one.action).run.gold < s.run.gold]).toEqual([t, true]);
        expect(legalActions(game, poor).some((l) => l.action.t === t), t).toBe(false);
      }
    },
  },
  "lose-a-card": {
    says: "fact",
    shows: "a card traded leaves a deck of the same size with the Trader's in it; one taken out for gold, and one burned at a Rest, leave it a card smaller; asleep the night leaves every card",
    play: () => {
      const s = atTrader(["hone"], 999);
      const wedge = Object.values(s.run.deck).find((c) => c.card === kindId("wedge"))!;
      const less = without(cardsOf(s), `${wedge.card}@${wedge.tier}`);
      const on = (t: "tradeCard" | "removeCard") => legalActions(game, s).find(({ action: a }) => (a.t === "tradeCard" && t === a.t && a.give === wedge.uid) || (a.t === "removeCard" && t === a.t && a.card === wedge.uid))!.action;
      expect(cardsOf(after(s, on("tradeCard")))).toEqual([...less, `${kindId("hone")}@3`].sort());
      expect(cardsOf(after(s, on("removeCard")))).toEqual(less);
      const rest = atRest();
      const burn = legalActions(game, rest).find((l) => l.action.t === "mech" && l.action.payload.startsWith("burn:"))!;
      const burnt = Object.values(rest.run.deck).find((c) => burn.action.t === "mech" && burn.action.payload === `burn:${c.uid}`)!;
      expect(cardsOf(after(rest, burn.action))).toEqual(cardsOf(rest).filter((c) => c !== `${burnt.card}@${burnt.tier}`));
      expect(cardsOf(after(rest, { t: "offDuty", what: "rest" }))).toEqual(cardsOf(rest));
    },
  },
  "first-pair": {
    says: "fact",
    shows: "on five runs' first mornings each pair taken puts both its cards in the deck and in the first fight's first hand; one passed over puts neither in",
    play: () => {
      for (let n = 1; n <= 5; n++) {
        const s = newRun(game, { seed: seed(n), difficulty: "regular" });
        const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
        if (head?.choice !== "card") throw new Error("the run did not open on the first morning");
        for (const o of head.options) {
          const r = step(game, s, { t: "takeCard", card: o.card }, { events: false });
          if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("no first fight");
          const { run } = r.state;
          const deck = Object.values(run.deck).map((c) => c.card);
          const hand = r.state.screen.enc.piles.hand.map((h) => run.deck[h.uid]!.card);
          for (const card of [o.card, o.partner!.card]) expect([card, deck.includes(card), hand.includes(card)]).toEqual([card, true, true]);
          for (const other of head.options.filter((x) => x !== o)) expect(deck).not.toContain(other.card);
        }
      }
    },
  },
};

// ---- the questions, each held by its proof -----------------------------------------------------------------------------

const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("the questions a page answers, each answer played", () => {
  it("each question has one id and one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    expect([...ids].sort()).toEqual(Object.keys(PROOFS).sort());
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      proof.play();
    });
  }
});
