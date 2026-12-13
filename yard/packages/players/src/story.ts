// The story between cases in the text game (office-and-city.md §9.3): the day's passages printed once, in full mode,
// after the step that turned the day and before the board, and reprinted by `story`. The words are the story's own
// (content-noir's `toldOf`); this file sets them as lines of text. The simulated players never call it.

import type { Game, Observation } from "@yard/core";
import { storyStartsWord, wordsOf } from "@yard/core";
import type { Passage, Told } from "@yard/content-noir";

/** Who a passage is said by, as a name: a bust's person, or Augie; null for a channel (an arrival drawn in the office). */
function speakerName(speaker: Passage["speaker"]): string | null {
  if (speaker === "augie") return "Augie";
  if (!speaker.startsWith("bust/")) return null;
  return speaker.slice(5).split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

const plain = (s: string): string => s.replace(/\*/g, "");

/**
 * The day's passages that hold words, as text lines, the close scene first: "The story:", then each passage indented,
 * or none. An arrival in the office is a picture with no words (BUILD-WORDS W4), and the board lists its lead.
 */
export function storyText(told: Told | null): string[] {
  if (told === null) return [];
  const out = ["The story:"];
  // A close's speeches, each by its speaker (BUILD-WORDS W6: the school has two); the lead it hands on is on the board.
  const sc = told.scene;
  for (const sp of sc === null ? [] : [{ speaker: sc.speaker, lines: sc.lines }, ...(sc.answer === undefined ? [] : [sc.answer])]) {
    if (sp.lines.length === 0) continue;
    const who = speakerName(sp.speaker);
    out.push(`  ${who === null ? "" : `${who}: `}${plain(sp.lines.join(" "))}`);
  }
  // An arrival in the office is a picture with no words (BUILD-WORDS W4): only a line said there prints.
  for (const p of told.office) {
    if (p.lines.length === 0) continue;
    const who = speakerName(p.speaker);
    out.push(`  At the office${who === null ? "" : `, ${who}`}: ${plain(p.lines.join(" "))}`);
  }
  return out.length === 1 ? [] : out;
}

/**
 * What `story` says before any passage: when the game's story first speaks, in its own words (core `Words.storyStarts`),
 * or only that there is none yet where the game does not say.
 */
/**
 * The scenes a map's row played as the run came to it (core MapView.scenes), as the story's lines: "The story:", then
 * each spoken line with its speaker and each narrated line plain; none where the step played no scene. The story of a
 * game told by its map's scenes (ask delve A1-story-command: `story` said "No story yet" after the first act's middle
 * scene had played).
 */
export function sceneStory(after: Observation): string[] {
  const lines = (after.run.map?.scenes ?? []).flatMap((x) => x.panels.flatMap((p) => p.lines.map((l) => (l.narrated === true || l.name === undefined || l.name === "" ? `  ${plain(l.says)}` : `  ${l.name}: ${plain(l.says)}`))));
  return lines.length === 0 ? [] : ["The story:", ...lines];
}

export function noStoryYet(game: Pick<Game, "words">): string {
  const when = storyStartsWord(wordsOf(game));
  return when === null ? "No story yet." : `No story yet: it starts ${when}.`;
}
