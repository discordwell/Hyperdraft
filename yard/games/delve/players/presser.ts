// The presser (2026-12-23): a simple player to hold the strongest test player beside, a turn at a time. In a fight it
// asks for the row that leaves the turn's end best by pressing it, on samples that hide what a player cannot see, and
// looks no further than that end. Outside the row it plays nothing: whoever calls it answers those screens (doors.ts:
// the strongest player). It was read at the doors of `presser-doors.json` and `five-doors.json`; `better-turns.json`
// holds those where it lost least beside that player, with the turn the two part on.

import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { step } from "../../../packages/core/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS } from "../mechanics/course/kinds.ts";
import type { CourseState } from "../mechanics/types.ts";

/** A row: each card's uid and its first block. */
export type Row = readonly (readonly [uid: number, at: number])[];

type Fight = GameState & { readonly screen: Extract<GameState["screen"], { readonly screen: "encounter" }> };
export const inFight = (s: GameState): s is Fight => s.screen.screen === "encounter";

const courseIn = (s: Fight): CourseState => (s.screen.enc.mech as unknown as { readonly course: CourseState }).course;
const kindOf = (s: GameState, uid: number): string => String((s.run.deck as unknown as Record<number, { readonly card: string }>)[uid]?.card).replace("delve_", "");
const widthOf = (s: GameState, uid: number): number => (KINDS[kindOf(s, uid) as KindKey] as { readonly width: number } | undefined)?.width ?? 1;
const foesHealth = (s: Fight): number => s.screen.enc.enemies.reduce((n, e) => n + e.hp, 0);
/** The ore this fight has won so far, and the ore in the pack. */
const oreWon = (c: CourseState): number => c.dug + c.loose + (c.extra ?? 0) - (c.burnt ?? 0);
const oreHeld = (s: GameState): number => Object.values((s.run.mech as unknown as { readonly course: { readonly ore: Readonly<Record<string, number>> } }).course.ore).reduce((a, b) => a + b, 0);

/** The turn's end as an action writes it. */
export const payloadOf = (row: Row): string => [...row].sort((a, b) => a[1] - b[1]).map(([uid, at]) => `${uid}@${at}`).join(",");

/** `s` once the turn has ended with `row` laid, or null where the row is refused. */
function pressed(game: Game, s: GameState, row: Row): GameState | null {
  const r = step(game, s, { t: "endTurn", payload: payloadOf(row) }, { events: false });
  return r.ok ? r.state : null;
}

/** What a turn's end is worth: a fight won above all, then the foes' health and number, hers, and the ore. */
export function worthOf(s: Fight, end: GameState | null): number {
  if (end === null) return -Infinity;
  if (end.run.hp <= 0 || end.screen.screen === "over") return -1e6;
  if (!inFight(end)) return 1e5 + 3 * end.run.hp + 2 * (oreHeld(end) - oreHeld(s));
  const now = courseIn(s), then = courseIn(end);
  return -foesHealth(end) - 12 * end.screen.enc.enemies.length + 4 * (end.run.hp - s.run.hp) + 2 * (oreWon(then) - oreWon(now)) + 1.5 * ((then.beyond ?? 0) - (now.beyond ?? 0));
}

/** The best row one change at a time from `start`: a card taken out, put in or moved, what it covers taken out with it. */
function climb(game: Game, s: Fight, start: Row, on: readonly Fight[]): { readonly row: Row; readonly worth: number } {
  const mean = (row: Row): number => on.reduce((n, x) => n + worthOf(x, pressed(game, x, row)), 0) / on.length;
  const hand = s.screen.enc.piles.hand.map((h) => h.uid as unknown as number).filter((uid) => kindOf(s, uid) !== "rubble");
  const len = courseIn(s).len;
  let row = start;
  let worth = mean(row);
  for (let turn = 0; turn < 9; turn++) {
    let best: Row | null = null;
    for (const uid of hand) {
      const rest = row.filter(([x]) => x !== uid);
      const tries: Row[] = rest.length < row.length ? [rest] : [];
      for (let at = 0; at + widthOf(s, uid) <= len; at++) tries.push([...rest.filter(([x, a]) => !(a < at + widthOf(s, uid) && at < a + widthOf(s, x))), [uid, at]]);
      for (const x of tries) {
        const w = mean(x);
        if (w > worth + 1e-6) [best, worth] = [x, w];
      }
    }
    if (best === null) break;
    row = best;
  }
  return { row, worth };
}

/** The presser's row: the better of two climbs, from the empty row and from `from` (another player's row), on `samples` honest samples. */
export function pressRow(game: Game, s: Fight, from: Row = [], samples = 3): Row {
  const model = publicModel(game, s);
  const on = Array.from({ length: samples }, (_, k) => model.sample(k + 1)).filter(inFight);
  const [a, b] = [climb(game, s, from, on), climb(game, s, [], on)];
  return b.worth > a.worth ? b.row : a.row;
}
