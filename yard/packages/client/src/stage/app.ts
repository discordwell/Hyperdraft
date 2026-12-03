// The Pixi stage (SPEC §5.9): the plate, the lamp's pools and the shadows,
// Augie and the enemies, and the marks over them, on WebGL. It never draws
// text. The driver (driver.ts) keeps the stage's time and the director decides
// every beat; this file draws the director's rigs each frame.

import type { View } from "@yard/core";
import { Application, Container, Sprite, Texture } from "pixi.js";
import { catalogRow } from "../shared/assets/resolve.ts";
import type { Clock } from "../shared/timeline/clock.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import type { Timeline } from "../shared/timeline/timeline.ts";
import { pixiColor, skin } from "../shared/theme/skin-a.ts";
import { ActorView } from "./actors.ts";
import type { DirectorEnv, Who } from "./director.ts";
import { StageDriver } from "./driver.ts";
import type { Spot } from "./effects.ts";
import { FxLayer, inkFill, paperFlash } from "./effects.ts";
import { loadPlate } from "./plate.ts";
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
  }[];
  readonly fx: readonly string[];
  /** How long each of the last 120 frames took to lay out, in ms of real time. */
  readonly frameMs: readonly number[];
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
  private readonly fx = new FxLayer();
  private readonly views = new Map<Who, ActorView>();
  private readonly flash = paperFlash();
  private readonly ink = inkFill();
  private readonly frameMs: number[] = [];
  private scene: StageScene | null = null;
  private plateKey = "";
  private destroyed = false;

  private constructor(app: Application, deps: StageDeps) {
    this.app = app;
    this.deps = deps;
    this.driver = new StageDriver(deps.clock, deps.timeline, { ...deps.env, hasArt: (pose) => this.views.get("augie")?.hasArt(pose) === true });
    this.sceneArt.visible = false;
    this.sceneArt.anchor.set(1, 0);
    app.stage.addChild(this.plate, this.sceneArt, this.floor, this.figures, this.fx.root);
    app.ticker.add(() => this.frame());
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
    const plateKey = catalogRow(`bg/case/${scene.caseId}`) !== null ? `bg/case/${scene.caseId}` : `bg/act/${scene.act}`;
    if (plateKey !== this.plateKey) {
      this.plateKey = plateKey;
      void loadPlate(plateKey, scene.act).then((t) => {
        if (t === null || this.destroyed) return;
        this.plate.texture = t;
        this.fitPlate();
      });
      this.sceneArt.visible = false;
      if (catalogRow(`scene/${scene.caseId}`) !== null)
        void loadPlate(`scene/${scene.caseId}`, scene.act).then((t) => {
          if (t === null || this.destroyed) return;
          this.sceneArt.texture = t;
          this.sceneArt.visible = true;
          this.fitPlate();
        });
    }
    this.fitPlate();
    this.driver.place(scene);
  }

  private fitPlate(): void {
    const s = this.scene;
    const t = this.plate.texture;
    if (s === null || t === Texture.EMPTY || t.width === 0) return;
    const k = Math.max(s.width / t.width, s.height / t.height);
    this.plate.scale.set(k);
    this.plate.position.set((s.width - t.width * k) / 2, (s.height - t.height * k) / 2);
    const a = this.sceneArt.texture;
    if (this.sceneArt.visible && a.height > 0) {
      this.sceneArt.scale.set((s.height * 0.38) / a.height);
      this.sceneArt.position.set(s.width - s.width * 0.02, s.height * 0.2);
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
    // The lamp's pool is paper: light, as the plates draw it.
    const light = pixiColor(skin.color.paper);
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
    for (const r of d.rigs.values()) {
      const v = this.view(r.who);
      v.load(r.id, r.role, scene.act);
      const s = sample(r, t, { now, reduced: scene.reducedMotion, drunk: enc?.drunk ?? 0 });
      v.draw(r, s, { flash: this.flash, ink: this.ink }, light);
      spots.set(r.who, v.spot(s, r));
    }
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
        return { who: r.who, id: r.id, pose: s.pose, x: Math.round(s.x), y: Math.round(s.y), rotation: s.rotation, ink: s.ink, flash: s.flash, drain: s.drain, pool: s.pool, leaving: r.leaveAt !== null };
      }),
      fx: d.fx.filter((f) => t >= f.t0 && (f.kind === "iris" || t < f.t1)).map((f) => f.kind),
      frameMs: [...this.frameMs],
    };
  }

  destroy(): void {
    this.destroyed = true;
    for (const v of this.views.values()) v.destroyed = true;
    this.app.destroy(false, { children: true });
  }
}
