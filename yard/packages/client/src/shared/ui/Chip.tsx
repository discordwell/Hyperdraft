// A status chip: "GRIT 2" with its glyph. Statuses at 0 are not drawn (SPEC §4.2).

import type { StatusId, Statuses } from "@yard/core";
import { STATUSES } from "@yard/core";
import { Glyph } from "./Glyph.tsx";

export function Chip(props: { readonly status: StatusId; readonly n: number; readonly ghost?: boolean }) {
  return (
    <span
      className="chip small display"
      data-status={props.ghost === true ? undefined : props.status}
      data-ghost-status={props.ghost === true ? props.status : undefined}
      data-preview={props.ghost === true ? "true" : undefined}
      style={{ display: "inline-flex", alignItems: "center", gap: 2, border: `var(--stroke-hair) ${props.ghost === true ? "dotted" : "solid"} currentColor`, padding: "0 4px", outline: "none" }}
    >
      <Glyph glyph={{ set: "status", name: props.status }} size={14} />
      {props.status.toUpperCase()} {props.n}
    </span>
  );
}

/**
 * The statuses now; with `ghost`, a play preview's statuses after the card (SPEC §6.4), each change drawn as a
 * dotted chip with its new count beside the chip it changes.
 */
export function Chips(props: { readonly statuses: Statuses; readonly ghost?: Partial<Statuses> | null }) {
  const ghost = props.ghost ?? {};
  return (
    <span className="row" style={{ gap: 4 }}>
      {STATUSES.flatMap((s) => {
        const now = props.statuses[s];
        const then = ghost[s];
        return [
          ...(now > 0 ? [<Chip key={s} status={s} n={now} />] : []),
          ...(then !== undefined && then !== now ? [<Chip key={`${s}-ghost`} status={s} n={then} ghost />] : []),
        ];
      })}
    </span>
  );
}
