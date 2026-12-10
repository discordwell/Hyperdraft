# Her Mark's words: the independent check

The checker wrote none of the words, the sections or the tool. This page checks `words.json`, `WORDS.md` and `yard/tools/words/join.ts` as the editor left them at `56ea85850`, against `docs/yard/harness/WORDS.md`, `VOICE.md`, `voice-decision.md` and `first-run.new.md`. Notes: `notes/check.md`. The read-aloud sample and its verdicts: `notes/check.sample.json`.

## For the maintainer

**Ready to build: yes.** Every census row that is not rules text is in `words.json` once, with its census text as `old`. The lines read as people talking, and 3 of 120 sampled lines fail. The Act 1 totals are honest. The whole-run total is honest about the walk it counts, but that walk is the built Acts 2 and 3, so it is a floor for the game the plan builds (step 5). The check had two holes, now closed (step 4). Four lines were fixed here (list at the end). Nothing found blocks `BUILD-WORDS.md`.

**What the owner would still wince at, worst first:**

1. **The fight screens are still the wordiest screens, and the rewrite barely touched them.** The first fight shows 84 words before the player plays a card: 27 of names (steps, enemies, five cards with their types), 24 of pencil notes, 19 of card text, 12 of speech. Every top-ten screen is a fight or a reward (step 5). The chrome section still holds 5284 words after the rewrite, against 5556 before. Most of them are tooltips (2150) and notices (925).
2. **Tuesday's close in the plan's Act 1,** the longest close in the game (37 words), on every run: "The Ragman taught her that. He teaches the lucky ones to pick pockets, and the rest go up Crown Hill and don't come back. And she drew a mark on my pillar that ain't one of ours." It joins two facts and a warning about a later act. `VOICE.md` lists its older form ("Lucky ones learn pockets. The rest go up the Hill.") as Tuesday's wrong line.
3. **Augie's line on intro panel 4,** "I read it all to her except the line with my name." It states the act's turn outright, as `voice-decision.md` already warns.
4. **Sorkin's close,** 33 words: "The silver? A charity buys it and melts it down for the soup kitchens. You saved my back room, so I'll tell you this much. The Ragman keeps a vault under his loft." The soup kitchens are there for Pier Nine's crates. The player cannot use that fact here.
5. **Cards that end on a sting:** Doc's "A laundry truck went off Pier Nine before dawn with the driver still in it. He isn't mine yet." and the newsstand card's "...for money he never borrowed. It's Friday." Each line alone is fine. In a run, the turn at the end repeats.
6. **Labels that are clauses:** the Casebook's "What the city pays its special police", and the plate "the detective Gus paid".
7. **The period talk is still there:** "ain't" 11 times, "mister" 6, "fellas" or "fella" 5, and "swell", "bums", "flatfoot" and "hoods" once each. Each word is in a mouth that would use it, but a run hears most of them.

## 1. Coverage, by the tool and by hand

- `node tools/words/census.ts --check`: current (3417 rows). `census.ts sections --check`: every row in exactly one section. `join.ts --check`: passes (2761 entries).
- An independent count (a scratch script that does not read the tool's code) on `census.json` and `words.json`:
  - The census has 2689 rows that are not rules or glossary text. Each is in `words.json` once, in census order, with `old` equal to its census text.
  - No rules row is in a section. No key is unknown or appears twice.
  - There are 72 `new:` keys. 68 are shown and 4 are cut; the 4 cut keys stand at the table's end. Each shown one stands after a row of its own section.
  - Kept 1319, rewritten 689, cut 681, which matches the editor's figures. After this check's fixes the counts are 1317, 689 and 683.
- No new string holds "carbon", a rule number, an id or a workshop word.
  - The scan looked for wider forms than the tool's ban: "Rule N", "ruling", §, W12, F7 and section numbers such as 5.21.
  - One template looked like an id reaching the player: `observe.ts:732`, with `*${f}*`. It does not reach the player. `chips.ts` cuts the text at ", which sets " and shows only the flag's meaning ("In the casebook: The Ragman was warned."). It is not a fault.

## 2. Read aloud

**The sample, 120 strings whose new text differs from old.**

- Every fifteenth by key order, out of 757 changed or new strings (51 strings).
- The lines a second reader said no to that round 3 left standing (18). They include Sorkin's close, Ashworth's eulogy and his "Thank you", Graves's "not at home, sir", the Casebook's payroll entry, "You won." and "You lost.", Room 9, and Closing Act 1's panel 3.
- Every changed seams line.
- One string of each kind not yet in the sample.
- More Act 2 and Act 3 story lines, to reach 120.

By section: chrome 29, seams 27, act1 26, act3 23, act2 15. The sample covers 30 kinds of string, from the ending, Room 9 and the panels to tooltips, the log, settings and the map.

Each line was judged on what a player has seen by then. A term counts as known from the place `VOICE.md` and the read-throughs first show it. After the sample, every spoken line in the table was read too (201 lines: lead cards, openings, closes, panels, Room 9).

**Failures:**

| Line | Fault | What a person would say | Done |
|---|---|---|---|
| `dayoff.tsx:74`: "{place}. You get {heal} HP back and will have {after} of {max}." | Clumsier than the line it replaced, and the rest screen's heart and number already say it (questions 1 and 3) | "{place}. Heal {heal}, to {after} of {max}.", or nothing | Listed (chrome's call) |
| `payroll_figure`: "What the city pays its special police" | A clause in a list of names (question 1) | "The special police pay" | Listed |
| The plan's day 9, the road kid: "Old Tuesday sent me. The Ragman's men got the girl you're after off the yards this morning." | The Jungle stays open until day 11, so on many routes "Old Tuesday" is a name the game has not shown by day 9 (question 2); "got ... off the yards" is clumsy | "Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning." | Listed |
| Night Court's close (June): "It wasn't the Ragman's boys she ran from. It was a gentleman in gray gloves, and she ran for the Viaduct." | Not in the sample; found in the pieces. A Night Court run that draws the fire hears the same fact in the same words twice: Lottie says "It wasn't the Ragman she was scared of, mister. It was some gentleman." | "A gentleman in gray gloves came looking for her, and she ran for the Viaduct." | **Fixed** |
| The Steward's Report (Nell): "Walt filed four safety reports on Number Nine..." | Not in the sample; found in the pieces. It is a pool lead, so the card can come on day 2 or 3, before Nell's midpoint card shows who Walt is | "My Walt filed four safety reports on Number Nine..." | **Fixed** |

Nits that pass:

- The cufflink is the one Act 1 Casebook exhibit still written as a sentence, beside the editor's nouns (F7).
- Rosa's "Some of my swells came in tonight..." is slang a speakeasy owner might use.
- Closing Act 1's "I signed the Ragman's papers..." could be read as Augie borrowing, but panel 2 paints his name in the witness column.

Everything else in the sample passes all three questions. The touchstones still read as the judges heard them.

## 3. Pieces: five runs, read as a player

The game forces the Jungle, the Act 1 midpoint, on day 11 at the latest (core `days.ts` `mustFollow`). Every run that reaches day 12 plays it, so no Act 1 run can avoid all of `first-run.new.md`'s cases after the cold open. Run B avoids every one of them but the Jungle. Runs A, B and C are Act 1 as `act1.read.md` and the plan's Part three have it: on day 9 the Ragman's men take Dot, and every boss form opens on his arrival line.

**Run A, Night Court (a profile's second run, Regular).**

| Day | Case | What the player reads |
|---|---|---|
| 1 | Night Court | The sergeant: "Better be quick, Sloane. This girl says she saw Dot Pruitt run..." June's close, now "A gentleman in gray gloves came looking for her, and she ran for the Viaduct." |
| 2 | The Cook Won't Go Down | The cellar, closed by fighting. Bridget: "Cook will dock me for that bottle, and I owe Fritz Haller eleven dollars besides..." |
| 3 | Mr. Ashworth's Letter, the Anchor | Haller: "Bridget sent you? Then tell her we're square." Then "All right! It's in my hatband.", and the painted letter signed «C. A.» |
| 4 | The Brakeman's Tab | The water tower. The brakeman: "Two in the morning, a Packard pulls up..." |
| 5 | Pier Nine | "That's three this month out of the lake with no shoes on.", and the crates stencilled «CIVIC IMPROVEMENT LEAGUE · CROWN HILL» |
| 6 | No Name on the Tag | "That's Whistling Joe Mercer's harmonica..." |
| 7 | Smoke Over Tar Street | Ida's card. Lottie: "It wasn't the Ragman she was scared of, mister. It was some gentleman." |
| 8 | The Jungle | Tuesday's plan close |
| 9 | Big Sal | The road kid at the door, then Sal's ledger page |
| 10 | A Wedding Band | Sorkin, closed by fighting: "...And you think he didn't hear all that?" |
| 11 | Rest | |
| 12 | The Roofs | The Ragman's arrival and his close |

- It reads as intended. Sorkin's vault line, followed by a fight on the roofs, is explained by his own "you think he didn't hear all that?"
- On this route the water tower's boots are only in the picture, because the brakeman's card does not mention them. The harbor policeman's "no shoes on" still lands on the picture.
- **Faults found:** June and Lottie repeated each other (fixed). The Roofs opened on two lines, its built "Heard you were coming, Mr. Sloane." and the plan's arrival, and the Loft asked "Come about a debt, Mr. Sloane?" twice. `BUILD-WORDS.md` C1 already says the arrival line opens all three forms. **Fixed:** both built openings cut.

**Run B, Fulton Street (a later run, Regular): no case of `first-run.new.md` but the forced Jungle.**

| Day | Case | What the player reads |
|---|---|---|
| 1 | Fulton Street at Dawn | "Dot ain't here, mister, and we don't know nothing." Close: "She picked the Ragman's book of debts right off his wrist..." |
| 2 | The Cigar Box | The newsstand man: "I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring." |
| 3 | The Shell Game | |
| 4 | Rats in the Coal Cellar | |
| 5 | The Jungle | |
| 6 | Two Drunks Swinging | |
| 7 | The Paddy Wagon | "I read about you in the paper, when you went up against your captain." |
| 8 | The Ragman's Cart | |
| 9 | Pickpockets on the Trolley | The road kid at the door first |
| 10 | A Truck Off Pier Nine | |
| 11 | Coffee in the Jungle | |
| 12 | The Ragman's Loft | "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." Close: "Go up Crown Hill and ask for Ida Pruitt's paper." Then the Closing Act 1 panels |

- It reads: Dot stole the book and ran, the Ragman's men hunt her, they take her on day 9, and Augie gets her out of the cage. Every street case's words stand alone.
- Facts the later acts need and this route never gives:
  - No line in Act 1 mentions the gentleman in gray. He is carried only by pictures: intro panel 4's glove (seen on the profile's first run) and the homburg at the mirror on Closing Act 1 panel 4.
  - Ashworth is first named in Act 2, by Down Number Nine's crates and Hale's line.
  - Neither of these is a fault: Acts 2 and 3 give both on every run.
- **No line assumes a case the run did not draw.**

**Run C, Dot's Room (a profile's first run, Hard).**

| Day | Case | What the player reads |
|---|---|---|
| 1 | Somebody's Been in Her Room | Closed by fighting: "Out my window, the both of them..." No pin follows |
| 2 | Down in the Wine Cellar | The housekeeper's card |
| 3 | Mr. Ashworth's Letter, the Study | The cufflink taken; the painted letter |
| 4 | The Fire Bell | |
| 5 | The Jungle | |
| 6 | The Peacoat | Hard's forced elite. "Some swell in a gray hat paid me..." |
| 7 | The Cigar Box | The cobbler's card to Ninth Street; the newsstand man's close |
| 8 | The Shell Game | |
| 9 | The Paddy Wagon | |
| 10 | Rest | |
| 11 | Coffee in the Jungle | |
| 12 | The Ragman's Loft | His first move reads Hesitate, with the cufflink on Augie's cuff |

- It reads as intended: "C. A." in the letter, "Mr. Ashworth" in two mouths, and the gray hat in the Peacoat's.
- **No line assumes a case the run did not draw.**

**Act 2,** on `act2.read.md` Part 1's route:

| Day | Case |
|---|---|
| 1 | Section Four, the cold open |
| 2 | Last Call at the Gilded Bell |
| 3 | Study |
| 4 | Down Number Nine |
| 5 | Benny's Envelope (the day-5 mark) |
| 6 | Off |
| 7 | The Sergeant's Game |
| 8 | Pour Night |
| 9 | Off (the gavel mark) |
| 10 | Coyle's Furnace |
| 11 | The Last Rally |
| 12 | Sluice Gate Nine, then the closing panels |

- The money trail reads whole from the pieces. The Mayor's office pays the special police, the crates go to C. Ashworth's League on Crown Hill, the notes are payable to the Ashworth Trust, and the front page says the Trust still collects.
- Who flooded the sit-down is carried by pictures only: Dunne's hat by the open valve wheel. Act 2's own round 3 accepted that.
- The day-9 mark, "One more man joins every case.", under Hale's gavel, does not say why. The plan's reason ("Hale wants the strike broken before the vote") was cut.
- **Fault found:** the Steward's Report said "Walt" on a card that can come before Walt is shown. Fixed: "My Walt".

**Act 3,** on `act3.read.md` Part 1's route:

| Day | Case |
|---|---|
| 1 | The Ball, the cold open |
| 2 | Stop the Presses |
| 3 | Ashworth's Mirrors |
| 4 | The Reading Room |
| 5 | The Man in the Rain |
| 6 | The Athenaeum Choir |
| 7 | Every Death in Harrow |
| 8 | Study |
| 9 | The Last Car Up the Hill |
| 10 | The New Lamp |
| 11 | Rest |
| 12 | The Ashworth House, then the ending |

- It reads as intended. The papers are served, the man walks into the mirror, the books show Dot unpaid with Augie as witness, Ashworth has signed for 82 years, the kit is gathered, "That one is yours.", and the court and the doorstep close it.
- Whistling Joe and the jungle are said by whoever names them, so a run that never met them in Act 1 reads them cold and correctly.
- Graves's "He's downstairs, sir. He's expecting you." comes on day 3 for a boss on day 12. It reads as a threat, not as a step the player can take.
- **No line assumes a case the run did not draw.**

## 4. The plants

Each plant was made in a copy of the tree (the words folder copied, the packages linked), written into a section file, joined, then checked. A plant written straight into `words.json` is always caught, but only as "differs from what the tool writes".

| Plant | Before this check | Now |
|---|---|---|
| "Read me this carbon. Bring my Dot home." on Ida's panel | Caught: the carbon ban, and first-run.new.md's line missing | Caught |
| "...(rule 181)", "...(BRIEF 5.4)" | Caught | Caught |
| "Rule 7: ...", "...per ruling 18", "...(W12)", "...(§7.2)", "...(5.21)", on an Act 2 lead card off the owner's route | **Passed** | Caught |
| A 63-word speech on an Act 2 lead card | **Passed** (no length check) | Caught: "is 63 words, more than a lead card holds (30)" |

The fix is `yard/tools/words/voice.ts`, which `join.ts --check` now calls.

- **The ban:** the rule-number pattern is widened (any case, "ruling", §, W/F numbers, section numbers; a price with its dollar sign passes).
- **A word budget per kind,** from `VOICE.md`'s screen table. A lead card holds 30 words. A close holds 40. A fight's opening or beat line holds 25. A panel or ending line holds 25, or 30 for an intro panel. A name on a plate or a step holds 8. A new string holds 40, or 30 when painted. Each budget is a little over the longest line the sections wrote, so it stops a line that grows.
- **The tests:** `voice.test.ts` (`pnpm exec vitest run --config tools/words/vitest.config.ts`, from `yard/`) plants each fault above and passes `words.json` as decided. All 13 pass; `tsc -p tools/words` is clean.

## 5. Volume

**The recount.** A scratch script dumped the census walk's 316 screens and applied `words.json` along the tool's rules: replaced or cut, case cards and post-office walks gone, the new strings placed on the owner's route. It gives every number in `WORDS.md`'s table exactly:

- First ten minutes: 843 words before, 568 after.
- Act 1: 2178 before, 1516 after.
- A whole won run: 5415 before, 2941 after.
- Story: 447 to 195, 1156 to 539, and 3368 to 1074.
- Silent screens: 8, 19 and 68.
- Words as shown: 685, 2004 and 4545.

The arithmetic is right.

**How honest each figure is:**

- **Act 1 is honest.** The walk's after is within a few words of `first-run.new.md` (1516 against tally's 1540).
  - Four screens differ: the frozen frame repeats the landlady's line, the road kid's "Old Tuesday sent me." sits on the office passage, and two office passages show painted words (the card in the door, the masthead).
  - That is why the walk finds 19 silent screens where `first-run.new.md` shows 23.
- **The whole run's "after" leaves out words the plan's game shows** (each string counted once). The walk is the built Acts 2 and 3, so it misses:
  - the seam panels' spoken lines (51 words: Augie's Closing Act 1 line, Ida's and Dot's Act 2 lines, Dot's Act 3 line);
  - the plan's fight lines in Acts 2 and 3 (about 150 words, among them the shift boss's tapping, "Turn that lamp out...", Dunne's "I hope you drown down there", Hale's "very generous" and "That one is yours.");
  - every painted word after Act 1 (about 165: the headframe, the poster, the front pages, the stencils, the receipts, the Trust's ledger row).

  The plan's story is nearer 1,200 than 1,074, and its painted words nearer 200 than 33. The editor's "Painted words ... (0 to 33)" covers Act 1 only.
- **Words as shown are over by 270:** the office's THE MAP, GO OUT, CALENDAR, DECK, NOTEBOOK and TODAY'S LEADS now show only under the pointer, but the walk counts them at rest on 30 office screens. Strand's won-screen line (8 words) is counted, but it shows only on a profile that has lost a run.

**The ten screens with the most words after the rewrite** (words as shown, the census walk's numbering):

| # | Screen | Words | What they are |
|---|---|---:|---|
| 11 | The first fight, Dot's Room | 84 | 27 names, 24 pencil notes, 19 card text, 12 speech, 2 screen |
| 60 | Sal's reward | 64 | 46 card text |
| 47 | The Jungle's fight | 55 | 30 names, 10 notes, 9 speech |
| 210 | Act 2's boss relic | 54 | 48 relic text |
| 111 | Act 1's boss relic | 53 | 47 relic text |
| 22 | The Back Room's fight | 51 | 26 names, 12 speech, 6 notes |
| 180 | Gus's reward | 51 | 34 card text |
| 112 | Act 1's boss reward | 51 | 39 card text |
| 80 | The Peacoat's reward | 49 | 31 card text |
| 253 | The Recorder's relic | 48 | 44 relic text |

Outside card text, the wordiest screens are fights, where names run 25 to 32 words. The heaviest speech screens are Sal's close (40 words, 17 of them painted on the ledger page) and the Last Car's lead card (35, with 28 spoken). Off the walk, the plan's Jungle close is the longest line at 37 words. In the word table, chrome is still 5284 words: tooltips, notices and a wiki whose rows run up to 89 words.

## What this check changed

Each change was made in its section's files through `rewrite-section.ts` (`notes/check.act1.answers.json`, `notes/check.act2.answers.json`), with a `why` starting "Checker". `words.json` and `WORDS.md` were then rebuilt.

- Night Court's close: "A gentleman in gray gloves came looking for her, and she ran for the Viaduct."
- The Steward's Report: "My Walt filed four safety reports on Number Nine. After the fourth one, they put him on the deep shift."
- Cut: the Loft's built opening ("Come about a debt, Mr. Sloane?") and the Roofs' ("Heard you were coming, Mr. Sloane."), as `BUILD-WORDS.md` C1 says, so each form opens on the plan's one arrival line.
- `yard/tools/words/voice.ts`, `voice.test.ts` and `vitest.config.ts`, and `join.ts` calling them.

## Listed, not fixed

- The rest screen's ask, the Casebook's payroll name, and the day-9 road kid's line (the three failures above).
- The day-9 mark's missing reason in Act 2 ("One more man joins every case.").
- The owner's wince list above, if he reads it as the fault it is. The next cuts are the fight screens' names and notes, not the story.
- `WORDS.md`'s totals: say on the page that the whole-run "after" walks built Acts 2 and 3, and give the plan's missing story and painted words beside it.
- The office plaques now show under the pointer, which the walk still counts at rest.
