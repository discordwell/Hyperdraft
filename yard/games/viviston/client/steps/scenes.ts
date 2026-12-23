// What a card does, in three small steps: who plays, and which of the fight's own acts. The engine plays them (play.ts);
// nothing that comes of an act is written here. Asked for by the lead, 2026-12-23.

import type { Way } from "../../rules/types.ts";

/** Who plays, by role. In a fight they are hands, ships and containers that are there; elsewhere the plain example under `cast`. */
export type Role = "me" | "b" | "c" | "f" | "g" | "box";
export type Cast = {
  /** Other hands, by the part each is in the plain example. */
  readonly b?: string;
  readonly c?: string;
  /** Ships: their hull and pull in the plain example. */
  readonly f?: readonly [hull: number, pull: number];
  readonly g?: readonly [hull: number, pull: number];
  /** A container, by its number in the plain example. */
  readonly box?: number;
};
export type Step = {
  /** Four words at the most. */
  readonly says: string;
  /** The fight's keys, with roles for ids. None: the drawing looks once more at what the last act did. */
  readonly acts: readonly string[];
  /** The last act itself is drawn: all as it was before, and what it does to the one it goes to. Without it: what came of it. */
  readonly during?: true;
  /** The one arrow. Without it: from who acted last to what it acted on, and none where nobody acts. */
  readonly arrow?: readonly [from: Role, to: Role];
  /** Every one of these ships is caught now, or the scene does not show what it should. */
  readonly caught?: readonly Role[];
};
export type Scene = { readonly cast: Cast; readonly steps: readonly [Step, Step, Step] };
/** A way that changes what happens has a scene of its own; one that does not is played with the part's own. */
export type Scenes = { readonly as: Scene } & { readonly [W in Way]?: Scene };

const swing = { b: "palm", f: [24, 9], box: 6 } as const satisfies Cast;
const pair = { b: "palm", c: "palm", f: [24, 9], g: [24, 9], box: 7 } as const satisfies Cast;

export const SCENES: Readonly<Record<string, Scenes>> = {
  somebodysAnchor: {
    as: { cast: swing, steps: [
      { says: "Hold a hand", acts: ["grab:b:box", "grab:me:b"] },
      { says: "Next turn, throw it", acts: ["end", "use:me:f"], during: true },
      { says: "It all comes back", acts: [] },
    ] },
    own: { cast: { ...swing, c: "palm", f: [40, 9] }, steps: [
      { says: "Hold a chain", acts: ["grab:c:box", "grab:b:c", "grab:me:b"] },
      { says: "One hit each hand", acts: ["end", "use:me:f"], during: true },
      { says: "It all comes back", acts: [] },
    ] },
    metal: { cast: swing, steps: [
      { says: "Hold a hand", acts: ["grab:b:box", "grab:me:b"] },
      { says: "Next turn, throw it", acts: ["end", "use:me:f"], during: true },
      { says: "Now both hold it", acts: [] },
    ] },
  },
  halfABridge: {
    as: { cast: pair, steps: [
      { says: "Hold two ships", acts: ["grab:c:box", "grab:b:g", "grab:me:f"] },
      { says: "Hit the other", acts: ["end", "throw:box:g"], during: true },
      { says: "Both are hurt", acts: [], arrow: ["g", "f"] },
    ] },
    own: { cast: { c: "palm", f: [24, 9], g: [24, 9], box: 7 }, steps: [
      { says: "Hold one ship", acts: ["grab:c:box", "grab:me:f"] },
      { says: "Hit any other", acts: ["end", "throw:box:g"], during: true },
      { says: "Both are hurt", acts: [], arrow: ["g", "f"] },
    ] },
    metal: { cast: { b: "palm", f: [24, 14], g: [24, 3] }, steps: [
      { says: "Hold the strong one", acts: ["grab:me:f"] },
      { says: "Catch the other", acts: ["grab:b:g"], during: true, caught: ["g"] },
      { says: "Both are caught", acts: [], arrow: ["g", "f"], caught: ["f", "g"] },
    ] },
  },
};
