// The office's channels (office-and-city.md section 11.5's table, with Acts 2 and 3's joints) and the run's intro
// (section 12.2). A channel carries a what to the office when the last speaker would not know it. Act 2 has no chalk,
// no Ida and no window: Tuesday is gone from the Flats (run-whole.md 1.4), Ida waits for word, and the window shows
// Coyle's sedan. Act 3 brings Tuesday's chalk back, and the window looks out on the new lamp.

import type { Channel, IntroPanel } from "./types.ts";

const NOTE = "A note under the door, in pencil:";
const PHONE = "The telephone. A voice that gave no name:";
const TAG = "A toe tag through the slot, in Doc's hand:";
const COBBLER = "Feld the cobbler, up the stairs with a message:";
const CHALK = "Tuesday's chalk on my door frame, and a road kid:";

export const channels: readonly Channel[] = [
  { id: "door", object: "letter_slot", joint: { 1: NOTE, 2: "A note under the door, damp from the stairs:", 3: NOTE } },
  { id: "phone", object: "telephone", joint: { 1: PHONE, 2: PHONE, 3: PHONE } },
  { id: "paper", object: "letter_slot", joint: { 1: "The evening *Ledger*, thrown up the stairs:", 2: "The evening *Ledger*, wet from the stoop:", 3: "The *Ledger*, a story below the fold:" } },
  { id: "chalk", object: "door", glass: "office/glass/tuesday", speaker: "bust/tuesday", joint: { 1: CHALK, 3: CHALK } },
  { id: "tag", object: "letter_slot", speaker: "bust/doc", joint: { 1: TAG, 2: TAG, 3: TAG } },
  { id: "ida", object: "door", glass: "office/glass/ida", speaker: "bust/ida", joint: { 1: "Ida Pruitt on the landing, smelling of lye:" } },
  { id: "window", object: "window", joint: { 1: "Through the window, from Tar Street:", 3: "Through the window, from under the new lamp:" } },
  { id: "cobbler", object: "door", glass: "office/glass/cobbler", joint: { 1: COBBLER, 2: COBBLER, 3: COBBLER } },
  { id: "rosa", object: "telephone", speaker: "bust/rosa", joint: { 2: "The telephone. Rosa, over the band:", 3: "The telephone. Rosa, over the band:" } },
];

export const black = "Start with the four dollars.";

export const intro: readonly IntroPanel[] = [
  { panel: "panel/intro/city", line: "Harrow, 1931. Hale's face on every wall. Men in every boxcar." },
  { panel: "panel/intro/four_dollars", line: "Ida Pruitt paid me four dollars. It was what there was." },
  { panel: "panel/intro/dot", line: "Her girl, Dot. Nineteen, red hair, eleven days gone." },
  { panel: "panel/intro/stairs", line: "The police wrote her off. I used to be the police." },
];
