// A great letter, as a book of about 1280 begins a chapter with one: its body swells and is drawn with the brush, a vine of
// bare vellum runs in it, and there is room in it for somebody to stand.

import type { ReactNode } from "react";
import { INK } from "../inks.ts";
import type { FieldOf } from "./Field.tsx";
import { MANNER } from "./manner.ts";

export type Great = "U" | "D";
const { initial, fillet } = MANNER.book;

/** Its body in a square of 400 by 600, the vine in it, and the leaves the vine ends in. */
const LETTERS: Readonly<Record<Great, { readonly body: string; readonly vine: string; readonly leaves: readonly (readonly [x: number, y: number, turn: number])[] }>> = {
  U: {
    body: "M22 34C48 22 86 20 122 32C112 44 104 58 102 84C96 176 90 300 104 404C112 462 146 500 196 500C250 500 286 470 292 410C300 300 296 160 290 84C288 58 282 46 268 34C302 18 344 18 380 34C368 48 364 62 366 90C374 220 374 360 366 470C364 508 374 530 398 540C372 566 326 570 304 536C276 562 230 576 180 574C92 570 40 520 26 424C8 300 14 180 30 84C32 60 32 46 22 34Z",
    vine: "M66 60C52 180 44 300 62 420C74 500 122 538 188 538C250 538 306 510 322 450M330 60C336 180 338 320 330 440C326 480 330 510 346 528M47 250C62 236 76 238 80 252M50 330C66 318 78 322 84 336M330 200C318 188 308 190 304 202M334 290C320 280 310 282 306 294M150 532C152 516 164 510 176 514",
    leaves: [[80, 252, 60], [84, 336, 60], [304, 202, -60], [306, 294, -60], [176, 514, 120]],
  },
  D: {
    body: "M14 34C44 20 90 24 130 22C262 14 372 92 384 268C396 452 284 566 142 574C100 578 50 574 14 562C34 548 42 532 42 504V94C42 66 34 48 14 34ZM112 86V506C112 512 116 514 124 514C222 508 306 432 300 284C294 150 214 82 124 80C116 80 112 80 112 86Z",
    vine: "M76 66V530M84 50C214 34 334 110 344 270C352 420 260 530 100 546M76 190C64 182 54 186 54 198M76 300C90 292 98 296 98 308M76 410C64 402 54 406 54 418M335 210C322 206 314 212 316 224M342 320C328 318 320 326 324 338M296 440C284 432 274 438 274 450",
    leaves: [[54, 198, 150], [98, 308, -40], [54, 418, 150], [316, 224, 40], [324, 338, 60], [274, 450, 90]],
  },
};
const LEAF = "M0 0C-5 2 -9 8 -5 13C-2 15 0 13 0 10C0 13 2 15 5 13C9 8 5 2 0 0Z";
/** What an act paints its letters with: the body, and what is behind the vine. */
const BODY: Readonly<Record<FieldOf, string>> = { gold: initial.skill, blue: initial.attack, dark: initial.skill };

/** One, `w` by `h` px, for a page of the act that has `of` for its field. */
export function GreatLetter(props: { readonly letter: Great; readonly of: FieldOf; readonly w: number; readonly h: number }): ReactNode {
  const { body, vine, leaves } = LETTERS[props.letter];
  return (
    <svg aria-hidden="true" width={props.w} height={props.h} viewBox="0 0 400 600" preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }} strokeLinejoin="round" strokeLinecap="round">
      <path d={body} fillRule="evenodd" fill={BODY[props.of]} stroke={INK.iron} strokeWidth={15} />
      <path d={body} fillRule="evenodd" fill={BODY[props.of]} stroke={fillet.gold} strokeWidth={8.5} />
      <path d={body} fillRule="evenodd" fill={BODY[props.of]} stroke={INK.iron} strokeWidth={2.2} />
      <path d={vine} fill="none" stroke={INK.flake} strokeWidth={3.4} />
      {leaves.map(([x, y, turn]) => <path key={`${x} ${y}`} d={LEAF} transform={`translate(${x} ${y}) rotate(${turn}) scale(1.5)`} fill={INK.flake} />)}
    </svg>
  );
}
