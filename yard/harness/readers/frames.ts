// A frame's hash for the reader cache: the frame's own hash (its save and tags) at a size, and a hash of what is drawn
// (the fact file without its build stamp and without what a photograph measures), so a client change that changes the
// picture asks the readers again and one that does not, does not.

import { createHash } from "node:crypto";
import type { FrameFacts } from "./types.ts";

const r1 = (n: number): number => Math.round(n);

/** What is drawn on a page, with boxes to the pixel, as a string a hash is taken of. */
export function drawn(f: FrameFacts): string {
  const box = (b: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null) => (b === null ? null : [r1(b.x), r1(b.y), r1(b.w), r1(b.h)]);
  return JSON.stringify({
    page: { screen: f.page.screen, hub: f.page.hub, over: f.page.over, window: f.page.window },
    controls: f.controls.map((c) => [c.id, box(c.box), box(c.seen), c.disabled, c.ariaDisabled, c.shown, c.coveredBy.map((h) => [h.tag, h.region]), c.why]),
    hand: f.hand.map((h) => [h.uid, h.ghost, box(h.box), h.rendered, h.edge.own, h.coveredBy.map((x) => [x.tag, x.region, x.veil])]),
    text: f.text.map((t) => [t.text, t.kind, box(t.box), t.over === null ? null : [t.over.tag, t.over.region], r1(t.font)]),
    overlays: f.overlays.map((o) => [o.tag, o.region, box(o.box), o.covers]),
    intents: f.intents.map((i) => [i.of, i.chips.map((c) => [c.sym, c.text])]),
    statuses: f.statuses.map((s) => [s.owner, s.status, s.shown]),
  });
}

/** The cache key of a frame at a size. */
export function frameKey(frameHash: string, size: string, f: FrameFacts): string {
  return createHash("sha256").update(frameHash).update("\0").update(size).update("\0").update(drawn(f)).digest("hex").slice(0, 20);
}
