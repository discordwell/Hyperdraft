// The story between cases in the text game (office-and-city.md §9.3): the day's passages printed once, in full mode,
// after the step that turned the day and before the board, and reprinted by `story`. The words are the story's own
// (content-noir's `toldOf`); this file sets them as lines of text. The simulated players never call it.

import type { Game } from "@yard/core";
import { storyStartsWord, wordsOf } from "@yard/core";
import type { Passage, Told } from "@yard/content-noir";

/** Who a passage is said by, as a name: a bust's person, Augie, or nobody for a channel (its joint names it). */
function speakerName(p: Passage): string | null {
  if (p.where === "office") return null;
  if (p.speaker === "augie") return "Augie";
  const id = p.speaker.startsWith("bust/") ? p.speaker.slice(5) : p.speaker;
  return id.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

const plain = (s: string): string => s.replace(/\*/g, "");

/** The day's passages as text lines, the close scene first: "The story:", then each passage indented, or none. */
export function storyText(told: Told | null): string[] {
  if (told === null || (told.scene === null && told.office.length === 0)) return [];
  const out = ["The story:"];
  if (told.scene !== null) {
    const who = speakerName(told.scene);
    out.push(`  ${who === null ? "" : `${who}: `}${plain(told.scene.lines.join(" "))}`);
    if (told.scene.under !== undefined) out.push(`    ${plain(told.scene.under.join(" "))}`);
  }
  for (const p of told.office) out.push(`  At the office. ${plain(p.lines.join(" "))}`);
  return out;
}

/**
 * What `story` says before any passage: when the game's story first speaks, in its own words (core `Words.storyStarts`),
 * or only that there is none yet where the game does not say.
 */
export function noStoryYet(game: Pick<Game, "words">): string {
  const when = storyStartsWord(wordsOf(game));
  return when === null ? "No story yet." : `No story yet: it starts ${when}.`;
}
