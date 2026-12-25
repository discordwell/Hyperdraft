// How a blow is told, by its size (beats.tsx tells it, rail/ draws it). A blow has four sizes, and its number, its
// star, how far it throws, how long it is held and whether the land shakes all go by the one it has. What a carriage
// throws is its own: iron, steam, shot or embers.

import { KINDS } from "../mechanics/train/cards.ts";
import { flatActs } from "../mechanics/types.ts";

/** A scratch (to 5), a hit (to 14), a heavy blow (to 29), and a crushing one (30 and more, or what fells). */
export type Size = 0 | 1 | 2 | 3;
/** The least of a hit, of a heavy blow and of a crushing one. */
const LEAST = [6, 15, 30] as const;

export const sizeOf = (n: number, fells = false): Size => (fells || n >= LEAST[2] ? 3 : n >= LEAST[1] ? 2 : n >= LEAST[0] ? 1 : 0);

/** How much of the shell's fullest blow each size is (game.ts Beat "hit" `force`): the land shakes for the last two. */
const FORCE: Readonly<Record<Size, number>> = { 0: 0, 1: 0, 2: 0.35, 3: 0.8 };
/** One that is crushing because it fells, not by its number. */
const FELLS = 0.55;

/** What a hit's beat says of its size. */
export function weightOf(n: number, fells = false): { readonly force?: number; readonly light?: true } {
  const size = sizeOf(n);
  if (fells) return { force: Math.max(FELLS, FORCE[size]) };
  return size === 0 ? { light: true } : FORCE[size] === 0 ? {} : { force: FORCE[size] };
}

/** The size a hit's beat has been given. */
export const sizeTold = (b: { readonly amount: number; readonly force?: number }): Size => (b.force === undefined ? sizeOf(b.amount) : b.force >= FELLS ? 3 : 2);

/** What crosses from the train to a foe. */
export type Shot = "iron" | "steam" | "shot" | "ember";

/** The cards that throw a handful. */
const HANDFUL: ReadonlySet<string> = new Set(["buckshot", "rivet_gun"]);
/** What runs on no Heat, and is steam as it is painted. */
const BLOWS_STEAM: ReadonlySet<string> = new Set(["whistle_stop"]);

/** What a kind of card throws: ash and fire embers, what runs on Heat steam, a gun of many barrels a handful of shot, anything else iron: which flies for no card that strikes, for each of those has a thing of its own (flung.ts). */
export function shotOf(kind: string | null): Shot {
  const k = (KINDS as Readonly<Record<string, (typeof KINDS)[keyof typeof KINDS] | undefined>>)[kind ?? ""];
  if (k === undefined) return "iron";
  if (HANDFUL.has(kind!)) return "shot";
  if (BLOWS_STEAM.has(kind!)) return "steam";
  if (k.paint === "ash") return "ember";
  return flatActs([...k.played[0], ...k.coupled[0]]).some((a) => a.do === "heat" || (a.do === "spend" && a.what === undefined)) ? "steam" : "iron";
}

/** What is left of a blow lands so long after her Block has begun to give, its number, its knock and its sound with it, in ms at any speed. */
export const TEARS_MS = 70;

/** How long before its blow lands a shot leaves, in ms at Normal: it is on its way for the last of a carriage's wind-up. */
export const SHOT_MS = 95;

/**
 * A copy of her carriage gives its share of the hit (rail/copies.ts), in ms at Normal: each so long after the one before
 * it; it glows before its share leaves it, and that lands on Daisy; and so long after the last of them its caster's own blow.
 */
export const GIVES = { each: 90, leaves: 120, lands: 400, blow: 170 } as const;

/** How long a machine takes from its brake to its blow (rail/drives.ts), in ms at Normal: no longer than any other foe's way to the train and his blow. */
export const DRIVES_MS = 330;
/** How long after one hatch of the Devil's kitchens the next flies up (rail/diner.ts), in ms at Normal. */
export const HATCH_MS = 70;
/** He drops back along her whole train at half his health, in ms at Normal: so long he points at it, and so long his train is on its way. */
export const DROPS_BACK_MS = { points: 320, drops: 1250 } as const;
/**
 * He in the moon puts it out at half his health (rail/lamp.ts), in ms at Normal: his fist goes up and comes down with the cord,
 * from there on the dark goes out from him over the moon and then the land, and it stands so a moment.
 */
export const LAMP_OUT_MS = { pulls: 300, goes: 460, stands: 320 } as const;
/** How long any other foe's way to the train and his wind-up take, and how long one who throws a rope stands as he threw it, in ms at Normal. */
export const WINDS_MS = 240;
export const ROPES_MS = 250;
/** How long a carriage a hook has closed on hangs askew on the train before it is reeled in, and how long the turn waits on it, in ms at Normal. */
export const HANGS_MS = 190;
export const HOOKED_MS = 300;

/**
 * Beaten, a foe keeps his plate this long from the blow's contact, his health run out on it, and then it falls off as he
 * goes, in ms at Normal (2026-12-23, as asked: "the plate stays 260 ms from contact, bar runs to 0 in 120, then it falls
 * off with him; signs of intent go first").
 */
export const PLATE_STAYS_MS = 260;
export const PLATE_FALLS_MS = 95;

/** How much Block each iron plate on the engine's side stands for, and how many there are at most. */
const PLATE = 3;
export const PLATES = 6;
export const platesFor = (block: number): number => Math.min(PLATES, Math.ceil(Math.max(0, block) / PLATE));
/** How long a plate falls before it sits on her side, in ms at any speed (rail/plates.ts), the clink with it. */
export const PLATE_SITS_MS = 130;

/** How long a card laid takes from the hand that lets it go down onto its flatcar, in ms at Normal. */
export const LAYS_MS = 110;

/** How long after its cue a carriage that couples has come down onto its flatcar, in ms at Normal, the clank with it. */
export const DROPS_MS = 190;

/** When each of Doctor Sulfur's six bottles goes off, ms from his fall on (rail/falls.ts). */
export const POPS_MS = [260, 380, 500, 620, 740, 860] as const;
/** The Riverboat Queen calls her bet off at two thirds of her health (rail/pot.ts), at Normal: how long her chips take back over onto her own deck, when she has done laughing and sets the next one down, and when that is over. */
export const NEW_GAME_MS = { rakes: 480, sets: 1000, all: 1450 } as const;
/** When the train is into the house, from the cue that sets it going (beats.tsx), ms. */
export const RAMS_MS = 150;
/** How long the Town gathers itself before the house goes, how long that flies, and how long it falls, ms (beats.tsx holds the page for them). */
export const HOUSE_MS = { heaves: 600, flies: 650, falls: 230, lands: 600 } as const;
/** When the Town is back on its wheels, from the start of its heave. */
export const TOWN_DROPS_MS = 1340;

/**
 * A foe comes aboard: he strikes, goes back along the train over what lies between, and is down on his carriage `after` his
 * blow; or, with no blow, `leaps` there from the ground. What comes next (his Strength) is seen once he stands there: after a
 * blow it waits `waits`, and the shell's own time for a striker's way home on top (timing.ts `RETURN_MS`). In ms.
 */
export const BOARDS = { after: 480, waits: 350, leaps: 210 } as const;
