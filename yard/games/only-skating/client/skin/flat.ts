import { random } from './palette.ts';

// The marks the page itself wears, drawn flat: nothing here takes the 3D library, so the page has them from its first
// script, and the city comes behind the title (site.tsx).

// The same path goes to SVG and to the cut in a solid surface.
export const symbols = {
  // Her board upside down, wheels in the air, and the way it goes over. No hole and nothing over another: a canvas fills it by the other rule.
  flip:'M-13-4.5Q-10-14 0-14Q6-14 9-9.7L12.6-12L13-1.6L3.2-5.2L5.8-7.2Q4-9.9 0-9.9Q-6-9.9-8.6-4.5ZM-10.8 2.4H-5.6V7H-10.8ZM5.6 2.4H10.8V7H5.6ZM-14 14L-11.5 8H11.5L14 14H9.3L8 12H-8L-9.3 14Z',
  spin:'M11 1A11.5 11.5 0 1 1 6-10L10-14L12-3L1-4L3-7A7.4 7.4 0 1 0 7 1Z',
  grind:'M-14-6L14-10V-5L10-4V9H6V-4L-6-2V11H-10V-1H-14Z',
  hands:'M-5 12L-14 0Q-15-4-11-3L-6 1L-9-8Q-9-12-6-10L-3-3L-4-12Q-2-16 0-12L1-3L3-11Q6-14 7-10L5-2L9-7Q13-9 12-5L8 7L5 12Z',
} as const;

// The art pose stays 'grab'. Only the kind on the printed page is Hands.
export const trickNames = {flip:'Flip', spin:'Spin', grind:'Grind', hands:'Hands'} as const;
export type TrickMark = keyof typeof trickNames;
export const kindInk:Record<TrickMark,string> = {
  flip:'#9bc8ea', grind:'#e3b16e', hands:'#c3d28d', spin:'#f2da85'
};

export const ink = '#171b25', dark = '#293449', paper = '#f1ebd8', pearl = '#b9c5d3', gold = '#d6c58b',
  rose = '#ff8fbe', sea = '#7cdcbc', violet = '#ceacff', line = '#67646a';
export const titleFont = "League Gothic";
export const sans = "League Gothic";
export const mono = "Courier Prime";
export const text = (x: number, y: number, str: string | number, size: number, c = paper, font = sans, space = 0, anchor = 'middle', weight = 400) =>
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

export const icons: Record<string, string> = {
  ride: 'M-13-4L-8 0H8L13-4V1L8 4H-8L-13 1ZM-9 6h5v5h-5zm13 0h5v5H4zM-5-10H4L3-14L11-9L3-5L4-7H-5Z',
  closing:'M-14-10H-9L0 5L9-10H14L2 11H-2ZM-5-10H5L0-2Z',
  rattled:'M-5 0A5 5 0 1 1 5 0A5 5 0 1 1-5 0M-14-2H-8V2H-14ZM8-2H14V2H8ZM-11-9L-8-12L-4-7L-7-5ZM11-9L8-12L4-7L7-5ZM-11 9L-8 12L-4 7L-7 5ZM11 9L8 12L4 7L7 5Z',
  slowed:'M-5-3A7 7 0 1 1 5-3H9L14 12H-14L-9-3ZM-3-8A3 3 0 1 0 3-8A3 3 0 1 0-3-8',
  dues:'M-12 0A12 12 0 1 1 12 0A12 12 0 1 1-12 0M-7 0A7 7 0 1 1 7 0A7 7 0 1 1-7 0',
  heave:'M-13 8Q-8 1-2 7T10 6L14 9Q7 17-2 11Q-7 7-11 13ZM-2 3V-5L-6-2L-9-5L0-14L9-5L6-2L2-5V3Z',
  parts:'M-11-12H11V-7H-11ZM-13-3H-8V8H-13ZM8-3H13V8H8ZM-6-3H6V3H2V12H-2V3H-6Z',
  can:'M-8-13H8V-10H-8ZM-8-8H8V10H-8ZM-5-5V7H5V-5ZM-7 11H7V13H-7Z',
  polish:'M0-14L4-4L14 0L4 3L0 14L-4 3L-14 0L-4-4Z',
  rope:'M0-13Q14-12 7 1L4 5L10 11L6 13L0 7L-6 13L-10 11L-4 5L-8 0Q-13-12 0-13ZM0 3Q10-8 0-9Q-9-8 0 3Z',
  // Identical silhouettes on the card, in the line and beside a map face.
  ...symbols,
  // Grip keeps her on her board: she stands on it, her arms out. A fist is a hand that holds something, or a blow.
  grip:'M-1.75-11A3.62 3.62 0 1 0 5.5-11A3.62 3.62 0 1 0-1.75-11ZM-11.15-8.46L-4.62-5.5H5.7L11.5-9.56L13.5-6.69L6.8-2H3.5V-.55L8.75 1.13V7H5V3.87L.69 2.5L-4.38 4.5V7H-8.12V2L-2.25-.38V-2H-5.36L-12.6-5.29ZM-15 3.5L-11.75 3.25L-9.75 7H9.75L11.75 3.25L15 3.5L12 10.25H-12ZM-9.25 12.63a2.38 2.38 0 1 0 4.75 0a2.38 2.38 0 1 0-4.75 0ZM4.5 12.63a2.38 2.38 0 1 0 4.75 0a2.38 2.38 0 1 0-4.75 0Z',
  fist:'M-11-7Q-10-11-7-9V-3H-11ZM-6-10Q-4-14-2-10V-3H-6ZM-1-10Q1-13 3-10V-3H-1ZM4-8Q7-12 9-7V-3H4ZM-11-1H-6V4H1V2H-4V-1H11L10 5L6 9V13H-6V9L-11 5Z',
  sword: 'M-9 11l-2-2 5-5-4-4 2-2 3 2L6-12l6-1-1 6L0 4l2 4-2 2-4-4z',
  shield: 'M0-13L11-9 10 2Q9 8 0 13Q-9 8-10 2L-11-9ZM0-9V9Q7 5 7 1L8-7Z',
  sack: 'M-5-8l-3-5 6 2 4-2 6 1-4 5ZM-4-5Q-21 13 0 12Q21 13 4-5Z',
  jaw: 'M-13 1Q-16-14 0-14T13 1L9-6 7 1 4-7 1-3-1-7-4-3-6-7-9 1-11-6ZM-13 2Q-11 14 0 14T13 2L10 6 8 1 5 8 2 4 0 8-3 4-5 8-8 1-10 6Z',
  heart: 'M0 12L-11 0C-17-9-6-16 0-8C6-16 17-9 11 0Z',
  // Her whole deck: a card standing out of its pack, nearly as wide as the pack (a narrower one is a head on shoulders). The piles of a fight have cards of their own (glyphs.tsx `draw`, `discard`).
  cards: 'M-9.5-14H9.5V-4.5H-9.5ZM-7-11.7V-7.5H-3.5V-11.7ZM-10.5-3H-4A4 4 0 0 0 4-3H10.5V14H-10.5ZM0 3.5L-4 8L0 12.5L4 8Z',
  // Two coins, one behind the other, as the counter's lie on the kerb.
  coin: 'M-14.75 3.25a11 11 0 1 0 22 0a11 11 0 1 0-22 0ZM-6-2H-1.5V8.5H-6ZM-1.75-9.6A8.4 8.4 0 1 1 9.1 1.9A13 13 0 0 0-1.75-9.6Z',
};
export function icon(name: string, x: number, y: number, r: number, c = paper, edge = 'none') {
  return tr(x, y, `<path fill-rule="evenodd" d="${icons[name]}" fill="${c}" stroke="${edge}" stroke-width="2"/>`, r/13);
}
/** A tagged group: what a mark is, for a reader of the markup (the tests), drawing nothing. */
export const mark = (what: string, content: string, attrs: Readonly<Record<string, string | number>> = {}) =>
  `<g data-mark="${what}"${Object.entries(attrs).map(([k, v]) => ` data-${k}="${v}"`).join('')}>${content}</g>`;

export const pitch = '#090611';
function split(d: string) {
  return path(d,'none',violet,4)+path(d,'none',pitch,1.45);
}
export function rent(symbol: string, r: number) {
  return tr(0,0,icon(symbol,0,0,13,pitch,violet)+
    split('M-4-14L1-6L-3 0L3 4L1 14'),r/13);
}
export function godMark(kind: TrickMark): string {
  return rent(kind,12);
}

// The plane of the deck is seen from just above the trucks. When it
// fills, stack the cuts along its length, keeping the total outside it.
export function debtBoard(kinds:readonly TrickMark[], tag=true) {
  const deck=path('M-26-10L-17-7H17L26-10L26 3L17 8H-17L-26 3Z','#302d42',pearl,1.5)+
    circle(-14,11,2.6,pearl)+circle(14,11,2.6,pearl);
  return deck+debtCracks(kinds,tag);
}
/** The cuts alone, for a board that is a picture (kerb-bar.tsx). */
export function debtCracks(kinds:readonly TrickMark[], tag=true) {
  const step=Math.min(19,34/Math.max(1,kinds.length-1));
  return kinds.map((kind,i)=>{
    const crowded=kinds.length>4;
    const cut=tr((i-(kinds.length-1)/2)*step,crowded?(i%2?3:-5):-1,
      path(icons[kind]!,pitch,violet,crowded?2.9:2.25),crowded?.345:kinds.length>2?.46:.62);
    return tag?mark('debt',cut,{kind}):cut;
  }).join('');
}
