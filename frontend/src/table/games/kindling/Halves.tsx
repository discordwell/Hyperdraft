/**
 * What letting a card go on one of your creatures does. On its body and on its cups every card is food, in front, on the bench and at every size, whether or not
 * one may still feed this turn: the same drop never burns a card once and plays it the next time.
 * What a card does TO one of yours (or as it is played, to whoever stands there) is found at the seal that hangs over its head while the card is held: a small
 * picture of that card in a golden rim, with a skull on it where the creature would fall. Before, the body stood for playing where a card could be played on it:
 * a charm was burnt that way and Hold Fast played (December 24 and 27), and Bad Bargain, let go on the middle of Moonwing to feed it, felled it: three of
 * three new players took one for the other, and it lost one of them the match (2026-12-29).
 * What aims at nobody is played on the wall. One of the vast hides a part of that, and is food as all are; the frame of the place hangs before it.
 * The card of a creature is laid beside them, where a ring is free.
 */
import { useState, type CSSProperties } from 'react';
import { Painting, Place, Skull, usePlay } from '../../kit';
import { TABLE, hasThings, place, thing } from '../../kit/acting';
import { u } from './layout';
import type { Card, KinBoard } from './types';

type Part = 'body' | 'mouth';

/** What is let go over the wall, and not on the board's own things: it aims at nobody. */
export const goesOnTheWall = (card: Card | null | undefined): boolean => card?.kind === 'charm' || card?.kind === 'place';

export interface Halves {
  /** What is held can be fed to it. */
  eats: boolean;
  /** What is held is food, and nobody may feed any more this turn. */
  full: boolean;
  /** Its seal hangs there: what is held is played on it, or does something to it as it is played on the wall. */
  seal: 'here' | 'wall' | null;
  /** What letting go now does: feeds it, plays the card, or nothing, for nobody may feed any more. */
  doing: 'feed' | 'play' | 'shut' | null;
  /** The pointer has come to it, or left it. */
  comes: (part: Part | null) => void;
}

export function useHalves(id: string, own: boolean): Halves {
  const play = usePlay<KinBoard>(), { hold, aim } = play, mouth = place(`mouth_${id}`), on = place(`on_${id}`);
  const [over, setOver] = useState<{ hold: unknown; part: Part } | null>(null);
  const held = own && !play.sent && hold?.picked.length === 0 ? hold.source : null;
  const card = held !== null && play.board.you.hand?.includes(held) ? play.card(held) : null;
  const eats = held !== null && play.open(mouth), full = !eats && held !== null && play.table.moves.some((m) => m.source === held && m.placement === 'mouth');
  const wall = !!card?.acts_on?.includes(id) && goesOnTheWall(card) && play.open(TABLE), here = held !== null && play.open(on);
  const part = over?.hold === hold ? over.part : null;
  const doing = play.ways ? null : aim === mouth ? 'feed' : (here && aim === on) || (wall && aim === TABLE) ? 'play' : full && part === 'mouth' ? 'shut' : null;
  // Aimed at things, it finds the nearest of them, and a creature that is none of them does not stand in its way.
  return { eats, full: full && (here || wall || !hasThings(play.asked)), seal: here ? 'here' : wall ? 'wall' : null, doing, comes: (to) => setOver(to && { hold, part: to }) };
}

/** What letting go of the card one carries does now, or what a second tap does with the one that was tapped. It stands at the card itself
 * (kindling.css), where one looks: the cups may be three hands below it. What is pointed with a line has its words at the creature. */
export function useLets(): 'feed' | 'play' | 'lay' | undefined {
  const { hold, aim, ways, points, card, table } = usePlay<KinBoard>(), source = hold?.source;
  if (!source || hold.picked.length || ways || points) return undefined;
  if (aim?.startsWith('place:mouth_')) return 'feed';
  if (aim?.startsWith('place:on_') && card(source)?.kind === 'charm') return 'play';
  if (aim === TABLE && goesOnTheWall(card(source))) return 'play';
  return table.moves.some((m) => m.kind === 'lay' && m.source === source && aim === place(m.placement!)) ? 'lay' : undefined;
}

/** Where one feeds it: all of it. It is bound at its lower end, so that a finger near its seal does not find it. */
export function Mouth({ id, halves: { eats, full, comes }, whole, shape, stand }: {
  id: string;
  halves: Halves;
  /** How far up from its feet it reaches, how far down, and how wide it is. */
  whole: readonly [number, number, number];
  /** One of the vast: only where its figure is, for past that is the wall. */
  shape?: string;
  /** On the table: so far up from its feet it is only so wide. */
  stand: readonly [number, number];
}) {
  const { bind, el } = usePlay();
  if (!eats && !full) return null;
  const [up, down, wide] = whole, reach = { '--up': up, '--down': down, '--wide': wide } as CSSProperties;
  const [low, l, r] = [u(up - stand[0]), `calc(50% - ${u(stand[1] / 2)})`, `calc(50% + ${u(stand[1] / 2)})`];
  const clipPath = shape ?? (wide > stand[1] ? `polygon(0 0, 100% 0, 100% ${low}, ${r} ${low}, ${r} 100%, ${l} 100%, ${l} ${low}, 0 ${low})` : undefined);
  const over = { onPointerEnter: () => comes('mouth'), onPointerLeave: () => comes(null), style: clipPath ? { clipPath } : undefined };
  return eats
    ? <Place name={`mouth_${id}`} exact className="kin-mouth" style={reach}><span className="kin-part" {...over} /></Place>
    // The rules say once for all of them why nobody is fed: that is told at the one that is pointed at.
    : <div className="kin-mouth" style={reach}><span className="kin-part" data-place="mouth" data-meant="" {...over}
        onPointerEnter={() => { comes('mouth'); bind('place:mouth')(el(thing(id))); }} /></div>;
}

/** Where what is held is played on this one: the card itself, small, in a golden rim. One that would fell it has a skull, and the candles that go. */
export function Seal({ id, at, size, out }: { id: string; at: 'here' | 'wall'; size: string; out: number }) {
  const { hold, card, aim } = usePlay<KinBoard>(), held = card(hold?.source ?? ''), fells = !!held?.fells_own || !!held?.swallows;
  const own = <>
    <i className="kin-seal-face">{held && <Painting art={held.art} width={120} />}</i>
    {fells && <b className="kin-seal-cost"><Skull />{held?.fells_own ? `−${out}` : null}{held?.fells_own && <i className="kin-seal-candle" />}</b>}
    <span className="kin-verb" data-on={aim === place(`on_${id}`) || at === 'wall' && aim === TABLE ? '' : undefined}>{held?.swallows ? 'Swallow' : 'Play'}</span>
  </>;
  const more = { className: 'kin-seal', style: { '--s': size } as CSSProperties, 'data-fells': fells ? '' : undefined };
  return at === 'here' ? <Place name={`on_${id}`} exact asks {...more}>{own}</Place> : <span {...more} data-wall="">{own}</span>;
}
