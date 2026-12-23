// What is heard of it, through her body, and where she winces, at the moments it is seen (`moments.ts`).

import { her, placeOf } from "../her-layer.tsx";
import { peopleOf } from "../peoples.ts";
import { sound } from "../sound/mouth.ts";
import { AT } from "./moments.ts";
import type { Happens, Told } from "./table.ts";

export type Cue = { readonly at: number; readonly say: () => void };
/** A voice on the radio begins when the thing itself has been seen; on a page with a painting, soon. */
const CALLS = 1250, ALONE = 300;

/** Something struck her there, as hard as what costs so much blood. */
const winces = (part: string, harm: number): void => { const at = placeOf(part); if (at !== null) void her()?.tell({ struck: { at, harm } }); };
const cue = (at: number, say: () => void): Cue => ({ at, say });
function own(what: Happens): readonly Cue[] {
  switch (what.is) {
    case "container": if (what.does === "falls open") return [
      cue(AT.out, () => sound.arm({ gain: -9 })), cue(AT.falls, () => sound.jolt({ gain: -1 })), cue(AT.slips, () => sound.trinket({ gain: 1, rate: 0.8 })),
    ]; else return [
      cue(AT.out, () => sound.arm({ gain: -9 })), cue(AT.jolt, () => sound.jolt()),
      // Nobody knocks three times alike: the last is the loudest.
      ...AT.knocks.map((at, i) => cue(at, () => sound.knock({ gain: [-2, -4, 0][i]!, dip: 4, rate: [1, 1.03, 0.96][i]! }))),
      cue(AT.light, () => sound.ajar()),
    ];
    case "hands": switch (what.does) {
      case "stops short": return [cue(AT.flares, () => sound.fuse()), ...AT.ticks.map((at, i) => cue(at, () => { sound.tick({ gain: [-3, -1.5, 0][i]!, dip: 4 }); winces("rib:2", [0.5, 0.8, 1.6][i]!); }))];
      case "takes": return [cue(0, () => sound.arm({ gain: -10, rate: 1.12 })), cue(AT.has, () => sound.trinket()), cue(AT.opens, () => sound.letGo({ gain: -11 }))];
      case "disagree": return [cue(AT.pulls, () => sound.halves())];
    }
    case "alongside": if (what.who === "person") return what.tows === undefined ? [] : [cue(AT.taut, () => sound.taut()), cue(AT.strikes, () => { sound.bump(); winces("rib:4", 4); })];
      // What has an engine is felt from far off; what is adrift, or small, or only hangs there, is not heard at all.
      switch (what.does) {
        case "breaks off": return [cue(0, () => sound.comes({ whose: "bitaxi", gain: -4 })), cue(AT.stands - 210, () => sound.arm({ gain: -8, rate: 1.14 })), cue(AT.dark, () => sound.winds())];
        case "opens": return [cue(0, () => sound.comes({ whose: "court", gain: -8 }))];
        case "shies": return [cue(AT.stirs - 40, () => sound.arm({ gain: -13, rate: 1.2 }))];
        case "lies": { const whose = peopleOf(what.id); return whose === null ? [] : [cue(0, () => sound.comes({ whose, gain: -9 }))]; }
        case "drifts": case "wakes": return [];
      }
    // She is made fast to the dock, and has its iron in her side.
    case "crane": return what.does === "gives" ? [cue(AT.gives, () => sound.taut({ rate: 0.84 })), cue(AT.hung, () => sound.jolt({ gain: 1, rate: 0.9 })), cue(AT.hung + 60, () => sound.arm({ gain: -11 }))] : [cue(AT.closes, () => sound.arm({ gain: -10, rate: 0.94 }))];
    case "mirrors": return [];
  }
}
export const cues = ({ happens, calls }: Told): readonly Cue[] => [...own(happens), ...(calls ? [cue(CALLS, () => sound.radio())] : [])];
export const voice = (calls: boolean): readonly Cue[] => (calls ? [cue(ALONE, () => sound.radio())] : []);
