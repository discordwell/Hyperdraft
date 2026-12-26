// The Pixi stage (SPEC §5.9): the background picture behind the whole screen,
// the lamp's pools and the shadows, Augie and the enemies, the rain where it
// rains, the shade the bottom band stands on, and the marks over the figures,
// on WebGL. It never draws text. The driver (driver.ts) keeps the stage's time
// and the director decides every beat; this file draws the director's rigs.
//
// It renders only when the picture changes (the graphics loop, 2026-12-05: an
// open fight screen redrew 60 times a second, 10 cores of software GL in the
// test browser and a fifth of a core in Chrome): on the client's clock while
// the director moves something, the rain falls, or an idle (a breath, a sway)
// has moved a quarter pixel; once when a scene, a cue, a size or an image
// lands; and never while the clock is held. A frozen page (`?frozen=1`, the
// graphics loop's photographs) holds every idle and the rain at rest.

import type { View } from "@yard/core";
import type { Object3D } from "three";
import { Application, Container, Graphics, ImageSource, Sprite, Texture } from "pixi.js";
// Of what the library's renderer would load by itself a stage uses the filters alone: nothing on it is pressed or read out.
import "pixi.js/filters";
import { catalogRow, occludersOf } from "../shared/assets/resolve.ts";
import type { Clock } from "../shared/timeline/clock.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import type { Timeline } from "../shared/timeline/timeline.ts";
import { pixiColor, skin } from "../shared/theme/skin.ts";
import type { Stance } from "./actors.ts";
import { ActorView, LOW, depthOf, inRow, paintingFile, poseShape } from "./actors.ts";
import { repaintedFrom, type DirectorEnv, type Rig, type Who } from "./director.ts";
import { StageDriver } from "./driver.ts";
import type { Spot } from "./effects.ts";
import { FxLayer, litAt, inkFill, paperFlash } from "./effects.ts";
import type { RowFigure } from "../shared/layout/encounter.ts";
import type { Form } from "../shared/layout/screens.ts";
import { ON_THE_FLOOR } from "../shared/layout/figures.ts";
import { rowFit } from "../shared/layout/encounter.ts";
import { fitPlate, loadPlate, placePlate, plateHere, shadeTexture } from "./plate.ts";
import { tinyOf } from "../shared/assets/tiny.ts";
import { LookLayer } from "./look-layer.ts";
import { RoomBlowLayer } from "./room-blow-layer.ts";
import { shadeStops } from "./shade.ts";
import { RainLayer } from "./rain.ts";
import type { MotionLevel } from "./rig.ts";
import { sample } from "./rig.ts";
import { street } from "./cinema.ts";
import { unmade } from "./unmade.ts";
import { unavailable } from "../../../shell/src/cinema/available.ts";
import type { Shown } from "./standing.ts";
import { Foreground, inkOf, Standing, standsAt } from "./standing.ts";
import { ahead } from "../shared/assets/ahead.ts";
import { loadRelief } from "./relief.ts";
import { bodyState, isMade, loadBody, loadFolds } from "./body.ts";
import { keepsShape } from "./noir-cast.ts";
import { SHADE } from "./figure-shade.ts";
import { listening, mannerOf } from "./manner.ts";
import type { Chest, Foot, Walks, Wall } from "./reach.ts";
import type { StageScene } from "./scene.ts";

export type StageDeps = {
  readonly street?: HTMLCanvasElement | null;
  readonly clock: Clock;
  readonly timeline: Timeline;
  readonly env: Omit<DirectorEnv, "hasArt">;
  /** Told the enemies' row scale whenever it changes (stage/fit.ts), so the page stands its parts by the figures as drawn. */
  readonly onRowFit?: (k: number) => void;
  /** A frozen page: every idle (breathing, sway) and the rain at rest, so a picture is the same whenever it is taken. */
  readonly frozen?: boolean;
  /** How much the stage moves (stage/level.ts), read every frame: light unless named. Off is the scene's reduced motion. */
  readonly level?: () => MotionLevel;
  /**
   * The design box's form, read every frame: the 3D street under the fight draws its buffer at that form's cap (stage/resolution.ts), as
   * the 2D stage does. Regression (unit hermark-phone, 2026-12-19, the frame times at ratio 3): on a phone the street
   * drew at the desk's 1.6, not the phone's 1.5, so the four readers of the cap disagreed.
   */
  readonly form?: () => Form;
};

/** What a whole figure is drawn toward in the 3D fight, and how far: paper on a hit, ink out of the light, a reflection's silver. */
const PAPER = { color: inkOf(skin.color.paper), k: skin.stage.flash };
/** One lying beaten (rig.ts `lie`): how far over he has gone, how far his place's middle is moved toward his feet, half his thickness, how much narrower his stride is there, and how far behind those standing he is drawn. */
const LYING_TURN = 1.46;
const LYING_SHIFT = 0.42;
const LYING_THICK = 0.07;
const LYING_NARROW = 0.42;
const LYING_BEHIND = 0.3;
const INK = { color: inkOf(skin.color.ink), k: 1 };
/** A blow marked no longer ago than this is the one whose number is told now, ms at Normal. */
const JUST = 100;
const RIM = inkOf(skin.stage.rim);
const shadeOf = (id: string) => (SHADE[id] === undefined ? null : { color: inkOf(SHADE[id].color), k: SHADE[id].k });

/** An idle that moved less than this (in the canvas's pixels) since the last render waits for the next frame. */
const IDLE_STEP = 0.25;
/** Frames that only the idles or the rain move come at most this often (ms): 60 a second, on a 120 Hz screen too. */
const AMBIENT_MS = 1000 / 60 - 1;

export type StageProbe = {
  /** Stage time now. */
  readonly t: number;
  readonly lamp: Who | null;
  /** Augie's face as he rests, on the canvas. */
  readonly face: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  readonly figures: readonly {
    readonly who: Who;
    /** A fighter, a bystander, or a waiting figure (rule 184). */
    readonly kind: string;
    readonly id: string;
    readonly pose: string;
    readonly x: number;
    readonly y: number;
    readonly rotation: number;
    /** Its lean, radians, drawn as a skew about the feet (positive leans right). */
    readonly skew: number;
    /** How far the body's breath lifts its chest now, in px (the mesh; 0 for the painting as painted). */
    readonly rise: number;
    readonly ink: boolean;
    readonly flash: boolean;
    readonly drain: number;
    readonly pool: number;
    readonly leaving: boolean;
    /** Its value (1 as painted), how much of it shows, and a waiting figure's rim (0 to 1). */
    readonly value: number;
    readonly alpha: number;
    readonly rim: number;
    /** Whether he stands in the dark still, a shape of the cast's: his own body is on its way. */
    readonly coming: boolean;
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
    /** The top of its head as drawn now, whatever the painting, lean or return (actors.ts `crown`); null until it loads. */
    readonly crown: { readonly x: number; readonly y: number } | null;
    /**
     * Where what it strikes with ends toward the other side, as drawn now (actors.ts `tip`); null until it loads.
     */
    readonly tip: { readonly x: number; readonly y: number } | null;
    /** How long it would step out of the row to strike Augie from where it stands now, ms at Normal (director.ts `stepOut`). */
    readonly step: number;
  }[];
  readonly fx: readonly string[];
  /** Every mark the stage draws over the figures now, as boxes on the canvas: none at rest (screen look 1, defect 4). */
  readonly marks: readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[];
  /** How long each of the last 120 rendered frames took to lay out, in ms of real time. */
  readonly frameMs: readonly number[];
  /** How long each of the last 120 rendered frames took to lay out and hand to the GPU (render included). */
  readonly tickMs: readonly number[];
  /** How many frames the stage has rendered since it started. */
  readonly renders: number;
  /** The stage time of the frame last rendered: the canvas shows that moment. */
  readonly drawnAt: number;
  /** How far the stage punch has the picture moved now, in px (notes/motion-design.md 4.9). */
  readonly punch: number;
  /** Whether a move the director runs is under way (the idles aside). */
  readonly moving: boolean;
  /** The enemies' row scale this frame (layout/encounter.ts rowFit): 1 when the row stands at its figures' own sizes. */
  readonly rowK: number;
  /** The background picture's key, whether it is the reverse shot, and where it is drawn on the canvas. */
  readonly plate: { readonly key: string; readonly mirror: boolean; readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  /** How dark a cut has the stage now, 0 to 1 (ui-v2 section 9). */
  readonly dip: number;
  /** Whether the rain shows (the manifest says this background rains). */
  readonly raining: boolean;
  /** Where the near rain has scrolled to, or null with no rain: unchanged over time under reduced motion. */
  readonly rain: { readonly x: number; readonly y: number } | null;
  /** Acts 2 and 3's look as drawn (look-layer.ts): the overlays with their art in, the Landlord, the lamps lit, the level, the grade. */
  readonly look: ReturnType<LookLayer["probe"]>;
};

export class StageApp {
  private readonly app: Application;
  private readonly deps: StageDeps;
  private readonly driver: StageDriver;
  private readonly plate = new Sprite();
  /**
   * The picture and everything standing in it, which a heavy blow's stage punch moves together (notes/motion-design.md
   * 4.9). The shade the bottom band stands on and the cut's dip stay with the page.
   */
  private readonly world = new Container();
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
  /** How much a shot lights the picture as last drawn. */
  private lit = 0;
  private readonly look: LookLayer;
  /** What the room itself strikes with, behind and before whoever fights. */
  private readonly room: RoomBlowLayer;
  private readonly views = new Map<Who, ActorView>();
  private readonly flash = paperFlash();
  private readonly ink = inkFill();
  private readonly frameMs: number[] = [];
  private readonly tickMs: number[] = [];
  private renders = 0;
  private drawnAt = 0;
  /** The idles' own clock: the client's, held through a hit pause at lively (4.7). */
  private idleNow = 0;
  private idleHeld = 0;
  private idleSeen = Number.NaN;
  /**
   * A tick is asked for at the end of this frame. The clock ran the stage's tick before the timeline delivered the
   * frame's cues, so the canvas showed every replay one frame behind the page and drew a blow a frame after its number
   * (notes/motion-design.md, defect 2): the tick now runs after every loop of the frame, before the browser paints.
   */
  private late = false;
  private rowK = 1;
  /** Something shown changed outside the clock (a scene, a cue, a size, an image), so the next tick renders. */
  private dirty = true;
  /** A tick asked for while the clock is held (an image landed), on the next animation frame. */
  private queued = false;
  /** The idles as last rendered, a quarter pixel at a time (see IDLE_STEP). */
  private idleKey = "";
  /** The time those who listen (manner.ts) have kept still, which they do not make up: how much, and the clock when last read (seconds). */
  private readonly hush = { lost: 0, read: 0 };
  private renderedAt = Number.NEGATIVE_INFINITY;
  /** Images still loading: the plate, the Scene's picture, the figures' poses. */
  private readonly loading = new Set<Promise<unknown>>();
  private scene: StageScene | null = null;
  private cinema: ReturnType<typeof street> | undefined;
  /**
   * The 3D cast as drawn this frame (cinema.ts), stood at the fight line: over the painting, its act's grade, its lamps and
   * whoever stands upstage, under the water, the rain and the marks.
   */
  private readonly cast = new Sprite();
  /** The people standing in the 3D fight as their own paintings (standing.ts). */
  private readonly standing = new Map<Who | `${Who} was`, Standing>();
  /** The plate's foreground cut in the 3D fight, as `occluder` is in the 2D one, and what it was cut for. */
  private front: { readonly key: string; readonly cut: Foreground } | null = null;
  /** The picture on the canvas now, and the one being loaded to replace it. */
  private plateKey = "";
  private plateMirror = false;
  private plateLoading = "";
  private plateStatus: "real" | "standin" | "drawn" = "drawn";
  private raining = false;
  private destroyed = false;
  /** The canvas's size in CSS pixels and its resolution, as last laid out. */
  private size: { readonly width: number; readonly height: number; readonly resolution: number };

  private constructor(app: Application, deps: StageDeps, size: { readonly width: number; readonly height: number; readonly resolution: number }) {
    this.app = app;
    this.deps = deps;
    this.size = size;
    this.driver = new StageDriver(deps.clock, deps.timeline, {
      ...deps.env,
      hasArt: (pose) => this.views.get("augie")?.hasArt(pose) === true,
      front: (who, pose, at) => {
        const r = this.driver.director.rigs.get(who);
        const v = this.views.get(who);
        return r === undefined || v === undefined ? null : v.front(r, pose, at);
      },
      strikes: (who, pose, thing) => {
        const r = this.driver.director.rigs.get(who);
        const v = this.views.get(who);
        return r === undefined || v === undefined ? null : v.strikes(r, pose, thing);
      },
      endUp: (who, pose) => {
        const r = this.driver.director.rigs.get(who);
        const v = this.views.get(who);
        return r === undefined || v === undefined ? null : v.endUp(r, pose);
      },
      back: (who, pose, from, to) => {
        const r = this.driver.director.rigs.get(who);
        const v = this.views.get(who);
        return r === undefined || v === undefined ? null : v.back(r, pose, from, to);
      },
      // A painting art top-up 4 added, as loaded for the figure (actors.ts `posesOf` asks only for those on disk).
      painted: (who, pose) => this.views.get(who)?.hasArt(pose) === true,
      jointed: (who, pose) => this.views.get(who)?.acts(pose) === true,
      head: (who, pose) => {
        const r = this.driver.director.rigs.get(who);
        const v = this.views.get(who);
        return r === undefined || v === undefined ? null : v.headIn(r, pose);
      },
    });
    this.sceneArt.visible = false;
    this.sceneArt.anchor.set(1, 0);
    // Figures further back are drawn first: a bystander upstage, Augie up the stairs behind the rats.
    this.figures.sortableChildren = true;
    this.dip.rect(0, 0, 1, 1).fill({ color: pixiColor(skin.stage.dip) });
    this.dip.visible = false;
    this.occluder.mask = this.occluderMask;
    this.occluder.visible = false;
    this.cast.visible = false;
    this.figures.addChild(this.occluder, this.occluderMask, this.cast);
    this.look = new LookLayer((p) => this.track(p), this.plate);
    this.room = new RoomBlowLayer((p) => this.track(p));
    this.figures.addChild(this.room.back, this.room.front);
    this.world.addChild(this.plate, this.look.back, this.sceneArt, this.floor, this.figures, this.look.front, this.rain.root);
    app.stage.addChild(this.world, this.shade, this.fx.root, this.dip);
    // The client's clock runs the stage's ticks: every animation frame while time runs, and each step a test takes. The
    // tick runs once the frame's loops have all run, after the timeline has delivered the frame's cues (see `late`).
    deps.clock.loop(() => {
      if (this.destroyed) return false;
      this.tickLate();
      return true;
    });
  }

  /** A stage on the canvas, or null when WebGL is missing or fails (the DOM fallback takes over). */
  static async create(canvas: HTMLCanvasElement, size: { readonly width: number; readonly height: number; readonly resolution: number }, deps: StageDeps): Promise<StageApp | null> {
    try {
      const app = new Application();
      // No ticker: the stage renders itself when its picture changes (see the header).
      await app.init({ canvas, width: size.width, height: size.height, resolution: size.resolution, autoDensity: false, backgroundAlpha: 0, antialias: true, preference: "webgl", autoStart: false, manageImports: false });
      return new StageApp(app, deps, size);
    } catch (e) {
      return unavailable() ? null : unmade("stage for the fight", e);
    }
  }

  /**
   * The stage at a size, standing the scene laid out for it (StageCanvas's layout effect, before the browser paints).
   * A new size is drawn now: resizing the canvas's buffer clears it, and a stage that drew on the next animation frame
   * showed the old picture stretched over the new box, or nothing, for a frame (the owner, 2026-12-06, BRIEF 5.13:
   * resizing "just kind of awkwardly pops in"). The director stands every figure at its new place at once
   * (director.ts `place`): a new size moves nobody. A new scene alone renders on the next tick, as before.
   */
  layout(width: number, height: number, resolution: number, scene: StageScene): void {
    const s = this.size;
    const resized = s.width !== width || s.height !== height || s.resolution !== resolution;
    if (resized) {
      this.size = { width, height, resolution };
      this.app.renderer.resolution = resolution;
      this.app.renderer.resize(width, height);
    }
    this.update(scene);
    if (resized) this.draw1();
  }

  /** Something shown changed outside the clock: the next tick renders, on the next animation frame even while time is held. */
  private invalidate(): void {
    this.dirty = true;
    if (this.queued || this.destroyed || !this.deps.clock.frozen()) return;
    this.queued = true;
    requestAnimationFrame(() => {
      this.queued = false;
      if (this.dirty && !this.destroyed) this.tick();
    });
  }

  /** Tracks an image load: the stage renders again when it lands. */
  private track<T>(p: Promise<T>): Promise<T> {
    this.loading.add(p);
    void p.finally(() => {
      this.loading.delete(p);
      this.invalidate();
    });
    return p;
  }

  /**
   * Resolves once every image the stage has asked for has landed and the frame after the last has rendered: the
   * graphics loop photographs a state then (`window.__yardStage.ready()`).
   */
  async ready(): Promise<void> {
    // A frame laid out asks for the images it draws (the figures' poses load as they are drawn), so lay out, wait for
    // what it asked for, and again until a frame asks for nothing new.
    for (let i = 0; i < 20 && !this.destroyed; i++) {
      this.draw1();
      if (this.loading.size === 0) return;
      while (this.loading.size > 0) await Promise.allSettled([...this.loading]);
    }
  }

  /** Renders one frame now, at the clock's time (`window.__yardStage.draw()`). */
  draw1(): void {
    this.dirty = true;
    this.tick();
  }

  update(scene: StageScene): void {
    const caseChanged = this.scene?.caseId !== scene.caseId;
    this.scene = scene;
    this.raining = scene.raining;
    // Fetched now, shown when the cut swaps it in (showPlate).
    void this.track(loadPlate(scene.plateKey, scene.act));
    if (caseChanged) {
      this.sceneArt.visible = false;
      if (catalogRow(`scene/${scene.caseId}`) !== null)
        void this.track(loadPlate(`scene/${scene.caseId}`, scene.act)).then((p) => {
          if (p === null || this.destroyed) return;
          this.sceneArt.texture = p.texture;
          this.sceneArt.visible = true;
          this.fitPlate();
        });
    }
    this.room.ready(scene.plateKey, scene.act);
    this.driver.place(scene);
    // A frozen page shows every placement at its end: a walk to a new spot, a figure coming in, at once.
    if (this.deps.frozen === true) this.driver.director.snap();
    this.showPlate(this.driver.time.now());
    this.fitPlate();
    this.invalidate();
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
    // Until the painting comes the page shows the place's own small copy behind the canvas (StageCanvas.tsx), never the
    // place before it.
    this.plate.visible = plateHere(s.plateKey, s.act) || tinyOf(s.plateKey, s.act) === null;
    void this.track(loadPlate(s.plateKey, s.act)).then((p) => {
      if (this.destroyed || this.plateLoading !== want) return;
      this.plate.visible = true;
      if (p === null) return;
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
    this.look.draw(s.look, s.act);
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

  /** Fetches the body somebody asleep wakes in, once everybody stands: he wakes in one frame, and not as an outline. */
  private readyToWake(id: string, act: number): void {
    if (this.toWake.has(id)) return;
    this.toWake.add(id);
    const art = poseShape(id, "idle", act, "person");
    if (art !== null) void ahead.settled().then(() => loadBody(paintingFile(id, "person", "idle"), { x: art.placed?.anchor ?? art.feetX, y: art.placed?.baseline ?? art.bottom }));
  }
  private readonly toWake = new Set<string>();

  /** The plate's foreground cut for the 3D fight, made again when the picture or its place changes. */
  private cutFront(actors: { add(o: Foreground["mesh"]): unknown }, s: StageScene): void {
    const polys = occludersOf(this.plateKey);
    const picture = { x: this.plateMirror ? this.plate.x - this.plate.width : this.plate.x, y: this.plate.y, w: this.plate.width, h: this.plate.height };
    const key = polys.length === 0 ? "" : `${this.plateKey}|${this.plateMirror}|${picture.x},${picture.y},${picture.w},${picture.h}|${s.width},${s.height}`;
    if (key === (this.front?.key ?? "")) return;
    this.front?.cut.destroy();
    this.front = null;
    if (polys.length === 0) return;
    const cuts = polys.map((poly) => poly.map(([x, y]) => ({ x: picture.x + (this.plateMirror ? 1 - x : x) * picture.w, y: picture.y + y * picture.h })));
    const cut = new Foreground(cuts, 5 / s.height, s.width / 2, s.height / 2);
    actors.add(cut.mesh);
    this.front = { key, cut };
  }

  /** A cue lands: drawn at the end of this frame, with the frame's other cues (`late`), so a blow lands on the frame its number shows. */
  onCue(d: Delivered): void {
    this.driver.onCue(d);
    this.invalidate();
    this.tickLate();
  }

  /** He goes back to another turn or another case: the scene laid out next stands as the first one did. */
  anew(): void {
    this.driver.director.anew();
  }

  /** He took back a step of this turn (director.ts `stepsBack`). */
  stepsBack(): void {
    this.driver.director.stepsBack();
  }

  /** Ticks once at the end of this frame, after every loop of the clock and every cue it delivered (`late`). */
  private tickLate(): void {
    if (this.late || this.destroyed) return;
    this.late = true;
    queueMicrotask(() => {
      this.late = false;
      if (!this.destroyed) this.tick();
    });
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

  /**
   * One tick: lays the frame out and renders it when anything shown changed. Nothing is laid out while nothing can
   * move; an idle that moved less than a quarter pixel waits; frames only the idles or the rain move come at most 60
   * a second.
   */
  private tick(): void {
    const scene = this.scene;
    if (scene === null || this.destroyed) return;
    const t = this.driver.time.now();
    const moving = this.driver.director.moving(t);
    const still = scene.reducedMotion || this.deps.frozen === true;
    const rain = this.raining && !still;
    if (!this.dirty && !moving && !rain && still) return;
    const started = performance.now();
    // The 60-a-second cap is against wall time, so it holds only on a live clock: a held clock's every step is a test's
    // deliberate frame (loops-verify, 2026-12-05: a step 300 ms on within 16 ms of wall time drew nothing, and
    // gfx:input's rain test failed one run in four).
    if (!this.dirty && !moving && !this.deps.clock.frozen() && started - this.renderedAt < AMBIENT_MS) return;
    const idles = this.draw(t);
    const laid = performance.now();
    if (!this.dirty && !moving && !rain && idles === this.idleKey) return;
    this.app.render();
    this.drawnAt = t;
    this.idleKey = idles;
    this.dirty = false;
    this.renderedAt = started;
    this.renders++;
    const done = performance.now();
    this.frameMs.push(laid - started);
    this.tickMs.push(done - started);
    if (this.frameMs.length > 120) this.frameMs.shift();
    if (this.tickMs.length > 120) this.tickMs.shift();
  }

  /** Lays the frame out at stage time `t`. Returns where the idles stand, a quarter pixel at a time. */
  private draw(t: number): string {
    const scene = this.scene!;
    const d = this.driver.director;
    const level = scene.reducedMotion ? "off" : (this.deps.level?.() ?? "light");
    d.level = level === "lively" ? "lively" : "light";
    const now = this.idleClock(t, level);
    const idles = this.deps.frozen !== true;
    let idleKey = "";
    d.prune(t);
    const presented: View = this.deps.timeline.view();
    const enc = presented.encounter;
    // The lamp's pool: the stage's pool token (light, as the plates draw it).
    const light = pixiColor(skin.stage.pool);
    const lamp = d.lampHolder();
    const spots = new Map<Who, Spot>();
    // A person's old painting, fading as a beat repaints them, keeps the view that drew it, so it never blinks out
    // while a fresh view loads it; the new painting loads under the person's own key.
    for (const r of d.rigs.values()) {
      const from = repaintedFrom(r.who);
      const v = from === null || this.views.has(r.who) ? undefined : this.views.get(from);
      if (from === null || v === undefined || v.id !== r.id) continue;
      this.views.set(r.who, v);
      this.views.delete(from);
    }
    for (const [who, v] of this.views) {
      if (d.rigs.has(who)) continue;
      v.destroy();
      this.views.delete(who);
    }
    this.showPlate(t);
    d.work(t);
    if (this.cinema === undefined && this.deps.street) this.cinema = street(this.deps.street);
    const row: RowFigure[] = [];
    for (const r of d.rigs.values()) {
      const v = this.view(r.who);
      // In the 3D fight a fighter is a body, as is whoever stands by and has one, and their paintings are never shown, so none
      // is fetched; whoever stands by without one shows his painting, and the relief that lights it once everybody stands. Regression (the owner's line, 2026-12-22): the first scene stood empty for
      // 15 seconds behind the 39 paintings and reliefs of three people, two of them never drawn.
      const solid = this.solid(r);
      const needs = !this.cinema ? "all" : r.kind === "fighter" || solid ? "measures" : "one";
      const loads = v.load(r.id, r.role, scene.act, needs);
      for (const p of loads) void this.track(p);
      if (loads.length > 0 && needs === "one") void this.track(ahead.settled().then(() => loadRelief(paintingFile(r.id, r.role, "idle"))));
      if (r.who === "augie" && scene.enemies.some((e) => e.height < ON_THE_FLOOR * r.height)) v.stoops();
      const f = inRow(r) ? v.rowFigure(r) : null;
      if (f !== null) row.push(f);
      if (this.cinema && r.asleep !== null) this.readyToWake(r.asleep, scene.act);
    }
    // The enemies' row shrinks as one until no two neighbours overlap by more than a fifth of the narrower: fitted where
    // the row ends, drawn easing to it as the row moves, and told to the page at its end, so the chips and plates stand
    // where the figures end and move once, not with every frame of a slide (motion look, defects 1 and 10).
    const end = rowFit(row);
    const rowK = d.fitRow(end, t);
    this.rowK = rowK;
    this.deps.onRowFit?.(end);
    const city = this.cinema;
    const seconds = idles && level !== "off" ? now / 1000 : 0;
    this.hush.lost += Math.max(0, seconds - this.hush.read) * (1 - listening(t - d.heard));
    this.hush.read = seconds;
    // Everyone in the 3D picture, whichever way he is drawn: a body or a painting here, or an actor of the cast's.
    const stood: { readonly who: Who; /** How he stood before, still going out over him. */ readonly was?: true; readonly depth: number; readonly as: { readonly stance: Stance; readonly shown: Shown } | { readonly actor: Object3D } }[] = [];
    if (city) {
      city.size(1, this.deps.form?.() ?? "desk");
      this.cutFront(city.actors, scene);
    }
    for (const r of d.rigs.values()) {
      const v = this.view(r.who);
      v.rowK = rowK;
      // Its breath starts when it is first drawn, so a room starts out of step whatever the clock reads (rig.ts idleAt).
      if (Number.isNaN(r.born)) r.born = now;
      const s = sample(r, t, { now, reduced: scene.reducedMotion, drunk: enc?.drunk ?? 0, scale: scene.width / 1440, idles, level });
      // What the idles move: the feet's x, the head's height (a breath, the body's rise) and its lean (a sway, the drunk sway).
      const body = s.body === null ? 0 : (s.body.rise + s.body.nod + s.body.waist) * r.height;
      idleKey += `${Math.round(s.x / IDLE_STEP)},${Math.round((r.height * s.sy) / IDLE_STEP)},${Math.round((r.height * s.rotation) / IDLE_STEP)},${Math.round((r.height * s.skew) / IDLE_STEP)},${Math.round(body / IDLE_STEP)};`;
      v.draw(r, s, { flash: this.flash, ink: this.ink }, light);
      // Down over what is on the floor he is behind it: it lies between his feet, under his fist.
      const over = s.pose === LOW;
      const depth = depthOf(s.ground, r.clip !== null, scene.floor, r.who === lamp && !over, t < r.homing, r.role === "boss" || r.role === "elite") - LYING_BEHIND * (r.lain === null ? s.lie : 1) - (over ? 0.1 : 0);
      const height = r.height * (inRow(r) ? rowK : 1);
      const solid = this.solid(r);
      const upright = city ? v.stance(r, s, solid ? (file) => bodyState(file) === "ready" : undefined) : null;
      const manner = mannerOf(r.id);
      // What drifts or runs on him goes on though nothing of him moves.
      if (manner !== null) idleKey += `${Math.round(seconds * 30)};`;
      // Over backwards, so to the right for whoever faces left, and to the left for the detective; or down through the floor.
      const back = -r.side * s.lie;
      const stance = upright === null || s.lie === 0 ? upright : manner?.sinks !== undefined ? { ...upright, y: upright.y + height * manner.sinks * s.lie } : { ...upright, x: upright.x - height * LYING_SHIFT * back, y: upright.y - height * LYING_THICK * s.lie, sx: upright.sx * (1 - LYING_NARROW * s.lie), turn: upright.turn + back * LYING_TURN };
      if (solid) v.askBodies((file, feet) => (void this.track(loadBody(file, feet)), void this.track(loadFolds(file))), r.role);
      // Whoever fights is a 3D body, never a painting (the owner, 2026-12-12: "Just have one and just have it be the 3D one"):
      // the one made for him (body.ts), and until it has come his own outline in the dark; or, where nobody has made him
      // one, the cast's (noir-cast.ts). Someone who stands by or waits at a door is a body too where he has one, and is
      // drawn as painted where he has none.
      const real = stance !== null && stance.art.status === "real";
      if (real && (solid || r.kind !== "fighter")) {
        const tint = s.flash ? PAPER : s.ink ? INK : shadeOf(r.id);
        const shown: Shown = { pole: r.pole, asleep: r.asleep !== null, rim: r.kind === "waiting" ? s.rim : 0, rimColor: RIM, clip: r.clip, tint: tint?.color ?? null, toward: tint?.k ?? 0, drain: s.drain, value: s.value, alpha: s.alpha, lamp: s.pool, act: scene.act, coat: r.coat, side: r.side, mirrored: s.mirrored === true, turn: s.yaw ?? 0, now: seconds === 0 ? 0 : seconds + (manner?.together === true ? 0 : r.seed.phase / 1000) - (manner?.listens === true ? this.hush.lost : 0), time: t / 1000, sunk: manner?.sinks === undefined ? 0 : s.lie, sway: s.body === null ? 0 : Math.sin((now + r.seed.swayPhase) / r.seed.swayPeriod * Math.PI * 2), dark: solid && bodyState(stance.file) !== "ready", still: !idles || level === "off", ...(r.who === "augie" && scene.air !== undefined ? { air: scene.air } : {}) };
        stood.push({ who: r.who, depth, as: { stance, shown } });
        // As he comes down into the painting of him beaten, he who went down on his own legs goes out over it.
        const was = v.leaves(r, s, (file) => bodyState(file) === "ready");
        if (was !== null && s.from !== null) stood.push({ who: r.who, was: true, depth, as: { stance: was, shown: { ...shown, alpha: s.alpha * s.from.left, lamp: 0 } } });
        // His bubbles go up whether he moves or not.
        if (r.who === "augie" && scene.air !== undefined) idleKey += `${Math.round(seconds * 30)};`;
        v.root.visible = v.floor.visible = false;
      } else if (city && !solid && r.kind === "fighter" && !v.awaiting()) {
        const unit = 5 / scene.height;
        // Lying, he has gone over backwards about his feet, and is drawn about the middle of his place, on the floor.
        const over = s.lie * LYING_TURN;
        const left = (s.x - scene.width / 2 + height * s.lie * (.5 * Math.sin(LYING_TURN) - LYING_SHIFT)) * unit;
        const up = (scene.height / 2 - s.y + height * (.5 * Math.cos(over) + LYING_THICK * s.lie)) * unit;
        const strength = Math.abs(r.lunge.at(t)) / Math.max(1,height * .45);
        const attack = level === "off" ? 0 : Math.min(1, strength + (/attack|strike|swing|punch|throw/.test(s.pose) ? .65 : 0));
        const actor = city.place(String(r.who), r.who === "augie" ? "hero" : r.id, left, up, height * unit, seconds, attack, s.flash ? 1 : 0, 0, s.alpha, s.value);
        actor.rotation.z = -s.rotation - s.skew * .45 - over;
        actor.scale.x *= s.sx * (1 - LYING_NARROW * s.lie);
        actor.scale.y *= s.sy;
        stood.push({ who: r.who, depth, as: { actor } });
        v.root.visible = false;
      }
      // A figure seen through an opening stands behind the room: behind the plate's cut foreground and every fighter. The
      // one acting passes in front of anyone on its line.
      v.root.zIndex = depth;
      const spot = v.spot(s, r);
      const hat = r.who === "augie" && d.fx.some((f) => f.kind === "iris") ? v.crown(s, r) : null;
      spots.set(r.who, hat === null ? spot : { ...spot, x: hat.x, headY: hat.y + r.height * 0.09 });
    }
    if (city) {
      // Drawn back to front, each a step nearer than the one behind, the room's foreground between those upstage and the
      // fighters. Their picture stands in the world (`cast`), so the punch moves them with it.
      stood.sort((a, b) => a.depth - b.depth);
      const unit = 5 / scene.height;
      const upstage = stood.filter((p) => p.depth < scene.floor - 0.5).length;
      this.front?.cut.show(upstage);
      for (const [i, p] of stood.entries()) {
        const rank = i < upstage ? i : i + 1;
        if ("actor" in p.as) {
          p.as.actor.position.z = standsAt(rank);
          continue;
        }
        const key = p.was === true ? (`${p.who} was` as const) : p.who;
        let f = this.standing.get(key);
        if (f === undefined) {
          f = new Standing();
          city.actors.add(f.root);
          this.standing.set(key, f);
        }
        f.show(p.as.stance, p.as.shown, rank, unit, scene.width / 2, scene.height / 2);
        // The light coming up on a body that has just come is drawn frame by frame, as an idle is.
        idleKey += `${Math.round(f.lit * 100)};`;
      }
      for (const [who, f] of this.standing) {
        if (stood.some((p) => (p.was === true ? `${p.who} was` : p.who) === who && "stance" in p.as)) continue;
        f.destroy();
        this.standing.delete(who);
      }
    }
    // The stage punch: the picture and its figures together, never the page (4.9).
    this.world.position.set(d.punchAt(t), d.punchDownAt(t));
    this.fx.root.position.copyFrom(this.world.position);
    const dip = d.dipAt(t);
    this.dip.visible = dip > 0;
    if (this.dip.visible) {
      this.dip.alpha = dip;
      this.dip.setSize(scene.width, scene.height);
    }
    const p = scene.picture;
    const floorTop = scene.augie.feet.y - scene.unit * 0.03;
    this.rain.draw(this.raining, now, scene.reducedMotion || !idles, { w: scene.width, h: Math.min(scene.height, p.y + p.h) }, { x0: scene.width * 0.04, x1: scene.width * 0.96, y0: floorTop, y1: Math.min(scene.bandTop, p.y + p.h) - scene.unit * 0.02 }, scene.width / 1440);
    this.fx.draw(t, d.fx, spots, scene, scene.reducedMotion);
    this.room.back.zIndex = scene.floor - 0.6;
    this.room.front.zIndex = scene.floor + 1;
    this.room.draw(t, d.fx, spots, { key: this.plateKey, texture: this.plate.texture, picture: scene.picture }, scene.width / 1440, scene.reducedMotion);
    // By brightness, so what is dark stays dark: paper laid over the picture made a fog of it.
    const lit = litAt(t, d.fx);
    if (lit !== this.lit) this.app.canvas.style.filter = lit > 0 ? `brightness(${1 + lit})` : "";
    this.lit = lit;
    if (city) {
      city.draw(seconds);
      this.castFrom(this.deps.street!, scene);
    }
    return idleKey;
  }

  /** The 3D canvas as this frame drew it, taken up as the cast's picture in the same frame, before the browser clears it. */
  private castFrom(canvas: HTMLCanvasElement, scene: StageScene): void {
    if (this.cast.texture === Texture.EMPTY) this.cast.texture = new Texture({ source: new ImageSource({ resource: canvas }), dynamic: true });
    else this.cast.texture.source.update();
    this.cast.visible = true;
    this.cast.zIndex = scene.floor;
    this.cast.setSize(scene.width, scene.height);
  }

  /**
   * The idles' clock: the client's clock, except that at lively it holds through a hit pause, so the whole room freezes
   * at contact (notes/motion-design.md 4.7). A frozen page never moves it.
   */
  private idleClock(t: number, level: MotionLevel): number {
    const now = this.deps.clock.now();
    const step = Number.isNaN(this.idleSeen) ? 0 : Math.max(0, now - this.idleSeen);
    this.idleSeen = now;
    if (level === "lively" && this.driver.director.pausedAt(t)) this.idleHeld += step;
    this.idleNow = now - this.idleHeld;
    return this.idleNow;
  }

  /** Whether he is a body of his own (body.ts) in the 3D fight: a fighter who has one, or someone who only stands by or waits and has one. */
  private solid(r: Rig): boolean {
    return this.cinema != null && isMade(paintingFile(r.id, r.role, "idle")) && !(r.kind === "fighter" && keepsShape(r.id));
  }

  /** What the stage shows now, for the test hooks (`window.__yardStage` under ?hooks=1). */
  probe(): StageProbe {
    const t = this.driver.time.now();
    const now = this.idleNow;
    const drunk = this.deps.timeline.view().encounter?.drunk ?? 0;
    const reduced = this.scene?.reducedMotion === true;
    const level = reduced ? "off" : (this.deps.level?.() ?? "light");
    const d = this.driver.director;
    return {
      t,
      lamp: d.lampHolder(),
      face: this.face(),
      figures: [...d.rigs.values()].map((r) => {
        const s = sample(r, t, { now, reduced, drunk, idles: this.deps.frozen !== true, level, scale: (this.scene?.width ?? 1440) / 1440 });
        const view = this.views.get(r.who);
        const spot = view?.spot(s, r);
        const head = view?.head(r, r.slot.final()) ?? null;
        const box = view?.box(s, r) ?? null;
        const c = view?.crown(s, r) ?? null;
        const crown = c === null ? null : { x: Math.round(c.x * 10) / 10, y: Math.round(c.y * 10) / 10 };
        const e = view?.tip(s, r) ?? null;
        const tip = e === null ? null : { x: Math.round(e.x * 10) / 10, y: Math.round(e.y * 10) / 10 };
        return { who: r.who, kind: r.kind, id: r.id, pose: s.pose, x: Math.round(s.x), y: Math.round(s.y), rotation: s.rotation, skew: s.skew, rise: s.body === null ? 0 : s.body.rise * (spot?.height ?? r.height), ink: s.ink, flash: s.flash, drain: s.drain, pool: s.pool, leaving: r.leaveAt !== null, value: s.value, alpha: s.alpha, rim: s.rim, coming: this.solid(r) && bodyState(paintingFile(r.id, r.role, "idle")) === "coming", box, clip: view?.clipped() === true ? r.clip : null, face: r.face, top: Math.round(r.feetY - (spot?.height ?? 0)), head, crown, tip, step: typeof r.who === "number" ? d.stepOut(r.who) : 0 };
      }),
      fx: d.fx.filter((f) => t >= f.t0 && (f.kind === "iris" || t < f.t1)).map((f) => f.kind),
      marks: this.fx.marks(),
      frameMs: [...this.frameMs],
      tickMs: [...this.tickMs],
      renders: this.renders,
      drawnAt: this.drawnAt,
      punch: d.punchAt(t),
      moving: d.moving(t),
      rowK: this.rowK,
      plate: this.plate.texture === Texture.EMPTY ? null : this.plateDrawn(),
      dip: d.dipAt(t),
      raining: this.raining,
      rain: this.rain.offset(),
      look: this.look.probe(),
    };
  }

  /**
   * Of the points of a patch of the canvas, which each figure covers with paint as drawn now (the test hooks: one
   * figure over another's face), by `who`.
   */
  covers(points: readonly { readonly x: number; readonly y: number }[]): Record<string, readonly boolean[]> {
    const t = this.driver.time.now();
    const now = this.idleNow;
    const drunk = this.deps.timeline.view().encounter?.drunk ?? 0;
    const reduced = this.scene?.reducedMotion === true;
    const level = reduced ? "off" : (this.deps.level?.() ?? "light");
    const out: Record<string, readonly boolean[]> = {};
    for (const r of this.driver.director.rigs.values()) {
      const v = this.views.get(r.who);
      if (v === undefined) continue;
      const s = sample(r, t, { now, reduced, drunk, idles: this.deps.frozen !== true, level, scale: (this.scene?.width ?? 1440) / 1440 });
      out[String(r.who)] = v.solidAt(r, s, points);
    }
    return out;
  }

  /** The plate as drawn: its bounds on the canvas, and whether it is flipped (read off the sprite, not intended). */
  private plateDrawn(): NonNullable<StageProbe["plate"]> {
    const b = this.plate.getBounds();
    return { key: this.plateKey, mirror: this.plate.scale.x < 0, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
  }

  /** How long enemy `uid` steps out of the row to strike Augie, or `on` of its own row, from where it stands now (director.ts `stepOut`). */
  stepOut(uid: number, on?: number): number {
    return this.destroyed ? 0 : this.driver.director.stepOut(uid, on);
  }

  /** How long Augie needs from his card leaving the hand to his first blow on enemy `uid`, or from his blow on `after` (director.ts `dash`). */
  dash(uid: number, after?: number): number {
    return this.destroyed ? 0 : this.driver.director.dash(uid, after);
  }

  /** Where Augie's leading hand is as drawn now, on the canvas: no lower than his belt and no higher than his chin. */
  hand(): { readonly x: number; readonly y: number } | null {
    const d = this.driver.director;
    const r = d.rigs.get("augie");
    if (this.destroyed || r === undefined) return null;
    const s = sample(r, this.driver.time.now(), { now: this.idleNow, reduced: this.scene?.reducedMotion === true, drunk: 0, idles: false, level: this.deps.level?.() ?? "light", scale: (this.scene?.width ?? 1440) / 1440 });
    const at = this.views.get("augie")?.tip(s, r) ?? null;
    return at === null ? null : { x: at.x, y: Math.min(r.feetY - r.height * 0.5, Math.max(r.feetY - r.height * 0.78, at.y)) };
  }

  /** Where somebody's chest is as he stands, on the canvas: his place, not where the blow has thrown him. */
  chest(who: "augie" | number): Chest | null {
    return this.destroyed ? null : this.driver.director.chest(who, this.driver.time.now());
  }

  /** The wall behind somebody between two heights on the page, which has the canvas `at` there (reach.ts `Wall`). */
  wall(who: "augie" | number, top: number, foot: number, at: { readonly x: number; readonly y: number }): Wall | null {
    const w = this.destroyed ? null : this.driver.director.wall(who, top - at.y, foot - at.y);
    return w === null ? null : { ...w, from: w.from + at.x };
  }

  /** Behind the small of Augie's back as he is drawn now, on the canvas. */
  hip(): { readonly x: number; readonly y: number } | null {
    const r = this.driver.director.rigs.get("augie");
    const v = this.views.get("augie");
    if (this.destroyed || r === undefined || v === undefined) return null;
    const s = sample(r, this.driver.time.now(), { now: this.idleNow, reduced: this.scene?.reducedMotion === true, drunk: 0, idles: false, level: this.deps.level?.() ?? "light", scale: (this.scene?.width ?? 1440) / 1440 });
    const back = v.back(r, s.pose, 0.42 * r.height, 0.55 * r.height);
    return back === null ? null : { x: s.x - r.side * back, y: s.y - 0.48 * r.height };
  }

  /** Augie's face in the pose he rests in, on the canvas: standing, on guard or crouched. Where he leans, the top of his outline is his back, and his head is ahead of it. */
  face(): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null {
    const r = this.driver.director.rigs.get("augie");
    const top = this.destroyed || r === undefined ? null : (this.views.get("augie")?.headIn(r, r.rest) ?? null);
    return r === undefined || top === null ? null : { x: r.slot.final() + top.x - 0.12 * r.height, y: r.feetY - top.up, w: 0.4 * r.height, h: 0.2 * r.height };
  }

  /** Where the blow that has just fallen on somebody is marked, on the canvas, or null while none is drawn. */
  struck(who: "augie" | number): { readonly x: number; readonly y: number } | null {
    return this.destroyed ? null : this.fx.struckOn(who, this.driver.time.now() - JUST);
  }

  walks(): Walks | null {
    return this.destroyed ? null : this.driver.director.walks(this.driver.time.now());
  }

  leaves(): readonly { readonly ms: number; readonly less: number }[] {
    return this.destroyed ? [] : this.driver.director.leaves(this.driver.time.now());
  }

  enters(uid: number): void {
    if (this.destroyed) return;
    this.driver.director.arrive(uid, null, this.driver.time.now());
    this.invalidate();
  }

  strolls(): number {
    return this.destroyed ? 0 : this.driver.director.strolls(this.driver.time.now());
  }

  foot(who: "augie" | number): Foot | null {
    return this.destroyed ? null : this.driver.director.foot(who, this.driver.time.now());
  }

  destroy(): void {
    this.destroyed = true;
    this.cinema?.destroy();
    for (const v of this.views.values()) v.destroyed = true;
    this.rain.destroy();
    this.app.destroy(false, { children: true });
  }
}
