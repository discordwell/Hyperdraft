// The Night Exchange (fights.md 26): a beat a turn. The lines of a turn go dead as it ends, answered or not, and the next
// turn's light up. Those left ringing ring in your ear (the scene's own hit, by the count `line left ringing`), and some of them are
// remembered.

import type { EncSim, FlagId } from "@yard/core";
import { openBeatIndex, openNextBeat, setFlag } from "@yard/core";
import { checkVictory, closeNow } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The lines it matters to leave ringing, the flag each then sets, and what is said by END TURN while one is lit. */
type Data = { readonly rings: Readonly<Record<string, FlagId>>; readonly warns: Readonly<Record<string, string>> };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const lit = (es: EncSim) => es.enc.progress.beats[es.enc.turn - 1]?.steps.filter((x) => !x.filled) ?? [];

/** How many were left ringing as the last turn ended. */
type Left = { readonly ringing: number };

export const linesRule: RoomRule<Left | null> = {
  id: "lines",
  // The last of them ring too, before the night is over.
  holds: (_es, s) => s !== null && s.ringing > 0,
  counter: (es, s, of) => (of !== "line left ringing" ? 0 : es.enc.phase === "player" ? lit(es).length : s?.ringing ?? 0),
  hooks: {
    turnStart: (es) => { if (es.enc.turn > es.enc.progress.beats.length) closeNow(es); },
    turnEnd: (es) => {
      const was = openBeatIndex(es.enc.progress.beats);
      const dead = lit(es);
      for (const line of dead) {
        line.filled = line.over = true;
        const flag = dataOf(es).rings[line.key];
        if (flag !== undefined) setFlag(es, flag);
      }
      keep(es, { ringing: dead.length });
      if (dead.length > 0) openNextBeat(es, was, dead.map((x) => x.key));
      checkVictory(es);
    },
  },
  observe: (es) => {
    const turns = es.enc.progress.beats.length;
    const warns = lit(es).flatMap((x) => dataOf(es).warns[x.key] ?? [])[0];
    return { ...(warns === undefined ? {} : { short: warns }), left: { n: turns - es.enc.turn + 1, of: turns } };
  },
  narrate: (now) => [`${(now as { readonly left: { readonly n: number } }).left.n} turns until five in the morning, this one counted.`],
};
