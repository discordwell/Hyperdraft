// The Pixi stage (SPEC §5.9): the background picture behind the whole screen,
// the lamp's pools and the shadows, Augie and the enemies, the rain where it
// rains, the shade the bottom band stands on, and the marks over the figures,
// on WebGL. It never draws text. The driver (driver.ts) keeps the stage's time
// and the director decides every beat; this file draws the director's rigs
// each frame.

import type { View } from "@yard/core";
import { Application, Container, Graphics, Sprite, Texture, UPDATE_PRIORITY } from "pixi.js";
import { catalogRow, occludersOf } from "../shared/assets/resolve.ts";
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
import { fitPlate, loadPlate, placePlate, shadeTexture } from "./plate.ts";
import { shadeStops } from "./shade.ts";
import { RainLayer } from "./rain.ts";
import { sample } from "./rig.ts";
import type { StageScene } from "./scene.ts";

export type StageDeps = {
  readonly clock: Clock;
  readonly timeline: Timeline;
  readonly env: Omit<DirectorEnv, "hasArt">;
  /** Told the enemies' row scale whenever it changes (stage/fit.ts), so the page stands its parts by the figures as drawn. */
  readonly onRowFit?: (k: number) => void;
};

export type StageProbe = {
  /** Stage time now. */
  readonly t: number;
  readonly lamp: Who | null;
  readonly figures: readonly {
    readonly who: Who;
    /** A fighter, a bystander, or a waiting figure (rule 184). */
    readonly kind: string;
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
    /** Its value (1 as painted), how much of it shows, and a waiting figure's rim (0 to 1). */
    readonly value: number;
    readonly alpha: number;
    readonly rim: number;
    /** The figure's box as drawn now, on the canvas; null until it loads. */
    readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
    /** The opening it is seen through and drawn clipped to (a way's, the cab's window), on the canvas, as drawn; or null. */
    readonly clip: readonly { readonly x: number; readonly y: number }[] | null;
    /** Where its face shows when it is seen from the chest up through an opening, on the canvas; else null. */
    readonly face: { readonly x: number; readonly y: number } | null;
    /** The top of the figure's idle as drawn now (its head), on the canvas. */
    readonly top: number;
    /** The idle's head at rest in its slot (the alpha of its top 15%), on the canvas; null until it loads. */
    readonly head: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  }[];
  readonly fx: readonly string[];
  /** Every mark the stage draws over the figures now, as boxes on the canvas: none at rest (screen look 1, defect 4). */
  readonly marks: readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[];
  /** How long each of the last 120 frames took to lay out, in ms of real time. */
  readonly frameMs: readonly number[];
  /** How long each of the last 120 frames took to lay out and hand to the GPU (the whole tick, render included). */
  readonly tickMs: readonly number[];
  /** The background picture's key, whether it is the reverse shot, and where it is drawn on the canvas. */
  readonly plate: { readonly key: string; readonly mirror: boolean; readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  /** How dark a cut has the stage now, 0 to 1 (ui-v2 section 9). */
  readonly dip: number;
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
  /** The cut's dip over the whole stage when a beat moves the picture (ui-v2 section 9). */
  private readonly dip = new Graphics();
  /**
   * The plate's foreground cut (the bed, the barrels, the desk; the manifest's `occluders`), drawn again over whoever
   * stands upstage of the fight line and under every fighter (ui-v2 D15): a copy of the plate masked to the cut.
   */
  private readonly occluder = new Sprite();
  private readonly occluderMask = new Graphics();
  private occluderKey = "";
  private readonly fx = new FxLayer();
  private readonly views = new Map<Who, ActorView>();
  private readonly flash = paperFlash();
  private readonly ink = inkFill();
  private readonly frameMs: number[] = [];
  private readonly tickMs: number[] = [];
  private tickStart = 0;
  private scene: StageScene | null = null;
  /** The picture on the canvas now, and the one being loaded to replace it. */
  private plateKey = "";
  private plateMirror = false;
  private plateLoading = "";
  private plateStatus: "real" | "standin" | "drawn" = "drawn";
  private raining = false;
  private destroyed = false;

  private constructor(app: Application, deps: StageDeps) {
    this.app = app;
    this.deps = deps;
    this.driver = new StageDriver(deps.clock, deps.timeline, { ...deps.env, hasArt: (pose) => this.views.get("augie")?.hasArt(pose) === true });
    this.sceneArt.visible = false;
    this.sceneArt.anchor.set(1, 0);
    // Figures further back are drawn first: a bystander upstage, Augie up the stairs behind the rats.
    this.figures.sortableChildren = true;
    this.dip.rect(0, 0, 1, 1).fill({ color: pixiColor(skin.stage.dip) });
    this.dip.visible = false;
    this.occluder.mask = this.occluderMask;
    this.occluder.visible = false;
    this.figures.addChild(this.occluder, this.occluderMask);
    app.stage.addChild(this.plate, this.sceneArt, this.floor, this.figures, this.rain.root, this.shade, this.fx.root, this.dip);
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
    const caseChanged = this.scene?.caseId !== scene.caseId;
    this.scene = scene;
    this.raining = scene.raining;
    // Fetched now, shown when the cut swaps it in (showPlate).
    void loadPlate(scene.plateKey, scene.act);
    if (caseChanged) {
      this.sceneArt.visible = false;
      if (catalogRow(`scene/${scene.caseId}`) !== null)
        void loadPlate(`scene/${scene.caseId}`, scene.act).then((p) => {
          if (p === null || this.destroyed) return;
          this.sceneArt.texture = p.texture;
          this.sceneArt.visible = true;
          this.fitPlate();
        });
    }
    this.driver.place(scene);
    this.showPlate(this.driver.time.now());
    this.fitPlate();
  }

  /**
   * The picture the stage shows at `t`: the scene's, except before a cut's swap, when it is still the one before (the
   * owner, 2026-12-04, BRIEF 5.4: "often this might mean changing the background"; ui-v2 section 9's cut).
   */
  private showPlate(t: number): void {
    const s = this.scene;
    if (s === null || this.driver.director.beforeSwap(t)) return;
    const want = `${s.plateKey}|${s.mirror}`;
    if (want === `${this.plateKey}|${this.plateMirror}` || want === this.plateLoading) return;
    this.plateLoading = want;
    void loadPlate(s.plateKey, s.act).then((p) => {
      if (p === null || this.destroyed || this.plateLoading !== want) return;
      this.plateLoading = "";
      this.plate.texture = p.texture;
      this.plateStatus = p.status;
      this.plateKey = s.plateKey;
      this.plateMirror = s.mirror;
      this.fitPlate();
    });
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
    // The reverse shot: the same plate flipped left to right, read as the camera turning round (encounter v2 2.6).
    placePlate(this.plate, r, this.plateMirror);
    this.fitOccluder(r);
    const a = this.sceneArt.texture;
    if (this.sceneArt.visible && a.height > 0) {
      this.sceneArt.scale.set((s.picture.h * 0.3) / a.height);
      this.sceneArt.position.set(s.width - s.width * 0.02, s.picture.y + s.picture.h * 0.24);
    }
  }


  /** The plate's occluders over the upstage figures, flipped with the plate; none when the manifest cuts none. */
  private fitOccluder(r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }): void {
    const s = this.scene;
    const polys = occludersOf(this.plateKey);
    this.occluder.visible = polys.length > 0 && s !== null;
    if (!this.occluder.visible || s === null) return;
    this.occluder.texture = this.plate.texture;
    this.occluder.scale.copyFrom(this.plate.scale);
    this.occluder.position.copyFrom(this.plate.position);
    // Just behind the fight line: bystanders and waiting figures stand behind it, every fighter in front.
    this.occluder.zIndex = s.floor - 0.5;
    const key = `${this.plateKey}|${this.plateMirror}|${r.x},${r.y},${r.w},${r.h}`;
    if (key === this.occluderKey) return;
    this.occluderKey = key;
    this.occluderMask.clear();
    for (const poly of polys) this.occluderMask.poly(poly.flatMap(([x, y]) => [r.x + (this.plateMirror ? 1 - x : x) * r.w, r.y + y * r.h])).fill({ color: 0xffffff });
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
    for (const [who, v] of this.views) {
      if (d.rigs.has(who)) continue;
      v.destroy();
      this.views.delete(who);
    }
    this.showPlate(t);
    const row: RowFigure[] = [];
    for (const r of d.rigs.values()) {
      const v = this.view(r.who);
      v.load(r.id, r.role, scene.act);
      const f = r.who === "augie" || r.kind !== "fighter" || r.leaveAt !== null ? null : v.rowFigure(r, t);
      if (f !== null) row.push(f);
    }
    // The enemies' row shrinks as one until no two neighbours overlap by more than a fifth of the narrower.
    const rowK = rowFit(row);
    this.deps.onRowFit?.(rowK);
    for (const r of d.rigs.values()) {
      const v = this.view(r.who);
      v.rowK = rowK;
      const s = sample(r, t, { now, reduced: scene.reducedMotion, drunk: enc?.drunk ?? 0, scale: scene.width / 1440 });
      v.draw(r, s, { flash: this.flash, ink: this.ink }, light);
      // A figure seen through an opening stands behind the room: behind the plate's cut foreground and every fighter.
      v.root.zIndex = r.clip === null ? s.ground : Math.min(s.ground, scene.floor - 1);
      spots.set(r.who, v.spot(s, r));
    }
    const dip = d.dipAt(t);
    this.dip.visible = dip > 0;
    if (this.dip.visible) {
      this.dip.alpha = dip;
      this.dip.setSize(scene.width, scene.height);
    }
    const p = scene.picture;
    const floorTop = scene.augie.feet.y - scene.unit * 0.03;
    this.rain.draw(this.raining, now, scene.reducedMotion, { w: scene.width, h: Math.min(scene.height, p.y + p.h) }, { x0: scene.width * 0.04, x1: scene.width * 0.96, y0: floorTop, y1: Math.min(scene.bandTop, p.y + p.h) - scene.unit * 0.02 }, scene.width / 1440);
    this.fx.draw(t, d.fx, spots, scene, scene.reducedMotion);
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
        const view = this.views.get(r.who);
        const spot = view?.spot(s, r);
        const head = view?.head(r, r.slot.final()) ?? null;
        const box = view?.box(s, r) ?? null;
        return { who: r.who, kind: r.kind, id: r.id, pose: s.pose, x: Math.round(s.x), y: Math.round(s.y), rotation: s.rotation, ink: s.ink, flash: s.flash, drain: s.drain, pool: s.pool, leaving: r.leaveAt !== null, value: s.value, alpha: s.alpha, rim: s.rim, box, clip: view?.clipped() === true ? r.clip : null, face: r.face, top: Math.round(r.feetY - (spot?.height ?? 0)), head };
      }),
      fx: d.fx.filter((f) => t >= f.t0 && (f.kind === "iris" || t < f.t1)).map((f) => f.kind),
      marks: this.fx.marks(),
      frameMs: [...this.frameMs],
      tickMs: [...this.tickMs],
      plate: this.plate.texture === Texture.EMPTY ? null : this.plateDrawn(),
      dip: d.dipAt(t),
      raining: this.raining,
      rain: this.rain.offset(),
    };
  }

  /** The plate as drawn: its bounds on the canvas, and whether it is flipped (read off the sprite, not intended). */
  private plateDrawn(): NonNullable<StageProbe["plate"]> {
    const b = this.plate.getBounds();
    return { key: this.plateKey, mirror: this.plate.scale.x < 0, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
  }

  destroy(): void {
    this.destroyed = true;
    for (const v of this.views.values()) v.destroyed = true;
    this.rain.destroy();
    this.app.destroy(false, { children: true });
  }
}
