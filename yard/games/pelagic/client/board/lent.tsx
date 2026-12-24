// What the guests on another's back do for this one (the Manta shares hers with everybody): on its numbers, each guest
// as itself with the sign of what it gives. While the card that would bring it is in the hand, in the green of what comes
// (the order of the twelve cards, 2026-12-24: "every follower it will reach is ringed green, and each shows on its own
// plate what it would have").

import type { CSSProperties, ReactNode } from "react";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import type { Gift } from "../../mechanics/fall/observe.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { ART } from "../shape.tsx";
import type { Fish, Lent } from "./board.ts";
import { PLATE } from "./skin-paint.ts";

/** The ring round one that the card in the hand would serve from another's back. */
export const REACHED: CSSProperties = { ...PLATE.landing, borderRadius: "46%" };
export const reached = (f: Pick<Fish, "lent">): boolean => f.lent.some((x) => x.comes);

/** A card, small: what is drawn. */
const ACard = (props: { readonly size: number }) => <span aria-hidden="true" style={{ width: props.size * 0.62, height: props.size * 0.84, boxSizing: "border-box", borderRadius: 2, border: "2px solid currentColor", rotate: "8deg" }} />;

/** What it gives, as its sign. */
function Sign(props: { readonly gift: Gift; readonly size: number }): ReactNode {
  const { gift, size } = props;
  switch (gift.does) {
    case "wake": return <><Glyph name="strike" size={size} /><Glyph name="guard" size={size} /></>;
    case "gulp": return <><Glyph name="eat" size={size} />+{gift.n}</>;
    case "draws": return <><ACard size={size} />+{gift.n}</>;
    case "stings": return <><Glyph name="stung" size={size} />{gift.n}</>;
    // It is the guest itself that goes down.
    case "saves": return <Glyph name="dies" size={size} />;
    case "fry": return <><Art artKey={ART.crew("fry")} w={size * 1.5} h={size * 0.9} fit="contain" />+{gift.n}</>;
  }
}

/** How tall the row is that hangs under a creature's numbers. */
export const lentTall = (size: number): number => Math.round(size * 1.6);
/** The row of them under its numbers, where it hides nothing of the one it is for. */
export function LentRow(props: { readonly lent: readonly Lent[]; readonly size: number; readonly phone: boolean }) {
  if (props.lent.length === 0) return null;
  const { size } = props;
  const tall = lentTall(size);
  // A phone's rows lie close: of several only the signs, in one line, so that none hangs over the next of hers.
  const bare = props.phone && props.lent.length > 1;
  return (
    <span data-lent={props.lent.length} style={{ position: "absolute", left: "50%", top: "calc(100% - 1px)", translate: "-50% 0", width: "max-content", maxWidth: Math.round(size * 8.6), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 1, fontSize: size, pointerEvents: "none" }}>
      {props.lent.map((x) => (
        <span key={x.id} data-lent-of={x.id} data-comes={x.comes ? "" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 2, height: tall, padding: `0 ${Math.round(size * 0.34)}px 0 ${bare ? Math.round(size * 0.34) : 2}px`, borderRadius: tall, boxSizing: "border-box", border: `2px solid ${x.comes ? "var(--ink)" : "var(--line)"}`, background: x.comes ? PLATE.marked : "var(--ink)", color: x.comes ? "var(--ink)" : "var(--paper)" }}>
          {(!bare || x.gives.some((g) => g.does === "saves")) && <Art artKey={ART.crew(x.kind)} w={tall * 1.25} h={tall * 0.92} fit="contain" />}
          {x.gives.map((g) => !(bare && g.does === "saves") && <Sign key={g.does} gift={g} size={size} />)}
        </span>
      ))}
    </span>
  );
}
