// The Pixi stage (SPEC §5.9): the plate, Augie and the enemies, hit flashes,
// lunges and knockback, on WebGL. It never draws text. Poses swap hard; every
// motion is a transform read from the client's clock, so a frozen clock
// freezes the stage for a screenshot (SPEC §14.2 `clock`).

import { Application, Container, Sprite, Texture } from "pixi.js";
import type { Clock } from "../shared/timeline/clock.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import { runBlockCue, runEventCue } from "../shared/timeline/cue.ts";
import type { Measured } from "../shared/assets/resolve.ts";
import { catalogRow, measureImage, resolveAsset } from "../shared/assets/resolve.ts";
import { skin } from "../shared/theme/skin-a.ts";
import { FlashBudget, paperFlash } from "./effects.ts";
import { breath, easeBack, shake } from "./rig.ts";
import type { StageScene } from "./scene.ts";
import { stageBlockCues, stageEventCues } from "./cues.ts";

type Who = "augie" | number;

type Loaded = { readonly texture: Texture; readonly m: Measured; readonly mirror: boolean; readonly poseScale: number };

type Actor = {
  readonly who: Who;
  id: string;
  readonly sprite: Sprite;
  pose: string;
  feetX: number;
  feetY: number;
  height: number;
  /** The character's scale constant, from its idle pose (SPEC §10). */
  k: number | null;
  phase: number;
  hitAt: number;
  flashUntil: number;
  lungeAt: number;
  arriveAt: number;
  leaveAt: number;
  facing: 1 | -1;
  poseScale: number;
  mirrored: boolean;
};

const textures = new Map<string, Promise<Loaded | null>>();

/** An image as a texture source. A code drawing (an SVG data URL) is rasterized on a 2D canvas first, at 3 times its size, so its alpha survives the upload to WebGL. */
function loadSource(url: string): Promise<HTMLImageElement | HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (!url.startsWith("data:image/svg")) return resolve(img);
      const k = 3;
      const c = document.createElement("canvas");
      c.width = Math.max(1, (img.naturalWidth || 100) * k);
      c.height = Math.max(1, (img.naturalHeight || 100) * k);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      resolve(c);
    };
    img.onerror = () => reject(new Error(url));
    img.src = url;
  });
}

function load(key: string, act: number): Promise<Loaded | null> {
  const cacheKey = `${key}@${act}`;
  let p = textures.get(cacheKey);
  if (p === undefined) {
    const r = resolveAsset(key, act);
    p =
      r === null || r.url === null
        ? Promise.resolve(null)
        : Promise.all([loadSource(r.url), measureImage(r.url)])
            .then(([src, m]) => {
              // measureImage reads natural pixels; a rasterized drawing is k times larger.
              const k = src instanceof HTMLCanvasElement ? src.width / m.width : 1;
              const scaled = { width: m.width * k, height: m.height * k, top: m.top * k, bottom: m.bottom * k, left: m.left * k, right: m.right * k };
              return { texture: Texture.from(src), m: scaled, mirror: r.mirror, poseScale: r.row.poseScale };
            })
            .catch(() => null);
    textures.set(cacheKey, p);
  }
  return p;
}

export class StageApp {
  private readonly app: Application;
  private readonly clock: Clock;
  private readonly plate = new Sprite();
  private readonly world = new Container();
  private readonly actors = new Map<Who, Actor>();
  private readonly flash = paperFlash();
  private readonly budget = new FlashBudget();
  private scene: StageScene | null = null;
  private plateKey = "";
  private destroyed = false;

  private constructor(app: Application, clock: Clock) {
    this.app = app;
    this.clock = clock;
    app.stage.addChild(this.plate, this.world);
    app.ticker.add(() => this.frame());
  }

  /** A stage on the canvas, or null when WebGL is missing or fails (the DOM fallback takes over). */
  static async create(canvas: HTMLCanvasElement, size: { readonly width: number; readonly height: number; readonly resolution: number }, clock: Clock): Promise<StageApp | null> {
    try {
      const app = new Application();
      await app.init({ canvas, width: size.width, height: size.height, resolution: size.resolution, autoDensity: false, backgroundAlpha: 0, antialias: true, preference: "webgl" });
      return new StageApp(app, clock);
    } catch {
      return null;
    }
  }

  resize(width: number, height: number, resolution: number): void {
    this.app.renderer.resolution = resolution;
    this.app.renderer.resize(width, height);
  }

  update(scene: StageScene): void {
    this.scene = scene;
    const plateKey = catalogRow(`bg/case/${scene.caseId}`) !== null ? `bg/case/${scene.caseId}` : `bg/act/${scene.act}`;
    if (plateKey !== this.plateKey) {
      this.plateKey = plateKey;
      void load(plateKey, scene.act).then((l) => {
        if (l === null || this.destroyed) return;
        this.plate.texture = l.texture;
        this.fitPlate();
      });
    }
    this.fitPlate();
    this.place("augie", "augie", "bruiser", scene.augie.feet.x, scene.augie.feet.y, scene.augie.height, 1);
    const live = new Set<Who>(["augie"]);
    for (const e of scene.enemies) {
      live.add(e.uid);
      this.place(e.uid, e.id, e.role, e.feet.x, e.feet.y, e.role === "swarm" ? e.height * 0.5 : e.height, -1);
    }
    for (const [who, a] of this.actors) {
      if (live.has(who) || a.leaveAt > 0) continue;
      this.world.removeChild(a.sprite);
      this.actors.delete(who);
    }
  }

  private fitPlate(): void {
    const s = this.scene;
    const t = this.plate.texture;
    if (s === null || t === Texture.EMPTY || t.width === 0) return;
    const k = Math.max(s.width / t.width, s.height / t.height);
    this.plate.scale.set(k);
    this.plate.position.set((s.width - t.width * k) / 2, (s.height - t.height * k) / 2);
  }

  private place(who: Who, id: string, role: string, x: number, y: number, height: number, facing: 1 | -1): void {
    let a = this.actors.get(who);
    if (a === undefined) {
      const sprite = new Sprite();
      this.world.addChild(sprite);
      a = { who, id, sprite, pose: "", feetX: x, feetY: y, height, k: null, phase: (typeof who === "number" ? who : 0) * 977, hitAt: -1e9, flashUntil: -1e9, lungeAt: -1e9, arriveAt: -1e9, leaveAt: 0, facing, poseScale: 1, mirrored: false };
      this.actors.set(who, a);
      this.setPose(a, "idle");
    }
    a.id = id;
    a.feetX = x;
    a.feetY = y;
    a.height = height;
    void role;
  }

  private setPose(a: Actor, pose: string): void {
    if (a.pose === pose) return;
    a.pose = pose;
    const act = this.scene?.act ?? 1;
    const key = catalogRow(`char/${a.id}/${pose}`) !== null ? `char/${a.id}/${pose}` : `char/${a.id}/idle`;
    void Promise.all([load(key, act), a.k === null ? load(`char/${a.id}/idle`, act) : Promise.resolve(null)]).then(([l, idle]) => {
      if (l === null || this.destroyed || a.pose !== pose) return;
      if (a.k === null) {
        const base = idle ?? l;
        a.k = 1 / Math.max(1, base.m.bottom - base.m.top);
      }
      a.sprite.texture = l.texture;
      a.sprite.anchor.set((l.m.left + l.m.right) / 2 / l.m.width, l.m.bottom / l.m.height);
      a.poseScale = l.poseScale;
      a.mirrored = l.mirror;
    });
  }

  // -------------------------------------------------------------------------
  // Cues

  onCue(d: Delivered): void {
    if (d.snap) return;
    runEventCue(stageEventCues, d)?.(this);
    runBlockCue(stageBlockCues, d)?.(this);
  }

  pose(who: Who, pose: string): void {
    const a = this.actors.get(who);
    if (a !== undefined) this.setPose(a, pose);
  }

  playPose(cardUid: number, _at: number): void {
    const a = this.actors.get("augie");
    if (a === undefined || this.scene === null) return;
    this.setPose(a, this.scene.poseOfPlay(cardUid));
  }

  hit(who: Who, hurt: boolean, _at: number): void {
    const a = this.actors.get(who);
    if (a === undefined) return;
    const now = this.clock.now();
    a.hitAt = now;
    if (this.scene?.reducedMotion !== true && this.budget.take(now)) a.flashUntil = now + 48;
    if (hurt && who === "augie") this.setPose(a, "hurt");
    else if (hurt) this.setPose(a, "hit");
  }

  lunge(uid: number, _at: number): void {
    const a = this.actors.get(uid);
    if (a === undefined) return;
    a.lungeAt = this.clock.now();
    this.setPose(a, "attack");
  }

  arrive(uid: number, _at: number): void {
    const a = this.actors.get(uid);
    if (a !== undefined) a.arriveAt = this.clock.now();
  }

  defeat(uid: number, _how: "killed" | "fled", _at: number): void {
    const a = this.actors.get(uid);
    if (a !== undefined) a.leaveAt = this.clock.now();
  }

  // -------------------------------------------------------------------------

  private frame(): void {
    const now = this.clock.now();
    const reduced = this.scene?.reducedMotion === true;
    for (const a of this.actors.values()) {
      const s = a.sprite;
      const k = (a.k ?? 0) * a.height * a.poseScale;
      const flip = a.mirrored ? -1 : 1;
      const m = skin.motion;
      const dx = reduced ? 0 : -a.facing * easeBack(now, a.hitAt, m.knockbackEase, m.knockback) + shake(now, a.hitAt, 160, m.shake) + a.facing * easeBack(now, a.lungeAt, 270, 24);
      const enter = reduced ? 0 : easeBack(now, a.arriveAt, 350, 300);
      s.x = a.feetX + dx + enter;
      s.y = a.feetY;
      s.scale.set(k * flip, k * (reduced ? 1 : breath(now, a.phase)));
      s.filters = now < a.flashUntil ? [this.flash] : [];
      if (a.leaveAt > 0) {
        const t = (now - a.leaveAt) / 400;
        s.alpha = Math.max(0, 1 - t);
        if (t >= 1) {
          this.world.removeChild(s);
          this.actors.delete(a.who);
        }
      }
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.app.destroy(false, { children: true });
  }
}
