/** Pictures of the world, drawn by scripts/minecraft-art, and the small signs beside the numbers. */
import type { CSSProperties, ReactNode } from 'react';
import art from './art.json';
import type { Mats, Stuff } from './board';
import { STUFFS } from './board';

const THINGS = art.things as unknown as Record<string, [number, number, number, number]>;
export const WORLD = art.world;
export const slug = (name: string) => name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const picture = (name: string) => `/minecraft/${slug(name)}.webp`;

/**
 * A figure standing in the world: its foot is at the middle of its box, `--u` is the size of a unit. All of them are drawn
 * looking to the right; `flip` turns them round.
 */
export function Sprite({ of, flip, className = '', children }: { of: string; flip?: boolean; className?: string; children?: ReactNode }) {
  const [w, h, x, y] = THINGS[slug(of)] ?? [24, 24, 12, 2];
  return (
    <span className={`mc-sprite ${className}`} data-flip={flip ? '' : undefined} style={{ '--w': w, '--h': h, '--fx': x, '--fy': y } as CSSProperties}>
      <img src={picture(of)} alt="" draggable={false} decoding="async" />
      {children}
    </span>
  );
}

/** How wide and high a figure is, in units. */
export const sizeOf = (name: string): [number, number] => {
  const [w, h] = THINGS[slug(name)] ?? [24, 24];
  return [w, h];
};

/** The same picture inside a box of its own: on a card, in the wiki. */
export function Picture({ of, className = '', flip }: { of: string; className?: string; flip?: boolean }) {
  return <img className={`mc-picture ${className}`} data-flip={flip ? '' : undefined} src={picture(of)} alt="" draggable={false} decoding="async" />;
}

export function Bit({ of, className = '' }: { of: Stuff; className?: string }) {
  return <img className={`mc-bit ${className}`} src={picture(`stuff ${of}`)} alt={of} title={of} draggable={false} />;
}

/** "2 wood" as two logs. */
export function Bits({ of, lack }: { of: Mats; lack?: Mats }) {
  return (
    <span className="mc-bits">
      {STUFFS.flatMap((s) => Array.from({ length: of[s] ?? 0 }, (_, i) => (
        <Bit key={`${s}${i}`} of={s} className={lack && i >= (of[s] ?? 0) - (lack[s] ?? 0) ? 'mc-lack' : ''} />
      )))}
    </span>
  );
}

/** Signs on a grid of small squares, like everything else here. */
const SIGNS: Record<string, string[]> = {
  sword: ['.......##', '......###', '.....###.', '....###..', '#..###...', '.####....', '..##.....', '.#.##....', '##..#....'],
  heart: ['.##...##.', '####.####', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  shield: ['#########', '#########', '#########', '#########', '#########', '.#######.', '.#######.', '..#####..', '....#....'],
  drop: ['....#....', '....#....', '...###...', '..#####..', '..#####..', '.#######.', '.#######.', '.#######.', '..#####..'],
  Worker: ['.######..', '......##.', '.....#.##', '....#...#', '...#....#', '..#.....#', '.#.......', '#........', '.........'],
  Quick: ['.....##..', '....##...', '...##....', '..######.', '.....##..', '....##...', '...##....', '..##.....', '..#......'],
  Ranged: ['....#####', '......###', '.....#.##', '....#...#', '...#....#', '#.#......', '##.......', '###......', '.........'],
  Reach: ['....#....', '...###...', '..#####..', '.#.###.#.', '...###...', '...###...', '...###...', '.........', '#########'],
  Flies: ['##.....##', '###...###', '####.####', '#########', '.#######.', '..#####..', '...###...', '..#...#..', '.........'],
  Climbs: ['...####..', '..#....#.', '..#....#.', '.#....###', '#......#.', '...##....', '...##....', '...##....', '...##....'],
  Digs: ['#...#...#', '.#..#..#.', '..#####..', '..#####..', '#########', '..#####..', '..#####..', '.#..#..#.', '#...#...#'],
  Burns: ['....#....', '...##....', '...###...', '..####.#.', '.#######.', '.########', '.###.####', '.##...##.', '..##.##..'],
  Glows: ['....#....', '.#..#..#.', '...###...', '..#####..', '#########', '..#####..', '...###...', '.#..#..#.', '....#....'],
  Bed: ['.........', '#........', '#.##.....', '#########', '#########', '#.......#', '#.......#', '.........', '.........'],
  sun: ['....#....', '.#.....#.', '...###...', '..#####..', '#.#####.#', '..#####..', '...###...', '.#.....#.', '....#....'],
  moon: ['...####..', '.####....', '.###.....', '###......', '###......', '###......', '.###....#', '.#######.', '...####..'],
  sleep: ['######...', '....#....', '...#.....', '..#......', '.######..', '.....####', '.......#.', '......#..', '.....####'],
  ice: ['....#....', '.#.###.#.', '..#.#.#..', '.#.###.#.', '#########', '.#.###.#.', '..#.#.#..', '.#.###.#.', '....#....'],
  cards: ['..#####..', '..#...#..', '###...###', '#.#...#.#', '#.#...#.#', '#.#...#.#', '#.#####.#', '#.......#', '#########'],
};
SIGNS.Oil = SIGNS.drop;

export function Sign({ of, className = '', title }: { of: string; className?: string; title?: string }) {
  const rows = SIGNS[of];
  if (!rows) return null;
  const d = rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1H${m.index}z`)).join('');
  return (
    <svg viewBox="0 0 9 9" className={`mc-sign ${className}`} data-sign={of} aria-hidden shapeRendering="crispEdges">
      {title && <title>{title}</title>}
      <path d={d} fill="currentColor" />
    </svg>
  );
}

/** Which figure a player is, by deck and by what it wears. */
export function figureOf(deck: string | undefined, gear: { weapon?: string; armor?: string; tool?: string }): string {
  const look = deck && `figure-${deck}` in THINGS ? deck : 'miner';
  const weapon = !gear.weapon ? '' : /diamond/i.test(gear.weapon) ? 'diamond' : 'iron';
  return ['figure', look, weapon, gear.armor && 'armor', gear.tool && 'pick'].filter(Boolean).join('-');
}
