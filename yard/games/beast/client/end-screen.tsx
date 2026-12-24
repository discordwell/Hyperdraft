// The page of what a won fight pays, as the end screen of his video (2026-12-23, as asked): the picture he won in stands
// still behind it, his thumb up and a little darker, and over it what the fight earned and stills of what could come next,
// with SKIP at the lower right. No headline. views.tsx and phone/views.tsx lay it out; room-behind.tsx stands the picture.

import type { CSSProperties } from "react";
import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { LOUD_FS } from "./letters.ts";
import type { Model } from "./shape.tsx";
import { HERO } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import { sceneOf } from "./table.tsx";

/** How much of the picture is left behind it. */
export const FROZEN = 0.62;

/** A still's frame round its card: its edge, the bar along its foot, and the room to the next; on a phone its edge alone, inside the room between two cards. */
export const STILL = { edge: 7, bar: 4, gap: 14 } as const;
const PHONE_EDGE = 3;

/** What stands on the picture has a ground of its own, so it reads over whatever is behind it. */
export const ON_PICTURE: CSSProperties = { background: "rgb(4 8 14 / 0.78)", color: PALETTE.paper, borderRadius: 8 };

/** The frame itself. */
const FRAME: CSSProperties = { background: "#04080e", borderRadius: 10, boxShadow: "0 0 0 1.5px rgb(255 255 255 / 0.28), 0 14px 28px rgb(0 0 0 / 0.55)" };

/** What a still's button wears (`ActionButton`), and the name its look goes by. */
export const STILL_BUTTON: CSSProperties = { ...FRAME, padding: `${STILL.edge}px ${STILL.edge}px ${STILL.edge - 2}px`, gap: STILL.edge - 2 };
export const STILL_ATTRS = { "data-next-still": "" } as const;

const PLAYS_MS = 2600;
/**
 * Pointed at, a still stands forward and plays: its picture moves, and the bar along its foot runs. `still`: things are
 * not moved for this player, and it only stands out.
 */
export function StillLook(props: { readonly moves: boolean }) {
  const on = "[data-next-still]:is(:hover, :focus-visible)";
  const moves = `[data-next-still] { transition: transform 140ms ease-out, filter 140ms ease-out; } [data-taking] [data-next-still] { transition: none; }
${on} { transform: translateY(-8px) scale(1.04); }
${on} [data-next-still-bar] > span { width: 100%; transition: width ${PLAYS_MS}ms linear; }
${on} .card-window > * { animation: beast-still-plays ${PLAYS_MS}ms ease-in-out infinite alternate; }
@keyframes beast-still-plays { from { scale: 1; } to { scale: 1.14; translate: 2% -2%; } }`;
  return <style>{`[data-next-still] { filter: brightness(0.94); } ${on} { filter: none; z-index: 4; box-shadow: 0 0 0 3px ${PALETTE.paper}, 0 22px 40px rgb(0 0 0 / 0.7) !important; }\n${props.moves ? moves : ""}`}</style>;
}

/** The bar along a still's foot, as a video's: how far it has played. */
export function StillBar(props: { readonly h: number }) {
  return (
    <span data-next-still-bar="" aria-hidden="true" style={{ display: "block", alignSelf: "stretch", height: props.h, borderRadius: props.h, overflow: "hidden", background: "rgb(255 255 255 / 0.26)" }}>
      <span style={{ display: "block", width: 0, height: "100%", background: PALETTE.pink }} />
    </span>
  );
}

/** The frame round a card on a phone, whose card is a button of its own. */
export const phoneFrame: CSSProperties = { ...FRAME, borderRadius: 6, position: "absolute", inset: -PHONE_EDGE };

/** The way on, as every video has it: its word, an arrow and a bar. */
export function NextMark(props: { readonly size: number }) {
  return (
    <svg aria-hidden="true" width={props.size} height={props.size} viewBox="0 0 24 24" style={{ flex: "none", display: "block" }}>
      <path d="M4 3.5 L16.5 12 L4 20.5 Z M18 3.5 h3 v17 h-3 Z" fill="currentColor" />
    </svg>
  );
}
export const NEXT_BUTTON: CSSProperties = { ...ON_PICTURE, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 12, minHeight: 52, padding: "0 18px 0 24px", border: "1.5px solid rgb(255 255 255 / 0.5)", fontSize: LOUD_FS.lg };
export const NEXT_PHONE: CSSProperties = { ...ON_PICTURE, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, border: "1.5px solid rgb(255 255 255 / 0.5)", flex: 1 };

/** How far his picture takes the window up from its left edge, in its px: past his thumb. 0 with no fight behind the page. */
export function besideHim(won: Model | null, box: DesignBox, window: Rect): number {
  const scene = won === null ? null : sceneOf(won, box);
  const him = scene?.figures.find((f) => f.id === HERO);
  return scene === null || him === undefined ? 0 : Math.max(0, Math.round(scene.rect.x + him.feet.x + 0.62 * him.height - window.x));
}
