// What a control pays when it is pressed, drawn on it: the game's word for the control, then its own signs for health
// and money with "+N", as the run bar draws what it counts. For passing a card, which pays (core `passPay`; the owner,
// 2026-12-22, BRIEF 5.95). A part that pays nothing now has no sign.

import type { PassPay } from "../../../core/src/index.ts";
import { Glyph } from "./Glyph.tsx";

export function PassPays(props: { readonly label: string; readonly pay: PassPay; readonly health: string; readonly money: string }) {
  const sign = (glyph: string, n: number) =>
    n > 0 && (
      <span data-pass-pays={glyph} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
        <Glyph name={glyph} size={18} />
        <span>{`+${n}`}</span>
      </span>
    );
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 7, whiteSpace: "nowrap" }}>
      <span>{props.label}</span>
      {sign(props.health, props.pay.health)}
      {sign(props.money, props.pay.gold)}
    </span>
  );
}
