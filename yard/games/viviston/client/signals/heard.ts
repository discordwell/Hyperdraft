// What is heard of it, through her body, at the moments it is seen (`moments.ts`).

import { sound } from "../sound/mouth.ts";
import { AT } from "./moments.ts";
import type { Happens, Told } from "./table.ts";

export type Cue = { readonly at: number; readonly say: () => void };
/** A voice on the radio begins when the thing itself has been seen; where nothing happens before it, soon. */
const CALLS = 1250, ALONE = 300;

function own(happens: Happens): readonly Cue[] {
  switch (happens.is) {
    case "container": return happens.does === "knocks" ? [{ at: AT.out, say: () => sound.arm({ gain: -8 }) }, { at: AT.jolt, say: () => sound.rack({ gain: -4 }) }] : [];
    case "hands": return [];
    case "alongside": return [];
  }
}
export const cues = ({ happens, calls }: Told): readonly Cue[] => [...(happens === null ? [] : own(happens)), ...(calls ? [{ at: happens === null ? ALONE : CALLS, say: () => sound.radio() }] : [])];
