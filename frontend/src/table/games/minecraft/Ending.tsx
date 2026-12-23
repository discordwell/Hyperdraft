/**
 * The last page: the words are built of blocks over the land, in the light of its hour, and an oak sign in front of it says why and leads
 * on. Whoever struck the last blow stands beside the sign; who fell lies where they fell (`Stage.fell`), and nothing is laid over the land.
 */
import { Fragment, createElement, isValidElement, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { EndingProps } from '../../module';
import { Picture } from './art';
import { BUILT, builder, builtOf, type Mood } from './blocks';
import { known, type McBoard, type McCard } from './board';
import { isPhone } from './scene/places';
import './ending.css';

/** The line of the last blow without what the record says behind it: "(their health 2 → 0; you win)". */
function short(told: ReactNode): ReactNode {
  if (typeof told === 'string') return told.replace(/ \([^()]*\)$/, '');
  const inside = isValidElement<{ children?: ReactNode }>(told) ? told.props.children : null;
  return Array.isArray(inside) ? createElement(Fragment, null, ...inside.map(short)) : told;
}

/** What stands beside the sign: the mob that struck last, or the player, who is no card and has a picture by the deck. */
function figureOf({ did, won, told, board, table }: EndingProps<McBoard>): string | null {
  if (won === null || told === null) return null;
  const who = won ? 'you' : 'foe', deck = table.page?.decks[who].id, blow = [...table.steps].reverse().find((s) => s.by !== null && s.undoes === null);
  if (did && known(did.card as McCard) && did.card.kind !== 'player') return did.card.name;
  return deck && (did?.card.kind === 'player' || blow?.source === board[who].id) ? `figure ${deck}${who === 'foe' ? ' foe' : ''}` : null;
}

/** The words in blocks, as large as there is room for. Who fell is not to lie behind them (`keeps`: what that takes of the page, from `top` to `bottom`). */
function Words({ text, mood, night, phone, room, seen, keeps }: { text: string; mood: Mood; night: boolean; phone: boolean; room: number; seen: boolean; keeps: { top: number; bottom: number } | null }) {
  const own = useRef<HTMLCanvasElement>(null), built = builtOf(text, phone), sharp = Math.min(3, window.devicePixelRatio || 1);
  const step = phone && sharp < 2 ? 4 : 8, sized = (most: number) => (built ? Math.max(step, Math.floor((Math.min(most, room / built.wide) * sharp) / step) * step) : 0); // whole squares: eight to a block
  const highOf = (b: number) => (built ? (built.high * b + (b * 5) / 8) / sharp : 0), first = phone ? 62 : 42;
  let b = sized(phone ? 13 : 32), top = first;
  if (keeps && !phone && keeps.top < first + highOf(b) - 10) [b, top] = [sized(24), 12];
  if (keeps && phone && keeps.top < first + highOf(b) && keeps.bottom > first) top = keeps.bottom + 12;
  const w = built ? (built.wide * b + b / 4) / sharp : 0, h = highOf(b);
  useLayoutEffect(() => {
    const el = own.current, g = el?.getContext?.('2d');
    if (!el || !g || !built) return;
    [el.width, el.height] = [Math.round(w * sharp), Math.round(h * sharp)];
    const paint = builder(built, mood, b, night, mood === 'won' ? [[0.5, 0], [built.wide - 0.5, 0]] : []);
    if (!paint) return;
    if (seen || still()) return paint(g, BUILT);
    const began = performance.now();
    let frame = 0;
    const tick = () => {
      const t = performance.now() - began;
      paint(g, t);
      if (t < BUILT) frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, mood, b, night]);
  return (
    <h2 className="mc-end-words" aria-label={text} style={{ top, ...(built && { width: w, height: h }) }}>
      {built ? <canvas ref={own} aria-hidden /> : text}
      {built && mood === 'won' && <><i className="mc-end-torch" /><i className="mc-end-torch" /></>}
    </h2>
  );
}

function Stands({ w, h, ...all }: EndingProps<McBoard> & { w: number; h: number }) {
  const { won, words, cause, told, record, again, decks, back, seen, board } = all, phone = isPhone(w), mood: Mood = won === null ? 'none' : won ? 'won' : 'lost';
  const night = board.clock.now === 'night', figure = figureOf(all), { el } = usePlay<McBoard>();
  const [keeps] = useState(() => {
    const lies = won === null ? null : el(`thing:${board[won ? 'foe' : 'you'].id}`)?.getBoundingClientRect(), over = document.querySelector('.mc')?.getBoundingClientRect().top ?? 0;
    return lies?.height ? { top: lies.top - over, bottom: lies.bottom - over } : null;
  });
  useLayoutEffect(() => {
    if (seen) return;
    if (!still()) for (const [i, after] of [0.12, 0.26, 0.4].entries()) say('set', { after, gain: -5 - i, pan: -0.4 + i * 0.4 });
    say(won === false ? 'crumble' : 'build', { after: still() ? 0 : 0.56, gain: won === false ? -4 : 0 });
    if (figure && !still()) say('land', { after: 0.78, gain: -2, pan: -0.3 });
    // Once, as it comes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="mc-end" data-mood={mood} data-time={night ? 'night' : 'day'} data-phone={phone ? '' : undefined} style={{ '--h': `${h / 100}px` } as CSSProperties}>
      <Words text={words} mood={mood} night={night} phone={phone} room={phone ? w - 34 : Math.min(w * 0.74, 1300)} seen={seen} keeps={keeps} />
      <div className="mc-end-foot">
        {figure && <span className="mc-end-did"><Picture of={figure} flip={won === false} /></span>}
        <div className="mc-end-sign">
          <p className="mc-end-board">{cause}</p>
          {told && <p className="mc-end-board">{short(told)}</p>}
          {record && <div className="mc-end-board">{record}</div>}
          {again}
          <span className="mc-end-ways">{decks}{back}</span>
        </div>
      </div>
    </div>
  );
}

export function Ending(props: EndingProps<McBoard>) {
  const own = useRef<HTMLDivElement>(null), [size, setSize] = useState<[number, number] | null>(null);
  useLayoutEffect(() => {
    const measure = () => setSize([own.current?.clientWidth || 1280, own.current?.clientHeight || 720]);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return <div ref={own} className="mc-ending">{size && <Stands {...props} w={size[0]} h={size[1]} />}</div>;
}
