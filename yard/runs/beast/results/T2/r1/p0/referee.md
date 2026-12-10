# T2 r1 p0 referee: the owner table

The result held here is the synthesis: `docs/yard/beast/story/synthesis.md`, `yard/games/beast/bible/story.ts`,
`bible/screens.json`, `docs/yard/beast/words/VOICE.md`, `yard/games/beast/test/story.test.ts` and the title and hook in
`yard/games/beast/game.json`. All are in the gameplay lane, uncommitted.

**Verdict.** No row is contradicted. Three rows are partly met: L14, L80 and LN12 (2). Nine readings go another way
than the plain words of a row; all are defensible, and the owner can overrule each before T3 builds on it. Ten
findings go to the fixer, none worse than 2 on the scale of 1 to 3 this run's referees use.

## The table

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L5: the reference, other deckbuilders, one card pool | **answered** | `screens.json` marks all 15 lines of the reference's table (6 ours, 9 changed, each with how). One hero, one pool. Section 6.4 sets the run layer beside the reference's map and both earlier games' layers. |
| L13-story: the outline before the mechanic | **answered** | T3 is pending in `state.json`. Section 12 hands T3 its forks open. No line promises that a hold stays shut or breaks. |
| L32: research before design | **answered** | T1 is done and passed at round 2. The synthesis cites the research's rows and forks by id. |
| L80: a reference read for its reasons | **partly** | 6.4 gives the reference's reason for showing a whole act. No figure is quoted from memory. **Missing:** the rest site is marked `changed` to a home that "costs nothing", with no word on why the reference makes rest scarce or what makes it scarce here (finding 1). |
| B5.14-pieces: any handful reads as intended | **answered**, one half read another way | The gate passes again here (118 examined). By hand: no Act 2 piece gives Ruth or Gus a line, every piece names only what the spine has shown, and the ending claims no catch a run did not make. The quote's second half is reading 8. |
| L14: few essential beats, one spine an act, some links | **partly** | The premise is three sentences. One spine an act. One follow-up pair an act. **Missing:** "very light". Act 1's spine is 44 lines and 487 words on a run, against 29 and 358 in delve and 25 and 364 in the first game (finding 5). |
| L15: a fixed spine, a pool, Act 1's the largest | **answered** | A run sees 9, 8 and 7 spine scenes. Pools are 16, 11 and 10. Cold opens are 3, 2 and 2. |
| L139: parallel workflows, judgment on the strongest model | **answered** | Five blind drafts, one from another model family, and three judges. `harness/brief/cast.ts` gives the judgment seats `STRONGEST`, and this seat runs on it. |
| P7: a regression test for every real defect | **answered** | No defect was fixed this round. `story.test.ts` is new and passes (8 of 8 with the pack's). The fixer names a test for each finding a test can hold. |
| P17: done and open, no follow-up automation | **answered** | The synthesis report ends on Done, Open and Not done. It offers none. |
| LN6: the Beast, an SCP, who lives to cage | **answered**, read another way | Section 1's table; the cast's `player`. Reading 4. |
| LN7: the hundred days (example, loose) | **answered**, read another way | The dated comment heads the bible. T3 builds the example first as given. Reading 5. |
| LN8: a breach, the Beast loose too, lock up every SCP and the Foundation, not escape | **answered**, read another way | The way out is turned down three times (`a1-call`, `a3-open`, `a3-mid`). Guards are caged in fights, the Director in Act 2, and the gate is shut from the inside. Readings 1, 2 and 3. |
| LN9: a roguelike, MrBeast meets SCP | **answered**, read another way | A run of three floors with a pool round a spine. Reading 4. |
| LN10: abilities are video references (guideline, loose) | T1's and A3's; T2's part **answered** | Section 12 places seven formats for A3. |
| LN11: comedy against horror | **answered** | 5.3 and the voice page. The page's own rule is broader than the bible keeps (finding 7). |
| LN12 (1): a send-up, not a likeness | **answered** | `belongs.py check` finds nothing in the six files, and it found all four names I planted. No real name, brand or line. |
| LN12 (2): the wiki's licence; invented entries preferred | **partly** | No entry, number or entry title is taken. **Missing:** the Counting Man's look (finding 2). Names are held to entry titles by hand only (ask `T2-entry-titles`, open). |
| LN12 (3): cage, not kill | **answered** | No close is a kill. The villain ends in a cell. |
| LN12 (4): horror the place, comedy his eye, nothing real mocked | **answered** | The jokes are the Beast's lines and the narration told as "you". No real person, group or event. |
| LN13, LN14 | not T2's | The mechanic's routes (T3) and its scales member (T4). |

## Read another way

Each of these departs from the plain words of a row. The synthesis lists readings 2, 3 and 8 itself. The other six
are not in its list of choices.

1. **"You're breaching too" (LN8).** The Beast's cell has no lock, and he has never wanted to leave it. He does not
   break out. He walks out because the night spoils his count. *Defensible:* the hook says "you included", his page
   says Keter, and the loss turns on the lock. *Overrule:* give the cell a lock the Porter opens, and rewrite the
   first line of the intro and the loss.
2. **"Lock up the Foundation" (LN8).** Guards, office staff and the Director go into cells. The two hundred staff
   stay in shelters the Director shut, and the Beast chalks the doors. Ruth, who is staff, ends free inside the shut
   gate. *Defensible:* the Site itself is the cage at the end, and the Beast's reason for Ruth is said on the spine.
   *Overrule:* the synthesis's own path, Ruth in the cell next to Nan's in the ending.
3. **"More important than escaping" (LN8).** The Beast never leaves at all. He ends in his own cell for good, as the
   one thing that holds the villain. *Defensible:* it is the owner's sentence as a picture. *Overrule:* cut the
   ending's panels 2 to 5.
4. **"An SCP", "meets SCP" (LN6, LN9).** No line a player reads says "SCP" or "the Foundation". The setting is
   carried by the Site, an anomaly, the book's rule, the Director and the classes on his page. His number is blacked
   out. *Defensible:* every number is an entry, and LN12 (2) prefers the game's own things. *Overrule:* say where
   the Foundation's name is shown: a sign, the book's cover or the title screen. I do not ask a line to say it.
5. **The hundred days (LN7).** They are the Beast's own count and the mark on each door. The run is one night, so
   nothing he cages reaches day two on screen. *Defensible:* the example is loose, and T3 builds it as given in a
   fight. *Overrule:* T3 or A1 lets days pass on the board.
6. **The breach opens every door at once.** The research's row `comedy-28` asks a copy check on any breach that frees
   every cage at once, and offers one cell at a time. The synthesis reads the row as "no lift full of cages" (5.4).
   *Defensible:* a site-wide breach is the owner's premise and the wiki's own oldest beat, and section 12 keeps the
   Porter to one door at a time in a fight. draft-1 said this in a sentence; the synthesis dropped it (finding 8).
7. **A line that explains a word.** The voice page bars it "in any mouth". The bible keeps one: "Keter means it gets
   out. You keep putting things in." *Defensible:* she says it as her reason for crossing the word out, and no
   picture can carry it. *Overrule:* cut the line; the page shows the word crossed out.
8. **"Whatever track ends up being the right one" (B5.14).** There is no kit. What a run walks past is its last
   fight, so the track taken is priced, not blessed. *Defensible:* the run's ending is still its own. The synthesis
   gives the path to overrule and says no check yet proves two routes meet two fights.
9. **The villain.** A door-opener the game invents, not the Foundation and not a known entry. The Foundation's head
   is Act 2's boss. The synthesis lists this with its path to overrule.

## The checks besides

- **The hook's home.** `hook` is one sentence in `game.json`, beside `title`. It is nowhere in the bible.
- **Identifiers.** No key of the bible or the pack carries a word of the title or a cast member's name: the test
  passes, and I read its logic. No file or folder is named for the title or the hook. The id `beast` is the owner's
  word from `yard new`.
- **`## On one page` against the story.** It agrees. All 318 strings of the bible (lines, titles, wants, fears,
  optional steps, the loss) are in the synthesis word for word, by script. Each of the 17 facts is stated in the
  scene the page says, in a picture or in talk.
- **Names against the research's list.** The text match is clean and working. The list also has rows marked `eye`,
  which no tool reads. Two bear on kept names: `house-8` (finding 6) and `genre-3`, another game's "the Board".
  *The Board* here is a wall of lights in a control room, which I pass.
- **The parity tables.** One table: the research owes no second (architect's decision D1, `research.md` under "The gate").
  15 of 15 lines are marked, and `parity.screen-list` passes.
- **Verdicts and notes.** I searched the three judges' reports for an ask that a line name a thing or carry a fact
  and read every hit. None asks it; judge-rows cuts such lines. Section 4 records that "Nan names him". The line
  reads as talk, so I count that a record and not an ask.

## The lines, read aloud

I read every line of the bible aloud. I have read the plans, so this is no cold read; T7's is the first. Two lines
fail by my ear. The rest pass, and six are worth a second look.

| Scene | Line | What is wrong | What a person would say |
|---|---|---|---|
| `a1-close` | "He has been through it already." | **Fails.** The last "he" is the Counting Man, one line before, and the picture shows no Porter. | "The Porter has been through it already." Or the picture shows his cap on the stair and the sentence goes. |
| `a2-call` | The Porter: "But I can't lift a shutter. That takes your key." | **Fails.** He tells the Director what her own key does. The second sentence is there for the player. | "I'll hold the gate for them myself, Director. The shutters I leave to you." Her key is in her hand in the late scene. |
| `a1-close` | Ruth: "Keter means it gets out. You keep putting things in." | Passes. It explains a word (reading 7). | |
| `a3-end` | Ruth: "There's a word for the one that holds all the rest. I never thought I'd write it." | Passes. The page in the picture shows the word, so a reader may cut it. | |
| `a1-intro` | Ruth: "No boxes, no locks, and no counting." | Passes. Cold, nobody knows yet why boxes. The first cage answers it. | |
| `a1-home` | Nan: "That was the Porter at your door. Never tell him to go first." | Passes, because the Beast's answer is the joke. It has the shape the voice page calls a briefing. | |
| `a1-boss` | "The Counting Man sits in his cell" | A slip: it is "it" in every other line. | "sits in its cell" |
| four closes | "Two guards, one cell, and a chalk mark…", "Four guards, four cells. One of them asks…", "Three dogs, three cages, and one of them is wagging.", "Four hundred and twelve rats, all in one cage, and…" | Each passes alone. Together they are the count, the count and a turn (WORDS rule 4), and one Act 1 run can draw three. | Vary two of them. |

## Findings for the fixer, worst first

1. **(2) The run layer says two things about home.** 6.1 and 6.4 say going home "costs nothing". 6.1 also says the
   layer is the board as built. On that board a rest, a raised card or a trade each end the day
   (`packages/core/src/run/off-duty.ts`), and days are what send a lead cold. If home is free, healing is free, and
   "a thorough run reaches the gate tired" is false. Say what a visit home costs, or hand the cost to A1 by name and
   drop "costs nothing". As built it would cost a door in reach, which fits the story. The rest-site mark in
   `screens.json` takes the same sentence (L80).
2. **(2) The Counting Man's look.** The bible and section 3 give it as tall, grey, long, with its hands over its
   face, hunting one person. That is the silhouette of the wiki's shy entry (096), one of its best known, which the
   research holds as unsettled and not for the game. Section 10 checked names against titles and no look against an
   entry. The entry's look is from my own knowledge; T1 read only its rating and its licence record. Say in section
   10 how it differs and give T6 a shape that is its own (it counts with its face to a wall, say), or take the entry
   with its credit once the research settles it.
3. **(2) `a1-close`'s "He"** (the table above). Same line in section 8.
4. **(2) `a2-call`'s as-you-know** (the table above). Same line in sections 3 and 7.2.
5. **(2) Act 1 opens heavy (L14).** After the first fight two home scenes play back to back, *Shut Out* and *Cell
   One*: 11 lines and 132 words before the opening choice. Before the second fight a run reads about 266 words. The
   counts above are observations, not a bar. Make the stretch between the first two fights lighter.
6. **(1) *The Fence* is the first game's shop.** Row `house-8` of the research's list, marked `eye`. Section 10
   says the names check finds no house row; that check cannot read `eye` rows. Here it is a wire fence, so rename the
   piece (draft-1 had *Over the Fence*) and say in section 10 that the `eye` rows were read.
7. **(1) The voice page against the bible.** It says "Nobody but the Beast makes a joke." Nan's "Prices have gone
   up, dear. There's a breach on." and Gus's "Don't look at me. I got out." are jokes, and the narration jokes on
   most closes. Narrow the sentence to the Site's staff and its book, or the writers at T7 will cut good lines.
8. **(1) Say reading 6 on the page.** 5.4 names only the lift. Put back draft-1's sentence: the breach is the
   premise and the genre's own, and no rule of the game frees every cage at once.
9. **(1) "its" for the Counting Man** in `a1-boss`'s close, and the four closes on one pattern (the table above).
10. **(1) Two small disagreements.** 5.1 says the rule "is how he cages the Foundation", but a run can cage six
    guards (*Two Guards*, *The Guard Post*) before the rule is read at day 6. *Burned Open* is on the office floor,
    and every cell he fills is on his own block.

## Late notes

LN6 to LN14, nine rows, read at the start, at each append to my notes and before finishing; unchanged.

| Row | | How |
|---|---|---|
| LN6 | taken | Held in the table: answered, with reading 4 |
| LN7 | taken | Held in the table: the dated comment is in the bible; reading 5 |
| LN8 | taken | Held in the table: answered, with readings 1 to 3 |
| LN9 | taken | Held in the table: answered, with reading 4 |
| LN10 | taken | T2's part held: section 12's formats for A3 |
| LN11 | taken | Held in the table: answered; finding 7 |
| LN12 | taken | Its four parts held, though placed at T3: (2) is partly met, finding 2 |
| LN13 | not mine | The mechanic drafts' routes: T3 |
| LN14 | not mine | The mechanic module's scales member: T4 |

## Checked, and how

- `pnpm yard check --stage T2 --game beast` in the lane: 14 of 14 pass, the four gates among them. The run rewrote
  the lane's untracked `yard/runs/beast/verdicts/T2.json`, as the synthesis's run had.
- `vitest` on `games/beast/test`: 8 of 8.
- `belongs.py check` and `entries.py check` on the six files: no hit. A planted line with four barred names and two
  barred entries: every one found.
- A script over the bible: every string is in the synthesis; where each fact is stated; lines and words by act for
  this game and the two before it.
- `packages/core/src/run/off-duty.ts` and `days.ts`, read for finding 1.

## Done

- Every row the brief names and every late note held one by one, with nine readings listed for the owner.
- The six checks besides, and every line read aloud.
- Ten findings for the fixer.

## Open

- The ten findings above.
- Names against the wiki's entry titles rest on a hand check (`T2-entry-titles`).
- The introduction's pictures wait on the shell (`T2-intro-pictures`).
- LN8 and LN11 have no check of their own (`T2-census-holders`).

## Not done

- No cold read by seated readers: T7's.
- No new web search of the title: two drafts searched it, and I added nothing.
- I did not read the three judges' reports whole. I read their tables, their asks of the synthesis and every hit of
  the search for an ask that a line carry a fact.
- I filed no ask: this seat writes its report and its notes only. The fixer files what its fixes need.
