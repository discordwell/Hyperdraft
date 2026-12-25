// What a thing of the game does as the pointer comes to it (2026-12-23, as asked: "pointed at, a foe's edge catches light,
// one block wide, the act's light, with a soft tick, a little lower for a big one; the stops on the map answer the same way;
// a block of her row too"). A foe's edge is the stage's (skin/pointed.ts), a stop's, a block's and the hollow's are this
// sheet's, and the tick is the audio's (audio/cues.ts `touchSound`), by the names given here.

import type { CSSProperties } from "react";
import type { EnemyId } from "../../../packages/core/src/index.ts";
import type { Drawn } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import type { Place } from "../mechanics/types.ts";
import type { BlockLook } from "./shape.tsx";
import { LIGHT } from "./skin.tsx";
import { type DenLook, denDepth } from "./skin/den.ts";
import { rimOf } from "./skin/paint.ts";
import { courseStone } from "./skin/rooms.ts";

const BIG: ReadonlySet<string> = new Set(["elite", "boss"]);
/** The name a foe answers by (the shell's `data-touched`): `name` tells it from another of its kind, and a big one ticks lower. */
export const foeTouched = (enemy: string, name: string): string => `${BIG.has(game.content.enemies[enemy as EnemyId]?.role ?? "") ? "big" : "foe"}:${name}`;

/** The light of `place`, for the edges under it. */
export const edgeOf = (place: Place): CSSProperties => ({ ["--edge" as never]: LIGHT[place] });

/** The light on the edge of a block of her row, and on the one asleep in his hollow, each as its own drawing has it (art.tsx). */
export const blockEdge = (b: BlockLook): Drawn => size => rimOf(courseStone(b), LIGHT[b.place]).svg(size, "xMidYMax meet");
export const headEdge = (d: DenLook): Drawn => size => rimOf(denDepth(d, "head"), LIGHT[d.place]).svg(size, "xMinYMax meet");

export const ANSWERS_CSS = `
[data-catches] { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
[data-stop][data-selected]:not(:focus-visible) { outline: none; }
@media (hover: hover) {
  :hover > [data-catches] { opacity: 1; }
  [data-place-spot]:not(:disabled):hover:not(:focus-visible) { outline: none; }
  [data-stop]:is(button):not(:disabled):hover:not(:focus-visible) { outline: none; filter: drop-shadow(-2px -2px 0 var(--edge)) !important; }
  [data-way]:is(button):not(:disabled):hover, [data-place-spot]:not(:disabled):hover [data-signs] { filter: drop-shadow(-2px -2px 0 var(--edge)); }
}
:is([data-place-spot]:not(:disabled):focus-visible, [data-taken-up] [data-place-spot]) [data-signs] { filter: drop-shadow(-2px -2px 0 var(--edge)); }
[data-place-spot]:not(:disabled):active [data-signs] { translate: 0 4px; }
`;
