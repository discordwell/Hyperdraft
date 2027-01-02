// What a card held for one of them asks for, beside Scuff while it is held: every other card is put down anywhere on the stage, and this one springs
// back from there. Where it lands the line itself (Stomp) her turn goes on, and so does the blow of whoever that lets in: that is said with it.
// Regressions (a stranger's run, 2027-01-01): a press on the stage with Stomp+ up did nothing and nothing said why; and with 50 Block she took it for the
// card that saves her from the next one, who hit her for 41 as he came in.

import { cardFxOf } from "../mechanics/line/data.ts";
import { game } from "../content/index.ts";
import type { SkateObs } from "./shape.tsx";
import { readEnd } from "./shape.tsx";
import type { Floor } from "./sign-told.tsx";
import { COSTS } from "./skin/palette.ts";
import { letters, u } from "./unit.ts";

/** Whether a card of her deck lands the line as it is played. */
function landsIt(o: SkateObs, uid: number): boolean {
  const id = o.run.deck.find((c) => (c.uid as number) === uid)?.card, fx = id === undefined ? null : cardFxOf(game.content.cards[id]!);
  return fx?.fx[0]!.some((c) => c.on === "play" && c.do.some((d) => d.act === "land")) === true;
}
/** What whoever steps in hits her for as the line is landed on `foe`, or on any of them with none pointed at; 0 where nobody does. */
function hitsIn(o: SkateObs, foe: number | null): number {
  const lands = (o.turn?.ends ?? []).filter((e) => readEnd(e.key)?.t === "land" && (foe === null || e.foe === foe));
  return Math.max(0, ...lands.map((e) => e.bill.parts.reduce((n, p) => n + (p.why === "enters" ? p.n : 0), 0)));
}

/** What is said of it: null for a card that goes anywhere. `targets`: whom it can be for; `over`: the one it is over. */
export function heldSays(o: SkateObs, uid: number | null, targets: readonly (number | null)[], over: number | null): string | null {
  if (uid === null || targets.length === 0 || targets.includes(null)) return null;
  const hit = landsIt(o, uid) ? hitsIn(o, over) : 0, one = targets.length > 1 && over === null ? "Put it on one of them." : "";
  return [one, hit > 0 ? `Whoever steps in still hits you for ${hit}.` : ""].filter((s) => s !== "").join(" ") || null;
}

const LOOK = { desk: { w: 330, f: 20, pad: "8px 14px" }, phone: { w: 210, f: 13.5, pad: "5px 9px" } } as const;
export function HeldNote(props: { readonly says: string; readonly form: keyof typeof LOOK; readonly on: Floor }) {
  const { on } = props, z = LOOK[props.form];
  return (
    <span data-held-says="" role="status" style={{ position: "absolute", left: on.x, top: on.foot, translate: "0 -100%", width: "max-content", maxWidth: `min(${on.w}px, ${u(z.w)})`, boxSizing: "border-box", padding: z.pad, background: COSTS.sheet, color: COSTS.ink, fontSize: letters(z.f), lineHeight: 1.25, fontWeight: 600, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {props.says}
    </span>
  );
}
