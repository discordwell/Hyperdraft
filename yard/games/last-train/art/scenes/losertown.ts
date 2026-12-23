import { addGround, addMoon, backdrop, box, cutoutTexture, cylinder, drawPersonFigure, label, lamp, plane, sphere, bone, cream, ink, lemon, lime, raspberry, sage, slate, slateDeep, steel, type SceneContext } from './kit.ts';

// 2026-12-23, the owner's wording
export const sign = 'LOSERTOWN';
// 2026-12-23, the owner's wording
export const doors = ['return to middle school', 'fired on the first day', '40 and single', 'reply all', 'called the teacher mom', 'parallel parking, with an audience'];
export const pageLine = 'And so you were sent to Human Hell.';
export const devilLine = "Now, what am I going to do with you?";

function rail(T: any, scene: any, x: number, y: number, z: number, w: number): void { box(T, scene, x, y, z, w, .12, .18, steel, .02); }

export async function drawLosertown({ T, scene, assets }: SceneContext): Promise<void> {
  backdrop(T, scene, '#24183f', '#61446f');
  addMoon(T, scene, 8.0, 8.45, -5.1, .52);
  addGround(T, scene, '#62677d');
  // Violet canyon shoulders and distant motel strip.
  for (const [x, w, h] of [[-9, 4.8, 4.2], [-5.4, 2.4, 2.4], [11, 5.0, 4.8]] as const) box(T, scene, x, h / 2, -3.8, w, h, .7, '#3f315d');
  box(T, scene, 6.7, 4.85, -1.8, 9.5, 8.5, .75, '#555475');
  box(T, scene, 6.7, 4.55, -1.35, 9.0, .12, .18, raspberry, .02);
  // Two gallery walks, posts, and the stair tower give the motel real depth.
  box(T, scene, 6.7, 3.75, -.75, 9.3, .22, 1.15, slate, .04);
  box(T, scene, 6.7, 6.75, -.75, 9.3, .22, 1.15, slate, .04);
  for (const x of [2.2, 5.2, 8.2, 11.2]) { cylinder(T, scene, x, 5.35, -.75, .09, 5.8, steel); cylinder(T, scene, x, 2.35, -.75, .07, 1.3, steel); }
  // Side stairs, built as a stack of real steps.
  for (let i = 0; i < 7; i += 1) box(T, scene, 1.0 + i * .22, .3 + i * .25, -.2, 1.7, .22, 1.5, slate, .03);
  rail(T, scene, 1.02, 2.22, -.1, 2.2); rail(T, scene, 1.55, 2.22, -.1, 1.25);
  // Door slabs and their lit cracks. The owner's three are on the lower gallery.
  const xs = [4.05, 6.82, 9.59];
  for (let i = 0; i < xs.length; i += 1) {
    const x = xs[i]!;
    box(T, scene, x, 4.72, -.62, 2.05, 1.78, .16, '#343553', .04);
    box(T, scene, x + .72, 4.72, -.71, .10, 1.45, .03, '#f4d987', .01, false); lamp(T, scene, x + .9, 5.8, -.5, .28, lemon);
    label(T, scene, doors[i]!, x, 3.62, -.62, 2.35, .63, { fill: bone, size: 40, lines: i === 0 ? ['return to', 'middle school'] : i === 1 ? ['fired on', 'the first day'] : ['40 and', 'single'] });
    box(T, scene, x, 7.62, -.62, 2.05, 1.62, .16, '#343553', .04);
    box(T, scene, x + .72, 7.62, -.71, .10, 1.3, .03, '#f4d987', .01, false); lamp(T, scene, x + .9, 8.65, -.5, .26, lemon);
    const upper = doors[i + 3]!;
    label(T, scene, upper, x, 6.55, -.62, 2.35, .63, { fill: bone, size: 37, lines: i === 0 ? ['reply all'] : i === 1 ? ['called the', 'teacher mom'] : ['parallel parking,', 'with an audience'] });
  }
  // Big cheap-fair sign, one dark bulb left intentionally.
  label(T, scene, sign, 6.75, 10.0, -.3, 8.7, 1.55, { fill: '#63366f', ink: lemon, size: 116, glow: raspberry });
  box(T, scene, 6.75, 10.0, -.58, 9.2, 1.9, .16, slateDeep, .04);
  label(T, scene, sign, 6.75, 10.0, -.72, 8.7, 1.55, { fill: '#63366f', ink: lemon, size: 116 });
  // Reception desk is in open air, lit from below so the Devil is found first.
  box(T, scene, 1.35, 1.58, 2.2, 5.5, .2, 1.45, bone, .06);
  box(T, scene, 1.35, .9, 2.2, 4.85, 1.25, 1.1, '#655674', .06);
  box(T, scene, 1.35, 1.08, 2.82, 4.1, .07, .04, raspberry, .01, false);
  lamp(T, scene, 1.35, 1.85, 2.72, .62, lemon);
  // The cattleman cut-out keeps the exact player-facing Devil and his open book.
  const devilTexture = await cutoutTexture(T, assets['devilBook']!);
  plane(T, scene, 1.4, 4.45, 1.72, 6.6, 4.95, devilTexture, true);
  // A crisp plum pen line and a slight brow mark read over the painted pose.
  cylinder(T, scene, 1.0, 3.75, 2.24, .025, 1.05, raspberry, .0, -.58);
  // Daisy is in front of the room, looking past the Devil at the viewer.
  const daisyTexture = await cutoutTexture(T, assets['daisyLook']!);
  plane(T, scene, -6.9, 4.05, 2.35, 6.7, 6.55, daisyTexture, true);
  // Crushed ordinary people wait by the stair, with one small box and plant.
  drawPersonFigure(T, scene, 3.0, .02, .2, .62, '#777793', 'line');
  drawPersonFigure(T, scene, 2.1, .02, -.02, .56, '#8c7e91', 'line');
  drawPersonFigure(T, scene, 1.55, .02, -.24, .5, '#6f7b8f', 'line');
  box(T, scene, 2.45, .78, .65, .55, .68, .5, '#ba9e88', .04);
  cylinder(T, scene, 2.45, 1.28, .65, .14, .44, sage);
  sphere(T, scene, 2.45, 1.56, .65, .32, '#5d826e', false);
  // Quiet page area is the dark desk front and ground at the lower left-middle.
  void pageLine; void devilLine; void ink; void steel; void raspberry; void slate; void slateDeep; void cream; void sage; void lemon; void lime; void bone; void cylinder; void sphere; void plane; void label; void box; void lamp; void addGround; void addMoon; void backdrop; void drawPersonFigure; void cutoutTexture; void T; void scene; void assets;
}
