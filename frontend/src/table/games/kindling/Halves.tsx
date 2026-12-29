/**
 * What letting a card go on one of your creatures does. On its body and on its cups a card is food, in front, on the bench and at every size.
 * What a card does TO one of yours (or as it is played, to whoever stands there) is found at the seal that hangs over its head while the card is held: a small
 * picture of that card in a golden rim, with a skull on it where the creature would fall. Before, the body stood for playing where a card could be played on it:
 * a charm was burnt that way and Hold Fast played (December 24 and 27), and Bad Bargain, let go on the middle of Moonwing to feed it, felled it: three of
 * three new players took one for the other, and it lost one of them the match (2026-12-29).
 * A card that is food for this one and does something to this one does neither when it is let go on its body: two seals ask which is meant (`Both`; decided by the
 * coordinator, 29 December 2026, after Sudden Spring and Prism, meant for one's own creature, had been burnt by two new players in two rounds). Once nobody
 * may feed any more this turn nothing is left to ask and it is played there, unless it would fell that very one.
 * What aims at nobody is played on the wall. One of the vast hides a part of that: on its body it is food as all are, and its wings are the wall for such a
 * card (Call the Pack, let go in the middle of the table, was burnt by the tip of a wing, 2026-12-29). The frame of the place hangs before it.
 * The card of a creature is laid beside them, where a ring is free.
 */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Painting, Place, Skull, Thing, usePlay } from '../../kit';
import { TABLE, hasThings, place, thing, type Question } from '../../kit/acting';
import { u } from './layout';
import { Cup } from './signs';
import type { Move } from '../../types';
import type { Card, KinBoard } from './types';

type Part = 'body' | 'mouth';

/** What is let go over the wall, and not on the board's own things: it aims at nobody. */
export const goesOnTheWall = (card: Card | null | undefined): boolean => card?.kind === 'charm' || card?.kind === 'place';

/** Which of your own this move does something to: there hangs a seal for it. */
export function sealsOf(m: Move, { you, cards }: KinBoard): string[] {
  const mine = (id: string) => id === you.front || you.bench.includes(id), [first, second, ...more] = m.targets, card = cards[m.source ?? ''];
  if (m.kind !== 'play' || m.why_not !== null) return [];
  if (first === undefined) return goesOnTheWall(card) ? (card?.acts_on ?? []).filter(mine) : [];
  return mine(first) ? [first] : second !== undefined && !more.length && mine(second) ? [second] : [];
}

export interface Halves {
  /** What is held can be fed to it. */
  eats: boolean;
  /** Letting it go on the body does something: feeds it, plays the card on it, or asks which. */
  takes: boolean;
  /** What is held is food, and nobody may feed any more this turn. */
  full: boolean;
  /** Its seal hangs there: what is held is played on it, or does something to it as it is played on the wall. */
  seal: 'here' | 'wall' | null;
  /** What letting go now does: feeds it, plays the card, or nothing, for nobody may feed any more. */
  doing: 'feed' | 'play' | 'shut' | 'asks' | null;
  /** What is held is food for it and does something to it: let go on it, it is asked which is meant. */
  both: boolean;
  /** What is held would be played on the wall. */
  wall: boolean;
  /** The pointer has come to it, or left it. */
  comes: (part: Part | null) => void;
}

export function useHalves(id: string, own: boolean): Halves {
  const play = usePlay<KinBoard>(), { hold, aim } = play, mouth = place(`mouth_${id}`), on = place(`on_${id}`);
  const [over, setOver] = useState<{ hold: unknown; part: Part } | null>(null);
  const held = own && !play.sent && hold?.picked.length === 0 ? hold.source : null;
  const card = held !== null && play.board.you.hand?.includes(held) ? play.card(held) : null;
  const at = held !== null && play.open(mouth) ? play.asked.spots.get(mouth) : undefined, eats = !!at?.some((m) => m.kind === 'feed'), plays = !!at?.some((m) => m.kind === 'play'), full = !at && held !== null && play.table.moves.some((m) => m.source === held && m.placement === 'mouth');
  const wall = !!card?.acts_on?.includes(id) && goesOnTheWall(card) && play.open(TABLE), here = held !== null && play.open(on);
  const part = over?.hold === hold ? over.part : null;
  const both = eats && plays;
  const doing = play.ways ? null : aim === mouth ? (both ? 'asks' : plays ? 'play' : 'feed') : (here && aim === on) || (wall && aim === TABLE) ? 'play' : full && part === 'mouth' ? 'shut' : null;
  // Aimed at things, it finds the nearest of them, and a creature that is none of them does not stand in its way.
  return { eats, takes: !!at, both, wall: goesOnTheWall(card) && play.open(TABLE), full: full && (here || wall || !hasThings(play.asked)), seal: here ? 'here' : wall ? 'wall' : null, doing, comes: (to) => setOver(to && { hold, part: to }) };
}

/** Letting go there does nothing yet: which of the two is meant is asked first, and each of the two seals has its own word. */
const asks = (aim: string, { spots }: Question) => /^thing:(feed|play)_/.test(aim) || !!spots.get(aim)?.some((m) => m.targets[0]?.startsWith('play_'));

/** What letting go on a body does, where nothing is asked. */
const doesAt = (aim: string, { spots }: Question) => (spots.get(aim)?.some((m) => m.kind === 'play') ? 'play' : 'feed');

const LETS = { feed: 'Feed', play: 'Play', swallow: 'Swallow' } as const;
/** What letting go does where one points with a line: it stands over the ball at the line's end and goes along with it. At the creature it lay under that ball, or
 * under the card, the seal or a note, each in its turn (five points of two new players, 2026-12-29). What is carried has its word on the card (`useLets`). */
export function LetsSay() {
  const { hold, aim, ways, points, sent, card, pointer, board, asked } = usePlay<KinBoard>(), own = useRef<HTMLElement>(null), source = hold?.source;
  const word = !source || ways || !points || sent || !aim || asks(aim, asked) ? null : aim.startsWith('place:mouth_') ? doesAt(aim, asked) : aim.startsWith('place:on_') ? (card(source)?.swallows ? 'swallow' : 'play')
    : aim.startsWith('thing:') && board.you.hand?.includes(source) ? 'play' : null;
  useLayoutEffect(() => {
    const me = own.current, room = me?.parentElement;
    if (!me || !room || !word) return;
    const goes = ({ x, y }: { x: number; y: number }) => {
      const r = room.getBoundingClientRect(), up = pointer.current.touch ? 46 : 30, half = me.offsetWidth / 2 + 4, top = y - r.top - up - me.offsetHeight;
      me.style.translate = `${(Math.max(half, Math.min(r.width - half, x - r.left)) - me.offsetWidth / 2).toFixed(1)}px ${(top < 4 ? y - r.top + up : top).toFixed(1)}px`;
    };
    goes(pointer.current);
    const on = (e: PointerEvent) => goes({ x: e.clientX, y: e.clientY });
    window.addEventListener('pointermove', on);
    return () => window.removeEventListener('pointermove', on);
  }, [word, pointer]);
  return word && <b ref={own} className="kin-verb kin-lets" data-on="" role="status">{LETS[word]}</b>;
}

/** What letting go of the card one carries does now, or what a second tap does with the one that was tapped. It stands at the card itself
 * (kindling.css), where one looks: the cups may be three hands below it. What is pointed with a line has its words at the creature. */
export function useLets(): 'feed' | 'play' | 'lay' | undefined {
  const { hold, aim, ways, points, card, table, asked } = usePlay<KinBoard>(), source = hold?.source;
  if (!source || hold.picked.length || ways || points || (aim && asks(aim, asked))) return undefined;
  if (aim?.startsWith('place:mouth_')) return doesAt(aim, asked);
  if (aim?.startsWith('place:on_') && card(source)?.kind === 'charm') return 'play';
  if (aim === TABLE && goesOnTheWall(card(source))) return 'play';
  return table.moves.some((m) => m.kind === 'lay' && m.source === source && aim === place(m.placement!)) ? 'lay' : undefined;
}

/** Where one feeds it: all of it. It is bound at its lower end, so that a finger near its seal does not find it. */
export function Mouth({ id, halves: { takes, full, both, comes }, whole, shape, stand }: {
  id: string;
  halves: Halves;
  /** How far up from its feet it reaches, how far down, and how wide it is. */
  whole: readonly [number, number, number];
  /** One of the vast: only where its figure is. */
  shape?: string;
  /** On the table: so far up from its feet it is only so wide. */
  stand: readonly [number, number];
}) {
  const { bind, el } = usePlay(), told = useRef(false);
  // The reason stands for a moment after the card is let go, and the seal it stood over has gone by then: it jumped into the corner of the page (2026-12-29).
  useLayoutEffect(() => {
    const being = !full && told.current ? el(thing(id)) : null;
    if (!full) told.current = false;
    if (being) bind('place:mouth')(being);
  }, [full, id, bind, el]);
  if (!takes && !full) return null;
  const [up, down, wide] = whole, reach = { '--up': up, '--down': down, '--wide': wide } as CSSProperties;
  const [low, l, r] = [u(up - stand[0]), `calc(50% - ${u(stand[1] / 2)})`, `calc(50% + ${u(stand[1] / 2)})`];
  const clipPath = shape ?? (wide > stand[1] ? `polygon(0 0, 100% 0, 100% ${low}, ${r} ${low}, ${r} 100%, ${l} 100%, ${l} ${low}, 0 ${low})` : undefined);
  const over = { onPointerEnter: () => comes('mouth'), onPointerLeave: () => comes(null), style: clipPath ? { clipPath } : undefined };
  return takes
    ? <Place name={`mouth_${id}`} exact asks={both} className="kin-mouth" style={reach}><span className="kin-part" {...over} /></Place>
    // The rules say once for all of them why nobody is fed: that is told at the one that is pointed at.
    : <div className="kin-mouth" style={reach}><span className="kin-part" data-place="mouth" data-meant="" {...over} onPointerLeave={() => { comes(null); told.current = false; }}
        onPointerEnter={() => { comes('mouth'); told.current = true; const being = el(thing(id)); bind('place:mouth')(being?.querySelector<HTMLElement>('.kin-seal-cost') ?? being?.querySelector<HTMLElement>('.kin-seal') ?? being); }} /></div>;
}

/** What is held was let go on this one, whom it can feed and to whom it can do what it says: its light and its picture, large and side by side. One touch on one of them does it, a
 * touch anywhere else puts the card back. They are there, unseen, as soon as such a card is held: the frame asks only for what stands on the board. */
export function Both({ id, size, style, out }: { id: string; size: string; style: CSSProperties; out: number }) {
  const { hold, card, drop, sent, asked } = usePlay<KinBoard>(), held = card(hold?.source ?? ''), open = !sent && hold?.picked.length === 1 && hold.picked[0] === place(`mouth_${id}`) && asked.spots.has(thing(`play_${id}`));
  const own = useRef<HTMLSpanElement>(null), [room, setRoom] = useState<Element | null>(null);
  useLayoutEffect(() => setRoom(own.current?.closest('.kin') ?? null), []);
  return <>
    {open && room && createPortal(<button type="button" className="kin-both-away" aria-label="Put back" onClick={drop} />, room)}
    <span ref={own} className="kin-both" hidden={!open} style={{ ...style, '--s': size } as CSSProperties}>
      <Thing id={`feed_${id}`} exact data-asks="next" className="kin-seal" label={LETS.feed}><i className="kin-seal-face kin-seal-cups">{held?.gives?.map((l, i) => <Cup key={i} of={l} />)}</i><span className="kin-verb">{LETS.feed}</span></Thing>
      <Thing id={`play_${id}`} exact data-asks="next" className="kin-seal" label={LETS.play} data-fells={held?.fells_own ? '' : undefined}>
        <i className="kin-seal-face">{held && <Painting art={held.art} width={160} />}</i>
        {held?.fells_own && <b className="kin-seal-cost"><Skull />−{out}<i className="kin-seal-candle" /></b>}<span className="kin-verb">{LETS.play}</span></Thing>
    </span>
  </>;
}

/** Where what is held is played on this one: the card itself, small, in a golden rim. One that would fell it has a skull, and the candles that go. */
export function Seal({ id, at, size, out }: { id: string; at: 'here' | 'wall'; size: string; out: number }) {
  const { hold, card, aim } = usePlay<KinBoard>(), held = card(hold?.source ?? ''), fells = !!held?.fells_own || !!held?.swallows;
  const own = <>
    <i className="kin-seal-face">{held && <Painting art={held.art} width={120} />}</i>
    {fells && <b className="kin-seal-cost"><Skull />{held?.fells_own ? `−${out}` : null}{held?.fells_own && <i className="kin-seal-candle" />}</b>}
    {aim !== place(`on_${id}`) && !(at === 'wall' && aim === TABLE) && <span className="kin-verb" data-long={held?.swallows ? '' : undefined}>{held?.swallows ? LETS.swallow : LETS.play}</span>}
  </>;
  const more = { className: 'kin-seal', style: { '--s': size } as CSSProperties, 'data-fells': fells ? '' : undefined };
  return at === 'here' ? <Place name={`on_${id}`} exact asks {...more}>{own}</Place> : <span {...more} data-wall="">{own}</span>;
}
