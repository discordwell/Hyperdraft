// Who fell last comes down beside her as she stops, and is heard to: the stage throws him (stage/director.ts `layDown`) and
// this sees him land, in the very frame. He ploughs the ground that still runs under him (skid.ts): a furrow behind him, that
// is of the land from there on. And what the blow took off him, painted in the air beside him in his struck drawing, is a
// thing of its own from there (loose.ts): it goes up and over, comes down after him, and lies by him for as long as he does.

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import { SHADOW_ALPHA } from "../../../../packages/shell/src/stage/light.ts";
import { DRAW, INK } from "../skin.tsx";
import type { Loose, Loses } from "./loose.ts";
import { looseOf } from "./loose.ts";
import { thrownTo } from "./lost.ts";
import { Pen, out, over, scrap } from "./marks.ts";
import type { Outlines } from "./outline.ts";
import { BOOT_HEARD, POST_HEARD, landsHeard, says } from "./says.ts";
import type { Skid } from "./skid.ts";
import { seed } from "./smoke.ts";

const DEG = Math.PI / 180;

/** How a thing comes down, in px of his drawing as he faces left. */
type Drops = {
  /** Its middle in that drawing, how far under that its foot is as it lies, and how wide its shadow is then. */
  readonly mid: readonly [x: number, y: number];
  readonly foot: number;
  readonly wide: number;
  /** How far it is turned from how it is painted as it lies there, and how often it goes round on the way, the other way about. */
  readonly turn: number;
  readonly rounds: number;
  /** How long it is on its way, ms at Normal, and how high over where it was; or it floats down, from side to side by so much. */
  readonly ms: number;
  readonly high: number;
  readonly floats?: number;
  /** Where its middle comes to lie: from his end that is at the page's left, clear of him where that is less than 0, or from his own middle; and how much nearer than he lies. */
  readonly from: "end" | "middle";
  readonly by: number;
  readonly nearer: number;
  /** It hops once as it lands, so high, and rocks so far. */
  readonly hops: { readonly ms: number; readonly high: number; readonly rocks: number } | null;
  readonly heard: string | null;
};

/** An Outrider's hat, on its brim. Regression (a stranger's film, 2026-12-25): it went up slower than the blow threw him, and was on his head again. */
const HAT: Omit<Drops, "mid"> = { foot: 34, wide: 180, turn: -36 * DEG, rounds: 1, ms: 700, high: 300, from: "middle", by: 390, nearer: 48, hops: { ms: 160, high: 10, rocks: 0.12 }, heard: null };

const DROPS: Readonly<Record<Loses, Drops>> = {
  // The boot out of his mouth springs back off him and stands by his head.
  heeler: { mid: [510, 118], foot: 92, wide: 330, turn: -17 * DEG, rounds: 1, ms: 610, high: 130, from: "end", by: -199, nearer: 34, hops: { ms: 170, high: 16, rocks: 0.16 }, heard: BOOT_HEARD },
  // The post he had under his arm falls all its length, over the horse's nose.
  fence_rider: { mid: [619, 190], foot: 40, wide: 400, turn: -113 * DEG, rounds: 0, ms: 560, high: 90, from: "end", by: 34, nearer: 74, hops: { ms: 150, high: 22, rocks: 0.07 }, heard: POST_HEARD },
  // His rose comes down last of all, and nobody hears it.
  gandy_dancer: { mid: [212, 252], foot: 30, wide: 110, turn: 14 * DEG, rounds: 0, ms: 1050, high: 0, floats: 70, from: "end", by: 120, nearer: 86, hops: null, heard: null },
  outrider: { mid: [1357, 74], ...HAT },
  outrider_white: { mid: [1366, 74], ...HAT },
  outrider_yellow: { mid: [1383, 75], ...HAT },
};

/** His furrow, as shares of his drawing's height: how far it goes behind him on a page that opens on him, how deep it is beside him, a clod to each so much of it, what he heaps up before him, and the line round it. */
const FURROW = { still: 0.34, deep: 0.04, clods: 0.085, heap: 0.05, line: 0.009 } as const;
/** What flies as he lands: so many clods, ms; and the puffs of dust off his back, each so many ms after the one before, and how long it stands and how large it gets, by his height. */
const CLODS = { n: 11, ms: 560 } as const;
const PUFFS = { n: 4, after: 75, ms: 420, r: 0.085 } as const;

type Root = { readonly x: number; readonly y: number; readonly rotation: number; readonly skew: { readonly x: number } };
type Layer = { readonly pivot: { readonly x: number; readonly y: number }; readonly scale: { readonly x: number; readonly y: number } };

/** Whether what is at `y`, one a frame, from the ground under it, has landed: it has come down, and comes no lower. */
export class Lands {
  private last: number | null = null;
  private drops = false;
  at(y: number): boolean {
    const by = this.last === null ? 0 : y - this.last;
    this.last = y;
    if (by > 0.5) this.drops = true;
    else if (this.drops && by <= 0) return (this.drops = false), true;
    return false;
  }
}

const foeOf = (f: StageFigure): string => f.art.slice("enemy/".length);
export class Down {
  /** On the ground under every figure: the furrow. */
  readonly back = new Graphics();
  /** Over him: what comes down after him, and what flies up as he lands. */
  readonly root = new Container();
  private readonly shadow = new Graphics();
  private readonly thing = new Sprite(Texture.EMPTY);
  private readonly flying = new Graphics();
  private readonly outlines: Outlines;
  private who: FigureId | null = null;
  /** He is on his way down, and has yet to be heard to land. */
  private lands: Lands | null = null;
  /** What comes down after him: from when it is on its way, and where it was then; null for one that lies there. */
  private flies: { readonly at: number; from: { readonly x: number; readonly y: number; readonly turn: number } | null; heard: boolean } | null = null;
  /** When he landed, and how far he had ploughed as each puff left him. */
  private struck: { readonly at: number; readonly puffs: number[] } | null = null;

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    this.root.addChild(this.shadow, this.thing, this.flying);
    this.root.visible = false;
    this.shadow.ellipse(0, 0, 100, 100).fill({ color: INK.plumDeep, alpha: SHADOW_ALPHA });
  }

  /** Who lies on the page now: `falls` where he is only now thrown, by the stage's time `t`. */
  place(f: StageFigure | null, falls: boolean, t: number): readonly Promise<void>[] {
    const drops = f === null ? undefined : (DROPS as Readonly<Record<string, Drops>>)[foeOf(f)];
    if (f === null || f.id !== this.who) {
      this.who = f?.id ?? null;
      this.root.visible = this.back.visible = false;
      this.struck = null;
      this.lands = f !== null && falls ? new Lands() : null;
      this.flies = drops !== undefined && falls ? { at: t, from: null, heard: false } : null;
    }
    return f === null || drops === undefined ? [] : [this.outlines.load(f.art, "hit")];
  }

  /** He lies there, and what he lost lies by him. */
  snap(): void {
    this.lands = this.flies = this.struck = null;
  }

  /**
   * `f` as he is drawn this frame: `root` where he stands, `layer` his drawing on it, `at` its size in px, `ground` the row
   * under him, which is on its way too, and `skid` how he comes to his stand; null where he only lies there.
   */
  draw(f: StageFigure, root: Root, layer: Layer, at: { readonly w: number; readonly h: number }, ground: number, skid: Skid | null, t: number, moving: boolean): void {
    if (f.id !== this.who || f.lies === undefined) return;
    if (!moving) this.snap();
    const mirrored = f.faces === "right";
    const [cos, sin] = [Math.cos(root.rotation), Math.sin(root.rotation)];
    // He still leans from the blow as he is thrown, which is a skew. Regression (a stranger's film, 2026-12-25): his hat came off
    // him where his head is when he sits straight, 22 px from the painted one, and the page had two of them.
    const [aside, up] = [Math.sin(root.rotation - root.skew.x), Math.cos(root.rotation - root.skew.x)];
    /** A point of his drawing on the stage, in shares of it as he faces left. */
    const on = (x: number, y: number): { readonly x: number; readonly y: number } => {
      const [dx, dy] = [((mirrored ? 1 - x : x) * at.w - layer.pivot.x) * layer.scale.x, (y * at.h - layer.pivot.y) * layer.scale.y];
      return { x: root.x + dx * cos - dy * aside, y: root.y + dx * sin + dy * up };
    };
    const middle = on(0.5, 0.5);
    if (this.lands?.at(middle.y - ground) === true) {
      this.lands = null;
      this.struck = { at: t, puffs: [] };
      says(landsHeard(foeOf(f)));
    }
    const tall = layer.scale.y * at.h;
    const ends = mirrored ? ([-f.lies.to, -f.lies.from] as const) : ([f.lies.from, f.lies.to] as const);
    const lies = { x: middle.x, y: f.feet.y, left: ends[0] * tall, right: ends[1] * tall, tall };
    this.root.visible = this.back.visible = true;
    this.plough(lies, this.lands !== null ? 0 : (skid?.ploughed ?? FURROW.still * tall), t);
    const [drops, loose] = [(DROPS as Readonly<Record<string, Drops>>)[foeOf(f)], looseOf(foeOf(f))];
    this.thing.visible = this.shadow.visible = drops !== undefined && loose !== undefined;
    if (drops !== undefined && loose !== undefined) this.drop(drops, loose, f.art, lies, mirrored, tall / loose.h, skid, { ...on(drops.mid[0] / loose.w, drops.mid[1] / loose.h), turn: root.rotation }, t);
  }

  /** The ground behind him, `far` px of it run under him, and what of it is in the air. Drawn as a boss's wreck ploughs it (falls.ts). */
  private plough(lies: { readonly x: number; readonly y: number; readonly left: number; readonly right: number; readonly tall: number }, far: number, t: number): void {
    const pen = new Pen(this.back.clear());
    const { tall } = lies;
    const deep = FURROW.deep * tall, line = Math.max(1, FURROW.line * tall);
    // Where he touched first, which has gone on with the land since.
    const end = lies.x + 0.86 * lies.right + far;
    if (far > 1) {
      const from = lies.x + 0.1 * lies.right, long = end - from, n = 9;
      // Turned earth, ragged at its edges, shallow where he touched first and closed under him, and the furrow in it.
      const band = (k: number, low: number, ragged: number): number[] => {
        const edge = (side: 1 | -1): number[][] => Array.from({ length: n }, (_, i) => [from + (long * i) / n, lies.y + low + side * deep * k * Math.min(1, 0.75 * i) * (1 - (i / n) ** 3) * (1 - ragged * seed(i * 5 + side + 2))]);
        return [...edge(-1), [end, lies.y + low], ...edge(1).reverse()].flat();
      };
      pen.at(0, 0).poly(band(1.5, 0, 0.5), DRAW.patch, line);
      this.back.poly(band(0.75, 0.1 * deep, 0.2)).fill({ color: INK.plumDeep, alpha: 0.6 });
      // Clods lie along it, each thrown up as he came by.
      const gap = FURROW.clods * tall;
      for (let i = 0; i * gap < far; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        pen.at(end - (i + 0.4 * seed(i + 11)) * gap, lies.y + side * deep * (1.3 + 0.8 * seed(i + 97)), 6 * seed(i + 5), Math.min(1, (far - i * gap) / (0.8 * gap))).poly(scrap(i, tall * (0.018 + 0.016 * seed(i + 193))), i % 3 === 1 ? DRAW.muzzle : DRAW.patch, 0.8 * line);
      }
      // What he pushes before him.
      const heap = FURROW.heap * tall * out(Math.min(1, far / (FURROW.still * tall)));
      pen.at(lies.x + 0.94 * lies.left, lies.y + 0.25 * heap, 0, heap).poly([-1.5, 0.3, -1.1, -0.16, -0.7, -0.3, -0.35, -0.75, 0.1, -0.55, 0.5, -0.8, 1, -0.3, 1.7, 0.3], DRAW.patch, line).poly([-0.75, 0, -0.4, -0.45, -0.1, -0.3, -0.35, 0.05], DRAW.muzzle);
    }
    this.flying.clear();
    if (this.struck === null) return;
    const { at, puffs } = this.struck, since = t - at, up = new Pen(this.flying);
    while (puffs.length < PUFFS.n && since >= puffs.length * PUFFS.after) puffs.push(far);
    puffs.forEach((had, i) => {
      // Each stays with the land it came off, swells, and is gone from its edge in.
      const u = over(since, i * PUFFS.after, PUFFS.ms);
      const r = PUFFS.r * tall * (1 - 0.14 * i) * out(Math.min(1, u / 0.35)) * (1 - over(u, 0.35, 0.65));
      if (r > 1) up.at(end - had - 0.08 * tall, lies.y - 0.05 * tall * out(u)).puff([[0, 0, r], [0.9 * r, 0.25 * r, 0.7 * r], [-0.8 * r, 0.3 * r, 0.6 * r]], DRAW.white, line);
    });
    for (let i = 0; i < CLODS.n && since < CLODS.ms; i++) {
      const [a, b, c] = [seed(i + 11), seed(i + 97), seed(i + 193)];
      const turn = -Math.PI / 2 + (i % 3 === 0 ? -1 : 1) * (0.2 + 0.8 * a), v = (0.55 + 0.7 * b) * 0.0016 * tall;
      const fell = Math.min(0.05 * tall, Math.sin(turn) * v * since + 0.0000062 * tall * since * since);
      up.at(lies.x + (i % 3 === 0 ? 0.8 * lies.left : 0.8 * lies.right) + Math.cos(turn) * v * since + far, lies.y + fell, 6 * a + 0.01 * since * (b - 0.5), 1 - over(since, 0.72 * CLODS.ms, 0.28 * CLODS.ms)).poly(scrap(i, (0.016 + 0.022 * c) * tall), i % 3 === 0 ? DRAW.muzzle : DRAW.patch, 0.8 * line);
    }
    if (since >= PUFFS.n * PUFFS.after + PUFFS.ms) this.struck = null;
  }

  private drop(d: Drops, loose: Loose, art: string, lies: { readonly x: number; readonly y: number; readonly left: number }, mirrored: boolean, k: number, skid: Skid | null, was: { readonly x: number; readonly y: number; readonly turn: number }, t: number): void {
    this.cut(this.outlines.of(art, "hit")?.art ?? null, d, loose);
    const way = mirrored ? -1 : 1;
    // It lies on the land, which still brings it nearer to him while he ploughs on.
    const stands = { x: lies.x + (d.from === "end" ? lies.left + d.by * k : way * d.by * k) - (skid?.yet ?? 0), y: lies.y + d.nearer * k };
    const rests = { x: stands.x, y: stands.y - d.foot * k, turn: way * d.turn };
    let at = rests, near = 1;
    const fly = this.flies;
    if (fly !== null) {
      const from = (fly.from ??= was);
      const u = Math.max(0, t - fly.at) / d.ms;
      const once = -way * d.rounds * 2 * Math.PI;
      if (u < 1) {
        const y = d.floats === undefined ? thrownTo(u, d.high * k, rests.y - from.y) : (rests.y - from.y) * u ** 1.35;
        const sways = d.floats === undefined ? 0 : Math.sin(u * 3 * Math.PI) * (1 - u) ** 0.5;
        at = { x: from.x + (rests.x - from.x) * u + sways * (d.floats ?? 0) * k, y: from.y + y, turn: from.turn + (rests.turn + once - from.turn) * u + 0.5 * sways };
        near = Math.max(0.35, 1 - (rests.y - at.y) / (3 * d.wide * k));
      } else {
        if (!fly.heard && d.heard !== null) says(d.heard);
        fly.heard = true;
        const v = d.hops === null ? 1 : (t - fly.at - d.ms) / d.hops.ms;
        if (v >= 1) this.flies = null;
        else at = { x: rests.x, y: rests.y - d.hops!.high * k * 4 * v * (1 - v), turn: rests.turn + way * d.hops!.rocks * Math.sin(Math.PI * v) * (1 - v) };
      }
    }
    this.thing.position.set(at.x, at.y);
    this.thing.rotation = at.turn;
    // The page may have a smaller copy of his drawing than was painted.
    this.thing.scale.set((mirrored === (loose.round === true) ? 1 : -1) * (k / this.size), k / this.size);
    this.shadow.position.set(at.x, stands.y - 3 * k);
    this.shadow.scale.set((0.46 * d.wide * k * near) / 100, (Math.max(8, 0.05 * d.wide) * k * near) / 100);
  }

  /** How many px of the cut one of the painting's is. */
  private size = 1;
  private from: PoseArt | null = null;
  /** The thing out of his struck drawing, once that is in. */
  private cut(art: PoseArt | null, d: Drops, loose: Loose): void {
    if (art === null || art === this.from) return;
    this.from = art;
    this.size = art.texture.width / loose.w;
    const xs = loose.of.filter((_, i) => i % 2 === 0).map((x) => (loose.round === true ? loose.w - x : x)), ys = loose.of.filter((_, i) => i % 2 === 1);
    const [left, top, right, bottom] = [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2].map((v) => Math.round(v * this.size)) as [number, number, number, number];
    const c = document.createElement("canvas");
    [c.width, c.height] = [right - left, bottom - top];
    const g = c.getContext("2d");
    if (g === null) return;
    g.setTransform(this.size, 0, 0, this.size, -left, -top);
    g.beginPath();
    xs.forEach((x, i) => g.lineTo(x, ys[i]!));
    g.closePath();
    g.clip();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(art.texture.source.resource as HTMLCanvasElement, -left, -top);
    if (this.thing.texture !== Texture.EMPTY) this.thing.texture.destroy(true);
    this.thing.texture = Texture.from(c);
    this.thing.anchor.set(((loose.round === true ? loose.w - d.mid[0] : d.mid[0]) * this.size - left) / c.width, (d.mid[1] * this.size - top) / c.height);
  }

  destroy(): void {
    if (this.thing.texture !== Texture.EMPTY) this.thing.texture.destroy(true);
    this.back.destroy();
    this.root.destroy({ children: true });
  }
}
