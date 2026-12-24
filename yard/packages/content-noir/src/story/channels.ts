// The office's channels (office-and-city.md section 11.5's table) and the run's intro (section 12.2). A channel brings a
// lead to the office when the last speaker would not know it. Since the words build (BUILD-WORDS W4, 2026-12-09) an
// arrival is a picture with no words: the telephone ringing, a note under the door, a face at the door's glass, the
// paper on the mat, chalk on the frame, smoke at the window. Act 2 has no chalk, no Ida and no window: Tuesday is gone
// from the Flats (run-whole.md 1.4), Ida waits for word, and the window shows the rain. Act 3 brings Tuesday's chalk
// back, and the window looks out on the new lamp.

import type { Channel, IntroPanel } from "./types.ts";

export const channels: readonly Channel[] = [
  { id: "door", object: "letter_slot", shows: { prop: "note" }, joint: {} },
  { id: "phone", object: "telephone", shows: { ring: "telephone" }, joint: {} },
  { id: "paper", object: "letter_slot", shows: { prop: "paper" }, joint: {} },
  // The road kid from Tuesday's fire brings chalk leads, with a face of his own (act1.pictures.md); his "Old Tuesday sent
  // me." opens a chalk lead card he brings in Act 1 (W5). Act 3's joint is cut (the words table: the chalk and the kid
  // behind the glass are the picture).
  { id: "chalk", object: "door", shows: { prop: "chalk", glass: "office/glass/road_kid" }, speaker: "bust/tuesday", bringer: "bust/road_kid", joint: { 1: "Old Tuesday sent me." } },
  { id: "tag", object: "letter_slot", shows: { prop: "tag" }, speaker: "bust/doc", joint: {} },
  { id: "ida", object: "door", shows: { glass: "office/glass/ida" }, speaker: "bust/ida", joint: {} },
  { id: "window", object: "window", shows: { ring: "window" }, joint: {} },
  { id: "cobbler", object: "door", shows: { glass: "office/glass/cobbler" }, joint: {} },
  { id: "rosa", object: "telephone", shows: { ring: "telephone" }, speaker: "bust/rosa", joint: {} },
];

// The owner, 2026-12-20: the hook is told every run in one line, and 1931 is the only year spoken.
// He had skipped the panels on every run and never met the 1921 note. Augie says it on black, the one beat every run
// shows (Esc on the freeze lands there too): one plain past-tense sentence beside his face (VOICE.md rules 1 and 3).
export const opening = { by: "bust/augie", line: "Ten years ago the Ragman took nine-year-old Dot Pruitt for her mother's debt, and I signed the paper as witness." } as const;

// The owner, 2026-12-08 (BRIEF 5.14, 5.17: the old hook "just doesn't fit", "pretty weak"): the hook is Ida's
// paper, the 1921 note that put Dot on account, and its witness is Augie. The words are the words table's
// (docs/yard/noir/words/words.json, BUILD-WORDS W1 and W3, 2026-12-09): Ida speaks panels 2 to 4; panel 1's painting
// (Harrow from the lake, Hale on the billboard) carries itself, and black before the panels has no line.
export const intro: readonly IntroPanel[] = [
  { panel: "panel/intro/city" },
  { panel: "panel/intro/desk", by: "bust/ida", line: "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?" },
  { panel: "panel/intro/dot", by: "bust/ida", line: "That's my Dot. I owed the Ragman money, and he took her for it when she was nine. She's run off from him now. Will you bring her home?" },
  {
    panel: "panel/intro/stove",
    by: "bust/ida",
    line: "I put my X on that paper, and a policeman signed it for me.",
    // Augie's narrated line (VOICE.md rule 3), his portrait in 1931 at his desk with the same paper (first-run.new.md 8).
    then: { by: "bust/augie_paper", line: "I read her all of it but my name." },
  },
];

/**
 * The intro's version (story v3 7.1): a profile keeps the version it last saw in full and plays the panels while it
 * is below this. The first intro was 1 (a stored `true`); a new intro raises it, so every profile sees it once. 5: the
 * words build's panels, each line beside its speaker's face and Augie's line under Ida's on panel 4 (W11's join); 4 (panel
 * 1's line cut, W3) and 3 were never played outside the builders' tests.
 */
export const INTRO_VERSION = 5;
