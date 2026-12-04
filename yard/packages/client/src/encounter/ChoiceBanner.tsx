// The hand choices (SPEC §6.6): "PUT A CARD ON TOP OF YOUR DRAW PILE" and
// "EXHAUST UP TO N CARDS" across the top of the hand in a heavy spot frame,
// with DONE for an Exhaust when finishing early is legal. Each hand card shows
// CHOOSE in place of its spend band while the banner is up.

import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function ChoiceBanner(props: { readonly m: EncounterModel }) {
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice === "scryPlace" || !props.m.live) return null;
  const done = keyOf(obs, "doneChoosing");
  const text = p.choice === "topdeck" ? `PUT ${p.remaining === 1 ? "A CARD" : `${p.remaining} CARDS`} ON TOP OF YOUR DRAW PILE` : `EXHAUST UP TO ${p.remaining} CARD${p.remaining === 1 ? "" : "S"}`;
  return (
    <div data-region="choice-banner" data-words="prompt" role="dialog" aria-label={text} className="paper display" style={at({ x: layout.hand.x, y: layout.hand.y - 10, w: layout.hand.w, h: 44 }, { zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 4px 0 10px", fontSize: "var(--fs-lg)" })}>
      <span>{text} · PRESS CHOOSE ON A CARD, OR ITS NUMBER</span>
      {done !== null && (
        <ActionButton actionKey={done} style={{ minHeight: 36, height: 36, padding: "0 16px" }}>
          DONE
        </ActionButton>
      )}
    </div>
  );
}
