// Overtime: the office goes dark, a clock runs, and everybody in the row does what he does, once more each round and
// faster, until the owner signs. The page may play it as it stands (`overtime`), or ask for each thing itself as it shows
// it (`round`), for the picture has its own clock.

import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import type { Sound } from "./sounds.ts";
import { clamp } from "./tape.ts";

type Ask = SoundAsk & { readonly sound: Sound; readonly after: number };
/** What one hears of somebody who works at night: by where he sits, for no two next to each other do the same. */
const WORK: readonly Sound[] = ["ot.keys", "ot.stamp", "ot.paper", "ot.staple", "ot.phone", "ot.drawer"];
/** Round after round the hour strikes higher: G, A, B, D, E, G. */
const HOURS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24] as const;

/** How long a round takes, ms: the first 1.9 s, each one after that a sixth less, and none under half a second. */
export const roundMs = (round: number): number => Math.max(520, 1900 * 0.83 ** round);
/** One round: everybody works once, in the order they sit, and the clock runs under it twice as fast as they do. `people`: what is heard of each (0 to 5). */
export function round(n: number, people: readonly number[], executive = false): readonly Ask[] {
  const long = roundMs(n), many = Math.max(1, people.length), step = long / (many + 1), up = 2 ** ((HOURS[Math.min(n, HOURS.length - 1)]! * 0.32) / 12), out: Ask[] = [];
  out.push({ sound: "ot.hour", after: 0, rate: 2 ** (HOURS[Math.min(n, HOURS.length - 1)]! / 12), gain: -4 + Math.min(4, n) });
  people.forEach((p, i) => { out.push({ sound: WORK[p % WORK.length]!, after: step * (i + 1), rate: up, gain: -5 + 5 * clamp((n + i / many) / 5) }); if (n >= 2) out.push({ sound: WORK[(p + 2) % WORK.length]!, after: step * (i + 1.5), rate: up * 1.06, gain: -10 + n }); if (n >= 4) out.push({ sound: "ot.keys", after: step * (i + 1.25), rate: up * 1.12, gain: -9 + n * 0.6 }); });
  const ticks = Math.max(4, Math.round(long / Math.max(95, 380 * 0.8 ** n))); for (let i = 0; i < ticks; i++) out.push({ sound: "ot.tick", after: (long * i) / ticks, rate: up, gain: -5 + Math.min(4, n * 0.8) });
  if (executive) out.push({ sound: "ot.executive", after: step * many, gain: -2 });
  return out.sort((a, b) => a.after - b.after);
}
/** From the clock that stops to the moment the owner's stamp is down, ms, as "ot.owner" has it. */
export const SIGNED_MS = 1900;
/** All of it. `owner`: somebody signs at the end. `rounds`: each with who works in it. When it is over, ms. */
export function overtime(rounds: readonly (readonly number[])[], owner = true): { readonly asks: readonly Ask[]; readonly ms: number } {
  const out: Ask[] = [{ sound: "ot.dark", after: 0, dip: 40 }]; let at = 1150;
  rounds.forEach((people, n) => { for (const a of round(n, people, n % 2 === 1)) out.push({ ...a, after: at + a.after }); at += roundMs(n); });
  // Nothing, for as long as it takes to unscrew a cap.
  if (owner) { out.push({ sound: "ot.owner", after: at + 260 }); at += 260 + 3900; } else { out.push({ sound: "ot.executive", after: at + 80 }); at += 700; }
  return { asks: out, ms: at };
}
