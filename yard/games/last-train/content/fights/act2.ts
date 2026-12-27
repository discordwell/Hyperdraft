// The fights of Act 2, the Steerworks (rows.ts). Each asks its own question of a train, in the line over it.

import type { FightRows } from "./rows.ts";

export const ACT2_FIGHTS = {
  // Every turn it hits 3 harder, and before a Highball, not after. When do you stop building the train and hit it?
  a2_model: { kind: "open", trouble: "alongside", scene: "a2-first-model", room: ["model_one"] },
  // Drag, then the big one. Is this the turn for the Highball?
  a2_gang: { kind: "open", trouble: "ahead", scene: "a2-first-gang", room: ["rail_gang"], onHard: [{ foe: "gandy_dancer", hp: 30 }] },
  // One goes for your front carriage, the other for your third. Where do you stand the good ones?
  a2_committee: { kind: "plain", trouble: "alongside", scene: "a2-vote", room: ["committee_man", "chair"], onHard: [{ foe: "notice_imp", hp: 36 }] },
  // The Fence is in your train's way, and each hit it takes costs you 2. Through it with one big hit, or past it by hand?
  a2_wire: { kind: "plain", trouble: "ahead", scene: "a2-wire", room: ["wire_stringer"], onHard: [{ foe: "fence_rider", hp: 28 }] },
  // One takes your third carriage, the other your money whenever he gets through. What is your Block for this turn?
  a2_repo: { kind: "plain", trouble: "aboard", scene: "a2-paper", room: ["bailiff", "repo_man"], onHard: [{ foe: "rustler", hp: 20 }] },
  // Your best carriage is on fire: twice the work next turn, and then it is gone. What do you do with the last of it?
  a2_slag: { kind: "plain", trouble: "ahead", scene: "a2-slag", room: ["slag_ladle", "slag_ladle"], onHard: [{ foe: "brand_hand", hp: 20 }] },
  // One on each end. The Drum is the soft one and makes both worse; the Tuba plays before a Highball. Which one first, and
  // do you Highball now, or Block?
  a2_band: { kind: "plain", trouble: "aboard", scene: "a2-band", room: ["tuba", "drum"] },
  // Your Heat halves and the carriage you coupled last freezes. What do you spend before he does, and what do you lay last?
  a2_cold: { kind: "plain", trouble: "alongside", scene: "a2-cold", room: ["cold_front"], onHard: [{ foe: "cow_tipper", hp: 30 }] },
  // It rolls into the front of your train, and each carriage stops 10 of it. What stands there, and how much of it do you block?
  a2_second: { kind: "hard", trouble: "alongside", scene: "a2-second", room: ["model_two"], onHard: [{ foe: "rodeo_clown", hp: 24 }] },
  // He charges for every carriage. How long a train can you pay for?
  a2_sums: { kind: "hard", trouble: "aboard", scene: "a2-sums", room: ["auditor"], onHard: [{ foe: "notice_imp", hp: 36 }] },
  // He turns your train end for end. Does yours work both ways round?
  a2_table: { kind: "hard", trouble: "ahead", scene: "a2-table", room: ["turntable"], onHard: [{ foe: "gandy_dancer", hp: 30 }] },
  // Its models stand in your train's way, each worse than the last. Clear them, or let the train grind and go for the Town by hand?
  a2_town: { kind: "boss", trouble: "alongside", scene: "a2-boss", room: ["company_town"] },
  // Each Cinder in your discard pile makes it hit harder, and with eight there it bursts. Do you burn them, or pile them up until it blows?
  a2_furnace: { kind: "boss", trouble: "alongside", scene: "a2-furnace", room: ["bessemer"] },
  // It casts a copy of your train, and every second turn the copies hit you with half of what your carriages do. On which turn do you let them work twice?
  a2_copies: { kind: "boss", trouble: "alongside", scene: "a2-copies", room: ["copy_works"] },
} as const satisfies FightRows;
