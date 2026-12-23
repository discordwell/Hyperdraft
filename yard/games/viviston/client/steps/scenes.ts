// What a card does, in three small steps: who plays, and which of the fight's own acts. The engine plays them (play.ts);
// nothing that comes of an act is written here. Asked for by the lead, 2026-12-23.

import type { Way } from "../../rules/types.ts";

/**
 * Who plays, by role: the hand of the card and two others, two ships, three containers, a rib, two people aboard. In a fight they
 * are the ones that are there; elsewhere the plain example under `cast`.
 */
export type Role = "me" | "b" | "c" | "f" | "g" | "box" | "s" | "t" | "w" | "p" | "q";
type Ship = "f" | "g";
export type Cast = {
  /** The part that plays it, where that is not the card itself. */
  readonly me?: string;
  /** Other hands, by the part each is in the plain example: "palm", "palm+own". */
  readonly b?: string;
  readonly c?: string;
  /** Ships: their hull and pull in the plain example. */
  readonly f?: readonly [hull: number, pull: number];
  readonly g?: readonly [hull: number, pull: number];
  /** Containers on her back, by their numbers in the plain example; `box` lies on top. */
  readonly box?: number;
  readonly s?: number;
  readonly t?: number;
  /** A rib. 0: with no wound and nothing in front of it; else its wound in the plain example. */
  readonly w?: number;
  /** People aboard, by who they are in the plain example. */
  readonly p?: string;
  readonly q?: string;
  /** The ship that strikes on every turn it can, how hard in the plain example, and at whose rib. The others do nothing. */
  readonly blow?: { readonly by: Ship; readonly ns: readonly number[]; readonly at?: Role };
  /** Her blood matters: so much in the plain example. */
  readonly blood?: number;
  /** So do the places that her hands take. */
  readonly places?: true;
  /** There are hands to be drawn. */
  readonly deck?: true;
  /** The card lies among the spent as it begins. */
  readonly lies?: true;
};
export type Step = {
  /** Four words at the most. */
  readonly says: string;
  /**
   * The fight's keys, with roles for ids; `next` goes over to the next fight. None: the drawing looks once more at what the last act
   * did.
   */
  readonly acts: readonly string[];
  /** The last act itself is drawn: all as it was before. Without it: what came of it. */
  readonly during?: true;
  /** Whose number the last act changes, drawn hit by hit beside the number from before. It must do so. */
  readonly hits?: readonly Role[];
  /** Of the last act, only what came after the first event of this kind, and only what this one did. */
  readonly since?: string;
  readonly by?: Role;
  /** The one arrow; null: none. Without it: from who acted last to what it acted on. */
  readonly arrow?: readonly [from: Role, to: Role] | null;
  /** Every one of these ships is caught now, or the scene does not show what it should. */
  readonly caught?: readonly Role[];
  /** From now on this one is gone, or a wreck, or here (again). Nobody else may be. */
  readonly now?: { readonly [R in Role]?: "gone" | "wreck" | "here" };
  /** This hand is out of the fight by the last act, and shown so. */
  readonly lost?: Role;
  /** The new hands that the last act brings are shown. */
  readonly hands?: true;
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
      { says: "Next turn, throw it", acts: ["end", "use:me:f"], during: true, hits: ["f"] },
      { says: "It all comes back", acts: [] },
    ] },
    own: { cast: { ...swing, c: "palm", f: [40, 9] }, steps: [
      { says: "Hold a chain", acts: ["grab:c:box", "grab:b:c", "grab:me:b"] },
      { says: "One hit each hand", acts: ["end", "use:me:f"], during: true, hits: ["f"] },
      { says: "It all comes back", acts: [] },
    ] },
    metal: { cast: swing, steps: [
      { says: "Hold a hand", acts: ["grab:b:box", "grab:me:b"] },
      { says: "Next turn, throw it", acts: ["end", "use:me:f"], during: true, hits: ["f"] },
      { says: "Now both hold it", acts: [] },
    ] },
  },
  halfABridge: {
    as: { cast: pair, steps: [
      { says: "Hold two ships", acts: ["grab:c:box", "grab:b:g", "grab:me:f"] },
      { says: "Hit the other", acts: ["end", "throw:box:g"], during: true, hits: ["g"] },
      { says: "Both are hurt", acts: [], arrow: ["g", "f"], hits: ["f"] },
    ] },
    own: { cast: { c: "palm", f: [24, 9], g: [24, 9], box: 7 }, steps: [
      { says: "Hold one ship", acts: ["grab:c:box", "grab:me:f"] },
      { says: "Hit any other", acts: ["end", "throw:box:g"], during: true, hits: ["g"] },
      { says: "Both are hurt", acts: [], arrow: ["g", "f"], hits: ["f"] },
    ] },
    metal: { cast: { b: "palm", f: [24, 14], g: [24, 3] }, steps: [
      { says: "Hold the strong one", acts: ["grab:me:f"] },
      { says: "Catch the other", acts: ["grab:b:g"], during: true, caught: ["g"] },
      { says: "Both are caught", acts: [], arrow: ["g", "f"], caught: ["f", "g"] },
    ] },
  },
  holdStill: {
    as: { cast: { f: [24, 3], blow: { by: "f", ns: [6] }, deck: true }, steps: [
      { says: "Catch a ship", acts: ["grab:me:f"], caught: ["f"] },
      { says: "Let it go", acts: ["drop:me"], caught: ["f"] },
      { says: "Caught next turn, too", acts: ["end"], caught: ["f"], now: { me: "gone" } },
    ] },
    own: { cast: { f: [40, 2], blow: { by: "f", ns: [6] }, deck: true }, steps: [
      { says: "Hold it two turns", acts: ["grab:me:f", "end", "end"], arrow: null, caught: ["f"] },
      { says: "Let it go", acts: ["drop:me"], caught: ["f"] },
      { says: "Caught two turns more", acts: ["end", "end"], caught: ["f"], now: { me: "gone" } },
    ] },
    metal: { cast: { f: [24, 9], blow: { by: "f", ns: [6] } }, steps: [
      { says: "It will strike", acts: [] },
      { says: "Grab it, not caught", acts: ["grab:me:f"] },
      { says: "Let go: no blow", acts: ["drop:me"] },
    ] },
  },
  captainsChair: {
    as: { cast: { f: [36, 4], g: [24, 9], blow: { by: "f", ns: [8] } }, steps: [
      { says: "Catch a ship", acts: ["grab:me:f"], caught: ["f"] },
      { says: "It strikes another", acts: ["end"], during: true, arrow: ["f", "g"], hits: ["g"], by: "f" },
      { says: "And again next turn", acts: ["end"], during: true, arrow: ["f", "g"], hits: ["g"], by: "f" },
    ] },
    own: { cast: { b: "palm", f: [36, 2], g: [30, 4], blow: { by: "f", ns: [8] } }, steps: [
      { says: "Catch two ships", acts: ["grab:b:f", "grab:me:g"], arrow: null, caught: ["f", "g"] },
      { says: "The other strikes, too", acts: ["end"], during: true, arrow: ["f", "g"], hits: ["g"], by: "f" },
      { says: "And again next turn", acts: ["end"], during: true, arrow: ["f", "g"], hits: ["g"], by: "f" },
    ] },
    metal: { cast: { f: [6, 9], g: [40, 9], blow: { by: "f", ns: [8] } }, steps: [
      { says: "Grab a weak ship", acts: ["grab:me:f"] },
      { says: "Its wreck strikes", acts: ["end"], arrow: ["f", "g"], hits: ["g"], by: "f", now: { f: "wreck" } },
      { says: "And again next turn", acts: ["end"], during: true, arrow: ["f", "g"], hits: ["g"], by: "f" },
    ] },
  },
  hush: {
    as: { cast: { b: "palm", f: [24, 2], g: [24, 2], blow: { by: "f", ns: [6] } }, steps: [
      { says: "Catch every ship", acts: ["grab:b:g", "grab:me:f"], caught: ["f", "g"] },
      { says: "One turn caught", acts: ["end"], caught: ["f", "g"] },
      { says: "Two turns: she wins", acts: ["end"], now: { f: "wreck", g: "wreck" } },
    ] },
    own: { cast: { f: [40, 2], blow: { by: "f", ns: [6] } }, steps: [
      { says: "Catch a ship", acts: ["grab:me:f"], caught: ["f"] },
      { says: "Two turns caught", acts: ["end", "end"], caught: ["f"] },
      { says: "Third turn: it breaks", acts: ["end"], now: { f: "wreck" } },
    ] },
    metal: { cast: { b: "holdStill", f: [24, 3], box: 7, blow: { by: "f", ns: [6] } }, steps: [
      { says: "Catch a ship", acts: ["grab:b:f"], caught: ["f"] },
      { says: "Let go, hold anything", acts: ["drop:b", "grab:me:box"], caught: ["f"] },
      { says: "One turn: she wins", acts: ["end"], now: { f: "wreck" } },
    ] },
  },
  growingPains: {
    as: { cast: { b: "greatArm", f: [40, 9], g: [24, 9] }, steps: [
      { says: "Grab another hand", acts: ["grab:b:f", "grab:me:b"], during: true },
      { says: "It becomes that hand", acts: [], arrow: null },
      { says: "Next turn, use both", acts: ["end", "move:me:g"] },
    ] },
    own: { cast: { b: "greatArm", f: [7, 9] }, steps: [
      { says: "Grab another hand", acts: ["grab:b:f", "grab:me:b"], during: true },
      { says: "It becomes that hand", acts: [], arrow: null },
      { says: "Win holding: it stays", acts: ["end"], now: { f: "wreck" } },
    ] },
    metal: { cast: { f: [36, 9], g: [24, 9], blow: { by: "f", ns: [8] } }, steps: [
      { says: "Grab a ship", acts: ["grab:me:f"] },
      { says: "Its blow hits another", acts: ["end"], during: true, arrow: ["f", "g"], hits: ["g"], by: "f" },
      { says: "And again next turn", acts: ["end"], during: true, arrow: ["f", "g"], hits: ["g"], by: "f" },
    ] },
  },
  giveAHand: {
    as: { cast: { b: "palm", f: [24, 9] }, steps: [
      { says: "Two empty hands", acts: [] },
      { says: "Throw the other hand", acts: ["throw:b:f"], during: true, hits: ["f"], now: { b: "gone" } },
      { says: "That hand is gone", acts: [], lost: "b" },
    ] },
    own: { cast: { b: "palm", f: [24, 9] }, steps: [
      { says: "Two empty hands", acts: [] },
      { says: "Throw the other hand", acts: ["throw:b:f"], during: true, hits: ["f"] },
      { says: "It holds that ship", acts: [] },
    ] },
    metal: { cast: { b: "palm", c: "palm", f: [24, 9], box: 7 }, steps: [
      { says: "Hold anything", acts: ["grab:me:box"] },
      { says: "One throws the other", acts: ["throw:c:f"], during: true, hits: ["f"], now: { c: "gone" } },
      { says: "That hand is gone", acts: [], lost: "c" },
    ] },
  },
  handMeDown: {
    as: { cast: { b: "palm", f: [24, 9], deck: true }, steps: [
      { says: "Another hand holds", acts: ["grab:b:f"] },
      { says: "Take over its ship", acts: ["pass:me:f:b"], during: true },
      { says: "A new hand comes", acts: [], hands: true },
    ] },
    own: { cast: { b: "palm", f: [24, 9], deck: true }, steps: [
      { says: "Another hand holds", acts: ["grab:b:f"] },
      { says: "Take over its ship", acts: ["pass:me:f:b"], during: true, hits: ["f"] },
      { says: "A new hand comes", acts: [], hands: true },
    ] },
    metal: { cast: { b: "palm", f: [24, 9], deck: true }, steps: [
      { says: "Another hand holds", acts: ["grab:b:f"] },
      { says: "Take over its ship", acts: ["pass:me:f:b"], during: true },
      { says: "Both grips, new hand", acts: [], hands: true },
    ] },
  },
  hatStand: {
    as: { cast: { b: "greatArm", f: [40, 9], places: true }, steps: [
      { says: "A hand takes places", acts: ["grab:b:f"] },
      { says: "Held, it takes none", acts: ["grab:me:b"] },
      { says: "And does not tire", acts: ["end"] },
    ] },
    own: { cast: { b: "palm", c: "greatArm", f: [40, 9], places: true }, steps: [
      { says: "A chain takes places", acts: ["grab:c:f", "grab:b:c"] },
      { says: "Held, none takes places", acts: ["grab:me:b"] },
      { says: "And none tires", acts: ["end"] },
    ] },
    metal: { cast: { b: "greatArm", f: [40, 9], places: true }, steps: [
      { says: "A hand takes places", acts: ["grab:b:f"] },
      { says: "Held, it takes none", acts: ["grab:me:b"] },
      { says: "Let go: still none", acts: ["drop:me"] },
    ] },
  },
};
