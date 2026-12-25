# The match: she against a captain

The other side is a captain and not a list of moves. He has a great ship like hers, turns as slowly, has six bays, five cards, three orders and a deck built like a player's, and the same rules move both. You lose by being outmanoeuvred, and you can see afterwards where.

What makes that readable is weight. Where a ship of that mass can be in two turns is a narrow cone, and both sides see it. Torpedoes on their way, ships out, guns loaded on one side: all of it lies open. Hidden is one small thing worth guessing: which way in the cone.

## The rules that are new

1. **He orders first, in the open.** At the start of a turn he has laid his cards, sent his ships, said whether he fires. You see all of it on the board and then give your orders. Everything he ordered happens when the turn ends, exactly as shown.
2. **One order of his is sealed: whether he swings, and to which side.** Where he goes this turn is certain, because he ordered it a turn ago, and is drawn like her own way. For the turn after stand three pale outlines: ahead, port, starboard. When the turn has ended the right one is certain. He does not know your swing of this turn either: he ordered before you did.
3. **Armor.** What reaches one side of a great ship in one turn is added up, and the first of it does nothing: 2 on each long side, 4 on the bow, **0 behind**. The rest hits what lies in the bay it meets, or the hull if that bay is empty. So things have to arrive together, on one side, and whoever gets behind somebody has them. The same for her.
   **A bow wears.** The owner, 2026-12-23: "successive damage to the front should strip armor." In every turn in which the plates of a bow stop something, one of them is gone for the rest of the match: 4, 3, 2, 1, 0, his and hers. One a turn, however much came (`RULES.strips`); it is off from the next turn on. What Seal the Bays stops leaves the plates whole. Before, a captain who kept his bow to her could be shot at for ever.
   **Both fall in one turn:** she holds together with 1 hull and he is beaten. He is judged before his guns go off; she, lost by then, still goes and fires.
   **With five ships out** one more can be laid: it waits in its bay, takes a shot there like anything that lies in one, and goes when one of the five is lost or comes home.
   **What could be brought to a side of his** is there for whoever points at that side (`brings(state)`). On Hard nobody says it unasked: finding it is the game.
4. **The ram.** A great ship is not crushed. A bow that goes into a side or into the back takes 5 off that hull, past any armor, and costs the one who rams 1. Bow against bow both have rammed, and nothing else comes of it. (At 3 each it was a trade she won against every lighter captain.) Whoever rams has lost all way and lies still the next turn, and no Full Burn helps him (23 December: with it a second ram came before a swing of hers could be done). (At 6, and with nothing after it, he rammed her again the turn after, and a match was over on turn three.) The one that was hit is shoved a space, and the one that rammed stands. Under the upgraded Full Burn it does not stand: it follows and pushes on, a space at a time, 2 each, past any armor, bow against bow as well (23 December; the deck of the ram had no turn that makes one laugh). Then it lies still like any other.
5. **Great guns** go off as both ships go, each at the first thing past its bay within four spaces. What is loaded can be seen, so nobody lies beside a loaded side of their own will.
   **A bow has a tube**, hers and his (the lead, 23 December). One Torpedo a turn can be laid there; it leaves straight ahead when the turn ends, and bow against bow it hits at once. It is no bay: no gun, no ship, no Pod, no blow reaches it. Before, two ships that lay bow to bow had their guns past each other and Torpedoes that could only leave sideways.
6. **Small ships** of his are the same cards as yours, with the same numbers and the same hull. Flights take out torpedoes and flights, his too. Whoever knows their own deck can read his board.
7. **A match lasts eight to twelve turns.** After the twelfth he breaks off. With half his hull gone or more he is beaten, and that is a won match; if not, he gets away: no loss and nothing to take. (Before, six of ten matches against Long Fuse ended with nothing.) **With none of his ships out he does not hold out until then** (`RULES.breaks`, 24 December): when a turn ends so and he has half his hull or less, he breaks. The captain at the end of an act has no such line, does not leave; from the twelfth turn on a small ship of his joins him every second turn.
8. **Fair.** He sees what you see: not your hand and not what you will draw, but your deck's list, as you see his. He never gets a turn that could not have been foreseen from the board.
9. **After a match one can go back over it**, turn by turn, with his sealed orders open.

Later, when this stands: at half her hull a great ship loses the bay that was hit last until it is mended; an order that braces (armor counts double this turn, nothing leaves a bay the next); ground that matters, thick plates that stop a torpedo in act 2, the pull of the planet in act 3.

## Who he is

A captain is five things: **a hull, a deck, parts, a temper, how far he looks.** The temper is weights and not a script: one wants to ram, one never closes and lets flights work, one saves torpedoes until all of them arrive in the same turn, one shows only his armor and shoots at long range, one hunts the ships that are out. His name says it. Hard is a captain who looks as far ahead as a good player does; on Regular he looks one turn.
The twenty-one of them are data, `play/grid/shadow/captains.mjs`; `asks` says in a sentence what each wants of her, and his hull is in `tuning.mjs`. Act 1: Headlong, Long Fuse, Full Side, Interceptor, Held Fire, Sealed, Ambush, and The Carrier at its end. Act 2: Mine Belt, Close Escort, Long Range, Boarder, In and Out, Spearhead, and The Salvo. Act 3: Twice Over, Dead Stop, Blind Side, One Pass, Closing In, and The Other One.

**One knows him by how he moves** (the lead, 23 December). Until that day nearly all of them came down the lane beside hers for three turns and differed by their cards. Now each has three things that show at once, whatever he draws:
- a **wish** (`wish` in his temper, `play/grid/players/wishes.mjs`): his bow looks at her, he lies across her way, his flights stay home. It is worth so many tenths of a hull to him and is never an order: where a move costs him more than that he leaves it.
- **then**: he lies in wait, and from a turn on, or as soon as she is near enough, he has another temper. Ambush: he went along beside her behind his rubble and got away in 13 of 14 matches (23 December); now he waits beside her way and comes out, and got away in none of 14.
- **nerve**: how far he counts on her going on as she goes. Without it he saw that he could ram her and did not, because she might swing. Headlong has half. That is what makes him worth reading: he commits, and she can answer.
- a **place** to begin from which the wish shows on the first turn: Mine Belt crosses before her bow, Blind Side begins behind her, Boarder comes in from the side, Dead Stop lies across.

**No two of act 1 begin alike to somebody who only looks** (the lead, 23 December). Side by side on the page, four of the seven came from the same corner with the bow toward her. Now, from the first turn: Headlong far off to one side, bow on; Long Fuse before her to one side, going her way, two rocks near him, two flights of Drones out; Full Side near by to one side and a little ahead, his bow toward her way, two flights of Drones out, and he turns in beside her at once; Interceptor far off on the other side with a patrol out; Held Fire across her way; Sealed bow to bow; Ambush behind three rocks. Whoever adds one gives him a place none of these has.

**Whoever wants to be beside her has to close** (23 December). Full Side and Sealed lay beside her eight to ten spaces off for up to eight turns, out of reach of each other, and were gone after turn twelve: 5 and 6 of 16. With more `pull` in their tempers it is 1 and 3 or 4. A last manner for a captain who has lost half his hull was tried and left out: he lives about one turn longer, and nothing changed.

**With his last ship gone it is over, or he turns on her** (24 December). Whoever felled every small ship first had three turns with him alone at the end, and in one of four he gave no order. Two causes. Every plan in which he was lost or the clock ran out had the same number for him, and each order costs a little, so the shortest plan was the best: cards in his hand, guns loaded, and nothing. And she lay before his bow, five to nine spaces off, where none of his guns reaches. So: with no small ship left anywhere he thinks as if his hull could not end, wants to meet her, rams, and does not hide behind Seal the Bays (`LAST` in `players/captain.mjs`); and with none of his ships out he breaks at the line in his hull bar at once. Alone, that new mind ended the passing and left 2.9 turns; without armor from then on it was 2.3, losing 2 hull a turn 2.2, with Bow Thrusters 2.9, and the line 2.0. The line was there already and is the plainest. It asks for none **out**, not none left: with a Tug in his hand and guns in all six bays he held out for seven turns.

**What he has goes at her, in every second turn or more** (24 December). Long Fuse and Full Side turned nothing on her: from the second turn on a ship of theirs was at her in 11 and 7 of 100. It was not their mind first. Full Side lay ten spaces beside her and Long Fuse eight before and eight aside; a Corvette goes three, so each needed two or three turns in the open and was broken there. And one laid on the far side of his own hull never came round it: the only place he thought of was the one nearest to her, and there it stood already, against his own side. Now:
- **Two flights of Drones are out from the start.** With a Corvette and a Guard Flight they are his four small ships, where it was three Corvettes and a Pusher (Full Side) or a Frigate (Long Fuse, who also has a Gun for one of his Torpedoes). No more hull and no more orders. Drones go five and hit for 1, so they go at her in the first turn, and she pays with an order or a ship more than with hull (none lost in turn one in 800 matches). Two Corvettes out in their place were at her less often and cost half a hull more: at her stern each hits for 2.
- **Where he begins decides what they cost.** Level with her they were at her stern in the second turn, where no armor is, and Full Side cost 1.0 of 12 more than before.
- **`press`** in his temper: what his small ships are worth to him by how soon each can hit her, whatever her armor stops. Whoever has it brings a ship round his own hull. **`once`**: he has no small ship work twice. Without it they cost 0.3 and 0.1 more.
- Full Side comes for her from turn seven and not five: with one space more than she makes he rammed her side in turn five in one match of seven.

Now a ship of theirs is at her in 68 and 48 of 100 turns from the second on; they last 5.8 and 5.6 turns where it was 7.2 and 6.7, and to the strongest player they cost 0.28 and 0.24 of 12 more (0.2 either way; `play/grid/shadow/COUNTS.md`). Met again in act 2 both are as they were: the same place, no Drones. That was the last word on Long Fuse. Full Side's guns came after it:

**Full Side's guns come to bear** (24 December). In forty whole runs he took 0.4 of 12 and his guns nothing at all. He lay eight beside her until turn four, and his guns go off by themselves at five from middle to middle and on Fire at six. One space decides it: the same match begun at five, six and seven beside her cost her 2.9, 0.5 and 0 by his guns. So:
- **He begins with his bow toward her way**, five ahead and eight aside, orders his swing in turn one and lies six beside her from turn three on, the same way. The seed turns that place over and does not move it (`fixed`), or two matches of three would be another match.
- **`side`** in his temper: every plan of his begins with the swing that lays him beside her, once there he swings no more, and his small ships go only at the side he looks at. A long side's armor stops 2 a turn and no more. Two flights of Drones use it up, and each gun behind them brings all it has. That is what Full Side and his Drones are to each other.
- His deck has five Guns and a Close Gun, a Corvette, a Guard Flight, Seal the Bays and a Grapple. No more hull, no more small ships, no more orders.

**The way out is turn one, and one sees it.** He lies there with his bow toward her way: whoever swings toward him then runs into his side as he turns, 1 of hers for 5 of his. Whoever goes straight on has two turns to put small ships on that side: three or more there by the end of turn two and he costs 0.7, one and it is 2.4. Whoever swings away gives his guns her stern, where no armor is, and pays 6.3; his box says so before she orders. Begun already alongside he cost no more, but then a swing either way was worse than none (4.0 and 6.1 for 1.4), and there was nothing to steer: left out.

What he costs now, in 594 matches as whole runs bring her to him: 1.3 of 12, 0.8 of it by his guns, where it was 0.9 and 0.2 in the same ones; 5.3 turns, 1 match of 28 lost, nothing in turn one. In act 2 he is as he was.

**From turn five on he comes for her** (the lead, 23 December: "a match has to end with somebody broken"). A third of all matches of act 1 were ended by the clock, 25 to 54 of 100 with every captain but Headlong. A second temper alone did little: he goes as fast as she does, and of two that are as fast the one who runs is never met. So a captain has `chase`, a turn from which on he makes one space more than she does, and `then`, what he wants from that turn on: Held Fire brings the side he has saved, Sealed opens his bays, Interceptor follows his small ships in, Full Side lies alongside (from turn seven since 24 December), Long Fuse and Ambush turn in. His box says it from the first turn, and the outlines of where he can lie reckon with it the turn before. He comes within her reach too. Mine Belt does it from turn seven. More hull does not make such a match dearer but longer: Long Fuse at 16 hull is ended by the clock in a third, at 13 in 6 to 17 of 100. Counted on seeds nobody chose by, 16 matches each with the first deck (23 December, 08:20 UTC): ended by the clock in 0 to 6 of 100, Interceptor 12, Long Fuse 6 at 13 hull. 15 turns instead of 12 would do it as well and was left alone.

**Whoever comes for her does not leave over the edge** (23 December, found by hand against Mine Belt). A match also ends when the two are more than 26 spaces apart, and to him that was worth about nothing, while every space she was off cost him: so the more he wanted to come, the sooner he ran out of the match. On turn ten both were nearly whole and he was gone. `away` in his temper is what that costs him now, and all who have `comes` have it.

**Two ships wait in his bays and no more** (the lead, 23 December, after a fresh player saw "waits" in all six at once). With five out a sixth waits until one is lost. It was worth something to him however many waited, so he laid all he drew and had no bay left for a gun or a torpedo. Now the best two count and every further one is a loss (`waits` in tempers.mjs).

**The captains of act 3** (letters 15 to 18 of the lead, 23 December). Each has strong ships of his own kind and the parts to keep them out, Deck Guard and Second Hangar: either alone did little, both together make him hard. Nobody has an upgraded Destroyer: it took a match alone. One Pass goes by her once and stays away afterwards; Close Escort in act 2 lies beside her; The Other One has strong ships of his own beside what she left.
**Four of them nearer to each other** (letter 32, 23 December; 90 matches a row, the same 90 decks with the hull she had there, 0.3 to 0.4 either way). The test players had Twice Over at 4.7 of 12, Blind Side 4.6, Closing In 3.5, Second Pass 2.3, Dead Stop 2.0. Twice Over with plain Bombers instead of bettered ones, all of them: 3.5 where he cost 3.9 on my decks; only the one that is out: nothing; without Long Tanks 1.7. Blind Side with his Bombers and the Corvette that is out plain: 3.1 for 3.7; without his Second Hangar nothing changes. Dead Stop has a Railgun that comes on turn three and hits from turn six: 2.5 for 2.0, for his guns reach nobody who stays away from him. Second Pass had Bow Thrusters for an hour (2.8 for 2.6 on my decks), and on the players' 450 matches they worked backwards: 1.9 for 2.3, his matches longer and he away in 11 of 90 where it was 3.

**A second pass** (letter 34, 23 December). He does not make one. Seen turn by turn: he goes by her at all in 2 of 20 matches with the Thrusters and in 5 of 20 without, for her torpedoes and her bow break him on the way in, 10 to 16 hull in one turn, or he swings off first; and from turn five on he lies 10 to 17 spaces off, as slow as she is, with guns that reach four. In 336 matches with 18 settings he came by a second time in two. It is the ways and not his temper: once past her he needs two swings, three to four turns, she has gone on by two a turn, and then he gains two spaces a turn on her. From the place he begins at he can be beside her again on turn nine at the soonest, and two of three of his matches are over by turn six. What was tried: a wish to be behind her, no wish to be gone, a start at 11, 13 and 14, the mass beside the place where he passes her (there a swing comes at once), Bulkheads so that no turn breaks him (he lives 7.5 turns and costs 5 to 6, and stays beside her), and a way across her bow (she rams him). Whoever wants him to come twice has to change the ways and not the weights. So he is **One Pass** again (letter 35): he begins at 14 and has a wish of his own, `past`: against her way, in the lane beside hers, and on. The wishes he had, `gone` and `along`, were both better served by swinging off. Ninety real decks: 2.9 of 12 (0.4 either way), 6 lost, he goes by in 41, and in 30 more she breaks him while he holds his course; where he goes by he costs 3.9.
**An end shows what he brings** (letter 22, 23 December: "a match costs what each side has out in turn 5"). The Other One begins with Fighters and a Frigate out, The Carrier with Fighters (Patrol and Standing Escort, and both can be won from them). The Other One: 4.4 where he cost 2.4, the Escort still a Corvette. The Carrier, on 96 decks and seeds: 2.9 with neither, 3.7 with the Patrol, 4.5 with both, which was too much for the end of act 1. Without his Long Tanks the Patrol gives nothing (2.1). His Destroyer came back to The Other One with it. What had made him light was not only that it was gone: her torpedoes run on over what they break and turn, and take 10 to 11 of his 16. The Salvo costs 4.5 by the new Spread alone; with an Escort 5.2, so he has none. Of those on the way through act 3, Twice Over begins with Fighters and Bombers out and has Long Tanks, and Blind Side begins nine spaces behind her, not twelve, with a Corvette out (letter 27). Dead Stop begins across her way with a full side of guns loaded (`loaded`), and has a Throttle, so that he can do what he is called after. Second Pass goes by closer and has a Gun Deck, so that his guns go off as he passes. Closing In begins with two Frigates and a Minelayer out, and from turn five he is the faster one.
What makes a match there long is not his hull nor where he begins. Five of them with 24 hull lasted 6.6 turns for 6.0, five spaces further off 6.3, more careful or with more Guards 5.8 to 6.3. It is one turn: about turn five both lie side by side and he loses 5 of 16 at once, half of it to torpedoes that leave the bay and strike in the same turn. A limit to what one turn may cost makes it longer (6 hull: 7.0 turns, 5: 7.4, 4: 8.0) and costs her the same. A big turn is the best thing in the game, so only one of them has it: **Dead Stop has Bulkheads**, 5 a turn, and one has to wear him out (7.4 turns; with Side Plates 5.3). Hers to take from him, and worth about nothing to the best player (2.7 with them, 2.4 without, eight captains): a part for whoever fears the big turn.

**A worn bow** (the owner's rule of 23 December; all 21 counted with it and without, 10 to 12 matches each, give or take 1.3). Nobody becomes harmless: all but Interceptor cost within two hulls of what they did, up or down, and all of act 3 a little less. The two that send ships at her bow became dearest, for hers wears too: Interceptor 8.4 for 5.7, Spearhead 6.7 for 4.8, and about twice as much came through her bow. Sealed has an idea of his own from it (`fresh` in wishes.mjs, 16 matches): with four plates on it he shows her his bow in 58 of 58 turns, and once it is worn a long side in 72 of 118, for those do not wear. He is sealed in 79 of 176 turns, and what Seal the Bays stops leaves the plates whole.

They use their Engine Telegraph and Bow Tugs too, which the search had never tried.

**What somebody who knows him does on turn one** (23 December, counted: the same matches with her first swing left out, toward him or away from him, 7 to 10 of each; the numbers are what each cost her of 12, in that order, give or take 1.2). Where the three are alike he does not ask it on turn one. The seven of act 1 were counted again when bows wore and guns could be loaded again, 14 to 16 of each.

| Captain | His first three turns | Turn one against him | straight, toward, away |
|---|---|---|---|
| Headlong | Far off, bow toward her, nothing between; swings into her way on turn three | Straight on. Swing toward him on turn three, when he has ordered his, or hit his bow: it has two plates | 4.3, 3.1, 3.2; in turn three 4.6, 2.3, 4.8 |
| Long Fuse (24 December, 80 each, 0.3 either way) | Before her to one side, going her way; two Drones go at her at once, slow torpedoes first | Break the Drones, and flights at home for the torpedoes; with the Magazine each turns toward her once, so swinging away alone does not do it | 1.8, 2.2, 1.6 |
| Full Side (24 December, 100 each, 0.3 either way) | Bow toward her way from the side, two Drones out; turns in at once, lies six beside her from turn three on with that side loaded | Swing toward him: she runs into his side as he turns. Or straight on, with three small ships on that side by the end of turn two. Never away from him | 2.1, 1.2, 6.3 |
| Interceptor | Far off, bow toward her, one patrol out and all else at home | Swing away and lay guns; send nothing out alone | 8.1, 6.9, 5.4 |
| Held Fire | Goes slowly across her way with a full side | Swing, either way: never come past that side | 2.5, 1.9, 0.9 (he keeps 1.9, 4.9, 8.1 of 10) |
| Sealed | Straight at her, bow to bow; then beside her, with the side to her that has the most plates | Straight on: bow against bow costs each 1, and his wears. Keep what is strong for the turn after he has sealed | 4.3, 7.4, 5.4 |
| Ambush | To one side behind three rocks, bow toward her way; comes out from turn five on | Straight on, and no swing in turn three either: he has to come to her | 3.3, 5.0, 1.9 (he keeps 4.4 of 8); in turn three 3.1, 4.5, 4.3 |
| The Carrier | Two Shield Ships stand before him while his flights go out | Swing toward him: the Shield Ships cannot keep up with a bow | 8.1, 6.3, 8.3 |
| Mine Belt | A mine lies on each way she can take, with a gap beside it; he crosses before her bow and lays more | Swing, either way, and look first which mine lies there; straight on is the dearest | 4.3, 1.1, 1.8 (23 of each swing, 14 straight) |
| Close Escort | His ships stay around him | Not toward him: let them come out | 1.1, 2.9, 0.7 |
| Long Range | Goes beside her, out of her reach | Swing toward him, inside four spaces | 3.6, 1.6, 4.3 |
| Boarder | Comes in from the side to lie beside her | Straight on, and keep the bays on that side full | 2.6, 4.7, 5.6 |
| In and Out | Passes wide, flights out one turn and home the next | Not toward him | 2.1, 4.9, 1.3 |
| Spearhead | Down her own lane with two Frigates | Swing away, out of the lane, and come at his back | 3.1, 3.1, 1.4 |
| The Salvo | On one side of her, two Launchers on the other | Counted before the Launchers stood there | |
| Twice Over | Keeps all of them with him until they go together | Swing toward him, at the bays | 5.4, 2.4, 7.9 |
| Dead Stop | Crosses her way slowly, side to her | Swing away and pass behind him | 3.4, 4.3, 1.4 |
| Blind Side | Behind her from the start | Swing, away rather than toward | 3.1, 3.4, 2.3 |
| One Pass (Second Pass until 23 December, 18:55) | Comes at her against her way, in the lane beside hers, and holds on past her, on turn three to four | Straight on and everything at him as he goes by; or swing at him on turn one | see "A second pass" |
| Closing In | Comes nearer every turn, Bow Thrusters on turn three | Swing, either way, before the mines lie there | 4.7, 2.0, 2.3 |
| The Other One | Comes for her side with all she refused; on turn five his Bulkheads close and he is the faster one | No swing helps on turn one: look at what he carries, and hurt him before turn five | see "He lives through the first blow" |

**The Other One carries what she left** (the lead, 23 December). `play/grid/shadow/left.mjs`: the run keeps all she was offered and refused (`left`), and he has it, on the map from the first stop of act 3 under "What she left", and more of it with every stop. All her refused parts work. Of the cards the newest fourteen, but not blindly: most of what a good player refuses does nothing alone (Decoy, Guard Flight, Hold Fire, Swing Now), and with the plain newest fourteen he cost her 0.9 of 12. So nine of them take hull by themselves, the newest nine of those, and what lives off other cards comes only when he has three of those; what is missing comes from the deck she began with. Counted against the decks runs had when they met him: 4.6 of 12 and lost to in 2 of 16 for whoever chooses best, 6.0 and 6 of 24 for whoever takes every part.

**His third way: the ship she lost last** (letters 46 and 47 of the lead, 24 December: "he is the one villain of the game"). `otherLost` is a captain of his own beside `other`: the same body, mind and hull, but the deck and the parts of the last run that was lost count as the newest of what was left lying, and what she leaves in this run comes after them. The shape of `left.mjs` stays, so nine cards take hull and no more than two are alike; the twelve cards every ship begins with come last as ever, or a ship lost at the third stop would make him a man of starting cards. He stands in the draw of the last end only when the run was begun with a lost ship: `start(seed, hard, { deck, parts })` in `run/road.mjs`, `ROAD.heirs`. From the 36 doors, 72 matches each, with twenty ships that were lost in acts 1 to 3: 7.4 of 12 where `other` takes 6.9 (0.6 either way, door by door), 21 lost where he beats 12. It is the same whether the ship went down in act 1 (7.8), 2 (7.0) or 3 (7.4). Should he be too heavy, turn `CARRIES` and not his hull.

**He shuts, the way that is most his own** (`shuts`, called Ice Wall; the lead, 24 December: "it is what every map shows him doing"). The rule is `play/grid/shadow/ends/shuts.mjs`: when a turn begins it is settled and seen where up to three plates of two by two spaces come to lie, in the middle of the open room between the two and across the line from one to the other, and when both have gone that turn they lie there, before any bay opens. They are rubble like any other. Nobody is hit by them: where somebody lies, or where a great ship has gone (`wake`), that part of a plate stays away. So the lanes stay open and the field does not fill: ten to thirty spaces of ice lie there at a time. Where the two lie side by side there is no room and none comes.

With the ship and the deck of `other` he cost 8.4 of 12 on forty real decks and beat her in 12 of them: from far off nothing reached him, and near him his Ram did the rest. So two of the four plates of his bow are gone when he meets her (`WORN`), he has 16 hull and a deck of his own for near fights. Without the Ram he was then too kind, and one round was made of what he does (the lead: "let it come from what he does, not from more hull"): his ships waiting behind the ice until turn five, the Ram from the start, the Ram from turn five on, and both. He gets it on turn five, told like his Bulkheads by a sign that stands on him two turns before, and from then on he comes through his own ice (`wish`, facing and meet).

What he costs, against `other` on the same rules and the same forty decks: 6.3 and 6.5 of 12, lost in 6 and 10 of the forty, no match ended by the clock (0.7 either way). Before the last change he had nine turns of 8 hull or more in forty matches, `other` three. In two of the nine his small ships at her bow took 8 and 11 on turn five, and nothing simple on turn four brought that under 8 in the second. So bolting the two parts on takes two of his orders (`later.takes`), and his ships work twice less often in the turn in which he comes; what the next turn can bring (`later.mjs`) reckons with it. Now there are three such turns in forty matches, and one order on the turn before is enough for each: a swing (9 to 6), a card more in a bay (12 to 7), and not to swing across his torpedoes (8 to nothing). Fewer Bombers in his deck made him no kinder (7.0 and 7.9).

On decks of one plan, 36 matches a plan, before that last change: flights 5.4, torpedoes 6.6, guns 7.8, the ram 8.7, strong ships 9.3 (0.7 either way); `other` 5.2, 4.5, 6.6, 5.5, 7.8 with twelve each (1.3 either way). So he is hard for strong ships, which the ice slows, and for her ram, and flights, which go over it, have it easiest. Until he had the Ram he was hardest for torpedoes (7.0 over three of his forms), and that is no longer so.

**He lives through the first blow** (letters 36 and 37 of the lead, 23 December: "What is missing is a last captain one fears"; "what grows, grows from turn five on"). The strongest player met him in 36 runs, always with 12 hull and always with a Magazine, and lost once. He did not die of what he lacked: on 24 other decks one turn, the fourth to the eighth, took 8 to 20 of his 15 hull in 18 matches, nearly all by torpedoes and close to half of it launched in that same turn. So all that came to him on turn five came too late. 108 matches from those 36 doors, hull a match and how often she was lost: as he was 3.2 and 3; faster than she is from turn five, and set on closing, 3.2 and 7; with a Magazine besides 4.1 and 9. On 30 other decks: all his cards bettered from turn five 3.7, a Frigate+ and a Destroyer more 4.3, where he cost 3.6. With Bulkheads from turn five (no turn takes more than 4) and 15 hull 5.8 and 18; with 16, as he is now, 6.4 and 22, 0.7 of it before turn five, 9.3 turns; with 17 6.4 and 24. She has Bulkheads herself in 29 of the 36, so what decides is in how many turns each of them is hit. Being faster does not bring him nearer: he goes past her on turn five or six and comes round, and is near her or coming nearer in 47 of 100 turns, as before; it only makes the match a turn shorter, and his sentence says no more than that he is the faster one. They close on turn five and not before, so there are four turns in which a blow still counts whole; it is told from the first turn (`later` in `captains.mjs`), at his ship from turn three, and a part of that name that she left lying he has only then.

**A Grapple closes, and holds from the next turn** (letter 40 of the lead, 23 December). It held at once, and whoever had none of her ships out had no answer: a hold that takes 3 or more of her had one in 44 of 81. Now the held ship still makes the way of the turn in which it closes, and what she lays then can reach the Grapple before he rams: 46 of 54, and 49 of 50 with the ships she has out (120 matches of act 1 each way, with his real orders in between). Captains lay it less often, 0.5 times a match where it was 0.8. Headlong, Full Side, Sealed and Closing In got back in something else what they lost by it (captains.mjs says what); on the decks of the later runs the five of act 1 who bring one cost 2.5, 1.7, 1.6, 2.0 and 2.4 of 12 now (Headlong, Full Side, Held Fire, Sealed, Ambush; 20 matches each).

**Mine Belt lays them where she goes** (letters 36 and 38 of the lead, 23 December: "a mine belongs across her bow where she will be in two turns, and his next one where she goes if she swings"). He cost 1.1 of 12. Going her way his bays look to his sides, and of 8 mines a match half a one lay where she would be. Across her bow three bays look at her, and his player has a wish for it (`belted` in wishes.mjs): whichever way she goes, a mine lies there within three turns. Then he cost 3.3 to 3.4, and still any swing on turn one solved him: 0.3 of 12, for from eleven spaces off to her side nothing he lays gets before her again. Three things did not mend that: coming for her from turn four, a denser belt, and Minelayers sent ahead of her (they go three spaces a turn and she goes two, so their mines fall beside her). What did: `laid`, mines that lie there before anybody has moved, one on each way she can take, and his Bombers+, which reach her where no mine does. 90 matches on decks of act 2: 2.9 of 12 (0.35 either way), 3 lost, 7.8 turns, 1.7 of it by mines; a mine lies before her in 76 of 100 turns. Begun four spaces nearer he cost 4 to 5 after a swing. Still so: after a swing on turn one about half of the matches are ended by the clock.

**What a captain does with his ships** (letter 24, 23 December). Close Escort went past her against her way, eight spaces off, and kept four ships at home to guard him: 1.8 of 12. A Repair Ship or a Corvette+ more beside him gave nothing (2.1, 2.2). Beside her from the start, with a temper that sends them, he costs 2.7 with two hull less. Before a captain gets more, watch whether what he has comes to her.

**His sentence is a promise** (letter 29, 23 December). A stranger read "He comes straight at you, to ram" and met a Headlong who went past her and then sailed on before her, his back to her, until the clock ended it. Hurt and with a worn bow the way round was never worth it to him within the turns he looks ahead. From turn four on he comes for her now, as six others of act 1 do from turn five, and wants his bow on her: his back is to her for two turns at most in 40 matches, and he costs what he cost. A captain who goes away for turns on end needs another temper or another sentence. All 28 were counted against their sentences that day (16 matches each, distance, bearing, speed and ships, turn by turn). Six did not hold: Dead Stop went as fast as she does (he has a Throttle now), Interceptor's flights were out in 43 of the 48 turns in which no torpedo of hers ran, Long Fuse was near in half of his turns, Held Fire was slow in a third of his, Spearhead had a ship before his bow in 60 of 100, Full Side lay beside her in 63. Those five say now what they do.

**Whoever is met an act later has grown** (letter 24, 23 December). Where an act has too few captains for its map, those come whom she has not met in the act before. With the deck and hull of act 1 they cost her 0.5 to 1.3 of 12 in act 2. Now each has a later form, `again` in `captains.mjs`: one part more that belongs to his trick, four cards bettered, and a sentence that says what is new. `ROAD.again` names it, `run/road.mjs` asks once, when an act's map is dealt; a map that was dealt before keeps whom it has. Each on decks of act 2, 160 matches (Before: 48 others; Headlong with 10 hull, now 11):

| Captain | New | Costs her | Before |
|---|---|---|---|
| Headlong | Throttle | 2.3 | 0.8 |
| Long Fuse | Bow Thrusters, begins 8 ahead and 8 aside, no Drones out | 2.0 | 0.7 |
| Full Side | Side Plates, begins 7 beside her and level, no Drones out | 1.9 | 0.5 |
| Interceptor | Long Tanks | 2.7 | 1.3 |
| Held Fire | Gun Deck, begins nearer | 2.3 | 0.8 |
| Sealed | Bulkheads | 3.0 with 12 hull, now 11 | 1.3 |
| Ambush | Standing Escort, begins nearer | 3.1 with 13 hull, now 11 | 1.0 |

More hull gave Long Fuse, Ambush and Held Fire nothing (12 to 14, 13 to 15, 13 to 15). What did: a part that brings his own trick to her, and where he begins. Full Side's guns go off within three spaces, five from middle to middle; from ten away he never came there, and two or three loaded guns stayed silent the whole match. At six they go off in turn one at whoever does nothing, so he begins at seven.

**On Hard a captain can have one thing more** (25 December): `hard` in `captains.mjs`, dealt on Hard only; Regular and act 1 stay. It is to ask something of whoever looks ahead, and is never more hull. Costs of 12 for the strongest player / for one who sees this turn only, 40 matches each (Headlong 36 to 39) on decks of whole runs; what was tried and left out is in `COUNTS.md`.

| Captain | New on Hard | What it asks | Costs her | Before |
|---|---|---|---|---|
| Headlong | Begins right before her bow, 15 ahead | he is there in three turns, and she has to have turned by then | 2.1 / 2.2 | 1.4 / 1.4 |
| Long Fuse | A Guard Flight out from the first turn | it takes her first hits: send something small first, and what is strong after it | 3.0 / 2.9 | 1.7 / 1.4 |
| Full Side | Breakers come from ahead | her way lies between them and his guns | 2.7 / 3.1 | 1.1 / 1.7 |
| Held Fire | Begins nearer, with three Grapple+ | whoever is held cannot leave before his guns go off | 2.4 / 3.0 | 1.0 / 2.0 |
| Sealed | Two Boarders | flights stay at home for them while he is shut, and are away when he opens | 2.7 / 3.4 | 1.8 / 2.5 |
| Ambush | Two Boarders in the rubble with him | whoever waits for him to come out has them at her bays | 3.1 / 3.1 | 2.5 / 3.0 |
| Long Range | A Breaker comes at her | the way out of his guns is the way it comes | 2.7 / 2.9 | 1.3 / 1.3 |
| Dead Stop | A Minelayer before her | she cannot wait far off, nor come straight in | 3.1 / 3.1 | 2.2 / 2.9 |

**Where he begins decides more than his hull** (23 December, counted). Bow to bow at 14 ahead he is on her in turn three, and a swing takes two: Headlong cost 8.4 of 12 there and 4.2 from 22 ahead, with the same hull and deck. Begin him 16 to 24 off. Whoever stays keeps away until turn twelve and then comes at her (`last`): without that, The Carrier still stood at turn 25 in every fourth match. From then on it matters more to him every turn, and from turn 16 on he goes one space more a turn than she does: of two that are as fast, the one who runs is never met (`comes` in duel.mjs). Against a player who only runs, twelve matches of the three who stay ended between turns 11 and 27.

**The worst single turn** (letter 43 of the lead, 24 December: "who takes 8 or more in a turn that nothing on the turn before could have halved is a fault, whatever he costs on average"). Every captain and end on 20 real decks of his act, hull as she came to him. For each turn of 8 or more her turn before was played again with every swing, the Throttle, and each card of her hand, and he answered anew.

| Worst turn | Who (turns of 8 or more in 20 matches) |
|---|---|
| 5 or less | Held Fire, Sealed, Sealed in act 2, Full Side in act 2, Twice Over: none |
| 6 or 7 | Long Fuse, The Carrier, Close Escort, Boarder, Blind Side, Held Fire in act 2, Ambush in act 2: none |
| 8 or 9 | Headlong 1, Ambush 1, Full Side 1, Interceptor 2, Long Range 1, In and Out 1, Spearhead 1, Interceptor in act 2 1, Dead Stop 2, One Pass 1, Headlong in act 2 2 |
| 12 | Mine Belt 3, The Salvo 4, Long Fuse in act 2 1, Closing In 1, The Other One 3 |

All but two of these 26 turns had an answer that left her 3 or more better off: in 15 a swing on the turn before, in 7 one card (a flight or a Guard Flight in the way, a Gun loaded), in 2 to lay nothing. Those stay: that is a captain one learns. The two without one were a ram by One Pass and by Headlong in act 2, and both had just laid **Full Burn+**: his ram goes on through all four spaces and takes 2 hull in each, past any armor, in the very turn he lays the card, and she can no longer swing out of it. On 100 matches each it was 2 and 1. Both have the plain card now. Headlong in act 2: turns of 8 or more 9 and now 2, he costs 2.3 as before. One Pass: 9 and now 5, 3.8 and now 3.3. None without an answer. **Spearhead** had two of them (letter 48, 24 December, 100 matches): 14 turns of 8 or more, 5 without an answer, 3.1 of 12. With one plain card it was 11 and 4, so it is the card itself; with both plain 4 and none, but he cost 1.7. A Destroyer out from the start gives nothing (1.7), two Frigates give 0.3, and with a section of hull more he is at 2.6 again: 100 matches of him as he stands, 3 lost, 3 turns of 8 or more, each with an answer (one of them with few: 31 of 440 things she could have done). So no captain of acts 1 and 2 has the refitted Full Burn, and that stands as a rule in `captains.mjs`; in act 3 it was counted for Blind Side (none without an answer).

**Where the answer is one card** (letter 48, 24 December). Of the turns above whose best answer was a card, seven were asked again for one without: every swing, every ship sent, or nothing at all. Five have it. Two do not: Interceptor once (8 of 10 in turn five; only Fighters laid the turn before help) and The Salvo twice (12 of 12 in turn five and 8 of 9 in turn nine; only Fighters+).

**Cold Start** (an end of act 1; letters 48 and 50, 24 December). His rule is `ends/coldstart.mjs`: he lies across her way with a card in every bay, each bay sleeps, one more is awake every turn, and as long as one sleeps he neither goes nor swings and has six more armor on every side. On the real decks of 40 runs that stood at that door he costs 2.3 of 12, The Carrier 2.6; over 100 matches 2.2, 2 lost, one turn of 8 or more and that with an answer, none left to the clock. Against one deck of each plan, 12 matches (The Carrier in brackets, 10 matches): fighters 5.5 (1.7), escorts 3.1 (7.3), guns 5.7 (10.3), torpedoes 1.0 (10.4), ram 2.9 (8.9). So he is the end that a fighter deck does not want and a ram or a torpedo does. What decided it:

- **Where he lies.** With his long side across her lane a ram is there in turn three. With his bow at her lane, beside it, he cost 4.3 and 5 turns of 8 or more in 40, and most of all the ram.
- **The armor and not the hull.** With two or three more he was beaten in his sleep by everybody and cost 1.2 to 1.7, almost all of it what her own rams cost, whether he had 18 hull or 28. With six he wakes with most of it, unless she has rammed.
- **What wakes when.** The bays she does not see wake first, with ships in them that come round to her. The guns on her side wake last, and she can shoot them out of their bays before.

**What each costs her** (23 December, 12:13 UTC: 80 whole Hard runs of the strong player on the rules of now, 56 of 100 won; in brackets the 80 runs an hour before, 54 won, when Long Fuse had two strong torpedoes of each kind, Second Pass went by further off, Full Side had 14 hull and Long Range 10; 12 hull, give or take 0.6; a captain of act 1 is met in act 2 as well).

| Captain | His hull | Met | Costs | She is lost, of 100 | Turns |
|---|---|---|---|---|---|
| Headlong | 8 | 52 (45) | 1.7 (1.7) | 2 (0) | 5.7 |
| Long Fuse | 12 | 51 (55) | 3.0 (4.6) | 10 (22) | 6.3 |
| Full Side | 9 | 48 (42) | 1.7 (2.1) | 4 (2) | 7.0 |
| Interceptor | 7 | 47 (36) | 2.5 (1.9) | 2 (3) | 7.9 |
| Held Fire | 12 | 43 (39) | 1.5 (2.2) | 0 (3) | 6.1 |
| Sealed | 7 | 44 (33) | 2.1 (1.9) | 2 (0) | 5.2 |
| Ambush | 11 | 37 (37) | 2.8 (2.7) | 3 (5) | 5.7 |
| The Carrier | 12 | 69 (63) | 1.4 (1.6) | 0 (0) | 7.7 |
| Mine Belt | 15 | 36 (27) | 2.1 (2.2) | 3 (4) | 8.5 |
| Close Escort | 16 | 34 (28) | 2.3 (2.3) | 3 (11) | 8.7 |
| Long Range | 13 | 26 (29) | 2.3 (3.1) | 4 (10) | 7.1 |
| Boarder | 10 | 27 (23) | 2.3 (2.9) | 0 (0) | 4.8 |
| In and Out | 13 | 23 (27) | 1.9 (2.6) | 0 (7) | 9.5 |
| Spearhead | 8 | 34 (28) | 2.8 (2.1) | 0 (4) | 4.7 |
| The Salvo | 14 | 66 (53) | 3.5 (2.9) | 12 (4) | 7.6 |
| Twice Over | 11 | 28 (17) | 1.8 (1.8) | 0 (6) | 7.7 |
| Dead Stop (13 since Bulkheads let 3 through) | 16 | 27 (16) | 4.1 (2.7) | 11 (0) | 8.2 |
| Blind Side | 16 | 28 (29) | 2.0 (3.4) | 0 (10) | 6.8 |
| One Pass, when he was Second Pass | 16 | 22 (27) | 1.5 (2.1) | 0 (4) | 7.5 |
| Closing In | 16 | 25 (18) | 2.8 (2.2) | 0 (0) | 8.4 |
| The Other One | 16 | 55 (46) | 5.9 (3.5) | 18 (7) | 7.4 |

**Read that table with care** (23 December). In 80 runs a captain of act 3 is met 16 to 30 times, give or take 1 hull: Blind Side cost 3.4 and then 2.0, The Other One 3.5 and then 5.9, and nobody had touched them. A replay of single matches is no surer: 48 openings gave Twice Over 4.4 with two sets of decks, 56 others 2.6. Other decks on the same seeds are no second sample. Compare two versions of a captain on the same decks and seeds; believe a cost by itself only after 100 matches or more.
**It matters whom she meets first.** The captains of act 1 come in any order. Long Fuse cost 7.4 as the first, with half of those runs lost, and 2.6 as the third: with two strong torpedoes of each kind he has five on the board by turn three, and the first deck has two Fighters. He has one of each kind now: 3.6 where he cost 4.4, on the decks of the first and second captain; Held Fire costs 2.4 there. Since a Magazine lets torpedoes turn he cost 4.9 there; with 10 hull for 12 it is 3.6, 6 of 100 lost. Count a captain of act 1 on early decks, not on all of act 1: there the same Long Fuse cost 2.1.

**What they cost her** stands in `play/grid/shadow/tuning.mjs` beside each hull, and is counted again with whole runs whenever something in him changes.
**The ends have company** (23 December). The Carrier has two Shield Ships that stand between him and her: what she fires ends there, so she goes through with her bow or comes round. The Salvo has two Launchers on her other side: she begins between them and him, and a bow can look at one side only. Both are said on the map under his name. The Salvo comes for whoever waits, from the seventh turn, and has Bow Thrusters for his Throttle: with the Throttle he slowed down again and stayed away, and a careful player waited with him (letter 24; the same cost, a turn less).
On the map one sees who he is before choosing him: name, hull, parts, what his deck holds. **What one takes after a won match comes out of his deck, and a part off his ship.**

## The run around it

Three acts. In each: up to two short fights against small foes (`foes.md`, five turns, a card), three or four captains, and the captain who holds the end of the act. Between them foundry, cover, wreck, signal. A match hurts her for the rest of the road.
Set against the player who knows: a captain of act 1 costs the strongest test player 1 to 3 of 12 hull and is seldom lost to; the ends are the wall. The strongest test player wins a third to a half of all Hard runs.

## How it is built

- **One set of rules, two chairs.** The state gives a view with the sides changed over (`turned(state)`), and in it `legal` and `step` work for him as they do for her. Nothing about him is written a second time. The end of a turn runs each step for both sides and only then counts what was hit.
- `captain(state, temper) -> [keys]` in `players/` is the searching player in his chair: his orders for this turn, sealed swing included. It gets a state without your hand. It has to answer in about a second on a phone, while the last turn is still being shown.
- `see(state).him` has the shape of `see(state).me`, and with it `cone: [{ by: -1|0|1, cells }]`, `armor: { port, starboard, bow, stern }` with what reaches each of them this turn, `cards` (how many he holds), `deck` (the list). Ships in `ships` carry `mine`.
- Small foes of `foes.md` may stand on his side in a match and keep their own minds.

## What somebody gets to do: the economy of acts

The owner, 23 December 2026: "The key principle here is action economy." A turn is three orders, five cards and one swing. A thing can **give** an act (an order, a card), **save** one (it works on without an order), **return** one (what was spent is fresh again) or **deny** him one (a ship held, a bay shut, a card broken in its bay, he lies still).

Counted in 238 matches of the strong player, decks by lot, every captain (23 December, 06:30). *Laid*: times a match when it is in the deck. *Hits*: what one laying brings to his ships and his hull before armor, in brackets what comes past it. *Bays*: how many of his one laying shuts for a turn.

| Card | Orders | Does | Laid | One laying brings |
|---|---|---|---|---|
| Frigate | 2 | saves, denies (holds small ships, shuts bays) | 1.2 | 6.1 hits (3.5) in two turns of work, 0.8 bays |
| Destroyer | 2 | saves, gives a torpedo every other turn | 1.1 | 3.9 (1.9), its torpedoes not counted, 0.9 bays |
| Corvette | 1 | saves | 1.1 | 4.6 (2.3) in 2.2 turns of work, 0.9 bays |
| Drones | 1 | saves twice: two flights for one order, no fuel | 0.8 | 5.0 (3.1), 2 bays |
| Bombers | 1 | returns, when they come aboard or lie by a Repair Ship | 1.1 | 4.2 (3.0), 0.4 bays |
| Fighters | 1 | saves; denies (a torpedo or a flight taken out) | 1.1 | 1.5 (1.2), 0.4 bays |
| Lead Flight | 1 | saves, and more for every ship beside it | 0.7 | 1.7 (1.2) |
| Guard Flight | 1 | denies: the first hit a turn on one ship, or on her | 0.9 as it was before | no hits |
| Pusher | 1 | denies: a small ship is out of its place, he is a space from where he aimed | 1.2 | no hits |
| Boarding Pod | 1 | denies for good: a bay or a small ship is taken | 0.8 | 0.5 |
| Repair Ship | 1 | returns: bombs, fuel and hull without the way home | 1.0 | no hits |
| Decoy | 0 | denies: a turn of his fire goes into it | 0.9 | no hits |
| Mine | 0 | denies: a place on his way is dangerous; she lays it up to three spaces out from the bay, and whoever passes over it sets it off | 0.8 | a space on his certain way is in reach 0.7 times a match, and every mine that lay on one went off: 0.13 a match. In 40 matches 0.3 of her hull, both hulls together 0.0, give or take 0.6 and 1.0; before, lying at the bay, it was worse than a blank card |
| Minelayer | 1 | saves: a mine every turn it is sent on. In no pool any more (cards.md, 23 December) | 0.9 | hardly any, he goes round them: 0.8 for a Mine |
| Torpedo, Slow Torpedo | 1 | denies when it meets a loaded bay | 1.2 | 3.3 (2.2), 4.1 (2.6), 0.3 bays |
| Spread | 1 | gives: three torpedoes side by side for one order; with a Magazine each brings 4 and turns | two of them against two blanks in a mixed deck, hull margin a match: +1.4, +3.4, +1.7 in acts 1, 2, 3; in the finished torpedo deck with a Magazine, act 3, 6.9 for −1.4 (48 to 56 matches, 23 December) | |
| Gun | 1, and Fire | saves nothing: it waits, and takes a shot that was meant for her hull | 1.4 | 1.0 (0.8); 1.8 (1.3) in a deck of five guns |
| Long Gun | 2, and Fire | denies: the bay and what lies in it | 1.5 | 2.7 (2.2) |
| Close Gun | 1 | saves: it stays loaded, needs no Fire, and hits the first thing within three spaces of its bay, torpedoes and flights too, before that strikes | 1.1 | two of them against two blanks, the same 40 matches, 23 December: hull +1.05, margin +1.5 (+0.6 and +0.75 while it left torpedoes and flights alone) |
| Hold Fire | 1 | delays: a turn without guns, and the next one reaches him at eight spaces | 0.7 | 1 more for each gun, and he is there |
| Again | 2 | gives: 4.6 ships work once more | 1.2 | the most acts for an order in the game, and nothing without ships |
| Run Again | 1 | gives: every torpedo runs twice | 0.2 | nothing without torpedoes |
| Recall | 0 | returns: flights are fresh in the hand | 0.7 | an order each, when they are laid again |
| Scramble | 0 | gives two cards | 0.5 | |
| Full Burn, Swing Now | 1, 2 | give a move, or the turn a swing waits | 1.2, 0.5 | no hits; or a ram: he is hit for 5 |
| Grapple | 1 | from the next turn on it denies one ship two turns, or keeps the other great ship where it lies (23 December) | 0.5 before that | |
| Seal the Bays | 1 | denies: a turn of his small hits does nothing | 0.8 | 0.5 hull |

| Part | Does | Worth a match, in hull |
|---|---|---|
| Second Hangar | saves: two more ships work | 0.8 with 1 more hull on every ship, which went on 23 December; not counted since |
| Gun Deck | every loaded gun works every turn without an order, within three spaces (since 23 December; before that it gave two guns every turn) | +2.0 (24 pairs, 1.0 either way) |
| Ram | denies nothing, hits harder | +1.5 in the ram deck (80 pairs, 0.6 either way); −1.9 with 2 armor less at her bow, as it was until 23 December |
| Standing Patrol, Standing Escort | give one laying before the first turn | 0.4, -0.1 |
| Magazine | 2 more on every torpedo, and each turns once more toward the other great ship (a Torpedo twice, since 24 December) | finished torpedo deck, act 3, hull margin a match: −1.6; two lying ready and 2 more, without the turn, −9.3; all three −1.8 (23 December) |
| Launch Rail | gives a turn: a ship is there a turn sooner | 0.3 |
| Repair Crew | returns a bay and what lay in it, and gives the order that sends a ship out again | 0.85 on decks of act 1 and early act 2 (96 pairs, 0.4 either way); 0.5 while what lay there was lost |
| Mine Rack | gives a Mine in the hand every second turn | 0.0 (120 pairs in four decks, 0.7 either way), and no more with one every turn; left behind her every second turn 0.0 to 0.2 |
| Side Plates, Deck Guard | deny: small hits, a boarded bay | 0.3, -0.1 |
| Bulkheads | denies: whatever a turn brings past 4 hull | 0 at 5 hull (88 pairs, 0.5 either way); at 3, 1.5 in a mixed deck and 2.5 with guns (the players hand, 23 December); 4 since |
| Long Tanks | saves the way there and the way home: two spaces a turn | 0.2 with one space |
| Bow Thrusters | give a move once a fight, for no order | 0.5 on decks of act 1 and early act 2 (96 pairs, 0.4 either way), 0.3 for an order |
| Throttle | gives a space more or less once a turn, for no order | there −0.1 (120 pairs), whether it goes from 0 to 4, from 1 to 4 or from 1 to 5; 1.2 to 1.4 in a gun deck. So it is met from act 2 on, and Held Fire gives his in act 1 |

### Two things together

Nobody wrote down which pairs are meant to be found, so this list is read out of the cards' own words and out of what is held back until act 2 (`from` in `cards.mjs`). Hull saved a match in acts 2 and 3, on decks that runs had there: two of each card, or the part, against four plain Guns in their place (23 December).

| Pair | Saves | Matches |
|---|---|---|
| Destroyer+, Slow Torpedo+ or Spread+ with a Magazine | 2.6, 2.2, 1.8 | 13 each, 1.0 either way |
| Full Burn+ or Grapple+ with the Ram | 1.9, 1.5 | 12 each, 1.0 |
| Drones+ with Again+ | 1.8 | 39, 0.7 |
| Corvette+ or Drones+ with a Second Hangar | 1.7, 1.4 | 13 and 38, 0.8 |
| Lead Flight+ with Drones+, with Spread+ | 1.6, 1.1 | 38 each, 0.9 |
| Bombers+ with Again+, with a Repair Crew | 1.3, 1.2 | 38 and 13, 0.6 and 1.1 |
| Fighters+ with the Standing Patrol | 1.3 | 12, 1.0 |
| Lead Flight+ with Again+ | 0.8 | 38, 0.8 |
| Spread+, Torpedo+ or Slow Torpedo+ with Run Again+ | 0.7, 0.6, −0.2 | 38 each, 0.7 |
| Long Gun+ with Hold Fire+ | 0.6 | 38, 0.6 |
| Bombers+ with Recall+, with a Repair Ship+ | 0.5, 0.1 | 38 each, 0.7 and 0.9 |
| Mine+ with a Pusher+ | 0.0 | 37, 0.9 |
| Gun+ with the Gun Deck | −0.2 | 38, 0.6 |

The last six rows are under 1 hull and not yet pairs worth finding. **For four of them it may be the player**: with two of each in the deck the test player laid Again 0.5 times a match, Run Again 0.3, Recall 0.2 and Hold Fire never, for the hand that thinks one turn on for it lays no such card. What a person gets out of them is not counted.
**No pair plays itself.** All 807 pairs, each in a match of act 2 or 3 on another deck: nobody was held for longer than five turns, and only seven times for four or more; those seven pairs, ten matches more each, held him no longer than two Guns did. 226 pairs with a card that holds or pushes, in the short fights: no foe lay still for more than four turns, and those lie still by themselves. A turn that did two thirds of what the turn before did came at most once or twice in a match (589 matches). `count.mjs pairs decks=` asks it again.

What it says:

- **The best things do two at once**, and each has its price: Frigate and Destroyer cost two orders, Again is nothing without ships, Drones never come back.
- **Orders are short in the first two turns only.** 2.9 of 3 are given there, 2.1 in turn five, 1.3 in turn seven. From turn four on it is the places that are short: five ships are out.
- **A ship first is always right.** On turn one 85 to 100 of 100 Corvettes, Frigates, Destroyers and Drones in the hand are laid, a Gun 36, a Torpedo 2. Nobody shoots at anybody yet and a ship works for the rest of the match. What stays open is which ones.
- **As her deck grew her guns fell silent**, while a Gun brought 2. With the first deck she fired 1.2 times a match, 2.6 guns each, and a full side came in every third match. With the deck of act 3 it was 0.6 times and every twelfth. Longer reach (six and eight for four) changed nothing. Three ships out and not five did, but it takes from the swarm, and the ships are the game: the lead left five.
- **A Gun brings 3, and three guns on a side 1 more each** (the lead, 23 December). Over the same 90 matches: her side fires 0.7 to 1.1 times a match with the first deck, 1.6 to 2.1 with five guns, 0.2 to 0.5 with the deck of act 3. Of the guns laid 35 of 100 go off, 45 with five guns: he keeps away from her side, and a match ends with guns that wait. A Fire for no order was tried as well (1.3, 2.7, 0.5) and left out, for orders are not scarce as it is.
- **A gun that has fired stays in its bay, empty, and one order loads it** (the lead, 23 December). Over 36 matches an act it loads 1.0 times a match in act 1, 0.6 in act 2 and 0.1 in act 3; her side fires 1.4 times and not 1.4 (0.9 for 1.1, 0.6 for 0.6); act 1 costs a section more (7.2 hull left for 8.2).
- **One order: a ship that is out works twice this turn and rests the next** (the lead asked for the first half, 23 December). It is there whenever a ship is out, on every ship, and asks which one and when: over two turns it does no more, but it does it together, and armor and size are only passed together.
  - It is this and not an order that draws a card: **that one finds no card.** From turn 4 on in act 1 and from turn 7 on in act 2 both piles are empty.
  - Without the rest it was too much for one order (matches 1 to 1.5 turns shorter) and at two orders too little (late turns with two good orders 42, 48, 53 of 100).

| 36 matches an act, acts 1 / 2 / 3 | before | with it |
|---|---|---|
| Of 100 turns from turn 7 on, those with two orders worth giving | 35 / 36 / 51 | 38 / 57 / 55 |
| The same in turns 4 to 6 | 61 / 72 / 75 | 76 / 77 / 82 |
| Orders left over a turn | 1.23 / 0.99 / 0.68 | 1.05 / 0.72 / 0.63 |
| Turns a match | 10.4 / 8.8 / 7.0 | 10.0 / 8.3 / 7.2 |
| Hull left of 12 | 6.8 / 7.2 / 9.9 | 7.9 / 8.4 / 8.2 |
| Her side fires, times a match | 1.9 / 0.9 / 0.7 | 1.3 / 0.8 / 0.4 |
| Taken, of 100 turns in which something else was open too | - | 43 / 49 / 26 |

- **Hold Fire was a card nobody ordered** (the lead, 23 December: in 2 of 100 turns in which it lay open). Its gift was that what fired stayed loaded, and he is seldom where her guns reach. Counted, 24 matches an act with one of it in the deck, acts 1 / 2 / 3:

| Next turn, after a turn without guns | ordered, of 100 turns in which it was open | hull it brought, a match | won, of 100 |
|---|---|---|---|
| What fires stays loaded (as it was) | 4 / 1 / 2 | 0.3 / 0 / 0 | 75 / 89 / 33 |
| 1 more each, and stays loaded | 11 / 6 / 6 | 0.8 / 0.8 / 0.2 | 79 / 88 / 38 |
| At once every empty gun of one side is loaded | 4 / 2 / 5 | 0.3 / 0 / 0 | - |
| **Reach eight, and 1 more each** | **11 / 10 / 13** | **0.6 / 0.4 / 1.7** | **83 / 88 / 46** |

  It is worth a turn without guns when he comes and is still five to eight spaces off, and in no other: that is once or twice in a match and never always. (A first count said 35 of 100. It was wrong: the test player took the 1 more for something that lasts, and held turn after turn. `worth` in `match.mjs` now counts it for the one turn it is for.)
  **Then it did something at once** (the lead, 23 December, after a stronger player laid it in 2 of 100 turns): each loaded gun hits and stops one torpedo or small ship that strikes at its side, and stays loaded. The best test player with one of it in the deck, 24 matches an act: laid in 23 / 26 / 45 of 100 turns in which something of his strikes her, and in 52 of 100 in which it strikes a side with a loaded gun. With torpedoes and flights alone it was 20 / 7 / 30. Against a blank card in its place: hull left 8.2 / 8.7 / 9.9 and not 8.0 / 8.1 / 8.8, won 88 / 88 / 96 of 100 and not 79 / 79 / 92.
  Held Fire lives on it: with the plain card he fired once and was empty (0.3 times a match for 0.8). He has two upgraded ones, after which his guns stay loaded, and is what he was (0.9 times, she has 9.9 hull left as before).
- **A ship comes aboard at once, and one order sends it out again on the other side** (the lead, 23 December). It took until the turn ended and the next turn to go out: two turns of work for one ship. Sent out again for nothing it was done as seldom (0.2 times a match), so it was the turns that kept everybody from it and not the order. At once it is 3.0 / 1.1 / 0.9 times a match, and most of them had little fuel left.
- **Torpedoes that wait for Fire, as guns do, were tried and left out.** Orders were used up, but on torpedoes that meet nothing: of 100 laid in act 1, 11 hit and not 27.

Orders given by turn, the strongest player, 36 matches an act, after that:

| Turn | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Act 1, first deck | 2.9 | 2.9 | 2.5 | 2.5 | 1.8 | 2.0 | 1.6 | 1.5 | 1.2 | 1.4 | 0.9 | 0.6 |
| Act 2 | 2.9 | 2.8 | 2.8 | 2.2 | 2.5 | 2.1 | 2.3 | 1.9 | 1.0 | 1.5 | 2.0 | 0.9 |
| Act 3 | 2.9 | 2.5 | 2.2 | 2.4 | 2.5 | 2.4 | 2.2 | 1.6 | 1.5 | 2.0 | 2.0 | - |

Why one is left over (counted before the order to a ship): **a Torpedo is in the hand and he is not where it would go**, in 100 of 100 such turns in act 1, 98 in act 2, 80 in act 3. Five ships are out in 12, 31 and 59 of 100. Nothing at all can be laid in 0, 1 and 6. A deck of twelve has run dry by then: the ships are out or lost, the guns lie in their bays, and what is left to draw are three Torpedoes.

**So a Torpedo turns once toward the other great ship, and a Gun that lies alone on its side brings 5** (letter 53 of the lead, 24 December: "three or four of five cards are of no use against a great ship"). Both were the upgrades until then; now a Torpedo+ runs four spaces a turn, a Gun+ brings 4 (6 alone), and with a Magazine a Torpedo turns twice. His cards are the same cards and grew as well. The same matches before and after, on Hard:

| | First deck, 42 matches | Decks of act 1, 48 | Decks of act 2, 48 |
|---|---|---|---|
| Of 100 turns, those with an order left and a card in the hand it would have paid for | 35, now 25 | 20, now 19 | 21, now 23 |
| Of 100 turns, those with a Torpedo in the hand that could only miss | 31, now 18 | | |
| Torpedoes laid a match | 3.1, now 6 | 3.4, now 4.5 | 2.9, now 3.6 |
| Of 100 laid, those that hit him | 26, now 28 | 18, now 21 | 22, now 23 |
| Hull she loses | 6.6, now 4.2 | 1.9, now 2.6 | 3.0, now 3.7 |

With the first deck a Gun does him 1.9 where it did 0.6. What still lies there is a Torpedo while loaded guns fill the side he is on. Near is still better than far: sent from within six spaces (middle to middle) 67 to 83 of 100 hit him, from seven to ten 15 to 36, from further off fewer than 20. No captain left his measure (act 1: 216 pairs, +0.1 hull, 0.24 either way; act 2: 252 pairs, −0.1, 0.27; act 3: 90 pairs, +0.3, 0.37), so no hull and no deck was changed. An upgrade is still worth its foundry: all Torpedoes made Torpedo+ save 1.7 hull a match, a Magazine 3.0 (21 pairs each, 0.6 either way).
