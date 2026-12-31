// How long each moment of a step takes on the page. A night begins slowly and gets faster with every job, and no turn takes longer
// than `LIMIT`, however much is done in it.

import type { Ev } from "./rules.ts";

const LIMIT = 8000;
/** Up to here a long turn runs as it is laid, and from here on ever faster towards the limit. */
const EASY = 4200;
/** How long the clock of a night that has won stands, with all its hours, before the lights come on. */
export const CLOCK_STANDS = 1500;
/** What of a night is a great job: such a share of all its hours, and at the least so many. Each is looked at for so long, in ms: the greatest night of a run went by "between two blinks" (a player by hand, 2026-12-28). */
const GREAT = { share: 0.08, least: 60, looks: 220 } as const;
/** Each round of a night begins slower again than the last one ended, by such a share of the jobs before it: 1,304 hours in three rounds were over in a second and a half (two players by hand, 2026-12-28). */
const BREATH = 0.5;
/** How long it is looked at when somebody starts again or is taken back, or the boss comes down, the clock and the sum of a night stand, and the quiet after a won fight. */
const MET = 650, SEEN = 1000, AFTER_NIGHT = 900, AFTER_WON = 4400, AFTER_LAST = 3600, AFTER_LOST = 1200;

/** Somebody picks up the first phone in so many ms, and each one after it so much faster: with each their number comes again, and that is to be seen (the order for calls, 30 December 2026). */
const PICKS = { first: 340, faster: 0.86, least: 34 } as const;

/** When each event begins, in ms, and when all of it is over. */
export type Laid = { readonly at: readonly number[]; readonly ms: number };

const squeezed = (t: number): number => (t <= EASY ? t : EASY + (LIMIT - EASY) * (1 - Math.exp(-(t - EASY) / (LIMIT - EASY))));

export function lay(ev: readonly Ev[], over: "won" | "lost" | null): Laid {
  // Whoever was set down by hand sits there already, and nothing plays.
  if (ev.length === 1 && ev[0]!.t === "seat") return { at: [0], ms: 0 };
  const works = ev.reduce((n, e) => n + (e.t === "work" ? 1 : 0), 0), at: number[] = [];
  // `hold`: the moments that are as long in the longest night as in the shortest.
  let t = 0, i = 0, night = false, hold = 0, phones = 0, put = 0;
  // What theirs hand him is seen one after the other, however long his own night was.
  const hits = ev.reduce((n, e) => n + (e.t === "strike" && e.side === 1 ? 1 : 0), 0), hit = Math.min(230, 1700 / Math.max(1, hits));
  const great = Math.max(GREAT.least, GREAT.share * ev.reduce((n, e) => n + (e.t === "strike" && e.side === 0 ? e.n : 0), 0));
  // Whoever comes down in the night and signs in the same one is seen first: he had never met the Junior Banker who sat in his row the next morning (a player on Hard, 2026-12-30).
  const came = new Map<number, number>();
  const beat = (): number => (night ? Math.max(9, 210 * 0.93 ** i) : Math.max(45, Math.min(230, 2300 / Math.max(6, works))));
  for (const e of ev) {
    // The clock stands with its sum before theirs begin, as long after the longest night as after the shortest.
    if (e.t === "theirs" && night) hold += AFTER_NIGHT;
    if (night && (e.t === "signs" || e.t === "full") && came.has(e.id)) hold += Math.max(0, MET - (squeezed(t) + hold - came.get(e.id)!));
    at.push(squeezed(t) + hold);
    if (night && e.t === "arrive" && came.size < 4) came.set(e.id, squeezed(t) + hold);
    const b = beat();
    switch (e.t) {
      case "work": i++; t += b * 0.45; if (e.why === 0) phones = 0; break;
      case "picks": t += Math.max(night ? b * 0.6 : PICKS.least, PICKS.first * PICKS.faster ** phones++ * (night ? b / 210 : 1)); break;
      case "strike": hold += e.side === 1 ? hit : night && e.n >= great ? GREAT.looks : 0; t += b * 0.4; break;
      // Phones and letters are put down first, and used only then.
      case "make": t += (e.what === "calls" || e.what === "emails") && e.n > 0 && !night ? Math.max(b * 0.35, PICKS.first * (e.what === "calls" ? 1 : 0.7) * PICKS.faster ** put++) : b * 0.35; break;
      case "step": t += b * 0.5; break;
      case "card": t += 60; break;
      case "horn": t += 1250; break;
      case "sits": t += 150; break;
      case "aim": t += 60; break;
      case "answer": t += 420; break;
      case "off": t += b * 0.4; break;
      case "seat": t += i === 0 && at.length === 1 ? 0 : 260; break;
      case "full": if (e.early === true) hold += SEEN * 1.6; t += night ? 260 : 420; break;
      case "done": hold += SEEN; break;
      case "kept": case "guest": case "turned": case "copied": hold += SEEN; break;
      case "anew": hold += SEEN * 1.6; break;
      case "closes": case "letter": hold += SEEN * 1.6; break;
      case "many": t += b * (e.signs === true ? 0.25 : 0.6); break;
      case "back": t += 500; break;
      case "returned": t += b * 0.6; break;
      case "no": t += b * 0.4; break;
      case "reopen": t += 320; break;
      case "join": t += night ? Math.max(40, b * 1.6) : 300; break;
      case "arrive": if (e.top === true) hold += SEEN; t += night ? 60 : 170; break;
      case "poach": hold += SEEN; break;
      case "home": hold += 500; break;
      case "chute": hold += SEEN; break;
      case "sleep": t += 60; break;
      case "night": night = true; t += 420; break;
      case "round": i = Math.floor(i * BREATH); t += Math.max(60, 200 - 14 * e.r); break;
      // Who signs a letter for whoever was let go is seen to do it.
      case "theirs": hold += ev.some((x) => x.t === "letter") ? SEEN : 0; t += 380; night = false; i = Math.min(i, 3); break;
      case "morning": hold += hits > 0 ? 350 : 0; t += 120; break;
    }
  }
  const last = squeezed(t) + hold + (night ? AFTER_NIGHT : 0) + (over === "won" ? AFTER_WON + (night ? CLOCK_STANDS : 0) : over === "lost" ? AFTER_LOST : 120);
  return { at, ms: Math.round(last) };
}
/** `last`: it was the last fight of all, and what is said then stands longest. */
export const msOf = (ev: readonly Ev[], over: "won" | "lost" | null, last = false): number => lay(ev, over).ms + (last && over === "won" ? AFTER_LAST : 0);
