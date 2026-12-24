// The fights of Act 1, the Low Country (rows.ts).

import type { FightRows } from "./rows.ts";

export const ACT1_FIGHTS = {
  a1_gate: { kind: "plain", trouble: "ahead", scene: "a1-gate", room: ["yard_bull"] },
  // The dogs open the run and the gate comes later, once there is a train to lose. Regression (two players' looks,
  // 2026-12-21): the run opened on the Yard Bull, whose Drag shuts the coupled carriages off from turn 1, so the first
  // fight was lost by coupling at all. The dogs let a train stand before they go for its back (foes/act1.ts `heeler`).
  a1_heelers: { kind: "open", trouble: "alongside", scene: "a1-first-dogs", room: ["heeler", "heeler"] },
  // Listed after the dogs, so a player's first run meets those (core `coldOpenFor`).
  a1_irons: { kind: "open", trouble: "aboard", scene: "a1-first-irons", room: ["brand_hand", "brand_hand_rear"] },
  a1_fences: { kind: "plain", trouble: "alongside", scene: "a1-fences", room: ["fence_rider", "fence_rider", "fence_rider"] },
  a1_rustlers: { kind: "plain", trouble: "aboard", scene: "a1-thieves", room: ["rustler", "rustler"] },
  a1_tipping: { kind: "plain", trouble: "aboard", scene: "a1-tipping", room: ["cow_tipper", "cow_tipper"] },
  a1_notice: { kind: "plain", trouble: "aboard", scene: "a1-notice", room: ["notice_imp"] },
  a1_gap: { kind: "plain", trouble: "ahead", scene: "a1-gap", room: ["gandy_dancer", "gandy_dancer"] },
  a1_paint: { kind: "plain", trouble: "alongside", scene: "a1-paint", room: ["rodeo_clown", "rodeo_clown", "bronc_rider"] },
  a1_inspector: { kind: "hard", trouble: "aboard", scene: "a1-mark", room: ["brand_inspector"] },
  a1_drive: { kind: "hard", trouble: "alongside", scene: "a1-drive", room: ["ramrod"] },
  a1_crossing: { kind: "hard", trouble: "ahead", scene: "a1-crossing", room: ["milk_train"] },
  // The engine first, so the train's hits land on it and breaking the hook takes played attacks.
  a1_hangman: { kind: "boss", trouble: "alongside", scene: "a1-boss", room: ["hangman", "hook_car"], bringsBackCar: true },
  a1_queen: { kind: "boss", trouble: "alongside", scene: "a1-boat", room: ["riverboat_queen"] },
  a1_show: { kind: "boss", trouble: "alongside", scene: "a1-show", room: ["medicine_show"] },
} as const satisfies FightRows;
