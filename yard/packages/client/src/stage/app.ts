// The Pixi stage (SPEC §5.9): the background picture behind the whole screen,
// the lamp's pools and the shadows, Augie and the enemies, the rain where it
// rains, the shade the bottom band stands on, and the marks over the figures,
// on WebGL. It never draws text. The driver (driver.ts) keeps the stage's time
// and the director decides every beat; this file draws the director's rigs
// each frame.

import type { View } from "@yard/core";
import { Application, Container, Sprite, Texture, UPDATE_PRIORITY } from "pixi.js";
import { catalogRow } from "../shared/assets/resolve.ts";
import type { Clock } from "../shared/timeline/clock.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import type { Timeline } from "../shared/timeline/timeline.ts";
import { pixiColor, skin } from "../shared/theme/skin.ts";
import { ActorView } from "./actors.ts";
import type { DirectorEnv, Who } from "./director.ts";
import { StageDriver } from "./driver.ts";
import type { Spot } from "./effects.ts";
import { FxLayer, inkFill, paperFlash } from "./effects.ts";
import type { RowFigure } from "../shared/layout/encounter.ts";
import { rowFit } from "../shared/layout/encounter.ts";
import { fitPlate, loadPlate, shadeTexture } from "./plate.ts";
import { shadeStops } from "./shade.ts";
import { RainLayer } from "./rain.ts";
import { sample } from "./rig.ts";
import type { StageScene } from "./scene.ts";

export type StageDeps = {
  readonly clock: Clock;
  readonly timeline: Timeline;
  readonly env: Omit<DirectorEnv, "hasArt">;
};

export type StageProbe = {
  /** Stage time now. */
  readonly t: number;
  readonly lamp: Who | null;
  readonly figures: readonly {
    readonly who: Who;
    readonly id: string;
    readonly pose: string;
    readonly x: number;
    readonly y: number;
    readonly rotation: number;
    readonly ink: boolean;
    readonly flash: boolean;
    readonly drain: number;
    readonly pool: number;
    readonly leaving: boolean;
    /** The top of the figure's idle as drawn now (its head), on the canvas. */
    readonly top: number;
    /** The idle's head at rest in its slot (the alpha of its top 15%), on the canvas; null until it loads. */
    readonly head: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  }[];
  readonly fx: readonly string[];
  /** How long each of the last 120 frames took to lay out, in ms of real time. */
  readonly frameMs: readonly number[];
  /** How long each of the last 120 frames took to lay out and hand to the GPU (the whole tick, render included). */
  readonly tickMs: readonly number[];
  /** The background picture's key and where it is drawn on the canvas. */
  readonly plate: { readonly key: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  /** Whether the rain shows (the manifest says this background rains). */
  readonly raining: boolean;
  /** Where the near rain has scrolled to, or null with no rain: unchanged over time under reduced motion. */
  readonly rain: { readonly x: number; readonly y: number } | null;
};

export class StageApp {
  private readonly app: Application;
  private readonly deps: StageDeps;
  private readonly driver: StageDriver;
  private readonly plate = new Sprite();
  /** The Scene's own picture, for a case whose Scene is drawn (SPEC §10 `scene/<caseId>`): on the back wall under its plaque. */
  private readonly sceneArt = new Sprite();
  private readonly floor = new Container();
  private readonly figures = new Container();
  private readonly rain = new RainLayer();
  /** The shade the bottom band stands on: rising over the picture's foot, solid below its bottom edge. */
  private readonly shade = new Sprite();
  private readonly fx = new FxLayer();
  private readonly views = new Map<Who, ActorView>();
  private readonly flash = paperFlash();
  private readonly ink = inkFill();
  private readonly frameMs: number[] = [];
  private readonly tickMs: number[] = [];
  private tickStart = 0;
  private scene: StageScene | null = null;
  private plateKey = "";
  private plateStatus: "real" | "standin" | "drawn" = "drawn";
  private raining = false;
  private destroyed = false;

  private constructor(app: Application, deps: StageDeps) {
    this.app = app;
    this.deps = deps;
    this.driver = new StageDriver(deps.clock, deps.timeline, { ...deps.env, hasArt: (pose) => this.views.get("augie")?.hasArt(pose) === true });
    this.sceneArt.visible = false;
    this.sceneArt.anchor.set(1, 0);
    app.stage.addChild(this.plate, this.sceneArt, this.floor, this.figures, this.rain.root, this.shade, this.fx.root);
    app.ticker.add(() => (this.tickStart = performance.now()), undefined, UPDATE_PRIORITY.HIGH);
    app.ticker.add(() => this.frame());
    // After the application's own render (UPDATE_PRIORITY.LOW): the whole frame's cost on the main thread.
    app.ticker.add(
      () => {
        this.tickMs.push(performance.now() - this.tickStart);
        if (this.tickMs.length > 120) this.tickMs.shift();
      },
      undefined,
      UPDATE_PRIORITY.UTILITY,
    );
  }

  /** A stage on the canvas, or null when WebGL is missing or fails (the DOM fallback takes over). */
  static async create(canvas: HTMLCanvasElement, size: { readonly width: number; readonly height: number; readonly resolution: number }, deps: StageDeps): Promise<StageApp | null> {
    try {
      const app = new Application();
      await app.init({ canvas, width: size.width, height: size.height, resolution: size.resolution, autoDensity: false, backgroundAlpha: 0, antialias: true, preference: "webgl" });
      return new StageApp(app, deps);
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
    const plateKey = scene.plateKey;
    this.raining = scene.raining;
    if (plateKey !== this.plateKey) {
      this.plateKey = plateKey;
      void loadPlate(plateKey, scene.act).then((p) => {
        if (p === null || this.destroyed) return;
        this.plate.texture = p.texture;
        this.plateStatus = p.status;
        this.fitPlate();
      });
      this.sceneArt.visible = false;
      if (catalogRow(`scene/${scene.caseId}`) !== null)
        void loadPlate(`scene/${scene.caseId}`, scene.act).then((p) => {
          if (p === null || this.destroyed) return;
          this.sceneArt.texture = p.texture;
          this.sceneArt.visible = true;
          this.fitPlate();
        });
    }
    this.fitPlate();
    this.driver.place(scene);
  }

  private fitPlate(): void {
    const s = this.scene;
    if (s === null) return;
    const st = shadeStops(s);
    this.shade.texture = shadeTexture(st, s.height);
    this.shade.position.set(0, st.top);
    this.shade.setSize(s.width, s.height - st.top);
    const t = this.plate.texture;
    if (t === Texture.EMPTY || t.width === 0) return;
    const r = fitPlate({ w: t.width, h: t.height }, this.plateStatus, s.picture);
    this.plate.position.set(r.x, r.y);
    this.plate.setSize(r.w, r.h);
    const a = this.sceneArt.texture;
    if (this.sceneArt.visible && a.height > 0) {
      this.sceneArt.scale.set((s.picture.h * 0.3) / a.height);
      this.sceneArt.position.set(s.width - s.width * 0.02, s.picture.y + s.picture.h * 0.24);
    }
  }


  onCue(d: Delivered): void {
    this.driver.onCue(d);
  }

  // -------------------------------------------------------------------------

  private view(who: Who): ActorView {
    let v = this.views.get(who);
    if (v === undefined) {
      v = new ActorView();
      this.views.set(who, v);
      this.floor.addChild(v.floor);
      this.figures.addChild(v.root);
    }
    return v;
  }

  private frame(): void {
    const started = performance.now();
    this.draw();
    this.frameMs.push(performance.now() - started);
    if (this.frameMs.length > 120) this.frameMs.shift();
  }

  private draw(): void {
    const scene = this.scene;
    if (scene === null || this.destroyed) return;
    const t = this.driver.time.now();
    const now = this.deps.clock.now();
    const d = this.driver.director;
    d.prune(t);
    const presented: View = this.deps.timeline.view();
    const enc = presented.encounter;
    // The lamp's pool: the stage's pool token (light, as the plates draw it).
    const light = pixiColor(skin.stage.pool);
    const spots = new Map<Who, Spot>();
    const blocks = new Map<Who, number>();
    if (enc !== null) {
      blocks.set("augie", enc.block);
      for (const e of enc.enemies) blocks.set(e.uid, e.block);
    }
    for (const [who, v] of this.views) {
      if (d.rigs.has(who)) continue;
      v.destroy();
      this.views.delete(who);
    }
    const row: RowFigure[] = [];
    for (const r of d.rigs.values()) {
      const v = this.view(r.who);
      v.load(r.id, r.role, scene.act);
      const f = r.who === "augie" || r.leaveAt !== null ? null : v.rowFigure(r, t);
      if (f !== null) row.push(f);
    }
    // The enemies' row shrinks as one until no two neighbours overlap by more than a fifth of the narrower.
    const rowK = rowFit(row);
    for (const r of d.rigs.values()) {
      const v = this.view(r.who);
      v.rowK = rowK;
      const s = sample(r, t, { now, reduced: scene.reducedMotion, drunk: enc?.drunk ?? 0 });
      v.draw(r, s, { flash: this.flash, ink: this.ink }, light);
      spots.set(r.who, v.spot(s, r));
    }
    const p = scene.picture;
    const floorTop = scene.augie.feet.y - scene.unit * 0.03;
    this.rain.draw(this.raining, now, scene.reducedMotion, { w: scene.width, h: Math.min(scene.height, p.y + p.h) }, { x0: scene.width * 0.04, x1: scene.width * 0.96, y0: floorTop, y1: Math.min(scene.bandTop, p.y + p.h) - scene.unit * 0.02 }, scene.width / 1440);
    this.fx.draw(t, d.fx, spots, d.rigs, blocks, scene, scene.reducedMotion);
  }

  /** What the stage shows now, for the test hooks (`window.__yardStage` under ?hooks=1). */
  probe(): StageProbe {
    const t = this.driver.time.now();
    const now = this.deps.clock.now();
    const drunk = this.deps.timeline.view().encounter?.drunk ?? 0;
    const reduced = this.scene?.reducedMotion === true;
    const d = this.driver.director;
    return {
      t,
      lamp: d.lampHolder(),
      figures: [...d.rigs.values()].map((r) => {
        const s = sample(r, t, { now, reduced, drunk });
        const spot = this.views.get(r.who)?.spot(s, r);
        const head = this.views.get(r.who)?.head(r, r.slot.final()) ?? null;
        return { who: r.who, id: r.id, pose: s.pose, x: Math.round(s.x), y: Math.round(s.y), rotation: s.rotation, ink: s.ink, flash: s.flash, drain: s.drain, pool: s.pool, leaving: r.leaveAt !== null, top: Math.round(r.feetY - (spot?.height ?? 0)), head };
      }),
      fx: d.fx.filter((f) => t >= f.t0 && (f.kind === "iris" || t < f.t1)).map((f) => f.kind),
      frameMs: [...this.frameMs],
      tickMs: [...this.tickMs],
      plate: this.plate.texture === Texture.EMPTY ? null : { key: this.plateKey, x: Math.round(this.plate.x), y: Math.round(this.plate.y), w: Math.round(this.plate.width), h: Math.round(this.plate.height) },
      raining: this.raining,
      rain: this.rain.offset(),
    };
  }

  destroy(): void {
    this.destroyed = true;
    for (const v of this.views.values()) v.destroyed = true;
    this.rain.destroy();
    this.app.destroy(false, { children: true });
  }
}
