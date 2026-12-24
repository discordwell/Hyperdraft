// The people a run's end is told by (run/end/), standing in their own bodies on the page itself: whoever felled him over him
// on one knee, or him glad after a win with whoever is there. One clear canvas over the page's picture, which is its place.

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import type { Form } from "../../../shell/src/layout/screens.ts";
import { ahead } from "../shared/assets/ahead.ts";
import { feetOf } from "../shared/assets/shapes.ts";
import { SHOWN, atRest, falling } from "./at-rest.ts";
import type { AtRest } from "./at-rest.ts";
import { bodyOf, loadBody, loadFolds } from "./body.ts";
import { stageResolution } from "./resolution.ts";
import { Standing } from "./standing.ts";

export type EndPerson = AtRest & {
  /** Which way he is painted: 1 right, -1 left. */
  readonly faces: 1 | -1;
  /** Which way he looks here, where it is the other. */
  readonly mirrored?: boolean;
  /** What he does then, once, `at` ms after the page came. */
  readonly then?: { readonly file: string; readonly at: number };
  /** How lit he is, 1 as painted. */
  readonly value?: number;
  /** The act whose tie he wears (the detective's alone). */
  readonly act?: number;
};

/** Milliseconds a frame: they only breathe. */
const FRAME_MS = 32;

class People {
  readonly canvas = document.createElement("canvas");
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
  private readonly bodies: Standing[] = [];
  private people: readonly EndPerson[] = [];
  private fit: { readonly scale: number; readonly form: Form } = { scale: 1, form: "desk" };
  private size = { w: 0, h: 0 };
  private began: number | null = null;
  private gone = false;

  private readonly again: () => void;

  /** `again`: draws them once more, where nothing moves, as what they are drawn with comes. */
  constructor(again: () => void) {
    this.again = again;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.canvas.dataset["cinema"] = "end";
    Object.assign(this.canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" });
    this.flat.position.z = 10;
    this.scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2c3450, 1.15));
    // The lamp stands over the left, as in a fight, and the rest of the room is behind them.
    falling(this.scene, 0xffdfad, 2.4, -3, 4.2, 4.4);
    falling(this.scene, 0x8ad8ff, 1.5, 3.4, 2.2, -3);
  }

  set(people: readonly EndPerson[], fit: { readonly scale: number; readonly form: Form }): void {
    this.fit = fit;
    this.people = people;
    while (this.bodies.length < people.length) {
      const b = new Standing();
      this.scene.add(b.root);
      this.bodies.push(b);
    }
    for (const p of people) for (const file of [p.file, p.then?.file]) if (file !== undefined && bodyOf(file) === null) void loadBody(file, feetOf(file)).then(() => this.gone || this.again());
    void ahead.settled().then(() => Promise.all(people.map((p) => loadFolds(p.then?.file ?? p.file)))).then(() => this.gone || this.again());
  }

  /** Draws them as they are at `ms`, or, with nothing moving (null), as they come to stand. */
  draw(ms: number | null): void {
    const { canvas, flat } = this;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (this.gone || w === 0 || h === 0) return;
    const ratio = stageResolution(devicePixelRatio || 1, this.fit.scale, this.fit.form, "three", w);
    if (this.size.w !== Math.round(w * ratio) || this.size.h !== Math.round(h * ratio)) {
      this.size = { w: Math.round(w * ratio), h: Math.round(h * ratio) };
      this.renderer.setSize(this.size.w, this.size.h, false);
      flat.right = (2.5 * w) / h;
      flat.left = -flat.right;
      flat.top = 2.5;
      flat.bottom = -2.5;
      flat.updateProjectionMatrix();
    }
    this.began ??= ms;
    const since = ms === null ? Infinity : ms - this.began!;
    const t = ms === null ? 0 : since / 1000;
    for (const [i, b] of this.bodies.entries()) {
      const p = this.people[i];
      const file = p?.then !== undefined && since >= p.then.at && bodyOf(p.then.file) !== null ? p.then.file : p?.file;
      const at = p === undefined || file === undefined ? null : atRest({ ...p, file, rest: p.rest ?? p.file }, t + 1.7 * i);
      b.root.visible = at !== null;
      if (at === null || p === undefined) continue;
      b.show(at.stance, { ...SHOWN, sway: at.sway, now: t + 1.7 * i, time: t, side: p.faces, mirrored: p.mirrored === true, value: p.value ?? 1, act: p.act ?? 1, still: ms === null, dark: bodyOf(at.stance.file) === null }, i, 5 / h, w / 2, h / 2);
    }
    this.renderer.render(this.scene, flat);
  }

  destroy(): void {
    this.gone = true;
    this.canvas.remove();
    for (const b of this.bodies) b.destroy();
    this.renderer.dispose();
  }
}

/** `people`, the one behind first; `scale`: how much smaller than its own pixels the page is drawn. */
export function EndPeople({ people, still, scale, form }: { readonly people: readonly EndPerson[]; readonly still: boolean; readonly scale: number; readonly form: Form }) {
  const place = useRef<HTMLDivElement>(null);
  const drawn = useRef<People | null>(null);
  useLayoutEffect(() => {
    let it: People;
    try {
      it = new People(() => still && it.draw(null));
    } catch (e) {
      console.error("nobody stands at the end:", e);
      return;
    }
    drawn.current = it;
    place.current!.append(it.canvas);
    let frame = 0;
    let previous = -FRAME_MS;
    const tick = (ms: number): void => {
      if (ms - previous >= FRAME_MS) {
        it.draw(ms);
        previous = ms;
      }
      frame = requestAnimationFrame(tick);
    };
    if (!still) frame = requestAnimationFrame(tick);
    const resize = new ResizeObserver(() => it.draw(still ? null : performance.now()));
    resize.observe(it.canvas);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      drawn.current = null;
      it.destroy();
    };
  }, [still]);
  useLayoutEffect(() => {
    drawn.current?.set(people, { scale, form });
    if (still) drawn.current?.draw(null);
  }, [people, scale, form, still]);
  return <div ref={place} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}
