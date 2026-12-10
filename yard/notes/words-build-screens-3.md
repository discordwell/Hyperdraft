# Words build, screens 3: W7 to W10 (report)

Branch `yard-wb-3`, cut from `yard-words-build` at 4dace6558, 2026-12-09. Units W7 (the board), W8 (the map), W9 (names
once a profile) and W10 (the game's own words, the summary, Room 9) of `docs/yard/noir/words/BUILD-WORDS.md`, and the
grit number's contrast the harness found (`yard/notes/harness-HF-check.md`). Working notes:
`yard/notes/words-build.screens-3.md`.

## What a player sees now

**The board (W7).**

- The first fight, once a profile, shows how to play before any note (`encounter/Demo.tsx`): a pale card from the hand
  rises and slides onto the lit step, the step lights and the card is spent; a second pale card goes to an enemy and his
  number counts down to what that card leaves him (the engine's own preview); the waiting figure's «1» is lit last. Then
  the notes come, one sentence each ("Fill the steps to close the case.", ...). Nothing is played; any press ends it. It
  runs on the store's clock, waits for the opening's freeze, panels and cards to end, is skipped with motion off, and is
  skipped for a profile that learned the fight from the notes before the words build (`step` taught). Settings' SHOW
  TIPS AGAIN shows it again.
- The rival's track is red (it was the case's yellow), the runner's face on it and what it costs at its end.
- The optional step is one dotted frame round the step and its pay.
- A plate whose kind has a portrait under its period name (`bust/<kind>`: Jungle Buzzard, Mack, Yard Bull, Nightbird,
  Torpedo, Flatfoot, Precinct Dick, Sandhog) shows it (`Face.tsx` KindFace, most of the bust so the bottle, razor or
  badge stays in the disc).
- Already drawn on this branch, so unchanged: a step's dots (its pips), the doorway figure's «1», a move's name under the
  pointer on its chip, the Lake's chips ("Cold water", "Rising water").
- Not built: Act 3's kit. The engine carries no kit (no content, no observation field), so there are no slots to draw
  and `new:run-bar:kit:note` has no screen yet. It is yard-story's (STORY.md 8.2), then this unit's.

**The map (W8).** The first visit (taught id `map-first`) names every district, lifts each pin once in turn and glows
today's square; after it a name shows only under the pointer (pointing at the district) or on focus. A lead's last day
is its one red dot and a curled corner on its tag. The office is the iron boot, a square sign, OFFICE beside it under the
pointer. A closed district is haze with no teaser. Already drawn: the red ring and its relic among the pay, the red
string.

**Names (W9).** `ClientProfile.named`; `shared/ui/NameUnder.tsx` (`useNamedOnce`, `NameUnder`, `NameLabel`). A person's
name shows the first time a profile meets them and not again: at a bystander's feet (Abe Sorkin in the back room, June
Lacey at Night Court) and under a cast person's face on a plate (Fritz Haller, Stanley Kowalczyk). Only a name that is a
name: never "The landlady" or "the beat cop", which the picture says.

**The game's own words (W10).** The new-run screen has no heading, no quotation and no brand line; what the run starts
with stands over REGULAR and HARD; the record notice shows before the profile's first run only, as before. The title
shows no runs played. The run bar shows no act and no HARD. The summary has no seed, no COPY, no CASE CLOSED stamp and
no "went down" line; the lost case's tile is struck, "You died here." under the pointer; a won run shows Strand's line
only on a profile that has lost one, beside `bust/strand_statement`, with no name. Room 9 has no heading; the mayor's
scene is gone with its words; each scene is its own painting of the table (`panel/room9.coffee`, `.tag`, `.statement`,
`.face_down`, and `.last_page` for the read-back), Strand's face beside his line, «ROOM 9, FOURTH PRECINCT» in the
corner. The notes have no 8-word limit; the closed day off's note and the choice's note are gone (the padlock and the
banner say it).

**The grit number.** Reproduced at 1024x768 (a fight state with Augie at 8 and 9 Grit): "9" at 2.39:1. Cause: the
status chip, 27u high, was shorter than its number's box (League Gothic's content area, about 1.19 em), so the chip's
yellow rim rows stood inside the digit's box and were read as behind it. The chip is 30u (`Sym.tsx STATUS_CHIP_H`): the
page's own contrast check lists no run under 2.5 for either number (`gfx/input/words-screens.spec.ts`).

## Defects found by looking, fixed, each with a test

- The first fight's showing ran under the opening's freeze, and the presses that clicked through the panels ended it
  unseen: it now waits for no prologue, intro, act card, beat panel or seam (`words-screens.spec.ts`).
- "Another one comes in next turn." pointed at the landlady: its selector `[data-stander]` found the bystander first. It
  points at the waiting figure (`words-screens.spec.ts`, the arrow's head on no bystander).
- The map's first note stood over the pawnshop's sign and the office's boot: the notes keep clear of the map's signs and
  the names it shows (`note-place.ts`; `words-screens.spec.ts`).
- The boot sign drawn round read as a lead's pin: it is a square sign.

## Fields removed, and the table

Content: the Debtors' cast (`DEBTOR_FACES`) and the thirteen Acts 2 and 3 cast names the table cut (the plate names
their kind); a nameless Debtor wears a stranger's figure (`resolve.ts castFigure`, the manifest's "a yard man" group);
the district tags (type, data, the district page). Client: every string W7, W8 and W10 waited on. The census tool reads
no district tag, no new-run quotation and no closed-day note (`tools/words/client.ts`, `content.ts`, `route.ts`).

`census.ts`, `rekey.ts` (112 keys followed, 5 cuts retired), `join.ts`. At the head: `census.ts --check`,
`census.ts sections --check`, `join.ts --check` and `apply.ts --check` pass; nothing waits on W7, W8 or W10 (417 rows
wait, all W3, W4, W5, W6, W11, story's or a person's); a second `rekey.ts` writes nothing.

## Checks at the head

| Check | Result |
|---|---|
| `census.ts --check`, `census.ts sections --check`, `join.ts --check`, `apply.ts --check` | pass; `rekey.ts` writes nothing |
| words tools' tests | 71 of 71 |
| `pnpm typecheck` | 27 projects clean |
| client unit tests (with `loops/frames.jsonl` recorded) | 640 of 640, `named.test.ts` and the new Room 9, summary, plate and catalog tests among them |
| `pnpm game --workers 2` | the fast tests that pinned the cut cast names follow them, the text digest is recorded again (behaviour parts unchanged); red as at the base: the story check tests (4, W12's) and, in this worktree only, the art check tests (2: `art-runs/.../review` holds LFS pointers) |
| the trace gate (`sim/bin/trace.ts --write`, 713 s on 2 workers) | 100 of 101 digests move with the content; no item's outcome, act, day or action count changes |
| `pnpm gfx --workers 2` (port 4873, real art) | 361 frames, 760 pictures, 40 failing, none in what these units draw: words over budget on the case file, the prologue and a cutscene (W4, W5, W3, seams), and fight-chip classes (faces under chips, rows, by-then marks). The run before the catalog fix had 50: 10 were `bust/big_sal` and `bust/pour_man` unknown on the map and district pages, fixed here |
| `pnpm gfx --workers 2`, facts and drawn | facts: 361 frames at 5 sizes, 0 mismatches, 22 of 22 plants; drawn: the ending spec follows W10 and the front page's words, then green |
| `pnpm gfx:input --workers 2` (port 4874) | resize sweep: 13 of 14 screens (the map's first-visit lift fixed to end in time); scry's 1 to 2 px jump is not these units' (it stays with my chip height and plate portraits reverted). Input specs run alone: 224 passed, 4 skipped, 7 failed, all others' screens quoting W1's old words or needing the wiki (below) |

Frames re-recorded: `loops/frames.jsonl` whole (`pnpm game:frames`, 1,961 s on 2 workers), since the content changed;
`gfx/out/client-frames.jsonl` by the input loop. The graphics loop's photographs and facts are written afresh.

## For the integrator

- **LeadCard (W5).** The bringer's face in the card's corner takes its name once: wrap it in
  `<NameUnder who={personId} name={displayName}>…</NameUnder>` (`shared/ui/NameUnder.tsx`).
- **Catalog.** `catalog.ts` adds `ROOM9_THINGS`, `PLATE_BUSTS`, `SUMMARY_BUSTS`; `catalog.gen.ts` is regenerated here
  and must be regenerated once more after the merge (`pnpm client:art`), since W5 and W6 add busts and closes.
- **Art.** This worktree's `art-runs` holds LFS pointers; the build here synced the real files from
  `yard-words-art`'s `final/B` (all 712 equal to this branch's pointers by sha256). Production still mounts
  `B-frozen-acts`.
- **Words on pictures (W11).** Room 9's paintings have no blank; its corner line is the kept key printed in code. None of
  my screens sets words on a painting. The close's cover crop is W6's.
- **Left for others, seen while looking:** the black line "Start with what I signed." still plays before the intro
  (W3, seams); Big Sal's red-ringed pin shows a blank face (`bust/big_sal`, W5 or W6); the story's `hazed` field holds
  nothing and nothing reads it now (W4's files).
- **Story check tests** (4 failures) are W12's, as at the base. **Art check tests** (2) fail in this worktree only,
  where `art-runs/.../review` holds LFS pointers, not images.
- **Input specs still quoting W1's old words, in others' screens:** `her-mark.spec.ts` (the blotter's "Ida's carbon",
  W4), `hub.spec.ts` (the notebook's day passages, W4), `run-screens.spec.ts` (the case file's `[data-hook]`, W5),
  `cutscene.spec.ts` (a picture with no line, seams), `seams.spec.ts` (needs the wiki built). The board's own specs
  (band, chips, choices, scry, table) follow the table here.
- **The resize sweep's scry jump** (labels 1 to 2 px past what the window's change explains) stays with this branch's chip
  height and plate portraits reverted: it is not these units'.
