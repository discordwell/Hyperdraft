# What Harrow's tests have to keep

Written 25 December 2026, before the tests are cleaned. The owner, that day: "If you've been writing a lot of slop tests for these games then it's probably worth cleaning them." (BRIEF 5.163)

This page lists what a test has to protect: the promises of the game, the owner's rulings, and the faults somebody really met. A test that protects none of them can go. Nothing had been taken out when this was written.

Paths are short. `client/` is `yard/packages/client/test/`, `noir/` is `yard/packages/content-noir/test/`, `game/` is `yard/games/four-dollars/test/`, `sim/` and `protocol/` are the `test/` folders of those two packages. The ending `.test.ts` is left out. All dates are December 2026. C1 to C11 are the tests for a whole class, further down.

## 1. The promises of the game

- **P1. What the page foretells is what happens.** In the rules: `protocol/truth/plan`, `landing`, `properties` and `just-in`, over random fights of Harrow's. On the page: `client/truth/held` for a card held, `client/truth/foretold` and `foretold-hard` for a whole turn of every case. C1, C2.
- **P2. The same seed gives the same run, from any save on.** `sim/tier0`, which plays Harrow itself with choices drawn at random.
- **P3. A step never changes what it was given.** `sim/tier0` and `sim/never-changed`, on frozen states.
- **P4. A saved run opens, and a kept one.** `client/shared/old-saves`, `client/shared/there-and-back` (the page opened again in the middle of a run), `client/shared/kept`. C7.
- **P5. No run stands still.** There is always a move to make (`sim/tier0`), every case opens and plays on (`noir/opens`), a turn has an end (`noir/plays`), and the turn can be ended under every witness (`noir/witnesses`). `pnpm yard playable` plays whole runs and is no test.
- **P6. A click never spends.** `client/encounter/raised-play` and `drag`, by mouse and by finger; in a browser `client`'s `e2e/hand.spec.ts`.
- **P7. UNDO brings back what was.** `client/shared/there-and-back`, whole runs on both settings. C6.
- **The telephone (29 December).** What is named is what is laid out, at the price that stood there, and no day goes: `content-noir/informant`. On Hard a call stands, because it has shown him cards: `client/shared/there-and-back`.
- **P8. Everything that can be done can be reached by hand, by finger and by key.** `client/shared/controls` (each legal move has exactly one control), `client/shared/tip-touch`, `client/encounter/endturn-keys`, `client/run/page-keys`.
- **P9. No page has a dead end.** `client/run/day-case` and `client/run/forced-day`; that there is always a move, on a reward too, is `sim/tier0`'s.
- **P10. What is hidden is not told.** `noir/hidden-moves`, `client/shared/preview`, `noir/verify/scry-hidden`, `protocol/truth/sample`.

## 2. What the owner ruled

The number is the section of `docs/yard/BRIEF.md` where the words stand whole.

**The case and the fight**

- **R1.** 1.4: the symbols are matched "in the right order"; "Elite encounters: defeat the elite and also resolve the symbols." `noir/verify/case`, `noir/pack` (rule 183).
- **R2.** 5.4: "I don't want a timer." An empty board costs nothing, no turn number stands where a player looks. `noir/forecast`, `client/run/no-turns`.
- **R3.** 5.4: "you can pass just by fighting"; "more or harder enemies show up". `noir/verify/waves`, `noir/act1-fights` (Sorkin).
- **R4.** 5.8: "when you defeat the current enemy and new enemies come in, they should not attack right away." `noir/verify/waves`, `protocol/truth/just-in`.
- **R5.** 5.10: "Why not just let Mean Drunk scale indefinitely?" No cap that is there only for safety. `noir/by-name` (Mean Drunk, Lead Pipe), `noir/pack` (a spend that lasts comes only from what is rare).
- **R6.** 5.13, on one man who calls two: "it doesn't have to be a test-enforced rule". So its test is gone.
- **R7.** 5.50: "Things that promise firing twice should, if the first fire would mine the ore out, fire after that as well." `noir/verify/reaim-70`.
- **R8.** 5.160: nothing that is kept past a fight gets better by staying in a fight that is won. "this leads to optimal play being unfun where people cycle through their decks to pick the right card." `noir/staying`.
- **R9.** 5.236: nothing waits for a later act, and one of the bosses' own can lie on the road before the first boss, seldom. `noir/early-finds`.
- **R10.** 5.104: "it would be nice to be able to avoid taking them if we desire." Whatever has a price can be left. `noir/refusable`, `client/run/leave-relics`.
- **R11.** 5.19: one tuning; a starting card's upgrade does not double it; a hard fight pays one choice of cards and not two. `noir/pack`, `sim/elite-take`, `client/run/variants`.

**Drinking and scry**

- **R12.** 5.3: 20 in 100 to miss from 3 drinks on, dead symbols from 4, and so on by turns; "You refuse to drink any more once you've hit ten." Play now, pay later. `noir/drunk`, `client/truth/held` (a card drunk).
- **R13.** 5.12: scry stacks. "scry 3, take 2 of them, rearrange them, and put 1 into the discard, and then I scry 3 again, then I should actually see 5 cards". A pile that is too small forces a shuffle. Cards laid to be spent stay where they lie. `noir/verify/drink-scry-pairs`, `client/encounter/scry`, `client/shared/staging-choices`.
- **R14.** 5.68: "show the next X cards and let you sort them". `noir/verify/look-shared`.
- **R15.** 5.57: "an artifact that makes it so that every time you drink you scry 2". `noir/by-name` (Corner Booth).

**Looking before one acts**

- **R16.** 5.9 and 5.55: a right click shows the upgraded card; Study, the shop and Rest can be looked at and left again. `client/run/read-by-eye`, `client/shared/explain`.
- **R17.** 5.87: such games are better "when they give precise combat calculations and let you undo". The tests of P1 and P7.
- **R18.** 5.197: "for easy mode it should be "when you started the fight."" And 5.145: "It should also let you undo shopping decisions and choices when you haven't moved on yet". `client/shared/there-and-back`, `client/stage/goes-back`, `client/run/undo-page`.
- **R19.** 5.99: a card is picked up by a click and can be put back; it is played only by carrying it out or by a second press on its target. `client/encounter/raised-play`, `client/encounter/drag`.
- **R20.** 5.99: the odd rule of a room is explained as it begins. `client/encounter/rule-slip`, `client/encounter/icons`.
- **R21.** 5.148: what is picked up shows every place that takes it, and its own middle decides where it lies. `client/encounter/places`, `client/encounter/carry`.
- **R22.** Of every game: the page never chooses for the player. Where a symbol goes is his to say. The words stand in `src/shared/session/first.ts`. `client/encounter/first-step`.
- **R23.** 5.138: "sometimes when you're taking a card, you have to decide on the map." The same four signs in the corner of every page; the map can be opened while one chooses. `client/run/corner`, `client/run/on-offer`, `noir/ahead-hints`.

**Words and signs**

- **R24.** 5.129: "an icon with numbers is all you need"; "icons + damage numbers + hover explanation + wiki". `client/encounter/icons`, `client/run/map-words`.
- **R25.** 5.56: explanations on demand, held by a right click, one inside another. `client/shared/explain`, `client/shared/tip-touch`.
- **R26.** 5.15: every enemy shows its pattern under the pointer and in the wiki. `client/encounter/patterns`.
- **R27.** 5.143: "Little + next to the card title!"; every name can be looked up. `client/shared/card-names`, `client/run/names-lead`, `client/shared/wiki`.
- **R28.** 5.14: rarity shows on the card's border. Seen in a picture of a hand.
- **R29.** 5.1: "It doesn't need to say 'The CASE'"; "I like the more stylised End Turn banner and 3/3". `client/encounter/skin-b`.
- **R30.** 5.63: the title is "Harrow, 1931", and 1931 is the only year spoken; the hook is told in every run in one line. `game/title`, `client/run/hook`, `client/run/her-mark`, `client/run/intro-version`.
- **R31.** 5.65: "I don't think we need a test for spoken line dates; this seems a bit like unproductive harness creep." So no test counts or bans words: the word bans are gone, and the word budgets of the story's tests are gone with them.
- **R32.** 24 December: three sizes of text in Settings, and at the largest nothing lies over a number. The words stand in `src/shared/theme/text.ts`. `client/shared/text`.
- **R33.** 24 December: a sign is found in the wiki by how it looks. `client/shared/wiki-looks`. The words also stand in `games/four-dollars/wiki/looks.ts`.

**The run, the stage, the page**

- **R34.** 5.14: between two acts he heals and there is a scene; never "straight into a battle". `client/run/seam`, `noir/pack`.
- **R35.** 5.14: the last ritual is built from what the run gathered; what an optional step asks always pays; every new enemy looks like himself. `noir/house`, `noir/pack` (optional steps), `client/encounter/optional-pays`, `client/assets/one-face`.
- **R36.** 5.14: draining water does not hurt you, it hurts them. `noir/flood`.
- **R37.** 5.16 and 5.99: a blow reaches the man it hits, in the round, and he is seen to be hit. `client/stage/film` (every blow of every case), `fists`, `his-blows`. C9.
- **R38.** 5.13: a new window size "just kind of awkwardly pops in". `client/stage/relayout`.
- **R39.** 5.4: "the characters will need to change their positions relative to what they're doing"; what a room does comes from its place in the picture. `client/stage/staging`, `noir/room-spots`.
- **R40.** 5.13: what players do is recorded and can be switched off. `client/shared/runlog`.
- **R41.** 5.120: the hand and every list of cards can be read, and the card under the pointer stays under it. `client/encounter/hand-room`.
- **R42.** 5.147: Regular, Hard and Tutorial on the title, one press each; runs are kept "locally but only on demand". `client/run/title`, `client/shared/kept`.
- **R43.** 5.1: rain "for scenes where it's raining", not all the time. `client/audio/heard`.
- **R44.** 5.159: no kettles. `game/no-kettles`; what waits for a new painting is held back by `client/assets/held`.
- **R45.** 24 December: each boss can be opened by a door of his own, and the saved run is untouched. The words stand in `src/run/boss-doors.ts`. `client/run/boss-doors`.
- **R46.** 5.144: "the leash look is a bit too annoying". A plain arrow, and nobody meets an older drawing while the new one loads. `client/stage/bodies`.
- **R47.** 22 December: "UNDO as a word" and "Command+Z". Both stand in the code. `client/encounter/undo-keys`.

## 3. The faults somebody met

One line for each kind. Where many tests show one kind, the class test that takes their place is named.

**The page said something else than what happened** (C1, C2)

- **B1.** 4 Dec. With a card laid that calls Big Sal in, the heart showed 3 and the turn took 15; a pitch that closed the case still showed bites. `client/truth/foretold`, `protocol/truth/plan`.
- **B2.** 3 Dec. Behind the next turn's new signs END TURN lost what was coming ("SHOWN THREATS ONLY"). `client/truth/foretold`.
- **B3.** 4 to 24 Dec. A card held over somebody said the wrong thing: who comes in though the blow closed the case, a swing struck out that nothing stopped, two men's health falling for a card that hits one. `client/encounter/over-the-box`, `chips`, `client/truth/held`, `client/truth/foretold`, `protocol/truth/clear`.
- **B4.** 4, 23 and 25 Dec. The wild under the slots was promised and not given ("Nothing you spent fits a step, so you get a wild"), or counted where it never comes ("5 of 4 for a wild"). `client/truth/foretold`, `client/encounter/wild-row`.
- **B5.** 24 Dec. The sign for later was not what came: a meter promised three boxes at the Women at the Gate, a grey 14 at Major Farrell was a 29. `client/truth/foretold`.
- **B6.** 23 and 24 Dec. The number over a man was not his blow: 12 and it took 18, 26 twice with nothing said the turn before, a move he no longer made. `noir/act2-fights`, `noir/act3-fights`, `noir/on-the-case`. C4.
- **B7.** 24 Dec. The cards and numbers of the Other Mr. Sloane were not those he then played. `client/encounter/his-cards`.
- **B8.** 23 to 25 Dec. What a room does stood by END TURN on turns it did nothing, or was not said before it fell: the hook, the fire, the hatchet, Section Four's roof for 18. `client/truth/foretold`, `client/encounter/room-as-ends`, `noir/forecast`.
- **B9.** 23 to 25 Dec. The button said CLOSE THE CASE and men still swung, 22 health at the Molly B.; what goes off as the last step fills did nothing. `client/encounter/told-true`, `noir/last-blows`.
- **B10.** 24 Dec. The button said END TURN while Mrs. Abernathy's hatchet was about to take the last man. `client/encounter/room-as-ends`.
- **B11.** 23 to 25 Dec. Men came in with no sign at a door, came at once where "at the end of the enemy turn" was said, or stood under two signs and were counted twice. `client/truth/foretold` is the test for the class; one`comes-now` and the Jungle in `noir/act1-fights` beside it.
- **B12.** 25 Dec. With Smoked Glasses, which hide every move, an upgraded Telegraphed told the coming blow ("Gain 14 Block"). Six cards did. `noir/hidden-moves` is the test for the class.
- **B13.** 20 to 24 Dec. A card in the hand said another number than it did: 3 three times and 4, 1, 1 landed; "Fill -2". `protocol/truth/properties`, `noir/any-symbol-on-him`. C3.
- **B14.** 23 and 24 Dec. What the page counts while it plays a turn ended elsewhere than the rules did (drunk from the start, crates one too high). `client/shared/plays-out`; the class is in `sim/tier0`.
- **B15.** 4 Dec. An enemy nobody had seen was called "Enemy 3", and held symbols did not fly. `client/encounter/waves-held`.
- **B16.** 3 Dec. After a Rest the board already showed the next day. `client/shared/plays-out`.
- **B17.** 4 to 23 Dec. A lead's last day was told differently in two places ("open until day 12" and 11); what a lead pays was not what its case paid. `client/run/lead-days`, `noir/board`.
- **B18.** 9 to 25 Dec. The receipt or the page of a kept run told wrong sums or left things out: exhibits, dice counted twice, money that changed hands inside a fight (+14 for +44), what a caller was answered. `client/run/receipt-exhibit`, `receipt-optional`, `client/shared/kept`.
- **B19.** 4 to 24 Dec. A step's pay was not all drawn, or read as something else (two cards to take as two cards made better); two ways of ending a case read alike; what closing it by fighting sets off was not said. `client/encounter/band`, `optional-pays`, `pays-list`.
- **B20.** 23 to 25 Dec. A card that could fill a step stayed dark, or "no step left takes key" stood under a step that asked for keys. `client/encounter/serves`, `clip`.
- **B21.** 24 Dec. A sign over somebody meant nothing or the wrong thing: a clock for a call that brings nobody, a barred pencil with 0, no sign at all. `client/encounter/chips`.
- **B22.** 23 Dec. Something stood there that nothing used, or nothing said why: the chain between two cards, a card that says it draws and draws nothing. `client/encounter/pairs`, `stays-here`.
- **B23.** 24 Dec. Seven of the wiki's answers were true on Regular alone. `game/wiki-questions`, which plays each answer on both, `client/shared/wiki-signs`, `client/shared/wiki-undo`. 22 Dec: a rule written anew in the pack took the wiki's pages down. They stand now, and `game/wiki-questions` alone says which rule has lost its title or names another by its number.
- **B24.** 4 to 24 Dec. A card or a relic did not do what its words say: "Can never be removed" and the hatchet removed it, Block given before anybody swings, "a card you draw" for one that was not drawn, a trigger that read the hand before the one ahead of it had drawn. `noir/by-name` (D1 with it), `noir/witnesses`, `noir/favors`. C3.
- **B25.** 22 to 24 Dec. A room did something else than its sentence: one goon down closed the fire, the man at the back of the line hit, a turn took 46 of 61 health because his Grit counted in your cards' blows. `noir/lead-jobs`, `noir/act1-fights`, `act2-fights`, `act3-fights`, `noir/answer`, `noir/asks`. C4.

**A press did what was not meant, or nothing**

- **B26.** 22 to 24 Dec. A click through the pictures took an answer or ended the first turn; an answer slid under the hand and was taken; a press on something that stood lit did nothing. `client/shared/aim`; that the page asks it before a press (`shared/app/App.tsx`) shows in a browser alone.
- **B27.** 22 to 24 Dec. The neighbour of the card one meant was taken: the hand closed up between press and release, the ones left slid under the second tap. `client/encounter/drag`, `thumb-row`, `hand-room`, `client/run/first-of-two`. C5.
- **B28.** 23 and 24 Dec. A card let go went somewhere else: where the pointer was and not where the card lay, to another step, into the air at Escape; one stood on the page twice. `client/encounter/places`, `first-step`, `drag`, `scry`. C5.
- **B29.** 22 Dec. A click on a man opened his panel instead of taking the raised card. `client/encounter/raised-play`.
- **B30.** 3 and 6 Dec. The E key went past the warning before a turn that kills, or could never end one. 24 Dec: keys worked under an open page or a held card. `client/encounter/endturn-keys`, `client/run/page-keys`.
- **B31.** 22 Dec. Command+Z did nothing. `client/encounter/undo-keys`.
- **B32.** 22 Dec. Two quick presses for a paid step counted as one. `client/encounter/paid-step`.
- **B33.** 22 and 24 Dec. What lay over or under took the press: a man at the window the buttons above him, the closing map a card. `client/run/over-the-page`; the first is asked of every page in the browser (C10).
- **B34.** 22 Dec. A stray press in the shop bought at once and took the day. `client/shared/controls`.
- **B35.** 24 Dec. By finger: a sign held told nothing, and as the finger lifted a case began or $60 were gone. `client/shared/tip-touch`, `client/run/holds-say`.
- **B36.** 24 Dec. The first press of all made no sound. `client/run/door-press`, `client/encounter/first-lift`.

**UNDO** (C6)

- **B37.** 24 Dec. UNDO passed over a card that had just been laid; was refused on Hard as long as Big Sal's lead hung on the map; had forgotten everything when the page was opened again, or a new build came. `client/shared/there-and-back`, `client/run/undo-page`, `client/shared/old-saves`.
- **B38.** 25 Dec. UNDO from a case with an odd rule into one without blanked the page. No test since 26 Dec.: UNDO does not go from one case into another any more (5.197).

**A page over another, a page gone** (C8)

- **B39.** 24 Dec. The study stood under the shop for good; the foes hit on under the open map. 19 Dec: a phone turned upright lost the page. `client/run/over-the-page`.
- **B40.** 3 Dec. A fight with one column less blanked the page. 24 Dec: a note that had room and then had none took the page down. `client/shared/hooks-order`, `client/run/note-place`.

**No way on**

- **B41.** 22 and 23 Dec. A day with nothing to press: the last boss with no morning, a map on a day with no lead and no day off, a flat blue page behind the padlocked books. `client/run/day-case`, `client/run/forced-day`.
- **B42.** 4 and 22 Dec. A case that was closed as it opened, by a gift at its start or because nobody was there, and a reward with nothing to press. `noir/opens`, `noir/act2-fights`, `sim/tier0`.
- **B43.** 22 Dec. The boss lay beaten and his testimony was still to be read; everybody beaten and nothing that hurts, ninety turns long; a box no deck could open. `noir/his-fall`, `noir/house`, `noir/act2-fights`.
- **B44.** 3 and 23 Dec. A turn with no end: cards that draw each other for nothing. `noir/plays`, `noir/pack` (loops).
- **B45.** 22 Dec. A man beaten on day 3 stood on the map again on day 10, in the place of a lead that could be followed. `noir/board`.

**Saves** (C7)

- **B46.** 8 to 24 Dec. A run of an older build was refused though it could go on, or opened and broke later ("unknown lead", "unknown relic"). `client/shared/old-saves`, `noir/tunings`.
- **B47.** 19 Dec. A second tab wrote its older run over the newer one. 23 Dec: a tab left open began every new run on its old build. `client/shared/lifecycle`, `client/shared/newest`.
- **B48.** 3 Dec. AGAIN lost the run just ended; a run given up dealt the same first fight again. `client/shared/store`, `client/run/account`.
- **B49.** 24 Dec. The page loaded again in the lesson had forgotten it. After the first boss CONTINUE said DAY 1, 70/70, and he believed the act was lost. `client/run/lesson`, `client/run/title`.
- **B50.** 23 and 24 Dec. After the end nobody was there to tell the next run, and after a win on Regular the lit press was REGULAR again. `client/run/ending`, `client/run/witnesses`, `client/run/title`.
- **B51.** 8 Dec. What the page remembered of the last fight's enemies was used in the next. `client/shared/enemy-memory`.
- **B52.** 8 Dec. Runs were sent with recording switched off. `client/shared/runlog`.

**A slow line**

- **B53.** 22 to 25 Dec. The page stood empty for 15 seconds, white cards in the shop, other people than the ones in the fight, a blur. `client/shared/ahead` (what is asked for and when), `tables`, `cuts`, `client/run/door`, `hold`, `page-needs`, `opening-first`, `small-copy`, `client/stage/bodies` (an outline to wait in).
- **B54.** 23 and 24 Dec. A picture answered with an error was never asked for again; one was asked of the wrong server. `client/shared/retry`, `client/shared/addresses`, `client/assets/paintings-by-content`.
- **B55.** 23 and 24 Dec. The first blow stood still for up to 650 ms, the first card lifted for five frames, the first fight had no music. `client/stage/marks-batch`, `client/encounter/first-lift`, `client/audio/lean`.
- **B56.** 7 Dec. Signs stood 2 to 4 px off from one load to the next, for a font came late. Seen in a picture of the first page.

**Things lying on each other or outside the page**

- **B57.** 3 to 25 Dec. Words, signs, bars and heads over one another, a card or a press cut off by the window, most of them on a phone. Asked of every page in the browser (C10). What stands only for a moment is asked in `client/encounter/one-over-another`: a card taken up, a line said, cards by cards, a panel open. `phone-boxes` (the press that stops a man), `line-tail` (whose line it is) and `client/run/note-place` (a coach's note, which no page of the browser's round shows) stay.
- **B58.** 22 Dec. A window of 1728 by 934 had a dark band at each side; one 720 high was clipped. `client/shared/forms`.
- **B59.** 4 to 6 Dec. Numbers and frames too pale to read or not to be told apart. Seen in a picture.

**The stage**

- **B60.** 7, 24 and 25 Dec. A blow stopped short of the man, struck nobody, or some 90 blows a run were struck by nobody; the Smoking Gun was a run and a punch. `client/stage/film`, `fists`, `his-blows`. C9.
- **B61.** 7 to 25 Dec. People slid, leapt, shrank, stood back to front or died twice. `client/stage/film`, `next-man`, `late-fall`, `at-rest`, `relayout`. C9.
- **B62.** 22 to 24 Dec. Somebody stood there as another thing: a bear drawn on paper, the landlady a paper doll, a crawler seven times too long. `client/stage/beasts`, `figure-in`, `bodies`, `things`, `at-rest`, `client/assets/arrived`.
- **B63.** 22 to 24 Dec. What had just happened could not be read: the numbers of three quick blows over each other, a hard blow's number over the next man's warning, three friends' lines at once. `client/encounter/fx`, `client/shared/presented-stage`.
- **B64.** 24 Dec. The boss's entrance was squeezed into the reward before it, or did not come after a reload. `client/encounter/boss-comes`.
- **B65.** 24 Dec. Keepsakes lit one after another held the game for 40 to 70 seconds a run. `client/shared/flashes`.

**Names, words, story, sound**

- **B66.** 3 to 23 Dec. The game's own ids on the page ("Ashworth_at_the_top", "nell"), "A Usher", a rule's number. `client/truth/foretold` reads every word of every case's page. C11.
- **B67.** 12 to 24 Dec. A name led nowhere: four black tiles after a lost run, two faces on the map, a fight the wiki did not know, a casebook that opened on a log. `client/run/over-tiles`, `names-lead`, `casebook`, `client/shared/wiki`.
- **B68.** 22 and 23 Dec. A case ended with no word and no picture; what the torn letter said was never told; Strand said the same line twice; money lent to Rosa was never spoken of again; "All your health back" at 70 of 70; an answer to a caller that brought nothing in half the runs. `client/run/telling`, `found`, `witnesses`, `noir/callers`, `client/run/hindsight`, `client/run/kit`.
- **B69.** 3 to 24 Dec. A card laid to be spent made no sound, nor one taken back. A clock ticked at every turn, rain in a dry office, the fall heard before the man lay there, five cards as one sound. `client/audio/heard`.


## 4. What stays whatever else goes

- `noir/verify/case`, `noir/verify/cellar`, `noir/verify/drink-scry-pairs` and `client/encounter/waves-held`. Since `packages/mechanics` was cleaned they alone hold two rulings of the maintainer's and one change:
  - Rulings 10 and 16 (4 December): "symbols are held only on a turn when no open step takes any symbol at all (the open beat has only its Defeat left). On any other turn a symbol no open step takes is lost, as before ruling 10."
  - Drunk no longer lowers the spend limit: "rule 84 retired: spend limit 2 at Drunk 2, 3 and 4".
- `noir/last-blows` and `client/encounter/told-true`: whether a man still swings as the case closes. The fault that cost the most trust.
- `sim/tier0` and `sim/never-changed` play Harrow and hold P2, P3 and half of P5. They belong to another package; whoever cleans that one has to know it.

Every sentence of the owner's that a test quotes was looked up by a script: all stand in `docs/yard` too. Three of his rulings (R22, R32, R45) stood in a test in other words and nowhere else with his name; they stand in the code now.

## 5. One test for a class

Each goes in at the door the player uses. Those of the page (C1, C2, C5 to C9, C11) stand since 25 December, each seen red with the fault planted; C3 and C4 are the rules' half.

- **C1. A card held says what letting it go does.** `client/truth/held`, on nine seeds and twelve hands, and every card of the hand in the walk of C2.
- **C2. What stands on the fight's page before END TURN is what the turn does.** `client/truth/foretold` on Regular and `foretold-hard`: three turns of every case, the page drawn and read (the heart, each man's number and next number, the meter's dashed boxes, the slots, the room's word, the signs at the doors and the button's words), and then the turn ended. Three cases are left out by name for the number of the turn after next, one for its door: section 7.
- **C3. Every card and every relic, both faces, played and spent in a real fight, does what its words say.** Stands: `noir/every-card`, from the pack's own list, so that a new card needs no test. Door: the hand's text, then the step; for a relic or a Habit five turns in a room where everything it can wait for happens. Seen red with the fault planted in it: a Block one less than said, a drink nothing hears, a card that does not come back to the hand, `Spent:` words that do nothing. In place of the `cards-*` files, `relics-a`, `relics-b`, `verify-4a/cards`, `rares`, `relics`, `pairings`, `verify/samples`, `verify/vocab`, `upgrades-do`: about 6,500 lines, most of them one test a card with its number of that day. The cards of B13 and B24, R5 and R15 stay by name, in `noir/by-name`.
- **C4. Every case, both settings: it opens, the blow shown is the blow that lands, it can be closed.** Stands: `noir/opens`, which plays each case to its end with a plain deck. Seen red with the fault planted in it: somebody who swings on turn 1, a sum that is one more than the blow, a step that asks for 900, a case whose steps are full as it opens. In place of `act1-b2-cases`, `act1-b3-cases`, `act1-proof-cases`, `act1-enemies-spine`, `act1-leads`, `act3`, `acts-2-3`, `verify-4a/enemies`, `content`'s tables of health. Of the rooms' own rules those stay that once did something else than they said (B25), could not be got out of (B43), or keep something of yours for good, in `act1-fights`, `act2-fights`, `act3-fights`.
- **C5. The card one touches is the card one gets, and it lies where its middle is.** `client/encounter/drag` by mouse and by finger, `places` (what a card let go over a man does), `thumb-row` for a hand that moves, `scry` for the cards of a scry.
- **C6. UNDO there and back.** `client/shared/there-and-back`: whole runs on both settings, the page opened again on the way, a card laid, a caller answered, something bought. What the page says of it is in `client/run/undo-page`.
- **C7. Every save ever kept opens and plays on, or is refused in words.** `client/shared/old-saves`: one table over every file in the folder. A save of a new kind is put there and is asked the same.
- **C8. Whatever is opened over a page leaves the page as it was.** `client/run/over-the-page`: every drawer, the wiki, the way back, a thing picked up and the ask to turn the phone, over the foes' turn. `client/run/corner`: the map over every kind of page of a run.
- **C9. Every blow of a fight has a man behind it, meets the man it is for, and nobody jumps.** `client/stage/film`: two turns of every case without a browser, asked in every picture.
- **C10. Nothing lies on what one reads or presses, and nothing is cut off.** `yard/loops/page-run.ts`, in `pnpm yard playable`, asks it of 49 pages of Harrow's at three sizes. Tried on 25 December with the slots of the hand moved up by 150 px: it named the health that then lay over them. It does not ask it of what stands for a moment, so that is `client/encounter/one-over-another`.
- **C11. No id, no rule number and no "A Usher" in anything the page or the log prints.** In the walk of C2, over the same pages.

One that stands and only has to get shorter: `client/shared/controls` for what can be reached (P8).

## 6. What nobody runs, and what runs for nobody

- Gone of the rules' half: `bible/told.test.ts`, which was in no project, so that no run took it in; `art/art.test.ts` and `art/asks.test.ts`, which held how pictures were ordered in the first week of December; `noir/summons`, `noir/odds`, the word scans, and the figures of health and damage in `noir/content` and `noir/verify-4a/enemies`.
- Gone: what held how something was built (`client/stage/resolution`, `turn-length`, `title-night`), what asked our own notes and tools (`client/shared/facts`, `client/shared/reference`), and the tests of the painting tools.

## 7. Red as it stands

Seven tests and one file that does not load, on 25 December at ad3c6bd24a. Each is mended or goes, none is left red.

The game moved on and the test did not, as far as can be seen from here:

- `client/shared/wiki-looks`: a look in seven words where five are allowed. Counting words is no test (R31).
- `client/shared/wiki`, two tests: twelve cards with no page, and the signs in the corner.
- `game/events`: mended on 25 December, 15:57. The wiki's list has the cases in it now, and the sealed letter is a Junk card.
- `core/determinism`: a division each in `engine/damage.ts` and `run/door.ts` that does not go through `math.ts`. `core/manifest`: Harrow's names no recorded run any more.

A fault of the page that its browser specs found on 25 December, no line to mend and so left out of its test by name:

- **Three cards too long for a small hand:** in a window 1024 wide a card of the hand is 118 px across, and Jimmy, Lateral Thinking and Desk Job, each made better at the Study and lying Paired, lose their last words there under the PAIRED tab. The card says them all as it stands up. `gfx/drawn/faces`, `TOO_LONG`.

Red a day ago and green here: `phone-boxes`, `rule-slip`, `theme`, `old-saves`, `upgrades` (lint 13), the wiki's "hard-last".

## 8. What came in during the last hours

On 25 December, while this was written. All of it is a fault somebody met; new files first.

- New: `noir/hidden-moves` (B12), `noir/staying` (R8), `client/stage/his-blows` (B60, widened eight times since midnight).
- `client/encounter/told-true`: CLOSE THE CASE says on the button what the last blows cost (B9); what the cage at Down Number Nine will ask, and who comes home.
- `client/run/receipt-optional`: what steps paid on earlier turns is on the receipt (B18). `client/run/day-case`: the deck in the office holds no card a case has lent him. `wiki/plan-odds`: a rare that is left, and two relics kept apart, in the odds of a plan.
- `client/shared/kept`: money that changed hands inside a fight, what callers were answered, who came in later (B18).
- `client/encounter/rule-slip`: what the slip leaves out, said under the pointer.
- `client/stage/next-man`: whoever stands keeps his coat when the page is loaded again. `client/stage/film`: he turns to the man he strikes.
- `client/encounter/serves` (B20), `wild-row` (B4), `drunk`, `phone-boxes`, `line-tail`, `client/shared/preview` (B12).
- `noir/act1-fights`: the same men have one sign (B11). `noir/forecast`: a room that hurts says so a turn before (B8). `noir/witnesses`: who moves for one card more; Big Sal's dollars.
- `noir/act2-fights`, `act3-fights`, `client/run/seam`: the second round on Hard (`hard-round-2.md`).
- Gone in the same hours: `client/encounter/closes-better`.
- After 08:00, the page's half. Each is a fault met in play, on film or by a reader, and keeps a test:
  - A room hurt him and nothing was seen or heard of it, or nothing marked him where he lay. B60, `client/stage/room-blows`.
  - What took a boss's last health was not seen to be a blow: he stood 400 px off and the boss sank. Between two blows he turned round half of the way home. B60, `client/stage/his-blows`.
  - A beat's painting covered the end of the turn, and a blow of 14 behind it was heard and never seen; on a phone a line came up over the man who struck. B63, `client/encounter/beat-paintings`.
  - From END TURN on the fire at Tar Street said 4, and 8 came off him. B8, `client/encounter/sign-as-ends`.
  - By thumb the next quick drag took the neighbour, for the hand and a scry's row closed up under it. B27, `client/encounter/thumb-row`.
  - The second of two taps picked up what lay under the finger on the page the first had opened. B26, `client/shared/aim`.
  - What a move takes off a step read as so much less to pay. B21, `client/encounter/chips`.
  - The Night Exchange's receipt said +12 and the purse had risen by 56. B18, `client/run/receipt-optional`.
  - A Rest heals 45 in 100, and from Act 2 on a closed case heals nothing: the act's card, the cot and the title say so. R34, `client/run/seam`, `client/run/title`.
  - Found by the new tests of the page, and mended the same day: the grey number for the turn after counted this turn's cards at Yes or No, a Drunk that wears off at the Judge's, and left out the Exhausted cards that come back in the Dead Letter Office; two men came in at once with no sign as Kid Donnelly climbed out. B5, B11, `client/truth/foretold`.
  - With Smoked Glasses on "At least −15" stood on the button, and nothing came off. B9, `client/truth/least`.
  - Where one card felled several men the last to go lay flat and slid 200 to 430 px along the floor, and guests who ran back into their looking glass ran backwards. `client/stage/film`.
- After 08:12, the rules' half. Each is a fault met in play or by the players' reading, and the test beside it stays:
  - Five cases gave more to whoever stayed in them once they were won: The Pot ($10 a turn), Dunphy's back room, The Funhouse, Around the Block, Five Chairs. With them a Quiet Job, whose whole fee came back once the man put down had got up again, and Down Number Nine, whose last men brought more health up with them. R8, `noir/staying`.
  - Kick Him When He's Down lost its two further hits when the first felled the man (R7), and a relic's damage was Soldier Dace's one hit of the turn, for a hit is an attack's in every fight. `noir/verify/break`.
  - Voorhees was Shaken, his sign said 31, and 20 landed: a room's sign says the blow that lands. The Last Rally, Benny's Envelope and The Undertaker hit on Hard for a card you play, and that card says so first. B6, B8, `noir/strikes`.
  - Fingers Farrow's number for the turn after counted a card he had yet to take. B5, `client/truth/foretold`.
  - From Act 2 on a closed case heals nothing on Regular either, and a Rest heals 45 in 100 on both: the wiki's answers say so. B23, `game/wiki-questions`.
- Still to come from the open list: a test that the card one touches is the card one gets by thumb (`client/encounter/thumb-row`, B27, belongs to C5), and whatever the last lines bring.

## 9. The suite as it stands

Measured on 25 December 2026, 07:31 to 07:56, at 8ee0535179, on one worker of eight cores with two test processes, in fourteen pieces one after another. The worker was not idle: its load was 7 to 14 all the while. On a quiet one the same suite took a little over eleven minutes the evening before.

| | Files | Tests as run | Lines | Minutes |
|---|---|---|---|---|
| `packages/client/test` | 233 | 3,154 | 31,614 | 14.4 |
| `packages/content-noir/test` | 93 | 3,319 | 25,687 | 5.6, with the next |
| `games/four-dollars` (`test`, `art`, `bible`) | 11 | 243 | 2,828 | |
| **All** | **337** | **6,716** | **60,129** | **20** |

The rules' half after the cleaning, 25 December, 16:40, on the same worker, idle when it began: `noir/` 41 files, 4,158 lines, `game/` 5 files, 930 lines, 527 tests together, 67 seconds, 53 of them `game/run-plan` alone (laying the plan out plays some hundred boards, which is the wiki's own work). Beside them stand 2,500 lines of `game/questions/`, one played proof for each answer the wiki gives (B23).

The page's half after the cleaning, 25 December, 17:38, on a worker that stood idle, six files at a time: `client/` 139 files, 729 tests, 10,986 lines, 58 seconds, none red. 1,050 lines of helpers stand beside them. Twelve files took five seconds or more. Five of these (`run/corner`, `run/page-keys`, `run/holds-say`, `run/first-of-two`, `run/on-offer`) wait for the same recorded pages, which the first of them makes in about 19 seconds; `shared/controls` presses every control of every page and takes 26.

The whole after the cleaning, 25 December, 19:33, at c3451f3979, on a worker that stood idle, six files at a time, none red:

| | Files | Tests as run | Lines |
|---|---|---|---|
| `packages/client/test` | 139 | 739 | 11,122 |
| `packages/content-noir/test` | 41 | 307 | 4,158 |
| `games/four-dollars/test` | 5 | 221 | 936 |
| **All** | **185** | **1,267** | **16,216** |

It took 1.9 minutes. A worker whose cores were half as fast took 2.4, and 3.8 to 4.3 with two files at a time.

Then faults of section 3, rulings and promises were put back one at a time, each as it was, and the suite was run on each. What stayed green had one of two reasons: its test had gone in the cleaning, or the test asked a small function and never the place that uses it. Each has a test again but one, B26: whether the page asks `shared/ui/aim.ts` before a press shows in a browser alone. So a test of a fault goes through the page or the engine as the player met it, or it holds the function and not the fault.

Its browser specs were counted in none of this. They were 53 files with 10,845 lines, and are 16 with 2,098. What went is asked of every page by the page's own round (`loops/page-run.ts`, `loops/resize.ts`), or shown without a browser by the tests above. What stays needs a browser to be seen:

- `gfx/input`: a real finger on a phone held sideways (`phone.touch`, `hold.touch`, `beside.touch`), a scry's card dragged (`scry`), a right click and a list that keeps its place (`peek`), the frame a blow is drawn on (`motion`), a window dragged on a 5K screen (`resize`), the ways to the wiki, a new session's stage, and a page without WebGL (`seams`).
- `gfx/drawn`: the words of every card and every lead at every size they are drawn, as they are and at their largest (`faces`, `largest`).
- `e2e`: the hand under a mouse, P6 (`hand`), a list of cards read at once, R41 (`lists`), sound that starts on the first press (`audio`). `act1`, `acts` and `site` are tools.

`YARD_FLAT=1` opens each without the drawn stage where that is not what it asks about. Without it a machine with no graphics card takes minutes over one; with it all 57 tests take six, none red (25 December, 17:46). WebKit is not on the workers, so `touch-webkit` has not run.

Beside them stood about 5,300 lines of helpers and fixtures that only tests use. Four tests more were skipped. The tests themselves take 25 minutes of one process, loading the files nine more.

The order for this pass speaks of 392 files and 80,000 lines. That is more than these three folders hold; with `packages/protocol/test` (53 files, 6,053 lines, 342 tests, 1.4 minutes), which plays on Harrow's cards, it is 390 files.

The twenty slowest files take 18 of the 25 minutes:

| | Seconds | Tests |
|---|---|---|
| `client/shared/undo-far.soak` | 137 | 2 |
| `client/encounter/announced` | 115 | 1 |
| `noir/upgrades` | 99 | 224 |
| `noir/verify-4a/enemies` | 95 | 17 |
| `game/run-plan` | 80 | 7 |
| `client/run/corner` | 79 | 7 |
| `client/shared/wiki` | 75 | 16 |
| `client/shared/replay.soak` | 69 | 2 |
| `client/shared/controls` | 52 | 1 |
| `client/encounter/rule-slip` | 34 | 50 |
| `client/encounter/icons` | 32 | 14 |
| `client/shared/card-names` | 28 | 10 |
| `client/stage/bodies` | 25 | 1,275 |
| `client/encounter/places` | 25 | 5 |
| `client/shared/undo-stops.soak` | 24 | 1 |
| `noir/act1-enemies-spine` | 23 | 57 |
| `noir/act1-leads` | 23 | 143 |
| `client/encounter/first-lift` | 22 | 21 |
| `client/encounter/first-step` | 21 | 10 |
| `noir/lints` | 18 | 50 |

Six of them hold a promise and have to get short, not go: `undo-far.soak`, `announced`, `replay.soak`, `controls`, `places`, `undo-stops.soak`.

## 10. Files this page does not name

No fault somebody met, no ruling and no promise was found that one of these alone holds. The cleaning can begin with them: read the head of each once, and what turns up gets a line above.

- `client/`: all 25 have been read and have gone, or stand in the lists above.
- `noir/`: all 15 have been read. `lessons` stays, for a lesson that something else solves teaches the wrong thing; the others have gone, or stand in the lists above.
- `game/`: both have gone. `game/run-plan` stays, the one place where the chances the wiki gives are held against the game.
