# Words build, screens 3 (W7, W8, W9, W10): notes

Branch yard-wb-3, cut from yard-words-build at 4dace6558. Units: W7 (the board), W8 (the map), W9 (names once), W10 (the game's own words, the summary, Room 9), plus the grit-number contrast defect (harness-HF-check.md).

## Log

- 2026-12-09: started. Read BUILD-WORDS.md whole and the waiting list for W7, W8, W10.
- The art in this worktree is LFS pointers; the yard-words-art worktree's final/B holds the real files and all 712 match
  this branch's pointers by sha256. Built and synced with YARD_ART_OUT pointing there.
- W10 first pass: new-run screen (no heading, no quotation, no brand kicker, cut tooltip lines), title (no runs played),
  run bar (no act, no HARD, cut tooltip lines), summary (no CASE CLOSED stamp, no seed/COPY, no "went down" line; Strand's
  line only on a profile that has lost, beside bust/strand_statement, no name), Room 9 (no heading, mayor scene cut, each
  scene one thing on the table: panel/room9.<thing>, Strand's face beside his line), the notes' 8-word limit gone and the
  two cut notes removed. Catalog: ROOM9_THINGS, PLATE_BUSTS, SUMMARY_BUSTS.
- Content: the Debtors carry no cast (DEBTOR_FACES gone); a nameless Debtor wears a stranger's figure (resolve.ts
  castFigure, the manifest's "a yard man" group); the Acts 2 and 3 cut cast names are plain slots; district tags gone
  (type, data, the district page); the closed district's teaser reader gone (Act 1's hazed is already empty).
- Act 3's kit (W7): the engine carries no kit (no content, no observation field), so nothing to draw. Listed for the
  integrator.
- W8: the map's first visit (taught id map-first) names the districts, lifts each pin once and glows today's square;
  after it a name shows under the pointer (the district's polygon) or on focus. Last day: the red dot and a curled
  corner on the pin's tag. Office: the iron boot, OFFICE beside it under the pointer (aria "The office"). Cut tooltip
  lines on the map's and the district page's pay. The red string, the red ring and its relic were already drawn.
- W9: profile.named; useNamedOnce/NameUnder/NameLabel (shared/ui/NameUnder.tsx). A name shows only where it is a name
  (not "The landlady"). Wired: a cast person's plate (EnemyPlate), a bystander's feet (Standers). The lead card's corner
  face is W5's; it wraps its face in NameUnder (report).
- W7: the first fight's showing (encounter/Demo.tsx, taught id first-fight; skipped for a profile with "step" taught).
  Looked at in a real browser at 1440x900: a pale card (Shot of Rye's lips) rises and slides onto Ask who sent them, the
  step is lit, the card spent; a pale Jab goes to the ragpicker and his number counts 18 to 12; the window's «1» lit;
  then "Fill the steps to close the case.". Bug found and fixed: it ran under the opening's freeze and the prologue's
  presses ended it (the ready condition now waits for no prologue, intro, act card, beat panel or seam).
- Defect found looking: "Another one comes in next turn." pointed at the landlady (a bystander), its selector
  "[data-stander]" finding her first. Now '[data-stander="waiting"]'. Regression: gfx/input/words-screens.spec.ts.
- The red track: the rival's meter was yellow (the case family); drawn red now (harm's red). The optional step: one
  dotted frame round the step and its pay.
- Grit contrast: reproduced 2.39:1 for "9" at 1024x768 (a fight state with grit 9). Cause: the status chip (27u) was
  shorter than its number's box (League Gothic's content area), so the yellow rim rows stood inside the digit's box and
  the check read them as behind it. The chip is 30u (Sym.tsx STATUS_CHIP_H): no run under 2.5 in the page's own check.
- Looked at in a real browser (built with the real art from yard-words-art's final/B, served on 4871), 1440x900 and
  1024x768: the new-run screen (start facts grouped over REGULAR), the first fight's showing and its notes (new
  profile), the map's first visit and a second visit on the same profile (names under the pointer only), the boot sign
  and OFFICE under the pointer, Room 9 (the read-back's last page; Strand's face beside his line, the corner label, no
  heading), the summary lost (struck tile, "You died here.") and won on a new profile (no Strand line) and on a profile
  that has lost (Strand squaring the statement beside his line, no name).
- Defects found looking and fixed: the boot sign drawn round read as a pin (now a square sign); the map's first note
  stood over the pawnshop's sign and the boot (KEEP_CLEAR now holds the map's signs and the names it shows).
- Not mine, seen: the black line "Start with what I signed." still plays before the intro (W3/seams); the red-ringed
  pin of Big Sal's lead has a blank face (bust/big_sal is W5/W6's portrait to wire).
- Checks: words tools tests 71/71; client unit tests 640/640 (with the recorded frames); pnpm typecheck 27 clean; the
  census, sections, join and apply checks pass, rekey writes nothing. pnpm game: the fast tests that pinned the cut cast
  names and the text digest followed (behaviour parts unchanged); story check tests (4, W12's, as at the base) and art
  check tests (2, the review folder's LFS pointers in this worktree) stay red. Trace gate recorded again: 100 of 101
  digests move, no outcome, act, day or action count changes.
- pnpm gfx (2 pages, port 4873): 361 frames, 50 failing pictures. Mine and fixed: bust/big_sal and bust/pour_man unknown
  on the map and district pages (the catalog now knows every case speaker's painted bust; catalog.test holds the class).
  Not mine: words over budget on the case file (W4/W5), the prologue (W3) and a cutscene (seams); faces under chips,
  rows, by-then marks, "IN PLAY" (known class) on fight frames, none in the parts I changed.
- pnpm gfx:input: the resize sweep's map failed (pins still lifting 1.2 s in, so a fresh page differed): the lift now
  ends within ~1.1 s; map passes. Its scry jump (labels 1-2 px past the window's change) stays with my chip height and my
  plate portraits both reverted: not mine. Input specs: mine follow (words-screens 6/6, verify-b's Room 9 seat skips when
  the scene paintings exist); the board's specs quoting W1's old words (band, chips, choices, scry, table) follow the
  table. Left red, others': her-mark's office tooltip (W4), hub's notebook passages (W4), run-screens' case file (W5),
  cutscene's line (seams), seams' wiki link (no wiki built here).
- pnpm gfx again after the catalog fix: 40 failing pictures (was 50: the unknown bust keys gone), none in what W7 to W10
  draw; facts 361 frames at 5 sizes, 0 mismatches, 22 of 22 plants; the drawn suite's ending spec followed W10 (no Strand
  line on a new profile) and the front page's words, then 4 of 4 in acts.spec.
- Input specs at the head (playwright, input project, 2 workers): 224 passed, 4 skipped, 7 failed: cutscene (seams),
  her-mark's office x2 (W4), hub's notebook (W4), run-screens' case file x2 (W5), seams' wiki link (no wiki built). The
  resize sweep passes 13 of 14 screens; scry's jump is not mine.
