# clankers: what new players ran into, the worst first

Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.

- D = clankers-desk: knows card games, at a desk, Regular and then Hard
- W = clankers-wiki: reads the wiki first and plays to win, Hard and then Regular
- P = clankers-phone: on a phone held sideways, Regular and then Hard
- E = clankers2-desk: knows card games, at a desk, Regular and then Hard
- X = clankers2-wiki: reads the wiki first and plays to win, Hard and then Regular
- Q = clankers2-phone: on a phone held sideways, Regular and then Hard

## WRONG


## CANNOT TELL


## UNFINISHED


## Mended, or meant so

### ~~D1 WRONG: before the first turn the coin promised 3 compute for the next turn, and I got 2~~  (also W5)
where: match 1, before the first turn and turn 1, pictures 011 and 013
did: pointed at the coin while choosing what to put back, then pressed "Put back 2"
expected: 3 compute on my first turn, because the coin's words were "0 compute left, 3 next turn." and under it stood "next turn 3"
saw: turn 1 began with 2 on the coin, and again "next turn 3" under it
**looked up:** mended in d008a8794b: whoever begins was promised 3 and got 2; with a test
**looked up:** W5: the same

### ~~D2 CANNOT TELL: one part in the hand stays raised above the others though I neither marked nor point at it~~
where: match 1, before the first turn and turn 1, pictures 011, 012, 013
did: pointed at Anvil Drone once, then moved the pointer away, marked two other parts and began the turn
expected: that it sinks back into the row like the other parts I had pointed at
saw: it stood higher and bigger than the rest through three pictures, as if it were chosen
**looked up:** mended for all games in 86a7704ec5: a card of the hand goes down when the mouse leaves the cards

### ~~D3 CANNOT TELL: the hanging sign in the middle shows "[o_o]" and I do not know what it says to me~~  (also P5, W6)
where: match 1, turn 1, picture 013
did: began the turn
expected: words like those that hung there before ("Build robots, and bring their workshop to 0")
saw: a small red sign with only "[o_o]"

(to 2: it sank back once I had pointed at another part, picture 014.)

(to 3: pointing at the sign shows the words "Your turn", picture 016.)
**looked up:** mended in 86a7704ec5: the sign is drawn up when it has nothing to say
**looked up:** P5: the same
**looked up:** W6: the same

### ~~D4 WRONG: the little signs beside the rules text are cut off at the top on the red board that tells what the other side played~~  (also P10)
where: match 1, turn 1 to 2, pictures 019-1, 019-3 and 019
did: ended my turn and watched
expected: the small sign whole, as it stands on the part itself (a house over a "+1")
saw: beside "When a robot it rides on gets through to the workshop, they have 1 more compute next turn." the house is cut through its upper half
**looked up:** mended in 86a7704ec5: the disc on the sign of an order is whole
**looked up:** P10: the same

### ~~D5 CANNOT TELL: a new Tinkerling stood on the other side after my attack and nothing says where it came from~~  (also W8)
where: match 1, turn 4, pictures 039, 040 and 043
did: attacked with my robot; their Quickforge Drudge stood in the way and broke; then I opened "What happened"
expected: one robot fewer on their side, and if one is built, a line for it in "What happened"
saw: the Drudge gone and a fresh 1/1 Tinkerling on the floor, in my turn. The list says only "Carbon-Steel Drudge hits Quickforge Drudge for 15, and takes 2; Quickforge Drudge breaks; 20 goes on into their workshop"

(to 5: pointing at the head of their workshop, picture 044: "MIRTHBOT-1 / AI / A Tinkerling climbs out of each robot of theirs that breaks, unless it was one itself." The list in "What happened" still does not name it.)
**looked up:** mended in 86a7704ec5, with a test: the fight says that a Tinkerling climbs out, and it gets up where the broken one fell
**looked up:** W8: the same

### ~~D6 CANNOT TELL: after the first match a yellow cogwheel stands in a white box at the upper right, and a small one on the Forge picture; pointing and pressing do nothing~~  (also W11)
where: between match 1 and 2, first page, pictures 056, 058 and 059
did: pointed at the box with the cogwheel, then pressed it
expected: settings, because a cogwheel in a white box looks like the button "Wiki"; or at least a word saying what it is
saw: nothing opened and no words came. It was not there before match 1, so it may be a mark for the win with Forge

(to 1: in match 2 the coin said "next turn 2" before the first turn, picture 062, and 2 came, picture 070. In match 1 it had said 3, picture 011.)

(to 2: the same again in match 2, turn 1, picture 070: Heuristic Lance, the last part I had pointed at before the turn, stands raised out of the row though the pointer is on the button.)
**looked up:** mended for all games in 86a7704ec5: the mark of a win says what it is as soon as a mouse is on it; here the hall lay over it and no mouse got there
**looked up:** W11: the same

### ~~D7 CANNOT TELL: a little trolley with two wheels stands between the numbers under my robot and no word says what it means~~
where: match 2, turn 1 and 2, pictures 071, 075, 076 and 079
did: built Heuristic Sentry, pointed at the trolley, and pointed at the robot again a turn later
expected: that it means "cannot attack yet", because pointing at it in turn 1 said "Built this turn", and that it would be gone in turn 2
saw: in turn 2 the words "Built this turn" are gone and the trolley is still there. The Embankment opposite has none
**looked up:** mended in 86a7704ec5: a robot painted without feet stands on a cart; its wheels stand outside the numbers now

### ~~D8 WRONG: Reroute Power on a robot that had attacked made it ready, but it was not allowed to attack again~~  (also P22)
where: match 2, turn 2, pictures 067, 085, 086-3 and 086
did: attacked with Heuristic Sentry, then ran Reroute Power on it (the card shone as playable after the attack), then pulled it over the line again
expected: a second attack with 8 power, because the card says "A robot of yours is ready, has +2 power, and may attack this turn."
saw: the robot in full colour with a red 8, and over it a black sign "You have attacked this turn". The card says nothing of only one attack in a turn

(to 8: "Undo" went back past the attack. The second time I ran Reroute Power first and attacked afterwards.)
**looked up:** the rule is one attack a turn; its card says so since 228f589e8a: met twice
**looked up:** P22: the same

### ~~D9 WRONG: the Heuristic Lance had "+1 power for good" three times and lost all of it when it came off~~
where: match 2, turn 2 to 3, pictures 069, 093, 095 and 097
did: ran three programs with the lance welded on (3 became 6), then Mortar Lieutenant hit the robot
expected: the lance to lie on the floor with 6, because it says "+1 power for good each time you run a program."
saw: it lies in the middle with a red 3 and its text says the same "for good"
**looked up:** mended in 86a7704ec5: a part in the yard says that it is as good as new and what it had gained is gone

### ~~D10 CANNOT TELL: a weapon that came off lies on the yellow line with a coin "1" on it, and pointing at it does not say whose it is or what the 1 is~~
where: match 2, turn 3, picture 095
did: pointed at the Heuristic Lance on the floor
expected: a word that it can be picked up, by whom, and for how much
saw: only its name, "Weapon" and its rule. I guess that I may weld it on again for 1

(to 10: it could be pulled onto my robot, and the coin went from 4 to 3, picture 100. Whether the other side could have taken it I still do not know.)
**looked up:** mended in 86a7704ec5: a part in the yard says who may take it and for how much

### ~~D11 WRONG: the second robot of each side stands over the workshop's base and behind its number~~
where: match 2, turn 3, pictures 094 and 105
did: built Subroutine Core as my second robot; the other side had built Mortar Lieutenant
expected: each robot free on the floor, as there is much empty floor in front of them
saw: Mortar Lieutenant covers the right half of the olive base and its barrel stands beside the 31; Subroutine Core's back lies under my 39
**looked up:** mended in 86a7704ec5: the second robot stands free beside the first, clear of the workshop

### ~~D12 WRONG: Endurance Frame did not get cheaper for a program run through Loop Engine, though my other parts counted it~~
where: match 2, turn 4, pictures 107, 111, 116 and 118
did: with Loop Engine ran Diagnostic Sweep again (my fourth program of the match) with Endurance Frame in the hand at 6
expected: 5, because it says "Costs 1 less for each program you have run this match." and Loop Engine says "run a program again that you ran before in this match"
saw: still 6. The same run did give Heuristic Lance its +1 and Subroutine Core its +2

(to 10: the other side took my Heuristic Lance from the floor and welded it on its Mortar Lieutenant 2, picture 119. So whoever comes first may take it; no word had told me.)

(to 8: "How to play" says "Once a turn, before or after building, you may attack with any number of ready robots." The card itself still says "may attack this turn" and shone as playable on the spent robot.)

(to 10: "How to play" says it: a part with no body left falls into the yard, where either side can weld it on in its own turn for 1 compute.)
**looked up:** the price is meant so (what Loop Engine runs again does not count); the card says it since 86a7704ec5

### ~~D13 CANNOT TELL: Recursive Sentinel ran Reroute Power twice, but it counted as one program for the price of the next and for the lance~~
where: match 2, turn 8, pictures 167 and 169
did: with Sentinel ("The first program you run each turn runs twice."), Decoder Spike and Heuristic Lance built, ran Reroute Power for my last 1 compute
expected: Scrap Salvo (2) to cost 0 after two runs, because my AI says "Each program costs 1 less for every program you ran before it this turn.", and the lance to go from 3 to 5
saw: power went up by 2 and 2, so it did run twice, but the lance has 4 and Scrap Salvo costs 1. Nothing on the cards tells whether the second run counts
**looked up:** mended in 9836193890: its card says that what it does twice counts as one program

### ~~D15 CANNOT TELL: the list and the top line number the robots ("Mortar Lieutenant 1", "2", "3"), but the robots on the floor carry no number~~
where: match 2, turn 5 to 8, pictures 119-2, 133, 157 and 177
did: read "What happened" to learn which of the three mortars had hit what
expected: the same number at the robot on the floor, or that the line shows me which one it means
saw: three alike robots without numbers; I had to work it out from their power (5, 6, 7)
**looked up:** mended in 9836193890: point at a line of What happened, or press it, and the robot it is about has a yellow ring on the floor

### ~~W1 WRONG: on the wiki's Hints page the cards lie on one another, so their words and costs are cut off~~
where: wiki, before match 1, picture 007
did: pressed Hints on the left
expected: to be able to read the cards that each hint names, since they are shown with their full text
saw: the second card covers the right of the first, and the third the right of the second: "When you weld a part on it", "Its robot has two more mo", "A robot of yours is ready,"; the cost of the first and the second card is hidden
**looked up:** mended for all games by h-draft in c21b7884bc (wiki/dress.css)

### ~~W2 UNFINISHED: the wiki's page on the deck Forge says the same paragraph twice~~
where: wiki, Decks, Forge, picture 013
did: pressed the deck Forge
expected: that "What helps against Forge?" says more than the paragraph at the top
saw: "Most of their power sits on one robot. After it has attacked it usually cannot block, so attack then, or stop it with Diagnostic Sweep or Containment Recall. When your workshop is low, expect Big Swing, which you cannot block." stands there word for word two times
**looked up:** mended for all games by h-scp in 0b54aec756

### ~~W3 WRONG: the green button on a card in the wiki's deck is half covered by the card's own number~~  (also W4, D14)
where: wiki, Decks, Forge and Mirth, pictures 014 and 015
did: rolled the page down; the pointer came to rest on a card
expected: a button whose words I can read
saw: "+ Hold" with "×2" lying over its end
**looked up:** mended for all games by h-scp in 0b54aec756
**looked up:** W4: h-scp, the same button
**looked up:** D14: the same button

### ~~W7 WRONG: the card I took up lies over the next one, and the row of cards slides out of the picture at the bottom~~
where: match 1, turn 1, picture 026
did: pressed the leftmost card (Carbon-Steel Drudge)
expected: to go on seeing the other cards whole
saw: the lifted robot covers the Forge-Cannon and its cost of 4; the numbers of all other cards are cut off by the lower edge; at the far left a round thing is cut in half by the edge of the picture
**looked up:** mended in 86a7704ec5: a card taken up by a click hangs over the bench and covers no other

### ~~W9 WRONG: on the welded robot in the fight the signs of the parts lie on one another~~
where: match 1, turn 4, picture 042-1
did: attacked with the Smelter Frame that carries three parts
expected: to read each part's power and body
saw: the Joybuzzer's drone sign lies over the power number of the Anvil Drone above it

(to 8: cleared up at the same moment, pictures 045 and 046: the pointer on their workshop shows "MIRTHBOT-1. A Tinkerling climbs out of each robot of theirs that breaks, unless it was one itself." I had taken the workshops for pictures only; nothing on the table shows that they carry a rule. The history, picture 044, says only "Affection-Bot breaks".)
**looked up:** mended in 86a7704ec5: the sign of a drone keeps off the number above it

### ~~W10 CANNOT TELL: what the grey "?" in the broken ring over my own workshop means~~
where: match 1, turn 5, picture 055
did: pressed "Send all"
expected: a number as before ("≤36"), or an entry for "?" among the signs in the wiki, under "Over a workshop: when the number in the ring comes true"
saw: "?" with a small sign over it that in the wiki stands for "It can attack in the turn it is built"; the list in the wiki has no "?"
**looked up:** mended in 86a7704ec5: the question mark is drawn in the wiki, with what it means

### ~~W12 CANNOT TELL: whether the card "Bulwark Frame" belongs to the deck Bulwark~~  (also E1, X2, Q11)
where: wiki, Decks, Ethos and Bulwark, pictures 064, 067 and 068
did: read the two decks one after the other
expected: a card called Bulwark Frame in the deck called Bulwark
saw: it stands three times in Ethos, and is not in what I saw of the deck Bulwark, where a "Bastion Frame" stands

(to 5: in match 2 the dial again said "next turn 3" before the first turn, the other side began, and I did get 3, pictures 069 and 071. So the number is right for whoever goes second, and in match 1, where I went first, it was not.)
**looked up:** open: a name. Bulwark Frame is a card of Ethos; a new name touches its picture, the matches that are kept and the bots
**looked up:** mended in 79fd050db6: Ethos's card is called Maintenance Frame (it repairs itself); three of six had looked for it on Bulwark's side; matches that were kept go on
**looked up:** E1: the same name
**looked up:** X2: the same name
**looked up:** Q11: the same name

### ~~W14 CANNOT TELL: which part of a robot is the outermost, from its picture~~  (also P28)
where: match 2, their attack before turn 4, pictures 090 and 091
did: put my Sentry (1 power) in the way of their Vault Chassis, which carries the Logic Lance (body 1) at the top and the Riot Baton (body 2) under it
expected: the Lance to come off, since it sits at the top, furthest from the chassis
saw: the ring said 8 to 7 and nothing was shown as coming off, so I took the block back; that the Baton lies outside I could only guess from the order in which they had welded
**looked up:** mended in 13c0d633b7: the body of the part that is hit first has a yellow rim, and a foreseen hit shows at that part what is left of it
**looked up:** P28: the same: a yellow rim on the part that is hit first

### ~~W15 CANNOT TELL: whether the ring over my own workshop warns me when I send all, for this time it was not there~~
where: match 2, turn 5, picture 101 (compare turn 4, picture 095)
did: pressed "Send all" with four robots, my workshop at 20, nobody left at home
expected: a broken ring over my workshop as in turn 4 ("≤27") or a "?" as in match 1, since what their answer could cost me was larger than before
saw: no ring and no word over my workshop; their next attack did 23 and ended the match
**looked up:** mended in 2e06cc6c7c, a real one, with a test: while somebody can still block, an attack that would win shows what comes back over your own workshop (there it says "7 or less")

### ~~W16 CANNOT TELL: what "Vault Chassis did 18 damage to your workshop" counts~~
where: match 2, end, picture 104
did: ended turn 5 and lost
expected: the blow that ended it; the last attack was the Counterweight Walker with 16 and the Vault Chassis with 7
saw: "Vault Chassis did 18 damage to your workshop"; its power was 7. It fits only if its three attacks are added up (7, 7 and the last 4), which the line does not say

(to 11: half cleared up at the end of match 2, picture 105: the gears on the result say, with the pointer on them, "The newest at the end: Won on Hard, Lost on Regular". So a yellow gear is a win. On the first page the gear gives no such word when pointed at.)
(to 16: the history, picture 106, names the last attack: "Counterweight Walker hits your workshop for 16", "Vault Chassis hits your workshop for 7", and then again "You lost. Vault Chassis did 18 damage to your workshop".)

(to 11: on the first page after match 2, picture 107, a small rusty gear stands beside the yellow one at the upper right: the lost match. Still no word there.)
**looked up:** mended in 2e06cc6c7c: "did the most damage to your workshop, 18 in all"

### ~~W18 CANNOT TELL: why the two decks are described in other words than before the match~~
where: first page before and after match 2, pictures 063 and 107
did: pressed "Other decks" after the loss, with the same two decks chosen
expected: the same text as before
saw: before "Stay at home and block. As your turn ends, your ready robots repair themselves or fire at their workshop.", now "Stays at home and blocks. As its turn ends, its ready robots repair themselves or fire at the other workshop."; and with Ethos likewise "Run several programs in one turn" and now "Runs several programs in one turn"
**looked up:** the words were changed between the two looks: that is the mend of P18

### ~~P1 WRONG: the small line on the first hanging sign has its words run together~~
where: match 1, before the first turn, picture 004
did: pressed Regular
expected: a line I can read, as the large line above it can be read
saw: "Mark whatyou do notwant: you drawasmanynew", tiny letters, the gaps between the words nearly gone
**looked up:** mended in 86a7704ec5: the sign's letters are 13 px at least

### ~~P2 CANNOT TELL: the little signs on the parts (chevrons +2, a cog list, a dial +1, a 3 with lightning, a yellow tag -2) say nothing to me~~
where: match 1, before the first turn, picture 004
did: looked at my six cards, which I am to keep or mark
expected: names or a word on each, since I am asked to choose among them
saw: only pictures, numbers and small signs; no names

(added to 2: resting the finger on a card opens a plate with its name and a sentence, picture 005. Nothing on the page had said so.)
**looked up:** meant so: a sign and its number on the card, a held finger says its name and what it does

### ~~P3 UNFINISHED: the plate of the Foundryman comes without its big picture and numbers, and covers their workshop~~
where: match 1, before the first turn, picture 008
did: rested the finger on the third card
expected: the card drawn big above its plate with price, power and life, as with the other five (005, 006, 007, 009, 010)
saw: only a wide plate high on the page; the card itself is gone from the row and shown nowhere, so its price and numbers are not to be seen while I read
**looked up:** mended for all games in 86a7704ec5: on a phone held sideways a card stands beside its words

### ~~P4 CANNOT TELL: what the round 0 with "next turn 3" beside my cards is~~
where: match 1, before the first turn, picture 004
did: looked for what I pay with
expected: a word on it
saw: "0" and "next turn 3" (on the way it said "next turn 2"); a card's plate speaks of "compute", which may be this

(added to 3: the same with the Lugnut Cradle, picture 014. It seems to be so whenever the plate also explains a word below, "yard" or "mounts".)
**looked up:** meant so: a held finger on the dial says it, as the player found

### ~~P6 WRONG: on my robot the +1 sign lies over the topmost of the three mount dots~~  (also P12, W17)
where: match 1, turn 1, picture 017
did: built the Smelter Frame
expected: three free little six-sided dots, "Chassis · 3 mounts"
saw: two whole dots and a sliver of the third under the "+1" sign; I counted two

(added to 1: again on the way of match 1, turn 2, picture 018-1: "Theyattack".)
**looked up:** mended in 86a7704ec5: the sign of a robot stands over all its mounts
**looked up:** P12: the same
**looked up:** W17: the same: the sign lay over the uppermost mounts; mended in 86a7704ec5

### ~~P7 CANNOT TELL: the head line says "Your turn" while three of theirs are attacking me and it is still turn 2, theirs~~
where: match 1, turn 2, picture 018
did: ended my turn
expected: a word that I must say who blocks
saw: "Your turn", a sign with a yellow shield and "?", the button "Let them through"; no words on how to block or what it costs
**looked up:** mended in 86a7704ec5: the bar says "They attack" while you choose who stands in the way

### ~~P8 CANNOT TELL: I have 4 to pay with and below it says "next turn 4"; last turn I had 3 and it said 4~~  (also W13)
where: match 1, turn 2, picture 021
did: nothing yet
expected: 5, since it had grown by one
saw: "next turn 4"; nothing says why it does not grow

(added to 4: resting the finger on the round says "4 compute left, 4 next turn. It pays for everything, and what you do not spend is gone." Picture 024.)
**looked up:** mended in 86a7704ec5: the dial tells that whoever goes second has one extra in each of the first two turns
**looked up:** W13: the same

### ~~P9 WRONG: I pulled my robot at its middle to attack, and got the plate of a part instead~~  (also P13)
where: match 1, turn 2, picture 028
did: take 1100,520 (on my robot, where the orange part sits), over 700,330 (their Drudge)
expected: the red line that came when I pulled the same robot to block (019)
saw: the plate "Lugnut Cradle"; the robot stayed where it was, no line

(added to 9: pulling the same robot from 1060,540, a finger's breadth to the left, moved it as I wanted, picture 030.)
**looked up:** mended for all games in 86a7704ec5, with a test: a finger that has rested on a part pulls the robot
**looked up:** P13: the same

### ~~P11 CANNOT TELL: who or what "your FORGE-Δ" is~~
where: match 1, turn 3, picture 034
did: rested the finger on the Tungsten Carapace
expected: a name I have seen on the page
saw: "It costs 1 less now because of your FORGE-Δ."; no thing of mine bears that name on the floor

(added to 11: it is my workshop's own name; resting the finger on the workshop shows "FORGE-Δ AI. From the third part on a robot, each part costs 1 less." Picture 036.)
**looked up:** mended in 86a7704ec5: it says who FORGE is, the AI of your workshop

### ~~P14 WRONG: a green "+1" lies over the words of their card sign~~
where: match 1, turn 4, picture 041-1 (Scout Drone)
did: ended my turn
expected: to read the sign while it hangs there
saw: "+1" over the beginning of "through to the workshop", since a robot stands behind the sign; the yellow round is cut in half here too
**looked up:** mended for all games in 86a7704ec5: no number flies across a card held up to be read

### ~~P15 WRONG: on the last page the words run out of the container and lie over my cards~~
where: match 1, the end, picture 043
did: won the match
expected: the whole word of it and its buttons inside the container
saw: "Smelter Frame did 40 damage to Mirth's workshop" squeezed into five short lines, the last two over the yellow stripe and below it; "Other decks" and "Look back" in pale letters across the pictures and prices of my cards and the compute round, hard to read
**looked up:** mended in 86a7704ec5: a container of its own for the last page on a phone held sideways

### ~~P16 CANNOT TELL: a small yellow cog now stands on my Forge and another at the top right of the first page~~
where: between the matches, picture 046 against 003
did: pressed "Other decks" after my win
expected: the first page as I left it
saw: the two cogs without a word; perhaps the mark of a win, perhaps settings

(added to 16: it is the mark of a win; pressing the upper cog shows a black label with "Won on R...")
**looked up:** meant so: the mark of a win; touching it says so, as the player found

### ~~P17 WRONG: the label of the cog at the top right runs off the edge of the page~~
where: between the matches, picture 047
did: pressed the yellow cog at the top right
expected: the whole label
saw: "Won on R", the rest beyond the right edge
**looked up:** mended for all games in 86a7704ec5: the label stays inside the page

### ~~P18 CANNOT TELL: under "Against Bulwark" the words speak to me as if I were Bulwark~~
where: between the matches, picture 049
did: chose Bulwark as the other side
expected: what they will do to me
saw: "Stay at home and block. As your turn ends, your ready robots repair themselves or fire at their workshop."; for a moment I took it for advice to me, or for something that also happens to my robots

(added to 1: the same line at the start of match 2, picture 050, and the names under my programs, "RerouteP ower", "HeuristicLoop", are too small and too tight to read at a glance.)

(added to 18: resting the finger on their workshop in the match says it from my side: "each of their robots that is ready repairs 2. One with no damage fires instead: your workshop loses 1." Picture 062.)
**looked up:** mended in 86a7704ec5: what a deck does is told of the deck

### ~~P19 WRONG: the line at the top is cut off in the middle of a name~~
where: match 2, turn 2, picture 068-1
did: ended my turn
expected: to read which robot of mine they hit
saw: "Bulwark uses Mortar Lieutenant on Containment Scri..."
**looked up:** mended for all games by h-kindling in 463eff7c66

### ~~P20 CANNOT TELL: whether a robot under my Containment Lattice may still shoot with "once a turn: exhaust it" or fire at the end of the turn~~
where: match 2, turn 3, picture 068
did: looked at their Mortar Lieutenant and at my Lattice, which says "that robot cannot attack or block"
expected: a word on it, as I must choose which of the two robots to lock
saw: nothing
**looked up:** mended in 86a7704ec5, with a test: the card says that the robot can still shoot; it fires at the end of the turn too

### ~~P21 WRONG: a press on the empty part of a plate, a good way beside the word "Wiki", took me away from the table to the wiki~~
where: match 2, turn 3, pictures 075 and 076
did: pressed 600,560 to close the plate of the Diagnostic Sweep; the word "Wiki" ends at 557
expected: the plate to close, as a press beside it does
saw: the wiki's page of the card, and my next pull went into that page and rolled it
**looked up:** mended for all games in 86a7704ec5: the Wiki button is as large as it looks

### ~~P23 CANNOT TELL: at the start of this turn I drew two cards, in other turns one~~
where: match 2, turn 4, picture 082 (also match 1, turn 4)
did: ended my turn with four cards in hand
expected: one new card
saw: two Scrap Salvo; the pile went from 29 to 27; nothing says why
**looked up:** meant so: one draws until one holds six, and at least one; a held finger on the deck says it

### ~~P24 CANNOT TELL: my workshop lost 2 at the end of their turn though only one of their robots stood ready~~
where: match 2, turn 3, pictures 082-3 and 082
did: ended my turn with the Mortar Lieutenant swept and the Embankment locked
expected: 1 less, for the one new robot
saw: 38 became 36

(added to 24: "What happened" says only "Bulwark ends the turn"; who fired, and that my workshop lost 2, is not in it. Picture 083. Perhaps the robot under my Lattice still fires, that would answer half of 20.)
**looked up:** mended in 228f589e8a: What happened names each robot that fires for BULWARK-9; one under a Lattice fires too

### ~~P25 CANNOT TELL: the crossed-out shield over their workshop with 23 made me think that nobody would block; their Vault Chassis did~~
where: match 2, turn 4, pictures 087 and 088
did: sent all three robots and read the forecast before pressing Attack
expected: 27 to 23, as "no shield" and a firm white ring (not a broken one as round my own number) say it for sure
saw: the Vault Chassis blocked my Bulwark Frame, 25; perhaps the sign means "if nobody blocks"; no word tells it

(added to 14: the same in match 2, turn 4, picture 089-1: "+2" and "+2" over "It takes no mount" on the sign of the Vault Bracer.)
**looked up:** mended in 228f589e8a: what comes only if nobody blocks stands in a broken ring, as every number that is not certain

### ~~P26 WRONG: the row of old programs lies over the very robot I want to choose~~
where: match 2, turn 5, pictures 093 and 094
did: pressed the sign on my Loop Engine and chose Diagnostic Sweep out of the three
expected: to see all their robots, as I must now say which one is exhausted
saw: the three pictures stay up and cover the upper half of their Vault Chassis and my Heuristic Sentry; none of their robots is lit up, no word says that I must choose one

(added to 26: the choice of a robot is a step of its own that comes after another press: then the pictures go, both robots are lit and a sign asks "What does the old program run on?", picture 095. My second press was only the confirming of the program; the red line in 094 had made me think I was already aiming.)
**looked up:** mended in 9836193890: the old programs hang above the heads of all robots, and the first touch on one asks at once what it runs on

### ~~P27 WRONG: the name of their program runs out of its card on the right, and lies over the Vault Chassis~~
where: match 2, turn 6, pictures 111-1 and 111-2 (Repair Subroutine)
did: ended my turn and looked at what they ran
expected: the wide sign as for their other cards
saw: a very narrow slanted card, one to three words to a line, "Subroutine" half outside it, dark letters on the dark robot; it reaches down over my own cards

(added to 13: the same in match 2, turn 7, picture 121: take 935,575 at the leg of my Recursive Sentinel, over 680,360, gave the plate of the Heuristic Lance, which is drawn well above that place.)
**looked up:** mended in 13c0d633b7: on a phone held sideways their program is a wide sheet, its picture beside its words

### ~~P29 CANNOT TELL: their workshop lost 2 though my only attacker was blocked~~
where: match 2, turn 7, pictures 122 and 123
did: attacked with the Recursive Sentinel (12) alone; their Vault Chassis blocked it and broke
expected: 13 stays 13, as in turn 4, when the block kept everything off
saw: 11; perhaps what is more than the blocker's life goes on to the workshop; no word before or after says so

(added to 27: the same in match 2, turn 7, picture 124-1: "Containment Recall" half outside its card, over my robots.)
(added to 19: again in match 2, turn 7, picture 124-2: "Bulwark welds Riot Baton from the yard on Bastion F...")
(added to 7: again in match 2, turn 7, picture 124: "Your turn" stands above while they attack me and I am asked who blocks.)
**looked up:** mended in b3b11f523f: the lance goes past the parts, so the 2 body of the Baton stopped nothing; What happened says "past its parts" now

### ~~P30 WRONG: I pressed the sign for old programs on my Loop Engine and it went forward to attack instead~~
where: match 2, turn 9, pictures 136 and 137
did: pressed 1395,592 (the round arrow on the Loop Engine, the very place that opened the programs one turn earlier, picture 132), then twice where the Sweep comes up
expected: the three old programs, as in turns 5, 6 and 8; the only difference is that a Decoder Spike is now welded on it
saw: no programs; the Loop Engine stands in the middle as an attacker, the button says "Attack"

(added to 30: my first thought was wrong. The sign does open the programs, picture 141; there were four this time and not three, so they stood elsewhere, and my next two presses fell into the gap between the second and the third. What stays: a press into that gap, a finger's breadth beside a program, sends the robot to attack. The fourth, Scrap Salvo, was not shown in turns 5, 6 and 8 although I had already run it; nothing said that it was left out, perhaps for its price.)
**looked up:** mended in e6a6b6d02f: the gap between two old programs lets no press through

### ~~P31 CANNOT TELL: before I press "This one" nothing shows which robot "this one" is~~
where: match 2, turn 9, picture 144 (also 096 and 133)
did: pressed their Vault Chassis as the one the old program runs on
expected: a mark on the chosen robot that the others have not
saw: all five of theirs lit with the same white edge

(added to 20: the plate does say it, picture 155: "While it is outermost, that robot cannot attack or block. It can still shoot." I had quoted it without its first and last words; the point was my own oversight. It also clears up 24: the robot under the Lattice may still fire.)
**looked up:** mended in e6a6b6d02f: yellow edge = this one is meant, white = can be chosen

### ~~P32 CANNOT TELL: that my Containment Lattice had stopped working on their Embankment~~
where: match 2, turn 9, pictures 153, 154-2 and 155
did: counted their blockers before my last attack and left out the Embankment, as my Lattice was on it
expected: two blockers; the forecast showed -17 with the crossed-out shield, and nothing at the Embankment
saw: three blockers, the Embankment among them; their workshop stood at 1 after it. They had welded a Vault Bracer over the Lattice in turn 4, so it was no longer outermost. The only sign of it was that the little lock on the Lattice had turned from yellow to grey (089); I took that for the colour of an exhausted thing.
(added to 25: the crossed-out shield does mean "if nobody blocks": -17 was forecast, three blocked, 1 was left.)

(added to 15: the same after the lost match 2, picture 158: "workshop" lies on the yellow stripe, "Other decks" runs across my last card and its price, "Look back" across the compute round.)

(added to 18: back on the first page after match 2, picture 160, the words under "Against Bulwark" are others: "Stays at home and blocks. As its turn ends, its ready robots repair themselves or fire at the other workshop." I had not touched anything there; so read, it is clear.)
(added to 16: a second, brown and broken cog stands beside the yellow one at the top right since my loss, picture 160; on the end page of the lost match both stood too.)
**looked up:** mended in 79fd050db6: a Lattice that lies under another part shows an open grey lock, and says that its robot can attack and block again

### ~~E2 CANNOT TELL: my workshop lost 1 and nothing I could see said why~~  (also Q2, X3)
where: match 1, turn 1 of the other side, pictures 018-1 and 018
did: ended my turn; they built Containment Sergeant, "Each time a part comes off any robot, your workshop loses 1."
expected: 40, no part had come off
saw: 39. I had to open "What happened": "Containment Sergeant for BULWARK-9 takes 1 off your workshop". That BULWARK-9 is the workshop itself I had to guess.
**looked up:** mended in 79fd050db6: what the AI of a workshop does stands as a sign beside its number, lights up when it fires, and What happened names it ("which the AI BULWARK-9 lets fire")
**looked up:** Q2: the same: the 1 that BULWARK-9 takes
**looked up:** X3: the same: the 1 that BULWARK-9 takes

### ~~E3 WRONG: the last page counts two Containment Scribes, I had one~~
where: match 1, the end, picture 052
did: won on turn 5
expected: the one Containment Scribe I built on turn 2 to be named; it stood there from then to the end and no second one was ever built (the other two robots were Bulwark Frame and Subroutine Core)
saw: "2 Containment Scribes did the most damage to Bulwark's workshop, 18 in all"
**looked up:** mended in 5b8fc6f256, a real one, with a test: what a robot does by its own rule and what it does by attacking counted for two robots

### ~~E4 UNFINISHED: a lone 6 and half a sign of my robots stick out from behind the last page~~
where: match 1, the end, pictures 052 and 054
did: won
expected: my robots either whole with their numbers or without them
saw: to the right of the "YOU WON" crate stands one blue 6 with no red number to it, and above the crate the cut-off top of another robot's sign; the fourth robot's numbers are covered
**looked up:** mended in 5b8fc6f256: behind the last page the robots have no numbers

### ~~E5 CANNOT TELL: after the win a button with a yellow cogwheel stood on the first page~~  (also Q10, Q12)
where: first page after match 1, pictures 055 to 057
did: pressed the cogwheel at the top right
expected: settings, as cogwheels mean elsewhere
saw: nothing opens; resting on it says "Won on Regular." It is a token for the win, and the small one on Ethos too
**looked up:** mended in 5b8fc6f256: the mark of a match is a robot's head, lit when won and dented when lost, and no cogwheel
**looked up:** Q10: the same mark
**looked up:** Q12: the same mark

### ~~E6 WRONG: a card I am no longer pointing at stays raised and larger while I mark others~~
where: match 2, before the first turn, picture 065; the same in match 1, picture 012
did: rested the pointer on the sixth card, then pressed the fourth and the fifth to mark them
expected: only the card under the pointer to stand out
saw: the sixth card stands higher and bigger than the rest, as if it were chosen for something

Cleared up for 2 (match 2, picture 072): BULWARK-9 is the deck's workshop, which has an effect of its own: "At the end of your turn, each of your robots that is ready repairs 2. One with no damage fires instead: their workshop loses 1." It can be read only by resting the pointer on the workshop; nothing stands on it.
**looked up:** mended with a test, for every game: a card of the hand that was read goes down when another one is pressed

### ~~E7 CANNOT TELL: my workshop is to lose 5 although both their attackers are blocked~~
where: match 2, turn 5 of the other side, picture 093
did: put Embankment before Subroutine Core (11) and Vault Chassis before Bulwark Frame
expected: no damage to the workshop, as in turn 3, where both were blocked and it stayed at 35
saw: a dashed line runs on from Embankment to my workshop, 26 to 21. I take it that what is left over after my chassis breaks (11 less its 6) goes on; no word at that place says so
**looked up:** mended in 593fe566ec: pointing at the robots of that fight, or at the workshop, says that what is left of the hit goes on into the workshop

### ~~E8 WRONG: in a block the forecasts lie on one another~~
where: match 2, turn 7 of the other side, picture 109
did: put Sentinel Crane before Bulwark Frame
expected: to read what power my Crane is left with, as the white circle beside a red number shows it elsewhere
saw: the broken blue sign of their Frame covers the circle with my Crane's new power; only a red edge of it shows

Cleared up for 7 (match 2, turn 8 of the other side, picture 119): Logic Lance says "In a fight its robot hits the chassis, past every part on it." So the 11 went past my parts onto Embankment's chassis, and what was left over went on to the workshop. The little arrow sign on the attacker is the only thing that says so while I choose; I read it one turn too late. That what is left over goes on I have not found written, I only saw it.
**looked up:** mended in 7a5f669ffa, with a test: the two rings between a pair that fights stand beside each other

### ~~E9 CANNOT TELL: the page told me "down to 15 or less", and I was at 0 one turn later~~
where: match 2, turns 8 and 9, pictures 129, 130 and 132
did: before my attack rested on the sign at my workshop, read it, and sent both robots
expected: to be left with roughly 15: "If all of them attack next turn and your ready robots block, this workshop is down to 15 or less."
saw: they welded Containment Lattice on my only ready robot, so nothing could block, raised two robots to 13 and 9, and took all 21. "or less" covers it, but I had read the 15 as what to reckon with; that it leaves out whatever they play first is not said there
**looked up:** mended in 9c9f1d7645: the sentence goes on "What they play first is not counted."

### ~~E10 CANNOT TELL: the line at the top says "Sentinel Crane 2", nothing on the floor is numbered~~
where: match 2, turn 9 of the other side, pictures 132-3 and 133
did: watched their turn, then opened "Look back"
expected: to see on the robots which one is 1 and which is 2
saw: "Ethos welds Containment Lattice on Sentinel Crane 2", "Sentinel Crane 1 takes 2"; both Cranes stand there without a number, I had to find out by where the Lattice hung
**looked up:** mended in 9c9f1d7645, with a test: pointing at a robot of which there are two says "Sentinel Crane 2", as the lines do; pointing at a line has shown its robot since d15

### ~~E11 CANNOT TELL: "What happened" says two robots are mended "by 1 or 2"~~
where: match 2, after the end, looking back at turn 3, picture 137
did: read the list
expected: how much each was mended
saw: "Embankment and Vault Chassis are mended by 1 or 2": which got 1 and which got 2 it does not say
**looked up:** mended in 39d5ac4989, with a test: each of several has its own number ("Embankment is mended by 1, Vault Chassis is mended by 2"), and one whose Logic Buffer stopped it "takes nothing"

### ~~E12 WRONG: a robot shown for a line of the list stands in the middle of a wreck~~
where: match 2, after the end, pictures 140 to 142
did: rolled "What happened", the pointer resting on lines that name Mortar Lieutenant and Bulwark Frame
expected: to see the robot by itself
saw: it appears small on top of the wreck of my Sentinel Crane, its signs over the wreck's parts, so that it looks like one robot; Bulwark Frame, theirs, shows on my side
**looked up:** mended in 39d5ac4989: a robot shown beside a line of What happened stands on a sheet of its own

### ~~X1 CANNOT TELL: under every hint stands a line "Begins with ..." and I do not know what begins with these cards~~
where: before match 1, wiki, page Hints, picture 010
did: read the hints
expected: that the words say whether the match begins with these cards in hand, or whether I should play them first
saw: "Begins with Embankment, Bastion Frame, Mortar Lieutenant, Riot Mortar."; under "Use their guns" even "Begins with Scrap Salvo, Mortar Lieutenant, Carbon-Steel Drudge, Foundryman.", which belong to three different decks
**looked up:** mended in 79fd050db6, for every game: the Hints no longer say "Begins with" the cards that lie beside them; looked at in Clankers, Pokémon and Cats

### ~~X4 WRONG: the wiki counts turns differently from the table~~
where: match 1, turn 1 to 2, pictures 023, 035-1 and 035
did: read "Winning, and overtime" in the wiki, then watched the number above on the left
expected: turn 2 in their first turn, because the wiki says "Whose turns are counted? Both. The first player has the odd ones." and overtime comes "From turn 25 of the match on"
saw: "Turn 1" stood there in my first turn and also in theirs, "Turn 2" in my second. So I do not know at which number on the table overtime begins
**looked up:** mended in 79fd050db6: the wiki counts turns as the table does, overtime comes from turn 13

### ~~X5 WRONG: the ringed number at my workshop said "≤14" and I was left with 15~~
where: match 1, turn 6 (their attack), pictures 069, 070-1, 070-2 and 070
did: put my second Bulwark Frame in the way of their Counterweight Walker and pressed "Fight it out" (noted after the match, when I looked at the pictures again)
expected: 14 or less when my turn came, because "≤14" stood in a ring beside my 26
saw: 10 came through (26 to 16), their Mortar Lieutenant then fired at my robot and was exhausted, 1 more was lost at the end of their turn, and I stood at 15. It looks as if the number had counted 1 for the Lieutenant, as though it would stay ready
**looked up:** mended in 593fe566ec, with a test: a robot of theirs that can shoot in their turn is not counted as firing at its end, so "at most" is kept

### ~~X6 CANNOT TELL: a small sign with a face "[^_^]" came down from above in their turn~~
where: match 1, turn 6, picture 070-2
did: nothing, I looked at the pictures of their turn
expected: a word about what it stands for
saw: "[^_^]" on a green sign at the top while "Bulwark ends the turn" stood above; no word whether it is only a mood or tells me something
**looked up:** mended in 593fe566ec: the sign on the crane has no face any more; it goes up with what it said last

### ~~X7 WRONG: the record says my robot took 3, but it took nothing~~
where: match 1, turn 6, read after the end, pictures 076, 077, 069 and 070
did: pressed "Look back" after the win and read "What happened"
expected: no damage in the record, because the Logic Buffer on that robot says "The first hit on its robot each turn does nothing."
saw: "Bulwark uses Mortar Lieutenant on Bulwark Frame / Bulwark Frame takes 3", while the Frame had 12 before the shot and 12 after it
**looked up:** mended in 593fe566ec, with tests: a hit is told by what arrives, and by the card that stopped it

### ~~X8 CANNOT TELL: my robot was still exhausted in my own turn, although its card says that ends when my turn begins~~
where: match 2, turn 2, pictures 089, 092, 090 and 093
did: ended turn 1 with a fresh Bastion Frame; when turn 2 began it was grey, and I rested the pointer on it
expected: a ready robot, or a word on it why it is not: its card says "exhausted: It can neither attack nor block until its owner's next turn begins", and my turn had begun
saw: "Exhausted" and that same sentence, nothing about how long or by what
cleared up: "What happened" says "Ethos runs Diagnostic Sweep on Bastion Frame", and resting on their pile of used programs shows "It stays exhausted next turn". I had to look in two other places for it
again: match 2, turn 8, pictures 122, 127 and 128: "Embankment, Vault Chassis 2 and Containment Sergeant take 1" stands in the record, while my second Vault with the Logic Buffer on it had 17 before and 17 after
**looked up:** mended in 593fe566ec, with a test: a robot that was not readied bears the lock in its own turn too, and says "It stays exhausted this turn"

### ~~X9 CANNOT TELL: three parts came off while my Containment Sergeant fought in the same attack, and their workshop lost nothing~~
where: match 2, turn 8 (their attack), pictures 126, 127, 128, 130 and 022
did: put the Sergeant in the way of the Endurance Frame and my first Vault in the way of the Subroutine Core, and pressed "Fight it out"; they stood at 3
expected: before the fight I had the Sergeant's sign wrongly in mind (I thought they lose 1 when it breaks). Its card says "Each time a part comes off any robot, their workshop loses 1", and the wiki says "Then every pair hits at the same moment"; by those words 3 parts would have been 3
saw: "Containment Sergeant breaks", then "Reactive Shielding, Containment Lattice, Heuristic Lance come off", and they still stood at 3. I found no word whether a Sergeant that breaks in the same fight still counts, and the numbers shown before the fight gave no hint of it either
**looked up:** mended in e552b749dd, with tests: before the fight the workshop of who attacks has its ring too (a block with another robot would have won that match), and the wiki says that who breaks in the fight counts no more

### ~~X10 WRONG: the Containment Lattice came off my Vault and does not lie in the yard~~
where: match 2, turn 8, pictures 126, 127, 128 and 132
did: let the Subroutine Core knock two parts off my first Vault, then looked at the yard in my turn
expected: three parts there, because the record says "Reactive Shielding, Containment Lattice, Heuristic Lance come off" and the wiki says "What comes off a robot falls into the yard"
saw: only Reactive Shielding and Heuristic Lance lie there; the Lattice is nowhere on the table, not in my hand either, and their hand still counts 3
looked further: the wiki's "7 more" questions about the yard (pictures 133 and 134) say "Every part that comes off lies there, whole again", and nothing about a Lattice
**looked up:** mended in e552b749dd, with a test: the card says that it is gone when it comes off, and so does the wiki's "Where did my part go?"

### ~~Q1 WRONG: the two deck panels lie on the lower corners of the title sign~~
where: first page, picture 006
did: looked at the first page
expected: the green sign with its cream frame to stand free, since the frame goes all the way round it
saw: the panels "Against Bulwark" and "You play Ethos" cover the sign's lower left and lower right corner
**looked up:** mended in 79fd050db6: on a phone held sideways the sign on the door stands free of the two panels

### ~~Q3 CANNOT TELL: whose workshop is meant by "your workshop" on the other side's robot~~
where: match 1, turn 2, picture 024
did: rested the finger on the other side's Containment Sergeant
expected: a sentence that says which of the two workshops loses
saw: "Each time a part comes off any robot, your workshop loses 1." On my own cards "you" is me; on this one it could be me or the one who owns it

(added to 2, turn 3, pictures 029 and 031: cleared up. The finger on the other side's workshop shows its rule: "One with no damage fires instead: your workshop loses 1.", and the list "What happened" says "Embankment for BULWARK-9 takes 1 off your workshop".)
(added to 3, turn 3, picture 031: the sheet of their workshop says "their" for them and "your workshop" for mine, so I take it that the reader is always "you".)
**looked up:** answered: the player found it out himself; on a card "you" is always who reads it, on theirs as well

### ~~Q4 CANNOT TELL: two sentences on a sheet that seem to belong to the card but explain a word that is not there~~
where: match 1, turn 5, picture 049
did: rested the finger on the Stunner Arm on the other side's robot
expected: only what the arm does, as on the other sheets, where an explanation begins with its word in yellow ("outermost: The part that was welded on last. It is hit first.")
saw: "A robot it trades hits with stays exhausted next turn. The part that was welded on last. It is hit first." The second and third sentence stand in white as if they were a rule of the arm, with no "outermost" before them
**looked up:** mended in 79fd050db6: "outermost" stands in front of what it means

### ~~Q5 CANNOT TELL: what "the yard" is, and how the other side took my two weapons from it~~
where: match 1, end of turn 5, pictures 054-2 and 056
did: ended my turn; my Subroutine Core lost its Cipher Rotor and its Logic Lance to a shot, and a moment later both sat on the other side's Bastion Frame
expected: that a part that is shot off is gone, or lies somewhere I can see and reach it too
saw: "Bulwark welds Cipher Rotor from the yard on Bastion Frame", "Bulwark welds Logic Lance from the yard on Bastion Frame". Nothing on the picture is called a yard, and nothing shows what lies in it, whether I may take from it as well, or what it costs

(added to 5, turn 6, pictures 058 and 063: cleared up by typing "yard" into the search behind the book sign and by reading "How to play": "What comes off a robot falls into the yard between the two workshops, as good as new.", "either side can weld it on in its own turn for 1 compute". On the table itself I still saw no word of it.)
**looked up:** mended in 79fd050db6: "welds X on Y, out of the yard between you"

### ~~Q6 UNFINISHED: the list of further pages stands crooked~~
where: match 1, turn 6, the book, end of "How to play", picture 063
did: pulled "How to play" down to its end
expected: the entries under "The rest of it" to stand in even rows, since they are laid out in four columns
saw: "The yard" stands higher than "Robots and parts" beside it, "Drones" lower again; "Attacking and blocking" lies between two rows
**looked up:** mended in 5b8fc6f256, for every game: the wiki's further pages stand in rows; looked at in Clankers, Pokémon and Kindling

### ~~Q7 WRONG: the programs the Loop Engine offers cannot be pulled onto a robot~~
where: match 1, turn 6, picture 066
did: pressed my Loop Engine; three earlier programs came up at the top; pulled "Diagnostic Sweep" from there onto the other side's Containment Sergeant
expected: that it goes onto the robot, since the same card is pulled out of the hand onto a robot and these look and are priced the same
saw: nothing; it stayed where it was and the Sergeant did not light up
**looked up:** mended in 5b8fc6f256, with a test: an old program is pulled onto a robot like a card of the hand, by mouse and by finger

### ~~Q8 CANNOT TELL: how a robot that has been sent to attack comes back home~~
where: match 1, turn 6, pictures 071 and 072
did: pressed "Send all", then the Loop Engine at the yellow line to call it back, then the button "Put back"
expected: that "Put back" takes it back to its place at home, because while it was picked up the numbers had already changed to an attack without it (3 instead of 0 on the left, 6 or less instead of -1 on the right)
saw: it stood in the attack again, at the yellow line, and the numbers were 0 and -1 again; no word says what brings it home

(added to 5, turn 7, picture 075: cleared up on the table too. What nobody picked up now lies on the yellow line in the middle, each piece with a 1 beside it. In turn 5 the other side had taken everything before I could see it there.)
**looked up:** mended in 5b8fc6f256: with a robot under the finger the big button says "Call back" (or "Send it") and does it, and an arrow points home

### ~~Q9 WRONG: the parts in the yard lie on the other side's robot and on one another's signs~~
where: match 1, turn 7, picture 079
did: sent my Subroutine Core to attack; the three parts on the yellow line moved up and shrank to make room
expected: each part to stay free, with its price and its sign to be read, as before the attack
saw: the Logic Buffer lies on the Bastion Frame, just above the Containment Lattice there; its price 1 covers its sign, so that only a "0" can be read, and the price of the third part covers the sign before its "-2"
**looked up:** mended in 5b8fc6f256: during an attack the parts of the yard lie beside whoever stands at the wall, further apart, each price beside its sign


## After each fight

### D

## Match 1: Regular, Forge (I) against Mirth: won in turn 5
- What it asked of me: one robot with four mounts (Carbon-Steel Drudge), and which part to weld in which turn so that two mounts stayed free for the Apex Coilgun. I attacked every turn and never had anyone at home to block. In turn 3 I left a plating that would have cost 0 in my hand to keep the mounts free.
- How I stood: 40 to 40 at the beginning; lowest 4 (after their turn 4, from 32); 4 to 0 at the end.
- From when I knew the end: after my attack in turn 4 (they had 9, Big Swing was in my hand and my robot had 15 power), provided I lived through their turn. I did not expect the 28 damage that came in it.
- Cards I did not want by then: Apex Hulk (6) and Ironclad Foreman (4), a second big chassis was never worth more than parts on the first; and the second Sacrificial Plating once all four mounts were full.
- Turns with nothing to decide: turn 1 (one affordable thing that can stand alone, 2 compute). Turn 5 (Big Swing on the workshop ends it).
- Best turn, mine: turn 4. Apex Coilgun (4 instead of 5) onto the Drudge that already had Anvil Drone and one plating: 15 power, their Drudge stood in the way and took 5, the other 10 doubled: 29 to 9. It needed the two free mounts, two parts already on it for the discount, and an Anvil Drone that had attacked once before.
- Best turn, theirs: turn 4. A Skitterswarm that brought more Tinkerlings, Joybomb (break one of their own, +2 for all others), a Joybuzzer welded and the Scout Drone climbing onto Affection-Bot (+1 each time for all others): 28 damage, 32 to 4. It needed the many small robots on the floor and my only robot spent from its own attack.

## Match 2: Hard, Ethos (I) against Bulwark: lost in turn 8
- What it asked of me: which program to run before the attack, whom to exhaust with Diagnostic Sweep so that nobody blocked, and from turn 6 on whether to put my compute into one robot or two while three Mortar Lieutenants shot at whatever I built.
- How I stood: 40 to 40 at the beginning; best in turn 5 (38 to 8); 37 after turn 5, 35 after turn 6, 12 after turn 7; 0 to 6 at the end, which was also my lowest.
- From when I knew the end: from the beginning of turn 8 (12 to 8). They had 14, 6, 7, 5 and 6 power on the floor and I had no robot. I could still win only if nobody stood in the way of my one attack (14 power against 8), and Counterweight Walker did. The match had turned in their turn 5, when both my robots were shot in one turn.
- Cards I did not want by then: the second and third Heuristic Lance (no robot lived long enough to carry them, and the first ones were picked up by the other side); Endurance Frame, which I had held at 6 for turns and which was shot (5 and 7) in the same turn; Containment Lattice helped for one turn, then they welded Reactive Shielding over it and the robot attacked.
- Turns with nothing to decide: turn 1. In turns 7 and 8 I had an empty floor and four parts or programs that need a robot, so the biggest robot I could pay came first.
- Best turn, mine: turn 5. Containment Scribe, Logic Lance onto Loop Engine, Loop Engine ran Diagnostic Sweep again on the last one that could block (and the Scribe took 2), then an attack with 7 unblocked: 17 to 8. It needed the Loop Engine alive from the turn before, a Diagnostic Sweep already run, and only one ready blocker on their side.
- Best turn, theirs: turn 5. A new Mortar Lieutenant that could shoot at once, the first one shot my Logic Lance off (5), they welded that lance on the new one for 1, which then hit for 7 and broke Loop Engine, and the third with my old Heuristic Lance hit for 6 and broke the Scribe: both my robots gone in one turn. It needed three Mortar Lieutenants and my two weapons out of the yard. Their turn 7 was the hardest on my workshop: 35 to 12.

### W

# Match 1: Hard, my Forge against Mirth. Won in 5 turns of mine (turn 5), 23 to 0.

- What it asked of me: to weld guns onto a robot that was already ready, armour outermost, and to work out which of my robots may break in the way of which attacker so that the next attack still ends it.
- How I stood: began 40 to 40, first hand kept whole (Drudge, Forge-Cannon, Plating, Foundryman, Smelter, Foreman). Lowest was 23, after their attack in turn 4 (Linked Crawler hit for 10). End 23 to 0.
- When I knew: from their attack in turn 4 on. They stood at 20; Smelter with the Anvil Drone (14 in attack) and Foreman with the Forge-Cannon for 2 (13) were more than all their blockers could stop.
- Card I did not want by then: the two Heavy Assembly (5). Taking over the parts of a robot that attacks anyway gained little, and 5 was the whole turn.
- Turns with nothing to decide: turn 1 (2 compute, one card that could be played: Drudge). Turn 2 was a choice between two robots for 3.
- My best turn: turn 5. Forge-Cannon on the Ironclad Foreman (2 instead of 4), Lugnut Cradle on the Smelter (0), BUZZSAW MK-III on the Smelter (2), all three robots sent: 36 power against 20, 7 absorbed by Hum-Swarm Alpha and Sparkbot. What had to be there: the Foreman built the turn before and kept out of the fight, the Smelter with two parts on it, an Anvil Drone grown twice.
- Second to it: turn 3 of theirs and 4 of mine. I let the Drudge break against Sparkbot, their Joybuzzer fell into the yard, I shot with it (14, their Affection-Bot broke), it fell again, and Forge Stoke melted it for 2 more compute: Foreman and Foundryman in one turn.
- Their best turn: turn 4. Hum-Swarm Alpha (+1 for all) and Scout Drone on the Linked Crawler: Crawler at 10 power through 6 other robots, it hit the workshop for 10.

# Match 2: Regular, my Ethos against Bulwark. Lost after 5 turns of mine (in their turn 6), 0 to 2.

- What it asked of me: to hold programs for one turn, in which each makes the next cheaper, and to weigh every robot sent forward against one left at home to block.
- How I stood: began 40 to 40, they went first; four of six cards put back (Cascade, Logic Buffer, Containment Lattice, Diagnostic Sweep). Before my turns: 39 to 40, 36 to 40, 35 to 23, 28 to 19, 20 to 12. Lowest was the end: 0 to 2.
- When I knew: only in their last turn. After my turn 5 (20 to 2) I held it for won: any one program with the Scribe standing would have ended it. I had reckoned their most at 18 to 23 and took the risk; it was 23.
- What decided it: in turn 5 I sent all four robots and had nobody ready to block. In turns 4 and 5 I also let the Vault Chassis through (7 each time), though a robot of mine could have stood in the way.
- Card I did not want by then: the second and third Bulwark Frame (2 power, no parts at hand to weld on it that were worth the turn) and the Riot Mortar I had taken from them: at 3 it never fitted beside what I played. After turn 2 I drew no program any more, up to the end.
- Turns with nothing to decide: none. In turn 1 the Scribe for 3 was nearly a matter of course.
- My best turn: turn 2, with 4 compute. Bulwark Frame (2), Reroute Power on it (1), Garbage Collector (1) took their Riot Mortar, Heuristic Loop as third program (0) drew 3, second Garbage Collector (0) took the Riot Baton, two Scrap Salvo (0 each) broke the Embankment. Six programs, the Scribe took 2 workshop for each: 12, and 5 more by attacking an empty floor. 40 to 23. What had to be there: the Scribe from turn 1, one program for 1 to begin with, the Heuristic Loop held until third.
- Their best turn: turn 6, with 7 compute. Riot Mortar (3) and Stunner Arm (2) on the Counterweight Walker, Repair Subroutine (2) on it: from 3 power to 16. With the Vault Chassis (7) 23 against my 20. What had to be there: the Walker with two mounts free, exactly these three cards, all my robots exhausted.

### P

# Match 1: Regular, I with Forge against Mirth: won, turn 4 (my 4th turn)

- What it asked of me: which card to put back, which to weld first for the 4 I had, whether to block. Then to find a place on my robot at which it can be pulled.
- How I stood: 40 to 40 at the start; my lowest was the end, 13, after they sent six robots at once (31 to 13). They went 40, 31, 15, 0.
- From when I knew: turn 3, when 16 got through and they had 15 left; my robot would hit for 18 next and they had not blocked, though two of theirs stood ready. In turn 4 all of theirs were exhausted from attacking, so nothing could stop it.
- Cards I did not want by then: Apex Hulk (6, never had that much), Heavy Assembly (5) and Ironclad Foreman (4): each a second robot, while every part on the first gave more.
- Turns with nothing to decide: turn 1 (3 to spend, one robot for 3) and turn 4 (attack and it is over).
- Best turn, mine: turn 3. Tungsten Carapace and Reactor Shell for 2 each, robot from 9/11 to 14/24, attack for 16. It needed the Smelter Frame (+1/+1 for each part), the Anvil Drone (+2 for each attack), the Lugnut Cradle for the room, and the workshop's 1 less from the third part on.
- Best turn, theirs: turn 4. A robot that gives the others +1, a Scout Drone, and all six attacked for 18 while my one robot was exhausted. It needed five robots standing already.

# Match 2: Hard, I with Ethos against Bulwark: lost, turn 9 (in their 9th turn), they had 1 left

- What it asked of me: which of their robots to shut out each turn (Lattice, Sweep), whether a program goes before or after the attack, which old program to run again, and in turn 9 whether to send all or keep somebody at home.
- How I stood (mine first): as turn 4 began, 36 to 27; turn 7, 26 to 13; turn 8, 12 to 11; turn 9, 7 to 9. At the end 0 to 1; that was my lowest.
- From when I knew: not before the blocks of my last attack, turn 9. I had counted on two blockers and at least 9 getting through against 5. A third stood in the way, the Embankment, on which my Lattice was no longer outermost; 4 got through, 1 was left. All of mine were exhausted then, so nobody could block their Bastion Frame and Mortar Lieutenant.
- What I had thrown away before: Reroute Power in turn 3, run after the attack instead of before it.
- Cards I did not want by then: the second Recursive Sentinel (5), in hand from turn 7 on: each turn two or three cheaper things did more. The Soft-Cycle Ridge in turn 9: no compute left for it.
- Turns with nothing to decide: turn 1 and turn 2 (one robot that fitted the compute each time).
- Best turn, mine: turn 9. Decoder Spike, the old Diagnostic Sweep through the Loop Engine, the card drawn for it was Garbage Collector, run for 1, then two Cipher Rotors; their workshop from 9 to 5 by programs and to 1 by the attack. It needed the Containment Scribe (2 off their workshop for each program) and the Loop Engine from the turn before, and 10 compute.
- Best turn, theirs: turn 7. Containment Recall sent my Loop Engine back to my hand, then they welded parts out of the yard onto the Bastion Frame for 1 each, two of them mine (Logic Lance, Soft-Cycle Ridge); it hit for 11, and with what they fire at the end of the turn I went from 26 to 12. It needed the parts that had fallen in my own attack just before.

### E

# Match 1: Regular, I played Ethos against Bulwark. WON on turn 5.

- What it asked of me: to order the programs so that each made the next cheaper, to hold back three programs on turn 2 until two chassis stood that count them, and to choose which attack to let through.
- How I stood: 40 to 40 at the start; my lowest 23 (after their turn 4); at the end 23 to 0.
- I knew how it would end from turn 3 on: Bulwark went from 40 to 16 in that turn and had no robot left. It was certain when their only robot attacked on turn 4 and could not block on turn 5.
- Card I did not want by then: Loop Engine (4). At 4 it was as much as everything else I wanted to do in a turn; it stayed in my hand from the opening to the end. Containment Lattice went back before the first turn.
- Turns with nothing to decide: turn 1 (one chassis for 2 or a card draw for 1, chassis was plain), turn 5 (send all). Both times their attack came I had one robot able to block, and blocking would have cost me my best one.
- Best turn, mine: turn 3 with 4 compute. Subroutine Core (3), Heuristic Loop (1, drew a second Scrap Salvo), Reroute Power on the fresh Core (0), Scrap Salvo twice on Containment Sergeant (0 and 0, destroyed), then all three robots attacked an empty side. Containment Scribe took 8 by the programs, the attack took 16. What had to be there: Scribe since turn 2, three programs saved up, the Loop drawing a fourth, and the Sergeant tired from its own attack.
- Best turn, theirs: turn 4 with 5 compute. Riot Mortar (3) and my own fallen Logic Lance (1) both on Vault Chassis, then it attacked for 9: 32 to 23. What had to be there: my Lance lying on the floor from their block the turn before, and my other two robots tired.

# Match 2: Hard, I played Bulwark against Ethos. LOST on turn 9, in their turn.

- What it asked of me: which robot to put before which attacker, on which robot to weld the parts lying in the yard before they took them back, and how many robots to keep ready for blocking.
- How I stood: 40 to 40 at the start; 35 after their first turn; 26 after turn 4; 21 after turn 5; then 21 to the end while they went from 36 to 12. At the end 0 to 12; so my lowest before the last blow was 21.
- I knew how it would end only in their turn 9: when Containment Lattice was welded on my one ready robot. Until then I took it that I would win on turn 9 or 10.
- Card I did not want by then: Burnout Protocol (5), "Every part comes off every robot": most parts on the floor were mine. Two copies of the 3-cost part with the oil sign lay in my hand unused too; every part from the yard cost 1 and did as much.
- Turns with nothing to decide: turn 2 (one chassis to build), turn 9 of theirs (nothing of mine could block, I was not asked).
- Best turn, mine: turn 8 with 9 compute. Riot Mortar from the yard for nothing on Sentinel Crane (Crane's own effect), Decoder Spike and Logic Lance from the yard on Containment Sergeant (1 and 1), a second Sentinel Crane (5), Reactive Shielding on it (1), then 11 and 7 attacked: Recursive Sentinel destroyed, workshop 27 to 18, Riot Mortar picked up again for 1. What had to be there: four parts in the yard from the block just before, and two of their three robots tired.
  It also left me with one single ready robot.
- Best turn, theirs: turn 9 with 10 compute. Containment Lattice (2) on my only ready robot, Subroutine Cascade twice (3 and 2), which knocked Logic Lance off my Sergeant and raised Subroutine Core each time, Heuristic Lance (2) and that same Logic Lance (1) on Loop Engine, Reroute Power once more through Loop Engine, then 13 and 9: 21 to 0. What had to be there: both of my attackers tired from my own attack, one card against the third, Logic Lance back in the yard, Loop Engine alive with 1 left.

### X

# Fights

## Match 1: Hard, my Ethos against Bulwark, won in turn 7 (the number on the table; I went first)

- What it asked of me: getting past robots that stand in the way, and keeping one robot whole while a mortar shot at one of mine every turn from turn 3 on.
- How I stood: 40 to 40 at the beginning. My lowest was 15, at the start of turn 7, and I ended there. They went 40, 29 (turn 3), 20 (turn 5), 16 (turn 6), 0 (turn 7).
- When I knew: in turn 7, when I held two Lattices and only two of their four robots were ready. Before that it was open: they had a Walker with 15 to 16 power and I had 15 left.
- The card I did not want by then: the Riot Mortar I had taken from them. It costs 3, and in each turn those 3 were worth more elsewhere. I never welded it. Garbage Collector also lay in my hand from turn 4 to the end, after the first one had been used.
- Turns with nothing to decide: turn 1 (one program I could pay for) and turn 2 (one robot I could pay for).
- My best turn: turn 7. Heuristic Loop, then the Loop Engine ran Reroute Power again on the Bulwark Frame (11, 13, 17 power), and the two Lattices exhausted Embankment and the Sergeant. Nobody could stand in the way, and 20 came against 16. For it there had to be: two lances and the Logic Buffer on the Frame since turn 5, the Loop Engine alive since turn 6, Reroute Power among the used programs, both Lattices in hand, 8 to pay with, and their Walker and Lieutenant exhausted from their own turn.
- Their best turn: turn 6. Riot Mortar, Reactive Shielding and Coolant Cradle on the Counterweight Walker built the turn before, which then attacked with 16 power and 24 hull at once. It broke my second Frame and took 10 off my workshop. For it there had to be: the Walker left alone for one turn with its three mounts free, and three parts in hand.

## Match 2: Regular, my Bulwark against Ethos, won in turn 8 (the number on the table; they went first)

- What it asked of me: keeping my robots ready and undamaged at the end of each turn so that they shoot, instead of attacking (I never attacked), and getting two mortar robots back to work when a program or a Lattice stopped them.
- How I stood: 40 to 40 at the beginning. My lowest was 23, from their attack in turn 8, and I ended there. They stood at the start of my turns at 39 (turn 2), 38 (3), 34 (4), 27 (5), 22 (6), 14 (7), 3 (8), and then 0.
- When I knew: at the end of turn 7, when 11 went in at once and left them at 3 with three mortars on my side. In their attack in turn 8 only 21 could come through against my 29.
- The card I did not want by then: Repair Subroutine, the second one. Nothing of mine was damaged in turn 7 and it could not be run ("No robot of yours is damaged"); in turn 8 it was no longer needed. The two robots for 4 that lay in my hand in turns 7 and 8 were never built either.
- Turns with nothing to decide: turn 2 (4 to pay with, one robot asleep, the Vault for 4) and my last turn, 8 (I only ended it). In turn 1 there were two robots for 3 to choose from.
- My best turn: turn 6. Containment Recall sent their Bulwark Frame with three parts back to their hand, I welded its Riot Mortar and Logic Buffer from the yard on my second Vault for 1 each, and Repair Subroutine made the Bastion whole. 8 went into their workshop at the end of it, and 11 in the turn after. For it there had to be: the Recall kept since turn 3, all three of their good parts on one robot, two free mounts on the Vault, and 7 to pay with.
- Their best turn: turn 5. One Garbage Collector took the Riot Baton off my first Vault, so that their Lattice held it again, a second one took the Riot Mortar off my Bastion, and they welded that Baton on their own Bulwark Frame at once (the mortar followed in turn 6). With Reroute Power as the third program the Subroutine Core grew from 3 to 9 power, and 9 went into my workshop. For it there had to be: the Core built the turn before and left alone, both Garbage Collectors and Reroute Power in hand, my two good parts lying outermost, and 6 to pay with.

### Q

# Fights

## Match 1: Regular, I played Ethos against Bulwark, won, 7 turns
- What it asked of me: to count power against what is left of the other workshop, to see which of their robots can still block, and to choose between building a second robot and arming the first. From turn 5 on also to think of what falls off and who picks it up.
- How I stood (mine : theirs): 40 : 40 at the beginning; 37 : 40 before my first attack in turn 3; 33 : 19 after turn 4; 12 : 13 as turn 6 began; at my lowest 3 : 13 as turn 7 began; 3 : 0 at the end.
- When I knew the end: only in turn 7, my last. With 8 compute I could lock the Bastion Frame (their only robot that could still block) and bring the Subroutine Core to 14 power against 13. Before I counted that I expected to lose, from the end of turn 6 on, when I stood at 3.
- The card I did not want by then: the second Loop Engine (4). It lay in my hand to the end; a robot that cannot attack before the next turn did not help, and every turn a weapon on the Core did more.
- Turns with nothing to decide: turn 2 (3 compute, the Subroutine Core for 3).
- My best turn: turn 7. Containment Lattice on the Bastion Frame (it cannot block), Cipher Rotor and Logic Lance on the Subroutine Core, then Heuristic Loop (a program, so the Core got +2): 14 through to the workshop. It needed the Core still standing with two free mounts, 8 compute, and the Rotor, Lance and Lattice in my hand; those had come back to my hand in the attack of turn 6.
- Their best turn: turn 5. The Mortar Lieutenant shot the Rotor and the Lance off my Core, Bulwark welded both on its Bastion Frame for 1 each, over my Containment Lattice, which then no longer held it, and attacked with 10: I went from 25 to 12. It needed my two weapons with little body on the outside, a free mount or two on the Bastion Frame, and 2 compute left.

## Match 2: Hard, I played Bulwark against Ethos, lost, 3 turns
- What it asked of me: turn 1 and 2 a cheap robot and a weapon that fires at the end of the turn; in turn 3 to guess how much would come and to put as much body in the way as 4 compute buy. In the attack itself one question, which of two attackers the one robot blocks.
- How I stood (mine : theirs): 40 : 40 at the beginning; 40 : 36 after my turn 2; 15 : 36 as turn 3 began; 0 : 35 at the end, which was also my lowest.
- When I knew the end: in turn 3, when their attack stood there. With my one robot blocking the 24, the ring at my workshop read -4: 24 against a body of 9 let 15 through, and the second robot brought 4 more; I had 15. Not blocking it read -13. From their turn 2 on (25 in one attack) I expected it.
- The card I did not want by then: the two further Riot Mortars (3 each). The first had been shot off and welded onto their Subroutine Core, where it brought them 4 power in both attacks.
- Turns with nothing to decide: turn 1 (2 compute, the Embankment for 1 was the only thing I could build). The block in turn 3 no longer changed the end either.
- My best turn: turn 2. Riot Mortar on the Embankment: 3 off their workshop at the end of the turn, without an attack. It needed the Embankment from turn 1, undamaged and ready.
- Their best turn: turn 2. Heuristic Lance on the Subroutine Core built the turn before, then Diagnostic Sweep, Heuristic Loop, Scrap Salvo (my Riot Mortar came off), that Mortar from the yard onto the Core, and Subroutine Cascade twice (the first broke my Embankment, the second had nothing left to hit but still counted as a program): the Core went from 3 to 25 power and all of it hit my workshop. It needed the Core still standing from turn 1, five programs in one turn that each made the next cheaper, a card drawn on the way, and my one small robot with a weapon on it.
- Their turn 3 was nearly the same again: Garbage Collector took my Vault Bracer off the Bastion Frame (13 body to 9) just before they attacked with 24 and 4.

