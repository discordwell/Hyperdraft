# tune-cards design: the big turn (burst)

The angle (2026-12-06): how a built deck deals a big chunk of damage in one or two turns, the owner's question in BRIEF
5.8 ("even if I built a super-optimized deck, what would be my option for doing a big chunk of damage very quickly?").
A design, not a build: nothing in the game changed. The probes are content overrides on paired dev seeds, Hard first,
the expert first; their scripts and outputs are in the scratchpad (section 9).

Labels: **measured** (a probe or the census, with its numbers), **inferred** (arithmetic on the rules or on measured
numbers), **guess** (judgment).

## 0. What the probes say, in five lines

1. **Dutch Courage reworked into Last Call (Drunk into Grit, then doubled) is the spike the game lacks** (measured).
   In the expert's leaving builds, fight only, it takes the Peacoat from 7.2 turns to 4.6 and the Ragman's Cage from
   8.8 to 6.9, and moves the best boss turn from 45 / 68 / 94 (median / P90 / most) to 57 / 101 / 186: the census's
   targets (60 / 100 / 150; Peacoat 4, Ragman 6-7) from one rare. In every starting deck it lifts the expert's Act 1
   survival on Hard 6.0 points [2.6, 9.4] and mid's 27.0 [20.9, 33.1]. The expert took the old card 0 of 52 offers and
   takes this one 54 of 54.
2. **Throw Him Out with a splash on the kill is a real crowd turn** (measured): in the fights it is played in, the best
   turn rises 8.2 [6.4, 9.9] and the kill comes 0.9 turns sooner. Without its old Fill it cost 0.5 HP at the boss;
   keeping Fill 1 beside the splash removes that (+0.2 [-0.2, 0.6]), so the loose text keeps it.
3. **Haymaker as a plain Heavy Blade does nothing on its own** (measured: 0.0 at every tier), because the expert holds
   no Grit (39% of boss fights reach any). With "Spent: gain 1 Grit." it feeds itself and moves the expert: boss HP
   -0.9 [-1.4, -0.4], best boss turn +2.1 [1.3, 2.9], survival +1.7 [-0.1, 3.4]. That is the loose text. Beside Last
   Call a Grit-4 Haymaker+ hits 38 where the old one hit 21 (turn sheet, 6.6).
4. **A rare lands after Act 1's fights.** In whole runs the reworked rare reaches the leaving deck in about 15% of runs
   but is played in Act 1 in 13 to 28 fights of 300 runs (measured): it mostly comes from the boss's rare reward. The
   spike is a card for Acts 2 and 3, as Spire's rares are; Act 1's big turns come from the commons and uncommons.
5. **Every other deck has a route that shortens its fights** (measured, fight only, in the census's committed builds,
   the old text against the new): the fixer's first Attack (Jimmy) brings the boss down 2.7 turns sooner, the grifter's
   Bleeding cash-in (Twist the Knife) 1.8, the scholar's burn (Throw the Book at Him) 0.9, the drinkers' Needle Beer
   0.8. Legwork's Paper Trail on the window moved nothing: the window is drawn every turn and stays small, so its count
   becomes the cards scried this turn (one new count, not probed).

## 1. The answer in one table

Each deck's big turn, what it spends, and the card that cashes it. The worked numbers are rules 65 to 77 on a turn the
deck set up for (inferred); section 4 has each card in full, section 6 what was measured.

| deck | what the big turn spends | the card | a built turn, worked (loose numbers) |
|---|---|---|---|
| Bruiser, any drinker | borrowed Drunk, turned into Grit and doubled | **Dutch Courage** (rare, reworked: Last Call) | Bourbon, Dutch Courage at Grit 1 (Grit 6), then Sucker Punch, Flurry+ and Haymaker on an Exposed boss: 120 in one turn; the same hand today 66. Measured best boss turn of a build holding it: P90 101, most 186 |
| Bruiser (boot) | Grit, counted more than once, and banked by spending it | **Haymaker** (common, reworked: Heavy Blade that feeds itself) | Grit 6, Exposed: Haymaker+ 75 for 2 energy (today's Haymaker+ 39); spent, a boot and 1 Grit |
| Bruiser, grifter | the room: a kill that clears it brings the next wave in "just in" | **Throw Him Out** (uncommon, reworked: Corpse Explosion's shape, Fill kept) | the last man thrown: 12, then 8 to each of the wave as it walks in (they sit out this enemy turn, rule 54); measured +8 to the best turn of the fights it is played in |
| Grifter (lips) | Bleeding banked over turns | **Twist the Knife** (uncommon, reworked: the cash-in) | Mark+ and Cheap Shot+ on the boss, then Twist+: 40, 60 on Exposed, and the Bleeding stays |
| Legwork (lens) | the digging done this turn | **Paper Trail** (uncommon, reworked: a hit for each card scried this turn; one new count) | Peephole and Canvass first: 9 hits, 27, 36 on Exposed; with Grit 3, 81. (The window version was probed and does not pay.) |
| Fixer (key) | the Paired hand it holds to spend | **Jimmy** (common, reworked into the fixer's first Attack) | 4 Paired cards held, Grit 3, Exposed: 54 for 1, then the same cards are spent |
| Scholar (book) | cards burned out of the hand (they come back after the fight) | **Throw the Book at Him** (new uncommon, in Second Opinion's slot) | 3 cards burned earlier in a boss fight, 3 more now: 7 hits of 5, 49 on Exposed |
| any drinker | Drunk already in you | **Needle Beer** (common drink, reworked) and **Black Coffee** (common, its new job: the second wind) | Drunk 4 after Dutch Courage at Grit 10: Needle Beer 6 hits of 13 = 78, free |
| any deck | its biggest Attack, twice | **One-Two** (new rare, Smoking Gun's slot) and the relic **Sap** (rare): a new rule, *Again* | Haymaker+ at Grit 6 on Exposed, again: 150 |

## 2. How a turn gets big in Harrow

A turn has three budgets: 3 energy, 5 cards, 2 spends. A turn three times the size of a normal one has to spend
something saved or borrowed, and then multiply it. Spire saves Strength and Poison and borrows nothing. This game has
more to save and one thing to borrow, and each deck already holds its own:

- **Borrowed: Drunk.** A drink gives energy now and bills the next turn's draw (rules 165 to 172), and a fight that ends
  on the drinking turn is never billed. Today the energy has nothing to multiply. Dutch Courage turns the Drunk into
  Grit (and doubles it), Needle Beer into hits, Black Coffee into cards.
- **Saved: Grit.** It lasts the fight (rule 73) and is added to every hit. No card counts it twice today. Haymaker
  counts it three times, Dutch Courage doubles it.
- **Saved: the window, the held hand, the Exhaust pile, the Bleeding.** Legwork's window (rule 85), the fixer's Paired
  cards kept in hand (rules 8, 91 to 94, The Fix Is In), the scholar's Exhausted cards (rule 6; they return after the
  fight, rule 97) and the grifter's Bleeding (rule 77) grow over turns, and one card spends each.
- **The room.** A kill that clears the room brings the next wave in at once (rule 180), and since 2026-12-06 they are
  "just in": they sit out the next enemy turn (rule 54, BRIEF 5.8). A turn that keeps killing loses nothing to the
  people it calls in, and a hit to every enemy that lands after the kill lands on them (checked on the engine: a 5-HP
  Dummy thrown, two Biters walked in and took 8 each).

**The multiplying.** Each deck's own count sets how many hits its card makes (window cards, Paired cards, Exhausted
cards, Drunk; Bleeding per stack for the grifter's one hit); Grit is added to each hit; Exposed multiplies the turn.
So a deck that never touches Grit still scales with its own count, and a deck that splashes Grit (Spit on Your Hands,
Knuckle Up, Dutch Courage) multiplies its count by it. That is the owner's winning line ("cards that hit multiple
times, plus strength gain") given to every deck through its own count: several systems that combine, not Grit alone
(BRIEF 5.10).

**Spend-or-play, the game's tax on damage.** The census found a damage card worth -0.66 HP to the expert on Hard
against +1.31 for Block and draw: a card played is a card not spent. The answers here, one per card where it fits: the
card is free (Dutch Courage, Needle Beer); its count is the cards you will spend anyway (Jimmy counts the held Paired
hand, which is then spent); it turns the cards you would not spend into hits (Throw the Book burns Junk and spares);
or the turn is the one that ends the fight, after which nothing is spent (the drinking turn).

**The case stays the easier path.** None of these cards fills a step except Throw Him Out's kept Fill 1 (a kill cashed
into the case, as today). Cracking stays about three times cheaper than fighting through (the census). A bruiser that
builds the big turn passes ordinary cases by fighting more often (measured with Dutch Courage: 4% of ordinary fights
passed, from 1%); that is a choice it earns.

## 3. The reward pool by template (the damage side)

Read from `packages/content-noir/src/cards` (100 reward cards); only the templates that touch damage or its fuel.

| template | cards | burst today |
|---|---|---|
| flat single hit | Haymaker 15, Throw Him Out 12, Brass Tacks 8, Needle Beer 7, Smoking Gun 8 (Both), Shoe Leather 5 (+scry), Cheap Shot 5 (+Bleeding), Spit on Your Hands 5 (spent: Grit), Double Cross 7 (+7 Paired) | dead ends: Grit once, nothing grows (the census's list) |
| fixed multi-hit | Flurry 3x3, Sucker Punch 3x2, Telegraphed 4x2 (+4x2 at window 4), Bar Brawl 4x2 to all | the only Grit carriers, and Grit is seldom there |
| one hit scaled by a count | Paper Trail (window), Elementary (window symbols), Theory (hand symbols), Every Angle (statuses), Burned Bridges (Exhausted), Closing In (filled steps) | capped by the count: at most 15-25 |
| hits scaled by a count | Combination (cards played) | the one true multiplier, taken 21% by the expert |
| to every enemy | Bar Brawl, Dragnet (4, never taken), Field Glasses (relic) | |
| Grit, once | Knuckle Up 2 (Exhaust), Spit (spent, 1), Dutch Courage (= Drunk, Exhaust), Brass Knuckles 1 (relic) | |
| Grit, growing | Mean Drunk (stops at 4), Bad Temper (stops at 5), Lead Pipe (stops at 4) | the safety caps BRIEF 5.10 overrules |
| statuses that pay | Con Artist (3 an application), Every Angle, Low Blow (Exposed = Grit), Iron Jaw (Block from Grit) | |
| Bleeding | Mark 4, Cheap Shot 2, Mutual Friend 1, Switchblade (relic) | no cash-in, no grower: 1-6% of damage |
| energy for a big turn | Bourbon 2, Rotgut 2 (+2 past the free line), Bathtub Gin 3, Sacramental Wine, Coffee Royale, Shot of Rye, Snap Judgment (= cards played), Under the Table, Marked Bill, Inside Man (Paired) | energy with nothing to multiply |
| cards for a big turn | Case File, Cross-Reference, Pick the Lock, Absinthe, Lucky Break, Tip-Off, Crime Scene, Follow the Trail, Black Coffee (0 of 83 offers) | |

The slots this design takes: four damage dead ends (Haymaker, Throw Him Out, Needle Beer, Smoking Gun); one rare that
reads Drunk once and that the expert never takes (Dutch Courage: 0 of 52 offers on Hard, measured; in every starting
deck it costs the expert 7.7 points [3.5, 11.9] against no card, a dead card); one narrow case card worth -5.0 points
forced in (Twist the Knife, the census's card arms); the third card on the "Block plus per X" template the rulings take
Stakeout and Crowd Control off (Jimmy); one capped scaler (Paper Trail); the scholar slot the Off the Books and Second
Opinion merge frees; and Black Coffee's new job (ruling 21).

## 4. The cards

Each card: its slot, both faces as the renderer prints them (checked on the engine, `verify.ts`), its operations,
loose (the default game) and extra loose (a step further), and the task's questions. Damage figures are rule 65's:
(number + Grit) x 1.5 on an Exposed target, rounded down, per hit. A card that changes type or job needs the run policy
refitted before run-level numbers are read (section 7).

### 4.1 Dutch Courage (Bruiser, rare, Skill, 0, boot): Last Call

- **Slot.** Reworked in place. Today "Gain Grit equal to your Drunk. Exhaust.": a rarer Knuckle Up, taken 0 of 52.
- **Loose.** "Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust." / upgraded adds "Gain 1
  energy." `gainGrit { base 1, per 1, of drunk }`, then `gainGrit { base 0, per 1, of statusStacks(grit, player) }`;
  rule 68 reads the second count after the first gain (checked: Drunk 3, Grit 1 make Grit 10). No new mechanic. One
  text fix: the renderer prints the second part "Gain Grit equal to your Grit."; it should read "Double your Grit."
- **Extra loose.** "Gain 2 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust." / upgraded the same and
  "Gain 1 energy.", without Exhaust (Limit Break+): it doubles again each time the deck comes round.
- **Numbers.** Grit after = 2 x (Grit + 1 + Drunk) (inferred). Sober at Grit 0: 2, a free Knuckle Up, all fight. One
  drink first: 4. Bourbon then Dutch Courage at Grit 1: 6, and the section 1 turn is 120. Measured, the expert's builds
  with it, fight only: the most Grit in a boss fight 8.4 on average (2.8 with the old card), best boss turn 57 / 101 / 186, the Ragman
  down 2 turns sooner (6.9). The largest Act 1 turns of 300 whole runs: 142, 132, 128 (Grit 12, 12, 16).
- **What it costs.** Next turn reads the Drunk (rule 165): 3 is 20% miss, 4 adds 20% dead symbols. If the turn ends
  the fight, nothing is read. That is drinking's design ("drink cards can be more powerful ... because of the
  drawback", BRIEF 5.3) on the card that pays for it. The turn sheets show the bill: after an 18-Grit first turn at
  Drunk 7, four of the next hand's seven cards came dead.
- **The decision when drawn.** How many drinks to take first (each Drunk is 2 Grit now and a worse draw next turn);
  whether to play Knuckle Up or the Spits first, since it doubles them; whether this is the turn (once a fight) or the
  elite is still to come in this case.
- **Who wants it.** The bruiser; any deck with drinks and multi-hits (the owner's deck); a drinking relic deck (Hip
  Flask's free first drink is 2 more Grit). Every Grit payoff (Haymaker, Iron Jaw, Low Blow) wakes up beside it.
- **Pays now and all fight. Floor:** 2 Grit for 0 energy, or a boot. The floor is why mid gains more than the expert
  (+27 points against +6): it is a rare that is always welcome, the late notes' Adrenaline (BRIEF 5.14, item 5), and
  the swingiest bruiser card when drunk.
- **The Exhaust's job** (not safety): Last Call is one turn of the fight, an event; the every-turn growth is the
  Demon Forms' (other designers).
- **Watch: Gin Mill.** The boss relic sets Drunk 5 as each fight starts, so with it Last Call is Grit 10 to 18 on turn
  1 of every Act 2 fight (turn sheet, 6.6: the Ragman's Cage in 2 turns). Rare card and boss relic together are about 4%
  of runs (18% offered the rare, 21% take Gin Mill); a combo that rare is Spire's "rare and hard to pull off" and may
  stay, but Acts 2 and 3 must be read with it in a named benchmark build.
- **Owner's pick (guess): loose.** Loose alone already meets the census's targets for a build holding it (section 0);
  extra loose is the extra-loose mode's, where a second doubling is the point.

### 4.2 Haymaker (Bruiser, common, Attack, 2, boot): Grit counted three times

- **Slot.** Reworked in place. Today "Deal 15 damage." (20): the census's first dead end, taken on every offer.
- **Loose.** "Deal 15 damage, plus 2 for each Grit you have. Spent: gain 1 Grit." / upgraded "Deal 20 damage, plus
  4 for each Grit you have. Spent: gain 1 Grit." With rule 65's own Grit, Grit counts x3 (x5 upgraded): Spire's Heavy
  Blade, and spent it banks the Grit the next one counts (Spit on Your Hands' model, which the owner called "incredibly
  powerful"). `damage { base 15, per 2, of statusStacks(grit, player) }`, `spent: gainGrit 1`. No new mechanic.
  (Measured, 6.1 and 6.4: without the Spent text it did nothing for the expert; with it, boss HP -0.9 [-1.4, -0.4].
  The first arm's upgrade at 18 cost 0.7 of the best boss turn, so the upgrade keeps today's 20.)
- **Extra loose.** "Deal 15 damage, plus 3 for each Grit you have. Spent: gain 1 Grit." / upgraded 20, plus 5.
- **Numbers (inferred).** Grit 0: today's card. Grit 3: 24, Exposed 36 (upgraded 35 / 52). Grit 6: 33 / 49
  (upgraded 50 / 75). Grit 10, after Last Call: 45 / 67 (upgraded 70 / 105). Measured: nothing in the expert's own
  runs or its builds (0.0 at every tier), because the expert has no Grit; in the forced bruiser's builds, in the fights
  it is played in, +3.2 [1.8, 4.6] to the best turn and 0.2 turns sooner to the kill.
- **The decision when drawn.** Hit 15 now, or spend it (a boot for the case and 1 Grit for every later hit) and let
  the next Haymaker count it; on the big turn, what goes first.
- **Who wants it.** The bruiser; the owner's deck (Spit on Your Hands' Grit); any deck a Grit grower reaches.
- **Pays now, more with each Grit. Floor:** today's card.
- **Samey?** It shares Spit on Your Hands' Spent text. That is the bruiser's road made two cards wide (a cheap hit
  that banks Grit, a big hit that counts it); the other decks' roads are their own counts (6.5), not Grit.
- **Owner's pick (guess): loose.** x3 is Spire's own card; with extra loose's x4, a Grit-6 Haymaker+ alone takes a
  third of an Act 1 elite.

### 4.3 Throw Him Out (Bruiser, uncommon, Attack, 2, boot and wild): the kill that clears the room

- **Slot.** Reworked in place. Today "Deal 12 damage. If this defeats the target, Fill 1." (16, Fill 2).
- **Loose.** "Deal 12 damage. If this defeats the target, deal 8 damage to all enemies and Fill 1." / upgraded 16 and
  10, Fill 1. `damage 12`, `if targetDefeated: damage 8 to allEnemies, fill 1`. The splash is the Attack's own hit, so
  Grit is added and Exposed multiplies, per enemy (rule 67). No new mechanic.
- **The rule it leans on (checked):** a throw that kills the last man brings the next wave in at once, just in (rules
  180, 54), and the "all enemies" part then hits them as they come (rule 68 reads its targets as the part starts).
- **Extra loose.** 14, then 10 (upgraded 18, then 14), Fill 1.
- **Numbers.** The Ragman's room (inferred): a thrown Debtor (8 HP), 8 to the Ragman and to the other Debtor, who
  dies. Rumor Mill first, Grit 3: 22, then 16 to each. The wine cellar: the last rat thrown and the backup rats (5 HP)
  die walking in, and the room is empty again. Measured, the expert's builds fight only: in the fights it is played in,
  best turn +8.2 [6.4, 9.9], the kill 0.9 [0.5, 1.4] turns sooner; elites' best turn +3.4 [2.3, 4.4], the boss 0.4
  turns sooner [0.2, 0.6] for 0.8 HP less [0.3, 1.3]. In whole runs it is taken on every offer (49 of 49; today 39);
  without the Fill it cost 0.5 HP at the boss, with it the boss is as today and ordinary and elite best turns rise 1.0
  (6.4).
- **The decision when drawn.** Whom to throw (the one it kills, not the biggest); whether to finish the room now and
  pull the next wave in early (just in, so free this enemy turn); the order (Exposed to all first).
- **Who wants it.** The bruiser; the grifter (Rumor Mill and Loose Lips set up the splash); crowds (BRIEF 5.10 keeps
  them) become the payoff.
- **Pays now. Floor:** today's card and more: nothing it did is taken away.
- **Owner's pick (guess): loose.** At extra loose the splash alone clears most Act 1 second waves.

### 4.4 Twist the Knife (Grifter, uncommon, Attack, 1, boot): the Bleeding cash-in

- **Slot.** Reworked in place. Today a Skill, "Apply 2 Shaken. If the target has 4 or more Shaken, Fill 1.": worth
  -5.0 points forced in, taken 0 of 11.
- **Loose.** "Apply 2 Bleeding. Deal 4 damage, plus 2 for each Bleeding on the target." / upgraded "Apply 3
  Bleeding. Deal 4 damage, plus 3 for each Bleeding on the target." Type becomes Attack. `applyStatus bleeding 2`,
  `damage { base 4, per 2, of statusStacks(bleeding, chosen) }`. No new mechanic. The Bleeding is not removed: it
  keeps ticking (rule 77), so the cash-in never costs the grifter its engine.
- **Extra loose.** Apply 3, plus 3 a stack (upgraded apply 4, plus 4).
- **Numbers (inferred; checked at 6 Bleeding: 20).** A fresh target: 8, and 2 Bleeding (3 HP over two ticks). After
  Mark: 16. After Mark+ and Cheap Shot+, upgraded: 4 + 3 x 12 = 40, 60 Exposed. With a Bleeding grower from another
  designer (10 stacks by turn 6), upgraded: 43, 64 Exposed, each time it is drawn.
- **The decision when drawn.** Cash now or bank one more Mark first; who carries the stacks (the boss, not the Debtor
  who will die and take them with him).
- **Who wants it.** The grifter; the bruiser (Cheap Shot's Bleeding, Grit on the hit).
- **Pays now, more the longer the fight. Floor:** 8 damage and 2 Bleeding for 1 (Cheap Shot is 5 and 2).
- **Owner's pick (guess): extra loose** while Bleeding stays thin (1-6% of damage today); loose once a grower lands.

### 4.5 Paper Trail (Legwork, uncommon, Attack, 2, lens and book): a hit for every card you dug through this turn

- **Slot.** Reworked in place. Today "Deal 3 damage for each card in your window." (4): one hit, taken 0 of 12.
- **Probed first (measured, 6.5): "Scry 3. Deal 3 damage once for each card in your window."** It does not pay: in the
  forced legwork builds the best boss turn moved +0.5 [-1.0, 1.9]. The window is drawn from every turn (rule 88), so a
  legwork deck holds a few cards in it, never the 6 to 10 that would make the count a burst.
- **Loose (revised).** "Scry 3. Deal 3 damage once for each card you scried this turn." / upgraded "Scry 4. Deal 4
  damage once for each card you scried this turn." `scry 3`, `damage 3, times { per 1, of scriedThisTurn }`. It needs
  one new count, `scriedThisTurn` (the cards scries revealed this turn, kept as `playedThisTurn` is, V2): a count, not
  a rule, and not probed. With BRIEF 5.12's scry (every revealed card shown at once) each scry card counts its full
  number.
- **Extra loose.** Costs 1 (both faces).
- **Numbers (inferred).** Alone: its own Scry 3, 3 hits, 9. Canvass first: 7 hits, 21. Peephole and Canvass first
  (1 energy): 9 hits, 27, 36 on Exposed; with Grit 3, 54 and 81. Pocket Loupe adds a hit to every scry.
- **The decision when drawn.** How deep to dig before it (each scry card is energy and a card not spent), and what the
  scries put on top for next turn: the dig is also next turn's hand.
- **Who wants it.** Legwork; the bruiser (Grit per hit); the scholar (lens and book).
- **Pays now, on the turn the deck digs. Floor:** 9 damage and Scry 3 for 2, two symbols.
- **Owner's pick (guess): extra loose.** Legwork has no other route to damage, and at 1 it shares a turn with the
  digging it needs.

### 4.6 Jimmy (Fixer, common, Attack, 1, wild): the held hand is the weapon

- **Slot.** Reworked in place, keeping the name (a jimmy is a burglar's short crowbar). Today a Skill "Gain 4 Block,
  plus 2 for each Paired card in your hand.": the "Block plus per X" template. The fixer has no Attack of its own.
- **Loose.** "Deal 3 damage twice, plus once for each Paired card in your hand." / upgraded 4 a hit. Type becomes
  Attack. `damage 3, times { base 2, per 1, of pairedInHand }`. No new mechanic. Its wild pairs with any neighbour
  (rule 92), so it is seldom alone. Another name if wanted: **Collect** (a bagman's word).
- **Extra loose.** 4 a hit (upgraded 5).
- **Numbers (inferred).** Two Paired in hand: 4 hits, 12. Four Paired, Grit 3, Exposed: 6 x 9 = 54. Master Plan (every
  drawn card Paired) with six others held by The Fix Is In and Pocket: 8 hits, 24, or 72 with Grit 3 on Exposed.
- **The decision when drawn.** Play it first, while the hand is full, then choose which Paired cards to play and which
  to keep for the spend: the cards it counts are the ones the fixer spends at the end of the turn anyway. The fixer's
  answer to spend-or-play is to be paid for holding.
- **Who wants it.** The fixer; any deck of two-symbol cards (Paired comes free there); the bruiser (Grit per hit).
- **Pays now. Floor:** 6 damage for 1 (Jab's) and a wild. **What goes:** a fixer Block card (Inside Man, Sleeve Card
  stay).
- **Owner's pick (guess): loose.** At 4 a hit beside Master Plan a common outdamages the bruiser's commons.

### 4.7 Throw the Book at Him (Scholar, uncommon, Attack, 1, book): burn the notes

- **Slot.** New, in the scholar uncommon slot the Off the Books and Second Opinion merge frees (Second Opinion's).
  Spire's Fiend Fire in the scholar's voice.
- **Loose.** "Exhaust up to 3 cards from your hand. Deal 5 damage once, plus once for each card Exhausted this
  encounter. Exhaust." / upgraded 7 a hit. `exhaustFromHand 3`, `damage 5, times { base 1, per 1, of exhausted }`,
  Exhaust. No new mechanic. Exhausted cards return when the fight ends (rule 97): the cost is this fight's spends.
- **Extra loose.** Exhaust up to 5; 6 a hit (upgraded 8, and no Exhaust).
- **Numbers (inferred).** Burning 3 with nothing burned before: 4 hits, 20 (28 Exposed). In a boss fight after Knuckle
  Up, Deduce and Bluff were played: 7 hits, 35 (49 Exposed); with Grit 3, 56 (84). Hard's Hangover can be burned (rule
  6; the choice offers every card in hand, Junk included), so on Hard every deck has a spare to feed it.
- **The decision when drawn.** Burn the cards you would have spent (this turn's case progress) or keep the spend: the
  case-or-fight choice in one card; and when, since it pays more the later it is played.
- **Who wants it.** The scholar (Process of Elimination, Clear Your Head, its Exhaust cards); the bruiser (Knuckle Up
  and Dutch Courage Exhaust themselves and feed it); any Hard deck (Hangover).
- **Pays later in the fight. Floor:** 5 damage and up to 3 Junk or dead cards gone for the fight, and a book. **The
  Exhaust's job:** one burning a fight.
- **Owner's pick (guess): loose.** The scholar stays the cracker that can hit once.

### 4.8 Needle Beer (drink, common, Attack, 0, boot): the drunker, the more swings

- **Slot.** Reworked in place. Today "Deal 7 damage. Drink." (10): a dead end, taken 63% and worth -2.4 HP.
- **Loose.** "Deal 3 damage twice, plus once for each Drunk you have. Drink." / upgraded 4 a hit. `damage 3, times
  { base 2, per 1, of drunk }`, `drink 1`; the Drunk is read as the hit starts, so its own Drink comes after. Lint 3
  holds.
- **Extra loose.** 4 a hit (upgraded 5).
- **Numbers (inferred; checked at Drunk 3: five hits of 3).** Sober: 6, with 2 Grit carriers. Drunk 3: 15. After Last
  Call at Drunk 4, Grit 10: 6 hits of 13, 78, for no energy.
- **The decision when drawn.** Drink first (each drink before it is a hit) and pay next turn, or play it sober.
- **Who wants it.** Any drinker; the bruiser above all. **Pays now. Floor:** 6 for 0 and a boot.
- **Owner's pick (guess): loose.** It is the body Last Call multiplies; at 4 sober it is the best free Attack for every
  deck.

### 4.9 Black Coffee (neutral, common, Skill, 1, key): the second wind (its new job)

- **Slot.** Reworked in place. Today "Your Drunk becomes 0. Draw 1 card. Exhaust.": 0 of 83 offers (ruling 21).
- **Loose.** "Draw 1 card, plus 1 for each Drunk you have. Your Drunk becomes 0. Exhaust." / upgraded costs 0.
  `draw { base 1, per 1, of drunk }`, `setDrunk 0`. No new mechanic. Cards drawn during the turn are never marked
  (rule 169, ruling 26), so the bender's second hand comes clean.
- **Extra loose.** "Gain 1 energy." on both faces.
- **Numbers (inferred).** After Bourbon and Bathtub Gin (Drunk 3): 4 clean cards and no bill next turn: drink for the
  energy, coffee for the cards to spend it on.
- **The decision when drawn.** Drink more first (each Drunk is a card and no bill), or keep it for the morning after.
- **Lint 12.** Loose gives cards, never energy, and Exhausts: no loop. Extra loose's energy breaks even once a fight.
- **Pays now. Floor:** today's card. **Owner's pick (guess): extra loose:** one energy makes the fix a payoff.

### 4.10 One-Two (neutral, rare, Skill, 1, boot) and Sap (relic, rare): a new rule, Again

- **Slot.** One-Two replaces Smoking Gun (a neutral rare that is a bigger common: "Both. Deal 8 damage."). Sap is a new
  rare relic, what an elite is risked for (ruling 23).
- **One-Two, loose.** "The next Attack card you play this turn is played again." / upgraded costs 0.
- **Sap, loose.** "The first Attack card that costs 2 or more you play each turn is played again." (Necronomicon.)
- **Extra loose.** One-Two: the next two Attack cards (upgraded costs 0). Sap: the first Attack card each turn.
- **The new rule (186).** "**Again:** a card played again does its text a second time as part of the same play: it
  costs nothing, it is one card played (rule 164), and it aims at the same target, or at an enemy you choose if that
  one has fallen." One card operation (`again { attacks: 1 }`, stored on the turn as `giveBoth` is, V16), one relic
  static (`againFirst { minCost: 2 }`), their text, and the observation marking the Attack that will go twice.
- **Worth a rule? Yes.** It is the one whole-turn multiplier that works for every deck's best Attack (Haymaker on Grit,
  Paper Trail on a deep dig, Twist the Knife on a bled boss, Jimmy on a held hand), it is Spire's Double Tap and
  Necronomicon, which players know, and one rule serves a card and a relic. Not probed: the vocabulary cannot say it.
- **Numbers (inferred).** Haymaker+ at Grit 6 on Exposed, again: 150. Sap on the starter's Rough Up: 9 and Exposed,
  then 13 more: every deck's 2-cost Attack, from Sap's first fight.
- **The decision when drawn.** Which Attack is worth two, and holding One-Two until it is in hand; with Sap, which
  2-cost Attack leads each turn.
- **Pays now. Floor:** One-Two on a Jab is a second Jab for 1, and a boot.
- **Owner's pick (guess): loose.** Again on two Attacks is two rares in one.

## 5. Loose and extra loose

Loose is the default game; extra loose goes the same way a step further (BRIEF 5.11). The owner's pick is my guess
from his words: he asked for a deck that "breaks the game a little bit" (5.10), so loose is sized to break Act 1's
fights a little for a deck that built, and extra loose to break them more.

| card | loose (default) | extra loose | the owner's pick (guess) and why |
|---|---|---|---|
| Haymaker | 15, plus 2 a Grit; upgraded 20, plus 4; Spent: gain 1 Grit | 15, plus 3 a Grit; upgraded 20, plus 5; Spent: gain 1 Grit | loose: Spire's Heavy Blade already; more lets a Grit-6 Haymaker take a third of an Act 1 elite alone |
| Dutch Courage | Grit 1 plus Drunk, then double; Exhaust; upgraded +1 energy | Grit 2 plus Drunk, then double; upgraded +1 energy and no Exhaust | loose: loose alone meets the census's targets for a build holding it (measured); extra loose's second doubling is that mode's point |
| Throw Him Out | 12, then 8 to all and Fill 1; upgraded 16, then 10 and Fill 1 | 14, then 10; upgraded 18, then 14; Fill 1 | loose: a crowd card; at extra loose the splash alone clears most second waves |
| Twist the Knife | Bleeding 2, then 4 plus 2 a stack; upgraded 3 and 4 plus 3 | Bleeding 3, then 4 plus 3; upgraded 4 and 4 plus 4 | extra loose while Bleeding stays thin; loose once a Bleeding grower lands |
| Paper Trail | cost 2: Scry 3, 3 a card scried this turn; upgraded Scry 4, 4 | cost 1 | extra loose: legwork's only damage, and it must share a turn with the digging |
| Jimmy | 3 twice plus once a Paired card; upgraded 4 | 4; upgraded 5 | loose: with Master Plan a common at 4 a hit outdamages the bruiser's commons |
| Throw the Book at Him | Exhaust up to 3, 5 once plus once an Exhausted card, Exhaust; upgraded 7 | up to 5; 6; upgraded 8 and no Exhaust | loose: the scholar stays a cracker that can hit once |
| Needle Beer | 3 twice plus once a Drunk, Drink; upgraded 4 | 4; upgraded 5 | loose: at 4 sober it is the best free Attack for every deck |
| Black Coffee | draw 1 plus 1 a Drunk, Drunk to 0, Exhaust; upgraded costs 0 | and gain 1 energy | extra loose: a support card that one energy turns into a payoff |
| One-Two | the next Attack is played again; upgraded costs 0 | the next two Attacks; upgraded costs 0 | loose: two Agains are two rares in one |
| Sap (relic) | the first Attack of cost 2 or more each turn, again | the first Attack each turn, again | loose: every first Jab twice is every deck's +6 a turn, a flat number, not a build |

Overall (guess): the owner keeps loose for Hard, and extra loose's Twist the Knife, Paper Trail and Black Coffee are
the ones he would pull into loose if he likes them: each is the card its deck builds toward and the least likely to
break a fight alone. Extra loose's Dutch Courage (a second doubling) and Sap (every first Attack twice) are where the
extra-loose mode earns its name, and where Acts 2 and 3 should be measured before anything moves into loose.

## 6. The probes (measured)

**Which three, and why.** The three cards with the largest burst in today's vocabulary: Dutch Courage as Last Call
(a whole-turn multiplier, the bruiser's and every drinker's), Haymaker as Heavy Blade (the common every expert run
already takes), and Throw Him Out with its splash (the room-cleared route, this game's own). One-Two and Sap need the
new rule and could not be probed.

**How.** Each arm is a content override (`--content`, scratch `cards.mjs`) beside its own base run with the same flags,
on Hard, dev[0..300), paired by seed (`sim:damage ab`, 95% intervals): the bots are deterministic for a given split of
seeds into tasks but not across splits, so the census's own files could not be the base (24 seeds rerun differed by
noise). Dutch Courage is a rare the expert never took in its old form, so it was put in every starting deck
(`--card`), against the old card in the same place. No refit: the shipped table plays every arm, and where its
features price a changed card low the probe forces the card in (`--card`, `--prefer`). Haymaker's upgrade was probed at
18 plus 4 a Grit (the loose text now keeps 20). The mid preset is the weaker preset read after the expert.

### 6.1 Whole runs, Hard, dev[0..300): the expert first, then mid, then the strongest line

| arm | preset | Act 1 won, base -> arm (B-A) | act damage B-A | boss: best turn B-A | boss: turns B-A | boss: HP lost B-A | elites: turns, best turn B-A | the card taken / played |
|---|---|---|---|---|---|---|---|---|
| Haymaker (Heavy Blade, no Spent text, upgrade 18) | expert | 90.7 -> 90.3 (-0.3 [-1.8, 1.1]) | +1.3 [0.3, 2.3] | -0.7 [-1.4, -0.0] | +0.14 [0.05, 0.23] | +0.1 [-0.4, 0.7] | +0.03; -0.7 | 119 of 119 offers; 3.2 plays a run |
| Throw Him Out (splash, no Fill) | expert | 90.7 -> 90.0 (-0.7 [-2.3, 0.9]) | +0.3 [-0.5, 1.0] | +0.3 [-0.1, 0.7] | 0.00 | +0.5 [0.2, 0.9] | -0.04; +1.1 [0.6, 1.6] | 49 of 49 (today 39); 0.8 plays (0.6) |
| Throw Him Out | mid | 22.7 -> 23.7 (+1.0 [-0.7, 2.7]) | +0.3 | -0.1 | -0.02 | +0.2 | +1.4 [0.7, 2.0] best | 40 of 40 |
| Dutch Courage (Last Call) in every starting deck, against the old card there | expert | 83.0 -> 96.7 (+13.7 [9.6, 17.8]) | -14.9 [-17.6, -12.3] | +13.2 [11.1, 15.2] | -1.16 [-1.39, -0.92] | -4.9 [-6.0, -3.9] | -0.66; +6.8 | played 7.3 a run (every fight); as a reward 54 of 54 (old 0 of 52) |
| the same, against no Dutch Courage | expert | 90.7 -> 96.7 (+6.0 [2.6, 9.4]) | -5.6 [-8.3, -2.8] | +13.3 [11.2, 15.4] | -1.36 [-1.61, -1.11] | -3.7 [-4.8, -2.5] | -0.59; +7.8 | |
| the old card, against no Dutch Courage | expert | 90.7 -> 83.0 (-7.7 [-11.9, -3.5]) | +9.4 [6.6, 12.2] | | | | | a dead card, spent 2.7 times a run |
| Dutch Courage against the old card | mid | 16.3 -> 49.7 (+33.3 [27.4, 39.3]) | -6.3 [-9.3, -3.2] | +17.7 [13.7, 21.7] | -0.10 | -1.3 [-4.1, 1.6] | -1.21; +7.2 | |
| the same, against no Dutch Courage | mid | 22.7 -> 49.7 (+27.0 [20.9, 33.1]) | -6.4 [-9.6, -3.2] | | | | | |
| all three (forced bruiser: the census's committed build) | expert | 73.7 -> 77.0 (+3.3 [0.4, 6.2]) | 0.0 | +1.2 [0.5, 1.9] | +0.03 | -0.5 [-1.1, 0.1] | +0.06; +0.2 | Dutch Courage in 34 of 231 leaving decks, played in 28 fights |
| all three (the owner's deck, taking them too): **the strongest line** | expert | 95.0 -> 94.0 (-1.0 [-3.0, 1.0]) | +0.2 | +0.4 [-0.3, 1.1] | +0.02 | -0.3 | -0.04; +0.3 | Dutch Courage in 42 of 282, played in 13 fights |

Boss fights, damage a turn and best turn (median / P90 / most), and Grit:

| arm | damage a turn | best turn | Grit as turns 3 / 6 start | fights reaching 3+ / 6+ Grit |
|---|---|---|---|---|
| expert, base | 19 / 36 / 94 | 39 / 54 / 94 | 0.6 / 0.9 | 23% / 1% |
| expert, Last Call in the deck | 23 / 49 / 142 | 51 / 76 / 142 | 3.1 / 4.9 | 75% / 38% |
| mid, base | 13 / 28 / 56 | 29 / 46 / 56 | 0.3 / 0.7 | 13% / 1% |
| mid, Last Call in the deck | 17 / 41 / 156 | 41 / 69 / 156 | 2.5 / 4.6 | 68% / 36% |
| forced bruiser, base / all three | 21 / 38 / 72 ; 21 / 38 / 77 | 38 / 52 / 72 ; 39 / 57 / 77 | 0.7 / 1.3 ; 0.7 / 1.5 | 30% / 1% ; 32% / 2% |

Readings (inferred from the rows above):
- **Last Call is the spike.** In the deck from the start it gives the expert the census's Grit target for a committed
  bruiser (3+ Grit in 75% of boss fights, 6+ in 38%; the target is 70% and 30%) and its boss now lasts 7.7 turns for
  16.9 HP, under the 8-10-turn band: a build holding it breaks Act 1's boss a little, which is the ask. Each weaker
  preset still pays more (mid 49.7% against the expert's 96.7%).
- **In whole runs the rares arrive late.** The package moves the forced bruiser 3.3 points and the owner's deck not at
  all, because Dutch Courage reached their decks mostly from the boss's rare reward, after Act 1's fights (played in
  28 and 13 of 300 runs' fights). That is the rarity working as Spire's does; the spike's value is in Acts 2 and 3
  (the bench, 6.3).
- **Heavy Blade needs Grit first.** Haymaker is taken on every offer and played 3.2 times a run, and with no Grit it is
  today's card. The expert reaches any Grit in 39% of boss fights. Haymaker becomes a payoff only beside a Grit source
  the expert takes (Last Call, or another designer's grower).
- **Throw Him Out is a crowd card.** The expert takes it on every offer (it took 80% before) and its best ordinary
  turns where played double (45 against 24); losing the Fill cost 0.5 HP at the boss, where killing Debtors filled the
  case. The loose text keeps Fill 1 (6.4).
- **The strongest line is unchanged by the package in Act 1**, as the owner's deck wins on draw and Block, and its
  Grit comes from Spit on Your Hands (0.6 at the boss by turn 3).

### 6.2 Fight only: the same builds, the same shuffles, the old text against the new

`sim:damage fight`, the expert playing, every symbol step asking 99, an elite or boss fight stopped when its largest
enemy falls, from 70 HP on day 11 with the late-act flags; 40 builds into the three elites and the three boss forms, 2
shuffles each (480 pairs an arm); paired by (build, case, shuffle) with scratch `analyze.mjs`.

| arm (builds) | elites: kill turn, HP, best turn (B-A) | boss: kill turn, HP, best turn (B-A) | boss best turn median / P90 / most, A -> B | in the fights the card was played in |
|---|---|---|---|---|
| Haymaker (the expert's builds; 31% of fights play it) | -0.05; +0.2; -0.0 | -0.03; +0.5 [0.2, 0.9]; -0.1 | 42 / 59 / 78 -> 43 / 59 / 77 | best turn -0.3 [-1.3, 0.8] |
| Throw Him Out (the expert's builds; 29% play it) | -0.17 [-0.35, 0.01]; -0.5 [-1.1, -0.0]; +3.4 [2.3, 4.4] | -0.38 [-0.59, -0.16]; -0.8 [-1.3, -0.3]; +1.4 [0.8, 2.1] | 42 / 59 / 78 -> 44 / 60 / 77 | best turn +8.2 [6.4, 9.9]; kill -0.93 [-1.39, -0.47] |
| Last Call (the expert's builds holding it; played in 98% of fights) | -1.56 [-1.91, -1.22]; -3.0 [-4.0, -2.1]; +8.4 [6.8, 10.1] | -2.18 [-2.58, -1.78]; -2.9 [-3.7, -2.1]; +17.9 [15.3, 20.6] | 45 / 68 / 94 -> 57 / 101 / 186 | best turn +13.5 [11.9, 15.1]; kill -1.91 [-2.18, -1.65] |
| all three (the forced bruiser's builds) | -0.17 [-0.32, -0.01]; -1.2 [-1.8, -0.5]; +2.8 [1.7, 3.8] | -0.31 [-0.44, -0.18]; -0.7 [-1.2, -0.3]; +3.5 [2.2, 4.7] | 43 / 58 / 79 -> 46 / 65 / 100 | Haymaker +3.2 [1.8, 4.6]; Throw +8.7 [6.2, 11.1]; Last Call +10.7 [7.0, 14.5] |
| all three (the owner's deck's builds) | -0.41 [-0.64, -0.18]; -0.5 [-0.9, -0.0]; +2.4 [1.2, 3.6] | -0.40 [-0.69, -0.10]; -0.1; +3.0 [1.5, 4.5] | 43 / 58 / 82 -> 45 / 69 / 144 | Haymaker +1.0; Throw +8.0 [5.7, 10.3]; Last Call +13.0 [7.3, 18.8] |

Last Call by case (kill turn, old -> new): Big Sal 3.5 -> 3.0; **the Peacoat 7.2 -> 4.6** (target 4); the Professor
6.8 -> 5.3; **the Cage 8.8 -> 6.9** (the Ragman, target 6-7); the Vault 9.4 -> 7.3; the Roofs 10.9 -> 8.5. Damage a
turn at the boss median / P90: 19 / 41 -> 22 / 55 (target 25 / 60). Growth inside a fight stays about 1.0-1.1: Last
Call is a turn, not a ramp; the ramp is the Demon Forms' job.

### 6.3 The STAND-IN bench: the builds that took them

The same builds benched under the old text and the new, paired by build (scratch `benchbuilds.ts`: `sim-bench` plays
its own runs and never puts a `--card` into the deck), 20 builds each, 2 shuffles a fight, Hard. Higher is better (the
census: the expert's builds -24.7, the owner's deck's -22.0, mid's -27.7).

| builds | old text | new text | new - old, paired |
|---|---|---|---|
| the expert's, holding Dutch Courage | -21.5 [-25.3, -17.7] | -12.8 [-15.6, -10.1] | **+8.7 [6.0, 11.4]** (the Peacoat 43 -> 25 HP, the Cage 36 -> 26, the Tower 19 -> 11) |
| the owner's deck's, taking all three (few hold Dutch Courage) | -18.4 [-22.9, -13.8] | -17.3 [-22.0, -12.6] | +1.1 [0.1, 2.0] |
| mid's, holding Dutch Courage, all three | -30.0 [-41.2, -18.7] | -16.1 [-22.3, -10.0] | **+13.8 [6.6, 21.0]** (Big Sal 29 -> 18, the Peacoat 41 -> 26, the Cage 40 -> 26) |

+8.7 on the bench is larger than every gap between lines the census measured (the owner's deck over the expert
+2.4): a build that took Last Call leaves Act 1 clearly better, which is what a rare and an elite's risk should buy.

### 6.4 Two variants the first arms asked for (the expert, Hard, dev[0..300), against the same base)

| variant | Act 1 won (B-A) | act damage | boss: HP, turns, best turn | elites: turns, best turn | notes |
|---|---|---|---|---|---|
| Throw Him Out keeping **Fill 1** beside the splash | +0.3 [-0.3, 1.0] | -0.4 [-1.0, 0.3] | +0.2 [-0.2, 0.6]; +0.02; +0.2 | -0.06 [-0.12, -0.00]; +1.0 [0.5, 1.6] | the boss cost of the Fill-less arm (+0.5 [0.2, 0.9]) is gone; ordinary best turn +1.0 [0.6, 1.4] |
| Haymaker that feeds itself: "Spent: gain 1 Grit." (upgraded 20, plus 4) | +1.7 [-0.1, 3.4] | -1.2 [-2.1, -0.4] | -0.9 [-1.4, -0.4]; -0.13 [-0.23, -0.03]; +2.1 [1.3, 2.9] | -0.06; +0.1 | spent 0.7 a run (0.2 before); any Grit at the boss in 53% of fights (39%) |

Both go into the loose texts (sections 4.2 and 4.3). The self-feeding Haymaker is the first Heavy Blade that moves the
expert in its own runs: spent once, it makes the next one bigger, so the card is its own Grit source and the spend-or-
play choice on the turn it is drawn is the bruiser's (hit 15 now, or bank a boot and a Grit). It shares Spit on Your
Hands' spent text, which is the bruiser's road; the other decks' roads are their own counts (6.5).

### 6.5 The other decks' routes, fight only, in the committed builds

Each card added to the leaving builds of the census's forced build for its deck (Hard, dev[0..300); the expert's own
builds for Needle Beer), 30 builds into the three elites and three boss forms, one shuffle each (180 pairs), the old
text against the new. Fight only, so the old cards' case work counts for nothing here: these rows say whether each new
card is a damage card its deck plays and that shortens fights, not whether it beats the old card in whole runs.

| card (builds) | played | elites: kill turn, HP (B-A) | boss: kill turn, HP, best turn (B-A) | boss best turn median / P90 / most, A -> B |
|---|---|---|---|---|
| Jimmy (forced fixer; the old card is Block) | 98% of fights, 2.3 a fight | -2.44 [-3.19, -1.70]; -2.1 [-3.9, -0.2] | -2.71 [-3.34, -2.09]; +0.1; +9.3 [6.6, 12.1] | 37 / 55 / 82 -> 46 / 65 / 100 |
| Twist the Knife (forced grifter; old: Shaken and a Fill) | 98%, 2.2 a fight | -1.44 [-2.01, -0.88]; -4.4 [-6.5, -2.3] | -1.78 [-2.17, -1.39]; -3.4 [-5.3, -1.6]; +5.0 [2.9, 7.1] | 41 / 49 / 59 -> 44 / 58 / 91 |
| Throw the Book at Him (forced scholar; old: Second Opinion) | 99%, 1.0 a fight | -0.82 [-1.53, -0.12]; -2.5 [-4.9, -0.2] | -0.89 [-1.25, -0.53]; -3.1 [-4.7, -1.4]; +4.2 [2.7, 5.8] | 37 / 51 / 57 -> 41 / 54 / 72 |
| Needle Beer (the expert's builds; old: 7 and a Drink) | 96%, 2.6 a fight | -0.50 [-0.89, -0.11]; -1.1 [-2.2, -0.0] | -0.76 [-1.13, -0.38]; -1.1 [-2.4, 0.1]; +4.3 [2.0, 6.6] | 41 / 56 / 66 -> 47 / 64 / 91 |
| Paper Trail (forced legwork; old: one hit) | 79%, 1.5 a fight | -0.10 [-0.53, 0.33]; +0.9 | -0.24 [-0.53, 0.04]; -0.3; +0.5 [-1.0, 1.9] | 37 / 50 / 65 -> 37 / 55 / 69 |

Readings (inferred):
- **The fixer's first Attack is the largest of these**: it turns a deck with no damage of its own into one that kills
  an elite 2.4 turns sooner. Its count (Paired cards held) is there every turn for a fixer.
- **Twist the Knife cashes Bleeding even at today's thin stacks** (the grifter's builds hold Mark and Cheap Shot): the
  boss falls 1.8 turns sooner and costs 3.4 HP less. A Bleeding grower makes it larger (section 4.4).
- **Throw the Book at Him and Needle Beer are half-spikes**, a turn sooner at the boss each.
- **Paper Trail on the window does not pay** (measured: +0.5 [-1.0, 1.9] to the best turn): the window is drawn from
  every turn (rule 88), so a forced legwork deck holds a few cards in it, not the 6 to 10 the worked numbers assumed.
  The count must be one legwork grows inside the turn. **Revised loose text: "Scry 3. Deal 3 damage once for each card
  you scried this turn."** (upgraded Scry 4, 4 a hit): Canvass then Paper Trail is 7 hits, Snoop, Peephole and Paper
  Trail 8. It needs one new count (`scriedThisTurn`, kept like `playedThisTurn`, V2; not a rule), so it was not probed;
  BRIEF 5.12's scry (every revealed card at once) makes each scry card count its full number.

### 6.6 What a big turn looks like: turn sheets

A fight as one line a turn (scratch `turnsheet.ts`): HP, Grit and Drunk as the turn starts, the hand drawn (marks from
rule 166 in brackets), each card played with its hits, the spend, the damage dealt, and the room after. It is the
smallest state that says what the player could do, what it chose and where that left the fight, and it reads the same
for a bot and for the owner; the record of play BRIEF 5.13 asks for could print it beside its per-fight summary rows.
Fight only, the expert playing, Hard, the Cage (the Ragman, 165 HP, and his Debtors).

**One expert build (seed 1001592) with Dutch Courage added, today's texts, then the new** (Haymaker, Throw Him Out,
Dutch Courage, Needle Beer). Turns 1 to 3 are alike; from turn 4:

```
today   T4 [HP 66, Grit 0, Drunk 0] drew Duck, Dutch Courage, Cheap Shot+, Bourbon, Gumshoe+ -> Cheap Shot+ 10; Gumshoe+ 9; Bourbon; Dutch Courage | 19 | Ragman 61, Debtor 8
        T5 [HP 66, Grit 1, Drunk 0] drew Jab, Bourbon, Sweet Talk, Inside Man, Jab -> Jab 7; Jab 7; Inside Man; Sweet Talk; spend Bourbon | 14 | Ragman 58
        T6 [HP 64, Grit 1, Drunk 0] drew Shot of Rye, Haymaker+, Needle Beer, Duck, Case File -> Haymaker+ 21; Case File; Shot of Rye; Rough Up+ 12; Needle Beer 12 | 45 | Ragman 11
        T7 down on turn 7
new     T4 [HP 66, Grit 0, Drunk 0] drew the same -> Cheap Shot+ 10; Bourbon; Dutch Courage; Gumshoe+ 15 | 25 | Ragman 59, Debtor 8
        T5 [HP 66, Grit 4, Drunk 0] drew the same -> Jab 10; Jab 10; Inside Man; Sweet Talk; spend Bourbon | 20 | Ragman 46
        T6 [HP 64, Grit 4, Drunk 0] drew the same -> Shot of Rye; Case File; Haymaker+ 38; spend Duck, Rough Up+ | 38 | Ragman 6
        T7 down on turn 7, with Haymaker 27 (it needed 6)
```

The bot drinks one Bourbon before Last Call (Grit 4) and does not plan a bender; the Grit then rides every hit, and
Haymaker+ hits 38 where it hit 21. On turn 7 it held two Bourbons, Flurry, Haymaker and Haymaker+: a bender then is
(Bourbon, Bourbon, Flurry 21, Haymaker 27, Haymaker+ 38) 86, which the fight did not need.

**A Last Call build holding Gin Mill** (seed 1001158, shuffle 3; Gin Mill sets Drunk 5 as each fight starts, read then
dropped to 4):

```
T1 [HP 70, Grit 0, Drunk 4] drew Absinthe, Dutch Courage+, Rough Up+(miss), Rotgut, Sucker Punch(miss)
   -> Sucker Punch (missed); Absinthe; Dutch Courage+ (Grit 14); Smoking Gun 33; Gumshoe+ 30; Rough Up+ (missed); spend Duck, Rotgut | 63 | Ragman 102, two Debtors
T2 [HP 70, Grit 14, Drunk 5] drew Shot of Rye, Duck, Sweet Talk, Case File(dead), Absinthe, Needle Beer, Loose Lips+, Jab
   -> Duck; Absinthe; Bar Brawl 18+27+18+27 = 90; Jab 30; Loose Lips+; spend Jab, Needle Beer | 120 | Ragman 18
T3 [HP 68, Grit 14, Drunk 6] drew Hangover, Absinthe, Sweet Talk, Bar Brawl(miss), Loose Lips+, Jab, Jab -> Sweet Talk | 0
T4 down with Smoking Gun 22
```

This is the "pop off" run the owner asked for, and its bill is visible: by turn 3 the draw is marked (a missed Bar
Brawl, a dead hand). It is a rare and a boss relic together (section 4.1, "Watch").

### 6.7 Do the bots take and play them?

| card | taken when offered (the expert, Hard) | played | note |
|---|---|---|---|
| Dutch Courage (Last Call) | 54 of 54 (old: 0 of 52) | 7.3 a run when held from the start (every fight); 98% of fights in the builds holding it | the bot plays it early with one drink, not as a planned bender (6.6); a refit and a lookahead that holds it for a drinking turn would show its ceiling |
| Haymaker | 119 of 119 | 3.2 a run (today 3.1) | spent 0.3 a run; 0.7 with the Spent text (6.4) |
| Throw Him Out | 49 of 49 (today 39 of 49) | 0.8 a run (0.6) | |
| the other decks' cards | not offered in whole runs (fight-only probes force them in) | 6.5 | the fire census (`pnpm sim:coverage`) gates them once built |

No bot defect found: the expert plays Last Call in nearly every fight it draws it, and the old card's 0 of 52 was the
card's fault (it was a dead card: -7.7 points in the starting deck).

## 7. What a build step would change beside the cards

- **Rule 186, Again** (One-Two, Sap): one card operation, one relic static, the text, the wiki rule with an executable
  example (lint 10), and the observation marking the Attack that will go twice (a client ask: a mark on the card in
  hand, the combat screen).
- **One new count, `scriedThisTurn`** (Paper Trail): the cards scries revealed this turn, kept as `playedThisTurn` is.
  Everything else here is in today's vocabulary.
- **The renderer:** `gainGrit` whose amount is your own Grit reads "Double your Grit." (today "Gain Grit equal to your
  Grit.").
- **Types change** on Twist the Knife and Jimmy (Skill to Attack); Smoking Gun leaves the pool (One-Two takes its
  slot; Smoking Gun is bible part 1's sample 8, so 6.2's table changes, as it does for Haymaker, Dutch Courage and
  Paper Trail).
- **Lints:** lint 3 (Drink at most 2) holds; lint 12 (no loop) holds: no card here gives back energy and cards both
  (Black Coffee's extra-loose energy breaks even once a fight and Exhausts); lint 13 (an upgrade does more) holds for
  every card.
- **Caps:** none added. Two Exhausts stay, each with a job other than safety (sections 4.1, 4.7): one Last Call and one
  burning a fight make those turns events; the every-turn growth is the Demon Forms' (other designers). Extra loose
  drops both on the upgrade.
- **The run policy needs a refit** after these land: they move what Haymaker, Dutch Courage and Throw Him Out are worth,
  and the policy scores a card by its features (`policy.ts`), so a count it rates low (Drunk at 0.5, Grit) is priced low
  until refitted. The probes forced the cards in where the policy would not take them (`--card`, `--prefer`).
- **Fire gate:** `pnpm sim:coverage` must show each new or changed card taken and played in whole runs.

## 8. Pictures (lines for `art-topup-2.md`; not written there, the task allows one file)

- `card/throw_the_book` (card id `throw_the_book`): Throw the Book at Him, a scholar's Attack. A detective in shirtsleeves and loosened tie hurls
  a fat law book across a cluttered desk; loose case notes and index cards burst out of it in mid-air; a thug in a
  cheap suit flinches back behind the desk lamp's green shade.
- `card/one_two`: One-Two, a neutral rare. A boxer's left and right in one frame, two motion-blurred fists against a
  gym poster, a gangster's head snapped back between them; ring ropes and a hanging bulb.
- `relic/sap`: Sap, a rare relic. A short leather blackjack with a braided wrist loop, its lead-weighted end worn
  shiny, lying on a dark desk blotter beside a fedora and a folded racing form.
- `card/jimmy` (repaint): the card is now an Attack, and the old brief (hands driving a jimmy bar under a window sash)
  was refused three times. A gloved fist grips a short iron jimmy bar, seen from below, a hat brim and a streetlamp
  behind; the bar catches the light. No blow shown, so it should pass moderation.
- `card/twist_the_knife` (check): if its picture shows talk rather than a blade, repaint: a hand in a dark sleeve turns
  a switchblade's handle, close crop, the cufflink glinting; the victim out of frame.

## 9. Probes: files and how to rerun

Scratch folder (not in git): `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/burst/`.

- `cards.mjs`: every proposed face (loose) as content overrides, and `alt` for variants; `flags.mjs ID...` prints the
  `--content` flags for `sim:damage` and the bench.
- `verify.ts`: renders the texts and checks the rules the cards lean on, on the real engine (writes nothing).
- `probe.sh` (whole runs, Hard, dev[0..300), each arm beside its own base with the same flags), `probe2.sh` (the
  owner's deck; fights paired by build; the bench paired by build), `probe3.sh` (the other decks' cards, fight only,
  forced into the census's forced builds), `probe4.sh` (Throw Him Out keeping its Fill; the self-feeding Haymaker).
- `analyze.mjs fights OLD NEW [card]` pairs two fight files by (build, case, sample); `analyze.mjs runs FILE card...`
  reads whether the bots take and play a card and the turns it makes.
- `benchbuilds.ts RUNS MAX OUT [flags]`: the STAND-IN bench on given builds under the old text and the new, paired by
  build (`sim-bench` plays its own runs and does not honour `--card`, so a forced rare never reaches its bench).
- `turnsheet.ts BUILDS SEED CASE SAMPLE [flags]`: one fight as a turn sheet (section 6.6).
- `augment.mjs IN OUT card...`: every won build with the cards added, for fight-only probes.

## Progress (appended as it went)

- 20:05 read: worker.md, the late notes (BRIEF 5.14 items 1 to 6), rulings 1 to 29 (identical to the main line's),
  bible part 1 (rules, 3.3, 4, 8), every card and relic file, core's ops vocabulary (`ops.ts`), the damage census and its
  scratch outputs (`packages/sim/out/tdc/`), the research note (`tune-research-bold.md`). Not the other designers' files.
- 20:08 checked on the real engine (scratch `verify.ts`) that the texts render and the rules they lean on hold.
- 20:10 the bots are deterministic for a given split of seeds into tasks, not across splits (24 seeds rerun against
  the census's file differ by noise; rerun with the same flags, identical), so every arm runs beside its own base.
- 20:12 probes started (load 230 to 437 from the other designers' runs; wall time only).
- 20:21 Haymaker (loose) in the expert's own runs: no change. The expert holds no Grit to count.
- 20:27 Throw Him Out (splash, no Fill): taken 49 of 49 offers (was 39), played 0.8 a run; best ordinary turn where
  played 45 (old 24); boss HP lost +0.5 [0.2, 0.9]: the old Fill did case work at the boss. Queued a variant with Fill.
- 20:35 Dutch Courage (Last Call) in every starting deck: the expert survives 96.7% against 83.0% with the old card in
  the same slot and 90.7% with none; boss best turn median 51 (39), P90 76 (54), most 142 (94); boss in 7.7 turns.
- 20:52 mid preset: Throw Him Out moves nothing; Last Call +27.0 [20.9, 33.1] points over no Dutch Courage. Turn sheets:
  Gin Mill's Drunk 5 makes Last Call Grit 14 to 18 on turn 1 (a combo to watch in Acts 2 and 3).
- 20:57 the forced bruiser with all three: +3.3 [0.4, 6.2]; Dutch Courage reached 34 of 231 leaving decks and was played
  in 28 fights: the rare comes from the boss's reward, after Act 1's fights.
- 21:16 the owner's deck taking all three: -1.0 [-3.0, 1.0], unchanged (it wins on draw and Block).
- 21:25 fights paired by build: Last Call takes the Peacoat from 7.2 turns to 4.6 and the Cage from 8.8 to 6.9; best
  boss turn 45 / 68 / 94 -> 57 / 101 / 186. Throw Him Out: +8.2 best turn where played. Haymaker alone: nothing.
- 21:49 the bench, paired by build: builds holding Last Call +8.7 [6.0, 11.4] (the expert's), +13.8 [6.6, 21.0] (mid's);
  the owner's deck's +1.1 [0.1, 2.0]. `sim-bench` does not put a `--card` into its runs' decks, so the bench was run on
  given builds (`benchbuilds.ts`); two benches were dropped for time (the expert's natural builds, the forced bruiser's).
- 21:56 the other decks, fight only, in committed builds: Jimmy -2.7 boss turns, Twist the Knife -1.8, Throw the Book
  -0.9, Needle Beer -0.8; Paper Trail on the window nothing (+0.5 best turn), so its count became the cards scried this
  turn.
- 22:02 variants: Throw Him Out with Fill 1 kept, boss cost gone (+0.2 [-0.2, 0.6]); Haymaker with "Spent: gain 1 Grit.",
  boss HP -0.9 [-1.4, -0.4], survival +1.7 [-0.1, 3.4]. Both are the loose texts.
- 22:05 written up. Nothing in the repository changed but this file; no commit (the task's instruction).
