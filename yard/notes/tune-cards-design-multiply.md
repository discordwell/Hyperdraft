# tune-cards-design-multiply: scaling from systems that multiply, across a fight and across a run

A design, not a build (2026-12-06). One of five designers' angles on the card work after the damage census
(`tune-damage-census.notes.md`). This angle: Grit times hits as a real archetype, a doubler, Bleeding as a plan with
a way to double it, attacks that grow, a payoff that counts the deck, and at least two systems per deck that combine.
Nothing in the game changed: the probes ran as content overrides on unused card ids, and their scratch is outside the
repo.

Labels: **measured** (a probe in section 5, with its seeds and preset), **inferred** (arithmetic on measured numbers
or on the rules), **guess** (judgment).

## Progress

- 20:05 read the brief's 5.2-5.4, 5.8, 5.10 and 5.11, the late notes (5.14), the rulings (1-29; the newest copy is the
  same as yard-core2's), the census, the research note (`tune-research-bold.md`), every card and relic, the effect
  vocabulary (core `ops.ts`, `engine/interpreter.ts`, `engine/triggers.ts`) and the bible's rules 13, 21, 54 and 64-79.
  No earlier file of this name existed.
- 20:15 wrote a probe tool (scratch). It adds probe cards or relics to each leaving build in the census's run files,
  pairs two fight-mode files by build, case and sample, and pairs two whole-run files by seed. The overrides set card
  ids that the expert takes on 0% of offers (so they are in no leaving build) to the new text: `bad_temper` became
  Hard Case, `dutch_courage` See Red, `the_long_con` Bad Blood, `twist_the_knife` Rub Salt In, `case_board` Case the
  Joint and later The Whole Picture, `double_dealing` On the Payroll, and `eureka` Method. `haymaker` and `theory`
  were changed in place.
- 20:32 round 1 (eleven arms on the expert's builds) finished. Hard Case, Bad Blood (with or without Rub Salt In) and
  See Red moved the boss fight. Case the Joint, On the Payroll (as energy), Method and Theory did nothing. The expert's
  mixed builds hold few scry cards, no draw engine, few Hunches, and a Theory only rarely.
- 21:30 rounds 2-5 finished: the committed builds (the forced bruiser, grifter, legwork, fixer and scholar, and the
  owner's deck), the extra-loose arms, two more texts for On the Payroll, Theory old against new, a Press Clippings
  proxy, and a third Case the Joint text.
  - The bruiser package meets the census's best-turn targets, and Bad Blood with Rub Salt In meets its Bleeding targets.
  - On the Payroll works only as a draw card: energy alone adds nothing, because the hand is the limit.
  - Case the Joint failed all three texts and is out (section 8).
  - The whole-run third card became On the Payroll: it measured above See Red and covers a third deck.
  - Legwork's power was re-probed as The Whole Picture, after the whole runs.
  - The machine's load average was about 450 for most of this run.
- 22:12 the whole runs finished (expert on Hard, dev[0..300); mid on Hard, dev[0..200)). Each card was held from the
  start, paired by seed. Then the extra-loose Hard Case and Bad Blood were run the same way.
  - The finding that changes the design: at Spire's costs (Hard Case 3, Bad Blood 2) the growing Habits cost the
    expert survival in Act 1 (-4.0 and -2.3 points). The turn they cost is not repaid in 3-turn cases, and on an
    elite's first turn it is a turn without Block.
  - One energy cheaper, they gain survival: Hard Case at 2 +2.7, and Bad Blood at 1 (3 a turn) +5.0. Against their
    loose arms that is +6.7 and +7.3 points [3.4, 9.9] and [3.9, 10.8].
  - So the loose costs move down by one: Hard Case 2, Bad Blood 1 (sections 3.1, 3.4 and 6).
  - On the Payroll pays at every tier: +4.3 points for the expert and +19.0 for mid.
  - `sim:bench` ignores `--card` (its runs do not take `overrides.cards`; a sim tool gap, not fixed here), so the
    bench was rerun through its job on the builds the census runs left (scratch `bench2.ts`).
- 22:30 the bench finished: Hard Case +9.5 [6.0, 13.0], On the Payroll +7.5 [3.7, 11.4], Bad Blood +2.1 [-1.5, 5.6].
  The Whole Picture's extra loose was probed twice: drawing on a scry measured nothing; drawing 2 more a turn measured
  0.54 turns over loose. Every probe is done; no repo file other than this one was changed.

## 1. The short answer

- **Every deck gets two systems that multiply each other, and one Habit that makes every later turn stronger.** The
  game already has Spire's per-hit formula (rule 65: the number, plus Grit, times 1.5 on Exposed). What it lacks is cards
  that grow an axis every turn or multiply it. Each deck below gets its own axis, so the five do not all become Grit
  decks (the owner: "too samey"):

  | deck | system 1 (grows) | system 2 (multiplies it) | the Habit (rare) | the half-spike (uncommon) | the bodies |
  |---|---|---|---|---|---|
  | Bruiser (boot) | Grit, every turn | hits a turn (Flurry, Sucker Punch, Combination, Bar Brawl), and Grit counted three times on Haymaker | **Hard Case** | **See Red** (double your Grit) | **Haymaker** reworked, Flurry, Spit on Your Hands |
  | Grifter (lips) | Bleeding on every enemy, every turn | doubling it (Catalyst's shape); Con Artist's 3 for each status applied, times the crowd | **Bad Blood** | **Rub Salt In** (double its Bleeding; upgraded: every enemy's) | Cheap Shot, Mark |
  | Fixer (key) | cards from pairs, every turn | cards played a turn (Combination, Snap Judgment), and hits counted from the keys in your deck, which grow over the run | **On the Payroll** | **Calling In Favors** | Pick the Lock, the pairs |
  | Scholar (book) | Grit from each Hunch | hits counted from the different symbols in your hand | **Method** | **Theory** (merged with Elementary) | Cross-Reference |
  | Legwork (lens) | cards drawn, every turn | cards revealed by scrying this encounter, counted by Paper Trail | **The Whole Picture** | **Paper Trail** reworked | Snoop, Shoe Leather |

  For the run there is one rare relic, **Press Clippings**: at the start of every encounter you gain Grit for each
  elite case closed this run, so the elite route compounds over three acts.
- **Fewer, sharper.** Eleven cards and one relic.
  - Nine cards use the engine's current vocabulary and were probed as overrides.
  - Paper Trail, Calling In Favors and Press Clippings each need one new count. None of them needs a new rule beyond
    the count's own sentence.
- **Headline** (measured: the expert plays, on Hard, fight only; builds paired with and without the card):
  - One Hard Case added to the expert's 40 mixed leaving builds kills the Ragman 2.3 turns sooner (9.8 to 7.5).
  - On the forced bruiser's builds, Hard Case, See Red and the reworked Haymaker together kill him in 5.7 turns
    (from 7.6). The best boss turn goes from 49 to 84 at the median (P90 66 to 123, max 100 to 174), which is the census's
    target ("60 / 100 / 150 or more").
  - Bad Blood with Rub Salt In puts 10.3 Bleeding on the board as turn 6 starts (from 0.8). Bleeding becomes 24% of
    the forced grifter's boss damage (from 3.5%).
  - On the Payroll on the forced fixer's builds kills the boss 2.3 turns sooner and saves 5.0 HP; its extra-loose text
    does 4.4 turns and 8.6 HP.
- **Whole runs** (measured: the expert, Hard, dev[0..300), each card held from the start):
  - At Spire's costs the growing Habits cost survival: Hard Case at 3 loses 4.0 points [-8.5, 0.5], and Bad Blood at 2
    loses 2.3 [-6.3, 1.6]. The expert plays them in 38-42% of ordinary fights, where the turn they cost is not repaid,
    and on an elite's first turn, which then goes without Block.
  - One energy cheaper, they gain survival: Hard Case at 2 +2.7 [-1.1, 6.5], and Bad Blood at 1 +5.0 [1.7, 8.4].
  - On the Payroll gains 4.3 [0.8, 7.8].
  - For mid, Hard Case gains 18.5 points and On the Payroll 19.0. Half of mid's deaths are at the boss, where the
    powers pay most.
  - So the loose costs are Hard Case 2 and Bad Blood 1 (0 upgraded); Spire's costs are a trap on Hard's Act 1.
- **Which tuning the owner will prefer** (section 6):
  - Extra loose for the Habits: bigger growth at the same, now lower, cost. The step that measured best was the cost,
    and that step is already in loose.
  - Loose for the doublers and the count payoffs. They already double, and a step further makes the turn they land
    end the fight, which removes the decision of when to play them.

## 2. Principles this design keeps

1. **A spike costs a turn, not a condition** (research 12.1). Each Habit does nothing the turn it lands and grows
   every turn after. Its only condition is the fight's length. It is marginal in a 3-turn case and decisive in a
   5-6-turn elite or an 8-10-turn boss, so the elite route is the bold player's choice (the owner, BRIEF 5.2).
   **On Hard the turn has to be cheap.** Measured (section 5.3): at Spire's costs the two growing Habits lose the
   expert 2-4 points of Act 1 survival, and one energy less turns that into a gain of 3-5.
2. **A combo piece has a floor** (act1-rulings 15; the owner on greed, BRIEF 5.3).
   - Every doubler adds before it doubles: See Red gains 1 Grit first and Rub Salt In applies 2 Bleeding first. When
     the engine never comes, each is still an Inflame or a Mark.
   - Every count payoff has a base: Theory's first hit and Paper Trail's 3.
3. **No cap does a safety job.** None of these cards carries a cap.
   - Grit, Bleeding, Exposed and energy all reset when the encounter ends (rules 83 and 97), so lingering earns nothing
     that leaves the fight.
   - Two things persist, Calling In Favors' count of your deck and Press Clippings' count of elites. Neither can be
     farmed: a case is played once (rule 122), and a deck changes only between fights.
4. **Spend-or-play is the tax** (the census: the forced bruiser loses 20 points of survival to it).
   - So the spikes are Habits played once, and the doublers are one-shot Skills.
   - Each card carries one symbol of its deck, so it can always be spent.
5. **Rarity** (BRIEF 5.14; owner-late-notes items 3 and 5).
   - The Habits are rare, and each is the swingiest card of its deck.
   - The doublers and count payoffs are uncommon, so a run with no rares still finds a spike.
   - The bodies stay common. Once a Habit is in, a common is the right pick: Flurry after Hard Case, Cheap Shot after
     Bad Blood.

## 3. The cards

Each entry gives:
- the card's type, cost, symbols, rarity and the slot it takes;
- both faces as the engine renders them (core `cardText`, read from the override), and the data;
- which decks want it, and the decision it makes on the turn it is drawn;
- what it does to a fight, with section 5's measurements or inferred numbers;
- whether it pays now or later, and its floor;
- its loose and extra-loose numbers.

### 3.1 Hard Case (the Bruiser's power)

- **Rare Habit, boot, cost 2.** It takes Dutch Courage's rare slot. Dutch Courage was taken on 0 of 57 offers, and it
  reads Drunk once, "a rarer Knuckle Up" (research 12.9). Mean Drunk, uncapped, keeps drink-into-Grit in the deck.
- **Text.** Base: "At the start of your turn, gain 2 Grit." Upgraded: "At the start of your turn, gain 3 Grit."
- **Data.** `passives.triggers: [{ on: "turnStart", when: null, effect: [{ op: "gainGrit", n: 2 }] }]` (3 upgraded).
  It uses the current vocabulary and needs no new rule.
- **Who wants it.**
  - The Bruiser first. Every hit of Flurry, Sucker Punch, Combination and Bar Brawl carries the Grit, and Low Blow
    turns the Grit into as much Exposed.
  - The owner's deck (draw, Grit, multi-hits and Block) wants it as much: it is the owner's winning line with its
    missing piece.
  - Theory and Calling In Favors are multi-hits too.
- **The decision when drawn.** It costs two energy for nothing this turn.
  - In a 3-turn ordinary case, spend it for its boot.
  - In an elite or a boss, play it on turn 1 or 2 and take that turn's hit, or wait for a turn whose intent is small.
- **What it does** (measured; section 5; these fight probes ran at cost 3, and cost 2 kills as fast).
  - On the expert's mixed builds, the boss falls 2.3 turns sooner, damage a turn goes from 20 to 25 at the median
    (P90 41 to 57), and the best turn goes from 44 to 62 (P90 65 to 88).
  - Grit as turn 6 starts goes from 1.2 to 8.0. Fights that reach 3 or more Grit by turn 6 go from 28% to 93%, and 6 or
    more from 2% to 73%. The census's bruiser target was 70% and 30%.
  - Growth over a fight (turns 7-8 over turns 1-2) goes from 1.05 to 1.49, and for the owner's deck from 1.07 to 1.73.
  - The expert plays it in every boss fight and in 91% of elite fights.
  - In whole runs (held from the start), the cost decides it. At 3 the expert's survival falls 4.0 points and its act
    damage rises 14.5 HP: it plays the card in 38% of ordinary fights, which then cost 2.8 HP more, and its elite
    fights cost 3.5 HP more though they are 0.5 turns shorter.
  - At 2, survival rises 2.7 points, act damage is +5.8, the boss costs 2.4 HP less in 7.2 turns, and the largest turn
    of a run goes from 41 to 68 at the median (max 150).
- **Now or later.** Later. The turn it lands costs about 4 damage at cost 3 (16 against 20 on turn 1). From turn 4 it
  adds 12-20 a turn on a mixed deck (inferred from the turn curves in section 7).
- **Floor.** A boot to spend in any case. In a fight long enough to play it, it never misses, because it is not an
  Attack.
- **Loose / extra loose.**
  - Loose: cost 2, +2 a turn (+3 upgraded). Spire's Demon Form costs 3. Measured here at 3 against 2:
    - in fights, the same kill turn, and 1.1 HP less a boss fight [0.3, 1.8] and 1.7 less an elite fight [0.8, 2.6];
    - in whole runs, 6.7 points of survival [3.4, 9.9] and 8.7 HP less over the act.
  - Extra loose: cost 2, +3 a turn (+4 upgraded): bigger growth at the cost that measured best. Not probed; the
    upgraded loose face (+3), measured, kills 0.2 turns faster than the base one.

### 3.2 See Red (the Bruiser's doubler)

- **Uncommon Skill, boot, cost 1.** It takes Throw Him Out's slot. Throw Him Out is a census damage dead end (12/16
  with a Fill on the kill): it does the case's job dressed as a fighter's card.
- **Text.** Base, as the renderer words it: "Gain 1 Grit. Gain Grit equal to your Grit. Exhaust." Upgraded: the same
  without Exhaust. "Gain 1 Grit, then double your Grit" says the same thing better; that is a change to the text
  function (section 9).
- **Data.** `[{ op: "gainGrit", n: 1 }, { op: "gainGrit", n: { base: 0, per: 1, of: { count: "statusStacks", status:
  "grit", target: { sel: "player" } } } }]`, keywords `["exhaust"]` (none upgraded). It uses the current vocabulary.
- **Who wants it.**
  - The Bruiser: Hard Case, Spit on Your Hands, Knuckle Up and Brass Knuckles feed it.
  - The Scholar with Method.
  - The owner's deck, whose Grit comes from spending Spit: two Spits spent and a See Red make 6 Grit.
- **The decision when drawn.** Double now, or hold it for a turn with more Grit, or spend it for its boot. Holding it
  means not drawing it again until the next shuffle, because it is not Pocket. With Hard Case in play the right answer
  changes every turn.
- **What it does** (measured).
  - Alone in a mixed deck, it brings the boss 1.6 turns sooner and raises the best turn by 7.
  - With Hard Case and Haymaker on the forced bruiser, see the package in section 5.2.
- **Now or later.** Both. It is 2 Grit at once with none in hand, and it doubles whatever Grit the deck has built.
- **Floor.** 2 Grit for 1 energy, which is Knuckle Up's base.
- **Loose / extra loose.**
  - Loose: gain 1, then double; Exhaust. Upgraded, no Exhaust: Limit Break's shape.
  - Extra loose: gain 2, then double (a floor of 4); Exhaust. Upgraded, no Exhaust.

### 3.3 Haymaker, reworked (the Bruiser's single hit that counts Grit)

- **Common Attack, boot, cost 2.** It stays in its slot. Today it is a census dead end: 15/20 flat, taken on 100% of
  the expert's offers, and worth -1.4 HP to it.
- **Text.** Base: "Deal 14 damage, plus 2 for each Grit you have." Upgraded: "Deal 18 damage, plus 4 for each Grit
  you have." Rule 65 adds Grit once more, so Grit counts 3 times (5 upgraded): this is Heavy Blade.
- **Data.** `damage({ base: 14, per: 2, of: grit })`, upgraded `{ base: 18, per: 4 }`. It uses the current
  vocabulary.
- **Who wants it.** The Bruiser, the Scholar with Method, and any deck with a Grit source. It is the one-target answer
  beside the multi-hits that spread over many targets.
- **The decision when drawn.**
  - Swing now, or after this turn's Grit lands (See Red first).
  - One big hit on the boss, or Flurry's three hits on the crowd.
- **What it does** (measured).
  - In builds with no Grit it changes nothing: the expert's builds -0.03 turns; the forced bruiser's -0.22.
  - In the package it is the card that lands the largest turns.
- **Now or later.** 14 now (one under today's 15). Later it is 14 + 3 a Grit: 32 at 6 Grit, 44 upgraded.
- **Floor.** 14 for 2 energy with no Grit. The upgrade is never worse than the base (ruling 15).
- **Loose / extra loose.**
  - Loose: 14 + 2 a Grit (Grit counts 3 times); upgraded 18 + 4 (5 times).
  - Extra loose: 14 + 4 a Grit (5 times); upgraded 18 + 6 (7 times).

### 3.4 Bad Blood (the Grifter's power)

- **Rare Habit, lips, cost 1 (0 upgraded).** It takes The Long Con's rare slot. The Long Con was taken on 0 of 49
  offers. Its job, Exposed that stays, moves to the rule change BRIEF 5.8 asks for (Exposed outlasts the turn).
- **Text.** Both faces: "At the start of your turn, apply 2 Bleeding to all enemies."
- **Data.** `passives.triggers: [{ on: "turnStart", when: null, effect: [applyStatus("bleeding", 2, allEnemies)] }]`.
  It uses the current vocabulary. Each application is a status you apply (rule 156), so Con Artist (3 to that enemy)
  and Switchblade (2 to it) fire once for each enemy, every turn.
- **Who wants it.** The Grifter, and any deck facing crowds (the owner: "you could absolutely get overwhelmed by a
  crowd").
- **The decision when drawn.**
  - One energy now in a fight that will last, or spend it for its lips.
  - In a crowd it is also the answer to the people still to come: it bleeds every arrival from that arrival's second
    turn in the room. Rule 54: a person who is just in sits out the next enemy turn and does not bleed in it.
- **What it does.** Under rule 77, with 2 added a turn and 1 lost a tick, an enemy's ticks run 2, 3, 4 and so on from
  the turn after the card lands. That is 44 over turns 2-9 of a boss fight, to every enemy in the room (inferred).
  Measured on the forced grifter's builds:
  - the boss falls 1.5 turns sooner and costs 2.7 HP less;
  - Bleeding goes from 3.5% to 17.5% of the damage;
  - Bleeding on the board as turn 6 starts goes from 0.8 to 7.4.
- **Now or later.** Later, and quadratically: a little on turns 2-3, most of it from turn 5.
- **Floor.** 2 Bleeding a turn on every enemy, which is Spire's Noxious Fumes at a rare's price. Even in a 3-turn case
  it is 5 HP an enemy (2 + 3).
- **Whole runs** (measured; the expert, Hard, held from the start).
  - At cost 2 with 2 a turn, survival falls 2.3 points [-6.3, 1.6] and act damage rises 6.5. The expert plays it in 42%
    of ordinary fights, which then cost 1.8 HP more.
  - At cost 1 with 3 a turn, survival rises 5.0 [1.7, 8.4] and act damage falls 1.8. Its elite fights cost 8.9 HP
    against the base's 10.2, and its boss fights 18.0 HP against 20.5.
- **Loose / extra loose.**
  - Loose: cost 1 (0 upgraded), 2 a turn. The cost is inferred between the two measured points: the energy turned out
    to be the lever for Hard Case.
  - Extra loose: cost 1 (0 upgraded), 3 a turn, so the ticks run 3, 5, 7 and so on: 80 over turns 2-9 (inferred).
    Measured in fights against cost 2 with 2 a turn: the boss falls 0.7 turns sooner and costs 1.0 HP less, Bleeding
    goes from 16.5% to 21.6% of the damage, and Bleeding on the board as turn 6 starts reaches 10.6. In whole runs it
    is 7.3 points [3.9, 10.8] over that arm.

### 3.5 Rub Salt In (the Grifter's doubler)

- **Uncommon Skill, lips, cost 1.** It takes Cold Feet's slot, which the merge of Cold Feet and Beat Him to It frees.
- **Text.**
  - Base: "Apply 2 Bleeding, then double the target's Bleeding. Exhaust."
  - Upgraded: "Apply 2 Bleeding to all enemies, then double each enemy's Bleeding. Exhaust."
  - The engine renders the second part as "Bleeding equal to the target's Bleeding" on both faces. Aimed at all
    enemies, each enemy reads its own Bleeding, because rule 68 aims the part at each enemy in turn (`aimedAt`). The
    text function has to say "its own Bleeding" there, or the text lies (section 9).
- **Data.** `[applyStatus("bleeding", 2), applyStatus("bleeding", { base: 0, per: 1, of: { count: "statusStacks",
  status: "bleeding", target: chosen } })]`, with Exhaust. Upgraded, both parts are aimed at `allEnemies`. It uses the
  current vocabulary.
- **Who wants it.** The Grifter, with Bad Blood, Mark (4) and Cheap Shot (2). The upgraded face is the crowd's answer.
- **The decision when drawn.**
  - Double now, or wait a turn for Bad Blood to add 2 more first. Each turn waited doubles 2 more stacks and costs a
    tick.
  - Which target: the boss, or (upgraded) the room.
- **What it does.**
  - On a boss with Bad Blood from turn 1, played on turn 5: (5 + 2) x 2 = 14 stacks. They tick 14, 15, 16, 17 and 18
    on turns 5-9, which is 80 HP, against Bad Blood alone's 5 + 6 + 7 + 8 + 9 = 35 (inferred).
  - Measured with Bad Blood on the forced grifter's builds: the boss falls 2.0 turns sooner and costs 3.6 HP less.
    Bleeding is 24.2% of the damage, and 10.3 Bleeding is on the board as turn 6 starts.
  - Alone it is a Mark: the boss falls 0.65 turns sooner.
- **Now or later.** It pays more the later it lands, with a floor now.
- **Floor.** 4 Bleeding on a clean target for 1 energy: Mark's base, with Exhaust.
- **Loose / extra loose.**
  - Loose: apply 2, then double. Upgraded, aimed at every enemy.
  - Extra loose: apply 3, then triple (per 2). Upgraded, aimed at every enemy.
  - Exhaust stays on both. Without it, Bad Blood and a redrawn tripler grow the stacks geometrically every turn. That
    is not breaking the game a little: it is a fight that ends on turn 6 whatever happens.

### 3.6 The Whole Picture (Legwork's power)

- **Rare Habit, lens, cost 1 (0 upgraded).** It takes Case Board's rare slot. Case Board was taken on 0 of 64 offers;
  it is a spend-limit Habit behind the narrow "window of 4" condition the owner complained of in kind.
- **Text.** Both faces: "Draw 1 more card each turn."
- **Data.** `passives.statics: [{ mod: "drawPerTurn", delta: 1 }]`. It uses the current vocabulary; Night Shift
  already uses this modifier, with a cost attached.
- **Who wants it.**
  - Legwork: the window picks which cards the larger hand holds.
  - The owner's deck, which is draw-heavy.
  - Every deck that turns cards played into damage (Combination; On the Payroll's pairs).
- **The decision when drawn.** One energy now for a sixth card every later turn. The spend limit stays 2, so a sixth
  card is one more card to play or one more choice of which two to spend: the play-or-spend question gets one more
  answer every turn.
- **What it does** (measured).
  - On the expert's builds, the boss falls 0.97 turns sooner [-1.36, -0.58] and costs 1.9 HP less [-3.4, -0.5].
  - On the forced legwork's builds, the boss falls 0.56 turns sooner and elites 0.44, at 2.2 HP less an elite.
  - The expert plays it in 98-100% of boss fights.
  - In a fight it is one of the two weakest powers, with Method. It is also the cheapest (1 energy, 0 upgraded), and
    it pays from the second turn of every fight, as a draw. Inferred from On the Payroll, the other draw power, which
    gained survival in whole runs while the growers lost it at Spire's costs; not run in whole runs itself.
- **Now or later.** From the next turn, every turn. It does not grow; it makes every later turn larger. The growth in
  the lens deck comes from Paper Trail.
- **Floor.** A sixth card a turn is never blank.
- **Rarity** (owner-late-notes item 5): this is the "always welcome" kind of rare, Spire's Adrenaline, not a build's
  whole plan. Legwork's plan is Paper Trail's growth, which these extra cards feed.
- **Loose / extra loose.**
  - Loose: cost 1 (0 upgraded), +1 card.
  - Extra loose: cost 1 (0 upgraded), "Draw 2 more cards each turn." Measured against loose on the expert's builds:
    the boss falls 0.54 turns sooner [-0.92, -0.16] and costs 1.1 HP less [-2.1, -0.2]. Against no card, 1.5 turns
    and 3.1 HP.
  - A second extra-loose text, "and whenever you scry, draw 1 card" (Long Way Round's trigger folded in), measured
    nothing over loose (+0.04 turns), because those builds seldom scry. It is left out.

### 3.7 Paper Trail, reworked (Legwork's growing attack)

- **Uncommon Attack, lens and book, cost 1.** It stays in its slot. Today it was taken on 0 of 49 offers, and its
  window cap is a dead end.
- **Text.**
  - Base: "Deal 3 damage, plus 1 for each card you have revealed by scrying this encounter."
  - Upgraded: "Deal 3 damage, plus 2 for each card you have revealed by scrying this encounter."
- **Data.** `damage({ base: 3, per: 1, of: { count: "scriedThisEncounter" } })`.
- **It needs one new count**, `scriedThisEncounter`: the cards rule 86 has revealed this encounter. The count belongs
  to the encounter and resets with it (rule 97).
  - Worth it: it is the only way the lens deck's home action grows inside a fight (the census: "the window does not
    grow from turn to turn").
  - It is a number on the card, not a rule. The wiki's list of counts gains a line.
  - With BRIEF 5.12's scry, count each card the first time a scry reveals it.
- **Who wants it.** Legwork, and the Fixer and Scholar decks that scry for pairs and for Hunch.
- **The decision when drawn.** Play it now for a little, or later in the fight for a lot. Scry first either way.
- **What it does** (inferred; it cannot be probed until the count exists).
  - A legwork deck reveals about 4 cards a turn (Snoop 3, Canvass 4, Shoe Leather 2, Peephole 2), so Paper Trail deals
    about 3 + 4t on turn t: 15 on turn 3, 27 on turn 6, 39 on turn 9. Upgraded, that is 27, 51 and 75.
  - The census's target for growth over a fight is 1.8. This card alone grows 2.8 times, from 11 on turn 2 to 31 on
    turn 7.
- **Now or later.** Later.
- **Floor.** 3 plus whatever the turn's scry revealed: about 6-7 on turn 1 after a Snoop.
- **Loose / extra loose.** Loose: +1 a card (+2 upgraded). Extra loose: +2 a card (+3 upgraded).

### 3.8 On the Payroll (the Fixer's power)

- **Rare Habit, key, cost 2 (1 upgraded).** It takes Double Dealing's rare slot. Double Dealing was taken on 0 of 46
  offers: it is a Fill on a Paired spend, the case-side twin of Master Plan.
- **Text.** Loose, both faces: "At the start of your turn, draw cards equal to the number of Paired cards in your
  hand."
- **Data.** `passives.triggers: [{ on: "turnStart", when: null, effect: [{ op: "draw", n: { base: 0, per: 1, of:
  { count: "pairedInHand" } } }] }]`. It uses the current vocabulary. Rule 13 draws before start-of-turn effects, so
  the hand's pairs are known. A card drawn by a start-of-turn effect never misses and never has dead symbols (rule 169).
- **Who wants it.**
  - The Fixer. Master Plan makes every drawn card Paired, The Fix Is In keeps Paired cards in hand, and a Pocket card
    pairs with the first card drawn.
  - Then whatever turns cards into damage: Combination (4 a card played), Snap Judgment, Calling In Favors.
- **The decision when drawn.** Two energy now for 1-3 cards a turn later. After it lands, energy is the limit, so the
  0-cost cards (Pick the Lock, Ace in the Hole, Tip-Off, Marked Bill) rise in value.
- **What it does** (measured; section 5).
  - The first text tried (energy for each Paired card) did nothing: the boss fell 0.37 turns sooner on the expert's
    builds and 0.89 on the fixer's. The hand, not the energy, is what runs out.
  - As draw, on the forced fixer's builds, the boss falls 2.3 turns sooner and costs 5.0 HP less (9.5 turns from 11.8);
    on the expert's builds 1.35 turns sooner and 2.5 HP less.
- **Now or later.** From the next turn, every turn. Its growth is scaled by the deck's pairs rather than by the turn.
- **Floor.** The run policy's census measures about 1.5 Paired cards in hand a turn, so about +1.5 cards a turn from
  the second turn.
- **Loose / extra loose.**
  - Loose: draw 1 for each Paired card; cost 2 (1 upgraded).
  - Extra loose: "draw 1 card and gain 1 energy for each Paired card in your hand". Measured against the loose text on
    the fixer's builds: the boss falls 2.1 turns sooner, costs 3.6 HP less, and the best turn is 9.7 higher. Against no
    Payroll: 4.4 turns sooner and 8.6 HP less. It is the strongest single card measured here.

### 3.9 Calling In Favors (the Fixer's attack, and the payoff that counts the deck)

- **Uncommon Attack, key, cost 1.** It takes Inside Job's slot (0 of 53 offers). It is the Fixer's first Attack of its
  own (the census: "it has no Attack of its own").
- **Text.** Base: "Deal 2 damage once for each key among the cards in your deck." Upgraded: 3 a hit.
- **Data.** `damage(2, { times: { base: 0, per: 1, of: { count: "symbolsInDeck", symbol: "key" } } })`.
- **It needs one new count**, `symbolsInDeck` with a symbol: the printed symbols of that kind on the cards of your run
  deck. A card with two keys counts twice, a wild is not a key, and Junk shows none.
  - It reads symbols, the one category the bible lets a card sort by, and the deck, which changes only between
    encounters.
  - Worth it: it is the across-run scaler the census asks for, with no per-card state. It makes building a key deck
    the Fixer's damage plan.
- **Who wants it.** The Fixer, and any deck heavy in keys (Duck, Iron Jaw, Applejack, Flurry and Spit on Your Hands are
  all keys). Grit multiplies every hit, so a key-and-boot deck with Hard Case is the bridge.
- **The decision when drawn.** Play it now for the hits, or spend it for its key. At every reward, a key card is also
  one more hit on this card.
- **What it does** (inferred).
  - The starter holds 3 keys (Duck, Duck, Gumshoe), so the card deals 6.
  - A fixer deck holds about 8-9 keys at the Act 1 boss: 16-18 damage, +8-9 for each Grit.
  - About 13 keys in Act 2 and 17 in Act 3: 34 damage, +17 for each Grit, and 51 on an Exposed target with no Grit.
  - With On the Payroll's cards, it is played more than once a turn.
- **Now or later.** It grows over the run, not over the fight.
- **Floor.** 6 for 1 energy from the starter's keys, and 3 hits to carry Grit.
- **Loose / extra loose.** Loose: 2 a hit (3 upgraded). Extra loose: 3 a hit (4 upgraded).

### 3.10 Method (the Scholar's power)

- **Rare Habit, book, cost 1 (0 upgraded).** It takes Leap of Logic's rare slot (0 of 51 offers). All three Scholar
  rares are case-side today, and the census says the Scholar has no power.
- **Text.** "Whenever you get a Hunch, gain 2 Grit."
- **Data.** `passives.triggers: [{ on: "hunch", when: null, effect: [{ op: "gainGrit", n: 2 }] }]`. It uses the
  current vocabulary. Hunch is checked as your turn ends (rule 21), so the Grit counts from the next turn.
- **Who wants it.** The Scholar: Hunch is its home action, and Eureka and Mind Palace bring Hunch more often. Any
  four-symbol spender wants it too. It turns the case's spends into the fight's Grit: Spit on Your Hands' trick as a
  deck's plan rather than one card's.
- **The decision when drawn.** Every later turn: spend for a Hunch and its Grit, or spend for the step the case needs.
- **What it does** (measured).
  - On the forced scholar's builds, the boss falls 1.2 turns sooner (10.6 from 11.7) and elites 1.4 turns sooner.
    Grit peaks at 6.0 (from 1.8), and growth over the fight goes from 1.34 to 1.65.
  - On the expert's mixed builds it does nothing (-0.3 turns). Those decks Hunch about 0.4 times a fight (the run
    policy's census).
- **Now or later.** From the turn after the first Hunch.
- **Floor.** Scholar decks Hunch on most turns. In a deck that seldom does, it is a 1-energy book.
- **Loose / extra loose.** Loose: 2 Grit a Hunch, cost 1 (0 upgraded). Extra loose: 3 Grit a Hunch.

### 3.11 Theory, merged with Elementary (the Scholar's multi-hit)

- **Uncommon Attack, boot and book (a bridge), cost 1.** It takes Theory's slot. Elementary's Scholar slot is freed
  for another designer's card. This is act1-rulings 16-17's same-template pair: "3 for each different symbol", one in
  the hand and one in the window.
- **Text.** Base: "Deal 3 damage once, plus once for each different symbol among the other cards in your hand."
  Upgraded: 4 a hit.
- **Data.** `damage(3, { times: { base: 1, per: 1, of: { count: "differentSymbols", in: "otherCards" } } })`. It uses
  the current vocabulary.
- **Who wants it.** The Scholar (a varied hand is its home), the Bruiser through its boot (the hits carry Grit), and
  the owner's deck.
- **The decision when drawn.** Play it while the hand is varied, before the spends. The cards that make it hit are the
  cards a Hunch wants spent, so play first and spend after.
- **What it does.**
  - Today's Theory is one hit of 3 a symbol (at most 15). This is 1 to 6 hits of 3: about the same number with no Grit
    (12-15 with 3-4 symbols), but every hit carries Grit (inferred).
  - Measured, one copy added in both arms, the new text against the old:
    - on the expert's builds, the boss 0.56 turns sooner and elites 0.42 turns sooner;
    - on the forced scholar's builds with Method, the boss 0.97 turns sooner and 2.6 HP cheaper, with the P90 best turn
      going from 67 to 86 (max 145).
- **Now or later.** Now, and it grows with Grit.
- **Floor.** 3 alone in hand; about 12 in a typical hand.
- **Loose / extra loose.** Loose: 3 a hit (4 upgraded). Extra loose: 4 a hit (5 upgraded).

## 4. The relic: Press Clippings

- **Rare relic.** It is an elite's relic (the owner, BRIEF 5.2: "elites drop better gear ... you want to be playing a
  more risky Act 1 intentionally"). It adds a rare relic to the pool; the builder may give it Typewriter's place
  (Typewriter's condition, "1 or fewer cards played", is narrow).
- **Text.** "Start each encounter with 1 Grit for each elite case you have closed this run."
- **Data.** `triggers: [{ on: "encounterStart", when: null, effect: [{ op: "gainGrit", n: { base: 0, per: 1, of:
  { count: "elitesClosed" } } }] }]`.
- **It needs one new count**, `elitesClosed`: the elite cases closed this run. The run already records closed cases
  for rule 122. The count persists, and that is the point; it cannot be farmed, because each case is played once.
- **Who wants it.** Every deck with hits, on the bold route. The elite that drops it counts, so it starts at 1.
- **What it does.**
  - Inferred: on Hard's three elite leads an act, taking all of them gives +3 Grit in every fight by the Act 1 boss,
    +6 in Act 2 and +9 in Act 3.
  - Measured as a proxy, Brass Knuckles set to 3 on the expert's builds:
    - the boss falls 2.3 turns sooner and costs 3.7 HP less;
    - elites fall 1.7 turns sooner and cost 4.4 HP less;
    - damage on turn 1 of a boss fight goes from 20 to 29.
  - Spire has no relic that grows with the route. This one is the reason to take the third elite.
- **Loose / extra loose.**
  - Loose: 1 Grit for each closed elite.
  - Extra loose: 1 Grit for each closed elite or boss. Every run then gains 1 more from Act 2 (the Act 1 boss) and 2
    more in Act 3.

## 5. The probes

How they ran:
- **Fight only** (`pnpm sim:damage fight`): the expert plays on Hard, every symbol step asks 99, and the fight starts
  at 70 HP on day 11 with the late-act flags.
- **The builds** are those the census's Hard runs left (dev[0..300)): the expert's 40, the forced decks' 24 each, and
  the owner's deck's 40.
- **The cases** are every elite and boss form, one shuffle each. The arms are paired by build, case and shuffle
  number.
- **Adding a card changes the shuffle**, so a pair compares two shuffles of one build, not one shuffle twice. A loose
  arm and its extra-loose arm hold the same deck, so they are paired exactly.
- **Intervals** are 95%, over the pairs.
- **"Kill"** is the turn the case's largest enemy fell; damage is your hits plus the Bleeding they ticked; growth is
  turns 7-8 over turns 1-2, pooled over boss fights of 8 or more turns.
- **"Bleeding t6"** is Bleeding on every enemy summed, and "Grit t6" your Grit, as turn 6 starts.

### 5.1 One card added to the expert's 40 mixed leaving builds (measured)

| arm | boss kill turn (mean) | difference [95%] | boss HP lost, difference | boss damage a turn, median / P90 | boss best turn, median / P90 / max | elite kill, difference | played in (boss) |
|---|---|---|---|---|---|---|---|
| base | 9.81 | | | 20 / 41 | 44 / 65 / 100 | (5.35) | |
| Hard Case at cost 3 (Spire's) | 7.48 | -2.33 [-2.89, -1.76] | -0.7 [-2.3, 0.9] | 25 / 57 | 62 / 88 / 116 | -0.89 [-1.33, -0.45] | 100% |
| Hard Case at cost 3, upgraded (+3) | 7.28 | -2.52 [-3.08, -1.97] | -0.6 [-2.5, 1.2] | 26 / 63 | 71 / 95 / 126 | -1.09 [-1.54, -0.64] | 100% |
| Hard Case at cost 2 (loose) | 7.73 | -2.08 [-2.54, -1.61] | -1.8 [-3.4, -0.2] | 24 / 57 | 63 / 88 / 116 | -0.98 [-1.43, -0.54] | 100% |
| See Red | 8.22 | -1.59 [-2.01, -1.18] | -1.3 [-2.8, 0.2] | 23 / 49 | 51 / 71 / 102 | -0.85 [-1.22, -0.48] | 99% |
| Haymaker reworked (in place) | 9.78 | -0.03 [-0.23, 0.17] | -0.2 | 19 / 41 | 45 / 66 / 100 | +0.04 | 34% (the builds holding it) |
| Bad Blood at cost 2, 2 a turn | 8.24 | -1.57 [-2.14, -0.99] | -1.0 [-2.4, 0.5] | 23 / 45 | 46 / 65 / 87 | -0.57 [-0.95, -0.18] | 98% |
| Bad Blood, extra loose (cost 1, 3 a turn) | 7.57 | -2.24 [-2.84, -1.65] | -2.0 [-3.3, -0.7] | 26 / 47 | 47 / 64 / 81 | -0.81 [-1.22, -0.40] | 100% |
| Rub Salt In | 9.16 | -0.65 [-1.11, -0.19] | -0.5 | 21 / 42 | 44 / 63 / 79 | +0.17 | 98% |
| Bad Blood (cost 2) and Rub Salt In | 7.71 | -2.10 [-2.69, -1.51] | +0.1 | 24 / 48 | 50 / 66 / 80 | -0.68 [-1.11, -0.25] | 99%, 100% |
| On the Payroll, energy (dropped) | 9.44 | -0.37 [-0.87, 0.14] | -0.1 | 20 / 43 | 47 / 64 / 85 | +0.33 | 85% |
| On the Payroll, cards (loose) | 8.46 | -1.35 [-1.81, -0.89] | -2.5 [-3.9, -1.1] | 21 / 50 | 53 / 77 / 106 | -0.37 [-0.88, 0.14] | 98% |
| On the Payroll, cards and energy (extra loose) | 7.09 | -2.72 [-3.31, -2.12] | -5.4 [-7.2, -3.6] | 24 / 59 | 63 / 92 / 124 | -1.25 [-1.70, -0.80] | 100% |
| Method | 9.52 | -0.29 [-0.76, 0.18] | +0.6 | 20 / 42 | 46 / 66 / 93 | +0.32 | 70% |
| Theory, new text against old (one copy added in both arms; the old arm's boss is 9.14) | 8.58 | -0.56 [-0.86, -0.26] | -0.6 [-1.4, 0.1] | 22 / 45 | 48 / 70 / 92 | -0.42 [-0.81, -0.02] | 100% |
| Case the Joint, on a scry (dropped) | 9.82 | +0.01 [-0.38, 0.40] | +0.9 | 19 / 41 | 44 / 63 / 93 | +0.22 | 42% |
| Case the Joint, every turn (dropped) | 9.26 | -0.55 [-0.97, -0.13] | +0.2 | 21 / 44 | 45 / 63 / 82 | -0.27 | 100% |
| The Whole Picture | 8.84 | -0.97 [-1.36, -0.58] | -1.9 [-3.4, -0.5] | 21 / 45 | 47 / 64 / 105 | -0.11 | 98% |
| Press Clippings proxy (Brass Knuckles at 3) | 7.55 | -2.26 [-2.80, -1.72] | -3.7 [-4.9, -2.5] | 26 / 54 | 57 / 74 / 96 | -1.69 [-2.19, -1.20] | (relic) |

Grit and Bleeding as turn 6 of a boss fight starts (measured):
- **Base:** Grit 1.2; 28% of fights reach 3 or more Grit by turn 6 and 2% reach 6 or more; Bleeding 1.3.
- **Hard Case:** Grit 8.0; 93% of fights reach 3 or more and 73% reach 6 or more.
- **Bad Blood:** Bleeding 6.6, and 16.5% of the damage.
- **Bad Blood and Rub Salt In:** Bleeding 9.7, and 24.3% of the damage.
- **Bad Blood, extra loose:** Bleeding 10.6, and 21.6% of the damage.

### 5.2 The committed builds (measured; the same tool)

| builds | arm | boss kill turn | difference [95%] | boss HP lost, difference | boss damage a turn, median / P90 | boss best turn, median / P90 / max | elite kill, difference | other |
|---|---|---|---|---|---|---|---|---|
| forced bruiser (24) | base | 7.61 | | | 25 / 46 | 49 / 66 / 100 | (4.67) | Grit t6 1.8; 3+ in 24%, 6+ in 6% |
| | Haymaker reworked | 7.39 | -0.22 [-0.42, -0.03] | -0.4 | 26 / 47 | 50 / 72 / 100 | +0.10 | |
| | + Hard Case | 6.15 | -1.46 [-1.82, -1.10] | +0.2 | 30 / 68 | 72 / 89 / 121 | -0.51 [-0.93, -0.10] | Grit t6 9.1; 3+ in 93%, 6+ in 64% |
| | + Hard Case, See Red, Haymaker reworked | **5.72** | -1.89 [-2.27, -1.51] | +0.8 [-1.1, 2.7] | 28 / 80 | **84 / 123 / 174** | -0.85 [-1.33, -0.37] | Grit t6 12.6; 3+ in 85%, 6+ in 50% (many fights end before turn 6) |
| forced grifter (24) | base | 9.72 | | | 21 / 39 | 44 / 55 / 66 | (6.19) | Bleeding t6 0.8, 3.5% of damage |
| | + Bad Blood | 8.19 | -1.53 [-2.12, -0.94] | -2.7 [-5.3, -0.2] | 23 / 44 | 47 / 59 / 78 | -1.24 [-1.86, -0.62] | Bleeding t6 7.4, 17.5% |
| | + Bad Blood, Rub Salt In | 7.69 | -2.03 [-2.64, -1.42] | -3.6 [-6.3, -0.9] | 24 / 47 | 49 / 60 / 75 | -1.33 [-2.00, -0.67] | Bleeding t6 **10.3**, **24.2%**; growth 1.26 to 1.78 |
| forced fixer (24) | base | 11.81 | | | 16 / 35 | 39 / 55 / 81 | (7.04) | |
| | + On the Payroll, energy | 10.92 | -0.89 [-1.62, -0.16] | -3.0 [-4.9, -1.0] | 17 / 38 | 42 / 63 / 93 | -0.18 | dropped |
| | + On the Payroll, cards | 9.47 | -2.33 [-3.32, -1.34] | -5.0 [-7.4, -2.7] | 20 / 46 | 49 / 68 / 86 | -1.03 [-1.71, -0.34] | loose |
| | + On the Payroll, cards and energy | 7.42 | -4.39 [-5.33, -3.45] | -8.6 [-11.3, -6.0] | 23 / 55 | 58 / 78 / 110 | -2.21 [-2.89, -1.52] | extra loose |
| forced scholar (24) | base | 11.72 | | | 16 / 33 | 38 / 52 / 70 | (8.54) | Grit peak 1.8 |
| | + Method | 10.56 | -1.17 [-1.74, -0.59] | +1.2 [-0.5, 2.8] | 18 / 37 | 43 / 63 / 84 | -1.36 [-2.24, -0.49] | Grit peak 6.0; growth 1.34 to 1.65 |
| | + Method and Theory: new text against old | 8.97 (from 9.94) | -0.97 [-1.30, -0.64] | -2.6 [-4.0, -1.3] | 19 / 44 | 52 / 86 / 145 | -1.07 [-1.73, -0.41] | |
| forced legwork (24) | base | 9.19 | | | 20 / 40 | 44 / 58 / 70 | (6.19) | |
| | + Case the Joint, on a scry | 9.21 | +0.01 [-0.40, 0.43] | +1.7 [-0.2, 3.6] | 21 / 41 | 44 / 59 / 75 | -0.35 | played in 64%, spent 35% |
| | + Case the Joint, every turn | 9.35 | +0.15 [-0.31, 0.61] | +3.5 [1.3, 5.8] | 21 / 41 | 42 / 59 / 76 | -0.56 | dropped |
| | + The Whole Picture | 8.64 | -0.56 [-1.02, -0.09] | -0.8 [-2.6, 1.1] | (not split) | 49 / 63 / 73 | -0.44 [-0.87, -0.02] | played in 100% |
| the owner's deck (40) | base | 10.60 | | | 18 / 39 | 44 / 68 / 122 | (6.42) | Grit t6 0.8 |
| | + Hard Case | 8.18 | -2.42 [-2.98, -1.87] | -0.5 [-2.1, 1.0] | 22 / 54 | 61 / 84 / 166 | -1.39 [-2.13, -0.66] | Grit t6 7.1; growth 1.07 to 1.73 |

The census's targets, against the committed builds that took their deck's power (measured above):
- **Boss damage a turn, median 25 and P90 60:** bruiser 28 / 80; grifter 24 / 47; fixer 20 / 46 loose and 23 / 55
  extra loose; the owner's deck with Hard Case 22 / 54.
- **Best boss turn, median 60, P90 100, the best of 300 runs 150 or more:** the bruiser package 84 / 123 / 174 in 72
  fights. The other decks reach 50-60 at the median. Their decks grow over the fight rather than in one turn.
- **Growth over a fight of 1.8 or more for a build that took its power:** grifter 1.78, the owner's deck with Hard
  Case 1.73, scholar with Method 1.65. The bruiser's fights mostly end before turn 7, so they cannot be measured on
  this line.
- **Turns to kill, Peacoat 4 and Ragman 6-7:** the bruiser package kills the Ragman forms in 5.7 turns and elites in
  3.8. Every other power brings its deck's boss to 7.4-8.2 turns, from 9.7-11.8.
- **Grit for a committed bruiser at the boss, 3 or more in 70% of fights and 6 or more in 30%:** 93% / 64% with Hard
  Case.
- **Bleeding for a committed grifter, 30% of the boss damage and 10 or more stacks at turn 6:** 24% / 10.3.

### 5.3 Whole runs (measured; Hard, dev[0..300) for the expert and dev[0..200) for mid; each card held from the start; paired by seed)

The census's run tool (`sim:damage runs`) was used with `--card` (the card added to the starting deck) and the card's
text as a content override. The arms are paired by seed with a base run on the same seeds and code. A card held from
day 1 is in every fight, the starter deck's fights included. These numbers therefore overstate both how often the card
is in play and what it costs in the short fights, against a card taken mid-act.

| preset | arm | Act 1 survival | difference [95%] | act damage, difference | the largest turn of a run, median / max | boss: turns, HP lost | elites: turns, HP lost |
|---|---|---|---|---|---|---|---|
| **expert** | base | 90.7% | | 73.3 | 41 / 94 | 9.13, 20.5 | 5.1, 10.2 |
| | Hard Case, cost 3 | 86.7% | -4.0 [-8.5, 0.5] | +14.5 [11.7, 17.4] | 66 / 201 | 7.12, 20.0 | 4.5, 13.5 |
| | **Hard Case, cost 2** | 93.3% | +2.7 [-1.1, 6.5] | +5.8 [3.2, 8.4] | 68 / 150 | 7.23, 18.1 | 4.4, 10.8 |
| | Bad Blood, cost 2, 2 a turn | 88.3% | -2.3 [-6.3, 1.6] | +6.5 [3.7, 9.4] | 43 / 83 | 8.42, 20.1 | 5.0, 11.7 |
| | **Bad Blood, cost 1, 3 a turn** | 95.7% | +5.0 [1.7, 8.4] | -1.8 [-4.5, 0.9] | 46 / 91 | 8.03, 18.0 | 4.6, 8.9 |
| | **On the Payroll (cards)** | 95.0% | +4.3 [0.8, 7.8] | -2.6 [-5.4, 0.2] | 47 / 92 | 7.88, 16.3 | 4.6, 9.6 |
| **mid** | base | 24.0% | | 122.2 | 31 / 85 | 9.50, 28.4 | 6.2, 25.9 |
| | Hard Case, cost 3 | 42.5% | +18.5 [10.5, 26.5] | -4.1 [-7.7, -0.4] | 52 / 135 | 6.85, 20.8 | 5.0, 20.6 |
| | Bad Blood, cost 2 | 29.5% | +5.5 [-1.8, 12.8] | +0.8 [-2.6, 4.2] | 34 / 77 | 8.06, 23.9 | 5.8, 23.8 |
| | On the Payroll (cards) | 43.0% | +19.0 [11.3, 26.7] | -3.7 [-7.7, 0.4] | 36 / 78 | 8.93, 24.1 | 5.8, 21.6 |

Where the cost lands, by tier (the expert; paired fights of the same case and seed):

| arm | ordinary: HP a fight, base to arm | played in | ordinary HP where played, base to arm | elite HP | boss HP and turns |
|---|---|---|---|---|---|
| Hard Case, cost 3 | 7.0 to 8.9 | 38% | 7.5 to 10.4 | 9.9 to 13.4 | 20.5 to 20.0; 9.1 to 7.0 |
| Hard Case, cost 2 | 7.0 to 8.2 | 58% | 7.5 to 8.7 | 9.8 to 10.5 | 20.3 to 18.1; 9.0 to 7.1 |
| Bad Blood, cost 2 | 6.9 to 7.8 | 42% | 8.3 to 10.1 | 10.1 to 11.3 | 20.3 to 20.2; 9.0 to 8.5 |
| Bad Blood, cost 1, 3 a turn | 6.9 to 7.3 | 62% | 7.9 to 8.4 | 10.1 to 8.4 | 20.2 to 18.0; 8.9 to 8.0 |
| On the Payroll | 7.1 to 7.4 | 37% | 7.6 to 6.8 | 10.1 to 9.3 | 20.4 to 16.3; 9.0 to 7.8 |

Reading (inferred from the two tables):
- **A growing Habit is paid for in the short fights and repaid in the long ones.** On Hard's Act 1 the short fights
  are most of the act, so one energy decides whether the card is a gain.
- **The draw power (On the Payroll) pays everywhere,** because a card is never a turn's tempo lost. This is the
  owner's own finding: their winning deck was draw-heavy.
- **Mid gains far more than the expert** (+18.5 to +19.0 points against +2.7 to +5.0). Half of mid's deaths on these
  seeds are at the boss (76 of 152), and its elites cost it 26 HP; that is where the powers pay most. Each weaker
  preset still pays more than the one above it: with the same Hard Case at cost 3, mid survives 42.5% and the expert
  86.7%.
- **The expert plays Hard Case in 38-58% of ordinary fights.** A strong player would spend it in a 3-turn case and
  play it in an elite or a boss. That points at the bot defect in section 5.5 (the leaf prices a Grit stack at a flat
  2 HP-equivalents, whatever the fight has left), not at the card.


### 5.4 The STAND-IN bench of the builds that held them (measured; the expert's runs on dev[0..40), Hard)

`sim:bench` ignores `--card`: its runs call `runBuild` without `overrides.cards`, so its own arms measured nothing
here. This is a sim tool gap, reported and not fixed, since this step changes nothing. The bench was therefore run
through its own job (`benchJob`, the same ten harder fights, the expert on 2 shuffles each) on the builds the whole
runs above left: the first 40 won runs of each arm, paired by seed. The cards are at the text the runs used (Hard
Case at cost 3).

| arm | paired builds | bench value, base to arm | difference [95%] | by fight, HP lost with a death as 100 more (base to arm) |
|---|---|---|---|---|
| Hard Case | 36 | -24.3 to -14.8 | **+9.5 [6.0, 13.0]** | Peacoat 88 to 28, water tower 35 to 17, Big Sal 27 to 16, the Cage 35 to 28 |
| Bad Blood | 37 | -24.3 to -21.3 | +2.1 [-1.5, 5.6] | Peacoat 88 to 68, water tower 32 to 24, the Cage 31 to 35 |
| On the Payroll | 37 | -24.3 to -16.4 | **+7.5 [3.7, 11.4]** | Peacoat 89 to 58, water tower 36 to 15, Ninth Street 24 to 16, the Cage 35 to 27 |

Reading:
- **The census found that no line leaves Act 1 with a build that grows:** every line scored the expert's -24.7, and
  the owner's deck +2.4 [-1.1, 5.9]. One Hard Case or one On the Payroll in the deck is worth three to four times the
  owner's deck's edge on the bench. Bad Blood is worth less there: the bench's Peacoat is a Block fight against Two
  Swings, which Bleeding does not shorten.
- **This is the act1-rulings line** "are you making a proper build or are you just scraping by": a power is what a
  proper build is.

### 5.5 Do the bots play them

- **In fight mode** the expert plays every probed Habit in 85-100% of boss fights. The exceptions are Method in the
  mixed builds (70%) and the dropped first Case the Joint (42%). It plays the doublers in 98-100% of boss fights.
- **In whole runs** (held from the start; a run plays about 8 fights):
  - Hard Case is played 4.2 times a run and spent 2.1 times at cost 3, and played 5.4 times and spent 1.4 at cost 2.
  - Bad Blood is played 4.4 times and spent 2.0 at cost 2, and played 5.7 and spent 1.1 at cost 1.
  - On the Payroll is played 3.9 times and spent 2.0.
  - When offered as a second copy, the expert's run policy took Hard Case 41 of 41 times and Bad Blood 46 of 46, but
    On the Payroll **0 of 47**, and mid took it 0 of 14. The policy prices a draw by its parts and cannot see a draw
    counted from Paired cards. A refit, or a check of how `run-policy.ts` prices a counted draw, is due before On the
    Payroll is called done (the rule: a card is done when the players take it and play it in whole runs).
- **The run policy** prices a card by its parts, not by its name (`run-policy.json`: a Grit worth 4.87, a Habit 2.19,
  each hook's rate per encounter). It takes Hard Case and Bad Blood without a new label, but never On the Payroll
  (above). A refit is due once they land in any case, because they move what a deck is worth.
- **A bot defect to check** (the sim's turn search, not the game).
  - `turn-search.ts` habitWorth values a Habit in hand by one simulated turn with it and one without, times the turns
    left. That prices a grower at its first turn's worth, so it undervalues the later turns of Hard Case and Bad
    Blood.
  - Its simulated turn also ends with no spends, so a Habit that pays on a Hunch (Method) is priced at nothing.
  - The expert plays the growers anyway, and too readily: Hard Case in 38-58% of ordinary fights (section 5.3), where a
    strong player spends it. The leaf prices a Grit stack at a flat 2 HP-equivalents whatever the fight has left (the
    census, `eval.ts` `playerStatus.grit`), and habitWorth multiplies one turn's worth by the turns left.
  - These are the two places to look, with a behaviour test each: a 3-turn case should not see a 2-energy grower
    played on turn 1, and a scholar hand should play Method. Method's play rate is 70% in mixed builds and 83% in
    scholar builds, with 0.5 spends a fight.

## 6. Loose and extra loose, and which the owner will prefer

| card | loose | extra loose | measured difference | expected pick |
|---|---|---|---|---|
| Hard Case | cost 2, +2 a turn (+3) | cost 2, +3 (+4) | cost 3 against 2, measured: the same kill turn, but -4.0 against +2.7 points of survival (cost 2 +6.7 [3.4, 9.9] over cost 3) | **extra loose**: once the cost is right, the owner asked for growth that feels like breaking the game, and +3 a turn is Demon Form upgraded from the start |
| See Red | gain 1, double; Exhaust (upgraded, none) | gain 2, double | not probed | loose: doubling is already the spike |
| Haymaker | 14 + 2 a Grit (+4) | 14 + 4 (+6) | not probed | loose: at Grit 12 loose is already 38, upgraded 66 |
| Bad Blood | cost 1 (0), 2 a turn | cost 1 (0), 3 a turn | cost 1 with 3 a turn against cost 2 with 2 a turn: +7.3 points [3.9, 10.8]; in fights -0.7 turns and -1.0 HP a boss, Bleeding 16.5% to 21.6% of the damage | **extra loose**: Bleeding is the slow system, and 3 a turn makes it a plan without Rub Salt In |
| Rub Salt In | apply 2, double | apply 3, triple | not probed | loose: at triple, one copy ends the boss on the turn it lands |
| The Whole Picture | +1 card a turn, cost 1 (0) | +2 cards a turn | +2 against +1: -0.54 turns and -1.1 HP a boss | **extra loose**: a seventh card is the owner's draw-heavy deck from turn 2, and it is the legwork power's only spike |
| Paper Trail | 3 + 1 a scried card (+2) | 3 + 2 (+3) | not probeable yet | loose |
| On the Payroll | draw 1 for each Paired card | draw 1 and gain 1 energy for each Paired card | -2.1 turns and -3.6 HP on the fixer's builds | **extra loose for the owner to try**: it is the strongest card measured and the one most likely to read as "broken" |
| Calling In Favors | 2 a key (3) | 3 a key (4) | not probeable yet | loose |
| Method | 2 Grit a Hunch | 3 Grit a Hunch | not probed | extra loose: the Scholar's power is the weakest measured (-1.2 turns) |
| Theory | 3 a hit (4) | 4 a hit (5) | not probed | loose |
| Press Clippings | 1 a closed elite | 1 a closed elite or boss | not probeable yet | loose: +3 Grit from Act 1's elites alone already moves an elite 1.7 turns |

Overall (guess, from the owner's words and these numbers): the owner will prefer **extra loose** for the Habits and
**loose** for the rest.
- "games are meant to feel like you're breaking the game a little bit" (BRIEF 5.10) is about the Habits.
  - Loose already takes the cheaper cost. On Hard that step measured as the difference between a trap and a gain
    (section 5.3).
  - Extra loose then adds growth: +3 Grit a turn, 3 Bleeding a turn, two more cards a turn. That growth is what reads
    as breaking the game.
- The doublers and counts already double at loose. Their extra-loose numbers mostly end the fight on the turn they
  land, which takes away the decision of when to fire them.
- Hard's verdict ("the overall difficulty is well-tuned for hard mode") holds only if the enemies grow with whichever
  tuning is played. The bruiser package already takes the Ragman in 5.7 turns at loose, under the census's 6-7, so
  Act 1's boss is the first number to move.

## 7. Against Acts 2 and 3 (inferred)

Spire's shape, as the census sizes it for Hard: the Act 2 boss is about 1.7 times the Ragman (about 280 HP) and the
Act 3 boss about 1.5 times that (about 420). Turns stay flat at 9.

The method: take the damage each probe's builds dealt by turn in the boss fights above. Continue each fight's last full
turn on its own slope, and read off the turn its cumulative damage reaches 1.7 and 2.55 times what the Ragman's kill
took. This treats the Act 1 leaving build, with no further growth, as playing into the later bosses. Only the order of
magnitude is meant.

| builds | Ragman (measured kill turn) | an Act 2 boss (x1.7) | an Act 3 boss (x2.55) |
|---|---|---|---|
| the expert's builds, no power | 9.9 | 16 at the median (20 mean) | 22 (25) |
| the owner's deck, no power | 10.6 | 19 (23) | 26 (28) |
| the owner's deck + Hard Case | 8.2 | 11 (14) | 14 (19) |
| the expert's builds + Hard Case | 7.5 | 10 (12) | 13 (16) |
| forced bruiser + the package | 5.8 | 8 (9) | 10 (11) |
| forced grifter + Bad Blood, Rub Salt In | 8.0 | 12 (12) | 15 (16) |
| forced fixer + On the Payroll (extra loose) | 7.5 | 12 (14) | 14 (17) |
| forced scholar + Method, Theory | 9.1 | 14 (17) | 19 (22) |

Reading:
- **A deck that never built falls behind.** At 16-19 turns for an Act 2 boss, it would die to his hits long before
  then. That is the owner's "a deck that never built falls behind".
- **A deck that took its power and nothing more stays near Spire's 9-turn bosses in Act 2.** Every later act adds
  cards, upgrades (Act 2 offers come upgraded 25% of the time) and a second power, so the Act 3 numbers fall further.
  The bruiser package already sits on Spire's line through Act 3 with Act 1's deck. That is the "still feels broken"
  half.
- **So the enemy curve can follow Spire's ratios** (ordinary x2.0 then x1.4, elites x1.6 then x1.3, bosses x1.7 then
  x1.5; the census's targets). The bold builds pass through them, and the unbuilt ones do not.
- **The answers belong to the enemies, not the cards** (research 12.1). From Act 2 on, one person in a case should push
  against one axis:
  - against Grit: a person who hits back for each hit taken (thorns);
  - against Bleeding: a doctor who clears Bleeding every few turns;
  - against draw: a person who shuffles your draw pile;
  - for burst: the final boss's cap on HP lost a turn.
  These are named for the step that builds Acts 2 and 3.

## 8. Considered and left out

- **Case the Joint** (Legwork's first power), measured in three texts:
  - "Whenever you scry, apply 1 Exposed to all enemies": +0.01 turns at the boss on the expert's builds, and +0.01 on
    the forced legwork's.
  - The same text in the forced legwork's builds: played in 64% of fights, spent in 35%. Those builds hold few scry
    cards.
  - "At the start of your turn, apply 1 Exposed to all enemies": -0.55 turns on the expert's builds, +0.15 turns and
    +3.5 HP on the legwork's.

  Exposed multiplies only the attack damage a deck already deals, and the census found that is a small part of it, so
  a room kept Exposed adds 5-15%. Exposed's own rule change (BRIEF 5.8) is the place for this, not a rare.
- **On the Payroll as energy alone:** -0.37 turns. A hand of five with three energy already plays most of what it
  holds, so the card the energy would buy is not there. Draw is the limit.
- **Rampage** ("deals 5 more each time you play it this encounter"): a 20-card deck draws it 2-3 times in a boss fight,
  so it grows by 10-15, less than one Hard Case turn adds. It also needs a per-card counter. Paper Trail grows with the
  lens deck's own action instead, and Haymaker grows with Grit.
- **Ritual Dagger and Genetic Algorithm** (a card that keeps what it grows for the run): it needs a number on each
  run-deck entry. The save, the observation and the client would change (a protocol contract change), and it needs an
  anti-farm limit (once an encounter). Calling In Favors and Press Clippings grow over the run with a count and no
  per-card state.
- **Envenom** ("whenever an attack hit deals unblocked damage, apply 1 Bleeding"): the strongest bridge between Grit's
  hits and Bleeding. It needs a per-hit hook inside rule 65's order, the largest engine change of any idea here. It is
  worth a later look if Bleeding still trails once Bad Blood and Rub Salt In land.
- **The Specimen** (a defeated enemy's Bleeding passes on): it needs two engine changes. `enemyDefeated` fires only
  on your turn (V25), after the enemy is removed, so neither Bleeding's own kills (in the enemy turn, rule 52) nor the
  dead enemy's stacks reach it. Rub Salt In's upgraded face (every enemy's Bleeding doubled) covers the crowd with the
  current vocabulary.
- **Echo Form and Double Tap** (play a card twice) need a new replay rule. See Red doubles the axis instead of the
  card.
- **Brimstone** (Grit for you and for every enemy each turn): Blank Check already gives enemies Grit as a boss relic's
  price. A second such relic adds a drawback where the owner asked for spikes.
- **"Whenever you spend a card, gain 1 Grit"** (Spit on Your Hands made into a deck's rule): with the spend limit at 2
  it is +2 Grit a turn for every deck that ever spends. It would sit in every deck, which is the samey outcome. Method
  gives the same trick to the deck whose spends are its home (a Hunch), and Spit stays the Bruiser's.

## 9. What the builder needs beyond the card data

- **Three counts** (bible section 8's amounts, one sentence each in the wiki's list; no rule changes):
  - `scriedThisEncounter`, for Paper Trail;
  - `symbolsInDeck` with a symbol, for Calling In Favors;
  - `elitesClosed`, for Press Clippings.

  Each is a number shown live on the card or relic, as Combination's is.
- **Two text-function fixes in core `text/`.** Without them the text lies, which is the owner's standing complaint.
  - An `applyStatus` whose stacks read the target's status, aimed at all enemies, must say "its own": the upgraded Rub
    Salt In doubles each enemy's Bleeding.
  - A `gainGrit` whose amount is your Grit should read "double your Grit" (See Red).
- **The slots.** Each deck keeps 13 cards: 4 common, 6 uncommon, 3 rare.

  | deck | new card | slot it takes |
  |---|---|---|
  | Bruiser | Hard Case | Dutch Courage |
  | Bruiser | See Red | Throw Him Out |
  | Bruiser | Haymaker | its own (reworked in place) |
  | Grifter | Bad Blood | The Long Con |
  | Grifter | Rub Salt In | Cold Feet (merged into Beat Him to It) |
  | Legwork | The Whole Picture | Case Board |
  | Legwork | Paper Trail | its own (reworked in place) |
  | Fixer | On the Payroll | Double Dealing |
  | Fixer | Calling In Favors | Inside Job |
  | Scholar | Method | Leap of Logic |
  | Scholar (bridge) | Theory | its own, merged with Elementary; Elementary's slot is left for another designer's card |

  The expert took every replaced card on 0% of its offers on Hard (dev[0..300), the census's take table), except Throw
  Him Out (80%). Throw Him Out is a damage dead end whose Fill on the kill does the case's job.
- **The caps that remain, and their jobs:**
  - Exhaust on the base See Red and on Rub Salt In stops them doubling on every redraw, which would make the fight
    geometric rather than breaking it a little.
  - Rule 160 (30 plays a turn) stops the true infinite.
  - Lint 12 (no loop that gives back more energy and cards than it uses) is untouched. On the Payroll draws once a
    turn, from the hand it drew, and its extra-loose energy comes only at the turn's start.
- **Rule 169 already covers On the Payroll's cards:** a card drawn by a start-of-turn effect is never marked by drink.
  The maintainer's ruling 26 keeps that as a thing a deck can be built on. The card rework measures whether drink with
  draw beats every other deck, and On the Payroll is the first card to check.
- **Three sim fixes, each with a behaviour test** (the sim's, not the game's):
  - the expert plays a 2-energy grower on turn 1 of a 3-turn case (section 5.5);
  - habitWorth prices Method at nothing (section 5.5);
  - the run policy never takes On the Payroll (section 5.5).
- **One sim tool gap:** `sim:bench` ignores `--card` and `--relic`, because `runBuild` in `src/bench.ts` does not pass
  `overrides.cards` or `overrides.relics` to the run. Every bench arm that forces a card measures nothing until it
  does.

## 10. Pictures (lines for `art-topup-2.md`, for whoever builds these; no image generated)

Haymaker, Paper Trail and Theory keep their pictures: the same name and the same idea. New:

- `card/hard_case`: Hard Case, the Bruiser's rare Habit (more Grit each turn). Augie at a basin in a flophouse
  washroom at night, stripped to his undershirt, knuckles taped, looking into a cracked mirror at a face that has
  stopped flinching; a split lip, a bare bulb overhead. Cold green-grey tiles, one warm bulb, no orange.
- `card/see_red`: See Red, the Bruiser's doubler. A tight close-up of Augie's eyes and brow in a dark alley, the whites
  lit red by a neon sign off frame, a vein standing at the temple; the rest of the face in shadow. One red light,
  everything else blue-black.
- `card/bad_blood`: Bad Blood, the Grifter's rare Habit (Bleeding on everyone, every turn). A smoky back room seen over
  a card table: three hard men glaring at each other across the felt while a smiling grifter in a pinstripe leans back
  out of their line, a straight razor folded in his breast pocket. Green felt, cigarette smoke, a dark red stain on one
  man's cuff.
- `card/rub_salt_in`: Rub Salt In, the Grifter's Bleeding doubler. A hand with a cheap ring pressing a thumb into a
  bandaged shoulder that is already seeping, the wounded man's teeth bared at the corner of the frame. Dim yellow bar
  light, the bandage the brightest thing.
- `card/the_whole_picture`: The Whole Picture, the Legwork rare Habit (a card more every turn). Augie at a corkboard
  wall in his office at dawn, stepping back to take in every photograph, clipping and map pin at once, the string
  between them finally making a shape; window light across the board. Grey-blue dawn, white paper, red string.
- `card/on_the_payroll`: On the Payroll, the Fixer's rare Habit (a card for each Paired card). A fat envelope slid
  across a precinct desk under a green banker's lamp toward a sergeant's waiting hand, a second envelope already tucked
  under the blotter. Brass, green, the white of the envelopes.
- `card/calling_in_favors`: Calling In Favors, the Fixer's attack that counts the keys in your deck. A fixer at a
  pay-phone bank in a cigar store, receiver to his ear, a ring of many keys spread across the shelf beside a stack of
  coins; through the glass behind him, three big men already crossing the street toward someone. Wood and brass, a
  cold street.
- `card/method`: Method, the Scholar's rare Habit (a Hunch becomes Grit). A detective's desk at 3 a.m.: index cards
  pinned in a pattern with string between them, one card circled hard in pencil, and a fist around the pencil so tight
  it has snapped. Lamp light, grey paper, a blue window.
- `relic/press_clippings`: Press Clippings, the rare relic that grows with every elite case closed. A scrapbook open on
  a bar, newspaper clippings pasted in rows ("SHAMUS NABS BIG SAL", "PEACOAT PINCHED ON PIER"), the newest still wet
  with paste; a shot glass on the corner of the page.
