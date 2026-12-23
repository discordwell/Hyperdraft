// His runs as the browser remembers them (the shell's session/past.ts; the owner, 2026-12-22: "I want to try streaking
// on these runs."): how far this one got and what beat him, and the card pinned on a lost ending's picture that says it.

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { endLine } from "../../../packages/shell/src/session/past.ts";
import { BeatBy, EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { howFar, whatBeat } from "../../../packages/protocol/src/index.ts";
import type { LogEntry } from "../../../packages/core/src/index.ts";
import { DARE } from "../mechanics/types.ts";
import type { Shape } from "./shape.tsx";
import { PHONE_BLOCK, PHONE_CONTRACT_W } from "./phone/views.tsx";

/** What beat him where no thing did: a dare's forfeit, which lands as his turn starts (mechanics/dare). */
export const LOST_DARE = "A lost dare";

const forfeited = (xs: readonly LogEntry[]): boolean => xs.some((x) => ("block" in x ? forfeited(x.children) : x.e === "mech" && x.by === DARE && x.ev === "forfeit"));

export const runSaid: NonNullable<GameClient<Shape>["runSaid"]> = (o, end) => {
  const log = (end?.shown ?? []) as readonly LogEntry[];
  const by = end === null ? null : whatBeat(log, end.before);
  return { where: howFar(o, { one: "room", many: "rooms" }), by: by !== null && by.foe === null && forfeited(log) ? { name: LOST_DARE, foe: null } : by };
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
    <div data-region="ending-run" className="col" style={{ position: "absolute", top: pad, ...(phone && props.aside === true ? { right: pad, maxWidth: `min(${PHONE_BLOCK.w}px, 100% - ${PHONE_CONTRACT_W + 3 * pad}px)` } : { left: pad, maxWidth: phone ? `calc(100% - ${2 * pad}px)` : 360 }), gap: phone ? 2 : 8, alignItems: "flex-start", padding: phone ? "4px 10px" : "12px 16px", boxSizing: "border-box", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke) solid var(--plate-frame)", borderRadius: "var(--radius)" }}>
      <BeatBy style={props.aside === true ? { fontSize: phone ? 14 : undefined } : undefined} />
      <EndLine style={{ fontSize: phone ? 13 : "var(--fs-lg)", lineHeight: 1.3 }} />
      {!phone && ended.end !== null && <LastRuns style={{ marginLeft: -3 }} />}
    </div>
  );
}
