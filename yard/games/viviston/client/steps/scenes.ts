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
  /** In a fight, all the others on her back are there as well. */
  readonly all?: true;
  /** A rib. 0: with no wound and nothing in front of it; else its wound in the plain example. */
  readonly w?: number;
  /** People aboard, by who they are in the plain example. */
  readonly p?: string;
  readonly q?: string;
  /** The ship that strikes on every turn it can, how hard in the plain example, and at whose rib. The others do nothing. */
  readonly blow?: { readonly by: Ship; readonly ns: readonly number[]; readonly at?: Role; /** It is about a blunt one: in a fight, only a ship that strikes so plays it. */ readonly blunt?: true };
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
  /** The new hands that the last act brings are shown; "more": of a turn's new hands, those that the card adds. */
  readonly hands?: true | "more";
};
export type Scene = { readonly cast: Cast; readonly steps: readonly [Step, Step, Step] };
/** A way that changes what happens has a scene of its own; one that does not is played with the part's own. */
export type Scenes = { readonly as: Scene } & { readonly [W in Way]?: Scene };

const swing = { b: "palm", f: [24, 9], box: 6 } as const satisfies Cast;
const line = { c: "palm", f: [24, 9], g: [24, 9], box: 7 } as const satisfies Cast;

export const SCENES: Readonly<Record<string, Scenes>> = {
  sling: {
    as: { cast: { f: [24, 9], box: 7 }, steps: [
      { says: "Grab a container", acts: ["grab:me:box"] },
      { says: "Throw it at once", acts: ["throw:box:f"], during: true, hits: ["f"] },
      { says: "All in one turn", acts: [], arrow: null },
    ] },
    own: { cast: { f: [24, 9], box: 7, s: 7 }, steps: [
      { says: "Throw a container", acts: ["grab:me:box", "throw:box:f"], during: true, hits: ["f"] },
      { says: "Then a second one", acts: ["grab:me:s", "throw:s:f"], during: true, hits: ["f"] },
      { says: "All in one turn", acts: [], arrow: null },
    ] },
    // The three lines of Quick Release: asked for so by the lead, 2026-12-23. Its card promises no number, and here one sees what it does.
    metal: { cast: { b: "palm", f: [12, 5], g: [40, 9], blow: { by: "f", ns: [8] } }, steps: [
      { says: "Catch a ship", acts: ["grab:b:f", "grab:me:f"], caught: ["f"] },
      { says: "Throw it at once", acts: ["throw:f:g"], during: true, hits: ["g"], now: { f: "wreck" } },
      { says: "Gone before it strikes", acts: [], arrow: null },
    ] },
  },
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
    as: { cast: line, steps: [
      { says: "Hold one ship", acts: ["grab:c:box", "grab:me:f"] },
      { says: "Hit that ship", acts: ["end", "throw:box:f"], during: true, hits: ["f"] },
      { says: "The next is hurt", acts: [], arrow: ["f", "g"], hits: ["g"] },
    ] },
    own: { cast: line, steps: [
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
      { says: "Two turns more", acts: ["end", "end"], caught: ["f"], now: { me: "gone" } },
    ] },
    metal: { cast: { f: [24, 9], blow: { by: "f", ns: [6] } }, steps: [
      { says: "It will strike", acts: [] },
      { says: "Grab it, not caught", acts: ["grab:me:f"] },
      { says: "Let go: no blow", acts: ["drop:me"] },
    ] },
  },
  captainsChair: {
    as: { cast: { b: "palm", f: [60, 7], g: [40, 9], blow: { by: "f", ns: [8] } }, steps: [
      { says: "Catch a ship", acts: ["grab:b:f", "grab:me:f"], caught: ["f"] },
      { says: "Two hands, two blows", acts: ["end"], during: true, arrow: ["f", "g"], hits: ["g"], by: "f" },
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
  gullet: {
    as: { cast: { f: [40, 3], w: 0 }, steps: [
      { says: "Catch a ship", acts: ["grab:me:f"], caught: ["f"] },
      { says: "To an empty bay", acts: ["put:f:w"], caught: ["f"] },
      { says: "Two turns: digested", acts: ["end", "end"], arrow: null, now: { f: "gone", box: "here", s: "here" } },
    ] },
  },
  hush: {
    as: { cast: { b: "palm", f: [24, 2], g: [24, 2], blow: { by: "f", ns: [6] } }, steps: [
      { says: "Catch every ship", acts: ["grab:b:g", "grab:me:f"], caught: ["f", "g"] },
      { says: "One turn caught", acts: ["end"], caught: ["f", "g"] },
      { says: "Two turns: you win", acts: ["end"], now: { f: "wreck", g: "wreck" } },
    ] },
    own: { cast: { f: [40, 2], blow: { by: "f", ns: [6] } }, steps: [
      { says: "Catch a ship", acts: ["grab:me:f"], caught: ["f"] },
      { says: "Two turns caught", acts: ["end", "end"], caught: ["f"] },
      { says: "Third turn: it breaks", acts: ["end"], now: { f: "wreck" } },
    ] },
    metal: { cast: { b: "holdStill", f: [24, 3], box: 7, blow: { by: "f", ns: [6] } }, steps: [
      { says: "Catch a ship", acts: ["grab:b:f"], caught: ["f"] },
      { says: "Let go, hold anything", acts: ["drop:b", "grab:me:box"], caught: ["f"] },
      { says: "One turn: you win", acts: ["end"], now: { f: "wreck" } },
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
    own: { cast: { f: [40, 9], box: 7, deck: true }, steps: [
      { says: "Hold a container", acts: ["grab:me:box", "end"], arrow: null },
      { says: "Stow it", acts: ["stow:box"], arrow: null },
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
      { says: "And keeps its grip", acts: ["end"] },
    ] },
    own: { cast: { b: "palm", c: "greatArm", f: [40, 9], places: true }, steps: [
      { says: "A chain takes places", acts: ["grab:c:f", "grab:b:c"] },
      { says: "Held, none does", acts: ["grab:me:b"] },
      { says: "And all keep their grip", acts: ["end"] },
    ] },
    metal: { cast: { b: "greatArm", f: [40, 9], places: true }, steps: [
      { says: "A hand takes places", acts: ["grab:b:f"] },
      { says: "Held, it takes none", acts: ["grab:me:b"] },
      { says: "Let go: still none", acts: ["drop:me"] },
    ] },
  },
  ticklishBit: {
    as: { cast: { b: "palm", f: [24, 9], box: 7, deck: true }, steps: [
      { says: "Every hand holds", acts: ["grab:b:box", "grab:me:f"], arrow: null },
      { says: "Let go: all do", acts: ["drop:me"] },
      { says: "As many, and one", acts: [], hands: true },
    ] },
    own: { cast: { b: "palm", f: [24, 9], box: 7, deck: true }, steps: [
      { says: "Every hand holds", acts: ["grab:b:box", "grab:me:f"], arrow: null },
      { says: "Let go: all do", acts: ["drop:me"], hands: true },
      { says: "The container stays", acts: ["end"], now: { me: "gone", b: "gone" } },
    ] },
    metal: { cast: { b: "palm", f: [24, 9], g: [24, 9], deck: true }, steps: [
      { says: "Every hand holds", acts: ["grab:b:g", "grab:me:f"], arrow: null },
      { says: "Let go: ships hurt", acts: ["drop:me"], during: true, hits: ["f", "g"] },
      { says: "As many, and one", acts: [], hands: true },
    ] },
  },
  nip: {
    as: { cast: { w: 0, deck: true, blood: 40 }, steps: [
      { says: "Grab an unguarded bay", acts: ["grab:me:w"], during: true },
      { says: "A wound, new hands", acts: [], hands: true },
      { says: "Turn ends: it bleeds", acts: ["end"], during: true, now: { me: "gone" } },
    ] },
    own: { cast: { w: 3, deck: true, blood: 40 }, steps: [
      { says: "Grab a wound", acts: ["grab:me:w"], during: true },
      { says: "Doubled, new hands", acts: [], hands: true },
      { says: "Turn ends: it bleeds", acts: ["end"], during: true },
    ] },
    metal: { cast: { b: "palm", f: [24, 3], deck: true }, steps: [
      { says: "Grab a caught ship", acts: ["grab:b:f", "grab:me:f"], during: true },
      { says: "New hands come", acts: [], hands: true },
      { says: "Let go: it bleeds", acts: ["drop:me", "drop:b", "end"], during: true, hits: ["f"], now: { me: "gone", b: "gone" } },
    ] },
  },
  dinnerGong: {
    as: { cast: { b: "palm", f: [24, 9], g: [24, 9], box: 7, blow: { by: "g", ns: [4], at: "box" } }, steps: [
      { says: "Another hand holds", acts: ["grab:b:f"] },
      { says: "A container is hit", acts: ["end"], during: true, arrow: ["g", "box"], hits: ["box"] },
      { says: "Others squeeze again", acts: [], arrow: ["b", "f"], hits: ["f"], since: "block" },
    ] },
    own: { cast: { b: "palm", g: [24, 9], box: 7, w: 9, blow: { by: "g", ns: [4], at: "box" } }, steps: [
      { says: "Another hand holds", acts: ["grab:b:w"] },
      { says: "A container is hit", acts: ["end"], during: true, arrow: ["g", "box"], hits: ["box"] },
      { says: "The wound closes", acts: [], arrow: ["b", "w"], hits: ["w"], since: "block" },
    ] },
    metal: { cast: { b: "palm", f: [24, 9], g: [24, 9], box: 9, blow: { by: "g", ns: [4, 4], at: "box" } }, steps: [
      { says: "Two blows will come", acts: ["grab:b:f"], arrow: null },
      { says: "Only the first comes", acts: ["end"], during: true, arrow: ["g", "box"], hits: ["box"] },
      { says: "Others squeeze again", acts: [], arrow: ["b", "f"], hits: ["f"], since: "block" },
    ] },
  },
  // It holds the ship that strikes, for what stands in front of the bay would take of the blow, and nobody could see that the wound is half of it.
  softSpot: {
    as: { cast: { f: [24, 9], w: 0, blow: { by: "f", ns: [12], at: "w", blunt: true } }, steps: [
      { says: "Hold anything", acts: ["grab:me:f"] },
      { says: "A blunt blow comes", acts: ["end"], during: true, arrow: ["f", "w"] },
      { says: "A wound of half", acts: [], arrow: null },
    ] },
    own: { cast: { f: [24, 9], w: 0, blow: { by: "f", ns: [12], at: "w", blunt: true }, deck: true }, steps: [
      { says: "A blunt blow comes", acts: ["grab:me:f", "end"], during: true, arrow: ["f", "w"] },
      { says: "A wound of half", acts: [], arrow: null },
      { says: "And one more hand", acts: [], arrow: null, hands: "more" },
    ] },
    metal: { cast: { f: [40, 9], g: [24, 9], w: 0, blow: { by: "f", ns: [12], at: "w", blunt: true } }, steps: [
      { says: "A blunt blow comes", acts: ["grab:me:g", "end"], during: true, arrow: ["f", "w"] },
      { says: "A wound of half", acts: [], arrow: null },
      { says: "The ship bleeds, too", acts: ["end"], during: true, arrow: null, hits: ["f"] },
    ] },
  },
  fatLip: {
    as: { cast: { f: [24, 9], box: 5, blow: { by: "f", ns: [4], at: "box" } }, steps: [
      { says: "Hold a container", acts: ["grab:me:box"] },
      { says: "A blow: it grows", acts: ["end"], during: true, arrow: ["f", "box"], hits: ["box"] },
      { says: "Throw it back", acts: ["throw:box:f"], during: true, hits: ["f"] },
    ] },
    own: { cast: { b: "palm", f: [24, 9], box: 5 }, steps: [
      { says: "Hold it with another", acts: ["grab:me:box", "grab:b:box"] },
      { says: "It grows each turn", acts: ["end"], during: true, hits: ["box"] },
      { says: "Throw it", acts: ["throw:box:f"], during: true, hits: ["f"] },
    ] },
    metal: { cast: { f: [24, 9], box: 5, blow: { by: "f", ns: [4], at: "box" } }, steps: [
      { says: "Hold a container", acts: ["grab:me:box"] },
      { says: "A blow: it grows", acts: ["end"], during: true, arrow: ["f", "box"], hits: ["box"] },
      { says: "The striker loses, too", acts: [], arrow: ["box", "f"], hits: ["f"] },
    ] },
  },
  neverLetGo: {
    as: { cast: { b: "palm", f: [3, 9], box: 7 }, steps: [
      { says: "A fight is won", acts: ["grab:b:f", "end"], now: { f: "wreck" } },
      { says: "Next fight: holds one", acts: ["next"], now: { b: "gone", f: "here" } },
      { says: "Throw it at once", acts: ["throw:box:f"], during: true, hits: ["f"] },
    ] },
  },
  bigLoudOne: {
    as: { cast: { f: [36, 9], box: 7 }, steps: [
      { says: "Grab it", acts: ["grab:me:box"] },
      { says: "Throw it at once", acts: ["throw:box:f"] },
      { says: "Lands as turn ends", acts: ["end"], during: true, arrow: ["box", "f"], hits: ["f"] },
    ] },
    own: { cast: { f: [36, 9], g: [30, 9], box: 7 }, steps: [
      { says: "Grab it", acts: ["grab:me:box"] },
      { says: "Throw it at once", acts: ["throw:box:f"] },
      { says: "It hits every ship", acts: ["end"], during: true, arrow: null, hits: ["f", "g"] },
    ] },
    metal: { cast: { f: [36, 9], box: 7, blow: { by: "f", ns: [6] } }, steps: [
      { says: "Grab it", acts: ["grab:me:box"] },
      { says: "Throw it at once", acts: ["throw:box:f"] },
      { says: "It hits: no blow", acts: ["end"], during: true, arrow: ["box", "f"], hits: ["f"] },
    ] },
  },
  churchOrgan: {
    as: { cast: { f: [36, 9], box: 7, s: 7, t: 7, all: true }, steps: [
      { says: "Hold a container", acts: ["grab:me:box", "end"], arrow: null },
      { says: "Throw it: all follow", acts: ["throw:box:f"], during: true, hits: ["f"] },
      { says: "Your bays are empty", acts: [] },
    ] },
    own: { cast: { f: [18, 9], box: 7, s: 7, t: 7, all: true }, steps: [
      { says: "Hold a container", acts: ["grab:me:box", "end"], arrow: null },
      { says: "Throw it: all follow", acts: ["throw:box:f"], during: true, hits: ["f"], now: { f: "wreck" } },
      { says: "It breaks: all back", acts: [] },
    ] },
    metal: { cast: { b: "palm", f: [60, 9], g: [3, 9], box: 7, s: 7, all: true }, steps: [
      { says: "Stow a wreck", acts: ["grab:b:g", "grab:me:box", "end", "stow:g"], arrow: null, now: { g: "wreck" } },
      { says: "Throw: all follow", acts: ["throw:box:f"], during: true, hits: ["f"], now: { g: "gone" } },
      { says: "Nothing is left", acts: [] },
    ] },
  },
  jackInTheBox: {
    as: { cast: { b: "palm", f: [24, 9], box: 7, lies: true, deck: true }, steps: [
      { says: "Another hand holds", acts: ["grab:b:box", "end"], arrow: null },
      { says: "Throw it: it breaks", acts: ["throw:box:f"], during: true, hits: ["f"], now: { me: "here" } },
      { says: "This hand comes out", acts: [] },
    ] },
    own: { cast: { b: "palm", f: [24, 9], box: 5, lies: true, deck: true, blow: { by: "f", ns: [6], at: "box" } }, steps: [
      { says: "Another hand holds", acts: ["grab:b:box"], arrow: null },
      { says: "A blow breaks it", acts: ["end"], during: true, arrow: ["f", "box"], hits: ["box"], now: { me: "here", b: "gone" } },
      { says: "It holds the striker", acts: [] },
    ] },
    metal: { cast: { b: "palm", f: [3, 9], g: [24, 9], lies: true, deck: true }, steps: [
      { says: "Another hand grabs", acts: ["grab:b:f"] },
      { says: "The ship breaks", acts: ["end"], during: true, hits: ["f"], now: { f: "wreck", me: "here" } },
      { says: "This hand comes out", acts: [] },
    ] },
  },
  boa: {
    as: { cast: { f: [40, 20] }, steps: [
      { says: "First turn", acts: ["grab:me:f", "end"], during: true, arrow: ["me", "f"], hits: ["f"] },
      { says: "Next turn: twice", acts: ["end"], during: true, arrow: ["me", "f"], hits: ["f"] },
      { says: "Then four times", acts: ["end"], during: true, arrow: ["me", "f"], hits: ["f"] },
    ] },
    own: { cast: { f: [16, 20], g: [40, 20] }, steps: [
      { says: "Squeeze: it breaks", acts: ["grab:me:f", "end", "end"], during: true, arrow: ["me", "f"], hits: ["f"], now: { f: "wreck" } },
      { says: "Grab the next ship", acts: ["grab:me:g"] },
      { says: "Four times at once", acts: ["end"], during: true, arrow: ["me", "g"], hits: ["g"] },
    ] },
    metal: { cast: { f: [60, 30] }, steps: [
      { says: "Hold: no squeeze yet", acts: ["grab:me:f", "end"], arrow: null },
      { says: "Its grip doubles", acts: ["end"], arrow: null },
      { says: "Let go: all, twice", acts: ["drop:me"], during: true, hits: ["f"] },
    ] },
  },
  bilgePump: {
    as: { cast: { f: [40, 9], blood: 20, deck: true }, steps: [
      { says: "Under half your blood", acts: ["grab:me:f"] },
      { says: "One hand more comes", acts: ["end"], hands: "more" },
      { says: "And again next turn", acts: ["end"], hands: "more" },
    ] },
    metal: { cast: { f: [24, 9], box: 7, w: 9, blood: 4 }, steps: [
      { says: "It is out", acts: ["grab:me:w"] },
      { says: "Blood out: one thrown", acts: ["end"], during: true, arrow: ["box", "f"], hits: ["f"] },
      { says: "You live", acts: [] },
    ] },
  },
  lap: {
    as: { cast: { p: "colin", w: 9 }, steps: [
      { says: "Hold a person", acts: ["grab:me:p"] },
      { says: "What they do: twice", acts: ["end"], during: true, arrow: ["p", "w"], hits: ["w"] },
      { says: "And again next turn", acts: ["end"], during: true, arrow: ["p", "w"], hits: ["w"] },
    ] },
    own: { cast: { p: "usher", q: "colin", w: 9 }, steps: [
      { says: "Hold a person", acts: ["grab:me:p"] },
      { says: "Next turn, another", acts: ["end", "grab:me:q"] },
      { says: "Both do it twice", acts: ["end"], during: true, arrow: ["q", "w"], hits: ["w"] },
    ] },
    metal: { cast: { b: "greatArm", f: [60, 20], p: "tam" }, steps: [
      { says: "Hold a person", acts: ["grab:b:f", "grab:me:p", "end", "end"], arrow: null },
      { says: "What they do: twice", acts: ["end"], during: true, arrow: ["p", "f"], hits: ["f"], by: "p" },
      { says: "They ask for nothing", acts: [], arrow: null },
    ] },
  },
  // Somebody aboard, by the name she has in a fight. `me` is a hand like any other.
  qagnieszka: { as: { cast: { me: "palm", p: "agnieszka", w: 9, blood: 40 }, steps: [
    { says: "A wound", acts: [], arrow: null },
    { says: "A hand on it", acts: ["grab:me:w"], arrow: ["me", "w"] },
    { says: "It does not bleed", acts: ["end"], during: true, arrow: ["me", "w"], hits: ["w"] },
  ] } },
  qifeoma: { as: { cast: { me: "palm", p: "ifeoma", f: [40, 9], blow: { by: "f", ns: [8] } }, steps: [
    { says: "Hold a ship", acts: ["grab:me:f"] },
    { says: "Next turn, do nothing", acts: ["end"], arrow: null },
    { says: "Nor does any ship", acts: ["end"], during: true, arrow: ["me", "f"], hits: ["f"] },
  ] } },
  qsixtieth: { as: { cast: { me: "palm", p: "sixtieth", f: [40, 9], blow: { by: "f", ns: [8] }, deck: true }, steps: [
    { says: "It will strike", acts: ["grab:me:f"] },
    { says: "Let go: no blow", acts: ["drop:me"], arrow: null },
    { says: "Next turn it strikes", acts: ["end"], arrow: null, now: { me: "gone" } },
  ] } },
  qlunt: { as: { cast: { me: "palm", b: "palm", p: "lunt", f: [40, 14] }, steps: [
    { says: "First hand: 2 more", acts: ["grab:me:f"] },
    { says: "The next: as usual", acts: ["grab:b:f"] },
    { says: "Both squeeze", acts: ["end"], during: true, arrow: null, hits: ["f"] },
  ] } },
  qbernadette: { as: { cast: { me: "palm", p: "bernadette", f: [24, 14], g: [40, 14] }, steps: [
    { says: "One hand catches it", acts: ["grab:me:f"], caught: ["f"] },
    { says: "And throws it", acts: ["throw:f:g"], during: true, hits: ["g"], now: { f: "wreck" } },
    { says: "Its wreck drifts", acts: [], arrow: null },
  ] } },
  qnorm: { as: { cast: { me: "palm", b: "palm", c: "palm", p: "norm", f: [40, 14], box: 7 }, steps: [
    { says: "Hold a ship", acts: ["grab:b:f", "grab:c:f", "grab:me:box"], arrow: null },
    { says: "Throw: all squeeze", acts: ["end", "throw:box:f"], during: true, hits: ["f"] },
    { says: "And again", acts: ["end"], during: true, arrow: null, hits: ["f"] },
  ] } },
  qlucian: { as: { cast: { me: "palm", p: "lucian", f: [40, 9], g: [40, 9], blow: { by: "g", ns: [8] } }, steps: [
    { says: "Grab a ship", acts: ["grab:me:f"] },
    { says: "The other strikes it", acts: ["end"], during: true, arrow: ["g", "f"], hits: ["f"], by: "g" },
    { says: "Then you again", acts: [], arrow: null },
  ] } },
  qpetty: { as: { cast: { me: "palm", p: "petty", f: [40, 9], w: 0, blow: { by: "f", ns: [8], at: "w" }, deck: true }, steps: [
    { says: "A blow will come", acts: [], arrow: ["f", "w"] },
    { says: "It pays a container", acts: ["end"], arrow: null, now: { me: "gone", box: "here" } },
    { says: "That stops the next", acts: ["end"], during: true, arrow: ["f", "box"], hits: ["box"] },
  ] } },
  qmaud: { as: { cast: { me: "palm", b: "palm", p: "maud", f: [40, 9], deck: true }, steps: [
    { says: "Two empty hands", acts: [] },
    { says: "Both hit, unasked", acts: ["end"], during: true, arrow: ["me", "f"], hits: ["f"] , now: { me: "gone", b: "gone" } },
    { says: "New hands come", acts: [], arrow: null, hands: true },
  ] } },
  // Hands that hold hands.
  fingerLadder: {
    as: { cast: { f: [40, 14] }, steps: [
      { says: "Hold a ship", acts: ["grab:me:f"] },
      { says: "Three Fingers climb on", acts: [], arrow: null },
      { says: "Only the last lets go", acts: ["end"], arrow: null },
    ] },
    own: { cast: { f: [40, 14] }, steps: [
      { says: "Three Fingers climb on", acts: ["grab:me:f"] },
      { says: "The last lets go", acts: ["end"], arrow: null },
      { says: "Another climbs on", acts: [], arrow: null },
    ] },
  },
  graspReflex: {
    as: { cast: { b: "palm", c: "palm", f: [40, 14], deck: true }, steps: [
      { says: "Put it on a hand", acts: ["grab:b:f", "grab:me:b"], hands: true },
      { says: "A new hand comes", acts: [], arrow: null, hands: true },
      { says: "Another joins, another comes", acts: ["grab:c:me"], hands: true },
    ] },
    metal: { cast: { b: "palm", c: "palm", f: [40, 14], deck: true }, steps: [
      { says: "Put it on a hand", acts: ["grab:b:f", "grab:me:b"], hands: true },
      { says: "It hurts the ship", acts: [], arrow: ["me", "f"], hits: ["f"] },
      { says: "Another joins: harder", acts: ["grab:c:me"], during: true, hits: ["f"] },
    ] },
  },
  tugOfWar: {
    as: { cast: { b: "palm", c: "palm", f: [40, 9] }, steps: [
      { says: "One holds the ship", acts: ["grab:b:f"] },
      { says: "The others hold on", acts: ["grab:me:b", "grab:c:me"], arrow: ["c", "me"], caught: ["f"] },
      { says: "All of them squeeze", acts: ["end"], during: true, arrow: ["b", "f"], hits: ["f"] },
    ] },
  },
  trapeze: {
    as: { cast: { b: "palm", c: "palm", f: [24, 14], g: [40, 14] }, steps: [
      { says: "A chain on a ship", acts: ["grab:b:f", "grab:c:b", "grab:me:c"], arrow: ["me", "c"] },
      { says: "It swings over", acts: ["use:me:g"], arrow: ["me", "g"] },
      { says: "Nobody has let go", acts: ["end"], during: true, arrow: ["b", "g"], hits: ["g"] },
    ] },
    own: { cast: { b: "greatArm", f: [6, 14], g: [40, 14] }, steps: [
      { says: "A chain on a ship", acts: ["grab:b:f", "grab:me:b"] },
      { says: "The ship breaks", acts: ["end"], during: true, arrow: ["b", "f"], hits: ["f"] },
      { says: "It has the next", acts: [], arrow: ["b", "g"], hits: ["g"] },
    ] },
    metal: { cast: { b: "greatArm", f: [20, 6], g: [60, 14] }, steps: [
      { says: "Catch a ship", acts: ["grab:b:f", "grab:me:b"], caught: ["f"] },
      { says: "Swing at another", acts: ["use:me:g"], during: true, arrow: ["f", "g"], hits: ["g"] },
      { says: "Now it holds that", acts: [], arrow: ["b", "g"] },
    ] },
  },
  armInArm: {
    as: { cast: { b: "palm", c: "palm", f: [40, 14], w: 0, blow: { by: "f", ns: [9], at: "w" } }, steps: [
      { says: "A blow will come", acts: ["grab:b:f"], arrow: null },
      { says: "Put hands on it", acts: ["grab:me:b", "grab:c:me"], arrow: ["c", "me"] },
      { says: "Little gets through", acts: ["end"], during: true, arrow: ["f", "w"] },
    ] },
    own: { cast: { b: "palm", c: "palm", f: [40, 14], w: 0, blow: { by: "f", ns: [9], at: "w" } }, steps: [
      { says: "A blow will come", acts: ["grab:b:f"], arrow: null },
      { says: "Put hands on it", acts: ["grab:me:b", "grab:c:me"], arrow: ["c", "me"] },
      { says: "The rest goes back", acts: ["end"], during: true, arrow: ["me", "f"], hits: ["f"] },
    ] },
  },
  crackTheWhip: {
    as: { cast: { b: "palm", c: "palm", f: [40, 14], g: [60, 14] }, steps: [
      { says: "Make a chain", acts: ["grab:b:f", "grab:me:b", "grab:c:me"], arrow: ["c", "me"] },
      { says: "Fling its last hand", acts: ["use:me:g"], during: true, arrow: ["c", "g"], hits: ["g"] },
      { says: "It holds that ship", acts: [], arrow: ["c", "g"] },
    ] },
  },
  qoksana: { as: { cast: { me: "palm", b: "palm", c: "palm", p: "oksana", f: [40, 14], deck: true }, steps: [
    { says: "Hold a ship", acts: ["grab:b:f"] },
    { says: "A hand on it", acts: ["grab:c:b", "grab:me:c"], arrow: ["me", "c"] },
    { says: "All in one place", acts: ["end"], arrow: null, hands: true },
  ] } },
  qachille: { as: { cast: { me: "palm", b: "palm", c: "palm", p: "achille", f: [60, 14] }, steps: [
    { says: "Hold a ship", acts: ["grab:b:f"] },
    { says: "A hand on it", acts: ["grab:c:b", "grab:me:c"], arrow: ["me", "c"] },
    { says: "All their grip", acts: ["end"], during: true, arrow: ["b", "f"], hits: ["f"] },
  ] } },
  qdot: { as: { cast: { me: "palm", b: "palm", p: "dot", f: [24, 2], g: [60, 14] }, steps: [
    { says: "Catch a ship", acts: ["grab:me:f", "grab:b:f"], arrow: ["me", "f"], caught: ["f"] },
    { says: "Throw it", acts: ["end", "throw:f:g"], during: true, hits: ["g"] },
    { says: "It is whole: again", acts: ["throw:f:g"], during: true, hits: ["g"] },
  ] } },
  qtariq: { as: { cast: { me: "palm", b: "palm", c: "palm", p: "tariq", f: [90, 14], box: 8, s: 8, t: 8 }, steps: [
    { says: "The first: half", acts: ["grab:me:box", "grab:b:s", "grab:c:t", "end", "throw:box:f"], during: true, hits: ["f"], now: { box: "gone" } },
    { says: "The second: three times", acts: ["throw:s:f"], during: true, hits: ["f"], now: { s: "gone" } },
    { says: "And then four times", acts: ["throw:t:f"], during: true, hits: ["f"], now: { t: "gone" } },
  ] } },
  qharoldIris: { as: { cast: { me: "palm", b: "palm", c: "palm", p: "haroldIris", f: [90, 60] }, steps: [
    { says: "Two hands on it", acts: ["grab:b:f", "grab:me:f"] },
    { says: "Each has both grips", acts: ["end"], during: true, arrow: null, hits: ["f"] },
    { says: "A third spoils it", acts: ["grab:c:f", "end"], during: true, arrow: null, hits: ["f"] },
  ] } },
};
