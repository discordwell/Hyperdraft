// An enemy the staged spend brings in, who acts in the coming enemy turn
// (DESIGN 5.4; core's endTurnPlan): its chips stand over its waiting figure
// (Big Sal behind his desk while "Talk terms" is staged), else over the way it
// comes in by, else at the picture's right edge, so the plan the heart tag
// counts is the plan the chips show. A move its pattern picks as it comes in
// (rule 48) is not known yet: its chip is its face and the hidden glyph, and
// the tooltip says so. Regression (screen look 1, 2026-12-04, defect 1): with
// "Talk terms" staged the tag read −3 and Big Sal, called in by the step, hit
// for 12 more, drawn nowhere.

import type { PlanActor } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { CHIP_H } from "../shared/layout/encounter.ts";
import { enemyShare } from "../shared/layout/figures.ts";
import { stepsOf } from "./beats.ts";
import type { Chip } from "./chips.ts";
import { intentChips } from "./chips.ts";
import { ChipRow } from "./IntentChips.tsx";
import type { EncounterModel } from "./model.ts";
import type { ScreenPlan } from "./plan.ts";
import { plannedIntent } from "./plan.ts";
import { standSlot } from "./TellChip.tsx";

/** The chip of an arrival whose move is a pick not yet rolled: who, and that it is not known. */
export function pickChip(a: PlanActor): Chip {
  const name = a.arrival?.cast ?? a.arrival?.name ?? "It";
  return { family: "none", sym: "hidden", times: null, n: null, byThen: null, nothing: false, riders: [], faces: a.arrival === null ? [] : [a.arrival.enemy], tip: { title: `${name} · not picked yet`, line: "Comes in and acts this turn, with a move picked as it comes in. It is not known yet." }, hit: null };
}

export function ArrivalChips(props: { readonly m: EncounterModel; readonly plan: ScreenPlan | null; readonly reduced: boolean }) {
  const store = useStore();
  const { m, plan } = props;
  if (plan === null) return null;
  const waiting = m.extras.filter((e) => e.kind === "waiting");
  const steps = stepsOf(m.enc.beats);
  // Arrivals that stand at one place (no figure of their own: a way in, the right edge) stack their rows upward there.
  const stacked = new Map<string, number>();
  return (
    <>
      {plan.plan.actors.map((a) => {
        if (a.arrival === null) return null;
        const intent = plannedIntent(plan, a);
        const drawn: Chip[] = a.unknown ? [pickChip(a)] : intent === null ? [] : intentChips(intent, { actor: a.statuses, you: m.pv.statuses, meter: m.enc.meter, stepName: (key) => steps.find((s) => s.key === key)?.name ?? key });
        if (drawn.length === 0) return null;
        const figure = a.arrival.waiting === null ? undefined : waiting[a.arrival.waiting];
        // With no figure to stand over, the row says who with the arriver's face on its first chip.
        const chips = figure !== undefined || a.unknown ? drawn : drawn.map((c, i) => (i === 0 ? { ...c, faces: [a.arrival!.enemy, ...c.faces] } : c));
        const at = figure !== undefined ? `w${a.arrival.waiting}` : JSON.stringify(a.arrival.from);
        const k = stacked.get(at) ?? 0;
        stacked.set(at, k + 1);
        const base = standSlot(m, figure === undefined ? [] : [figure], a.arrival.from, enemyShare(store.game.content, a.arrival.enemy));
        const slot = { ...base, foot: base.foot - k * (CHIP_H + 6) * m.layout.u };
        const name = a.arrival.cast ?? a.arrival.name;
        return (
          <ChipRow
            key={`arrival:${a.uid}`}
            m={m}
            chips={chips}
            slot={slot}
            reduced={props.reduced}
            row={{ "aria-label": a.unknown ? `${name} comes in and acts; its move is not picked yet` : `${name} comes in and intends: ${intent?.text ?? ""}`, "data-intent-of": a.uid ?? undefined, "data-arrival-of": a.arrival.enemy }}
          />
        );
      })}
    </>
  );
}
