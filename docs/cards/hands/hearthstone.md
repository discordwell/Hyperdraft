# hearthstone: what new players ran into, the worst first

Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.

- E = hearthstone2-desk: knows card games, at a desk, Regular and then Hard
- X = hearthstone2-wiki: reads the wiki first and plays to win, Hard and then Regular
- Q = hearthstone2-phone: on a phone held sideways, Regular and then Hard
- F = hearthstone3-desk: knows card games, at a desk, Regular and then Hard
- Y = hearthstone3-wiki: reads the wiki first and plays to win, Hard and then Regular
- R = hearthstone3-phone: on a phone held sideways, Regular and then Hard
- Z = hearthstone4-wiki: reads the wiki first and plays to win, Hard and then Regular
- S = hearthstone4-phone: on a phone held sideways, Regular and then Hard
- H = hearthstone5-desk: knows card games, at a desk, Regular and then Hard
- T = hearthstone5-phone: on a phone held sideways, Regular and then Hard
- I = hearthstone6-desk: knows card games, at a desk, Regular and then Hard
- U = hearthstone6-phone: on a phone held sideways, Regular and then Hard

## WRONG

### S6 WRONG: a pull on my minion did nothing because the last large card was still lying over it
where: match 1, turn 3, picture 034-1
did: held Paper Ward to read it and lifted the finger, then pulled Ash Reader onto the Falconer
expected: the large card to go when the finger lifts, and the attack to happen
saw: the large card stays after the lift, the pull only closed it, and no attack came; the same pull has to be made again

(added to 6: match 1, turn 4, pictures 042-043: with the large card of Steal the Fire open, a tap on it closed nothing, and a pull of the visible Falconer from my hand to the fire neither closed it nor burned the card; only the cross closed it)
**looked up:** open, and the frame's; looked at again on 29 December, 10:18: a card that was held stays open when the finger lifts, and a pull on a minion then only closes it. That is every game's rule since 84792184df (behind a card that darkens the page a press only closes it), and a tap on the picture closes it since 9fff8f602b; but whoever pulls means the attack

### H3 WRONG: the words "Choose it" lie on the lower edge of the small card and over its Attack and Health
where: match 2, turn 5, picture 159
did: played Call Them Back, pressed the Dragon in the box "Who comes back?"
expected: the card is taken, as a press on a target did with every other card so far
saw: nothing was taken yet; the card got a red frame and "Choose it" written across its lower edge, the 7 and 7 under it are half covered; it wants a second press
**looked up:** half: since ee423f9008 the word is whole and lies on the picture, off the numbers. Open, and the frame's: a mouse still needs two presses in a box of cards, where every other answer takes one; with one press five other games would change too (`kit/Choice.tsx`)


## CANNOT TELL


## UNFINISHED


## Mended, or meant so

### ~~E1 UNFINISHED: the two big windows and all eighteen small ones on the first page are empty grey panes~~  (also E2, X1, X2, X4)
where: before match 1, first page, pictures 002 and 003 (two looks one after the other, same both times)
did: only looked
expected: a picture of the hero in each window, because each small one has a hero's name under it and the two big ones stand between "You play Warrior" and "Against Rogue"
saw: plain grey-blue glass in every one of them; the round coins at "Road" have letters only (M H P P R S)
**looked up:** this machine's fault: the paintings had not arrived when the player began
**looked up:** E2: the same
**looked up:** X1: the same
**looked up:** X2: the same
**looked up:** X4: the same

### ~~E3 CANNOT TELL: what the dark diamonds "1" (left, lower bar) and "2" (right, upper bar) count~~
where: match 1, opening hand, picture 007
did: only looked
expected: a word by the numbers
saw: a 1 beside my nine dim stones and a 2 beside the other side's nine dim stones, no words, before anybody has played
cleared up (picture 008): the pointer resting on my 1 says "Your mana next turn: 1. 1 for each stone in your hearth, and 1 for its own fire."
**looked up:** meant so: a diamond without a word, and pointing says "Your mana next turn: 1", as the player found

### ~~E4 CANNOT TELL: the cards in my hand carry no name or words, and with the empty panes they are not told apart~~
where: match 1, turn 1, picture 015
did: pressed "Swap 1 card", looked
expected: names, as the same cards had them a moment before in the opening hand
saw: grey panes with only cost, attack and health, two round ones with "star 4" and "man 3"; I have to rest the pointer on each to learn which it is
**looked up:** the empty panes were this machine's fault; a card of the hand shows its painting, cost and numbers, and pointing reads it

### ~~E5 CANNOT TELL: how many cards I draw in a turn, or why I hold six now~~
where: match 1, turn 1, pictures 013 and 015
did: swapped one of four cards
expected: four cards and perhaps one drawn, as in games of this kind
saw: six in hand, the deck gone from 26 to 24, no word about it
added to 5 (picture 023, turn 2): again two more in hand and two fewer in the deck, so it is two cards a turn; I read it off the numbers, no word told me
**looked up:** meant so: two cards a turn, seen as they fly from the deck to the hand; the first two pages and the wiki say it

### ~~E6 CANNOT TELL: what the red "-3" beside my hero and "-2" beside the other hero mean~~
where: match 1, turn 2, picture 023
did: ended my first turn and looked when it was mine again
expected: a red number beside the health to be damage just dealt, since it stands where damage would
saw: both heroes still at 30; the numbers stay there and do not go away
**looked up:** mended in 135c8b15ae: a sword and its number stand there now and no minus, which is what flies off when somebody is hit

### ~~E7 CANNOT TELL: why the small number on the card I burned went from 5 to 4~~
where: match 1, turn 2, pictures 021, 022-2 and 023
did: burned The Woods Walk (cost 5) in turn 1, ended the turn
expected: it to keep its cost
saw: the stone in my hearth carries a 5 in turn 1 and a 4 in turn 2, and has a yellow edge now
cleared up 6 (picture 024): the pointer on the red number says "They can deal 3 next turn. With what is in play. Cards in their hand are not counted."
cleared up 7 (pictures 025, 026): the pointer on the stone says "Taken back it costs 4, and you have 1 mana less from then on"; a card's note says of a stone "With each turn there it costs 1 less, if it is taken back."
**looked up:** meant so: a card gets 1 cheaper each turn in the hearth, and pointing says so, as the player found

### ~~E8 WRONG: Red Sky Dragon was burned by my power and its Ember did nothing~~
where: match 1, turn 2, pictures 029, 030 and 037; history in picture 040
did: used my power Bark and Claw ("Burn the top card of your deck"), which put Red Sky Dragon into my hearth
expected: 2 damage to some target, or a question which target, because the dragon says "Ember: Deal 2 damage to any target." and "Ember: Happens when the card is burned."
saw: no damage anywhere, no question. "What happened" has only "You use Bark and Claw", neither which card was burned nor that its Ember was left out
**looked up:** mended in 135c8b15ae: a card burned off the top of the deck asks where its Ember goes. Pyre Tender burns as the turn ends, when nobody can be asked; his card says so now

### ~~E9 CANNOT TELL: which card my power burned~~
where: match 1, turn 2, pictures 030 and 040
did: used Bark and Claw
expected: to be shown the card that came off my deck
saw: one more grey stone with a small 8 on it; I learned it was Red Sky Dragon only by resting the pointer on the stone a turn later
**looked up:** mended in 135c8b15ae: the card comes off the deck, turns over, is held up in the flames with its name and its Ember, and "What happened" names it

### ~~E10 WRONG: the attack number of my hero lies over the red number that says what they can deal~~
where: match 1, turn 6, picture 070
did: pressed my power (Bark and Claw) while "-8 (fire) -3" stood beside my health
expected: to read both, because both are about what I decide right then
saw: the "-3" is half under the yellow 1 and 0 of the hero's attack
added to 1 and 2 (match 1, turn 6, picture 071): the first pictures have come: the newest stone and the tops of both discard piles show painted glass, everything else is still an empty pane
cleared up 1 and 2: I was told that the pictures were still being loaded onto this machine when I began, so the empty panes were not the game's doing. The part of 4 that comes from the empty panes likewise.
**looked up:** mended in 135c8b15ae: the numbers go up over the Attack that is to come

### ~~E11 WRONG: the six cards of the opening hand lie over both heroes and over the powers~~
where: match 2, opening hand, pictures 099 and 100
did: started on Hard as Warlock, going second, with six cards to look at
expected: them to fit on the table, as the four did in match 1
saw: the leftmost card covers a third of my hero and the edge of my power, the rightmost a third of the other hero and the cost of their power, so that I read a cut-off piece of a diamond there
added to 8 (match 2, turn 1, picture 110): a card burned from my hand by a spell (Feed the Fire, Lantern Goblin) did do its Ember. So what is left out seems to be cards burned off the deck; nothing on the cards says so
added to 8 (match 2, turn 1, picture 112-4): the guess before this was wrong. Pyre Tender burned a Grinning Goblin off the top of my deck and its Ember did summon an Imp. So a card burned off the deck does its Ember, and Red Sky Dragon's, which has to be aimed, did not, without a word
**looked up:** mended in 135c8b15ae: six cards hang between the two heroes

### ~~E12 CANNOT TELL: what "face-down stones" are~~
where: match 2, turn 4, picture 130
did: rested the pointer on Everything Burns, "Melt the enemy's face-down stones."
expected: the words under it to say when a stone is face-down, as they do for Melt and Stone
saw: only Melt and Stone explained; none of the enemy's five stones shows a back, so I do not know whether the card would melt any of them
**looked up:** mended in 135c8b15ae: the card says "face-down Traps", and Trap is explained under it

### ~~X3 CANNOT TELL: what "Road" at the foot of the first page is, with its row of letters~~  (also Q1, R1, S1)
where: before match 1, first page, pictures 002, 019 and 020
did: rested the pointer on it; the letters were "M H P P R S" when Warrior stood at the left and "M W H P R S" when Paladin did
expected: a word on what it leads to, because "Regular", "Hard" and "Tutorial" beside it say it themselves
saw: only "Road" and six overlapping round letters; no word came when the pointer rested there
**looked up:** mended in 0eb714c67b: the button says it at once under a mouse or a finger ("Six decks, one after the other. Out of each one you beat you take cards.")
**looked up:** Q1: the same
**looked up:** R1: the same
**looked up:** S1: the same

### ~~X5 CANNOT TELL: why the warning on my hero counts 4 for Thunderbolt~~  (also Q3)
where: match 1, turn 1, picture 027
did: rested the pointer on "-1 (flame) -4" on my hero
expected: 3, because the wiki's deck page says of Thunderbolt "Deal 3 damage to any target"
saw: "They can deal 5 next turn. 1 with what is in play, 4 with Thunderbolt from their fire. Cards in their hand are not counted."

(to 5, cleared up in turn 5, picture 048-2: the Shaman's hero power "Call a Spirit" may summon "0/2 that makes their spells stronger", so the page may be counting that in; the warning itself does not say so)

(to 1, 2 and 4: from my turn 6 on, pictures 054 and 055, single cards do show pictures: the spent spell on my pile, one enemy minion, Stone Breaker on my side, the last card in my hand. The others and both heroes are still grey. So the pictures come, many minutes late, and nothing on the page said they were still on the way)

(to 1, 2 and 4, cleared up during match 1, turn 6: word came from outside that the pictures were still being loaded onto this machine when I began. The grey windows and broken pictures were not the game's fault)
**looked up:** mended in 135c8b15ae: it names all that is counted together ("With what is in play, the hero power (Call a Spirit) and Thunderbolt from their fire. Without Thunderbolt it is 1.")
**looked up:** Q3: the same

### ~~X6 CANNOT TELL: which moment the numbers on the winning page speak of~~
where: match 1, after the end, picture 071
did: won with Field Marshal's attack and read the page that came
expected: the numbers of the table behind it, because it stands there in sight: my minions 0, 3, 4, 5, 2 and 3 make 17, theirs is one with 1
saw: "Your minions had 14 Attack, theirs had 5." That fits the beginning of my last turn; the page does not say so

(to 6, again after match 2, picture 109: "You had 8 mana, they had 4", while the table behind it shows 0 for me and 3 for them)
**looked up:** mended in 135c8b15ae: "As the last turn began, your minions had 14 Attack, theirs had 5."

### ~~X7 CANNOT TELL: whose wins the two small signs on the winning page count~~
where: match 2, after the end, pictures 109, 110 and 111
did: won with the Druid on Regular, then rested the pointer on the two small windows under "You had 8 mana, they had 4."
expected: a sign for this win only, because the page speaks of this match
saw: "Won on Hard." under the first and "Won on Regular." under the second. The win on Hard was the Paladin's, in match 1; nothing there says that the signs are for all decks together
**looked up:** mended in 43449b31be (every game): the sign of this match is put to the others and says which one it is

### ~~Q2 CANNOT TELL: the note under the Druid's power explains "burn" in a way that does not fit the power~~
where: match 1, turn 1, picture 012
did: rested the finger on the other side's power "Bark and Claw"
expected: an explanation of what happens when "They burn the top card of their deck"
saw: under it "Burn: Put a card from the hand into the hearth. One card a turn goes in or out: burn one, or take one back." It says from the hand, while the power says from the deck, and I cannot tell whether the power uses up their one card a turn
**looked up:** mended in 135c8b15ae: Burn is explained for a card out of the deck too, and that what a card or a hero power burns is not counted

### ~~Q4 WRONG: pulling a card onto the fire opened the card's description instead of burning it~~
where: match 1, turn 2, picture 025
did: with the description of Shape Walker still open, took hold of Red Sky Dragon in my hand, moved to the fire at the left, and let go there
expected: the dragon is burned, as Steal the Fire was with the same three orders in turn 1
saw: the dragon stood in my hand again and its description lay open, "Red Sky Dragon ... When played: Deal 3 damage to all other minions."; after closing it, the same pull worked
added at turn 4: a description stays open after the finger lifts, until I press beside it or on the x. In turn 1 a pull with a description open still pulled the card (picture 014), in turn 2 it did not (picture 025), so I still do not know which of the two is meant.
**looked up:** meant so: the open description of Shape Walker covered the whole hand, and the finger came down on its button "Wiki" and not on the dragon. In turn 1 the description left the hand free

### ~~Q5 UNFINISHED: in the choice of a minion from the graveyards all cards move to other places when I press one~~
where: match 1, turn 7, pictures 075 and 076
did: played Call Them Back, and pressed The Old River under "Who comes back?"
expected: the pressed card is marked and the others stay where they are
saw: the window grew upward, The Old River moved 150 dots up, Stone Breaker went from the end of the first row to the start of the second, and all others moved too; no word says that a second press on the same card takes it
**looked up:** mended in 9a5bdb5fa8: the word hangs over the foot of the card that is pointed out, and no other card moves

### ~~Q6 CANNOT TELL: why a card just burned on the other side cost 0 at once~~
where: match 1, turn 8, pictures 081, 082 and 087
did: rested the finger on the new stone in their hearth, a Cellar Scorpion (3 in my hand), marked 0; then opened "What happened"
expected: a line under "Druid plays Sapling Rite" that says which card was burned and that it got cheaper, as there is one under Mirror Maiden ("Mirror Maiden is now a copy of The Old River")
saw: only "Druid plays Sapling Rite" and "Druid ends the turn". I had to open their graveyard and rest the finger on the spell to read "They burn the top card of their deck. It costs 3 less."
**looked up:** mended in 135c8b15ae: "Druid burns Cellar Scorpion off the top of the deck" is a line of its own, and the card is held up as it burns

### ~~Q7 CANNOT TELL: "End turn" shines gold while I am still being asked for a target~~
where: match 1, turn 10, picture 105
did: played Ash Gleaner, took Red Sky Dragon back, burned Last Rites for it
expected: the gold "End turn" shone before only when nothing was left for me to do (pictures 063, 077), so I thought it means "you are finished"
saw: at the left "Last Rites: choose a target" with "Hurt nobody", and at the right a gold "End turn", with 5 mana and a card for 0 in my hand
**looked up:** mended in 9a5bdb5fa8: "End turn" shines only when the turn can be ended and nothing else is left

### ~~Q8 CANNOT TELL: when taking a card back costs me a mana this turn and when it does not~~
where: match 1, turn 10, pictures 101 to 103
did: with Ash Gleaner paid for (8 mana, now 4), took Red Sky Dragon back from my hearth
expected: 3 mana left, because the note on a stone says "Taken back it costs 0, and you have 1 mana less from then on", and in turns 3 and 5 my mana went down by 1 at once
saw: 4 mana left; the note does not say that it is different when some stones are already spent (dark)
**looked up:** mended in 9a5bdb5fa8: the note says "1 mana less from your next turn on" where this turn's is spent already

### ~~Q9 UNFINISHED: the button that confirms the target says only the name of the target~~
where: match 1, turn 10, picture 106
did: pressed the enemy's Red Sky Dragon as the target of the 2 damage of Last Rites
expected: a word for what the button does, as "Burn", "Play" and "Burn it" before
saw: a taller gold button with "Red Sky Dragon (7/7)" in three lines, the last one touching the lower edge; I have a Red Sky Dragon in my hand too
**looked up:** mended in 9a5bdb5fa8: the button says "Deal 2", or "Choose it"

### ~~Q10 UNFINISHED: a full stop is missing between two sentences in the note on a stone~~
where: match 1, turn 11, picture 114
did: rested the finger on the stone with the small back arrow in their hearth, The Woods Walk
expected: two sentences
saw: "The next draw takes it back They summon three 2/2 Treants with Rush."
**looked up:** mended in 9a5bdb5fa8

### ~~Q11 UNFINISHED: the same thing is called "Health" on the cards and "life" at the end~~
where: match 1, after the last turn, picture 124 (and 037, the note on Armor)
did: read the page after the win
expected: "Health", as on all cards and on the first page ("Bring their hero to 0 Health")
saw: "You took their last 15 life in one turn."; and under Temple Guardian "Armor: Is lost before life."
added to point 1, after match 1 (picture 130): I rested the finger on "Road"; when it lifted, the page of the Road opened, with "Six decks to beat. Out of each one you beat you take cards." So "Road" is a row of six matches. The first page itself does not say it.
**looked up:** mended in 9a5bdb5fa8: Health everywhere, on the last page and in the wiki too

### ~~Q12 CANNOT TELL: how I get from the page of the Road back to the first page~~
where: between the matches, picture 130
did: came onto this page by the button "Road", and looked for a way back
expected: a word such as "back" or the menu with three lines that stands at the right during a match
saw: "Nine Fires", six rings, two crosses, "Whom do you meet first?", "Your deck" and a book; nothing says that it leads back
added at once: pressing the name "Nine Fires" at the top left led back to the first page.
**looked up:** mended in 9a5bdb5fa8: an arrow stands before the name, which leads back

### ~~Q13 WRONG: a button on the first page is cut off at the lower edge since "Continue" stands there~~
where: before match 2, first page, picture 131
did: came back from the Road without having played on it
expected: the first page as before, with "Your own AI" and "My AI plays, I watch" at the lower edge
saw: "Continue the road, 0 of 6" stands in their place, although I began nothing there; under it only the upper rim of "Your own AI" shows, and "My AI plays, I watch" is out of sight
**looked up:** meant so, by the frame: with a match to go on with, what one's own AI does hangs under the edge until one scrolls to the end, so that the decks stay in sight. Looked at again on 29 December: the rim of the button shows, and the page scrolls

### ~~Q14 CANNOT TELL: under "Against" the text speaks to me as if I played that deck~~
where: before match 2, first page, pictures 133, 134
did: chose the Priest, then the Hunter, for the other side and read what stands beside them
expected: what this opponent will do to me
saw: "Against Priest: Copy or steal the cards they burn, and heal every turn. Mercy Turned makes your healing hurt them." the same words as under "You play"; "they" are here my own cards and "your" is the opponent's
**looked up:** mended in 9a5bdb5fa8: "They copy or steal the cards you burn, and heal every turn. Mercy Turned makes their healing hurt you."

### ~~Q15 WRONG: a card of theirs that I may know lies with its red mark over the count of their graveyard~~
where: match 2, turn 4, picture 154 (also match 1, turn 8, picture 093-1)
did: looked at their hand after they had taken a card back from their hearth
expected: five or six small backs and beside them the graveyard with its number, as before
saw: at the right end of the row a tiny open card, and its red mark with a flame and "2" as large as on my own cards; it covers the graveyard and its number
added to point 8, match 2, turn 6 (pictures 169, 170): taking back a stone that was already spent (dark) left my mana at 1; taking a bright one in turn 5 took 1 mana away. No word on the page says so, I found it by trying.
**looked up:** mended in 9a5bdb5fa8: a card of theirs that you know shows its picture and cost, and its marks only when it is pointed at

### ~~Q16 WRONG: "End turn" worked through the darkened page while a card's description was open, and my whole turn was lost~~
where: match 2, turn 7, pictures 172 and 173; tried again in turn 8, pictures 175 to 177
did: with the description of Silver Lancer open, pressed at the left (100,300) to close it, pressed my hero power, then pressed at the lower right for its button "Summon". I gave these orders in one go and did not look between them.
expected: the first press closes the description, because a press at that same place had closed the descriptions before (pictures 058 to 060, 161, 162); and while the page is dark, a press on a dark button at most closes the description
saw: the enlarged card lay under both places and took both presses without doing anything (tried again: 175, 176 and 177 are the same). "Summon" stands where "End turn" stands, so the third press ended my turn: 4 mana, two burns, a hero power for 0 and five cards unused. Nothing asked me, and Undo was grey afterwards. Part of it is my own haste; I did not try again whether the dark "End turn" does it by itself.
**looked up:** mended in 84792184df (every game): a press beside an open description closes it and presses nothing that lies dark under it, seen red first

### ~~Q17 WRONG: the trap Snare says my minion goes back to my hand, but the Retainer was gone~~
where: match 2, turn 8, pictures 179 to 182
did: attacked their Hound with a Retainer of my hero power
expected: a Retainer in my hand for 2 more mana: "When one of your minions attacks, it goes back to its owner's hand and costs 2 more."
saw: my hand still had the same six cards, and the Retainer was gone; "What happened" says "Hunter springs the trap Snare. Gone: Retainer". Perhaps it is because a power summoned it and it is no card; neither text says that
**looked up:** mended in 9a5bdb5fa8: pointed at, a Retainer says "It is no card: sent back to a hand, it is gone", and the warning before the attack shows the skull and not the arrow back

### ~~Q18 WRONG: on a spell in my hand the red mark lies over the pale mark, and over the edge of my deck's count~~
where: match 2, turn 11, picture 206
did: looked at Golden Oath, the last of eight cards in my hand
expected: to read what it does from its two marks, as on the other spells
saw: the red mark "flame, arrow, +1/+1" is as wide as the card, covers the upper line of the pale one ("+4/" is cut through), and reaches to "4 left" of my deck; I had to rest the finger on it to read "Give a minion +4/+4. Ember: Give one of your minions +1/+1."
**looked up:** mended in 9a5bdb5fa8: on small cards the mark of the Ember stands at the head, on two lines

### ~~F1 UNFINISHED: The button "Keep this hand" lies over the lower half of the round sun-and-moon window~~
where: match 1, opening hand, picture 005
did: pressed Regular
expected: a button beside the round window, or in place of it
saw: the window is cut off by the button; its moon half shows only a strip
**looked up:** mended in e25f7181d4: at a desk the button is one line high and stands under the sun and moon; on a phone the button covers the half that is not lit on purpose

### ~~F2 CANNOT TELL: The other side begins with 6 cards and I with 4, and nothing says why~~
where: match 1, opening hand, picture 005
did: looked at the table before the first turn
expected: some word on who begins and what the second one gets for it
saw: my deck 26 with 4 cards shown, theirs 24 with 6 card backs; their stone says 2, mine 1; at the top only "Your turn"
  added: resting the pointer on their stone tells it (picture 009): "1 more in the first turn for going second". The 6 cards against 4 are still not explained there.
  added: in my first turn I have 6 cards too (picture 012), so I was given 2 more as it began.
**looked up:** mended in e25f7181d4: their cards say "6 cards in their hand, 2 more for going second"

### ~~F3 CANNOT TELL: "one more" at the fire, though I have burned nothing~~
where: match 1, turn 1, picture 018
did: rested the pointer on the fire
expected: "you can burn one card this turn"
saw: "This turn you can burn one more." I could not tell if one or two cards may go in
  added: it is one; the small fire sign goes out after it (picture 020).
**looked up:** mended in e25f7181d4: "This turn you can burn one", and "one more" only after the first

### ~~F4 CANNOT TELL: The other side's card says only "They summon one."~~
where: match 1, their turn 1, picture 023-5
did: ended my turn and looked at theirs
expected: what is summoned
saw: "Out of the Dark: They summon one." One of what is not said; a 1/1 named Shade came
  added: resting the pointer on that card in their hearth gives the whole text, "a 1/1 Shade with Charge for each card they have taken back ... Ember: They summon one" (picture 028).
**looked up:** mended in e25f7181d4: "Ember: Summon a 1/1 Shade with Charge.", and the same on The Woods Walk

### ~~F5 WRONG: A minion let go left of my other minion is put down right of it~~
where: match 1, turn 4, picture 037
did: pulled Stone Breaker from the hand and let go at 560,450, left of Beetle Keeper (750)
expected: it stands on the left, where I let go, as in other games of this kind
saw: it stands on the right of Beetle Keeper; the red line runs from the place I let go across to it
**looked up:** mended in e25f7181d4: a minion stands where it is let go, and its shade shows the place while it is held

### ~~F6 WRONG: The list "What happened" leaves out that my Beetle Keeper died~~
where: match 1, turn 7, picture 053
did: pressed the clock sign at the top and read turn 6
expected: "Gone: Beetle Keeper" under the burn that killed it, as "Gone: Hound, Twin Knives" stands under an attack
saw: under "Rogue burns Red Sky Dragon on Beetle Keeper" there is only "You burn Powder Keg off the top of the deck"
**looked up:** mended in e25f7181d4 (every game): "Gone: Beetle Keeper" also when more happens after it inside the move, seen red first

### ~~F7 CANNOT TELL: Whether Beetle Keeper takes the topmost card or looks for a trap~~
where: match 1, turn 7, picture 053 and picture 015
did: compared the list with the card
expected: the same words in both
saw: the card says "a trap from your deck goes face down into your hearth", the list says "You burn Powder Keg off the top of the deck"
**looked up:** mended in e25f7181d4: the card says "burn a trap from your deck" and the list "You burn Powder Keg from the deck"; found with it: their trap was named there, landed at once in 4fbd913f08

### ~~F8 WRONG: The last page counts the two sides' mana in two ways~~  (also F16)
where: match 1, the end, picture 055
did: won and read the board
expected: the numbers that stand beside the two fires
saw: "You had 9 mana, they had 4." My 9 counts the card I burned in the last turn; their fire holds four stones and the number beside it is 5, and they burned one in their last turn too
**looked up:** mended in e25f7181d4: both counted as what the fire gives at the end
**looked up:** F16: the same: with four stones dimmed it was another number than beside the fire

### ~~F9 CANNOT TELL: Whether I choose the spirit or chance does~~
where: match 2, opening hand, picture 061
did: rested the pointer on my power
expected: "choose one" or "at random"
saw: "Dim 1. Summon a spirit: 1/1; 0/2 with Taunt; 0/2 that heals your minions; or 0/2 that makes your spells stronger."
**looked up:** mended in e25f7181d4: "Choose a spirit to summon: ..."

### ~~F10 CANNOT TELL: The card Clear Sky speaks of dimmed stones and does not say what that is~~
where: match 2, opening hand, picture 063
did: rested the pointer on Clear Sky
expected: "Dim" explained under it, as "Stone" is
saw: only "Stone: A card in the hearth ..."; "Dim" is explained on my power (picture 061), not here
  added to 9: pressing the power lays the four spirits out and I choose (picture 067).
**looked up:** mended in e25f7181d4: "dimmed" is explained wherever it stands

### ~~F11 WRONG: The little sign under the last card in my hand is broken into two lines~~
where: match 2, turn 1, picture 069
did: held two Thunderbolts side by side
expected: the same sign under both, star and 4 beside each other
saw: under the first the star stands beside the 4; under the last one the star stands above the 4 in a taller sign that covers part of the picture
**looked up:** mended in e25f7181d4: the sign under a spell is as wide as what stands in it

### ~~F12 CANNOT TELL: Dimming with no stone in the fire still dims a stone I burn afterwards~~
where: match 2, turn 1, pictures 068 and 069
did: used my power (Dim 1) with an empty fire, then burned Tide Walker
expected: the number for next turn stood at 1 after the power, as before it, so I thought nothing was dimmed; after burning I expected 2
saw: the new stone is grey and next turn stays at 1
  added to 11: again with Black Storm as the last card (picture 076); a spell that is not last in the hand keeps its sign in one line.
**looked up:** meant so: as many stones go dark as lie there when your next turn begins; the wiki says so now

### ~~F13 CANNOT TELL: The grey of a dimmed stone wanders to another stone~~
where: match 2, turn 6, pictures 100 and 101
did: burned a second Eye of the Storm while the first one lay grey in my fire
expected: the first stays grey, the new one gives its mana and has its colour
saw: the first one has its colour again and the new one is grey; the mana went from 1 to 2 as it should, so I cannot tell what the grey stone means
**looked up:** mended in e25f7181d4: the dimmed stones are the oldest and stay the same ones

### ~~F14 CANNOT TELL: No sign stands on a minion for its Shield~~
where: match 2, turn 8, pictures 119 and 120
did: played two Tide Dragons (Charge, Windfury, Shield) and attacked with one
expected: a third round sign beside the ones for wind and charge
saw: only two signs; the dragon with its shield is paler and has a yellow rim, which I understood only when the other had lost its own
**looked up:** meant so: Shield is the gold rim round the minion, Taunt the iron one; both are told when it is pointed at

### ~~F15 CANNOT TELL: The last page shows the card that beat me without its name or its text~~
where: match 2, the end, picture 127
did: rested the pointer on the round picture beside "Your hero fell"
expected: name and text of the card, as every other card shows them under the pointer
saw: nothing came; only the picture, an 8, and a small sign with a dark stone, a star and 14. That it is "The Last Fire" I know from the line at the top in picture 126-1
**looked up:** mended in e25f7181d4: the card on the last page can be read like every other

### ~~F17 CANNOT TELL: The list does not say what The Last Fire did to me~~
where: match 2, after the end, picture 129
did: pressed "Look back" and read the last lines
expected: how much damage it dealt and that their stones were gone
saw: "Warlock plays The Last Fire", and next "You lost. Your hero fell"
**looked up:** mended in e25f7181d4: "7 stones: your hero −14"

### ~~Y1 CANNOT TELL: the tutorial says "take back" before it has shown me what taking back is~~
where: tutorial, turn 1, picture 014
did: burned The Field Marshal, played Fox Guard, read the banner
expected: a sentence about something I had just done
saw: "You burn or take back one card a turn, so end your turn." Nothing on the page shows how a card is taken back, or from where. Only the panel of the other hero's power (picture 006) had said "or one stone back to it".
**looked up:** mended in e25f7181d4: the tutorial says "take back" only when it shows it, with seven stones

### ~~Y2 CANNOT TELL: the tutorial has me burn the healer while my hero is at full Health, so what I am to learn from it does not happen~~
where: tutorial, turn 3, picture 026
did: read the banner, my hero stood at 30 of 30
expected: "Burn Wandering Healer, whose Ember restores 3 Health to your hero." I expected to see 3 Health come back
saw: 30 before; what came is under this point below. Coal Thrower in the same hand has an Ember that would have done something (1 damage)
after: still 30 (picture 031), nothing on the page said that the Ember had done nothing
**looked up:** mended in e25f7181d4: the Ember it teaches is one that shows: Muster's Retainer comes, or Coal Thrower hurts

### ~~Y3 CANNOT TELL: the tutorial's one attack on their hero moves no Health~~
where: tutorial, turn 3, pictures 033, 034, 035
did: attacked their hero with the 3 Attack Retainer, as the banner says
expected: "Attack their hero with Retainer, because you win when its Health is 0." I expected its Health to go down
saw: the 3 on the shield went away, the red 30 stayed 30. The banner says nothing of the shield. The next banner is about ending the turn. That the shield is "Armor: Is lost before Health." I know from the panel of their hero power (picture 006), which the tutorial does not point to
**looked up:** mended in e25f7181d4: "because its Armor is lost before its Health", as long as there is Armor

### ~~Y4 WRONG: the banner says one card a turn, straight after I burned two in this turn~~  (also Y15)
where: tutorial, turn 5, picture 051
did: burned Candle Priestess, played Hearth Keeper ("You may burn a second card each turn."), burned Wandering Healer
expected: a sentence that fits what just happened
saw: "You burn or take back one card a turn, so end your turn." It has stood there word for word at the end of every turn so far

(to 1: cleared up on turn 6, picture 052: "You have stones to spare now, so take back The Field Marshal, which has become cheap." That it is a matter of the small pictures under the board, and that they cost less each turn, I had read on a small picture by myself, picture 050. For five turns the sentence with "take back" had stood there.)
**looked up:** mended in e25f7181d4: the sentence is gone; with Hearth Keeper it says "lets you burn a second card each turn, so burn another"
**looked up:** Y15: the same; the wiki cleared it up

### ~~Y5 CANNOT TELL: The Field Marshal stands smaller on the board than the five others~~
where: tutorial, turn 6, pictures 058 and 059
did: took her back onto the board, then a sixth minion came
expected: all my minions the same size
saw: she is about a sixth smaller than the rest and stays so. The number of places on a side was not told either; the hero power went dark and says "Your side is full" at six
(to 5: cleared up, picture 061. The ones that cannot attack any more or not yet stand smaller while the side is full, so three of six do now. Five in a row stood full size though two of them could not attack, picture 049.)
**looked up:** cleared up by the player: with six on a side those that had just come stood smaller. It was asked again (H5), and since 2d2ecab2a9 all six stand in one size

### ~~Y6 CANNOT TELL: the tutorial went away in the middle of my turn without a word, one of its six dots still open~~
where: tutorial, turn 7, pictures 063 and 066
did: attacked The Old River with a Retainer while the banner said "Burn another card, and you have 1 more mana every turn."
expected: a sixth lesson, or a sentence that the tutorial is over and that I now play on alone
saw: banner, dots and Skip gone at once, the whole table grew larger and every card moved to another place. The match goes on. I do not know what the sixth dot was, whether I finished it, or whether I have done something wrong
**looked up:** mended in e25f7181d4 (every game): a stone dragged straight onto the table had not counted as taken back, so the tutorial stood still and gave up. Now it counts, and a last sentence stands until your turn is over

### ~~Y7 CANNOT TELL: whether Mirror Maiden copies the wounds too was not to be read anywhere before I had done it~~
where: tutorial match, turn 7, pictures 064, 070, 071
did: played Mirror Maiden and chose The Old River, 9 Health printed, hurt down to 3
expected: "It may become a copy of another minion." I took that for the card as it is printed, 9/9
saw: a copy with 3 Health and the same cracks. The picture before letting go showed 3 with no second number beside it, which I could not tell from "nothing shown yet"
**looked up:** mended in e25f7181d4: "a copy of another minion as it stands there"

### ~~Y8 WRONG: a card that summons minions shines as playable while my side is full, and is taken together with its mana for nothing~~
where: tutorial match, turn 8, pictures 081, 082, 083
did: with six minions standing, pulled Muster ("Summon three Retainers.", 3 mana) onto the board and let go
expected: that it stays in the hand or says so, because the hero power beside it goes dark for the same reason and says "Your side is full"
saw: Muster had a gold edge like any card I can play. It went to the discard pile, 3 mana went to 0, no Retainer came, no word about it. Undo brought it back
**looked up:** mended in 4fbd913f08: six cards that only summon stay in the hand and say "Your side is full", seen red first

### ~~Y9 CANNOT TELL: what the tutorial leaves me believing~~
where: after the tutorial, picture 086
did: took the tutorial from its first banner until it went away on turn 7, and played its match to the end
expected: to know what I need for a match on my own
saw: I now believe: burn a card every single turn; burn the dear ones first and the ones with the sun, since they work from the hearth; end the turn once the mana is gone; from about turn 6 take a dear card back, it then costs next to nothing; always go for their hero. It did not tell me: that I draw two cards a turn, that six is the most minions a side holds, what the shield on a hero is, what Taunt, Rush and the round marks on the minions mean, that the numbers with a sword on the two heroes are what can be dealt, that there is an Undo, that there is a hero power. I found those by resting the pointer on things. The matches will show the rest
**looked up:** mended in e25f7181d4: it teaches two cards a turn, Armor, a second burn, a minion against a minion, the choice of the first hand, and what the sword beside your hero says; the signs on minions are told when one points at them

### ~~Y10 WRONG: the tutorial teaches as a good move what the wiki lists under "What one gets wrong at first"~~
where: tutorial turn 6, pictures 052 to 055, against wiki, Hints, picture 092
did: on turn 6, with six stones and none of my 7 mana spent, took back The Field Marshal because the banner said so
expected: that the two teach the same
saw: banner: "You have stones to spare now, so take back The Field Marshal, which has become cheap." Wiki: "Taking a card back early because it has become cheap. Its stone would pay you 1 mana in every turn to come [...] Burn a card every turn until you have seven or eight stones." And further: "Taking a card back before spending any mana. That costs you 1 mana this turn. Pay for something else first". That is what the banner had me do, 7 went to 5 for a card that costs 1. On the same wiki page "A large minion early" says six or seven stones
**looked up:** mended in e25f7181d4: with seven stones, another card paid for first, played in the same move; the wiki says the same

### ~~Y11 UNFINISHED: some hints have a picture, others only a small black book~~
where: wiki, Hints, picture 092
did: read the list
expected: a picture beside each hint as on the others
saw: "Paying for your hero power every turn.", "Taking a card back and not playing it in the same turn." and "Taking a card back before spending any mana." have a plain book mark, smaller than the pictures around it
**looked up:** mended in e25f7181d4: each names a card and shows it

### ~~Y12 UNFINISHED: on Echo the word Ember is thin, on every other card it is thick~~
where: wiki, Decks, Mage, picture 094
did: read the Mage's cards
expected: "Ember:" set thick as on the cards beside it
saw: Echo: "Ember: Deal 1 damage to any target." in the thin letters of the sentence
**looked up:** mended in 96d014f3c2 (every wiki): a word that heads its sentence is thick also when the text has named it before

### ~~Y13 CANNOT TELL: a match opens with a choice the tutorial never had, and I hold four cards against their six~~
where: match 1 (Mage, Hard), opening hand, picture 101
did: pressed Hard
expected: six cards in the hand and a first burn, as in the tutorial
saw: "Tap the cards to swap" over four cards. Nothing says how many I may swap or what I get for them. The other side already holds six, its number stands at 2, mine at 1; nothing says why (I think: I am first and draw two more)
**looked up:** mended in e25f7181d4: the tutorial begins with the first hand and its choice

### ~~Y14 CANNOT TELL: the card I swapped away came straight back~~
where: match 1, opening hand and turn 1, pictures 102, 103
did: marked Stone Breaker, pressed "Swap 1 card"
expected: another card in its place; the wiki's list has Stone Breaker once among the Mage's 30
saw: turn 1 began with Stone Breaker among my six cards. Nothing said that a swapped card can be drawn again at once
(to 13: partly cleared up on turn 2, pictures 107 and 110. Rogue played a card for 3 in its first turn, with one stone; after that its number stood at 2 like mine. So whoever is second has 1 mana more in the first turn. I had to work that out; the wiki's How to play says nothing of it.)
**looked up:** meant so: a swapped card goes back into the deck, and can be drawn like any other

### ~~Y16 CANNOT TELL: what the first match made of what the tutorial taught me~~
where: match 1, whole
did: burned one card each turn, the dear ones first, took cards back once they were cheap, spent my mana
expected: to keep level with the other side by that, as in the tutorial
saw: true in the match: burn first, mana at once, a card in the hearth gets cheaper. Not enough or not so: "one card a turn" holds for me and hardly for Rogue (point 15); taking back on turns 6 and 7 left me with three stones and 4 mana on turn 8, against the wiki's advice and by the tutorial's; "attack their hero" never came up, I did not attack it once. That a match may have to be spent on clearing the other side, the tutorial does not say. It never showed me a minion attacking a minion
**looked up:** mended in e25f7181d4: see Y9 and Y10

### ~~Y17 CANNOT TELL: a card "becoming a stone" by dying counts as a burn for Smoke Drinker~~
where: match 1, turn 4, picture 118 and turn 6, picture 134
did: killed Ashborn Falconer ("When this dies, it becomes a stone in their hearth.") while a Smoke Drinker stood
expected: "After either player burns a card, gain +1 Attack.": nothing, for nobody burned it
saw: +1 Attack each time (4 to 6 on turn 4 with one burn of mine; 1 to 2 on turn 6 with no burn at all). Neither card says that this is a burn

(to 15: cleared up by the wiki, Decks, Rogue, picture 156: Quick Hands, "Take two cards back from your hearth, then burn a card." With Hearth Keeper and the hero power that makes the four.)
**looked up:** mended in e25f7181d4: both cards say "When this dies, burn it", which is what happens

### ~~Y18 CANNOT TELL: the wiki tells me not to pay for the hero power every turn, and tells the Rogue to do just that~~
where: wiki, Hints (picture 092) and Decks, Rogue (picture 156)
did: read both before my match with the Rogue
expected: one advice, or a word on the exception
saw: Hints, under what one gets wrong at first: "Paying for your hero power every turn. A card for the same mana does more." Rogue: "Change a card with your hero power every turn". Also the hero power itself is not among what the Rogue's page shows, nor what "change a card" means
**looked up:** mended in e25f7181d4: the hint says that the Rogue's power pays for itself

### ~~Y19 CANNOT TELL: inside one card, two choices count at the first press and the third wants a second one~~
where: match 2 (Rogue, Regular), turn 4, pictures 185 to 189
did: played Quick Hands, pressed Smoke Bomb, pressed Lantern Goblin, then pressed Lantern Goblin in the hand to burn it
expected: that the press burns it, as the two presses before had each taken a card back at once
saw: "Which card do you burn?" stayed, the card stood out, green numbers appeared, and End turn's place now said "Burn it". Only that burned it. When I let Quick Hands go over the board, as I had done with Cold Moon, it said "Choose what it goes for, or put it back"; that it goes for stones only the red edges in the hearth showed
**looked up:** meant so: what draws a card cannot be taken back, and so it is pointed out before it is done

### ~~Y20 CANNOT TELL: the row of small windows and the wreath with a 2 say nothing unless the pointer rests on them~~
where: after match 2, pictures 204 to 208
did: looked at the end page and the first page, then rested the pointer on each
expected: a word beside them
saw: three small windows, one of them larger and dark, and "2" in a wreath. Resting on them: "An earlier match: lost on Hard.", "An earlier match: won on Regular. Your best there: 2 in a row.", "2 won in a row on Regular, 2 at best. 2 of 2 won in all." So the tutorial match counted as a match won on Regular, which nothing had said; "in all" is 2 of 2 though I have played three and lost one
**looked up:** the frame's: the tutorial's match stands in no record any more (897fd3076e)

### ~~Y21 CANNOT TELL: what the second match made of what the tutorial taught me~~
where: match 2 (Rogue, Regular), whole
did: played the Rogue by its wiki page more than by the tutorial
expected: burn one card, spend the mana, attack their hero
saw: held: burning every turn, spending all mana, attacking their hero (it ended on turn 6 by that). Did not hold: "You burn or take back one card a turn" (I burned two cards in each of turns 1, 2, 3, 4 and 6, and took one or two back); taking back "when it has become cheap" (I took cards back on turn 1 for what they do when burned, not for their price); the dear card burned first is not what I took back, but the one with the best Ember. The hero power, which the tutorial's sentences never named to me, I used on turns 1, 2, 3 and 6. A hero that attacks with a weapon I met here for the first time
**looked up:** mended in e25f7181d4: see Y4, Y9 and Y10

### ~~R2 WRONG: the words of Ember Mountain lie on the card's own large picture and hide it whole~~  (also R5)
where: match 1, turn 1, picture 011
did: rested the finger on the last card of my hand (10 mana, 8/8)
expected: the large card with its words beside it, as with Red Sky Dragon (picture 009) and Everything Burns (picture 008)
saw: only the panel "Ember Mountain ... Costs 10, you have 2"; the card itself, with its cost, attack and health, is under the panel (a sliver of something shows at the right edge in picture 012)
**looked up:** mended in e25f7181d4 (every game): the words had no room beside the finger, and the card came not back when it was gone; now it does
**looked up:** R5: the same

### ~~R3 CANNOT TELL: the sum "They can deal 12 next turn" leaves out the Red Sky Dragon in their hearth~~
where: match 1, turn 5, picture 041
did: rested the finger on the skull "9 +3" at my hero
expected: every damage the page can see they have; the turn before they had burned Red Sky Dragon, taken it back with their hero power and burned it again, 2 damage each time (picture 039), and it lay in their hearth again
saw: "They can deal 12 next turn. With what is in play and Out of the Dark from their fire. Without Out of the Dark it is 9. That is enough to kill you." Nothing about the Dragon; I could not tell whether it was left out on purpose
**looked up:** mended in e25f7181d4: the Ember that the Rogue's power burns again is counted, and named, seen red first

### ~~R4 WRONG: the panel "Stone Breaker: choose a target" covers my mana~~
where: match 2, turn 3, picture 062
did: pulled Stone Breaker into play and was asked for its target
expected: my mana, the light diamond above my hearth, stays readable as it does with shorter panels (Red Sky Dragon, picture 022)
saw: the panel, with its four lines of small words, hangs down over the diamond; only its lowest tip and half a figure show
(again in match 2, turn 4, picture 068: with Anvil Brute's six lines the panel hides the light diamond altogether, just when I have to weigh which stone and how much mana to give up)
**looked up:** mended in e25f7181d4: held sideways it says "Choose a target" without the card's name, and hangs clear of your mana

### ~~R6 CANNOT TELL: Molten Steel took my own Forge Maiden as its target without a word~~
where: match 2, turn 8, pictures 094 and 095
did: pulled Molten Steel to the middle of my side, where Forge Maiden stood, to play it, as I had pulled every other card; Last One Standing, dropped on an empty place, had asked me afterwards what it goes for (picture 075)
expected: to be asked for the target, or to be told whom it now goes for
saw: at once "Which stone do you melt?", with no arrow and no mark on Forge Maiden; only when I pressed a stone did she show as broken, "0" over her 4 Health. Undo is there.
**looked up:** mended in e25f7181d4: a card that harms, let go on a minion of yours, asks: "It is yours. Press it if you mean it"

### ~~R7 CANNOT TELL: when a second card may be taken out of the hearth in one turn~~
where: match 2, turn 8, pictures 101-2 and 101
did: with Forge Maiden in play I took Red Sky Dragon back, melted a stone with Molten Steel, burned the Dragon, melted another, and then pulled Shield Rush out of the hearth; its 0 mana and my 3 Armor would have won the match there
expected: that the burn Forge Maiden gives for each melted stone can be spent on taking back too: "Each turn one card goes in from the hand, or one stone back to it"; and in turn 6, with Hearth Keeper ("You may burn a second card each turn"), I burned one card and took one back (picture 083)
saw: "One card a turn, in or out: you took back one", although I had put one in that same turn after taking one out, and the hearth still showed an empty place outlined for one more. No card I had read says that only one of the moves may be a taking back
**looked up:** mended in e25f7181d4: "Only one card a turn comes back, whatever you may still burn"

### ~~Z1 CANNOT TELL: the first tutorial picture shows words and signs nobody has explained yet: "Glow", "Ember", "Melt", "Retainers", the sun sign, the flame-and-heart 3~~
where: tutorial, opening hand, picture 003
did: pressed "Tutorial"
expected: the first step to explain what stands on the cards it shows
saw: "You could swap cards now by tapping them, but this hand is good, so keep it." and six full cards with these words on them
added after picture 004: resting the pointer on a card explains Rush, Shield and Glow in a panel, so most of this is cleared up; nothing on the page says that the pointer does this.
**looked up:** mended in 672a1bac51: the tutorial's first hand shows names alone, and its sentence says that a card can be rested on

### ~~Z2 WRONG: the explaining panel of a card lies over the tutorial's instruction~~
where: tutorial, opening hand, picture 004
did: rested the pointer on The Field Marshal
expected: to read the card's explanation and the instruction both
saw: the panel covers the left half of the instruction; only "tapping them, but this hand is good, so keep it." can still be read
**looked up:** mended by the frame: on a window as high as that nothing lies over the tutorial's sentence any more

### ~~Z3 WRONG: the sign "Stone Breaker: choose a target" lies over my own row of burned cards~~
where: tutorial, turn 4, picture 030
did: pulled Stone Breaker onto the board
expected: the sign to stand in a free place (the enemy's empty half of the board was free)
saw: "Stone Breaker: choose a target / When played: Melt a stone in the enemy's hearth." covers four of my places in the hearth, two of my burned cards among them
**looked up:** mended in 672a1bac51: the question stands in their half when it is empty, else over the free beds of your hearth

### ~~Z4 WRONG: a minion that needs a target does not land where I put it down~~
where: tutorial, turn 4, pictures 030 and 031
did: pulled Stone Breaker to the right end of my row, let go, then pressed the enemy's first burned card (top left) as its target
expected: Stone Breaker to stand at the right end, as its pale picture in 030 did
saw: it stands at the left end of the row (031), on the side where the target was
added to 3, picture 040: this time the sign "Coal Thrower: choose a target" lies over the middle of the enemy's row of burned cards, though the enemy's half of the board is empty.
**looked up:** mended in f2dcfe8af4: a minion keeps the place where it was let go while its target is pressed, seen red first

### ~~Z5 WRONG: Sworn Brothers came alone; its copy was lost without a word, because my row holds only six~~  (also T6)
where: tutorial, turn 6, picture 042
did: played Sworn Brothers ("When played: Summon a copy of this.") with five minions standing
expected: two of them; nothing on the page had said how many a row holds, and nothing on the card or while pulling said the copy would not fit
saw: one Sworn Brothers, 5 mana gone, no message
**looked up:** mended in 672a1bac51: a card says how many it summons would find no room, asks before it is played, and the list tells it
**looked up:** T6: the same

### ~~Z6 CANNOT TELL: white bent arrows appear on the target, on my Hound and on all my hand cards while I pull a burned card~~  (also S7)
where: tutorial, turn 7, picture 049
did: took hold of the burned Lay Down Arms and held it over the enemy's dragon
expected: only the marks for what the spell will do (7/7 becomes 1/1, which is there too)
saw: the same white "back" arrow on the dragon I am aiming at, on Loyal Hound and on every card in my hand; the button says "Put back", so I cannot tell whether letting go on the dragon plays the spell or puts it back
added to 6, picture 050: letting go on the dragon plays the spell.
added to 4, picture 054: again. Fox Guard was let go at the right end, then I pressed Loyal Hound as its target; it stands second from the left, beside the Hound.
**looked up:** mended in f2dcfe8af4: no arrow stands on a card that stays; my fault, seen red first
**looked up:** S7: the same

### ~~Z7 WRONG: the list "What happened" leaves out that the enemy's minion died too~~
where: tutorial, after the end, picture 066
did: pressed "Look back"
expected: under the last attack on The Old River both the Lancer and The Old River, for both went (picture 063 shows the enemy's half empty)
saw: "You attack The Old River with Silver Lancer / Gone: Silver Lancer" and nothing about The Old River
added to 7, picture 067: the same in turn 7. "You attack Red Sky Dragon with Retainer / Gone: Retainer", though the dragon went as well. Where only mine died (turn 8, "Gone: Hearth Keeper, Fox Guard") the list is right.
**looked up:** mended in f2dcfe8af4: the same fault, a minion that died had only "moved"

### ~~Z8 UNFINISHED: the wiki names the things in the match picture, but not the first card in my hand~~
where: wiki opened from the end of the tutorial, picture 068
did: pressed the book sign at the top
expected: a name on each thing, as on the burned cards and minions
saw: no name on Stone Breaker, the first card in my hand
added to 5, picture 071: the wiki knows it. "How many minions can I have? Up to six. With a full side you can play no other, and what a card would summon does not come."
added to 4, match 1, turn 4, picture 104: the same with a card that asks me to choose. I let Shape Walker go at the left end of my row, pressed the right one of its two forms, and it stands at the right end.
**looked up:** mended in 2d2ecab2a9: a held card that is all picture says its name on the wiki's picture (in Pokemon too)

### ~~Z9 CANNOT TELL: with Hearth Keeper two flames burn in the fireplace, but only one card may come back~~
where: match 1, turn 7, pictures 117 and 118
did: took The Woods Walk back out of the hearth and wanted to take Wild Swing back as well, to finish The Old River
expected: two moves in or out. The tutorial had said of the one flame "One card a turn, in or out", and in turn 7 there and turn 4 here a burn and a card taken back both went through with Hearth Keeper on the table
saw: "Only one card a turn comes back, whatever you may still burn", which I read only when I rested the pointer on the second card, after the first was played. Undo took me back
added to 9, picture 132: the wiki answers it when asked. "One, in place of your burn. With Hearth Keeper you may take one back and burn one."
added to 7, match 2, turn 4, picture 151: when the enemy attacks and both die, both are named ("Gone: Silver Lancer, Chain Fang"). It was left out where I attacked and both died.
**looked up:** meant so: with Hearth Keeper one may burn twice, and take back once; the message says "Only one card a turn comes back, whatever you may still burn"

### ~~Z10 UNFINISHED: the enlarged Moon Queen from my hearth hangs apart from its text~~
where: match 2, turn 5, picture 159
did: rested the pointer on the burned Moon Queen
expected: the picture above and its text hanging from it on two chains, as with every other card
saw: the picture stands at the bottom left over the fireplace, the text beside it, and the two chains go up from the text and end in the air
**looked up:** mended in 2d2ecab2a9: where the text stands beside its card the two bars lead across to it

### ~~Z11 WRONG: a price lies over the sign that says what the Ember would do~~
where: match 2, turn 7, picture 174
did: pulled Echo out of my hearth and held it over the burned Red Sky Dragon
expected: to go on reading the red sign under the dragon ("2x2"), which stood there while I pulled (picture 173-1)
saw: the dragon's own price, 6, lies on the sign, so that its number is covered on the very card I am aiming at
added to 4, from match 1, turn 6 (pictures 112 and 114) and match 2, turn 4 (153 and 154): Stone Breaker, let go at the right end, stands second from the left after I pressed a burned card on the left as its target. Scroll Keeper, whose target lay further right, did land at the right end. So it seems to stand where I press the target, not where I let go.
**looked up:** mended in 672a1bac51: no price is shown while a stone is aimed at

### ~~Z12 WRONG: the list "What happened" does not say that The Moon Queen froze Mother of the Pack~~
where: match 2, after the end, picture 180, about turn 6
did: pressed "Look back" and rolled the list up to my turn 6
expected: a line for each burned card that happened again, Cold Moon ("Freeze an enemy minion") too, for Mother of the Pack stood frozen in picture 170
saw: lines for Moon Spark, Echo, Rising Tide, Red Sky Dragon and Echo again, none for Cold Moon and nothing about freezing
**looked up:** mended in 672a1bac51: the list says who was frozen without being aimed at

### ~~Z13 CANNOT TELL: my hero power wanted a second press this time~~
where: match 1, turn 8, picture 123 (written down only after match 2)
did: pressed the Druid's hero power once
expected: it to happen at once, as the Paladin's did in the tutorial with one press
saw: only a pale 1 over my hero and a "?" in my hearth, and the button "End turn" had become "+1 Attack". I had to press that. No sentence said so
**looked up:** meant so: what cannot be taken back is never done by one press; the button says "Use it" now

### ~~Z14 CANNOT TELL: a burned spell let go over the board went back without a word~~
where: match 2, turn 7, pictures 173-1 and 173 (written down only after match 2)
did: pulled Echo out of my hearth and let it go on the free part of my side
expected: to be asked "choose a target", as with Coal Thrower, Stone Breaker or Scroll Keeper when I let them go there
saw: nothing happened, Echo lay in the hearth again, no message. Let go on another burned card it worked
**looked up:** mended in d5f9f1ac5a: a stone let go on the open board goes on being aimed, and a note says "Choose what it goes for, or put it back"; looked at again on a phone held sideways

### ~~S2 CANNOT TELL: "Mercy Turned" stands in the Priest's description without saying what it is~~
where: first page, picture 003
did: pressed the pink portrait to play the Priest
expected: to understand the deck from its three lines
saw: "Mercy Turned makes your healing hurt them." - no hint whether it is a card, a power or a state
**looked up:** mended in d5f9f1ac5a: the Priest's line speaks of healing and no longer of a card one does not know

### ~~S3 CANNOT TELL: "Ember" is a word on a card that nothing here explains~~
where: match 1, opening hand, picture 004
did: read Red Sky Dragon
expected: a word on what Ember means; I guess it happens when the card is burned, from the little flame on the red tag
saw: "Ember: Deal 2 damage to any target."

(added to 2: it is a minion, "Whenever you restore Health, deal as much damage to the enemy hero." - picture 009, holding the card)

(added to 3: holding the card in play shows "Ember: Happens when the card is burned." - picture 014; on the opening hand the word has no underline and I had not tried holding there)
**looked up:** meant so: held, every card explains Ember, also in the first hand

### ~~S4 WRONG: a card that has shown its large picture under the finger can no longer be pulled~~  (also T3)
where: match 1, turn 1, picture 015
did: took Call Them Back, paused about a moment, then pulled it over the fireplace with the finger still down
expected: the card to come along with the finger, as it is still held
saw: the large picture with the text stays open, the card does not move and the fireplace shows nothing
**looked up:** mended in c6e042f24f (every game): a card that has been read comes along when it is pulled
**looked up:** T3: the same

### ~~S5 CANNOT TELL: which of two stones in the enemy's hearth I have chosen~~
where: match 1, turn 2, picture 030
did: played Ash Reader, tapped the right one of two stones (Ashborn Falconer) in the enemy's hearth
expected: the chosen stone marked, or its card shown, before I press "Play"
saw: the arrow's round end lies half on one stone and half on the other and hides both; no name anywhere
**looked up:** mended in 672a1bac51: the stone that is chosen stands out, and the end of the line is smaller

### ~~S8 CANNOT TELL: with Last Rites in the fire and no target chosen yet I see no way to change my mind~~
where: match 1, turn 5, picture 055
did: pulled Last Rites into the fire; it asks "You may deal 2 damage to a minion."
expected: "Put back" as with the other cards that ask for a target (pictures 025, 029)
saw: the right button says "Hurt nobody", "Undo" is grey, and "Put back" is nowhere until a target is chosen
**looked up:** mended in 672a1bac51 (every game): "Put back" stands beside "Hurt nobody"

### ~~S9 CANNOT TELL: a small broken window has appeared at the top right of the first page~~
where: first page after match 1, picture 084
did: came back with "Other decks"
expected: the page as it was (picture 002)
saw: a small pale blue arched window with a crack at the top right, no word with it; I guess it stands for the match I lost

(added to 9: a tap on it says "Lost on Regular." - picture 085)

(added to 5: again in match 2, turn 5, picture 121, with seven stones: I tapped Last One Standing for my Stone Breaker, and the arrow's end lies between it and Red Sky Dragon; nothing names the one I chose)
**looked up:** meant so: the small window is the last match, and says so when it is touched

### ~~S10 CANNOT TELL: the small sign on my portrait said "10" and a flame "+6", and in the next turn I lost 30~~
where: match 2, end of turn 6, picture 130; what came: pictures 131-1 to 131-5
did: ended the turn with 30 Health, reading the sign (a sword 10, a flame +6) as what can hit me next turn
expected: at most 16
saw: Molten Steel (10, by melting The Old River), The Wounded General (10), Ember Blade (5), Shield Rush (9) in one turn: "They took your last 30 Health in one turn." I guess the sign leaves out what they hold in hand, but no word told me so

(added to 10: holding the sign explains it: "They can deal 16 this turn. With what is in play, the hero power (Plate Up) and Shield Rush from their fire. ... Cards in their hand are not counted." - picture 135; I had not tried holding it during the match)
**looked up:** mended in 672a1bac51: the sign counted all that lay open (16); 14 came from the hand. A card with a question mark stands beside it now as long as they hold cards

### ~~H1 WRONG: on the end panel the line "Your hero fell" lies on the panel's own top frame~~  (also T7)
where: match 1, after turn 10, pictures 110 and 111
did: nothing, the match had ended
expected: the heading to stand inside the panel like the lines under it
saw: "Your hero fell" is drawn over the striped frame at the top edge, its upper half on the stripes; the row with the two small windows and "0" "1" touches the frame at the bottom
**looked up:** mended in 2d2ecab2a9: the record hangs on a small pane of its own, and the heading stands on one line, inside
**looked up:** T7: the same

### ~~H2 WRONG: two boxes with the same words open at once over the end panel~~
where: match 1, after turn 10, picture 111
did: rested the pointer on the small red window beside the "0"
expected: one box that explains the number
saw: a small black box "On Hard: 0 won, 1 lost." and right under it a second, blue one "On Hard: 0 won, 1 lost."; together they cover the lower part of the card on the panel
**looked up:** mended in 3a92471a0e and 2d2ecab2a9 (every game): the mark of your matches is told of once

### ~~H4 CANNOT TELL: a harming spell dropped on my own minion is not played, and no words say what is missing~~
where: match 2, turn 9, pictures 207 and 208
did: dragged Burning Prayer (deal 3 damage to a minion) onto my own Wounded General, who gets +6 Attack while hurt; then went on and attacked
expected: the spell is played on letting go, as every spell dropped on an enemy was
saw: the card stayed lifted, the line stayed on the General with small figures "10" and "6" over its 4 and 9, the button said "Put back"; no words that a second press is needed. My next order put it back unplayed and the General hit for 4 instead of 10

cleared up: a second press on the General played it (picture 211). Undo had taken both attacks back first.
**looked up:** mended in 2d2ecab2a9: "It is yours. Press it if you mean it" stands as long as the card waits; it went after 2.7 seconds

### ~~H5 WRONG: with six minions on my side the last two are drawn smaller than the other four~~
where: match 2, turn 11, pictures 234 to 238
did: played a second Mercy Turned and then Wandering Healer as fifth and sixth minion
expected: all in one size, as with three and four minions
saw: Bell Ringer, Ash Gleaner, Temple Guardian and the first Mercy Turned large, the second Mercy Turned and the Healer clearly smaller and with a wider gap; it stayed so in all pictures of that turn, also after three attacks
**looked up:** mended in 2d2ecab2a9: six minions stand in one size, all a step smaller than five

### ~~H6 WRONG: "What happened" tells half of what two Mercy Turned did~~
where: match 2, turn 11, pictures 233, 234 and 240
did: with two Mercy Turned on my side played Wandering Healer on one of them, restoring 4
expected: a line for each of the two, or 8 in one line; their Armor went from 15 to 7
saw: one single line "Mercy Turned: their hero -4"

added to 6: a turn later, with Mercy on Temple Guardian, there were two lines "Mercy Turned: their hero -2" (picture 251); only the Healer's turn showed one.
**looked up:** mended in 2d2ecab2a9: whoever was aimed at and then strikes by himself has a line too; seen red first

### ~~H7 CANNOT TELL: does a card that burns itself on dying count for "After they burn a card" or not~~
where: match 3, turns 5 and 9, pictures 266, 309, 313 and 346
did: read "What a card or a hero power burns is not counted" in the box of Smoke Drinker and of Sky Dancer; then killed The Moon Queen, whose words are "When this dies, they burn it"
expected: Smoke Drinker stays at 2 Attack and Sky Dancer stays still, because the Queen's own words burned her
saw: Smoke Drinker went from 2 to 3 Attack when she died; on turn 9 Mage shot its own Queen with Falling Star and Sky Dancer dealt 3 damage twice for it. I cannot tell whether the last sentence is only about the one burn a turn

added to 7: again in match 4, turn 2, pictures 364 and 369: Beetle Keeper died and its words burned a trap from the deck; Smoke Drinker went from 3 to 4 Attack for it.

added to 5: match 4, turn 13, picture 493: six minions again, now only the third, Ash Reader, is smaller than the other five and stands with a gap on both sides.

added to 5: in picture 495 the three Hounds became small too, right after each had attacked. Small are, both times, the minions that came this turn and cannot attack any more; those who stood there before stay large although they have attacked too. With three or four minions on my side (pictures 467 and 491) the newly come one was as large as the rest. No words on the page say what the size means.

added to 1: in match 4, won, picture 508, the heading "Hunter's hero fell" stands inside the panel with one line of text under it; in match 3, lost, picture 349, with two lines under it, "Your hero fell" stands higher, close under the frame.
**looked up:** mended in 2d2ecab2a9: it does count. The word Burn says now "A card or a hero power can burn more on top of that"

### ~~T1 WRONG: the button "Keep this hand" lies on the last line of the text of the sixth opening card~~
where: match 1, opening hand, picture 004
did: started a Hard match and looked at the six cards
expected: to be able to read every card in full before choosing
saw: The Field Marshal's last line "arrive with Rush." is half covered by the round window on top of "Keep this hand"
**looked up:** mended in d5f9f1ac5a: held sideways the sun and moon are hidden while a first hand lies there, and nothing lies over the sixth card

### ~~T2 CANNOT TELL: words on the cards that nothing here explains: "Glow", "stone", "hearth", "Melt"~~
where: match 1, opening hand, picture 004
did: read the six cards
expected: some hint at what "Glow: Your Retainers arrive with +1 Health" means, since I must choose cards now
saw: only the words; I guess Glow is what a card does once it is burned

(to 2) cleared in the match: holding the hero power (picture 010) explains Glow and Hearth, holding a card (009) explains Burn and stone. In the opening hand I had not known to hold.
**looked up:** mended in 14acc45b7a: the first hand says "Tap a card to swap it, hold it to read it", and held it explains every such word

### ~~T4 WRONG: after I chose Fox Guard's target it waited for "Play"; a second tap on the target had already played it, and my tap on "Play" fell on "End turn" in the same place~~
where: match 1, turn 2, pictures 023, 024, 025
did: pulled Fox Guard onto my side, tapped my Retainer (024: target ringed, button "Play"), tapped the Retainer once more, tapped where "Play" stood
expected: "Play" to stand there until I press it, and Fox Guard to be played with that press
saw: the second tap on the target played the card, the button had become "End turn", and my turn was over; my Retainer had not attacked
**looked up:** mended in 3a92471a0e (every game): the great button rests a moment when its word changes, and "End turn" is not pressed by the tap that was meant for "Play"

### ~~T5 WRONG: the words at the top are covered while a minion attacks~~
where: match 1, turn 3 of the Rogue, picture 025-2
did: watched the Rogue's turn
expected: to read who attacks whom
saw: "Rogue attacks Fox Guard with A...rn Falconer", the flying card lies on the words
**looked up:** mended in d5f9f1ac5a: a minion that draws back goes under the words at the top

### ~~T8 CANNOT TELL: the two small signs with "1" and "0" on the board after the match~~
where: match 1, after the end, picture 051
did: looked at them
expected: a word beside them
saw: a red window with 1, a broken blue one with 0; I guess won and lost

(to 8) cleared up: the same two signs stand on the "Hard" button of the first page (picture 054), "1" and "0", so they are matches won and lost on Hard.

(to 7) the same after match 3, picture 122: "Warlock's hero fell" lies on the border above, the two signs below on the border. After a loss (match 2, picture 099), with one line of text less, everything stood inside.
**looked up:** cleared up by the player: matches won and lost

### ~~T9 CANNOT TELL: a third sign on the board after the match, a "2" between two laurel twigs~~
where: match 4, after the end, picture 163
did: won my second match in a row and looked
expected: a word beside it, or the same signs as before
saw: window 3, broken window 1, then laurels round a 2; I guess two wins in a row
(to 7) with two lines of text (picture 163: "Priest's hero fell", "You still had 30 Health.") everything stands inside the pane; with four lines it runs over (051, 122).
**looked up:** cleared up by the player: wins in a row

### ~~T10 WRONG: the Mage's Cold Moon dealt 2 although Cloud Reader lay in their hearth~~
where: match 5, turn 4 of the Mage, pictures 180, 194-1, 194-2, 195
did: read Cloud Reader in their hearth in turn 3: "Their spells deal 1 more damage. Glow: The same."; ended my turn; watched
expected: Cold Moon ("They deal 2 damage to all your minions") to deal 3, as the mark on my hero (picture 182) counts Falling Star, a 6, as 7
saw: Loyal Hound from 8 to 6, Wandering Healer from 3 to 1; Cloud Reader still lay there with its sun

(to 9) cleared up: after my third win in a row the laurels hold a 3 (picture 205), so they count wins in a row.
**looked up:** no fault of the rule: Cold Moon is printed with 1, and the 2 on it had Cloud Reader's in it. Since 14acc45b7a the card says "1 more from Cloud Reader counted in"

### ~~I1 CANNOT TELL: Sapling Rite says "It costs 3 less" and I do not know what "it" is, the burned card or the Rite~~
where: match 1, opening hand, picture 005
did: rested the pointer on Sapling Rite ("Burn the top card of your deck. It costs 3 less.")
expected: that the box beside the card says which card gets cheaper and when that matters
saw: only what "Burn" means: "The card goes into the hearth and is a stone from then on. Each turn one card goes in from the hand, or one stone back to it."
- added in match 1, turn 1: Spring Rain ("The cards in your hearth cost 2 less") makes me think "it" is the burned card, cheaper once I take it back.
**looked up:** mended in 7325a5873d: "That card costs 3 less", and on Scroll Keeper "The copy costs 3 less"

### ~~I2 WRONG: the match is won, but the other hero still stands whole with 7 Health~~
where: match 2, turn 7, pictures 098 and 099 (099 is a second look, some time later)
did: attacked the hero at 15 Health with Ember Mountain (8) and then Red Sky Dragon (7) in one command
expected: 0 at their hero and a broken window, as at my own hero when I lost (picture 064)
saw: "You won", "Rogue's hero fell", "You took their last 15 Health in one turn.", and behind it their hero unbroken with a 7

- added: "Look back" (picture 100) shows the same: their hero whole, 7 Health, beside the line "You won. Rogue's hero fell".
**looked up:** mended in 7325a5873d, a fault for everybody since 672a1bac51: a card in the hand that summons was tried out for room in a match that was over, so the last board was not drawn and the one before it stayed. A test ends a match with every card in the hand and in the hearth; seen red first

### ~~I3 WRONG: on the end page the word "lost" runs into the line beside it~~  (also U2)
where: match 2, end page, picture 099
did: looked at the end page
expected: "1 lost" clear of the bar before "Again on Hard", as "1 won" is clear on its side
saw: "1 won  1 lost", the last letter lies on the dividing line; the heading "Rogue's hero fell" beside it is squeezed into three lines
**looked up:** the last page as it was before 2d2ecab2a9, which mended it (H1)
**looked up:** U2: the same

### ~~I4 CANNOT TELL: a card marked 1 in my hearth took 2 of my mana when I held it over the board (written down late, after match 2)~~
where: match 1, turn 3, picture 031
did: held Ember Mountain (marked 1) over the board with 5 mana
expected: 4 mana left
saw: the number beside my mana said 3
- added: resting on the card cleared it up (picture 032): "you have 1 mana less from now on, or from your next turn on if you pay for something else first". Paying for Hearth Keeper first, it took 1.
**looked up:** mended in c6f78edb89: the bed of the stone one lifts says -1, for the mana it gives goes with it; not when as much has been spent already

### ~~U1 CANNOT TELL: a small sign with a person and a 1 stands on Call Them Back and nothing says what it means~~
where: match 1, opening hand, picture 005
did: held Call Them Back to read it
expected: words for the sign, because the bar says "Tap a card to swap it, hold it to read it"
saw: a small window "Priest · Spell" with "Wiki" and nothing about the sign
**looked up:** ee423f9008: the sign is gone from Call Them Back, for who comes is chosen only as it is played; on cards that summon somebody of their own it stays, with the number

### ~~U3 WRONG: the pane "Choose a target" lies over my mana sign when its words are long~~
where: match 2, turn 6, picture 116
did: played Twin Knives with one card played before it
expected: my mana to stay readable, as it does with the shorter words of Ash Reader (picture 029)
saw: "When played: If you played another card this turn, deal 2 damage to any target." takes six lines, and only the lowest edge of the white 3 looks out under the pane
**looked up:** mended in ee423f9008: the pane leaves out "When played" and the price, and its heading is one line. The words of all 51 cards and Embers that are aimed were held against the mana: none lies over it at 844 by 390, two by one pixel at 740 by 360

### ~~U4 WRONG: the words "Choose it" stand below their red strip, over the empty ground between two rows~~
where: match 2, turn 10, picture 133 (Call Them Back, "Who comes back?")
did: tapped the Morning Star in the choice
expected: a button with its words on it, as "Play" and "Burn" have
saw: a narrow red strip across the foot of the card, hiding its 7 and 9, and "Choose it" under the strip on the blue

(to 1, cleared up in match 2, turn 10, picture 135: on Out of the Dark the same sign says 4 after four cards were taken back, so it is the number of minions the card summons.)
**looked up:** mended in ee423f9008: two rules of style pulled the strip from above and from below and squeezed it to nothing

### ~~U5 CANNOT TELL: a small stone with -1 on my deck, a 3 beside my 4 mana and an arrow on a stone, with no word until I hold them~~
where: match 2, turn 11, pictures 138 and 139
did: nothing, they stood there as my turn began
expected: the small number beside my mana to be 4, stones and fire, as in every turn before
saw: 4 and 3; "-1" lies on the upper edge of the red "1 left" and touches the last card of my hand
(cleared up at once by holding the deck, picture 142: "Your mana next turn: -1. Your deck has too few cards for the next draw. The oldest stone goes back to your hand instead.")

(to 3, again in match 2, turn 11, picture 147: Ash Gleaner's words cover my mana and the cost sign beside it.)
**looked up:** ee423f9008: the -1 on the deck is gone, for the number beside the mana counts it already; the deck says it when it is held. The 3 is the mana of the next turn, the arrow shows the stone that goes back


## Beside the points

- After a lost match "Turn 4 cost you the most" names a turn only where the better way ends better in something one can see: life, table, hand, or the mana of the next turn (0cb5b73d0b, d47722e1c3, d2cd903624).
- The guide and the hints say that with eight stones taking a card back begins to pay (abe0d30f11).

## After each fight

### E

# Match 1: Regular, Druid (me) against Paladin. Won, in my turn 8.

- What it asked of me: to choose each turn which card goes into the fire, whether to burn one or take one back, and to spend my mana before taking back a stone that costs 0, because the stone takes 1 mana with it only while that is unspent. From turn 6 on, to count both sides' damage: they had more on the table each turn than I expected.
- How I stood: 30 to 30 at the start. My lowest was 7 to 6, at the start of turn 8, with 16 attack against me on the table. At the end 7 to 0, with 24 attack of mine against 16.
- When I knew: turn 7, after both my 8/8 had hit their hero (22 to 6), I had a third 8/8 and they had two 3/3 left. Certain at the start of turn 8, when nothing with Taunt stood in the way.
- The card I did not want by then: The Green Star (10 mana) in my hand, a second one; my mana never passed 7 and it lay there from turn 6 to the end. The Old River (10) and Grandfather Tree (7) likewise.
- Turns with nothing to decide: turn 1 after the burn (2 mana, nothing that cheap in hand); turn 8 (one attack ended it).
- My best turn, 7: Spring Rain (1), The Woods Walk from the hand (5), its three Treants took their three Retainers with them, both 8/8 hit the hero for 16, then Mirror Maiden out of the fire for 0 became a third 8/8. It needed two 8/8 already standing, Woods Walk in hand and the Maiden in the fire long enough to cost 0. Turn 3 set it up: Awaken for 5 brought a 7/7 out of the fire.
- Their best turn, 6: two Wandering Healers put their hero from 14 back to 22 and left two 3/3, a third Retainer came, and their attacks took me from 19 to 13 with 14 more on the table. It needed 7 mana and two Retainers that I had left alive.

# Match 2: Hard, Warlock (me, going second) against Shaman. Won, in my turn 4.

- What it asked of me: to find each turn the order in which burning, playing and burning again leaves the most mana, since each burned card gives 1 mana at once; and to say how much of my own health to pay for it (2 for Lantern Goblin, 1 for Pyre Tender, 2 for Smoke Drinker, 2 for Grinning Goblin).
- How I stood: 30 to 30 at the start. My lowest was 23, from my own cards alone; the Shaman never hit my hero. At the end 23 to 0.
- When I knew: at the start of turn 4, when I counted Red Sky Dragon's Ember 2, Burning Mare 5 with Charge and my table's 19 against their 25, with no Taunt in the way. From the end of turn 3 (Ash Fiend 6/7, Ember Mountain 8/8, 22 health left on their side) I expected it.
- The card I did not want by then: Everything Burns (4 mana, 3 damage to everyone), because five of the minions on the table were mine and they had two.
- Turns with nothing to decide: none. In turn 4 the only question was whether it added up.
- My best turn, 3: burned Lord Under the Fire, played Hearth Keeper (4), burned Pit Lord with it, and Ember Mountain, 11 on the card, cost the 4 I had left; Ash Fiend grew to 6/7 on the way and hit for 6, Imp for 1. It needed five stones at the start of the turn, Keeper and Mountain together in hand, and Ash Fiend alive from the turn before. Turn 4 took 25 health.
- Their best turn, 4: Stone Breaker melted The Last Fire in my hearth, which I had burned in turn 1 to take back cheap as my finish, Hearth Keeper killed my Grinning Goblin, and burning Wandering Healer gave them 3 health. It needed 4 mana for the Breaker and my best card lying open in the fire.

### X

## Match 1: Hard, Paladin (me) against Shaman: won in my turn 8

- What it asked of me: which card to burn each turn (The Field Marshal, Banner Bearer, Candle Priestess, Coal Thrower, Drill Captain, Candle Priestess again), and in which order to attack so that the taunting spirits fell to soldiers who lost little by it.
- How I stood: at the beginning 27 to 30 (a burned Thunderbolt hit me before my first turn); lowest 21 to 22 at the start of turn 7; at the end 21 to 0.
- I knew how it would end from turn 7 on: Shaman fell from 22 to 9 and had one 1/1 left. Before that it was open. In turn 5 my whole side of five had been wiped out by Black Storm.
- Card I did not want by then: Wandering Healer. I held one from the opening hand to the end and a second came; I had lost little Health, and three mana always had something better to go to.
- Turns with nothing to decide: none. Turn 8 was the nearest, the win was there to be counted out.
- My best turn: turn 7. Banner Bearer (2), The Field Marshal taken back out of the hearth for 0, the hero power for 0, Golden Oath (4) on a Sworn Brother. It killed both 2/3 taunts, the Stone Spirit and Tide Walker and took the hero from 22 to 9. It needed The Field Marshal burned on turn 1, three Glows in the hearth, and Sworn Brothers with their Shields still on.
- Shaman's best turn: turn 5. Black Storm killed all five of my minions, and there was mana left to burn a card and put two spirits up. It needed me to have put everything on the table. Turn 6 was near it: Ember Mountain, 8/8, answered by Lay Down Arms.

## Match 2: Regular, Druid (me) against Mage: won in my turn 8

- What it asked of me: which big minion to burn first so that Awaken could bring it out, when to burn and when to take back, and on the last turn whether to trust a random split or a draw.
- How I stood: at the beginning 29 to 30; lowest 26 to 8, from turn 7 on; at the end 26 to 0. The Mage never took more than four Health from me, but it emptied or froze my side again and again.
- I knew how it would end only when it ended. After turn 6 (28 to 8 in one turn) it looked settled, then the Mage killed two 8/8s in one turn and four Treants in the next. On turn 8 the last blow was a random split that I put at about three in four.
- Card I did not want by then: Ashborn Falconer. It was in my hand from the first turn to the last; three mana always went to something larger. Petal Beast lay there too from turn 4.
- Turns with nothing to decide: turn 1 nearly (burn The Green Star, play Sapling Rite; the rest cost too much).
- My best turn: turn 6. Wild Swing at the hero (4), Thorn or Seed on the Stone Breaker, and the thawed Green Star and Ember Mountain attacked: 28 to 8. It needed both 8/8s to have lived through the Mage's turn, and six mana. Next to it turn 7: The Woods Walk taken back for 0 after Spring Rain had made the stones cheaper.
- Mage's best turn: turn 7. Echo repeated the burned Red Sky Dragon's Ember and killed The Green Star (2 Health left); then Falling Star, taken back for 0, killed Ember Mountain with 8. It needed Falling Star to have lain in the hearth since turn 2 and two Cloud Readers there to make spells stronger. In turn 8 Red Sky Dragon for 4 or less killed four Treants.

### Q

# Match 1: Regular, Priest (me) against Druid. Won in 13 turns.

What it asked of me: each turn, which card to burn and which to keep; which stones of theirs to take away before they could use them (The Old River, Shape Walker, The Green Star); when to take a card back that had become cheap; killing their one or two big minions each turn before hitting the hero.

How I stood: at the beginning 30 to 30. At my lowest 29 Health with 3 Armor. In turns 4 and 9 I had no minions left (Wild Swing, Red Sky Dragon) while they had none or one 7/7; in turn 10 they had two minions with 12 Attack together and I had none. At the end 30 Health and 2 Armor to 0.

From when I knew: turn 10, when my own Red Sky Dragon for 0 and the stolen Green Star for 4 came into play in one turn and left them one minion with 1 Health, with 2 cards in their deck.

The card I did not want: Smoke Drinker. A 1/3 that needs burning to grow, when they had 6/6 and 9/9 minions; I burned it in turn 8, and it came back into my hand in turn 13.

Turns with nothing to decide: turn 13 (all three minions into the hero, exactly 15). In turn 1 only which card to burn; Ash Reader was the one minion I could pay.

Best turn of mine: turn 10. Ash Gleaner took Red Sky Dragon (0) back and burned Last Rites (2 damage), the Dragon did 3 to all minions, then I took The Green Star back for 4 and its 6 damage killed their Red Sky Dragon and left Grandfather Tree at 1. It needed: the Dragon burned in turn 2, the Star stolen in turn 9, 8 mana.
Also turn 3: Steal the Fire back for 0, it took The Old River (10 mana 9/9) from them; I played the River in turn 5 for 2.

Best turn of theirs: turn 3, Wild Swing for 4 killed all three of my minions (1, 1 and 3 Health) and did 1 to me. It needed my two hurt minions to stand at 1 Health.
Also turn 8: Red Sky Dragon taken back for 3 killed The Old River (at 3 Health) and Ash Reader (3 Health) and left a 7/7.

# Match 2: Hard, Paladin (me) against Hunter. Won in 15 turns.

What it asked of me: which cards to leave in the fire for their Glow and which to take back when they were cheap; working out from "It may be:" which trap lay face down, and which minion to send in first so that it cost me least; keeping their side empty.

How I stood: at the beginning 30 to 30. At my lowest 15 Health, at the start of turn 14 and again at the end, to their 20 and 0. I began turns 2, 6, 8 and 9 with no minion. At the end 15 to 0, with four minions to none.

One turn of mine was lost: in turn 7 I ended the turn by mistake without doing anything (point 16 in points.md). So the match is not a clean measure of Hard: I played one turn less than they did.

From when I knew: turn 13, when both Powder Kegs had gone off, their side was empty, their deck was empty, and I still put two Sworn Brothers and a Retainer beside the Marshal.

The card I did not want: the 5-mana 3/3 with the blue mirror. It lay in my hand from turn 4 to the end; there was always something better for 5 mana. I never opened its description, so I cannot say what it does.

Turns with nothing to decide: turn 15 (Marshal, then a Brother, into the hero). In turn 5 the last two attacks.

Best turn of mine: turn 10. Muster for 3 called three Retainers with Rush, Shield, Taunt and 2 Attack; one drew out Snare and Ambush, my power called another for 1, and with the two Brothers and the Marshal they killed Smoke Drinker, The Old Tracker, Stone Breaker, Patient Trapper and a Hound. I lost one Retainer. It needed: The Field Marshal on my side (taken back in turn 9 for 0), Fox Guard and Banner Bearer in the hearth.

Best turn of theirs: turn 6, Open the Pit for 3 with four minions on my side: four Hounds with Charge; two of them killed my two Retainers, Blade Rat (4 Attack, Charge) and a Hound killed The Field Marshal, and one hit my hero for 1 and stayed. It needed my four minions.
Also turn 5: Chain Fang (5/5 with Rush) killed Candle Priestess and Drill Captain in one turn, and died doing it.

### F

# Match 1: Regular, my Hunter against Rogue: WON in turn 7 (I began)
- What it asked: which card to burn each turn; traps first, since they work from the fire; when to hit minions and when the hero.
- How I stood: 30 to 30 as it began; my lowest 27; 27 to 0 at the end. My board was empty twice, after their turns 1 and 2.
- From when I knew: turn 6, when The Horned King came and hit at once: 19 to 10, and 9 more stood ready for turn 7.
- Card I did not want by then: Beast Friend; it needs a Beast on my side, and when I held it I had none there or something better to do with 4 mana.
- Turns with nothing to decide: turn 1 almost (one trap to burn, then one of three cards for 2); the last turn only added up.
- My best turn: 6. Burned Mother of the Pack, its Hound (Charge) traded with Twin Knives (3/1), Beetle Keeper hit for 2, then The Horned King (8 mana, 7/5 Charge) for 7. It needed seven stones, and Powder Keg having hurt Twin Knives the turn before.
- Their best turn: 5. Burned, Twin Knives killed Spirit Steed with 2 damage, Out of the Fire took Red Sky Dragon back and it killed Stone Breaker. It needed the dragon in the fire and my minions at 2 health.

# Match 2: Hard, my Shaman against Warlock: LOST in turn 9, in their turn (I began)
- What it asked: how much of the next turn's mana to give away by dimming; when to clear the board; which stones to take back; how to get under a Taunt.
- How I stood: 30 to 30 as it began; 20 to 23 before turn 6, 11 to 23 before turn 7, 8 to 23 before turn 8; 0 to 19 at the end.
- From when I knew: only when it happened. After turn 9 they had one minion (3/5), I had a Taunt before me and 8 health, and no sign warned of an attack; then The Last Fire dealt 14. That I was behind I knew from turn 6 on, when Ember Mountain (8/8) stood beside Pit Lord (6/6).
- Card I did not want by then: Stone Breaker; at 4 mana there was always something more pressing, and it lay in my hand from turn 4 to the end.
- Turns with nothing to decide: none; turn 4 had the least (2 mana, one minion for 2, one spirit).
- My best turn: 8. Burned Mirror Maiden, Five Stars gave the six stones' mana again (11 mana) and dimmed four, so both Tide Dragons cost 4 instead of 8; they killed Pit Lord (6/3) and Red Sky Dragon (7/7) and hit for 4, and Smoke Drinker and a Taunt spirit came too. It needed Five Stars, both dragons and two Eyes of the Storm in the fire.
- Their best turn: 9. The Last Fire for 8 mana melted all seven stones of their fire, 14 damage in all, and I had 8. It needed six stones, one more burned that turn, and me below 15. Before it, turn 7: Red Sky Dragon burned for 2 damage, another one taken back and played for all their 7 mana, 3 damage to everything, then Pit Lord hit for 6: 14 to 8.

### Y

# Fights

## The tutorial, played to its end: Paladin (me) against Warrior, Regular. Won, turn 9
- Asked of me: which card to burn, one each turn; from turn 5 on, what to spend on first so that the side is not full when Retainers come.
- Stood: 30 of 30 at the start, lowest 23, at the end 23. Theirs 0.
- Knew it from: turn 7, their hero went from 23 to 6, and they had one minion left.
- Card I did not want: Muster, 3 mana, from turn 7 on; my side was full or nearly full every turn.
- Nothing to decide: turns 1 and 2 (the banner chose the card to burn), turn 9 (18 against 7).
- Best turn mine: 7. Two Retainers into The Old River, Mirror Maiden as a copy of it, then 16 into their hero. It needed the side of six from the turn before and Golden Oath on Hearth Keeper.
- Best turn theirs: 4 and again 7. Last One Standing (5 mana): all my minions gone but one. It needed only that they had 5 mana.

## Match 1: Hard, Mage (me) against Rogue. Lost, turn 8
- Asked of me: from turn 4 on, every turn, how to clear their side with what I had; which stone to give up for it.
- Stood: 30 at the start (30 still on turn 5), 27, 16, 6, 0. Theirs 30, at the end 28.
- Knew it from: turn 7. 16 Health against 18 Attack on their side and an empty side of mine; I had 4 stones, 5 mana, they had taken Red Sky Dragon and The Grandmaster back in one turn for little mana. On turn 8 it was certain: 6 Health, a minion of theirs that cannot be chosen, no Taunt left in my deck.
- Card I did not want: Scroll Keeper, one in my hand from turn 2, the second from turn 3, both to the end. 5 mana each, and in every turn when I had 5 or more I needed the mana to clear their side. Also Ember Mountain: every stone I took back made it dearer.
- Nothing to decide: turn 1 (one card could be paid for).
- Best turn mine: 4. Mirror Twin, then Rising Tide burned (its Ember went off twice), Moon Spark, Temple Guardian into Smoke Drinker: three of theirs gone. It needed Mirror Twin and 4 mana first and Rising Tide in the hand.
- Best turn theirs: their fourth. Silent Visitor, Night Smuggler back, Ashborn Falconer back, Red Sky Dragon burned, taken back and burned again (Mirror Twin gone), and at the end The Lone Shadow as a 10/10 because four cards came before it. It needed their five stones from the turn before, where I had three.

## Match 2: Regular, Rogue (me) against Warlock. Won, turn 6
- Asked of me: in what order to play, so that the later card counts the earlier ones; which stone to take back with the hero power and what to burn in its place; on turn 6 to count to 11.
- Stood: 30 at the start, lowest 27, at the end 27. Theirs 30, at the end 0; about 6 of their loss they did to themselves.
- Knew it from: turn 5. Their Red Sky Dragon was destroyed the turn after it came, 8 Attack went into their hero, 12 left, and I held Red Cut and two Twin Knives.
- Card I did not want: Ashborn Falconer, two of them. 3 mana for a 3/2 without anything for the card after it; both went into the fire.
- Nothing to decide: none quite; least on turn 1 (2 mana, only the hero power and one spell could be paid for).
- Best turn mine: 6. Hearth Keeper burned, Throwing Stars, Red Cut for 4, Twin Knives for 2, Silent Visitor for 4, then Red Sky Dragon taken back with the hero power and burned again for 2: 12 damage at 11 Health. It needed the dragon burned the turn before, Silent Visitor still standing, and exactly 6 mana.
- Best turn theirs: 3. Drink the Heart on Night Smuggler, Feed the Fire and a burned Everything Burns on Silent Visitor, Ember Mountain burned too, Pyre Tender: my side empty and their stones from four to seven. It needed the four stones they had after two turns.

### R

# Match 1: Regular, Warlock (me) against Rogue, lost in their turn 5
- What it asked of me: which card to burn each turn (the Ember on it, what it would cost later), and how much of my own Health to pay for big minions. From turn 4 on it was about staying alive.
- How I stood: 30 to 30 at the start; 23 to 25 after turn 2; 17 to 25 after turn 3 (6 of that paid by me for Pit Lord and Grinning Goblin); 8 to 25 at the start of my turn 5; 0 to 25 at the end. The lowest was the end; I was behind from turn 3.
- When I knew: at the start of my turn 5 (picture 038). They had 9 damage in play against my 8, plus 3 Shades from their hearth, and my only Taunt cost 4 Health. They ended it with Red Cut for 2 and a burned Red Sky Dragon for 2, past Pit Lord.
- Cards I did not want by then: Lord Under the Fire, 9 mana when I could reach 8; Everything Burns in my hearth, because its 3 damage hits me too; Smoke Drinker, too small for the board. I never got to play Ember Mountain before turn 5.
- Turns with nothing to decide: none. My turn 5 had only one line I could find.
- Best turn: theirs, turn 1 (pictures 019-1 to 019-6). With 2 mana: burned Out of the Dark (a Shade), Ring of Blades killed Imp and Coal Thrower, Quick Hands took Out of the Dark back, burned it again, hero power took it back, burned it a third time: three Shades with charge, 3 damage, my board empty. It needed Quick Hands, Ring of Blades and Out of the Dark in the first hand. My best was turn 2: Red Sky Dragon burned for 2 and Everything Burns: three Shades gone, 5 damage to them, 3 to me.

# Match 2: Hard, Warrior (me) against Rogue, won in my turn 9
- What it asked of me: which cards to burn for their printed cost, so that Molten Steel could melt them later; when to clear their side; and in turn 8 to count mana, burns and damage to the last one.
- How I stood: 30 to 30 at the start; 26 to 30 after turn 2, 25 to 30 after turn 3; 23 to 30 at the start of turn 5, facing six minions with 16 attack and none of my own; 20 to 26, then 20 to 20 in turn 7; 20 to 2 after turn 8; 20 to 0 at the end. My lowest Health was 20, from their turn 6 to the end.
- When I knew: in turn 7 (picture 090), when Red Sky Dragon came back out of my hearth for 3 mana and cleared their side while I held two Molten Steel. Up to turn 5 I did not know.
- Cards I did not want by then: Hearth Keeper, the second one, in turns 7 and 8, since 4 mana for a 3/5 did no damage; Anvil Brute in turn 8, since Rush does not reach the hero. Finishing Cut lay idle for two turns because nothing of theirs was hurt.
- Turns with nothing to decide: turn 9 (take Shield Rush back for 0, play it for 3). Turn 1 had little: burn one, hero power.
- Best turn: mine, turn 5 (pictures 075 to 077): Last One Standing on a Shade destroyed the five others, an 8/8 Lone Shadow among them, and Red Sky Dragon burned for 2 took the Shade; Forge Maiden for the last 2 mana. It needed them to fill their side, and the Dragon still in my hand. Turn 8 did 18 damage: Ember Blade 4, Molten Steel 4 and 8, Red Sky Dragon burned 2; it needed Forge Maiden in play for the extra burns. Their best was turn 4 (picture 071): three Shades, Smoke Bomb on my Anvil Brute, and The Lone Shadow at 8/8 after three other cards.

### Z

# Matches

## Before the matches: the tutorial, played on to its end (Regular, Paladin v Warrior)
Won in 9 turns, 30 Health of mine left. The tutorial itself said "That was the tutorial." in turn 7; I played on.
Asked of me: which card to burn, and to notice that a card lying burned gets cheaper until it costs 0 to take back.
Began 30-30, lowest 30, end 30-0. From turn 9 on I knew it: 20 Health and Armor in front of me, a 9/9 with Taunt, and 19 damage left over after killing it.
Not wanted: Wandering Healer, because I had lost no Health.
My best turn: 9. Break of Day (2 to all enemies), a Retainer for 0, Golden Oath taken back out of the hearth for 3 onto Loyal Hound (13/11), Retainer and two Lancers killed the 9/9, Hound and two Brothers hit for 19. It needed three Glows burned and the Oath burned a turn before.
Their best turn: 7. Red Sky Dragon for 5 instead of 8 (melted out of the hearth with Smelt, back to the hand through Master of the Forge): 3 damage to all, four Retainers dead.

## Match 1: Hard, my Druid against Priest
Won in 8 turns, I went first.
Asked of me: to get stones early (Sapling Rite twice), to keep an answer for one very large minion (Cellar Scorpion with Poison), and twice to add up exactly how to get through a minion with Taunt without spending the attackers I needed for the hero.
Stood: began 30-30 (hand Awaken, two Sapling Rites, The Old River). My lowest was 24, in the last turn, by my own hero's attack. End 24-0.
Known from: turn 7. The Old River (9/11, Taunt) fell to Wild Swing and an awakened dragon, my four minions hit for 15 and left the Priest at 6 (healed to 10 after). Theirs was then only one Temple Guardian.
Not wanted by the end: The Green Star, 10 mana, never near payable; I burned the first and held the second. Also Ashborn Falconer, always something better for 3 mana, burned.
Turns with nothing to decide: turn 1 (burn The Old River, play Sapling Rite, nothing else payable).
My best turn: 3. The Woods Walk burned (Treant with Rush), then Awaken brought Ember Mountain, 8/8, out of the hearth and it killed Wandering Healer. It needed Ember Mountain burned the turn before and 5 mana, which Sapling Rite had given a turn early.
Close to it: 8. The Woods Walk back for 0, two Treants, my hero with +1 Attack and one Shape Walker took exactly the 9 Health of the Guardian, 11 damage went through for 10 Health.
Their best turn: 4. Steal the Fire took The Old River out of my hearth when it cost 4; a turn later they played it for 2. It needed me to have it lying there getting cheaper by 2 a turn. They brought it back again in turn 6.

## Match 2: Regular, my Mage against Hunter
Won in 7 turns, I went second.
Asked of me: to choose between burning a card for its Ember now and keeping it, and to guess the covered traps: which minion to play first and which to attack with first.
Stood: began 30-30, 27 when my first turn came. My lowest was 19, in the last turn, through the second Powder Keg. End 19-0.
Known from: turn 6. The Moon Queen left the Hunter at 8 and Mother of the Pack frozen with 1 Health; I had 9 Attack standing and 19 or more Health.
Not wanted by the end: the second Scroll Keeper, 5 mana, always something better to pay; held from turn 5 to the end.
Turns with nothing to decide: none.
My best turn: 6. Cloud Reader went first and took the trap Jaws, then Mirror Twin, then The Moon Queen out of the hearth for 0: five damage Embers, each twice, 6 to the hero, Old Fox dead, Mother of the Pack from 5 to 1 and frozen. It needed The Moon Queen burned in turn 2, six Embers in the hearth, and Mirror Twin on the table before her.
Their best turn: 4. Chain Fang for all their mana killed Hearth Keeper, attacked again and killed Silver Lancer, and died of it. It needed my two minions with 5 and 1 Health standing there.

### S

# Match 1
Regular. My deck: Priest. Theirs: Rogue. Lost, in turn 8 (their eighth turn).

- What it asked of me: which card to burn each turn; whether to take a stone back cheap and lose a mana; whether to strike minions or the hero; in which order to play.
- How I stood: as it began 30 against 30. Lowest: 3 Health at the start of my turn 8, 0 at the end. They ended at 13. They had 13 from my turn 5 on.
- From which turn on I knew: my turn 8. Six minions with 21 Attack stood against my one 1/3 and 3 Health. In turn 7 I had thought it still open (14 Health, 6 Attack against me); in their turn 7 I lost 11 Health and four minions came (two Falconers, The Lone Shadow at 8/8, a Shade).
- Cards I did not want by then: Morning Star (9), The Whisper (8), Speaker for the Ashes (7). I had 5 mana in turn 8 and never had more than 5; they lay in my hand to the end. Speaker lay there from my first hand on.
- Turns with nothing to decide: turn 1 (only one card could be paid, Smoke Drinker or Ash Reader with nothing to copy).
- My best turn: turn 6. I took Red Sky Dragon back out of my hearth for 4 instead of 8 (burned in turn 2, four turns there); 3 damage to all others broke Hearth Keeper and two Ashborn Falconers and left their own dragon at 7/4. It needed the early burn and their three minions of 2 Health.
- Their best turn: turn 7. Falconer from the hearth, Falconer from the hand, two attacks, Red Cut for 4, the hero power to fetch The Lone Shadow for nothing, played as the fourth other card at 8/8, then a burn that made a Shade which attacked at once. It needed old stones that cost 0 to 2 and the hero power's second burn.

# Match 2
Hard. My deck: Paladin. Theirs: Warrior. Lost, in turn 6 (their sixth turn).

- What it asked of me: which cards to leave burning for their glow and which to take back; strike the hero or their minions; which of their stones to melt.
- How I stood: as it began 30 against 30. I stood at 30 all the way until their sixth turn and at 0 after it, so 30 was also my lowest before the end. They went 30, 26, 22, 13 (turn 4) and stayed at 13, with 3 Armor on top.
- From which turn on I knew: not before it was over. As I ended turn 6 I had 30 Health and two 3/3 with Shield against one minion, The Wounded General at 10/5; then all 30 Health went in one turn. Only looking back: when they burned The Old River (10 mana) in turn 4.
- Cards I did not want by then: the second Stone Breaker and Lay Down Arms were in my hand at the end; I wanted both, there was no mana for them. In turn 5 I did not want Mirror Maiden (nothing of mine was worth a copy) and burned it.
- Turns with nothing to decide: none; turn 1 nearly (Loyal Hound and Coal Thrower paid exactly, only the burn was open).
- My best turn: turn 2. Burned The Field Marshal (Retainers arrive with Rush), played Muster: three Retainers at 2/1, Loyal Hound from 1/2 to 4/5, 4 to the hero and their Falconer broken by a Retainer. It needed Banner Bearer burned in turn 1 and the Hound still standing.
- Their best turn: turn 6. Molten Steel melting The Old River for 10, The Wounded General (hurt, so 10 Attack) for 10, Iron Wall for 6 Armor from my two minions, Ember Blade for 5, Shield Rush taken back for nothing for 9 from 9 Armor. It needed the 10-mana stone, the General hurt by my Stone Breaker the turn before, my two minions, and 9 mana.

### H

## Before match 1 (Hard, Priest against Rogue)
I know only what the first page says: burn a card each turn to pay, Priest copies or steals burned cards, heals each turn, and "Mercy Turned" makes healing hurt. I mean to burn the most expensive or doubled cards early, keep Mercy Turned if I see it, and trade minions before hitting the hero.

## Match 1: Hard, Priest (me) against Rogue, LOST, turn 10 (I had nine turns, going second)
- Asked of me: clearing a new board every turn. Rogue burned "Out of the Dark" for a 1/1 Shade with Charge again and again, took cards back from the fire for 0 and had 4 to 6 bodies from turn 4 on.
- How I stood: 30 at the start, 27 after my turn 4, 25 after turn 6, 26 after turn 7; lowest 12 as my turn 9 began, from 22; 0 on turn 10. Rogue ended at 26: I had hit the hero only with Open Heart.
- Knew the end from my turn 9: 24 Attack stood against me and two Smoke Bombs lay in their fire for 0. Two Taunts (Temple Guardian, Morning Star for 3) did not hold: Guardian killed by the Dragon, Morning Star sent back to my hand, 12 damage.
- Card I did not want by then: Call Them Back (5 mana for a body without its "when played"), it sat in my hand from turn 6 to the end. The Whisper came one mana too dear next to anything else.
- Turns with nothing to decide: turn 1 almost; turn 9 (the only two Taunts I could pay for).
- My best turn: turn 5. Coal Thrower burned for a Shade, Ash Gleaner fetched Wandering Healer (0 by then) out of the fire and burned Paper Ward for 3 Health, Cellar Scorpion killed Hearth Keeper, Healer gave 4. It needed Healer lying in the fire since turn 2.
- Their best turn: turn 9. Night Smuggler (cards taken back cost 2 less), Silent Visitor out of the fire destroyed my 7/7 Dragon, Dragon hit me for 7, Ashborn Falconer, The Lone Shadow as an 8/8. It needed three cheap cards in one turn and Visitor and Shadow in the fire.
- What the page said afterwards: "Turn 8 cost you the most"; its better line was The Whisper on their Red Sky Dragon and Morning Star taken back for the next turn, instead of my own Dragon.
- Did I do what I meant to? Yes with burning dear cards early (Morning Star turn 3, Dragon turn 6) and with trading first; Mercy Turned came on turn 8 and never got played.

## Before match 2 (Hard, Priest against Warrior)
Three things different: (1) burn the dearest cards on the first turns on purpose, because they get 1 cheaper each turn in the fire, and when my mana is spent take one back at the end of the turn for the next one (the page showed me that line for turn 8). (2) Hit the hero as well: Rogue ended at 26, so nothing I did shortened the match; Mercy Turned goes down as soon as I can heal beside it. (3) Not lean on one big Taunt while a card that sends it back lies in their fire; look at their fire before I end the turn.

## Match 2: Hard, Priest (me) against Warrior, WON, turn 13 (I went first)
- Asked of me: keep a board through Last One Standing (it left me one minion on turn 5 and again on turn 8) and get past Armor, which stood at 7 or 8 again and again and once at 15.
- How I stood: 30 at the start, 30 at my lowest, 30 at the end: the hero was never hit. Warrior 30, 24 after turn 6, 20 after turn 9, 6 after turn 12, 0.
- Knew the end from my turn 12: six of my minions stood and their two wipes were used; 14 Health went in that turn, 6 were left.
- Card I did not want by then: Open Heart, the second one. It gets cheaper per enemy minion and Warrior mostly had one, so it sat at 5 or 6 from turn 4 to the end. The Whisper went into the fire on turn 10.
- Turns with nothing to decide: turn 13 was only counting; turn 1 almost.
- My best turn: turn 11. A second Mercy Turned (4) and Wandering Healer (3) on the first one, which had 1 of 5 Health left: 4 healed, 8 damage, and three attacks for 6 took 15 Armor down to 1. It needed two Mercy Turned, one of them wounded beforehand by an attack on Stone Breaker, and 7 mana.
- Next to it turn 5: Stone Breaker had melted their Dragon the turn before, so it lay in the graveyard, and Call Them Back came out of my fire for 1 and gave me the 7/7.
- Their best turn: turn 5. Last One Standing on Silver Lancer: Stone Breaker and the 7/7 Dragon gone for one card. It needed three minions of mine.
- My mistake: on turn 12 I planned a kill on Open Heart getting cheaper per hurt minion of mine. The card says per enemy minion. Undo took it back.
- Did I do what I meant to? (1) yes, Call Them Back, Open Heart and two Guardians burned on turns 1 to 4 came back for 1, 0 and 0. (2) yes, every free attack went to the hero from turn 4 on, and Mercy Turned went down together with something to heal. (3) partly: I held a Guardian back only because my side was full.

## Before match 3 (Hard, Priest against Mage)
Read each dear card's words before I plan a turn on it, because I planned on a wrong reading of Open Heart. Keep Mercy Turned and the Healer in hand until both can go down in one turn: 4 healed did 8 that way. Against a class of spells spread the Health instead of the bodies: no more than three small minions out while a burn-all may come, since Last One Standing cost me five minions in two turns.

## Match 3: Hard, Priest (me) against Mage, LOST, turn 9 (I went second, eight turns)
- Asked of me: count what may come out of the fire. The Moon Queen makes every Ember in it happen again, Mirror Twin makes each happen twice, Sky Dancer adds 3 at each burn.
- How I stood: 30 at the start (27 before my first turn), 30 after turn 3, 27 after turn 5, 29 and 9 Armor after my turn 7, 21 as turn 8 began, 23 at its end, 0 in their next turn. Mage ended at 26.
- Did not know the end before it came. The figure on my hero said 8 and 7 more from their fire, so 15 against 23; it was 24: Falling Star 7, Mirror Twin 3, the Queen's Falling Star twice 4, Sky Dancer 2, Echo on Red Sky Dragon 4, and two attacks 4. The page says beside the figure that cards in hand are not counted.
- Card I did not want by then: The Whisper, 8 mana, in my hand from turn 6, never paid for. Speaker for the Ashes (7) the same.
- Turns with nothing to decide: none; turn 2 almost.
- My best turn: turn 7. Temple Guardian burned, Ash Gleaner took The Moon Queen (stolen the turn before) out of my fire and burned Wandering Healer, the Queen came for 2: 6 Armor, 3 Health, 2 damage on Sky Dancer and 2 on Temple Guardian. It needed Steal the Fire on her on turn 6 and five Embers in my fire.
- Their best turn: turn 9, as counted above. It needed Mirror Twin and Sky Dancer alive, a second Moon Queen in hand and Falling Star lying in the fire for 0.
- What the page said afterwards: "Turn 8 cost you the most". Its line: Red Sky Dragon back out of my fire for 3, which clears nearly their whole side, and Stone Breaker. Only Mirror Twin was left, with 1 Health. I had looked at the Dragon's price that turn and not at its words.
- Did I do what I meant to? Reading: partly, I read five cards on turn 8 but not my own Dragon. Mercy Turned and Healer together: no, I burned the Healer on turn 7 and Mercy Turned stayed in hand from the first turn to the last. No more than three small minions out: yes, and it did not save me, what killed me went to the hero.

## Before match 4 (Hard, Priest against Hunter)
(1) Before a turn that matters read my own fire card by card, not only prices: on turn 8 against Mage the Dragon lay there for 3 and would have cleared the side. (2) Add about ten to the figure on my hero once they hold four cards and 8 mana, because 15 shown became 24; under that line I put a Taunt or a clearing first and my own big minion second. (3) Play Mercy Turned by turn 5 or burn it: it lay in my hand a whole match.

## Match 4: Hard, Priest (me) against Hunter, WON, turn 14 (I went first)
- Asked of me: find out which trap lies face down before spending a good card on it. The box over a hidden trap lists what it still may be; an attack on a minion that sprang nothing ruled two out. Later: live through Charge out of their fire.
- How I stood: 30 at the start, 24 as turn 4 began, 26 after turn 5, 15 as turns 9 and 10 began, 21 as turn 11 began, lowest 11 on turn 13, 11 at the end. Hunter 28 after turn 1, 22 after turn 5, 16 after turn 9, 12 after turn 12, 2 after turn 13, 0.
- Knew the end from turn 13, when 10 of their 12 went in one turn. Not safely: a removal for Temple Guardian together with Open the Pit and Arrow would have been my last 11.
- Card I did not want by then: The Whisper, 8 mana, in my hand from turn 11 to the end, never paid for. In match 3 the same.
- Turns with nothing to decide: turn 1 almost; no other.
- My best turn: turn 6. Steal the Fire for 1 on their Jaws, Coal Thrower attacked and sprang Ambush, Snare and Ambush at once, Mercy Turned hit The Old Tracker for 3, Red Sky Dragon came out of my fire for 3 and killed all six of their minions. It needed the Dragon burned on turn 1, Steal the Fire down to 1 because they had four stones more, and the four Hounds standing there from their own traps.
- Next to it turn 13: Silver Lancer into Mother of the Pack, Stone Breaker and Temple Guardian on the hero, Ash Reader copied Open the Pit, Coal Thrower's Ember, three Hounds: 10 damage. It needed three enemy minions for three Hounds.
- Their best turn: turn 10. Beast Friend on Old Fox and Aimed Shot took down my 7/9 Morning Star the turn it came, then Blade Rat and a Hound hit me for 5.
- My mistakes: for turn 14 I had counted on Last Rites burned on the hero for 2. Its words are "You may deal 2 damage to a minion". Key Escape took it back; Ash Reader copied Mother of the Pack, her Ember gave a Hound with Charge, and two Hounds did the 2. On turn 7 I burned Speaker for the Ashes without thinking of its use later; it came back for 3 on turn 11 and copied The Horned King.
- Did I do what I meant to? (1) Reading my own fire: yes on turns 5, 6, 10 and 11, the Dragon and Open Heart both came from that; no on turn 13, see Last Rites. (2) Adding to the figure on my hero and clearing first: yes on turns 8, 10 and 11, I never fell below 11. (3) Mercy Turned by turn 5: yes, played on turn 5 with Open Heart, 6 damage to the hero, and again so on turn 9.

## Over the four matches
Lost to Rogue (turn 10), won against Warrior (turn 13), lost to Mage (turn 9), won against Hunter (turn 14). What I did in the two won ones and not in the two lost ones: Mercy Turned came down and a healing card was played beside it; in the two lost ones it never left my hand. Cards taken out of my fire for 0 to 3 came in all four, so that alone did not decide it. Four matches against four different decks do not show which of it mattered. What stayed the same: in matches 2 and 4 I planned a last turn on a card I had not read again.

### T

## Before match 1 (Hard, Paladin against Rogue)
I know only the first page: burn one card a turn to pay, "Summon small soldiers turn after turn. Your other cards make those soldiers stronger." So: soldiers early, keep them alive, then the strengthening cards. I burn the dearest card first.
## Match 1: Hard, Paladin against Rogue: WON in turn 7
- It asked: which card to burn. The cards with a sun work from the hearth, each also makes the hero power 1 cheaper (3, then 2, 1, 0).
- Began second, 30 to 30; the Rogue had two 1/1 with a rush at once and I was at 28 before my first card. Lowest and end: 7 to 0. Before the Rogue's last turn it stood 20 to 2; it dealt 13 in that turn.
- I knew it from turn 5 on: The Field Marshal taken back for 2, five shielded Retainers with Rush emptied the Rogue's side.
- Not wanted by then: Sworn Brothers (5) and two Stone Breakers (4): in my hand from turn 1 to 7, always something cheaper did more. Never played.
- Nothing to decide: turn 7 only (one attack ended it).
- My best turn: 4. Hearth Keeper (4 mana) let me burn two, Banner Bearer and Lord of the Castle; the free hero power then called two 2/2 with Rush, Lay Down Arms made the 4/4 a 1/1; the Rogue's three minions died, I lost one Retainer. It needed three suns in the hearth and the Hound already there (it grew to 4/5).
- Rogue's best turn: 5. With 7 mana Night Smuggler and Silent Visitor taken cheaply out of the hearth, Hearth Keeper destroyed, two Falconers more. It needed six stones, some at 0.
- Did I do what I meant? Soldiers early: yes. "Burn the dearest first": yes for the Marshal, then no: I burned what has a sun.
- Lost by a slip: in turn 2 my tap on "Play" ended the turn before my Retainer attacked.

## Before match 2 (Hard, Paladin)
Different: burn the cards with a sun in turns 1 to 3 on purpose until the hero power costs 0, because in match 1 the free Retainers from turn 3 on paid for everything. Swap away the cards of 4 and 5 without a sun at the start (they lay in my hand all match). Kill their side first and go for the hero only when two turns are enough.
(Match 2 is against the Warlock: "They burn several cards in one turn ... so they must win early.")
## Match 2: Hard, Paladin against Warlock: LOST in the Warlock's turn 7
- It asked: to clear big minions (8/8, 7/7 twice, 6/6 twice) with 2/2 soldiers, turn after turn, before they hit once.
- Began second, 30 to 30. After turn 3 I stood 25 to 20. Lowest before the last turn 11 to 16. End 0 to 22.
- I knew it from turn 6 on: the mark on my hero said 24 +14, and holding the stone The Last Fire read "2 damage to your hero for each stone. (If taken back: 14)". I had 11. In the end it was 8 from Ember Mountain and 3 from Drink the Heart, exactly 11.
- Not wanted: Sworn Brothers and Mirror Maiden (5 each) lay in hand to the end; 5 mana for one card was never free.
- Nothing to decide: none. The enemy hearth can be read card by card; in turn 4 I saw there that Lord Under the Fire would bring three minions out, and had no answer in hand.
- My best turn: 5. Break of Day (2 to all), Lord of the Castle burned, seven attacks by 2/2 Retainers: Pit Lord, one Red Sky Dragon and Lord Under the Fire dead, attack against me down from 29 to 10. It needed five Retainers from the turn before.
- Warlock's best turn: 5. Lord Under the Fire for 7: Pit Lord 6/6 and two Red Sky Dragons 7/7 stepped out of the hearth. It needed those three burned in turns 1 to 4 and Hearth Keeper alive for the second burn.
- Did I do what I meant? Suns burned in turns 1 to 3: yes, power free from turn 3. Swapped the 4s and 5s away: yes, and with them Stone Breaker, the one card that takes a stone out of their hearth.

## Before match 3 (Hard, Paladin, the Warlock again, to see whether it goes better)
Different: 1. keep Stone Breaker, because all that beat me came out of their hearth (Lord Under the Fire, the two Dragons, The Last Fire). 2. Kill Hearth Keeper the turn it comes, because with it they burned two a turn and had the big ones ready in turn 5. 3. Burn Fox Guard early, so that Retainers have Taunt: 11 of the damage I took went past Retainers without it.
## Match 3: Hard, Paladin against Warlock: WON in turn 4
- It asked: how many Retainers fit beside the two Hounds (a side holds six), and in which order to let them die so that new ones have room.
- Began first, 30 to 30. Lowest and end 27 to 0.
- I knew it from turn 3 on: both Hounds 6/6 and 6/5, the Warlock at 11 with an empty side. Everything Burns (3 to everyone) killed all the small ones and not the Hounds.
- Not wanted: none was in the way. Wandering Healer was never needed.
- Nothing to decide: turn 4 (12 attack against 8).
- My best turn: 3. Two old Retainers and one new one killed Hearth Keeper, The Field Marshal burned made the power free, two new Retainers made both Hounds +2/+2 before they attacked: 14 to the hero, then Stone Breaker melted Burning Mare. It needed both Hounds from turn 1, Lord of the Castle burned first, and Muster in turn 2.
- Warlock's best turn: 4. Everything Burns: three of my five dead, 3 to me. It needed only 4 mana.
- Did I do what I meant? Stone Breaker kept: yes, one of two, and played. Hearth Keeper killed the turn after it came: yes. Fox Guard burned early: no, The Field Marshal was better because Rush let a new Retainer finish the Keeper.

## Before match 4 (Hard, Paladin, another opponent)
Different: look for Loyal Hound at the start and play it BEFORE anything that calls Retainers, because in match 3 the Hounds took all the growth and stood above the 3-damage sweep; and count the places on my side before Muster, let old Retainers attack first.
(Match 4 is against the Priest: "They copy or steal the cards you burn, and heal every turn.")
## Match 4: Hard, Paladin against Priest: WON in turn 6
- It asked: to play many small ones although a card lay open in their hearth that sweeps them (Open Heart: 2 to all, 1 cheaper for each of my minions).
- Began second, 30 to 30. Lowest and end: 30 to 0. Not one point lost.
- I knew it from turn 5 on: 6 left for the Priest, 14 attack on my side, Lay Down Arms in hand for the one big blocker I could read in their hearth (Morning Star 7/9).
- Not wanted: two Silver Lancers, Wandering Healer, two Coal Throwers stayed in hand all match; four mana for one card did more each time.
- Nothing to decide: none; turn 6 was planned a turn ahead.
- My best turn: 3. The Field Marshal burned (power free, Rush), Drill Captain made five Retainers 3/2: Temple Guardian 2/7 and Ash Reader dead, 3 to the hero, Captain left standing. It needed four Retainers alive from the turn before.
- Priest's best turn: 6. Morning Star taken back for 6, with two Retainers from my own stolen Candle Priestess beside it. It needed the Star burned in turn 2 and two stolen stones.
- Did I do what I meant? Hound at the start: none came, I swapped two cards for one. Counting places before calling: yes, every call found room. New: I took a whole turn back (Undo twice) after I had read their stone, and burned Candle Priestess instead, so that a sweep would have left me two Retainers. The sweep never came.

## Before match 5 (Hard, Paladin, against the Mage, the last one)
Different: hold a finger on every stone of the other side's hearth at the start of each of my turns, before I play anything, because in matches 2 and 4 what beat me or nearly did lay there readable two turns before. Keep Lay Down Arms for the biggest one there, not for the first big one that comes.
## Match 5: Hard, Paladin against Mage: WON in turn 6
- It asked: to keep one big minion instead of many small ones, as Cold Moon (2 to all, Freeze) lay readable in their hearth from turn 3; and in turn 6 to count to 18.
- Began first, 30 to 30. Lowest 28, end 30 to 0.
- I knew it in turn 6 only: what stood there came to 17 against 18; Banner Bearer taken back out of my hearth for 0 made it 19.
- Not wanted: The Field Marshal, the second one: 6 mana, and as a stone it adds nothing the first does not do already.
- Nothing to decide: none.
- My best turn: 6. Banner Bearer back for 0, two Retainers for 0 (Hound to 12/10), Break of Day for the last 4 mana, Hound and Stone Breaker: 19. It needed the Hound alive since turn 2, Bearer burned in turn 3, and four suns, so that the power stayed free with one gone.
- Mage's best turn: 4 into 5. Cold Moon taken back killed three of my five and froze the other two, their Stone Breaker melted one of my two Banner Bearers. It needed Cold Moon burned in turn 2.
- Did I do what I meant? Reading their stones before playing: in turns 2, 3 and 4 yes, in 5 and 6 I read only the threat number and missed one new stone. Lay Down Arms for the biggest: yes, on the copy of my own Hound (6/7).

## Over the five
Won 4, lost 1 (match 2). What changed: from "burn the dearest" (1) to "burn suns until the power is free" (2), to Hound first and Stone Breaker kept (3), to reading their hearth and undoing a turn for it (4), to taking my own stones back when they cost 0 or 1 (1 by chance, 5 on purpose).

### I

# Match 1: Druid (me) v Rogue, Hard: LOST in turn 7
- What it asked of me: to choose each turn between one more stone and one card back out of the hearth, and to clear three or four minions every turn from turn 4 on.
- Life: 30 to 30 as it began; 21 (me) to 25 before my last turn; 0 to 25 at the end. I ended turn 3 far ahead on the board, and turns 5 and 6 level or a little ahead.
- From when I knew: not before it happened. I ended turn 7 at 21 Life with a 7/7 of mine against one 7/4 of theirs and thought I stood level. Then came 21 damage in one turn: Red Sky Dragon burned (2) and attacking (7), dagger (1), Out of the Dark (five Shades with Charge, three attacked: 3), Red Cut twice (4 and 4).
- What I read of it afterwards: "They had 6 mana, you had 3." I had 6 mana in turn 5, 5 in turn 6, 4 in turn 7. I took a card back in turns 3, 4, 6 and 7 and woke one with Awaken in turn 5; I never used the hero power.
- Card I did not want by then: Mirror Maiden (5 mana, my own board was always empty, so nothing of mine to copy). With 3 or 4 mana also Petal Beast (2/2 with two stones) and Shape Walker.
- Turns with nothing to decide: none; turn 7 nearly (the Dragon for 2 was plainly the best thing).
- My best turn: turn 3. Hearth Keeper for 4, Ember Mountain 8/8 back from the hearth for 1, then the Keeper's second burn: Red Sky Dragon, its Ember killed the Falconer, the Treant hit for 2. It needed: the Mountain burned from the deck by Sapling Rite in turn 1 (3 less), Spring Rain on it (2 less), four stones.
- Their best turn: turn 7, the 21 damage. It needed Out of the Dark, which counts the cards taken back in the whole match, two Red Cuts, the Dragon left alive from the turn before.

## Before match 2: what I mean to do differently
- Keep the hearth growing: burn a card every turn up to six or seven stones and take one back only when it clears their board or wins, because my mana fell 6, 5, 4, 3 while theirs grew to 6 ("They had 6 mana, you had 3").
- Use the hero power (3 mana: burn the top card, pays 1 back at once) whenever 3 mana would lie idle; I left it untouched and wasted 1 mana in four turns.
- Put a Taunt up and keep it up from about 20 Life on, and count what is not on the board: I looked only at the Attack in front of me and 14 of the 21 came from elsewhere.

# Match 2: Druid (me) v Rogue, Hard: WON in turn 7
- What it asked of me: to live through turns 2 to 4 with an empty board while the hearth grew, and then to choose the order inside a turn (what to burn, what to pay for first, what to take back last).
- Life: 30 to 30 as it began; lowest 7 to 15 before my last turn; 7 to 0 at the end (the page still showed 7 for them).
- From when I knew: turn 6. Their board was empty, I had 3/2, 7/7, 4/7 Taunt and 8/8 for 22 Attack against 15 Health, and Taunt before my 11 Life. Turn 7: Mountain and Dragon, 15.
- Card I did not want by then: Mirror Maiden again (burned in turn 4), and The Woods Walk in hand, 5 mana, while the one in the hearth cost 0.
- Turns with nothing to decide: turn 1 (burn a 10-cost card; I left 2 mana unspent rather than play Spring Rain on one card) and turn 7 (the win lay there).
- My best turn: turn 6 with 7 mana. Keeper hit for 3, burned Red Sky Dragon for 2 at the hero, took the other Dragon back for 1 (3 damage to all: both their minions gone), Shape Walker with Taunt for 5, Ember Mountain 8/8 for 1. It needed two Forest Kirins in the hearth (big cards 4 cheaper), six stones, a Hearth Keeper that had lived a turn. Turn 5 was nearly as good: Keeper, Wild Swing at the hero, The Green Star for 0, their board empty and 8 damage at the hero.
- Their best turn: turn 3, 8 damage and a Hearth Keeper of theirs, my own Keeper sent back to my hand. It needed Quick Hands, the hero power and a Red Sky Dragon burned twice in the turn for 2 each.

## Did I do what I meant to
- Hearth: yes. Mana at the start of turns 1 to 7: 1, 2, 4, 6, 7, 7, 7; I took a card back in turns 5 and 6 only, and both times burned another in the same turn.
- Hero power: once, in turn 2 (it burned The Woods Walk, which gave a Treant); later the mana always had something better.
- Taunt and Life: half. I was at 15 before I thought of it and put Shape Walker up only in turn 6 at 11 Life; I did count their burst from hand each turn from turn 5 on.
- What I would add for a next one: burn both Kirins early, before the big cards are needed, and keep Wild Swing for the turn The Green Star comes down.

### U

# Fights

## Before match 1 (Priest, Hard, against the Rogue the page put there)
I know nothing of the deck. The first page says the Priest "wins late" and heals every turn, and the Rogue "wins early". So I mean to live first: answer their minions, heal, and burn the dearest cards I cannot soon play.

## Match 1: Hard, Priest against Rogue. Lost on turn 10 (their turn), at 26 for them
- Asked of me: to answer two or three new minions every turn with one or two cards. My mana was the narrow thing: 7 to 9 cards in hand all the time, 3 to 6 mana.
- Stood: 28 as my first turn began (they burned a dragon at me), 20 to 27 up to turn 6, then 23 to 9 in their one turn 7, lowest 6 before the last, 0 at the end. Them 30, 28, 26.
- Knew it from turn 7 on: a dragon and five Shades against my empty side, and I had only 4 mana because the Grandmaster had taken two of my stones out.
- Did not want: Steal the Fire (three drawn; it is dear just when I have caught up) and Call Them Back (5, never affordable beside anything else).
- Turns with nothing to decide: none.
- My best turn: turn 6. Burned the Healer (3 Health), The Grandmaster for 6, he brought Red Sky Dragon and Last Rites out of the hearth for 0 each, the dragon hit their three minions for 3. It needed the Grandmaster copied by Ash Reader on turn 2 and the dragon lying in the hearth since turn 1. Beside it turn 3: Coal Thrower burned at one minion, Reader killed it, Burning Prayer the other, both sides cleared for 3 mana.
- Their best turn: turn 7. Dragon for 2, my dragon gone, Out of the Dark taken from the hearth: five Shades with Charge, 14 damage in one turn. It needed four or five cheap cards in one turn.
- Did I do what I meant? Yes for answering and healing. But living was not enough: I hurt them for 4 in ten turns.

## Before match 2 (Priest, Hard)
1. Use an answer in the turn I have it, and never save it: on turn 6 I kept a free Last Rites for later, their Grandmaster and Lone Shadow stayed, and the next turn cost me 14.
2. Leave my stones in the hearth and burn every turn: after two went out I was at 4 mana on turns 7 to 9 with nine cards in hand.
3. Keep Open Heart for three or more enemies, and get something with Taunt or Mercy Turned down before turn 6, so that my heals also hurt them: with 4 damage in ten turns I cannot win however long I live.
(The other side is the Rogue again: "Again on Hard" keeps both decks. I kept five cards and swapped Steal the Fire.)

## Match 2: Hard, Priest against Rogue. Won on turn 11, at 30 for me
- Asked of me: to clear two or three new minions a turn as before, and from turn 7 on to choose which stone comes back and what mana it costs me.
- Stood: 26 as my first turn began, which was also my lowest; 27 to 29 up to turn 8, 30 from turn 9 to the end. Them 30, 28 (turn 5), 26 (turn 6), 17 (turn 9), 6 (turn 10), 0.
- Knew it from turn 9 on: Morning Star hit their hero for 7, Open Heart and a dragon for 3 emptied their side, and I had two minions with 7 Attack.
- Did not want: Stone Breaker (drawn for turn 5, never played; every turn something else was better for the mana). At the end my hand was full: on turn 11 Mercy Turned and Silver Lancer were drawn and lost.
- Turns with nothing to decide: none.
- My best turn: turn 10. Call Them Back for 5 brought Morning Star back to the table, Out of the Dark came out of my hearth for 0 and made four Shades with Charge, and dragon and Shades hit for 11: 17 to 6. It needed Out of the Dark stolen from their hearth on turn 7, three cards taken back before it, a dragon that had lived through their turn, and Morning Star among the dead.
- Their best turn: turn 11. Smoke Bomb sent Morning Star back to my hand, Falconer and Silent Visitor attacked the dragon to death, the Smuggler killed a Shade: both my big minions gone in one turn. It needed Smoke Bomb and two minions that had stayed on the table.
- Did I do what I meant?
  1. Answers at once: mostly. The first Last Rites killed the dragon in the turn I drew it. The second I held from turn 8 to the end and never played.
  2. Stones stay in the hearth, burn every turn: only up to turn 6. On turns 7 to 10 I took one back every turn (dragon for 2, Morning Star for 4, dragon for 3, Out of the Dark for 0) and fell from 7 mana to 4. What I meant was too strict: early I burned dear cards, and later they came back cheap and won the match.
  3. Open Heart only for three or more: yes, on turns 5 and 9. Taunt before turn 6: yes, Temple Guardian on turn 4. Mercy Turned I never played.

# The first round, 27 and 28 December 2026

Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.

- D = nine-desk: knows card games, at a desk, Regular and then Hard
- W = nine-wiki: reads the wiki first and plays to win, Hard and then Regular
- P = nine-phone: on a phone held sideways, Regular and then Hard
- R = nine-road: knows deckbuilders, at a desk, one match on Regular and then the road

## WRONG

### P28 WRONG: the list "What happened" did not move at one of three pulls
where: match 2, after the end, pictures 196-2 and 196
did: pulled the list down from 1240,250 to 1240,650, then at once from 1240,250 to 1240,550, later from 1240,300 to 1240,680
expected: it rolls each time
saw: the first and the third pull rolled it, the second left it where it was. The second followed close on the first; I do not know whether that is why

(added to 21 and 26: back on the first page a grey broken window has joined the red one, and the Warrior's picture still wears the red one, picture 199; that fits a match won and a match lost, but still no word says it)
**looked up:** not found again: 32 pulls on this same list on a phone held sideways, quick ones one after the other and slow ones, from four places, and each rolled it. The page of the picture was an old one


## CANNOT TELL


## UNFINISHED


## Mended, or meant so

### ~~D1 WRONG: the button "Keep this hand" lies on the word "Undo" and on my piles of cards~~  (also D4, W7, W8, P2, P5, P6, P8)
where: match 1, opening hand, picture 003
did: pressed Regular on the first page (Warrior against Rogue)
expected: each button and pile to stand free, so that I can read it
saw: "Keep this hand" covers the right part of a grey "Undo" (only "Und" with half an o is left), and both cover my deck (24) and a second pile whose number (0) is half hidden
**looked up:** mended in 067320363d (the shared styles came after the game's own when the door was opened by its address; all twelve games)
**looked up:** D4: the same cause, mended in 067320363d
**looked up:** W7: the same cause, mended in 067320363d
**looked up:** W8: the same cause, mended in 067320363d
**looked up:** P2: the same cause, mended in 067320363d; the heading and the names in f6ce662b7c
**looked up:** P5: the same cause, mended in 067320363d
**looked up:** P6: the same cause, mended in 067320363d
**looked up:** P8: the same cause, mended in 067320363d

### ~~D2 CANNOT TELL: two diamonds stand at the start, a white 0 on my side and a dark 1 on the other side, with nothing saying what they count~~
where: match 1, opening hand, picture 003
did: only looked
expected: the first page says burned cards pay for what I play, so I take them for what each can pay; then I expected 0 and 0
saw: mine is white with 0, the other's is dark with 1, and no word at either
Added to 2 (picture 007): resting the pointer on the dark diamond says "Their mana next turn: 1. 1 for each stone in their hearth, and 1 for its own fire." So the two are different things: mine now, theirs next turn.
**looked up:** in f6ce662b7c both show the mana of the coming turn while the first hand is chosen; pointing says it in words

### ~~D3 CANNOT TELL: whether I get new cards for those I put back~~
where: match 1, opening hand, picture 009
did: pressed Last One Standing and Stone Breaker; both went dark
expected: words that tell me if others come for them, before I press
saw: only "Tap the cards you do not want" and the button "Put back 2 cards"
**looked up:** mended in f6ce662b7c: "Tap the cards to swap", "Swap 2 cards"

### ~~D5 CANNOT TELL: what "-3" and a flame with "-1" on my hero say~~
where: match 1, turn 1, picture 011
did: nothing; it stood there as my turn began, and "-1" already during the other side's turn
expected: a number that flies up when I lose life and goes away
saw: 30 became 29; "-3 (flame) -1" stays. Nothing says what the 3 is.
Added to 4 (pictures 012 to 014): the pointer on the places where they should lie shows nothing either, and after a full minute it is still so. I load the page anew.
Added to 4 (picture 015): after loading anew all is there: eight cards in my hand, two enemy minions, a fireplace, a lit table, and my hero stands in another place (top left instead of over the left edge). The match had not moved on.
Added to 1 (picture 015): after loading anew "Undo" and "End turn" also stand apart and cover nothing but the edge of the round sun-and-moon picture.
Added to 5 (picture 020): the pointer on the numbers says "They can deal 4 next turn. 3 with what is in play, 1 with Out of the Dark from their fire. Cards in their hand are not counted." So it is what is threatened, not what I lost.
**looked up:** meant so: it is what they can deal to you next turn, and pointing says so, as the player found

### ~~D6 CANNOT TELL: why I have one mana more than the rule on the page gives me~~
where: match 1, turn 1, pictures 015 and 023
did: looked at the diamond as my first turn began, and rested the pointer on it after I burned a card
expected: 1 with an empty hearth, 2 after the first stone ("1 for each stone in their hearth, and 1 for its own fire", said of the other side)
saw: 2 with an empty hearth, 3 after the first stone; it says only "Your mana left: 3. It pays for cards and the hero power. What is left when the turn ends is lost."
**looked up:** mended in f6ce662b7c: pointing at the mana says why there is one more in the first turn

### ~~D7 CANNOT TELL: who "Tetsu the Smith" is~~  (also P17)
where: match 1, turn 4, picture 036-3
did: watched the other side's turn: "Rogue plays Twin Knives on Tetsu the Smith"
expected: "on Warrior", since the page names me Warrior everywhere ("You play Warrior", "Warrior v Rogue")
saw: a name I had not met. My life went down by 2 with it, so I take it to be my own hero.
**looked up:** mended in f6ce662b7c: a hero is named by its class, "attacks Warrior"
**looked up:** P17: the same

### ~~D8 CANNOT TELL: what the "-1" in a white diamond at my deck counts~~
where: match 1, turn 10, pictures 098 and 099
did: played Smelt, which drew me a card (deck "1 left"); then rested the pointer on the "-1"
expected: words for the "-1" itself
saw: a "-1" new at the deck, and a bent arrow new on my oldest stone; the words are only "With no cards left, every draw takes back your oldest stone. Without a stone it hurts your hero: 1, then 2, then 3." I take it that next turn I draw two with one card left, and so lose one stone and one mana; it is not said.
**looked up:** mended in 89d588664a: pointing at the -1 says "Your deck has too few cards for the next draw. The oldest stone goes back to your hand instead."

### ~~D9 WRONG: the shield that foretells my Armor lies on the red number of what threatens me~~
where: match 1, turn 10, picture 100
did: pulled Shield Rush out of the hearth and held it over the enemy hero
expected: to read both what is left of my Armor and what they can do to me then
saw: a grey shield "0" covers the left of the red sign; of the skull and the minus nothing is left, only "7 (flame) -4" stands there
Added to 7 (picture 104): "You attack Kuro Nightblade with Tetsu the Smith" in the list of what happened: so Tetsu is my hero and Kuro the other one. Neither name stands at the heroes on the table.
**looked up:** mended in 89d588664a: the red number moves up when the Armor as it will be is shown

### ~~D11 WRONG: a card I drew was lost, and nothing told me~~
where: match 2, turn 5, start of my turn, pictures 148 (and 148-7), 152 and 153
did: ended turn 4 with nine cards in my hand; my next turn drew two
expected: that both come into my hand, or words saying that the hand holds ten and one is lost
saw: ten cards in hand, the deck went from 11 to 9, the pile of gone cards from 4 to 5 with Scroll Keeper on top. In the list "What happened" the last line is "Shaman ends the turn"; no line about it, and no word on the table at any moment I was shown.
Added to 11 (match 2, turn 6, picture 169): the list does say it, under "Shaman ends the turn": "You have a full hand, and the card is lost". In turn 5 (picture 152) the list opened with "Shaman ends the turn" as its lowest line and nothing showed that one more stood under it, so I took it to be missing. On the table itself I saw no word.
Added to 9 (match 2, turn 6, picture 175): the same again while I hold The Moon Queen over the table: the shield "6" covers the skull and the minus, "13 (flame) -4" is left.
**looked up:** mended in 3fec53c8d8: a card lost to a full hand is held up with "Hand is full", and "What happened" names it; with a test

### ~~D12 CANNOT TELL: a sign in the top bar is gone, the one like three lines of wind~~  (also W13)
where: match 2, turn 6, pictures 176 and 178
did: pulled two attacks; the page did not answer (the machine had run out of memory just then, so I do not count that against the page); a minute later it answered again
expected: the same five signs at the top right as before, as I had pressed none of them
saw: four; the wind is missing. Of my two attacks neither was made, all else stands as it was. I had never pressed that sign and do not know what it does.
Added to 12 (picture 180): the wind sign is back by itself after my next move.
**looked up:** mended in 2a2121adf6, for all games: the wind (the sound of the place) came only at the first move after the page was loaded
**looked up:** W13: the same, mended in 2a2121adf6

### ~~D13 WRONG: the plate that asks me to choose an enemy stone lies on the stones I am to choose from~~
where: match 2, turn 7, picture 192
did: let Stone Breaker go on my side of the table
expected: all seven stones of the enemy hearth lit and in sight, as the plate says "Stone Breaker: choose a target. When played: Melt a stone in the enemy's hearth."
saw: only the first two stones stand free; the plate covers the other five, with their pictures and costs
Added to 13 (picture 193): the covered stones can still be pointed at through the plate (the arrow goes to it, their mana shows 8 to 7), but one has to know from before which lies where.
**looked up:** mended in 89d588664a: the plate lies over your own stones when one of theirs is to be chosen

### ~~D14 CANNOT TELL: whether the minions in the iron frame (Taunt) can be chosen~~  (also P24)
where: match 2, turn 8, picture 205 (the same in turn 5, picture 155)
did: played Echo, chose Red Sky Dragon's Ember; the page says "Red Sky Dragon: choose a target"
expected: the thin red line round everything I may choose, as it stands round the heroes and all other minions
saw: none round the two Fox Spirits and the Stone Spirit, so they look forbidden. In turn 5 the spirit without the line could be chosen after all.
**looked up:** mended in e4e72ce527: the red line goes round the iron of Taunt, and is stronger round every minion one may choose
**looked up:** P24: the same: the iron of Taunt lay over the red line

### ~~D15 CANNOT TELL: where the other side's Temple Guardian came from~~  (also D16, P27)
where: match 2, turn 9, picture 212
did: opened "What happened" after their turn
expected: the card taken back to be the card played next, by its own name
saw: "Shaman takes Mirror Maiden back", then "Shaman plays Temple Guardian on Temple Guardian". Mirror Maiden is not named as played anywhere. From what I read on that card in turn 5 I guess it is she, turned into a copy of mine.
**looked up:** mended in e4e72ce527: things are named as what they were ("plays Mirror Maiden on Temple Guardian"), and her turning into the copy is a step of its own, on the table and in the list
**looked up:** D16: the same: "plays Frog Song on The Moon Queen"
**looked up:** P27: the page was from before the mend (last loaded at 00:10Z): it was Mirror Maiden, who became a copy of The Old River. Now the list says "Druid plays Mirror Maiden on The Old River", then "Mirror Maiden is now a copy of The Old River"

### ~~W1 UNFINISHED: three of the eight words on the page "Words and signs" have no sign beside them~~
where: before match 1, wiki, Words, picture 005
did: pressed "Words" in the wiki
expected: a sign beside every word, since the page is called "Words and signs" and Burn, Ember, Glow, Trap and Melt have one
saw: an empty place to the left of "Hearth", "Stone" and "Dim"
**looked up:** mended by h-draft in c21b7884bc

### ~~W2 WRONG: the cards on the page "Hints" lie on one another and cover each other's words and costs~~
where: before match 1, wiki, Hints, picture 006
did: pressed "Hints" in the wiki
expected: to read the cards the hint is about
saw: in each row of cards the right one covers the rest of the left one's sentences: "When played: Deal 3 da", "Ember: Deal 2 damage", "At the end of your turn", "Your Embers happen tw"; the cost of all but the last card is covered too
**looked up:** mended by h-draft in c21b7884bc

### ~~W3 WRONG: on the deck page the "×2" lies over the red "+ Hold" button and over the end of a card's words~~
where: before match 1, wiki, Decks, Paladin, pictures 008, 009 and 010
did: rolled the page down, the pointer resting on "Sworn Brothers"
expected: to read the button and the words whole
saw: "+ Hol" and half a "d", the rest under "×2"; on "Muster" the end of "Summon a Retainer." is under "×2" as well
**looked up:** mended by h-scp in 0b54aec756; looked at in the Mage's deck: the count lies on nobody's words

### ~~W4 CANNOT TELL: what "+ Hold" would do with a card~~
where: before match 1, wiki, Decks, Paladin, picture 009
did: rested the pointer on "Sworn Brothers"
expected: a word that says what it is for
saw: a red button "+ Hold", nothing on the page that says what is held, where, or for what
cleared up (picture 011): pressed it; the card lies in a dark strip at the bottom with "Hold another beside it." and "Let go", so it is for comparing two cards.
**looked up:** meant so: the player found it by pressing; the button itself is h-scp's

### ~~W5 WRONG: the words of a held card cannot be read, they are almost the colour of the card~~
where: before match 1, wiki, Decks, Paladin, picture 011
did: pressed "+ Hold" on "Sworn Brothers"
expected: the same card, readable, as above in the list
saw: name, cost and sentence in pale cream on beige
**looked up:** mended by h-scp in 0b54aec756: nothing is held there any more

### ~~W6 WRONG: the label of one sign lies on the sign below it~~
where: before match 1, wiki, Words, picture 013
did: rolled the page down, the pointer resting on the sign "Destroys one"
expected: to read the signs, each with its words
saw: the label "On a spell: destroys one" covers the next sign and all of its words; it only repeats what already stands beside the first sign
**looked up:** mended for all in 4be2caee24

### ~~W9 WRONG: the red number at my hero said "-2", and the other side dealt 10 in that turn~~
where: match 1, turn 4 to 5, pictures 047, 048-4, 048-6 and 048
did: ended my turn with 10 life and a red "-2" beside my hero
expected: about 2 damage, since the wiki says of this sign "What the other side can deal to him in its turn"
saw: five Shades with Charge out of a spell, a burned Red Sky Dragon and Red Cut: 10 damage, I was dead; neither the page nor the wiki says that the number leaves out cards in their hand
**looked up:** the number is right for what lies open (Night Smuggler, 2), the other 8 came out of the hand; the wiki now says that the hand is not counted, as the sign itself does when one points at it: a94018d6da

### ~~W10 WRONG: the last page shows the killing card with "2" beside its damage sign, but it dealt 4~~
where: match 1, the end, pictures 048-6 and 048
did: nothing, the match had ended
expected: the damage it did to me
saw: "Your hero fell", Red Cut with a "2"; I had 4 life before it and 0 after it
more to 9 (picture 049): the list "What happened" shows four of the five Shades attacked (4), the burned Dragon dealt 2 and Red Cut 4.
**looked up:** mended in a94018d6da: the last page says 4, and a card of theirs that is held up says "(Now: 4)"; with a test

### ~~W11 CANNOT TELL: a small sign that is new at the top right of the first page~~  (also D10, P21, W14)
where: after match 1, first page, pictures 051 and 052
did: rested the pointer on it
expected: a word that says what it is
saw: a tiny window with a break in it and no word; it was not there before the match, so it may stand for the match I lost
more to 7 (match 2, picture 055, after the page had been brought up to date): the opening hand now lies over the clear table, "Undo" stands whole beside "Keep this hand".
**looked up:** mended by h-clankers in 86a7704ec5; looked at: "Won on Regular.", "Won 1 on Hard"
**looked up:** D10: h-clankers mends it for all (the label of the matches played)
**looked up:** P21: the same
**looked up:** W14: the same: your last matches; h-clankers gives them their words

### ~~W12 WRONG: the page did not answer once, and the card I was pulling stayed in the hand~~
where: match 2, turn 6, between pictures 095 and 096
did: pulled Red Cut onto their hero
expected: 4 damage, as the card said
saw: "the page does not answer"; after a minute the match stood as before the pull, nothing lost, and the same pull then worked (picture 097). The machine was short of memory in those minutes, so it may not be the page's doing.
**looked up:** the machine was out of memory in those minutes (the kernel ended browsers at 00:16); nothing was lost and the same pull then worked

### ~~W15 WRONG: the words of a card that lies hidden behind the end page cover "You won"~~
where: match 2, the end, picture 101
did: rested the pointer on the first of the two small signs
expected: only the word for that sign
saw: "Lost on Hard." and besides it the whole text of Roof Runner, a minion behind the end page, lying over the first half of "You won"
**looked up:** mended: on the last page nothing of the board behind it is told of any more, and a mark of your matches says one thing, under a mouse and under a finger (all twelve games) in b8602da2d6

### ~~P1 WRONG: on the opening hand the card texts run off the bottom of the page and cannot be read to the end~~
where: match 1, opening hand, picture 003
did: pressed Regular
expected: to read all four cards before I decide which I do not want ("Tap the cards you do not want")
saw: Molten Steel stops at "Deal damage equal to its printed cost to", Red Sky Dragon stops at "Ember:"; the rest is below the edge
**looked up:** mended in f6ce662b7c: the first hand stands with its words whole, with four cards and with six

### ~~P3 CANNOT TELL: words nobody has explained to me: "stones", "hearth", "Melt", "Ember"~~
where: match 1, opening hand, picture 003
did: read the cards
expected: the first page spoke only of burned cards that pay ("the burned ones pay for those you play")
saw: "Melt one of your stones", "it becomes a stone in your hearth", "Ember:"; I do not know whether a stone is a burned card

(added to 3: holding the dragon says "Ember: Happens when the card is burned.")
**looked up:** meant so: a held finger explains Ember, and "How it plays" says what a stone is, as the player found

### ~~P4 WRONG: holding a card on the opening hand does not show the part of its text that is cut off~~
where: match 1, opening hand, picture 004
did: held the finger on Red Sky Dragon
expected: the whole card with its whole text
saw: a small sheet with "Neutral · Minion", "Ember: Happens when the card is burned." and "Wiki"; neither the name nor the card's own text, so what its Ember does stays unread

(added to 1: pulling the text upwards with the finger does not roll it either, picture 006)
**looked up:** f6ce662b7c: the words now stand whole on the card itself, the sheet only explains single words

### ~~P7 WRONG: the sheet "How it plays" runs off the bottom of the page and does not roll~~
where: match 1, turn 1, pictures 014 and 015
did: menu, "How it plays", then pulled the sheet upwards with the finger
expected: the rest of the rules (how to play a card, how to attack), and the lower edge of the sheet
saw: only "Burn a card for mana" with two sentences; the sheet goes on below the edge and stays where it is
**looked up:** mended by h-draft in abd97f85c5

### ~~P9 WRONG: the sheet of the last card in my hand is squeezed to a narrow strip and its text cut off~~
where: match 1, turn 1, picture 021
did: held the finger on the rightmost card
expected: a sheet as wide as for the other cards (pictures 018, 019)
saw: a strip a third as wide; "The Wounde", "Genera", "Warrior · Mi", "Charge. Ha", "Attack while", "Can a", "the turn it co"; the closing cross lies on the word "The"
**looked up:** mended in f6ce662b7c: a card that is read is never narrower than its words need

### ~~P10 CANNOT TELL: the card whose sheet I opened is not shown with it~~
where: match 1, turn 1, pictures 018 and 019
did: held Hearth Keeper, then Anvil Brute
expected: the card large beside its words
saw: only the sheet, and a gap in the hand where the card was; with the rightmost card (picture 021) the card does stand above the sheet
**looked up:** mended by h-clankers in 86a7704ec5; looked at: the card stands whole beside its words

### ~~P11 WRONG: a card pulled into the fire went back into the hand and nothing said why~~  (also P14)
where: match 1, turn 2, picture 035
did: closed the sheet of Shield Rush and at once pulled Red Sky Dragon into the fire
expected: the dragon burns and asks for a target ("Ember: Deal 2 damage to any target")
saw: the dragon stands in the hand again, no word; taken a second time at the same place it goes along with the finger (picture 036)
**looked up:** mended in f6ce662b7c, in play.tsx for every game: a finger that leaves the hand at its side, onto a place that takes the card, takes the card along; with a test
**looked up:** P14: the same cause, played before the mend was on their server

### ~~P12 WRONG: the heading that asks for a target is cut in half by the bar and covers the enemy's row~~
where: match 1, turn 2, picture 037
did: burned Red Sky Dragon
expected: to read the heading
saw: of "Red Sky Dragon: choose a target" only the lower half of the letters shows under the bar; the board with "Deal 2 damage to any target." lies over the row of enemy stones and the top of the enemy minion
**looked up:** mended in f6ce662b7c and e4e72ce527: on a phone held sideways the question hangs on the wall beside your hero and covers nothing

### ~~P13 CANNOT TELL: after I tapped the target the page shows what would happen but not how to make it happen~~
where: match 1, turn 2, picture 038
did: tapped the enemy Falconer as target of the dragon's Ember
expected: the damage falls; or a button to confirm, as with my hero's power, where the button said "+3 Armor"
saw: an arrow, a broken card, 2 going to 0, and the same heading "choose a target"; the button says only "Put back". I guess at tapping the target a second time

(added to 13: yes, a second tap on the target does it)

(added to 9: not only the last card. In a hand of seven the sixth, Last Stand, has the narrow strip too: "Last Stan", "Choo", "minion.", "all the e"; picture 046. I cannot read what the card does. The other cards of the same hand had wide sheets)
**looked up:** mended by h-yugioh in 79927f3b8a, for the hero's power (and a Pokémon's retreat) in ec9068d37a: the big button says "Play", "Burn", "Use" and does it, "Put back" stands where Undo was

### ~~P15 WRONG: the text of a card the other side plays runs off the bottom of the page~~
where: match 1, turn 3 of the Rogue, picture 051-3
did: watched its turn
expected: to read what Twin Knives does to my Hearth Keeper
saw: "When played: If they played another card this turn, they deal 2", the rest is below the edge
**looked up:** mended by h-clankers in 86a7704ec5, and Nine Fires' own words under the pane in f6ce662b7c; looked at

### ~~P16 WRONG: the line in the bar that tells what the other side does is cut short~~
where: match 1, turns 2 and 3 of the Rogue, pictures 042-2, 042-3, 051-3, 051-5
did: watched its turns
expected: whole sentences
saw: "Rogue uses Out of the Fire on Ashborn F...", "Rogue plays Throwing Stars on Ashborn ...", "Rogue plays Twin Knives on Hearth Kee...", "Rogue attacks Tetsu the Smith with Kur..."
**looked up:** mended by h-kindling in 463eff7c66; looked at: "Druid plays Stone Breaker on Falling Star" stands whole in the bar

### ~~P18 UNFINISHED: the red Ember label of the top card on my small discard pile sticks out of the pile and under the sun disc~~
where: match 1, turns 4 and 5, pictures 058, 061, 073
did: a card with an Ember label came to lie on the pile
expected: a small pile with its number, as the enemy's
saw: the label is about as large as in the hand, wider than the pile, its end runs under the round window with the sun, and the number lies on it

(added to 9: Last Stand has the narrow strip again when held in the hearth, match 1, turn 7, picture 086, after the page was brought up to date and loaded anew: "Last Stan", "Cho", "minion.", "all the", "Taken", "costs 1,", "have 1 m", "from t". The Wounded General held in the hearth had a wide sheet, picture 078. So it is not the place alone. I still have not read what Last Stand does)

(added to 9: the "Wiki" word on the strip leads to a page with the whole card, picture 087. It is called Last One Standing, not Last Stand as I guessed from the cut letters: "Choose a minion. Destroy all the others.")
**looked up:** mended in 89d588664a: a small pile shows no label (the players had the older build until 01:15)

### ~~P19 CANNOT TELL: whether "(Now:5)" on Ember Blade counts my melted stones or the Attack the blade would have~~
where: match 1, turn 8, picture 099
did: held Ember Blade
expected: the sentence before it speaks of stones melted this match, so a count of those
saw: "+1 Attack for each stone you have melted this match. (Now:5)"; by my count I have melted 3, and the card's Attack shows 5
**looked up:** mended in 89d588664a: it says "(Now: 5 Attack)"

### ~~P20 WRONG: on the last page of the match the words fall out of their board~~
where: match 1, after the end, picture 110
did: looked, after the enemy hero fell
expected: the words inside the yellow board under "You won"
saw: the upper half of the board is empty; "Rogue's hero fell" stands at its lowest edge, "You still had 27 life." below the edge on the pattern of the table, the round picture of my hero half outside, "Look back" far below on the row of my stones, hardly to be told from a label of the table; "Again on Regular" sits at the bottom of its red field

(added to 17: "What happened", picture 112, says "You attack Kuro Nightblade with Tetsu the Smith", so Tetsu is my hero and Kuro Nightblade the Rogue's)
**looked up:** mended with af0d7c4aeb: on a phone held sideways the last page hangs larger and its words and buttons stand in it

### ~~P22 UNFINISHED: the figure on my hero's power has no head~~
where: match 2, turn 1, picture 125
did: held Moonbeam
expected: a whole figure in the round window
saw: a blue robe with arms and legs; where the head should be there is the diamond with the 2, and nothing of a head beside it
**looked up:** mended in 2a2121adf6: the diamond stands beside the figure's head, on the board too

### ~~P23 CANNOT TELL: what is "hidden" when I hold a card over the fire with Sky Dancer on the table~~
where: match 2, turn 3, picture 138
did: held Silver Lancer over the fire
expected: a word that the 3 damage falls at random, as the card says ("split at random among all enemies")
saw: "Something hidden could change this", and ? on the enemy hero and its minion; I know of no hidden card, and take it that chance is meant

(added to 12: in match 2, turn 4, picture 143, the heading "Echo: choose a target" can be read whole; the board still lies on the enemy's row of stones, four of the diamonds are under it)

(added to 12: with a longer text, Scroll Keeper in match 2, turn 5, picture 150, the board covers the whole row of enemy stones and the top of the enemy's minion; the heading itself is whole)

(added to 18: still so after the page was brought up to date, match 2, pictures 127 and 155: the red label is wider than my discard pile and the number lies on it, "6" over the flame)
**looked up:** mended in e4e72ce527: nothing was hidden, chance was meant; the sentence is gone (it lay over the enemy stones as well), the ? on each one that may be hit says it

### ~~P25 WRONG: the preview of my armor lies on the number that tells what will strike me~~
where: match 2, turn 9, picture 191
did: held The Moon Queen over the table
expected: to read how much damage is still coming, and beside it the 3 armor I would get
saw: the green shield "3" and the white shield "0" cover the skull, the minus and part of the red label; only "21" is left to read, and the skull is gone

(added to 20: the same after the lost match, picture 193, though the page had been brought up to date: "Attack, yours had 6." falls over the lower edge of the board and is hardly to be read, the card The Old River hangs half out, "Look back" lies on the row of my stones, "Again on Hard" sits at the bottom edge of its field)
(added to 16 and 17: in match 2 every line in the bar that I saw was whole, and it calls me "Mage": "Druid attacks Mage with Ashborn Falconer", picture 193-1)
**looked up:** mended in 2b4ddc229b (the page was from before it): the red number moves up over the Armor as it will be; looked at in this match on both phones

### ~~P26 CANNOT TELL: two tiny windows on the last page, an orange one and a grey broken one~~
where: match 2, after the end, picture 193
did: looked
expected: a word beside them
saw: no word; I guess one stands for the match I won and one for the match I lost
**looked up:** meant so: they are your last matches, a whole window won and a broken one lost, as was guessed; no word stands beside them, a touch says it ("Lost on Hard.", since b8602da2d6). The sheet round them, whose glass ended too early in this picture (194), is whole in today's build, also with marks on it and when one comes by the first page

### ~~R1 CANNOT TELL: the dark diamond at the end of each row of slots says 1 for me and 2 for the other side, and I do not know what it counts~~
where: match 1, opening hand, picture 005
did: pressed "Regular" and looked at the first page of the match
expected: at the start both sides have nothing yet, so the same number
saw: a dark diamond "1" left of my empty row, a dark diamond "2" right of the other side's empty row; nothing beside them in words
cleared up: resting the pointer on them says "Your mana next turn: 1..." and "Their mana next turn: 2. ... 1 more in the first turn for going second" (pictures 007, 008)
**looked up:** meant so: pointing at it tells what it counts, as the player found

### ~~R2 CANNOT TELL: how the other side's stone "Out of the Dark" comes to "(Now: 2)"~~
where: match 1, turn 3, pictures 033 and 035
did: rested the pointer on the second stone in the Rogue's row after his turn 2
expected: "a 1/1 Shade with Charge for each card they have taken back from their hearth this match"; the list "What happened" shows one card taken back, so 1
saw: "Ember: They summon one. (Now: 2)"; it may count this card itself being taken back, but the text does not say so
**looked up:** mended in e4e72ce527: the number was right (taking this card back counts too), "Now" was the wrong word for a stone; it says "If taken back: 2"

### ~~R3 CANNOT TELL: the same press on a stone melts it at once for one card and only marks it for another~~  (also R7)
where: match 1, turn 7, pictures 067 to 070
did: pulled Molten Steel onto a stone, pressed the other side's dragon, then under "Which stone do you melt?" pressed my dragon's stone and went on with other orders
expected: melted by that press, as with Anvil Brute in turns 3 and 4, where one press on the stone was enough
saw: the stone was only marked and a button "Melt Red Sky Dragon" came at the bottom right (picture 069-1); my next presses elsewhere took the mark away again without a word, and the question stood there as before (picture 069)
**looked up:** mended in 73c4d77952: with a mouse one press answers now wherever Undo can take it back, for pointing has shown what it does; a finger still sees it first
**looked up:** R7: match 1 and 2 were played on the page from before the mend 73c4d77952, match 3 on the one after it: now one press of a mouse is enough every time, and Undo takes it back. Tried in match 2 at the question of picture 158: one press melts

### ~~R4 WRONG: Forge Maiden gives no further burn when I melt a stone with Stone Breaker~~
where: match 1, turn 7, pictures 073, 076, 077
did: with Forge Maiden in play, played Stone Breaker and melted the other side's stone Silent Visitor
expected: one more burn, since the Maiden says "Whenever you melt a stone, you may burn one more card this turn" and Stone Breaker says "Melt a stone in the enemy's hearth"; it had come a moment before when I melted my own stone with Molten Steel
saw: the stone is gone, but the fire stays dark and Red Mask and Hearth Keeper in my hand cannot be burned; nothing says that only my own stones count
added (match 3, turn 6, pictures 225 and 227): Ember Blade, "+1 Attack for each stone you have melted this match", rose from 4 to 5 in my hand when Stone Breaker melted a stone of the Mage. So for the Blade the melting of a stone of the other side does count as mine, and the word "melt" is the same on both cards
**looked up:** mended in 73c4d77952: whoever melts a stone has melted it, whosever it was: the Maiden gives the burn, Ember Blade and Plate Up count it, Master of the Forge brings you their card; what the enemy melts of yours is no longer counted as your doing

### ~~R5 WRONG: a press on "End turn" right after my power did nothing, and nothing said so~~
where: match 2 (road, Warlock), turn 7, pictures 161 to 163
did: pressed my power Plate Up, then in the same command pressed "End turn"
expected: the turn ends, as it did with the same two presses in match 1, turn 5
saw: Plate Up was carried out (armor 6, a card from the deck burned), but it was still my turn 7, "End turn" bright and waiting; the list "What happened" ends with "You use Plate Up"; the difference to match 1 is that this time the power also burned the top card of my deck
cleared up (match 3, turn 4, picture 211): when the power will also burn the top card of the deck, pressing it only shows what it would do, and the button "End turn" becomes "+3 Armor" in the same place; my press on "End turn" was the press on that button. In match 1 the power had worked at once, so I did not expect a second press
**looked up:** meant so: a stone had been melted that turn, so Plate Up would burn the top card of the deck too, and what shows a card cannot be undone. Such a power is only taken up by the first press; the big button then says "+3 Armor" in gold and makes it, and that is what the second press did. In match 1 nothing had been melted: Undo could take it back, so one press was enough. Played again with nine pauses from 0 to 5 s: always the same, no press is lost

### ~~R6 WRONG: the headings "Warlock" and "Your deck" run into the first card's cost diamond~~
where: road, page after match 2, "Take up to 3 cards, each for one of yours", picture 177
did: pressed "To their cards" and looked
expected: headings standing free above the cards
saw: the diamond "1" of the first card in each half touches and covers the lower edge of the heading above it
**looked up:** mended by the road's builder in 43e6a9f6ac: the names over the two decks have a line of their own at every size, no cost diamond touches them

### ~~R8 WRONG: the page stopped answering in the middle of my turn~~
where: match 4 (road, Paladin), turn 8, after picture 299; there is no picture of it
did: pulled Molten Steel onto the other side's Red Sky Dragon and pressed my dragon's stone; a minute later gave "look"
expected: a picture of the page, as with every order before
saw: both times "the machine it runs on is not there" and "the page does not answer"; this speaks of the way to the machine and not of the game. I do not know whether Molten Steel was carried out. My time was up (05:16 UTC), so I did not try "again"
**looked up:** not the game: the rented machine the page ran on was taken back at 05:13 on 28 December, when the round ended


## After each fight

### D

# Match 1

- Strength and decks: Regular. I played Warrior, the other side Rogue. Won in turn 10, my turn.
- What it asked of me: which card to give to the hearth each turn and which to keep; living behind Armor while the other side filled the table with small minions; when to melt a stone for damage and lose its mana; when to take a stone back because it had become cheap.
- How I stood: at the start 30 life (29 at my first turn), two enemy minions already there. Lowest: 9 life and 1 Armor in turn 7, with 10 threatened and one Forge Maiden (1/3) on my side; in turn 8 it was 9 life and 3 Armor with 17 threatened and nothing on my side. At the end: 9 life, no Armor, Red Sky Dragon on the table, the other side at 0 with two minions left.
- From when I knew how it would end: from turn 9, when Red Sky Dragon and Finishing Cut had emptied their table and mine held a 7/7; in turn 10, reading Smelt, I could count it out. Up to turn 8 I expected to lose.
- Card I did not want by then: Wounded General (8 mana), two of them; I had never the mana at the time, so both went into the hearth. Hearth Keeper also: twice it was gone before my next turn.
- Turns with nothing to decide: none quite; turn 2 (burn one card, play the one minion I could pay for) came nearest.
- My best turn: turn 8. Ashborn Falconer taken back out of the hearth for 0, Last One Standing with the Falconer chosen, Ember Blade for 6 on the hero. All five enemy minions gone, my own left. It needed: the Falconer grown cheap in the hearth down to 0, eight stones, Last One Standing in hand, and the stones melted earlier in the match, which had brought Ember Blade to 6 Attack.
  Turn 10 ended it: Smelt on an 8-cost stone (8 Armor), Shield Rush taken back for 0 with 10 Armor, the dragon for 7, Ember Blade for 7: 24 against 18 life.
- Their best turn: turn 8. Red Sky Dragon taken back and played, which cleared my small ones and theirs; Smoke Drinker; Quick Hands; Twin Knives taken back and used to finish Hearth Keeper; Ashborn Falconer; Out of the Fire. From one Shade to five minions with 17 Attack. It needed: the dragon lying some turns in their hearth, and cheap cards for the rest.

# Match 2

- Strength and decks: Hard. I played Mage, the other side Shaman. Won in turn 10, my turn.
- What it asked of me: which cards to burn for what they do on burning (Embers) and which for what they do while lying in the hearth (Glow); the order in a turn, Mirror Twin before The Moon Queen, Cloud Reader before Cold Moon; clearing a table that was full again each turn; keeping my hand under ten cards, which I failed at twice; reckoning with an empty deck from turn 8 on.
- How I stood: at the start 30 life. Lowest: 14 life without Armor in turn 6, with 13 and 4 more from their fire threatened, which was more than I had; Silver Lancer (3/1) and Coal Thrower (2/1) on my side against 6/6, 4/3 and 3/5. At the end 14 life and 12 Armor, six on my side, the other side at 0 with one Stone Breaker (4/1) left.
- From when I knew how it would end: from turn 8, when their six minions had become one frozen Smoke Drinker and I had six with 21 Attack against 18 life. It came one turn later than I counted, as they put 9 Health of Taunt before their hero.
- Card I did not want by then: Mirror Maiden and Scroll Keeper (5 mana each). From turn 6 on something cheaper always did more, and they lay in my full hand to the end while drawn cards were lost.
- Turns with nothing to decide: turn 10 (one minion into the Taunt, the Queen at the hero). None before that.
- My best turn: turn 8. Mirror Twin; The Moon Queen taken back out of the hearth for 2, with every Ember twice: 6 Armor, Eye of the Storm gone, Smoke Drinker frozen, Temple Guardian and Echo back in my hand for 0; two Echoes on Red Sky Dragon's Ember, one Fox Spirit each; Moon Spark on Wind Singer; Cloud Reader into the spirit; the first Queen at the hero for 6; Temple Guardian and Lantern Goblin for nothing. It needed: 8 mana, Mirror Twin in hand, a Queen that had died before and lay in the hearth, Red Sky Dragon burned in turn 5, and an empty deck, whose draws gave me the old stones back cheap.
- Their best turn: turn 8, just before it. Fox Spirits, Thunderbolt taken back and played on Stone Breaker, Wind Singer, a spirit from their power, Smoke Drinker: from one frozen minion with 2 Health to six with 14 Attack, three of them with Taunt. It needed: Thunderbolt grown cheap in their hearth, and cheap cards in hand.

### W

## Match 1: Hard, Paladin (I) against Rogue: lost, in their fifth turn, after four turns of mine
- What it asked of me: to spend 3 to 5 mana a turn on whatever would hurt me most in the next turn. I only ever answered and never attacked their hero; Break of Day dealt it 2 on the way.
- How I stood: 30 life and six cards as it began, 28 before my first move; after their turns 25, 15 and 7; back to 10 by burning Wandering Healer; dead from 10. They ended with 25.
- When I knew: at the start of my fourth turn, with 7 life against 8 on their table and nothing of mine on mine. By the end of that turn I had 10 life and thought I had one more turn.
- Card I did not want by then: Stone Breaker, both of them. At 4 mana it would have been the whole turn, and it takes nothing off the table. Mirror Maiden (5) I could never pay for.
- Turns with nothing to decide: the attack in turn 2 (only Silver Lancer could reach the 6/3 Smoke Drinker). Every turn had at least the choice of what to burn.
- Best turn of mine: turn 4, Break of Day (4 mana) killed Roof Runner and Ashborn Falconer and hurt Night Smuggler and the hero, then Wandering Healer burned for 3 life and Loyal Hound played. It needed two of theirs to have only 2 health.
- Best turn of theirs: turn 2. With Smoke Drinker already there: Night Smuggler; Red Sky Dragon burned, taken back and burned again, which killed my Candle Priestess (4 health) and then hit my hero for 2; Quick Hands took back The Lone Shadow, which came for 0 mana as a 6/6; Smoke Drinker grew to 5 attack with the burning. It needed Night Smuggler, which makes cards taken back 2 cheaper, and the hero power and Quick Hands, which let them burn once more. Their last turn dealt 10: Out of the Dark for five Shades, of which four attacked, the Dragon burned again, Red Cut for 4.

## Match 2: Regular, Rogue (I) against Warrior: won, in my sixth turn
- What it asked of me: to find the order in which cards go into the fire and come back out, so that I could burn two or three times in a turn; and to get through armour, which came back every turn.
- How I stood: 30 life as it began, 30 at my lowest, 30 at the end. My side of the table was my low point: five minions at the end of turn 3, none at the start of turn 4. They had 30 life and 6 armour before my first move, 8 life after my turn 3, and then stayed at 8 for two turns behind armour of 8, 5 and 5.
- When I knew: in turn 6, after both Roof Runners had attacked. They stood at 7, and Red Cut, one Shade and the Dragon made exactly 7, with Quick Hands drawn as a spare. At the end of turn 3 I had expected to win a turn later, and Last One Standing undid that.
- Card I did not want by then: The Grandmaster. It costs 6 and I never had more than 5 mana in a turn; it lay in my hand from turn 4 to the end.
- Turns with nothing to decide: none whole. At the end of turn 3 I had 2 mana left and nothing I could pay for.
- Best turn of mine: turn 3. Red Sky Dragon burned for 2, Silent Visitor for 2 mana, Smoke Bomb taken back and played for 0 to send their only minion back to the hand, Hearth Keeper burned, then four minions and the hero attacked: from 26 life and 3 armour to 8 and 0. It needed Night Smuggler on the table, which makes cards taken back 2 cheaper, and The Lone Shadow, an 8/8 since turn 1, when it had come out of the hearth for 1 mana.
- Best turn of theirs: turn 4. Last One Standing, and all five of my minions were gone; then Smelt on their Red Sky Dragon for 8 armour. It needed a full table of mine and a stone that had cost 8.

### P

## Match 1
- Regular. I: Warrior. The other side: Rogue. Won, in my 9th turn.
- What it asked of me: which card to burn each turn and which to keep; from turn 4 on which stone to melt for Anvil Brute's Attack; from turn 6 on which burned card to take back in place of burning one.
- How I stood: at the start 30 life. At my lowest 27, at the end 27 (armor took the rest). The enemy: 30 until my turn 6, then 10, 5, 0.
- From when I knew: turn 8. Ember Blade had struck for 5, the enemy had 5 left, the blade had one more blow, and I had 41 life and armor against 13 announced.
- The card I did not want by then: Red Mask (3 mana, 2/4). It was in my hand from turn 2 to the end; for 3 or 4 mana there was always the Blade or the Brute.
- Nothing to decide: turn 9 (one blow ended it). Turn 1 was only the choice of the card to burn, then my hero's power.
- My best turn: turn 6. Took The Wounded General back from the hearth for 3 mana, played Ring of the Hammer for 1 (1 damage to all minions), which hurt the General so that he had 10 Attack in place of 4; he has Charge and struck at once, with the Brute (10 Attack) that had stayed from the turn before. 20 damage, 30 to 10, and Forge Maiden for the last 2 mana. It needed: the General burned in turn 1, a Brute that lived through the enemy's turn, the Ring in hand.
- Also turn 7: Last One Standing taken back for 1, played on a new Brute, destroyed three enemy minions.
- The other side's best turn: its turn 6. Brute, General and Maiden stood on my side; after it none did, and it had three minions, with Silent Visitor played on the General. It needed: minions left over to trade in, and a Visitor to take back from its hearth cheaply.

## Match 2
- Hard. I: Mage. The other side: Druid. Lost, in the 9th turn, on its move.
- What it asked of me: which card to burn, since the burned ones hit at once and count for The Moon Queen later; from turn 5 on, each turn, how to get rid of minions bigger than mine with small damage put together.
- How I stood: at the start 30 life, 29 after turn 3, 28 up to turn 7, 21 after it, 13 after turn 8, 0 at the end. The enemy: 30, down to 23 in my turn 6, back to 30 in its own turn 6, and 30 at the end.
- From when I knew: the start of turn 9. The page announced 30 against my 13 life, with four minions there, two of them 9/9 with Taunt. After my turn it announced 13 against 13 life and 3 armor; Wild Swing took the 3 armor and 1 life, and 3 and 9 Attack took the other 12.
- The card I did not want by then: Stone Breaker (4 mana, 4/3). It was in my hand from turn 4 to the end; every turn from 5 on the 4 mana were needed against what stood on the table.
- Nothing to decide: no turn.
- My best turn: turn 7. Rising Tide taken back from the hearth for 1 and played for 1: 5 damage to each of three minions (one of the 5 from Cloud Reader glowing in the hearth). Then Moon Spark on The Green Star, my hero's power on Ember Mountain, and Scroll Keeper traded for the third. An 8/6, a 5/6 and an 8/8 gone for 5 mana, 1 left over. It needed: the Tide burned early, Cloud Reader burned the turn before, the Keeper alive with 2 life, and the damage Cold Moon had done to Ember Mountain in turn 6.
- The other side's best turn: turn 8. Ashborn Falconer, The Old River taken back for 0 and played, then a second Old River, and 8 damage to me from The Green Star: from one minion to four, 29 Attack together. It needed: the River burned in turn 4, so that it cost nothing by then, and The Green Star left alive because I had only enough for Ember Mountain in turn 8.

### R

## Match 1
Regular. My deck Warrior, the other side's Rogue. Lost, 13 turns.
- What it asked of me: which card to burn each turn, when to take one back from the hearth, which of my stones to melt for damage, and how to stay alive under many small attackers that came back again and again.
- How I stood: at the beginning 30 life against 30. After turn 6: 21 against 27. After turn 7: 13. After turn 9: 4 against 25. At the lowest and at the end 3 life and 3 armor against 19 life.
- From which turn I knew the end: turn 13. Decks of both sides were empty, two stones had gone back to my hand, I had 1 mana and 3 life, and the skull beside my hero said 10. From turn 10 on (4 life) it was likely.
- Cards I did not want by then: both Hearth Keepers (4 mana, slow, never played), Red Mask (never played), The Old River (10 mana, good only for melting).
- Turns in which there was nothing to decide: turn 13. Turn 1 nearly so.
- The best turn of the other side: turn 6. It played Red Sky Dragon (which had burned before), took Silent Visitor back and killed my own Red Sky Dragon with it, then Out of the Dark for four Shades with Charge, which hit me at once. It needed several cards already taken back that match, and stones that had become cheap.
- My best turn: turn 7. Burned Red Sky Dragon for 2 on Silent Visitor, Ring of the Hammer swept away four Shades, Forge Maiden, Molten Steel melting the dragon's stone for 8 on their dragon, then a Stone Breaker taken back for 0. It needed the dragon in my hand and the Maiden giving the fire a second time. Turn 11 was close to it: Last One Standing took four minions from the other side.

## Match 2 (first on the road)
Regular. My deck Warrior, the other side's Warlock. Won, 9 turns.
- What it asked of me: clearing the other side's board nearly every turn while the Warlock paid his own life for speed, choosing which stone to melt for exactly enough damage, and keeping cheap old stones to take back.
- How I stood: at the beginning 30 life against 30. After turn 6: 13 against 19, with a skull and -12 beside my hero. That 13 was the lowest. At the end 13 life and 2 armor against 0.
- From which turn I knew the end: turn 9, when Last One Standing cost 1 to take back and dragon 7 and blade 6 made exactly his 13. It had turned in my favour in turn 7.
- Cards I did not want by then: The Old River (10 mana, never playable), the second Stone Breaker (4 mana for a 4/3, nothing worth melting).
- Turns in which there was nothing to decide: none; turns 3 and 4 were nearly the same turn (burn a General, Anvil Brute melts it).
- The best turn of the other side: turn 4. Feed the Fire burned Burning Mare and killed my Anvil Brute, the Mare was taken back at once and played, hit me for 5, and its attack burned Coal Thrower for 1 more. It needed the Mare in hand together with Feed the Fire.
- My best turn: turn 7. Forge Maiden and two Molten Steels: the Master's stone for 5 on Burning Mare, a dragon's stone for 8 on Pit Lord, each melt giving one more burn, then Plate Up for 3 armor and a card burned from the deck. It needed five stones and the Maiden together with both Steels in hand. Turn 9 as above.

## Match 3 (second on the road)
Regular. My deck Warrior with two Drink the Heart and a Pit Lord taken from the Warlock, the other side's Mage. Won, 11 turns.
- What it asked of me: answering one big minion after another, staying above the Mage's direct damage (Falling Star, embers, Moonbeam), and deciding when to keep armor and when to go for her life.
- How I stood: at the beginning 30 life against 30. After turn 7: 16 against 30, with a skull beside my hero. After turn 9: 6 against 28. At the lowest and at the end 4 life against 0.
- From which turn I knew the end: turn 11, on seeing Last One Standing at cost 2 and Molten Steel in hand: dragon 7 and stone 8 made exactly her 15. Until turn 10 it could have gone either way.
- Cards I did not want by then: Master of the Forge in the early turns (5 mana, burned), Pit Lord (4 of my own life for a minion that was gone in the same round).
- Turns in which there was nothing to decide: turn 1.
- The best turn of the other side: turn 9. Mirror Maiden became a copy of my Red Sky Dragon, and Falling Star, taken back from the hearth, took 8 life from me, 14 down to 6. It needed my own dragon in play and Falling Star lying in the hearth for some turns.
- My best turn: turn 8. Master of the Forge taken back for 0, Forge Maiden, Anvil Brute melting Last One Standing, which came to my hand at cost 2 through the Master; the Maiden gave another burn; the Brute killed their dragon and the Blade took 3 armor and 2 life. It needed the Master at cost 0 after six turns in the hearth. That Last One Standing at cost 2 won the match in turn 11.

## Match 4 (third on the road)
Regular. My deck Warrior with two Drink the Heart from the Warlock, two Falling Star and a Moon Spark from the Mage; the other side's Paladin. NOT FINISHED: open in turn 8, neither won nor lost. The page stopped answering at about 05:15 UTC, when my time was up. The road was not given up. The page that follows this match I have not seen.
- What it asked of me: clearing a row that filled again every turn, but leaving one weak minion alive, because two Candle Priestesses in the hearth call Retainers when the Paladin has none at the end of my turn; and choosing between burning a card and taking one back, since only one a turn goes in or out.
- How I stood: at the beginning 30 life against 30. After turn 6: 29 against 30, with -17 beside my hero. At the lowest and when it broke off, in turn 8: 21 life and 3 armor against 30, my Forge Maiden against five Retainers 2/2 and a copy of Red Sky Dragon.
- From which turn I knew the end: I did not know it. The Paladin was ahead: 30 life, 8 mana for the next turn against my 5, and a power that cost 0.
- Cards I did not want by then: both Wounded Generals (8 mana, never played, good for burning and melting), Master of the Forge (burned).
- Turns in which there was nothing to decide: turn 1 nearly so.
- The best turn of the other side: turn 7. Mirror Maiden became a copy of my Red Sky Dragon, Lay Down Arms and the ember of Coal Thrower killed mine, and four Retainers took my 8 armor. It needed my dragon in play and Retainers left alive.
- My best turn: turn 7. Red Sky Dragon taken back for 3: as it came the Healer died, the Lord of the Castle fell to 3 and the Retainers lost their Shields; Smelt on the General gave 8 armor and a card; Shield Rush for 8 killed the Lord. It needed the dragon five turns in the hearth and a stone of cost 8. Turn 5, Last One Standing leaving only a 1/1 Retainer, was close to it.

## The road after two matches won and a third left open (asked for by the one who sent me)
Would I go on tomorrow: yes.
- First because this match stands open and I want to know whether the five Retainers can be held.
- Then because of the cards taken. Drink the Heart was played in match 3 and Falling Star in match 4, and both did what I took them for. I would like to see the deck after two or three more swaps.
- The other side changed what I had to do each time: the Warlock was a race, the Mage big minions and direct damage, the Paladin many small ones. What the others took from each other is shown before I choose, and I looked at it.
- What speaks against it: my own deck plays much alike from match to match. Burn a General, melt it with Anvil Brute, Forge Maiden with Molten Steel came in nearly every one. With three cards swapped each time that changes slowly.
- Also the length: 9 and 11 turns for the two I finished on the road, and four more circles stood in the row at the top, this match among them. I would play one or two a day, not all in one go.

