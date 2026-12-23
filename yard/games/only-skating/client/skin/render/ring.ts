// Whether the mark of a spot's trick (chalk.ts) is there to be seen in the fight itself: laid on its set at a page's
// size, with everybody of the fight where he stands and the page's own plates over them. What the client's test holds
// every place to, and what render/spots.ts --where finds a better place by.
import * as T from 'three';
import { boxFor } from '../../../../../packages/shell/src/layout/screens.ts';
import { game } from '../../../content/index.ts';
import { phoneLayoutOf } from '../../phone/table.ts';
import { ART, DRAWN_SHARE, FIG, PLATE, heroArt } from '../../shape.tsx';
import { PHONE_WIDE, signOf, spotOfFight, type Sign } from '../../spots.ts';
import { layoutOf } from '../../table.tsx';
import { laid, type Laid } from '../chalk.ts';
import { fetchSet } from '../sets.ts';
import { vigil } from '../theatre.tsx';
import { makeWorld } from '../world.ts';

const CASES = game.content.cases as unknown as Readonly<Record<string, { readonly act: number; readonly enemies: readonly (string | { readonly enemy: string })[] }>>;
type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** The page's sizes the ring has to be whole at: the owner's desk, the smallest one, a phone held sideways. */
export const PAGES = [[1728, 934], [1024, 768], [844, 390]] as const;
/** The strip, the plates and the line stand from here down on a desk, in the page's own measure. */
const KERB = 534;

/** A fight's stage at a page's size: its set fitted to it, everybody where he stands, and what the page lays over it. */
export async function stageOf(fight: string, w: number, h: number) {
  const spot = spotOfFight(fight), c = CASES[fight.replaceAll('-', '_')], phone = h < 500, fit = boxFor({ w, h }, phone ? 'phone' : 'desk', true);
  if (spot === null || c === undefined || !fit.ok) throw new Error(`no stage for ${fight} at ${w} by ${h}`);
  await fetchSet(spot);
  const kinds = c.enemies.map((e) => (typeof e === 'string' ? e : e.enemy)), l = (phone ? phoneLayoutOf : layoutOf)(fit.box, kinds.map((enemy, i) => ({ uid: i+1, enemy })), spot), r = l.stage, wide = r.w/r.h, unit = 5/r.h;
  const { root } = makeWorld(PLATE[spot]), camera = new T.PerspectiveCamera(53.13, wide, .05, 250); camera.position.z = 5; camera.updateMatrixWorld(true);
  let first: T.Object3D | null = null; root.traverse((o) => { if (first === null && o instanceof T.Mesh) first = o; });
  (first as unknown as T.Mesh).onBeforeRender(undefined as never, undefined as never, camera, undefined as never, undefined as never, undefined as never); root.updateMatrixWorld(true);
  const figures = [{ art: heroArt([]), feet: l.hero.feet, height: l.hero.height }, ...l.foes.map((f, i) => ({ art: ART.foe(kinds[i]!), feet: f.feet, height: f.height }))].map((f, i) => {
    const g = new T.Group(); g.add(vigil.makeCast(i === 0 ? FIG.hero : f.art).root); g.scale.setScalar(f.height*DRAWN_SHARE*unit);
    g.position.set((f.feet.x-r.x-r.w/2)*unit, (r.h/2-(f.feet.y-r.y)+f.height*.53)*unit, 0); g.updateMatrixWorld(true); return g;
  });
  const share = (b: Rect): Rect => ({ x: (b.x-r.x)/r.w, y: (b.y-r.y)/r.h, w: b.w/r.w, h: b.h/r.h });
  const page = [...[l.hero.plate, ...l.foes.map((f) => f.plate), l.line].map(share), { x: 0, y: phone ? (l.bandTop-r.y)/r.h : (Math.min(KERB, l.bandTop)-r.y)/r.h, w: 1, h: 1 }];
  return { spot, wide, set: root.getObjectByName('spot')!, figures, page };
}
export type Stage = Awaited<ReturnType<typeof stageOf>>;

/** How the ring lies there in the fight: `under`, how much of it, of 1, something of the page lies over. */
export function ringOn(s: Stage, at: Sign, fine = 24): Laid & { readonly under: number } {
  const R = (s.wide > PHONE_WIDE ? .084 : .06)*(at.size ?? 1)*1.06, N = 24; let under = 0;
  for (let i = 0; i < N; i++) { const x = at.x+R*Math.cos(2*Math.PI*i/N)/s.wide, y = at.y+R*Math.sin(2*Math.PI*i/N); if (y < 0 || s.page.some((b) => x > b.x && x < b.x+b.w && y > b.y && y < b.y+b.h)) under++; }
  return { ...laid(s.set, at, s.wide, s.figures, fine), under: under/N };
}
/** What is wrong with a place's ring in the fight, in words; null where nothing is. */
export function faultOf(l: ReturnType<typeof ringOn>): string | null {
  const says = [l.on < .9 && `${Math.round(l.on*100)}% of it on its thing`, l.hid > 0 && `${Math.round(l.hid*100)}% behind somebody`, l.over > 0 && `${Math.round(l.over*100)}% over words`, l.under > 0 && `${Math.round(l.under*100)}% under the page`].filter((x) => x !== false);
  return says.length === 0 ? null : says.join(', ');
}
/** Places near a ring's own where it lies whole and in sight, the nearest first; each with the biggest size it has there, of its own and smaller. */
export function better(s: Stage, at: Sign, far = 1): { readonly x: number; readonly y: number; readonly size: number; readonly on: number }[] {
  const all: { x: number; y: number; size: number; on: number; d: number }[] = [], own = at.size ?? 1;
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) for (const size of [1, .85, .7]) {
    const x = at.x+i*.012*far, y = at.y+j*.03*far, l = ringOn(s, { ...at, x, y, size: own*size }, 7);
    if (faultOf(l) === null && faultOf(ringOn(s, { ...at, x, y, size: own*size })) === null) { all.push({ x: Math.round(x*1000)/1000, y: Math.round(y*1000)/1000, size: Math.round(own*size*100)/100, on: l.on, d: Math.hypot((x-at.x)*s.wide, y-at.y)+(1-size)*.25 }); break; }
  }
  return all.sort((a, b) => a.d-b.d).slice(0, 5).map(({ d: _, ...rest }) => rest);
}
export const signAt = (s: Stage): Sign | null => signOf(s.spot, s.wide);
