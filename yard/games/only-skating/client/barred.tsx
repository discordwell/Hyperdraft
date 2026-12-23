// What Wheels says No. to next (mechanics/line/boards.ts `refusedNext`), where the choice it bears on is made: on every
// fight the map lets her go to now, and on every card offered or sold that is a trick of that kind. His own sign, as it
// hangs in the fight and is stamped on the cards of her hand there. No other board has one.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext } from "react";
import { game } from "../content/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { cardLineOf } from "../mechanics/line/data.ts";
import type { Kind } from "../mechanics/types.ts";
import { viewOfFace } from "./table.tsx";

/** The kind the next fight counts for nothing, on every page between fights (views.tsx `byForm`). */
export const Barred = createContext<Kind | null>(null);

function Sign(props: { readonly kind: Kind; readonly px: number; readonly at: CSSProperties }) {
  return (
    <span data-barred={props.kind} style={{ position: "absolute", ...props.at, display: "grid", placeItems: "center", padding: 2, background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--hot)", borderRadius: 4, transform: "rotate(-8deg)", pointerEvents: "none", zIndex: 2 }}>
      <Glyph name={`no-${props.kind}`} size={props.px} />
    </span>
  );
}

/** A card's face with his sign on it where the next fight will not have it: on its picture, or on the lower corner of a small one, whose words fill it. */
export function CardBarred(props: { readonly face: CardFace; readonly w: number; readonly small?: true; readonly children: ReactNode }) {
  const kind = useContext(Barred);
  const card = viewOfFace(props.face)?.card;
  const def = card === undefined ? undefined : game.content.cards[card];
  if (kind === null || def === undefined || cardLineOf(game, def)?.kind !== kind) return props.children;
  return (
    <span style={{ position: "relative", display: "block" }}>
      {props.children}
      <Sign kind={kind} px={Math.round(props.w * 0.2)} at={props.small ? { left: "-6%", bottom: "-6%" } : { left: "4%", top: "30%" }} />
    </span>
  );
}

/** On the ring of a fight she may go to now. */
export function StopBarred(props: { readonly size: number }) {
  const kind = useContext(Barred);
  return kind === null ? null : <Sign kind={kind} px={Math.round(props.size * 0.34)} at={{ left: "72%", top: "-14%" }} />;
}
