// A flag in the wiki's words, as the screen says it (Her Mark 4d, item 2). Core's text names a flag the game does not
// name by its id in italics ("set *mark_copied*", "sets *cufflink*"); the client says what it records instead ("write in
// the Casebook: You copied the chalk mark off the water tower", client shared/ui/flags.ts), and so does the wiki: its
// case pages said "When it fills: Heal 3, and set mark_copied", a word from the workshop (WORDS rule 7).

import type { FlagId, Game } from "@yard/core";

export type FlagPart = { readonly text: string } | { readonly flag: FlagId; readonly said: string };

const FLAG = /(\b[Ss]ets? )?\*([^*]+)\*/g;

/** `text` cut at each flag it names by id: the words around it, and the flag as said, "write in the Casebook: ..." after "set". */
export function flagParts(game: Game, text: string): FlagPart[] {
  const out: FlagPart[] = [];
  let at = 0;
  for (const m of text.matchAll(FLAG)) {
    const def = game.content.flags[m[2]! as FlagId];
    if (def === undefined) continue;
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    const verb = m[1]?.trim();
    if (verb !== undefined) out.push({ text: `${verb === "Set" ? "Write" : verb === "Sets" ? "Writes" : verb === "sets" ? "writes" : "write"} in the Casebook: ` });
    out.push({ flag: def.id, said: def.meaning.replace(/\.$/, "") });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

/** `text` with each flag said as the screen says it, in plain words. */
export function flagsSaid(game: Game, text: string): string {
  return flagParts(game, text)
    .map((p) => ("text" in p ? p.text : p.said))
    .join("");
}
