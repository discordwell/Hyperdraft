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
the stage already. What a rule does is one of a dozen marks, most of them pictures the game had.

![The signs of Act 1](signs/act1.jpg)

The other acts: [Act 2](signs/act2.jpg), [Act 3 and the Last Park](signs/act3.jpg). The drawings are code:
`signs/things.ts` (55 things, two new marks and the red ring that strikes one out, each an SVG body in a 24-unit box) and
`signs/signs.ts` (which sign each place has, what its number counts, what wakes it).

## At the start: the sentence

- **It stands for as long as nobody has done anything in this fight**, in the top left corner of the page, on its margin:
  under it, on the same line, stand the act's name and her health. The thing with its number is at the left end, the
  sentence beside it. So the thing is seen beside what it means every time, and nobody has to be taught it. The marks and
  the pay come as it folds.
- **In the page's one family**, the poster letter in capitals like everything else, and always in two lines of about the
  same length (`text-wrap: balance`, the box as wide as they ask): never a last line of three words.
- **Large.** 32 px on a wide desk, 26 at 1024, 15 on a phone (today 20 and 13, in the serif), as the display face draws
  them. No name of the place, no note, no pay in words: the sentence is the only thing said.
- **All 57 have it.** Three rooms under the city (Brother Many, Health and Safety, The Reading Room) show no board today,
  so their rule is said on the map and nowhere in the fight. From now on they are like the rest.
- The five fights without a rule of their place (New Boots, The Provost, The Walking Cathedral, The Unbending, The
  Huntsman) have no sentence.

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

- **The number is alive**: what is left to do (holes 2), how far (cards 3/8), what a landing must be (≤12, 90–120, >1,234).
  It is never a number that has to be added to another in one's head: half the line is written as what half the line is now.
- **It wakes** (`--hot`, the colour the ring on the thing wakes in) when the line on the bar would do it, or when the place
  does it this turn. It is `wouldDo` and `wakes` as they are, for the board's edge, the thing and its number.
- **In the colour of a loss** where the number is a bad one: the next trick wakes a Crawler, the next is a fist.
- **Done**: the pay flies off its stamp to where it goes, and the sign goes with it. A trick that can be done again stays.
- **No longer to be done**: the sign goes. Where a price of the place outlives its trick (`still`), the thing stays with
  that price alone. The kinds that count here stay in either case, for the whole fight.
- **The kinds this place favours go into the sign**, at its end, each with what it gives: a grind the shield and +3, a hand
  trick the hit that closes in and −1 (for each Grip), a flip one more kept at the turn's end, a spin +⅓ in place of +¼.
  It counts in eight fights with a rule of their own (The Pay Wagon; Old No; Suet the Cook; The Teeming, Grown; The
  Oathless; Private View; Lord Alabaster; The Last Park) and in four without one: The Provost, The Walking Cathedral, The
  Unbending and The Huntsman have a sign of these kinds alone. In the other 49 the kind gives nothing, and it stands in the
  sign only while a card or a part of hers reads it. New Boots has a bare floor and no sign. The picture over her health
  goes.
- The ring on the thing, the numbers chalked on the stage and the prices on LAND and RIDE ON stay as they are.

**Pointed at, or held with a finger,** the sentence unfolds again where it stood, as large as at the start. Under it, small:
the rule to the letter, how far it is ("Now: two left"), what it pays in words, and each word they use explained in turn
(`rule`, `note`, `payWords`, the terms). That is all that was on the board, in one place. The ring on the thing does the
same. A finger's hold needs 44 px, so on a phone the sign's press area reaches up to the page's edge and 9 px under it.

## The marks

What a rule does is one of these, always with the same picture. The first three are new drawings.

| Mark | Means | Its picture |
| --- | --- | --- |
| spares | he does not hit her this turn | new: the sword with the red ring struck across it, as a forbidden kind has |
| over | the fight is over | new: a chequered flag |
| strikes | it hits them, for so much | new: a man and the blow on him |
| nobody | nobody else comes in | `arrive` with the red ring |
| comes | one more comes in | `arrive` |
| out | one is out of the fight | `flee` |
| costs | it costs her health, always with a minus | `health` |
| forbids | it does not go here; with a 0 it scores nothing, as on a card's stamp | `no-<kind>`, or a trick with the red ring |
| takes | he takes a trick of hers | `seized` |
| harder | he hits her harder | `hit` |
| up | he gets up again | `gets_up` |
| plate | a plate comes off the Pay Wagon, for so much | `plate` |

What a place **pays** has its pictures already (`payMark`), on its paper stamp.

## Every place's sign

The numbers are examples, on Hard. What a place pays is in words here and a picture on the sign.


### Act 1

| Place | The thing | Its number | It wakes when | Marks | It pays |
| --- | --- | --- | --- | --- | --- |
| Boots on the Stair | `helmets` | 2: men behind the front one, two at most | a line up, so she can ride on | **does not hit** |  |
| Wrights at the Bottom | `pram` | 1: the Wright who would run after it: 1 with an energy left, else 0 | an energy left | **does not hit** |  |
| The Morning Bell | `bell` | 1: turns until it rings; no number on the turn it rings | the turn it rings | **does not hit** |  |
| Pressed Men | `doors` | 2: his men still up | a landing that fells the Sergeant with one of them up | **over**; **plate** 80, 40 for each of them, at the Pay Wagon | as many plates off the Pay Wagon |
| The Holy Stair | `steps` | =1: tricks a landing must have | exactly one trick on the line | none: it only pays | a second card |
| Sisters on the Stair | `flight` | >24: the landing to beat, once there is one; before that 0/3 | a landing bigger than that | none: it only pays | a Throw |
| The Wrights' Shrine | `wheels` | 2/3: tricks on the line, of the three it wants | three or more, first and last of one kind | none: it only pays | 25 coin |
| Wrights | `wheel` | 2: turns he must still stand; his picture of her trick once he has it | he has it | **takes a trick**, until he has one | a Fix |
| Wanted | `poster` | none | while she has not played the kind | **not here** (a flip); **does not hit** | a free first turn at every Provost this act |
| The Bell Tower | `great-bell` | 3: bells still up (their own numbers are chalked on them) | one, two or three tricks on the line, and that bell still up | **hits them** 18 | one more part to pick from at the next hard fight |
| After the Bell | `windows` | none | until her first landing; then it goes | **does not hit** |  |
| Fair Shares | `scales` | =1: how many a landing must fell | a landing that fells just one | **does not hit** |  |
| Pressed Men Again | `tram` | 1: turns until it comes; no number on the turn it comes | the turn it comes | **hits them** 25; **health** −25, she has landed this turn, or LAND is pointed at |  |
| The Nave | `reflection` | none | a ride that leaves her first trick on the line | none: it only pays | a Double |
| Spoken For | `stopper` | none | the kind not yet played this turn | **not here** (a grind) 0; **hits them** 12 |  |
| The Statue | `statue` | ≤12: the most a landing on the knight may be | a landing on him that small | **out** 1 |  |
| The Closed Bridge | `parapet` | none | he shows his Hammer | **does not hit** | any stop you like next |
| Brother Many | `bones` | 2: what he is once felled | never | **not here** (a spin) 0 |  |
| Health and Safety | `rules` | ≥12: what a landing must be for the Inspector | a landing that big | **harder** +3, she has ridden: three for each turn of it |  |
| The Reading Room | `lamp` | 2/3: tricks played this turn | the next trick is the third | **not here** 0 |  |
| Old No | `signs` | 3: signs that stand | a landing that takes one down | **gets up** |  |
| The Pay Wagon | `doors` | 3: men who still want their pay | her Block stops one of them | **plate** 40 |  |

### Act 2

| Place | The thing | Its number | It wakes when | Marks | It pays |
| --- | --- | --- | --- | --- | --- |
| Scouts | `furrow` | none | he has her, and she can ride on | **hits them** 21, half of what he has left; **health** −5, on a landing |  |
| The Teeming | `holes` | 2: holes still open | a landing that stops in one | **over** |  |
| The Licensed | `stamp` | none | a landing on a Privateer that leaves him up; then it goes | **health** −4 | 15 coin from each new Privateer, and no more charges |
| More Licences | `forms` | 2: pages he has still to read | a landing on him that leaves him up | **health** −5, while he reads; **harder** ×2, once he has read them all |  |
| The Crater | `chains` | 1/3: rides before her first landing, and so how much less a hit takes: one third, two, all of it | a line up, so she can ride on | **does not hit** | a card offered already Fixed, and a part |
| The Floating Man | `floater` | 2/4: tricks running, each worth more than the last | four of them | **nobody else** | 25 coin |
| The Bought | `letters` | 1/3: letters he has; beside it the kind of his trick | her last trick is of his kind | **does not hit**; **health** −4, it is not | your oldest debt goes with him, or 40 coin |
| Gravy | `lid` | 3/8: cards played | the next card is the eighth | **hits them** 80; **health** −12 |  |
| Two Licences | `poles` | 1: how much longer her longest row is than the next; no number once they are level | they are level | **does not hit** | 25 coin |
| The Larder | `shelves` | 4: shelves still full | two tricks or more on the line, all of one kind, its shelf still full | **does not hit** | 30 coin for spins, 4 more health at the most for grinds, a second card for hand tricks, and a Fix for flips |
| Acquired | `steps` | 4: steps left | a Crawler will be up as the turn ends | **over** | the Velvet Rope |
| The Long Trench | `daylight` | 2: rides still to go, one straight after the other | a line up, so she can ride on | **over** | a second card |
| The Field Kitchen | `pots` | none | a landing on the pots | **hits them** 34, half the line; **health** −7, a tenth of it, ten at most | one more part to pick from at the next hard fight |
| The Flyover | `gap` | 90–120: what a landing must be | the line lands between the two | **nobody else**; **health** −6 | 30 coin |
| The Teeming, Grown | `eyes` | 3: tricks until the next one wakes | in the colour of a loss when it is one | **one more comes**; **health** −8 |  |
| Suet the Cook | `pot` | ≥150: the heat of the pot: what a landing on it must be | a landing that big | **hits them** 150 |  |

### Act 3

| Place | The thing | Its number | It wakes when | Marks | It pays |
| --- | --- | --- | --- | --- | --- |
| Attendants | `case` | 2: last tricks they would take | a line up, so she can ride on | **takes a trick**; **does not hit** |  |
| The Play | `sea` | 1/3: the three kinds in order, each lit once the line has it | the line is those three and no more | **out** 1 | one foe fewer, and 20 coin |
| The Plaza | `ledges` | 3/6: tricks on the line | exactly six | **health** −6, counted from the line | a rare card |
| More Attendants | `rope` | none | in the colour of a loss while a hand trick is on the line | **health** −2, 2 for each hand trick on the line |  |
| The Forewarned | `shadow` | 2/3: tricks this turn | a fourth trick: then ×2 stands in the marks' place | **not here** 0; **health** −4 |  |
| The Ditch | `water` | 2: men who are wet | one is wet and she can ride on | **out**; **health** −20 |  |
| First Night | `stars` | 2: stars the line would get, landed now | one star or more | none: it only pays | 20 coin a star |
| One for the Wall | `frame` | ×2: what the trick he has framed scores, landed on him | he has one up, and the line lands on him | **takes a trick**, until he has one |  |
| Bad News | `letter` | none | a ride on which nothing will hurt her | **out** 1; **health** −3, on a landing |  |
| Next in Line | `number` | 3: men in the line, the one to come too: so often the first one hits | in the colour of a loss when a landing fells two | **harder**; **health** −8, a landing would fell two |  |
| Two Bidders | `paddle` | none | a first landing that leaves one up | **out** 1 | 35 coin, or a card offered already Fixed |
| The Bailiffs | `shapes` | none | a landing that fells one whose kind is not on the line | **health** −2, a kind of theirs was played this turn | your oldest debt let go, or 25 coin |
| The Play, Again | `curtain` | 0: Grip she still has | none, and a hit that will get through | **over**; **health** −3, a landing with Grip left | 30 coin |
| A Long Way for a Bag | `bag` | 1: men still to fell, all but one | one left up, so she can ride on | **over** | 30 coin |
| The Stairs of Old | `wall` | >1,234: her biggest landing | a landing bigger than that | **health** −6 | a Fix |
| The Oathless | `hand` | 3: tricks until the next fist | in the colour of a loss when it is one | **health** −4, all the fists there are, counted |  |
| Private View | `cloth` | ×7/10: the line's multiplier, of the next ten | in the colour of a loss from ×10 on | **health** −5, counted from the line |  |
| Lord Alabaster | `marks` | 2/4: marks on his floor, of those it wants before she can land on him; from then on only how many | it has them | **hits them** 160, 80 a mark, as the turn ends; **health** −2, 1 a mark, 2 on the last floor |  |

### The Last Park

| Place | The thing | Its number | It wakes when | Marks | It pays |
| --- | --- | --- | --- | --- | --- |
| The Last Park | `receiver` | 7: cards she has out | never | **gets up**; **health** −7 |  |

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
the park. Everything else that is a word today:

| Where | The words today | What stands there instead |
| --- | --- | --- |
| Under the wheel, every turn | Energy | nothing: the wheel is the picture |
| The board, every fight | the name, the sentence, the note, "It pays …" | the sentence large at the start, then the sign |
| LAND and RIDE ON, a place's trick | "Down the stairs", "Kick the pram", "A hole caves in", "He starts again", "Let them eat" | the place's own thing, small and awake, on the button that does it |
| LAND and RIDE ON at the Pay Wagon | "A plate off", "2 plates off" | the plate and the health it takes: 40, 80 |
| LAND | "All down" | the mark for one who falls, × how many |
| LAND, a grown line | "Ultimate" | its star, which stands there already |
| LAND in the park | "Lets it out" | the receiver, awake |
| LAND on a thing (bells, pots, hole) | "each", "on the pots" | the thing and the number it takes |
| Under a debt's Bailiff | "or" between its ways | a thin stroke |
| By the wheel, once a turn | "First card −1", "First grind 0", on a phone "1st −1" | a card's back, or the kind's sign, with the energy's drop: −1, 0 |
| Over RIDE ON | "Whistled: land the line" | RIDE ON struck through with the whistle on it; LAND stays lit |
| Over RIDE ON in the park | "Answer them first" | nothing: the four answers are lit and RIDE ON is not |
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
| A stash | "Fix two" | the wrench ×2 |

LAND, RIDE ON and NEXT IN lose their words only where what the button does is still seen on it: its arrow, the blow it
lands, the health it costs. Where one of the three is missing, the word stays until it is there.

## Icons that say the wrong thing

A fault here is an icon that misleads somebody who knows it: two icons for one thing, one icon for two, a number that is
not what then happens, something that has no explanation or that a finger cannot reach.

1. **`waits` (two people) means four things.** "Just in", "lost its turn", "Bailiffs take turns: his is turn 3", and next in
   line. All of them say that he does not hit this turn: in a fight that is the struck sword, with the turns until he does
   as its number.
2. **`bell` is the Sisters' penance and their hit**, in the very fights whose bell means that they do not hit. The penance
   is a trick × so much, their hit is the sword. The bell belongs to the place.
3. **Nine pictures for one hit.** `hit`, `bayonet`, `bayonet_coin`, `jaw`, `broom_hit`, `bell_hit`, `hammer`, `burst` and
   `cue` are all explained as "Hit". One sword. Only what differs has a mark of its own: a coin under it, ×2 if she rides.
4. **`plate` counts two things**: plates at the Pressed Men ("2 plates off"), health at the Pay Wagon (40). Always the
   health it takes: 80 and 40.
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
the owner's side decides:

| Place | What does not fit | A simpler rule |
| --- | --- | --- |
| The Larder | four shelves with four different pays | every shelf pays 20 coin |
| More Licences | he reads two pages or three, and each costs health | always two pages |
| The Licensed | the coin from later Privateers comes long after the trick | 15 coin at once |
| The Play | which three kinds, in which order | any three kinds, each once |
| One for the Wall | what he frames counts double, but only landed on him | it counts double, wherever it lands |
| The Bailiffs | which kinds are theirs has to be remembered | their kinds stand on the sign, and nothing else counts |

## For whoever builds it

- `signs/things.ts` goes to `client/skin/spot-things.ts` as it is; only its import changes. `signs/signs.ts` is not to be
  copied: `n` in it is an example. What it says of the number (`shows`) and of waking (`wakes`) becomes one more field of
  each row in `mechanics/line/spots*.ts`, beside `note`: the figure the sign shows. `note` keeps its words for the pointer.
  Most rows count it already: `note`, `at`, `chalked` and `things` read the same state.
- `SpotBoard` in `client/spot-board.tsx` becomes two: the sign, which is always there, and the sentence, which is there
  until the first press and while the sign is pointed at. `boardAt` and `besideBoard` go. `PayFlight` leaves from the sign's
  stamp. `Spot` in `client/line.tsx` and `SpotCell` in `client/phone/line.tsx` go into the sign. `spots.md` says under "On
  the page" where the board hangs: that goes with it.
- First Act 1, all 22, since they are drawn: then Act 2, then Act 3 and the park.
- Where a room's rule is about to change (The Ditch, More Attendants, Next in Line, Scouts, Private View), the thing stays
  and the number and marks follow the new rule. A ditch that fills up to a number is `water` 168/500, `out`, `costs` −20.
- A test worth having: every row has a sign, every sign a thing that is drawn, and its number is what then happens (the
  same reckoning as the engine's own step, as `would` does it).
