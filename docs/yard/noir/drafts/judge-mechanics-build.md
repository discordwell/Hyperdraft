# Judge report: mechanics drafts, the engineer and wiki-editor lens

Judge for the YARD noir mechanics arena, 2026-12-02. This lens asks four questions of each draft. Can it be built as a deterministic core over a small closed vocabulary of typed operations? Can a turn-search bot play it within the 2.5 s per run per thread that `gap-search-bot-cost.md` budgets (rec 7)? Can the wiki state it in plain sentences with exact ordering (BRIEF 1.7)? Does it give the simulation clear things to measure?

**Verdict: B is the base.** Scores: A 7, B 8, C 4.

## Draft A

**Best: the search reduction is exact, and the measurements are the sharpest.** Rule 18 files every unplayed card, rule 21 resolves the filing as one batch, and filing has no side effects. A turn plan is therefore only "what to play", which is exactly the condition under which dual use costs what Spire costs (gap-search-bot-cost F4, rec 1). A names a key for each random roll (C11), and rule 61 computes lead hints from the case steps, so a hint cannot disagree with its case. Section 8 gives measurements with numeric thresholds. Its calendar (2.9: 12 shifts, 24 encounters) is the only one sourced to measured winning-run counts.

**Worst: it has the most concepts and the most hidden branches.** Section 7 has about 56 vocabulary items, against B's about 44. The rules add Pocket, Double Duty, two Hunch thresholds, 3-for-1 substitution, Breadth, locks, two end modes (rule 27), deadlines, clocks, a three-part Sloshed state, blackout, Edge and Beside. Rule 21 makes the core solve an assignment problem over substitution triples and wilds at every filing. The wiki can state the result but gives the player no plain way to predict it. Beside (rule 51) forces the full hand order into the search state.

**Defects:**
- Pocket cards print symbols they can never give. Rule 5 exempts them from filing, yet section 4 says "a Pocket card can hold a rare kind for next turn's filing" (Lockpick, Fall Guy).
- Rule 41 makes you Sloshed only "while your Drunk is 3 or 4". Under Iron Liver (blackout at 7), Drunk 5 and 6 carry no penalty.
- The random placements in rules 41 and 46 name no RNG key, which contradicts C11.
- After Stalled turns an intent into Hesitate, no rule says whether the enemy's pattern resumes or skips. Pickpocket's next move is undefined.
- The Cult Acolyte's "loses all its Grit" needs a remove-status operation, and section 7 has none.

## Draft B

**Best: the smallest closed system that keeps every hook.**
- **Vocabulary.** Section 7 lists 13 effect operations, 6 keywords, 5 amounts, 3 conditions, 4 hooks and 7 modifiers. Each amount renders as plain text.
- **One end rule.** Rule 30: the encounter ends when the case closes. Fights, elites and locks come from step order (rules 22 to 29).
- **The Scene is an actor.** Rules 34 to 38 make arrivals, fires and timers intents of the room, in the enemies' pattern format. One interpreter, renderer and wiki template cover clocks, waves and enemies. A needs separate schedule, clock and deadline types.
- **Pairs are set at draw** (rule 64), so playing a card never changes them. The search state needs only the sorted hand, the Paired flags and the rightmost card, which a mid-turn draw pairs against.
- **Drunk is one subtraction** (rule 54): no randomness and no hand wipe, and it acts directly on the play-or-spend choice.
- **Search stays cheap.** Spending has no side effects (rule 8), resolves as a batch (rule 20) and happens after every play (rule 15). T2 enumerates plays as in Spire, then scores at most C(10,2) + 10 + 1 = 56 spend sets per leaf. These are small symbol assignments, not state copies, and the method is exact.
- **The wiki text is written.** Each of the 91 rules is one sentence, and every timing rule is tagged "(order)".

**Worst: the paper playtest would fail as an executable example, and variety is narrow.** In 6.2 the cards drawn on turn 2 put Duck B, Case File and Jab B on top. Yet line B's Snoop "scry 3 shows Gumshoe, Case File, Sweet Talk". Under BRIEF section 3 every worked example runs in the build, and this one would fail. Hunch needs 4 kinds from at most 2 spent cards (rule 19), so it fires mostly in decks of multi-symbol cards. Neither problem is structural.

**Defects:**
- Rule 20 says "fills the most" and gives no tie-break.
- Rule 52 gives every Drink 1 Drunk, but the vocabulary's `drink(n)` allows more. A Drink 2 card at Drunk 3 passes rule 53's check "at 4" and reaches 5.
- Master Plan's static "every card in your hand is Paired" leaves Matchbook's trigger "whenever two cards become Paired" undefined.
- Con Artist's `statusApplied` hook has no order across targets and statuses. Rumor Mill on 4 enemies applies 8 statuses.
- B states nothing for three cases: a multi-hit attack whose target dies, a draw from two empty piles, and whether a hit's win or loss is checked first.

## Draft C

**Best: combat timing is the most complete.** Rule 58 resolves a group hit per target in arrival order. Rule 60 checks for victory after every hit and every step closure. Rule 61 resolves death consequences before the next hit. Rule 15 stops an effect on a dead target, and rule 6 covers a draw from two empty piles. These are the cases that become bugs when left unstated. Risk 3 names the right cost metrics: decision states, search cap hits and seconds per turn.

**Worst: it costs the most to search, and its rules are not plain.**
- **Filing is inside the turn.** Rule 19 makes filing a mid-turn action. Removing the card closes a gap (rule 3) and changes neighbours. Rule 23 adds off-suit filing for 2 energy, and rule 44 limits filing to the leftmost card while drunk.
- **The variety reward branches mid-turn.** Rule 39 scries and draws at once, so every third-suit play is a chance node plus an insertion decision (against rec 3).
- **The starter forces full hand order.** Borrowed Cuff's neighbour bonus puts full hand order into the state from turn 1, rec 4's worst case.
- **The rules are not plain.** Rules 7, 8 and 10 bring in a "desk" zone. Rules 96 to 105 put the timing of single relics (Coat Check, Pawn Ticket) into the core rulebook. That is precision where it changes no plan.

**Defects:**
- Rule 89 restores health "up to your starting maximum", but the economy table heals 21.
- The vocabulary is never counted. About six samples need single-use operations: Coat Check, Pawn Ticket, Carbon Copy, Two Signatures, False Bottom and Desk Drawer, and Brass Knuckles, which must remember each enemy's first hit.
- With one filing per turn and the excess lost at step close (rule 27), a case lasts at least as many turns as it has symbol steps. The draft never states this.

## Why B is the base

A and B both fit the search budget. C fits only with beam caps and sampled mid-turn draws, as its own Risk 3 concedes. B's single end rule, Scene actor, draw-time pairs and integer Drunk shape the core, and fitting them into A would replace four subsystems. A's strengths are its calendar, RNG keys, hint derivation, measurements and lints, and they move into B almost for free. B's spend limit adds at most 56 small leaf evaluations to A's exact reduction. In return it gives one number that Drunk, Grease Palm and the Ledger all act on.

## Grafts into B

1. **Calendar (from A, rules 52 to 59 and 61 to 63).** Replace B's rules 73 to 81:
   - 4 days of 3 shifts, with the opener on Day 1 morning and the boss on Day 4 night;
   - 4 actions per act;
   - 3 leads open, then 2 more each morning, capped at 4 with A's eviction rule 58;
   - lead lifespans of 2, 4 or 6 shifts, and 2 elite leads per act.

   This gives 24 encounters per run (gap-spire-run-data F5) where B gives 21. B's "turns ugly" becomes A's "sour".
2. **Hints from case data (from A, rule 61).** A lead's hint shows the two symbol kinds that appear in the most steps of its case. The data generates it, and no author writes it.
3. **RNG keys (from A, C11).** Each random roll uses a stream keyed by its event: arrivals by encounter and turn, intents by encounter, enemy and turn, offers by encounter. Tier 0 checks this.
4. **Tie-break (from A, rule 21).** B's rule 20 becomes: "The game places spent symbols to finish the most steps, then to leave the most progress on the step that ends up current."
5. **Combat edge rules (from C, rules 6, 15, 58, 59, 60 and 61).** Add them as numbered B rules, with Block in place of Guard.
6. **Authoring lints (from A, 2.4).** Every case except an owner-written one ends on 2 or more symbols or an objective. Add a lint that no Drink can take Drunk past the cap.
7. **Tier 1 metrics.** Report these per bot:
   - from A, section 8: the zero-progress-turn share per archetype bot, flagged above 25%;
   - from A, section 8: the spent rate per card, flagged above 90% or below 5%;
   - from A, section 8: the close-turn share, targeted at 20 to 50%;
   - from C, Risk 3: step calls per decision and cap hits per card;
   - from C, Risk 3: seconds per run, gated at 2.5 s per thread.

## Rejects

- **From B itself:**
  - Rule 52 becomes "Drink N adds N Drunk", and rule 53 becomes "You cannot play a Drink that would take your Drunk above 4".
  - Master Plan becomes "When you draw a card, it is Paired".
  - Rewrite 6.2 from a stated top-first draw order so that it replays.
- **From A:**
  - Sloshed's random hand placement and three-part penalty;
  - the mid-turn blackout wipe;
  - Beside;
  - Pocket as written;
  - the two end modes;
  - the "consequence" cold outcome, which needs bespoke run-state code each time.
- **From C:**
  - mid-turn filing and the margin's mid-turn scry and draw;
  - off-suit filing for 2 energy;
  - the desk zone;
  - neighbour bonuses on starters;
  - leftmost-only drunk filing;
  - linked-pair lead slots (rule 82);
  - relic rules in the rulebook.

## Forks only a prototype or simulation can settle

1. **Filing rule.** Run A's free whole-hand filing against B's limit of 2, and against a limit of 3. Measure:
   - the share of turns whose best plan plays one card or none;
   - the close-turn share;
   - how often T2 agrees with a fixed heuristic, where above 80% means the choice is dead (B's Risk 1).

   Both rules are cheap to search, so both can run in Tier 1.
2. **Hunch threshold under a spend limit.** Run 3 kinds against 4. B's 6.1 drew its conclusion from one hand. Target 10 to 25% of case progress from wilds, and no archetype above 40%.
3. **Substitution.** Run no substitution (B), 3-for-1 (A) and more printed wilds. Measure the zero-progress share per archetype.
4. **Drunk.** Measure drinks per turn and turns at Drunk 3 or more, per archetype and case type. If the numbers are flat, the penalty does not tell decks apart.
5. **Pairs.** Measure how often a "Paired:" card is played when drawn. If pairs are dead, cut them first, as B's 1.2 says.
6. **Spending at the leaf.** Tier 0 checks that scoring spend sets at the leaf picks the same plans as full enumeration, including with Grease Palm and Both cards.
7. **Greedy scry insertion.** Measure its loss against C3 on sampled turns, now that the window also sets up pairs.
