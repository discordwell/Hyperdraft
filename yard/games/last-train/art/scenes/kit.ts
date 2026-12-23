// Small shared paint kit for Last Train's two opening stills.
export const WIDTH = 1672;
export const HEIGHT = 941;
export const SCALE = 2;

export const ink = '#331d45';
export const plum = '#241a3f';
export const raspberry = '#bd3f78';
export const raspberryDark = '#7c2e61';
export const lemon = '#f2ec83';
export const lime = '#c8e967';
export const bone = '#f5e7cf';
export const cream = '#fff3d6';
export const cocoa = '#71413f';
export const cocoaDeep = '#4d2d3b';
export const slate = '#4a496f';
export const slateDeep = '#292849';
export const steel = '#a7a8c6';
export const sage = '#778a84';
export const ground = '#65727b';
export const pink = '#dc8fa4';

export type AssetMap = Record<string, string>;
export type SceneContext = { ctx: CanvasRenderingContext2D; assets: Record<string, HTMLImageElement> };

export function configure(ctx: CanvasRenderingContext2D): void {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.textBaseline = 'middle';
}

export function path(ctx: CanvasRenderingContext2D, d: (p: Path2D) => void, fill: string, stroke = ink, width = 8): void {
  const p = new Path2D();
  d(p);
  ctx.fillStyle = fill;
  ctx.fill(p);
  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(p);
  }
}

export function line(ctx: CanvasRenderingContext2D, points: readonly [number, number][], color = ink, width = 6): void {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(points[0]![0], points[0]![1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, stroke = ink, width = 7): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

export function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, stroke = ink, width = 8): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

export function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color = ink, align: CanvasTextAlign = 'left', weight = 700, family = 'Archivo, Arial, sans-serif'): void {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

export function wrapText(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, maxWidth: number, lineHeight: number, size: number, color = ink, weight = 700, align: CanvasTextAlign = 'left'): number {
  ctx.font = `${weight} ${size}px Archivo, Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  const words = value.split(/\s+/);
  let row = '';
  let rows = 0;
  for (const word of words) {
    const next = row ? `${row} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && row) {
      ctx.fillText(row, x, y + rows * lineHeight);
      rows += 1;
      row = word;
    } else row = next;
  }
  if (row) {
    ctx.fillText(row, x, y + rows * lineHeight);
    rows += 1;
  }
  return rows;
}

export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, alpha = 0.8): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `${color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`);
  g.addColorStop(0.35, `${color}${Math.round(alpha * 0.36 * 255).toString(16).padStart(2, '0')}`);
  g.addColorStop(1, `${color}00`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function image(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

export function imageCrop(ctx: CanvasRenderingContext2D, img: HTMLImageElement, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

export function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color = '#d4d1ef'): void {
  ellipse(ctx, x, y, r, r, color, '', 0);
}

export function drawHaze(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, alpha = 0.28): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + h * .55);
  ctx.bezierCurveTo(x + w * .15, y - h * .15, x + w * .3, y + h * .15, x + w * .46, y + h * .36);
  ctx.bezierCurveTo(x + w * .62, y + h * .58, x + w * .76, y - h * .1, x + w, y + h * .35);
  ctx.bezierCurveTo(x + w * .78, y + h, x + w * .28, y + h * .8, x, y + h * .55);
  ctx.fill();
  ctx.restore();
}

export function drawLamp(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1): void {
  glow(ctx, x, y, 95 * scale, lemon, .75);
  rounded(ctx, x - 24 * scale, y - 34 * scale, 48 * scale, 68 * scale, 8 * scale, slate, ink, 7 * scale);
  rounded(ctx, x - 14 * scale, y - 21 * scale, 28 * scale, 42 * scale, 5 * scale, '#fff9cf', ink, 4 * scale);
  line(ctx, [[x - 30 * scale, y - 42 * scale], [x + 30 * scale, y - 42 * scale]], ink, 6 * scale);
}

export function drawBush(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill = slateDeep): void {
  path(ctx, p => {
    p.moveTo(x, y + h);
    p.bezierCurveTo(x + w * .05, y + h * .48, x + w * .08, y + h * .2, x + w * .24, y + h * .3);
    p.bezierCurveTo(x + w * .3, y - h * .05, x + w * .47, y + h * .2, x + w * .55, y + h * .25);
    p.bezierCurveTo(x + w * .7, y - h * .02, x + w * .83, y + h * .27, x + w, y + h * .12);
    p.lineTo(x + w, y + h);
    p.closePath();
  }, fill, ink, 7);
}

export function drawFaceCow(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  // Front-facing Daisy head. The eyelids and flat mouth carry the joke at a glance.
  path(ctx, p => {
    p.moveTo(x - 112 * s, y - 62 * s);
    p.bezierCurveTo(x - 126 * s, y - 145 * s, x - 52 * s, y - 188 * s, x, y - 184 * s);
    p.bezierCurveTo(x + 60 * s, y - 188 * s, x + 132 * s, y - 135 * s, x + 112 * s, y - 60 * s);
    p.bezierCurveTo(x + 102 * s, y + 10 * s, x + 62 * s, y + 52 * s, x, y + 64 * s);
    p.bezierCurveTo(x - 62 * s, y + 52 * s, x - 102 * s, y + 10 * s, x - 112 * s, y - 62 * s);
    p.closePath();
  }, cream, ink, 10 * s);
  // cocoa patch round the eye
  path(ctx, p => {
    p.moveTo(x - 105 * s, y - 104 * s);
    p.bezierCurveTo(x - 71 * s, y - 164 * s, x - 16 * s, y - 148 * s, x - 13 * s, y - 86 * s);
    p.bezierCurveTo(x - 12 * s, y - 35 * s, x - 50 * s, y - 17 * s, x - 91 * s, y - 43 * s);
    p.closePath();
  }, cocoa, ink, 5 * s);
  // ears
  path(ctx, p => { p.moveTo(x - 85 * s, y - 143 * s); p.bezierCurveTo(x - 202 * s, y - 191 * s, x - 218 * s, y - 91 * s, x - 106 * s, y - 92 * s); p.closePath(); }, '#d6a0a6', ink, 9 * s);
  path(ctx, p => { p.moveTo(x + 85 * s, y - 143 * s); p.bezierCurveTo(x + 202 * s, y - 191 * s, x + 218 * s, y - 91 * s, x + 106 * s, y - 92 * s); p.closePath(); }, '#d6a0a6', ink, 9 * s);
  // cream blaze
  path(ctx, p => { p.moveTo(x - 18 * s, y - 177 * s); p.bezierCurveTo(x + 32 * s, y - 145 * s, x + 37 * s, y - 55 * s, x + 10 * s, y + 32 * s); p.bezierCurveTo(x - 5 * s, y + 55 * s, x - 27 * s, y + 42 * s, x - 34 * s, y + 2 * s); p.bezierCurveTo(x - 42 * s, y - 67 * s, x - 43 * s, y - 122 * s, x - 18 * s, y - 177 * s); p.closePath(); }, '#fff7db', '', 0);
  // half-closed eyes
  ctx.strokeStyle = ink; ctx.lineWidth = 10 * s;
  ctx.beginPath(); ctx.moveTo(x - 70 * s, y - 85 * s); ctx.quadraticCurveTo(x - 39 * s, y - 61 * s, x - 12 * s, y - 82 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14 * s, y - 82 * s); ctx.quadraticCurveTo(x + 42 * s, y - 61 * s, x + 72 * s, y - 85 * s); ctx.stroke();
  ellipse(ctx, x - 45 * s, y - 79 * s, 5 * s, 4 * s, '#eadc77', ink, 2 * s);
  ellipse(ctx, x + 46 * s, y - 79 * s, 5 * s, 4 * s, '#eadc77', ink, 2 * s);
  // muzzle, nostrils and straight mouth
  ellipse(ctx, x, y + 5 * s, 71 * s, 44 * s, pink, ink, 8 * s);
  ellipse(ctx, x - 32 * s, y + 1 * s, 8 * s, 6 * s, cocoaDeep, '', 0);
  ellipse(ctx, x + 32 * s, y + 1 * s, 8 * s, 6 * s, cocoaDeep, '', 0);
  line(ctx, [[x - 31 * s, y + 30 * s], [x + 31 * s, y + 30 * s]], ink, 7 * s);
  // lemon ear tag
  rounded(ctx, x + 101 * s, y - 109 * s, 31 * s, 43 * s, 5 * s, lemon, ink, 5 * s);
  line(ctx, [[x + 116 * s, y - 109 * s], [x + 116 * s, y - 126 * s]], ink, 5 * s);
}

export function drawPerson(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, coat: string, pose: 'tongs' | 'phone' | 'line' = 'line', skin = '#e0b9a6'): void {
  // Layered silhouettes keep even the background humans drawn, rather than capsule-like.
  ellipse(ctx, x, y - 142 * s, 27 * s, 31 * s, skin, ink, 6 * s);
  path(ctx, p => { p.moveTo(x - 45 * s, y - 112 * s); p.bezierCurveTo(x - 77 * s, y - 86 * s, x - 62 * s, y - 26 * s, x - 76 * s, y + 24 * s); p.lineTo(x + 76 * s, y + 24 * s); p.bezierCurveTo(x + 58 * s, y - 25 * s, x + 72 * s, y - 83 * s, x + 42 * s, y - 112 * s); p.closePath(); }, coat, ink, 8 * s);
  path(ctx, p => { p.moveTo(x - 56 * s, y + 20 * s); p.lineTo(x - 26 * s, y + 20 * s); p.lineTo(x - 33 * s, y + 170 * s); p.lineTo(x - 66 * s, y + 170 * s); p.closePath(); }, slateDeep, ink, 8 * s);
  path(ctx, p => { p.moveTo(x + 25 * s, y + 20 * s); p.lineTo(x + 57 * s, y + 20 * s); p.lineTo(x + 72 * s, y + 170 * s); p.lineTo(x + 39 * s, y + 170 * s); p.closePath(); }, slateDeep, ink, 8 * s);
  if (pose === 'tongs') {
    line(ctx, [[x + 37 * s, y - 72 * s], [x + 110 * s, y - 10 * s], [x + 138 * s, y - 64 * s]], ink, 8 * s);
    line(ctx, [[x + 138 * s, y - 64 * s], [x + 149 * s, y - 81 * s]], steel, 7 * s);
    line(ctx, [[x + 138 * s, y - 64 * s], [x + 147 * s, y - 42 * s]], steel, 7 * s);
  } else if (pose === 'phone') {
    line(ctx, [[x + 40 * s, y - 78 * s], [x + 91 * s, y - 111 * s]], skin, 14 * s);
    rounded(ctx, x + 82 * s, y - 150 * s, 32 * s, 54 * s, 5 * s, slateDeep, ink, 5 * s);
    line(ctx, [[x - 42 * s, y - 77 * s], [x - 109 * s, y - 110 * s]], skin, 14 * s);
  } else {
    line(ctx, [[x - 34 * s, y - 72 * s], [x - 84 * s, y - 10 * s]], skin, 14 * s);
    line(ctx, [[x + 33 * s, y - 72 * s], [x + 75 * s, y - 18 * s]], skin, 14 * s);
  }
  // a small sticker and tired eyes make them office people without likeness.
  rounded(ctx, x - 19 * s, y - 60 * s, 38 * s, 17 * s, 3 * s, bone, ink, 3 * s);
  line(ctx, [[x - 14 * s, y - 151 * s], [x - 3 * s, y - 148 * s]], ink, 3 * s);
  line(ctx, [[x + 5 * s, y - 148 * s], [x + 16 * s, y - 151 * s]], ink, 3 * s);
  line(ctx, [[x - 9 * s, y - 130 * s], [x + 9 * s, y - 130 * s]], ink, 3 * s);
}

export function drawDoor(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string, peek: 'locker' | 'box' | 'table' | 'desk' | 'chair' | 'bed'): void {
  rounded(ctx, x, y, w, h, 12, slate, ink, 10);
  ctx.fillStyle = '#5b5d86'; ctx.fillRect(x + 15, y + 15, w - 30, h - 30);
  // inner ink frame, hinge, knob and a crack of the room beyond
  ctx.strokeStyle = '#9b9cc4'; ctx.lineWidth = 5; ctx.strokeRect(x + 25, y + 25, w - 50, h - 50);
  ellipse(ctx, x + w - 32, y + h * .55, 7, 7, lemon, ink, 3);
  ctx.save(); ctx.globalAlpha = .9;
  if (peek === 'locker') {
    rounded(ctx, x + w * .23, y + h * .34, w * .22, h * .52, 4, '#8991ae', ink, 4);
    line(ctx, [[x + w * .26, y + h * .47], [x + w * .42, y + h * .47]], ink, 3);
    line(ctx, [[x + w * .26, y + h * .58], [x + w * .42, y + h * .58]], ink, 3);
  } else if (peek === 'box') {
    path(ctx, p => { p.moveTo(x + w * .2, y + h * .78); p.lineTo(x + w * .4, y + h * .5); p.lineTo(x + w * .7, y + h * .62); p.lineTo(x + w * .55, y + h * .85); p.closePath(); }, '#b18d77', ink, 4);
    line(ctx, [[x + w * .4, y + h * .5], [x + w * .55, y + h * .64]], ink, 3);
  } else if (peek === 'table') {
    line(ctx, [[x + w * .2, y + h * .58], [x + w * .72, y + h * .58]], bone, 8);
    line(ctx, [[x + w * .3, y + h * .58], [x + w * .24, y + h * .84]], bone, 6);
    line(ctx, [[x + w * .62, y + h * .58], [x + w * .7, y + h * .84]], bone, 6);
    ellipse(ctx, x + w * .47, y + h * .48, 15, 8, lemon, ink, 3);
  } else if (peek === 'desk') {
    rounded(ctx, x + w * .18, y + h * .49, w * .58, h * .13, 5, bone, ink, 4);
    line(ctx, [[x + w * .24, y + h * .62], [x + w * .21, y + h * .84]], bone, 5);
    line(ctx, [[x + w * .7, y + h * .62], [x + w * .73, y + h * .84]], bone, 5);
  } else if (peek === 'chair') {
    rounded(ctx, x + w * .3, y + h * .48, w * .3, h * .12, 4, raspberry, ink, 4);
    line(ctx, [[x + w * .35, y + h * .6], [x + w * .31, y + h * .82]], ink, 5);
    line(ctx, [[x + w * .56, y + h * .6], [x + w * .62, y + h * .82]], ink, 5);
  } else {
    rounded(ctx, x + w * .23, y + h * .35, w * .48, h * .45, 8, '#7d7697', ink, 5);
    ellipse(ctx, x + w * .48, y + h * .43, 25, 25, cream, ink, 4);
  }
  ctx.restore();
  wrapText(ctx, label, x + w / 2, y + h + 29, w - 20, 31, 30, cream, 700, 'center');
}

export function drawDevilSpeech(ctx: CanvasRenderingContext2D, x: number, y: number, value: string): void {
  // A quiet paper balloon keeps the line readable without stealing the LOSERTOWN sign.
  rounded(ctx, x, y, 520, 92, 24, '#f4e6d2', ink, 8);
  path(ctx, p => { p.moveTo(x + 74, y + 90); p.lineTo(x + 111, y + 130); p.lineTo(x + 142, y + 90); p.closePath(); }, '#f4e6d2', ink, 8);
  text(ctx, value, x + 260, y + 46, 34, ink, 'center', 700);
}
