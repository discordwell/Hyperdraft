// A creature's numbers and a player's, each in the one form the game has for it (the owner, 2026-12-21: "let's just do
// everything with power & toughness, full MTG!"). A creature of either side is its power and toughness, "2/3", on a card,
// on the board and in words, and nothing else on a page is written so. Maren and the hunter are players: a heart and
// their health, the most of it in the words behind it.
//
// The numbers are the ones now (mechanics/fall/observe.ts `PlateNumbers`): what a creature has grown is in them and the
// damage on it is taken off its toughness; each stands on its own colour where it is more or less than the printed one.

import type { CSSProperties } from "react";
import type { Against, Body, PlateNumbers } from "../mechanics/fall/observe.ts";
import { BLOCK_WHY, bodyWord } from "../mechanics/fall/observe.ts";
import type { KinView } from "./shape.tsx";

const TONE: Readonly<Record<Against, CSSProperties>> = {
  printed: { background: "var(--paper)", color: "var(--on-paper)" },
  more: { background: "var(--game-grown)", color: "var(--game-on-grown)" },
  less: { background: "var(--game-hurt)", color: "var(--game-on-hurt)" },
};

/** A power and a toughness in their box, "2/3", as a card's face has them; in the water a creature wears them on its plate (board/water.tsx). */
export function BodyNumbers(props: { readonly n: PlateNumbers; readonly size: number }) {
  const { n, size } = props;
  const cell: CSSProperties = { display: "inline-block", minWidth: Math.round(size * 0.72), padding: `${Math.max(1, Math.round(size * 0.08))}px ${Math.round(size * 0.18)}px`, textAlign: "center" };
  return (
    <span data-body={bodyWord(n)} className="display" aria-label={`${n.power} power, ${n.toughness} toughness`} style={{ display: "inline-flex", alignItems: "center", flex: "none", overflow: "hidden", borderRadius: Math.round(size * 0.24), border: "1.5px solid var(--line)", background: "var(--paper)", color: "var(--on-paper)", fontSize: size, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
      <span data-against={n.powerIs} style={{ ...cell, ...TONE[n.powerIs] }}>
        {n.power}
      </span>
      <span aria-hidden="true">/</span>
      <span data-against={n.toughnessIs} style={{ ...cell, ...TONE[n.toughnessIs] }}>
        {n.toughness}
      </span>
    </span>
  );
}

/** A printed body's numbers. */
export const asPrinted = (b: Body): PlateNumbers => ({ ...b, powerIs: "printed", toughnessIs: "printed" });

// ---- in words ----------------------------------------------------------------------------------------------------------

/** A creature's body in words: "2/3", and where it differs what it was printed and the damage on it. */
export function bodyLine(c: Pick<KinView, "plate" | "printed" | "damage">): string {
  const more = [
    c.plate.powerIs === "printed" && c.plate.toughnessIs === "printed" ? null : `printed ${bodyWord(c.printed)}`,
    c.damage > 0 ? `${c.damage} damage on it this round` : null,
  ].filter((x) => x !== null);
  return `${bodyWord(c.plate)}${more.length === 0 ? "" : ` (${more.join(", ")})`}.`;
}

/** Whether a kin can block now, and whom it will block and why, in words. `names`: a follower's name by its id. */
export function kinLine(k: KinView, names: (id: number) => string): string {
  if (k.tapped) return "It is tapped, so it cannot block this turn.";
  if (!k.canBlock) return "It cannot block this turn.";
  return k.blocks === null ? "It is untapped, so it can block." : `It will block ${names(k.blocks.striker)}: ${BLOCK_WHY[k.blocks.why]}.`;
}
