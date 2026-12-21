<!-- The Beast's balance paper, received 2026-12-21 09:20 UTC with ADDENDUM-35 from the Mac's coordinator. Made on the
     Mac from seven played Hard runs of 2026-12-20 with sim probes on 6d3fa854e; an independent checker tried to refute
     each claim. The probe code is on the branch probe/beast-balance (00e126705): read it, never merge it. The probes'
     results are on the Mac only: rerun here what a stage needs. Which proposals are done now, held or left is in the
     ledger rows that name this file, not here. -->

# Everybody Back In: balance from the owner's runs

The build to tune is 6d3fa854e (content 2fb57695). He played content d70b9a73 (builds 2fed09d5, 340fb6b1 and
f8060347c) on Hard on 2026-12-20. The build to tune adds a third trophy at Nan's shop, a second shelf and four cards. It
changes nothing he used to draw or to calm.

## What his runs show

- Seven runs on Hard. Four were lost or left, two in Act 1 (fights 6 and 8) and two in Act 2 (fights 14 and 17). Then he won three in a row, and he won every Front Gate he reached.
- What won was a deck that draws. His wins saw 11.4 cards a turn and his losses 5.6. From the middle of Act 2, two wins played almost every fight in one turn with the whole deck in hand.
- What lost was wear in Act 1 and early Act 2 from ordinary things. Night Guard, Hall Moth and Drain Hands took 308 of about 752 health. The three bosses took 43.
- Duck did 95% of his calming, and he played it last.
- This is one player and seven runs, and the wins were his last three. What he learned and how much he drew cannot be told apart.

## His remarks

### "card draw is stronger than usual because there's no energy"

**Borne out.**

- His wins drew 6.1 cards a turn after the deal, and his losses drew 0.4. His first five fights look the same either
  way (5.3 and 5.2 cards seen a turn). The gap opens late in Act 1.
- All 26 turns that brought the whole deck into his hand were in his wins. His biggest turn played 29 cards and saw all
  34 in the fight. Previously On drew 10 cards in that turn.
- In the sim the same holds. A player that takes every draw card offered won 9 of 30 Hard runs. The harness's
  measuring player won 1 of the same 30 (dev seeds 200-229). Eight runs were won only by the drawer and none only by
  the other (exact test p = 0.008). Over 60 seeds it was 19 against 4.
- The reason: every card is free, so a drawn card is played at once and can draw again. If a card draws r cards on
  average beyond its own place, a turn sees about 5 / (1 - r) cards. Near r = 1 that is the whole deck.
- The draw that compounds is the readers and the free trophies. Previously On drew 4.5 cards a play, Check the Locks
  3.3 and Turn It Up 2.4. The Prize Wheel drew 195 cards in two runs, Running Commentary 136 and Party Popper 75. The
  nine cards that draw exactly one only give back their own place. A sim player that always took them won 4 of 50, the
  same as without them.

### "when I finally started winning I got a lot more aggressive about drawing"

**Borne out in part.**

- When a reward screen showed a draw card, he took one as often in his losses as in his wins: 9 of 15 screens against
  22 of 37, about 60% each.
- What grew was how much he took and what kind. The wins took 11 draw cards in Act 1 over three runs, and the losses
  took 7 over four. The wins took the readers that compound (Previously On and Check the Locks every time they were
  offered) and the two draw trophies, The Prize Wheel and Running Commentary.
- Late in a won run he passed draw on 7 of 10 Act 3 screens. By then the whole deck came in every turn.

### "the 'calm creatures in cage' as part of the initial defends may be a bit strong; maybe it should be a weaker calming"

**Borne out in part: strong in the big turns of Acts 2 and 3, small in the first fights.**

- Duck took 2,036 of the 2,152 panic that any card calmed in his runs (95%). In his last two runs it took all of it.
- It is in his opening hand by rule. "The first hand of a fight holds a quiet Block card," and Duck is the starter's
  only one. It was in his first hand in 90 of 125 fights.
- In Act 1 it saves little. 107 Act 1 turns ended with things in the cage. The calm alone made the door shut on 13 of
  them, 12 of those by 1 to 3 bars.
- In Acts 2 and 3 it carried his winning line: big damage, then Duck+ last. The calm alone made the door shut on 18
  turns there, worth 808 bars (183 at the most). His calm took off 2 to 11 panic a play in his first five runs and 42
  to 44 in his last two (339 at the most).

### "Trying to get enemies to the point where they break but aren't terrified seems like an okay mechanic to make players use."

**Not borne out today: nothing makes a player aim for it, and in the sim a weaker Duck alone does not change that.**

- He broke a thing exactly (Fright landing on its nerve, no panic) on 14% to 16% of the things he caged. He won by
  overshooting and calming.
- With Duck halved, the measuring player broke 25% of its caged things exactly, against 24% with Duck as it is (dev
  200-229, 30 runs a side). It paid for the extra panic at the held door instead.
- For a player to aim for an exact break, a terrified thing must cost something and the target must show before the
  play. Proposals 3, 5 and 6 do that.

### "since they can play in order you usually want to save a calming card, probably a defend, until the end of the turn"

**Borne out.**

- 100 of his calm plays met panic in the cage. 77 were the turn's last card, and 97 had nothing after them that added
  panic. He did it from his first run.
- The measuring player does the same: 69% of its Duck plays on panic are its turn's last card.
- A rule about order does not change it. Under a rule where any card after Duck finished the calm, the sim simply played
  a card after Duck (Duck last fell from 69% to 48%), and nothing else moved. With free order, last is always the right
  time for a calm. The lever is how much the calm takes off.

### "so if you want to do the 'big damage and calm' you have to actually find the calming cards"

**Borne out as a forecast of a weaker Duck. Not true today.**

- Today Duck covers it. Found calming cards were on 16 of his reward screens, and he took 5. In his last won run he
  passed all five and won on two Duck+.
- His own plays replayed with Duck halved: Act 1 barely moves (13 turns short instead of 11, 4 more bars over seven
  runs). In Acts 2 and 3, 13 turns come up short, 7 of them by more than 10 bars, unless he finds a calm, aims, or
  builds more bars.
- One found card already answers any overshoot. A Hundred Days (rare, used up) says "Shut the thing in the cage that
  pushes hardest in a cell of its own for 100 days, whatever the bars. The bars stay up." He played it 12 times in his
  last run, and at the Front Gate it shut SCP-3125 at panic 252. That is a found card, so it fits his rule.
- A deck that draws whole brings any found calm to hand every turn. Proposal 1 is the answer to that.

## What to change, ranked

The players named below:

- **The measuring player** is the harness's strongest sim player (p4 with its fitted drafter and the hub search). The
  lab's census, growth and boss pages are read with it.
- **The drawing player** is the same player made to take every draw card offered. It is the stronger: 19 of 60 Hard
  runs won (32%, 95% interval 21% to 44%) against 4 of 60 (7%, 3% to 16%). He won 3 of 7.
- **The newcomer** is the sim's first-time player (`--skill newcomer`).

Every rate is on Hard unless it says Regular, with a 95% interval. A difference inside its interval is no difference.

**Order of work.** Do 2 first: it changes no card, and without it no change to draw can be seen. Then 1. Then 3 and 4
together. Then 5 and 6. Read 7 and 8 again after 1 and 3 land. Size the spiders after 1, because the price and the
spiders spend the same bars. 1 and 3 both cost the line he won with; landing both before measuring 1 alone could push
the drawing deck below the other builds.

### 1. Every second card drawn costs a bar this turn

- **Change.** A new cage rule: every second card drawn in a turn, after the five dealt, costs a bar. That is half a
  bar a card. Bars standing pay first. What they cannot pay comes off the next bars put up that turn. The debt ends
  with the turn. The rule's words, added to cage.hand: "Every second card you draw in a turn, after your five, costs a
  bar: bars up pay it first, then the next bars you put up." The door's forecast shows the bars after the price. The
  trophies that draw outside the cage's own draw today (Party Popper, The Prize Wheel, Teleprompter, Turnstile, Prize
  Budget, Clipboard) pay it too.
- **Why a price, and why bars.** Every turn starts with an empty cage, and cards go in any order. So Loud, used up and
  a thing's calm can each be dodged by the order of plays or by winning in one turn. A hand limit would be a cap. Bars
  are what every deck spends to shut a door, the forecast already shows them, and the price grows with what is drawn:
  one card drawn alone costs nothing, an engine that draws twenty pays ten. A turn that puts up the bars can still draw
  the whole deck. This is not a nerf for variety: a deck that draws whole makes Acts 2 and 3 free (from Act 2 on, 30 of
  35 fights cost nothing in his two engine runs), the strong but one-dimensional build his rules call a problem.
- **Evidence.** The drawing player and the measuring player under each price, dev seeds 200-229, 30 paired runs each:

  | price | drawing player won | measuring player won | fights met, drawing less measuring |
  |---|---|---|---|
  | none (as built) | 9 of 30 | 1 of 30 | +1.83 (-0.32 to +3.99) |
  | half a bar a card | 3 of 30 | 1 of 30 | +0.80 (-1.15 to +2.75) |
  | a bar a card | 1 of 30 | 0 of 30 | -1.40 (-2.96 to +0.16) |

  - At half a bar the measuring player does not move: 1 of 30 again, fights met +0.07 (-0.49 to +0.62). The drawing
    player loses most of its lead: it won 3 where it had won 9, with 6 runs lost and none gained (exact p = 0.031).
    It stays level with the measuring player or a little above. Draw stops being the best take at every offer and does not
    become a mistake.
  - At a bar a card the price overshoots. Over 60 seeds the drawing player then meets 1.22 fewer fights a run than the
    measuring player (-2.24 to -0.20). At 2 bars a card (dev 0-29) it is 2.33 fights below.
  - On his own turns, his plays kept: half a bar leaves 4 more of his won-run turns short of the push (16 bars, none by
    more than 10, all in Acts 2 and 3) and none more in his losses, whose draw would have paid 7 bars in all. A bar a
    card leaves 14 more short (60 bars). His bars stood well over the push in Acts 2 and 3, so the price lands as bars
    he must build, not as lost fights.
- **The checker.** At a bar a card: holds in part (rerun on fresh seeds). The price lands on draw and not on a player
  who draws little, but it overshoots and removes the line he won with; the checker named a smaller price as the next
  probe. The half-bar arms above are that probe and have not been checked. No arm charged the trophies' draws.
- **Expected.** The strongest line on Hard, the drawing player, goes from 9 to 3 runs won of 30 (30% to 10%; the
  interval at half is 3% to 26%). The measuring player stays at 1 of 30. Charging the trophies, which no arm did, will
  take the drawing line down a little more. A first-time player barely pays. The newcomer on Hard (dev 0-59, 60 runs,
  each stopped as Act 2 starts) lost 0.1 more health over the first three fights at half a bar (±0.3) and 0.2 more at
  a bar a card (±0.3). It got through Act 1 in 14 and 16 of 60, against 13 as built. In his own first five fights he
  drew 0.15 to 0.33 cards a turn after the deal.
- **Measure.** On 60 or more paired Hard seeds, with the trophies charged: the drawing player wins at least as often as
  the measuring player and meets about as many fights (an interval that holds 0 or sits above it). In Acts 2 and 3 the
  drawing deck's one-turn fights and whole-deck turns fall, and those acts cost health again. The newcomer's first
  three fights and its rate through Act 1 stay inside the noise. If the drawing player falls below the measuring player
  once the trophies pay, the price is too high: try a bar for every third card.
- **Standing.** Probed (half a bar). A bar a card is probed and verified.

### 2. Measure with a player that draws

- **Change.** Until the measuring player's drafter is fitted again, read every balance comparison of this game with the
  drawing player beside it: `--prefer` on each of the 20 draw cards (the flags are in
  `hd-scratch/beast-balance/probes-draw/arms/prefer-draw.flags`). Then refit the drafter on the build to tune
  (`pnpm sim:fit --game beast`).
- **Evidence.** The measuring player takes a draw card at 26% of offers (120 of 470); he took 53%. It never took
  Previously On (0 of 18 offers) or Turn It Up (0 of 30). With every draw card left out of the game it moved by nothing
  it could detect (0 against 3 runs won, p = 0.25). The drawing player beat it 9 to 1 of 30 (p = 0.008) and 19 to 4 of
  60. His rule is to tune against the strongest player. Today that is the drawing player.
- **The checker.** Holds. The refit itself was not tested.
- **Expected.** No change in play. The reference win rate on Hard goes from about 7% to about 30%. A first-time player
  meets nothing new.
- **Measure.** The refit drafter wins at least as often as the drawing player on the same seeds, and takes draw where it
  pays rather than at every offer.
- **Standing.** Probed and verified.

### 3. Duck calms half the panic

- **Change.** Both of Duck's faces: "Calm the cage" becomes "Calm the cage halfway: everything in it keeps half its
  panic, rounded down." Duck+ stays half; its upgrade is still Block 5 to 8. The found calms (Hold Still, Quiet on Set!,
  Bump in the Night, Reaction Shot, Mosh Pit, Mic Drop) keep the whole calm. Promise 4 in `bible/plan.ts` changes with
  it, and so do the tests that hold it: `rules.test.ts` promise 4, `pilot.test.ts` "Duck's calm after the noise",
  `words.test.ts` (Duck's text) and the note in `probes-r5.test.ts`.
- **Why this size.** It is what he asked for, at a size that leaves the first fights alone: an Act 1 overshoot is 1 to
  4 panic, and half still takes most of it. It is a share, not a cap. Every deck still holds a means for a thing past
  its nerve from the first fight (LN153): a half calm, and the held door.
- **Why Duck+ stays half.** His first study upgraded Duck and Duck in all six runs that studied. A whole calm on Duck+
  would hand the whole calm back at his first study.
- **Not these.** Duck with no calm makes the first fights worse for a new player. The newcomer on Regular got through
  Act 1 in 7 of 30 runs instead of 13, and on Hard lost 6.8 more health (±2.7) over the first three fights. It gains
  no exact breaks over half (28% against 26%). An order rule is dodged by any card played after Duck.
- **Evidence.** The measuring player, dev 200-229, 30 paired runs: 0.13 of an act less (±0.23), and 0.3 more health
  lost over the first three fights (±3.0). Dev 0-39, 40 paired: 0.20 of an act less (±0.21), 2.7 more health (±1.9).
  Wins were 0 against 1 and 0 against 3, too few to read. The newcomer on Hard, 60 seeds: 2.5 more health over the
  first three fights (±2.4), through Act 1 in 13 of 60 under both. On Regular, 30 seeds: 3.9 more (±4.5), through Act 1
  in 12 against 13 of 30.
- **The checker.** Holds in part. It is as cheap as claimed, but by itself it does not raise exact breaks (24% to 25%).
  A Hundred Days still answers the biggest overshoot whatever the bars, and the first-hand rule still deals Duck into
  most opening hands.
- **Expected.** The measuring player loses at most a fifth of an act, inside the noise; its win rate is too low to read
  a change. A first-time player loses 2 to 4 health over the first three fights, inside the noise. His own big-damage
  line in Acts 2 and 3 now needs a found calm, A Hundred Days, an exact break or more bars.
- **Measure.** With the drawing player and the refit drafter: found calms are taken more often, and the drawing deck's
  health lost in Acts 2 and 3 rises. The newcomer's first three fights and its rate through Act 1 stay inside the noise.
  Laugh Track's Hype from Duck halves with it; check that Laugh Track still earns its place.
- **Standing.** Probed and verified.

### 4. Running Commentary's price stops paying for itself

- **Change.** Running Commentary's draw counts only the Fright a card lands without the trophy's own added Loud. Words:
  "Each card that gives Hype and frightens a thing draws you a card after it; the Loud this trophy adds does not count.
  Price: each card that gives Hype is Loud 2 more." Add a regression test: under Running Commentary, Wait For It (a
  quiet card that gives Hype) draws nothing.
- **Why.** Today the price is the trigger. The added Loud 2 lands as Fright on every thing not shut in
  (`rules.ts` `noise` through `frighten`, which sets the flag `ops/show.ts` reads), so every Hype card "frightens a
  thing" and draws. The trophy plays as "every card that gives Hype draws a card". With Earplugs, which he held beside
  it, the price costs nothing in the cage either.
- **Evidence.** In his runs, 50 of Running Commentary's 136 draws came from cards printed quiet: Wait For It 12, Don't
  Flinch 10, Bury the Tape 6, Last to Leave 5, Reaction Shot 5 and others.
- **The checker.** Found it by reading the code and his runs. Not probed.
- **Expected.** For him, about a third of Running Commentary's draw goes. The measuring player takes it at every offer
  (24 of 24), so its win rate may move a little. A first-time player meets it only after the Act 1 boss. Under
  proposal 1 the draws that stay pay their bars.
- **Measure.** The regression test, and Running Commentary's draws a fight in the drawing player's runs before and after.
- **Standing.** From his runs only.

### 5. Show the exact break before the play

- **Change.** Each loose thing shows the Fright that breaks it exactly ("3 to its nerve"). A preview that lands exactly
  on the nerve gets its own mark. A Loud card's preview shows the panic it adds to things already in the cage as plainly
  as the Fright on loose things.
- **Why.** An exact break is a target only if the player can see it before playing. Today the nerve bar draws at least
  8 px of striped panic for one point past the nerve and nothing for an exact break, and the pill prints Fright against
  nerve (`client/cage.tsx` `NerveBar`). The distance to the nerve and the cost of a Loud card after a run-in are not
  shown.
- **The checker.** Not checkable from code: the claim that exact and one past "look nearly alike" was overstated. A
  screen test decides it.
- **Expected.** No change to win rates by itself. A first-time player sees the target. With 3, it lets a player trade
  the calm for aim.
- **Measure.** The first-time looker reads the fight screen. The nerve bar still fits the hand at 1024 px. People's
  exact breaks are counted in the next recorded runs.
- **Standing.** Reasoned.

### 6. Found calms worth building for

- **Change.** After 3, two steps. First, Bump in the Night calms what its own Fright runs in. Today its calm lands
  before its own run-ins (`rules.ts`: the Fright, then the calm, then the run-in in the Loud step), so the things it
  breaks arrive terrified, against how it reads. Second, give each found calm (Hold Still, Bump in the Night, Mosh Pit,
  Quiet on Set!, Mic Drop) a payoff counted by the panic it takes off: bars, draw or Hype, as Reaction Shot already
  gives Hype. Price each below one bar per point of panic, so an exact break still costs less than an overshoot
  calmed. Refit the drafter before reading how often they are taken.
- **Evidence.** Reaction Shot, the one found calm that pays, is the only one the measuring player takes (9 of 27
  offers). It took Hold Still at 0 of 26 offers and Bump in the Night at 0 of 30. Forcing every found calm into its decks
  moved nothing: 0.07 of an act less (±0.16), and no change under half Duck (±0.13).
- **The checker.** The Bump in the Night reading holds. The payoff is not checkable: not probed, and the fixed drafter
  cannot show a change in take rate.
- **Expected.** None on the measuring player until its drafter is refit. A strong payoff could make overshooting better
  than an exact break, the opposite of what he wants; the price above guards that.
- **Measure.** With the refit drafter: found calms are taken, and exact breaks do not fall.
- **Standing.** Reasoned.

### 7. Keep a won dare's pay for now, and read the money under the new shop

- **Change.** None now. Read the money on 6d3fa854e (three trophies at Nan's shop, a second shelf) with the drawing
  player. If a won run ends with more than about 150 unspent, lower a won dare's pay (`paysPerHead`) before touching
  trophy prices.
- **Evidence.** In his wins, dares paid 37% to 65% of the prize money. He won 97 dares and lost 11, none of 48 in one
  won run. He ended the wins with 334, 500 and 141 unspent and left three of six won-run shop visits with 130 to 293 in
  hand. The new build sells a third trophy, so that money now buys about two more trophies a won run (reasoned).
- **The dares lost a fight later.** Four lost dares were lost "as the room clears" and cost 28 health as the next fight
  opened. That was shown before he played on: the dare's line says the forfeit "is owed at the next fight, for the door
  at this turn's end clears the room" (`mechanics/dare/index.ts`). It is a priced choice.
- **The checker.** Not checkable (not probed). Its inputs hold.
- **Expected.** None until read. A lower dare pay also makes the losing Show and dare decks poorer: dares paid 22% to
  50% of 25 to 220 in his losses.
- **Standing.** From his runs only.

### 8. Leave Act 1's things alone until Acts 2 and 3 ask something

- **Change.** None yet to Night Guard, Hall Moth, Drain Hands or The Hall Monitor.
- **Evidence.** Act 1 is where his runs were tested and lost: 7.7 health a fight and 13 of 59 fights free. Acts 2 and 3
  cost 4.3 and 3.8 a fight, with 58% and 81% free. Easing Act 1 now would only bring the cruise sooner. His own target,
  "Act 1 easy once known", is not met yet: his last three runs lost 57 to 64 health in Act 1 and reached The Counting
  Man at 33 to 37 of 70. Look again after 1 and 3.
- **The checker.** Not checkable (an order of work, not a number). It agrees with what his runs show.
- **Standing.** Reasoned.

### 9. Keep the cards that draw one, and the readers as they are

- **Change.** None. Gift Card, Cardboard Box, Encore, Sneak Peek, Quiet on Set!, Musical Chairs, Going Live, Megaphone
  and Make Some Noise! stay. So do Check the Locks, Turn It Up and Previously On.
- **Evidence.** Always taking the nine draw-one cards moved nothing: 4 of 50 won, as without (dev 0-49); fights met
  +0.6 a run (-0.3 to +1.5). Making the readers spend what they read (bars, Hype, the count) moved the drawing player by
  nothing: 10 against 10 of 30 (dev 0-29), fights met +0.07 (-0.60 to +0.74).
- **The checker.** Holds in part. Under The Prize Wheel a used-up draw-one card draws two, and the readers were never
  tested at his level of draw (Previously On drew 10 in a play). Proposal 1 prices both.
- **Standing.** Probed.

### Dropped

- **An "engine arm" that forces The Prize Wheel and Running Commentary on the measuring player.** Its premise was
  refuted. The measuring player already takes Running Commentary at 24 of 24 offers and The Prize Wheel at 4 of 4.
  Forcing them could only add a few shop buys of the Wheel. Proposal 2 does what it was meant to.

## For the builders of the new bosses and SCP elites

- **Today's bosses barely touch him.** They took 43 of about 752 health over seven runs (6%). Ordinary Act 1 things took
  308.
- **The Counting Man (Act 1).** He came in at 22 to 37 of 70 health and won all five in 2 to 7 turns, playing a median
  5 cards a turn (3 to 17). The Grey Man's discard (a random card for every second card played) takes about 2 cards a
  turn at that pace. He played the calm last on 79 of 114 Act 1 turns that had one, so the field will often take the
  Duck he is saving.
- **The Director (Act 2).** The two engine decks shut it on turn 1, landing 140 and 193 Fright with 49 to 63 bars
  standing. O-5 has to still stand after a first turn of about 190 Fright and 60 bars, or act before it.
- **The Front Gate (Act 3).** He came in at 42, 69 and 70 health and won in 4, 7 and 3 turns. Bars standing at a turn's
  end were 11 to 97, and 55 or more on only 4 of 14 turns. The Block deck laid 143 to 249 Block on 5 of its 7 turns
  (median 155). The engine decks laid 10 to 43 and landed 157 to 432 Fright on their big turns. His decks held 30 to 35
  cards and 13 to 15 trophies.
- **A Hundred Days.** It shuts the hardest pusher in the cage in a cell of its own whatever the bars, and the bars stay
  up, once a fight for each copy. It shut SCP-3125 at panic 252 on turn 2. Against the spiders it is a free cage for one
  spider that leaves the bars for the next. The Doorman, SCP-3125's part and every spider must say what a
  hundred-day cell does to them.
- **Elites.** The Act 1 slot is where his runs are tested: The Hall Monitor was never free in 6 meetings (9 to 30
  health, median 17). In Act 2 the engine decks shut the elite on turn 1 in 5 of 6 meetings, and in Act 3 in 1 to 3
  turns. A famous SCP in Act 2 or 3 asks nothing of a drawing deck unless it still stands after a turn of 150 to 250
  Fright.
- **His spider numbers** (125 to frighten one in, an attack of 25 that rises by 5 a turn, 55 bars to cage it), read
  against his three Front Gates:
  - Nothing in the game has health; the 125 is the spider's nerve, the Fright that runs it into the cage. The 55 is its
    push.
  - A spider caged on the turn it arrives never attacks, because things act after the door. Caging one takes 125
    Fright on it and 55 bars standing, plus a bar for each point of its panic. His decks stood 55 bars or more at a
    turn's end on only 4 of 14 Front Gate turns. The bars, not the Fright, are what would stop him.
  - Left loose, five spiders send 475 over T3 to T7 if each one's attack starts at 25 when it arrives (25, 55, 90, 130,
    175). If the rise counts from T3 for all of them, they send 575 (25, 60, 105, 160, 225).
  - Under the first reading his Block deck holds them off with Block alone to about T6, so it has to cage one. Under the
    second it holds to about T5 and has to cage two. His engine decks lay little Block, so they have to cage most of
    them. A deck that sees 5 or 6 cards a turn is far short of either: his losing decks laid 0 to 37 Block and landed 6
    to 28 Fright a turn at The Counting Man.
  - So his numbers sit where LN1488 asks, survivable by a deck built for it and not by any deck, on his own decks.
  - Two spiders in one cell need 110 bars and pay 4 prize money (the square of the heads), against 2 for two cells of
    one.
  - Size them after proposal 1. At half a bar a card, a turn that draws 20 spends 10 of the 55 bars.

## Questions for him

1. The spiders' attack: does each spider's 25 start on the turn it arrives (475 over the five turns), or does the rise
   of 5 a turn count from T3 for every spider (575)? Under the first, his Block deck has to cage one spider; under the
   second, two.
2. Act 1 once known: his last three runs each lost 57 to 64 health in Act 1 and reached The Counting Man at 33 to 37 of
   70, and he won every Counting Man he reached. Did that feel like "easy once known"? If not, Act 1's ordinary things
   come down after 1 and 3 land.
