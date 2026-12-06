// Who is in the picture but not in the fight (rule 184; ui-v2 D12, D15; the
// owner, 2026-12-04, BRIEF 5.4: "If someone's mentioned in the background,
// like the maid or the landlady, they should have slight animation ... while
// still being clear that they're not interactable with"). The stage draws
// them; here each one's place is something to point at for its name and
// "Not in the fight.", with no ring, no plate and no action: the cursor stays
// an arrow, a click does nothing, and a card dropped on one goes back
// (drag.ts). The same words come by long-press and by keyboard focus.

import { useTip } from "../shared/ui/Tip.tsx";
import type { EncounterModel, Extra } from "./model.ts";
import { at } from "./place.ts";

/** ui-v2 section 4's words: a bystander, and a waiting figure. */
export function standerWords(e: Pick<Extra, "kind" | "name">): { readonly title: string; readonly line: string } {
  return { title: e.name, line: e.kind === "person" ? "Not in the fight." : "Not in the fight yet." };
}

function Stander(props: { readonly e: Extra; readonly reduced: boolean }) {
  const { e } = props;
  const words = standerWords(e);
  const tip = useTip(words, { reduced: props.reduced });
  return (
    <div
      {...tip}
      role="img"
      aria-label={`${words.title}. ${words.line}`}
      data-stander={e.kind}
      data-stander-id={e.id}
      data-stander-key={e.key}
      data-due={e.kind === "waiting" ? String(e.due) : undefined}
      style={at(e.box, { cursor: "default", zIndex: 1 })}
    />
  );
}

export function Standers(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  return (
    <>
      {props.m.extras.map((e) => (
        <Stander key={e.key} e={e} reduced={props.reduced} />
      ))}
    </>
  );
}
