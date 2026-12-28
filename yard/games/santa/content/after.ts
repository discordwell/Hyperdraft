// The days after Christmas, in words: the offer Santa Claude is still out for, how long it runs, and why Krampus has not gone home.

/** (the owner, 2026-12-27: "It should be themed around their holiday promotion [...] "Special Holiday Promotion: available through January 3rd, 4pm PT"") His words, in two lines where one is too long. */
export const PROMOTION = ["Special Holiday Promotion:", "available through January 3rd, 4pm PT"] as const;
/** 3 January 2027, 16:00 in California. */
export const ENDS = Date.UTC(2027, 0, 4, 0, 0);

/** Under the title. When the offer has run out the game goes on, and says so. */
export const PREMISE = { on: "Christmas is over. The promotion isn't.", over: "Christmas is over. So is the promotion." } as const;
/** What stands in the place of the time that is left, once there is none. */
export const RAN_OUT = "It is over. Nobody has told Santa Claude.";
export const NO_OFFER = "This is a fan game and not an offer by anybody.";
/** Under the naughty list. */
export const GUEST = "Krampus should be gone by now, but somebody gave him a guest pass, and nobody can cancel it.";

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const two = (n: number): string => `${n}`.padStart(2, "0");
/** So much is left, `ms` before the end: "6 days 14:32:07" on the title, "6 days 14 h" in the run's bar, and on the last day the minutes too. */
export function leftOf(ms: number, long: boolean): string {
  const d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / HOUR), m = Math.floor((ms % HOUR) / MIN), days = d === 0 ? "" : d === 1 ? "1 day " : `${d} days `;
  return days + (long ? `${two(h)}:${two(m)}:${two(Math.floor((ms % MIN) / 1000))}` : d === 0 ? `${h} h ${m} min` : `${h} h`);
}
