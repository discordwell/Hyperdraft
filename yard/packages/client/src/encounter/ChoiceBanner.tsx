// The hand choices (SPEC §6.6): a heavy spot frame on the stage's foot just above the hand, with DONE beside its words
// for an Exhaust when finishing early is legal. It stood over the spend
// slots, which a choice cannot use; since staged spends stay staged through a choice (the owner, 2026-12-06, BRIEF
// 5.12: "it shouldn't move cards that I've placed in the (I guess) symbol box back into the main deck"), the slots
// show what is staged, and a press on one still returns it to the hand. It says what the
// choice is and what it does, a title and one plain line ("EXHAUST UP TO 2 CARDS" / "They are gone until the case
// ends."), and each hand card's foot is a labelled button (ON TOP, EXHAUST) in place of its spend band (ui-v2 D20: the
// prompt that asks for an action now is the one sentence kept; the owner's first game, 2026-12-06, read a choice with
// no words on its controls as the turn ending).

import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Words } from "../shared/ui/Words.tsx";
import type { EncounterModel } from "./model.ts";
import { atFoot } from "./place.ts";

/** A hand choice's title and line, from the pending choice. */
export function handChoiceWords(choice: "topdeck" | "exhaustFromHand", remaining: number): { readonly title: string; readonly line: string } {
  if (choice === "topdeck") return remaining === 1 ? { title: "PUT A CARD ON TOP OF YOUR DRAW PILE", line: "You draw it next." } : { title: `PUT ${remaining} CARDS ON TOP OF YOUR DRAW PILE`, line: "You draw them next: the last one you put there comes first." };
  return { title: `EXHAUST UP TO ${remaining} CARD${remaining === 1 ? "" : "S"}`, line: `${remaining === 1 ? "It is" : "They are"} gone until the case ends.` };
}

/** The banner's least width, for its title on one or two lines and DONE, and its least height. */
const MIN_W = 360;
const MIN_H = 56;

export function ChoiceBanner(props: { readonly m: EncounterModel }) {
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice === "scryPlace" || !props.m.live) return null;
  const done = keyOf(obs, "doneChoosing");
  const words = handChoiceWords(p.choice, p.remaining);
  const press = layout.phone === true ? 44 : 36;
  // One strip at the stage's foot, standing on the plates' row in the clear stretch between Augie and the enemies, so it
  // covers no plate's HP, harm chip or statuses and none of the hand's cards: the title and the line, and DONE beside
  // them when finishing early is legal. Regression (the tidy look, 2026-12-06): laid over the plates' row above the
  // hand, at 1440 it covered Augie's incoming harm (♥ −6) and the first enemy's HP. Where that stretch is too narrow for
  // the words it stands over the stage above the hand's middle, still clear of the plates.
  const mid = layout.midStage;
  const room = mid.w - 16;
  const inGap = room >= MIN_W;
  const w = Math.round(Math.min(640, inGap ? room : layout.hand.w));
  const foot = Math.min(layout.playerPlate.y, ...layout.enemyPlates.map((r) => r.y)) - 6;
  const centre = inGap ? mid.x + mid.w / 2 : layout.hand.x + layout.hand.w / 2;
  // Standing on `foot` at its words' width, centred, growing up as they need, never past the stage's top.
  const box = { x: Math.round(centre - w / 2), y: mid.y, w, h: foot - mid.y };
  return (
    <div
      data-region="choice-banner"
      data-words="prompt"
      data-choice-prompt={p.choice}
      role="dialog"
      aria-label={`${words.title}. ${words.line}`}
      className="paper"
      style={atFoot(box, layout.backdrop.h, { width: "max-content", maxWidth: w, left: Math.round(centre), transform: "translateX(-50%)", minHeight: MIN_H, zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", boxShadow: "var(--shadow-hard)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "2px 10px", textAlign: "center", boxSizing: "border-box" })}
    >
      <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 0 }}>
        <span className="display" data-choice-title="true" style={{ fontSize: "var(--fs-lg)", lineHeight: 1.05 }}>
          {words.title}
        </span>
        <span data-choice-line="true" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.2 }}>
          <Words text={words.line} />
        </span>
      </span>
      {done !== null && (
        // A tap's height on a phone (DESIGN 1.1 sizes; verify r1: 36), inside the banner's 56.
        <ActionButton actionKey={done} moveOn="choice-done" style={{ minHeight: press, height: press, padding: "0 16px", flex: "none" }}>
          DONE
        </ActionButton>
      )}
    </div>
  );
}
