// Draws a StageLook (look.ts) on the stage: the grade as a filter on the plate, the overlays and the Landlord clipped to
// their openings over the plate, the lamps' glows on it, the light behind a case's windows, a plate's props (Dunne's hat on the water), and a level (the
// water, the concrete) over the figures' legs.

import { BlurFilter, ColorMatrixFilter, Container, Graphics, Sprite, Texture } from "pixi.js";
import type { Point } from "../shared/layout/screens.ts";
import type { StageLook } from "./look.ts";
import { gradeMatrix, mixGrade } from "./look.ts";
import { loadPlate } from "./plate.ts";
import { pixiColor, skin } from "../shared/theme/skin.ts";

/** The colours a level is drawn in: the flood's teal water, the pour's grey concrete. */
const L = skin.stage.later;
const LEVEL = { water: { fill: pixiColor(L.water), alpha: 0.5, edge: pixiColor(L.waterEdge) }, concrete: { fill: pixiColor(L.concrete), alpha: 0.88, edge: pixiColor(L.concreteEdge) } } as const;
const LAMP = pixiColor(L.lamp);
const DARK_GLASS = pixiColor(L.glassOut);

const bounds = (poly: readonly Point[]) => {
  const xs = poly.map((p) => p.x);
  const ys = poly.map((p) => p.y);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};

/** How far down its height an overlay has its lit window (fx.mirror_door). */
const OVERLAY_WINDOW = 0.33;

/** One cut-out sprite clipped to a polygon. */
class Clipped {
  readonly root = new Container();
  readonly sprite = new Sprite();
  private readonly mask = new Graphics();
  key = "";
  constructor() {
    this.root.addChild(this.sprite, this.mask);
    this.sprite.mask = this.mask;
  }
  place(poly: readonly Point[], scale: number, anchorBottom: boolean): void {
    const b = bounds(poly);
    this.mask.clear().poly(poly.flatMap((p) => [p.x, p.y])).fill({ color: 0xffffff });
    const t = this.sprite.texture;
    if (t === Texture.EMPTY || t.height === 0) return;
    // Cover the opening's box (an overlay fills its glass); a figure behind it stands on its foot, `scale` of its height.
    const k = (anchorBottom ? b.h / t.height : Math.max(b.w / t.width, b.h / t.height)) * scale;
    this.sprite.scale.set(k);
    this.sprite.anchor.set(0.5, anchorBottom ? 1 : 0);
    // An overlay's lit window comes as near the glass's middle as the overlay can go and still fill the glass.
    const h = t.height * k;
    const top = Math.min(b.y, Math.max(b.y + b.h - h, b.y + b.h / 2 - OVERLAY_WINDOW * h));
    this.sprite.position.set(b.x + b.w / 2, anchorBottom ? b.y + b.h : top);
  }
}

export class LookLayer {
  /** Over the plate, under every figure: the overlays, the Landlord and the lamps. */
  readonly back = new Container();
  /** Over the figures, under the band's shade: the level, and the rite's pieces set on the floor. */
  readonly front = new Container();
  private readonly pieces = new Container();
  /** Over the plate, under the figures and the water: a plate's props, the water's surface across each one's waterline. */
  private readonly props = new Container();
  /** The picture each set piece's sprite shows. */
  private readonly pieceKeys = new WeakMap<Sprite, string>();
  private readonly grade = new ColorMatrixFilter();
  private gradeKey = "";
  private readonly overlays: Clipped[] = [];
  private readonly landlord = new Clipped();
  private readonly lamps = new Graphics();
  /** A case's windows: the light of each lit one, and the dark glass of each put out. */
  private readonly out = new Graphics();
  private readonly lit = new Graphics();
  private readonly glow = new Graphics();
  private readonly level = new Graphics();
  /** Behind every figure: the water's surface about a person who stands in it upstage, cut at their waterline. */
  private readonly wading = new Graphics();
  private look: StageLook | null = null;

  private readonly track: <T>(p: Promise<T>) => Promise<T>;
  private readonly plate: Sprite;

  constructor(track: <T>(p: Promise<T>) => Promise<T>, plate: Sprite) {
    this.track = track;
    this.plate = plate;
    this.back.addChild(this.out, this.glow, this.lit, this.lamps, this.landlord.root, this.props, this.wading);
    this.lamps.blendMode = "add";
    this.lit.blendMode = "add";
    this.glow.blendMode = "add";
    this.glow.filters = [new BlurFilter({ strength: 22, quality: 3 })];
    this.front.addChild(this.level, this.pieces);
  }

  /** Lays the look out, the plate's filter included. */
  draw(look: StageLook, act: number): void {
    const plate = this.plate;
    this.look = look;
    const g = mixGrade(look.grade, look.night);
    const key = g === null ? "" : JSON.stringify(g);
    if (key !== this.gradeKey) {
      this.gradeKey = key;
      if (g !== null) this.grade.matrix = gradeMatrix(g) as typeof this.grade.matrix;
      plate.filters = g === null ? [] : [this.grade];
    }
    while (this.overlays.length < look.overlays.length) {
      const c = new Clipped();
      this.overlays.push(c);
      this.back.addChildAt(c.root, 0);
    }
    this.overlays.forEach((c, n) => {
      const o = look.overlays[n];
      c.root.visible = o !== undefined;
      if (o === undefined) return;
      this.texture(c, o.key, act);
      c.place(o.poly, 1, false);
    });
    const l = look.landlord;
    this.landlord.root.visible = l !== null;
    if (l !== null) {
      this.texture(this.landlord, "scene/landlord", act);
      // Far back in the glass at first; each time it leans closer it fills more of it.
      this.landlord.place(l.poly, 0.45 + 0.5 * l.near, true);
    }
    this.lamps.clear();
    for (const p of look.lamps) {
      this.lamps.circle(p.x, p.y, p.r).fill({ color: LAMP, alpha: 0.22 });
      this.lamps.circle(p.x, p.y, p.r * 0.45).fill({ color: LAMP, alpha: 0.35 });
    }
    this.drawWindows(look);
    this.drawPieces(look, act);
    this.drawProps(look, act);
    this.level.clear();
    this.wading.clear();
    const v = look.level;
    if (v !== null && v.top < v.floor) {
      const c = LEVEL[v.kind];
      this.level.rect(v.x0, v.top, v.x1 - v.x0, v.floor - v.top).fill({ color: c.fill, alpha: c.alpha });
      this.level.rect(v.x0, v.top, v.x1 - v.x0, 2).fill({ color: c.edge, alpha: 0.8 });
      // The surface a wading figure stands in, under it: the figure stops at its waterline, so the water seems to close
      // over the rest (scene.ts wadeIn). Drawn behind the figures, so one standing downstage of them hides it.
      for (const w of v.wading ?? []) {
        const pad = (w.x1 - w.x0) * 0.06;
        const deep = Math.max(6, (w.x1 - w.x0) * 0.05);
        this.wading.rect(w.x0 - pad, w.top, w.x1 - w.x0 + 2 * pad, deep).fill({ color: c.fill, alpha: c.alpha });
        this.wading.rect(w.x0 - pad, w.top, w.x1 - w.x0 + 2 * pad, 2).fill({ color: c.edge, alpha: 0.8 });
      }
    }
  }

  /** The case's windows (look.ts `windows`): a lit one spills a little on the wall round it, and one put out is the night's own glass. */
  private drawWindows(look: StageLook): void {
    for (const g of [this.out, this.lit, this.glow]) g.clear();
    for (const w of look.windows) {
      const shape = w.glass.flatMap((p) => [p.x, p.y]);
      if (!w.lit) {
        this.out.poly(shape).fill({ color: DARK_GLASS, alpha: 0.94 });
        continue;
      }
      this.glow.poly(shape).fill({ color: LAMP, alpha: 0.5 });
      this.lit.poly(shape).fill({ color: LAMP, alpha: 0.12 });
    }
  }

  /** What the look drew, for the checks: each overlay's key and whether its art is in, the Landlord, the lamps, the level, the set pieces. */
  probe(): { readonly overlays: readonly string[]; readonly landlord: boolean; readonly lamps: number; readonly level: string | null; readonly levelBoxes: number | null; readonly levelTop: number | null; readonly graded: boolean; readonly pieces: readonly string[]; readonly props: readonly string[] } {
    const l = this.look;
    // The level as drawn (K5's check: it matches the meter both ways): the meter's boxes it is drawn at, and its top.
    const drawn = (c: Container) => c.children.filter((x) => x.visible && (x as Sprite).texture !== Texture.EMPTY).map((x) => x.label);
    return { overlays: this.overlays.filter((c) => c.root.visible && c.sprite.texture !== Texture.EMPTY).map((c) => c.key), landlord: this.landlord.root.visible && this.landlord.sprite.texture !== Texture.EMPTY, lamps: l?.lamps.length ?? 0, level: l?.level?.kind ?? null, levelBoxes: l?.level?.boxes ?? null, levelTop: l?.level?.top ?? null, graded: this.gradeKey !== "", pieces: drawn(this.pieces), props: drawn(this.props) };
  }

  /**
   * A plate's props (look.ts `props`), each its own picture: its waterline at its `y`, three quarters down the picture
   * (the quarter under it is under the water, which the level's tint covers), tipped by its tilt.
   */
  private drawProps(look: StageLook, act: number): void {
    while (this.props.children.length < look.props.length) {
      const s = new Sprite();
      s.anchor.set(0.5, 0.75);
      this.props.addChild(s);
    }
    this.props.children.forEach((c, n) => {
      const sprite = c as Sprite;
      const p = look.props[n];
      sprite.visible = p !== undefined;
      if (p === undefined) return;
      if (this.pieceKeys.get(sprite) !== p.key) {
        this.pieceKeys.set(sprite, p.key);
        sprite.label = p.key;
        sprite.texture = Texture.EMPTY;
        void this.track(loadPlate(p.key, act)).then((t) => {
          if (t === null || this.pieceKeys.get(sprite) !== p.key || this.back.destroyed) return;
          sprite.texture = t.texture;
          if (this.look !== null) this.drawProps(this.look, act);
        });
      }
      const t = sprite.texture;
      if (t === Texture.EMPTY || t.width === 0) return;
      sprite.scale.set(p.w / t.width);
      sprite.rotation = (p.tilt * Math.PI) / 180;
      sprite.position.set(p.x, p.y);
    });
  }

  /** The rite's pieces on the floor at their marks (look.ts `pieces`), each its own picture standing on its foot. */
  private drawPieces(look: StageLook, act: number): void {
    while (this.pieces.children.length < look.pieces.length) {
      const s = new Sprite();
      s.anchor.set(0.5, 1);
      this.pieces.addChild(s);
    }
    this.pieces.children.forEach((c, n) => {
      const sprite = c as Sprite;
      const p = look.pieces[n];
      sprite.visible = p !== undefined;
      if (p === undefined) return;
      if (this.pieceKeys.get(sprite) !== p.key) {
        this.pieceKeys.set(sprite, p.key);
        sprite.label = p.kind;
        sprite.texture = Texture.EMPTY;
        void this.track(loadPlate(p.key, act)).then((t) => {
          if (t === null || this.pieceKeys.get(sprite) !== p.key || this.front.destroyed) return;
          sprite.texture = t.texture;
          if (this.look !== null) this.drawPieces(this.look, act);
        });
      }
      const t = sprite.texture;
      if (t === Texture.EMPTY || t.height === 0) return;
      sprite.scale.set(p.h / t.height);
      sprite.position.set(p.x, p.foot);
    });
  }

  private texture(c: Clipped, key: string, act: number): void {
    if (c.key === key) return;
    c.key = key;
    c.sprite.texture = Texture.EMPTY;
    void this.track(loadPlate(key, act)).then((p) => {
      // A picture that loads after the stage was torn down (Esc out of the ending onto the account) draws nothing: its
      // graphics are gone, and drawing them threw "Cannot read properties of null (reading 'clear')" (gfx:input,
      // cutscene.spec.ts, about one run in two, 2026-12-13).
      if (p === null || c.key !== key || p.status !== "real" || this.back.destroyed) return;
      c.sprite.texture = p.texture;
      if (this.look !== null) this.draw(this.look, act);
    });
  }
}
