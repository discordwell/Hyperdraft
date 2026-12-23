// What is heard of it, through her body, and where she winces, at the moments it is seen (`moments.ts`).

import { her, placeOf } from "../her-layer.tsx";
import { sound } from "../sound/mouth.ts";
import { AT } from "./moments.ts";
import type { Happens, Told } from "./table.ts";

export type Cue = { readonly at: number; readonly say: () => void };
/** A voice on the radio begins when the thing itself has been seen; where nothing happens before it, soon. */
const CALLS = 1250, ALONE = 300;

/** Something struck her there, as hard as what costs so much blood. */
const winces = (part: string, harm: number): void => { const at = placeOf(part); if (at !== null) void her()?.tell({ struck: { at, harm } }); };
const cue = (at: number, say: () => void): Cue => ({ at, say });
function own(what: Happens): readonly Cue[] {
  switch (what.is) {
    case "container": return [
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
    case "alongside": return [cue(AT.taut, () => sound.taut()), cue(AT.strikes, () => { sound.bump(); winces("rib:4", 4); })];
  }
}
export const cues = ({ happens, calls }: Told): readonly Cue[] => [...(happens === null ? [] : own(happens)), ...(calls ? [{ at: happens === null ? ALONE : CALLS, say: () => sound.radio() }] : [])];
