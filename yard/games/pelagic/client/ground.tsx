// The front of the sea floor, which the hand, the piles, her mana and END TURN stand on (skin/shore.ts): the act's own, in
// the light of the boss whose water it is. The cards stand in it, each a little askew and at its own height as if the
// current had set them down, a heap of it at their feet; the piles are stones in it.
//
// The ground is one picture on a layer of its own: nothing that moves over it has it painted again.

import type { CSSProperties } from "react";
import { useMemo, useSyncExternalStore } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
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

/** A card pointed at, taken up or reached by the keys: straight, and whole over those beside it. */
const STRAIGHT = ":is([data-hand-card]:hover, [data-hand-card][data-up], [data-hand-card]:has(:focus-visible))";
/** The lean goes and comes in this long, in ms. */
export const LEAN_MS = 140;
/**
 * The cards' lean. One pointed at, taken up or reached by the keys stands straight, and so does one in the air: it is
 * measured there, and leans once it is down. On the card inside, for the yard's hand has no word for it yet.
 */
export function Askew(props: { readonly uids: readonly number[] }) {
  const { uids } = props;
  const { fx } = useStore();
  const lying = (): string => uids.filter((uid) => !fx.flying(uid)).join();
  const down = useSyncExternalStore(fx.subscribe, lying, lying);
  const each = down === "" ? "" : down.split(",").map((uid) => `[data-hand-card='${uid}'] { --lean: ${leanOf(Number(uid)).toFixed(2)}deg; }`).join("\n");
  return (
    <style>{`${each}
[data-hand-card] { --leans: var(--lean, 0deg); }
[data-hand-card] > button { rotate: var(--leans); transition: translate 120ms ease-out, rotate ${LEAN_MS}ms ease-out; }
${STRAIGHT} { z-index: 60 !important; --leans: 0deg; }`}</style>
  );
}

/** A slot's place on the page, and the uid of the card in it. */
export type Stood = { readonly uid: number; readonly rect: Rect };

/** The heap's height at a card's two corners and at its middle, where a fish has its numbers, in px over the card's foot. */
const HEAP = { corner: 8, middle: 2, below: 14, beside: 12 } as const;
/** Moves with the card it is of (packages/shell/src/ui/hand/moves.ts glides that to its new place). */
const goes = (r: Rect, pace: number): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, pointerEvents: "none", ...(pace === 0 ? {} : { transition: `left ${180 * pace}ms cubic-bezier(.2, .7, .2, 1)` }) });

/** What the cards have pressed into the ground, under them. */
export function Hollows(props: { readonly backdrop: string; readonly cards: readonly Stood[]; readonly pace: number }) {
  const { hollow } = bedOf(props.backdrop);
  return (
    <>
      {props.cards.map(({ uid, rect: r }) => (
        <div key={uid} data-hollow aria-hidden="true" style={goes(r, props.pace)}>
          <svg width={r.w + 24} height={r.h + 20} viewBox={`-10 -6 ${r.w + 24} ${r.h + 20}`} style={{ position: "absolute", left: -10, top: -6 }}>
            <rect x={-1} y={3} width={r.w + 6} height={r.h + 3} rx={12} transform={`rotate(${leanOf(uid).toFixed(2)} ${r.w / 2} ${r.h / 2})`} fill={hollow} opacity={0.5} />
          </svg>
        </div>
      ))}
    </>
  );
}

/** The heap at a card's foot, over it. */
function heapOf(uid: number, w: number, h: number): string {
  const up = (nth: number, most: number): number => h - most * (0.7 + 0.6 * own(uid, nth));
  const { corner, middle, beside } = HEAP;
  return `M${-beside} ${h + 6}C${-beside * 0.4} ${up(3, corner)} ${w * 0.08} ${up(4, corner)} ${w * 0.2} ${up(5, middle)}S${w * 0.62} ${h + 2} ${w * 0.8} ${up(6, middle)}S${w + beside * 0.5} ${up(7, corner)} ${w + beside} ${h + 6}`;
}
export function Heaps(props: { readonly backdrop: string; readonly cards: readonly Stood[]; readonly pace: number }) {
  const { heap, lit } = bedOf(props.backdrop);
  return (
    <>
      <svg width={0} height={0} aria-hidden="true" style={{ position: "absolute" }}>
        <linearGradient id="pg-heap" x2="0" y2="1"><stop offset="0" stopColor={heap} /><stop offset=".55" stopColor={heap} /><stop offset="1" stopColor={heap} stopOpacity={0} /></linearGradient>
      </svg>
      {props.cards.map(({ uid, rect: r }) => {
        const top = heapOf(uid, r.w, 14);
        return (
          <div key={uid} data-heap="" aria-hidden="true" style={goes(r, props.pace)}>
            <svg width={r.w + 28} height={14 + HEAP.below} viewBox={`-14 0 ${r.w + 28} ${14 + HEAP.below}`} style={{ position: "absolute", left: -14, top: r.h - 14 }}>
              <path d={`${top}V${14 + HEAP.below}H${-HEAP.beside}Z`} fill="url(#pg-heap)" />
              <path d={top} fill="none" stroke={lit} strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
            </svg>
          </div>
        );
      })}
    </>
  );
}

/** A flat dark stone under something written, as large as that: what stood on the dark band is read on it as it was. */
export function Stone(props: { readonly nth: number }) {
  const s = (i: number, k: number): number => k * own(props.nth, i);
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", left: -9, right: -11, top: -6, bottom: -6, width: "calc(100% + 20px)", height: "calc(100% + 12px)", overflow: "visible", zIndex: -1, pointerEvents: "none" }}>
      <path d={`M${3 + s(1, 4)} ${52 + s(2, 8)}Q${2 + s(3, 4)} ${10 + s(4, 8)} ${26 + s(5, 8)} ${5 + s(6, 4)}T${74 + s(7, 6)} ${3 + s(1, 6)}Q${99 - s(2, 3)} ${12 + s(3, 10)} ${98 - s(4, 3)} ${54 + s(5, 8)}Q${97 - s(6, 4)} ${95 - s(7, 6)} ${68 + s(1, 8)} ${97 - s(2, 4)}T${22 + s(3, 6)} ${96 - s(4, 4)}Q${4 + s(5, 3)} ${92 - s(6, 6)} ${3 + s(1, 4)} ${52 + s(2, 8)}Z`} vectorEffect="non-scaling-stroke" style={{ fill: "var(--ink)", stroke: "var(--line)", strokeWidth: 1.4 }} />
    </svg>
  );
}
