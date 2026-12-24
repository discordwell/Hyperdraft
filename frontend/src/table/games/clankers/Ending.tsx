/**
 * The last page: the crane lets a container down between the two shops, with the words stencilled on it, and whoever struck the last blow
 * jumps onto it. Won, it hangs straight, in your paint and under the lamps. Lost, the chains have torn: it lies as it fell, shot through.
 */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { EndingProps } from '../../module';
import type { Step, Who } from '../../types';
import { crateAt, type Crate } from './crate';
import { Photo } from './Floor';
import { hallFor, sizeOf, type Hall } from './layout';
import { Machine, partsOf } from './Machine';
import { dust, type Paint } from './paints';
import { shopOf, type Card, type Clankers, type Robot } from './types';
import './ending.css';

/** In the hall's units: the container, and how high whoever stands on it may be. */
const SIZES = {
  desk: { w: 700, h: 304, top: 46, plate: 158, foot: 20, words: { y: 27, high: 112 }, tall: 268, chains: 262 },
  phone: { w: 362, h: 284, top: 24, plate: 80, foot: 12, words: { y: 14, high: 56 }, tall: 146, chains: 128 },
} as const;
/** Ms until it is down, and until whoever goes onto it has jumped, and for how long. */
const DOWN = 250, JUMPS = 330, IN_AIR = 430;

type Did = { id: string; robot: Robot } | { id: string; card: Card } | null;
/** The robot that brought the workshop down, or the program that did. */
function strikerOf({ won, did, cause, told, board, table }: EndingProps<Clankers>): Did {
  if (won === null) return null;
  const { robots } = board[won ? 'you' : 'foe'], as = (id: string) => board.cards[id] as Robot;
  const own = did && robots.find((id) => id === did.id || as(id).parts.includes(did.id));
  if (own) return { id: own, robot: as(own) };
  if (did) return did.card.kind === 'program' ? did : null;
  // Theirs was the last word ("lets them through"): it is the one the cause names, and of several the one that went.
  const named = robots.filter((id) => cause.startsWith(as(id).called) || cause.startsWith(as(id).name));
  const went = [...table.steps].reverse().find((s) => s.board.attack)?.board.attack?.lanes.map((l) => l.attacker) ?? [];
  const id = named.find((r) => typeof told === 'string' && told.includes(as(r).called)) ?? named.find((r) => went.includes(r)) ?? named[0];
  return id ? { id, robot: as(id) } : null;
}

const crateOf = (hall: Hall, text: string, won: boolean | null, board: Clankers): Crate =>
  ({ ...SIZES[hall.phone ? 'phone' : 'desk'], text, shop: won === null ? 'none' : shopOf(board.cards[board.you.core]?.name), fell: won === false });
const sharp = (hall: Hall): number => hall.s * Math.min(2, window.devicePixelRatio || 1);

/** While they go down on their knees, so that it is there when the words are due. */
export function paintAhead(steps: readonly Step<Clankers>[]): void {
  const last = steps[steps.length - 1]?.board, box = document.querySelector('.clk');
  if (!last || !box?.clientWidth || (last.you.workshop > 0 && last.foe.workshop > 0)) return; // somebody gave up
  const hall = hallFor(box.clientWidth, box.clientHeight), won = last.you.workshop > 0;
  setTimeout(() => crateAt(crateOf(hall, won ? 'You won' : 'You lost', won, last), sharp(hall)), 160);
}

function Container({ of, k }: { of: Crate; k: number }) {
  const own = useRef<HTMLCanvasElement>(null), { w, h, text, shop, fell } = of;
  useLayoutEffect(() => {
    const el = own.current, g = el?.getContext?.('2d'), got = g && crateAt(of, k);
    if (!el || !got) return;
    [el.width, el.height] = [got.width, got.height];
    g.drawImage(got, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, text, shop, fell, k]);
  return <canvas ref={own} aria-hidden />;
}

function Stands({ hall, ...all }: EndingProps<Clankers> & { hall: Hall }) {
  const { won, words, cause, told, record, again, decks, back, seen, board } = all;
  const { el } = usePlay<Clankers>(), { s, phone } = hall, size = SIZES[phone ? 'phone' : 'desk'], fell = won === false;
  const fig = useRef<HTMLDivElement>(null), air = useRef<HTMLCanvasElement>(null);
  const [striker] = useState(() => strikerOf(all)), side: Who = won ? 'you' : 'foe', robot = striker && 'robot' in striker ? striker.robot : null;
  const { w, h } = robot ? sizeOf(robot, { h: size.tall, wide: size.w * 0.62 }) : { w: phone ? 92 : 178, h: phone ? 78 : 150 };
  const foot = hall.bench - (phone ? -34 : 6), y = foot - size.h, mid = hall.mid;

  useLayoutEffect(() => {
    // It is one and the same: whoever stands up there is not on the floor as well.
    const floor = striker && el(`thing:${striker.id}`), from = floor?.querySelector('.clk-whole')?.getBoundingClientRect();
    if (robot && floor) floor.style.visibility = 'hidden';
    const g = air.current?.getContext?.('2d'), pan = ((mid / hall.w) * 2 - 1) * 0.7;
    let frame = 0;
    if (!seen) {
      const down = still() ? 0 : DOWN / 1000, up = (JUMPS + IN_AIR) / 1000;
      if (fell) say('chain', { gain: 5 });
      say('thud', { after: down, gain: fell ? 6 : 3, pitch: -4, pan });
      if (fell) say('hull', { after: down, gain: -5, pitch: -5, pan });
      if (robot && !still()) say('thud', { after: up, gain: -2, pan });
    }
    if (!seen && !still()) {
      const to = fig.current?.querySelector('.clk-whole')?.getBoundingClientRect();
      if (from?.width && to?.width && fig.current?.animate) {
        const x = from.left + from.width / 2 - to.left - to.width / 2, dy = from.bottom - to.bottom, was = from.height / to.height, high = Math.min(dy, 0) - (phone ? 46 : 110) * s;
        const at = (offset: number, X: number, Y: number, size_: string, easing = 'linear'): Keyframe => ({ offset, transform: `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) scale(${size_})`, easing });
        const ms = JUMPS + IN_AIR + 220, a = (t: number) => t / ms;
        fig.current.animate([
          at(0, x, dy, `${was}`), at(a(JUMPS - 130), x, dy, `${was}`, 'ease-out'), at(a(JUMPS), x, dy, `${was * 1.06}, ${was * 0.86}`, 'cubic-bezier(.2, .7, .5, 1)'),
          at(a(JUMPS + IN_AIR * 0.52), x * 0.42, high, '1', 'cubic-bezier(.5, 0, .8, .4)'), at(a(JUMPS + IN_AIR), 0, 0, '1.06, .88', 'ease-out'), at(1, 0, 0, '1'),
        ], { duration: ms, fill: 'backwards' });
      }
      const puffs: [number, Paint][] = [-1, 1].map((way) => [DOWN / 1000, dust({ x: mid + way * size.w * 0.46, y: foot }, size.w * 0.4, fell ? 1.2 : 0.8)]);
      if (robot && from?.width) puffs.push([(JUMPS + IN_AIR) / 1000, dust({ x: mid, y: y - size.top * 0.35 }, w, 0.7)]);
      const began = performance.now(), sheet = air.current;
      if (g && sheet) {
        [sheet.width, sheet.height] = [Math.ceil(hall.w * s), Math.ceil(hall.h * s)];
        const tick = () => {
          const t = (performance.now() - began) / 1000;
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, sheet.width, sheet.height);
          g.setTransform(s, 0, 0, s, 0, 0);
          if (puffs.filter(([wait, paint]) => t < wait || paint(g, t - wait)).length) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      }
    }
    return () => {
      cancelAnimationFrame(frame);
      if (floor) floor.style.visibility = '';
    };
    // Once, as it comes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const box = (x: number, top: number, bw: number, bh: number): CSSProperties => ({ left: x * s, top: top * s, width: bw * s, height: bh * s });
  return (
    <div className="clk-end" data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-phone={phone ? '' : undefined} style={{ '--s': s } as CSSProperties}>
      {!fell && <i className="clk-end-lamp" style={box(mid - size.w * 0.85, hall.girder, size.w * 1.7, foot + (phone ? 10 : 30) - hall.girder)} />}
      <div className="clk-end-chains" style={{ ...box(mid - size.chains - 40, hall.girder - 12, size.chains * 2 + 80, y - size.top * 0.4 - hall.girder + 12), '--off': `${size.chains * s}px` } as CSSProperties}><i className="clk-chain" /><i className="clk-chain" /></div>
      <i className="clk-end-shade" style={box(mid - size.w * 0.56, foot - (phone ? 10 : 24), size.w * 1.12, phone ? 24 : 56)} />
      <div className="clk-end-lies">
        <div className="clk-end-crate" style={box(mid - size.w / 2, y - size.top, size.w, size.h + size.top)}>
          <h2 aria-label={words}><Container of={crateOf(hall, words, won, board)} k={sharp(hall)} /></h2>
          <div className="clk-end-plate" style={box(0, size.top + size.plate, size.w, size.h - size.plate - size.foot)}>
            <div className="clk-end-why"><p>{cause}</p>{told && <p>{told}</p>}{record}</div>
            <div className="clk-end-ways"><span className="clk-end-switch">{again}</span><span>{decks}{back}</span></div>
          </div>
        </div>
        {striker && (
          <div ref={fig} className="clk-end-did" style={box(mid - w / 2, y - size.top * 0.46 - h, w, h)}>
            {robot ? <Machine robot={robot} parts={partsOf(board, robot)} w={w * s} h={h * s} way={side === 'you' ? -1 : 1} /> : <Photo card={(striker as { card: Card }).card} />}
          </div>
        )}
      </div>
      <canvas ref={air} className="clk-end-air" aria-hidden />
    </div>
  );
}

export function Ending(props: EndingProps<Clankers>) {
  const own = useRef<HTMLDivElement>(null), [hall, setHall] = useState<Hall | null>(null);
  useLayoutEffect(() => {
    const measure = () => setHall(hallFor(own.current?.clientWidth || 1280, own.current?.clientHeight || 720));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return <div ref={own} className="clk-ending">{hall && <Stands key={`${hall.phone}`} {...props} hall={hall} />}</div>;
}
