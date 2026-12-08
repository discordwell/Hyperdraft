// The polite live region (SPEC §6.13): the narration lines of each step.

export function LiveRegion(props: { readonly lines: readonly string[]; readonly status: string | null }) {
  return (
    <>
      <div className="sr-only" aria-live="polite" data-region="announce">
        {props.lines.join(" ")}
      </div>
      <div className="sr-only" aria-live="assertive">
        {props.status ?? ""}
      </div>
    </>
  );
}
