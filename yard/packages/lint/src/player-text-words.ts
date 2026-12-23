// Nothing from the workshop reaches the player: his text says what is true now, never how it came to be. Listed as a fault
// in any string given: a state of the build ("draft", "not measured"), a stage name or a rule number, a row's id, a date,
// the owner's word, a ruling, or a word that something is unfinished.
//
// The wiki's own build holds the same for its pages (packages/wiki/src/player.ts `checkPlayerText`).

import type { Game } from "../../core/src/index.ts";
import { cardText } from "../../core/src/index.ts";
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

/** The keys whose strings a player reads, wherever they stand in the content. */
const SAID = new Set(["name", "title", "text", "says", "told"]);

/** Every string of a game's content a player reads, with where it stands, and each card's rules text as the engine says it. */
export function playerStrings(game: Game): readonly { readonly where: string; readonly text: string }[] {
  const out: { where: string; text: string }[] = [];
  const walk = (v: unknown, at: string, key: string): void => {
    if (typeof v === "string") {
      if (SAID.has(key)) out.push({ where: at, text: v });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`, key));
    else if (typeof v === "object" && v !== null) for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`, k);
  };
  const c = game.content as unknown as Record<string, unknown>;
  for (const part of ["cards", "relics", "enemies", "cases", "leads", "acts", "flags", "people", "places"]) walk(c[part], part, "");
  for (const def of Object.values(game.content.cards))
    for (const up of [false, true]) {
      try {
        out.push({ where: `cards.${def.id}${up ? "+" : ""} (its rules text)`, text: cardText({ game, combat: null }, def, up) });
      } catch {
        // A card the engine cannot say is a fault of the content, which its own tests find.
      }
    }
  return out;
}
