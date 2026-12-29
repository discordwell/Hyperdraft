/**
 * The last page: the words are built of blocks over the land, in the light of its hour, and an oak sign in front of it says why and leads
 * on. Whoever struck the last blow comes out of the land and stands beside the sign (`Stage.front`); who fell lies where they fell
 * (`Stage.fell`), the land goes down until the words stand over every head, and nothing else is laid over it.
 */
import { Fragment, createElement, isValidElement, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { EndingProps } from '../../module';
import { BUILT, builder, builtOf, type Mood } from './blocks';
import { Sign } from './art';
import { MOBS, type McBoard } from './board';
import { toFront } from './front';
import { arrived, dawns, leftBehind, useClears } from './leaves';
import { LOW, isPhone } from './scene/places';
import { FRONT } from './scene/stage';
import './ending.css';

/** The line of the last blow without what the record says behind it: "(their health 2 → 0; you win)". */
function short(told: ReactNode): ReactNode {
  if (typeof told === 'string') return told.replace(/ \([^()]*\)$/, '');
  const inside = isValidElement<{ children?: ReactNode }>(told) ? told.props.children : null;
  return Array.isArray(inside) ? createElement(Fragment, null, ...inside.map(short)) : told;
}

/** Who comes to the front, beside the sign: the mob that struck last, if it still stands, in a lane or in the loser's own base, or the player who has won. */
function winnerOf({ did, won, board }: EndingProps<McBoard>): string | null {
  if (won === null) return null;
  const who = won ? 'you' : 'foe';
  const mob = did ? board.cards[did.id] : undefined; // who has fallen is on no side any more
  return mob?.side === who && MOBS.has(mob.kind) ? did!.id : board[who].id;
}

/** How far down the board the highest head of those begins who stay where they are, whatever the world is doing just now. */
function headsOf(but: string | null): number {
  const tops = [...document.querySelectorAll<HTMLElement>('.mc .mc-body[data-kind=mob]')].filter((el) => el.dataset.thing !== but).map((el) => {
    let top = 0;
    for (let box: HTMLElement | null = el; box && !box.classList.contains('mc'); box = box.offsetParent as HTMLElement | null) top += box.offsetTop;
    return top;
  });
  return Math.min(Infinity, ...tops);
}

/** The words in blocks, as large as there is room for: smaller where they would reach lower than `most`. `b`: pixels of a block. */
function lettersOf(text: string, phone: boolean, low: boolean, room: number, most: number) {
  const line = builtOf(text, false), built = phone && line && room / line.wide < 7.5 ? builtOf(text, true) : line, sharp = Math.min(3, window.devicePixelRatio || 1);
  const step = phone && sharp < 2 ? 4 : 8, sized = (large: number) => (built ? Math.max(step, Math.floor((Math.min(large, room / built.wide) * sharp) / step) * step) : 0); // whole squares: eight to a block
  const highOf = (b: number) => (built ? (built.high * b + (b * 5) / 8) / sharp : 0);
  let b = sized(phone ? 13 : low ? 24 : 32), top = phone ? 24 : low ? 8 : 30;
  if (!phone && !low && top + highOf(b) > most) [b, top] = [sized(24), 14];
  return { built, sharp, b, top, w: built ? (built.wide * b + b / 4) / sharp : 0, h: highOf(b) };
}

function Words({ text, mood, night, seen, letters: { built, sharp, b, top, w, h } }: { text: string; mood: Mood; night: boolean; seen: boolean; letters: ReturnType<typeof lettersOf> }) {
  const own = useRef<HTMLCanvasElement>(null);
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
  const clears = useClears(), busy = !!(all.again as ReactElement<{ busy?: boolean }>).props.busy, was = useRef(busy);
  useEffect(() => { // no match has come, and the page says so
    if (was.current && !busy) arrived();
    was.current = busy;
  }, [busy]);
  useEffect(() => leftBehind, []);
  const { won, words, cause, told, record, again, decks, back, seen, board } = all, phone = isPhone(w), low = !phone && h <= LOW, mood: Mood = won === null ? 'none' : won ? 'won' : 'lost';
  const fell = won === null || !/oil/.test(all.table.over?.cause ?? '') ? null : board[won ? 'foe' : 'you'];
  const night = board.clock.now === 'night', winner = winnerOf(all), spot = useRef<HTMLElement>(null), sign = useRef<HTMLDivElement>(null), [tall, setTall] = useState(0);
  const [heads, setHeads] = useState(() => headsOf(winner)), most = h * (phone ? 0.05 : 0.11); // so far down the land may go
  useEffect(() => { // the board measures itself anew a moment after the page
    const timer = setTimeout(() => setHeads(headsOf(winner)), 80);
    return () => clearTimeout(timer);
  }, [winner, w, h]);
  const letters = lettersOf(words, phone, low, phone ? w - 34 : low ? w - 250 : Math.min(w * 0.74, 1300), heads + most), down = Math.round(Math.max(0, Math.min(most, letters.top + letters.h + 10 - heads)));
  useEffect(() => { // the record comes later, and on a phone whoever stands on the sign goes up with it
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => setTall(sign.current?.offsetHeight ?? 0));
    watch.observe(sign.current!);
    return () => watch.disconnect();
  }, []);
  useLayoutEffect(() => {
    const own = spot.current?.getBoundingClientRect(), over = document.querySelector('.mc')?.getBoundingClientRect();
    if (winner && own && over) toFront({ id: winner, x: own.left + own.width / 2 - over.left, y: own.bottom - over.top, high: own.height, down, there: seen });
  }, [winner, down, seen, w, h, tall]);
  useEffect(() => () => toFront(null), []);
  useLayoutEffect(() => {
    if (seen) return;
    if (!still()) for (const [i, after] of [0.12, 0.26, 0.4].entries()) say('set', { after, gain: -5 - i, pan: -0.4 + i * 0.4 });
    say(won === false ? 'crumble' : 'build', { after: still() ? 0 : 0.56, gain: won === false ? -4 : 0 });
    if (winner && !still()) {
      const pan = won ? -0.3 : 0.3;
      for (let leap = 1; leap < FRONT.leaps; leap++) say('land', { after: (FRONT.after + (FRONT.ms * leap) / FRONT.leaps) / 1000, gain: leap - 7, pan });
      say('land', { after: (FRONT.after + FRONT.ms) / 1000, gain: 2, pan });
    }
    // Once, as it comes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="mc-end" data-clears={clears ? '' : undefined} data-mood={mood} data-time={night ? 'night' : 'day'} data-phone={phone ? '' : undefined} data-low={low ? '' : undefined} style={{ '--h': `${h / 100}px` } as CSSProperties}>
      <Words text={words} mood={mood} night={night} seen={seen} letters={letters} />
      <div className="mc-end-foot">
        {winner && <i ref={spot} className="mc-end-spot" aria-hidden />}
        <div
          ref={sign} className="mc-end-sign"
          onClickCapture={(e) => { // a road leads to another page
            if ((e.target as Element).closest('.t-end-again:not([disabled])') && !all.table.page?.run) dawns(document.querySelector('.mc')?.getBoundingClientRect().top ?? 0);
          }}
        >
          <p className="mc-end-board">{cause}{fell && <span className="mc-end-oil"><Sign of="drop" />{Math.min(fell.oil, fell.oil_limit)}</span>}</p>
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
