// Act 3, the Old Country, as the author of act three wrote it (stage A4): its foes, its fights, the act's parts and its
// story pieces, each typed against core, and the act as the pack joins it (act.ts, the integrator's).
//
// What the join takes from here (content/index.ts, fights.ts, foes.ts, acts.ts, map.ts and bible/story.ts):
// - the enemy table: `ACT3_ENEMIES` in place of the pack's Act 3 foes (`household`, `tender`, `tender2`, `hungry`,
//   `stowe`: same ids, the King's moves rebuilt), and seven new ones (`hound`, `hornblower`, `thief`, `bearer`,
//   `hallminer`, `toll`, `delver2`);
// - the case table: `ACT3_CASES` in place of fights 15 to 20, with seven new fights (301 to 307);
// - Act 3's `ActDef` and its leads from `ACT3_PARTS`: three cold opens, the middle fights 301 and 307, the elites 306 and 19, the
//   plain pool, the three ways the boss comes, 20, 308 and 309 (ways.ts); on the map, the `open` kind's cases take the three cold opens, the `middle` kind's 301 and 307,
//   and `caseRows` takes `ACT3_PARTS.caseRows` (the King's Gate no higher than row 4);
// - bible/story.ts: `ACT3_SCENES` in place of its `act3` list.

export { ACT3_CAST, ACT3_ENEMIES, ACT3_FOE_KEYS, GOLD, HOUSE, KING, KINGS, act3FoeId, stepOf } from "./foes.ts";
export type { Act3Key } from "./foes.ts";
export { ACT3_CASES, ACT3_FIGHTS, ACT3_PARTS, ACT3_PLACE_NAME, HALL_SENDS, PIECE_MARKS, act3FightId } from "./fights.ts";
export type { Act3Fight, Act3Slot } from "./fights.ts";
export { KINGS_DRAWN, KING_COMES } from "./ways.ts";
export type { KingComes, KingsWay } from "./ways.ts";
export { ACT3_SCENES } from "./scenes.ts";
export { ACT_THREE } from "./act.ts";
