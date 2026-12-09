# Her Mark, stage 4, wave a: the split

Run: 2026-12-09, branch `yard-story`, at the trunk's b1635c50. This note splits the first wave of stage 4 (story-v3
`BUILD.md` section 5; story-v2 `BUILD.md` section 6, steps 1 and 2) into three parts for builders who work side by
side in this one worktree. It writes no game code. Paths are relative to `yard/` unless they start with `docs/`.

## The branch

`git fetch`, then `git merge --ff-only origin/yard-trunk`: a fast-forward from b1301c7d to b1635c50 (409 commits, the
one tuning's merge the last). No conflict, nothing to resolve. `pnpm-lock.yaml` did not move (`package.json` gained the
`pilot`, `shelf:build` and `runlog:bundle` scripts and one typecheck target), so no `pnpm install`. Pushed:
`origin/yard-story` is b1635c50.

## The wave

Seven units of the documents and one defect before them:

| Unit | What | Part |
|---|---|---|
| D | The Act 3 stall (the task's defect), fixed at its cause, reported first | pays |
| R3 with K3 | Study and Rest in the office, every act | office |
| R8 | A day's office passage | office |
| R7 with K6 | Every optional step pays; the hot tip; the optional step's words | pays |
| R1 | The seam between acts | seam |
| K1 | The cutscene player | seam |
| K2 | The flow between acts | seam |
| C11 | The story layer: the calls, the seams' panels, the day passages | seam (the content: `acts.ts`, a person, a flag); office (the story text) |

Stage 1 built C11's black line, intro, Act 1's call, Room 9, the relic, the prop's tooltips and the ending's court and
doorstep (`her-mark-1.md`). They stay. The ending's other rows (`panel.end.windows`, the ledger's "Nobody found
Ashworth...") wait for the Act 3 wave: the task keeps the ending as stage 1 left it, and those lines need Ashworth as
the last boss (C10).

---

## 0. How three parts share one worktree

1. **Own paths only.** A part edits and commits only the paths section 5 gives it. Stage with `git add <path>...`, check
   `git diff --cached --name-only` before each commit, then push. Never `git add -A`, `git commit -a`, `git stash`,
   `reset`, `clean` or `rebase`. If `.git/index.lock` is held, another builder is committing: wait and retry.
2. **A file you do not own.** Write the ask under `## Asks` in your own notes file, naming the owner, with the exact
   words or code where you can. Each owner reads the other two notes files before each of its commits, does the ask in
   its next commit and writes `done <sha>` against it in its own notes. Never edit another part's file, even to fix a
   compile error.
3. **Tests see the whole tree**, other parts' unfinished edits included. A step that fails only in another part's
   paths is noted for that part and run again later, not fixed.
4. **The machine.** `pnpm game --workers 2`; every sim, the trace, the text digest and `pnpm game:frames` with
   `--workers 2`. One browser at a time across all three parts: before `pnpm gfx`, `pnpm gfx:input`, a Playwright spec
   or a served build, run `mkdir -p loops/.cache && mkdir loops/.cache/her-mark-4a.browser.lock` from `yard/` (the
   second `mkdir` fails while another part holds the lock: wait and retry) and `rmdir` it once the browser and its
   server are closed. `pnpm game:frames` takes
   `loops/.cache/her-mark-4a.frames.lock` the same way (`loops/.cache/` is ignored by git). Start or stop no server on
   ports 4832 to 4850. A timeout under load is run again alone before it is called a failure.
5. **The records** are pays' alone: the trace (`packages/sim/test/trace/digest.txt`, `node packages/sim/bin/trace.ts
   --write --workers 2`) and the text digest's sample (`packages/sim/test/text/digest.txt`, `node
   packages/sim/bin/text-digest.ts --sample --out packages/sim/test/text/digest.txt --workers 2`). Every change to
   `game.content` moves both: each trace line carries the content hash, and the text digest hashes the narration and
   the text screens. A part whose commit changes `game.content` asks pays to record; its unit is done at the head where
   the record lands and `pnpm game` is green. The story layer (`content-noir/src/story/**`, `city/**`, `telling.ts`)
   is outside `game.content` and moves neither (the text digest hashes `protocol`'s `narrate` and
   `renderObservation`, which do not import the story).
6. **The rules' text** is pays' alone: `docs/yard/noir/bible/01-mechanics.md`, `packages/content-noir/src/wiki/rules.ts`,
   `packages/wiki/data/*.json`, the manual. The wiki's check holds the content's rule text to the bible's word for word
   and every number on a page to the game's data. Seam's rule texts are written into pays' task, to land when seam
   asks.
7. **Words.** Every string a player reads is the story's, word for word, counted against its budget. An owner's detail
   keeps its dated comment in code, never in player text. Words on a picture are set in code in a measured box, never
   painted. A picture the art folder lacks is a stand-in drawn in code and listed with its key for the art run; generate
   no image. Every real defect gets a regression test. No new card, relic or enemy. No number moves for a story unit: a
   number the story needs moved is listed for the tuning wave with its reason. One tuning: never bring back a second
   tuning's chooser.
8. **Hands off:** `yard/harness` and every file on `harness/check-files.txt` (among them
   `packages/client/src/shared/hooks/words.ts`, `packages/client/gfx/known.ts`, `packages/lint/src/story/**`,
   `loops/client.ts`, `loops/facts.ts`), the anchor (`packages/content-anchor`, `games/anchor`), `games/delve`,
   `games/stub`, `packages/shell`, `runs/`, `packages/players`, the art tables and pictures, `notes/` but your own notes
   file, `playtests/`, and the census's records (story-v3 `census.md` section 4).
9. **Notes:** `notes/her-mark-4a.<part>.notes.md`. Continue from it if it exists.
10. **Tests** belong with the source they test, as section 5 lists them; a new test file is its maker's.

---

## 1. D: the Act 3 stall (before the story units)

**What is known.** In Ashworth's Mirrors (an elite) and the Spur (a form of the last boss), a Guest from Below arrives
again at full HP about as fast as one falls. Rule 182 (`packages/core/src/engine/waves.ts`, `checkCleared`, lines
124-142): an elite or boss case is never passed, and whenever its room is cleared with no wave left to come, its last
wave comes in again, with no bound. The expert does not fill a step whose filling turns the room against it (the Spur's
*Smash the black lamp* swaps the Landlord's Grit for a 7-damage hit; Ashworth's Mirrors' *What the glass shows*), so it
spends nothing and kills the returning Guests for ever (`notes/trunk.notes.md`, "The trace, re-recorded for both
tunings"). `packages/sim/src/frames.ts`' `FIGHT_TURN_CAP` (60) works around it in the frames scan.

**Seeds** (`notes/one-tuning-check.md`, defect 4 and open 3): greedy on Regular capped 3 runs of 100 on the one tuning
(turns 5,000 to 19,000; 4 of 100 on extra loose); the expert on dev 1000157, Hard, ran four hours (Ashworth's
Mirrors, Guests at 26 of 26 on turn 59); the trace item `run expert regular 1063010` (Ashworth's Mirrors, turn 226 and
on, at 66 HP) runs toward the 20,000-action cap, so the trace holds 100 of its 101 items. Repro: `node
notes/one-tuning-check-lab/run-watch.ts <yard> expert 1063010 regular 3000`.

**The coverage stalemate** (`pnpm sim:coverage`, greedy, `a_truck_off_pier_nine_act3`, seed 7001603): that case has
no enemies and no waves (`content-noir/src/act3/street.ts`, `TRUCK_3`), so `checkCleared` returns at once (lint 19:
its Scene is the pressure). At the cap the cab door holds 3 of 4 boot or key, Low Blow is in hand with `endTurn:3`
(spend it) legal, and the policy ends its turn, turn 569. Decide whether it is the same family (a fight a player can
prolong for ever) or the player alone. If it is the player, list it for the players unit and leave it:
`packages/players` is not this wave's.

**Files.** `packages/core/src/engine/waves.ts` (and `mechanic.ts` or `engine/encounter.ts` if the cause is there); a new
regression test under `packages/core/test/engine/`; if the encounter is the fix, `content-noir/src/act3/cases.ts`
(Ashworth's Mirrors), `act3/spine.ts` (the Spur), `act3/street.ts` (the truck); rule 182's text if the rule changes; the
records.

**Bounds.** The fight must end for any player. A player who was already winning it wins it the same: every trace item
that did not stall keeps its result, act, day and action count. No enemy's numbers move (the owner: enemies
unchanged). If only a number can fix it, stop and list it for the maintainer with the evidence.

**Check.** The regression test fails at b1635c50 and passes after. The three stalled seeds end under the cap (say each
one's turns). `pnpm sim:coverage 300 30 20` or larger: no stalemate, or the truck's listed as the player's. The trace
recorded with all 101 items, the header's "100 of the 101" line gone; compare each line's play with the record at
b1635c50 and say why each moved. `pnpm game:soak`'s trace gate passes. `pnpm game` green.

**What another unit reads.** Nothing.

---

## 2. The units

### R3 with K3: Study and Rest in the office, every act (office)

**Files now.**

- `content-noir/src/city/harrow.ts:76-92`: Act 2 `rest: "morgue"`, `study: "library"`; Act 3 `rest: "morgue"`, `study:
  "athenaeum"`. Both become `rest: "cot"`, `study: "desk"`. `dayOffBuilding` (`:229`) then returns `"office"` in every
  act, and `telling.ts`' `placeOf` and the client's `dayOffPlace` follow.
- `content-noir/src/story/act2.ts:212-224` and `act3.ts:194-211` (`act2DaysOff`, `act3DaysOff`): the Rest and Study
  lines become STORY v3 10.1's, speaker `"augie"`, `knows: []`, no `hands`, no `lineWhen`; the Fence lines as built.
  - Act 2 Rest: "Rain on the glass all night. Doc came up at six and sewed what he could."
  - Act 2 Study: "Dot brought the colliery's safety reports. We read them under the lamp till two."
  - Act 3 Rest: "The lamp outside burned till dawn. I slept with the blind down."
  - Act 3 Study: "Dot and the Trust's ledgers, and the lamp until two."
- `client/src/run/Study.tsx:30`: `STUDY_ROOM` is `"duty/study"` in every act. `run/Rest.tsx`: reads `noirCity`; check
  Acts 2 and 3 show the office and no Doc bust. `run/hub/District.tsx` (`KEEPER`: Doc stays the morgue's keeper;
  `BuildingStation`'s day offs) and `run/hub/CityMap.tsx`: no day-off sign at the morgue, the library or the Athenaeum.
  `run/hub/dayoff.tsx`, `places.ts` as needed.
- `client/src/run/hub/Office.tsx:294-295` already draws the cot and the lamp wherever the city says `"cot"` and
  `"desk"`; `client/e2e/drive.ts` `openDayOff` already finds them in the office. Neither is expected to change (both are
  seam's: ask if they must).
- `docs/yard/noir/bible/hub/office-and-city.md` §1.1, §1.5, §2, §5, §5.1, §10.2, §12.3, §14; `bible/02-story.md` §7
  (Doc as "the Rest screen").

**What another unit reads.** `noirCity.acts[a].rest === "cot"` and `.study === "desk"` for every act: K2's day-1 office
draws the cot and the lamp, shut.

**Check.** `content-noir/test/city.test.ts`: every act's Rest and Study are the office's, and the Fence is in the city.
`client/gfx/input/hub.spec.ts`: the cot and the lamp open Rest and Study in every act. Frames: `screen:study` and
`screen:rest` in Acts 1, 2 and 3; the Act 2 and 3 office with the cot and the lamp; the map with no day-off sign at the
morgue, the library or the Athenaeum (the targets are seam's file: ask). `pnpm gfx` and `pnpm gfx:input`.

**Rulings.** R3 calls the lines C6's and C9's; R3 writes all four now, because R3 moves the rooms and the old lines
name the morgue, the library and the reading room. Act 2's Study says "colliery" before C2 renames Act 2's setting;
accepted, as the order puts R3 first. Act 3's Study `lineWhen` on *rent_roll_read* goes. Doc's hand-on ("Doc had a toe
tag with news on it.") goes with his scene; the leads he handed on arrive by their channels.

### R8: a day's office passage (office)

**Files now.** `content-noir/src/story/types.ts:84-94` (`ActStory`: no `days`); `story/tell.ts` (`tell` has no day);
`story/joins.ts` (`everyJoin`); `telling.ts` (`toldOf`, `toldFromState`; `arrivalsOnly` at `:55-58` keeps only office
passages with leads); `story/act1.ts`, `act2.ts`, `act3.ts`; `test/story.test.ts`, `test/story-joins.print.ts`;
`docs/yard/noir/bible/hub/office-and-city.md` §11.

**What it does.** A day may bring one office passage on a channel, said once, on its day, in its channel's place. Every
passage this story writes carries its own lead-in, so no joint is printed before it (v3's R8 row).

**This wave's passages** (the content's narrated lines keep single quotes for speech inside a line, as stage 1 ruled):

- Act 1, day 9, `chalk` (C11): "Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her."
- Act 2, day 7, `phone` (R8's v3 row): "The telephone. A voice that gave no name: 'The Hill remembers its witnesses, Mr. Sloane.'"
- Act 3, day 9, `cobbler` (C11): "Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up."

Act 2's day 5 (Doc's toe tag) is C6's and day 10 (the handbill for the Last Rally) is C4's: not this wave. The
handbill announces a case R2 and C4 build.

**What another unit reads.** See section 3, "Office". `toldOf` and `toldFromState` keep their signatures.

**Check.** `story.test.ts`: each passage 45 words or fewer; its channel has a joint in its act; it plays on its day only
and once (on the step that turns to its day, and from a save of that day; not the day after); no joint is printed
before it (its printed lines equal its words). The joins print it.

**Rulings.** `tell` gains the day. A day passage on a day with no scene must survive `arrivalsOnly`'s filter.

### R7 with K6: every optional step pays, the hot tip, the optional step's words (pays)

**Files now.**

- The op: `packages/core/src/ops.ts` (`Op`, `OPS_ALLOWED_IN.caseEffect` at `:291`), a new `ops/tip.ts` on the
  `OpModule` pattern (`ops/setFlag.ts`), `ops/index.ts` (`coreOps`), `core/src/parts.ts` (`PartView`, the switch at
  `:180-205`), `core/src/run/leads.ts` (`eliteDays`, `actElites`, `newLeadArrives`, `addFollowUps`, `leadsGoCold`),
  `core/src/state.ts` and `run/save.ts` if the run keeps a pending tip (raise the save schema), `core/src/text/**`.
- The content: `content-noir/src/act2/cases.ts:107` (Rosa Hears Things, `optional: null`) gains *Rosa's tip*, 1 of
  lips, `reward: [{ op: "tip" }]`; `act3/cases.ts:96` (Stop Press, `optional: null`) gains *The night wire*, 1 of book,
  `reward: [{ op: "tip" }]`. Both cases exist, so the tip has callers in play this wave.
- The lint: `content-noir/test/lints.test.ts` (with `encounter-lints.ts`): `optionalPays`.
- The ban: `content-noir/test/vocab-text.test.ts`.
- The client's words: `client/src/encounter/band.ts:242` (the tooltip ends "The case never needs it."), `:83-95`
  (`partLine`), `:100-110` (`rewardMarks`); `client/src/shared/theme/symbols.ts:406` (the clue glyph: "The story
  remembers this."), `:627` (`partSymbol`, a switch with no default); `client/src/encounter/chips.ts:153` (a switch on
  `PartView`); `client/src/run/hub/Margin.tsx:48` ("Optional. Fill it for a bonus." stays); `client/src/run/LeadCard.tsx`
  if the tip's card needs a mark.
- The wiki's words: `packages/wiki/src/game.ts:95` ("Sets a flag: the story remembers this.") and `:109` (a switch on
  `PartView`), `wiki/src/site/pages.ts:493` (the optional step's section), `wiki/src/cases.ts`, `intents.ts`,
  `model.ts`, `site/faces.ts` (they read ops and parts), `content-noir/src/wiki/glossary.ts:64` (the optional step's
  entry). "Nothing in the game reads it yet." is already gone from `pages.ts`.
- `packages/protocol/src/text.ts` (the text game's words for a part).
- The rule: rule 41's text (`content-noir/src/wiki/rules.ts:64`, the bible) and the tip's new rule.

**What it does.** Rule 41: "An **optional step** sits beside the case, never has to be filled, pays something small
when it fills, and disappears when the encounter ends." The tip's rule: "**A hot tip:** the act's next elite lead that
has not arrived, other than Hard's first, joins the board the next day as a follow-up and goes cold at the end of that
day, and does not arrive again on its own day; with no such elite left, the tip pays 15 gold instead." The tooltip
reads "‹name› · optional" over "‹goal› If it fills: ‹pay›." (the built layout, the last sentence gone). The clue
glyph's tooltip is the flag's casebook meaning (`partLine`'s "In the casebook: ‹meaning›"). A new tip glyph, a lead
card with a clock, drawn in code, reads "A hot tip: an elite lead tomorrow, for one day."; a tip with no elite left
draws the coin and "+15". The wiki's flag page gives the meaning and no more.

**What another unit reads.** See section 3, "Pays". The tip's lead arrives in the reward step that ends the day, by the
existing `leadArrived` event, so the story tells its elite's `arrives` passage.

**Check.**

- `optionalPays`: every optional step's reward holds gold, a heal, a card grant or a tip, except a named list of the
  three that pay nothing and their units: *Page nine* (C8), *The lamp on the floor* (C4), *Talk Dot down* (C10, which
  retires it). A test fails when a listed step pays or no longer exists, so the list only shrinks. The lint fails on a
  copy of an optional step that only sets a flag.
- `core/test/run/tip.test.ts`: the elite arrives the next day and goes cold at its end; it does not come again on its
  rolled day; it is never Hard's first elite; with none left it pays 15 gold; a full board does not push it.
- The ban in `vocab-text.test.ts`: no player-facing string in content, client or wiki says "never needs", "remembers
  this", "reads it yet" or "no effect", in any case. It fails at b1635c50 (band.ts, symbols.ts, wiki game.ts) and passes
  after.
- `pnpm yard check --check story.no-text-says-no-effect --game four-dollars` passes (a gate; section 7 of v3's BUILD).
- Frames: the band with an optional paying each kind (gold, a heal, a card, a tip, and a flag beside a pay); the board
  on the day a tip's lead arrives, its pin marked for today only.
- The trace re-recorded; say which items moved and why. Say how often the trace's runs fill *Rosa's tip* and *The night
  wire* and follow the tipped elite (the repo's fire gate; tuning question 12). If no player fills them, list it for the
  players unit with the evidence.
- `pnpm game` green; `pnpm gfx`, `pnpm gfx:input`.

**Rulings.** The ban leaves out "does nothing": rules 45, 57, 70 and 165, Hesitate's glossary line, the Spent keyword
and Hesitate's intent line say it truly, and v3's rule 192 (traits) will say it too. The tooltip keeps its built layout
rather than v2's "‹name› · optional — ‹goal›" with a dash, since only the banned sentence was the fault.

### R1: the seam between acts (seam)

**Files now.**

- `packages/core/src/content.ts:484-515` (`ActDef`: `card?: { line }`, `ending?`), `:517-525` (`EndingSays`,
  `EndingSlot`).
- `packages/core/src/events.ts:141` (`actStarted` with `line`), `:150` (`EndingPanel`). There is no `actEnded`.
- `packages/core/src/run/rewards.ts:201-259` (`closeCase`: the boss's heal at `:249-250`, inside `bossWithExtras` and
  gated by `healsOnClose`, so The Float stops it), `:291-315` (`winRun`, `endingPanels`, `endingLines`).
- `packages/core/src/run/days.ts:71-94` (`endDay`: the act changes and `actStarted` at `:83`).
- `packages/core/src/run/difficulty.ts:97-100` (`healAfterBoss`; `bossHealMissing` regular 10000, hard 9000 in
  `content-noir/src/economy.ts:20`).
- `packages/core/src/observe.ts:1126` reads `endingPanels` for the won Over view: keep `endingPanels`, as `panelsOf` over
  the last act's ending, and leave `observe.ts` alone.
- `packages/protocol/src/narrate.ts:456-459` (the act card's line in the text game).
- `content-noir/src/acts.ts` (Act 2's `card` at `:46`, Act 3's at `:59`; Act 2's name "Dry Work").
- Readers of `actStarted` that change with it (all seam's): `client/src/shared/app/store.ts:870-871`,
  `shared/hooks/cue-rows.ts:94` (a map over every event kind), `shared/timeline/durations.ts:42`, `shared/timeline/cue.ts`,
  `audio/cues.ts:66`, `encounter/cues.ts:88`, `run/cues.ts:55`, `stage/cues.ts:73`; `run/ActCard.tsx`; `run/hub/Prologue.tsx`
  (Act 1's card reads `act1.card?.line`). `sim/src/frames.ts:121` and both `telling.ts` files read only `.act`.
- Tests that move with it: `content-noir/test/acts-2-3.test.ts:42-43`, `verify-4a/run.test.ts:82-83`,
  `verify-4a/relics.test.ts:234-242` ("The Float: closing a boss case heals nothing either, neither the 5 nor rule
  101's missing HP"), `content.test.ts:132` (the ending's conditions; add the closings' and openings'),
  `protocol/test/hand-run.test.ts:54`, `core/test/run/rewards.test.ts`, `difficulty.test.ts`, `calendar.test.ts`,
  `sim/test/harness-books.test.ts:146`.
- `docs/yard/noir/bible/acts/run-whole.md` R8 and §3.4.

**What it does.** Section 3, "Seam". Between two acts, in one step: the boss case's rewards (rule 101), the closing
cutscene, the heal between acts (all missing HP on Regular, 90% on Hard, rounded down: the economy's numbers), the next
act's card, its opening cutscene, its office. The heal is not a heal on closing a case, so The Float does not stop it.
The boss case's close no longer heals.

**Rule texts** (pays writes them when seam asks; the numbers are the next free ones in landing order, section 4 item 5):

- 101: "After the Act 1 and Act 2 bosses you also choose 1 of 3 boss relics and choose your card from 3 rares, and then you heal between the acts (rule 186)."
- 107: "Day 1 is the act's cold open, a fixed case (in Act 1, one of three, rule 150), which in Acts 2 and 3 you follow from the office; and day 12 is the act's boss."
- 133: "On Hard, you heal 3 HP after a case and 90% of your missing HP between acts, rounded down."
- 186: "**(order)** Between two acts, in this order: the boss case's rewards (rule 101); the closing cutscene of the act that ended; the heal between acts, of all your missing HP (90% on Hard), rounded down; the next act's card; its opening cutscene; and its office, where day 1's cold open is the one thing to follow. The heal between acts is not a heal on closing a case, so a relic that stops those does not stop it."

**Check.**

- `core/test/run/seam.test.ts` (new): closing Act 1's boss while holding The Float heals between acts (the regression
  for V32 against the new heal); `actEnded` and `actStarted` carry panels chosen by flags (a fixture's flag: `walt_home`
  does not exist yet); the heal is all missing HP on Regular and 90% on Hard; the events come in section 3's order; Act
  3's boss still wins at once with no seam.
- `content-noir/test/seams.test.ts` (new): every act but the last has a closing, every act but the first an opening;
  each panel's line 12 words or fewer; the totals, speaker labels not counted: Act 1's closing 45; Act 2's opening 39
  with its card's 4 words; Act 2's closing 33; Act 3's opening 43 with its card's 5. The client's catalog test (K1)
  holds every content panel to a catalog row.
- The trace: play (result, act, day, actions) moves only on runs that held The Float at an Act 1 or 2 boss; explain any
  other.
- `pnpm game` green.

### K1: the cutscene player (seam)

**Files now.** `client/src/run/hub/Prologue.tsx` (the player to build from: panel, line under it, a press, Esc); new
`client/src/run/Seam.tsx`; `client/src/shared/app/store.ts`; the notebook is `run/hub/Office.tsx`'s case file (`file`,
`screen:file`); `client/src/shared/assets/catalog.ts:62` (`PANELS`: no seam panel) and `catalog.gen.ts` (`pnpm
client:art`); `run/set-words.ts:51-84` (`SET_WORDS` holds `panel/intro/desk`, `panel/intro/stove` and `panel/a1.pages`'
witness column, not `panel/a3.carbon`) and `run/SetWords.tsx`; `run/Over.tsx:39-55` (`LedgerType`: the ledger's
masthead and headline set in code, the headline fixed to MAYOR HALE DEAD AT 71 for the ending);
`shared/hooks/checks.ts:883-889` and `shared/facts.ts:700-709` (the screens over the stage and their word targets);
`shared/hooks/test-hooks.ts`; `loops/frames.ts:281-305` (`placeFrames`) and `loops/README.md`'s tag table;
`client/gfx/input/set-words.spec.ts`, `run-screens.spec.ts`. All fifteen seam paintings are in `final/B` and
`final/B-frozen-story3` (top-up 4 and A8): no stand-in is needed.

**What it does.** Plays a list of panels: each painting full width, one or two lines under it in the close's type, a
speaker label for a spoken line, about 3 seconds a panel or a press, any key or click to advance, Esc to the end of the
cutscene. No timer shows. Words a painting holds are set by the client in measured boxes: `panel.a1.pages`' witness
column (built), `panel.a3.carbon`'s band (IDA PRUITT, HER X MARK · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST ·
WITNESS A. SLOANE, FOURTH PCT., measured on the kept painting), and the ledger's headline in Act 2's closing (MAYOR LOST
IN MINE FLOOD · GORSKI ELECTED). The notebook lists every cutscene the run has seen and plays it again on a press.

**Frames.** `screen:cutscene` with `cutscene:<1-closing|2-opening|2-closing|3-opening>` and `panel:<n>`, at the default
width and at 1024: 4 + 3 + 3 + 4 = 14 a width; the notebook's Scenes list with two seen.

**Check.** A new `client/gfx/input/cutscene.spec.ts`: every line fits under its panel at 1024 in two lines or fewer;
each line holds rule-of-contrast against its band; a press advances, Esc ends, the notebook replays.
`set-words.spec.ts` on `panel.a1.pages` and `panel.a3.carbon` at 1024 and 1440: every word inside its paper's blank, none
over its box, "A. Sloane" read on the pages by eye. `pnpm gfx`, `pnpm gfx:input`.

**Rulings.** Esc ends the cutscene (v3 STORY 7, "Esc to the end"; v2 said the last panel). `words.ts` is guarded and
has no cutscene kind: a panel is counted under `prologue`'s 14 (a 12-word line and a two-word name). Words set on a
picture, the ledger's masthead and headline among them, count apart from the screen, as `SetWords`' do now. Act 2's
ledger sets the masthead and STORY's headline only, no fold line; the ending's ledger stays as built (stage 1's, K7's
later). The checks go in a new spec: `gfx/input/seams.spec.ts` exists and tests other seams (wiki links, a new session,
END TURN's forecast). If `panel.a3.carbon` has no blank that holds the band at a readable size, list it for the art
run with its key; generate nothing. The ending keeps `Over.tsx`'s `EndingPanels` (K7 moves it later). `panel.a2.dawn_walt`
comes with C4.

### K2: the flow between acts (seam)

**Files now.** `client/src/shared/app/store.ts` (`onCue` sets `actCard` on `actStarted` at `:870`; `load` at `:548-552`
freezes any run's encounter into the prologue; `playCaseCard`); `run/ActCard.tsx` (a quoted line); `run/hub/Office.tsx`
(no office on day 1: the observation is the cold open's encounter, as v2 meant: "No core change to day 1");
`run/hub/Close.tsx` and `shared/timeline/durations.ts:199` (`beatTimings.close: 6000`, the beat before the boss's day
and the act card); `run/CaseCard.tsx:75-78` (Acts 2 and 3 show the call on day 1's case card); `shared/session/session.ts`;
`shared/ui/RunBar.tsx` (the heal beat's HP bar); `client/e2e/drive.ts` and the specs that cross an act.

**What it does.** After the boss's reward screen: the boss's close typed in full, the closing cutscene, the heal (the
HP bar fills, no words), the act card (kicker and name, no quoted line), the opening cutscene, then the next act's
office with the act's call as its first passage and day 1's cold open as its only pin. Following the pin shows the
case card and the encounter the engine has already started. A save loaded on a later act's day 1 before its first
action shows that office again. Act 1 keeps its intro and thaw.

**Frames.** `act-card:2` and `act-card:3` with no quoted line; the heal beat; `screen:office` with `day:1` in Acts 2 and
3 (one pin, the call typed); the case card after the pin.

**Check.** `gfx/input/run-screens.spec.ts`: from Act 1's boss reward to Act 2's first turn, no encounter shows before
the pin is followed; Rest, Study, the Fence and the map are shut on day 1 with the reason in their tooltip (rule 109's
"no lead followed yet", as the board words it today). `pnpm gfx`, `pnpm gfx:input`; the e2e specs that cross an act.

**Rulings.** Act 2's call stays the built one (Rosa's telephone call for Last Call) until C6 writes the colliery
whistle with Section Four as Act 2's cold open (C3).

### C11: the story layer (content: seam; story text: office)

**Seam, in `game.content`:**

- `content-noir/src/acts.ts`: Act 2's `name` "Black Water"; no `card` on any act; the seams, each slot one choice with an
  empty `when`, panels in the content's `panel.<id>` form, narration as `{ by: "augie" }`:
  - Act 1 `closing`: `panel.a1.book` "Ten years of names. Some marked for the Hill. Hers, too." / `panel.a1.pages` "A.
    Sloane, every row. Past them, marks that hurt to look at." / `panel.a1.lighter` "I'd witnessed two years of them
    and never read one." / `panel.a1.hill` "Up on the Hill, a man in gray gloves felt it burn."
  - Act 2 `opening`: `panel.a2.home` "Dot went home. Ida wouldn't have her carbon back in the house." /
    `panel.a2.office` Dot: "You know the Ragman's paper, mister. Hale's miners owe on it." / `panel.a2.pithead` "Number
    Nine killed Tom Pruitt in '21. It fell again at dawn."
  - Act 2 `closing`: `panel.a2.under` "Hale went under like a man going home. He never came up." / `panel.a2.dawn` "The
    men came up at dawn. Most of them." / `panel.ledger` "Gorski had City Hall by midnight. The Trust still had its
    paper."
  - Act 3 `opening`: `panel.a3.office` Dot: "You burned it? That was evidence. There's a whole legal system." /
    `panel.a3.carbon` Dot: "Ma's carbon. Your name under her mark. That's a case." / `panel.a3.clerk` the clerk:
    "Plaintiff's name?", then Dot: "Dorothy Pruitt. Spell it right." / `panel.a3.road` Dot: "Serve him at the League's
    ball. By the books, mister."
- `content-noir/src/act2/people.ts`: a person `clerk`, "The clerk" (a speaker only, as Ida is on the doorstep).
- `content-noir/src/act3/flags.ts:18`: *tenants_out* means "A lamp was lit on my landing."

**Office, in the story layer:** Act 3's call on the `window` channel, "The lamp outside my window lit itself at dusk.
Nobody climbed the pole." (`story/act3.ts:216`; Act 3's window joint exists); the day passages (R8); Act 3's Rest and
Study (R3). Act 3's caption and the walk's line stay as built.

**Check.** R1's `seams.test.ts`; `story.test.ts` (the call 25 words or fewer; the passages). `pnpm yard check --check
story.seams --game four-dollars`: say what it still finds (C3's Last Call and C8's Ball after a boss stay).

**Rulings.** Section 4, items 10 to 14.

---

## 3. The contract

Types and signatures a unit changes that another part reads. Write them as here; a part that needs a change to one asks
its owner.

### Seam (R1)

```ts
// packages/core/src/content.ts
export type ActDef = {
  readonly act: ActNo;
  readonly name: string;
  readonly coldOpens: NonEmpty<CaseId>;
  readonly boss: BossDef;
  readonly midpoint: LeadId;
  readonly elites: NonEmpty<LeadId>;
  readonly pool: readonly LeadId[];
  readonly street: NonEmpty<LeadId>;
  readonly calendar?: readonly { readonly from: number; readonly flag: FlagId }[];
  /** Rule 186: the act's closing cutscene, after its boss case's rewards; each slot shows its first choice whose conditions hold (rule 105). */
  readonly closing?: readonly EndingSlot[];
  /** Rule 186: the act's opening cutscene, after its card. */
  readonly opening?: readonly EndingSlot[];
  /** The anchor's act-card line (content-anchor's hash is pinned). Nothing reads it; Her Mark's acts carry none. */
  readonly card?: { readonly line: string };
  readonly ending?: readonly EndingSlot[];
};
// EndingSays, EndingSlot: unchanged.

// packages/core/src/events.ts (GameEvent gains actEnded; actStarted loses `line`)
  | { readonly e: "actEnded"; readonly act: ActNo; readonly panels: readonly EndingPanel[] }
  | { readonly e: "actStarted"; readonly act: ActNo; readonly name: string; readonly panels: readonly EndingPanel[] }
// EndingPanel: unchanged.
export type EndingPanel = { readonly panel: string; readonly lines: readonly { readonly name: string; readonly says: string; readonly narrated?: true }[] };

// packages/core/src/run/rewards.ts
/** Each slot's first choice whose conditions hold (rule 105), with its lines named as the screen names them. */
export function panelsOf(game: Game, run: RunState, slots: readonly EndingSlot[]): EndingPanel[];
/** Kept for observe.ts and the tests: panelsOf over the last act's ending. */
export function endingPanels(game: Game, run: RunState): EndingPanel[];
```

The step that answers an Act 1 or 2 boss's last reward choice logs, in order: the act's open leads going cold
(`leadGone`); `actEnded` (the act that ended, its closing chosen by the flags then); `hp` with cause `"heal"` (the heal
between acts; none when no HP is missing); `actStarted` (the next act, its name, its opening); then day 1's `day` block
and the cold open's `encounterStarted`. The client plays them in that order and holds the cold open behind the office
(K2). No new screen and no new run state: the seam lives in that one step, and a save after it is the cold open.

### Pays (R7)

```ts
// packages/core/src/ops.ts
export type TipOp = { readonly op: "tip" };
// Op gains TipOp; OPS_ALLOWED_IN.caseEffect gains "tip" (the content lint holds it to an optional step's reward).

// packages/core/src/parts.ts, PartView gains:
  /** The hot tip: the act's next elite lead tomorrow, for one day (`gold` null); or, with none left, `gold` at once. */
  | { readonly part: "tip"; readonly gold: number | null }
```

When the optional fills: with an elite lead the tip can bring, the run notes it; as the case's follow-ups join (the
reward step that ends the day), it joins the board as a follow-up whose last day is the next day, by a `leadArrived`
event, and it is offered, so its rolled day passes it by. With none, 15 gold at once (a `gold` event). No new event
kind. A new run-state field raises the save schema; an old save is refused as another build's, as now.

### Office (R3, R8)

```ts
// packages/content-noir/src/story/types.ts
export type DayPassage = { readonly channel: ChannelId; readonly words: Words };
export type ActStory = {
  readonly act: ActNo;
  readonly caption: string;
  readonly call?: { readonly channel: ChannelId; readonly words: Words };
  readonly beat: Words;
  readonly hazed: Readonly<Partial<Record<DistrictId, string>>>;
  /** A day's office passage (R8), at most 45 words, carrying its own lead-in: said once, on its day, in its channel's place. */
  readonly days?: Readonly<Partial<Record<number, DayPassage>>>;
};
// packages/content-noir/src/story/tell.ts
export function tell(story: Story, did: Did, arrivals: readonly Arrival[], flagList: readonly FlagId[], act: ActNo, day: number): Told;
// packages/content-noir/src/telling.ts: toldOf and toldFromState keep their signatures.
```

On its day the told's `office` holds the passage as `{ where: "office", speaker: <its channel>, lines: <its words>,
leads: [] }`, with no joint. No passage falls on day 1, so the client reads day 1's leadless office passage as the act's
call. `noirCity.acts[1|2|3].rest` is `"cot"` and `.study` `"desk"`; `dayOffBuilding(act, "rest" | "study")` is
`"office"`.

---

## 4. What the documents say that the code does not fit, and the rulings

1. **Paths.** The documents' paths are `yard-hub`'s and `yard-join`'s; the files are where section 2 says. The art
   tables live in `games/four-dollars/art`; the client's panel list is `PANELS` in `catalog.ts`, not generated rows.
2. **The trace cannot pass on the trunk** (D): fixed first, then 101 items.
3. **The manual has one word of room** (measured: 11,999 of the owner's 12,000; `wiki/src/build.ts:98`,
   `wiki/test/manual.test.ts:34`). Rules 41, 101, 107, 133, the seam's and the tip's add about 140 words. Ruling: pays
   makes room in the manual's own words outside the rules' texts and lists what it cut; if every rule in force cannot fit
   under 12,000 that way, stop and list it for the maintainer. No rule's text is cut.
4. **Rule 186's "(V32)"** is a test's id, not a player's word: it goes from the rule's text (bible and content alike).
5. **Rule numbers must run 1 to the last with no gap** (`wiki/test/rules.test.ts`). The documents number the seam 186
   and the tip 193, after R4's 187 to 191 and R6's 192, which are not built. Ruling: new rules take the next free number
   in the order they land (v2 BUILD section 0 allows it); "186" and "193" in this note are names; R4 and R6 renumber when
   they land, and every rule that cites one follows.
6. **The Hard heal is 90%** (`bossHealMissing.hard` 9000, the one tuning's), not the documents' 80%: rule 186 says 90%
   (the wiki's check holds a page's numbers to the data). No number moves.
7. **Rule 107's late-case clause** is R2's: this wave writes only the office clause.
8. **The anchor still writes `card: { line }`** and its hash is pinned: `ActDef.card` stays, typed and read by nothing;
   Her Mark's acts drop it; the event loses `line`.
9. **No `actEnded`, and the boss's heal is in `closeCase`** behind The Float's gate (`rewards.ts:249-250`): R1 moves it
   to `endDay`.
10. **The seams name Acts 2 and 3 as rebuilt before those acts are.** Act 2's boss is still Harlan Dunne at Sluice Gate
    Nine and Act 3's is still Hale (the Long Stair, the Spur); Act 2 is still the Crown Line dig. So Act 2's closing
    ("Hale went under...", MAYOR LOST IN MINE FLOOD) and opening (Number Nine, Hale's miners) contradict the acts as
    built, and Act 3's new call drops the built call's subpoena for Hale (Dot's "Serve him at the League's ball" reads
    either way). Ruling: build them as written, as the documents' order puts the seams before the acts; no build of this
    wave alone goes to the play copy; the story checks may report the contradiction until the Act 2 and 3 waves land.
11. **`walt_home` does not exist** (C2's flag, set by C4's *Say Nell's name*): Act 2's closing panel 2 is `panel.a2.dawn`
    alone; C4 adds the `panel.a2.dawn_walt` choice with the flag. R1's core test uses a fixture's flag.
12. **Act 2's call** is C6's (the colliery whistle, with Section Four as the cold open, C3): Act 2 keeps Rosa's call.
13. **Act 2's days 5 and 10** are C6's and C4's: not this wave.
14. **The ending's other rows** (`panel.end.windows`, the ledger's "Nobody found Ashworth...") wait for the Act 3 wave.
15. **The speaker of `panel.a3.clerk`** needs a person: `clerk`, "The clerk", a speaker only. The label reads THE CLERK
    as Dot's reads DOT PRUITT, since labels are people's names.
16. **Act 1's optional pays** landed with other numbers than STORY 10.3's: *Pocket the cufflink* pays 10 gold
    (`act1/cases.ts:238`; the story says 15) and *Copy it into the notebook* heals 3 (`:350`; the story says 5). Listed
    for the tuning wave; not changed.
17. **`optionalPays` cannot pass on the content as it stands**: *Page nine*, *The lamp on the floor* and *Talk Dot
    down* pay nothing. Ruling: the lint names them with their units and only shrinks (R7's check).
18. **The harness's story lint does not know the tip** (`packages/lint/src/story/content.ts:37-52`, `paysOf`, guarded):
    `story.optional-step-pays` (advice) will call *Rosa's tip* and *The night wire* payless. Listed for a harness stage:
    `paysOf` counts a `tip` op as a pay.
19. **R7's ban on "does nothing"**: left out (R7's rulings).
20. **The cutscene's word target**: `words.ts` is guarded; a panel counts under `prologue`'s 14 (K1's rulings).
21. **`gfx/input/seams.spec.ts` exists** for other seams: K1's checks go in `cutscene.spec.ts`.
22. **The ledger's headline is fixed in `Over.tsx`**: `LedgerType` takes its headline by cutscene.
23. **`panel.a3.carbon` has no box yet**: K1 measures it on the kept painting.
24. **R3 names Office.tsx and drive.ts**; both already follow the city's settings. Expected unchanged.
25. **The office on day 1 does not exist in the core** and should not (v2: "No core change to day 1"): K2 draws it over
    the cold open's observation.
26. **The day-off lines** (R3's rulings) and **Doc's hand-on** go.
27. **The FIGHT_TURN_CAP** in `sim/src/frames.ts` is the stall's workaround; it may stay after D.
28. **The players**: if no shipped player fills a tip, or the truck's stalemate is the policy's, list it for the players
    unit; `packages/players` is not this wave's.

### The maintainer's rulings that this wave's task carries

| Ruling | As built | Owner |
|---|---|---|
| The desk sergeant: "June Lacey's in the dock. Ragman's lawyer's on his way." | "June Lacey's on the bench. ..." (`content-noir/src/act1/spine.ts:96`; the bible's `games/four-dollars/bible/story.ts:190`; `content-noir/test/act1-b2-cases.test.ts:48`). Not built: `her-mark-1.fix.notes.md` proposed it. | pays: the three lines, the code's with a dated comment naming the maintainer's ruling; it changes `game.content`, so it rides on a pays record. If a harness story test reads the bible's line, leave the bible and list it for a harness stage |
| The card Marked Bill and the relic Marked Deck keep their names (the idioms) | The "mark" test in `vocab-text.test.ts:292-330` reads the client's, the wiki's and the play page's own strings, not card or relic names, so nothing flags them yet | pays: a written exception in that test, with this reason, so a later widening keeps them |
| The intro's count is the panels' alone | `story.test.ts:148-150` counts the panels alone | nothing to do |
| The relic's id `float` stays | built (S1) | nothing to do |

---

## 5. The parts

Three parts, side by side, no file in two. Order inside a part follows the documents.

### pays: D, then R7 with K6, and the maintainer's two rulings; keeper of the records and the rules' text

**Paths.** `packages/core/src/engine/**`, `core/src/mechanic.ts`, `core/src/ops.ts`, `core/src/ops/**`, `core/src/rules.ts`,
`core/src/parts.ts`, `core/src/observe.ts`, `core/src/state.ts`, `core/src/run/leads.ts`, `core/src/run/new-run.ts`,
`core/src/run/save.ts`, `core/src/text/**`; `core/test/engine/**`, `core/test/ops/**`, new
`core/test/run/tip.test.ts`; `content-noir/src/act2/cases.ts`, `act3/cases.ts`, `act3/spine.ts`, `act3/street.ts`,
`act3/enemies.ts` (read only: no enemy's numbers move), `content-noir/src/act1/spine.ts` (line 96 only),
`content-noir/src/wiki/**`; `content-noir/test/lints.test.ts`, `encounter-lints.ts`, `vocab-text.test.ts`,
`act1-b2-cases.test.ts`; `games/four-dollars/bible/story.ts` (line 190 only); `packages/wiki/**`; `packages/protocol/src/text.ts`; `packages/sim/src/frames.ts`,
`packages/sim/test/trace/digest.txt`, `packages/sim/test/text/digest.txt`; `client/src/encounter/band.ts`,
`encounter/chips.ts`, `shared/theme/symbols.ts`, `run/hub/Margin.tsx`, `run/LeadCard.tsx`, `client/test/encounter/**`,
`client/test/shared/symbols.test.ts`, `save-format.test.ts`, `old-saves.test.ts`, `old-saves/**` (if the save schema
rises), `client/gfx/input/band.spec.ts`, `chips.spec.ts`; `docs/yard/noir/bible/01-mechanics.md`;
`notes/her-mark-4a.pays.notes.md`. Pays imports `gainGold` from `run/rewards.ts` (seam's) without editing it.

### seam: R1, then K1 and K2, with C11's content

**Paths.** `packages/core/src/content.ts`, `core/src/events.ts`, `core/src/index.ts`, `core/src/run/rewards.ts`,
`core/src/run/days.ts`, `core/src/run/difficulty.ts`; new `core/test/run/seam.test.ts`, `core/test/run/rewards.test.ts`,
`difficulty.test.ts`, `calendar.test.ts`, `world.ts`; `packages/protocol/src/narrate.ts`, `packages/protocol/test/**`;
`content-noir/src/acts.ts`, `act2/people.ts`, `act3/flags.ts`; new `content-noir/test/seams.test.ts`, `acts-2-3.test.ts`,
`content.test.ts`, `relics-b.test.ts`, `verify-4a/**`; `packages/sim/test/harness-books.test.ts`;
`packages/client/src/**` except pays' and office's client files; `packages/client/test/**` except pays' and office's
client tests; `packages/client/e2e/**`; `packages/client/gfx/**` except
`gfx/known.ts` (guarded), `gfx/input/band.spec.ts`, `chips.spec.ts`, `hub.spec.ts`; `loops/frames.ts`,
`loops/README.md`; `docs/yard/noir/bible/acts/run-whole.md`; `notes/her-mark-4a.seam.notes.md`.

### office: R3 with K3, R8, then C11's story text

**Paths.** `content-noir/src/story/**`, `content-noir/src/telling.ts`, `content-noir/src/city/**`,
`content-noir/src/index.ts`; `content-noir/test/story.test.ts`, `story-joins.print.ts`, `city.test.ts`;
`client/src/run/Study.tsx`, `run/Rest.tsx`, `run/hub/District.tsx`, `run/hub/CityMap.tsx`, `run/hub/dayoff.tsx`,
`run/hub/places.ts`, `run/hub/city.ts`; `client/test/run/hub-city.test.ts`;
`client/gfx/input/hub.spec.ts`; `docs/yard/noir/bible/hub/office-and-city.md`, `docs/yard/noir/bible/02-story.md` (§7's
Doc line only); `notes/her-mark-4a.office.notes.md`.

### Asks known now

| From | To | Ask |
|---|---|---|
| seam | pays | After R1: rules 101, 107, 133 and the seam's rule as section 2's R1 writes them, with an example or a no-example reason for the new rule. |
| seam | pays | Record after R1 and after C11's content (one record if they land together). |
| pays | seam | A `tip` tag's target in `loops/frames.ts` and its row in `loops/README.md`, once pays adds the tag to `sim/src/frames.ts`. |
| office | seam | Frame targets in `loops/frames.ts` for `screen:study` and `screen:rest` in each act (not needed ones), and their rows in `loops/README.md`. |
| pays | office | If the tip's pin needs a mark for today only on the map or a district, the change in `CityMap.tsx` or `District.tsx`. |
| any | pays | A glyph in `symbols.ts`, a wiki page, or a record. |
| any | seam | A style in `run/style.ts` or `run/hub/style.ts`, an export in `core/src/index.ts`, a test hook. |
| any | office | An export in `content-noir/src/index.ts`. |
