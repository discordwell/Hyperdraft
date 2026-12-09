# Editor notes

The editor task (2026-12-09): join the five sections (act1, act2, act3, seams, chrome) into words.json, add a check to
yard/tools/words/, write WORDS.md, BUILD-WORDS.md and facts.md. The editor wrote none of the sections.

## Progress

- [x] read binding docs (WORDS standard, VOICE.md, voice-decision.md, first-run.new.md)
- [x] read the five read-throughs in play order (seams, act1, act2, act3; chrome's Part 2 story-facing parts), the
      pictures files, the round-3 notes' "for the editor" lists
- [x] cross-section fixes (list below), in the sections' own files, with notes/editor.<section>.answers.json applied by
      rewrite-section.ts where a row changes (act1, act2, act3, chrome); shared lines, painted words and descriptions
      by hand (act2's Rising water, act1's masthead, act3 screens 1 to 3 and 6, seams screens 12, 21, 22, 38, 39, 41,
      44, pictures and facts files' stale quotes)
- [x] first-run.new.md and VOICE.md brought current with the sections' revisions (31 lines)
- [x] yard/tools/words/join.ts: writes words.json and WORDS.md; --check (keys once, old = census, banned words,
      first-run.new.md lines held by words.json, files current). Proven to fail on: Ida's original "Read me this carbon"
      line, a key in two sections, a key in none, first-run.new.md's old "the Ragman's yard man". tsc passes.
- [x] WORDS.md (generated)
- [x] facts.md (by hand): the bible's 73 facts and spine, the sections' facts files, rulings on every loss
- [x] BUILD-WORDS.md (by hand): W1 to W13, what it replaces in story-v3/BUILD.md unit by unit, the pictures, the order
- [x] commits ac9f7d352 (join, fixes, words.json, WORDS.md), 3066e9e6d (facts.md), then BUILD-WORDS.md and the WORDS.md
      grouping by case; pushed to origin/yard-words

## Decisions beyond the fix list

- The Ball as Act 3's cold open with no office (F1) leaves the bible's `safe` office step and story.seams' advice
  unanswered by an office; BUILD-WORDS W3 and W12 take the step out and say why (rule 8; Section Four has no enemies;
  the heal and the panels stand between boss and Ball).
- join.ts --check accepts a census made after the table is applied (an entry's new text, or a cut row gone); a plan or
  new string, once built, must take its census key in its section file.
- WORDS.md's totals count the census's own walk before and after (same classes as census.md, plus painted words);
  its Acts 2 and 3 are the built cases with the new words, said so on the page.
- Rulings: tom-killed lost (act2 assumed the seams carried it; the seams cut it); every other section loss accepted;
  three listed for the owner (Ashworth's age on Regular, "This time I read every one", Tom Pruitt).

## Base state found

- census --check and sections --check pass. `rewrite-section.ts render` passes for act1, act2, act3; fails for seams (29
  of 35) and chrome (1000 of 1122): template rendering, the base's, not mine.
- Every section entry's `old` equals its census text; no key twice; no census key missing; no rules row in a section.

## Cross-section fixes (decided)

- F1 Act 3 day 1: the Ball is the act's cold open and day 1's only case; no office, map or lead card (WORDS rule 8), as
  act2 and act1 have it. Cut new:the-ball:lead-card:speech; the gas lamp lighting itself moves to Act 3's first office
  (day 2). act3 read/pictures, seams read/pictures.
- F2 seams screen 21 (Act 2 day-1 office): not shown (rule 8; act2 cut Section Four's card).
- F3 seams Act 3 arrivals: day 4 is a note under the door in Dot's hand (act3's card is Dot's; the night porter is an
  enemy); the arrival-to-card list matches act3's faces and its renames (Stop the Presses, The New Lamp, The Man in the
  Rain).
- F4 chrome: COPY / COPIED cut with seams' SEED (they copied the seed).
- F5 first-run.new.md and VOICE.md quotes made current (Augie's panel-4 and school lines, Ida's portraits, Tuesday's card,
  Mrs. Daly, the Ragman's close, "the Ragman's man", the masthead).
- F6 calendar marks: Act 2's and Act 3's say "every case" as Act 1's do; Act 3 day 5's "served Ashworth" (reads as
  worked for him) becomes "served Ashworth his papers".
- F7 act1 Casebook: the two exhibits named as things (Mr. Ashworth's letter, Sorkin's pawn tickets), as Act 2's are; events
  stay sentences.
- F8 street cases shared across acts: Act 1's and Act 2's steps take Act 3's action names (Force the cab door, Search the
  glovebox, Haul the driver out, Hear him out, Light the furnace); Act 2's truck room The Lake, its second move Rising
  water, as Acts 1 and 3.
- F9 one paper, one masthead: Act 1's «THE LEDGER» becomes «THE HARROW LEDGER» (the ending's and Act 2's front page).
- F10 seams closing Act 1 panel 1 fits all three boss forms.
- F11 Strand says "Mr. Sloane" in Act 2 as in Room 9 and on the won screen.
- F12 Act 3 Paddy Wagon card no longer repeats "he knew you on the force" (Act 1's drifter admitted he never did).
- F13 chrome's «MAYOR HALE» on intro panel 1 dropped: VOICE keeps Hale's name for Act 2 (the Act 2 poster names him).
