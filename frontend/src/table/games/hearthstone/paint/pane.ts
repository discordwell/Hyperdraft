/** A card's pane: the painted figure whole, one lead line round it, and the ground behind it cut into glass of the
 *  painting's own colours. Without an outline of the figure the painting itself is set in lead. */
import { Cartoon, cut, hex, type Fill, type RGB } from '../glass/draw';
import { canvas, clamp, glaze, type Brush, type Glass, type Glazing, type Sheet } from '../glass/glaze';

/** What `scripts/art/outline.py` found: the figure on a square of 1000, and about where its head is. */
export interface Outline {
  d: string;
  at: [number, number];
  /** How much of the painting's height a minion, a weapon or a hero shows, where the usual cut leaves out what it is called after. Beyond 1000 there is ground under it. */
  look?: number;
  /** The colour of the glass behind the figure, where the painting has there the figure's own. */
  sky?: string;
}
/** A minion's pane, a spell's round, a stone's diamond, a weapon's plate, a hero's window. */
export type Shape = 'pane' | 'round' | 'stone' | 'plate' | 'hero';
/** Whose glass it is: yours is edged in gold, theirs in ice. */
export type Edge = 'warm' | 'cool';

const SIDE = 1000;
const WHOLE = `M0 0L${SIDE} 0L${SIDE} ${SIDE}L0 ${SIDE}Z`;
const LOOK = 125; // the painting is read at this many places a side for its colours
const EDGE = { warm: { fillet: '#ffe3a0', bead: '#d2202f' }, cool: { fillet: '#e2f3fa', bead: '#1f58c4' } };

/** How each shape is framed, and how much of the painting it shows. */
const FORMS: Record<Shape, { look: number; down: number; glazing: (w: number, edge: Edge) => Glazing }> = {
  pane: { look: 930, down: 0.36, glazing: (w, e) => ({ frame: 'arch', rise: w * 0.11, came: 3, fillet: 5, filletColor: EDGE[e].fillet, unit: w / 190 }) },
  round: { look: 760, down: 0.44, glazing: (w) => ({ frame: 'round', came: 4.5, unit: w / 190 }) },
  stone: { look: 470, down: 0.5, glazing: (w) => ({ frame: 'diamond', came: 3.2, lead: 1.1, unit: w / 90 }) },
  plate: { look: 900, down: 0.42, glazing: (w) => ({ frame: 'rect', came: 4, unit: w / 120 }) },
  hero: { look: 1000, down: 0.4, glazing: (w, e) => ({ frame: 'arch', rise: w * 0.42, came: 4, fillet: 8, filletColor: EDGE[e].fillet, bead: EDGE[e].bead, unit: w / 235 }) },
};

const SAT = (r: number, g: number, b: number) => Math.max(r, g, b) - Math.min(r, g, b);
/** Purer than paint, and never dark: it has the day behind it. */
function stained(r: number, g: number, b: number): RGB {
  const top = Math.max(r, g, b, 1), value = clamp(top * 0.75 + 107, 78, 255), low = Math.min(r, g, b);
  const pure = clamp(((top - low) / top) * 1.45 + 0.1, 0, 0.95), span = top - low || 1;
  return [r, g, b].map((v) => value * (1 - pure * (top === low ? 0.4 : (top - v) / span))) as RGB;
}

/** The colour of each piece of ground: the strongest the painting has there, the figure left out. Their mean would be mud. */
function grounds(image: CanvasImageSource, d: string, piece: (x: number, y: number) => number, tall: number): Fill {
  const [, x] = canvas(LOOK, LOOK, true);
  x.drawImage(image, 0, 0, LOOK, LOOK);
  x.globalCompositeOperation = 'destination-out';
  x.setTransform(LOOK / SIDE, 0, 0, LOOK / SIDE, 0, 0);
  x.fill(new Path2D(d));
  const seen = x.getImageData(0, 0, LOOK, LOOK).data, sums = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < LOOK * Math.ceil((LOOK * Math.max(SIDE, tall)) / SIDE); i++) {
    const at = i < LOOK * LOOK ? i * 4 : (LOOK * (LOOK - 1) + (i % LOOK)) * 4; // under the painting its last line goes on
    if (seen[at + 3] < 200) continue;
    const [r, g, b] = [seen[at], seen[at + 1], seen[at + 2]], weight = SAT(r, g, b) + 5;
    const k = 1 + (piece(((i % LOOK) + 0.5) * (SIDE / LOOK), (Math.floor(i / LOOK) + 0.5) * (SIDE / LOOK)) & 8191);
    const s = sums.get(k) ?? [0, 0, 0, 0];
    sums.set(k, [s[0] + r * weight, s[1] + g * weight, s[2] + b * weight, s[3] + weight]);
  }
  return (_x, _y, k) => {
    const s = sums.get(k);
    return s ? stained(s[0] / s[3], s[1] / s[3], s[2] / s[3]) : hex('#4a5c7c');
  };
}

/** The painting as light through glass shows it: its darks lifted, its colours a little fuller. */
export function lifted(image: ImageBitmap): Sheet {
  const side = Math.min(640, image.width), [sheet, x] = canvas(side, side, true);
  x.drawImage(image, 0, 0, side, side);
  const data = x.getImageData(0, 0, side, side), p = data.data;
  const curve = Float32Array.from({ length: 256 }, (_, v) => 1.06 * 255 * (v / 255) ** 0.74);
  for (let i = 0; i < p.length; i += 4) {
    const top = Math.max(p[i], p[i + 1], p[i + 2]);
    if (!top) continue;
    const up = curve[top] / top;
    for (let c = 0; c < 3; c++) p[i + c] = top * up - (top - p[i + c]) * up * 1.22;
  }
  x.putImageData(data, 0, 0);
  return sheet;
}

/** Straight cuts near the border, for a painting that has no figure to go round. */
const border = (x: number, y: number) => {
  const m = 150, out = [x < m, x > SIDE - m, y < m, y > SIDE - m];
  if (!out.some(Boolean)) return 0;
  return out[2] ? 1 + Math.floor((x + 60) / 280) : out[3] ? 11 + Math.floor((x + 170) / 280) : out[0] ? 21 + Math.floor(y / 260) : 31 + Math.floor((y + 130) / 260);
};

/** Which part of the painting a shape shows. */
function viewOf(outline: Outline | undefined, shape: Shape, w: number, h: number): [number, number, number, number] {
  const form = FORMS[shape], [ax, ay] = outline?.at ?? [500, 380], look = shape !== 'round' && shape !== 'stone' && outline?.look || form.look;
  const tall = w <= h ? look : (look * h) / w, wide = (tall * w) / h;
  return [clamp(ax - wide / 2, 0, SIDE - wide), clamp(ay - tall * form.down, 0, Math.max(0, SIDE - tall)), wide, tall];
}

export function leaded(image: CanvasImageSource, outline: Outline | undefined, shape: Shape, w: number, h: number, edge: Edge, seed: number): Glass {
  const [ax, ay] = outline?.at ?? [500, 380], view = viewOf(outline, shape, w, h);
  const piece = cut.rays(ax, ay, 19, 0.02 + (seed % 7) / 90, [165, 285, 425, 585, 780]);
  const art = new Cartoon(SIDE, SIDE, outline?.d
    ? { c: outline.sky ?? grounds(image, outline.d, piece, view[3]), cut: piece, sun: [ax, ay], v: 0.12 }
    : { c: '#ffffff', cut: border, sun: [ax, ay], v: 0.1 });
  if (outline?.d) art.s(outline.d, '#fff1d6', { v: 0 });
  art.picture = { image, d: outline?.d || WHOLE };
  return glaze(art, w, h, { ...FORMS[shape].glazing(w, edge), view, seed });
}

/** The figure alone, as a dark shape: what a fire behind the glass does not shine through. */
export function figure(outline: Outline | undefined, shape: Shape, w: number, h: number): Sheet {
  const [sheet, x] = canvas(w, h), [vx, vy, vw, vh] = viewOf(outline, shape, w, h);
  x.setTransform(w / vw, 0, 0, h / vh, (-vx * w) / vw, (-vy * h) / vh);
  if (outline?.d) x.fill(new Path2D(outline.d));
  return sheet;
}

/** Clear glass for a card nobody may see: a trap in their hearth, a card in their hand. */
export function blind(shape: Shape, w: number, h: number, edge: Edge, mark: (x: Brush, w: number, h: number) => void): Glass {
  const art = new Cartoon(100, 120, { c: edge === 'cool' ? '#2c4f8f' : '#5b3a7c', cut: cut.quarry(26, 32), v: 0.16, sun: [50, 48] });
  const glass = glaze(art, w, h, { ...FORMS[shape].glazing(w, edge), fillet: 0, unit: w / 95 });
  for (const side of [glass.on, glass.off]) mark(side.getContext('2d') as Brush, glass.w, glass.h);
  return glass;
}
