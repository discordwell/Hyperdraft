// What is done at a stop, as it is seen and heard (2026-12-23): SCP-261 takes a coin, turns its coils and drops what he
// bought; the chute takes a card and its flap falls; Ruth pulls the black bar off a card; a trophy comes out of its locker;
// a card won goes to his deck; and in the Rest room he sleeps.
// The step's own replay runs each, so it goes at the player's speed and one press goes past it. What draws them goes by
// the same times (machine.tsx, study.tsx, storeroom.tsx, rest-room.tsx).

import { relicsOffered } from "../../../packages/core/src/index.ts";
import type { Beat, Cue, MotionLevel } from "../../../packages/shell/src/game.ts";
import type { BeastSound } from "../audio/cues.ts";
import type { BeastEvent, BeastObs } from "./shape.tsx";

/** When each thing comes, in ms at Normal from the press. */
export const STOPS = {
  /** His coin is in the slot, and his prize money runs down. */
  pays: { coin: 140 },
  /** The coils turn; what stood on them tips over the edge and hits the tray; its flap opens; the first thing is in the bar, and so long after it the next. */
  buys: { turns: 180, tips: 400, drops: 520, opens: 570, lands: 800, next: 80 },
  /** The card is in the chute's mouth, and down it; the flap is shut. */
  takesOut: { mouth: 330, in: 430, shuts: 480, ends: 700 },
  /** Her highlighter runs up to the black bar and is stopped by it; she pulls it off; it sticks at its end, and lets go; it is shaken off her finger; hand and bar are gone (black-bar.tsx; the coordinator, 2026-12-23). */
  betters: { turned: 90, reads: 110, stops: 225, peels: 290, sticks: 490, snaps: 540, shakes: 600, gone: 790, ends: 880 },
  tears: { at: 170, ends: 560 },
  /** The others' shutters are down; the trophy is out of its locker; it is in the bar. The last of an act is seen there so long before the act's closing covers it (2026-12-24, as asked). */
  chooses: { shuts: 260, out: 160, lands: 520, ends: 640, seen: 700 },
  /** His face runs along the plan's line to the room pressed, and lands in it (plan-walk.tsx). */
  walks: { runs: 450, ends: 610 },
  /** He lies down; what the sleep heals is by his health in the bar, which goes up under it, and is read there; the lights go out. A sleep that heals nothing is dark at once. */
  sleeps: { lies: 120, lands: 420, darkens: 1160, dark: 380 },
  /** The card he takes is up out of its row; it is in his deck, 450 ms on, and the deck counts it; the page goes (the coordinator, 2026-12-23). */
  keeps: { out: 110, lands: 560, ends: 720 },
} as const;

/** What the step now told did at a stop: the tray bought, the card gone or made better, the trophy taken, the card taken (its place in the row); or the room of the plan gone to. */
export type Stop =
  | { readonly on: "buys"; readonly tray: string }
  | { readonly on: "takesOut" | "betters" | "tears"; readonly card: number }
  | { readonly on: "chooses"; readonly relic: string; readonly others: number }
  | { readonly on: "walks"; readonly from: string; readonly to: string }
  | { readonly on: "keeps"; readonly nth: number }
  | { readonly on: "sleeps"; readonly heals: number };

/** What was done between two observations of a run: null for anything but these. */
export function stopOf(was: BeastObs | null | undefined, now: BeastObs | null | undefined): Stop | null {
  if (was == null || now == null || was === now) return null;
  const [before, after] = [was.run.deck, now.run.deck], had = new Set(before.map((c) => c.uid));
  const gone = before.find((c) => after.every((x) => x.uid !== c.uid));
  const relic = now.run.relics.find((r) => was.run.relics.every((x) => x.relic !== r.relic))?.relic;
  switch (was.screen.view) {
    case "board": {
      const from = was.run.map?.at ?? null, to = now.run.map?.at ?? null;
      // A day goes by in the room he is in: he slept there.
      if (from !== null && from === to && was.run.day !== now.run.day && now.screen.view === "board") return { on: "sleeps", heals: now.run.hp - was.run.hp };
      return from === null || to === null || from === to || was.run.act !== now.run.act ? null : { on: "walks", from, to };
    }
    case "fence": {
      if (now.run.gold >= was.run.gold) return null;
      if (gone !== undefined) return { on: "takesOut", card: gone.uid };
      // A tray goes by the first thing on it (trays.tsx `traysOf`), which is the first given.
      const tray = relic ?? after.find((c) => !had.has(c.uid))?.card;
      return tray === undefined ? null : { on: "buys", tray };
    }
    case "study": {
      if (gone !== undefined) return { on: "tears", card: gone.uid };
      const better = before.find((c) => after.some((x) => x.uid === c.uid && x.tier !== c.tier));
      return better === undefined ? null : { on: "betters", card: better.uid };
    }
    case "reward": {
      const { choice } = was.screen;
      if (choice?.choice === "card") {
        const got = after.find((c) => !had.has(c.uid)), nth = got === undefined ? -1 : choice.options.findIndex((f) => f.card === got.card);
        return nth < 0 ? null : { on: "keeps", nth };
      }
      const offered = choice === null ? [] : relicsOffered(choice);
      return relic === undefined || offered.every((r) => r.relic !== relic) ? null : { on: "chooses", relic, others: offered.length - 1 };
    }
    default:
      return null;
  }
}

const heard = (sound: BeastSound, after: number, gain = 0): Beat => ({ beat: "sound", sound, after, ...(gain === 0 ? {} : { gain }) });
const hold = (ms: number): Beat => ({ beat: "hold", ms });
const PRESS_ENDS: Beat = { beat: "pace", rate: 1, press: "ends" };

/** The beats of a cue of a step that did something at a stop; null for a cue it leaves as it is. Told only where things move. */
export function stopBeats(cue: Cue<BeastEvent>, at: { readonly obs: BeastObs | null; readonly before?: BeastObs | null; readonly level?: MotionLevel }): readonly Beat[] | null {
  if (at.level === undefined || at.level === "off") return null;
  const stop = stopOf(at.before, at.obs);
  if (stop === null) return null;
  const { pays, buys, takesOut, betters, tears, chooses, keeps, walks, sleeps } = STOPS;
  // All a room's step tells comes in the block of the day he goes to it on.
  if (stop.on === "walks") return cue.t === "block" && cue.edge === "start" && cue.block.block === "day" ? [PRESS_ENDS, heard("plan.walks", 0), heard("plan.lands", walks.runs), hold(walks.ends)] : null;
  if (stop.on === "sleeps" && cue.t === "block" && cue.edge === "start" && cue.within.length === 0)
    return [PRESS_ENDS, ...(stop.heals > 0 ? [hold(sleeps.lands)] : [heard("lamps.out", sleeps.lies), hold(sleeps.lies + sleeps.dark)])];
  if (cue.t !== "event") return null;
  const e = cue.event;
  switch (stop.on) {
    case "sleeps":
      return e.e === "hp" && e.delta > 0 ? [heard("lamps.out", sleeps.darkens - sleeps.lands), hold(sleeps.darkens + sleeps.dark - sleeps.lands)] : null;
    case "buys":
      if (e.e === "gold" && e.delta < 0) return [PRESS_ENDS, heard("vend.coin", pays.coin), heard("vend.coil", buys.turns), heard("vend.drops", buys.drops), hold(buys.lands)];
      // The last of the tray's things stands in the bar as long as the first waits for the next.
      return e.e === "cardGained" ? [hold(buys.next)] : e.e === "relic" ? [heard("trophy.take", 0), hold(buys.next)] : null;
    case "takesOut":
      if (e.e === "gold" && e.delta < 0) return [PRESS_ENDS, heard("vend.coin", pays.coin), heard("chute.shuts", takesOut.shuts), hold(takesOut.ends)];
      return e.e === "cardRemoved" ? [] : null;
    case "betters":
      return e.e !== "cardUpgraded" ? null : [PRESS_ENDS, heard("read.line", betters.reads), heard("bar.peels", betters.peels), heard("bar.snaps", betters.snaps), hold(betters.ends)];
    case "tears":
      return e.e !== "cardRemoved" ? null : [PRESS_ENDS, heard("card.remove", tears.at), hold(tears.ends)];
    case "chooses":
      return e.e !== "relic" ? null : [PRESS_ENDS, ...(stop.others > 0 ? [heard("locker.shuts", chooses.shuts)] : []), heard("trophy.take", chooses.lands), hold(chooses.ends + (at.obs?.run.act === at.before?.run.act ? 0 : chooses.seen))];
    case "keeps":
      return e.e !== "cardGained" ? null : [PRESS_ENDS, { beat: "sound", sound: "card.gain", after: keeps.lands, instead: true }, hold(keeps.ends)];
  }
}
