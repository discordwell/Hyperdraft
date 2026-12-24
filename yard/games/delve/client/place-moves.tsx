// The flattened cottage while something is dug out of it, the old camp while she takes something, and the tinker's cups while they go round (place-times.ts): what is under the painting's own things goes on
// over it, on the page's clock from the press, until she has gone again. The page after comes under it with its last blow.

import { useLayoutEffect, useRef, useState } from "react";
import type { Size } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { usePace } from "./lively.ts";
import { DUG, type Dug, atCamp, atCups } from "./place-times.ts";
import type { Place } from "./shape.tsx";
import type { Rooms } from "./skin/bunkhouse.ts";
import { CampScene } from "./skin/camp-scene.ts";
import { CupsScene } from "./skin/cups-scene.ts";
import { DigScene } from "./skin/place-scene.ts";
import { Wayside, fitCanvas, inTexels, texelsAcross } from "./skin/theatre.tsx";

/** How far the picture jumps as the last blow lands (px), and for how long. */
const JOLT = { px: 7, ms: 220 } as const;
/** What has a last blow; and when what she takes is gone from the painting. */
const JOLTS: ReadonlySet<Dug> = new Set<Dug>(["anvil", "stones", "bitten"]);
const goneFrom = (dug: Dug): number => {
  const at = DUG[dug];
  return "takes" in at ? at.takes : atCups(dug) ? 0 : Infinity;
};
/** The painting without what she takes, or without what moves. */
const WITHOUT = (dug: Dug): Pick<Parameters<typeof Wayside>[0], "stop" | "took" | "how"> => (dug === "pan" ? { stop: "camp", took: 1, how: "well" } : atCups(dug) ? { stop: "cups", took: 0, how: "gone" } : { stop: "cottage", took: 1, how: "gone" });

/** `past`: the page after stands. */
export function Digging(props: { readonly dug: Dug; readonly past: boolean; readonly place: Place; readonly page: Size; readonly rooms: Rooms }) {
  const { dug, page, rooms, place } = props;
  const canvas = useRef<HTMLCanvasElement>(null), gone = useRef<HTMLDivElement>(null), past = useRef(props.past);
  past.current = props.past;
  const form = useForm(), pace = usePace(), { clock } = useStore();
  // A page that comes with it all done shows none of it.
  const [on, setOn] = useState(!props.past && pace > 0);
  useLayoutEffect(() => {
    if (!on) return;
    const w = texelsAcross(page.w, page.h), h = 168, scene = atCups(dug) ? new CupsScene(dug, w, h, inTexels(rooms, w, h)) : atCamp(dug) ? new CampScene(dug, w, h, inTexels(rooms, w, h)) : new DigScene(dug, w, h, inTexels(rooms, w, h)), { ends } = DUG[dug];
    let began = clock.now(), runs = true;
    const frame = (): boolean => {
      const el = canvas.current;
      if (!runs || el === null) return false;
      let t = (clock.now() - began) / pace;
      // A press went past it: it goes on from its last blow. The page before stands until the replay has turned it.
      if (past.current && t < ends) began = clock.now() - (t = ends) * pace;
      if (!past.current) t = Math.min(t, ends - 1);
      // The cups are on their way for a moment after the page after has come.
      gone.current!.style.opacity = (atCups(dug) || !past.current) && t >= goneFrom(dug) ? "1" : "0";
      const since = (t - ends) / JOLT.ms, jolts = since >= 0 && since < 1 && JOLTS.has(dug) ? JOLT.px * (1 - since) : 0;
      el.closest<HTMLElement>("[data-event-art]")!.style.translate = jolts === 0 ? "" : `0 ${Math.round(jolts * Math.cos(since * 18))}px`;
      fitCanvas(el, page.w, page.h, 1, form);
      const ctx = el.getContext("2d")!;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.setTransform(el.width / w, 0, 0, el.height / h, 0, 0);
      ctx.imageSmoothingEnabled = false;
      scene.draw((image, x, y, width, height, opacity = 1) => {
        ctx.globalAlpha = opacity;
        ctx.drawImage(image, x, y, width, height);
      }, t);
      if (!scene.over(t)) return true;
      setOn(false);
      return false;
    };
    if (frame()) clock.loop(frame);
    return () => void (runs = false);
  }, [on]);
  if (!on) return null;
  return (
    <>
      <div ref={gone} style={{ position: "absolute", inset: 0, zIndex: -1, opacity: 0, pointerEvents: "none" }}>
        {goneFrom(dug) < Infinity && <Wayside {...WITHOUT(dug)} place={place} rooms={rooms} out={[]} up={null} />}
      </div>
      <canvas ref={canvas} aria-hidden="true" data-digs={dug} style={{ position: "absolute", inset: 0, zIndex: -1, display: "block", width: "100%", height: "100%", imageRendering: "pixelated", pointerEvents: "none" }} />
    </>
  );
}
