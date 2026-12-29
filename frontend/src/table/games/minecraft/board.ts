/** What `src/table/games/minecraft.py` says of a match, as far as the page draws it. */
import type { Board, Move, Who } from '../../types';

export const STUFFS = ['wood', 'stone', 'iron', 'redstone', 'diamond'] as const;
export type Stuff = (typeof STUFFS)[number];
export type Mats = Partial<Record<Stuff, number>>;
export type Kind = 'folk' | 'monster' | 'block' | 'building' | 'gear' | 'event' | 'player';

/** "2 stone, 1 iron". */
export const say = (mats: object) => Object.entries(mats).filter(([, k]) => k).map(([m, k]) => `${k} ${m}`).join(', ') || 'nothing';

export interface McCard {
  name: string;
  kind: Kind;
  /** In a hand, a grave or worn. */
  cost?: Mats;
  /** In the world. */
  side?: Who;
  attack?: number;
  health?: number;
  max_health?: number;
  lit?: boolean;
  tired?: boolean;
  came_this_turn?: boolean;
  frozen?: boolean;
  guards?: boolean;
  hidden?: boolean;
  inside?: boolean;
  /** Inside a base: what of that side it can strike there. Its player it can always strike. */
  beside?: string[];
  mines?: Mats | null;
  lane?: string | null;
  square?: number;
  slot?: string | null;
  /** Where a mob comes into play. */
  comes?: 'light' | 'dark' | 'light or dark';
  keywords: string[];
  says: string;
  text: string;
  /** What it says on a card of theirs, to you who read it (kit/sides.ts). */
  across?: string;
  [key: string]: unknown;
}

export interface Ground {
  depth: number;
  gives: Mats;
  gives_deeper: Mats | null;
  mined: boolean;
  /** It is this side's turn, and nobody is left who can mine it: the player has acted, and no worker can. */
  idle?: boolean;
  mobs: string[];
}

export interface LaneNow {
  name: string;
  lit: boolean;
  torch: boolean;
  you: Ground;
  foe: Ground;
}

/** A square of a base. Boards of 24 December 2026, before 06:00, have an id there. */
export type At = number | string;

export interface Side {
  id: string;
  health: number;
  max_health: number;
  oil: number;
  oil_limit: number;
  materials: Record<Stuff, number>;
  hand: string[];
  hand_size: number;
  library: number;
  graveyard: string[];
  gear: Record<'weapon' | 'armor' | 'tool', string | null>;
  strike: number;
  armor: number;
  acted: boolean;
  /** A lane's name, or "home". */
  stands: string;
  /** Out in a lane where they can be struck, past every wall: nobody guards them there. */
  open?: boolean;
  bed: string | null;
  /** The square of the monster in their base that keeps the Bed from waking them. */
  kept_awake_by?: At | null;
  /** What its strike at the other base meets first, by lane: the square of a piece, or null: the other player. `climbs`: of a mob that passes over blocks.
   * The steps of a match kept from before 24 December 2026 are without it. */
  meets?: Record<'walks' | 'climbs', (At | null)[]>;
  base: { piece: string | null; lit: boolean }[];
  crafts?: Record<string, Mats>;
  [key: string]: unknown;
}

export interface McBoard extends Board {
  active: Who;
  clock: { now: 'day' | 'night'; next: string; turns_until_next: number; coming: ('day' | 'night')[]; fog: boolean; fog_lifts_in: number; blood_moon: boolean; /** Monsters of whoever moves now act in the turn they come. */ rush?: boolean };
  lanes: LaneNow[];
  you: Side;
  foe: Side;
  asked: { seat: Who; by: string; source: string; options: string[] } | null;
  cards: Record<string, McCard>;
}

/** Whether whoever goes from one place of the board to another has fallen. */
export const dies = (from: string, to: string | null): boolean => /mobs|base|bed/.test(from) && (to === null || /graveyard/.test(to));
/** Who stands on that square of this base. */
export const standsAt = (side: Side, at: At | null | undefined): string | null => (typeof at === 'number' ? side.base[at].piece : at ?? null);
/** At 0 they wake in a Bed: one stands, and nothing there keeps them awake. */
export const wakes = (side: Side): boolean => side.bed !== null && side.kept_awake_by == null;
/** Who stands in this base and keeps its Bed from waking anybody, by name. */
export const keepsAwake = (side: Side, cards: McBoard['cards']): string | null => (side.bed === null || wakes(side) ? null : cards[standsAt(side, side.kept_awake_by) ?? '']?.name ?? null);
/** Your own strike as the server names it: down which lane, and whom. */
const HIT = /^hit:(\d):(.+)$/;
/** Whom this strike of yours meets who stands in another lane than the one you strike down: an Iron Golem guards all three. */
export function guardsFrom({ id }: Pick<Move, 'id'>, board: McBoard): string | null {
  const [, n = '', whom = ''] = HIT.exec(id) ?? [], lane = board.cards[whom]?.lane;
  return lane && lane !== board.lanes[Number(n)].name ? whom : null;
}
/** Such a strike is made where one goes for it: over their half of that lane, and on him himself from his own. Three sentences asked for the lane, and until then no number stood there
 * (29 December 2026). */
export function byLane(all: Move[], board: McBoard): Move[] {
  const from = new Map<Move, string>(all.flatMap((m) => (guardsFrom(m, board) ? [[m, `base${m.id[4]}`] as const] : []))), taken = new Set<string>(from.values());
  if (!from.size) return all;
  return all.flatMap((m) => {
    const placement = from.get(m);
    return placement ? [{ ...m, placement, targets: [] }] : m.why_not !== null && m.source === board.you.id && taken.has(m.placement ?? '') ? [] : [m];
  });
}
export const other = (who: Who): Who => (who === 'you' ? 'foe' : 'you');
export const MOBS = new Set<Kind>(['folk', 'monster']);

/** A torch has no numbers: one hit puts it out. */
export const bare = (card: McCard): boolean => card.name === 'Torch';

/** A card a preview may leave half said: only one with a name is drawn. */
export const known = (card: unknown): card is McCard => typeof (card as McCard | undefined)?.name === 'string';
/** Blows itself up as it strikes: from the contact on there is nothing left of it. */
export const blasts = (card: unknown): boolean => known(card) && (card.name === 'Creeper' || card.name === 'Hidden Creeper');

/** A torch flies so long from the hand that throws it to where it burns, ms at the common pace. */
export const TOSS_MS = 300;
/** A Bed breaks, and with it goes the second life: ms at the common pace. The blow is on its way to it, theirs and yours; the picture
 * of the contact; its pieces fly; and then the world stands still, for so long. In that stillness, so far into it, the heart cracks. */
export const BED_MS = { comes: { foe: 620, you: 480 }, met: 90, flies: 110, still: 500, cracks: 130 } as const;
/** Somebody wakes in the Bed: ms at the common pace. The world goes up close to it, they stand up out of it, it breaks under them, and they go
 * back out as the world does. */
export const WAKE_MS = { near: 320, breaks: 760, whole: 1700 } as const;
/** Somebody falls and does not wake: ms at the common pace. The blow is on its way to them, theirs and yours; the picture of the contact,
 * which alone has the colour of a wound; the world stands still with what it struck off in the air; and then they fall and lie there. */
export const LAST_MS = { comes: { foe: 620, you: 480 }, flies: 110, still: 420, falls: 880 } as const;
/** Whose Bed, and on which square it stands. */
export interface BedAt { who: Who; q: number }

/** How the largest come: out of the ground that breaks open, down out of the sky, or as a weight that falls. */
export type Coming = 'ground' | 'sky' | 'falls';
export const comingOf = (card: unknown): Coming | undefined => (
  !known(card) || !MOBS.has(card.kind) || (card.attack ?? 0) + (card.max_health ?? card.health ?? 0) < 10 ? undefined
    : card.keywords.includes('Flies') ? 'sky' : card.kind === 'monster' ? 'ground' : 'falls');
/** So long, ms at the common pace, until it stands there, has been seen close and has roared. What it does comes after that. */
export const COMING_MS: Record<Coming, number> = { ground: 1250, sky: 1100, falls: 760 };
