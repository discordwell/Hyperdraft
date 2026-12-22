// An event that is dug, as it moves (2026-12-22; dig.tsx): the cut rock (digface.ts), Wren in it, her swing, what flies
// out of the block into her pack, an eye that opens, and one that wakes going off through the rock. A press is answered
// at once: a new swing settles the one before it. Times are in ms.

import type { MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { DigView } from "../event.ts";
import type { Side, Step } from "../digwalk.ts";
import { stepTo } from "../digwalk.ts";
import type { Place } from "../shape.tsx";
import { INK as I } from "../skin.tsx";
import { onGrid } from "./cast.ts";
import type { CutBlock } from "./digface.ts";
import { SIDE, cut } from "./digface.ts";
import type { MotionName } from "./motions.ts";
import { MOTIONS, poseAt } from "./motions.ts";
import { keepsake } from "./keepsakes.ts";
import { shadow, solid, surface } from "./paint.ts";
import { tool } from "./tools.ts";
import type { Raster } from "./voxels.ts";
import { Model, noise } from "./voxels.ts";
import type { Body } from "./wren.ts";
import { wren } from "./wren.ts";

/** Where the face stands in the picture, in cells, and how many of the page's px a cell is. */
export type Lie = { readonly wide: number; readonly high: number; readonly left: number; readonly foot: number; readonly over: number; readonly cell: number };

/** The climb out: so long a block, and so long at each that bites. */
const RUNG = 85, BITE = 190;
/** She steps into the block's side of the cell she swings from, by this many cells. */
const STEP_IN = 4;
const STEP = 60, WIND = 130, AFTER = 280, STIR = 160, FLY = 430, GO = 1300;
/** Her size against the fight's: a block and a little more. */
const HER = 0.8;

const SWING: Readonly<Record<Side, MotionName>> = { left: "dig", right: "dig", over: "heave", under: "light" };
const UP: Partial<Body> = { hx: 7, hy: 30, hz: -4, ta: 20, haft: 1, hs: -4 };

type Spot = { readonly x: number; readonly y: number };
type Loot = { readonly t0: number; readonly from: Spot; readonly to: Spot; readonly art: HTMLCanvasElement | null; readonly turn: number };
type Chip = { readonly t0: number; readonly from: Spot; readonly vx: number; readonly vy: number; readonly ink: string };
type Word = { readonly t0: number; readonly at: Spot; readonly text: string; readonly ink: string };
type Goer = { readonly t0: number; readonly from: Spot; readonly kind: string };
type Climb = { readonly t0: number; readonly from: number; readonly rungs: number; readonly bites: readonly number[] };
type Swing = { readonly t0: number; readonly step: Step; readonly hit: number };

const xy = (w: number, at: number): readonly [number, number] => [at % w, Math.floor(at / w)];

export class DigStage {
  private view: DigView | null = null;
  private place: Place = "fell";
  private lie: Lie = { wide: 1, high: 1, left: 0, foot: 0, over: 0, cell: 1 };
  /** The rock as it is drawn from each time on, the last of them for good. */
  private rocks: { readonly from: number; readonly raster: Raster }[] = [];
  private swing: Swing | null = null;
  private climbs: Climb | null = null;
  private right = true;
  private loot: Loot[] = [];
  private chips: Chip[] = [];
  private words: Word[] = [];
  private goers: Goer[] = [];

  /** The middle of a block, in cells from the picture's foot. */
  private mid(at: number): Spot {
    const [x, y] = xy(this.view!.w, at);
    return { x: this.lie.left + (x + 0.5) * SIDE, y: this.lie.foot + (this.view!.h - 0.5 - y) * SIDE };
  }

  private rock(v: DigView, blocks = v): Raster {
    const [hx, hy] = xy(v.w, v.her);
    const by = new Map(v.sleepers.map((s) => [s.at, s] as const));
    const said = new Map(blocks.sleepers.map((s) => [s.at, s] as const));
    return cut({
      place: this.place,
      w: v.w,
      h: v.h,
      ...this.lie,
      lamp: v.her,
      ledge: v.her + v.w < v.w * v.h && v.blocks[v.her + v.w]!.open ? v.her : null,
      blocks: v.blocks.map((b, at): CutBlock => {
        const s = said.get(at) ?? by.get(at);
        const [x, y] = xy(v.w, at);
        const bites = v.woken.k === "bites";
        return {
          kind: b.kind,
          open: s === undefined ? b.open : bites ? false : s.awake,
          near: b.swing !== null,
          ...(b.kind === "gold" && v.key === "well" ? { rich: y / (v.h - 1) } : {}),
          ...(b.kind === "prize" ? { prize: v.key === "well" ? ("chest" as const) : ("lamp" as const) } : {}),
          ...(s === undefined ? {} : { sleep: { who: bites ? ("biter" as const) : ("stone" as const), eyes: s.awake ? 2 : s.heard > 0 ? 1 : 0, out: s.awake ? (x === 0 ? 1 : -1) : 0, look: [hx - x, y - hy] as const } }),
        };
      }),
    });
  }

  /** The site as it now is. What has changed since the last is played, but for a page just opened, or with the motion off. */
  show(v: DigView, place: Place, lie: Lie, level: MotionLevel, now: number): void {
    const was = this.view;
    const same = was !== null && was.key === v.key && this.place === place && this.lie.cell === lie.cell && this.lie.wide === lie.wide && this.lie.high === lie.high;
    this.view = v;
    this.place = place;
    this.lie = lie;
    const last = this.rocks.at(-1)?.raster;
    if (same && was.dug.length === v.dug.length && last !== undefined) return;
    const at = v.dug.at(-1);
    if (!same || last === undefined || at === undefined || v.dug.length !== was.dug.length + 1 || level === "off") {
      this.rocks = [{ from: -Infinity, raster: this.rock(v) }];
      this.swing = this.climbs = null;
      this.right = v.first === null || v.first % v.w >= v.her % v.w;
      return;
    }
    const step = stepTo(v, (x) => was.blocks[x]!.open, was.her, at);
    const hit = now + Math.min(3, step.path.length - 1) * STEP + WIND;
    this.swing = { t0: now, step, hit };
    if (step.side === "left") this.right = true;
    if (step.side === "right") this.right = false;
    const stirred = v.sleepers.filter((s, i) => s.heard > was.sleepers[i]!.heard || s.awake !== was.sleepers[i]!.awake);
    this.rocks = [{ from: -Infinity, raster: last }, { from: hit, raster: stirred.length === 0 ? this.rock(v) : this.rock(v, was) }, ...(stirred.length === 0 ? [] : [{ from: hit + STIR, raster: this.rock(v) }])];
    this.breaks(v, was, at, hit);
    for (const s of stirred) if (s.awake && v.woken.k === "waits") this.goers.push({ t0: hit + STIR, from: this.mid(s.at), kind: v.woken.who.kind });
  }

  /** She climbs out past all that woke, each of whom bites; how long it takes. */
  climb(now: number): number {
    const v = this.view!;
    const [, y] = xy(v.w, v.her);
    const bites = v.sleepers.flatMap((s) => (s.awake ? [y - xy(v.w, s.at)[1]] : [])).sort((a, b) => a - b);
    this.swing = null;
    this.climbs = { t0: now, from: v.her, rungs: y, bites };
    bites.forEach((n, i) => this.words.push({ t0: now + n * RUNG + i * BITE, at: { ...this.mid(v.her - n * v.w), x: this.mid(v.her).x + SIDE * 0.7 }, text: `-${v.woken.k === "bites" ? v.woken.hp : 0}`, ink: I.rose }));
    return y * RUNG + bites.length * BITE + 60;
  }

  /** What comes out of a block as it breaks: chips of its stone, and what it held, into her pack. */
  private breaks(v: DigView, was: DigView, at: number, hit: number): void {
    const from = this.mid(at), her = this.mid(v.her), to = { x: her.x - (this.right ? 6 : -6), y: her.y + 2 };
    const holds = was.blocks[at]!.holds;
    for (let i = 0; i < 16; i++) {
      const n = noise(at, i, v.dug.length);
      this.chips.push({ t0: hit, from: { x: from.x + ((n % 21) - 10), y: from.y + (((n >> 5) % 21) - 10) }, vx: ((n >> 10) % 41) - 20, vy: 18 + ((n >> 15) % 40), ink: i % 3 ? I.stone : I.slateLight });
    }
    if (holds === null) return;
    if (holds.k === "gold") {
      for (let i = 0; i < 6; i++) this.loot.push({ t0: hit + i * 35, from: { x: from.x + ((i * 7) % 15) - 7, y: from.y + ((i * 5) % 13) - 6 }, to, art: null, turn: i });
      this.words.push({ t0: hit + 120, at: { x: from.x, y: from.y + SIDE * 0.55 }, text: `+${holds.n}`, ink: I.gold });
    } else this.loot.push({ t0: hit + 60, from, to, art: surface((v.got === null ? null : keepsake(v.got)) ?? prizeOf(v.key === "well" ? "chest" : "lamp")), turn: 0 });
  }

  /** Draws it at `now` on a page `w` by `h` px; whether anything still moves. */
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, now: number): boolean {
    const v = this.view;
    if (v === null) return false;
    const { cell } = this.lie;
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    const stamp = (image: HTMLCanvasElement, x: number, y: number, iw = image.width, ih = image.height, alpha = 1) => {
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, Math.round(x) * cell, h - Math.round(y + ih) * cell, iw * cell, ih * cell);
    };
    const rock = this.rocks.filter((r) => r.from <= now).at(-1)!;
    stamp(surface(rock.raster), 0, 0);
    this.goers = this.goers.filter((g) => now < g.t0 + GO);
    for (const g of this.goers) this.goes(stamp, g, now);
    this.stands(stamp, v, now);
    this.chips = this.chips.filter((c) => now < c.t0 + 420);
    for (const c of this.chips) {
      const t = (now - c.t0) / 1000;
      if (t < 0) continue;
      stamp(solid(c.ink), c.from.x + c.vx * t * 2.4, c.from.y + (c.vy * t - 150 * t * t) * 2.4, 2, 2, 1 - Math.max(0, t * 2.4 - 0.5) * 1.4);
    }
    this.loot = this.loot.filter((l) => now < l.t0 + FLY);
    for (const l of this.loot) {
      const u = (now - l.t0) / FLY;
      if (u < 0) continue;
      const e = u * u * (3 - 2 * u), size = l.art === null ? 1 : 1 - 0.5 * e;
      const x = l.from.x + (l.to.x - l.from.x) * e, y = l.from.y + (l.to.y - l.from.y) * e + Math.sin(u * Math.PI) * 12;
      if (l.art === null) {
        stamp(solid(I.crown), x - 2, y - 2, 4, 4);
        stamp(solid(I.flame), x - 1, y, 2, 1);
      } else stamp(l.art, x - (l.art.width * size) / 2, y - (l.art.height * size) / 2, l.art.width * size, l.art.height * size);
    }
    this.words = this.words.filter((x) => now < x.t0 + 900);
    for (const x of this.words) {
      const u = (now - x.t0) / 900;
      if (u < 0) continue;
      ctx.globalAlpha = u < 0.7 ? 1 : (1 - u) / 0.3;
      ctx.font = `${Math.round(Math.max(18, SIDE * cell * 0.3))}px ${getComputedStyle(ctx.canvas).fontFamily}`;
      ctx.textAlign = "center";
      const X = x.at.x * cell, Y = h - (x.at.y + 10 * u) * cell;
      ctx.lineWidth = 5;
      ctx.lineJoin = "round";
      ctx.strokeStyle = I.coal;
      ctx.strokeText(x.text, X, Y);
      ctx.fillStyle = x.ink;
      ctx.fillText(x.text, X, Y);
    }
    ctx.globalAlpha = 1;
    return now < this.rocks.at(-1)!.from || this.swing !== null || (this.climbs !== null && now < this.climbs.t0 + 4000) || this.goers.length + this.chips.length + this.loot.length + this.words.length > 0;
  }

  private stands(stamp: (image: HTMLCanvasElement, x: number, y: number, w?: number, h?: number, alpha?: number) => void, v: DigView, now: number): void {
    const foot = (at: number): Spot => { const m = this.mid(at); return { x: m.x, y: m.y - SIDE / 2 }; };
    let at = foot(v.her), body = poseAt(MOTIONS.dig, 0);
    const c = this.climbs;
    if (c !== null) {
      // The time spent at each that has bitten her by now is not climbing.
      let t = now - c.t0, bit = false;
      for (const n of c.bites) if (t > n * RUNG) { bit = t < n * RUNG + BITE; t = Math.max(n * RUNG, t - BITE); }
      const up = Math.min(c.rungs, t / RUNG);
      const b = foot(c.from);
      at = { x: b.x + (bit ? (noise(Math.floor(now / 40)) % 3) - 1 : 0), y: b.y + up * SIDE };
      body = { ...body, hx: 9, hy: 24 + 4 * Math.sin(up * Math.PI), ta: -40, lean: bit ? -16 : 8, fy: 3 + 3 * Math.sin(up * Math.PI), by: 3 - 3 * Math.sin(up * Math.PI), shut: bit ? 1 : 0 };
    }
    const s = this.swing;
    if (s !== null && now >= s.hit + AFTER) this.swing = null;
    else if (s !== null) {
      const { path, side } = s.step;
      const walked = Math.max(0, Math.min(path.length - 1, ((now - s.t0) / (s.hit - WIND - s.t0 || 1)) * (path.length - 1)));
      const a = foot(path[Math.floor(walked)]!), b = foot(path[Math.ceil(walked)]!), f = walked % 1;
      at = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      const u = now < s.hit ? 0.5 * Math.max(0, 1 - (s.hit - now) / WIND) : 0.5 + (0.5 * (now - s.hit)) / AFTER;
      body = poseAt(MOTIONS[SWING[side]], u);
      if (side === "under") body = { ...body, ...UP, ta: u < 0.5 ? -50 * (1 - 2 * u) + UP.ta! : UP.ta!, hy: UP.hy! - (u < 0.5 ? 8 * (1 - 2 * u) : 0) };
      // The block under her is gone: she drops into its place.
      if (side === "over" && now >= s.hit) at = { x: at.x, y: at.y - SIDE * Math.min(1, ((now - s.hit) / (AFTER * 0.6)) ** 2) };
    }
    const m = new Model();
    wren(m, body, { lead: { kind: "pick" }, off: null });
    const { raster, x, y } = m.stand(this.right, HER);
    const near = at.x + (this.right ? -STEP_IN : STEP_IN);
    const dark = shadow("14");
    stamp(dark, near - dark.width / 2, at.y - dark.height * 0.35, dark.width, dark.height, 0.5);
    // Her own corner is her side: her middle is five cells in from it, toward where she faces.
    stamp(surface(raster), near + (this.right ? -x + 5 * HER : -x - 5 * HER), at.y - y + 1);
  }

  /** One that woke: up out of his hollow, and away through the rock at the right. */
  private goes(stamp: (image: HTMLCanvasElement, x: number, y: number, w?: number, h?: number, alpha?: number) => void, g: Goer, now: number): void {
    const t = now - g.t0;
    if (t < 0) return;
    const r = onGrid(`enemy/${g.kind}`, "idle", 28);
    const up = Math.min(1, t / 220), u = Math.max(0, (t - 260) / (GO - 260));
    const x = g.from.x + (this.lie.wide + 30 - g.from.x) * u * u, y = g.from.y - SIDE / 2 + Math.sin(up * Math.PI) * 7 + Math.abs(Math.sin(u * 22)) * 3;
    for (let i = 0; i < 9 && u > 0; i++) {
      const n = noise(i, Math.floor(t / 70), 3);
      stamp(solid(i % 2 ? I.stone : I.slateDeep), x + (n % 30) - 15, y + ((n >> 6) % 24), 3, 3, 0.9);
    }
    stamp(surface(r), x - r.w / 2, y);
  }
}

const prizes = new Map<string, Raster>();
/** What the site is dug for, by itself: its block's picture without the rock. */
function prizeOf(kind: "lamp" | "chest"): Raster {
  const had = prizes.get(kind);
  if (had !== undefined) return had;
  const made = cut({ place: "fell", w: 1, h: 1, blocks: [{ kind: "prize", prize: kind, open: false, near: true }], lamp: null, ledge: null, wide: SIDE, high: SIDE, left: 0, foot: 0, over: 0 });
  prizes.set(kind, made);
  return made;
}

/** The pick by itself, as it marks the block the pointer is on. */
export const pickArt = (size: { readonly w: number; readonly h: number }): string => {
  const m = new Model();
  m.turn({ o: [0, 0, 0], axes: [[0.77, -0.64, 0], [0.64, 0.77, 0], [0, 0, 1]] }, () => tool(m, "pick"));
  return m.project(true).svg(size, "xMidYMid meet");
};
