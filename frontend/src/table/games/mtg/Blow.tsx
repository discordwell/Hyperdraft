/** The blows of a fight and what a spell does as it happens, each drawn in thread over what it falls on. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import type { MagicBoard } from '../../magic';
import { doesOf, motion, strikeOf, type Mark } from './blows';
import { INK } from './cloth/dye';

export type Hit = [from: string, to: string, amount: number];
type Shown = Mark | 'scissors' | 'pull' | 'grow' | 'gone';
interface Drawn {
  key: number;
  mark: Shown;
  /** Where it falls and where it comes from, in pixels of the board. */
  x: number;
  y: number;
  dx: number;
  dy: number;
  n: number | null;
  late: number;
}

const TIME = 760; // ms a blow takes; it falls halfway
const FELT = 0.46;
const LASTS = 1150;
/** Marks that travel from the one who strikes. */
const FLIES: readonly Shown[] = ['arrow', 'bolt', 'fire', 'wave', 'stone', 'web', 'drain', 'ring', 'frost', 'sting'];

const thread = (d: string, colour: string, width = 7, delay = 0) => (
  <g key={d}><path className="ty-draw" pathLength={1} d={d} stroke={INK} strokeWidth={width + 5} style={{ animationDelay: `${delay}ms` }} /><path className="ty-draw" pathLength={1} d={d} stroke={colour} strokeWidth={width} style={{ animationDelay: `${delay}ms` }} /></g>
);
const patch = (d: string, colour: string, width = 3) => <path key={d} className="ty-patch" d={d} fill={colour} stroke={INK} strokeWidth={width} strokeLinejoin="round" />;
const teeth = (y: number, way: 1 | -1) => `M-62 ${y}${Array.from({ length: 6 }, () => `l10 ${34 * way} 10 ${-34 * way}`).join('')}L62 ${y - 22 * way}Q0 ${y - 52 * way} -62 ${y - 22 * way}Z`;

/** Drawn round 0, 0 in a square of 200. */
const MARKS: Record<Shown, JSX.Element> = {
  claw: <>{thread('M-52 -58Q-34 0 -58 60', '#e8655f', 9)}{thread('M-6 -70Q14 0 -10 72', '#e8655f', 10, 50)}{thread('M42 -58Q60 0 34 60', '#e8655f', 9, 100)}</>,
  bite: <><g className="ty-jaw" data-up="">{patch(teeth(-6, 1), '#f3e8cc')}</g><g className="ty-jaw">{patch(teeth(6, -1), '#f3e8cc')}</g></>,
  slash: <>{thread('M-86 62Q-10 10 84 -66', '#f3e8cc', 13)}{thread('M-80 70Q0 24 88 -54', '#dcb25c', 4, 60)}</>,
  crush: <>{thread('M-92 26Q0 62 92 26', '#dcb25c', 8)}{thread('M-30 40L-64 78M4 48L2 92M36 40L70 78', '#f3e8cc', 6, 60)}{patch('M-60 10l-16-26 26 4 4-28 18 22 16-30 10 30 26-16-6 26 28 2-24 18Z', '#c98a5a')}</>,
  fire: <>{patch('M0 74C-54 70 -66 26 -38 -8 -34 12 -24 14 -20 6 -30 -30 0 -48 4 -84 20 -56 46 -44 40 -6 50 -8 52 -20 50 -30 78 14 60 72 0 74Z', '#e8655f')}{patch('M2 64C-26 62 -32 34 -14 12 -10 26 -2 24 2 14 -2 -4 10 -14 14 -32 34 4 34 60 2 64Z', '#f0c35c', 2)}</>,
  bolt: <>{patch('M18 -92L-44 8H-8L-26 88 46 -18H8L40 -92Z', '#f3e39a')}{thread('M-70 -30L-48 -14M66 34L48 20M-64 46L-46 34M70 -40L50 -30', '#c9a7e0', 5, 90)}</>,
  wave: <>{patch('M-90 40C-80 -30 -20 -66 40 -40 66 -28 70 4 46 12 34 16 24 4 34 -6 6 -18 -20 6 -16 40Z', '#7fb4c9')}{thread('M-92 58Q-60 40 -30 58T32 58 92 58', '#e4f0f2', 7, 60)}</>,
  thorn: <>{thread('M-78 86C-70 20 -30 10 -34 -60', '#7f9f5a', 9)}{thread('M2 92C-12 30 26 0 6 -82', '#7f9f5a', 10, 50)}{thread('M76 86C70 26 40 0 44 -54', '#7f9f5a', 9, 100)}{patch('M-60 30l-20-10 14 24ZM-34 -14l22-12-16 24ZM8 20l24-8-18 22ZM4 -36l-24-8 18 22ZM58 26l22-12-14 24Z', '#d9e0a0', 2)}</>,
  arrow: <>{thread('M-96 26L30 -8', '#c79a5c', 7)}{patch('M24 -26L72 -20 36 12Z', '#f3e8cc')}{patch('M-96 26l-18-10 4 14-8 12 22-6Z', '#e8655f', 2)}</>,
  drain: <>{thread('M-60 50C-20 70 -40 0 0 -10S50 -60 20 -84', '#8a6aa8', 8)}{thread('M50 60C10 60 40 10 -6 6S-60 -40 -34 -78', '#b0232f', 6, 70)}{patch('M0 -30C-24 -30 -34 -14 -30 4L-18 12V26H18V12L30 4C34 -14 24 -30 0 -30ZM-12 -8a7 7 0 1 1 0 .1ZM12 -8a7 7 0 1 1 0 .1Z', '#f3e8cc', 2.5)}</>,
  peck: <>{patch('M-10 -40l10 26 26-10-14 24 24 14-28 2-2 28-14-24-24 14 10-26-26-8 26-10Z', '#f0c35c')}</>,
  fist: <>{patch('M-16 -84l18 40 34-34-8 44 52-8-34 34 40 26-46 4 14 46-40-26-14 46-18-42-42 24 12-46-46-6 38-24-34-34 46 6Z', '#f0c35c')}{patch('M-8 -38l10 20 18-12-4 22 24 2-18 14 14 18-24-4-6 22-12-20-20 10 4-22-22-6 20-12-10-20 20 6Z', '#e8655f', 2)}</>,
  web: <>{thread('M0 -88V88M-88 0H88M-62 -62L62 62M62 -62L-62 62', '#f3e8cc', 3)}{thread('M0 -30L22 -22 30 0 22 22 0 30 -22 22 -30 0 -22 -22ZM0 -62L46 -46 62 0 46 46 0 62 -46 46 -62 0 -46 -46Z', '#f3e8cc', 3, 90)}</>,
  stone: <>{patch('M-34 -26L4 -42 38 -20 40 18 10 40 -30 30 -44 2Z', '#b9a98f')}{thread('M-70 -40L-54 -30M66 -44L52 -32M-66 48L-50 38M68 46L52 36', '#f3e8cc', 5, 80)}</>,
  ring: <>{thread('M0 -34A34 34 0 1 1 -.1 -34', '#f0c35c', 6)}{thread('M0 -60A60 60 0 1 1 -.1 -60', '#e7a59b', 6, 80)}{thread('M0 -86A86 86 0 1 1 -.1 -86', '#a3c277', 6, 160)}</>,
  sting: <>{patch('M-78 -66L16 6 6 22Z', '#f3e8cc')}{patch('M10 -8C34 -8 44 10 40 26 28 40 6 34 2 18Z', '#a3c277', 2.5)}</>,
  frost: <>{thread('M0 -80V80M-70 -40L70 40M70 -40L-70 40', '#cfe6ee', 7)}{thread('M-16 -62L0 -46 16 -62M-16 62L0 46 16 62M-62 -20L-40 -23 -46 -46M62 20L40 23 46 46M62 -20L40 -23 46 -46M-62 20L-40 23 -46 46', '#cfe6ee', 5, 70)}</>,
  lash: <>{thread('M-94 -50C-30 -80 -50 30 10 0S30 60 92 40', '#a3c277', 11)}{thread('M-90 -50C-30 -80 -50 30 10 0S30 60 88 40', '#e4ecc0', 3, 60)}</>,
  scissors: <>{patch('M-10 -8L74 -58 80 -44 6 8ZM-10 8L74 58 80 44 6 -8Z', '#e9ecdf')}{thread('M-34 -34A18 18 0 1 1 -34.100 -34M-34 34A18 18 0 1 0 -34.100 34', '#b0232f', 7)}</>,
  pull: <>{thread('M0 80C-40 50 40 30 0 0S-40 -50 0 -86', '#9cc3d6', 7)}{patch('M-22 -58L0 -94 22 -58Z', '#9cc3d6')}</>,
  grow: <>{thread('M-40 60C-40 10 -20 0 -24 -50M0 70V-70M40 60C40 10 20 0 24 -50', '#a3c277', 8)}{patch('M-18 -52L0 -88 18 -52ZM-40 -34L-24 -62 -8 -34ZM8 -34L24 -62 40 -34Z', '#dcb25c', 2.5)}</>,
  gone: <>{thread('M0 -70A70 70 0 1 1 -.1 -70', '#f3e8cc', 5)}{thread('M0 -44A44 44 0 1 0 .1 -44', '#dcb25c', 5, 80)}</>,
};

const SPELLS: Record<string, Shown> = { burn: 'fire', kill: 'drain', counter: 'scissors', back: 'pull', grow: 'grow' };

export function Blow({ stands }: { stands: { id: string; spot: { x: number; y: number } }[] }) {
  const { table, el, card } = usePlay<MagicBoard>();
  const { beat, step } = table, own = useRef<HTMLDivElement>(null), [drawn, setDrawn] = useState<Drawn[]>([]), count = useRef(0);
  const before = useRef<{ stack: MagicBoard['stack']; places: Map<string, { x: number; y: number }> } | null>(null);

  const middle = (id: string) => {
    const home = own.current?.parentElement?.getBoundingClientRect(), r = el(`thing:${id}`)?.getBoundingClientRect();
    return home && r?.width ? { x: r.left + r.width / 2 - home.left, y: r.top + r.height * 0.42 - home.top } : null;
  };
  const draw = (some: Omit<Drawn, 'key'>[]) => {
    if (!some.length) return;
    const fresh = some.map((d) => ({ ...d, key: ++count.current }));
    setDrawn((now) => [...now, ...fresh]);
    setTimeout(() => setDrawn((now) => now.filter((d) => !fresh.includes(d))), LASTS + Math.max(...some.map((d) => d.late)));
  };

  useLayoutEffect(() => {
    if (beat?.kind !== 'blow') return;
    const hits = (beat.blows as Hit[] | undefined) ?? [], still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, out: Omit<Drawn, 'key'>[] = [], moved = new Set<string>();
    for (const [from, to, n] of hits) {
      const a = middle(from), b = middle(to), { way, mark } = strikeOf(card(from));
      if (!b) continue;
      if (a && !moved.has(from) && !still) {
        moved.add(from);
        const body = el(`thing:${from}`)?.querySelector<HTMLElement>('.ty-lift'), grow = Number(el(`thing:${from}`)?.style.getPropertyValue('--k')) || 1;
        body?.animate(motion(way, (b.x - a.x) / grow, (b.y - a.y) / grow), { duration: TIME, easing: 'ease-in-out' });
        const own = el(`thing:${from}`);
        own?.setAttribute('data-strikes', '');
        setTimeout(() => own?.removeAttribute('data-strikes'), TIME);
      }
      out.push({ mark, x: b.x, y: b.y, dx: a ? a.x - b.x : 0, dy: a ? a.y - b.y : 0, n: card(to) ? n : null /* a life says itself what it loses */, late: TIME * FELT });
      if (!still) el(`thing:${to}`)?.querySelector<HTMLElement>('.ty-lift, .ty-pole')?.animate([{ transform: 'none' }, { transform: 'translate(5px, 4px) rotate(2deg)' }, { transform: 'translate(-5px, 0) rotate(-2deg)' }, { transform: 'none' }], { duration: 260, delay: TIME * FELT });
    }
    draw(out);
    // One beat, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  // A spell happens: what it did falls on what it was aimed at, which may be gone by now.
  useLayoutEffect(() => {
    const was = before.current, top = was?.stack[0];
    if (step?.kind === 'resolve' && was && top) {
      const { does } = doesOf(top, top.card ? card(top.card) : undefined), mark = SPELLS[does] ?? null;
      if (mark) draw(top.targets.flatMap((t) => { const at = middle(t) ?? was.places.get(t); return at ? [{ mark, ...at, dx: 0, dy: 0, n: null, late: 0 }] : []; }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step?.n]);
  useEffect(() => {
    const ids = [...stands.map((s) => s.id), ...(step?.board.stack ?? []).map((i) => i.id)];
    before.current = { stack: step?.board.stack ?? [], places: new Map(ids.flatMap((id) => { const at = middle(id); return at ? [[id, at] as const] : []; })) };
  });

  return (
    <div ref={own} className="ty-blows" aria-hidden>
      {drawn.map((d) => (
        <span key={d.key} className="ty-blow" data-mark={d.mark} data-flies={FLIES.includes(d.mark) && (d.dx || d.dy) ? '' : undefined}
          style={{ left: d.x, top: d.y, '--dx': `${d.dx}px`, '--dy': `${d.dy}px`, '--late': `${d.late}ms`, '--turn': `${Math.atan2(-d.dy, -d.dx)}rad` } as CSSProperties}>
          <svg viewBox="-100 -100 200 200">{MARKS[d.mark]}</svg>
          {d.n !== null && <b>{d.n}</b>}
        </span>
      ))}
    </div>
  );
}
