// Whom one of them runs into, or falls on, and who does it: a red sign there where it happens. Where several are hit side by side the signs make room for each
// other, and each says whom it is about as well: on the lid they stand in a row, of whoever lies on the floor one over the other.

import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { INK } from "../client/skin.tsx";
import { Head } from "./lift.tsx";

const HEAD = 34, RIM = 6, HIGH = 40, GAP = 4;
/** Who is hit, by whom, and where his sign would stand if it were the only one. `floor`: he lies there, where the others who fell do. */
export type Hit = { readonly uid: string; readonly id: string; readonly by: readonly string[]; readonly x: number; readonly y: number; readonly floor: boolean };
export type Sign = Hit & { /** Another stands beside it, so it names whom it is about. */ readonly named: boolean; readonly wide: number };
const wideOf = (h: Hit, named: boolean): number => HEAD * (Math.min(3, h.by.length) + 1 + (named ? 1 : 0)) + RIM;

/** Where each sign stands, so that none lies on another. `q`: how much larger they are drawn; `page`: from where to where there is room. */
export function signsOf(hits: readonly Hit[], q: number, page: readonly [number, number]): readonly Sign[] {
  const row = [...hits].sort((a, b) => Number(a.floor) - Number(b.floor) || a.x - b.x), heaps: Hit[][] = [];
  for (const h of row) {
    const last = heaps.at(-1), before = last?.at(-1);
    // On the floor whoever fell at one end is one heap: there is no room beside it.
    if (before !== undefined && before.floor === h.floor && h.x - before.x < ((wideOf(before, true) + wideOf(h, true)) / 2) * q + GAP) last!.push(h);
    else heaps.push([h]);
  }
  return heaps.flatMap((heap): readonly Sign[] => {
    const named = heap.length > 1, wide = heap.map((h) => wideOf(h, named)), within = (x: number, w: number): number => Math.min(Math.max(x, page[0] + (w * q) / 2), page[1] - (w * q) / 2);
    if (!named) return heap.map((h, i) => ({ ...h, named, wide: wide[i]! }));
    const mean = heap.reduce((n, h) => n + h.x, 0) / heap.length;
    if (heap[0]!.floor) {
      const low = Math.max(...heap.map((h) => h.y)), most = Math.max(...wide), x = within(mean, most);
      return heap.map((h, i) => ({ ...h, named, wide: wide[i]!, x, y: low - (heap.length - 1 - i) * (HIGH + GAP) * q }));
    }
    const all = wide.reduce((n, w) => n + w * q + GAP, -GAP);
    let left = within(mean, all / q) - all / 2;
    return heap.map((h, i) => { const x = left + (wide[i]! * q) / 2; left += wide[i]! * q + GAP; return { ...h, named, wide: wide[i]!, x }; });
  });
}

const Face = ({ id }: { readonly id: string }) => <span style={{ width: HEAD, height: HEAD, borderRadius: "50%", overflow: "hidden", background: INK.ivory, display: "grid", placeItems: "center" }}><Head id={id} size={HEAD} /></span>;
export const Blows = ({ hits, q, page, heads }: { readonly hits: readonly Hit[]; readonly q: number; readonly page: readonly [number, number]; /** Who is who, by uid. */ readonly heads: (uid: string) => string | undefined }) => signsOf(hits, q, page).map((s) => (
  <span key={s.uid} data-blow={s.uid} data-by={s.by.join(" ")} aria-hidden="true" style={{ position: "absolute", left: s.x, top: s.y, transform: `translate(-50%, -50%) scale(${q})`, display: "flex", alignItems: "center", height: HIGH, borderRadius: 20, background: "var(--hot)", color: INK.ivory, border: `3px solid ${INK.ivory}`, boxSizing: "border-box", zIndex: 8, pointerEvents: "none" }}>
    {s.by.slice(0, 3).map((uid) => ((id) => id !== undefined && <Face key={uid} id={id} />)(heads(uid)))}
    <span style={{ width: HEAD, display: "grid", placeItems: "center" }}><Glyph name="hitBy" size={26} /></span>
    {s.named && <Face id={s.id} />}
  </span>
));
