// The title's picture in 3D: Augie under a theatre's lights by night, the same body he has in every fight (standing.ts) in
// the street of title-street.ts. The title and the new run's page show one and the same picture: it goes on from one to the
// other, and is let go when the game goes on without it.

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useDesignBox } from "../../../shell/src/app/box.ts";
import type { Form } from "../../../shell/src/layout/screens.ts";
import { artManifest } from "../shared/assets/resolve.ts";
import { ahead } from "../shared/assets/ahead.ts";
import { shapeAt } from "../shared/assets/shapes.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { TITLE_AUGIE, titlePicture } from "../shared/layout/title-picture.ts";
import type { Stance } from "./actors.ts";
import { bodyOf, loadBody, loadFolds } from "./body.ts";
import { stageResolution } from "./resolution.ts";
import { IDLES } from "./rig.ts";
import type { Shown } from "./standing.ts";
import { Standing } from "./standing.ts";
import { DOOR_SPOT, DOOR_TALL, HIS_SPOT, TitleStreet } from "./title-street.ts";
import { breathAt, windAt } from "./title-night.ts";

const AUGIE = "augie";
const restOf = (id: string): string => `char.${id}.idle`;

/** Milliseconds a frame: the title stands for minutes, and a phone's battery with it. */
const FRAME_MS = 32;
/** How long the picture waits to be taken up again before it is let go: the title and the new run's page are one step apart. */
const KEPT_MS = 1500;
/** Some nights it rains (the owner, 2026-12-03: "we just don't want rain all the time! Occasionally is good!"): one in so many. */
const WET = 4;

/** Where Augie's shadow falls: away from the marquee, over the stones toward us. */
const SHADOW = [-0.66, -0.13] as const;

const BLACK = new THREE.Color(0);
const SHOWN: Shown = { tint: null, toward: 0, drain: 0, value: 1, alpha: 1, rim: 0, rimColor: BLACK, clip: null, lamp: 0, act: 1, side: 1, sway: 0, now: 0, time: 0, still: true };

/** Someone at rest with his feet at (`x`, `y`) on the page, `tall` pixels high, at `t` seconds. */
function atRest(id: string, x: number, y: number, tall: number, side: 1 | -1, t: number): { readonly stance: Stance; readonly sway: number } | null {
  const shape = shapeAt(`${restOf(id)}.webp`);
  if (shape === null) return null;
  const entry = artManifest()?.characters[id];
  const idle = IDLES.medium;
  const turn = ((t * 1000) / idle.period) * Math.PI * 2;
  const k = tall / (shape.bottom - shape.top);
  const sway = Math.sin(t * 0.62);
  return {
    sway,
    stance: {
      id, file: restOf(id), art: { ...shape, texture: null, mask: null, status: "real" }, ax: entry?.anchor ?? shape.feetX, ay: entry?.baseline ?? shape.bottom,
      x, y, ground: y, sx: k * side, sy: k, lean: idle.sway * sway, turn: 0,
      body: { rise: -0.5 * idle.rise * Math.cos(turn), nod: -0.5 * idle.nod * Math.cos(turn - idle.lag * Math.PI * 2), waist: 0, hem: 0 }, from: null,
    },
  };
}

/** The feet a body is placed by, as the fight's stage gives them (actors.ts `askBodies`). */
const feetOf = (id: string): { readonly x: number; readonly y: number } => {
  const entry = artManifest()?.characters[id];
  const shape = shapeAt(`${restOf(id)}.webp`);
  return { x: entry?.anchor ?? shape?.feetX ?? 0, y: entry?.baseline ?? shape?.bottom ?? 0 };
};

/** A light that falls from `x`, `y`, `z`. */
function falling(scene: THREE.Scene, color: number, much: number, x: number, y: number, z: number): THREE.DirectionalLight {
  const l = new THREE.DirectionalLight(color, much);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
}

type Fit = { readonly scale: number; readonly form: Form };

export class Picture {
  readonly canvas = document.createElement("canvas");
  private readonly renderer: THREE.WebGLRenderer;
  private readonly lies: (w: number, h: number) => Rect;
  private readonly flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
  /** Augie, and whoever stands in the doorway behind him: each in the light of his own place. */
  private readonly his = new THREE.Scene();
  private readonly theirs = new THREE.Scene();
  private readonly augie = new Standing();
  private readonly other = new Standing();
  private readonly key: THREE.DirectionalLight;
  private readonly passing: readonly THREE.DirectionalLight[];
  private street: TitleStreet | null = null;
  private at: string | null = null;
  private fit: Fit = { scale: 1, form: "desk" };
  private still = true;
  private readonly wet = Math.random() * WET < 1;
  private size = { w: 0, h: 0 };
  /** Where the pointer asks the eye to step, and where it is, -1 to 1. */
  private readonly asked = { x: 0, y: 0 };
  private readonly eye = { x: 0, y: 0 };
  private last = 0;
  private gone = false;
  /** The street and Augie have come and are drawn. */
  readonly ready: Promise<void>;

  /** `lies`: where the whole picture is on a page of a size. */
  constructor(lies: (w: number, h: number) => Rect = titlePicture) {
    this.lies = lies;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.autoClear = false;
    this.canvas.dataset["cinema"] = "title";
    this.canvas.setAttribute("aria-hidden", "true");
    Object.assign(this.canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", pointerEvents: "none", opacity: "0" });
    this.flat.position.z = 10;
    // The marquee lights him from before and above, the red street from behind.
    this.his.add(new THREE.HemisphereLight(0xffa3b8, 0x5a0c2c, 0.95), this.augie.root);
    this.key = falling(this.his, 0xffd69a, 2.5, 3.6, 4.4, 3.4);
    falling(this.his, 0xff2f74, 2.6, -3, 2.4, -3);
    this.theirs.add(new THREE.HemisphereLight(0xff6a86, 0x2a0414, 0.7), this.other.root);
    falling(this.theirs, 0xffb070, 1.2, 4, 3, 0.6);
    this.passing = [falling(this.his, 0xfff0d2, 0, 0, 1, 4), falling(this.theirs, 0xfff0d2, 0, 0, 1, 4)];
    this.ready = Promise.all([TitleStreet.load(), loadBody(restOf(AUGIE), feetOf(AUGIE))]).then(([street, body]) => {
      if (this.gone) return street.destroy();
      this.street = street;
      if (body !== null) street.standsIn(body, TITLE_AUGIE.tall * 941);
      this.draw(this.last);
      void loadFolds(restOf(AUGIE)).then(() => this.still && !this.gone && this.draw(this.last));
      this.canvas.style.transition = this.still ? "" : "opacity 500ms";
      this.canvas.style.opacity = "1";
    }).catch((e: unknown) => console.error("no street for the title:", e));
  }

  /** What is asked of it by the page it stands on. */
  set(fit: Fit, still: boolean, at: string | null): void {
    this.fit = fit;
    this.still = still;
    if (at === this.at) return;
    this.at = at;
    if (at !== null) void ahead.settled().then(() => (this.gone ? null : Promise.all([loadBody(restOf(at), feetOf(at)), loadFolds(restOf(at))]))).then(() => this.still && this.draw(0));
  }

  look(x: number, y: number): void {
    this.asked.x = x;
    this.asked.y = y;
  }

  draw(ms: number): void {
    const { street, canvas } = this;
    const t = this.still ? 0 : ms / 1000;
    const step = Math.min(0.1, Math.max(0, (ms - this.last) / 1000));
    this.last = ms;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (street === null || w === 0 || h === 0) return;
    const ratio = stageResolution(devicePixelRatio || 1, this.fit.scale, this.fit.form, "three", w);
    if (this.size.w !== Math.round(w * ratio) || this.size.h !== Math.round(h * ratio)) {
      this.size = { w: Math.round(w * ratio), h: Math.round(h * ratio) };
      this.renderer.setSize(this.size.w, this.size.h, false);
      this.flat.right = (2.5 * w) / h;
      this.flat.left = -this.flat.right;
      this.flat.top = 2.5;
      this.flat.bottom = -2.5;
      this.flat.updateProjectionMatrix();
    }
    // The eye goes slowly to where the pointer is, and wanders a little by itself.
    const k = 1 - Math.exp(-2.6 * step);
    this.eye.x += (this.asked.x - this.eye.x) * k;
    this.eye.y += (this.asked.y - this.eye.y) * k;
    const eye = this.still ? { x: 0, y: 0 } : { x: 0.75 * this.eye.x + 0.25 * Math.sin(t * 0.21), y: 0.7 * this.eye.y + 0.3 * Math.sin(t * 0.13 + 1) };
    const rect = this.lies(w, h);
    street.show({ t, eye, wet: this.wet && !this.still ? Math.min(1, t / 4) : 0 }, rect, w, h);

    const unit = 5 / h;
    const here = street.onPage(HIS_SPOT);
    const his = atRest(AUGIE, here.x, here.y, TITLE_AUGIE.tall * rect.h, 1, t);
    const breath = breathAt(t);
    this.key.intensity = 2.5 * (1 + 2 * breath);
    if (his !== null) this.augie.show(his.stance, { ...SHOWN, sway: his.sway, now: t, time: t, lamp: 0.35, falls: SHADOW, wind: this.still ? 0 : windAt(t), dark: bodyOf(restOf(AUGIE)) === null }, 0, unit, w / 2, h / 2);
    const door = street.onPage(DOOR_SPOT);
    const lit = street.lampsOn(DOOR_SPOT);
    const theirs = this.at === null ? null : atRest(this.at, door.x, door.y, DOOR_TALL * rect.h, -1, t + 2);
    this.other.root.visible = theirs !== null;
    if (theirs !== null) this.other.show(theirs.stance, { ...SHOWN, sway: theirs.sway, now: t + 2, time: t, side: -1, value: 0.18 + 1.1 * lit.bright, dark: bodyOf(theirs.stance.file) === null }, 0, unit, w / 2, h / 2);
    for (const [light, spot] of [[this.passing[0]!, HIS_SPOT], [this.passing[1]!, DOOR_SPOT]] as const) {
      const l = street.lampsOn(spot);
      light.intensity = 3.2 * l.bright;
      light.position.set(5 * l.from, 0.6, 3);
    }

    const r = this.renderer;
    r.clear();
    r.render(street.back, street.camera);
    if (theirs !== null) r.render(this.theirs, this.flat);
    r.render(street.front, street.camera);
    r.render(street.over, street.camera);
    r.clearDepth();
    r.render(this.his, this.flat);
    r.render(street.weather, street.camera);
  }

  destroy(): void {
    this.gone = true;
    this.canvas.remove();
    this.augie.destroy();
    this.other.destroy();
    this.street?.destroy();
    this.renderer.dispose();
  }
}

let kept: { readonly it: Picture; leaves: ReturnType<typeof setTimeout> | null } | null = null;

/** The one picture, taken up again or made; null in a browser that gives no 3D after all. */
function takeUp(): Picture | null {
  if (kept !== null) {
    if (kept.leaves !== null) clearTimeout(kept.leaves);
    kept.leaves = null;
    return kept.it;
  }
  try {
    kept = { it: new Picture(), leaves: null };
  } catch {
    return null;
  }
  return kept.it;
}

function putDown(): void {
  const k = kept;
  if (k === null) return;
  k.leaves = setTimeout(() => {
    kept = null;
    k.it.destroy();
  }, KEPT_MS);
}

/** `at`: who stands in the doorway behind him, by the paintings he wears, or null for nobody. */
export function Harrow({ still, at }: { readonly still: boolean; readonly at: string | null }) {
  const place = useRef<HTMLDivElement>(null);
  const picture = useRef<Picture | null>(null);
  const box = useDesignBox();
  const [scale, form] = [box?.scale ?? 1, box?.form ?? "desk"];
  useLayoutEffect(() => {
    const it = takeUp();
    if (it === null) return;
    picture.current = it;
    place.current!.append(it.canvas);
    it.set({ scale, form }, still, at);
    let frame = 0;
    let previous = -FRAME_MS;
    const tick = (ms: number): void => {
      if (ms - previous >= FRAME_MS) {
        it.draw(ms);
        previous = ms;
      }
      frame = requestAnimationFrame(tick);
    };
    const look = (e: PointerEvent): void => it.look((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    if (still) it.draw(0);
    else {
      frame = requestAnimationFrame(tick);
      addEventListener("pointermove", look);
    }
    const resize = new ResizeObserver(() => it.draw(still ? 0 : performance.now()));
    resize.observe(it.canvas);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", look);
      resize.disconnect();
      picture.current = null;
      putDown();
    };
  }, [still]);
  useLayoutEffect(() => {
    picture.current?.set({ scale, form }, still, at);
    if (still) picture.current?.draw(0);
  }, [scale, form, still, at]);
  return <div ref={place} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}
