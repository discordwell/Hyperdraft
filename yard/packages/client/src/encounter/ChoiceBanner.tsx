// The hand choices (SPEC §6.6): "PUT A CARD ON TOP OF YOUR DRAW PILE" and
// "EXHAUST UP TO N CARDS" in a heavy spot frame over the spend slots (which a
// choice cannot use), clear of the cards' names and the plates over the hand,
// with DONE for an Exhaust when finishing early is legal. Each hand card shows
// the choice's glyph in place of its spend band while the banner is up (ui-v2
// D20: the prompt that asks for an action now is the one sentence kept).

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
    <div data-region="choice-banner" data-words="prompt" role="dialog" aria-label={text} className="paper display" style={at({ x: layout.clip.x + 4, y: layout.clip.y + 4, w: layout.clip.w - 8, h: layout.endTurn.y - layout.clip.y - 12 }, { zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: "4px 10px", textAlign: "center", fontSize: "var(--fs-lg)", lineHeight: 1.1 })}>
      <span>{text}</span>
      {done !== null && (
        <ActionButton actionKey={done} style={{ minHeight: 36, height: 36, padding: "0 16px", flex: "none" }}>
          DONE
        </ActionButton>
      )}
    </div>
  );
}
