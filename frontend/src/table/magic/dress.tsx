/**
 * What a match of Magic is dressed in. The board (`board.tsx`) says what lies where, what touching it does and what a fight
 * will come to; a dress says what the ground, a land, a life total and the one across the table look like. The rest of its
 * look is a stylesheet of its own under `.mx[data-dress=<name>]`, over the plain one in `magic.css`.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import type { FaceProps } from '../module';
import type { Who } from '../types';
import { Painting } from '../kit';
import { ground } from './mana';
import { drawn, type Card, type Colour, type MagicBoard } from './shape';

export interface LandProps {
  card: Card | undefined;
  colour: Colour | null;
  /** The how-manieth of its kind it is, from 0. */
  nth: number;
  tapped: boolean;
  /** What is held would tap it. */
  pays: boolean;
}

export interface Dress {
  name: string;
  /** Under everything. `colours`: those of a side's deck, as far as they are known. */
  Ground: ComponentType<{ board: MagicBoard; colours: Record<Who, Colour[]> }>;
  Land: ComponentType<LandProps>;
  /** What a card looks like that lies open: in the hand, on the stack, in a question. Without it: the printed one. */
  Face?: ComponentType<FaceProps<Card>>;
  /** Where a side's lands will lie, while there are fewer than this many. */
  Empty?: ComponentType<{ lands: number }>;
  /** `now`: the number; `after`: what the fight on the table leaves of it. */
  /** `broken`: there is none left, and what took it has been felt. */
  Life: ComponentType<{ who: Who; now: ReactNode; after: ReactNode; broken: boolean }>;
  /** What a newcomer is told on the cloth. `asked`: whether to keep the first hand, just now. */
  Tells?: ComponentType<{ asked: boolean }>;
  /** Who sits across the table, or beside you. */
  Portrait?: ComponentType<{ who: Who; name: string; deck: string; waits: boolean }>;
}

const SLICES = 7; // pieces of a painting before it begins again

/** Two mats in the colours of the decks; the lands are the landscape at the back of each. */
export const plain: Dress = {
  name: 'plain',
  Ground: ({ colours }) => <>{(['foe', 'you'] as const).map((who) => <div key={who} className="mx-mat" data-who={who} style={ground(colours[who])} />)}</>,
  Land: ({ card, colour, nth }) => <span className="mx-slice" data-land={colour ?? undefined} style={{ '--k': nth % SLICES } as CSSProperties}>{card && <Painting art={drawn(card.art)} width={620} />}</span>,
  Life: ({ now, after }) => <>{now}{after}</>,
};
