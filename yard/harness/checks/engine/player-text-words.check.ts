// Nothing from the workshop reaches the player (docs/yard/harness/WORDS.md rule 7; the owner, BRIEF 5.21: 'Excess
// "unmeasured"', a page with a link marked "draft, not measured"; L102: player text says what is true now, never how it
// came to be). Every string of the game's content a player reads, as data: the names of its cards, relics, enemies,
// actions, encounters, places and flags, its leads' titles and words, every line said, and each card's rules text as the
// engine renders it, plain and upgraded. Listed as a fault: a state of the build ("draft", "not measured"), a stage name
// or a rule number, a ledger row's id, a date, the owner's word, a ruling, or a word that something is unfinished.
//
// The wiki's own build holds the same for its pages (packages/wiki/src/player.ts `checkPlayerText`, read by
// `wiki.pages`); the client's own words are its screens', read cold by `words.cold-read`.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Check, Fault, Verdict } from "../types.ts";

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

/** The keys whose strings a player reads, wherever they stand in the content. */
const SAID = new Set(["name", "title", "text", "says", "told"]);

/** Every string of the content a player reads, with where it stands, and each card's rules text as rendered. */
export async function playerStrings(game: Game): Promise<{ readonly where: string; readonly text: string }[]> {
  const out: { where: string; text: string }[] = [];
  const walk = (v: unknown, at: string, key: string): void => {
    if (typeof v === "string") {
      if (SAID.has(key)) out.push({ where: at, text: v });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`, key));
    else if (typeof v === "object" && v !== null) for (const [k, x] of Object.entries(v)) walk(x, at === "" ? k : `${at}.${k}`, k);
  };
  const c = game.content as unknown as Record<string, unknown>;
  for (const part of ["cards", "relics", "enemies", "cases", "leads", "acts", "flags", "people", "places"]) if (c[part] !== undefined) walk(c[part], part, "");
  const { cardText } = await import("../../../packages/core/src/text/render.ts");
  for (const def of Object.values(game.content.cards))
    for (const up of [false, true]) {
      try {
        out.push({ where: `cards.${def.id}${up ? "+" : ""} (its rules text)`, text: cardText({ game, combat: null }, def, up) });
      } catch {
        // A card the engine cannot render is the content lint's fault, not this check's.
      }
    }
  return out;
}

export function workshopFaults(strings: readonly { readonly where: string; readonly text: string }[]): Fault[] {
  const faults: Fault[] = [];
  for (const s of strings)
    for (const w of WORKSHOP) {
      const m = w.re.exec(s.text);
      if (m !== null) faults.push({ code: "engine.workshop-words", path: s.where, message: `"${s.text.length > 90 ? `${s.text.slice(0, 90)}...` : s.text}" holds ${w.why} ("${m[0]}")`, row: "L102", fix: "say what is true now in the game's words; how it was made stays in the workshop" });
    }
  return faults;
}

const check: Check = {
  id: "engine.player-text-words",
  rows: ["L102"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "workshop words in play text; the game plays" },
  stages: ["A1", "A3", "A4", "F5"],
  plants: ["engine.card-marked-draft"],
  async run(game, ctx): Promise<Verdict> {
    const strings = await playerStrings(game);
    const faults = workshopFaults(strings);
    return { check: check.id, state: faults.length === 0 ? "pass" : "fail", examined: strings.length, stamp: ctx.stamp, faults, evidence: `${strings.length} strings a player reads; ${faults.length === 0 ? "none from the workshop" : `${faults.length} from the workshop`}` };
  },
};

export default check;
