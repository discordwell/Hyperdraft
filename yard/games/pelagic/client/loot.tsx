// The Bull Sea Lion's rule on the page (mechanics/fall/own.ts `steals`): his mouth is on the card of her hand he will take, all
// through her turn, and what he has taken stands by him in the water, face up, until it is hers again.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { LootView } from "../mechanics/fall/observe.ts";
import type { Board } from "./board/board.ts";
import type { Fate } from "./board/fate.ts";
import type { Measure } from "./board/measure.ts";
import { hunterSize } from "./board/stand.ts";
import { printedFaceOf } from "./cards.tsx";
import { ZONE } from "./shape.tsx";

type Thief = Extract<Fate, { readonly word: "steals" }>;
/** What he has and takes, of a hunter that takes cards; null for any other. */
export const thiefOf = (b: Board): Thief | null => (b.hunter?.fate?.word === "steals" ? b.hunter.fate : null);

/** One card's size by him, and how far each next one stands past the one before, in px. */
const SIZE = { desk: { w: 78, h: 110 }, phone: { w: 46, h: 62 } } as const;
/** Where the `n` cards he has stand, in the page's px: in a fan under his chest, the first he took to the left. */
export function lootAt(b: Board, u: Measure, stage: Rect, n: number): readonly (Rect & { readonly tilt: number })[] {
  const { w, h } = u.phone ? SIZE.phone : SIZE.desk;
  const his = hunterSize(b);
  const wide = Math.min(his.w * u.k * 0.95, n * (w + 4));
  const step = n < 2 ? 0 : (wide - w) / (n - 1);
  const x = stage.x + (u.hunter.x + his.w * 0.1) * u.k - (w + step * (n - 1)) / 2;
  const y = stage.y + (u.hunter.y + his.h * 0.3) * u.k;
  return Array.from({ length: n }, (_, i) => {
    const off = n < 2 ? 0 : i / (n - 1) - 0.5;
    return { x: Math.min(x + step * i, stage.x + stage.w - w - 4), y: y + 10 * off * off, w, h, tilt: 14 * off };
  });
}

/** The cards he has. By a plan that brings him to his mark they lean to her, lit: they are hers again. */
export function Loot(props: { readonly board: Board; readonly u: Measure; readonly stage: Rect }) {
  const { board, u, stage } = props;
  const thief = thiefOf(board);
  if (thief === null) return null;
  const at = lootAt(board, u, stage, Math.max(1, thief.loot.length));
  const [first, last] = [at[0]!, at.at(-1)!];
  return (
    <div data-region="loot" data-drops={thief.drops ? "" : undefined} role="group" aria-label={thief.loot.length === 0 ? "He has none of your cards" : `He has ${thief.loot.map((x) => x.name).join(", ")}`}>
      {/* Where a card goes to that he takes, before he has any. */}
      <span data-zone={ZONE.loot} aria-hidden="true" style={{ position: "absolute", left: first.x, top: first.y, width: last.x + last.w - first.x, height: first.h, pointerEvents: "none" }} />
      {thief.loot.map((x, i) => <Taken key={x.card} card={x} at={at[i]!} drops={thief.drops} />)}
    </div>
  );
}

function Taken(props: { readonly card: LootView; readonly at: Rect & { readonly tilt: number }; readonly drops: boolean }) {
  const { card, at, drops } = props;
  const face = printedFaceOf(card.kind, card.tier);
  if (face === null) return null;
  const style: CSSProperties = {
    position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, zIndex: 3, borderRadius: 8,
    transform: drops ? `translate(-14px, 10px) rotate(${at.tilt - 6}deg)` : `rotate(${at.tilt}deg)`,
    boxShadow: drops ? "0 0 0 3px var(--game-glow), 0 0 16px 4px var(--game-glow)" : "0 0 0 2px var(--game-hunt), 0 3px 10px var(--ink)",
    transition: "transform calc(.25s * var(--pace, 1)), box-shadow calc(.25s * var(--pace, 1)), left calc(.25s * var(--pace, 1)), top calc(.25s * var(--pace, 1))",
  };
  return <div data-loot={card.card} style={style}><Card face={{ ...face, uid: card.card }} w={at.w} h={at.h} brief kindWord={false} /></div>;
}

/** His teeth, over the top edge of the card he will take. */
export function TakesIt() {
  const [upper, lower] = [[14, 32, 50, 68, 86], [23, 41, 59, 77]];
  return (
    <span data-takes="" style={{ position: "absolute", inset: 0, borderRadius: 9, boxShadow: "inset 0 0 0 4px var(--game-hunt)", pointerEvents: "none" }}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: "-4%", width: "108%", top: -20, height: 46, overflow: "visible" }}>
        <path d="M2 16C2 -4 98 -4 98 16L98 20C80 13 20 13 2 20Z" fill="#2b2a33" stroke="var(--ink)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {upper.map((x, i) => <path key={x} d={`M${x - 8} 15L${x} ${i === 1 || i === 3 ? 38 : 30}L${x + 8} 15Z`} fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
        {lower.map((x) => <path key={x} d={`M${x - 3} 15L${x} 21L${x + 3} 15Z`} fill="#7c2231" />)}
      </svg>
    </span>
  );
}
