/**
 * What letting a card go on one of your creatures does. Every card is food as well: a creature that is not in halves is only ever fed.
 * So is each of them by the card of a creature, in front and on the bench: that one is laid beside them, where a ring is free. (On the bench
 * it was laid wherever one did not hit the cups, 20 px of a finger's way, 2026-12-24.)
 * Where the card can also be played on it, or does something to it as it is played, the cups under it are where one feeds and the creature itself is
 * the other, whether or not one may still feed this turn. So the same drop never burns a card once and plays it the next time (a charm meant for the
 * creature in front was lost that way, 2026-12-24).
 * What aims at nobody, a charm or a place, is played on the wall. A vast creature takes up a quarter of that, and above its middle it is wall as well: it
 * ate the Red Tent, let go on the frame that its wing hung over, and a match was lost (2026-12-24). Let go on the middle of it, it is food: The Tangle was
 * laid instead (a new player, 2026-12-29). Any other whom the card does nothing to eats it, as it eats a
 * creature's card: Hold Fast, let go on Emberchick on the bench, was played and put Highsun to sleep (two of three new players, 2026-12-27).
 */
import { useState, type CSSProperties } from 'react';
import { Place, usePlay } from '../../kit';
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
  /** The creature itself, beside its cups, stands for playing it. */
  plays: boolean;
  /** What letting go now does: feeds it, plays the card, or nothing, for that half is shut. */
  doing: 'feed' | 'play' | 'shut' | null;
  /** Played, it does something to this one. */
  meant: boolean;
  /** The pointer has come to a half of it, or left it. */
  comes: (part: Part | null) => void;
}

export function useHalves(id: string, own: boolean): Halves {
  const play = usePlay<KinBoard>(), { hold, aim } = play, mouth = place(`mouth_${id}`);
  const [over, setOver] = useState<{ hold: unknown; part: Part } | null>(null);
  const held = own && !play.sent && hold?.picked.length === 0 ? hold.source : null;
  const goes = (to: string) => held !== null && play.table.moves.some((m) => m.source === held && m.placement === to);
  const card = held !== null && play.board.you.hand?.includes(held) ? play.card(held) : null;
  const eats = held !== null && play.open(mouth), full = !eats && goes('mouth'), food = eats || full;
  const takes = food && play.open(thing(id)), acts = !!card?.acts_on?.includes(id);
  const wall = food && goesOnTheWall(card) && play.open(TABLE) && (acts || (play.board.you.front === id && play.card(id)?.size === 'vast'));
  const plays = takes || wall;
  const part = over?.hold === hold ? over.part : null;
  const now = plays && (takes ? aim === thing(id) : aim === TABLE && part === 'body');
  const doing = play.ways ? null : aim === mouth ? 'feed' : now ? 'play' : full && plays && part === 'mouth' ? 'shut' : null;
  // Aimed at things, it finds the nearest of them, and a creature that is none of them does not stand in its way.
  return { eats, full: full && (plays || !hasThings(play.asked)), plays, doing, meant: takes || (wall && acts), comes: (to) => setOver(to && { hold, part: to }) };
}

/** What letting go of the card one carries does now, or what a second tap does with the one that was tapped. It stands at the card itself
 * (kindling.css), where one looks: the cups may be three hands below it. What is pointed with a line has its words at the creature. */
export function useLets(): 'feed' | 'play' | 'lay' | undefined {
  const { hold, aim, ways, points, card, table } = usePlay<KinBoard>(), source = hold?.source;
  if (!source || hold.picked.length || ways || points) return undefined;
  if (aim?.startsWith('place:mouth_')) return 'feed';
  if (aim === TABLE && goesOnTheWall(card(source))) return 'play';
  return table.moves.some((m) => m.kind === 'lay' && m.source === source && aim === place(m.placement!)) ? 'lay' : undefined;
}

/** Where one feeds it: all of it, or the lower half. It is bound at its lower end, so that a finger near the half above does not find it. */
export function Mouth({ id, halves: { eats, full, plays, comes }, whole, lower, stand }: {
  id: string;
  halves: Halves;
  /** How far up from its feet it reaches, how far down, and how wide it is. */
  whole: readonly [number, number, number];
  lower: readonly [number, number, number];
  /** On the table: so far up from its feet it is only so wide. */
  stand: readonly [number, number];
}) {
  const { bind, el } = usePlay();
  if (!eats && !full) return null;
  const [up, down, wide] = plays ? lower : whole, reach = { '--up': up, '--down': down, '--wide': wide } as CSSProperties;
  const [low, l, r] = [u(up - stand[0]), `calc(50% - ${u(stand[1] / 2)})`, `calc(50% + ${u(stand[1] / 2)})`];
  const over = { onPointerEnter: () => comes('mouth'), onPointerLeave: () => comes(null), style: wide > stand[1] ? { clipPath: `polygon(0 0, 100% 0, 100% ${low}, ${r} ${low}, ${r} 100%, ${l} 100%, ${l} ${low}, 0 ${low})` } : undefined };
  return eats
    ? <Place name={`mouth_${id}`} exact className="kin-mouth" style={reach}><span className="kin-part" {...over} /></Place>
    // The rules say once for all of them why nobody is fed: that is told at the one that is pointed at.
    : <div className="kin-mouth" style={reach}><span className="kin-part" data-place="mouth" data-meant="" {...over}
        onPointerEnter={() => { comes('mouth'); bind('place:mouth')(el(thing(id))); }} /></div>;
}
