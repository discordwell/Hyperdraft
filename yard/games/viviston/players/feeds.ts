// Which hands feed a part: with three or four of them in the ship its rule grows, and without them it is no better than a Palm
// (asked for so by the lead, 2026-12-24). `fed.ts` measures each part with these and without.

export const FEEDS: Readonly<Record<string, readonly [string, string, string, string]>> = {
  // What grows.
  badBlood: ["seam", "nip", "takeThis", "midwife"],
  boa: ["inTow", "mother", "teaUrn", "goodSilver"],
  churchOrgan: ["pouch", "bigLoudOne", "longNose", "sling"],
  everybodyPull: ["pinkie", "milkTeeth", "inTow", "phantomLimb"],
  fatLip: ["readingLamp", "dogLead", "dinnerGong", "heaveHo"],
  goodRiddance: ["ticklishBit", "sling", "whip", "sorryGun"],
  goodSilver: ["politeCough", "looseOne", "oneWithButtons", "goodBoots"],
  greenThumb: ["stillTicking", "heaveHo", "pinkie", "milkTeeth"],
  gullet: ["bagOfBolts", "hug", "pouch", "everybodyPull"],
  halfABridge: ["bootScraper", "goodSilver", "politeCough", "goodBoots"],
  handMeDown: ["coldHands", "whip", "sorryGun", "goodRiddance"],
  heaveHo: ["pinkie", "milkTeeth", "greenThumb", "oneWithButtons"],
  idleHands: ["pinkie", "milkTeeth", "phantomLimb", "mother"],
  niceGun: ["tinOpener", "pouch", "fatLip", "neverLetGo"],
  raw: ["nip", "cork", "takeThis", "badBlood"],
  softSpot: ["takeThis", "raw", "midwife", "badBlood"],
  somebodysAnchor: ["greenThumb", "mother", "heaveHo", "goodBoots"],
  stillTicking: ["greenThumb", "heaveHo", "neverLetGo", "fatLip"],
  // Where a ship stands, and what the ships do to each other (asked for so, 2026-12-24).
  burningGlass: ["greatArm", "coldHands", "pinkie", "phantomLimb"],
  convoyLine: ["hug", "hush", "politeCough", "sling"],
  deadAhead: ["dogLead", "pouch", "everybodyPull", "readingLamp"],
  falseRib: ["readingLamp", "captainsChair", "dogLead", "sling"],
  pileUp: ["sling", "heaveHo", "captainsChair", "greatArm"],
  breastbone: ["greatArm", "dogLead", "readingLamp", "hug"],
  keelhaul: ["deadAhead", "cargoVise", "greatArm", "dogLead"],
  cargoVise: ["doorstop", "bagOfBolts", "greenThumb", "dogLead"],
  inTow: ["everybodyPull", "politeCough", "greatArm", "mother"],
  // Many hands, and letting go.
  bootScraper: ["everybodyPull", "coldHands", "inTow", "greatArm"],
  coldHands: ["goodRiddance", "sorryGun", "ticklishBit", "whip"],
  goodBoots: ["ticklishBit", "sling", "handMeDown", "goodRiddance"],
  looseOne: ["oneWithButtons", "pinkie", "milkTeeth", "goodSilver"],
  mother: ["inTow", "goodBoots", "somebodysAnchor", "heaveHo"],
  politeCough: ["oneWithButtons", "goodSilver", "halfABridge", "pinkie"],
  sorryGun: ["greatArm", "ticklishBit", "goodRiddance", "everybodyPull"],
  whip: ["ticklishBit", "goodRiddance", "milkTeeth", "nip"],
  // Thrown.
  bigLoudOne: ["sling", "churchOrgan", "tantrum", "paperweight"],
  frontDoor: ["readingLamp", "dogLead", "heaveHo", "dinnerGong"],
  longNose: ["greenThumb", "fatLip", "bagOfBolts", "heaveHo"],
  paperweight: ["sling", "bigLoudOne", "longNose", "heaveHo"],
  thickSkin: ["readingLamp", "sling", "longNose", "fatLip"],
};
