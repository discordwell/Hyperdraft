// Who is away and comes home by himself (content/deeds.ts `away`), beside the hand he comes back to: in how many turns, who, and with what. What waits
// for the reset has a lit window by its number, for a present brings it at once.

import type { CSSProperties } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { marksOf, type MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Away } from "../content/limit.ts";
import { LimitStrip } from "./light.tsx";

const BRINGS: readonly MarkRule[] = [{ find: /(\d+) damage/i, glyph: "hit" }, { find: /(\d+) Block/i, glyph: "guard" }, { find: /draw (\d+)/i, glyph: "draw" }];
type Out = Away & { readonly n: number };

/** The same errand once, with how many are on it; whoever is home first stands first. */
function outOf(away: readonly Away[]): readonly Out[] {
  const by = new Map<string, Out>();
  for (const a of away) { const key = `${a.name}|${a.turns}|${a.says}`; by.set(key, { ...a, n: (by.get(key)?.n ?? 0) + 1 }); }
  return [...by.values()].sort((a, b) => a.turns - b.turns);
}

function One({ out, w, h }: { readonly out: Out; readonly w: number; readonly h: number }) {
  const { name, turns, says, reset, n } = out, tall = h >= 46, when = reset === true ? (turns <= 1 ? "with a present, or at the reset after this turn" : `with a present, or at the reset in ${turns} turns`) : turns <= 1 ? "next turn" : `in ${turns} turns`;
  const tip = useTip({ title: `${name}${n > 1 ? `, ${n} of them` : ""}: home ${when}`, line: says });
  const marks = marksOf(says, BRINGS)[0] ?? [{ glyph: "deck" }], px = tall ? 21 : 18;
  return (
    <span {...tip} data-region="away" role="img" aria-label={`${name}: home ${when}. ${says}`} className="santa-in" style={{ display: "flex", alignItems: "stretch", width: w, height: h, boxSizing: "border-box", background: "var(--game-shade)", color: "var(--ink)", border: "2.5px solid var(--ink)", boxShadow: "2px 3px 0 var(--ink)", cursor: "help" }}>
      <span className="display" style={{ flex: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, width: reset === true ? 44 : 32, background: "var(--game-room)", color: "var(--paper)", fontSize: tall ? 30 : 22, lineHeight: 1 }}>{Math.max(1, turns)}{reset === true && <LimitStrip left={1} of={1} h={tall ? 18 : 13} style={{ padding: 0 }} />}</span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: tall ? "column" : "row", justifyContent: "center", gap: tall ? 1 : 6, padding: "0 6px" }}>
        {tall && <span className="display" style={{ fontSize: Math.min(16, 208 / name.length), lineHeight: 1.05, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span>}
        <span className="display" style={{ display: "flex", alignItems: "center", gap: 7, fontSize: px, lineHeight: 1 }}>{marks.map((m, i) => <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(m.glyph === "hit" ? { color: "var(--game-red-dark)" } : {}) }}><Glyph name={m.glyph ?? "act"} size={px - 3} />{n > 1 && i === 0 ? <small style={{ fontSize: "0.8em" }}>{n}×</small> : null}{(m as { readonly text?: string }).text}</span>)}</span>
      </span>
    </span>
  );
}

/** On a desk one over the other in the height they have, the next one home lowest; on a phone in columns of two. */
export function AwayBeside({ away, phone, style }: { readonly away: readonly Away[]; readonly phone: boolean; readonly style: CSSProperties & { readonly height: number; readonly width?: number } }) {
  const all = outOf(away), gap = phone ? 4 : 6, each = phone ? 27 : Math.min(58, Math.floor((style.height - gap * (all.length - 1)) / Math.max(1, all.length)));
  return all.length === 0 ? null : <div data-region="who-is-away" style={{ position: "absolute", display: "flex", flexDirection: phone ? "column" : "column-reverse", flexWrap: phone ? "wrap" : "nowrap", gap, zIndex: "var(--z-live)", ...style }}>{all.map((a, i) => <One key={`${a.name}${a.turns}${i}`} out={a} w={style.width ?? 112} h={each} />)}</div>;
}
