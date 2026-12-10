# Words build, screens 2: the lead card (W5), the close and the receipt (W6)

The goal: the owner plays Act 1 of Her Mark in the new words, fewer of them, each said by the person in the picture
with their face beside it. This builder put the lead card, the close and the reward receipt into those words, on branch
`yard-wb-2` (cut from `yard-words-build` at 4dace6558). Working notes: `words-build.screens-2.md`.

## What a player sees now

- **A lead card** shows its picture, its title, and one short speech by whoever brought the lead, their portrait in the
  picture's corner. The card has no back. A lead a close hands on carries that close's face: the landlady's card opens
  «Here's one for nothing.», and Big Sal's carries Sal's boy with «Want a tip? Costs a dollar.». A lead the road kid
  brings by Tuesday's chalk opens «Old Tuesday sent me.», and Tuesday's own card never does. A follow-up shows its own
  bringer, or the face of the close that told it: the brakeman on the Packard. Big Sal's Back Office holds his calling
  card in the corner and has no line. Twelve leads show the card picture W13 painted for them (`lead/*`); the rest crop
  their case's place, as before.
- **The marks**: each flag a lead reads that the run has set (rule 105) is a mark in the picture's top right, its
  meaning under the pointer. The calendar's flags are red, the others are the Casebook's mark. Before this, the card's
  back said them as sentences.
- **The Casebook** lists each open lead's title and the same speech, beside the same face. Its tooltip no longer says
  the leads are there «in full».
- **The close** stands the found thing in front of the dimmed place, contained and never cropped, with each speech under
  it beside its speaker's portrait. The school has two speeches, Augie's and then Stanley's. A close may have no words:
  the Ashworth study shows its letter and the cufflink and nothing else. A lead handed on is its pin and its name under a
  thin rule, with no words. A close with no painted found thing keeps today's card.
- **The receipt** has no heading over the cards. An elite's or a boss's portrait heads it: Big Sal, the Peacoat, the
  Professor, the Ragman in Act 1; Benny, Graves and Vail in Acts 2 and 3.

## Decisions

- **Contained for every close.** Each close picture shows whole, in a box of its own shape (1672:941), as large as the
  frame holds above the speeches; the card stands under it, never over a blank. At 1024 x 768 the picture is 992 wide
  (0.59 of its pixels); at 1440 x 900 about 1280 (0.77). No close needs a focus. The box is `[data-close-picture]`, so
  W11 can set words in it by the painting's own proportions.
- **Every read flag is a mark, Act 1's day 5 too.** BUILD-WORDS lists Act 1 day 9 and Acts 2 and 3's days 5 and 9.
  Rule 105 has a lead show every flag it reads, and Act 1's leads read `word_out` (day 5) as they read
  `ragman_paying` (day 9). So on day 5 a red mark says «Word is out that you're looking for Dot. Cases have more enemies
  now.», as the back said it before.
- **A close hands a lead on with no words.** `CaseStory.hands` is now a `HandOn` ({ by?, says? }): its presence still
  says that a close can hand a lead on, which the table's cuts would otherwise have switched off. Only the landlady's and
  Sal's boy's lead-ins have words.
- **`LeadDef.text` is optional in core.** The table cuts all 62 of the first game's lead texts. The other games keep
  theirs, and their board reads the same. The text game prints a lead with no text as its title alone.
- **The map's lead card is 264 x 456** (it was 250 x 410). A lead-in and a four-line line had squeezed the picture to a
  strip.

## Fields removed, and the table

- Removed from the game: the 62 lead texts, the 9 case adds, the 52 hand-on joints and the 3 Fences' joints (the
  switch stays; the landlady's and Sal's lines moved to `hands.says`), the Act 3 chalk joint (it showed on Act 3's road
  kid cards), and the six cut tooltip lines (`LeadCard.tsx` 211:2, 213:4, 243:2, `Calendar.tsx` 41:2, 83:2,
  `Reward.tsx` 41:2). `apply.ts --check`: W5 0 and W6 0 waiting (were 67 and 65).
- Built from the table: Stanley's line (`new:school-close:stanley` became `noirStory.cases[the_school_on_cable_street]
  .answer.line[0]` by the re-key step). The Casebook's tooltip changed through an answers file
  (`docs/yard/noir/words/notes/words-build-answers-w5.json`), then `apply.ts`.
- The census reads `hands.says` and `answer.line`; `route.ts` describes the new close and receipt; `pictures.ts` names
  a words picture by its art job's asks.
- `dot_willing`: its only reader was the Ashworth House's cut line («Dot came down off the dais by herself.»). Lint 6
  lists its two writes as unread until the story build cuts Talk Dot down (STORY.md 6.3). No number moved.

## Pictures

- Named in the story, so `pnpm client:art` lists them (`catalog.ts storyArt`, which skips a key another list has):
  every bust that says a close, brings a lead or heads a receipt (23 new: `big_sal`, `ragman`, `peacoat`, `professor`,
  `fulton_kid`, `harbor_cop`, `sal_boy`, `road_kid`, `cobbler`, `neighbor`, `daly`, `kowalczyk`, `nell`, `stevedore`,
  `night_man`, `pour_man`, `pit_miner`, `foreman`, `graves`, `vail`, `yard_man`, `truck_driver`, `benny_jaw`), 67 close
  pictures in all three acts, 12 lead pictures, and `office/prop/sal_card`. All are on disk in final/B.
- **Missing: today's drawing stands in.** Act 1 closes with no found thing: Night Court cracked (its fought close is
  painted), Ninth Street, Sorkin, the Paddy Wagon, and Twelve Dollars (the plan has only the Peacoat's portrait). Act 2's
  Down Number Nine is not built yet. Acts 2 and 3's corner things (Pour Night's note, Glass Plates' receipt, the paper or
  a note on the line-less cards) are not drawn: those cards show their bringer's face or none.

## For the integrator

- **Words to set on pictures (W11).** Each blank is in `yard/notes/words-art-check-2.md`'s table, by quad.
  - `close/jungle`: `new:jungle-close:clipping`.
  - `close/sal`: `new:sal-close:ledger-head` and `:ledger-row`. Until they are set the ledger page is blank, and the
    close loses Act 1's key fact.
  - `close/study`, `close/anchor`: `new:letter-close:letter`.
  - `close/under_the_pier`: `new:pier-close:crate-stencil`, on both crates.
  - `office/prop/sal_card`: `new:office-arrival-sal:card-printed` and `:card-pencilled`. In the card's corner it stands
    about 110 px wide, too small to read; open it large under the pointer, as the office's props do.
  - Acts 2 and 3: the rest of check 2's table.
- **Overlaps with W4 (screens 1).** Both units edit these:
  - `story/tell.ts` (`canTell` reads circles; the close's scene), `story/joins.ts`, `story/channels.ts` (the chalk
    channel's `bringer`, Act 3's joint cut).
  - `Passage` (`under` became `handed`; added `answer` and `picture`), `Close.tsx` (the walk is W4's), and `store.ts`'s
    close gate (`scene.handed`).
  - A day off's picture can take `Passage.picture` and draw with no further code.
- **Overlaps with W9 and W8 (screens 3).** W9 puts the name under `LeadCard.tsx`'s `Corner`. W8 owns `CityMap.tsx`;
  this unit changed its card size only.
- **The run bar's tooltip** line (`RunBar.tsx` 164) was rewritten by `apply.ts`, in a file W10 edits.

## Looked at

In the built client with the real art (final/B), served on port 4861. A scratch player played Act 1 headless with the
expert bot, choosing leads by a list; the browser replayed its keys and photographed every lead card over the map, each
reward and each close. Runs: regular seed 1 at 1440 x 900 (a new profile: the landlady's hand-on, Big Sal, the jungle
with Tuesday's marks, the split letter, the Anchor, Twelve Dollars, the Roofs); Hard seed 3 at 1440 x 900 (the chalk
card, the Packard, No Name, the school, Big Sal handing on Ninth Street); Hard seed 3 at 1024 x 768 (the same, and the
Ashworth study); the case file at 1024 x 768 on days 7 and 9. What a newcomer would see, screen by screen:

- **The map's card.** A face looks out of the picture's corner, and the line beside it reads as that person talking:
  the landlady's «Here's one for nothing.» before Sorkin's line, the road kid's «Old Tuesday sent me.», Sal's boy's
  «Want a tip? Costs a dollar.», Mrs. Kowalczyk on the school. The Packard and Big Sal's cards are a picture and a title
  only; Big Sal's corner is his calling card, blank until W11 prints it, so it reads as an empty card. From day 5 the
  red marks sit in the picture's top right; two of them on day 9 look alike, and each says its own sentence under the
  pointer.
- **The close.** The found thing fills the screen above one line and a face: Dot's timetable with the line underlined,
  Lottie on the sill, the bedroll and Tuesday at his pillar, the ledger page (blank where Ida's row will be set), the
  crates and the drowned man, Stanley and Augie on the trolley with two speeches, the Ragman laughing with Dot by the
  cage. The study has no words at all. A lead handed on, or told, sits under the rule as a round pin and its name.
- **The receipt.** Big Sal's, the Peacoat's and the Professor's faces head it; no heading over the cards. At 1024 x
  768 the receipt is a strip with the face at its left.
- **The Casebook.** Each lead's title, then its line beside the same small face.

A new profile and a profile that has seen them once (the same run's first three days twice, saved between): the lead
cards, the closes, the receipts and the Casebook are pixel for pixel the same; the only change is the map's pencil note
(«Leads ringed in red are harder and pay a relic.», W8's), shown on the new profile only. None of these screens reads
the profile.

Fixed after looking: the handed lead's pin was an inline span, so a whole figure stood beside its name; the Casebook's
lines had no face; the map's card squeezed its picture to a strip under a lead-in; the Casebook's tooltip promised
«in full»; a follow-up (the Packard after the water tower) showed nothing on the close.

Not this unit's, seen on the way: the run bar's act name and HARD (W10), the day-off close shows the office dimmed with
no picture yet (W4), the walk home's OFFICE sign (W4), and struck-through news lines over the map (W8).

## Checks at the head

The machine was loaded (load average about 31), so every step ran on 2 workers and one browser, on port 4862. The
graphics loops' steps were run one by one with `--workers 2`, as `pnpm gfx --dry-run` and `pnpm gfx:input --dry-run`
list them, because their own commands start four pages or four Playwright workers.

- **The words.** `census.ts --check`, `census.ts sections --check`, `join.ts --check` and `apply.ts --check` pass.
  `apply.ts` writes nothing. W5 and W6 have 0 entries waiting. The words tools' tests pass (71).
- **`pnpm typecheck`**: 27 projects clean.
- **The fast gameplay tests** (`vitest run --project 'game*' --tags-filter '!sweep'`): 232 files, 4,076 tests pass.
  New: `content-noir/test/card-close.test.ts` (every lead card reached by the office and by every close that can hand
  it on, its face and one speech, the lead-ins only on their sayers' cards, the found things by way and flag, the
  school's two speeches, every Act 1 elite and boss's receipt head).
- **The frames, recorded again** (`pnpm game:frames`, 2,611 s on 2 workers), because the content hash moved. Every
  needed item has a frame.
- **The trace gate, recorded again** (`node packages/sim/bin/trace.ts --write --workers 2`, 625 s). 100 of the 101
  digests move with the content hash. With the digests set aside, the lines are equal: every item's outcome, act, day
  and action count is unchanged.
- **The text digest's sample, recorded again.** Its three behaviour lines are byte for byte the same; only the text
  hashes and lengths moved (the lead texts are gone).
- **`pnpm gfx`, step by step.**
  - The client's typecheck passes, and its unit tests pass (88 files, 643 tests).
  - New client tests in `telling.test.ts`: the found thing by way, a close with no words, the school, the handed lead's
    and the follow-up's pins, the cards' lead-ins, the found box at every size. In `read-by-eye.test.ts`: the case
    file card's face, speech and marks, and the take's receipt head.
  - The build passed. The frames pass drew 361 frames in 760 pictures; 43 fail, and none of them is a close, a reward
    or a map card. Most are the fight's staging (faces, rows, marks, contrast). The others are the freeze line and Act
    2's opening (W3's), the Flats' district page at 81 words over 80 (W8's), and the office's case file with five leads
    at 132 words over 108. That last one fails at the base too: its lines are the table's, 128 words without this
    unit's 4-word «Old Tuesday sent me.», and about 17 of the words are the office's plaques, which W4 moves under the
    pointer. The case file's budget (`words.ts`, set when a hook had at most 12 words) is the case file owner's call.
  - Facts: 361 frames at 5 sizes, 0 mismatches, 22 of 22 plants caught.
  - The drawn suite: 20 pass, including the lead gallery at 221 x 548, 238 x 496 and the map's 264 x 456. One fails at
    the base too: the ending's ledger spec still expects «MAYOR HALE DEAD AT 71».
- **`pnpm gfx:input`, step by step.**
  - The resize sweep fails on the scry panel only: two card labels move 1 to 2 px more than the window does. It is the
    same when run again alone, and it is not this unit's screen. The other 13 pass, among them the map, the office and
    the reward (the sweep has no close screen).
  - The input specs: 213 pass and 14 fail. Twelve are on other units' screens and look for words the words build
    changed (W1): the scry panel's prompt and its tooltip's title, the top-deck prompt, a chip's tooltip, the plate's
    tooltip, the optional step's line, the PASSED stamp, the blotter's «Ida's carbon» (twice), Room 9's statement, the
    notebook's day 9 passage, and Act 1's closing panels, which have no lines now. One opens the wiki, which is not built
    here. The one on this unit's screen, the hot tip's lead card tooltip, quoted the old line; it now quotes the table's
    and passes. The lead card, case file, close and walk specs pass.
