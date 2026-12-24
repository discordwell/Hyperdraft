// The lamp on Work (as asked, 2026-12-23: "WORK is ready"): the world's own lamp stands on the button, dark while a card of
// the hand can still be laid on a free block. With nothing left to lay it lights up, once, and burns until a card is taken
// back or the Work goes.

import type { CSSProperties } from "react";
import { useMoves } from "./refused.tsx";
import type { CourseTurn } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { lampPost } from "./skin/land.ts";
import { Raster, cached } from "./skin/voxels.ts";

/** The lamp's picture, in its own px. */
const GRID = { w: 12, h: 20 } as const;
/** The middle of its glass, from the left and the foot. */
const GLASS = { x: 5, y: 11 } as const;

/** Whether the turn has nothing left to lay: no card of the hand goes on a block but by sending a laid one back. */
export const nothingToLay = (turn: CourseTurn | null): boolean =>
  turn !== null && Object.values(turn.spots).every((spots) => spots.every((s) => !("key" in s) || (s.back?.length ?? 0) > 0));

const lamp = cached(4, (key) => {
  const [lit, px] = key.split(" ");
  const r = new Raster(GRID.w, GRID.h);
  lampPost(r, 4, 0, 4, 1, lit === "lit");
  return r.svg({ w: GRID.w * Number(px), h: GRID.h * Number(px) });
});

const LIGHTS = "@keyframes delve-lamp-lights{0%{opacity:0;transform:scale(.2)}35%{opacity:1;transform:scale(1.6)}100%{transform:none}}";
const FILLS: CSSProperties = { position: "absolute", inset: 0 };

/** How large it is with `room` over the button, and how far from the button's side it stands: at the left on a desk; at the right on a phone, where the last foe's plate reaches over the button's left. */
export const lampAt = (room: number, phone: boolean): { readonly px: number; readonly w: number; readonly side: "left" | "right"; readonly in: number } => {
  const px = Math.max(1, Math.min(3, Math.floor(room / GRID.h)));
  return { px, w: GRID.w * px, side: phone ? "right" : "left", in: 4 * px };
};

/** Stands on the top edge of what it is drawn in, as large as the `room` over it lets it be. */
export function WorkLamp(props: { readonly lit: boolean; readonly room: number; readonly phone: boolean }) {
  const { lit, room, phone } = props, { px, side, in: from } = lampAt(room, phone);
  const moves = useMoves();
  const halo = 34 * px;
  return (
    <span aria-hidden="true" data-work-lamp={lit ? "lit" : "dark"} style={{ position: "absolute", [side]: from, bottom: "100%", width: GRID.w * px, height: GRID.h * px, pointerEvents: "none" }}>
      {lit && (
        <>
          <style>{LIGHTS}</style>
          <span style={{ position: "absolute", left: GLASS.x * px - halo / 2, bottom: GLASS.y * px - halo / 2, width: halo, height: halo, borderRadius: "50%", background: `radial-gradient(circle, ${INK.lamp} 0%, transparent 66%)`, opacity: 0.75, ...(moves ? { animation: "delve-lamp-lights 520ms ease-out" } : {}) }} />
        </>
      )}
      <span style={FILLS} dangerouslySetInnerHTML={{ __html: lamp(`${lit ? "lit" : "dark"} ${px}`) }} />
    </span>
  );
}
