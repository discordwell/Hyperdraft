// What 19 parts were called until 24 December 2026, and eleven more until the 26th. In the wiki beside the game the search leads from the former name to
// the part, and until the day below the part's page says it. Nothing of it is in the game (asked for so, 2026-12-24).

export const FORMER: Readonly<Record<string, string>> = { jackInTheBox: "Boarding Drill", wrongWayUp: "Breach Press", coatHooks: "Hauling Hook", paperweight: "Throwing Iron", kettleLid: "Interdict", whip: "Lash", goodBoots: "Overdrive", badBlood: "Shared Vein", hug: "Stall Grip", sorryGun: "Trip Hammer", bilgePump: "Garden Heart", looseOne: "Guide Lance", dogLead: "Keel Line", goodRiddance: "Relay Muscle", holdStill: "Nerve Block", ticklishBit: "Startle Reflex", somebodysAnchor: "Swing Spar", churchOrgan: "Full Rank", bigLoudOne: "Casting Rod", teaUrn: "Sap Press", burningGlass: "Burning Glass", niceGun: "Wreck Lance", convoyLine: "Convoy Line", breastbone: "Breastbone", falseRib: "False Rib", thickSkin: "Bone Plate", softSpot: "Thin Skin", gullet: "Gullet" };

/** The former name, as long as the page says it: two weeks from the day they changed. */
export const formerNow = (id: string, now: Date): string | null => (now < new Date("2027-01-07T00:00:00Z") ? (FORMER[id] ?? null) : null);
