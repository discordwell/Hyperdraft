// What a control pays when it is pressed, drawn on it: the game's word for the control, then its own signs for health
// and money with "+N", as the run bar draws what it counts. For passing a card, which pays (core `passPay`; the owner,
// 2026-12-22, BRIEF 5.95). A part that pays nothing now has no sign. On a phone the signs stand under the word: the
// column that holds the control is 156 wide, and on one line the money ran off the page's edge. The two lines take the
// control's own padding (its margin), so they stand in the middle of a finger's height.

import { useForm } from "../app/box.ts";
import { Glyph } from "./Glyph.tsx";

/** `pay`: what the press pays now, as the game's engine says it (core `PassPay`). `health` and `money` are the glyphs' names. */
export function PassPays(props: { readonly label: string; readonly pay: { readonly health: number; readonly gold: number }; readonly health: string; readonly money: string }) {
  const phone = useForm() === "phone";
  const size = phone ? 16 : 18;
  const sign = (glyph: string, n: number) =>
    n > 0 && (
      <span data-pass-pays={glyph} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
        <Glyph name={glyph} size={size} />
        <span>{`+${n}`}</span>
      </span>
    );
  const signs = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
      {sign(props.health, props.pay.health)}
      {sign(props.money, props.pay.gold)}
    </span>
  );
  return (
    <span style={{ alignItems: "center", whiteSpace: "nowrap", ...(phone ? { display: "flex", flexDirection: "column", margin: "-6px 0", fontSize: 14, lineHeight: "17px" } : { display: "inline-flex", gap: 7 }) }}>
      <span>{props.label}</span>
      {signs}
    </span>
  );
}
