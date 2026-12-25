// What his cards have set going and what stands till then (content/deeds.ts `Deeds`): a mark on his plate for each, a strip of what is in a card that
// is paid in parts, and a tag on the sack where a present is at stake. What each means is in its tooltip.

import type { StatusChip } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Rule } from "./engine.tsx";
import { LimitStrip } from "./light.tsx";

type Deeds = Rule["deeds"];

export function deedChips(d: Deeds | undefined): readonly StatusChip[] {
  if (d === undefined) return [];
  const chip = (on: boolean, glyph: string, n: number, title: string, tip: string, bare = true): readonly StatusChip[] => (on ? [{ glyph, n, title, tip, ...(bare ? { shown: "none" as const } : {}) }] : []);
  return [
    ...chip(d.skip !== null, "sitsout", 1, "You sit this turn out", d.skip === "stays" ? "You play no cards and no foe acts. The clock goes on. You keep your hand." : "You play no cards and no foe acts. The clock goes on."),
    ...chip(d.shift !== null, "shift", 1, d.shift === "now" ? "Your second turn" : "One more turn", d.shift === "now" ? "The foes act after this one." : "After this turn you take another one, before the foes act."),
    ...chip(d.free > 0, "free", d.free, "Cost 0", `Your next ${d.free === 1 ? "card costs" : `${d.free} cards cost`} 0 this turn.`, false),
    ...chip(d.first, "firstfree", 1, "The first card costs 0", "The next card you play costs 0."),
    ...chip(d.alarm > 0, "alarm", d.alarm, "The alarm is set", `On your dry turn you gain ${d.alarm} Block.`, false),
    ...chip(d.lights, "lightson", 1, "The lights stay on", "Your Block stays until the reset."),
  ];
}

/** The limit that is in a card already: on its lower edge, on a phone at the foot of its picture, where it covers no word. */
export const PartsIn = ({ n, of, w }: { readonly n: number; readonly of: number; readonly w: number }) => <span role="img" aria-label={`${n} of ${of} are in`} style={{ position: "absolute", left: 0, right: 0, bottom: w < 120 ? 51 : -8, display: "grid", placeItems: "center" }}><LimitStrip left={n} of={of} h={w < 120 ? 7 : 12} /></span>;

/** On the sack: how many go with the next health he loses, and halves of one that nobody has opened yet. */
export function OnTheSack({ stake, halves, w, phone }: { readonly stake: number; readonly halves: number; readonly w: number; readonly phone: boolean }) {
  const lost = useTip({ title: `${stake} at stake`, line: `Lose health before the next reset and ${stake === 1 ? "a present is" : `${stake} presents are`} gone.` });
  const half = useTip({ title: `${halves} ${halves === 1 ? "half" : "halves"} of a present`, line: `In your cards, not opened yet. ${halves > 1 ? "Two that are left as the fight ends are a whole present again." : "One alone is no present any more."}` });
  const tag = (bg: string, ink: string) => ({ display: "inline-flex", alignItems: "center", gap: 5, height: phone ? 20 : 27, padding: phone ? "0 5px" : "0 8px", background: bg, color: ink, border: "2.5px solid var(--ink)", fontSize: phone ? 15 : 19, lineHeight: 1, whiteSpace: "nowrap", cursor: "help" }) as const;
  return stake + halves === 0 ? null : (
    <span style={{ position: "absolute", left: 0, top: w * 0.82, width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, zIndex: 1 }}>
      {stake > 0 && <span {...lost} data-region="at-stake" className="display" style={tag("var(--game-red)", "var(--paper)")}>{stake} AT STAKE</span>}
      {halves > 0 && <span {...half} data-region="halves" className="display" style={tag("var(--game-shade)", "var(--ink)")}>{halves} HAL{halves === 1 ? "F" : "VES"} OUT</span>}
    </span>
  );
}
