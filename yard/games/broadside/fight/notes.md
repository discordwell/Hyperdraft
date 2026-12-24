# Notes on the rules of the fight, one line a decision

- The rules are Gunline's (`yard/design/broadside/gunline/RULES.md`); the state keeps the toy's names so a page or a bench can read either.
- A card is `does: [{ v, n }]` in `content/cards.ts`. Its text, its worth and its rule all come from those verbs; no file says a card twice.
- A fight verb is one of three: `kit` (what a loaded card does when its side honks), `run` (acts at once, at the wheel or at a souvenir's moment), `rule` (a number that stands).
- `cost` is the room a card takes in a side, not energy. There is no energy: the hand, the seven places and the wheel are the price.
- The forecast is the end of the turn played on a copy. Nothing is reckoned twice, so it cannot differ from what happens.
- `see` hides the dice and the order of the draw pile. The forecast from `see` is the same, because a turn draws from the pile only after the last hit.
- A course the wheel allows is read even when it is not on the list, so a dragged course need not snap.
- No state keeps a minus nought (`+ 0` in `geo.ts`): a save does not keep it either, and the two would differ.
- Hull 70 and hits 1.4 times the toy's, because the run mends in tenths and 40 was too coarse for it.
- A tune-up changes what a card multiplies or a condition of it (a honk door to door is four times as hard, not twice; both sides are filled again, not one), never only its plain hit.
- Build ids stay `guns`, `mines`, `helm`, `guard`, because the page has colours for them. The words say honking, the road behind, driving.
- Acts 2 and 3 are Act 1's line-ups with tougher drivers until there are drivers of their own.
- The run's test player judges an act by the forecast's end, not by the state before the turn is ended; before that it lost every run in Act 1.
- Crashing costs you 6 and stops you. Two drivers that crash take 6 each.

Drivers
- **Down the barrel** (from Kick) takes the place of the toy's double for the front and back of a ship: a driver whose course would hit you where your drive ends is hit double, decided when END is pressed. Measured on 69 fights with the starter and the honking deck: with it the search ends in somebody's aim in 51% of its turns, without it in 24%, and the best plan that nobody aims at is 17 points worse, not 10; hull lost stays the same (5.4 and 6.9).
- Each driver has one property no other has, as data on its kind: `swaps`, `cover`, `mines`, `wish: "follow"`, `parks`, `load`; the Courier is the one that honks ahead. The rules read the property and never a driver's name.
- The Tailgater chooses no course: it is drawn to wherever your drive would end, live, so it cannot be dodged, only outrun, blocked, or made to hurt itself by braking.
- The Camper's circle is known a turn ahead: it is where it will stand at the end of its drive. It hits its friends too.
- The Sunday Driver takes every honk meant for what is behind it, from both sides of a fight: a wall for you as much as for them.
- A Big Rig is a long ship of three. Its danger is touch, so the painted sweep of its trailers is the whole of its plan; wreck the cab and the trailers are left.
- One long ship a fight: `chain` is every part on the road, in order.
- What a driver does is said by `tellOf` from its data, with the hits it has in that act and at that difficulty.

The examiner's item
- One a fight, drawn with its place and its pay when the fight begins: a parking spot to end in, two cones to drive between, a line to end at and not cross, a driver to pass door to door with the named side. What it pays and until which turn is `content/clipboard.ts`.
- The drivers know the place too: while you can get there this turn, they aim at it more than at the place you would drift to (`WATCH`). So the pay stands where somebody is looking, and somebody who looks at you is hit double.
- It asks for a place, never a facing: a drive has a length and a bend, which can end anywhere but not anyhow.
- `legal` lists the one even bend that leads there, so that a player that samples courses finds it as a hand does.
- Measured with a small search on 115 fights: it does the item in 41, misses it in 27, and in 47 has won before it got there. In 17 of the 41 a driver aimed at it as it did so.

Shove and crash, the fourth build (`guard`, green on the page)
- Kick's rule, and one rule for all of it: what cannot go on crashes, 2 for each space that was left, to it and to what it hit, and the rest of the shove goes on into the next ship. The rim stops a ship as another ship does. A long ship does not slide, so all of a shove is left over, and it takes half of that crash (`LONG_SHIP`): at the whole of it the School Bus was gone in 3 or 4 turns. A Tailgater that runs into you with way to spare crashes by the same count.
- A shove that finds room moves a plan and hurts nobody: the build wants crowds, which the honking build passes and the road build waits for.
- Pile-Up adds to every later crash of the fight, Right of Way lengthens every shove, Double Park shoves everything around where you end: each multiplies the others and none names another.
- Wrong Way (Kick's Spinner) turns a driver and its course round, so its honk goes to its friends. Buckle Up (Kick's Buttress) gives what bumpers stopped to the next honk. Rubberneck (Kick's Stare) draws for each driver that aims at you at that moment, so the course is drawn before the card is spent.
- Look Both Ways went to the driving build and Insurance Claim to the honking one, so that no build is a heap of leftovers.
- What lies on the road hits a driver that aims at you double too, as a honk does. Burning is never doubled but by Can of Gas.
- Drivers take no care of what you leave on the road. They took a little before; it changed no fight in the count.
- Hull lost of 70 by a small search (beam 4), The Morning Rush, Too Close Behind, The Jam, the School Bus: starter 7, 13, 11, 26; honking 13, 4, 10, 19; driving 11, 11, 5, 11; road 15, 17, 21, 13 (14 or 15 seeds a line, the others 5 to 7); shoving 6, 2, 8, 15. All won, in 4 to 6 turns. The road build is the weakest: no safer than the starter in the hard fights.

The pool, first batch (eleven)
- What a hit can count is one list (`Count`): aimers, cards loaded, its own speed. A new count is a line in `count()`, a line in the words and a verb.
- The road build's reason to live through two turns is Heat Haze: a driver that burns hits you for less, so a fire on whoever aims at you is the shield. It asks for fire and does nothing without.
- Oil Leak gives the shoving build crashes in the drivers' turn and takes away the rest of the course they had shown; Fuel Leak gives the road build a use for crashes.
- Fake Left aims everybody at the end of the course as it is drawn when the card is spent. Leave, or stay with Game of Chicken loaded and Rubberneck in hand.
- Forgot Something never takes back another of itself, or two of them would play for ever.
- Bottled Up lets a whole side go quiet, small horns too: a turn is its price.

The Freeway and the Coast Road (branch `broadside/roads`)
- Each road has a rule of the ground, and its drivers are made for it. The Freeway: lanes, traffic off one end and in at the other, wrecks that stay (`ACTS[].wrecks`). A driver that keeps lanes changes them without turning (`merge` in `geo.ts`), so its course reads at a glance.
- A wreck is a plain disc with the driver's id. It stops everybody alike, takes a shove like a ship and passes one on, and is gone when it is rammed with a prow. So where you wreck somebody is a choice.
- On the Phone goes seven spaces straight, every turn, and hits the first thing in its lane. It is harmless to whoever crosses in time, and a weapon for whoever shoves something into its lane.
- The last one left that drives off the end does not come back. Before that rule a lone phone driver was chased for ten turns.
- Lane Hog drives your course from where it stands. Straight on it stays where it is beside you, so it is beaten by bends, by braking behind it and by what stands in its way. It crashes into things because it looks only at you.
- Weaver ends just before you, on the lane or on the line, and its only gun is its back. What it does to you is the turn after: 4 spaces and no more, with a phone driver in the next lane.
- Snowplow does no harm. It shoves whatever is in its way for the rest of its drive, by the rule every shove goes by, so what you stand before is the danger. It goes first in a line-up, for the others honk at where it leaves you.
- Tanker blows up when the one who drives has stopped, not when it is wrecked: with way left you are out of its circle by then. It hits everybody alike, so it is the player's to use. It leaves no wreck.
- Repo Man takes a card that stays in the side it touches, or the last one discarded, or one in hand, so what it will take is known and shown. From then on it is harmless, slow and in a hurry: the driver you would leave alone is the one you want.
- The eight line-ups, a question each: Speed Dial, when do I cross; After You, what do I steer the other one into; Brake Check, where do I stand when I can hardly move; Snow in July, what am I standing before; No Smoking, when do I wreck it and where am I then; Special Delivery, who is brought to whom; Thirty Days Late, how far do I go after a card; Boxed In, which of three sides do I open.
- `players/fair.ts` counts the seeds in which a first turn hurts whatever free course is driven. It has to say 0. (`tail` and `picketThree`, older line-ups, say 10 of 40.)
- A new driver is one property that the rules read. No rule knows a driver's name.

The pool, second batch (twelve)
- What He Said reads the card before it, so the order in a side is worth a thought; it sees past others of itself, and a card that stays gives it nothing.
- Blind Spot asks whether a gun can honk now, not whether there is one: High Beams, a shut Camper and a Paper Boy's off side all open one.
- Taste of Your Own takes a whole side: it is as strong as what it meets, and drivers hit for ten and more.
- Litterbug makes every ticket in the hand a cone. It is the first card that wants a bad hand.
- With Hit and Run the ship goes off to the side it stands on, so she passes it door to door right after.
- Not My Fault doubles their honks at each other, a Tailgater's crash into a friend among them, not the cones a Milk Truck leaves.
- U-Turn acts when it is spent, so what is drawn after it is a true course.

The pool, third batch (thirteen), and the tune-ups
- Louder honks had one source in the pool and were wanted by half of it. Now each build has its own: Turn It Up (honking, for a turn), Hot Seat (shoving), Getting the Hang of It (driving), Lost and Found (the road, by what lies there).
- A cone is now worth something to three builds: Road Work and Litterbug lay it, a shove can push a ship into it, Lost and Found loads it.
- Bad Reputation counts every card that cannot be played, so what the roadside put in the deck is a reason to take it.
- School Zone cuts the course that was drawn, bend and all, so a halved course is the first half of it; a change of lanes becomes a smaller one.
- Cut Them Off was Merge with a bigger number. It now shoves the way you drive: you choose by your course what the ship is driven into.
- Twelve tune-ups were only a number. Each now does or multiplies something else; Foghorn needs less room and Insurance Claim pays more, and that is all they need.
- The order in which drivers go has no card: the page does not show it, so a player could not aim at it.

Souvenirs that change how you drive (twelve), and the sea names
- Each makes another drive the good one: slow (Cup Holder), the same again (Cruise Control), into a ship (Bobblehead), up to a ship (Parking Sensor), past at some distance (Side Mirrors), to the examiner's item (Gold Star), after a wreck (Siphon Hose), over your own cones (Hole in the Trunk), end facing where you like (Bald Tires).
- Three come from bosses and cut both ways: Stop Sign on an Arm (all pay for every space, each third turn), Porch Light (all come early, and near ones make you loud), Stuck Turn Signal (all aim at your hard left and hit harder).
- A Parking Sensor does not work right before a ship: she stood there for ever, wedged between two wrecks.
- The same 60 runs with and without these twelve came out the same (39 and 36 through Act 1, 7 and 6 through Act 2).
- The souvenirs and odd things of the old sea game have names from this road now; their ids stay.

The old helm stops here (2026-12-22: the fight moves to a grid)
- What a boss needs is in the rules and no driver uses it yet: `next` (it is something else at a share of its hull), `crushes`, `sheds`, `heavy`, `away`, `boss`, and a way that goes off the rim (`bounce`). They were made for Wide Load.
- Wide Load as it was meant, for any board: first the house on its truck fills the road and flattens what stands in its way; then its furniture falls off and stays, so the road closes; then the house slides off the truck, which drives on without noticing, and the house goes on by itself, off the rim. Three questions: where is there room, what way is left, where will it go.
- The Coast Road as it was meant, a question each: Chauffeur (it moves to stand between you and its client), Valet (it changes your place for another's), Photographer (the side it sees cannot honk), Stunt Driver (it leaps over ships and lands hard), Pace Car (whoever goes slower than its number is hit). Gloria honks with the cards you left behind (`RunState.left`), shown on her sides; at a third of her hull they fall into your hand.
