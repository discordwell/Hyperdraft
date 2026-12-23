// Chalk on the Water Tower (fights.md 6): a drink buys what the brakeman remembers (the case's `gold`), and he sings on it,
// so loud that one more man comes running. A drink on the turn you leave costs you nothing but the gold.

import type { EnemyId } from "@yard/core";
import { emitMech } from "@yard/core";
import { runAtOnce } from "../../steps.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

export const songRule: RoomRule = {
  id: "he_sings",
  bought: (es) => {
    const { brings, upTo } = roomOf(es).rule as unknown as { readonly brings: EnemyId; readonly upTo: number };
    emitMech(es, "case", "sings", 1, () => "He sings, and the whole yard can hear it.");
    runAtOnce(es, [{ op: "summon", enemy: brings, count: 1, upTo }], { source: { src: "case" }, target: null, subject: null, paired: false });
  },
};
