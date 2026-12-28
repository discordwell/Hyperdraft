# pokemon: what new players ran into, the worst first

Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.

- D = pokemon-desk: knows card games, at a desk, Regular and then Hard
- W = pokemon-wiki: reads the wiki first and plays to win, Hard and then Regular
- P = pokemon-phone: on a phone held sideways, Regular and then Hard

## WRONG

### D6 WRONG: the last line on the page at the end is cut off
where: match 1, turn 4, pictures 048 and 049
did: won, and looked at the panel "You won"
expected: the whole sentence about the last attack
saw: "You attack with Amp You Very Much: 120 damage," and under it "and Bloodmoon Ursaluna ex is Knocked Out" with the lower half of its letters cut away by the panel's edge

### W9 WRONG: my whole first turn was gone, because "End turn" stood where "Ready" had stood
where: match 1, turn 1, pictures 020, 021, 022
did: pulled my last Basic Pokémon onto the Bench and then pressed 1404,764, where picture 020 shows "Ready". I gave both orders without looking at the picture between them
expected: that laying down a Pokémon still wants "Ready" afterwards, as the button stood there
saw: with my last Basic on the Bench the match began without "Ready", their first turn ran, and the same spot then read "End turn". It ended my turn at once, with seven playable cards, no Energy attached and nothing asked. My own haste is half of it

### P4 WRONG: the words under a card the other side plays run off the bottom of the page
where: match 1, turn 1, pictures 011-2 and 011-3 (on the way)
did: watched the other side's turn
expected: to be able to read what Ultra Ball and Earthen Vessel do
saw: a narrow strip at the right with four or five words a line, cut off at the bottom edge: "You can use this card only if you discard 2 other cards from your"; it also lies over the button "Next" and over their deck
**looked up:** h-clankers mends it for all

### P7 WRONG: an Energy pulled from the hand to a Pokémon at the far left did not come along
where: match 1, turn 1, pictures 029-1 and 029
did: pulled Basic Energy (930,690) in one straight line to Iron Hands ex on the Bench (320,490) and let go there
expected: the Energy lies on Iron Hands, as the two from Electric Generator did when I pulled them to the same place
saw: on the way the card Switch rose out of the hand instead; Iron Hands still has two Energy and my hand still has "x3". No word about it.
**looked up:** h-cats mends it for all


## CANNOT TELL

### D2 CANNOT TELL: when I choose from my deck, the words beside a card leave out what its attack costs and how much it does
where: match 1, turn 1, pictures 012, 013, 015
did: played Nest Ball and rested the pointer on Iron Thorns ex, Latias ex and Squawkabilly ex
expected: the cost and damage of the attack, as Iron Hands ex on the field shows "Arm Press 160"
saw: "Volt Cyclone: Move an Energy from this Pokémon to 1 of your Benched Pokémon.", "Eon Blade: During your next turn, this Pokémon can't attack.", "Motivate: Attach up to 2 Basic Energy cards..."; no number and no cost; the card picture above it is too small to read either

### D5 CANNOT TELL: the small card hanging on the other side's Pokémon has no name when I point at it
where: match 1, turn 3, picture 041
did: rested the pointer on the pink-edged card at Bloodmoon Ursaluna ex
expected: the card with its name, as a card in my hand shows itself large with its words
saw: only "When the Tera Pokémon this card is attached to uses an attack, that attack costs 1 Energy less. (The Energy can be of any type.)"; no name and no larger picture; also nothing on Ursaluna's card says whether it is a Tera Pokémon, so I cannot tell whether the thing does anything there

### W8 CANNOT TELL: I was dealt eight cards and nothing said why
where: match 1, before turn 1, picture 019
did: pressed "Go second"
expected: seven cards, or a word about the eighth
saw: eight cards in my hand, my deck at 52, theirs at 53, no word about it (perhaps they had to deal again and I got one for it)

### P5 CANNOT TELL: a card I pressed rises, but nothing says how to play it  (also P8)
where: match 1, turn 1, pictures 022 and 023
did: pressed Electric Generator in the hand, then pressed it again
expected: a blue button that plays it, as "Use Artazon" and "Start with Squawkabilly ex" came at the same place before
saw: the card rose, no place on the field lit up, and the only new button was "Put back"; the second press laid it back into the hand
**looked up:** h-yugioh mends it for all
**looked up:** P8: after the first touch has shown what comes of it, nothing says that a second one does it

### P9 CANNOT TELL: before my attack the page writes "KO" over Manaphy, though Dreepy stands in front
where: match 1, turn 1, picture 048
did: pressed the attack Arm Press while Dreepy was the other side's Active Pokémon
expected: "KO" on Dreepy, the one I attack
saw: the big card in front became a pale Manaphy (name bar "Manaphy", words of Dreepy "Petty Grudge" and "Bite" shining through under it) with "KO" across it, while Manaphy also still lies on the Bench. I could not tell which of the two I was going to hit.


## UNFINISHED

### W5 UNFINISHED: "How do I win with Miraidon?" is answered with the same sentence that stands three lines above it
where: before match 1, wiki, Decks, Miraidon, picture 012
did: pressed the Miraidon deck
expected: an answer to the question: what to do first, whom to give the Energy
saw: "Strong Pokémon that need no evolving. Miraidon ex puts them onto your Bench, and you attack early." twice, word for word
**looked up:** h-yugioh mends it for all


## Mended, or meant so

### ~~D1 CANNOT TELL: the line under my prize cards says one for each Pokémon, but the ex cards say two~~
where: match 1, turn 1, picture 005
did: rested the pointer on my Iron Hands ex
expected: one Prize card for every Pokémon, because the panel top left says "One for each Pokémon you Knock Out, and six win"
saw: the card's own words say "When it is Knocked Out, the other side takes 2 Prize cards."; the small two-card sign beside the health bar has no words of its own
**looked up:** mended in dc5c7c9fec: the line under the Prize cards says "One for each Knock Out, two for an ex. Six win"

### ~~D3 CANNOT TELL: after I had taken an Item with Arven the page said nothing in my deck fits~~
where: match 1, turn 2, picture 034-1
did: played Arven and pressed Prime Catcher in "Arven: take an Item"
expected: the card in my hand and perhaps a second choice; I had just taken a card that did fit
saw: "Arven" and "Nothing in your deck fits" for a moment, while Prime Catcher did stand in my hand; it does not say what did not fit (I suppose a second kind of card, a Pokémon Tool)
**looked up:** mended in dc5c7c9fec: "Arven: take a Tool", "None in your deck"

### ~~D4 CANNOT TELL: pulling a benched Pokémon onto the front place does nothing, and no word says why~~
where: match 1, turn 2, picture 038
did: pulled Iron Hands ex from the Bench onto Latias ex in front, to change them (retreat was free)
expected: the two change places, since the round button with the two arrows was lit and pulling is how everything else is played
saw: nothing changed and no words came; the other way round, pulling Latias ex from the front onto Iron Hands ex, did it at once
**looked up:** mended in dc5c7c9fec, with a test: a Pokémon pulled from the Bench onto the Active is the retreat too

### ~~W1 WRONG: the round "2" on the wiki's How to play page lies on the name of the Charmander card~~
where: before match 1, wiki, picture 003
did: pressed Wiki on the first page
expected: the card's name to be readable, as beside "1" and "3" the badge stands clear of the card
saw: the badge "2" covers the top left of the card, "...armander" is left
**looked up:** mended for all games in dc5c7c9fec (wiki/dress.css)

### ~~W2 UNFINISHED: on the wiki's Hints page there is a wide empty gap between the cards and the words, and the words stand in a narrow column~~
where: before match 1, wiki, picture 006
did: pressed Hints
expected: words next to their cards
saw: about 150 dots of nothing between "Electric Generator" and "Attack before they are ready", the text beside it broken into lines of three or four words
**looked up:** mended for all games in dc5c7c9fec (wiki/dress.css)

### ~~W3 WRONG: on the wiki's Words page a note that comes up by itself covers the explanation of the next sign~~
where: before match 1, wiki, picture 009
did: rolled the page down with the pointer resting on it
expected: to read the row "Numbers"
saw: the box "Numbers: a deck that is nearly empty" lies on the words of the fourth sign; "So many alike in your ... would draw" is hidden. The box only says again what stands beside the sign (also picture 008, "Its attack or its retreat costs one Energy more")
**looked up:** mended for all games in dc5c7c9fec: a sign that would only say itself again has no note (src/wiki/entries.py)

### ~~W4 UNFINISHED: all ten entries under "What one gets wrong at first" have the same grey book as their picture~~
where: before match 1, wiki, Hints, picture 011
did: rolled down the Hints page
expected: a card beside each, as in the upper half of the page (Mimikyu, Boss's Orders, Fezandipiti ex are named there)
saw: ten times the same book sign
**looked up:** mended for all games in dc5c7c9fec: each mistake has the first card or word it names beside it

### ~~W6 WRONG: the last lines of card texts in the deck list are cut through the middle~~
where: before match 1, wiki, Miraidon deck, picture 013
did: rolled down the deck
expected: the whole text of Boss's Orders and Iono
saw: "Switch in 1 of your opponent's Benched Pokémon to the Active Spot" is cut along its lower edge, letters lose their feet
**looked up:** mended for all games in dc5c7c9fec: the count hangs under the card's edge

### ~~W7 CANNOT TELL: the wiki gives two orders for a turn that go against each other~~
where: before match 1, wiki, search "can I attack on the first turn", picture 016, and Hints, picture 011
did: read "In which order do I do things in my turn?"
expected: one order
saw: "First what brings cards: Supporter and search. Then Basics onto the Bench, evolve, give the Energy." against "Playing Professor's Research with useful cards in hand. It discards your hand. Play your Pokémon, Energy and Items first."
**looked up:** mended in dc5c7c9fec: the answer and the hint give one order

### ~~W10 WRONG: Squawkabilly's Ability turns red, as if I could use it, whenever a question is open, though it is over~~
where: match 1, turn 2, pictures 024, 026, 027
did: played Nest Ball, then used Tandem Unit
expected: "Squawk and Seize" stays dark, as in 023 and 025; the wiki says dark is what cannot be done now, and the Ability is only for my first turn
saw: during the choice it is bright red, afterwards dark again
**looked up:** mended in dc5c7c9fec, with a test: an Ability that is over stays dark while a question is open

### ~~P1 CANNOT TELL: my first hand has nine cards and the other side's has seven, and nothing says why~~
where: match 1, setting up, pictures 004 and 007
did: pressed "Go second", then opened "What happened"
expected: the same number of cards for both; if not, a line that says why
saw: my deck says 51 and my hand holds 9 (six cards and an Energy with x3), theirs says 53. "What happened" says only "The cards are dealt", "You go second", "Dragapult puts a Pokémon face down", "Dragapult is ready".
**looked up:** mended in dc5c7c9fec: a hand without a Basic Pokémon is told, with the cards the other side draws for it, in the caption and in What happened

### ~~P2 CANNOT TELL: the words of a held card leave out what the attack costs and how much damage it does~~
where: match 1, setting up, pictures 005 and 006
did: held the finger on Latias ex and on Squawkabilly ex in the hand
expected: the attack's price and its damage in readable size, as they are too small to read on the card in the hand
saw: "Eon Blade: During your next turn, this Pokémon can't attack." and "Motivate: Attach up to 2 Basic Energy cards from your discard pile to 1 of your Benched Pokémon." No cost and no damage, though the small card shows signs and a number beside the attack. The name does not even say that it is an attack and not an ability.
**looked up:** mended in dc5c7c9fec: a card one holds or chooses says what each attack costs, as beads, and how much it does; an Ability has its red plate

### ~~P3 CANNOT TELL: putting Latias on the Bench started the match although the button "Ready" was never pressed~~
where: match 1, setting up, pictures 009, 010, 011
did: pulled Latias ex from the hand onto the Bench and let go
expected: Latias lies on the Bench, and I still have "Undo" and "Ready", as both stood there in picture 009
saw: the prize cards were dealt and the other side played its whole first turn at once; "Undo" was pale when I could press again
**looked up:** mended in dc5c7c9fec, with a test: with somebody on the Bench the match waits for "Ready"; it went on by itself as soon as no other Basic was left in the hand

### ~~P6 CANNOT TELL: "Rule Box" is explained in two ways that do not agree~~
where: match 1, turn 1, picture 016
did: held the finger on Artazon
expected: one answer to which Pokémon have a Rule Box
saw: "(Pokémon ex, Pokémon V, etc. have Rule Boxes.)" and under it "Rule Box: Pokémon ex and Radiant Pokémon have one. No other Pokémon has."
**looked up:** mended in dc5c7c9fec: the word says what the box is and which Pokémon of these decks have one


## After each fight

### D

# Match 1
- Regular. My deck Miraidon, theirs Dragapult. Won 6:0 in Prize cards, in my 4th turn (Turn 4 on the page). They began.
- Asked of me: to find a second Pokémon and Energy fast, to get the loaded one to the front, and to see that Iron Hands ex takes one Prize more with Amp You Very Much.
- How I stood: at the beginning one Iron Hands ex with no Bench and no Energy, 230 HP. Lowest: that beginning; I was never hit. At the end Iron Hands ex 280 of 280 HP, four on the Bench, no Prize lost.
- I knew the end from my 2nd turn on (Prizes 3 to 6, Bloodmoon Ursaluna ex alone on their side with no Energy), by Prime Catcher and Amp You Very Much on the second Dreepy.
- Card I did not want by then: Squawkabilly ex (its draw is for the first turn only) and Night Stretcher (nothing worth fetching lay in the discard pile).
- Turns with nothing to decide: turn 4, one press for the win. Turn 3 nearly: Arm Press was the only sensible attack.
- Best turn, mine: turn 1. Nest Ball for Miraidon ex, Tandem Unit for Raikou and Iron Hands ex, Electric Generator found 2 Energy for the benched Iron Hands ex, the third by hand, Professor's Research drew Switch, Arm Press knocked Dreepy out. It needed Nest Ball in the first hand, Energy in the top 5 cards, and Switch among the 7 new cards.
- Best turn, theirs: turn 2, Iono (my 5 cards went away for 5 new ones) and a new Dreepy on the Bench. In turns 3 and 4 they never attacked.

### W



### P



