// The title's picture in 3D: the street by night with Augie in it, the same body he has in every fight (standing.ts).

import { useLayoutEffect, useRef } from "react";
import { unavailable, world } from "../../../shell/src/cinema/scene.tsx";
import { useDesignBox } from "../../../shell/src/app/box.ts";
import type { Form } from "../../../shell/src/layout/screens.ts";
import { artManifest } from "../shared/assets/resolve.ts";
import { shapeAt } from "../shared/assets/shapes.ts";
import { makeWorld } from "../shared/theme/harrow.ts";
import type { Stance } from "./actors.ts";
import { bodyOf, loadBody } from "./body.ts";
import { LIGHTS } from "./cinema.ts";
import { makeCast } from "./noir-cast.ts";
import { IDLES } from "./rig.ts";
import { inkOf, Standing } from "./standing.ts";

const AUGIE = "char.augie.idle";
/** Where his feet stand and how tall he is, as shares of the picture. */
const STANDS = { x: 0.68, feet: 0.878, tall: 0.69 } as const;

/** Milliseconds a frame: the title stands still for minutes, and a phone's battery with it. */
const FRAME_MS = 32;

/** The wind along the street: a light air, and now and then a gust that lifts his coat and lets it fall (radians). */
export function windAt(t: number): number {
  const gust = Math.max(0, Math.sin(t * 0.43) * Math.sin(t * 0.171 + 1));
  return -(0.02 + 0.012 * Math.sin(t * 1.9) + gust * (0.1 + 0.03 * Math.sin(t * 6.1) + 0.016 * Math.sin(t * 9.7)));
}

const RIM = inkOf("#000000");

/** Augie on the title in a picture `w` by `h`, at `t` seconds. */
function stands(w: number, h: number, t: number): { readonly stance: Stance; readonly sway: number } | null {
  const shape = shapeAt(`${AUGIE}.webp`);
  if (shape === null) return null;
  const entry = artManifest()?.characters["augie"];
  const idle = IDLES.medium;
  const turn = ((t * 1000) / idle.period) * Math.PI * 2;
  const k = (STANDS.tall * h) / (shape.bottom - shape.top);
  const sway = Math.sin(t * 0.62);
  const x = STANDS.x * w;
  const y = STANDS.feet * h;
  return {
    sway,
    stance: {
      id: "augie", file: AUGIE, art: { ...shape, texture: null, mask: null, status: "real" }, ax: entry?.anchor ?? shape.feetX, ay: entry?.baseline ?? shape.bottom,
      x, y, ground: y, sx: k, sy: k, lean: idle.sway * sway, turn: 0,
      body: { rise: -0.5 * idle.rise * Math.cos(turn), nod: -0.5 * idle.nod * Math.cos(turn - idle.lag * Math.PI * 2), waist: 0, hem: 0 }, from: null,
    },
  };
}

export function Harrow({ still }: { readonly still: boolean }) {
  const surface = useRef<HTMLCanvasElement>(null);
  const box = useDesignBox();
  const fit = useRef({ scale: 1, form: "desk" as Form });
  fit.current = { scale: box?.scale ?? 1, form: box?.form ?? "desk" };
  const redraw = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    const canvas = surface.current;
    if (canvas === null || unavailable()) return;
    let city: ReturnType<typeof world>;
    try {
      city = world(canvas, { makeWorld, makeCast, ...LIGHTS, accent: 0xff9a53 }, "title", true);
    } catch {
      return;
    }
    const augie = new Standing();
    city.actors.add(augie.root);
    const draw = (ms: number): void => {
      const t = still ? 0 : ms / 1000;
      const [w, h] = [canvas.clientWidth, canvas.clientHeight];
      city.size(fit.current.scale, fit.current.form);
      const his = stands(w, h, t);
      augie.root.visible = his !== null && bodyOf(AUGIE) !== null;
      if (his !== null && augie.root.visible) augie.show(his.stance, { tint: null, toward: 0, drain: 0, value: 1, alpha: 1, rim: 0, rimColor: RIM, clip: null, lamp: 0.6, act: 1, side: 1, sway: his.sway, now: t, time: t, wind: still ? 0 : windAt(t), still: true }, 0, 5 / Math.max(1, h), w / 2, h / 2);
      city.draw(t);
    };
    let frame = 0;
    let previous = -FRAME_MS;
    const tick = (ms: number): void => {
      if (ms - previous >= FRAME_MS) {
        draw(ms);
        previous = ms;
      }
      if (!still) frame = requestAnimationFrame(tick);
    };
    tick(0);
    redraw.current = () => draw(Math.max(0, previous));
    const feet = artManifest()?.characters["augie"];
    void loadBody(AUGIE, { x: feet?.anchor ?? 0, y: feet?.baseline ?? 0 }).then(() => {
      redraw.current();
      // Until he has come the still of the same picture stands under it (run/TitlePage.tsx `SoftStreet`).
      canvas.style.opacity = "1";
    });
    const resize = new ResizeObserver(() => redraw.current());
    resize.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      redraw.current = () => {};
      augie.destroy();
      city.destroy();
    };
  }, [still]);
  // A new scale or form leaves the canvas's own size as it was, so no resize is seen: drawn again at its resolution.
  useLayoutEffect(() => redraw.current(), [fit.current.scale, fit.current.form]);
  return <canvas ref={surface} aria-hidden="true" data-cinema="title" style={{ position: "absolute", inset: 0, pointerEvents: "none", width: "100%", height: "100%", display: "block", opacity: 0, transition: still ? "none" : "opacity 400ms" }} />;
}
