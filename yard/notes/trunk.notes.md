# Trunk, first half (BUILD.md 2, U0 steps 2 to 5 without yard-core2)

Branch `yard-trunk` from `yard-hub` at 1ed105aa. Merges in order: yard-meta (edda6a69), yard-screen (a1f1edee), yard-wiki (fee5fb78). All runs at 4 workers or fewer (a tuning run measures in yard-core2).

## Progress

- 2026-12-07: started. No owner-late-notes.md.

## Step 1: the starting point (yard-hub 1ed105aa)

`pnpm game --workers 4` green: 150 test files, 3,118 tests; wiki:check 403 pages, rule coverage 167 of 185;
play-server 5 tests. Trace gate identical (101 items). wiki:build clean; the manual 11,992 words.

## Merge 1: yard-meta (edda6a69)

17 files conflicted. How each was read and resolved:

- Bible and rules.json: rule 101 heals 50% (gameplay) and rule 102 keeps the hub's last-act wording; rule 110 is
  "free to view" (hub) with Study upgrading 1 card (gameplay); rule 145 is the hub's, rule 146 the gameplay's; the
  change log keeps 11.23 (arrivals) and 11.24 (scry), in that order.
- SCHEMA 11: the hub's 10 was the one-panel scry, the gameplay's 10 the just-in mark. Every fixture moved to 11.
- hooks.ts: the hub's first person ("to pay me") with the gameplay's "one of his boys".
- game.ts, package.json: the play-server steps and the discover packages both; the run log and discover scripts both.
- sim imports: the hub's scry API (scryShown, legalAction) with the gameplay's openBeatIndex, CaseTier, build-value.
- harness-books and new-content tests: the hub's legalAction lookup and Act 1-only game, the gameplay's seeds. They
  hold on the merged rules.
- wiki behaviour and simulate (rule 139 checks): one claim shape. `order` (gameplay: the engine's order, flag swaps
  after step swaps) replaces `all` (hub); `swapsBack` is a list of pairs (gameplay: one action can replace several)
  and keeps the hub's root mapping for chains (Hale); case swaps are pairs too. The check walks the hub's chains (two
  orders, case swaps first) and asks the gameplay's "seen deciding and seen not holding". The flag odds are the
  gameplay's idea (each flag at even odds on every other even seed), drawn from a generator.
- hand run: re-recorded. The first seed that meets every check on the merged rules is 16 again; seed 19's file is gone.
- trace digest: re-recorded (101 of 101 differed: the gameplay's numbers and the hub's scry together).

Defects the merge brought, fixed with tests:

- discover looked a pilot's choice up in the observation's listed actions. The one-panel scry lists only a few
  answers, so a noir fight stopped at the first unlisted scry answer. Every lookup now goes through core's
  `legalAction`. Test: `packages/discover/test/scry-answer.test.ts` (fails before the fix).
- The simulated fights set flags at even odds by a hash of the flag's place, which set Ashworth's two flags together on
  every seed, so his second swap was never seen deciding and wiki:check failed. Test: behaviour.test.ts, "two flag
  swaps on one action" (fails on the old hash).
- The day off's Study sign said "Upgrade 1 cards." (the hub's client, the gameplay's Study of 1). Tiny; no test.

Tests that needed the merged world, not a fix in the game:

- truth/properties: a just-in enemy sits the enemy turn out, so its intent is checked by just-in.test.ts, not against
  this turn; one that falls before it acts may go by its own reaction (Act 3's Guest from Below). Both were sampled
  only once the walks covered three acts.
- truth/just-in: 360 random encounters (was 120); three acts' cases bring someone in during your turn about a third
  as often as Act 1's.

At c4d9f711 (merge 1): `pnpm game` green (162 files, 3,204 tests), trace gate re-recorded and identical on replay,
wiki:check clean (manual 11,992 words), discover's soak tier green (plant and probe: 9 passed, 2 expected fail,
7 min 20 s on 4 workers).

## Merge 2: yard-screen (a1f1edee)

13 files conflicted; `Board.tsx` was deleted on the hub (the office and the map replaced the board). Each screen commit:

| Commit | Kept | Dropped, and why |
|---|---|---|
| ee5bb75f one tooltip layer | The gfx:input test, rewritten for the office and the map (the board's elements are gone); `gfx-input.ts --project=input`. | The App and EncounterScreen edit: the hub made the same move (086d8569). |
| 9f575fa3 the stage's size | The `canvas` check, now allowing the hub's cap of 2.5 buffer pixels a design pixel. | The StageCanvas resize-on-land: the hub's `latest` ref and `layout` (13147d78) do it. |
| 9121780d the run's numbers | Ported to the hub's places: Study's sign reads the engine's Study (`Session.previewStudy`, built on `lookDayOff`), the days-off pips show only those left, Study's pips are left plus done, the gift says "Pick a card" on the case card, the map and the district. The test reads the Study sign. | `Board.tsx`: deleted on the hub. |
| a934809e a tell's figures | All: `standersOf` stands a told wave with no way, `clearOfFighters`, the `figures` check. The six known.ts entries the hub restored for it go. | Nothing. |
| b1667b5a a named person's painting | All. | Nothing. |
| fc4ad0f2 IN PLAY's Habits | Already on the hub as fd80a923; the hub's later rarity and peek versions stand. | Nothing new. |
| daa585ba test tiers | The client tests read recorded frames; the session soaks run in `pnpm full`. band and controls take the frames loop with the hub's scry, office and day-off handling. | The hub's three-act timeout comment on band (no whole runs now). |
| a1f1edee contrast | known.ts drops what no frame shows. | The skip of an outlined SVG numeral: the hub measures the numeral's fill against its outline, a stronger check. |

The merged rules (merge 1) broke client tests nobody had run on the gameplay branch; each now holds rule 54 or the
new numbers:

- truth.test: the chips of an enemy just in are left out of the hits that land; Talk terms brings Big Sal in just in,
  and the tag is what lands; the Swinger a spend brings in is just in, the tag whole (no "At least").
- reference.test: v2-pick-arrival's Goon is just in, nothing unknown.
- waves-held.test: the rag chute asks 2, two held; the bull a spend brings in wears no chip of this turn.
- aim-truth.test: the Ragman's 150 HP leave him at 24 after the look's line; he is put back at 14.
- read-by-eye.test: Study upgrades 1, so the defect-5 test owns the Forged Library Card.
- The arrival chip's words were false under rule 54 ("Comes in and acts this turn"): it now says he comes in and
  waits.

`pnpm game:frames` failed on the merged game: no round reached the Roofs' last beat, an Act 1 beat the graphics loop
must draw. Sampled encounters draw from three acts' cases now, so a case comes up about eight times in 600, and the
Roofs' beat 3 is reached in about one forced fight in fourteen (probe: 12 of 160). Fix: a sampled encounter can name
its case (`Where.case`, id `encounter/<skill>/<case>/<seed>/<n>`), and after a round each Act 1 case beat still
without a frame gets 40 of its case. Test: sim frames.test.ts (fails without `case`). game:frames green in 370 s on
4 workers.

At the merge 2 head: client unit tests 63 files, 425 passed; the client soak tier 6 files, 11 passed; `pnpm game`
green (162 files, 3,205 tests); trace identical; wiki:build clean.

Merge 2 committed as ac2a57b5.

## Merge 3: yard-wiki (fee5fb78)

The wiki branch rebuilt the site in skin B with the game's pictures, a player's text for every rule
(`content-noir/src/wiki/rules.ts`), a glossary and "How this game differs". It branched at 9ce6ae1e, before the hub's
one-panel scry and the gameplay's numbers, so 7 files conflicted and its player's text was stale.

- pages.ts and assets.ts: the wiki's. Ported from the hub into them: the rarity marks (now on the new card faces,
  `faces.ts`, with the game's inks, an upgraded face keeping its rarity's frame), the glossary's Rarity legend, the case
  page's `id="scene"` the pattern check reads, and the home page's note on recording runs.
- build.ts: the hub's pattern check beside the wiki's player checks; manual.ts: the wiki's opening (Augie named).
- known.ts: the hub's frame ids (the frames are recorded again for gfx); package.json: both build steps;
  content-noir index: both exports.
- The player's text, rewritten from the trunk's bible: rules 54 (just in), 85, 86, 87, 90 (the one-panel scry), 96 and
  133 (heal 3, Hard 2 and 25%), 101 (50%), 110 (Study 1, looking free), 146 (a name an encounter has shown). The
  glossary's Scry and Study, a new "Just in" term, and "How this game differs" follow. The figures check had caught
  101, 110 and 133; the rest had no figure to catch.
- The case-pays test read the heal as 5 (3 on Hard); it reads the economy now.

Fixed with a regression test (wiki patterns.test.ts): the pattern check read a page with every tag as a space, so a
term linked inside a word ("Its <a>case</a>'s step") or a symbol drawn as a glyph broke the move's words, and seven
enemies and one Scene failed though their pages print every move. Inline tags now read as nothing.

At the merge 3 head: `pnpm game` green (166 files, 3,247 tests), trace identical, wiki:check and wiki:build clean
(359 pages, the manual 11,914 words of 12,000), client unit tests 64 files, 428 passed.

Merge 3 committed as 1a8128cf. The workflow `.github/workflows/yard.yml` starts by hand only (87683cfe).

## Step 4: nothing lost

`git rev-list --count <branch> ^yard-trunk` is 0 for yard-meta, yard-screen, yard-wiki, yard-acts, yard-ux and
yard-hub: every commit of each is reachable from the trunk. No commit is dropped; what each merge left out of a file
is in the merge sections above.

## What the client needs from the gameplay side and does not yet show

From the gameplay branch's `notes/gameplay-client-asks.md` (on the trunk up to yard-meta's 2562539f; the rest on
yard-core2 at the time of writing, read only). The client is the graphics loop's to change.

On the trunk now:

1. **Rule 54's just-in mark.** `EnemyView.justIn` and `PlanActor.justIn` are not read. A just-in enemy's intent chip
   is drawn as this turn's move (it is the turn after's), with no "not this turn" mark and no tooltip saying so (the asks file gives the words and the `ui/glyph.just_in` art line). With a spend staged,
   an arrival the spend brings in gets no chip at all (`plan.ts plannedIntent` drops it); it should walk in with the
   mark. The arrival chip's words were made true in this merge ("comes in and waits"), not its look. The client truth
   test leaves just-in enemies out of the hits it checks until the mark exists.
2. **`PlanUnknown.hiddenPick` is never given now.** `encounter/plan.ts unknownLine` and `PlayerPlate.tsx` still read
   it; the gameplay side removes it from the type once the client stops reading it.
3. **`BoardView.restHeals`.** Rest's sign and look still step the engine through `Session.previewRest`; they should
   read `board.restHeals`, and `previewRest` and `restHeal` go.

Coming with the retune (yard-core2, not merged here):

4. **SCHEMA.** yard-core2 moved it to 11 for rule 76's kept Exposed; the trunk's 11 is the scry and just-in shapes, so
   the join takes 12.
5. **`EnemyView.exposedFresh`**: a small mark on the Exposed chip and "Lasts through your next turn" in its tooltip.
6. **`CardFaceView.rarity`** on every face: the client's rarity marks read rarity by card id (`rarityOf`); they should
   read the field.
7. **Six new cards with no picture yet** (none in `art-runs/yard-noir/final/B`): airtight_case, dead_to_rights,
   method, on_the_payroll, rub_salt_in, throw_the_book (six leave the pool; Twist the Knife and Jimmy become Attacks, which their frames read). Art lines
   are in yard-core2's `notes/art-topup-2.md`.
8. **Optional steps that pay**: `OptionalStepView.rewardParts` may hold a reward part and a flag part together (gold,
   an extra card, a heal); the band should draw each.
9. **Rule 101's new heal** after the Act 1 boss (all missing HP, Hard 90%): the reward screen shows it as it is.
10. **Named tunings (loose, extra loose)**: a choice on the new-run screen (or a build default), the Session playing on
    `gameForRun(noir, state.run)`, the save's content hash read against that game, and `RunView.tuning` on the run bar.

No enemy is new on yard-core2 (the Bagman and the Greenhorn were withdrawn), so no enemy lacks a figure from it.

## The graphics loops at the trunk head

`pnpm game:frames` green (374 s on 4 workers). The gfx runs here use `--workers 3` for the frames and
`VITEST_MAX_WORKERS=1` for the client's unit tests, so the loop stays at 4 at once beside the tuning run.

- The first `pnpm gfx` stopped building the client's own frames: the scripted example `client-marked-goon` played a
  card on a second Goon, and Big Sal's office has one now (tune-fights, merge 1). The example has one Goon, his Grab on
  turn 2 a stated pick (so Sal's Shakedown still counts its Exposed "by then"), and its reordered frame is Sal left of
  his Goon (`order: [2, 1]`; it was Sal between two Goons). verify-b.spec.ts names them so.
- The client build rewrote `public/audio/CREDITS.md` and `src/audio/manifest.gen.ts` with today's "checked" date
  (the music beds were missing in this worktree and were fetched); not committed.
- The second `pnpm gfx` drew 366 frames (717 pictures); 28 failed, each looked at in its picture:
  - 22 were findings known.ts already holds, at frames that moved when the frames were recorded on the merged game
    (Under Crown Hill's Landlord among the Tenants' chips, now in both its forms, the Spur and the Long Stair; the
    wine cellar's rows of eight and nine; the Bag Man's Bouncer; Union Hall's chairman; Sorkin at his desk; skin A's
    Fence prices and its 0 of a move that does nothing; a hand of nine; a line over the tell, now Rosa Hears Things
    too; IN PLAY under the line in Glass Plates). Their `where` points at the new frames.
  - 5 are new, each the stage's or the content's, none the merge's rules: the told rats with no free stretch in a
    Hard coal cellar of four; Act 3's told Pale Crawler with its head under Augie's coat; Hale waiting at the Spur's
    stair top under the case band; the Landlord's arrival chip over a waiting Guest from Below; a tell's chip at the
    Hollow Man's chip height at 1280. Each is a known.ts entry with its owner.
  - 1 was the check's: the `rows` check left an intent's hit of no hits out but counted the chip that draws it with
    its true 0 (rule 155), so a Debtor that falls to Bleeding before he acts failed in Sorkin's Vault. The check now
    leaves both out.
  - known.ts entries whose frames real play no longer reaches stay, unverified (the loop lists them).
- The fourth `pnpm gfx` (after the wine cellar's Drain line, which the report had cut at six problems a frame):
  green in 213 s, 366 frames, 717 pictures, 0 failing; drawn 20 passed.
- `pnpm gfx:input` first: 155 of 159. Four failed, each the merged world: plan.spec's Talk terms and the Jungle's Goon
  held the pre-rule-54 truth (rewritten: each comes in just in, the tag leaves him out and is whole, the Goon's chip
  says he waits); run-screens' Study test pressed the first of one upgrade, so the visit ended (it now owns the Forged
  Library Card, Study 2); the tooltip test adapted in merge 2 long-pressed the closed sign's span, whose words ride
  its button. Then green: 159 passed in 138 s.

## At the head (8cc406a1), pushed as origin/yard-trunk

`pnpm game` green (166 files, 3,247 tests; wiki:check 359 pages, coverage 167 of 185); trace gate identical (101);
`pnpm wiki:build` clean; `pnpm gfx` green (366 frames, 717 pictures, 0 failing); `pnpm gfx:input` green (159);
discover's soak tier green at merge 1 (nothing since touched it). Not merged into main: the maintainer joins yard-core2
first. No owner-late-notes.md appeared.

## Fixes after trunk check A (trunk-check-a.md)

No owner-late-notes.md at the start or the end. "What the client needs", items 1 and 2, are done here.

1. **A just-in enemy's chips** (rule 54; the check's defect 1). His row now leads with the just-in mark (a hat on a
   peg, `justIn` in the symbol table, a stand-in for `ui/glyph.just_in`; the gameplay side's tooltip words), on the
   first chip's left edge so the row grows by about 22 at u = 1. His chips are drawn grey and flat (`later`), each
   tooltip titled "Next turn · …"; the Inspect panel says NEXT TURN. `plannedIntent` gives a just-in actor's move
   whenever he stands to make it, staged or not, so an arrival a spend brings in walks in with the mark (it drew no
   chip before). An arrival's row is placed at its drawn width (`ways.ts arrivalW`): placed as a door's 120, the
   Guest from Below's row behind the mark reached over a fighter's chips (gfx, run/expert/regular/1056038/376).
   Gates: truth.test "one just in" over every recorded state with one (fails before the fix on 1056038/572), the
   checkEveryEnd assertion and the Talk terms test (both fail before); the frames' `rows` check now fails a row whose
   mark disagrees with `justIn` (it failed both Guests at 572 with the mark hidden); plan.spec checks the mark on Big
   Sal and the Goon; e2e displayed.ts compares the mark with `justIn`.
2. **"How this game differs"** (the check's defect 2). Scry is out of "works as usual"; "Pairs and the window" says a
   scry reveals all its cards, stacks and shuffles a short draw pile in (rules 85, 86, 87, 90); "Enemies come in
   waves" says one who comes in during your turn is just in (rule 54). Test: glossary.test "How it differs" (fails on
   the old text).
3. **`PlanUnknown.hiddenPick`** is gone from core's type, the client's `unknownLine` and the heart tag (items 2 of the
   client asks). DESIGN.md's plan paragraph says what the plan names now.
4. **The discover bins** spell `@yard/content-plant` and `@yard/content-probe` whole. no-ids.test reads every
   `@yard/content-…` the source spells: none in src, only the two test games in bin (fails on the old joined string).
5. **wine-cellar.ts**: the comment says heal 3 [96].
6. **The lead's pay hover** (dropped with the board in merge 2) is back in run-screens' tooltip test, on the case file.

At the head: `pnpm game --workers 4` green (166 files, 3,249 tests; wiki:check 359 pages, coverage 167 of 185);
`pnpm gfx --workers 3` (VITEST_MAX_WORKERS=1, port 4861, the B art) green: 366 frames, 717 pictures, 0 failing, drawn
20 passed; `pnpm gfx:input` (port 4861) green, 159 passed. `pnpm game:frames` not rerun: nothing here changes play (a
type, a comment and wiki text), so the frames file stands. The skin-A picture of 1056038/572 at 1440 (drawn only with
`--id`) holds a "0" at 2.32 to 1 with or without these changes: the Landlord's room chip among the Tenants', known.

Left: item 3 of the client asks (`BoardView.restHeals`) and the retune's items 4 to 10 (yard-core2). The hat is a
stand-in glyph until `ui/glyph.just_in` is painted.

# Trunk, second half: the retune joined (branch yard-join)

Branch `yard-join` from `yard-trunk` at fecdac57 (wave 1a's units H1, E2, S1, Q1 on it). Merges yard-core2 at
d4c8900f (its head on 2026-12-07). Runs at 4 workers or fewer.

## Progress

- 2026-12-07: started. No owner-late-notes.md in yard-join or yard-trunk.
- Start green: `pnpm game --workers 4` at fecdac57, 170 files, 3,343 tests; wiki:check 359 pages, coverage 167 of 185;
  harness tests 57; play-server 5.
- 2026-12-07: owner-late-notes.md appeared mid-run (the maintainer's, for the join run): merge origin/yard-trunk
  (47025553, wave 2a: N1, S2, M1) before finishing, `pnpm game` green with the harness steps, `yard ledger check` exit
  0. The client faults it lists (resize pops, a disabled FOLLOW's cause, 31 words at rest) are the client stage's.
  Read again at the end.

## Merge 4: yard-core2 (d4c8900f), commit 5d952be0

yard-core2 at its head d4c8900f ("act1-tuned carries the new client ask"); 33 commits not on the trunk, 18 of them the
design branch's docs. Two merge bases (2562539f and the design branch's 99049674). 33 files conflicted; each read on
both sides:

| File | Resolved |
|---|---|
| bible 01-mechanics.md | Rule 101 the retune's (all missing HP), 102 the trunk's (the last act's boss pays nothing), 110 the trunk's wording with the retune's Study 2. The change log: 11.24 the trunk's scry, the retune's 11.24 and 11.25 renumbered 11.25 (summons) and 11.26 (the card rework). rules.json re-extracted: identical to the hand merge. |
| core state.ts | SCHEMA 12: the trunk's 11 (scry window, just in) and the retune's 11 (exposedFresh, scried). |
| core engine/scry.ts | The trunk's one-panel scry; the retune's `scried` count moved into its reveal loop (Paper Trail). |
| core observe.ts | Faces carry both `rarity` (retune) and `upgrade` (trunk). |
| content-noir index.ts | Both sides' exports; `noir` carries the tunings; `noirAct1` carries tunings over Act 1 alone, so a named tuning of it stays one act. |
| loops/frames.ts, package.json | The trunk's city imports with the retune's --tuning; both sides' scripts (sim:damage beside discover, anchor, runlog). |
| players session bin, session.ts, index.ts | The story (trunk) and the turn record and tunings (retune) together; `legalAction` (trunk) with `gameForRun` (retune). |
| protocol bin/play.ts | --tuning (retune) beside --runlog and --who (trunk); the run log records the tuned game and names its tuning. |
| sim cli.ts, trace.ts | --runlog and --tuning both. |
| sim soak tests (twins, ladder, leaf, rule 129) | The trunk's Act 1 games and `legalAction` under the retune's `gameFromEnv`; the ladder's Act 1 task names the tuning too. |
| sim harness-books | The trunk's `legalAction` replay and ACT1 seeds; R23 on the retune's seed 1000009 (see below). |
| sim/protocol tests' card faces | `rarity` and `upgrade` both. |
| content-noir tests | Legwork's Eyes Open (bar now 3) and Case Board (3) rewritten for the one-panel scry; Dead to Rights kept; Ahead of the Story's test gone with the card; the hit points test holds Big Sal 50 (retune) and the Chorister 40 (trunk). |
| hand-run seed 16 file and test | Re-recorded (below). |
| trace digest.txt | Re-recorded (below). |
| wiki game.ts, html.ts, pages.ts, manual.ts | The trunk's site (skin B). The retune's Tunings page, footer note and `site/tunings.ts` are left out: the trunk's site has no footer and no place for them, and the wiki states loose's numbers (extra loose's differences are listed in notes/tune-extra-loose.notes.md). |

Auto-merged files that used the old scry answer (verify-4a cards, verify samples) were ported to `scryDrop` and
`scryKeep`.

Defects the merge brought, fixed with tests:

- A run log did not name its tuning: an extra-loose run's log replayed on loose and was refused at its content hash,
  and a log built from a session's keys replayed the run on loose. `RunLogSetup.tuning` (protocol), written by the
  text game, the session store, the sim's recorder and a save's rebuild; `replayRunLog`, `runLogFromActions` and
  `runLogFromSave` play `gameForRun(base, setup)`; the parser checks it is a word. Tests: runlog.test "a run under a
  named tuning" (the text game's log names it and replays; without the name it is refused; a log from keys plays the
  setup's tuning).
- The damage census (the retune's) looked a bot's choice up in the observation's listed actions, which the one-panel
  scry keeps short (the first half's discover defect again): it stopped at the first unlisted scry answer. It and its
  test's study helper go through core `legalAction`. Test: damage-census.test (3 failed before).
- The discovery tool's comments said "audit-players method A" to "H"; Method is now a card, so no-ids.test failed.
  Reworded "way A" to "H" (comments only).

Tests that needed the joined world, not a fix in the game:

- upgrade-face: Theory is now hits by symbols ("Deal 3 damage 4 times."), and its upgrade reads 4.
- harness-books R23: on three acts the run goes on past the chained Act 1 boss, so the boss is in the run's case list,
  not its last.
- The summons test reads Acts 2 and 3 (step 1b, below).
- The anchor: d67b7e99's Shaken a third breaks its `grit-and-shaken` example (the Shaken Mugger's Swing reads 4, not 5).
  Named in its NO_LONGER_APPLY list and in harness/fixtures/anchor.md with the retune's other play changes (rule 76's
  kept Exposed, rule 68's one target) and the commits that change no play. The anchor's content hash is unchanged.

The wiki's player's text follows the joined rules: 43, 53, 65 (2/3), 75 (a third), 76 (kept Exposed), 96 (heal 5),
101 (all missing HP), 110 (Study 2), 133 (Hard 3 and 90%), 173; the glossary's Exposed, Shaken and Study, and "How it
differs" (Shaken is Weak but cuts a third; Study 2). The manual came to 12,055 words; tightened to 11,976 by leaving
out "Familiar as X" where X is the term's own name (16 entries: Block, Draw, ...), the brief's own prose, and rules 43
and 118's player's text. No rule dropped.

The hand run: seed 1 is the first that meets every check on the joined game (`record-hand-run.ts 1 40`); the seed 16
file goes.

## Step 1b: Acts 2 and 3 under the retune's tests

The summons test (content-noir/test/summons.test.ts) failed on five Acts 2 and 3 summons. Done, each with the owner's
words (BRIEF 5.13) in a dated comment: the Picket Captain's Call the Line, Benny Lusk's Call It In and the Masked
Guest's Ring for the Staff keep up to 1 (was 2); the Long Night's Hale's Shadow is capped at 1 (it had none). The
story's lines (02-story.md) say the new caps, and Harlan Dunne's Men in the Water says up to 1, as the content always
had.

The Masked Guest's cap then failed lint 8 (incoming over the first three turns at least the band's bottom) in three Act
3 rooms, each opening with one Lamplighter and the Guest, who rang a second in on turn 1: the Lamplighters' Round 8.3
of 10, Ashworth's Mirrors 11.3 of 16, the Dead Cart 6.7 of 10 (probe, 120 seeds; with the old cap 15.0, 16.0, 11.3).
The one he rang in now comes anyway, without a call: in the two ordinary rooms in the turn-2 wave, which comes in at
the end of enemy turn 1 as his ring did (rule 177): with him in the opening row instead, lint 25 failed (a first wave
stronger than the last). In Ashworth's Mirrors, an elite whose turn-2 wave is Ashworth's entrance, he stands in the
opening row (18.0 of 16 to 32, top 26). A dated comment at each. Every other lint runs on every act and passes.

Left for the whole-run tune (notes/acts-growth-targets.md, item by item; nothing here tunes Acts 2 and 3):

- Summons items 4, 6, 7 and 9: the Tunnel Mouth's Up the Tunnel up to 3 (measure, or 2); the Act 3 coal cellar's
  backup up to 6 (4, as Act 1's); the story's flood bringing "a Sandhog climbing out (up to 2)", which the content does
  not do; measure Union Hall, Benny's Envelope, Ashworth's Mirrors and the Ball on Hard after.
- Enemy growth by act for the bold decks: ordinary cases x1.6-2.0 into Act 2 and x1.4 into Act 3, elites to 80-100
  and 105-130, Harlan Dunne about 305 and Mayor Hale about 460 with a per-turn loss limit, hits x1.5 and x2.2, and an
  answer to each deck's power; the checks listed there (a deck that never built falls behind, a built one still feels
  broken, Hard three acts 30-50% for the strongest line).
- The act staging docs (act2-staged.md, act3-staged.md) still say "up to 2" for the three callers: design records,
  left as written.

Extra loose names Act 1 content only: its enemy paths are Big Sal, the Peacoat, the Professor and the Ragman; its card
and relic numbers hold all run, since a card is the same card in every act. Acts 2 and 3's people are the same in both
tunings.

## Merge 5: yard-core2 again (dcb2e6ea, teeth), commit aa4be792

yard-core2 moved while this ran: six commits, "teeth" (the Ragman fights after one round and his loft charges interest
after a countdown of 5; an Act 1 elite pays its take, a second card choice of 3 rares; T2's `underTheWin`; the trace
re-recorded there). Merged at dcb2e6ea so no commit of yard-core2 is left out. Nine files conflicted:

- Rule 90: the trunk's one-panel scry with teeth's sentence carried across, as teeth asked of the scry branch: "a
  scry that reveals no card still counts as a scry". In the engine: a scry with no window and nothing to reveal fires
  `scried` before returning (the trunk's other empty scries already fired it after their answer). core scry.test's
  empty case now expects the one `scried`.
- The wiki: the trunk's manual and case pages; the case page's elite pay gains "its take, 1 of 3 rare cards" from the
  case's own close (cases.test holds Act 1's elite with it and Act 2's without). rules.json re-extracted, identical.
- The hand run: seed 1 still meets every check; re-recorded (168 actions). The seed 16 file teeth re-recorded goes.
- The digests: re-recorded after merge 6 (below).

Teeth's two new tests looked a bot's choice up in the listed actions, the third time the join met that mistake. Both
use `legalAction` now, and `sim/test/choice-lookup.test.ts` fails on that shape in any gameplay package's source, bin
or test (it catches the old elite-take test). The manual rose to 12,032 words; back to 11,992 by tightening six glossary
lines (Exposed, Off duty, Spend, Scry, Held symbols, Just in), rule 100's player text, and cutting the brief's two quick
facts the rules quote in their sections (the hand's cap, the act's days). The Elite entry names the take.

## Merge 6: origin/yard-trunk again (10950ab5, waves 3a and 3b), commit ff31f3e7

The maintainer's second late note (14:05): the trunk moved again (N2, N3, N5, N6, E1, X2). Merged: its cloneState fix
(bothDead shared, so `step` changed the state it was given) and the machine's worker lock (`packages/lock`; pool.ts
merged clean) came with it. One conflict, loops/soak.ts: the retune's --tuning beside the lock's slots and the new
harness steps. The behaviour digest's sampled fight is 32 decisions on the joined game (30 before). Item 3 of that note
(a chip 2 to 4 px off between page loads, found by the picture diff) is the client stage's and is not touched here.

## Merge 7: origin/yard-trunk again (de8dadf0, wave 3c), commit ab36434d

No conflict (N4a's machine tests join the soak; Q5's human runs in the sim's run log readers, whose tests pass beside
the run log's tuning).

## The loops at the joined head

The trace re-recorded once more after merges 5 to 7 (teeth's content and evaluation, the trunk's clone fix): loose in
1,301 s (expert regular 1063003 won in 4,522 actions: the stall), extra loose in 9,190 s (expert hard 1063045 capped at 20,000 actions in Act 3 on day 10: the stall, now outside a boss room too). The fork meter's runs moved
to Act 1 alone (its pairs-off run outlived its 60 s in the stall). The frames re-recorded on the joined game: loose ok
in 3,091 s on 3 workers (3 rounds: greedy reached Drunk 10 in round 3), extra loose ok in 1,954 s on 3 workers (1 round), 274 frames cover 511 of 524 items, 0 needed missing.

`pnpm gfx` (port 4881, the B art) green: 348 frames, 699 pictures, 0 failing; drawn and facts green. Each failing
picture was read against its problem: every one was a known finding's class at a frame the re-recording moved (their
`where` now names the new ids) or one of five new entries, each looked at in its picture: the retune's hands passing
30 words at rest (31 to 41, on about twenty fights: the fight screen's words fault of the late notes, now common), the
Reading Room's tell over its waiting Guests, Bridget behind a Goon's chip on Hard, a half-covered skill ribbon at 1280,
and the Act 3 coal cellar's told wave behind a row of five. The client tests that held the old numbers read the joined
ones (the drain's cap of 4; Eyes Open's bar of 3; Cold Feet's place on the rarity sheet is Beat Him to It's; Ahead of
the Story's staging test plays a copy of noir that holds it). The art catalog follows the joined card list. The six new
cards have no picture in the B art (stand-ins drawn).

`pnpm gfx:input` (port 4881) stops at the resize sweep: the card reward jumps 5 times and Study once at 1280 and at
1269 by 875 (the late notes' item 1, the client stage's). The input tests run alone: 159 passed (the scrying card's
words read Eyes Open's bar of 3).

## Merge 8: yard-core2 once more (2fae1c52), commit 302b9826

Two commits: the clone fix and its class test, identical to the trunk's (no change), and teeth's measure in its notes.
The digests stay the ones recorded here on the joined game.

## Step 5: nothing lost

At the end: `git rev-list --count origin/yard-core2 ^yard-join` is 0 (head 2fae1c52) and `git rev-list --count
origin/yard-trunk ^yard-join` is 0 (head de8dadf0).

`pnpm game --workers 3` at 4d46fce8: every step green but one harness test (owner-runs, wave 3c's: on the joined game
one scripted human run also gets further than greedy, which C0 lists; the test now holds that both get further than
the random bot); the harness suite then 69 of 69 and `yard ledger check` ok. Fast tests 184 files, 3,467 tests;
wiki:check 360 pages, coverage 167 of 185; the manual 11,992 words. No owner-late-notes.md change since the 14:05
message; read again at the end.

## What the client needs now (the first half's list and gameplay-client-asks.md)

The client is the graphics loop's to change; each item read against `packages/client/src` at the join's head.

| # | Ask | State |
|---|---|---|
| 1 | Rule 54's just-in mark | Done on the trunk (fixes after check A). The hat is a stand-in until `ui/glyph.just_in` is painted: to do (art). |
| 2 | `PlanUnknown.hiddenPick` gone | Done on the trunk. |
| 3 | `BoardView.restHeals` | To do: `run/hub/dayoff.tsx` still asks `session.previewRest()`; `previewRest` and `restHeal` then go. |
| 4 | SCHEMA 12 | Done by the merge (core and every fixture). A save of 11 is refused, as every shape change is. |
| 5 | `EnemyView.exposedFresh` | To do: nothing reads it. A small mark on the Exposed chip, tooltip "Lasts through your next turn". |
| 6 | `CardFaceView.rarity` | To do: `CardFace.tsx` and `card/Card.tsx` look rarity up by id (`rarityOf`). Under extra loose a rarity moves (Bad Temper is uncommon), so the field is the only right reading. |
| 7 | Six new cards' pictures | To do (art): airtight_case, dead_to_rights, method, on_the_payroll, rub_salt_in, throw_the_book have none in `art-runs/yard-noir/final/B` (112 card pictures there). Art lines in yard-core2's notes/art-topup-2.md. |
| 8 | An optional step that pays and sets a flag | Half: the band's line names every part (`band.ts partLine`), but its mark draws one (`rewardMark`): the coin, a card glyph, the heart and the clue should each show. |
| 9 | Rule 101's heal after a boss | Done by the merge: the engine heals all missing HP (Hard 90%); the client states no heal of its own. |
| 10 | Named tunings | To do: `Session.newRun` takes no tuning and plays `noir`; it should play `gameForRun(noir, state.run)`, read a save's content hash against that game, offer the tuning (new-run screen or `VITE_YARD_TUNING`), show `RunView.tuning` on the run bar, and write `tuning` in its run log's setup (`RunLogSetup.tuning`, new in this join). |
| 11 | A pass by fighting that sets a flag (`IfClearedView.text`, Sorkin's warning) | To do: the client prints no cleared room's text; the fist and the aim preview should. |
| 12 | Teeth: the loft's countdown and interest (the Scene's chip as a clock, then +1 Grit at the Ragman) | To do. |
| 13 | Teeth: a Scene's empty action by name (Bets, Scratching, the countdown), never greyed | To do. |
| 14 | Teeth: the elite's lead says the take (`LeadView.pays[].rares`), and the take's reward screen titled by its case | To do. |
| 15 | Rule 90's empty scry counts as a scry | Done by the merge (engine). |
| 16 | The late notes' screen faults (the reward and Study pop at 1280; a disabled FOLLOW's cause at rest; 31 words at rest at 1024) and the picture diff's unsteady chips | To do (the client stage, per the late notes). The joined game makes the words fault common: the retune's hands pass 30 words at rest on about twenty recorded fights (known.ts). |

## The trace, re-recorded for both tunings

Why: the join changes the game under both (the retune's cards, enemies and numbers on three acts with the trunk's
scry; the Act 2 and 3 caps). The check before re-recording: loose 101 of 101 items differ (757 s). Recorded at
9a295276: loose in 349 s, extra loose in 3,678 s (4 workers).

Extra loose took ten times as long because of a stall the trunk's trace never met (its expert never reached Act 3; on
the join it wins most runs): the expert (T2) will not fill a step whose filling turns the room against it, and in a
room whose last wave keeps coming back it kills Tenants for ever. In the Spur (Act 3's boss, Hale dead by turn 5) it
holds 4 of 5 boot on Smash the black lamp; filling it swaps the Landlord's Grit for a 7-damage hit, so every turn it
spends nothing (`endTurn:` with Theory in hand, spend limit 1) and kills the Guests from Below the cleared room
brings back. Ashworth's Mirrors does the same on What the glass shows. Recorded as it plays: loose expert hard 1063045
won in 7,477 actions; extra loose expert regular 1063038 capped at 20,000. T2's search and the Act 3 content are the
trunk's (the join changed only the run policy table and its Bleeding feature), so the stall was there unseen. A
person fills the step; this is the bots', for the whole-run tune before it measures Act 3.

## The frames, both tunings

The first loose run spent 25 minutes in its first round on the stall above (the frames' whole runs are capped at
20,000 actions as the trace's are). `sim/src/frames.ts` now stops a whole run's scan in a fight past turn 60 (af1cf00c;
the rest of such a run is that turn again). Then:

- loose: ok in 887 s (2 rounds); 283 frames cover 511 of 524 items, 13 real play never showed, 0 needed missing.
- extra loose: ok in 3,080 s (5 rounds: greedy reached Drunk 10 only in round 5); 278 frames cover 516 of 524
  items, 0 needed missing. `loops/frames.extra-loose.jsonl`.

# Fixes after trunk check B (trunk-check-b.md)

## Progress

- 2026-12-07: started at 8f82c511. owner-late-notes.md read (121 lines, nothing new since the check). Merged
  origin/yard-trunk (da35a63b: delve's T0, the push guard's two changes) as f97acb0c, no conflict.
- Defect 3 (session turns) fixed, e9a9f6c6: one typed verb list; main's switch must exhaust it (a case with no entry is a
  type error, tried). cli.test: `turns` prints the record; every verb the usage lists is answered (both fail before).
- Defect 1 (the take's words) fixed, 60088593: `LeadPay.rares` (a count) became `takes` (each "rare" or "power"); the
  text game says a take in its grant's own words ("a power or a rare card"), the lead's tooltip "A Habit and 2 rares to
  choose from when the case closes." Tests: board-data (all nine elites on extra loose), read-by-eye (the tooltip; the
  take's name drawn on its own screen, which no client test read since deeff1a3; a mutation of the title fails it).
- Defect 4 (run reports and the tuning) fixed, eb57df9c: the report's header says `tuning <name>` (the game's own when
  the log names none); `corpusOf` gives one corpus per tuning, summary.md a section each. Test: runlog-read.
- Defect 2 (G4 clipping) fixed, 7b72b2ac: `insidePicture` in scene.ts moves a group at a spot that reaches past the
  picture's edge in, whole. The Glass Plates' told wave at x 0.97 stood its third figure past the right edge at every
  size (1047 of 1024, 1308 of 1280, 1472 of 1440); a waiting wave at x 0.02 stood its first at -99. Test:
  stage/inside-picture.test.ts (3 fail before). The frames' `figures` check now fails a waiting figure past the edge.
- `pnpm game --workers 4` green at 7b72b2ac: 189 files, 3,500 tests (1 skipped, the sweep); harness 83; ledger ok.
- The trace gate (loose, no `--write`): 101 items, 0 differ, identical (657 s on 4 workers). No rule changed here (a lead's
  pay is read by no bot; the rest is the client, the CLI and the reports), so extra loose's gate was not run.
- `pnpm gfx --workers 3` (VITEST_MAX_WORKERS=1, port 4881, final/B) green in 337 s: 350 frames, 701 pictures, 0 failing;
  facts 1,750 pages, 0 mismatches, 6 of 6 plants; drawn 20 passed. The 27 known findings no frame shows are the
  check's 27. `pnpm gfx:input` (port 4881) green in 268 s, 164 passed; the resize sweep ok.
- `pnpm yard check --stage G4`: every check passes but first-look (no plan.ts yet, expected). clipping passes on 1,750
  pages. The verdict file it wrote was removed.
- origin/yard-trunk moved again (b2b26b0e: delve's T1 research, the story stage's five drafts). Merged as d7b59d3f, no
  conflict. b2b26b0e raised T2 to five drafts and left three of its own brief and shape tests expecting two; they read
  five here (c30006d6). `pnpm game --workers 4` green after: 189 files, 3,500 tests; shapes and briefs 57. The merge
  touches no client file, so the gfx loops above stand.

## Left, and why

- The fight bar's extra-loose mark, a lone "+" beside HARD: V1 put the mark to the owner, and every other glyph
  already means something on the fight screen. A word there grows the fight's words at rest, which the gfx facts
  cannot measure on extra loose (its frames are not in the loop). Waits on the owner's answer or a painted glyph.
- The wiki is loose's numbers only: the trunk's site has no place for a tuning (the join left the Tunings page out).
- The first Study look's blank pictures: only seen in a live browser, once a run; the cause (fetch or decode as the
  look opens) is not placed without a timing measure in a browser.
- Augie over the trapped sandhog in Section Four: known.ts staging, the motion branch's.
- Study's grid steps from 6 columns to 5 at about 1217 px: the faces keep their size and glide; not a pop.
- Already in the base, one line: the take's tooltip says the economy's offer size (3); with the Retainer every card
  reward, the take's included, offers 2.
