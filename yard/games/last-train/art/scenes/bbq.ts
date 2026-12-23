import { addGround, addMoon, addSmoke, backdrop, box, cutoutTexture, cylinder, drawPersonFigure, label, lamp, material, plane, sphere, ink, bone, cocoa, cream, ground, lemon, lime, raspberry, sage, slate, slateDeep, steel, WIDTH, HEIGHT, type SceneContext } from './kit.ts';

// 2026-12-23, the owner's wording
export const banner = 'UnitedHealth Company BBQ';
// 2026-12-23, the owner's wording
export const pageLine = 'You are a cow and you were eaten by the worst fucking people in the world.';

function line3(T: any, scene: any, points: [number, number, number][], colour = ink, width = .035): void {
  const geometry = new T.BufferGeometry().setFromPoints(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
  scene.add(new T.Line(geometry, new T.LineBasicMaterial({ color: colour, linewidth: width })));
}

function arch(T: any, scene: any, x: number, z: number, w: number, h: number): void {
  box(T, scene, x, h / 2, z, w, h, .45, slateDeep);
  box(T, scene, x, h * .62, z + .25, w * .78, h * .18, .45, steel, .05, false);
}

export async function drawBbq({ T, scene, assets }: SceneContext): Promise<void> {
  backdrop(T, scene, '#292050', '#52648d');
  addMoon(T, scene, 7.25, 8.35, -5.1, .52);
  addGround(T, scene, sage);
  // Office park at the horizon, with a few lit windows and a haze plane.
  for (const [x, w, h] of [[-8.5, 2.5, 2.2], [-5.8, 2.3, 1.7], [-2.8, 2.0, 2.7], [1.0, 3.0, 1.8], [5.0, 2.7, 2.5]] as const) {
    box(T, scene, x, h / 2 + .1, -3.9, w, h, .75, '#3f4774');
    for (let i = 0; i < 3; i += 1) box(T, scene, x - w * .3 + i * w * .3, h * .6, -4.34, .14, .22, .03, i % 2 ? lime : lemon, 0, false);
  }
  // A wide sagging banner leaves the lower middle band calm for the page's sentence.
  cylinder(T, scene, -7.5, 6.95, -.7, .07, 6.5, slateDeep);
  cylinder(T, scene, 7.2, 6.95, -.7, .07, 6.5, slateDeep);
  label(T, scene, banner, -.05, 8.3, -.5, 12.8, 1.55, { fill: bone, size: 93 });
  line3(T, scene, [[-7.45, 7.62, -.58], [0, 7.48, -.58], [7.14, 7.62, -.58]], raspberry, .06);
  // String lights are small lemon pools, with a cool lime wire between them.
  line3(T, scene, [[-7.1, 6.4, -.4], [-3.2, 6.65, -.4], [1.1, 6.4, -.4], [6.8, 6.6, -.4]], slateDeep, .035);
  for (const [x, y, colour] of [[-6.3, 6.48, lemon], [-4.4, 6.58, lime], [-2.5, 6.59, lemon], [-.5, 6.51, lime], [1.5, 6.43, lemon], [3.5, 6.52, lime], [5.7, 6.58, lemon]] as const) {
    lamp(T, scene, x, y, -.2, .42, colour);
  }
  // Smoker, grill and its hot little opening.
  const smoker = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 3.1, 20), material(T, slate)); smoker.rotation.z = Math.PI / 2; smoker.position.set(-2.4, 2.25, .1); scene.add(smoker);
  cylinder(T, scene, -3.96, 2.25, .1, .78, .16, steel, 0, Math.PI / 2);
  cylinder(T, scene, -2.4, 3.32, .1, .28, 1.25, slate, 0, 0);
  cylinder(T, scene, -2.4, 4.02, .1, .39, .11, steel);
  cylinder(T, scene, -.95, 3.1, .1, .4, .22, steel);
  box(T, scene, -2.4, 1.1, .1, 3.25, .12, 1.2, slateDeep, .04);
  for (const x of [-3.55, -.95]) cylinder(T, scene, x, .5, .1, .08, 1.15, slateDeep);
  lamp(T, scene, -3.95, 2.25, .22, .65, lemon); addSmoke(T, scene, -2.4, 4.34, .1, 1.05);
  // Firebox glow and a burger carrying Daisy's lemon tag.
  const fire = new T.PointLight(lemon, 2.8, 4, 2); fire.position.set(-1.0, 1.35, 1.2); scene.add(fire);
  sphere(T, scene, -.95, 1.45, 1.1, .28, '#fff4a8', false);
  cylinder(T, scene, -.7, 1.6, 1.7, .55, .06, bone, Math.PI / 2);
  sphere(T, scene, -.7, 1.7, 1.77, .28, cocoa, false);
  box(T, scene, -.7, 1.98, 1.79, .15, .22, .03, lemon, .02);
  // Folding table, bowls, cups and plates in the near foreground.
  box(T, scene, 2.7, 1.2, 1.7, 7.5, .22, 1.7, bone, .06);
  for (const x of [-.3, 5.7]) { cylinder(T, scene, x, .28, 1.7, .07, 1.8, slateDeep, .08); cylinder(T, scene, x + .35, .28, 1.7, .07, 1.8, slateDeep, -.08); }
  for (const x of [1.0, 2.2, 3.6, 4.8]) { cylinder(T, scene, x, 1.38, 1.9, .32, .035, cream, 0, 0); cylinder(T, scene, x, 1.43, 1.9, .18, .06, x === 2.2 ? cocoa : '#d8d4c8', 0, 0); }
  box(T, scene, 1.45, 1.58, 1.85, .3, .35, .3, '#cbd8cf', .05); box(T, scene, 4.15, 1.58, 1.85, .3, .35, .3, '#cbd8cf', .05);
  // Four drawn office figures, each at a different depth.
  drawPersonFigure(T, scene, .15, .2, .75, 1.1, '#8f8fa8', 'tongs');
  drawPersonFigure(T, scene, 2.8, .1, -.25, .96, '#71819a', 'phone');
  drawPersonFigure(T, scene, 4.9, .05, -.05, .88, '#a57f86', 'plate');
  drawPersonFigure(T, scene, -5.5, .18, -1.1, .68, '#9b8192', 'line');
  // Daisy's supplied side-on head and shoulders. She sits behind the table, cropped by the right edge.
  const daisyTexture = await cutoutTexture(T, assets['daisyAside']!);
  plane(T, scene, 7.1, 4.05, 1.05, 6.4, 6.1, daisyTexture, true);
  // Uneven foreground blades and a dark contact blot make the ground read as a set.
  for (const x of [-8, -6.6, -5.2, -3.8, -2.4, -.9, .6, 2.1, 3.6, 5.1, 6.6, 8.1]) line3(T, scene, [[x, .03, 3.2], [x + .16, .45, 3.15], [x + .3, .06, 3.12]], '#b1b9a1', .025);
  // The page line belongs over the calm cloth at x≈0, y≈1.1, a 45%×18% window.
  void WIDTH; void HEIGHT; void ground; void cocoa; void cream; void raspberry; void slateDeep; void steel; void lemon; void lime; void ink; void material;
}
