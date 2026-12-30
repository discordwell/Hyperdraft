# What the shell's tests of play keep

One line for each real bug, ruling and promise, with the test that shows it (docs/yard/TESTS.md, 25 December 2026). A number in
brackets is the owner's word in docs/yard/BRIEF.md; LN is the ledger's line. `gfx/` is `gfx/input/`: a real browser (`.touch` left off where there is one alone). The stage, the
drawing, sound, saves, art and the build have their own list beside their tests.

## A click never spends; what is pressed is what happens
- A press picks a card up, a second puts it back, never plays it (owner, 2026-12-24: "a click or a tap never spends a card"): hand-plays, hand-carry
- Two quick clicks on a card play nothing; the second press never meets the page the first one opened (Delve's trader took a card out for good, 2026-12-22): hand-carry, click-guard
- A press meant for one control never lands on the one that came up in its place (DONE became END TURN: 22 health, 2026-12-22): settle
- ... but a control he brought up himself takes his press at once (TAKE, START, CONTINUE went nowhere, 2026-12-22 to 24): settle, press-ahead
- ... however late it comes (the trophies' first press was lost for 0.6 s, 2026-12-23): settle
- One press takes one step, at Instant too (a double click on END TURN ended two turns, 2026-12-24): steps-once
- Enter on a button the mouse pressed does not press it again (RIDE ON a second time: 13 health, 2026-12-23): keys
- Space, which skips an animation, plays no card (three games, 2026-12-23): keys, gfx/hand-press
- A thing is bought or taken out by its button alone, not by the press that looks at it (2026-12-23): taken, take-out, gfx/lists
- The deck a card leaves opens at a press and can be backed out of (LN539): take-out, gfx/behind
- The price of taking a card out stands there before one is picked, and a card to be changed beside what it becomes (2026-12-22): take-out
- END TURN by finger with a card held first says what is true, then ends the turn (the run was lost, 2026-12-23): turn-ends
- A saved run is given up by two presses in the button's own place, never by a held key or a double click (owner, 2026-12-24): starts

## Playing a card (LN503: click then click, a drag, tap then tap, a finger's drag)
- Every way plays a card with a target: gfx/aim-ways
- A click on a word of a card is the card's (LN503): explain, gfx/explain, gfx/explain.touch
- With one foe standing, an attack let go over open ground hits it (owner, 2026-12-22): hand-plays
- The thing's own middle decides the place, wherever it was taken (5.148): drag
- What lights is where it goes; a card just beside a carriage was spent on a foe (Last Train, 2026-12-23, 24): hand-plays, hand-dropped, drag
- A card carried out of the window, let go over nothing, or taken by Escape or the other button goes home: drag, hand-carry
- A small slow drag is no click, a quick one is (2026-12-19, 2026-12-23): drag
- A card taken up by a click goes with the mouse, and the next click lays it down (owner, 2026-12-24), and the line of what to do next hangs over it and not behind it (a player by hand, 2026-12-28): hand-carry, gfx/carry
- A click on the page's own control while a card is up is the control's (RULES played the card, 2026-12-24): hand-carry, gfx/carry
- A click on a foe with a card up strikes him and opens no wiki page (2026-12-22, 24): explain, hand-carry, gfx/carry
- A card that needs a foe is aimed by an arrow from its place (owner, 2026-12-24): hand-aims
- A press is for the card that is seen there, though the row still moves (2026-12-24): hand-aims, hand-flies, gfx/carry
- A card that can't be played says why, on a word of it too (2026-12-22): tip, drag, gfx/press
- Resized while held, a card keeps to the pointer (T7-drag-resize): drag, gfx/drag
- UNDO brings a card home from where it lay (as asked, 2026-12-23): drag

## The hand
- The raised card covers none of the others, all show alike, and one goes along card by card (owner, 2026-12-23): hand-row, hand-raise, hand-over
- A card that flies home is seen once (2026-12-23): hand-over
- The card under the pointer stays there while cards are drawn and played (owner, 2026-12-23: "Beast was particularly susceptible"): hand-row, use-row, gfx/hand
- Fifteen cards: each in sight, read and played by pointer, keys and finger (T3-hand-fan): hand, gfx/hand
- In a game that keeps places, a card gone leaves its place empty (a stranger, 2026-12-24): hand-places
- A card put back by a key keeps the focus, and is not read for ever (Last Train, Pelagic, 2026-12-24): hand-back
- A game's own hand is played by the same keys: hand-keys
- The hand lies as the player laid it, over a play, a draw, UNDO and a reload, but where the rules read its order (owner, 2026-12-25), and a card keeps the width its name needs (Last Train's phone, 2026-12-26): hand-order
- A card shown as a strip of itself in a full row is whole once it leaves the row, thrown or held (the owner's trailer, 2026-12-26), and says its name in the row, however little of it is in sight (a hand of thirteen on a phone, 2026-12-28): hand-whole
- The card one keeps has a place beside the hand and is dragged there and back (owner, 2026-12-25): hand-side

## By finger (DESIGN 1.1)
- The page neither pans, zooms nor selects under a finger, and a list still scrolls: touch-page, gfx/drag.touch
- A drag the browser takes away puts the card back; a wide hand slides and still lets a card go (the Beast's phone, 2026-12-22): drag, gfx/drag.touch
- A finger that lifted a card opens no words over it (2026-12-19): drag
- A card dragged on a page that lies sideways in a phone held upright goes with the finger to its end (Pelagic, 2026-12-26): gfx/framed.touch
- A finger aims at what it is on (2026-12-24): drag
- Two quick fingers are two taps; no tap is pressed again later (a new run began, 2026-12-24): each-finger, gfx/each-finger
- A held finger reads the cards it passes, on a busy page too (2026-12-23): finger-read, tip-touch
- With words open a tap on open ground only shuts them, on a button it presses, on a thing one takes it reads (five games, 2026-12-28): tip-touch, gfx/tip.touch
- A tap on an underlined word of a card on offer explains the word, 20 px round its middle, and the tap that shuts it takes nothing, on a control pressed whole too (seven games, as asked, 2026-12-28): tip-touch, gfx/explain.touch
- A hold reads and never presses, whoever sends the click (2026-12-20, 24): tip-touch
- ... a card that lies in a slot too, which its hold took back unread (2026-12-24): tip-touch
- A tap on a word of a card in an opened deck picks the card (the Beast's shop, 2026-12-22): tip-touch
- LAND's look ends with its words (2026-12-24): tip-touch
- A tap on a busy page is still a tap (2026-12-20, 23): tip-touch, click-guard
- A tap in the foe's turn ends the replay and goes on to its control, never ends the next turn (three games, 2026-12-19 to 23): replay-tap, gfx/replay-tap
- END TURN pressed twice does not run the foes' turn past him unseen (2026-12-23): replay-tap

## Words
- A thing inside another opens its own words and gives them back (T7-tip-nested); no words open under a still mouse (T7-tip-on-open), over a replay (T7-tip-press), or stay when their thing has gone (T7-tip-orphan): tip
- Words cover neither what they are about, the cards beside it, nor what else may be pressed (the Beast, delve, last-train, 2026-12-21 to 24): tip-clear
- A right click holds an explanation, three deep, and one press outside closes it and does nothing else: explain, gfx/explain
- A right click on a card shows its upgrade (LN528), on any part of it, and on a phone by a hold: explain, card-part, gfx/explain, gfx/explain.touch
- A card held on a phone is read once: its note stands beside it and does not say its words again, and the better card in it says that it is what this one becomes (players by hand, 2026-12-27): gfx/explain.touch
- "Right-click to keep this open" stands until it has been done once (as asked, 2026-12-23): tip-held-once
- In a held explanation a finger's tap opens the word on whose line it lands (2026-12-23), and one that rests between two lines opens none (a player by hand, 2026-12-28): explain
- A click on a thing or a word opens its page of the wiki over the fight and back to the same moment (owner, 2026-12-19, LN496): gfx/wiki, gfx/explain.touch
- The rules are one press away on every page (owner: "I should be able to ask it"): rules-reach
- A foe stands with its limbs wherever a page shows it at rest: the wiki, the last runs (readers of a game's pages, 2026-12-27): wiki
- The speaker of a page without a corner lies on nothing else one presses there (players by hand, three games, 2026-12-27): gfx/speaker.touch
- What tells a player what to do says "Tap" to a finger and "Click" to a mouse (as asked, 2026-12-23): hand-words
- The story marks no term (2026-12-22): story-words
- Names on names every glyph (T7-shell-words, T7-unread-name): words
- The text at Largest reaches every page and every card (2026-12-24): text, card-larger, largest

## Cards and plates
- A card's words are never cut, and the fit settles (a page went blank, G2-fit-rest; the Beast, 2026-12-22): card-fit, card-fit-ends
- A card with no words keeps its picture where the words come first (Only Skating's wiki, 2026-12-25): card-fit
- A card's name stands whole; no word broken where it fits (shell-mend 2026-12-20, Mothlight 2026-12-25): name-phone
- A card and a plate say what the engine says, by the page's contract: parts, controls, gfx/contract
- A card drawn as it would become marks what is new (LN528): card-was
- A list shows every card at once, equal ones once, and the large one beside it (as asked, 2026-12-23): cards-beside, take-out
- A card of two places is as wide as two (2026-12-24): take-out
- Cost, name and picture where cards cover each other (owner, 2026-12-23): card-brief
- One size of words for a game that asks it (as asked, 2026-12-24): card-one
- A face is measured once at each size (each card played stood still, 2026-12-23): card-once
- A picture shows as soon as it comes (Delve's lesson, 2026-12-23): card-picture; gfx/line-down once the line is back
- A state has no count, a bonus says what it adds (T5-status-count): status-shown, fold-statuses

## The way back (owner, 2026-12-24: "much more generous in regular mode, basically all the way up to the last act boss")
- On Regular to the last act's boss, on Hard to what showed something; the same luck comes again; a lost run counts once: way
- It is kept over a reload and by a newer build (2026-12-24), whole where no page shows what that build does otherwise (33 of 37 runs, 2026-12-25): way, way-newer
- Its list: pointing shows, a press goes, and forward again: lines, way-back, gfx/way-back
- ... and in a game with rules of its own it names every turn, and UNDO at a stop leads to where one came to it (three players, 2026-12-27): run-rules
- UNDO works at the first press while the play still plays (three games, 2026-12-19): undo-live, gfx/replay-tap
- No grey UNDO on the last page of a won run (two games, 2026-12-27): fight-ends
- UNDO says what it took back, in words (T7-undo-said, T7-undo-start): undo-said, undo-words, did
- One press takes back one order, not half of one (2026-12-21); a part of a page is a page (2026-12-24): undo-span, undo-part
- Undo on Hard takes back only what showed nothing; a step taken again lands where it did: undo.soak
- Undo's keys: Ctrl+Z and Command+Z (owner, 2026-12-22): keys

## Runs, pages and layers
- Regular, Hard and the Tutorial are one press from every title (owner, 2026-12-24), in his words (asked, 2026-12-24): starts, tutorial, gfx/guide, gfx/title-fits
- A run begins on the newest build (the owner's evening, 2026-12-23): newest, gfx/newest
- ... and one build is one build, whichever place its files come from: newest
- The run shown on the last page is the one that begins; the next is one press away (2026-12-22): next-run, again
- Wins in a row (owner, 2026-12-22): past, past-parts
- The title says where the run that waits stands and that it is on Hard, and how far a lost one came (players by hand, 2026-12-27): run-rules
- The turns of a kept fight add up to what it cost (somebody new to the page, 2026-12-25): kept
- A run that goes through releases is kept as it was played, every stop of it, in every game the shell draws (players of four games, 2026-12-28): kept-release; Harrow's: packages/client/test/shared/kept
- Every game is played to its end where the browser forbids a page to keep anything (HOLD FAST's page was empty as the run began, 2026-12-29): kept-release
- A run that has ended is had from every game's title until another is begun, won or lost, on a desk and a phone, though its page was closed before it was kept (HOLD FAST's lost runs were not, 2026-12-28): kept-release
- ... and one begun on a build that told none has the maps and the fights of what came before (2026-12-28): kept-late
- A browser that is full loses the story of a run and never the run (as asked, 2026-12-28): kept
- Where the lost fight can't be begun again a sentence says so, on the last page and the kept one (as asked, 2026-12-28): lookback, kept-page
- The deck of a kept run has every card as that deck had it at the end (a player by hand, 2026-12-28): kept
- Both cards of a pair stand among those offered, a card made better by one raise of two levels at the level it had, and one that came better than it lay in a shop is framed as taken (players by hand and one game's lead, 2026-12-28): kept, kept-page
- Each thing bought in a shop has its own price on a kept run's page, and the sum of them last (a player by hand, 2026-12-28): kept-page
- After an upgrade the card that got better is seen as it was and as it is, and in no fight (players of two games, 2026-12-28): better
- A card that was out of the last fight stands after the others in a kept run's deck, under the game's word for it (two players by hand, 2026-12-28): kept
- What "Why did I lose?" found stands on the lost run's last page from then on, a new build between or not (the owner, 2026-12-24; a player by hand, 2026-12-28): lookback
- What it has found before it is whole stays when its page is left, and it goes on from there for whoever opens it again, the kept run's page and the last page alike (a player by hand, 2026-12-28): lookback. That the whole of it takes a minute and a half at most is kept in packages/lookback/test/asks.test.ts
- A won run's ending is reached again (G2-won-reload): won-reload
- The end of a fight is seen where it happens: what lay on the table goes with the blow that decides it, and a run that is over says how on the same page before another opens (the hand and END TURN stood four to six seconds under the last blow in five games, and that the run was won came after a story, 2026-12-27; 5.228): fight-ends, gfx/fight-ends
- The Tutorial leaves the saved run as it was: tutorial, coached, boards, gfx/guide
- The lesson's box stands beside what the foe is about to do (a phone, 2026-12-23): boards
- However long the lesson's sentence is, SKIP lies clear of the corner's signs and leaves it (somebody new on a phone, 2026-12-27): gfx/lesson-skip.touch
- A lesson never waits behind a page for good (2026-12-24): lesson
- An introduction of pictures goes on by mouse, key and finger, and by itself once only (5.24): intro, intro-phone, gfx/intro
- No key and no press reaches the game under a layer (T7-intro-keys: 70 to 54 health; G2-drawer-inert): keys, escape, inert, intro
- The map can be pulled up over any page, the offered cards in sight beside it (owner, 2026-12-24): corner, offered, gfx/corner
- The sign of what is open says so and leads out of it, and no UNDO hangs over it (three reports, 2026-12-24): corner
- Every path and stop of the map is seen ahead (5.27), and leads to the wiki: run-map
- A deal is played for its run alone, and is that deal again after a reload (Only Skating, 2026-12-23): deals
- A look at the draw pile is answered, by tap and by drag, and never locks the fight (2026-12-20, 24): sort, sort-tap, sort-away
- ... and stands on the page with all of its cards, from nine on too (2026-12-24): sort-tap
- What waits for a phone or a larger window is drawn over the page, which stays (2026-12-19), and never tells a phone on its side to turn (2026-12-20): ask-over
- A list ends on a whole row, and its arrow never sends the page round (blank pages, 2026-12-21, 23): scroll-more, gfx/rows
- The arrow under a list leads back to its beginning from its end, a finger that begins there takes the list along, and a list too little over its room for an arrow hides nothing (players by hand, 2026-12-28): scroll-more, gfx/rows
- A page whose drawing threw says so and goes on in the run (a stranger, 2026-12-24): stopped, gfx/stopped
- The game stands still under a menu laid over it: held
- The page of a step that is left stays until the cut (2026-12-03), and every replay ends on the engine's view: replay-screens, replay.soak
- A blow is the act of the foe that struck (the gold King, 2026-12-24): whose-act
- A turn taken back whole was never played: turn-back
- The whole screen is left by one Escape; a volume is set where it is let go: screen, settings, gfx/settings
- The question a game has answered gets its author's answer (2026-12-22): questions

## A slow line (the owner's, 60 to 90 KB a second)
- What comes next is fetched nearest first, a few at a time, and never while the page waits for its own; a line that dropped goes on where it was (2026-12-22 to 24): art-ahead
- The story's pictures come before all else, and none is fetched twice (2026-12-24): art-ahead
- A picture on its way shows its drawing or its small copy, never an empty box, and is there in the first frame once it is here (2026-12-22, 23): art-coming
- A drawing's own pictures are files beside the script, and one that did not come is asked for again (2026-12-22, 23): art-held
- The wiki and the stage come behind the title and the story, and whoever gets there first is told so (2026-12-22 to 24): later
- The home screen's icon waits for the page's own files (2026-12-24): home-screen

## Round the page
- An icon stands inside the circle a launcher cuts (2026-12-20); a game's own picture is its icon, and the letter stands where there is none; a link shows name, line and picture: home-screen
- The dev server serves the page again once a game that threw is mended (2026-12-23): home-screen
- The page does not wait for the graphics card to give a figure's picture back (after the owner's Mac stood still at the press on HARD, 2026-12-25): stage/read-back

## Only a browser shows it
- A press still down as the page changes does nothing to the page that comes (2026-12-23): stands-still, drag, touch-page
- A whole run played from the title by the page's own controls, on a desk and by a finger alone (LN472): gfx/phone-play, and `yard playable`
- Nothing pops in at a fight's start (5.13, 5.16), nor while the window is resized (5.13): gfx/start, and the resize sweep of `pnpm gfx:input` (loops/resize.ts)
- Every page uses the width of his window (owner, 2026-12-22): gfx/wide
- A page opened again answers (ADDENDUM-560); it starts before the build's file answers (2026-12-09): gfx/again, gfx/build-file
- A game's files come from a second place, and from its own where that fails: gfx/elsewhere
- The stage comes back when the phone gives its graphics back (2026-12-22); a replay draws the same twice; without WebGL the 2D stage draws: gfx/graphics-back, gfx/stage-contract
- No sound before a press, none with sound off; a press is heard before the page draws: gfx/audio, gfx/touch-sounds
- What a click began is one click, though its face is drawn anew: gfx/kept-click
- What the wiki reads off a page is what stands there (2026-12-24): gfx/lit, gfx/wiki-tall
- Nobody the wiki may not name yet leaves a fight's badge there on its own (a player by hand, 2026-12-28): wiki-pages
- On the lit page a press opens the page of what is seen there, never its neighbour's, and a foe only crossed answers nothing (a player by hand, 2026-12-28): gfx/wiki-lit
- The plan of a run says the chances of the way he set (2026-12-23): gfx/plan-page
- Each view of the plan opens at its first line (a player by hand, 2026-12-28): gfx/plan-page
- The checks that read a page name a fault that is planted, words over words, a sign over what one reads or presses and what runs off the page among them (TESTS.md, 2026-12-25): gfx/readings, gfx/card-manners, gfx/explain-walker

## Before the script, and how a page turns
- The title and each page of the opening story stand before the script as the script then draws them, in the windows most play in and between (one title stood bare until it came, 2026-12-23): early, early-story, gfx/story
- The title asks for nothing but its own pictures and letters first (one brought every picture behind it and stood after 10 s, 2026-12-24): early
- A phone held upright shows the game's page there, no bare one (2026-12-23), its sentence without the marks of its stress (ADDENDUM-776): early
- On that page name, sentence, picture and buttons stand one under the other, and every word can be read (a figure stood before one game's sentence, another's button was dark on black, ADDENDUM-776): gfx/upright.touch
- The title offers what the store would: a run to go on with, none that was lost, a won one never as a run to give up (2026-12-22), Regular, Hard and the Tutorial in one press (owner, 2026-12-24), Hard where he played it last: early, gfx/early
- A press on the title goes with him where the page loses its script and loads itself anew: the run he pressed for begins, and one that is saved is asked about first (a first visitor on a bad line stood on the title again, 2026-12-29): lost, gfx/early
- Under CONTINUE stands where his own run is, before the script too (one game said "Act 1, day 1, 80 health" of every run, 2026-12-26): gfx/early
- A press before the script is kept, the last of two, and begins what it says (HARD was lost, 2026-12-23); one under way as the script comes too (3 of 3 lost, 2026-12-24): gfx/early, gfx/whole
- Two quick presses give up no saved run, turn one page and press nothing on it: gfx/early, gfx/story-planted
- "The pressed button fills from left to right" (the Mac, 2026-12-24), by what is still to come, the fight's stage too (full 6 to 10 s too soon, 2026-12-25), and never goes back: press-fill, turn, gfx/whole
- A title's pictures and letters are asked for before the script (it stood in blurred copies until that ran, 2026-12-24); on a slow line the script's files come first (whoever pressed waited for both, 2026-12-24): early
- With those files go the letters of the next pages, what a run's first page needs besides, and which build stands there, each asked for once (1.1 s, 0.9 s and a way there and back, 2026-12-24): early, first-files
- A second visit's title answers a press: the import map is in the page before any file (2026-12-24): early
- A word waits for its own letters and never changes under his eyes (2026-12-23, 24); a title its script alone draws says its name in them: early, waiting
- A drawing keeps what its parts name of one another, and a game's own sheet its place (2026-12-23, 24): early, gfx/early
- The page's own start loads no stage, no wiki and no 3D (a second of the owner's line, 2026-12-22): first-script
- The story comes before the script, each page once its picture is here, and after five seconds in its small copy, never in an empty box (the Mac, 2026-12-24): gfx/story-planted
- On a slow line neither the run nor the tutorial comes later for the story (up to 8 s, 2026-12-25): gfx/story-planted
- The script takes the story over on the page he is on, and no pixel moves; not before it can draw the next one (four seconds of words under a dark window, 2026-12-25): early-story, turn, gfx/story, gfx/story-planted
- A press made just as the script comes leads on from the page he was on, in a game too that has each picture seen first (lost on a phone, 2026-12-25): gfx/story, last-train/opening
- The page before the script goes though something comes and goes on the script's alone (a cow that chews never did, every other visit, 2026-12-25): gfx/story-planted
- Nothing of the run's page comes over the story that covers it (dark for half a second as the script came, 2026-12-25): gfx/story-planted
- The run's page is painted under the story a little with each picture and is whole as the story goes (2.3 s without a picture after HARD, the owner's Mac, 2026-12-25): under
- SKIP, Escape and the last CONTINUE are kept until the run is there; SKIP waits for no picture of a page he left (2026-12-25): gfx/story-planted
- A press before the script is heard at once, by the game's sound for it, and never late (two games, 2026-12-25): gfx/story-planted
- A story that is another one in another run waits for the script; who has begun a run before is told none: early-story, gfx/story-planted
- "Nothing is shown half" (the Mac, 2026-12-24): the page he leaves stands until the next has its pictures, five seconds at most, and takes no press: whole, turn, gfx/whole
- A page with nothing on it is never shown, and has its five seconds from when it has something (HOLD FAST, a first fight, 2026-12-24): whole, turn
- Nobody waits for what he does not see: a covered stage, the pictures of blows to come, a page he has seen (2026-12-24): whole, turn, gfx/whole
- UNDO waits for no picture (five seconds in a shop, 2026-12-25) and goes by a plain turn (2026-12-24): turn
- What a game says a page needs is fetched in its order, and the page before stands meanwhile (START led to a bare page, 2026-12-23): turn, whole
- A fight whose stage is on its way keeps the page he leaves alive, however long, and never a page that says it loads (2026-12-24): turn
- The page that goes is seen going, whole, over the one that comes, which takes his press at once (2026-12-23): gfx/turn
- A press made while a page turns is one of the page that comes; the second of two quick ones is not (2026-12-23; every one was lost again on 12-27): gfx/turn, click-guard
- A turn is heard, and the next page begins, when that page is on the glass (2026-12-23, twice): turn
- A page that comes before the browser has its picture is drawn as itself and not as the one that goes (a fight stood in the dark, 2026-12-27): gfx/turn
- A turn's moves leave the page that goes alone, and do not run twice (2026-12-23): turn, gfx/turn
- No turn at Instant, with the motion off or in a game that has none; one page takes the place of another in the middle of a turn: turn
- A card or a thing on offer has the number of your cards its words speak of and says which they are, one your things make better names them, and one whose words name nothing you have shows none (the owner, 2026-12-28, BRIEF 5.237): `works-with.test.tsx`
