// What the kerb holds on a phone in fewer things than a desk's (kerb-bar.tsx), each a tap's size
// (`screen.phone-press-size`): her board parts (two drawn, more as one count), what she owes the gods, and
// the mark of each god whose blessing she holds (LN612), each in a deed of the gods' ink as at a desk.

import type { ReactNode } from "react";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../../packages/shell/src/ui/Offer.tsx";
import type { TipExtra } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { blessingState, blessingsByGod } from "../bar.tsx";
import { DEBT_MEANS, godName, owedWords } from "../gods.ts";
import { Deed, DeedSign } from "../cost.tsx";
import { MARK_H } from "../marks.tsx";
import type { Gods } from "../shape.tsx";
import { ART, TERM, VALUE, godGlyph } from "../shape.tsx";
import { usePhoneTermTip } from "./term-tip.ts";

/** The most board parts drawn one by one on a phone's bar; more are one count. */
export const PARTS_DRAWN = 2;
/** A part's picture on the bar, and the gap that keeps each one's press room (ThingHeld pads it to a tap) clear of the next. */
const PART_PX = 24;
const PART_GAP = PHONE.tap - PART_PX;

/** A thing on the bar a finger taps for its words: a tap's size, its contents in its middle. */
const TAP = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, minWidth: PHONE.tap, minHeight: PHONE.tap, flex: "none" } as const;

/** From so many things on their list stands in two columns, so that a phone shows six of them at once. */
const TWO_ACROSS = 4;
/**
 * What a count on the bar stands for, under its words: each thing its own row, its picture before its name and what it does.
 * Regression (played by thumb, 2026-12-24): all parts ran on in one block of words, none told from the next.
 */
function heldList(things: readonly { readonly key: string; readonly picture: ReactNode; readonly name: string; readonly text: string }[]): TipExtra {
  return {
    key: things.map((x) => `${x.key} ${x.text}`).join("|"),
    wide: things.length >= TWO_ACROSS ? 620 : 360,
    node: (
      <span data-held-list="" style={{ display: "grid", gridTemplateColumns: things.length >= TWO_ACROSS ? "1fr 1fr" : "1fr", gap: "8px 14px", margin: "4px 0 2px" }}>
        {things.map((x) => (
          <span key={x.key} data-held={x.key} style={{ display: "flex", alignItems: "flex-start", gap: 8, minWidth: 0 }}>
            <span aria-hidden="true" style={{ flex: "none", width: LISTED_PX, height: LISTED_PX, display: "flex", alignItems: "center", justifyContent: "center" }}>{x.picture}</span>
            <span style={{ minWidth: 0, fontSize: "var(--fs-sm)", lineHeight: 1.25 }}>
              <span className="display" style={{ display: "block", fontSize: "var(--fs-md)", lineHeight: 1.1 }}>{x.name}</span> <Words text={x.text} />
            </span>
          </span>
        ))}
      </span>
    ),
  };
}
/** A thing's picture on that list. */
const LISTED_PX = 36;

/** Her board parts: the first two drawn, more as one count that lists each. */
export function PhoneParts(props: { readonly parts: readonly { readonly relic: string; readonly name: string; readonly text: string }[] }) {
  const p = props.parts;
  const list = heldList(p.map((x) => ({ key: x.relic, picture: <Art artKey={ART.part(x.relic)} w={LISTED_PX} h={LISTED_PX} fit="contain" />, name: x.name, text: x.text })));
  const tip = useTip({ title: `Your board parts, ${p.length}`, line: "", extra: list }, { focusable: false });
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

/** What she owes, in the gods' ink with their rim (cost.tsx `Deed`), as at a desk; its term's page from its words. */
export function PhoneDebts(props: { readonly gods: Gods }) {
  const g = props.gods;
  const n = g.owed.length;
  const tip = usePhoneTermTip(TERM.debt, { title: `You owe ${n} ${n === 1 ? "debt" : "debts"}`, line: `${owedWords(g)} ${DEBT_MEANS}` });
  if (n === 0) return null;
  return (
    <span {...tip} data-region="debts" role="img" aria-label={`Debts ${n}`} style={TAP}>
      <Deed h={MARK_H.phone} gods>
        <DeedSign name="debt" />
        <span data-value-of={VALUE.debts}>{n}</span>
      </Deed>
    </span>
  );
}

/** Her blessings in one deed: the mark of each god whose she holds, and how many where that is more than the marks; each named in its words. */
export function PhoneBlessings(props: { readonly gods: Gods }) {
  const g = props.gods;
  const by = blessingsByGod(g);
  const held = by.reduce((n, x) => n + x.held.length, 0);
  const room = g.places.filter((p) => p.blessing === null && !p.dark).length;
  const each = heldList(by.flatMap((x) => x.held.map((b) => ({ key: b.id, picture: <Glyph name={godGlyph(x.god)} size={26} />, name: b.name, text: blessingState(g, b.id) }))));
  const tip = usePhoneTermTip(TERM.blessing, { title: `${held} ${held === 1 ? "blessing" : "blessings"} of the dark gods`, line: room === 0 ? "" : `You can take ${room} more.`, extra: each });
  if (held === 0) return null;
  return (
    <span {...tip} data-region="blessings" data-n={held} data-room={room} role="img" aria-label={`Blessings ${held}`} style={{ ...TAP, padding: "0 4px" }}>
      <Deed h={MARK_H.phone} gods>
        {by.map((x) => (
          <span key={x.god} data-god={x.god} data-held={x.held.length} style={{ display: "inline-flex" }}>
            <DeedSign name={godGlyph(x.god)} />
          </span>
        ))}
        {held > by.length && <span data-value-of={VALUE.blessings}>{held}</span>}
      </Deed>
    </span>
  );
}
