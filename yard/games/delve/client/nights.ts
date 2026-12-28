// A night at the bunk as it is seen (2026-12-23): she lies down and the lamp goes out, or she strikes at the forge, or she
// throws the cards on the fire; it is dark outside; and the morning comes with the page after. The step's own replay runs
// it, so it goes at the player's speed, one press skips the whole of it, and each thing the night gives is seen as its own
// event is told. What draws it goes by the same times (skin/nights.ts, nightfall.tsx).

import type { Beat, Block, Cue, MotionLevel } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import type { DelveEvent, Night } from "./shape.tsx";
import { HERO_OUT } from "./shape.tsx";
import type { DelveSound } from "../audio/cues.ts";
import { FLY } from "./stall-times.ts";

/** When each thing of a night comes, in ms at Normal from the press. */
export const NIGHT = {
  /** She is by the bed, she lies in it, the lamp goes, her health runs up. `whole`: morning, where she had none to get back. */
  sleep: { by: 420, lies: 660, dark: 900, mends: 1060, ends: 1960, whole: 1400 },
  /** She is at the anvil, and strikes: the last blow raises the card. */
  sit: { by: 400, blows: [680, 990, 1300], dark: 160, ends: 2150 },
  /** She is by the fire, the first card leaves her hand and is in the flames, and each other so much after the one before it. */
  burn: { by: 400, lets: 600, catches: 820, next: 130, dark: 160, after: 700 },
} as const;

/** How long the light takes to go. */
export const DUSK = 260;

const heard = (sound: DelveSound, after: number, gain = 0): Beat => ({ beat: "sound", sound, after, ...(gain === 0 ? {} : { gain }) });
const hold = (ms: number): Beat => ({ beat: "hold", ms });

const flat = (x: DelveEvent | Block<DelveEvent>): readonly DelveEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

/** The night a block of the log at the bunk spends, and what it tells up to the morning: null for a raise paid for there, which ends no day. */
function nightIn(b: Block<DelveEvent>): { readonly on: Night; readonly told: readonly DelveEvent[] } | null {
  const all = flat(b), morning = all.findIndex((e) => e.e === "day");
  if (b.block !== "day" || morning < 0) return null;
  const told = all.slice(0, morning + 1);
  return { on: told.some((e) => e.e === "cardUpgraded") ? "sit" : told.some((e) => e.e === "cardRemoved") ? "burn" : "sleep", told };
}

/** The beats of a cue of the step that spends the night at the bunk; null for a cue the night leaves as it is. Told at the bunk alone, and where things move. */
export function nightBeats(cue: Cue<DelveEvent>, level: MotionLevel | undefined): readonly Beat[] | null {
  if (level === undefined || level === "off" || cue.t === "panel") return null;
  const whole = cue.within[0] ?? (cue.t === "block" ? cue.block : null);
  const night = whole === null ? null : nightIn(whole);
  if (whole === null || night === null) return null;
  const { on, told } = night;
  if (cue.t === "block") return cue.block === whole && cue.edge === "start" ? [{ beat: "pace", rate: 1, press: "ends" }, ...begins(on, told)] : null;
  const e = cue.event;
  // What comes after the morning is the day's own.
  if (!told.includes(e)) return null;
  switch (e.e) {
    case "hp":
      return on === "sleep" && e.delta > 0 ? [{ beat: "heal", who: HERO_OUT, amount: e.delta }, hold(NIGHT.sleep.ends - NIGHT.sleep.mends)] : null;
    case "cardUpgraded":
      // The copies that go up with it (Clay Mould) are of the same blow.
      return e === told.find((x) => x.e === "cardUpgraded") ? [heard("forge.raise", 0), hold(NIGHT.sit.ends - NIGHT.sit.blows[2])] : [];
    case "cardRemoved": {
      const burned = told.filter((x) => x.e === "cardRemoved");
      return [heard("night.burn", 0, e === burned[0] ? 0 : -5), hold(e === burned.at(-1) ? NIGHT.burn.after : NIGHT.burn.next)];
    }
    case "day":
      // The card she raised is in the pack as it gets there, over the morning's page (gave.tsx).
      return [{ beat: "pace", rate: 1 }, { beat: "cut" }, heard("day.dawn", 0), ...(on === "sit" ? [heard("card.gain", FLY.read + FLY.ms, -3)] : [])];
    default:
      return null;
  }
}

/** From the press to the first thing the night gives. */
function begins(on: Night, told: readonly DelveEvent[]): readonly Beat[] {
  // Her boots, off her ledge and onto the ground.
  const down = heard("walk.step", NIGHT[on].by - 60);
  if (on === "sleep") {
    const { lies, dark, mends, whole: morning } = NIGHT.sleep;
    return [hold(told.some((e) => e.e === "hp") ? mends : morning), down, heard("night.bed", lies), heard("night.lamp", dark - 40)];
  }
  if (on === "burn") return [hold(NIGHT.burn.catches), down, heard("card.discard", NIGHT.burn.lets)];
  const [one, two, last] = NIGHT.sit.blows;
  return [hold(last), down, heard("fire.metal", one, -3), heard("fire.metal", two)];
}
