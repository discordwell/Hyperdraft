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
