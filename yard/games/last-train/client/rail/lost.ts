// A carriage leaving the train keeps its own painting. Its copy and its cut scraps are pooled before the first beat.

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { BARE } from "../layout.tsx";
import { ART } from "../shape.tsx";
import { INK } from "../skin.tsx";
import type { Going, Standing } from "./parts.ts";
import type { Outline, Outlines } from "./outline.ts";

const MAX = 8;
const SCRAPS = 5;
const LOOSE_MS = 420;
const SCRAP_MS = 420;
const HOOK_MS = 200;
const SET_DOWN_MS = 160;
const HOOK_FROM_LEFT = 0.04;
const REST_HOOK_Y = 0.5;
const LUNGE_HOOK_Y = 0.12;
const CONTACT_MS = 100;
const RETURN_START_MS = CONTACT_MS + 40;
const RETURN_MS = 350;

const craneOf = (figures: readonly Standing[]): FigureId | null => {
  const crane = figures.find((s) => s.art.includes("hook_car"));
  if (crane !== undefined) return crane.id;
  const widow = figures.find((s) => s.art.includes("her_hook"));
  if (widow !== undefined) return widow.id;
  return figures.find((s) => s.art.includes("hangman"))?.id ?? null;
};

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
  homeAt: number | null;
  homeFromScale: number;
  homeTargetScale: number;
  lastHookX: number;
  lastHookY: number;
  lastHookTurn: number;
  replaced: boolean;
  active: boolean;
};

function maskOf(i: number): Graphics {
  const g = new Graphics();
  const x = (i - 2) * 230;
  const y = i % 2 === 0 ? -360 : -185;
  g.poly([x - 145, y - 105, x + 125, y - 130, x + 165, y + 12, x + 42, y + 120, x - 165, y + 76]).fill({ color: INK.white });
  g.visible = true;
  return g;
}

function spriteOf(): Sprite {
  const s = new Sprite(Texture.EMPTY);
  s.visible = false;
  return s;
}

function placeSprite(s: Sprite, o: Outline, at: Standing): void {
  s.anchor.set(o.art.feetX / o.art.width, o.art.bottom / o.art.height);
  s.scale.set(at.h / Math.max(1, o.art.bottom - o.art.top));
  s.position.set(at.x, at.y);
  s.rotation = at.turn;
}

/** The hook is at the left end of the crane arm. The carriage crosses it a third of its height down. */
export function hookCarriageTop(crane: { readonly x: number; readonly y: number; readonly width: number; readonly height: number; readonly turn?: number }, carriage: Standing, age: number): { readonly x: number; readonly y: number; readonly turn: number } {
  const inLunge = Math.max(0, Math.min(1, age / CONTACT_MS));
  const home = Math.max(0, Math.min(1, (age - RETURN_START_MS) / RETURN_MS));
  const fraction = age < RETURN_START_MS
    ? REST_HOOK_Y + (LUNGE_HOOK_Y - REST_HOOK_Y) * inLunge
    : LUNGE_HOOK_Y + (REST_HOOK_Y - LUNGE_HOOK_Y) * home;
  return {
    x: crane.x - crane.width * (0.5 - HOOK_FROM_LEFT),
    y: crane.y - crane.height * fraction - carriage.h / 3,
    turn: (crane.turn ?? 0) + carriage.turn + 0.05 * Math.sin((age / 420) * Math.PI * 2),
  };
}

export class Lost {
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly pool: Gone[];
  private readonly hidden = new Set<FigureId>();

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    this.pool = Array.from({ length: MAX }, () => {
      const root = new Container();
      const sprite = spriteOf();
      const empty = spriteOf();
      const scraps = Array.from({ length: SCRAPS }, (_, i) => {
        const mask = maskOf(i);
        const scrap = spriteOf();
        scrap.mask = mask;
        return { sprite: scrap, mask };
      });
      root.addChild(empty, scraps[0]!.mask, sprite, scraps[0]!.sprite);
      for (let i = 1; i < scraps.length; i++) root.addChild(scraps[i]!.mask, scraps[i]!.sprite);
      root.visible = false;
      this.front.addChild(root);
      return {
        root,
        sprite,
        empty,
        scraps,
        who: "",
        kind: "",
        at: 0,
        stand: { id: "", art: "", x: 0, y: 0, w: 0, h: 0, turn: 0 },
        crane: null,
        homeAt: null,
        homeFromScale: 1,
        homeTargetScale: 1,
        lastHookX: 0,
        lastHookY: 0,
        lastHookTurn: 0,
        replaced: false,
        active: false,
      };
    });
  }

  start(kind: string, who: FigureId, at: number, stand: Standing | null, figures: readonly Standing[]): void {
    if (stand === null) return;
    const outline = this.outlines.of(stand.art);
    if (outline === null) return;
    const item = this.pool.find((x) => !x.active);
    if (item === undefined) return;
    item.who = who;
    this.hidden.add(who);
    item.kind = kind;
    item.at = at;
    item.stand = { ...stand };
    item.crane = craneOf(figures);
    item.homeAt = null;
    item.homeFromScale = item.sprite.scale.x;
    item.homeTargetScale = item.sprite.scale.x;
    item.replaced = false;
    item.lastHookX = stand.x;
    item.lastHookY = stand.y - stand.h / 3;
    item.lastHookTurn = stand.turn;
    item.sprite.texture = outline.art.texture ?? Texture.EMPTY;
    placeSprite(item.sprite, outline, item.stand);
    item.sprite.alpha = 1;
    const empty = this.outlines.of(ART.flat);
    if (empty !== null) {
      item.empty.texture = empty.art.texture ?? Texture.EMPTY;
      item.empty.anchor.set(empty.art.feetX / empty.art.width, empty.art.bottom / empty.art.height);
      item.empty.scale.set((item.stand.w * BARE) / Math.max(1, empty.art.right - empty.art.left));
      item.empty.position.set(item.stand.x, item.stand.y);
      item.empty.rotation = item.stand.turn;
    } else item.empty.texture = Texture.EMPTY;
    item.empty.visible = false;
    for (const scrap of item.scraps) {
      scrap.sprite.texture = outline.art.texture ?? Texture.EMPTY;
      scrap.sprite.anchor.set(outline.art.feetX / outline.art.width, outline.art.bottom / outline.art.height);
      scrap.sprite.scale.set(item.stand.h / Math.max(1, outline.art.bottom - outline.art.top) * 1.15);
      scrap.sprite.position.set(item.stand.x, item.stand.y);
      scrap.sprite.rotation = item.stand.turn;
      scrap.mask.position.set(item.stand.x, item.stand.y);
      scrap.mask.scale.set(item.stand.h / Math.max(1, outline.art.bottom - outline.art.top) * 1.15);
      scrap.mask.rotation = item.stand.turn;
      scrap.sprite.visible = false;
      scrap.mask.visible = false;
    }
    item.active = true;
    item.root.visible = true;
  }

  hides(who: FigureId, _moving: boolean): boolean {
    return this.hidden.has(who);
  }

  reconcile(figures: readonly Standing[]): void {
    // Keep the old shell rig hidden while the scene still reports the same carriage. A replacement flatcar releases it.
    const present = new Map(figures.map((figure) => [figure.id, figure.art] as const));
    for (const item of this.pool) {
      if (item.stand.id === "") continue;
      const art = present.get(item.who);
      if (art !== undefined && art !== item.stand.art) this.hidden.delete(item.who);
      if (art !== undefined && art !== item.stand.art) item.replaced = true;
    }
  }

  frame(g: Going): void {
    const now = g.stage ?? g.clock;
    for (const item of this.pool) {
      if (!item.active) continue;
      const age = now - item.at;
      if (item.kind === "hook") {
        this.drawHook(item, age, g);
        continue;
      }
      this.drawLoose(item, age, g);
    }
  }

  private hide(item: Gone): void {
    item.active = false;
    item.root.visible = false;
    item.sprite.visible = false;
    item.empty.visible = false;
    for (const scrap of item.scraps) {
      scrap.sprite.visible = false;
      scrap.mask.visible = false;
    }
  }

  private drawLoose(item: Gone, age: number, g: Going): void {
    const p = item.stand;
    const outline = this.outlines.of(p.art);
    if (outline === null) return;
    const u = Math.max(0, Math.min(1, age / LOOSE_MS));
    const final = u > 1 - 100 / LOOSE_MS ? (1 - u) / (100 / LOOSE_MS) : 1;
    item.empty.visible = !item.replaced && age < LOOSE_MS && item.empty.texture !== Texture.EMPTY;
    item.empty.position.set(p.x, p.y + 3 * Math.sin(u * Math.PI * 1.5) * g.scale);
    item.empty.rotation = p.turn + 0.045 * Math.sin(u * Math.PI * 1.5);
    item.empty.alpha = 1;
    item.sprite.visible = age < LOOSE_MS && final > 0;
    item.sprite.position.set(p.x + 420 * u * g.scale, p.y + 680 * u * u * g.scale);
    item.sprite.rotation = p.turn - 1.05 * u;
    item.sprite.alpha = 1;
    item.sprite.scale.set((p.h / Math.max(1, outline.art.bottom - outline.art.top)) * final);
    for (let i = 0; i < item.scraps.length; i++) {
      const scrap = item.scraps[i]!;
      const q = Math.max(0, Math.min(1, age / SCRAP_MS));
      const finalScrap = q > 1 - 100 / SCRAP_MS ? (1 - q) / (100 / SCRAP_MS) : 1;
      const side = i % 2 === 0 ? -1 : 1;
      const spread = (i - 2) * 70 * g.scale;
      scrap.sprite.visible = q < 1 && finalScrap > 0;
      scrap.mask.visible = scrap.sprite.visible;
      scrap.sprite.alpha = 1;
      scrap.mask.alpha = 1;
      scrap.sprite.position.set(p.x + spread + side * 220 * q * g.scale, p.y - 20 * g.scale + side * 110 * q * g.scale + 300 * q * q * g.scale);
      scrap.mask.position.copyFrom(scrap.sprite.position);
      scrap.sprite.rotation = p.turn + side * (0.6 + 2.4 * q);
      scrap.mask.rotation = scrap.sprite.rotation;
      scrap.sprite.scale.set((p.h / Math.max(1, outline.art.bottom - outline.art.top)) * (1.15 - 0.22 * q) * finalScrap);
      scrap.mask.scale.copyFrom(scrap.sprite.scale);
    }
    if (age >= LOOSE_MS) this.hide(item);
  }

  private drawHook(item: Gone, age: number, g: Going): void {
    const crane = item.crane === null ? null : g.standing.find((s) => s.id === item.crane) ?? null;
    const drawn = item.crane === null ? null : g.drawn?.(item.crane) ?? null;
    const p = item.stand;
    const outline = this.outlines.of(p.art);
    if (crane === null && drawn === null) {
      item.sprite.position.set(item.lastHookX, item.lastHookY + p.h * 2 / 3);
      item.sprite.rotation = item.lastHookTurn;
      item.sprite.visible = true;
      item.empty.visible = false;
      return;
    }
    const source = drawn === null ? { x: crane!.x, y: crane!.y, width: crane!.w, height: crane!.h, turn: crane!.turn } : drawn;
    const rest = crane !== null && (drawn === null
      || (Math.abs(drawn.x - crane.x) < Math.max(16, crane.w * 0.08)
        && Math.abs(drawn.y - crane.y) < Math.max(16, crane.h * 0.08)));
    if (rest && age >= HOOK_MS && item.homeAt === null) {
      item.homeAt = g.stage ?? g.clock;
      if (outline !== null) item.homeTargetScale = crane!.w * 0.62 / Math.max(1, outline.art.right - outline.art.left);
      item.homeFromScale = item.sprite.scale.x;
    }
    // Train motion is independent of the replay. Keep the load on the crane while the replay is presenting the act,
    // and remove it on the first settled frame after the page has folded the event.
    const hook = hookCarriageTop({ x: source.x, y: source.y, width: source.width, height: source.height, turn: source.turn }, p, age);
    item.lastHookX = hook.x;
    item.lastHookY = hook.y;
    item.lastHookTurn = hook.turn;
    const homeAge = item.homeAt === null ? -1 : Math.max(0, (g.stage ?? g.clock) - item.homeAt);
    const u = homeAge < 0 ? 0 : Math.min(1, homeAge / SET_DOWN_MS);
    if (u > 0 && crane !== null && outline !== null) {
      const targetScale = item.homeTargetScale;
      const targetX = crane.x;
      const targetY = crane.y - crane.h * 0.12;
      const eased = u * u * (3 - 2 * u);
      item.sprite.scale.set(item.homeFromScale + (targetScale - item.homeFromScale) * eased);
      item.sprite.position.set(hook.x + (targetX - hook.x) * eased, hook.y + p.h * 2 / 3 + (targetY - (hook.y + p.h * 2 / 3)) * eased);
      item.sprite.rotation = p.turn * (1 - eased);
    } else {
      const lift = age < 100 ? 20 * (1 - Math.max(0, age) / 100) : 0;
      item.sprite.position.set(hook.x, hook.y + p.h * 2 / 3 - lift);
      item.sprite.rotation = hook.turn;
    }
    item.sprite.visible = true;
    item.sprite.alpha = 1;
    item.empty.visible = false;
    for (const scrap of item.scraps) {
      scrap.sprite.visible = false;
      scrap.mask.visible = false;
    }
  }

  clear(): void {
    this.hidden.clear();
    for (const item of this.pool) this.hide(item);
  }

  destroy(): void {
    this.clear();
    this.front.destroy({ children: true });
  }
}
