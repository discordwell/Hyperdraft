import { useLayoutEffect, useRef } from "react";
import type { StageProps, StageProbe } from "../../../../packages/shell/src/game.ts";
import { StageDriver } from "../../../../packages/shell/src/stage/driver.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { stageResolution } from "../../../../packages/shell/src/stage/resolution.ts";
import { INK as I } from "../skin.tsx";
import { figure } from "./cast.ts";
import { BLOCK, pitch, room } from "./rooms.ts";
import { chamber, entrance } from "./world.ts";
import type { Raster } from "./voxels.ts";

// Upload each projection once. The whole stage is then one blit for the room
// plus a shadow and a blit per actor. No GPU extensions or image decoding.
const surfaces = new WeakMap<Raster, HTMLCanvasElement>();
function surface(r: Raster) {
  const existing = surfaces.get(r);
  if (existing) return existing;
  const canvas = document.createElement("canvas");
  canvas.width = r.w;
  canvas.height = r.h;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(r.w, r.h);
  r.pixels.forEach((ink, i) => {
    if (!ink) return;
    const color = parseInt(ink.slice(1), 16);
    image.data[4*i] = color >>> 16;
    image.data[4*i+1] = (color >>> 8) & 255;
    image.data[4*i+2] = color & 255;
    image.data[4*i+3] = 255;
  });
  ctx.putImageData(image, 0, 0);
  surfaces.set(r, canvas);
  return canvas;
}

function size(canvas: HTMLCanvasElement, w: number, h: number, scale: number) {
  const ratio = stageResolution(devicePixelRatio || 1, scale);
  const width = Math.max(1, Math.round(w*ratio)), height = Math.max(1, Math.round(h*ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(width/w, 0, 0, height/h, 0, 0);
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

function drawFigure(ctx: CanvasRenderingContext2D, key: string, pose: string, x: number, y: number, height: number, value: number, alpha: number, flash: boolean) {
  const unit = height / figure(key).h;
  const r = figure(key, pose);
  const w = Math.round(r.w*unit), h = Math.round(r.h*unit);
  const box = { x: Math.round(x-w/2), y: Math.round(y-h), w, h };
  ctx.save();
  ctx.globalAlpha = alpha * .54;
  ctx.fillStyle = I.coal;
  ctx.fillRect(Math.round(x-w*.39), Math.round(y-unit), Math.round(w*.78), Math.max(2, Math.round(unit)));
  ctx.globalAlpha = alpha;
  if (flash) ctx.filter = "brightness(190%)";
  else if (value < 1) ctx.filter = `brightness(${value})`;
  ctx.drawImage(surface(r), box.x, box.y, w, h);
  ctx.restore();
  return box;
}

function Scenery({ title }: { title: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const el = canvas.current!;
    function paint() {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      const ctx = size(el, w, h, 1);
      const world = (title ? entrance : chamber)(Math.round(168*w/h), 168);
      ctx.drawImage(surface(world), 0, 0, w, h);
      if (title) drawFigure(ctx, "hero", "idle", w*.733, h*.85, h*.58, 1, 1, false);
    }
    paint();
    const resize = new ResizeObserver(paint);
    resize.observe(el);
    return () => resize.disconnect();
  }, [title]);
  return <canvas ref={canvas} data-cinema={title ? "title" : "reward"} aria-hidden="true" style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated" }} />;
}

export function Descent() {
  return <Scenery title />;
}

export function RewardRoom() {
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: -1 }}><Scenery title={false} /></div>;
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
      const ctx = size(el, w, h, p.scale);
      const k = BLOCK / pitch(p.scene.rect);
      const rw = Math.round(w*k), rh = Math.round(h*k);
      if (background?.width !== rw || background.height !== rh) {
        const act = backdrop.includes("stair") ? "salt" : backdrop.includes("hall") ? "hall" : "fell";
        background = surface(room(act, rw, rh));
      }
      ctx.drawImage(background, 0, 0, w, h);
      director.level = reduced ? "light" : level;
      director.prune(now);
      const figures = Array.from(director.rigs.values(), rig => {
        if (Number.isNaN(rig.born)) rig.born = now;
        const s = director.sampleOf(rig, now, { now, reduced, idles: !p.frozen && !reduced, level, scale: w/1440 });
        const rise = (s.body?.rise ?? 0)*rig.height;
        const pose = rig.kind === "down" ? "defeat" : s.pose;
        const box = drawFigure(ctx, rig.art, pose, s.x + director.punchAt(now), s.y + director.punchDownAt(now) - rise,
          rig.height*s.sy, rig.dark ? .62 : s.value, s.alpha, s.flash);
        return { id: rig.who, pose, x: s.x, y: s.y, skew: s.skew, rotation: s.rotation, rise, flash: s.flash, alpha: s.alpha, box };
      });
      facts = { t: now, acting: director.lit(), figures, moving: director.moving(now), renders: ++renders };
      const ids = director.present(now);
      if (shown !== ids.join("|")) {
        shown = ids.join("|");
        p.onPresent(ids);
      }
    }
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
`;
