// Which painted room a fight is in: for the page that draws it (room.tsx) and for the wiki's pictures (../wiki/pictures.ts).

/** Which room a fight is in, by its case (content/fights.ts). */
const ROOM: Readonly<Record<string, string>> = {
  first: "living", clock: "hall", puddle: "kitchen", cellar: "cellar", pantry: "kitchen", door: "hall", both: "kitchen", table: "living", offer: "living", consent: "living", newsletter: "hall", parlour: "living", porch: "porch", landing: "hall",
  mat: "hall", hall: "hall", attic: "loft", web: "workshop", eaves: "loft", yard: "porch", kennel: "porch", boiler: "cellar", fireplace: "gable", window: "gable", legacy: "gable",
  mailbox: "suburb-step", cloud: "suburb-street", lights: "suburb-street", queen: "suburb-street", slats: "suburb-sunroom", bins: "suburb-garden", patio: "suburb-garden", roof: "suburb-garden", veranda: "suburb-garage", boathouse: "suburb-garage", mooring: "suburb-garage", stilts: "suburb-basement", river: "suburb-basement", drawer: "suburb-kitchen", galley: "suburb-kitchen", backdoor: "suburb-kitchen", steps: "suburb-living", lounge: "suburb-den", fir: "suburb-living", snow: "suburb-den", toys: "suburb-gardenroom", school: "suburb-school",
  corridor: "city-hallway", shutter: "city-hallway", copyshop: "city-hallway", socket: "city-laundry", jacket: "city-loft", office: "city-loft", training: "city-loft", boardroom: "city-boardroom", minutes: "city-boardroom", cuckoo: "city-diner", sill: "city-diner", lobby: "city-lobby", reception: "city-lobby", foyer: "city-lobby", wrapping: "city-lobby", lift: "city-dock", gate: "city-dock", debt: "city-square", bottleneck: "city-square", consensus: "city-square", racks: "servers",
};
/** The rooms that are none: a street, a garden, a square, a porch. Whoever sleeps in that house sleeps in the house (a reader, 2026-12-27: a desk stood in the snow). */
const OUTSIDE: ReadonlySet<string> = new Set(["porch", "suburb-street", "suburb-step", "suburb-garden", "city-square"]);
export const outside = (fight: string): boolean => OUTSIDE.has(roomOf(fight));
export const roomOf = (fight: string): string => ROOM[fight] ?? "living";
