// One figure on the stage in Pixi: its pose drawings, the shadow under its feet and the light around them. It draws
// whatever a rig sample says and decides nothing.
//
// Every pose comes through the game's art table: its picture in that pose (`ArtTable.figure`), else its stand-in, the
// drawing made in code that stands in for it (`ArtTable.standIn`), the same for every pose, leaning as the pose would
// (rig.ts). A drawing has its alpha measured once at load: the feet go on the middle of the bottom rows, and one scale
// per figure, from its idle, makes it the height the scene gives it. Nothing is mirrored.

import type { Texture } from "pixi.js";
import { ColorMatrixFilter, Container, Graphics, Mesh, MeshPlane, Sprite, Texture as PixiTexture } from "pixi.js";
import { askFor, hasCome, hasLanded, quiet } from "../art/coming.ts";
import type { ArtTable, StageTable } from "../game.ts";
import type { Rig } from "./director.ts";
import { POOL_REST } from "./director.ts";
import type { Fills, Spot, StageTokens } from "./effects.ts";
import { POOL_ALPHA, SHADOW_ALPHA, pixiColor, towardMatrix } from "./effects.ts";
import type { Body, Sample } from "./rig.ts";
import { deformAt } from "./rig.ts";

/** A pose's texture and where its figure sits in it, in texture pixels. */
export type PoseArt = {
  readonly texture: Texture;
  /** The alpha box. */
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  /** The middle of the feet: the alpha in the box's bottom rows. */
  readonly feetX: number;
  /** The head: the alpha's left and right in the box's top 15%. */
  readonly headLeft: number;
  readonly headRight: number;
  readonly width: number;
  readonly height: number;
  /**
   * The height (texture pixels from the top) at which the alpha reaches furthest left and furthest right: a weapon's
   * end.
   */
  readonly ends: { readonly left: number; readonly right: number };
  /** A picture from the art table, or the stand-in drawn in code. */
  readonly status: "picture" | "standin";
};

/** The box a stand-in is drawn for: a figure about twice as tall as it is wide. */
export const STAND_IN_BOX = { w: 240, h: 480 } as const;

/** A drawing made in code as an image's address. */
export function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * An image as a canvas: a drawing made in code (an SVG) is rasterized at `k` times its size so its alpha survives the
 * upload.
 */
export function raster(url: string, k = url.startsWith("data:image/svg") ? 2 : 1): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const over = askFor(url);
    img.decoding = "async";
    img.onload = () => {
      hasLanded(url);
      over();
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((img.naturalWidth || 100) * k));
      c.height = Math.max(1, Math.round((img.naturalHeight || 200) * k));
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      resolve(c);
    };
    img.onerror = () => {
      over();
      reject(new Error(`failed to load ${url.startsWith("data:") ? "a drawing" : url}`));
    };
    img.src = url;
  });
}

/** The head's share of a figure's height, from its top. */
const HEAD_DEEP = 0.15;

/** The alpha box, the feet's middle, the head and the far ends, read from a copy at most 256 px on its long side. */
export function measure(c: HTMLCanvasElement): Omit<PoseArt, "texture" | "status"> {
  const w = c.width;
  const h = c.height;
  const s = Math.min(1, 256 / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * s));
  const ch = Math.max(1, Math.round(h * s));
  const small = document.createElement("canvas");
  small.width = cw;
  small.height = ch;
  const g = small.getContext("2d", { willReadFrequently: true });
  const whole = { top: 0, bottom: h, left: 0, right: w, feetX: w / 2, headLeft: 0, headRight: w, ends: { left: h / 2, right: h / 2 }, width: w, height: h };
  if (g === null) return whole;
  g.drawImage(c, 0, 0, cw, ch);
  const a = g.getImageData(0, 0, cw, ch).data;
  const solid = (x: number, y: number) => a[(y * cw + x) * 4 + 3]! > 16;
  let top = ch;
  let bottom = -1;
  let left = cw;
  let right = -1;
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++)
      if (solid(x, y)) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
  if (bottom < 0) return whole;
  // The feet: the alpha in the bottom 6% of the figure.
  const band = Math.max(1, Math.round((bottom - top) * 0.06));
  let sum = 0;
  let n = 0;
  for (let y = bottom - band + 1; y <= bottom; y++)
    for (let x = left; x <= right; x++)
      if (solid(x, y)) {
        sum += x;
        n++;
      }
  const feet = n > 0 ? sum / n + 0.5 : (left + right + 1) / 2;
  let headLeft = right;
  let headRight = left;
  for (let y = top; y <= top + Math.max(1, Math.round((bottom - top) * HEAD_DEEP)); y++)
    for (let x = left; x <= right; x++)
      if (solid(x, y)) {
        if (x < headLeft) headLeft = x;
        if (x > headRight) headRight = x;
      }
  // The ends: the alpha's middle height in the outermost 3% of its width on each side.
  const edge = Math.max(1, Math.round((right - left) * 0.03));
  const endAt = (x0: number, x1: number) => {
    let ys = 0;
    let k = 0;
    for (let x = x0; x <= x1; x++)
      for (let y = top; y <= bottom; y++)
        if (solid(x, y)) {
          ys += y;
          k++;
        }
    return (k > 0 ? ys / k + 0.5 : (top + bottom + 1) / 2) / s;
  };
  const ends = { left: endAt(left, left + edge - 1), right: endAt(right - edge + 1, right) };
  return { top: top / s, bottom: (bottom + 1) / s, left: left / s, right: (right + 1) / s, feetX: feet / s, headLeft: headLeft / s, headRight: (headRight + 1) / s, ends, width: w, height: h };
}

const caches = new WeakMap<ArtTable, Map<string, Promise<PoseArt | null>>>();

/** A pose's drawing for a figure, through the art table: its picture, else its stand-in. Loaded once a table. */
export function loadPose(art: ArtTable, key: string, pose: string): Promise<PoseArt | null> {
  return loadDrawing(art, key, pose, art.figure(key, pose));
}

/** A figure's stand-in, which is drawn until its picture is here. */
export function loadStandIn(art: ArtTable, key: string): Promise<PoseArt | null> {
  return loadDrawing(art, key, "", null);
}

function loadDrawing(art: ArtTable, key: string, pose: string, url: string | null): Promise<PoseArt | null> {
  let cache = caches.get(art);
  if (cache === undefined) {
    cache = new Map();
    caches.set(art, cache);
  }
  const id = url === null ? `${key}|stand-in` : `${key}|${pose}`;
  let p = cache.get(id);
  if (p === undefined) {
    const src = url ?? svgUrl(art.standIn(key)(STAND_IN_BOX));
    p = raster(src)
      .then((c): PoseArt => ({ ...measure(c), texture: PixiTexture.from(c), status: url === null ? "standin" : "picture" }))
      .catch(() => null);
    cache.set(id, p);
  }
  return p;
}

/** Loads every pose of the figures named, through the same table the stage draws from (`ShellParts.load`). */
export function loadFigures(game: { readonly art: ArtTable; readonly stage: Pick<StageTable, "poses"> }, figures: readonly string[]): void {
  for (const key of figures) for (const pose of game.stage.poses(key)) void loadPose(game.art, key, pose);
}

/** The outline's width round a figure, in the stage's pixels: thin. */
const OUTLINE_PX = 1.6;

/**
 * The body's mesh: a 4 by 16 grid over the drawing, 64 vertices. Columns are enough: every deformation is affine across
 * a row.
 */
export const MESH = { cols: 4, rows: 16 } as const;

/**
 * The mesh's vertices for a drawing `w` by `h` texture pixels with its feet at (`ax`, `ay`) and the figure `fh` tall:
 * each grid point moved by the body's deformation (rig.ts `deformAt`), in texture pixels from the canvas's corner.
 */
export function meshPositions(out: Float32Array, w: number, h: number, ax: number, ay: number, fh: number, b: Body): Float32Array {
  let i = 0;
  for (let row = 0; row < MESH.rows; row++)
    for (let col = 0; col < MESH.cols; col++) {
      const x = (col / (MESH.cols - 1)) * w;
      const y = (row / (MESH.rows - 1)) * h;
      const d = deformAt(x - ax, ay - y, fh, b);
      out[i++] = ax + d.x;
      out[i++] = ay - d.y;
    }
  return out;
}

/**
 * Where a figure is drawn among the others (Pixi's zIndex): by where its feet meet the floor, further back first; the
 * one acting (in the light) in front of anyone on its own line, and one walking home from its blow (`homing`) in front
 * of those standing on it and behind the one acting, so a blow is never hidden by the figure it passes.
 */
export function depthOf(ground: number, acting: boolean, homing = false): number {
  return ground + (acting ? 0.5 : homing ? 0.25 : 0);
}

/** Floor ellipses are drawn this big and scaled down, so their edges stay smooth. */
const UNIT = 200;
/** A lean this far (radians: a man's blow as it lands) stretches the shadow by its whole `SHADOW_WIDEN` toward it. */
const SHADOW_LEAN = (6 * Math.PI) / 180;
const SHADOW_WIDEN = 0.25;
/** A fall into a defeat pose starts the new drawing up to this much taller. */
const FALL_STRETCH = 1.5;
/**
 * A return into a pose starts it stretched or squashed at most this share, and leaned at most `RETURN_SHEAR`, to put
 * its head where the one before had its head; a head further over than that lean takes it starts the drawing that much
 * further over, its feet with it, and slides home over the blend. Eight degrees is a man's own lean into a blow.
 */
const RETURN_SHEAR = (8 * Math.PI) / 180;
const RETURN_STRETCH = 0.25;

/**
 * The top middle of a drawing's head (the alpha's top), from its feet, at `k` of its pixels: `x` toward the right, `up`
 * above the feet.
 */
function headOf(a: PoseArt, k: number): { readonly x: number; readonly up: number } {
  return { x: ((a.headLeft + a.headRight) / 2 - a.feetX) * k, up: (a.bottom - a.top) * k };
}

/** How far into a drawing shorter than its rest's a blow lands, from its front edge to its feet's middle. */
const IN_SKIN = 0.3;

export class ActorView {
  readonly root = new Container();
  readonly body = new Sprite();
  /** The drawing as a mesh, drawn in the body's place while it breathes or bends; the sprite at rest. */
  private mesh: MeshPlane | null = null;
  /** On the floor layer, under every figure: the light, then the shadow. */
  readonly floor = new Container();
  private readonly pool = new Graphics();
  private readonly shadow = new Graphics();
  private readonly drainMask = new Graphics();
  /** The body and what is drawn round it. */
  private readonly fig = new Container();
  /**
   * The keyline round the figure (the skin's, or none), and a figure's rim past the light: its silhouette at eight
   * offsets.
   */
  private keyline: Container | null = null;
  private rim: Container | null = null;
  /** What the game's scenery draws on the drawing (stage/scenery.ts `dress`), over it and moving with it, or null. */
  private over: Container | null = null;
  /** The split defeat's two tinted copies. */
  private split: Container | null = null;
  private readonly arts = new Map<string, PoseArt>();
  private idle: PoseArt | null = null;
  private shown: PoseArt | null = null;
  private filter: "none" | "flash" | "ink" | "stone" | "dark" = "none";
  private poolStyle: StageTable["pool"] | "" = "";
  /** The size the rings were last drawn at. */
  private ringsAt = "";
  private loading = "";
  /** Whether every picture of the figure being loaded has landed or failed. */
  private landed = false;
  /** Whether a frame was laid out before its picture was here: it walks in once it is (app.ts). */
  awaited = false;
  private readonly tokens: StageTokens;
  destroyed = false;

  constructor(tokens: StageTokens) {
    this.tokens = tokens;
    this.fig.addChild(this.body);
    this.root.addChild(this.fig);
    this.floor.addChild(this.pool, this.shadow);
    this.shadow.ellipse(0, 0, UNIT, UNIT).fill({ color: pixiColor(tokens.shade), alpha: SHADOW_ALPHA });
    this.body.visible = false;
  }

  /**
   * Loads every pose of the figure once, so a swap mid-move never waits. Returns the loads it starts (none when the
   * figure is already loading), so the stage draws again as each lands. Its idle first: until that is here its stand-in
   * stands in the figure's place, as tall. Its other poses are asked for once the page waits for no picture, so on a
   * slow line no blow's drawing holds back a figure, a card or the place itself.
   */
  load(art: ArtTable, key: string, poses: readonly string[]): readonly Promise<void>[] {
    if (this.loading === key) return [];
    this.loading = key;
    this.arts.clear();
    this.idle = null;
    this.landed = false;
    const mine = () => !this.destroyed && this.loading === key;
    const here = (pose: string) => {
      const url = art.figure(key, pose);
      return url === null || hasCome(url);
    };
    const idle = poses[0] ?? "idle";
    const first = loadPose(art, key, idle).then((a) => {
      if (a === null || !mine()) return;
      this.arts.set(idle, a);
      this.idle = a;
    });
    const until = here(idle)
      ? []
      : [
          loadStandIn(art, key).then((a) => {
            if (a !== null && mine() && !this.arts.has(idle)) this.idle = a;
          }),
        ];
    const others = poses.slice(1).map(async (pose) => {
      if (!here(pose)) {
        await first;
        await quiet();
      }
      if (!mine()) return;
      const a = await loadPose(art, key, pose);
      if (a !== null && mine()) this.arts.set(pose, a);
    });
    // Neither its picture nor its stand-in will come once both have been asked for and neither is here.
    void Promise.all([...until, first]).then(() => {
      if (mine()) this.landed = true;
    });
    return [...until, first, ...others];
  }

  /** Whether the figure is drawn where it stands: its idle's picture is here, or none of its pictures will come. */
  get seen(): boolean {
    return this.idle !== null || this.landed;
  }

  /** The figure's pixels per texture pixel: its idle drawn at the scene's height for it. */
  private scaleOf(r: Rig): number {
    const idle = this.idle;
    return idle === null ? 0 : r.height / Math.max(1, idle.bottom - idle.top);
  }

  /**
   * How far its drawing in `pose` reaches from its feet toward the other side, in px as drawn at rest, or null until
   * loaded.
   */
  front(r: Rig, pose: string): number | null {
    const art = this.arts.get(pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    return (r.side === 1 ? art.right - art.feetX : art.feetX - art.left) * k;
  }

  /** How far its drawing in `pose` reaches behind its feet, in px as drawn, or null until loaded. */
  back(r: Rig, pose: string): number | null {
    const art = this.arts.get(pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    return (r.side === 1 ? art.feetX - art.left : art.right - art.feetX) * k;
  }

  /**
   * How high above its feet its drawing in `pose` reaches furthest toward the other side, in px as drawn, or null until
   * loaded.
   */
  endUp(r: Rig, pose: string): number | null {
    const art = this.arts.get(pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    return (art.bottom - (r.side === 1 ? art.ends.right : art.ends.left)) * k;
  }

  /** Where the top of its head stands in `pose`, from its feet, in px as drawn at rest; null until loaded. */
  headIn(r: Rig, pose: string): { readonly x: number; readonly up: number } | null {
    const art = this.arts.get(pose) ?? this.idle;
    const k = this.scaleOf(r);
    return art === null || k === 0 ? null : headOf(art, k);
  }

  draw(r: Rig, s: Sample, fills: Fills, pool: StageTable["pool"]): void {
    const art = this.arts.get(s.pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) {
      this.body.visible = false;
      this.floor.visible = false;
      return;
    }
    if (art !== this.shown) {
      this.shown = art;
      this.body.texture = art.texture;
      this.body.anchor.set(art.feetX / art.width, art.bottom / art.height);
    }
    this.body.visible = true;
    this.floor.visible = r.looks.floor !== false && r.rides === null;
    const back = this.returning(s, art, k);
    this.root.position.set(s.x + back.dx, s.y);
    this.root.rotation = s.rotation;
    // A lean is a skew about the feet: the head goes over, the feet stay planted, every straight line stays straight.
    this.root.skew.x = -(s.skew + back.lean);
    this.root.alpha = s.alpha;
    this.floor.alpha = s.alpha;
    this.body.scale.set(k * s.sx, k * s.sy * back.sy);
    this.drawBody(art, s);
    // Value: a bystander a little darker than the fighters, a waiting figure a fifth, as a tint.
    const v = Math.round(255 * Math.max(0, Math.min(1, s.value)));
    this.body.tint = (v << 16) | (v << 8) | v;
    this.drawOutline(art, s.rim);
    this.drawSplit(art, k * s.sx, k * s.sy, s.split, fills);
    const want = s.flash ? "flash" : s.ink ? "ink" : s.stone ? "stone" : r.dark ? "dark" : "none";
    if (want !== this.filter) {
      this.filter = want;
      this.body.filters = want === "none" ? [] : [fills[want]];
      if (this.mesh !== null) this.mesh.filters = [...(this.body.filters ?? [])];
    }
    this.drawDrain(art, k, s.drain);
    // The floor: the light puts the shadow straight under the feet; it stays on the floor when the figure lifts.
    const idle = this.idle ?? art;
    const w = Math.max(18, (idle.right - idle.left) * k);
    // A hop shrinks the shadow (30% for every 20 px off the floor); a fall shrinks and fades it with the drain.
    const off = Math.max(0, s.ground - s.y);
    const shadowW = w * 0.42 * (1 - s.drain * 0.6) * Math.max(0.4, 1 - (0.3 * off) / (20 * Math.max(0.1, r.height / 340)));
    // A lean casts the shadow the way it leans: the back edge stays under the feet; it widens by up to a quarter.
    const lean = Math.max(-1, Math.min(1, -this.root.skew.x / SHADOW_LEAN));
    const widen = 1 + SHADOW_WIDEN * Math.abs(lean);
    this.shadow.alpha = 1 - s.drain * 0.5;
    this.shadow.position.set(s.x + (s.under ?? 0) + Math.sign(lean) * shadowW * (widen - 1), s.ground);
    this.shadow.scale.set((shadowW * widen) / UNIT, Math.max(3, shadowW * 0.12) / UNIT);
    this.drawPool(pool, s, shadowW, r.height);
  }

  /**
   * The light on the floor: a glow under every fighter that widens under the one acting, two rings of flat ink under
   * the one acting alone, or none. The rings are drawn at their size (a stroke scaled flat would thin to a hair at the
   * front).
   */
  private drawPool(style: StageTable["pool"], s: Sample, shadowW: number, height: number): void {
    const c = pixiColor(this.tokens.pool);
    if (style !== this.poolStyle) {
      this.poolStyle = style;
      this.ringsAt = "";
      this.pool.clear();
      if (style === "glow") this.pool.ellipse(0, 0, UNIT, UNIT).fill({ color: c, alpha: POOL_ALPHA });
    }
    const on = style === "glow" ? s.pool : style === "rings" ? Math.max(0, (s.pool - POOL_REST) / (1 - POOL_REST)) : 0;
    this.pool.visible = on > 0.01;
    if (!this.pool.visible) return;
    this.pool.position.set(s.x, s.ground);
    if (style === "glow") {
      // At rest a figure's glow reaches past its shadow; the light widens it.
      const pw = shadowW * (1 + 1.25 * s.pool);
      this.pool.scale.set(pw / UNIT, Math.max(6, pw * 0.22) / UNIT);
      return;
    }
    // Two rings round the feet, as wide as a third of the figure is tall, the inner at seven tenths, fading in and out
    // with the light.
    const rx = Math.round(Math.max(shadowW * 1.3, height * 0.32));
    const at = `${rx}`;
    if (at !== this.ringsAt) {
      this.ringsAt = at;
      const ry = Math.max(5, rx * 0.24);
      const w = Math.max(2, rx * 0.05);
      this.pool.clear().ellipse(0, 0, rx, ry).stroke({ color: c, width: w }).ellipse(0, 0, rx * 0.7, ry * 0.7).stroke({ color: c, width: w });
    }
    this.pool.scale.set(1, 1);
    this.pool.alpha = on;
  }

  /**
   * A figure coming into a drawing from another (rig.ts `Sample.from`: back to rest, into its recover pose): the lean,
   * the height and the slide that put the new drawing's head where the one it left had its head, `left` of the way, so
   * the change reads as straightening up rather than a jump. A stand-in's poses are one drawing: nothing to blend.
   */
  returning(s: Sample, art: PoseArt, k: number): { readonly lean: number; readonly sy: number; readonly dx: number } {
    const was = s.from === null ? undefined : this.arts.get(s.from.pose);
    if (s.from === null || was === undefined || was === art || s.drain > 0) return { lean: 0, sy: 1, dx: 0 };
    const to = headOf(art, k);
    const from = headOf(was, k);
    // Under the figure's own lean the head stands `up` sin(lean) over and `up` cos(lean) up.
    const over = from.x - to.x + from.up * Math.sin(s.skew);
    const up = from.up * Math.cos(s.skew);
    const lean = Math.max(-RETURN_SHEAR, Math.min(RETURN_SHEAR, Math.atan2(over, up) - s.skew));
    const far = s.from.fall;
    const turn = s.skew + lean;
    const sy = Math.max(far ? 1 / FALL_STRETCH : 1 - RETURN_STRETCH, Math.min(far ? FALL_STRETCH : 1 + RETURN_STRETCH, up / Math.max(1, Math.cos(turn) * to.up)));
    const dx = over - Math.sin(turn) * to.up * sy;
    return { lean: lean * s.from.left, sy: 1 + (sy - 1) * s.from.left, dx: dx * s.from.left };
  }

  /**
   * The drawing itself: the sprite at rest, the mesh while the body breathes or bends. At rest the mesh hides, so a
   * frozen page draws the sprite.
   */
  private drawBody(art: PoseArt, s: Sample): void {
    const b = s.body;
    if (b === null || s.drain > 0) {
      if (this.mesh !== null) this.mesh.visible = false;
      this.body.renderable = true;
      return;
    }
    let m = this.mesh;
    if (m === null) {
      m = new MeshPlane({ texture: art.texture, verticesX: MESH.cols, verticesY: MESH.rows });
      m.filters = [...(this.body.filters ?? [])];
      this.mesh = m;
      this.fig.addChildAt(m, this.fig.getChildIndex(this.body) + 1);
    }
    if (m.texture !== art.texture) m.texture = art.texture;
    m.pivot.set(art.feetX, art.bottom);
    m.scale.copyFrom(this.body.scale);
    m.tint = this.body.tint;
    const geo = m.geometry;
    meshPositions(geo.positions as Float32Array, art.width, art.height, art.feetX, art.bottom, art.bottom - art.top, b);
    geo.getBuffer("aPosition").update();
    m.visible = true;
    // The sprite stays in the scene (its bounds, its filters' state) but draws nothing while the mesh draws it.
    this.body.renderable = false;
  }

  /**
   * Eight copies of the silhouette in one ink, behind the figure: an outline. Each copy is a sprite and, once the body
   * has bent, a mesh on the body's own mesh geometry, so it draws what the body draws.
   */
  private outline(color: string): Container {
    const f = new ColorMatrixFilter();
    f.matrix = towardMatrix(color, 1) as typeof f.matrix;
    const c = new Container();
    c.filters = [f];
    for (let i = 0; i < 8; i++) {
      const copy = new Container();
      copy.addChild(new Sprite());
      const a = (i / 8) * Math.PI * 2;
      copy.position.set(Math.cos(a) * OUTLINE_PX, Math.sin(a) * OUTLINE_PX);
      c.addChild(copy);
    }
    this.fig.addChildAt(c, 0);
    return c;
  }

  /**
   * Each copy as the body is drawn this frame: the sprite at the body's anchor and scale (the return's stretch with it),
   * or, while the mesh draws the body, the mesh's geometry, pivot and scale (its breath and bend with it). Regression
   * (ask T7-keyline-walk, the second game's slice, 2026-12-09): the copies were sprites at the pose's scale alone, so
   * a figure walking back from a blow, stretched to keep its head where the blow left it and breathing on its mesh,
   * had a dark double behind it, taller than it and offset upward, for about 280 ms.
   */
  private placeOutline(c: Container, art: PoseArt): void {
    const mesh = this.mesh !== null && this.mesh.visible ? this.mesh : null;
    for (const child of c.children) {
      const copy = child as Container;
      const sp = copy.children[0] as Sprite;
      sp.visible = mesh === null;
      if (mesh === null) {
        sp.texture = art.texture;
        sp.anchor.copyFrom(this.body.anchor);
        sp.scale.copyFrom(this.body.scale);
      }
      let m = copy.children[1] as Mesh | undefined;
      if (mesh === null) {
        if (m !== undefined) m.visible = false;
        continue;
      }
      if (m === undefined) {
        m = new Mesh({ geometry: mesh.geometry, texture: art.texture });
        copy.addChild(m);
      }
      if (m.texture !== art.texture) m.texture = art.texture;
      m.pivot.copyFrom(mesh.pivot);
      m.scale.copyFrom(mesh.scale);
      m.visible = true;
    }
  }

  /**
   * The skin's keyline round every figure (none when the skin has none), and a figure's rim past the light, lit to
   * `lit`.
   */
  private drawOutline(art: PoseArt, lit: number): void {
    if (this.tokens.keyline !== null) {
      this.keyline ??= this.outline(this.tokens.keyline);
      this.keyline.visible = lit < 0.99;
      if (this.keyline.visible) this.placeOutline(this.keyline, art);
    }
    if (lit <= 0.01) {
      if (this.rim !== null) this.rim.visible = false;
      return;
    }
    this.rim ??= this.outline(this.tokens.rim);
    this.rim.visible = true;
    this.rim.alpha = lit;
    this.placeOutline(this.rim, art);
  }

  /** The split defeat: two copies tinted apart, slipping out of register either side as the figure fades. */
  private drawSplit(art: PoseArt, sx: number, sy: number, split: number, fills: Fills): void {
    if (split <= 0.001) {
      if (this.split !== null) this.split.visible = false;
      return;
    }
    if (this.split === null) {
      this.split = new Container();
      for (const f of [fills.splitA, fills.splitB]) {
        const sp = new Sprite();
        sp.filters = [f];
        this.split.addChild(sp);
      }
      this.fig.addChildAt(this.split, 0);
    }
    this.split.visible = true;
    const off = split * (art.right - art.left) * sx * 0.18;
    this.split.children.forEach((child, i) => {
      const sp = child as Sprite;
      sp.texture = art.texture;
      sp.anchor.copyFrom(this.body.anchor);
      sp.scale.set(sx, sy);
      sp.alpha = 0.8 * (1 - split * 0.5);
      sp.position.set(i === 0 ? -off : off, -off * 0.15);
    });
  }

  /**
   * The layer the game's scenery draws on this figure's drawing (stage/scenery.ts `dress`), laid over the drawing as it
   * is drawn this frame, in the drawing's own px from its corner, in its tint and its flash; and what is drawn under it.
   * Null until the drawing has loaded.
   */
  dress(): { readonly pose: PoseArt; readonly layer: Container } | null {
    const art = this.shown;
    if (art === null || !this.body.visible) return null;
    this.over ??= this.fig.addChild(new Container());
    this.over.pivot.set(art.feetX, art.bottom);
    this.over.scale.copyFrom(this.body.scale);
    this.over.tint = this.body.tint;
    const filters = this.body.filters ?? [];
    if ((this.over.filters ?? []).length !== filters.length || (this.over.filters ?? [])[0] !== filters[0]) this.over.filters = [...filters];
    return { pose: art, layer: this.over };
  }

  /**
   * The scenery's layer has the whole figure in it this frame (`Scenery.dress`): its own drawing is left out, however it
   * was drawn, and the line round it with it.
   */
  bare(): void {
    this.body.renderable = false;
    for (const c of [this.mesh, this.keyline, this.rim]) if (c !== null) c.visible = false;
  }

  /** Whether a fallen figure is drawn draining now: its body masked to the part still standing. */
  draining(): boolean {
    return this.fig.mask != null;
  }

  /**
   * A fallen figure drains into the floor from the top: a mask over the part still standing, on the body and what is
   * drawn round it. Regression (the T7-keyline-walk work, 2026-12-09): masked on the body alone, the keyline's copies
   * stood whole, a dark silhouette left on the floor as the ink drained away.
   */
  private drawDrain(art: PoseArt, k: number, drain: number): void {
    if (drain <= 0) {
      if (this.fig.mask != null) {
        this.fig.mask = null;
        this.root.removeChild(this.drainMask);
      }
      return;
    }
    const h = (art.bottom - art.top) * k;
    const keep = h * (1 - drain);
    this.drainMask.clear().rect(-art.width * k, -keep, art.width * k * 2, keep + 4).fill({ color: 0xffffff });
    if (this.fig.mask == null) {
      this.root.addChild(this.drainMask);
      this.fig.mask = this.drainMask;
    }
  }

  /** Where the figure stands this frame, for the marks drawn over it. */
  spot(s: Sample, r: Rig): Spot {
    const idle = this.idle;
    const k = this.scaleOf(r);
    const h = idle === null || k === 0 ? r.height : (idle.bottom - idle.top) * k;
    const w = idle === null || k === 0 ? r.height * 0.4 : (idle.right - idle.left) * k;
    const front = s.x + r.side * w * 0.5;
    const art = this.arts.get(s.pose) ?? idle;
    const edge = art === null || k === 0 ? front : s.x + ((r.side === 1 ? art.right : art.left) - art.feetX) * k * s.sx;
    return { x: s.x, feetY: r.feetY, chestY: s.y - h * 0.6, headY: s.y - h * 0.9, front, skin: (front - edge) * r.side > 0 ? edge + (s.x - edge) * IN_SKIN : front, width: w, height: h, side: r.side, tip: this.tip(s, r) };
  }

  /**
   * Where the drawing shown reaches furthest toward the other side, as drawn this frame (its lean included), or null
   * until loaded.
   */
  tip(s: Sample, r: Rig): { readonly x: number; readonly y: number } | null {
    const art = this.arts.get(s.pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const up = (art.bottom - (r.side === 1 ? art.ends.right : art.ends.left)) * k * s.sy;
    return { x: s.x + ((r.side === 1 ? art.right : art.left) - art.feetX) * k * s.sx + Math.sin(s.skew) * up, y: s.y - up };
  }

  /**
   * The top of its head as drawn this frame, on the canvas (the stage punch left out), or null until loaded: the middle
   * of the drawing's head at the alpha's top, with every scale, lean, turn and breath `draw` gives it, and the return.
   */
  crown(s: Sample, r: Rig): { readonly x: number; readonly y: number } | null {
    const art = this.arts.get(s.pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const back = this.returning(s, art, k);
    const breath = s.body === null || s.drain > 0 ? 0 : (s.body.rise + s.body.nod) * (art.bottom - art.top);
    const lx = ((art.headLeft + art.headRight) / 2 - art.feetX) * k * s.sx;
    const ly = -(art.bottom - art.top + breath) * k * s.sy * back.sy;
    // Pixi's transform with a skew on x: (lx, 0) turns by the rotation, (0, ly) by the rotation less the skew.
    const kx = -(s.skew + back.lean);
    return { x: s.x + back.dx + Math.cos(s.rotation) * lx - Math.sin(s.rotation - kx) * ly, y: s.y + Math.sin(s.rotation) * lx + Math.cos(s.rotation - kx) * ly };
  }

  /** The figure's alpha box as drawn this frame, on the canvas (rotation left out), or null until loaded. */
  box(s: Sample, r: Rig): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null {
    const art = this.arts.get(s.pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const h = (art.bottom - art.top) * k * s.sy;
    const up = s.body === null ? 0 : (s.body.rise + s.body.nod) * h;
    return { x: s.x + (art.left - art.feetX) * k * s.sx, y: s.y + (art.top - art.bottom) * k * s.sy - up, w: (art.right - art.left) * k * s.sx, h: h + up };
  }

  destroy(): void {
    this.destroyed = true;
    this.floor.destroy({ children: true });
    this.root.destroy({ children: true });
  }
}
