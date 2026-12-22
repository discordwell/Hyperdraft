// The fights of Act 1, the Low Country (rows.ts).

import type { FightRows } from "./rows.ts";

export const ACT1_FIGHTS = {
  a1_gate: { kind: "plain", trouble: "ahead", scene: "a1-gate", room: ["yard_bull"] },
  // The dogs open the run and the gate comes later, once there is a train to lose. Regression (two players' looks,
  // 2026-12-21): the run opened on the Yard Bull, whose Drag shuts the coupled carriages off from turn 1, so the first
  // fight was lost by coupling at all. The dogs let a train stand before they go for its back (foes/act1.ts `heeler`).
  a1_heelers: { kind: "open", trouble: "alongside", scene: "a1-first-dogs", room: ["heeler", "heeler"] },
  a1_rustlers: { kind: "plain", trouble: "aboard", scene: "a1-thieves", room: ["rustler", "rustler"] },
  a1_inspector: { kind: "hard", trouble: "aboard", scene: "a1-mark", room: ["brand_inspector"] },
  // The engine first, so the train's hits land on it and breaking the hook takes played attacks.
  a1_hangman: { kind: "boss", trouble: "alongside", scene: "a1-boss", room: ["hangman", "hook_car"], bringsBackCar: true },
} as const satisfies FightRows;
