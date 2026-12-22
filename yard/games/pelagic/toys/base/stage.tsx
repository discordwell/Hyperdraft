// The game's own water (client/board/stage.tsx, which has no place for a toy's drawing): the same canvases in the same
// order, the same scene and painters, and between them a toy's own: under the animals, over them, and, on a canvas of its
// own over the numbers and the cards, before everything (`Front`).

import { useLayoutEffect, useRef } from "react";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { stageResolution } from "../../../../packages/shell/src/stage/resolution.ts";
import type { Cast } from "../../client/board/cast.ts";
import { cast3d, castFlat, onSheet } from "../../client/board/cast.ts";
import { figureOfActor, order, paintOver, paintUnder } from "../../client/board/draw.ts";
import { live } from "../../client/board/live.ts";
import type { Sea } from "../../client/board/sea.ts";
import { sea3d } from "../../client/board/sea.ts";
import { depthOf } from "../../skin/places.ts";
import { coast, svg } from "../../skin/sea.ts";
import { makesWebgl2 } from "../../skin/theatre.ts";
import type { Table } from "./table.ts";

const fill = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" } as const;

/** Told each frame, after the scene has moved: what the page moves by hand (hand.tsx). */
export const frames = new Set<(dt: number) => void>();

/** Time held by a test: it steps the stage itself (look.ts). */
declare global {
  interface Window {
    __toy?: { hold: boolean; table: Table; step(secs: number): void };
  }
}

export function Stage(props: { readonly table: Table; readonly rect: Rect; readonly box: DesignBox; readonly front: { readonly current: HTMLCanvasElement | null } }) {
  const latest = useRef(props);
  latest.current = props;
  const { rect, table: t } = props;
  const { backdrop } = t.toy;
  const act = depthOf(backdrop);
  const solid = useRef(makesWebgl2());
  const [sea, under, cast, over] = [useRef<HTMLCanvasElement>(null), useRef<HTMLCanvasElement>(null), useRef<HTMLCanvasElement>(null), useRef<HTMLCanvasElement>(null)];

  useLayoutEffect(() => {
    const [c2, c3, c4] = [under.current!, cast.current!, over.current!];
    const g = c2.getContext("2d")!;
    const o = c4.getContext("2d")!;
    const animals: Cast = solid.current ? cast3d(c3, act, false) : castFlat(c3, act);
    const place: Sea | null = solid.current && sea.current !== null ? sea3d(sea.current, backdrop) : null;
    let on = true;
    let at = performance.now();
    let drifted = -1e9;

    const step = (dt: number): void => {
      const s = live.scene;
      if (s === null) return;
      // Never a leap: a page that slept wakes where it was.
      for (let left = Math.min(0.12, Math.max(0, dt)); left > 0; left -= 0.034) {
        const d = t.step_(Math.min(left, 0.034));
        for (let q = d; q > 0; q -= 0.034) s.step(Math.min(q, 0.034));
        t.toy.tick?.(t, s, d);
      }
      for (const fn of [...frames]) fn(Math.min(0.12, dt));
    };
    const draw = (): void => {
      const s = live.scene;
      const { box, front } = latest.current;
      const { w, h } = latest.current.rect;
      if (s === null) return;
      const dpr = devicePixelRatio || 1;
      const pen = Math.min(box.form === "phone" ? 2.5 : 2, dpr * box.scale);
      for (const c of [c2, c4]) size(c, w, h, pen);
      const ratio = stageResolution(dpr, box.scale, box.form ?? "desk", "three", w);
      animals.size(w, h, ratio);
      if (place !== null) {
        const sized = place.size(w, h, Math.min(ratio, 1.25));
        if (sized || Math.abs(s.clock - drifted) > 0.09) {
          place.draw(s.clock);
          drifted = s.clock;
        }
      }
      const k = pen * s.m.k;
      const dx = s.mood.quake * Math.sin(s.clock * 71) * 7;
      const dy = s.mood.quake * Math.cos(s.clock * 63) * 5;
      const clear = (p: CanvasRenderingContext2D): void => {
        p.setTransform(1, 0, 0, 1, 0, 0);
        p.clearRect(0, 0, p.canvas.width, p.canvas.height);
        p.setTransform(k, 0, 0, k, dx * k, dy * k);
      };
      clear(g);
      paintUnder(g, s, act);
      t.toy.under?.(g, s, t);
      const list = order(s).flatMap((a) => {
        const fig = figureOfActor(a, s);
        const own = t.toy.figure === undefined ? fig : t.toy.figure(a, fig, s);
        return own === null ? [] : own;
      });
      animals.draw(list, s.m);
      clear(o);
      paintOver(o, s, act);
      t.toy.over_?.(o, s, t);
      const f = front.current?.getContext("2d") ?? null;
      if (f !== null && t.toy.front !== undefined) {
        // The whole page, in the stage's units from the stage's own corner.
        size(f.canvas, box.size.w, box.size.h, pen);
        clear(f);
        // A frame that only clears is dropped by Chromium's software canvas, and what stood there before comes back: one
        // speck nobody sees makes it a drawing.
        f.fillStyle = "rgba(31,74,58,.02)";
        f.fillRect(0, 0, 1, 1);
        f.setTransform(k, 0, 0, k, latest.current.rect.x * pen + dx * k, latest.current.rect.y * pen + dy * k);
        t.toy.front(f, s, t);
      }
      live.ride();
    };
    live.onStage(null);
    onSheet(() => {});
    const hooks = (window.__toy ??= { hold: false, table: t, step: () => {} });
    hooks.step = (secs) => {
      for (let left = secs; left > 1e-6; left -= 1 / 60) step(Math.min(left, 1 / 60));
      draw();
    };
    const frame = (now: number): void => {
      if (!on) return;
      const dt = (now - at) / 1000;
      at = now;
      if (!hooks.hold) {
        step(dt);
        draw();
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return () => {
      on = false;
      animals.destroy();
      place?.destroy();
    };
  }, []);

  return (
    <div data-region="stage" aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden" }}>
      {solid.current ? <canvas ref={sea} style={fill} /> : <div style={fill} dangerouslySetInnerHTML={{ __html: svg({ w: rect.w, h: rect.h }, 1600, 800, coast(backdrop)) }} />}
      <canvas ref={under} style={fill} />
      <canvas ref={cast} style={fill} />
      <canvas ref={over} style={fill} />
    </div>
  );
}

function size(c: HTMLCanvasElement, w: number, h: number, pen: number): void {
  const W = Math.round(w * pen);
  const H = Math.round(h * pen);
  if (c.width !== W) c.width = W;
  if (c.height !== H) c.height = H;
}
