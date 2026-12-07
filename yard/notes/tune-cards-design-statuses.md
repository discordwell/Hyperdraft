# tune-cards-design-statuses: Exposed, Shaken and Bleeding, and the Grifter's damage through them

A design, not a build (2026-12-06). This file is the only thing this step writes: no content, rule, test or art
changed, nothing committed. The angle: change the rules of the three statuses so they matter (BRIEF 5.8, 5.10, 5.11:
"Expose, that ends after the turn ends, is fairly weak. Weaken ... should probably do a little bit more"; "there's
just not enough bleed"), then the cards and relics that apply, extend, spread, multiply and cash them, and the
Grifter's damage through statuses rather than a copied Attack (act1-rulings item 12). Labels: **measured** (a run
here or in the census, with its command), **inferred** (arithmetic on measured or rule inputs), **guess**.

Inputs read: BRIEF 5.8 to 5.14 (late notes included), rulings 1-29 (this tree's copy is the main line's), act1-rulings
items 12 and 15-17, `tune-damage-census.notes.md`, `tune-research-bold.md`, every card file, every relic file, core's
op vocabulary (`core/src/ops.ts`), the status engine (`core/src/engine/statuses.ts`, `damage.ts`), the bot's leaf
(`sim/src/eval.ts`) and its Habit valuation (`turn-search.ts habitWorth`), lint 22. Scratch:
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/st/`
(`ov.zsh` holds every override below; `probe2.zsh` and `probe4.zsh` the arms; `benchbuilds.ts` and `benchpair.mjs`
the bench of kept builds, paired by seed). Rule 186 is the next free number (the bible ends at 185).

## Progress

- 20:06 start. No earlier file. owner-late-notes.md read (BRIEF 5.14: full heal between acts, optional steps pay,
  rares with an identity). The census's base files predate 5b18dbed (one call brings one), so every arm below has its
  own base on the same tree (HEAD 157e0833).
- 20:10 probes launched (`probe.zsh`): the rules package and each of the three strongest cards, on the expert and mid,
  Hard, dev[0..300); fights and the STAND-IN bench after. The machine is shared with four other designers (load 200+).
- 20:15 the machine at load 400: the arms reordered (`probe2.zsh`) so the expert's, the committed grifter's, the
  fights and the bench come before mid's.
- 20:16 Bad Blood's first stand-in was targetless and doubled nothing in one-enemy fights: a latent engine defect
  (3.2), not the card. Restarted with a targeted Bad Blood before its arm ran.
- 21:08 **a tool defect, found here:** `sim:bench` builds its own runs with `newRun` and drops `--card` and
  `--relic` (`bench.ts runBuild`), so its bench of a `--card` arm benches builds without the card (the e2/e3/e4 benches
  came out equal to R's, paired 0.0). Worked around with `st/benchbuilds.ts`, which benches the builds a `sim:damage
  runs` file kept. For the builder: `runBuild` should take the overrides' cards and relics as `playMeasuredRun` does.
- 21:12 the queue reordered again (`probe4.zsh`): the assembled engine (g3), its fights, the benches of the builds,
  mid, then extra loose, the bot check and Blackjack.
- 22:03 every arm in: 16 whole-run arms (300 runs each), 6 fight-only sets, 4 benches of kept builds. owner-late-notes.md
  read again before finishing: unchanged (items 1-6). Done; nothing outside this file changed, nothing committed.

## 0. The short answer

1. **One new word, fresh (new rule 186; rules 76 and 77 amended).** Exposed or Bleeding you apply to an enemy during
   your turn loses no stack in the enemy turn that follows. Rough Up's 1 Exposed now covers this turn and the next
   (the owner's "ends after the turn ends"), and Bleeding fed every turn never drops: a stack that climbs while you
   keep at it is a plan, one that you stop feeding bleeds out. Spire does the same (its `justApplied`).
2. **Shaken cuts a third (rule 75).** "A little bit more", the owner's words; the census measured 40% as more than a
   little. Shaken stays defence; its damage comes through one card (Sweat Him) that turns it into Bleeding.
3. **The Grifter gets Spire's three steps on Bleeding**, each a card that already fits the engine's vocabulary:
   - **The Long Con** (rare Habit, a rework of the dead one): 2 Bleeding to every enemy each turn. The Demon Form.
   - **Bad Blood** (uncommon, new): 2 Bleeding on the target, then each enemy's Bleeding doubles; Exhaust. Catalyst,
     for a room.
   - **Twist the Knife** (uncommon Attack, a rework of the dead one): 4 damage plus 1 a Bleeding on the target. The
     cash-in, and the bridge to Grit and Exposed, since it is an attack.
   - Around them: Mark moves to common (the body), Con Artist costs 1 and deals 4 (Spire's Sadistic Nature), Sweat
     Him (new) turns Shaken into Bleeding, Talk Him Down is cut.
4. **Two relics, each an elite's prize:** Blackjack (Exposed 75%, Paper Phrog) and Straight Razor (each hit of your
   attack that takes HP applies 1 Bleeding, Envenom; a new hook, worth one rule).
5. **Measured** (section 5; Hard, dev[0..300), paired, the expert first, stand-ins for what the engine lacks):
   - The rules alone: the expert +5.0 [2.1, 7.9] points of Act 1, boss damage a turn +9%, Exposed 20% of the boss's
     damage (target 20-25%); mid +14.3. They make Hard easier and land only with BRIEF 5.10's enemy growth.
   - The Long Con is the card that moves the ceiling: the boss 0.8 turns shorter, 27% of its damage Bleeding, 11.7
     stacks as turn 6 starts (target 10+), and **the first leaving build that grows on the STAND-IN bench: +6.6 [3.6,
     9.5]** (every line the census measured scored the expert's within the noise). It costs 1.4 HP an elite, the turn
     it is played. Bad Blood and Twist the Knife alone are payoffs without a base (Bad Blood pays at its floor in
     ordinary cases; Twist the Knife does nothing at the boss).
   - The three together multiply (arm g3): boss damage a turn +18%, best turn +30%, the Ragman in 7 turns (target
     6-7), Bleeding 31% of the boss's damage, bench +8.2 [4.9, 11.6]. The census's median targets are met; its tails
     (best turn P90 100, 150 in 300 runs) are not: Bleeding lifts every later turn rather than making one huge turn.
   - The bots play all three (about 4 plays a run each, spent in short fights); pricing Bleeding higher in the leaf
     plays worse, so no bot defect. Mid gains more than the expert (+32 points with the engine), and ordinary cases
     shorten to 3.05 turns: the enemy growth must hold the ordinary case's length and be sized on the expert.

## 1. What is there now

### 1.1 The three statuses in play (measured, the census, the expert, Hard, dev[0..300))

| status | rule today | applied in (ordinary / elite / boss fights) | stacks a boss fight | share of damage | what the owner said |
|---|---|---|---|---|---|
| Exposed | x1.5 attack damage taken; loses 1 after the enemy turn (rule 76): 1 stack covers the rest of your turn | 61% / 88% / 98% | 6.1 | 7% / 10% / 16% | "ends after the turn ends, is fairly weak" |
| Shaken | x0.75 attack damage dealt; loses 1 after the enemy turn | 50% / 66% / 92% | 5.3 | defence only | "should probably do a little bit more" |
| Bleeding | ticks N, N-1, ... as its owner acts; Block does not stop it (rule 77) | 10% / 39% / 51% | 8.2 (17.6 HP) | 1.1% / 2.9% / 4.8% | "there's just not enough bleed" |

### 1.2 The reward pool sorted by template (from the card files; "taken" is the expert's take rate on Hard, the census's `picks.ts`)

| template | cards | note |
|---|---|---|
| flat hit | Haymaker, Brass Tacks, Needle Beer, Smoking Gun, Throw Him Out, Spit on Your Hands, Shoe Leather, Cheap Shot, Double Cross, Low Blow | the census's dead ends: nothing in them grows but a point of Grit a hit |
| multi-hit | Flurry, Sucker Punch, Bar Brawl, Telegraphed, Combination | the only cards that multiply (by Grit) |
| hit scaled by a count | Paper Trail, Elementary, Theory, Every Angle, Burned Bridges, Closing In, Dragnet | each count is bounded by the game (5 symbols, 4 statuses, a case's steps) |
| Grit | Knuckle Up, Mean Drunk, Bad Temper, Dutch Courage (and Spit spent) | the Bruiser's designer's |
| **a status on one enemy** | Get Under His Skin (Exp 2, Sh 1; taken 26%), Squeeze (Exp 2, Paired Sh 2; 28%), Mutual Friend (1 of each; 21%), Mark (Bleed 4; 74%), Twist the Knife (Sh 2, Fill at Sh 4; **0 of 65**), Talk Him Down (Sh 1, Block 2 + 2 a Shaken; **0 of 121**), Dig Up Dirt (Sh = window; 0%) | seven cards, five of them Shaken |
| **a status on every enemy** | Rumor Mill (Sh 2, Exp 2; 96%), Cold Feet (meter, Sh 2; 20%), Loose Lips (Sh 1, 0 energy; 20%) | three, all Shaken |
| **status payoffs** | Con Artist (3 a status applied; **0 of 61**), The Long Con (Exposed and Shaken stay; **0 of 49**), Every Angle (4 + 4 a different status, at most 20; 27%), and the relics Switchblade (2 a Bleeding applied), Rap Sheet (energy if all three statuses are out), Calling Card, Swizzle Stick (Exposed), Ward Boss's Card, Getaway Car (Shaken), Mouthguard (on you) | the Grifter's two rares are never taken by the expert |
| Hesitate | Bluff (22%), Everybody Freeze (83%) | |
| flat Block | Walk It Off, Fire Escape, Applejack, Inside Man, Sleeve Card, Index Cards | |
| Block plus per X | Stakeout (window), Crowd Control (enemies), Jimmy (Paired), Iron Jaw (Grit), **Talk Him Down (Shaken)** | ruling 16-17 takes Stakeout and Crowd Control off it; Talk Him Down is the same template |
| draw, scry, energy, Fill, case Habits, Black Coffee | the rest | not this angle |

Read across (inferred): **Shaken has ten appliers and two payoffs, both defence or case; Exposed has seven appliers
and no multiplier; Bleeding has three appliers, one relic that pays, and no grower, multiplier or cash-in.** The
Grifter's thirteen lean on the status it needs least for damage. The changes below move its weight from Shaken to
Bleeding and keep Shaken as its defence.

### 1.3 What the vocabulary already allows (read from `core/src/ops.ts` and the interpreter)

- `applyStatus` with `stacks` read from `statusStacks` of the target: "double the target's Bleeding" is data today.
- On `allEnemies`, each target's frame re-aims `chosen` at that enemy (`interpreter.ts aimedAt`), and its amount is
  read as that frame runs (rule 68): so "apply Bleeding equal to the target's Bleeding to all enemies" doubles **each
  enemy's own** Bleeding. Bad Blood is that, with no engine change; the card text needs a renderer phrase ("double
  each enemy's Bleeding") so the words say what the data does.
- `damage` with `amount` read from the target's statuses: Twist the Knife is data today; as an Attack card it takes
  Grit and Exposed (rule 65).
- A Habit's `turnStart` trigger applying to `allEnemies`: The Long Con is data today.
- Missing, each named where it is used: a status flag a turn (fresh), a static that changes rule 74's factor
  (Blackjack; core already reads `exposedBps` from tuning), and a hook on a hit that takes HP (Straight Razor).

## 2. The rules

### 2.1 Fresh: Exposed outlasts its turn, and Bleeding fed every turn does not drop (new rule 186; rules 53, 76, 77 amended, numbers kept)

The text, exactly:

- **186. Fresh:** Exposed or Bleeding that you apply to an enemy during your turn is fresh until the end of the enemy
  turn after it, and a fresh status loses no stack.
- **76.** Exposed and Shaken each lose 1 stack at the end of their owner's side's turn: yours at the end of your
  turn, and enemies' after the Scene acts, except fresh Exposed (rule 186).
- **77.** Bleeding makes its owner lose HP equal to its stacks when the owner's turn starts (for an enemy, when it
  acts), then loses 1 stack unless it is fresh (rule 186), and Block does not stop it.
- **53.** After the Scene acts and any wave comes in, every enemy's Exposed and Shaken drop by 1 except fresh Exposed,
  every status stops being fresh, and then every enemy and the Scene show their next intents.
- The glossary: **Fresh**: Exposed or Bleeding you put on an enemy this turn does not wear off in the enemy turn that
  follows.

"You apply" is rule 156's: from your cards, Habits or relics, start-of-turn effects included (rule 13 puts them inside
your turn). What it does, by the rules (inferred):

| what you play | today | with fresh |
|---|---|---|
| Rough Up (1 Exposed) | Exposed for the rest of this turn | this turn and the next |
| Rumor Mill (2 Exposed to all) | this turn and the next | three turns |
| Exposed applied every turn | 1 stack, gone after each enemy turn | never drops while you keep at it |
| Mark (4 Bleeding) | ticks 4, 3, 2, 1 = 10 | 4, 4, 3, 2, 1 = 14 |
| Cheap Shot (2 Bleeding) | 2, 1 = 3 | 2, 2, 1 = 5 |
| 2 Bleeding to an enemy every turn (The Long Con, 3.1) | the stack grows by 1 a turn: 2, 3, 4 ... (44 by turn 9) | grows by 2: 2, 4, 6 ... (72 by turn 9) |
| any Bleeding on an enemy you feed every turn | decays by 1 a turn | stays: a Mark on a fed enemy is 4 a turn for the rest of the fight |

Why one rule for both: Exposed's job falls on your turn and the rule takes it off before your next one, so a stack
covers only what is left of the turn it was applied in; Bleeding's job is to grow, and its decay ate every one-shot
source (the census: 1 stack on the board as turn 6 starts). One word fixes both, and it is Spire's own rule: a debuff
applied that round is not decremented at its end (`justApplied`). Engine (for the builder): `EnemyState` gains a set
of fresh statuses, written by `statuses.applyStatus` when an enemy gets Exposed or Bleeding from the player's side
during the player's turn, read by `decayStatuses` and `bleed`, cleared at the end of rule 53. The observation carries
it, so the status chip can show a mark until it is spent (a client ask for `gameplay-client-asks.md`: "fresh" per
enemy status, for the combat screen's status chips and their tooltip). Until it exists, core's `exposedExtra=1` knob
and +1 on every Bleeding source's number stand in for it (each an upper bound: they add a stack per application, fresh
adds one turn per turn applied).

### 2.2 Shaken cuts a third (rule 75)

- **75.** Shaken makes its owner deal a third less attack damage.
- Engine: rule 65's factor 7500 -> 6667. With rule 65's single rounding at the end, an Exposed and Shaken hit is
  exactly its base (15000 x 6667 rounds to 10000): the two cancel, which reads well. 12 -> 8, 9 -> 6, 7 -> 4.
- It applies to you as well (the Peacoat's Rap the Knuckles and the Club put 2 Shaken on you); the census's 33% arm
  was measured that way.
- Measured (the census, `shakenBps=6700`, the expert, Hard, dev[0..300), paired): survival +3.7 [1.0, 6.3] points, act
  damage -2.6 [-3.8, -1.4], boss HP lost -2.11 [-2.84, -1.38], damage dealt unchanged. At 40%: +5.3 [2.2, 8.5],
  -5.7. A third is "a little bit more" (the owner); 40% is the largest defence arm the census found, and defence is
  not what BRIEF 5.10 asks for.

### 2.3 Why fresh covers Exposed and Bleeding and not Shaken

Shaken applied on your turn already covers the whole enemy turn after it, which is all of its job; Exposed applied on
your turn covers only the rest of that turn. Fresh on Shaken would double its length on top of the deeper cut: the
census measured each at about +3.5 points of Hard survival for the expert (`shakenExtra=1` +3.3 [0.3, 6.4]; 33%
+3.7), so both would be a defence buff of about 7 points that nobody asked for.

### 2.4 Set aside, and why

- **Print 2 on every card that gives 1 Exposed** (Spire's Bash 2; the research's cheapest probe). It fixes today's
  cards and not the rule: Low Blow (Exposed equal to Grit), Calling Card, Swizzle Stick and every later card would
  each need +1 and a lint to hold it, and it does nothing for Bleeding. Its one advantage, that the stack count is the
  turns left, the fresh mark gives back.
- **Bleeding that never drops** (a burn). Simpler, but a lone Mark becomes 4 a turn for the rest of a boss fight (32
  HP from one 1-energy card, with nothing more to do); fresh keeps "feed it or lose it", which is the plan.
- **Exposed at 75% in the loose rule.** That is Blackjack's job (3.7), something an elite pays for; extra loose takes
  it into the rule.
- **Fresh on statuses enemies put on you.** Act 1 has one bleeder (the Razor's 2) and two Exposers (Distract and
  Grab, 2 each); it would make each half again as strong with no owner ask. An enemy that wants a longer status is
  written with more stacks.

### 2.5 Loose and extra loose

| rule | loose (the default) | extra loose |
|---|---|---|
| Exposed (74) | x1.5, fresh | x1.75, fresh |
| Shaken (75) | a third | a third |
| Bleeding (77) | fresh | fresh |

Extra loose's step goes into damage. Shaken holds: a deeper cut narrows every fight's HP spread, the opposite of
swingier (BRIEF 5.11's "make it extra loose").

## 3. The cards and relics

Each block: what it is, both faces in the engine's vocabulary (the text is rendered from that data), loose and extra
loose numbers, whether it needs a new mechanic, who wants it, the decision on the turn it is drawn, what it does to a
fight in numbers (inferred from the rules unless marked measured), whether it pays now or later, and its floor.
Section 5 has the probes. All names are in Harrow's voice: con men's words for working a mark.

### 3.1 The Long Con (Grifter rare Habit, lips and key; a rework: the old text, "Exposed and Shaken on enemies do not drop", was taken on 0 of 49 offers and fresh does its job)

- **Base:** cost 2. "At the start of your turn, apply 2 Bleeding to all enemies." Data: `passives.triggers: [{ on:
  "turnStart", when: null, effect: [applyStatus bleeding 2 allEnemies] }]`.
- **Upgraded:** cost 1, the same text.
- **Extra loose:** 3 Bleeding (cost 2; 1 upgraded).
- **New mechanic:** none. Fresh (2.1) is what makes it grow by 2 a turn; under today's rule it grows by 1.
- **Who:** the Grifter's Demon Form (BRIEF 5.10: "a play that makes every later turn stronger" and "needs no narrow
  conditions"). Any deck in a crowd wants it (it sweeps the Ragman's Debtors and the cellar's rats over two ticks);
  any deck with Straight Razor or Cheap Shot, because every other Bleeding on a fed enemy stops decaying.
- **The decision when drawn:** 2 energy for nothing this turn, or spend its lips and key. In an elite or boss fight,
  play it at once; in a 3-turn ordinary case it is 2 + 4 = 6 HP a person, worth it only against a crowd, so it is
  spent there. Fight length is its only condition, as Demon Form's is.
- **When it works** (played on turn 1): each enemy ticks 2, 4, 6 ... from enemy turn 2: 30 by turn 6, 72 by turn 9
  (Spire's Noxious Fumes with today's decay would be 44). 10 stacks on each enemy as turn 6 starts: the census's
  target (10 or more) met by one card. On one target it is Demon Form at one hit a turn; in a room of three it is
  three. Against the Ragman (165 HP on Hard) it is 72 of a 9-turn fight, and with Con Artist (3.6) 4 more per enemy
  per turn. Growth inside a fight (turns 7-8 over 1-2) for a deck dealing 17 a turn before it: (17 + 13) / 18 = 1.7,
  a Mark on turn 2 included or not; with Bad Blood on turn 5 (3.2), (17 + 25) / 18 = 2.3 (the target is 1.8).
- **Pays:** later. Marginal in a 3-turn case, good at an elite's 5-6 turns, the best card in the deck at the boss's
  8-10, which makes the elite route the Grifter's choice (BRIEF 5.4).
- **Floor:** a two-symbol spend; in play, 2 Bleeding on every enemy every turn with nothing else in the deck.

### 3.2 Bad Blood (Grifter uncommon Skill, lips; new, in Mark's uncommon slot when Mark moves to common)

- **Base:** cost 1, Exhaust. "Apply 2 Bleeding. Then double each enemy's Bleeding." Data: `[applyStatus bleeding 2
  chosen, applyStatus bleeding { base: 0, per: 1, of: statusStacks(bleeding, chosen) } allEnemies]`, `exhaust`.
- **Upgraded:** cost 1, Exhaust. "Apply 2 Bleeding. Then triple each enemy's Bleeding." (`per: 2`)
- **Extra loose:** cost 0 on both faces.
- **New mechanic:** none. Two text and engine points for the builder:
  - The renderer needs the phrase "double each enemy's Bleeding" for a count on `chosen` inside an all-enemies part
    (each target's frame re-aims `chosen`, `interpreter.ts aimedAt`); today it would print "the target's", which is
    not what the data does.
  - **A latent defect, found here:** `applyStatus.execute` (and the same shortcut wherever it is copied) evaluates
    the amount with the card's own target when the part has one target, and with each target when it has two or
    more. A targetless card whose amount reads `chosen` therefore applies 0 with one enemy on the board and each
    enemy's own count with two. My first probe of Bad Blood (targetless) hit it in every one-enemy fight. Bad Blood
    is targeted, so it does not, but the shortcut should aim like the many-target path (rule 68 reads each target
    in turn), with a regression test.
- **Who:** the Grifter's Catalyst, for a room. A Bruiser with Straight Razor (its hits make Bleeding) wants it as much.
- **The decision when drawn:** Exhaust makes it once a fight, so the timing is the decision: double now, while the
  most ticks are left, or after The Long Con and Mark have built a bigger stack. Or spend its lips.
- **When it works:** Mark on turn 2, Bad Blood on turn 3: 4 -> 6 -> 12, then 12, 12, 11 ... 1 = 90 HP against Mark
  alone's 14. Under The Long Con on turn 5 (8 stacks): 10 -> 20, then 20, 22, 24, 26, 28 = 120 over turns 5-9
  against 60 without it. In a crowd every Bleeding person doubles. This is Spire's Catalyst arithmetic (quadratic in
  the stack), and the card that makes the Grifter feel broken in a long fight.
- **Pays:** now at its floor, far more later.
- **Floor:** 4 Bleeding on the target for 1 energy (Mark's number, once a fight); in a 3-turn case after a Cheap Shot,
  2 -> 4 -> 8: 2 + 8 + 8 = 18 HP against Cheap Shot alone's 5.
- **Why Exhaust stays:** its job is timing, not safety. Doubling every time it comes round is exponential (four plays
  in a long fight with draw is x16), and every Grifter fight would become the same race to the second shuffle.

### 3.3 Twist the Knife (Grifter uncommon Attack, boot; a rework: the old card, "Apply 2 Shaken; if the target has 4 or more Shaken, Fill 1", was taken on 0 of 65 offers)

- **Base:** cost 1. "Deal 4 damage, plus 1 for each Bleeding on the target." Data: `damage { base: 4, per: 1, of:
  statusStacks(bleeding, chosen) }`, type Attack.
- **Upgraded:** cost 1. "Deal 6 damage, plus 2 for each Bleeding on the target."
- **Extra loose:** 4 plus 2 a Bleeding; upgraded 6 plus 3.
- **New mechanic:** none.
- **Who:** the Grifter's cash-in, and the place its systems meet the Bruiser's: it is an attack, so Grit adds to its
  one hit and Exposed multiplies it (rule 65). Spire's Heavy Blade on Bleeding.
- **The decision when drawn:** now (to finish a Debtor or a caller) or after the stack grows; it does not use the
  Bleeding up, so it is also "hit as hard as the wound is deep" every time it comes round.
- **When it works:** 10 Bleeding (The Long Con by turn 6): 14, 21 on an Exposed enemy; 20 after Bad Blood: 24 / 36;
  upgraded at 20: 46 / 69. With that turn's tick of 20-22, a turn of about 90: the census's best-turn target (60
  median, 100 at P90) from two uncommons and a rare.
- **Pays:** a little now, more as the wound deepens.
- **Floor:** 4 damage for 1 energy, plus Grit and Exposed; a boot spend.

### 3.4 Mark (Grifter Skill, lips and key: uncommon -> common, numbers kept)

- **Base:** cost 1. "Apply 4 Bleeding." **Upgraded:** "Apply 6 Bleeding." **Extra loose:** 5 / 7.
- Fresh makes it 14 HP (27 upgraded) on its own; on an enemy The Long Con feeds, 4 (6) a turn to the end.
- **Why common:** it is the body the engines multiply (Spire's Deadly Poison is common), and BRIEF 5.14's "sometimes
  it is better to pick up a common than a rare": with The Long Con in play, Mark beats a second rare. The expert
  takes it on 74% of offers already. Its common slot is Talk Him Down's (3.9).

### 3.5 Sweat Him (Grifter uncommon Skill, book; new, in Cold Feet's slot when the merge with Beat Him to It frees it)

- **Base:** cost 1. "Apply 2 Shaken. Then apply Bleeding equal to the target's Shaken." Data: `[applyStatus shaken 2
  chosen, applyStatus bleeding { base: 0, per: 1, of: statusStacks(shaken, chosen) } chosen]`.
- **Upgraded:** cost 1. "Apply 3 Shaken. Then apply Bleeding equal to the target's Shaken."
- **Extra loose:** "... Bleeding equal to twice the target's Shaken" on both faces.
- **New mechanic:** none.
- **Who:** the Grifter, whose Shaken cards (Loose Lips, Rumor Mill, Get Under His Skin, Dig Up Dirt) feed it; the
  Legwork deck through Dig Up Dirt (Shaken equal to the window). It gives Shaken its one damage line: the defence a
  Grifter played has also been building the wound.
- **The decision when drawn:** order (after the turn's Shaken cards) and target (the enemy with the most Shaken).
- **When it works:** alone, 2 Shaken and 2 Bleeding (5 HP with fresh); after Loose Lips and Rumor Mill on one enemy,
  5 Shaken and 5 Bleeding (20 HP with fresh, a turn of that enemy's hits cut by a third); after Dig Up Dirt at a
  window of 5, 7 Bleeding (35 HP).
- **Pays:** now (defence) and later (Bleeding).
- **Floor:** Sweet Talk's 2 Shaken plus 2 Bleeding.
- Not probed (not among the three strongest); its numbers are inferred.

### 3.6 Con Artist (Grifter rare Habit, lips; numbers retuned)

- **Base:** cost 1 (was 2). "Whenever you apply a status to an enemy, deal 4 damage to it." (was 3)
- **Upgraded:** cost 0. **Extra loose:** 5 (cost 1; 0 upgraded).
- **Why:** the expert took it on 0 of 61 offers. Spire's Sadistic Nature is 0 energy for 5 (7). With The Long Con it
  pays per enemy per turn (a room of three: 12 a turn), with Bad Blood once per enemy, with Rumor Mill twice per
  enemy. Its damage is not an attack (rule 64), so it fires no hit hook and Straight Razor cannot loop it.
- **Floor:** any status card in the deck (the starter has Rough Up and Sweet Talk): 4 a play.

### 3.7 Blackjack (Grifter uncommon relic; new, replacing Rap Sheet, whose three-status condition is the narrowest in the game)

- **Loose:** "Exposed enemies take 75% more attack damage, not 50%." **Extra loose:** "twice the attack damage".
- **New mechanic:** a static that sets rule 74's factor for enemies (core already reads it from tuning,
  `exposedBps`); one line in `damage.ts hitFactors`. Rule 74 gains "(or what a relic says)".
- **Who:** every deck that hits an Exposed enemy, most of all the Bruiser's multi-hits (each hit carries Grit, then
  the factor); it sits in the Grifter's four because the Grifter applies Exposed (Get Under His Skin, Squeeze, Rumor
  Mill). Paper Phrog's number.
- **Measured** (the census, held from the run's start as `exposedBps=17500`, the expert, Hard, dev[0..300), paired,
  today's rule): boss damage a turn +1.67 [1.31, 2.04] (+8%), best boss turn +4.3 [3.4, 5.3], the boss 0.64 turns
  shorter, survival +2.0 [-0.4, 4.4]. With fresh Exposed the two together measured +3.02 (+14%), best turn +6.9, 1.25
  turns sooner. On top of the loose rules (5.9): the boss 0.50 turns shorter, best turn +4.5, and the largest boss
  turn of any arm here (116).

### 3.8 Straight Razor (Grifter rare relic; new, replacing Forged Warrant, whose turn-1 Hesitate repeats Everybody Freeze)

- **Loose:** "Whenever a hit of your attack takes HP from an enemy, apply 1 Bleeding to it."
- **Extra loose:** "Whenever a hit of your attack lands on an enemy, apply 1 Bleeding to it." (Block or not)
- **New mechanic:** a hook, worth one rule: "Effects that watch for your hit happen after each hit of your attack that
  takes HP from an enemy, before its next hit (rule 67)." Subject: the enemy. What it applies triggers Con Artist and
  Switchblade, whose damage is not an attack (rule 64), so nothing loops.
- **Who:** the Bruiser (Flurry is 3 Bleeding a play, Bar Brawl 2 on every enemy, Combination one a card played) and
  through it the Grifter's payoffs: Bad Blood doubles what the hits laid, Twist the Knife cashes it. Spire's Envenom,
  and BRIEF 5.10's "multiple systems combining": multi-hits x Grit already multiply; this makes the same hits build a
  second system.
- **When it works** (inferred): a Bruiser landing 5 hits a turn on its main target lays 5 Bleeding a turn; with fresh
  none of it decays while it keeps hitting, so by turn 6 the target ticks about 25 a turn on top of the hits.
- Not probed: the hook does not exist.

### 3.9 Cut: Talk Him Down (Grifter common)

0 of 121 offers; a Shaken payoff on the "Block plus per X" template that rulings 16-17 retire for Stakeout and Crowd
Control. Its common slot goes to Mark. With it and the old Twist the Knife gone, the Grifter keeps three Shaken cards
of its own (Get Under His Skin, Loose Lips, Sweat Him) and the bridges Squeeze, Rumor Mill and Dig Up Dirt for its
defence.

### 3.10 Unchanged, and what fresh does to them

Cheap Shot (common; 2 Bleeding is now 5 HP), Get Under His Skin (2 Exposed now covers three turns), Mutual Friend,
Every Angle, Loose Lips, Bluff, Everybody Freeze; the relics Switchblade (2 a Bleeding applied: with The Long Con in a
room of three, 6 a turn; extra loose 3) and Calling Card (1 Exposed on every enemy as the fight starts, now turns 1
and 2). Sucker Punch and Low Blow (Bruiser) and Rough Up (starter) gain fresh's second turn without a word changed.

### 3.11 The Grifter's thirteen after the change

| rarity | cards | role |
|---|---|---|
| common (4) | Bluff, Get Under His Skin, Cheap Shot, **Mark** | defence; bodies the engines multiply |
| uncommon (6) | Every Angle, **Bad Blood**, **Twist the Knife**, Mutual Friend, Loose Lips, **Sweat Him** | the multiplier, the cash-ins, Shaken into Bleeding |
| rare (3) | **Con Artist**, **The Long Con**, Everybody Freeze | each its own identity: every status hurts; the wound never closes; stop the room |

Spire's three steps on one axis: a cheap source (Cheap Shot, Mark, Sweat Him), a grower that needs nothing but time
(The Long Con), a multiplier that needs the base first (Bad Blood), and two ways to cash it (Twist the Knife, Con
Artist). No card asks for a narrow state: each has a floor, and each is better with the others. The symbols move by
one: Talk Him Down's key goes, Bad Blood's lips comes (the plan's 149 stays); `content-plan.test.ts`'s rarity split
holds (4/6/3).

## 4. Caps and conditions in this angle (BRIEF 5.10: a cap stays only with a job that is not safety)

| cap or condition | verdict | its job, if it stays |
|---|---|---|
| Bleeding, Exposed, Shaken stacks; fresh | no cap | Bleeding and the rest reset when the encounter ends (rule 97) and pay nothing past it; rewards come only from closing the case (rule 59). Lingering to grow a wound only kills the enemy sooner while he hits you each turn, so there is no farm to guard |
| The Long Con (new) | no cap, no condition | fight length is its only condition, as Demon Form's |
| Bad Blood's Exhaust | **keep** | timing, not safety: once a fight makes "double now or later" the decision; repeated it is exponential (x16 by the fourth play) and every long fight becomes the same race |
| Twist the Knife (new) | no cap | |
| Con Artist | no cap | its damage is not an attack (rule 64), so it feeds no hit hook: no loop |
| Straight Razor's "takes HP" (loose) | keep in loose, drop in extra loose | readability: a hit that hurt him bleeds him, and Block still answers it; extra loose's looser condition is "lands" |
| Rap Sheet's "Exposed, Shaken and Bleeding each on an enemy" | **gone** (the relic is replaced by Blackjack) | the narrowest condition in the game (the census); three statuses at once is "the right conditions" the owner named |
| the old Twist the Knife's "4 or more Shaken" | **gone** (rework) | narrow |
| Every Angle's four statuses (at most 20, 25 upgraded) | keep | not a cap but the count of statuses; its job is variety (a status of each kind), which Twist the Knife's depth does not cover |
| the census's safety caps: Mean Drunk 4, Bad Temper 5, Lead Pipe 4, constraint 22 | agree: remove | Lead Pipe's one real job (no farming a caller's summons) belongs in a rule that on-kill effects skip summoned people, not in a Grit cap (the research's 12.5.4) |
| 30 plays a turn; Drunk 10 | keep | a true infinite; the owner's rule |

Lint 22 flags none of the new cards: it reads growth of "you", and Bleeding on enemies is not that.

## 5. The probes (measured; Hard, dev[0..300), the shipped run policy, each arm paired by seed with its base; `sim:damage ab`; overrides in `ov.zsh`)

No refit: no arm changes what a day or the economy is worth, and a card put in the starting deck (`--card`) is not a
pick the policy makes. Each card arm is measured on top of the rules package (R), its base, since the cards are made
for those rules. A card is put in every run's starting deck so every run carries it (an upper bound on what finding it
is worth); the committed Grifter (g1) is the line that takes them.

How each new thing is made from today's vocabulary (the stand-ins): fresh Exposed is core's `exposedExtra=1`; fresh
Bleeding is +1 on every Bleeding source (Mark 5/7, Cheap Shot 3/4, Mutual Friend 2/3, The Long Con 3, Bad Blood's 2 ->
3), each an upper bound (a stack per application against fresh's one turn per turn applied); Shaken a third is
`shakenBps=6667`. The Long Con overrides `the_long_con`; Bad Blood overrides Cold Feet's card (`cold_feet`, renamed
in text only); Twist the Knife overrides `twist_the_knife` with type Attack. The probes gave Bad Blood and Twist the
Knife one symbol more than section 3 (lips and book; boot and lips), a small lift to their spends.

### 5.1 The rules package R (fresh Exposed and Bleeding, Shaken a third), the expert

| | base | R | R - base [95%] |
|---|---|---|---|
| Act 1 survival | 90.7% | 95.7% | **+5.0 [2.1, 7.9]** points |
| act damage (HP) | 73.3 | 67.4 | -5.9 [-7.8, -4.0] |
| ordinary fight: HP / turns / damage a turn | 7.1 / 3.76 / 9.1 | 7.0 / 3.75 / 9.3 | -0.2 [-0.4, 0.1] / 0.0 / +0.24 [0.13, 0.35] |
| elite: HP / turns / turn the elite fell | 9.8 / 4.95 / 4.57 | 8.3 / 4.65 / 4.32 | -1.5 [-2.4, -0.7] / -0.30 [-0.46, -0.14] / -0.25 |
| boss: HP / turns / damage a turn / best turn | 20.5 / 9.13 / 21.1 / 40.4 | 17.2 / 8.59 / 22.9 / 42.7 | -3.3 [-4.3, -2.4] / -0.54 [-0.72, -0.36] / +1.86 [1.50, 2.22] (+9%) / +2.3 [1.2, 3.4] |
| boss: Bleeding on enemies as turns 3 / 6 start; share of damage Bleeding / Exposed | 0.3 / 0.8; 5% / 16% | 0.7 / 2.2; 8% / 20% | |

Reading (inferred): the rules alone lift the expert's boss damage by 9% and shorten the boss by half a turn; most of
the 5 points of survival is the boss (9 deaths against 21). Exposed's share of boss damage reaches 20%, the census's
target band (20-25%) at its bottom, from fresh alone. Bleeding stays a garnish for a deck that has only today's three
sources (8% at the boss): the rule is not the plan, the cards are. Every part of R makes Hard easier, so R lands only
with BRIEF 5.10's enemy growth.

### 5.2 Each of the three strongest cards in every expert deck, against R (whole runs)

| arm, paired with R | Act 1 survival | act damage | ordinary: HP / turns | elite: HP / turns / best turn | boss: HP / turns / damage a turn / best turn | boss: Bleeding on enemies t3 / t6; share Bleeding / Exposed | the largest turn in 300 runs (ordinary / elite / boss) | played / spent a run |
|---|---|---|---|---|---|---|---|---|
| R (the base of this table) | 95.7% | 67.4 | 7.0 / 3.75 | 8.3 / 4.65 / 28.7 | 17.2 / 8.59 / 22.9 / 42.7 | 0.7 / 2.2; 8% / 20% | 77 / 71 / 75 | |
| + The Long Con | +1.0 [-2.0, 4.0] | -0.8 [-3.5, 1.8] | -0.35 [-0.71, 0.01] / **-0.30** [-0.35, -0.26] | **+1.41** [0.44, 2.39] / -0.10 / +2.3 [1.4, 3.1] | -0.9 [-2.0, 0.2] / **-0.80** [-1.03, -0.58] / +1.31 [0.81, 1.80] (+6%) / **+3.9** [2.6, 5.2] | 3.9 / 11.7; **27%** / 15% | 84 / 65 / 84 | 4.17 / 3.40 |
| + Bad Blood | +1.7 [-0.7, 4.0] | **-7.1** [-9.9, -4.3] | **-1.03** [-1.39, -0.67] / -0.34 | -0.6 [-1.6, 0.3] / -0.24 / -0.3 | -1.0 [-2.2, 0.1] / -0.18 / +0.70 [0.24, 1.16] / +1.0 | 2.2 / 6.3; 19% / 16% | 78 / 61 / 80 | 3.73 / 4.55 |
| + Twist the Knife | -0.7 [-3.6, 2.3] | -3.6 [-6.6, -0.7] | -1.20 [-1.59, -0.81] / -0.48 | **+1.65** [0.58, 2.73] / +0.22 / +0.5 | +0.1 / -0.11 / -0.23 / -0.3 | 0.9 / 2.1; 8% / 20% | 77 / 63 / 94 | 3.45 / 6.32 |

Reading:
- **The Long Con does what it is for, and costs what it should** (measured). It shortens the boss by 0.8 turns and adds
  4 to its best turn; 27% of the boss's damage is Bleeding (R: 8%) and 11.7 stacks are on the board as turn 6 starts
  (target 10 or more; R: 2.2). The bots play it in long fights and spend it in short ones (4.2 plays, 3.4 spends a
  run). The price is the turn it is played: elites cost 1.4 HP more, the tempo of a 2-energy Habit on turn 1 of a
  5-turn fight. That is Demon Form's shape: good in the long fight, a cost in the middle one.
- **Bad Blood earns its keep at its floor** (measured): -7.1 HP over the act, almost all of it in ordinary fights
  (-1.0 a fight, -0.34 turns): in the expert's deck, with few other Bleeding sources, it is a 1-energy Mark that also
  doubles whatever Cheap Shot left. Its multiplier shows only with an engine (5.5). The stand-in inflates its floor:
  its probe applied 3 before doubling (fresh's upper bound), so 6 Bleeding, where the design's 2 makes 4 (inferred:
  14 HP, not 21, from the floor alone).
- **Twist the Knife alone is a payoff without its engine** (measured): at the boss it does nothing (0.9 Bleeding on
  the board as turn 3 starts makes it a 5-damage hit), it is spent twice as often as it is played, and its ordinary
  gains are mostly the probe's extra symbol (it spent as boot and lips; the design gives it boot alone). That is the
  floor working as designed and the reason it is an uncommon payoff, not a common.
- **Ordinary cases get shorter with each card** (-0.30 to -0.48 turns a fight, to 3.27-3.45; the target is a mean of
  3.3-3.7): Bleeding on every enemy clears rooms and their waves. The enemy growth that lands with these cards must
  hold an ordinary case at 3 turns (inferred).

### 5.3 The committed Grifter: the package in whole runs (measured)

Arm g1: R, The Long Con in the starting deck, Bad Blood, Twist the Knife and Con Artist (cost 1, 4 a status) in the
pool, the run policy pushed to lips (`--archetype lips`) and every Bleeding card taken when offered (Bad Blood, Twist
the Knife, Mark, Cheap Shot, Con Artist, Switchblade, Mutual Friend). Paired with the expert at R.

| | expert at R | committed Grifter | B - A |
|---|---|---|---|
| Act 1 survival | 95.7% | 87.7% | **-8.0 [-12.3, -3.7]** |
| act damage | 67.4 | 77.9 | +10.5 [7.1, 13.9] |
| ordinary: HP / turns | 7.0 / 3.75 | 7.6 / 3.34 | +0.6 / -0.41 |
| elite: HP / turns / best turn | 8.3 / 4.65 / 28.7 | 11.5 / 4.68 / 30.1 | +3.2 [2.1, 4.3] / 0.0 / +1.4 |
| boss: HP / turns / damage a turn / best turn | 17.2 / 8.58 / 22.9 / 42.7 | 19.0 / 7.46 / 23.2 / 44.8 | +1.8 [0.4, 3.2] / **-1.11** [-1.40, -0.82] / +0.3 / +2.1 |
| boss: Bleeding on enemies t3 / t6; share of damage Bleeding / Exposed | 0.7 / 2.2; 8% / 20% | 5.0 / 14.8; **37%** / 14% | |
| boss deaths (Cage / Vault / Roofs) | 6 / 3 / 0 | 11 / 7 / 14 | |

- The census's Bleeding targets are met by the line (measured): **37% of the boss's damage** (target 30%; the old
  forced grifter's 5.5%) and **14.8 stacks** on the board as turn 6 starts (target 10 or more; was about 1). Bleeding
  is a plan.
- It is still a weaker line than the expert (measured: -8 points), as every forced line is (the census's forced
  grifter was 65.3% at today's rules, 26 points under the expert): it gives up Block, draw and Grit for lips cards,
  and it lands most of its rares and uncommons too rarely to assemble (its leaving decks hold Bad Blood 0.28 and Twist
  the Knife 0.20 a build). Its deaths are the Roofs, the warned Ragman (14 of 47), a single target where The Long Con
  does no sweeping and a 2-energy turn 1 costs the most.
- What it does not yet do (measured): its damage a turn at the boss (22 median, 42 at P90) is the expert's. Bleeding
  replaces the hits it crowds out instead of multiplying them, because the line rarely holds the multiplier. The
  assembled engine (5.5, arm g3) is the test of whether the three steps multiply.

### 5.4 Fight only: turns to kill each elite and boss form, by the builds each arm left (measured; `sim:damage fight`, 40 builds an arm, one shuffle a fight, 70 HP on day 11 with the late-act flags; every symbol step asks 99, so the fight ends when the case's largest enemy falls; the arm's overrides in force)

Turns to kill, mean (Big Sal 39 HP, the Peacoat 52, the Professor, the Ragman 165 on Hard), and the elite and boss
tiers' damage a turn and best turn (median / P90 / max). The builds differ by arm (each arm's runs left its own), so
these rows are not paired.

| builds | Big Sal | the Peacoat | the School | the Cage | the Vault | the Roofs | elite: damage a turn / best turn | boss: damage a turn / best turn | boss: Bleeding t3 / t6; share Bleeding |
|---|---|---|---|---|---|---|---|---|---|
| expert at R | 3.4 | 6.5 | 7.2 | 8.6 | 9.2 | 10.7 | 18/34/82 / 33/45/82 | 20/42/103 / 44/62/103 | 1.1 / 2.5; 8% |
| + The Long Con | 3.8 | **5.5** | **6.0** | **7.5** | **8.1** | **7.4** | 20/39/62 / 38/49/62 | **25/48/87 / 51/64/87** | 4.8 / 13.4; 25% |
| + Bad Blood | 3.3 | 5.8 | 6.5 | 7.7 | 8.8 | 9.4 | 20/35/62 / 34/46/62 | 22/45/75 / 48/62/75 | 4.1 / 5.4; 18% |
| + Twist the Knife | 3.3 | 5.9 | 6.1 | 7.9 | 8.3 | 9.8 | 19/36/58 / 34/49/58 | 24/45/79 / 48/60/79 | 0.8 / 1.7; 6% |
| committed Grifter (g1) | 4.3 | 5.8 | 5.8 | **7.3** | 8.2 | **7.4** | 18/41/79 / 39/55/79 | 24/48/78 / 49/65/78 | 6.5 / 16.2; 33% |
| the assembled engine (g3, 5.5) | 3.4 | **5.0** | **5.6** | **6.7** | **7.4** | **6.7** | 21/44/81 / 42/59/81 | **27/54/110 / 56/77/110** | 6.0 / 15.3; 27% |
| the census's target (a committed build) | | 4 | | 6-7 | | | | 25 / 60; best 60 / 100 / 150+ | 30%; 10+ at t6 |

- **The Long Con is the one of the three that moves the ceiling** (measured): with it the expert's builds kill the
  Ragman 1.1 turns sooner in the Cage and 3.3 sooner on the Roofs, the Peacoat a turn sooner, and its boss damage a
  turn reaches the census's median target (25) with a best turn of 51 at the median. Its growth is in the fight's
  back half: its Bleeding share is 25% overall and its stacks pass 13 as turn 6 starts. Big Sal (a 3-4 turn race) is
  the one fight it slows, by the turn it is played: the "marginal in a short fight" its shape promises.
- Bad Blood and Twist the Knife each move the boss half a turn to a turn alone (measured): payoffs of a base that the
  expert's mixed deck mostly does not have.
- No line reaches the census's best-turn tail (100 at P90, 150 in 300 runs): the assembled engine's best turn is 56
  at the median and 77 at P90, its largest 110 (R: 44 / 62 / 103). Bleeding raises the floor of every later turn
  rather than making one huge turn, which is Noxious Fumes' shape, not Limit Break's; Twist the Knife on a doubled
  stack is the Grifter's one huge turn, and a Grifter that holds all three is rare in Act 1 (5.3). The tail belongs
  to a whole-turn multiplier, which the Bruiser's designer owns (Grit doubled, Heavy Blade's shape).

### 5.5 The assembled engine: all three in every expert deck (measured; arm g3: R, The Long Con, Bad Blood and Twist the Knife in the starting deck, Con Artist retuned in the pool; the expert's own picks; paired with R)

| | R | assembled | B - A [95%] |
|---|---|---|---|
| Act 1 survival | 95.7% | 98.7% | +3.0 [0.7, 5.3] |
| act damage | 67.4 | 62.6 | -4.7 [-7.6, -1.9] |
| ordinary: HP / turns | 7.0 / 3.75 | 5.5 / **3.05** | -1.4 [-1.8, -1.0] / **-0.70** [-0.75, -0.65] |
| elite: HP / turns / damage a turn / best turn | 8.3 / 4.65 / 16.9 / 28.7 | 9.8 / 4.26 / 18.4 / 33.4 | +1.5 [0.5, 2.6] / -0.38 / +1.50 [1.05, 1.95] / **+4.7** [3.6, 5.7] |
| boss: HP / turns / damage a turn / best turn | 17.2 / 8.58 / 22.9 / 42.7 | 16.2 / **6.99** / **27.0** / **55.3** | -1.0 [-2.2, 0.2] / **-1.59** [-1.83, -1.35] / **+4.04** [3.42, 4.65] (+18%) / **+12.6** [10.7, 14.5] (+30%) |
| boss: damage a turn median / P90 / max; best turn median / P90 / max | 21/39/75; 42/56/75 | **25/51/103; 54/73/103** | target 25 / 60; 60 / 100 / 150+ |
| boss: Bleeding t3 / t6; share Bleeding / Exposed | 0.7 / 2.2; 8% / 20% | 5.5 / **15.5**; **31%** / 13% | targets 10+ and 30% |
| plays / spends a run: The Long Con, Bad Blood, Twist the Knife | | 4.0 / 2.5, 3.6 / 3.3, 3.3 / 4.2 | |

- **The three steps multiply** (measured): together they add 18% to the boss's damage a turn and 30% to its best turn,
  more than the sum of the three alone (+6%, +3%, -1%; 5.2), and cut the Ragman to 7 turns, inside the census's
  committed-build target (6-7). Damage a turn at the boss reaches its median target (25); the best turn's median (54)
  is near its target (60) and its tail is short of it (P90 73 against 100, the largest 103 against 150). Bleeding is
  31% of the boss's damage with 15.5 stacks as turn 6 starts: both targets met.
- **This is the expert's mixed deck with the engine handed to it**, not a Grifter: the line that has to find the
  cards (g1, 5.3) holds them too rarely. Two consequences for the builder (inferred): The Long Con, a rare, is the
  piece a run must find, and the uncommons are worth their slot only once it is in (5.2's alone rows); so the elite
  route, whose rewards hold more rares and uncommons (rule 123), is the Grifter's way to its engine, as BRIEF 5.4 wants.
- **Ordinary cases fall to 3.05 turns** (target mean 3.3-3.7) and elites cost 1.5 HP more: Bleeding on every person
  clears waves before they matter, and a 2-energy Habit on turn 1 of a 4-turn elite is a turn given away. The enemy
  growth that lands with these cards has to hold the ordinary case's length: more HP on an ordinary case's later
  waves (rule 176), which a Bleeding sweep has to chew through, rather than a weaker card.

### 5.6 The STAND-IN bench of the builds each arm left (measured; `st/benchbuilds.ts`: the builds of dev[0..40) that left Act 1, each on the bench's ten harder Act 1 fights, Hard, 2 shuffles a fight, played by the expert; a build's value is the mean over its fights of minus the HP lost, a death 100 more; paired by run seed)

| builds | value | paired with R's builds | the Peacoat (Block against Two Swings): HP / deaths / turns | the water tower: HP / deaths | the Cage (the boss at bench numbers): HP / turns |
|---|---|---|---|---|---|
| expert at R (39) | -21.0 | | 44.9 / 24 of 78 / 7.3 | 22.8 / 7 | 25.5 / 9.3 |
| + The Long Con (40) | -14.6 | **+6.6 [3.6, 9.5]** | 31.4 / 7 / 5.8 | 15.7 / 0 | 22.6 / 8.5 |
| the assembled engine, g3 (39) | **-12.8** | **+8.2 [4.9, 11.6]** | 24.6 / 1 / 4.9 | 12.5 / 0 | 23.8 / 7.8 |
| the committed Grifter, g1 (30) | -18.2 | +2.1 [-1.1, 5.2] (29) | 40.9 / 7 / 5.7 | 20.6 / 0 | 29.6 / 8.2 |

- **The first leaving build that grows** (measured). The census found every line's leaving build scoring the expert's
  within the noise (-0.8 to +2.4). A build that carries The Long Con scores 6.6 better on the bench, whose fights are
  longer and harder than Act 1's (the stand-in for Acts 2 and 3), and the assembled engine 8.2 better: the Peacoat,
  which killed a third of the expert's benched builds, kills 7 of 80 with The Long Con and 1 of 78 with the engine.
  That is the shape BRIEF 5.10 asks for: a spike that is a cost in a short fight (elites +1.4 HP in Act 1, 5.2) and
  breaks the long ones.
- (The bench's own `sim:bench` gave R's builds -21.0 too, so this script and the tool agree where both can run.)

### 5.7 The weaker preset: mid (measured; Hard, dev[0..300), paired)

| arm | mid's Act 1 survival | act damage | boss: turns / damage a turn / best turn | the expert, same arm |
|---|---|---|---|---|
| base | 22.7% | 122.7 | 9.4 / 15.0 / 31.1 | 90.7% |
| R | 37.0% (**+14.3 [9.0, 19.7]** on base) | 119.1 | 9.4 / 17.1 / 34.5 | 95.7% (+5.0) |
| R + The Long Con in the deck (m2) | 56.7% (**+19.7 [13.1, 26.3]** on R) | 110.4 (-8.8) | 8.1 / 20.3 / 38.9 (-0.95 turns, +3.7, +5.8) | 96.7% (+1.0) |
| R + Bad Blood in the deck (m3) | 49.7% (+12.7 [6.2, 19.2] on R) | 109.6 (-9.6) | 9.0 / 19.3 / 36.7 (-0.19 turns, +2.5, +3.2) | 97.3% (+1.7) |
| R + Twist the Knife in the deck (m4) | 41.3% (+4.3 [-2.4, 11.0] on R) | 109.4 (-9.8) | 9.0 / 18.1 / 35.5 (+0.21 turns, +1.0, +1.9) | 95.0% (-0.7) |
| R + the assembled engine in the deck (m5) | **69.0%** (**+32.0 [24.7, 39.3]** on R) | 98.8 (-20.3) | **7.1** / **23.9** / **49.1** (-2.0 turns, +7.3, +15.8) | 98.7% (+3.0) |

- Each weaker preset still pays more than the one above it (measured: mid survives Act 1 30 to 68 points less than
  the expert on every arm), but **both changes close the gap**. The rules (above all Shaken at a third, a
  defence that needs no skill to use) give mid three times the expert's gain; the engine, two of whose three cards
  are played once and work by themselves, gives mid about what it gives the expert, and mid had far more to gain. A
  power that needs no conditions is played as well by a weak player as by a strong one: Demon Form is the same.
- Read with the expert's ceiling (95.7% at R leaves 4 points to gain), the expert's gain is capped here, not small:
  its boss damage a turn rises 18% (5.5) against mid's 44%.
- What this asks of the enemy growth that lands with the cards (inferred): size it on the expert with the engine
  (Hard first, BRIEF 5.11), and read mid after; a mid at 60-75% of the expert's survival is the census's guess, and
  m5's 69% against the expert's 98.7% (70%) sits inside it at today's enemies, so the growth should cut both, not mid
  alone.

### 5.8 Is the Grifter held back by the bot? (measured; disproved)

The leaf prices an enemy's Bleeding at 1 a stack up to the turns it can still act (`eval.ts enemyStatus.bleeding`),
while a stack of N fed by The Long Con is worth N a turn to the end. If that undervalued Bleeding, the committed
Grifter would play its engine badly. Probe: g1 with the leaf at 3 a stack (`--eval enemyStatus.bleeding=3`), paired:
survival -2.0 [-5.3, 1.3], act damage **+3.1 [1.6, 4.6]**, elites +1.2 HP, the boss's best turn -3.0. The Long Con
is played more (4.75 a run against 4.25) and the fights go worse: pricing the wound higher makes the bot grow it
when it should kill. The bot plays the Bleeding it has; no bot fix. (As the census found for Grit.)

### 5.9 Extra loose's The Long Con, and Blackjack (measured)

**The Long Con at extra loose** (e2x: 3 a turn, stood in by 4 with today's decay; paired with the loose card, e2):

Survival +1.7 [-0.1, 3.4], act damage -2.5 [-3.9, -1.1], elites -0.8 HP and -0.22 turns, the boss -1.0 HP and
-0.28 turns, its damage a turn +0.9 and best turn +1.6. The step from 2 to 3 a turn is a third of the step from no
card to the loose card (5.2: boss -0.80 turns): the loose number carries most of the card's effect, and extra loose
adds a margin, not a new card.

**Blackjack held from the run's start, with the loose rules** (b1: R plus `exposedBps=17500`; paired with R): survival
0.0 [-2.5, 2.5], act damage -1.0 [-2.6, 0.6], elites -0.19 turns and +0.65 HP, the boss -0.50 turns [-0.65, -0.36],
-1.2 HP, damage a turn +1.58 [1.27, 1.90] (+7%), best turn **+4.5 [3.6, 5.5]**, and the largest boss turn in any arm
here, **116**. It is the relic of the big turn: Exposed multiplies the expert's Grit-and-multi-hit turns, which is
where the census's tail lives. Held from the start it is an upper bound; an elite's relic arrives on day 3 to 9.

## 6. Loose and extra loose, and which the owner will prefer

| card or relic | loose (the default) | extra loose | the owner, I expect |
|---|---|---|---|
| Exposed, Shaken, Bleeding (2.5) | x1.5 fresh; a third; fresh | x1.75 fresh; a third; fresh | **loose**: fresh is exactly his sentence, and x1.75 in the rule takes the job of the relic an elite pays for |
| The Long Con | 2 a turn to all, cost 2 (1) | 3 a turn to all, cost 2 (1) | **extra loose**: it is the card he asked for ("absolutely pop off"), and 3 a turn reads as a real wound in Act 1's 3-wave rooms; measured, the step adds a third of the card's effect again (5.9), a margin he will feel and not a different card |
| Bad Blood | cost 1, double (triple) | cost 0, double (triple) | **loose**: doubling is already quadratic; at 0 it is in every Grifter deck and the timing stops costing anything |
| Twist the Knife | 4 + 1 a Bleeding (6 + 2) | 4 + 2 (6 + 3) | **extra loose**: the cash-in is where a built deck sees the number; Spire's Heavy Blade is x3 and x5 |
| Mark | 4 (6), common | 5 (7) | loose: under The Long Con it is already 4 a turn to the end |
| Sweat Him | 2 Shaken, Bleeding = Shaken (3 Shaken) | Bleeding = twice the Shaken | loose: it doubles as defence, and twice the Shaken is 10+ Bleeding from a deck built for Shaken |
| Con Artist | cost 1 (0), 4 | cost 1 (0), 5 | **extra loose**: 5 is Sadistic Nature's number, and the Grifter's crowd fights are where he got overwhelmed |
| Blackjack | Exposed x1.75 | x2 | loose: at x1.75 it already makes the largest boss turn measured here (116, 5.9); x2 doubles every Exposed hit and eclipses Grit, the system he already likes |
| Straight Razor | 1 Bleeding a hit that takes HP | 1 a hit that lands | loose: the condition is the fiction (a cut, not a parried blow) and keeps Block meaningful against it |
| Switchblade | 2 | 3 | either |

Over all, I expect the owner to play extra loose's Grifter and keep loose's rules: the spikes are where he asked for
more ("everything that is excitingly overpowered is also balanced"), the rules are where he asked for "a little bit
more". Both tunings need the enemy growth of BRIEF 5.10 beside them: every arm in section 5 makes Hard easier for the
expert at today's enemy numbers.

## 7. Pictures (for `art-topup-2.md`; the builder writes them there, this step writes no other file)

- `the_long_con` (card, reworked): a grifter in a good overcoat counting a thin fold of the mark's money in a diner
  booth at night, while through the rain-streaked window the mark waits at a bus stop with his pockets turned out.
  Keep today's picture if it already shows a slow con.
- `bad_blood` (card, new): a back room at a card table under one green lamp, two men half out of their chairs glaring
  at each other, a third reaching inside his coat, a spilled glass running dark across the felt.
- `twist_the_knife` (card, reworked): a thug doubled over against a brick wall in an alley, the grifter leaning close
  to say something in his ear, a short blade glinting low between them.
- `sweat_him` (card, new): an interrogation room, a man in shirtsleeves under a bare bulb with sweat through his
  collar, the grifter's hat on the table and a cigarette burning down in a tin ashtray.
- `blackjack` (relic, new): a leather sap with a braided wrist loop lying on a folded racing form.
- `straight_razor` (relic, new): a bone-handled barber's razor, folded, on a damp bar towel beside a shot glass.

## 8. For the builder

1. Fresh: the `EnemyState` field, `applyStatus`, `decayStatuses`, `bleed`, the end of rule 53; rules 53, 76, 77 and
   186 and the glossary; the observation's per-status `fresh` and its client ask (combat screen, status chips and
   tooltips). A regression test each: Rough Up's 1 Exposed covers two of your turns; Mark ticks 4, 4, 3, 2, 1; a
   Bleeding fed every turn does not drop; Shaken and statuses on you are untouched.
2. Shaken's constant (rule 75) and the wiki's examples (`pnpm --filter @yard/wiki rules`).
3. The renderer's "each enemy's" phrase (Bad Blood); the `applyStatus` one-target shortcut (3.2), with a test that a
   targetless all-enemies part reading `chosen` gives the same per enemy with one enemy on the board as with two.
   Check `damage` for the same shortcut.
4. Blackjack's static (`damage.ts hitFactors`); Straight Razor's hook (`triggers.ts`, rule text above).
5. `content-plan.test.ts`: the Grifter's rarity split holds; the relic table changes (Rap Sheet -> Blackjack, Forged
   Warrant -> Straight Razor; 56 stays).
6. The bot: the leaf prices an enemy's Bleeding at 1 a stack up to its life; 5.8 measured that this does not hold
   the Grifter back. `sim:bench`'s runs drop `--card` and `--relic` (Progress, 21:08): fix `bench.ts runBuild`.
7. Done is the fire census, not the effect: the probes show each card played about 4 times a run by the expert and
   by mid (5.2, 5.7); `pnpm sim:coverage` on the built content is the gate. Re-measure 5.2 to 5.6 on the built fresh
   rule: every stand-in here is an upper bound.
