// SCP-173 on the page (2026-12-25, the owner's rule; mechanics/cage/foes/scp_173.ts): the eye over it with how many cards it
// still lets pass, its fist in the eye's place once the next card would move it, and where it stands as it has moved.

import type { Intent } from "../../../packages/shell/src/game.ts";
import { letsOf } from "../mechanics/cage/foes/scp_173.ts";
import { letsSay } from "../mechanics/cage/foes/words.ts";
import type { CageThing, CageTold, PlayPreview, ThingAfter } from "./shape.tsx";
import { thingFigure } from "./shape.tsx";

/** Its count and what it hits for, while it is loose and may move; null for it at any other time, and for any other thing. */
const countOf = (x: Pick<CageThing, "foe" | "inCage"> | null): { readonly lets: number; readonly snaps: number } | null =>
  x === null || x.inCage || x.foe?.lets === undefined || x.foe.snaps === undefined ? null : { lets: x.foe.lets, snaps: x.foe.snaps };

/** The sign over it: as it stands, or as the card held leaves it (`after`). The card that moves it leaves the fist there. */
export function withEye(i: Intent | null, x: Pick<CageThing, "uid" | "name" | "foe" | "inCage"> | null, after: ThingAfter | null, preview: Pick<PlayPreview, "strikes"> | null): Intent | null {
  const now = countOf(x), blow = preview?.strikes;
  if (now === null) return i;
  const { lets, snaps } = blow !== undefined && blow.by === x!.uid ? { lets: 0, snaps: blow.n } : after === null ? now : { lets: after.lets ?? 0, snaps: after.snaps };
  // Broken by the card held, or with a prize in its hands, it moves at none.
  if (snaps === undefined) return i;
  const chip = lets > 0 ? { glyph: "lets", n: lets, times: 1, tip: letsSay(lets) } : { glyph: "hit", n: snaps, times: 1, tip: `${letsSay(0)} It hits you for ${snaps}.` };
  return { unread: false, chips: [...(i?.chips ?? []), chip] };
}

/** Whether his eyes are on it: the last card he played was aimed at it, or the card held is (`after`), `played` of this turn's. */
export const watches = (x: Pick<CageThing, "foe" | "inCage">, after: Pick<ThingAfter, "lets"> | undefined, played: number): boolean =>
  countOf(x) !== null && (after === undefined ? played > 0 && x.foe!.lets === letsOf(x.foe!) : after.lets === letsOf(x.foe!));

/** Whether the card held keeps it where it stands, whatever he plays next: the others of the hand then wear no fist. */
export const staysFor = (cage: { readonly things: readonly CageThing[] } | null, preview: Pick<PlayPreview, "things" | "strikes"> | null): boolean =>
  preview !== null && preview.strikes === undefined && cage?.things.some((x) => countOf(x) !== null && (preview.things[String(x.uid)]?.lets ?? letsOf(x.foe!)) > 0) === true;

/** Whether it is moving, or has just moved: its sign is gone until the page has settled. */
export const snapsNow = (x: Pick<CageThing, "uid" | "foe" | "inCage"> | null, told: CageTold | null | undefined): boolean => x !== null && countOf(x) !== null && told?.snaps === true;
/** How far a thing that comes nearer goes with each step, in its own heights, and how many of them the room has. */
const STEP = 0.15, STEPS = 3;
/** How much nearer to him it stands than its place in the row, in its own heights: a step for each time it has moved, the one it has just made too, which no view holds until the page has settled. */
export const neared = (x: Pick<CageThing, "uid" | "foe"> | null, told: CageTold | null | undefined): number =>
  x === null ? 0 : STEP * Math.min(STEPS, (x.foe?.steps ?? 0) + Number(told?.snaps === true && told.blowOver === true && told.struck?.includes(thingFigure(x.uid)) === true));
