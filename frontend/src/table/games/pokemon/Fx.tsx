/** What happens inside a move, one thing after another: a coin, a blow, a Knock Out, a Prize card taken, the cards the other side shows. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { pic, usePlay } from '../../kit';
import { Back, COLOURS, CONDITIONS, Coin, Glyph } from './signs';
import type { PkBeat, PokemonBoard, Type } from './types';

/** How the Pokémon stand once the beats up to now have happened. */
export interface SoFar {
  left: Map<string, number>;
  fallen: Set<string>;
  prizes: Record<'you' | 'foe', number>;
  hands: Record<'you' | 'foe', number>;
}

export function useSoFar(): SoFar {
  const { table } = usePlay<PokemonBoard>();
  const { coming, beat } = table;
  return useMemo(() => {
    const so: SoFar = { left: new Map(), fallen: new Set(), prizes: { you: 0, foe: 0 }, hands: { you: 0, foe: 0 } };
    if (!coming || !beat) return so;
    for (const b of coming.beats as unknown as PkBeat[]) {
      if (b.on !== undefined && b.left !== undefined) so.left.set(b.on, b.left);
      if (b.kind === 'ko' && b.on) so.fallen.add(b.on);
      if (b.kind === 'prize' && b.seat) so.prizes[b.seat] += b.n ?? 0;
      if (b.seat && (b.kind === 'draw' || b.kind === 'find' || b.kind === 'recover' || b.kind === 'prize')) so.hands[b.seat] += b.n ?? 0;
      if (b.seat && b.kind === 'discard') so.hands[b.seat] -= b.n ?? 0;
      if ((b as unknown) === beat) break;
    }
    return so;
  }, [coming, beat]);
}

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

const LASTS = 1150;

/** Each is drawn until it has run out, also when the next has begun. */
export function Fx() {
  const { table } = usePlay<PokemonBoard>();
  const { coming, beat } = table;
  const [on, setOn] = useState<{ key: string; beat: PkBeat }[]>([]);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useLayoutEffect(() => {
    if (!coming || !beat) return;
    const key = `${coming.n}.${coming.beats.indexOf(beat)}`;
    setOn((was) => (was.some((x) => x.key === key) ? was : [...was, { key, beat: beat as unknown as PkBeat }]));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setOn((was) => was.filter((x) => x.key !== key));
    }, LASTS);
    timers.current.add(timer);
  }, [coming, beat]);
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);
  return <div className="pk-fx" aria-hidden>{on.map((x) => <Happening key={x.key} beat={x.beat} />)}</div>;
}

function Happening({ beat }: { beat: PkBeat }): ReactNode {
  switch (beat.kind) {
    case 'flip': return <Flip beat={beat} />;
    case 'damage': return <Blow beat={beat} />;
    case 'counters': case 'poison': case 'burn': case 'recoil': return <Said on={beat.on} words={`−${beat.n}`} way="hurt" type={beat.kind === 'burn' ? 'Fire' : 'Psychic'} />;
    case 'heal': return <Said on={beat.on} words={`+${beat.n}`} way="heal" />;
    case 'status': return <Said on={beat.on} words={named(beat.status)} way="status" status={named(beat.status)} />;
    case 'shrug': case 'well': return <Said on={beat.on} words={`Not ${named(beat.status).toLowerCase()}`} way="heal" />;
    case 'ko': return <Fall beat={beat} />;
    case 'prize': return <Fly from={`pk:prizes:${beat.seat}`} to={`pk:hand:${beat.seat}`} beat={beat} big />;
    case 'draw': return <Fly from={`zone:${beat.seat}.deck`} to={`pk:hand:${beat.seat}`} beat={beat} />;
    case 'find': case 'recover': case 'discard': case 'mulligan': return <Shown beat={beat} />;
    default: return null;
  }
}

const named = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

function Flip({ beat }: { beat: PkBeat }) {
  return <div className="pk-flip"><Coin heads={!!beat.heads} /><b>{beat.heads ? 'Heads' : 'Tails'}</b></div>;
}

/** Where an element stands, once: what is drawn there does not follow it. */
function useSpot(key: string | undefined): { x: number; y: number; w: number; h: number } | null {
  const { el } = usePlay();
  const [spot, setSpot] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const r = key ? el(key)?.getBoundingClientRect() : undefined;
    if (r?.width) setSpot({ ...mid(r), w: r.width, h: r.height });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return spot;
}

/** The attacker goes at its target, and its element bursts there. */
function Blow({ beat }: { beat: PkBeat }) {
  const { el } = usePlay();
  const spot = useSpot(`thing:${beat.on}`);
  useLayoutEffect(() => {
    if (still()) return;
    const by = beat.by ? el(`thing:${beat.by}`) : null;
    const on = beat.on ? el(`thing:${beat.on}`) : null;
    if (!by || !on || typeof by.animate !== 'function') return;
    const a = mid(by.getBoundingClientRect());
    const b = mid(on.getBoundingClientRect());
    const dx = (b.x - a.x) * 0.42;
    const dy = (b.y - a.y) * 0.42;
    by.animate(
      [{ transform: 'none', zIndex: 30 }, { transform: `translate(${-dx * 0.16}px, ${-dy * 0.16}px)`, offset: 0.18, zIndex: 30 }, { transform: `translate(${dx}px, ${dy}px)`, offset: 0.42, zIndex: 30 }, { transform: 'none', zIndex: 30 }],
      { duration: 520, easing: 'cubic-bezier(.4,0,.3,1)' },
    );
    const away = b.x >= a.x ? 1 : -1;
    on.animate(
      [{ transform: 'none' }, { transform: `translate(${away * 16}px, 3px) rotate(${away * 2.5}deg)`, filter: 'brightness(2)' }, { transform: `translate(${-away * 7}px, 0)` }, { transform: `translate(${away * 4}px, 0)` }, { transform: 'none' }],
      { duration: 380, delay: 210, easing: 'ease-out' },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!spot) return null;
  return <Burst at={spot} type={beat.type ?? 'Colorless'} words={`${beat.n}`} note={beat.weak && beat.n ? '×2' : undefined} late={0.2} />;
}

function Burst({ at, type, words, note, late = 0 }: { at: { x: number; y: number; w: number }; type: Type; words: string; note?: string; late?: number }) {
  const parts = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.2;
    const far = 0.55 + ((i * 37) % 10) / 16;
    return { dx: Math.cos(a) * far, dy: Math.sin(a) * far, s: 0.7 + ((i * 53) % 10) / 12, r: (i * 71) % 180 };
  }), []);
  return (
    <div className="pk-burst" style={{ left: at.x, top: at.y, '--w': `${at.w}px`, '--bead': COLOURS[type], animationDelay: `${late}s`, '--late': `${late}s` } as CSSProperties}>
      <svg viewBox="-100 -100 200 200" className="pk-star"><path d={star(12, 96, 54)} fill="var(--bead)" /><path d={star(12, 70, 36)} fill="#fff" /></svg>
      {parts.map((p, i) => <i key={i} style={{ '--dx': p.dx, '--dy': p.dy, '--s': p.s, '--r': `${p.r}deg` } as CSSProperties}><Glyph type={type} /></i>)}
      <b>{words}{note && <em>{note}</em>}</b>
    </div>
  );
}

function star(points: number, out: number, into: number): string {
  return `M${Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? into : out * (i % 4 ? 0.82 : 1);
    const a = (i / (points * 2)) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join('L')}Z`;
}

function Said({ on, words, way, type, status }: { on?: string; words: string; way: string; type?: Type; status?: string }) {
  const spot = useSpot(`thing:${on}`);
  if (!spot) return null;
  return (
    <div className="pk-said" data-way={way} style={{ left: spot.x, top: spot.y, '--bead': type ? COLOURS[type] : CONDITIONS[status ?? '']?.colour } as CSSProperties}>
      {status && <i>{CONDITIONS[status]?.sign}</i>}{words}
    </div>
  );
}

function Fall({ beat }: { beat: PkBeat }) {
  const spot = useSpot(`thing:${beat.on}`);
  if (!spot) return null;
  return <div className="pk-out" style={{ left: spot.x, top: spot.y }}>KO</div>;
}

/** Cards that go from one place to another, their backs up unless they may be seen. */
function Fly({ from, to, beat, big = false }: { from: string; to: string; beat: PkBeat; big?: boolean }) {
  const { el } = usePlay();
  const box = useRef<HTMLDivElement>(null);
  const cards = Array.from({ length: Math.min(beat.n ?? 1, 7) }, (_, i) => beat.arts?.[i] ?? null);
  useLayoutEffect(() => {
    const a = el(from)?.getBoundingClientRect();
    const b = el(to)?.getBoundingClientRect();
    if (!a || !b || !box.current) return;
    const p = mid(a);
    const q = mid(b);
    const centre = { x: window.innerWidth / 2, y: window.innerHeight * 0.42 };
    [...box.current.children].forEach((card, i, all) => {
      if (typeof card.animate !== 'function') return;
      const side = (i - (all.length - 1) / 2) * 60;
      const steps: Keyframe[] = big
        ? [{ transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(.35)`, opacity: 1 },
          { transform: `translate(${centre.x + side * 2.6}px, ${centre.y}px) translate(-50%, -50%) scale(1.15)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${centre.x + side * 2.6}px, ${centre.y}px) translate(-50%, -50%) scale(1.15)`, opacity: 1, offset: 0.7 },
          { transform: `translate(${q.x + side * 0.4}px, ${q.y}px) translate(-50%, -50%) scale(.5)`, opacity: 0.4 }]
        : [{ transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(.45)`, opacity: 1 },
          { transform: `translate(${q.x + side * 0.4}px, ${q.y}px) translate(-50%, -50%) scale(.4)`, opacity: 0.5 }];
      card.animate(steps, { duration: big ? 900 : 420, delay: i * (big ? 90 : 45), easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={box} className="pk-flying">{cards.map((art, i) => <div key={i}>{art ? <img src={pic(art, 200)} alt="" /> : <Back />}</div>)}</div>;
}

/** Cards the other side takes, shows or throws away: held up between the two for a moment. */
function Shown({ beat }: { beat: PkBeat }) {
  const word = { find: 'Takes', recover: 'Takes back', discard: 'Throws away', mulligan: 'No Basic Pokémon: seven new cards' }[beat.kind as 'find'];
  const arts = beat.arts ?? [];
  return (
    <div className="pk-shown" data-kind={beat.kind}>
      <small>{word}</small>
      <div>{arts.length ? arts.map((a, i) => <img key={i} src={pic(a, 200)} alt={beat.names?.[i] ?? ''} />) : Array.from({ length: beat.n ?? 1 }, (_, i) => <Back key={i} />)}</div>
    </div>
  );
}
