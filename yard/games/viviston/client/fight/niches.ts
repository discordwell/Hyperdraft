// The wall behind the three ships that Appeal lets out (asked for so, 2026-12-23): one pale building of the Court with three
// niches, the last the tallest. In each stands who comes back, dark before a light; it goes out as that one comes, two stone
// leaves shut over all that still wait while hands hold Appeal, and that third of the wall breaks off when its ship is broken.
// It never moves: a ship hangs before the niche it came out of. The stage says when, and draws the head of it as a ship.

import { picture } from "../../look/art.ts";
import type { Spot } from "./arms-types.ts";
import { lateSlot } from "./late.ts";
import type { Fight, Foe } from "./seam.ts";

type P = readonly [number, number];

/** Whose wall it is. */
export const HAS_WALL = "appeal";
export const walled = (v: Fight): boolean => v.foes.some((f) => f.kind === HAS_WALL);

/** In pixels of a page 1728 wide; its pictures are as fine as they like. A new picture of it needs these: how large it is, where each opening and the door stand in it, and where one third ends. */
const HEAD = { w: 300, h: 330, r: 144 }, WALL = { w: 1240, h: 330, floor: 262, cut: 46 };
const NICHES = [{ x: 190, w: 276, top: 66 }, { x: 544, w: 276, top: 42 }, { x: 898, w: 276, top: 18 }] as const;
/** The two leaves are one picture, as wide as an opening and as high as the highest: a lower one hides their foot. */
const LEAVES = { w: 276, h: 244 } as const;
/** Where one third ends and the next begins. */
const THIRDS = [[0, 367], [367, 721], [721, 1240]] as const;
/** From its left end to its right one: its last part lies in the dark, behind the city. */
const LONG = HEAD.w + WALL.w - 100;
/** The door in its head: the middle of its leaves, half of its width, its top, its floor and its cut corners. */
const DOOR = { x: 201, half: 67, top: 64, floor: 270, cut: 38 } as const;
/** Seconds: a light goes out, the leaves shut. */
const DIMS = 0.5, SHUTS = 0.35;
/** One of the three is broken: so many seconds later a line runs through the stone beside its niche, and then that third leans out. As it is heard (`sound/appeal.ts`). */
const SPLITS = 0.7, LEANS = 1.06;
/** With the last of them the door in its head opens at last, and nobody stands behind it. Its light goes out, it cracks, and it comes apart from there on, one slab after the other. */
const END = { opens: 0.3, dark: 0.42, cracks: 0.56, falls: 0.86 } as const, lets = (n: number): number => END.falls + 0.12 + 0.19 * n + 0.09 * Math.floor(n / 3);
/** For so long a slab is seen. s */
const SEEN = 5;
/** Where its head and a third of it break, in shares of their width and height: the stone nearest to each is one slab. */
const HEADS: readonly P[] = [[0.16, 0.5], [0.5, 0.16], [0.55, 0.86], [0.88, 0.4]], WALLS: readonly P[] = [[0.12, 0.3], [0.3, 0.88], [0.5, 0.2], [0.72, 0.8], [0.9, 0.34]];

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
/** `last`: it was the last of them, and goes with all the rest. */
type Niche = { is: State; since: number; last: boolean };
/** As it comes: how much is seen of each niche, and of the stone. */
export type Rises = { readonly niches: readonly number[]; readonly stone: number; /** Nobody has come out of the first one yet. */ readonly full: boolean };
const WHOLE: Rises = { niches: [1, 1, 1], stone: 1, full: false };

const share = (x: number): number => Math.max(0, Math.min(1, x)), ease = (x: number): number => { const k = share(x); return k * k * (3 - 2 * k); };

/** The sky. */
const DARK = "#0a0410";
/** Head and wall are painted broken too, along the lines of `HEADS_`, `WALLS_` and the sides of the thirds: with other lines those pictures no longer fit. Half as wide as the gap between two pieces there, and so far from its middle the raw stone reaches. */
const TORN = { gap: 5, raw: 24 } as const;
/** Where head and wall meet: the wall's own side goes back there, in the shadow of the head, and shows as the head is pulled out of its line (asked for so by the lead, 2026-12-24). Its upper and its lower corner, and how far it is seen to go back. */
const JOINT = { top: 33, low: 313, back: [-16, 30] } as const;
type Opening = { readonly x: number; readonly w: number; readonly top: number; readonly floor?: number; readonly cut?: number };
const DOORWAY: Opening = { x: DOOR.x, w: 2 * DOOR.half, top: DOOR.top, floor: DOOR.floor, cut: DOOR.cut };
const path = (s: CanvasRenderingContext2D, line: readonly P[]): void => line.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
const chance = (x: number, y: number): number => { const v = Math.sin(Math.round(x) * 12.9898 + Math.round(y) * 78.233) * 43758.5453; return v - Math.floor(v); };
/** From one to the other as stone breaks: the same line from both sides of it. */
function jagged(a: P, b: P): P[] {
  if (a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])) return jagged(b, a).reverse();
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(1, Math.round(long / 24)), [x, y] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
  return Array.from({ length: n + 1 }, (_, i): P => { const px = a[0] + ((b[0] - a[0]) * i) / n, py = a[1] + ((b[1] - a[1]) * i) / n, off = i === 0 || i === n ? 0 : 15 * (chance(px, py) - 0.5) + (i % 2 === 0 ? 4 : -4); return [px + x * off, py + y * off]; });
}
type Slab = { readonly line: readonly P[]; readonly mid: P };
/** So much stone in as many slabs as there are `seeds`; two side by side have one edge. */
function slabs([from, to]: P, seeds: readonly P[]): Slab[] {
  const at = seeds.map(([x, y]): P => [from + (to - from) * x, WALL.h * y]);
  return at.map((a): Slab => {
    let line: P[] = [[from - 20, -20], [to + 20, -20], [to + 20, WALL.h + 20], [from - 20, WALL.h + 20]];
    for (const b of at) if (b !== a) {
      const side = ([x, y]: P): number => (x - (a[0] + b[0]) / 2) * (b[0] - a[0]) + (y - (a[1] + b[1]) / 2) * (b[1] - a[1]);
      line = line.flatMap((p, i) => { const q = line[(i + 1) % line.length]!, s = side(p), t = side(q), u = s / (s - t); return [...(s <= 0 ? [p] : []), ...(s * t < 0 ? [[p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u] as P] : [])]; });
    }
    return { line: line.flatMap((p, i) => jagged(p, line[(i + 1) % line.length]!).slice(0, -1)), mid: a };
  });
}
/** Seconds since it was pushed, and how far it is by then: it sets out from rest and nothing slows it down. */
const drifts = (t: number, slow: number): number => Math.max(0, t) - slow * (1 - Math.exp(-Math.max(0, t) / slow));

const HEADS_ = slabs([-HEAD.w, 0], HEADS), WALLS_ = THIRDS.map((it) => slabs(it, WALLS));
/** So far along this line the stone under it is broken: `paints` lays the broken picture over the whole one, and only what is raw of it is taken. */
function tears(s: CanvasRenderingContext2D, line: readonly P[], far: number, paints: () => void): void {
  const run = line.slice(0, Math.ceil(line.length * far)); if (run.length < 2) return;
  s.save(); s.beginPath(); run.forEach(([x, y], i) => { const [a, b] = run[Math.max(0, i - 1)]!; for (const [u, v] of [[(x + a) / 2, (y + b) / 2], [x, y]] as const) { s.moveTo(u + TORN.raw, v); s.arc(u, v, TORN.raw, 0, 2 * Math.PI); } }); s.clip(); paints(); s.restore();
  s.save(); s.globalAlpha = 1; s.globalCompositeOperation = "destination-out"; s.lineWidth = 2 * TORN.gap; s.lineJoin = "round"; s.beginPath(); path(s, run); s.stroke(); s.restore();
}

export class Niches {
  private readonly art = new Map<string, HTMLImageElement>();
  private readonly at: Niche[] = [];
  private shut = 0; private readonly sheet = document.createElement("canvas");
  /** When it broke. */ private ended: number | null = null;
  constructor() { for (const name of ["appeal", "appeal-wall", "appeal-shut", "appeal-broken", "appeal-wall-broken"]) void picture(name).then((im) => this.art.set(name, im)).catch(() => undefined); }

  /** What became of each since it was last asked. `gone`: Appeal is broken, and all that is left goes with it. */
  private looks(v: Fight, now: number, gone: boolean, full: boolean): void {
    const first = this.at.length === 0, are = NICHES.map((_, i): State => {
      const slot = i + 1, had = this.at[i], waits = v.comes?.some((x) => x.slot === slot) === true, ship = v.foes.find((f) => f.slot === slot), again = ship?.memo?.["blood"] !== undefined;
      return full && slot === 1 ? "waits" : gone ? "broken" : waits ? "waits" : again || (ship !== undefined && had?.is !== "broken") ? "out" : "broken";
    }), last = are.every((is) => is === "broken");
    are.forEach((is, i) => { const had = this.at[i]; if (had === undefined) this.at[i] = { is, since: -99, last: false }; else if (had.is !== is) this.at[i] = { is, since: now, last }; });
    if (!gone) this.ended = null; else this.ended ??= first ? -99 : now;
  }
  /** How far its third has gone: seconds since it leans out, below 0 before that. */
  private leant(i: number, now: number): number { const { is, since, last } = this.at[i]!; return is !== "broken" || last ? -9 : now - since - LEANS; }
  /** The same of the line between this third and the next; the two ends of the wall have none. */
  private parted(j: number, now: number): number { return j < 0 || j + 1 >= THIRDS.length ? -9 : Math.max(this.leant(j, now), this.leant(j + 1, now)); }
  /** Behind all that is drawn on `g` already. How hard the page is shaken by it in this picture, 0 to 1. */
  draw(g: CanvasRenderingContext2D, v: Fight, page: Page, now: number, dt: number, calm: boolean, held: boolean, gone: boolean, rises: Rises = WHOLE, /** The line of her back: it stands behind her. */ back: (x: number) => number | null = () => null): number {
    this.looks(v, now, gone, rises.full); this.shut = calm ? Number(held) : share(this.shut + (held ? dt : -dt) / SHUTS);
    const stone = this.art.get("appeal-wall"); if (stone === undefined) return 0; const torn = this.art.get("appeal-wall-broken") ?? stone;
    const d = g.getTransform().a, { k } = page, c = this.sheet, w = Math.ceil(g.canvas.width), h = Math.ceil((top(page) + (WALL.h + 220) * k) * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const s = c.getContext("2d") as CanvasRenderingContext2D; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, w, h); s.imageSmoothingQuality = "high";
    const t = this.ended === null ? -9 : now - this.ended, /* the lines run through all of it that is left, and then it comes apart */ cracks = share((t - END.cracks) / (END.falls - END.cracks)), falls = t >= END.falls;
    /** Of the wall, in its own measure. `out`: how far it is from its place. */
    const piece = (mid: P, out: { readonly x: number; readonly y: number; readonly turn: number; readonly far: number }, paints: () => void): void => {
      s.save(); s.setTransform(d, 0, 0, d, 0, 0); s.translate(left(page) + (HEAD.w + mid[0] + out.x) * k, top(page) + (mid[1] + out.y) * k); s.rotate(out.turn); s.scale(k * (1 - out.far), k * (1 - out.far)); s.translate(-mid[0], -mid[1]); paints(); s.restore();
    }, still = { x: 0, y: 0, turn: 0, far: 0 }, fades = (q: number): number => 1 - ease((q - 1.2) / (SEEN - 1.2));
    const third = (i: number, seen: number): void => {
      const [from, to] = THIRDS[i]!, { is, since, last } = this.at[i]!, n = NICHES[i]!;
      const paints = (im: HTMLImageElement): void => { const fine = im.naturalWidth / WALL.w; s.drawImage(im, (from - 20) * fine, 0, (to - from + 40) * fine, im.naturalHeight, from - 20, 0, to - from + 40, WALL.h); }, breaks = (): void => paints(torn);
      s.globalAlpha = seen; if (falls && last) breaks(); else { paints(stone); this.edges(s, i, now, breaks); if (last) for (const { line } of WALLS_[i]!) tears(s, line, cracks, breaks); }
      // Behind who waits there it is light; behind who has come out it is as dark as the sky.
      this.opening(s, n); s.clip(); const lit = is === "waits" ? rises.niches[i]! : is === "broken" ? 0 : 1 - ease((now - since) / DIMS), light = s.createRadialGradient(n.x - 30, n.top + 60, 10, n.x, n.top + 110, 210);
      s.globalAlpha = (1 - lit) * 0.8 * seen; s.fillStyle = DARK; s.fillRect(n.x - 150, 0, 300, WALL.h);
      s.globalAlpha = lit * seen; light.addColorStop(0, "rgba(214,218,228,.74)"); light.addColorStop(0.55, "rgba(158,164,182,.5)"); light.addColorStop(1, "rgba(84,88,110,.34)"); s.fillStyle = light; s.fillRect(n.x - 150, 0, 300, WALL.h);
    }, head = (seen: number): void => {
      const im = this.art.get("appeal"); if (im === undefined) return; const breaks = (): void => { s.drawImage(this.art.get("appeal-broken") ?? im, -HEAD.w, 0, HEAD.w, HEAD.h); };
      s.globalAlpha = seen; if (falls) breaks(); else { s.drawImage(im, -HEAD.w, 0, HEAD.w, HEAD.h); for (const { line } of HEADS_) tears(s, line, cracks, breaks); }
      s.translate(-HEAD.w, 0); s.save(); this.opening(s, DOORWAY); s.clip(); const wide = ease(t / END.opens), lit = t < END.dark ? 1 : 0; s.fillStyle = DARK; s.fillRect(0, 0, HEAD.w, HEAD.h); s.fillStyle = `rgba(196,201,214,${0.8 * lit})`; s.fillRect(0, 0, HEAD.w, HEAD.h);
      for (const side of [-1, 1]) { const x = side < 0 ? DOOR.x - DOOR.half : DOOR.x; s.drawImage(im, x * (im.naturalWidth / HEAD.w), 0, DOOR.half * (im.naturalWidth / HEAD.w), im.naturalHeight, x + side * DOOR.half * wide, 0, DOOR.half, HEAD.h); } s.restore(); s.translate(HEAD.w, 0);
    }, unlit = (/** A third with its torn sides; below 0 the head. */ i: number): void => { if (t < END.dark) return; const [from, to] = i < 0 ? [-HEAD.w - 60, 0] : [i === 0 ? 0 : THIRDS[i]![0] - 20, THIRDS[i]![1] + 20]; s.globalCompositeOperation = "source-atop"; s.globalAlpha = 0.3; s.fillStyle = DARK; s.fillRect(from, 0, to - from, WALL.h); s.globalCompositeOperation = "source-over"; };
    const joint = (seen: number): void => {
      const { top: y, low, back: [x, deep] } = JOINT, shade = s.createLinearGradient(0, 0, x, 0); shade.addColorStop(0, "#666970"); shade.addColorStop(1, "#262833"); s.globalAlpha = seen;
      for (const [line, tone] of [[[[0, low], [x, low + deep], [0, low + deep]], "#2c3440"], [[[0, y], [0, low], [x, low + deep], [x, y + deep]], shade]] as const) { s.fillStyle = tone; s.beginPath(); path(s, line); s.fill(); }
    };
    for (const i of [0, 1, 2]) {
      const { is, last } = this.at[i]!, q = this.leant(i, now), [from, to] = THIRDS[i]!; if (is === "broken" && (last || calm)) continue; if (q > SEEN) continue;
      const far = drifts(q, 0.45); piece([(from + to) / 2, WALL.h / 2], { x: [-9, 5, 15][i]! * far, y: [-26, -31, -24][i]! * far, turn: [-0.034, 0.028, 0.03][i]! * far, far: 0.035 * far }, () => {
        const seen = rises.stone * fades(q), first = i === 0 && this.ended === null; s.save(); s.beginPath(); s.rect(-40, -20, WALL.w + 80, WALL.h + 20); s.clip(); if (first) joint(seen); this.outline(s, i, now); s.clip(); third(i, seen); s.restore();
        if (first) { s.globalAlpha = seen; s.fillStyle = DARK; s.fillRect(-0.4, JOINT.top, 1.6, WALL.h - JOINT.top); }
      });
    }
    if (this.ended !== null && t < lets(9) + SEEN && !calm) {
      const goes = this.at.flatMap(({ last }, i) => (last ? [i] : [])), from = goes.map((i) => NICHES[i]!.x)[0] ?? 0, all = [...HEADS_.map((q) => ({ ...q, of: -1 })), ...goes.flatMap((i) => WALLS_[i]!.map((q) => ({ ...q, of: i })))].toSorted((a, b) => Math.abs(a.mid[0] - from) - Math.abs(b.mid[0] - from));
      if (!falls) { piece([0, 0], still, () => { head(1); unlit(-1); }); for (const i of goes) piece([0, 0], still, () => { this.outline(s, i, now); s.clip(); s.save(); third(i, 1); s.restore(); unlit(i); }); }
      else all.forEach((q, n) => {
        const u = t - lets(n), far = drifts(u, 0.14), x = q.mid[0] - from, y = q.mid[1] - WALL.h / 2, long = Math.hypot(x, y) + 60, seen = fades(u), spin = chance(q.mid[0], q.mid[1]) - 0.5; if (seen <= 0) return;
        piece(q.mid, { x: (64 * x * far) / long, y: (56 * y * far) / long - 9 * far, turn: 0.13 * spin * far, far: 0.02 * far }, () => {
          s.beginPath(); path(s, q.line); s.clip(); if (q.of < 0) head(seen); else { s.save(); this.outline(s, q.of, now); s.clip(); third(q.of, seen); s.restore(); }
          unlit(q.of);
        });
      });
    } else if (!calm && this.ended === null) for (const [i, { is, last }] of this.at.entries()) if (is === "broken" && last) piece([0, 0], still, () => { this.outline(s, i, now); s.clip(); third(i, 1); });
    g.save(); g.beginPath(); g.moveTo(-60, -60); for (let x = -60; x <= page.w + 60; x += 8) g.lineTo(x, back(x) ?? h / d); g.lineTo(page.w + 60, -60); g.clip();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-over"; g.drawImage(c, 0, 0); g.restore();
    const now_ = (at: number, since: number): boolean => since >= at && since - dt < at; return calm ? 0 : now_(END.falls, t) ? 1 : [0, 1, 2].some((i) => now_(0, this.leant(i, now))) ? 0.45 : 0;
  }
  /** Where a third of it is torn off, and where the line runs that it will be torn off at. */
  private edges(s: CanvasRenderingContext2D, i: number, now: number, breaks: () => void): void {
    for (const j of [i - 1, i]) {
      const q = this.parted(j, now); if (q <= SPLITS - LEANS) continue;
      const x = THIRDS[j]![1], u = share((q + LEANS - SPLITS) / (LEANS - SPLITS)), line = jagged([x, 0], [x, WALL.h]); tears(s, line, u, breaks);
    }
  }
  /** A third of it: its sides are torn where one of the two beside it has gone. */
  private outline(s: CanvasRenderingContext2D, i: number, now: number): void {
    const [from, to] = THIRDS[i]!, side = (j: number, x: number): P[] => (this.parted(j, now) >= 0 ? jagged([x, 0], [x, WALL.h]) : [[x, 0], [x, WALL.h]]);
    s.beginPath(); path(s, [...side(i - 1, from), ...side(i, to).toReversed()]); s.closePath();
  }
  /** The leaves, over those that wait. */
  leaves(t: CanvasRenderingContext2D, page: Page, alpha: number): void {
    const im = this.art.get("appeal-shut"), q = ease(this.shut); if (im === undefined || q === 0) return;
    this.at.forEach(({ is }, i) => {
      if (is !== "waits") return; const n = NICHES[i]!, half = LEAVES.w / 2, wide = im.naturalWidth / 2, { k } = page;
      t.save(); /* what is said of a ship beside it stands before them */ t.globalCompositeOperation = "destination-over"; t.globalAlpha = alpha; t.translate(left(page) + HEAD.w * k, top(page)); t.scale(k, k); this.opening(t, n); t.clip();
      for (const side of [-1, 1]) t.drawImage(im, side < 0 ? 0 : wide, 0, wide, im.naturalHeight, (side < 0 ? n.x - half : n.x) + side * half * (1 - q), n.top, half, LEAVES.h);
      t.restore();
    });
  }
  /** The opening of a niche, or of the door: its upper corners are cut. */
  private opening(s: CanvasRenderingContext2D, { x, w, top: y, floor = WALL.floor, cut: c = WALL.cut }: Opening): void {
    const a = x - w / 2, b = x + w / 2; s.beginPath();
    s.moveTo(a, floor); s.lineTo(a, y + c); s.lineTo(a + c, y); s.lineTo(b - c, y); s.lineTo(b, y + c); s.lineTo(b, floor); s.closePath();
  }
}
