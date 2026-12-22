// How each class of figure moves and takes a blow. Apart from the director, which plays it, so that a game's page lays its
// fight out by it without loading the director before the title (test/first-script.test.ts).

import type { Weight } from "../game.ts";

const DEG = Math.PI / 180;

/**
 * How each class moves and takes a blow, in px at 1440 wide, radians and ms: its blow's reach as a share of the director's `REACH`,
 * the knock and lean it takes, its shake in the hit pause, how long its hit pose holds after the pause and how long it
 * takes to recover, the knock a blocked hit gives it, its walk's bob, the height its contact point stands at, and the
 * stage punch its blows give.
 */
export const CLASS: Readonly<
  Record<
    Weight,
    {
      readonly reach: number;
      readonly knock: number;
      readonly lean: number;
      readonly shake: number;
      readonly every: number;
      readonly hold: number;
      readonly recover: number;
      readonly blocked: number;
      readonly bob: { readonly period: number; readonly amp: number; readonly lean: number; readonly squash: number };
      readonly high: number;
      readonly punch: number;
    }
  >
> = {
  small: { reach: 0.75, knock: 44, lean: 0, shake: 3, every: 30, hold: 140, recover: 240, blocked: 12, bob: { period: 70, amp: 3, lean: 0, squash: 0 }, high: 0.5, punch: 0 },
  medium: { reach: 1, knock: 34, lean: 6 * DEG, shake: 5, every: 30, hold: 180, recover: 340, blocked: 10, bob: { period: 260, amp: 5, lean: 2 * DEG, squash: 0 }, high: 0.62, punch: 0 },
  heavy: { reach: 1.2, knock: 18, lean: 4 * DEG, shake: 4, every: 40, hold: 200, recover: 400, blocked: 6, bob: { period: 360, amp: 4, lean: 1 * DEG, squash: 0.015 }, high: 0.7, punch: 8 },
  boss: { reach: 1.3, knock: 14, lean: 3 * DEG, shake: 4, every: 40, hold: 220, recover: 420, blocked: 5, bob: { period: 420, amp: 3, lean: 1 * DEG, squash: 0.01 }, high: 0.75, punch: 10 },
};
