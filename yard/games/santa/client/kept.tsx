// What his cards have set going and what stands till then (content/deeds.ts `Deeds`): a mark on his plate for each, a strip of what is in a card that
// is paid in parts, and a tag on the sack where a present is at stake. What each means is in its tooltip.

import type { StatusChip } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { atStake, halvesOut, stands, type Stands } from "../content/signs.ts";
import { type LastSack, sackSays } from "../content/last.ts";
import type { Rule } from "./engine.tsx";
import { LimitStrip } from "./light.tsx";

type Deeds = Rule["deeds"];

const GLYPH: Readonly<Record<Stands["id"], string>> = { skip: "sitsout", shift: "shift", alarm: "alarm", lights: "lightson", push: "pushes", grown: "grown", taught: "taught" };
export const deedChips = (d: Deeds | undefined): readonly StatusChip[] => (d === undefined ? [] : stands(d).map(({ id, n, title, line }) => ({ glyph: GLYPH[id], n: n ?? 1, title, tip: line, ...(n === null ? { shown: "none" as const } : {}) })));

/** The tokens a card has been paid already: on its lower edge, on a phone at the foot of its picture, where it covers no word. */
export const PartsIn = ({ n, of, w }: { readonly n: number; readonly of: number; readonly w: number }) => <span role="img" aria-label={`${n} of ${of} tokens are paid`} style={{ position: "absolute", left: 0, right: 0, bottom: w < 120 ? 51 : -8, display: "grid", placeItems: "center" }}><LimitStrip left={n} of={of} h={w < 120 ? 7 : 12} /></span>;

/** On the sack: how many go with the next health he loses, and halves of one that nobody has opened yet. */
export function OnTheSack({ last, stake, halves, w, phone }: { /** In the last fight. */ readonly last: LastSack | null; readonly stake: number; readonly halves: number; readonly w: number; readonly phone: boolean }) {
  const lost = useTip(atStake(stake)), half = useTip(halvesOut(halves));
  const tag = (bg: string, ink: string) => ({ display: "inline-flex", alignItems: "center", gap: 5, height: phone ? 20 : 27, padding: phone ? "0 5px" : "0 8px", background: bg, color: ink, border: "2.5px solid var(--ink)", fontSize: phone ? 15 : 19, lineHeight: 1, whiteSpace: "nowrap", cursor: "help" }) as const;
  const turnsUsed = last !== null && last.next === null && last.given.length > 0, waits = useTip(last === null ? { title: "", line: "" } : sackSays(last));
  return stake + halves === 0 && !turnsUsed ? null : (
    <span style={{ position: "absolute", left: 0, top: w * 0.82, width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, zIndex: 1 }}>
      {turnsUsed && <span {...waits} data-region="next-turn" className="display" style={tag("var(--game-shade)", "var(--ink)")}>{last.kept > 0 ? `${last.kept} YOU KEPT` : phone ? "NEXT TURN" : "NEXT ONE NEXT TURN"}</span>}
      {stake > 0 && <span {...lost} data-region="at-stake" className="display" style={tag("var(--game-red)", "var(--paper)")}>{stake} AT STAKE</span>}
      {halves > 0 && <span {...half} data-region="halves" className="display" style={tag("var(--game-shade)", "var(--ink)")}>{halves} HAL{halves === 1 ? "F" : "VES"} OUT</span>}
    </span>
  );
}
