// The shell's NAMES setting on a phone (Settings "NAMES": each glyph's name printed under it). A chip that takes no press
// of its own on a phone (the marks over the course's blocks, what stands on a block, the seam's chip, a foe's line of
// statuses and marks) prints no name there: the thing that holds it lists it by name, a tap away (a block's list, a
// figure's column: phone/hand.tsx `Listed`), as the phone's plates already do (phone/fight.tsx `plateH`). A name under
// each made such a chip a tap tall in a block a tap tall, and the row it stood in ran into what stood under it.
//
// Regression (delve-merge verify-r3, 2026-12-21, blocking; the coordinator's delve-wiki brief, Build item 0, C1 and C2):
// with Names on, at 750 by 340, 800 by 360 and 844 by 390 in both browsers, a wall's forecast ("→10", what the Work as
// laid leaves of it) wrapped under its health a tap lower and lay under the hand's tabs; and a foe's line, a name's line
// taller a row, reached over the highest its intent may stand, so the intent was drawn over the line's top row ("Snaps
// 6" read "Snaps" under the intent's Hit). Without the names each row stands as it does with Names off.

import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { TAP } from "./rect.tsx";

/** The attribute that marks a holder of quiet chips on a phone with Names on (`useQuietNames`). */
export const QUIET_NAMES = "data-quiet-names";

/** The attribute on a holder of chips that take no press on a phone (`phone`), with Names on: none otherwise. */
export function useQuietNames(phone: boolean): Readonly<Record<string, string>> {
  const labels = useSnap().shell.settings.labels;
  return phone && labels ? { [QUIET_NAMES]: "" } : {};
}

/**
 * On a phone, inside a holder of quiet chips: no name under a chip (the shell's ChipFace `[data-label-of]`, a mark's
 * own), and no press room over and under it (PlateParts.tsx `chipRoom`: a tap's height, which Names off draws into its
 * neighbours' room with negative margins): the chip stands as high as it is drawn and as wide as with Names off.
 */
export const PHONE_QUIET_CSS = `[data-form="phone"] [${QUIET_NAMES}] [data-label-of] { display: none !important; } [data-form="phone"] [${QUIET_NAMES}] [role="img"] { min-height: auto !important; margin-top: 0 !important; margin-bottom: 0 !important; }`;

/** Whether Names prints a quiet chip's name in this form: on the desk, as the setting says; on a phone, never. */
export const namesPrinted = (labels: boolean, phone: boolean): boolean => labels && !phone;

/** The attribute on a foe's intent over its line on a phone that prints no name with Names on (`PHONE_HEAD_QUIET_CSS`). */
export const HEAD_QUIET = "data-head-quiet";

/**
 * A foe's intent with no name on a phone, Names on: drawn as with Names off, its chips a tap's press round their ink
 * (PlateParts.tsx `chipRoom`: an intent's chip is 26 px high at its scale, the unread stamp 28), so it stops where the
 * intent does with Names off (phone/fight.tsx `headFootLeast(false)`).
 */
export const PHONE_HEAD_QUIET_CSS = `[data-form="phone"] [${HEAD_QUIET}] [data-label-of] { display: none !important; } [data-form="phone"] [${HEAD_QUIET}] [data-intent-of] > [role="img"] { margin-top: ${-(TAP - 26) / 2}px !important; margin-bottom: ${-(TAP - 26) / 2}px !important; } [data-form="phone"] [${HEAD_QUIET}] [data-intent-of] > [data-intent-unread] { margin-top: ${-(TAP - 28) / 2}px !important; margin-bottom: ${-(TAP - 28) / 2}px !important; }`;

/**
 * Whether a foe's intent over its line prints its name on a phone with Names on. Named it is a tap tall to its foot
 * (phone/fight.tsx `INTENT_NAMED_H`), so under the page's top it stops lower than without a name (`headFootLeast`), and
 * where the line's rows reach it there it is drawn over the top row. It prints its name only where the line's chips,
 * each in a row of its own, `gap` apart and `over` clear of it, never reach that stop: `room` from the line's foot. Its
 * name is in its figure's column then, a tap away.
 */
export const headNamed = (labels: boolean, chips: number, rowH: number, gap: number, over: number, room: number): boolean =>
  labels && chips * rowH + Math.max(0, chips - 1) * gap + over <= room;
