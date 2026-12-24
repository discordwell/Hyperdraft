// The first night on the page of the first morning, as her first choice is made (first-night.ts): drawn by the page's own
// replay over what stands behind the page, so that a press which ends the one ends the other.

import type { CSSProperties } from "react";
import { useMemo, useRef } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { frameCell, usePixels } from "./card.tsx";
import { under } from "./frame/draw.ts";
import { rockUnder } from "./frame/frame.tsx";
import { overBelt } from "./frame/room.ts";
import { faceUnder } from "./fight.tsx";
import { bedrockOf, groundOf, hourOf } from "./plan.ts";
import { useReplayed } from "./replayed.ts";
import type { Model } from "./shape.tsx";
import { FirstNight, nightPicture } from "./skin/first-night.ts";
import { facePainted, groundBy, isPainted } from "./skin/grounds.ts";
import { surface } from "./skin/paint.ts";
import { behindOf } from "./skin/stage.ts";
import { fitCanvas, gardenBehind } from "./skin/theatre.tsx";
import { courseOf, layoutOfModel, sceneOf } from "./table.tsx";
import { nightOf } from "./taken.tsx";

/** Her on her ledge (frame/herself.tsx) on the first morning's page: not there once the night draws her on her way. */
export const ON_HER_WAY: CSSProperties = { opacity: "calc(1 - var(--wren-goes, 0))", transition: "none" };
const GOES = "--wren-goes";

/** `sits`: whether she is on the page, on her ledge before the garden; else she comes in from its side. */
export function FirstNightfall({ model: m, box, sits }: { readonly model: Model; readonly box: DesignBox; readonly sits: boolean }) {
  return m.took?.night === true ? <Falls model={m} box={box} sits={sits} /> : null;
}

function Falls({ model: m, box, sits }: Parameters<typeof FirstNightfall>[0]) {
  const canvas = useRef<HTMLCanvasElement>(null), dark = useRef<HTMLCanvasElement | null>(null), form = useForm(), cell = frameCell(usePixels(), form === "phone");
  const page = overBelt(box.size, form === "phone" ? "phone" : "desk");
  const falls = useMemo(() => {
    const there = { ...m, shown: m.obs }, scene = sceneOf(there, box);
    if (scene === null) return null;
    const l = layoutOfModel(there, box), { top, block, w, h } = faceUnder(l), hour = hourOf(scene), ground = groundOf(courseOf(m.obs)?.place ?? "fell", hour);
    const keys = [behindOf(scene), facePainted(ground, block, { w, h }, hour)] as const, band = l.bandTop;
    return { night: new FirstNight(nightOf(m.took!), scene, page, sits), rect: scene.rect, keys, at: { top, block, band, cell }, rock: rockUnder({ w, h: l.size.h - band }, cell, bedrockOf(ground)) };
  }, [m.took]);
  useReplayed((t) => {
    const el = canvas.current;
    if (el === null || falls === null) return;
    const { night, keys: [behind, face], rect, at, rock } = falls;
    fitCanvas(el, page.w, page.h, 1, form);
    const ctx = el.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.setTransform(el.width / page.w, 0, 0, el.height / page.h, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // What the worker has painted of the night by now; what it has not, the fight's own page paints as ever.
    if (dark.current === null && isPainted(behind) && isPainted(face)) dark.current = nightPicture({ behind: groundBy(behind), face: groundBy(face), rock: under(rock), ...at }, page, rect);
    night.draw(ctx, (image, x, y, w, h, alpha = 1) => {
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, x, y, w, h);
    }, t, sits && form === "desk" ? surface(groundBy(gardenBehind(page))) : null, dark.current);
    el.closest<HTMLElement>('[data-region="reward"]')?.style.setProperty(GOES, "1");
  });
  return <canvas ref={canvas} data-first-night="" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: -1, pointerEvents: "none", imageRendering: "pixelated" }} />;
}
