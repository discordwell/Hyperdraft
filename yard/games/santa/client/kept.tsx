// What his cards have set going and what stands till then (content/deeds.ts `Deeds`): a mark on his plate for each, a strip of what is in a card that
// is paid in parts, and a tag on the sack where a present is at stake. What each means is in its tooltip.

import type { StatusChip } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { atStake, halvesOut, stands, type Stands } from "../content/signs.ts";
import type { Rule } from "./engine.tsx";
import { LimitStrip } from "./light.tsx";

type Deeds = Rule["deeds"];

const GLYPH: Readonly<Record<Stands["id"], string>> = { skip: "sitsout", shift: "shift", alarm: "alarm", lights: "lightson", push: "pushes", grown: "grown", taught: "taught", clicks: "clicks" };
export const deedChips = (d: Deeds | undefined): readonly StatusChip[] => (d === undefined ? [] : stands(d).map(({ id, n, title, line }) => ({ glyph: GLYPH[id], n: n ?? 1, title, tip: line, ...(n === null ? { shown: "none" as const } : {}) })));

/** The tokens a card has been paid already: on its lower edge, on a phone at the foot of its picture, where it covers no word. */
export const PartsIn = ({ n, of, w }: { readonly n: number; readonly of: number; readonly w: number }) => <span role="img" aria-label={`${n} of ${of} tokens are paid`} style={{ position: "absolute", left: 0, right: 0, bottom: w < 120 ? 70 : -8, display: "grid", placeItems: "center" }}><LimitStrip left={n} of={of} h={w < 120 ? 7 : 12} /></span>;

/** On a card that is marked for what is asked: it goes only as the button is pressed, and a press on it takes the mark off again. */
export const Marked = ({ w }: { readonly w: number }) => {
  const d = Math.min(52, w * 0.5);
  return <svg data-region="marked" aria-hidden="true" width={d} height={d} viewBox="0 0 40 40" style={{ position: "absolute", left: (w - d) / 2, top: w < 120 ? 20 : 58 }}><circle cx="20" cy="20" r="17.5" fill="var(--game-red)" stroke="var(--ink)" strokeWidth="3.5" /><path d="M11.5 20.5l6 6.5 11-13.5" fill="none" stroke="var(--paper)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
};

/** On the sack: how many go with the next health he loses, and halves of one that nobody has opened yet. */
export function OnTheSack({ stake, halves, w, phone }: { readonly stake: number; readonly halves: number; readonly w: number; readonly phone: boolean }) {
  const lost = useTip(atStake(stake)), half = useTip(halvesOut(halves));
  const tag = (bg: string, ink: string) => ({ display: "inline-flex", alignItems: "center", gap: 5, height: phone ? 20 : 27, padding: phone ? "0 5px" : "0 8px", background: bg, color: ink, border: "2.5px solid var(--ink)", fontSize: phone ? 15 : 19, lineHeight: 1, whiteSpace: "nowrap", cursor: "help" }) as const;
  return stake + halves === 0 ? null : (
    <span style={{ position: "absolute", left: 0, top: w * 0.82, width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, zIndex: 1 }}>
      {stake > 0 && <span {...lost} data-region="at-stake" className="display" style={tag("var(--game-red)", "var(--paper)")}>{stake} AT STAKE</span>}
      {halves > 0 && <span {...half} data-region="halves" className="display" style={tag("var(--game-shade)", "var(--ink)")}>{halves} HAL{halves === 1 ? "F" : "VES"} OUT</span>}
    </span>
  );
}
