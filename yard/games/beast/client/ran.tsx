// His runs as the browser remembers them (the shell's session/past.ts; the owner, 2026-12-22: "I want to try streaking
// on these runs."): how far this one got and what beat him, and the card pinned on a lost ending's picture that says it.

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { endLine } from "../../../packages/shell/src/session/past.ts";
import { BeatBy, EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { whatBeat } from "../../../packages/protocol/src/index.ts";
import type { LogEntry, Observation } from "../../../packages/core/src/index.ts";
import { DARE } from "../mechanics/types.ts";
import type { Shape } from "./shape.tsx";
import { PHONE_BLOCK } from "./phone/views.tsx";

/** What beat him where no thing did: a dare's forfeit, which lands as his turn starts (mechanics/dare). */
export const LOST_DARE = "A lost dare";

const forfeited = (xs: readonly LogEntry[]): boolean => xs.some((x) => ("block" in x ? forfeited(x.children) : x.e === "mech" && x.by === DARE && x.ev === "forfeit"));

/** Where a run stands, said the same everywhere (under CONTINUE, in the question before it is given up, of his past runs): "act 1, stop 4 of 12"; the act alone before its first stop. */
const standsIn = ({ act, map }: Observation["run"]): string => {
  const row = map?.stops.find((s) => s.id === map.at)?.row;
  return map === undefined || row === undefined ? `act ${act}` : `act ${act}, stop ${row + 1} of ${Math.max(...map.stops.map((s) => s.row)) + 1}`;
};

/** The line under the title's CONTINUE (as asked, 2026-12-24: "Act 1, stop 4 of 15. 58 of 70 health."). */
export const goesOn: NonNullable<GameClient<Shape>["goesOn"]> = ({ run }) => `A${standsIn(run).slice(1)}. ${run.hp} of ${run.maxHp} health.`;

export const runSaid: NonNullable<GameClient<Shape>["runSaid"]> = (o, end) => {
  const log = (end?.shown ?? []) as readonly LogEntry[];
  const by = end === null ? null : whatBeat(log, end.before);
  return { where: `in ${standsIn(o.run)}`, by: by !== null && by.foe === null && forfeited(log) ? { name: LOST_DARE, foe: null } : by };
};

/**
 * What beat him and what it did to his wins in a row, on a card at the top left of a lost ending's picture; nothing where
 * neither has anything to say. `aside`: on a phone, at the right, in the column his block takes on the next page.
 */
export function PinnedRun(props: { readonly aside?: boolean }) {
  const store = useStore();
  useSnap();
  const phone = useForm() === "phone";
  const ended = store.ended();
  if (ended === null || (ended.by === null && (ended.end === null || endLine(ended.end) === null))) return null;
  const pad = phone ? PHONE_BLOCK.pad : 16;
  return (
    <div data-region="ending-run" className="col" style={{ position: "absolute", top: pad, ...(phone && props.aside === true ? { right: pad, maxWidth: PHONE_BLOCK.w } : { left: `var(--past-his-cell, ${pad}px)`, maxWidth: phone ? `calc(100% - ${2 * pad}px)` : 360 }), gap: phone ? 2 : 8, alignItems: "flex-start", padding: phone ? "4px 10px" : "12px 16px", boxSizing: "border-box", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke) solid var(--plate-frame)", borderRadius: "var(--radius)" }}>
      <BeatBy {...(phone && props.aside === true ? { style: { fontSize: 14 } } : {})} />
      <EndLine style={{ fontSize: phone ? 13 : "var(--fs-lg)", lineHeight: 1.3 }} />
      {!phone && ended.end !== null && <LastRuns style={{ marginLeft: -3 }} />}
    </div>
  );
}
