// What an enemy does instead of the move he shows, small beside it (core engine/second.ts; docs/yard/four-dollars/
// fights.md, part 3): the picture of what makes him, your hit or a card you spend, and an arrow to that move's own chips.
// The words are under the pointer.

import type { SecondView } from "@yard/core";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { IntentContext } from "./chips.ts";
import { countFirst, intentChips } from "./chips.ts";
import { IntentChip } from "./IntentChips.tsx";
import type { EncounterModel } from "./model.ts";

const SCALE = 0.66;

/** What you do that makes him; which step he guards is in the tag's tooltip. */
const makesHim = (s: SecondView): string => (s.when === "hit" ? "Hit him" : s.when === "anyHit" ? "Hit anybody" : "Spend");
/** What of yours makes him. The arrow after it says that the chips are what comes of it. Regression (a player, 2026-12-23): "Hit him" over a fist and 10 was read as what stops him. */
const YOURS: Readonly<Record<SecondView["when"], SymbolName>> = { hit: "fist", anyHit: "fist", reach: "spend" };

export function SecondMove(props: { readonly m: EncounterModel; readonly uid: number; readonly second: SecondView; readonly ctx: IntentContext; readonly reduced: boolean }) {
  const { m, second } = props;
  const u = m.layout.u;
  const chips = intentChips({ action: "second" as never, name: second.name, text: second.text, hesitate: false, nothing: null, parts: second.parts }, props.ctx);
  const line = `${second.when === "reach" ? `Spend on ${second.step ?? "what he guards"}` : makesHim(second)}${second.but === undefined ? "" : ` but ${second.but}`}, and this turn ${m.enemyName(props.uid)} does this instead: ${countFirst(second.text)}.`;
  const tip = useTip({ title: second.name, line }, { reduced: props.reduced });
  return (
    <span {...tip} data-second-of={props.uid} data-second-when={second.when} aria-label={line} role="img" className="enc-second" style={{ padding: `${3 * u}px ${5 * u}px`, borderRadius: 6 * u, gap: 2 * u, marginLeft: 2 * u }}>
      <Sym name={YOURS[second.when]} size={Math.max(16, 22 * u)} />
      <Sym name="chevron" size={Math.max(12, 15 * u)} />
      <span style={{ display: "inline-flex", gap: 4 * u }}>
        {chips.map((c, i) => (
          <IntentChip key={i} chip={c} u={u * SCALE} act={m.act} reduced={props.reduced} />
        ))}
      </span>
    </span>
  );
}
