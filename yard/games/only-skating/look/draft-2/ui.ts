import * as T from 'three';
import { ground, shadow, heights } from './pictures.ts';
import type { Stage } from './stage.ts';
import { places } from './world.ts';
import { random } from './palette.ts';

export const ink = '#30333e', dark = '#3a4064', paper = '#f1ebd8', pearl = '#b9c5d3', gold = '#d6c58b',
  rose = '#ff8fbe', sea = '#7cdcbc', violet = '#ceacff', line = '#8a8389';
export const titleFont = "Georgia, 'Times New Roman', serif";
export const sans = "Arial, sans-serif";
export const mono = "'Courier New',monospace";
export const text = (x: number, y: number, str: string | number, size: number, c = paper, font = sans, space = 0, anchor = 'middle', weight = 700) =>
  `<text x="${x}" y="${y}" fill="${c}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${space}">${str}</text>`;
export const path = (d: string, c: string, stroke = 'none', w = 1) =>
  `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" />`;
export const circle = (x: number, y: number, r: number, c: string, stroke = 'none', w = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}" />`;
export const tr = (x: number, y: number, content: string, scale = 1, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${content}</g>`;
export function rect(x: number, y: number, w: number, h: number, c: string, b = 'none', cut = 0) {
  return path(`M${x+cut} ${y}h${w-cut*2}l${cut} ${cut}v${h-cut*2}l${-cut} ${cut}h${-w+cut*2}l${-cut} ${-cut}v${-h+2*cut}Z`, c, b);
}
export function svg(w: number, h: number, content: string) {
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;width:100%;height:100%" stroke-linejoin="round">${content}</svg>`;
}

export function scars(x: number, y: number, w: number, h: number, count: number, c: string) {
  const r = random(1527); let d = '';
  for (let i = 0; i<count; i++) d += `M${(x+r()*w).toFixed(1)} ${(y+r()*h).toFixed(1)}l${(-(r()**2)*9).toFixed(1)} ${(r()*3).toFixed(1)}`;
  return path(d, 'none', c, .89);
}

const icons: Record<string, string> = {
  sword: 'M-9 11l-2-2 5-5-4-4 2-2 3 2L6-12l6-1-1 6L0 4l2 4-2 2-4-4z',
  shield: 'M0-13L11-9 10 2Q9 8 0 13Q-9 8-10 2L-11-9ZM0-9V9Q7 5 7 1L8-7Z',
  sack: 'M-5-8l-3-5 6 2 4-2 6 1-4 5ZM-4-5Q-21 13 0 12Q21 13 4-5Z',
  jaw: 'M-13 1Q-16-14 0-14T13 1L9-6 7 1 4-7 1-3-1-7-4-3-6-7-9 1-11-6ZM-13 2Q-11 14 0 14T13 2L10 6 8 1 5 8 2 4 0 8-3 4-5 8-8 1-10 6Z',
  palm: 'M-7 12L-14-1Q-14-5-11-3L-7 1L-9-9Q-8-13-6-10L-4-3L-4-12Q-2-16-1-12L0-4L1-12Q3-15 4-11L4-3L7-10Q10-12 10-8L8 5L5 12Z',
  heart: 'M0 12L-11 0C-17-9-6-16 0-8C6-16 17-9 11 0Z',
  cards: 'M-10-7L-5-9L-6 8L7 10L-10 11ZM-3-12L10-9L7 8L-6 5Z',
  coin: 'M-10-7L0-13L11-7L11 6L0 13L-10 7ZM-6-4V4L0 8L7 4V-4L0-8Z',
};
export function icon(name: string, x: number, y: number, r: number, c = paper) {
  return tr(x, y, `<path fill-rule="evenodd" d="${icons[name]}" fill="${c}"/>`, r/13);
}
export function bar(w: number, act: number, spot: string) {
  return rect(0, 0, w, 40, ink)+rect(0, 38, w, 2, line)+
    path('M0 0H95L78 40H0Z', dark)+text(41, 26, 'ACT '+act, 15, gold, mono, 1)+
    text(105, 26, ['HOLY GROUND', "NO MAN’S LAND", 'THE DEEP END'][act-1]!, 16, paper, titleFont, 1.5, 'start')+
    text(w*.5, 26, spot, 16, pearl, titleFont, .6)+
    icon('coin', w-249, 20, 10, gold)+text(w-221, 26, 36, 17, paper, mono)+icon('cards', w-170, 20, 10, pearl)+
    text(w-144, 26, 12, 17, paper, mono)+rect(w-105, 6, 85, 28, dark, line, 6)+text(w-62, 25, 'MAP', 14, paper, mono, 1.7);
}

type Fighter = [id: string, name: string, height: number, hp: number, max: number, block: number, status: string, intent: string, n: number, want?: string];
const battles: Fighter[][] = [
  [['trooper', 'Trooper', 1.2, 9, 13, 0, 'Rattled 1', 'sword', 6, 'sack'],
    ['sergeant', 'Sergeant', 1.2, 28, 28, 3, 'Loot 3', 'sword', 8, 'sack'],
    ['knight', 'Unbending', 1.5, 40, 40, 12, 'Armour 12', 'shield', 12]],
  [['brute', 'Greedygut', 1.5, 28, 36, 0, 'Hunger 2', 'sword', 12, 'jaw'],
    ['bailiff', 'Bailiff', 1.35, 25, 32, 5, 'Owed 1', 'sword', 6]],
  [['attendant', 'Attendant', 1.5, 17, 21, 0, 'Polish 1', 'sword', 7, 'palm'],
    ['lord', 'Lord Alabaster', 1.5, 116, 125, 6, 'Block 6', 'shield', 11],
    ['crater_attendant', 'Attendant', 1.5, 21, 21, 0, 'Rope 1', 'sword', 7, 'palm']]
];
function plaque(f: Fighter, x: number, y: number, w: number, top: number) {
  const [key, name, , hp, max, n, status, intent, value, want] = f;
  const hero = key === 'hero', shade = hero ? sea : rose;
  let p = rect(-w/2, 0, w, 61, ink, 'none', 8);
  p += rect(-w/2+8, 0, 33, 2, shade)+text(-w/2+11, 24, name, Math.min(17, (w-61)/(name.length*.586)), paper, titleFont, 0, 'start');
  p += icon('shield', w/2-39, 18, 10, pearl)+text(w/2-16, 24, n, 15, pearl, mono);
  p += rect(-w/2+9, 33, w-18, 20, '#494455', 'none', 3)+rect(-w/2+9, 33, (w-18)*hp/max, 20, hero ? '#1c704a' : '#7c385c', 'none', 3);
  p += text(0, 48, hp+' / '+max, 15, paper, mono);
  const chipW = status.length*8.5+31;
  p += rect(-chipW/2, 69, chipW, 25, dark, 'none', 4)+path(`M${-chipW/2+7} 81l4-5 4 5-4 5Z`, shade);
  p += text(5, 86, status, 14, paper, mono);
  let row = '';
  if (!hero) {
    const w = want ? 111 : 82;
    row = rect(-w/2, 0, w, 38, ink, gold, 9)+path('M-6 38H6L0 44Z', gold)+
      icon(intent, -w/2+22, 19, 13, intent === 'shield' ? sea : rose)+text(want ? -1 : 14, 27, value, 24, paper, mono);
    if (want) row += icon(want, 33, 19, 11, gold);
  }
  return tr(x, y, p)+tr(x, top-50, row);
}

function energy() {
  let s = circle(0, 0, 42, ink, gold, 1.4)+circle(0, 0, 36, 'none', gold, 7)+circle(0, 0, 26, dark, pearl, 1.25);
  for (let i = 0; i<27; i++) s += tr(0, 0, rect(-1, -40, 2, 5, ink), 1, i*360/27);
  return tr(73, 59, s+text(0, 13, 3, 38, gold, titleFont))+text(73, 124, 'Energy', 19, paper, titleFont, .4);
}
function end(w: number) {
  let deck = path('M-86-22Q-74-38-50-33L54-32Q90-36 94-5L92 13Q87 39 47 33L-54 33Q-96 37-95 0Z', gold);
  deck += path('M-77-23L68-25M-68 25L76 23', 'none', ink, 1.6);
  for (const x of [-80, 80]) for (const y of [-8, 8]) deck += circle(x, y, 2.2, ink);
  deck += scars(-86, -27, 169, 56, 88, '#30253777')+text(0, 9, 'END TURN', 22, ink, titleFont, .2);
  return tr(w-115, 82, deck, 1, -4)+path(`M${w-169} 148h108`, 'none', line)+text(w-115, 173, 'UNDO', 16, pearl, mono, 1.6);
}
const deck = [
  ['Kickflip', 'flip', 1, 'Line +7', 0], ['50-50', 'grind', 1, '+4  /  Block 4', 0], ['Melon', 'grab', 1, '+3  /  Hold 1', 0],
  ['540', 'spin', 2, '+5  /  Spin', 2], ['Late Flip', 'late', 1, 'Line +4', 1],
] as const;
function hand(w: number, pics: Record<string, string>) {
  let s = `<defs><linearGradient id="enamel" x1="0" y1="0" x2="1" y2="1">
    <stop offset=".2" stop-color="#393b45"/><stop offset=".64" stop-color="#32496b"/>
    <stop offset="1" stop-color="#303d49"/></linearGradient></defs>`+rect(0, 0, w, 201, ink)+rect(0, 0, w, 2, '#786677');
  s += scars(10, 8, w-10, 192, 621, '#cdc6da27');
  s += energy()+end(w);
  for (let j = 0; j<2; j++) {
    const x = 41+j*65;
    s += icon('cards', x-10, 153, 12, pearl)+text(x+11, 159, j ? 3 : 4, 18, paper, mono);
    s += text(x, 182, j ? 'Discard' : 'Draw', 14, pearl, sans);
  }
  deck.forEach(([title, key, cost, rule, tier], i) => {
    const c = [pearl, sea, gold][tier]!, cx = 150+(w-386)/2+(i-2)*130;
    const mark = [circle(0, 0, 5, c), path('M-7 5L0-6 7 5Z', c), path('M0-9L7 0L0 9L-7 0Z', c)][tier]!;
    let face = rect(-60, 0, 120, 170, 'url(#enamel)', c, 9)+rect(-56, 5, 112, 160, 'none', line, 6);
    face += `<image href="${pics[key]}" x="-55" y="8" width="110" height="95" preserveAspectRatio="xMidYMid slice"/>`;
    face += rect(-55, 102, 110, 2, c)+rect(-59, 1, 31, 33, ink, c, 6)+text(-43, 26, cost, 24, paper, mono);
    face += text(0, 126, title, 19, paper, titleFont, -.3)+text(0, 148, rule, 14, pearl);
    face += tr(0, 165, rect(-13, -7, 26, 13, ink, c, 4)+mark);
    s += tr(cx, 14, face);
  });
  return s;
}

// table.tsx's 40 / 200 / 132 reservations, five slots and 17% / 44% starts.
// Measure this cast in its actual idle stance instead of using the old art's spans.
export function fight(s: Stage, act: number, mask: boolean, pics: Record<string, string>) {
  s.contrast = true;
  const H = s.aspect>1.6 ? 900 : 768, W = H*s.aspect, groundY = H-332, room = groundY-88, unit = 5/H;
  const from = .44*W, part = W-16-from;
  if (!mask) ground(s, places[act-1]!);
  if (act<3) s.mist = groundY/H;
  s.sea.zoom = 1.032;
  s.sea.setViewOffset(s.w, s.h*(H-240)/H, 0, -s.h*40/H, s.w, s.h);
  const hero: Fighter = ['hero', 'Scuff', 1, 54, 65, 7, 'Riding 2', '', 0];
  const roster = [hero, ...battles[act-1]!].map((f, i) => {
    const a = s.place(f[0], 0, 0, 1, 'idle', i*1.27);
    const b = new T.Box3().setFromObject(a, true);
    const h = heights[f[0]]!*room;
    return { a, b, h, f, span: (b.max.x-b.min.x)*h };
  });
  const foes = roster.slice(1);
  const wide = foes.reduce((a, f) => a+f.span, 0);
  const k = Math.min(1, (part-12*foes.length)/wide, ...foes.map(f => room/(f.b.max.y*f.h)));
  const spare = (part-wide*k)/foes.length;
  let edge = from, overlay = bar(W, act, ['The Holy Stair', 'Crater Rim', 'The Coping'][act-1]!);
  const soft = `<defs><linearGradient id="sill" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="#333344" stop-opacity="0"/><stop offset=".32" stop-color="#333344" stop-opacity=".78"/>
    <stop offset="1" stop-color="#343442"/></linearGradient></defs>`;
  overlay += soft+rect(0, groundY-5, W, 148, 'url(#sill)');
  const slots = roster.map(({ a, b, h, span, f }, i) => {
    const height = h*k;
    const x = i === 0 ? .17*W : edge+spare/2-b.min.x*height;
    if (i) edge += span*k+spare;
    const worldX = (x-W/2)*unit, feet = (H/2-groundY)*unit;
    a.position.set(worldX, feet+height*.5*unit, 0); a.scale.setScalar(height*unit);
    if (!mask) shadow(s, worldX, feet, height*unit);
    return { x, top: groundY-height*Math.min(b.max.y, 1.018), f };
  });
  slots.forEach(({ x, top, f }, i) => {
    const lo = i<1 ? 16 : i === 1 ? from : (slots[i-1]!.x+x)/2;
    const hi = i === 0 ? from : i === foes.length ? W-16 : (slots[i+1]!.x+x)/2;
    const w = Math.min(i ? 200 : 220, hi-lo-12);
    const cx = Math.max(lo+w/2+6, Math.min(hi-w/2-6, x));
    overlay += plaque(f, f[0] === "sergeant" ? cx-9 : cx, groundY+8, w, top);
  });
  return mask ? '' : svg(W, H, overlay+tr(0, H-200, hand(W, pics)));
}

export function narration(s: Stage, intro: boolean) {
  const W = 768*s.aspect;
  let plate = rect(0, 651, W, 117, ink)+rect(0, 651, W, 2, gold)+rect(0, 657, W, 1, line);
  if (intro) {
    plate += text(W/2, 722, 'Everybody in this city is at war. Scuff would rather be skating.', 26, paper, titleFont, .1, 'middle', 400);
  } else {
    plate += text(W/2-112, 700, 'SCUFF', 16, sea, mono, 2, 'end')+text(W/2-86, 701, 'Why is his wagon glowing?', 24, paper, titleFont, 0, 'start', 400);
    plate += text(W/2-112, 737, 'WHEELS', 16, gold, mono, 2, 'end')+text(W/2-86, 738, "Velvet's sold him something.", 24, paper, titleFont, 0, 'start', 400);
  }
  return svg(W, 768, plate);
}
