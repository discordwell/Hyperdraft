// A carriage leaving the train keeps its own painting. Its copy and the cut scraps are pooled before the first beat.

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Going, Standing } from "./parts.ts";
import type { Outline, Outlines } from "./outline.ts";

const MAX = 8;
const SCRAPS = 6;
const LOOSE_MS = 420;
const SCRAP_START = 35;
const SCRAP_MS = 360;
const HOOK_X = 0.46;
const HOOK_Y = 0.12;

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
  const x = (i - 2.5) * 180;
  const y = i % 2 === 0 ? -160 : -55;
  g.poly([x - 170, y - 70, x + 120, y - 100, x + 190, y + 30, x + 20, y + 110, x - 190, y + 80]);
  g.visible = false;
  return g;
}

function spriteOf(): Sprite { const s = new Sprite(Texture.EMPTY); s.visible = false; return s; }

function emptyAt(s: Sprite, o: Outline, p: Standing): void {
  s.anchor.set(o.art.feetX / o.art.width, o.art.bottom / o.art.height);
  s.scale.set(p.w / Math.max(1, o.art.right - o.art.left));
  s.position.set(p.x, p.y); s.rotation = p.turn;
}

function placeSprite(s: Sprite, o: Outline, at: Standing): void {
  s.anchor.set(o.art.feetX / o.art.width, o.art.bottom / o.art.height);
  s.scale.set(at.h / Math.max(1, o.art.bottom - o.art.top));
  s.position.set(at.x, at.y); s.rotation = at.turn;
}

/** The Hangman's painted hook is at the left tip of its arm, just above the carriage it carries. */
export function hookCarriageTop(crane: { readonly x: number; readonly y: number; readonly width: number; readonly height: number }, carriage: Standing, age: number): { readonly x: number; readonly y: number; readonly turn: number } {
  return {
    x: crane.x - crane.width * HOOK_X,
    y: crane.y - crane.height * HOOK_Y,
    turn: carriage.turn + 0.05 * Math.sin((age / 420) * Math.PI * 2),
  };
}

export class Lost {
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly pool: Gone[];

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    this.pool = Array.from({ length: MAX }, () => {
      const root = new Container();
      const sprite = spriteOf(); const empty = spriteOf(); root.addChild(empty, sprite);
      const scraps = Array.from({ length: SCRAPS }, (_, i) => {
        const mask = maskOf(i); const scrap = spriteOf(); scrap.mask = mask; root.addChild(mask, scrap); return { sprite: scrap, mask };
      });
      root.visible = false; this.front.addChild(root);
      return { root, sprite, empty, scraps, who: "", kind: "", at: 0, stand: { id: "", art: "", x: 0, y: 0, w: 0, h: 0, turn: 0 }, crane: null, emptyReady: false, active: false };
    });
  }

  start(kind: string, who: FigureId, at: number, stand: Standing | null, figures: readonly Standing[]): void {
    if (stand === null) return;
    const o = this.outlines.of(stand.art);
    if (o === null) return;
    const empty = this.outlines.of("car_empty");
    const item = this.pool.find((x) => !x.active); if (item === undefined) return;
    item.who = who; item.kind = kind; item.at = at; item.stand = { ...stand };
    item.crane = figures.find((s) => s.art.includes("hook_car") || s.art.includes("her_hook"))?.id ?? null;
    item.sprite.texture = o.art.texture ?? Texture.EMPTY; placeSprite(item.sprite, o, item.stand); item.sprite.alpha = 1;
    if (empty !== null) { item.empty.texture = empty.art.texture ?? Texture.EMPTY; emptyAt(item.empty, empty, item.stand); item.empty.alpha = 1; item.empty.visible = true; item.emptyReady = true; }
    else { item.empty.visible = false; item.emptyReady = false; }
    const wholeScale = item.stand.h / Math.max(1, o.art.bottom - o.art.top);
    for (const scrap of item.scraps) {
      scrap.sprite.texture = o.art.texture ?? Texture.EMPTY;
      scrap.sprite.anchor.set(o.art.feetX / o.art.width, o.art.bottom / o.art.height);
      scrap.sprite.scale.set(wholeScale * 0.56); scrap.sprite.position.set(item.stand.x, item.stand.y); scrap.sprite.rotation = item.stand.turn;
      scrap.mask.position.set(item.stand.x, item.stand.y); scrap.mask.scale.set(wholeScale * o.art.width / 1000); scrap.mask.rotation = item.stand.turn;
      scrap.sprite.visible = false; scrap.mask.visible = false;
    }
    item.active = true; item.root.visible = true;
  }

  hides(who: FigureId, moving: boolean): boolean { return moving && this.pool.some((x) => x.active && x.who === who); }

  frame(g: Going): void {
    const now = g.stage ?? g.clock;
    for (const item of this.pool) {
      if (!item.active) continue;
      if (!g.moving) { item.root.visible = false; item.active = false; continue; }
      if (item.kind === "hook") this.drawHook(item, now - item.at, g);
      else this.drawLoose(item, now - item.at, g);
    }
  }

  private drawLoose(item: Gone, age: number, g: Going): void {
    const p = item.stand; const o = this.outlines.of(p.art); if (o === null) return;
    const u = Math.max(0, Math.min(1, age / LOOSE_MS)); item.sprite.visible = age < LOOSE_MS; item.empty.visible = item.emptyReady;
    if (item.emptyReady) {
      item.empty.position.set(p.x, p.y + 5 * Math.sin(u * Math.PI * 1.5) * (1 - u) * g.scale);
      item.empty.rotation = p.turn + 0.08 * Math.sin(u * Math.PI * 1.5) * (1 - u);
    }
    item.sprite.position.set(p.x + 190 * u * g.scale, p.y + 190 * u * u * g.scale); item.sprite.rotation = p.turn - 1.05 * u; item.sprite.alpha = 1;
    for (let i = 0; i < item.scraps.length; i++) {
      const scrap = item.scraps[i]!; const q = Math.max(0, (age - SCRAP_START - i * 12) / SCRAP_MS); const final = q > 0.83 ? (1 - q) / 0.17 : 1;
      scrap.sprite.visible = q > 0 && q < 1; scrap.mask.visible = scrap.sprite.visible; if (!scrap.sprite.visible) continue;
      scrap.sprite.position.set(p.x + (i - 2.5) * 34 * g.scale + 82 * q * g.scale, p.y + 14 + 130 * q * q * g.scale);
      scrap.mask.position.copyFrom(scrap.sprite.position); scrap.sprite.rotation = (i % 2 === 0 ? 1 : -1) * q * 2.8; scrap.mask.rotation = scrap.sprite.rotation;
      scrap.sprite.alpha = 1; scrap.sprite.scale.set((p.h / Math.max(1, o.art.bottom - o.art.top)) * (0.56 - 0.14 * q) * final); scrap.mask.scale.copyFrom(scrap.sprite.scale);
    }
    if (age >= LOOSE_MS) { item.root.visible = false; item.active = false; }
  }

  private drawHook(item: Gone, age: number, g: Going): void {
    const crane = item.crane === null ? null : g.standing.find((s) => s.id === item.crane);
    const craneDrawn = item.crane === null ? null : g.drawn?.(item.crane);
    const p = item.stand;
    const cx = craneDrawn?.x ?? crane?.x;
    const cy = craneDrawn?.y ?? crane?.y;
    const cw = craneDrawn?.width ?? crane?.w;
    const ch = craneDrawn?.height ?? crane?.h;
    const hx = cx === undefined || cw === undefined ? p.x : cx - cw * HOOK_X;
    const hy = cy === undefined || ch === undefined ? p.y - 170 * g.scale : cy - ch * HOOK_Y;
    const turn = p.turn + 0.05 * Math.sin((age / 420) * Math.PI * 2);
    item.empty.visible = item.emptyReady; if (item.emptyReady) { item.empty.position.set(p.x, p.y); item.empty.rotation = p.turn; }
    item.sprite.visible = true;
    // The hook has already reached the carriage when contact is shown. The small lift is the bite leaving the flatcar.
    item.sprite.position.set(hx, hy + p.h); item.sprite.rotation = turn;
    item.sprite.alpha = 1;
    for (const scrap of item.scraps) { scrap.sprite.visible = false; scrap.mask.visible = false; }
  }

  clear(): void { for (const item of this.pool) { item.active = false; item.root.visible = false; } }
  destroy(): void { this.clear(); this.front.destroy({ children: true }); }
}
