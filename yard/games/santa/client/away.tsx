// Who is away and comes back by himself (content/deeds.ts `away`), beside the hand he comes back to: in how many turns, who, and with what. What waits
// for the reset has a lit window by its number, for a present brings it at once.

import type { CSSProperties } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { marksOf, type MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Away } from "../content/limit.ts";
import { homeIn, homeOf, outOf, type Out } from "../content/signs.ts";
import { LimitStrip } from "./light.tsx";

const BRINGS: readonly MarkRule[] = [{ find: /(\d+) damage/i, glyph: "hit" }, { find: /(\d+) Block/i, glyph: "guard" }, { find: /draw (\d+)/i, glyph: "draw" }];

/** Regression (a player, 2026-12-27): of "Dependencies, White" the slip had room for "DEPENDE...", which two foes there begin with: what is after the comma tells them apart, as on their plates. */
function One({ out, w, h }: { readonly out: Out; readonly w: number; readonly h: number }) {
  const { name, turns, says, reset, n, on } = out, tall = h >= 46, tip = useTip(homeOf(out));
  const marks = marksOf(says, BRINGS)[0] ?? [{ glyph: "deck" }], px = tall ? 21 : 18;
  return (
    <span {...tip} data-region="away" role="img" aria-label={`${name}: back ${homeIn(out)}. ${says}`} className="santa-in" style={{ display: "flex", alignItems: "stretch", width: w, height: h, boxSizing: "border-box", background: "var(--game-shade)", color: "var(--ink)", border: "2.5px solid var(--ink)", boxShadow: "2px 3px 0 var(--ink)", cursor: "help" }}>
      <span className="display" style={{ flex: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, width: w < 80 ? 22 : reset === true ? 44 : 32, background: "var(--game-room)", color: "var(--paper)", fontSize: tall ? 30 : 22, lineHeight: 1 }}>{Math.max(1, turns)}{reset === true && <LimitStrip left={1} of={1} h={tall ? 18 : 13} style={{ padding: 0 }} />}</span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: tall ? "column" : "row", justifyContent: "center", gap: tall ? 1 : 6, padding: w < 80 ? "0 3px" : "0 6px" }}>
        {tall && <span className="display" style={{ fontSize: w < 100 ? Math.max(10, Math.min(16, ((w - 34) * 1.95) / Math.max(...name.split(/(?<=-)| /).map((x) => x.length)))) : Math.min(16, 208 / name.length), lineHeight: 1.05, ...(w < 100 ? {} : { whiteSpace: "nowrap" }), overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span>}
        <span className="display" style={{ display: "flex", alignItems: "center", gap: 7, fontSize: px, lineHeight: 1 }}>{marks.map((m, i) => <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(m.glyph === "hit" ? { color: "var(--game-red-dark)" } : {}) }}><Glyph name={m.glyph ?? "act"} size={px - 3} />{n > 1 && i === 0 ? <small style={{ fontSize: "0.8em" }}>{n}×</small> : null}{(m as { readonly text?: string }).text}</span>)}{on !== undefined && <span style={{ minWidth: 0, fontSize: px - 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{on.replace(/^.*, /, "")}</span>}</span>
      </span>
    </span>
  );
}

const PHONE = { w: 112, h: 27, gap: 4, rows: 2 } as const;
/** How wide they stand on a phone, where what is in play stands beside them (fight.tsx). */
export const wideOnPhone = (away: readonly Away[]): number => Math.ceil(outOf(away).length / PHONE.rows) * (PHONE.w + PHONE.gap);
/** On a desk one over the other in the height they have, the next one home lowest, and in two rows side by side where there are too many for that; on a phone in columns of two. */
export function AwayBeside({ away, phone, style }: { readonly away: readonly Away[]; readonly phone: boolean; readonly style: CSSProperties & { readonly height: number; readonly width?: number } }) {
  const all = outOf(away), gap = phone ? PHONE.gap : 6, high = Math.floor((style.height - gap * (all.length - 1)) / Math.max(1, all.length)), two = !phone && high < PHONE.h;
  const h = phone || two ? PHONE.h : Math.min(58, high), w = phone ? PHONE.w : two ? Math.floor(((style.width ?? 0) - gap) / 2) : (style.width ?? PHONE.w);
  return all.length === 0 ? null : <div data-table="" data-region="who-is-away" style={{ position: "absolute", display: "flex", flexDirection: phone ? "column" : "column-reverse", flexWrap: phone || two ? "wrap" : "nowrap", gap, zIndex: "var(--z-live)", ...style }}>{all.map((a, i) => <One key={`${a.name}${a.turns}${i}`} out={a} w={w} h={h} />)}</div>;
}
