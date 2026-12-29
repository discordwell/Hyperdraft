/** A Magic board as the server gives it: the shape is written down at the top of `src/table/games/mtg.py`. */
import type { Lay } from './lay';
import { isUnsure, type Board, type Step, type Who } from '../types';

export type Colour = 'W' | 'U' | 'B' | 'R' | 'G';
export const COLOURS: readonly Colour[] = ['W', 'U', 'B', 'R', 'G'];

export interface Card {
  name: string;
  line: string;
  text: string;
  types: string[];
  /** To cast it now; `printed` when that differs. */
  cost?: string;
  printed?: string;
  value?: number;
  colors?: Colour[];
  rarity?: string;
  art: string;
  face: string;
  artist?: string;
  /** Printed before 2003: its picture cannot be read, and says it in other words than the rules do now. */
  old?: boolean;
  token?: boolean;
  /** Lay in the first hand from outside the deck: taken from somebody who was beaten. */
  prize?: boolean;
  power?: number;
  toughness?: number;
  base?: [number, number];
  damage?: number;
  counters?: Record<string, number>;
  keywords?: string[];
  /** What the other side pays more to aim at it: "2 life", "{4}". */
  ward?: string;
  tapped?: boolean;
  sick?: boolean;
  /** Of a Class, or how many doors of a room are open: 2 or more. */
  level?: number;
  /** The card's own name, where it goes by the names of its open doors. */
  room?: string;
  /** What it is attached to. */
  on?: string;
  /** Cards it keeps in exile, or counts there. */
  held?: string[];
  /** In exile: who holds it there for as long as they stand, by name; or the step it waits for to come back ("end"). */
  held_by?: string;
  returns?: string;
  /** You may play it for nothing, until this turn ends. */
  free?: boolean;
  /** Borrowed: until this turn ends ("end"), or for as long as the card of that name is on the table. */
  lent?: string;
  modes?: string[];
  /** In your hand: what else it can be cast for than its cost. */
  also?: { how: 'warp' | 'adventure' | 'door' | 'spree'; cost: string; name?: string }[];
  /** What it was cast for by its warp: it leaves at end of turn, and may be cast from exile later. */
  warped?: string;
  /** What can be done with it besides; a move finds its own by place in this list, or by `id` ("use:evoke"). */
  uses?: { id?: string; label: string; cost: string; tap: boolean }[];
  [key: string]: unknown;
}

export interface Side {
  id: string;
  life: number;
  hand: string[];
  hand_size: number;
  library: number;
  top: string[];
  creatures: string[];
  lands: string[];
  others: string[];
  graveyard: string[];
  exile: string[];
  /** Exiled face down: nobody may look at them. */
  exile_face_down?: number;
  mana: { total: number } & Partial<Record<Colour, number>>;
  /** Made and not spent yet. */
  pool?: Partial<Record<Colour | 'C', number>>;
  land_drop: boolean;
  /** So many cards the end of this turn takes out of the hand. */
  throws?: number;
  /** 0 for none, 4 at most. */
  speed?: number;
  [key: string]: unknown;
}

export interface Lane {
  attacker: string;
  at: string;
  blockers: string[];
  dies: boolean;
  kills: string[];
  /** null: not told (`Combat.result`), and nothing was before it (`lastTold`). */
  through: number | null;
  /** An open choice on the way decides: up to this much gets through. */
  most?: number;
  /** Of this lane's, who may fall, as such a choice goes. */
  maybe?: string[];
  /** Somebody could still block it. */
  open?: boolean;
  /** It attacks you, and none of yours that stand ready can block it. */
  past?: boolean;
  /** It has struck: nothing more gets through. Sent of a first strike, and set by the page as each blow lands. */
  struck?: boolean;
  /** While a move is weighed: who takes the attacker's place (a ninja). The page's own, never sent. */
  instead?: string;
}

export interface Combat {
  by: Who;
  stage: 'placing' | 'attacked' | 'blocked' | 'done';
  lanes: Lane[];
  /** null while the other side chooses something of its own in the middle of it: that is not told, and so neither is how it ends.
   * `between`: a life that is still open, from the least it can come to to the most, as they block and as the choices on
   * the way go. `comes`: who stands there after it and does not now. Who `dies`, and who `maybe` does, may stand beside the fight.
   * `answers`: what the other side has on the table and can still use; the numbers hold if it does not. */
  result: { answers?: string[]; you: number; foe: number; dies: string[]; maybe?: string[]; between?: Partial<Record<Who, [number, number]>>; comes?: { name: string; art: string; by: Who; n: number }[] } | null;
  could: { blocker: string; attacker: string; blocker_dies: boolean; attacker_dies: boolean }[];
}

export interface Item {
  id: string;
  card: string | null;
  name: string;
  by: Who;
  kind: 'spell' | 'ability' | 'trigger';
  text: string;
  targets: string[];
  x: number | null;
  /** Its painting, where its card is not on the board (what a card left to happen later). */
  art?: string;
}

export interface MagicBoard extends Board {
  active: Who;
  step: string;
  you: Side;
  foe: Side;
  stack: Item[];
  combat: Combat | null;
  ask: { kind: string; prompt: string; source: string | null; about?: string; /** Looked at with the options, and not to be had. */ seen?: string[]; options: { id: string; label: string; card?: string }[]; picked: string[]; least?: number; most?: number; lay?: Lay } | null;
  stops: { hold: boolean; you: string[]; foe: string[] } | null;
  cards: Record<string, Card>;
}

/** The fight that stands in the middle of the table. Once the blows are done everybody stands in the rows again. */
export const fightOf = (board: MagicBoard | undefined): Combat | null => (board?.combat && board.combat.stage !== 'done' && board.combat.lanes.length ? board.combat : null);
/** The fight on the screen at `step`. Where how it ends is not told, what was told of it last stands until it is told again: no number on
 * the table shows what never was (the critic, 2026-12-24: 7, 0, 8, 0, 9 on an attacker for whom she gave up three others). */
export function lastTold(now: Combat | null, steps: readonly Step<MagicBoard>[], step: number): Combat | null {
  if (!now || now.result) return now;
  for (let i = Math.min(step, steps.length - 1); i >= 0; i--) {
    const { board } = steps[i], was = fightOf(board);
    if (!was || was.by !== now.by || board.turn !== steps[step].board.turn) break;
    if (!was.result) continue;
    return { ...was, stage: now.stage, lanes: now.lanes.map((l) => {
      const then = was.lanes.find((o) => o.attacker === l.attacker && l.blockers.every((b) => o.blockers.includes(b)));
      return then ? { ...then, ...l, dies: then.dies, kills: then.kills, through: then.through } : { ...l, through: null };
    }) };
  }
  return { ...now, lanes: now.lanes.map((l) => ({ ...l, through: null })) };
}
/** The fight as it is drawn while a move is weighed: as the move would leave it. An attacker taken back goes home; one that
 * the move takes out of a fight already under way stays in its place, where what becomes of it is seen. */
export function weighed(now: Combat | null, then: Combat | null): Combat | null {
  if (!then || then.stage === 'done' || (!then.lanes.length && now?.stage !== 'placing')) return now;
  if (!now || now.stage === 'placing') return then;
  const after = new Map(then.lanes.map((l) => [l.attacker, l]));
  const fresh = then.lanes.filter((l) => !now.lanes.some((o) => o.attacker === l.attacker));
  const lanes = now.lanes.map((l): Lane => {
    const heir = after.has(l.attacker) ? undefined : fresh.shift(); // in the same lane, so that nothing slides away from under the pointer
    const next = after.get(l.attacker) ?? (heir ? { ...heir, attacker: l.attacker, instead: heir.attacker, dies: false }
      : { attacker: l.attacker, at: l.at, blockers: [], dies: false, kills: [], through: 0 });
    return now.stage === 'attacked' ? next : { ...next, blockers: [...new Set([...l.blockers, ...next.blockers])] };
  });
  return { ...then, lanes: [...lanes, ...fresh] };
}
/** Printed across: it is held up lying, and its words are told under it (a player, 2026-12-28, read them with the head turned). */
export const isRoom = (card: Card): boolean => /\bRoom\b/.test(card.line ?? '');
export const has = (card: Card | undefined, type: string): boolean => !!card?.types?.includes(type);
/** It is your turn, and this came in it: it cannot attack before the next. Whoever is in the fight already, or tapped, has no use for that. */
export const waits = (board: MagicBoard, id: string): boolean => !!board.cards[id]?.sick && !board.cards[id].tapped && !board.combat?.lanes.some((l) => l.attacker === id) && board.active === 'you' && [...board.you.creatures, ...board.you.others].includes(id);
/** A creature of yours that the move weighed now taps, for mana or for its own ability, and that is then no more use in a fight: not one sent into it. */
export const spent = (now: MagicBoard, then: MagicBoard | undefined, id: string): boolean => !!then && now.you.creatures.includes(id) && !now.cards[id]?.tapped && !!then.cards[id]?.tapped && !then.combat?.lanes.some((l) => l.attacker === id || l.blockers.includes(id));
export const SPENT = 'Tapped for this. It cannot attack or block until your next turn.';
/** The picture's address under `/api/pic/`, which can be had at a width. */
export const drawn = (address: string): string => decodeURIComponent(address.replace(/^\/api\/pic\//, ''));
/** Of a row at home, who is drawn there while a move is weighed. Whoever is out in the fight, or would come to be, is drawn
 * out there; whoever stands out there now and would come home is only a ghost here: let go on it, and home it goes. */
export function athome<T extends { id: string; ghost: boolean }>(row: T[], now: Combat | null, then: Combat | null): T[] {
  const those = (c: Combat | null) => new Set((c?.lanes ?? []).flatMap((l) => [l.attacker, ...(l.instead ? [l.instead] : []), ...l.blockers]));
  const out = those(now), will = those(then);
  return row.filter((c) => !(will.has(c.id) && (out.has(c.id) || c.ghost))).map((c) => ({ ...c, ghost: c.ghost || out.has(c.id) }));
}

/** What is known of a value: whatever something hidden decides is left out of it. */
export const sure = <T,>(value: T): T => (Array.isArray(value) ? value.filter((v) => !isUnsure(v)).map(sure) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).filter(([, v]) => !isUnsure(v)).map(([k, v]) => [k, sure(v)])) : value) as T;

/** A card as it stands now, and one that a move would bring as it will stand then: what its numbers count is counted for that.
 * What a hidden card decides is missing from it (Jadelight Ranger, who explores, has no strength yet). */
export const cardAt = ({ card, preview }: { card: (id: string) => Card | undefined; preview: { board: Board } | null }, id: string, comes: boolean): Card | undefined => {
  const then = comes ? (preview?.board as MagicBoard | undefined)?.cards[id] : undefined;
  return typeof then?.name === 'string' ? sure(then) : card(id);
};

/** What lies in exile. */
export const outOfIt = (down = 0): string => `Out of the match, unless a card brings it back.${down ? ` ${down === 1 ? 'One lies' : `${down} lie`} face down: nobody knows which.` : ''}`;
/** What a graveyard is. */
export const buriedIn = (who: 'you' | 'foe'): string => (who === 'you' ? 'Your spells lie here once they are used, and your creatures once they die.' : 'Their spells lie here once they are used, and their creatures once they die.');
