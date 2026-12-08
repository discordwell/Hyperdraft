// A rubber stamp: DONE, SOLD, SOURED, CASE CLOSED. Drawn in code (SPEC §5.7).

export function Stamp(props: { readonly text: string; readonly dotted?: boolean; readonly size?: "sm" | "lg" }) {
  return (
    <span
      className="stamp display"
      data-preview={props.dotted === true ? "true" : undefined}
      style={{ display: "inline-block", padding: "0 6px", border: `var(--stroke) ${props.dotted === true ? "dotted" : "solid"} currentColor`, fontSize: props.size === "lg" ? "var(--fs-title)" : "var(--fs-lg)", transform: "rotate(-4deg)" }}
    >
      {props.text}
    </span>
  );
}
