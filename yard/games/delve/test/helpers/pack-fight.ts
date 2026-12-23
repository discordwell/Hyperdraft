// A fight in the pack's own game against foes a test writes (2026-12-22): each foe makes one move for ever, the whole
// deck is in the hand each turn, Work is pressed and the board is read, and the forecast shown before every press is held
// to say every event the Work then says.

import { expect } from "vitest";
import type { ActionDef, CaseDef, EncSim, EnemyDef, Game, GameState } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game as PACK } from "../../content/index.ts";
import { RISE, STATUS_ID } from "../../content/statuses.ts";
import { forecastWork } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import type { CourseCaseData, CourseFoeData, CourseState, Place, StatusWord } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { courseIn, deckOf, edit, flat, noneSleeps, read, work } from "./course-fixture.ts";

export type Foe = { readonly hp?: number; readonly hit?: number; readonly night?: boolean; /** Its hit reaches past walls. */ readonly reach?: true; readonly holds?: Partial<Record<StatusWord, number>> };
/** A card of the deck, at stone unless a tier is given. */
export type Card = KindKey | readonly [KindKey, number];
/** `game`: the pack with cards of a test's own. */
export type Setup = {
  readonly place?: Place;
  readonly foes?: readonly Foe[];
  readonly wave?: Foe;
  readonly seam?: CourseCaseData["seam"];
  readonly relics?: readonly string[];
  readonly game?: Game;
  /** One sleeps by the seam, as in the game; else no noise wakes anyone. */
  readonly sleeps?: true;
};

export const HP = 500;
const tierOf = (c: Card): number => (typeof c === "string" ? 1 : c[1]);
const keyOf = (c: Card): KindKey => (typeof c === "string" ? c : c[0]);

const foeDef = (f: Foe, i: number): EnemyDef => {
  const move: ActionDef = {
    id: actionId(`pf_${i}`), name: "Move", how: "bite",
    effect: [f.hit === undefined ? { op: "applyStatus", status: RISE, stacks: 1, target: { sel: "self" } } : { op: "attack", amount: f.hit, times: 1, ...(f.reach === true ? { flags: ["reach"] } : {}) }],
  };
  return {
    id: enemyId(`pf_${i}`), name: `Foe ${i + 1}`, acts: [1, 2, 3], role: "regular", hp: f.hp ?? 9999,
    pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [COURSE]: { night: f.night === true } satisfies CourseFoeData },
  };
};

/** A fight whose whole deck is in the hand each turn; a row is cards by their place in the deck, "0@3 1@1" (blocks from 0). */
export class Fight {
  readonly game: Game;
  private readonly deck: readonly Card[];
  s: GameState;
  /** What the last Work did, before the foes' turn. */
  after: GameState | null = null;
  told: ReturnType<typeof flat> = [];

  constructor(deck: readonly Card[], { place = "fell", foes = [{}, {}], wave, seam, relics = [], game: pack = PACK, sleeps }: Setup = {}) {
    this.deck = deck;
    const defs = [...foes, ...(wave === undefined ? [] : [wave])].map(foeDef);
    const base = pack.content.cases[fightId(1)] as CaseDef;
    const slot = (d: EnemyDef) => ({ enemy: d.id, cast: null, ownStep: null });
    const own: CaseDef = {
      ...base, id: caseId("lights_ore"), enemies: defs.slice(0, foes.length).map(slot),
      waves: wave === undefined ? [] : [{ enemies: [slot(defs[foes.length]!)], turn: 2 }],
      mech: { ...base.mech, [COURSE]: { place, ...(seam === undefined ? {} : { seam }) } },
    };
    this.game = { ...pack, content: { ...pack.content, enemies: { ...pack.content.enemies, ...Object.fromEntries(defs.map((d) => [d.id, d])) }, cases: { ...pack.content.cases, [own.id]: own } } };
    const s = encounterState(this.game, { caseId: own.id, difficulty: "regular", soured: false, deck: deck.map((c) => ({ card: kindId(keyOf(c)), upgraded: tierOf(c) > 0, tier: tierOf(c) })), relics: relics as never, flags: [], hp: HP }, 1);
    this.s = edit(s, (es) => {
      if (sleeps !== true) noneSleeps(es.enc);
      for (const [i, f] of foes.entries()) for (const [w, n] of Object.entries(f.holds ?? {})) (es.enc.enemies[i]!.statuses as Record<string, number>)[STATUS_ID[w as StatusWord]] = n;
    }, this.game);
  }

  /** The uid of the deck's card `i`. */
  uid(i: number): number {
    const same = this.deck.slice(0, i).filter((c) => keyOf(c) === keyOf(this.deck[i]!)).length;
    return deckOf(this.s, keyOf(this.deck[i]!))[same]!;
  }

  /** Changes the fight as it stands. */
  change(by: (c: CourseState, es: EncSim) => void): this {
    this.s = edit(this.s, (es, c) => by(c, es), this.game);
    return this;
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

export const fight = (deck: readonly Card[], setup?: Setup): Fight => new Fight(deck, setup);
