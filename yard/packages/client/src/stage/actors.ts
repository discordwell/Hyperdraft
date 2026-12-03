// One figure on the stage in Pixi (SPEC §5.9, §10): its pose sprites, the ink
// shadow under its feet and the lamp's pool around them. It draws whatever a
// rig sample says and decides nothing.
//
// Every pose comes through the asset catalog. A texture's alpha bounds are
// measured once at load: the feet go on the baseline at the middle of the
// bottom rows, so a lunging pose with an arm out does not slide its body
// back, and one scale per character comes from its idle pose (packet A).

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { catalogRow, resolveAsset } from "../shared/assets/resolve.ts";
import { AUGIE_POSES, BOSS_POSES, ENEMY_POSES } from "../shared/assets/catalog.ts";
import { pixiColor, skin } from "../shared/theme/skin-a.ts";
import type { Rig } from "./director.ts";
import type { Spot } from "./effects.ts";
import type { Sample } from "./rig.ts";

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
  readonly width: number;
  readonly height: number;
  readonly mirror: boolean;
  readonly poseScale: number;
  readonly status: "real" | "standin" | "drawn";
};

const cache = new Map<string, Promise<PoseArt | null>>();

/** An image as a canvas: a code drawing (an SVG data URL) is rasterized at 3 times its size so its alpha survives the upload to WebGL. */
export function raster(url: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const k = url.startsWith("data:image/svg") ? 3 : 1;
      const c = document.createElement("canvas");
      c.width = Math.max(1, (img.naturalWidth || 100) * k);
      c.height = Math.max(1, (img.naturalHeight || 200) * k);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      resolve(c);
    };
    img.onerror = () => reject(new Error(`failed to load ${url.startsWith("data:") ? "a drawing" : url}`));
    img.src = url;
  });
}

/** The alpha box and the feet's middle, read from a copy at most 256 px on its long side. */
function measure(c: HTMLCanvasElement): Omit<PoseArt, "texture" | "mirror" | "poseScale" | "status"> {
  const w = c.width;
  const h = c.height;
  const s = Math.min(1, 256 / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * s));
  const ch = Math.max(1, Math.round(h * s));
  const small = document.createElement("canvas");
  small.width = cw;
  small.height = ch;
  const g = small.getContext("2d", { willReadFrequently: true });
  const whole = { top: 0, bottom: h, left: 0, right: w, feetX: w / 2, width: w, height: h };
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
  return { top: top / s, bottom: (bottom + 1) / s, left: left / s, right: (right + 1) / s, feetX: feet / s, width: w, height: h };
}

/** A pose's art for a figure, through the catalog: real art, then the stand-in, then the code drawing. */
export function loadPose(id: string, pose: string, act: number): Promise<PoseArt | null> {
  const key = catalogRow(`char/${id}/${pose}`) !== null ? `char/${id}/${pose}` : `char/${id}/idle`;
  const cacheKey = `${key}@${act}`;
  let p = cache.get(cacheKey);
  if (p === undefined) {
    const r = resolveAsset(key, act);
    p =
      r === null || r.url === null
        ? Promise.resolve(null)
        : raster(r.url)
            .then((c) => ({ ...measure(c), texture: Texture.from(c), mirror: r.mirror, poseScale: r.row.poseScale, status: r.status }))
            .catch(() => null);
    cache.set(cacheKey, p);
  }
  return p;
}

/**
 * A figure's idle height as a share of the scene's person height (SPEC §5.2: a
 * person at most 190 px at 1440, a rat about 100), so a goon stands a little
 * under a bruiser and a rat is a rat, whatever box its art comes in.
 */
const ROLE_HEIGHT: Readonly<Record<string, number>> = {
  swarm: 0.52,
  nuisance: 0.88,
  minion: 0.92,
  skirmisher: 0.9,
  caller: 0.9,
  support: 0.92,
  rival: 0.95,
  bruiser: 1,
  elite: 1,
  boss: 1,
  summon: 1,
};

export function roleHeight(role: string): number {
  return ROLE_HEIGHT[role] ?? 1;
}

export function posesOf(id: string, role: string): readonly string[] {
  if (id === "augie") return AUGIE_POSES;
  return role === "boss" ? BOSS_POSES : ENEMY_POSES;
}

const INK = pixiColor(skin.color.ink);
/** Floor ellipses are drawn this big and scaled down, so their edges stay smooth (a unit ellipse is tessellated as a polygon). */
const UNIT = 200;

export class ActorView {
  readonly root = new Container();
  readonly body = new Sprite();
  /** On the floor layer, under every figure: the lamp's pool, then the ink shadow. */
  readonly floor = new Container();
  private readonly pool = new Graphics();
  private readonly shadow = new Graphics();
  private readonly drainMask = new Graphics();
  private readonly arts = new Map<string, PoseArt>();
  private idle: PoseArt | null = null;
  private shown: PoseArt | null = null;
  private filter: "none" | "flash" | "ink" = "none";
  private poolColor = -1;
  id = "";
  act = 1;
  private loading = "";
  destroyed = false;

  constructor() {
    this.root.addChild(this.body);
    this.floor.addChild(this.pool, this.shadow);
    this.shadow.ellipse(0, 0, UNIT, UNIT).fill({ color: INK });
    this.body.visible = false;
  }

  /** Loads every pose of the figure once, so a swap mid-move never waits. */
  load(id: string, role: string, act: number): void {
    const want = `${id}@${act}`;
    if (this.loading === want) return;
    this.loading = want;
    this.id = id;
    this.act = act;
    this.arts.clear();
    this.idle = null;
    for (const pose of posesOf(id, role)) {
      void loadPose(id, pose, act).then((art) => {
        if (art === null || this.destroyed || this.loading !== want) return;
        this.arts.set(pose, art);
        if (pose === "idle") this.idle = art;
      });
    }
  }

  /** Whether the pose has its own art (not a stand-in or a drawing). */
  hasArt(pose: string): boolean {
    return this.arts.get(pose)?.status === "real";
  }

  /** The figure's pixels per texture pixel: its idle pose made its role's height, shrunk only to fit its slot (SPEC §5.5). */
  private scaleOf(r: Rig, fit: number): number {
    const idle = this.idle;
    if (idle === null) return 0;
    let k = (r.height * roleHeight(r.role)) / Math.max(1, idle.bottom - idle.top);
    if (r.who !== "augie") k = Math.min(k, (fit * 0.92) / Math.max(1, idle.right - idle.left));
    return k;
  }

  draw(r: Rig, s: Sample, filters: { readonly flash: unknown; readonly ink: unknown }, poolColor: number): void {
    const art = this.arts.get(s.pose) ?? this.idle;
    const k = this.scaleOf(r, s.fit);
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
    this.floor.visible = true;
    const flip = (art.mirror ? -1 : 1) * (s.turned ? -1 : 1);
    const ks = k * art.poseScale;
    this.root.position.set(s.x, s.y);
    this.root.rotation = s.rotation;
    this.body.scale.set(ks * s.sx * flip, ks * s.sy);
    const want = s.flash ? "flash" : s.ink ? "ink" : "none";
    if (want !== this.filter) {
      this.filter = want;
      this.body.filters = want === "none" ? [] : [(want === "flash" ? filters.flash : filters.ink) as never];
    }
    this.drawDrain(art, ks, s.drain);
    // The floor: overhead light puts the shadow straight under the feet; it stays on the floor when the figure lifts.
    const idle = this.idle ?? art;
    const w = Math.max(18, (idle.right - idle.left) * k);
    const shadowW = w * 0.42 * (1 - s.drain * 0.6);
    this.shadow.position.set(s.x, r.feetY);
    this.shadow.scale.set(shadowW / UNIT, Math.max(3, shadowW * 0.12) / UNIT);
    if (poolColor !== this.poolColor) {
      this.poolColor = poolColor;
      this.pool.clear().ellipse(0, 0, UNIT, UNIT).fill({ color: poolColor });
    }
    this.pool.visible = s.pool > 0.01;
    if (this.pool.visible) {
      // At rest a figure's pool reaches past its shadow; the lamp widens it.
      const pw = shadowW * (1 + 1.25 * s.pool);
      this.pool.position.set(s.x, r.feetY);
      // Deep enough that the half behind the feet shows above the plates that cover the floor in front.
      this.pool.scale.set(pw / UNIT, Math.max(6, pw * 0.22) / UNIT);
    }
  }

  /** A killed figure drains into the floor from the top: a mask over the part still standing. */
  private drawDrain(art: PoseArt, ks: number, drain: number): void {
    if (drain <= 0) {
      if (this.body.mask !== null) {
        this.body.mask = null;
        this.root.removeChild(this.drainMask);
      }
      return;
    }
    const h = (art.bottom - art.top) * ks;
    const keep = h * (1 - drain);
    this.drainMask.clear().rect(-art.width * ks, -keep, art.width * ks * 2, keep + 4).fill({ color: INK });
    if (this.body.mask === null) {
      this.root.addChild(this.drainMask);
      this.body.mask = this.drainMask;
    }
  }

  /** Where the figure stands this frame, for the marks drawn over it. */
  spot(s: Sample, r: Rig): Spot {
    const idle = this.idle;
    const k = this.scaleOf(r, s.fit);
    const h = idle === null || k === 0 ? r.height : (idle.bottom - idle.top) * k;
    const w = idle === null || k === 0 ? r.height * 0.4 : (idle.right - idle.left) * k;
    return { x: s.x, feetY: r.feetY, chestY: s.y - h * 0.6, headY: s.y - h * 0.9, front: s.x + r.side * w * 0.5, width: w, height: h, side: r.side };
  }

  destroy(): void {
    this.destroyed = true;
    this.floor.destroy({ children: true });
    this.root.destroy({ children: true });
  }
}
