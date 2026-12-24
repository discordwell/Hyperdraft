// The front of the sea floor, which the hand, the piles, her mana and END TURN stand on (skin/shore.ts): the act's own, in
// the light of the boss whose water it is. The cards stand in it, each a little askew and at its own height as if the
// current had set them down, a heap of it at their feet; the piles are stones in it.
//
// The ground is one picture on a layer of its own: nothing that moves over it has it painted again.

import type { CSSProperties } from "react";
import { useMemo } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { depthOf } from "../skin/places.ts";
import { LIP, bedIn, shore } from "../skin/shore.ts";
import { waterOf } from "../skin/waters.ts";
import { live } from "./board/live.ts";
import { DARK_WATER } from "./ends.ts";

/** `backdrop`: the water's key (table.tsx `backdropOf`). */
export function Ground(props: { readonly backdrop: string; readonly top: number; readonly w: number; readonly h: number; readonly phone: boolean }) {
  const { backdrop, w, h, phone } = props;
  const art = useMemo(() => shore(depthOf(backdrop), w, h, waterOf(backdrop), phone ? 0.5 : 1), [backdrop, w, h, phone]);
  return (
    <div data-region="band" style={{ position: "absolute", left: 0, width: w, top: props.top, height: h, background: DARK_WATER, pointerEvents: "none" }}>
      <div ref={(el) => void (live.floor = el)} data-shore="" style={{ position: "absolute", left: 0, top: -LIP, width: w, height: h + LIP, willChange: "transform" }} dangerouslySetInnerHTML={{ __html: art }} />
    </div>
  );
}

/** The bed's colours in a hunt's water. */
export const bedOf = (backdrop: string): ReturnType<typeof bedIn> => bedIn(depthOf(backdrop), waterOf(backdrop));

/** Numbers of a card's own that never change, 0 to 1: `nth` apart from one another. */
const own = (uid: number, nth: number): number => {
  let x = Math.imul(uid + 1, 0x9e3779b1) ^ Math.imul(nth + 7, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
};
/**
 * How far a card stands askew, in degrees, always the same for one card: 2 to 4 (the lead, 2026-12-23), and no more than 3,
 * so that in a full hand two that lean against one another hide no more than each other's corner.
 */
export const leanOf = (uid: number): number => (own(uid, 0) < 0.5 ? -1 : 1) * (2 + own(uid, 1));
/** How far over or under the row's line it stands on a desk, in px. */
const RISES = 5;
export const riseOf = (uid: number, phone: boolean): number => (phone ? 0 : Math.round((own(uid, 2) * 2 - 1) * RISES));

/** The grains of sand that run off a card's foot as it comes up: from where along it, how large, which way and how long; the most at its two corners. */
export const grainsOf = (uid: number): readonly { readonly x: number; readonly r: number; readonly dx: number; readonly dy: number; readonly ms: number; readonly late: number; readonly lit: boolean }[] =>
  Array.from({ length: 14 }, (_, i) => {
    const [a, b, c] = [own(uid, 20 + 3 * i), own(uid, 21 + 3 * i), own(uid, 22 + 3 * i)];
    const x = i % 3 === 2 ? 0.2 + 0.6 * a : i % 3 === 0 ? 0.14 * a : 1 - 0.14 * a;
    return { x, r: 2.5 + 3 * b, dx: Math.round((x - 0.5) * 26 * c), dy: Math.round(12 + 16 * b), ms: Math.round(240 + 180 * c), late: Math.round(70 * a), lit: i % 4 === 1 };
  });

/** Whether the row's cards stand askew: not where it is so full that it scrolls. */
export const stands = (spots: readonly HandSpot[], row: Rect): boolean => (spots.at(-1)?.x ?? 0) + (spots.at(-1)?.w ?? 0) <= row.w + 1;

/** The heap's height at a card's two corners and at its middle, where a fish has its numbers, in px over the card's foot; and how far it goes on under that and to its sides. */
const HEAP = { corner: 8, middle: 2, high: 14, below: 14, beside: 14 } as const;
/** How wide a card is that a heap is drawn for: another's is this one drawn wider or narrower. */
const HEAP_OF = 140;

/** The heap at a card's foot, as a picture in CSS. */
function heapOf(uid: number, heap: string, lit: string): string {
  const { corner, middle, high, below, beside } = HEAP;
  const [w, h] = [HEAP_OF, high];
  const up = (nth: number, most: number): string => (h - most * (0.7 + 0.6 * own(uid, nth))).toFixed(1);
  const top = `M${2 - beside} ${h + 6}C${-beside * 0.4} ${up(3, corner)} ${w * 0.08} ${up(4, corner)} ${w * 0.2} ${up(5, middle)}S${w * 0.62} ${h + 2} ${w * 0.8} ${up(6, middle)}S${w + beside * 0.5} ${up(7, corner)} ${w + beside - 2} ${h + 6}`;
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-beside} 0 ${w + 2 * beside} ${h + below}" preserveAspectRatio="none"><linearGradient id="h" x2="0" y2="1"><stop offset=".55" stop-color="${heap}"/><stop offset="1" stop-color="${heap}" stop-opacity="0"/></linearGradient><path d="${top}V${h + below}H${2 - beside}Z" fill="url(#h)"/><path d="${top}" fill="none" stroke="${lit}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></svg>`)}")`;
}
/** Where a heap lies at the foot of a card that stands in the box `rect`. */
const atFoot = (r: Rect): Rect => ({ x: r.x - HEAP.beside, y: r.y + r.h - HEAP.high, w: r.w + 2 * HEAP.beside, h: HEAP.high + HEAP.below });
/** The heaps at the feet of cards that lie in the sand on another page than the hunt's. */
export function Heaps(props: { readonly backdrop: string; readonly cards: readonly { readonly uid: number; readonly rect: Rect }[] }) {
  const { heap, lit } = bedOf(props.backdrop);
  return props.cards.map(({ uid, rect }) => <div key={uid} data-heap="" aria-hidden="true" style={{ ...at(atFoot(rect)), pointerEvents: "none", backgroundImage: heapOf(uid, heap, lit), backgroundSize: "100% 100%" }} />);
}

/** A card in the sand: how far it stands out of the row (`out`), of which `rest` is its own height at rest. */
export type InSand = { readonly uid: number; readonly out: number; readonly rest: number };

/**
 * The sand each card of the row stands in: what it has pressed into the ground, under it, and on a desk the heap at its
 * foot, over it. Both are of the card's own place in the yard's hand (ui/hand/Hand.tsx `data-aside`), so they go wherever
 * it goes, and stay in the ground as it is taken out of it.
 */
export function Sand(props: { readonly backdrop: string; readonly cards: readonly InSand[]; readonly phone: boolean; /** Whether they stand in it: not where the row is so full that it scrolls (`stands`). */ readonly stands: boolean }) {
  const { backdrop, cards, phone } = props;
  const uids = cards.map((c) => c.uid).join();
  const drawn = useMemo(() => {
    const { hollow, heap, lit } = bedOf(backdrop);
    const each = uids === "" ? [] : uids.split(",").map(Number);
    return `[data-hand-card] [data-aside]::before { content: ""; position: absolute; z-index: -1; pointer-events: none; left: -1px; top: calc(3px + var(--dug)); width: calc(100% + 6px); height: calc(100% + 3px); border-radius: 12px; background: ${hollow}; opacity: 0.5; rotate: var(--lies); transition: opacity 0.09s; }
[data-hand-card]:has([data-flying]) [data-aside]::before, [data-hand-card]:has([data-flying]) [data-aside]::after { opacity: 0; transition: none; }
[data-hand-card]:has([data-flying]) [data-shade] { opacity: 0 !important; transition: none !important; }
${each.map((uid) => `[data-hand-card='${uid}'] { --lies: ${leanOf(uid).toFixed(2)}deg; }`).join("\n")}
${phone ? "" : `[data-hand-card] [data-aside]::after { content: ""; position: absolute; z-index: 2; pointer-events: none; left: ${-HEAP.beside}px; top: calc(100% - ${HEAP.high}px + var(--dug)); width: calc(100% + ${2 * HEAP.beside}px); height: ${HEAP.high + HEAP.below}px; background-size: 100% 100%; }
${each.map((uid) => `[data-hand-card='${uid}'] [data-aside]::after { background-image: ${heapOf(uid, heap, lit)}; }`).join("\n")}`}`;
  }, [backdrop, uids, phone]);
  // One that stands out of the row answers the pointer down to its hole: the press that took it out puts it back from the same point.
  const stand = cards.map(({ uid, out, rest }) => `[data-hand-card='${uid}'] { margin-top: ${-out}px; --out: ${out - rest}px; }`).join("\n");
  return (
    <style>{`${props.stands ? drawn : ""}
[data-hand-card] { --dug: var(--out, 0px); }
[data-hand-card][data-up] { --dug: calc(var(--out, 0px) + ${UP}px); }
[data-hand-card] > button { height: calc(100% + var(--dug) + ${HEAP.below}px) !important; }
${stand}`}</style>
  );
}
/** How far the yard's hand stands a card that is up out of its row, in px (its Hand.tsx `LIFT`). */
const UP = 12;

/** A flat dark stone under something written, as large as that: what stood on the dark band is read on it as it was. */
export function Stone(props: { readonly nth: number }) {
  const s = (i: number, k: number): number => k * own(props.nth, i);
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", left: -9, right: -11, top: -6, bottom: -6, width: "calc(100% + 20px)", height: "calc(100% + 12px)", overflow: "visible", zIndex: -1, pointerEvents: "none" }}>
      <path d={`M${3 + s(1, 4)} ${52 + s(2, 8)}Q${2 + s(3, 4)} ${10 + s(4, 8)} ${26 + s(5, 8)} ${5 + s(6, 4)}T${74 + s(7, 6)} ${3 + s(1, 6)}Q${99 - s(2, 3)} ${12 + s(3, 10)} ${98 - s(4, 3)} ${54 + s(5, 8)}Q${97 - s(6, 4)} ${95 - s(7, 6)} ${68 + s(1, 8)} ${97 - s(2, 4)}T${22 + s(3, 6)} ${96 - s(4, 4)}Q${4 + s(5, 3)} ${92 - s(6, 6)} ${3 + s(1, 4)} ${52 + s(2, 8)}Z`} vectorEffect="non-scaling-stroke" style={{ fill: "var(--ink)", stroke: "var(--line)", strokeWidth: 1.4 }} />
    </svg>
  );
}
