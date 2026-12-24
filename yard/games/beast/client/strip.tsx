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
import { game } from "../content/index.ts";
import { longestOf, nameIn } from "./names.ts";
import { Card, useCardPicture } from "./pictured.tsx";
import { ZONE } from "./shape.tsx";
import { Loud, loudOf, withoutLoud } from "./skin.tsx";
import { liesIn } from "./skin/pictures.ts";

/** The white round the picture: at its left and its foot, and between the name and it. */
const EDGE = 5;
/** What stays white between the name's end and the next card. */
const CLEAR = 4;
/** The name's sizes, largest first; the least it stands at on one line, and the one down to which its letters keep their room on more; how high a line of it is. */
const NAME_PX = [18, 17.5, 17, 16.5, 16, 15.5, 15, 14.5, 14, 13.5, 13, 12.5, 12, 11, 10, 9] as const, NAME_ONE = 12, NAME_GOOD = 14;
const LINE = 1.08, NAME_TOP = 6;
/** The longest name a card can have, made better. */
const LONGEST = longestOf(Object.values(game.content.cards).map((c) => `${c.name}+`));
/** On every strip of a row a name has one height, so that the pictures begin at one height too: a line's where every name of the game stands on one, and in a fuller hand two lines' or three. */
const nameTall = (room: number): number => (room >= NAME_ONE * LONGEST ? 20 : room >= 91 ? 35 : 52);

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
  const loud = loudOf(face);
  const away = chipWhileFlying(useFlyingCard(face.uid));
  const picture = useCardPicture(face.id ?? null);
  const room = inSight - EDGE - CLEAR, tall = nameTall(room), top = NAME_TOP + tall + 3;
  const name = `${face.title}${face.upgraded === true ? "+" : ""}`;
  const set = nameIn(name, room, (px) => Math.floor((tall + 4) / (px * LINE)), NAME_PX, NAME_GOOD, NAME_ONE);
  const window = { w: w - 2 * EDGE, h: h - top - EDGE };
  return (
    <span data-strip="" style={{ position: "relative", display: "block", width: w, height: h }}>
      <Card face={withoutLoud({ ...face, text: "" })} w={w} h={h} zone={ZONE.hand} playable={props.playable} tips read spine selected={props.selected} says={props.says} onPointerDown={props.onPointerDown} />
      <span aria-hidden="true" style={{ position: "absolute", inset: 3, borderRadius: 2, background: "var(--card, var(--paper))", color: "var(--on-card, var(--ink))", pointerEvents: "none", ...away }} />
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, color: "var(--on-card, var(--ink))", pointerEvents: "none", ...away }}>
        <span className="display" data-strip-name={name} style={{ position: "absolute", left: EDGE, top: NAME_TOP, width: room, height: tall, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontSize: set.px, lineHeight: LINE, letterSpacing: `${set.track}em`, whiteSpace: "nowrap" }}>
          {set.lines.map((line, i) => <span key={i}>{line}</span>)}
        </span>
        <span data-strip-picture="" style={{ position: "absolute", left: EDGE, top, width: window.w, height: window.h, overflow: "hidden", borderRadius: 2, background: "var(--chip)", display: "grid", placeItems: picture === null ? "center start" : undefined }}>
          {picture !== null ? <Art artKey={picture} w={window.w} h={window.h} style={{ objectPosition: liesIn(picture, window.w, window.h, inSight - EDGE - 2) }} /> : face.glyph !== null && <span style={{ width: inSight - EDGE - CLEAR, display: "grid", placeItems: "center" }}><Glyph name={face.glyph} size={Math.min(52, inSight - 24)} /></span>}
        </span>
        {loud !== null && (
          <span style={{ position: "absolute", left: EDGE + 5, bottom: EDGE + 5, pointerEvents: "auto" }}>
            <Loud n={loud} was={face.was} edged />
          </span>
        )}
      </span>
    </span>
  );
}
