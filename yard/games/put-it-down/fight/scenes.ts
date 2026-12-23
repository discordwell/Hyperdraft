// What each is seen doing in a moment of the fight, by the pictures he was painted in: which one, from when, and which way he looks. The board
// draws them (board.tsx) and ../client/moving.ts shows each in its time.

import { type Body, type Ev, kindOf, sleeps } from "./beam.ts";
import { LETS } from "./moves.ts";
import { letsGo, when } from "./times.ts";

/** Which way each was painted looking: 1 to the right. */
export const FACES: Readonly<Record<string, -1 | 1>> = { stands: 1, slides: -1, walks: 1, climbs: 1, puts: 1, ties: 1, tugs: -1 };
/** What he is seen doing from a time on, by the ways he may have been painted at it, and which way he then looks (0: as he was painted). */
type Scene = { readonly from: number; readonly ways: readonly string[]; readonly to: -1 | 0 | 1 };
/** What he is seen doing in this moment, one after the other. `old`: he before it. `gone`: he walks off. */
export function scenes(w: Body, ev: Ev | null, old: Body = w, gone = false): readonly Scene[] {
  // On the landing each looks at the piano.
  const look = w.place >= 0 ? 0 : w.side === 0 ? 1 : -1, one = (...ways: readonly string[]): Scene => ({ from: 0, ways, to: look }), lies = (o: Body): readonly string[] => (o.place >= 0 && (kindOf(o).way !== "sleep" || sleeps(o)) ? ["sits", "stands"] : ["stands"]), rests = lies(w);
  // Who walks off is turned round by his box (moves.ts `goesHome`).
  if (gone) return [{ from: 0, ways: ["walks", "stands"], to: 0 }];
  // He sits or stands as he did until it takes him, and is on his feet again before the next moment.
  if (ev?.t === "slide" && ev.uid === w.uid) return ((t) => [{ from: 0, ways: lies(old), to: 0 }, { from: t.wind * 0.75, ways: ev.rides === true ? ["rides", "stands"] : ["slides"], to: ev.rides === true ? 0 : ev.dir }, ...(ev.off === undefined ? [] : [{ from: t.land + 170, ways: ["stands"], to: look } as const])])(when(ev));
  if (ev !== null && "lost" in ev && ev.lost[w.uid] !== undefined && w.place < 0) return [one("hit", "stands")];
  if (ev?.t !== "act" || ev.uid !== w.uid) {
    // Whoever hangs from an end hangs there until the weights have counted.
    const by = [{ from: 0, ways: ["hangs", "climbs", "stands"], to: old.side === 0 ? 1 : -1 } as const];
    return w.hung === true ? by : old.hung === true && ev?.t === "weigh" ? [...by, { from: letsGo(ev), ways: rests, to: look }] : [one(...rests)];
  }
  const { wind, at } = when(ev), to = old.side === 0 ? 1 : -1, then = (from: number, look: -1 | 0 | 1, ...ways: readonly string[]): Scene => ({ from, ways, to: look });
  switch (ev.does) {
    case "on": return [then(0, to, "stands"), then(wind, to, "climbs", "sits", "stands"), then(at, 0, ...rests)];
    case "hang": return [one("stands"), then(wind, to, "hangs", "climbs", "stands")];
    case "put": return [then(0, to, "stands"), then(wind / 2, to, "puts", "stands"), then(wind + LETS, to, "empty", "stands"), then(at + 40, to, "walks", "empty", "stands")];
    case "tug": return [...(ev.far > 0 ? [then(0, w.side === 0 ? -1 : 1, "walks", "stands")] : []), then(ev.far > 0 ? wind : 0, look, "tugs", "stands")];
    case "tie": return [then(0, to, "stands"), then(wind / 2, to, "ties", "stands"), then(at + 60, to, "walks", "stands")];
    case "walk": case "run": return ev.far === 0 ? [one(...rests)] : [then(0, w.place < old.place ? -1 : 1, "walks", "stands"), then(at, 0, ...rests)];
    default: return [one(...rests)];
  }
}
