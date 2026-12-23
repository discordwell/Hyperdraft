// What an enemy does instead of the move he shows, small beside it (core engine/second.ts; docs/yard/four-dollars/
// fights.md, part 3): what makes him, in two or three words, over that move's own chips.

import type { SecondView } from "@yard/core";
import { useTip } from "../shared/ui/Tip.tsx";
import type { IntentContext } from "./chips.ts";
import { intentChips } from "./chips.ts";
import { IntentChip } from "./IntentChips.tsx";
import type { EncounterModel } from "./model.ts";

const SCALE = 0.66;

/** What you do that makes him; which step he guards is in the tag's tooltip. */
const makesHim = (s: SecondView): string => (s.when === "hit" ? "Hit him" : s.when === "anyHit" ? "Hit anybody" : "Spend");
/** The tag's own words, over what he then does. Regression (a player, 2026-12-23): "Hit him" over a fist and 10 was read as what stops him. */
const TAG: Readonly<Record<SecondView["when"], string>> = { hit: "If you hit him", anyHit: "If you hit one", reach: "If you spend" };

export function SecondMove(props: { readonly m: EncounterModel; readonly uid: number; readonly second: SecondView; readonly ctx: IntentContext; readonly reduced: boolean }) {
  const { m, second } = props;
  const u = m.layout.u;
  const chips = intentChips({ action: "second" as never, name: second.name, text: second.text, hesitate: false, nothing: null, parts: second.parts }, props.ctx);
  const line = `${second.when === "reach" ? `Spend on ${second.step ?? "what he guards"}` : makesHim(second)}${second.but === undefined ? "" : ` but ${second.but}`}, and this turn ${m.enemyName(props.uid)} does this instead: ${second.text}.`;
  const tip = useTip({ title: second.name, line }, { reduced: props.reduced });
  return (
    <span {...tip} data-second-of={props.uid} data-second-when={second.when} aria-label={line} role="img" className="enc-second" style={{ padding: `${2 * u}px ${5 * u}px ${4 * u}px`, borderRadius: 6 * u, gap: 2 * u, marginLeft: 2 * u }}>
      <span style={{ fontSize: Math.max(12, 16 * u) }}>{TAG[second.when]}</span>
      <span style={{ display: "inline-flex", gap: 4 * u }}>
        {chips.map((c, i) => (
          <IntentChip key={i} chip={c} u={u * SCALE} act={m.act} reduced={props.reduced} />
        ))}
      </span>
    </span>
  );
}
