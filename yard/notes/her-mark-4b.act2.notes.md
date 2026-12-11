# Her Mark, stage 4, wave b: act2's notes

Part: act2 (C7 and C2, C3, C4 with R2's content, C6, then C5; the words table, the bible, the story checks' report).
Split: `notes/her-mark-4b.split.md`. Scratch: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-b/act2/`.

My task text says: write only my paths and do not commit (the integrator commits; the split's section 0 says each part
commits, and engine does). I follow the task: nothing of mine is committed or staged by me.

## Progress

- 2026-12-10: started. Read the split, the BUILD documents, VOICE.md, the words table's Act 2 entries.
- Engine's types, R2 and R6 are in (672eb51b9, b70c323b6, de0bee9c4).
- Content built (C7, C2, C3, C4, C6, C5) in `packages/content-noir/src`, all in the working tree.
- Tests: `flood.test.ts` new; acts-2-3, cold-open, story, seams, lints, content, vocab-text, verify/vocab (V14 to
  ruling 9), flag-runs (an act's closing and its late case). At the end: content-noir fast 2226 passed, sweeps pass
  (game and sweeps together 2521); the words tools' tests 76 passed; engine's late-case and water tests pass on it.
- Words tools: census walks step lines, traits (rules text) and the late case; the plan walk reads the names; rekey
  counts a lost cut plan line done when a built string holds its words; client.ts places W11's new Act 2 set words.
  Table: 8 act2 entries and 6 chrome entries written under VOICE.md; the defeat step's entry takes "Defeat Mayor Hale";
  two answer files (scratch rekey-answers-1.json, -2.json). At the end (after screen's last moves, re-keyed): census,
  sections, join, apply and bible --check pass; `rekey --dry-run` plans nothing (0 to rename, 0 to retire) and lists
  one entry, LeadCard.tsx:215 «New today» (see the maintainer's list).
- My mistake, caught: `apply.ts --help` is not `--check`, so it applied the table once (one rewrite: the defeat step's
  name, before its entry was fixed). Restored; apply --check passes.
- Story checks run on the built game (runs in scratch): see the report below.

## Asks

- engine: record after act2's content (C7, C2, C3, C4, C6, C5 all in the working tree now): `game.content` moved.
  act2's task says not to commit (the integrator commits act2's paths), so record on the working tree or after the
  integrator's commit; act2's content is complete.
- engine: `content-noir/src/wiki` glossary's trait entry says "A mark an enemy carries ...": vocab-text.test.ts
  bans "mark" in the wiki outside the title. Done by engine, f54cb696f.
- engine: `packages/wiki/src/examples/run.ts:325` expects Act 2's cold open to be Last Call; it is Section Four.
  `packages/wiki/src/cases.ts:224`: the Last Rally is reached as "Act 2's fixed case on day 11" (the late case).
- engine: R2's property in `packages/sim/test` can run now (the late case and the retargeted midpoint are in).
- engine, done by act2: `content-noir/test/verify/vocab.test.ts` V14 brought to ruling 9 (a full meter's boxes come off,
  its result stays done); it failed after de0bee9c4.
- engine and screen: a string you add that a player reads needs a table entry (act2 enters it): done for
  `narrate.ts:469` and `chips.ts:215, 215:2, 219, 219:2, 219:3` (chrome, kept as written).
- screen: `pnpm client:art` (the catalog) for `close/down_number_nine` and `close/down_number_nine.walt_home`: done
  (card-close.test.ts passes).
- screen: new and renamed ids. Cases `down_number_nine` (new), `union_hall_the_last_rally` (was
  `union_hall_thursday_night`; plate `bg/case/union_hall_thursday_night` kept). Enemies `deep_shift`, `diver`,
  `mayor_hale` (art `hale`), `pale_crawler_act2` (art `pale_crawler`); enemy `dunne` retired (person `dunne` now, on
  `person.dunne`). People `nell`, `dunne`, `strikers` (until `get_the_men_out`), `company_guard`, `coffee_wagon` (a
  thing: stand still). Figures (Person.figure, the built form `person.<key>` as Act 1's `person.dot_vault`):
  `person.chairman_seated`, `person.dot_clerk`, `person.old_miner`. Leads `a2_midpoint_down_number_nine` (was
  `a2_midpoint_union_hall_thursday_night`), `a2_10_last_call_at_the_gilded_bell` (new), `a2_9_section_four` retired.
  Step keys: Last Call's `get_dot_talking` is `the_coat_check`; the rally's `the_buried_safety_reports` is
  `the_mens_debts`; Sluice Gate's `who_paid` is `get_the_men_out`, `defeat_harlan_dunne` is `defeat_mayor_hale`.
  Arrivals: `office/glass/nell` on the midpoint and A2-2 (a stand-in). Office days: 5 `tag`, 10 `handbill`.
  `client/gfx/input/hub.spec.ts:417` names the old midpoint id and the handbill as its arrival: now Nell at the glass.
- screen: marks to look at in frames (from the art run's ACT_CASES staging): Section Four's guard 0.04 and Strand 0.11;
  Nell 0.06 at Down Number Nine; the rally: Gorski (standing figure) {0.9, 0.18} and Dunne 0.58, then the reverse shot
  Gorski seated {0.08, 0.18}, Dot at the clerk's table 0.1, Dunne 0.42; the strikers {0.9, 0.1}; the urn 0.8 in the
  picket line's second beat.

## The story checks on the built game

Run `node harness/bin/yard.ts check --check story.<id> --game four-dollars --runs <scratch>/runs` (scratch verdicts).
Gates: dates-agree, no-text-says-no-effect, pieces-read-as-intended, spine-must pass; one-face-one-person could not run
(the worktree's art is LFS pointers). Advisory: boss-reason-felt, collectible, hook-object, turn-on-spine,
villain-graph pass; seams, cast-wants, optional-step-pays, refrains, turn-teased list (below and as pinned).

- Item 4, what stands between the seam and the first fight, on every route (all three forms of Act 1's boss).
  `story.seams` prints, on the content: "seam 1-2: boss-close > rewards > closing > heal 100%/90% of missing HP >
  act-card > opening > case", and lists "act 2 starts with no safe place before its first case". It no longer lists
  Last Call as a forced fight: Act 2's first case is Section Four, which has no enemies. So, after any of the Ragman's
  three cases: its close and rewards, Act 1's closing (4 panels), the heal, ACT TWO, Act 2's opening (Ida's line, Dot's
  line, the pithead), then day 1's Section Four (the Roof at 9 a turn, 5 once shored; Strand's line; its name over its
  first frame), its rewards and the shift boss's close, then day 2's office and board. The first fight is the first
  lead followed from day 2. Seam 2-3 is unchanged (the Ball is a fight after Act 2's boss; Act 3's wave).
- Item 5, Act 2's hints: 10, as Act 1's 10 (`story.turn-teased`); none added. Section Four: Hale's wet shoes (drawn),
  the shift boss's "five of them tapping" (told); Down Number Nine: the humming, the blind white thing, the black glass
  (drawn); day 5's salt water; the Rally's "Family resemblance"; the gate's opening; Ostrow's 1889 plate; the Pit
  Mouth's diving dress. Two `drawn` descriptions brought to what the game now shows (the toe tag's set words, Down
  Number Nine's wordless close); covers kept.
- Item 6: "Feld the cobbler recurs in acts 1, 2, 3 and has no want" (`story.cast-wants`, with Joe as pinned).
- optional-step-pays on the content: the Reading Room's and the two Talk Dot down steps (Act 3's C8 and C10); the pin
  under the seats pays 10 gold now. refrains: the road kid's "Old Tuesday sent me." (base).

## Done for other parts

- screen 1: Pour Night's corner, `act2LeadCorners` `{ a2_6_pour_night: "office/prop/note.pour_night" }`, merged in
  `src/hooks.ts`.
- screen 2: the words tools after W11: the set words re-keyed; `client.ts` STORY_IN_CLIENT places the crates (Act 2 case
  close), the toe tag (Act 2 office passage, the seams' entry) and Pour Night's note (Act 2 lead card, act2's entry).
  Left as they were: the Ledger's Act 2 page (MAYOR LOST IN MINE FLOOD, GORSKI ELECTED) stays chrome's rows, as the
  words build placed them; its third line keeps the seams' entry at its built key; no word a player reads changes.
- screen 3: the K5 chip strings entered in chrome (kept as written).
- screen 4: Down the cage's pose is `force` (it faces left at the cage; `key` is painted facing right only).

## For the maintainer

- Departures from the split, each built as the code or the documents need:
  - `Person.figure` is written `person.<key>` (the built form, Act 1's `person.dot_vault`), not the bare
    `chairman_seated`.
  - The rally is staged as the art run recorded it (games/four-dollars/art/acts.ts ACT_CASES): Gorski standing on the
    dais at the right and Dunne on the floor in the first frame; in the reverse shot Gorski seated with Dot at the
    clerk's table at the hall's left (both figures painted facing right). The split had Gorski seated at the right.
  - Down Number Nine's lead and A2-10's read no flag: neither case brings calendar people (v2's table gives Down Number
    Nine none; Last Call is as built), and a lead that shows a flag its case ignores would tell of people who never come.
  - Down Number Nine's last wave (v2: "one Deep Shift when the room is cleared") is due on turn 4 or 5 (lint 14);
    every wave comes in at once on a cleared room (rule 176).
  - Sluice Gate's rival rewrites the paymaster's book under its own name (it said "The payroll book": two names for
    one thing). Step keys renamed to say what they are: `the_coat_check`, `the_mens_debts`, `get_the_men_out`,
    `defeat_mayor_hale`. Draining says no `how` (it hurts only the kinds it names).
  - Lints on the documents' first-pass numbers: lint 8 (Down Number Nine 45, Sluice Gate Nine 36, Coffee on the Picket
    Line 20 over their tops), lint 8 with fast fills (Down Number Nine 45) and lint 25 (Down Number Nine's last wave)
    are listed in lints.test.ts, each read exactly, for the tuning wave; no number moved. Lint 21 reads "What the deep
    shift digs" as naming the Deep Shift: listed as no fault, with why (it is worked at the heading's face).
- Defects found and fixed, each with a regression test: the flag-run model (content-noir/test/flag-runs.ts) left out an
  act's closing reads and its late case (walt_home, lapel_lamp); the census walked no step line, no trait and no late
  case (census.test.ts); the plan walk never saw a line built as a name, so it stayed planned (census.test.ts); rekey
  could not settle a cut plan line that left the census because a built string holds its words (rekey.test.ts).
- Guarded checks that read the game anew (not edited): `harness/checks/story/test/story.test.ts:165` (Dot keeps 6
  looks: `person.dot_clerk` added), `:192` (Last Call is no forced fight after Act 1's boss: the seams list is 3),
  `:205` (the pin pays 10 gold; not reached, :192 fails first in that test). `story.one-face-one-person` cannot run in
  this worktree: `art-runs/yard-noir/final/B/bust.augie.webp` is a 131-byte LFS pointer.
- The cobbler (Feld) recurs in all three acts with no want (`story.cast-wants`): listed, none invented.
- The Diver's Stand Between gives Block to the enemy on its left (GainBlockOp's only other selector): with Hale and two
  Divers in a row, the second Diver shields the first, not Hale (STORY says both shield Hale).
- Two enemies named Mayor Hale until C10 (`mayor_hale` in Act 2, `hale` in Act 3; ruling 1).
- The census walks no Rewrite's step name (base): "Off at the car barn" and the like are strings a player reads that the
  table does not hold.
- Ruling 15 stands: the day-5 extras are mixed kinds while the line says special police join every case.
- The bible's Hard heal is 80% between acts; the content's is 90% (story.seams prints both; base).
- `rekey --dry-run` at the working tree lists `LeadCard.tsx:215` «New today»: the table is current but uncommitted, so
  its git baseline (the last commit that wrote census.json, fbdd2eb98) maps a twin line twice.

## For the art run

- `office/glass/nell` (Nell behind the door's glass; a stand-in).
- `office/prop/note.pour_night` (Pour Night's note in its card's corner; screen's stand-in).
- `bust/dunne` (Dunne's face beside his two lines; screen crops his figure or stands one in).

## For the tuning wave

- Built as the documents' first pass: the Deep Shift 32 HP, Dig 10, The Hum (1 Grit to every enemy, 1 Shaken on you);
  the Diver 34 HP, Stand Between 12 Block to its left, Shove 7; Mayor Hale 210 HP, Open the Gate (Advance 1, 1 Grit),
  Gavel 16, Speech (1 Grit to every enemy), Hold Him Under 8 x 2 from Close the gate (no Grit; Dunne's Both Fists had
  1); Act 2's Crawler 34 HP, Bite 10 and 1 Bleeding, 12 Block; the water 3 + 2 a box on you, 4 + 2 a box on each Deep
  Shift and Torpedo, Draining 2 a box and a box off; Say Nell's name heal 5; the pin 10 gold; Get the men out 3 of lips.
- Lint 8 (top / average a turn over 3 turns, 60 seeds): Down Number Nine 45 / 24.7 (band 9 to 18); Sluice Gate Nine 36
  / 19.0 (16 to 26); Coffee on the Picket Line 20 / 12.3 (18), its special policeman a Torpedo; the Last Rally with both
  calendar flags, as it always meets them, 25 / 14.7.
- Lint 25: Down Number Nine's last wave, one Deep Shift (32 HP, 7.0 a turn), against its first wave's 94 HP and 21.3 a
  turn. Its lead and A2-10's show no calendar flag (neither case reads one); the old midpoint read both.
- Not built, listed: ruling 15 (the day-5 extras are mixed kinds; Torpedoes, or a line that says "one more man"); the
  Diver's Block lands on the enemy at its left (the second Diver's on the first), not on Hale as STORY.md says.
- v2 section 5, question 3 (Section Four, a rescue with no enemies): it is an ordinary case, so it pays rule 181's
  ordinary take (15 gold and a card) as it did as A2-9; its cost is the Roof alone, 9 a turn until Shore up the tunnel
  fills, then 5, against a deck just healed in full (Hard 90%), over its 10 symbols; how many turns that takes, and so
  what it costs, is a whole-run reading.
  Not measured on whole runs this wave: 60 expert runs on 2 workers had finished 1 of 8 tasks after 16 minutes at a
  load of 17 and were stopped (scratch fights-expert-60.txt).
- Question 6 (Down Number Nine in the midpoint's band): no. Lint 8 reads a top of 45 and 24.7 a turn over its first
  three turns (Act 2's ordinary band is 9 to 18), 45 with fast fills too; the two Deep Shifts' Dig 10 and the Miner's
  Pickaxe 9 on turn 1 already make 29. Its death and HP-lost rates are the tuning wave's to measure.
