# Only Skating: what Hard asks in Act 3 and in the Last Park, the third round

[The second round](hard-round-2.md) left two things open: something in Act 3 that every deck pays, and a question of its own
for the Last Park. [The aim](../../../yard/playtests/readings/hard.md) is 20 to 30 of 100 runs for the strongest test player
and 10 to 20 for the one with a person's habits. With the second round in, the game is reckoned at 54 and 42.

What stands there today:

- **A plain fight of Act 3 lasts a turn a room.** In five of its rooms a strong deck pays 5 health or less in nearly nine
  fights of ten, and in three of four no turn asks it anything: the biggest line is the right one.
- **The Last Park takes 1 health for each card she has out** every time the Receiver gets up. Played by hand, every way to put
  it down cost 9 to 11, turn after turn. The price is the size of her hand, whatever she does with it.

| | On Hard, from now on | In place of | Asks |
|---|---|---|---|
| 1 | In five plain rooms of Act 3 hangs a **price tag**. One kind of trick costs nothing there. The first trick of any other kind costs her **3** health, each turn | nothing; at Attendants 5 health for each trick she keeps | which kinds this turn; and on the map, which room for this deck |
| 2 | Each time the Receiver gets up she gives it **one of four things**, each only once: 10 health, 2 for each trick, a quarter of her health, or its hit | 1 health for each card she has out | what to give now, and what to leave for later |

Regular plays exactly as it did, and so do Acts 1 and 2.

**After a third run on Hard somebody should be able to say:** "In Act 3 I look for the tags on the map and go where my kind
costs nothing. Elsewhere I pay 3 for a spin if it fells one more of them. In the last fight I bring it out with one trick and
pay by the trick for that. I give it its hit while that is small, and the quarter of my health last."

**No hit goes up and nobody gets more health.** Both prices go past her Block, and both are on the page before she presses.
Neither meets the second round's rule, which stands in Act 2 alone.

## 1. The price tag

**Where.** Five plain rooms whose own rule pays her and takes nothing.

| Room | Costs nothing there | What the room asks besides |
|---|---|---|
| Attendants (`a3-first-brooms`) | grinds | nothing. On Hard the tag stands in the place of "Tricks you don't play stay in your hand" |
| The Play (`a3-first-play`) | flips | three tricks of three kinds, as now |
| First Night (`a3-review`) | spins | the stars of her first landing, as now |
| A Long Way for a Bag (`a3-lost`) | hand tricks | ride on with one of them left, as now |
| One for the Wall (`a3-hook`) | grinds | the frame, as now |

What costs nothing is the first of the two kinds the room's ground helps, so the stage shows it too.

**From now on,** in these rooms and on Hard alone:

1. The first trick of each kind but the room's own costs her **3** health as she plays it, past her Block.
2. The second trick of that kind costs nothing this turn. Next turn the first one costs again.
3. A card with tricks of two such kinds costs 6.
4. A plain card costs nothing, nor does a Style. Nor does a trick that stands in the line since last turn, or one that goes a
   second time by itself.
5. Once Bail Money has caught her nothing costs her that turn, as everywhere.
6. The tag hangs all fight, whatever has become of what the room itself asks.

**The law of these rooms: a tag only where the place's own rule takes nothing from her, so no room has two prices.** The
Ditch, Next in Line, The Plaza, The Forewarned and The Bailiffs have a price of their own, and most of their turns ask something
already. A fight that is dealt only as she steps into it has none either, since the map couldn't show it.

**What it says.**

| Where | Picture and number | Words |
|---|---|---|
| The map, beside whoever stands at the stop, for as long as it is ahead of her | the kind that costs nothing, a stroke, and the splash with −3 | after the stop's own words "Every kind of trick but grinds costs you 3 health a turn." |
| The sentence as the fight begins | | the room's own, and then the same one. At Attendants it stands alone |
| The sign, once the sentence has folded | the same tag on paper; pale once every other kind is paid for this turn | "Only the first trick of a kind costs you, and Block doesn't stop it." |
| A card in her hand that would cost her | the splash on her plaster, −3 or −6 | "Your first spin this turn: play it and you lose 3 health." Or "Your first spin and your first flip this turn: play it and you lose 6 health." Where that is all she has, it ends "…, all you have." |
| As she plays it | the health goes off her number, as at any place that takes some | |
| The wiki | | "What is a price tag?" "It hangs in some rooms of Act 3 on Hard, and one kind of trick costs nothing there. The first trick you play of any other kind costs you 3 health, each turn. A second one of that kind costs nothing, and Block doesn't stop it." |

In the other rooms it is "flips", "spins" or "hand tricks" where it says "grinds". No sentence calls a kind free: in this
game a free card is one that costs no energy. And none says "only": it reads as if the others were forbidden.

**The question.** What another kind is worth this turn. Played by hand at One for the Wall, two men with 484 health between
them, one hand of a strong deck: the grind alone cost nothing, felled nobody and left 18 Block. The flips cost 3 and felled
one. Flips and spins cost 6 and felled both. All four kinds cost 9, felled both, and kept a better hand for the next ones.

**More than one answer is right.** *Leave a kind out*, where her Block holds what stands. *Pay for both and clear the room now.*
*Lay the dear kinds in one turn*, for they cost again in the next. *Take the other road*: the act's first fork is always
Attendants beside The Play, grinds here and flips there.

**What can go wrong.**

- *Holding a hand back for the room's own kind.* People could, and it isn't worth it: the fights last as long as before (3.7
  turns). Somebody who sees the cards to come saves about 2 health by one turn more, once.
- *Saving too much.* A thin line on turn 1 leaves men standing, and from their second move on they hit for 40 to 60. A deck that
  keeps one line standing all fight pays 48 health in these rooms where it paid 4, and falls in nine of fourteen.
- *Points without tricks.* A deck of plain cards that has its symbols from Styles alone pays nothing. That takes two rare
  cards and a deck built for it.
- *A deck of one kind* pays nothing where its own kind hangs and 5 to 11 elsewhere. That is what the map is for.
- *Little health left.* The card says so where its price is all she has.

**What the test players must learn.** In the fight nothing: they price a card by playing it on a copy. On the map neither of
them reads the tag, since both go by the kind of stop. Whoever does read it saves up to half of what the tags cost on a road,
so for this rule the count will read a little low.

**The test** (`test/spots3.test.ts`, "a price tag"). It hangs in rooms of Act 3 on Hard and nowhere on Regular. In each of
them every card takes what it says, whatever lies before it, and next turn the price is due again. The wiki's answer is
proved in every room with a tag (`test/questions/skating.ts`). Attendants' own test plays on Regular now.

**A save from before.** An open fight has the tag from her next trick on. At Attendants what she still holds goes to her
discard pile as that turn ends.

**Kept ready: two more rooms.** The Stairs of Old (hand tricks cost nothing) and Bad News (grinds). Both take health for a landing
already, so by the law above the tag hangs there in the place of that price. They are written, held by the same tests,
and switched off: `TWO_MORE` in `mechanics/line/spots3.ts`. When they go in is said in [the dial](#the-dial). Then they say "Beat
your best landing at a plain fight, and one of its cards is Fixed. Every kind of trick but hand tricks costs you 3 health
a turn." and "Ride on without getting hurt: the Long Mask leaves. Every kind of trick but grinds costs you 3 health a turn."

**How it is built.** It is written in this form over the game of 25 December, looked at on a desk and on a phone, with the
types clean and its tests green:

1. `mechanics/line/priced.ts`, new: `PRICE = 3`, what hangs and its words (`priceTag`), what a trick would cost now
   (`owesFor`), and what she pays as it joins the line (`paysFor`).
2. `mechanics/line/spot-verbs.ts`: a row says `priced: "grind"`. The five rows in `spots3.ts` have it, the two kept ready by
   `tagged`. `content/act1.ts` checks that it is the first kind the room's ground helps.
3. `mechanics/types.ts`: `LineState.paidKinds`, the kinds paid for in a turn. It is written anew and never changed in place,
   since the page's previews play on copies that share it.
4. `mechanics/line/spots.ts`, `brings.ts`, `tried.ts`, `observe.ts`: the tag goes with the place's words and sign, and a card
   knows its price.
5. `client/spot-sign.tsx`: the tag on the sign. `client/grid.tsx`: the tag on the map, lower on a phone, where it would lie on the
   next one's face; and Attendants shows it alone. `client/fight.tsx`, `line.tsx`: the stamp on a card. A price in health is the
   splash on her plaster there too now, so Blood Tape's stamp changes with it.
6. `wiki/questions.ts`, `entries.ts`, `index.ts`: the question, and what Hard adds to a place's page is said after its own.

## 2. What the Receiver wants

**Before.** Each time it got up it took 1 health at once for each card she had landed or still held.

**From now on,** on Hard alone:

1. It gets up four times: as she brings it out of Velvet, and after the 600, the 900 and the 1,300. The 1,900 are its last.
2. Each time the fight stops as her **next** turn starts, with her new hand in sight, and she gives it one of four things:

   | | It takes |
   |---|---|
   | A fixed price | **10** health |
   | By the trick | **2** health for each trick of the line that put it down |
   | A share of you | **a quarter** of the health she has. It never takes the last of it |
   | Its own hit | **the hit** it shows, and then it makes no move this turn |

3. Each only once. There are as many as it gets up, so in the end she has given all four. What she chooses is when.
4. Block stops none of it.
5. Whatever puts it down counts: a landing, a card that lands in the middle of a turn, what a part of hers throws as she
   rides. If it goes down twice in one end of a turn it asks twice.
6. Until she has answered no card is played and no turn ends, as with the crowd's question. The deck, the map and the wiki
   open.
7. The landing that wins the fight costs nothing.
8. It still keeps the cards of a landing for a turn, out of her hand too where one has come round again, and all else it does stays.

**What it says.**

| Where | Picture and number | Words |
|---|---|---|
| The map, at its stop | | "Each time it gets up you give it one of these, each once: 10 health, 2 a trick, a quarter of your health, or its hit." |
| The sentence as the fight begins | | "Each time it gets up you give it one of four things, each only once." |
| The sign, once that has folded | ×4, how many it still wants; the splash on her plaster with a question mark; gets up | "It gets up four times and asks as your next turn starts, past your Block. No landing reaches it till then, and it keeps the cards you land till that turn ends." And a row for each thing it hasn't had |
| Those rows | −10; −12; −19; the picture of a hit | "10 health, whatever you do." "2 health for each trick of the line that puts it down: six so far." "A quarter of the health you have then, and you have 78." "Its next hit, and then it makes no move that turn. Each of its hits grows by 4 every turn." |
| LAND and RIDE ON, where it gets up by it | the clock and the splash with the least it will want | "The Receiver wants 10 health or more as your next turn starts." On LAND before that "The Receiver keeps the six cards you land until your next turn ends." Where some of them have come round again and lie in her hand: "…, two of them out of your hand", and those cards have the sign of a card taken while that LAND is pointed at. Where she has Block left then: "It takes the 18 Block you have left and wears 58 then." Where she won't have more than that: "…, and you won't have more." With Bail Money: "…, and you won't have more: Bail Money pays, and you stand up at 60." |
| The question, over the stage | a slip for each thing it hasn't had: its name, the price, and what that is made of: 6 tricks × 2, 1/4 × 78. Under its hit the sign for no move | "It's on its feet. What do you give it?" Under the slips "Each only once: what you don't give now, it asks for later." Under the last one "That's the last thing it wants." |
| A slip, pointed at or held | | "10 health, whatever you do." "2 health for each trick of the line that put it down: six." "A quarter of the 78 health you have. It never takes the last of it." "The 35 it's about to hit you for, and then it makes no move this turn. Each of its hits grows by 4 every turn you wait." Once it hits for 60, the most it does in a turn, that last sentence is "It never hits harder than that." |
| Anything else pressed before that | | "The Receiver is up and wants something. Give it that first." |
| In the log | | "You give the Receiver 10 health." After its hit also "It makes no move this turn." |

**The question.** Each of the four has its time, and they want the same times. By the trick is cheap after a short line, and
its later parts fall only to a long one. Its hit is 18 as she first meets it and 46 four turns later. Where it wears much Block
of hers it is 35 at once and goes up to 60. But whoever gives it is spared that move. The quarter is small once she has little
left. The fixed one never changes.

**More than one answer is right.** Somebody who sees the cards to come won twelve fights of sixteen, in seven orders. The order
everybody would learn (its hit, by the trick, the fixed price, the quarter) was held to in the eight fights of strong decks. It
lost two that the free order won, and cost 2 health more in the rest.

**It asks the whole run, too.** The four come to about 40 health for somebody who plays them well, so she has to bring half of
hers to the park. That is what a price in health in Act 3 is worth from now on, and the park says so on the map for as long as it
is ahead of her. What it took of eight strong decks and eight middling ones, played by somebody who sees the cards to come:

| Health at the gate, of 100 | strong, before | strong, now | middling, before | middling, now |
|---|---|---|---|---|
| 75 | 19, seven won | 40, all won | 26, five of five won | 33, four won |
| 60 | 15, seven won | 33, seven won | 17, seven won | 30, four won |
| 40 | 15, seven won | none won in fourteen turns | | |

Of the runs that get there one in ten has less than 40 and one in four less than 50; the middle one has 62.

**What can go wrong.**

- *The quarter goes last* in ten of those twelve, so that part can be learnt by heart. Open are when to give its hit, and how
  short the line may be.
- *Its hit is left for last.* It is the dearest slip from the start, so somebody who meets it for the first time gives the 10,
  the 12 and the 14, and then it is the end of her. The player with a person's habits does just that: its hit came last in sixteen
  of the twenty-seven fights where it gave all four, and it fell in all sixteen. So the slip says that its hits grow, and the
  wiki's hint says to keep little Block as it comes out and to give its hit early.
- *Half of the middling decks* find no way through, where nearly all did. They come with 27 to 45 health, and after three of
  the things there isn't enough left for the fourth.
- *Four stops in a fight of eight turns.* Each is one press, and always as her turn starts.

**What the test players must learn.** Nothing that stops them: each answer is an act like the crowd's, and both gave all four
from the first fight on. But the one with a person's habits doesn't tell the slips apart. They differ by a few health, and what
its cards may do by hundreds, so it only puts the dearest off. By habit the count therefore says what the park takes from
somebody who hasn't learnt it yet. A line in `value.ts` that owes what is still to be given changed nothing and isn't in.

**The test** (`test/park-parts.test.ts`, "what the last boss takes for getting up, on Hard"). It asks as her next turn starts, out
of Velvet too, and nothing else goes on until she has given it something. It takes what the slip says, each only once, and as
many as it gets up. It makes no move in the turn she has given it its hit, and its move after any other. LAND says the least it
will ask, and whether that is all she would have. It never asks on Regular, nor tells of it in a fight it isn't in. The tests
of the price for each card play on Regular now.

**A save from before.** An open fight goes on, and it asks from the next time it gets up. So such a fight can end with a thing
or two not given.

**How it is built.** Written in this form too, on top of the first:

1. `content/park-level.ts`: on Hard `card: 0` and `tolls: { flat: 10, trick: 2, share: 4, hit: 1 }`.
2. `mechanics/line/tolls.ts`, new: what it has had and what it asks for (`LineState.tolls`), the prices, the words, and the act
   that gives. Whatever puts it down meets it in one place, `risen`, called from `habits.ts` (`getUp`) and from `payload.ts`
   once it is out of Velvet. `answerFirst` holds cards, ends and the Wood Chipper until she has answered.
3. `mechanics/line/park.ts`: the hit it shows (`itsHit`), and its numbers in the fight it is in (`itsParts`).
4. `mechanics/line/observe.ts`: the copy that prices an end plays on into her next turn, so LAND and RIDE ON know the least of
   it (`wants`). It is told on the button and not added to what the end takes.
5. `mechanics/line/spots4.ts`, `words.ts`: the place's words and sign, and the wiki's page.
6. `client/tolls.tsx`, new: the slips, in the crowd's own frame (`AskOver` in `client/crowd.tsx`), on a desk and on a phone.
   `client/bill.ts`, `turn.tsx`, `costs.ts`, `cost.tsx`, `bill-words.ts`: the sign on the buttons. `client/spot-sign.tsx`: the rows.
7. `wiki/hints.ts`, `wiki/questions.ts`: "What do I give it when it gets up?"

## What it comes to

**The five rooms, by habit:** eighteen decks as they stood at the act's last doors, by a player who takes the best end of this
turn. Health a fight.

| | before | with the tag |
|---|---|---|
| Attendants | 3.8 | 6.9 |
| The Play | 2.1 | 9.9 |
| First Night | −2.2 | 6.0 |
| A Long Way for a Bag | −0.3 | 5.9 |
| One for the Wall | −0.8 | 9.6 |
| all five | 0.5, in 3.7 turns | 7.7, in 3.7 turns |

Fights that cost 5 health or less go from 89 of 100 to 30. Of 100 turns 46 offer her more for more health, where it was 10, and
fights in which no turn does go from 73 of 100 to 7. One of ninety fights was lost before and one now.

**The same rooms by others.** Health a fight, before and with the tag.

| | before | with the tag |
|---|---|---|
| forty-four strong decks, by habit | 1.4 | 11.3 |
| twelve middling decks, by habit | 2.5 | 13.5 |
| eight strong decks, by somebody who sees the cards to come | −1.8 | 4.8 |
| the strongest test player, fourteen fights | 2.3 | 7.4 |
| a deck of grinds alone | −6.6 | −1.4 |
| of spins, of hand tricks, of flips alone | −4.5, −2.6, 1.8 | 2.5, 4.5, 5.2 |
| one great trick and little else | −0.6 | 16 |
| all four kinds in every hand | −3.3 | 19 |
| landing never, riding only | 33 | 30 |

A road of Act 3 has about two of these rooms on it, one at the least and three at the most. The two kept ready take 5 more a
fight each, in as many turns, and nobody falls.

**The Last Park.** Health, then turns.

| | before | with the four things |
|---|---|---|
| the strongest test player, eight strong decks, each with the health it came with | 22, 7.5, all won | 40, 6.7, six won |
| somebody who sees the cards to come, the same eight from 75 of 100 | 19, 7.1, seven won | 40, 8.4, all won |
| the same, eight middling decks from 60 of 100 | 17, 8.0, seven won | 30, 6.2, four won |
| the same, nine decks built to get round it | 25, seven won | 32, eight won |
| the player with a person's habits, sixteen decks from 75 of 100 | seven won | three won, and three with other cards in hand |

So it takes about 20 health more of every strong deck, however it wins. That is dearer than the 15 to 30 which
[level.md](level.md#wanted-on-hard) wants of an act's last fight. This one is the run's last, and there is nothing after it to
save health for.

**Whole runs,** reckoned as in [the second round](hard-round-2.md#what-it-comes-to), wins of 100. The rooms are taken at half of
the table, since many decks have shown a half to a third of what such a board promises. The park is taken whole and at half.

| | the strongest | by habit |
|---|---|---|
| the game with the second round (52 and 41 on its page) | 54 | 42 |
| with the tag in the five rooms | 48 | 37 |
| and the four things, 20 health more: what the strongest player paid | **28** | **25** |
| the same at half, 10 health more | 38 | 30 |

This reckoning reads 5 to 9 low. So forty runs of each player will most likely say 33 to 37 for the strongest and 30 to 34 by
habit, or fewer, since that player won three fights of sixteen in the park where it had won seven. If whole runs show only half
of what these boards do, it is 43 to 47 and 35 to 39. **This round comes close to the aim and probably not into it.** The dial
has the rest.

## The dial

One count, forty runs of each player, and then one number at a time, from the top down. What a turn of it is worth comes from
this table and not from a second count.

| | Turn | By | Of 100 runs |
|---|---|---|---|
| **Too high**, the strongest over 35 | `TWO_MORE` (`mechanics/line/spots3.ts`) | off to on: the tag in The Stairs of Old and Bad News | 1 fewer for the strongest, 2 or 3 by habit |
| | the share before the Last Park (`bible/story.ts`) | a quarter to a tenth | 3 and 3 fewer |
| | `flat` (`content/park-level.ts`) | 10 to 15 | 2 and 3 fewer: 3.7 health more in each of fifteen fights, and nobody who won falls |
| | the share going into Act 3 | half to three tenths | 1 and 2 fewer |
| | `BESIDE2` (`content/act2.ts`) | 15 to 20 | 1 and 2 fewer |
| **Too low**, the strongest under 20 or habit under 10 | `hit` (`content/park-level.ts`) | 1 to 2: it takes half its hit | 8 more for the strongest, 4 or more by habit. 8 health less in each of twelve fights; from 40 of 100 seven of eight strong decks win again, and the player with a person's habits wins nine of sixteen |
| | `flat` | 10 to 5 | 5 and 2 more |
| | `PRICE` (`mechanics/line/priced.ts`) | 3 to 2 | 2 and 1 more |

If only the count by habit is under 10, turn `hit` to 2 and `flat` to 15 together: a good player then pays 5 less, and whoever
leaves its hit for last about 12 less. The words follow the numbers by themselves.

Everything under "too high" together is 8 to 10 of 100. If the count is still over 35 after that, no number is missing but a
question.

## What is still missing

- **The frame at One for the Wall** is still a present: the trick he takes scores twice as much for the rest of the run, and it
  costs nothing to let him. The tag asks something there now, the frame doesn't.
- **The fights dealt as she steps in,** one or two on a road. Nothing on the map says who waits, so nothing there can be planned for.
- **What everybody knows by the third time in the Last Park:** the quarter last.

## Counted, and left out

*For the rooms*

- *The first trick of every kind costs 2, in all fifteen rooms*: 12 health more a fight for strong decks and 15 for middling
  ones, even over every deck. But it is the same behind every stop, so no road is better than another, and it is only felt.
- *Two kinds cost nothing and two cost 4*: people wait. Two kinds are enough to ride behind Block and build a line for
  nothing, and a turn more saved 3.6 health.
- *4 for each other kind, not 3*: 14 and 18 more a fight, and middling decks stayed longer.
- *The room's own kind costs 1*: no better, and two numbers in the place of one.
- *A trick she has done before in this fight costs 2*: only thin decks pay. *The best trick of each hand costs 4*: a strong
  deck does without it. *Every trick costs 1*: even, dull, and the Clean Floor has it.
- *The tag beside Attendants' own rule*: laying costs there and so does keeping. A tax, and no turn asks more for it.
- *The tag beside the landing price of The Stairs and Bad News*: 9 more a fight, 2 of 36 lost.
- *The tag at The Ditch and Next in Line as well*: next to nothing over whole runs, and their turns ask already.
- *A tag that says ONLY, or three struck kinds with a 3*: the first reads as a ban, the second looks alike at every stop.

*For the Last Park*

- *The four things asked as she lands, with its whole hit*: nearly one order for every deck, the hit first and the quarter last.
  Held to that order it cost 0.8 health more. That is a recipe.
- *Half its hit*: 31 health for strong decks where the whole one is 40, in five orders, and the one everybody would learn cost
  only 3 health more. The player with a person's habits won nine of sixteen with it, more than by the old rule. It is the first
  turn of the dial if this comes out too hard.
- *Nothing as it comes out of Velvet, so that one of four is never given*: one order again, and the hit never given.
- *3 a trick, a third, and 14 or 15 as the fixed price*: 20 health more for a strong deck.
- *Pay 12 each time or owe it, and each one owed makes its hits harder*: everybody owes. Whoever fells a part a turn is seldom hit.
- *It takes the best trick of the landing, or a Style of hers, for the rest of the fight*: there is no later fight to miss
  it in. In a last fight only health is a price.
- *Four rules on its sheet, and she strikes one out each time*: two of the four were never worth striking.

*For One for the Wall*: 8 health for the frame (then nobody takes it, and it is worth nothing in the park), and two smaller things
to give there as in the park (8 more a fight, but people chip at the last man until one trick clears the room).

## Who builds what

| | Files | |
|---|---|---|
| 1 | the price tag: `mechanics/line/`: `priced.ts`, `spots3.ts`, `spot-verbs.ts`, `spots.ts`, `brings.ts`, `tried.ts`; `content/act1.ts`; `client/grid.tsx`, `place-marks.ts`; and its part of `types.ts`, `observe.ts`, `client/spot-sign.tsx`, `fight.tsx`, `line.tsx`, `wiki/` | first |
| 2 | the four things: `mechanics/line/`: `tolls.ts`, `park.ts`, `habits.ts`, `payload.ts`, `acts.ts`, `cardop.ts`, `chipper.ts`, `foes.ts`, `spots4.ts`, `words.ts`; `content/park-level.ts`; `client/tolls.tsx`, `crowd.tsx`, `bill.ts`, `bill-words.ts`, `turn.tsx`, `costs.ts`, `cost.tsx`, `phone/fight.tsx`; and its part of the shared ones | when the first is in |

The second is written on top of the first and shares six files with it, so they land one after the other. Once both are in,
the count.

## Counted

2026-12-25, b34f8f3f6c, by the players' test players on Hard.

| | Wins, of 40 | Aim, of 100 | Lost in Act 1, 2, 3 and in the Last Park |
| --- | --- | --- | --- |
| The strongest | 8 (of 39) | 20 to 30 | 0, 9, 7, 15 |
| With a person's habits | 7 | 10 to 20 | 2, 8, 15, 8 |
| A first run by somebody who knows such games | 5 | 2 to 8 | 1, 17, 11, 6 |

The two who know the game stand where they were wanted. First runs are a little kinder than that, and forty of them say no more than 6 to 26 of 100. So no number is turned. The Last Park ended 15 of the 23 strong runs that reached it and 8 of the 15 others. Of twenty starts played by habit before the round as well, 11 were won then and 5 now. By habit a plain fight takes 3, 9 and 13 health in Acts 1, 2 and 3, a hard one 12, 5 and 10, a boss 7, 10 and 22, and a run comes into Act 3 with 55 of 68 where it was 64 of 67.

The Receiver's price is a choice: asked 37 times with more than one to choose from, the player with habits took the first of the list 15 times, and then tricks 4 times, the fixed one 3, the hit 3, the share 3.

**For the day the numbers move again**, from all 120 runs. The Last Park takes 49 health from runs that come to it with 44 of 65, and 30 of the 50 that reached it ended there. In Act 2 two ordinary fights cost as much as the bosses: The Licensed 25 health (4 of 27 ended) and Gravy 22 (3 of 35), beside The Prizefighter's 22, Suet the Cook's 19 and The Two Brothers' 13. In Act 1 Old No stands alone with 18, and the other three hard fights take 1 to 4. The players' own page has the rest: `yard/playtests/readings/only-skating.md`.

**Played by hand** by somebody who has won before and had not read this page, seven fights on 2026-12-25. The Last Park twice: won with 60 of 60 after twelve turns, once stood up by Bail Money, and with 15 of 70 after seven, all 55 of it the Receiver's prices. Each fall was one turn and one question, and the best answer was another one each time, out of the cards in her own hand: a quarter of her health when there is hardly any left, its own hit in the turn Chicken keeps it from her Block, its last price with Bail Money in her pocket. No blow was unfair. The sign for one kind of trick was the best of the ordinary rooms with a middling deck, where 15 of 19 health went to it, and hardly mattered to a strong one: 12 in three turns, with one choice.
