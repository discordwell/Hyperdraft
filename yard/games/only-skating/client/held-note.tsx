// What a card held for one of them asks for, beside Scuff while it is held: every other card is put down anywhere on the stage, and this one springs
// back from there. Regression (a stranger's run, 2027-01-01): a press on the stage with Stomp+ up did nothing and nothing said why.

import type { Floor } from "./sign-told.tsx";
import { COSTS } from "./skin/palette.ts";
import { letters, u } from "./unit.ts";

/** What is said of it: null for a card that goes anywhere. `targets`: whom it can be for; `over`: the one it is over. */
export const heldSays = (uid: number | null, targets: readonly (number | null)[], over: number | null): string | null =>
  uid === null || targets.length < 2 || targets.includes(null) || over !== null ? null : "Put it on one of them.";

const LOOK = { desk: { w: 330, f: 20, pad: "8px 14px" }, phone: { w: 210, f: 13.5, pad: "5px 9px" } } as const;
export function HeldNote(props: { readonly says: string; readonly form: keyof typeof LOOK; readonly on: Floor }) {
  const { on } = props, z = LOOK[props.form];
  return (
    <span data-held-says="" role="status" style={{ position: "absolute", left: on.x, top: on.foot, translate: "0 -100%", width: "max-content", maxWidth: `min(${on.w}px, ${u(z.w)})`, boxSizing: "border-box", padding: z.pad, background: COSTS.sheet, color: COSTS.ink, fontSize: letters(z.f), lineHeight: 1.25, fontWeight: 600, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {props.says}
    </span>
  );
}
