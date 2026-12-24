// What a card comes to, for a place with no room for its words: the sign of what it does and how much of it. The sign is
// read from what the card does, first things first, and the number from the words of that thing. A number the words name
// for another reason is none of it: Here It Comes (id brace) gains Shell, however hard the blow is that it is measured by.
// (Read from the words alone it had the sign of a blow, and a player took it for an attack, 2026-12-23.)

import type { CardDef, Op } from "../../../../packages/core/src/index.ts";
import type { CardMark } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { blowSaid } from "../../mechanics/words.ts";
import { glyphs } from "../glyphs.tsx";

/** A mechanic's step that is a blow. */
const BLOWS: ReadonlySet<string> = new Set(["pierce", "pierceAll", "topple"]);

/** The sign a step of a card is drawn by, or null for one that has none of its own. */
export function signOf(op: Op): string | null {
  switch (op.op) {
    case "damage": return "hit";
    case "block": return "guard";
    case "gainGrit": return "grit";
    case "gainEnergy": return "energy";
    case "draw": return "draw";
    case "applyStatus": return op.status in glyphs ? op.status : null;
    // What Loy gives for her Shell is energy, and the foe's rule gives it (mechanics/beasts/loy.ts `offers`).
    case "mech": return BLOWS.has(op.ev) ? "hit" : op.ev === "gives" ? "energy" : op.ev === "drag" || op.ev === "dragAll" ? "stand" : op.ev in glyphs ? op.ev : null;
    default: return null;
  }
}

/** Where the words say how much of a thing there is: all of it in brackets, where it is counted, else the number before it. */
const gives = (verb: string, thing: string): readonly RegExp[] => [new RegExp(`\\b${verb}\\b[^.(]*\\b${thing}\\b[^.(]*\\((\\d+)\\)`, "i"), new RegExp(`\\b${verb} (\\d+) ${thing}\\b`, "i")];
const SAID: Readonly<Record<string, readonly RegExp[]>> = {
  guard: gives("gain", "Shell"), eyes: gives("gain", "Shell"), grit: gives("gain", "Might"), energy: gives("gain", "energy"), draw: gives("draw", "cards?"),
  ...Object.fromEntries((game.statuses ?? []).map((s) => [s.id, [new RegExp(`\\b${s.name} (\\d+)`)]])),
};
function numberOf(sign: string, words: string): string | undefined {
  if (sign === "hit") {
    const blow = blowSaid(words);
    return blow === null ? undefined : blow.times > 1 ? `${blow.times}×${blow.n}` : String(blow.n);
  }
  // What stands up in front of her may be more shells than one.
  if (sign === "stand") { const all = [...words.matchAll(/\bshell[^.(]*\((\d+)\)/gi)]; return all.length === 0 ? undefined : String(all.reduce((n, [, shell]) => n + Number(shell), 0)); }
  if (sign === "draw" && /\bdraw a card(?:\.| and)/i.test(words)) return "1";
  return SAID[sign]?.map((r) => r.exec(words)?.[1]).find((n) => n !== undefined);
}

/** Of a card with no sign in what it does: what it is about, by the first of these it names. */
const NAMES = [["limb", "limb"], ["moult", "moult"], ["Shell", "guard"], ["Might", "grit"], ["energy", "energy"]] as const;

/** A card's figures in the order it does them, a blow first where it is an attack; those with a number, or one sign alone. */
export function figuresOf(id: string, tier: number, words: string): readonly CardMark[] {
  const def = (game.content.cards as Readonly<Record<string, CardDef | undefined>>)[id];
  if (def === undefined || def.type === "junk") return [];
  const side = tier > 0 ? "upgraded" : "base", steps = [...def[side].effect, ...(def.type === "habit" ? def[side].passives.triggers.flatMap((t) => t.effect) : [])];
  const signs = [...new Set([...(def.type === "attack" ? ["hit"] : []), ...steps.map(signOf).filter((s) => s !== null)])];
  const mark = (glyph: string): CardMark => { const text = numberOf(glyph, words); return { glyph, ...(text === undefined ? {} : { text }) }; }, told = signs.map(mark).filter((m) => m.text !== undefined);
  if (told.length > 0) return told;
  const about = signs[0] ?? NAMES.find(([word]) => words.includes(word))?.[1];
  return about === undefined ? [] : [mark(about)];
}
