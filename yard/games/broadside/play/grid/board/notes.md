# The page: decisions, one line each

What is drawn
- `plan.js` draws what End turn will do, from `see` and from END played on a copy; `page.js` draws her bays, foes, who comes and what falls. The table itself draws only what is held and where it can go. The preview is exactly what happens.
- Colours are in `tones.js`: hers pale and mint, his red. Nothing orange on black (the owner, 2026-12-23). The ground behind words is dark and soft, so that stones go by behind them.
- One number a bay. Several blows on one bay are one sum, and who deals it is beside it. Next turn's blow is dashed and paler.
- His way, his orders and his armor are as certain as hers and never look like hers. A sum of blows and plates stands with whoever it is about; when the bows are near each other it stands on that one's own deck, and so do the plates where there is one space or none between them, or somebody small stands right before the bow.
- What comes to nothing is seen: "held", "too late", "lost before it fires", "way blocked".
- A ship that lies idle has a ring and a chip; it counts as idle when it could do something for her, not when it could only lie in the way. End turn counts the idle ones before it says what it costs.
- A label never lies on another and never on a small ship; `apart` in page.js is the last to move them. A name whose ship is out of the picture stands at the rim with an arrow.
- No word under 16 px from 1600 px of width on.

The hand (`lift.js`, `lift.css`, `hand.js`)
- The bottom edge is the edge of her deck; a card is a lift that has come up through its hatch, and its outline says what it is: a long deck with its line (ship), a high narrow tube (torpedo, mine, decoy), a round mount (gun), a plate with its sign painted on it (order). `form` in page.js says which.
- An empty place is a shut hatch, and the places of what was laid stay: nothing under the pointer slides.
- All that can be laid stand at one height for the whole turn, as high as the longest needs, and the words fill from the top. What cannot is dark and one step lower, never below its sentence. Heights say nothing else.
- The sentence on the face of a card (`brief`, `drilledBrief`) has four lines at most, about 76 letters. One that is longer takes the words from every card in the hand, for all say as much; `held.check` lays every card there is, six at a time. What does not fit stands in `text`, on the raised card.
- What it costs is white dots at the right end of its head, on every page that shows a card (`dots.js`). The orders she has are the same dots, larger, on a post of her deck beside the first lift (`fit` in table.js): where the eye comes from, and never under a card. With so many cards that their words need the width it stands over the first one. The piles stand at the right end. When a card is pointed at, the dots it takes go out there.
- The piles are "to draw" and "used". "Spent" is only what one pays.
- A key is one small outlined cap, wherever one is told (`.tb kbd`).
- The front of a bettered card is another plate, welded on along its whole edge. In the hand its sentence is whole; on the pages the new words stand on plates of their own (`weld.js`).
- Words get smaller only below 1400 px of width. From 16 px down nothing is read on a desk (`--least`).
- Eight cards fit at every size. On a phone where they and the orders would meet, the orders lie side by side under the bar for the rest of that turn (`strip`).
- A thing that is laid flies from its platform, or from where it was let go, to its place; only the empty platform goes down.

What answers
- What is drawn answers: a ray into the picture says whose body is under the pointer (`bodyUnder` in scene.js), and then the middles are asked. Any point of a lit space takes what is held; a foe drawn over it takes it first; on her hull the nearer of bay and space is meant.
- While something is held no panel takes a press, and no label but a sign that names an order of the thing held (`data-gives`): that one is a handle of its order at every point of it, also where it stood when a ship was taken up (`onSign` in table.js). held.check.mjs has a net of points over all of it.
- A bay of hers that somebody holds shut is that one to whatever can go to him (`keeper`); to everything else it says "held shut".
- Every point on her belongs to a bay, and the row before her bow to the tube in it.
- A press is never swallowed: what cannot be says why, where it was pressed. On a phone a finger takes ships first.
- A ship that is held stays where it is, a little lifted, and goes when it is let go, so its weight is seen on the way.
- A box opens beside the body it is about, on the side with the most room, and keeps off small ships.
- A ship that will not go, or a card that will not leave its bay, says why at the first press, in one or two words at the ship (`bars`, `stands`). A press out of reach says what a drop there says.
- A button in a mark is the whole mark, and nothing in it changes its width when it is pointed at.
- A card that lies in a bay is what is pointed at there; an empty bay is the great ship.
- Pointing lights the edge within 80 ms and ticks (`press.js`); pressing runs a light off the rim; what does not go gives three points, stops against its lock with a clunk and settles back, once (`LOCK`): she is heavy.
- Escape and the other mouse button put down what is held, also while it is carried, and never open anything.

What moves
- The eye moves only while a turn plays; it stands while one gives orders, and when she swings.
- Whatever the page moves goes by the Web Animations API, so that `_bench/film.mjs` can step it.
- A fight begins in this order: the board, the names and orders, the cards out of their pile. Any press shows all of it. Names are placed when the eye has come, for before that they are reckoned wrong.
- What was not played sinks into her deck, what is drawn comes up out of it (`hand.js`). What missed flies back to its platform, and its lift can be pressed at once.
- The end of a match has its own way: the picture holds on it, a wreck stays broken, and then the page comes. Skip and a second press always show the end.

What is told
- A sentence that explains is told once in a run (`once` in page.js).
- The lessons end with End turn, pressed by the player; the words name the place that is lit.

## What stands on the board, and what only when one points (letters 35 and 36)
- What one has to act on stands: who is idle, whose fuel is out, what comes and how much of it goes through. What is only good to know shows when one points at the thing: the names of what lies in her bays (`chip`), fuel that is left, hull 1 of 2, whose blow the next one is, where whoever is carried along will lie.
- What he does stands beside him, one line for each (`line`), tied to its bay, and never on either hull: `clear` takes both hulls for ground that is taken.
- What cannot leave her bay has a bar before it; the words are in its box and beside it when she is pointed at.
- A blow of the next turn is said once: dashed at the bay it comes to. Its way is always drawn, its number at the end of the way only when one points at it.
- `nearly` (table.js): a finger that comes down within 22 points of a small button has hit it, unless a ship of hers lies nearer. A press that begins on a button and ends beside it, because the button was drawn anew or gave way under the press, is that button's (`began`).
- Nothing on the phone is under 12 px but the words on cards when there are seven and more.
- Her deck is as deep as the lifts need to stand IN something: floor plates between two of them and to both sides, her side with its windows below. It takes nothing from the board, for it lies behind the lifts (`deck` in lift.js).

When a turn is over (letter 37)
- Her turn begins as his orders do: `gives` in table.js is the film in which he gives them. Her lifts rise and all can be pressed, only the marks wait until his ships are out and the picture stands. What she lays meanwhile plays after them.
- What he orders goes out all at once, each its own way (`run` in scene.js, `own`).

The order of a turn on the glass (letter 39)
- `rows` in acts.js: whatever is small and sails before a blow sails at once; then the blows, by whom they strike, last the great ship that loses the most. Two acts change places only where they have nobody in common, do not hit the same great ship, and the one does not clear the way of the other (`first`). A test over all matches holds that (shadow/test.mjs, "in the order in which it is seen").
- `ways`: who comes out of a bay, who is out of fuel and the rubble go side by side, a way for each, 0.1 s apart where something is heard and 0.05 s where it only sails. They begin 0.25 s before a great ship lies still.
- Contacts of small ones are 0.15 s apart, 0.3 s around the blow that costs the most hull and around whatever breaks something. Contact is 0.32 s after a work begins, 0.40 s after a strike, 0.46 s after a clear.
- The great ships are as slow as they were: they are what the game is called after.

What is let go goes where it is seen to be let go (letter 41)
- A point of a great ship is the point of its hull that is drawn there (`bodyUnder` gives the space under it), and beside it the height of its deck. `onHim`: first third bow, last third with the engines stern, between them the nearer side; an end that cannot be reached leaves its outer rows to the bay there, and all else says why.
- Her nose is the tube's, as wide as it is drawn, and so is all that lies before her bow.
- Who is no place for what is carried says why (`refuses` of the rules), and the lit space behind them does not take it, unless its middle is nearer.
- A torpedo in hand leaves from where she lies then: that place is dashed. Whom it hits is ringed; one that hits nobody has a thin way that goes out, without a point.
- A number at her hull is hull. What a thing in a bay takes for her is said by its name: "Gun lost".
- Two of hers whose pictures touch: whoever is in front is taken first, the next grab at the same spot takes the other one (`behind`).

## Letter 42, 23 December (two strangers: small ships that would not go)
- A flight is drawn over the middle of its space: its craft fly on a level of their own, and askew that was a sixth of a space too high (scene.js, depth). Measured on a full board: 0.16 over it before, 0.05 under it now.
- A ship of hers is taken up where its picture is, with a rim of 15 pixels (16 for a finger). The pointer takes the one it is on, every time; only a finger, which lies on both, takes the other one at a second tap.
- Dragged, it is where the pointer is. Let go it goes on from there, or it flies back and the No stands where it was let go.
- Let go ON a small thing it does its work to that thing (table.js, onThing): the space from which it stops a torpedo is asked of `stops`, and "no room" is said only where there is none.
- While one of hers is in the hand ONE sign stands: what it does, there where it will go. Beside it only what would then burn on her.
- A card keeps its place until the turn is over; what comes home takes the first empty lift, or stands at the right end.
- On the board a sign stands by itself only for hull and for loss (signs.js): red −N on her there where it will go; on a side of his how much of its armor is reached, "3 of 6", as at a small foe, and −2 as soon as 2 go through (letter 46); pale −N on a small foe. One for one place, never on a ship. On a great ship that is lost the numbers stay: they say where to help. All of it is read of the events of the turn, so the red ones add up to what End turn costs.
- A foe of a small fight that takes less than its size in a turn loses nothing: there stands "3 of 5", and no −3.
- Everything else stands where one points: at a number (a box says what brings it, and why a ram costs what it costs), at her, at him, at a ship, at a torpedo (it can still turn, or goes straight on). A finger taps. The rows at the left open while End turn is pointed at; on the phone they stand in her box.
- The way of a torpedo is thin and has no point where it hits nobody as things stand, in a bay and on its way. The turn in which it leaves is not one of its three (rules.mjs, runOf). In the turn she swings its arrow stands where the bay will be.
- Fire says whom it hits and what that does, at most two things and then "n more" (page.js, struck); what breaks stands first. Ordered, the button is down and says "Fire at End turn" over the same line.
- Her guns that will hit somebody come round when Fire is pointed at and stay so while it is ordered (guns.js; scene.aims). They go off after she has moved, so the barrel looks the way it will look then, seen from the bay as it lies now. His come round as soon as it is certain that they hit: he gives no order that one could see.
- One line for each gun, to the one it hits. How far each comes, and those that have nobody, only while Fire is pointed at, before the press or after it.
- With nobody in reach a press on Fire is a No and takes no order (`early`, press.js). Asked of 222 such turns in matches against the captains: in none of them did somebody come into reach after all.
- End turn says two certain things: what this turn costs, and "already coming: −6", what is on its way and will strike if nobody gives another order. What he only could bring is no number there; while one points at End turn it stands, dashed, on whoever could bring it, and not on what is on its way already.
- The line in his hull has its sentence under it in the last three turns only, "At this line when turn 12 ends, he is beaten.", and before that while he is pointed at. Whether one has played a match before is no longer kept.
- The picture holds every small ship clear of the lifts of her hand, reckoned before the first order of a turn (scene.js, laps). The empty spaces round her may lie behind them, else she would be small in every fight for nothing. The line below the bar gives way where somebody lies under it.

## Letter 43, 23 December (the owner: how cards display in the hand)
- A card has a place in the row, and the place answers the pointer; it reaches to the middle of the gap on both sides and down to the edge of the page, and it never moves. What is drawn there moves (`--aside`, row.js).
- All lifts are as wide as each other, at most 196 (118 on the phone). When there is no room, first the line that says where a card goes is left out, then the words, on all of them alike; the raised one says everything. No word is ever cut, and none is smaller than 16 at 1728, 12 on the phone.
- The raised one stands in its own hatch, 236 wide (150 on the phone), as high as its words need, and not over the whole row: her hull ends a hand's breadth above the row at 1728x934, and there one points at things. The others close up their gaps and then go over the last ten points of each other (five on the phone), where there is bare steel.
- Can one of hers come home this turn, the row keeps a place for it at its right end, as long as every lift stays 150 wide (100 on the phone); then nobody moves when it comes. Else the row is laid anew, and the card under the pointer stays as near to it as may be.
- Do her orders stand in a line over the first lifts, they go up before one that is raised.
- Whoever is outside the picture has its small picture at the rim, with an arrow, and one that comes the number of turns; its name is in the box of that sign. Whoever is in the picture has no arrow, however near the rim.
- Act 1 by hand, 23 December: a small ship may wait in rubble, and there it was not to be seen. The blocks move apart around it, lie lower, and close behind it (`parts` in pieces/ridges.js); a torpedo goes into them as before.
- A mine that is laid stands as a mark on the space one chose, from the moment one points there until End turn, with an arrow from its bay to it (the lead, 2026-12-23, letter 44). The arrow is slanted: she sails on this turn, and the space is where it will lie then. `lies` of a bay says where (rules.mjs).
- A thing in a bay that cannot go shows the sign "way blocked" unasked, for an order was spent on it. Every "in N" and "fires in N" counts End turns: 1 is this one.
- A name at the rim stands beside the buttons, never below them in the middle of the board.
- Who stops a blow for another (Guard Flight) is no arrow of harm: a white bar lies across the blow where it would land, a dotted line goes from the bar to the flight, and pointed at it says "stops 2". What is done to a bay of his is framed in white, what is done to hers in red.
- No words come onto the page because somebody did not know a thing at first sight: an icon and its number stand there, and the box under the pointer or a held finger says it in one or two plain sentences (the owner, 2026-12-23). What is mended is a sign that says the wrong thing, a number that is not what then happens, a box that must be read twice. The set of signs is the hand "signs".
- The big cross means one thing: something of his that will be gone. What she will lose hangs in its own place torn and dark (pieces/boats.js, ruins), in its own ring broken in two; a bay, and she herself, in a broken frame; a plate of a bow is broken in two on either side (the lead, 2026-12-23, letter 46).
- His ground is red only while somebody asks: with one of hers or a card in the hand, or he, she or End turn pointed at. At rest there is the thin rim of where he goes for certain (letter 46).
- His armor on a side is drawn as lines before that side; where somebody small lies along it, the lines stand on the hull itself, inside its edge, as the plates of a bow do (the lead, 2026-12-23, letter 48). They stay countable.
- A Grapple at her is a thing of its own that can be hit (grapple.js): a frame round its space, its one point of hull beside it, mint as long as anybody can break it, red when nobody can or when what is in the hand cannot: that is the visible reason why "−5" stands still. Whoever can break it, or lower what his ram takes, is lit without being asked as long as it is at her (`stops` of the rules has `ram` and the Grapple). On its own space it comes before his hull; where its arms reach over the next space, whoever lies there is meant (scene.js, bodyUnder). (The lead, 2026-12-23, letters 46 and 47.)
- She is held from the next turn on: the frame is dashed, and a dashed red bar lies before her bow where she will stand then; held now, both are whole. No bar where somebody lies before her bow. The same on him, in mint.
- After a loss Look back opens at the last turn in which one thing more would have answered it (`answered` in back.js): what could still save her in the last turn, else what could have stopped the one thing without which she would have come through. That turn stands there as it was before her first order (its number pressed once more: with her orders, and Play lays them first), with whoever could lit and the name of a card at the bay it would have left; its number has a mint line. When nothing could: the turn in which the Grapple took hold, and it is red.
- 2026-12-23: the number at a small ship stands over it; where somebody lies there, under it or beside it, on the side that is free. Past his Fighters it had stood at her bow, and End turn cost no hull (The Carrier, turn 3).
- 2026-12-23: a flight behind a great ship is seen through her hull as a single ship is (pieces/hulls.js, `flock`), and a foe that is seen through his hull is what a drop there means (scene.js, `bodyUnder`). Behind the high bow of The Carrier four Fighters had been a red tip.
- 2026-12-23: with the mouse the second grab at a spot takes the other ship only where both are seen: whoever's outline alone holds the pointer is meant, for a flight sways and its craft are missed by a hair (table.js, `oneOf`).
- 2026-12-23: the box of a number adds up: what each brought, then who stopped how much (armor, the card in that bay, bulkheads), on her side as on his (signs.js, `counts`). "−8 · Bombers ×2: 8 · Armor stops 2" was read as 6.
- 2026-12-23: ×2 pointed at, or with a finger resting on it, has a box: what it does, that the ship rests the next turn, and its one order. A finger that has rested gives no order.
- 2026-12-23: whoever lies half under the edge of a bow is seen whole through it (pieces/boats.js `hidden` knows the bow and the stern, hulls.js: from fourteen units on), and what is seen there is taken there (scene.js). The number of a small ship is placed before those of the great ones (page.js, `rank`): "2 of 4" had pushed the −1 of her Corvette onto her bow.
- 2026-12-23: at his side that is pointed at the asked sum stands only while it says something else than the number there: "1 of 2" and "1 − 2: 0" were two signs for one thing (page.js, `armor`).
## Signs, 23 December (the owner: "an icon with numbers is all you need. Generally, icons + damage numbers + hover explanation + wiki")
- On every page: a sign and its number. No sentence stands beside it, however short. The words are in its box: under the pointer, at the keyboard's focus, under a finger that rests on it for a third of a second. In words stay names, the one sentence of a card, what is told of a captain while he is pointed at, Undo, the odd rule of a match at its start, the lesson, and the title of what happens at a signal.
- One table has all of them (icons.js), the drawings are in drawn.js, and one place opens the box (explains.js). A thing never has two signs, and a sign never means two things. A box holds a sentence or two and no more paragraphs (the lead, 2026-12-23): a word that is a sign is explained where that sign stands, and under a box stands at most one word that has none, such as Bay.
- `data-icon` has a box of its own. `data-on` lies on a thing of the board or of the map and is told in the box of that thing, so that nothing covers a ship.
- The slanted notch of the turn line before a number means "in so many turns", 1 is this one. Without it a number is what it takes or gives.
- Steel is one slab, as large as one compartment of her hull: one steel is one hull. "Plates" are only ever her armor. (The lead, 2026-12-23.)
- "?" shows the signs that stand on the board right now, each with its meaning in one line, and with them the tips that were shown before. It is no list of rules. A tip stands at the lower left once on a device, and never again.
- A number beside a sign comes from where the rules' preview has it (gains.js, `cost` in table.js, `see`), and is worked out nowhere a second time.
- The foot of a card is the same on every page (foot.js): at the left where it is laid and how far it goes in a turn, at the right its family, how rare it is and what it costs there. The two ends are never one phrase.
- The lower page of the map keeps what it tells while the pointer is on its way down to it, past other stops (`toward` in road.js): its signs are pointed at too.
- icons.check.mjs goes over every sign of every page with a mouse and with a finger. A new sign needs its line in icons.js and nothing else to be found by it.
- 2026-12-24: a sign without a number gives way like one with a number (page.js, `clear`: it had been passed over since signs have no words), and "way blocked" lies on nobody: whoever blocks the way is seen. A sign that stands off from its bay still tells of that bay (`taps`), and with the mouse a sign that is seen is what is told, also a hair beside a ship (table.js, `points`).
- 2026-12-24: the box of a number counts blows, not kinds: two Guns that hit one side are "Gun ×2: 6" (signs.js, `brought` holds each blow). End turn says for how many turns she lies there in all, by the ram and then by the Grapple (page.js, `held`).
- 2026-12-24: a sign that has given way tells of its own thing and not of what lies under it: "way blocked" of its bay, the Grapple's of the Grapple (page.js, `taps`). A new sign that can give way needs its place there.
- 2026-12-24: the number at a side of his is what his hull loses: "3 of 6" as long as his armor holds, "−2" when 2 go through, and "0" when his armor is passed and what lies in his bays takes the rest (signs.js, `amount`); their crosses stand beside it.
- 2026-12-24: the box of the rubble has three short sentences, what one needs to know there; the rest stands in the wiki (names/shadow.json).
- **Boxes and the gap in the hand** (2026-12-24): the deck is a wall for every box (`aways`), like the cards. Where a card has been laid the hand has a gap, and the box of the rubble went down through it behind the rail.
- **The corner** (letter 49, 2026-12-24; corner.js, corner.css, corner.check.mjs): deck, map, wiki, menu stand at the top right of every page of a run, in this order and at the same place. A fifth thing does not go there, and a page that has one of them not leaves its place empty. What her deck will be stands under its number, so nothing moves for it.
- The map over a fight is the same chart as at a stop, drawn flat (`flat` in road.js answers the same questions as the picture in space): one code tells what lies on it. It changes nothing of the fight, and goes with a second press, M, Escape or a press beside it. Escape leads back from a map only where one has asked for it.
- Keys: D is the deck at a stop and C in a match, where D is the swing; M is the map everywhere. The sound has no key any more; its switch is in the menu.
- The hulls at the upper edge are smaller in windows under 1500 px, smaller again under 1200, and on phones under 760 px, for his ends where the corner begins (frame.js, SIZES; table.js, `sizeNow`). When the window changes the edge is written anew; `corner.check.mjs small` goes over nine sizes.
- 2026-12-24: what the box of a number says is made in signs.js (`boxOf`), apart from the page, so that a test can read it. Whoever brings something is named by `called`: a card, a kind, a part, the rubble. What hits an end of her without a side in its event is told by the space that was hit and where she lies at that moment (`endAt`); wounds.mjs reads it the same way.
- 2026-12-24: a gun that has fired carries the sign `load` (a round in a turning arrow) and no words; its box says what one order does, and the list behind "?" has it while a gun is empty (page.js, `told` and the list).
- 2026-12-24: what comes to lie under a mouse that rests is not pointed at before the mouse moves (road.js, `points`). A card picked at the hooks lets the map come up under the hand, and the page told of whatever old stop lay there, beside "Go".
- **The small +** (letter 52, 2026-12-24, the owner for every game: "cards should show if they have an upgrade or not. Little + next to the card title!"): a refitted card's name is "Torpedo+" in words.mjs, so whatever names a card has it, the wiki too; a sentence that needs the plain name asks for `plain`. On a page it goes through `named` (named.js): our green of what is better (`--does`), one piece with the name, read aloud as "refitted". At a picture without a name (his deck on the map, what lies in a wreck) it has the picture's corner. The weld stays. At Cover a card has its + when it is refitted, not before. `plus.check.mjs` walks every page with a deck of refitted cards. A captain's ships in the sentence of the last page ("two Corvettes at her bow") are kinds and have none.
- One of hers that is held over what it can go to lies there already, at the space it will stand on (`lays`, scene.js), and where she or he will have carried it when the turn is over lies its mark, large, until the next thing is done (`went`). What it cannot reach is framed red and carries the reason as a sign, held and for two seconds after: `far` with the spaces that are missing, `full`, `blocked`, `held`, `shut`, `idle`. No word at the pointer. (Letter 53, 2026-12-24.) No order goes part of the way by the rules, so nothing shows a number of turns. Drones over a bay still say it in words: there is no sign for never.
- Whoever hits her at the END after this one points at the bay it will hit (`hitsNext`, plan.js): she goes two spaces on before it fires, so it is another bay than the one beside its square now. That bay has its dashed frame unasked, and End turn says for how much (`soon`, page.js). Whoever does nothing to her where it goes has a thin grey square, and so has a long shot that comes down where she will not lie: red is only what costs her something. (2026-12-24, letter 53, 2: "Red squares are places in space, and my ship leaves two columns a turn.")
- The line of a great gun, hers or his, goes from the hull one sees to the one it hits as that one lies there now, to its ring, its cross or its number (`lines`, guns.js): from the ship as it lies, or from the bay that is lit in the outline of where it will lie, when it turns before it fires. The lanes as the rules have them, where everybody will be by then, show while the ship is pointed at. Where he turns, his outline stands and not the ground he sweeps: whoever lies in that and is crushed says so itself. A bar along his side means a full side and nothing else.
- Pointed at somebody whom a blow of his has to do with, that one, whoever is at the other end and the line between them stay bright, and the other red rings, lines and arrows go pale (`dims`, signs.js).
- What could come only next turn is dashed and has no filling, also while End turn is pointed at.
- 2026-12-24: a ram of the turn after this one stands where the two will meet (`rams`, page.js), as long as an order of this turn still changes it or it costs her nothing; on End turn the sign of the ram stands beside "next turn". It is true for the way he goes if he has sealed no swing, and its box says "Unless he swings" where he may have (`ramNext`, rules.mjs). A ram that nothing changes any more stays a dashed edge on her, like all else that comes next turn.
- 2026-12-24: one of his pointed at, with nothing in the hand: at each of hers that one order brings to him stands what it takes off him, that he breaks, that it stops what he is about to do, and that it is lost (`senders`, `weighs`, page.js). What stands at his while one of hers is in the hand is read from the same played turn (`deed`; `does` in rules.mjs), so the two ends cannot say two things. All have the same weight: the page compares and gives no advice. The signs are no handles: a second press on one would send a ship that was only meant to be put down.
- 2026-12-24: one of hers held over a free space: at itself what it does and stops this turn, and dashed what it stops in the next; dashed at each of his that it could get to from there next turn, what it would take off him (`onward`, `thence`, page.js; `stands`, rules.mjs). Until then "stops it" stood over every space as soon as a torpedo came through this turn, for a torpedo that has hit is gone as well. A sign that has to stand off is tied to its space by the thin line.
- 2026-12-24: a finger on a ship of his has that ship, also when a ×2 lies beside it: the browser gives the press to the button, and table.js gives it back (`nearly`).
