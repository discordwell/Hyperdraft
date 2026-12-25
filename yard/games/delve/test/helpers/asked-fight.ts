// A fight for the proofs of the wiki's answers (test/questions/first.ts and against.ts): a deck small enough to be the whole
// hand, against foes of the pack or of the proof's own, each turn the game's real `step`.

import type { ActionDef, CardUid, CaseDef, CaseId, EnemyDef, EnemyState, EventBlock, FlagId, Game, GameEvent, GameState, Json, LogEntry, Op } from "../../../../packages/core/src/index.ts";
import { SCHEMA, actionId, caseId, contentHash, createLog, encSim, endTurnPlan, enemyId, gameForRun, initialRun, legalAction, newRun, observe, payloadsOf, relicId, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { IDS } from "../../content/act1/index.ts";
import type { FoeKey } from "../../content/foes.ts";
import { ENEMIES, foeId } from "../../content/foes.ts";
import { game as pack } from "../../content/index.ts";
import { RISE } from "../../content/statuses.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { CourseView } from "../../mechanics/course/words.ts";
import type { NoiseView } from "../../mechanics/noise/index.ts";
import type { CourseCaseData, CourseFoeData, CourseRun, CourseState, FoeSign, FoeState, HitFlag, Place } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { noneSleeps } from "./course-fixture.ts";

// ---- the foes ----------------------------------------------------------------------------------------------------------

/** A foe of these proofs' own: it hits for `hit` every turn, or with none gains a point of Rise, which strikes nobody. */
export type Own = { readonly hp?: number; readonly hit?: number; readonly times?: number; readonly flags?: readonly HitFlag[]; readonly night?: boolean; readonly snaps?: number };
/** A foe of the pack: as it is, or making the moves of `only` by turns. */
export type Packs = { readonly is: FoeKey; readonly only?: readonly string[]; readonly hp?: number };
export type Foe = Own | Packs;

export const IDLE: Own = {};
export const FRAIL: Own = { hp: 1 };
/** The pack's own foe, by its key. */
export const packFoe = (key: FoeKey): EnemyDef => ENEMIES.find((e) => e.id === foeId(key))!;

function defOf(f: Foe, i: number): EnemyDef {
  if ("is" in f) {
    const def = packFoe(f.is), hp = f.hp === undefined ? {} : { hp: f.hp };
    if (f.only === undefined) return { ...def, ...hp };
    const order = f.only.map((name) => def.pattern.actions.find((a) => a.name === name)!.id) as [ActionDef["id"], ...ActionDef["id"][]];
    return { ...def, ...hp, pattern: { ...def.pattern, opener: [], then: { kind: "cycle", order } } };
  }
  const does: Op = f.hit === undefined ? { op: "applyStatus", status: RISE, stacks: 1, target: { sel: "self" } } : { op: "attack", amount: f.hit, times: f.times ?? 1, ...(f.flags === undefined ? {} : { flags: f.flags }) };
  const move: ActionDef = { id: actionId(`asked_${i}`), name: "Move", effect: [does], how: "bite" };
  const course: CourseFoeData = { night: f.night === true, ...(f.snaps === undefined ? {} : { snaps: f.snaps }) };
  return { id: enemyId(`asked_${i}`), name: `Foe ${i + 1}`, acts: [1, 2, 3], role: "regular", hp: f.hp ?? 9000, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [COURSE]: course } };
}

// ---- a fight -----------------------------------------------------------------------------------------------------------

export type Card = KindKey | readonly [KindKey, number];
export type Setup = {
  readonly foes?: readonly Foe[];
  /** A fight of the pack in place of the foes: its own foes, waves, place and seam. */
  readonly room?: CaseId;
  /** Every foe has 1 health, so that one hit fells it. */
  readonly weak?: true;
  readonly wave?: { readonly foes: readonly Foe[]; readonly turn?: number };
  readonly place?: Place;
  readonly seam?: CourseCaseData["seam"];
  readonly hp?: number;
  readonly seed?: number;
  readonly relics?: readonly string[];
  /** What the keepers of the acts gave her (content/kit.ts). */
  readonly flags?: readonly FlagId[];
  readonly hard?: true;
  /** The deal the run is under, by its id (deals/). */
  readonly deal?: string;
  readonly act?: 1 | 2 | 3;
  readonly tier?: "elite" | "boss";
  /** What the run holds of the modules' as the fight opens. */
  readonly run?: Readonly<Record<string, Json>>;
  /** Nobody sleeps by the seam. */
  readonly alone?: true;
};

export const HP = 70;
const ACT_OF: Readonly<Record<Place, 1 | 2 | 3>> = { fell: 1, salt: 2, hall: 3 };
export const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** A fight under way: a deck small enough to be the whole hand each turn, each card called by its kind ("pick", a second "pick2"). */
export class Fight {
  readonly game: Game;
  s: GameState;
  /** The last action's log. */
  said: readonly EventBlock[] = [];

  constructor(deck: readonly Card[], o: Setup = {}) {
    const from = o.deal === undefined ? pack : gameForRun(pack, newRun(pack, { seed: seed(1), difficulty: "hard", tuning: `deal-${o.deal}` }).run);
    const place = o.place ?? "fell", act = o.act ?? ACT_OF[place];
    const base = from.content.cases[o.room ?? IDS.wolves] as CaseDef;
    const defs = [...(o.foes ?? [IDLE]), ...(o.wave?.foes ?? [])].map(defOf);
    const slot = (d: EnemyDef) => ({ enemy: d.id, cast: null, ownStep: null });
    const first = (o.foes ?? [IDLE]).length;
    const own: CaseDef =
      o.room !== undefined
        ? base
        : {
            ...base,
            id: caseId("asked"),
            act,
            tier: o.tier ?? "normal",
            enemies: defs.slice(0, first).map(slot),
            waves: o.wave === undefined ? [] : [{ enemies: defs.slice(first).map(slot) as never, turn: o.wave.turn ?? null }],
            mech: { ...base.mech, [COURSE]: { place, ...(o.seam === undefined ? {} : { seam: o.seam }) } },
          };
    const map = from.content.map!;
    // It stands where the pack's cold open does, on every path, so it pays the ore dug in it and no more.
    const open = { ...map.kinds["open"]!, does: { does: "fight", tier: "normal", cases: [own.id] } } as const;
    const enemies = { ...from.content.enemies, ...(o.room === undefined ? Object.fromEntries(defs.map((d) => [d.id, d])) : {}) };
    this.game = {
      ...from,
      content: {
        ...from.content,
        ...(o.room === undefined ? { map: { ...map, kinds: { ...map.kinds, open } }, cases: { ...from.content.cases, [own.id]: own } } : {}),
        enemies: o.weak === true ? Object.fromEntries(Object.entries<EnemyDef>(enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) : enemies,
      },
    };
    const cards = deck.map((c) => (typeof c === "string" ? ([c, 1] as const) : c));
    const run = initialRun(this.game, { seed: seed(o.seed ?? 1), difficulty: o.hard === true ? "hard" : "regular", forced: {}, deck: cards.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 1, tier })), relics: (o.relics ?? []).map((r) => relicId(`delve_${r}`)), flags: o.flags ?? [], hp: o.hp ?? HP, gold: 0 });
    run.act = own.act;
    if ((o.hp ?? 0) > run.maxHp) run.maxHp = o.hp!;
    run.hp = o.hp ?? HP;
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
  /** Why the course does not take a row, or null. */
  problem(payload: string): string | null {
    return payloadsOf(this.game).problem(encSim({ game: this.game, state: this.s, log: createLog(false) }), payload);
  }
  /** As much of the hand as fits, in this order from block 1; a null leaves a block empty. */
  most(order: readonly (number | null)[] = this.enc.piles.hand.map((h) => h.uid)): string {
    const { len } = this.state, held = new Set<number>(this.enc.piles.hand.map((h) => h.uid));
    let row = "", at = 0;
    for (const uid of order) {
      if (uid === null) at++;
      for (let b = at; uid !== null && held.has(uid) && b < len; b++) {
        const next = `${row}${row === "" ? "" : ","}${uid}@${b}`;
        if (this.problem(next) !== null) continue;
        [row, at] = [next, b + 1];
        held.delete(uid);
      }
    }
    return row;
  }
  /** Presses Work on a row the course takes, without the list of every other that `act` reads. */
  press(payload: string): this {
    const r = step(this.game, this.s, { t: "endTurn", payload }, { events: true });
    if (!r.ok) throw new Error(`${payload} was refused: ${r.rejected.reason}`);
    [this.s, this.said] = [r.state, r.events];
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
  /** What foes did to her things in the last action, by the sign's kind. */
  signs(kind: FoeSign["kind"]): FoeSign[] {
    return this.told.flatMap((e) => {
      const sign = e.e === "mech" && e.by === COURSE && e.ev === "sign" ? (e.about?.own as unknown as FoeSign | undefined) : undefined;
      return sign?.kind === kind ? [sign] : [];
    });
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
  get foes(): EnemyState[] {
    return this.enc.enemies;
  }
  /** The kinds in the room, front first. */
  get line(): string[] {
    return this.foes.map((e) => e.enemy.replace(/^delve_/, ""));
  }
  foe(key: string): EnemyState {
    const e = this.foes.find((x) => x.enemy === `delve_${key}`);
    if (e === undefined) throw new Error(`no ${key} stands here`);
    return e;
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
  /** The course's own state, to set a fight up with. */
  get state(): CourseState {
    return this.enc.mech![COURSE] as unknown as CourseState;
  }
  get noise(): NoiseView {
    return this.screen.mech![NOISE] as unknown as NoiseView;
  }
  /** What stands on a block, counted from 1. */
  on(block: number) {
    return this.course.blocks[block - 1]!.stands;
  }
  /** The names of the cards in her hand. */
  get hand(): string[] {
    return this.enc.piles.hand.map((h) => this.s.run.deck[h.uid]!.card.replace(/^delve_/, ""));
  }
  /** The names of the cards in her discard pile. */
  get discard(): string[] {
    return this.enc.piles.discard.map((u) => this.s.run.deck[u]!.card.replace(/^delve_/, ""));
  }
  /** What a foe's own rule keeps of it (mechanics/course/foes). */
  own(e: EnemyState): FoeState {
    return this.state.foes![e.uid]!;
  }
  /** Every foe loses this turn's move. */
  still(): this {
    for (const e of this.foes) e.intent = null;
    return this;
  }
  /** Every hit her cards and things landed on a foe in the last action, by the foe's uid, in order. */
  get hits(): [foe: number, n: number][] {
    return this.told.flatMap((e): [number, number][] => (e.e === "hit" && e.target.unit === "enemy" ? [[e.target.uid as number, e.amount]] : []));
  }
  /** The hits foes made on her in the last action. */
  get struck(): number {
    return this.told.filter((e) => e.e === "hit" && e.target.unit === "player").length;
  }
  /** What one turn of this row costs her. */
  costs(row = ""): number {
    const was = this.hp;
    return was - this.work(row).hp;
  }
  /** The move a foe shows for this turn, by its name; null in the dark. */
  next(i = 0): string | null {
    return this.screen.enemies[i]?.intent?.name ?? null;
  }
  get ore(): Readonly<Record<string, number>> {
    return ((this.s.run.mech?.[COURSE] as unknown as CourseRun | undefined)?.ore ?? {}) as Readonly<Record<string, number>>;
  }
  get oreAll(): number {
    return Object.values(this.ore).reduce((a, n) => a + n, 0);
  }
  /** What the plate shows of her health when her next turn starts, with the row laid. */
  plan(row = "") {
    return endTurnPlan(this.game, this.s, this.payload(row));
  }
}

export const fight = (deck: readonly Card[], o?: Setup): Fight => new Fight(deck, o);
/** The health Wren loses in one turn of `row`. */
export const lost = (row: string, deck: readonly Card[], o: Setup = {}): number => fight(deck, o).costs(row);
