/**
 * What the Active's boxes stand on: its own picture, down to the foot of the card and without the printed words. A small
 * printed picture grows until it reaches the boxes; what lies lower is the picture mirrored, drawn out and soft.
 */
import type { CSSProperties, ReactNode } from 'react';
import { pic } from '../../kit';
import type { Card } from './types';

/** Cards with their picture in a frame, and where across the card the Pokémon stands in it. On every other one it fills the card. */
const FRAMED: Record<string, number> = {
  'swsh9-41': 0.56, 'swsh10-46': 0.58, 'swsh12-68': 0.46, 'sv4-56': 0.47, 'sv4pt5-155': 0.5, 'sv4pt5-160': 0.52, 'sv6-14': 0.52, 'sv6-15': 0.52,
  'sv6-17': 0.56, 'sv6-44': 0.42, 'sv8pt5-21': 0.5, 'sv8pt5-42': 0.42, 'me1-31': 0.45, 'me1-48': 0.5, 'pgo-11': 0.44,
};
const TAGGED = new Set(['sv4-56', 'sv8pt5-42']); // Future or Ancient stands in the frame's corner
// All of these are parts of the card's width or height, as it is printed.
const FRAME = { left: 0.088, right: 0.912, top: 0.107, bottom: 0.468 };
const EDGE = 0.034, FOOT = 0.974;
const MOST = 1.75; // larger it is coarse, and the Pokémon does not fit into it
const MELTS = 0.07; // over so much of the height the picture goes over into what is drawn out of it

export interface Fit { framed: boolean; grown: number; middle: number; ends: number }

/** How large the picture is, which part of its width stands in the middle, and how far down it goes. */
export function fit(card: Pick<Card, 'art' | 'attacks' | 'ability'>): Fit {
  const attacks = card.attacks?.length ?? 0, power = card.ability ? 1 : 0;
  const middle = FRAMED[card.art?.split('/').pop() ?? ''];
  if (middle === undefined) return { framed: false, grown: 1, middle: 0.5, ends: power ? 0.53 : attacks > 1 ? 0.585 : 0.63 }; // there the words begin
  const boxes = FOOT - 0.06 - 0.172 * attacks - 0.1 * power - 0.018 * Math.max(0, attacks + power - 1);
  const grown = Math.min(MOST, Math.max((1 - 2 * EDGE) / (FRAME.right - FRAME.left), (boxes + MELTS - FRAME.top) / (FRAME.bottom - FRAME.top)));
  const half = (0.5 - EDGE) / grown;
  return { framed: true, grown, middle: Math.max(FRAME.left + half, Math.min(FRAME.right - half, middle)), ends: FRAME.top + grown * (FRAME.bottom - FRAME.top) };
}

const part = (n: number) => `${+(n * 100).toFixed(2)}%`;

/** `children` is the whole card, as it is printed. */
export function Ground({ card, children }: { card: Card; children: ReactNode }) {
  if (!card.art) return null;
  const { framed, grown, middle, ends } = fit(card);
  const turns = ends - MELTS, from = framed ? FRAME.top + (turns - FRAME.top) / grown : turns; // the line it is mirrored at: on the card, and in its picture
  const across = 0.5 - middle * grown, down = framed ? 1.4 * grown : 1.8;
  const at = (y: number, high: number): CSSProperties => ({ transform: `translate(${part(across)}, ${part(y)}) scale(${grown.toFixed(3)}, ${high.toFixed(3)})` });
  return (
    <span className="pk-foot" aria-hidden style={{ '--turns': part(turns), '--ends': part(ends) } as CSSProperties}>
      {framed && <span className="pk-grown" data-keeps={card.stage && card.stage !== 'Basic' ? 'stage' : TAGGED.has(card.art.split('/').pop()!) ? 'tag' : undefined}><i style={at(FRAME.top - FRAME.top * grown, grown)}>{children}</i></span>}
      <span className="pk-drawn"><b><i style={{ backgroundImage: `url("${pic(card.art, 80)}")`, ...at(turns + from * down, -down) }} /></b></span>
    </span>
  );
}
