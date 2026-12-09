# act1, revision 3: notes

The last revision of sections/act1.* (words.json, read.md, pictures.md, facts.md) against the second cold read, cold2/act1.r2.md. Rows changed through `yard/tools/words/rewrite-section.ts` with the answers in `act1-r3.answers.json` (built from the current whys by a scratch script, so each why keeps its history and adds this round's clause). Three moves whose old line another row also showed (the fire's two, the lake's second) were changed by hand in both files, since the tool replaces a shared line rather than adding one.

## Progress

- [x] Read worker.md, WORDS.md, VOICE.md, voice-decision.md, first-run.new.md, the four act1 files, cold2/act1.r2.md, notes/act1.md, notes/act1-r2.md
- [x] Read the built boss, enemies, street cases and channels (who brings each lead, what each chip and move does); STORY.md on the book, the silver and the boss steps
- [x] Answers file; --check; apply (46 answers, 2 cuts); the three shared moves by hand; `render act1` finds every shown row
- [x] read.md descriptions, pictures.md, facts.md by hand
- [x] Read-aloud pass on every changed line
- [x] Counts
- [x] Commit and push

## Decisions

- **The lead cards' one shape.** Every Part two card now has its own shape, and each says only what its title and fight do not: Wedding Band (one sentence, "Ida Pruitt"), Brakeman's Tab (two plain sentences), Cigar Box (one sentence; the leg is a crutch in the picture), Smoke Over Tar Street (Ida asks; the fire company arguing is the card's picture), Shell Game (one sentence; the pipe is in the fight), Coal Cellar (only the furnace), Paddy Wagon (the wagon is the title), Cart (opens on the widow who wants it), Coffee (one sentence), Trolley (only the motorman's quarter). The Packard on Pier Nine and Two Drunks Swinging lose their lines: each title says it.
- **Two "This is" openers.** The housekeeper no longer introduces herself; "Mr. Ashworth won't have the police in the house" names the house in her mouth. Mrs. Daly keeps hers (a stranger on the telephone) and asks for help; the title says she won't go down.
- **Three names for two people.** "Ida Pruitt" on the wedding band; "Dot Pruitt" in the desk sergeant's mouth, and "this girl" for June, whose plate names her.
- **The book.** The Fulton kid says "the Ragman's book of debts"; the Roofs and Loft steps take the plan's name, The book on his wrist; the book is painted on its chain at his wrist in every boss form's first frame. The day-9 road kid no longer says "and his book with her": a run without Fulton Street never met the book, and the picture shows he has it back.
- **The dying villain's tidy sentence.** "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper." He mocks the man who beat him, and the facts come out in the dare. "Crown Hill", the map's name, replaces "the Hill" here and in Tuesday's plan line; the painted letter keeps "up the Hill" (a gentleman's note, under the study's Crown Hill picture and beside the crates' «CROWN HILL»).
- **Moves and chips.** Ragman: Call a Debtor, Call Another Debtor, Two Hooks, Collect (Hooked Pole stays; Hesitate stands, the rules' word). Mack: Hang Back. Chips: The Fire's Smoke and Flames; The Lake's Cold water and Rising water; Boarded up; A drink for you; Laying bets.
- **Augie's school line** is now "He didn't say a word till we got to his mother's stop.": still his narration (WORDS rule 1, VOICE rule 3), in the words a man telling it would use, with himself on the trolley.
- **Stands:** Sorkin's charity line (it answers the fight's own step, the shelves show the silver, and Pier Nine's crates pay it); the cufflink's Casebook line (it pays at the boss: Hesitate, with the cufflink on Augie's cuff); Hesitate; Debtor; the butler's two moves (their names show over his head; read.md now says so); Talk terms.
- **Already done in revision 2:** the Ragman's second paragraph and "Dunne's people out at the Cut" were cut.
- **Not this section's:** "I read her all of it but my name." is seams' row; seams revision 3 made it "I read it all to her except the line with my name."

## Counts

tally.ts on act1.read.md:

| | Before | After |
|---|---:|---:|
| Sentence words, each string once | 1374 | 1243 |
| Label words, each string once | 596 | 600 |
| Painted words | 56 | 56 (the tool counts 89: its two [Cut: «...»] notes hold 33 words that are not on screen) |
| Screens with no sentence | 29 | 30 |
| Rows shown | 371 | 369 |

## For other sections

- act2 and act3: their copies of the street cases still have "The Cold Water" over "Cold water" (act2 and act3) and "Scratching" (act3). Act 1 now names them The Lake (Cold water, then Rising water) and Boarded up.
- The editor: first-run.new.md 45 (Tuesday's card), 65 (Mrs. Daly), 92 (Augie's school line) and VOICE.md (rule 3's example, the touchstones) still quote the old wording.
