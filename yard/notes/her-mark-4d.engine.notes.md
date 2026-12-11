# Her Mark 4d: engine's notes

Part: engine (C13; items 3, 4 and the Diver; item 2's wiki test; the rules' text; the records). Base 850dca4d5 (the
split's commit a85603efa on top). Scratch: `yard-hm-scratch/acts-d/engine/`.

## Log

- 2026-12-11: read worker.md, poteto SKILL.md, her-mark-4d.split.md, WORDS.md, VOICE.md. Notes and scratch made.
- Item 5, the Diver (done): `GainBlockOp.target` takes `named` (core/src/ops.ts, additive); its text names who gains
  ("Mayor Hale gains 12 Block", core/src/ops/gainBlock.ts); the intent's part is a new union member `{ part: "block",
  to: "named", enemy, name }` (core/src/parts.ts). Stand Between (act2/enemies.ts:64) gives Mayor Hale 12 wherever the
  Diver stands; comments at enemies.ts:93 and spine.ts:215 fixed. Test: protocol/test/truth/stand-between.test.ts (3
  tests: the intent's words and part; as built Hale +12 +12 = 24 and no Diver any; a Diver left of Hale gives him 12
  too, which he loses as he acts, rule 72). Proved failing on the base's move (all 3 fail with the Diver's
  `leftOfSelf` put back in a probe copy, removed). protocol/test/truth/properties.test.ts's Block check now reads
  "Block to self" and "Block to other" (left or named).
- Item 3, the Rewrite (done): `Words.rewriteBy?: "number" | "name"` (core/src/text/words.ts, additive); the op's text
  reads it (mechanics/src/case/ops/rewriteStep.ts `byName`); Her Mark sets "name" (content-noir/src/words.ts). Every
  Rewrite Her Mark prints, at each case's start (scratch rewrites.ts):
  - tip, Serve the papers: When it fills, the next wave comes in and "Out the side door" turns into "Back away from the mirror" (4 of book).
  - rival, the Ashworth study: "The locked cabinet" now asks 3 of book, and set *letter_burned*
  - rival, Sluice Gate Nine: "The paymaster's book" now asks 6 of lens or book
  - rival, Pour Night: "Get the men out of the forms" now asks 6 of boot or key
  - intent, the Butler: Turn Down the Lamps: Advance 1 and "Search the study" now asks 4 of lens
  - intent, the Bouncer: Bar the Door: "Read his tell" asks 1 more (and "The deposit books", "Out the back")
  - intent, the Bookkeeper: Cook the Books: "The payroll figure" asks 1 more, or defeat the Bookkeeper ("Find the
    betting slips" ... or defeat the numbers man, his cast name)
  - wave, the trolleys: "Before the next stop" turns into "Off at the car barn" (5 of key or book); Act 3's "Keep him on
    the car" turns into "Off at Crown Hill" (7 of key or book)
  The step names are quoted: unquoted, "Bar the Door: Read his tell asks 1 more" reads as an order. The wiki, outside
  an encounter, says "its case's step" for an enemy's own step (rule 142's words). Test:
  protocol/test/truth/rewrite-words.test.ts (the Ball's tip, Sluice Gate Nine's result, the numbers man's growth, and
  no tip, intent, tell or result of any case's first 3 turns numbering a step, on the observation and the text
  screen); proved failing with the chassis's words (all 4). Moved: protocol.test.ts:214, truth/forecast.test.ts:83,
  wiki/test/cases.test.ts:29, Her Mark's examples (wiki/src/examples/case.ts:165, index.ts:328).
- Item 4, the worked example (done): the double was `wiki/src/examples.ts` `viewExample`, which split a setup line at
  each sentence to put a flag's meaning in place of its id, so word_out's two-sentence meaning came back whole and its
  second sentence stayed: "Flag set: Word is out that you're looking for Dot. Cases have more enemies now. Cases have
  more enemies now." in "A morning" (day 5) and "A full board" (day 6). `withFlagMeanings` now reads the whole line.
  Test: wiki/test/example-sentences.test.ts (the calendar flag's every sentence once in both setups, no id; no
  example's page says a sentence twice in a row); proved failing on the base's examples.ts (both tests).
- Item 2, the wiki test (done): wiki/test/flag-sentences.test.ts builds the wiki's pages and tooltips (no simulation)
  and the worked examples and reads them with `content.flags`: every meaning a sentence (and not just its name); each
  flag set and unset in a condition "if/unless" + the meaning as a clause; no page or tooltip with a noun phrase or a
  name after "if"/"unless" (swaps, starts, slots, what sets it); no page naming a flag by an id with an underscore; a
  thing the run holds gained, never given; a step started by a group of things lists them as things you have; each
  example's flags said by meanings, never an id; the flags page headed by name or meaning, never the id, the meaning
  once. Proved failing on the base's flags (4 of its then 6 tests: "It starts with 1 if a brass lamp pin", "If Mr.
  Ashworth's letter when the fight starts", Walt Pacek's reports, the Graves page), passing with story's names.
  Wiki code changed where a sentence still read wrong with story's words:
  1. `wiki/src/cases.ts` `startFromText`: a group whose flags are all named reads "starts with 1 for each of these you
     have, 3 at most (rule 141): Mr. Ashworth's letter, ..."; it said "for each of these that is so" of things.
  2. `wiki/src/site/pages.ts` flags page: each flag headed by its name, or by what it records where it has none; it was
     headed by its id ("letter_found").
  3. New `wiki/src/flag-words.ts`: a flag with no name, which core's text names by id ("set *mark_copied*"), is said
     as the screen says it ("write in the Casebook: You copied the chalk mark off the water tower"), on the case pages
     (`richFlags`), the on-fill check (`checks.ts`) and the flags page's close sentence; the case pages said "When it
     fills: Heal 3, and set mark_copied".
  4. Core `ops/setFlag.ts`: a named flag in the "you" voice reads "gain ‹name›" (it read "give": "When it closes: Give
     Sorkin's pawn tickets"); "gives" in a reward stays; a leading article goes lower case mid-sentence ("gives a brass
     lamp pin"). This is the chassis's text: delve's named kit pieces now read "gain the menders' bucket" where they
     read "give The menders' bucket" (no delve file or pinned line changes).
- `pnpm wiki:check` passes (manual 11,993 words, 62 examples, 29 on-fill steps).
- Story's ask (done): core `asClause` (text/render.ts) takes a meaning's first sentence (a stop and a space before a
  capital, after no title or initial: "Mr." and "C." do not end it) and lower-cases a leading "Word" as it did "The",
  "You" and the rest: "if the Ragman's men have Dot. One of them joins every case" and "if Word is out" were the
  calendar flags read as conditions. Tests: core/test/text/as-clause.test.ts (3); the wiki flag test now fails a
  condition clause of two sentences.
- C13, the bible (done; ruling 9 carries S4's rows):
  - `02-story.md`: new header (what the file is now and where its history is), §1 (Ida's paper, the witness, the
    three acts, the table's three lines as the epigraph), §2 (Augie's past; Look and Poses kept word for word; his
    three lines), §3 (the Cut is the Hale Colliery; the art reads §3), §5 the acts as built (the spine table; Act 1
    with the intro, the cold opens, the Jungle, the calendar, Ashworth by his gray gloves, the elites with sal_page,
    the Ragman's three forms with Dot stepping out, the close; Act 2 Black Water with Section Four, Down Number Nine,
    the Last Rally, Sluice Gate Nine with Hale as boss and the Divers' Stand Between; Act 3 with the Ball, the Reading
    Room, Graves, the kit, the Ashworth House and the ending), §6 (what a run learns, and where), §7 (fifteen people:
    Dot's one look, Ida, Tuesday, Strand, Rosa, Doc, Benny, Hale, Ashworth, the Ragman, Gorski, Nell, Dunne as a
    person, Graves, Joe Mercer), §10 (Act 1 kept; Acts 2 and 3 as built: the Miner, Union Man as Dunne's delegate,
    the Deep Shift, the Diver, Mayor Hale, Ashworth as a boss and his Reflection), §11 (The Float, Size Him Up), §12
    (Room 9's four scenes as built, in the code's order, and the read-back), §8, §9 and §13 to §17 marked as history
    kept for the art tables, and a new §18 keeping the first draft's ending, Night Court and two Room 9 lines as
    picture briefs (the art tables' PANEL and PERSON anchors read them). Every quoted line is the words table's.
  - `04-cards-and-relics.md`: The Float's row (:268, "The game's one money object, with no line"), V32's text and
    users (:336, The Float), and the card Size Him Up where four rows called it Mark.
  - `acts/run-whole.md`: the wave c paragraph widened to the whole file (the hook, Act 2, Act 3, the flags), every
    passage below it history. `acts/act2-staged.md`, `acts/act3-staged.md`: a superseded note under the title with
    what the game does and where (STORY.md sections, the content files). `hub/office-and-city.md`: a "what the game
    does now" list under the title; §1.1's first-run line, §1.2's black beat and panels, §2's blotter (Ida's paper),
    §12.2's intro copy (the table's lines) and §12.3's Act 1 caption rewritten to the built game.
  - `01-mechanics.md`: §5's budget row says Ashworth's Reflection where it said Hale's Shadow. R1 to R7's rules are
    in (101, 107, 133, 183 to 193; traits are 188): checked, nothing to add; `pnpm wiki:check` holds the rules data
    to the bible (193 rules) and passes.
  - Checks: the art tables' tests 81 pass (`vitest --config games/four-dollars/art/vitest.config.ts`; Dot's bust
    still asks "a boy's tweed coat", art.test.ts:362, so §7 says "a boy's tweed coat of gray"); story's
    `content-plan.test.ts` (it reads §5's "**Midpoint (day 4), The Jungle Under the Viaduct.** Never cold. Hint lips.",
    kept) 119 pass; `pnpm wiki:check` passes; the manual is 11,993 words (no rule text changed).
- `pnpm game --workers 2` (first run, before the records; scratch `game-1.log`): 36 of 38 steps pass. Fails: the fast
  tests' `sim/test/text-digest.test.ts` (the record not yet made) and `behaviour-digest.test.ts` (its pinned 12 of the
  expert's decisions on the sampled 7300001 is 9: C1's sal_page joins the flags the sampled setup draws one by one, so
  the same case is played with other flags; measured 12 with sal_page taken out; the pin and its reason updated); the
  harness tests' `fights.test.ts:48` (`fights.harder-pays` on four-dollars: Asks, story). `node loops/typecheck.ts` (all
  games) passes every package but delve's client (`games/delve/client/table.tsx:931-960`, delve's own op types; the
  trunk's, not this wave's).
- `pnpm game --workers 2` after the records (scratch `game-2.log`, 406 s): 37 of 38 steps pass; the one failing is the
  harness tests' `fights.test.ts:48` (`fights.harder-pays`, item 2's names; Asks, story). The text digest and the
  behaviour digest pass.

## Records

- **The trace**, `node packages/sim/bin/trace.ts --write --workers 2`: 101 items recorded in 1,831 s on 2 workers
  (load 11 to 37), on the content as of 08:00 (story's C1 and item 2, engine's Diver). Against the base at 850dca4d5:
  23 keep their play, 78 moved; 100 digests moved (the content hash), 1 kept (`run greedy regular 1063010`).
  **Recorded again** from 10:02 (1,811 s on 2 workers) on the content as of 08:56, after story moved Dot's mark in the
  Roofs' last beat (screen's number): every item plays as in the first record, and 100 digests moved again by the
  content hash. This second record is the one on disk; the text digest recorded after it is unchanged from the first.
- **Why each item moved, by unit** (scratch `attribution.txt`, from `probe.ts` played on the moved items: with both
  the Diver's Stand Between and C1's sal_page taken back, all 78 play as the base, so no other change of the wave moved
  play; with the Diver alone taken back, each item shows which):
  - **C1's sal_page, 62.** All 52 moved sampled fights (expert 10, mid 12, newcomer 11, careless 12, greedy 7): the
    sampled setup draws each of `content.flags` in turn (`sim/src/bot.ts` randomEncounterSetup), so the new flag
    changes which flags every later draw starts a fight with. And 10 runs: closing Big Sal now sets sal_page, and from
    there the run holds one more flag, which the bots' public model keys its samples by (`sim/src/model.ts:54`,
    `run.flags.length`), so their choices diverge from that close on (checked on three: with sal_page in the content
    but Big Sal not setting it, newcomer hard 1063052 and regular 1063010 and 1063038 play as the base): `run expert
    hard 1063045` (won, 1147 to 1312 actions), `expert hard 1063052` (won, 846 to 900), `mid hard 1063052` (won, 1044
    to 938), `newcomer regular 1063010` (lost act 1 day 12 to lost act 2 day 12), `newcomer regular 1063024` (lost act
    2 day 10 to day 12), `newcomer regular 1063038` (won to lost act 1 day 12), `newcomer hard 1063052` (lost act 1 day
    8, 118 to 128 actions), `careless regular 1063017` (lost act 2 day 12, 343 to 334), `greedy hard 1063045` (lost act
    2 day 12, 417 to 423), `greedy hard 1063052` (won to lost act 2 day 12, at Sluice Gate Nine).
  - **The Diver (ruling 10), 13 runs:** Sluice Gate Nine plays otherwise once Hale takes both Divers' Block. `run expert
    regular 1063017` (won, 910 to 906 actions), `expert regular 1063038` (won, 808 to 811), `mid regular 1063003` (won,
    847 to 840), `mid regular 1063010` (won to lost act 2 day 12: Hale kills it), `mid regular 1063024` (won, 1033 to
    1032), `mid regular 1063031` (won, 960 to 954), `mid regular 1063038` (won, 836 to 842), `newcomer regular 1063003`
    (lost act 2 day 12, 385 to 386), `careless regular 1063024` (lost act 2 day 12, 382 to 394), `careless regular
    1063038` (won, 1037 to 850), `greedy regular 1063003` (lost act 2 day 12, 226 to 234), `greedy regular 1063024`
    (won, 761 to 760), `greedy regular 1063031` (won, 592 to 600).
  - **Both, 3 runs:** `run expert regular 1063024` (won, 772 to 722), `newcomer regular 1063017` (lost act 2 day 12,
    271 to 287), `careless regular 1063031` (lost act 2 day 12, 398 to 431).
  - **23 kept their play**, and 22 of them moved their digest by the content hash and the narration's words (the
    flags' names and sentences, Dot's staging, the Rewrite's and setFlag's words); `run greedy regular 1063010` kept
    its digest too.
  - Results that changed: 2 runs now lose at Sluice Gate Nine where they won (`mid regular 1063010`, the Diver;
    `greedy hard 1063052`, C1); `newcomer regular 1063038` now loses Act 1's boss (C1); 2 newcomer runs get further
    (C1). 5 sampled fights win now that lost (expert 7300007, mid 7300007, newcomer 7300008, careless 7300010, greedy 7300012) and 5 lose that won (expert 7300008, mid 7300010, newcomer 7300006, careless 7300006, greedy 7300008), each a fight drawn with other flags.
- **The text digest's sample**, `node packages/sim/bin/text-digest.ts --sample --out packages/sim/test/text/digest.txt
  --workers 2`, 1.1 s: `greedy regular 1063010` plays the same (lost act 2 day 10, 243 actions) and its text grows from
  905,924 to 908,610 characters (the flags' names and sentences, the Rewrite's words, "gain"); `greedy hard 1063052`
  now loses at Sluice Gate Nine (act 2 day 12, 300 actions; it won act 3 in 829), 1,274,777 characters; `encounter
  greedy 7300005` plays the same (victory in 13), its text the same length with other words. The test passes.

## Asks

- **story** (your tests pin the chassis's Rewrite words; the new lines, exactly):
  1. `content-noir/test/act1-b2-cases.test.ts:216` and `verify/samples.test.ts:453`, `:510`:
     `'Turn Down the Lamps: Advance 1 and "Search the study" now asks 4 of lens'`
  2. `content-noir/test/act1-b3-cases.test.ts:346`, `:357`:
     `'1 Goon and 1 Pickpocket come in; then "Before the next stop" turns into "Off at the car barn" (5 of key or book)'`
  3. `content-noir/test/act1-leads.test.ts:589`: `'"Before the next stop" turns into "Off at the car barn" (5 of key or book)'`
  4. `content-noir/test/verify/samples.test.ts:494` (and its title's quote): `'"The locked cabinet" now asks 3 of book, and set *letter_burned*'`
  5. `content-noir/test/flood.test.ts` "rising": the Block after turn 1 is now `"mayor_hale#1": 24, "diver#2": 0,
     "diver#3": 0` (both Divers' Stand Between on Hale, ruling 10); its comment "gives Hale and the first Diver 12 each"
     becomes "gives Hale 12 from each Diver".
  6. VOICE.md (yours, section 0 item 8): under "What each screen carries" or a new short section, the Rewrite's wording
     for the maintainer: "A Rewrite says the step by its name, as its tile shows it, in quotes, and what it turns into
     or asks now: '"Out the side door" turns into "Back away from the mirror" (4 of book)'; '"The paymaster's book" now
     asks 6 of lens or book'; '"Read his tell" asks 1 more'; '... asks 1 more, or defeat the Bookkeeper'. Never 'Rewrite
     step 2 to 4 of book' (the chassis's, which the anchor keeps)." These strings are core's text, not census keys.
  8. `content-noir/test/act1-leads.test.ts:607`: `"gain Sorkin's pawn tickets and if the case was passed by fighting, set
     *ragman_warned*"` (core's setFlag, a named flag in the "you" voice: "gain", where "give" told Augie to hand them
     over; item 2).
  7. A words line for screen's Diver chip (below): "Gives Mayor Hale 12 Block." (the template `Gives {name} {n} Block.`),
     beside the chip's "Gives the enemy on its left {n} Block." key (`packages/client/src/encounter/chips.ts:179`).
- **screen**:
  1. `packages/client/src/encounter/chips.ts:179`: the `block` part now has a third form, `to: "named"` with `name`
     (core/src/parts.ts); today it prints "Gives the enemy on its left 12 Block." for the Divers. Print
     `Gives ${p.name} ${p.amount} Block.` for `to === "named"` (story's line, ask 7 above).
  2. `packages/client/test/shared/flags.test.ts:18` quotes the chassis's "Rewrite step 3 to 3 of book" as an input to
     `plainLine`: still true of the function, no change needed.
  3. After the Diver's change: Sluice Gate Nine's intent chip and Block on Hale in a frame (the split's ask).
- **story** (item 2's names and a gate; for you and the maintainer, nothing for engine to build unless you say so):
  `pnpm game`'s harness step fails one test, `harness/test/fights.test.ts:48` ("reads the first game's elites as paying
  more than every plain fight of their act": `fights.harder-pays` must pass on four-dollars). Since nine flags have a
  name, the sim's pay model (`packages/sim/src/fight-pay.ts` `payOf`, engine's path) reads each as a named thing a fight
  pays, as it reads delve's kit pieces; so plain fights that give an exhibit (the Ashworth Study, the Anchor, Sorkin,
  Glass Plates, the Steward's Report, Rosa Hears Things, the Hill Account) now pay one more named thing than the elites
  that give none, and four elites fail "less of none": The School on Cable Street and Twelve Dollars and a Watch (act
  1, against the Ashworth Study), Benny's Envelope and Pour Night (act 2, against Glass Plates). Measured: `pnpm yard
  check --check fights.harder-pays --game four-dollars` (scratch `checks/`). The reading is the check's own definition
  (BRIEF 5.24: a named thing is pay a player sees), so engine does not change the pay model to pass it; the remedy is a
  design call, listed for the maintainer and the tuning wave. One fact for it: the pay model calls a pay seen "when a
  player meets it on the reward screen or spends it", and Her Mark's receipt leaves flag parts out
  (`packages/client/src/run/Reward.tsx:120`), so an exhibit is met in the Casebook and at the Ball's tile, not on the
  reward screen; delve's named kit pieces are the case the model was written for. The choices: the model counts a
  named flag only where the game's reward screen shows it (a fact no data holds today), or each elite gives an exhibit
  (content), or the maintainer rules an exhibit evidence and not pay.
- **integrator**: `packages/client/gfx/known.ts:66`, `:73` match "then Rewrite step 2 to 5 of key or book" (the
  trolley's wave tell); the tell now reads `then "Before the next stop" turns into "Off at the car barn" (5 of key or
  book)`. Re-key or retire them with item 6.

## Done for the other parts

- story's "record once item 3 and the Diver are in" and "record again" (08:57): done (Records): recorded at 08:15 on
  the content as of 08:00, and again at 10:02 on the content as of 08:56, Dot's last mark; the text digest after it.
- story's `asClause` ask: done (Log).
- story's "write the expected strings": done in asks 1 to 5 and 8; story took them as written.
- screen's ask 2 to story (the Diver chip's line): screen built `chips.ts:180`; nothing for engine.

## The part's end (section 0 item 11)

### What engine built, and what a player meets, unit by unit

- **Item 3, the Rewrite.** Every step tip, intent, wave tell and rival result that rewrites a step names the step as its
  tile does, in quotes, and says what it turns into or asks now. The Ball's *Serve the papers*: 'When it fills, the next
  wave comes in and "Out the side door" turns into "Back away from the mirror" (4 of book).' The Butler: 'Turn Down the
  Lamps: Advance 1 and "Search the study" now asks 4 of lens'. The numbers man: 'Cook the Books: "Find the betting
  slips" asks 1 more, or defeat the numbers man'. The anchor and every other game keep the chassis's words (the Words
  option is Her Mark's alone). Left as they are, pinning the chassis's words: the anchor's
  `packages/content-anchor/examples/case.ts:161` and `examples/index.ts:326` ("Turns Down the Lamps: Advance 1 and
  Rewrite step 1 to 4 of lens"), `packages/mechanics/test/case-track.test.ts:1042-1043`, `packages/core/test/ops/
  fixture.ts:150`, `packages/wiki/test/patterns.test.ts:11-12` (a parser over fixed HTML) and
  `packages/client/test/shared/flags.test.ts:18` (an input to `plainLine`).
- **Item 5, the Diver.** Both Divers' *Stand Between* gives Mayor Hale 12 Block wherever they stand ("Stand Between:
  Mayor Hale gains 12 Block"; screen's chip "Gives Mayor Hale 12 Block."). At Sluice Gate Nine Hale starts turn 2 with
  24 Block and no Diver with any. 12 is unchanged.
- **Item 4.** "A morning" and "A full board" say word_out's meaning once.
- **Item 2.** Every wiki sentence built from a flag reads as a sentence: conditions read the meaning's first sentence as
  a clause ("If you have Mr. Ashworth's letter when the fight starts"; "It starts with 1 if you found a brass lamp pin
  under the seats at the union hall"); the Ball's page lists its exhibits as "each of these you have"; the flags page
  heads each flag by its name or what it records; case pages say an unnamed flag as the screen does ("write in the
  Casebook: You copied the chalk mark off the water tower"); a close that gives a thing says "Gain Sorkin's pawn
  tickets" (it said "Give").
- **C13.** The bible tells the game as built (Log, C13).
- **The records.** The trace (101 items) and the text digest's sample, on the wave's content (Records).

### Checks, as the documents word them

- Item 3's test (`protocol/test/truth/rewrite-words.test.ts`): passed; fails on the chassis's words (4 of 4).
- Item 5's test (`protocol/test/truth/stand-between.test.ts`): passed; fails on the base's move (3 of 3).
- Item 4's test (`wiki/test/example-sentences.test.ts`): passed; fails on the base's examples.ts (2 of 2).
- Item 2's test (`wiki/test/flag-sentences.test.ts`, 8 tests): passed with story's names; fails on the base's flags
  (4 of the first 6, among them "It starts with 1 if a brass lamp pin" and "If Mr. Ashworth's letter when the fight
  starts").
- `asClause` (`core/test/text/as-clause.test.ts`): passed.
- `pnpm wiki:check`: passed (193 rules equal to the bible, 62 examples, the manual 11,993 words).
- `pnpm game --workers 2` (after the records): 37 of 38 steps pass; failed: the harness tests' `fights.test.ts:48`
  (`fights.harder-pays`, item 2's exhibits read as pay; Guarded checks).
- `pnpm game:soak --workers 2` (10:39 to 12:30, load 8 to 54; scratch `soak-1.log`): 6 of 7 steps pass (machine 42,
  stage 65, lanes-run 25, harness dry run 33, the fire census, slow tests 82 and 3 expected fails, sweeps 23). The
  trace gate step fails by its timeouts, under load and again alone: `trace.soak.test.ts` at its 600 s (the 101 items
  take 1,811 s on 2 workers) and `behaviour-digest.soak.test.ts` at its 2,400 s; no item was read as differing. The
  record it checks was written at 10:02 and no source has changed since (checked by date); a check run of the gate
  (`node packages/sim/bin/trace.ts --workers 2`, 30 minutes) was not run again for that reason.
- The art tables' tests (`vitest --config games/four-dollars/art/vitest.config.ts`): passed, 81.
- The bible's search (four dollars, the Long Stair, the Spur, Hale's Shadow, subpoena, Dry Work, Crown Line,
  Landlord, dot_willing, Treasury, carbon) over `docs/yard/noir/bible`: every hit is in a passage marked history or a
  picture brief: `02-story.md` §8 and §9 (the first draft's leads, the art tables' briefs), §11 (Rap Sheet's "Benny's
  carbon", a relic brief; the rename note), §13 to §17 (history), §18 (picture briefs); `01-mechanics.md` §11 and §12
  (the change log and the referee); `acts/run-whole.md`, `act2-staged.md`, `act3-staged.md` (whole files marked
  history); `hub/office-and-city.md` §3.1 and §10.1 (the map's briefs) and §11.5 (history, marked); `hub/hotspots.json`,
  `hub/sketches/*` (sketches); `notes/*` (history).
- Found outside engine's files, for S4's stage: `docs/yard/noir/ui/SPEC.md` (6: the working title "Four Dollars",
  Room 9's *Another Dollar*, AGAIN, FROM THE FOUR DOLLARS, the title's acceptance lines), `docs/design/front-door.notes.md`
  (25), `docs/yard/harness/` (`DESIGN.md` 18, `BUILD.md` 16, `DESIGN-check-build.md` 6, `owner-ledger.md` 5,
  `design-evals.md` 4, `critique-autonomy.md`, `design-generic.md`, `design-pipeline.md` 3 each, `DESIGN-check-ledger.md`
  and `audit-players.md` 2 each, `README.md`, `critique-backtest.md`, `critique-feasible.md`, `audit-tools.md`,
  `audit-process.md` 1 each), `yard/loops/README.md:27` and `yard/packages/client/README.md:50` (the game id
  `four-dollars`, which stays until the harness stage renames it).

### Lines engine wrote, for the maintainer

- The Rewrite's wording (written under VOICE.md rule 7 by story, engine's ask 6): the step named in quotes as its tile
  shows it, then "turns into" the new step with its symbols in brackets, or "now asks" where it keeps its name, or
  "asks 1 more" for a growth, ", or defeat ‹who›" where it adds his defeat. Core's text, no census key.
- The Diver's intent, "Mayor Hale gains 12 Block" (core's gainBlock text for a named target).
- core's setFlag for a named flag: "gain ‹name›" in an order, "gives ‹name›" in a reward, the name's article in lower
  case mid-sentence.
- The wiki's own words, which no census reads: "starts with 1 for each of these you have, 3 at most (rule 141): ..."
  (cases.ts), "write in the Casebook: ‹meaning›" for an unnamed flag (flag-words.ts, the client's words), the flags
  page's headings (a flag's name, else its meaning).

### Pictures and stand-ins

None: engine draws nothing.

### Guarded checks that read the game otherwise after this wave, each with its line (none edited)

- `harness/test/fights.test.ts:48` (`fights.harder-pays` must pass on four-dollars) fails since item 2 named nine
  exhibits: the sim's pay model reads a named flag as a named thing a fight pays, so four elites no longer out-pay
  every plain fight of their act (Asks, story). The check reads the game as its own definition says; the remedy is a
  design call, listed for the maintainer.
- `packages/client/gfx/known.ts:66`, `:73` match the trolley's old tell ("then Rewrite step 2 to 5 of key or book");
  the integrator's item 6.
- `harness/checks/story/test/story.test.ts`: no pinned reading of engine's moved (story runs them: 50 pass, 1 skipped).

### For the integrator's first screen: what the bible and the wiki still say that the game does not do

- `02-story.md` §8, §9 and §13 to §18 are the first draft's, marked history: its leads, its archetype table, its art
  list, change log, requests and referee, and in §18 its ending (the *Ledger*'s MAYOR HALE DEAD AT 71, *dot_willing*'s
  two doorsteps, the file under a brass lamp at the Athenaeum), its Night Court and two of its Room 9 lines. They stay
  because the art tables still find those sentences (`games/four-dollars/art/tables.ts` `PANEL`: `ledger`,
  `doorstep_shut`, `last_image`, `ending`, `ball`; `PERSON`: June, Leon): those panel rows still brief the first
  draft's pictures, which is the art run's and screen's to retire.
- `02-story.md` §11's card, relic and drink lists are the first draft's names and lines (Rap Sheet's "Benny's carbon"
  among them), which the art tables quote for relic and card pictures; the content's names differ in places.
- `02-story.md` §3 describes the Cut as the Hale Colliery; its painted plate (`bg/district/cut`, already on the art
  tables' repaint list) still shows the first draft's trench.
- `acts/run-whole.md`, `acts/act2-staged.md`, `acts/act3-staged.md` are the first pass's plan, each marked history at
  its head; their numbers, flags, staging and cases are not the game's.
- `hub/office-and-city.md` is the hub's first design with its stale passages rewritten and a list at its head of what
  the game does instead; its case card (sections 1 and 7), section 11's passages and lead texts, and section 12.3's
  captions and calls for Acts 2 and 3 are not what the game shows.
- `01-mechanics.md` §5's budget row counts the first draft's enemy types (Act 2: 8 regular), fewer than the game has.
- The text game (not the wiki) prints an unnamed flag by its id in a rival's result ("set *letter_burned* (The butler
  burned the letter)"): core's setFlag text; the client and the wiki say it as the Casebook.
- The wiki says "Its case's step asks 1 more" for an enemy's own Rewrite read outside a fight (rule 142's words), where
  a fight names the step.

### Numbers for the tuning wave (measured; none moved here)

Measured with the expert (T2) on dev[0..15) Hard, its own runs (scratch `measure/fights.ts`, `hard.jsonl`), and the
same seeds with the Divers' Stand Between put back on the enemy at their left (`hard-basediver.jsonl`); load 17 to 54.
15 runs a side: read them as a direction.

| | Hard, now | Hard, the base's Diver | 4b's measure (its content) |
|---|---|---|---|
| Runs won | 6 of 15 | 5 of 15 | 6 of 15 |
| Lost at Sluice Gate Nine | 7 | 8 | 5 |
| Hale's kill rate of the runs that reach him | 7 of 13 (54%) | 8 of 13 (62%) | 5 of 12 (42%) |
| HP going in; HP lost; turns at Sluice Gate Nine | 26.7; 15.6; 5.2 | 26.7; 16.2; 5.1 | 30.6; 29.4; 6.8 |
| The Ashworth House: won; turns; HP lost | 6 of 6; 18 to 73 (mean 34); 0 to 15 (mean 5.0) | 5 of 5; 10 to 73 (mean 33); 0 to 15 (mean 6.4) | (4c: 6 Regular runs, 20 to 79 turns, 0 to 8 HP) |

- **Hale on Hard is the act's wall, and the Diver's change did not make him harder.** On the same seeds one run more
  gets past him with the Block on Hale (24 on him, none on a Diver) than with it split. What kills is the deck's HP going
  in: about 27 of 70 on Hard after Down Number Nine and the Last Rally. The numbers to read first are 4b's (the Deep
  Shift's Dig 10 and The Hum's Shaken; Hale's 210 HP x 1.1, his Grit, Hold Him Under 8 x 2) and the Divers' 12.
- **The Ashworth House on Hard** is as 4c found it on Regular: never lost, 18 to 73 turns, 0 to 15 HP. Graves's 113
  turns (4c) stands; not measured again here.
- **The trace takes 1,831 s on 2 workers at load 11 to 37** (4c: 2,822 s), past the trace gate test's 600 s.
- **Act 1's pays** stand at the one tuning's 10 gold and heal 3 (story's C1p).
- **The elites' pay** against the exhibits a plain fight gives (Guarded checks, `fights.harder-pays`): a design call.
- No number engine would have changed for a story unit: none was.

### Engine's paths, by unit (for the integrator's commits)

- **Item 5, the Diver:** `packages/core/src/ops.ts`, `packages/core/src/ops/gainBlock.ts`, `packages/core/src/parts.ts`,
  `packages/content-noir/src/act2/enemies.ts`, `packages/content-noir/src/act2/spine.ts`, new
  `packages/protocol/test/truth/stand-between.test.ts`, `packages/protocol/test/truth/properties.test.ts`.
- **Item 3, the Rewrite:** `packages/core/src/text/words.ts`, `packages/mechanics/src/case/ops/rewriteStep.ts`,
  `packages/content-noir/src/words.ts`, new `packages/protocol/test/truth/rewrite-words.test.ts`,
  `packages/protocol/test/protocol.test.ts`, `packages/protocol/test/truth/forecast.test.ts`,
  `packages/wiki/test/cases.test.ts`, `packages/wiki/src/examples/case.ts`, `packages/wiki/src/examples/index.ts`.
- **Item 4:** `packages/wiki/src/examples.ts`, new `packages/wiki/test/example-sentences.test.ts`.
- **Item 2 (the wiki's side, the clause, setFlag):** `packages/core/src/text/render.ts`, `packages/core/src/ops/setFlag.ts`,
  new `packages/core/test/text/as-clause.test.ts`, new `packages/wiki/src/flag-words.ts`, `packages/wiki/src/cases.ts`,
  `packages/wiki/src/checks.ts`, `packages/wiki/src/site/pages.ts`, new `packages/wiki/test/flag-sentences.test.ts`.
- **C13:** `docs/yard/noir/bible/02-story.md`, `04-cards-and-relics.md`, `01-mechanics.md`, `acts/run-whole.md`,
  `acts/act2-staged.md`, `acts/act3-staged.md`, `hub/office-and-city.md`.
- **The records:** `packages/sim/test/trace/digest.txt`, `packages/sim/test/text/digest.txt`,
  `packages/sim/test/behaviour-digest.test.ts` (C1's pinned count).
- Notes: `notes/her-mark-4d.engine.notes.md`. Scratch: `yard-hm-scratch/acts-d/engine/` (the probes and measurements
  ran from `packages/sim/bin` as `zz-probe.ts` and `zz-fights.ts`, removed after; kept as `measure/probe.bin.ts` and
  `measure/fights.bin.ts`).
