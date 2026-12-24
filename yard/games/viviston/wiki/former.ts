// What 21 parts were called until 24 December 2026. In the wiki beside the game the search leads from the former name to
// the part, and until the day below the part's page says it. Nothing of it is in the game (asked for so, 2026-12-24).

export const FORMER: Readonly<Record<string, string>> = { jackInTheBox: "Boarding Drill", wrongWayUp: "Breach Press", coatHooks: "Hauling Hook", paperweight: "Hull Iron", kettleLid: "Interdict", whip: "Lash", goodBoots: "Overdrive", badBlood: "Shared Vein", tantrum: "Spasm", hug: "Stall Grip", sorryGun: "Trip Hammer", bilgePump: "Garden Heart", looseOne: "Guide Lance", dogLead: "Keel Line", goodRiddance: "Relay Muscle", holdStill: "Nerve Block", ticklishBit: "Startle Reflex", somebodysAnchor: "Swing Spar", letterbox: "Shutter Trap", churchOrgan: "Full Rank", bigLoudOne: "Stoop" };

/** The former name, as long as the page says it: two weeks from the day they changed. */
export const formerNow = (id: string, now: Date): string | null => (now < new Date("2027-01-07T00:00:00Z") ? (FORMER[id] ?? null) : null);
