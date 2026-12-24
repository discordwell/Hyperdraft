// The Mayor's Special (fights.md 29): what everybody who claps is worth to him is in their own moves and his; the rule only
// says of its sign when there is nobody left to clap.

import type { EnemyId } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

export const clappedRule: RoomRule = {
  id: "clapped",
  observe: (es) => {
    const { who } = roomOf(es).rule as unknown as { readonly who: readonly EnemyId[] };
    return es.enc.enemies.some((e) => who.includes(e.enemy)) ? null : { short: "Nobody is clapping", sign: { off: true } };
  },
};
