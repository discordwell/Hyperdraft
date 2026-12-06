// The hand choices (SPEC §6.6): a heavy spot frame over the stage just above the hand, the stage behind it a step
// darker as behind the scry panel, with DONE for an Exhaust when finishing early is legal. It stood over the spend
// slots, which a choice cannot use; since staged spends stay staged through a choice (the owner, 2026-12-06, BRIEF
// 5.12: "it shouldn't move cards that I've placed in the (I guess) symbol box back into the main deck"), the slots
// show what is staged, and a press on one still returns it to the hand. It says what the
// choice is and what it does, a title and one plain line ("EXHAUST UP TO 2 CARDS" / "They are gone until the case
// ends."), and each hand card's foot is a labelled button (ON TOP, EXHAUST) in place of its spend band (ui-v2 D20: the
// prompt that asks for an action now is the one sentence kept; the owner's first game, 2026-12-06, read a choice with
// no words on its controls as the turn ending).

import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** A hand choice's title and line, from the pending choice. */
export function handChoiceWords(choice: "topdeck" | "exhaustFromHand", remaining: number): { readonly title: string; readonly line: string } {
  if (choice === "topdeck") return remaining === 1 ? { title: "PUT A CARD ON TOP OF YOUR DRAW PILE", line: "You draw it next." } : { title: `PUT ${remaining} CARDS ON TOP OF YOUR DRAW PILE`, line: "You draw them next, the last one first." };
  return { title: `EXHAUST UP TO ${remaining} CARD${remaining === 1 ? "" : "S"}`, line: `${remaining === 1 ? "It is" : "They are"} gone until the case ends.` };
}

export function ChoiceBanner(props: { readonly m: EncounterModel }) {
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice === "scryPlace" || !props.m.live) return null;
  const done = keyOf(obs, "doneChoosing");
  const words = handChoiceWords(p.choice, p.remaining);
  const w = Math.min(layout.hand.w, 560);
  const h = done === null ? 64 : 100;
  const box = { x: Math.round(layout.hand.x + (layout.hand.w - w) / 2), y: layout.bottom.y - 10 - h, w, h };
  return (
    <>
      <div data-choice-scrim="true" aria-hidden="true" style={at(layout.stage, { zIndex: "var(--z-dialog)", background: "var(--ink)", opacity: 0.3, pointerEvents: "none" })} />
      <div data-region="choice-banner" data-words="prompt" data-choice-prompt={p.choice} role="dialog" aria-label={`${words.title}. ${words.line}`} className="paper" style={at(box, { zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", boxShadow: "var(--shadow-hard)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, padding: "4px 10px", textAlign: "center", boxSizing: "border-box" })}>
        <span className="display" data-choice-title="true" style={{ fontSize: "var(--fs-lg)", lineHeight: 1.05 }}>
          {words.title}
        </span>
        <span data-choice-line="true" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.2 }}>
          {words.line}
        </span>
        {done !== null && (
          <ActionButton actionKey={done} style={{ minHeight: 34, height: 34, padding: "0 16px", flex: "none", marginTop: 2 }}>
            DONE
          </ActionButton>
        )}
      </div>
    </>
  );
}
