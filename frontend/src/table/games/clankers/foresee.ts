/** What the board shows in chalk: what the move under the pointer would do, and how the fight goes as it stands. */
import type { Preview } from '../../kit';
import { isUnsure, type Who } from '../../types';
import type { Ahead } from './does';
import { fades } from './fades';
import { struck } from './layout';
import type { Attack, Clankers, Robot } from './types';

export interface Foreseen {
  /** The number a robot's body goes to; 0 and it breaks. */
  body: ReadonlyMap<string, unknown>;
  /** What its power goes to; in an attack, with what it hits. */
  power: ReadonlyMap<string, unknown>;
  /** What is left of a part that is hit and stays on. */
  part: ReadonlyMap<string, number>;
  /** Parts that come off. */
  lost: ReadonlySet<string>;
  /** Parts that leave their robot whole: a drone that climbs down, a gun that is moved to another one. */
  goes: ReadonlySet<string>;
  /** What is left of a workshop; of one that is lost, below nothing, by how much. */
  shop: Partial<Record<Who, unknown>>;
  /** What is left in the machines that run dry. */
  water: ReadonlyMap<string, number>;
  /** The attack as it would stand. */
  attack: Clankers['attack'];
  /** When a workshop goes to its number, or under which condition, where that is not the move itself. */
  if: Partial<Record<Who, Ahead>>;
}

const robotsOf = (board: Clankers): string[] => [...board.you.robots, ...board.foe.robots].filter((id) => typeof id === 'string');

/** What they could strike back with is told only from here down, about a third of a workshop: a "≤28" stood at one's own while one attacked, and five new players
 * took it for what the attack costs (2026-12-29). A card of theirs because of which nobody can tell is always named. */
const DANGER = 14;

/** Once it is over nothing lies ahead, however the last fight stood when somebody gave up in it. */
export const NOTHING: Foreseen = { body: new Map(), power: new Map(), part: new Map(), lost: new Set(), goes: new Set(), shop: {}, water: new Map(), attack: null, if: {} };

/** A match begun before 23 December 2026 may stand on a board that does not say it. */
const atTheEnd = (attack: Attack): number => attack.workshop_at_the_end_of_the_turn ?? attack.workshop_after;

export function foresee(board: Clankers, preview: Preview | null): Foreseen {
  const then = (preview?.board as Clankers | undefined) ?? board;
  const body = new Map<string, unknown>(), power = new Map<string, unknown>(), part = new Map<string, number>(), lost = new Set<string>(), goes = new Set<string>();
  const shop: Foreseen['shop'] = {};
  if (then !== board) {
    const still = new Set(robotsOf(then)), whole = new Set([...still].flatMap((id) => [id, ...(then.cards[id] as Robot | undefined)?.parts ?? []]));
    for (const id of robotsOf(board)) {
      const was = board.cards[id] as Robot, is = then.cards[id] as Robot | undefined;
      if (!still.has(id) || !is || isUnsure(is)) {
        // One that climbs onto another is still a card, its part; and so is a drone that breaks where it stood alone, but it lies in the yard.
        if ((then.yard.includes(id) && !board.yard.includes(id)) || (!is && preview!.fate(id)?.kind === 'dies')) {
          body.set(id, 0);
          was.parts.forEach((p) => lost.add(p));
        }
        continue;
      }
      if (is.body !== was.body) body.set(id, is.body);
      if (is.power !== was.power && !(preview!.move.kind === 'end' && fades(board, then, id, 'power'))) power.set(id, is.power); // that a bonus runs out with the turn is no news
      if (Array.isArray(is.parts)) {
        for (const p of was.parts) {
          const left = then.cards[p]?.body;
          if (!is.parts.includes(p)) (whole.has(p) ? goes : lost).add(p); // a cracked shield stood over a drone that only climbed down (2026-12-29)
          else if (typeof left === 'number' && left < (board.cards[p]?.body ?? 0)) part.set(p, left);
        }
      }
    }
    for (const who of ['you', 'foe'] as const) if (then[who].workshop !== board[who].workshop) shop[who] = then[who].workshop || (then[who].workshop_below ?? 0);
  }
  const attack = then.attack && !isUnsure(then.attack) ? then.attack : null;
  if (attack) {
    for (const lane of attack.lanes) {
      for (const [id, after, off, hits] of [[lane.attacker, lane.attacker_body_after, lane.attacker_loses, lane.attacker_hits_for], [lane.blocker, lane.blocker_body_after, lane.blocker_loses, lane.blocker_hits_for]] as const) {
        if (!id || typeof after !== 'number') continue;
        if (typeof hits === 'number') {
          if (hits === (board.cards[id] as Robot | undefined)?.power) power.delete(id);
          else power.set(id, hits);
        }
        if (after !== (board.cards[id] as Robot | undefined)?.body) body.set(id, after);
        off.forEach((p) => lost.add(p));
      }
      for (const [p, left] of Object.entries(lane.parts_after ?? {})) part.set(p, left);
    }
    // Their attack is followed by the end of their turn, and what fires then is certain as well: one number for both.
    const who = struck(attack), left = who === 'you' ? atTheEnd(attack) : attack.workshop_after;
    if (left !== board[who].workshop) shop[who] = left;
  }
  // Whoever is sent cannot stand in the way afterwards: what that lets in is seen while they are sent, and at the end of the turn.
  const back = attack?.by === 'you' ? then.you.workshop_if_they_all_strike_back : preview?.move.kind === 'end' ? board.you.workshop_if_they_all_strike_back : null;
  const conditions: Foreseen['if'] = attack?.by === 'you' && board.phase !== 'blocks' ? { foe: 'open' }
    : attack?.by === 'foe' && atTheEnd(attack) !== attack.workshop_after ? { you: 'end' } : {};
  if (typeof back === 'number' && shop.you === undefined) {
    // What they build next turn is in no number. Beside a card that lets it attack at once a 5 stood there, and the match was lost (a critic, 2026-12-24).
    if (back > 0 && typeof board.foe.new_robots_attack_at_once_by === 'string') [shop.you, conditions.you] = [{ unsure: true }, 'dash'];
    else if (back <= DANGER && back < board.you.workshop) [shop.you, conditions.you] = [back, 'back'];
  }
  // Three parts came off, and nothing said beforehand whether that takes anything off the workshop of who attacked (a new player, 2026-12-28).
  if (attack && shop[attack.by] === undefined && typeof attack.own_workshop_after === 'number' && attack.own_workshop_after !== board[attack.by].workshop) shop[attack.by] = attack.own_workshop_after;
  return { body, power, part, lost, goes, shop, water: new Map(Object.entries(attack?.water_after ?? {})), attack, if: conditions };
}
