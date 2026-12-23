import { bone, cocoa, cocoaDeep, cream, drawBush, drawFaceCow, drawHaze, drawLamp, drawPerson, ellipse, glow, ground, image, imageCrop, ink, lemon, line, lime, path, plum, raspberry, rounded, sage, slate, slateDeep, star, steel, text, WIDTH, HEIGHT, type SceneContext } from './kit.ts';

// 2026-12-23, the owner's wording
export const banner = 'UnitedHealth Company BBQ';
// 2026-12-23, the owner's wording
export const pageLine = 'You are a cow and you were eaten by the worst fucking people in the world.';

export function drawBbq({ ctx, assets }: SceneContext): void {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#27204f'); sky.addColorStop(.48, '#53588f'); sky.addColorStop(1, '#788c9c');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // violet dusk haze and distant office park
  drawHaze(ctx, -80, 90, 830, 170, '#aeb8e4', .24);
  drawHaze(ctx, 900, 160, 680, 170, '#d6b1cf', .14);
  for (const [x, y, r] of [[72, 90, 2], [152, 172, 3], [248, 75, 2], [365, 136, 2], [497, 84, 3], [640, 190, 2], [760, 86, 2], [1550, 96, 3], [1611, 188, 2]] as const) star(ctx, x, y, r);
  // distant buildings and blue lamps
  path(ctx, p => { p.moveTo(0, 463); p.lineTo(0, 340); p.lineTo(160, 350); p.lineTo(160, 390); p.lineTo(270, 390); p.lineTo(270, 314); p.lineTo(370, 330); p.lineTo(370, 377); p.lineTo(500, 377); p.lineTo(500, 300); p.lineTo(590, 314); p.lineTo(590, 463); p.closePath(); }, '#3d426e', ink, 9);
  for (const x of [40, 90, 198, 318, 409, 530]) { glow(ctx, x, 369, 48, lime, .25); ellipse(ctx, x, 369, 6, 6, lime, ink, 3); }
  // moon stays small and high like the game's Act 1 night
  glow(ctx, 1414, 145, 135, lime, .58); ellipse(ctx, 1414, 145, 52, 52, lime, ink, 8);
  ellipse(ctx, 1398, 128, 6, 4, '#dff39d', '', 0); ellipse(ctx, 1434, 166, 8, 5, '#b7d863', '', 0);
  // lawn and soft painted foreground
  const lawn = ctx.createLinearGradient(0, 470, 0, HEIGHT);
  lawn.addColorStop(0, '#819b91'); lawn.addColorStop(.5, '#627b79'); lawn.addColorStop(1, '#413b62');
  ctx.fillStyle = lawn; ctx.fillRect(0, 462, WIDTH, HEIGHT - 462);
  path(ctx, p => { p.moveTo(0, 542); p.bezierCurveTo(330, 495, 700, 555, 980, 512); p.bezierCurveTo(1240, 478, 1470, 525, WIDTH, 486); p.lineTo(WIDTH, 590); p.lineTo(0, 610); p.closePath(); }, '#96a59a', ink, 7);
  drawBush(ctx, 12, 520, 270, 160, '#4c6572'); drawBush(ctx, 1485, 516, 230, 150, '#4b6070');
  // open banner, deliberately away from the calm page area
  rounded(ctx, 700, 48, 880, 136, 12, bone, ink, 11);
  line(ctx, [[730, 80], [1550, 80]], raspberry, 9);
  text(ctx, banner, 1140, 122, 61, ink, 'center', 800);
  // smoker and grill, with a little hot lemon light
  glow(ctx, 895, 578, 155, lemon, .36);
  rounded(ctx, 765, 448, 285, 154, 34, slate, ink, 11);
  ellipse(ctx, 765, 525, 36, 73, steel, ink, 9);
  ellipse(ctx, 765, 525, 16, 41, '#5b5a81', ink, 5);
  rounded(ctx, 845, 399, 85, 66, 24, slate, ink, 8);
  ellipse(ctx, 888, 391, 40, 12, steel, ink, 7);
  path(ctx, p => { p.moveTo(965, 404); p.lineTo(1005, 379); p.lineTo(1038, 404); p.lineTo(1007, 431); p.closePath(); }, steel, ink, 7);
  line(ctx, [[805, 467], [1017, 467]], steel, 7); line(ctx, [[805, 523], [1017, 523]], '#74779c', 5);
  for (const x of [790, 1008]) { line(ctx, [[x, 600], [x - 20, 687]], ink, 12); line(ctx, [[x + 24, 600], [x + 44, 687]], ink, 12); }
  ellipse(ctx, 866, 570, 55, 15, '#d9d1bd', ink, 5);
  path(ctx, p => { p.moveTo(830, 568); p.bezierCurveTo(842, 530, 896, 531, 914, 566); p.bezierCurveTo(890, 584, 850, 585, 830, 568); p.closePath(); }, cocoa, ink, 7);
  // the joke object: Daisy's lemon tag stuck in a burger
  rounded(ctx, 867, 536, 22, 30, 4, lemon, ink, 4); line(ctx, [[878, 536], [878, 527]], ink, 4);
  // folding tables and the awful corporate spread
  rounded(ctx, 1090, 546, 485, 35, 10, bone, ink, 8);
  for (const x of [1125, 1535]) { line(ctx, [[x, 580], [x - 26, 745]], ink, 11); line(ctx, [[x + 28, 580], [x + 58, 745]], ink, 11); }
  for (const item of [[1140, 526], [1210, 520], [1300, 523], [1445, 525]] as const) {
    const x = item[0]; const y = item[1];
    ellipse(ctx, x, y, 30, 14, cream, ink, 4); ellipse(ctx, x, y - 4, 22, 9, '#eee2c9', ink, 3);
  }
  rounded(ctx, 1188, 498, 40, 26, 5, '#d6dfd8', ink, 4); line(ctx, [[1208, 499], [1208, 522]], raspberry, 5);
  rounded(ctx, 1370, 500, 40, 26, 5, '#d6dfd8', ink, 4); line(ctx, [[1390, 500], [1390, 522]], raspberry, 5);
  // people are drawn silhouettes with posture and face, then tucked behind the near cow
  drawPerson(ctx, 1174, 550, 1.05, '#b4a2a2', 'tongs');
  drawPerson(ctx, 1425, 552, .98, '#8892ac', 'phone');
  drawPerson(ctx, 1570, 585, .74, '#a98b83', 'line');
  // Daisy's cropped body is large and close, with a custom front-facing head over it.
  const daisy = assets['daisy'];
  if (daisy) {
    imageCrop(ctx, daisy, 215, 30, 735, 450, 80, 455, 735, 450, 1);
    // Broad cream shoulder joins the hand-drawn face to the painted body.
    path(ctx, p => { p.moveTo(215, 402); p.bezierCurveTo(285, 420, 407, 423, 486, 478); p.bezierCurveTo(500, 507, 518, 550, 526, 586); p.lineTo(177, 586); p.bezierCurveTo(184, 520, 195, 454, 215, 402); p.closePath(); }, '#fff3d6', ink, 9);
    path(ctx, p => { p.moveTo(75, 826); p.bezierCurveTo(150, 790, 245, 812, 330, 838); p.lineTo(95, 858); p.closePath(); }, '#b1a8ae', ink, 7);
  }
  drawFaceCow(ctx, 310, 377, 1.04);
  // a few foreground blades keep the lawn from reading as an empty flat floor
  for (let x = 20; x < WIDTH; x += 54) {
    const y = 846 + ((x * 17) % 54);
    line(ctx, [[x, y], [x + 13, y - 30 - (x % 18)], [x + 25, y - 7]], '#b9c0aa', 4);
  }
  // Keep the upper-right middle band calm for the page's printed line.
  ctx.save(); ctx.globalAlpha = .08; rounded(ctx, 875, 205, 720, 170, 30, '#dce4e1', '', 0); ctx.restore();
  // small hand-lettered caption-like mark is intentionally absent: the page supplies its own words.
}
