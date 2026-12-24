// What the kerb holds on a phone in fewer things than a desk's (kerb-bar.tsx), each a tap's size
// (`screen.phone-press-size`): her board parts (two drawn, more as one count), what she owes the gods as her cracked board
// with the count, and her blessings as one count with the mark of each god whose she holds (LN612).

import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { DebtBoard, blessingState, blessingsByGod } from "../bar.tsx";
import { GODS_INK, DEBT_MEANS, godName, owedWords } from "../gods.ts";
import type { Gods } from "../shape.tsx";
import { ART, TERM, VALUE, godGlyph } from "../shape.tsx";
import { usePhoneTermTip } from "./term-tip.ts";

/** The most board parts drawn one by one on a phone's bar; more are one count. */
const PARTS_DRAWN = 2;
/** A part's picture on the bar, and the gap that keeps each one's press room (ThingHeld pads it to a tap) clear of the next. */
const PART_PX = 24;
const PART_GAP = PHONE.tap - PART_PX;

/** A thing on the bar a finger taps for its words: a tap's size, its contents in its middle. */
const TAP = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, minWidth: PHONE.tap, minHeight: PHONE.tap, flex: "none" } as const;

/** Her board parts: the first two drawn, more as one count whose words name each. */
export function PhoneParts(props: { readonly parts: readonly { readonly relic: string; readonly name: string; readonly text: string }[] }) {
  const p = props.parts;
  const list = p.map((x) => `${x.name}: ${x.text}`).join(" ");
  const tip = useTip({ title: `Your board parts, ${p.length}`, line: list }, { focusable: false });
  if (p.length === 0) return null;
  if (p.length <= PARTS_DRAWN)
    return (
      <span data-region="parts" className="row" style={{ gap: PART_GAP, alignItems: "center", flexWrap: "nowrap", flex: "none", padding: `0 ${PART_GAP / 2}px` }}>
        {p.map((x) => (
          <ThingHeld key={x.relic} thing={{ picture: ART.part(x.relic), name: x.name, text: x.text }} size={PART_PX} />
        ))}
      </span>
    );
  return (
    <span {...tip} data-region="parts" role="img" aria-label={`Board parts ${p.length}`} style={TAP}>
      <Glyph name="relic" size={18} />
      <span>{p.length}</span>
    </span>
  );
}

/** What she owes: her board cracked once a debt in its god's sign, with the count; its term's page from its words. */
export function PhoneDebts(props: { readonly gods: Gods }) {
  const g = props.gods;
  const n = g.owed.length;
  const tip = usePhoneTermTip(TERM.debt, { title: `You owe ${n} ${n === 1 ? "debt" : "debts"}`, line: `${owedWords(g)} ${DEBT_MEANS}` });
  if (n === 0) return null;
  return (
    <span {...tip} data-region="debts" role="img" aria-label={`Debts ${n}`} style={TAP}>
      <DebtBoard gods={g.owed.map((d) => d.god)} w={32} />
      <span data-value-of={VALUE.debts} style={{ color: GODS_INK }}>
        {n}
      </span>
    </span>
  );
}

/** Her blessings as one count, the mark of each god whose she holds before it; each named in its words. */
export function PhoneBlessings(props: { readonly gods: Gods }) {
  const g = props.gods;
  const by = blessingsByGod(g);
  const held = by.reduce((n, x) => n + x.held.length, 0);
  const room = g.places.filter((p) => p.blessing === null && !p.dark).length;
  const each = by.flatMap((x) =>
    x.held.map((b) => `${b.name}, of ${godName(x.god)}: ${blessingState(g, b.id)}`),
  );
  const tip = usePhoneTermTip(TERM.blessing, { title: `${held} ${held === 1 ? "blessing" : "blessings"} of the dark gods`, line: `${each.join(" ")}${room === 0 ? "" : ` You can take ${room} more.`}` });
  if (held === 0) return null;
  return (
    <span {...tip} data-region="blessings" data-n={held} data-room={room} role="img" aria-label={`Blessings ${held}`} style={{ ...TAP, padding: "0 4px" }}>
      {by.map((x) => (
        <span key={x.god} data-god={x.god} data-held={x.held.length} style={{ display: "inline-flex", color: GODS_INK }}>
          <Glyph name={godGlyph(x.god)} size={16} />
        </span>
      ))}
      <span data-value-of={VALUE.blessings}>{held}</span>
    </span>
  );
}
