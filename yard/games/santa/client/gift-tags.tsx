// The signs of what a present brings at each house of the map, and the button that hangs them out. (the owner, 2026-12-25: "on the map there should be a
// toggle to show which presents do what, help me plan out my route")

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TIP_SPARE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { GiftSign } from "./gift-signs.ts";
import type { Gift, GiftPicture } from "./gifts.ts";
import { Parcel } from "./presents.tsx";

/** What is done to a card: it goes, it gets better, it is a rare one, or there is one more of it. */
const DONE: Readonly<Record<"out" | "better" | "rare" | "same", ReactNode>> = {
  out: <path d="M4 8L12 17M12 8L4 17" stroke="#c4242c" strokeWidth="2.8" fill="none" strokeLinecap="round" />,
  better: <path d="M8 18V8M4.200 11.500L8 7.500L11.800 11.500" stroke="#1f7a3f" strokeWidth="2.800" fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  rare: <path d="M8 6.500L9.700 10.600L14 11L10.700 13.900L11.700 18.200L8 15.900L4.300 18.200L5.300 13.900L2 11L6.300 10.600Z" fill="#e0a100" stroke="var(--k)" strokeWidth="1" strokeLinejoin="round" />,
  same: <path d="M4.500 8.500H11.500M4.500 12.500H11.500M4.500 16.500H9" stroke="var(--k)" strokeWidth="1.800" fill="none" strokeLinecap="round" />,
};
function Pictured({ of, size, alone }: { readonly of: GiftPicture; readonly size: number; readonly alone: boolean }) {
  if ("art" in of) return <Art artKey={of.art} w={size} h={size} fit={of.art.startsWith("card/") ? "cover" : "contain"} />;
  if ("glyph" in of) return <span style={{ display: "block", position: "relative", color: of.glyph === "health" ? "#d3262e" : "#a4682f" }}><Glyph name={of.glyph} size={size} />{alone && <span style={{ position: "absolute", left: 0, right: 0, top: size * 0.24, textAlign: "center", fontSize: size * 0.46, letterSpacing: "-.02em", color: "#fff", textShadow: "0 0 2px var(--k), 0 0 2px var(--k), 0 0 2px var(--k)" }}>{of.n}</span>}</span>;
  const two = of.cards.length > 1;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 26 26" style={{ display: "block" }}>
      {of.cards.map((c, i) => <g key={i} transform={two ? `translate(${i * 11 - 0.5} ${i * 3}) scale(.92)` : "translate(5 0)"}><rect x="1" y="2" width="14" height="20" rx="2" fill="var(--sheet)" stroke="var(--k)" strokeWidth="1.800" />{DONE[c]}</g>)}
    </svg>
  );
}

export const GIFTS_CSS = `
.i-gift { position: absolute; box-sizing: border-box; display: flex; align-items: center; gap: 4px; padding: 0 0 0 1px; background: var(--sheet); color: var(--k); border: 1.5px solid var(--k); font-family: var(--font-body); font-weight: 700; line-height: 1; white-space: nowrap; }
.i-gift > :first-child { flex: none; }
.i-gift[data-got] { background: var(--glow); }
.i-page button.i-gifts { position: absolute; display: flex; align-items: center; justify-content: center; gap: 7px; box-sizing: border-box; padding: 0 10px; background: var(--sheet); color: var(--k); border: 2px solid var(--k); font: 700 var(--fs-md)/1 var(--font-body); letter-spacing: normal; text-transform: none; white-space: nowrap; min-height: 0; }
.i-page button.i-gifts[aria-pressed="true"] { background: var(--k); color: var(--sheet); border-color: var(--sheet); }
`;

/** One sign: the picture and, where there is room, the name; its full words when it is pointed at or touched. */
export function GiftTag(props: { readonly gift: Gift; readonly at: GiftSign; /** They have got one. */ readonly got: boolean; /** No way leads there any more. */ readonly lost: boolean; readonly z: number; /** Its house is the one pointed at, whose words keep off it. */ readonly pointed: boolean }) {
  const { gift, at } = props, tip = useTip({ title: gift.name, line: gift.words }, { page: gift.page, focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${gift.name}. ${gift.words}`} className="i-gift" data-gift={gift.name} data-got={props.got ? "" : undefined} {...(props.pointed ? { [TIP_SPARE]: "sign" } : {})} style={{ left: at.x, top: at.y, width: at.w, height: at.h, zIndex: props.z, fontSize: at.font, ...(props.lost ? { filter: "url(#i-sunk)" } : {}) }}>
      <span style={{ width: at.pic, height: at.pic }}><Pictured of={gift.picture} size={at.pic} alone={at.lines.length === 0} /></span>
      {at.lines.length > 0 && <span>{at.lines.map((l) => <span key={l} style={{ display: "block" }}>{l}</span>)}</span>}
    </span>
  );
}

/** The key that does what the button does. */
const KEY = "P";
/** The button of the signs, which stays as he left it. */
export function GiftsButton(props: { readonly on: boolean; readonly onPress: () => void; readonly at: { readonly right: number; readonly top: number; readonly h: number } }) {
  const { on, onPress, at } = props, ref = useRef<HTMLButtonElement>(null), press = useRef(onPress);
  press.current = onPress;
  useEffect(() => {
    // Wherever the map lies open, over another page as well, but not under one.
    const down = (e: KeyboardEvent): void => { if (e.key.toUpperCase() !== KEY || e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.target as Partial<Element> | null)?.closest?.("input, textarea") != null || ref.current?.closest("[inert]") != null) return; press.current(); };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, []);
  const tip = useTip({ title: "Presents", line: "At each house a sign says what you get for a present there.", key: KEY });
  return <button ref={ref} type="button" {...tip} className="i-gifts" data-control="presents" aria-pressed={on} onClick={onPress} style={{ right: at.right, top: at.top, height: at.h, zIndex: 173 }}><Parcel w={24} />Presents</button>;
}
