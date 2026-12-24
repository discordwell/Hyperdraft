// Which hands feed a part: with three or four of them in the ship its rule grows, and without them it is no better than a Palm
// (asked for so by the lead, 2026-12-24). `fed.ts` measures each part with these and without.

export const FEEDS: Readonly<Record<string, readonly [string, string, string, string]>> = {
  // What grows.
  badBlood: ["seam", "nip", "takeThis", "midwife"],
  boa: ["hatStand", "mother", "teaUrn", "goodSilver"],
  churchOrgan: ["pouch", "bigLoudOne", "longNose", "sling"],
  everybodyPull: ["pinkie", "milkTeeth", "hatStand", "phantomLimb"],
  fatLip: ["readingLamp", "dogLead", "dinnerGong", "heaveHo"],
  goodRiddance: ["ticklishBit", "sling", "whip", "sorryGun"],
  goodSilver: ["politeCough", "looseOne", "oneWithButtons", "goodBoots"],
  greenThumb: ["stillTicking", "heaveHo", "pinkie", "milkTeeth"],
  halfABridge: ["bootScraper", "goodSilver", "politeCough", "goodBoots"],
  handMeDown: ["coldHands", "whip", "sorryGun", "goodRiddance"],
  heaveHo: ["pinkie", "milkTeeth", "greenThumb", "oneWithButtons"],
  idleHands: ["pinkie", "milkTeeth", "hatStand", "mother"],
  niceGun: ["tinOpener", "pouch", "fatLip", "neverLetGo"],
  raw: ["nip", "cork", "takeThis", "badBlood"],
  somebodysAnchor: ["greenThumb", "mother", "hatStand", "goodBoots"],
  stillTicking: ["greenThumb", "hatStand", "neverLetGo", "fatLip"],
  // Where a ship stands, and what the ships do to each other (asked for so, 2026-12-24).
  burningGlass: ["greatArm", "coldHands", "pinkie", "phantomLimb"],
  convoyLine: ["hug", "hush", "politeCough", "sling"],
  deadAhead: ["dogLead", "pouch", "everybodyPull", "readingLamp"],
  falseRib: ["readingLamp", "captainsChair", "dogLead", "sling"],
  pileUp: ["sling", "heaveHo", "captainsChair", "greatArm"],
  // Many hands, and letting go.
  bootScraper: ["everybodyPull", "coldHands", "hatStand", "greatArm"],
  coldHands: ["goodRiddance", "sorryGun", "ticklishBit", "whip"],
  goodBoots: ["ticklishBit", "sling", "handMeDown", "goodRiddance"],
  looseOne: ["oneWithButtons", "pinkie", "milkTeeth", "goodSilver"],
  mother: ["hatStand", "goodBoots", "somebodysAnchor", "heaveHo"],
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
