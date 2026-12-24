// A strip: one moment of the fight's stage drawn at chosen instants of it, side by side, by the shell's own 3D stage
// route on the client's own layout (render/theatre.ts), at the size a page shows it. For judging how a thing moves: the
// golden hand, a foe idle, striking, hit and dying. A working render, never a final.
//
//   node games/only-skating/client/skin/render/render.ts --only strip.<name>.1728x934
//
// `strip.<name>.<box>` draws every instant in a sheet two across; `strip.<name>.<box>.<k>` draws the k-th alone.

import { world } from '../../../../../packages/shell/src/cinema/scene.tsx';
import type { DesignBox } from '../../../../../packages/shell/src/game.ts';
import { vigil } from '../theatre.tsx';
import { ART, DRAWN_SHARE, FIG, PLATE, heroArt, type FightPlace, type Kind } from '../../shape.tsx';
import { BELOW_IDS, DIE, type BelowId } from '../below/names.ts';
import { layoutFor } from './theatre.ts';

/** One instant: who does what. `act` is a named move and how far along it is; `attack` and `hit` as the stage gives them. */
type Doing = { readonly act?: readonly [string, number]; readonly attack?: number; readonly hit?: number; readonly gone?: boolean };
type Instant = { readonly t: number; readonly hero?: Doing; readonly foes?: Readonly<Record<number, Doing>> };
type Strip = { readonly place: FightPlace; readonly gods: readonly Kind[]; readonly foes: readonly string[]; readonly at: readonly Instant[] };

const five = (name: string): Strip => ({
  place: 'holy-ground', gods: ['spin'], foes: ['trooper', 'sergeant'],
  at: [.12, .3, .41, .425, .5, .6, .74, .9].map((u) => ({ t: 3+u*1.56, hero: { act: [name, u] } })),
});
/** One of the undercity's: at rest twice, drawing back, striking, hit, then its death. `n` stand there. */
const below = (foe: BelowId, n = 1): Strip => {
  const all = (d: Doing) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, d]));
  return {
    place: 'undercity', gods: [], foes: Array.from({ length: n }, () => foe),
    at: [{ t: 2 }, { t: 3.1 }, { t: 4, foes: all({ attack: .5 }) }, { t: 4.1, foes: all({ attack: 1 }) }, { t: 5, foes: all({ hit: .7 }) },
      ...[.12, .3, .45, .62, .98].map((u) => ({ t: 6+u*1.2, foes: all({ act: [DIE, u] }) }))],
  };
};
export const STRIPS: Readonly<Record<string, Strip>> = {
  golden_five: five('golden_five'), fist_bump: five('fist_bump'),
  ...Object.fromEntries(BELOW_IDS.map((id) => [id, below(id, id === 'handful' ? 2 : 1)])),
};

/** The design box each window is drawn in (packages/shell/src/layout/screens.ts): a desk's is scaled up to its window. */
const BOXES = { '1728x934': { w: 1280, h: 800, form: 'desk', shown: .675, whole: 1.1675 }, '844x390': { w: 844, h: 390, form: 'phone', shown: 1, whole: 1 },
  // The one foe as large as the stage holds it, alone.
  close: { w: 1280, h: 800, form: 'desk', shown: .5, whole: 1.1675 } } as const;
type BoxName = keyof typeof BOXES;
const acrossOf = (b: BoxName): number => (b === 'close' ? 3 : 2);

export const stripShots = (): readonly { id: string; width: number; height: number }[] => Object.entries(STRIPS).flatMap(([name, s]) => (Object.keys(BOXES) as BoxName[]).flatMap((b) => {
  const { w, h, shown, whole } = BOXES[b];
  return [
    { id: `strip.${name}.${b}`, width: Math.round(w*shown*acrossOf(b)), height: Math.ceil(h*shown*.72)*Math.ceil(s.at.length/acrossOf(b)) },
    ...s.at.map((_, k) => ({ id: `strip.${name}.${b}.${k}`, width: Math.round(w*whole), height: Math.round(h*whole) })),
  ];
}));

export async function drawStrip(root: HTMLElement, id: string): Promise<void> {
  const [, name, size, only] = id.split('.'), strip = STRIPS[name!]!, { w: W, h: H, form, shown, whole } = BOXES[size as BoxName];
  const box: DesignBox = { size: { w: W, h: H }, scale: 1, offset: { x: 0, y: 0 }, fx: 0, fy: 0, form };
  const { of } = await layoutFor(form, strip.place);
  const l = of(box, strip.foes.map((enemy, i) => ({ uid: i+1, enemy })), strip.place), r = l.stage, unit = 5/r.h;
  const k = only === undefined ? shown : whole, canvas = document.createElement('canvas');
  canvas.style.cssText = `position:absolute;left:0;top:0;width:${r.w*k}px;height:${r.h*k}px;visibility:hidden`;
  root.replaceChildren(canvas);
  const before = performance.now(), scene = world(canvas, vigil, PLATE[strip.place]);
  scene.size(1, form);
  const near = size === 'close';
  const who = near ? [{ id: FIG.hero, art: heroArt([]), feet: { x: -9999, y: 0 }, height: 1 }, { id: FIG.foe(1), art: ART.foe(strip.foes[0]!), feet: { x: r.x+r.w/2, y: r.y+r.h*.9 }, height: r.h*.8 }] : [{ id: FIG.hero, art: heroArt(strip.gods), feet: l.hero.feet, height: l.hero.height }, ...l.foes.map((f, i) => ({ id: FIG.foe(f.uid), art: ART.foe(strip.foes[i]!), feet: f.feet, height: f.height }))];
  const sheet = document.createElement('canvas'), across = only === undefined ? acrossOf(size as BoxName) : 1;
  const tile = only === undefined ? Math.ceil(H*shown*.72) : Math.round(H*whole), shots = only === undefined ? strip.at : [strip.at[Number(only)]!];
  sheet.width = Math.round(W*k*across); sheet.height = tile*Math.ceil(shots.length/across);
  const ctx = sheet.getContext('2d')!;
  ctx.fillStyle = '#171b25'; ctx.fillRect(0, 0, sheet.width, sheet.height);
  const draw = (at: Instant) => {
    who.forEach((f, i) => {
      const d = (i === 0 ? at.hero : at.foes?.[i-1]) ?? {}, x = f.feet.x-r.x, y = f.feet.y-r.y, attack = d.attack ?? 0, act = d.act ?? null;
      const g = scene.place(f.id, f.art, (x-r.w/2)*unit, (r.h/2-y+f.height*.53)*unit, f.height*DRAWN_SHARE*unit, at.t, attack, d.hit ?? 0, 0, d.gone ? 0 : 1, 1, act && { name: act[0], began: 1, at: act[1] });
      void g;
    });
    scene.draw(at.t);
  };
  draw(strip.at[0]!);
  console.info(`strip ${id}: the set, the cast and the first frame took ${Math.round(performance.now()-before)} ms`);
  const started = performance.now();
  shots.forEach((at, i) => {
    draw(at);
    const x = (i%across)*W*k, y = Math.floor(i/across)*tile;
    ctx.drawImage(canvas, x+r.x*k, y+r.y*k, r.w*k, r.h*k);
    ctx.fillStyle = '#ffd98a'; ctx.font = '14px monospace';
    const acts = [at.hero, ...Object.values(at.foes ?? {})].flatMap((d) => d?.act ? [`${d.act[0]} ${d.act[1]}`] : []);
    ctx.fillText(`${i} ${acts.join(' ')}`, x+8, y+16);
  });
  console.info(`strip ${id}: ${Math.round((performance.now()-started)/shots.length)} ms a frame`);
  root.append(sheet);
  scene.destroy();
}
