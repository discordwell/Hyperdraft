// Reading and setting up a fight of the game by its state: what the fights of foe-fight.ts and asked-fight.ts, the wiki's
// proofs and the pages' tests share.

import type { CardUid, EncSim, EventBlock, Game, GameEvent, GameState, Json, LogEntry } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, step, toExhausted } from "../../../../packages/core/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { NoiseFight } from "../../mechanics/noise/index.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";

/** The state's fight as a sim, with the log off. */
export const read = (s: GameState, game: Game = pack): EncSim => encSim({ game, state: s, log: createLog(false) });

/** The course's state in the state's fight. */
export const courseIn = (s: GameState, game: Game = pack): CourseState => read(s, game).enc.mech![COURSE] as unknown as CourseState;

/** A copy of the state, changed. */
export function edit(s: GameState, change: (es: EncSim, c: CourseState) => void, game: Game = pack): GameState {
  const c = cloneState(s);
  const es = read(c, game);
  change(es, es.enc.mech![COURSE] as unknown as CourseState);
  return c;
}

/** Ends the turn on a payload: the step's state and events. Throws when the payload is not legal. */
export function work(s: GameState, payload: string, game: Game = pack): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, `endTurn:${payload}`);
  if (l === null) throw new Error(`endTurn:${payload} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`endTurn:${payload} was refused`);
  return { state: r.state, events: r.events };
}

export const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/**
 * Nobody sleeps by the seam: who did came up and fell before the first Work. So a test of a card or a foe digs as loud as it
 * likes, and nothing steps in front of the foes it stands up.
 */
export function noneSleeps(enc: { readonly mech?: Readonly<Record<string, Json>> }): void {
  const noise = enc.mech?.[NOISE] as unknown as NoiseFight | undefined;
  if (noise !== undefined) noise.came = [{ uid: 9999, level: 1 }];
}

/** Stands a card of the deck on the course at block `at`, as the Work builds one. A Temper has stood the Work that built it. */
export function raise(es: EncSim, c: CourseState, uid: CardUid, at: number, extra: { readonly health?: number; readonly flat?: boolean; readonly n?: number; readonly width?: number } = {}): void {
  const inst = es.run.deck[uid]!;
  toExhausted(es, uid);
  c.built.push({ uid, card: inst.card, tier: inst.tier, at, width: extra.width ?? 1, health: extra.health ?? 0, flat: extra.flat ?? false, n: extra.n ?? 0, ...(inst.card === kindId("temper") ? { stood: 1 } : {}) });
  c.built.sort((a, b) => a.at - b.at);
}
