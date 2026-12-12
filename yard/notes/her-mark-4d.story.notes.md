# Her Mark 4d: story's notes

Part: story (C1, C1p, item 2's content and words, item 4's bible data, item 5's Feld and Joe, C12's refrains, the words
table and tools, the story checks' report). Scratch: `yard-hm-scratch/acts-d/story/`.

## Log

- 2026-12-11: started. Read worker.md, poteto SKILL.md, the split (her-mark-4d.split.md), WORDS.md, VOICE.md,
  BUILD-WORDS.md, story v3 BUILD sections 0, 1, 5, story v2 BUILD C1, C1p, C12, C13, sections 5 and 6.
- Words tools first (ruling 15). `census.ts` dropped narrate.ts:396 (the hit line with `{parts}`) altogether: the trunk's
  `{you ? heroHealthWord(w) : healthWord(w)}` was read as no word, so the line kept two fixed words and failed the
  census's sentence test. Fixed in `tools/words/client.ts` (`GAME_WORD` reads a ternary of two game words), regression
  test in `census.test.ts` (fails on the old pattern, passes now). Then 35 keys followed by git's diff and 5 lines
  answered by `yard-hm-scratch/acts-d/story/rekey-answers-1.json` (320 to 322 the draw line; 393 to 395, 394 to 396,
  397 to 399, 398 to 400 the hit lines: old is the trunk's text, new the decided text with the hero's health word).
  The five checks pass and `rekey.ts --dry-run` plans nothing (2,318 entries, 3,065 census rows).

- C1 content in: `flags.ts` SAL_PAGE (name "Big Sal's ledger page", meaning "You tore Ida's page out of Big Sal's
  ledger."); Big Sal's `onClose` `[eliteTake, setFlag(SAL_PAGE)]`; `BALL_EXHIBITS` eight (1 each, cap 3, comment fixed);
  ragman_paying's meaning is the plan's day-9 line; Dot on `person.dot` at x 0.04 behind Augie from the Vault's beat 2,
  the Roofs' beat 2 and the Cage's beat 3 (`act1/spine.ts` `dotBehindAugie`).
- Item 2 content in: names on letter_found, sorkin_tickets, sal_page, survey_read, payroll_figure, plates_read,
  lapel_lamp, hill_signed, coyle_pages, each meaning a sentence to you; strike_broken says what happened first (the
  plan's day-9 line); joe_named "You know ...". Census reads `content.flags[<id>].name` (`tools/words/content.ts`).
- Table: entries set and added by `yard-hm-scratch/acts-d/story/section-edits-{1,2}.json` through
  `acts-d/story/tools/section-edit.ts`; Act 1's plan rows Cracked, Passed, Arrival and Day 9 are cuts "said by key"
  their built key (one string for one thing, as Acts 2 and 3 settle theirs); Act 2's Day 9 the same on strike_broken.
  `noirWords.rewriteBy` (engine's setting) has an entry "not a word on screen", as foeNumbers has. Then rekey (screen's
  Over.tsx and store.ts keys followed by git), join, bible: five checks pass, rekey plans nothing (2,329 entries).
- Tests: act1-leads (Big Sal's close sets sal_page; the Sorkin and Big Sal close texts by name), act3 (eight exhibits,
  each named; Big Sal's page one higher beside two, none beside three), act1-enemies-spine (each form opens on the
  witness line; Dot staged until the gate, then on her own figure behind every Augie spot: fails on the base, 3 of 3),
  act1-b3 (played: the vault door open, Dot at 0.04 on her own figure). content-noir: 8 fail, all engine's (Rewrite
  text, the Diver's Block), listed under Asks.
- Engine's asks 1 to 5 done: the Rewrite words and the Diver's Block in act1-b2-cases, act1-b3-cases, act1-leads,
  verify/samples, flood (taken as engine wrote them); act1-leads' Sorkin close reads "gain Sorkin's pawn tickets"
  (engine's setFlag text). Ask 6 done: VOICE.md rule 7 gains the Rewrite's wording and the flag's name and meaning,
  each with Right and Wrong. Ask 7 waits on screen's chips.ts change (the table entry follows the census).
- Item 4: `bible/story.ts` seams heal 90% on Hard (the content's `economy.bossHealMissing`), and its optional pays made
  true of the game (Pocket the cufflink 10 gold, Copy it into the notebook heal 3; story v2's 15 and 5 are not built).
  `bible/screens.json` written: 15 marks (4 ours, 9 changed, 2 absent), each with a why from the screens as built;
  `parity.screen-list` passes (gate, examined 15).
- Checks so far: content-noir 2,574 pass; lint 6 passes; words tools' tests 79 pass; content-noir and tools/words tsc
  clean; engine's wiki flag-sentences test 8 pass; guarded story tests 50 pass, 1 skipped. Story checks against the
  split's base: no finding moved (one-face 11, refrains 1, cast-wants 2, seams 3+3, turn-teased 1; the rest pass), the
  seams' heal now 100%/90% in bible and content alike, one-face shows 74 cast paintings (Dot's own figure in the boss).
- Census: a flag's name rows are walked after every meaning (one group in WORDS.md, not one heading a flag). Second run
  of every tool changes no file (md5 of the table, the sections and the bible before and after).
- Story checks again after screen's item 1 and Gorski (one-face 9 faults: the three two-looks gone, the old miner's
  new `story.no-own-picture` is screen's listed reading of the person id `old_sandhog`; left as the split rules).
- Screen's look at the frames (1024 and 1440): x 0.04 reads right in the Vault, the Roofs' beat 2 and the Cage; wrong in
  the Roofs' last beat (Augie's lunge for the escape covered her). Taken: in that beat alone Dot stands at
  { x: 0.3, lift: 0.15 }, a step upstage, right of both his spots (`act1/spine.ts`). The data test reads "behind" as
  left of every spot, or upstage and right of both where he works at both ends. content-noir 2,574 pass; words checks
  pass. A content change after engine's record of 08:15 and screen's frames: asked both to record again.
- 09:30, the part's last run: content-noir 2,574 pass; the words tools' tests 79 pass; the five checks pass and rekey
  plans nothing. Screen's frames on the 08:56 content were still running; its look at the Roofs' new mark (x 0.3,
  lift 0.15) is screen's to confirm in its notes, and engine's trace is to record again on the same content.
## Asks

- story to engine and screen (08:57): **record again**. Dot's mark in the Roofs' last beat moved (screen's number,
  `act1/spine.ts`, the Roofs' beat 3 `people`), after engine's record (started 08:15) and screen's frames. Content
  only in that one case's staging; no number, step or flag moved.

- story to engine: **record** once your item 3 and the Diver are in: C1's content and item 2's flags are in
  (`flags.ts`, `act1/cases.ts`, `act1/spine.ts`, `act2/flags.ts`, `act3/spine.ts`). One record for both.
- story to engine: `conditionText` reads a flag's meaning whole as its clause (`core/src/text/render.ts:145`,
  `asClause`). A calendar flag's meaning is two sentences, what happened then what it changes ("The Ragman's men have
  Dot. One of them joins every case.", the table's lines for ragman_paying, league_knows, tenants_out, special_police,
  word_out, strike_broken), so its clause read "if the Ragman's men have Dot. One of them joins every case". Ask:
  `asClause` takes the meaning's first sentence. And it lowercases only "The/A/An/Nobody/Somebody/You": word_out's
  "Word is out that you're looking for Dot." reads "if Word is out"; add "Word ". No game screen reads a calendar
  flag as a condition today (slots say "from day N"), but your wiki test builds every flag both ways.
- story to engine: your Rewrite words and the Diver's Block fail 8 tests in my path, `packages/content-noir/test/`
  (act1-b2-cases "the Butler turns the lamps down", act1-b3-cases two Dips on the Trolley, act1-leads "Scene intents",
  flood "rising", verify/samples three). Once your words settle, write the expected strings here or in your asks and
  I update them; or say "take the observed" and I take what the game prints.
- story to screen: the Dot mark (x 0.04, lift 0) in the Vault from beat 2 (`the_tickets`), the Roofs from beat 2
  (mirrored), the Cage from beat 3 (`dots_page`): look at the frames at 1024 and 1440 and give me the number. And the
  surfaces that print a flag now that nine have names: `RunView.flagNames` holds them; the Casebook still shows each
  meaning (a sentence now, where the Editor's F7 wanted an exhibit named as a thing there: show the name where your
  Casebook lists exhibits if you judge so).
- story to screen: in the Roofs' last beat Augie works *Down the fire escape* at 0.08 facing left, the escape at x 0,
  so Dot at 0.04 stands between him and where he goes. If the frame reads wrong there, give me a number for that beat
  (I can stand her elsewhere in the last beat alone).

## Done for the other parts

- engine's asks 1 to 5 and 8 (the tests in `packages/content-noir/test/` that pin the Rewrite words, the Diver's
  Block and the named flag's "gain"): done, as engine wrote them.
- engine's ask 6 (VOICE.md, the Rewrite's wording): done, in rule 7 with Right and Wrong.
- engine's ask 7 (the Diver chip's line): done once screen's `chips.ts` printed it: `chips.ts:180:3` «Gives {p.name}
  {p.amount} Block.» entered in chrome with its why (`section-edits-3.json`); the chip file's 37 moved keys re-keyed.
- screen's asks 1 and 2 (the words tools' run after K7's `Over.tsx` and the chip's comment line; the chip's new line):
  done, as above; the five checks pass and rekey plans nothing.
- screen's note 3 (the old miner's person id `old_sandhog` to `old_miner`): not chosen. The split rules C12 with no
  content change, and the rename reaches the client's tables, the art rows and the census keys; the gate fails on the
  reader's other eight faults either way. Listed for the maintainer.
- screen's later note (the chip's comment grew to two lines; every key from `chips.ts:180` down one): followed; its
  line is `chips.ts:181:3` now; the five checks pass and rekey plans nothing (09:10).
- engine took story's clause ask (asClause reads a meaning's first sentence and lowercases "Word"): every flag now
  reads after "if" (`acts-d/story/clauses.ts` prints all 24 both ways).

## The part's end (section 0 item 11)

### What story built, and what a player meets

- **C1.** Big Sal's close gives *Big Sal's ledger page* (`sal_page`): "You tore Ida's page out of Big Sal's ledger."
  in the Casebook. At the Ball it is the eighth exhibit: a run that closed Big Sal and holds two others starts *Serve
  the papers* at 3 where it started at 2; with three others the cap of 3 holds. From day 9 the calendar mark reads
  "The Ragman's men have Dot. One of them joins every case." (the plan's day-9 line). In every form of the boss the
  Ragman opens on his witness line with Dot behind his bars, wire or loft; once the vault door, the pigeon lofts or
  the wire cage is done, Dot stands behind Augie on her own figure for the rest of the fight (x 0.04; in the Roofs'
  last beat a step upstage at x 0.3, lift 0.15, screen's number).
- **C1p.** Built since the one tuning; checked: every Act 1 optional step pays (*Learn the chalk marks* a card,
  *Pocket the cufflink* 10 gold, *Copy it into the notebook* heal 3, the glovebox 10 gold, the coffee heal 4).
  `lints.test.ts` optionalPays passes (6 tests) and `story.optional-step-pays` passes (22 examined).
- **Item 2.** Nine flags that are things held have a name beside a sentence: Act 1 *Mr. Ashworth's letter*,
  *Sorkin's pawn tickets*, *Big Sal's ledger page*; Act 2 *Walt Pacek's reports*, *The special police's pay*,
  *Ostrow's plates*, *A brass lamp pin*, *C. Ashworth's signature*, *Coyle's payroll pages*. The Ball's tile names
  them under the pointer; the Casebook and every condition read the sentence ("if you kept Ostrow's plates").
  strike_broken says what happened, then what it changes; joe_named says you know his name.
- **Item 4.** The bible's seams heal 90% on Hard, and its two Act 1 optional pays are the game's (10 gold, heal 3).
  `bible/screens.json` marks the 15 lines of the reference table (4 ours, 9 changed, 2 absent).
- **The table.** 2,329 entries; the five checks pass and `rekey.ts --dry-run` plans nothing; a second run of every
  tool changes no file.

### The lines story wrote under VOICE.md (for the maintainer)

| Key | Line | Why |
|---|---|---|
| `content.flags[sal_page].name` | Big Sal's ledger page | the Ball's eighth exhibit, named as a thing as the others are; "Ida's paper" is the 1921 note, so the name says whose ledger |
| `content.flags[sal_page].meaning` | You tore Ida's page out of Big Sal's ledger. | the plan's C1 line said to you, as the close shows it |
| `content.flags[letter_found].meaning` | You have Mr. Ashworth's letter. | the exhibit's name moves to `.name`; a sentence reads after "if" |
| `content.flags[sorkin_tickets].meaning` | You went through Sorkin's pawn tickets. | the same ("went through": "if you read" reads as now) |
| `content.flags[survey_read].meaning` | You found Walt Pacek's reports. | the same |
| `content.flags[payroll_figure].meaning` | You found out what the special police are paid. | the same; Rosa's close says the figure |
| `content.flags[plates_read].meaning` | You kept Ostrow's plates. | the same; Ostrow: "You keep the plates." |
| `content.flags[lapel_lamp].meaning` | You found a brass lamp pin under the seats at the union hall. | the same |
| `content.flags[hill_signed].meaning` | You found C. Ashworth's signature in the deposit books. | the same |
| `content.flags[coyle_pages].meaning` | You pulled Coyle's payroll pages out of his furnace. | the same |
| `content.flags[strike_broken].meaning` | Hale wants the strike broken before the vote. One more man joins every case. | it said only what day 9 changes; the plan's day-9 line first |
| `content.flags[joe_named].meaning` | You know the drowned man at the morgue is Whistling Joe Mercer. | as a clause it asked whether he is |
| `content.flags[<9 ids>].name` | the nine names above | each the noun phrase the meaning held |
| `noirWords.rewriteBy` | name | engine's setting, not a word on screen |
| VOICE.md rule 7 | the Rewrite's wording; a flag's name and meaning | engine's ask 6; item 2 |

### Checks, as the documents word them

| Check | Result |
|---|---|
| C1: each form opens on the witness line (`act1-enemies-spine.test.ts`) | passed (3) |
| C1: Dot staged before the gate, on `person.dot` behind Augie after (`act1-enemies-spine.test.ts`, `act1-b3-cases.test.ts` played) | passed (3 + 1); the 3 fail on the base |
| C1: the Ball's eight exhibits at 1 each, cap 3; a Big Sal run one higher beside two, none beside three (`act3.test.ts`) | passed |
| C1: Big Sal's close sets `sal_page` (`act1-leads.test.ts`) | passed |
| C1: lint 6 (`content.test.ts`) and the census's words check | passed |
| C1: `story.test.ts` "the speakers" unchanged | passed |
| C1: engine's records (the trace in Act 3 for Big Sal runs, the content hash; the text digest) | engine's; asked twice (08:00 content, then the Roofs' mark at 08:57) |
| C1p: `lints.test.ts` optionalPays; `story.optional-step-pays` | passed (6); passed (22 examined) |
| Item 2: engine's `wiki/test/flag-sentences.test.ts` | passed (8) with story's names; every flag reads after "if" and "unless" |
| Item 4: `parity.screen-list` | passed (gate, 15 examined) |
| The words tools: `census.ts --check`, `census.ts sections --check`, `join.ts --check`, `apply.ts --check`, `bible.ts --check`; `rekey.ts --dry-run` | passed; plans nothing; a second run of every tool changes no file |
| The words tools' own tests | passed (79) |
| content-noir (`vitest run packages/content-noir`) | passed (2,574) |
| tsc: content-noir, tools/words | clean |
| The guarded story tests | 50 passed, 1 skipped (likeness, needs YARD_ART_RUNS); no pinned reading moved |

### The story checks against the split's base reading

| Check | Base | Now | Why |
|---|---|---|---|
| one-face-one-person (gate) | fail, 11 | fail, 9 | screen's item 1 and C12 cleared Ashworth's, Gorski's and the old miner's two looks; the old miner's `story.no-own-picture` is new (screen's reading: the person id `old_sandhog`); the seven painting-two-names and Dot's six looks stand (the split's table) |
| refrains | the road kid, 3 scenes | the same | stands (ruling 8): BUILD-WORDS W5's lead-in on each card he brings. Augie's "I kept the pea." is in no string; the motorman's "Next stop, the car barn. End of the line." stands once, Act 1's trolley, so it is no refrain |
| cast-wants | Joe, Feld | the same | nothing added: STORY v3 section 4 gives Joe Mercer no line ("(none)") and Feld no want |
| seams | 3 + 3 | 3 + 3 | W3's note answers it (no office on an act's first day); the heal now reads 100%/90% in the bible as in the content |
| turn-teased | Act 2's 10 against Act 1's 10 | the same | the bible's hints as the words build left them |
| optional-step-pays | pass, 22 | pass, 22 | C1p |
| the other nine, parity.screen-list | pass (parity.screen-list failed: no file) | pass | parity: `bible/screens.json` written |

### Numbers for the tuning wave (story measured none)

- Act 1's optional pays are the one tuning's 10 gold and heal 3, where story v2 C1p said 15 gold and heal 5 (ruling 5).
- The Ball starts higher for a run that closed Big Sal with fewer than three other exhibits (tuning question 11).
- The heal between acts is 90% on Hard in the content and now in the bible; story v2's question 1 assumed 80%.

### Pictures and stand-ins

- Story drew none. Screen's W13 inventory lists the missing ones (its notes).

### Guarded checks that read the game wrongly (none edited)

- `story.one-face-one-person`: as screen lists (`harness/checks/story/run.ts:73-78`, `packages/lint/src/story/
  content.ts:115`, `:191`); story declined the old miner's id rename (C12 has no content change).
- `story.seams`: reads the office on an act's first day as a safe place the game should offer (WORDS rule 8 removed it,
  BUILD-WORDS W3's note).
- `packages/lint/src/story/content.ts` (item 8): each house case read as a boss scene of one group, no step's line read,
  no late case known.

### For the integrator's first screen (story's area, the whole game, each route)

Still met that the documents say should not be:

- Every act's log: 20 lines shared by every game (core `observe.ts`, protocol `narrate.ts`) keep the chassis's words
  where the table rewrote them, such as "you take 6: 2 into Block, 4 off your HP." for "you take 6. Block stops 2, and
  you lose 4 HP." (`apply.ts` does not write shared lines; a chassis stage owns them).
- Act 1: the road kid's "Old Tuesday sent me." on each card he brings (by design, ruling 8); the optional pays at 10
  gold and heal 3 (ruling 5).

Not met that the documents say should be (the table's `new:` entries with no string in the game; no `plan:` entry is
unbuilt now: each is built at another key, "said by key", or cut):

- Act 1: «THE HARROW LEDGER» on the paper at the office mat (`new:office-arrival-paper:masthead`): the arrival shows
  no paper (screen's inventory); the masthead stands only on the ending's Ledger.
- Act 2: the Last Rally's plaques «1889 · 1909 · 1929» (`new:fight:the_last_rally:painted`); the Numbers Man's slip
  «417» (`new:close:the_numbers_man:painted`); the Torpedo's armband «SPECIAL POLICE» (`new:enemy:hired_gun:armband`).
- Act 3: the Ball's banner «THE CIVIC IMPROVEMENT LEAGUE» (`new:the-ball:banner`; no painting has the banner).
- Act 3's opening, panel 3: «PLAINTIFF» and «Dorothy Pruitt» (`new:act3-open-panel-3:form`, `:name`).

Cut by the table and still in content, shown on no screen: the acts' names (On Account, Black Water, The Long Night:
`content.acts[n].name`, W3) and the housekeeper's name (`content.people[housekeeper].name`: the lead card names only a
proper name). Listed, not removed (a content cleanup like ruling 12's).

After any later change to a census key by another part, the words tools run again (section 0 item 8): `census.ts`,
`census.ts sections`, `rekey.ts`, `join.ts`, `bible.ts`, then the five checks and `rekey.ts --dry-run`.
