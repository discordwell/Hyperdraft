/**
 * A Pokémon evolves. The card of what it becomes goes into it and is taken by the light; it is lifted out of its place, and in the
 * light what it was and what it will be take turns, faster and faster; it opens, and the new one stands there, large; then it goes
 * home, and there its Hit Points climb. All of it is the one card that stands there, and nothing else begins meanwhile (`growsFor`).
 */
import { Component, useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { COMMON_MS, GROWS_APART, evolved, growthOf, type Growth } from './arrive';
import { comeDown } from './Lands';
import { COLOURS, Glyph } from './signs';
import { still } from './strikes';
import type { Card, PokemonBoard } from './types';

const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** Where the card stood that was played, as the board changes, held up by them or raised in your hand: it is gone from the page by the time it is known what became of it. */
const heldUp: { at: DOMRect | null } = { at: null };
export class HeldUp extends Component<{ board: PokemonBoard; source: string | null }> {
  getSnapshotBeforeUpdate(prev: { board: PokemonBoard }) {
    const { board, source } = this.props;
    if (prev.board === board) return null;
    const stood = document.querySelector('.t-announce-card .t-announce-face') ?? (source ? document.querySelector(`.t-play [data-hand] [data-thing="${CSS.escape(source)}"]`) : null);
    heldUp.at = stood?.getBoundingClientRect() ?? null;
    return null;
  }
  componentDidUpdate() { /* it only looks */ }
  render() { return null; }
}

export interface Evolves {
  was: Card;
  is: Card;
  /** It has opened: the new one is there. */
  open: boolean;
  /** Its parts at the pace the person has set, and how long it waits for another one that came with it. */
  parts: Growth;
  after: number;
  n: number;
}

/** What `id` is on its way from and to, from the moment the board says that it is another until it stands in its place again. A press on it ends it. */
export function useEvolves(id: string, active: boolean): Evolves | null {
  const play = usePlay<PokemonBoard>(), { board, table: { step, lookingBack, pace = COMMON_MS } } = play;
  const last = useRef({ board, n: step?.n ?? 0, back: lookingBack, on: null as Evolves | null }), [, look] = useReducer((n: number) => n + 1, 0);
  if (last.current.board !== board) { // known as it is drawn: what it has become is not seen before its time, and no number counts to it
    const was = last.current, n = step?.n ?? 0, nth = was.board.cards[id]?.name === board.cards[id]?.name ? -1 : evolved(was.board, board).indexOf(id);
    const goesOn = was.on && n >= was.n && !lookingBack && was.on.is.name === board.cards[id]?.name ? was.on : null;
    const begins = nth >= 0 && !!step && !still() && !lookingBack && !was.back && n === was.n + 1 && step.undoes === null;
    const is = board.cards[id], k = Math.min(pace / COMMON_MS, is?.side === 'foe' ? 9 : 1), { comes, glows, stands, home } = growthOf(is);
    last.current = { board, n, back: lookingBack, on: begins ? { was: was.board.cards[id], is, open: false, after: nth * GROWS_APART * k, n, parts: { comes: comes * k, glows: glows * k, stands: stands * k, home: home * k } } : goesOn };
  }
  const { on } = last.current;
  useEffect(() => {
    if (!on) return;
    const { after, open, parts: { comes, glows, stands, home } } = on;
    const turns = (to: Evolves | null) => { if (last.current.on === on) { last.current.on = to; look(); } };
    const timer = setTimeout(() => turns(open ? null : { ...on, open: true }), open ? stands + home : after + comes + glows);
    const press = (e: PointerEvent) => { if ((e.target as Element).closest?.<HTMLElement>('.pk-mon')?.dataset.thing === id) turns(null); };
    window.addEventListener('pointerdown', press, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', press, true);
    };
  }, [on, id]);
  const over = useRef<Evolves | null>(null);
  useLayoutEffect(() => { // back in its place: it is set down there
    const done = over.current;
    over.current = on;
    const mon = play.el(`thing:${id}`), layer = document.querySelector<HTMLElement>('.pk-lands');
    if (!done || on || !mon || !layer || board.cards[id]?.name !== done.is.name) return;
    comeDown(layer, mon, done.is.type ?? 'Colorless', true);
    say('lands', { gain: active ? 0 : -3, pan: done.is.side === 'foe' ? 0.35 : -0.35, theirs: done.is.side === 'foe' });
  });
  return on;
}

/** How far it comes forward, and how large it is there. */
function forward(stand: DOMRect, court: DOMRect, active: boolean, great: boolean): { x: number; y: number; grown: number } {
  if (active) return { x: 0, y: 0, grown: great ? 1.13 : 1.08 };
  const phone = court.width < 700, high = (phone ? court.width * (great ? 0.74 : 0.6) : court.height * (great ? 0.5 : 0.38));
  const grown = Math.max(1.3, high / stand.height), a = mid(stand), m = { x: court.left + court.width / 2, y: court.top + court.height * 0.45 };
  const inside = (v: number, from: number, till: number) => Math.max(from, Math.min(till, v)), w = (stand.width * grown) / 2 + 14, h = (stand.height * grown) / 2 + 14;
  return {
    x: inside(a.x + (m.x - a.x) * 0.24, court.left + w, court.right - w) - a.x,
    y: inside(a.y + (m.y - a.y) * 0.3, court.top + h + 26, court.bottom - h) - a.y,
    grown,
  };
}

/** The card is scaled about its foot (`.pk-stand`): so its middle is where it is to be. */
const pose = (stand: HTMLElement, { x, y }: { x: number; y: number }, grown: number): Keyframe => ({ translate: `${x}px ${y + ((grown - 1) * stand.offsetHeight) / 2}px`, scale: String(grown) });
const HOME = { x: 0, y: 0 };

/** Which of the two is seen in the light, by turns: when each change comes, in parts of the time it glows. */
const TURNS = [0.4, 0.62, 0.78, 0.9], TURNS_LAST = [0.26, 0.44, 0.58, 0.69, 0.78, 0.86, 0.93];
const SPARKS = 18, MOTES = 12;

/** What is drawn on the card itself and behind it, and what moves it. */
export function Evolving({ evolves, active, scan }: { evolves: Evolves; active: boolean; scan: (card: Card, className: string) => ReactNode }) {
  const play = usePlay<PokemonBoard>(), { el, table: { step } } = play, { was, is, open, parts, after } = evolves;
  const root = useRef<HTMLDivElement>(null), behind = useRef<HTMLDivElement>(null), comes = useRef<HTMLDivElement>(null);
  const to = useRef<{ x: number; y: number; grown: number } | null>(null), great = is.stage === 'Stage 2', pan = is.side === 'foe' ? 0.35 : -0.35, theirs = is.side === 'foe';
  const [comesBy, setComesBy] = useState<{ place: Element; from: DOMRect } | null>(null);
  useLayoutEffect(() => { // out of the hand that let it go, from where it was held up, or from where such cards lie
    const place = root.current?.closest('.pk'), side = is.side ?? 'you', lay = /^(evolve|play)$/.test(step?.kind ?? '') ? `pk:hand:${side}` : `zone:${side}.deck`;
    const at = !after && heldUp.at?.width ? heldUp.at : el(lay)?.getBoundingClientRect();
    if (place && at?.width) setComesBy({ place, from: at });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => { // it gathers
    const stand = root.current?.parentElement, court = el('zone:board')?.getBoundingClientRect();
    if (open || !stand || !court || typeof stand.animate !== 'function') return;
    const r = stand.getBoundingClientRect(), all: Animation[] = [], ms = parts.comes + parts.glows, at = (t: number) => (parts.comes + t * parts.glows) / ms;
    const p = to.current = forward(r, court, active, great), timing = { duration: ms, delay: after, fill: 'both' as const };
    const runs = (e: Element | null | undefined, frames: Keyframe[], more: KeyframeAnimationOptions = timing) => { if (e) all.push(e.animate(frames, more)); };
    runs(stand, [
      pose(stand, HOME, 1),
      { ...pose(stand, HOME, 1), offset: at(-0.04), easing: 'ease-out' },
      { ...pose(stand, HOME, 0.92), offset: at(0.12), easing: 'cubic-bezier(.35, 0, .2, 1)' },
      { ...pose(stand, p, p.grown * 0.97), offset: at(0.72), easing: 'ease-in' },
      pose(stand, p, p.grown),
    ]);
    const shakes = Math.max(0.6, 1.6 / p.grown);
    runs(stand, Array.from({ length: 13 }, (_, i) => ({ rotate: `${i % 2 ? (i / 12) * shakes : (-i / 12) * shakes}deg`, offset: i === 0 ? 0 : i === 12 ? 1 : at(0.3 + (0.7 * i) / 12) })));
    runs(root.current, [{ opacity: 0 }, { opacity: 0, offset: at(-0.06) }, { opacity: 1, offset: at(0.04) }, { opacity: 1 }]);
    const turns = great ? TURNS_LAST : TURNS;
    for (const [i, face] of [...root.current!.querySelectorAll('.pk-evolve-face')].entries()) {
      let seen = !i;
      const frames: Keyframe[] = [{ opacity: seen ? 1 : 0, easing: 'step-end' }];
      for (const t of turns) { seen = !seen; frames.push({ opacity: seen ? 1 : 0, offset: at(t), easing: 'step-end' }); }
      runs(face, [...frames, { opacity: seen ? 1 : 0 }]);
    }
    runs(behind.current!.querySelector('.pk-evolve-halo'), [{ opacity: 0, scale: '.5' }, { opacity: 0, scale: '.5', offset: at(-0.05), easing: 'ease-in-out' }, { opacity: 0.9, scale: '.92', offset: at(0.45) }, { opacity: 1, scale: great ? '1.25' : '1.1' }]);
    for (const [i, mote] of [...behind.current!.querySelectorAll('.pk-evolve-mote')].entries()) {
      const way = i * 2.4, far = 105 + ((i * 37) % 40), late = after + parts.comes + ((i % 6) / 6) * parts.glows * 0.55;
      runs(mote, [{ transform: `translate(${Math.cos(way) * far}cqw, ${Math.sin(way) * far * 1.2}cqw) scale(.5)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'translate(0, 0) scale(1.2)', opacity: 1 }], { duration: parts.glows * 0.42, delay: late, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'backwards' });
    }
    const seconds = (v: number) => v / 1000, gathers = great ? 720 : 480;
    say(great ? 'growsLast' : 'grows', { after: seconds(Math.max(0, after + ms - gathers)), pan, theirs });
    return () => all.forEach((a) => a.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useLayoutEffect(() => { // its card goes into it
    const card = comes.current, stand = root.current?.parentElement;
    if (!comesBy || open || !card || !stand || typeof card.animate !== 'function') return;
    const { from } = comesBy, r = (stand.parentElement ?? stand).getBoundingClientRect(), a = mid(from), b = mid(r), grown = from.width / r.width, timing = { duration: parts.comes, delay: after, fill: 'both' as const };
    Object.assign(card.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const goes = [
      card.animate([
        { transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${grown})`, opacity: 1, easing: 'cubic-bezier(.5, 0, .75, .5)' },
        { transform: 'none', opacity: 1, offset: 0.94 },
        { transform: 'none', opacity: 0 },
      ], timing),
      card.lastElementChild!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 0.94, offset: 0.92 }, { opacity: 1 }], timing),
    ];
    return () => goes.forEach((g) => g.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comesBy, open]);

  useLayoutEffect(() => { // it opens
    const stand = root.current?.parentElement;
    if (!open || !stand || typeof stand.animate !== 'function') return;
    const ms = parts.stands + parts.home, p = to.current ?? { ...HOME, grown: 1 }, at = (t: number) => Math.min(1, t / ms), all: Animation[] = [];
    const home = parts.stands / ms, pop = Math.min(110, parts.stands * 0.35);
    const runs = (e: Element | null | undefined, frames: Keyframe[], more: KeyframeAnimationOptions = {}) => { if (e) all.push(e.animate(frames, { duration: ms, fill: 'both', ...more })); };
    runs(stand, [
      { ...pose(stand, p, p.grown), easing: 'cubic-bezier(.1, .8, .3, 1)' },
      { ...pose(stand, p, p.grown * 1.1), offset: at(pop), easing: 'ease-in-out' },
      { ...pose(stand, p, p.grown * 1.01), offset: at(pop * 2.4), easing: 'linear' },
      { ...pose(stand, { x: p.x, y: p.y - 3 }, p.grown * 1.03), offset: home, easing: 'cubic-bezier(.55, 0, .85, .5)' },
      pose(stand, HOME, 1),
    ]);
    runs(root.current, [{ opacity: 1 }, { opacity: 1, offset: 0.06, easing: 'cubic-bezier(.2, .6, .4, 1)' }, { opacity: 0 }], { duration: Math.min(360, parts.stands * 0.95) });
    runs(behind.current!.querySelector('.pk-evolve-halo'), [{ opacity: 1, scale: great ? '1.25' : '1.1', easing: 'ease-out' }, { opacity: 0.95, scale: great ? '1.5' : '1.3', offset: at(pop) }, { opacity: 0.6, scale: '1.2', offset: home }, { opacity: 0, scale: '.7' }]);
    runs(behind.current!.querySelector('.pk-evolve-rays'), [{ opacity: 0, scale: '.3', rotate: '-14deg', easing: 'cubic-bezier(.1, .7, .3, 1)' }, { opacity: great ? 1 : 0.85, scale: great ? '1.1' : '.92', rotate: '0deg', offset: at(pop * 1.6) }, { opacity: great ? 0.9 : 0.6, scale: great ? '1.18' : '.98', rotate: '16deg', offset: home }, { opacity: 0, scale: '.5', rotate: '24deg' }]);
    for (const [i, ring] of [...behind.current!.querySelectorAll('.pk-evolve-ring')].entries()) runs(ring, [{ opacity: 1, scale: '.4' }, { opacity: 0, scale: great ? '2.6' : '2.1' }], { duration: 460, delay: i * 80, easing: 'cubic-bezier(.1, .7, .3, 1)' });
    for (const [i, spark] of [...behind.current!.querySelectorAll('.pk-evolve-spark')].entries()) {
      const way = (i / SPARKS) * Math.PI * 2 + (i % 3) * 0.3, far = (great ? 100 : 78) * (0.62 + ((i * 37) % 10) / 18), big = 0.6 + ((i * 53) % 10) / 9;
      runs(spark, [
        { transform: 'translate(0, 0) scale(.3) rotate(0)', opacity: 1, easing: 'cubic-bezier(.1, .7, .4, 1)' },
        { transform: `translate(${Math.cos(way) * far}cqw, ${Math.sin(way) * far * 1.25}cqw) scale(${big}) rotate(${40 + i * 23}deg)`, opacity: 1, offset: 0.6, easing: 'ease-in' },
        { transform: `translate(${Math.cos(way) * far * 1.08}cqw, ${Math.sin(way) * far * 1.25 + 14}cqw) scale(0) rotate(${90 + i * 23}deg)`, opacity: 1 },
      ], { duration: 520 + (i % 4) * 90 });
    }
    say(great ? 'opensLast' : 'opens', { pan, theirs });
    return () => all.forEach((a) => a.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const colour = { '--type': COLOURS[is.type ?? 'Colorless'] } as CSSProperties;
  return (
    <>
      <div ref={behind} className="pk-evolve-behind" style={colour} aria-hidden>
        <i className="pk-evolve-halo" /><i className="pk-evolve-rays" /><i className="pk-evolve-ring" /><i className="pk-evolve-ring" />
        {Array.from({ length: MOTES }, (_, i) => <i key={`m${i}`} className="pk-evolve-mote" />)}
        {Array.from({ length: SPARKS }, (_, i) => <i key={i} className="pk-evolve-spark" data-of={i % 3}>{i % 3 === 0 && <Glyph type={is.type ?? 'Colorless'} />}</i>)}
      </div>
      <div ref={root} className="pk-evolve" style={colour} aria-hidden>
        {scan(was, 'pk-evolve-face')}{scan(is, 'pk-evolve-face')}<u />
      </div>
      {comesBy && !open && createPortal(<div ref={comes} className="pk-evolve-comes" style={colour} aria-hidden>{scan(is, '')}<u /></div>, comesBy.place)}
    </>
  );
}
