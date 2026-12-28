// What a card of her hand brings to the multiplier if she plays it now, in the corner of its picture: the piece (piece.tsx)
// that then goes into the number at the line's end. So she sees which card makes the line larger, and by how much, before
// she points at one; a card that brings nothing has none. The one that makes four of a kind has the four over its number:
// the fourth spin, by which the multiplier leaps, is the largest thing in the hand; any other four are for a ride. While she
// looks at a card, the others say what they would bring after that one. What is told: would.ts `useBrings`.

import { useLayoutEffect, useRef, useState } from "react";
import { useCardPart } from "../../../packages/shell/src/ui/Words.tsx";
import type { Bring } from "./brought.ts";
import { GOD_TRICK_WORDS, type Box, boxIn } from "./line.tsx";
import { PieceMark, pieceBox, piecePx, pieceSays } from "./piece.tsx";
import type { Kind } from "./shape.tsx";
import { cutAt } from "./stickers.ts";

/** How large it is of what its number asks for, the least its letters are, and how far inside the card's edge it stands. */
const SIZE = { desk: { k: 1.1, least: 14, in: 5 }, phone: { k: 0.72, least: 11, in: 2 } } as const;

/** The four signs with no number under them (nobody can know it, or it is none): the letters they are a share of, so that they are as large as a piece. */
const ALONE = 44;

/** Narrower than this, over a number with four signs on it nothing of the wheel would be seen: they hang under it, beside the wheel. */
const SLIM = 60;
/** So far past the picture's foot what hangs is still clear of the name's letters. */
const OVER_FOOT = 5;

type Lies = { readonly left: number; readonly top: number; readonly px: number };
/**
 * Where it lies on a card: from the corner under the cut (`right`, `top`), as large as it may be without going over the
 * picture's foot, past its other side (`left`) or over what else lies there: the wheel, the plate of a card of two signs,
 * what a card takes, and what it is stamped with. `w`, `h`: how large it is, in shares of its size. Where even the least of it lies on what the card takes, it
 * goes under that, beside the wheel, or left of it; null where that is too small to read. Regression (all cards side by side, 2026-12-24): in a phone's full hand the star that
 * stood here lay on what Blindside takes, and neither could be read.
 */
function pieceLies(on: { readonly left: number; readonly right: number; readonly top: number; readonly foot: number; readonly w: number; readonly h: number; readonly px: number; readonly least: number; readonly wheel: Box | null; readonly others: readonly Box[] }): Lies | null {
  const { left, right, top, foot, w, h, wheel, others } = on, holds = (wide: number, high: number): number => Math.min(on.px, wide / w, high / h);
  const over = (px: number): readonly Box[] => [...(wheel === null ? [] : [wheel]), ...others].filter((o) => o.right > right - w * px && o.left < right && o.bottom > top && o.top < top + h * px);
  const most = holds(right - left, foot - top);
  let px = most;
  while (px > on.least && over(px).length > 0) px -= 0.5;
  // Beside what else lies there, as on a card of two signs, whose plate lies at the picture's foot.
  const by = Math.min(...others.map((o) => o.left)) - 3, wide = others.length === 0 ? 0 : holds(by - left, foot - top), at = { left: by - w * wide, top, px: wide };
  const beside = wide < on.least || (wheel !== null && wheel.right > at.left && wheel.left < by && wheel.top < top + h * wide && wheel.bottom > top) ? null : at;
  const hit = over(px), marks = hit.filter((o) => o !== wheel);
  if (marks.length === 0) return beside !== null && beside.px > px * 1.2 ? beside : { left: right - w * px, top, px };
  const under = Math.max(...marks.map((o) => o.bottom)), small = holds(right - Math.max(left, wheel?.right ?? left), foot - under);
  if (small * h >= 8) return { left: right - w * small, top: foot - h * small, px: small };
  return beside;
}

const OUTLINE = "0 2px 3px rgba(9,11,16,.7), 0 0 0 1.5px var(--game-ink)";

/** What its words say: how much, and of what that is. */
const words = (b: Bring): string =>
  [...(b.piece === null ? [] : [`Play it and your multiplier goes ${b.piece.adds < 0 ? "down" : "up"} by that much: ${b.piece.why}.`]), ...b.four.map((k) => GOD_TRICK_WORDS[k])].join(" ");

/** `w`: how wide the card is; `inSight`: how much of that the next one leaves; `top`: where the card's own top is in its place; `cut`: the kinds it is cut by, for its corner. */
export function Brings(props: { readonly bring: Bring | undefined; readonly w: number; readonly inSight?: number | undefined; readonly top: number; readonly cut: readonly Kind[]; readonly phone?: boolean }) {
  const b = props.bring ?? { piece: null, four: [] }, adds = b.piece?.adds ?? 0, says = pieceSays(adds);
  const at = SIZE[props.phone === true ? "phone" : "desk"], right = Math.min(props.w, props.inSight ?? props.w) - at.in;
  // On a slim card that takes something too there is room for the number alone, beside the wheel.
  const [bare, setBare] = useState(false), lay = (bare: boolean) => {
    const four = bare ? [] : b.four, hangs = right < SLIM && adds !== 0 && four.length === 1, box = pieceBox(adds, hangs ? [] : four, bare);
    const px = Math.min((adds === 0 ? ALONE : piecePx(adds)) * at.k, (right - at.in) / Math.max(box.w, 0.1)), wide = box.w * px;
    // Under the cut, where its edge comes down furthest over it.
    return { four, hangs, box, px, left: right - wide, top: props.top + Math.max(...[0, 0.25, 0.5, 0.75, 1].map((s) => cutAt(props.cut, (right - wide * s) / props.w))) * props.w + at.in };
  };
  const { four, hangs, px, left, top } = lay(bare);
  const { ref: tipAt, ...tip } = useCardPart({ title: adds === 0 ? "Four of a kind" : says, line: words(b) });
  const mark = useRef<HTMLSpanElement>(null), shows = adds !== 0 || b.four.length > 0;
  // A slim card lays its name on two lines once it has measured it, and its picture is lower then.
  const [, again] = useState(0);
  useLayoutEffect(() => {
    const picture = mark.current?.parentElement?.querySelector(".card-window");
    if (picture == null || typeof ResizeObserver === "undefined") return;
    const sees = new ResizeObserver(() => again((n) => n + 1));
    sees.observe(picture);
    return () => sees.disconnect();
  }, [shows]);
  useLayoutEffect(() => {
    const el = mark.current, host = el?.offsetParent, picture = el?.parentElement?.querySelector<HTMLElement>(".card-window");
    if (el == null || host == null || picture == null) return;
    const boxOf = (part: HTMLElement): Box => boxIn(host, part);
    // A card still on its way into the hand is hidden, and all on it: what lies there will be there.
    const hidden = (x: HTMLElement): boolean => getComputedStyle(x).visibility === "hidden", comes = hidden(picture);
    const seen = (q: string): readonly Box[] => [...el.parentElement!.querySelectorAll<HTMLElement>(q)].filter((x) => x.offsetWidth > 0 && (comes || !hidden(x))).map(boxOf);
    const foot = boxOf(picture).bottom - 2, wheel = seen(".card-cost")[0] ?? null, others = seen("[data-takes], [data-card-signs], [data-stamp]");
    const lies = (bare: boolean): Lies | null => (({ box, px, top }) => pieceLies({ left: at.in, right, top, foot, px, least: at.least, wheel, others, ...box }))(lay(bare)), whole = lies(false), alone = whole ?? lies(true);
    if (adds !== 0 && bare !== (whole === null && alone !== null)) return setBare(whole === null && alone !== null);
    // With no place clear of all that, it is as small as can be read, in its corner. Regression (played in a low window,
    // 2026-12-28): it was as large as its number asks for then, and lay over the card's name and its points.
    const { w } = lay(false).box, small = Math.min(at.least, px, (right - at.in) / Math.max(w, 0.1)), is = alone ?? { left: right - w * small, top, px: small };
    Object.assign(el.style, { fontSize: `${is.px}px`, left: `${is.left}px`, top: `${is.top}px` });
    // Four signs that hang are left away where they would hang over the card's name: the raised card has them. Regression
    // (played, 2026-12-28): eight cards on a phone, each with what it costs over its picture, read "FUL SEND" and "BLIN SIDE".
    const hung = el.querySelector<HTMLElement>("[data-four]");
    if (hangs && hung !== null) hung.style.visibility = boxOf(hung).bottom > foot + OVER_FOOT ? "hidden" : "";
  });
  if (!shows) return null;
  return (
    <PieceMark
      piece={(el) => (tipAt(el), void (mark.current = el))}
      adds={adds}
      four={four}
      bare={bare}
      px={`${px}px`}
      anew={b.anew === true}
      attrs={{ ...tip, role: "img", "aria-label": `${adds === 0 ? "" : `${says}. `}${words(b)}`, "data-brings": adds, ...(b.four.length > 0 ? { "data-leap": b.four.join(" ") } : {}), ...(b.anew === true ? { "data-anew": "" } : {}) }}
      style={{ position: "absolute", left, top, zIndex: 2, boxShadow: OUTLINE }}
      hangs={hangs ? { boxShadow: OUTLINE } : undefined}
    />
  );
}
