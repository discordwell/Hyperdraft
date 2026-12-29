/** SCP's board as the server sends it (`src/table/games/scp.py`). */
import type { Board, Move } from '../../types';

export type Who = 'you' | 'foe';
export type SideName = 'guards' | 'thieves';
export type DoorKind = 'wall' | 'shot' | 'alarm';

/** A card this seat knows. A hidden one is only `{ hidden: true, side }`. */
export type Card = {
  name: string;
  kind: 'monster' | 'door' | 'post' | 'order' | 'trap' | 'crew' | 'gear' | 'job' | 'boss';
  side: SideName;
  text: string;
  /** The same on a card of the other side, for whoever reads it from here: who is meant is named. */
  across?: string;
  art: string;
  /** Of a door: what closing it takes now, whatever is printed on it. */
  cost: number;
  printed?: number;
  /** Who makes it cheaper or dearer than printed. */
  cost_by?: string[];
  need?: number;
  worth?: number;
  /** Of a card that burned and is hidden again: it went back to the hand by itself. */
  returns?: boolean;
  /** Of a monster in its cell: what it counts now for the guards, and for the thieves: a Colony counts more for whoever has one. */
  gets?: [number, number];
  /** Of a monster in its cell: whoever finds it now does not get it. */
  escapes?: 'slips' | 'stays' | null;
  /** Of a monster in its cell: what it takes from the thieves who carry it out now. */
  burns?: number;
  money?: number;
  door?: DoorKind;
  strength?: number;
  bite?: number;
  breaks?: DoorKind[];
  power?: number;
  used?: boolean;
  laid?: boolean;
  nights?: number;
  /** The thieves have seen it. */
  known?: boolean;
  can_lock?: boolean;
  shut?: boolean;
  /** Nobody walks on through it. */
  holds?: boolean;
  /** The cheapest price for this crew to break it; null: nobody can. */
  break_for?: number | null;
  /** The thieves cannot break it now, and somebody or something of theirs gets them past it. */
  past?: true;
  hidden?: boolean;
} & Record<string, unknown>;

export type SideState = {
  side: SideName;
  score: number;
  target: number;
  money: number;
  actions: number;
  actions_each: number;
  /** While the other side is at it: what the next turn begins with, as things stand. */
  actions_next?: number;
  boss: string;
  hand: string[];
  hand_size: number;
  hand_limit: number;
  library: number;
  graveyard: string[];
  won: string[];
  table: string[];
} & Record<string, unknown>;

export interface Cell {
  place: string;
  corridor: string;
  heat: number;
  doors: string[];
  card: string | null;
  changed?: boolean;
  /** The most a lie here can burn now, and what each lie it could be would take: your own or one you have seen, else every trap still unseen. */
  lie_burns?: number;
  lies?: Lie[];
  lies_by?: LieBy[];
  takes?: Takes;
  /** The same with what the closed doors do on the way that the thieves can only walk through, if there are any. */
  way?: Takes;
}

/** The least and the most that opening a place can take from the thieves, over every card that may lie there: a monster can take some too. */
export interface Takes {
  burns: [number, number];
  money: [number, number];
}

/** Whose doing it is that a lie takes something else than one card and one for each heat: so many cards more or less, or money for each card it saves. */
export interface LieBy {
  name: string;
  cards?: number;
  pays?: number;
}

/** A lie a curtain may hide. Without a name: any other card that is no monster. */
export interface Lie {
  /** What else it takes from the thieves as they stand: one of the crew, or the actions they have left. */
  also?: 'crew' | 'match' | null;
  name?: string;
  art?: string;
  text?: string;
  across?: string;
  left: number;
  burns: number;
  money: number;
}

export interface Run {
  place: string;
  office: boolean;
  /** The guards can close no more doors this time (The Broken Curfew). */
  dark?: boolean;
  /** They came in by a card that lets no lie burn anything (The Counterfeit Oracle). 29: "0-2" stood there all the same, for the monsters, and a player took it for a fault. */
  called?: boolean;
  /** What turning back here and now brings the thieves, money (The Quiet Motorcade). */
  back?: number;
  at: number;
  met: number;
  path: string[];
  /** The doors still to come after the one they stand at. Not `path` from `at` on: a wrecked one is no longer in it. */
  ahead?: string[];
  purse: number;
  no_way_back: boolean;
  door: string | null;
  heat: number;
  lie_burns: number;
  lies?: Lie[];
  lies_by?: LieBy[];
  takes?: Takes;
  /** Before a closed door one can walk through: what opening the place can take once that is done, and the cards the thieves have left then. */
  on?: { takes: Takes; hand: number; heat: number } | null;
  /** The guards are asked whether they close the door: who breaks it for the least once it is closed, and for how much. Nobody: both null. */
  closed?: { by: string | null; for: number | null } | null;
}

/** The guards' cards the thieves have not seen, wherever they lie: how many, and the monsters among them. In a preview it may be unsure. */
export interface Unseen {
  cards: number;
  monsters: Suspect[];
}
export interface Suspect {
  name: string;
  art: string;
  text?: string;
  across?: string;
  need: number;
  worth: number;
  left: number;
  /** What it takes from the thieves as they carry it out. */
  burns?: number;
  money?: number;
}

export interface Scp extends Board {
  last_turn: number;
  /** So many cards must go before your turn is over. */
  drops?: number;
  active: Who;
  you: SideState;
  foe: SideState;
  /** `maybe`: what the thieves have seen in there and lost sight of, for the guards have laid a card since. */
  office: Cell & { open_to_run: boolean; maybe?: { name: string; art: string }[] };
  cells: Cell[];
  unseen: Unseen;
  /** To thieves whose turn it is: the most cards the guards can burn in their own next turn, and with which of the cards not seen yet. */
  night?: { burns: number; by: string[] } | null;
  run: Run | null;
  /** `left`: how many times it asks from here on, when it asks you. */
  question: { who: Who; kind: string; card: string; cards: string[]; left?: number | null } | null;
  cards: Record<string, Card>;
}

export const known = (c: Card | undefined): c is Card => c !== undefined && !c.hidden && c.name !== undefined;
export const sideOf = (board: Scp, side: SideName): Who => (board.you.side === side ? 'you' : 'foe');
/** The office is place 0, the cells are 1 to 4. */
export const placesOf = (board: Scp): Cell[] => [board.office, ...board.cells];
export const placeNumber = (place: string): number => Number(place.split('/')[1]);
export const placeName = (n: number): string => (n === 0 ? 'The office' : `Cell ${n}`);
/** The number a move's label ends in: what breaking, closing or walking on costs. */
export const priceIn = (label: string): number | null => {
  const at = /: (\d+)/.exec(label);
  return at ? Number(at[1]) : null;
};

/** The break-in the other side is about to make, or in: once the curtain is open, or they have turned back, the rest of its step is told without it.
 *  A card can send them in too (The Counterfeit Oracle; 2026-12-28: the corridor came so late behind it that the frame asked first, on a plate of its own). */
export function breaksIn({ coming, beats, board }: { coming: { kind: string | null; placement: string | null; beats?: readonly object[] } | null; beats: readonly { kind: string }[]; board: Pick<Scp, 'run'> }): string | null {
  const told = (...kinds: string[]) => beats.some((b) => kinds.includes(b.kind));
  const sends = coming?.kind === 'run' || coming?.beats?.some((b) => (b as { what?: string }).what === 'run');
  return coming && sends && !told('reveal') && (board.run !== null || !told('run', 'open', 'back')) ? coming.placement : null;
}

/** The place a move is about: its own, or the one whose door it points at. */
export const cellOf = (board: Scp, { placement, targets }: Pick<Move, 'placement' | 'targets'>): string | null =>
  placement ?? placesOf(board).find(({ doors }) => doors.some((d) => targets.includes(d)))?.place ?? null;

/** The place a point is over, and the move a match, a lamp or one of the crew makes there. */
const placeUnder = (under: Element | null) => under?.closest<HTMLElement>('[data-place]')?.dataset.place?.replace(/^door\//, 'cell/');
/** Why a match or a lamp does nothing there: the second one carried to the office went back into its box without a word (2026-12-29). */
export const refusedUnder = (moves: readonly Move[], under: Element | null): { why: string; place: string } | null => {
  const place = placeUnder(under), why = place && moves.find((m) => m.source === null && m.kind === 'run' && m.placement === place && m.why_not !== null)?.why_not;
  return place && why ? { why, place: `place:${place}` } : null;
};
export function moveAt(moves: readonly Move[], under: Element | null): Move | null {
  const own = under?.closest<HTMLElement>('[data-move]')?.dataset.move;
  if (own) return moves.find((m) => m.id === own && m.why_not === null) ?? null;
  const place = placeUnder(under);
  const there = place ? moves.filter((m) => m.source === null && m.placement?.replace(/^heat\//, 'cell/') === place && m.why_not === null && !m.targets.length) : [];
  return there.find((m) => m.kind === 'heat') ?? there[0] ?? null; // a lamp is heat, also where the lock is ready
}
