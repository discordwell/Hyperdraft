# W1: apply.ts, notes

Unit W1 of `../BUILD-WORDS.md`: the tool that writes `words.json` into the game by key. Appended as the work goes; a later session continues from the last line.

## 2026-12-09

- Merged `origin/yard-trunk` (c80f80a88) into `yard-words` as b9bf3ae86. No conflicts; the lockfile did not move, so no `pnpm install`.
- Read W1, section 0 and section 5 of BUILD-WORDS.md; the census tools (census.ts, content.ts, client.ts, rows.ts, join.ts).
- Shape of the work (2761 entries): 902 client keys (file:line[:n]), ~1100 content keys (paths), 48 protocol, 8 core, 122 plan:, 72 new:.
- Finding a content key's literal: 765 changed entries match one literal in content-noir/src; 128 match two or more
  (street cases repeated per act, a case name equal to its lead's title, shared constants). Decision: a probe. The tool
  copies content-noir/src to a temp folder with every candidate literal tagged, runs the census's own content walk
  there in a child process, and reads which tag each key shows: exact for shared constants and DSL helpers, and a key
  built from several literals shows several tags and is listed. Identifier-like literals ("fence") are not tagged (a
  tag would break a lookup); noirWords keys resolve by property path instead.
- Client keys: client.ts's scan now returns each string's source range, so a key file:line:n is the census's own nth string.
- Cuts, by what the type allows (W1: "removes the field where the data type allows it"):
  removed: a close's lines (cracked, passed, a swap's), a beat's line (line?), a case's opening line (Line | null),
  told?, an act card's card?, a district's owner (string | null), a hazed teaser and a lead hook (records), an add, a
  day off's line, the walk line, a tooltip's line under its title (client).
  waiting: case openings and act calls, the black line and an intro line (W3); passages, joints, the caption, the
  blotter's lines (W4); a lead's back text (W5); hands (W6: tell.ts reads hands to decide whether a close hands a lead
  on, so removing it would change the flow); casts (a cast name is how a step or a line finds its enemy; W7's plate);
  required names of things the plan takes out of the game (the Spur form, Dunne's and Hale's kinds, retired flags,
  Section Four's lead): the story build in yard-story; other client cuts wait on the unit whose file holds them.
- An array element is removed only when no element after it stays (removing it would renumber the keys after it).
- Core (observe.ts) and protocol/narrate.ts are shared by every game (the anchor and delve read them): not applied, listed.
- Dry run 1 (throwaway branch w1-dry-run, deleted): 115 files written; the second run wrote nothing. Found: a tooltip's
  `line` is required (TipWords), so every client cut now waits on its screen's unit; removing whole lines in
  symbols.ts renumbered 209 client keys (keys are file:line), so client edits must keep each file's line count; some
  new texts ask for code that is not in scope (`{other}`, `{game}`, `discarded`), so new code is written only when its
  names are near; removing an `add` removed its flag's only reader (lint 6), so adds wait on W6; tests quote names
  inside longer strings (an intent's text), so names are rewritten inside test quotes, longest first.
