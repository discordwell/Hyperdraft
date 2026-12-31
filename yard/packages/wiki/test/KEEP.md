# What these tests keep

One line for every real bug, ruling of the owner and promise that has a test here, with the file that shows it
(`docs/yard/TESTS.md`, step 1). Rulings carry their number in `docs/yard/BRIEF.md`. A test that shows none of these lines
is not worth its time. The words of a page are read by somebody, not by a test.

## The wiki in the game (`entries/`, `entries.test.ts`, `find.test.ts`)

Of every game, by one test that goes through its whole wiki as its page reads it: `entries/holds.ts`
- Ruling 5.143: every card, relic and foe is there, once, and every name leads to a page that is there
- Ruling 5.95: every foe says what it is, what it does and when; the turns told are the turns played, on other luck and on Hard
- Nothing that is still a surprise is named out loud
- What a player types finds something open from the first; each question typed as it stands finds itself (2026-12-24, Harrow's "How do I beat a boss?" opened somebody still ahead)
- What somebody new types on his first evening opens on its answer (2026-12-24, 20 of 63 lines did not): `entries/four-dollars.test.ts`
- A thing renamed is found by its old name (2026-12-24)
- One thing is one entry (2026-12-24, the search found The Steakhouse twice); no number is NaN (2026-12-24, "lose NaN health")
- What a foe loses is called what its game calls it (2026-12-24, "8 health" over a thing with none)
- Every word opens on a plain sentence, in the games that have come so far (ruling 5.84; 2026-12-24)
- The file is small enough for a slow line

The file itself: `entries.test.ts`
- A file of another kind or a newer one is not read, and an older one lacks nothing (2026-12-24, a game's own list of words was dropped)
- Every entry has a web address that leads back to it; one that has moved leads on (2026-12-24, a sign led to a page that was gone)
- What waits opens by the act reached or by who has stood there, a secret by neither
- A name a card and a foe share leads to the foe in his own fight (2026-12-24, Harrow)
- A name of somebody still ahead is no link (ruling 5.143)
- What a turn takes counts every blow of it (ruling 5.95)
- A line said of one card is not read as said of its neighbour (2026-12-24, "It counts the Hype you have")
- A file that leads nowhere says so, a line for each fault; so do a game's hints
- A fight told as an event, and a foe whose blows hang on what is played, have no table of turns
- One that comes into a fight has its turns there (2026-12-26, the Doorman's page had no hit on the turns he throws a lock)

The search (ruling 5.138: "I like search features"): `find.test.ts`
- A name is found whole, by its beginning, with a slip, without its article, and by the player's own word for it; whatever else stands beside it (2026-12-24, "goon turn 3" found nothing)
- Whoever is named comes before any question about him (2026-12-24: "who is wheels", "how do I beat the town clock"), and a question before what only shares a word with it ("chance of a rare card")
- A sign is found by how it looks and by what it means (2026-12-24, "what does the snail mean", "two arrows in a circle"; 2026-12-25, an arrow up and one down were one thing)
- "Which cards have a key" is answered with the cards (2026-12-24), a way of an event by its name (2026-12-24, "down the stairs")
- Nothing found is told apart from nothing asked

## A game's terms (`terms.test.ts`)
- A word is marked where it is said and never inside a name or the game's title (2026-12-19, "Behind the Wall" gave wall, "Stubborn" was never found; 2026-12-22, "Grows" stood cut to "Gro")
- A page says who makes a thing and whom it is given to, each once (2026-12-19, a hero's status told as a foe's; 2026-12-21 and 22, a name twice)
- A game's client can take the terms: nothing of node or the sim is behind them
- A text is looked through once, whoever asks again (2026-12-23 and 24, at every step of a play)
- A figure on a term's page is one its rules, cards or prices say (the Beast's "3 health for each bar short", where the rule says 2)
- A meaning that names a thing makes no sentence with "if" (2026-12-11, "If Mr. Ashworth's letter when the fight starts")

## What the site's ask box reads (`ask.test.ts`)
- Nothing that is held back is in its open pages: the last act's foes, those of an earlier act where the game says so, what one comes back as (2026-12-22)
- Every link leads to a page of the file, and none stands on a word inside another name (2026-12-19 and 22, "Duck Away" linked the card Duck)
- A foe's page says its own rules and what the game's data has on it (2026-12-22, the Grey Man), a card's what its game's module says it costs (2026-12-22)
- A card begins at the tier a run has it at (2026-12-23)
- A player's own words and questions stand on their page, and none for a page that is not there
- A game that writes its own file has that one; a game with no terms has none

## What a page says of a foe (`foes.test.ts`)
- Ruling 5.95: in what order its moves come, with the odds where they are picked at random
- The health it has, from the least to the most, on Hard too, and never one no fight gives (2026-12-22, 22 said and 33 met)
- What a move does on Hard (2026-12-22)
- Where its fights have it start (2026-12-23, Only Skating's Lord Alabaster), on Hard alone too (2026-12-23 and 24, two wikis did not build)
- A first pick has odds of its own (review R37, 65 in a hundred said of an even chance)
- A move that grows is told once, with its step and its end (2026-12-23), one that several share once (2026-12-24), one that only the fight sets is told as that (2026-12-21) and not twice (2026-12-22)
- The sign of a hit whose size the game works out in the fight shows no 0 (2026-12-25, Moult's Stag)

## The checks that hold a page to the game (`checks.test.ts`)
A page that is wrong fails and one that is right passes, a few cases for each kind of claim:
- An order, an opening, odds, a swap (review R35), where one starts, and a rule that puts a move in, against fights that are played. Each of these once failed a true page: a move the fight set (2026-12-22), an order that begins after the last turn played (2026-12-23), a move put in by a rule (2026-12-22 and 23), a swap into a move it also has
- Every move stands on the foe's page, in the kit's words or the game's own (2026-12-22, seven foes; the King), a growing one at each size (2026-12-23), several at once by name (2026-12-24)
- What a later act brings stands behind the press
- What a step does when it fills (review R33), a link that leads nowhere (2026-12-22, an escaped anchor), two cards of one text that do different things (2026-12-22, Closing In)

## The pages on the site
Of the first game: `build.test.ts`
- Its wiki builds with every check holding, has a page for every card, relic and foe, and works from any path
- What the player reads tells no history of how it was made (the owner, 2026-12-06), and the build's report is no page of it
- Every rule in force is told, with the figures its design states; `data/rules.json` is the bible as it stands (Harrow's lead lives by these numbers)
- The manual quotes every rule, names nobody met only after Act 1, and stays under 12,000 words (the owner, 2026-12-03)
- What a fight pays is what the game pays (the wiki-v2 look: the last boss "paid" gold and a relic)
- The page does not move as its letters come over a slow line (2026-12-23, the whole page rose by a row two seconds in)

Of any game: `pack.test.ts`
- A new game's wiki says nothing of the first game's (HO-B), and passes its own checks
- It speaks in the game's own words, of its own statuses, its own tuning (2026-12-21) and its own prices
- Of a foe no run meets any more, and of the fight that holds him, nothing is told (2026-12-25, the Beast's wiki was not built)
- What an act holds back stands behind a press, from the act the game names (2026-12-22, Pelagic); with the last act left out nothing names it (Last Train); a rule or a flag that gives the end away likewise (2026-12-22 and 23)
- Whose work a game takes from is credited, with the licence at every foot (SCP's, B5.26)
- A foe's and a relic's own old name finds it in the site's search, and stands on no page (2026-12-24)
- A word's explanation can be opened, held, and the word inside it opened
- A game that names its letters is set in them on the site, with their licences, and asks no other site for any (2026-12-31, three wikis asked Google and a fourth brought none)

Pictures: `pictures.test.ts`
- No frame stands empty where the game draws a picture itself (2026-12-21, 22, 23: four games)
- A small frame has a small picture (2026-12-23, 24 paintings on one front page), and a picture is made once (2026-12-23)
- A file that is only a pointer to a picture is none

Examples: `examples.test.ts`
- Ruling 1.7: every worked example is played on the real game and holds; one that says it wrongly fails
- An example's page says nothing twice (2026-12-11), and names cards and foes as the screens do (2026-12-22)

## The page a run is planned from
Ruling 5.103: every card with its upgrades, what each stop gives and how often, the odds of having met a thing by any point, no strategy, surprises behind a press.
- Its chances are the chances of real runs, against runs rolled out one draw at a time: `plan-odds.test.ts`. Each of these was wrong once: what is left comes last (2026-12-22, Delve!), what was shown waits for the next act (2026-12-22, Only Skating), a rare that is left comes after the others, two relics that never lie in one choice (both 2026-12-25, Harrow), a thing listed for no act (2026-12-22), one that waits for a stop (2026-12-22), a pool with many sorts, which took 47 seconds (2026-12-22)
- It says what Hard changes, and no chance on Regular alone (2026-12-22 and 23): `hard.test.ts`
- What a boss heals is the act's own (2026-12-22): `hard.test.ts`
- Who waits in an act that is held back, a stop the map hides, a surprise: behind a press, and in the script not at all: `plan-page.test.ts`
- The list does not change its order before his eyes (2026-12-22), and the page answers while its script works (2026-12-23 and 24, up to 23 seconds), in a browser that lets no worker begin too: `plan-page.test.ts`
- Every number can be read on its ground, in every game's colours (2026-12-22, 2.2 to 1): `plan-page.test.ts`
- A stop the game keeps apart is one (2026-12-23), a stop hidden by the map may be any of what it is: `plan.test.ts`

# The wiki and the runs kept, in the shell (`packages/shell/test/`)

The rest of the shell's tests have their own lists beside them.

## The wiki over the page (ruling 5.141)
Its corner and its key: `wiki-key.test.ts`
- W opens it at a tap and shuts it at the next; held down it is only a look
- A tap on a slow machine leaves it open (2026-12-24, two games: it opened and shut again)
- It opens over no list of UNDO, and waits for a page that is still coming (2026-12-24, it opened at how to play)

The page it lights: `wiki-lit.test.ts`
- A name covers no number, no sign, no card and no other name, stays on the page and at its own thing (2026-12-24, five games)
- On a run's map each stop says what it is, on a phone too (2026-12-24, two games' maps as they were drawn)
- Each foe and each kind of thing is named once (2026-12-24, three foes six times), and what says its own name is not named again
- An answer hides neither its thing nor lies under the signs in the corner (2026-12-24, "12 health" could not be read)
- The page stands whole beside the shelf at every size of the words, and the names on the shelf grow with them (2026-12-24, a stranger on a phone)
- What comes to the page after the wiki opened is lit (2026-12-24), and so is a thing that has moved (2026-12-24)
- A card has the face it has there (2026-12-24, a hand shown as if raised once); a pile is never told in the order it is drawn
- A press before the wiki's file has come waits for it (2026-12-24)

Its pages: `wiki-pages.test.tsx`
- What one searches for stands apart from its namesakes (2026-12-24, three rows said "Squid"); what is on the lit page comes first, and what the page says of it now before the rule
- Nothing that is still ahead is named by the page of the words, a list or the search (2026-12-24, two games)
- BACK leads back to the lit page (2026-12-24, somebody new), and an Unknown stop to the events that can stand there (2026-12-24)
- An event's ways stand on its page, a price told from a gain (2026-12-24, "30 gold" was both), a game's own cards and pictures in every page
- A foe's next turns are those of the fight it stands in (2026-12-24, 23 told as 3), all of them (2026-12-24, one turn was told), and what a turn takes counts a blow that is luck and nobody who is not there yet (2026-12-24, three foes)
- What is said in a list is whole sentences or nothing (`docs/yard/HIS-WORDS.md`); a word's rule is told once (2026-12-24)
- The page a run is planned on can be read on its ground (2026-12-24)
- What stands on the page now is there as a list too, with the numbers it wears (2026-12-24, "You 6" over "Health 47 of 64")

A game that has a page of its own by copying the frame: `frame-alone.test.ts`
- The frame's folder needs nothing of the shell but what it says; no game's look for a plain button or a sheet falls on it (2026-12-24, twice)

## The wiki of a game without the frame
- Its panel has a page's picture and its makers, one place at a time (2026-12-22, a page opened out of sight under an answer), the reason an action was refused, and the first fight's guide points at what its words ask for now (2026-12-22, a fresh player on Hard): `wiki.test.tsx`
- A foe's page says the numbers of the run that is played (2026-12-23, 16 beside a foe about to hit for 18): `wiki.test.tsx`
- A question goes to the site's model only on the site's pages, and a lost answer or a lost file leaves what the wiki itself says: `wiki.test.tsx`
- Once a question is asked by a finger, the phone's own keyboard goes and the answer is seen (2026-12-22): `wiki.test.tsx`
- A question in a player's words finds its page: a name before a word inside it (2026-12-20, Break Guard gave Guard), "how does it work" no term Work (2026-12-21, 189 pages of 190), who gives and who gets (2026-12-20 and 21), and what no page says is told as that (2026-12-22, 13 of 15): `search.test.ts`
- What waits for a later act is told by its act alone and opens as the run comes there or its foe stands in a fight (asked for 2026-12-22; "how much health does the drowned queen have" was told what health is): `wiki-held.test.ts`

## A press goes where it was meant
- One made as the page turns is the next page's (2026-12-23, it was lost), also under the picture of the page before (2026-12-24), and is nobody's where it was not meant: `kept-press.test.ts`
- Of quick presses on UNDO every one counts (2026-12-24, five of six), and a sign that opens over any page opens at once (2026-12-24): `kept-press.test.ts`
- A tap or a click on a card is that card's, though the row moves or its large picture comes up under it (2026-12-24, twice): `kept-click.test.ts`

## Runs kept in the browser (ruling 5.147: "store run histories locally but only on demand")
- An ended run leaves its mark; the whole of it stays once its player keeps it, and nothing kept is ever sent: `kept.test.tsx`
- What lay in the browser before counts as kept, and keeping one throws none away, also where there is no room: `kept.test.tsx`
- It is told fight by fight, as far as this build can step it (2026-12-24, a fight of many turns had one empty box), else at least with what its last page showed (2026-12-25): `kept.test.tsx`, `kept-page.test.tsx`
- It is told once the line is back (2026-12-25, never until the page was loaded anew): `kept-telling.test.ts`
- What a fight cost is called what the game calls it (2026-12-25, a ship lost "health"): `kept-page.test.tsx`
- What a piece on offer goes with is read from the words of the two, and from no list of ours (the owner, 2026-12-28, BRIEF 5.237): `speaks.test.ts`
