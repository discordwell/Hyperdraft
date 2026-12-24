// The Bull Sea Lion's rule on the page (mechanics/fall/own.ts `steals`): his mouth is on the card of her hand he will take, all
// through her turn, and what he has taken stands by him in the water, face up, until it is hers again.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { LootView } from "../mechanics/fall/observe.ts";
import type { Board } from "./board/board.ts";
import type { Fate } from "./board/fate.ts";
import { live } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { hunterSize } from "./board/stand.ts";
import { printedFaceOf } from "./cards.tsx";
import type { Model } from "./shape.tsx";
import { ZONE, mechOf, pageObs } from "./shape.tsx";

type Thief = Extract<Fate, { readonly word: "steals" }>;
/** What he has and takes, of a hunter that takes cards; null for any other. */
export const thiefOf = (b: Board): Thief | null => (b.hunter?.fate?.word === "steals" ? b.hunter.fate : null);

/** One card's size by him, in px, and how much of each shows from under the next. */
const SIZE = { desk: { w: 84, h: 116, step: 58 }, phone: { w: 46, h: 62, step: 30 } } as const;
/** Where the `n` cards he has stand, in the page's px: they hang from his jaws towards her, the last he took at his teeth. */
export function lootAt(b: Board, u: Measure, stage: Rect, n: number): readonly (Rect & { readonly tilt: number })[] {
  const { w, h, step: full } = u.phone ? SIZE.phone : SIZE.desk;
  const his = hunterSize(b);
  const right = stage.x + (u.hunter.x - his.w * 0.36) * u.k;
  const y = stage.y + (u.hunter.y - his.h * (u.phone ? 0.42 : 0.3)) * u.k;
  const step = n < 2 ? 0 : Math.min(full, (stage.w * 0.22) / (n - 1));
  return Array.from({ length: n }, (_, i) => {
    const back = n - 1 - i;
    return { x: right - w - step * back, y: y + 2.5 * back * (u.phone ? 0.5 : 1), w, h, tilt: 5 - 4 * back };
  });
}

/** What he has at the moment the page shows: while a turn plays, a card is with him from when it has come until it goes. */
export function lootNow(m: Pick<Model, "obs" | "shown" | "view">): readonly LootView[] {
  const known = new Map([pageObs(m), m.obs].flatMap((o) => (o === null ? [] : (mechOf(o)?.fall.loot ?? []))).map((x) => [x.card, x] as const));
  const lie = m.view?.encounter?.exhausted;
  return [...known.values()].filter((x) => lie === undefined || lie.some((uid) => (uid as number) === x.card));
}

/** The cards he has, which go with him where he strikes (pins.ts `loot`). By a plan that brings him to his mark they lean to her, lit: they are hers again. */
export function Loot(props: { readonly loot: readonly LootView[]; readonly board: Board; readonly u: Measure; readonly stage: Rect }) {
  const { loot, board, u, stage } = props;
  const thief = thiefOf(board);
  if (thief === null) return null;
  const at = lootAt(board, u, stage, Math.max(1, loot.length));
  const [first, last] = [at[0]!, at.at(-1)!];
  return (
    <div data-region="loot" data-drops={thief.drops ? "" : undefined} role="group" aria-label={loot.length === 0 ? "He has none of your cards" : `He has ${loot.map((x) => x.name).join(", ")}`}>
      {/* Where a card goes to that he takes, before he has any. */}
      <span data-zone={ZONE.loot} aria-hidden="true" style={{ position: "absolute", left: first.x, top: first.y, width: last.x + last.w - first.x, height: first.h, pointerEvents: "none" }} />
      <div ref={live.pin("loot")} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: 3 }}>
        {loot.map((x, i) => <Taken key={x.card} card={x} at={at[i]!} drops={thief.drops} />)}
      </div>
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

/** His teeth, closing on the top edge of the card he will take: all of the jaw is above it, so its name and its price can be read. */
export function TakesIt() {
  const upper = [10, 24, 38, 50, 62, 76, 90];
  return (
    <span data-takes="" style={{ position: "absolute", inset: 0, borderRadius: 9, boxShadow: "0 0 0 4px var(--game-hunt)", pointerEvents: "none" }}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: "-3%", width: "106%", bottom: "calc(100% - min(8px, 8%))", height: "max(24px, 19%)", overflow: "visible" }}>
        <path d="M0 24C2 2 26 -4 50 -4C74 -4 98 2 100 24C80 17 20 17 0 24Z" fill="#2b2a33" stroke="var(--ink)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d="M5 21C22 15 78 15 95 21L90 25C74 20 26 20 10 25Z" fill="#7c2231" />
        {upper.map((x, i) => <path key={x} d={`M${x - 6} 21L${x} ${i === 1 || i === 5 ? 40 : 34}L${x + 6} 21Z`} fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
      </svg>
    </span>
  );
}
