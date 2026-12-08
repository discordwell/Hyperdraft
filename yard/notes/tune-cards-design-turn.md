# tune-cards-design-turn: cards that change the shape of a turn (a design, not a build)

One of five design angles for the bold-cards step (BRIEF 5.8, 5.10, 5.11, 5.13, 5.14). This angle covers cards that
trade safety for power and change the shape of a turn:
- the order you play in
- when to clear the room, now that people who arrive during your turn wait a turn (rule 54)
- drinks, and what they cost next turn
- health as a resource
- bringing the next people in early
- an all-in turn that leaves you open

Nothing in the game changed; this file is the only thing written.

Labels:
- **measured**: run on this tree, paired by seed, with a 95% interval.
- **inferred**: my arithmetic on measured inputs or on the rules.
- **guess**: judgment.

Hard first, the expert preset first, then mid. The probe scripts and outputs are in the session scratchpad
(`.../scratchpad/turn/probe.sh` to `probe5.sh`, `cardstat.mjs`, `fightpair.mjs`, `benchpair.mjs`, the override JSON
of every arm) and are not kept; every number they gave is copied below.
The late notes (`owner-late-notes.md`, BRIEF 5.14) were read at the start and again at the end.

## 0. The short answer

Five cards and two relics. Each one prices power in something the turn already has: the next enemy turn, your
health, tomorrow's Drunk, or more people in the room.

| # | Card | Deck, rarity, type, cost | Loose text (the default) | What it does to a turn | Slot |
|---|---|---|---|---|---|
| 1 | **Throw Him Out** (rework) | Bruiser, common, Attack, 1 | Deal 9 damage. If this defeats the target, deal 6 damage to all enemies. | The finisher. Kill the last man with it and the throw lands on the people who come in, who are just in and do not act next enemy turn. | in place; Haymaker's common slot |
| 2 | **Lead with Your Chin** | Bruiser, uncommon, Skill, 0 | Gain 2 Grit. Apply 2 Exposed to yourself. | Grit now; you are Exposed through the next enemy turn. Play it first, on a quiet intent or on the turn you clear the room. | Throw Him Out's old uncommon slot |
| 3 | **Nothing to Lose** | Bruiser, rare, Habit, 1 | At the start of your turn, gain 2 Grit and apply 1 Bleeding to yourself. | Demon Form's shape priced in health: every later turn hits harder, for about 1 HP a turn that Block cannot stop. | Bad Temper's rare slot |
| 4 | **Last Call** | neutral drink, uncommon, Skill, 0 | Gain 1 energy for each enemy. The next wave comes in. Drink. | Pays for the room in energy, then brings the next people in early, while they are just in. | Beat Him to It's slot (merged into Cold Feet) |
| 5 | **Black Coffee** (rework) | neutral, common, Skill, 1 | Gain 1 energy for each Drunk you have. Your Drunk becomes 0. Draw 1 card. Exhaust. | The binge's last play: drink first, then cash the Drunk in as energy and wipe tomorrow's bill. | in place (its new job, act1-rulings 16-17) |

| Relic | Rarity | Loose text | Why an elite is risked for it |
|---|---|---|---|
| **Blackjack** | uncommon (Bruiser) | Whenever an enemy is defeated on your turn, apply 1 Exposed to all enemies. | Every kill in a crowd makes the rest of the room take half again; it chains with Throw Him Out and the multi-hits |
| **Bloody Shirt** | uncommon (neutral) | At the start of your turn, if your HP is 35 or less, gain 1 Grit. | Health becomes a resource across the act: a hurt detective grows every turn. It needs one new count, `hp` |

**What the probes found** (section 4; each card in the starting deck, the expert on Hard, dev[0..300), paired with
the census's base; fight-only rows on the same builds with today's card against the new one):
- **Nothing to Lose is the spike.** It is Demon Form's shape priced in health. At the boss the best turn goes 39.8 ->
  61.0 (+21.2 [19.1, 23.3]), damage a turn +30%, and the boss is 2.0 turns shorter. Grit reaches 8.6 by turn 6, and
  growth inside a long fight is 1.68. Fighting only, the expert's own builds kill the Peacoat on turn 4.9 and the
  Ragman's forms on turns 6.6 to 7.7: the census's targets are 4 and 6 to 7. Survival -1.3 [-5.4, 2.7]: it does not make
  Hard easier by itself.
- **Lead with Your Chin is the half-spike.** Grit 4.2 by boss turn 6 (the base 0.9), the best boss turn +9.6, the boss 1
  turn shorter. Being open costs HP in the short fights (ordinary +0.9, elites +1.7).
- **Throw Him Out is the body.** The best ordinary turn goes 19 -> 33, the largest turn in 300 runs is 147, and
  passing a case by fighting rises from 1% to 11% of ordinary fights. It beats today's Throw Him Out in every elite and
  boss form (0.84 turns sooner on the same builds).
- **Two of Nothing to Lose's versions were disproved and are recorded (2.3):**
  - Being Exposed every turn is a trap: -25 points of survival. Exposed multiplies a hit before Block takes its share.
  - A stance of Exposed on the enemy cannot spike: +7% damage. The expert already lands half its boss damage on Exposed
    enemies.
- **The weaker preset gains more** (4.3): mid's Act 1 survival goes 20% -> 42% with Nothing to Lose and 38% with
  Throw Him Out in its deck; Lead with Your Chin +4 (inside the noise). Each preset still pays clearly more than the one
  above it, and the expert-to-mid cliff narrows. With these cards in, enemy growth has to rise with them (BRIEF 5.10).
- **The leaving builds score the base's on the STAND-IN bench** (4.4), within its noise. One warning: Lead with Your
  Chin's deaths rise there, because the bench's hits are bigger and being open costs half again of a bigger hit.
- **Two more were measured on the expert (4.5).**
  - Last Call's first wording (call, then count the room) was a free 3 or 4 energy for crackers on the closing turn,
    and it shortened ordinary cases to 3.3 turns. Its text now counts the room before the call.
  - Bite the Bullet, a self-Bleeding energy-and-draw card, is dropped: -23.7 points repeatable, -9.7 with Exhaust, and
    no damage gained.
  - It also exposed **a bot defect**: the turn search prices your own Bleeding at a flat 1.5 a stack, so it played
    the repeatable card nearly three times a boss fight and stacked it on itself. Fix it in the sim, with a behaviour
    test, before any self-Bleeding card is read (4.5).

## 1. The shape of a turn in this game's rules (what these cards lean on)

- **Newcomers wait a turn (rule 54, BRIEF 5.8).** Someone who arrives during your turn, from a cleared room, a step's
  call or a card, is just in. They keep their Block, do not bleed and do not act in the next enemy turn. So the kill
  that clears the room buys a free turn against the next wave, and anything that hits the room right after that kill
  hits people who cannot hit back yet. Throw Him Out and Last Call are built on this, and it is why Lead with Your
  Chin's self-Exposed costs nothing on the turn you clear the room.
- **A kill that clears the room brings the wave before the effect goes on (rules 68, 69, 180).** After each hit the
  game removes the dead, checks victory, then brings the next wave in at once. A later part of the same card that hits
  "all enemies" works on the board as that part starts: it hits the newcomers.
- **Exposed on you is dear (measured in 2.3; the arithmetic inferred).** Exposed multiplies the hit before Block takes
  its share (rule 65). A turn you meet 15 incoming behind 12 Block costs 3 HP; Exposed, the same turn costs 10. So a
  self-Exposed card must be one enemy turn at a time, and only one at a time. Nothing to Lose's first version showed
  what it costs otherwise.
- **Your Exposed drops at the end of your own turn (rules 21, 76).** One stack you put on yourself is gone before the
  enemy acts, so "you are Exposed through the next enemy turn" is 2 stacks under today's rule. If the Exposed rule
  changes so a stack applied this turn outlasts it (BRIEF 5.8's "Exposed outlasts the turn it is applied in"), the
  self-Exposed number in Lead with Your Chin becomes 1. The intent is fixed: exactly the next enemy turn.
- **Bleeding on you is health Block cannot save, and it dies with the fight (rules 77, 97).** That makes it the right
  price for "health as a resource": Nothing to Lose's 1 a turn costs 1 HP a turn while the fight lasts and nothing
  after, so the faster deck pays less, which is the bold build's side. Stacks add, though: n stacks cost n + (n-1) +
  ... + 1, so a repeatable card that adds 3 at a time is a trap (Bite the Bullet, 4.5).
- **A drink pays now and is read next turn (rules 13, 165).** Black Coffee closes that loop on purpose, once a fight
  (Exhaust), so the bill stays real on every other turn.

## 2. The cards

Each card gives both faces in the engine's words, as core's renderer would print them, for **loose** (the default:
swingy, bold) and **extra loose** (a step further the same way). The bible's columns follow: who wants it, the
decision on the turn it is drawn, what it does to a fight when it works, when it pays, its floor and when to skip it.

### 2.1 Throw Him Out (rework): the finisher that lands on the people coming in

Bruiser, **common** (was uncommon), Attack, **1** (was 2), boot (was boot and wild). It replaces today's "Deal 12
damage. If this defeats the target, Fill 1." and takes the common slot Haymaker leaves (Haymaker goes: a flat 15 with
no way to grow, the census's first dead end).

| | loose | extra loose |
|---|---|---|
| Text | Deal 9 damage. If this defeats the target, deal 6 damage to all enemies. | Deal 10 damage. If this defeats the target, deal 10 damage to all enemies. |
| Upgraded | Deal 12 damage. If this defeats the target, deal 9 damage to all enemies. | Deal 14 damage. If this defeats the target, deal 14 damage to all enemies. |

- **Mechanic:** existing vocabulary (`damage`, V9's `targetDefeated`, `allEnemies`). No rule changes. Both parts are
  attacks from an Attack card, so Grit adds to every hit and Exposed multiplies each (rules 64, 65, 67).
- **Who wants it:** the Bruiser first, since Grit times targets is the second part. The Grifter wants it too (a room
  under Rumor Mill's Exposed takes the splash half again), and so does any deck that meets crowds: the cellar's rats,
  Big Sal's Goon, the Ragman's Debtors.
- **The decision when drawn.** Which man dies to it, and when. Hold it for the kill that clears the room, so the
  throw lands on the wave that comes in (just in: they take it and sit out the next enemy turn). Or spend it now on a
  rat to splash a crowded room. Or spend its boot. It also sets an order: soften the target with the others first,
  finish with this.
- **When it works** (inferred): with 3 Grit and three people left after the kill, loose deals 12 + 3 x 9 = 39 for 1
  energy, 57 if the room is Exposed (each hit rounds down); extra loose 13 + 3 x 13 = 52, or 76. Against the census's
  flat best turn (a median of 39 at the boss), one throw into a crowd is a turn's worth.
- **Measured** (in the starting deck, expert, Hard, dev[0..300), paired with the base; section 4 has the table): the bot
  plays it 1.5 times an ordinary fight and 3.4 times a boss fight, and spends it about 1 time in 13. Ordinary best turn
  19.3 -> 33.0 (+13.7 [12.9, 14.6]); the largest turn in 300 runs 147 (the base's 81-94); elites 0.8 turns shorter [0.6,
  1.0]; the boss 0.6 turns shorter, its best turn +5.2, but 2.5 HP dearer [1.1, 3.8]. Passing an ordinary case by
  fighting rises from 1% to 11% of fights, and ordinary HP falls 0.9 a fight [0.5, 1.3]. Ordinary length holds (3.8
  turns; one-turn closes 1.6%). Fight only, the same 40 leaving builds (each holds the card) with today's Throw Him Out
  against the new one, into every elite and boss form, 2 shuffles each (480 pairs): the largest enemy falls 0.84 turns
  sooner [0.64, 1.04] (7.2 -> 6.3), HP lost -3.1 [-3.8, -2.4], best turn 39.9 -> 49.1 (+9.2 [8.1, 10.3]); the Roofs 2.0
  turns sooner, the Peacoat's case 1.3, the Professor's 0.85. So the rework beats the card it replaces, not only an
  empty slot. Mid (4.3): survival 20.3% -> 38.3% (+18.0 [11.8, 24.2]), elites 1.5 turns shorter and 5.7 HP cheaper.
- **Pays:** now.
- **Floor:** 9 damage for 1 energy, better than Jab's 6, and a boot to spend. Never blank.
- **Skip when:** the deck already has its 1-cost Attacks and the act's leads left are single-enemy cases.
- **Owner's pick:** extra loose. The kill is still the condition, so the decision stays; the splash equal to the
  hit is the moment a crowd goes down at once, which is the owner's "pop off" without a cap.

### 2.2 Lead with Your Chin: Grit now, open through the next enemy turn

Bruiser, **uncommon**, Skill, 0, boot. New. It takes the uncommon slot Throw Him Out leaves (2.1), so the Bruiser keeps
4 commons, 6 uncommons and 3 rares. To lead with your chin is a boxer's phrase for fighting with no guard.

| | loose | extra loose |
|---|---|---|
| Text | Gain 2 Grit. Apply 2 Exposed to yourself. | Gain 3 Grit. Apply 2 Exposed to yourself. |
| Upgraded | Gain 3 Grit. Apply 2 Exposed to yourself. | Gain 4 Grit. Apply 2 Exposed to yourself. |

- **Mechanic:** existing vocabulary (`gainGrit`; `applyStatus` on the player, as the Goon's Grab already does). The
  2 stacks mean "Exposed through the next enemy turn" under today's rule 76 (section 1); if Exposed comes to outlast
  the turn it is applied in, the number is 1. Self-applied, it triggers nothing that watches for enemies' statuses
  (Mouthguard, Bad Temper's `by: enemy`).
- **No Exhaust, no cap.** It is the repeatable Grit source with a price, beside Knuckle Up's clean once a fight. Its
  price is what limits it: every play is an enemy turn at half again.
- **Who wants it:** the Bruiser (Grit times hits), and the owner's own line (Grit with multi-hits). Iron Jaw (Block
  plus 2 a Grit) is its partner: play this first, then Iron Jaw covers the Exposed it made. The Grifter wants it on
  turns its Shaken has already cut the room's hits.
- **The decision when drawn.** Play it first, so the Grit lands on every hit after. But only on a turn the intents
  are small, a turn you will clear the room (the newcomers do not act, so being Exposed costs nothing), or a turn you
  can Block enough. Otherwise spend the boot and wait. It also asks whether to finish the room this turn: Exposed is
  free if nobody is left to swing.
- **When it works** (inferred): drawn two or three times in a 9-turn boss, played twice, it is +4 Grit by mid-fight
  (+6 upgraded), against the 0.9 the expert holds at turn 6 today; on Flurry that is +12 a play.
- **Measured** (in the starting deck, expert, Hard, dev[0..300), paired; section 4): played 0.9 times a fight and
  spent 0.4. At the boss, Grit as turns 3 and 6 start is 1.9 and 4.2 (the base 0.6 and 0.9), some Grit in 97% of
  boss fights (38%), the most 20. The boss is 1.05 turns shorter [0.78, 1.31], its best turn +9.6 [7.7, 11.4] (39.7 ->
  49.3), damage a turn +2.8 [2.2, 3.4], the Ragman down 1.3 turns sooner; boss HP +0.7 [-0.7, 2.0]. The price is paid in
  the short fights: ordinary HP +0.9 [0.5, 1.3], elites +1.7 [0.6, 2.7]. Act damage +7.7 [4.7, 10.7], survival -2.7
  [-6.5, 1.1]. The largest turn in 300 runs is 123.
  Fight only, the same builds with Haymaker in its place against it: the largest enemy falls 0.61 turns sooner [0.41,
  0.80], HP +0.3 [-0.4, 1.0], best turn +5.2 [4.0, 6.4]; at Big Sal's 3-turn case it is no faster (+0.1 [-0.1, 0.3]),
  where Haymaker's flat 15 is worth as much as 2 Grit: the slot cost of a growth card in a short fight, as it should
  be. Mid (4.3): survival +4.3 [-1.5, 10.1]; the boss 1.75 turns shorter and 5.5 HP cheaper, ordinary fights 1.5 HP
  dearer.
- **Pays:** now and every turn after (Grit lasts the fight).
- **Floor:** 2 Grit for no energy in any deck with an Attack; or a boot to spend.
- **Skip when:** the deck has fewer than four Attacks, or it already loses its HP to big single hits.
- **Owner's pick:** loose. The open enemy turn is the decision: at loose it already takes the boss's best turn up by
  9.6 and reaches 4 Grit by turn 6, and the measured price lands in short fights, where it should. Extra loose (3 Grit,
  4 upgraded) makes it a play on most turns, which removes the read of the intents.

### 2.3 Nothing to Lose: a Demon Form paid in blood

Bruiser, **rare**, Habit, 1 (0 upgraded), boot and key. It replaces Bad Temper outright. Bad Temper was played in 1
fight of 4,800 (census), and its cap is one the owner named in kind. Its idea, being hurt makes you stronger, lives on
in Bloody Shirt (3.2).

| | loose | extra loose |
|---|---|---|
| Text | At the start of your turn, gain 2 Grit and apply 1 Bleeding to yourself. | Costs 0. At the start of your turn, gain 2 Grit and apply 1 Bleeding to yourself. |
| Upgraded | Costs 0. (Same text.) | Costs 0. At the start of your turn, gain 3 Grit and apply 1 Bleeding to yourself. |

- **Mechanic:** existing vocabulary (a `turnStart` trigger with `gainGrit` and `applyStatus` on the player). The
  Bleeding ticks at the next turn's start (rule 13 runs Bleeding before start-of-turn effects), then drops to 0, and
  the Habit puts 1 back: 1 HP a turn, from the second turn after it lands, that Block cannot stop.
- **Its shape is Demon Form's** (a play that makes every later turn stronger, no condition but the fight's length),
  priced in health instead of a whole turn's energy. That is this angle's trade: the bold build pays in HP, and the
  faster it ends fights the less it pays. The research's Hard Case (3 energy, 2 Grit a turn, no price) is the same
  shape priced in tempo; the builder should take one of the two for the Bruiser's rare slot, not both.
- **No cap.** Grit ends with the fight (rule 97), and the bleed is the price of every turn it runs. Nothing to farm.
- **Who wants it:** the Bruiser, and any deck with multi-hits (Flurry, Sucker Punch, Bar Brawl, Combination,
  Throw Him Out's two parts) and the owner's own line. Iron Jaw turns the Grit into Block.
- **The decision when drawn.** One energy now for a stance that pays every later turn. Is the fight long enough, and is
  my HP the thing I can spend? In a 3-turn case it is nearly a blank (2 Grit on turn 2, 4 on turn 3); at an elite or
  the boss it is the build.
- **When it works** (inferred): played on turn 1 of a 9-turn boss, it is 2 + 4 + ... + 16 = 72 Grit-turns, each a
  point on every hit that turn: about 150 to 220 damage at the expert's 2 to 3 attack hits a turn, for about 7 HP of
  bleed.
- **Measured** (in the starting deck, expert, Hard, dev[0..300), paired; section 4): played in 98% of boss fights and
  spent almost never there. **The boss: best turn 39.8 -> 61.0 (+21.2 [19.1, 23.3])**, the census's median target of 60;
  damage a turn 20.9 -> 27.2 (+6.3 [5.7, 6.9], +30%); 9.2 -> 7.25 turns (-2.0 [-2.3, -1.7]); the Ragman down on turn 6.7
  instead of 9.0 (the target's 6 to 7); boss HP +1.2 [-0.1, 2.5]. Grit as boss turns 3 and 6 start: 2.4 and 8.6 (the
  base 0.6 and 0.9), the most 30. Growth inside a long fight (turns 7-8 over 1-2, elite and boss fights of 8+ turns):
  1.68, with turns 5-6 at 2.2 times turns 1-2 (the base 1.15). Elites 0.6 turns shorter, best turn +5.8, HP +1.8 [1.0,
  2.6]. The largest turn in 300 runs is 141. Survival -1.3 [-5.4, 2.7] and act damage +7.3 [4.5, 10.1]: the bot plays it
  in half of the ordinary fights too, where 2 or 4 Grit does not pay its energy and bleed (ordinary HP +0.6 [0.2, 1.0]).
  A player who saves it for elites and the boss keeps the long-fight gain and drops most of that cost. Fight only, the
  same builds with Bad Temper in its place against it: the largest enemy falls 2.39 turns sooner [2.11, 2.67] (8.1 ->
  5.7), the Peacoat 7.7 -> 4.9, the Ragman's forms 9.3 -> 6.6, 9.9 -> 6.6 and 11.2 -> 7.7, best turn 38.1 -> 52.5, HP
  -0.8 [-1.6, 0.0]. Mid (4.3): survival 20.3% -> 42.0% (+21.7 [15.3, 28.0]), the boss 2.1 turns shorter and 3.7 HP
  cheaper, its best turn 30.9 -> 51.8.
- **Pays:** from the next turn on, more every turn.
- **Floor:** any deck with an Attack deals more each turn. Its only bad case is a short fight where 1 energy mattered.
- **Skip when:** the deck wins its fights in three turns and takes no elites.
- **"Now I want to ...":** "Now I want the long fights: I take the elite, and I stop blocking the last few points."
- **Owner's pick:** loose. At loose it already reaches the census's targets at the boss (best turn 61, the Ragman on
  turn 6.7, growth 1.7) from one card; extra loose at 0 cost and 3 a turn upgraded is for the owner's second tuning to
  feel, and would need enemy growth to match.

**Two earlier versions were measured and dropped** (each in the starting deck; expert, Hard, dev[0..300), paired with
the base):
- **v1, the Wrath stance as a Habit:** "Apply 1 Exposed to all enemies and 2 Exposed to yourself. At the start of your
  turn, apply 1 Exposed to all enemies and 1 Exposed to yourself." Survival -25.3 points [-30.7, -20.0], act damage
  +19.5, boss HP +12.2 [10.6, 13.8], boss damage a turn unchanged (-0.05 [-0.59, 0.50]). The bot played it in 92% of
  boss fights (34.4 HP and 76 deaths in those 268). Why (inferred from the runs): Exposed multiplies the hit before
  Block (section 1), so being Exposed every turn costs a Block deck far more than half again. The damage side was
  smaller than it looks: only about 78% of the hits landed Exposed (people who arrive mid-turn come in un-Exposed, rule
  54; on the turn it lands, the first attacks come before it), against 48% today, so about +12% a turn, and attack plays
  a boss turn fell from 1.73 to 1.59 (measured). A competent player would not hold it at the boss, so the card was a
  trap, and the bot falling in it is no reason to keep it.
- **v2, the stance priced in blood:** "Apply 1 Exposed to all enemies. At the start of your turn, apply 1 Exposed to
  all enemies and 1 Bleeding to yourself." Survival -4.7 [-8.6, -0.8], boss HP +4.2 [3.0, 5.3], boss damage a turn
  +1.5 [1.0, 1.9] (+7%), best turn +2.3, the boss 0.75 turns shorter. **A stance of Exposed cannot spike here**: at the
  boss the expert's hits already land Exposed for about half their damage, so making every turn Exposed adds about a
  tenth. Exposed is a multiplier the deck already has; growth has to come from a number that climbs.

### 2.4 Last Call: bring the next people in while they cannot hit back

Neutral drink, **uncommon**, Skill, 0, boot and lips. It takes the slot freed when Beat Him to It is merged into
Cold Feet (act1-rulings item 16: the same template, a meter and a draw). Drinks become nine; the bible's eight is a
guideline (BRIEF 5.14, item 5).

| | loose | extra loose |
|---|---|---|
| Text | Gain 1 energy for each enemy. The next wave comes in. Drink. | Gain 1 energy for each enemy, plus 1. The next wave comes in. Drink. |
| Upgraded | Gain 1 energy for each enemy, plus 1. The next wave comes in. Drink. | Gain 1 energy for each enemy, plus 2. The next wave comes in. Drink. |

The order of the parts is the design (rule 68): the energy counts the room before the call. The first version counted
after it, and the probe below shows why that was wrong.

- **Mechanic: new, and worth a rule.** The `call` operation (rules 138, 176) is allowed in a card's text today only
  through a step's on-fill. It joins the card slot (core `OPS_ALLOWED_IN.card`). Rule 176 gains "or when a card calls
  it". Rule 54 already makes anyone who arrives during your turn just in (the arrivals step listed "anyone a card
  brings"). A card's call is the player's own choice, so it is not held to ruling 14's one wave a turn; that rule is
  about waves on their turns. While the card is in hand it shows who it would bring, as a tell does (rule 179), so the
  gamble is a choice and not a blind draw. That is an observation field: the client's ask is "a card that calls shows
  the next wave's people and count, with rule 55's cap, on the card face and its tooltip". With no wave left it brings
  nobody and still pays for the room. The engine already runs it: a smoke run (8 seeds) with it in the starting deck
  played 19 times in 64 fights, no error.
- **Who wants it:** any deck with a big turn. Crowd decks most: Bar Brawl, the new Throw Him Out, Con Artist with
  statuses to all. A cracker gets less: on the turn its case closes, it pays only for the room already there.
- **The decision when drawn.** Bring them in now, while they cannot act next enemy turn, and spend the energy killing
  them? Or hold it, because the room cannot take more people and tomorrow's Drunk. In an ordinary case it lets a
  fighting deck pass by fighting on its own schedule instead of the last wave's turn 4 or 5. In an elite or boss case
  the last wave still comes back whenever the room is cleared (rule 182), so calling there adds bodies for good: only a
  crowd deck wants that.
- **When it works** (inferred): a room of two pays 2 energy for no card's cost, and the two who come in cannot hit back
  next enemy turn. With Throw Him Out the same turn: kill the last man and the throw lands on the wave the room-clear
  brings; Last Call then pays for that room and brings the wave after it.
- **Measured, first version** ("The next wave comes in. Gain 1 energy for each enemy. Drink.", in the starting deck;
  expert, Hard, dev[0..300), paired): survival -2.0 [-6.0, 2.0], act damage -4.5 [-7.5, -1.5]. Ordinary fights got
  0.46 turns shorter (3.76 -> 3.30 [-0.51, -0.41]) and 1.7 HP cheaper; elites got 2.5 HP dearer [1.4, 3.5] and the boss
  1.6 [0.3, 2.9]. The bot spent it three times as often as it played it (2,238 to 727). Why (inferred): played on the
  turn a case closes, the call counts the people it brings for energy, and they never act, because the case closes
  first and a drink on the last turn is never read. So it was a free 3 or 4 energy for crackers, and it shortened
  ordinary cases toward the owner's "blitz" (the target is a mean of 3.3 to 3.7 turns). In elites and at the boss,
  calling the returning wave only added bodies. Counting the room before the call takes the crackers' free energy away.
  A fighting deck keeps what the card is for: people who come in, cannot act, and can be killed. The reordered text is
  not yet measured. The builder's probe is ordinary turns (mean at least 3.3) and elite HP.
- **Pays:** now; the Drunk is read next turn.
- **Floor:** 1 energy for each enemy already there, a Bourbon in a room of two, and a boot or lips to spend.
- **Skip when:** the deck has no turn that wants 2 more energy, or it Blocks for a living and more people only hurt.
- **Owner's pick:** loose. Its fun is the read of the room; at extra loose the energy is good enough to call a crowd
  in blind. Of the five, it is the one I am least sure of: the measured first version helped crackers more than
  fighters, and the fix is reasoned, not measured.

### 2.5 Black Coffee (rework): the binge's last play

Neutral, **common**, Skill, 1 (0 upgraded), key, Exhaust. Today: "Your Drunk becomes 0. Draw 1 card. Exhaust.", taken
0 of 83 times offered and the census's -2.7 HP forced in. The act1-rulings (item 16-17) and ruling 21 ask for a new
job. This is it: it turns the Drunk you ran up into energy now, and wipes tomorrow's bill.

| | loose | extra loose |
|---|---|---|
| Text | Gain 1 energy for each Drunk you have. Your Drunk becomes 0. Draw 1 card. Exhaust. | Gain 1 energy for each Drunk you have, plus 1. Your Drunk becomes 0. Draw 2 cards. Exhaust. |
| Upgraded | Costs 0. (Same text.) | Costs 0. (Same text.) |

- **Mechanic:** existing vocabulary (`gainEnergy` scaled by the `drunk` count, `setDrunk`, `draw`). The renderer
  prints a count of 1 per unit as "Gain energy equal to your Drunk", which is fine.
- **Loops:** Exhaust stays in both tunings. It is the one cap here with a real job: bible part 4 §0's loop finder
  found Black Coffee with any energy drink looping when it reset Drunk and drew the drink back. Once a fight, the bill
  stays real on every other turn (the owner, BRIEF 5.3: "pay, play now, pay later").
- **Who wants it:** the drinker (Bourbon, Rotgut, Bathtub Gin, Absinthe, Last Call), Gin Mill (its Drunk 5 at the
  start is 4 energy on turn 1, once), Dutch Courage (read the Drunk for Grit first, then cash it), and a deck that meets
  the Jungle Buzzard's pour.
- **The decision when drawn.** Binge first, coffee last. How deep do I drink this turn, given that the coffee will pay
  for every point of it? Or keep it for the turn the boss's room comes back. The order is the skill: a drink played
  after the coffee is read next turn.
- **When it works** (inferred): Rotgut (+2, Drunk 2), Absinthe (draw 3, Drunk 4), Bourbon (+2, Drunk 5), Black Coffee (1
  energy, +5, Drunk 0): 3 + 2 + 2 - 1 + 5 = 11 energy in one turn, and the next turn reads nothing. That is the
  breaks-the-game-a-little turn for a drinking deck, and it needs the drinks in hand, so it is rare.
- **Not probed.** In the starting deck it reads nothing: the starter holds one drink (Shot of Rye), so the coffee
  cashes 1 Drunk at most. The probe that reads it is a forced drinking build (prefer every drink, Black Coffee and Gin
  Mill; fight-only into the elites and the boss), which needs its own run; the engine path is today's (`gainEnergy` on
  the `drunk` count, then `setDrunk`), so nothing new can break.
- **Pays:** now, once a fight.
- **Floor:** a 1-cost cycle that also clears an enemy's pour or Gin Mill (0-cost upgraded). Poor, not blank.
- **Skip when:** the deck holds two drinks or fewer and no Gin Mill.
- **Owner's pick:** extra loose. The binge is already the rare case; making its payoff bigger is pure upside to
  the "break the game a little" feeling, and the Exhaust keeps the bill on every other turn.

## 3. The relics

Elites are where a strong player risks HP for relics (BRIEF 5.2; ruling 23: an elite's relic is a choice of two and
must be worth its fight). Both relics below make a risky line stronger, so they are for the player who chose risk.

### 3.1 Blackjack (uncommon, Bruiser)

| | loose | extra loose |
|---|---|---|
| Text | Whenever an enemy is defeated on your turn, apply 1 Exposed to all enemies. | Whenever an enemy is defeated on your turn, apply 2 Exposed to all enemies. |

- **Mechanic:** existing (V25's `enemyDefeated`, which fires after rule 69 settles, so newcomers a cleared room
  brought are on the board and get it). At extra loose the 2 stacks outlast the enemy turn, so the next turn starts
  with the room still Exposed.
- **What it does:** each kill in a crowd makes the rest of the room take half again, the newcomers included, while
  they are just in. Throw Him Out's kill exposes the room before its splash; Bar Brawl's first round of kills exposes
  the second round. Con Artist pays 3 to each enemy for each kill.
- **Farming:** none. Exposed is in-fight and ends with it (rule 97), so a room that keeps sending rats pays nothing
  that lasts.
- **Slot:** in the Bruiser's relic tier beside Lead Pipe. If the relic count must hold, it replaces Mouthguard (3
  Block when an enemy applies a status: a number that does not grow).
- **Owner's pick:** loose. The chain already pops; 2 stacks mostly matter the turn after, which is quieter.

### 3.2 Bloody Shirt (uncommon, neutral)

| | loose | extra loose |
|---|---|---|
| Text | At the start of your turn, if your HP is 35 or less, gain 1 Grit. | At the start of your turn, if your HP is 35 or less, gain 2 Grit. |

- **Mechanic: new, small, worth it.** One count, `hp` (the player's HP now), for the condition "if your HP is 35 or
  less" (`compare` on `hp`, atMost 35). Max HP is 70 everywhere (rule 98), so the number is half of it; if a relic
  ever changes max HP, the text says "half your max HP" instead.
- **What it does:** a detective who is hurt grows every turn, a Demon Form at half health. HP lost in Act 1 becomes
  a resource until the boss, and the full heal between acts (BRIEF 5.14, item 1) makes it a resource you can spend.
  Rest becomes a real choice against it. With Nothing to Lose it is the payoff of playing hurt.
- **Farming:** none. Grit ends with the fight. The risk is the run: playing low is how runs die, which is the point.
- **Not a narrow condition in the owner's sense.** It is a state the player steers into, as Spire's Red Skull is,
  not a set of conditions that must line up.
- **Bots:** the run policy would need a refit to value staying low (Rest against the relic). Until then, read it in
  fights.
- **Owner's pick:** extra loose. Being low is already the price; 2 Grit a turn makes the comeback felt.

## 4. The probes (measured)

**What was probed.** The three cards I think strongest, each as a content override (`--content cards.<id>=...`) on
an existing card's id, and put in the starting deck (`--card <id>`) so every run holds it from day 1. That is an upper
bound on a card met at its rarity, and it reads the card's effect, not the run policy's taste for it. The run policy
values a card by its id, so no reward-pick number below says anything about whether the expert would take the card
when offered; that needs a refit (about 40 minutes), and these cards are a design, not content. Ids used: Throw Him
Out on its own id, Lead with Your Chin on `haymaker`, Nothing to Lose on `bad_temper`.

Bases: the census's own runs (`out/tdc/expert-hard.json`, `mid-hard.json`; Hard, dev[0..300)), which this tree
replays identically (checked: the first 8 seeds give the same builds). Every row is paired by seed with its base.
Fight-only rows play the same 40 leaving builds of the arm into every elite and boss form (2 shuffles, 70 HP, day 11,
fight only: `sim:damage fight`), once with today's card on that id and once with the new one, paired by build, shuffle
and case. The bench rows use `sim:bench` (dev[0..40), the STAND-IN bench, the expert playing).

### 4.1 Whole runs, the expert preset (Hard, dev[0..300), 300 pairs, B - A with 95% intervals)

| arm (in the starting deck) | survival (points) | act damage | ordinary HP a fight | elite turns | elite HP | boss turns | boss HP | boss damage a turn | boss best turn | largest turn of 300 runs | growth t7-8 / t1-2 | Grit as boss turn 6 starts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| base (91.7%, 73.2 HP) | | | 7.4 | 4.95 | 8.0 | 9.2 | 20.8 | 20.9 | 39.8 | 94 | 1.15 | 0.9 |
| Throw Him Out | +2.3 [-1.3, 6.0] | -2.2 [-5.1, 0.7] | -0.9 [-1.3, -0.5] | -0.8 [-1.0, -0.6] | +0.1 [-0.8, 1.0] | -0.6 [-0.9, -0.3] | +2.5 [1.1, 3.8] | +2.6 [2.0, 3.1] | +5.2 [3.8, 6.5] | 147 | 1.01 | 0.9 |
| Lead with Your Chin | -2.7 [-6.5, 1.1] | +7.7 [4.7, 10.7] | +0.9 [0.5, 1.3] | -0.4 [-0.6, -0.2] | +1.7 [0.6, 2.7] | -1.05 [-1.31, -0.78] | +0.7 [-0.7, 2.0] | +2.8 [2.2, 3.4] | +9.6 [7.7, 11.4] | 123 | 1.54 | 4.2 |
| **Nothing to Lose (v3)** | -1.3 [-5.4, 2.7] | +7.3 [4.5, 10.1] | +0.6 [0.2, 1.0] | -0.6 [-0.8, -0.4] | +1.8 [1.0, 2.6] | **-2.0 [-2.3, -1.7]** | +1.2 [-0.1, 2.5] | **+6.3 [5.7, 6.9]** | **+21.2 [19.1, 23.3]** | 141 | **1.68** | **8.6** |
| Nothing to Lose v2 (dropped) | -4.7 [-8.6, -0.8] | +8.4 [5.8, 11.1] | +0.3 [-0.1, 0.6] | -0.3 [-0.5, -0.1] | +2.4 [1.5, 3.2] | -0.75 [-0.98, -0.51] | +4.2 [3.0, 5.3] | +1.5 [1.0, 1.9] | +2.3 [1.1, 3.5] | 110 | 1.24 | 0.7 |
| Nothing to Lose v1 (dropped) | -25.3 [-30.7, -20.0] | +19.5 [16.6, 22.4] | +0.5 [0.1, 0.8] | -0.1 [-0.3, 0.1] | +3.9 [2.9, 5.0] | -1.0 [-1.3, -0.75] | +12.2 [10.6, 13.8] | -0.05 [-0.59, 0.50] | +1.5 [0.2, 2.8] | 100 | 1.16 | 0.8 |

Whether the bots play them (plays and spends a fight, the expert, from the same runs):

| card | ordinary: plays / spends | elite | boss | fights it was played in, boss |
|---|---|---|---|---|
| Throw Him Out | 1.53 / 0.07 | 1.79 / 0.01 | 3.42 / 0.17 | 298 of 299 |
| Lead with Your Chin | 1.16 / 0.18 when played (spent 0.68 a fight when not) | 1.33 / 0.11 | 1.88 / 0.50 | 272 of 292 |
| Nothing to Lose (v3) | played in 842 of 1,740 | 313 of 355 | 290 of 297 | 98% |

Reading (inferred):
- **Nothing to Lose v3 is the spike the census asks for.** From one card the boss's best turn reaches the target
  median (61 against 60), the Ragman falls on turn 6.7 (target 6 to 7) and damage on turns 5-6 is 2.2 times turns 1-2.
  Its price lands where it should: the ordinary and elite rows pay a point or two of HP, because the bot plays it in
  short fights too.
- **Lead with Your Chin is the half-spike**: Grit 4.2 by boss turn 6 and +9.6 on the best boss turn, paid for in
  short fights where being open costs more than the Grit returns.
- **Throw Him Out is the body**: the best ordinary turn nearly doubles (19 -> 33), elites go 0.8 turns faster, and it
  carries no growth of its own (1.01), as a common should. It is the only one of the three whose act damage does not
  rise (-2.2 [-5.1, 0.7]).
- **None of the three makes Hard easier for the expert by itself in whole runs** (every survival interval spans 0),
  while each adds damage. That is the shape BRIEF 5.10 asks for before enemy growth: the build gets bolder, and the
  act's difficulty is set afterwards by the enemies.
- **A self-Exposed stance is a trap at any number (v1)**, and an Exposed stance cannot spike in this game, because
  the expert already lands half its boss damage Exposed (v2). Growth has to come from a number that climbs (v3).

### 4.2 Fight only: the new card against the card on its id today

The expert plays the arm's 40 leaving builds into every elite and boss form, 2 shuffles each: 480 pairs.

Turn the case's largest enemy fell (B - A), HP lost by then, best turn. "Today's card" is Throw Him Out as it is,
Haymaker for Lead with Your Chin, and Bad Temper for Nothing to Lose.

| new card vs today's | all six forms: kill turn | HP | best turn | Big Sal | the Peacoat | the Professor | the Cage | the Vault | the Roofs |
|---|---|---|---|---|---|---|---|---|---|
| Throw Him Out (new vs old) | 7.2 -> 6.3, -0.84 [-1.04, -0.64] | -3.1 [-3.8, -2.4] | 39.9 -> 49.1 | 3.0 -> 2.8 | 6.4 -> 5.2 | 6.4 -> 5.6 | 8.1 -> 7.8 | 8.7 -> 8.3 | 10.4 -> 8.4 |
| Lead with Your Chin vs Haymaker | 7.2 -> 6.6, -0.61 [-0.80, -0.41] | +0.3 [-0.4, 1.0] | 40.5 -> 45.7 | 3.3 -> 3.4 | 6.2 -> 5.7 | 6.7 -> 6.3 | 8.3 -> 7.6 | 9.2 -> 7.7 | 9.7 -> 9.1 |
| **Nothing to Lose vs Bad Temper** | **8.1 -> 5.7, -2.39 [-2.67, -2.11]** | -0.8 [-1.6, 0.0] | **38.1 -> 52.5** | 3.5 -> 3.2 | **7.7 -> 4.9** | 6.8 -> 5.3 | **9.3 -> 6.6** | **9.9 -> 6.6** | **11.2 -> 7.7** |

Reading (inferred): Nothing to Lose brings the expert's own builds to the census's kill targets (the Peacoat in 4, the
Ragman in 6 to 7) within a turn: the Peacoat at 4.9 and the Ragman's three forms at 6.6, 6.6 and 7.7, with the best boss
turn 59 to 71 by form. Lead with Your Chin beats Haymaker by about half a turn in the long fights and is no faster at
Big Sal's 3-turn case (+0.1 [-0.1, 0.3]), where Haymaker's flat 15 is worth as much as 2 Grit; that is the slot cost in
a short fight. Throw Him Out is better than today's card everywhere, most in the crowded cases (the Roofs, the
Peacoat's, the Professor's).

### 4.3 Whole runs, the mid preset (Hard, dev[0..300), 300 pairs; base 20.3% survival, 123.2 act damage)

| arm (in the starting deck) | survival (points) | act damage | ordinary HP | elite turns | elite HP | boss turns | boss HP | boss damage a turn | boss best turn | largest turn |
|---|---|---|---|---|---|---|---|---|---|---|
| Throw Him Out | +18.0 [11.8, 24.2] (38.3%) | -4.3 [-7.6, -1.0] | -1.7 [-2.3, -1.0] | -1.5 [-1.9, -1.1] | -5.7 [-7.9, -3.5] | +0.1 [-0.5, 0.7] | +2.4 [-0.5, 5.4] | +2.5 [1.6, 3.3] | +4.9 [2.4, 7.3] | 147 |
| Lead with Your Chin | +4.3 [-1.5, 10.1] (24.7%) | -0.6 [-3.6, 2.4] | +1.5 [0.8, 2.1] | -1.2 [-1.6, -0.7] | -0.5 [-3.1, 2.2] | -1.75 [-2.42, -1.07] | -5.5 [-8.3, -2.8] | +3.1 [1.9, 4.2] | +6.9 [3.7, 10.1] | 110 |
| Nothing to Lose (v3) | **+21.7 [15.3, 28.0] (42.0%)** | -5.1 [-8.1, -2.0] | -0.6 [-1.2, -0.0] | -1.9 [-2.3, -1.5] | -5.6 [-7.6, -3.5] | -2.1 [-2.6, -1.6] | -3.7 [-6.0, -1.5] | +7.8 [6.6, 9.1] | +21.0 [17.5, 24.4] | 135 |

Reading (inferred): the cards help mid far more than the expert: mid's survival doubles with Nothing to Lose or
Throw Him Out in its deck, while the expert's moves inside the noise. Mid deals 15 a turn at the boss and the expert 21,
so a card that adds damage is a larger share of mid's turn, and mid's long elite fights (7 turns) are where both cards
pay. Each weaker preset still pays clearly more (mid 42% against the expert's 90% with Nothing to Lose in both decks),
and the gap narrows toward the census's "without the cliff" (mid at 60-75% of the expert; 22% today, 47% here). Two
cautions: a card in mid's starting deck is a card mid would not always take or play well, and these arms say nothing
about enemy growth, which is what keeps Hard at the owner's verdict once player power rises.

### 4.4 The builds that took them, on the STAND-IN bench

The expert's runs on Hard, dev[0..40); ten harder fights from 70 HP, the expert playing 2 shuffles each; paired by run
seed with the census's bench of the base (-24.7 [-29.1, -20.3]).

| arm (in the starting deck) | builds | bench value | paired B - A | the Peacoat's fight: HP, deaths | Big Sal's | the Cage |
|---|---|---|---|---|---|---|
| base | 37 | -24.7 | | 49.7, 31 of 74 | 22.9, 5 of 74 | 32.2, 3 of 74 |
| Throw Him Out | 39 | -23.4 | +1.5 [-0.4, 3.4] over 37 | 50.7, 29 of 78 | 21.2, 3 of 78 | 31.4, 2 of 78 |
| Lead with Your Chin | 38 | -25.7 | -1.4 [-3.6, 0.8] over 36 | 52.6, 34 of 76 | 24.5, 10 of 76 | 30.9, 7 of 76 |
| Nothing to Lose (v3) | 37 | -23.1 | +1.7 [-0.1, 3.4] over 37 | 45.9, 25 of 74 | 21.4, 4 of 74 | 32.1, 3 of 74 |

Reading (inferred): every arm is inside the bench's noise; Nothing to Lose and Throw Him Out lean up, and Nothing to
Lose takes 6 fewer deaths at the Peacoat's fight. Lead with Your Chin's deaths at Big Sal and the Cage rise
(10 and 7 against 5 and 3): the bench's hits are 1.25 to 1.5 times Act 1's, and being open costs half again of a
bigger hit. That is a warning for Acts 2 and 3, where hits grow (BRIEF 5.10's enemy growth): its self-Exposed price
grows with them, so its Grit must be re-read there, and extra loose's 3 Grit may be where it belongs once hits are
Act 2's.

### 4.5 Two more cards, measured on the expert only (Hard, dev[0..300), in the starting deck, 300 pairs)

Bite the Bullet was a sixth card for "health as a resource": neutral, uncommon, Skill, 0, boot, "Gain 2 energy. Draw 2
cards. Apply 3 Bleeding to yourself." (upgraded: draw 3), in Crowd Control's slot. It is dropped (below). Last Call's
first version is the one the reordered text in 2.4 replaces.

| arm | survival | act damage | ordinary HP / turns | elite HP / turns | boss HP / turns | plays / spends (all fights) |
|---|---|---|---|---|---|---|
| Bite the Bullet, repeatable (no Exhaust) | **-23.7 [-29.2, -18.1]** | +29.4 [26.2, 32.6] | +2.6 [2.2, 3.0] / -0.08 | +5.7 [4.6, 6.8] / -0.38 | +8.9 [7.4, 10.5] / -1.30 | 3,157 / 267 |
| Bite the Bullet with Exhaust | **-9.7 [-14.3, -5.0]** | +21.2 [18.2, 24.3] | +1.9 [1.5, 2.3] / -0.08 | +6.2 [4.9, 7.5] / -0.07 | +3.8 [2.5, 5.1] / -0.41 | 1,996 / 164 |
| Last Call, first version (call, then count) | -2.0 [-6.0, 2.0] | -4.5 [-7.5, -1.5] | -1.7 [-2.1, -1.3] / -0.46 | +2.5 [1.4, 3.5] / +0.24 | +1.6 [0.3, 2.9] / +0.02 | 727 / 2,238 |

**A bot defect, found by Bite the Bullet** (measured, then read from the code): the bot played it 2.7 times a boss
fight, and 80 runs died at the boss. Each play adds 3 Bleeding on top of what is left, so three plays can stack 6 to 8
(inferred), which is 21 to 36 HP over the next turns (rule 77: n stacks cost n + (n-1) + ... + 1). The turn search
prices your Bleeding at a flat 1.5 HP a stack at its leaf (`eval.ts`, `playerStatus.bleeding`), so it sees 9 to 12. No
competent player stacks 8 Bleeding on himself for cards; per this run's rules that is a bot defect, to be fixed in the
sim with a behaviour test, not by tuning the card around it. The fix: price the player's Bleeding as its triangular sum
over the turns the fight has left, as the leaf already caps an enemy's statuses by its life (`enemyStatusValue`). The
test: with 6 Bleeding on you and 6 or more turns left, the leaf costs 21 HP; with 2 turns left, 11. Until it is fixed,
no number for a self-Bleeding card is to be trusted at the expert. Nothing to Lose's 1 a turn decays as fast as it
comes, so it never stacks past 1 and is priced right.

Reading (inferred): **Bite the Bullet is dropped**, not fixed. With Exhaust the bot cannot stack it, and it still costs
9.7 points: it plays it on turn 1 of nearly every fight (1.0 a fight), pays about 6 HP each time, and its boss damage a
turn does not move (-0.2 [-0.7, 0.3]). Two energy and two cards are not a multiplier, so a price paid every fight buys
nothing that grows. A competent player would hold it for the turn that ends a fight, but a card whose right play is
"almost never" is the dead card the owner complains of. Health as a resource stays in this design through Nothing to
Lose's 1 HP a turn, which buys growth, and Bloody Shirt, which pays for being hurt. Crowd Control's slot is left to the
other designers.

## 5. Caps on this angle: verdicts

BRIEF 5.10 overrules a cap kept only for safety. A cap stays only with another job: a true infinite, anti-farm
(nothing earned in a fight outlives it), or readability. Verdicts for the caps my cards touch:

| Cap | Verdict | Its job, if it stays |
|---|---|---|
| Mean Drunk "if you have 3 or fewer Grit" | **Remove** (loose and extra loose). A drink is already priced by tomorrow's misses and refused at 10; Black Coffee cashing the Drunk once a fight does not change that. | none |
| Bad Temper "if you have 4 or fewer Grit" | **Replaced** by Nothing to Lose in its slot. If it is kept instead, remove the cap: `by: enemy` already stops it feeding itself (triggerFeedsItself). | none |
| Lead Pipe "if you have 3 or fewer Grit" | **Remove.** Throw Him Out and Blackjack make kills worth more, and Grit ends with the fight. If a stall probe shows a room of rats farmed for Grit, the fix is anti-farm, not a cap: kills of people a summon or a Scene brought do not count. | anti-farm only if the stall probe finds a farm |
| Constraint 22 (ruling 13: nothing grows you without limit in a fight) | **Rewrite** to: "Nothing earned in a fight outlives it, no card or relic heals by the turn or by the kill without limit, and rule 160 ends a true infinite." | anti-farm and the true infinite |
| Thermos "up to 3" | **Remove.** Banking energy for the all-in turn is this angle's own play, it ends with the fight, and every turn spent banking costs HP. A stall probe watches for a bot that banks for its own sake; that would be a bot defect, since the bank pays nothing that lasts. | none |
| Black Coffee's Exhaust | **Keep** in both tunings: the loop finder's Black Coffee loop with any energy drink (bible part 4 §0). | a true loop |
| Under the Table's Exhaust, Prize Belt's "spend limit 2 or less", 30 plays a turn | **Keep**: each guards a loop the loop finder found or a true infinite. | true loops |
| Drunk refused at 10 | **Binding** (the owner, BRIEF 5.3). | the owner's rule |
| Knuckle Up's Exhaust | **Keep at loose**, so it is the clean once-a-fight Grit beside Lead with Your Chin's repeatable Grit with a price; **drop at extra loose**. | none at extra loose |
| Dutch Courage's Exhaust | **Keep at loose** (it pairs with Black Coffee: read the Drunk for Grit, then cash it); **drop at extra loose**, where it becomes a drinker's Demon Form card by card. | none at extra loose |
| Eyes Open's upgrade (window 5, not 4) | **A defect** against act1-rulings item 15 (an upgrade is never worse at any state): window 4 on both faces. | none |
| Rap Sheet, Index Box, Telegraphed (narrow conditions) | Not this angle's; loosen at extra loose (two of the three statuses, four of the five symbols, a window of 3). | readability only |

## 6. Slots and rarity

| Deck | Out | In | Commons / uncommons / rares after |
|---|---|---|---|
| Bruiser | Haymaker (common), Bad Temper (rare) | Throw Him Out moves uncommon -> common; Lead with Your Chin (uncommon); Nothing to Lose (rare) | 4 / 6 / 3, as now |
| Neutral | Beat Him to It (merged into Cold Feet) | Last Call (uncommon drink); Black Coffee reworked in place (common) | 10 / 10 / 5, as now; drinks 9 |
| Relics | if the count must hold: Mouthguard, and one relic the census never sees fire, the builder's pick | Blackjack (uncommon), Bloody Shirt (uncommon) | 56, as now |

Rarity follows BRIEF 5.14 as a lean, not a law. The rare (Nothing to Lose) is the one card here that changes every
later turn. The uncommons are half-spikes a run without rares can still find: Lead with Your Chin is Grit, Bite the
Bullet is a turn, Last Call is a crowd. The common, Throw Him Out, is a body that Grit and crowds multiply, so once
Lead with Your Chin or Blackjack is in, it is the right pick over a rare that does not fit.

## 7. Loose or extra loose: which the owner will prefer

The pattern (guess, from BRIEF 5.10 and 5.11): where the price is the decision, the owner keeps the decision, so
loose; where the card is a payoff that already needs its setup, bigger is pure "breaking the game a little", so
extra loose.

| Card or relic | Expected pick | Why |
|---|---|---|
| Throw Him Out | extra loose | the kill is still the condition; the splash equal to the hit is the crowd going down at once |
| Lead with Your Chin | loose | the open enemy turn is the decision; at 3 Grit a play it is played on most turns |
| Nothing to Lose | loose | one card already reaches the census's boss targets (best turn 61, the Ragman on turn 6.7); extra loose is the second tuning's to feel |
| Last Call | loose | its fun is the read of the room; at extra loose it is worth calling a crowd in blind |
| Black Coffee | extra loose | the binge is already rare; a bigger payoff costs no decision |
| Blackjack | loose | the chain already pops; the second stack matters only the turn after |
| Bloody Shirt | extra loose | being low is the price; 2 Grit a turn makes the comeback felt |

## 8. Pictures (lines for `art-topup-2.md`, for the builder to copy; no image generated)

- `card/throw_him_out` (repaint: the card now throws a man into the people coming in): Augie heaving a hood
  backwards through a speakeasy's swinging door into two men coming in out of the rain, all three going down in a spray
  of glass and hat brims; a bare bulb swinging, warm inside, cold blue outside.
- `card/lead_with_your_chin`: Augie squared up with his hands low and his chin out, grinning through a split lip,
  daring a big man to swing; the other man's fist is a blur at the frame's edge, a ring of faces dim behind.
- `card/nothing_to_lose`: Augie with his coat off and one sleeve torn, blood soaking the cuff, walking into a ring of
  hoods with his fists up; their faces lit from below by a dropped lantern, his from behind.
- `card/last_call`: a bartender ringing a brass bell over a crowded counter as the door bangs open and more men pile
  in out of the rain; every glass lifted, every eye on the door.
- `card/black_coffee`: the existing picture stands if it shows a cup and a morning; the job is now cashing in the
  night, so if it is repainted: a chipped mug of black coffee steaming among a row of empty shot glasses at dawn,
  Augie's unsteady hand reaching past the glasses for it.
- `relic/blackjack`: a leather sap, its wrist strap worn dark, lying on green baize among scattered poker chips.
- `relic/bloody_shirt`: a white dress shirt hung on the hook behind an office door, a long brown blood stain down one
  side, the frosted glass of the door lettered backwards.

## 9. Considered and not proposed

- **Bite the Bullet** (Gain 2 energy, draw 2, apply 3 Bleeding to yourself): measured and dropped (4.5). Repeatable,
  it cost 23.7 points of survival and found a bot defect. With Exhaust, it still cost 9.7 points and bought no damage.
- **Fighting Drunk** (a Habit: Grit equal to your Drunk each turn). Mean Drunk without its cap is the same idea in a
  card that exists and that the owner named; a second would be the sameness the owner complains of.
- **Playing Both Sides** (a Habit: the first card you spend each turn is also played). The spend-or-play Echo Form
  is the best idea for "when you spend instead of play", but a card played at the end of the turn needs a target rule
  and an order rule (rule 21) of its own; worth a design pass of its own, not a line here.
- **Case the Joint** (Spent: apply 1 Exposed to all enemies, so a spend sets up next turn's attacks). Clean on today's
  rule (enemies' Exposed drops after the Scene acts, so it lasts into your next turn), but it becomes a plain Exposed
  card once Exposed outlasts its turn.
- **The Wrath static** ("your attacks deal 50% more damage; attacks deal 50% more damage to you"). Nothing to Lose's
  first version measured the same trade through Exposed and lost 25 points of survival (2.3).
- **Cauliflower Ear** (a relic: gain Grit whenever you become Exposed). A third self-Exposed piece makes a narrow
  package; Lead with Your Chin stands without it.

## 10. For the builder

- **Done only when played.** Each card here is done when `pnpm sim:coverage` shows it played in whole runs after a
  refit, not when its effect is right. The probes above show the bots play all three probed cards when they hold
  them (4.1); whether the refit expert takes them when offered is not measured, because the run policy prices a card by
  its id and these probes borrowed other cards' ids.
- **Refit.** These cards move what a deck is worth, so the run policy needs a refit before any run-level number with
  them is read (about 40 minutes a round). Fight-level numbers (4.2) need none.
- **Rules and text.** Last Call's `call` in the card slot is a rule change (rule 176's sentence, core's
  `OPS_ALLOWED_IN.card`) and a client ask (the card shows who it would bring). Bloody Shirt's `hp` count is a
  vocabulary addition with its own renderer phrase ("if your HP is 35 or less"). Every other card and relic here uses
  today's vocabulary and prints from core's renderer as written above. The wiki's rules and examples are regenerated
  with them, and a dated comment marks each owner-asked change (2026-12-06, BRIEF 5.10 for the uncapped Form and the
  bold numbers; BRIEF 5.8 for the wave-and-newcomer cards).
- **Exposed rule.** If the Exposed rule changes (BRIEF 5.8: Exposed outlasts the turn it is applied in), Lead with Your
  Chin's self-Exposed becomes 1 and Blackjack's extra loose 2 becomes 1 (section 1). Nothing to Lose no longer touches
  Exposed.
- **Enemy growth.** Each of the three probed cards adds damage without making Hard easier for the expert (every survival
  interval spans 0), but mid gains a lot (4.3). Player power and enemy growth rise together (BRIEF 5.10), so Act 1's
  enemies are re-read with these cards in, Hard first.
- **Bot defect first.** The turn search prices your own Bleeding at a flat 1.5 a stack (`eval.ts`
  `playerStatus.bleeding`); price it as its triangular sum over the turns left, with a behaviour test (4.5). Nothing to
  Lose's single stack is priced right today, so its numbers above stand.
- **Regression tests.** Throw Him Out's splash after a room-clearing kill hits the newcomers (rules 68, 69, 180); Lead
  with Your Chin's 2 stacks leave you Exposed for exactly the next enemy turn; Nothing to Lose's bleed is 1 HP a turn
  from the second turn after; Black Coffee pays energy equal to the Drunk before it resets; Last Call's wave is just in.
