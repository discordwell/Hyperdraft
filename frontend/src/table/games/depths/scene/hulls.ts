/** The boats cut out of their paintings, all with the bow to the right, and how each looks in light, in the dark and as a shadow. */
import type { Card } from '../board-state';
import META from '../hulls/hulls.json';
import FLANK from '../paint/flank.webp';
import { holed, type Harm } from './wounds';

const FILES = import.meta.glob<string>('../hulls/*.webp', { eager: true, query: '?url', import: 'default' });

export interface Hull {
  art: string;
  w: number;
  h: number;
  /** Its length against an ordinary boat's. */
  long: number;
  /** Where along its height the middle of the hull lies, and where the water cuts it when it is up. */
  mid: number;
  line: number;
  /** Its outline in eighths of its length from stern to bow: how far down the picture it begins and ends. */
  top: number[];
  foot: number[];
}

const HULLS = new Map<string, Hull>(Object.entries(META as Record<string, Omit<Hull, 'art' | 'line'> & { line: number | null }>)
  .map(([art, m]) => [art, { ...m, art, line: m.line ?? m.mid - 0.12 }]));
const PLAIN = HULLS.get('stalker_sub')!;

export const hullOf = (card: Pick<Card, 'art'>): Hull => HULLS.get(card.art?.split('/').pop()?.replace(/\.\w+$/, '') ?? '') ?? PLAIN;
/** The outline from the middle of the hull, in its length: the bow to the right. `null`: the one shape of whatever nobody has found (`gloomShape`). */
export interface Outline { top: readonly number[]; foot: readonly number[] }
const UNKNOWN: Outline = { top: [-0.04, -0.06, -0.14, -0.14, -0.065, -0.063, -0.06, -0.03], foot: [0.06, 0.07, 0.08, 0.081, 0.081, 0.08, 0.075, 0.03] };
const outlines = new Map<string, Outline>();
export function outlineOf(hull: Hull | null): Outline {
  if (!hull) return UNKNOWN;
  let known = outlines.get(hull.art);
  if (!known) {
    const from = (all: number[]) => all.map((y) => ((y - hull.mid) * hull.h) / hull.w);
    outlines.set(hull.art, known = { top: from(hull.top), foot: from(hull.foot) });
  }
  return known;
}

export const hullUrl = (hull: Hull): string => FILES[`../hulls/${hull.art}.webp`];

export interface Dress {
  lit: HTMLCanvasElement;
  dark: HTMLCanvasElement;
  shade: HTMLCanvasElement;
  /** A thin light round that shadow, as large as it: where two lie on each other one sees which is which. */
  readonly rim: HTMLCanvasElement;
}

export const canvas = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

const pictures = new Map<string, Promise<HTMLImageElement | null>>();
export function picture(url: string): Promise<HTMLImageElement | null> {
  let known = pictures.get(url);
  if (!known) {
    known = new Promise((ok) => {
      const i = new Image();
      i.onload = () => void i.decode().catch(() => {}).then(() => ok(i)); // unpacked now, and not in the picture it is first drawn in
      i.onerror = () => ok(null);
      i.src = url;
    });
    pictures.set(url, known);
  }
  return known;
}

/** How far the shadow of a hull reaches beyond it, as a share of its length: the canvas of the shade is that much larger. */
export const SOFT = 0.06;
/** The light round a dark shape, from above: its colour high up and low down, and how wide it is for a shape so many pixels long. */
export const RIM = { high: 'rgba(164,220,212,.74)', low: 'rgba(96,150,160,.12)', wide: (w: number): number => Math.max(1.1, w * 0.0034) };

/** Round theirs it is red, as everything of theirs is (2026-12-29). */
export const RED = { high: 'rgba(255,128,96,.92)', low: 'rgba(206,74,52,.5)' };

/** The edge of what `draw` draws, and nothing of what is within it. */
function rimOf(w: number, h: number, draw: (g: CanvasRenderingContext2D, dx: number, dy: number) => void, colour: { high: string; low: string } = RIM): HTMLCanvasElement {
  const c = canvas(w, h), g = c.getContext('2d')!, light = g.createLinearGradient(0, 0, 0, h);
  for (const [wide, a] of [[RIM.wide(w) * 2.6, 0.09], [RIM.wide(w), 0.5]]) for (let i = 0; i < 12; i++) { // soft outward
    g.globalAlpha = a;
    draw(g, Math.cos((i / 6) * Math.PI) * wide, Math.sin((i / 6) * Math.PI) * wide);
  }
  g.globalAlpha = 1;
  light.addColorStop(0.1, colour.high);
  light.addColorStop(0.9, colour.low);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = light;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 3; i++) draw(g, 0, 0);
  return c;
}

function dressed(picture: HTMLImageElement, hull: Hull, px: number, harm: Harm, theirs: boolean): Dress {
  const w = Math.min(px, picture.width * 1.5);
  const h = (w * picture.height) / picture.width;
  const img = harm ? holed(picture, hull, harm, w) : picture;
  const make = (paint: (g: CanvasRenderingContext2D) => void) => {
    const c = canvas(w, h);
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0, c.width, c.height);
    paint(g);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(img, 0, 0, c.width, c.height);
    return c;
  };
  const wash = (g: CanvasRenderingContext2D, mode: GlobalCompositeOperation, stops: [number, string][]) => {
    const r = g.createLinearGradient(0, 0, 0, h);
    for (const [at, colour] of stops) r.addColorStop(at, colour);
    g.globalCompositeOperation = mode;
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  };
  /** Whose she is, by the colour of her steel and of the light along her back: theirs are rust and red, mine bone and sea grey. */
  const flies = (g: CanvasRenderingContext2D) => {
    wash(g, 'color', theirs ? [[0, 'rgba(150,72,54,.16)'], [0.45, 'rgba(158,58,40,.42)'], [1, 'rgba(142,34,24,.85)']] : [[0, 'rgba(206,214,196,.4)'], [1, 'rgba(120,164,166,.35)']]);
    wash(g, 'soft-light', theirs ? [[0, 'rgba(255,170,130,.35)'], [0.4, 'rgba(110,30,20,.2)'], [1, 'rgba(90,8,6,.5)']] : [[0, 'rgba(255,252,232,.75)'], [0.6, 'rgba(210,232,220,.35)'], [1, 'rgba(120,170,170,.1)']]);
  };
  const lit = make((g) => {
    wash(g, 'soft-light', [[0, 'rgba(252,244,206,.9)'], [0.55, 'rgba(170,204,180,.25)'], [1, 'rgba(8,46,58,.6)']]);
    flies(g);
  });
  const dark = make((g) => {
    wash(g, 'multiply', [[0, 'rgb(122,176,190)'], [1, 'rgb(52,100,128)']]);
    wash(g, 'soft-light', [[0, 'rgba(196,230,236,.6)'], [1, 'rgba(4,20,40,.4)']]);
    flies(g);
  });
  const room = w * SOFT;
  const shade = canvas(w + 2 * room, h + 2 * room);
  const s = shade.getContext('2d')!;
  const off = shade.width * 2;
  s.shadowColor = '#020b13';
  s.shadowOffsetX = off;
  for (const blur of [w * 0.045, w * 0.014, w * 0.014]) {
    s.shadowBlur = blur;
    s.drawImage(img, room - off, room, w, h);
  }
  let rim: HTMLCanvasElement | undefined; // only theirs need it, and only in the dark
  return { lit, dark, shade, get rim() { return rim ??= rimOf(shade.width, shade.height, (g, dx, dy) => g.drawImage(img, room + dx, room + dy, w, h), theirs ? RED : RIM); } };
}

let fetched = false;
/** Fetches every hull while nothing else is asked for: a boat that is found has its painting at once. */
export function fetchHulls(): void {
  if (fetched) return;
  fetched = true;
  const left = [...HULLS.values()];
  const next = () => {
    const hull = left.pop();
    if (hull) void picture(hullUrl(hull)).then(next);
    else void picture(FLANK); // and the last page has its hull with its words: they hung in the water for some pictures (2026-12-29)
  };
  next();
  next();
}

/** Every hull at about the size it is drawn, made when it is first asked for. A row that closes up makes its boats smaller: they keep what they have,
 * and one that must be made anew is seen in the old until then. */
export class Dresses {
  private made = new Map<string, Map<number, Dress | null>>();

  /** `harm`: with the holes in it that she has by now; until that is painted she is seen as she was. */
  get(hull: Hull, px: number, harm: Harm = 0, theirs = false): Dress | null {
    const size = Math.ceil(px / 48) * 48;
    for (let h: number = harm; h >= 0; h--) {
      const key = `${hull.art}${h || ''}${theirs ? ' theirs' : ''}`, has = this.made.get(key) ?? new Map<number, Dress | null>();
      this.made.set(key, has);
      let best = 0; // the smallest that is large enough, or else the largest
      for (const [of, dress] of has) if (dress && (best < size ? of > best : of >= size && of < best)) best = of;
      if (h === harm && (best < size || best > size * 1.7) && !has.has(size)) {
        has.set(size, null);
        void picture(hullUrl(hull)).then((img) => img && has.set(size, dressed(img, hull, size, harm, theirs)));
      }
      const dress = has.get(best);
      if (dress) return dress;
    }
    return null;
  }
}
