/** What a creature's blow and a spell look like where they land. Nothing here decides anything: the board has the numbers. */
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePlay } from '../kit';
import { still } from '../kit/motion';
import { LANDS, doesOf, goes, strikeOf, type Does, type Hit, type Mark } from './strikes';
import type { MagicBoard } from './shape';

const TIME = 560, STAYS = 620; // ms a blow takes, and its mark stays
const NAVY = '#14243c', CREAM = '#fff6e2', RED = '#d5302c', GOLD = '#f2b632', TEAL = '#1fa3b4', GREEN = '#3c9a5a', VIOLET = '#6a4bb0';

const after = (ms: number) => ({ '--after': `${ms}ms` }) as CSSProperties;
/** A stroke that is drawn, on a dark edge; a shape that bursts in; and one that snaps shut from above or below. */
const cut = (d: string, colour: string, width = 13, late = 0) => [NAVY, colour].map((c, i) => <path key={d + c} className="mx-m-cut" pathLength={1} d={d} fill="none" stroke={c} strokeWidth={i ? width : width + 9} strokeLinecap="round" strokeLinejoin="round" style={after(late)} />);
const pop = (d: string, colour: string, late = 0, edge = 6) => <path key={d} className="mx-m-pop" d={d} fill={colour} stroke={NAVY} strokeWidth={edge} strokeLinejoin="round" style={after(late)} />;
const star = (points: number, out: number, into: number, turn = 0) => `M${Array.from({ length: points * 2 }, (_, i) => { const a = turn + (i * Math.PI) / points, r = i % 2 ? into : out * (i % 4 ? 0.82 : 1); return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; }).join('L')}Z`;
const teeth = (way: 1 | -1) => `M-74 ${-70 * way}H74V${-34 * way}${[50, 26, 0, -26, -50].map((x) => `L${x + 12} ${4 * way}L${x} ${-30 * way}`).join('')}L-74 ${-34 * way}Z`;
const jaws = (colour: string) => <><path className="mx-m-jaw" d={teeth(1)} fill={colour} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" /><path className="mx-m-jaw" data-low="" d={teeth(-1)} fill={colour} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" /></>;

const FLAME = 'M4 88C-62 84 -78 30 -44 -8C-42 16 -30 20 -24 8C-38 -36 -4 -58 -2 -96C28 -70 58 -46 46 0C58 -4 62 -18 62 -30C92 20 74 84 4 88Z';
const MARKS: Record<Mark | Does, ReactNode> = {
  blade: <>{cut('M-84 66Q-6 14 82 -74', CREAM, 17)}{cut('M-54 78Q14 36 88 -34', GOLD, 7, 70)}</>,
  cross: <>{cut('M-80 72Q0 10 78 -76', CREAM, 12)}{cut('M80 72Q0 10 -78 -76', CREAM, 12, 90)}{pop(star(4, 30, 8), RED, 130, 4)}</>,
  claws: <>{cut('M-56 -72Q-34 0 -66 74', RED, 14)}{cut('M-4 -82Q16 0 -10 84', RED, 15, 45)}{cut('M48 -72Q68 0 40 74', RED, 14, 90)}</>,
  jaws: jaws(CREAM),
  fangs: <>{pop('M-46 -58Q-30 -64 -18 -54L-32 34ZM46 -58Q30 -64 18 -54L32 34Z', CREAM)}{pop('M-32 40c16 20 14 36 0 38s-16 -18 0 -38ZM32 40c16 20 14 36 0 38s-16 -18 0 -38Z', RED, 120)}</>,
  fire: <>{pop(FLAME, RED)}{pop('M4 74C-34 70 -40 34 -18 10C-14 28 -2 26 2 14C0 -8 14 -20 16 -38C44 0 44 68 4 74Z', GOLD, 60, 0)}</>,
  spark: <>{pop('M26 -96L-54 10H-10L-34 96L58 -20H12L50 -96Z', GOLD)}{cut('M-84 -36L-62 -20M84 34L62 20M-78 58L-56 42M84 -48L64 -34', CREAM, 8, 80)}</>,
  smash: <>{pop(star(9, 94, 44, 0.2), GOLD)}{pop(star(7, 54, 24, 0.5), RED, 60, 4)}</>,
  arrow: <>{cut('M-94 0H40', '#a7642e', 10)}{pop('M28 -26L84 0L28 26L40 0Z', CREAM)}{pop('M-94 0l-14 -20h26l16 20l-16 20h-26Z', RED, 0, 4)}</>,
  thorns: <>{cut('M-84 90C-76 20 -30 24 -40 -66', GREEN, 14)}{cut('M4 94C-14 30 30 10 6 -88', GREEN, 15, 45)}{cut('M84 90C76 24 38 10 46 -62', GREEN, 14, 90)}{pop('M-62 34l-26 -8 18 26ZM-42 -22l26 -16 -14 30ZM12 26l28 -12 -18 28ZM2 -36l-28 -8 20 26ZM64 28l26 -14 -16 28Z', CREAM, 120, 4)}</>,
  wave: <>{pop('M-96 48C-88 -34 -22 -78 44 -48C76 -32 80 8 50 16C34 20 24 6 36 -8C6 -22 -20 8 -14 48Z', TEAL)}{cut('M-94 72Q-62 50 -30 72T32 72T94 72', CREAM, 9, 80)}</>,
  light: <>{pop(star(8, 98, 20), CREAM)}{pop(star(4, 60, 16, Math.PI / 4), GOLD, 60, 0)}</>,
  goo: <>{pop('M-70 -8C-78 -52 -30 -76 0 -58C34 -84 82 -48 68 -8C92 22 66 58 40 48C34 88 14 88 8 54C-2 70 -20 68 -22 50C-62 66 -92 26 -70 -8Z', GREEN)}{pop('M-34 -34c8 -12 24 -14 30 -8c-6 14 -22 18 -30 8Z', CREAM, 60, 0)}</>,
  sting: <>{pop('M-86 -74L20 6L4 24Z', CREAM)}{pop('M8 -14C46 -20 60 14 48 40C36 62 -2 54 -2 24Z', VIOLET, 90)}</>,
  chill: <>{pop('M-66 82C-84 -20 -52 -88 0 -88S84 -20 66 82L40 58L20 84L0 60L-20 84L-40 58Z', '#dfe6f7')}{pop('M-28 -34a13 18 0 1 0 .1 0ZM28 -34a13 18 0 1 0 .1 0ZM0 6a12 20 0 1 0 .1 0Z', NAVY, 70, 0)}</>,
  gears: <>{pop(star(12, 90, 62), '#b9c4cc')}{pop('M0 -34A34 34 0 1 1 -.1 -34Z', GOLD, 60)}</>,
  burn: <>{pop(FLAME, RED)}{pop('M4 74C-34 70 -40 34 -18 10C-14 28 -2 26 2 14C0 -8 14 -20 16 -38C44 0 44 68 4 74Z', GOLD, 60, 0)}</>,
  kill: <>{pop('M0 -84C-56 -84 -80 -44 -72 -4C-70 16 -52 22 -48 34V66H48V34C52 22 70 16 72 -4C80 -44 56 -84 0 -84Z', CREAM)}{pop('M-34 -26a18 20 0 1 0 .1 0ZM34 -26a18 20 0 1 0 .1 0ZM0 14l-10 22h20Z', NAVY, 70, 0)}</>,
  stop: <>{cut('M-66 -66L66 66', RED, 20)}{cut('M66 -66L-66 66', RED, 20, 90)}</>,
  back: <>{pop('M0 -92L62 -22H28V84H-28V-22H-62Z', TEAL)}</>,
  grow: <>{pop('M0 -92L70 -18H34L70 26H-70L-34 -18H-70Z', GREEN)}{pop('M-20 38H20V88H-20Z', GREEN, 50)}</>,
  hold: <>{pop('M0 -84A84 84 0 1 1 -.1 -84ZM0 -52A52 52 0 1 0 .1 -52Z', TEAL)}{cut('M-50 50L50 -50', TEAL, 24, 60)}</>,
};

interface Drawn {
  key: number;
  mark: Mark | Does;
  /** Where it lands, and from where it is thrown, in pixels of the board. */
  x: number;
  y: number;
  from: { x: number; y: number } | null;
  n: number | null;
  late: number;
}

export function Blows() {
  const { table, el, card, board } = usePlay<MagicBoard>();
  const { beat, step } = table;
  const own = useRef<HTMLDivElement>(null), count = useRef(0);
  const [drawn, setDrawn] = useState<Drawn[]>([]);
  const lay = (id: string) => {
    const home = own.current?.getBoundingClientRect(), r = el(`thing:${id}`)?.getBoundingClientRect();
    return home && r?.width ? { x: r.left + r.width / 2 - home.left, y: r.top + r.height / 2 - home.top, w: r.width, h: r.height } : null;
  };
  const draw = (some: Omit<Drawn, 'key'>[]) => {
    const fresh = some.map((d) => ({ ...d, key: ++count.current }));
    if (!fresh.length) return;
    setDrawn((now) => [...now, ...fresh]);
    setTimeout(() => setDrawn((now) => now.filter((d) => !fresh.includes(d))), Math.max(...fresh.map((d) => d.late)) + STAYS);
  };

  // A blow: everybody in the lane goes at the first it hits, and each leaves its mark.
  useLayoutEffect(() => {
    if (beat?.kind !== 'blow') return;
    const moved = new Set<string>();
    draw((beat.blows as Hit[]).flatMap(([from, to, n]) => {
      const a = lay(from), b = lay(to), { way, mark } = strikeOf(card(from));
      if (!b) return [];
      const thing = el(`thing:${from}`), body = thing?.querySelector<HTMLElement>('.mx-unit-in');
      if (a && body && !moved.has(from) && !still()) {
        moved.add(from);
        const far = Math.hypot(b.x - a.x, b.y - a.y) || 1, near = Math.max(0.2, 1 - (Math.min(b.h, b.w) * 0.42 + a.h * 0.3) / far);
        body.animate(goes(way, (b.x - a.x) * near, (b.y - a.y) * near), { duration: TIME, easing: 'ease-in-out' });
        thing!.animate([{ zIndex: 30 }, { zIndex: 30 }], { duration: TIME });
      }
      const hit = el(`thing:${to}`)?.querySelector<HTMLElement>('.mx-unit-in, .mx-life');
      if (a && !still()) {
        const far = Math.hypot(b.x - a.x, b.y - a.y) || 1, push = 12 * Math.min(2, 0.7 + n / 6);
        hit?.animate([{ translate: '0 0' }, { translate: `${((b.x - a.x) / far) * push}px ${((b.y - a.y) / far) * push}px`, offset: 0.25 }, { translate: `${((a.x - b.x) / far) * push * 0.3}px 0`, offset: 0.6 }, { translate: '0 0' }], { duration: 300, delay: TIME * LANDS, composite: 'add' });
      }
      return [{ mark, x: b.x, y: b.y, from: way === 'throw' ? a : null, n, late: TIME * LANDS }];
    }));
    // One beat, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  // A spell or an ability happens: its mark falls on what it was aimed at, which may be gone by now.
  const before = useRef<{ stack: MagicBoard['stack']; stood: Map<string, { x: number; y: number }> }>({ stack: [], stood: new Map() });
  useLayoutEffect(() => {
    const top = before.current.stack[0], does = step?.kind === 'resolve' && top ? doesOf(top, top.card ? card(top.card) : undefined) : null;
    if (does) {
      draw(top.targets.flatMap((t) => {
        const at = lay(t) ?? before.current.stood.get(t);
        return at ? [{ mark: does, x: at.x, y: at.y, from: does === 'burn' ? before.current.stood.get(top.id) ?? null : null, n: null, late: does === 'burn' ? 240 : 0 }] : [];
      }));
    }
    const { stack } = board, aimed = stack.length ? [stack[0].id, ...stack[0].targets] : [];
    before.current = { stack, stood: new Map(aimed.flatMap((id) => { const at = lay(id); return at ? [[id, at] as const] : []; })) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step?.n]);

  return (
    <div ref={own} className="mx-blows" aria-hidden>
      {drawn.map((d) => (
        <span key={d.key} className="mx-blow" data-thrown={d.from ? '' : undefined} style={{
          left: d.x, top: d.y, '--late': `${d.late}ms`,
          ...(d.from && { '--dx': `${d.from.x - d.x}px`, '--dy': `${d.from.y - d.y}px`, '--turn': `${d.mark === 'arrow' ? Math.atan2(d.y - d.from.y, d.x - d.from.x) : 0}rad` }),
        } as CSSProperties}>
          <svg viewBox="-110 -110 220 220">{MARKS[d.mark]}</svg>
          {d.n !== null && <b>{d.n}</b>}
        </span>
      ))}
    </div>
  );
}
