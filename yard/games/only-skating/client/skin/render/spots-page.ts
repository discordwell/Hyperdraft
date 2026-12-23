// The page render/spots.ts drives: one fight's stage, by the shell's own 3D route on the client's own layout, with the
// foes that stand there, their plates and signs as boxes, and a mark at every contact.
import * as T from 'three';
import { boxFor } from '../../../../../packages/shell/src/layout/screens.ts';
import { world } from '../../../../../packages/shell/src/cinema/scene.tsx';
import { game } from '../../../content/index.ts';
import { phoneLayoutOf } from '../../phone/table.ts';
import { ART, DRAWN_SHARE, FEET_DROP, FIG, PLATE, countryOf, heroArt, placeOfFight } from '../../shape.tsx';
import { chalk, play, strike, type Chalk } from '../../spot-play.ts';
import { placeOf as machinePlace } from '../../chipper.tsx';
import { machine } from '../../machine.ts';
import { signOf, spotOfFight } from '../../spots.ts';
import { layoutOf } from '../../table.tsx';
import { lies } from '../chalk.ts';
import { fetchSet } from '../sets.ts';
import { vigil } from '../theatre.tsx';
import { makeWorld } from '../world.ts';

const CASES = game.content.cases as unknown as Readonly<Record<string, { readonly act: number; readonly enemies: readonly (string | { readonly enemy: string })[] }>>;
type Ask = { readonly fight: string; readonly w: number; readonly h: number; readonly foes?: readonly string[]; readonly time: number; readonly plays: readonly (readonly [string, number, { readonly x: number; readonly y: number } | null])[]; readonly bare: boolean; readonly old: boolean; readonly chalk: Chalk; readonly machine: string | null };

let scene: ReturnType<typeof world> | null = null;

/** The stage with nobody on it: without the light that stands behind each man, too, which is a smear where there is none. */
const EMPTY: typeof vigil = {
  ...vigil,
  makeWorld: (key, title) => {
    const made = vigil.makeWorld(key, title);
    made.root.traverse((o) => { if (o instanceof T.Mesh && (o.geometry as T.BufferGeometry).hasAttribute('station')) o.visible = false; });
    return made;
  },
};

/** What a world costs: its triangles and its draws, and how many of them are the spot's own. */
function weigh(key: string) {
  const of = (root: T.Object3D | undefined) => {
    const n = { triangles: 0, draws: 0 };
    root?.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const g = o.geometry as T.BufferGeometry;
      n.draws++; n.triangles += Math.round((g.index?.count ?? g.getAttribute('position').count)/3);
    });
    return n;
  };
  const { root } = makeWorld(key), own = of(root.getObjectByName('spot'));
  return { ...of(root), ...(own.draws > 0 ? { own } : {}) };
}

async function draw(a: Ask) {
  const c = CASES[a.fight.replaceAll('-', '_')]!, spot = a.old ? null : spotOfFight(a.fight), place = placeOfFight(c.act, a.old ? '' : a.fight);
  if (spot !== null) await fetchSet(spot);
  const phone = a.h < 500, fit = boxFor({ w: a.w, h: a.h }, phone ? 'phone' : 'desk', true);
  if (!fit.ok) throw new Error(fit.reason);
  const kinds = a.foes ?? c.enemies.map((e) => (typeof e === 'string' ? e : e.enemy)), { box } = fit;
  const l = (phone ? phoneLayoutOf : layoutOf)(box, kinds.map((enemy, i) => ({ uid: i+1, enemy })), place), r = l.stage;
  scene?.destroy(); scene = null;
  const root = document.getElementById('root')!, page = document.createElement('div'), canvas = document.createElement('canvas');
  page.style.cssText = `position:absolute;left:0;top:0;width:${box.size.w}px;height:${box.size.h}px;transform-origin:0 0;transform:translate(${box.offset.x}px,${box.offset.y}px) scale(${box.scale})`;
  canvas.style.cssText = `position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;display:block`;
  page.append(canvas); root.replaceChildren(page);
  const began = performance.now(), s = scene = world(canvas, a.bare ? EMPTY : vigil, PLATE[place]), built = performance.now()-began;
  for (const [name, at, where] of a.plays) play(name, at, where ?? undefined);
  chalk(a.chalk); if (a.chalk === 'done') strike();
  // Her Wood Chipper: waiting, with a card in sight or over it, fed, or `chew:.4` of the way through one.
  const [how, far] = (a.machine ?? '').split(':') as [string, string?], m = machinePlace(l);
  Object.assign(machine, { stands: a.machine === null ? null : { foot: { x: (m.x+m.w/2-r.x)/r.w, y: (m.y+m.h-r.y)/r.h }, high: m.h/r.h, wide: r.w/r.h }, fed: how === 'fed', open: how === 'yes' || how === 'wide' ? how : 'no', chews: null });
  // The first draw fits the set to the stage; the one with the figures has what is laid on it once it is fitted.
  s.size(box.scale, box.form); s.draw(a.time);
  if (how === 'chew') { a = { ...a, time: 1+Number(far)*.95 }; s.draw(1); machine.chews = {}; s.draw(1.001); for (let t = 1; t<a.time; t += .02) s.draw(t); }
  const unit = 5/r.h, marks: string[] = [];
  const figures = [{ id: FIG.hero, art: heroArt([]), feet: l.hero.feet, height: l.hero.height }, ...l.foes.map((f, i) => ({ id: FIG.foe(f.uid), art: ART.foe(kinds[i]!), feet: f.feet, height: f.height }))];
  for (const f of figures) {
    const x = f.feet.x-r.x, y = f.feet.y-r.y, on = f.feet.y-FEET_DROP*f.height*DRAWN_SHARE;
    if (!a.bare) s.place(f.id, f.art, (x-r.w/2)*unit, (r.h/2-y+f.height*.53)*unit, f.height*DRAWN_SHARE*unit, a.time, 0, 0, 0, 1);
    marks.push(`<path d="M${f.feet.x-9} ${on}h18" stroke="#7cdcbc" stroke-width="1"/>`);
  }
  s.draw(a.time);
  // The stage's own shade, as cinema/stage.tsx lays it over the canvas.
  page.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;background:linear-gradient(to top,#071529a0,transparent 12%),radial-gradient(ellipse at center,transparent 57%,#01071666)"></div>`);
  const plate = (b: { x: number; y: number; w: number; h: number }) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="4" fill="#171b25e8" stroke="#67646a"/>`;
  const sign = (p: { x: number; y: number }) => `<rect x="${p.x-23}" y="${p.y-26}" width="46" height="26" rx="4" fill="#171b25" stroke="#434d61"/><text x="${p.x}" y="${p.y-7}" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="18">6</text>`;
  if (!a.bare) page.insertAdjacentHTML('beforeend', `<svg style="position:absolute;inset:0" width="${box.size.w}" height="${box.size.h}"><rect y="${l.bandTop}" width="${box.size.w}" height="${box.size.h-l.bandTop}" fill="#171b25"/>${[l.hero.plate, ...l.foes.map((f) => f.plate), l.line].map(plate).join('')}${l.foes.map((f) => sign(f.intent)).join('')}${marks.join('')}</svg>`);
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const share = (n: number, of: number) => Math.round(1000*n/of)/1000;
  const stand = l.foes.map((f) => ({ feet: share(f.feet.x-r.x, r.w), number: share(f.intent.y-r.y, r.h) }));
  const at = canvas.getBoundingClientRect(), stage = { x: at.x, y: at.y, w: at.width, h: Math.min(at.height, (l.bandTop-r.y)*box.scale) };
  return { place, stage, stand, built: Math.round(built), set: weigh(PLATE[place]), act: weigh(PLATE[countryOf(place)]) };
}

/** How much of the chalk lies on something at a stage's size, and where near its sign more of it would: clear of her, of the plates and of the foes. */
async function chalkFor(a: { readonly fight: string; readonly w: number; readonly h: number }) {
  const c = CASES[a.fight.replaceAll('-', '_')]!, spot = spotOfFight(a.fight)!, place = placeOfFight(c.act, a.fight), phone = a.h < 500, fit = boxFor({ w: a.w, h: a.h }, phone ? 'phone' : 'desk', true);
  await fetchSet(spot); if (!fit.ok) throw new Error(fit.reason);
  const l = (phone ? phoneLayoutOf : layoutOf)(fit.box, c.enemies.map((e, i) => ({ uid: i+1, enemy: typeof e === 'string' ? e : e.enemy })), place), r = l.stage, wide = r.w/r.h;
  const { root } = makeWorld(PLATE[place]), camera = new T.PerspectiveCamera(53.13, wide, .05, 250); camera.position.z = 5; camera.updateMatrixWorld(true);
  let first: T.Mesh | null = null; root.traverse((o) => { if (first === null && o instanceof T.Mesh) first = o; }); (first as unknown as T.Mesh).onBeforeRender(undefined as never, undefined as never, camera, undefined as never, undefined as never, undefined as never);
  const set = root.getObjectByName('spot')!, sign = signOf(spot, wide), rad = (phone ? .084 : .06)*(sign.size ?? 1), boxes = [l.line, l.hero.plate, ...l.foes.map((f) => f.plate), { x: l.hero.feet.x-l.hero.height*.3, y: l.hero.feet.y-l.hero.height, w: l.hero.height*.62, h: l.hero.height }, ...l.foes.map((f) => ({ x: f.feet.x-f.height*.3, y: f.feet.y-f.height, w: f.height*.6, h: f.height }))];
  const clear = (x: number, y: number): boolean => { const X = r.x+x*r.w, Y = r.y+y*r.h, R = rad*r.h*.9; return Y-R > r.y && boxes.every((b) => X+R < b.x || X-R > b.x+b.w || Y+R < b.y || Y-R > b.y+b.h); };
  const best: (readonly [number, number, number])[] = [];
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = sign.x+i*.0125, y = sign.y+j*.03; if (!clear(x, y)) continue; const on = lies(set, { ...sign, x, y }, wide, 16); if (on > .7) best.push([Math.round(x*1000)/1000, Math.round(y*1000)/1000, on]); }
  best.sort((p, q) => q[2]-Math.hypot((q[0]-sign.x)*wide, q[1]-sign.y)*1.2-(p[2]-Math.hypot((p[0]-sign.x)*wide, p[1]-sign.y)*1.2));
  return { sign, clear: clear(sign.x, sign.y), on: lies(set, sign, wide), best: best.slice(0, 6) };
}
Object.assign(window, { __spots: { draw, chalkFor } });
