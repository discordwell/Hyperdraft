// The cards a play burned off the top of the draw pile, seen for a moment beside the piles. The page draws no card that
// lies in a pile, so nothing flew: a guest's Everburning Lamp took a card they never saw go (2026-12-23).

import type { CardFaceView, GameEvent, Observation } from "../../../packages/core/src/index.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { plainFace } from "./phone/face.tsx";
import { Rest, restFace } from "./phone/hand.tsx";
import type { HandCard } from "./table.tsx";
import { encounterOf, faceOf } from "./table.tsx";

/** With what one more event of the step burned, in the order they went. */
export const burntBy = (e: GameEvent, before: readonly number[]): readonly number[] =>
  e.e === "cardMoved" && e.to === "exhausted" && (e.from === "unseen" || e.from === "window") ? [...before, e.card as number] : before;

const DESK = { w: 126, h: 178 }, PHONE = { w: 76, h: 100 };

/** They stand on `y`, from `x` on. */
export function Burnt({ uids, o, x, y, small = false }: { readonly uids: readonly number[]; readonly o: Observation; readonly x: number; readonly y: number; readonly small?: boolean }) {
  const { w, h } = small ? PHONE : DESK, pile = encounterOf(o)?.exhausted ?? [];
  return uids.map((uid, i) => {
    const found = [...pile, ...o.run.deck].find((c) => (c.uid as number) === uid);
    if (found === undefined) return null;
    const card: HandCard = { ...(found as unknown as CardFaceView), uid, playable: false, waits: false };
    return (
      <div key={uid} data-region="burnt" aria-label={`${card.name} burned.`} role="img" className="burnt" style={{ position: "absolute", left: x + i * (w + (small ? 4 : 10)), top: y - h, width: w, height: h, zIndex: "var(--z-live)", pointerEvents: "none" }}>
        {small ? <><Card face={restFace(card)} w={w} h={h} zone="burnt" kindWord={false} spine /><Rest card={card} width={w} live /></> : <Card face={plainFace(faceOf(card))} w={w} h={h} zone="burnt" />}
      </div>
    );
  });
}
