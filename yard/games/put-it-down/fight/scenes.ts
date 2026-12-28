// What each is seen doing in a moment of the fight, by the pictures he was painted in: which one, from when, and which way he looks. The board
// draws them (board.tsx) and ../client/moving.ts shows each in its time.

import { type Body, type Ev, isThing, kindOf, onFloor, sleeps } from "./beam.ts";
import { GOES_UP, LETS, nearer, turnsTo } from "./moves.ts";
import { COMES, ROUND_MS, isOnAt, when } from "./times.ts";

/** Which way each was painted looking: 1 to the right. */
export const FACES: Readonly<Record<string, -1 | 1>> = { stands: 1, slides: -1, falls: -1, struck: -1, lands: -1, walks: 1, climbs: 1, puts: 1 };
/** What he is seen doing from a time on, by the ways he may have been painted at it, and which way he then looks (0: as he was painted). */
type Scene = { readonly from: number; readonly ways: readonly string[]; readonly to: -1 | 0 | 1 };
/** What he is seen doing in this moment, one after the other. `old`: he before it. `gone`: he walks off. */
export function scenes(w: Body, ev: Ev | null, old: Body = w, gone = false): readonly Scene[] {
  // On the landing each looks at the piano.
  const look = w.place >= 0 ? 0 : w.side === 0 ? 1 : -1, one = (...ways: readonly string[]): Scene => ({ from: 0, ways, to: look }), lies = (o: Body): readonly string[] => (o.place >= 0 && (kindOf(o).way !== "sleep" || sleeps(o)) ? [...(o.nap !== undefined ? ["sleeps"] : []), "sits", "stands"] : ["stands"]), rests = lies(w);
  // Who walks off is turned round by his box (moves.ts `goesHome`).
  if (gone) return [{ from: 0, ways: ["walks", "stands"], to: 0 }];
  // He sits or stands as he did until it takes him, and is on his feet again before the next moment. In a row of them each is off his feet already as
  // his turn comes: run into, or slipping. Over the end he falls, lands, and gets up; till those are painted he does it as he slid. Who goes home then has let go of what
  // he carried: the aunt got up with her crate and walked off without it (a marker, 12-24).
  if (ev?.t === "slide" && ev.uid === w.uid) return ((t) => [...(ev.chain > 0 ? [] : [{ from: 0, ways: lies(old), to: 0 } as const]), { from: ev.chain > 0 ? 0 : t.wind * 0.6, ways: ev.rides === true ? ["rides", "stands"] : ["slides"], to: ev.rides === true ? 0 : ev.dir }, ...(ev.off === undefined ? [] : [{ from: t.at, ways: ["falls", "slides"], to: ev.dir }, { from: t.land, ways: ["lands", "slides"], to: ev.dir }, { from: t.land + 170, ways: w.want <= 0 ? ["empty", "stands"] : ["stands"], to: look }] as const)])(when(ev));
  // Run into on the lid he is thrown in that instant. Whoever sleeps lies on.
  if (ev?.t === "slide" && ev.hit === w.uid && !sleeps(w)) return ((t) => [one(...rests), { from: t.at, ways: ["struck", "slides"], to: ev.dir }, { from: t.at + 230, ways: rests, to: look }] as const)(when(ev));
  // He sits up, looks about, and is cross.
  if (ev?.t === "wakes" && ev.more[w.uid] !== undefined && w.place >= 0) return ((t) => [one(...lies(old)), { from: t.at, ways: ["wakes", ...rests], to: look }] as const)(when(ev));
  // Under the end he sees it come, and then has it on his head.
  if (ev !== null && "lost" in ev && ev.lost[w.uid] !== undefined && w.place < 0 && w.hung !== true) return ((t) => [one("stands"), { from: ev.t === "slide" ? t.at : 0, ways: ["hit", "stands"], to: look }, { from: t.land, ways: ["struck", "hit", "stands"], to: w.side === 0 ? -1 : 1 }] as const)(when(ev));
  // Under the end and out again, and with what it weighs on his head.
  if (ev?.t === "helps" && ev.uids.includes(w.uid)) return ((t, inwards) => [{ from: 0, ways: ["walks", "stands"], to: (w.side === 0) === inwards ? 1 : -1 }, { from: t.at, ways: ["empty", "stands"], to: look }] as const)(when(ev), w.helps === true);
  // He comes along the landing as they set it down there, and gets on.
  if (ev?.t === "arrives" && !isThing(w)) {
    const i = ev.on.indexOf(w.uid), goes = isOnAt(i) - COMES.hop, to = nearer(w) === 0 ? 1 : -1;
    if (i >= 0) return [{ from: 0, ways: ["walks", "stands"], to }, { from: goes, ways: ["climbs", "sits", "stands"], to }, { from: isOnAt(i), ways: rests, to: 0 }];
    if (onFloor(w) && w.hung !== true && !(ev.lift && w.side === 1)) return [{ from: 0, ways: ["walks", "stands"], to: look }, { from: COMES.floor, ways: rests, to: look }];
  }
  if (ev?.t !== "act" || ev.uid !== w.uid) {
    return [w.hung === true ? { from: 0, ways: ["hangs", "climbs", "stands"], to: w.side === 0 ? 1 : -1 } : one(...rests)];
  }
  const { wind, at } = when(ev), to = turnsTo(old), back = to === 1 ? -1 : 1, then = (from: number, look: -1 | 0 | 1, ...ways: readonly string[]): Scene => ({ from, ways, to: look });
  switch (ev.does) {
    case "on": return ev.far > 0 ? [then(0, to, "walks", "stands"), then(ROUND_MS + (wind - ROUND_MS) * GOES_UP, -to as -1 | 1, "climbs", "sits", "stands"), then(at, 0, ...rests)] : [old.hung === true ? then(0, to, "hangs", "climbs", "stands") : then(0, to, "stands"), then(wind * GOES_UP, to, "climbs", "sits", "stands"), then(at, 0, ...rests)];
    case "hang": return [...(old.hung === true ? [] : [one("stands")]), then(old.hung === true ? 0 : wind, to, "hangs", "climbs", "stands")];
    case "put": return [then(0, to, "stands"), then(wind / 2, to, "puts", "stands"), then(wind + LETS, to, "empty", "stands"), then(at + 40, back, "walks", "empty", "stands")];
    case "walk": case "run": return ev.far === 0 ? [one(...rests)] : [then(0, w.place < old.place ? -1 : 1, "walks", "stands"), then(at, 0, ...rests)];
    default: return [one(...rests)];
  }
}
