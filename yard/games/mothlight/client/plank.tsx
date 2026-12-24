// The board a choice is written on, and the posts its page's boards are lashed to (skin/boards.ts). A board is drawn at the
// size its words take, so its grain, its nails and its rope are never stretched.

import type { CSSProperties } from "react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { installBoardCss, plankSvg, postsSvg } from "./skin/boards.ts";

installBoardCss();

/** How far in from its ends a board is lashed. */
const LASHED = 34;
type Size = { readonly w: number; readonly h: number };

/** Behind the words of the button it stands in, whose class is `planked`. */
export function Plank(props: { /** Its place among the page's: no two are cut alike. */ readonly n: number; readonly off?: boolean; /** It is nailed to what is behind it, not lashed to posts. */ readonly loose?: boolean; readonly k?: number; /** Where its light comes from, in shares of its size. */ readonly from?: readonly [x: number, y: number] }) {
  const { n, off = false, loose = false, k = 1, from = [0.02, 0.3] } = props;
  const ref = useRef<HTMLSpanElement>(null), id = `plank${useId().replace(/\W/g, "")}`, [size, setSize] = useState<Size | null>(null);
  useLayoutEffect(() => {
    const board = ref.current?.parentElement;
    if (board == null) return;
    const fit = (): void => setSize((was) => (was?.w === board.offsetWidth && was.h === board.offsetHeight ? was : { w: board.offsetWidth, h: board.offsetHeight }));
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const sees = new ResizeObserver(fit);
    sees.observe(board);
    return () => sees.disconnect();
  }, []);
  const svg = size === null || size.w === 0 ? "" : plankSvg(size.w, size.h, { n, id, off, k, from, lashed: !loose, tied: loose ? [14 * k, size.w - 14 * k] : [LASHED * k, size.w - LASHED * k] });
  return <span ref={ref} aria-hidden="true" className="plank" dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** The posts at both ends of boards `w` wide, `h` tall, going down into the water. */
export function Posts({ w, h, k = 1, at = [LASHED * k, w - LASHED * k], style }: { readonly w: number; readonly h: number; readonly k?: number; readonly at?: readonly number[]; readonly style?: CSSProperties }) {
  const id = `posts${useId().replace(/\W/g, "")}`;
  return <span aria-hidden="true" className="posts" style={style} dangerouslySetInnerHTML={{ __html: postsSvg(w, h, at, k, id) }} />;
}
