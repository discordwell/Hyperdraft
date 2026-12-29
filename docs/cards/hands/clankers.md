# clankers: what new players ran into, the worst first

Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.

- F = clankers3-desk: knows card games, at a desk, Regular and then Hard
- R = clankers3-phone: on a phone held sideways, Regular and then Hard

## WRONG

### F7 WRONG: The sign "Once more" lies on the words of the button it belongs to
where: match 1, turn 5, picture 068
did: pressed "Let them through" with 1 left and 12 coming
expected: the attack goes through, or a question I can read
saw: a small sign with a skull and "Once more" on the button, over the top of the words "Let them through"
**looked up:** the frame's: told its builder, and in frame-asks.md

### R2 WRONG: a press on "End turn" while an explanation stands open only closes the explanation
where: match 1, turn 1, picture 018
did: held the compute dial, its explanation stayed open after the finger lifted (picture 017); pressed "End turn"
expected: the turn to end; "End turn" is a little darker but still green and in full view beside the explanation
saw: the explanation went, and it was still "Turn 1", "Your turn"; it takes a second press
**looked up:** the frame's: an open explanation swallows the press on "End turn". Told its builder, and in frame-asks.md


## CANNOT TELL

### F13 CANNOT TELL: Two small robot faces, one grey and one yellow, stand under the last line and say nothing  (also F8, R16)
where: match 2, end, picture 137
did: read the sign after the win
expected: words beside them
saw: two small faces without words, one grey, one yellow
Added to 13, picture 138: resting the pointer on them tells it: "This match: won on Hard." One face for each match I have played; the same faces stand on the first page (8).
**looked up:** the frame's record of past matches: told its builder
**looked up:** F8: the frame's record of past matches: told its builder
**looked up:** R16: the frame's record: told its builder


## UNFINISHED


## Mended, or meant so

### ~~F1 CANNOT TELL: The cards say "Chassis · 1 mount", and nothing there says what a mount is~~
where: match 1, before the first turn, picture 005
did: let the pointer rest on the first card of the opening hand
expected: that the card's text tells me what the words on it mean, as it does for "Drone" on Affection Module
saw: "Whirring Initiate / Chassis · 1 mount"; no word on what a mount holds or what a chassis is
Added, picture 022: the book at the top right has a page "Words" that says it: "Room for parts on a chassis. Each part takes one, a few big guns take two." Also: draw up to six cards each turn stands only there.
**looked up:** meant so: the first pages and the book say it, and one of eight players asked; to be watched in the next pair

### ~~F3 WRONG: A new robot of mine stands in front of my own Mass-Production Line and hides half of it~~
where: match 1, turn 3, picture 039
did: built Crowd Marcher as my seventh robot
expected: a free place on the floor
saw: the Marcher stands on the machine beside my workshop, right half covered
**looked up:** mended in e888212c1a: machines stand smaller against the wall, nobody stands before them (measured with 7 to 21 robots)

### ~~F4 WRONG: Affection Module says the robot it is welded on is ready, but a robot built this turn is not~~  (also F2, R3, R9)
where: match 1, turn 3, pictures 041 and 042
did: built Crowd Marcher, welded Affection Module on it for my last compute so that it could attack, pressed "Send all"
expected: the Marcher goes along; the card says "When it is welded on a robot, that robot is ready."
saw: the Marcher stays behind and its panel says "Built this turn"; while I held the part over it nothing warned me
**looked up:** mended in bffc23de32 (the balance builder): Affection Module and Sparkbot say "ready again", no second attack, and that one built this turn still rests; the drones' sentence says that they may attack at once. Read at three sizes, it fits
**looked up:** F2: the words of a card, with the builder of the balance (its text says "ready again")
**looked up:** R3: the words of a card: the Drone's sentence does not say that it may attack at once. With the builder of the balance
**looked up:** R9: the same words

### ~~F5 CANNOT TELL: Two small signs appear above the workshops' new numbers during an attack and I do not know them~~
where: match 1, turn 3, picture 041
did: pressed "Send all"
expected: words, or signs I had met
saw: a striped yellow sign over "33" and a sign with a bent arrow over a grey "≤29"
Added, pictures 043 and 044: resting the pointer on them tells it: "If nobody blocks, this workshop is down to 33" and "If all of them attack next turn and your ready robots block, this workshop is down to 29 or less."
**looked up:** meant so: pointing at them says it, as she found; they are new to everybody once

### ~~F6 WRONG: Robots of mine lie under my workshop's number and under each other when I have many~~
where: match 1, turn 4, pictures 052 and 058
did: had ten robots standing
expected: that I can see and take hold of each robot
saw: Magenta Buzzer is half under the "17" of my workshop; Crowd Marcher's head is on top of the body of the Tinkerling behind it
**looked up:** mended in e888212c1a: a back row ends beside the workshop's shelf

### ~~F9 WRONG: The line at the top says "The server does not answer. Trying again." and the card I hold has lost its picture~~
where: match 2, turn 4, picture 099
did: took hold of Containment Recall and held it over their Maintenance Frame
expected: a preview of what will be left, as with attacks and parts
saw: "The server does not answer. Trying again." at the top; the held card is an empty white frame; no preview on the robot
Added, picture 101: about a minute later the line said "Your turn" again and the price showed, nothing was lost. The held card stayed an empty frame.
**looked up:** the server was started anew under his feet: no fault of the game

### ~~F10 CANNOT TELL: Two parts of mine were gone after their turn and neither the log nor the pile of programs says how~~
where: match 2, turn 7, pictures 128 to 131
did: looked at Bastion Frame 2, which had 11 power and 20 body when I ended my turn; opened "What happened"; pressed their pile of programs
expected: a line such as "Containment Lining is gone", as other lines tell each hit, and the parts in the yard
saw: 7 power and 12 body; the log says only "Ethos runs Garbage Collector on Bastion Frame 2"; the yard is empty; the pile shows only the newest program and does not open
**looked up:** mended in c934dcc02d, with a test: it was true and not told (Garbage Collector, twice through Recursive Sentinel, into their hand)

### ~~F11 CANNOT TELL: Containment Sergeant took nothing off their workshop when these two parts left my robot~~
where: match 2, turn 7, picture 128
did: had Containment Sergeant standing while they took Containment Lining and Logic Lance off my Bastion Frame
expected: their 6 goes down to 4; the card says "Each time a part comes off any robot, their workshop loses 1."
saw: their workshop stays at 6
Added to 10, picture 132: the book says it when I type the name: "Take the outermost part of a robot into your hand." It worked twice because of Recursive Sentinel. The log and the table do not say it.
Added to 11: perhaps "comes off" does not mean a part that is taken into a hand; the card does not say.
**looked up:** no rule is wrong (replayed): what is taken into a hand does not come off. Told on the card and in the book since c934dcc02d

### ~~F12 WRONG: The name under the winner's picture lies on the edge of the sign and on the top of "YOU WON"~~
where: match 2, end, picture 137
did: ended the turn that won
expected: a name I can read under the picture
saw: "BULWARK-9" small and dark across the sign's upper edge, touching the letters of "YOU WON"
**looked up:** mended in c934dcc02d: the name is gone there, the sentence under it says who it was

### ~~R1 CANNOT TELL: the blue sign hides a yellow round mark next to my workshop~~
where: match 1, before the first turn, picture 004
did: held the bit of yellow that looks out at the sign's right edge, at 1178,245
expected: its explanation, as holding every other thing gave one
saw: nothing opened (picture 012); only a sliver of the mark is to be seen behind "Build robots, and bring their workshop to 0"

cleared up (point 1, picture 014): when the sign had gone it was the hook of the crane, not a mark.
**looked up:** he cleared it up himself: it was the crane's hook

### ~~R4 WRONG: the Joybuzzer card came down on the sign that was explaining their other card~~
where: match 1, their turn 2, picture 025-1
did: ended my turn and watched
expected: to read what "Mass-P..." does while its sign hung there
saw: the big Joybuzzer card lies over the right half of the sign: "Mass-P", "When they set", "each turn of theirs,", "with a part from the" are cut off behind it
**looked up:** mended in e888212c1a: the sign of the last card goes when the next is held up

### ~~R5 CANNOT TELL: how to go through with a program once its robot is chosen~~
where: match 1, turn 3, pictures 037 and 038
did: pressed Reroute Power, then my Subroutine Core
expected: the big button to turn green and say what will happen, as it did with "Build" and "Block"
saw: the robot is outlined yellow and the new numbers are shown (3 to 7), but the only button is "Put back", which is grey; nothing says what to press to run it

found out (point 5, picture 039): a second press on the same robot runs it. Nothing on the page said so.
**looked up:** mended in e888212c1a: "Run it" on the big button once its robot is touched

### ~~R6 CANNOT TELL: whether my Subroutine Cascade will break the Scout Drone, and again what to press to run it~~
where: match 1, turn 3, picture 040
did: pressed Subroutine Cascade, which now stands at 2
expected: every robot that will break to carry the cracked shield, and a button that runs it
saw: three robots carry the cracked shield, the Scout Drone (2 left, hit for 2) carries nothing; yet two pale new Tinkerlings are shown. The only button is a grey "Put back"

found out (point 6, picture 041): a press on the picture that hangs in the air runs it. The Scout Drone did break, so its missing cracked shield was wrong.
**looked up:** mended in e888212c1a, with a test: a lone drone that breaks was foretold to stay

### ~~R7 WRONG: the hanging part covers the power my robot would get from it~~
where: match 1, turn 3, picture 046
did: pressed the Joybuzzer in the yard, then my Subroutine Core
expected: to read both new numbers, as with the programs before
saw: the new 6 for the shield is ringed and clear; the ring for the new power is behind the Joybuzzer's nose and cannot be read. (Here the button does say "Weld".)
**looked up:** mended in e888212c1a: the new numbers stand before the part that hangs there

### ~~R8 WRONG: a press on my Subroutine Core took hold of the Joybuzzer that rides on it~~
where: match 1, turn 4, picture 057 (last turn the same place gave the attack, picture 048)
did: pressed the robot's shoulder at 1130,470, above the drone, to send it to attack
expected: the arrow to their workshop and "Send it", as in turn 3 at the very same place
saw: a sheet "Joybuzzer climbs down from Subroutine Core", with the drone outlined; it also covers my robot and their Joyful Walker
**looked up:** mended in c934dcc02d, with a test, pressed on the page at three sizes: a part is taken by its own sign, everywhere else it is the robot

### ~~R10 CANNOT TELL: how many cards a turn brings~~
where: match 1, turns 4 and 5, pictures 051, 064-2 and 064
did: ended my turns and looked at the pile and my hand
expected: one card, as at the start of turns 2, 3 and 4
saw: at the start of turn 5 two cards came (Heuristic Lance and Subroutine Core, pile 30 to 28); nothing on the page says why
**looked up:** known (P23): the hand is filled to six; the book says it and their hand's sign too

### ~~R11 WRONG: the sign of their last card stays up into my turn and lies over their robots~~
where: match 1, turn 5, picture 064-2
did: ended my turn and watched
expected: to see their new robots as they land
saw: "Skitterswarm" sign still hangs while the bar already says "Your turn"; the Tinkerling and the Joyful Walker in the back row are behind it, only the lower halves of their numbers show
**looked up:** mended in c934dcc02d: it goes as your turn begins, and not with the crane

### ~~R12 CANNOT TELL: why their workshop lost 4 although my attack was blocked~~
where: match 1, turn 5, pictures 066, 067-1 and 067
did: sent my Core with 6 power; their Skitterswarm (2 left) stood in the way
expected: nothing to reach the workshop, as the sign with the crossed shield beside "10" seemed to say "10 if nobody blocks"
saw: 16 to 12; I take it that what is left over of the power goes on to the workshop, but nothing said so before or after

found out (point 12, picture 078): the list "What happened" says it after the match: "6 goes on into their workshop".
**looked up:** known since the first round: what is left of a hit goes on; the list says it, and the number when pointed at

### ~~R13 WRONG: the ringed new numbers of neighbouring robots lie on one another~~
where: match 2, turn 3, picture 103
did: held the Joybuzzer over my Affection-Bot, eight robots standing
expected: to read what each robot would get
saw: the second Sparkbot's new power cannot be seen, the ring with the Bot's new shield 5 lies where it should be; other rings cover the neighbours' shields (the 1 beside the ringed 3)
**looked up:** mended in c934dcc02d: in a full row what a number will be stands in its place

### ~~R14 WRONG: the page stands still with "The server does not answer. Trying again." after I dropped my blocker~~
where: match 2, their turn 3, picture 108
did: pulled my Affection-Bot onto their Ironclad Foreman, let go, and at once pressed the big button
expected: the Bot to stand before the Foreman, then "Fight it out"
saw: the pulled picture with its red line stays frozen, the button reads "Let them through" and is dimmed, the bar says "The server does not answer. Trying again."; I cannot tell whether my block or my press counted

found out (point 14, picture 109-1): after some seconds it went on by itself; my block had counted.
**looked up:** the server was started anew under his feet: no fault of the game

### ~~R15 WRONG: the sign with the shield and "?" lies over my blocking robot~~
where: match 2, their turn 4, picture 118 (and 116: there the Crowd Marcher stood half behind my workshop's 29)
did: set the Crowd Marcher in the way of the Joybuzzer as the second blocker
expected: to see both pairs whole
saw: the pair in the back row stands right under the sign, which cuts off the Marcher's head
**looked up:** mended in c934dcc02d: the sign of who blocks hangs under the girder on a phone held sideways


## After each fight

### F

## Match 1: Regular, I Mirth, they Forge. Lost in turn 5 (5 turns each).
Asked of me: whether to attack with small robots or keep them as blockers; which robots to give up in front of two attackers of 13 each.
Stood: 40 v 40 at the start; 32 v 40 after turn 2; 17 v 35 after turn 3; 1 v 35 after turn 4 (my lowest); 0 v 14 at the end.
Knew the end from: turn 4, their attack: 26 coming against my 17, only both Crowd Marchers together left me 1. Turn 5 I counted my best at about 20 against 35 and played on without a chance.
Card I did not want: Affection Module. It does not let a robot built this turn attack, and I had no other use for making something ready. Sparkbot's sign for the same reason.
Turns with nothing to decide: turn 1 (one thing worth 2), and the end of turn 5.
My best turn: turn 5: Joyful Walker, all attack, Swarm Surge, all attack again: 35 to 14. It needed ten robots standing and three of theirs able to block.
Their best turn: turn 4: Forge-Cannon (11) on Foundryman beside a full Smelter Frame (13): 26 at once, my 17 to 1. It needed Foundryman standing since turn 3 with two free mounts.

## Match 2: Hard, I Bulwark, they Ethos. Won in turn 8 (they had 7 turns).
Asked of me: which robot to give up in which block, and what to do about the parts in the yard, which both sides took back again and again (two Logic Lances, two Riot Mortars, a Decoder Spike).
Stood: 40 v 40 at the start; 29 v 37 after turn 2; 23 v 25 after turn 5; 17 v 15 after turn 6, 17 my lowest; 17 v 0 at the end.
Knew the end from: turn 7, their attack: when I blocked with Bastion Frame their workshop went to 4, and I counted four robots that would each take 1 at my next turn's end.
Card I did not want: Repair Subroutine. In turns 7 and 8 no robot of mine was damaged and it could not be run. Workshop Sprinkler I put back before the match.
Turns with nothing to decide: turn 1 (Embankment was the only thing I could pay), turn 8 (Mortar Lieutenant and Sentinel Crane, then end).
My best turn: turn 4: Containment Recall sent Maintenance Frame back, I welded its two Logic Lances on Bastion Frame for 1 each and attacked for 9: Subroutine Core broke, their floor was empty. It needed Containment Recall, exactly 5 compute, a ready robot with free mounts, and their two lances on the frame.
Their best turn: turn 2: Scrap Salvo, Reroute Power and Heuristic Loop in one turn, Subroutine Core grew from 3 to 11 and took me from 40 to 29. It needed the Core built the turn before and three programs in hand.

### R

# Match 1: Regular, I Ethos, they Mirth. WON in turn 6 (the attack of my 6th turn)

- What it asked of me: clear a row of small robots cheaply, save programs for one turn so that each made the next cheaper, and send the Core while few could block. From turn 4 on: how to share parts out so that three robots carry about the same.
- Workshops, mine : theirs. Start 40:40. After turn 3 39:27. After turn 4 35:16. After turn 5 34:12. End 32:0. My lowest was 32, the last blow.
- I knew how it would end from turn 4 on: they left 13 and then 11 through unblocked, and had one damaged Walker standing against my Core with 8 shield.
- The card I did not want by then: Recursive Sentinel, 5 compute, in my hand from the first turn to the last; there was always something cheaper that hit in the same turn. Also the second Garbage Collector until they had parts on.
- Turns with nothing to decide: turn 1 (2 compute, nothing could be played or aimed). Turn 2 nearly so (Core, or keep the compute).
- My best turn: turn 3, 4 compute. Reroute Power on the Core (1), Subroutine Cascade for 2 on each of theirs (2, four robots gone, two new Tinkerlings), Scrap Salvo for 0 on one of those, their own Joybuzzer out of the yard onto my Core (1). The Core went from 3 to 13 power and all 13 went through. It needed: the Core standing since turn 2, three programs in hand, the Joybuzzer broken the turn before by my block.
- Their best turn: turn 4, Whirring Initiate and Skitterswarm: from one robot to six in one turn. It needed the Mass-Production Line from turn 2. In turn 5 the same again, up to thirteen, but they stood and did not attack.

# Match 2: Hard, I Mirth, they Forge. WON in turn 5 (the attack of my 5th turn)

- What it asked of me: how many robots to send out each turn, when nearly all of mine then stand exhausted while two big ones hit back; and which of their attackers to block with whom. The reckoning in turn 4, whether 29 was enough to let the two big ones through and still have everything for my own blow.
- Workshops, mine : theirs. Start 40:40. After turn 2 37:40. After my turn 3 37:31, after theirs 29:31. After my turn 4 29:25, after theirs 6:25. End 6:0. My lowest was 6.
- I knew how it would end from the blocks in their turn 4 on: they had sent everything but one robot of 6 shield, so 30 power against 25 stood ready for my next turn. Until then it was open: 26 power came at my 29.
- The card I did not want by then: Magenta Buzzer (two of them in hand at the end): "Only a robot with no parts can block it", and what stood free to block was mostly a robot with no parts; the other 2-cost cards gave more.
- Turns with nothing to decide: turn 1 (the Mass-Production Line was plainly the card). None after that.
- My best turn: turn 5, 6 compute. Whirring Initiate, Affection Module on the Crowd Marcher, a second Mass-Production Line, Sparkbot, then "Send all": 10 robots, 34 power, Linked Crawler and Crowd Marcher 13 each; Forge blocked the Crawler with 6 shield and lost 28 of 25. It needed: the Line since turn 1, the Crawler and the Marcher built the turn before and both alive.
- Their best turn: turn 4. Drudge from 5 to 10 power and more with parts at little cost (Ironclad Foreman's 2 less, Forge's own 1 less from the third part), a second Drudge, my own Joybuzzer sent against me, then 26 power in four robots: 29 to 6. It needed: the Forge-Cannon (11 power) welded for nothing in turn 3, twice, the second time out of the yard after I had knocked it off.

