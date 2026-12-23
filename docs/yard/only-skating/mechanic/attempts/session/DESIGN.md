# Only Skating: the tricks, the blessings and the last park

The `session` attempt, third design, 2026-12-20 (UTC). It is the second design (kept whole in `v2/`) after its
adversary's attack (`../break-session/ATTACK.md`): every finding was run again, and where it held the rule under it was
changed. Section 8 goes through them one by one. The first design is in `v1/`. The owner's words are
`hd-scratch/owner/2026-12-19-skating-gifts-mechanic.md` (three messages; BRIEF 5.58 to 5.60).

- `rules.json` holds every number for a builder, written from the simulation by `sim/dump.py`. `measures.md` holds
  every reading, its data and its command. `sim/gs.py` is the simulation. `cards.md` is the pool it played.
- A number in this file is measured unless it says "guess". "Tuning" means a pass of 100 dev seeds while the rules were
  being settled (about ten points either way); every other figure is from the final arms.

**The design in seven sentences.**

- Each kind of trick does one thing: spin is damage, grind is Block, hands is Grip, flip keeps the bar. Four of a kind
  on the bar is an Ultimate.
- Riding on keeps the line, and it costs more every turn: their hits, a closing-in hit that doubles, and decay.
- A blessing is asleep until it is paid for. Paid for, it is strong and yours for good.
- The Bailiff is in the next fight and every fight after. He is weak, his hit doubles every turn he stands, and every
  fight he leaves unpaid he takes some of her most health.
- The debt is cleared by landing its god's feat in front of him. The feat is led by that god's kind and grows by act:
  an Ultimate or a Hat Trick, then the 4x4, then the Emperor's Own Groove.
- So a blessing from a god whose kind her deck does not hold is a trap, and most of the blessings a deck is shown are
  that.
- Eight blessings awake, the last two by an 8x4 landed on Velvet at the last park, is the secret ending.

Section 7 lists what was kept from the earlier designs, what changed and what was dropped.

---

## 1. The rules, as the game would say them

Three words are used one way throughout. A **trick** is a card that goes into the line. A **symbol** is what a trick
puts on the bar: a Kickflip is one flip symbol, a 540 is three spin symbols. An **Ultimate** is four symbols of one kind
on the bar; spin's is the 720.

### Your line

- Tricks go into your line. A trick does nothing when you play it.
- A trick adds its number to the line's total and puts its symbols on the bar.
- At the end of your turn you **land** the line on a foe or you **ride on**.
- **Land:** the line hits for its total, times your spin. If the foe falls, what is left carries on to the next foe. Then
  the line is empty.
- **Ride on:** you keep the line and add to it next turn. Three things happen while you ride. They are on the Ride on
  button before you choose.
  - Their hits land on you.
  - **They close in.** One more hit at the end of their turn: 2 the first turn a line rides, then 4, 8, 16, 32.
  - **The bar decays.** You lose one spin symbol, one grind symbol and one hands symbol.

### The bar and the four kinds

The bar shows the symbols in your line, by kind. Decay takes symbols off the bar. It never takes the line's total.

| Kind | Symbol | God | What it does |
|---|---|---|---|
| **Spin** | a circled arrow | Mince | **Damage.** Each spin makes the whole line land for a quarter more. Four is a 720: the line lands for double, and each spin past it is worth a half. |
| **Grind** | a rail | Mulch | **Block.** Grind tricks give Block, and more of them pay you for the grinds you hold. |
| **Hands** | an open hand | Sleight | **Grip.** Each hands symbol gives 1 Grip. Grip is what lets you ride through a hit. |
| **Flip** | a half-pipe | Encore | **Keeps the bar.** When decay would take a symbol, you lose a flip in its place. Flip tricks carry the biggest numbers and they draw. |

**Spin.**

| Spin symbols on the bar | 0 | 1 | 2 | 3 | **4, the 720** | 5 | 6 | 8 |
|---|---|---|---|---|---|---|---|---|
| The line lands for | ×1 | ×1.25 | ×1.5 | ×1.75 | **×4** | ×4.5 | ×5 | ×6 |

**Grip.** Grip is a number beside the bar. It is not the hands symbols on the bar: decay takes the symbols, never the
Grip. You keep your Grip for the whole fight, through landings.

- While you ride, if their hits take any health, you spend 1 Grip and keep the line. One Grip covers the whole of their
  turn.
- With no Grip, a hit that takes health while you ride **wipes you out**: the line is lost.
- If your Block stops every hit, you spend no Grip and nothing wipes you out.
- The Ride on button says what will happen: "Ride on: you take 14, spend 1 Grip" or "Ride on: you take 22 and wipe out."
  Nobody presses the second. So Grip is the fare for a ride that hurts, and a line with no Grip left has to land or hide
  behind Block.

**Decay and flips.** Each turn a line rides, one spin, one grind and one hands symbol are due. For each one due you
lose a flip instead, while you have flips: spin is saved first, then grind, then hands. Flips are lost only this way. A
bar of one kind and a flip loses a flip a turn. A bar of all four kinds loses three.

**Four of a kind is an Ultimate.** It is what the gods ask for first, and some cards and parts ask for one. Spin's is
the 720, and it is the only one that changes what the kind does. An Ultimate for grind, hands and flip that did so was
tried in five forms and dropped: each one paid a deck of every kind more than the deck of its own (section 8.3).

### What you see when you point at a kind

Hover a symbol anywhere (a card, the bar, a spot, a god) and the game says one line. Click and the wiki opens on that
kind's page, which lists its tricks, parts and blessings.

| Kind | The line |
|---|---|
| Spin | Spin is the best for dealing large damage. Four is a 720. |
| Grind | Grind is Block. |
| Hands | Hands is Grip: it lets you ride on through a hit. |
| Flip | A flip is lost in place of another symbol, so the bar holds. |

### Spots

Every fight is at a spot. A spot wears the symbol of the kind it pays, the same symbol as on the cards. About half the
spots wear two.

| Spot | What it pays |
|---|---|
| Spin (bowl, ramp) | Each spin is worth a third, not a quarter, and two thirds past the 720. A 720 lands for ×4.67. |
| Grind (rail, ledge) | 3 Block for every grind symbol you play. |
| Flip (stairs, gap) | Each flip you lose saves one more symbol. |
| Hands (floor, bank) | Each Grip you hold takes 1 off the closing-in hit. |

### The gods

There are four dark gods, one for each kind: **Mince** (spin), **Mulch** (grind), **Encore** (flip), **Sleight**
(hands). At every Rest two blessings are offered. You may take two an act, eight in a run.

- **The gods' screen shows eight sockets, two for each act.** A blessing sits in its act's socket, dim while it is
  asleep and lit once it is awake. A socket you leave empty goes dark when its act ends.
- **A blessing is asleep until you have paid for it.** Asleep, it does nothing and nothing counts it.
- **The Bailiff is in your next fight,** and in every fight after it until the debt is cleared.
- **He is weak, and his hit doubles every turn he stands.** The offer shows his health and his first hit. The more
  blessings you hold, the harder he hits.
- **Clear the debt by landing that god's feat while he stands.** The line still hits for all it is worth. He leaves for
  good and the blessing wakes. It is yours and nothing takes it.
- **Knock him out and he is gone for that fight.** The debt stands.
- **Every fight he leaves unpaid, he takes his cut:** 4 of your most health, for good. The Bailiff shows it.
- **At a Rest you may give a blessing back.** It is gone and so is the debt. What he took he keeps.

**A debt is its god's, and the feat is led by that god's kind.**

| Act | The feat | A Bailiff: health, and his first hit if this is her only blessing |
|---|---|---|
| 1 | an **Ultimate** of the god's kind (four of a kind), or a **Hat Trick** with the god's kind in it (three different kinds) | 30, hits 4 |
| 2 | the **4x4**: an Ultimate of the god's kind and one each of the other three | 60, hits 6 |
| 3 | **the Emperor's Own Groove**: four of each kind. It is every god's. | 120, hits 8 |
| 4 | the Emperor's Own Groove | 180, hits 16 |

- A debt asks the feat of the act you are in, not the act you took it in. The offer says so when the act is about to
  turn: "Next act he will ask the 4x4."
- **One feat clears one debt.** Each feat's symbols are counted apart, so a line that holds two feats clears two debts
  and a line that holds three clears three. The game does not say so until it matters: once your bar holds one feat and
  a second Bailiff stands, the bar reads "Land 3 more to clear both debts."
- **The clears scale.** His first hit is 35% harder for each blessing you already hold, awake or asleep, and
  the number on the offer is the number he hits for. Taking two an act and clearing them all, the eight Bailiffs open
  at 4 and 5, then 10 and 12, then 19 and 22, then 55 each at the last
  park. Every one doubles each turn he stands.

### The last park

Beat Lord Alabaster and there is a fourth act: one Rest, then the park he hides. Velvet is waiting in it. What happens
there is section 4.

---

## 2. Why: his three asks, measured

Every figure is runs won of whole runs on Hard (Acts 1 to 4; a run is won by beating the true last boss or redeeming
Velvet), 100 dev seeds and 100 confirm seeds an arm, with the tables and intervals in `measures.md`. The foes are scaled
so that a deck of one kind and a splash that takes no blessing wins about half its runs (5.4). Read differences
between arms, not levels.

His third message: "My request is more to have more difficult/scaling clears of dark god debt and gameplay that's more
focused on tricks with deeper card and artifact selection." 2.1 and 2.2 are the first, 2.4 the second, section 3 the
third.

### 2.1 Is a blessing usually a trap, and is the rule solved

His words: "Taking a blessing is *usually* a trap. The secret ending is for if you specifically build around it and
have a strong deck."

Six ways to meet the gods (`measures.md` says exactly what each player does):

| Deck | takes none | the plain rule | counts her deck | plays it out | takes every blessing | the careful line |
|---|---|---|---|---|---|---|
| spin and a splash | 59% | 58% | 78% | 81% | 24% | 63% |
| grind and a splash | 63% | 67% | 78% | 80% | 6% | |
| hands and a splash | 56% | 48% | 71% | 75% | 2% | |
| flip and a splash | 36% | 60% | 70% | 70% | 14% | |
| all four kinds, drafted for the Groove | 54% | 80% | 83% | 82% | 36% | 76% |
| an even mix | 66% | 88% | 86% | 84% | | |

The same as the paired difference from taking none, in points (95% interval):

| Deck | the plain rule | counts her deck | plays it out | takes every blessing |
|---|---|---|---|---|
| spin and a splash | -0 (-10 to +9) | +20 (+11 to +28) | +22 (+13 to +31) | -36 (-45 to -26) |
| grind and a splash | +4 (-6 to +14) | +16 (+7 to +24) | +17 (+8 to +26) | -57 (-65 to -50) |
| hands and a splash | -8 (-18 to +1) | +15 (+7 to +23) | +19 (+11 to +27) | -54 (-61 to -46) |
| flip and a splash | +24 (+15 to +33) | +33 (+24 to +42) | +33 (+24 to +42) | -22 (-31 to -14) |
| all four kinds | +26 (+17 to +34) | +28 (+20 to +37) | +27 (+18 to +36) | -18 (-27 to -9) |
| an even mix | +22 (+14 to +30) | +20 (+12 to +27) | +18 (+10 to +27) | |

What this says, plainly:

- **Taking none is a fair game.** A deck of one kind and a splash that never takes a blessing wins
  59% (spin), 63% (grind) and 56% (hands). In the second design it won about
  three runs in ten, and the gods were the entry fee to a winning game.
- **Most of what she is shown is a trap for her deck.** The plain rule takes whatever is shown whenever she owes
  nothing. With a spin deck it takes 4.4 blessings a run and clears 1.7. The
  others cost her 35.4 of her most health over the run, and she gives 1.8 of them
  back. Against taking none it comes to -0 (-10 to +9) points. In the second design the same rule was
  worth 41 points (138 runs of 200 against 57), and that was the attack's first finding.
- **Which god, and whether the deck holds that god's feat, is the decision.** The player who counts her deck takes
  1.8 a run and clears 1.5: +20 (+11 to +28) points. The player
  who plays the feat out first: +22 (+13 to +31). A blessing chosen this way is not a trap, and section
  6 says so: it is the greed that pays.
- **Taking everything is the trap he described.** 24% with a spin deck, against 59% taking
  none. The Bailiffs take 43.2 of her most health in a run.
- **The careful line of `play.md`,** which won all 17 of his starts in the built game, wins 63%: it
  takes one at a time but does not look at whose blessing it is. Against the player who counts:
  -16 (-24 to -7) points.
- **One mistake does not end a run.** Section 8.5 has the table. One blind blessing in Act 3 on a spin deck comes to
  -5 (-12 to +2) points of runs won and -8 (-12 to -5) of beating Act 3.
- **The road is real, and it belongs to the deck built for it.** The deck drafted for all four kinds can pay every
  god. It wins 54% taking none and 83% counting. Following the plain rule and taking both
  at the last Rest, it reaches that Rest with six awake in 43 of 200 runs, holds eight at the last park in
  43 of 200 and redeems Velvet in 7 of 200. The decks of one kind redeem her in
  0 of 200 (spin), 0 of 200 (grind), 0 of 200 (hands) and
  0 of 200 (flip) by the same rule.
- **Is a blessing free power for some deck?** A god's blessing offered to that god's own deck in Act 1 nearly is: the
  spin deck that counts clears 1.1 of the 1.3 it takes there. That is his Act 1 ("at
  first to impress the dark gods"), and it is the bait. In Act 2 the same player takes 0.5 and clears
  0.4. From Act 3 it takes none: the feat is four of every kind.

### 2.2 Harder clears, and clears that scale

What a clear takes, by act, for the players who choose (a run's mean):

| Deck, player | Act 1: taken, cleared | Act 2 | Act 3 | Act 4 | the Bailiffs' cut, a run | given back, a run |
|---|---|---|---|---|---|---|
| spin, counts her deck | 1.3, 1.1 | 0.5, 0.4 | 0.0, 0.0 | 0.0, 0.0 | 7.9 | 0.3 |
| spin, plays it out | 1.6, 1.3 | 0.7, 0.5 | 0.0, 0.0 | 0.1, 0.0 | 10.3 | 0.4 |
| spin, the plain rule | 1.7, 1.2 | 1.2, 0.4 | 1.0, 0.0 | 0.5, 0.0 | 35.4 | 1.8 |
| all four kinds, counts her deck | 1.6, 1.5 | 1.1, 0.9 | 0.5, 0.4 | 0.4, 0.4 | 8.6 | 0.2 |
| all four kinds, plays it out | 1.8, 1.6 | 1.5, 1.3 | 0.6, 0.5 | 0.6, 0.4 | 12.8 | 0.2 |
| all four kinds, the plain rule | 1.9, 1.6 | 1.6, 1.2 | 1.3, 0.8 | 0.8, 0.5 | 23.0 | 0.7 |

- **Harder.** In the second design Act 1's feat was cleared 1.0 times in 1.0 by any deck, because any kind would do.
  Now the plain rule's spin deck clears 1.2 of 1.7 in Act 1, 0.4 of
  1.2 in Act 2 and 0.0 of 1.0 in Act 3. What decides it is whose
  blessing it was.
- **Scaling, three ways.** The feat grows by act (his: an Ultimate or a Hat Trick, the 4x4, the Groove). The god
  narrows it (the Ultimate is of that god's kind). And the Bailiff's first hit grows with every blessing she holds:
  4 and 5 in Act 1, 10 and 12 in Act 2, 19 and 22 in Act 3, 55 each at
  the last park, doubling each turn. So the fifth clear is a Groove landed inside two or three turns of a Bailiff
  whose third hit is 19 times four.
- **Even the deck built for it clears less as it goes:** the Groove deck on the plain rule clears
  1.6 of 1.9, then 1.2 of 1.6, then
  0.8 of 1.3, then 0.5 of 0.8 at the park.
- **A double is asked for by the rules, not by a hint.** Two debts are two Bailiffs, and one line clears as many as it
  holds feats for. Both at the first Rest and nothing after: 154 of 200 for a spin deck, with
  10 dead in Act 1 (section 8.2).

### 2.3 Can a debt be cleared by stalling on a weak foe

No, by rule. A feat clears a debt only while that debt's Bailiff stands, and his hit doubles every turn he stands.
There is no quiet fight to build the feat in: he is in the very next fight, and before he comes there is nothing to
clear. His doubling hit is the first clock and the closing-in hit (2, 4, 8, 16, 32) is the second.

The staller rides on whenever she owes and the feat is not on her bar, health allowing, and will not finish a fight
she could ride on in:

| Deck, gods | plays it straight | stalls | staller less straight |
|---|---|---|---|
| spin, plays it out | 81% | 70% | -12 (-20 to -3) |
| all four kinds, plays it out | 82% | 61% | -20 (-29 to -12) |
| all four kinds, counts her deck | 83% | 58% | -26 (-35 to -16) |

Stalling loses. The staller clears fewer debts than the player who plays it straight
(1.3 against 1.9 a run for the spin deck, 2.0
against 3.1 for the Groove deck) and pays for the waiting in health. The player who never rides
at all loses every run (0 of 200), so the answer to the stall is not "land every turn" either.

### 2.4 The tricks: does each kind carry a deck, and is the deck of every kind the best one

With no blessing, so that the gods are out of the reading:

| Deck | runs won | one kind only | damage a turn, Acts 1 / 2 / 3 | of its damage: spin's multiplier | its own kind's cards | turn ends ridden | fights with a ride of two turns or more |
|---|---|---|---|---|---|---|---|
| spin and a splash | 59% | 56% | 24 / 84 / 203 | 86% | 4% | 24% | 8% |
| grind and a splash | 63% | 16% | 19 / 49 / 122 | 81% | 3% | 44% | 34% |
| hands and a splash | 56% | 24% | 21 / 60 / 147 | 77% | 8% | 34% | 21% |
| flip and a splash | 36% | 5% | 21 / 60 / 140 | 74% | 14% | 32% | 20% |
| all four kinds, for the Groove | 54% | | 21 / 65 / 168 | 81% | | 32% | 16% |
| an even mix | 66% | | 22 / 67 / 175 | 82% | | 32% | 16% |

- **Spin, grind and hands each carry a deck,** within eight points of each other. Flip does not yet (section 6).
- **Grind, hands and flip need their splash; spin does not.** With no other kind a grind deck wins
  16%, a hands deck 24% and a flip deck 5%: they have no
  spins to multiply with. A spin deck alone wins 56%, as many as with its splash. What the splash
  buys a spin deck is the gods: a deck of one kind cannot make a Hat Trick or a 4x4.
- **The even mix is level with the best deck of one kind,** 66% against 63%, and the deck
  drafted for the Groove is a little under them. It is not behind, and he holds that focus should win: section 6.
- **Spin's multiplier is most of every deck's damage,** by his rule: it is the only kind that multiplies, so every deck
  carries some. Spin cards and flip cards now carry real numbers under it.
- **Riding is a third of turn ends,** and it differs by kind: the grind deck rides two turns or more in a third of its
  fights, behind its Block, and takes the closing-in hits to do it; the spin deck lands sooner (8.7).

### 2.5 The blessings and the parts

`measures.md` (g) holds each blessing awake from the first fight on each deck of one kind, and (k) each part held from
the first fight. Both are 100 dev seeds an arm, so one cell is good to about 13 points and the tables give an order,
not sizes. Section 8.8 says what they show and what changed.

- **Fuel for itself.** No card opens a debt, and a blessing is asleep until its debt is cleared, so nothing she is
  given can pay for itself.
- **The Bailiff no longer takes the gift.** He takes his cut and comes back.

### 2.6 Does playing safe lose at the end

His words: "You can't just play it safe the whole way throughout. Otherwise you're kind of screwed at the very end."

| Deck | Player | beats Act 3 | wins the run |
|---|---|---|---|
| spin | safe road, takes none | 92% | 36% |
| spin | safe road, the plain rule | 78% | 44% |
| spin | safe road, counts her deck | 92% | 54% |
| spin | greedy road, takes none | 100% | 59% |
| spin | greedy road, counts her deck | 96% | 78% |
| hands | safe road, takes none | 43% | 19% |
| hands | greedy road, takes none | 82% | 56% |
| all four kinds | safe road, takes none | 60% | 16% |
| all four kinds | safe road, the plain rule | 61% | 52% |
| all four kinds | safe road, counts her deck | 70% | 58% |
| all four kinds | greedy road, takes none | 90% | 54% |

The safe road takes no hard fight (so no part from one) and rests at every Rest under 85% health (so it fixes few
cards). The greedy road takes the hard fights and fixes cards.

- **Safe play loses at the end.** With no blessing the safe road costs -22 (-32 to -13) points for a
  spin deck, -37 (-45 to -29) for hands and -38 (-47 to -30) for the deck of
  every kind, and nearly all of it is lost in Act 4: the safe decks reach the last boss and do not have the damage
  for it.
- **The gods do not rescue the safe road.** The attack found that the safe road with its rule won 126 runs of 200
  where the greedy road with no blessing won 28. Here the Groove deck on the safe road with the plain rule wins
  52%, against 80% for the same rule on the greedy road.
- **A spin deck on the safe road still wins a third of its runs.** That is more than "kind of screwed". The lever is
  the last boss's health, which was set for the greedy road's level and not for this.

### 2.7 The 8x4 at the last park

**The placed player.** She is set down at Act 4's Rest with what a greedy run that went well holds (25 cards, 8 of
them fixed, 10 parts, six blessings awake, 80 of 85 health), takes the last two blessings and rides for the 8x4. Over
35% health she does not land short of it.

| Kit | redeems Velvet | most symbols on her bar: spin / flip / grind / hands | dies at the park |
|---|---|---|---|
| all four kinds (Groove) | 74% | 12 / 15 / 12 / 10 | 0 of 200 |
| flip and a splash | 6% | 14 / 29 / 7 / 5 | 9 of 200 |
| spin and a splash | 0% | 31 / 8 / 3 / 5 | 8 of 200 |
| hands and a splash | 0% | 12 / 6 / 4 / 31 | 26 of 200 |
| grind and a splash | 0% | 13 / 4 / 28 / 3 | 8 of 200 |

- **It is very hard, and it is the Groove deck's.** A kit of one kind holds thirty symbols of its own kind and a few
  of the others; it does not hold eight of each.
- **One landing decides.** Velvet stands in front (8.4). The attack's player who tries two Grooves one after the other
  redeems her 11 of 200 times with the flip kit, 0 of them without a line
  that cleared two, and 0 of 200 with the spin kit.
- **It does not hang on one blessing.** The Groove kit without Again: 75%.
- **The park is set up for it, as he said.** Without the Ultimate bonus the Groove kit redeems her
  54%; with no bonus at all, 0%. In the second design it was
  99% and 90%: the park was not what decided it.
- **The other reading** (eight awake at 1 health, and then an 8x4 against fresh Bailiffs):
  1% for the Groove kit, and she wins the run only 26% of the time.
  Under this Bailiff the second reading is not a harder ending. It is no ending.
- **A player who never takes the second button** (lands, hits her, fights the Arrears) with the Groove kit wins the run
  98%.
- **In whole runs from the first fight** the Groove deck on the plain rule holds eight at the park in
  43 of 200 runs and redeems her in 7 of 43 of those. So both halves are hard now: arriving
  with six awake, and the fight.

### 2.8 `play.md`'s findings, one by one

| What his 17 runs showed | Now |
|---|---|
| He took 50 of 57 gifts. The reference took 16%, one at a time, and won every start. | Taking everything wins 24% with a spin deck. One at a time, whichever is shown, wins 58%. Taking none wins 59%. The reference's own line wins 63%. |
| 32 of 34 Bailiffs came at a boss. | The Bailiff is in her next fight and every fight from then. |
| A debt cost almost nothing before the boss and everything at it. | A debt costs from its first fight: the blessing is asleep, he is there, and he takes his cut when he leaves unpaid. At a boss it costs the same as anywhere. |
| A 720 both cleared debts and was the strongest damage. | A 720 clears Mince's debt in Act 1 and nobody else's. From Act 2 the feats are lines of four kinds, and the strongest damage is still a deep spin stack. They are different lines. |
| One 540 let off three debts in three easy fights. | A feat clears nothing unless the Bailiff stands, a 540 is three spins of the four, and from Act 2 one card is not a feat. |
| A beaten Bailiff took the gift. | He takes 4 of her most health and comes back. |
| Spin was 60 to 68% of damage; no line ever held four of another kind. | Every kind has cards of two and three symbols and an Ultimate at four. Spin's multiplier is still most of every deck's damage (2.4): it is the damage kind. |
| Speed paid a fifth of an energy; Nerve was over half the gifts taken. | (g): the twelve, by deck. |
| Hard was easy for a careful player. | Taking nothing on the safe road wins 36%. |

---

## 3. The cards, the blessings and the parts

The slice had 28 cards, 12 parts and 5 gifts. The pool written here is 151 cards, 48 parts and 12 blessings. The
simulation played 76 of the cards, 26 of the parts and all the blessings (3.4 to 3.6). The other 75 cards and 22 parts
are written out in 3.8 and were not played.

### 3.1 Shape and counts

| Group | Common | Uncommon | Rare | All | Played in the simulation |
|---|---|---|---|---|---|
| Spin | 10 | 9 | 5 | 24 | 13 |
| Flip | 10 | 9 | 5 | 24 | 16 |
| Grind | 10 | 9 | 5 | 24 | 14 |
| Hands | 10 | 10 | 5 | 25 | 17 |
| Bridges (two kinds or more on one card) | 6 | 8 | 4 | 18 | 7 |
| Tricks of no kind | 6 | 4 | 2 | 12 | 4 |
| Not tricks (Block, draw, energy) | 8 | 6 | 2 | 16 | 5 |
| **Offered after fights** | **60** | **55** | **28** | **143** | **76** |
| Sold only in shops | | | | 8 | 0 |

- **Parts: 48.** Six for each kind (24), ten for any deck, four for riding, four for a deck of every kind, six that
  read the gods. The simulation played 26. A run is shown about 33 (the attack's count), so it sees two thirds of the
  shelf and not all of it.
- **Blessings: 12,** three from each god. A run sees about fourteen and may take eight.
- **The starter is as built:** 5 Ollie, 4 Brace, 1 Boneless. It holds no kind.
- **Every kind has the same skeleton,** so no kind is the one with the good card:
  - commons that put one symbol, with one thing beside it (Block, a card, a bigger number);
  - uncommons that put two symbols, or one symbol and a rule;
  - one rare that puts three (spin's is the 540);
  - one rare that pays the kind's own depth off (McTwist, The Impossible, Darkslide, The Method);
  - two or three cards with no symbol that only that kind wants (Wind Up, Roll Away, Lean On It, Clutch).
- **The payoffs are what a deck of one kind has and a deck of every kind does not.** They were lifted after the attack
  (McTwist 6 a spin, Roll Away 11 a flip, The Impossible a fifth a flip, Pop Out 7 a grind), and two were added below
  rare (Whiplash for spin, White Knuckles for hands): section 8.3.
- **Most synergies are not printed.** Tweak never says "with Chalk Up"; Lean On It never says "after Dig In"; One More
  never says "after a Triple Flip". The cards read each other through the bar, Grip and Block.

### 3.2 How each kind reads, common to rare

- **Spin, Mince's kind.** Cheap single spins (Frontside 180 is free, and every other deck splashes it). Two-spin
  uncommons. The 540. Wind Up is the fourth spin when a hand is one short. Carve It Out holds a spin stack through a
  ride. McTwist and Buzzsaw are the payoffs: the number grows with the spin already there, or with what has fallen.
  Spin cards no longer carry the smallest numbers in the pool: the damage kind's own cards hit.
- **Flip, Encore's kind.** Flips are cheap and they draw: Shove-It is free and draws, Kickflip and Double Flip draw
  one, Pop Shove-It and Casper draw two. That is "the kind that helps you land more tricks". A flip is also what
  decay takes in place of everything else, so a flip deck is the one that can hold a long bar. Hang Time stops all
  decay for a turn. Roll Away and Showboat pay for a long bar. The Impossible is the flip deck's own multiplier: a
  fifth a flip. One More plays the last trick again.
- **Grind, Mulch's kind.** Every grind carries Block, 3 to 13. Dig In gives Block for each grind held, which is the
  owner's card. Lean On It turns the Block into count. Darkslide doubles Block. Rust Never Sleeps keeps it between
  turns. Barbed Coping pays for every hit the Block stops. A grind deck rides behind its Block and needs little Grip.
- **Hands, Sleight's kind.** Every hands symbol is a Grip, so a hands deck can ride any line. Chalk Up is Grip with no
  trick. White Knuckles turns Grip against their hits for a turn: each Grip takes 1 off every hit. Tweak and The Method pay for Grip held: Grip is kept all fight, so they grow turn after turn. Hang On pays
  for the ride itself. Clutch and Palm It spend Grip for cards and energy: the sorcerer burning what keeps her safe to
  chase one more trick.
- **Bridges.** One card, two kinds. They are how a focused deck makes a Hat Trick or a 4x4, and they are the bones of a
  Groove deck. The Works is one of each kind on one rare, and no card below rare puts more than two kinds: no common
  or uncommon is a Hat Trick by itself.

### 3.3 Fixes

A fix is the upgrade at a Rest. Right click a card anywhere to see it. A fix changes what the card does:

- a one-symbol card at cost 1: **one more symbol** (Kickflip becomes Flip 2, Tail Grab becomes Hands 2);
- a card that costs 2: **costs 1**;
- a card that draws: **draws 1 more**;
- a reader: **reads for more** (Tweak 4 a Grip becomes 5);
- a Block card: **4 more Block**;
- a free trick: **+4**.

The simulation's players fix a card at a Rest whenever they are over 55% health, and take the heal under it.

### 3.4 The cards the simulation played

A trick says its number and its symbols: "+8. Flip 1." adds 8 to the line's total and puts one flip symbol on the bar.

**Spin** (Mince's kind)

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Frontside 180 | common | 0 | +4. Spin 1. | +8 |
| Kick Turn | common | 1 | +3. Spin 1. 7 Block. | Spin 2 |
| Backside 180 | common | 1 | +11. Spin 1. | Spin 2 |
| Pivot | common | 1 | +6. Spin 1. Draw 1. | Draw 2 |
| Revert | uncommon | 0 | +1. Spin 1. Draw 1. | +5 |
| Caballerial | uncommon | 1 | +7. Spin 2. | +11 |
| 360 | uncommon | 2 | +16. Spin 2. | costs 1 |
| Wind Up | uncommon | 0 | If your line has a spin, 1 more spin. | Draw 1 |
| Carve It Out | uncommon | 1 | +5. Spin 1. Your spins do not decay this turn. | Spin 2 |
| Whiplash | uncommon | 1 | +3. Spin 1. 4 more for each spin on the bar. | 5 more |
| 540 | rare | 2 | +10. Spin 3. | costs 1 |
| McTwist | rare | 2 | +4. Spin 2. 6 more for each spin on the bar. | costs 1 |
| Buzzsaw | rare | 1 | Spin 1. 10 more for each foe that has fallen this fight. | 15 more |

**Flip** (Encore's kind)

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Heelflip | common | 0 | +9. Flip 1. | +13 |
| Kickflip | common | 1 | +15. Flip 1. Draw 1. | Flip 2 |
| Pop Shove-It | common | 1 | +9. Flip 1. Draw 2. | Draw 3 |
| Shove-It | common | 0 | +6. Flip 1. Draw 1. | +10 |
| Pressure Flip | common | 1 | +13. Flip 1. 5 Block. | Flip 2 |
| Double Flip | uncommon | 1 | +16. Flip 2. Draw 1. | Draw 2 |
| Hardflip | uncommon | 2 | +28. Flip 2. 6 Block. | costs 1 |
| Casper Flip | uncommon | 1 | +10. Flip 1. Draw 2. | Draw 3 |
| Late Flip | uncommon | 1 | +12. Flip 1. 8 more if the line has a spin. | Flip 2 |
| Hang Time | uncommon | 1 | +8. Flip 1. Nothing decays this turn. | Flip 2 |
| Roll Away | uncommon | 1 | +3. 11 more for each flip on the bar. | 15 more |
| Showboat | uncommon | 1 | +2. 4 more for each symbol on the bar. | 5 more |
| Triple Flip | rare | 2 | +22. Flip 3. Draw 1. | costs 1 |
| Laser Flip | rare | 1 | +14. Flip 2. Draw 1. | Draw 2 |
| The Impossible | rare | 2 | +4. Flip 2. The line lands for a fifth more for each flip on the bar. | costs 1 |
| One More | rare | 1 | Your last trick this turn goes into the line again. | costs 0 |

**Grind** (Mulch's kind)

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Lipslide | common | 0 | +2. Grind 1. 3 Block. | 7 Block |
| 50-50 | common | 1 | +4. Grind 1. 5 Block. | Grind 2 |
| Boardslide | common | 1 | +3. Grind 1. 7 Block. | 11 Block |
| Nosegrind | common | 2 | +7. Grind 1. 11 Block. | costs 1 |
| Smith Grind | uncommon | 1 | +3. Grind 2. 5 Block. | 9 Block |
| Feeble Grind | uncommon | 2 | +6. Grind 2. 9 Block. | costs 1 |
| Crooked Grind | uncommon | 1 | +4. Grind 1. 4 Block. Draw 1. | Grind 2 |
| Dig In | uncommon | 1 | +2. Grind 1. 3 Block for each grind on the bar. | 4 Block |
| Pop Out | uncommon | 1 | +3. 7 more for each grind on the bar. | 10 more |
| Lean On It | uncommon | 1 | Add your Block to the line. | costs 0 |
| Long Rail | rare | 2 | +5. Grind 3. 9 Block. | costs 1 |
| Darkslide | rare | 1 | +3. Grind 2. Double your Block. | costs 0 |
| Rust Never Sleeps | rare | 1 | This fight, you keep your Block between turns. Once a fight. | costs 0 |
| Barbed Coping | rare | 1 | +3. Grind 1. This turn, each hit your Block stops whole adds 6 to the line. | adds 9 |

**Hands** (Sleight's kind)

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Mute Grab | common | 0 | +6. Hands 1. | +10 |
| Tail Grab | common | 1 | +12. Hands 1. 3 Block. | Hands 2 |
| Tuck Knee | common | 1 | +7. Hands 1. 7 Block. | 11 Block |
| Melon | common | 1 | +8. Hands 1. Draw 1. | Draw 2 |
| Nose Grab | common | 1 | +8. Hands 1. 5 Block. | 9 Block |
| Chalk Up | common | 1 | 2 Grip. 7 Block. | 3 Grip |
| Stalefish | uncommon | 1 | +9. Hands 2. 3 Block. | +13 |
| Tweak | uncommon | 1 | +4. Hands 1. 4 more for each Grip you hold. | 5 more |
| Japan Air | uncommon | 2 | +16. Hands 2. 5 Block. | costs 1 |
| Rocket Air | uncommon | 2 | +11. Hands 2. Draw 2. | costs 1 |
| Hang On | uncommon | 1 | +3. 10 more for each turn the line has ridden. | 14 more |
| Clutch | uncommon | 0 | Spend 1 Grip. Draw 2. | Draw 3 |
| Palm It | rare | 0 | Spend 2 Grip. Gain 2 energy. | Draw 1 |
| Lien Air | rare | 2 | +13. Hands 3. 6 Block. | costs 1 |
| The Method | rare | 2 | +4. Hands 2. The line lands for 10% more for each Grip you hold. | costs 1 |
| Nosebone | rare | 1 | +9. Hands 2. Draw 1. | Draw 2 |

**Bridges**

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Varial Flip | common | 1 | +4. Flip 1. Spin 1. | +8 |
| Bigspin Boardslide | common | 1 | +3. Grind 1. Spin 1. 4 Block. | 8 Block |
| Grab the Rail | uncommon | 1 | +5. Grind 1. Hands 1. 3 Block. | 7 Block |
| Flip In | uncommon | 1 | +5. Flip 1. Grind 1. 3 Block. | 7 Block |
| Airwalk | uncommon | 1 | +5. Flip 1. Hands 1. | +9 |
| Body Varial | uncommon | 1 | +5. Spin 1. Hands 1. | +9 |
| The Works | rare | 2 | +4. Spin 1. Flip 1. Grind 1. Hands 1. | costs 1 |

**No kind**

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Ollie | starter | 1 | +6. | +10 |
| Brace | starter | 1 | 5 Block. | 9 Block |
| Boneless | starter | 1 | +4. 4 Block. | +8 |
| Power Slide | common | 1 | +10. | +14 |
| Manual | common | 1 | +5. 5 Block. | 9 Block |
| Pump | common | 1 | Draw 2. | costs 0 |
| Scout the Spot | common | 0 | Draw 1. | Draw 2 |
| White Knuckles | uncommon | 1 | 4 Block. This turn each Grip you hold takes 1 off every hit. | 8 Block |
| Lockdown | uncommon | 1 | 12 Block. | 16 Block |
| Mixtape | uncommon | 1 | +2. 4 more for each kind in the line. | 6 more |
| Owe It | uncommon | 1 | +3. 4 more for each blessing you hold. | 6 more |
| Ask Them | uncommon | 0 | Gain 2 energy. Draw 2. Next turn, 1 less energy. | Draw 3 |
| Second Wind | rare | 0 | Gain 1 energy. Draw 1. Once a fight. | Draw 2 |


### 3.5 The blessings

Twelve, three from each god. They are the size of Slay the Spire's boss relics, because each one is paid for: an energy
every turn, two cards every turn, Block that stays.

- **Mince** gives damage: energy, a spin, a third more on every landing.
- **Mulch** gives staying power: Block every turn, Block that stays, health.
- **Encore** gives more: cards, a trick's symbols twice, flips that save more, energy after a ride.
- **Sleight** gives the long ride: Grip every turn, a late closing-in, a cheaper first card.

**A blessing is its god's in a way that matters now.** In the second design the god was a label: the attack found that
Frenzy and More beat nearly every god's own blessings on that god's own deck, and that everybody took Again. Now the
god decides who can pay. A deck of one kind clears its own god's blessings in Acts 1 and 2 and another god's only
through a Hat Trick in Act 1. So the energy a grind deck would like best is Mince's, and Mince wants spins.

Are they level? `measures.md` (g) holds each one awake from the first fight on each deck of one kind, 100 dev seeds an
arm. They are not level, and with a noise of 13 points an arm they cannot be called level from this table. What can be
said: section 8.8.


| God | Blessing | Says |
|---|---|---|
| Mince (spin) | Frenzy | 1 more energy every turn. |
| Mince (spin) | Edge | Your landing counts 1 more spin. Your spins do not decay. |
| Mince (spin) | Blood In | Every line lands for a third more. Each landing costs you 1 health. |
| Mulch (grind) | Callus | Start every turn with 5 Block. |
| Mulch (grind) | Overgrowth | You keep your Block between turns. Start every fight with 8 Block. |
| Mulch (grind) | Regrowth | 15 more health. Heal 6 after every fight. |
| Encore (flip) | More | Draw 2 more cards every turn. |
| Encore (flip) | Again | Your first trick each turn puts its symbols on the bar twice. |
| Encore (flip) | Afterglow | Each flip you lose saves 1 more symbol. After a ride, 1 more energy. |
| Sleight (hands) | Foresight | Start every turn with 1 Grip. |
| Sleight (hands) | Loophole | They close in two turns late. |
| Sleight (hands) | Up the Sleeve | The first card you play each turn costs 1 less. |

### 3.6 Parts

Held against other games' relics, the slice's parts were small: +2 on one trick, 1 Hold. The measure used here is Slay
the Spire's. Its common relics are worth about a card every fight (Anchor's 10 Block, Bag of Preparation's 2 cards,
Lantern's energy on turn one). Its boss relics are an energy every turn with a cost.

- **Commons are a card every fight:** Old Tape is Lantern and Bag of Preparation together. Wire Pads is 15 health.
  Field Dressing heals 5 a fight. Shrine Nose is 4 on every turn's first trick.
- **Each kind has a part that changes how it plays, not how much it adds:** Flywheel (a landing counts one more spin,
  so three spins are a 720). Skate Key (each flip saves one more). Mossy Ledge (Block carries over). Wrist Guards (the
  first turn a line rides costs no Grip).
- **Two are boss-relic size, with a price:** Rocket Trucks (an energy every turn; they close in from 4). The Zine (a
  card every turn).
- **Six read the gods, and they read only blessings that are awake.** Cracked Deck is the one the owner called strong
  and is kept. The Dark Gods' Wheels is his name for a part he called really powerful, and it is now on the strongest
  of the six: every line lands for a tenth more for each blessing awake. With eight awake that is ×1.8 on every
  landing. It is worth nothing to a player who stays away from the gods, and it is the reason to go to them.

Three parts changed after the attack (section 8.8): Wrist Guards, which was worse than nothing; Brass Kicktail, which
came near to carrying a run; The Dark Gods' Wheels, which was worth nothing under his name.

Wire Pads and Marble Bearings read bails as built. Marble Bearings is cut. Wire Pads keeps its name on a new part.


| Part | Rarity | Says | For |
|---|---|---|---|
| Bell-Metal Bearings | uncommon | Your first spin trick each turn is 1 more spin. | spin |
| Flywheel | rare | Your landing counts 1 more spin than the line holds. | spin |
| Loose Trucks | uncommon | Your first flip trick each turn is 1 more flip. | flip |
| Skate Key | rare | Each flip you lose saves 1 more symbol. | flip |
| Organ-Pipe Trucks | common | Every grind trick gives 3 more Block. | grind |
| Mossy Ledge | uncommon | You keep up to 10 Block between turns. | grind |
| Rusted Coping | uncommon | Each hit your Block stops whole adds 4 to the line. | grind |
| Slate Grip Tape | common | Start each fight with 2 Grip. | hands |
| Chalk Bag | uncommon | Every hands trick gives 1 more Grip. | hands |
| Wrist Guards | rare | The first turn a line rides costs no Grip. | hands |
| Shrine Nose | common | Your first trick each turn adds 4 more. | any |
| Brass Kicktail | common | Every trick with a kind gives 1 Block. | any |
| Wire Pads | common | 15 more health. | any |
| Field Dressing | common | Heal 5 after every fight. | any |
| Candle Wax | uncommon | The first turn a line rides, they do not close in and nothing decays. | ride |
| Trench Wheels | common | A line adds 5 each turn it rides. | ride |
| Old Tape | uncommon | The first turn of each fight: 1 more energy and 2 more cards. | any |
| The Zine | rare | Draw 1 more card each turn. | any |
| Rocket Trucks | rare | 1 more energy each turn. They close in from 4, not 2. | any |
| Patchwork Deck | rare | A landing with all four kinds in it lands for a half more. | mix |
| Warm-Up Wheels | uncommon | Every line starts with 1 symbol of each of the spot's kinds. | mix |
| Scorecard | uncommon | Landing a feat heals 8. | gods |
| Cracked Deck | uncommon | Every trick adds 1 more for each blessing awake. | gods |
| The Dark Gods' Wheels | rare | Every line lands for a tenth more for each blessing awake. | gods |
| Bailiff's Receipt | uncommon | A Bailiff comes in at half his health. | gods |
| Hook Bearings | uncommon | While a Bailiff stands, every trick adds 3 more. | gods |


### 3.7 The run

- **The first pick is one of three random parts,** before the first fight.
- **Gold varies, as in Slay the Spire:** 10 to 20 for a fight, 25 to 35 for a hard fight, 95 to 105 for a boss. She
  starts with 99.
- **A shop sells 7 cards, 3 parts and one removal.** Commons cost 50, uncommons 75, rares 150. Parts cost 150, 200 and
  260. Removal opens her deck on a click and can be backed out of; it costs 75, then 25 more each time.
- **A fight shows 3 cards:** common 60, uncommon 33, rare 7. A hard fight shows 45, 40, 15 and one part of two. A boss
  shows three rares and one part of three. A stash is one part of two.
- **A Rest** heals 30% of her most health or fixes a card. The gods' offer stands beside both, and so does giving a
  blessing back.
- **The gods offer at every Rest:** two blessings she does not hold. She may take two an act.

The simulation plays all of this on one fixed road of twelve stops an act. It does not play the shop-only cards, a
sale, a rare's rising chance, or a map with a choice of roads.

### 3.8 The rest of the pool, written

The attack counted 74 cards and 26 parts written against 142 and 40 promised, and a run that is shown about 33 parts.
These are the others: 75 cards and 22 parts, so the pool is 151 cards and 48 parts. None of them was played in the
simulation. Each is written to the lines the played ones follow: few words, one thing a card, the synergy left
unsaid. A builder may cut any of them; the counts in 3.1 are what a kind needs so that a deck of it is drafted from a
choice and not from a list.

"Spin 2" on a card is two spin symbols on the bar. "Not a trick" cards add nothing to the line.

**Spin** (Mince's kind): 11 more

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Half Cab | common | 1 | +5. Spin 1. Spin 2 if the line has ridden. | +9 |
| No Comply 180 | common | 1 | +11. Spin 1. | +15 |
| Slash | common | 1 | +6. Spin 1. 5 more at a spin spot. | Spin 2 |
| Powerturn | common | 1 | +4. Spin 1. Draw 1 if the line has ridden. | Draw 1 always |
| Rewind | common | 1 | +4. Spin 1. Your next spin trick this turn costs 1 less. | +8 |
| Bloodrush | uncommon | 1 | +5. Spin 1. Lose 2 health: Spin 3. | Lose 1 health |
| Overrotate | uncommon | 1 | +4. Spin 2. They close in for 2 more this turn. | Spin 3 |
| Centrifuge | uncommon | 2 | +4. Spin 1. Every spin trick you play after it this turn is 1 more spin. | costs 1 |
| Follow Through | uncommon | 0 | Not a trick. Your spins do not decay this turn. Draw 1. | Draw 2 |
| 900 | rare | 3 | +10. Spin 5. | costs 2 |
| Perpetual | rare | 1 | Not a trick. This fight, your spins do not decay. Once a fight. | costs 0 |

**Flip** (Encore's kind): 8 more

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Fakie Flip | common | 0 | +5. Flip 1. 2 Block. | 6 Block |
| Nollie Flip | common | 1 | +9. Flip 1. Draw 1 if the line has ridden. | Flip 2 |
| Varial Heel | common | 1 | +8. Flip 1. Your next trick this turn adds 4 more. | adds 8 more |
| Inward Heel | common | 1 | +6. Flip 1. This flip saves 2 symbols. | Flip 2 |
| Dolphin Flip | common | 1 | +12. Flip 1. 5 more at a flip spot. | Flip 2 |
| Do It Again | uncommon | 1 | Not a trick. Take a flip trick back from your discard pile. | costs 0 |
| Rewind Flip | uncommon | 1 | +6. Flip 1. Put back 1 symbol the bar lost last turn. | Put back 2 |
| Nightmare Flip | rare | 2 | +10. Flip 2. This fight, each flip saves 1 more symbol. Once a fight. | costs 1 |

**Grind** (Mulch's kind): 10 more

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Tailslide | common | 1 | +4. Grind 1. 5 Block. 4 more Block at a grind spot. | Grind 2 |
| 5-0 | common | 0 | +1. Grind 1. 2 Block. 4 more Block if the line has ridden. | 6 Block |
| Noseslide | common | 1 | +5. Grind 1. 4 Block. Draw 1 if you hold 10 Block. | 8 Block |
| Slappy | common | 1 | +9. Grind 1. 3 Block. | +13 |
| Salad Grind | common | 1 | +3. Grind 1. 2 Block for each kind on the bar. | 3 Block |
| Overcrook | common | 1 | +4. Grind 1. 6 Block. This Block stays next turn. | 10 Block |
| Willy Grind | uncommon | 1 | +4. Grind 1. Heal 1 for each hit your Block stops whole this turn. | Grind 2 |
| Grindstone | uncommon | 1 | Not a trick. 2 Block for each grind on the bar. Draw 1. | 3 Block |
| Stall | uncommon | 1 | +2. Grind 1. They close in for half this turn. | Grind 2 |
| Rot Rail | rare | 2 | +6. Grind 2. This fight, every grind trick gives 3 more Block. Once a fight. | costs 1 |

**Hands** (Sleight's kind): 8 more

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Indy | common | 1 | +10. Hands 1. 4 more at a hands spot. | Hands 2 |
| Crail | common | 0 | +3. Hands 1. 2 Block. | 6 Block |
| Seatbelt | common | 1 | +6. Hands 1. Draw 1 if you hold 3 Grip. | Hands 2 |
| Roast Beef | common | 1 | +7. Hands 1. 3 more for each turn the line has ridden. | 5 more |
| Double Grab | uncommon | 1 | +6. Hands 1. 1 Grip for each kind on the bar. | Hands 2 |
| Hold Tight | uncommon | 1 | Not a trick. 4 Block. Riding this turn spends no Grip. | 8 Block |
| Let Go | uncommon | 0 | Not a trick. Spend all your Grip. 5 to the line for each. | 7 for each |
| Judo Air | rare | 2 | +8. Hands 2. This fight, each Grip takes 1 off the closing-in hit. Once a fight. | costs 1 |

**Bridges**: 11 more

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Kickflip Indy | common | 1 | +3. Flip 1. Hands 1. | +7 |
| 360 Flip | common | 2 | +8. Spin 2. Flip 1. | costs 1 |
| Boneless Grab | common | 1 | +4. Hands 1. Grind 1. 2 Block. | 6 Block |
| Hand Plant 180 | common | 1 | +3. Spin 1. Hands 1. | +7 |
| Switch Stance | uncommon | 1 | Not a trick. Your next trick this turn also puts 1 symbol of the kind you hold least. | costs 0 |
| Transfer | uncommon | 1 | +4. 1 symbol of each of the spot's kinds. | +8 |
| Fingerflip | uncommon | 1 | +4. Flip 1. Hands 1. 3 Block. | 7 Block |
| Gazelle Flip | uncommon | 2 | +7. Spin 2. Flip 1. Draw 1. | costs 1 |
| The Full Send | rare | 3 | +6. Spin 2. Flip 2. Grind 2. Hands 2. | costs 2 |
| Mirror Line | rare | 1 | Not a trick. Double the symbols of the kind you hold least. | costs 0 |
| Kitchen Sink | rare | 2 | +3. 1 symbol of each kind the bar lacks. 2 Block for each kind it holds. | costs 1 |

**No kind**: 8 more

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Push | common | 0 | +4. | +8 |
| Nollie | common | 1 | +7. Draw 1 if the line has ridden. | +11 |
| Bomb the Hill | common | 2 | +20. | costs 1 |
| Hippie Jump | common | 1 | +6. 3 Block. They close in for 2 less this turn. | 7 Block |
| Crowd Pleaser | uncommon | 1 | +4. 8 more for each Ultimate on the bar. | 12 more |
| Last Try | uncommon | 1 | +8. Twice that under half health. | +12 |
| Show Them | uncommon | 1 | +5. 10 more while a Bailiff stands. | 15 more |
| Signature Move | rare | 2 | +6. 6 more for each time you have landed it this run. | costs 1 |

**Not tricks**: 11 more

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Catch Breath | common | 1 | 8 Block. Draw 1. | 12 Block |
| Wax the Ledge | common | 0 | Your next trick this turn costs 1 less. | Draw 1 |
| Bail Safe | common | 1 | 6 Block. 1 Grip. | 2 Grip |
| Eyes Up | common | 0 | Look at your top 3 cards. Take 1. | Take 2 |
| Tighten Trucks | common | 1 | 5 Block. The kind you hold most does not decay this turn. | 9 Block |
| Film It | uncommon | 1 | Keep 2 cards in your hand when the turn ends. | Keep 3 |
| Deep Breath | uncommon | 0 | Draw 2. They close in for 2 more this turn. | Draw 3 |
| Walk It Off | uncommon | 1 | Heal 4. Once a fight. | Heal 7 |
| Pad Up | uncommon | 2 | 16 Block. 2 Grip. | costs 1 |
| Run It Back | rare | 1 | Shuffle your discard pile into your draw pile. Draw 3. | costs 0 |
| Commit | rare | 0 | Gain 2 energy. You ride on this turn. | Draw 1 |

**Sold only in shops**: 8

| Card | Rarity | Cost | On the card | Its fix |
|---|---|---|---|---|
| Pro Model | shop | 1 | +5. 1 symbol of a kind you choose. | 2 symbols |
| Bootleg Tape | shop | 0 | Not a trick. Draw 3. Once a fight. | Draw 4 |
| Sponsor | shop | 0 | Not a trick. If this line fells a foe, 12 gold. Once a fight. | 18 gold |
| Stand-In | shop | 2 | Not a trick. 2 symbols of the kind you hold most. | costs 1 |
| Smoke Bomb | shop | 1 | Not a trick. The Bailiffs do not hit this turn. Once a fight. | costs 0 |
| Blood Money | shop | 0 | Not a trick. Lose 4 health. Gain 2 energy. | Lose 2 health |
| Old Flame | shop | 1 | +6. 4 more for each blessing asleep. | 6 more |
| Pocket Rail | shop | 1 | Not a trick. This fight, the spot also pays the kind you hold most. | costs 0 |

Three of these read the gods and are worth nothing to a player who stays away from them (Show Them, Smoke Bomb, Old
Flame). No card of more than two kinds is below rare, so no common or uncommon is a Hat Trick by itself.

**Parts**: 22 more

| Part | Rarity | Says | For |
|---|---|---|---|
| Saw-Tooth Wheels | common | Every spin trick adds 2 more. | spin |
| Gyro Bearings | uncommon | The first spin decay would take each turn stays. | spin |
| Butcher's Hook | uncommon | When a landing fells a foe, your next line starts with 1 spin. | spin |
| Red Wheels | rare | A line with a 720 in it lands for a fifth more. | spin |
| Springboard | common | Every flip trick adds 2 more. | flip |
| Stage Lights | uncommon | Land a line with four flips: draw 1 more next turn. | flip |
| Spare Deck | uncommon | The first symbol decay takes each fight comes back. | flip |
| Standing Ovation | rare | For each Ultimate on the bar when you land, 1 more energy next turn. | flip |
| Lead Rails | common | Start each fight with 6 Block. | grind |
| Compost Wheels | uncommon | When your Block falls away, heal 1 for every 5 of it. | grind |
| Iron Lungs | rare | You keep half your Block between turns. | grind |
| Rosin | common | Every hands trick adds 2 more. | hands |
| The Glove | uncommon | The first Grip you spend each fight is not spent. | hands |
| Knuckle Ink | rare | Each Grip you hold when you land adds 3 to the line. | hands |
| Lucky Bolt | common | Every fight pays 5 more gold. | any |
| Riser Pads | uncommon | Every card that costs 2 adds 4 more. | any |
| Pawn Ticket | uncommon | The first thing you buy at each shop is half price. | any |
| Shock Pads | uncommon | They close in for 2 less. | ride |
| Night Wheels | rare | A line that has ridden twice lands for a quarter more. | ride |
| Painter's Tape | uncommon | Your first bridge each turn costs 1 less. | mix |
| Chapel Bell | rare | Land a line with all four kinds: draw 1 more next turn. | mix |
| Wheels's Spare | uncommon | Hand a blessing back and the gods keep half as much. | gods |

---

## 4. Act 4: Mint Condition

The names here are the game's own. The collector is Lord Alabaster. The cursed skater is Velvet, the gods' seller. The
bible writes Velvet as "he"; the owner's design says "she", so this page says she. It is one pronoun to change in the
bible and nothing else. The armoured knights are the Unbending. The thing inside Velvet is new and is named below.

### Where it is

Lord Alabaster lifts skating grounds out of the world to keep them untouched. Behind the Deep End he keeps one that was
never skated at all, still in its wrapping: **Mint Condition**. It has every kind of spot in it. Every run that beats
him gets there. The map shows two stops: a Rest, then the park.

### The Rest

It is a Rest like any other: heal or fix a card. All four gods are here, and they show two blessings. These are the
last two of the eight.

- If she holds six, all awake, and takes both, the gods say one line, in their lower case: *"eight. nobody has ever
  cleared eight."* That is the only hint the game gives.
- Their Bailiffs are in her next fight, as always. Her next fight is the park.

### The park

Mint Condition pays every spot bonus at once, and one more of its own.

| Symbol | What it pays here |
|---|---|
| Spin | each spin is worth a third, and two thirds past the 720 |
| Grind | 3 Block for every grind symbol |
| Flip | each flip you lose saves one more symbol |
| Hands | each Grip takes 1 off the closing-in hit |
| **The Ultimate bonus** | the second trick of a kind you play in a turn puts one more symbol of that kind |

### The fight

**First, Velvet.**

- Velvet has 60 health. Her wheels never touch the park. She hits for 6, then 4 twice, then 8 and rising.
- **She skates between Scuff and everyone else. Every landing reaches Velvet first.** There is no landing on a Bailiff
  round her.
- A Bailiff stands behind her for every debt still owed, the two new ones among them. Holding eight, each has
  180 health and hits for 55, then 110, then 220.
- Any real line puts Velvet down, and what is left goes on into the Bailiffs. So there is one landing, and whatever is
  going to be cleared has to be in it.
- A landing never takes Velvet below 1. At 1 health she stops, hanging a finger's width over the coping.

**Then, at 1 health, the game looks at one thing:** does she hold eight blessings, all of them awake?

- **No.** There is one button: **Hit her.** The gods come to collect what Velvet is owed for, all at once. Everything
  anyone was ever let off climbs out of her: **the Arrears**. It is the run's last boss and a full fight:
  9,000 health in the simulation's numbers, hits that grow, three hits in a turn, a wall of Block. A deck that
  played safe for three acts does not have the damage for it (section 2.6). Beating it is the game's ordinary ending.
- **Yes.** There are two buttons: **Hit her**, and **Give her a hand**.

**What "yes" takes.** She walked in owing two, so both had to be cleared by that one landing, with both Bailiffs
standing. Two Emperor's Own Grooves in one line: eight of each kind, 32 symbols on the bar. That is **the 8x4**.

So the fight for the secret ending is this:

1. Turn one. Do not land. Build the bar. The Bailiffs hit for 55 each.
2. Ride on. They close in for 2, less 1 for each Grip. Three symbols are due and flips go in their place, one flip
   for two. Grip is spent. Every grind symbol she plays is 3 Block.
3. Turn two or three. The Bailiffs hit for 110 each, then 220 each. The bar reads "Land 9 more to clear
   both debts."
4. Land it. Both Bailiffs go, both blessings wake, Velvet is at 1, and the second button is there.

If her health runs short she can land early. That clears what the bar can pay for, Velvet goes to 1, and it is the
Arrears after all.

### What the screen says, and when

| When | What she sees |
|---|---|
| The Rest | The two blessings, each with its Bailiff: "The Bailiff: 180 health, hits 55. He is in the park." With six awake and both taken: *"eight. nobody has ever cleared eight."* |
| The fight opens | Velvet 60, in front. Two Bailiffs behind her, each showing his next hit and his cut. Under the bar: "2 debts. The Emperor's Own Groove: 4 spin, 4 flip, 4 grind, 4 hands." |
| Every turn, on Ride on | "Ride on: you take 31, spend 1 Grip. They close in for 4. You lose 2 flips." The numbers are what will happen. |
| The bar holds one Groove | "Land 16 more to clear both debts", then the number by kind as it falls. |
| Any landing, on the Land button | "Lands for 2,340. Clears 1 debt. Velvet stands at 1." or "Clears both debts." |
| Velvet at 1, a debt still owed or fewer than eight held | One button: Hit her. |
| Velvet at 1, eight held and all awake | Two buttons. Velvet: *"Can you give me a hand?"* (her line from the bible's ending.) |

The game never prints the words "secret ending" or says in advance what the second button needs. The eight sockets on
the gods' screen (section 1) are the one count she can see filling.

### Give her a hand

- The gods' own line comes back for the last time, and this time it is said about them: *"yeah, consequences are for
  other people."* Scuff has out-skated all four at once. They have nothing left to send.
- Scuff tells Velvet the thing nobody told her. Everyone else the gods sold to got Wheels's price or worse. She asked
  never to fall and got never landing. That was the cheapest thing they ever sold, and she has spent years treating it
  as a curse. She should use it.
- They kiss.
- The last picture: Velvet in a fleet officer's coat, at the controls of a drop ship that does not land. Its doors are
  open over a battlefield, and the Unbending are stepping out of it in rows.

### What it is in numbers

Section 2.7 has the measures, with a placed player who holds out for the feat.

---

## 5. Where this departs from his words, and which reading was taken

### 5.1 Numbers and rules that moved

Each row says whether the number was read at the final rules or only while tuning (dev seeds, about ten points either
way). The attack found three rows of the second design's table resting on tuning passes that no longer held; those
three were measured again and two of them were taken back (section 8).

| | His | Here | The measurement |
|---|---|---|---|
| The 720 | "an immediate extra two times" | **kept: ×4 at four spins.** The second design had ×3. | Taken back. At the second design's final rules his ×4 gave spin 35, grind 46, hands 29, flip 9 of 100 taking none, against 31, 25, 20, 3 at ×3 (the attack's arms, run again here: section 8.6). Every deck carries spins, so his number lifts every deck. |
| Past the 720 | +0.5 a spin | kept | |
| Grip | "lets you take damage without wiping out" | **kept as he said it.** The second design also halved every hit of a turn a Grip held her through; that is gone, and the foes' hits were set lower to make room (5.4). | Taken back. The attack was right that the halving, not the wipe-out, was what Grip did. With the halving gone and the old hits a spin deck won 5 of 100 (tuning), so the hits were re-set, not the rule kept. |
| An Ultimate for every kind | "4 of any trick is an Ultimate" (5.53); "720 as an example of a god trick" (5.54); his second message gives a jump at four to spin only | **as his second message has it:** four of a kind is an Ultimate, it is what clears an Act 1 debt, and only spin's changes what the kind does | An Ultimate effect for grind (Block stays), hands (hits halved while she rides, or riding costs no Grip) and flip (an energy, or no decay, or two saves a flip) was built and measured in tuning. With the halving and the kept Block, the decks of one kind were level and the even mix was 15 to 20 points over them; with none, it was under. Four symbols is a splash, so an effect at four pays breadth. Dropped (8.3). |
| A flip and decay | "Every flip landed prevents one decay" | **a flip is lost in place of the symbol it saves.** The second design kept the flip. | The attack: "the Groove asks four flips and four flips save every kind, so the line he called the hard one to hold is the one decay cannot touch". Section 8.7. |
| Closing in | 2, 4, 8, 16 | kept, as one hit a turn (reading 5.2) | |
| What clears a debt | a feat | **the god's feat, landed while that debt's Bailiff stands** | The standing rule is the second design's and held against the attack's stall player. That the feat is led by the god's kind is new: section 8.1. |
| A blessing while its debt is owed | not said | **asleep until the debt is cleared** | The second design woke it for a fight or two before the Bailiff came, and Regrowth and Cracked Deck read it asleep (the attack, 9.3 and 9.4). Now nothing reads a blessing that is not paid for. |
| The Bailiff | "kind of weak but they scale very quickly" | 30 / 60 / 120 / 180 health and a first hit of 4 / 6 / 8 / 16 by act; the hit doubles each turn; the first hit is 35% harder for each blessing she already holds; he is in the next fight | The second design's "half again bigger each visit" and "three quarters bigger for each other debt" are gone: the attack counted four numbers multiplied into one hit, and the second of them is what killed a quarter of the runs that took two at the first Rest (section 8.2). |
| The Bailiff's cut | "it needs to be a bit more sinister" (first message) | **every fight he leaves unpaid he takes 4 of her most health, for good** | New. It is what makes a blessing she cannot clear cost something each fight, in place of a Bailiff who grows. Section 8.1 and 8.5. |
| Giving a blessing back | not in his design | at a Rest, free; what he took he keeps | The second design charged the Rest for it and the attack measured that it saved no runs. Now the cut is the price and the Rest is the place to stop paying it. |
| Hands spot | "every grip reduces the additional damage" | each Grip takes **1** off the closing-in hit | His words give no number. A guess; not measured apart. |
| The Ultimate bonus | "an Ultimate Skatepark bonus" | the last park only | Section 2.7 measures the last park with and without it. |
| Velvet | "such low HP" | 60 health, and she stands in front | Any Act 4 line does more. Not tuned. |
| The true last boss | "a normal boss fight" | 9,000 health in the simulation's scale, and a hit that grows each time round | Set with the foes' scale (5.4). |
| "The Dark God's Wheels" | a part he found strong | no part of that name is in the built game (its twelve are in `content/parts.ts`). The name is on a rare that does what he praised in the same breath: **every line lands for a tenth more for each blessing awake** | The second design gave the name to a part the attack measured at nothing. Section 8.8 has this one's reading. |
| The part that pays for every blessing | strong | Cracked Deck: every trick adds 1 more for each blessing awake | Section 8.8. |

### 5.2 Where his words read two ways

| His words | The reading taken | What the other reading would change |
|---|---|---|
| "Every trick that you land gives you a +0.25 multiplier or every trick that you have" | every **spin symbol** on the bar adds a quarter | If every symbol of any kind added a quarter, spin would not be the damage kind and an even mix would out-damage everything. |
| "an immediate extra 2x and then after that it is +0.5" | the multiplier at four spins is a set number (×4), then +0.5 a spin | Read as ×2 on top of everything after it too, a 1080 would be ×6 and more. |
| "the additional damage that enemies do ... 2, then 4, then 8, then 16" | **one** more hit a turn, of that size | If every foe's every hit grew by it, three Troopers would close in three times as hard as one Unbending, and a lone slow foe would be the place to stall. |
| "Every flip landed prevents one decay" | each flip prevents one decay **once**: it is lost in place of the symbol | The second design read it as a flip that saves every turn and is never lost. Then four flips hold any bar for ever (section 8.7). |
| "you lose a grip" | the bar loses a hands symbol; Grip, the number beside it, is not decayed | If Grip decayed too, hands decks would have nothing to read and no ride. |
| "you lose one flip, you lose a grip, you lose a spin, and you lose a grind" | spin, grind and hands each lose one; flips are lost only in their place | If a flip were also lost each turn by itself, a bar of four kinds would lose four flips a turn and the Groove could not be held at all. |
| "four-of-a-kind or a Hat trick" | either clears an Act 1 debt; the four of a kind is an Ultimate of the god's kind, and the Hat Trick has the god's kind in it | With any kind allowed, Act 1's feat was cleared 1.0 times in 1.0 by every deck (the attack, section 1). |
| "4 of a kind, plus one each of the others" | counted in symbols on the bar when the line lands: a 540 is three spin symbols | If a card were one symbol whatever it prints, every feat would take twice the cards. |
| "a double ... will clear two debt ... a triple" | the symbols of each feat are counted apart: two Hat Tricks are six symbols, two Grooves are 32 | |
| A debt taken in one act and carried to the next | it asks the feat of the act she is in | If it kept its own act's feat, an Act 1 blessing taken late would be cheap for the whole run. |
| "You normally can get to Act 4" | every run that beats Lord Alabaster plays Act 4. The true last boss is the ordinary ending. The redemption is the secret one. | If Act 4 opened only for a run holding blessings, a player who takes none would never see Velvet's fight or the true boss. |
| "if you have all eight ... free and clear (and that requires that you have them when she has 1 HP), you have to hit the Emperor's own twice. You have to hit the 8x4." | **one** 8x4: the line that puts Velvet to 1 health is the line that clears the last two debts. She stands in front, so no landing clears one debt and leaves her up. | Read as a second 8x4 after she stands at 1 health, with fresh Bailiffs: section 2.7 measures it. |
| "an Ultimate Skatepark bonus" | "Ultimate" keeps one meaning, four of a kind. The last park's own bonus is called the Ultimate bonus because it is what builds them: a second trick of a kind puts one more symbol. | |
| "she" | Velvet is written "she" here. The bible has "he". | One pronoun. |

### 5.3 Names

His names for things in this game are kept as he gave them: the Emperor's Own Groove, Hat Trick, 4x4, Hands, Grip,
Ultimate. The game takes no name from the setting he speaks in. Its own:

| His term | In the game | At a glance |
|---|---|---|
| the god of slaughter, spin's | **Mince** | An apron with nobody in it and a ring of cleavers turning where the head would be. Raw red. Its symbol is spin's circled arrow, drawn as a saw blade. |
| the god of rot who endures, grind's | **Mulch** | A patient heap of leaf-rot and rust with a rail through it. Sick green. Its symbol is grind's rail, grown over. |
| the god of excess, flip's | **Encore** | A face that is all mouth and footlights, always mid-cheer. Hot pink. Its symbol is flip's half-pipe, drawn as a grin. |
| the god of schemes, hands' | **Sleight** | Too many hands and no face, each hand holding a card she has not seen. Cold blue. Its symbol is the open hand. |
| the collector | Lord Alabaster (as built) | |
| the park he hides | **Mint Condition** | Never skated, still wrapped. |
| the thing inside Velvet | **the Arrears** | Every debt anyone was ever let off. The bible's own line: "we let you off, so we took it out of him." |
| the armoured knights | the Unbending (as built) | |

What the gods say, in their lower case. Three lines, and no more than these are needed:

| When | The line |
|---|---|
| She takes a blessing | *"it's yours. it just isn't on yet."* |
| The Bailiff takes his cut | *"we let you off. so we took it out of you."* |
| She clears a debt | *"fine. keep it."* |

### 5.4 The foes' scale, as a proposal

The second design called its scale "a setting of the reading, not a proposal", and the attack is right that his words
ask for one: "I want it to scale harder, with basically more powerful enemies at the end."

- **Health doubles by act:** 100%, 220% and 440% of the built game's foes in Acts 1 to 3.
- **Hits rise by about a fifth an act:** 70%, 85%, 100%. They are lower than the second
  design's because nothing halves them now.
- **Bosses are bigger again:** 130%, 160% and 200% on top.
- **The true last boss has 9,000 health,** about eight times Lord Alabaster's. Its big hit grows every time it
  comes round, so Block alone does not outlast it: the fight is a race, and the damage a deck built is what wins it.
- **What the levels are set to:** a deck of one kind and a splash that takes no blessing, on the greedy road, wins about
  half its runs on Hard, and the same deck on the safe road loses nearly all of them (section 2.6). The second design
  set them so that taking nothing won three in ten, which made a blessing the entry fee (section 8.1).
- These are per cent of the built game's numbers inside this simulation. The built engine's reference player is
  stronger, so the levels are set again there, to the same two targets.

### 5.5 The foes and cards that opened a debt

"No card opens a debt" stands. What the three things that did so do now (none is in the simulation):

| Was | Now |
|---|---|
| The Owing: Pass It On pushed a debt onto her | **Pass It On: a Bailiff walks in for this fight.** He holds no blessing, asks no feat and takes no cut. He hits, doubling, until he or the Owing falls. It is where a player who never takes a blessing meets a Bailiff. |
| The Oathless: Sign Here, a card put in her deck (draw 2, owe a debt) | **Sign Here: Draw 2. A Bailiff walks in for this fight. Once a fight.** The same Bailiff with nothing to collect. |
| Borrowed Air (spin 2, owe a debt) | Cut. Caballerial is the two-spin uncommon. |

---

## 6. What I am least sure of, and what stayed open

Worst first.

1. **A deck of every kind is still the best deck or level with it.** He holds that the strongest deck focuses one
   line and splashes a little. With no blessing the even mix wins 66% against 63%,
   59% and 56% for grind, spin and hands: level with the best of them. With the gods the
   highest line in the table is the even mix on the plain rule, 88%; the Groove deck's best is
   84%, and the decks of one kind that play the feat out win 81% (spin),
   80% (grind) and 75% (hands). The attack found the gap at 11 to 15 points. It is about
   half that now and inside the noise of two arms, but it has not turned round. The cause is in his spine: the
   price he put on breadth is decay, decay is charged only while a line rides, and a ride is one or two turns. Each kind's first few symbols are worth the most (the first Grip is the fare, four spins
   are a 720, three flips cover a bar), so a little of everything beats a lot of one. I tried to pay depth with an
   Ultimate for every kind and measured that it paid breadth more (8.3). What I did not try: fights long enough that
   decay is the main cost (a different set of foes), or a spot bonus worth choosing a deck for.
2. **Flip is the weakest lead kind:** 36% with no blessing against 59% to 63%.
   It was the second design's fourth "least sure" and it is still here after its cards were given the biggest numbers
   and more draw. A flip keeps a bar, and that pays whoever has something on the bar worth keeping, which is a deck
   with other kinds in it. The flip deck is also the one deck the gods carry (+33 (+24 to +42) points for
   the player who plays it out, +24 (+15 to +33) for the plain rule), because it splashes every kind and
   can pay every god in Act 1. It may be that flip is not a lead kind at all in his design ("kind of the meta one") and
   that its deck is the deck of every kind. I left it as a lead and it is short.
3. **Blessings chosen well are still worth a great deal:** +22 (+13 to +31) points for a spin deck that
   plays the feat out, +17 (+8 to +26) for grind, +19 (+11 to +27) for hands. "Usually a
   trap" is true of the blessings a deck is shown (a spin deck that takes whatever is shown clears
   1.7 of 4.4) and of the careless player (the plain rule
   -0 (-10 to +9) for spin, -8 (-18 to +1) for hands). It is not true of a god's blessing
   offered to that god's deck in Acts 1 and 2: that one is a good deal and a player who counts will take it every
   time. If he wants even those to bite, the levers are the cut (it is 4) and Act 1's Hat Trick, which lets a
   deck pay a god it only splashes.
4. **The plain rule still works for a deck of every kind** (+26 (+17 to +34) points for the Groove
   deck, +22 (+14 to +30) for the even mix). That deck can pay every god, so "take one whenever I owe
   nothing" is right for it. The judgement moved to the draft: it is the deck that is the decision, not the offer. He
   may read that as the road he asked for or as the solved rule again.
5. **The secret ending's rate.** The Groove deck's players redeem Velvet in 7 of 200 (the plain
   rule), 1 of 200 (plays it out) and 2 of 200 (eager) runs. The placed Groove kit
   lands the 8x4 in 74% of tries. He said "very difficult". The Act 4 Bailiff's first hit was
   set at 16 (holding eight: 55, 110, 220) so that the kit a perfect run holds fails about
   one time in four; at 8 it failed one in twenty-five (tuning). Whether a person who drafts for it reaches it more
   or less often than these players is not something this simulation can say.
6. **A Rest is followed by a hard fight or a boss on this road,** and the Bailiff is in the next fight, so his first
   visit is always the worst fight on offer. On a map with a choice of roads she could route a blessing's first fight
   to a soft one. That is a decision I would like the game to have and the simulation does not play it.
7. **The Bailiff's cut is new and is mine.** It is the thing that makes a careless blessing cost, and it is health she
   never gets back. One blind blessing in Act 3 comes to -5 (-12 to +2) points of runs won and takes
   11.4 of her most health. A person may find a cut of most health harsher than a number says.
8. **The simulation is its own engine.** It has the bar, decay, Grip, closing-in, feats and Bailiffs, and it has plain
   foes: none of the built game's polish, rope, grab, whistle or sand. One fixed road. A drafter that follows a plan
   and never changes it. Every figure is a comparison inside this simulation; no level here is the game's level.
9. **The blessings and the parts are not level, and one table cannot level them.** (g) and (k) are 100 seeds a cell.
   Section 8.8 names the ones that stand out. Each wants reading again in the built engine.
10. **Spin's multiplier is most of every deck's damage.** It is his rule and I kept it. A player may still read the
    game as "all about the spins" from the numbers on the screen.
11. **Not simulated at all:** the other 75 cards and 22 parts, shop-only cards, the two foes that call a Bailiff, a
    map with a choice of roads, the foes' special moves against a bar, the Ultimate bonus on any park but the last,
    the eight sockets and every other screen.

---

## 7. Built on the earlier designs: kept, changed, dropped

Kept from the first design (`v1/`):

- Every kind has spin's depth: cards that put one, two and three symbols of a kind, and a rare that pays the kind off.
  The 540 is one of four such rares.
- A blessing is never taken back by a Bailiff. (She may give one back herself.)
- The Bailiff's first visit is a named fight, shown on the offer and on the map. It is now always the next one.
- No card opens a debt. Ask Them costs next turn's energy.
- A fix changes what a card does: one more symbol, a cost of 1, a card more.
- The run around it: one of three parts first, gold in a range, a shop of seven cards and three parts, removal that
  can be backed out of.
- Every hit, the closing-in and a wipe-out are on the screen before she chooses. The preview is the fight.
- A debt paid in her health. The first design let her pay a debt with 35 of it; the second dropped that; here it is
  the Bailiff's cut, a little each fight he leaves unpaid.

Kept from the second design (`v2/`), which held against the attack:

- The four identities, decay, Hands and Grip, the closing-in hit of 2, 4, 8, 16, the three feats and their names,
  doubles and triples, eight blessings at two an act, the spot bonuses, Act 4 and its ending. These are his.
- A feat clears a debt only while that debt's Bailiff stands. The attack's stall player found no fight in which
  waiting beside a Bailiff pays.
- The Bailiff is weak and his hit doubles every turn.
- Riding is needed: a player who lands every turn loses.
- No single card carries a run.
- The four gods' names, faces and symbols, Mint Condition, the Arrears.

Changed by the attack (section 8 has each with its measure):

- A blessing is asleep until paid for, and the Bailiff is in the next fight.
- A debt is its god's: the feat is led by that god's kind.
- The Bailiff takes a cut each fight he leaves unpaid. He no longer grows by the visit or by her other debts; his hit
  grows with the blessings she holds.
- A flip is lost in place of the symbol it saves.
- Grip is only what he said it is. Nothing halves a hit.
- The 720 is ×4, his number.
- Velvet stands in front at the last park, and the placed player holds out.
- Again, Wrist Guards, Brass Kicktail, The Dark Gods' Wheels, Candle Wax, Cracked Deck, Regrowth.
- The foes' scale is a proposal, set where taking nothing is a fair game.
- The words: trick, symbol, Ultimate, total, asleep and awake each mean one thing.
- The pool is written out: 150 cards and 48 parts.

Dropped:

- From the first design: the ladder that paid each step more than the last, the Switch bonus, flips adding to every
  trick, grinds multiplying a ridden line, "each kind's god trick pays the gods once a run".
- From the second design: Grip's halving (and the Ultimate effects tried in its place), "the fight after next", a blessing awake before its Bailiff comes, the
  Bailiff who grows by the visit and by other debts, the hand-back that cost a Rest, the flip that saves and stays,
  the old part under the name The Dark Gods' Wheels.

---

## 8. What the attack changed

The attack is `../break-session/ATTACK.md`, eleven findings on the second design. Each was run again before anything
was changed: `repro/sim/gs2.py` is the attack's own simulation (the second design's rules and the attack's players,
unchanged), and `repro/repro.out` holds seventeen of its arms run again here. Every one gave the attack's number to
the run. So where this section says "held", the finding was reproduced, and the numbers in the "then" columns are the
attack's own, seen again.

In short:

| | The finding | Held? | What changed at the root |
|---|---|---|---|
| 1 | A blessing is not a trap: one rule solves it, and taking none is set to lose | held | a debt is its god's; a blessing is asleep until paid; the Bailiff is in the next fight and takes a cut; the foes are set where taking none is a fair game |
| 2 | The second blessing at one Rest ends runs by itself | held | the Bailiff is no longer bigger for each other debt |
| 3 | The best deck is all four kinds | held | a debt is its god's; a flip is lost when it saves; the payoff cards were lifted. Not closed: section 6 |
| 4 | The last park: the placed player gives up; two Grooves in a row redeem her; Again gates it | held | Velvet stands in front; the placed player holds out; Again is one trick, once a turn |
| 5 | One blind blessing: runs won hides its price; the hand-back does nothing; before the last boss it is free | held | read on "beat Act 3" too; the cut is the price; a blessing asleep gives nothing before the boss |
| 6 | Spin is the damage of every deck; the kinds are not level; his ×4 was dropped on a reading that no longer held | held | his ×4 is back; spin cards hit harder; flip cards carry the biggest numbers. Spin's share of damage is his rule and stays; flip is still the weakest lead |
| 7 | Riding: the closing-in never doubles, decay takes a quarter, the wipe-out is dead | held | a flip is lost when it saves; Grip is the fare and nothing halves a hit. The wipe-out stays a thing nobody presses, by his own words |
| 8 | Blessings and parts are not level; a god's blessing is not its deck's | held | the god decides who can pay; Wrist Guards, Brass Kicktail, The Dark Gods' Wheels rewritten |
| 9 | Measures that do not measure what they say; rules the files disagree on | held | rules.json is written from the simulation; three players of the offer; the measures named for what they read |
| 10 | His words that were dropped | held | hover lines and the wiki; the cut; a proposed scale; the foes that opened debts; the pool written out |
| 11 | Words and counts | held | trick, symbol, Ultimate, total, asleep and awake; one name for four of a kind; one number for a Bailiff's hit |

### 8.1 A blessing is not a trap; it is the run, and one rule solves it

**Ran again.** One debt at a time in Acts 1 and 2 with a spin deck: 138 of 200, against 57 taking none. The all-kinds
deck taking one at every Rest: 168 of 200, and 126 on the safe road. The attack's reading stands: the whole decision
was "owe one at a time", the first two acts handed the blessing over, and the foes were set so that taking none lost.

**Why it was so.** Three things, each a rule:

- *Any deck could clear any god.* Act 1's feat was four of any kind or any three kinds, so it was cleared 1.0 times in
  1.0, and which blessing she took did not matter.
- *A debt she could not clear cost little.* A weak Bailiff, knocked out each fight, and a Rest to hand the blessing
  back.
- *Taking none was set to lose.* The scale was chosen so that it won three runs in ten.

**The changes.**

- **A debt is its god's, and the feat is led by that god's kind** (section 1). He gave the pairing himself in his
  third message: each kind of trick is one god's. And his first message had the thought: "force them to do a clear
  condition that they haven't done ... each of 4 grabs, 4 flips, 4 spins, and 4 grinds". A spin deck clears Mince's
  debts with its own kind in Acts 1 and 2. Another god's it clears only by a Hat Trick in Act 1, and then only if
  it holds that god's kind. Of the two blessings shown at a Rest, a deck of one kind can usually pay for neither.
  That is "usually a trap", as a rule and not as a tuning.
- **A blessing is asleep until it is paid for, and the Bailiff is in the next fight.** Nothing is lent. There is no
  fight or two of free power before he comes, and "your next fight, or the one after" is gone.
- **He takes his cut.** Every fight he leaves unpaid costs 4 of her most health, for good. So a blessing she
  cannot clear costs something in every fight until the Rest where she gives it back, and "take one whenever I owe
  nothing" pays for each miss.
- **The foes are set where taking none is a fair game** (5.4).

**Now.**

| Deck | takes none | the plain rule (the attack's) | counts her deck | plays it out |
|---|---|---|---|---|
| spin and a splash | 118 of 200 | 117 of 200, -0 | 157 of 200, +20 | 162 of 200, +22 |
| grind and a splash | 126 of 200 | 134 of 200, +4 | 157 of 200, +16 | 160 of 200, +17 |
| hands and a splash | 112 of 200 | 95 of 200, -8 | 142 of 200, +15 | 150 of 200, +19 |
| flip and a splash | 73 of 200 | 121 of 200, +24 | 139 of 200, +33 | 139 of 200, +33 |
| all four kinds | 109 of 200 | 160 of 200, +26 | 166 of 200, +28 | 163 of 200, +27 |
| an even mix | 132 of 200 | 176 of 200, +22 | 171 of 200, +20 | 169 of 200, +18 |

- The attack's rule is worth -0 (-10 to +9) points to a spin deck, +4 (-6 to +14) to
  grind and -8 (-18 to +1) to hands. It was worth 41 to spin.
- The decision that is left is the one the attack said was missing: whose blessing it is and whether the deck holds
  that god's feat. Counting is worth +20 (+11 to +28) points to a spin deck.
- **Where the finding still holds.** For a deck that can pay every god the plain rule still works: the all-kinds deck
  +26 (+17 to +34), the even mix +22 (+14 to +30), and the flip deck, which splashes every
  kind, +24 (+15 to +33). For those decks the judgement is in the draft, not at the offer (section 6).
- "The safe road with the rule wins" (126 of 200 for the all-kinds deck): now 105 of 200, against
  32 of 200 on the safe road taking none.

### 8.2 The second blessing at one Rest ends runs by itself

**Ran again.** Both blessings at the first Rest, then none, with a spin deck: 103 of 200 won and 47 dead in Act 1.

**Why it was so.** Each Bailiff was three quarters bigger for each other debt she owed, in health and in hit, and the
offer did not add that up for her.

**The change.** That multiplier is gone. A Bailiff's first hit grows with the blessings she holds (35% each),
and the number on the offer is the number he hits for. Two debts are two Bailiffs and two cuts, and that is all.

**Now.** Both at the first Rest, then none: spin 154 of 200 won with 10 dead in Act 1;
all four kinds 157 of 200 with 19.

It was one run in four dead in Act 1 and is one in twenty for the spin deck and one in ten for the deck of every
kind. Those who live are ahead of taking none. So it is still a gamble, a smaller one, and the offer shows both
Bailiffs' numbers before she takes it.

### 8.3 The best deck is all four kinds, not one kind and a splash

**Ran again.** With the plain rule the all-kinds deck won 168 of 200 against 138 for the best deck of one kind, and
only it could use Acts 3 and 4.

**Why it was so.** Three things. The feats paid for breadth and nothing paid for depth past spin's multiplier. Four
flips held any bar for ever, so the cost he put on breadth (one symbol of each kind a turn) was not charged. And every
god could be paid in any kind, so the deck of every kind cleared the most.

**The changes.**

- **A flip is lost in place of the symbol it saves** (8.7). A bar of four kinds now loses three flips a turn it rides.
- **The payoff cards were lifted** (3.1), and spin and hands were each given one below rare (Whiplash, White
  Knuckles). A payoff is what a deck of one kind drafts and a deck of every kind does not.
- **Nothing in the rules pays four symbols of a second kind.** An Ultimate effect for grind, hands and flip was built
  to give depth a reward, and it did the opposite: four symbols is a splash, so the deck of every kind held two or
  three such effects at once. With hits halved at four hands and Block kept at four grinds the decks of one kind were
  level and the even mix was 15 to 20 points over them; with neither, the even mix fell under spin and grind (tuning,
  100 dev seeds, `sim/out/k*.out` and `notes-session.md`). So they were dropped, and with them the second design's
  halving on any Grip, which was the same thing under another name.
- **A debt is its god's** (8.1). The deck of every kind can still pay every god, and that is its road. What it no
  longer has is the other decks' blessings for nothing.

**Now.** With no blessing: section 2.4. With them:

| Deck | counts her deck | plays it out | the plain rule |
|---|---|---|---|
| spin and a splash | 78% | 81% | 58% |
| grind and a splash | | 80% | 67% |
| hands and a splash | | 75% | 48% |
| all four kinds | 83% | 82% | 80% |
| an even mix | | 84% | 88% |

- With the gods the gap is about half what the attack found (it was 11 to 15 points): the even mix on the plain rule
  wins 88% and the Groove deck's best is 84%, against 81% for a spin deck
  that plays the feat out.
- With no blessing the even mix is level with the best deck of one kind (66% against
  63%).
- So the deck of every kind is no longer clearly the best deck, and it is not yet under the deck of one kind and a
  splash, which is what he holds it should be. Section 6 has this first.

### 8.4 The last park

**Ran again.** The attack's player who only refuses to land short: the spin kit redeemed Velvet 134 times in 200
against 61 for the second design's placed player. Allowed two Grooves one after the other: 139, and 21 of them with no
line that cleared two. The spin kit without Again: 7.

**The changes.**

- **4.1, the placed player gave up.** She holds out now (`measures.md`). Table (f) is no longer a floor.
- **4.2, two Grooves in a row.** Velvet stands in front: every landing reaches her first, so the first landing that
  is worth anything puts her at 1 and the game looks. The sentence "there is one landing, and whatever is going to be
  cleared has to be in it" is now true by where she stands. With the attack's eager player at the new park: the spin
  kit 0 of 200 redeemed, 0 of them with no line that cleared two; the
  flip kit 11 of 200 and 0. With Velvet not in front, the same player and
  the new rules: 0 of 200 and 0;
  8 of 200 and 0. So under the new Bailiff there is no
  time for two Grooves whether she stands in front or not, and this simulation cannot show the rule closing a gap. It
  is kept because it closes the gap by where she stands and not by how hard he hits.
- **4.3, Again.** It read "the first trick of a kind" and ran as once a turn, its copy counted as a second trick for
  the Ultimate bonus. It now says what it does: "Your first trick each turn puts its symbols on the bar twice." It is
  one trick. Without it: the Groove kit 150 of 200, the spin kit
  0 of 200, the flip kit 1 of 200.
- **4.4, "closed in Act 1 for anyone who took fewer than two there".** That is his count: eight is two an act. What
  was wrong is that nothing showed it. The gods' screen now shows eight sockets, two an act, and an empty one goes
  dark when its act ends.
- **4.4, "half of the last Act 3 blessings cannot be cleared before the park".** The Bailiff is in the next fight, so
  a blessing taken at the Rest before Lord Alabaster is asked for at Lord Alabaster.

**Now.** Section 2.7 has the table.

The Groove kit redeems her 74% of the time and no other kit is close; in the second design the
attack's patient player had the spin kit at 67% and the flip kit at 87%.

### 8.5 One blind blessing

**Ran again.** One blind blessing in Act 3 on a spin deck that never hands it back: 48 of 200 won against 57, but 109
beat Act 3 against 148. And at the Rest before Lord Alabaster, on a run going well: 150 against 138, free.

**The changes.** The measure reads "beat Act 3" beside runs won, and reads the blessing on a run that is going well
as the attack did. The hand-back that cost a Rest and saved nothing is gone: giving a blessing back is free, and the
price of the mistake is the cut she paid until she did. A blessing is asleep until paid, so one taken before a boss
gives nothing at the boss.

**Now.**

| Player | runs won | less the same player without it | beat Act 3, less the same without it | the cut, a run |
|---|---|---|---|---|
| spin, one blind blessing in Act 1, nothing else | 150 of 200 | +16 (+7 to +25) | +0 (-0 to +1) | 5.5 |
| spin, one blind blessing in Act 3, nothing else | 108 of 200 | -5 (-12 to +2) | -8 (-12 to -5) | 11.4 |
| the same, never given back | 99 of 200 | -10 (-17 to -2) | -10 (-14 to -5) | 16.8 |
| spin, counts her deck, and one blind in Act 1 | 158 of 200 | +0 (-7 to +8) | -0 (-4 to +3) | 12.6 |
| the same in Act 2 | 148 of 200 | -4 (-11 to +2) | -2 (-5 to +2) | 16.3 |
| the same in Act 3 | 148 of 200 | -4 (-9 to +0) | +0 (-1 to +1) | 17.4 |
| the same in Act 3, never given back | 146 of 200 | -6 (-10 to -1) | +0 (-1 to +1) | 22.7 |
| the same at the Rest before Lord Alabaster | 155 of 200 | -1 (-5 to +3) | +0 (-0 to +1) | 14.6 |

- A blind blessing in Act 3, on a run that is going well, comes to -4 (-9 to +0) points. It
  does not end it.
- **In Act 1 a blind blessing is more often a gift than a mistake** (+16 (+7 to +25) for a spin deck
  that takes nothing else). Act 1's feat can be made with a Hat Trick by any deck that splashes the god's kind. That
  is his Act 1, "at first to impress the dark gods", and it is where the gods are generous.
- At the Rest before Lord Alabaster it was worth 6 points for nothing. Now: -1 (-5 to +3). It
  gives nothing, and it costs one cut and a Bailiff beside the boss.
- Never giving it back costs a little more than giving it back (99 of 200 against 108 of 200), so
  the way out is worth taking and is not what saves the run.

### 8.6 Spin is still the damage of every deck, and the kinds are not level

**Ran again.** His ×4 at the second design's final rules, taking none: spin 35 of 100 and grind 46, against 31 and 25
at ×3. The attack was right that the table's "flip 0 to 5%, hands 2 to 6%" was a tuning pass that no longer held.

**What changed.**

- **His ×4 is back** (5.1).
- **Spin cards carry bigger numbers.** The damage kind's own cards were the smallest in the pool, so a spin deck's
  damage was its multiplier and nothing under it.
- **Flip cards carry the biggest numbers** (about a third more than they did) and four of them draw. Flip is the kind
  that adds and spin the kind that multiplies.

**What did not, and why.** Spin's multiplier is still most of every deck's damage (86% for the spin
deck, 81% for grind, 77% for hands, 74% for flip). It is the only
kind that multiplies, by his rule ("Spin is the one that helps you the most with damage"), so every deck carries some.
The multiplier has no top by his rule either (+0.5 a spin). I did not cap it.

Flip is still last (section 6).

### 8.7 Staying on the board

**Ran again.** A spin deck taking none: the longest ride in a fight was none in 47% of fights, one turn in 40%, two in
8%. Decay took 13.4 of the 54.9 symbols it could have. 0.07 wipe-outs a run.

**The changes.**

- **Decay.** The attack's sentence was "the Groove asks four flips and four flips save every kind, so the line he
  called the hard one to hold is the one decay cannot touch". A flip is now lost in place of the symbol it saves. A
  bar of four kinds loses three flips a turn, so a Groove is held by feeding it flips.
- **Grip.** The second design's Grip halved every hit, and the attack was right that this, not the wipe-out, was what
  Grip did. Grip is now only what he said: it "lets you take damage without wiping out". Nothing halves a hit, and
  the foes' hits were set lower to make room.
- **The wipe-out stays dead, and that is his own reading.** His words of the day (BRIEF 5.53): "given that you can see
  damage previews, bailing becomes less of a thing ... if you can see that you'd bail you just land what you have."
  The button says "you take 22 and wipe out" and nobody presses it. So Grip is a fare: a line with no Grip must land
  or hide behind Block. Section 1 now says this in so many words, where the second design presented the wipe-out as a
  risk.
- **The closing-in hit** is his 2, 4, 8, 16 and is unchanged.

**Now.**

| Deck, takes none | turn ends ridden | fights with no ride / one turn / two / three or more | symbols lost to decay, of the kinds on the bar | closing-in hits, a run | wipe-outs, a run |
|---|---|---|---|---|---|
| spin and a splash | 24% | 61% / 32% / 4% / 4% | 18 of 41 | 35.6 | 0.0 |
| grind and a splash | 44% | 29% / 37% / 20% / 14% | 58 of 127 | 442.8 | 0.1 |
| hands and a splash | 34% | 38% / 41% / 14% / 8% | 30 of 71 | 34.1 | 0.0 |
| all four kinds | 32% | 43% / 41% / 10% / 6% | 25 of 76 | 49.4 | 0.0 |
| all four kinds, counts her deck | 28% | 52% / 37% / 7% / 4% | 17 of 54 | 28.4 | 0.0 |

- **For a spin deck a ride is still one turn** (8% of its fights have a longer one). It lands
  early because its line is already big.
- **For a grind deck it is not:** 34% of its fights have a ride of two turns or more, and it takes
  442.8 in closing-in hits a run behind its Block, against 35.6 for the spin deck.
  So the doubling is a live cost for the deck that leans on riding, and it is the clock on the feats and on the last
  park, where every line has to ride.
- **Decay takes more of what it could:** 18 of 41 for the spin deck (it was 13 of 55) and
  25 of 76 for the deck of every kind. The first number is symbols lost in a run, flips given up among
  them; the second is one for each kind on the bar each turn it rode, and a flip is never due by itself.
- **Wipe-outs: 0.0 to 0.1 a run.** As said above.

### 8.8 Blessings and parts

**Ran again.** Wrist Guards on a spin deck taking none: 18 of 100 against 31 without. The old Dark Gods' Wheels: 30,
nothing. Brass Kicktail on the all-kinds deck: 51 of 100 against 15.

**The changes.**

- **Wrist Guards** spent no Grip on the first hit and so lost the halving that came with spending one. It now says
  "The first turn a line rides costs no Grip", and nothing halves a hit.
- **Brass Kicktail** paid a Block for every symbol, so it grew with two-symbol cards, Again and the Ultimate bonus. It
  pays a Block for every trick with a kind.
- **The Dark Gods' Wheels** is the rare that pays for every blessing awake (3.6).
- **Cracked Deck, Owe It and Regrowth** read only blessings that are awake. Regrowth's health comes when it wakes.
- **Candle Wax** took the old Wheels' line: the first turn a line rides, they do not close in and nothing decays.
- **A god's blessing is its deck's** by who can pay for it (3.5).

**Now.** `measures.md` (g) and (k).

What the two tables say, at 13 points a cell:

- **Take about six points off every difference in both tables.** They pair each arm with the 100 dev seeds of the deck taking none, and
  the spin deck's dev half happens to be 53 of 100 where its 200 seeds give 59%. A gods' part held by a
  deck that takes no blessing does nothing at all and reads +7: that is the size of the
  offset and the noise together.
- **Wrist Guards** was 13 points worse than nothing. It is +21 on the spin deck and
  +3 on the hands deck.
- **Brass Kicktail** was +36 on the all-kinds deck, for a common. It is +10 there
  and +19 on the spin deck: one of the good commons, not a carry.
- **The Dark Gods' Wheels and Cracked Deck,** held from the first fight by the Groove deck that counts:
  +5 and +8, on a deck that
  already wins 83%. That is inside the noise, so this table does not show his "really powerful". On
  paper it is: with four blessings awake every landing is ×1.4, and with eight ×1.8. It wants reading in the built
  engine on a deck that is not already near the top.
- **A blessing awake is worth a great deal to any deck:** +29 to
  +42 on the spin deck, before the six are taken off. That is the size intended
  (3.5), and it is why a blessing her deck can pay for is not a trap (section 6).
- **On their own god's deck they are not level.** Mince's three on the spin deck: +36,
  +29, +29. Mulch's on the grind deck:
  +18, +33,
  +9. Encore's on the flip deck: +33,
  +17, +23. Sleight's on the hands deck:
  +18, +6,
  +30. Regrowth and Loophole trail their gods' other two and want a lift.
- **The ones that say nothing about a kind are still the strong ones** (Frenzy, More, Up the Sleeve). The attack's
  point stands as a fact about the cards. What changed is who can have them: a grind deck is offered Frenzy and
  cannot pay Mince for it after Act 1.
- **Weak parts in this reading:** Skate Key (+3 on the flip deck, for a rare), Old
  Tape, Slate Grip Tape on the hands deck. Rides are short, so a part that eases a long one does little here.

### 8.9 Measures and files that disagreed

| The attack's point | Now |
|---|---|
| rules.json said a feat clears "in any fight" and a blessing sleeps "while he stands"; no hand-back in it | rules.json is written by `sim/dump.py` from the simulation's own numbers and switches, with the rule in words beside each. |
| "Half again bigger" each visit was health only | He does not grow by the visit. |
| Regrowth never slept; Cracked Deck and Owe It counted blessings asleep | Nothing reads a blessing asleep (`gs.py`: `nbless` is the blessings awake; Regrowth's health and heal come on waking). |
| The chooser was not the strong player it was called; "careful against chooser" changed two things at once | Three players of the offer are shown side by side: the attack's plain rule, a player who counts her deck, a player who plays the feat out. The careful line is shown too and called what it is, `play.md`'s line. |
| The placed player gave up | She holds out. |
| "One blind blessing" was read on runs won against a baseline that loses most runs | Read on "beat Act 3" as well, and on a run that is going well (8.5). The baseline now wins about half. |
| Table (g) was one deck | Each blessing on each deck of one kind. |
| (e) "safe" was a road | The safe road is shown with and without the gods (2.6). |
| Departures measured only in tuning | 5.1 says for each row whether it was read at the final rules. |
| The hand-back the players used needed two visits; the rule said "at a Rest" | The players give back at a Rest after one unpaid fight, and the rule says a blessing still asleep may be given back at a Rest. |

### 8.10 His words that were dropped

| The attack's point | Now |
|---|---|
| "Maybe if you hover over the trick it'll explain ... link to the wiki ... Spin is the best for dealing large damage." | Section 1, "What you see when you point at a kind": one line a kind, his line for spin word for word, and a click opens the wiki. |
| "It needs to be a bit more sinister." | Nothing is given until it is paid for. The Bailiff takes his cut out of her, for good, every fight. The more she holds the harder he hits. Giving a blessing back gets nothing back. The gods' three lines are in 5.3. |
| "I want it to scale harder, with basically more powerful enemies at the end." | 5.4 proposes the scale and says what its levels are set to. |
| The foes and cards that opened a debt | 5.5. |
| "Make a lot more cards." | 3.8 writes the other 75 cards and 22 parts. The pool is 151 cards and 48 parts, and a run that is shown 33 parts sees two thirds of them. |
| "The Dark God's Wheels actually is really powerful." | The name is on the strongest of the gods' parts (3.6; (k) has its reading). |
| "Grip works the same way that it does now." | It does, and that is all it does (8.7). |

### 8.11 Words and counts

| The attack's point | Now |
|---|---|
| "Trick" meant a card and a unit on the bar | A trick is a card. What it puts on the bar is symbols, his word ("each flip protects an additional symbol"). Every card, part and rule was reworded to one or the other. Chalk Bag pays by the trick; Grip comes by the symbol; the Ultimate bonus and Again read tricks. |
| Four spins had three names | Four of a kind is an **Ultimate**, of any kind. Spin's is called the 720. Act 1's feat is "an Ultimate or a Hat Trick". |
| "Count" was the line's number and the brief's word for Grip | The line has a **total**. Grip is a number beside the bar. |
| A Bailiff's hit was four numbers multiplied | Two: the act's first hit and what she holds, already multiplied on the offer. Then it doubles each turn, which is his. |
| A debt's feat changes at the act's seam and the offer did not say | The offer at the last Rest of an act says "Next act he will ask the 4x4." |
| Decay's order was a rule the bar had to show each turn | The order is the bar's own, left to right: spin, grind, hands. |
| About 35 statements, eleven about the Bailiff | The Bailiff is five: he is in the next fight; he is weak and his hit doubles; the feat in front of him clears the debt; knocked out, he is gone for the fight; unpaid, he takes his cut. |

### 8.12 What held, and was kept

The attack tried these and they stood, so they were not touched: stalling to clear a debt (the standing rule);
banking Block on Velvet; riding is needed; taking everything is a trap for a deck of one kind; no one card carries a
run; Ask Them is not fuel for a debt; the names.

Two of them were run again under the new rules, because the rules under them moved: the staller (2.3) and the player
who lands every turn (0 of 200 with a spin deck taking none, 32 of 200 with the
all-kinds deck that counts).

