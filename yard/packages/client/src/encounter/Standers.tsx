// Who is in the picture but not in the fight (rule 184; ui-v2 D12, D15; the
// owner, 2026-12-04, BRIEF 5.4: "If someone's mentioned in the background,
// like the maid or the landlady, they should have slight animation ... while
// still being clear that they're not interactable with"). The stage draws
// them; here each one's place is something to point at for its name and
// "Not in the fight.", with no ring, no plate and no action: the cursor stays
// an arrow, a click does nothing, and a card dropped on one goes back
// (drag.ts). The same words come by long-press and by keyboard focus. A
// figure of a wave still to come is an enemy: its tooltip shows its pattern
// and a click opens its panel, with its wiki page. A person's name shows at
// their feet the first time a profile meets them, and not again (BUILD-WORDS
// W9, 2026-12-09: "June Lacey on the bench at the left, a bystander with her
// name on her plate"); a role ("The landlady") never shows, the picture says it.

import type { EnemyId } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { NameLabel, isProperName, useNamedOnce } from "../shared/ui/NameUnder.tsx";
import { stepsOf } from "./beats.ts";
import type { IntentContext } from "./chips.ts";
import type { EncounterModel, Extra } from "./model.ts";
import { patternTip } from "./Pattern.tsx";
import { at } from "./place.ts";

/** ui-v2 section 4's words: a bystander, and a waiting figure. */
export function standerWords(e: Pick<Extra, "kind" | "name">): { readonly title: string; readonly line: string } {
  return { title: e.name, line: e.kind === "person" ? "Not in the fight." : "Not in the fight yet." };
}

function Stander(props: { readonly m: EncounterModel; readonly e: Extra; readonly reduced: boolean }) {
  const store = useStore();
  const { m, e } = props;
  const words = standerWords(e);
  const waiting = e.kind === "waiting";
  // An enemy still to come shows its pattern as it would come in now, and a click opens its panel with its wiki page
  // (the owner's late notes, 2026-12-06, item 10: "only some enemies have the Wiki and the mouseover showing their
  // attack patterns"; it said "Not in the fight yet." and no more). It stays out of the fight: no ring, no aim.
  const pattern = waiting ? (store.currentSession()?.pattern({ of: "waiting", enemy: e.id as EnemyId, cast: e.cast }) ?? null) : null;
  const ctx: IntentContext = { actor: null, you: m.enc.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) };
  const tip = useTip(waiting ? { ...words, line: `${words.line} Press for its wiki page.`, extra: patternTip(pattern, null, Math.min(1, m.layout.u) * 0.8, ctx) } : words, { reduced: props.reduced, acts: waiting });
  const named = useNamedOnce(!waiting && isProperName(e.name) ? e.id : null);
  // A thin figure is tapped as a tap's width on a phone (its box is placed absolutely, so the pad needs no style).
  const pad = useTapPad(true);
  return (
    <>
      {named && <NameLabel who={e.id} name={e.name} size={13 * Math.max(1, m.layout.u)} style={{ position: "absolute", left: e.feet.x, top: e.feet.y + 6, transform: "translateX(-50%)", zIndex: 1 }} />}
      <div
        {...tip}
        role="img"
        aria-label={`${words.title}. ${words.line}`}
        data-stander={e.kind}
        data-stander-id={e.id}
        data-stander-key={e.key}
        data-due={waiting ? String(e.due) : undefined}
        onClick={waiting ? () => store.inspect({ kind: "waiting", key: e.key }) : undefined}
        onContextMenu={
          waiting
            ? (ev) => {
                ev.preventDefault();
                store.inspect({ kind: "waiting", key: e.key });
              }
            : undefined
        }
        style={at(e.box, { cursor: waiting ? "help" : "default", zIndex: 1 })}
      >
        {pad.node}
      </div>
    </>
  );
}

export function Standers(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  return (
    <>
      {props.m.extras.map((e) => (
        <Stander key={e.key} m={props.m} e={e} reduced={props.reduced} />
      ))}
    </>
  );
}
