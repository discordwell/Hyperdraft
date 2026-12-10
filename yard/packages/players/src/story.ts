// The story between cases in the text game (office-and-city.md §9.3): the day's passages printed once, in full mode,
// after the step that turned the day and before the board, and reprinted by `story`. The words are the story's own
// (content-noir's `toldOf`); this file sets them as lines of text. The simulated players never call it.

import type { Passage, Told } from "@yard/content-noir";

/** Who a passage is said by, as a name: a bust's person, or Augie. */
function speakerName(p: Passage): string | null {
  if (p.speaker === "augie") return "Augie";
  if (!p.speaker.startsWith("bust/")) return null;
  return p.speaker.slice(5).split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

const plain = (s: string): string => s.replace(/\*/g, "");

/**
 * The day's passages that hold words, as text lines, the close scene first: "The story:", then each passage indented,
 * or none. An arrival in the office is a picture with no words (BUILD-WORDS W4), and the board lists its lead.
 */
export function storyText(told: Told | null): string[] {
  const said = (p: Passage): boolean => p.lines.length > 0 || (p.under?.length ?? 0) > 0;
  const office = told?.office.filter(said) ?? [];
  const scene = told?.scene != null && said(told.scene) ? told.scene : null;
  if (scene === null && office.length === 0) return [];
  const out = ["The story:"];
  if (scene !== null) {
    const who = speakerName(scene);
    if (scene.lines.length > 0) out.push(`  ${who === null ? "" : `${who}: `}${plain(scene.lines.join(" "))}`);
    if (scene.under !== undefined) out.push(`    ${plain(scene.under.join(" "))}`);
  }
  for (const p of office) {
    const who = speakerName(p);
    out.push(`  At the office${who === null ? "" : `, ${who}`}: ${plain(p.lines.join(" "))}`);
  }
  return out;
}
