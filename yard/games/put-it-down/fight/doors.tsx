// Who is still behind the doors of this floor (beam.ts `nextOnes`): the next one with his number, and those after him small, at the end where the next one
// gets on. It hangs under the bar, out of the way of whoever stands on the landing. Nothing hangs there on a floor where nobody waits.

import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { figureOf } from "../client/art.tsx";
import type { Fit } from "../client/phone.ts";
import { INK } from "../client/skin.tsx";
import type { Fight } from "./beam.ts";
import { saysOf } from "./behind.ts";
import { KINDS } from "./foes.ts";

/** One of them, as he is painted standing, his feet cut off by the plate. */
function Head({ id, h }: { readonly id: string; readonly h: number }) {
  const p = figureOf(id, "stands");
  if (p === null) return null;
  const k = (h * 1.75) / p.h;
  return <span style={{ display: "inline-block", position: "relative", width: Math.min(p.w * k, h * 1.15), height: h, overflow: "hidden" }}><img src={p.url} alt="" draggable={false} style={{ position: "absolute", left: "50%", top: 2, width: p.w * k, maxWidth: "none", height: p.h * k, transform: "translateX(-50%)" }} /></span>;
}

export function Behind({ f, wide, top, fit }: { readonly f: Fight; /** From its left edge to its right one. */ readonly wide: readonly [number, number]; readonly top: number; readonly fit: Fit }) {
  const [one, ...rest] = f.waits, tip = useTip(one === undefined ? { title: "", line: "" } : saysOf(f.waits));
  if (one === undefined) return null;
  return (
    <span {...tip} data-behind={f.waits.length} role="img" aria-label={`${KINDS[one.id]!.name} comes out next and wants it ${one.want}. ${rest.length} more after that.`} style={{ position: "absolute", top, ...(one.side === 0 ? { left: wide[0] } : { right: `calc(100% - ${wide[1]}px)` }), transform: fit.q === 1 ? undefined : `scale(${fit.q})`, transformOrigin: one.side === 0 ? "0 0" : "100% 0", pointerEvents: "auto", zIndex: 1, display: "inline-flex", alignItems: "center", gap: 8, height: 52, padding: "0 10px 0 8px", borderRadius: 8, background: INK.ivory, color: INK.lacquer }}>
      <Glyph name="door" size={24} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: "100%" }}><Head id={one.id} h={52} /><b className="display" style={{ fontSize: 22, fontWeight: 400 }}>{one.want}</b></span>
      {rest.map((w, i) => <span key={i} style={{ height: 36, alignSelf: "flex-end", opacity: 0.55, filter: "grayscale(1)" }}><Head id={w.id} h={36} /></span>)}
    </span>
  );
}
