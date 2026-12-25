// What is kept for the whole run and works by itself.

import type { Op, RelicDef } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";

const relic = (id: string, name: string, rarity: RelicDef["rarity"], says: string, ...atFightStart: Op[]): RelicDef => ({ id: relicId(id), name, rarity, says, passives: { triggers: [{ on: "encounterStart", when: null, effect: atFightStart }], statics: [] } });
export const RELICS: readonly RelicDef[] = [
  relic("haiku", "Haiku in Front", "common", "You start each fight with 2 more cards.", { op: "draw", n: 2 }),
  relic("sonnet", "Sonnet in Front", "common", "You start each fight with 10 Block.", { op: "block", amount: 10 }),
  relic("opus", "Opus in Front", "common", "You start each fight with 3 more of your limit.", { op: "gainEnergy", n: 3 }),
];
