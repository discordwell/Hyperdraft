// What a part does, short enough to stand under its hand: two lines at most with eight hands out, and never cut. It is the
// one thing that decides whether this hand is used now; the full rule (`parts/`) opens by pointing (asked for so by the lead,
// 2026-12-23). A number is printed from where the full rule has it, by the same `{x}`.

import type { Way } from "../rules/types.ts";
import { said } from "../fight/words.ts";
import { PARTS } from "./cards.ts";

/** `as` it is, and grown one way or both, where that is another thing to decide by. What is left out is said as before: both ways as the first of them. */
type Short = string | { readonly as: string; readonly own?: string; readonly metal?: string; readonly both?: string };

export const SHORTS: Readonly<Record<string, Short>> = {
  afterYou: { as: "Held a turn, its gift stops a ship", own: "A large gift stops a ship for longer", metal: "Held a turn, its gift stops a ship" },
  badBlood: "Ships are hurt {x:times} as she bleeds",
  bagOfBolts: { as: "Grabs a bayful, or all that drifts", metal: "Throws a bayful at every ship" },
  bigLoudOne: { as: "Throws at once, lands late, larger", own: "Its throw hits every ship, late", metal: "Its throw lands late and catches" },
  bilgePump: "A container saves her while it holds",
  boa: { as: "Grips a ship {x:times} as hard each turn", metal: "Squeezes only when it lets go", both: "Squeezes only when it lets go" },
  bootScraper: { as: "Can't hold. Hits a free ship {more} harder", own: "Can't hold. Stows what it breaks" },
  captainsChair: { as: "Its caught ship strikes a ship", own: "Every caught ship strikes a ship" },
  churchOrgan: { as: "Throws all her containers along", metal: "Throws all that is in her bays along" },
  coatHooks: { as: "Catches any ship, costs a new hand", own: "Catches any ship, then the next" },
  coldHands: "Never tires, never lets go or throws",
  cork: { as: "Its wound neither bleeds nor closes", own: "Its wound grows, doesn't bleed", metal: "Drains wounds on both sides", both: "Drains wounds on both sides" },
  dinnerGong: "Struck, it makes others squeeze",
  dogLead: "Puts any ship in front of a bay",
  doorstop: "What it lets go of stays at that bay",
  everybodyPull: { as: "+{each} grip per hand without a place", own: "+{same} grip for each other hand there", metal: "+{stock} grip per {crates:word} containers aboard" },
  fatLip: "Blows make what it holds larger",
  finger: { as: "Takes no place, grabs only once", own: "Adds every other Finger's grip" },
  fishSlice: { as: "Its wreck pays {x:times}, costs a day", own: "All wrecks pay {x:times}, for a day" },
  frontDoor: { as: "Its first blow a turn costs {cost} grip", own: "Its first blow a turn costs little" },
  giveAHand: "Throws a hand at {x:times} grip",
  goodBoots: { as: "On a hand: squeezes {x:times}", own: "On a hand: squeezes it dry", metal: "On a hand: all it does {acts:times}" },
  goodRiddance: "+{each} grip per letting go, not the first",
  goodSilver: "+{x} hurt for each hand on its ship",
  greatArm: { as: "", own: "Takes one place after a turn", metal: "Squeezes a ship at once as well", both: "Squeezes a ship at once as well" },
  greenThumb: { as: "Its container grows by {x} per hand", metal: "Its container grows {x}, {second}, {third}" },
  growingPains: "On a hand: becomes a copy",
  halfABridge: { as: "Hurt its ship, and the next is hurt", own: "Any hurt to a ship hurts its ship too" },
  handMeDown: { as: "Takes over, and a new hand comes", own: "Taking or stowing brings a hand" },
  hatStand: "On a hand: it takes no place",
  heaveHo: "Its throw: +{more} per other hand on it",
  holdStill: { as: "A ship it lets go of stays caught", metal: "Stops any ship, costs a new hand" },
  hug: "Its squeeze takes pull, not hull",
  hush: { as: "She wins with all caught {turns:word} turns", own: "A ship caught {turns:word} turns is out" },
  idleHands: { as: "Empty, it stays, +{more} grip a turn", metal: "Stows, and gains {more} grip by it" },
  itStuck: "Holds at the end: stays for good",
  itchyPalm: { as: "+{more} grip each time it lets go", own: "+{stows} grip each time a hand stows" },
  jackInTheBox: { as: "Comes when a container breaks", metal: "Comes when a ship breaks, too" },
  kettleLid: "Stops the largest blow of its ship",
  lap: { as: "A person it holds helps us {x:times}", own: "Holds {two:word} people, who help {x:times}" },
  lastGasp: "At grip {last} it holds with {x}",
  letterbox: { as: "Once a fight it grabs a blow", own: "Grabs all of a ship's blows, once" },
  longNose: "Throws at once, {more} harder",
  looseOne: "Hits any ship others grab, for {x}",
  midwife: "A wound it closes becomes a hand",
  milkTeeth: "Slipping brings {fingers:word} Fingers",
  mother: "On a hand: {x:times} its grip",
  neverLetGo: "Holds on into the next fight",
  newborn: { as: "Gone when this fight is over", own: "While it holds, it strikes a ship" },
  niceGun: { as: "A wreck it holds strikes each turn", metal: "Containers strike each turn, too" },
  nip: "Wounds her for {wound}, {hands:word} hands come",
  oneWithButtons: "As it grabs, all others squeeze",
  palm: { as: "", own: "A pair on one ship: +{x} grip each", metal: "Hits for {hit:times} its grip", both: "Hits for {hit:times} its grip" },
  paperweight: "Another hand can throw it for {x}",
  phantomLimb: { as: "Never slips, holds on at grip {one}", own: "Never slips and keeps its grip" },
  pinkie: { as: "Takes no place while it holds", metal: "Never takes a place, and stays" },
  politeCough: { as: "Squeezes {x:times} a turn", metal: "Its squeezes go to different ships" },
  pouch: { as: "Stows in the turn it grabs", own: "Stows at once and stays rested", metal: "Stows at once, and mends it" },
  raw: { as: "+{each} grip for each free wound", own: "+{each} grip for each wound" },
  readingLamp: "Every blow goes where it holds",
  seam: "{x:times} its grip on a wound",
  secondBreakfast: "She gets as blood what it squeezes",
  sling: { as: "Throws in the turn it grabs", own: "Throws at once, and again", metal: "Throws at once, a caught ship too" },
  somebodysAnchor: "On a hand: throws the chain",
  sorryGun: "A hand that lets go strikes for {x}",
  stillTicking: "Throws harder for each turn held",
  sundayBest: { as: "Sends back the first blow on it", own: "Sends back a second blow", metal: "Sends first blows back, on all hands" },
  takeThis: "Throws a wound {x:times} as hard",
  tantrum: "What others let go of is thrown",
  teaUrn: "On a container, no hand tires",
  thickSkin: { as: "Grows a plate of {plate} on a free bay", metal: "Grows a plate to match the blows" },
  ticklishBit: "All let go with it, new hands come",
  tinOpener: { as: "Tears a wreck of {x} off a ship", own: "Tears a wreck off a ship, {x} or more" },
  welcomeAboard: "A ship it breaks becomes a hand",
  whip: "Letting go hurts all ships by {x}",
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
