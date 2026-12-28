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

### W5 WRONG: "Pass to Cleo" did not pass the cards on; the page says the server does not answer
where: match 1, draft, second pack, second two cards, picture 034
did: pressed Verdurous Gearhulk, Thragtusk and then the green button
expected: the next hand of cards, as every time before
saw: at the top "The server does not answer. Try again."; the pack still lies there, and the two cards I took are grey without a picture in the row at the bottom
later (picture 036): a second press on the button passed them on, and the count of my cards went from 16 to 18; the two cards are still grey without a picture
later (picture 040): after the page was loaded anew both cards have their pictures
**looked up:** the lead: the players' server was started anew at 23:04:07, that second; a deploy does the same on the site. The refusal and its words are right. What stands: a picture that could not be fetched once stays a grey tile until the page is loaded anew. Ask for it again after a moment (shared: every game's pictures), with a test. P5 is probably the same (look at the time).
**looked up:** the server was started anew that second (23:04:07); its words were right, and pressing again worked. The grey tiles in its picture: P5.

### P35 WRONG: the forecast of my life lies over the word "You"
where: match 1 (Cleo), turn 5, picture 242
did: pressed "All attack"
expected: name and forecast side by side, as with "24" on the turns before
saw: "22-31" over the Y, only "ou" left to read, and the lamp is gone

### P37 WRONG: the green tag "4" lies over both fighters
where: match 1 (Cleo), turn 5, picture 243
did: attacked; Cleo blocked with everything
expected: the tag in a free place
saw: it covers the lower half of Murmuring Mystic's "1/5", the end of the name Adanto and half of the counter "4" on the Vanguard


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

### P15 CANNOT TELL: after I tapped the target the card is still in my hand and no word says what sends it off
where: match 1 (Ada), turn 4, picture 120
did: tapped Sunlance, then tapped Kari Zev
expected: Sunlance to hit her
saw: a red arrow from the card to her and a crack over her picture; the only big button says "Put back"

(to 15: a second tap on the target sent it off, picture 121)
**looked up:** h-yugioh mends it for all: the big button says and does what the second touch does

### P36 CANNOT TELL: why my life might stay at 22 after this attack
where: match 1 (Cleo), turn 5, picture 242
did: attacked with Adanto Vanguard (Armadillo Cloak, 9 when attacking) and the Ooze
expected: 31 for certain, since the Cloak gives me life for whatever damage is dealt, to a blocker too; two turns ago it said plainly 24 while Cleo's own number was a range
saw: "22-31"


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
**looked up:** mended in 0ca3bde594: the four results stand apart, and "You" stands as high as the others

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

