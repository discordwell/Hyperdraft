# A4 r4 p0 fix: notes

- Lane: the gameplay lane of delve (`pnpm yard stage where A4 --game delve`), head 5286d0010 at start, tree clean.
- Round's reason (journal): soft gate `content.act-seams` fails on both seams (no closing, opening or row scene).
- Gate at 9cf4bd3b4543 (r3): bands core-share, counts-explained fail; advisory story.seams, words.cold-read-list fail.
- Late notes read at start: 246 rows, LN1 to LN491 (the launch list). No row since LN370 says whether block world's
  story pages come back. Ask A4-seam-scenes (owner) still open.
- Owner's later word: story interruptions out of block world, through Codex (6664a59af; BRIEF 5.41; yard/notes/combo.md
  "Story pages: out, as you told Codex"). LN370: do not put the pages back to pass the checks.

## Decision (07:30)

- content.act-seams: kept as the owner left block world (no seam scene). Not put back: his ask through Codex is the
  latest word, LN370 says the same, and test/map.test.ts "advances acts and ends the run without cutscenes" holds it.
- Core plays a seam as log panels only (core run/days.ts endDay: actEnded, actStarted); delve's client draws none
  (views.tsx over: null). Declaring closing/opening with nothing drawing them would be a scene no one sees.
- Filed ask A4-story-row (harness): a game's kept row sets every-game rows aside; the four story checks read it. The join
  planned it (combo-plan step 6) and never filed it.
- Data gates at head 5286d0010: act-seams fail (2 seams); player-text-words 849, no-text-says-no-effect 1684,
  owner-numbers, pieces-read 121, spine-must 17, dates-agree pass.
- Judges' tests at head (14 files, 225 tests) pass: offers-untied, quarry, late-arrival, events, kit, late-offers,
  lamplight, lights-lit, pool/rules, pool/trader, reminder-words, words, story, map. Log in the scratch folder.
- LN538, LN540, LN541 hold: content/index.ts economy (gold ranges 10-20, 25-35, 95-105; fence 5 cards + 2 of her own +
  3 keepsakes, one half price).
- Late notes re-read: 246 rows, no new row.

## Tried and taken back (07:50): the trunk's forked opens

- The trunk merge at this round's start brought core MapRules `opens: "fork"` (only-skating T2 r5, B5.14-seams): a later
  act opens on its map with its cold opens as row 0's stops. Tried it in delve (content/map.ts), with the client's
  act-end line and two tests. The run lands on Act 2's and Act 3's map with three ways, as meant.
- Cost, measured on 300 seeds (probe in the scratch folder, probe-pages.ts): pages with three ways 0.763 -> 0.606
  (test/map.test.ts holds > 0.7, LN46); row 0's three stops lead to one or two of row 1, so Acts 2 and 3 gain about 250
  two-way pages. The opening page's three stops are all "Fight" with the same pay and no name (the open kind is not
  `named`), a choice of the same (WORDS rule 8): counted as a page, "same" goes 0.007 -> 0.174.
- Taken back: it trades LN46 and WORDS rule 8 for B5.14-seams' "no forced fight", whose heal half already holds. The
  trial patch is kept in the scratch folder (fork-trial.patch). The tree is clean again.

## Report (08:00)

- Report written: run/results/A4/r4/p0/fix.md. Late notes re-read before finishing: 246 rows, none new.
- Open: act-seams (asks A4-seam-scenes, A4-story-row), LN467 bridges (A6), bands core-share and counts-explained,
  A4-preview, run policy weights (A6), Keld's keepsakes (A3-bench-keepsakes), cold read (A4-machine-browser).
