# Her Mark 4c, act3's notes

Part: act3 (C8 with R5's content, C9, C10 with R4's content; the words table and tools; the bible; the story checks'
report). Started 2026-12-10. Scratch: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-c/act3/`.

My task text says "do not commit" (the integrator commits); the split's section 0 says each part commits. I follow the
task, as act2 did in wave b: nothing of mine is committed or staged by me. `rekey.ts`'s git baseline stays the trunk's.

## Progress

- [x] Words tools at the base: census, rekey (17 renamed: chrome's core/observe.ts and protocol/narrate.ts keys), then
  sections, join, bible. All five checks pass and `rekey --dry-run` plans nothing (2,947 rows, 2,225 entries).
  Checks script: `yard-hm-scratch/acts-c/act3/words-checks.sh`.
- [x] C8, C9, C10 content in the working tree (all three units together, since nothing is committed per unit):
  `act3/spine.ts` (the Ball, the Reading Room, the ending), `act3/house.ts` (new: `houseFor`, the ten cases, the boss def
  with the top-up, the carried chalk), `act3/enemies.ts` (Graves, Ashworth the boss, his Reflection; Hale's Act 3 kind and
  his Shadow gone), `act3/cases.ts` and `act3/street.ts` (finds, Graves, the laundry driver, the marked man, the black
  candle), `act3/flags.ts` (six flags retired), `act2/people.ts` (five people), `acts.ts`, `index.ts`, `city/harrow.ts`,
  `story/act3.ts`, `dsl.ts` (`step` takes `startFrom` and `piece`).
- [x] Tests: `house.test.ts` and `act3.test.ts` (new); `acts-2-3.test.ts` (counts, the Ball's rupture, Hale's lamp test
  gone, the ending's run); `content.test.ts` (rule 35 reads a beat-opened enemy, with a catch test; lint 6's unread list
  empty); `lints.test.ts` (optionalPays with no exception; lint 8's house reading; lint 20 learns a step names its
  subject, with a regression test); `story.test.ts` (the speakers: no Ball exception, Act 3's spine); `flag-runs.ts`
  (a start group's reads, the kit-chosen boss forms, the carried chalk's reads); `encounter-lints.ts` (`patternForKit`,
  `kitFaults`, lint 20's subject); `verify/helpers.ts` (`start` takes a kit).
- [x] The words tools: the census walks the kit's names (each case's `find.name`, the act's `carried[].find.name`, the
  boss's `topUp.<kind>`, kind "label", act 3; ruling 15) and every Rewrite's step name that differs from its step's
  (`content.cases[<id>].rewrites[<step>].name`, `content.enemies[<id>].pattern.actions[<id>].rewrites[<step>].name`;
  a real defect: "Back away from the mirror", "Off at the car barn" twice and "Off at Crown Hill" were strings a player
  reads that no entry held), with two regression tests in `census.test.ts`; a piece condition reads "with the bell";
  `sections.ts` drops the retired BREAKS entry "Read the working backwards" and groups the kit's rows; `bible.ts` places
  `a3.house` on `the_ashworth_house_bell_candle` and PLANNED is empty (Ashworth's beat line is built).
- [x] The table: rekey with three answer files (scratch `rekey-answers-1.json` to `-3.json`): the Long Stair's built
  entries moved to the first house case's keys; the plan's §5.3 and §8.1 lines moved to their built keys; Hale's Shadow's
  to the Reflection's; the elite Ashworth's four Graves moves to `graves`; the retired chalk-ring step cut; screen's two
  forced-day strings cut (its ask 1); engine's three kit log lines given engine's reasons. Section edits (scratch
  `section-edits-1.json`, tool `tools/section-edit.ts`): 120 entries for the other nine house cases' strings (reason "one
  of the ten house cases (C10)"), 4 people and the glass's idle action written under VOICE.md, 3 Rewrite names kept as
  built, engine's 3 log lines and screen's receipt tooltip; `new:run-bar:kit:note` moved to chrome at its built key
  (`hub/Margin.tsx:46`); Hale's Act 3 Hesitate entry removed (its key gone).
- [x] The bible: `a3.ball` shows `person.ashworth_lectern` and its drawn close says what `close/ball` shows (the cut
  plan close it quoted is gone; still one hint); `a3.last-car` shows the marked man; `a3.truck` the laundry driver on
  `person.laundry_driver`; the cast pictures follow (Ashworth's bystander figure is the lectern's). told.ts: the Mirrors'
  line is Graves's.
- [x] Story checks on the built game (scratch `runs/`): see the report below.

## Asks

- **engine** (done, engine's notes: rule 190's words): `packages/content-noir/src/wiki` rule 190's text names Act 1's step "Learn the chalk marks";
  `vocab-text.test.ts` "the interface's own words say mark only in the title" fails on it (the wiki's rules may not say
  "mark"). The other Act 1 step is "Copy it into the notebook". Suggest naming the two steps by their cases, or "Act 1's
  two chalk steps".
- **engine** (open at 18:56: `sim/test/text-digest.test.ts` reads the old record): record (the trace and the text digest) once C8, C9 and C10 are all in: they are, in the working tree now;
  `game.content` moved (new cases, enemies, people; six flags and two cases retired).
- **engine** (done, engine's "Done for others"), the follow-ups after C10 (they are in): `core/test/engine/waves-182.test.ts:43` (`the_spur`),
  `packages/wiki/test/pages.test.ts:70, 117` (`hales_shadow`, `hale`), `packages/wiki/src/behaviour.ts` and `cases.ts`
  (the retired ids; a boss form reached by the kit); then R4's property in `packages/sim/test`.
- **screen** (done, screen's W13 tables): new and retired ids, for `pnpm client:art` and the client's tables:
  - Cases: the ten `the_ashworth_house_<kinds>` (`bell_candle`, `bell_chant`, `bell_chalk`, `candle_chant`,
    `candle_chalk`, `chant_chalk`, `bell_candle_chant`, `bell_candle_chalk`, `bell_chant_chalk`, `candle_chant_chalk`),
    each on `bg/case/under_crown_hill`, Scene "The Mirror" at {0.84, 0.3}; retired `the_long_stair`, `the_spur`.
  - Enemies: `graves` (elite, `char.butler` through `ART_OF`), `ashworths_reflection` (boss role, `char.ashworth`
    silvered); `ashworth` is the boss now (260 HP, `char.ashworth`); retired `hale`, `hales_shadow`.
  - People: `ashworth` (figure `person.ashworth_lectern`, at {0.84, 0.08} at the Ball), `hale_crepe` (a thing, at
    {0.72, 0.08}), `laundry_driver` (the truck: in the cab, then 0.3), `marked_man` (the Last Car, 0.08, Augie spots
    him from 0.24 facing left), `black_candle` (a thing, Every Death, 0.62); Dot on `person.dot_ledgers` at the Reading
    Room (0.08, both beats); retired figure `person.dot_league`.
  - Steps: `serve_the_papers` (was `serve_the_subpoena`), `defeat_graves` (was `defeat_alderman_ashworth` in the
    Mirrors); the house's `read_the_names`, `ring_the_bell`, `light_the_candle`, `say_the_words`, `chalk_a_door`
    (each with `piece`), `defeat_alderman_ashworth`, `open_the_windows`, `back_through_the_glass`.
  - The house's actions: Scene `something_reaches_out`, `a_guest_steps_out`, and `the_glass_stands_open` (the idle
    action beat 2's onOpen swaps both to, named "The Glass Stands Open"; ruling 22's first option); Ashworth's
    `his_reflection_stirs`, `glass_edge`, `hide_in_the_dark`, `show_you_yourself`, `call_a_guest`,
    `the_hymn_holds_it_back`, `the_candle_finds_him`, `the_house_is_quiet`; Graves's `a_long_look`, `hesitate`,
    `nothing_to_hide`, `carving_knife`, `turn_away`, `ring_for_help`.
  - Finds' pictures: `piece/page_one`, `piece/taper`, `piece/tallow`, `piece/tuesday_chalk`, `piece/trolley_bell`, and
    `piece/<kind>` for the rest.

## Done for other parts

- screen ask 1: «You must follow the ringed lead today.» and «Another lead must be followed today.» cut in the table.
- screen asks 2 and 3: the words tools' run after its set-words, K4 and W13 edits (18:55): four set-words keys followed,
  the toe tag's plan line left out again once its entry followed; «{f.gold} gold» (`Reward.tsx`) entered; the
  Forty-First's `WAITING_FIGURES` key makes no census row. The five checks pass and `rekey --dry-run` plans nothing.
- engine asks 2 and 3: the words tools' run; the three kit log lines entered with engine's reasons.
- engine ask 4: beat 2's onOpen summons Ashworth before it flees the Ushers (built that way).

## The story checks on the built game

Run: `node harness/bin/yard.ts check --check story.<id> --game four-dollars --runs yard-hm-scratch/acts-c/act3/runs`
(the same as `pnpm yard check`; runs/ untouched). Gates: dates-agree, no-text-says-no-effect, pieces-read-as-intended,
spine-must pass; one-face-one-person fails, as at the base (the Mugger, the Pickpocket, the Mack: C12's), with the
readings below. Advisory: boss-reason-felt, collectible, hook-object, optional-step-pays, turn-on-spine, villain-graph
pass; cast-wants, refrains, seams, turn-teased list, each as pinned on the bible.

- **Item 3, the seam and the first fight, on every route.** Act 2 has one boss form (Sluice Gate Nine), so one route:
  its close; its rewards (the boss relic, the rare card); Act 2's closing, three panels (`panel.a2.under`, the dawn with
  Walt or without, `panel.ledger`); the heal (all missing HP; 90% on Hard); the ACT THREE card; Act 3's opening, four
  panels (`panel.a3.office`, `panel.a3.carbon` with Dot's line, `panel.a3.clerk`, `panel.a3.road`); then day 1's Ball,
  its name over its first frame, Ashworth's eulogy at the lectern, a fight from turn 1 (the Usher and the footman). The
  carried chalk goes into the kit as the act starts (engine: its `piece` event after `actStarted`). `story.seams` prints,
  on the content: "seam 2-3: boss-close > rewards > closing > heal 100%/90% of missing HP > act-card > opening > case",
  and lists "act 3 starts with no safe place before its first case" and "the_civic_improvement_ball: The Civic
  Improvement Ball is a forced fight between act 2's boss and the next safe place" (ruling 8: stands, answered by W3's
  note; the plan's Act 3 opens on the Ball). The bible lists the same.
- **Item 3, the optional steps.** `story.optional-step-pays` passes on the content: 14 optional steps, pays by kind card
  2, gold 5, heal 5, tip 2; none pays nothing. Read one more page pays a second card choice beside `joe_named`; Talk Dot
  down is gone with both of the old boss's forms. `lints.test.ts` optionalPays has no exception left.
- **Item 7, the hints, counted again** (`yard-hm-scratch/acts-c/act3/tools/hints.ts` on the bible): Act 1 10, Act 2 10,
  Act 3 11, as wave b left them; none added. Act 3's: the office's lamp lighting itself; at the Ball, the things with a
  lit window for a face and Ashworth half through the mirror (this drawn line now says what `close/ball` shows: it quoted
  the plan's cut close); the reading lamps lighting themselves; the cobbler's lamp on the landing; every mirror a moment
  late; the forty-first voice; Joe in the rain; the long white thing up the chute; the faceless thing at Tuesday's fire;
  the windows opening at the end.

## For the maintainer

- **Guarded checks that read the game anew** (not edited), in `harness/checks/story/test/story.test.ts`:
  - `:166` now reads "Dot Pruitt keeps 6 looks as a bystander: person.dot, person.dot_vault, person.dot_loft,
    person.dot_cage, person.dot_clerk, person.dot_ledgers" (C8 seats her at the Reading Room's table; `person.dot_league`
    retired with the dais).
  - `:199-203` (the seams) stand: the same three entries.
  - `:207` fails: `story.optional-step-pays` lists nothing on the content now (Talk Dot down retired; every optional step
    pays), so the pin's regex finds an empty string. New reading: the check passes with no codes.
  - `:232-233` throw: `cases["the_long_stair"]` is gone. New reading on a house case: `the_ashworth_house_bell_candle`'s
    `opening` is null and its scene's way in is `{ by: "narrator", text: "The Ashworth House" }` (its name over its first
    frame).
  - `:71-72` (the bible's lists) stand: turn-teased "act 2 holds 10 hints against act 1's 10", the seams' three.
  - `story.one-face-one-person` reads three new faults: "char.butler.idle carries two names: butler and Graves" (one man:
    Act 1's butler is Graves, ruling 11); "char.ashworth.idle carries two names: Alderman Ashworth and Ashworth's
    Reflection" (the Reflection is his own figure silvered, ruling 12); "Alderman Ashworth keeps 2 looks as a bystander:
    person.ashworth, person.ashworth_lectern" (the client's catalog builds `person/ashworth` for the content person,
    though the game shows him only at the lectern). The likeness list names `person.black_candle` as no face found (a
    thing).
  - `packages/lint/src/story/content.ts:127` reads each of the ten house cases as a boss scene of group `a3.boss`;
    `:180` reads beat lines and no step's, so Ashworth's "Thank you, Mr. Sloane. I'll read every word." (now the Ball's
    step line, ruling 7) joins Dunne's and Hale's step lines unseen there (`tools/words/bible.ts` reads step lines
    itself); it knows no late case (ruling 28).
- **Listed only (ruling 28):** the cobbler (Feld) recurs in acts 1, 2 and 3 with no want (`story.cast-wants`, with Joe);
  Dunne's hat at the open wheel, a W13 picture never built; the Diver's Stand Between gives Block to the enemy on its
  left, not to Hale; the story reader's blind spots above.
- **Departures and choices, each built as the code needs:**
  - The glass's idle action in beat 2 is a named action, "The Glass Stands Open" (ruling 22's first option), written
    under VOICE.md and entered in the table. Its alternative (a Scene with no intent after the swap) is screen's to judge.
  - Beat 2's onOpen summons Ashworth before it flees the Ushers (engine's ask 4: fled first, the cleared room brings the
    Guests' last wave).
  - The Ushers' Hush aims at Back through the glass (the case's last step, as the old boss's aimed at Shut the door), so
    the rite's beat asks its 8 symbols; the glass sends them off before beat 3.
  - Rule 35's content test learned that a beat's onOpen may bring the one enemy a Defeat names (summoned once, up to 1,
    by nothing else), with a catch test: the plan's Ashworth is in no wave.
  - Lint 20's test helper learned that a step's words name its subject when the subject's name holds them ("Haul the
    driver out" is worked on the laundry driver, not Act 1's "The driver"), with a regression test.
  - The flag model (`flag-runs.ts`) plays every boss form the kit can choose (it read a piece condition as false and
    reached only the fallback) and reads the carried chalk's flags as Act 3 starts.
  - The census walks every Rewrite's new step name (a real defect: four strings a player reads had no entry); the three
    besides the Ball's are entered as built.
  - Names the table lacked, written under VOICE.md and entered in `act3.words.json` with their reasons: "The mayor's
    portrait" (`hale_crepe`; starts "The" so lint 20 never reads the Mayor of "Defeat Mayor Hale" as naming it), "The
    laundry driver", "The marked man", "The black candle", "The Glass Stands Open"; and "Off at the car barn" (Acts 1 and
    2) and "Off at Crown Hill", kept as built.
  - The marked man stands at the Last Car's front, 0.08, and Spot the marked man is worked on him from 0.24 facing left
    (no mark in the art run's staging); the laundry driver takes Act 1's driver's marks (in the cab, then 0.3); the
    black candle and the Ball's two figures stand where the art run staged them (0.62; 0.84 and 0.72, lift 0.08). Dot
    sits at 0.08 on `person.dot_ledgers` in both beats, and Read the marks is worked on the books at her table (0.1, from
    0.28 facing left). Screen looks at each.
  - `sal_page` is missing (ruling 9): the Ball's exhibits are the seven built flags; C1 adds the eighth.
  - One kind is named Mayor Hale (`mayor_hale`, Act 2); its id and `ART_OF` alias stay (an optional cleanup). The person
    `hale` stays defined for no case.
  - `rekey.ts --dry-run` at the working tree lists `set-words.ts:201` (seams): the table is current but uncommitted, so
    its git baseline (7dcc4cefc) maps a moved line twice; it clears when the table is committed with the client.

## For the integrator

- My paths: `packages/content-noir/src/**` but `src/wiki/**` and `src/words.ts` (new: `src/act3/house.ts`),
  `packages/content-noir/test/**` (new: `act3.test.ts`, `house.test.ts`), `games/four-dollars/bible/**`,
  `tools/words/**`, `docs/yard/noir/words/**`, this notes file. Nothing staged or committed by me.
- The words tables are current at 18:56 (five checks pass, `rekey --dry-run` plans nothing). After the other parts' last
  edits to a source the census reads, run from `yard/`: `node tools/words/census.ts`, `node tools/words/rekey.ts`,
  `node tools/words/bible.ts`, then the five `--check`s and `rekey.ts --dry-run`.
- No package.json or loop step list line is needed for act3's tests: they are fast files the `game` project finds.

## For the art run

- No picture drawn as a stand-in by act3; every piece and person act3 stages is painted (`final/B-frozen-words3`).

## For the tuning wave (first pass, built as the documents wrote it; no number moved)

- **The Ball (v2 question 11):** Serve the papers 6 of boot or lips (built 4); the seven exhibits 1 each, up to 3;
  `lapel_lamp` +1 (built +2). With no exhibit and no pin it starts at 0 of 6.
- **Graves (question 8):** 100 HP; Look You Over 2 Shaken (Hesitate with `letter_found`, Stand Firm 2 Grit with
  `letter_burned`); Carving Knife 14; Bar the Door 18 Block and 2 Grit; Carving Knife 14; Ring for Help (a Faceless
  Guest, up to 1).
- **The house (questions 9 and 10):** Ashworth 260 HP: His Reflection Stirs (Advance 1, 1 Grit), Glass Edge 14 and 1
  Grit, Hide in the Dark 18 Block, His Reflection Stirs, Make You Look 8, 2 Shaken, 2 Exposed and 1 Grit, Call a Guest
  (up to 2); answered by the chant (both stirrings), the candle (the dark) and the bell (the guest), each a plain 6. His
  Reflection 70 HP, Lunge 16 and 1 Grit, Stand Over You 3 Exposed, out on his 7th action without the chant (3 boxes).
  Beat 1 eight symbols (3, 3, 2 or 2 each); Open the windows 5 of lips or book; Back through the glass 4 of boot or key, 2
  with the chalk. Two Ushers (38 HP) first; two Faceless Guests as the last wave; the glass's Something Reaches Out 7
  alternating with A Guest Steps Out.
- **Lint 8 on the house** (listed in `lints.test.ts`, read exactly): its first three turns read 25, 0 and 34, a top of
  34 over the boss band's 32 and an average of 19.7 under its bottom of 20. What I would weigh: the glass's 7 on turn 3
  lands with the Ushers' grown 10s and the Guest it let out on turn 2; Something Reaches Out at 5, or the glass opening
  on A Guest Steps Out (18, 14, 27 by the same reading), would bring the top inside the band; neither lifts the average
  to 20. Not changed.
- **Optional pays (question 12):** Read one more page now pays a second card choice.
