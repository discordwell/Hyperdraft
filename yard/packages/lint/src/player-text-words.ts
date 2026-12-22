// Nothing from the workshop reaches the player: his text says what is true now, never how it came to be. Listed as a fault
// in any string given: a state of the build ("draft", "not measured"), a stage name or a rule number, a row's id, a date,
// the owner's word, a ruling, or a word that something is unfinished.
//
// The wiki's own build holds the same for its pages (packages/wiki/src/player.ts `checkPlayerText`).

import type { Fault } from "./types.ts";

/** What marks a string as the workshop's, and why. */
export const WORKSHOP: readonly { readonly re: RegExp; readonly why: string }[] = [
  { re: /\(draft\b|\bdraft\)|\bdraft,|\bnot measured\b|\bunmeasured\b|\bnot yet measured\b/i, why: "a state of the build" },
  { re: /\brules? \d+\b/i, why: "a rule number" },
  { re: /\b(?:LN|L|P)\d+(?:-[a-z]+)?\b|\bB5\.\d+/, why: "a ledger row's id" },
  { re: /\b[TAGWJF][0-8]\b/, why: "a stage's name" },
  { re: /\b20\d\d-\d\d-\d\d\b/, why: "a date" },
  // The owner as the workshop names him, not an owner in the game's world ("the shop's owner", "the owner of the bar").
  { re: /\bthe owner (?:said|says|asked|asks|wants|wanted|ruled|decided|picked)\b|\bowner's (?:row|rows|number|numbers|example|words|ruling|pick|note)\b/i, why: "how it was decided" },
  { re: /\bTODO\b|\bTBD\b|\bFIXME\b|\bplaceholder\b|\bstand-in\b|\blorem\b/i, why: "something unfinished" },
];

export function workshopFaults(strings: readonly { readonly where: string; readonly text: string }[]): Fault[] {
  const faults: Fault[] = [];
  for (const s of strings)
    for (const w of WORKSHOP) {
      const m = w.re.exec(s.text);
      if (m !== null) faults.push({ code: "engine.workshop-words", path: s.where, message: `"${s.text.length > 90 ? `${s.text.slice(0, 90)}...` : s.text}" holds ${w.why} ("${m[0]}")`, row: "L102", fix: "say what is true now in the game's words; how it was made stays in the workshop" });
    }
  return faults;
}
