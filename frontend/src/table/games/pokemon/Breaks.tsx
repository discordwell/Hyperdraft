/**
 * Knocked Out: the card cracks where it was hit, at the contact, and a moment later it breaks along those very cracks. How its pieces go is
 * the attack's: fire carries them up, water washes them down, a mind draws them into itself. What lay on it goes to the discard pile.
 * It lay there unhurt at 0 for a second and then folded flat, a Basic with 70 HP just like a Pokémon ex (2026-12-29).
 */
import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { layers, painted } from './pictures';
import { lightOf, still, strikeOf } from './strikes';
import type { Card, PkBeat, PokemonBoard, Type } from './types';

type P = readonly [x: number, y: number];
const HIGH = 88 / 63; // of a card as wide as 1
const TAU = Math.PI * 2;
const any = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export interface Broken { from: P; cracks: P[][]; pieces: P[][] }

/** Where it breaks: rays from where it was hit to the edge, and a ring of cracks between them. `way` 1: the blow came from the left. */
export function breaksOf(seed: number, way: 1 | -1, rays: number): Broken {
  const from: P = [0.5 - way * 0.16, HIGH * 0.44];
  const angles = Array.from({ length: rays }, (_, i) => ((i + 0.62 * (any(seed + i, 1) - 0.5)) / rays) * TAU);
  const edge = (a: number): P => {
    const x = Math.cos(a), y = Math.sin(a), far = Math.min(x > 0 ? (1 - from[0]) / x : x < 0 ? -from[0] / x : Infinity, y > 0 ? (HIGH - from[1]) / y : y < 0 ? -from[1] / y : Infinity);
    return [from[0] + x * far, from[1] + y * far];
  };
  const ends = angles.map(edge), ring = ends.map(([x, y], i): P => { const k = 0.34 + 0.24 * any(seed + i, 2); return [from[0] + (x - from[0]) * k, from[1] + (y - from[1]) * k]; });
  const corners = ([[1, HIGH], [0, HIGH], [0, 0], [1, 0]] as const).map((c) => ({ c, a: (Math.atan2(c[1] - from[1], c[0] - from[0]) + TAU) % TAU }));
  const between = (a: number, b: number) => corners.map(({ c, a: at }) => ({ c, off: (((at - a) % TAU) + TAU) % TAU })).filter(({ off }) => off < (((b - a) % TAU) + TAU) % TAU).sort((p, q) => p.off - q.off).map(({ c }): P => c);
  const pieces = angles.flatMap((a, i) => {
    const j = (i + 1) % rays;
    return [[from, ring[i], ring[j]], [ring[i], ends[i], ...between(a, angles[j]), ends[j], ring[j]]];
  });
  return { from, cracks: ends.map((end, i) => [from, ring[i], end]).concat(ring.map((p, i) => [p, ring[(i + 1) % rays]]).filter((_, i) => i % 3 !== 1)), pieces };
}

/** What the blow was made of that hit it last in this move, and the light of it. */
export function hitBy(beats: readonly unknown[], id: string, card: Card | undefined): { type: Type; lit: string } {
  const all = [...(beats as readonly PkBeat[])].reverse(), type = all.find((b) => b.type && (b.on === id || (b.kind === 'strike' && !!b.at?.includes(id))))?.type ?? card?.type ?? 'Colorless';
  const by = all.find((b) => b.kind === 'strike'), strike = by && by.type === type ? strikeOf(by.name, type) : undefined;
  return { type: strike?.of ?? type, lit: strike?.lit ?? lightOf(type) };
}
const seedOf = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7);
const wayOf = (card: Card | undefined): 1 | -1 => (card?.side === 'foe' ? 1 : -1); // theirs stand to the right
const raysOf = (active: boolean) => (active ? 9 : 6);

/** The cracks, from the contact on until it breaks. */
export function Cracks({ id, card, active }: { id: string; card: Card; active: boolean }) {
  const { table: { beats } } = usePlay<PokemonBoard>(), { cracks } = breaksOf(seedOf(id), wayOf(card), raysOf(active));
  return (
    <svg className="pk-cracks" viewBox={`0 0 100 ${HIGH * 100}`} style={{ '--lit': hitBy(beats, id, card).lit } as CSSProperties} aria-hidden>
      {['deep', 'lit'].map((of) => <path key={of} data-of={of} pathLength={1} d={cracks.map((c) => `M${c.map(([x, y]) => `${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join('L')}`).join('')} />)}
    </svg>
  );
}

/** How the pieces go, in card widths: `out` from where it was hit, `push` the way of the blow, `down` (or up); `spin` in degrees, `ends` how large they are then, `apart` how long after the first the last one goes. */
interface Goes { out: number; push: number; down: number; spin: number; ends: number; ms: number; apart: number; into?: true }
const THROWN: Goes = { out: 0.5, push: 0.7, down: 0.95, spin: 170, ends: 0.8, ms: 760, apart: 60 };
const WAYS: Partial<Record<Type, Goes>> = {
  Fire: { out: 0.34, push: 0.14, down: -1.05, spin: 80, ends: 0.2, ms: 900, apart: 170 },
  Water: { out: 0.22, push: 0.34, down: 1.15, spin: 26, ends: 0.72, ms: 760, apart: 130 },
  Grass: { out: 0.4, push: 1.05, down: -0.3, spin: 330, ends: 0.3, ms: 900, apart: 150 },
  Lightning: { out: 1.15, push: 0.3, down: 0.12, spin: 210, ends: 0.42, ms: 560, apart: 0 },
  Psychic: { out: 0.62, push: 0.05, down: -0.12, spin: 200, ends: 0.05, ms: 900, apart: 90, into: true },
  Darkness: { out: 0.3, push: 0.16, down: 1.05, spin: 44, ends: 0.4, ms: 780, apart: 120 },
  Dragon: { out: 0.95, push: 0.5, down: 0.3, spin: 250, ends: 0.5, ms: 720, apart: 30 },
};

/** It breaks. `at`: where it stood. One that is worth two Prize cards goes with more light, and the court feels it. */
export function Shatters({ id, card, at, type, lit }: { id: string; card: Card; at: { x: number; y: number; w: number; h: number }; type: Type; lit: string }) {
  const { el, board } = usePlay<PokemonBoard>(), box = useRef<HTMLDivElement>(null);
  const active = board.you.active === id || board.foe.active === id, way = wayOf(card), great = (card.prizes ?? 1) > 1;
  const { from, pieces } = useMemo(() => breaksOf(seedOf(id), way, raysOf(active)), [id, way, active]);
  const face = useMemo(() => layers(painted(card.art, active ? 360 : 150)), [card.art, active]);
  useLayoutEffect(() => {
    const own = box.current;
    if (!own || typeof own.animate !== 'function') return;
    const goes = WAYS[type] ?? THROWN, w = at.w;
    own.querySelectorAll<HTMLElement>('.pk-piece').forEach((piece, i) => {
      const all = pieces[i], cx = all.reduce((sum, p) => sum + p[0], 0) / all.length - from[0], cy = all.reduce((sum, p) => sum + p[1], 0) / all.length - from[1], far = Math.hypot(cx, cy) || 1;
      const k = 0.75 + 0.5 * any(i, 3), x = (cx / far) * goes.out * k + way * goes.push * k, y = (cy / far) * goes.out * k * 0.7, spin = goes.spin * (any(i, 4) - 0.5) * 2;
      const put = (px: number, py: number, turn: number, size: number) => `translate(${(px * w).toFixed(1)}px, ${(py * w).toFixed(1)}px) rotate(${turn.toFixed(0)}deg) scale(${size})`;
      const parts = put(x * 0.1, y * 0.1, spin * 0.03, 1), half = goes.down > 0 ? goes.down * 0.12 - 0.1 : goes.down * 0.4;
      const frames: Keyframe[] = goes.into
        ? [{ transform: 'none' }, { transform: parts, offset: 0.1 }, { transform: put(x, y + goes.down, spin * 0.5, 0.9), offset: 0.46, easing: 'cubic-bezier(.6, 0, .9, .4)' }, { transform: put(-cx, -cy, spin * 1.4, goes.ends), opacity: 1, offset: 0.96 }, { transform: put(-cx, -cy, spin * 1.4, 0), opacity: 0 }]
        : [{ transform: 'none' }, { transform: parts, offset: 0.1, easing: 'cubic-bezier(.15, .7, .5, 1)' }, { transform: put(x * 0.7, y * 0.7 + half, spin * 0.5, 1 - (1 - goes.ends) * 0.3), opacity: 1, offset: 0.48, easing: 'cubic-bezier(.4, 0, .8, .7)' }, { transform: put(x, y + goes.down, spin, goes.ends), opacity: 0 }];
      piece.animate(frames, { duration: goes.ms * (great ? 1.15 : 1), delay: (goes.apart * i) / pieces.length, fill: 'both' });
    });
    // What lay on it goes to the discard pile.
    const pile = el(`zone:${card.side ?? 'you'}.discard`)?.getBoundingClientRect();
    if (pile?.width) el(`thing:${id}`)?.querySelectorAll<HTMLElement>('.pk-beads .pk-bead:not(.pk-bead-comes)').forEach((bead, i) => {
      const r = bead.getBoundingClientRect(), flies = bead.cloneNode(true) as HTMLElement, to = { x: pile.left + pile.width / 2 - r.left - r.width / 2, y: pile.top + pile.height / 2 - r.top - r.height / 2 };
      if (!r.width || i > 7) return;
      flies.classList.add('pk-bead-spills');
      Object.assign(flies.style, { left: `${r.left - at.x}px`, top: `${r.top - at.y}px`, width: `${r.width}px`, height: `${r.width}px` });
      own.append(flies);
      const hop = at.w * (0.16 + 0.1 * any(i, 6)), side = (any(i, 7) - 0.5) * at.w * 0.5;
      flies.animate([
        { transform: 'none', easing: 'cubic-bezier(.2, .7, .5, 1)' }, { transform: `translate(${side * 0.6}px, ${-hop}px)`, offset: 0.24, easing: 'cubic-bezier(.5, 0, .9, .5)' },
        { transform: `translate(${side}px, 0)`, offset: 0.46, easing: 'cubic-bezier(.5, 0, .3, 1)' }, { transform: `translate(${to.x}px, ${to.y}px) scale(.5)`, opacity: 1, offset: 0.97 }, { transform: `translate(${to.x}px, ${to.y}px) scale(.4)`, opacity: 0 },
      ], { duration: 820, delay: i * 45, fill: 'both' });
    });
    if (great || active) {
      const jolt = great ? 12 : 5;
      for (const part of own.closest('.pk')?.querySelector('.pk-field')?.children ?? []) part.animate(
        [{ translate: '0 0' }, { translate: `${way * jolt}px ${jolt * 0.5}px` }, { translate: `${-way * jolt * 0.6}px ${-jolt * 0.4}px` }, { translate: `${way * jolt * 0.3}px 0` }, { translate: '0 0' }], { duration: great ? 380 : 260, easing: 'ease-out' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (still()) return null;
  const hit = { left: `${(from[0] - 0.5) * at.w}px`, top: `${(from[1] - HIGH / 2) * at.w}px` };
  return (
    <div ref={box} className="pk-breaks" data-great={great ? '' : undefined} style={{ left: at.x, top: at.y, '--w': `${at.w}px`, '--lit': lit } as CSSProperties}>
      <i className="pk-breaks-light" style={hit} />
      {great && <i className="pk-breaks-rays" style={hit} />}
      {pieces.map((piece, i) => {
        const middle = piece.reduce((sum, [x, y]) => [sum[0] + x / piece.length, sum[1] + y / piece.length], [0, 0]);
        return <span key={i} className="pk-piece" style={{ backgroundImage: `linear-gradient(color-mix(in srgb, var(--lit) 26%, transparent), color-mix(in srgb, var(--lit) 26%, transparent))${face ? `, ${face}` : ''}`, clipPath: `polygon(${piece.map(([x, y]) => `${(x * 100).toFixed(1)}% ${((y / HIGH) * 100).toFixed(1)}%`).join(', ')})`, transformOrigin: `${(middle[0] * 100).toFixed(1)}% ${((middle[1] / HIGH) * 100).toFixed(1)}%` }} />;
      })}
      <i className="pk-breaks-flash" />
      <i className="pk-breaks-ring" style={hit} />{great && <i className="pk-breaks-ring" data-second="" style={hit} />}
    </div>
  );
}
