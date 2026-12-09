# Her Mark, stage 1: the old hook out of the game as built

Run: 2026-12-08, branch `yard-story`, cut from the trunk at 99032af4. This is BUILD.md's stage 1
(`docs/yard/noir/story-v3/BUILD.md` section 3): units S1, S2, K9, K10 and K11, with A8's ten pictures (art top-up 6)
added to the trunk's art tables. Two builders wrote the units (`her-mark-1.S1-K11.notes.md`,
`her-mark-1.S2-K9-K10.notes.md`). The integrator joined their work, ported the art rows, re-recorded the records, ran
the loops and the plants, and committed one commit a unit (`her-mark-1.integrate.notes.md` has the log). The game id
stays `four-dollars` in every path, manifest and ledger row; that is stage 2's work.

## What landed, by unit

| Unit | Commit | What a player meets |
|---|---|---|
| S1 | f283a2ff | Black line "Start with what I signed." on every run; the four intro panels (desk and stove new, 45 words); Act 1's call on Ida's channel; Act 1's caption; the three walk lines; Night Court's freeze line and closes (gray gloves); A1-8B's lead text, hook and what; Big Sal's close; on every won run, the doorstep with Ida's "What's it say?" and Dot's "Nothing now, Ma."; The Float; Size Him Up; the wiki's title, Ida's entry and lede. The trace and the text digest are re-recorded. |
| S2 | e29e2dc1 | Her Mark on the page, the title screen, the tabs, Credits and the play page; the epigraph's "carbon copy"; Ida's carbon on the blotter in Acts 1 and 2, with its line by act; Act 1's call on the cold open's card; Room 9's Where It Says Witness and "Again, from what you signed."; AGAIN, FROM THE TOP; both speakers under the doorstep |
| K9 | 8aded674 | The black line after the freeze on every run, Esc included; the four panels once for each intro version, so the owner's profile sees the new intro once |
| K10 | 170ed106 | IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT. on the desk's carbon, and the X and WITNESS on the stove's form. Code sets the words in measured blanks, in a self-hosted hand (Kalam, OFL) |
| K11 | c84d77b6 | The wiki's 54 tooltips on the game's own words read "Only in Her Mark." (the old tag, with the new title, would read "Her Mark's own."); no glossary term links the "Mark" in the title |
| A8 | de65ce58 | The ten paintings in the first game's art tables (`yard/games/four-dollars/art`); the four retired pictures are listed with the reason; the client's catalog is regenerated |

## Where the story and the build disagree

- **The relic's id moves play.** BUILD.md says "the trace gate moves only by the content hash". That holds for every
  line, name and picture, but not for the relic's id. The bots break a tie between relics by a hash of each relic's key
  (sim run-policy, which another run owns and this run did not touch). In a copy of the trunk's head, changing only
  the id from `four_dollars` to `float` makes every moved item play exactly as the new record (measured, both tunings).
  The story's id is kept.
- **Quotes.** STORY.md writes speech in double quotes. The content's narrated lines keep the build's single quotes for
  speech inside a line (Act 1's call, A1-8B's what), so Act 1's call matches Act 2's on the same card. The prop's
  Act 2 tooltip is speech alone and keeps STORY 10.4's double quotes. The words are the story's, word for word.
- **The stove's X** is in the fountain pen's black ink, as BUILD K10 and art-list.md say. STORY 7.1's table says "the
  pencil X", and STORY section 14 answers that line with K10.
- **Act 2's caption** stays as built ("Coyle's car across the way") until C6 (stage 4) writes STORY 10.4's caption. It
  does not name the old hook.
- **`EndingSlot.says`** holds a list of at most two lines. It also accepts the anchor's Line-or-null shape, because the
  anchor's content hash is pinned and the anchor is not touched.

## Identifiers renamed, and what happens to old data

| Old | New | Migration |
|---|---|---|
| relic `four_dollars`, "Four Dollars" | `float`, "The Float"; art `relic/float`; wiki `relics/float.html`, tooltip `r:float` | None needed. A saved run from the old build is refused as from another build, as a save of any other content is (SPEC 3.5). The profile is kept. |
| card `mark` named "Mark" | name "Size Him Up" (id, effect and picture kept) | none |
| office thing `four_dollars` | `blotter` (same box); manifest hot spot `blotter`, prop `blotter` (0.393, 0.705, height 0.06) | none (not saved) |
| `panel/intro/four_dollars`, `panel/intro/stairs` | `panel/intro/desk`, `panel/intro/stove` | none (not saved); retired with the reason in the art tables (rows.ts RETIRED); files kept in final/B |
| `office/prop/dollars`, component FourDollars | `office/prop/blotter`, BlotterProp | as above |
| Room 9 `another-dollar` | `strands-pen`, Where It Says Witness | the new id is unseen, so a profile that saw the old scene sees the new one once |
| `ClientProfile.introSeen: boolean` | a number, the intro version shown to its last panel; `INTRO_VERSION` 2 | a stored `true` reads as 1, a missing value as 0; the save key is unchanged |
| `EndingPanel.line` | `EndingPanel.lines` (none, one or two) | none (event only) |
| content person | new `ida`, "Ida Pruitt" | none |

Regression test for the save: `packages/client/test/run/old-build-save.test.ts` loads a save written by the trunk's
head (`old-build.save.json`). That save holds the old relic id in its run, `introSeen: true`, and Room 9's old Act 2
scene. The build refuses the run, says so on the title, keeps the profile, plays the four new panels once, and plays
Where It Says Witness at the next loss.

## The pictures

**The art.** Top-up 6's rows were made on the design branch's copy of the tool (80fd9d9e). Here they live in
`yard/games/four-dollars/art`: hub.ts, hubspots.ts, hub.design.json, scenes.ts and subjects/relics.json applied
cleanly; tables.ts has the doorstep's subject; tools/art/scenes.ts names a lone repaint reference. rows.ts RETIRED
lists `relic/four_dollars`, `panel/intro/four_dollars`, `panel/intro/stairs` and `office/prop/dollars`, each with the
key that replaced it. The catalog lists each among the skipped with the reason, and their files stay. Content already
names the relic `float`, so the design branch's EXTRA_RELICS is not needed. `catalog.gen.ts` changes four rows.
`pnpm yard art check --game four-dollars` (YARD_ART_RUNS at top-up 6's art run): PASS, 342 keys, none without a
picture. The code drawings of the bills, the stairs and the bills' prop are gone. The new keys keep a code drawing,
like every other hub key, which shows only when the art is not on disk.

**What changed on screen.** The comparison uses the trunk's own last frames (bd066bf3: 350 frames, 701 pictures),
mapped to this content (the relic id and the content hash). Both builds drew them with top-up 6's finals, and the two
sets were compared pixel by pixel. A pixel counts as changed when a channel moves more than 8. Results: 449 pictures
are the same, 89 differ by under 0.01% (a few pixels of the loop's own drawing), and 163 changed. Each changed
picture shows the old hook or a new picture:

| Pictures | Why |
|---|---|
| 100 | The run bar's emblem of The Float (its new painting) |
| 25 | The office, the rest beat and the case file: the blotter prop (Act 1 repainted, Act 2 newly shown). In Act 1 the window's pixels also move by up to 28 of 255, which is not visible. |
| 14 | A hand holding Size Him Up (its name) |
| 10 | The cold open: the freeze line (Night Court's desk sergeant), the black line, panel 4 (the stairs, now the stove), Act 1's call on the card |
| 6 | The lost Over screen: the emblem, AGAIN, FROM THE TOP |
| 4 | The won Over screen's deck: Size Him Up+ |
| 1 | The boss relic offer: The Float's picture and name |
| 1 | The Fence: Size Him Up for sale |
| 1 | Night Court's turn 1: the freeze line in its bubble |
| 1 | A fight where the in-play rail names one Habit fewer ("+1 MORE"). The rail holds the fight screen to 30 words at rest, and Size Him Up is three words where Mark was one. Two takes on each build agree. |

On those states this build's frames pass has 0 failures. The intro's panel 2 (the desk) is not among the trunk's frames.
`set-words.spec` and `her-mark.spec` photograph it, and it was checked by eye at 1024x768.

## Checks, at the head

| Check | Result |
|---|---|
| `pnpm game` (4 workers) | Green: 35 steps, 3526 fast tests. Not measured inside its 90 s budget: the longest step runs in its own 73.9 s (the fast tests), but the wall clock was 208 s at load 16 and 662 s at load 21, because the steps waited for slots while other sessions' labs and sims held all 8. The first run, at load 10, took 90.8 s and failed only on the text digest, which was not yet recorded. |
| Ban test (content-noir `vocab-text.test.ts`) | Passes here. On the trunk's head it fails 4 cases and names 21 strings (10 content, 9 client, the play page, index.html) |
| `pnpm game:soak`'s trace gate | Re-recorded once for each tuning, below |
| `pnpm game:frames` | Default: 4402 s on 2 workers, 313 frames (the opening's panel1 is new), every needed item covered. Extra loose: 8512 s, 5 rounds (Drunk 10 first in round 5, as at the trunk), 306 frames, 516 of 524 items, 0 needed missing |
| `pnpm sim:text-digest --sample` | Recorded. Greedy regular 1063010 changes play and text, greedy hard 1063052 changes text only, the encounter is unchanged |
| Wiki | `pnpm wiki:build`: every check ok, 360 pages, no old-hook string in any page. The coverage baseline is unchanged (167 of 185; no rule or example moved). |
| `pnpm gfx` (port 4871, top-up 6's final/B) | Red on frames only. Typecheck, unit tests, build, facts (351 frames at 5 sizes, 1755 pages, 0 mismatches, 6 of 6 plants) and drawn (20) pass. The frames pass fails 7 of 702 pictures, below. |
| `pnpm gfx:input` (port 4871, one worker) | Red. The resize sweep fails one screen (scry), and the input project fails 1 of 220 (peek.spec.ts:543), below |
| `pnpm yard check --stage T2 --game four-dollars` | 13 checks. These fail as BUILD.md section 7 lists them: cast-wants (the bible's Joe Mercer), optional-step-pays (4 on content), refrains (3), seams (8). The rest pass. |
| `story.no-text-says-no-effect`, `story.one-face-one-person` | Fail as section 7 lists them: band.ts's "The case never needs it."; 7 faces (Haller, Kowalczyk and Hatch on the regulars, Benny, the shift boss, the night foreman, Dot's two looks) |
| `pnpm yard ledger check` | exit 0 |
| Art | `games/four-dollars/art` tests 73 (3 new); `tools/art` 46; `art check` PASS |
| Client unit tests | 83 files, 585 tests |

**The trace.** Every item moves by the content hash. Play moves only where the relic's id breaks a tie (measured).

- Loose: 96 of 101 keep their play. 5 change:
  - run expert regular 1063003: won act 3 day 12, 856 actions, now lost act 2 day 11, 278
  - run expert regular 1063010: lost act 3 day 12, 630, now won act 3 day 12, 827
  - run newcomer regular 1063003: lost act 2 day 12, 388, now lost act 3 day 1, 398
  - run greedy regular 1063010: lost act 3 day 8, 418, now lost act 3 day 12, 650
  - bench expert-build 1063003: lost 32, now 106
- Extra loose: 91 keep their play. 10 change:
  - expert regular 1063003: won, now lost act 3 day 1
  - expert regular 1063010: lost, now won
  - mid regular 1063003: won, now lost act 3 day 1
  - mid regular 1063010: lost, now won
  - newcomer regular 1063003: day 10, now day 12
  - newcomer regular 1063010: 672 actions, now 776
  - careless regular 1063003: 515 actions, now 545
  - greedy regular 1063003: lost act 3 day 12, now lost act 3 day 1
  - greedy regular 1063010: 415 actions, now 540
  - bench expert-build 1063003: lost 59, now 73

The run that reworks sim's players re-records the trace too. Its merge takes these records and moves them again.

**Why gfx and gfx:input are red.** The relic's id moved the bots' play, so 96 of the trunk's 312 frame ids changed. Every
failure is a trunk defect on a state the moved frames reach. In each case, the trunk head's build fails the same
pictures on the same states, and this build passes on the trunk's own states:

- gfx frames: a pour chip over the bouncer's face (expert regular 1056003/268, four pictures); two fighters' chips
  touching (greedy hard 1056836/274); Augie over the trapped sandhog (1056003/164); the Landlord's arrival chip over a
  Guest from Below (1056003/485). `gfx/known.ts` holds each class at the trunk's frame ids (its lines 87, 131 and 295,
  243, 344), and four of its findings are now "not seen in any frame". known.ts is on `harness/check-files.txt`.
- gfx:input: the scry screen opens the first frame with `choice:scryPlace`. That frame is now the Dead Cart's (expert
  regular 1056087/549) where it was the Deacon's Furnace's. On a resize its intent labels jump 58 to 82 px, the same px
  on both builds. Study's scroll after the first upgrade is 10 px off on both builds.

## Plants

Each plant was removed after its check ran.

| Plant | Check | Caught |
|---|---|---|
| "Four dollars on the blotter." in Act 3's caption (content) | ban test, "is in no string of the content" | yes, noirStory.acts[2].caption. Run in a byte-for-byte copy of de65ce58 while the extra-loose frames recorded here |
| "AGAIN, FROM THE FOUR DOLLARS" on the lost Over button (client) | ban test, "is in none of the client's words" | yes, Over.tsx:244 |
| "... where Ida pays you four dollars." in the glossary page's lede (wiki) | ban test, "is in none of the wiki's words" | yes, pages.ts:161 |
| The carbon hand at 200 px in windows up to 1100 px wide (hand.css) | set-words.spec | yes, at 1024 only: "panel/intro/desk at 1024: "IDA PRUITT," ... inside its blank", after 1440 and 1280 pass |
| A save from the trunk's head with the old relic id: loaded by old-build-save.test.ts (new: no test loaded a real old save), and the migration broken (a stored `true` read as this intro, 2) | old-build-save.test.ts | yes, 2 of 3 fail: the profile, and the opening plays black alone where the four panels belong |

## What is open

- **The word counter has no kind for words on a picture.** The client builder added a `picture` kind to
  `client/src/shared/hooks/words.ts`, which is on `harness/check-files.txt`, so the integrator took it out. The set
  words count as a card's rules text does: apart from the screen's count, as STORY counts a cutscene. A harness stage
  can add the kind: one more WordKind, `picture`, in words.ts's type and in countWords' map, and SetWords tagged
  `data-words="picture"` again.
- **gfx/known.ts's frame ids** (above) need a harness stage, unless the fight screen's four defects are fixed first.
- **The bots' tie-break on a relic's key** makes play depend on an id. The sim players' run owns that code.
- Section 7's story findings stay with their units (R1, K1, K2, C1p, C4, C6, C8, C10, C12; R7 with K6).
- The folder production mounts was `final/B-frozen-acts`, frozen before top-up 6. After the look (finding 1) the mount,
  `make seed-yard-art` and deploy.sh name `B-frozen-story3` (752fe1fa); the host is seeded at the deploy, the owner's
  stop. The look's other fixes, what is left and the lines for the maintainer: `her-mark-1.fix.notes.md`.
- Seen in the base by the client builder, not this story's: e2e/run-screens.spec.ts:24 expects a lost Over view with no
  `ending` field; Tip.tsx's development check throws on a cold open's card with a key step ("key A symbol this step
  takes.").
