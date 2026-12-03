// The hand choices (SPEC §6.6): "PUT A CARD ON TOP OF YOUR DRAW PILE" and
// "EXHAUST UP TO N CARDS" over the hand, with DONE for an Exhaust. Each hand
// card shows CHOOSE while the banner is up.

import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function ChoiceBanner(props: { readonly m: EncounterModel }) {
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice === "scryPlace" || !props.m.live) return null;
  const done = keyOf(obs, "doneChoosing");
  return (
    <div data-region="choice-banner" className="paper display" style={at({ x: layout.hand.x, y: layout.hand.y, w: layout.hand.w, h: 32 }, { zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", display: "flex", alignItems: "center", gap: 12, padding: "0 8px" })}>
      {p.choice === "topdeck" ? `PUT A CARD ON TOP OF YOUR DRAW PILE · ${p.remaining}` : `EXHAUST UP TO ${p.remaining} CARD${p.remaining === 1 ? "" : "S"}`}
      {done !== null && <ActionButton actionKey={done}>DONE</ActionButton>}
    </div>
  );
}
