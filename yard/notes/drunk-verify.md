# Drunk verify: an independent check of the bill (2026-12-03)

This is an independent check of the drinking rebuild on branch `yard-drunk`, which replaces
Drunk's spend penalty with the bill. The checker did not write the rebuild. Builder notes:
`drunk-build.notes.md`. Design notes: `drunk-design.notes.md`. This run changed nothing under
`yard/packages`. The throwaway scripts are in `yard/verify-drunk/` and are not committed.

Each finding carries a label:

- **measured**: run here.
- **inferred**: read from code or text.
- **guess**: neither.

## Verdict

The engine does what the rules and the cards say. 52 of 53 hand-built checks pass. Over 2,800
ends of turn, the bill the screen forecasts always equals the bill the next turn reads. The bot's
public sample shows no knowledge of the next turn's rolls. All 9 changed rules and texts match on
the bible, the wiki, the manual and the text screen. These problems remain:

- One screen line is false when Rosa's Tab or Iron Liver is held.
- One forecast line is false when an enemy pours every turn. No content does that yet.
- Two rule sentences do not match the engine.
- Four drinking pieces almost never fire for the bot: Black Coffee, Hair of the Dog, Gin Mill
  in Act 1, and Bootlegger's Truck. Two upside relics fail to make the bot drink more.
- By Fork 3's own bar, Reeling costs too little.
- Old penalty text remains in the UI spec, the client, BRIEF §5.1 and two code comments.

## Findings

### Defects and text mismatches

1. **The narration says a Blurred card cannot be spent or played when a relic allows it.**
   - Label: measured.
   - `protocol/src/narrate.ts:149` always prints "X comes up Blurred: no play or spend this
     turn."
   - The line is false under Rosa's Tab, which lets a Blurred card be spent, and under Iron
     Liver, which lets it be played for 1 more energy. It is also false with `blurSpendable` on.
   - Evidence: `verify-drunk/narr2.ts` holds Rosa's Tab and Iron Liver and prints the same line.
     The same state's legal actions include spending the Blurred card, and the hand shows it
     playable at cost + 1.
   - The rest of the screen is right. The hand shows `[Blurred]` and the real cost, and the
     `[cannot play]` reason is absent under Iron Liver.
2. **The forecast's "then" ignores an enemy that adds Drunk every turn.**
   - Label: measured, with a test enemy.
   - Setup: Drunk 2 against an enemy whose intent pours 1 Drunk every turn.
   - The screen says "Next turn: bill 1 ...; then no bill". The turn after really reads Drunk 3,
     a bill of 1, and the screen keeps repeating "then no bill".
   - Rule 172 says "the bill of the turn after it if you drink no more", with no caveat for
     enemies. The code's own doc says "no enemy adds Drunk" (`observe.ts` `BillView.then`).
   - The bug is latent. No Act 1 enemy or Scene adds Drunk: `addDrunk` appears only in Breath
     Mints. See item 23.
3. **Rule 129 says Blur is keyed "by encounter, turn and card". The engine keys it by the card's
   place in rule 13's draw.**
   - Label: inferred.
   - The code is `rngKeys.blur(enc, turn, place)`. DESIGN §5.6 says "place".
   - Effect: a scry that reorders the window changes which card a landing roll marks. The rolls
     are hidden, so nothing can exploit this. Only the text is wrong.
4. **Rule 171's "so playing a card never rolls anything" is too broad.**
   - Label: inferred.
   - A play that draws from an empty pile shuffles (rule 19, a keyed roll). The rule means Blur
     and Reeling.
5. **The narration never says that Hair of the Dog ended Reeling.**
   - Label: measured. Nit.
   - It prints "Hair of the Dog triggers." and "You draw X.". The screen after drops the Reeling
     line, and the Attack cards' text changes from "Miss." back to their damage.

### Fire gate (300 T2 runs of Act 1, dev[0..300), `--workers 4`)

6. **Black Coffee is never taken.**
   - Label: measured.
   - T2: offered 136 times, picked 0%, 0 plays (`pnpm sim:runs`). Fallible 10: offered 130,
     taken 0.
   - Forced with `--prefer black_coffee`: 111 runs owned it and played it 305 times, so its text
     fires when it is held. The bot never values it.
   - Probable cause: T2 seldom carries a bill (2.7% of turns), so "your Drunk becomes 0" is worth
     little to it. Label: inferred.
7. **Hair of the Dog never fired.**
   - Label: measured.
   - Natural runs: held in 36 encounters across 6 runs, 0 cures. Fallible 10: held in 23
     encounters, 0 cures.
   - Forced from run start on 100 runs (800 encounters): 9 cures.
   - Its text works (item 1 checks), but it fires about once per 11 runs even when held all run.
     The builder's census found the same.
8. **Gin Mill cannot fire in an Act 1 run.**
   - Label: measured, and inferred from rule 101.
   - It is a boss relic chosen after the Act 1 boss, and today's runs end there. It was taken in
     26 of 300 runs and held in 0 encounters.
   - Forced from run start on 100 runs:
     - It fired in all 700 later encounters.
     - 1,599 turns started at Drunk 3 or more.
     - Drinks per encounter fell from 1.73 to 1.11.
     - HP as the boss starts fell from 68.8 to 66.6.
     - Wins fell from 99 to 98.
   - So its bill bites, but only Act 2 will show it.
9. **Bootlegger's Truck and Rosa's Tab do not make the bot drink more.**
   - Label: measured, with the cause inferred.
   - Natural runs: Truck 2 fires in 56 held encounters, Rosa's Tab 14 Blurred spends in 115.
   - Forced on the same 100 seeds as a base run:

     | Run | Turns at Drunk 3+ | Relic text fired |
     |---|---|---|
     | Base | 87 | n/a |
     | Truck held | 75 | 15 fires |
     | Rosa's Tab held | 74 | 26 Blurred spends |

   - Within a turn, the search does use the Truck: misses rose from 10 to 15.
   - Cause: T2's leaf charges `drunkOver * (bill(D) + 0.5 * bill(D-1))` the same whatever relics
     are held (`sim/src/eval.ts`). So the bot cannot see the upside the ruling asks for ("their
     finder wants more booze"). This is AI-dead at level 3 for the two upside relics.
10. **The other redesigned relics fire, but rarely.**
    - Label: measured.

    | Relic | Natural, 300 runs | Forced, 100 runs |
    |---|---|---|
    | Iron Liver | 2 Blurred plays | 18 Blurred plays |
    | Breath Mints | 134 triggers, 21 that dropped Drunk | 1,851 triggers, 183 drops |

    - Breath Mints' trigger fires on every dry turn, mostly at Drunk 0.
    - Unchanged drinking relics: Hip Flask 32 free drinks, Swizzle Stick 138 triggers, Bar Tab
      115 triggers.
11. **Drinking cards for T2.**
    - Label: measured.

    | Card | Plays | Runs played | Offered | Picked |
    |---|---|---|---|---|
    | Shot of Rye | 3,010 | 300 | n/a | n/a |
    | Bourbon | 172 | 28 | 106 | 31% |
    | Needle Beer | 303 | 59 | 124 | 60% |
    | Coffee Royale | 104 | 24 | 120 | 20% |
    | Applejack | 164 | 32 | 121 | 31% |
    | Rotgut | 239 | 78 | 133 | 76% |
    | Bathtub Gin | 58 | 26 | 37 | 76% |
    | Absinthe | 80 | 21 | 43 | 58% |
    | Sacramental Wine | 1 | 1 | 65 | 3% |
    | Dutch Courage | 15 | 9 of 45 owning | 60 | 80% |
    | Mean Drunk | 8 | 4 | 53 | 11% |

    - Mean Drunk gained 16 Grit in all.
    - The weak spots are Sacramental Wine and Mean Drunk, which the bot rarely picks, and Dutch
      Courage, which is picked but played on 31% of draws.
12. **The bill's own counters, T2 over 9,287 turns.**
    - Label: measured.

    | Count | Value |
    |---|---|
    | Turns started at Drunk 3 | 219 |
    | Turns started at Drunk 4 | 35 |
    | Runs with any billed turn | 92 of 300 |
    | Blurred cards | 283 of 46,951 rule-13 draws |
    | Reeling turns | 72 |
    | Attacks missed | 35 |
    | Encounters won with Drunk above 2 before the winning action | 33 of 2,388 |

    - Blur rate: 215 of 1,128 draws at Drunk 3 (19%), 68 of 181 at Drunk 4 (38%).
    - Reeling rate: 54 of 219 turns at Drunk 3 (25%), 18 of 35 at Drunk 4 (51%).

### What it did to the game

Pairs are the same dev seeds on both sides, compared with the code `pnpm sim:ab` uses
(`sim/src/ab.ts` `summarise`). Differences are B − A with 95% intervals. Branch against merge
base means `ac9b608a`, each side with its own bot. So the comparison covers the rules and T2's
refit `drunkOver` term together, not the rules alone.

13. **Win rate.** Label: measured. T2 here is the base search bot; F10 is that bot with the
    fallible dial at epsilon 10.

    | Pair | A wins | B wins | B − A |
    |---|---|---|---|
    | T2, branch vs base | 289 | 294 | +1.7 points [0.2, 3.1] |
    | F10, branch vs base | 269 | 267 | −0.7 points [−3.1, 1.8] |
    | T2, Bourbon omitted vs preferred | 294 | 295 | +0.3 points [−0.3, 1.0] |
    | T2, `blurSpendable` off vs on | 294 | 294 | 0.0 |
    | F10, `blurSpendable` off vs on | 267 | 269 | +0.7 points [−0.6, 2.0] |

    - In the T2 branch pair, the base lost 5 seeds that the branch won (5 against 0).
    - The `blurSpendable` T2 pair had no discordant seeds at all.
14. **HP as the boss starts, and final HP.** Label: measured.

    | Pair | HP as the boss starts, B − A | Final HP, B − A |
    |---|---|---|
    | T2, branch vs base | −0.05 [−0.21, 0.11] | +1.06 [0.06, 2.05] |
    | F10, branch vs base | −1.30 [−2.24, −0.37] | −0.82 [−2.38, 0.73] |
    | T2, Bourbon omitted vs preferred | +0.10 [−0.00, 0.19] | +0.19 [−0.26, 0.65] |
    | T2, `blurSpendable` off vs on | 0.00 | 0.00 |
    | F10, `blurSpendable` off vs on | +0.05 [−0.37, 0.47] | +0.47 [−0.38, 1.32] |

15. **Drinks per encounter, turns at Drunk 3 or more, and burst wins.** Label: measured.
    "Burst wins" counts encounters won with Drunk above 2.

    | Pair | Drinks per encounter, A to B | Turns at Drunk 3+, A to B | Burst wins, A to B |
    |---|---|---|---|
    | T2, branch vs base | 1.740 to 1.726 (−0.015 [−0.038, 0.007]) | 511 (5.5%) to 254 (2.7%) | 30 to 33 |
    | F10, branch vs base | 2.153 to 2.183 (+0.047 [−0.002, 0.096]) | 694 (6.4%) to 463 (4.3%) | 65 to 119 |
    | T2, Bourbon omitted vs preferred | 1.680 to 1.803 (+0.12 [0.08, 0.16]) | 241 to 255 | n/a |
    | T2, `blurSpendable` off vs on | no change | 254 to 251 | n/a |
    | F10, `blurSpendable` off vs on | no change | 463 to 472 | n/a |

    - With Bourbon preferred, only 91 of 300 runs own it, so the effect is diluted.
    - Fork 3's auto-pick bar is +5 points, which T2's 98% cannot show. Bourbon is far below it.
16. **What limits each number.** Label: inferred from the data above.
    - **Win rate.** T2 wins 96 to 98%, so only about 10 losses in 300 carry information. It
      moves only through discordant seeds and cannot see a change under about 1.5 points.
      Fallible 10 wins 89%, which leaves more room, but its interval is about ±2.5 points.
    - **HP as the boss starts.** For T2 it is a ceiling: a mean of 68.8 of 70. Case heals top
      most runs up, so it cannot move. The builder fitted `drunkOver` on this number. For
      fallible 10 the mean is 57, which leaves room, and it does see a cost of 1.3 HP.
    - **Final HP.** It counts 0 for a loss, so win changes dominate it.
    - **Drinks per encounter.** This is the bot's policy, not the rules, and each side uses its
      own leaf term.
    - **Which numbers see the change.** Turns started at Drunk 3 or more (halved for T2, down a
      third for fallible 10) and burst wins (65 to 119 for fallible 10).
    - **`blurSpendable`.** No headline number can see it. T2 bills only 2.7% of its turns.
17. **By Fork 3's own threshold, Reeling costs too little.**
    - Label: measured.
    - Fork 3 says: "a fighter bot losing under 6 damage (one Jab) a Reeling turn flags Reeling as
      too small".
    - Damage lost to misses, measured on a copy of each missed play with no Reeling:

      | Bot | Damage lost | Reeling turns | Per Reeling turn | Per miss |
      |---|---|---|---|---|
      | T2 | 183 | 72 | 2.5 | 5.2 |
      | Fallible 10 | 398 | 152 | 2.6 | 4.9 |

    - On 37 of T2's 72 Reeling turns, it played no Attack card at all.
    - This goes to the maintainer as Fork 3 says. The 1000/5000 alternative is the listed lever.
18. **Bot cost.**
    - Label: measured.
    - On the same 100 seeds, run alternately at load 26 to 38:

      | Side | Step calls per decision | Seconds per run per thread |
      |---|---|---|
      | Merge base | 1,537 | 1.94 to 2.04 |
      | Branch | 1,704 (+11%) | 2.14 to 2.17 (+5 to 12%) |

    - Microseconds per step call are unchanged, so the cost is extra search nodes.
    - The branch is still under the 2.5 s gate.

### Leftovers that still describe the old penalty

19. **`docs/yard/noir/ui/SPEC.md`**, the live UI spec:
    - Lines 525 and 588: a Drink cracks a spend slot, "DRINK: 1 FEWER SPEND".
    - Line 578: "DRUNK 2 → 3 · SPENDS 2 → 1".
    - Line 1271: the teach line "Drunk past 2 costs a spend for each point." (rules 82, 84).
    - Line 1349: K4 `drunkFree` "before spends are lost (2, or 3 with Iron Liver)".
20. **`docs/yard/noir/ui/design-claude.md`** lines 89 to 90, 346, 354, 388, 401, 556, 920, 968 to
    971 and 999 (R2 `drunkPenalty`), and **`design-codex.md:421`**. These are drafts, but SPEC
    was built from them.
21. **The client** (`yard/packages/client`, owned by other runs).
    - `encounter/SpendClip.tsx:181` "DRINK: {cracked} FEWER SPEND(S)". It can no longer trigger.
    - `SpendClip.tsx:222`, the `drunkStays` line, which is always null.
    - The client reads no `bill`, `blurred` or `reeling`. It shows no Blurred mark, no Reeling
      notice and no next bill, during the enemy turn or the end-turn forecast (ruling item 5).
    - A Blurred card shows only as unplayable, with its "why" text on a click.
    - The hand's "Miss." text does reach it through the card text.
    - Label: inferred, by grep.
22. **`docs/yard/BRIEF.md:361` and `:365`** (§5.1 decision): "it cannot be played that turn, and it can
    still be spent" and "spend the Blurred cards". This contradicts the ruling and the engine's
    default. The design notes already passed it to the maintainer.
23. **Small code text.**
    - `yard/DESIGN.md:874` (U3's test list): "Grease Palm and Drunk on the spend limit".
    - `content-noir/test/verify/cellar.test.ts:103`: "Spend limit 2 at Drunk 1 (rule 84)."
    - Rule 143 and part 4 §12 name "the Bootlegger's Bottle" as an enemy that adds Drunk. No
      built content has one: the story's Bootlegger sits outside Act 1. Today nothing reaches
      rule 143.

Historical records are left as they are: run notes, playtest manuals and reports, drafts,
critic notes and transcripts.

## 1. Text against behaviour

`verify-drunk/behaviour.ts` runs the real noir rules through `step`, with stated rolls where a
case needs one fall. It passes 52 of 53 checks. Everything below is **measured** unless marked.

- **Gin Mill over 200 seeds.**
  - Turn 1 reads Drunk 4: Drunk after the drop is 3 on all 200 seeds, with 4 energy.
  - Turn 1: Blur 0.407 (n=1,000) and Reeling 0.525. Turn 2: Blur 0.206 and Reeling 0.280.
    Turn 3: no bill.
  - The turn-1 forecast reads "Next turn: bill 1, each drawn card 20% Blurred, 25% Reeling; then
    no bill".
  - Bathtub Gin (Drink 2) cannot be played at Drunk 3. Bourbon can.
  - Dutch Courage on turn 1 gives 3 Grit.
- **An enemy pouring 1 Drunk.**
  - At Drunk 2 the screen says bill 1, and the next turn reads 3. The "then" fails (item 2).
  - Smoked Glasses with that enemy adds "hidden intents may add Drunk".
- **Kept and late cards.** Each check below used landing rolls on every draw place.
  - Sleeve Holdout's kept card is clear while its drawn neighbours are Blurred.
  - Absinthe's 3 mid-turn draws are clear.
  - Junk (Bruise) is never Blurred.
  - Union Card's start-of-turn draw is clear.
- **Misses.**
  - While Reeling, the hand reads "Miss." for Flurry and Jab, and "Miss. Gain 1 energy. Drink."
    for Needle Beer.
  - A missed Flurry with the Truck: each enemy takes exactly 10, the Truck fires once, and its 2
    drawn cards are clear.
  - The narration reads "Flurry misses: you are Reeling.".
  - After the miss, Jab's text reads "Deal 6 damage." again and Jab lands.
  - A missed Brass Tacks on a 5-HP target: the target lives and no card is drawn.
  - Needle Beer with Hair of the Dog while Reeling: it misses, gives +1 energy and Drunk +1,
    and Hair does not fire (rule 173).
  - Bourbon first with Hair and the Truck: Hair cures and draws, Jab changes from "Miss." to
    "Deal 6 damage.", Jab lands for 6, and the Truck does not fire.
  - Mean Drunk: Needle Beer deals 5 with no Grit, then 1 Grit.
  - A Skill does not end Reeling.
- **Ending on the drinking turn.**
  - Two Bathtub Gins reach Drunk 4, and the screen says "Next turn: bill 2, each drawn card 40%
    Blurred, 50% Reeling; then bill 1" (rule 172's own example).
  - A Jab then closes the case, and nothing is billed.
  - A Survive step that fills in the coming enemy turn shows no bill.
- **Black Coffee.**
  - Drunk becomes 0, and this turn's Blur and Reeling stay.
  - Its draw is clear, the next bill vanishes, and the card is Exhausted.
- **Breath Mints.**
  - At Drunk 4 on a dry turn, the forecast shows bill 1 and then nothing, and the next turn
    reads 3.
  - After a drink, the forecast shows bill 2.
- **Iron Liver.**
  - A Blurred Bourbon costs 1 and a Blurred Jab costs 2. Both are playable and neither is
    spendable.
  - Bourbon's net energy is +1.
- **Rosa's Tab.**
  - A Blurred card is still unplayable.
  - Two Blurred spends are legal, and they log `symbols: ["wild","wild"]` and place 2.
- **Other drinking pieces.**
  - Hip Flask: the first drink is free, so Drunk is 1 and no bill shows.
  - Rotgut after Bourbon gives 2 energy and takes Drunk to 3.
  - Bar Tab's card is clear on a bill turn, and Swizzle Stick gives Exposed 1.
- **`blurSpendable` on.** Blurred cards spend with their own symbols (lens, lips) and are still
  unplayable.
- **Text screens.**
  - `renderObservation` (the `pnpm play` screen) shows the Reeling line above the hand,
    `[Blurred]`, "cannot play: it is Blurred this turn (rule 167)", the next-bill line, and
    "Spend limit 2" at Drunk 3 and 4.
  - `pnpm play --seed 1` and `pnpm play:session` (new, then act) run with the new fields.
- **The forecast against what happened** (`verify-drunk/forecast.ts`).
  - Over 200 run seeds of random drink-heavy encounters with drinking relics, the shown next
    bill equalled the bill read in 2,800 of 2,800 ends of turn.
  - "Then" was right in all 764 checks after a dry turn with no pouring enemy.
  - On rule 13's own draw, Blur was 0.193 at bill 1 and 0.404 at bill 2. Reeling was 0.237 and
    0.486.
- **Wiki and texts.**
  - These pages quote the bible word for word, and their relic and card texts match the engine's:
    the Drink mechanics page (rules 80 to 83, 84 retired, 165 to 172 and 174), the manual, and
    the pages for Hair, the Truck, Rosa's Tab, Iron Liver, Breath Mints, Gin Mill and Black
    Coffee.
  - `pnpm wiki:check` is all ok: 55 of 55 examples, 160 of 174 rules covered, card text against
    effects 187 of 187.
  - The builder's bill tests pass: 3 files, 29 tests.
- **Content against the merge base.**
  - The same 111 cards and 56 relics, with the same ids, names, rarities, types and symbols.
  - Only Black Coffee and the five redesigned relics changed data.
  - Drinks are Drink 1 or 2.
  - Tuning matches the ruling: free line 2, cap 4, Blur 2000, Reeling 2500, `blurSpendable`
    false.

## 2. Hidden information

`verify-drunk/hidden.ts` takes the real state at the end of a turn at Drunk 3 or 4 on run seed
k. It plays the real next turn and the bot's sample next turn, `publicModel(...).sample(k)`, and
compares Blur by draw place, Blur by card, and Reeling. Label: measured.

| Run | Seeds | Drunk | Blur agreement by place | Chance | Reeling agreement | Chance | phi (Blur, Reeling) |
|---|---|---|---|---|---|---|---|
| 1 | 2,000 | 3 | 0.682 | 0.680 | 0.626 | 0.624 | 0.005, 0.005 |
| 1 | 2,000 | 4 | 0.517 | 0.519 | 0.470 | 0.500 (2.7 SE) | −0.005, −0.06 |
| 2 (other seeds) | 4,000 | 3 | 0.677 | 0.678 | 0.622 | 0.625 | −0.005, −0.009 |
| 2 (other seeds) | 4,000 | 4 | 0.522 | 0.521 | 0.504 | 0.500 | 0.002, 0.008 |

- Run 1's Reeling dip at Drunk 4 did not repeat on run 2's other seeds.
- Agreement by card was at chance on both runs: 0.68 at Drunk 3 and 0.52 at Drunk 4.
- Twins test: the same public state on another run seed gave an identical sampled next turn
  6,000 of 6,000 times at each Drunk. So the sample cannot depend on the real rolls.
- The sample's own Blur and Reeling rates match the odds (0.197 and 0.251 at bill 1, 0.401 and
  0.506 at bill 2), so the bot's expectations are calibrated.
- One subtlety: one public state always gives the same `sample(0)`. A one-sample search sees one
  fixed draw of the next turn's rolls.

## 3. Fire gate

See findings 6 to 12. Natural runs are 300 T2 runs of Act 1 on dev[0..300) with 4 workers. The
driver's rows matched `pnpm sim:runs --bot t2 --runs 300` on all 300 seeds: result, HP as the
boss starts, final HP, encounters and turns. Forced runs are 100 runs each on dev[0..100), with
the relic added at run start, so the cold open's start-of-encounter effects are missed. Label:
measured.

Never fired, or nearly never:

- **Black Coffee.** Never taken.
- **Hair of the Dog.** Never cures in natural runs.
- **Gin Mill.** Never held in an encounter in Act 1.
- **Bootlegger's Truck.** 2 fires in 300 runs.
- **Iron Liver.** 2 Blurred plays.
- **Sacramental Wine.** 1 play.

Every redesigned relic's text did something when the relic was held from run start.

## 4. What it did to the game

See findings 13 to 18.

**Method.** The `pnpm sim:ab` statistics ran on per-seed rows from the driver, because sim:ab
cannot pair two code trees and does not count drinks. The old side is `git archive ac9b608a` of
core, mechanics, content-noir, protocol and sim in the scratchpad, with the packages' `@yard`
symlink folders copied. No other checkout was touched. A real `pnpm sim:ab --workers 4` run of
Bourbon omitted against preferred checks the method; see the cross-check line in the progress log.

## 5. Leftovers

See findings 19 to 23. Clean: the bible's parts 1 and 4, the wiki data and pages, the manual,
the glossary, the newcomer brief and the protocol text.

## Reproducing

The scripts are in `yard/verify-drunk/` and are not committed. Run them from `yard/`:

| Script | What it checks |
|---|---|
| `behaviour.ts` | Item 1, the hand-built checks |
| `forecast.ts [N]` | The forecast against what happened |
| `hidden.ts [N]` | Item 2; set `OFF=` to change the seed base |
| `narr.ts`, `narr2.ts` | The narration of Blur, Reeling and Hair |
| `blurspend.ts` | The `blurSpendable` switch |
| `counts.ts <root> <old root>` | Content against the merge base |

The simulation scripts:

- `driver.ts --root <yard> --out F --runs N [--add-relic id] [sim flags]` runs the simulations.
  Its worker is `worker.ts`.
- `chain.sh` and `chain2.sh` are the sequences that were run.
- `firegate.ts F` prints the fire-gate table for one run file.
- `pair.ts A B` prints the paired comparison.

## Progress

- 2026-12-03: read worker.md, the README, the bible's rules (13, 78, 80-83, 129, 143, 165-174),
  §8, Fork 3, §11.8, part 4 (§7 drinks, §8.2, §10 V34c/d and V35-37, §13, §16), and both run
  notes.
- Built the old side, which is the merge base `ac9b608a`, and the instrumented driver, which
  matched `sim:runs` on dev[0..4).
- Wrote and ran `behaviour.ts` (52 of 53 checks pass), `hidden.ts` (2,000 and 4,000 seeds) and
  `forecast.ts` (200 encounters).
- Ran chain 1, 8 configurations of 300 dev runs: T2 and fallible 10 on both sides,
  `blurSpendable`, and Bourbon preferred and omitted.
- Ran chain 2: forced relics (100 runs each), Black Coffee preferred, and the official
  `sim:runs`, whose rows match the driver's 300 of 300.
- Timed the two sides alternately on 100 seeds.
- Checked leftovers by grep.
- Cross-check: `pnpm sim:ab --a "--bot t2 --omit bourbon" --b "--bot t2 --prefer bourbon" --runs 300
  --workers 4` printed the driver's pairing exactly: 294 against 295 wins, +0.3 [−0.3, 1.0], final HP
  +0.19 [−0.26, 0.65], HP as the boss starts +0.10 [−0.00, 0.19], and SPRT "continue".
