/** What the board shows in chalk: what the move under the pointer would do, and how the fight goes as it stands. */
import type { Preview } from '../../kit';
import { isUnsure, type Who } from '../../types';
import { struck } from './layout';
import type { Clankers, Robot } from './types';

export interface Foreseen {
  /** The number a robot's body goes to; 0 and it breaks. */
  body: ReadonlyMap<string, unknown>;
  power: ReadonlyMap<string, unknown>;
  /** Parts that come off. */
  lost: ReadonlySet<string>;
  shop: Partial<Record<Who, unknown>>;
  /** The attack as it would stand. */
  attack: Clankers['attack'];
  /** The other side has not said yet who stands in the way. */
  open: boolean;
}

const NOTHING: Foreseen = { body: new Map(), power: new Map(), lost: new Set(), shop: {}, attack: null, open: false };

const robotsOf = (board: Clankers): string[] => [...board.you.robots, ...board.foe.robots].filter((id) => typeof id === 'string');

export function foresee(board: Clankers, preview: Preview | null, happening: boolean): Foreseen {
  if (happening) return NOTHING;
  const then = (preview?.board as Clankers | undefined) ?? board;
  const body = new Map<string, unknown>(), power = new Map<string, unknown>(), lost = new Set<string>();
  const shop: Foreseen['shop'] = {};
  if (then !== board) {
    const still = new Set(robotsOf(then));
    for (const id of robotsOf(board)) {
      const was = board.cards[id] as Robot, is = then.cards[id] as Robot | undefined;
      if (!still.has(id) || !is || isUnsure(is)) {
        if (preview!.fate(id)?.kind === 'dies') {
          body.set(id, 0);
          was.parts.forEach((p) => lost.add(p));
        }
        continue;
      }
      if (is.body !== was.body) body.set(id, is.body);
      if (is.power !== was.power) power.set(id, is.power);
      if (Array.isArray(is.parts)) was.parts.forEach((p) => !is.parts.includes(p) && lost.add(p));
    }
    for (const who of ['you', 'foe'] as const) if (then[who].workshop !== board[who].workshop) shop[who] = then[who].workshop;
  }
  const attack = then.attack && !isUnsure(then.attack) ? then.attack : null;
  if (attack) {
    for (const lane of attack.lanes) {
      for (const [id, after, off] of [[lane.attacker, lane.attacker_body_after, lane.attacker_loses], [lane.blocker, lane.blocker_body_after, lane.blocker_loses]] as const) {
        if (!id || typeof after !== 'number') continue;
        if (after !== (board.cards[id] as Robot | undefined)?.body) body.set(id, after);
        off.forEach((p) => lost.add(p));
      }
    }
    const who = struck(attack);
    if (attack.workshop_after !== board[who].workshop) shop[who] = attack.workshop_after;
  }
  return { body, power, lost, shop, attack, open: attack?.by === 'you' && board.phase !== 'blocks' };
}
