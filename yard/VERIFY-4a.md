# Part 4 verification: does the game do what its text says?

Verifier's report on commit 15ea404b (part 4's cards, relics, Act 1, bots and
wiki). I did not write any of it, and I fixed nothing. Every expectation below
was written from the rendered text (the wiki's text, dumped by
`packages/content-noir/test/verify-4a/dump-texts.ts`) and the numbered rules,
before the engine ran. The tests are in `packages/content-noir/test/verify-4a/`.

## Verdict

**NOT VERIFIED.** Three mechanical defects and four text defects.

The cards and relics hold up well. Of 75 cards and 51 relics, each tested in
two situations, every one does what its text says, with the amount, target
and timing the text gives. Every Act 1 enemy, elite and the boss matched its
wiki sentence over 400 simulated fights, including the Goon's odds and rule
47's shown numbers. Every sentence on the "Order of play" page holds except
one ordering: relics in the order you got them.

The defects are in the gaps between pieces. A trigger's condition is read
before earlier triggers run. A case that closes at the start of an encounter
locks the game. And rule 101's boss rewards never happen, because Act 1 is the
last act.

| | Count |
|---|---|
| New test files | 8, plus `fixture.ts`, `enemy-sim.ts` and `dump-texts.ts` |
| New tests | 306: 303 pass, and 3 `it.fails` record the mechanical defects |
| Cards tested from their text | 75 of 111: all 20 rares, all 40 cards with part 4 vocabulary or pieces used in new places, and 15 from the random third |
| Relics tested from their text | 51 of 56: all 8 rares, all 10 boss relics, all 28 relics with part 4 vocabulary, and 5 from the random third |
| Enemies checked over 400 fights | 15 (10 regular, Debtor, 3 elites, the Ragman with and without *cufflink*) |
| Order-of-play sentences tested | 14 of 14 |
| Pairings tested | 12, plus one note |
| Whole suite | `pnpm typecheck` clean; `pnpm test` 2135 passed, 3 expected fails |

The random third was drawn by `random.Random(20261203).sample` over the 65
items left after the rares, boss relics and vocabulary items: bathtub_gin,
bluff, calling_card, closing_in, coffee_royale, double_cross, every_angle,
flurry, follow_the_trail, haymaker, hip_flask, inside_man, knuckle_up,
paper_trail, pocket_loupe, press_card, rotgut (already in), sacramental_wine,
shot_of_rye, sleeve_card, umbrella.

## 1. Defects

### D1. A trigger's condition is read before the triggers before it run

- **Item:** Index Box with Union Card (both relics you can own together).
- **Text:** Rule 13 says start-of-turn effects happen with "relics in the order you got them". Union Card says "At the start of your turn, if 3 or more enemies are on the board, draw 1 card." Index Box says "At the start of your turn, if your hand shows all 5 symbols, the next card you play this turn has Both."
- **Expected:** If you got Union Card first, its draw happens before Index Box looks at the hand. So a hand of boot, lens, lips, key and a blank, plus a drawn book, shows all 5 symbols, and the next card has Both.
- **Actual:** The hand holds 6 cards with all 5 symbols, and no card has Both. The order you got the relics changes nothing. `fireHook` (`core/src/engine/triggers.ts`) checks every matching trigger's `when` first, and only then pushes their effects. So a condition never sees an earlier trigger's effect.
- **Repro:** `order.test.ts`, "DEFECT: start-of-turn relics run in the order you got them". Build `v4_dummies` (4 enemies) with relics `[union_card, index_box]` and the first six deck cards f_boot, f_lens, f_lips, f_key, f_none, f_book. Then `enc.turnState.nextPlayHasBoth` is false.
- **Reach:** The pair can be bought and found together today. The same pre-read hits any trigger whose condition an earlier trigger on the same hook could change.

### D2. A case closed by a start-of-encounter Fill locks the game

- **Item:** Press Card ("At the start of each encounter, Fill 1.") and Four Dollars ("... Fill 2.").
- **Text:** Rule 39 says the encounter ends the moment the last step fills.
- **Expected:** A case that the Fill closes ends at once and goes to the rewards.
- **Actual:** `enc.outcome` is "victory", but the screen stays on the encounter and `legalActions` is empty. No action is legal, so the run is stuck.
- **Repro:** `relics.test.ts`, "DEFECT: a case closed by a start-of-encounter Fill ends the encounter". Start a case whose only step is "1 of book" with Press Card.
- **Reach:** Latent for now. I scanned all 27 Act 1 cases with Press Card, Four Dollars and both, with and without each case's start-progress flags, and none closes at the start. A short street case or a later act will hit it.

### D3. Rule 101 never happens: no boss relic and no 75% heal after the Act 1 boss

- **Item:** Rule 101 and all 10 boss relics.
- **Text:** "After the Act 1 and Act 2 bosses you also heal 75% of your missing HP, rounded down, choose 1 of 3 boss relics, and choose your card from 3 rares." The wiki prints the boss relics, such as Late Hours' "You may take 1 fewer off-duty action in each act".
- **Expected:** Closing Sorkin's Vault at 35 HP heals you to 61 and offers 3 boss relics.
- **Actual:** You heal 5 and choose a rare, and then the run ends ("The run is won."). `content.acts` holds only Act 1, so `isLastAct` is true and `closeCase` skips rule 101. No run can obtain a boss relic. Their effects work when given directly (section 2), but their text is unreachable in play. Some of that text describes later acts that do not exist.
- **Repro:** `run.test.ts`, "DEFECT: closing the Act 1 boss heals 75% of missing HP and offers 1 of 3 boss relics". It also happened in my hand-played run (section 4).

### Text defects (what the screen and narration print)

- **T1. Relic narration prints the id.** When you take a relic, the narration reads "Relic: index_box." and "Relic: dime_novel." It should read the relic's name. Source: `protocol/src/narrate.ts:149`. Repro: close Big Sal's Back Office in `pnpm play --seed 3` (my run, day 4).
- **T2. A lead going cold is not named.** The narration reads "A lead goes: vanish." without saying which lead. Source: `narrate.ts:158`. Repro: seed 3, the morning of day 6 and day 10.
- **T3. The encounter-start shuffle is misnamed.** At every encounter start, the narration says "The discard pile is shuffled into a new draw pile of 14". Rule 95 says your deck is shuffled. Source: `narrate.ts:66`, which narrates every `shuffled` event the same way.
- **T4. Intents print their numbers twice, and a 0-hit attack shows as an intent.** The Peacoat shows "Two Swings 7x2 (7 x 2)". With no Debtors on the board, the Ragman shows "Foreclose 4x0 (4 x 0)", although rule 155 says "an action that does nothing shows no intent unless it is Hesitate". Repro: seed 3, the Twelve Dollars and Sorkin's Vault fights.

## 2. Cards and relics from their text (step 1)

These are in `rares.test.ts`, `cards.test.ts` and `relics.test.ts`. Each item
has its rendered text as a comment and two situations chosen so that a wrong
amount, target or timing changes a number. Examples: Combination first in a
turn and after two free cards. Crime Scene with 4 and with 6 other cards in
hand, checking the order of the returned window. Case Board at window 3 and
window 4. Bad Temper against an enemy's Exposed and against your own Grit. The
Long Con, checking that Bleeding and your own Exposed still drop. Bootlegger's
Truck at Drunk 2, 3 and 4. Thermos carrying 1, 3 and 5 energy. Smoked Glasses,
checking the screen and Incoming. Everybody Freeze and Forged Warrant, where
the Scene still acts.

All of them match their text. Two of my expectations were wrong, and I
corrected them after reading the text again. They were not engine faults:

- Combination in combat reads "Deal 4 damage twice.", not "2 times". That is plain English, and the bible's "3 times" is the number-3 case.
- Stored effects print as "Next turn: gain 5 Block", with no final period.

Two V19 edge cases also hold. A Paired Smoking Gun counts as a Paired spend
for Double Dealing, and the window card that Ahead of the Story lets you spend
is never Paired.

Not testable in a run: Late Hours' off-duty count. Its `economyValue` is 3,
and `endDay` reads it at the next act, but no next act exists (D3).

## 3. Act 1 enemies over 400 fights (step 2)

`enemies.test.ts` uses `enemy-sim.ts`, which reads only `step`'s events and
the observation, not the wiki's own simulator. For each enemy it plays 400
fights in the real cases that hold it. A third of the fights are passive, a
third play Ducks, and a third play random actions. Half are on Regular and
half on Hard. The test checks:

- the shown sequence against each "always opens", "every turn", "alternates", "repeats in order" and "then Leave: flees";
- the Goon's "never Grab twice in a row" (0 of all sequences) and "about 65%" Punch (within 5 points);
- the Ragman's swap to Count It Twice once Read the debts fills, including the same turn it fills (rule 139). With *cufflink*, Open the Ledger becomes Hesitate on turn 1 in every fight;
- every executed action's amounts against its intent text through rule 65 (Grit, Exposed, Shaken, rounding), plus statuses, Block, Grit, arrivals with "up to N", the Bruise, the flee and the meter;
- rule 47: in every fight, every hit landed exactly as the screen showed it the moment before you ended the turn;
- HP on Regular and Hard (rule 137 by role: 62, 58, 49 and 121 for the elites and the boss).

All 15 hold. The only exceptions were effects cut off when you hit 0 HP, which
rule 39's "nothing else happens" covers.

## 4. One Act 1 run by hand (step 3)

I played `pnpm play --seed 3` on Regular to the end. The 10 encounters were
Somebody's Been in Her Room, Ninth Street Shakedown, the wine cellar, Big
Sal's Back Office, The Ashworth Study (pocketing the cufflink), Smoke Over Tar
Street, Sorkin Writes Everything Down, Twelve Dollars and a Watch, the Jungle
Under the Viaduct, and Sorkin's Vault. I also visited the Fence once and
Studied once.
I won at 44/70 HP. To replay the run, use
`pnpm play --seed 3 < packages/content-noir/test/verify-4a/hand-run-seed3.txt`.

Moments where the game surprised me, given the wiki:

1. Closing the Act 1 boss won the run. There was no boss relic and no 75% heal (D3).
2. "A Wedding Band" stayed on the board, open until day 9 with its hint and reward, but no action could follow it. Its case was Sorkin's, which I had already closed through another lead (rule 122). Nothing on the board says the lead is dead. `run.test.ts` pins this behavior.
3. In The Ashworth Study, the Scene suddenly intended "The lights go out: Rewrite step 2 to 3 of lens". Neither the wiki nor the board says what a case's Scene does or when.
4. The Ragman page says he "always opens with Open the Ledger: 1 Debtor arrives". Every boss case also starts with a Debtor beside him, so with *cufflink* (Hesitate) a Debtor still stands on turn 1.
5. When the current step was a Defeat step, a spend lost everything ("Hunch: 1 wild. 5 lost. The Floor: 1 wild. 1 lost."). The Floor fired after a Hunch wild was lost, because nothing was placed. This is correct under rules 28, 29 and 33, but surprising.
6. A Deduce Fill earlier in the turn cancelled the Floor for two wrong-symbol spends. Rule 29 says "nothing at all went onto a step this turn", so this is correct, but nothing on screen warns you.
7. The relic and lead-gone narration (T1, T2) and the "discard pile" shuffle at encounter start (T3).
8. "Two Swings 7x2 (7 x 2)" and "Foreclose 4x0 (4 x 0)" (T4).
9. A lead showed "Open until day 12", but day 12 is the boss, so it is really open until day 11.

Screens where I lacked information I needed to plan:

- **The board.** A lead shows its hint symbol and story text only. You cannot see the case's steps, enemies, Scene, Heat turn or rival until you follow it, and the wiki has no case pages.
- **A rival's result.** The Sorkin case reads "Set *ragman_warned*", and *letter_burned* and *cufflink* appear the same way. Nothing in the game or the wiki says what a flag changes. The wiki only describes the Ragman's *cufflink* swap.
- **Study.** The screen lists "upgrade Haymaker #15" with no upgraded text. You need the wiki open to choose.
- **After playing a Both card.** The screen does not list the symbols that will be spent at the end of the turn. "Your next card has Both" vanishes, and nothing replaces it.

## 5. The "Order of play" page (step 4)

`order.test.ts` has one state per sentence, each built so that the stated
order and a plausible wrong one give different numbers:

| Rule | Sentence tested | Result |
|---|---|---|
| 13 | Block removed (but turn 1 keeps encounter-start Block); Bleeding before the draw; draw before start-of-turn relics; **relics in the order got**; stored effects after relics | Holds, **except relic order (D1)** |
| 21 | Hunch before placing (its wild places); Floor after placing; Pocket kept; your Exposed drops before the enemy turn (Exposed 1 does not boost a Bite, Exposed 2 does) | Holds |
| 40 | Victory after a hit (Flurry's later hits never land); after a mid-effect fill (Sacramental Wine's Drink 2 never happens) | Holds |
| 51 | Heat Grit before acting; left to right (a Grab boosts the Bite to its right, not to its left); Scene after enemies; Stalling 1 then 2 | Holds |
| 52 | Block lasts through your turn and is removed when the enemy acts; an enemy that bleeds out does not act | Holds |
| 53 | Survive step gains; an enemy's Shaken lasts through its own act, then drops | Holds |
| 65 | Grit before Exposed ((6+2)×1.5 = 12, not 11); one rounding (Rough Up 9, Exposed target, Shaken you: 10, not 9); Block last | Holds |
| 68 | Sucker Punch's Exposed before its hits; Bar Brawl with Lead Pipe (each kill's Grit lands before the next target) | Holds |
| 69 | A kill fills its Defeat step before the rest of the effect (Throw Him Out's Fill lands on the next step). "First checks whether you are at 0 HP" cannot be told apart: no hit brings you to 0 and defeats an enemy at once | Holds; one clause untestable |
| 95 | Start-of-encounter effects before the first intents (Blank Check's Grit shows in Bite 4); Drunk cleared before Gin Mill | Holds |
| 96 | Heal 5, then the caseClosed hook (Shoeshine Kit 3, Pawn Ticket 10), then the case's gold, then the card | Holds |
| 115 | Cold leads first: a sour-on-cold elite past its day sours before the new lead could push it out | Holds |
| 138 | A step's on-fill Rewrite happens before the key moves on, so it lands on the rewritten step | Holds |
| 140 | A watcher made to flee by the step's on-fill never reacts to that fill | Holds |

The page also leaves out the part 4 additions that part 4 section 0 lists as
pending part 1 edits. Rule 13 never says where next-turn effects go. Rule 21
never mentions `turnEnd` triggers, Hunch triggers, Spent: text or the cards
that V31 keeps. The engine follows part 4's order for each of these, but a
reader of the page cannot find it.

## 6. Pairings (step 5)

`pairings.test.ts` tests the twelve pairings of part 4 section 11 that carry
its game-changing cards or its stated numbers:

| # | Pairing | Claim | Engine |
|---|---|---|---|
| 1 | Flurry + Low Blow | 2 Grit, 2 Exposed: 7 + 7 + 7 | 21. Holds |
| 2 | Combination + Needle Beer | free drinks add hits, and Grit pays on each | 3 × (4+2), energy back. Holds |
| 3 | Back Alley Rules + Bar Brawl | the rat row dies, and each kill is 1 energy and 1 card | 3 rats: +3 energy, +3 cards. Holds |
| 4 | Telegraphed + Knuckle Up | window 4 and 2 Grit is 24 | 24. Holds |
| 5 | Case Board + Ahead of the Story | 3 spends, one of them the window card | Holds |
| 6 | The Long Con + Twist the Knife | from the 2nd play on, every Twist is Fill 1 | Holds |
| 7 | Master Plan + The Fix Is In | all drawn cards Paired and kept, up to 10 | 10 Paired. Holds |
| 8 | Double Dealing + Master Plan | two Paired spends: symbols plus Fill 2 | 4 placed. Holds |
| 9 | Sleeve Card + Double Cross | Pocket on the left, so a drawn Double Cross is Paired and hits twice | 14. Holds |
| 10 | Train of Thought + Loose Thread | Hunch; next turn +2 cards from Spent:, +1 energy and +1 card | 8 cards, 4 energy. Holds |
| 11 | Mind Palace + Index Cards | spent alone, it is a Hunch | 3 + 1 placed. Holds |
| 12 | Everybody Freeze + Double Shift | "all 5 cards and 4 spends go to the case" | **Fails as written.** No enemy acts, but after playing the two cards a 5-card hand has 3 left, so the case gets 3 spends, not 4 |

Note: part 4 says Every Angle + Get Under His Skin makes "Every Angle a 12".
Every Angle is an Attack, and the target is Exposed, so the engine deals 18
(rule 65). The engine is right, and the bible's arithmetic leaves Exposed out.

## 7. Files

- `packages/content-noir/test/verify-4a/fixture.ts`: small test cases, real cards, and spend-limit checks that compare the screen's number with what the engine accepts.
- `rares.test.ts`, `cards.test.ts`, `relics.test.ts`: step 1.
- `enemy-sim.ts`, `enemies.test.ts`: step 2.
- `order.test.ts`: step 4.
- `pairings.test.ts`: step 5.
- `run.test.ts`: D3, the Fence-only run relics, and the dead lead.
- `hand-run-seed3.txt`: the commands of the hand-played run.
- `dump-texts.ts`: prints every card's and relic's rendered text (`node test/verify-4a/dump-texts.ts`, run from `packages/content-noir`).
