/** A creature coming off the cloth: row after row is drawn out from its foot up, and its own wool runs off in long ends. */
import { thrown, type Bit } from '../../magic/bits';
import { INK } from './cloth/dye';

const ROWS = 26, ACROSS = 12;
interface Row {
  colour: string;
  /** Where the figure begins and ends in it, as parts of the sheet. */
  from: number;
  to: number;
}
const known = new WeakMap<HTMLCanvasElement, Row[]>();

/** What each row of a sheet is woven of. */
function rowsOf(sheet: HTMLCanvasElement): Row[] {
  const there = known.get(sheet);
  if (there) return there;
  const small = document.createElement('canvas');
  small.width = ACROSS;
  small.height = ROWS;
  const c = small.getContext('2d', { willReadFrequently: true });
  if (!c || !sheet.width) return [];
  c.imageSmoothingQuality = 'high';
  c.drawImage(sheet, 0, 0, ACROSS, ROWS);
  const { data } = c.getImageData(0, 0, ACROSS, ROWS);
  const rows = Array.from({ length: ROWS }, (_, y): Row => {
    const cells = Array.from({ length: ACROSS }, (_, x) => x).filter((x) => data[(y * ACROSS + x) * 4 + 3] > 110);
    if (!cells.length) return { colour: '#f3e8cc', from: 0.45, to: 0.55 };
    const at = (y * ACROSS + cells[(y * 5) % cells.length]) * 4, lit = [0, 1, 2].map((i) => Math.min(255, Math.round(data[at + i] * 1.25 + 14)));
    return { colour: `rgb(${lit.join(' ')})`, from: cells[0] / ACROSS, to: (cells[cells.length - 1] + 1) / ACROSS };
  });
  known.set(sheet, rows);
  return rows;
}

/** Some of the wool a figure is made of. */
export const coloursOf = (sheet: HTMLCanvasElement | null | undefined): string[] => {
  const rows = sheet ? rowsOf(sheet) : [];
  return rows.length ? [4, 9, 13, 17, 21].map((i) => rows[i].colour) : ['#f3e8cc', '#dcb25c', '#e8655f'];
};

const strand = (c: CanvasRenderingContext2D, colour: string, wide: number) => {
  c.strokeStyle = INK;
  c.lineWidth = wide + 2.2;
  c.stroke();
  c.strokeStyle = colour;
  c.lineWidth = wide;
  c.stroke();
};

const TAKES = 430; // ms until the last row is out

/** `torn`: how much of it is still woven, from its head down. */
export function unravel(sheet: HTMLCanvasElement, { x, y, w, h, torn, after, k }: { x: number; y: number; w: number; h: number; torn: number; after: number; k: number }): Bit[] {
  const rows = rowsOf(sheet), picture = document.createElement('canvas'), pull = x + w / 2 < window.innerWidth / 2 ? 1 : -1, wide = Math.max(1.8, 3 * k);
  if (!rows.length) return [];
  picture.width = sheet.width;
  picture.height = sheet.height;
  picture.getContext('2d')!.drawImage(sheet, 0, 0); // the frame takes its copy away while this still goes on
  const taken = (t: number) => Math.min(1, t / TAKES) ** 1.35, out: Bit[] = [{
    after, lives: TAKES + 40,
    draw(c, t) {
      const edge = torn * (1 - taken(t)), row = rows[Math.min(ROWS - 1, Math.floor(edge * ROWS))], top = y + h * edge;
      if (edge > 0.01) c.drawImage(picture, 0, 0, picture.width, Math.ceil(picture.height * edge), x, y, w, h * edge);
      // The end that is being drawn: from where the row is now, off to one side, taut.
      const back = Math.abs(((t / 46) % 2) - 1), a = x + w * (row.from + (row.to - row.from) * back), far = w * 0.9 + 120;
      c.beginPath();
      c.moveTo(a, top);
      c.bezierCurveTo(a + pull * far * 0.3, top + 26 * Math.sin(t * 0.05), a + pull * far * 0.6, top - 60 + 18 * Math.sin(t * 0.04 + 2), a + pull * far, top - 130);
      strand(c, row.colour, wide);
    },
  }];
  for (let i = 0; i < ROWS; i++) {
    const at = (i + 0.5) / ROWS;
    if (at > torn) continue;
    const { colour, from, to } = rows[i], long = Math.max(26, w * (to - from)), when = after + TAKES * (1 - at / torn) ** (1 / 1.35), side = i % 2 ? pull : pull * 0.45, seed = Math.random();
    const vx = side * (260 + 420 * seed), vy = -160 - 260 * Math.random();
    out.push({
      after: when, lives: 420 + 260 * seed,
      draw(c, t, left) {
        const s = t / 1000, [dx, dy] = thrown(s, vx, vy, 900), slack = 1 - Math.min(0.55, s * 1.4);
        c.globalAlpha = Math.min(1, left * 2.6);
        c.beginPath();
        for (let p = 0; p <= 16; p++) {
          const q = p / 16, lag = 0.35 + 0.65 * (side > 0 ? q : 1 - q); // the far end goes first
          c.lineTo(x + w * from + long * (0.5 + (q - 0.5) * slack) + dx * lag, y + h * at + dy * lag + Math.sin(q * (5 + seed * 5) + t * 0.017 + seed * 9) * Math.min(13, 60 * s));
        }
        strand(c, colour, wide * 0.8);
      },
    });
  }
  return out;
}
