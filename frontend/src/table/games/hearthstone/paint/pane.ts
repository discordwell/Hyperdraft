/** A card's pane: the painted figure whole, one lead line round it, and the ground behind it cut into glass of the
 *  painting's own colours. Without an outline of the figure the painting itself is set in lead. */
import { Cartoon, cut, hex, type Fill, type RGB } from '../glass/draw';
import { canvas, clamp, glaze, type Brush, type Glass, type Glazing } from '../glass/glaze';

/** What `scripts/art/outline.py` found: the figure on a square of 1000, and about where its head is. */
export interface Outline {
  d: string;
  at: [number, number];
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

/** Glass is brighter and purer than paint. */
function stained([r, g, b]: RGB): RGB {
  const top = Math.max(r, g, b), low = Math.min(r, g, b), mid = (top + low) / 2;
  const light = clamp(mid * 1.15 + 34, 62, 196) / (mid || 1), pure = 1.65;
  return [r, g, b].map((v) => clamp((mid + (v - mid) * pure) * light, 8, 250)) as RGB;
}

/** The colour of each piece of ground: what the painting has there, the figure left out. */
function grounds(image: CanvasImageSource, d: string, piece: (x: number, y: number) => number): Fill {
  const [, x] = canvas(LOOK, LOOK, true);
  x.drawImage(image, 0, 0, LOOK, LOOK);
  x.globalCompositeOperation = 'destination-out';
  x.setTransform(LOOK / SIDE, 0, 0, LOOK / SIDE, 0, 0);
  x.fill(new Path2D(d));
  const seen = x.getImageData(0, 0, LOOK, LOOK).data, sums = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < LOOK * LOOK; i++) {
    if (seen[i * 4 + 3] < 200) continue;
    const k = 1 + (piece(((i % LOOK) + 0.5) * (SIDE / LOOK), (Math.floor(i / LOOK) + 0.5) * (SIDE / LOOK)) & 8191);
    const s = sums.get(k) ?? [0, 0, 0, 0];
    for (let c = 0; c < 3; c++) s[c] += seen[i * 4 + c];
    s[3]++;
    sums.set(k, s);
  }
  return (_x, _y, k) => {
    const s = sums.get(k);
    return s ? stained([s[0] / s[3], s[1] / s[3], s[2] / s[3]]) : hex('#4a5c7c');
  };
}

export function leaded(image: CanvasImageSource, outline: Outline | undefined, shape: Shape, w: number, h: number, edge: Edge, seed: number): Glass {
  const form = FORMS[shape], [ax, ay] = outline?.at ?? [500, 380];
  const piece = cut.rays(ax, ay, 19, 0.02 + (seed % 7) / 90, [165, 285, 425, 585, 780]);
  const art = new Cartoon(SIDE, SIDE, outline?.d
    ? { c: grounds(image, outline.d, piece), cut: piece, sun: [ax, ay], v: 0.12 }
    : { c: '#8a8f9c', sun: [ax, ay] });
  if (outline?.d) art.s(outline.d, '#fff1d6', { v: 0 });
  art.picture = { image, d: outline?.d || WHOLE };
  const tall = w <= h ? form.look : (form.look * h) / w, wide = (tall * w) / h;
  const view: Glazing['view'] = [clamp(ax - wide / 2, 0, SIDE - wide), clamp(ay - tall * form.down, 0, SIDE - tall), wide, tall];
  return glaze(art, w, h, { ...form.glazing(w, edge), view, seed });
}

/** Clear glass for a card nobody may see: a trap in their hearth, a card in their hand. */
export function blind(shape: Shape, w: number, h: number, edge: Edge, mark: (x: Brush, w: number, h: number) => void): Glass {
  const art = new Cartoon(100, 120, { c: edge === 'cool' ? '#2c4f8f' : '#5b3a7c', cut: cut.quarry(26, 32), v: 0.16, sun: [50, 48] });
  const glass = glaze(art, w, h, { ...FORMS[shape].glazing(w, edge), fillet: 0, unit: w / 95 });
  for (const side of [glass.on, glass.off]) mark(side.getContext('2d') as Brush, glass.w, glass.h);
  return glass;
}
