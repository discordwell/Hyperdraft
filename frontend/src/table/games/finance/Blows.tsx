/** How each animal strikes: it goes there and does what it does. A bull charges, a hawk dives, a shark bites. */
import { useLayoutEffect, useRef, useState } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { picture, sprite } from './art';
import { list, type FinanceBoard } from './types';

type Way = 'charge' | 'pounce' | 'dive' | 'bite' | 'roll' | 'slam' | 'peck';

const WAY: Record<string, Way> = {
  'charging-bull': 'charge', 'bull-calf': 'charge', 'golden-calf': 'charge', stag: 'charge', unicorn: 'charge', 'cash-cow': 'charge', bloodhound: 'charge',
  fox: 'pounce', 'lone-wolf': 'pounce', cheetah: 'pounce', hare: 'pounce', weasel: 'pounce', squirrel: 'pounce', lemming: 'pounce', grasshopper: 'pounce', hyena: 'bite',
  dove: 'dive', hawk: 'dive', 'night-owl': 'dive', 'black-swan': 'dive', vulture: 'dive', magpie: 'dive', phoenix: 'dive', 'golden-goose': 'dive',
  'loan-shark': 'bite', crocodile: 'bite', pike: 'bite', anglerfish: 'bite', 'pilot-fish': 'peck', hummingbird: 'peck', jellyfish: 'peck', 'day-trader': 'peck', groundhog: 'bite',
  hedgehog: 'roll', cockroach: 'roll', 'baby-roach': 'roll',
  elephant: 'slam', grizzly: 'slam', 'bear-cub': 'slam', 'fat-cat': 'slam', landlord: 'slam', whale: 'slam', 'zombie-company': 'slam',
};

/** The way there and back, for a target (x, y) pixels away: the blow lands at `at` of it. */
function path(way: Way, x: number, y: number): { frames: Keyframe[]; ms: number; at: number } {
  const lean = Math.sign(x || 1) * 1;
  const to = (k: number, dx = 0, dy = 0) => `${x * k + dx}px ${y * k + dy}px`;
  const rest: Keyframe = { translate: '0 0', rotate: '0deg', scale: '1' };
  switch (way) {
    case 'charge': return { ms: 460, at: 0.5, frames: [rest, { translate: to(-0.1), rotate: `${-7 * lean}deg`, offset: 0.24, easing: 'cubic-bezier(.7,0,1,.6)' }, { translate: to(0.86), rotate: `${7 * lean}deg`, offset: 0.5 }, { translate: to(0.7), rotate: '0deg', offset: 0.62 }, rest] };
    case 'pounce': return { ms: 460, at: 0.48, frames: [rest, { translate: '0 14px', scale: '1.06 .86', offset: 0.14 }, { translate: to(0.5, 0, -90), rotate: `${-10 * lean}deg`, scale: '.96 1.08', offset: 0.32 }, { translate: to(0.92), rotate: `${9 * lean}deg`, offset: 0.48 }, { translate: to(0.45, 0, -40), offset: 0.74 }, rest] };
    case 'dive': return { ms: 480, at: 0.52, frames: [rest, { translate: `${-x * 0.06}px -70px`, scale: '1.14', offset: 0.26, easing: 'cubic-bezier(.6,0,1,.7)' }, { translate: to(0.92), rotate: `${14 * lean}deg`, offset: 0.52 }, { translate: to(0.8, 70 * lean, -60), rotate: `${-6 * lean}deg`, offset: 0.7 }, rest] };
    case 'bite': return { ms: 480, at: 0.46, frames: [rest, { translate: to(0.8), scale: '1', offset: 0.32 }, { translate: to(0.86), scale: '1.24 1.12', offset: 0.4 }, { translate: to(0.92), scale: '.94', rotate: `${7 * lean}deg`, offset: 0.48 }, { translate: to(0.84), scale: '1.05', rotate: `${-7 * lean}deg`, offset: 0.6 }, rest] };
    case 'roll': return { ms: 460, at: 0.5, frames: [rest, { translate: to(0.9), rotate: `${540 * lean}deg`, scale: '.9', offset: 0.5 }, { translate: to(0.6), rotate: `${500 * lean}deg`, offset: 0.62 }, { translate: '0 0', rotate: `${720 * lean}deg`, scale: '1' }] };
    case 'slam': return { ms: 520, at: 0.54, frames: [rest, { translate: to(0.8, 0, -130), scale: '1.16', rotate: `${-5 * lean}deg`, offset: 0.36, easing: 'cubic-bezier(.8,0,1,.8)' }, { translate: to(0.9), scale: '1.18 .8', offset: 0.54 }, { translate: to(0.9), scale: '1', offset: 0.66 }, rest] };
    case 'peck': return { ms: 460, at: 0.36, frames: [rest, { translate: to(0.88), offset: 0.32 }, { translate: to(0.68), offset: 0.42 }, { translate: to(0.9), offset: 0.52 }, { translate: to(0.68), offset: 0.62 }, { translate: to(0.9), offset: 0.72 }, rest] };
  }
}

const MARKS: Record<Way, JSX.Element> = {
  charge: <><circle r="30" className="ring" /><path d="M-34 0L-54 0M34 0L54 0M0 -34L0 -54M0 34L0 54M-24 -24L-40 -40M24 24L40 40M24 -24L40 -40M-24 24L-40 40" /></>,
  pounce: <path d="M-30 -34L-6 34M-6 -40L16 34M18 -36L38 30" />,
  dive: <path d="M-40 -34Q6 -20 34 34M-20 -44Q22 -26 46 14" />,
  bite: <path className="teeth" d="M-46 -30L-36 -6L-26 -30L-16 -4L-6 -30L6 -4L16 -30L26 -4L36 -30L46 -8M-46 30L-36 6L-26 30L-16 4L-6 30L6 4L16 30L26 4L36 30L46 8" />,
  roll: <path d="M0 -52L6 -20M0 52L-6 20M-52 0L-20 6M52 0L20 -6M-38 -38L-14 -18M38 38L14 18M38 -38L18 -14M-38 38L-18 14" />,
  slam: <><ellipse rx="52" ry="20" cy="24" className="ring" /><path d="M-56 20L-74 8M56 20L74 8M-30 2L-42 -18M30 2L42 -18" /></>,
  peck: <path d="M-8 -30L8 -30M0 -38L0 -22M18 0L34 0M26 -8L26 8M-22 14L-6 14M-14 6L-14 22" />,
};

/** An order goes to what it is for: the scissors to the string, the gavel down on the table, the phone to every debtor. */
export function Throws() {
  const { table: { beat, beats, coming }, el } = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null);
  const now = beat?.kind === 'throw' && !still() ? beat : null;
  const draw = String(now?.thrown ?? ''), at = list(now?.at).slice(0, 8);
  useLayoutEffect(() => {
    const start = (document.querySelector('.t-announce-face') ?? el(coming?.by === 'foe' ? 'thing:foe' : 'place:home'))?.getBoundingClientRect();
    const base = own.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
    [...own.current?.children ?? []].forEach((it, i) => {
      const goal = el(`thing:${at[i]}`)?.getBoundingClientRect();
      if (!start || !goal || typeof it.animate !== 'function') return;
      const from = `${start.left + start.width / 2 - base.left}px ${start.top + start.height * 0.3 - base.top}px`, to = `${goal.left + goal.width / 2 - base.left}px ${goal.top + Math.min(goal.height * 0.42, 130) - base.top}px`;
      it.animate([
        { translate: from, scale: '.7', rotate: '0deg', opacity: 0.4 }, { translate: from, scale: '1.15', rotate: '-14deg', opacity: 1, offset: 0.22, easing: 'cubic-bezier(.6,0,.9,.6)' },
        { translate: to, scale: '1.05', rotate: '10deg', opacity: 1, offset: 0.62 }, { translate: to, scale: '1.3 .84', rotate: '4deg', opacity: 1, offset: 0.72 }, { translate: to, scale: '1.15', rotate: '0deg', opacity: 0 },
      ], { duration: 560, delay: i * 45, fill: 'both' });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);
  if (!now) return null;
  const s = sprite(draw);
  return <div ref={own} className="fi-throws" key={`${coming?.n}.${beats.length}`} aria-hidden>{at.map((id) => <img key={id} src={picture(`${draw}.0`)} style={{ aspectRatio: `${s.w} / ${s.h}` }} alt="" />)}</div>;
}

/** Plays the blow of the beat that is happening, over the board. */
export function Blows() {
  const { table: { beat, beats, coming }, board, el } = usePlay<FinanceBoard>();
  const [mark, setMark] = useState<{ way: Way; x: number; y: number; wait: number; n: string } | null>(null);
  const n = beat?.kind === 'blow' ? `${coming?.n}.${beats.length}` : null;
  useLayoutEffect(() => {
    if (!n || !beat || still()) return;
    const by = el(`thing:${String(beat.striker)}`), at = el(`thing:${String(beat.struck)}`);
    if (!by || !at || typeof by.animate !== 'function') return;
    const a = by.getBoundingClientRect(), b = at.getBoundingClientRect();
    const way = WAY[board.cards[String(beat.striker)]?.draw] ?? 'charge';
    const middle = { x: b.left + b.width / 2, y: b.top + Math.min(b.height * 0.45, 140) };
    const { frames, ms, at: lands } = path(way, middle.x - a.left - a.width / 2, middle.y - a.top - a.height * 0.45);
    by.animate(frames.map((f) => ({ ...f, zIndex: 40 })), { duration: ms, easing: 'ease-in-out' });
    const base = by.closest('.fi')?.getBoundingClientRect() ?? { left: 0, top: 0 };
    setMark({ way, x: middle.x - base.left, y: middle.y - base.top, wait: ms * lands, n });
    if (beat.back) by.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }], { duration: 200, delay: ms * lands });
    at.animate([{ rotate: '0deg' }, { rotate: '5deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], { duration: 260, delay: ms * lands });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  if (!mark) return null;
  return (
    <svg key={mark.n} className="fi-mark" data-way={mark.way} viewBox="-80 -80 160 160" style={{ left: mark.x, top: mark.y, animationDelay: `${mark.wait}ms` }} aria-hidden>{MARKS[mark.way]}</svg>
  );
}
