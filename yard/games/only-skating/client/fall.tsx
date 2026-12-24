// A boss's fall as a page of the story, before the pages of what he leaves: his picture as large as every picture of the
// story, and that he is down. The step that won his fight brings it (slice.tsx), and over.tsx draws it as it does a seam.
// Regression (played by somebody new on a phone, 2026-12-24): the end of the first act was a picture of 60 by 35 points
// beside "The Town Clock is down", its lower edge under the first card.

import type { ReactNode } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { looksLike } from "../content/keys.ts";
import { cutOut } from "./art.tsx";
import type { Beaten, SeamPicture } from "./shape.tsx";

/** The bosses painted with all that is round them as they lie (`felled.<foe>`), so wide for their height; any other is painted alone, or not at all. */
export const PRINTS: ReadonlySet<string> = new Set(["town_clock", "pay_wagon", "giant"]);
const PRINT_WIDE = 3 / 2;

/** That a boss is down, as the page says it: "The Town Clock is down". */
export const isDown = (boss: Pick<Beaten, "name" | "both">): string => `${boss.name.charAt(0).toUpperCase()}${boss.name.slice(1)} ${boss.both === true ? "are" : "is"} down`;

const FELLED = "felled/";
/** The page of his fall: him by the figure he is, whichever way he fought. */
export const fallOf = (boss: Beaten): SeamPicture => ({ picture: `${FELLED}${looksLike(boss.enemy)}`, lines: [{ by: null, text: `${isDown(boss)}.` }] });
/** Whose fall a picture of the story is, or null. */
export const whoFell = (p: Pick<ScenePicture, "picture">): string | null => (p.picture?.startsWith(FELLED) === true ? p.picture.slice(FELLED.length) : null);

/** A page of the story as it is drawn: a boss's print whole in its own shape, one painted alone on the ground of his place (`plate`); any other as it is. */
export function drawnAs(p: ScenePicture, plate: string): ScenePicture & { readonly wide?: number } {
  const who = whoFell(p);
  return who === null ? p : PRINTS.has(who) ? { ...p, wide: PRINT_WIDE } : { ...p, picture: plate, front: <LiesThere who={who} /> };
}

/** On the ground of his place: him painted as he lies, or knocked off his feet as he is cut out for the map. */
function LiesThere(props: { readonly who: string }): ReactNode {
  const { picture } = useStore().game.art, painted = picture(`${FELLED}${props.who}`), url = painted ?? picture(cutOut(props.who));
  if (url === null) return null;
  return (
    <span aria-hidden="true" data-felled={props.who} style={{ position: "absolute", left: "14%", right: "14%", top: "26%", bottom: "5%", pointerEvents: "none" }}>
      <span style={{ position: "absolute", left: "10%", right: "10%", bottom: "-3%", height: "13%", background: "radial-gradient(closest-side, rgba(0,0,0,.72), transparent)" }} />
      <img src={url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", ...(painted === null ? { rotate: "172deg", objectPosition: "50% 0" } : { objectPosition: "50% 100%" }) }} />
    </span>
  );
}
