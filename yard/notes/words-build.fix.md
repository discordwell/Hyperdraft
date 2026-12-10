# Words build: the fix (working notes)

Branch `yard-words-build`, worktree `yard-wb`, from c6b250d8d (2026-12-09). The three lookers' findings:
`words-build-look-cold.md` (C), `words-build-look-words.md` (W), `words-build-look-screen.md` (S). Their shot folders are
not committed (cold's is 298 MB; the screen's sit git-ignored under `packages/client/shots/`). Report: the last section
of `words-build.md`.

Continue from the log's last line when this file exists.

## Log

- Start: committed the three findings files and the screen looker's notes.
- cfb633296: one face per lead. `cardWords` (content story/card.ts) gives a lead its own bringer however it came; a
  close's lead-in goes only on its speaker's own lead; the channel's joint when the road kid brings it, by the office or
  at Tuesday's fire. The map pin and a close's pin show the same face (`leadFace`), the pin's hover the card's speech.
  Test: card-close.test.ts (the Fire Bell at the landlady's close is the neighbor's, no lead-in; the tower at
  Tuesday's fire is the road kid's with "Old Tuesday sent me."; pin face = card face for every way a card is reached).
- Same commit: Tuesday's close is the plan line owner-lines.md sent ("The Ragman taught her that. ..."), first-run.new.md
  50 with it. The Ragman's arrival line opens all three boss forms (the vault: from where he waits, `waits` at the back;
  Dot staged as person.dot_vault / dot_loft / dot_cage, the cage form's reverse shot moves her with the cage). The two
  lead lines that rotted ("It's Friday.", "an hour ago") cut. Three done cuts dropped from chrome (their files moved).
  Table checks all pass. Content hash moved: frames and the trace re-record at the end (her-mark.test.ts reads frames).
- aaf27e967: the tooltips and the log. A keyword's tooltip is the glossary's one sentence (keywords.ts `short`), so no
  "(rule 21)", no "Both cards included"; Inspect's "(rule N)" gone too. Step tiles: no "Open together with ...", no
  "Opens when ..."; a Defeat is "Beat {who}."; the optional's "Your symbols go here first this turn."; held symbols
  "go on the next steps when they open"; the fist's flag "Closing it by fighting: ...". Intents "less your Block".
  Shaken's math "(a third less)" (test: chips.test.ts against the glossary). Paired's badge no longer points at a
  "Paired:" text. "Press for its moves" once a profile (ENEMY_PRESS). Foes numbered only beside a namesake (client
  model, store, protocol narrate's namer; "A debtor" for a kind no screen named). One name per case: Session.caseTitle
  (the lead followed) in the band, the name over the first frame, the receipt, the journal (summary, calendar), the
  log's "A case begins" (narrate's `caseName` option). SHOP on the map's sign; the shop's tooltip says buying or taking
  out a card takes the day; the padlock "Follow a lead from the map first.". The log drawer: spoken headings (no "#10"),
  header outside the scroll, a press outside closes it. The shop's empty quote gone. Notes keep off the band's tiles;
  the day-off note's selector fixed; last-day before the map's note. Intro panels hold 1.5 s + 350 ms a word (test);
  the notebook opens on the intro's four lines; Act 1's card every run (tests). Seam lines beside their speakers' faces.
  Elite take "N more, likelier to be rare"; "1 more day". "It goes into your deck." cut. Table settled (settle.py in
  the scratchpad), all checks pass. 8 client tests wait on frames.jsonl (content hash): re-record at the end.
- 16f92771e: an arrival in the office names its lead under the pointer and a press turns up its card on the map (hub
  `{ at: "map", lead }`); spec in hub.spec.ts. The Peacoat's and Big Sal's head discs measured again on the words art's
  idles (heads.ts). Waiting figures kept clear of bystanders (scene.ts clearOfFighters takes the people). The desk
  sergeant (Night Court) and the brakeman (the water tower) stand at the left where they speak. The vault's room is
  "The Ragman's Vault" (its forecast said the Loft). No Casebook button in a fight with nothing learned. A silent lead
  card gives its room to its picture. The new-run screen keeps the record notice's room (the buttons stay put). The Hot
  tip's glossary sentence in plain words. words-fix.spec.ts: the log's ✕ in sight and a press outside closes it; no
  empty quote at the shop at both sizes; a fight's notes off every band tile at both sizes.
- owner-lines.md: day 12 staged as built; a section of the lines other runs meet (each with who says it; the two cards
  changed since he was sent them). Committed.
- 701fdf362: Her Mark's words say `actNames: false`, so the log's act line is "ACT TWO." (core Words option; protocol
  narrate; hand-run test).
- Then: a day off's wordless close goes on to the office after 2.5 s (rule 8; a press still goes at once); the
  casebook's log line keeps its stop. Frames recording (pnpm game:frames --workers 2) since 16f92771e.
- 2fc64952f: the intro's paintings fetched during the freeze and black. 3313e9dfd: hub.spec's day off close goes on by
  itself.
- Frames recorded (pnpm game:frames --workers 2, 1,660 s). ed41d0181: the trace gate recorded again (587.7 s on 2):
  100 of 101 digests move, and with the digest set aside every line is the base's; the text digest's sample written
  again, its behaviour parts the same.
- words-build.md: the fix's section written (what the owner sees, what stands and why, the painter's list, what is
  open); the loops and the play build to be added.
- Loops at the head from here: typecheck, pnpm game --workers 2, then pnpm gfx, gfx:input, the played Act 1.
- b26b36cf4: a game's words say whether the log numbers every foe (`numberEveryFoe`; Her Mark false), so the chassis
  contract tests keep "Scaffold Dummy 1"; the manual test's Loft row. pnpm game 37 of 38 (the story check tests, W12's,
  as at the base).
- The first gfx at the head: 44 failing frames. Mine: person/dot_* missing from the catalog (fixed: busts, cast, catalog,
  catalog.gen by sync-art), Augie over Dot's face in the vault and the cage's reverse shot (Dot moved to the vault's left
  corner; not drawn in the reverse shot), and told figures kept behind a fighter once bystanders blocked their stretch
  (fallback to the fighters-only stretches). Frames and the trace recorded again (2,138 s; 544.7 s; against the join
  100 of 101 digests move and nothing else).
- gfx at the head: 357 frames, 33 failing, every one a base class (the join's count); facts 1,785 pages, 0 mismatches,
  22 of 22 plants; drawn ok. Boss forms looked at: Dot in the vault's corner with the Ragman, behind the wire, in the
  pigeon loft, the Ragman's line over each.
- gfx:input: the resize sweep stops on the scry panel's jump (the base's). The input specs alone: 237 passed, 4 skipped,
  3 failed, all mine and fixed (a tile's tooltip, Act 1's card on run 2, the glass arrival over the door's middle at
  930x818); those files and mine again: 55 of 55.
- The played Act 1 passes (seed 10, 461 actions, 10.3 min). The play build rebuilt at 6e095002c into the main checkout's
  art-runs/yard-noir/review/play-build-words (content 6635ece7facb87e8). The walker (scratchpad walk/) read the new
  build: the map's Shop, Tuesday's close and the boss's first frame changed, every other screen the same;
  first-run.built.md brought current. words-build.md's last section finished. Done.
