// The first night as it comes down over the garden, and Wren who walks on through it (../first-night.ts has its times). The
// garden and the ground of the first fight go past behind her at her own pace, so that she stays where she stands on the
// page and is, at the end of it, to the pixel where the fight has her on its own ground.

import type { Size, StageScene } from "../../../../packages/shell/src/game.ts";
import { NIGHT_STEPS, type Night } from "../first-night.ts";
import { HERO } from "../shape.tsx";
import { Actor } from "./actor.ts";
import type { Stamp } from "./batch.ts";
import { figure } from "./cast.ts";
import { surface } from "./paint.ts";
import { BLOCK, unitOf } from "./rooms.ts";
import { standWren } from "./stage.ts";
import type { Raster } from "./voxels.ts";
import { REST, between, type Body } from "./wren.ts";

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const both = (u: number) => u*u*(3-2*u);

/** A step of hers, in her cells, and how far off the page's side she comes from where she stood nowhere on it. */
const STEP = 24, OFF = 16;
/** Her knees give, and she is off her ledge: how high (cells) at the most. */
const GIVES: Body = { ...REST, y: -4.5, lean: 12, nod: 6, twist: 6, hx: 6, hy: 10, gx: -9, gy: 9, s2: 10 };
const LEAPS: Body = { ...REST, yaw: 40, look: 46, lean: 6, y: 1.5, fx: 6, fy: 3, ft: 12, bx: -5, by: 1, bt: 26, hx: 7, hy: 17, gx: -4, gy: 17, s1: -110, s2: -60 };
const HIGH = 9;
/** The night comes down in so many strips. */
const STRIPS = 28;

/** The page by night: the ground of the fight, its cut face from `top` down in blocks of `block` px, and the rock her hand will stand before, `band`, from there down in cells of `cell` px. */
export type Ground = { readonly behind: Raster; readonly face: Raster; readonly top: number; readonly block: number; readonly rock: Raster; readonly band: number; readonly cell: number };

/** All of it in one picture as large as the page. */
export function nightPicture({ behind, face, top, block, rock, band, cell: px }: Ground, page: Size, rect: Size): HTMLCanvasElement {
  const el = document.createElement("canvas"), unit = unitOf(rect), cell = block/BLOCK;
  [el.width, el.height] = [Math.round(page.w), Math.round(page.h)];
  const ctx = el.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(surface(behind), 0, rect.h-behind.h*unit, behind.w*unit, behind.h*unit);
  ctx.drawImage(surface(face), 0, top, face.w*cell, face.h*cell);
  ctx.drawImage(surface(rock), 0, band, rock.w*px, rock.h*px);
  return el;
}

type Picture = CanvasImageSource & { readonly width: number; readonly height: number };
/** `image` laid over the page `x` px aside, and turned over in the gap that leaves at the side it left. */
function aside(ctx: CanvasRenderingContext2D, image: Picture, x: number, { w, h }: Size, y = 0, high = h) {
  const sy = (y/h)*image.height, sh = (high/h)*image.height;
  ctx.drawImage(image, 0, sy, image.width, sh, x, y, w, high);
  if (x === 0) return;
  ctx.save();
  ctx.translate(x > 0 ? x : 2*w+x, 0);
  ctx.scale(-1, 1);
  if (x > 0) ctx.drawImage(image, 0, sy, (x/w)*image.width, sh, 0, y, x, high);
  else ctx.drawImage(image, (1+x/w)*image.width, sy, (-x/w)*image.width, sh, w+x, y, -x, high);
  ctx.restore();
}
export class FirstNight {
  private readonly actor: Actor;
  private readonly far: number;
  private readonly view: { readonly unit: number; readonly k: number };
  private readonly feet: { readonly x: number; readonly y: number };
  private readonly page: Size;
  private readonly sits: boolean;
  readonly night: Night;

  /** `scene`: the fight's, as it opens. `sits`: whether she is on her ledge, or comes onto the page from its side. */
  constructor(night: Night, scene: StageScene, page: Size, sits: boolean) {
    const she = scene.figures.find(f => f.id === HERO)!, unit = unitOf(scene.rect), k = Math.max(1, Math.round(she.height/unit))/figure("hero").h, cell = unit*k;
    this.night = night;
    this.page = page;
    this.sits = sits;
    this.view = { unit, k };
    this.feet = she.feet;
    this.far = sits ? NIGHT_STEPS*STEP*cell : she.feet.x+OFF*cell;
    this.actor = new Actor({ home: she.feet.x, tall: she.height, cell, spots: [], foe: () => null, foes: () => [] });
    this.actor.comes(she.feet.x-this.far, night.goes, night.there-night.goes);
  }

  /** Draws the moment `t` over the page: `day`, what stands behind it, where that goes past; `dark`, the page by night, once it is here. */
  draw(ctx: CanvasRenderingContext2D, stamp: Stamp, t: number, day: Picture | null, dark: Picture | null) {
    const { night: n, page } = this, x = this.actor.x(t), left = this.sits ? this.feet.x-x : 0, gone = this.sits ? this.far-left : 0;
    ctx.globalAlpha = 1;
    if (day !== null && gone > 0) aside(ctx, day, -gone, page);
    if (dark !== null) for (let i = 0; i < STRIPS; i++) {
      const y = Math.round(i*page.h/STRIPS), high = Math.round((i+1)*page.h/STRIPS)-y, alpha = both(clamp((t-n.dark-n.low*i/(STRIPS-1))/n.falls));
      if (alpha === 0) break;
      ctx.globalAlpha = alpha;
      aside(ctx, dark, left, page, y, high);
    }
    if (!this.sits && t < n.goes) return;
    standWren(stamp, this.body(t), this.actor.hands(t), this.sits ? this.feet.x : x, this.feet.y-this.up(t), this.view, 0, 1, this.feet.y);
  }

  /** How far off the ground she is as she leaves her ledge, and how she holds herself. */
  private up(t: number): number {
    const v = clamp((this.leaves(t)-.4)/.6);
    return this.sits ? HIGH*4*v*(1-v)*this.actor.ground.cell : 0;
  }
  private leaves(t: number): number { return clamp((t-this.night.up)/Math.max(1, this.night.goes-this.night.up)); }
  private body(t: number): Body {
    if (t >= this.night.goes) return this.actor.busy(t) ? this.actor.body(t) : REST;
    const u = this.leaves(t);
    return u < .4 ? between(REST, GIVES, both(u/.4)) : between(GIVES, LEAPS, both(clamp((u-.4)/.35)));
  }
}
