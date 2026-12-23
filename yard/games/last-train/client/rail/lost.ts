// A carriage that leaves the train keeps its own paint. A loose one tumbles back through the grass in cut pieces, and a
// hooked one hangs from the crane that is on the stage. All sprites and polygon masks are pooled before the first beat.

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Going, Standing } from "./parts.ts";
import type { Outline, Outlines } from "./outline.ts";

const MAX = 8;
const SCRAPS = 6;
const LOOSE_MS = 350;
const HOOK_MS = 200;

type Scrap = { readonly sprite: Sprite; readonly mask: Graphics };
type Gone = {
  readonly root: Container;
  readonly sprite: Sprite;
  readonly empty: Sprite;
  readonly scraps: readonly Scrap[];
  who: FigureId;
  kind: string;
  at: number;
  stand: Standing;
  crane: FigureId | null;
  emptyReady: boolean;
  active: boolean;
};

function maskOf(i: number): Graphics {
  const g = new Graphics();
  // The path is filled from the carriage painting when an outline is assigned. Each pool slot gets a different cut.
  const x = (i - 2.5) * 18;
  const y = (i % 2 === 0 ? -1 : 1) * 15;
  g.poly([x - 42, y - 16, x + 27, y - 23, x + 48, y + 8, x + 8, y + 28, x - 47, y + 18]);
  g.visible = false;
  return g;
}

function maskFor(mask: Graphics, o: Outline, i: number): void {
  const w = o.art.width;
  const h = o.art.height;
  const cx = o.art.left + w * ((i + 0.46) / SCRAPS) - o.art.feetX;
  const cy = o.art.top + h * (0.42 + (i % 3) * 0.08) - o.art.bottom;
  const rw = w * (0.095 + (i % 2) * 0.018);
  const rh = h * (0.14 + (i % 3) * 0.018);
  mask.clear().poly([
    cx - rw,
    cy - rh * 0.55,
    cx + rw * 0.7,
    cy - rh,
    cx + rw,
    cy + rh * 0.1,
    cx + rw * 0.18,
    cy + rh,
    cx - rw * 1.05,
    cy + rh * 0.55,
  ]);
}

function spriteOf(): Sprite {
  const s = new Sprite(Texture.EMPTY);
  s.visible = false;
  return s;
}

function emptyAt(s: Sprite, o: Outline, p: Standing): void {
  s.anchor.set(o.art.feetX / o.art.width, o.art.bottom / o.art.height);
  s.scale.set(p.w / Math.max(1, o.art.right - o.art.left));
  s.position.set(p.x, p.y);
  s.rotation = p.turn;
}

function placeSprite(s: Sprite, o: Outline, at: Standing): void {
  s.anchor.set(o.art.feetX / o.art.width, o.art.bottom / o.art.height);
  s.scale.set(at.h / Math.max(1, o.art.bottom - o.art.top));
  s.position.set(at.x, at.y);
  s.rotation = at.turn;
}

export class Lost {
  readonly back = new Container();
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly pool: Gone[];

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    this.pool = Array.from({ length: MAX }, () => {
      const root = new Container();
      const sprite = spriteOf();
      const empty = spriteOf();
      root.addChild(empty, sprite);
      const scraps = Array.from({ length: SCRAPS }, (_, i) => {
        const mask = maskOf(i);
        const scrap = spriteOf();
        scrap.mask = mask;
        root.addChild(mask, scrap);
        return { sprite: scrap, mask };
      });
      root.visible = false;
      this.front.addChild(root);
      return { root, sprite, empty, scraps, who: "", kind: "", at: 0, stand: { id: "", art: "", x: 0, y: 0, w: 0, h: 0, turn: 0 }, crane: null, emptyReady: false, active: false };
    });
  }

  start(kind: string, who: FigureId, at: number, stand: Standing | null, figures: readonly Standing[]): void {
    if (stand === null) return;
    const o = this.outlines.of(stand.art);
    if (o === null) return;
    const empty = this.outlines.of("car_empty");
    const item = this.pool.find((x) => !x.active);
    if (item === undefined) return;
    item.who = who;
    item.kind = kind;
    item.at = at;
    item.stand = { ...stand };
    item.crane = figures.find((s) => s.art.includes("hook_car") || s.art.includes("her_hook"))?.id ?? null;
    item.sprite.texture = o.art.texture ?? Texture.EMPTY;
    placeSprite(item.sprite, o, item.stand);
    item.sprite.alpha = 1;
    if (empty !== null) {
      item.empty.texture = empty.art.texture ?? Texture.EMPTY;
      emptyAt(item.empty, empty, item.stand);
      item.empty.alpha = 1;
      item.empty.visible = true;
      item.emptyReady = true;
    } else {
      item.empty.visible = false;
      item.emptyReady = false;
    }
    const wholeScale = item.stand.h / Math.max(1, o.art.bottom - o.art.top);
    for (let i = 0; i < item.scraps.length; i++) {
      const scrap = item.scraps[i]!;
      scrap.sprite.texture = o.art.texture ?? Texture.EMPTY;
      scrap.sprite.anchor.set(o.art.feetX / o.art.width, o.art.bottom / o.art.height);
      scrap.sprite.scale.set(wholeScale * 0.56);
      scrap.sprite.position.set(item.stand.x, item.stand.y);
      scrap.mask.position.set(item.stand.x, item.stand.y);
      scrap.mask.scale.copyFrom(scrap.sprite.scale);
      maskFor(scrap.mask, o, i);
      scrap.sprite.visible = false;
      scrap.mask.visible = false;
    }
    item.active = true;
    item.root.visible = true;
  }

  hides(who: FigureId, moving: boolean): boolean {
    return moving && this.pool.some((x) => x.active && x.who === who);
  }

  frame(g: Going): void {
    const now = g.stage ?? g.clock;
    for (const item of this.pool) {
      if (!item.active) continue;
      const age = now - item.at;
      const max = item.kind === "hook" ? HOOK_MS : LOOSE_MS;
      if (!g.moving || age > max + 100) {
        item.root.visible = false;
        item.active = false;
        continue;
      }
      if (item.kind === "hook") this.drawHook(item, age, g);
      else this.drawLoose(item, age, g);
    }
  }

  private drawLoose(item: Gone, age: number, g: Going): void {
    const p = item.stand;
    const o = this.outlines.of(p.art);
    if (o === null) return;
    const u = Math.max(0, Math.min(1, age / LOOSE_MS));
    item.sprite.visible = age < LOOSE_MS;
    item.empty.visible = item.emptyReady;
    if (item.emptyReady) {
      item.empty.position.set(p.x, p.y);
      item.empty.rotation = p.turn + 0.05 * Math.sin(u * Math.PI * 1.5) * (1 - u);
    }
    item.sprite.position.set(p.x + 170 * u * g.scale, p.y + 170 * u * u * g.scale);
    item.sprite.rotation = p.turn - 1.05 * u;
    item.sprite.alpha = 1 - 0.15 * u;
    for (let i = 0; i < item.scraps.length; i++) {
      const scrap = item.scraps[i]!;
      const q = Math.max(0, (age - 35 - i * 12) / 290);
      scrap.sprite.visible = q > 0 && q < 1;
      scrap.mask.visible = scrap.sprite.visible;
      if (!scrap.sprite.visible) continue;
      scrap.sprite.position.set(p.x + (i - 2.5) * 30 * g.scale + 72 * q * g.scale, p.y + 16 + 115 * q * q * g.scale);
      scrap.mask.position.copyFrom(scrap.sprite.position);
      scrap.sprite.rotation = (i % 2 === 0 ? 1 : -1) * q * 2.8;
      scrap.mask.rotation = scrap.sprite.rotation;
      scrap.sprite.alpha = 1 - q;
      scrap.sprite.scale.set((p.h / Math.max(1, o.art.bottom - o.art.top)) * (0.56 - 0.14 * q));
      scrap.mask.scale.copyFrom(scrap.sprite.scale);
    }
  }

  private drawHook(item: Gone, age: number, g: Going): void {
    const crane = item.crane === null ? null : g.standing.find((s) => s.id === item.crane);
    const p = item.stand;
    const u = Math.max(0, Math.min(1, age / HOOK_MS));
    // Both crane paintings put their hook at the left end, so the carried copy follows that point as the crane walks home.
    const hx = crane === undefined || crane === null ? p.x + 230 * g.scale : crane.x - crane.w * 0.42;
    const hy = crane === undefined || crane === null ? p.y - 170 * g.scale : crane.y - crane.h * 0.36;
    const eased = u * u * (3 - 2 * u);
    item.empty.visible = item.emptyReady;
    if (item.emptyReady) {
      item.empty.position.set(p.x, p.y);
      item.empty.rotation = p.turn;
    }
    item.sprite.visible = true;
    item.sprite.position.set(p.x + (hx - p.x) * eased, p.y - 26 * g.scale + (hy - p.y + 26 * g.scale) * eased);
    item.sprite.rotation = p.turn + 0.08 * Math.sin(u * Math.PI);
    item.sprite.alpha = 1;
    for (const scrap of item.scraps) {
      scrap.sprite.visible = false;
      scrap.mask.visible = false;
    }
  }

  clear(): void {
    for (const item of this.pool) {
      item.active = false;
      item.root.visible = false;
    }
  }

  destroy(): void {
    this.clear();
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
  }
}
