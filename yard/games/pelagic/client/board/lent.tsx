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
import { lentTall } from "./stings.ts";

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

/** The row of them under its numbers, where it hides nothing of the one it is for. */
export function LentRow(props: { readonly lent: readonly Lent[]; readonly size: number; readonly phone: boolean }) {
  if (props.lent.length === 0) return null;
  const { size } = props;
  const tall = lentTall(size);
  // Several are one pill and no wider than their column: a pill for each ran into those of the next of hers (played,
  // 2026-12-24). A phone's rows lie closer still: there it is their signs alone, and with three guests here too.
  const n = props.lent.length;
  const bare = n > (props.phone ? 1 : 2);
  const fish = tall * (n > 1 ? 0.92 : 1.25);
  const all = props.lent.every((x) => x.comes);
  return (
    <span data-lent={n} style={{ position: "absolute", left: "50%", top: "calc(100% - 1px)", translate: "-50% 0", width: "max-content", height: tall, display: "flex", overflow: "hidden", borderRadius: tall, boxSizing: "border-box", border: `2px solid ${all ? "var(--ink)" : "var(--line)"}`, fontSize: size, pointerEvents: "none" }}>
      {props.lent.map((x, i) => (
        <span key={x.id} data-lent-of={x.id} data-comes={x.comes ? "" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: n > 1 ? 1 : 2, whiteSpace: "nowrap", padding: `0 ${Math.round(size * (i === n - 1 ? 0.34 : 0.1))}px 0 ${i > 0 ? 2 : bare ? Math.round(size * 0.34) : n > 1 ? 5 : 2}px`, background: x.comes ? PLATE.marked : "var(--ink)", color: x.comes ? "var(--ink)" : "var(--paper)" }}>
          {(!bare || x.gives.some((g) => g.does === "saves")) && <Art artKey={ART.crew(x.kind)} w={fish} h={tall * 0.92} fit="contain" />}
          {x.gives.map((g) => !(bare && g.does === "saves") && <Sign key={g.does} gift={g} size={size} />)}
        </span>
      ))}
    </span>
  );
}
