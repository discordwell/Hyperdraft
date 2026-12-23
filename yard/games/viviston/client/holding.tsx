// Her own arms, reaching down from her to what she holds on the page: every `[data-held]` element is in one hand. The
// arms are the fight's (`fight/arms.ts`), so she has the same hands here as there; those that hang are folded away. They
// come out from behind her.

import type { ReactNode } from "react";
import { useEffect } from "react";
import { her, placeOf, under } from "./her-layer.tsx";
import { body } from "./ship.ts";

/** `edge`: how far down the window she is seen on this page. */
export function Holding({ arms: kinds, edge }: { readonly arms: readonly string[]; readonly edge: number }): ReactNode {
  useEffect(() => {
    const host = under().hold;
    const arms = body.arms(host);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = "";
    let frame = 0;
    let folded = false;
    const draw = (t: number): void => {
      frame = requestAnimationFrame(draw);
      const ship = her();
      if (ship === null) return;
      if (!folded) { void ship.tell({ hang: false }); folded = true; }
      const [w, h] = [innerWidth, innerHeight];
      if (size !== `${w}x${h}`) { size = `${w}x${h}`; arms.size(w, h, Math.min(2, devicePixelRatio)); }
      const roots = kinds.flatMap((kind, i) => { const at = placeOf(`arm:${i}`); return at === null ? [] : [{ i, kind, x: at.x, y: at.y }]; });
      // On a phone the wrecks are not drawn, and a place that is not there lies at the window's corner.
      const held = [...document.querySelectorAll<HTMLElement>("[data-held]")].filter((el) => el.offsetParent !== null);
      arms.draw(held.flatMap((el, i) => {
        const r = el.getBoundingClientRect();
        const on = { x: r.left + r.width / 2, y: r.top + r.height * 0.5, r: r.height * 0.42 };
        roots.sort((a, b) => Math.abs(a.x - on.x) - Math.abs(b.x - on.x));
        const root = roots.shift();
        if (root === undefined) return [];
        const skin = ship.under(root.x);
        return [{ id: `hold${i}`, looks: root.kind, metal: false, root: { x: Math.max(20, Math.min(w - 20, root.x)), y: Math.min(edge - 14, root.y) - 26 }, palm: { x: on.x, y: r.top + r.height * 0.2 }, on, size: r.height * 0.24, shut: 1, tremble: 0, tired: 0, limp: 0, lit: 0, ...(skin === null ? {} : { tone: skin.tone }) }];
      }), t / 1000, calm);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); arms.dispose(); host.replaceChildren(); void her()?.tell({ hang: true }); };
  }, [kinds.join(), edge]);
  return null;
}
