// The office's channels (office-and-city.md section 11.5's table, with Acts 2 and 3's joints) and the run's intro
// (section 12.2). A channel carries a what to the office when the last speaker would not know it. Act 2 has no chalk,
// no Ida and no window: Tuesday is gone from the Flats (run-whole.md 1.4), Ida waits for word, and the window shows
// Coyle's sedan. Act 3 brings Tuesday's chalk back, and the window looks out on the new lamp.

import type { Channel, IntroPanel } from "./types.ts";

const NOTE = "A note under the door, in pencil:";
const PHONE = "The telephone. A voice that gave no name:";
const TAG = "A toe tag through the slot, in Doc's hand:";
const COBBLER = "Feld the cobbler, up the stairs with a message:";
/** Ida's joint, which Act 1's call also opens on (story v3 7.1). */
export const IDA_ON_THE_LANDING = "Ida Pruitt on the landing, smelling of lye:";

export const channels: readonly Channel[] = [
  { id: "door", object: "letter_slot", joint: { 1: NOTE, 2: "A note under the door, damp from the stairs:", 3: NOTE } },
  { id: "phone", object: "telephone", joint: { 1: PHONE, 2: PHONE, 3: PHONE } },
  { id: "paper", object: "letter_slot", joint: { 1: "The evening *Ledger*, thrown up the stairs:", 2: "The evening *Ledger*, wet from the stoop:", 3: "The *Ledger*, a story below the fold:" } },
  // The road kid from Tuesday's fire brings a chalk lead to the door: his "Old Tuesday sent me." opens its card in Act 1
  // (W5). Act 3's joint is cut (the words table: the chalk and the kid behind the glass are the picture).
  { id: "chalk", object: "door", glass: "office/glass/tuesday", speaker: "bust/tuesday", bringer: "bust/road_kid", joint: { 1: "Old Tuesday sent me." } },
  { id: "tag", object: "letter_slot", speaker: "bust/doc", joint: { 1: TAG, 2: TAG, 3: TAG } },
  { id: "ida", object: "door", glass: "office/glass/ida", speaker: "bust/ida", joint: { 1: IDA_ON_THE_LANDING } },
  { id: "window", object: "window", joint: { 1: "Through the window, from Tar Street:", 3: "Through the window, from under the new lamp:" } },
  { id: "cobbler", object: "door", glass: "office/glass/cobbler", joint: { 1: COBBLER, 2: COBBLER, 3: COBBLER } },
  { id: "rosa", object: "telephone", speaker: "bust/rosa", joint: { 2: "The telephone. Rosa, over the band:", 3: "The telephone. Rosa, over the band:" } },
];

// The owner, 2026-12-08 (BRIEF 5.14, 5.17: the old hook "just doesn't fit", "pretty weak"): the hook is Ida's
// paper, the 1921 note that put Dot on account, and its witness is Augie. The words are the words table's
// (docs/yard/noir/words/words.json, BUILD-WORDS W1, 2026-12-09): Ida speaks panels 2 to 4; the black line, panel 1's
// line and Act 1's call are cut there and wait on W3, which stops showing them.
export const black = "Start with what I signed.";

export const intro: readonly IntroPanel[] = [
  { panel: "panel/intro/city", line: "Harrow, 1931. Hale's face on every wall. Men in every boxcar." },
  { panel: "panel/intro/desk", line: "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?" },
  { panel: "panel/intro/dot", line: "That's my Dot. I owed the Ragman money, and he took her for it when she was nine. She's run off from him now. Will you bring her home?" },
  { panel: "panel/intro/stove", line: "I put my X on that paper, and a policeman signed it for me." },
];

/**
 * The intro's version (story v3 7.1): a profile keeps the version it last saw in full and plays the panels while it
 * is below this. The first intro was 1 (a stored `true`); a new intro raises it, so every profile sees it once.
 */
export const INTRO_VERSION = 3;
