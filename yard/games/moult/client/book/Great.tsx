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
    body: "M6 30C34 18 74 18 108 30C98 42 92 56 90 80C82 180 80 300 92 396C100 460 138 492 200 492C262 492 298 462 306 400C314 300 312 170 304 80C302 56 296 42 286 30C322 16 360 16 396 30C384 44 380 58 382 84C390 220 390 360 382 468C380 506 386 524 402 536C376 560 334 562 314 530C284 558 240 572 188 570C92 566 36 520 22 424C6 300 8 180 14 84C16 58 14 44 6 30Z",
    vine: "M52 60C42 180 40 300 52 414C64 490 114 530 190 532C256 532 312 508 338 446M344 60C350 180 350 320 344 440C340 484 346 508 360 522M43 216C54 204 66 206 68 218M45 320C56 308 68 312 70 324M348 170C338 160 328 162 326 174M349 280C338 270 328 272 326 284M160 530C162 514 174 510 184 516",
    leaves: [[68, 218, 40], [70, 324, 40], [326, 174, -40], [326, 284, -40], [184, 516, 110]],
  },
  D: {
    body: "M4 30C36 16 84 22 126 18C264 10 380 88 392 266C402 456 288 574 140 582C96 586 44 582 4 568C24 554 32 538 32 508V92C32 64 24 46 4 30ZM98 80V514C98 522 104 524 114 524C228 514 322 438 316 284C310 146 226 76 114 74C104 74 98 74 98 80Z",
    vine: "M64 62V538M72 46C216 30 342 104 354 268C362 430 264 540 92 554M64 180C52 172 44 176 44 188M64 290C78 282 86 286 86 298M64 400C52 392 44 396 44 408M345 214C332 210 324 216 326 228M352 324C338 322 330 330 334 342M306 446C294 438 284 444 284 456",
    leaves: [[44, 188, 150], [86, 298, -40], [44, 408, 150], [326, 228, 40], [334, 342, 60], [284, 456, 90]],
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
