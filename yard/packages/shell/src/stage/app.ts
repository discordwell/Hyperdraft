// The Pixi stage: the backdrop behind the fight, the light and the shadows on the floor, the figures, the shade the
// bottom band stands on, and the marks over the figures, on WebGL. It never draws text. The driver (driver.ts) keeps
// the stage's time and the director decides every move; this file draws the director's rigs.
//
// It renders only when the picture changes: on the page's clock while the director moves something or an idle (a
// breath, a sway) has moved a quarter pixel; once when a scene, a cue, a size or an image lands, or the browser gives
// back the graphics it took; and never while the clock is held. A frozen page holds every idle at rest.

import { Application, Container, Graphics, Sprite, Texture } from "pixi.js";
import { again } from "../art/again.ts";
import { smallAddress, smallComes } from "../art/small.ts";
import type { ArtTable, Clock, FallHow, FigureId, MotionLevel, StageCue, StageProbe, StageProps, StageScene, StageTable } from "../game.ts";
import { ActorView, depthOf } from "./actors.ts";
import type { Backdrop } from "./backdrop.ts";
import { Backdrops, coverRect, shadeTexture } from "./backdrop.ts";
import { StageDriver } from "./driver.ts";
import type { Fills, Spot } from "./effects.ts";
import { FxLayer, landsOn, makeFills, pixiColor } from "./effects.ts";
import type { Graphics as CanvasGraphics } from "./graphics.ts";
import { graphicsOf } from "./graphics.ts";
import type { StageTokens } from "./light.ts";
import type { BackdropSource } from "./place.ts";
import { backdropSource, placeStandIn } from "./place.ts";
import { shadeStops } from "./shade.ts";
import type { Camera, Scenery } from "./scenery.ts";
import { SCENERY_STEP_MS } from "./scenery.ts";
import { Told } from "./told.ts";

export type StageDeps = {
  readonly clock: Clock;
  readonly replay: StageProps["replay"];
  readonly table: StageTable;
  readonly art: ArtTable;
  readonly tokens: StageTokens;
  /**
   * A frozen page: every idle at rest and every placement at its end, so a picture is the same whenever it is taken.
   */
  readonly frozen: boolean;
  /** A step held at its moment of action: its placements play on the held clock instead of snapping (StageProps). */
  readonly holding?: () => boolean;
  /** The introduction lies over the stage (StageProps.under). */
  readonly under?: () => boolean;
  /** The first lesson's things leave it (StageProps.clears). */
  readonly clears?: () => boolean;
  /** Who is in its first scene stands there already (StageProps.stands). */
  readonly stands?: boolean;
  /** One came back to the page (StageProps.jump). */
  readonly jump?: () => number | null;
  /** How much the stage moves, read every frame. */
  readonly level: () => MotionLevel;
  /** Told who stands in their place whenever that changes (StageProps.onPresent). */
  readonly onPresent: (ids: readonly FigureId[]) => void;
  /** Told how far each fighter on its way to a new place is from it (StageProps.onAway). */
  readonly onAway?: StageProps["onAway"];
  /** Told once, when this stage can draw no more (its renderer threw, or the browser took the graphics and kept them): the page draws the scene without it. */
  readonly onFail: () => void;
};

/** A stage drawn no further than its scene. */
const NO_BLEED = { left: 0, right: 0 } as const;
type Bleed = { readonly left: number; readonly right: number };

/** An idle that moved less than this (in the canvas's pixels) since the last render waits for the next frame. */
const IDLE_STEP = 0.25;
/** Frames that only the idles move come at most this often (ms): 60 a second, on a 120 Hz screen too. */
const AMBIENT_MS = 1000 / 60 - 1;
/**
 * A drawn backdrop is drawn again for a new size once the size has held this long (ms): a drag shows the last one,
 * stretched.
 */
const REDRAW_MS = 120;

export class StageApp {
  private readonly app: Application;
  private readonly deps: StageDeps;
  readonly driver: StageDriver;
  /** Everything drawn, moved over by what the stage bleeds past its scene's left side. */
  private readonly root = new Container();
  /** The backdrop and everything standing on it, which a heavy blow's stage punch moves together. */
  private readonly world = new Container();
  private readonly backdrop = new Sprite();
  private readonly floor = new Container();
  private readonly figures = new Container();
  /** The shade the bottom band stands on, and the cut's dip over the whole stage. */
  private readonly shade = new Sprite();
  private readonly dip = new Graphics();
  private readonly fx: FxLayer;
  private readonly fills: Fills;
  private readonly views = new Map<FigureId, ActorView>();
  private readonly backdrops = new Backdrops();
  private renders = 0;
  private drawnAt = 0;
  /** The idles' own clock: the page's, held through a hit pause at lively. */
  private idleNow = 0;
  private idleHeld = 0;
  private idleSeen = Number.NaN;
  /**
   * A tick is asked for at the end of this frame, after every cue the frame delivered, so a blow lands on its number's
   * frame.
   */
  private late = false;
  /** Something shown changed outside the clock (a scene, a cue, a size, an image), so the next tick renders. */
  private dirty = true;
  private queued = false;
  private idleKey = "";
  private renderedAt = Number.NEGATIVE_INFINITY;
  /** Images still loading, the backdrop and the figures' poses, and whether the stage stands without each. */
  private readonly loading = new Map<Promise<unknown>, boolean>();
  private scene: StageScene | null = null;
  /** The backdrop on the canvas now (its source's key), and the one wanted. */
  private backdropShown = "";
  private backdropWant = "";
  private backdropDrawn = false;
  /** Gives up asking again for the wanted one's picture, which did not come. */
  private askNoMore = (): void => {};
  private redraw: ReturnType<typeof setTimeout> | null = null;
  private made: { readonly at: string; readonly src: BackdropSource } | null = null;
  private destroyed = false;
  /** The page covers the stage (StageScene.hidden): nothing is laid out or drawn. */
  private hidden = false;
  /** The game's own drawing round the figures (stage/scenery.ts), once its module is in; whether it moved this frame. */
  private scenery: Scenery | null = null;
  private rolling = false;
  private scenerySeen = Number.NaN;
  private camera: Camera | null = null;
  private bleed: Bleed = NO_BLEED;
  private size: { readonly width: number; readonly height: number; readonly resolution: number };
  /** Who stands in their place, as the page was last told. */
  private readonly told: Told;
  private readonly graphics: CanvasGraphics;
  private failed = false;

  private constructor(app: Application, deps: StageDeps, size: { readonly width: number; readonly height: number; readonly resolution: number }) {
    this.app = app;
    this.deps = deps;
    this.size = size;
    this.told = new Told(deps.clock, deps.onPresent);
    this.fx = new FxLayer(deps.tokens);
    this.fills = makeFills(deps.tokens);
    const reads = <T>(fn: (v: ActorView, r: NonNullable<ReturnType<StageDriver["director"]["rigs"]["get"]>>) => T | null) => (who: FigureId) => {
      const r = this.driver.director.rigs.get(who);
      const v = this.views.get(who);
      return r === undefined || v === undefined ? null : fn(v, r);
    };
    this.driver = new StageDriver(deps.clock, deps.replay, {
      poses: (art) => deps.table.poses(art),
      looks: (art) => deps.table.looks(art),
      pictured: (art, pose) => deps.art.figure(art, pose) !== null,
      front: (who, pose) => reads((v, r) => v.front(r, pose))(who),
      endUp: (who, pose) => reads((v, r) => v.endUp(r, pose))(who),
      back: (who, pose) => reads((v, r) => v.back(r, pose))(who),
      head: (who, pose) => reads((v, r) => v.headIn(r, pose))(who),
      sway: (who) => (this.scenery !== null && this.rolling ? this.scenery.carry(who) : null),
      seen: (who) => this.views.get(who)?.seen ?? false,
      renamed: (was, who) => {
        const v = this.views.get(was);
        if (v === undefined || this.views.has(who)) return;
        this.views.delete(was);
        this.views.set(who, v);
      },
    });
    // A fight's start on the page: its fighters walk in (director.ts `enters`).
    this.driver.director.enters = true;
    this.driver.stands = deps.stands === true;
    // Figures further back are drawn first.
    this.figures.sortableChildren = true;
    this.dip.rect(0, 0, 1, 1).fill({ color: pixiColor(deps.tokens.shade) });
    this.dip.visible = false;
    this.shade.visible = false;
    // The canvas is blank when the browser gives back the graphics it took (Pixi has built its own on them again by
    // then). Regression (the kit, 2026-12-22): a still stage, its motion off, stayed blank.
    this.graphics = graphicsOf(app.canvas, deps.clock, () => this.invalidate());
    this.world.addChild(this.backdrop, this.floor, this.figures);
    this.root.addChild(this.world, this.shade, this.fx.root, this.dip);
    app.stage.addChild(this.root);
    // A stage that stands on more pages than the fight goes on from one to the next: no cut dips it.
    this.driver.director.dips = (deps.table.pages ?? []).length === 0;
    if (deps.table.scenery !== undefined) {
      void this.track(
        deps.table.scenery().then((make) => {
          if (this.destroyed) return;
          const y = make({ art: deps.art, tokens: deps.tokens });
          this.scenery = y;
          this.world.addChildAt(y.back, 1);
          this.world.addChild(y.front);
          this.placeScenery();
        }),
      ).catch((e: unknown) => console.warn("The game's scenery failed; the backdrop stands", e));
    }
    // The page's clock runs the stage's ticks: every animation frame while time runs, and each step a test takes.
    deps.clock.loop(() => {
      if (this.destroyed || this.failed) return false;
      if (this.graphics.gone()) {
        this.fail("the browser took the graphics away and kept them");
        return false;
      }
      this.tickLate();
      return true;
    });
  }

  /** This stage draws no more, and the page is told, once. */
  private fail(why: unknown): void {
    if (this.failed || this.destroyed) return;
    this.failed = true;
    console.warn("The stage can draw no more; drawing its still pictures", why);
    this.deps.onFail();
  }

  /** A stage on the canvas, or null when WebGL is missing or fails (the fallback draws). */
  static async create(canvas: HTMLCanvasElement, size: { readonly width: number; readonly height: number; readonly resolution: number }, deps: StageDeps): Promise<StageApp | null> {
    try {
      const app = new Application();
      // No ticker: the stage renders itself when its picture changes. Only a renderer that draws a figure's mesh: Pixi's
      // canvas one has none and threw on every frame. Regression (2026-12-22): a browser with no WebGL was given that
      // one, asked for by no name, so its fights showed plates over an empty floor.
      await app.init({ canvas, width: size.width, height: size.height, resolution: size.resolution, autoDensity: false, backgroundAlpha: 0, antialias: true, preference: ["webgl", "webgpu"], autoStart: false });
      return new StageApp(app, deps, size);
    } catch {
      return null;
    }
  }

  /**
   * The stage at a size, standing the scene laid out for it, before the browser paints (BRIEF 5.13: resizing must not
   * pop in). A new size is drawn now: resizing the canvas clears it. The director stands every figure at its new place
   * at once, and a drawn backdrop is stretched to the new size until it is drawn again for it.
   */
  layout(width: number, height: number, resolution: number, scene: StageScene, bleed: Bleed = NO_BLEED): void {
    const wasHidden = this.hidden;
    this.hidden = scene.hidden === true;
    if (this.hidden) return;
    const s = this.size;
    const resized = s.width !== width || s.height !== height || s.resolution !== resolution || this.bleed.left !== bleed.left || this.bleed.right !== bleed.right;
    if (resized) {
      this.size = { width, height, resolution };
      this.bleed = bleed;
      this.driver.director.bleed = bleed;
      this.root.position.x = bleed.left;
      this.app.renderer.resolution = resolution;
      this.app.renderer.resize(width, height);
    }
    this.update(scene, resized, wasHidden);
    if (resized || wasHidden) this.draw1();
  }

  private update(scene: StageScene, resized: boolean, wasHidden: boolean): void {
    this.scene = scene;
    const level = this.deps.level();
    const still = this.driver.place(scene, level === "off", this.deps.replay.progress() !== null, this.deps.under?.() ?? false, this.deps.clears?.() ?? false, this.deps.jump?.() ?? null);
    if (still) this.scenery?.snap();
    // A frozen page shows every placement at its end, unless a step is held at its moment of action; so does a stage
    // shown again, whose figures nobody saw move, and one nobody comes into (stage/driver.ts `place`), which has snapped already.
    if (wasHidden || (this.deps.frozen && !(this.deps.holding?.() ?? false))) {
      this.driver.director.snap(false, wasHidden && !this.deps.frozen ? this.driver.time.now() : null);
      this.scenery?.snap();
    }
    this.fitBackdrop();
    this.fitShade();
    this.placeScenery();
    // A drawn backdrop is drawn again for a new size once the size holds; anything else is asked for now.
    if (resized && this.backdropDrawn && this.backdropShown !== "") this.later();
    else this.wantBackdrop(this.driver.time.now());
    this.invalidate();
    // Who stands in their place, told in the commit that laid the scene out: a figure sent to a new place has its parts
    // wait from the first frame, not one frame later at its new place (ask T7-presence-walk).
    this.tellPage(this.driver.time.now());
  }

  /** Tells the page who stands in their place at `t`, and how far those are from it who go to a new one. */
  private tellPage(t: number): void {
    this.told.carry(this.driver.director.away(t), this.deps.onAway);
    this.told.tell(this.present(t));
  }

  /** Whether the game's own drawing moves at `level`: neither with the motion off nor on a frozen page. */
  private moves(level: MotionLevel): boolean {
    return level !== "off" && !this.deps.frozen;
  }

  /** The scene, handed to the game's own drawing. */
  private placeScenery(): void {
    const s = this.scene;
    if (this.scenery === null || s === null) return;
    const now = { t: this.driver.time.now(), moving: this.moves(this.deps.level()) };
    for (const p of this.scenery.place(s, { left: -this.bleed.left, right: s.rect.w + this.bleed.right, height: s.rect.h }, now)) void this.track(p).catch(() => {});
    this.dirty = true;
  }

  /** The stage as drawn, past the scene's sides: from `x`, `w` wide. */
  private span(s: StageScene): { readonly x: number; readonly w: number } {
    return { x: -this.bleed.left, w: s.rect.w + this.bleed.left + this.bleed.right };
  }

  /** The source the scene's backdrop draws from at the stage's size now, made once a key and size. */
  private source(): BackdropSource | null {
    const s = this.scene;
    if (s === null) return null;
    const size = { w: Math.round(this.span(s).w), h: Math.round(s.rect.h) };
    const at = `${s.backdrop}|${size.w}|${size.h}`;
    if (this.made?.at !== at) this.made = { at, src: backdropSource(this.deps.table, this.deps.art, s.backdrop, size) };
    return this.made.src;
  }

  /** What stands in for the scene's backdrop while its picture does not come: that picture's own small copy where the game has one (art/small.ts), else its drawing. */
  private async standIn(url: string | null): Promise<BackdropSource | null> {
    const small = url === null || (await smallComes(url)) === null ? null : smallAddress(url);
    if (small !== null) return { kind: "picture", url: small };
    const s = this.scene;
    return s === null ? null : placeStandIn(this.deps.table, this.deps.art, s.backdrop, { w: Math.round(this.span(s).w), h: Math.round(s.rect.h) });
  }

  private later(): void {
    if (this.redraw !== null) clearTimeout(this.redraw);
    this.redraw = setTimeout(() => {
      this.redraw = null;
      if (!this.destroyed) this.wantBackdrop(this.driver.time.now());
    }, REDRAW_MS);
  }

  /**
   * The backdrop the stage shows at `t`: the scene's, except before a cut's swap, when it is still the one before (the
   * picture changes in the cut's dark). A picture that does not come is asked for again (art/again.ts), and its stand-in
   * is the place until it has.
   */
  private wantBackdrop(t: number): void {
    const src = this.source();
    if (src === null || this.driver.director.beforeSwap(t)) return;
    const { resolution } = this.size;
    const key = Backdrops.key(src, resolution);
    if (key === this.backdropWant || (key === this.backdropShown && this.backdropWant === "")) return;
    this.askNoMore();
    this.backdropWant = key === this.backdropShown ? "" : key;
    if (this.backdropWant === "") return;
    const show = (b: Backdrop, as: string): void => {
      this.backdrop.texture = b.texture;
      this.backdropShown = as;
      this.backdrops.shown = as;
      this.backdropDrawn = b.drawn;
      this.fitBackdrop();
    };
    const get = async (): Promise<void> => {
      const b = await this.backdrops.load(src, resolution);
      if (this.destroyed || this.backdropWant !== key) return;
      if (b !== null) {
        this.backdropWant = "";
        return show(b, key);
      }
      if (src.kind === "picture") this.askNoMore = again(src.url, () => void this.track(get()));
      const under = await this.standIn(src.kind === "picture" ? src.url : null);
      const drawn = under === null ? null : await this.backdrops.load(under, resolution);
      if (under !== null && drawn !== null && !this.destroyed && this.backdropWant === key) show(drawn, Backdrops.key(under, resolution));
    };
    void this.track(get());
  }

  private fitBackdrop(): void {
    const s = this.scene;
    const t = this.backdrop.texture;
    if (s === null || t === Texture.EMPTY || t.width === 0) return;
    const b = this.deps.table.backdrop(s.backdrop);
    const at = this.span(s);
    const r = coverRect({ w: t.width, h: t.height }, { w: at.w, h: s.rect.h }, this.backdropDrawn, "holds" in b ? b.holds : undefined);
    this.backdrop.position.set(at.x + r.x, r.y - (s.raised ?? 0));
    this.backdrop.setSize(r.w, r.h);
  }

  private fitShade(): void {
    const s = this.scene;
    if (s === null || s.bandTop === null) {
      this.shade.visible = false;
      return;
    }
    const st = shadeStops({ bandTop: s.bandTop, unit: s.rect.h, edge: s.rect.h });
    this.shade.texture = shadeTexture(st, s.rect.h, this.deps.tokens.shade);
    const at = this.span(s);
    this.shade.position.set(at.x, st.top);
    this.shade.setSize(at.w, s.rect.h - st.top);
    this.shade.visible = true;
  }

  /**
   * Something shown changed outside the clock: the next tick renders, on the next animation frame even while time is
   * held.
   */
  private invalidate(): void {
    this.dirty = true;
    if (this.queued || this.destroyed || !this.deps.clock.frozen() || typeof requestAnimationFrame === "undefined") return;
    this.queued = true;
    requestAnimationFrame(() => {
      this.queued = false;
      if (this.dirty && !this.destroyed) this.tick();
    });
  }

  /** Tracks an image load: the stage renders again when it lands. `later`: it stands without it. */
  private track<T>(p: Promise<T>, later = false): Promise<T> {
    this.loading.set(p, later);
    void p.finally(() => {
      this.loading.delete(p);
      this.invalidate();
    });
    return p;
  }

  /** Resolves once every image the stage has asked for has landed and the frame after the last has rendered. */
  ready(): Promise<void> {
    return this.once(() => [...this.loading.keys()]);
  }

  /** The same of those it stands there with: its place and each figure in its idle, and not the poses they strike in. */
  stands(): Promise<void> {
    return this.once(() => [...this.loading].flatMap(([p, later]) => (later ? [] : [p])));
  }

  /** Resolves once a frame has rendered for which nothing of `lacks` is still to come. */
  private async once(lacks: () => readonly Promise<unknown>[]): Promise<void> {
    if (this.redraw !== null) {
      clearTimeout(this.redraw);
      this.redraw = null;
      this.wantBackdrop(this.driver.time.now());
    }
    // A frame laid out asks for the images it draws (the figures' poses load as they are drawn): lay out, wait for what
    // it asked for, and again until a frame asks for nothing new.
    for (let i = 0; i < 20 && !this.destroyed; i++) {
      this.draw1();
      if (lacks().length === 0) return;
      while (lacks().length > 0) await Promise.allSettled(lacks());
    }
  }

  /** Renders one frame now, at the clock's time. */
  draw1(): void {
    this.dirty = true;
    this.tick();
  }

  /**
   * A cue lands: drawn at the end of this frame, with the frame's other cues, so a blow lands on the frame its number
   * shows.
   */
  onCue(d: StageCue): void {
    this.driver.onCue(d);
    if (this.scenery !== null) {
      if (d.snap) this.scenery.snap();
      else if (d.beats.length > 0) {
        const { t, dur } = this.driver.time.of(d);
        for (const b of d.beats) this.scenery.beat(b, t, dur);
      }
    }
    this.invalidate();
    this.tickLate();
  }

  /** How long `who` steps out to strike `at` from where it stands (director.ts `reachMs`). */
  reachMs(who: FigureId, at: FigureId): number {
    return this.destroyed ? 0 : this.driver.director.reachMs(who, at);
  }

  /**
   * Whether every figure stands where the scene puts it now (director.ts `placed`), and, where its parts fade in (any
   * level but off), they are up (told.ts `shown`); a stage taken down holds nothing.
   */
  placed(): boolean {
    if (this.destroyed || this.hidden) return true;
    const t = this.driver.time.now();
    if (!this.driver.director.placed(t) || this.camera !== null) return false;
    return this.deps.level() === "off" || this.told.shown(this.present(t));
  }

  /** How long `who`'s going runs from its defeat beat until it is gone (director.ts `goingMs`). */
  goingMs(who: FigureId, how: FallHow, kill: number | null): number {
    return this.destroyed ? 0 : this.driver.director.goingMs(who, how, kill);
  }

  /** Ticks once at the end of this frame, after every loop of the clock and every cue it delivered. */
  private tickLate(): void {
    if (this.late || this.destroyed) return;
    this.late = true;
    queueMicrotask(() => {
      this.late = false;
      if (!this.destroyed) this.tick();
    });
  }

  private view(who: FigureId): ActorView {
    let v = this.views.get(who);
    if (v === undefined) {
      v = new ActorView(this.deps.tokens);
      this.views.set(who, v);
      this.floor.addChild(v.floor);
      this.figures.addChild(v.root);
    }
    return v;
  }

  /** One tick: lays the frame out and renders it when anything shown changed. */
  private tick(): void {
    const scene = this.scene;
    if (scene === null || this.hidden || this.destroyed || this.failed) return;
    const t = this.driver.time.now();
    const level = this.deps.level();
    const moving = this.driver.director.moving(t);
    const still = !this.moves(level);
    this.rolling = this.scenery !== null && !still;
    if (!this.dirty && !moving && still) return;
    const started = performance.now();
    // The 60-a-second cap is against wall time, so it holds only on a live clock: a held clock's every step is a
    // test's.
    if (!this.dirty && !moving && !this.deps.clock.frozen() && started - this.renderedAt < (this.deps.table.idleEvery ?? AMBIENT_MS)) return;
    const idles = this.layoutFrame(t, level);
    if (!this.dirty && !moving && !this.rolling && idles === this.idleKey) return;
    try {
      this.app.render();
    } catch (error) {
      this.fail(error);
      return;
    }
    this.drawnAt = t;
    this.idleKey = idles;
    this.dirty = false;
    this.renderedAt = started;
    this.renders++;
  }

  /** Lays the frame out at stage time `t`. Returns where the idles stand, a quarter pixel at a time. */
  private layoutFrame(t: number, level: MotionLevel): string {
    const scene = this.scene!;
    const d = this.driver.director;
    d.level = level === "lively" ? "lively" : "light";
    const now = this.idleClock(t, level);
    const idles = !this.deps.frozen;
    let idleKey = "";
    d.prune(t);
    this.frameScenery(t, now, level);
    const lit = d.lit();
    const spots = new Map<FigureId, Spot>();
    for (const [who, v] of this.views) {
      if (d.rigs.has(who)) continue;
      v.destroy();
      this.views.delete(who);
    }
    this.wantBackdrop(t);
    for (const r of d.rigs.values()) {
      const v = this.view(r.who);
      v.load(this.deps.art, r.art, r.poses, r.side === 1 ? "right" : "left", (p, later) => void this.track(p, later));
      if (!v.seen) v.awaited = true;
      else if (v.awaited) {
        v.awaited = false;
        if (idles) d.enter(r.who, t);
      }
      // Its breath starts when it is first drawn, so a room starts out of step whatever the clock reads.
      if (Number.isNaN(r.born)) r.born = now;
      const at = d.sampleOf(r, t, { now, reduced: level === "off", scale: scene.rect.w / 1440, idles, level });
      const s = v.inside(r, at, d.edgeBehind(r, t, at.pose));
      const body = s.body === null ? 0 : (s.body.rise + s.body.nod + s.body.waist) * r.height;
      idleKey += `${Math.round(s.x / IDLE_STEP)},${Math.round((r.height * s.sy) / IDLE_STEP)},${Math.round((r.height * s.rotation) / IDLE_STEP)},${Math.round((r.height * s.skew) / IDLE_STEP)},${Math.round(body / IDLE_STEP)};`;
      v.draw(r, s, this.fills, this.deps.table.pool);
      if (this.scenery !== null) {
        const on = v.dress();
        const whole = on !== null && this.scenery.dress(r.who, { art: r.art, pose: s.pose, w: on.pose.width, h: on.pose.height }, on.layer);
        if (whole !== false) v.bare(whole === "away");
      }
      v.root.zIndex = depthOf(s.ground, r.who === lit, t < r.homing);
      spots.set(r.who, v.spot(s, r));
    }
    // The stage punch: the picture and its figures together, never the page.
    const c = this.camera;
    const z = c?.zoom ?? 1;
    this.world.scale.set(z);
    this.world.position.set(d.punchAt(t) + (c === null ? 0 : c.x * (1 - z)), d.punchDownAt(t) + (c === null ? 0 : c.y * (1 - z)));
    this.fx.root.scale.set(z);
    this.fx.root.position.copyFrom(this.world.position);
    const dip = d.dipAt(t);
    this.dip.visible = dip > 0;
    if (this.dip.visible) {
      this.dip.alpha = dip;
      const at = this.span(scene);
      this.dip.position.x = at.x;
      this.dip.setSize(at.w, scene.rect.h);
    }
    this.fx.draw(t, d.fx, spots, { width: scene.rect.w }, level === "off");
    this.tellPage(t);
    return idleKey;
  }

  /** Moves the game's own drawing on to this frame, reads its camera, and lets the backdrop go once it draws the place. */
  private frameScenery(t: number, now: number, level: MotionLevel): void {
    if (this.scenery === null) return;
    const step = Number.isNaN(this.scenerySeen) ? 0 : now - this.scenerySeen;
    this.scenerySeen = now;
    this.scenery.frame({ now, dt: this.rolling ? Math.max(0, Math.min(SCENERY_STEP_MS, step)) : 0, t, level, moving: this.rolling, where: (who) => this.driver.director.whereIs(who, t), knocks: (who, lands, light) => this.driver.director.knocks(who, lands, light, t), struck: (who, light, up) => this.struck(who, light, up, t) });
    this.camera = this.rolling ? this.scenery.camera() : null;
    this.backdrop.visible = !this.scenery.covers();
  }

  /** Where on its body a blow from over it lands, px right of its feet (`SceneryFrame.struck`). */
  private struck(who: FigureId, light: boolean, up: number, t: number): number {
    const r = this.driver.director.rigs.get(who), v = this.views.get(who);
    if (r === undefined || v === undefined) return 0;
    const s = this.driver.director.sampleOf(r, t, { now: this.idleNow, reduced: true, idles: false, level: "off", scale: (this.scene?.rect.w ?? 1440) / 1440 });
    const spot = v.spot({ ...s, y: r.feetY, sx: 1, sy: 1, ...(light ? {} : { pose: "hit" }) }, r);
    return landsOn({ high: up, over: true }, { ...spot, feetY: r.feetY }).x - s.x;
  }

  /** Who stands in their place at `t`: nobody while the scenery's camera is away from rest, so no plate waits beside a figure drawn elsewhere. */
  private present(t: number): readonly FigureId[] {
    return this.camera === null ? this.driver.director.present(t) : [];
  }

  /**
   * The idles' clock: the page's, except that it holds while the scene stands quiet, and at lively through a hit pause,
   * so the whole room freezes at contact.
   */
  private idleClock(t: number, level: MotionLevel): number {
    const now = this.deps.clock.now();
    const step = Number.isNaN(this.idleSeen) ? 0 : Math.max(0, now - this.idleSeen);
    this.idleSeen = now;
    if (this.scene?.quiet !== undefined || (level === "lively" && this.driver.director.pausedAt(t))) this.idleHeld += step;
    this.idleNow = now - this.idleHeld;
    return this.idleNow;
  }

  /** What the stage shows now (page.ts `StageProbe`), for the motion tests and the test hooks. */
  probe(): StageProbe {
    const t = this.driver.time.now();
    const level = this.deps.level();
    const d = this.driver.director;
    const scale = (this.scene?.rect.w ?? 1440) / 1440;
    return {
      t,
      acting: d.lit(),
      figures: [...d.rigs.values()].map((r) => {
        const view = this.views.get(r.who);
        const at = d.sampleOf(r, t, { now: this.idleNow, reduced: level === "off", idles: !this.deps.frozen, level, scale });
        const s = view?.inside(r, at, d.edgeBehind(r, t, at.pose)) ?? at;
        const height = view?.spot(s, r).height ?? r.height;
        return { id: r.who, pose: s.pose, x: Math.round(s.x * 10) / 10, y: Math.round(s.y * 10) / 10, skew: s.skew, rotation: s.rotation, rise: s.body === null ? 0 : s.body.rise * height, flash: s.flash, alpha: s.alpha, box: view?.box(s, r) ?? null };
      }),
      moving: d.moving(t),
      renders: this.renders,
    };
  }

  /** The stage time of the frame last rendered. */
  drawn(): number {
    return this.drawnAt;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.told.carry(new Map(), this.deps.onAway);
    if (this.redraw !== null) clearTimeout(this.redraw);
    this.askNoMore();
    for (const v of this.views.values()) v.leave();
    this.backdrops.destroy();
    this.scenery?.destroy();
    this.graphics.stop();
    try {
      this.app.destroy(false, { children: true });
    } catch (error) {
      // A renderer that failed may fail again as it is taken down; the page has let it go already.
      if (!this.failed) throw error;
    }
  }
}
