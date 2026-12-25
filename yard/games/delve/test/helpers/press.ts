// A row laid in a fight of the course's fixture, or of the pack, and Work pressed: the board is read as the Work leaves it and as
// Wren's next turn starts, and every press is held to what was shown before it: the Work's events, what the foes' hits take from
// Wren, what they are hit back for, and the Guard she keeps.

import { expect } from "vitest";
import type { CardUid, EncSim, Game, GameState } from "../../../../packages/core/src/index.ts";
import { endTurnPlan } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game as pack } from "../../content/index.ts";
import { foesTurn, forecastWork } from "../../mechanics/course/forecast.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { LIFT, digAt, magnitudeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { courseIn, edit, fixture, flat, raise, read, work } from "./course-fixture.ts";

export const TIERS = [0, 1, 2, 3, 4, 5] as const;
export const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
export const D = (tier: number): number => digAt(COURSE_TUNING, tier);
/** The Guard a stone Brace gives. */
export const BRACE = M(1) + 1;
/** What a raise gives the next card (tiers.ts `LIFT`). */
export const L = (tier: number): number => stepsAt(LIFT, tier);

/** A card on a block: its tier (stone when not given), and what a thing standing there holds. */
export type Put = readonly [KindKey, number, { readonly tier?: number; readonly health?: number; readonly n?: number }?];
export type Fight = { readonly on?: string; readonly standing?: readonly Put[]; readonly held?: readonly string[]; readonly game?: Game; readonly lit?: boolean; readonly before?: (es: EncSim, c: CourseState) => void };
export type Board = {
  /** As the Work leaves the fight, and as Wren's next turn starts. */
  readonly worked: GameState;
  readonly next: GameState;
  /** What the foes lost in the Work, front to back, and in their own turn. */
  readonly hurt: readonly number[];
  readonly back: readonly number[];
  /** Wren's Guard as the Work leaves it, and as her next turn starts. */
  readonly guard: number;
  readonly kept: number;
  /** The health she lost in the foes' turn. */
  readonly lost: number;
  /** The tiers a laid card fired at, by its place in the row. */
  readonly tiers: readonly (readonly number[])[];
  /** The health of the thing on a block as the Work leaves it, and as her next turn starts; null for an empty block. */
  readonly health: (at: number) => number | null;
  readonly then: (at: number) => number | null;
  /** The uids of the row, then of what stands, in the order given. */
  readonly uids: readonly CardUid[];
  readonly events: (ev: string) => number[];
};

/** The health each foe has. */
export const FOE_HP = 9000;

/**
 * A fight with a course of eight blocks, the row's cards in the hand, and what stands; five Braces are in the draw pile.
 * A fight with foes in the dark is lit, since no preview tells what a hidden move does.
 */
export function set(row: readonly Put[], f: Fight): { readonly s: GameState; readonly uids: readonly CardUid[] } {
  const g = f.game ?? fixture;
  const all = [...row, ...(f.standing ?? [])];
  const deck = [...all.map(([k, , x]) => ({ card: kindId(k), upgraded: (x?.tier ?? 1) > 0, tier: x?.tier ?? 1 })), ...Array.from({ length: 5 }, () => ({ card: kindId("brace"), upgraded: true, tier: 1 }))];
  const caseId = (f.on ?? (g === fixture ? "fx_tor" : fightId(1))) as ReturnType<typeof fightId>;
  const s0 = encounterState(g, { caseId, difficulty: "regular", soured: false, deck, relics: (f.held ?? []).map((k) => keepsakeId(k as never)) as never, flags: [], hp: 70 }, 1);
  const cards = (Object.keys(s0.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
  const uids = cards.slice(0, all.length);
  const s = edit(s0, (es, c) => {
    (c as { len: number }).len = 8;
    if (f.lit ?? g !== fixture) (c as { litAlways: boolean }).litAlways = true;
    for (const e of es.enc.enemies) e.hp = FOE_HP;
    const p = es.enc.piles;
    p.window = [];
    p.discard = [];
    p.exhausted = [];
    p.hand = uids.slice(0, row.length).map((uid) => ({ uid, paired: false }));
    p.unseen = cards.slice(row.length);
    for (const [i, [, at, x]] of (f.standing ?? []).entries()) raise(es, c, uids[row.length + i]!, at, { ...(x?.health === undefined ? {} : { health: x.health }), ...(x?.n === undefined ? {} : { n: x.n }) });
    f.before?.(es, c);
  }, g);
  return { s, uids };
}

/** Lays the row, reads what is shown, presses Work, lets the foes act, and holds the two to each other. */
export function press(row: readonly Put[], f: Fight = {}): Board {
  const g = f.game ?? fixture;
  const { s, uids } = set(row, f);
  return end(s, row.map(([, at], i) => `${uids[i]!}@${at}`).join(","), uids, g);
}

export function end(s: GameState, payload: string, uids: readonly CardUid[], g: Game = fixture): Board {
  const said = forecastWork(g, s, payload)!;
  const shown = flat(said.events);
  const plan = endTurnPlan(g, s, payload)!;
  const foes = foesTurn(g, s, payload, said.after);
  const { state: next, events } = work(s, payload, g);
  const all = flat(events);
  expect(all.slice(0, shown.length), "the forecast says what the Work does").toEqual(shown);
  const hp = (x: GameState): number[] => read(s, g).enc.enemies.map((e) => read(x, g).enc.enemies.find((y) => y.uid === e.uid)?.hp ?? 0);
  const [was, mid, then] = [hp(s), hp(said.after), hp(next)];
  const back = mid.map((n, i) => n - then[i]!);
  const lost = said.after.run.hp - next.run.hp;
  const kept = read(next, g).enc.player.block;
  // A foe that falls to the hit loses the health it had, however hard the hit.
  const told = read(s, g).enc.enemies.map((e, i) => Math.min(mid[i]!, [...foes.hits.map((h) => ({ foe: h.foe, n: h.amount })), ...foes.bites].filter((h) => h.foe === (e.uid as number)).reduce((a, h) => a + h.n, 0)));
  expect([plan.afterBlock, told, foes.guard], "what is shown of the foes' turn is what happens in it").toEqual([lost, back, kept]);
  // And of the walls they strike: the health left, and those that come back to the hand.
  const stood = (x: GameState, uid: number): number => courseIn(x, g).built.find((b) => b.uid === uid)?.health ?? 0;
  const raised = (x: GameState, uid: number): number => courseIn(x, g).raised?.[String(uid)] ?? 0;
  for (const b of courseIn(said.after, g).built) {
    const w = foes.walls.find((x) => x.uid === b.uid);
    expect([w?.health ?? b.health, w?.back ?? 0], "and of the walls").toEqual([stood(next, b.uid), raised(next, b.uid) - raised(said.after, b.uid)]);
  }
  const on = (x: GameState) => (at: number): number | null => courseIn(x, g).built.find((b) => b.at === at)?.health ?? null;
  return {
    worked: said.after, next, hurt: was.map((n, i) => n - mid[i]!), back, guard: read(said.after, g).enc.player.block, kept, lost,
    tiers: uids.map((uid) => shown.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === uid ? [e.n] : []))),
    health: on(said.after), then: on(next), uids,
    events: (ev) => all.flatMap((e) => (e.e === "mech" && e.ev === ev ? [e.n] : [])),
  };
}

/** `of` the board at each tier. */
export const by = <T,>(row: (tier: number) => Board, of: (b: Board) => T): T[] => TIERS.map((t) => of(row(t)));
/** `n` of each tier. */
export const each = (n: (tier: number) => number): number[] => TIERS.map(n);
export const rise = (c: number): number => (c * (c + 1)) / 2;
export const words = (key: KindKey, tier = 1, held: readonly string[] = []): string => cardText(pack, pack.content.cards[kindId(key)]!, tier, held.map((k) => keepsakeId(k as never)))!;
export const wall = (at: number, health = 100): Put => ["wall", at, { health }];
