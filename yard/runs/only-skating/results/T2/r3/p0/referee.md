# T2 r3 p0, referee: the story, held to the owner's rows

Stage T2 (story, cast and world) of `only-skating`, round 3, a revise round. Lane: gameplay. Written 2026-12-19.
Paths are from the lane's root or the run folder. I changed no file in the lane.

Read whole: `docs/yard/only-skating/story/synthesis.md`, `yard/games/only-skating/bible/story.ts`, `game.json`,
`bible/owner-words.json`, `docs/yard/only-skating/words/VOICE.md`, `docs/yard/harness/WORDS.md`, this round's revise
report and the lane's diff, round 2's referee, fixer and confirm, `run/late-notes.md`, the send-back's row in
`run/journal.jsonl`, and the stage end's log of round 2. Read in part: `bible/screens.json` (by script),
`test/story.test.ts`, `client/test/looked.test.tsx`, `client/views.tsx`, `content/act1.ts`, the research's look rows.

## Verdict

No owner row is contradicted, and nothing is left for a fixer. The gate passes: 16 of 17 checks, all five gates.
The fault that failed round 2's end is mended, and I ran what failed: the client's suite now passes whole.

Round 3 changed no line a player reads. Round 2's three fixer findings are still mended in the files. Every line
still reads as a person talking.

Eleven items are data for later stages (section 4). Round 2's were never filed, because the stage did not end, so
those still true are carried here. Two readings of the owner's rows go to the stop page (section 5). They are round
2's, and he has not yet seen them.

## 1. Checks run, at this head

| Check | Result |
|---|---|
| `pnpm yard check --stage T2 --game only-skating`, in the lane | 16 of 17 pass, and all five gates. `story.seams` (advisory) fails on the pack's content, six entries; the bible's seams pass |
| `test/story.test.ts` | 75 pass |
| The game's tests, `games/only-skating/test/` | 33 files, 562 pass |
| The client's suite, by its own config | 21 files, 207 pass. At round 2's end it was 206 of 207 |
| `client/test/looked.test.tsx`, alone | 20 pass |
| Typecheck of `games/only-skating` and `games/only-skating/client/test` | No error |
| The end's path guard, probed on this tree | All five changed files are inside T2's paths. Without the manifest's new line the client test alone is outside |
| `belongs.py check` over the bible, `game.json`, `owner-words.json`, the voice page and `content/intro.ts` | No hit |
| `belongs.py check` over `bible/screens.json` and the synthesis | Row founder-19 twice in each: the founder table's own two row names, as before |
| `names.py lint --research` | Exit 0 |
| The synthesis against the bible, by a script | Every line, picture note and string of the bible is in the synthesis. 124 lines, 11 story strings, 1,064 words; 44 fights, 35 ending on a picture, 5 on Scuff's shout, 4 on a foe's word; four zine notes; five fights that are pictures both ways |
| `bible/screens.json`, by a script | 39 marks; every `changed` and `absent` gives its reason, and each reason is in the synthesis word for word |
| Round 2's stage end log | One step of 39 failed: the client's test of the loss line. The two harness test steps that showed red timed out under load and passed when the loop ran them again alone. The revise report says so, and it is right |

Not run: the whole `pnpm game`. It is the stage's end's.

## 2. The things the brief asks besides the rows

| Asked | Verdict | What I found |
|---|---|---|
| The hook is one sentence in `game.json` beside the title | Met | The owner's sentence, to the letter, with no full stop. A test holds it |
| No identifier in code or content carries the title or the hook | Met for the story's files; one elsewhere | No key of the bible carries a word of the title or the hook. `players/forks.ts` names a worker's data `onlySkatingForks`: T5's file (data 11). Ten string paths and the party key `collectors` still carry a cast word, and wait on ask `T7-story-ids`. The game's id is the harness's |
| `## On one page` agrees with the story | Met | Read line by line against the bible. Round 3's sentence on who is seen paying is true: Wheels's legs and Velvet's wheels are on screen |
| Every name passes the research's list | Met | The gate and my own run find no name. The lord has no staff now. Three glances sit near a look row and go to T6 (data 7) |
| The screen list marks every line of both parity tables | Met | 39 of 39, by the gate and by script. The opening choice's mark waits on LN545 (data 5) |
| Every line reads aloud as its speaker would say it | Met, to my ear | I read all 124 lines and 11 strings aloud. None stacks clauses on "and" and none ends on a saying. Three wobble and are listed for the cold read (data 10). I have read the plan, so by WORDS I am no cold reader |
| No verdict or note asks a line to carry a fact or name a thing | Met | No test pins a line's wording but the owner's own words. The revise refused to write a loss line so that a test would pass, which is WORDS rule 2 kept |

## 3. Round 3's changes, checked

| Change | Verdict |
|---|---|
| `client/test/looked.test.tsx` no longer asks the bible for a loss line | Sound. The client draws a lost run with no line already (`client/views.tsx`), and the test passes alone and in the suite. Two of its new assertions pin more than the story says (data 9) |
| `game.json` names that test in `lanes.gameplay` | Within the harness's rule: the end's guard grants a path inside the game's folder that the manifest names. The file is the graphics lane's, and that lane cannot run until T2 ends, so an ask alone could not be answered. Ask `T2-client-follows` is filed for the cause. See decision 1 |
| `tips` in the bible, with two tests | True to the rows of the page: each tip names a hard fight of its act whose own row is later than its spot's. It is told by row and not by reach (data 3) |
| `## On one page`, one sentence | True now |
| The note to T4 on the seams gives the cause | The cause is right as far as I read it: an act's first row is one dealt stop. The story's own shape of an act says the same (6.3, row 1), so the mend touches the story too (data 1) |

Two small faults in the story's own files, which no player reads (data 4): the bible's header comment says "five
spots keep one" zine note, and four do; synthesis 7.2 quotes the Bought's way in as "Take one of mine.", and the
bible has "Take one of my debts."

## 4. Data for later stages

Nothing here fails this stage's gate. Items 1, 2, 5, 6, 7 and 8 are round 2's, checked again at this head.

| # | For | Worst | What |
|---|---|---|---|
| 1 | T4 | 2 | Acts 2 and 3 deal the first fight straight after the opening, with no page between (`story.seams`, six entries; B5.14-seams; ask `T7-act-seams`). The cause is in synthesis section 12: the first row is one dealt stop, and the core skips a page with one way on. The bible writes two or three first fights an act. Showing them as a fork on row 1 gives the page a choice. Synthesis 6.3's row 1 changes with it |
| 2 | T4 | 2 | The pack places no fight's way in (`opening: null` on every case in `content/act1.ts`, `caseDefOf`), shows a way out only where Scuff says it (5 of 44), and builds none of the 14 optional tricks (`optional: null`; the check reads 0 in the content). 35 ways out and 5 ways in are pictures nothing draws, and five fights are pictures both ways (`a1-pilgrims`, `a1-walker`, `a2-pots`, `a2-road`, `a3-ditch`). Asks `T2-close-picture`, `T3-line-goal` |
| 3 | T4 | 1 | The tip is told by row, not by reach. `tips` points at the first hard fight "on a later row of her page" and pays coin only when the fight is behind her or was not dealt. A hard fight ahead on a road she cannot take gets the tip and pays nothing. The synthesis also says the fight pays more "if she takes it next", and ask `T2-tip` says the next row. Build it as: a hard fight she can still reach, or coin |
| 4 | T4 | 1 | Two faults in the story's own files, for whoever next writes them: the bible's header comment counts five zine notes where there are four, and synthesis 7.2 misquotes the Bought's way in. The pack also still calls the Bought `owing` (the foe's key, `fightOwing`, `BAIL_OWING`) |
| 5 | T3 | 2 | LN545 asks for three parts drawn at random at the opening choice, of which she picks one. Synthesis 6.4, the screen list's Neow mark and `test/story.test.ts` ("the run's opening choice") still say two, held to the pack's count. The test hard-codes "a third wrapped". The pack, 6.4, the mark and the test change together. Whether the gods' wrapped gift still lies beside the three is not settled |
| 6 | T3 | 1 | Hard fights are three, two and one by act, so a deck that wants them has few rows to find them on (L23). Two more are written and offered in synthesis section 12 (*The Kitchen Hands*, *The Unbending, Kept*), and a sixteenth party, the Lantern Men (LN273) |
| 7 | T6 | 1 | Three glances in the bible's `parties`. The knights are "as tall and narrow as a cathedral's pillars", and LN519 asks for the trope's weight, which a player knows by its bulk. The Wrights' "cutters and clamps on long jointed arms" sit near the research's row grimdark-18, which bars robes with tendrils and rust red, and the hand-off names no colour for their robes. The Huntsman's mask, net and belt of trophies sit near row xenos-89, which bars the film hunter's design and skull trophies. The hand-off to T6 lists barred cues for the knights only |
| 8 | T7 | 1 | The voice page's list holds "bowl" and "ledge", and the pack marks map stops "Bowl" and "Ledges" (`marksOf`). If the cold read counts a stop's mark as a control's words, it refuses the list |
| 9 | T7 | 1 | `client/test/looked.test.tsx`, as round 3 left it, asserts no captions on a won ending, and none on a lost one while the bible has no `loss/line`. The story puts lines on both: the ending's pictures (8.4), and an Attendant's line on a loss in Act 3 (`loss/act-3`, 8.5, which the client has never drawn). Whoever draws them (ask `T7-act3-ending`) changes those two assertions. The line in `lanes.gameplay` can come out once the harness answers `T2-client-follows` |
| 10 | T7 | 1 | Three lines for the cold read's eye. `a1-orders`, "Nothing in this city moves without orders. Stand still.": the party's want said as a creed. `gods/offer/act-3`, "nobody's ever beaten him on their own. let us help you.": at a Rest early in Act 3 "him" is a voice heard once. `a1-home`, Velvet's "They only let you off if you show them something good, like a seven-twenty.": the one line that carries the plan's fact, which the voice page defends |
| 11 | T5 | 1 | `players/forks.ts` names a worker's data `onlySkatingForks`, the title in an identifier. A title that changes would not change it |

## 5. Readings the owner can overrule before they are built

Each reads a row its own way. I find every one defensible. The first two go to the stop page: round 2 found them,
and its stage never ended, so he has not seen them. The rest stood in the build he played, and he faulted none.

1. **The 720 is still the one god trick the story shows** (`LN522`, `LN523`). It is painted on the Deep End's wall
   in the intro and at the pool, Velvet fell trying it, it is his one example, and it is the only Ultimate the
   hand-off to T6 describes. The class is in the facts and the marks, and in talk only as "something good". He said
   the agents hewed too closely to his example. This is the story keeping it as the famous one of several. To
   overrule: paint more than one trick on the wall, or let the wall show the kind this run is built on.
2. **Most fights end without a word, and five say nothing at all** (`L111`, against `LN494`'s "or is cut"). 35 of
   44 ways out are pictures, five fights are pictures both ways, and nothing draws a picture as a fight opens or
   ends (LN527; ask `T2-close-picture`). Until something does, those fights open or close on nothing. He asked for
   far less text, and his older row says each case has some text. To overrule: give more fights a spoken way in or out.
3. **The description is another setting's tagline with one word changed** (`LN535` over `LN274`, `B5.26-send-up`).
   His later, exact row asks for it. Not a question for him (decision 2).
4. **His line is said at every debt let go, by any Ultimate** (`LN264`, loose), and only a run that owed hears it.
5. **The gods speak in lower case throughout**, since his line does.
6. **The Bought hand her a debt she did not take** (`LN262`). The built foe already pushes one on her. Round 2 made
   it the party's want, though the send-back says the parties stand.
7. **Fifteen parties, and no sixteenth** (`LN273`). One is offered to T3.
8. **A tip marks a hard fight already on the page**, and pays coin when none is ahead (`B5.14-optional-list`,
   loose). His example has the tip make a hard fight appear, to be chased next turn or lost. The page shows every
   stop from the act's start, so the story marks one and adds none.
9. **Carried from round 1:** the villain is a salesman who is never fought (`B5.14-villain`); no rooms that are only
   a scene (`L5`); no session clock (`L75`; his ask `T1-session-clock` is open); "booty" said deadpan (`LN259`); "his
   lawn" is every great skating ground (`LN261`).

## 6. The owner's rows, one by one

Verdicts: **answered** (where), **partly** (what is missing), **contradicted** (how), **read another way** (which
way, in section 5). None is contradicted.

### Rows for this stage

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L5` | answered | 6.7 and section 9: the reference's run and its 15 screens, marked; one skater, one pool |
| `L13-story` | answered | The outline stands, and T3 has not gone round. Section 12 hands T3 wants and no rules |
| `L32` | answered | Built on T1's research. The round adds nothing the research did not hold |
| `L80` | answered | 6.7 reads the map, the services, the scene rooms and the shop for why |
| `L111` | partly | Every fight has a way in and a way out in the bible, and two seams join the acts. Missing: 35 ways out and 5 ways in are pictures nothing draws, and the pack places no way in (reading 2, data 2) |
| `B5.14-seams` | partly | The bible's seams close one act, heal her fully on Regular and nearly on Hard, and set up the next. Missing: in the pack a fight follows each act's opening with no page between (data 1) |
| `B5.14-outline` | answered | Ten recurring people, each with a want, a fear and a line that plays |
| `B5.14-boss-reason` | answered | Each reason is seen before its fight: the shop, Nibs, the pool |
| `B5.14-pieces` | answered | Each piece names only what the spine has shown by its row. The gate's reading of its sampled runs finds nothing. Round 2's two lines that were false on some runs are mended |
| `B5.14-villain` | read another way | Reading 9. Velvet stands behind all three bosses by what he sold them |
| `B5.14-tease` | answered | 7.4: five hints, one more each act, each with its plain reading in the scene, then the turn |
| `B5.14-optional-pays` | partly | 14 optional tricks in the bible, each a thing done, each paying at once. Missing: the pack builds none yet (data 2), and a tip can point where she cannot go (data 3) |
| `B5.14-hook` | answered | One session in one pool, against a war. The zine carries it from the intro to the last page |
| `LN266` | answered | No name of the theme's setting, and the one design cue round 2 found is gone. Three glances are data for T6 |

### Lines this stage carries

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L14` | answered | A premise in three sentences; one spine an act; two follow-up pairs an act |
| `L15` | answered | A fixed spine an act; pools of 14, 11 and 9 |
| `L23` | partly | Each fight has a party and a spot's shape. Missing: the map cannot show them (ask `T2-party-mark`), and hard fights are few (data 6) |
| `L75` | answered | No line, picture or string counts down. The lord's threat is a condition, and the carts wait |
| `P17` | answered | The revise report ends with done and open and offers nothing. So does this one |
| `B5.14-tone` | answered | The gods' price on a body and the brutes' appetite are each touched lightly. No brute names a cut of her now |
| `B5.14-office` | answered | Rest, Shop and Stash are stops of every page, each in place of a fight, the same in every act |
| `B5.14-optional-list` | read another way | Reading 8. Card 7, healing 3, coin 2, a tip 2, all from his list |
| `B5.27-run-page` | answered | 6.1: the zine's double page, with the way taken, the ways open and the ways shut |
| `B5.25-kind` | answered | Every verb, place and goal is skating's, in a grim dark far future of its own |
| `B5.26-send-up` | read another way | Reading 3. Nothing else of the theme's setting is taken |
| `B5.17-hook-swept` | answered | The old hook is in no file of the pack, the bible, the client or the voice page, by search. It stays in the drafts, the reader cache and the run's record |
| `LN258` | answered | A cathedral city at war, a front, a dome. She is on a board in every picture |
| `LN259` | answered | The Levy want her loot and call it booty; Tolley follows her through three acts |
| `LN260` | answered | The Greedyguts want to eat her; Suet the Cook is Act 2's boss |
| `LN261` | answered | Lord Alabaster wants her off every ground he counts as his. No lawn |
| `LN262` | answered | Offered at the stash and every Rest, refused with a line, given first, collected before the run ends |
| `LN264` | answered | To the letter, in his lower case, dated, in `strings` and `owner-words.json`. Where it is said is reading 4 |
| `LN268` | answered | No notice anywhere; a test reads every line for one |
| `LN269` | answered | All five tropes are here, each with a glance of the game's own. The knights' silhouette is data 7 |
| `LN270` | answered | His name is his own, the theme's is nowhere, and he carries no staff |
| `LN273` | read another way | Reading 7 |
| `LN309` | answered | The title is not changed |
| `LN494` | answered | Every line was written again in round 2 and none was changed in round 3. No sentence joins three clauses with "and"; none ends on a saying. The loss line stays cut |
| `LN534` | answered | The description says one thing |
| `LN535` | answered | `hook` is his sentence to the letter |

### The send-back's rows, and the late notes placed here

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `LN505`, `LN506` | answered | A test holds eighteen of the build's lines out, and the manner. None is in a file a player reads |
| `LN543` | answered | The quoted hook is gone from the game's files |
| `LN497` | answered | No trick is renamed, and the story names no card |
| `LN498` | answered | The way out is a class in the fact `price.later`, the marks and the hand-off to T3. No line reads out a rule. What the story still shows is reading 1 |
| `LN500`, `LN501`, `LN502` | answered | 6.8 and the marks: riding on keeps every trick and costs health. No line speaks of a fall that loses the line |
| `LN496`, `LN503` | not the story's | The Combat mark says hover and click. The gesture is T7's |
| `LN545` | not yet | T3's row. The story still says two (data 5) |

## 7. Late notes

Read at the start, at each append to my notes, and before finishing: 118 rows, LN257 to LN546, unchanged throughout.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | The game was started at T0 |
| LN258 | taken | Held the world and the hero to it: answered |
| LN259 | taken | Held the Levy and Sergeant Tolley to it: answered |
| LN260 | taken | Held the Greedyguts and Act 2's boss to it: answered |
| LN261 | taken | Held Lord Alabaster to it, act by act: answered, with no lawn |
| LN262 | taken | Held the offer to it: chosen, given first, collected before the run ends |
| LN263 | taken | T3's rule. Checked the story tells the way out before she can owe, as a class, in no line that reads out a rule |
| LN264 | taken | Checked his line to the letter in `strings`, `owner-words.json` and its dated comment; where it is said is a carried reading |
| LN265 | not mine | A verdict on risk, placed at T1. No choice in the story gives a maker's objection as its reason |
| LN266 | taken | Ran the names checks and read the look rows against every glance: no name, the staff is gone, three glances go to T6 as data |
| LN267 | not mine | T1's, and the finish is T6's |
| LN268 | taken | Read every line and string for a notice: none. Its test passes |
| LN269 | taken | Held its five tropes to the spine and the glances: answered. The knights' silhouette is data for T6 |
| LN270 | taken | Checked the collector's name and design against the research's rows: his own, and no staff |
| LN271 | not mine | T1's, and the style is T6's |
| LN272 | not mine | T1's, and the style is T6's |
| LN273 | taken | Counted fifteen parties and their fights by script; no sixteenth is a carried reading |
| LN274 | taken | Read every name and want as a role under the game's own name; the description is the owner's later row |
| LN281 | taken | T6's row. Checked the knights still stand on three pictures every run sees, with none of its barred cues in their glance |
| LN282 | taken | T7's row. Checked its mends are still carried in the bible; the ten string paths wait on ask T7-story-ids |
| LN283 | taken | A4's row. Checked both mends in the bible: a board off the cart breaks, and she drops in once; the test passes |
| LN314 | not mine | T7's |
| LN315 | not mine | T3's |
| LN316 | not mine | T3's |
| LN317 | not mine | T3's |
| LN318 | not mine | T3's |
| LN319 | not mine | T3's |
| LN320 | not mine | T3's |
| LN321 | taken | T3's row. Checked the offer can be refused in every act, with a line of the gods' for it |
| LN322 | not mine | T3's |
| LN323 | not mine | T3's |
| LN326 | not mine | T3's |
| LN324 | not mine | T3's |
| LN325 | not mine | T3's |
| LN327 | not mine | T3's |
| LN329 | not mine | T7's |
| LN331 | not mine | T7's |
| LN343 | not mine | T7's |
| LN344 | not mine | T4's |
| LN345 | not mine | T4's |
| LN346 | not mine | T5's |
| LN347 | not mine | T5's |
| LN348 | not mine | T5's |
| LN349 | not mine | T5's |
| LN350 | not mine | T5's |
| LN351 | not mine | T5's |
| LN352 | not mine | T5's. The hand-off gives T3 each party's want as it changes the turn |
| LN353 | not mine | T5's |
| LN358 | taken | The round adds no name. `research.names-searched` passes and `names.py lint --research` exits 0 |
| LN361 | not mine | A1's |
| LN369 | not mine | T7's |
| LN372 | not mine | T7's |
| LN373 | not mine | T5's |
| LN391 | not mine | A3's |
| LN392 | not mine | A6's |
| LN393 | not mine | A1's |
| LN396 | not mine | A6's |
| LN397 | not mine | F3's |
| LN398 | not mine | A6's |
| LN404 | not mine | T7's |
| LN406 | not mine | G2's |
| LN407 | not mine | G1's |
| LN410 | not mine | J2's |
| LN492 | not mine | Where builds run: no stage's row |
| LN493 | not mine | G1's |
| LN494 | taken | Read every line and string aloud again: none stacks three clauses on "and", none ends on a saying. The round changed no line. Three lines are listed for the cold read |
| LN505 | taken | Checked the build's faulted lines are in no file of the game a player reads, by search and by the test's list |
| LN506 | taken | The test of stacked "and" and of sayings passes; I read for the manner and found none |
| LN495 | not mine | T4's |
| LN496 | not mine | T7's. The Combat mark says hover and click |
| LN497 | taken | Checked no trick is renamed and no line names a card |
| LN498 | taken | Checked the way out is a class in the fact, the marks and the hand-off to T3 |
| LN499 | not mine | T3's |
| LN500 | taken | Checked no line or mark speaks of a bail that loses the line |
| LN507 | not mine | T3's |
| LN501 | taken | Checked 6.8 and the marks: riding on keeps every trick and costs health |
| LN502 | taken | Checked nothing in the story makes a ride a penalty she can step around |
| LN503 | not mine | T7's: the gesture is the client's |
| LN508 | not mine | T7's |
| LN504 | not mine | A3's tuning. No line names the 540 or any card |
| LN509 | taken | Checked Ultimate is in the marks and the fact, and off the voice page's list |
| LN510 | not mine | T3's |
| LN511 | not mine | T3's |
| LN512 | not mine | T3's |
| LN514 | not mine | T3's |
| LN513 | not mine | T3's |
| LN515 | not mine | T3's |
| LN516 | not mine | The hosted ask: no stage's row |
| LN517 | not mine | The session's Codex: no stage's row |
| LN518 | taken | T6's row. Read each place's ground and light in the story: dark, with small warm points |
| LN519 | taken | T6's row. Read each party's glance; the knights' silhouette and two near cues are data for T6 |
| LN520 | taken | T6's row. Read every glance and picture note for what is held: each a weapon of its kind; the test passes |
| LN524 | taken | The Attendants hold staves with a blade lit cold white, and their lord none |
| LN521 | taken | Checked the story leaves each kind's build to T3 and promises each its own Ultimate |
| LN522 | taken | A reading for the owner: the 720 is still the one god trick the story shows |
| LN523 | taken | The same reading. No test pins Velvet's wording now |
| LN525 | taken | Checked the fact, the lines and the hand-offs tell a class |
| LN526 | not mine | T6's. Read for the staves and the glances |
| LN527 | not mine | T7's. It bears on the pictures nothing draws |
| LN528 | not mine | T7's |
| LN529 | not mine | T3's |
| LN531 | not mine | T3's |
| LN530 | not mine | T3's |
| LN532 | not mine | T3's |
| LN533 | taken | Read as one rule with LN498, LN509, LN521 and LN522 |
| LN534 | taken | The description says one thing |
| LN543 | taken | The quoted hook is in no file of the game a player reads, by search |
| LN535 | taken | Checked `hook` in `game.json` to the letter, with no full stop; its test passes |
| LN536 | not mine | T7's |
| LN537 | not mine | T7's |
| LN538 | not mine | T3's. Story 6.7 gives the shop's reason |
| LN539 | not mine | T7's |
| LN540 | not mine | T3's |
| LN541 | not mine | T1's |
| LN542 | not mine | T3's |
| LN544 | not mine | T3's |
| LN545 | not mine | T3's. What the story changes with it is data for T3 |
| LN546 | not mine | T3's |

## 8. Decisions

1. **Round 3's reach into the client's test is held as sound, not as a finding.** Alternative: a finding that T2
   wrote a file of the graphics lane. Evidence: the end's guard grants a path inside the game's folder that the
   manifest names, and my probe reads the file as inside T2's paths. The graphics lane's next stage needs T2 ended,
   so ask `T2-client-pins` could not be answered first. The other way to pass was a line written for a test. Ask
   `T2-client-follows` is filed. To overrule: take the path out of `lanes.gameplay` in `game.json` and put the
   test's old three lines back; the stage's end then fails until the graphics lane answers.
2. **LN535 is held as answered, and the description is not sent to the stop page.** Alternative: a finding against
   LN274 and B5.26-send-up, or a question to him. Evidence: his row is later and exact, BRIEF 5.56 records it with
   no decline, and he has asked not to be stopped over a name in a game's words. To overrule: the session, under
   its limit of BRIEF 5.39.
3. **No finding goes to a fixer.** Alternative: send the stale comment, the misquote and the tip's wording to one.
   Evidence: none fails a run at this head or reaches a player. The tip is built at T4, and nothing builds it yet.
   To overrule: mend the three in `bible/story.ts` and synthesis 7.1, 7.2 and 12 before the stage ends.
4. **Round 2's data and readings are carried, not taken as filed.** Evidence: `run/late-notes.md` holds no row
   from them, and the stage that would have filed them did not end. Two of its items are dropped as mended: the
   tip that pointed behind her, and the word "everyone" on the one page.
5. **Only two readings go to the stop page.** Alternative: all nine. Evidence: the others stood in the build he
   played, and he faulted none. To overrule: ask the others too; each is listed in section 5 with how to undo it.
6. **I filed no ask.** This seat writes its report and its notes only. Each item names the open ask it leans on.

## Done and open

**Done.** The synthesis and the bible held against every owner row this brief names and every late note. The
gate, the story's tests, the game's tests, the client's suite and the typecheck run at this head. Round 3's five
changed files checked, and the end's path guard probed. Every line read aloud. No finding for a fixer, eleven
items for later stages, and the readings listed.

**Open.**

- Acts 2 and 3 open in their first fight, with no page between (`story.seams`, advisory; ask `T7-act-seams`). T4's.
- 35 ways out and 5 ways in are pictures nothing draws, and the pack places no way in and no optional trick (asks
  `T2-close-picture`, `T3-line-goal`).
- The opening choice still says two where the owner asks for three (LN545). T3's.
- Ten string paths and one party key carry a cast word (ask `T7-story-ids`).
- The ending's two tellings, the party marks and the tip wait on the harness (asks `T2-ending-by-fact`,
  `T2-party-mark`, `T2-tip`).
- No line has been judged by a reader who has not seen the plan. The cold read does that at T7.
