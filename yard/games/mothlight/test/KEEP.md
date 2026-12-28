# What Mothlight's tests have to keep

Written on 2026-12-25, before the suite was cleaned (docs/yard/TESTS.md). A test here shows one of these lines, or it goes. Whoever
adds a line adds its test, and whoever adds a test names its line. Numbers like 5.145 are sections of docs/yard/BRIEF.md.

`R`: shown in `test/`. `C`: shown in `client/test/`.

## Promises

Each is one test over everything it is true of, not one for each card, foe or page.

1. `R` **A card does what it says.** Both sides of every card, in the hand of several fights: the damage, Block, cost, energy, Flame and cards drawn on its face are what the play then does, the cards that already lie burned counted, with foes whose rule halves, stops or splits a hit, and with cards that happen twice.
2. `R` **A foe does what its sign says.** On Regular and Hard, in every room: each blow shown is the blow that lands, the blow of the one who comes in included, and so is the number still to come.
3. `R` **An answer does what its lines say.** Every choice in the dark water, every answer; and one may always sail on for nothing.
4. `R` **The chart shows what is there.** Who waits, with what Flame, what they open with, and what a wreck holds, whatever the run takes on the way.
5. `R` **The same seed gives the same run;** a step never changes its input; a run written down and read again goes on the same. Whole runs, Regular and Hard.
6. `R` **No run stands still.** Whole runs come to an end; every card can be played or passed; no keeper can be waited out.
7. `C` **What is said of a card held is what playing it does,** in every fight: over the foe, over the others, over Pip, and on End turn.
8. `C` **End turn says what ending the turn costs,** that it wins, and what the lantern is left with.
9. `C` **A click never spends a card** (the owner, 2026-12-12). A card is played where it is let go or pressed, and a card for a foe on that foe alone.
10. `C` **Every action has a place under a finger** and is read before it is made, in a fight and on the road.
11. `C` **A run an earlier build saved opens and goes on,** in the middle of a fight too, and one it cannot open is refused whole.
12. `C` **Every page draws:** each card, relic, foe and stop has its picture and its place in the wiki, and no page throws or is blank.
68. `C` **The text tells what the page's signs say:** what a play leaves standing, the cards known to come next, what a win does to the lantern, what the lantern shows and its dark costs, what a rest heals. Whoever plays it as text judges its balance (5.174).
76. `R` **The Oilskin Bag's cards come first** in the next fight's first hand and add none to it, after a save too; one that has left the deck does not come, one that was upgraded does, and a win with an empty hand leaves the bag empty.
77. `R` **The Old Cork brings back the card the page names,** and names none where a Power stays in play, a card has burned or a foe digs it up.
78. `R` **The Harbour Wall hits the foe the page names, for as much,** and nobody where the Block stays.
80. `R` `C` **No cap on a great turn** (2026-12-28). Who comes for the fallen can be hurt at once, and what is left of the blow has gone on into each of them. The page says how much, before the card is let go.
81. `R` `C` **The lights spent at a beacon** (on trial, 2026-12-28, by the page's address alone) give what the press says before it, each light more than the one before, once a fight, and leave a dark lantern. No run without the trial has the press.
79. `R` **The Candle Snuffer gives a fallen foe's Flame once the card is done,** so every foe takes what the card said.

## Rulings of the owner

13. `R` A fight won on exactly 1 energy keeps the lantern lit; won on any other, the light goes out (the one rule of the game).
14. `R` The Buoy King gets up again if you hold exactly 1 as he falls. `C` The page says so beforehand.
15. `R` Who comes in after the first has fallen does not strike that turn, but for hard fights, which say so before (5.8).
16. `R` Nothing a run keeps gets better by staying in a fight that is won (5.160).
17. `R` No two runs in a row meet the same keepers and the same first fights, and the dark water asks what the player never met before what they have (the owner, 2026-12-27).
73. `R` Whom a run helped or robbed finds it again in a later act, once, and nobody else meets them (the owner, 2026-12-27: "You have to include pieces that, when you read them, they're connected").
74. `R` Whom a run helped is there at every cove after it, in every act: to be seen, for nothing, the last met first and three at most (2026-12-28: one run in four met anybody again as 73 has it, and every run rests).
18. `C` Undo takes back what was bought, taken, rested or answered until Pip sails on, and says where it leads (5.145, 5.196).
19. `C` What is picked up marks every place that takes it, and no other (5.148). A card for a foe is an arrow (5.137).
20. `C` The map comes over every page of a run and leaves it as it was (5.138).
21. `C` The title starts a run in one press, Regular or Hard; the lesson comes to nobody unasked and can be played to its end (5.147).
22. `C` In a list of cards the one pointed at stands large in a fixed place beside the list.
23. `C` "Why did I lose?" names a card that would have won (5.141).
57. `C` The game remembers a streak: how many runs were won in a row, on the title and as one ends (5.99).

## Bugs that a person met, or that broke a run

Rules:

24. `R` 12-22 Fireflies that draw as they burn, with Ash Moths: the turn never ended.
25. `R` 12-22 A deck burned down to one Moult, or with no card left that hurts, could be neither won nor lost.
26. `R` 12-22 A foe left alone at 1 health was let live for a hundred turns behind Block and fed the player (Mother of Bells, the Chorister, the Organist at Rest).
27. `R` 12-23 A locked Firefly gone at the turn's end broke the fight where the Verger then bled out.
28. `R` 12-24 Kingfisher on a foe with spines stopped the game.
29. `R` 12-22 Dawn Chorus felled two shapes of the last boss while the hand was still being drawn.
30. `R` 12-22 Letters Home and Twin Stars: a card that happens twice paid once, or doubled two.
31. `R` 12-22 "Each of your next 2 turns" was forgotten by a foe that had just come.
32. `R` 12-23 A Tide Clock's lost card and the dark's left 5 energy and 3 cards on turn 1; the Dark Lantern's holder paid for a dark that cannot be left.
33. `R` 12-22 The dark's Flame and an ambush's or an answer's added up to a first turn that killed.
34. `R` 12-23 First Light and Afterglow by the order they are played in, and the word for a halved number on the face.
35. `R` 12-22 The Star Chart's Soot joined the deck and no event told of it.
36. `R` 12-22 The Star Dial's sign counted an Exposed that would be gone; Swallow Flame's blow and a fallen neighbour's were foretold wrong. `C` 12-24 A foe that answers the last card showed one of its two blows.
37. `R` 12-23 The Effigy read Asleep while awake. The Tide Bell's locked hand was not true.
38. `R` 12-22 A named upgrade, a promised relic, the Reading Lamp and the Lamplighter's Fee were changed or passed over by an answer.
39. `R` 12-23 Flame promised for "each foe" of the next fight went to a keeper, and the chart counted it otherwise than the event.
40. `R` 12-23 More than half of all stops had one way on.
41. `R` 12-24 A Dark Lantern run was offered what needs a light.
42. `R` 12-23 A wiki line gave away a foe not met yet, or a number that was not the foe's own.
56. `R` 12-23 A hard fight was two of the bird the player had just beaten in an ordinary one.
58. `R` 12-22 What counts as 1 energy in a turn lit the lantern too, and three first players began every fight of Act 3 on 16 to 28 Flame. A beacon leaves one light; Leave a Light On is worth the same however long one stays.
59. `R` 12-24 A move that was lost came all the same: of what two Droplets joined into, of who came in under Dead Calm, of the hushed Buoy King once up again.
60. `R` 12-22 The Rose Window, broken by Bleeding, struck whole and ended a run.
61. `R` 12-24 Where words and deeds differed: Bleeding on the Albatross in the air, the Bread Thief by the printed cost, the Penny Clam and a blow set before, two marks counted as one, a foe's Flame counted as a mark, the Lamplighter's Fee, the Black Candle twice a turn.
62. `R` 12-22 Who came in as the turn ended opened otherwise than was told; one who came in as it began could not be hurt all that turn.
63. `R` 12-23 A hard room's share of health reached only foes of the hard kind.
64. `R` 12-24 A card could be aimed past the one who stands guard.
65. `R` 12-27 Act 1 held back rare things and what a deck is built on (a ruling).
67. `R` 12-23 The Gloam, felled, still strikes; three guests were not told.
69. `R` 12-25 The text named one target for all the blows after Look Over There, and the last hit Pip; said "your lantern is lit" of a win on the energy one had before its card was paid for; and "You draw Afterglow next" of a card The Whale takes first.
70. `R` 12-25 From a cove the next fight's health was told as of today, and foes grow by the night; a shop told the next fight's Flame by the lantern alone.

The page:

43. `C` 12-23 End turn went by an older hand: it said the cost without the card held, or a cost though the card held wins, and a press on it left the card out. 12-28 Nor what the dark after a win costs.
44. `C` 12-22 With 7 cards and more the hand was only names, and with 9 for the empty place of one lost to the dark; in the dark a card's words lay on its cost; a phone's small card promised what waits for an "if" or for next turn.
45. `C` 12-23 "I closed the page with 9 buttons and came back to 1."
46. `C` 12-23 The Everburning Lamp burned a card and nothing said which; a hand that is full said nothing of the cards it could not take.
47. `C` 12-22 On a small phone Undo lay over End turn, and one foe's signs under the next one's (that one `pnpm yard playable` shows on the built page).
48. `C` 12-23 A thumb on a lone relic opened the lantern; a card up took the presses meant for the rope and the boat.
49. `C` 12-22 A pile's cards could be looked at nowhere; the draw pile's order was given away.
50. `C` 12-23 A foe that died of its Bleeding was counted out of the row, so the next stood still and the last struck twice.
51. `C` 12-24 The words of the owner's text size changed nothing of the game's own.
52. `C` 12-24 A run left in a cove or on a choice and opened again stood on an empty page.
53. `C` 12-22 Three foes that came in at once were heard as two; at Fast the sounds were played quicker.
54. `C` 12-24, 12-28 The moth stood still for twenty seconds, or gone, as the sea's clock began again; and the relics of a boss undone and won again lay under a black sea.
55. `C` 12-22 A refused card gave no reason; a relic too dear, a card removed and a bed showed no price.
71. `C` 12-26 In a browser that gives no 3D picture a run opened on the chart stopped the page, and again at every "Go on".
72. `C` 12-27 The way out of the Whale was over between two slow frames, and its mouth stayed over the last page.
75. `C` 12-28 The lantern turned the last "?" of a chart, and the page stopped.
66. `C` 12-22 A Power in play was read out in the engine's words.
