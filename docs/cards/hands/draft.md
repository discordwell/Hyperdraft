# draft: what new players ran into, the worst first

Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.

- D = draft-desk: knows card games, at a desk, Regular and then Hard
- W = draft-wiki: reads the wiki first and plays to win, Hard and then Regular
- P = draft-phone: on a phone held sideways, Regular and then Hard

## WRONG

### D3 WRONG: the note "Put a card on the bottom" lies over the right-hand card of my hand
where: match 1, first hand, picture 038
did: kept my second hand of seven
expected: all seven cards free to look at while I choose one
saw: the note covers the upper right corner of Reflector Mage, where its cost is printed

### D6 WRONG: the number that foretells my life lies on top of the lamp
where: match 1, turn 6, picture 059
did: pressed "All attack" with Restoration Angel and Archangel of Thune
expected: my "20 -> 23" to stand free, as Ada's "17 -> 11" does at the top
saw: the green "23" is printed across the lampshade beside my life

### W5 WRONG: "Pass to Cleo" did not pass the cards on; the page says the server does not answer
where: match 1, draft, second pack, second two cards, picture 034
did: pressed Verdurous Gearhulk, Thragtusk and then the green button
expected: the next hand of cards, as every time before
saw: at the top "The server does not answer. Try again."; the pack still lies there, and the two cards I took are grey without a picture in the row at the bottom
later (picture 036): a second press on the button passed them on, and the count of my cards went from 16 to 18; the two cards are still grey without a picture
later (picture 040): after the page was loaded anew both cards have their pictures
**looked up:** the lead: the players' server was started anew at 23:04:07, that second; a deploy does the same on the site. The refusal and its words are right. What stands: a picture that could not be fetched once stays a grey tile until the page is loaded anew. Ask for it again after a moment (shared: every game's pictures), with a test. P5 is probably the same (look at the time).
**looked up:** the server was started anew that second (23:04:07); its words were right, and pressing again worked. What stays of it is P5.

### W6 WRONG: On the deck page the big button and Ada's head lie on the text of the two last cards that are left out
where: match 1, deck, picture 050
did: took the last two cards; the deck page came
expected: to read Travel Preparations and Meteor Golem, which lie there open to be read
saw: "Put a +1/+1 counter on each o", "Then exile it.)", "When Meteor Golem enters the battlefield, destroy ta", the rest lies under "Play Ada" and the head

### P5 WRONG: two cards I took lie as empty grey tiles in my collection, without their pictures
where: match 1, first pack, 10 cards taken, pictures 038 and 039
did: took Triskelion and Ingenious Infiltrator and passed the pack on
expected: small pictures of the two, as with the eight before
saw: a grey tile with a gold edge in row 4 and a grey tile in row 6+; still so one press later

(to 4: the tag changed to sun, tree, "Counters" once I held a green and a green-white card, picture 041; so it seems to name what kind of deck my cards make. What the red ring is and whether anything follows from the name, I still cannot tell.)

(to 5: the two tiles stayed grey through six more cards; after the page was loaded anew they had their pictures, picture 052)
**looked up:** a picture that was refused once (the restart of 23:04:07) is never asked for again. Shared kit, being mended.


## CANNOT TELL

### D1 CANNOT TELL: the row of sixteen little landscapes at the top changes when I take a card, and nothing says what it is
where: match 1, draft, pack 1, picture 007
did: took Swords to Plowshares and Loxodon Warhammer out of the pack
expected: only the pack and my own row at the bottom left to change
saw: the row of landscapes went from 4 plains, 3 seas, 3 swamps and so on to 7 plains, and a small tag with a sun and "1" hangs on one of them. I guess they are the lands my deck would get; no word on the page says so

   added to 1: resting the pointer on the tag says "1 card is white. The more there are of a colour, the more of the window is its country." So it only shows the colours I took (picture 008).
**looked up:** meant so: the windows are your lands, and each shows where it lies; pointing at one says it. The player cleared it up himself.

### D4 CANNOT TELL: nothing tells how strong Smuggler's Copter is when it becomes a creature
where: match 1, turn 2, picture 044
did: rested the pointer on Ada's Smuggler's Copter
expected: its two numbers, as each creature has them, because the text says "it is a creature until end of turn"
saw: "Artifact — Vehicle", Flying, the text and "Crew 1"; no power and no toughness, neither on the board nor in the text

### D7 CANNOT TELL: the question for Restoration Angel does not say what happens to the creature I choose
where: match 1, turn 6, picture 064
did: sent Restoration Angel away and back with Soulherder at my end step
expected: a question with the deed in it, as the one before had it ("Another creature of yours leaves and returns")
saw: "A creature of yours that is no Angel" and "None"; I know only from her card that it would be exiled and come back

### P4 CANNOT TELL: a yellow tag "All out" with a red ring, a sun and a flame has come up beside my cards
where: match 1, first pack, after 8 cards taken, picture 034
did: passed the pack to Ada
expected: only the next cards
saw: a tag reading "All out"; I do not know whether it names my deck, warns me that something has run out, or is a button

(to 4: pressing the tag did nothing, picture 036; still not clear)


## UNFINISHED


## Mended, or meant so

### ~~D2 WRONG: the button "Play Ada" and Ada's portrait lie on top of two cards in the row of left-over cards, so their text cannot be read~~
where: match 1, building the deck, picture 031
did: took the last two cards; the deck page came
expected: to read Mulldrifter and Solemn Simulacrum, the two cards that lie open there
saw: the button covers the middle of both texts ("When Mulldrifter come...", "...search your li...") and Ada's head covers the right of Solemn Simulacrum
**looked up:** mended in 6ed2d2a75d: the cards left out of the deck end above the button and above Ada, every pile at the same line

### ~~D5 WRONG: my creature on the table is cut off at the bottom, its name and its two numbers cannot be read~~
where: match 1, turn 3, pictures 048 and 049
did: played Flickerwisp onto the table
expected: to see the whole card with its numbers, as Ada's cards stand whole on her half
saw: the card is large and its lower half disappears behind the edge of my bar; only the top of the number box shows

   added to 5: the same at first with Restoration Angel on turn 5 (picture 053). After the page was brought up to date and loaded anew, the card stands whole, with its name and "3/4" (picture 054).
**looked up:** mended in 067320363d (Nine Fires' mender): the shared styles came after the game's when the page was opened by its address, and my half of the cloth sat 40 px lower. After loading anew it stood right (the player's own picture 54).

### ~~W1 WRONG: On the wiki's Hints page the cards lie on one another, so the cost, name and text of all but the last are cut off~~
where: before match 1, wiki, Hints, picture 007
did: pressed "Hints" in the wiki's left column
expected: to read the cards that the hint names, since their whole text is printed on them
saw: "Ravenous Chupacab", "When this creature en", "Kari Zev, Skyship R", "As long as this creatur attacking, it gets +2/+"; only the card lying on top can be read whole
**looked up:** mended in c21b7884bc (shared: the wiki of every game): the cards of a hint stand beside each other, each whole, with name and cost

### ~~W2 UNFINISHED: On the wiki's Words page four of the first eight words have no sign, only an empty place where the others have one~~
where: before match 1, wiki, Words, picture 006
did: pressed "Words" in the wiki's left column
expected: a sign beside each word, as the page is called "Words and signs" and Tap, Exile, Counter target spell and +1/+1 counter have one
saw: empty room to the left of "Token", "Graveyard", "Sacrifice" and "Mana value"
**looked up:** mended in c21b7884bc (shared: the wiki of every game)

### ~~W3 WRONG: On the wiki's page "The signs of a match" the signs lie on the words after them~~
where: before match 1, wiki, How to play, "The signs of a match", picture 018
did: opened the page from "The rest of it" under How to play
expected: a gap between a sign and the words that explain it, as there is in the first line ("white, blue, black")
saw: no gap from the line "A land:" on, and the frames cover the first letters: "t dies.", "t may die: that depends on what is still to be chosen", "ed is less"
**looked up:** mended in 6ed2d2a75d, in Magic's wiki too

### ~~W4 CANNOT TELL: Hangarback Walker, which costs X and X, is put with the cards that cost 1~~
where: match 1, draft, first pack, third two cards, picture 026
did: took Hangarback Walker (printed cost: X X)
expected: a place of its own, or 0 or 2, because the round numbers at the bottom seem to be what a card costs
saw: it lies to the right of the round "1", beside Bonesplitter
**looked up:** mended in 6ed2d2a75d: the first coin says 0-1 when a card without a cost of its own lies there

### ~~P1 WRONG: the white Wiki button lies over the top edges of two of the small landscape pictures~~
where: before match 1, first page, picture 002
did: nothing, only looked
expected: button and pictures side by side, as the other pictures stand free
saw: the bottom of the "Wiki" button covers the upper edge of the third and fourth picture in the row
**looked up:** mended in 6ed2d2a75d

### ~~P2 WRONG: the "How it plays" window runs out of the bottom of the screen and cannot be rolled~~
where: match 1, before the first pack, pictures 004 to 008
did: pressed "How it plays"; pulled the window up with a finger (three times, from different places), and once sideways
expected: the rest of the window, since its frame has no lower edge on the screen and so goes on below
saw: only "Take two, pass the rest" and its two lines; the window did not move, and nothing I can press leads to more except the X
**looked up:** mended in abd97f85c5 (shared: every game): on a phone held sideways the picture lies beside its words with Next in sight, and a sheet longer than the window rolls

### ~~P3 UNFINISHED: the card Llanowar Elves has white corners, the other cards have black round ones~~
where: match 1, first pack, picture 012
did: pressed the last small picture under the pack
expected: a card cut like all the others
saw: little white wedges at its four corners on the lilac ground
**looked up:** mended in 6ed2d2a75d, in Magic too


## After each fight

### D



### W



### P



