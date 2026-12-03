# 04 set: balance and pick-rate critique

Critic: balance and pick rates. Read: `04-cards-and-relics.md` in full, `01-mechanics.md` §2 to §6, `research/card-craft.md`. 2026-12-02.

## Baselines used

- **Energy.** 1 energy buys 6 damage (Jab) or 5 Block (Duck). Starters pay 5 to 6 per energy; reward commons should pay about 7 to 9 (Flurry 9, Haymaker 7.5).
- **A card drawn** is worth about half an energy (Case File: 1 energy, draw 2). A 0-cost card that draws more than 1 is net-positive card flow for no energy, which is the raw material of every loop.
- **A spend** places 1 to 1.5 useful symbols on average. A wild is one sure symbol. The set prices Fill 1 at 1 energy plus Exhaust (Deduce).
- **+1 energy each turn** and **+1 spend each turn** are boss-relic upsides (Gin Mill, Violin Case, Desk Sergeant's Ledger), each paid for with a drawback. Anything below boss rarity that delivers either most turns with no drawback is underpriced.
- **Drunk.** Drunk drops 1 per turn, and up to 2 is free. One Drink-1 card a turn therefore never costs anything, and the penalty first bites at two Drink-1 cards (or one Drink 2) on consecutive turns.
- **Paired and symbol-variety rates.** These come from a Monte Carlo over 5-card hands in draw order, using the starter deck and two 18-card decks: the starter plus 8 rewards at 1.5 to 2.0 symbols each, one of the rewards wild.

| Deck | One card Paired | 2+ Paired in hand | 4+ Paired | Hand shows 4+ symbols | Hand shows all 5 |
|---|---|---|---|---|---|
| Starter (10) | 0.33 | 0.65 | 0.14 | 0.79 | 0.25 |
| Mixed, 1.5 symbols per reward | 0.51 | 0.83 | 0.30 | 0.76 | 0.28 |
| Mixed, 2.0 symbols per reward | 0.67 | 0.93 | 0.51 | 0.86 | 0.42 |

"Paired:" text is live on half to two thirds of draws in an ordinary mixed deck, before any Fixer support. Conditions that read "2 or more Paired" or "4 or more symbols" are therefore nearly always true, and several findings below follow from that.

## Top findings, most severe first

### 1. Marked Bill: always Paired, so it is free energy and a loop engine

**Problem.** Marked Bill shows a wild, and a wild shares a symbol with every card (rule 92). Drawn in slots 2 to 5, it Pairs with its left neighbour. Drawn first, it is Pocketed and Pairs with the next turn's first draw. So "Paired:" is true about 95% of the time. That makes it a 0-cost, non-Exhaust "gain 1 energy" (2 when upgraded) with no Drunk, which beats Shot of Rye and Bourbon. Under Master Plan it is a sure +2 energy every time it cycles. With Pick the Lock+ and in-fight thinning (Process of Elimination, Clear Your Head), this is the classic energy-plus-draw infinite.

**Fix.** Add Exhaust to both faces and keep everything else: "Pocket. Paired: gain 1 energy. Spent: next turn, draw 1 card. Exhaust." Upgraded: "Pocket. Paired: gain 2 energy. Spent: next turn, draw 1 card. Exhaust." A spent copy still goes to the discard pile and comes back, so the card stays "better spent than played" while a played copy can no longer recur.

### 2. Grease Palm+ and Inside Job+: a free spend that draws a card

**Problem.** Both upgrades cost 0, replace themselves, and add a spend (Grease Palm through the spend limit, Inside Job through Both). A spend is the game's scarcest resource, and the boss relic Desk Sergeant's Ledger pays a card a turn for one. Two Grease Palm+ match the rare Double Shift for 0 energy, draw 2 and never Exhaust, so the rare is dominated by an uncommon's upgrade. Inside Job+ is stronger still: the card is played and spent, and Both ignores the spend limit (rule 7), so it also cancels Drunk. In any draw loop, both cards recur and the spend limit becomes unbounded, enough to close a boss case in one turn.

**Fix.** Keep both upgrades at cost 1. Grease Palm upgraded: "Your spend limit is 1 higher this turn. Draw 2 cards." Inside Job upgraded: "The next card you play this turn has Both. Draw 2 cards." Energy now gates every extra spend.

### 3. Loose Lips: an auto-pick, and with Con Artist a 0-energy board wipe that loops

**Problem.** Loose Lips is a 0-cost cantrip with a free all-enemy Shaken and a wild. Played, it costs nothing, not even a hand slot. Spent, it is a sure symbol. "Skip when the deck needs no wild" still leaves a free cantrip with an upside, so every deck takes it. With Con Artist, each play deals 3 to every enemy for 0 energy. Whenever the deck cycles mid-turn (Pick the Lock+, Night Owl+, Absinthe, Case File+), it deals that again.

**Fix.** Drop the draw. Text: "Apply 1 Shaken to all enemies." Upgraded: "Apply 2 Shaken to all enemies." Playing it now costs the card, so play against spend is a real choice, and Con Artist gets one free AoE hit per draw rather than a loop.

### 4. Thermos + Rainy Day Fund: unbounded Block while cracking the case

**Problem.** Thermos makes energy carry over, and Rainy Day Fund reads your energy at the end of each turn without spending it. A deck that plays nothing and spends 2 cards a turn banks 3 energy a turn, so it gains 9, 18, 27, 36 Block and so on. That is invulnerable by turn 3 of any case, from one rare relic and one uncommon Habit.

**Fix.** Cap Rainy Day Fund: "At the end of your turn, gain 3 Block for each energy you have, at most 9." Upgraded: the same with "Costs 0." This needs a `max` field on `Amount`, which findings 11 and 12 also use. Thermos keeps its identity of two quiet turns buying one big turn.

### 5. Marked Deck: a boss-sized energy relic at uncommon with no drawback

**Problem.** "If 2 or more cards in your hand are Paired" is true on 65% of starter hands and 83 to 93% of mixed-deck hands (table above). That is about +0.8 energy a turn with no cost and no Fixer deck needed. The boss energy relics give +1 and charge a drawback for it.

**Fix.** "At the start of your turn, if 4 or more cards in your hand are Paired, gain 1 energy." That fires on 14% of starter hands and 30 to 51% of mixed hands. Master Plan and the window tools raise it, so the relic stays a Fixer payoff.

### 6. Typewriter and Index Box: +1 spend most turns, below boss rarity

**Problem.** Typewriter (rare) adds a spend whenever you played 2 or fewer cards. A case deck's natural turn is "play 2, spend 3", and that already uses the whole 5-card hand, so Typewriter beats the boss relic Desk Sergeant's Ledger with no drawback. Index Box (uncommon) gives the next card Both whenever the hand shows 4 or more different symbols, which is true on 76 to 92% of hands. That is an extra spend outside the limit, again with no drawback.

**Fix.**
- Typewriter: "At the end of your turn, if you played 1 or fewer cards this turn, your spend limit is 1 higher this turn." Now the extra spend costs a play.
- Index Box: "At the start of your turn, if your hand shows all 5 symbols, the next card you play this turn has Both." That fires on 25 to 51% of hands and pays the Scholar deck most.

### 7. Gin Mill: no drawback for a deck that does not drink

**Problem.** Gin Mill sets Drunk to 3 at the encounter's start, and that drops to 2 as turn 1 starts (rule 13). Drunk 2 is free (rule 84). A deck with no drinks therefore gets +1 energy every turn and never pays anything. A drinking deck pays only if it drinks on turn 1, and Breath Mints, which the design note itself recommends, erases that too. Gin Mill is strictly better than Violin Case for most decks, so it is the boss-relic auto-pick.

**Fix.** "Gain 1 more energy each turn. At the start of each encounter, your Drunk becomes 4." Turn 1 starts at Drunk 3, so every deck loses a spend on turn 1. A drinker who drinks on turn 1 or 2 pays more. It is still the mildest of the energy relics, so it remains the drinker's choice.

### 8. Drunk can be ignored for free: Breath Mints and Bootlegger's Truck

**Problem.** The base rule already lets one Drink-1 a turn go free forever, so a deck with 3 or 4 drinks rarely pays. That is acceptable, because a drink's energy is capped by the cards left in hand, and a case deck wastes most of it.

The two relics remove what the rule has left:
- **Breath Mints** (common) drops Drunk by 2 a turn, so two Drink-1 cards, or one Drink 2 (Absinthe, Rotgut, an upgraded Bathtub Gin), are free every turn forever. The design note says "one drink a turn", but the real figure is double that. It also cancels Gin Mill.
- **Bootlegger's Truck** (rare) turns Drunk 4 into 4 spends. Holding Drunk 4 costs one drink a turn, and each drink also gives energy. So the relic doubles case speed from turn 2 onward, and Under the Table then draws 4.

**Fix.**
- Breath Mints: "At the start of your turn, if your Drunk is 2 or more, lose 1 Drunk." Steady double drinking still costs a spend a turn instead of two, and a binge to 4 has no hangover.
- Bootlegger's Truck: "While your Drunk is 3 or more, Drunk does not lower your spend limit, and your spend limit is 1 higher." The most it gives is the +1 that boss relics charge for.

### 9. Talk Him Down: a common worth two starter cards

**Problem.** Talk Him Down applies 2 Shaken first, then gains 3 + 2 × 2 = 7 Block, for 1 energy. That is Sweet Talk plus Duck+ in one card, about 2.2 times a starter, where commons should be 1.3 to 1.6 times. It shows key, the symbol of the most common steps, and every deck that blocks takes it. With The Long Con or Dig Up Dirt, it reaches 15 to 19 Block.

**Fix.** "Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target." That is 4 Block alone and 8 after a Sweet Talk. Upgraded: "Apply 2 Shaken. Gain 2 Block, plus 2 for each Shaken on the target." It becomes the payoff its Role column says it is.

### 10. Telegraphed makes Paper Trail a dead card, and the two read the same

**Problem.** Both cost 2 and deal 3 per window card. Telegraphed splits that into hits, so any Grit or Exposed makes it strictly better: a window of 5 deals 15 against 15 at Grit 0, 25 against 17 at Grit 2. So every Legwork deck plays Telegraphed over Paper Trail. It is also the owner's "samey" complaint in one pair of cards.

**Fix.** Change Telegraphed, since Paper Trail is a kept sample: "Deal 2 damage once for each card in your window." Upgraded: "Deal 3 damage once for each card in your window." Paper Trail now wins without Grit, Telegraphed wins from Grit 2, and the bridge is truly a Bruiser card. This also softens the 10-hit Crime Scene line in §13.

## Further findings

11. **The Fix Is In: unbounded Fill.** It costs 1 energy and Fills 1 per Paired card in hand. Under Master Plan or Desk Drawer, which keep a full hand of Paired cards, that is Fill 9 from one card, a boss case closed outright. Leap of Logic does the same job for 2 energy, capped at 5. **Fix:** cost 2, upgraded cost 1, and "Fill 1 for each Paired card in your hand, at most 5." Uses `Amount.max`.
12. **Snap Judgment dominates Leap of Logic.** It costs 0 against Leap's 2 and Fills 3 to 6, while Leap Fills about 4. **Fix:** cost 1. Upgraded: "Costs 0. Fill 1 for each card you played this turn. Exhaust." Drop the "+1" upgrade, which only feeds the same line. Optionally add "at most 5" for parity with Leap.
13. **Loaded Dice + Rubber Stamp: one wrong card gives 2 wilds.** With both relics, spending a single card that cannot be placed fires the Floor for 2 wilds. That beats spending two matching cards, frees a card to play, and voids the "−1 spend" drawback of Violin Case and Night Shift. **Fix:** Rubber Stamp: "If you spent 2 or more cards, the Floor gives you 2 wilds, not 1."
14. **Lamp Pin: its drawback hits one archetype.** Hunch fires on about 1 turn in 10 outside Scholar, so for 4 of 5 decks this is +2 draw for nothing, the boss-relic auto-pick for non-Scholar decks. **Fix:** "Draw 2 more cards each turn. Your spend limit is 1 lower. Hunch never happens." That is a fighter's relic that every case deck feels.
15. **Index Cards: the choice between play and spend is fake.** Spending it gives 3 symbols plus 4 Block, while playing it gives 3 Block, so you always spend it. As a 0-cost card with 3 symbols, every case deck takes it. **Fix:** cost 1. "Gain 6 Block. Spent: gain 2 Block." Upgraded: "Gain 9 Block. Spent: gain 3 Block."
16. **These upgrades are too large: each makes a 0-cost card that draws more than it costs, or removes a condition.**
    - Lucky Break+ is a 0-cost cantrip with two wilds. Upgraded: "Draw 2 cards." at cost 1.
    - Night Owl+ draws 2 for 0 energy without Exhausting. Upgraded: "Draw 1 card. Spent: next turn, gain 1 energy and draw 1 card."
    - Eyes Open+ scries 4, which fills its own "4 or more" window, so it is always free. Upgraded: "Scry 4. If your window holds 5 or more cards, gain 1 energy."
17. **Dead or near-dead items.**
    - Beat Him to It costs 1 energy, is a cantrip outside rival cases, and is a weaker Cold Feet inside them. **Fix:** cost 0, text unchanged.
    - Hair of the Dog makes every drink after the second in a fight a permanent spend loss. Elites hand out relics unchosen (rule 100), so case decks receive a curse. **Fix:** "Your Drunk does not drop at the start of your turn while it is 2 or less. Whenever you play a Drink card, gain 1 energy." Each drink past the free 2 now costs a spend on its own turn only.

## Checked and fine

- **Watched in §13, fine as written.**
  - Smoking Gun: rare, and its two symbols lock it to boot and lens cases.
  - Bathtub Gin+: Drink 2 makes it free only when drawn at most every other turn, and its 3 energy is capped by the cards in hand.
  - Master Plan with Double Dealing: two rare Habits for about +1 wild a turn, in line with Old Partner and Mind Palace.
  - Combination: its peak needs Grit plus a long turn.
  - Back Alley Rules: bounded by enemies on the board.
  - Drinks against each other: all sit on Bourbon's curve of about +2 energy-equivalents for Drink 1.
- **Loops checked and closed.**
  - The Drunk cap of 4 bounds every drink chain.
  - Switchblade deals damage, not a status, so no loop runs through `statusApplied`.
  - Con Artist triggers only on applications. Bleeding ticks apply nothing.
  - With findings 1 to 3 and 16 applied, no repeatable 0-cost card is left that both nets energy or cards and carries a payload. A pure draw loop (Pick the Lock+ under Master Plan) can still draw the deck, but every payoff left in it costs energy, so it stops.
- **Counts.**
  - Reward cards: 14 of 100 need a change (Marked Bill, Grease Palm, Inside Job, Loose Lips, Rainy Day Fund, Talk Him Down, Telegraphed, The Fix Is In, Snap Judgment, Index Cards, Lucky Break, Night Owl, Eyes Open, Beat Him to It). The other **86 are fine as written**.
  - Relics: 9 of 56 need a change (Marked Deck, Typewriter, Index Box, Gin Mill, Breath Mints, Bootlegger's Truck, Rubber Stamp, Lamp Pin, Hair of the Dog). The other 47 are fine.
- **Symbol budget after the fixes.** No fix changes any card's symbols, so §14's 149 symbols, 18 wilds and the home shares stand. The only vocabulary change is `Amount.max` (findings 4, 11 and optionally 12).
