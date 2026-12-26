// Her three piles in a fight (2026-12-24, as asked: on her belt): cards standing beside the pack, each stack as thick as it holds cards, its first card
// saying which it is, its number beside it. Each has a place of its own, which nothing else on the belt moves (room.ts `PILES`).

import type { CSSProperties, ReactNode } from "react";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { type TipWords, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { frameCell, usePixels } from "../card.tsx";
import { Cells } from "../painted.tsx";
import { ListedRows, listedKey, type Listed } from "../phone/hand.tsx";
import { CONTROL, VALUE, ZONE } from "../shape.tsx";
import { pile, type PileOf } from "./draw.ts";
import { Num } from "./frame.tsx";
import { BELT, PILES } from "./room.ts";

/** Each pile's cards, null before the fight has dealt, and what opens its drawer. */
type Holds = { readonly draw: number | null; readonly discard: number | null; readonly exhausted: number | null };
type Opens = { readonly draw: () => void; readonly discard: () => void };

const SAYS: { readonly [K in PileOf]: TipWords } = {
  draw: { title: "Draw pile", line: "Cards still to draw. When it runs out, the discard pile is shuffled in." },
  discard: { title: "Discard pile", line: "Cards that have activated, and the rest of the hand at the end of the turn." },
  exhausted: { title: "Out of the fight", line: "Cards that stand on the blocks, and cards used up, until the fight ends." },
};
const OF: readonly PileOf[] = ["draw", "discard", "exhausted"];
const VALUES = { draw: VALUE.draw, discard: VALUE.discard, exhausted: undefined };

/** A pile as it stands on the belt's foot, its number in the belt's middle: no number before the fight has dealt. */
function Stands(props: { readonly of: PileOf; readonly n: number | null; readonly phone: boolean }): ReactNode {
  const { of, n, phone } = props, px = usePixels(), cell = phone ? Math.max(1, Math.round(px)) / px : frameCell(px, false);
  return (
    <>
      <span aria-hidden="true" style={{ flex: "none", marginBottom: phone ? 5 : 0 }}><Cells of={pile(`${of}:${n ?? 0}`)} cell={cell} /></span>
      <span style={{ height: BELT[phone ? "phone" : "desk"], display: "inline-flex", alignItems: "center" }}>
        {n !== null && <Num n={n} field={VALUES[of]} style={{ fontSize: phone ? 16 : 26 }} />}
      </span>
    </>
  );
}
const ROW = (phone: boolean): CSSProperties => ({ display: "flex", alignItems: "flex-end", gap: phone ? 2 : 5 });

/** One pile: pointed at it says itself, pressed it shows its cards while it holds one; those out of the fight are only counted. */
function Pile(props: { readonly of: PileOf; readonly n: number | null; readonly r: Rect; readonly go?: (() => void) | undefined }) {
  const { of, n } = props, go = n !== null && n > 0 ? props.go : undefined, says = SAYS[of];
  const tip = useTip({ title: says.title, line: go === undefined ? says.line : `${says.line} Press it to see its cards.` });
  const all = { ...tip, "data-zone": ZONE[of], "aria-label": n === null ? says.title : `${says.title} ${n}`, className: "display" };
  const style: CSSProperties = { ...at(props.r), ...ROW(false), zIndex: "var(--z-live)" };
  if (go === undefined) return <span {...all} role="img" style={style}><Stands of={of} n={n} phone={false} /></span>;
  return (
    <button type="button" {...all} data-control={CONTROL[of as keyof Opens]} onClick={go} style={{ all: "unset", ...style, cursor: "pointer" }}>
      <Stands of={of} n={n} phone={false} />
    </button>
  );
}

/** The three on a desk, each a thing of its own. */
export const Piles = (props: { readonly r: { readonly [K in PileOf]: Rect }; readonly n: Holds; readonly opens: Opens }) => OF.map((of) => <Pile key={of} of={of} n={props.n[of]} r={props.r[of]} go={of === "exhausted" ? undefined : props.opens[of]} />);

/** On a phone the three are one press, which lists them; the draw and the discard pile's cards are a press from there. Each is its own place still: cards fly from it and to it. */
export function PhonePiles(props: { readonly r: Rect; readonly n: Holds; readonly opens: Opens }) {
  const { r, n, opens } = props, kind = useInputKind();
  const rows = OF.map((of): Listed => ({
    glyph: of, title: SAYS[of].title, line: SAYS[of].line, n: n[of],
    ...(of !== "exhausted" && (n[of] ?? 0) > 0 ? { go: { control: CONTROL[of], label: "See them", run: opens[of] } } : {}),
  }));
  const tip = useTip({ title: "Your piles", line: "", extra: { key: listedKey(rows), node: <ListedRows rows={rows} /> } }, { acts: false });
  return (
    // A mouse on a phone's box opens the draw pile, as the desk's pile does; a finger's tap lists the three.
    <div {...tip} data-piles="" role="img" aria-label={OF.map((of) => `${SAYS[of].title} ${n[of] ?? ""}`).join(", ")} onClick={() => { if (kind !== "touch" && (n.draw ?? 0) > 0) opens.draw(); }} className="display" style={{ ...at(r), display: "flex", zIndex: "var(--z-live)" }}>
      {OF.map((of) => <span key={of} data-zone={ZONE[of]} style={{ ...ROW(true), width: PILES.phone.w }}><Stands of={of} n={n[of]} phone /></span>)}
    </div>
  );
}
