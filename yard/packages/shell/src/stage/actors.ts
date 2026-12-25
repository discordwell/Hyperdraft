// One figure on the stage in Pixi: its pose drawings, the shadow under its feet and the light around them. It draws
// whatever a rig sample says and decides nothing.
//
// Every pose comes through the game's art table: its picture in that pose (`ArtTable.figure`), else its stand-in, the
// drawing made in code that stands in for it (`ArtTable.standIn`), the same for every pose, leaning as the pose would
// (rig.ts). A drawing has its alpha measured once at load: the feet go on the middle of the bottom rows, and one scale
// per figure, from its idle, makes it the height the scene gives it. A picture is drawn as it is, or left for right
// where the scene has the figure face the other way than its picture does (`ArtTable.drawnFacing`).

import type { Texture } from "pixi.js";
import { ColorMatrixFilter, Container, Graphics, Mesh, MeshPlane, Sprite } from "pixi.js";
import { again } from "../art/again.ts";
import { hasCome, onceHere, quiet } from "../art/coming.ts";
import { smallComes } from "../art/small.ts";
import type { ArtTable, StageFigure, StageTable } from "../game.ts";
import type { Rig } from "./director.ts";
import { POOL_REST } from "./director.ts";
import type { Measured } from "./drawing.ts";
import { STAND_IN_BOX, acrossAt, measure, raster, svgUrl, turnedAbout, turnsAbout } from "./drawing.ts";
import type { Fills, Spot } from "./effects.ts";
import { pixiColor, towardMatrix } from "./effects.ts";
import { textureOf } from "./kept-texture.ts";
import type { StageTokens } from "./light.ts";
import { POOL_ALPHA, SHADOW_ALPHA } from "./light.ts";
import { cutOf, lyingAt } from "./lying.ts";
import type { Body, Sample } from "./rig.ts";
import { deformAt } from "./rig.ts";

/** A pose's texture and where its figure sits in it, in texture pixels. */
export type PoseArt = Measured & {
  readonly texture: Texture;
  /** A picture from the art table, or the stand-in drawn in code. */
  readonly status: "picture" | "standin";
};

const caches = new WeakMap<ArtTable, Map<string, Promise<PoseArt | null>>>();

/**
 * A figure's drawing with smaller copies of itself, for one drawn far smaller than its picture: without them the page
 * reads only a few of its pixels and a thin outline breaks into dashes. The nearest copy alone: two blended wash it out.
 */
export function withSmallerCopies(texture: Texture): Texture {
  texture.source.autoGenerateMipmaps = true;
  texture.source.style.mipmapFilter = "nearest";
  return texture;
}

/** A pose's drawing for a figure, through the art table: its picture, else its stand-in. Loaded once a table; null where it did not come, and then loaded anew by the next to ask. Not `shown`: the page stands without it (art/coming.ts `askFor`). */
export function loadPose(art: ArtTable, key: string, pose: string, faces?: StageFigure["faces"], shown = true): Promise<PoseArt | null> {
  return loadDrawing(art, key, pose, art.figure(key, pose), faces, shown);
}

/** A figure's stand-in, which is drawn until its picture (`pose`'s) is here: that picture's own small copy where the game has one (art/small.ts), else its drawing made in code. */
export async function loadStandIn(art: ArtTable, key: string, pose = "idle", faces?: StageFigure["faces"]): Promise<PoseArt | null> {
  const url = art.figure(key, pose);
  const small = url === null ? null : await smallComes(url);
  if (small === null) return loadDrawing(art, key, "", null);
  const mirrored = turnsAbout(art, key, pose, faces);
  const cache = caches.get(art) ?? new Map<string, Promise<PoseArt | null>>();
  caches.set(art, cache);
  const id = `${key}|small${mirrored ? "|mirrored" : ""}`;
  const had = cache.get(id);
  if (had !== undefined) return had;
  const c = mirrored ? turnedAbout(small) : small;
  const p = Promise.resolve<PoseArt>({ ...measure(c), texture: withSmallerCopies(textureOf(c)), status: "standin" });
  cache.set(id, p);
  return p;
}

function loadDrawing(art: ArtTable, key: string, pose: string, url: string | null, faces?: StageFigure["faces"], shown = true): Promise<PoseArt | null> {
  let cache = caches.get(art);
  if (cache === undefined) {
    cache = new Map();
    caches.set(art, cache);
  }
  const mirrored = url !== null && turnsAbout(art, key, pose, faces);
  const id = url === null ? `${key}|stand-in` : `${key}|${pose}${mirrored ? "|mirrored" : ""}`;
  let p = cache.get(id);
  if (p === undefined) {
    const foot = url === null ? null : (art.footAt?.(key, pose) ?? null);
    const src = url ?? svgUrl(art.standIn(key)(STAND_IN_BOX));
    p = raster(src, undefined, mirrored, shown)
      .then((c): PoseArt => ({ ...measure(c), ...(foot === null ? {} : { feetX: (mirrored ? 1 - foot : foot) * c.width }), texture: withSmallerCopies(textureOf(c)), status: url === null ? "standin" : "picture" }))
      .catch(() => {
        caches.get(art)?.delete(id);
        return null;
      });
    const mine = p;
    void mine.then((a) => a !== null && arrived.set(mine, a));
    cache.set(id, p);
  }
  return p;
}
/** The drawings that are here, by the load that brought each: one is drawn in the very frame it is asked for. */
const arrived = new WeakMap<Promise<PoseArt | null>, PoseArt>();

/**
 * Readies every pose of the figures named, through the same table the stage draws from (`ShellParts.load`); one that may
 * stand facing either way, both ways. Each as its picture comes, in the order of what the player meets next
 * (art/ahead.ts): none is asked for here. Regression (a film on a line of 80 KB a second, 2026-12-23): with every pose
 * of an act's foes asked for at once as a run began, megabytes of them, the page counted as waiting for 27 seconds, and
 * the first stop's own picture, which was next, was not asked for until they were in.
 */
export function loadFigures(game: { readonly art: ArtTable; readonly stage: Pick<StageTable, "poses"> }, figures: readonly string[]): void {
  for (const key of figures)
    for (const pose of game.stage.poses(key)) {
      const url = game.art.figure(key, pose);
      const ready = () => {
        for (const faces of game.art.drawnFacing?.(key, pose) == null ? (["left"] as const) : (["left", "right"] as const)) void loadPose(game.art, key, pose, faces);
      };
      if (url === null) ready();
      else onceHere(url, ready);
    }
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

/** How near the stage's edge behind it a figure's drawing may stand, in px (`inside`). */
const EDGE_MARGIN = 2;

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
  /** The pictures of it that did not come and are asked for again, each with the way to give it up. */
  private readonly asks: (() => void)[] = [];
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
   * Loads every pose of the figure once, so a swap mid-move never waits, and hands each load it starts to `track`, so the
   * stage draws again as it lands; `later` are those it stands without, all but its idle. Its idle first: until that is here its stand-in stands in the figure's place, as tall.
   * Its other poses are asked for once the page waits for no picture, so on a slow line no blow's drawing holds back a
   * figure, a card or the place itself. One that does not come is asked for again (art/again.ts), and the figure is drawn
   * without it until it has.
   */
  load(art: ArtTable, key: string, poses: readonly string[], faces: StageFigure["faces"], track: (load: Promise<void>, later: boolean) => void): void {
    const id = poses.some((pose) => turnsAbout(art, key, pose, faces)) ? `${key}|mirrored` : key;
    if (this.loading === id) return;
    this.askNoMore();
    this.loading = id;
    this.arts.clear();
    this.idle = null;
    this.landed = false;
    const mine = () => !this.destroyed && this.loading === id;
    const here = (pose: string) => {
      const url = art.figure(key, pose);
      return url === null || hasCome(url);
    };
    const idle = poses[0] ?? "idle";
    const standIn = async (): Promise<void> => {
      const a = await loadStandIn(art, key, idle, faces);
      if (a !== null && mine() && !this.arts.has(idle)) this.idle = a;
    };
    const get = async (pose: string): Promise<void> => {
      // Regression (filmed, 2026-12-24): one whose drawing changed was not there for the next frame, and its keyline stood alone, a grey shape.
      const load = loadPose(art, key, pose, faces, pose === idle);
      const a = arrived.get(load) ?? (await load);
      if (!mine()) return;
      if (a !== null) {
        this.arts.set(pose, a);
        if (pose === idle) this.idle = a;
        return;
      }
      const url = art.figure(key, pose);
      if (url !== null) this.asks.push(again(url, () => track(get(pose), pose !== idle)));
      if (pose === idle) await standIn();
    };
    const first = get(idle);
    const until = here(idle) ? [] : [standIn()];
    const others = poses.slice(1).map(async (pose) => {
      if (!here(pose)) {
        await first;
        await quiet();
      }
      if (mine()) await get(pose);
    });
    // Neither its picture nor its stand-in will come once both have been asked for and neither is here.
    void Promise.all([...until, first]).then(() => {
      if (mine()) this.landed = true;
    });
    for (const p of [...until, first]) track(p, false);
    for (const p of others) track(p, true);
  }

  /** Gives up asking again for the pictures that did not come. */
  private askNoMore(): void {
    for (const stop of this.asks.splice(0)) stop();
  }

  /** Whether the figure is drawn where it stands: its idle's picture is here, or none of its pictures will come. */
  get seen(): boolean {
    return this.idle !== null || this.landed;
  }

  /** The figure's pixels per texture pixel: its idle drawn at the scene's height for it. */
  private scaleOf(r: Rig): number {
    const idle = this.idle;
    return idle === null ? 0 : (r.height * r.drawn) / Math.max(1, idle.bottom - idle.top);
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
    // With no drawing of it here nothing round it is drawn either.
    this.fig.visible = art !== null && k !== 0;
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
    const lying = s.lies === undefined ? null : lyingAt(s.lies, r.side, { h: art.height * k, x: (art.feetX - art.width / 2) * k, y: (art.bottom - art.height / 2) * k });
    this.root.position.set(s.x + back.dx + (lying?.x ?? 0), s.y + (lying?.y ?? 0));
    this.root.rotation = s.rotation + (lying?.turn ?? 0);
    // A lean is a skew about the feet: the head goes over, the feet stay planted, every straight line stays straight.
    this.root.skew.x = -(s.skew + back.lean);
    this.root.alpha = s.alpha;
    this.floor.alpha = s.alpha;
    this.body.scale.set(k * s.sx, k * s.sy * back.sy);
    this.fig.scale.set(s.about === true ? -1 : 1, s.tall ?? 1);
    this.drawBody(art, s);
    // Value: a bystander a little darker than the fighters, a waiting figure a fifth, as a tint.
    const v = Math.round(255 * Math.max(0, Math.min(1, s.value)));
    this.body.tint = (v << 16) | (v << 8) | v;
    this.drawOutline(art, s.rim, r.bare);
    this.drawSplit(art, k * s.sx, k * s.sy, s.split, fills);
    const want = s.flash ? "flash" : s.ink ? "ink" : s.stone ? "stone" : r.dark ? "dark" : "none";
    if (want !== this.filter) {
      this.filter = want;
      this.body.filters = want === "none" ? [] : [fills[want]];
      if (this.mesh !== null) this.mesh.filters = [...(this.body.filters ?? [])];
    }
    this.drawDrain(art, k, s.drain, s.lies === undefined || s.lies.over === 0 || art !== this.arts.get(s.pose) ? undefined : s.lies.cut, r.side);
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
    if (lying !== null) {
      // The shadow of one that goes over runs out to as long as it lies, on the ground under it.
      const u = s.lies!.over, mix = (a: number, b: number): number => a + (b - a) * u;
      this.shadow.position.x = mix(this.shadow.position.x, s.x + lying.shadow.x);
      this.shadow.position.y = mix(this.shadow.position.y, s.ground + lying.shadow.y);
      this.shadow.scale.set(mix(this.shadow.scale.x, lying.shadow.wide / UNIT), mix(this.shadow.scale.y, lying.shadow.deep / UNIT));
    }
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
    const { x, up: high } = headOf(art, k), to = { x: s.about === true ? -x : x, up: high };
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
   * The skin's keyline round every figure but a `bare` one (none when the skin has none), and a figure's rim past the
   * light, lit to `lit`.
   */
  private drawOutline(art: PoseArt, lit: number, bare: boolean): void {
    if (this.tokens.keyline !== null && (!bare || this.keyline !== null)) {
      this.keyline ??= this.outline(this.tokens.keyline);
      this.keyline.visible = lit < 0.99 && !bare;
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
   * Null until the drawing has loaded: nothing is drawn on a stand-in, which is another drawing.
   */
  dress(): { readonly pose: PoseArt; readonly layer: Container } | null {
    const art = this.shown;
    if (art === null || art.status === "standin" || !this.body.visible) {
      if (this.over !== null) this.over.visible = false;
      return null;
    }
    this.over ??= this.fig.addChild(new Container());
    this.over.visible = true;
    this.over.pivot.set(art.feetX, art.bottom);
    this.over.scale.copyFrom(this.body.scale);
    this.over.tint = this.body.tint;
    const filters = this.body.filters ?? [];
    if ((this.over.filters ?? []).length !== filters.length || (this.over.filters ?? [])[0] !== filters[0]) this.over.filters = [...filters];
    return { pose: art, layer: this.over };
  }

  /**
   * The scenery's layer has the whole figure in it this frame (`Scenery.dress`): its own drawing is left out, however it
   * was drawn, and the line round it with it; `away`: its shadow too.
   */
  bare(away = false): void {
    if (away) this.floor.visible = false;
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
   * stood whole, a dark silhouette left on the floor as the ink drained away. One that lies is drawn without what struck it
   * (`Lies.cut`), which is a hole in the same mask. Regression (the look at the won fight, 2026-12-24): all of the drawing
   * above a line was left out, and the dog's paws ended flat at it.
   */
  private drawDrain(art: PoseArt, k: number, drain: number, cut: readonly number[] | undefined, side: 1 | -1): void {
    if (drain <= 0 && cut === undefined) {
      if (this.fig.mask != null) {
        this.fig.mask = null;
        this.root.removeChild(this.drainMask);
      }
      return;
    }
    const h = (art.bottom - art.top) * k;
    const keep = h * (1 - drain);
    // The hole is within it, however far past the drawing that reaches. Regression (a film, 2026-12-24): what struck him was
    // drawn up to the drawing's edge, and a sliver of its rim stayed in the air over him.
    const over = cut === undefined || drain > 0 ? 0 : art.height * k;
    this.drainMask.clear().rect(-art.width * k, -keep - over, art.width * k * 2, keep + over + 4).fill({ color: 0xffffff });
    // The hole goes with the drawing, however that is pressed as it lands.
    this.drainMask.scale.set(...(cut === undefined ? ([1, 1] as const) : ([this.body.scale.x / k, this.body.scale.y / k] as const)));
    if (cut !== undefined) this.drainMask.poly(cutOf(cut, side).flatMap(([x, y]) => [(x * art.width - art.feetX) * k, (y * art.height - art.bottom) * k])).cut();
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
    return { x: s.x, feetY: r.looks.leaps === "swerves" ? s.ground : r.feetY, chestY: s.y - h * 0.6, headY: s.y - h * 0.9, front, skin: (front - edge) * r.side > 0 ? edge + (s.x - edge) * IN_SKIN : front, width: w, height: h, side: r.side, tip: this.tip(s, r), laid: { x: s.x, y: s.y, turn: s.rotation, lean: s.skew, tall: s.sy * (s.tall ?? 1), bows: s.bows ?? 0 }, ...(art === null || k === 0 ? {} : { across: (y: number) => this.across(s, art, k, y) }) };
  }

  /** How far `art` reaches left and right at the height `y` on the stage as it is drawn this frame, its lean left out; null where nothing of it is. */
  private across(s: Sample, art: PoseArt, k: number, y: number): readonly [left: number, right: number] | null {
    const at = acrossAt(art, art.bottom - (s.y - y) / (k * s.sy));
    return at === null ? null : [s.x + (at[0] - art.feetX) * k * s.sx, s.x + (at[1] - art.feetX) * k * s.sx];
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
    const breath = s.body === null || s.drain > 0 ? 0 : (s.body.rise + s.body.nod) * (art.bottom - art.top);
    const at = this.off(s, art, k, (art.headLeft + art.headRight) / 2, art.top - breath);
    return { x: s.x + at.x, y: s.y + at.y };
  }

  /** Where the point (`x`, `y`) of the drawing stands from its feet, in px as drawn this frame, and the return with it. */
  private off(s: Sample, art: PoseArt, k: number, x: number, y: number): { readonly x: number; readonly y: number } {
    const back = this.returning(s, art, k);
    const lx = (x - art.feetX) * k * s.sx;
    const ly = (y - art.bottom) * k * s.sy * back.sy;
    // Pixi's transform with a skew on x: (lx, 0) turns by the rotation, (0, ly) by the rotation less the skew.
    const kx = -(s.skew + back.lean);
    return { x: back.dx + Math.cos(s.rotation) * lx - Math.sin(s.rotation - kx) * ly, y: Math.sin(s.rotation) * lx + Math.cos(s.rotation - kx) * ly };
  }

  /**
   * `s` moved in as far as its drawing would stand out past `edge`, the stage's edge behind it (director.ts `edgeBehind`;
   * null: nothing holds it, nor one the scenery takes past it, `Sample.past`): as it is drawn then, its lean, its turn and
   * its way back into its rest drawing with it. One whose rest drawing has its place out there stands out as far as that.
   * Regression (a player's look, 2026-12-23): the first foe of the line, struck 24 px from the page's edge, came back into
   * his rest drawing with his head where the struck one had it, up to 150 px out of the page.
   */
  inside(r: Rig, s: Sample, edge: number | null): Sample {
    const art = this.arts.get(s.pose) ?? this.idle;
    const idle = this.idle;
    const k = this.scaleOf(r);
    if (edge === null || s.past === true || art === null || idle === null || k === 0) return s;
    const end = (a: PoseArt) => (r.side === 1 ? { x: a.left, y: a.ends.left } : { x: a.right, y: a.ends.right });
    const [tail, head] = [end(art), { x: r.side === 1 ? art.headLeft : art.headRight, y: art.top }];
    const behind = Math.max(...[tail, head].map((p) => -r.side * this.off(s, art, k, p.x, p.y).x));
    const rests = (r.slot.final() - edge) * r.side - Math.abs(end(idle).x - idle.feetX) * k;
    const over = Math.min(EDGE_MARGIN, rests) - ((s.x - edge) * r.side - behind);
    return over <= 0 ? s : { ...s, x: s.x + r.side * over };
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

  /** Its stage goes, or the figure alone (`destroy`): nothing more is loaded for it. */
  leave(): void {
    this.destroyed = true;
    this.askNoMore();
  }

  destroy(): void {
    this.leave();
    this.floor.destroy({ children: true });
    this.root.destroy({ children: true });
  }
}
