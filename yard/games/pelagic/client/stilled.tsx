// The water of a hunt that is won, on the page after it (the frame of 2026-12-23: "After a hunt no page, no headline: the
// hunt's water stays, the beaten hunter lies in it"). It is the hunt's own: its canvases go on where they are
// (board/left.ts), the one that was beaten lies as it fell, her own swim home, and she makes room for those who come to her.
// She looks at whatever is pointed at, and holds an arm out to it.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { stageResolution } from "../../../packages/shell/src/stage/resolution.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { ARM } from "../content/keys.ts";
import { spent } from "../skin/cephalopods.ts";
import { depthOf } from "../skin/places.ts";
import { coast, svg } from "../skin/sea.ts";
import { makesWebgl2 } from "../skin/theatre.ts";
import { lostNow } from "./bar.tsx";
import { costsArm } from "./ends.ts";
import type { Cast, Figure } from "./board/cast.ts";
import { castFlat, eyeMark, onSheet } from "./board/cast.ts";
import type { Beaten, Solid } from "./board/left.ts";
import { lainIn, lying, takes } from "./board/left.ts";
import type { Measure, Pt } from "./board/measure.ts";
import { clamp, lerp } from "./board/measure.ts";
import { RIDER, WHISK, gripOn, ridesOn } from "./board/parting.ts";
import type { Moving } from "./board/scene.ts";
import { LATE, follow } from "./board/scene.ts";
import { eyeAt, sizeOf } from "./board/size.ts";
import { shut } from "./board/skin-paint.ts";
import { paintKept } from "./board/skin-parting.ts";
import { heldOut } from "./board/skin-works.ts";
import { solidOn } from "./board/stage.tsx";
import type { Model } from "./shape.tsx";
import { FIG } from "./shape.tsx";

/** The sea is drawn this seldom, in ms, and the breath of those in it (as the hunt's stage has them). */
const EVERY = { sea: 90, breath: 30 } as const;
/** How long each of her own is on its way out of the water, s. */
const GOES = 0.7;
/** And an arm of hers on its way back to her. */
const BACK = 0.85;
/** How long what was painted in the hunt's water is seen yet, ms: the sand he threw up, his bubbles, the places in it. */
const PAINT_MS = 260;
/** How much of its light the one that was beaten loses, and in how many seconds: it is none of those who can be taken. */
const SHADE = { by: 0.26, secs: 0.7 } as const;

const fill = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" } as const;

/** Her eyes toward a place, as her rig takes them (board/scene.ts `looks`). */
const eyesTo = (her: Pt, at: Pt | null): Pt => (at === null ? { x: 0, y: 0 } : { x: clamp((at.x - her.x - 200) / 420, -1, 1), y: clamp((her.y - 40 - at.y) / 260, -1, 1) });

/** One on its way out of the water, `t` seconds after it set out: to the left (`to` 0), where she came from, or off to the right (the water's width). Null once it is out. */
function away(f: Figure, t: number, to: number): Figure | null {
  const k = t / GOES, way = to === 0 ? -1 : 1, was = 1 - clamp(k * 5), { strike, coil, recoil } = f.motion;
  if (k >= 1) return null;
  return { ...f, x: f.x + way * k * k * (Math.abs(to - f.x) + 260), y: f.y - 30 * k * (1 - k), f: lerp(f.f, way, clamp(k * 6)), rot: f.rot * (1 - k), motion: { ...f.motion, t: f.motion.t + 2.4 * t, strike: strike * was, coil: coil * was, recoil: recoil * was } };
}

/** An arm of hers that stood by her to the end, `t` seconds after: it swims to where it was, and is small as it gets there. Null once she has it. */
function homeToHer(f: Figure, t: number, to: Pt): Figure | null {
  const k = t / BACK, e = k * k * (3 - 2 * k);
  if (k >= 1) return null;
  return { ...f, x: lerp(f.x, to.x, e), y: lerp(f.y, to.y, e) - 46 * Math.sin(Math.PI * k), h: f.h * lerp(1, 0.7, e), rot: lerp(f.rot, 0.5, e), motion: { ...f.motion, t: f.motion.t + 2 * t } };
}

/** Whisk, `k` of the way from where he fought to where he rides: he is there at once if he did not fight. */
function comes(from: Figure | null, k: number, to: Pt & { readonly h: number }): Pt & { readonly h: number } {
  const e = from === null ? 1 : k * k * (3 - 2 * k), { x, y, h } = from ?? to;
  return { x: lerp(x, to.x, e), y: lerp(y, to.y, e) - 60 * Math.sin(Math.PI * e), h: lerp(h, to.h, e) };
}

/** What is pointed at on the page, in the water's units, for her to hold an arm out to: kept outside the page, which is not drawn anew for it. */
export class Aim {
  at: Pt | null = null;
  private hears = (): void => {};
  to(at: Pt | null): void {
    this.at = at;
    this.hears();
  }
  heard(hears: () => void): void {
    this.hears = hears;
  }
}

export type StilledProps = {
  readonly m: Model;
  /** The hunt's water on the page, its measures, and how high the page is. */
  readonly stage: Rect;
  readonly u: Measure;
  readonly high: number;
  readonly backdrop: string;
  /** The hunt, by its key; `known`: it has one, and somebody lies here. */
  readonly hunt: string;
  readonly known: boolean;
  /** Where she is on this page, in the water's units. */
  readonly her: Pt;
  readonly aim: Aim;
  /** The ground at its front, under what she reaches over. */
  readonly children: ReactNode;
};

export function Stilled(props: StilledProps) {
  const { stage, u, high, backdrop, hunt, known } = props;
  const store = useStore();
  const latest = useRef(props);
  latest.current = props;
  const sea = useRef<HTMLDivElement>(null);
  const solidAt = useRef<HTMLDivElement>(null);
  const flat = useRef<HTMLCanvasElement>(null);
  const under = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const [solid, setSolid] = useState(makesWebgl2);
  const again = useRef<() => void>(() => {});
  const act = depthOf(backdrop);

  useLayoutEffect(() => {
    const [c2, c4] = [under.current, over.current], [g, o] = [c2?.getContext("2d") ?? null, c4?.getContext("2d") ?? null];
    if (c2 === null || c4 === null || g === null || o === null) return;
    const had = takes(hunt, u);
    let drawn: Solid | null = null, animals: Cast;
    try {
      drawn = solid ? solidOn(solidAt.current!, sea.current!, backdrop, act, had?.solid ?? null) : null;
      animals = drawn?.animals ?? castFlat(flat.current!, act);
    } catch (error) {
      console.warn("The water's 3D did not start; drawing it flat", error);
      setSolid(false);
      return;
    }
    const beaten: Beaten | null = had?.beaten ?? (known ? lainIn(hunt, u) : null);
    // At the end of Act 2 one of her arms is in the grip of the one that lies here, and Whisk is with her (board/parting.ts).
    const cost = costsArm(hunt), rides = (f: Figure): boolean => cost && f.art === WHISK;
    const was = had?.hers.find((f) => f.id === FIG.hero) ?? null, own = had?.hers.filter((f) => f.id !== FIG.hero && !rides(f)) ?? [];
    /** Where he was in the hunt, if he fought in it: from there he comes to her. */
    const whisk = had?.hers.find(rides) ?? null;
    const size = sizeOf("maren", "maren"), whole = beaten === null ? null : sizeOf(beaten.art, "boss"), big = whole === null ? 1 : whole.w / whole.h;
    const { clock } = store, began = clock.now();
    const start = was ?? latest.current.her;
    const her: Moving & { x: number; y: number; rot: number } = { v: {}, x: start.x, y: start.y, rot: was?.rot ?? 0 };
    const gaze: Moving & { x: number; y: number } = { v: {}, x: 0, y: 0 };
    /** Her arm: its end, and how far out it is. */
    const arm: Moving & { x: number; y: number; out: number } = { v: {}, x: 0, y: 0, out: 0 };
    /** The one that held up her ink in the hunt comes down (board/arms.ts). */
    const ink: Moving & { up: number } = { v: {}, up: was?.motion.inks ?? 0 };
    let on = true;
    let at = began, shown = -Infinity, drifted = -Infinity, painted = false;
    let pointer: Pt | null = null;

    const draw = (): void => {
      const p = latest.current, { motion, speed } = p.m.shell.settings;
      const calm = levelOf(motion) === "off" || speedFactor[speed] === 0 || document.documentElement.dataset["frozen"] !== undefined;
      const now = clock.now(), pace = speedFactor[speed] || 1, dt = Math.min(0.12, Math.max(0, now - at) / 1000), t = (now - began) / 1000;
      at = shown = now;
      const eyes = eyesTo(her, p.aim.at ?? pointer);
      if (calm) {
        Object.assign(her, { v: {}, ...p.her, rot: 0 });
        Object.assign(gaze, { v: {}, ...eyes });
        Object.assign(arm, { v: {}, ...(p.aim.at ?? {}), out: p.aim.at === null ? 0 : 1 });
        Object.assign(ink, { v: {}, up: 0 });
      } else {
        for (const k of ["x", "y"] as const) follow(her, k, p.her[k], 11 / pace, dt);
        follow(her, "rot", clamp((p.her.x - her.x) / 900, -0.16, 0.16), 12, dt);
        for (const k of ["x", "y"] as const) follow(gaze, k, eyes[k], 17, dt);
        // It is drawn in along the way it went out, and goes from one to the next without coming back to her.
        if (p.aim.at !== null) for (const k of ["x", "y"] as const) arm.out < 0.05 ? (arm[k] = p.aim.at[k]) : follow(arm, k, p.aim.at[k], 20, dt);
        follow(ink, "up", 0, 12, dt);
        follow(arm, "out", p.aim.at === null ? 0 : 1, p.aim.at === null ? 15 : 13, dt);
      }
      const { w, h } = p.stage, scale = (sea.current?.getBoundingClientRect().width ?? w) / w || 1, dpr = devicePixelRatio || 1;
      const pen = Math.min(p.u.phone ? 2.5 : 2, dpr * scale), ratio = stageResolution(dpr, scale, p.u.phone ? "phone" : "desk", "three", w);
      for (const [c, tall] of [[c2, h], [c4, p.high - p.stage.y]] as const) {
        const [W, H] = [Math.round(w * pen), Math.round(tall * pen)];
        if (c.width !== W || c.height !== H) Object.assign(c, { width: W, height: H });
      }
      animals.size(w, h, ratio);
      const sized = drawn?.place.size(w, h, Math.min(ratio, 1.25)) ?? false;
      if (sized || now - drifted > EVERY.sea) {
        drawn?.place.draw(calm ? 0 : (had?.sea ?? now / 1000) + (had === null ? 0 : t));
        drifted = now;
      }
      const beat = (was?.motion.t ?? 2) + t;
      const lost = lostNow(p.m);
      const lain = beaten === null ? null : lying(beaten, calm ? Infinity : (had?.clock ?? Infinity) + t / pace);
      animals.draw([
        ...(calm ? [] : own.flatMap((f) => (f.art === ARM.key ? homeToHer(f, t / pace, { x: her.x - 0.42 * size.w, y: her.y + 0.12 * size.h }) : away(f, t / pace, 0)) ?? [])),
        ...(calm ? [] : (had?.kin ?? []).flatMap((f) => away(f, t / pace, u.W) ?? [])),
        { id: FIG.hero, art: cost ? LATE : "maren", x: her.x, y: her.y, h: size.h, rot: her.rot, f: 1, roll: 0, light: 1, pale: 0, motion: { t: calm ? 0 : beat, breath: calm ? 0 : Math.sin(beat * 1.74), strike: 0.2 * arm.out, coil: 0, recoil: 0, sink: 0, leave: 0, held: 0, look: [gaze.x, gaze.y], shut: 0, eight: spent(lost), inks: clamp(ink.up), given: calm ? 0 : (was?.motion.given ?? 0) * (1 - clamp((t / pace - 0.8 * BACK) / (0.4 * BACK))) } },
        ...(lain === null ? [] : [{ ...lain.figure, light: lain.figure.light * (1 - SHADE.by * (calm ? 1 : clamp(t / pace / SHADE.secs))) }]),
        ...(cost ? [{ id: "freed", art: WHISK, ...comes(whisk, calm ? 1 : clamp(t / pace / BACK), { ...ridesOn({ x: her.x, y: her.y, h: size.h }), h: RIDER }), rot: her.rot, f: 1, roll: 0, light: 1, pale: 0, motion: { t: calm ? 0 : beat, breath: calm ? 0 : Math.sin(beat * 2.4), strike: 0, coil: 0, recoil: 0, sink: 0, leave: 0 } }] : []),
        ...(calm ? [] : (had?.held ?? []).flatMap((f) => away(f, t / pace, 0) ?? [])),
      ], p.u);
      // Her plate goes with her.
      const plate = document.querySelector<HTMLElement>("[data-her-plate]"), off = (her.x - p.her.x) * p.u.k;
      if (plate !== null) plate.style.translate = Math.abs(off) < 0.3 ? "" : `${off.toFixed(1)}px`;
      const paints = arm.out > 0.01, eye = lain === null ? undefined : animals.marks().get(eyeMark(lain.figure.id)), lid = beaten === null ? null : eyeAt(beaten.art);
      const keeps = cost && lain !== null;
      if (!paints && !keeps && painted && (had === null || t > 3)) return;
      painted = !paints;
      const k = (c2.height / h) * p.u.k;
      for (const [pencil, front] of [[g, false], [o, true]] as const) {
        pencil.setTransform(1, 0, 0, 1, 0, 0);
        pencil.clearRect(0, 0, c4.width, c4.height);
        pencil.setTransform(k, 0, 0, k, 0, 0);
        if (paints) heldOut(pencil, act, { x: her.x, y: her.y, ...size }, arm, clamp(arm.out), calm ? 0 : t, front);
      }
      if (lain !== null && eye !== undefined && lid !== null) shut(o, eye.x, eye.y, Math.max(lid.r * lain.figure.h * 1.05, 4), lain.figure.rot, lain.lids);
      if (keeps) paintKept(o, act, beaten!.art, gripOn(beaten!.art, { ...lain.figure, w: lain.figure.h * big }), t, calm);
    };
    again.current = draw;
    const { aim } = latest.current;
    aim.heard(() => levelOf(latest.current.m.shell.settings.motion) === "off" && draw());
    const moves = (e: PointerEvent): void => {
      const r = sea.current?.getBoundingClientRect() ?? null, p = latest.current;
      if (r !== null && r.width > 0) pointer = { x: ((e.clientX - r.left) / r.width) * p.u.W, y: ((e.clientY - r.top) / r.width) * p.u.W };
    };
    window.addEventListener("pointermove", moves, { passive: true });
    onSheet(draw);
    draw();
    const { motion, speed } = latest.current.m.shell.settings, paints = levelOf(motion) === "off" ? [] : (had?.paints ?? []);
    for (const [i, paint] of paints.entries()) {
      paint.style.height = `${latest.current.stage.h}px`;
      (i === 0 ? c2 : c4).after(paint);
      paint.animate([{ opacity: paint.style.opacity || 1 }, { opacity: 0 }], { duration: PAINT_MS * speedFactor[speed], fill: "forwards" }).finished.then(() => paint.remove(), () => paint.remove());
    }
    clock.loop(() => {
      if (!on) return false;
      const p = latest.current, still = levelOf(p.m.shell.settings.motion) === "off";
      const quick = clock.now() - began < 2200 || Math.abs(her.x - p.her.x) > 1 || Math.abs(arm.out - (p.aim.at === null ? 0 : 1)) > 0.01 || (p.aim.at !== null && Math.hypot(arm.x - p.aim.at.x, arm.y - p.aim.at.y) > 1);
      if (!still && (quick || clock.now() - shown >= EVERY.breath)) draw();
      return true;
    });
    const lost = (): void => setSolid(false), c3 = drawn?.animals.canvas ?? null;
    c3?.addEventListener("webglcontextlost", lost);
    return () => {
      on = false;
      for (const paint of paints) paint.remove();
      window.removeEventListener("pointermove", moves);
      c3?.removeEventListener("webglcontextlost", lost);
      onSheet(() => {});
      again.current = () => {};
      aim.heard(() => {});
      animals.destroy();
      drawn?.place.destroy();
    };
  }, [solid, backdrop, act, hunt, known, u.W, u.H, u.k]);

  // Where nothing moves by itself it is drawn as the page says something new of it.
  useEffect(() => void (levelOf(props.m.shell.settings.motion) === "off" && again.current()));

  return (
    <div aria-hidden="true" data-region="lain" style={{ position: "absolute", left: stage.x, top: stage.y, width: stage.w, height: high - stage.y, pointerEvents: "none" }}>
      <div style={{ ...fill, height: stage.h, overflow: "hidden" }}>
        {solid ? <div key="sea" ref={sea} style={fill} /> : <div ref={sea} style={fill} dangerouslySetInnerHTML={{ __html: svg({ w: stage.w, h: stage.h }, 1600, 800, coast(backdrop)) }} />}
        <canvas ref={under} style={fill} />
        {solid ? <div key="solid" ref={solidAt} style={fill} /> : <canvas key="flat" ref={flat} style={fill} />}
      </div>
      {props.children}
      <canvas ref={over} style={{ ...fill, height: high - stage.y }} />
    </div>
  );
}
