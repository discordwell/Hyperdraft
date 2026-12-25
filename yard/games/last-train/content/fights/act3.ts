// The fights of Act 3, Over the Moon (rows.ts). Each asks its own question of a train, in the line over it.

import type { FightRows } from "./rows.ts";

export const ACT3_FIGHTS = {
  // Each shoots the first carriage of its own paint, or Daisy where there is none. Which paint is your train short of?
  a3_outriders: { kind: "open", trouble: "alongside", scene: "a3-first-riders", room: ["outrider", "outrider_white", "outrider_yellow"], onHard: [{ foe: "rustler", hp: 44 }] },
  // He sets your front carriage alight: it does its work twice, and is gone as his brand comes down. What do you stand there,
  // and have you kept a Highball for the brand?
  a3_ties: { kind: "open", trouble: "ahead", scene: "a3-first-ties", room: ["tie_burner"], onHard: [{ foe: "brand_hand", hp: 44 }] },
  // Fell one and the other goes mad. Can you wear them both down, and drop them together?
  a3_coyotes: { kind: "plain", trouble: "aboard", scene: "a3-pack", room: ["coyote", "coyote"], onHard: [{ foe: "heeler", hp: 50 }] },
  // Each bites harder for every hound that stands, and the second time hardest of all. Three more wait behind the three, and
  // as one falls the next is there. Does your train go on finding work, until none waits and the pack gets smaller?
  a3_hounds: { kind: "plain", trouble: "alongside", scene: "a3-hounds", room: ["hound", "hound", "hound"] },
  // Two riders behind a herd nobody wants hurt. They sing, and then they hit together. Can your train hit the two and leave
  // the cows be, and is a Highball kept for that turn? Nothing fells them while they sing, and the song puts them back on their
  // feet: do you hold your fire for a turn, and couple, or spend that turn on the rustler who came for the cows?
  a3_herd: { kind: "plain", trouble: "ahead", scene: "a3-herd", room: ["night_rider", "night_rider", "night_herd"], onHard: [{ foe: "rustler", hp: 44 }] },
  // A card you play deals them half. Do you lay your guns, and let the train shoot? Each in turn carries off the carriage that
  // gained you the most Block, holds it till it falls, and strikes hardest the turn after, without it. What do you let it take?
  // And each moves before it falls, but one you have brought to half: whose move do you pay for this turn?
  a3_birds: { kind: "plain", trouble: "alongside", scene: "a3-birds", room: ["vulture", "vulture", "vulture"] },
  // The post makes all three stronger, and the one that hits three times the most of all. Which goes first? Not the engine.
  // The van stops your third carriage for the turn the engine delivers in. What stands third?
  a3_mail: { kind: "plain", trouble: "alongside", scene: "a3-post", room: ["mail_engine", "gun_car", "mail_van"], onHard: [{ foe: "notice_imp", hp: 50 }] },
  // Drag every third turn, and in the smoke you have to count, or hit them, to see it coming. When do you Highball? Their two
  // dogs nip while you count: are they worth a turn of it? On Hard they strike as they fall, if one turn does it from over half.
  a3_drovers: { kind: "hard", trouble: "alongside", scene: "a3-smoke", room: ["drover"], onHard: [{ foe: "heeler", hp: 40 }, { foe: "heeler", hp: 40 }] },
  // While both saws stand, a Highball costs your back carriage. What stands there, and is it worth it this turn?
  a3_saws: { kind: "hard", trouble: "ahead", scene: "a3-saws", room: ["trestle_foreman", "sawyer", "sawyer"], onHard: [{ foe: "cow_tipper", hp: 44 }] },
  // Her hooks take the back carriage turn about, and she hits harder for each they hold. What do you feed them?
  // On Hard she has the last word: is this a turn you can take it in, or do you bring her to half and wait?
  a3_veil: { kind: "hard", trouble: "alongside", scene: "a3-veil", room: ["hangmans_widow", "her_hook", "her_hook"] },
  // He takes your best carriage, then climbs on and kicks them off one by one till he has the brake. Is there a train left for him to walk?
  a3_devil: { kind: "boss", trouble: "alongside", scene: "a3-boss", room: ["devil"] },
  // Only the carriages beside his table hit him, and his dinner hits for each of them. How near do you want to be this turn, and what stands at the front?
  a3_devil_table: { kind: "boss", trouble: "alongside", scene: "a3-table", room: ["devil_table"] },
  // Nothing hurts him in the dark, and at full moon everything does twice, him and you. What do you save, and for which turn?
  a3_devil_moon: { kind: "boss", trouble: "alongside", scene: "a3-night", room: ["devil_moon"] },
} as const satisfies FightRows;
