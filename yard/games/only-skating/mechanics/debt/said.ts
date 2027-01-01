// What the dark gods say when a debt is gone, sprayed over the whole sky (client/let-off.tsx) and written in the log. Small
// letters, one breath. The owner, 31 December 2026: "some lines besides 'consequences are for other people?' when you send one
// of the dark gods off". His own stays the first of every run, to the letter (LN264, 2026-12-13); after it each god answers in
// his own temper, and hardly a line comes twice in a run.

import type { DebtState, Kind } from "../types.ts";

/** 2026-12-13, LN264: the owner's line, built first as given, to the letter (bible `gods/let-off`). */
export const OWNER_LINE = "yeah, consequences are for other people.";

/** Any of the four may say these. */
const ANY = ["keep your soul. we've got loads.", "okay, don't tell the others.", "huh. that's never worked before.", "ugh, fine. that was sick.", "nah, you're good. go skate.", "yeah, alright. we saw nothing."] as const;
/** And these are one god's own: the Carver's, the Scab's, the Kick's and the Catch's. */
const OWN: Readonly<Record<Kind, readonly string[]>> = {
  spin: ["good hit. go away.", "ow. nice.", "no notes.", "i felt that. been ages.", "okay. that hurt. we're even."],
  grind: ["that's fine. wait till your knees go.", "aw, good for you. keep the cough.", "no rush. you'll rot eventually.", "off you go. i'll keep your spot warm.", "still fresh, are you? i can wait."],
  flip: ["wait, i blinked. do it again.", "that was everything. what else have you got?", "oh my god. i mean, me.", "stop it. no, don't stop.", "yes! okay, bored now. again."],
  hands: ["oh no. my plan. oh no.", "good. now she thinks she's won.", "you were supposed to do that. probably.", "perfect. everyone act surprised.", "plan b. it was always plan b."],
};

/** Every line there is, the owner's first. */
export const LET_OFF_LINES: readonly string[] = [OWNER_LINE, ...Object.values(OWN).flat(), ...ANY];

/** What `god` says to the `nth` debt gone in this run (1 is the first, every fourth is one that any of them says); `roll` is the run's own, so that the next run hears them in another order. */
export function letOffLine(god: Kind, nth: number, roll: number): string {
  if (nth <= 1) return OWNER_LINE;
  const from = nth % 4 === 0 ? ANY : OWN[god];
  return from[(Math.abs(Math.trunc(roll)) + nth) % from.length]!;
}

/** What was said as debt `id` went, as often as it is asked: its god, by the blessing it was for, and how many a god had let go with it. */
export const saidAsItWent = (s: Pick<DebtState, "blessings" | "freed">, id: number, roll: number): string =>
  letOffLine(s.blessings.find((b) => b.debt === id)?.god ?? "spin", s.freed.indexOf(id) + 1, roll);
