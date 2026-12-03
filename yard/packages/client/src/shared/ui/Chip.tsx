// A status chip: "GRIT 2" with its glyph. Statuses at 0 are not drawn (SPEC §4.2).

import type { StatusId, Statuses } from "@yard/core";
import { STATUSES } from "@yard/core";
import { Glyph } from "./Glyph.tsx";

export function Chip(props: { readonly status: StatusId; readonly n: number }) {
  return (
    <span className="chip small display" data-status={props.status} style={{ display: "inline-flex", alignItems: "center", gap: 2, border: "var(--stroke-hair) solid currentColor", padding: "0 4px" }}>
      <Glyph glyph={{ set: "status", name: props.status }} size={14} />
      {props.status.toUpperCase()} {props.n}
    </span>
  );
}

export function Chips(props: { readonly statuses: Statuses }) {
  return (
    <span className="row" style={{ gap: 4 }}>
      {STATUSES.filter((s) => props.statuses[s] > 0).map((s) => (
        <Chip key={s} status={s} n={props.statuses[s]} />
      ))}
    </span>
  );
}
