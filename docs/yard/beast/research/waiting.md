# Waiting: how reference games price a player who has made himself safe

Stage T1 research for `beast`, round 3, unit `waiting`, read on 2026-12-12 for rows LN179 and LN180 and LN188 (3)(c). It
reads what stops a player who has made himself safe from taking as long as he likes, in eight games (five of them
deckbuilders), with the makers' reasons and what each game's players say of the price. It adopts the fight lengths
of delve's `deckbuilders.md` section 3.4 and `reference-spikes.md`, the Slay the Spire talk of `spire-economy.md`
section 9, the endurance formats of `format.md` section 2.1 and the holds of `capture.md` sections 2 and 3, and does
not read them again [read: the architect's contract, unit 3].

The owner held things in the pen with the door unshut, put up bars, kept a little Block and took his time, and nothing
pressed him (LN179); the row he gave with it asks that no line lets a player wait in safety (LN180) [read: the late
notes, LN179, LN180]. This file maps how other games answer that. It proposes no rule for beast [judged].

Tags: `read` (a source states it, with its id in the References table), `counted` (counted here, with the
population), `inferred` (follows from the named claims), `judged` (my opinion) [judged].

## 1. Findings

- **No game read here lets a safe player wait for free.** All eight price it, with six of the contract's kinds and
  one other, and six of the eight use two kinds or more [counted: table D3s, section 8]. The price most used on a held
  foe is that the hold itself breaks (five games); the price most used on a safe player is that foes grow (four
  games) [counted: the same table].
- **The reference game prices waiting mostly with foes that grow.** Eight of Slay the Spire's ten boss fights gain
  Strength as the fight goes on, six of them from the turns passing and two from the player's own plays [counted:
  section 2.1, R3]. The last boss gains 2 Strength every third turn from turn 4, then 10 more on turn 13 and 50 on
  turn 16 [read R1, R3], so a long wait there ends in a loss [inferred: from R1, R3]. Its makers stopped any random
  card made in combat from healing, and named slow, grindy optimal lines as what they most wanted to remove [read R12;
  read: docs/yard/research/spire-economy.md section 9].
- **Where a game lets the player stop a foe's threat outright, the hold breaks on its own.** Darkest Dungeon's stun
  leaves the target harder to stun again [read R20], Wildfrost's Snow falls each turn and a boss holds one at most
  [read R34, R35], Monster Train's Dazed lasts a turn a stack and its bosses cannot be Rooted [read R31], Hearthstone's
  Freeze stops one attack [read R48], and Pokémon's sleep and freeze end by turns or by chance [read R51, R52]. No
  game read here prices a hold by a cost paid each turn while it lasts, as beast v0.5's rattle does
  [inferred: from table D3 and section 7].
- **Strong holds were cut after players stalled with them.** Darkest Dungeon added a stun's stacking resist and the
  stall penalty on the same day of 2015 and raised the resist again in 2018, saying stuns were "the source of much of
  the stalling and abuse meta" [read R21, R24]. Wildfrost's players report Snow changed after its demo so it no longer
  locks bosses down forever [read R37]. Pokémon's sleep fell from 1 to 7 turns to 1 to 3 over its generations, and
  freeze from never thawing alone to 20% a turn [read R51, R52]. Its competitive players added a rule of their own:
  one foe asleep at a time [read R53].
- **Players hate the price when it hits a player who was not waiting.** Darkest Dungeon's revamped penalty of 2015
  drew complaints from players who were attacking and was cut back three days later; in 2018 it hit a player whose
  attacks missed; and players asked to see its hidden counter [read R25, R23, R27, R28]. Inscryption's Starvation hits any player who runs out of cards, by chance too, and its players call
  it "mean spirited" [read R40]. Griftlands' players say Impatience makes "Defensive or sustain gameplay"
  meaningless [read R45]. Where the price reads as the foe's own (Strength gained, a boss that ignores a root), the
  players read here talk of beating it, not of its fairness [judged].
- **The theme's own formats price the wait.** In "Every day you last, paid" each day's payment costs the room one of
  its things, and in "Last to leave" the host makes offers to leave [read: format R14, R30, R15, R16]. The one who
  stays is paid by the day and pays for it out of the room, so staying is a trade made again each day [inferred: from
  format section 2.1].
- **Beast v0.5's held door is paid for waiting, not priced.** A held thing loses its move, the rattle takes a flat 1,
  2 or 4 bars a turn by its class, each bar taken chalks a day, and a hundred days lock the door on whatever is behind
  it [read: beast-v0.5 yard/games/beast/mechanics/pen/tuning.ts; read: beast-v0.5
  yard/games/beast/mechanics/pen/press.ts]. So each turn of waiting costs the same bars and earns a day toward a lock,
  which is the line the owner took (LN179) [inferred: from those files and the late notes, LN179].

## 2. Slay the Spire: every way it prices a safe player

Slay the Spire has no turn limit in a fight; its prices are in its foes, its statuses and its last bosses [judged].
An Act 1 hallway fight takes a median of 3 turns, and 4 to 5 in later acts [read:
docs/yard/delve/research/deckbuilders.md section 3.4]. Ascension 20 Heart winners take a median 7 to 8 turns on bosses
and 8 on the Heart [read: docs/yard/research/reference-spikes.md section 2].

### 2.1 Foes that grow

- **Bosses.** Of the ten boss fights (Hexaghost, Slime Boss, The Guardian, Bronze Automaton, The Champ, The Collector,
  Awakened One, Donu and Deca, Time Eater, the Corrupt Heart), eight gain Strength during the fight: all but Slime Boss
  and The Guardian [counted: the Strength page's "On Enemies" bosses against the monsters list on the same wiki, R3,
  2026-12-12, base game]. Six grow with the turns. Awakened One grows when the player plays a Power and Time Eater
  every 12 cards the player plays [read R3, R4, R2].
- **Elites.** Of the ten elite fights, three gain Strength at Ascension 0 (Gremlin Nob, Gremlin Leader, Spire Spear)
  and Taskmaster from Ascension 18 [counted: R3, the same page and list]. Two more grow their hits by another rule:
  Book of Stabbing stabs once more with each Multi Stab, and Giant Head counts 4 to 1, then hits for 30, 5 more each
  turn up to 60 [read R6, R7]. So five of ten elites hurt more the longer the fight runs [counted: R3, R6, R7].
- **Gremlin Nob punishes the safe play itself.** It gains Strength whenever the player plays a Skill, which is where
  Block lives, and the wiki's advice is to play no Skills after turn 1 and end the fight by turn 3 [read R5].
- **The Corrupt Heart.** It starts with Debilitate, then Buffs every 3 turns from turn 4: each Buff gains 2 Strength,
  and the five Buffs add 2 Artifact, 1 Beat of Death, Painful Stabs, 10 Strength and 50 Strength in turn [read R1].
  The Strength page puts the 10 on turn 13 and the 50 on turn 16 [read R3].
- **The one foe that dies by waiting.** Transient has 999 HP and Fading 5: it dies in 5 turns, while its attack is
  20 plus 10 for each turn [read R8]. Here waiting is the answer, and the price is a hit that grows each turn while
  the player waits it out [inferred: from R8].
- **A foe that sleeps.** Lagavulin starts asleep and wakes after three turns without damage, or at once, stunned for a
  turn, when hit [read R9].

### 2.2 The hand clogs

- **Statuses.** Statuses "are cards designed to bloat your deck", unplayable but for Slimed, "primarily meant to stop
  you from drawing beneficial cards", and they leave the deck when the fight ends [read R11].
- **Who adds them.** Hexaghost adds Burns and, on turn 9, Inferno upgrades every Burn and adds three more [read R10];
  Slime Boss adds 3 Slimed every third turn [read R15]; Orb Walker adds two Burns with each Laser while gaining 3
  Strength a turn [read R13]; Deca adds 2 Dazed with each Beam [read R14]; Book of Stabbing adds Wounds when its stabs
  land [read R6]; the Heart's Debilitate adds a Burn, a Dazed, a Slimed, a Void and a Wound [read R1].
- **Why it prices waiting.** A Status taken in one turn is drawn on later turns, so each turn a fight lasts brings more
  of them into the hand [inferred: from R11].

### 2.3 The last bosses, against loops and big turns

- **Time Eater** ends the player's turn and gains 2 Strength whenever 12 cards are played, and heals to half its HP
  once when brought below half [read R2, R3].
- **The Corrupt Heart** deals the player 1 damage for each card played (Beat of Death) and can lose no more than 300
  HP in a turn (Invincible) [read R1].
- **Awakened One** gains Strength whenever the player plays a Power, and the wiki's advice is to play none in its
  first phase [read R4].
- **What these price.** A deck that plays every card it can draw, or loops without end, is taxed by the card at the
  Heart and capped by the turn at Time Eater [inferred: from R1, R2]. A critic who built near-endless Block with the
  Silent wrote that it "generated so much block that nothing could touch me. ... And then I got stomped by the final
  boss" [read R18].

### 2.4 Healing taken out

- Since Weekly Patch 44 (2018-10-05), no random card made in combat can heal, and the wiki gives the reason "to
  avoid infinite healing" [read R12].
- At GDC 2019 a maker named slow, grindy optimal lines, such as farming healing, as what "we wanted to nuke the
  hardest" [read: docs/yard/research/spire-economy.md section 9].
- So the game priced the heal-while-safe line by removing its means, not by a cost [inferred: from R12 and the talk].

### 2.5 What its players say

- "Decks that are too focused on turtling early ... usually end up stalling out to nob strength scaling from its
  passive and lagavullains debuffs, or get too flooded from sentries to function properly" [read R16].
- On healing: the makers "eventually removed healing from the pool of cards and potions generated in combat which was
  a great decision, but you can still cheese a full heal if you turtle hard enough" [read R17].
- The critic of section 2.3 calls it "a great deck until it was terrible", and says the game's question is "When I
  reach the end, will I be a god?" [read R18].

### 2.6 The makers' reason

The talk's reason is that the optimal line should not be the slow one: a line that is safest when slowest makes the
game tedious for the players who find it [read: docs/yard/research/spire-economy.md section 9; inferred: from the
quote]. A later stage takes this reason, not the game's numbers (L80) [judged].

## 3. Darkest Dungeon: the stall penalty and the stun's resist

### 3.1 The rule

- **When a round counts as stalling.** Two or fewer foes are alive at the round's end, and the party used one or no
  active skills, a skill being active when it deals damage, hits and misses alike [read R19].
- **The price.** After three stalling rounds in a row the whole party takes stress and a hero warns that reinforcements
  are coming; a fourth brings them, and they drop no loot. With some foes left alone, a warning after one round and
  reinforcements after two [read R19].
- **Where it is off.** Bosses and most boss minions, any foe two ranks wide, the Farmstead, the first tutorial
  dungeon, and parties of two or fewer heroes [read R19]. A player can turn it off in the options, which blocks one
  achievement [read R19].
- **Holding a foe.** A stun makes the target lose its next turn; on recovery it gains 50% stun resist for a turn, which
  stacks while it keeps being stunned [read R20].

### 3.2 The makers' words

- 2015-02-11: "Heroes don't like it when you prolong combat unnecessarily", in the same notes that added the stun's
  stacking resist, "Clear Head" [read R21].
- 2015-11-30: "Deliberately prolonging battles is always a risky proposition when facing bloodthirsty fiends. ...
  Protracted pugilism is a noisy affair - those who ignore their parties' warnings will attract the attention and ire
  of enemy reinforcements!" [read R22]
- 2015-12-03, three days later: "Reduced stall penalty system aggressiveness as part of continued experiments" [read
  R23].
- 2018-06-19: "Stuns can at times break the game and are the source of much of the stalling and abuse meta", and
  "toying with monsters is against our philosophy of what an adventurer would do when the threat of death is ever
  constant." The same notes raised the stun's resist and counted more skills as stalling [read R24].
- **The reason.** The price is the world's reaction, told in its fiction: the heroes are uneasy, the noise draws more
  foes [read R21, R22]. The makers tuned it in public for years [read R23, R24], and the wiki notes that they "nerfed
  the mechanic repeatedly" while players disagree on whether the penalties are too harsh [read R19].

### 3.3 What its players say

- "It discourages all tactics other than using direct damage to kill everything as soon as possible." [read R25]
- "It should prevent players from exploiting a situation where they can outheal all damage from one enemy and therefore
  gain an unfair advantage." [read R26]
- "I was not stalling at all, my attacks simply missed." [read R27]
- "I think it's very useful / important to know when the penalty hits." (asking for a mod that shows the count) [read
  R28]
- In 2015, a player named both measures at once: "the temporary stun resistance after a stun and the penalty" [read
  R29].

## 4. Four other deckbuilders

### 4.1 Monster Train

- **The waves are the clock.** Enemies enter the bottom floor every turn, fight, and climb a floor; those that reach the
  Pyre attack it, and its damage lasts the run [read R30]. A battle ends when its boss dies, and the boss comes in the
  last wave [read R30; read: docs/yard/delve/research/deckbuilders.md R64].
- **The boss cannot be held.** Bosses are Relentless: combat on their floor goes on, round after round with no card
  played, until one side is dead, and Relentless units cannot be Rooted [read R30, R31]. When a boss climbs, the floor
  below freezes and leaves the train [read R30].
- **Holds decay.** Dazed stops a unit attacking for a turn a stack, and Rooted stops its next move [read R31].
- **What its players say.** "Managed to stall until final wave with 30hp Pyre and oneshot Seraph" [read R32]; "The
  stealth boss is easy if you can stall 8 turns" [read R33]. Its players' "stall" means lasting until the boss, which
  comes whatever they do [inferred: from R30, R32, R33].

### 4.2 Wildfrost

- **Snow.** A card with Snow cannot count down or react, and the Snow falls by one each turn [read R34].
- **The boss's answer.** Resist Snow lets a card hold one stack at most, and it is on minibosses and bosses alone
  [read R35]. On the wiki's boss page, 16 of the 29 boss and miniboss rows carry it [counted: the rows of R36 marked
  "Protection from snow", 2026-12-12].
- **The waves.** A bell beside the field counts the turns to the next wave [read:
  docs/yard/delve/research/deckbuilders.md R60, R62].
- **What its players say.** On the change after the demo: "The new handling of the Snow effect keeps it useful
  against bosses ... without allowing it to lock them down forever." [read R37] On holds now: "Plenty of bosses will
  just ruin you if you cant lock them down" [read R38].

### 4.3 Inscryption

- **Starvation.** When the player starts a turn with no card to draw, a Starvation card is put on the foe's side, each
  with 1 more Health and Power than the last; the fifth on fly, and the ninth on add a weight to the player's side of
  the scale each time one comes [read R39]. The wiki calls it "a countermeasure against soft-locking" [read R39].
- **What its players say.** "starvation is simply mean spirited and the game should be able to play out fairly with
  what is left on the field" [read R40]; "they instantly respawn stronger and stronger" [read R41]; and, of a board
  where neither side can win, "starvation will inevitably appear, thus it's not a stalemate" [read R42].

### 4.4 Griftlands (the negotiation fight)

- **Impatience.** An opponent's Impatience makes its intents and arguments deal 1 more damage and its new arguments
  1 more resolve [read R44]. It "stacks every few turns and gets progressively worse as negotiations continue", and
  "works as a timer, forcing the player to end the negotiation quickly" [read R43].
- **What its players say.** "Defensive or sustain gameplay becomes meaningless." [read R45] Against it, in the same
  thread: "Impatience is there so if you spend 5 turns setting up, your opponent doesn't just let you do it. It's the
  price you pay for a slow deck" [read R45]. And: "after mere 5 rounds of discussion the enemy gains +1 damage on every
  further turn that cannot be undone?" [read R46]

## 5. A card game and a creature game

### 5.1 Hearthstone

- **Fatigue.** A player who draws from an empty deck takes 1 damage, then one more each time after, and it never
  resets; the wiki says it "acts to limit games' length" [read R47].
- **The last clock.** If both players survive that long, the game is a draw at the start of turn 90 [read R47].
- **The makers' reason, as the wiki tells it.** At first a player who ran out of cards lost at once. A tester close to
  winning lost that way, which made his decisions feel as if they did not matter, so the team made a price that grows
  and "connects back in with the whole rest of the game" [read R47].
- **Freeze.** A Frozen character misses its next attack, and then the status is removed [read R48].
- **What its players say.** "Hearthstone has another mechanic to balance stall, a turn limit." [read R49] Of a card
  printed later: "Tickatus was printed to smash infinite stall fatigue decks that lacked any proactive win con or play."
  [read R50]

### 5.2 Pokémon (the core series)

- **Sleep.** It stopped a Pokémon for 1 to 7 turns in Generation I and stops it for 1 to 3 from Generation V [read
  R51].
- **Freeze.** In Generation I a frozen Pokémon never thawed by itself; from Generation II it has a chance to each
  turn, 20% from Generation III [read R52].
- **What its players say.** The competitive players' own rule: "If a player has already put a Pokemon on his/her
  opponent's side to sleep and it is still sleeping, another one can't be put to sleep." [read R53]
- **The reason.** Over the generations the makers shortened the holds, and the players capped them, so a held foe is
  never held for long [inferred: from R51, R52, R53].

## 6. Holding a foe: how each game prices a state that stops its threat

Caption: each row is [read] from its last column, and the kind is [judged] by the D3 list.

| Game | The hold | What ends it | Kind | Cite |
|---|---|---|---|---|
| Darkest Dungeon | stun: the foe loses its next turn | +50% stun resist after each, stacking | immunity after | R20, R21, R24 |
| Monster Train | Dazed: no attack; Rooted: no move | a turn a stack; bosses cannot be Rooted | a limit; bosses exempt | R31 |
| Wildfrost | Snow: the counter frozen | one stack off each turn; bosses and minibosses hold one | a limit; bosses capped | R34, R35 |
| Hearthstone | Freeze: no attack | removed after the missed attack | a limit | R48 |
| Pokémon | sleep, freeze | 1 to 3 turns asleep; 20% a turn to thaw; players allow one foe asleep | a limit, a chance, a players' rule | R51, R52, R53 |
| Slay the Spire | a foe's own sleep (Lagavulin) | three turns, or a hit | a limit | R9 |
| beast v0.5 | the held door: a thing in the pen loses its move | the bars falling short at a press; the door shut; a hundred days | a cost each turn, flat (the rattle) | tuning.ts, press.ts |

- **Read across the table.** Every reference hold ends by itself, by a count or a chance the player cannot raise for
  ever; v0.5's lasts while the player keeps paying bars, and its bars are made by cards that come round every two turns
  [inferred: from the table and synthesis 2.2].

## 7. Beside beast: the theme's own price, and the held door as built

- **The formats.** "Last to leave": offers of money to leave that last a few minutes, "staying is a choice every
  minute" [read: format R15, R16, R8]. "Every day you last, paid": $10,000 a day, each payment costing one of the room's
  25 items, "a payout that grows while the room empties" [read: format R14, R30]. "Protect it, keep it": the prize
  faces worse threats in turn [read: format R25]. "Surviving a span" and "The timed room" run on a stated clock [read:
  format R28, R8, R26, R24].
- **The held door as built (v0.5).** Held things lose their next move; at the next turn's start each takes its class's
  rattle off the bars, 1, 2 or 4, and a day is chalked for each bar taken; a hundred days lock the door on whatever
  is behind it [read: beast-v0.5 yard/games/beast/mechanics/pen/tuning.ts; read: beast-v0.5
  yard/games/beast/mechanics/pen/press.ts]. A card can stop the rattle for a turn ("nothing rattles this turn") [read:
  beast-v0.5 yard/games/beast/mechanics/pen/words.ts]. Loose things still act on their intents, and the bars stand
  while the pen is open [read: docs/yard/beast/mechanic/synthesis.md sections 2.3 and 2.5].
- **What round 3 read.** The mechanic's own simulation found that a player who holds a whole room and never shuts
  loses more health than one who shuts (16.8 against 6.3 in a cleared room) and reaches the hundred in about 32 turns,
  and so settled that nothing is paid for days or turns [read: docs/yard/beast/mechanic/synthesis.md section 14.10].
  The owner, playing, found the wait safe (LN179) [read: the late notes, LN179]. The simulation's player held every
  thing it could and never shut, where the owner put bars up first and kept a little Block [inferred: from section
  14.10 and LN179].
- **What the two rows bind.** L75: no timer, nothing counts down and no rule fires on an announced turn; L76:
  lingering earns nothing [read: what-binds R4]. A clock (Monster Train's waves, Hearthstone's turn 90, Giant Head's
  count) is the one price kind L75 names; the others act each turn without a count [inferred: from L75 and table D3].
  The hundred days stay as given (LN7) and are logged against L75 with both variants kept [read: what-binds R6].

## 8. The tables

### 8.1 D3: a row a game and safe state

Caption: each row is [read] from its last column; "Price kind" is [judged] by the contract's list, and "What players
say" quotes the cited thread or page.

| Game | The safe state a player can reach | Price kind | How it bites: when, by how much | What players say | Cite |
|---|---|---|---|---|---|
| Slay the Spire | Block (and Weak) enough each turn that hits land on nothing | foes grow | 8 of 10 bosses and 5 of 10 elites hurt more as the fight runs; the Heart +2 Strength every third turn, +10 on turn 13, +50 on turn 16 | "usually end up stalling out to nob strength scaling" | R1, R3, R6, R7, R16 |
| Slay the Spire | the same, over many turns | the hand clogs | foes add Burns, Dazed, Slimed, Wounds and Void each few turns; Hexaghost's turn-9 Inferno | "too flooded from sentries to function properly" | R1, R10, R11, R14, R15, R16 |
| Slay the Spire | a deck that plays every card or loops | other: a cost on each card, a cap a turn | the Heart: 1 damage a card, 300 HP a turn at most; Time Eater ends the turn every 12 cards | "so much block that nothing could touch me ... stomped by the final boss" | R1, R2, R18 |
| Slay the Spire | a foe kept alive while the player heals | other: the means taken out | no random card made in combat can heal, since 2018-10-05 | "you can still cheese a full heal if you turtle hard enough" | R12, R17 |
| Darkest Dungeon | two foes or fewer left, the party heals and de-stresses | other: stress on the party; then foes grow | stress on all after 3 stalling rounds, reinforcements on the 4th; bosses and large foes exempt | "discourages all tactics other than using direct damage" | R19, R22, R25 |
| Darkest Dungeon | a foe kept stunned | the hold breaks | +50% stun resist after each stun, stacking | "the temporary stun resistance after a stun and the penalty" | R20, R21, R29 |
| Monster Train | floors that kill or hold each wave | a clock | a wave every turn; the boss comes in the last, whatever the board | "stall until final wave with 30hp Pyre" | R30, R32 |
| Monster Train | the boss held by Daze or Root | the hold breaks | bosses cannot be Rooted; Relentless combat runs to a side's death | "easy if you can stall 8 turns" | R31, R33 |
| Wildfrost | foes under Snow, their counters still | the hold breaks; a clock | Snow falls one a turn; bosses hold one stack; waves come on a bell | "without allowing it to lock them down forever" | R34, R35, R37 |
| Inscryption | a board that holds while the deck runs out | a supply runs out, then foes grow | a Starvation a turn once the deck is empty, each +1/+1; the ninth on tip the scale | "simply mean spirited" | R39, R40 |
| Griftlands | a defensive negotiation deck | foes grow | Impatience every few turns: +1 damage to intents and arguments, for good | "Defensive or sustain gameplay becomes meaningless." | R43, R44, R45 |
| Hearthstone | a control deck that removes and freezes everything | a supply runs out, then a rising cost; a clock | Fatigue 1, 2, 3 ... a draw from an empty deck; a draw at turn 90 | "another mechanic to balance stall, a turn limit" | R47, R49 |
| Hearthstone | a foe minion Frozen | the hold breaks | one missed attack | none read | R48 |
| Pokémon | a foe asleep or frozen | the hold breaks | 1 to 3 turns asleep; 20% a turn to thaw | players' Sleep Clause: one foe asleep at a time | R51, R52, R53 |
| beast v0.5 | things held behind a door left open, bars up, a little Block | other: a flat cost each turn, against days earned | the rattle takes 1, 2 or 4 bars a turn by class; each bar chalks a day; a hundred lock the door | "I can take my time scaring them properly" (LN179) | tuning.ts, press.ts |

### 8.2 D3s: counted

Caption: [counted: the reference rows of table D3 (beast v0.5's left out), a game counted once under each kind it
uses, 2026-12-12].

| Price kind | Games | n |
|---|---|---|
| foes grow | Slay the Spire, Darkest Dungeon, Inscryption, Griftlands | 4 |
| a clock | Monster Train, Wildfrost, Hearthstone | 3 |
| a rising cost | Hearthstone | 1 |
| the hand clogs | Slay the Spire | 1 |
| a supply runs out | Inscryption, Hearthstone | 2 |
| the hold breaks | Darkest Dungeon, Monster Train, Wildfrost, Hearthstone, Pokémon | 5 |
| none | | 0 |
| other | Slay the Spire, Darkest Dungeon | 2 |

- Wildfrost's clock is its wave bell, read in delve's research [read: docs/yard/delve/research/deckbuilders.md R60,
  R62].
- Six of the eight use two kinds or more: Slay the Spire, Darkest Dungeon, Monster Train, Wildfrost, Inscryption and
  Hearthstone. In Inscryption the two are one chain: the empty deck brings the growing cards [counted: the table
  above; read R39].

## 9. Questions for the mechanic stage

- **Q-waiting-1** (LN179, LN180; the press, the held door, the shut door, a burst, Riled, synthesis 2.4, 2.5): What
  does the held door cost the longer it is held? In v0.5 it costs the same bars each turn, which cards rebuild, while
  every reference hold ends by itself or grows harder to keep. [inferred: from sections 6 and 7, R20, R31, R35]
- **Q-waiting-2** (LN171, LN179, LN7; the days on the door (the tally; the hundred days, LN7), synthesis 2.4 step 2,
  4): The days are chalked by waiting on a held door, so the wait earns progress toward a lock. What should feed the
  days, if waiting is not to pay, with the hundred kept as given? In the games read here a wait costs; the one foe
  that dies by waiting, Slay the Spire's Transient, hits harder each turn it is waited out. [inferred: from section 7,
  table D3s and R8]
- **Q-waiting-3** (L75, LN180; every count): Which price kinds are open to beast under L75? A clock is the kind L75
  names; foes that grow, a rising cost, the hand clogging and a supply running out need no countdown, and a hold can
  break by a resist or a chance as well as by a count (Wildfrost's Snow counts down, Darkest Dungeon's resist does
  not). Is a foe that grows every turn a rule on an announced turn? [inferred: from sections 6 and 7 and table D3s]
- **Q-waiting-4** (LN179, LN12 (3); the pen, the bars, the push (strain), synthesis 2.3): Which price fits a cage? The
  references put it on the hold (a resist, a cap, a thaw), and the theme's format puts it on the room ("each payment
  costs one of the room's 25 items"). Does a thing behind the door grow harder to keep, does the room around it grow
  worse, or does the Beast pay? [inferred: from section 6 and format R14, R30]
- **Q-waiting-5** (LN180; Fright, nerve, Shaken, panic, synthesis 2.1, 2.6): What do the loose things do while the
  door is held? In Slay the Spire they grow by the turn and in Darkest Dungeon more arrive; in v0.5 they act on their
  intents and take Fright from the things in the pen. [inferred: from sections 2.1, 3.1 and synthesis 2.6]
- **Q-waiting-6** (LN180, LN154; the press, a burst, Riled, synthesis 2.4): How does the price tell a player who
  waits from one who cannot finish yet? Darkest Dungeon's fired on players who were missing and Inscryption's on decks
  run out by chance, and those are the prices their players call unfair; it must never become a fight the player
  cannot leave (LN154). [inferred: from sections 3.3 and 4.3]
- **Q-waiting-7** (LN172, LN180; every count): How is the wait's price shown before it bites? Darkest Dungeon kept
  its count hidden and its players asked for it to be shown; Slay the Spire's growth is on the foe as Strength and
  intent. [inferred: from R28, R3, R1]
- **Q-waiting-8** (LN180; every count): How should the harness's players name the safest slow line and report it?
  The references give measures: a fight's length beside the reference's (3 turns in an Act 1 hallway, 7 to 8 on a
  boss at Ascension 20), the health it loses, the price it paid and whether it wins; and Darkest Dungeon defines a
  stalling round by foes left and damaging acts. [inferred: from sections 2 and 3.1]
- **Q-waiting-9** (LN176, LN177; the bars, the calm (Duck), nothing rattles (`still`), mechanics/pen/words.ts): Should
  the cards that act on the pen include cards that answer the wait's price? In Slay the Spire the price is in the foes
  and statuses, and cards and relics answer it; in v0.5 `still` takes the held door's one cost away for a turn.
  [inferred: from section 2 and section 7]
- **Q-waiting-10** (LN179; the hand of half the deck, no energy, synthesis 2.2): Can the hand clog when a hand is half
  the deck and every card is free? In Slay the Spire a Status takes a draw from a hand of five; in v0.5 a card added
  makes the hand larger. [inferred: from section 2.2 and synthesis 2.2]
- **Q-waiting-11** (L76, LN7; the days on the door, the hundred days, synthesis 14.10): Is a door that locks itself
  at a hundred days, catching what the bars could not hold, a payment for lingering under L76? Section 14.10 settled
  that nothing is paid for days or turns, while the lock still catches what the bars could not. [inferred: from
  section 7 and synthesis 14.10]
- **Q-waiting-12** (LN180, LN19; Hype, Loud, synthesis 2.2, 7.1): What, in the theme, presses the Beast to finish? In
  Darkest Dungeon the price is the fiction's own (uneasy heroes, noise that draws foes), and the formats run on a crowd
  and a prize. Is it the old things, the Site, or the Beast's own wish to be done? [inferred: from section 3.2 and
  format section 2.1]

## Not reached

- **Steam's review API** (`appreviews`, apps 646570, 262060 and others): tried with filter all, recent and updated, the
  language, review type, purchase type, count and cursor all given; every call redirected to the store's front page.
  The store page answered. The players' words were read from each game's community discussions instead, through their
  own search. The browser was not needed.
- **Reddit's search** (its JSON): 403. Not needed after the forums answered; the browser was not tried.
- **Bulbapedia** (Sleep, Freeze): the page and the MediaWiki API both answered 403. The Wayback Machine's availability
  API gave copies of 2026-11-10 and 2026-12-10, which were read.
- **The Wildfrost Wiki (Fandom)**, "Counter" and "Battle": page 403, and the API holds no page by those names. The
  waves were read from delve's research.
- **The source behind the Hearthstone Wiki's Fatigue story** (its reference 5): not opened; the story is cited as the
  wiki tells it.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | the Slay the Spire Wiki | Corrupt Heart | 2026-12-12, page | Beat of Death, Invincible, the five Buffs, Debilitate's statuses |
| R2 | the Slay the Spire Wiki | Time Eater | 2026-12-12, page | Time Warp, Haste |
| R3 | the Slay the Spire Wiki | Strength | 2026-12-12, page | foes that gain Strength by kind; Time Warp's 12 cards; the Heart's turns 13 and 16 |
| R4 | the Slay the Spire Wiki | Awakened One | 2026-12-12, page | Curiosity; the tip to play no Powers |
| R5 | the Slay the Spire Wiki | Gremlin Nob | 2026-12-12, page | Enrage on Skills; the tip to end by turn 3 |
| R6 | the Slay the Spire Wiki | Book of Stabbing | 2026-12-12, page | Multi Stab grows; Painful Stabs |
| R7 | the Slay the Spire Wiki | Giant Head | 2026-12-12, page | the count and It Is Time |
| R8 | the Slay the Spire Wiki | Transient | 2026-12-12, page | Fading; an attack that grows each turn |
| R9 | the Slay the Spire Wiki | Lagavulin | 2026-12-12, page | asleep, wakes after three turns |
| R10 | the Slay the Spire Wiki | Hexaghost | 2026-12-12, page | Burns; Inferno on turn 9 |
| R11 | the Slay the Spire Wiki | Cards (the page the title Status leads to) | 2026-12-12, page | what Statuses are for |
| R12 | the Slay the Spire Wiki | Reaper | 2026-12-12, page | no healing card made in combat; Weekly Patch 44 |
| R13 | the Slay the Spire Wiki | Orb Walker | 2026-12-12, page | Strength Up; Burns |
| R14 | the Slay the Spire Wiki | Donu and Deca | 2026-12-12, page | Circle of Power; Dazed |
| R15 | the Slay the Spire Wiki | Slime Boss | 2026-12-12, page | Goop Spray's Slimed |
| R16 | Steam Community, app 646570, General Discussions | I love/hate the Defect (2026-03-25) | 2026-12-12, page (the forum's search) | turtling decks stall out |
| R17 | Steam Community, app 646570, General Discussions | Why are the 3rd chapters boss just impossible to kill (2021-01-15) | 2026-12-12, page (the forum's search) | healing removed; turtling still heals |
| R18 | PC Gamer, in Steam's news feed for app 646570 | Part of Slay the Spire's brilliance is that getting to the end isn't the hard part (2019-04-09) | 2026-12-12, API (Steam's news API) | a Block deck stomped by the last boss |
| R19 | the Darkest Dungeon Wiki | Stalling | 2026-12-12, page | conditions, penalties, exemptions, the option, the footnote on opinion |
| R20 | the Darkest Dungeon Wiki | Stun (Darkest Dungeon) | 2026-12-12, page | stun resist after a stun |
| R21 | the Darkest Dungeon Wiki | 11 February 2015 patch | 2026-12-12, page | the first stall line; Clear Head |
| R22 | the Darkest Dungeon Wiki | 30 November 2015 patch | 2026-12-12, page | the penalty revamped; reinforcements |
| R23 | the Darkest Dungeon Wiki | 3 December 2015 patch | 2026-12-12, page | aggressiveness reduced |
| R24 | the Darkest Dungeon Wiki | 19 June 2018 patch | 2026-12-12, page | stuns and the stalling meta; the philosophy |
| R25 | Steam Community, app 262060, General Discussions | Stall Penalty is stupid (2015-12-01) | 2026-12-12, page (the forum's search) | a player against the penalty |
| R26 | Steam Community, app 262060, General Discussions | Yet another stalling thread (2015-12-01) | 2026-12-12, page (the forum's search) | a player for it |
| R27 | Steam Community, app 262060, General Discussions | Attacks missing should not trigger stall and reinforcements. (2018-06-19) | 2026-12-12, page (the forum's search) | the penalty on a player not stalling |
| R28 | Steam Community, app 262060, General Discussions | Stall counter (2019-03-23) | 2026-12-12, page (the forum's search) | a player asking to see the count |
| R29 | Steam Community, app 262060, General Discussions | Idling penalty details? (2015-02-12) | 2026-12-12, page (the forum's search) | both measures read as one |
| R30 | the Monster Train Wiki (Fandom) | Battle | 2026-12-12, API (page refused) | floors, climbing, bosses, Relentless, frozen floors |
| R31 | the Monster Train Wiki (Fandom) | Status Effects | 2026-12-12, API (page refused) | Relentless, Dazed, Rooted |
| R32 | Steam Community, app 1102190, General Discussions | Gotta love Frost build (2020-05-30) | 2026-12-12, page (the forum's search) | stalling to the last wave |
| R33 | Steam Community, app 1102190, General Discussions | The Crystalcloak is Busted (2020-06-02) | 2026-12-12, page (the forum's search) | stalling 8 turns |
| R34 | the Wildfrost Wiki (Fandom) | Snow | 2026-12-12, API (page refused) | Snow |
| R35 | the Wildfrost Wiki (Fandom) | Status Effects | 2026-12-12, API (page refused) | Resist Snow |
| R36 | the Wildfrost Wiki (Fandom) | Bosses/minibosses | 2026-12-12, API (page refused) | which carry Protection from snow |
| R37 | Steam Community, app 1811990, General Discussions | Now im afraid of buying this game (2023-04-11) | 2026-12-12, page (the forum's search) | Snow changed after the demo |
| R38 | Steam Community, app 1811990, General Discussions | Are strats too narrow? (2025-04-04) | 2026-12-12, page (the forum's search) | bosses that must be locked down |
| R39 | the Inscryption Wiki (Fandom) | Starvation | 2026-12-12, API (page refused) | Starvation |
| R40 | Steam Community, app 1092790, General Discussions | Starvation needs to go away (2023-04-29) | 2026-12-12, page (the forum's search) | "mean spirited" |
| R41 | Steam Community, app 1092790, General Discussions | Surviving starvation ? (2021-10-20) | 2026-12-12, page (the forum's search) | stronger and stronger |
| R42 | Steam Community, app 1092790, General Discussions | Has there been a change to the Stalemate algorithm? (2022-04-19) | 2026-12-12, page (the forum's search) | no stalemate |
| R43 | the Griftlands Wiki (Fandom) | Negotiation | 2026-12-12, API (page refused) | Impatience as a personality and a timer |
| R44 | the Griftlands Wiki (Fandom) | Impatience | 2026-12-12, API (page refused) | Impatience's effect |
| R45 | Steam Community, app 601840, General Discussions | Impatience is a silly mechanic (opened 2021-12-02; the reply quoted, 2022-05-27) | 2026-12-12, page (the forum's search) | for and against |
| R46 | Steam Community, app 601840, General Discussions | Impatience ramps up WAY too fast (2025-02-13) | 2026-12-12, page (the forum's search) | after five rounds |
| R47 | the Hearthstone Wiki | Fatigue | 2026-12-12, page | Fatigue, the turn-90 draw, the makers' reason |
| R48 | the Hearthstone Wiki | Freeze | 2026-12-12, page | Freeze |
| R49 | Hearthstone's official forums | Kil'Jaeden is bad and its designer should feel bad (2025-08-05) | 2026-12-12, API (the forum's search) | a turn limit against stall |
| R50 | Hearthstone's official forums | Please Nerf Warlock (2021-04-14) | 2026-12-12, API (the forum's search) | a card printed against stall decks |
| R51 | Bulbapedia | Sleep (status condition) | 2026-12-12, the Wayback Machine's copy of 2026-11-10 (page and API refused) | sleep's turns by generation |
| R52 | Bulbapedia | Freeze (status condition) | 2026-12-12, the Wayback Machine's copy of 2026-12-10 (page and API refused) | thaw by generation |
| R53 | Smogon University | Clauses (its Sun and Moon article) | 2026-12-12, page | Sleep Clause |
