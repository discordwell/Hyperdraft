// A card of his hand that the next one lies over: a snapshot with its name, its picture and its noise in the part left in
// sight, and nothing else, none of it cut (asked for so, 2026-12-23). What it does is on the card pointed at, which comes
// up whole.

import type { CSSProperties, PointerEvent } from "react";
import { useSyncExternalStore } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { Card, SignUntil, useCardPicture } from "./pictured.tsx";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { RowName } from "./plus.tsx";
import { nameIn, nameSize } from "./reads.ts";
import { ZONE } from "./shape.tsx";
import { Loud, hornOf, noiseInOf, withoutLoud } from "./skin.tsx";
import { liesIn } from "./skin/pictures.ts";

/** The white round the picture: at its left and its foot, and between the name and it. */
const EDGE = 5;
/** What stays white between the name's end and the next card. */
const CLEAR = 4;
/** The name at its largest, how high its line is, and where it begins. */
const NAME_MOST = 18, LINE = 1.2, NAME_TOP = 6;

/** Whether a card is in flight on the effects overlay (the shell hides the card in its place while its copy flies). */
export function useFlyingCard(uid: number): boolean {
  const fx = useStore().fx;
  const flying = () => fx.flying(uid);
  return useSyncExternalStore(fx.subscribe, flying, flying);
}

/**
 * A Loud chip drawn beside its card hides with it while the card flies. Regression (round 1's first-timer, 2026-12-12):
 * as the turn's cards went to the discard pile, their Loud chips hung in the empty hand band and read as cards to play.
 */
export const chipWhileFlying = (flying: boolean): CSSProperties => (flying ? { visibility: "hidden" } : {});

/** The covered card: `inSight` of its width is seen. The picture goes on under the next card, so the strip shows no edge as the row moves. */
export function StripCard(props: { readonly face: CardFace; readonly inSight: number; readonly w: number; readonly h: number; readonly playable: boolean; readonly selected: boolean; readonly says: Says | null; readonly onPointerDown?: ((e: PointerEvent<HTMLDivElement>) => void) | undefined }) {
  const { face, inSight, w, h } = props;
  const horn = hornOf(face);
  const away = chipWhileFlying(useFlyingCard(face.uid));
  const picture = useCardPicture(face.id ?? null);
  // All names of a row are of one size on one line, so all its pictures begin at one height.
  const room = inSight - EDGE - CLEAR, size = nameSize(room, NAME_MOST * useTextFactor()), tall = Math.ceil(size * LINE), top = NAME_TOP + tall + 2;
  const name = titleOf(face);
  const window = { w: w - 2 * EDGE, h: h - top - EDGE };
  return (
    <span data-strip="" style={{ position: "relative", display: "block", width: w, height: h }}>
      <Card face={withoutLoud({ ...face, text: "" })} w={w} h={h} zone={ZONE.hand} playable={props.playable} tips read spine selected={props.selected} says={props.says} onPointerDown={props.onPointerDown} />
      <span aria-hidden="true" style={{ position: "absolute", inset: 3, borderRadius: 2, background: "var(--card, var(--paper))", color: "var(--on-card, var(--ink))", pointerEvents: "none", ...away }} />
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, color: "var(--on-card, var(--ink))", pointerEvents: "none", ...away }}>
        <span className="display" data-strip-name={name} style={{ position: "absolute", left: EDGE, top: NAME_TOP, width: room, height: tall, display: "flex", justifyContent: "center", alignItems: "center", fontSize: size, lineHeight: LINE, whiteSpace: "nowrap" }}>
          <RowName set={nameIn(name, room, size)} />
        </span>
        <span data-strip-picture="" style={{ position: "absolute", left: EDGE, top, width: window.w, height: window.h, overflow: "hidden", borderRadius: 2, background: "var(--chip)", display: "grid", placeItems: picture === null ? "center start" : undefined }}>
          {picture !== null ? <Art artKey={picture} w={window.w} h={window.h} style={{ objectPosition: liesIn(picture, window.w, window.h, inSight - EDGE - 2) }} /> : face.glyph !== null && <span style={{ width: inSight - EDGE - CLEAR, display: "grid", placeItems: "center" }}><Glyph name={face.glyph} size={Math.min(52, inSight - 24)} /></span>}
          <SignUntil card={face.id ?? null} glyph={face.glyph} w={inSight - EDGE - CLEAR} h={window.h} />
        </span>
        {horn !== null && (
          <span style={{ position: "absolute", left: EDGE + 5, bottom: EDGE + 5, pointerEvents: "auto" }}>
            <Loud horn={horn} was={face.was} noiseIn={noiseInOf(face)} edged />
          </span>
        )}
      </span>
    </span>
  );
}
