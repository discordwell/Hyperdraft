# Check A notes: the rulings unit and the tool unit (W1)

The independent check of two finished units: the maintainer's rulings
(period names back, owner-lines.md) and apply.ts (W1). Appended as it goes.

## Start

- Branch yard-words at a1aefd405. Notes file new; no earlier run.

## Part 1 so far (the rulings)

- owner-lines.md against `git show eee8fbd86:docs/yard/noir/words/first-run.new.md`: every spoken line of the sent
  run is there, in play order, with its speaker; every quote matches a `new` text in words.json exactly (two are a
  hook and its hands joined: the landlady's Sorkin card, the chalk card). Every differing line shows what he was sent.
- Missing: the plan's closing Act 1, panel 3, Augie's "I signed the Ragman's papers for two years and never read
  one." (seams, plan: key). It is on his run after the Ragman's close and before ACT TWO; owner-lines says the plan
  adds two lines and lists those two, so this third one is missing. Fixing in owner-lines.md.
- owner-lines names the chalk boy "The road kid", the same words as the jungle enemy's plate it lists as a period
  name back. The rulings say the game shows one road kid; the owner's own list shows two. Renaming the speaker.
- Period words in the table by census kind: none in a button, note, notice, heading, setting or tooltip line.
  Restored names only on plates (tooltips), steps, cards, relics, lead titles and in mouths.
- dayoff.tsx:48 "The Fence" (the shop sign's tooltip title) is in no census row: a third name for the shop the table
  cannot reach (the rulings unit listed it).
- census.ts --check fails at the branch head (a1aefd405): the trunk merge b9bf3ae86 moved 54 shared keys
  (narrate.ts, observe.ts) and added noirWords.pass/passed. Regenerated in a scratch copy: join.ts --check then has
  100 problems. The rulings unit's "all pass" was before that merge.

## Part 2 so far (the tool)

- Scratch worktree at a1aefd405. Unapplied: game* fast tests 3,987 passed 0 failed; client 609 passed 8 failed
  (frames.jsonl). apply.ts: 596 rewritten, 106 removed, 127 files, as reported. Second run: 0 files, 702 already new.
- Applied: game* 3,921 passed 57 failed; client 584 passed 33 failed; pnpm typecheck exit 0. Same as reported.
- apply.ts --check after the apply fails on 64 (10 unplaced, 11 moved, 43 gone): the 54 moved/gone are all shared
  core/narrate keys, and the outcome code tests moved/gone before SHARED, so --check cannot pass until the table is
  re-keyed.
- Read in place: story/act1.ts (closes, swaps, day offs, beat, hazed), act1/cases.ts, wine-cellar.ts, boss.ts,
  channels.ts (intro), acts.ts (act cards), Margin.tsx, dayoff.tsx, Drawers.tsx, NewRun.tsx, Room9.tsx, LeadCard.tsx,
  Settings.tsx, Title.tsx, guided.ts, runlog/words.ts. Each new text is the table's, in its field.
- Cuts: a tail removal also eats the kept neighbour's trailing comma (acts.ts Act 2 calendar, 6 more); a middle
  removal leaves the removed property's comment behind (acts.ts Act 3, "Act 2's twist in one line."). Cosmetic.
- INTRO_VERSION stays 2 after the apply; BUILD-WORDS section 6 says W1 makes it 3. A profile that saw version 2 (the
  owner's) would never see the new panels.
- The Strand swap the report calls a table fault is a plan dependency: the table moves Strand's warning to Section
  Four, whose built opening is still the shift boss's.
