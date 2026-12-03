// Where a margin note appears beside the element it is about (SPEC §11.2). The
// teaching area (run/teach) decides which note is due; this slot only places
// it and never blocks input.

import type { ReactNode } from "react";

export function MarginNoteSlot(props: { readonly id: string; readonly children?: ReactNode }) {
  if (props.children === undefined || props.children === null) return null;
  return (
    <aside className="margin-note paper small" data-note={props.id} style={{ pointerEvents: "auto", padding: 6, maxWidth: 240, border: "var(--stroke-hair) solid var(--ink)" }}>
      {props.children}
    </aside>
  );
}
