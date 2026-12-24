// The words of a game's pages by the hand that plays: its pages drawn for a finger, on a phone and on a tablet, and for a
// mouse, and each saying among them that names the other hand's gesture (as asked, 2026-12-23: "Tap" where a finger is
// used, "Click" with a mouse). Loaded beside the game's client, as marks.tsx is, by test/hand-words.test.ts.

import type { GameClient, GameShape } from "../../src/game.ts";
import type { Window } from "./marks.tsx";
import { DESK, PHONE, drawPages } from "./marks.tsx";

const TABLET: Window = { w: 1180, h: 820, form: "desk", by: "touch" };

const OTHERS: Readonly<Record<Window["by"], RegExp>> = {
  // Not a foe's move called The Clicking Stops, nor a video called Click, Click.
  touch: /\b(?:right[- ])?click(?:s|ed|ing)? (?:a|an|any|anywhere|again|both|here|it|its|on|one|the|there|to|where)\b|\bhover(?:s|ed|ing)?\b|\bmouse\b|\bpointer\b|\bpoint(?:s|ed|ing)? at\b/i,
  // Not a foe's move called Tap or Swipe, nor a trophy that is a Foam Finger.
  mouse: /\b(?:tap|swipe) (?:a|an|any|anywhere|again|both|here|it|its|on|one|the|there|to|where)\b|\b(?:a|your) finger\b/i,
};

const plain = (s: string): string => s.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();

/** What a page says: its text, block by block, and what its controls say pointed at, held or read aloud. */
export function wordsOf(markup: string): readonly string[] {
  const bare = markup.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, "");
  const said = [...bare.matchAll(/ (?:data-tip-line|data-tip-title|data-tip|aria-label|title|aria-description)="([^"]*)"/g)].map((m) => m[1]!);
  const text = bare.replace(/<\/?(?:span|b|i|em|strong)\b[^>]*>/g, "").split(/<[^>]*>/);
  return [...said, ...text].map(plain).filter((x) => x !== "");
}

/** Whether a saying names a gesture of the other hand's. */
export const ofTheOther = (by: Window["by"], said: string): boolean => OTHERS[by].test(said);

/** Each saying of a game's pages that names the other hand's gesture, with the hand and the first page it stands on, and how many sayings were read. */
export function misnamed(game: GameClient<GameShape>, steps: number): { readonly wrong: readonly string[]; readonly read: number } {
  const wrong = new Map<string, string>();
  const read = new Set<string>();
  drawPages(game, steps, () => [DESK, TABLET, PHONE], (markup, { by, form }, where) => {
    for (const said of wordsOf(markup)) {
      read.add(`${by} ${said}`);
      if (ofTheOther(by, said) && !wrong.has(`${by} ${said}`)) wrong.set(`${by} ${said}`, `${by}, ${form}, ${where}: ${said}`);
    }
  });
  return { wrong: [...wrong.values()], read: read.size };
}
