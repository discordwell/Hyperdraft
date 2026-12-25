// The polite live region (SPEC §6.13): the narration lines of each step.

import { aloud } from "./struck-out.tsx";

export function LiveRegion(props: { readonly lines: readonly string[]; readonly status: string | null }) {
  return (
    <>
      <div className="sr-only" aria-live="polite" data-region="announce">
        {aloud(props.lines.join(" "))}
      </div>
      <div className="sr-only" aria-live="assertive">
        {aloud(props.status ?? "")}
      </div>
    </>
  );
}
