// The small event at a signal, put before her and under the page's words, so that nothing of it lies over a button (asked
// for by the lead, 2026-12-23). It takes no clicks and holds nobody up: whoever answers ends it. It happens once: whoever
// comes back to the page from the wiki finds it as it was left.

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import type { Reach } from "../fight/arms-types.ts";
import { bear, her, placeOf, under } from "../her-layer.tsx";
import { opening, pace as moves, quick } from "../move/pace.ts";
import { usePoint } from "../point.ts";
import { body } from "../ship.ts";
import { ahead } from "../../ship-painted/ahead.ts";
import { pace } from "../../ship/watch.ts";
import type { Cue } from "./heard.ts";
import { cues, voice } from "./heard.ts";
import type { G, Palm, Place, Root } from "./scene.ts";
import { AFTER, clamp, hangs, soft } from "./scene.ts";
import { brings, shows } from "./shows.ts";
import type { Happens as What, Told } from "./table.ts";

/** What has happened already: the run's day and the signal. */
let done = "";
/** Her hands come out of her as those that hung there fold away, and all of it goes with the page; ms. */
const GROWS = 240, GOES = 170;
/** From the chart she comes to us small: it begins when she is so far that one sees what she holds. */
const SAILS = 380;
/** It waits this long at the most for a painting that is not here yet; ms. */
const WAITS = 900;

const paper = (host: HTMLElement): { readonly canvas: HTMLCanvasElement; readonly g: G } => {
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  host.append(canvas);
  return { canvas, g: canvas.getContext("2d") as G };
};

/** Whether it has been told already. */
export const wasTold = (when: string): boolean => done === when;
/** Says what is heard of it, from now on. Nothing where it was told before. */
export function says(all: readonly Cue[], when: string): ReturnType<typeof setTimeout>[] {
  const waits = done === when ? [] : all.map(({ at, say }) => setTimeout(say, at * quick()));
  done = when;
  return waits;
}
/** A signal with a painting: there somebody is only heard on the radio, or nobody. */
export function Calls({ calls, when }: { readonly calls: boolean; readonly when: string }): ReactNode {
  useEffect(() => { const waits = says(opening() === 0 ? [] : voice(calls), when); return () => waits.forEach(clearTimeout); }, [calls, when]);
  return null;
}
/** `when`: the day and place of the run, so that the same signal is told once. `box`: which container it is about. */
export function Happens({ what, told, when, arms: kinds, box, room, container }: { readonly what: What; readonly told: Told; readonly when: string; readonly arms: readonly string[]; readonly box: DesignBox; readonly room: Place["room"]; readonly container: Place["box"] }): ReactNode {
  // Looked at close she is not where her hands would be.
  const { maybe } = usePoint(), close = maybe !== null && maybe.is !== "home" && maybe.is !== "person", host = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (host.current === null) return;
    Object.assign(host.current.style, { transition: "opacity .14s", opacity: close ? "0" : "1" });
  }, [close]);
  useEffect(() => {
    const layer = document.createElement("div"), still = moves() === 0, stands = opening() === 0, before = stands || done === when, k = quick();
    layer.className = "hf-happens";
    under().her.parentElement!.append(layer);
    host.current = layer;
    const back = paper(layer), arms = body.arms(layer), front = paper(layer), show = shows(what);
    layer.querySelectorAll<HTMLElement>(".hff-arms").forEach((el) => Object.assign(el.style, { position: "absolute", inset: "0", width: "100%", height: "100%" }));
    let frame = 0, size = "", from = -1, ready = false, last: readonly Reach[] = [];
    let waits: ReturnType<typeof setTimeout>[] = [];
    const roots: (Root | null)[] = kinds.map(() => null);
    // What sits in her is seen as she sails in; all else begins when she is there.
    const sits = what.is === "hands" && what.with === "missile";
    const begins = performance.now() + (document.body.dataset["came"] === "chart" ? SAILS * opening() : 0);
    const draw = (t: number): void => {
      frame = requestAnimationFrame(draw);
      const ship = her(), dots = Math.min(pace.ratio(), 2), scale = (innerWidth / 1728) * (box.form === "phone" ? 1.35 : 1), here = from >= 0 || brings(what, container.paint, scale * dots);
      if (ship === null || ship.coming() || !ready) return;
      const early = from < 0 && (t < begins || (!here && t < begins + WAITS));
      if (early && !sits) return;
      if (!early && from < 0) {
        from = t;
        bear({ hang: false });
        waits = says(stands ? [] : cues(told), when);
      }
      const [w, h] = [innerWidth, innerHeight], as = `${w}x${h}x${dots}`;
      if (size !== as) {
        size = as;
        arms.size(w, h, dots);
        for (const { canvas } of [back, front]) { canvas.width = Math.round(w * dots); canvas.height = Math.round(h * dots); }
      }
      kinds.forEach((_, i) => { const x = placeOf(`arm:${i}`)?.x, r = x === undefined ? null : ship.under(x); roots[i] = r; });
      const s = box.scale;
      const at: Place = {
        k: scale, roots, part: placeOf, now: still ? 0 : t / 1000, box: container,
        room: { left: room.left * s + box.offset.x, right: room.right * s + box.offset.x, top: room.top * s + box.offset.y, bottom: room.bottom * s + box.offset.y },
      };
      for (const { g } of [back, front]) { g.setTransform(dots, 0, 0, dots, 0, 0); g.clearRect(0, 0, w, h); }
      if (early) { show(at, 0, back.g, front.g); pace.drew(); return; }
      const time = still || before ? AFTER : (t - from) / k, works = new Map(show(at, time, back.g, front.g).map((p) => [p.arm, p]));
      const out = still || stands ? 1 : clamp((t - from) / GROWS);
      last = kinds.flatMap((kind, i): Reach[] => {
        const root = roots[i], p: Palm | null = works.get(i) ?? hangs(at, i);
        if (root == null || p === null) return [];
        const q = soft(0, 1, out);
        return [{ id: `at${i}`, looks: "plain", metal: false, ...(kind === "plain" ? {} : { arm: kind }), root, out: { x: root.nx, y: root.ny }, tone: root.tone, palm: { x: root.x + (p.x - root.x) * q, y: root.y + (p.y - root.y) * q }, on: p.on ?? null, size: p.size * scale * (0.4 + 0.6 * q), shut: p.shut, tremble: p.tremble ?? 0, tired: p.tired ?? 0, limp: p.limp ?? 0, lit: 0 }];
      });
      // Whoever is nearest to us is drawn last.
      last = [...last].sort((a, b) => a.size - b.size);
      arms.draw(last, t / 1000, still);
      pace.drew();
    };
    void ahead({ hands: ["plain"], foes: [] }).then(() => { ready = true; });
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      waits.forEach(clearTimeout);
      host.current = null;
      // Her hands are another page's from now on: what is seen of them fades as a picture.
      const hand = layer.querySelector<HTMLCanvasElement>(".hff-arms");
      if (last.length > 0 && hand !== null && opening() > 0) {
        arms.draw(last, performance.now() / 1000, still);
        const { g, canvas } = front, on = paper(layer);
        on.canvas.width = canvas.width; on.canvas.height = canvas.height;
        on.g.drawImage(hand, 0, 0, canvas.width, canvas.height);
        g.canvas.before(on.canvas);
        layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GOES * moves(), fill: "forwards" }).finished.then(() => layer.remove(), () => layer.remove());
      } else layer.remove();
      arms.dispose();
      bear({ hang: true });
    };
  }, [told, when, kinds.join(), box, container.id]);
  return null;
}
