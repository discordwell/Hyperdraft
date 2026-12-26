// What is done at a stop, as it is seen and heard (2026-12-23): SCP-261 takes a coin, turns its coils and drops what he
// bought; the chute takes a card and its flap falls; Ruth pulls the black bar off a card; a trophy comes out of its locker;
// what he leaves in the lockers is shut in; a card won goes to his deck; and in the Rest room he sleeps.
// The step's own replay runs each, so it goes at the player's speed and one press goes past it. What draws them goes by
// the same times (machine.tsx, study.tsx, storeroom.tsx, rest-room.tsx).

import { relicsOffered } from "../../../packages/core/src/index.ts";
import type { Beat, Cue, MotionLevel } from "../../../packages/shell/src/game.ts";
import type { BeastSound } from "../audio/cues.ts";
import { game } from "../content/index.ts";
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
  /** The grilles of the ordinary things he leaves are down; the trophy is out of its locker; it is in the bar. The last of an act is seen there so long before the act's closing covers it (2026-12-24, as asked). */
  chooses: { shuts: 260, out: 160, lands: 520, ends: 640, seen: 700 },
  /** He leaves them all: their grilles are down, and the page goes. */
  leaves: { shuts: 230, ends: 300 },
  /**
   * An SCP he does not take is caged (the owner, 25 December 2026: "If you don't take a SCP trophy in one of the visuals
   * where you see both then, after you make your choice, for like half a second you see bars coming up and caging the
   * unpicked SCP trophy!"). `after`: once the trophy he took is in his bar; at once where he leaves them all. From there on:
   * its lock goes red, the bars leave the floor, they are shut over it, and the page goes on.
   */
  cages: { after: 540, rises: 50, shut: 190, ends: 500 },
  /** His face runs along the plan's line to the room pressed, and lands in it (plan-walk.tsx). */
  walks: { runs: 450, ends: 610 },
  /** He lies down; what the sleep heals is by his health in the bar, which goes up under it, and is read there; the lights go out. A sleep that heals nothing is dark at once. */
  sleeps: { lies: 120, lands: 420, darkens: 1160, dark: 380 },
  /** The card he takes is up out of its row; it is in his deck, 450 ms on, and the deck counts it; the page goes (the coordinator, 2026-12-23). */
  keeps: { out: 110, lands: 560, ends: 720 },
} as const;

/** What he left standing in the lockers: how many ordinary things, and how many that are an SCP (core `RelicDef.number`). */
export type Left = { readonly things: number; readonly scps: number };

/** Whether a trophy is an SCP: it has a number of its own. */
export const isScp = (relic: string): boolean => (game.content.relics as Readonly<Record<string, { readonly number?: string } | undefined>>)[relic]?.number !== undefined;

/** When, from the press, what he left is caged. */
export const cagedFrom = (stop: Extract<Stop, { readonly on: "chooses" | "leaves" }>): number => (stop.on === "chooses" ? STOPS.cages.after : 0);

/** What the step now told did at a stop: the tray bought, the card gone or made better, the trophy taken or all of them left, the card taken (its place in the row); or the room of the plan gone to. */
export type Stop =
  | { readonly on: "buys"; readonly tray: string }
  | { readonly on: "takesOut" | "betters" | "tears"; readonly card: number }
  | { readonly on: "chooses"; readonly relic: string; readonly left: Left }
  | { readonly on: "leaves"; readonly left: Left }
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
      const offered = (choice == null ? [] : relicsOffered(choice)).map((r) => r.relic as string);
      const here = now.screen.view === "reward" && now.screen.choice != null ? relicsOffered(now.screen.choice).map((r) => r.relic as string) : [];
      // Those still offered stay as they stand: the room's bonus was taken, and nothing of theirs.
      const rest = offered.filter((r) => r !== relic && !here.includes(r));
      const left = { things: rest.filter((r) => !isScp(r)).length, scps: rest.filter(isScp).length };
      if (relic !== undefined) return offered.includes(relic) ? { on: "chooses", relic, left } : null;
      return rest.length === 0 ? null : { on: "leaves", left };
    }
    default:
      return null;
  }
}

const heard = (sound: BeastSound, after: number, gain = 0): Beat => ({ beat: "sound", sound, after, ...(gain === 0 ? {} : { gain }) });
const hold = (ms: number): Beat => ({ beat: "hold", ms });
const PRESS_ENDS: Beat = { beat: "pace", rate: 1, press: "ends" };

/** The name of the moment he turns from the lockers with nothing taken (beats.tsx `panels`): the step says nothing of its own that could be told. */
export const LEAVES_THEM = "lockers/leaves";

/** What is heard of what he leaves, `from` the moment its cage begins. */
const shutIn = (left: Left, shuts: number, from: number): readonly Beat[] => [...(left.things > 0 ? [heard("locker.shuts", shuts)] : []), ...(left.scps > 0 ? [heard("locker.bars", from + STOPS.cages.rises)] : [])];

/** The beats of a cue of a step that did something at a stop; null for a cue it leaves as it is. Told only where things move. */
export function stopBeats(cue: Cue<BeastEvent>, at: { readonly obs: BeastObs | null; readonly before?: BeastObs | null; readonly level?: MotionLevel }): readonly Beat[] | null {
  if (at.level === undefined || at.level === "off") return null;
  const stop = stopOf(at.before, at.obs);
  if (stop === null) return null;
  const { pays, buys, takesOut, betters, tears, chooses, leaves, cages, keeps, walks, sleeps } = STOPS;
  if (stop.on === "leaves") return cue.t === "panel" && cue.panel === LEAVES_THEM && cue.edge === "start" ? [PRESS_ENDS, ...shutIn(stop.left, leaves.shuts, 0), hold(stop.left.scps > 0 ? cages.ends : leaves.ends)] : null;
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
    case "chooses": {
      if (e.e !== "relic") return null;
      const from = cagedFrom(stop), page = chooses.ends + (at.obs?.run.act === at.before?.run.act ? 0 : chooses.seen);
      return [PRESS_ENDS, ...shutIn(stop.left, chooses.shuts, from), heard("trophy.take", chooses.lands), hold(stop.left.scps > 0 ? Math.max(page, from + cages.ends) : page)];
    }
    case "keeps":
      return e.e !== "cardGained" ? null : [PRESS_ENDS, { beat: "sound", sound: "card.gain", after: keeps.lands, instead: true }, hold(keeps.ends)];
  }
}
