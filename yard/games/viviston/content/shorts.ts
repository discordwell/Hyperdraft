// What a part does, short enough to stand under its hand: two lines at most with eight hands out, and never cut. It is the
// one thing that decides whether this hand is used now; the full rule (`parts/`) opens by pointing (asked for so by the lead,
// 2026-12-23). A number is printed from where the full rule has it, by the same `{x}`.

import type { Way } from "../rules/types.ts";
import { said } from "../fight/words.ts";
import { PARTS } from "./cards.ts";

/** `as` it is, and grown one way or both, where that is another thing to decide by. What is left out is said as before: both ways as the first of them. */
type Short = string | { readonly as: string; readonly own?: string; readonly metal?: string; readonly both?: string };

export const SHORTS: Readonly<Record<string, Short>> = {
  afterYou: { as: "Held a turn, it stops a ship", own: "A large load stops a ship longer", metal: "Held a turn, it stops a ship" },
  badBlood: "Closing wounds hurts every ship",
  bagOfBolts: { as: "Grabs all in a bay, or all that drifts", metal: "Throws a whole bay at every ship" },
  bigLoudOne: { as: "Lands late, adds all other throws", own: "Hits all ships, adds other throws" },
  bilgePump: "A container saves you while it holds",
  boa: { as: "Grips a ship {x:times} as hard each turn", metal: "Squeezes only when it lets go", both: "Squeezes only when it lets go" },
  bootScraper: { as: "Can't hold. + all grip that holds", own: "Can't hold. Stows what it breaks" },
  captainsChair: { as: "Its caught ship strikes per hand", own: "Caught ships strike per hand" },
  breastbone: { as: "Middle bay: a ship has half its pull", own: "At the middle bays half its pull", metal: "Middle bay: gains half a ship's pull", both: "Middle bays: gains half a ship's pull" },
  cargoVise: "Harder by what is beside its ship",
  churchOrgan: { as: "Throws all your containers along", metal: "Throws all that is in your bays along" },
  coatHooks: { as: "Catches alone, then a hand fewer", own: "Catches alone, then the next" },
  coldHands: "Never tires, +{each} as others let go",
  cork: { as: "Its wound neither bleeds nor closes", own: "Its wound grows, doesn't bleed", metal: "Drains wounds on both sides", both: "Drains wounds on both sides" },
  dinnerGong: "Struck, it makes others squeeze",
  dogLead: "Puts any ship in front of a bay",
  doorstop: "What it lets go of stays at that bay",
  everybodyPull: { as: "+{each} grip per hand without a place", own: "+{same} grip for each other hand there", metal: "+{stock} grip per {crates:word} containers aboard" },
  fatLip: "Blows make what it holds larger",
  finger: { as: "Takes no place, grabs only once", own: "Adds every other Finger's grip" },
  fishSlice: { as: "Cuts a wreck in half, both pay", own: "Cuts all wrecks in half, all pay" },
  frontDoor: { as: "Stops a blow, throws it back", own: "Stops blows, throws them back" },
  giveAHand: "Throws a hand at {x:times} grip",
  goodBoots: { as: "Squeezes as others let go, +{more}", own: "On a hand: squeezes it dry", metal: "Squeezes {x:times} as others let go" },
  goodRiddance: "+{each} grip per letting go, not the first",
  goodSilver: "+{x} hurt for each hand on its ship",
  greatArm: { as: "", own: "Takes one place after a turn", metal: "Squeezes a ship at once as well", both: "Squeezes a ship at once as well" },
  greenThumb: { as: "Each hand on it grows it by {x}", metal: "Its container grows {x}, {second}, {third}" },
  growingPains: "On a hand: becomes a copy",
  halfABridge: { as: "Hurt its ship, and the next is hurt", own: "Any hurt to a ship hurts its ship too" },
  handMeDown: { as: "Takes over, and a new hand comes", own: "Taking or stowing brings a hand" },
  hatStand: "On a hand: it takes no place",
  heaveHo: "Its throw: +{more} per other hand on it",
  holdStill: { as: "A ship it lets go of stays caught", metal: "Stops any ship, then a hand fewer" },
  hug: "Squeezes pull, not hull",
  hush: { as: "You win with all caught {turns:word} turns", own: "A ship caught {turns:word} turns is out" },
  idleHands: { as: "Empty, it stays, +{more} grip a turn", metal: "Stows, and gains {more} grip by it" },
  inTow: { as: "By your tail no hand takes a place", metal: "Near your tail no hand takes a place" },
  itStuck: "Holds at the end: stays for good",
  itchyPalm: { as: "+{more} grip each time it lets go", own: "+{stows} grip each time a hand stows" },
  jackInTheBox: { as: "Comes when a container breaks", metal: "Comes when a ship breaks, too" },
  kettleLid: "Stops the largest blow of its ship",
  lap: { as: "A person it holds helps you {x:times}", own: "Holds {two:word} people, who help {x:times}" },
  lastGasp: "At grip {last} it holds with {x}",
  letterbox: { as: "Once a fight it grabs a blow", own: "Grabs all of a ship's blows, once" },
  longNose: "Through all ships, and comes back",
  looseOne: "Hits any grabbed ship, +{more} a hand",
  midwife: "A wound it closes becomes a hand",
  milkTeeth: "Slipping brings {fingers:word} Fingers",
  mother: "On a hand: {x:times} the chain's grip",
  neverLetGo: "Holds on into the next fight",
  newborn: { as: "Gone when this fight is over", own: "While it holds, it strikes a ship" },
  niceGun: { as: "A wreck it holds strikes each turn", metal: "Containers strike each turn, too" },
  nip: "Wounds you for {wound}, {hands:word} hands come",
  oneWithButtons: "As it grabs, all others squeeze",
  palm: { as: "", own: "A pair on one ship: +{x} grip each", metal: "Hits for {hit:times} its grip", both: "Hits for {hit:times} its grip" },
  paperweight: "Any hand throws it, +{more} for each hit",
  phantomLimb: { as: "Never slips, holds on at grip {one}", own: "Never slips and keeps its grip" },
  pinkie: { as: "Takes no place while it holds", metal: "Never takes a place, and stays" },
  politeCough: { as: "{each:word} squeezes a hand on ships", metal: "Its squeezes go to different ships" },
  pouch: { as: "Stows in the turn it grabs", own: "Stows at once and stays rested", metal: "Stows at once, and mends it" },
  raw: { as: "+{each} grip for each free wound", own: "+{each} grip for each wound" },
  readingLamp: "Every blow goes where it holds",
  seam: "{x:times} its grip on a wound",
  secondBreakfast: "You get as blood what it squeezes",
  gullet: "Swallows its ship in two turns",
  droppedGuard: "It grabs, and every ship acts now",
  softSpot: "Blunt blows open a wound of half",
  sling: { as: "Throws in the turn it grabs", own: "Throws at once, and again", metal: "Throws at once, a caught ship too" },
  somebodysAnchor: "On a hand: throws the chain",
  sorryGun: "Hands that let go strike a ship",
  stillTicking: "Throws {x:times} as hard per turn held",
  sundayBest: { as: "Sends back the first blow on it", own: "Sends back a second blow", metal: "Sends first blows back, on all hands" },
  takeThis: "Throws a wound {x:times} as hard",
  tantrum: "What others let go of is thrown",
  teaUrn: "On a container, no hand tires",
  thickSkin: { as: "Grows a plate to match the blows", metal: "Grows a plate over more bays" },
  ticklishBit: "All let go with it, new hands come",
  tinOpener: { as: "Tears a wreck of {x} off a ship", own: "Tears a wreck off a ship, {x} or more" },
  welcomeAboard: "A ship it breaks becomes a hand",
  whip: "Hurts all for each hand let go",
  wisdomTooth: { as: "Turns rare when a prison ship falls", own: "Turns rare after a long fight", metal: "+{rare} grip for each rare hand", both: "+{rare} grip for each rare hand" },
  wrongWayUp: "Its throw can close a wound",
};

/** The short form of a part as it is, or grown one way, or both. */
export function shortOf(id: string, way: Way | "both" | null): string {
  const part = PARTS[id], short = SHORTS[id];
  if (part === undefined || short === undefined) return "";
  const text = typeof short === "string" ? short : way === "both" ? (short.both ?? short.own ?? short.metal ?? short.as) : way === null ? short.as : (short[way] ?? short.as);
  return said(part, way, text);
}
