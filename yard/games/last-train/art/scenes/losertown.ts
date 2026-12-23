import { bone, cocoaDeep, cream, drawBush, drawDevilSpeech, drawDoor, drawFaceCow, drawHaze, ellipse, glow, ground, image, imageCrop, ink, lemon, line, lime, path, plum, raspberry, rounded, sage, slate, slateDeep, star, text, WIDTH, HEIGHT, type SceneContext } from './kit.ts';

// 2026-12-23, the owner's wording
export const sign = 'LOSERTOWN';
// 2026-12-23, the owner's wording
export const doors = ['return to middle school', 'fired on the first day', '40 and single', 'reply all', 'called the teacher mom', 'parallel parking, with an audience'];
export const pageLine = 'And so you were sent to Human Hell.';
export const devilLine = 'Now, what am I going to do with you?';

function drawCattlemanChin(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  // A small added hand makes the provided cattleman cut-out read as the receptionist pose.
  line(ctx, [[x + 42 * s, y - 110 * s], [x + 15 * s, y - 72 * s], [x + 8 * s, y - 42 * s]], '#e1b5a5', 14 * s);
  ellipse(ctx, x + 2 * s, y - 43 * s, 14 * s, 10 * s, '#e1b5a5', ink, 4 * s);
}

export function drawLosertown({ ctx, assets }: SceneContext): void {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#21183d'); sky.addColorStop(.5, '#4a356d'); sky.addColorStop(1, '#9c6f86');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawHaze(ctx, 20, 90, 740, 180, '#bfa4d1', .26);
  drawHaze(ctx, 1050, 210, 740, 160, '#dc9ab2', .16);
  for (const item of [[70, 75, 2], [160, 178, 2], [279, 110, 3], [430, 62, 2], [590, 154, 2], [755, 94, 2], [1280, 72, 2], [1554, 166, 3]] as const) star(ctx, item[0], item[1], item[2]);
  glow(ctx, 1470, 130, 125, lime, .55); ellipse(ctx, 1470, 130, 48, 48, lime, ink, 8);
  ellipse(ctx, 1456, 118, 7, 4, '#eff6a6', '', 0);
  // distant motel strip and the floor below the reception
  path(ctx, p => { p.moveTo(0, 544); p.lineTo(0, 405); p.lineTo(150, 385); p.lineTo(270, 422); p.lineTo(420, 370); p.lineTo(610, 430); p.lineTo(805, 390); p.lineTo(990, 425); p.lineTo(1150, 360); p.lineTo(1400, 421); p.lineTo(1672, 380); p.lineTo(1672, 544); p.closePath(); }, '#3d315d', ink, 9);
  for (const x of [62, 224, 498, 740, 1064, 1310, 1565]) { glow(ctx, x, 440, 48, lemon, .23); rounded(ctx, x - 11, 431, 22, 17, 4, lemon, ink, 3); }
  const floor = ctx.createLinearGradient(0, 505, 0, HEIGHT);
  floor.addColorStop(0, '#75818d'); floor.addColorStop(.55, '#5a6676'); floor.addColorStop(1, '#302a4d');
  ctx.fillStyle = floor; ctx.fillRect(0, 505, WIDTH, HEIGHT - 505);
  path(ctx, p => { p.moveTo(0, 558); p.bezierCurveTo(380, 522, 780, 587, 1100, 535); p.bezierCurveTo(1350, 510, 1495, 558, WIDTH, 530); p.lineTo(WIDTH, 600); p.lineTo(0, 614); p.closePath(); }, '#88908d', ink, 7);
  drawBush(ctx, 8, 526, 250, 135, '#434e67'); drawBush(ctx, 1460, 522, 230, 145, '#41465e');
  // LOSERTOWN sign is the one bright cheap fair / motel strip element.
  glow(ctx, 1190, 178, 250, raspberry, .45);
  rounded(ctx, 835, 70, 735, 190, 20, slateDeep, ink, 12);
  rounded(ctx, 865, 98, 675, 135, 12, '#6d3c73', raspberry, 8);
  text(ctx, sign, 1202, 169, 106, lemon, 'center', 900);
  // reception desk and cattleman, kept left so the sign and the calm page area stay open.
  rounded(ctx, 88, 620, 525, 54, 12, bone, ink, 10);
  rounded(ctx, 124, 674, 453, 155, 18, '#6b5776', ink, 10);
  line(ctx, [[164, 724], [536, 724]], '#9c86a4', 6);
  ellipse(ctx, 260, 742, 15, 10, lemon, ink, 3);
  const devil = assets['devil'];
  if (devil) image(ctx, devil, 170, 170, 245, 776);
  drawCattlemanChin(ctx, 300, 329, .88);
  // The pen and tally book sell the overworked cattleman at a glance.
  line(ctx, [[343, 356], [386, 318]], raspberry, 6);
  line(ctx, [[386, 318], [397, 307]], ink, 4);
  drawDevilSpeech(ctx, 405, 298, devilLine);
  // Daisy is in the foreground, large enough to own the joke and ignore the room.
  const daisy = assets['daisy'];
  if (daisy) {
    imageCrop(ctx, daisy, 215, 30, 735, 450, 18, 535, 600, 367, 1);
    path(ctx, p => { p.moveTo(14, 855); p.bezierCurveTo(100, 824, 212, 838, 294, 868); p.lineTo(28, 886); p.closePath(); }, '#b1a8ae', ink, 7);
    path(ctx, p => { p.moveTo(165, 458); p.bezierCurveTo(235, 470, 350, 478, 404, 530); p.bezierCurveTo(430, 565, 438, 602, 446, 637); p.lineTo(124, 637); p.bezierCurveTo(133, 565, 146, 499, 165, 458); p.closePath(); }, cream, ink, 9);
  }
  drawFaceCow(ctx, 260, 430, .86);
  // waiting line, small and crushed but clearly human.
  drawWaiting(ctx, 52, 846, .7); drawWaiting(ctx, 566, 846, .78); drawWaiting(ctx, 665, 846, .64);
  // six humiliation rooms, with peeked interiors. Large boards keep letters at least 30 px in the final still.
  drawDoor(ctx, 692, 410, 294, 210, doors[0]!, 'locker');
  drawDoor(ctx, 1014, 410, 294, 210, doors[1]!, 'box');
  drawDoor(ctx, 1336, 410, 294, 210, doors[2]!, 'table');
  drawDoor(ctx, 692, 700, 294, 132, doors[3]!, 'desk');
  drawDoor(ctx, 1014, 700, 294, 132, doors[4]!, 'chair');
  drawDoor(ctx, 1336, 700, 294, 132, doors[5]!, 'bed');
  // quiet page area. It is a clean patch of middle-right sky, away from face, sign and all door labels.
  ctx.save(); ctx.globalAlpha = .07; rounded(ctx, 820, 275, 750, 170, 26, '#e5d6e9', '', 0); ctx.restore();
  // foreground grass, sparse and glossy
  for (let x = 14; x < WIDTH; x += 56) {
    const y = 885 + ((x * 13) % 34);
    line(ctx, [[x, y], [x + 13, y - 27 - (x % 14)], [x + 27, y - 7]], '#a6ad9d', 4);
  }
}

function drawWaiting(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ellipse(ctx, x, y - 96 * s, 20 * s, 23 * s, '#c5a7a6', ink, 5 * s);
  path(ctx, p => { p.moveTo(x - 18 * s, y - 112 * s); p.bezierCurveTo(x - 4 * s, y - 124 * s, x + 13 * s, y - 121 * s, x + 18 * s, y - 106 * s); p.lineTo(x + 9 * s, y - 101 * s); p.lineTo(x - 17 * s, y - 103 * s); p.closePath(); }, cocoaDeep, ink, 3 * s);
  line(ctx, [[x - 10 * s, y - 96 * s], [x - 3 * s, y - 98 * s]], ink, 2 * s); line(ctx, [[x + 4 * s, y - 98 * s], [x + 11 * s, y - 96 * s]], ink, 2 * s);
  line(ctx, [[x - 8 * s, y - 84 * s], [x + 8 * s, y - 84 * s]], ink, 2 * s);
  path(ctx, p => { p.moveTo(x - 36 * s, y - 72 * s); p.bezierCurveTo(x - 53 * s, y - 35 * s, x - 43 * s, y + 8 * s, x - 55 * s, y + 38 * s); p.lineTo(x + 53 * s, y + 38 * s); p.bezierCurveTo(x + 38 * s, y - 5 * s, x + 46 * s, y - 42 * s, x + 30 * s, y - 72 * s); p.closePath(); }, '#777793', ink, 7 * s);
  line(ctx, [[x - 25 * s, y + 34 * s], [x - 41 * s, y + 129 * s]], slateDeep, 9 * s);
  line(ctx, [[x + 25 * s, y + 34 * s], [x + 40 * s, y + 129 * s]], slateDeep, 9 * s);
  line(ctx, [[x - 30 * s, y - 48 * s], [x - 83 * s, y - 10 * s]], '#c5a7a6', 11 * s);
  line(ctx, [[x + 30 * s, y - 48 * s], [x + 78 * s, y - 10 * s]], '#c5a7a6', 11 * s);
  ctx.strokeStyle = ink; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x - 14 * s, y - 102 * s); ctx.quadraticCurveTo(x, y - 94 * s, x + 14 * s, y - 102 * s); ctx.stroke();
}
