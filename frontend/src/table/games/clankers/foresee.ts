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
  /** Under which condition a workshop goes to its number, where somebody else decides it. */
  if: Partial<Record<Who, string>>;
}

const NOTHING: Foreseen = { body: new Map(), power: new Map(), lost: new Set(), shop: {}, attack: null, if: {} };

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
  // Whoever is sent cannot stand in the way afterwards: what that lets in is seen while they are sent, and at the end of the turn.
  const back = attack?.by === 'you' ? then.you.workshop_if_they_all_strike_back : preview?.move.kind === 'end' ? board.you.workshop_if_they_all_strike_back : null;
  const conditions: Foreseen['if'] = attack?.by === 'you' && board.phase !== 'blocks' ? { foe: 'if nobody blocks' } : {};
  if (typeof back === 'number' && back < board.you.workshop && shop.you === undefined) {
    shop.you = back;
    conditions.you = 'if they all hit back';
  }
  return { body, power, lost, shop, attack, if: conditions };
}
