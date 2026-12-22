# T2 r1 p0, the referee: Pelagic's story held to the owner's rows

No owner row is contradicted. One is met only in part: LN2015, where an Unknown can arrive with a single way. Seven
rows are read another way than their words; each reading is defensible and is listed for the owner. Five findings are
the fixer's this round, five go to later stages.

What was read: the synthesis's report (`run/results/T2/r1/p0/synthesis.md`), the story
(`docs/yard/pelagic/story/synthesis.md`), the bible (`yard/games/pelagic/bible/story.ts`), the screen marks
(`yard/games/pelagic/bible/screens.json`), the voice page (`docs/yard/pelagic/words/VOICE.md`), the manifest
(`yard/games/pelagic/game.json`), the story's test (`yard/games/pelagic/test/story.test.ts`), the three judges'
reports, `docs/yard/harness/WORDS.md`, and each named row's own words in `yard/harness/ledger/rows.json`.

## What was run

| Run | Result |
|---|---|
| `pnpm yard check --stage T2 --game pelagic`, in the lane | 17 of 17 pass, the five gates among them |
| `yard/games/pelagic/test/story.test.ts` | 28 of 28 pass |
| `belongs.py check` on the bible, the voice page, the screen marks and the manifest | No hit |
| `belongs.py check` and `titles.py check` on the 145 names, labels and key words the bible holds | No hit |
| `belongs.py check` on the story document | Ten hits, all where the document names a work to say what it keeps clear of; none is a line a player reads |
| The screen marks against both parity tables, by name | 15 of 15 and 24 of 24 marked; 1 ours, 28 changed with how, 10 absent with why |
| The bible's 148 spoken lines | Read aloud, one by one |

## The owner's rows, one by one

Verdicts: **answered** (where), **partly** (what is missing), **contradicted** (how), **read another way** (which
way, and whether it is defensible).

| Row | Verdict | Where, or what |
|---|---|---|
| `L5` | answered | The run is the reference's shape (story 6.2, 6.3), read for its reasons (6.6). One hero and one pool |
| `L13-story` | answered | The outline is written and no mechanic is. Section 14 hands T3 its forks |
| `L14` | answered | Three sentences of premise. One spine an act. Links: two follow-ups in Act 1, one in Act 2, the crab and a tip in Act 3 |
| `L15` | answered | Ten spine scenes an act. Pools of 15, 12 and 9 |
| `L23` | answered | Every fight carries its family's mark on the page (6.2, the bible's `chart`) |
| `L32` | answered | The story cites the research throughout |
| `L75` | answered | The hook says "after it", not a race. No line, deed or way counts. The test reads every line for a clock |
| `L80` | answered | 6.6 gives the reference's reasons. Section 14 lists nine figures from memory as directions |
| `L111` | read another way | The opening is answered. The passage is a way out, and in 31 of 45 pieces it is a picture with no words. Defensible: WORDS rule 5 asks for no line where the picture carries it, and the gate accepts it. The owner's words were "each case needs to have some text" |
| `B5.14-seams` | read another way | Each seam closes its act, heals (full on Regular, nearly on Hard) and sets up the next. "No forced fight follows a boss" is read as: the heal and the page come first. The first stop of every act is still a fight no route avoids, one of three. Defensible: his words were against going from one forced battle to the next without the heal |
| `B5.14-outline` | answered | Eight named people, each with a want, a fear and a line (section 4) |
| `B5.14-boss-reason` | answered | Each reason is shown or said in a scene every run sees (section 3). Each boss has hurt one of hers by then |
| `B5.14-pieces` | partly | The gate passes. Two kinds of piece have no place the bible's rows can deal them truly: the tipped fights and the eel (finding 2) |
| `B5.14-villain` | answered | Carmine pays both earlier bosses and is the third |
| `B5.14-tease` | answered | Four hints on the spine before the turn, each with a plain reading in its scene. A fifth is in Act 2's pool |
| `B5.14-optional-pays` | read another way | Every optional step pays. The steps are three conditions on how a fight ends, said eleven times (6, 4 and 1), not a step in each fight's own words. Defensible, and the synthesis says how to overrule it |
| `B5.14-hook` | answered | Small plain stakes, played straight. The whale is on every page from the first picture to the last |
| `B5.14-tone` | read another way | The dark is touched once each and left (5.4). It is read as allowing two harms that stay: Maren loses an arm for good, and she does not outlive her eggs, which the story never shows or says. Defensible. He should know the hero does not survive her win |
| `B5.14-office` | answered | Rest and Shop are stops on every page, each in place of a fight. The den at row 1.5 is a scene and offers no service |
| `B5.14-optional-list` | read another way | Catch, a card pick and healing pay the deeds. The tip is a way of an Unknown, not a step's pay. Defensible: the row is a loose example |
| `B5.27-run-page` | answered | The slope side-on: where she is, the trail taken, ways open lit, ways shut dark, the whale below (6.1). T6 draws it |
| `B5.25-kind` | answered | Followers stay and attack and block when told; tricks; sources in the deck; colours. The run is the reference's. T3 holds the verbs |
| `B5.26-send-up` | answered | Nothing real is sent up, named or mocked |
| `B5.17-hook-swept` | answered | The hook is new. It is in the manifest, the intro, every page and the ending |
| `LN309` | answered | No passing name is taken as the title |
| `LN2001` | answered | `title` is Pelagic |
| `LN2002` | answered | The run goes down from the twilight under the shelf to the abyssal plain. Only the intro's first picture is in sunlight |
| `LN2015` | partly, and read another way | Twelve Unknowns, drawn from pools of 5, 4 and 3. Eleven have two ways and one has three. Missing: an Unknown can arrive with one way (finding 1). Two readings are the owner's to see (readings 1 and 2) |
| `LN2027` | answered | Three colours named for what a depth gives. No name, symbol, colour or wording of Magic's |
| `LN2036` | answered | The Codex seat's report names the model and effort the row gives |
| `P17` | answered | The synthesis's report ends on what is done and open, and offers nothing more |

## The checks besides

- **The hook.** One sentence, in `hook` beside `title` in `yard/games/pelagic/game.json`. The same sentence opens
  `## On one page`.
- **Identifiers.** No key carries the title or a person's name. Two carry words of the hook (finding 4). The game's id
  is the title in lower case, so every path holds it; intake chose that, not this stage.
- **`## On one page`.** Agrees with the story but for two sentences (finding 3).
- **Names.** Every name passes the belongs list and the saved titles. Ninety-five are searched and judged. Seventeen
  lack one source's answer, as the synthesis says.
- **The screen list.** Every line of both tables is marked.
- **The lines.** They are the round's best work. People talk in whole sentences to the one in front of them: "Is it
  asleep?" "No, Whisk, it's dead." Three lines are named in finding 5. "It's mine. All of it. Every bone." and
  "Carmine can't keep this. Nobody could." were weighed against WORDS rule 4 and kept: each is sharp where its speaker
  would be.
- **Verdicts that ask a line to name a thing.** Three do. The build judge: "Let Agnes name the canyon's light in the
  call", and "In Act 2's opening, name the act's boss or why it must fall". The rows judge: seam openings should "name
  the next boss and the reason in talk". The story did not bend to them. Act 2's opening shows the canyon and the
  light in its picture, and nobody names Glim until she has Whisk. The rows judge also took "Carmine's told him you're
  easier to catch" as a thing to keep because every run hears the tie; that clause is in finding 5.

## Findings for the fixer

1. **An Unknown can arrive with one way** (LN2015; WORDS rule 8). Worst 2. The story says a way is dealt only if it
   can be taken on arrival. Eleven Unknowns have two ways. With no catch, *Lanternfish*, *Hatchetfish*, *Firefly
   Squid* and *The Slow One* each keep one. With its hard fight already fought, *Firefly Squid* and *Thick Snow* each
   keep one. With no follower or no trick to give, *A Jelly Made of Rainbows*, *Agnes's Trick* and *Sea Pigs* each
   keep one. The draft the rule came from dealt only an Unknown with two usable ways; that half was dropped. Mend it
   in 7.5 and the bible, and hold it in the test with the player's purse empty and each tipped fight spent.
2. **Two kinds of piece cannot stand where their ways put them** (`B5.14-pieces`). Worst 2. The bible says a pool
   scene's row is the earliest it can stand on. *Carmine's Biggest* is row 9 and *A Red Light* row 5. Their tips come
   from Unknowns whose rows are 3, 7 and 2, and a tip is "taken next or lost". So in Acts 1 and 2 a tip can be taken
   only when its Unknown happens to be dealt on the row just above its fight. Two Unknowns also tip the same fight. *The Eel in the Hold* is "a hard fight at once" inside *A Sunken
   Boat*, yet the bible seats it as a follow-up with a mark in `chart`, which reads as a later stop on the page.
   Say in the bible where a tipped fight stands and that the eel is never a stop.
3. **`## On one page` and the story disagree twice.** Worst 1. "Kindness on the way down ... is all that brings
   anyone to her side at the end": the crowd comes every run, the sea pigs for reaching their Unknown, the great
   isopod and Act 3's squid for a fight won. Hollis "has been to more of these than anyone": no line or picture holds
   it; it is what is left of a sentence the synthesis dropped. Besides: 6.3 does not say whether the player picks the
   first fight of an act from the three or is dealt one; the bible's comment says Act 1's pool is 14 pieces and it
   holds 15; the report says 15 facts and the bible holds 17.
4. **Two identifiers carry words of the hook.** Worst 1. The fact `boss-3.eggs` and the helper `afterTheWhale`. The
   test reads keys for the title and for names, not for the hook's own nouns. Rename both by role, and add the hook
   objects' words to the test.
5. **Three lines, read aloud.** Worst 1.
   - *Where the Light Runs Out*, Maren: "And he's sitting right across the way down." The picture beside it is a
     swordfish turning for another pass. Nobody would call that sitting. Say it as she would, or cut it: the picture
     and Bosun's tail already say why he must be fought.
   - The same scene, Hollis: "but Carmine's told him you're easier to catch." He was not there, and Broadbill says it
     himself on the next screen. Hollis would stop at "He hunts squid up here every night." Act 2's late scene uses
     the same shape, an onlooker who names the boss and then the bargain, so the two read as one device.
   - *Round the Whale*, Carmine: "Something will find them by morning." The story says no sun reaches the bottom. It
     is an idiom and may stand; he might as easily say "soon enough".

## For later stages

1. **T3.** Worst 2. Each colour is met most at one depth, so Heat arrives in Act 3, and rewards lean to the colours
   already held (LN2008). The story's own third telling says a player who wants Heat cannot find it. A colour that
   arrives last may never be playable.
2. **T3.** Worst 1. The rule words and deeds as handed on. *Bring everyone through* asks that no follower die in a
   game of attackers and blockers. *Win in a crowd* is used once. Feeding the squid in Act 2 buys what a fight in
   Act 3 gives for nothing. Follower, trick and source replace words that are not Magic's own, at some cost to "known
   on sight" (LN2003). A keepsake from the last boss cannot be used.
3. **T3.** Worst 1. The story does not say how many Unknown stops a page holds. Act 3's pool is three, so the draw
   there may not be random at all (LN2015).
4. **T6.** Worst 2. The bible asks for 37 pictures with no words and stages 53 more openings, all to be drawn in code
   (LN2033). The build judge asked for one leaving move a family; the synthesis neither took it nor answered it.
5. **T7.** Worst 1. The boss's choice of three is marked `ours` whole, and that line's words come "on hover"
   (LN2009). A way's gain is to be said on its button, and one holds "snow", a word on the voice page's list. The
   intro is 63 words and Act 2's call 54, against text read in a breath.

## Readings the owner should see before they are built

1. **LN2015, "no event simply hands the player a card".** Read as: a card may still come from an event at a price.
   Five of the twelve Unknowns offer a pick of one of three cards: four for a card given up, one bought at the Shop's
   price. To overrule: no Unknown gives a card.
2. **LN2015, "two or three options".** Read as: none of them is to leave. Every Unknown makes the player take
   something, and four have no free way, so entering costs health, catch or a card. To overrule: allow a way that
   costs and gives nothing, or give each of the four a free way.
3. **B5.14-seams.** After the heal, every act opens on a fight no route avoids.
4. **B5.14-tone.** The hero is maimed for good and does not outlive her win. Neither is shown.
5. **B5.14-optional-pays.** Three end-of-fight conditions stand in for a step of each fight's own.
6. **B5.14-optional-list.** The tip comes from an Unknown, not from a step.
7. **L111.** Two ways out in three are a picture with no words.

The synthesis lists ten more decisions of its own, each with how to overrule it (story section 13). One of them is
kept against the research's list of what the yard has spent: a want that is one place to reach at the end.

## Done

- Every owner row the brief names, and every late note placed at T2, held one by one.
- The gate and the story's test run in the lane; the names, the screen marks and the 148 lines checked by hand.
- Late notes read at the start, at each append to the notes and before finishing: LN2001 to LN2040, 40 rows.

## Open

- Nothing of this seat's. The five findings above are the fixer's.

## Left

- The five drafts were not read; only their reports and what the synthesis took from them.
- No model reader read the lines cold. They were read by this seat alone.
- The seventeen names one source did not answer were not searched again.
- No ask was filed.
