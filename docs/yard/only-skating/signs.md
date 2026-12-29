# The signs of the places

Every fight has one odd rule: what its place does (`spots.md`). It is said once, whole and large, as the fight begins.
From the first press on it is a small sign: **the thing the place has, the number that counts, and a mark for what the
rule does.** Pointing at the sign brings the sentence back.

Two of the owner's words hold together here. For every game, 2026-12-23: "Having a lot of text becomes annoying when
you've played the game a bit, you have an idea of how most things work; an icon with numbers is all you need. Generally,
icons + damage numbers + hover explanation + wiki is good practice." And the older one: a fight's odd rule is said at its
start. Nobody is sent into a fight whose rule has to be guessed from a picture.

So a sign is no riddle, and there is no language to learn. A sign met once a run need not be read cold. It has to be told
from the others, to have a number that is alive, and to lead back to its sentence. The things are the ones that stand on
the stage already. What a rule does is one of sixteen marks, most of them pictures the game had.

![The signs of Act 1](signs/act1.jpg)

The other acts: [Act 2](signs/act2.jpg), [Act 3 and the Last Park](signs/act3.jpg). In the code
(`yard/games/only-skating`): `client/skin/spot-things.ts` draws the things, each an SVG body in a 24-unit box; each row of
`mechanics/line/spots*.ts` says under `sign` what its number counts and which marks it has; `client/place-marks.ts` has the
marks with their words; `client/spot-sign.tsx` lays it all on the page.

## At the start: the sentence

- **It stands for as long as nobody has done anything in this fight**, in the top left corner of the page, on its margin:
  under it, on the same line, stand the act's name and her health. The thing with its number is at the left end, the
  sentence beside it. So the thing is seen beside what it means every time, and nobody has to be taught it. The marks and
  the pay come as it folds.
- **In the page's one family**, the poster letter in capitals like everything else, and always in two lines of about the
  same length (`text-wrap: balance`, the box as wide as they ask): never a last line of three words.
- **Large.** 32 px on a wide desk, 26 at 1024, 15 on a phone (today 20 and 13, in the serif), as the display face draws
  them. No name of the place, no note, no pay in words: the sentence is the only thing said.
- **It says how it plays:** what happens in a turn and what to do, in plain words with their numbers. Where 75 letters are
  too few for all of it, it says the one thing she must do, and what is under the pointer carries the rest.
- **On a phone** it stands right of her head where she is as high as it reaches, clear of the first man's signs.
- **All 57 have it.** The three rooms under the city (Brother Many, Health and Safety, The Reading Room) are like the rest.
- The four fights without a rule of their place (New Boots, The Provost, The Walking Cathedral, The Unbending) have no
  sentence.

![The Bell Tower and The Flyover as they begin, and after the first press](signs/start.jpg)

Two on the desk, two on a phone: as the fight begins, and after the first press. The figures are boxes: this is the page
without its stage.

## The fold

- **The first press folds it**, any press: a card picked up, a button, a key, a tap on the empty stage or on the sentence
  itself. The press does what it was meant for. It is heard, not caught: nothing is taken from it and nothing waits.
- Not a press: the pointer moving, something pointed at, a finger's drag that scrolls. Nor one that only closes what lies
  over the fight: the four answers in the Last Park, the lesson, an open drawer.
- **No clock.** A fight left alone keeps its sentence.
- **The move:** the board's right end runs in to the sign's own width in 160 ms. The sentence goes with it, and the marks
  and the pay stand where it was. The thing and its number do not move, since they have stood there from the start. With
  motion off it is simply folded.
- Whether it has folded belongs to the page, by the fight. A page loaded again shows the sentence if nothing has been done
  in the fight yet, and the sign if something has. A step taken back does not say it again.
- A rule that changes in the middle of a fight (a stopper gone for the turn, a new floor, the last letter) is not said
  large again. Its number and its marks change, and the sentence under the pointer is the new one.

## The sign

`thing` + its number | the marks with theirs + what it pays, on its paper stamp

| | desk | phone |
| --- | --- | --- |
| the sign's height | 44 | 32, and 44 for a finger |
| the thing | 34 | 25 |
| its number | 30 | 22 |
| a mark, its number | 25, 23 | 18, 17 |
| the pay's stamp | 28 high | 20 high |
| a kind that counts here | 25, 23 | 18, 17 |

The numbers are League Gothic at its own size. The page's display face draws it a quarter larger, so there they are 24
and 18, and 18 and 14 for the marks.

- **The number is alive**: what is left to do (holes 2), how far (cards 3/8), what a landing must be (0–12, 90–120, 90+).
  It is never a number that has to be added to another in one's head: half the line is written as what half the line is now.
- **At rest it has only what she decides by this turn** (2026-12-24). What everybody there wears stands on them and not here
  as well: his splash struck out, how hard a boss hits, how many still stand. What isn't so yet comes when it is so: what
  the tram does to them stands there on the turn it comes. All of it is still in words under the pointer, and on the map,
  where nobody stands beside it. In the rows (`mechanics/line/spots*.ts`) such a mark is `wordsOnly(…)`.
- **It wakes** (`--hot`, the colour the ring on the thing wakes in) when the line on the bar would do it, or when the place
  does it this turn. It is `wouldDo` and `wakes` as they are, for the board's edge, the thing and its number.
- **In the colour of a loss** where the number is a bad one: the next trick wakes a Crawler, the next is a fist.
- **Done**: the pay flies off its stamp to where it goes, and the thing alone stays, dim, with a tick in `--hot`. A
  trick that can be done again keeps its sign, without a pay it gives only once.
- **No longer to be done**: the thing stays, dim, and what it would have paid beside it, both struck out. The stroke is
  drawn at the moment that is so, as he falls or she lands, and it lies there already while she points at a LAND or RIDE ON,
  or looks at a card, that would bring it (`End.loses`, the line's `spotLost`). What ends with the first who falls says so in
  its sentence ("While both stand, ..."). Where a price of the place outlives its trick
  (`still`), the thing stays with that price. Pointed at, either says which it is. The kinds that count here stay in
  either case, for the whole fight.
- **The kinds this place favours hang beside the sign** on a plate of their own, for they are no part of its rule, each its picture alone. What it gives is under the pointer:
  3 more Block for a grind, 1 off the hit that closes in for each Grip, one more kept at the turn's end for a flip, 1/3 in
  place of 1/4 for a spin. The page has it counted already in every number of a card, a line and a blow.
  It counts in nine fights with a rule of their own (The Pay Wagon; Old No; Suet the Cook; The Huntsman; The Teeming,
  Grown; The Oathless; Private View; Lord Alabaster; The Last Park) and in three without one: The Provost, The Walking
  Cathedral and The Unbending have a sign of these kinds alone. In the other 49 the kind gives nothing, and it stands in the
  sign only while a card or a part of hers reads it. New Boots has a bare floor and no sign. The picture over her health
  goes.
- The ring on the thing, the numbers chalked on the stage and the prices on LAND and RIDE ON stay as they are.
- **RIDE ON pointed at** strikes each symbol that would go off the bar, on the card in the line it came with, in the colour
  of a loss; before the lower number she would have stands the one she has, struck and smaller.
- **The names under the signs** (the setting Names, off) stand under what a foe will do and under the parts of RIDE ON's
  price. In the lesson they stand whatever the setting is, and its last answer says where to turn them on.

**Pointed at, or held with a finger,** the sentence unfolds again where it stood, as large as at the start. Under it, small:
what the sentence leaves out and she needs here, in two plain sentences at most (`more`), how far it is ("Now: two left"),
each mark in words with its number, what it pays, and each word they use explained in turn. The rule to the letter
(`rule`) is in the wiki. The ring on the thing does the
same. A finger's hold needs 44 px, so on a phone the sign's press area reaches up to the page's edge and 9 px under it.

## The marks

What a rule does is one of these, always with the same picture. The first three are new drawings.

| Mark | Means | Its picture |
| --- | --- | --- |
| spares | he does not hit her this turn: on the map and under the pointer, for in a fight his own splash says it | the red splash that is every hit, struck out (`client/skin/splash.ts`) |
| over | the fight is over | new: a chequered flag |
| strikes | it hits them, for so much | new: a man and the blow on him |
| points | the points of one kind of trick, so many times over | the sign points have in the wiki: the line |
| nobody | nobody else comes in | `arrive` with the red ring |
| comes | one more comes in | `arrive` |
| out | one is out of the fight | `flee` |
| costs | it costs her health, always with a minus | `health` |
| forbids | it does not go here; with a 0 it scores nothing, as on a card's stamp | `no-<kind>`, or a trick with the red ring |
| takes | he takes a trick of hers | `seized` |
| harder | he hits her harder | `hit` |
| up | he gets up again | `gets_up` |
| plate | a plate comes off the Pay Wagon, for so much, with a minus | `plate` |
| coin | it costs her so much coin | `fee` |
| short | so many cards fewer in her next hand | `shorthanded` |
| stays | so many tricks stay in her hand as the turn ends | the glass `case` they go under |

What a place **pays** has its pictures already (`payMark`), on its paper stamp.

## Every place's sign

The numbers are examples, on Hard. What a place pays is in words here and a picture on the sign. What stands in brackets is
on the map and under the pointer, and not on the sign in a fight.


### Act 1

| Place | The thing | Its number | It wakes when | Marks | It pays |
| --- | --- | --- | --- | --- | --- |
| Boots on the Stair | `helmets` | (2: men behind the front one, two at most) | a line up, so she can ride on | (**does not hit**) |  |
| Wrights at the Bottom | `pram` | (1: the Wright who would run after it) | an energy left | (**does not hit**) |  |
| The Morning Bell | `bell` | 1: turns until it rings; no number on the turn it rings | the turn it rings | (**does not hit**) |  |
| Pressed Men | `doors` | (2: his men still up) | a landing that fells the Sergeant with one of them up | **over**; (**gate** −100, 50 for each of them, off whoever waits at the gate) | health off whoever waits at the gate |
| The Holy Stair | `steps` | 0/1: tricks on the line, of the one it wants; with more, 2/1 in red | exactly one trick on the line | none: it only pays | a second card |
| Sisters on the Stair | `flight` | >24: the landing to beat, once there is one; before that 0/3 | a landing bigger than that | none: it only pays | a Throw |
| The Wrights' Shrine | `wheels` | 2/3: tricks on the line, of the three it wants, and beside it the kind they have to end with; with three and another kind last it stays 2/3, in red | three or more, first and last of one kind | none: it only pays | 25 coin |
| Wrights | `wheel` | 2: turns he must still stand; his picture of her trick once he has it | he has it | (**takes a trick**, until he has one) | a Fix |
| Wanted | `poster` | none | while she has not played the kind | **not here** (a flip); (**does not hit**) | a free first turn at every Provost this act |
| The Bell Tower | `great-bell` | 1–3: the bells still up; with tricks on the line how many, which is the bell that falls, in red where none does | one, two or three tricks on the line, and that bell still up | **hits them** 18 | one more part to pick from at the next hard fight |
| After the Bell | `windows` | none | until her first landing; then it goes | (**does not hit**) |  |
| Fair Shares | `scales` | =1: how many a landing must fell | a landing that fells just one | (**does not hit**) |  |
| Pressed Men Again | `tram` | 1: turns until it comes; no number on the turn it comes | the turn it comes | on the turn it comes: **hits them** 25; **health** −25, she has landed this turn, or LAND is pointed at |  |
| The Nave | `reflection` | none | a ride that leaves her first trick on the line | none: it only pays | a Double |
| Spoken For | `stopper` | none | the kind not yet played this turn | **not here** (a grind) 0; **hits them** 12 |  |
| The Statue | `statue` | 0–12: the most a landing on the knight may be | a landing on him that small | **out** 1 |  |
| The Closed Bridge | `parapet` | none | he shows his Hammer | (**does not hit**) | any stop you like next |
| Brother Many | `bones` | (2: what he is once felled) | never | (**not here** (a spin) 0): each of him wears it |  |
| Health and Safety | `rules` | 12+: what a landing must be for the Inspector | a landing that big | **harder** +3, for each turn she rides |  |
| The Reading Room | `lamp` | 2/3: tricks played this turn | the next trick is the third | (**not here** 0) |  |
| Old No | `signs` | (3: signs that stand) | a landing that takes one down | (**gets up**) |  |
| The Pay Wagon | `doors` | (2: men who still want their pay) | her Block stops all of a man's hit | **harder** +2, for each trick in the line she rides on with; **plate** −40 |  |
| The Gatehouse Clock | `hour` | 5: the hour its hand shows | never | none: what the hour costs stands over the clock, in LAND and on RIDE ON |  |
| The Giant at the Gate | `hammers` | none: what each takes stands on the hammer itself, and on LAND and RIDE ON | never | **heavier** +8, a large hammer: the one that hit her; **lighter** −8, a small one: the other |  |

### Act 2

| Place | The thing | Its number | It wakes when | Marks | It pays |
| --- | --- | --- | --- | --- | --- |
| Scouts | `furrow` | 8: what he bites her for if she rides now; none with nothing on the line | in the colour of a loss while there is a bite | **hits them** 88, half of the line; **health** −5, on a landing |  |
| The Teeming | `holes` | 2: holes still open | a landing that stops in one | **over** |  |
| The Licensed | `stamp` | none | a landing on a Privateer that leaves him up; then it goes | **health** −4 | 15 coin |
| More Licences | `forms` | 2: pages he has still to read | a landing on him that leaves him up | **health** −5, while he reads; **harder** ×2, once he has read them all |  |
| The Crater | `chains` | 1/3: rides before her first landing, and so how much less a hit takes: one third, two, all of it | a line up, so she can ride on | (**does not hit**) | a card offered already Fixed, and a part |
| The Floating Man | `floater` | 2/4: tricks running, each worth more than the last; one that is worth no more starts it again | four of them | **nobody else** | 25 coin |
| The Bought | `letters` | 1/3: letters he has; beside it the kind of his trick | her last trick is of his kind | (**does not hit**); **health** −4, it is not | your oldest debt goes with him, or 40 coin |
| Gravy | `lid` | 3/8: cards played | the next card is the eighth | **hits them** 80; **health** −12 |  |
| Two Licences | `poles` | 1: how much longer her longest row is than the next; no number once they are level | they are level | (**does not hit**) | 25 coin |
| The Larder | `shelves` | 1/2: tricks on the line, of the two it takes; with two kinds among them it stays 1/2, in red | two tricks or more on the line, all of one kind | (**does not hit**) | 20 coin |
| Acquired | `steps` | 4: steps left | a Crawler will be up as the turn ends | **over** | the Velvet Rope |
| The Long Trench | `daylight` | 2: rides still to go, one straight after the other | a line up, so she can ride on | **over** | a second card |
| The Field Kitchen | `pots` | none | a landing on the pots | **hits them** 34, half the line; **health** −7, a tenth of it, ten at most | one more part to pick from at the next hard fight |
| The Flyover | `gap` | 90–120: what a landing must be | the line lands between the two | **nobody else**; **health** −6 | 30 coin |
| The Huntsman | `net` | none: beside it the kind his net hangs over; from her second turn on it rests while it hangs over nothing | | **health** −4; a net, pale, over the kind it goes to as the turn stands |  |
| The Teeming, Grown | `beam` | 4: how many are still to climb up; it rests at 0 | a landing that empties an end | on that LAND the `beam` again with how many climb up: 3, or 1 |  |
| Suet the Cook | `pot` | 150+: the heat of the pot: what a landing on it must be | a landing that big | (**hits them** 150); **health** −1, the splash. What a dip costs stands on RIDE ON |  |
| The Prizefighter | `fists` | (8: what he hits for now): it stands over him | a line that leaves him standing | **hits you harder** 23, on the landing: the blow that comes back after it |  |
| The Two Brothers | `plank` | (12: what the one with more health left hits for now): it stands over him | landing on the one who has less: it sets them further apart | **hits you harder** 28, on the landing: the blow that comes back after it |  |

### Act 3

| Place | The thing | Its number | It wakes when | Marks | It pays |
| --- | --- | --- | --- | --- | --- |
| Attendants | `case` | on Regular 3: tricks in her hand, each of which would stay there; none on Hard, where the price tag is all there is | on Regular from turn 2 on, in the colour of a loss while she holds one | on Regular **health** −9, for all of them; none on turn 1 |  |
| The Play | `sea` | 1/3: tricks on the line, each of another kind | the line is three such and no more | **out** 1 | one foe fewer, and 20 coin |
| The Plaza | `ledges` | 3/6: tricks on the line | exactly six | **health** −6, counted from the line | a rare card |
| More Attendants | `rope` | 2: last tricks they would take | a line up, so she can ride on | **takes a trick**; (**does not hit**) |  |
| The Forewarned | `shadow` | 2/3: tricks this turn | a fourth trick: then ×2 stands in the marks' place | **not here** 0; **health** −4 |  |
| The Ditch | `water` | 168/500: what is in the ditch once this line is landed | it would flood | **out**; **health** −15 |  |
| First Night | `stars` | 2: stars the line would get, landed now | one star or more | none: it only pays | 20 coin a star |
| One for the Wall | `frame` | ×2: what the trick he has framed scores, landed on him | he has one up, and the line lands on him | **takes a trick**, until he has one |  |
| Bad News | `letter` | none | a ride on which nothing will hurt her | **out** 1; **health** −3, on a landing |  |
| Next in Line | `number` | 2: men who stand in the line: so often the first one hits | in the colour of a loss when a landing fells two | **harder**; **health** −8, a landing would fell two |  |
| Two Bidders | `paddle` | none | a first landing that leaves one up | **out** 1 | 35 coin, or a card offered already Fixed |
| The Bailiffs | `shapes` | none | a landing that fells one whose kind is not on the line | **health** −2, a kind of theirs was played this turn | your oldest debt let go, or 25 coin |
| The Play, Again | `curtain` | 0: Grip she still has | none, and a hit that will get through | **over**; **health** −3, a landing with Grip left | 30 coin |
| A Long Way for a Bag | `bag` | 1: men still to fell, all but one | one left up, so she can ride on | **over** | 30 coin |
| The Stairs of Old | `wall` | >1,234: her biggest landing | a landing bigger than that | **health** −6 | a Fix |
| The Oathless | `hand` | 3: tricks until the next fist | in the colour of a loss when it is one | **health** −4, all the fists there are, counted |  |
| Private View | `cloth` | none | in the colour of a loss while this line would clear the room | three tags hang beside it, a price for each one felled: spins and grinds **health** −8, hand tricks **coin** 25, flips **short** 1. The one this line would pay is lit, the others are pale; none is lit with nothing on the bar. What this landing comes to stands on LAND |  |
| Lord Alabaster, The Clean Floor | `marks` | 2/4: marks on his floor, of those it wants before she can land on him; from then on only how many | it has them | **hits them** 160, 80 a mark, as the turn ends; **health** −2, 1 a mark, 2 on the last floor |  |
| Lord Alabaster, The Deep End | `deep` | ×2: what the step she is on counts, for her landing and his blow alike | on every step under the first | (**hits them** harder, **you** harder) and nothing else. While a turn plays it turns with the wall and the lamp. What a landing's sand takes past her Block, 4 from turn 2, stands on LAND after his hit; RIDE ON has the next step's ×3 and its own sand |  |
| Lord Alabaster, The Collection | `hung` | (4: pieces of the park still over the pool) | never | (**harder** +15 and **health** −5, a piece that falls, while one hangs): both together stand on each of them; (**points** ×2, those of a kind whose piece is down): it stands on that piece in the pool, and on the map on the sign |  |

**The price tag** hangs on Hard at Attendants, The Play, First Night, A Long Way for a Bag and One for the Wall
([hard-round-3.md](hard-round-3.md#1-the-price-tag)). It is one paper with the kind of trick that costs nothing there, a
stroke, and the splash with −3 for every other kind. It stands after the place's own marks. It is pale once every other kind is
paid for this turn, and awake again on the next. The same tag stands on the map beside whoever is at that stop. A card that
would cost her has the splash alone, with −3 or −6.

### The Last Park

| Place | The thing | Its number | It wakes when | Marks | It pays |
| --- | --- | --- | --- | --- | --- |
| The Last Park, on Regular | `receiver` | 7: cards she has out | never | **gets up**; **health** −7 |  |
| The Last Park, on Hard | `receiver` | ×4: how many things it still wants | never | **health** −?, a price that is hers to choose; **gets up**. Pointed at, a row for each thing it hasn't had, with what it would take now ([hard-round-3.md](hard-round-3.md#2-what-the-receiver-wants)) |  |

## Where it lies

**In the top left corner, on the page's margin, in the same place in every fight.** `boardAt`, which moves the board aside
for a tall man, is not needed any more: the men stand on the right. What is said over the stage as a fight opens stands
under the sentence.

Measured in all 57 fights as they open, each written out as a still page in the game's own typefaces, with 4 px to spare:

| | 1728 by 934 | 1024 by 768 | 844 by 390 | 712 by 300 |
| --- | --- | --- | --- | --- |
| its corner | x 26, y 20 | x 14, y 14 | x 8, y 3 | x 8, y 3 |
| the sentence, two lines | 32 px | 26 px | 15 px | 14 px |
| its foot, at most | 105 | 85 | 43 | 41 |
| its right end, at most | 713 | 559 | 351 | 338 |
| her head begins at | 182 | 147 | 46 | 47 |
| it covers | nothing | nothing | nothing | nothing |
| the sign's width | 101 to 290 | the same | 74 to 211 | the same |
| the sign covers | nothing | nothing | nothing | nothing |

"Nothing" is not her head, no foe's head, no sign over a foe and nobody who is next in. One fight wants a size of its own:
in the Last Park at 1024 a man stands close to her, and the sentence takes three lines of 22 px, no wider than 330 with its
thing. Its sign has all four kinds in it, and may not be wider than that either. (The signs here were measured without the
kinds: each adds about 70 on a desk and 50 on a phone, in the eight fights where it counts.)

What a still page doesn't show is the drawn stage behind it and the fold itself, so whoever builds it looks at both in play.

## Every other word on a page

Read from the page's own markup at 174 set moments of the desk. Names, buttons (UNDO, BACK, LEAVE, SKATE WITH HER), card
words, captions and the lesson stay. So does what a choice on offer does: a blessing, a part, a shelf, the four answers in
the park. Everything else that was a word, and what stands there now:

| Where | The words it had | What stands there |
| --- | --- | --- |
| Under the wheel, every turn | Energy | nothing: the wheel is the picture |
| The board, every fight | the name, the sentence, the note, "It pays …" | the sentence large at the start, then the sign |
| LAND and RIDE ON, a place's trick | "Down the stairs", "Kick the pram", "A hole caves in", "He starts again", "Let them eat" | what it does is under the pointer; what it costs her has the place's own thing beside it (frame.md, "What a turn costs her") |
| LAND and RIDE ON at the Pay Wagon | "A plate off", "2 plates off" | the plate and the health it takes: 40, 80 |
| LAND | "All down" | the mark for one who falls, × how many |
| LAND, a grown line | "Ultimate" | its star, which stands there already |
| LAND in the park | "Lets it out" | the receiver, awake |
| LAND on a thing (bells, pots, hole) | "each", "on the pots" | the thing and the number it takes |
| Under a debt's Bailiff | "or" between its ways | a thin stroke |
| By the wheel, once a turn | "First card −1", "First grind 0", on a phone "1st −1" | a card's back, or the kind's sign, with the energy's drop: −1, 0 |
| Over RIDE ON | "Whistled: land the line" | tape over RIDE ON, the stop plate on it; LAND stays lit |
| Over RIDE ON in the park | "Answer them first" | tape over RIDE ON; the four answers are lit |
| Beside LAND, at Hold It | "Ride it once first." (said twice) | LAND struck through, with the ride's arrow and a 1 |
| Over the crowd's wish | "next +0.25" | the wanted kind's sign and +0.25 |
| The four answers in the park | "9 cards in your deck" | the deck and 9 |
| The wheels' boards | "Encore ×2", "a trick −3", "A trick done +10" | LAND ×2; a trick, health −3; a trick, +10 |
| The wheels' boards | "No more tricks", "No skin left", "One trick ×3", "next" with a kind | a trick struck, for both; a trick ×3; that kind struck, faint until its turn |
| Over the room | "Next in: …", "Then 2 more lots" | their faces with × how many |
| A page of parts to take | "Take one.", "Take one. It's free." | nothing: they stand there and wake under the pointer |
| The gods' page | "Take any. Each is a debt.", "It's a debt." | each blessing wears the mark of a debt |
| The gods' page while she owes | "The next Bailiff hits harder for each blessing you hold." | his face, the hit and + how much |
| The gods' page, what a debt asks | "(have 3)" | 3/4 at the kind's sign |
| A part on offer | "Now: +9 Block" | the shield and +9 |
| The shop's shelves | "Only sold here", "Fixed already" | the wrench on the card; the other goes |
| The shop | "Take a card out" | one word on the button, and its price in coin |
| A stash | "Fix two", "Take one out", "Double one" | the wrench ×2, the deck −1, the deck +1 |

LAND, RIDE ON and NEXT IN lose their words only where what the button does is still seen on it: its arrow, the blow it
lands, the health it costs. Where one of the three is missing, the word stays until it is there.

## Icons that say the wrong thing

A fault here is an icon that misleads somebody who knows it: two icons for one thing, one icon for two, a number that is
not what then happens, something that has no explanation or that a finger cannot reach. These were found and are mended; the
list stays so that none of them comes back. One is kept apart on purpose: `framed` in 5, since what he frames counts again
if it is landed on him, and what is seized does not.

1. **`waits` (two people) means four things.** "Just in", "lost its turn", "Bailiffs take turns: his is turn 3", and next in
   line. All of them say that he does not hit this turn: in a fight that is the struck splash, with the turns until he
   does as its number.
2. **`bell` is the Sisters' penance and their hit**, in the very fights whose bell means that they do not hit. The penance
   is a trick × so much, their hit is the splash. The bell belongs to the place.
3. **Nine pictures for one hit.** `hit`, `bayonet`, `bayonet_coin`, `jaw`, `broom_hit`, `bell_hit`, `hammer`, `burst` and
   `cue` are all explained as "Hit". One splash. Only what differs has a mark of its own: a coin under it, ×2 if she rides.
4. **`plate` counted two things**: plates at the Pressed Men ("2 plates off"), health at the Pay Wagon (40). It is the
   Wagon's now, the health it takes; the Pressed Men's is `gate`, health off whoever this run's boss is.
5. **Taking a trick has five pictures**: `broom` (Polish), `wheel` (Seize), `hook` (Reach), `seized`, `framed`. And "Polish"
   is the name of a hit as well. One picture, `seized`. Then the wheel is the Wrights' alone.
6. **`elite` is a hard fight on the map and a pay on the board** (one more part to pick from at the next one). As a pay it is
   the hard fight's mark with a part on it, +1.
7. **`discard` is the discard pile and the pay "a Throw"**, which takes a card out of the deck. As a pay: the deck and −1.
8. **`sign` (a pen) is "hands you Sign Here" and "is reading it out".** The reading has the page, with how many are left.
9. **Block has two names on one picture**: the shield is called "Block" for her and "Armour" for them, and says "gains 6
   Block" under it. One name, Block, and + in front of what he will gain.
10. **The spot's chip over her health is drawn as the kind it favours and has no number**: a rail and ledges are the grind's
    own picture, a ramp the flip's, a gap and stairs the hand trick's, a bowl and a floor the spin's. What it says under the
    pointer is the place's rule once more. It goes into the place's sign, with what the kind gives here.
11. **No explanation at all**: the kinds in a debt's ways over a Bailiff's head and beside the counter (`asks.tsx`), the
    crowd's face at the park's question, the mark of the fight on the page after a lost run.
12. **Out of a finger's reach**: the ring on the thing (`RingSays`) is not drawn on a phone. The sign takes its place there.
13. **Clocks and eyes**: `long` and `up_late` are clocks for counts of tricks and of turns ridden; `scout`, `seen` and
    `unread` are three eyes. A count of tricks is a trick with its number, of turns ridden the ride's arrow with its number;
    the eye is only the scout's.
14. **Things drawn twice from now on**, unless the old one goes: bell, letter, wheel, receiver (`hook`), frame (`framed`).
    The drawing in `things.ts` stays in each case.

## Rules too crooked for a number

These places have a sign, but it cannot say all of the rule, and the sentence is long. A simpler rule would say more, and
the owner's side decides. Four are done: every shelf of The Larder pays 20 coin, whatever the kind; the licence always has
two pages; The Licensed pays its 15 coin at once; The Play takes any three kinds, each once.

| Place | What does not fit | A simpler rule |
| --- | --- | --- |
| One for the Wall | what he frames counts double, but only landed on him | it counts double, wherever it lands |
| The Bailiffs | which kinds are theirs has to be remembered | their kinds stand on the sign, and nothing else counts |
