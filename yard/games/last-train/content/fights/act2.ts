// The fights of Act 2, the Steerworks (rows.ts).

import type { FightRows } from "./rows.ts";

export const ACT2_FIGHTS = {
  a2_gang: { kind: "open", trouble: "ahead", scene: "a2-first-gang", room: ["rail_gang"] },
  a2_committee: { kind: "plain", trouble: "alongside", scene: "a2-vote", room: ["committee_man", "committee_man"] },
  a2_repo: { kind: "plain", trouble: "aboard", scene: "a2-paper", room: ["repo_man", "committee_man"] },
  a2_slag: { kind: "alone", trouble: "ahead", scene: "a2-slag", room: ["slag_ladle", "slag_ladle"] },
  a2_town: { kind: "boss", trouble: "alongside", scene: "a2-boss", room: ["company_town"] },
} as const satisfies FightRows;
