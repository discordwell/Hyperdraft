// What is heard of a run between its fights: the sounds of each thing a step did, as beats of the client's cue table,
// so that they come with the numbers they belong to and a skip stops them. The fight says its own (client/fight/voice.ts).

import type { Beat, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { GROUPS } from "../../content/groups.ts";
import type { Observation } from "../../rules/observe.ts";
import { groupOn } from "../../rules/reckon.ts";
import type { Difficulty } from "../../rules/types.ts";
import type { PageEvent } from "../engine.ts";
import { sailing } from "../../look/city/burns.ts";
import { EARLY, lands, quick, sails } from "../move/pace.ts";
import type { People } from "../peoples.ts";
import { peopleOf } from "../peoples.ts";
import { NEW_LOOK } from "../weapons.ts";
import type { Sound } from "./sounds.ts";
import { AT } from "./numbers.ts";
import { needs } from "./sounds.ts";
import { varied } from "./varied.ts";

type Ask = SoundAsk & { readonly sound: Sound };
/** Between two lights that go out together, and how many are heard one by one. ms */
const LIGHT = 520, MOST = 6;
/** And so long after the last light is dark she still holds her breath. ms as drawn */
const HELD = 260;
/** How long the page stays after she has sailed, until the lights have been seen to go; less than nothing: she need not lie still first. ms as drawn */
export const staysFor = (before: Observation | null, last: Observation | null, days: number): number => Math.max(-Math.min(EARLY, sails(days)), before === null || last === null ? -EARLY : sailing(before.lights, last.lights, days).stays);
/** A slow machine may have her arrive so much later than was reckoned. ms */
const LATE = 1500;
/** The last journey: from where it began and to where, and how long it is until she is there. What awaits her is heard then and not as she leaves. */
let journey: { readonly from: Observation | null; readonly to: Observation | null; readonly ms: number; readonly until: number } = { from: null, to: null, ms: 0, until: 0 };
/** Where she is as far as the music goes: once she has set out, where she will be. Only a boss's waits for him. */
export const bound = (o: Observation): Observation => {
  const { from, to, until } = journey;
  return o === from && to !== null && performance.now() < until && !awaited(to) ? to : o;
};
/** Whether a boss is there. */
const awaited = (o: Observation): boolean => "at" in o.page && o.page.at === "fight" && o.page.rank === "boss";

/** Who one meets in a group: whose the first of them is. */
export const met = (id: string, difficulty: Difficulty): People => { const group = GROUPS[id]; return peopleOf(group === undefined ? "" : groupOn(group, difficulty).foes[0] ?? "") ?? "melk"; };

function asks(e: PageEvent, before: Observation | null, last: Observation | null): readonly Ask[] {
  const at = before === null ? null : "ask" in before.page ? before.page.ask : before.page.at;
  const there = before !== null && journey.from === before ? journey.ms : 0;
  switch (e.e) {
    case "sailed": { const ms = (sails(e.days) + staysFor(before, last, e.days)) * quick(); journey = { from: before, to: last, ms, until: performance.now() + ms + LATE }; }
      // To a boss she goes without a sound: she holds her breath, and the days go out unheard (asked for so, 2026-12-23).
      if (last !== null && awaited(last)) return [];
      // The lights that go out on the way are the quietest there is: she holds her breath until the last of them is dark, and then lets it go (asked for so, 2026-12-24).
      { const dark = before === null || last === null ? undefined : sailing(before.lights, last.lights, e.days).dark.at(-1); return [dark === undefined ? { sound: "breath" } : { sound: "breath.out", after: (dark + HELD) * quick() }]; }
    case "days": {
      if (journey.from === before && journey.to !== null && awaited(journey.to)) return [];
      // After a journey each is heard as it is seen to go out (`look/city/burns.ts`): somebody sings, and is cut off as it is dark.
      if (there > 0 && before !== null) return sailing(before.lights, last?.lights ?? 0, e.n).dark.slice(0, MOST).map((at): Ask => ({ sound: "day", after: Math.max(0, at - 1000 * AT.cut) * quick() }));
      return Array.from({ length: Math.min(MOST, e.lights) }, (_, i): Ask => ({ sound: "day", after: i * LIGHT }));
    }
    case "relit": return before === null || last === null || there === 0 ? [] : sailing(before.lights, last.lights, last.day - before.day).lit.slice(0, MOST).map((at): Ask => ({ sound: "lights.on", after: at * quick() }));
    // What it costs her is told by the days or the choice it was paid for.
    case "blood": return e.n <= 0 ? [] : [at === "wrecks" ? { sound: NEW_LOOK ? "eat.look" : "eat", dip: 4, after: lands("blood") } : { sound: "seal", dip: 3, after: lands("blood") }];
    case "containers": {
      if (e.why === "fight") return [];
      if (e.n < 0) return [{ sound: NEW_LOOK ? "box.leaves" : "leaves", gain: -2 }];
      // Each is heard as it is set down (`move/arrive.tsx`), no two quite alike.
      const n = Math.min(MOST, e.n), strips: readonly Ask[] = NEW_LOOK && at === "wrecks" ? [{ sound: "strips.look" }] : [];
      return [...strips, ...Array.from({ length: n }, (_, i): Ask => ({ sound: NEW_LOOK ? "box.stands" : "rack", gain: (NEW_LOOK ? -5 : -2) - i, rate: 1 + 0.05 * (i % 3), after: lands("box", i, n) }))];
    }
    case "part": return e.what === "home" || e.what === "out" ? [{ sound: "home", dip: 6 }] : NEW_LOOK ? /* that it is set into her strip is heard with the picture of that (`joins` in look/her.ts) */ [{ sound: "grow", dip: 3, gain: -4, after: lands("part") + 380 }] : [{ sound: "grow", dip: 3, after: lands("part") }];
    case "person": return e.what === "aboard" ? [{ sound: "aboard", dip: 5, after: lands("part") }] : [];
    case "arm": return [{ sound: "grow", dip: 3, after: lands("part") }, { sound: "groan", after: lands("part") + 1400 }];
    // They come alongside, and one hears who it is; a boss is heard as it comes, and the board knows when (`fight/voice.ts`, "pushes"). The last ship has a page of its own before that, with one tone (`her-page.tsx`).
    case "fightBegun": return e.rank !== "boss" ? [{ sound: `comes.${met(e.group, e.difficulty)}`, dip: 3, after: there }] : [];
    // Between two acts Mrs. Adeyemi is on the radio.
    case "act": return [{ sound: "groan", dip: 3 }, { sound: "radio", after: 3600 }];
    default: return [];
  }
}
/** What is heard of this. `before`: as the step began; `last`: as it ends. */
export const heard = (e: PageEvent, before: Observation | null, last: Observation | null = null): readonly Beat[] => asks(e, before, last).map((a): Beat => {
  needs(a.sound);
  return { beat: "sound", ...a, rate: varied(a.sound, a.rate, a.after) };
});
/** What the shell has to have drawn for it. */
export const HEARD = ["breath", "breath.out", "day", "lights.on", "eat", "eat.look", "strips.look", "seal", "leaves", "rack", "box.leaves", "box.stands", "home", "grow", "aboard", "groan", "radio", "comes.melk", "comes.bitaxi", "comes.court"] as const satisfies readonly Sound[];
