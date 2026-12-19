// Turning the phone keeps the run where it was (the YARD kit, DESIGN 1.1; LN4014). The facts step's phone pass
// (loops/phone-facts.ts `turnFrame`) takes the first frame at rest of each kind of page at the first phone size, holds
// the phone upright (harness/targets.ts PHONE_TURNED) and turns it back:
//
// - held upright, the shell's ask is drawn ("Turn the phone.", `[data-ask=turn]`) and the page under it is inert
//   (`screen.phone-turn-unasked`, `screen.phone-turn-live`);
// - turned back, the ask is gone (`screen.phone-turn-stuck`), the app's element and the stage's canvas are the ones
//   before, and nearly every element in it too (`screen.phone-turn-remounted`: a tree that remounts, or a game's view
//   keyed on the window's shape, loses what it held), and the page is as it was: its kind, what is over it, the game's
//   revision (`screen.phone-turn-moved`).

import type { TurnRead } from "../../../packages/shell/gfx/phone.ts";
import type { Check, Fault } from "../types.ts";
import { tally } from "./facts.ts";
import { deskOnly, noPhone, openPhone, phoneFault, phoneVerdict } from "./phone.ts";

const ROW = "LN4014";
/**
 * The share of the page's elements that may be new after a turn before its view counts as drawn again: none of the
 * bench's 28 frames loses one (2026-12-19), and a view remounted inside the app makes nearly all of them new.
 */
const NEW_SHARE = 0.1;

/** The faults of one turn. */
export function turnProblems(t: TurnRead): Fault[] {
  const out: Fault[] = [];
  const at = { at: `${t.frame} @phone ${t.size} turned` };
  if (!t.upright.shown || t.upright.ask !== "turn") out.push(phoneFault("screen.phone-turn-unasked", at, `held upright, the page drew ${t.upright.ask === null ? "no ask" : `the ask ${t.upright.ask} ("${t.upright.words}")`}, not the ask to turn the phone`, ROW, "keep \"phone\" in the client's forms: the shell asks to turn a phone held upright"));
  if (t.upright.shown && !t.upright.appInert) out.push(phoneFault("screen.phone-turn-live", at, "held upright, the page under the ask still takes presses", ROW, "draw the page under the ask inert, as the shell's ask does"));
  if (t.back.ask !== null) out.push(phoneFault("screen.phone-turn-stuck", at, `turned back, the ask ${t.back.ask} is still drawn`, ROW, "take the ask away when the phone is turned back"));
  const fresh = t.back.kept.of - t.back.kept.kept;
  if (!t.back.sameApp || t.back.sameStage === false) out.push(phoneFault("screen.phone-turn-remounted", at, `turned back, the ${!t.back.sameApp ? "app" : "stage"} is a new element: the tree was drawn again from nothing`, ROW, "keep the page mounted under the ask; a turn changes the box, never the tree"));
  else if (fresh > t.back.kept.of * NEW_SHARE) out.push(phoneFault("screen.phone-turn-remounted", at, `turned back, ${fresh} of the page's ${t.back.kept.of} elements are new: the game's view was drawn again from nothing`, ROW, "keep the view mounted under the ask (no key or branch on the window's shape above its state); a turn changes the box, never the tree"));
  const moved = (["kind", "over", "revision"] as const).filter((k) => t.back[k] !== t.before[k]);
  if (moved.length > 0) out.push(phoneFault("screen.phone-turn-moved", at, `turned back, the page is not where it was: ${moved.map((k) => `${k} ${String(t.before[k])} became ${String(t.back[k])}`).join(", ")}`, ROW, "a turn changes the box alone: keep the run's place, the page and what is over it"));
  return out;
}

const check: Check = {
  id: "screen.phone-turn",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a turn that loses the run's place on a phone; the desk is drawn as before" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.phone-remount"],
  reads: ["facts"],
  needs: "a client whose forms include the phone: held upright the shell asks to turn it, and turned back the run is where it was, the page never drawn again from nothing",
  async run(_game, ctx) {
    const got = await openPhone(ctx);
    if ("state" in got) return noPhone(check, ctx, got);
    if ("desk" in got) return deskOnly(check, ctx, got);
    const faults = got.set.index.turns.flatMap(turnProblems);
    if (got.set.index.turns.length === 0 && got.set.index.frames.length > 0) faults.push({ code: "screen.phone-turn-unread", path: got.set.dir, message: "the phone read turned no page", row: ROW, fix: `run \`pnpm gfx --game ${ctx.gameId}\` (its facts step turns the first frame at rest of each kind of page)` });
    const said = [`${got.set.index.turns.length} pages turned upright and back (${got.set.index.turns.map((t) => t.kind).join(", ")})`, ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`])];
    return phoneVerdict(check, ctx, got.set, got.set.index.turns.length, faults, said);
  },
};

export default check;
