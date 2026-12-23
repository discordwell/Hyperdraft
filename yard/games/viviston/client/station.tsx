// The dock itself (asked for so, 2026-12-23): a station in open space that has her in two closed collars. What is behind
// her lies in the layer of the sky: its plated side, its towers, the legs and the far halves of the collars, and
// containers going along its deck. The near halves lie over her, on the page.

import type { CSSProperties, ReactNode } from "react";
import { useMemo } from "react";
import { createPortal } from "react-dom";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { painted } from "./art.ts";
import type { Stand } from "./her-layer.tsx";
import { under } from "./her-layer.tsx";

/** She is this long where the station's picture is as large as it was taken, in the page's pixels. */
const LONG = 535;
/** Where the collars close round her: along her from her middle and up from it, in her lengths, how wide each is, and how far down it her hand lies; before her tail, and behind her head. */
const COLLARS = [{ x: -0.208, y: 0.042, wide: 0.72, hand: 20 }, { x: 0.293, y: 0.012, wide: 0.9, hand: 30 }] as const;
/** A hand of hers on a collar, in the page's pixels, and how high it is for its width. */
const HAND = { w: 38, high: 1.16 } as const;
/** The station's picture: its size, where she lies in it, and how far under that its deck is. */
const PICTURE = { w: 2600, h: 1200, x: 1300, y: 300, deck: 92 } as const;
const PASSING = [{ box: 1, s: 74, at: 0.1 }, { box: 3, s: 91, at: 0.55 }, { box: 4, s: 83, at: 0.8 }] as const;

const slot = (name: string, style: CSSProperties, className: string): ReactNode => <img key={name + String(style.left)} className={className} src={painted(`dock/${name}`) ?? undefined} alt="" style={style} />;
/** One half of both collars, where `at` is a place of the page and `k` its scale. */
function halves(which: "back" | "front", { x, y, w }: Stand, map: (x: number, y: number) => readonly [number, number], k: number): ReactNode {
  return COLLARS.map((c) => {
    const s = (w / LONG) * c.wide * k, [cx, cy] = map(x + c.x * w, y - c.y * w);
    return slot(`collar-${which}`, { left: cx - 78 * s, top: cy - 500 * s, width: 156 * s, height: 1000 * s }, "hf-collar");
  });
}

/** What is behind her. Its deck is at one height on every page of a dock: she may lie higher or lower, and the station stands. */
export function Station({ box, stand }: { readonly box: DesignBox; readonly stand: Stand }): ReactNode {
  const phone = box.form === "phone", deck = phone ? 82 : box.size.h * 0.285 - 22;
  const still = useMemo(() => new URLSearchParams(location.search).has("still"), []);
  const on = (x: number, y: number): readonly [number, number] => [x * box.scale + box.offset.x, y * box.scale + box.offset.y];
  const [cx, dy] = on(stand.x, deck);
  // The picture is wider than any window: it covers what there is, and its deck is where the page says.
  const s = Math.max(phone ? 0.52 : box.size.w / 1728, innerWidth / box.scale / PICTURE.w) * box.scale;
  return createPortal(
    <div className="hf-station" data-still={still} aria-hidden="true">
      {slot("station", { left: cx - PICTURE.x * s, top: dy - (PICTURE.y + PICTURE.deck) * s, width: PICTURE.w * s, height: PICTURE.h * s }, "hf-wall")}
      <div className="hf-berth" style={{ height: dy + 6 * s }}>{halves("back", stand, on, box.scale)}</div>
      {PASSING.map((p) => <i key={p.box} className="hf-passes" style={{ top: dy - 27 * s, width: 40 * s, height: 30 * s, backgroundImage: `url("${painted(`box/${p.box}`)}")`, animationDuration: `${p.s}s`, animationDelay: `${-p.s * p.at}s`, "--at": `${p.at * 100}vw` } as CSSProperties} />)}
    </div>, under().water);
}
/** What is before her, and what two of her hands lie on. */
export function Collars({ stand }: { readonly stand: Stand }): ReactNode {
  return <div className="hf-collars" aria-hidden="true">{halves("front", stand, (x, y) => [x, y], 1)}{COLLARS.map((c, i) => { const w = (stand.w / LONG) * HAND.w, h = w * HAND.high; return <img key={c.x} className="hf-laid" src={painted("dock/hand") ?? undefined} alt="" style={{ left: stand.x + c.x * stand.w - w * (i === 0 ? 0.36 : 0.64), top: stand.y - c.y * stand.w + c.hand * (stand.w / LONG) - h * 0.45, width: w, height: h, ...(i === 0 ? {} : { scale: "-1 1" }) }} />; })}</div>;
}
