import { useLayoutEffect, useRef } from "react";
import type { StageProps, StageProbe } from "../../../../packages/shell/src/game.ts";
import { StageDriver } from "../../../../packages/shell/src/stage/driver.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { stageResolution } from "../../../../packages/shell/src/stage/resolution.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { INK as I, stageInk, type Lighting } from "../skin.tsx";
import { onGrid } from "./cast.ts";
import { unitOf, room } from "./rooms.ts";
import { chamber, doorstep, entrance, homeyard, titleHero } from "./world.ts";
import type { Fx } from "../../../../packages/shell/src/stage/director.ts";
import { batch, type Stamp } from "./batch.ts";
import { Raster, cached } from "./voxels.ts";

// The title and reward use these surfaces directly. The fight uploads
// each distinct surface to the GPU once per sheet.
const surfaces = new WeakMap<Raster, Map<Lighting, HTMLCanvasElement>>();
function surface(r: Raster, light: Lighting = 0) {
  const variants = surfaces.get(r) ?? new Map<Lighting, HTMLCanvasElement>();
  const existing = variants.get(light);
  if (existing) return existing;
  const canvas = document.createElement("canvas");
  canvas.width = r.w;
  canvas.height = r.h;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(r.w, r.h);
  r.pixels.forEach((ink, i) => {
    if (!ink) return;
    const color = parseInt(stageInk(ink, light).slice(1), 16);
    image.data[4*i] = color >>> 16;
    image.data[4*i+1] = (color >>> 8) & 255;
    image.data[4*i+2] = color & 255;
    image.data[4*i+3] = 255;
  });
  ctx.putImageData(image, 0, 0);
  variants.set(light, canvas);
  surfaces.set(r, variants);
  return canvas;
}

const solid = cached(12, ink => {
  const r = new Raster(1, 1);
  r.fill(0, 0, 1, 1, ink);
  return surface(r);
});

/**
 * The voxel stage's buffer for a box `w` by `h` at the app's `scale`, on a screen of `dpr`. On a phone it takes the shell's
 * phone cap for a stage the harness reads as 3D (a canvas[data-cinema], packages/shell/gfx/resize.ts), so the four places
 * that compute it agree (the YARD kit, delve-merge, 2026-12-20: it took the desk's cap, two pixels a point on a phone of
 * three). The desk keeps the lane's own call, as it was.
 */
export function bufferSize(w: number, h: number, scale: number, form: Form, dpr: number): { readonly width: number; readonly height: number } {
  const ratio = form === "phone" ? stageResolution(dpr || 1, scale, "phone", "three", w) : stageResolution(dpr || 1, scale);
  return { width: Math.max(1, Math.round(w*ratio)), height: Math.max(1, Math.round(h*ratio)) };
}

function size(canvas: HTMLCanvasElement, w: number, h: number, scale: number, form: Form = "desk") {
  const { width, height } = bufferSize(w, h, scale, form, devicePixelRatio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

const shadow = cached(24, key => {
  const span = Number(key);
  const r = new Raster(span+6, Math.ceil(span/4)+6, { x: 0, y: Math.ceil(span/4), cell: 0 });
  r.box(0,0,0,span,1,9,I.coal,"bed",-8);
  return surface(r);
});

function drawFigure(stamp: Stamp, key: string, pose: string, x: number, y: number, height: number, unit: number,
  light: Lighting = 0, alpha = 1, rise = 0, ground = y) {
  const r = onGrid(key,pose,Math.max(1,Math.round(height/unit)));
  const w = r.w*unit, h = r.h*unit;
  const box = { x: Math.round(x/unit-r.w/2)*unit, y: Math.round((y-rise)/unit-r.h)*unit, w, h };
  const s = shadow(String(Math.round(r.w*.64)));
  stamp(s, Math.round(x/unit-s.width/2)*unit, Math.round(ground/unit-s.height*.7)*unit, s.width*unit, s.height*unit, alpha*.54);
  stamp(surface(r, light), box.x, box.y, w, h, alpha);
  return box;
}

// Contact marks are short-lived clusters of square chips. Use the director's
// own strike clock, including hit pause and the motion-off setting.
function contact(stamp: Stamp, figures: StageProbe["figures"], fx: readonly Fx[], now: number) {
  for (const f of fx) {
    if (now < f.t0 || now >= f.t1) continue;
    const target = figures.find(p => p.id === f.who);
    if (!target?.box) continue;
    const unit = Math.max(2, Math.round(target.box.h / 30));
    const progress = (now - f.t0)/(f.t1 - f.t0);
    if (f.kind === "guard" || f.kind === "impact") {
      const x = Math.round(target.x - f.toward*target.box.w*.31);
      const y = Math.round(target.y - f.high*target.box.h);
      if (f.kind === "guard") {
        stamp(solid(I.guard),x-2*unit,y-4*unit,4*unit,3*unit);
        stamp(solid(I.guard),x-5*unit,y,4*unit,3*unit);
        stamp(solid(I.guard),x+unit,y,4*unit,3*unit);
      } else {
        const reach = Math.round((.15+progress)*f.size);
        for (const i of [-1,1]) for (const j of [-1,1]) {
          stamp(solid(j > 0 ? I.amber : I.lamp),x+i*reach,y+j*reach,unit,unit);
        }
      }
    } else if (f.kind === "throw") {
      const to = figures.find(p => p.id === f.to);
      if (!to?.box) continue;
      const x = target.x + (to.x-target.x)*progress;
      const y = target.y - target.box.h*.55 + (target.box.h-to.box.h)*progress*.55;
      stamp(solid(I.slateLight),Math.round(x),Math.round(y-80*progress*(1-progress)),3*unit,3*unit);
    }
  }
}

/** The scenes painted whole behind a page: the title's mine entrance, the reward room, Tansy's door, and the house at night. */
type Scene = "title" | "reward" | "trader" | "rest";

/**
 * A scene as wide as its page's shape; `clear`, the share of the width a page's own things take, for the trader's. The
 * rest's: the share free at its left, and at its right the forge's (`right`).
 */
function sceneRaster(scene: Scene, w: number, h: number, clear: number, right: number) {
  if (scene === "title") return entrance(w, h);
  if (scene === "reward") return chamber(w, h);
  if (scene === "rest") return homeyard(w, h, Math.floor(w*clear), Math.floor(w*right));
  return doorstep(w, h, Math.max(0, Math.floor(w*(1-clear)/2)));
}

function Scenery({ scene, clear = 0, right = 0 }: { scene: Scene; clear?: number; right?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const form = useForm();
  useLayoutEffect(() => {
    const el = canvas.current!;
    function paint() {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      size(el, w, h, 1, form);
      const ctx = el.getContext("2d")!;
      ctx.setTransform(el.width/w, 0, 0, el.height/h, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const stamp: Stamp = (image, x, y, width, height, opacity = 1) => {
        ctx.globalAlpha = opacity;
        ctx.drawImage(image, x, y, width, height);
      };
      const world = sceneRaster(scene, Math.round(168*w/h), 168, clear, right);
      stamp(surface(world), 0, 0, w, h);
      if (scene === "title") drawFigure(stamp, "hero", "idle", w*titleHero.x, h*titleHero.y, h*titleHero.height, h/168);
    }
    paint();
    const resize = new ResizeObserver(paint);
    resize.observe(el);
    return () => resize.disconnect();
  }, [scene, clear, right, form]);
  return <canvas ref={canvas} data-cinema={scene} aria-hidden="true" style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated" }} />;
}

export function Descent() {
  return <Scenery scene="title" />;
}

/** A scene under a page's own things, in none of their room. */
function Behind(props: { readonly scene: Scene; readonly clear?: number; readonly right?: number }) {
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: -1 }}><Scenery scene={props.scene} clear={props.clear ?? 0} right={props.right ?? 0} /></div>;
}

export function RewardRoom() {
  return <Behind scene="reward" />;
}

/**
 * ADDENDUM-13 item 3 (2026-12-20): Tansy's place behind her shelves, the house's door and her handcart at night
 * (world.ts `doorstep`). `clear`: the share of the page's width her shelves take, which the door and the cart stand outside.
 */
export function TraderRoom(props: { readonly clear: number }) {
  return <Behind scene="trader" clear={props.clear} />;
}

/** The house at night, Keld's forge in its yard (world.ts `homeyard`; 2026-12-22): `left` and `right`, the shares of the page's width free at its left and taken by the forge at its right. */
export function RestYard(props: { readonly left: number; readonly right: number }) {
  return <Behind scene="rest" clear={props.left} right={props.right} />;
}

// StageDriver owns the replay clock and motion, including skips and arrivals.
// Resize, placement and the first draw all happen before the browser paints.
export function Theatre(props: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const place = useRef(() => {});
  const { rect, backdrop } = props.scene;
  useLayoutEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl2", { alpha: false, depth: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error("Cannot start the mine stage");
    let gpu = batch(gl);
    const { clock, replay, table } = latest.current;
    const driver = new StageDriver(clock, replay, { poses: table.poses, looks: table.looks, pictured: () => true });
    const { director, time } = driver;
    director.enters = true;
    let active = true, shown = "", renders = 0;
    let facts: StageProbe;
    let background: HTMLCanvasElement;
    function draw() {
      const p = latest.current;
      const level = levelOf(p.motion()), reduced = level === "off";
      const now = time.now();
      const { w, h } = p.scene.rect;
      size(el, w, h, p.scale, p.form);
      gpu.begin(w, h);
      const unit = unitOf(p.scene.rect);
      const rw = Math.ceil(w/unit), rh = Math.ceil(h/unit);
      if (background?.width !== rw || background.height !== rh) {
        const act = backdrop.includes("stair") ? "salt" : backdrop.includes("hall") ? "hall" : "fell";
        background = surface(room(act, rw, rh));
      }
      gpu.stamp(background, 0, h-rh*unit, rw*unit, rh*unit);
      director.level = reduced ? "light" : level;
      director.prune(now);
      const figures = Array.from(director.rigs.values(), rig => {
        if (Number.isNaN(rig.born)) rig.born = now;
        const s = director.sampleOf(rig, now, { now, reduced, idles: !p.frozen && !reduced, level, scale: w/1440 });
        const rise = (s.body?.rise ?? 0)*rig.height;
        const pose = rig.kind === "down" ? "defeat" : s.pose;
        const x = s.x + director.punchAt(now), y = s.y + director.punchDownAt(now);
        const shade = Math.round(Math.min(0,s.value-1)*9 - s.rim*4);
        const light = s.flash ? "flash" : s.stone ? "stone" : Math.max(-8,shade);
        const box = drawFigure(gpu.stamp, rig.art, pose, x, y, rig.height, unit, light, s.alpha, rise, s.ground);
        // Poses move the joints on the model lattice. The canvas itself
        // remains upright through a strike or recoil.
        return { id: rig.who, pose, x, y, skew: 0, rotation: 0, rise, flash: s.flash, alpha: s.alpha, box };
      });
      if (!reduced) contact(gpu.stamp, figures, director.fx, now);
      gpu.flush();
      facts = { t: now, acting: director.lit(), figures, moving: director.moving(now), renders: ++renders };
      const ids = director.present(now);
      if (shown !== ids.join("|")) {
        shown = ids.join("|");
        p.onPresent(ids);
      }
    }
    const lost = (e: Event) => e.preventDefault();
    const restore = () => {
      gpu = batch(gl);
      draw();
    };
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", restore);
    place.current = () => {
      const p = latest.current;
      driver.place(p.scene, levelOf(p.motion()) === "off", replay.progress() !== null);
      if (p.frozen && !p.holding?.()) director.snap();
      draw();
    };
    replay.setReach((who, target) => director.reachMs(who, target));
    replay.setGoing((who, how, kill) => director.goingMs(who, how, kill));
    replay.setPlaced(() => director.placed(time.now()));
    const off = replay.subscribe(cue => { driver.onCue(cue); draw(); });
    place.current();
    latest.current.onApi({ ready: async () => {}, probe: () => facts, draw });
    let last = 0;
    clock.loop(() => {
      if (!active) return false;
      const idle = !latest.current.frozen && levelOf(latest.current.motion()) !== "off";
      if (facts.moving || director.moving(time.now()) || (idle && clock.now()-last >= 50)) {
        draw();
        last = clock.now();
      }
      return true;
    });
    return () => {
      active = false;
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", restore);
      gpu.dispose();
      off();
      replay.setReach(null);
      replay.setGoing(null);
      replay.setPlaced(null);
      latest.current.onApi(null);
    };
  }, [backdrop]);
  useLayoutEffect(() => place.current(), [props.scene, props.scale]);
  return <div data-region="stage" aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden" }}>
    <canvas ref={canvas} data-cinema="fight" style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated" }} />
  </div>;
}

export const mineStyle = `
  .mine-title{position:absolute;inset:0;background:${I.coal};color:${I.paper}}
  .mine-title h1{font:900 70px/1 Georgia,serif!important;letter-spacing:.04em;color:${I.gold};text-shadow:0 5px ${I.bark}}
  .mine-title [data-words=story]{line-height:1.55;max-width:380px!important}
  .mine-title button{background:${I.peat}!important;border:2px solid ${I.brass}!important;border-radius:0!important;color:${I.paper}!important;letter-spacing:.14em}
  .mine-title button:hover,.mine-title button:focus-visible{background:${I.oak}!important}
  .mine-title h2{font:900 48px/1 Georgia,serif!important;letter-spacing:.04em;color:${I.gold};text-shadow:0 4px ${I.bark}}
  .mine-title button[data-selected=true]{background:${I.oak}!important;border-color:${I.gold}!important}
  .mine-title .small{line-height:1.55;text-shadow:0 2px ${I.bark}}
`;

/**
 * The title's style on a phone (views.tsx `AtTheEntrance`): the desk's, its buttons lit by a hover only where a pointer
 * rests (a finger's tap left one lit), and its words and buttons at a phone's sizes. The desk's is the lane's own,
 * unchanged. Regression (delve-merge, 2026-12-20): the phone's rules were written into the desk's style too, and the
 * desk's title markup was no longer the lane's.
 */
export const minePhoneStyle = mineStyle.replace(
  `  .mine-title button:hover,.mine-title button:focus-visible{background:${I.oak}!important}\n`,
  `  .mine-title button:focus-visible{background:${I.oak}!important}
  @media (hover:hover){.mine-title button:hover{background:${I.oak}!important}}
`,
) + `  [data-form="phone"] .mine-title h1{font-size:32px!important;letter-spacing:.02em;text-shadow:0 2px ${I.bark}}
  [data-form="phone"] .mine-title h2{font-size:26px!important;letter-spacing:.02em;text-shadow:0 2px ${I.bark}}
  [data-form="phone"] .mine-title [data-words=story]{font-size:13px;line-height:1.35;max-width:300px!important}
  [data-form="phone"] .mine-title [data-region=title]{flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:10px!important}
  [data-form="phone"] .mine-title [data-region=title]>.col{flex:none!important;gap:6px!important}
  [data-form="phone"] .mine-title [data-region=title]>.col:nth-child(2){flex-direction:row!important;flex-wrap:wrap!important;min-width:0!important;gap:8px!important}
  [data-form="phone"] .mine-title button{min-width:0!important;padding:0 12px!important;font-size:13px!important;letter-spacing:.08em}
`;
