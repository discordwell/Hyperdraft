// The place beside the hand for the cards that stay (BRIEF 5.182, 2026-12-25: "what lets one keep a card has a place beside
// the hand, and the card is dragged there, at any moment of the turn. END TURN then asks nothing"). It is the deep pocket of
// her coat, at the left end of the row, and there only while something keeps a card: Deep Pocket one, a laid Set Aside as many
// as stay by it. What lies in it is no choice of its own: the rules keep the first cards left in the hand, and the pocket is
// where the first of the row lie. So a card dragged into it is the first, and as cards are laid the next one comes in.
//
// Its cloth, its hem and its thread are the keepsake's (skin/keepsakes.ts `saltpouch`), sewn on her coat.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { oneCard } from "../mechanics/course/deals.ts";
import { KEEP } from "../mechanics/course/keepsakes.ts";
import { POCKET_NAME, pocketWords } from "../mechanics/course/words.ts";
import { frameCell, usePixels } from "./card.tsx";
import { coatPiece, pocketCloth } from "./frame/draw.ts";
import { Cells } from "./painted.tsx";
import type { DelveObs } from "./shape.tsx";
import { playedGame } from "./table.tsx";

/** How many cards the pocket holds on this page: as many as stay by the row as it lies, and Deep Pocket's while it is held. None under the deal whose whole hand waits. */
export function pocketHolds(o: DelveObs): number {
  if (oneCard(playedGame(o.inner))) return 0;
  const held = o.inner.run.relics.some((r) => (r.relic as string) === "delve_saltpouch");
  return Math.max(o.turn?.left.stay.length ?? 0, held ? KEEP.saltpouch.cards : 0);
}

/** The hand from left to right as it lies on the page: the first `kept` in the pocket, where it `holds` any, and the rest in the row. */
export type HandLies = { readonly order: readonly number[]; readonly kept: number; readonly holds: number };
/** Junk never lies in the pocket: the rules pass it over. */
export function lieBy(order: readonly number[], holds: number, junk: (uid: number) => boolean): HandLies {
  const first = order.filter((uid) => !junk(uid)).slice(0, holds);
  return { order: [...first, ...order.filter((uid) => !first.includes(uid))], kept: first.length, holds };
}

/** The pocket's own look, in px: how far its front comes up over the foot of the row, and how far her coat shows over that. */
export type PocketLook = { readonly front: number; readonly coat: number };
export const POCKET_LOOK = { desk: { front: 17, coat: 92 }, phone: { front: 9, coat: 28 } } as const satisfies Readonly<Record<string, PocketLook>>;

/**
 * The pocket at the left end of the row: her coat behind the cards and the pocket's front over their feet, `r` in the hand's
 * own box. Pointed at beside its cards, or held by a finger, it says what lies there. `foot`: how far under the cards' feet it goes on.
 */
export function Pocket(props: { readonly r: Rect; readonly lies: Pick<HandLies, "kept" | "holds">; readonly phone: boolean; readonly foot: number; /** Where its front stands among the cards. */ readonly z: { readonly behind: number; readonly front: number } }) {
  const { r, foot, phone, lies } = props, look = POCKET_LOOK[phone ? "phone" : "desk"], line = pocketWords(lies.holds, lies.kept), tip = useTip({ title: POCKET_NAME, line }, { acts: false });
  const cell = frameCell(usePixels(), phone), cells = (d: number) => Math.round(d / cell), front = look.front + foot, tall = front + look.coat;
  const stands = (h: number, z: number): CSSProperties => ({ position: "absolute", left: r.x, width: r.w, top: r.y + r.h + foot - h, height: h, zIndex: z, overflow: "hidden", pointerEvents: "auto", transition: "left var(--t-fast) ease-out" });
  return (
    <>
      <div {...tip} role="img" aria-label={`${POCKET_NAME}. ${line}`} data-pocket={lies.holds} style={stands(tall, props.z.behind)}>
        <Cells of={coatPiece(`${cells(r.w) + 1}:${cells(tall)}:${cells(front) + (phone ? 1 : 2)}`)} cell={cell} />
      </div>
      <div {...tip} tabIndex={-1} aria-hidden="true" data-pocket-front="" style={stands(front, props.z.front)}>
        <Cells of={pocketCloth(`${cells(r.w) + 1}:${cells(front)}`)} cell={cell} />
      </div>
    </>
  );
}
