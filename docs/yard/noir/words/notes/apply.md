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
- Dry run 2: the census tools failed on the applied game: STORY_IN_CLIENT and route.ts's ui() find client strings by
  their old text, and plan.ts leaves out a plan line only while a built string holds it (once the table is applied,
  the old built text is gone and 30 plan rows reappeared). Fixed in the census tools (table.ts reads words.json): each
  reads a string by its old text or its new, and the plan is read against the game as the table was made from it. The
  census of the unapplied game is unchanged by this (checked row by row against the trunk's own census).
- The census reads no one-word label: `account.ts:34` ("THE FENCE", new "SHOP") would leave the census. apply.ts now
  scans the client as edited before writing and takes back any edit whose key would not read its new text.
- After apply, `join.ts` (write) drops the entries of removed strings from words.json (it holds only live census rows);
  they stay in their section files. Its --check then names only what the trunk merge moved (core and narrate.ts, 96)
  and the trunk's two new noirWords rows.
- Dry run 3 (final tool): 133 files written, the second run wrote none; typecheck green; join.ts --check as above.
- Dry run 3's tests showed the name rewriting in test quotes over-reach: "The Floor" (a wiki heading the table renames)
  is still the relics' rules word, and "Pick" (a card) is still the start of "Pick a target." A name is now rewritten
  inside a test's quote only when no string of the game, as the apply leaves it, still shows it as a phrase.
- Dry run 4 (tool at 8f33a33f7): 127 files written (content 36, client 47 with every line count kept, the recording
  notice, the bible, 42 tests); the second run wrote none; typecheck green; census 3,418 rows down to 3,312 (the 106
  removed); join.ts --check after join.ts: 98 problems, all the trunk merge's. Tests against the unapplied branch:
  gameplay 3,987/0 became 3,921/57, client 609/8 (frames.jsonl missing, both runs) became 584/33. The causes, the lists
  and the table's own faults the run found are in apply-report.md. The carbon test passes before and after and fails
  on a planted line.
- Committed: the tool (apply.ts, apply-source.ts, apply-probe.ts, apply.test.ts), the census tools' changes (client.ts,
  route.ts, plan.ts, table.ts), the carbon regression test, apply-report.md. The game is unchanged on yard-words.
