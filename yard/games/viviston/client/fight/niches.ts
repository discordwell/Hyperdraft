// The wall behind the three ships that Appeal lets out (asked for so, 2026-12-23): one pale building of the Court with three
// niches, the last the tallest. In each stands who comes back, dark before a light; it goes out as that one comes, two stone
// leaves shut over all that still wait while hands hold Appeal, and that third of the wall breaks off when its ship is broken.
// It never moves: a ship hangs before the niche it came out of. The stage says when, and draws the head of it as a ship.

import { picture } from "../../look/art.ts";
import type { Spot } from "./arms-types.ts";
import { lateSlot } from "./late.ts";
import type { Fight, Foe } from "./seam.ts";

/** Whose wall it is. */
export const HAS_WALL = "appeal";
export const walled = (v: Fight): boolean => v.foes.some((f) => f.kind === HAS_WALL);

/** Its pictures are twice as large as these numbers, which are the pixels of a page 1728 wide. */
const HEAD = { w: 300, h: 330, r: 144 }, WALL = { w: 1240, h: 330, floor: 262, cut: 46 };
const NICHES = [{ x: 190, w: 276, top: 66 }, { x: 544, w: 276, top: 42 }, { x: 898, w: 276, top: 18 }] as const;
/** Where one third ends and the next begins. */
const THIRDS = [[0, 367], [367, 721], [721, 1240]] as const;
/** From its left end to its right one: its last part lies in the dark, behind the city. */
const LONG = HEAD.w + WALL.w - 100;
/** Seconds: a light goes out, the leaves shut, a third drifts off. */
const DIMS = 0.5, SHUTS = 0.35, DRIFTS = 5;

export type Page = { readonly w: number; readonly bar: number; /** How large all of it is, 1 on a page 1728 wide. */ readonly k: number };
const left = ({ w, k }: Page): number => w / 2 - (LONG / 2) * k, top = ({ bar, k }: Page): number => bar + 12 * k;
/** So large is its head. */
export const headSize = (k: number): number => HEAD.r * k;
/** Where a ship of the fight has its place; null: nowhere of its own. */
export function berth(f: Foe, page: Page): Spot | null {
  if (f.kind === HAS_WALL) return { x: left(page) + (HEAD.w / 2) * page.k, y: top(page) + (HEAD.h / 2) * page.k };
  const n = NICHES[f.slot - 1]; if (n === undefined) return null;
  return { x: left(page) + (HEAD.w + n.x) * page.k, y: top(page) + (lateSlot(f.id) === null ? 128 : (n.top + WALL.floor) / 2 + 4) * page.k };
}

type State = "waits" | "out" | "broken";
type Niche = { is: State; since: number };
/** As it comes: how much is seen of each niche, and of the stone. */
export type Rises = { readonly niches: readonly number[]; readonly stone: number; /** Nobody has come out of the first one yet. */ readonly full: boolean };
const WHOLE: Rises = { niches: [1, 1, 1], stone: 1, full: false };

const share = (x: number): number => Math.max(0, Math.min(1, x)), ease = (x: number): number => { const k = share(x); return k * k * (3 - 2 * k); };

export class Niches {
  private readonly art = new Map<string, HTMLImageElement>();
  private readonly at: Niche[] = [];
  private shut = 0; private readonly sheet = document.createElement("canvas");
  constructor() { for (const name of ["appeal-wall", "appeal-shut"]) void picture(name).then((im) => this.art.set(name, im)).catch(() => undefined); }

  /** What became of each since it was last asked. `gone`: Appeal is broken, and all that is left goes with it. */
  private looks(v: Fight, now: number, gone: boolean, full: boolean): void {
    NICHES.forEach((_, i) => {
      const slot = i + 1, had = this.at[i], waits = v.comes?.some((x) => x.slot === slot) === true, ship = v.foes.find((f) => f.slot === slot), again = ship?.memo?.["blood"] !== undefined;
      const is: State = full && slot === 1 ? "waits" : gone ? "broken" : waits ? "waits" : again || (ship !== undefined && had?.is !== "broken") ? "out" : "broken";
      if (had === undefined) this.at[i] = { is, since: -99 }; else if (had.is !== is) this.at[i] = { is, since: now };
    });
  }
  /** Behind all that is drawn on `g` already. */
  draw(g: CanvasRenderingContext2D, v: Fight, page: Page, now: number, dt: number, calm: boolean, held: boolean, gone: boolean, rises: Rises = WHOLE): void {
    this.looks(v, now, gone, rises.full); this.shut = calm ? Number(held) : share(this.shut + (held ? dt : -dt) / SHUTS);
    const stone = this.art.get("appeal-wall"); if (stone === undefined) return;
    const d = g.getTransform().a, { k } = page, c = this.sheet, w = Math.ceil(g.canvas.width), h = Math.ceil((top(page) + (WALL.h + 220) * k) * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const s = c.getContext("2d") as CanvasRenderingContext2D; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, w, h); s.imageSmoothingQuality = "high";
    this.at.forEach(({ is, since }, i) => {
      const [from, to] = THIRDS[i]!, t = now - since, off = is === "broken" ? (calm ? 1 : share(t / DRIFTS)) : 0; if (off >= 1) return;
      const mid = (from + to) / 2, x = left(page) + (HEAD.w + mid) * k, y = top(page) + (WALL.h / 2) * k, far = 1 - (1 - off) ** 2;
      s.save(); s.setTransform(d, 0, 0, d, 0, 0); s.translate(x + [-26, 14, 60][i]! * far * k, y - [120, 150, 110][i]! * far * k); s.rotate([-0.16, 0.13, 0.2][i]! * far); s.scale(k * (1 - 0.34 * far), k * (1 - 0.34 * far)); s.translate(-mid, -WALL.h / 2);
      s.beginPath(); this.torn(s, i, off > 0); s.clip();
      s.globalAlpha = rises.stone * (1 - ease((off - 0.25) / 0.75)); s.drawImage(stone, from * 2 - 8, 0, (to - from) * 2 + 16, WALL.h * 2, from - 4, 0, to - from + 8, WALL.h);
      // Behind who waits there it is light; behind who has come out it is as dark as the sky.
      this.opening(s, i); s.clip(); const lit = is === "waits" ? rises.niches[i]! : 1 - ease(t / DIMS), n = NICHES[i]!, c = s.createRadialGradient(n.x - 30, n.top + 60, 10, n.x, n.top + 110, 210);
      s.globalAlpha = (1 - lit) * 0.8 * rises.stone; s.fillStyle = "#0a0410"; s.fillRect(n.x - 150, 0, 300, WALL.h);
      s.globalAlpha = lit * (is === "broken" ? 0 : 1); c.addColorStop(0, "rgba(214,218,228,.74)"); c.addColorStop(0.55, "rgba(158,164,182,.5)"); c.addColorStop(1, "rgba(84,88,110,.34)"); s.fillStyle = c; s.fillRect(n.x - 150, 0, 300, WALL.h);
      s.restore();
    });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-over"; g.drawImage(c, 0, 0); g.restore();
  }
  /** The leaves, over those that wait. */
  leaves(t: CanvasRenderingContext2D, page: Page, alpha: number): void {
    const im = this.art.get("appeal-shut"), q = ease(this.shut); if (im === undefined || q === 0) return;
    this.at.forEach(({ is }, i) => {
      if (is !== "waits") return; const n = NICHES[i]!, half = n.w / 2 + 2, { k } = page;
      t.save(); t.globalAlpha = alpha; t.translate(left(page) + HEAD.w * k, top(page)); t.scale(k, k); this.opening(t, i); t.clip();
      for (const side of [-1, 1]) t.drawImage(im, (side < 0 ? n.x - half : n.x) * 2, 0, half * 2, WALL.h * 2, (side < 0 ? n.x - half : n.x) + side * half * (1 - q), 0, half, WALL.h);
      t.restore();
    });
  }
  /** The opening of a niche: its upper corners are cut. */
  private opening(s: CanvasRenderingContext2D, i: number): void {
    const { x, w, top: y } = NICHES[i]!, a = x - w / 2, b = x + w / 2, c = WALL.cut; s.beginPath();
    s.moveTo(a, WALL.floor); s.lineTo(a, y + c); s.lineTo(a + c, y); s.lineTo(b - c, y); s.lineTo(b, y + c); s.lineTo(b, WALL.floor); s.closePath();
  }
  /** A third of it, with the edge it breaks off at. */
  private torn(s: CanvasRenderingContext2D, i: number, broken: boolean): void {
    const [from, to] = THIRDS[i]!, edge = (x: number, side: number): [number, number][] => Array.from({ length: 12 }, (_, n) => [x + (broken ? side * (6 + 22 * Math.abs(Math.sin(n * 2.4 + i * 1.7 + side))) : 0), (n / 11) * WALL.h]);
    [...edge(from, 1), ...edge(to, -1).reverse()].forEach(([x, y], n) => (n === 0 ? s.moveTo(x, y) : s.lineTo(x, y))); s.closePath();
  }
}
