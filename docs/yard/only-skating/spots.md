# Only Skating: every spot has its trick

What this is for: an ordinary fight is two or three small foes at a place, and the place does nothing. From here every
place has one thing that skating can do to it. It is said in one sentence before the first card, marked on the stage
where it is done, and paid on the spot.

There are 47 ordinary fights: 18 in Act 1, 14 in Act 2 and 15 in Act 3. One of them is bare floor on purpose. The
undercity's three keep the habits they have. Bosses, hard fights and the Last Park stay as they are. Numbers are for
Hard.

Beside a number stands where it comes from. **Counted**: over turns out of whole Hard runs, with every order of the
cards tried. **Tried**: the rule laid over the engine in a throwaway script, and decks out of whole runs sent into that
fight with 60 health, played by a plain chooser that looks one turn ahead. In Act 1 that is 19 arrivals with nine
different decks (the starter in the three opening fights), 13 or 14 decks in Act 2 and 9 in Act 3, where they are thin,
3 to 9 cards, because that is what the test players arrive with. **Played**: by hand, with one deck or two. Anything
else is a sum or a guess, and says so. **Rows**: the fight as it is in the game, on Hard, by the careful player from
twelve boards that whole runs came to an ordinary fight of the act with (`players/spots.ts`); health it cost without the
trick and with it. He doesn't know a trick is there and looks one turn ahead, so he does it only where it helps him at
once.

An entry with **Rows** is in the game, and its sentence and rule are the ones the page shows. The others are still to
be built.

*On the stage* in each entry goes by the places the sets' builder has planned, one for nearly every fight
(`client/spots.ts`): what she rides, what a person would name first, and what is seen to move when the trick is done.
The word in code type is that moving thing's name, for the set to play.

## The rule of the whole

1. Each ordinary fight has one sentence, and no other rule of the place beside it.
2. There are three sorts. **A trick to go for** is done once, in a line, a landing or a ride, and pays. **A place that
   does something by itself** does it to whoever is there, and she skates with it or against it. **Bare floor** does
   nothing.
3. A trick asks for another line than the biggest landing. What a big landing does by itself is no trick.
4. It is open until the first of them falls, and the landing that fells him may still do it. After that a fight is
   mopping up and everything is free. An entry says so where it is open all fight.
5. Done, it is paid at once, on the stage. Not done, the sign goes dark and nobody says a word.
6. It pays what a run keeps: coin, a card, work on a card, a part, a tip, fewer foes further on. Where the pay stays in
   the fight (a foe gone, a turn without their hits), the trick has cost the landing. No health is ever paid, for
   anything.
7. Nothing is capped. A deck that clears a room on turn 1 clears it, and is asked whether it could have done both.
8. What a place does to her is said before the first card and has an answer. A blow is met by Block. In Act 3 a place may ask
   health instead, which Block doesn't stop: then other cards, a smaller landing, a ride or the place's own trick is the way
   round it, and the landing that wins the fight is free.
9. The trick takes the place of the spot's bonus for a kind, so there is one thing to read.
10. The map says each spot's sentence and what it pays, so a fork between two fights is a choice.
11. The sentence is a rule before it is a line: after it a stranger can say what to do, with the picture and nothing
    else. Where he can't, it is written plain, even if it sounds less good.
12. Nobody speaks when a trick is done. The thing moves and the pay goes where it goes, with its sound, and that is the
    answer.
13. Every trick has a reason a person would accept if he asked. It is kept here (*Why*) and said nowhere on the page.

## On the page

**The sign** lies in the page's top left corner, in the same place in every fight: the thing the place has with the number
that counts, what the rule does as one to three marks with a number each, and what it pays, on paper. Where the place favours
kinds, those follow with what each gives. How the signs were made, and every one of them, is in [signs.md](signs.md); each
row of `mechanics/line/spots*.ts` has its own under `sign`, `client/spot-sign.tsx` draws it, and `client/place-marks.ts` has
each picture's words.

**The sentence** stands over the sign, large, as the fight opens, and folds into it at the first press. The press is heard
and not caught, and no clock takes the sentence away (the owner, 23 December 2026, ADDENDUM-281). The pointer on the sign,
or a finger held on it, brings it back with the exact rule under it and each picture's meaning.

- *Desk, 1728 by 934:* two lines at 32 px, from the page's margin; on the narrowest page 26 px, and three lines in the Last
  Park. It is clear of her head and of every foe's badge.
- *Next in,* at the page's right edge, has who steps in once the room is cleared with what he does to her as he comes, his
  hit and the sign of anything else; under it, smaller, whoever comes after those, or how many lots where there are more.
  `At 1 left` stands before them where they come as soon as only one is left (Act 2, on Hard).
  On a phone it is how many, "4+2".
- *Phone, 844 by 390:* two lines at 15 px over a sign 32 high; the finger's place reaches past it to the page's edge.
- So **no sentence is longer than 75 characters**.

**The mark** is a ring chalked on the thing itself, as a skater who was here before would have left it: on the bell, on the
engine's door, in ink round the price on her poster. The stage lays it on whatever stands at the spot's `sign` (`near` on a
phone), in the thing's own perspective and light, and it goes with the thing when that moves (`client/skin/chalk.ts`).
It wakes, gone over again in the page's bright colour, when what is on the line would do the trick, and the sign's edge
lights with it; it is struck through as the trick is done, and rubbed out once it can't be. A ring in the air round
nothing says nothing: `render/spots.ts --where` says how much of one lies on something.

**The button.** Whatever would do it says so before she does it: Land wears the trick's name on its top edge, as it
wears an Ultimate's, and so does Ride. The preview says the outcome in the same breath as the damage: "Fells the
Sergeant. Two go home."

**Done:** the thing on the stage moves, and the pay flies off the sign to where it goes: the purse, the deck, the parts,
the sign that says who is next in, the map. A card or work on a card is chosen after the fight, and is seen to be won
now. Then the sign is gone, but for what of the place still counts. **Not done:** the light goes out of the sign, and that
is all.

**The map.** A stop's words are the fight, who is there, the sentence, and the place's sign with each picture's meaning.
There is no second wording for the map. The tag on the stop's rim shows the place's thing and what it pays. A follow-up
shows its own as soon as it is dealt.

**The spot's bonus by kind** goes from ordinary fights, and stays at hard fights, bosses and the Last Park. The kinds
stay in the data, because When in Rome, Locals Only and Old No read them; the sign and the stop show them while she has
something that does. This touches the owner's words of 2026-12-20 ("Skate areas give bonuses by kind", LN616), so it is
his to overrule: the bonus could stand beside the trick with no change to anything below but one more thing to read.
What it costs: a grind deck loses 3 Block a grind at 21 of the 47 fights, and a spin deck its better curve at 18.

**A test player** looks one turn ahead and counts health, foes and Block, so what a trick does in the fight it finds by
itself. It must be told two things, both in `mechanics/line/value.ts`. What a run keeps is worth: a card of three 25
coin, a Throw 50, a Fix 50, a Double 80, a part 100, a tip 10, at the coin's own rate (0.1 health each). And where a
trick takes several turns, how far along it is: each row of the table gives a `worth` between 0 and its pay. The rows
then say for each spot how often it was met, done and possible, and what the fight cost with it and without.

**What it pays, added up.** One more good fight an act is 15 coin and a card of three, some 40 to 65 coin's worth. A run
meets about 3.5 of these in an act besides its opening fight. Worth in coin, as a shop would have it:

| | Spots that pay the run | A spot, on average | An act, all done | An act, as a good player does them |
|---|---|---|---|---|
| Act 1 | 9 of 14 | 20 | 71 | 48, two in three |
| Act 2 | 10 of 12 | 31 | 110 | 55, one in two |
| Act 3 | 8 of 13 | 30 | 103 | 52, one in two |

## Act 1

### 1. New Boots (`a1-new-boots`, stairs)
Bare floor, on purpose: a new player's very first fight. No board, no mark, and the spot's bonus goes here too, so there
is nothing to read but the cards.
- **On the stage:** she rides two planks laid down the longest `stair` in the city, for prams. Nothing moves for a
  trick, because there isn't one.
- **There:** two Troopers (18), who start a turn late, as now.
- **The turn:** with three tricks in the hand she lands, and one is down before they start. With two Braces she rides,
  and sees that a line grows. That is all a first fight has to say.
- **Clears on turn 1:** 36; the starter can't. **Lacks:** nothing.
- **Rows:** 0 as before, over in two turns.

### 2. Boots on the Stair (`a1-first-boots`, stairs; one of three opening fights)
> **On your first ride the back two trip on the stairs and don't hit you.**
- **On the stage:** the same planks and the same stair, straight up out of the picture. The back two go down on their
  faces, and their `helmets` go on without them, bouncing, all the way to the bottom.
- **The rule:** once, at her first ride, before they act: the two behind the front man lose the move they show. The
  front man keeps his feet and hits for 5, since his loot counts who is standing, and the closing-in hit of 2 comes as
  ever. So 7 comes where 23 comes today. Open while two or more stand.
- **Why:** a stair is no place to stand in a row in boots that size, and she comes down it from above.
- **Pays:** two blows, and a line that goes on.
- **There:** three Troopers (18), as now.
- **The turn:** everybody has the starter here. *Ollie, Nose Grab, Boneless, Ollie, Ollie 180:* land Ollie, Nose Grab
  and Ollie 180 for 20, one is down, and the other two take 9 off her. Or Nose Grab, Boneless and Ollie 180: 7 Block for
  the 7 that comes, and next turn starts with two tricks up. *Brace, Ollie, Ollie, Ollie Flip, Brace:* 18 now and 12
  back, or Ollie Flip behind both Braces, or land now and keep the fall for a turn that needs it.
- **Clears on turn 1:** 54; the starter can't.
- **Tried:** 13.0 health today, 7.4 with this. With all three falling and nobody closing in the fight cost 0.6, which is
  why one keeps his feet.
- **Rows:** 16 without, 12 with. He takes the stair in six of twelve; who rides for it whatever is in the hand pays 28.

### 3. Wrights at the Bottom (`a1-first-shrine`, stairs; an opening fight)
> **Keep 1 energy and a Wright runs after the pram instead of hitting you.**
- **On the stage:** the same stair at dusk, with cart wheels leaned along it. Named first: the `pram`, at the top this
  time, with an energy wheel on it that is lit as long as she has one left. It bounces all the way down, a Wright after
  it with his robe held up.
- **The rule:** every turn, all fight. If she ends her turn with an energy left, landed or ridden, the front Wright of
  those still up loses the move he shows. What is left over is gone at the turn's end anyhow, so nothing is taken. He brings the pram back up. One kick a turn.
- **Why:** it has wheels, and it is getting away.
- **Pays:** his move: 6 off her, or 5 mended on each of them.
- **There:** two Wrights (31), as now.
- **The turn:** *Brace, Brace, Five-O, Ollie and the Pebble:* Brace, Five-O and Ollie are 8 with 9 Block, and 3 of 12
  gets through. Five-O, Ollie and the pram are 8 with 4 Block, and 2 of 6 gets through. *Pebble, Ollie, Ollie, Ollie
  180, Boneless:* 18 and 12 back, or 12, the pram, and 6 back. It is worth most with the Pebble in the hand, and on the
  turn they would mend.
- **Clears on turn 1:** 62; the starter can't.
- **Tried:** 2.4 health today. A player who only counts health never kicks and still pays 2.4; one who kicks every turn
  pays 9.1 and stays six turns. So it is right once or twice, which is what a first fight should teach about an energy.
- **Rows:** 6 without, 4 with; 4.3 turns. He kicks it in eleven of twelve, when the energy would have bought him less. A player
  who kicks every single turn, whatever it costs him, falls in six of twelve.

### 4. The Morning Bell (`a1-first-bell`, stairs; an opening fight)
> **Every second turn the bell rings: the Sisters kneel and don't hit you.**
- **On the stage:** the same stair at first light, a handbell on every tenth step. Named first: the `bell` at the head
  of it. Its rope goes tight the turn before. Then it swings, the handbells answer all the way down, and both Sisters
  are on their knees with their backs to her.
- **The rule:** the place's own. On turns 2, 4, 6 and so on the Sisters have no move; the bell is drawn where their hits
  would be. Closing in still comes if she rides.
- **Why:** they kneel at the bell; it is what they are there for.
- **Pays:** every other turn without their hits.
- **There:** two Sisters (34), as now. Their penance is 3, and 1 more for each trick she plays.
- **The turn:** *Nose Grab, Ollie, Ollie Flip, Brace, Pebble:* two tricks and an Ollie are 20 with 3 Block, and 10
  comes. Or Ollie, Ollie Flip and Brace: 12 with 5 Block, and 8 comes. *Ollie 180, Ollie, Ollie, Brace, Nose Grab:* 20,
  or ride with it for 8 and a Grip into the turn they kneel. So a short line on turn 1, and everything on turn 2, when a
  Brace is no use.
- **Clears on turn 1:** 68; the starter can't.
- **Tried:** 5.7 health today, 3.6 with the bell; 5.3 turns, then 4.6.
- **Rows:** 5 without, 3 with; 5.0 turns and then 4.2.

### 5. Pressed Men (`a1-sacks`, ledges)
> **Fell the Sergeant and his men go home: the fight is won.**
- **On the stage:** she rides the granite edge of a tram stop. Named first: the press gang's tram, bars on its windows
  and hands out between them. When the Sergeant is down its `doors` open, and the men walk off whistling, and so does
  everybody inside.
- **The rule:** all fight. When he falls, whatever felled him, every Trooper still up leaves, and the fight is over. Each who leaves
  has been at whoever waits at the act's gate before she gets there, and takes 50 health off him (80 on Regular): the plate he
  would have pulled off the Pay Wagon and the blow that comes with it, and as much off anybody else who stands there.
- **Why:** they were pressed. Nobody has paid them, and he is the one who dragged them here.
- **Pays:** the men she didn't have to fell, and up to 100 off the act's boss as his fight opens.
- **There:** a Trooper (18), the Sergeant (39), a Trooper (18), so what runs on from the Sergeant takes a man with it.
  He was to start with 12 Block; the fight is a turn shorter without and costs the same, so he hasn't it.
- **The turn:** *a spin deck* has 21 with 10 Block: a Trooper down now, or the Sergeant half way. *A grind deck* has 32,
  which fells a Trooper and hurts the next, or leaves the Sergeant on 7 with both his men still paid for. *A bigger
  hand* has 83 on him, and what runs on takes a man with it: with 56 or less he is the only one who falls.
- **Clears on turn 1:** 87. The two men are worth more on their feet, and that takes 39 to 56, not 87.
- **Tried:** 5.0 health today, 4.8 with this, 3.0 turns for 3.4.
- **Rows:** 2 without, 2 with; 1.9 turns and then 1.4. The men go home in eleven of twelve.

### 6. The Holy Stair (`a1-pilgrims`, stairs)
> **While both stand, land exactly one trick. Plain cards don't count.**
- **On the stage:** she rides the handrail up the middle of a church stair, past a saint's bronze foot as big as a tram.
  The `steps` light one after another from the top to the bottom as she goes over all of them, and the view drops back
  to show how far that is.
- **The rule:** once, while both stand: a landing with exactly one trick in the line, and as many plain cards as she likes.
- **Why:** pilgrims take a step at a time on their knees. The whole stair in one go is a trick, and somebody will talk about it.
- **Pays:** a second card of three after the fight.
- **There:** two Sisters (34), as now.
- **The turn:** *a spin deck* has 27 in three tricks with 7 Block, or 19 in one (Ollie Flip and two Ollies) with none.
  *A grind deck* has 18 with 12 Block, or 11 in one (Five-O, Ollie, Brace) with 9. The Sisters' penance counts tricks as
  well, so the small landing is also the quiet one.
- **Clears on turn 1:** 68, in two or three tricks. In one, it takes the best single trick she owns, and every plain
  card.
- **Played:** 0 health for one try, 3 without.
- **Rows:** 2 without, 2 with. Done once in twelve by a player who doesn't look for it; for one who holds out for it, always,
  and it costs him 4.

### 7. Sisters on the Stair (`a1-knees`, stairs; comes back after the Holy Stair)
> **Land three times, each landing bigger than the one before it.**
- **On the stage:** the same stair at night, hollows worn in it by knees, and nothing but candles for light. Its three
  flights are dark. One `flight` lights for each landing, and at the third a Sister sits down on the top step.
- **The rule:** while a Sister stands. Each landing that deals more than the one before it lights a flight; one that
  doesn't is the first flight again.
- **Why:** the Sisters go up it a flight at a time, and each flight is worth more than the last. So she does it their way.
- **Pays:** Throw a card away.
- **There:** two Sisters (34), as now.
- **The turn:** *a grind deck* has 32 now. Or 11 with 8 Block, then 20, then 36: 67 in three landings for their 68, and
  the Pebble is gone. *A spin deck* has 21 now and wants a smaller one first, which means Block. The first landing is
  the question: how small can you start and still get home?
- **Clears on turn 1:** gets nothing but the turn. A strong deck can start with one Ollie.
- **Rows:** 3 without, 3 with. He never does it: the fight is over in two landings, and a Throw is worth nothing to a player who
  looks one turn ahead.

### 8. The Wrights' Shrine (`a1-hung`, rail)
> **While both stand, land three tricks or more, first and last the same kind.**
- **On the stage:** she rides the altar rail under a spoked wheel as high as the hall, small ones hung round it like
  bells. One after another along the rail the `wheels` start to turn and ring, and coin falls out of them.
- **The rule:** once, while both stand: a landing of three tricks or more, the first and the last of the same kind.
- **Why:** a wheel ends where it began. The coin is what the pilgrims stuck between the spokes.
- **Pays:** 25 coin at once.
- **There:** two Wrights (31), as now.
- **The turn:** *a spin deck* has 97 with Big Spin and Barricade, which wins, or 32 end to end (Barricade, Encore,
  Five-O) with 31 Block. *A hands deck* has 74 either way: for it the trick is only the order, and it has to see it. Two
  tricks of a kind and no third is a reason to ride once.
- **Clears on turn 1:** 62. Half the time it can have both, by playing its odd trick in the middle.
- **Counted:** the biggest landing does it 3 times in 100, a hand can 33 times, and it costs a tenth of the landing.
- **Rows:** 1 without, 3 with. The coin in four of twelve, and it is what he paid for it.

### 9. Wrights (`a1-rite`, ledges)
> **The front Wright takes your last trick. Leave him up a turn: it's Fixed.**
- **On the stage:** the same hall later, the great `wheel` down on the work table with half its spokes out. He puts her
  card between two of them and turns it once, saying something, and the card comes out with a gold edge.
- **The rule:** all fight. As a turn ends, the front Wright takes the last trick she played that turn; a turn without one
  he waits. If he is up at the end of the next he does nothing else, and the card is Fixed for good there and then; if it
  was Fixed already it has 4 more points for good. He keeps it till he falls. Felled sooner, he gives it back as it was.
  The other Wright takes nothing, and only hits and mends. (He was to give the Fix as he fell. Paid when he has blessed
  it, she sees it done, and may then fell him or not.)
- **Why:** to a Wright every wheel is holy and hers have never been blessed. He means it kindly.
- **Pays:** a Fix on a card she chose by playing it last.
- **There:** two Wrights (31).
- **The turn:** *a spin deck* has 117, which wins now, or 35 on the other Wright with the card it wants fixed played
  last. *A hands deck* has 48 with 15 Block whichever trick comes last, so which one is it? Then it has to leave him
  alone for two turns and land on his friend.
- **Clears on turn 1:** 62, and gets nothing. For a Fix it has to look at a man for two turns.
- **Played:** 3 health for it, 0 without.
- **Rows:** 2 without, 2 with; 6 for one who waits for his Fix every time and has it in all twelve.

### 10. Wanted (`a1-poster`, ramp)
> **The Provost's Man does nothing until you play the kind you play most.**
- **On the stage:** she rides the curl of old posters at the foot of a wall. Named first: the `poster`, her own face
  four floors high, badly drawn. He looks from it to her and tilts his head. If she wins, it comes off the wall at the
  top and folds down over itself.
- **The rule:** all fight; in the fight the sentence names the kind ("until he sees you do a flip"). The kind is the one she has done most this run, set as the fight opens (*a flip, a spin, a
  grind, a hands trick*). The Provost's Man does nothing until a trick of it goes into her line; from that turn on he
  moves as he always does. Win without it, and for the rest of the act no Provost's Man is sure: each loses his first
  move, and so does The Provost.
- **Why:** the picture on the wall is a bad one. All he has to go by is what they say she always does.
- **Pays:** him, for as long as she can do without, and the act's other
  Provosts a turn late.
- **There:** a Provost's Man (48) and a Trooper (18), as before. A second Trooper was tried and made it the dearest fight
  of the act for whoever plays their favourite kind by habit (3.0 health, then 6.9).
- **The turn:** *a spin deck* has 143 with the Big Spin in it, and the room is 66. Without it 61: the Trooper is down,
  and he is still squinting. *A hands deck* has 77, or 33 without its hands. Take a Trooper with what is left, and
  think again next turn.
- **Clears on turn 1:** 66, with its favourite. To do it unseen, it has to be as good at something else.
- **Counted:** a hand can keep off its favourite kind 92 times in 100, for 43 in 100 of the landing.
- **Rows:** 3 without, 3 with. Unseen in one of twelve.

### 11. The Bell Tower (`a1-bells`, ramp)
> **Land 1, 2 or 3 tricks: the bell with that number hits the one below for 18.**
- **On the stage:** built: she rides the lip of a ramp of old bells at the top of the tower, by the great cracked one. Over
  each man hangs a bell, with a 1, a 2 or a 3 chalked on it.
  The bell she rings (`fall-1` to `fall-3`) comes off its yoke and lands over the man under it, down to his boots, still
  ringing.
- **The rule:** all fight. A landing with exactly one, two or three tricks (plain cards don't count) brings down that
  bell when the landing is done: 18 to whoever stands under it, Block first, and once for each bell. The bells hang over
  places, so a bell over an empty place comes down on the floor, and counts. All three down: the tip.
- **Why:** the frame is rotten and she rides the lip of the bells. So many knocks, and that one comes off.
- **Pays:** 18 each time, on a man she wasn't landing on, and the tip that marks the
  Unbending on her map and makes them pay more, or a little coin where she can't reach them.
- **There:** a Trooper (18), the Sergeant (39), a Trooper (18), in that order, so the second bell is his. Nobody has more
  health for the bells' sake, and the dearest ordinary fight of the act is one of the cheap ones.
- **The turn:** *a spin deck* has 52 in three tricks with 27 Block, and the third bell is over a Trooper; or 30 in two
  with 24 Block, and 18 more on the Sergeant; or 12 in one, and the first Trooper gone. *A hands deck* has 24 in two or
  21 in one. Every landing drops something, so it is always which, and on whom the landing goes instead.
- **Clears on turn 1:** 75. One bell, no tip.
- **Tried:** 10.1 health today, the dearest ordinary fight in the act; 6.2 with the bells, 3.8 turns and 3.4. With the
  Sergeant at 39 it is 4.5.
- **Rows:** 6 without, 1 with; 2.4 turns and then 1.8. All three bells never: two are down when the last man is.

### 12. After the Bell (`a1-curfew`, rail)
> **It's dark: until you land nobody can hit you. They only close in.**
- **On the stage:** she rides the top beam of a row of stocks, in a square that is asleep: every shutter closed, a
  nightcap on the street lamp. When she lands the `windows` light one after another from where she is, and then
  everybody is looking at her.
- **The rule:** the place's own. Until her first landing a ride takes their moves from them, all of them. Closing in comes
  as she rides, 2, 4, 8, as ever. They show what they would do all along, so she can read what a landing brings; from the
  turn she lands they do it.
- **Why:** there is a curfew, so no light is lit. A landing makes a noise.
- **Pays:** the turns before it.
- **There:** a Provost's Man (48) and a Sister (34), as now.
- **The turn:** *a flip deck* has 77 of the 82 that stand there now, or one ride for 2 and all of it. *A grind deck* has
  29, and two rides for 6. Each turn in the dark costs twice the one before and the line is bigger each time: when is it
  enough?
- **Clears on turn 1:** and is never seen.
- **Tried:** 5.8 health today; 0.5 for whoever rides twice first, 1.5 for a player who lands as soon as it looks well.
  If the act has gone soft this is the first place to look: with a second Sister, and closing in from 4, it is 2.
- **Rows:** 2 without, 2 with, 2.5 turns.

### 13. Fair Shares (`a1-shares`, ramp)
> **Fell just one with a landing, and the others don't hit you that turn.**
- **On the stage:** she rides the sack chute down from a loft. Named first: the `scales`, for grain, as high as a house,
  with a pile of boots in one pan. His things go in the other, it comes down with a bump, and the rest have all got hold
  of the chain.
- **The rule:** all fight, every time: a landing that fells exactly one while others stand costs the rest the move they
  show.
- **Why:** they haven't been paid. Two at once, and there is nobody left to share with in peace.
- **Pays:** a turn without their hits.
- **There:** a Wright (31) and three Troopers (18), one more than now. Their loot goes by how many stand, so a man fewer
  is less from each of them too.
- **The turn:** *a flip deck* has 28 with 18 Block, which is just the one. *A grind deck* has 24, the same. With 45 it
  is one too many: two are down, and the other two hit. So play one card fewer, or name the Wright and let the men be.
- **Clears on turn 1:** and nobody shares anything.
- **Counted:** a landing fells exactly one by itself 52 times in 100, and can 77. The softest trick in the act.
- **Tried:** 4.7 health today. With the third Trooper 3.3 for a player who takes it as it comes, and 0.4 for one who
  fells them one by one. Were it once a fight, 3.2 and 1.3.
- **Rows:** 4 without with two Troopers, 2 with a third and the scales. They share something out in five of twelve, and in seven
  if he goes for it.

### 14. Pressed Men Again (`a1-again`, rail; comes back after Pressed Men)
> **Every second turn a tram hits each of them for 25, and you if you landed.**
- **On the stage:** the same stop at night. Named first: the `tram`, out in the dark with its one lamp, which shows the
  turn before. It goes through from left to right with everybody on the front of it, and she goes along its side. (The
  sets' plan lays it on its side for this fight. It has to run.)
- **The rule:** the place's own, at the end of turns 2, 4 and so on, before they act: 25 to each of them, and 25 to her
  if she landed that turn. Block meets it, and it never costs her a Grip. A landing that ends the fight ends it before
  the tram.
- **Why:** it is a tram stop, and the last tram does not stop. On a landing she is standing in the road.
- **Pays:** 25 on every one of them.
- **There:** two Troopers (18) and the Sergeant (39), as now.
- **The turn:** *the starter's hand* is 26 now, or 20 on the Sergeant behind a Brace, taking 16, and then a ride on turn
  2 takes all three. *A grind deck* has 44 with 30 Block: both men down, and the Sergeant on 31, 6 too many for a tram.
  *A flip deck* has 30 with 18 Block. So turn 1 is for putting them where the tram will do it, and turn 2 is for not
  being there.
- **Clears on turn 1:** 75, and it has gone before the tram.
- **Tried:** 2.9 health today, 2.6 with it; 3.5 turns, then 2.9.
- **Rows:** 3 without, 5 with; 2.3 turns and then 1.8. The tram comes through in nine of twelve.

### 15. The Nave (`a1-marble`, floor)
> **While both stand, ride on: if they leave your first trick, you Double it.**
- **On the stage:** she rides the lid of a knight's tomb, black marble, under a censer as big as a boat. Named first:
  her `reflection` in it. It does the trick a moment after her, and then it comes up out of the marble as a card.
- **The rule:** once, while both stand: a ride with more tricks up than they are about to polish away, so that the line's
  first is there when they have done. The button says it as she rides. Each Attendant's polish takes the last trick of a riding line, so on turn 1 two go off the end, and
  a wipe-out takes them all.
- **Why:** the marble is polished like a mirror, and what is done over it long enough stays in it.
- **Pays:** Double that card.
- **There:** two Attendants (29), as now.
- **The turn:** *a spin deck* has 74 now, which wins. Or it rides for nothing behind 22 Block with the trick it wants
  twice in front, and Barricade and Five-O go off the end. *A hands deck* has two tricks, and both would go: it needs a
  third behind the good one, however small.
- **Clears on turn 1:** 58, and has to let two men polish its line for a second copy of its best card.
- **Played:** 7 health for it, 1 without.
- **Rows:** 1 without, 1 with. He never rides for it; one who does has the second copy every time, for 7 health.

### 16. Spoken For (`a1-label`, rail)
> **Your first grind scores nothing: it hits the front one for 12 instead.**
- **On the stage:** the same tomb, with brass stoppers screwed along its edge and a label on everything. Named first:
  the `stopper` at her end, a kind's sign on its lid. It goes past one Attendant's ear and into the other's visor.
- **The rule:** all fight, once a turn: the first trick of the kind shown scores no points (its symbols count) and does 12
  to the front Attendant. It is grind on turn 1; after that they stop up the kind she did most the turn
  before, and the sentence names that one.
- **Why:** museums screw stoppers to a ledge against skaters. They come off.
- **Pays:** 12, now, on whoever is in front.
- **There:** two Attendants (29), as now.
- **The turn:** *a spin deck* has 126 with a Five-O thrown away on it first, and 92 without a grind at all. *A hands
  deck* has no grind today, so 24, and next turn the stopper is on hands. So the small one of a kind goes first, or
  stays in the hand, and the order in which a hand is played is worth a third of it.
- **Clears on turn 1:** 58, or 46 and a stopper.
- **Rows:** 0 without, 0 with. A stopper goes in eight of twelve.

### 17. The Statue (`a1-statue`, bowl)
> **Land on the knight for 12 or less: a falling statue takes the other out.**
- **On the stage:** she rides the lip of a dry fountain. Named first: the `statue` in it, a rider with no head, and the
  head in the basin. The knight takes one step back. There is a pause. It goes over slowly, and there is an Attendant's
  glove sticking out.
- **The rule:** once, while both stand: a landing on the knight that deals 12 or less. The number is chalked on his
  breastplate. The Attendant is out of the fight, and the knight, who has gone over
  backwards, loses the move he shows.
- **Why:** he is in a hundredweight of plate, and the statue has been loose for years. A hard landing knocks him down where he stands.
- **Pays:** the Attendant.
- **There:** a knight of the Unbending (56) and an Attendant (29), as before: no Block on turn 1.
- **The turn:** *a spin deck* has 66 with 21 Block on the Attendant, who is only 29. Or Ollie Flip for 10 on the knight,
  and Block with the rest. *A hands deck* has 37, or Boneless and Hang On for 12 with 12 Block. A big hand has to look
  for a small landing in it.
- **Clears on turn 1:** 85. It doesn't need the statue.
- **Tried:** 5.8 health today. Going for it costs 5.6; taking it when it suits, 4.0.
- **Rows:** 3 without, 4 with, the knight without his Block and his man out of the fight in five of twelve, or in ten if he goes
  for it.

### 18. The Closed Bridge (`a1-bridge`, gap)
> **Ride on when he shows his Hammer: it misses, and any next stop is open.**
- **On the stage:** she rides the broken end of a parapet, by a drawbridge stuck half up in the fog. His Hammer goes
  through the `parapet` where she was. The stones go down, and there is a wait, and then a splash. He turns round like a
  gate.
- **The rule:** once: ride on the turn he shows his Hammer, and it misses. He turns round next, as he always does. When
  she has won she may go to any stop on the next row, this one time.
- **Why:** he is very slow, and she isn't there. With the parapet in the water the barrier is down, so nobody says which way she may go.
- **Pays:** the Hammer, and any stop she likes next.
- **There:** a knight of the Unbending (56), alone, as now: Block 12 and 4, then the Hammer for 13, then turning.
- **The turn:** the Hammer is on turn 2. *A hands deck* has 39 with 11 Block on turn 1 and 20 or so to go on turn 2:
  finish him, or hold it and go over. *A spin deck* has 60 to 130, fells him on turn 1 and goes on along its own path.
- **Clears on turn 1:** 68 through his Block, and takes the road it was on.
- **Tried:** 7.0 health today, 0.5 for whoever goes over him, since the Hammer is most of what he does. More health on
  him changed nothing.
- **Rows:** 1 without, 0 with. The Hammer misses her in two of twelve, in nine if he waits for it, and that costs 2.

### The undercity's three (`a1-under-robe`, `a1-under-safety`, `a1-under-hush`)
They stay. Brother Many comes apart into two Handfuls when he falls, and Bedtime, the Inspector and Quiet Please each
have a habit that is already a rule about how she skates. A trick of the place beside a habit would be two rules to
read, and their spots' bonus goes for the same reason. What they get is the board and the map's line, since today a stop
in the drain says nothing about them:

| Fight | On the board | On the map |
|---|---|---|
| Brother Many | **Fell him and two Handfuls crawl out. Each spoils a spin in every landing.** | the same |
| Health and Safety | **Each ride, Bedtime hits 3 harder. A landing under 12 spares the Inspector.** | the same |
| The Reading Room | **Your third trick each turn scores nothing. The last card in hand is eaten.** | the same |

- **On the stage:** a rusted pipe by a drain mouth plugged with `bones`, which fall out when he comes apart; the foot
  board of a bed as big as a room, under a hundred `rules`, one more of them lit for each turn she rides; a trolley of
  wet books under one green `lamp`, which goes out at the third trick.
- **Why:** what each of them does is what he is: a robe full of hands, a bedtime, a form to be passed, a library.
- With the kinds' double gone Quiet Please and Lost Property hit for 1 less each time, so that the Reading Room costs what
  it did.
- **Rows:** Brother Many 6 without the board's line and the kinds gone, 6 with; Health and Safety 7 and 7; the Reading Room
  12 and 12.

## Act 2

The rows of what a meeting costs were counted on 23 December while a paid Bailiff still fought for her. He no longer does
(the same day), and the rooms ask a little more since: on the first 12 boards, by the room alone, Scouts 8.9 health on
average, The Teeming 7.4, and on 10 of them The Field Kitchen 7.6 in 4.4 turns. The rest have not been counted again.

(Since 24 December 2026 whoever steps in hits for 3 or 4 on Hard, less than the 11 or 13 told of below, and a man's moves after his
first hit 2.4 times harder: [level.md](level.md).)

**On Hard, in seven of these rooms, the next lot steps in as soon as only one of them is left,** and hits her for 15, which Block
stops. It is said on NEXT from turn 1 (`at 1 left`, before their heads) and on LAND and RIDE ON when it would happen. One more man
comes there than on Regular, last of all. The rooms are The Long Trench, The Licensed, The Floating Man, The Bought, Gravy, Two
Licences and The Larder (`beside` in `mechanics/line/spots2.ts`, `THIRD2` and `BESIDE2` in `content/act2.ts`). It acts as her turn
ends, after the landing or the ride and before anybody moves, and not beside somebody who stepped in that turn. Why, and what was
counted: [hard-round-2.md](hard-round-2.md).

### 1. Scouts (`a2-first-scouts`, ramp; an opening fight)
> **Landing costs 5 health. Ride on: he takes half the damage, and bites you.**
- **On the stage:** she rides the dropped ramp of a landing ship that is nose down in the mud. He is towed down it on
  his stomach with one hand in her jacket, and leaves a `furrow` as wide as he is.
- **The rule:** all fight, and he has hold of her as it opens. While a Greedygut has: a landing costs her 5 health with him on her jacket (3 on
  Regular), and Block doesn't stop it, unless it wins the fight. Or she rides on, with no Grip and no wipe-out for
  tearing loose, and he takes half of what the line would have landed on him for. The line is kept. As she drags him he
  bites her for a tenth of the health he loses by it (a twentieth on Regular), and Block doesn't stop that. Then he does
  what he shows.
- **Why:** he holds on to what he has caught, whatever it is doing.
- **Pays:** half a landing, and the whole of it still to come.
- **There:** a Greedygut (144), who ties his bib on first, so that being held is all of turn 1; then he bites. Then
  another, who has hold of her as he steps in and does nothing else that turn.
- **The turn:** a line of 177 drags him for 88 and is bitten for 8. One of 290 or more fells him and is bitten for 14. A
  landing costs 5 and spends the line, a ride costs up to 14 and keeps it.
- **Changed:** without the bite riding was always right: it cost nothing that landing wouldn't, and a good line felled him
  by the drag alone ([act3-asks.md](act3-asks.md)).

### 2. The Teeming (`a2-first-swarm`, ramp; an opening fight)
> **The hole your landing stops in caves in: no more come out of that one.**
- **On the stage:** she rides what is left of a concrete landing with a bite out of it, teeth marks and all. Named
  first: the `holes`, three places where it sags. The one her landing stops in goes in like a biscuit. There is a
  rustle, and then there isn't.
- **The rule:** the place's own. Three holes. A landing runs along the row as ever, past whoever it fells, and the hole
  it comes to a stop in caves in: the Crawler there is gone, whatever it had left, and none ever comes up there again.
  An empty hole stops one as well. A landing that has more than all of them take runs past them and shuts none, but the
  last hole left stops anything. The third hole ends the fight.
- **Why:** they come up through the ground, and she can bring the ground down on the way they came.
- **Pays:** the ones who don't come.
- **There:** three Crawlers (36), who call more; then as many as there are holes open, twice, each of whom bites her for 7
  as he comes up (5 on Regular). Next in says both lots. The move that eats the spot's bonus bites for 4 here, and calls,
  since there is no bonus to eat. A Bailiff who has come for a debt stands in no hole: a landing that stops at him shuts
  none, and he stays.
- **On the page:** the landing that shuts one says so on its button, and the Crawler who goes with it has the sign of one
  who goes down in place of the health he would have had left.
- **The turn:** *a flip deck* has 131 and *a grind deck* 245: either fells the three and runs past, for 21 as three more
  come up; for 108 or less it shuts one, and two come up for 14; for next to nothing it shuts one, and the two still
  there bite for what they show. A deck of 40 a turn fells one and shuts the next, and is through on turn 3. So the
  strongest deck is asked how little it can do.
- **Clears on turn 1:** nobody does.
- **Changed:** any landing shut the hole of whoever it was on, so neither how much nor on whom mattered (a first-time
  player, 2026-12-23), and one on a Bailiff sent him off with it.
- **What a meeting costs** (40 boards of whole runs on Hard as the act opens, by who brought them): careful 11.3 health
  for 8.7, bold 4.3 for 4.2, habits 4.0 for 5.8, blind 6.4 for 3.5; 3.1 turns for 2.6, the dearest turn 15 for 18, and
  nobody dead. They don't know the holes are there, so they run past them more than a person would. Four strong decks
  that never hold back paid 2, 3, 15 and 18.

### 3. The Long Trench (`a2-trench`, ramp)
> **Ride on two turns in a row and you get away: the fight is won.**
- **On the stage:** she rides the sandbag lip of a trench that runs away to a point, with signposts for streets it
  hasn't got. Named first: the `daylight` at the end of it. It is twice as big after the first ride. Then she is out in
  it, and all of them run past the other way.
- **The rule:** all fight: a second ride straight after a first, with a line up both times. The fight is over there and
  then, before they act, and nobody else comes. A Greedygut who has hold of her makes the second ride cost what tearing
  loose costs anywhere.
- **Why:** a trench goes somewhere, they are on foot and she isn't. Two rides is as far as it is to the end.
- **Pays:** a second card of three.
- **There:** a Greedygut (144) and a Front Trooper (72), then two Front Troopers, who hit her for 11 each as they step in.
  On Hard then a Greedygut.
  The Greedygut ties his bib on before he bites, so his 21 isn't the turn after his 13.
- **The turn:** *a deck that rides* has 182 with 22 Block now, or rides behind a Duck for 2. *A grind deck* has 82, and
  21 gets at it on the way. The two at the far end of the fight are 144 more to land through, so it is two hard turns or
  three easy ones. A flip deck has the best line of the act up and has to leave it in the trench.
- **Clears on turn 1:** 216, and then 144 more. Or two turns with its line up, for a card.
- **Played:** 12 health for it, 4 without. **Tried:** 9.5 today and 9.1 with it; a player who only counts health took it
  in two fights of ten.
- **Rows:** 7 without, 5 with; 3.1 turns and then 2.5. Away in three fights of twelve, on turn 2.
- **What a meeting costs** (as Gravy's, 69 boards; none, under 5, 5 to 14, 15 to 35, over 35, dead): 39, 14, 13, 3, 0, 0
  before; 21, 9, 24, 15, 0, 0 with the bib and the blow as they step in, 8.3 health on average for 3.3, and the dearest 33.
  Two rides are a way past both: nobody else comes.

### 4. The Licensed (`a2-seal`, ledges)
> **Landing costs 4 health until you land on a Privateer without felling him.**
- **On the stage:** she rides the counter of a licence office, dragged out into the mud. Named first: the `stamp` over
  it, rubber, as tall as a house. She goes by at arm's length and the licence is in her hand; the stamp comes down on it
  once, by itself. He looks at his hand.
- **The rule:** she has no licence to land here, and each landing costs her 4 health, Block or no Block, unless it wins
  the fight. Once, while a Privateer stands, whoever else has fallen: a landing named on him that doesn't fell him. She
  has his, and that landing and all after it are free.
- **Why:** the licence is a paper in his hand, and whoever has it may charge the others.
- **Pays:** 15 coin at once, and for the rest of the act no Privateer charges her for riding.
- **There:** a Privateer (120) and a Front Trooper (72), then a Privateer, who hits her for 13 as he steps in.
  On Hard then a Front Trooper.
- **The turn:** *a grind deck* has 261 and *a spin deck* 205, and both clear the room. To take the licence they have to
  keep it under 120 and spend it on the man they wanted gone, with his Trooper still up. A weak deck only has to aim.
- **Clears on turn 1:** 192, or a licence. The act may have two more fights with Privateers in them, and the map shows
  which.
- **Played:** 1.5 health for it, a little more than nothing without.
- **Rows:** 4 without, 5 with. Taken in three of twelve by a player who doesn't look for it; for one who takes it
  whatever else is there, 15.
- **What a meeting costs** (34 boards of whole runs on Hard, each by the player who brought it, and 69 before; none,
  under 5, 5 to 14, 15 to 35, over 35, dead): 42, 9, 16, 2, 0, 0 before; 29, 9, 25, 6, 0, 0 with the blow of the one who
  steps in; 3, 5, 14, 12, 0, 0 with the charge for landing. 11.4 health on average, 12 in the middle, the dearest 30, 2.9
  turns.

### 5. More Licences (`a2-bigger`, rail; comes back after The Licensed)
> **He reads two turns, then hits twice a turn. Land on him and he starts over.**
- **On the stage:** the same counter with a second storey of `forms` on it. His finger goes along the top one and his
  lips move. She goes by, they come down on him, and he starts from the top.
- **The rule:** the place's own, all fight. A Privateer does nothing until his paper is read out: two pages,
  and a page is a turn. Each costs her 5 health, Block or no Block, whether she rides or lands on somebody else; the one
  who comes in later reads his first as he comes. After that he hits twice, every turn. A landing named on him that leaves
  him up sends him back to the first page, and is the turn he doesn't read.
- **Why:** he may rob anybody as long as he has read them the licence first, and he is a man who does it by the book.
- **Pays:** a man who never gets to begin.
- **There:** a Privateer (120) and two Front Troopers (72), one more than now; then a Privateer.
- **The turn:** *a hands deck* has 109: one of the Troopers who are hitting her, or the reader, who will be worse. *A
  spin deck* has 205: both Troopers, and he turns the page; or him, and they go on. The Troopers are now and the reader
  is next turn, and it is one landing.
- **Clears on turn 1:** 264, and he never gets to the end of a line.
- **Tried:** 5.5 health today, 8.9 with the paper and the second Trooper. With one Trooper it cost nothing: she lands on
  the reader every turn anyway.
- **Rows:** 4 before, with one Trooper and no paper; 4 with the paper and the second Trooper. With the second Trooper
  and no paper it would be 8.
- **What a meeting costs** (34 boards of whole runs on Hard, each by the player who brought it, and 69 before; none,
  under 5, 5 to 14, 15 to 35, over 35, dead): 42, 13, 8, 2, 1, 3 before, 3.6 health on average;
  0, 4, 20, 8, 0, 2 now, 11.5 health on average, 10 in the middle, 2.9 turns. The two dead came to it with 17 health, and
  with 33 and a debt that took 23 of them.

### 6. The Crater (`a2-bowl`, bowl)
> **Until you land, each ride makes hits a third weaker and your prize bigger.**
- **On the stage:** she rides the rim of a whole crater, lifted out of the ground on four `chains`. Each ride it goes up
  a link: mud falls off it, the ground gets smaller, and the Attendants go on polishing.
- **The rule:** each ride with a line up before her first landing is a link. While she is up there every hit on her is a
  third less a link, a Bailiff's too, and at three nothing reaches her. Her first landing brings her down and pays by the
  links. None: nothing. One: a card of the offer comes Fixed. Two: a part. Three: both.
- **Why:** they are lifting it out of the ground while she is in it, and the longer she waits the further it is down.
- **Pays:** that.
- **There:** two Crater Attendants (128), then one more, who hits her for 13 as he steps in. They polish the end off a
  riding line, 13, 15 and 21, both at once: 26, 30, 42. The links are the answer to that: riding, it is 17, 10, 0.
- **The turn:** *a grind deck* has 156, and one is down and nothing for it. Or it rides: 19 gets through and two tricks
  go off the end. *A spin deck* has 345, which fells both, or rides behind its Block with 627 to land next turn, for
  nothing but nerve.
- **Clears on turn 1:** 256. It is one ride away from a card made better, and it knows.
- **Played:** 19 health for one link and 29 for two; 4 or 5 without.
- **Rows:** 6 without, 8 with. He never rides for it, since a part is worth nothing to a player who looks one turn
  ahead. One who rides for it whatever is coming gets it in eleven of twelve, for 25, and falls in five.
- **What a meeting costs** (as Gravy's, 69 boards; none, under 5, 5 to 14, 15 to 35, over 35, dead): 36, 14, 14, 2, 2, 1
  before; 27, 13, 18, 8, 2, 1 with the links and the blow as he steps in, 7.5 health on average for 4.8. Of the three
  dearest, one rode for the part and paid 45 of 84 for it over four turns; the other two were the gods' men.

### 7. The Floating Man (`a2-air`, bowl)
> **While both stand, land four tricks, each worth more: nobody else comes.**
- **On the stage:** she rides the barrel of a tank gun that has fallen flat, beside one that points straight up. Named
  first: the `floater` over it, a man who never came down. He is one trick nearer with each trick that is bigger than
  the last. At the fourth she puts a can in his long fingers.
- **The rule:** once, while both stand: a landed line with four tricks running, each worth more points than the one
  before it. Plain cards don't count and don't spoil it. A line she has ridden with counts from where it was.
- **Why:** he can't come down, so somebody has to come up to him, and nobody has.
- **Pays:** he takes the next of the Bought by the collar as he comes in, and keeps him
  up there; and 25 coin falls out of his pockets.
- **There:** two of the Bought (112), then one more, who hits her for 11 as he steps in, unless. On Hard then one more
  again. From the second turn one lashes out while the other passes it on: 22, 26, 26 for 22, 30, 22.
- **The turn:** *a grind deck* has 221 with three rising for nothing and no fourth in its hand: land it, or ride for the
  fourth. *A flip deck* has 138 and four small ones, and has to see which goes first. The dearest card in the hand is no
  use here on turn 1, and worth everything last.
- **Clears on turn 1:** 224, and gets the third to fight.
- **Counted:** never by itself. Three rising can be had 70 times in 100 and four 20, so it is mostly one ride.
- **Rows:** 6 without, 4 with. Done twice in twelve.
- **What a meeting costs** (as Gravy's, 67 boards; none, under 5, 5 to 14, 15 to 35, over 35, dead): 38, 12, 9, 7, 0, 1
  before; 31, 15, 14, 6, 0, 1 with turn and turn about and the blow as he steps in, 4.9 health on average for 4.1. Never
  more than 23 of it in one turn. The dead one came with 17 health.

### 8. The Bought (`a2-debt`, ramp; comes back after The Floating Man)
> **End your turn on his kind of trick or lose 4 health. Three times: he's out.**
- **On the stage:** the same two guns, burnt, and him going up and down the one that points at the sky. Named first: the
  `letters` O, W and E, cut in its barrel. They catch fire one after another.
- **The rule:** all fight. Each turn the front one does a trick, of a kind she has in her hand, and its sign stands over
  him. If the last trick she plays that turn is of that kind, he takes a letter, and doesn't hit. If it isn't, the turn
  is his: 4 health, Block or no Block, unless the landing wins the fight. At the E he is out of
  the fight, and her oldest debt goes with him, as if she had paid it, and its Bailiff with it. If she
  owes nothing he leaves 40 coin. The one who comes last goes down to his own trick alone: a line that ends on another
  doesn't reach him, he has the sign of a man behind a wall beside his own, and the board says "Only a landing that ends on his trick
  reaches him. Else 4 health."
- **Why:** it is the game skaters play with each other, and he was one before he was bought.
- **Pays:** that.
- **There:** two of the Bought (112), then one more, who hits her for 11 as he steps in. On Hard then one more again, and
  he is the last whom only his own trick fells.
- **The turn:** *a hands deck* has 115, and can end on a spin or a flip for nothing, on hands for 97, on a grind for 82.
  *A spin deck* has 253, which clears both, so to play it has to not. It is a game of three turns in a fight that wants
  to be two.
- **Clears on turn 1:** 224, and may beat him or play him. With three debts on the bill it plays.
- **Tried:** 9.3 health today, 5.9 with the game there, 7.0 for a player who plays it every time. 3.6 turns, then 4.4.
- **Rows:** 8 without, 3 with. The game is its own Block: a turn that ends on his trick is a turn he doesn't hit. He
  spells it out once in twelve; a player who goes for it, in six, for 5.
- **What a meeting costs** (34 boards of whole runs on Hard, each by the player who brought it, and 69 before; none,
  under 5, 5 to 14, 15 to 35, over 35, dead): 45, 10, 10, 3, 0, 1 before; 33, 15, 16, 4, 0, 1 with the blow of the one who
  steps in; 5, 14, 9, 5, 0, 1 with a turn that is his. 8.0 health on average, 4 in the middle, 2.9 turns. The dead one is
  the same in all three, and owed the gods.
- **The last one's own trick** (40 boards, 2026-12-23): careful 11.5 health for 11.5, bold 8.9 for 8.6, habits 6.0 for
  5.5, blind 4.9 for 7.4, in as many turns. A strong deck had ended it on any one card; now it is his.

### 9. Gravy (`a2-gravy`, rail)
> **Every eighth card you play hits each of them for 80 and you for 12.**
- **On the stage:** she rides the last rail of a line, by the engine that brings the gravy up it. The `lid` on its dome
  lifts a little with each card, the count chalked on the tank, and at the eighth it goes off like a hat.
- **The rule:** all fight, counted over the turns: the eighth card she plays does 80 to each of them (50 on Regular),
  then and there, and 12 to her. Block meets it, and it costs no Grip. Then it counts again.
- **Why:** it is on the fire, and she shakes it with every trick.
- **Pays:** 80 on every one of them.
- **There:** a Greedygut (144) and one of the Bought (112), then a Greedygut, who hits her for 13 as he steps in. The
  first one ties his bib on before he bites, so his 21 isn't the turn the Bought lashes out: 24, 15, 32 for 24, 36, 11.
  On Hard then one of the Bought.
- **The turn:** *a grind deck* plays five cards for 203 now, so the third of next turn boils it over: Block first, then
  that one, then the rest. *A flip deck* gets there on turn 1 if it empties its hand, with nothing up. Seven, and stop,
  is a turn as well: the next one starts with its Block and then the gravy.
- **Clears on turn 1:** 256. The pot is then for whoever comes in to ask about dinner.
- **Counted:** four cards in 74 turns of 100, five in 26, eight in 2.
- **Tried:** 9.1 health today, 9.4 with this, 4.0 turns and then 3.5. With nothing of it on her it was 4.3.
- **Rows:** 12 without, 11 with and two of twelve lost, one of them come to with 1 health; 3.7
  turns and then 3.1. A dear place, and the player who counts his cards is the one who doesn't pay for it.
- **What a meeting costs** (138 boards of whole runs on Hard, each by the player who brought it; none, under 5, 5 to 14, 15 to
  35, over 35, dead): 55, 32, 35, 10, 0, 6 before the bib and the blow as he steps in; 47, 21, 37, 25, 1, 7 with them, 8.7
  health on average for 6.0. The dead came with 12 to 36 health or owed the gods: a Bailiff's hit is no part of the room.

### 10. Two Licences (`a2-fees`, stairs)
> **End a turn with your two biggest kinds equal, and no Privateer hits you.**
- **On the stage:** a trench again, with a toll booth on each side of it and a striped pole down from each. When she is
  level both `poles` go up and she goes through between them, one wheel on either side, and each man points at the
  other.
- **The rule:** all fight: at the end of a turn her two longest rows on the bar are the same length, two or more, landed
  or ridden. Neither Privateer may touch her or charge her that turn. The first time, it pays you 25 coin.
- **Why:** each man's licence is good for his own side of the road, and she is on neither.
- **Pays:** that.
- **There:** two Privateers (120), then a Front Trooper (72), who needs no licence and hits her for 11 as he steps in.
  On Hard then a Privateer.
  They were to have 160 here, and have what they have anywhere: no fight gets harder by more health on who is there.
- **The turn:** *a spin deck* has 262, dead level as it lies, and one of them is down. *A hands deck* has 111 with four
  hands up and one of something else: level is a card it leaves out, or an odd one it puts in. A deck of one kind has to
  own a second.
- **Clears on turn 1:** 240, and does it level for the coin if it can.
- **Counted:** level by itself 20 times in 100, can be 61, for an eighth of the landing.
- **Tried:** 10.9 health today; 3.6 with this, 6.9 once they have 40 more health each. 3.3 turns, then 4.6.
- **Rows:** 4 without, 1 with. It pays its coin in three of twelve, on turn 1, whether he goes for it or not.
- **What a meeting costs** (as Gravy's, 69 boards; none, under 5, 5 to 14, 15 to 35, over 35, dead): 39, 16, 5, 6, 1, 2
  before; 32, 13, 13, 8, 1, 2 with the blow as he steps in, 5.6 health on average for 3.8. The one over 35 owed the gods, and
  the dead came with 17 and 33.

### 11. The Larder (`a2-larder`, ledges)
> **While both stand, land tricks all of one kind: he eats and doesn't hit you.**
- **On the stage:** she rides the second of four `shelves` that go up into the dark. On them the
  hams, the cash tin, the Cook's knives, the jars; and tinned boots. She takes one from end to end, and it all comes
  down on whom she lands on.
- **The rule:** while both stand and one of the four shelves is up: a landing of two tricks or more, all of one kind,
  whichever it is. Plain cards don't spoil it. A shelf comes down with 20 coin on it, and the one she lands on does
  nothing that turn but eat, so a shelf is also an answer to a bite. (Each kind had a shelf of its own once, with a pay of
  its own. Four pays to remember were more than a sign holds.)
- **Why:** the shelves are the Cook's, and each is as long as one good trick.
- **Pays:** 20 coin a shelf.
- **There:** two Greedyguts (144), then one more, who hits her for 13 as he steps in. They bite in turns: one ties his bib
  on while the other has his mouth full, so it is 26, 21, 21 and no longer 26, 42, 0. On Hard then one more again.
  On Hard each bites the turn after his bib and only then, and the first has his on as she comes in (25 Dec): 10, 40, 50, and
  over again. She can only reach the one who has hold of her, so she feeds the one who grabs while the other has his bib on.
- **The turn:** *a grind deck* has 183, which fells one. Or 86, all grinds, with 29 Block and a ham. *A flip deck* has
  53 all in flips for a Fix, and gives up what more kinds multiply. What she wants decides what she plays, for a turn.
- **Clears on turn 1:** 288. A deck that does it in one kind takes a shelf as it goes. It was built for that.
- **Counted:** by itself 13 times in 100, can 87, for a third of the landing. **Played:** 15 health for it, 6 without.
- **Rows:** 9 without and one of twelve lost, 8 with and two. He never does it: what it gives comes after
  the fight. For a person it is the easiest of the act to do, and the dearest in landing.
- **What a meeting costs** (as Gravy's, 69 boards; none, under 5, 5 to 14, 15 to 35, over 35, dead): 27, 12, 18, 10, 1, 1
  before; 22, 11, 19, 15, 0, 2 with bites in turns, the blow as he steps in and a shelf that stops one, 8.9 health on
  average for 7.6. The careful player pays 8 in the middle one of his meetings, where he paid nothing. The dead came with
  17 and 33 health.

### 12. The Field Kitchen (`a2-pots`, bowl)
> **You can't reach him till you land on the pots. They fall on the Crawlers.**
- **On the stage:** she rides the rim of a sink with an army's washing-up beside it, the dirty `pots` stood as high as a
  house. They lean, and go over along the row, and there is one for everybody.
- **The rule:** a Greedygut is at his dinner behind the pots. While they stand he does nothing, and no landing reaches
  him or runs on to him. The pots stand in the row and can be landed on, once: each of them in front takes half the
  landing, a tenth of that comes off her own health (Block doesn't stop it), and he is in the open. So a small landing
  fells the Crawlers and costs her 3, and a great one costs her 20 or more for the same.
- **Changed:** he stood in front, the pots gave him half as well, and nobody else came. That was a whole room in one
  turn for a deck that lands 288, with nothing asked of her (the test players' count,
  2026-12-23).
- **Why:** he won't leave his dinner. When it is on the floor he comes round, and so does the other one, whose dinner it
  was as well.
- **Pays:** the tip: the next hard fight, in whatever act, has one more part to pick from.
- **There:** a Greedygut (144) and two Crawlers (36); then a Greedygut, who hits her for 13 as he steps in.
- **The turn:** *a spin deck* has 238: 119 on each Crawler for 11 of her health, or two cards for 80 and 4 of her
  health, with the rest of the hand on Block. *A grind deck* has 119, and lands it as it is. Or she takes the Crawlers
  first and the pots next turn, and gives them a turn to call more.
- **Clears on turn 1:** nobody does. The pots, then him, then the other one.
- **Rows:** 8 without, 7 with, as it was before.
- **What a meeting costs** (34 boards of whole runs on Hard, each by the player who brought it, and 69 before; none,
  under 5, 5 to 14, 15 to 35, over 35, dead): 46, 12, 7, 4, 0, 0 before; 3, 10, 14, 6, 1, 0 now, 8.4 health on average for
  1.9, 3.7 turns for 1.8, and never more than 17 in one turn. The dearest let 160 and more fall on the pots.

### 13. Acquired (`a2-rubble`, stairs)
> **Each Crawler you leave up eats a step and doesn't bite. Six eaten: you win.**
- **On the stage:** the bitten stair again, six `steps` left of it and a rope round them. It gets shorter from the
  bottom. He goes up one and asks again. At the end there are two posts and a rope with nothing in it.
- **The rule:** all fight. The Attendant stands behind them: no landing reaches him past a Crawler, nor runs on to him
  from one. A Crawler that is up at the end of a turn eats a step, and doesn't bite. When the last has
  gone, and the Attendant still stands, the fight is over.
- **Why:** he is here for the stair and they eat stairs; with nothing left to lift he has no more business here than
  they have.
- **Pays:** his rope: the **Velvet Rope**, a part that comes from nowhere else. *The first
  time you ride on in a fight, nobody closes in, and the foe in front does nothing.* Without its second half it saved 2
  health a fight, which is no part.
- **There:** a Crater Attendant (128) and two Crawlers (36), who call one more a turn; then three Crawlers, if she fells
  them all, who bite her for 4 each as they come in.
- **The turn:** two steps, then three, then the last: three turns under his 13, 15 and 21. *A flip deck* has 187 and *a
  grind deck* 166, and either takes both Crawlers now and him the next turn, for one 13 or 15, and an ordinary card. To
  wait, the grind deck puts up Block and lands on nobody who eats. The flip deck has to spend three turns being careful,
  and isn't.
- **Clears on turn 1:** nobody does; he is there for a turn at the least. The rope is for whoever waits.
- **Rows:** 6 without, 5 with. He never takes the rope; a player who waits for it every time has it in ten of twelve,
  for 13.
- **What a meeting costs** (34 boards of whole runs on Hard, each by the player who brought it, and 52 before; none,
  under 5, 5 to 14, 15 to 35, over 35, dead): 29, 15, 7, 1, 0, 0 before; 20, 14, 15, 3, 0, 0 with the bites of those who
  come in; 11, 5, 13, 3, 1, 1 with him behind them. 7.0 health on average, 5 in the middle, 3.3 turns. The dead one came to
  it with 33 health and a debt that took 20 of them.

### 14. The Flyover (`a2-gap`, gap)
> **Before more come, land 90 to 120 to cross to the last one. Costs 6 health.**
- **On the stage:** she rides the crash barrier to the broken end of a road, a lorry hanging off it. Named first: the
  `gap`, with 90 chalked at one lip and 120 at the other. Her number runs out along it as she plays, and past it. Then
  she is over, and two men stand at the edge with their toes in the air. The man over there stands clear of the other
  two, with the man behind a wall on him: the sign of everybody no landing reaches, the Greedygut behind his pots too.
- **The rule:** the last of the three stands on the far side. No landing reaches him, nor runs on to him, while another
  of the three is up. Once, before the next two come: a landed line worth 90 to 120, its points times its multiplier, 60 to 80 on Regular, whose
  foes have two thirds of the health, and she is over. It is a long way down and costs her 6 health, Block or no Block;
  he can be reached, and nobody else comes. What her parts and blessings add to the landing after that isn't counted, and the board
  has the number that is.
- **Changed:** it was what the landing dealt in all, and the Strongbox adds 179 to every landing of somebody with 600
  coin: the gap was out of reach for good, and nothing said so (a first-time player, 2026-12-23). And it was over in two
  turns for nothing: half of them jumped on turn 1 and paid nothing for it, and the rest had all three in one landing.
- **Why:** it's a gap. The two who were coming would have to jump it too, in boots.
- **Pays:** 30 coin, and the two who were coming stay on their side.
- **There:** three Front Troopers (72), the last of them on the far side; then two, who hit her for 11 each as they step
  in, unless.
- **The turn:** *a spin deck* has 271, which clears them, or 118 with 33 Block. *A hands deck* has 143, or 118 with the
  Five-O left out. *A grind deck* has 287, or 116. A weak deck has 85, and looks for 5.
- **Clears on turn 1:** 144, and he is still over there; then him, and then 144 more. Or 118, with two of these still up,
  and nobody.
- **Counted:** by itself 6 times in 100, can 70, for half the landing. **Played:** 9 health for it, 2 without.
- **Rows:** 11 without, 12 with; 3.3 turns and then 2.4. Over in ten of twelve, mostly on turn 1.
- **What a meeting costs** (34 boards of whole runs on Hard, each by the player who brought it; none, under 5, 5 to 14, 15
  to 35, over 35, dead): 17, 4, 6, 4, 2, 1 before; 3, 1, 19, 8, 1, 2 with the man over there, the way down and the blow
  of the two. 12.4 health on average for 7.0 and 7 in the middle for 1; 2.4 turns for 2.6. The two dead came to it with
  45 and with 33 health, and died in one meeting less than half the time before as well.

### The hard two (`a2-hunt`, `a2-road`)

What they ask, and what it costs: `hard-asks.md`, 1 and 2.

- **The Huntsman** stands up again when he falls, a landing breaks his aim, and most decks that get here fell him in
  three turns, so his knife seldom came. **His net** goes over the kind of trick she did most as her turn ends, and in
  her next turn each of that kind costs her 4 health as she plays it (2 on Regular), past her Block. `NET` makes it harder
  (`mechanics/line/spots-hard.ts`).
- **The Teeming, Grown** hold both ends of the beam: two Crawlers the left one, the Gorged Crawler the right. What a
  landing has over runs on only at its own end, so the biggest one is over at the end of one. When an end is empty the next
  ones climb up there: three Crawlers, then a second Gorged Crawler (`mechanics/line/spots-hard.ts`, `now.on`). *On the
  stage:* they come up out of the pit at that end, each in his place. What is down there has its eyes half shut and does
  nothing.
- Before, they came in three lots one after another, each lot bit as it came up, and every sixth trick of a turn woke one
  more (the numbers below are of those days).
- **What a meeting costs** (34 boards of whole runs on Hard, each by the player who brought it; none, under 5, 5 to 14, 15
  to 35, over 35, dead): the Huntsman 14, 3, 3, 3, 2, 0 before, on 25 of them; 9, 5, 11, 6, 2, 1 now, 11.0 health on
  average, 8 in the middle, 2.6 turns. The road 7, 2, 1, 0, 0, 0 before, on 10 of them; 12, 6, 5, 10, 1, 0 now, 9.6 on
  average for 0.9, 4.0 turns, and never more than 24 in one. With their bites at the act's own, 4 and 6, it was 5.9.
  Block meets all of it.

## Act 3

### 1. Attendants (`a3-first-brooms`, ledges; an opening fight)
> **Tricks you don't play stay in your hand. After turn 1, each costs 3 health.** On Hard, in its place: **Every kind of trick
> but grinds costs you 3 health a turn.**
- **On Hard** only the price tag hangs here ([hard-round-3.md](hard-round-3.md#1-the-price-tag)). What follows is Regular's.
- **On the stage:** she rides the tops of three plinths in a museum of them, one with a rope round nothing. As her turn
  ends the tricks she keeps stand on that one and the glass `case` comes down over them, until her next turn. Two of
  them have cloths.
- **The rule:** the place's own, all fight. Every trick still in her hand as her turn ends stays there for the next, and
  she draws her new cards on top of it, up to ten in hand. From turn 2 on each of them costs her 3 health
  as that turn ends, past her Block. A trick is whatever would lie on the line as one. Plain cards go as ever and cost
  nothing. The landing that wins costs nothing, whatever she holds.
- **It asks:** how many cards this turn, and which one to hold. On turn 1 holding is free.
- **Why:** in a museum what isn't in use is kept, and somebody pays for the keeping.
- **Pays:** a hand with last turn's best trick in it.
- **There:** two Gallery Attendants (211), then one more, then another. What they do is their own: a polish takes tricks
  off the end of a line she rides on, here as anywhere.
- **The turn:** *a strong deck* draws more than it can play and ends its turns with about four cards in hand: it saves
  the trick that makes the next landing, stops drawing when the energy is out, and plays a poor trick rather than keep
  it. *A middling one* has one or two left and pays now and then.
- **Clears on turn 1:** 422, and what is over in that hand is kept for nothing.
- **Changed:** on a ride each of them took a trick off her line instead of hitting her, and whoever stepped in cost 2
  health for each card in her hand. A deck that lands every turn never met the first half
  ([hard-asks.md](hard-asks.md)). That rule is More Attendants' now.

### 2. The Play (`a3-first-play`, ramp; an opening fight)
> **Land exactly three tricks of three kinds: the one you don't land on leaves.**
- **On the stage:** she rides the front boards of a cart's stage, in an emptied pool. Named first: the painted `sea` at
  the back of it, with three suns in the sky, one turned for each act. A Mummer in a wig does each one just behind her, with a tray for a
  board. Done, the sea is worked up and down by a handle, and he goes over the side into it.
- **The rule:** once, while both stand: a landed line of three tricks, each of another kind, in any order, and no other
  trick with them; plain cards don't count. Where the landing fells them both, the one still to come doesn't.
- **It asks:** the one who steps in does her landing over again: 1 health for every two tricks on it. A short line, or the trick itself.
- **On Hard a price tag** beside that: every kind of trick but flips costs her 3 health a turn
  ([hard-round-3.md](hard-round-3.md#1-the-price-tag)).
- **Why:** a play has three acts, and nobody goes on playing somebody who has just turned up and done all three better.
- **Pays:** the one in the wig bows and goes, all 211 of him; and 20 coin in the hat.
- **There:** two Mummers (211), then one more, then another.
- **The turn:** *a hands deck* has 442, which clears them with any three. *A mixed deck* has 225 with two kinds
  in it: land it for one of them, or end the turn on those two, ride, and start tomorrow with the third.
- **Clears on turn 1:** 422.
- **Changed:** it asked for the first three tricks of her last fight, in their order, which had to be remembered. Any
  three kinds can be seen in the hand. And only those three: with others round them eight of twelve decks did it without
  meaning to, in whatever they were landing anyway. A landing that clears the room calls off the next one, or the trick was worth nothing to a deck that
  does.
- **Rows:** 3 without, 3 with. Done in three of twelve. Dearest: 31 of 40 health, where it was 34.
### 3. The Plaza (`a3-ledges`, ledges)
> **Land exactly six tricks. Each one over or short costs you 2 health.**
- **On the stage:** she rides the nearest of a hundred white `ledges` without a scratch on them. One lights for each
  trick on the line, further and further off, and when an Attendant polishes one off the end it goes out.
- **The rule:** once, while both stand: a landed line with six tricks on it, no fewer and no more, whichever turns they
  were played in. What an Attendant has taken off it doesn't count, and nor do plain cards.
- **It asks:** 2 health for each trick over six or short of it, on every landing until one of six is made; it is open all fight.
- **As he steps in** an Attendant ropes off the kind her line has most of, for her next turn. With two kinds level he
  doesn't know which, and ropes off nothing.
- **Why:** the label says the work is in six parts: five is a fragment and seven is damage, and an Attendant counts.
- **Pays:** a rare card, one of three.
- **There:** a Gallery Attendant (211) and a Mummer (211), then an Attendant, then another.
- **The turn:** *a hands deck* has 442 in seven quick tricks and does it as it goes. *A deck of heavies* has three for
  900, and can win now with three ledges lit. Or it rides, under 14 and a cue that doubles on a riding line, with two
  polished off the end: three less two and three more is four. So not this deck, or not this turn, and the map said so.
- **Clears on turn 1:** 422, and most that do it with small tricks have six.
- **Counted:** 16 hands in 100 have six on turn 1, and all of them land it. For the rest it is a ride.
- **Changed:** it was six or more, and nine of twelve decks had it for nothing with their biggest line. A long hand has
  to stop now, and a short one has to ride.
- **Rows:** 3 without, 4 with. Six exactly in four of twelve; in seven of a player who goes for it, for 4. Dearest: 29 of 40
  health, where it was 18.

### 4. More Attendants (`a3-seen`, rail; comes back after the Plaza)
> **Ride on, and each takes a trick off your line instead of hitting you.**
- **On the stage:** the same ledge, a frame and a rope round the scratch she made. Whoever is still to come stands behind
  a velvet `rope`, one for each of them, and it comes down as he steps in.
- **The rule:** the place's own, all fight. On a ride nobody closes in, and each of them who was about to do something
  takes the last trick off the line instead of doing it. One who finds no trick left hits. Four Under keeps the line
  whole, as it does from a polish.
- **It asks:** which trick lies last on a line she rides.
- **Why:** what rides past in a museum is an exhibit: they may not strike it, and they can't leave it unpolished.
- **Pays:** a ride for nothing, to whoever knows what to leave on the end.
- **There:** two Gallery Attendants (211), then one more, then another.
- **The turn:** *a grind deck* has 994 and lands. *A deck that rides* has 140 with 102 Block: it puts its two good
  tricks first and two poor ones behind them, and they get the poor ones. A deck of three heavy tricks has nothing poor
  to leave, and lands.
- **Clears on turn 1:** 422, and the next one comes with his cloth.
- **Changed:** the next one in threw the last trick of the landing out of her deck. What that was worth went by the card
  she played last, so it paid to wait a turn for the right one. The rule it has now was Attendants', without the 2
  health for each card in her hand as the next one steps in: with it strong decks stayed 5.0 turns for 3.5
  ([hard-asks.md](hard-asks.md)).

### 5. The Forewarned (`a3-masks`, floor)
> **A turn's third trick costs 4 health. Play a fourth and it counts double.**
- **On the stage:** she rides the blade of a sundial. Named first: the `shadow` on it, of somebody who isn't there. On
  the third trick it falls over, and she wobbles. On the fourth she is past, and the mask turns its head to look at it
  lying there.
- **The rule:** the place's own, all fight: the third trick of a turn scores nothing, though its symbols count. With a
  fourth after it in the same turn its points count twice. Plain cards don't count.
- **It asks:** 4 health for the third trick of each turn, as it is played. Stop at two, or go on and have it count twice.
- **As he steps in** a Mask has seen her next trick: the first of her next turn scores nothing. A poor one goes first.
- **Why:** they have foreseen that she falls on the third, and have not looked any further.
- **Pays:** the third trick, twice.
- **There:** two Long Masks (236), then one more, then another.
- **The turn:** *a mixed deck* has 96 in two tricks, 158 in three and 246 in six. *A hands deck* has 108, 147 and 474.
  So stop at two, or go past three, and then the best card goes third. Is there a fourth in this hand, and what does it
  cost? A deck of heavies has two tricks and three energy, and lets the mask be right.
- **Clears on turn 1:** 472, with its best card third.
- **Counted:** four tricks or more in 58 turns of 100.
- **Rows:** 8 without, 7 with. The third trick counts twice in eleven of twelve. Dearest: 39 of 58 health, where it was
  43.

### 6. The Ditch (`a3-ditch`, ramp)
> **Your damage fills the ditch. At 500 a flood takes them and costs 14 health.**
- **On the stage:** she rides the lip of a storm drain cut out whole and set on a plinth. Named first: the `water`. It
  stands in the drain as high as the sign's number says. There is a roar, it comes down brown, and an Attendant goes by
  holding on to a brass post.
- **The rule:** the place's own, all fight: with the ditch between them a landing goes no further than the one it is on.
  All of it runs into the ditch, whatever he had left. Once 500 is in it (325 on Regular), it floods as that landing ends,
  before they act: the flood costs her 14 health (8), which Block doesn't stop, and everyone who stood there as she landed
  and still stands is out of the fight. Then it is empty again. Whoever steps in on that landing stays dry.
- **Why:** it is a drain, and what she lands runs off into it.
- **It asks:** how large, on every turn, and on whom first.
- **Pays:** whatever they had left.
- **There:** a Gallery Attendant and a Preserved Greedygut, then one more Greedygut. Each Greedygut finishes the swing he was
  stopped in first of all, the hardest first blow of the act, and then needs a turn to pull his axe out.
- **The turn:** she sees the swing come down from the moment the fight opens. Block it, fell him under it, or land for 500
  and have the flood take him. Whoever fells both with less than 500 in all has a ditch so full that the next landing
  floods it and wins for nothing. Whoever lands past 500 on the way pays 14 for one man, or for nobody.
- **Changed:** whoever she had landed on and left standing was wet, and a ride let the flood take the wet. A deck that
  fells with every landing never had anybody wet, so the flood wasn't there for it ([act3-asks.md](act3-asks.md)). Then it
  hit her for 20, which a strong deck had the Block for ([hard-asks.md](hard-asks.md)). Until 31 December the others here
  were soldiers of the Levy, who are after her bag in Act 1 alone; the flood cost 15 then.

### 7. First Night (`a3-review`, floor)
> **Your first landing pays 20 coin at 250, 40 at 500, 60 at 1,000, and so on.**
- **On the stage:** she rides the seat backs of the front row, in front of one man and two floors of curtain. The
  `stars` go up on the curtain one by one with her number, his pen goes faster, and the seats fill behind him for as
  long as it goes on.
- **The rule:** her first landing in the fight and no other: a star at 250 (170 on Regular), at 500, at 1,000, and so
  on, twice as much each time, with no last one.
- **As he steps in** the next Critic has read it: he cuts a card out of her next hand for each star, and leaves her one.
  Fewer stars, or the coin. The Critic after him only hits.
- **On Hard a price tag** beside that: every kind of trick but spins costs her 3 health a turn
  ([hard-round-3.md](hard-round-3.md#1-the-price-tag)).
- **Why:** he writes one notice a night and has always left by the second act.
- **Pays:** 20 coin a star.
- **There:** a Critic (260) and a Mummer (211), then a Critic, then another.
- **The turn:** *a mixed deck* has 246, and that is 4 short of the first star. What gets it 4? *A hands deck* has 474,
  26 short of the second. Or ride, and it may be a thousand, with him hitting harder for every trick past the sixth.
- **Clears on turn 1:** 471, and is asked the same as anybody: how good was that? Nowhere else pays for more than
  enough.
- **Rows:** 2 without, 3 with. Eleven of twelve get a star, and 32 coin on average; a player who holds on for more pays 6.

### 8. One for the Wall (`a3-hook`, rail)
> **Ride on while both stand: he frames your best trick, and on him it doubles.**
- **On the stage:** she rides the bottom of a gold `frame` as big as a house, with nothing in it. He shuts one eye, and
  her trick is in it, lit. Then there is a hole through it with a wheel mark at either side.
- **The rule:** once, while both stand. He frames the best trick of a riding line, as he does everywhere, and it scores
  only in a landing on him. That landing counts its points twice, and the card has as many points more for the rest of
  the run.
- **Why:** what has hung in a frame is worth twice what it was: that is his whole trade, and she has taken it back out.
- **Pays:** as many points again on that card, for the rest of the run.
- **As he steps in** he hits her, and hangs the best trick she landed with on the wall. She has it back when he falls.
- **On Hard a price tag** beside that: every kind of trick but grinds costs her 3 health a turn
  ([hard-round-3.md](hard-round-3.md#1-the-price-tag)).
- **There:** a Gallery Attendant (211) and a Picture Framer (273), then an Attendant, then a Mummer.
- **The turn:** *a grind deck* has 994 now, and its one big rail is worth what it is worth. Or it rides behind its Block
  while he hangs it, and next turn lands on the big man and not the easy one. *A deck that rides* has 140 with 118 Block
  and was going to ride anyway: it has to see that its best trick is the one it wants in the frame.
- **Clears on turn 1:** 484. It has to stand still for a man with a frame, once, for a card worth twice as much.
- **Changed:** "the card has twice its points for good" would have been a new kind of thing on a card. It is given the
  points it scored in the frame, as the Notched Deck gives them.
- **Rows:** 5 without, 8 with. He looks one turn ahead and this takes two, so he has it in one of twelve, for 25 points on
  a card. A player who rides whenever Ride on says *Into the frame*, Block or no Block, has it in nine, for 21 health and
  one of twelve lost: it wants a turn of Block first.

### 9. Bad News (`a3-blind`, ledges)
> **Landing costs 3 health. Ride on without getting hurt: the Spear leaves.**
- **On the stage:** she rides the sorting bench under Lord Alabaster's stamp collection, a wall of letters he never opened.
  One `letter` comes out of the wall and down into the Spear's hand. He reads it, puts his bandage away, and goes.
- **The rule:** all fight: she ends her turn on a ride, and if none of their hits takes her health he is out of the fight
  as her next turn begins.
- **It asks:** 3 health for each landing while he stands. He stands at the back, out of reach while anybody stands before
  him.
- **Why:** he has told everybody she would ride into it and be hurt, and he has never been wrong before. The two Crushers are
  the door to the stamps, and he stands behind it.
- **Pays:** 236 health of him.
- **There:** two Crushers and a Forewarned Spear, then one more Crusher.
- **The turn:** the Crushers stand open, both hit, and a ride makes that twice as much. The turn after they are both shut, and
  nobody hits her but the Spear: that is the turn to ride. Or land on them while they are open, for 3 health a time.
- **Changed:** it was any turn of theirs that took no health, and eight decks of eleven had that on turn 1 with whatever
  they were landing anyway. Now it is the landing or him. Only what they do counts, and not what she pays herself: a
  Slam or a fall she chose is no blow of theirs. Until 31 December two soldiers stood before him, and two more came.

### 10. Next in Line (`a3-next`, bowl)
> **Only the first hits you, once for each in line. Felling two costs 8 health.**
- **On the stage:** she rides the brass bar of a queue, wound down into a bowl. Named first: the ticket machine. Its
  `number` goes on by one with each who falls, and the Bailiff looks at his watch.
- **The rule:** the place's own, all fight: two stand in line for as long as there is somebody to come. As one falls the
  next takes his place at the back at once, and does nothing that turn. Only the one at the front moves, and he hits once
  for each of them who stands there. A landing on somebody behind him, who is still up after it, puts that one at the
  front. The Bailiff's hook doubles while he waits, and what he would hit for stands over him.
- **It asks:** one at a time: 8 health for a landing that fells more than one of them, unless it wins.
- **Why:** it is a queue, and whoever is served first is served for everybody.
- **Pays:** say who hits her.
- **There:** a Mummer (211), and a Bailiff who has come about grinds, of the room's own size (160 health, first hook 10:
  see *Found on the way*); then a Mummer, then another.
- **The turn:** fell the clown, and the Bailiff is next, today, with a hook that has been growing, and hits twice. Or
  fell both for 8 health, and nobody hits at all.
- **Clears on turn 1:** 371, for 8 health, and there are two more in the line.
- **Changed:** the next one stepped in when the line was empty, so after turn 1 one stood at a time and there were never two
  to fell. The one still to come counted for a hit, and each hit her as he stepped in ([act3-asks.md](act3-asks.md)).
### 11. Two Bidders (`a3-bids`, gap; comes back after One for the Wall)
> **Your first landing: the one you don't land on pays his bid and leaves.**
- **On the stage:** the same frame with a lot number on it, half in its crate, and each of them holding up a paddle with
  what he bids. She goes through on one side; the other man's `paddle` goes up, he says it, and then he sees what he has
  bought.
- **The rule:** her first landing in the fight. If the one it isn't named on still stands, he pays what he holds up, and
  goes. One holds 35 coin, the other a second card after the fight (it was one already Fixed until
  24 December, when all of Act 3's came to be). Which holds which is over
  their heads.
- **Why:** she went through one frame and not the other, so it is sold, and the one who has bought it wants it home
  before it rains.
- **Pays:** that.
- **As he steps in** he takes the Block she has left, and wears it.
- **There:** two Framers (273), each about to do something else; then a Framer, then another.
- **The turn:** the one who is about to frame the best trick may be the one with the card. *A grind deck* has 1,209,
  which fells both, and nobody pays. Leave a rail out and it is 869 on one, and the other goes with his hand in his
  pocket. *A mixed deck* has 225 and has only to choose.
- **Clears on turn 1:** 546. It is the one offer in the act that a bigger landing loses.
- **Rows:** 6 without, 3 with; 3.1 turns and then 2.6. Sold in eleven of twelve, on turn 1. Dearest: 16 of 58 health,
  where it was 44.

### 12. The Bailiffs (`a3-early`, floor)
> **Play none of a Bailiff's kind of trick in a turn, and he does nothing.**
- **On the stage:** she rides the last radiator in a room where everything has been taken. Named first: the pale
  `shapes` on the wall where it hung. When they go with nothing, a chair comes back in through the door and a picture
  goes back up on its own shape.
- **The rule:** all fight. One has come about grinds, one about hand tricks and one about flips, with the sign over him.
  A Bailiff whose kind she hasn't played this turn does nothing at the end of it. One who is felled by a landing in such
  a turn has her oldest debt let go, or leaves 25 coin if she owes nothing.
- **It asks:** 2 health for the first trick of his kind in a turn, there and then, for each of them. Once a turn, so a long line pays
  no more than a short one. And his hook lands though her landing fells him, if she played one: Block meets it.
- **As he steps in** the fourth has come about spins, the one kind the first three leave her: 2 health for each spin on
  the line that let him in.
- **Why:** he is here to collect on a kind of trick, and if there wasn't one there is nothing to collect.
- **Pays:** turns without them, and that for each.
- **There:** three Bailiffs of the room's own size: 160 health, first hook 10 on turn 2, doubling (*Found on the way*); then one more.
- **The turn:** *a hands deck* has 160, which is one of them to the last point; or 130 without its flips, 136 without
  its grinds, 82 without its hands. So who doesn't collect tonight, and who falls first? *A mixed deck* has 246 with no
  hands in it already, and 158 without the grinds as well.
- **Clears on turn 1:** 480.
- **Changed:** it was one pay for a fight in which nobody had collected, and since they wait turn 1 out, a landing that
  clears them on turn 1 had it for nothing. For each, by his own kind, a big landing is asked too: which card do you
  leave out?
- **Rows:** none without, none with: twelve decks of twelve fell the three by turn 2. Ten of them are paid by one at least.
### 13. The Play, Again (`a3-rewrite`, ramp; comes back after The Play)
> **Wipe out while both stand and you win. Landing with Grip costs 3 health.**
- **On the stage:** the cart again, its scenery up backwards and the props all over. She goes over, they gasp, somebody
  claps, and the `curtain` comes down on all of it with a man's shoe sticking out. The seat in the front row is empty.
- **The rule:** once, while both stand: a wipe-out, by a hit that gets through with no Grip to cover it. The fight is
  over there and then. A fall before the first turn (Loose Trucks) doesn't count.
- **It asks:** 3 health for a landing with any Grip left: they have come to see her fall off. It goes on once one of
  them is down and the way out is shut; the sign then says the price alone, and stays bright.
- **As he steps in** a Critic cuts a card out of her next hand for each trick on her line that was of the same kind as the
  one before it.
- **Why:** it is their ending: she falls off, that is the play, and what do you do after the play but go home.
- **Pays:** 30 coin in the hat, and no Critic.
- **There:** two Mummers (211), then a Critic (260), then another.
- **The turn:** both cues double on a riding line, so 68 comes. *A grind deck* has 61 Block: 7 gets through, she has no
  Grip, and she falls off to applause. *A hands deck* never falls: it has to spend its Grip first, which it never does.
  To fall cheaply is a trick too, since it is Block for all but the last of it.
- **Clears on turn 1:** 422, and the Critic comes in. Or it rides once, and is bad at Block.
- **Rows:** 8 without, 7 with. He never falls over for it; a player who will does in two of twelve, for 11.

### 14. Still Charging (`a3-lost`, gap)
> **Ride on with one of the first three left: he calls off the charge. You win.**
- **On the stage:** the museum again with the lights off, and one lamp. Lord Alabaster stopped a bayonet charge and put it
  behind glass, and she has ridden through the glass. The place's sign is a broken `pane`.
- **The rule:** all fight, in the first room: exactly one is left up, and she ends the turn on a ride, her line up or
  empty. The fight is over there and then.
- **As they step in** each costs her health, which Block doesn't stop: the next rank stands behind glass of its own, and runs
  through it at her.
- **On Hard a price tag** beside that: every kind of trick but hand tricks costs her 3 health a turn
  ([hard-round-3.md](hard-round-3.md#1-the-price-tag)).
- **Why:** a man charges for as long as somebody runs beside him. Alone he looks round, sees that his war is long over, and
  takes the others home.
- **Pays:** 30 coin, and the four who never come.
- **There:** three Preserved Troopers (161), then two, then two more, unless.
- **The turn:** *a grind deck* has 812, which clears three (483) and brings two more. Keep it from 322 to 482, and next
  turn ride. *A deck that rides* fells one a turn with 140 and something over, and its line is up for
  the last one anyway.
- **Clears on turn 1:** 483, and then 322 more. Holding back is quicker, and only here.
- **Changed:** until 31 December this was A Long Way for a Bag: soldiers of the Levy who had followed her in, and each who
  stepped in took 10 coin.

### 15. The Stairs of Old (`a3-famous`, stairs)
> **Beat your best landing at a plain fight. Until then landing costs 6 health.**
- **On the stage:** she rides the low wall down the side of twelve steps that everybody has seen a picture of. Named
  first: the `wall`, full of scratched names, a number after each. There is a chisel, and hers goes up a line with the
  new number.
- **The rule:** once, while both stand: a landing bigger than her biggest at an ordinary fight of this run. The board
  has the number.
- **It asks:** 6 health for each landing until one beats the number; it is open all fight.
- **As he steps in** he has seen it all before: in her next turn a trick of the same kind as the one before it scores
  nothing.
- **Why:** everybody who has ever skated it has put a number on that wall, and hers is on it already.
- **Pays:** a Fix, for one of the cards she did it with.
- **There:** a Gallery Attendant (211) and a Long Mask (236), then an Attendant, then a Long Mask, who hits her as he steps in too.
- **The turn:** *a grind deck* has 1,029 and 1,209 on the wall. *A mixed deck* has 218 and 246 on it. Land now for one
  of them, or ride and beat it tomorrow. A deck that did one great thing once has to do it again.
- **Clears on turn 1:** 447, and has the biggest number to beat.
- **Counted:** four hands in ten can on turn 1, one more in ten a turn later.
- **Changed:** "a card of the offer comes Fixed" is what the Two Bidders pay, one or two fights away. This is about her
  own line, so it pays that.
- **Rows:** 6 without, 4 with. A new number in six of twelve. Dearest: 20 of 40 health, where it was 34.

### The hard two (`a3-oath`, `a3-private`)

By Act 3 her energy stops being a limit, and two cards can be a line far too big for whoever stands there. So the place of
each has a price on the line itself. It stands on the thing from before her first card, it ticks as she plays, and a turn of
twenty tricks is allowed. The numbers are in one place (`mechanics/line/spots-hard.ts`).

- **The Oathless.** "Every five tricks on your bar hit you for 4 at the end of each turn." The stone hand shuts a
  finger for each trick on her bar, those the worm holds too, and as her turn ends, landed or ridden, its fists come down.
  Block meets all of them but the second of a turn, so a bar of ten costs a deck behind a wall 4 health a turn, and a bar of
  a hundred no more than that. The landing that wins the fight comes before them. **`FIST` makes it harder**: at 6,
  against knights of 110 health who called each other, careful decks lost 47 health a fight, and at 0 they lost 14.
  *On the stage:* `hand` shuts, `fist` comes down.
- **Its knights, one after another.** The first offers his pen. The second hits her as he steps in. The third steps in
  behind his sword: no landing reaches him until he has struck, so for one turn she rides, with the bar growing under the
  hand. The last takes the Block she has left and wears it. Nothing here has more health and nothing hits harder.
- **Counted** (16 decks at the door of Act 3's boss, a careful player, Hard, 2026-12-23): 9.8 health and 4.2 turns with four
  knights who did the same, 15.8 and 5.4 turns so; the middle one 8 and 15; the dearest 36 and 32. Six decks that
  break the game: 1.5 and 4.2 turns, then 11.7 and 5.2, none lost. Tried: every fist past
  the second going through her Block. A bar of 74 tricks lost 48 health a turn by it, and that deck was dead on turn 2.
- **Private View.** "The landing that clears a room costs you 8 health for each one it fells." That is with most spins or
  grinds on her bar, or two kinds level, and Block does nothing here. With most hand tricks she pays 25 coin for each
  instead, with most flips a card off her next hand for each. One now and the other next turn is half the price; the landing
  that wins costs nothing. **`HEAD` makes it harder.** *On the stage:* the `cloth` is off the mirror while this line would
  clear the room.
- **Why by the head.** Whoever clears a room a turn is asked whether she wants it at once, and what she would rather do
  without. It was a price on each ×10 of the line before, and a strong deck paid it once or twice ([act3-asks.md](act3-asks.md)).
- **Who comes.** Four Oathless of 60 health, one behind another, and in the Private View three rooms of two. There nobody
  hits her as he steps in, and whoever comes last begins with the worst he does.
- **Rows, from before the head was paid for** (ten decks of whole runs at the door on Hard, one meeting each, by a player who plays every trick that costs
  nothing; health lost on average): the Oathless 7 for three quick decks, 24 for four careful ones, one of them dead, 40 for
  three small ones, one dead; about 5 turns. The Private View 11, 27 with two dead, and 66 with two dead; about 4 turns, the small ones more.
  Before either had a rule both cost about 8. The small decks fall to the foes: they have few tricks to pay for.

## What each room of Act 3 asks

A room of Act 3 cost a deck that got there nothing in half its meetings: she fells who stands there each turn, or has
Block to spare. So each room asks a price of its own (*It asks*, in the entries above), and never the same one: tricks
off a number, the third trick, cards left in hand, the last trick, Grip not spent, stars, two felled at once. She can go
round every one of them, and LAND and RIDE ON say the sum before she presses. Three keep a blow that Block answers, from
whoever steps in: One for the Wall, Two Bidders and Bad News.

**And whoever steps in does his own trick as he comes** (*As he steps in*, in the entries above; [level.md](level.md) says why and
has the count): her best kind, her next trick, her hand, her best card, her Block, her coin. The sign of who is next in shows
it from the fight's first turn, with its number as the line stands. Where a
room's own trick can't be done any more and somebody is still to come (One for the Wall, Two Bidders, Still Charging),
the sign says what each to come does, and stays bright.

Thirty boards out of whole runs on Hard, each played by the player whose run it was: 13 careful ones no god helped, 7 by
habits, 6 bold, 4 blind (`players/spots.ts --players own`). Meetings by the health they cost, before and then
with the price; the same boards both times.

| Room | none | 1 to 4 | 5 to 14 | 15 to 35 | over 35 | mean | dearest |
|---|---|---|---|---|---|---|---|
| Attendants | 10, 3 | 2, 8 | 4, 5 | 3, 3 | 0, 0 | 6.0, 6.1 | 30, 34 |
| The Play | 9, 3 | 4, 9 | 2, 4 | 4, 3 | 0, 0 | 5.8, 6.1 | 24, 25 |
| The Plaza | 16, 5 | 6, 3 | 7, 11 | 0, 9 | 0, 1 | 3.1, 10.6 | 14, 37 |
| More Attendants | 10, 1 | 6, 8 | 2, 12 | 6, 8 | 0, 0 | 7.9, 11.3 | 34, 28 |
| The Forewarned | 13, 1 | 9, 10 | 0, 16 | 7, 2 | 0, 0 | 6.1, 7.6 | 26, 24 |
| First Night | 14, 3 | 6, 12 | 3, 12 | 6, 2 | 0, 0 | 5.2, 7.1 | 22, 17 |
| Bad News | 17, 1 | 10, 1 | 2, 22 | 0, 5 | 0, 0 | 1.2, 9.8 | 6, 28 |
| Next in Line | 13, 4 | 7, 4 | 3, 14 | 6, 7 | 0, 0 | 5.4, 9.4 | 22, 30 |
| The Bailiffs | 21, 0 | 8, 8 | 0, 18 | 0, 3 | 0, 0 | 0.7, 8.6 | 4, 24 |
| The Play, Again | 12, 2 | 9, 5 | 5, 17 | 3, 5 | 0, 0 | 4.5, 9.3 | 17, 35 |
| A Long Way for a Bag | 13, 3 | 8, 2 | 7, 23 | 1, 1 | 0, 0 | 3.5, 9.2 | 16, 18 |
| The Stairs of Old | 14, 7 | 6, 2 | 5, 11 | 4, 8 | 0, 1 | 5.3, 10.7 | 25, 36 |
| A Private View (hard) | 17, 14 | 6, 3 | 5, 6 | 1, 6 | 0, 0 | 2.7, 5.6 | 28, 28 |

Before, More Attendants has 24 of its 29 meetings. The Attendants and The Play are opening fights and have 19 boards.
One board is left out, a deck of four cards that lands for nothing and
dies in most of these rooms before and after; nobody else died. *Before* is with whoever steps in swinging as he comes, which was in the
game already. Both are from before whoever steps in did more than hit, and More
Attendants, Next in Line and the Private View have asked something else since ([act3-asks.md](act3-asks.md)).

- **The great blows are not in these rows.** The dearest single turn before was 24, in The Ditch, and only one
  board of the thirty had gods' Bailiffs beside the room's own men. On a board that owes three, Bad News shows 12, 12 and
  17 from its own and 60, 100 and 180 from the Bailiffs. So a blow of 80 is likely theirs; it was not seen happening.
- **A price for each Grip, and for each trick of a Bailiff's kind, was tried** and asked a long line for up to 21 and 68
  health. That taxes her power, so both are asked once: any Grip at all, and his kind once a turn.

## Side by side

What each asks, so that nobody builds two of one. A run meets four or five in an act.

| It asks | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Ride now? | Boots on the Stair, After the Bell, The Nave, The Closed Bridge | Scouts, The Long Trench, The Crater | More Attendants, Still Charging |
| How much, or how many? | The Holy Stair, Sisters on the Stair, The Bell Tower, Fair Shares, The Statue | The Teeming, The Licensed, The Flyover | The Plaza, The Ditch, The Forewarned, First Night, The Stairs of Old |
| On whom? | Pressed Men | More Licences, The Field Kitchen | Next in Line, Two Bidders |
| Which kind or which card, and where in the line? | The Wrights' Shrine, Wrights, Wanted, Spoken For | The Floating Man, The Bought, Two Licences, The Larder | The Play, One for the Wall, The Bailiffs |
| On which turn? | The Morning Bell, Pressed Men Again | Gravy | |
| What do you hold back? | Wrights at the Bottom | Acquired | Attendants, Bad News, The Play, Again |

**Forks on the map** then read like this:
- *The Bell Tower or Wanted:* three landings for a tip and a bell on somebody each time, or a fight without your best
  kind.
- *The Holy Stair or Pressed Men:* a second card for one small landing, or 100 off whoever waits at the gate for one exact
  one.
- *The Crater or The Larder:* a part, if this deck can stand two rides; or coin for a turn of
  one kind.
- *The Flyover or The Field Kitchen:* stop at a number, or land on something that isn't a man.
- *First Night or The Plaza:* coin for one great landing, or a rare card for a long one.

## What the engine needs

**Built, with Acts 1 and 2** (`mechanics/line/spot-verbs.ts`, and what a row can hook in `SpotRow` there): the table, won in the
fight, a mark for the act, a ride the place answers, a blow from the place, the next ones called off, the fight over with
them still up, a foe who waits, a thing in the row, a place that closes, a debt let go, and the Velvet Rope.

**Built, with Act 3** (the same two files): a fall the place answers (`falls`), a card's points counted by the place in one
landing and not another (`counts`), a ride on which nobody closes in (`quiet`), a foe out of reach (`out`), what the
place does as a card joins the line (`joined`), one pay of two (`either`), kinds asked for in order, on the board
(`asks`), and a landing remembered: the first three kinds of the last fight and the biggest at an ordinary one.

**There already, and used by most:** a foe's lost move (`hesitate`), a foe sent off (`defeatEnemies`, "fled"), Block,
coin in a fight, and every pay for after it (`RewardGrant`: a card, a rare one, one more to pick, one offered already
Fixed, a part, a named part, a Fix, a Throw or a Double, more health at the most), kept in `enc.bonusRewards`. 17 of the
46 need nothing but the first two words below.

| The word | What it is | Fights |
|---|---|---|
| **The table of spots** | One row a fight: its sentence, the map's line, the exact rule, who says what when it is done, its pay, its thing on the stage by name; whether it is open; whether this ending of the turn would do it; what it does at each moment (the fight opens, a turn starts, a card joins the line, before and after a landing, a ride before they act, a turn's end, a foe gone); and what it is worth half done. `habits.ts` is the pattern: rule, words and view in one place, read by the preview, the landing, the map, the wiki and the test player alike. | all 46, and the undercity's three for their line |
| **Won in the fight** | The run's pay shown as it is won, on the board and flying to the deck, and claimed after. Core has the grants; the page has nothing for it. | the 28 that pay the run |
| **A mark for the act** | A thing the run keeps until the act ends and a later fight reads: two men sent home, a face not known, a licence. | Pressed Men, Wanted, The Licensed |
| **A ride the place answers** | What the place does as she rides on, before they act, with her line kept. The cards' own Ride clauses fire at the same moment, before it. | Boots on the Stair, Scouts, The Long Trench, Still Charging |
| **A blow from the place** | Damage that is no landing, on whom the row says, counted in the preview; and on her, costing no Grip, met by Block (the Scouts' bite isn't). | The Bell Tower, Pressed Men Again, Spoken For, Scouts, Gravy |
| **A card named by the fight** | The fight picks out one card of hers, and Fixes it, Doubles it, or puts points on it for good (the Notched Deck's notches). | Wrights, The Nave, One for the Wall |
| **The next ones called off** | A wave that will not come. Next in empties while she looks. | The Floating Man, The Flyover |
| **The fight over with them still up** | Everybody left walks off, whoever was coming doesn't, and it is won. | Pressed Men, The Long Trench, Acquired, The Play, Again, Still Charging |
| **A foe who waits** | He has no move until a count is up, or his turn in a queue comes; the count is over him where his move would be. | More Licences, Next in Line |
| **A foe out of reach** | No landing can be named on him or run on to him, for a turn. | The Oathless |
| **Whom the rule passes over** | A Bailiff who comes for a debt stands in the place and is none of its people, so much of what it does it doesn't do to him. The row says what, in one short sentence (`passes`): it is under the pointer on him, he stands clear of the others, and the place's thing is over him struck out. | Boots on the Stair, The Bell Tower, After the Bell, Fair Shares, Pressed Men Again, Spoken For, Gravy, More Attendants, The Play, The Ditch, Next in Line, Two Bidders, The Bailiffs, Still Charging |
| **A thing in the row** | Something to land on that is no foe, and needn't fall. | The Field Kitchen |
| **A place that closes** | A place in the row where nobody comes up again. | The Teeming |
| **A landing remembered** | The run keeps the kinds of the last fight's biggest landing, in order, and the size of its biggest at an ordinary fight. | The Play, The Stairs of Old |
| **The next row open once** | Bolt Cutters' "any stop on the next row", for one step. | The Closed Bridge |
| **A debt let go from a fight** | `mechanics/debt/fight.ts` does it for a feat; it needs a door that a spot may use. The debts' builder owns that file. | The Bought, The Bailiffs |
| **The rooms' own Bailiffs** | A Bailiff who belongs to a room has the room's size, not a debt's. Begun in 6bdaaed67a (`room` in the debts' tuning), where the size is still too much and they don't wait turn 1 out. | Next in Line, The Bailiffs |
| **The Velvet Rope** | A part, from Acquired alone: *the first time you ride on in a fight, nobody closes in.* | Acquired |

The Teeming's bite at the spot's bonus has nothing to eat at an ordinary fight: there it bites for 4 and calls, and in
Acquired it eats a step (at The Teeming, Grown it stays as it is). The story's fourteen `optional` tricks are gone: this
table takes their place.

## Who builds what

**Builder A: the shared words, the page, the map, and Act 2.** `mechanics/line/spots.ts` (the tricks' table;
`client/spots.ts` is the stage's, and the two share a fight's key and nothing else) and `spots2.ts`;
`mechanics/types.ts`; where they are asked, in `landing.ts`, `payload.ts`, `ride.ts`, `foes.ts` and `observe.ts`;
`value.ts`; `content/act2.ts` and `content/parts.ts`; `caseDefOf` and `spotOf` in `content/act1.ts`; the board, the mark
and the button in `client/`, and the map in `client/grid.tsx`; the wiki's page on spots; the story's `optional`.

1. The table, the board, the mark, the button, the map's line, with **The Flyover**, **The Long Trench** and **The Field
   Kitchen**: a number to stop at, a ride out, and a thing to land on. They use the most between them. This lands before
   anything else, and B and C begin from it.
2. The words B and C need that live in A's files, each a few lines: a mark for the act, a card named by the fight, a
   landing remembered, a blow from the place, a foe who waits, a foe out of reach, the fight over with them still up,
   the next row open once, a debt let go. Then `content/act1.ts` is C's.
3. The bonus off ordinary fights, the test player's two prices, and rows by spot: met, possible, done, health with and
   without, turns.
4. **The Crater**, **The Larder**, **Acquired** with its rope.
5. **Scouts** and **The Teeming**, since every run begins the act at one of them.
6. **The Licensed**, **More Licences**, **Two Licences**.
7. **Gravy**, **The Floating Man**, **The Bought**.

**Builder B: Act 3.** `mechanics/line/spots3.ts`, `content/act3.ts` and a test file of its own.

1. **The rooms' own Bailiffs**, before the table is even there: as they stand, the fight still fells most decks (*Found
   on the way*).
2. **The Play, Again** and **Still Charging**: the two that end a fight by not winning it.
3. **The Stairs of Old**, **The Play**, **First Night**: the three about her own skating.
4. **One for the Wall**, **Two Bidders**.
5. **The Ditch**, **The Forewarned**, **Bad News**.
6. **The Bailiffs**, **Next in Line**.
7. **Attendants**, **More Attendants**, **The Plaza**.

**Builder C: Act 1 and the undercity's three.** `mechanics/line/spots1.ts`, `content/act1.ts` once A is done with it,
and a test file of its own.

1. **The Holy Stair**, **Wanted**, **The Statue**: one trick, a kind to keep off, a landing to keep small.
2. **The Bell Tower** and **Pressed Men Again**: the bells and the tram.
3. **Boots on the Stair**, **Wrights at the Bottom**, **The Morning Bell**. Every run begins at one of them, so they are
   looked at the longest, with the starter's hand.
4. **The Nave**, **Wrights**, **The Closed Bridge**.
5. **Pressed Men**, **Sisters on the Stair**, **The Wrights' Shrine**.
6. **After the Bell**, **Fair Shares**, **Spoken For**.
7. The undercity's lines on the board and the map.

**A fight is done** when it has been played to its end by hand with two decks, doing the trick and leaving it; when
somebody who has only the picture and the sentence can say what to do; when the board, the button, the map and the wiki
say the same number from the same row; and when it has been looked at in both sizes. The sets of the stage come from
another builder, and `client/spots.ts`, `client/skin/`, `placeOfFight` and `SET` are theirs: leave those alone. A row
plays its thing by name (`play(name, 0..1)` in `client/spot-play.ts`), and where the thing isn't there yet the call does
nothing. So nobody waits: until then the mark stands on the foe, or in the middle of the floor.

## How we shall know

Whole runs on Hard, before and after, the same seeds, with rows by spot.

- **The trick is a question.** Where it could be done, a player who looks ahead does it between a quarter and three
  quarters of the time. Under that it pays too little or can't be seen; over it, a big landing does it alone.
- **Act 1 stays where it is.** An ordinary fight there costs about 5 health. Of the eight later ones tried, the average
  was 6.0 and came to 3.7; the opening fights went from 7.0 to 4.5; the ones that pay the run cost health to do. By that
  sum a run arrives at the Pay Wagon with some 5 health more if it skates them well. Where the rows say so too, this is
  what to turn, in order: After the Bell (a second Sister, and closing in from 4: 0.5 became 2.0), Fair Shares (once a
  fight: 0.4 became 1.3), The Closed Bridge (a Trooper on the bridge behind him, not tried).
- **The run is richer by one good fight an act**, by the table on pay near the top. If more, the coin goes down first,
  by a third.
- **No more wins than before.** The level is not this work's to move, and test players already win more often than was
  asked.

## Found on the way

**The Bailiffs, an ordinary fight of Act 3, felled most of the decks that met it.** Three gods' Bailiffs stand in its
room, and from f95bc7dfe they had the size of those who come for a debt, 600 health and a first hit of 30: 90 on turn 1
and 180 on turn 2. Of nine decks out of whole runs, at 60 health and with no debts, seven fell there. What the fight cost
them on average, by the Bailiffs' health and first hit:

| Health, first hit | Hits from turn 1 | Turn 1 waited out |
|---|---|---|
| 600, 30 | 59, seven fall | |
| 360, 14 | 47, six fall | 29, three fall |
| 240, 15 | | 16 |
| **160, 10** | 19, one falls | **5.4** |
| 120, 10 | | 0 |

So a room's own Bailiffs have **160 health and a first hit of 10, doubling, and wait turn 1 out**, as a debt's own do
(`room` in `mechanics/debt/tuning.ts`, `waitsFirst` in `mechanics/debt/bailiff.ts`). The one in Next in Line is the same.
A first hit of 20 changes nothing for the twelve decks of the rows, which are through on turn 2.

## What I am least sure of

- **Open until the first falls.** It comes out of the counts, since everything is free once a fight is being mopped up.
  If it reads as a door slammed in a person's face, leave the trick open and pay half.
- **Fair Shares and The Holy Stair may be too kind.** A weak deck does the first without trying. The second is the quiet
  landing as well as the paid one.
- **The Bought asks for three turns.** A person with no debts may never see a reason to play him.
- **The Plaza's six** is what few hands have and few decks of heavies ever will. If the rows say one deck in ten, make
  it five.
- **A third of the sentences say "he" or "him".** They are clear in front of the picture and nowhere else, which is why
  the map has a line of its own. If a person asks "who?", the mark is not doing its work.
- **The spot's bonus.** The owner asked for it once, and here it leaves every ordinary fight.
