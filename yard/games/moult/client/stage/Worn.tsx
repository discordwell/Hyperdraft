// Her relics on the Porter's back (mechanics/beasts/hasp.ts `carries`): each hangs there in its own picture and says what it does when it
// is pointed at. While he owes her one they come up larger with a word under them that says so, and a press on one takes it back: it goes
// to its place in the margin, as all that are left do as he falls and when Perkin Loy's shell of him breaks.

import { useLayoutEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { RelicId } from "../../../../packages/core/src/index.ts";
import { INK } from "../inks.ts";
import { usePace } from "../pages/goes.tsx";
import type { Placed } from "../table.tsx";
import { hung } from "./hung.ts";

/** His back, in shares of his height: how far behind his feet its middle is and how high, half its width and half its height; and the pack it makes on Perkin Loy. */
const BACK = { x: 0.06, y: 0.72, w: 0.36, h: 0.22 }, PACK = { x: 0.26, y: 0.64, w: 0.24, h: 0.24 };
/** The tips of his hooks, behind his feet and up, in shares of his height (pictures/book/foe/porter/rest.webp), in the order they are hung with: a few are spread over all of him. */
const HOOKS: readonly (readonly [x: number, y: number])[] = [[-0.12, 0.95], [0.194, 0.907], [-0.073, 0.73], [0.134, 0.785], [0.33, 0.83], [-0.4, 0.828], [0.426, 0.751], [0.067, 0.956], [0.287, 0.697], [-0.193, 0.8], [-0.003, 0.907], [-0.277, 0.893]];
/** How large one hangs there, a share of his height. */
const HUNG = 0.13;
/** A relic on his back, px at the most; and one she may press, at the least: on a phone for a finger. */
const MOST = 60, PRESSED = { phone: 40, desk: 58 } as const;
const GOES_MS = 420, MARGIN = '[data-region="relics"]';
/** Cut out with a rim of bare leaf, as everybody on the ground is. */
const RIM = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${INK.flake})`).join(" ");

/** One of hers as the page has it. */
type Hers = { readonly relic: RelicId; readonly name: string; readonly text: string; /** Its place among all she has: it keeps its hook when another goes home. */ readonly place: number };
type Spot = { readonly x: number; readonly y: number; readonly size: number };
/** Where the one in that place hangs, from the middle of his back: by its top from a hook's tip, the thirteenth lower on the first. */
export function onHook(place: number, height: number): Spot {
  const [x, y] = HOOKS[place % HOOKS.length]!, size = Math.min(MOST, HUNG * height), again = Math.floor(place / HOOKS.length);
  return { x: (x - BACK.x) * height + size * (0.1 + 0.2 * again), y: (BACK.y - y) * height + size * (0.4 + 0.6 * again), size };
}
/** Where `n` of them hang about the middle, in rows that stand half a place aside of one another. `least`: as large as this, and as wide a heap as it takes. */
export function hangs(n: number, w: number, h: number, least: number): readonly Spot[] {
  const rows = (size: number): number[] => { const wide = Math.max(1, Math.floor(w / size)), out: number[] = []; for (let left = n; left > 0; ) { const now = Math.min(left, Math.max(1, wide - (out.length % 2))); out.push(now); left -= now; } return out; };
  let size = MOST;
  while (size > 12 && rows(size).length * size * 0.92 > h) size -= 1;
  const real = Math.max(size, least), all = least > size ? rowsOf(n) : rows(size);
  return all.flatMap((k, r) => Array.from({ length: k }, (_, i) => ({ x: (i - (k - 1) / 2) * real, y: (r - (all.length - 1) / 2) * real * 0.94, size: real })));
}
/** A heap about half as high again as it is wide in places. */
function rowsOf(n: number): number[] {
  const wide = Math.ceil(Math.sqrt(n * 1.7)), high = Math.ceil(n / wide);
  return Array.from({ length: high }, (_, r) => Math.floor(n / high) + (r < n % high ? 1 : 0));
}

type Props = { readonly relics: readonly Hers[]; /** Who has them on; undefined once nobody has. */ readonly f: Placed | undefined; readonly loy: boolean; readonly owes: number; readonly keys: ReadonlyMap<string, ActionKey>; readonly phone: boolean; /** The foot of the sign over his head: no heap comes over it. */ readonly under: number; /** A card is held, and who is under the pointer is whom it is for. */ readonly held: boolean; readonly take: (key: ActionKey) => void };

export function Worn({ relics, f: now, loy, owes, keys, phone, under, held, take }: Props) {
  const back = loy ? PACK : BACK, stood = useRef(now);
  if (now !== undefined) stood.current = now;
  const f = stood.current;
  // One she has just taken is still seen on its way.
  const [shown, show] = useState(relics), open = keys.size > 0, has = (all: readonly Hers[], r: Hers): boolean => all.some((x) => x.relic === r.relic);
  if (relics.some((r) => !has(shown, r))) show(relics);
  // What one of them says stands clear of all of them, so the next can be pointed at.
  const heap = useRef<HTMLSpanElement>(null);
  if (f === undefined || shown.length === 0) return null;
  // Each on a hook of his, but on a phone, while she may press one, in a heap wide enough for a finger; and so on Loy, who has no hooks.
  const heaped = loy || (open && phone), rows = heaped ? hangs(relics.length, 2 * back.w * f.height, 2 * back.h * f.height, open ? PRESSED[phone ? "phone" : "desk"] : 0) : [];
  const spots = heaped ? rows : relics.map((r) => ((at) => (open ? { ...at, size: Math.max(at.size, PRESSED.desk) } : at))(onHook(r.place, f.height)));
  const reach = (of: (s: Spot) => number): number => Math.max(0, ...spots.map((s) => Math.abs(of(s)) + s.size / 2)), rx = reach((s) => s.x), ry = reach((s) => s.y), foot = Math.max(...spots.map((s) => s.y + s.size / 2));
  // A heap of eleven and more on a phone came up over what he means to do (2026-12-25).
  const mid = { x: f.feet.x + back.x * f.height, y: Math.max(f.feet.y - back.y * f.height, heaped && phone ? under + 2 + ry : 0) };
  return (
    <div ref={(el) => { hung.on = el === null ? null : { el, who: f.id }; }} data-region="worn" data-owes={owes > 0 ? "" : undefined} style={{ position: "absolute", left: mid.x, top: mid.y, width: 0, height: 0, isolation: "isolate", transformOrigin: `${f.feet.x - mid.x}px ${f.feet.y - mid.y}px`, zIndex: open ? "var(--z-live)" : undefined }}>
      <style>{CSS}</style>
      <span ref={heap} aria-hidden="true" style={{ position: "absolute", left: -rx, top: -ry, width: 2 * rx, height: 2 * ry, pointerEvents: "none" }} />
      {shown.map((r) => <One key={r.relic} of={r} at={spots[relics.findIndex((x) => x.relic === r.relic)] ?? null} actionKey={keys.get(r.relic)} heap={() => heap.current} held={held} take={take} gone={() => show((all) => all.filter((x) => x.relic !== r.relic))} />)}
      {/* BRIEF 5.179, 2026-12-25: that one of them is hers to choose was said only where one was pointed at. */}
      {open && <p data-region="take-back" role="status" style={{ position: "absolute", left: 0, top: foot + (phone ? 4 : 9), translate: "-50% 0", width: "max-content", margin: 0, padding: phone ? "1px 8px 2px" : "3px 11px 4px", background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", fontSize: "var(--fs-lg)", lineHeight: 1.15, whiteSpace: "nowrap", pointerEvents: "none" }}>Take {owes === 1 ? "one" : owes} back</p>}
    </div>
  );
}

function One(props: { readonly of: Hers; /** Null for one that goes back to her. */ readonly at: Spot | null; readonly actionKey: ActionKey | undefined; readonly heap: () => HTMLElement | null; readonly held: boolean; readonly take: (key: ActionKey) => void; readonly gone: () => void }) {
  const { at, actionKey: key } = props, { relic, name, text } = props.of, on = useRef<HTMLButtonElement>(null), last = useRef<Spot>({ x: 0, y: 0, size: 40 }), pace = usePace();
  if (at !== null) last.current = at;
  const { x, y, size } = last.current;
  const tip = useTip({ title: name, line: key === undefined ? text : `${text} Press it to have it back.` }, { page: `r:${relic}`, acts: key !== undefined, anchor: props.heap });
  useLayoutEffect(() => {
    if (at !== null) return;
    const it = on.current, place = document.querySelector(`${MARGIN} [aria-label^="${name}"]`), home = (place ?? document.querySelector(MARGIN))?.getBoundingClientRect();
    if (it === null || home === undefined || pace === 0) return props.gone();
    const r = it.getBoundingClientRect();
    // Its place there is empty until it comes.
    place?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: GOES_MS * pace });
    it.animate([{ translate: "0 0", scale: 1 }, { translate: `${home.left + home.width / 2 - r.left - r.width / 2}px ${home.top + home.height / 2 - r.top - r.height / 2}px`, scale: 40 / r.width }], { duration: GOES_MS * pace, easing: "ease-in-out", fill: "forwards" }).onfinish = props.gone;
  }, [at === null]);
  return (
    <button ref={on} type="button" {...tip} data-relic={relic} data-open={key === undefined ? undefined : ""} aria-label={`${name}: ${text}`} {...(key === undefined ? {} : { onClick: () => props.take(key) })} style={{ left: x - size / 2, top: y - size / 2, width: size, height: size, filter: RIM, pointerEvents: props.held || at === null ? "none" : "auto" }}>
      <Art artKey={`relic/${relic}`} w={size} h={size} fit="contain" />
    </button>
  );
}

const CSS = `
[data-region="worn"] > button { all: unset; position: absolute; box-sizing: border-box; transition: left .32s cubic-bezier(.3,0,.3,1), top .32s cubic-bezier(.3,0,.3,1), width .32s, height .32s; }
[data-region="worn"] > button[data-open] { cursor: pointer; animation: worn-open 1.5s ease-in-out infinite alternate; }
[data-region="worn"] > button[data-open]:hover, [data-region="worn"] > button[data-open]:focus-visible { scale: 1.18; z-index: 1; }
[data-region="worn"] > button[data-open]::before { content: ""; position: absolute; inset: 1px; border-radius: 50%; background: ${INK.flake}; box-shadow: 0 0 0 3px var(--focus); z-index: -1; }
@keyframes worn-open { to { translate: 0 -3px; } }
`;
