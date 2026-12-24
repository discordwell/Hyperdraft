/** Pictures of the things of the world, taken of the scene's own models by scripts/minecraft-art, and the small signs beside the numbers. */
import type { Mats, Stuff } from './board';
import type { Kind } from './scene/land.js';
import { STUFFS } from './board';

export const slug = (name: string) => name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** The paintings of the empty land (scripts/minecraft-art/door.mjs): the door's own, and for a wide window a small one that is there at once. */
export const paintingOf = (kind: Kind, light: 'day' | 'dusk' | 'night' = 'day') => `/minecraft/door/land${kind === 'desk' ? '' : `-${kind}`}-${light}.webp`;
let stands = false;
/** The door's own has been seen, and is the one the match begins with. */
export const landStands = () => { stands = true; };
/** The land that stands there until the scene does. */
export const landOf = (kind: Kind) => (kind !== 'desk' || stands ? paintingOf(kind) : '/minecraft/land.webp');
export const picture = (name: string) => `/minecraft/${slug(name)}.webp`;

/** Pictures that are here already, by their address: the server lets none be kept, so the page keeps them itself. */
const here = new Map<string, { src: string; image: HTMLImageElement }>();
const asked = new Set<string>();
/** Fetches and unpacks pictures before they are wanted, so that none comes in late. */
export function ahead(addresses: readonly string[]): void {
  if (typeof URL.createObjectURL !== 'function') return;
  for (const address of addresses) {
    if (asked.has(address)) continue;
    asked.add(address);
    void (async () => {
      try {
        const answer = await fetch(address, { priority: 'low' }); // what stands on the page goes before it
        if (!answer.ok) throw new Error(String(answer.status));
        const image = new Image();
        image.src = URL.createObjectURL(await answer.blob());
        await image.decode();
        here.set(address, { src: image.src, image });
      } catch {
        asked.delete(address); // it is asked for again where it stands
      }
    })();
  }
}
/** What an `img` of it is given: one that is here is drawn in the same moment as what it lies on. */
export const drawn = (address: string): { src: string; decoding: 'sync' | 'async' } => {
  const got = here.get(address);
  return got ? { src: got.src, decoding: 'sync' } : { src: address, decoding: 'async' };
};

/** The same picture inside a box of its own: on a card, in the wiki. */
export function Picture({ of, className = '', flip }: { of: string; className?: string; flip?: boolean }) {
  return <img className={`mc-picture ${className}`} data-flip={flip ? '' : undefined} {...drawn(picture(of))} alt="" draggable={false} />;
}

export function Bit({ of, className = '' }: { of: Stuff; className?: string }) {
  return <img className={`mc-bit ${className}`} {...drawn(picture(`stuff ${of}`))} alt={of} draggable={false} />;
}

/** "2 wood" as two logs. `sought`: these are what somebody looks for. */
export function Bits({ of, sought }: { of: Mats; sought?: readonly Stuff[] }) {
  return (
    <span className="mc-bits">
      {STUFFS.flatMap((s) => Array.from({ length: of[s] ?? 0 }, (_, i) => (
        <Bit key={`${s}${i}`} of={s} className={sought?.includes(s) ? 'mc-sought' : ''} />
      )))}
    </span>
  );
}

/** What a card or a craft costs, darker what one lacks of it. As large as on a desk it is thing by thing, like all that is shown here; on a phone each kind once with its number (`SMALL`). */
export function Price({ of, lack = {} }: { of: Mats; lack?: Mats }) {
  const kinds = STUFFS.filter((s) => of[s]);
  return (
    <span className="mc-price" data-kinds={kinds.length}>
      {kinds.map((s) => (
        <span key={s} className="mc-kind" data-short={lack[s] ? '' : undefined}>
          {Array.from({ length: of[s]! }, (_, i) => <Bit key={i} of={s} className={i >= of[s]! - (lack[s] ?? 0) ? 'mc-lack' : ''} />)}
          <b>{of[s]}</b>
        </span>
      ))}
    </span>
  );
}

/** Signs on a grid of small squares, like everything else here. One for each thing, and no two alike without their colour, nine points
 * high as on a phone: a flame burns, a lantern glows, the sun is square; `cards` is a hand, spread, and `deck` a pile from its side. */
export const SIGNS: Record<string, string[]> = {
  sword: ['.......##', '......###', '.....###.', '....###..', '#..###...', '.####....', '..##.....', '.#.##....', '##..#....'],
  heart: ['.##...##.', '####.####', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  drop: ['....#....', '....#....', '...###...', '..#####..', '..#####..', '.#######.', '.#######.', '.#######.', '..#####..'],
  Worker: ['.######..', '......##.', '.....#.##', '....#...#', '...#....#', '..#.....#', '.#.......', '#........', '.........'],
  Quick: ['.....##..', '....##...', '...##....', '..######.', '.....##..', '....##...', '...##....', '..##.....', '..#......'],
  Ranged: ['....#####', '......###', '.....#.##', '....#...#', '...#....#', '#.#......', '##.......', '###......', '.........'],
  Reach: ['....#....', '...###...', '..#####..', '.#.###.#.', '...###...', '...###...', '...###...', '.........', '#########'],
  Flies: ['......###', '....####.', '..######.', '.#####...', '#######..', '.####....', '######...', '.##......', '##.......'],
  Climbs: ['...####..', '..#....#.', '..#....#.', '.#....###', '#......#.', '...##....', '...##....', '...##....', '...##....'],
  Digs: ['..####...', '..####...', '.........', '.......#.', '#########', '.......#.', '.........', '..####...', '..####...'],
  Burns: ['....#....', '...##....', '...###...', '..####.#.', '.#######.', '.########', '.###.####', '.##...##.', '..##.##..'],
  Glows: ['....#....', '...#.#...', '..#####..', '#.#...#.#', '..#.#.#..', '#.#.#.#.#', '..#...#..', '#.#####.#', '..#####..'],
  sun: ['#...#...#', '.........', '..#####..', '..#####..', '#.#####.#', '..#####..', '..#####..', '.........', '#...#...#'],
  moon: ['...####..', '.####....', '.###.....', '###......', '###......', '###......', '.###....#', '.#######.', '...####..'],
  sleep: ['######...', '....#....', '...#.....', '..#......', '.######..', '.....####', '.......#.', '......#..', '.....####'],
  ice: ['....#....', '..#.#.#..', '#..###..#', '.#..#..#.', '..#####..', '.#..#..#.', '#..###..#', '..#.#.#..', '....#....'],
  cards: ['...###...', '##.###.##', '##.###.##', '##.###.##', '.#.###.#.', '.#.###.#.', '.#.###.#.', '...###...', '.........'],
  deck: ['.........', '..#######', '.#######.', '#######.#', '.......##', '#######.#', '.......##', '#######..', '.........'],
  fog: ['...###...', '..#####..', '.#######.', '#########', '.........', '.#######.', '.........', '..######.', '.........'],
  grave: ['..#####..', '.#######.', '.###.###.', '.##...##.', '.###.###.', '.###.###.', '.#######.', '.#######.', '#########'],
};
SIGNS.Oil = SIGNS.drop;

/** What is left of a heart with a crack through it: a picture to mask it with, on a grid twice as fine as its own. Its two halves stand
 * apart, and what lies behind is seen between them. */
const CRACK = [8, 8, 7, 6, 6, 7, 9, 10, 10, 9, 8, 7, 7, 8, 10, 10, 8, 8].map((x, y) => `M${x - 0.5} ${y}h3v1h-3z`).join('') + 'M3.5 5h3v1h-3zM12.5 8h3v1h-3z';
export const CRACKED = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' shape-rendering='crispEdges'><path fill-rule='evenodd' d='M0 0h18v18H0z${CRACK}'/></svg>`)}")`;

export function Sign({ of, className = '' }: { of: string; className?: string }) {
  const rows = SIGNS[of];
  if (!rows) return null;
  const d = rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1H${m.index}z`)).join('');
  return (
    <svg viewBox="0 0 9 9" className={`mc-sign ${className}`} data-sign={of} aria-hidden shapeRendering="crispEdges">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
