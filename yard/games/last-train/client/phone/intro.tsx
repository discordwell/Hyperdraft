// The run's introduction on a phone (the YARD kit, last-train-phone mend r2, 2026-12-20): the shell draws it over the
// whole box (packages/shell/src/app/Intro.tsx `PhoneScreen`), and the game's run bar stands over it (chart.tsx
// `BAR_LAYER`, LN294: the money on screen at every point of a run), so the bar covered its top: the first line of the
// second screen at 750 by 340, two at 712 by 300, and the picture's top. The shell gives a game no way to draw its own
// introduction, so on a phone the bar brings a rule that stands the shell's introduction under it, in the parts
// phone/pages.tsx `phoneIntroLayout` gives it: its picture, its lines (centred, from their first where they spill, so a
// finger scrolls to every word) and SKIP and CONTINUE's row as the shell draws them. A shell ask is in the unit's result.

import { introLine, introScreens } from "../../../../packages/shell/src/game.ts";
import { useDesignBox } from "../../../../packages/shell/src/app/box.ts";
import { INTRO } from "../intro.ts";
import type { PhoneIntroLayout } from "./pages.tsx";
import { PHONE_INTRO, phoneIntroLayout } from "./pages.tsx";

/** Every screen's lines of the run's introduction, as the shell draws them. */
export const INTRO_LINES = introScreens(INTRO).map((s) => s.lines.map(introLine));

/** The shell's introduction on a phone, and its picture: the page contract's regions (no quotes, which markup escapes). */
const ON_PHONE = "[data-region=app][data-form=phone] [data-region=intro][data-intro-screen]";
const PICTURE = `${ON_PHONE} [data-region=intro-picture]`;
/** Its lines' column: the box beside the picture. */
const LINES = `${PICTURE} + div`;

/** The rule that stands the shell's introduction in `l`'s parts. */
export function introRule(l: PhoneIntroLayout): string {
  return [
    `${ON_PHONE} { padding-top: ${l.room.y + PHONE_INTRO.pad}px !important; }`,
    // As tall as its painting is for that width (the shell gives each its own shape), so none of it is cut.
    `${PICTURE} { width: ${l.picture.w}px !important; height: auto !important; max-height: ${l.picture.h}px; }`,
    `${LINES} { justify-content: flex-start !important; --fs-md: ${l.px}px; --fs-sm: ${l.namePx}px; }`,
    `${LINES} > :first-child { margin-top: auto; }`,
    `${LINES} > :last-child { margin-bottom: auto; }`,
  ].join("\n");
}

/** On a phone, beside the run bar: the rule that stands the run's introduction under it (none on the desk). */
export function PhoneIntroRoom() {
  const box = useDesignBox();
  if (box?.form !== "phone") return null;
  return <style data-intro-room="">{introRule(phoneIntroLayout(box.size, INTRO_LINES))}</style>;
}
