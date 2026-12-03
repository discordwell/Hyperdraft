# Act 1 diagnosis by content and play (2026-12-03)

This file reads Act 1 as a designer and as a player would, and proposes changes for the
maintainer to rule on before Acts 2 and 3 are built on it. It changes no code and no content.
Another agent is diagnosing Act 1 by simulation at the same time; this file did not read its
work.

**Sources.**

- The content: `packages/content-noir/src/act1/` and `cards/`, `relics/`, read against bible
  part 1 §3.3 and part 4.
- One whole run played by hand with the session driver: seed 101, Regular, won. It met a cold
  open, Sorkin, the Water Tower, the midpoint, Ninth Street, both elites, the wine cellar, the
  Ashworth Study and the boss (the Roofs). The log is in the scratchpad at `diagc/r1/log.jsonl`,
  and the progress notes are in `act1-diagnosis-content.notes.md`.
- Pilot 1's 15 runs: `tier2-pilot-1.md`, and each player's `report.json` and `notes.md` under
  `yard/playtests/pilot-1/` in the `yard-fixes` worktree. Their 464 card decisions with reasons
  are tallied in the notes file.
- Spot checks with `--workers 4`, using the turn-search bot T2 and T2 made fallible at epsilon 10
  (the "weaker policy"), on dev seeds 0 to 199: baselines and five content or tuning what-ifs
  (§6 gives the flags). The one finding this file leans on most was rerun on the confirm pool.
  The raw outputs are in the scratchpad under `diagc/`.

**Labels.** Each claim is **measured** (run or counted here), **inferred** (read from content,
code or logs) or a **guess**.

**What limits the numbers.**

- The pilot sample is 14 counted runs on 4 seeds. Offers and relics are keyed by seed, so a pick
  tally holds about 4 independent draws, not 15.
- My own run is one run.
- T2 wins 98% of Act 1 on Regular, so its win rate cannot show a change smaller than about 2
  points. Its HP lost per case, its turns per case, and its deaths per case can show a change.
  At 200 runs, a per-case mean HP is good to about ±1 HP on cases played more than 100 times.
- The weaker policy wins 91%. That is close to the pilots' 87%, so it is the better stand-in for
  a first-timer. It is still a bot, not one.
- T2 gives no value to a Habit in play, and it plays no Attack on half its Reeling turns. Its
  verdicts on Habits and on Reeling are not used here.

## Summary

1. **Normal cases cost nothing (measured).** Every normal case that T2 met more than 20 times
   cost it 0.0 to 2.1 HP on average and closed in 1.8 to 3.5 turns. The weaker policy lost 0.1
   to 4.3. The band is 2 to 6 HP and 3 turns. The pilots lost 0.2 to 1.8 HP per normal case.
   The +5 heal after each case is larger than what the case costs, so a normal case is a small
   Rest that also pays a card and 15 gold. The main cause is a content
   pattern, not the numbers. To meet lint 8's cap on early damage, most cases start with one
   enemy and bring the rest later on a Scene timer. A starter hand kills the lone opener on turn
   1, and a last step of "Defeat all enemies, or ..." then fills the moment it becomes current.
2. **The midpoint is free (measured).** The Jungle under the Viaduct cost 0 HP in all 199 of T2's
   runs and in all 13 pilot runs that reached it. It cost 0 HP in my run. The yard bulls that the
   lead promises never arrive. A probe brought the two bulls in when "Dot's bedroll" fills. The
   midpoint then killed T2 in 27% of runs, while a single bull cost it 0.5 HP. So its designed
   set piece has never been played, and its numbers are untested.
3. **The boss is the softest fight of the act, and the elites carry the risk (measured).** T2
   lost 6.5 to 7.3 HP to the Ragman, and the weaker policy 11.8 to 15.8. The pilots lost a
   median of 5 HP, and Opus lost 1, 5, 1 and 0. The band is 35 to 45% (25 to 31 HP), with a 13%
   death hazard that should carry two thirds of Act 1's deaths. The weaker policy instead dies
   at the elites, 5 to 6% each against a band of 3%.

   In two of the three boss cases, "Read the debts" comes before "Defeat the Ragman". Filling it
   sends the Debtors away and turns his summon into Block. For the rest of the fight he attacks
   once every three turns. One change fixes most of it: an attack instead of Block after the
   debts are read, and 140 HP. With that change the weaker policy's boss lands on the band (28
   to 31 HP, 13 to 16% deaths), and its Act 1 survival goes from 91% to 81% on the dev pool and
   from 92% to 80% on the confirm pool.
4. **The cards are judged by their symbols, not their text (inferred from the pilots' reasons).**
   An Act 1 deck takes about 8 cards, and normal fights end before a setup card pays back. So
   newcomers take what spends well (a wild, three symbols, a book) and what hits hard for the
   elites. They skip every payoff whose enabler they do not have yet. The cards that read as
   samey are the ones with one template and a different counter. The always-picks are the cheap
   cards that carry a wild and do something useful when played.
5. **The bill almost never comes due (measured).** T2 started 2.7% of its turns with a bill and
   saw 72 Reeling turns in 9,287. Players called a drink at Drunk 2 or below "free energy". A
   drink past 2 needs three drink points in one turn. When that happens, it is usually on the
   turn that ends the fight, which rule 83 never bills.

**The proposals, in §6's order.**

1. After "Read the debts", the Ragman attacks instead of blocking, and his HP is 140. Measured,
   and confirmed on a second seed pool.
2. Cut the heal after a normal case from 5 to 2, so HP carries.
3. Bring each normal case's second wave on a step's fill, not a Scene timer, sized per case.
4. Never put a second text of one case on the lead board.
5. Throw Him Out shows [boot, lips], not [boot, wild].
6. Give every payoff a floor at a starter card's rate.
7. Keep the play-or-spend choice alive during an elite's Defeat step. This needs a ruling.
8. Leave the bill's numbers, and add one Act 1 enemy that pours a drink.
9. Matchbook gives 1 Block per Paired draw.
10. Merge the cards that are one card.

## 1. Cases, enemies, elites and the boss

Act 1's bands (bible part 1 §3.3), normal cases: enemy HP 18 to 35 in the first 3 cases and 28
to 53 later, incoming 4 to 8 a turn, a single hit of 2 to 8, 4 to 7 symbols in 2 to 4 steps or a
Defeat step, Heat on turn 5, 3 turns to close, 2 to 6 HP lost, a 0.25% death hazard. Elites:
60 to 84 HP, 9 to 14 incoming, 5 to 6 turns, 20 to 30% HP (14 to 21), 3% death. Boss: 100 to 170
HP, 10 to 16 incoming, 8 to 10 turns, 35 to 45% HP (25 to 31), 13% death.

### 1.1 Every case, read and played

T2 columns are measured on dev[0..200) at the current content (mean HP lost, mean turns, the
share of closes by the Defeat way). "Pilots" is HP lost per run from `tier2-pilot-1.md`.

| Case | What it asks of the player | What a careless player loses | One obvious line? | T2: HP, turns, by kills | Pilots |
|---|---|---|---|---|---|
| Somebody's Been in Her Room (cold open) | Kill the lone Ragpicker or talk past the landlady and find the floorboard; the second Ragpicker comes up on enemy turn 1. | 0 to 5 | Yes: kill the opener on turn 1, then the Defeat way fills (about 1 starter hand in 10 closes on turn 1, inferred). | 0.4, 2.7, 21 of 66 | 0 to 1 |
| Night Court (cold open) | Kill the 8-HP Nightbird before her Whistle brings the Mack. | 4 | Yes: Jab and Jab kill her on turn 1, and the Mack never comes (played). | 2.1, 2.2, 38 of 67 | 0 to 4 |
| Fulton Street at Dawn (cold open) | Pickpocket and Mugger, 40 HP, over the 35 cap for an early case. | 0 to 7 | Mostly: kill the Pickpocket, then out-spend the Mugger, who opens with Size Up. | 1.4, 3.5, 0 | 0 to 7 |
| Down in the Wine Cellar | Six symbols in four steps while rats arrive. | 0 to 5 | Spend the lips and the two-symbol cards in order; rats bite 2. | 0.6, 2.3, 0 | 0 to 5 |
| Chalk on the Water Tower | Three Yard Bulls in a row, each opening with Lantern Up (no attack). | 0 | Yes: kill each bull as it arrives; incoming was 0, 0, 0 in my run. | 0.2, 1.9, 72 of 125 | 0 |
| Ninth Street Shakedown | Kill both (40 HP) or spend 5 boot or lips. | 0 to 4 | A mix; the Mugger opens with Size Up. | 0.5, 2.2, 86 of 148 | 0 to 4 |
| Smoke Over Tar Street | A clock: fire 2, 4, 6; six symbols; target cards are dead. | 0 to 4 | Spend fast; Duck is the only play. | 0.5, 2.3, 0 | 0 to 4 |
| Sorkin Writes Everything Down | Five symbols, mostly book, before the runner's meter of 3. | 0 to 8 | Kill each lone arrival; the Floor covers missing books. | 0.1, 2.4, 0 | 0 to 8 |
| Closing Time at the Anchor | Three boots, kill Haller, two boot or lips; his friends come at the end of enemy turn 3. | 0 | Yes: finish before turn 3 ends. | 0.0, 2.6, 0 | 0 |
| The Ashworth Study | A rival meter of 4, a cufflink worth one key, a lights-out Rewrite on turn 2. | 0 to 6 | Kill the 18-HP Butler on turn 1 and the race is off (played). | 0.6, 2.5, 0 | 0 to 6 |
| The Gray Homburg | Six symbols, rats. | 0 to 4 | Spend in order. | 0.3, 2.3, 0 | 0 to 4 |
| A Clean Pair of Hands | Five symbols; Ragpickers one at a time. | 0 to 1 | Spend in order. | 1.3, 1.8, 0 | not met |
| The Jungle Under the Viaduct (midpoint) | Talk the Buzzards off with 2 lips, find the bedroll, get out before the yard bulls. | 0 | Yes: "Not a bull" sends every Buzzard off and cancels the second, so the board is empty and "Out before dark" fills at once. | 0.0, 2.0, 196 of 199 | 0 in all 13 |
| Big Sal's Back Office (elite) | Three lips or key past the door, kill Sal behind his Goons and his 10 Block, then three lens or book. | 14 to 48, one death | No: when to hit Sal (not on his Block turns), when to kill a Goon, how much Exposed to let the Grabs stack. | 7.5, 6.9 | median about 20 |
| Twelve Dollars and a Watch (elite) | Survive a turn, three lens or key, kill the Peacoat, three boot or lips. | 3 to 62, one death | No: the Peacoat's 12 Block lasts through your next turn, so you defend on his Block turns and hit on his bare ones. | 12.2, 6.0 | 3 to 28, and one death |
| The Ragman (boss, 3 cases) | 12 symbols and a 110-HP Ragman behind 8-HP Debtors. | 0 to 24 | Fill "Read the debts" and he folds (Vault, Ledger Cage); in the Roofs, kill the Debtors he calls. | 6.5 to 7.3, 7.8 to 8.3 | median 5 |

Street cases were met in 1 or 2 of 200 T2 runs each, so the table leaves them out. They are
built the same way, with lone or staggered openers (inferred from `street.ts`).

### 1.2 Why normal cases cost nothing

Each cause below is **inferred** from the content and checked in play.

1. **Staggered arrivals empty the board.** The code comments show lint 8 forced it. Where the
   story's lineup attacked all at once, the Scene now brings the second enemy at the end of enemy
   turn 1 and the third on turn 3. Examples are the Water Tower, the Jungle, Somebody's Been in
   Her Room, Sorkin, A Clean Pair of Hands and the Anchor. Lint 8 counts the incoming of enemies
   that live. A turn-1 kill means the realised incoming is far below the band.
2. **"Defeat all enemies, or ..." closes on an empty board.** Rule 35 fills a Defeat step the
   moment it is current and no enemy is on the board. With the opener dead and the next arrival
   still a Scene intent, the last step fills with the spends. T2 closed the Jungle by that way
   196 times in 199 and the Water Tower 72 times in 125. These two cases make two thirds of
   Fork 6's one-turn closes.
3. **Three regular enemies open with no attack.** These are the Yard Bull (Lantern Up), the Mugger
   (Size Up) and the Jungle Buzzard (Swig). An arriving bull spends its first enemy turn
   blocking, so the Water Tower's three bulls never hit in a 3-turn case.
4. **The starter kills any 12 to 16 HP enemy on turn 1.** Rough Up's 9 and its Exposed make a Jab
   hit 9, which is 18 damage. Act 1's lone openers have 8 to 18 HP.
5. **The heal of 5 exceeds the loss.** The bible sized it against a 3 to 8% median loss. At about
   1 HP, each case nets +4, which is why T2 starts the boss at 68.8 of 70.

### 1.3 Elites

**Each elite asks a real question (§1.1), but its size depends on the player (measured).** The
band is 14 to 21 HP in 5 to 6 turns, with a 3% death hazard.

- T2 lost 7.5 HP at Big Sal and 12.2 at Twelve Dollars, in 6.9 and 6.0 turns: under the band.
- The weaker policy lost 25.1 and 29.2, in 8.9 and 7.8 turns, with 5% and 6% deaths: over it.
- The pilots lost about 20 at Big Sal, and both pilot deaths came at an elite.

So for a first-timer the act's risk sits at the elites, not the boss. Three findings stand out:

- **Spends die during a Defeat step (measured, and seen in play).** While "Defeat Big Sal" or
  "Defeat the Peacoat" is current, every spent symbol is lost (rules 28 and 31). T2's
  zero-progress turns are 28% at Big Sal, 25% at Twelve Dollars and 33 to 37% at the boss,
  against 0 to 2% in normal cases. In my boss fight, four turns in a row had nothing to spend
  for. On those turns the game's central choice, play a card or spend it, is gone, and every
  card is a play. Pilots noticed: "The warning about a Defeat step made spending look
  pointless at first."
- **The steps after the kill are cleanup (inferred, seen in play).** Big Sal's ledger, the
  Peacoat's "Who paid him", and the Roofs' last two steps are filled after the named enemy is
  dead. Only a Goon, a Pickpocket or two Debtors remain to hit. My Twelve Dollars ended with
  Throw Him Out's Fill 2 landing on "Who paid him", and one more boot closed it.
- **Twelve Dollars' Pickpockets do nothing (seen in play).** They alternate Jostle 4 and Duck
  Away. With any Block they cost nothing, and they never needed killing. Its opening Survive
  step makes turn 1 a fight turn with no case decision.

### 1.4 The boss

**The fight turns off when "Read the debts" fills (inferred from `boss.ts`, measured in
effect).** The on-fill effect sends every Debtor away and swaps Call in a Debt for Count It
Twice (12 Block, 1 Grit). Foreclose deals 4 per Debtor, so it then does nothing. His cycle
becomes Hooked Pole 10, nothing, Block: 10 damage every three turns. Sorkin's Vault puts the
step third and the Ledger Cage second, so most of the 110 HP is fought this way. Pilots found it
(X4: "The Ragman folds once his Debtors leave"). opus-1, opus-2 and opus-3 named "fill or hold
Read the debts" as a hardest decision. That is a real choice, but its answer is always "fill".

**The variants are uneven, and the hard one is rare (measured).** T2 met the Ledger Cage 155
times, the Vault 42 and the Roofs 2. The Roofs puts the Defeat step before "Read the debts", so
its Debtors stay all fight. It is the hardest variant, and only a slow Sorkin case (the runner
reaches the Ragman) leads there. I played the Roofs. I took 14 HP over 9 turns with the
cufflink, which turned his first summon into Hesitate, and Matchbook, which gave 6 to 8 Block a
hand.

**What the boss fight asked in play.** Turns 1 and 2 were real: two boot steps raced against
damage to the Ragman. Turns 3 to 6 were "play the most damage", with every spend lost. Turns 7
to 9 were cleanup against Debtors after he died.

## 2. What the 15 model players found

From the reports, the per-run summaries and the 464 card decisions. Players' words are quoted.

- **Easy or free.** All 13 runs that reached the midpoint lost 0 HP there. Normal cases cost 0.2
  to 1.8 HP per case. "Felt maybe too strong (whole case on turn 1)" (opus-2 on the Jungle,
  after a Hunch of 2 wilds). "Drink 1 is harmless at Drunk <= 2" (opus-2).
  Several players took drinks as "free energy". "Wild 0-costs = free spend fodder" (opus-4).
- **Where HP went.** Big Sal 1 to 48 (one death at 70), Twelve Dollars 3 to 62 (one death,
  sonnet-2's spend-limit lock, since fixed), the boss 0 to 24, and normal cases 0 to 8.
- **Where they died.** Both deaths were at elites. haiku-4 took Big Sal on day 6 with a 15-card
  deck that "could not out-damage his Heat Grit". sonnet-2's death was the old Hair of the Dog
  lock.
- **Hardest decisions.** 40 of the 45 are at an elite, at the boss, or about preparing for them
  (Rest or Study before the boss, Ashworth for the cufflink or Rest, Big Sal on day 6 or later).
  The other 5 are inside normal cases. Two of those are about a flag that changes the boss (the
  cufflink, the runner), and one is about a flag that changes nothing in Act 1.
- **Always taken, and why.** Lateral Thinking 7 of 10 ("book and wild ... draw as a fallback"),
  Jimmy 7 of 15 ("wild symbol, and large Block with Paired cards"), Haymaker 6 of 7 ("15 damage
  for the elites and the boss"), Throw Him Out 6 of 11, Cross-Reference 5 of 7 ("three
  symbols"), and Absinthe 4 of 5 ("free draw 3 with two symbols"). Matchbook was owned in 11 of
  15 runs, 9 of them as an elite's random relic.
- **Never taken, and why.** Every reason names a missing enabler:
  - Stakeout 0 of 15: "Block scales with the window, which I never built up".
  - Twist the Knife 1 of 16: "needs 4 Shaken on one target".
  - Talk Him Down 1 of 12: "Block tied to Shaken, which my deck applied rarely".
  - Combination 0 of 9: "my hand played only 2 or 3 cards a turn".
  - Low Blow 1 of 9: "I had no Grit source".
  - Canvass 0 of 6: "scry only, no payoff".
  - Coffee Royale 0 of 8: "another Drink card".
  - Make the Connection 0 of 7.
  - Every Angle 0 of 3: "needs statuses on the target".
  - Dutch Courage 0 of 4: "my Drunk was rarely above 1".
  - Mean Drunk 0 of 4.
  - Desk Sergeant's Ledger 0 of 10 at the boss: "draw 1 fewer card".
- **Confusing.** Two texts of one case on the board (7 players). Flags with no stated effect (9
  players). Read the debts' on-fill effect (10 players, now shown on the track).
- **Dead.** The optional steps' flags in Act 1, except the cufflink (opus-1: "never saw any of
  the three flags change anything"). They are read only in Acts 2 and 3, which do not exist yet.

## 3. Cards and relics

### 3.1 Cards that play the same

Each group is one template with a different counter. In a deck they play the same, so a player
chooses among them by their symbols. All groups are **inferred** from the text.

| Template | Cards | How they differ in play |
|---|---|---|
| "Gain A Block, plus B for each X" | Jimmy (Paired), Stakeout (window), Talk Him Down (Shaken), Iron Jaw (Grit), Crowd Control (enemies) | Without the counter each is Duck or worse. Only Jimmy is taken, for its wild. |
| "Draw 2, and a small rider" | Case File (starter), Cross-Reference, Lateral Thinking, Process of Elimination, Beat Him to It | Bought for symbols. The riders (an energy on a varied hand, exhaust 2, rival −2) rarely decide a turn. |
| "Scry 3 or 4, and a small rider" | Canvass, Eyes Open, Stack the Deck, Cross-Check, Dig Up Dirt, Coffee Royale | Each needs a window payoff in the deck. |
| "Deal N for each X" | Paper Trail (window), Theory (symbols in hand), Elementary (symbols in window), Every Angle (statuses), Closing In (filled steps), Burned Bridges (Exhausted), Combination (cards played) | Theory and Elementary are one card read from two places. |
| Rival answers | Cold Feet, Beat Him to It | Act 1 has 3 rival cases. |
| Optional-step fills | Off the Books, Second Opinion | Act 1's optional steps change nothing but the cufflink. |
| 1-cost Block | Duck, Walk It Off, Fire Escape, Index Cards, Inside Man, Sleeve Card | The differences are symbols and a small rider. |

The owner's complaint was "cards were too samey and not game-changing enough". The bible counts 21
game-changing uncommons. In Act 1, though, a newcomer meets them through their symbols. The
game-changers are mostly payoffs and Habits, and an 8-card act rarely brings their enablers. So
in play the set reads samey even where the texts differ.

### 3.2 Cards a player takes every time

Each reason is in the card's text. Each is **inferred**, with the evidence named.

- **Throw Him Out** [boot, wild], 2 energy: 12 damage, and Fill 1 when it kills. Against
  Haymaker (15 damage, one boot), it trades 3 damage for a wild and a Fill. A wild fits every
  step, so spent it is among the best spends in the set. Played, it is one of the two biggest
  flat hits a common or uncommon makes. The lookahead's take-minus-skip is +10.2 HP at the boss
  probe, second in part 4's table to Every Angle's +12.5. The pilots took it 6 times in 11, and
  every pass named its 2-energy cost. In my run, the two copies decided every hard fight. At
  Big Sal it killed the door Goon for Fill 2 and was spent as the third
  door symbol. At Twelve Dollars it killed the Peacoat for Fill 2 on the last step. In the boss
  fight its wild filled a step on turn 1 and closed the case on turn 9.
- **Cheap cards whose wild does the work.** These are Jimmy, Lateral Thinking, Night Owl, Cheap
  Shot and Peephole. Seventeen cards carry a wild. A wild is worth more than any one symbol to a
  player who has not built for a symbol. That undercuts the brief's "even a themed deck needs
  symbol balance".
- **Three-symbol commons for spending.** These are Cross-Reference, Index Cards and Loose Thread.
  With any two-symbol card, spending one makes a Hunch (pilot X1, 5 players). opus-2 filled the
  Jungle's optional step and all three steps on turn 1 with Case File and Loose Thread.
- **Matchbook** (common relic): 2 Block for every Paired draw. Pairs come from any deck, since a
  drawn card shares a symbol with its left neighbour about a third to half the time (guess).
  In my run it gave 4 to 8 Block on most hands, more than a Duck a turn for nothing. It was the
  relic most often owned by the pilots.

Every Angle has the lookahead's largest value (+12.5) and 0 of 3 pilot picks. It is strong for
the player who knows that Heat's Grit and the starter's Rough Up and Sweet Talk give it two or
three statuses. That gap is skill paying, not a defect.

### 3.3 Cards nobody takes in Act 1

Each reason is **inferred** from the text and matches the pilots' stated reasons.

- **Payoffs with no floor.** Stakeout (3 Block at an empty window), Talk Him Down (4 Block
  alone), Twist the Knife (Fill only at 4 Shaken), Low Blow (0 Exposed at 0 Grit), and
  Combination. Combination played first deals nothing, since rule 164 does not count itself.
  The others are Iron Jaw, Crowd Control (3 Block a single enemy), Make the Connection, Dutch
  Courage and Mean Drunk (both need Drunk). Each is worse than a starter card until its enabler
  arrives, and in Act 1 it often never does.
- **Habits.** There are 18. A Habit costs 1 or 2 energy and does nothing the turn it is played.
  In a normal case of 2 to 3 turns it pays back once or twice at most. The pilots took Con Artist
  as a boss rare, after the last fight it could matter in. They passed Eureka, Train of Thought,
  Bad Temper and Back Alley Rules every time. This is partly a symptom of §1.2: in longer
  normal cases Habits gain.
- **Drink payoffs** (Black Coffee, Mean Drunk, Dutch Courage, Hair of the Dog, Bootlegger's
  Truck), because the bill is rare (§5).

### 3.4 Archetypes

Forced to one archetype, T2 earlier won boot 95%, key 83%, lips 76%, book 73%, lens 69% (task
brief; before the run scorer's refit). By the content (**inferred**): Act 1's risk is three
fights won by damage. Bruiser has the damage. Legwork's damage (Paper Trail, Telegraphed,
Elementary) needs a window of 4 or more each turn, which costs a scry play each turn. Its
Block card (Stakeout) has the same need. So the lens deck is weakest where the act is hardest.
Scholar leans on the Floor and on "boot or lips" ways that elites do not offer.

## 4. The act as a run

- **The lead pool repeats itself (inferred; seen in play).** Five pool cases have two texts each.
  A run draws about 8 pool leads from those 10. Each case has a 62% chance that both its texts
  are drawn: C(8,2)/C(10,2) = 28/45. So about 3 of the 8 pool draws repeat a case already
  offered or closed. In my run, 2 of 6 did: the Water Tower on day 3 and the wine cellar on day
  9. Seven pilots planned around a case that was not there. A repeated text both fills a board
  slot and hides that every run sees nearly the same five cases.
- **Going cold costs little in Act 1 (inferred).** Most leads vanish. There are two
  consequences. letter_burned only stops the Ashworth Study from setting letter_found, and no
  Act 1 case reads letter_found. fire_unanswered adds a Goon to the midpoint's yard
  bulls, who never arrive (§1.1), so it changes nothing. Elites sour into harder versions. A cold
  normal lead loses a card and 15 gold.
- **Lead choice barely matters (inferred).** Normal cases cost about the same (nothing), pay the
  same, and are short. So matching the hint symbol to the deck, the leads' whole design, has no
  stakes. Two choices change the boss. The first is Sorkin: closed fast it gives the Vault,
  closed slowly the Roofs, and skipped the Ledger Cage. The second is the Ashworth route, which
  gives the cufflink. Tar Street's consequence was meant to be a third, and it does nothing
  (above).
- **Off-duty.** The pilots took Study 17 times, the Fence 12 and Rest 7, about 2.6 of 4 per run.
  opus-3 used 1. Rest is rarely needed, because a normal case heals 5 and costs about 1. The
  only real off-duty decisions were around the elites and the boss: "Rest at 43 or keep the
  day for the elite", "Study or Rest before the boss", "Rest or Ashworth for the cufflink".
  Unspent gold at the end was 119 to 379 (measured from the summaries). This build ends after
  Act 1, so some of that is saving for acts that never came.
- **The midpoint** never goes cold and is free (§1.1).

## 5. The bill as a player meets it

- **When I would drink past 2.** Only when three drink points are in one hand: Shot of Rye and a
  Drink 2 card such as Rotgut, Bathtub Gin, Sacramental Wine or Absinthe, or three Drink 1
  cards. Even then, only on the turn that ends the fight, because rule 83 never bills that
  turn. A bill of 1 costs about one card of the next hand (5 draws at 20%) and a 25% chance the
  first Attack misses. That is about what a Drink 1 card's single energy buys, so drinking past 2
  on any other turn is a coin flip. In my run the one chance came in the Ashworth Study: three
  drinks for +1 energy and a Fill 1, against a bill of 2. I stopped at 2 (played).
- **How often it comes up (measured, `drunk-verify.md`).** T2 started 2.7% of turns at Drunk 3
  or more. It won 33 encounters of 2,388 with Drunk above 2. It drew 283 Blurred cards in 46,951
  draws. Starter decks hold one drink, and an Act 1 deck adds 0 to 3, so three drink points in
  one hand are rare.
- **Is the Reeling miss felt? Not much.** At bill 1 it is a 25% chance. The answer is free: throw a
  Jab or a Needle Beer first, or play no Attack that turn. T2 lost 2.5 damage per Reeling turn
  and played no Attack on half of them. The fork's bar is 6.
- **What this means for the owner's direction.** The shape matches the owner's words: free now,
  paid next turn, and a burst that ends a fight is never paid. But "makes sense sometimes when you
  need to burst down an enemy or defend yourself" requires the "sometimes" to come up. Today the
  free line of 2, the drop of 1 a turn and the low drink density make one drink a turn free
  forever. A second drink is free until the third turn of drinking. So Shot of Rye and Bourbon
  are energy with no cost, and the bill's eight relics and cards have nothing to work on.

## 6. Proposed changes, ranked

The ranking is by how much each change moves the owner's targets, and by how sure the evidence
is. The owner's asks are abbreviated:

- **[80%]**: a first-timer survives Act 1 about 80% of the time.
- **[1 in 4]**: a first-timer wins a whole run about 1 time in 4.
- **[skill]**: an expert wins most runs.
- **[HP]**: health persists through the run.
- **[picks]**: no card is an always-pick, and none is dead.
- **[samey]**: cards are not samey.
- **[reach]**: the archetypes are within reach of one another.

The what-ifs below are T2 on dev[0..200), paired with the baseline. Item 1 also ran under the
weaker policy. They use these overrides (`--content path=JSON`, `--tuning path=value`):

- *Boss change*:
  - `enemies.ragman.pattern.actions.4.effect=[{"op":"attack","amount":7,"times":2}]`
  - `enemies.ragman.pattern.swaps` with a third swap: `read_the_debts` fills, then `foreclose`
    becomes `hooked_pole`.
  - `enemies.ragman.hp=140`
- *Jungle 1 bull* and *Jungle 2 bulls*:
  - `cases.the_jungle_under_the_viaduct.steps.1.onFill` summons 1 or 2 `yard_bull`.
  - `...scene.pattern.opener=["second_buzzard","quiet","quiet"]`
- *Water Tower*:
  - `cases.chalk_on_the_water_tower.steps.0.onFill` summons 1 `yard_bull`.
  - `...scene.pattern.opener=["quiet","quiet","bull_out"]`
- *Bulls club first*: `enemies.yard_bull.pattern.then.order=["club","lantern_up"]`. This was used
  only in the first probe, together with the boss's post-read swap at 110 HP and 2 Jungle bulls.
- *Heal 2*: `economy.healAfterCase.regular=2`.
- *Free line 1*: `--tuning drunkFree=1`.

Only item 1's weaker-policy result was rerun on the confirm pool. The others are a direction and
a size, not a tuned number.

### 1. Make the boss the act's test (boss content and two numbers)

- **Change.**
  - After "Read the debts" fills, the Ragman fights instead of hiding. Count It Twice becomes an
    attack (7 twice). His Foreclose, which counts Debtors, becomes a second Hooked Pole.
  - His HP goes from 110 to 140.
  - Keep the story line: reading the debts sends the Debtors home, and he settles it himself.
- **Evidence (measured).** Baseline T2 lost 7.3 HP in the Vault and 6.5 in the Ledger Cage. With
  the boss change it lost 18.6 (p90 30) and 15.1 (p90 25), in 9.9 and 8.4 turns, inside the 8 to
  10 band. Deaths went from 0% to 2% in the Vault and from 2% to 1% in the Ledger Cage. The win
  rate was 99% against 98%: T2 still starts the boss at 69 of 70 (proposal 2). With only the
  post-read swap and 110 HP, the losses were 10.1 and 12.1. That run is confounded: the same
  probe made the midpoint lethal, so fewer and weaker runs reached the boss. Still, it suggests
  both parts matter. The pilots' median of 5 HP is a sixth of the band.
- **Under the weaker policy (measured, T2 fallible at epsilon 10, same seeds).** This is the
  bot closest to a first-timer: it wins 91% at the current content against the pilots' 87%.
  - Baseline boss: 15.8 HP in the Vault (3% deaths), 11.8 in the Ledger Cage (1%).
  - With the boss change: 31.1 (13%) and 28.1 (13%), in 11.5 and 10.9 turns.
  - Act 1 survival goes from 91% to 81%.

  - **Confirmed on confirm[0..200).** The baseline wins 92% and the boss change 80%. The boss
    costs 29.1 HP with 13% deaths in the Vault and 28.9 HP with 16% in the Ledger Cage, in 11.4
    and 11.1 turns. The elites are unchanged: Big Sal costs 25.3 HP with 4% deaths, and Twelve
    Dollars 29.3 with 5%.

  That is the bible's boss band (25 to 31 HP, a 13% hazard) and the owner's 80%, from one
  content change, on both pools. It is the strongest single result in this file.
- **What it should feel like.** Reading the debts becomes a trade with a real answer that
  changes from fight to fight. Read early and face fewer bodies and harder hits for longer, or
  read late and fight through Debtors and a growing Foreclose. The fight lasts about 9 turns, and
  a careless player loses a third of their HP.
- **What could go wrong.**
  - The weaker policy's boss runs 11 turns, over the 8 to 10 band. If the confirm pool agrees,
    keep the attack swap and take the HP to about 125 instead of 140 (a guess).
  - For the weaker policy, the elites are already over their band: 25 and 29 HP, 5 to 6%
    deaths each, and 8 to 9 turns against 5 to 6. Together with this change, Act 1 holds about
    20% deaths, but too many of them are at the elites. Fork 7's elite HP at 80% is the matching
    lever (`forks.md`), and §1.3's dead spends are part of why elites run long.
  - The cufflink becomes worth more, which is good for the Ashworth route.
  - The Roofs, whose Defeat step comes before "Read the debts", is unchanged by the swap. It was
    played twice in 200 runs, so its difficulty is unmeasured.
- **Serves.** [80%], [skill], [1 in 4].

### 2. Let HP carry: cut the heal after a normal case

- **Change.** Heal after a case goes from 5 to 2 on Regular (Hard stays at 3, or drops to 0).
  Rest stays at 30%.
- **Evidence.** Normal cases cost T2 0.0 to 2.1 HP and the pilots 0.2 to 1.8 (measured), so each
  case nets +3 to +5. T2 starts the boss at 68.8 of 70, and the pilots at 58 to 70 (measured).
  Even a boss twice as hard kills T2 1 to 2% of the time because it enters at full HP (proposal
  1). With the boss change and a heal of 2 (measured): T2 starts the boss at 62.7 instead of 69.1.
  It loses 19.8 HP in the Vault, with 3 deaths in 39 (8%), and 14.4 in the Ledger Cage (1%). Its
  win rate stays 98%. So the heal moves where the boss finds the player, and the boss change
  moves what the boss costs. T2 is too strong for either to show in its win rate.
- **What it should feel like.** A hit taken on day 3 is still there on day 9. Rest becomes a
  choice the player makes before an elite or the boss, not a day they skip. The pilots' hardest
  decisions were already "Rest or one more case", and this makes more of them.
- **What could go wrong.** It changes the act's death rate more than any single content change.
  Do it after proposal 3, which makes normal cases cost HP, and then size the heal so that a
  normal case nets about zero. Spire's heal per fight is an Ironclad trait, not a rule for every
  class.
- **Serves.** [HP], [80%], [skill], [1 in 4].

### 3. End the "empty board" pattern in normal cases

- **Change.** Where a case staggers its enemies on a Scene timer and ends with "Defeat all
  enemies, or ...", bring the next wave on a step's fill instead (rule 138). Then the last step
  starts with someone on the board. The cases are:
  - The Water Tower: a bull when "The mark" fills.
  - The Jungle: the yard bulls when "Dot's bedroll" fills, with fire_unanswered's Goon among them.
  - Somebody's Been in Her Room: the second Ragpicker when the floorboard is found.
  - The Anchor: Haller's friends when "Through his friends" fills.

  Size the Jungle's wave between the two measured points. A guess: two bulls, the second a turn
  behind, so their Clubs alternate at 8 a turn.
- **Evidence (measured).**
  - Baseline: the Jungle closed by the Defeat way 196 times in 199 at 0.0 HP. The Water Tower
    closed that way 72 times in 125 at 0.2 HP.
  - Water Tower probe: kill-closes fell from 72 to 11, and turns rose from 1.9 to 2.6, closer to
    the band's 3. HP stayed at 0.1, because a Yard Bull's first act is Lantern Up.
  - Jungle, 1 bull on the fill: 0.5 HP, 4.5 turns.
  - Jungle, 2 bulls on the fill: 26.0 HP, 27% deaths, 8.4 turns. Two bulls in step hit 16 and 4
    Shaken every other turn. The Ducks are both the Block that answers them and the key the last
    step needs.
  - The same 2 bulls opening with Club: 37% deaths.

  So the midpoint's wave, as the story wrote it, was never played and is far over the normal
  band.
- **What it should feel like.** The last step of a normal case is a short decision under a
  shown threat: fight the arrivals or talk your way out with the cards you also need for Block.
  A careful player loses 2 to 4 HP and a careless one 6 to 10. The midpoint becomes the set
  piece its lead promises, and Tar Street's consequence, the extra Goon, finally shows up.
- **What could go wrong.**
  - Lint 8 caps incoming over turns 1 to 3. An on-fill arrival can land on turn 1 if the player
    fills fast, so the lint must read the worst arrival turn.
  - Too big a wave is lethal (the 2-bull probe), so each case needs its own measurement.
  - One-turn closes (Fork 6) should fall from 8.9% toward the 3.6% the other cases show.
- **Serves.** [skill], [HP], [80%], and the lead choice in item 4.

### 4. Stop the lead board offering one case twice

- **Change.** When rule 149 draws a day's lead, skip any lead whose case is on the board or
  already closed. In the longer run, write 3 to 5 more Act 1 pool cases. The bible's plan is 12
  Act 1 variant cases; there are 11, and 3 of them are elites.
- **Evidence.** About 3 of a run's 8 pool draws repeat a case: C(8,2)/C(10,2) = 62% per case
  (inferred). My run had 2 in 6 (measured). Seven pilots planned around the repeat.
- **What it should feel like.** Three or four different cases on the board. Each day's pick is a
  real trade among hint symbols, deadlines and boss flags. Runs differ more.
- **What could go wrong.** The pool runs out sooner, and street leads (rule 149) appear by day 8
  or 9. That is fine, but the street cases then need the same review as item 3.
- **Serves.** [skill] (routing), repeat runs that differ (BRIEF §5).

### 5. Throw Him Out loses its wild

- **Change.** Its symbols become [boot, lips], not [boot, wild]. The text stays: 12 damage, and
  Fill 1 on a kill.
- **Evidence.** The lookahead's take-minus-skip is +10.2 (measured in part 4 §13), second only to
  Every Angle, whose strength needs knowledge (§3.2). The pilots took it 6 of 11 times. My run
  turned on it in all four hard fights (§3.2). Against Haymaker it gives up 3 damage for a
  symbol that fits every step.
- **What it should feel like.** A Bruiser's card for turning a kill into progress. Strong in a
  boot deck, and a fair pick, not a must, in others.
- **What could go wrong.** Bruiser has few ways to close symbol steps (part 4 §1). If the boot
  deck's forced win rate falls, give the Fill 2 to the base card instead.
- **Serves.** [picks], [reach].

### 6. Give every payoff a floor

The rule: a payoff alone is never worse than a starter card. Its counter is the upside. The text
changes below are guesses at numbers. The principle is the pilots' stated reason for every skip.

| Card | Now | Proposed |
|---|---|---|
| Stakeout | Gain 3 Block, plus 1 for each card in your window. | Gain 5 Block, plus 1 for each card in your window. |
| Talk Him Down | Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target. | Apply 2 Shaken. Gain 2 Block, plus 2 for each Shaken on the target (6 alone). |
| Twist the Knife | Apply 2 Shaken. If the target has 4 or more Shaken, Fill 1. | Apply 3 Shaken. If the target has 4 or more Shaken, Fill 1 (fires after one other Shaken card). |
| Low Blow | Deal 4 damage. Apply Exposed equal to your Grit. | Deal 4 damage. Apply 1 Exposed, plus 1 for each Grit you have. |
| Combination | Deal 4 damage once for each card you played this turn. | Deal 4 damage once, plus once more for each card you played this turn. |
| Iron Jaw | Gain 4 Block, plus 2 for each Grit you have. | Gain 5 Block, plus 2 for each Grit you have. |

- **Evidence.** The pilots' reasons (§2) and the tallies: Stakeout 0 of 15, Twist the Knife 1 of
  16, Talk Him Down 1 of 12, Combination 0 of 9, Low Blow 1 of 9.
- **What it should feel like.** A newcomer can take an archetype's payoff on day 2 and grow into
  it. An expert still drafts the enabler first.
- **What could go wrong.** The late game, Act 3, has every enabler, and floors add to the
  ceiling. Part 4's upgrade lint (lint 13) must still pass.
- **Serves.** [picks], [reach], [samey] (a payoff that works alone plays differently from its
  template-mates).

### 7. Keep the play-or-spend choice alive during Defeat steps (needs a ruling)

- **Evidence.** T2's zero-progress turns are 25 to 37% at the elites and the boss and 0 to 2% in
  normal cases (measured). In my boss fight, four turns in a row had nothing to spend for. The
  owner's brief says "defeat the elite and also resolve the symbols", so a talk-out route around
  the elite is out.
- **Options.**
  - (a) A rule: while a Defeat step is current, spent symbols wait and are placed on the next
    symbol step when it opens.
  - (b) Content: put each elite's Defeat step last, so its symbol steps are spent under the
    elite's own attacks and the kill closes the case.
  - (c) Content: make the step after the kill a real fight. Sal's boys keep coming until the
    ledger is read, for example.

  I recommend (b) for the elites, since it needs no rule, and (c) for the boss.
- **What it should feel like.** Every turn of an elite asks which two cards the case needs more
  than the fight does. That is the game's core sentence (bible §1).
- **What could go wrong.**
  - (a) changes rule 31 and shortens elites by a turn or two.
  - (b) moves the dead spends to the end. The elite must then be killed with whatever is left,
    which may make elites harder.
- **Serves.** [skill].

### 8. Drinking: leave the numbers; add one Act 1 enemy that pours

- **Evidence.**
  - T2 bills 2.7% of its turns (measured, `drunk-verify.md`).
  - Moving the free line from 2 to 1 did not create the burst decision (measured, probe 4). T2
    simply drank less: Rotgut's play rate per draw fell from 34% to 15%, and Bathtub Gin's from
    44% to 26%. The win rate was 97% against 98%, and HP at the boss 68.5 against 68.8.
  - So the free line is not the lever. What is missing in Act 1 is a reason to be drunk that the
    player did not choose.
- **Change.**
  - Use rule 143, which Act 2's Bootlegger's Bottle was written for, in one Act 1 case. A guess:
    Two Drunks Swinging, or the Anchor, where Haller buys a round (adds 1 Drunk). Then the
    player meets the bill while learning it, and Black Coffee, Breath Mints and Hair of the Dog
    have work in Act 1.
  - Reeling's bar (Fork 3's 6 damage) is a ruling for the maintainer. Pilots should judge it,
    because T2 plays no Attack on half its Reeling turns.
- **What it should feel like.** One case in Act 1 where a player starts a turn Blurred and has to
  play around it, and later a choice to drink into it or not.
- **What could go wrong.** A pouring enemy in an early case could teach "drinking is bad" before
  the burst lesson.
- **Serves.** The owner's drinking direction (BRIEF §5.1), [picks] (the drink payoffs stop being
  dead).

### 9. Matchbook gives 1 Block per Paired draw, not 2

- **Evidence.** It was owned at the end of 11 of 15 pilot runs (9 as an elite's random relic).
  In my run it gave 4 to 8 Block on most hands of the boss fight (measured in play). Pairs come
  from any deck, so it is a Fixer relic that works for everyone.
- **What could go wrong.** Fixer's common relic loses its punch. Pairs are first on the bible's
  cut list (§10), and Matchbook may be what makes most players notice pairs at all (guess).
- **Serves.** [picks].
- **Not checked.** Matchbook was the random elite relic in 3 of the pilots' 8 seed-and-case draws
  and in mine. The draw is uniform in code (`rollRelics`), so this is probably chance. A relic
  tally from the simulation agent would settle it.

### 10. Merge cards that are one card

- **Change.**
  - Elementary becomes a different card. It is Theory with the count moved from the hand to the
    window.
  - Cold Feet and Beat Him to It become one rival card. There are 3 rival cases in Act 1.
  - Off the Books and Second Opinion become one optional-step card.
  - Stakeout and Crowd Control could leave the "Block plus per X" template for verbs the set
    lacks. A guess: a window card that plays the front window card, and a swarm card that stops
    one arrival.
- **Evidence.** §3.1, inferred from the text.
- **What could go wrong.** The pool shrinks below 100 until the replacements are written, and
  the counts in part 4 §14 and the lints move.
- **Serves.** [samey].

### Watched, not proposed

- **Hunch from one three-symbol card.** One spend of Cross-Reference, Index Cards or Loose
  Thread with any two-symbol card is a Hunch (pilot X1). Fork 2's bands pass under T2. Item 3
  removes the one-turn closes it fed in the Jungle and the Water Tower. Look again with Act 2's
  larger cases.
- **Twelve Dollars' Pickpockets and its opening Survive step.** They cost nothing and decide
  nothing. If item 7(b) reorders the elites, give the crowd a job, such as stealing a card.
- **Gold.** 119 to 379 was left unspent at the end. It carries into Act 2, which does not exist
  yet. Look again when it does.
- **Desk Sergeant's Ledger.** Every pilot passed on it (0 of 10): "draw 1 fewer card". It
  matters only after the Act 1 boss.

## 7. What this does not show, and the checks that would

- Only item 1 ran under the weaker policy, and only its weaker-policy result ran on the confirm
  pool. The other what-ifs are single dev runs. The weaker policy is a proxy for a first-timer,
  not a measurement of one. A short pilot round on the changed boss would test the proxy.
- Item 1 alone already puts the weaker policy at 80 to 81%. Items 2 and 3 each add deaths, so
  together they would overshoot. They need room, and the room is at the elites, which kill
  this player 4 to 6% of the time against a band of 3%. A workable order: make item 3's content
  change, bring the elites to their band (Fork 7's elite HP at 80%, or item 7), and set item 1's
  HP. Then size item 2's heal so that a normal case nets about zero, measuring after each step.
- Habits are underplayed by T2's leaf, so nothing here measures a Habit's worth. The Habit
  verdict in §3.3 rests on the pilots and on the length of a normal case.
- The pilots read only the manual, and offers are keyed by seed. Their pick tallies are reasons
  from about 4 independent offer streams, not rates.
