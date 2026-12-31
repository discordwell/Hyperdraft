// The places as paintings. Whatever has its three pictures (art/painted/lay.py: what is far, the ground, and what moves in it
// where something does) is one of these with no line here: the ground is cut where she stops riding and where the floor
// begins, goes on to both sides as far as the stage does, and a block of it stands under whoever stands higher. A line
// here says what burns in a picture, where hers ends, and what moves and how.

import * as T from 'three';
import { chalkOn } from '../chalk.ts';
import { SPOTS, signOf, spotOf, type SpotId } from '../../spots.ts';
import { file, fileOf } from './files.ts';
import { pane } from './pane.ts';
import { paintedPlace, stone, type Layer } from './place.ts';
import { GROUNDS } from './sheets.ts';
import { sheetOf } from './who.ts';

/**
 * Something that moves, out of the place's sheet of things (`moves-<sheet>`). `at`: where on the stage its foot is, in shares;
 * `size`: how high one px of it is, in heights of the stage. `part`: in which part of the move it is its turn. `does`:
 * `drops` it tips, falls and is gone; `grows` it was not there and is; `goes` it is carried over `to`; `passes` the same, and is
 * there only on its way; `falls` it comes down where the trick names somebody, else on the floor under it, and stays; `topples` it
 * goes over to the left and lies; `shows` it is there from then on, and `hides` until then; `stays` it only moves as `rings` says.
 */
type Thing = {
  readonly cut: string; readonly at: readonly [across: number, down: number]; readonly size: number;
  readonly does: 'drops' | 'grows' | 'goes' | 'passes' | 'falls' | 'topples' | 'shows' | 'hides' | 'stays'; readonly to?: readonly [across: number, down: number, larger?: number];
  /** It isn't there before its move begins. */
  readonly late?: true;
  /** How often it turns over on its way; and the move at which it swings from where it hangs. */
  readonly rolls?: number; readonly rings?: string;
  /** It lies behind whoever stands there: in the shade, a little out of focus, all the time. */
  readonly far?: true;
  readonly part?: readonly [from: number, to: number]; readonly z?: number; readonly flip?: true;
  /** It hangs behind the lane she rides: in the shade and out of focus, until it moves. */
  readonly back?: true;
};
type Row = {
  readonly fires?: Layer['fires'];
  /** What moves, turns, comes on or goes out where it is painted (place.ts). */
  readonly stirs?: Layer['stirs'];
  /** Only what lies under this line of the far picture is near: it moves before the rest as she rides. */
  readonly near?: NonNullable<Layer['under']>;
  /** How far across the stage what she rides ends. */
  readonly ends?: number;
  /** The sheet of what moves, and what it does by the names the spot gives (../../spots.ts `moves`). */
  readonly sheet?: string; readonly moves?: Readonly<Record<string, readonly Thing[]>>;
};

/** The larder's shelves over and under hers, from the top one down: each comes down on its own turn. */
const SHELVES: readonly Thing[] = ([['jars', .115], ['boots', .245], ['cash', .355], ['hams', .455]] as const).map(([cut, down], i) => ({ cut, at: [.13, down], size: .00052, does: 'drops', part: [i/4, (i+1)/4], z: 1.8, back: true }));
const ROWS: Readonly<Partial<Record<SpotId, Row>>> = {
  no: { ends: .36, fires: [[.066, .345, .022]] },
  larder: { ends: .33, fires: [[.85, .275, .03]], sheet: 'larder', moves: { shelves: SHELVES } },
};

/** How large a far picture stands: its middle line, where the ledge in it was, lies on the floor's own. */
const FAR = { wide: 1536, high: 1024, size: 2.5, covers: 1.1, fills: 1.02 } as const;
const ENDS = .3;
/** How wide the block under somebody who stands higher is, in heights of the stage. */
const BLOCK = .36;

const soft = (n: number): number => { const u = Math.min(1, Math.max(0, n)); return u*u*(3-2*u); };
const setOf = (id: SpotId): string => (GROUNDS[id] === undefined ? spotOf(id).set ?? id : id);

/** What of a place's pictures there have to be; null where one is missing, so that it stands as it always did. */
export function picturesOf(id: SpotId): readonly string[] | null {
  const key = setOf(id), row = ROWS[id] ?? {}, far = fileOf(`place.${key}-far`), ground = fileOf(`place.${key}-ground`);
  if (far === null || ground === null || GROUNDS[key] === undefined) return null;
  // What moves there is the place's own trick: without it nobody sees that he has done it.
  const told = (m: string): boolean => row.moves?.[m] !== undefined || row.stirs?.some((s) => s.move === m) === true || Object.values(row.moves ?? {}).some((all) => all.some((x) => x.rings === m));
  if (!SPOTS[id].moves.every(told) || (row.sheet !== undefined && sheetOf(`moves-${row.sheet}`) === null)) return null;
  return [far, ground, ...(row.sheet === undefined ? [] : [file(`moves-${row.sheet}`)])];
}

export function placeOf(id: SpotId): ReturnType<typeof paintedPlace> {
  const key = setOf(id), row = ROWS[id] ?? {}, { hero, floor, perches } = spotOf(id), g = GROUNDS[key]!, url = file(`place.${key}-ground`), far = file(`place.${key}-far`);
  const layer: Layer = { url: far, ...FAR, z: -2.4, on: [.5, .5], at: [.5, floor+.004], ...(row.fires ? { fires: row.fires } : {}), ...(row.stirs ? { stirs: row.stirs } : {}) };
  let place: ReturnType<typeof paintedPlace> | null = null;
  place = paintedPlace(row.near === undefined ? [layer] : [{ ...layer, z: -9 }, { ...layer, z: -1.4, under: row.near }], (root) => {
    // The chalk needs something to lie on: the wall that is painted there.
    const wall = new T.Mesh(new T.PlaneGeometry(40, 20), new T.MeshBasicMaterial({ colorWrite: false })), chalk = new T.Group();
    // Behind the painting, which is drawn over it and hides nothing of the chalk.
    wall.position.z = (row.near === undefined ? -2.4 : -1.4)-.02; chalk.add(wall); root.add(chalk);
    const mark = SPOTS[id].sign === null ? null : chalkOn(chalk, (wide) => signOf(id, wide));
    // Hers and the floor in one piece, and on to both sides from it.
    const whole = 1/g.wide, own = stone(url, 20), left = stone(url, 19, [0, g.ends*.9*whole]), right = stone(url, 19, [Math.min(.9, (g.toe+30)*whole), .985]);
    const blocks = perches.map(() => { const b = stone(url, 18, [Math.min(.9, (g.toe+30)*whole), .985]); b.block(); return b; });
    for (const { m } of [own, left, right, ...blocks]) { m.position.z = 3.2; root.add(m); }
    const things = Object.entries(row.moves ?? {}).flatMap(([move, all]) => all.map((thing, i) => {
      const p = pane(file(`moves-${row.sheet}`), sheetOf(`moves-${row.sheet}`)!), at = new T.Group();
      p.uniforms.grounded.value = 0; p.mesh.renderOrder = 9+i; at.position.z = thing.z ?? 2; at.add(p.mesh); root.add(at);
      return { move, thing, p, at, near: 5-(thing.z ?? 2) };
    }));
    let wide = 2.56;
    return {
      fit(a) {
        wide = a; mark?.fit(a);
        const px = (floor-hero.y)/(g.floor-g.ledge), x = (row.ends ?? ENDS)*a-g.ends*px, top = hero.y-g.ledge*px, w = g.wide*px*.985, h = g.high*px;
        own.lay(a, x, top, w, h, 0, .985);
        const more = Math.max(0, x+.12); left.lay(a, x-more, top, more, h, -more/px*whole, 0);
        const over = Math.max(.02, 1.32*a-(x+w)); right.lay(a, x+w-.001, top, over, h, .985, .985+over/px*whole);
        blocks.forEach((b, i) => { const p = perches[i]!, high = floor-p.y+.01, from = (g.toe+40+i*60)*whole; // One at the end of the stage goes on out of it.
          const w = p.x > .7 ? 1.32*a-p.x*a+BLOCK/2 : BLOCK;
          b.lay(a, p.x*a-BLOCK/2, p.y, w, high, from, from+w/px*whole, g.floor/g.high, (g.floor+high/px)/g.high); });
      },
      animate(time) {
        mark?.animate(time);
        for (const { move, thing: { cut, at: [u, v], to, size, does, part = [0, 1], flip, back, far, rolls, rings, late }, p, at, near } of things) {
          const t = Math.min(1, Math.max(0, (place!.done(move)-part[0])/(part[1]-part[0]))), on = t > 0 && t < 1;
          const k = does === 'goes' || does === 'passes' ? soft(t) : 0, fall = does === 'drops' ? Math.max(0, (t-.24)/.76) : 0;
          // Down in the first half, faster as it comes; one hop, and it lies.
          const down = does === 'falls' ? Math.min(1, t/.5)**2 : 0, hop = does === 'falls' && t > .5 ? .026*Math.abs(Math.sin((t-.5)*4*Math.PI))*Math.max(0, 1-(t-.5)*2.4) : 0;
          const end = does === 'falls' ? place!.where(move) ?? [u, floor] as const : to ?? [u, v], way = k+down;
          const over = does === 'topples' ? Math.min(1, Math.max(0, (t-.25)/.55))**2 : 0, knock = does === 'topples' && t > .8 ? .05*Math.sin((t-.8)*31)*(1-t)*5 : 0;
          const swing = rings === undefined ? 0 : ((q) => q <= 0 || q >= 1 ? 0 : .3*Math.sin(q*19)*(1-q)*(1-q))(place!.done(rings));
          const jolt = rolls !== undefined && on ? .006*Math.abs(Math.sin(t*23))*(1-t) : 0;
          at.position.x = (u+(end[0]-u)*way-.5)*wide*near; at.position.y = (.5-(v+(end[1]-v)*way-hop-jolt))*near-1.5*fall*fall*near; at.scale.setScalar(size*(1+((to?.[2] ?? 1)-1)*way)*near);
          at.rotation.z = (does === 'drops' ? -.34*Math.min(1, t*3)**2-.5*fall : 0)+1.5*over-knock+swing+(rolls ?? 0)*Math.PI*2*k+(time > 0 && rings !== undefined && t <= 0 ? .014*Math.sin(time*.9+u*9) : 0);
          at.visible = late && t <= 0 ? false : does === 'drops' ? t < 1 : does === 'passes' ? on : does === 'grows' || does === 'shows' ? t > .02 : does === 'hides' ? t < .98 : true;
          if (far) { p.uniforms.soft.value = 1.6; p.uniforms.tone.value.setScalar(.62); }
          if (back) { const clear = soft(t*6); p.uniforms.soft.value = 3.2*(1-clear); p.uniforms.tone.value.setScalar(.3+.7*clear); }
          p.show(cut, { ...(does === 'grows' ? { high: Math.max(.02, t), wide: Math.max(.3, t) } : {}), ...(flip ? { flip: true } : {}) });
        }
      },
    };
  });
  return place;
}
