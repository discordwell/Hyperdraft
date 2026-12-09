// The story between cases in the text game (office-and-city.md §9.3): the day's passages printed once, in full mode,
// after the step that turned the day and before the board, and reprinted by `story`. The words are the story's own
// (content-noir's `toldOf`); this file sets them as lines of text. The simulated players never call it.

import type { Passage, Told } from "@yard/content-noir";

/** Who a scene's speech is said by, as a name: a bust's person, or Augie. */
function speakerName(speaker: Passage["speaker"]): string {
  if (speaker === "augie") return "Augie";
  const id = speaker.startsWith("bust/") ? speaker.slice(5) : speaker;
  return id.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

const plain = (s: string): string => s.replace(/\*/g, "");

/** The day's passages as text lines, the close scene first: "The story:", then each passage indented, or none. */
export function storyText(told: Told | null): string[] {
  if (told === null) return [];
  const out = ["The story:"];
  // A close's speeches, each by its speaker (BUILD-WORDS W6: the school has two); the lead it hands on is on the board.
  const sc = told.scene;
  for (const sp of sc === null ? [] : [{ speaker: sc.speaker, lines: sc.lines }, ...(sc.answer === undefined ? [] : [sc.answer])]) {
    if (sp.lines.length > 0) out.push(`  ${speakerName(sp.speaker)}: ${plain(sp.lines.join(" "))}`);
  }
  for (const p of told.office) out.push(`  At the office. ${plain(p.lines.join(" "))}`);
  return out.length === 1 ? [] : out;
}
