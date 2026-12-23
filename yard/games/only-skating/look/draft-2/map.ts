import { random } from './palette.ts';
import { ground } from './pictures.ts';
import type { Stage } from './stage.ts';
import { circle, ink, text, rect, path, svg, tr, mono, titleFont, paper, gold, scars, sea, rose } from './ui.ts';

// The zine is a field drawing. The print, water and pencil are different
// layers, so a lifted square can actually be punched through to the slate.
const chalk = '#e8dfc8', charcoal = '#282432', amber = '#ffdf98', stamp = '#1f6167';
type Mark = 'fight' | 'hard' | 'stash' | 'rest' | 'shop' | 'boss' | 'here' | 'hole';
type Stop = [x: number, y: number, mark: Mark, spot?: string, face?: number];
const stops: Stop[] = [
  [.079, 358, 'fight', 'Stair'], [.162, 194, 'shop'], [.174, 473, 'stash'], [.267, 386, 'here'],
  [.37, 225, 'fight', 'Rail', 1], [.373, 383, 'stash'], [.37, 536, 'rest'],
  [.458, 280, 'hard', 'Stair', 2], [.457, 484, 'fight', 'Ramp'],
  [.561, 355, 'fight', 'Floor', 1],
  [.644, 232, 'hole'], [.644, 526, 'shop'],
  [.732, 316, 'hard', 'Rail', 2], [.731, 506, 'fight', 'Gap'],
  [.823, 248, 'rest'], [.823, 466, 'rest'], [.906, 365, 'boss']
];
const roads = [
  [0, 1], [1, 3], [0, 2], [2, 3], [3, 4], [3, 5], [3, 6], [4, 7], [5, 7], [5, 8], [6, 8], [7, 9], [8, 9],
  [9, 10], [10, 12], [9, 11], [9, 12], [11, 12], [11, 13], [12, 14], [12, 15], [13, 15], [14, 16], [15, 16]
] as const;

function rawEdge(x: number, y: number, w: number, h: number) {
  const r = random(3261);
  let d = '';
  for (const [x0, y0, dx, dy] of [[x, y, w, 0], [x+w, y, 0, h], [x+w, y+h, -w, 0], [x, y+h, 0, -h]] as const) {
    for (let i = 0; i<130; i++) {
      const a = i/130, n = r()*3.6+r()**15*8+Math.sin(a*41)*1.73;
      d += (d ? 'L' : 'M')+(x0+dx*a-Math.sign(dy)*n).toFixed(1)+' '+(y0+dy*a+Math.sign(dx)*n).toFixed(1);
    }
  }
  return d+'Z';
}
function scuff(mask: boolean) {
  const edge = mask ? 'white' : charcoal, coat = mask ? 'white' : sea, glint = mask ? 'white' : chalk;
  return path('M-31 7q8 6 15 6h34q9-1 14-6l-1 6-10 4h-43l-9-4Z', glint, edge, 2)+
    circle(-18, 20, 4, edge)+circle(18, 20, 4, edge)+
    path('M-10-17L-19 7h11l4-15 14 4 8 14 9-1-10-21Z', edge, edge, 2)+
    path('M-19-20L-16-41l10-3 3 16Z', edge, edge, 4)+
    path('M-11-37L-15-10L9-8L12-28L25-19L28-24L13-39L0-45Z', coat, edge, 3)+
    path('M-5-35l-16 18M-8-38L9-17', 'none', edge, 4)+
    path('M-3-49L16-49L17-41L11-36L1-39Z', glint, edge, 3)+
    path('M-5-47Q-5-64 9-60Q16-60 19-50Z', coat, edge, 3)+circle(12, -44, 1.6, edge);
}
function soldier(face: number, c: string) {
  const shape = face === 1 ? 'M-13-6Q-16-22 0-22Q16-22 13-6L8-3 6 6H-6L-9-3Z' :
    face === 2 ? 'M-12-10Q-10-24 0-24Q12-24 12-10L17 5Q0 9-17 5Z' :
    'M-17-7L-13-10Q-12-22 0-22Q12-22 13-10L17-7 11-6 7 4 0 8-8 4-11-6Z';
  return path(shape, c)+
    (face === 2 ? path('M-12-9L12-9V-5H-12Z', ink) :
      path('M-10-9L-2-6L-3-2L-9-4ZM10-9L2-6L3-2L9-4Z', ink))+
    (face === 1 ? path('M-4 1V6M0 1V6M4 1V6', 'none', ink, 2) :
      face === 0 ? path('M-15-10H14M-4 3H4', 'none', ink, 2) : '');
}
function symbol(mark: Mark, c: string, spot = 'Stair', face = 0) {
  if (mark === 'stash') return path('M-18-19L18 18M-20 18L16-21', 'none', c, 6)+path('M-23 16L16-24M-14-16L18 9', 'none', c, 2);
  if (mark === 'shop') return circle(0, 0, 20, 'none', c, 5)+circle(0, 0, 13, 'none', c, 2)+circle(0, 0, 5, c)+path('M-15-4L-8-12M10 12L15 6', 'none', c, 2);
  if (mark === 'rest') return rect(-24, -23, 48, 17, c)+text(0, -10, "DON'T", 13, ink, mono)+
    path('M-23 13Q-17 1-7 0L19 0Q31 6 17 16L-20 18Z', c)+path('M-8 1L-12 17M2 1L-2 16M13 1Q8 9 13 16', 'none', charcoal, 2.6);
  if (mark === 'boss') {
    let t = path('M-19 6V-14H-8V-24H10V-14H21V6ZM-18 9H19Q27 13 19 21H-19Q-27 14-18 9Z', c)+
      path('M-6-16L-35-25L-33-31L1-23Z', c)+path('M-15-8H16M-14 0H15M-12-12V6M13-13V5', 'none', ink, 2);
    for (let i = -2; i <= 2; i++) t += circle(i*8, 15, 2.76, ink);
    return t;
  }
  const spots: Record<string, string> = {
    Stair: 'M-19 21H-6V16H6V11H19', Rail: 'M-22 10L21 15M-14 11V22M15 14V24',
    Floor: 'M-20 14H20M-14 20H14', Gap: 'M-23 12H-7V21M7 21V12H23', Ramp: 'M-23 22Q12 22 20 9V22Z'
  };
  return soldier(face, c)+path(spots[spot]!, 'none', c, 3.6);
}
function town(w: number) {
  const r = random(331); let d = '';
  for (let i = 0; i<55; i++) {
    const x = r()*(w-127)+61, h = 23+r()**2*135, b = 611-r()*24;
    d += `M${x-13} ${b}v-${h*.57}l13 -${h*.43} 13 ${h*.43}v${h*.57}m-20 0v-${h*.55}m8 -7v${h*.6}M${x-16} ${b-h*.52}h32`;
  }
  return path(d, 'none', '#26203145', 2)+path('M71 604L91 567H222L341 601L605 567L936 611', 'none', '#37273c56', 2);
}
// The first skater drew a profile of the walking church in the flyleaf.
// Ink from the crumbling top of the page runs down into the drawing.
function margin(w: number) {
  const r = random(111);
  let church = '', hatch = '', skyline = '';
  for (let j = -1; j <= 1; j++) {
    const x = 32*j, t = j ? -64 : -109;
    church += `M${x-12} 0V${t*.51}l12 ${t*.49} 12 ${-t*.49}V0M${x-16} ${t*.51}h32m-30 5h29`;
    for (let i = -1; i <= 1; i++) church += `M${x+i*6-1} -4v-14l2 -3 2 3v14`;
    for (let i = 0; i<11; i++) hatch += `M${x+4} ${t*.52+i*1.9}l11 4`;
  }
  for (const s of [-1, 1]) {
    church += `M0 0h${51*s}v10H0M${13*s} -63Q${35*s} -28 ${58*s} -42v52`;
    for (const x of [21, 42]) {
      const k = x*1.72*s;
      church += `M${(x-7)*s} 10L${k-s*6} 28l${-10*s} 33h${10*s}L${k+s*5} 25L${(x+6)*s} 10`;
      church += `M${k+5} 27a6 6 0 1 1 -12 0a6 6 0 1 1 12 0`;
    }
  }
  for (let i = 0; i<48; i++) {
    const x = 82+r()*(w-164), h = 9+r()**2*49;
    skyline += `M${x} 184v-${h*.46}l6 -${h*.54} 6 ${h*.54}v${h*.46}`;
  }
  const street = `M55 191Q${w*.316} 178 ${w*.55} 188T${w-42} 186`;
  return '<g filter="url(#pencil)">'+path(skyline+street, 'none', '#34243b4f', 1.4)+
    tr(.455*w, 145, path(church, '#51344665', '#261d33a8', 2.4)+path(hatch, 'none', '#2b203691', 1.6), .69, -4)+'</g>';
}
function sheets(w: number, ox: number, oy: number) {
  const outline = rawEdge(29, 40, w-58, 686);
  const notch = `M${ox-29} ${oy-29}h58v59h-58Z`;
  let p = `<defs>
  <linearGradient id="soot" x1="0%" y1="0%" x2="10%" y2="100%">
    <stop stop-color="#a45276"/><stop offset=".28" stop-color="#605262"/>
    <stop offset=".7" stop-color="#525167"/><stop offset="1" stop-color="#384165"/>
  </linearGradient>
  <linearGradient id="fold">
    <stop stop-color="#17171d" stop-opacity="0"/><stop offset=".45" stop-color="#241d28" stop-opacity=".72"/>
    <stop offset=".54" stop-color="#130f22" stop-opacity=".8"/><stop offset=".62" stop-color="#efe3cf" stop-opacity=".2"/>
    <stop offset="1" stop-color="#17171d" stop-opacity="0"/>
  </linearGradient>
  <filter id="paperNoise"><feTurbulence type="fractalNoise" baseFrequency=".46" numOctaves="4" stitchTiles="stitch"/></filter>
  <filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency=".081" numOctaves="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>
  <clipPath id="leaf"><path clip-rule="evenodd" d="${outline+notch}"/></clipPath></defs>`;
  p += '<g clip-path="url(#leaf)">'+tr(-6, 9, path(outline, '#241f2a', ink, 5))+tr(4, -5, path(outline, '#865563', ink, 3))+'</g>';
  p += '<g clip-path="url(#leaf)">'+rect(0, 0, w, 768, 'url(#soot)')+town(w)+margin(w);
  p += path(outline, 'none', '#382b37b3', 39)+path(outline, 'none', '#2c2330', 14)+
    rect(w*.5-28, 38, 56, 695, 'url(#fold)')+scars(35, 57, w-73, 672, 1570, '#1b182975');
  const r = random(9);
  for (let j = 0; j<10; j++) {
    const x = (j%2 ? .1 : .88)*w+r()*88-44, y = 89+r()*601, a = 22+53*r();
    p += circle(x, y, a, '#2b1e322b', '#2b212e44', 4)+circle(x+3, y+1, a+4, 'none', '#cda88133', 2);
  }
  p += '<rect x="30" y="30" width="100%" height="710" filter="url(#paperNoise)" opacity=".24"/>';
  p += '</g>'+path(notch, '#151629a3', '#b1998a', 3);
  for (let i = 0; i<11; i++) p += tr(ox-16+Math.sin(i*.5)*3, oy-26-i*8, rect(-4, -6, 8, 13, 'none', i%2 ? peach : ink, 4), 1, i%2 ? 29 : -13);
  return p;
}
const peach = '#d6baa8';
export function mapPage(s: Stage, mask: boolean) {
  const w = s.aspect*768, r = random(52);
  const x = (i: number) => w*stops[i]![0], y = (i: number) => stops[i]![1];
  if (mask) return svg(w, 768, tr(x(3), y(3), '<g shape-rendering="crispEdges">'+scuff(true)+'</g>', 1.29));
  ground(s, 'home'); s.sea.rotation.x = -.97;
  let html = sheets(w, x(10), y(10));
  html += text(66, 97, 'HOLY GROUND', 31, paper, titleFont, 2, 'start')+
    text(67, 123, 'ACT 1  /  THE CITY', 15, gold, mono, 2.3, 'start')+
    text(w-70, 97, 'CHOOSE A STOP', 18, paper, mono, 1, 'end');
  html += '<g filter="url(#pencil)" stroke-linecap="round">';
  for (const [k, [a, b]] of roads.entries()) {
    const x0 = x(a), y0 = y(a), dx = x(b)-x0, dy = y(b)-y0;
    const closed = k<2 || a === 10 || b === 10, passed = k === 2 || k === 3;
    const d = `M${x0} ${y0}q${dx*.55+18} ${dy*.6-20} ${dx} ${dy}`;
    if (passed) html += path(d, 'none', ink, 8)+path(d, 'none', sea, 5);
    else html += `<path d="${d}" fill="none" stroke="${closed?'#292632':a===3?amber:'#c2b5ac'}" stroke-width="${a===3?4.5:2.7}" stroke-dasharray="1 10"/>`;
    if (closed) {
      let cross = '';
      for (let j = 0; j<15; j++) {
        const t = .09+j*.057;
        cross += (j ? 'L' : 'M')+(x0+dx*t+Math.cos(j*3.14)*(9+r()*11))+' '+(y0+dy*t-9*r());
      }
      html += path(cross, 'none', '#352939cc', 2.2);
    }
  }
  html += '</g>';
  for (const [i, [, yy, kind, spot, face]] of stops.entries()) {
    let mark = '';
    const next = i >= 4 && i <= 6, past = i <= 2;
    const c = next ? amber : past ? sea : kind === 'fight' ? '#94c7f6' : kind === 'hard' ? '#c9abed' : chalk;
    if (kind === 'hole') continue;
    if (kind === 'here') {
      mark = circle(0, -9, 51, stamp, sea, 3)+tr(0, 0, scuff(false), 1.29)+rect(-43, 34, 86, 24, sea)+text(0, 52, 'SCUFF', 16, ink, mono, 1.4);
    } else {
      const big = kind === 'boss';
      mark += circle(0, 0, big ? 51 : 28, big ? '#46365c' : kind === 'fight' ? '#294a69' : kind === 'hard' ? '#4d3862' : charcoal, c, next ? 2.3 : .85);
      if (kind === 'hard' || big) mark += circle(1, -1, big ? 56 : 33, 'none', rose, 3);
      if (next) mark += path('M-7-46L0-35L8-47Z', amber);
      mark += `<g filter="url(#pencil)">${tr(0,0,symbol(kind,c,spot,face),big?1.51:.9,i%2?4:-6)}</g>`;
      const label = big ? 'Pay Wagon' : spot || kind[0]!.toUpperCase()+kind.slice(1);
      const pos = big ? 81 : kind === 'hard' ? 55 : 48;
      mark += rect(big ? -55 : -36, pos-17, big ? 110 : 72, 22, ink)+text(0, pos, label, 16, c, big ? titleFont : mono);
      if (i === 1) mark += path('M-33 25L29-21M-33-17L25 24', 'none', charcoal, 6);
    }
    html += tr(x(i), yy, mark);
  }
  const key: Mark[] = ['fight', 'hard', 'stash', 'rest', 'shop', 'boss'];
  html += path('M60 621H'+(w-60), 'none', gold, 1.5);
  key.forEach((kind, i) => {
    const sym = circle(0, 0, 30, ink, chalk, 2)+(i === 1 ? circle(0, 0, 36, 'none', rose, 3) : '')+symbol(kind, chalk);
    html += tr((.099+i*.152)*w, 663, sym, .63)+text((.099+i*.152)*w+27, 669, ['Fight', 'Hard fight', 'Stash', 'Rest', 'Shop', 'Boss'][i]!, 16, paper, titleFont, 0, 'start');
  });
  return svg(w, 768, html);
}
