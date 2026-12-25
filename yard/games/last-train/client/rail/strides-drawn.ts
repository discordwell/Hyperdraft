// The four drawings of a stride on the stage (strides.ts), their legs bent back with the ground.

import type { Texture } from "pixi.js";
import { Container } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import { Sheet } from "./horse.ts";
import { type Cut, type Loop, NET, type Stride, bentAt, drawingAt, foldsAt, strideAt, swingAt, whirl } from "./strides.ts";

/** What the drawings are laid by: `k`, px of the page to one of the painting's; the drawing it is in off the ground in a leap, by its place on the sheet, or null on it; whether it has just thrown; how far its forelegs have gone from under it (stumble.ts); and the loop, where that is not the stride's (`whirl`), null while it is out of his hand. */
export type How = { readonly k: number; readonly aloft: number | null; readonly threw: boolean; readonly trips: number; readonly loop: Loop | null | undefined };

/** Lay the drawings in the idle painting's px; the call shows the one of that moment. */
export function strides(row: Stride, texture: Texture, group: Container, salt: number): (stride: number, how: How) => void {
  const lay = (into: Container, [x, y, rim, w, h, left, top]: Cut): readonly Sheet[] =>
    ([[rim, INK.steel], [x, DRAW.white]] as const).map(([from, tint]) => {
      const s = new Sheet(texture, [from, y, w, h, left, top, row.px], NET.cols, NET.rows);
      s.mesh.tint = tint;
      into.addChild(s.mesh);
      return s;
    });
  // It hangs behind his hat, and turns about his hand.
  const loose = new Container();
  if (row.loop !== undefined) {
    for (const s of lay(loose, row.loop)) s.lay(() => {});
    loose.pivot.set(...row.hand!);
    loose.position.set(...row.hand!);
    group.addChild(loose);
  }
  const drawn = row.cuts.map((c) => lay(group, c));
  const threw = row.throw === undefined ? [] : lay(group, row.throw);
  for (const s of threw) s.lay(() => {});
  const ground = Math.max(...row.cuts.map((c) => c[6] + c[4] * row.px));
  return (at, { k, aloft, threw: has, trips, loop }) => {
    const u = strideAt(at, salt);
    // In a leap no foot has ground to go back with.
    const shown = has ? -1 : (aloft ?? drawingAt(u));
    const by = aloft !== null ? 0 : swingAt(u, row.wide * k) / k;
    for (const [i, pair] of drawn.entries()) {
      const [, , , w, , left] = row.cuts[i]!;
      for (const s of pair) {
        s.mesh.visible = i === shown;
        if (i !== shown) continue;
        s.lay((x, y, to) => {
          const up = (ground - y) / row.tall;
          to.x = x + by * bentAt(1 - up);
          if (trips !== 0) to.y = y + foldsAt(trips, row.tall, (x - left) / (w * row.px), up);
        });
      }
    }
    for (const s of threw) s.mesh.visible = has;
    const held = has ? null : loop === undefined ? whirl(u) : loop;
    loose.visible = held !== null;
    if (held !== null) {
      loose.rotation = held.turn;
      loose.scale.set(held.wide, held.high);
    }
  };
}
