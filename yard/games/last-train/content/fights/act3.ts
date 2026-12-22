// The fights of Act 3, Over the Moon (rows.ts). Each asks its own question of a train, in the line over it.

import type { FightRows } from "./rows.ts";

export const ACT3_FIGHTS = {
  // Each shoots the first carriage of its own paint. What is your train made of, and which of each stands first?
  a3_outriders: { kind: "open", trouble: "alongside", scene: "a3-first-riders", room: ["outrider", "outrider_white", "outrider_yellow"] },
  // He sets your front carriage alight, and it is gone two turns on. What do you stand there to burn?
  a3_ties: { kind: "open", trouble: "ahead", scene: "a3-first-ties", room: ["tie_burner"] },
  // Fell one and the other goes mad. Can you wear them both down, and drop them together?
  a3_coyotes: { kind: "plain", trouble: "aboard", scene: "a3-pack", room: ["coyote", "coyote"] },
  // Each bites once for every hound that stands. Can you drop one now?
  a3_hounds: { kind: "plain", trouble: "alongside", scene: "a3-hounds", room: ["hound", "hound", "hound"] },
  // Two riders behind a herd nobody wants hurt. Can your train hit the two and leave the cows be?
  a3_herd: { kind: "plain", trouble: "ahead", scene: "a3-herd", room: ["night_rider", "night_rider", "night_herd"] },
  // A card you play deals them half. Do you lay your guns, and let the train shoot?
  a3_birds: { kind: "plain", trouble: "alongside", scene: "a3-birds", room: ["vulture", "vulture", "vulture"] },
  // The engine hits hardest, and the van at the back makes all three worse. Which one first?
  a3_mail: { kind: "plain", trouble: "alongside", scene: "a3-post", room: ["mail_engine", "gun_car", "mail_van"] },
  // Smoke, Drag, and a hit that takes the middle of your train. What stands in the middle, and do you find out in time?
  a3_drovers: { kind: "hard", trouble: "alongside", scene: "a3-smoke", room: ["drover"] },
  // The saws take your back carriage unless you Highball that turn. Have you kept a Highball for it?
  a3_saws: { kind: "hard", trouble: "ahead", scene: "a3-saws", room: ["trestle_foreman", "sawyer", "sawyer"] },
  // Her hooks take a carriage a turn, and she hits harder for each they hold. Fell a hook, or feed it?
  a3_veil: { kind: "hard", trouble: "alongside", scene: "a3-veil", room: ["hangmans_widow", "her_hook", "her_hook"] },
  // First he takes your best carriage; then he climbs on and kicks them off one by one till he has the brake. Is there a train left for him to walk?
  a3_devil: { kind: "boss", trouble: "alongside", scene: "a3-boss", room: ["devil"] },
} as const satisfies FightRows;
