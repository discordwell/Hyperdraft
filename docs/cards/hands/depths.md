# depths: what new players ran into, the worst first

Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.

- D = depths-desk: knows card games, at a desk, Regular and then Hard
- W = depths-wiki: reads the wiki first and plays to win, Hard and then Regular
- P = depths-phone: on a phone held sideways, Regular and then Hard

## WRONG

### P1 WRONG: the line at the top that tells what the other side does is cut off
where: match 1, round 1, picture 006-2
did: pressed REGULAR; the other side had the first turn
expected: to read at what depth the boat was launched, since the line starts to say it
saw: "Silent Hunter launches a boat at Per…"
**looked up:** h-kindling mends it for all games

### P16 WRONG: the names of the depths lie over a boat
where: match 2, round 2, picture 092
did: held a Pressure Hull Veteran over Periscope at the left
expected: to read the depth names while choosing where to let go
saw: "SURFACE" and "PERISCOPE" run across the boat I was holding, and its numbers stand above the water, where a boat at the surface would have them

### P17 WRONG: the light went two depths down where the page had announced one
where: match 2, round 4, pictures 105 and 106
did: ended round 3, with the sun at the surface showing 1
expected: the light down to Periscope, since the plate of the sun says "The light goes one depth down in 3 rounds" (read in match 1, picture 007, with the sun at the same place), and Triton at Mid to stay dark for this round
saw: "Everything down to Mid lies in the light"; Triton at Mid lies open to both sides

added to 17: picture 108, the history says "Carrier plays Dawn Sortie / The light sinks to Mid". Not wrong: a card of the other side did it. On the board itself nothing told me so; I had to roll the history back twice.


## CANNOT TELL

### D10 CANNOT TELL: I tried to raise a boat that had already dived this turn, and the page answered about shooting instead.
where: match 2, turn 3, picture 111
did: dived the Flagship from Deep to Crush, then took hold of it again and pulled it upward to Deep
expected: to raise it, since raising had always been free, or to be told that it had already moved
saw: it would not come along; a label "What you see is out of its reach". Nothing about moving once a turn, which I now take to be the rule.

### W6 CANNOT TELL: a red "+ Hold" appears on the card under the pointer in a deck's list
where: before match 1, wiki, Wolfpack deck, picture 022
did: rolled the page, the pointer came to rest on Long Hunter
expected: nothing; I had only rolled the page
saw: a red button "+ Hold"; nothing says what holding a card does
added to 5: the wiki's own page for Pack says "+1 power for each shot its side has already fired this turn." and names as "The card that speaks of it" only Wolfpack Doctrine (picture 026). Which boats have Pack I still cannot tell.
**looked up:** h-scp mends it for all games

### W11 CANNOT TELL: a small sign (a tower over water) stands on Wolfpack and at the top right of the first page since I won  (also P13, P14, D8)
where: after match 1, first page, pictures 067, 068, 069
did: rested the pointer on both
expected: a word saying what it is; I guess it marks a win with that deck
saw: nothing comes up on either
**looked up:** h-clankers mends it for all games (the mark of a win says what it is)
**looked up:** P13: the same
**looked up:** P14: the same
**looked up:** D8: the same

### W13 CANNOT TELL: a green shield with an arrow comes up on my Flagship while I hold Emergency Blow over another boat
where: match 2, round 5, picture 098
did: held Emergency Blow over Triton
expected: only signs of what the card will do to Triton
saw: Triton itself shows no change (its number stays hollow, no "▸"), and my Flagship gets the shield that elsewhere marks a boat which can guard

### W14 CANNOT TELL: Triton's second shot did nothing to their Flagship, though the card promises 2 damage to every other boat at that depth
where: match 2, round 5, picture 099
did: fired Triton at their Flagship (11 hull) at the Surface; a Hunter-Killer guarded and sank
expected: 2 damage to the Flagship: "When you fire it, every other boat at the target's depth takes 2 damage", and the boat that was hit was the Hunter-Killer
saw: the second Hunter-Killer lost 2 (3 to 1), the Flagship stayed at 11. It may count as the target still; nothing says so

### W15 CANNOT TELL: the hull my Flagship gains by diving is written in the same red as hull that is lost
where: match 2, round 7, picture 114
did: held my Flagship over Periscope
expected: a gain in another colour than a loss; until then red after the arrow had always been damage
saw: "14 ▸ 16" with the 16 in red, and at the same moment "1 ▸ 0" in red on their Flagship. I had to read the numbers to see that mine went up
added to 11: after match 2 (won on Regular) two of these signs stand under "Again on Regular", one large and one small (picture 115), with no word. Large for a win on Hard and small for one on Regular is my guess.
cleared up 11: on the end screen of match 2 the pointer on the signs brings "The newest at the end: won on Hard, won on Regular" (picture 116). On the first page nothing comes up on them.


## UNFINISHED


## Mended, or meant so

### ~~D1 CANNOT TELL: The word "guard" stands on the enemy Flagship's plate and nothing on the page says what guarding is.~~
where: match 1, turn 1, picture 007
did: rested the pointer on the enemy Flagship Umbra
expected: the plate to explain the words it uses, as it explains "Silent" and "Pack"
saw: "SILENT: FOR 1 SONAR IT STAYS DARK AS IT FIRES: NOBODY CAN GUARD BEFORE IT HAS BEEN FOUND." No plate so far says who guards, how, or when.
later (picture 024): the plate of a boat without a torpedo says "IT HAS NO TORPEDO, SO IT CANNOT GUARD": so guarding needs a loaded torpedo. What it does is still not said.
**looked up:** mended in fdf71d1009 and b40675c394: every plate that speaks of guarding says what it is

### ~~D2 WRONG: My second boat lies across the bow of the Flagship and the hull of the Echo Repeater.~~
where: match 1, turn 1, picture 021
did: pulled Wolf Cub into the free water right of the Echo Repeater, about 850,410
expected: it to lie where I let go of it, or at least in free water; there was a wide empty stretch there
saw: it lies squeezed between the Flagship and the Echo Repeater, tilted, its tail over the Repeater's hull and the Flagship's torpedo running into its bow
**looked up:** mended in b40675c394

### ~~D3 UNFINISHED: The Night Hunter's picture ends in a straight upright edge at the stern, as if its photograph had been cut there.~~
where: match 1, turn 3, picture 035
did: looked at the dark boat far right with 2 sonar and found it
expected: a whole boat like the Flagships and my own
saw: a blurred, half transparent hull that stops at a straight vertical line near the right edge of the page (about 1474,400)
(to point 1, later, picture 041: while aiming the page now says "A BOAT WITH A SHIELD CAN TAKE THE HIT AND FIRE BACK. ONE THAT HAS FIRED CANNOT. DASHED: WHAT MAY BE LEFT." That is guarding. It did not stand there when I aimed the two shots before, picture 038-1, where the same shields with "?" were shown; I lost the Wolf Cub to such a guard in the second one.)
**looked up:** mended in b40675c394: her stern is whole

### ~~D4 CANNOT TELL: Their Diesel Whisper says "WHEN IT IS FOUND, THEY DRAW 2 CARDS" and also "YOU HAVE FOUND IT", but they drew nothing.~~
where: match 1, turn 4, pictures 053 and 055
did: fired at their Flagship; Diesel Whisper, a dark contact, guarded and came to light by it
expected: their hand to go up by two, because its plate says both sentences together
saw: their hand stayed at 2 and their deck at 22; "What happened" lists the guard and the damage and no card drawn. Perhaps showing itself is not "being found", but the plate uses the same word for both.
**looked up:** mended in b40675c394: the plate no longer says "found" of a boat that showed itself; the wiki has the question

### ~~D5 WRONG: A line reads "You Your Ace guards".~~
where: match 1, turn 5 (their half), pictures 071-3 and 072
did: guarded one shot by hand; the next shot went at my Ace
expected: a sentence, like the others in the line at the top
saw: "You Your Ace guards: it takes 5 damage (3 → 0, sinks) and fires back for 4 damage (3 → 0, sinks)", at the top of the page, and the same with "YOU YOUR ACE GUARDS" in "What happened". The other lines say "sinks and fires back for 3, which sinks it".
**looked up:** mended in 72dc7c0826: "Nothing saves your Ace: it fires back for 4, which sinks Snorkel Boat"

### ~~D6 CANNOT TELL: For the first shot I was asked whether to guard, for the second I was not: my Ace fired back by itself.~~
where: match 1, turn 5 (their half), pictures 069 to 071-4
did: pulled Old Campaigner in front of the first shot at my Ace and let go
expected: to be asked again when the next shot came at the same Ace; the button "LET IT HIT" had been there a moment before
saw: Snorkel Boat fired at the Ace, the Ace guarded without a question and went down with it. Nothing said why this time there was no choice.
**looked up:** mended in 72dc7c0826: the same line says why nobody was asked

### ~~D7 CANNOT TELL: "What happened" calls two of the same card by different names, and I cannot match them to the boats on the water.~~
where: match 1, turns 4 and 6, pictures 055 and 076
did: read "What happened"
expected: if two boats need telling apart, the same mark on the boat itself
saw: "YOU FIRE ECHO REPEATER 4 AT THEIR FLAGSHIP", then "YOU FIRE ECHO REPEATER AT THEIR DIESEL WHISPER"; later "YOU LAUNCH WOLF CUB (COPY 2) AT DEEP", then "YOU LAUNCH WOLF CUB AT DEEP". 4 is also that boat's hull, so I first read it as a number of the boat's strength.
**looked up:** mended in 72dc7c0826: two of the same card have the same name there, as on the water; a contact keeps the number that stands on it

### ~~W1 WRONG: on the wiki's Hints page the example cards lie on one another and hide each other's words and prices~~
where: before match 1, wiki, Hints, picture 007
did: pressed "Hints" in the wiki
expected: to be able to read the cards a hint names, since they are shown with their full text
saw: "When launched, find a d", "This turn nobody can gua", "At the end of your turn, 1 damage to the enemy Fla" are cut off by the next card, and so are the prices of Sea Scout, Saturation Strike and Black Sea Doctrine
**looked up:** mended in c21b7884bc (h-draft, all games)

### ~~W2 UNFINISHED: on the wiki's Words page three of the first eight words have an empty place where the others have a sign~~
where: before match 1, wiki, Words, picture 006
did: pressed "Words"
expected: a sign beside each word, as beside Torpedoes, Sonar, Dark, The light, Power
saw: Look, Find and Load are set in as if a sign stood there, and nothing stands there
**looked up:** mended in c21b7884bc (h-draft, all games)

### ~~W3 UNFINISHED: some card names in the wiki's texts can be pressed and others in the same sentence cannot~~
where: before match 1, wiki, Rising and diving, The water and the light, Winning, pictures 014, 015, 018
did: read the lists of cards
expected: every card named there underlined like the others, to look it up
saw: Bathyscaphe, Triton, Nightfall and Implosion stand there without the dotted line; their neighbours have it
**looked up:** mended in b40675c394

### ~~W4 CANNOT TELL: the wiki says a boat that fires is seen, and also that I can look at one that has just fired at me from the dark~~
where: before match 1, wiki, Dark and seen and Firing, pictures 009 and 013
did: read both pages
expected: one of the two: if firing shows it, there is nothing left to look for
saw: "A boat that fires is seen." and "Can I look on their turn? Only at a boat that has just fired at you from the dark."
cleared up: the Silent Hunter deck's page says "Some boats fire and stay dark, and you must look before you can guard" (picture 020)
**looked up:** mended in b40675c394: the wiki says beside "is seen" what a Silent boat does

### ~~W5 CANNOT TELL: the hint says boats with Pack, like Wolf Cub, should fire last, but the Wolf Cub card does not say Pack~~  (also W9)
where: before match 1, wiki, Hints and the Wolfpack deck, pictures 007, 019, 022
did: looked for the boats that have Pack
expected: the word on the cards that have it ("Boats with Pack, like Wolf Cub, come last")
saw: Wolf Cub reads only "Boat · Surface to Deep, Power 1 Hull 2"; no boat in the deck list carries the word; only Wolfpack Doctrine says "on top of Pack"
**looked up:** mended in b40675c394, also for Finance: a card's page in the wiki begins with the keywords on its face
**looked up:** W9: the same

### ~~W7 WRONG: the number of cards left in my deck is half covered by my hand~~
where: match 1, round 1, my first turn, picture 028
did: nothing, the turn began with six cards in hand
expected: "24" beside the deck sign at the lower left, as "25" stood there before
saw: only the "2"; the first card, Coastal Raider, lies over the rest; the "0" of the sign below touches the card too
cleared up 5: in the match, with the pointer on Wolf Cub in my hand, its plate reads "Pack: +1 power for each shot its side has already fired this turn." (picture 030). The wiki leaves that line out.
**looked up:** mended in b40675c394

### ~~W8 CANNOT TELL: a dark tab with "?" stands over the other side's number of hand cards while the pointer rests on an enemy shape~~  (also P5)
where: match 1, round 1, picture 031
did: rested the pointer on "Contact 2"
expected: only its plate and what the look would cost (the red "1" beside my Sonar)
saw: a "?" at the upper right that covers half of the "2" for their hand; I do not know what may happen to their hand
added to 8: the wiki has two boats that let their owner draw cards when found (Rubber Decoy, Diesel Whisper); the "?" may stand for that. It still covers the number (picture 041).
**looked up:** mended in b40675c394: no "?" over their hand for a look
**looked up:** P5: the same

### ~~W10 CANNOT TELL: two large words, "MID" and "DEEP", stand over my boats while their Flagship breaks apart~~
where: match 1, round 4, the last shot, picture 064-2
did: fired the shot that won
expected: the Flagship sinking and then who won
saw: "MID" and "DEEP" in large letters at the left, over my Echo Repeater and my Flagship, with nothing that says what they count or mean
**looked up:** mended in b40675c394: each depth says its name beside the wreck as it sinks past, one at a time

### ~~W12 WRONG: Emergency Blow says "One of your boats", but it will not take my Flagship~~  (also D9)
where: match 2, round 3, picture 085 (it was grey in rounds 1 and 2 as well)
did: rested the pointer on the grey card; my Flagship lay at Crush, I had 5 Torpedoes and it costs 1
expected: to be able to raise my Flagship: the card says "One of your boats rises to the Surface and loads", and the wiki says the Flagship "is a boat like the others"
saw: in red "You have no other boat that could rise or load"

added to 9: Hunter-Killer also has a line the wiki's card leaves out: "Homing: its torpedo loses nothing to distance." (match 2, picture 087; wiki, picture 073)
**looked up:** mended in 72dc7c0826: the card says "not the Flagship", and so does the reason in red
**looked up:** D9: the same

### ~~P2 CANNOT TELL: the post at the left edge (a sun with 3, one light flag, two light flags, three red flags, four blue flags) has no word on it~~
where: match 1, round 1, picture 006
did: looked at the page when my first turn began
expected: a word or a number telling what the sun and the flags count
saw: only the sun with "3" and the coloured flags

added to 2: picture 007, holding the sun says "Everything down to the surface lies in the light: both sides see it. The light goes one depth down in 3 rounds." The flags are still without a word.

added to 2: picture 009, holding the flags says "Two depths below the surface. A shot loses 1 power for each depth on its way." So the flags are depths. Cleared up.
**looked up:** cleared up by the player: a finger on the flags names the depth

### ~~P3 WRONG: resting the finger on a second card while the plate of the first is open did nothing~~
where: match 1, round 1, picture 011
did: held Old Campaigner (picture 010), then held The Ace at 820,740, which stood free beside the plate
expected: the plate of The Ace, because holding a card with the plate of the flags open had shown that card's plate at once
saw: the plate of "Old Campaigner" stayed. After closing it with the cross, the same hold showed "The Ace" (picture 013). Holding the last card, Echo Repeater, had worked with a plate open (picture 012)
**looked up:** mended in fdf71d1009, in every game

### ~~P4 WRONG: names of cards in the hand are cut off~~
where: match 1, round 1, picture 006
did: looked at my hand of six
expected: to read each name
saw: "OLD CAMPA", "SATURATIO / STRIKE"; the next card lies over the rest of the name
**looked up:** mended in b40675c394: a covered card's name keeps to what is free of it

### ~~P6 CANNOT TELL: finding a boat for "1" sonar took all 3 of my sonar, and the boat sank by itself~~
where: match 1, round 1, picture 022 and 023
did: pressed the dish with "1 ?" on the enemy shadow
expected: 2 sonar left and an enemy boat I can see and fire at, since the dish said 1
saw: sonar 0, the shadow broke up and sank, the other side's hand went from 2 to 3; no word on the page about why

added to 6: picture 024, "What happened" says only "You look at contact 1 at Periscope (1 sonar)". Nothing about the other 2 sonar, the sunk boat or the card drawn.

added to 6: picture 026, the other side's wrecks hold a "Rubber Decoy": "When it is found, it is gone: you lose 2 sonar and they draw a card." Cleared up, but only by opening the wrecks and holding the card. The "?" of point 5 was probably about this card.

added to 5: pictures 030 and 033 to 037, holding my sonar dish says how to look, and the book at the top has a "How to play". Cleared up, except for the "?".
**looked up:** mended in b40675c394: a boat that does something as it is found has its card held up, with its name and words

### ~~P7 WRONG: the arrow for diving and its price lie under the boat's own numbers once pressed~~
where: match 1, round 2, picture 038
did: pressed my Flagship, then the arrow down with sonar 1 beside it
expected: the arrow and its price to stay readable, since a second press on it seems to be wanted
saw: the shield 23 and the red 2 lie over the arrow, and the crossed-out eye lies over the price
**looked up:** mended in b40675c394

### ~~P8 WRONG: the numbers on the small card at the top right run out of their frame~~
where: match 1, round 3, picture 041
did: looked at the board after the other side had played Black Sea Doctrine
expected: a readable count inside its frame
saw: "4—" on one line and "5" below it, half under the card in pale red over the dashed frame. Holding it explained it: "4 to 5 damage to your Flagship" (picture 043)
**looked up:** mended in b40675c394

### ~~P9 CANNOT TELL: the history does not say where 4 damage came from~~
where: match 1, round 3, pictures 041 and 042
did: opened "What happened" because my Flagship had gone from 23 to 19
expected: a line like the earlier "Flagship Fenris takes 2 damage"
saw: "Silent Hunter plays Black Sea Doctrine", "launches a boat at Deep for 1 torpedo", "ends the turn"; the 4 damage are not named. Cleared up by holding the small card at the top right (picture 043)

added to 9: picture 052, the history now has "Black Sea Doctrine strikes / Flagship Fenris takes 4 damage" under "ends the turn". On picture 042 those lines were missing or out of sight below; I had not rolled the list.
**looked up:** it stood there, out of sight under the last line; mended in fdf71d1009, in every game

### ~~P10 WRONG: the arrow up on Old Campaigner does nothing~~
where: match 1, round 3, pictures 047 to 052
did: chose Old Campaigner at Deep, the arrow up appeared with the word MID at the left, pressed the arrow at 918,420; did it twice (pictures 048 and 050)
expected: it rises to Mid, as my Flagship and The Ace had done a moment before by the same two presses
saw: it lies at Deep as before, the choice is gone, no word why; "What happened" lists only "You raise Flagship to Mid" and "You raise Ace to Mid"

added to 10: picture 054, pulling the boat up with the finger worked at once. Where it had lain, The Ace lay close above it, at the place of the arrow.
**looked up:** mended in b40675c394: the arrow stood on the boat itself, and the boat took the tap

### ~~P11 WRONG: a fourth boat at one depth lies behind the others; only its numbers can be seen~~
where: match 1, round 3, picture 061
did: launched Wolf Admiral at Mid beside my Flagship, The Ace and Old Campaigner
expected: to see the boat I had paid 4 for and be able to take hold of it
saw: 4, 6 and the crossed-out eye stand alone under The Ace; the boat itself is covered by my Flagship and The Ace

added to 1: picture 062-6, my own moves are cut off there too: "You fire Old Campaigner at their Fl…"
**looked up:** mended in b40675c394: at one depth the smaller boats lie in front

### ~~P12 UNFINISHED: the lines under "Other decks" and "Look back" stand far below their words~~
where: match 1, after the end, picture 062
did: looked at the page after winning
expected: a line right under the words, as under links elsewhere
saw: two pale bars at the very bottom edge, about a line's height under the words
**looked up:** mended in b40675c394

### ~~P15 WRONG: an enemy boat at the surface lies under the other side's counters~~
where: match 2, round 2, picture 083
did: looked at the board after the other side had launched Hunter-Killer at the surface
expected: to see the boat and the other side's sonar and torpedo counts apart
saw: the superstructure of the Hunter-Killer runs through the sonar 2 and the torpedo 1 at the top right
**looked up:** mended in 72dc7c0826: on a phone their numbers stand on a ground of their own, in front of the ships


## After each fight

### D

# Fights

## Match 1: Regular, my Wolfpack against Silent Hunter: lost in round 6

- What it asked of me: with 2 sonar a turn to choose between looking at one of theirs and diving one of mine; to order the shots so that the ones with Pack came last; to judge which of their dark boats would step into the way.
- How I stood: 25 to 25 at the start; 25 to 23 after my first turn; 19 to 18 at the end of my turn 4; 8 to 18 as my turn 6 began; 0 to 18 at the end. The lowest before the end was 3.
- From when I knew: at the start of my turn 6, with 8 hull, no boat on the water and 1 or 2 damage a dark boat to come each turn. What did it: Black Sea Doctrine, played on their turn 3. It took 5, 5, 2 and 3 from my Flagship, 15 of the 25, and nothing I held could remove it.
- The card I did not want by then: Long Hunter. It costs 5, I get 3 a turn, and I was spending those 3 each turn on a boat that could guard. It lay in my hand from the first turn to the last.
- Turns with nothing to decide: none. Turn 1 came closest, since only two of the five cards could be paid for together with a look at the Flagship.
- My best turn: turn 5. Ace and Flagship rose to Mid for nothing, 1 sonar found the Jammer Boat, the Flagship fired for 2 and took 2 back, the Ace sank it and was loaded again. It needed the Ace launched the turn before and still dark.
- Their best turn: turn 6. Stalker dived to Deep for 1 sonar, 2 sonar found my Flagship, 1 more let Stalker fire unseen for 5, so that neither of my two loaded Wolf Cubs could guard; a third dark boat went into the water and the Doctrine did the last 3. It needed exactly their 4 sonar, the light at Periscope, and the Doctrine on the table.

### W

## Match 1
- Strength: Hard. My deck: Wolfpack. The other side: Silent Hunter. They began.
- Won, in round 4, in my fourth turn. "The Flagship was sunk by Wolf Admiral".
- What it asked of me: to keep my small boats dark at Deep, to hold back Torpedoes and Sonar for one turn, and to add up beforehand what that turn would do.
- How I stood: 25 hull as it began, 25 at my lowest, 25 at the end. I lost an Echo Repeater and a Coastal Raider. Theirs went from 25 to nothing in one turn.
- I knew how it would end from the middle of round 4 on, when my own Flagship's shot hit for 3 and not for 2 (it has Pack): with Saturation Strike played and Wolf Admiral in hand the rest could be added up. In round 3 I had already planned for this turn.
- The card I did not want by then: Sea Scout. I had Sonar enough to look, and 4 Torpedoes were just Wolf Admiral.
- Turns with nothing to decide: none; round 2 came closest (one boat launched, the rest saved).
- My best turn, round 4: Periscope Sweep on their Flagship, Saturation Strike, three boats up to Mid, four shots (2, 3, 1, 4), Wolf Admiral, three more (2, 7, and the last for 8 on the 6 that were left). It had to have: Saturation Strike and Wolf Admiral in hand, 4 Torpedoes saved, my Flagship, Echo Repeater, Wolf Cub and one Raider alive, and their Flagship at Mid where they had raised it in round 2 to 3.
- Their best turn, round 4: Whisper Below made the two boats I had paid 4 Sonar to find dark again, and Snorkel Boat then sank a Coastal Raider from the dark. It had to have both boats seen, and 2 Sonar.

## Match 2
- Strength: Regular. My deck: Deep Strike. The other side: Carrier. I began.
- Won, in round 7, in my seventh turn. "The Flagship was sunk by Crush-Depth Doctrine".
- What it asked of me: to count which of their boats was still loaded and could guard, to choose between diving (1 damage, 2 hull back, hidden) and rising to fire, and to have Torpedoes ready for the dear boats.
- How I stood: 25 hull as it began, 14 at my lowest (round 7), 16 at the end. I lost Salvage Diver and Triton. Theirs: 25, 22 after round 1, 17 after round 2, 10 after round 5, 8 after round 6.
- I knew how it would end from the middle of round 7 on, when Light Carrier fired back at my Flagship and so had no torpedo left to guard with: 3 and 4 from Shadow Vector and 1 for a dive made the 8 that were left. From the end of round 5, when both Hunter-Killers were sunk, I thought I would win.
- The card I did not want by then: the second Triton. It cost 6 and I never had more than 6 Torpedoes; it lay in my hand from the first turn to the last. The two Pressure Hull Veterans were never launched either, something else was always more pressing.
- Turns with nothing to decide: none quite; in round 1 only Crush-Depth Doctrine or Pressure Hull Veteran could be paid for.
- My best turn, round 5: Triton fired at their Flagship (17 to 11) and took 2 off each Hunter-Killer, Emergency Blow loaded it again, its second shot sank the Hunter-Killer that guarded and left the other at 1, my Flagship sank that one, and Triton dived for 1 more. It had to have: Triton left alone for a turn, Emergency Blow in hand, all of them at the Surface.
- Their best turn, round 5: Escort Frigate launched and sunk again at once by Ditching Run for 4 damage, which sank Triton. It had to have both cards, 3 Torpedoes, and Triton down to 2 hull and in the light.

### P

## Match 1: Regular, Wolfpack (mine) against Silent Hunter: won in round 3 (my third turn)
- What it asked: find out what sonar and torpedoes pay for; whether to spend sonar on looking or on diving; when to show my boats; in which order to fire.
- How I stood: began 25 to 25. Lowest 19 (2 from a shot of their Flagship in round 2, 4 from Black Sea Doctrine in round 3). At the end 19 to 0.
- From when I knew: from my second turn, when I had read Wolf Admiral ("When launched, load all your other boats") and counted that Old Campaigner would give back the torpedo it lacked. Sure of it in round 3 after the look, when nothing but their Flagship lay at Mid.
- Card I did not want: Saturation Strike, two of them in my first hand. When all my boats lay at the depth of their Flagship, no other boat lay in the way, so there was nothing it would have stopped.
- Turns with nothing to decide: none; in the first turn little, after a Rubber Decoy had taken all my sonar.
- Best turn, mine: round 3. Raised my Flagship, The Ace and Old Campaigner to Mid, looked at their Flagship for 2 sonar, fired Old Campaigner 3, The Ace 5, Flagship 4, launched Wolf Admiral for 4, which loaded the three again, then The Ace 5, Flagship 6, Old Campaigner. 25 hull in one turn. It needed: three boats kept dark at Deep the turn before, 3 sonar, 3 torpedoes and the one from Old Campaigner, Wolf Admiral in hand, their Flagship alone at its depth.
- Best turn, theirs: round 3. Black Sea Doctrine with four dark boats, 4 damage at the end of the turn without a shot. It needed four boats I had not found.

