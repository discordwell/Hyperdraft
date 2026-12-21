// A creature's numbers and a player's, each in the one form the game has for it (the owner, 2026-12-21: "let's just do
// everything with power & toughness, full MTG!"). A creature of either side is its power and toughness, "2/3", on a card,
// on the board and in words, and nothing else on a page is written so. Maren and the hunter are players: a heart and
// their health, the most of it in the words behind it.
//
// The numbers are the ones now (mechanics/fall/observe.ts `PlateNumbers`): what a creature has grown is in them and the
// damage on it is taken off its toughness; each stands on its own colour where it is more or less than the printed one.

import type { CSSProperties } from "react";
import type { FigureId, StatusChip } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { usePlateText, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Against, Body, PlateNumbers } from "../mechanics/fall/observe.ts";
import { BLOCK_WHY, bodyWord } from "../mechanics/fall/observe.ts";
import type { FollowerView, KinView } from "./shape.tsx";

const TONE: Readonly<Record<Against, CSSProperties>> = {
  printed: { background: "var(--paper)", color: "var(--on-paper)" },
  more: { background: "var(--game-grown)", color: "var(--game-on-grown)" },
  less: { background: "var(--game-hurt)", color: "var(--game-on-hurt)" },
};

/** A power and a toughness in their box: "2/3". `fields`, the numbers as the facts name them; absent on a card's face. */
export function BodyNumbers(props: { readonly n: PlateNumbers; readonly size: number; readonly fields?: { readonly power: string; readonly toughness: string } }) {
  const { n, size } = props;
  const cell: CSSProperties = { display: "inline-block", minWidth: Math.round(size * 0.72), padding: `${Math.max(1, Math.round(size * 0.08))}px ${Math.round(size * 0.18)}px`, textAlign: "center" };
  const field = (f: string | undefined) => (f === undefined ? {} : { "data-value-of": f });
  return (
    <span data-body={bodyWord(n)} className="display" aria-label={`${n.power} power, ${n.toughness} toughness`} style={{ display: "inline-flex", alignItems: "center", flex: "none", overflow: "hidden", borderRadius: Math.round(size * 0.24), border: "1.5px solid var(--line)", background: "var(--paper)", color: "var(--on-paper)", fontSize: size, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
      <span {...field(props.fields?.power)} data-against={n.powerIs} style={{ ...cell, ...TONE[n.powerIs] }}>
        {n.power}
      </span>
      <span aria-hidden="true">/</span>
      <span {...field(props.fields?.toughness)} data-against={n.toughnessIs} style={{ ...cell, ...TONE[n.toughnessIs] }}>
        {n.toughness}
      </span>
    </span>
  );
}

/** A printed body's numbers. */
export const asPrinted = (b: Body): PlateNumbers => ({ ...b, powerIs: "printed", toughnessIs: "printed" });

/** A player's life total on a plate: the heart and the health now, the most of it in the plate's words. */
export function LifeNumbers(props: { readonly figure: FigureId; readonly hp: number; readonly u: number }) {
  const text = usePlateText();
  const size = text(22 * props.u);
  return (
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3 * props.u, flex: "none", fontSize: size, lineHeight: 1, color: "var(--on-plate)" }}>
      <Glyph name="health" size={Math.round(size * 0.9)} />
      <span data-value-of={valueField.hp(props.figure)}>{props.hp}</span>
    </span>
  );
}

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

/** A creature's marks, the same on both sides: new (a follower that joined this turn) and tapped, each a glyph alone. */
export function creatureChips(c: { readonly isNew?: boolean; readonly tapped: boolean }, side: "follower" | "kin"): StatusChip[] {
  if (c.isNew === true) return [{ glyph: "new", n: 1, tip: "It joined this turn, so it may only guard or wait.", shown: "none" }];
  if (!c.tapped) return [];
  return [{ glyph: "tapped", n: 1, tip: side === "kin" ? "It struck or ate in the hunt's last turn, so it cannot block in yours." : "It struck, ate or tended, so it cannot guard in the hunt's turn.", shown: "none" }];
}

/** The size a creature's numbers are drawn at on a plate, at the plate's `u`: never under a phone's least text. */
export const bodySize = (u: number): number => Math.max(PHONE.text, Math.round(20 * u));

/** A follower's marks (`creatureChips`). */
export const followerChips = (f: Pick<FollowerView, "isNew" | "tapped">): StatusChip[] => creatureChips(f, "follower");
