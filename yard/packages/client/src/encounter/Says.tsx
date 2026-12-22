// A fight's odd rule in words (fights.md section 2, rule 2): its line stands large over the hand through the first turn,
// in which nobody swings, and its short form stays by END TURN for the whole fight. Both are the case's own data
// (mechanics case/rooms/rule.ts `Says`), so the numbers in them are the rule's.

import type { CaseView } from "@yard/mechanics";
import type { EncounterModel } from "./model.ts";
import { useTip } from "../shared/ui/Tip.tsx";
import { Fact, PayCoin } from "../run/parts.tsx";

const saysOf = (m: EncounterModel) => (m.enc.mech?.["case"] as CaseView | undefined)?.says ?? null;

/** The line, a caption at the foot of the picture as a comic page sets one: over the shoes, clear of the health and the tags under it. It takes no press. */
export function SaysLine(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const says = saysOf(m);
  if (says === null || m.enc.turn > 1) return null;
  const l = m.layout;
  // The phone's hand is narrow, so the line runs on to the picture's right edge; it starts where the hand does, clear of the piles.
  const across = l.phone === true ? { x: l.hand.x, w: l.backdrop.x + l.backdrop.w - l.hand.x } : l.hand;
  return (
    <div data-region="says" style={{ position: "absolute", left: across.x, width: across.w, bottom: l.backdrop.h - (l.playerPlate.y - 6 * l.u), display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 1 }}>
      <span role="note" className="enc-says" style={{ fontSize: 25 * l.u }}>
        {says.line}
      </span>
    </div>
  );
}

/** The short form, one line in the spend clip, over END TURN; the whole line is under the pointer. */
export function SaysShort(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const says = saysOf(props.m);
  // How many of something are left this turn (a room rule's `left`), as pips.
  const left = ((props.m.enc.mech?.["case"] as CaseView | undefined)?.now as { readonly left?: { readonly n: number; readonly of: number } } | undefined)?.left;
  const tip = useTip({ page: "t:odd-rule", title: "The odd rule here", line: says?.line ?? "" }, { reduced: props.reduced });
  if (says === null) return null;
  return (
    <span {...tip} data-region="says-short" role="note" className="enc-says-short" style={{ fontSize: Math.max(13, 17 * props.m.layout.u), ...(props.m.layout.phone === true ? { flexBasis: "auto" } : {}) }}>
      {says.short}
      {left !== undefined && (
        <span className="enc-says-left" data-left={left.n} aria-label={`${left.n} of ${left.of}`}>
          {Array.from({ length: left.of }, (_, i) => (
            <i key={i} data-spent={i >= left.n ? "true" : undefined} />
          ))}
        </span>
      )}
    </span>
  );
}

/** What the case pays if it closes as the room stands, for a case that pays by how it ends; every way is under the pointer. */
export function PaysNow(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const { m } = props;
  const paying = m.enc.paying;
  const tip = useTip({ page: "t:case", title: "What it pays", line: (paying?.ways ?? []).map((w) => `${w.says}: ${w.text}.`).join(" ") }, { reduced: props.reduced });
  if (paying === undefined) return null;
  const size = Math.max(16, 20 * m.layout.u);
  return (
    <span {...tip} data-region="pays-now" role="note" aria-label={`It would pay ${paying.now.text} now.`} className="enc-pays">
      <span>{paying.now.goldRange === undefined && paying.now.gold === 0 && !paying.now.card ? paying.now.says : `${paying.now.says}:`}</span>
      <PayCoin pay={paying.now} size={size} focusable={false} />
      {paying.now.owes !== undefined && <span className="pay-owes">{paying.now.owes} owes you</span>}
      {paying.now.card && <Fact sym="gift" size={size} focusable={false} tip={{ title: "A card", line: "Pick a card for your deck when the case closes." }} />}
    </span>
  );
}
