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

## Checks

(filled in below)
