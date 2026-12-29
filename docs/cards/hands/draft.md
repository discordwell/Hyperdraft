# draft: what new players ran into, the worst first

Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.

- D = draft-desk: knows card games, at a desk, Regular and then Hard
- W = draft-wiki: reads the wiki first and plays to win, Hard and then Regular
- P = draft-phone: on a phone held sideways, Regular and then Hard

## WRONG

### D14 WRONG: Smuggler's Copter drew a card for me without asking, though its text says "you may"  (also P28)
where: match 2 of the draft (Cleo), turn 4, pictures 107-1 and 107
did: pulled the crewed Copter to the middle and pressed the attack button
expected: a question whether I want to draw, because the card says "you may draw a card. If you do, discard a card."
saw: the card was drawn already (my library went from 28 to 27) and the page said "Discard a card."; there was no way to say no, and "Undo" was grey
**looked up:** meant so: "you may draw, then discard" is never worse than not, so it is done without a question as long as there are cards enough to draw
**looked up:** P28: meant so: drawing is never worse than not drawing while the deck lasts, so it is done without a question; met twice, so the wiki answers it now (bb1e3ff769)

### P60 WRONG: the button of the ability lies over the window that opens when it is pressed
where: match 2 (Cleo), turn 7, picture 439
did: tapped Whirler Rogue, pressed "Tap two artifacts: cannot be blocked"
expected: the button gone, or the window beside it
saw: the button still there, over the middle of the line "Tap two artifacts: cannot be blocked ... your Whirler Rogue"; the window also covers my lands, my life and the costs of my hand
**looked up:** open, not mended (came after 04:30). Seen again in the player's picture 439. The Rogue may choose itself, and a press on the card that asks puts it back: so the frame holds that one answer out in a window of its own (`beside` in `play.tsx`, drawn by `AskedChoice` in `kit/Choice.tsx`), at the foot of the page, while the chosen ability keeps standing where it was pressed (`Uses` in `magic/board.tsx`): the two lie on one another. For every ability whose own card is among its targets, in Magic too. What I would do: no window; once an ability is chosen, the card itself wears the ring like the others, and a touch on it is the answer (Put back has its own button)


## CANNOT TELL

### D1 CANNOT TELL: the row of sixteen little landscapes at the top changes when I take a card, and nothing says what it is
where: match 1, draft, pack 1, picture 007
did: took Swords to Plowshares and Loxodon Warhammer out of the pack
expected: only the pack and my own row at the bottom left to change
saw: the row of landscapes went from 4 plains, 3 seas, 3 swamps and so on to 7 plains, and a small tag with a sun and "1" hangs on one of them. I guess they are the lands my deck would get; no word on the page says so

   added to 1: resting the pointer on the tag says "1 card is white. The more there are of a colour, the more of the window is its country." So it only shows the colours I took (picture 008).
**looked up:** meant so: the windows are your lands, and each shows where it lies; pointing at one says it. The player cleared it up himself.

### D11 CANNOT TELL: the card I won does not go into the deck when pressed, it only opens large, and nothing says how to put it in
where: after match 1, deck page, pictures 084 and 085
did: pressed Smuggler's Copter, which lies tilted beside a sign "+1"
expected: that it moves into the deck, because pressing a left-over card on the right (Mulldrifter, before match 1) did that
saw: the page went dark and the card stood large at the right; the deck still counts 23

   added to 11: pulling the card onto the deck does nothing either; it lies where it lay and the deck still counts 23 (picture 087).

   added to 11: resting the pointer on "+1" clears it up: "Smuggler's Copter is in your first hand from the next match on, as an eighth card." It needs no place in the deck (picture 088). The page where I chose it said only "You beat Ada +1".
**looked up:** meant so: the first hand of a match after a win holds eight, the card taken from the deck you beat is the eighth. The sign now says too that you discard down to seven at the end of your turn

### D13 CANNOT TELL: nothing said that the eighth card in the first hand means throwing one away on turn 1
where: match 2 of the draft (Cleo), turn 1, picture 092
did: kept eight cards, drew one, played a plains, ended the turn
expected: to have one card more than usual, since the sign said "+1" and "as an eighth card"
saw: "Discard down to seven"; I must give up a card of my own, and no line on the deck page or by the first hand had said it

   added to 4: once crewed, Smuggler's Copter shows 3/3 on the board (match 2 of the draft, turn 4, picture 106).
**looked up:** the same rule as D11: meant so, now said by the sign; what it does to the prize stands in the balance notes

### D18 CANNOT TELL: the stop "Damage" after an attack comes in one turn and not in the next, and "End turn" then stands in the very same place
where: match 2 of the draft (Cleo), turn 6, pictures 115, 130-2 and 130-4
did: attacked with the Copter and Restoration Angel, discarded with "This one", and sent a second press on the same green button for "Damage"
expected: the button "Damage", because on turn 5 it came at this point after the same attack with the Copter and the same discard (picture 115)
saw: the damage fell at once and the button already said "End turn"; my press ended the turn with six lands unused and Archangel of Thune in hand. The second press was my own haste: I had sent both without looking in between. What I cannot tell is when the stop comes; on turn 5 I held Restoration Angel, which can be played at any time, on turn 6 only the Clue could be used
**looked up:** meant so: the stop comes when you hold something that could be played just then (Restoration Angel on turn 5, nothing on turn 6). The wiki says it ("You are asked when you hold something that can answer"), and "More buttons" in the menu asks you every time

### P12 CANNOT TELL: my new creature wears a snail
where: match 1 (Ada), turn 2, picture 108
did: played Thornweald Archer
expected: signs for what the card says, reach and deathtouch
saw: three badges, a pink snail, an arrow upward and a skull, and only "...orn... Arche" left of the name; I guess the snail means it cannot attack yet, no word says so

(to 12: on Ada's turn the snail was gone and the other two badges stayed, picture 109; so it did mean "came this turn")
**looked up:** meant so: the snail says "it came this turn and cannot attack yet" to a finger that rests on it, and the wiki has it among the signs

### P61 CANNOT TELL: whom the ability will take
where: match 2 (Cleo), turn 7, picture 439
did: the same
expected: one way of choosing the creature that cannot be blocked
saw: the window names only "your Whirler Rogue" as a thing to press, while rings stand round every other creature of both sides and none round the Rogue

(to 61: tapping the Monstrosaur took it as target, with an arrow and turn signs on the two Thopters, picture 440; the window's line is only for the Rogue herself)
**looked up:** open, the same cause as P60: all others are chosen on the table and wear rings, only the card that asks is held out in the window. With the ring on the Rogue itself there is one way of choosing

### P62 CANNOT TELL: whether I keep Loxodon Warhammer when I take a card from Cleo
where: match 2, page after the game against Cleo, picture 443
did: pressed "Back to the table", looked; pressed nothing on this page
expected: the card I won from Ada among my own, or a word that a new one takes its place or comes beside it
saw: "You beat Cleo" and "+1" as after Ada; row 3 of my cards shows two cards, neither of them the grey Warhammer
**looked up:** open: the wiki says it under Three matches ("the new one takes its place, and the older one is yours to put into your deck"), the page on which one chooses does not. A word there, beside the card that has been the eighth so far, would do


## UNFINISHED


## Mended, or meant so

### ~~D2 WRONG: the button "Play Ada" and Ada's portrait lie on top of two cards in the row of left-over cards, so their text cannot be read~~  (also W6)
where: match 1, building the deck, picture 031
did: took the last two cards; the deck page came
expected: to read Mulldrifter and Solemn Simulacrum, the two cards that lie open there
saw: the button covers the middle of both texts ("When Mulldrifter come...", "...search your li...") and Ada's head covers the right of Solemn Simulacrum
**looked up:** mended in 6ed2d2a75d: the cards left out of the deck end above the button and above Ada, every pile at the same line
**looked up:** W6: the same

### ~~D3 WRONG: the note "Put a card on the bottom" lies over the right-hand card of my hand~~
where: match 1, first hand, picture 038
did: kept my second hand of seven
expected: all seven cards free to look at while I choose one
saw: the note covers the upper right corner of Reflector Mage, where its cost is printed
**looked up:** mended in f605a57d87: with six cards or more in the hand the question at its right is narrower and lies over none of them

### ~~D4 CANNOT TELL: nothing tells how strong Smuggler's Copter is when it becomes a creature~~
where: match 1, turn 2, picture 044
did: rested the pointer on Ada's Smuggler's Copter
expected: its two numbers, as each creature has them, because the text says "it is a creature until end of turn"
saw: "Artifact — Vehicle", Flying, the text and "Crew 1"; no power and no toughness, neither on the board nor in the text
**looked up:** mended in f605a57d87, in Magic too: a Vehicle shows its power and toughness, and pointing says "while it is a creature"

### ~~D5 WRONG: my creature on the table is cut off at the bottom, its name and its two numbers cannot be read~~
where: match 1, turn 3, pictures 048 and 049
did: played Flickerwisp onto the table
expected: to see the whole card with its numbers, as Ada's cards stand whole on her half
saw: the card is large and its lower half disappears behind the edge of my bar; only the top of the number box shows

   added to 5: the same at first with Restoration Angel on turn 5 (picture 053). After the page was brought up to date and loaded anew, the card stands whole, with its name and "3/4" (picture 054).
**looked up:** mended in 067320363d (Nine Fires' mender): the shared styles came after the game's when the page was opened by its address, and my half of the cloth sat 40 px lower. After loading anew it stood right (the player's own picture 54).

### ~~D6 WRONG: the number that foretells my life lies on top of the lamp~~  (also W7)
where: match 1, turn 6, picture 059
did: pressed "All attack" with Restoration Angel and Archangel of Thune
expected: my "20 -> 23" to stand free, as Ada's "17 -> 11" does at the top
saw: the green "23" is printed across the lampshade beside my life
**looked up:** mended in f605a57d87: the lamp steps aside when a foretold life stands there
**looked up:** W7: the same

### ~~D7 CANNOT TELL: the question for Restoration Angel does not say what happens to the creature I choose~~
where: match 1, turn 6, picture 064
did: sent Restoration Angel away and back with Soulherder at my end step
expected: a question with the deed in it, as the one before had it ("Another creature of yours leaves and returns")
saw: "A creature of yours that is no Angel" and "None"; I know only from her card that it would be exiled and come back
**looked up:** mended in f605a57d87: every question of a card says what will be done, in the card's own words ("Return target creature an opponent controls to its owner's hand")

### ~~D8 WRONG: the text of Zealous Conscripts runs two sentences into one, without a line or a stop between them~~
where: match 1, turn 8 (Ada's turn), picture 070
did: ended my turn, Ada played Zealous Conscripts and its text came at the right
expected: "Haste" on a line of its own, as the printed card and the box for Smuggler's Copter have it
saw: "Haste When this creature enters, gain control of target permanent until end of turn."
**looked up:** mended in f605a57d87

### ~~D9 WRONG: the cost over my last card in hand is cut off at the top~~
where: match 1, turn 8, picture 076
did: played Reflector Mage, one card (Cloudgoat Ranger) was left
expected: the round cost signs whole, as they are with several cards in hand
saw: the "3" and the two suns are sliced flat by the upper edge of the hand
**looked up:** mended in f605a57d87

### ~~D10 CANNOT TELL: after "Look back" there is no button that leads on~~
where: match 1, after the end, picture 080
did: pressed "Look back" on the "You won" page, then closed the list "What happened" with its cross
expected: to come back to the page with "Back to the table", or to find that button here
saw: the last table with a grey "Undo" and no green button; only the small words "You won" at the top are new, and nothing shows whether they can be pressed

   added to 10: the words "You won" at the top can be pressed and lead back to the page with "Back to the table" (picture 081).

   added to 2: after the page was brought up to date, the button and the portrait stand clear of the two cards, but the cards now end above their text: Ninja of the Deep Hours and Solemn Simulacrum show name and picture only (picture 084).
**looked up:** mended in f605a57d87: "You won", "The end" and "Call it back" are green buttons as everywhere

### ~~D12 WRONG: Cleo's hand lies on top of her last land window~~  (also P17)
where: match 2 of the draft (Cleo), first hand, picture 089
did: pressed "Play Cleo"
expected: her cards beside the row of eight windows, as Ada's were
saw: eight cards reach so far left that they cover the upper right part of the eighth window; the open one also hangs over the ledge onto the table
**looked up:** mended in f605a57d87
**looked up:** P17: mended in 1672c0b343 before you met it: your page was the older one

### ~~D15 WRONG: with many attackers the cards that stay behind shrink to the edges and their names are cut off~~
where: match 2 of the draft (Cleo), turn 5 (Cleo's attack), picture 109
did: ended my turn; Cleo attacked with five creatures
expected: to read which creatures she keeps back and what I have
saw: "Thrashing Brontodon" runs under its own "3/4", "Smuggler's" is cut at the card's edge; my foretold life, 8, lies on the lamp again
**looked up:** mended in f605a57d87

### ~~D16 CANNOT TELL: while I choose for Restoration Angel, signs with "?" and spans like "0–4" hang on Cleo's creatures, and my life is foretold as 5~~
where: match 2 of the draft (Cleo), turn 6 (Cleo's attack), picture 119
did: played Restoration Angel during the attack; the page asked for "A creature of yours that is no Angel"
expected: the foretold life to stay as before my blocks ("10 -> 1", picture 118), or a word on what changed
saw: "?" on both goblins and the Elephant, none on Experiment One, "0–1", "0–1", "0–4", "0–3" under the attackers and "10 -> 5"; no word says what the "?" stands for or how the 5 is reckoned

   added to 16: once I chose Filigree Familiar, the "?" went and the spans became 1, 1, 0 and 3, together 5. So the signs showed what still hung on my choice; the 5 stood there before I had chosen (picture 122).
**looked up:** mended in 07ac48528c, with a test: while you choose, your life is a range (10 -> 1–5) as the attackers' numbers are, and no "?" hangs on creatures that would only be sent away

### ~~D17 CANNOT TELL: a red "2" appears on Filigree Familiar when I choose it to go back to the hand~~
where: match 2 of the draft (Cleo), turn 6 (Cleo's attack), picture 122
did: chose Filigree Familiar for Reflector Mage
expected: only the sign for going back to the hand, a bent arrow, which is there too
saw: a red box with "2" above its "4/2"; no word says what it counts
**looked up:** mended in c68be8d201 (shared: every game): what goes back to a hand has only the bent arrow on it, no red number

### ~~D19 CANNOT TELL: all of Cleo's cards but one are grey, and nothing says why~~
where: after match 2 of the draft (Cleo), choosing a card, pictures 151 and 152
did: rested the pointer on the greyed Thragtusk
expected: a word on whether I may take it, and if not, why
saw: the card came up large and bright, with no word added; only Filigree Familiar, which has no colour, stands bright. I guess grey means not in my colours
**looked up:** mended in 3125709b28: the reason stands under a pale card one points at or holds up ("no land in your deck pays green")

### ~~D20 CANNOT TELL: Smuggler's Copter is no longer the eighth card in my first hand, though the page had said "from the next match on"~~
where: after match 2 of the draft (Cleo), deck page, picture 153
did: took Filigree Familiar from Cleo's cards
expected: both won cards beside the "+1", because the words after match 1 were "Smuggler's Copter is in your first hand from the next match on, as an eighth card" (picture 088)
saw: only Filigree Familiar lies at the "+1"; the Copter lies among the left-over cards, outside my deck. A box offers to put it in: "Smuggler's Copter, which you won, goes into the deck and Cloudreader Sphinx comes out. It would do more there." No word says that the place at "+1" holds only the newest card
**looked up:** mended in 3125709b28: it says how long the eighth card lasts

### ~~D21 WRONG: the box that offers the exchange lies on the foot of Loxodon Warhammer~~
where: after match 2 of the draft (Cleo), deck page, pictures 153 and 154
did: came to the deck page
expected: the whole Warhammer, as the other open cards stand
saw: the box covers the bottom edge of the card
**looked up:** mended in 3125709b28: the offered swap stands in the line of counts, over no card

### ~~D22 WRONG: the exchange also changed my lands, which the box had not said~~
where: after match 2 of the draft (Cleo), deck page, pictures 154 and 155
did: pressed the box that puts Smuggler's Copter in for Cloudreader Sphinx
expected: only these two cards to change places, as its words say
saw: the lands went from 10 plains and 7 islands, which I had set myself before match 1, to 11 and 6; no word about it. An arrow for undoing came beside the counts

   added to 12: Bruno's hand does the same with only five cards, as soon as a third pile (the exiled cards) stands at the right (match 3 of the draft, turn 2, picture 164).

   added to 6: in match 3 of the draft the lamp stands further to the right and my "13 -> 7" is free to read (turn 6, picture 173).
**looked up:** mended in 3125709b28, with a test: lands you set yourself stay as they are; else the swap shows beforehand what the lands do

### ~~D23 CANNOT TELL: while the skull stands at my life, a block does not show that the attacker would die~~
where: match 3 of the draft (Bruno), turn 7 (Bruno's attack), pictures 182 and 183
did: put Hero of Bladehold (4/5) in front of an Elephant (3/3), then Filigree Familiar in front of the other
expected: the crack across the Elephant at once, as Experiment One got it when Hero blocked it (picture 144)
saw: after the first block no crack, my life still at the skull; after the second block the foretold life was 3 and both Elephants were cracked, the first one too. I guess nothing is foretold for the creatures as long as I would die; no word says so

   added to 18: the stop "Damage" came again in match 3 of the draft, turn 7 (picture 190); I had no mana and only a plains in hand, but Cloudgoat Ranger stood outlined in green, so its ability could be used. In match 2, turn 6, the Clue could be used and the stop did not come. I still cannot tell when it comes.
**looked up:** mended in 19428d88d4, with a test: a block shows who dies of it, though the attack kills you all the same

### ~~D24 CANNOT TELL: a picture as small as a letter stands under "Beat Ada", "Beat Cleo", "Beat Bruno" and does not show what it is~~
where: after the draft on Regular, last page, pictures 195 and 196
did: rested the pointer on it
expected: to read it without help, as the three signs above it
saw: three tiny orange cards in one line; only the pointer brings the words "3–0 on Regular. Your best draft there: 3–0.", in a black box unlike the green ones elsewhere, which covers the numbers over the first two rows of my deck
**looked up:** mended in d68d325a10: the marks of your drafts are twice as large, and what they say stands on the green plate

### ~~D25 UNFINISHED: in the list of the four players my own row has an empty place where the others have a face~~
where: after the draft on Regular, last page, picture 195
did: came to the last page
expected: a picture beside "You", since Cleo, Bruno and Ada each have one
saw: a white box with nothing in its left third, then "You" and "3–0"
**looked up:** mended in d68d325a10: your lamp stands there, as in a match

### ~~D26 WRONG: the last page is cut off at the bottom and cannot be rolled down~~
where: after the draft on Regular, last page, pictures 195, 197 and 198
did: turned the wheel downwards, once over my deck and once over the list of players
expected: the page to roll until Ada's row and the foot of Loxodon Warhammer can be seen
saw: nothing moved; Ada's face, colours and "0–3" are cut through the middle by the lower edge, and so is the text of the Warhammer
**looked up:** mended in d68d325a10: the whole of the last page fits the window

### ~~D27 CANNOT TELL: the draft page does not say which strength I chose~~
where: second draft, before pack 1, picture 200
did: pressed "Hard" on the first page
expected: the word "Hard" somewhere, as "Regular" stood at the top right during the matches
saw: the same page as on Regular, with "Draft", "1/3" and "0" at the top and no word about the strength

   added to 27: the strength stands at the top right only once the first match is open: "Graveyard v Ada, Hard" (picture 230).
**looked up:** mended in d68d325a10: "Regular" or "Hard" stands at the top right, as in a match

### ~~D28 UNFINISHED: between the deck page and the match the whole page is empty~~
where: second draft, on the way to the match against Ada, picture 229
did: pressed "Play Ada"
expected: the table, or something that says it is coming, as on the first draft where the table followed at once
saw: a blank cream-coloured page without a word or a sign of waiting; on the next look the table was there. The machine was slow at that time
**looked up:** mended in 7ac1b4db9f, for every page of the site: the server had been put up anew since that page was opened (00:57, new at 01:16), so the match was loaded as a whole new page, and that was empty and cream until its scripts came. Now the dark ground of a table and a wheel stand there from the first moment

### ~~D29 CANNOT TELL: Prey Upon asks "Choose what it goes for" and means which of my own creatures shall fight~~  (also W12)
where: second draft, match against Ada, turn 3, picture 242
did: pressed Prey Upon, then Ada's Wall of Omens
expected: the Wall to be taken as the one it goes for, since that is what the spell is for
saw: a red line runs from the card to the Wall, but only my own two creatures are framed in red; the words "Choose what it goes for, or put it back" do not say that my own fighter comes first. The box also covers the upper part of the Wall
**looked up:** mended in f3298ee136: a spell for two is given to either of them first; their creature is framed too, and when it is chosen your own two are asked for. Both in the draft and in Magic
**looked up:** W12: the same cause, mended in f3298ee136 (the server lists each pair once, and the page took it for an order): the Hydra first and then any of the three Thopters goes now, looked at in this very match

### ~~D30 WRONG: Lotleth Troll died in the block and I was given no moment to regenerate it, with two black mana open~~
where: second draft, match against Ada, turn 4 (Ada's attack), pictures 251, 252-1 and 252
did: blocked Attended Knight with Lotleth Troll and Merfolk Branchwalker, kept two swamps for "Regenerate Lotleth Troll", pressed "Block" once
expected: a stop after the blocks and before the damage, as there was one before damage in my own attacks ("Damage", pictures 115 and 190), since the Troll's ability costs one black and I had two
saw: "First strike" came at once and the Troll was dead; my two mana were still there. Whether it could have been used before pressing "Block" I did not try; nothing on the page said it would be the last moment
**looked up:** mended in 0631d0acd6 (a test holds it): the table asks after the blocks when a card would do more now than after the blows, but it had reckoned that Ada would hit the Branchwalker first, and she hit the Troll. Now each of the two that block together counts as the one that is hit; "Blocks are made" stands there, the Troll is lit and can be regenerated before "Damage"

### ~~D31 CANNOT TELL: I lost from 12 life with five untapped creatures, was asked for no block and was told no reason~~
where: second draft, match against Ada, turn 7 (Ada's attack), pictures 260-1 to 260
did: played Myr Battlesphere with four Myr and ended my turn
expected: the page "They attack" with my creatures to put in the way, as at each attack before
saw: the attack ran through to "Combat damage: you take 9", then "-3" and 0 life, without a stop. Only from the pictures on the way I worked it out: Cloudgoat Ranger had tapped three Kithkin to fly, so all three attackers flew and nothing of mine could block; the last 3 came from Indulging Patrician, because Ada had gained 3 life in that turn. No word said that I had no block to make, nor what the 3 were for

   added to 31: the page after it does say what the 3 were for: "Your life ran out. Indulging Patrician's ability: you lose 3 life" (picture 261). That I could not block flying attackers is still said nowhere.

   added to 27: after the first match "Hard" stands at the top right of the deck page (picture 262).
**looked up:** mended in 0ca3bde594: nobody is asked where nobody can block (meant so); but an attacker that comes past all that stand ready now has the sign of why beside its number, a wing here, and pointing at it says "None of yours can block it: flying". Magic has it too

### ~~D32 WRONG: in the row of the four players Cleo's result and mine run into each other~~
where: second draft, deck page after match 1, picture 262
did: came back to the deck page after losing to Ada
expected: four results apart from one another, as "Ada 1–0" and "Bruno 0–1" stand
saw: "1–0 0–1" as one string with hardly a gap; "You" stands lower than the other three names and has no picture

   added to 30: when I attack, the stop is there: "Before the blows", with Lotleth Troll outlined in green and the button "Damage" (match against Bruno, turn 4, picture 274). When I blocked with it (match against Ada, turn 4) no such stop came.

   added to 18 and 30: against Bruno the stop "Before the blows" came on turns 4, 5 and 6, but not on turn 7 (pictures 291-1 and 291), though Lotleth Troll was blocked by a goblin and died and I had two black mana open. That attack ended the match, so it cost me nothing. I guess the page leaves the stop out when the attack wins; no word says so.

   added to 19: after beating Bruno it is the same: Walking Ballista, Skullclamp and Pilgrim's Eye, all colourless, are bright, his blue and red cards are grey (picture 293). It fits the guess; the page still does not say it.

   added to 13: in the match against Cleo on Hard the button "End turn" bears a small red card and "-2" while I hold nine cards on turn 1 (picture 296). It foretells the discard, by number and sign, not by a word. The first hand itself still says nothing of it.
   added to 12: Cleo's hand covers the edge of her eighth window again (picture 296).
**looked up:** mended in 0ca3bde594: the four results stand apart, and "You" stands as high as the others

### ~~D33 WRONG: the red mark for damage taken lies on the end of the creature's name~~
where: second draft, match against Cleo, turn 4, picture 312
did: let Thrashing Brontodon fight Kari Zev with Prey Upon
expected: name, damage and the two numbers beside one another
saw: the red "1" covers the last letter of "Thrashing Brontodon"

   added to 31: the same against Cleo, turn 5 (pictures 313-2 to 313-4): Sprite Dragon, which flies, attacked past my untapped Brontodon, Mist-Syndicate Naga took its place and hit me for 3. No stop and no word that the Brontodon could not block; the attack had to be looked up in the pictures on the way.

   added to 31: on turn 7 the same flying attacker did make a stop, because I had two mana and abilities open; the button said "No answer" where it says "No blocks" when I could block (picture 322). Why I cannot block is still not said.
**looked up:** mended in f3ab099717: the damage stands on the upper corner of the numbers, where no name comes to

### ~~D34 CANNOT TELL: Skullclamp offers to be put on the creature that already wears it~~
where: second draft, match against Cleo, turn 7, picture 329
did: pressed the sliver of Skullclamp behind Imperious Perfect, to move it
expected: only the creatures it can move to framed in green, Thrashing Brontodon and Elf Warrior
saw: Imperious Perfect is framed just the same, and the sign "1 Equip" lies on her picture; nothing marks her as the one who has it now, and nothing says what paying 1 for her would do. I did not try it
**looked up:** mended in bd19f50323, with a test: the one who wears it is no longer offered (by Magic's rules one may, and pays for nothing). Magic's decks have no Equipment

### ~~D35 CANNOT TELL: which lands are used up for a cost of any colour, and whether I could choose them~~
where: second draft, match against Cleo, turn 7, pictures 328 and 330
did: put Loxodon Warhammer (3) and then Skullclamp (1) on Thrashing Brontodon with two swamps and five forests open
expected: the swamps to pay first, since the only things I can still use, Imperious Perfect and Rancor, need green
saw: four forests were used and both swamps stayed; one green is left for two green uses. On turn 6 the swamp was used first for the Warhammer (picture 320). Nothing asked me and nothing shows how to choose
**looked up:** mended in bd19f50323, with a test: with nothing in hand the game spent the colour of which most lands lay there; now it first spends the colour that nothing on the table or in the hand asks for (here both Swamps, and four Forests stay). One does not choose the lands: the line of mana shows beforehand what will be left, and Undo takes it back

### ~~D36 WRONG: the things my attacker wears lie on the name of the creature that blocks it~~
where: second draft, match against Cleo, turn 7, picture 332
did: attacked with Thrashing Brontodon, which wears Skullclamp, Loxodon Warhammer and Rancor
expected: the blocker's name free to read
saw: the three slivers and the red bar cover "Mist-Syndicate Naga", and the green sign "8" covers the third sliver

   added to 35: later in the same turn, with two swamps and one forest open, Skullclamp took a swamp and left me the last forest (picture 334). So it seems to keep one green for what can still use it; no word says so.

   added to 18: the same trap once more, against Cleo on Hard, turn 8 (pictures 325, 336 and 337-1). On turn 7 Cleo's end step waited for "Let it end" after I had made an Elf, because Thrashing Brontodon could still be used. On turn 8 it ended by itself after the Elf, my own turn began, and my second press on the same green button ended it: seven lands, Thragtusk and a land drop unused, "Undo" grey. I had sent both presses without looking in between, so the haste was mine; but the button changes from "Let it end" to "End turn" in one place, and whether the stop stays depends on things nobody names.
**looked up:** mended in 13e84de68b: where an attacker wears something the blocker's name stands higher, and beside the tag of what tramples through the slivers are narrower, so that all of them are seen

### ~~D37 CANNOT TELL: two red marks "1" "1" on my Elf Warrior look like damage and cover its numbers~~
where: second draft, match against Cleo, turn 9 (Cleo's turn), picture 337
did: looked at the board while Cleo's Control Magic waited for my answer
expected: a sign that the Elf becomes 1/1 once Imperious Perfect is gone
saw: two red boxes "1" and "1" over the upper half of "2/2", in the same red as the mark for damage taken (picture 312). I guess they are the numbers it will have

   added to 37: it was so: after Imperious Perfect went over to Cleo, both Elves stood at 1/1 (picture 341).
**looked up:** mended in 13e84de68b: they were the numbers it will have; now they are plates like its own, over it and not on it, red where it gets less and green where it gets more; white on red is damage alone

### ~~D38 WRONG: my two Elf Warriors lie on one another, and the numbers of the one behind are covered~~
where: second draft, match against Cleo, turn 9, picture 342
did: nothing; my turn began after Cleo's attack
expected: both Elves side by side, as they stood in her turn just before (picture 341); there is room for them, half the row is empty
saw: the front one covers most of the other: "Elf Warri" and no numbers. No sign says how many lie there

   added to 38: the four Myr of Myr Battlesphere lie on one another in the same way (picture 345), so it seems meant for creatures that are alike; only the front one shows its numbers.
**looked up:** mended in 6922e6b2da: creatures that are alike stand side by side while the row has room for it, and lie on one another only as far as it needs; the four Myr at 1500 show two thirds of each, on a phone held sideways all of them

### ~~D39 WRONG: the question "Tap how many Myr?" lies on top of the Myr it asks about~~
where: second draft, match against Cleo, turn 10, picture 355
did: attacked with Myr Battlesphere, Dreg Mangler and Elf Warrior; Cleo burned one of my four Myr
expected: to see how many Myr I have left while I am asked how many I tap; the left half of my side is empty
saw: the box covers the whole pile but its upper edge, and my two card piles at the right as well. The question does not say what each tapped Myr brings (1 power and 1 damage, by Battlesphere's own text)
**looked up:** mended in 5d08ea28e2: the answers are one row of numbers (3 2 1 0) in a low box under the cloth, clear of the Myr and the piles; resting on a number says what it brings ("Three Myr are tapped. Myr Battlesphere gets +3/+0 this turn and deals 3 damage to them at once.")

### ~~D40 WRONG: the last page of the match calls one of my attackers "?"~~
where: second draft, after the match against Cleo, picture 367
did: won with an attack of Elf Warrior and two Myr, one of them wearing Loxodon Warhammer
expected: the three names
saw: "Elf Warrior, ? and Myr hit them for 8". Only one Myr is left on the table, so I guess the "?" is the Myr that died in this attack

   added to 25: on the last page after the draft on Hard the lamp stands as my picture beside "You" (picture 368).
   added to 26: on the last page after the draft on Hard all four players and all my cards stand whole (picture 368).
   added to 24: after the draft on Hard two such tiny pictures stand there, one a little larger than the other, again without a word (picture 368).

   added to 24: resting the pointer on the second picture says "2–1 on Hard. Your best draft there: 2–1.", now in a green box like the others; it still covers the numbers over the first two rows of my deck (picture 369).
**looked up:** mended in c37ca3094c: it was the Myr that died in that attack; a token is on no board after it, its name is now taken from the fight itself (test seen red first)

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

### ~~W5 WRONG: "Pass to Cleo" did not pass the cards on; the page says the server does not answer~~
where: match 1, draft, second pack, second two cards, picture 034
did: pressed Verdurous Gearhulk, Thragtusk and then the green button
expected: the next hand of cards, as every time before
saw: at the top "The server does not answer. Try again."; the pack still lies there, and the two cards I took are grey without a picture in the row at the bottom
later (picture 036): a second press on the button passed them on, and the count of my cards went from 16 to 18; the two cards are still grey without a picture
later (picture 040): after the page was loaded anew both cards have their pictures
**looked up:** the lead: the players' server was started anew at 23:04:07, that second; a deploy does the same on the site. The refusal and its words are right. What stands: a picture that could not be fetched once stays a grey tile until the page is loaded anew. Ask for it again after a moment (shared: every game's pictures), with a test. P5 is probably the same (look at the time).
**looked up:** the server was started anew that second (23:04:07); its words were right, and pressing again worked. The grey tiles in its picture: P5.
**looked up:** the refusal was right (the server was started anew that second); the grey tiles: P5, mended in 45dacb2dc8

### ~~W8 WRONG: Travel Preparations in the graveyard shows the cost "1 and green", but playing it from there costs 1 and white~~
where: match 1, turn 8, pictures 087 and 089
did: cast Travel Preparations; it came back as a small card at the bottom left with a cross on it; I pulled it onto Selfless Spirit
expected: over the small card the cost that I pay now; its text says "Flashback" with 1 and white
saw: the signs over it are "1" and a green tree, although I had only two white left; the page darkened two white lands and let me go on
**looked up:** mended in 3125709b28, with a test: over the graveyard stands what it costs from there; the same for a card one may play free

### ~~W9 WRONG: The tick for a chosen creature lies on the number of its counters~~
where: match 1, turn 8, picture 089
did: chose Selfless Spirit, which has one +1/+1 counter, for Travel Preparations
expected: to read how many counters it will have, since 4 and 3 stand clear above its 3/2
saw: at the top right the green tick covers the round with the counters, and of the green number above it only the lower half looks out from under the card's edge
**looked up:** mended in 3125709b28: the counters stand beside the tick, and the coming number after the old one; on a phone held sideways "without a target" lay over the creature as well (059ae9ac28, in the frame)

### ~~W10 WRONG: The numbers of two Servos that lie on one another run into one row, "1 1 1 1"~~
where: match 1, turn 9, picture 098
did: Shambling Ghast died and its -1/-1 went for my Angel of Invention
expected: for each Servo what it will be, as over the Selfless Spirit ("4 3")
saw: four red numbers in one row over the front Servo, the second and third half on one another; the back Servo's 2/2 is hidden under the front one

to 7, later (match 1, Ada's attack in turn 11, picture 105): now the lamp steps aside to the right and the red "8" stands clear between my life and the lamp

to 4, later (after match 1 against Ada, picture 117): the first round now reads "0–1", so the Walker's place there makes sense

to 6, later (deck page after match 1, picture 119): button and head no longer lie on the two cards; now both are cut off below their picture and their text is not there at all
**looked up:** mended in 19428d88d4: each of them has its own numbers, where it is seen

### ~~W11 WRONG: The extra card for winning costs me a card again at the end of my first turn~~  (also P25)
where: second match of the first draft, against Cleo, turn 1, pictures 119, 122 and 123
did: kept a hand of seven and the won Walking Ballista, drew, played my land and pressed "End turn"
expected: to be a card ahead, because the page said "You start the next one with an extra card" and the deck page showed "+1"
saw: "Discard down to seven"; with the card drawn for going second I had nine, a land leaves eight, and I had nothing to cast with one land; nothing before "End turn" had said that a card would go

to 8, later (match against Cleo, turn 4, picture 134): the small card at the bottom left now shows "1" and a white sun, the cost I would pay

to 9, later (match against Cleo, turn 6, picture 144): the tick now stands beside the counters, which read "2 4" (now and then)
**looked up:** mended in bb1e3ff769: the rule stays (a hand holds seven at the end of your turn), but "End turn" now carries a red card with how many you discard, before you press; the card won for a match is told so too (P22). What the eighth card does to the first turn stands in draft.balance.md
**looked up:** P25: the same: "End turn" shows it before you press (bb1e3ff769)

### ~~W13 WRONG: The minus buttons lie on the creatures' names while counters are given out~~
where: third match of the first draft, against Bruno, turn 8, picture 186
did: gave one of Verdurous Gearhulk's four counters to each of my four creatures
expected: the names to stay readable, as they are before the first press (picture 185)
saw: a round white "–" on the beginning of each name: "opter", "nclave Mentor", "durous Gearhulk"
**looked up:** mended in 5a8fc9ff94: the minus stands above the line of the name (on a phone, where the name is at the top, it was clear of it)

### ~~W14 UNFINISHED: On the page of the ready decks the band behind the buttons stops short of the right side~~
where: before match 4, "Play a deck that is ready", picture 196
did: pressed "Play a deck that is ready" on the first page
expected: the band to go from side to side, or not to be seen, as the rest of the table does
saw: a flat blue band lies under "Your own AI", "Regular" and "Hard", covers the red edge on the left, and ends in a hard upright line on the right at about 1307, with the striped cloth and the red edge beside it
**looked up:** mended in b2bd53ec2d: the record, which is not shown there, opened a second column nobody saw, and the row of the buttons ended before the page; the buttons now stand on a sill from side to side as on a phone, and the page no longer scrolls by 30 px of nothing

### ~~W15 WRONG: The other side's name is cut off by the first place for a land~~
where: match 4, first hand, picture 198
did: began a match with the ready decks Sacrifice against Heavyweights
expected: to read the name whole, as Ada's, Cleo's and Bruno's
saw: "Heavyweig", the rest lies behind the first empty land place; her lit lamp has pushed the name to the right

to 11, later (match 4, turn 1, picture 199): with eight cards in hand the button "End turn" now shows a red card and "-1" before I press it
to 15, later (picture 199): with her lamp gone the name stands there whole, "Heavyweights"
**looked up:** mended in f3ab099717: beside the lit lamp the name is a little smaller, and the longest one is whole at 1280 and at 1500

### ~~W16 WRONG: While I choose for Shambling Ghast, the back Goblin shines through the front one~~
where: match 4, her turn 5, picture 214
did: blocked with Shambling Ghast; it died and the page asked for "-1/-1 on a creature of theirs" or "A Treasure instead"
expected: two cards one behind the other with one "1/1" to read, as before (picture 213)
saw: both Goblins half clear, two pictures and two numbers on one another, "1/1 1/1"
**looked up:** mended in 98186a4020 (P32, the same cause): a bunch of like creatures pales as one thing; looked at again at this very moment of the match, the front Goblin is readable

### ~~W17 WRONG: "Other decks" after a match with ready decks does not lead to the decks~~
where: after match 4, pictures 220 and 221
did: pressed "Other decks" beside "Again on Regular"
expected: the page on which I had chosen Sacrifice and Heavyweights, because the button names decks
saw: the first page, "Three packs, four players"; the ready decks are one more press away, under "Play a deck that is ready"
**looked up:** mended in a7fe3e7436 (shared: every game): the button opens the page with the ready decks lying there, as the packs are the draft's own way in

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

### ~~P4 CANNOT TELL: a yellow tag "All out" with a red ring, a sun and a flame has come up beside my cards~~
where: match 1, first pack, after 8 cards taken, picture 034
did: passed the pack to Ada
expected: only the next cards
saw: a tag reading "All out"; I do not know whether it names my deck, warns me that something has run out, or is a button

(to 4: pressing the tag did nothing, picture 036; still not clear)
**looked up:** mended in c68be8d201 (shared: every game): a finger's tap on a sign tells what it is. "All out" is the plan that most of your cards would make together

### ~~P5 WRONG: two cards I took lie as empty grey tiles in my collection, without their pictures~~
where: match 1, first pack, 10 cards taken, pictures 038 and 039
did: took Triskelion and Ingenious Infiltrator and passed the pack on
expected: small pictures of the two, as with the eight before
saw: a grey tile with a gold edge in row 4 and a grey tile in row 6+; still so one press later

(to 4: the tag changed to sun, tree, "Counters" once I held a green and a green-white card, picture 041; so it seems to name what kind of deck my cards make. What the red ring is and whether anything follows from the name, I still cannot tell.)

(to 5: the two tiles stayed grey through six more cards; after the page was loaded anew they had their pictures, picture 052)
**looked up:** mended in 45dacb2dc8 (shared: every game): a picture that was refused is asked for again after 1.5, 4, 10 and 30 seconds, and comes by itself

### ~~P6 WRONG: in the deck list many card names are cut off with dots~~
where: match 1, building the deck, picture 088
did: nothing, looked at the list that came after the last pack
expected: whole names, since there is no other way on this page to tell which card it is without opening it
saw: "Journey to Nowh...", "Merfolk Branchw...", "Good-Fortune ...", "Hero of Bladeh...", "Angel of Inven...", "Ingenious Infilt...", "Pia and Kiran ...", "Zegana, Utopia...", "Vampire Night..."
**looked up:** mended in f605a57d87: names shrink a little or take two lines, none is cut off

### ~~P7 CANNOT TELL: three rings at the top, the first filled, and a wand without a word beside the counts~~
where: match 1, building the deck, picture 088
did: nothing, looked
expected: a word telling what they stand for
saw: three rings where the pack counter had been, and a magic wand after "40 / 23 / 17"
**looked up:** mended in f605a57d87: the three rounds in the bar show the head of whom you met, meet now or will meet

### ~~P8 WRONG: the deck list runs out of the bottom of the screen and cannot be rolled, so its last rows cannot be read or reached~~
where: match 1, building the deck, pictures 088, 089, 093
did: pulled the list up with a finger, fast on a card, slowly on a card
expected: the list to move, since a ninth row of cards shows its upper edge at the bottom of the screen
saw: the list stood still; after the pull only a plate "Angel of Invention" came up over the cards beside it. In the ninth row I can see only thin strips of colour, no names

(to 6: resting the finger on a name brings a plate with the whole name or the whole card, pictures 090 and 093)

(to 8: pressing the thin strip opens the card, Thornweald Archer, picture 095; so the ninth row can be opened, though not read in the list. If there are rows below it I cannot tell.)

(to 7: after I changed the deck the wand became a button beside a turned arrow, picture 098; I take it for "build it for me". The arrow is taking back.)
**looked up:** mended in f605a57d87: a real bug, with a test: a finger that pulls the list up rolls it and takes no card along

### ~~P9 WRONG: the "New hand" button lies over the end of the sentence on the table~~
where: match 1 (against Ada), first hand, picture 101
did: pressed "Play Ada"
expected: to be able to read the whole sentence
saw: "They begin. You draw a card on your first t..." with the rest of it under the white box "New hand / seven cards, and each time one goes to the bottom"
**looked up:** mended in f605a57d87

### ~~P10 CANNOT TELL: my Adanto Vanguard, printed 1/1 but stronger when it attacks, and the cards in hand stand so close that I read only the first four or five letters of their names~~
where: match 1 (Ada), first hand, picture 101
did: looked at the hand of seven
expected: to know my cards by a look at them
saw: "Journ", "Adant", "Scave", and lands without a name; the cards run off the bottom of the screen

(to 10: what I could not tell is the cards themselves; tapping a card lifts and shows it large, picture 103)
**looked up:** mended in f605a57d87: held sideways the hand takes the width up to the buttons

### ~~P11 WRONG: on a creature on the table the badges and the number plate lie over its name~~
where: match 1 (Ada), turn 2, picture 105
did: nothing, looked at the creature Ada had played
expected: to read its name
saw: two round badges over the first line and "1/3" over the ends of the others; I can read "...ev, Skysh... Raide..."
**looked up:** mended in f605a57d87: names stand at the top of a small creature, signs at its foot

### ~~P13 CANNOT TELL: Ragavan's picture is grey and torn in two while he attacks me~~
where: match 1 (Ada), turn 3, picture 109
did: nothing, looked at Ada's attack
expected: an attacker looking like the other one; torn and grey I read as dead
saw: a grey picture with a white zigzag through it, and under him a tag "2" that still counts into 20 to 17. Perhaps it means he goes away after the fight; no word says so
**looked up:** mended in 07ac48528c, with a test: Ragavan only goes away after the fight; he is no longer shown as one that dies in it. The crack still means: this one will die

### ~~P14 WRONG: a tap on Ada's enchantment opened nothing while she was attacking~~
where: match 1 (Ada), turn 3, pictures 110 and 111
did: tapped Goblin Bombardment once; then rested the finger on it
expected: its text at the tap, as a tap on Kari Zev had given hers on my own turn (picture 106)
saw: nothing at the tap; the text came only when the finger rested

(to 13: when I aim Sunlance at Kari Zev the same white crack goes through her picture, picture 120; so it is a sign "this one will be gone")
**looked up:** mended in c68be8d201 (shared: every game), with a test: a tap on a card that can do nothing now opens its words, also where it lies beside a fight

### ~~P15 CANNOT TELL: after I tapped the target the card is still in my hand and no word says what sends it off~~
where: match 1 (Ada), turn 4, picture 120
did: tapped Sunlance, then tapped Kari Zev
expected: Sunlance to hit her
saw: a red arrow from the card to her and a crack over her picture; the only big button says "Put back"

(to 15: a second tap on the target sent it off, picture 121)
**looked up:** h-yugioh mends it for all: the big button says and does what the second touch does
**looked up:** mended in 79927f3b8a (h-yugioh, every game): after the first touch the big button says what the second one does ("Cast") and does it

### ~~P16 WRONG: the game paid Scavenging Ooze with both my Forests and left me a Plains, so the Ooze's own green ability cannot be used this turn~~
where: match 1 (Ada), turn 4, picture 122
did: had one Plains and two Forests free, played the Ooze (one of any, one green)
expected: the Plains and one Forest to be taken, since the Ooze on the table can use a green one and nothing in my hand can use a single white
saw: both Forests spent, "1" with a sun left

(to 16: undone and tried to pay with the Plains myself: a tap on the land only opens its text, picture 124, and once the Ooze is lifted it covers the lands, picture 125. While it is lifted my line reads "1" with a sun and a tree, as if a green one would stay; after it is played only the sun does.)
**looked up:** mended in 07ac48528c, with a test: lands are paid so that what stands on your table (and in your graveyard) can still be used. While a card is lifted, the line of mana shows only the colours that will be left (in Magic too). The page pays by itself; Undo takes it back

### ~~P18 WRONG: the white "End turn" button lies over my creature's numbers~~
where: match 1 (Ada), turn 7, picture 146
did: pressed "All attack"
expected: the button beside the creatures
saw: the button covers the right half of Banisher Priest, "2/2" shines through it
**looked up:** mended in 19428d88d4: "All attack" and "End turn" lie between your lands and your piles, over no creature

### ~~P19 WRONG: the line saying what Ada does is cut off with dots~~
where: match 1 (Ada), turn 7, picture 147-2
did: attacked with two creatures
expected: to read what she did and to whom
saw: "Sacrifice: their Young Pyromancer, Young Pyr..."
**looked up:** mended in 6f489e35b8 before you met it (all games): your page was the older one

### ~~P20 WRONG: the number of the damage lies cut off in the corner of the screen, over the word "Draft"~~
where: match 1 (Ada), turn 7, last blow, picture 147-4
did: attacked with two creatures
expected: the number at Ada's life, as the "-1" stood at mine a moment before
saw: a big piece of a red and white figure in the top left corner, over the D of "Draft"
**looked up:** mended in 19428d88d4: what they lose stands at the right of their die on a phone

### ~~P21 CANNOT TELL: after "Look back" nothing on the page says how to go on~~
where: match 1 (Ada), after the win, picture 150
did: pressed "Look back", closed the list "What happened" with the X
expected: to come back to the page with "YOU WON" and the green button "Back to the table"
saw: the finished table; the green button is gone, "Undo" is grey, only the small words "You won" at the top

(to 21: pressing the words "You won" at the top brings the page with the green button back, picture 151; they do not look like something to press)

(to 7: the three rings are the three other players, one game against each; after the first game two of them have faces, picture 152)

(to 6: on the same page after the first game the names stand whole, smaller or in two lines, picture 156)
**looked up:** mended in 07db20d93a (all games): "You won" is a green button with an arrow

### ~~P22 CANNOT TELL: how the card I won gets into my deck~~
where: match 1, building the deck after the first game, pictures 156 and 157
did: took Smuggler's Copter from Ada's cards, pressed its small picture above "Play Bruno"
expected: the card large with a round plus, as with every card in the list
saw: the card large without a plus; the deck still counts 23, the rest 19, and in the lines I can see there is no Copter
**looked up:** mended in 19428d88d4: held up, the card says that it is in your first hand from the next match on

### ~~P23 WRONG: the plate "+1" lies over the edge of the list, on the cost of Ingenious Infiltrator~~
where: match 1, building the deck after the first game, picture 156
did: nothing, looked
expected: the plate on the new card alone
saw: its left end over the last sign of the line "Ingenious Infiltrator"
**looked up:** mended in 19428d88d4: the "+1" stands on the card

### ~~P24 WRONG: the large picture of the card I won does not close~~
where: match 1, building the deck after the first game, pictures 157 to 159
did: pressed beside it on the counts line, pulled over the list, pressed beside it on the right
expected: it to close at a press beside it, as the cards from the list do (pictures 095, 096)
saw: it stays and covers the third and part of the fourth column; along the bottom of the screen runs the upper edge of a gold frame, the rest of which lies below the screen

(to 24: pressing the large card itself closes it, picture 160)

(to 8: still so after the first game, picture 161, though the page of Ada's cards just before did roll under the finger, picture 153)

(to 22: the wand put back the page's own first deck, without the Copter too, picture 162; deck and rest still count 23 and 19 as before I won it. I go on without knowing what the "+1" beside a fan of cards does.)

(to 22: cleared up in the next game: the Copter lay in my first hand as an eighth card with a tag "Won", picture 164; so "+1" means one card more in the first hand. The page where I built the deck did not say it.)
(to 9: in this game the sentence stands beside the button and whole, picture 164)
**looked up:** mended in 19428d88d4: its words stood below the page, and their empty line took every press; they stand beside the card now

### ~~P26 WRONG: the count of Bruno's lands lies against his name~~
where: match 1 (Bruno), turn 1, picture 168
did: chose the card to throw away
expected: a gap as between "You" and its count
saw: "Bruno" and a white box "1" touching the o

(to 11: in this game "Luminarch Aspirant" stands whole at the top of its picture, picture 169; "Bonesplitt" is still cut at the edge)
**looked up:** mended in d68d325a10

### ~~P27 WRONG: the "Crew" button lies over Bruno's creature and its numbers~~
where: match 1 (Bruno), turn 4, picture 180
did: tapped Smuggler's Copter
expected: the button in the free middle or below, where the Ooze's button had been
saw: "Crew" in a red ring over Cemetery Reaper, its 2/2 hidden; the red ring looked at first as if it meant the Reaper

(to 17: this time the box with the question lies at the bottom left over my hand, not over the creatures I choose from, picture 181)
**looked up:** mended in bb1e3ff769: "Crew" goes under its own card where over it stands a creature of theirs

### ~~P29 CANNOT TELL: why the same crew choice needs one press on one turn and two on another~~
where: match 1 (Bruno), turn 6, picture 193, against turn 4, picture 182
did: pressed "Crew", then the Overseer, on both turns
expected: the Copter to be manned at the one press, as on turn 4
saw: this time a red tick and "This one" to press as well
**looked up:** mended in 9ffb9c291c: on their turn one touch on who crews is the answer too, as on your own; Undo takes it back on both

### ~~P30 WRONG: a red "-5" lies over my enemy's attack number~~
where: match 1 (Bruno), turn 7, picture 205
did: pressed "Block" with the deadly preview showing
expected: the mark beside the 9/7
saw: "-5" on top of the 9, only "/7" left to read. (A tag "Once more" with a skull came over the button; that I understood.)

(to 23: after the second game the plate stands on the new card alone, picture 207)
**looked up:** mended in 0ca3bde594: on a phone the number a creature takes lies at its left side, clear of 9/7

### ~~P31 WRONG: part of a card's cost in my hand lies under the cost of the next card~~
where: match 1 (Cleo), first hand, picture 211
did: nothing, looked
expected: the whole cost, as it is the one thing I see of every card
saw: Cloudgoat Ranger reads "3" and one sun, the rest is under the "1" of Adanto Vanguard; on the card itself (and on my list) there are two suns

(to 25: in this game "End turn" carried a small red card and "-2" before I had played my land, picture 212; so now something says it beforehand)

(to 15: now a green "Cast" and a small "Put back" stand there while a card is lifted, pictures 216 and 217)

(to 18: "End turn" is now a small button in the line beside my name, clear of the creatures, picture 221)
**looked up:** mended in 0ca3bde594: the signs of a cost keep to what is free of the card, a little smaller and closer together where there are three or more; Magic has it too

### ~~P32 WRONG: names and numbers of the stacked Goblins shine through one another~~
where: match 1 (Cleo), turn 5, picture 236
did: cast Verdurous Gearhulk, whose question makes Cleo's side pale
expected: three cards, the front one readable, as before (picture 234)
saw: "GobliGobliGoblin" and three "1/1" mixed over each other
**looked up:** mended in 98186a4020: a bunch of like creatures pales as one thing, and the front one is readable

### ~~P33 WRONG: on a new creature the number plate covers half of a badge~~
where: match 1 (Cleo), turn 5, picture 236; also Inspiring Overseer against Bruno, picture 178
did: nothing, looked
expected: both badges whole
saw: beside the snail only the left half of the second round badge, the rest under "4/4"
**looked up:** mended in 98186a4020: two or three signs on so small a creature are a little smaller and end where its numbers begin

### ~~P34 WRONG: three more taps on Adanto Vanguard took its first counter away instead of making four~~
where: match 1 (Cleo), turn 5, pictures 237 and 238
did: one tap on the Vanguard (4/4, one red dot, "3 more"), then three quick taps on the same creature, above the minus
expected: 7/7 and four red dots
saw: 3/3, no dot, "4 more"

(to 34: the round minus at the lower left catches taps well outside its circle: at 640,390, on the name of the creature, a tap takes one away; at 700,385, by its right edge, a tap adds one, pictures 239 and 240)
**looked up:** mended in 98186a4020: on a phone the minus took nearly half of the creature; now it takes touches only where its circle is, and four quick taps on the Vanguard make 7/7

### ~~P35 WRONG: the forecast of my life lies over the word "You"~~
where: match 1 (Cleo), turn 5, picture 242
did: pressed "All attack"
expected: name and forecast side by side, as with "24" on the turns before
saw: "22-31" over the Y, only "ou" left to read, and the lamp is gone
**looked up:** mended in 68397e07aa: on a phone held sideways "You" makes room while a range stands there (and this one range is gone, see P36)

### ~~P36 CANNOT TELL: why my life might stay at 22 after this attack~~
where: match 1 (Cleo), turn 5, picture 242
did: attacked with Adanto Vanguard (Armadillo Cloak, 9 when attacking) and the Ooze
expected: 31 for certain, since the Cloak gives me life for whatever damage is dealt, to a blocker too; two turns ago it said plainly 24 while Cleo's own number was a range
saw: "22-31"
**looked up:** mended in 68397e07aa: the 22 was my life in the ending where Cleo does not block and is dead before the Cloak gives anything; what my life is once I have won is no longer counted, it now says 22 to 31

### ~~P37 WRONG: the green tag "4" lies over both fighters~~
where: match 1 (Cleo), turn 5, picture 243
did: attacked; Cleo blocked with everything
expected: the tag in a free place
saw: it covers the lower half of Murmuring Mystic's "1/5", the end of the name Adanto and half of the counter "4" on the Vanguard
**looked up:** mended in 68397e07aa: on a phone the tag is small and lies at the left on the seam between the two, name and numbers of both are free

### ~~P38 WRONG: on the last page "Leave" lies against the edge of the green button, and the first letters lie on the red curtain~~
where: match 1, last page, picture 248
did: pressed "Back to the table" after the third game
expected: the buttons apart and the words on the table
saw: the upper edge of "Leave" cuts into the white ring of "Draft again"; the T of "Two of three won." stands on the red edge
**looked up:** mended in f3ab099717: "Leave" has a row of its own under the three matches, and the words begin beside the curtain

### ~~P39 CANNOT TELL: three tiny cards under the results, two with an orange star, one dark~~
where: match 1, last page, picture 248
did: looked
expected: a word beside them
saw: only the little picture; perhaps my two wins and the loss once more

(to 39: pressing them brings a box "2-1 on Regular. Your best draft there: 2-1."; so they are my result, picture 249)
(to 30: the damage mark stays there afterwards too: a red "5" over the 9 of Luminarch Aspirant's 9/7, picture 250)
**looked up:** mended in f3ab099717: after one's first draft the little cards said once more what the page says above them, and are left out; they come with the second one (D24 met the same)

### ~~P40 WRONG: the list of my deck on the last page runs out of the screen and cannot be rolled~~
where: match 1, last page, picture 253
did: pulled the list up slowly with a finger
expected: the cards below the tenth row; the counts above the list add up to 24 cards
saw: the list stood still with 20 cards, a plate for Conclave Mentor came up instead
**looked up:** mended in f605a57d87 (P8): a slow pull took the row for a card that is picked up; tried again here with this very draft, slow and fast: it goes to its last row

### ~~P41 WRONG: the plate for Conclave Mentor explains an ability the card does not have~~
where: match 1, last page, pictures 253 and 255
did: pulled over the card in the list, then opened it
expected: the plate to say what the card says
saw: plate: "Mentor: When it attacks, another attacker with less power gets a +1/+1 counter."; card: "If one or more +1/+1 counters would be put on a creature you control, that many plus one +1/+1 counters are put on that creature instead. When Conclave Mentor dies, you gain life equal to its power." The word Mentor stands only in its name

(to 1: back on the first page after match 1 the Wiki button stands free above the pictures, picture 258)

(to 2: in match 2 the window stands whole on the screen, with two dots and "Next", picture 260)

(to 22: the second page of this window says it: "When you win a match, you start the next one with an extra card, taken from the deck you beat.", picture 261)
**looked up:** mended in 3726c05475 (every game): the word was found in the card's own name; a name is a name now, on the plate and in the marked words

### ~~P42 UNFINISHED: the help shows another table than the one I played on~~
where: match 2, before the first pack, "How it plays", second page, picture 261
did: pressed "Next"
expected: the signs I would meet in the game
saw: dying creatures carry black tags with a skull that cover their names and numbers, and the names stand at the bottom of the pictures; on the real table a white crack goes through the picture and the names stand at the top

(to 3: the same white lines at the corners on Juggernaut, match 2, second pack, picture 308; its name, type line and 5/3 are dark on dark brown and hard to read)
**looked up:** mended in f3ab099717: the picture tears who dies as the table does, and has the names where the table has them, on a phone at the top

### ~~P43 CANNOT TELL: which cards I already hold, once a row of my collection is full~~
where: match 2, third pack, 38 cards taken, picture 354
did: took Mana Leak and Thrummingbird
expected: small pictures I can tell apart, as in the first pack
saw: twelve cards in row 2 pushed over one another, of most only a strip as wide as its coloured edge; the space to the right of the row stays empty

(to 8: the same in match 2, picture 358: 23 cards in two columns make twelve rows, eight and the edge of a ninth are on the screen, so rows ten to twelve can be neither read nor pressed. Here the hidden ones are the costliest cards of my deck.)
**looked up:** mended in 85a8b6378d: the sign beside the rows took the width of its longest word; it now has the width of the button under it, and each strip of a row of twelve is half as wide again. A finger on a strip shows its card large, as before

### ~~P44 WRONG: the little tag telling that a land comes or goes lies half under the plus button~~
where: match 2, building the deck, pictures 360 and 361
did: opened Mulldrifter, then Thrummingbird
expected: the whole tag
saw: "-1" in red and "+1" in green at the red lands, the 1 cut off by the button

(to 31: in match 2 the costs in the hand stand whole, long ones smaller, picture 366)
**looked up:** mended in 6922e6b2da: the tag stands to the left of the plus button

### ~~P45 WRONG: the red tick lies over the cost and the name of the card I chose~~
where: match 2 (Ada), first hand, picture 369
did: chose the card for the bottom
expected: to be able to read once more which card I am giving away
saw: the tick on the "X" and on "Ban" of Banefire, "efire" left
**looked up:** mended in 6922e6b2da: the tick lies on the painting, under the name; cost and name are free (on a desk too)

### ~~P46 CANNOT TELL: a "0" beside "Ada" and a "0" beside "You"~~
where: match 2 (Ada), first hand, picture 369
did: chose the card for the bottom; before it there was no such number (picture 368)
expected: nothing new there
saw: "Ada 0", "You 0"; no word or sign of what is counted

(to 46: once lands lay there it read "1" with a tree and "1" with a flame, picture 371; so it counts the lands one can still pay with)

(to 33: the same on Balmor in match 2: "1/3" covers half of the flying badge and the last letter of "Captain", picture 372)
**looked up:** mended in 6922e6b2da: it was the mana still to be had, counted as soon as a card was chosen; before the first land nothing is counted

### ~~P47 WRONG: the last letter of "Nowhere" is cut off at the edge of the small card~~
where: match 2 (Ada), turn 3, picture 373
did: nothing, looked at the enchantment that took my Balmor away
expected: the whole name
saw: "Journey to Nowher" and half an e; behind it, at the upper edge, a sliver of Balmor's picture, hardly to be seen
**looked up:** mended in 7271c2ee1b: names of artifacts on a phone are a step smaller, "Nowhere" is whole

### ~~P48 WRONG: the window with the two lands lies over the question it belongs to~~
where: match 2 (Ada), turn 4, picture 377
did: cast Solemn Simulacrum
expected: to read the whole question beside the choice
saw: "Find a basic" and the rest under the window "Choose one"
**looked up:** mended in a4a76fd9b3: the window itself says what is asked ("Find a basic land"), so nothing of the question lies under it

### ~~P49 WRONG: the chosen card slides out of the window at the top and its green button is cut off at the bottom~~
where: match 2 (Ada), turn 4, picture 378
did: pressed the Mountain
expected: the whole card marked and a whole button to confirm
saw: the red frame without its upper and lower edge, the upper part of the card gone, of the button only "Find a basic land:" and nothing after the colon
**looked up:** mended in a4a76fd9b3: the chosen card stays whole in the window with the green button "This one" under it

### ~~P50 WRONG: while a card is lifted its cost lies over the word "You", and the first card of the hand runs off the left edge~~
where: match 2 (Ada), turn 5, picture 381
did: lifted Lightning Bolt and chose Jadelight Ranger
expected: the line with my lands free, and the other cards where they were
saw: only "Y" left of "You"; Pia and Kiran Nalaar's cost and number plate cut at the screen's edge ("2/2" half gone); Pestermite's cost and "2/1" under the lifted card
**looked up:** mended in a4a76fd9b3 and 7271c2ee1b: the first card stays in the window, and the cost sign over a raised card goes (it is printed on the card, which is large then)

### ~~P51 WRONG: the creatures that do not attack lose their names while I decide on the attack~~
where: match 2 (Ada), turn 5, picture 383
did: pushed Solemn Simulacrum forward
expected: Charming Prince and Pia and Kiran Nalaar to keep the names they had a moment before (picture 382)
saw: both smaller, picture and numbers only; just the attacker still has a name
**looked up:** mended in 7271c2ee1b: they keep their names; their numbers stand on a lower plate under them

### ~~P52 WRONG: the round counter lies over the name of the creature~~
where: match 2 (Ada), turn 6, picture 385
did: nothing, looked at what Ada had played
expected: the whole name
saw: "Rishkar, Pee" and the blue "1" over the rest
**looked up:** mended in 5d08ea28e2: the counter lies at the foot of the card, between the signs and the numbers; upright too the names are free of signs

### ~~P53 CANNOT TELL: what has made Charming Prince 5/3~~
where: match 2 (Ada), turn 6, picture 385
did: looked at the tapped Prince: one counter, a new badge with an arrow downward
expected: the thing that hangs on it to be named
saw: only a sliver of a picture above its upper edge

(to 53: the Prince's text explains the counter and "Trample", but not where +2 and Trample come from, picture 386)

(to 53: the list "What happened" told me: "Ada casts Rancor on their own Charming Prince", picture 387)
**looked up:** mended in 5d08ea28e2: the creature says it when it is held: "Rancor is on it: it gets +2/+0 and has trample." (also of Equipment, also in Magic)

### ~~P54 WRONG: the "All attack" button lies over my row of lands~~
where: match 2 (Ada), turn 6, picture 390
did: pushed one creature forward; "End turn" and "All attack" then stood side by side
expected: the row free
saw: the last two of the eight land places under the button, shining through it
**looked up:** mended in 5d08ea28e2: beside two buttons your lands stand closer together, and none lies under them

### ~~P55 CANNOT TELL: my free lands jump from "2" to "6" while I aim a card that costs two~~
where: match 2 (Ada), her end step after turn 6, pictures 394 and 395
did: lifted Into the Roil with two lands open and four spent
expected: "0", since on turn 5 the number showed what would stay after paying (picture 382)
saw: "6" with drop and flame; perhaps it means my own next turn, when all stand up again, but no word says so
**looked up:** mended in 5d08ea28e2: it was your next turn, into which the card's effect runs on; the number stays as it is when what comes lies in another turn

### ~~P56 WRONG: with eight attackers the other side's cards become stubs that cannot be read~~
where: match 2 (Ada), turn 8, picture 405
did: pressed "All attack"
expected: to see Rishkar and the Prince small but whole
saw: at the left edge two rounded stubs "3" and "5" with the blue counter over the second number, at the right "Jour to Nov" cut on both sides; no attacker has its name any more
**looked up:** mended in 6109179583: attackers keep their names, and those at home stand in one line beside them, large enough for theirs

### ~~P57 CANNOT TELL: what the other side's open card costs and how strong it is~~
where: match 2 (Cleo), first hand, picture 411
did: tapped the one card in Cleo's hand that lies face up
expected: cost and numbers, as on my own cards
saw: name, kind and text of Attended Knight, no cost and no numbers; in her hand only the painting
**looked up:** mended in c37ca3094c: over its words stand its cost and its numbers

### ~~P58 CANNOT TELL: what the page still wants after the first target of Electrolyze~~
where: match 2 (Cleo), turn 3, picture 418
did: lifted Electrolyze ("2 damage divided as you choose") and tapped Spectral Sailor
expected: "Cast", or a word that a second target or a number is wanted
saw: a red arrow to the Sailor, no number on it, no crack over the picture, and only "Undo" and "Put back"

(to 58: a press on Cleo's life did not add a second target, it took the arrow away from the Sailor, picture 419; the arrow's end lies beside Cleo's life, not on it)

(to 58: a second tap on the same target fixes it: tick, crack, and "Done", picture 420; no word had asked for the second tap)
**looked up:** mended in 8b0df66369: the first touch only pointed, and nothing was shown of one target alone; now it is taken at once (tick, crack, "Done"), and the next touch shows the second with its numbers and "Cast". A press on Cleo's life then adds it and takes nothing away

### ~~P59 WRONG: the open card in the other side's hand hangs down over a creature on the table~~
where: match 2 (Cleo), turn 5, picture 428
did: pressed "All attack"
expected: Cleo's only creature free to be seen, since I must judge whether it can block
saw: the painting of Attended Knight covers more than half of Reflector Mage, only "2/3" and a strip are left

(to 30: the red damage mark on Brago lies over his flying badge, match 2 (Cleo), picture 435)
**looked up:** mended in 82b634ef9a: it lies whole within their strip; a tap shows it large, with cost and numbers


## After each fight

### D

# Draft 1, Regular

## Match against Ada: won, 8 turns
- Strength Regular. My deck: white-blue "Blink" (23 spells, 10 plains, 7 islands). Hers: black-red with Goblin Bombardment, Smuggler's Copter, Vulshok Morningstar.
- What it asked of me: a new hand (the first had one land); whether to hold Restoration Angel for the end of her turn; on turn 8 whether to destroy my own Archangel of Thune when Ada had borrowed it, or take 5 damage and let her go from 2 to 7 life.
- Life: 20 against 20 at the start, my lowest 20, at the end 27 against -8.
- I knew it from turn 6 on: she had four lands and no creature, I had two flying angels, one with lifelink.
- Card I did not want by then: none; Reflector Mage lay in hand from turn 1 to turn 8 because she had no creature to send back.
- Turns with nothing to decide: 1 and 2 (a land each), 7 (attack with everything into an empty table).
- My best turn: 6. Restoration Angel and Archangel of Thune attacked for 6, lifelink gave 3 life and a counter on each, Soulherder came and sent the Angel away and back. It needed five lands on turn 5 and an empty table on her side.
- Her best turn: 8. Zealous Conscripts took Archangel of Thune, untapped, and attacked with it. It needed her fifth land.

## Match against Cleo: won, 8 turns
- Strength Regular. My deck: the same white-blue "Blink", with Smuggler's Copter (won from Ada) as an eighth card in the first hand. Hers: red-green with Goblin tokens, Experiment One, Rancor, Thrashing Brontodon, Banefire; Call of the Herd was her own card won.
- What it asked of me: which card to discard on turn 1 and at each attack of the Copter; who blocks whom on turns 5 to 8; whether Restoration Angel comes during her attack; which creature Reflector Mage sends back.
- Life: 20 against 20 at the start; my lowest 5, from turn 7 to the end; at the end 5 against -5.
- I knew it on turn 8, my own turn: she had 7 life and one untapped creature, and Hero of Bladehold could attack.
- Card I did not want by then: Whirler Rogue, it needs two blue and I had one island. Brago went the same way on turn 7 because better cards were in hand.
- Turns with nothing to decide: 2 (land and Wall of Omens). On turn 6 I ended my turn by a hasty press with six lands unused (see point 18).
- My best turn: 8. The Copter, Banisher Priest and Hero of Bladehold attacked, Hero brought two Soldiers and gave each other attacker 1 more; 12 damage went through. It needed Hero from the turn before and an attack of hers that left one Elephant untapped.
- Her best turn: 7. Banefire killed Restoration Angel, then the Brontodon with Rancor and the Elephant attacked; I went from 10 to 5. It needed five lands and my empty table side after my lost turn.

(Correction to the match against Cleo, her best turn: my side was not empty; Wall of Omens and Reflector Mage could block. What was missing was Archangel of Thune, which I had not played because of my hasty press.)

## Match against Bruno: won, 8 turns
- Strength Regular. My deck: white-blue "Blink", Smuggler's Copter now in the deck for Cloudreader Sphinx, 11 plains and 6 islands; Filigree Familiar (won from Cleo) as the eighth card in the first hand. His: blue-green with Tetsuko Umezawa, Prosperous Thief, Phantasmal Dragon, Serendib Efreet, Call of the Herd; Hangarback Walker was his card won.
- What it asked of me: which card to discard on turn 1; on which creature to spend Journey to Nowhere and Valorous Stance; whether to block the Dragon with Archangel of Thune on turn 6; who blocks whom on turn 7; to play Cloudgoat Ranger before the attack and not after it.
- Life: 20 against 20 at the start; my lowest 7, on turn 6; at the end 17 against -31.
- I knew it on turn 7, after his attack: he had lost three creatures, had one untapped, and Hero of Bladehold and Archangel of Thune were 5/6 each.
- Card I did not want by then: the plains; I held one or two too many from turn 3 to the end.
- Turns with nothing to decide: 8 (all his creatures were tapped, he had 3 life).
- My best turn: 7. Island, Wall of Omens, the card it drew was Cloudgoat Ranger, played with the last five lands; then Hero and the Archangel attacked for 13, I gained 6 and every creature of mine grew by one. It needed the Archangel alive from turn 5 and his attack with five creatures, which left him one blocker.
- His best turn: 4. With a Treasure he played Phantasmal Dragon and Hangarback Walker in one turn; the Dragon then took 10 life from me in two attacks. It needed the Treasure that Prosperous Thief had brought the turn before.

# Draft 2, Hard

## Match against Ada: lost, 7 turns
- Strength Hard. My deck: black-green, called "Graveyard" by the page (23 spells, 11 forests, 6 swamps). Hers: white-black with Attended Knight, Indulging Patrician, Charming Prince, Flickerwisp, Cloudgoat Ranger, Gorging Vulture.
- What it asked of me: whether to keep a hand with three swamps and one black card; whether Strangleroot Geist goes to the graveyard on turn 2; how to block the Knight and the Soldier on turn 4; -1/-1 or a Treasure for the Ghast; which attacker to block on turn 6.
- Life: 20 against 20 at the start; my lowest 0; at the end 0 against 26.
- I knew it only when it was over; on turn 6 I saw it going badly: she had six creatures, I had none after the block.
- Card I did not want by then: the swamps; I drew six lands in six draws except Lotleth Troll and never saw a second creature for three mana. Myr Battlesphere lay in hand from turn 1 to turn 7.
- Turns with nothing to decide: 5 and 6 (a land each and nothing to pay for).
- My best turn: 4, in her attack: three blocks killed Attended Knight and the Soldier for Lotleth Troll and Shambling Ghast, and left a Treasure. It needed three untapped creatures. The Troll need not have died (point 30).
- Her best turn: 7. Cloudgoat Ranger tapped three Kithkin to fly, Gorging Vulture gave her 2 life, three flyers dealt 9, and Indulging Patrician took the last 3. It needed the three Kithkin from the turn before and 3 life gained in the same turn.

(Correction to the match above: of my six draws five were lands and one was Lotleth Troll; the lands were four forests and a swamp.)

## Match against Bruno: won, 7 turns
- Strength Hard. My deck: the same black-green "Graveyard". His: blue-red by the signs beside his name, only red seen: Goblin Instigator, Goblin tokens, Walking Ballista, Young Pyromancer.
- What it asked of me: whether to keep a hand with two swamps and green cards; to keep one black mana open each turn for Lotleth Troll; on turn 6 which creature fights with Prey Upon, where the Ghast's -1/-1 goes, and who carries Loxodon Warhammer.
- Life: 20 against 20 at the start; my lowest 16, on turn 5; at the end 26 against -1.
- I knew it on turn 6: he had 3 life, two goblins and three lands, I had 21 life and Lotleth Troll with the Warhammer.
- Card I did not want by then: Myr Battlesphere, in hand from the first turn to the last; I never had more than five lands.
- Turns with nothing to decide: 1 and 2 (a swamp each, Shambling Ghast the only card I could pay for).
- My best turn: 6. Prey Upon let the Ghast and Young Pyromancer kill each other, the Ghast's death killed the last untapped goblin, the Warhammer went onto the Troll, and 7 damage came through with no blocker left. It needed the fifth land, the Warhammer from the turn before, and his attack, which had tapped the other two goblins.
- His best turn: 4, when he played a card that made three goblins at once. It needed his third land, which had been missing on turn 3.

## Match against Cleo: won, 11 turns
- Strength Hard. My deck: the same black-green "Graveyard", with Skullclamp (won from Bruno) as the eighth card in the first hand. Hers: blue-red with Moon-Circuit Hacker, Kari Zev, Sprite Dragon, Charging Monstrosaur, Spectral Sailor, Control Magic, Burst Lightning; Mist-Syndicate Naga was her card won.
- What it asked of me: whether Thornweald Archer trades with the Hacker on turn 3; on whom Rancor, Loxodon Warhammer and Skullclamp go; what to do in answer to Control Magic on turn 9; which attackers leave the Myr free for Myr Battlesphere on turn 10.
- Life: 20 against 20 at the start; my lowest 13, on turn 7; at the end 35 against -6.
- I knew it on turn 10, after my attack: she had 2 life and one creature, I had 31 life, four creatures and a full hand.
- Card I did not want by then: forests; I held two or three too many from turn 4 on and threw three away on turn 10.
- Turns with nothing to decide: none quite; on turn 1 a forest and Skullclamp were all I could pay for. On turn 8 I ended my own turn by a hasty press with seven lands unused (point 18).
- My best turn: 10. Dreg Mangler came, the Warhammer, Rancor and Skullclamp went onto Myr Battlesphere, three Myr were tapped; she lost 10 life and three creatures, I gained 16 life and drew two cards. It needed nine lands and Battlesphere from the turn before. Without her Burst Lightning on a Myr it would have been the end.
- Her best turn: 5. Sprite Dragon attacked at once, Mist-Syndicate Naga took its place by ninjutsu, hit me for 3 and made a copy of itself. It needed five lands and no flyer on my side.

### W

## Match 1: Hard, against Ada (first of the three people of the draft)
- my deck: drafted, white and green, "Counters" (23 cards, 9 Plains, 8 Forest); hers: blue and black, ninjas and a filled graveyard
- won on turn 11, 11 life to -2
- what it asked of me: whom to spend removal on, which of my creatures to make big, which of hers may be let through (Ingenious Infiltrator draws a card when it hits), what to keep home as blockers
- how I stood: 20 at the start with a hand of three lands and both colours; lowest 11 life, from turn 9 on; 11 at the end. I had only one Forest all match
- knew the end from turn 10: Vulture, her only flyer, died, and Hangarback Walker left three Thopters; 7 damage in the air against 5 life
- card I did not want by then: Verdurous Gearhulk, in my hand from turn 4 to the end; it wants two green and I had one Forest
- turns with nothing to decide: turn 1 (land and Figure of Destiny)
- my best turn: turn 8. Travel Preparations from the hand and once more from the graveyard on Selfless Spirit and Hangarback Walker: 2/1 and 1/1 became 4/3 and 3/3, and 7 damage went through (17 to 10). It took two creatures already lying there, one green and three other mana, and her Ghast being tapped
- her best turn: turn 9. She attacked with Shambling Ghast and Gorging Vulture, exchanged the unblocked Ghast for Ingenious Infiltrator, hit me for 4, drew a card, played a land and cast the Ghast again. On my turn the Ghast blocked, died, and killed my Angel of Invention, which was 2/1 because I had taken two Servos in place of its counters

## Match 2: Hard, against Cleo (second of the three people of the same draft)
- my deck: the same white and green one, with Walking Ballista won from Ada as an extra card in the first hand; hers: red and green, small quick creatures, Smuggler's Copter, Hellrider, Glorybringer
- won on turn 7, 27 life to -3
- what it asked of me: what to kill before it could man the Copter, whether to put everything on one creature while she had no mana left to answer
- how I stood: 20 at the start with four lands, but had to throw away Deadbridge Goliath at the end of turn 1; lowest 12 life, after her attack in turn 5; 27 at the end
- knew the end from turn 6: she had 1 life against my 22, and my 8/8 with trample and a 4/5 flyer stood against her board
- card I did not want by then: Angel of Invention, in my hand from the first hand to the last turn; it wants two white and I had one Plains. Banisher Priest the same from turn 6
- turns with nothing to decide: turn 1 (one land, nothing to cast), apart from which card to throw away
- my best turn: turn 6. No land in hand: Kor Skyfisher took back the Plains that had paid for it, I laid it again and paid with it for Travel Preparations from the graveyard. Conclave Mentor went from 6/6 to 8/8, Skyfisher from 2/3 to 4/5, and the attack took her from 9 to 1 and me from 14 to 22. It took the Mentor (one more counter each time), Armadillo Cloak on it, and Travel Preparations already used once
- my second best: turn 4. Travel Preparations and Epic Confrontation on the Mentor killed Hellrider and hit for 5, because she had tapped everything
- her best turn: turn 4. Hellrider came and attacked at once: 19 to 15

## Match 3: Hard, against Bruno (third and last person of the same draft)
- my deck: the same, Figure of Destiny exchanged for Walking Ballista, with Managorger Hydra won from Cleo as an extra card in the first hand; his: white and blue, soldiers, Blade Splicer, Fumigate, two ninjas, removal
- won on turn 9, 18 life to -3
- what it asked of me: what to do with two lands for five turns, what to answer while Fumigate was waiting, whether to put counters on one creature or on many against somebody with open lands
- how I stood: 20 at the start with only two Forests in hand; no third land until turn 6; lowest 18 life, from his attack in turn 3 to the end
- knew the end from turn 8: Verdurous Gearhulk gave two counters to each of four creatures, he fell to 12 with an empty board
- card I did not want by then: Loxodon Warhammer, in my hand from the first to the last turn; there was always something better for three mana
- turns with nothing to decide: turn 1 (land, nothing to cast); turns 3 to 5 had few choices, as I drew no land
- my best turn: turn 8. Fifth land and Verdurous Gearhulk with Conclave Mentor lying there: four counters became eight, two Thopters 1/1 became 3/3, and the attack took him from 18 to 12 and killed Moonsnare Specialist
- his best turn: turn 7, on my attack. He killed Managorger Hydra (6/6) with two lands after I had put four counters on it, so 5 damage came through and not 11
- a turn of his that helped me: turn 5. Fumigate destroyed five creatures of his own and two of mine; I shot the Ballista's two counters at him in answer, and Hangarback Walker left three Thopters

## Match 4: Regular, ready decks, against Heavyweights
- my deck: Sacrifice (black and red); the other side's: Heavyweights (red and green: Strangleroot Geist, Rancor, Bloodrage Brawler, Steel Leaf Champion)
- won on turn 5, 14 life to -1
- what it asked of me: when to let damage through and when to block, whether to spend Terminate and Lightning Bolt early or keep them, and to count one turn ahead
- how I stood: 20 at the start with four lands and three creatures; lowest 12 life, after her attack in turn 5; 14 at the end
- knew the end from her attack in turn 5: both her attackers would be tapped in my turn, only Steel Leaf Champion could block, and I had Zealous Conscripts and Lightning Bolt in hand
- card I did not want by then: none; Terminate stayed in my hand from turn 2 to the end because nothing needed it
- turns with nothing to decide: turn 1 (Swamp and Shambling Ghast)
- my best turn: turn 5. Zealous Conscripts took Steel Leaf Champion, six creatures attacked for 14 with nobody left to block, and Lightning Bolt did the last 3: 16 to -1. It took five lands and the Treasure that Shambling Ghast had left when it blocked and died the turn before, and her two attackers being tapped
- her best turn: turn 4. Bloodrage Brawler and Rancor on Strangleroot Geist, which hit for 4 (18 to 14)

### P

## Match 1 (Regular), first game: against Ada, won in 7 turns
- My deck: white and green, the page calls it "Counters". Ada: red and green.
- Asked of me: when to kill the attacker with menace and first strike, where to put the one enchantment, whom to shut away.
- Life: began 20 to 20; my lowest 15 (turn 4, Ada at 20); end 30 to -10.
- Knew it from turn 5 on: Armadillo Cloak on Scavenging Ooze made 6/6 with trample and life for each hit; Ada had nothing above 3/2 then.
- Card I did not want: Adanto Vanguard. It lay in my hand from the first hand to the end; every turn something else cost the same and did more.
- Nothing to decide: turn 1 (one land), turn 3 (land and Unicorn).
- My best turn: 7. Ooze ate Thornweald Archer and Good-Fortune Unicorn from my graveyard (two green), and with Archangel of Thune on the table each life gained put a counter on both: 7/7 to 11/11 and 5/6 to 7/8; Banisher Priest shut away the 6/6; both hit for 18. It needed the two dead creatures, the Archangel from the turn before, and five lands.
- Ada's best turn: 7. Burning Sun's Avatar, 6/6: I went from 26 to 23, my Unicorn 3/3 died, and her Krasis grew to 4/3. It needed her seventh land.

## Match 1 (Regular), second game: against Bruno, lost in 7 turns
- My deck: the same white and green, with Smuggler's Copter won from Ada as an eighth card in the first hand. Bruno: white and black, small creatures that grow.
- Asked of me: from turn 5 on only how to block so as to live one turn longer: which three of four attackers, who mans the Copter.
- Life: began 20 to 20; 15 to 20, 18 to 17, 10 to 17, 11 to 14, 6 to 14, 3 to 14, end 0 to 14.
- Knew it from turn 6 on: 3 life, one creature of mine against 7/5, 3/3, 3/3; Hammer on the Overseer would have left me at 2 after a full attack, Glorious Anthem made it exactly 0.
- Card I did not want: Managorger Hydra, 1/1 for three; it lay in hand all game and I threw it away to the Copter on turn 6.
- Nothing to decide: turn 1 (one land, though I had to throw a card away), turn 2 (Seeker, the only good two).
- My best turn: 3. Copter for two woke Seeker of the Way (3/3 and life for each hit), 20 to 17 and 15 to 18; Bruno's one untapped creature cannot block. It needed the Copter in hand as a card that is no creature.
- Bruno's best turn: 5. Blade Splicer with its Golem 3/3 behind an attack of 6, 2 and 3: I had one blocker, went from 11 to 6 and lost Seeker. It needed Luminarch Aspirant alive since turn 2, a counter more each turn, and Bonesplitter on it.

## Match 1 (Regular), third game: against Cleo, won in 6 turns
- My deck: white and green, Eyes in the Skies for Managorger Hydra; Copter again as an eighth card. Cleo: blue and red, small flyers and Goblins, Impact Tremors.
- Asked of me: on which creature to put the Cloak, what to do with four lands (turn 4), where to put four counters (turn 5).
- Life: began 20 to 20; my lowest 18 (turn 4, Cleo at 15); end 28, Cleo below 0.
- Knew it from turn 4 on: the Vanguard hit for 5 a turn and gave me 5, all of Cleo's creatures were tapped and none above 2/2.
- Card I did not want: Cloudgoat Ranger, five with two white, thrown away on turn 1 with one Plains in hand; later Smuggler's Copter, in hand all game, something else was always better.
- Nothing to decide: turn 1 but for the card to throw away; turn 6 (all attack).
- My best turn: 5. Verdurous Gearhulk put four counters on Adanto Vanguard: 9/7 trampling; Cleo blocked with all she had and lost Murmuring Mystic and three Goblins for my Ooze, 10 to 6, and I went from 22 to 31. It needed five lands, the Cloak from turn 3, and the Vanguard alive.
- Cleo's best turn: 4. Sprite Dragon, hasty, and Impact Tremors, all attacking: I went from 24 to 18. It left everything of hers tapped.

The whole match: won 2 of 3.

## Match 2 (Hard), first game: against Ada, won in 8 turns
- My deck: blue and red, flyers, Thopters and burn. Ada: white and green, creatures with counters.
- Asked of me: whether to keep two Islands with red cards (I took a new hand and put Banefire on the bottom), when to use the Bolt, whether to answer on her turn or on mine.
- Life: began 20 to 20 (Ada 23 from turn 3); my lowest 12 (turn 7, Ada 13); end 15 to -5.
- Knew it from turn 7 on: both her creatures were tapped, I had four attackers and two more coming, her hand held the Archangel she had to pay for a second time.
- Card I did not want: Banefire in the first hand; I had four lands and wanted creatures.
- Nothing to decide: turn 1, turn 2 (Balmor), turn 3 (a land; the Bolt had no target yet).
- My best turn: 8. Zealous Conscripts took Archangel of Thune, her only untapped creature, and eight attackers hit for 18 against 13. It needed five lands, both her others tapped from her own attack, and everything I had kept alive.
- Ada's best turn: 5. Rishkar put counters on himself and Charming Prince, Rancor made the Prince 5/3 with trample: from one 2/2 to 8 power for three lands. It needed the Prince alive.

## Match 2 (Hard), second game: against Cleo, won in 7 turns
- My deck: the same blue and red, with Loxodon Warhammer won from Ada as an eighth card in the first hand. Cleo: white and blue, flyers and creatures that do something as they come.
- Asked of me: how to share out Electrolyze (turn 3), what to do with four lands and seven cards in hand (turn 5), how to get past six blockers (turn 7).
- Life: began 20 to 20; my lowest 17 (from turn 5 on, Cleo 15); end 17, Cleo below 0 (she stood at 4 and took 5).
- Knew it from turn 6 on: Charging Monstrosaur attacked at once with four others, 15 to 6, and she had one creature that could block.
- Card I did not want: Loxodon Warhammer, the card I had won: three to cast and three more to put on; it lay in hand all game, each turn a creature or a spell did more.
- Nothing to decide: turn 1 (one land).
- My best turn: 7. Viashino Pyromancer dealt 2 (6 to 4), Whirler Rogue turned both Thopters so that the Monstrosaur could not be blocked, 5 more, past six untapped creatures. It needed the Rogue and both Thopters alive since turn 4, and the Monstrosaur from turn 6.
- Cleo's best turn: 6. Attended Knight with a Soldier, Walking Ballista and Faerie Seer: from two creatures to six. It needed six lands and four cards kept in hand; she did not attack in it.

Match 2 stands at 2 won of 2. Stopped here as told, on the page with Cleo's cards; no card taken, the third game (against Bruno) not played, the last page of this match not seen.

<!-- second round, 29 December 2026 -->
# draft: the second round (29 December 2026)

Three new players, two matches each, in a real browser, press by press. What stands first was not closed by a mender; its last line says what became of it.

- E = draft2-desk: knows card games, at a desk, Regular and then Hard
- X = draft2-wiki: reads the wiki first and plays to win, Hard and then Regular
- Q = draft2-phone: on a phone held sideways, Regular and then Hard

## WRONG

### E10 WRONG: my attack got lost while "The server does not answer. Trying again." stood there, and my turn ended instead
where: match 3, turn 7, pictures 126-1 and 126-2
did: pulled Kokusho to the middle to attack, pressed the big button at the right for "Attack with 1", then pressed it once more for "End turn"
expected: Kokusho attacks for 5, or nothing at all happens while the server is away
saw: line on top "The server does not answer. Trying again."; Kokusho's small picture stuck in the middle, the button at first "Put back", then "End turn"; the turn ended without an attack, Bruno still at 17, no question whether I meant to end with an attacker pulled out. I had given the three orders in one go and could not see it in between
added: the first press of the button ended the turn without the attack; the second then fell on "No blocks", which stood at the same place while Bruno attacked (126-5). So I also lost the choice of blocking Carrion Feeder
**looked up:** still open: the presses made while the server was away; it lies in the frame's queue (asks.md)
**at the end of the round:** for later: presses made while the server is away are the frame's; it takes seconds without an answer to meet it.

### ~~Q9 WRONG: after an attack the big button is sometimes "Damage" and sometimes already "End turn", in the same spot, and an ended turn cannot be taken back~~
where: match 3, turn 6, pictures 211-3 and 211
did: attacked with Good-Fortune Unicorn and pressed the big button twice without looking in between, as I had to in match 1, turn 5: once for "Attack with 1", once for "Damage"
expected: the second press to be "Damage", since the page had stopped at "Before the blows" for the attacks before
saw: nothing in my hand could be played in the fight, so the page went past "Damage" by itself; the second press was "End turn". My 6 mana and four cards I could have paid for went unused; the button did not ask, and "Undo" was grey afterwards. The careless second press was mine.
**at the end of the round:** mended: End turn rests for a moment where the button before it has gone by itself, and is seen to wake (1ec1a57229).

## CANNOT TELL

### E12 CANNOT TELL: a very small picture of three cards stands under the choices on the first page, without a word  (also Q14, Q19)
where: first page after the run, pictures 148 and 149, at 785,615
did: pressed "Leave" on the last page, then rested the pointer on the little picture
expected: my result of 2-1 to be readable there, or nothing; it is no bigger than the tick box above it
saw: three tiny cards, two of them yellow and one dark; only with the pointer on it "2-1 on Regular. Your best draft there: 2-1."
**looked up:** still open: the small record on the door is the frame's (YourRecord); passed on
**looked up:** Q14: the same
**looked up:** Q19: the same
**at the end of the round:** for later: the small record on the door says itself only under a pointer, in every game.

### E13 CANNOT TELL: I cannot see which cards are in a ready deck, nor its colours in signs
where: "Play a deck that is ready", pictures 150 to 152
did: chose Ninjas, then pressed its large picture
expected: a list of the cards, as the draft's deck page has it
saw: nothing opened; there is a sentence about the deck, and only the landscapes in the windows at the top changed to water and swamp
**looked up:** still open: what is in a ready deck is not shown on the door, which is the frame's; the wiki has every list. Passed on
**at the end of the round:** for later: a door does not show what is in a ready deck; the wiki has every list.

## UNFINISHED

### X1 UNFINISHED: eight of the ten entries under "What one gets wrong at first" have the same book sign in place of a picture
where: before match 1, wiki, Hints, picture 020
did: rolled the Hints page down
expected: a picture for each, as Doom Blade's and the flying sign stand beside two of them
saw: the same open book eight times
**looked up:** still open: the hints' pictures are the wiki's frame; passed on
**at the end of the round:** for later: the wiki has one book for every hint without a picture of its own.

## Mended, or meant so

### ~~E1 UNFINISHED: the third player at the table has no name and the pack lies over her face~~
where: draft, pack 1 before opening, picture 003
did: pressed "Regular" on the first page
expected: three neighbours shown the same way, since Ada and Bruno have their names beside their heads with the pack under the name
saw: bottom right a woman with a hat, no name, the wrapped pack "1" covers the front of her face, and she is cut off by the bottom edge
**looked up:** mended in 55f3863578: Cleo stands named over her pack like the two across, her face free

### ~~E2 CANNOT TELL: a small dark red stroke stands beside Ada's and Bruno's pack after the first pass~~
where: draft, pack 1, second pick, pictures 009 and 010, at 172,121 and 1327,121
did: passed the first pack to Ada
expected: nothing there, or something with a number, since the pack beside it has the number 12 on it
saw: a thin red upright stroke next to each of the two packs, no number, nothing at Cleo's
cleared up a little: at picture 011 there are two strokes, so one comes with each pick, though each player has taken four cards by then
**looked up:** mended in 55f3863578: the strokes are gone; everybody has always taken as many cards as you

### ~~E3 CANNOT TELL: a tag "Life" says it is what most of my cards make together, but hardly one of them has to do with life~~
where: draft, pack 1, fifth pick, pictures 013 and 014
did: rested the pointer on the yellow tag "Life"
expected: a kind of deck that fits what I had taken: Typhoid Rats, Luminarch Aspirant, Baleful Strix, Vicious Offering, Blade Splicer, Hypnotic Specter, Dauthi Marauder, Kokusho
saw: "What most of your cards would make together. Gain a little life every turn. Some of your creatures grow or hurt them each time you do." Of the eight only Kokusho gains life
**looked up:** mended in 55f3863578: the tag names a plan only when two of your cards serve it, says how many, and pointing at it lights them

### ~~E4 CANNOT TELL: Ada and Bruno have signs for two colours beside their names, the woman bottom right has none~~
where: draft, before pack 2, picture 017
did: took the last two cards of pack 1
expected: colours for all three, since these seem to say what my neighbours take
saw: sun and flame at Ada, skull and tree at Bruno, nothing at the third, so what she takes stays unknown to me
**looked up:** mended in 55f3863578: her colours stand beside her name

### ~~E5 CANNOT TELL: the deck page changes my lands by itself as I swap cards, and what it aims for is not said~~
where: building the deck, pictures 033 to 037
did: took Ephemerate out and put Kokusho in, then more cards in and out
expected: 8 plains and 9 swamps to stay as they were until I press + or -, since each colour has its own + and -
saw: "+1" at the swamps, "-1" at the plains and so on; after swapping seven cards for seven it stood at 6 plains and 11 swamps
**looked up:** meant so: the lands follow the colours of your cards until you press + or −; pointing at a land says so now (55f3863578)

### ~~E6 CANNOT TELL: in the row of results the heads stand between the names, so at first sight each head seems to belong to the name before it~~
where: building the deck, picture 039, top right
did: looked at who plays what
expected: my own face or none at "You", and each head close to its own name
saw: "You" with the red cap beside it, "Ada" with the man beside it, "Bruno" with the woman in the straw hat, "Cleo" with nobody
**looked up:** mended in 55f3863578: each of the four has a card of their own, the head over the name

### ~~E7 CANNOT TELL: when I aim the Ballista, all creatures get a clear red ring, but the other player's life, which I wanted to hit, gets next to none~~
where: match 1, turn 7, picture 065
did: pressed Walking Ballista
expected: the same red ring round the red 20-sided die as round the creatures, since the label says "Remove a counter: 1 damage" and the card says creature or player
saw: thick red rings round seven creatures, mine among them; the die only a trace of a glow. Pressing it worked
**looked up:** mended in e8820b8537: the die has the creatures' double ring, in its own shape

### ~~E8 CANNOT TELL: Vicious Offering held over a creature does not show whether it would die~~
where: match 2, turn 5, picture 087
did: pulled Vicious Offering (-2/-2) over a Mist-Syndicate Naga 3/1 and held it there
expected: the dark card with the crack, which Doom Blade showed over Electrostatic Infantry in match 1 (picture 051)
saw: only the red ring, the Naga unchanged at 3/1
**looked up:** mended in b9fc8b4d5c: both ways are looked at to their end, and what they come to alike is shown

### ~~E9 CANNOT TELL: after the second win I cannot see what happens to Hero of Bladehold, the card I won first~~
where: after match 2, "You beat Cleo", pictures 097 and 098
did: won my second match and got the choice of a card of Cleo's, "Take none" and "Take one"
expected: to be told whether Hero stays if I take none, or goes into my forty, or is lost if I take one. The note after match 1 said "in your first hand from the next match on, as an eighth card, until you win another"
saw: Hero is not among my cards below (it was there after I pressed it last time), nothing says what "Take none" does with it, resting the pointer on "Take none" brings no word
cleared up: Hero lies among my left-over cards afterwards (picture 100) and the page offers to swap her in. While choosing it was not to be seen
**looked up:** mended in 55f3863578: the card won last lies in its place beside your deck and gives it up to the one you hold up

### ~~E11 WRONG: the page said I would go from 8 to 9 life with my blocks, I ended at -3~~
where: match 3, turn 10, pictures 143, 144-2 and 144
did: blocked three of four attackers and pressed "Block"
expected: "8 -> 9" beside my life
saw: Bruno sacrificed Carrion Feeder with Jarad's ability after my blocks: 7 life, then 4 from Myr Battlesphere before Kokusho's 5 came. I could work that out from Jarad's card, but the forecast stood there as one plain number without a hint that Bruno still had 4 mana and that ability
**looked up:** mended in 67e99b67ad: the number has a question mark while something on their side can still change it, and pointing at it names the card

### ~~E14 CANNOT TELL: Throat Slitter is ringed green for the swap in combat, but the price over it is still 4 and a skull~~
where: match 4, turn 3, picture 162
did: attacked with Looter il-Kor, the page stopped at "Before the blows" with a button "Damage"
expected: the price of Ninjutsu, 2 and a skull, over the card, since I had only 3 lands
saw: the price for playing it from the hand, 4 and a skull; I had to read the small print on the card to know why it can be used
cleared up: on taking hold of the card a label "2 and a skull, Ninjutsu" appears (picture 170). In the hand it still shows 4 and a skull
**looked up:** mended in 25edf03312: in the fight the price over it is that of its Ninjutsu

### ~~E15 CANNOT TELL: the note on a creature I took over does not say whether I keep it after this turn~~
where: match 4, turn 7, picture 188
did: took Kor Skyfisher with Sower of Temptation, then rested the pointer on the house sign on it
expected: "yours as long as Sower of Temptation is on the table", as the box said when I chose it: "Gain control of target creature for as long as this creature remains on the battlefield."
saw: "Goes back: Borrowed: it returns to its owner when this turn ends, or when the card that holds it leaves the table." Two cases in one sentence, not which one is mine, and Sower is not named
**looked up:** mended in 4d403d1242: the sign says which: when this turn ends, or when the card that holds it (by its name) leaves the table

### ~~E16 CANNOT TELL: after a Ninjutsu swap the page sometimes waits for "Damage" and sometimes goes on by itself, and then "End turn" stands in the same place~~
where: match 4, turn 7, pictures 191-1 to 191-7; compare turn 6, picture 180, and turn 4, picture 171
did: swapped Looter il-Kor for Prosperous Thief and pressed the big button at the right for "Damage", both orders in one go
expected: the button to say "Damage" after the swap, as it did after swapping in Ingenious Infiltrator one turn before (picture 180)
saw: the damage was dealt at once, the button had become "End turn" and my press ended the turn. I had drawn a Swamp and got a Treasure and could have played the land and Looter. My own haste in part: in turn 4 it had also gone on by itself. Nothing on the page says when it waits; I suppose it is when no other card can be used
**looked up:** meant so: the page waits when you hold something that could be used just then; the press that ended the turn is the big button's fault, which the lead mends in the frame (E10)

### ~~E17 WRONG: the signs of my mana run into the first land window~~
where: match 4, turn 10, picture 212, at 384,560
did: played my ninth land while a Treasure lay on the table
expected: the number and the five colour signs to end before the row of lands, as they did with eight lands (picture 210)
saw: "10" and five signs, the last one, the green tree, lying over the left edge of the first window
**looked up:** mended in 25edf03312: five signs stand closer and end before the first window

### ~~E18 CANNOT TELL: the two cards I may play for nothing lie very small in the corner, and nothing beside them says until when~~
where: match 4, turn 10, pictures 214 and 215, bottom left
did: hit with Fallen Shinobi, then rested the pointer on the first of the two cards
expected: a word such as "free, only this turn", since Fallen Shinobi's own text says "Until end of turn"
saw: two tiny cards with a green ring and a sign over each too small to read; the note gives Whirler Rogue's own text only. "End turn" gives no warning that they would be lost (I did not press it)
**looked up:** mended in 25edf03312 as far as "until when": the card says that you may play it for nothing until this turn ends; how small it lies stays

### ~~E19 WRONG: on a full table the names on the smallest cards are cut off by their own numbers~~
where: match 4, turn 11, picture 228, top left and top right
did: pressed "All attack" with seven creatures
expected: names in two lines, as "Thraben Inspector" and "Brago, King Eternal" have beside them
saw: "Wall of Om", "Attended", "Kor Skyfis", "Pestermite", "Blade Spli", "Phyrexian" running under the white plates with the strength
**looked up:** mended in 25edf03312: on so small a card the name stands above, where nothing lies beside it

### ~~X2 UNFINISHED: Cleo's name hangs alone in the air, far above her face and her pack~~
where: draft, pack 1, fifth pick, picture 028
did: passed the pack; my cards now stand in two rows
expected: "Cleo" just over her pack beside her face, as in the picks before (picture 027)
saw: "Cleo" about 150 dots above her pack, over her hat's height, with nothing beside it
**looked up:** mended in 25edf03312: my own fault of this morning (55f3863578): with a high row she and her name stand at its foot together

### ~~X3 WRONG: the list "What happened" says Ragavan dies where Kari Zev's card says it is exiled~~
where: match 1, after the end, looking back at turn 5, pictures 079 and 080
did: pressed "Look back", read the list, then pointed at Kari Zev
expected: "exiled", for her card says "Exile that token at end of combat."
saw: "Kari Zev, Skyship Raider's ability: Ragavan dies" (it had not been blocked and nothing had hit it)
**looked up:** mended in 25edf03312: "Ragavan goes into exile"

### ~~X4 UNFINISHED: Ephemerate coming back by Rebound is shown without its picture, only a grey field~~
where: match 2, the other side's turn 9, picture 111
did: "Ask me" switched on, ended my turn
expected: the card with its picture, as every other card that is played
saw: a small card "Ephemerate / Rebound" with an empty grey field where the picture belongs; nor does it say what it is aimed at
**looked up:** mended in 25edf03312: Rebound shows the card's painting

### ~~X5 CANNOT TELL: the offered swap shows two small pictures without a name, and I took the wrong card for the one that goes~~
where: before match 3, building the deck, pictures 137 and 138
did: pressed the green sign with the two arrows, between a picture with a minus and a picture with a plus
expected: Throat Slitter to go for Loxodon Warhammer; the small picture alone did not let me tell which card it was
saw: Gray Merchant of Asphodel went out and Throat Slitter stayed
**looked up:** mended in 25edf03312: both cards of the swap have their names beside them

### ~~X6 WRONG: my own Bonesplitter on her creature is all but hidden under the edge of the table, and a first pull at it took hold of nothing~~
where: match 3, turn 7, pictures 160 to 163
did: Control Magic had been destroyed, Archangel of Thune went back to Cleo with my Bonesplitter on it; pulled at the small tab above her card at 800,141, then again at 820,138
expected: to take hold of the tab as on my own side (picture 152), where it stands out clearly
saw: only a strip of a few dots of the tab shows below the edge, without a green frame though I can use it; at 800,141 nothing was held, at 820,138 "1 Equip" came
**looked up:** mended in 25edf03312: what lies on a creature of theirs looks out at its lower edge, with a green frame when you can use it

### ~~X7 CANNOT TELL: three green buttons "Beat Ada", "Beat Bruno", "Beat Cleo" on the last page of the draft do not say what they do~~
where: last page of the draft, 3-0, pictures 185 to 187
did: pointed at "Beat Ada" (nothing was explained), then pressed it
expected: could not tell whether it was a call to play her again or a mark that I had
saw: the end page of my match against Ada, with "Back to the table" and "Look back"
**looked up:** mended in 25edf03312: they carry the sign of "What happened" and say that they open that match again

### ~~X8 WRONG: the card I am asked to answer lies over the edge of my own last creature~~
where: match 4, the other side's turn 6, pictures 216 and 217 (written down only after the match)
did: "Ask me" on; they cast Thragtusk and I was asked "Your answer?"
expected: to see my whole row while I decide, as at other times
saw: Thragtusk's card covers the right edge of my fifth creature, a Goblin
**looked up:** mended in 25edf03312: with five of yours in a row their card stands beside their row

### ~~Q1 CANNOT TELL: the tag "Ninjas 3" does not say which three of my cards it counts~~
where: run on Regular, first pack, 12 cards taken, picture 040
did: pressed the tag "Ninjas 3" that had appeared above the green button
expected: to see which three cards it means, since it says "3 of your cards go together."
saw: only the words "3 of your cards go together. Attack with small creatures that are hard to block, then swap one that got through for a ninja from your hand."; none of the small cards beside it was marked. I hold one ninja (Silver-Fur Master).
**looked up:** mended in 25edf03312: a touch on the tag lights the cards it counts

### ~~Q2 CANNOT TELL: when Ada cycled Unearth the page did not say that she only swapped the card~~
where: match 1 (Regular, Ada), turn 4, picture 114-1
did: ended my turn and looked at what she did
expected: to be told which of the card's two uses she took
saw: "Ada uses Unearth" with the whole text "Return target creature card with mana value 3 or less from your graveyard to the battlefield. Cycling 2". Her graveyard was empty and nothing came back; only from her two spent lands and the drawn card did I work out that she cycled it.
cleared up: after the match "What happened" says it (picture 134): "Unearth's ability: they draw a card". On the board, while it happened, it did not.
**looked up:** mended in 25edf03312: "Ada cycles Unearth"

### ~~Q3 UNFINISHED: the small card in the box that shows what the other side plays has an empty grey field in its lower part~~
where: match 1, turn 4, picture 114-1
did: ended my turn
expected: the whole card
saw: the picture of Unearth down to the word "Sorcery", under it a plain grey-lilac field where the card's text should be (the text stands to the right of it)
**looked up:** mended in 25edf03312: the whole printed card stands beside its words

### ~~Q4 WRONG: Smuggler's Copter lies on the table without its name, a snail lies over the place where the name should be~~
where: match 2 (Regular, Bruno), turn 2, picture 145
did: played Smuggler's Copter
expected: a tile with its name on top, as every other card on the table has it
saw: a small tile with a snail on the picture and "3/3", no name
later: on my next turn (picture 146) the snail is gone and the name still is not there: only the bare picture and "3/3".
**looked up:** mended in 25edf03312: a Vehicle says its name however small it lies, and the snail stands below it

### ~~Q5 WRONG: Smuggler's Copter says "you may draw a card", and I was not asked~~
where: match 2, turn 3, picture 150
did: attacked with Smuggler's Copter
expected: a question whether I want to draw, because the card reads "Whenever Smuggler's Copter attacks or blocks, you may draw a card. If you do, discard a card."
saw: the card was already drawn, and the page asked only "Discard a card."
**looked up:** mended in 25edf03312: you are asked, wherever a card has to be discarded for the one you draw (it was "meant so" twice, and was not)

### ~~Q6 CANNOT TELL: the two buttons "As printed" and "With kicker" do not say what each costs or does~~
where: match 2, turn 4, picture 155
did: pulled Vicious Offering onto Selfless Spirit and let go
expected: to read at the choice that one gives -2/-2 and the other -5/-5 for a creature of mine
saw: only "As printed" and "With kicker"; the card's text lies below the edge of the picture at that moment. I knew it only because I had read the card in the draft.
**looked up:** mended in 25edf03312: "Without kicker" and "With kicker: sacrifice a creature", or its mana

### ~~Q7 WRONG: the red number for damage on a creature lies over its flying sign~~
where: match 2, turn 6, picture 170
did: attacked; Restoration Angel blocked Smuggler's Copter
expected: to go on seeing that the Angel flies
saw: a red circle with "3" on top of the small wing, which is nearly hidden
**looked up:** mended in 25edf03312: the damage stands over the numbers, not on the signs

### ~~Q8 WRONG: the card I may play from her library lies over my life number and my lamp~~
where: match 3 (Regular, Cleo), turn 5, picture 201
did: swapped Cloudkin Seer for Fallen Shinobi, which hit her
expected: the card beside my hand, and my life still to be read
saw: Good-Fortune Unicorn stands large at the left edge; of my life die only a blue corner shows, the number (17) is gone, and the lamp is half hidden
**looked up:** mended in 25edf03312: it lies under your life and your lamp, and smaller

### ~~Q10 WRONG: a third small sign on a creature is cut off by its numbers~~
where: match 3, turn 7, picture 216
did: took Verdurous Gearhulk with Sower of Temptation
expected: to see every sign on it
saw: a snail, a round sign with a tower, and a third round sign of which only the left edge shows; the box "4/4" covers the rest
**looked up:** mended in 25edf03312: three signs stand beside the numbers

### ~~Q11 WRONG: the ball with the number of counters covers the creature's power~~
where: match 3, turn 7 (her attack), picture 217
did: ended my turn; she made her creatures bigger and attacked
expected: to read power and toughness of Jadelight Ranger, as on every tile
saw: in the box stands a turquoise ball with "6" and then "/10"; the power is under the ball. That it is 11 I know only from the tag "11" below it.
later: it stayed so in pictures 217 to 220; from picture 221 on, with three blockers before the Ranger, the ball stands in the upper corner and 11/10 can be read (there the ball covers the end of the name).
**looked up:** mended in 25edf03312: the counters stand over the numbers

### ~~Q12 WRONG: on the smaller tiles in a fight the flying sign of a creature with a counter is gone, a thin white strip stands in its place~~
where: match 3, turn 7 (her attack), pictures 217 and 218
did: looked for which of my creatures could block
expected: the small wing on Liliana's Specter and Sower of Temptation, which they had a moment before (picture 217-1)
saw: a narrow white strip at the left edge of the tile, then the counter ball and the numbers; no wing
**looked up:** mended in 25edf03312: with the counters gone from there the signs have their place

### ~~Q13 CANNOT TELL: beside "6+" in Cleo's deck stands no number at all~~
where: the last page of the run, picture 224
did: pressed Cleo's head to see her deck
expected: a number after each of the balls 1, 2, 3, 4, 5 and 6+, as in my own deck, where it says "6+ 2"
saw: 3, 6, 8, 3, 3 and after "6+" nothing. The five numbers make 23, so I take it for a nought. In my own deck (picture 223) the "2" after "6+" lies half on the red curtain.
**looked up:** mended in 25edf03312: a nought is written, and the row ends before the curtain

### ~~Q15 CANNOT TELL: the other side is called "Life", right beside the number of her life~~
where: match 4 (Hard, a deck that is ready), the first hand, picture 232
did: chose "All out" against the deck "Life" and pressed "Hard"
expected: a name there, as Ada, Bruno and Cleo had it in the run
saw: Ada's head, "20" on the red die, and beside it "Life", which reads like the label of the 20; it is the name of the deck
**looked up:** mended in 25edf03312: the deck is called Lifegain now

### ~~Q16 WRONG: the label of the creature that is about to come is cut off: "+Gobli"~~
where: match 4, turn 3, picture 242
did: played Legion Warboss and laid Adanto Vanguard into the attack
expected: a whole word on the small picture beside Legion Warboss
saw: "+Gobli", the rest is beyond the edge of the little card
**looked up:** mended in 25edf03312: smaller letters, whole

### ~~Q17 WRONG: the last page says "Life's life ran out"~~
where: match 4, the end, picture 254
did: won against the deck "Life"
expected: a sentence with a name in it, as "Ada's life ran out" in match 1
saw: "Life's life ran out" (see point 15)
**looked up:** mended in 25edf03312: "Their life ran out", of a deck that has no person's name

### ~~Q18 CANNOT TELL: the last page explains 8 damage, but 9 life were gone and 13 had been dealt~~
where: match 4, the end, picture 254
did: attacked with five creatures, Hellrider among them, against 9 life
expected: the sum that brought it to the end
saw: "Adanto Vanguard, Hellrider and two Soldiers hit them for 8"; the die shows -4. The other 5 must be Hellrider's, one for each attacker; the sentence does not name them.
**looked up:** meant so: the last page tells the blow that ended it, and that was 8; Hellrider's own damage came before
