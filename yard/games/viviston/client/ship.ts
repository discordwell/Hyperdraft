// The one seam between the game and her body. The game tells her what she is (`Told`) and asks her where things are
// (`Answers`). Which body stands behind it is said at the end of this file, and no page, no chart and no fight knows.

import type { Dead } from "../ship/dead.ts";
import type { Part } from "../ship/part.ts";
import { grown } from "../ship/her.ts";
import { whale } from "../look/index.ts";
import { wanted } from "../look/wanted.ts";
import type { Observation } from "../rules/observe.ts";
import type { Arms, Spot } from "./fight/arms-types.ts";
import type { Dent } from "./fight/bends.ts";

export type { Origin, Part } from "../ship/part.ts";

/** A place in the window, in its own pixels, and half as wide as what is there. */
export type Mark = Spot & { readonly r: number };

/** All of her from the side, in the window's own pixels: her middle, and how long she is. */
export type Seat = { readonly at: Spot; readonly long: number };
/** Where she is seen, in the window's own pixels: all of her from the side, or one part of her close by. */
export type View =
  | ({ readonly is: "whole" } & Seat)
  | { readonly is: "close"; readonly part: string; readonly at: Spot; /** 1 is ordinary. */ readonly near: number; /** One length of hers takes this many pixels at the most. */ readonly most: number };

/** What there is to be seen, in places of the window. */
export type Sees = {
  /** What is pointed at or taken up, or where she has just been struck. */ readonly near?: Spot | null;
  /** The ships that are there: the one that strikes next is the first, those that will not strike come last. `onto`: the rib that one will hit. None: they are gone. Left out: there is no fight, and she may get tired. */ readonly ships?: readonly { readonly id: string; readonly at: Spot; readonly onto?: Spot }[];
  /** It comes out of the dark, and she has eyes for nothing else. */ readonly all?: Spot | null;
};
/** What she is told, in the game's own words. Only what has changed is named: all else stays as it was told last. */
export type Told = {
  /** All that is on her, by id: `box:3` a container in the third rack, `card:s4`, `person:pim`, `arm:0`, `maybe` what is only thought of, `way` how far she has come. Each says itself where it sits, how far it has grown, and whether it is lit or out of sight. */
  readonly parts?: readonly Part[];
  /** How far these of her ribs stand open, 0 whole to 1. Rib 0 is by the bow, 4 by the stern. */
  readonly wounds?: Readonly<Record<number, number>>;
  /** How open each of her ribs will be once this turn has ended, by a blow that is still to come: that wound lies there already, dark. 0: none comes there. */
  readonly comes?: readonly number[];
  /** What of her is lit now, by id, and how brightly, 0 to 1: `rib:4` that what is held can stand before, `box:3` that a hand can take, and most of all the one that is meant. What is not named is not lit. For a body that rests its hands (`rests`). */
  readonly lights?: Readonly<Record<string, number>>;
  /** Her own arms hang under her. False: they are at work, and are drawn as `Arms`. */
  readonly hang?: boolean;
  /** The edges of her empty racks are seen, for there is room in them. False: the run is over, and nothing will be put there. */
  readonly racks?: boolean;
  readonly view?: View;
  /** While she goes from page to page she is drawn as if she stood there, and carried from there to where she is seen; what is asked of her places is answered for `view` all the while. `null`: she is drawn where she is. For a body that is drawn whole. It stays as it was told last (asked for so, 2026-12-24). */
  readonly drawn?: Seat | null;
  /** She is dead, and how far it has come with her; null: she lives. */
  readonly dead?: Dead | null;
  /** Something struck her there just now, and it costs her so much blood. `room`: so many seconds until she is struck again, and has to lie level; left out, as long as she needs. `null`: the turn is over, and if she still swings she comes home at once. */
  readonly struck?: { readonly at: Spot; readonly harm: number; readonly room?: number; /** It was a blunt one and leaves no wound: that way it pushes her, so long as 1. The leaf over that place is knocked in and springs back (asked for so, 2026-12-23). */ readonly push?: Spot } | null;
  /** Something heavy was set down on her or in her just now: so far she goes down under it, in points of a page 1728 wide, and comes home (asked for so, 2026-12-24). */
  readonly dips?: number;
  /** The doors over the bay that is nearest to `x` rise for what she swallows there, and shut behind it; it is inside in `lead` seconds (asked for so, 2026-12-24). */
  readonly swallows?: { readonly x: number; readonly lead: number };
  /** She draws back for `lead` seconds and goes forward into what is held before her brow, by so many dots of the page, and comes home (asked for so, 2026-12-24). */
  readonly runs?: { readonly lead: number; readonly far: number };
  /** She beats her tail, once. */
  readonly beats?: true;
  /** Lamps in two of her bays at the most, each in the one nearest to `x`, and how bright. They stay as they were told last. */
  readonly lamps?: readonly { readonly x: number; readonly on: number }[];
  /** A hand has one of her containers: how far out of its rack, 0 to 1, and rolled how far, in turns. It stays as it was told last. */
  readonly handled?: { readonly box: string; readonly out: number; readonly roll: number };
  /** These of her containers turn gold where they lie: 1 when the light has gone all over it, and it settles until 4. All that are not named are as they are painted. It stays as it was told last. */
  readonly golden?: Readonly<Record<string, number>>;
  /** These of her containers held a blow, and are dented there where they stand. All that are not named are whole. It stays as it was told last (asked for so, 2026-12-24). */
  readonly dented?: Readonly<Record<string, readonly Dent[]>>;
  /** The piece of a part, by the part's id, is being set into its seat on her strip: 0, a hand still has it and she does not draw it; up to 1, its foot has sunk in. All that are not named stand in theirs. It stays as it was told last. */
  readonly sinks?: Readonly<Record<string, number>>;
  /** The doors of her back stand open, as everywhere but in a fight; false: they are shut, and she is armoured from her tail to her brow. It stays as it was told last (asked for so, 2026-12-23). */
  readonly open?: boolean;
  /** These containers stand in another cubicle than their own just now, by its number: where an arm at a dock or a crane on the title has put them; null: a hand has it, and she does not draw it. It stays as it was told last, and in a fight none does (asked for so, 2026-12-23). */
  readonly stands?: Readonly<Record<string, number | null>>;
  /** They are seen to move there, and heard, or not heard; else they are at once as they should be. */
  readonly swings?: boolean | "unheard";
  /** Three of her arms sleep, each laid over the shut roof of a hold with its hand down her side: so on the title. It stays as it was told last (asked for so, 2026-12-26). */
  readonly naps?: boolean;
  /** So many racks she has: each is one of her cubicles, and what she has more of hangs under her stem. It stays as it was told last. */
  readonly hold?: number;
  /** What her eyes have to look at beside the pointer; null: nothing. It stays as it was told last. */
  readonly sees?: Sees | null;
  /** How hard a ship in her hands pulls at her, about 0 to 1: she goes up with it. It stays as it was told last. */
  readonly pulled?: number;
  /** How far she opens her mouth, 0 shut to 1. It stays as it was told last. */
  readonly gapes?: number;
};

/** What she answers. She moves, so it is asked again for every picture. */
export type Answers = {
  /** She is still being made, and is not seen. */
  coming(): boolean;
  /** Where a part is, by its id, or a rib: `rib:0`, where a blow lands and her wound opens; `meets:0` where a blow ends there that nothing stops, and `bleeds:0` where the number of its wound stands; `eye` her great one; `blows:0` the free hide over it, for the numbers of what lands there; `front:0` where that hangs which is held before it; `belly:0` her belly under it; `seat:3` where the piece of the fourth part that joins her stands on her strip; `cubicle:7` where a container stands that is in the cubicle with this number; `arm:2/5` where the third of five arms leaves her over her back, and `under:2/5` under her. null: she has none, or is not seen yet. `level`: where it is when no blow has moved her, for what is on its way there. `wide` and `high`: of a container, of a piece on her strip and of a seat there, how large it stands there; of `bleeds:0`, the room that is free for it. */
  place(id: string, level?: boolean): (Mark & { readonly wide?: number; readonly high?: number }) | null;
  /** Where an arm that hangs at this x grows out of her: the way out of her there, one long, and how dark her skin has become, 0 to 1. null: she has no body there.
   *  The x that comes back may be another one than was asked for, for a body whose arms stand in certain places only: whoever asks takes the one that comes back. */
  under(x: number): (Spot & { readonly nx: number; readonly ny: number; readonly tone: number }) | null;
  /** So many seconds ago the doors over her back began to fall: 0 while they stand open, and no end where they are shut without having moved. Whoever makes her passes it on, or the ships of a fight wait for nothing. */
  falls(): number;
  /** How far an arm that stands on her back there may have come up, 0 to 1: none does before the doors beside it stand. */
  grown(x: number): number;
  /** The part of her at this place in the window. */
  pick(x: number, y: number): string | null;
  /** The colour a container on her is painted. */
  paint(box: string): string | null;
  /** Settles when everything that is seen of her has come, or will not: before that her picture stands in her place (`first/stands.ts`). A body that has none leaves it out. */
  whole?(): Promise<void>;
  /** What she is drawn on: her shield is held round what is seen there. */
  canvas(): HTMLCanvasElement | null;
};

/** One of her containers on its way in one of her hands, or something that joins her or leaves her, in the window's pixels. */
export type Haul = {
  /** `box:3`, `card:c12`: as that is painted on her, and where it stands. Null: nothing of hers, and both its ends are said. */ readonly what: string | null;
  /** Null: its place in her; a name: the place of that in her, `box:5`, `cubicle:7`. */ readonly from: Spot | null; readonly to: Spot | string | null;
  /** What it looks like away from her, and how high it is there: on its way in it shrinks into its piece, and on its way out it grows. `src` null: its own piece, large (asked for so, 2026-12-23). */ readonly large?: { readonly src: string | null; readonly high: number } | { readonly src: string; /** Its longer side, and by how much it is turned there. */ readonly long: number; readonly turn: number };
  /** The same of its small end, for something she has not got any more; `leaves`: there it begins. */ readonly small?: { readonly src: string; readonly high: number; readonly leaves: boolean };
  /** How wide and how high a container is away from her, if not as in her. */ readonly size?: { readonly wide: number; readonly high: number };
  /** Which arm does it, of so many (`arm:2/5`), and where its hand is when it has nothing to do, and half of its palm. */ readonly arm: readonly [seat: number, among: number]; readonly rests?: Spot; readonly palm?: number;
  /** The hand has it already as it is first seen. */ readonly held?: boolean;
  /** How fast it goes, 1 as a weight goes. */ readonly pace?: number;
};
/** `stands`: it is where it is to be, and can be drawn there again; a piece then still sinks into her; `done`: the hand is home. `hurry`: something else is to be seen now; `end`: at once. */
export type Hauling = { readonly stands: Promise<void>; readonly done: Promise<void>; hurry(): void; end(): void };

export type Her = Answers & {
  /** An arm of hers moves one of her containers; null: she has no arm there, or is not seen. Left out, nothing of her is ever moved so (asked for so, 2026-12-23). */
  haul?(what: Haul): Promise<Hauling | null>;
  /** How the painting of her five cranes lies in the window just now, its dots times `k` and so far along and down: her back stands open and they stand on it. null: it is shut, or she is not seen (`look/standing.ts`). */
  cranes?(): { readonly k: number; readonly x: number; readonly y: number } | null;
  /** Settles when what is new on her is there to be looked at. */
  tell(what: Told): Promise<void>;
};

/** `goes`: now they do, and there they are in the window, from her stern on, each with the part it keeps. `at`: where the nth of them is since then; null before that, and where nothing moves. */
export type Loosens = { goes(from: readonly (Spot & { readonly part: string | null })[]): void; at(n: number): Spot | null; /** They are drawn. */ stands(): boolean };

/** A body that can stand behind the seam. */
export type HerBody = {
  /** Makes what of her can be made before she is asked for, in pieces short enough for a press between two. */
  prepare(): Promise<void>;
  /** Makes her in `host`, which fills the window. `still`: nothing of her moves by itself. */
  make(host: HTMLElement, how: { readonly still: boolean; readonly quality: "low" | "high" }): Her;
  /** Her arms at work, on canvases of their own at the end of `host`. */
  arms(host: HTMLElement): Arms;
  /** Each of her hands on a ship has a place of its own on the hull (`fight/grasp.ts`), and does not stand round it with the others. */
  readonly grasps?: boolean;
  /** Her free hands lie folded on her back, each over its own place, and do not hang under her (asked for so, 2026-12-23). */
  readonly rests?: boolean;
  /** Her containers stand in open bays, one at each rib: only the top one of a bay can be lifted, and that is the one that is taken, whichever of them is pointed at. All of them are on her, however many she has. */
  readonly stacks?: boolean;
  /** This run ends: her hands will leave her back, and float, or where it is won be held up (asked for so, 2026-12-23). */
  readonly loosens?: (of: Observation, phone: boolean, won: boolean) => Loosens;
  /** A hand keeps this part in its fist and works with it: how far from the heel of the hand its working end is then, in halves of a palm, and whether it goes round a hull or over it and ends beyond; null: with this one a hand is bare. */
  readonly tool?: (part: string) => { readonly long: number; readonly past: boolean } | null;
  /** A piece of a hull that broke, the `n`th of them, so long, about where the canvas stands now, `of` a ship of that kind; false while its picture is not here. */
  readonly shard?: (g: CanvasRenderingContext2D, n: number, long: number, of?: string) => boolean;
  /** Where the middle of her body stands from the middle of the room a page gives her, for her length. */
  readonly sits?: { readonly x: number; readonly y: number };
  /** How high she is for her length, arms and all; and how much higher she stands when she has come so far, 0 to 1. */
  readonly high: number;
  rise(far: number): number;
};

/** THE ONE LINE TO CHANGE for another body. */
export const body: HerBody = wanted ? whale : grown;
