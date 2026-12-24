// The Theatre as the played client stands it (T7 r5, the look unit, 2026-12-20): the shell's own 3D stage route
// (packages/shell/src/cinema/scene.tsx `world`, the canvas the fight draws) with the look's `vigil` setting, on the fight's
// real layout (client/table.tsx `layoutOf`, client/phone/table.ts `phoneLayoutOf` on a phone box) and the stage's own
// placing (packages/shell/src/cinema/stage.tsx: a figure stands `.53` of its height over its feet, drawn `.92` of it).
// Each shot is the whole design box: the stage's canvas in the layout's stage rect, the bar and the hand's band drawn
// flat, and a thin mark at each figure's contact (its feet raised by `FEET_DROP` of its drawn height), so a look can be
// read on the real layout before the client draws it. A working render, never a final: render.ts writes it to
// `render/theatre/`.

import { world } from '../../../../../packages/shell/src/cinema/scene.tsx';
import type { DesignBox, Rect } from '../../../../../packages/shell/src/game.ts';
import { vigil } from '../theatre.tsx';
import { heights } from '../pictures.ts';
import { ART, DRAWN_SHARE, FEET_DROP, FIG, PLATE, SET, heroArt, type FightLayout, type FightPlace, type Kind, type LayoutOf } from '../../shape.tsx';

/** A fight the Theatre is read on: its place, Scuff's gods, and its foes by the pack's ids in board order. */
type Bout = { readonly name: string; readonly place: FightPlace; readonly gods: readonly Kind[]; readonly foes: readonly string[] };
export const BOUTS: readonly Bout[] = [
  { name: 'holy-ground', place: 'holy-ground', gods: ['spin'], foes: ['trooper', 'sergeant', 'knight'] },
  { name: 'holy-crowd', place: 'holy-ground', gods: [], foes: ['trooper', 'trooper', 'sergeant', 'knight_captain'] },
  { name: 'no-mans-land', place: 'no-mans-land', gods: ['spin', 'grind'], foes: ['brute', 'bailiff_spin'] },
  { name: 'no-mans-boss', place: 'no-mans-land', gods: ['spin', 'flip'], foes: ['cook'] },
  { name: 'front-ring', place: 'crater-ring', gods: ['spin'], foes: ['prizefighter'] },
  { name: 'front-plank', place: 'camp-plank', gods: ['spin'], foes: ['brother', 'brother'] },
  { name: 'deep-end', place: 'deep-end', gods: ['spin', 'grind', 'flip'], foes: ['attendant', 'lord', 'deep_attendant'] },
  { name: 'last-park', place: 'last-park', gods: ['spin', 'grind', 'flip', 'hands'], foes: ['velvet', 'rails_bailiff', 'rails_bailiff'] },
  { name: 'last-receiver', place: 'last-park', gods: ['spin', 'grind', 'flip', 'hands'], foes: ['receiver'] },
  // T7 r5 fixer (2026-12-20): the twelve parties that drew as one plain coat figure (the verifier's finding 4), each in a
  // fight of its own act, so their rigs are read on the real layout.
  { name: 'holy-orders', place: 'holy-ground', gods: [], foes: ['marshal', 'provost', 'sister'] },
  { name: 'holy-shrine', place: 'holy-ground', gods: ['spin'], foes: ['shrine_walker', 'wright', 'wright'] },
  { name: 'front-swarm', place: 'no-mans-land', gods: ['grind'], foes: ['swarm_mother', 'crawler', 'crawler'] },
  { name: 'front-hunt', place: 'no-mans-land', gods: ['hands'], foes: ['huntsman', 'privateer', 'bought'] },
  { name: 'undercity', place: 'undercity', gods: ['spin'], foes: ['many'] },
  { name: 'undercity-two', place: 'undercity', gods: [], foes: ['bedtime', 'inspector'] },
  { name: 'undercity-no', place: 'undercity', gods: [], foes: ['no_flip', 'old_no'] },
  { name: 'deep-critics', place: 'deep-end', gods: ['spin'], foes: ['critic', 'framer', 'deep_attendant'] },
  { name: 'deep-masks', place: 'deep-end', gods: ['flip'], foes: ['seer', 'mummer', 'mummer'] },
];
/** The boxes: the desk's narrow and wide, and the phone's narrow and wide (layout/screens.ts `FORMS`). */
export const BOXES = [
  { w: 1024, h: 768, form: 'desk' },
  { w: 1440, h: 900, form: 'desk' },
  { w: 712, h: 300, form: 'phone' },
  { w: 932, h: 430, form: 'phone' },
] as const;
export const theatreShots = (): readonly { id: string; width: number; height: number }[] =>
  BOUTS.flatMap((b) => BOXES.map((x) => ({ id: `theatre.${b.name}.${x.w}x${x.h}`, width: x.w, height: x.h })));

/**
 * The layout the client stands a fight by: the client's own (client/table.tsx, client/phone/table.ts) once it stands
 * Scuff on her set's level (the contract's `SET`, which the fight unit builds to), else the contract's levels alone, so
 * a look is always read against the levels the client will stand its figures on.
 */
export async function layoutFor(form: 'desk' | 'phone', place: FightPlace): Promise<{ readonly of: LayoutOf; readonly whose: string }> {
  try {
    const of = form === 'phone' ? (await import('../../phone/table.ts')).phoneLayoutOf : (await import('../../table.tsx')).layoutOf;
    const box: DesignBox = { size: { w: 1024, h: 768 }, scale: 1, offset: { x: 0, y: 0 }, fx: 0, fy: 0, form: 'desk' };
    const l = of(box, [{ uid: 1, enemy: 'trooper' }], place);
    const contact = (l.hero.feet.y - FEET_DROP * l.hero.height * DRAWN_SHARE - l.stage.y) / l.stage.h;
    if (Math.abs(contact - SET[place].hero.y) < 0.01) return { of, whose: 'client' };
  } catch (e) {
    console.warn('theatre: the client layout did not load', e);
  }
  return { of: levelsOnly, whose: 'levels' };
}

/** A figure's height as a share of the stage's, from the cast's own unit (client/skin/pictures.ts `heights`; packet 4). */
const tallOf = (enemy: string): number => 0.358 * (heights[aliasOf(enemy)] ?? heights[enemy] ?? 1);
const aliasOf = (enemy: string): string => (enemy.startsWith('bailiff') || enemy === 'rails_bailiff' ? 'bailiff' : enemy === 'velvet' ? 'villain' : enemy);
const LEADS = new Set(['knight_captain', 'marshal', 'shrine_walker', 'huntsman', 'swarm_mother', 'oathless', 'pay_wagon', 'town_clock', 'giant', 'cook', 'prizefighter', 'brother', 'lord', 'velvet', 'receiver']);

/**
 * The contract's levels alone (shape.tsx `SET`): Scuff on what she rides; a boss or a hard fight's lead on the first
 * perch, the Last Park's rail Bailiffs on its perches, every other foe on the floor across the foes' part; heights by
 * the cast's unit. The stage's rect is the desk's (under the bar, over the hand's band), or the phone's top three fifths.
 */
const levelsOnly: LayoutOf = (box, foes, place = 'holy-ground') => {
  const { w: W, h: H } = box.size;
  const phone = box.form === 'phone';
  const stage: Rect = phone ? { x: 0, y: 0, w: W, h: Math.round(H * 0.62) } : { x: 0, y: 40, w: W, h: H - 240 };
  const s = SET[place];
  const at = (x: number, y: number, tall: number) => ({ x: Math.round(x * W), y: Math.round(stage.y + y * stage.h + FEET_DROP * tall * DRAWN_SHARE) });
  const heroH = stage.h * 0.358 * (heights['player'] ?? 0.78);
  const plate = { x: 0, y: 0, w: 1, h: 1 };
  const perches = [...s.perches];
  const onPerch = foes.map((f, i) => (i === 0 && LEADS.has(f.enemy)) || (place === 'last-park' && f.enemy === 'rails_bailiff'));
  const floor = foes.filter((_, i) => !onPerch[i]).length;
  let k = 0;
  return {
    stage, bandTop: phone ? stage.y + stage.h : H - 200,
    hero: { feet: at(s.hero.x, s.hero.y, heroH), height: heroH, plate },
    foes: foes.map((f, i) => {
      const tall = stage.h * tallOf(f.enemy);
      const perch = onPerch[i] ? perches.shift() : undefined;
      const x = perch?.x ?? 0.44 + ((k++ + 0.5) / Math.max(1, floor)) * 0.52;
      const feet = at(x, perch?.y ?? s.floor, tall);
      return { uid: f.uid, feet, height: tall, plate, intent: feet, land: feet };
    }),
    line: plate, hand: plate, counters: plate, endColumn: plate,
  } satisfies FightLayout;
};

let scene: ReturnType<typeof world> | null = null;

/** Draws a theatre shot into `root`, sized to the viewport. */
export async function drawTheatre(root: HTMLElement, id: string): Promise<void> {
  const [, name, size] = id.split('.');
  const bout = BOUTS.find((b) => b.name === name)!;
  const [W, H] = size!.split('x').map(Number) as [number, number];
  const form = BOXES.find((b) => b.w === W && b.h === H)!.form;
  const box: DesignBox = { size: { w: W, h: H }, scale: 1, offset: { x: 0, y: 0 }, fx: 0, fy: 0, form };
  const foes = bout.foes.map((enemy, i) => ({ uid: i + 1, enemy }));
  const { of, whose } = await layoutFor(form, bout.place);
  const l = of(box, foes, bout.place);
  scene?.destroy();
  scene = null;
  root.replaceChildren();
  const page = document.createElement('div');
  page.dataset['layout'] = whose;
  page.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:#171b25`;
  const canvas = document.createElement('canvas');
  const r = l.stage;
  canvas.style.cssText = `position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;display:block`;
  page.append(canvas);
  root.append(page);
  const s = world(canvas, vigil, PLATE[bout.place]);
  scene = s;
  s.size(1, form);
  const unit = 5 / r.h;
  const figures = [
    { id: FIG.hero, art: heroArt(bout.gods), feet: l.hero.feet, height: l.hero.height },
    ...l.foes.map((f, i) => ({ id: FIG.foe(f.uid), art: ART.foe(bout.foes[i]!), feet: f.feet, height: f.height })),
  ];
  const marks: string[] = [];
  for (const f of figures) {
    // The stage's own placing (cinema/stage.tsx `draw`), at rest: the feet are inside the stage's rect.
    const x = f.feet.x - r.x, y = f.feet.y - r.y;
    const left = (x - r.w / 2) * unit;
    const up = (r.h / 2 - y + f.height * 0.53) * unit;
    s.place(f.id, f.art, left, up, f.height * DRAWN_SHARE * unit, 0, 0, 0, 0, 1, 1);
    const contact = f.feet.y - FEET_DROP * f.height * DRAWN_SHARE;
    marks.push(`<path d="M${f.feet.x - 14} ${contact}h28" stroke="#7cdcbc" stroke-width="1.5"/><path d="M${f.feet.x} ${contact - 6}v12" stroke="#7cdcbc" stroke-width="1.5"/>`);
  }
  s.draw(0);
  // The bar and the band, flat, where the page draws them; the plates and the line as their boxes.
  const outline = (b: Rect) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="#67646a" stroke-width="1"/>`;
  const parts = [...l.foes.map((f) => f.plate), l.hero.plate, l.line].filter((b) => b.w > 1).map(outline).join('');
  page.insertAdjacentHTML('beforeend', `<svg style="position:absolute;inset:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect x="0" y="0" width="${W}" height="${r.y}" fill="#171b25"/><rect x="0" y="${l.kerb.y}" width="${W}" height="${H - l.kerb.y}" fill="#171b25"/>` +
    `${parts}${marks.join('')}<text x="8" y="${H - 8}" fill="#67646a" font-family="monospace" font-size="12">layout: ${whose}</text></svg>`);
}
