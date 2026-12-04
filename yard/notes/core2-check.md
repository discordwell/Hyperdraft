# core2-check: the build of encounter v2, checked without trusting the builders

**The goal.** The owner saw the running game and asked for no timer, more or harder enemies around the fifth turn with nothing counting down, a way through by fighting that pays nothing extra, fights that last a few turns, scenes that make sense, steps in order or together, and combat read by eye (BRIEF 5.4). Steps A1 to A5 and batch B1 built encounter v2 into the rules engine on `yard-core2`. This check tests that build against the owner's words, the rulings and the model, by traced runs in the text game, deliberate breaks of the code, and degenerate play. It started at d54ab279. Labels: **measured** (read off a run or a file named here), **inferred** (reasoned from one), **guess**.

## The verdict

- **The engine does what the owner's sentences ask.** No turn costs anything by its number, the last wave comes on turn 4 or 5 with a one-turn tell, killing everyone passes an ordinary case for exactly the reward of cracking it, an elite's or boss's people keep coming, bystanders are untargetable by construction, the talk is said before turn 1, and each case's beats say in order or together. Each is traced below and held by a test (measured).
- **Of 40 deliberate breaks, 37 failed a test and 3 passed every test** (measured): the coin tossed a turn early, a Defeat way by cast name filled by any defeat, and the room checked before victory. Two more were caught only from afar: a wave brought in after the intents failed only a lint band, and "again" bringing the first wave failed only rule 182's own worked example. This check adds a test for the three survivors and the lint-band one, and each new test fails its break (measured).
- **One defect, fixed:** Big Sal, brought in by a cleared room and put down before anyone talked terms, said "That's enough talk." when the talk later opened his beat. Rule 175 now says a beat's line is not said by an enemy neither on the board nor waiting, the engine does that, and a test holds it.
- **Ruling 8's gate reads as exceeded and cannot decide anything** (measured): turns that end with exactly one enemy standing are 81% of the expert's ordinary turns, but a scripted player that never holds anyone back is at 44% with the same deck as one that always does (44%). The share measures the content's one-at-a-time staging and the deck's strength, not the habit. The scripted holder had lethal on the last enemy at 3% of its turn ends. The maintainer has to choose a measure before the gate can decide the fallback.
- **Rolls and secrets hold** (measured): rule 129's probe over 300 dev seeds moved 0 rolls of 216,416 compared, and the hidden-information twins found 0 differences. The fire census found 0 problems and three new stalemates: in a case with no enemies, a spend limit under 2 never reaches the Floor, and nothing else ends the fight since Stalling went. They are held open by failing tests.
- **Design questions for the maintainer and the content batches** (section 6): *Talk terms* can be filled with Sal dead; Hard plus a soured lead can bring two waves on turn 2; per-kill relics grow without end against an elite's returning wave; the Ashworth lights, the car barn and two rival meters still run on the turn.

## Gates

At d54ab279 (measured, before any change): `pnpm typecheck` clean; `pnpm test` 159 files, 2,854 passed and 3 expected to fail (94 s at load 36); `pnpm lint` 20 passed; `pnpm wiki:check` all ok (184 rules, 166 covered, 56 examples, manual 11,963 words); `pnpm client:build` ok.

At 29afc660, the fix and the tests (measured): `pnpm typecheck` clean; `pnpm test` 159 files, 2,860 passed and 6 expected to fail, the six new tests passing and the three new stalemates expected to fail (129 s); `pnpm lint` 20 passed; `pnpm wiki:check` all ok (184 rules, 166 covered, 56 examples, manual 11,978 words); `pnpm client:build` ok.

## 1. The owner's sentences, each with its rule, its test and a traced run

Traces are the text game under scripted policies (`trace.ts` in the session scratchpad's `check/`; the command is given so it can be rerun). All measured.

| The owner (BRIEF 5.4) | Rule | The test that proves it | One traced run |
|---|---|---|---|
| "I don't want a timer." | 36, 50, 153, 159 retired; 51 and 53 have no Heat; the observation has no `heatTurn` or `stalling` | `sim/test/waves.test.ts` "an observation's JSON holds no wave's turn"; `act1-proof-cases` "nothing counts turns" (Tar Street) | Her Room, seed 1, ending every turn with nothing played (`trace.ts somebodys_been_in_her_room 1 idle`): HP 70, 65, 60, 55, 50 over five turns, every point a Ragpicker's Hook 5; nothing else costs anything on any turn. |
| "Maybe around turn 5, more or harder enemies show up" (and "a hard 5-turn clock" is not it) | 176 to 179 | `sim/test/waves.test.ts` "the last wave, its coin at 0, comes in on turn 4" and "at 1, on turn 5"; "both falls of the coin show the same screen until the intents of the turn before the first" | Her Room, coin forced each way (`--coin 1:0` and `--coin 1:1`): heads, the tell "then 1 Ragpicker and 1 Mugger come in at the end of the enemy turn" shows on turn 3 and they are in on turn 4; tails, nothing on turn 3, the tell on turn 4, in on turn 5. No number counts toward it. |
| "If you beat them you don't get anything extra but you can pass just by fighting." | 180, 181, 182 | `sim/test/waves.test.ts` "an attack-only bot passes" each of the 19 ordinary cases with enemies; "passes Her Room with the heal, gold and card reward cracking it gives"; Big Sal "brings his collectors back without closing" | Her Room with ten upgraded Jabs (`kill --deck jabs --up`): each kill clears the room and brings only the next wave; "Case passed by fighting on turn 3", heal 5, +15 gold. Cracked with the starter (`crack`): "Case closed on turn 4", +15 gold. |
| "the characters will need to change their positions relative to what they're doing" | encounter v2 2.6 (no number; staging) | `act1-proof-cases` "Augie goes to the rack for the bottle and up to the door for the keys, and Bridget follows"; `protocol/test/truth/stage.test.ts` "a beat that opens moves him to its first step" | The text game prints no spot; the cellar test reads `stage.augie` (0.15 lips, 0.28 lens, the door at {0.53, 0.34}) and Bridget (0.07, the stair foot, the stairs) beat by beat. |
| "If someone's mentioned in the background, like the maid or the landlady, they should have slight animation, ... not interactable" | 184 | `stage.test.ts` "over random play from each case's first turn, every legal action's target is an enemy on the board" (all 27 cases); `act1-proof-cases` targets equal the uids on the board | The wine cellar, seed 3 (`crack`): "Not in the fight: Bridget (rule 184)" on all 44 screens; every legal target was a rat. No rule reads `people` or `waits` (grep of core and mechanics: only `stage.ts` and `observe.ts`). |
| "it might make sense to simply start the confrontation afterwards" | 175, 95 | `act1-proof-cases` "the landlady's talk is the opening line, said from the doorway, and the confrontation starts on turn 1"; `stage.test.ts` rule 175 | Her Room, seed 1: "The landlady: 'Two of them went up an hour ago. Said they were cousins.'" before "Turn 1."; gone from the screen on turn 2. |
| "often this might mean changing the background" | 183 with a beat's `place` (staging) | `act1-proof-cases` Big Sal "the camera turns round", the Ledger Cage "the camera round to the cage" | Big Sal, seed 1 (`killspend`): "Next: The ledger + Defeat Big Sal. The picture changes." |
| "whether the actions need to be done concurrently or they can be done in parallel" | 183, 27, 31, 33 | `protocol/test/truth/beats.test.ts`; `mechanics/test/place.test.ts` (brute-force oracle over beats); `act1-proof-cases` "Who sent you and the floorboard are open together" | Her Room, seed 1: "Together, in any order: [now] 1. Who sent you ... [now] 2. The loose floorboard", then *Down the stairs* alone; the wine cellar, one step a beat. |
| "you kind of have to spend a few turns engaged" | none (the model sizes it) | none; measured below | Expert, 300 dev seeds: ordinary fights a median of 3 turns, 4% closed in one turn (section 5). |
| "too many words ... I want the combat to be visual" | 155 (ruling 1) and the intent parts | `protocol/test/truth/properties.test.ts`: every part of every shown intent lands as its number says | The screen is redrawn later; the engine gives glyph data (`IntentView.parts`, `StepView.goals`). |

**What still counts turns, or names Heat or Stalling** (measured by grep and by reading the built client bundle).
- Engine and observation: no Heat, Stalling, fuse or turn track. `EncounterView.turn` stays, for relics, the log and the bots, as the model says.
- The text game prints "Somebody's Been in Her Room, turn 3" over each screen, "Turn 3." in the narration and "(next turn)" beside a told waiting figure. They count up, not down; the screen the owner sees is the client.
- The client bundle (`client:build`, `dist/assets/index-*.js`): "Heat" and "Stalling" appear only inside the bundled bible text "(Retired with Heat.)" and "(Retired with Stalling.)"; "Turn n." only in the bundled narrator (the log). No "HEAT", no `data-turn`. The client's view type still has `turn`, and `store.ts` reads it to stage a turn change, so audit 5.6 test 2 ("the client's view type omits `turn`, so drawing it does not compile") is not built yet.
- Content that still runs on the turn, all in mechanically converted cases or relics: the Ashworth lights (the Scene's opener rewrites *Search the study* on enemy turn 2), Dips on the Trolley's car barn (turn 3), the Butler's meter (one box an action, 4 to fill) and Sorkin's runner (3), and Ward Boss's Card ("turn 3"). The audit called each defensible; each is still a turn count the player races.

## 2. Rules 175 to 184 and the rewordings: traced, then broken

Each rule's sentence was read against a traced run, then the code was broken on purpose in a scratch copy of the worktree (`check/mutate.py` with `check/mutants.json`). The rule's own tests ran first; if they passed, the whole suite ran with 4 workers. A break that passed every test "survived". All measured.

**Traced against the sentence.**
- 175: the landlady's line shows before turn 1 and is gone after the first action (Her Room, seed 1). Changed by this check: a beat's line is not said by an enemy neither on the board nor waiting (section 3).
- 176, 177: the second picker, due on turn 2, is told on turn 1, arrives after the Scene in enemy turn 1, shows Hook 5 on turn 2 with the first picker and hooks in enemy turn 2 (Her Room, seed 1, idle). The call brings the first wave still to come: Sal while he waits behind his desk (the proof-case test; B1 play 7), and his collectors once a cleared room has brought Sal first ("Talk terms is filled. More are called in. Goon 4 arrives. Mugger 5 arrives.", `killspend` seed 1).
- 178: forced coins above; Hard moves [4, 5] to [3, 4] (tell on turn 2 or 3); a soured lead the same with *Down the stairs* asking 4 (rule 148); Hard and soured to [2, 3], the coin tossed as turn 1's intents show.
- 179: the tell names who, how many, and (`scene.tell.at`) where from: the window at {0.9, 0.3} for the second picker.
- 180: Her Room with Jabs: "Ragpicker 1 is defeated. The room is cleared: more come in. Ragpicker 2 arrives", during your turn, with its intent at once (rule 54); only the next wave comes.
- 181: passed on turn 3, the same 15 gold as cracking, the case's own close.
- 182: Big Sal, attack-only, 9 turns: Sal in on the cleared room, then his collectors on every clear ("they come back"), never closed; 60 elite and boss fights with Jabs and 400 HP, 30 turns each, none closed (`gate.ts 10 fightonly --deck jabs --hp 400 --case` the six).
- 183: Her Room's first beat open together; the cellar one step a beat.
- 184: Bridget and the landlady "Not in the fight"; Sal "Waiting to come in" and not a target.
- Reworded 27, 31, 33, 35, 37, 39, 40, 51, 53, 54, 69, 95, 134, 138, 148, 154, 155: read in the code (`waves.ts`, `encounter.ts settle`, `enemy-turn.ts`, `difficulty.ts`, `place.ts`, `steps.ts`, `forecast.ts`) and in the traces above; each says what the code does. Rule 49's examples are intents the game shows. Rule 141 has no code to break.

**Broken on purpose.** "Rule's tests" are the files named in `mutants.json`; "elsewhere" means only the whole suite caught it.

| Break | Rule | Caught by |
|---|---|---|
| no opening line | 175 | `stage.test.ts` rule 175 |
| the line never clears | 175 | `stage.test.ts` rule 175 |
| no wave on its turn | 176 | `verify/waves.test.ts` rule 55 |
| the call brings nothing | 176, 138 | `verify/waves.test.ts` rule 138 |
| a wave one turn late | 177 | `verify/waves.test.ts` rule 55 |
| a wave brought in after the intents are shown (stands its first turn doing nothing) | 177, 53 | **elsewhere only**: lint 8's band for the Water Tower. New direct test added |
| the coin always heads | 178 | `act1-proof-cases` the drain's backup |
| the coin tossed a turn early | 178 | **survived**. New test added |
| no tell | 179 | `act1-proof-cases` the drain's backup |
| the tell's count off by one | 179 | `act1-proof-cases` the drain's backup |
| the tell at the right edge always | 179 | `stage.test.ts` rule 184 |
| a cleared room brings the last wave first | 180 | `verify/waves.test.ts` |
| a cleared room brings every wave at once | 180 | `verify/waves.test.ts` |
| a cleared room waits for the enemy turn (decision 8's fallback) | 180 | `verify/waves.test.ts` |
| no passing | 181 | `verify/waves.test.ts` rule 180 |
| passing pays 5 gold more | 181 | `sim/test/waves.test.ts` the same reward as cracking |
| passing with a wave still to come | 181 | `verify/waves.test.ts` |
| an elite is passed | 182 | `sim/test/waves.test.ts` Big Sal |
| "again" brings the first wave, not the last | 182 | **elsewhere only**: the wiki's `elite-last-wave-again` example. Left as is: it is rule 182's own example |
| a beat's steps one at a time | 183 | `beats.test.ts` rule 35 |
| the next beat opens when one step fills | 183 | `beats.test.ts` |
| bystanders never change by beat | 184 | `stage.test.ts` |
| a waiting figure still drawn after it came in | 184 | `stage.test.ts` |
| a waiting figure always lit | 184 | `stage.test.ts` |
| ties go to the rightmost step | 27 | `place.test.ts` |
| a locked beat's steps take progress | 31 | `case-track.test.ts` rules 33, 35 |
| leftovers lost after a fill | 33 | `case-track.test.ts` rules 27, 33 |
| a Defeat way by cast fills on any defeat | 35 | **survived**. New test added |
| a Defeat fills only after its beat opened | 35 | `case-track.test.ts` |
| a two-way step needs both ways | 37 | `case-track.test.ts` rule 37 |
| the last step's on-fill skipped | 39 | `case-track.test.ts` rule 39 |
| the room checked before victory | 40, 69 | **survived**. New test added |
| the wave comes in before the Scene acts | 51 | `act1-proof-cases` the drain's backup |
| an arrival in your turn shows no intent | 54 | `verify/waves.test.ts` rule 138 |
| Hard moves no wave | 134 | `difficulty.test.ts` rule 134 |
| a shifted wave may fall on turn 1 | 134, 148 | `difficulty.test.ts` rule 134 |
| souring moves no wave | 148 | `difficulty.test.ts` rule 148 |
| Incoming ignores Block | 154 | `protocol/test/truth/properties.test.ts` |
| an intent doing nothing keeps its numbers | 155 | `content-noir/test/forecast.test.ts` rule 155 |
| no intent is ever shown as doing nothing | 155 | `content-noir/test/forecast.test.ts` rule 155 |
| (after the fix) the dead speaker's line restored | 175 | the new Big Sal test |

**The five weak spots, and the tests this check adds** (each fails its break, measured with `mutants2.json` and `mutants3.json`):
1. *The coin tossed a turn early.* The screen never shows a wave's turn, so no test noticed, but a bot's public sample of the state would carry the result a turn before its tell. `sim/test/waves.test.ts`: "a bot's public sample is the same whichever way the coin will fall, until the coin is tossed as the intents of the turn before the first show".
2. *A Defeat way by cast name filled by any defeat.* Only the Anchor's *Defeat Haller* uses one today, and B2 removes it; the type keeps it. `mechanics/test/case-track.test.ts`: "a Defeat step that names one enemy by its cast fills when that one is defeated, not another of its kind".
3. *The room checked before victory.* A kill that fills the last step would bring a wave in first, or call a cracked case passed. `content-noir/test/verify/waves.test.ts`: "rules 40 and 69 (order): victory is checked before whether the room is cleared", with and without a wave still to come.
4. *A wave brought in after the intents.* `verify/waves.test.ts`: "rule 177: comes in at the end of the enemy turn before, shows its intent with the others, and acts in that turn's enemy turn".
5. *The dead speaker* (section 3): `act1-proof-cases`: "Sal put down before the talk: the talk opens his beat with no line from him, and his Defeat step fills at once".

## 3. Degenerate play, as an expert trying to break it

Scripted lines in the text game and two batch scripts in `check/`: `gate.ts` (every ordinary case with enemies, seeds 1,001 to 1,030, policies `killall`, `keepone` and `fightonly`) and `trace.ts`. All measured unless marked.

- **Farming a case by lingering.** Nothing outlives the encounter: no card, relic or Habit gives gold, max HP, cards or upgrades on a kill or a turn (grep of `content-noir/src`: per-kill triggers are Lead Pipe +1 Grit, Prize Belt +1 spend this turn, Back Alley energy and a draw; rule 97 clears them). Inside an elite or boss fight the returning last wave is an endless supply of kills: Big Sal with Lead Pipe and Prize Belt, killing the returning collectors with Jabs at 400 HP, reached Grit 17 and a spend limit of 4 by turn 12 (`trace.ts big_sals_back_office 2 kill --deck jabs --up --relics lead_pipe,prize_belt --hp 400`). The standing constraint (no growth "by the turn") does not name growth by the kill. Design question 3.
- **Killing in an order that skips the last wave.** None found. A cleared room brings only the first wave still to come, so no order skips one; a wave on its turn comes whatever stands. Holding one enemy up keeps a wave from coming early, not on its turn: the scripted holder with the upgraded starter met the last wave in 286 of 570 fights, the killer in 330 (`gate.ts 30 keepone|killall --deck up`). The only way past the last wave is to close before turn 4 or 5, which is cracking. A capped wave (rule 55) that comes in while its cap stands brings nobody and is used up (the coal cellar's 3 rats up to 4, the Gray Homburg's 2 up to 4): the room still holds its cap, so nothing is skipped.
- **Holding one weak enemy alive (ruling 8's gate).** The gate's measure is "turns ending with exactly one enemy standing".
  - The expert: 81% of 2,943 ordinary turn ends, 78% elite, 94% boss (300 dev seeds).
  - Scripted, seeds 1,001 to 1,030, every ordinary case with enemies: a player who attacks the weakest with everything and never holds back, 24% with the starter and 44% upgraded; a player who never attacks the last one standing, 22% and 44%. The holder had lethal on the last enemy in hand at 3% of its turn ends (upgraded), 0% with the starter.
  - So the share is set by the content (cold opens and chains stage one enemy at a time) and the deck, not by holding (inferred from the equal shares). By ruling 8 as written, 81% is over a quarter and the fallback would be taken; the A2 builder reported it and did not act. A measure that can decide it: turn ends where the player had lethal on the last enemy and left it standing.
- **Passing an elite's case by fighting.** Impossible in the data (measured): 60 attack-only fights over the three elites and three bosses, 30 turns each, none closed; the elites' last waves have no flag-gated slot, so "again" always brings someone. One guard is unbacked: an elite with no waves would leave an empty room and `ifCleared` would say "passed"; lint 14 keeps every case with enemies from having no last wave.
- **A step filled with nobody to fill it on.**
  - *Defect, fixed:* Big Sal brought in by a cleared room and put down on turn 2; on turn 4 two Ducks filled *Talk terms* and Sal said "That's enough talk." from the floor; *Defeat Big Sal* then filled at once (`trace.ts big_sals_back_office 1 killspend --deck jabsducks --up --spend-from 4`, seeds 1 and 2). Rule 175 and the engine now keep a defeated enemy's line unsaid.
  - *Design, open:* the talk itself is still with nobody once Sal is dead, and its call then brings his collectors early. Design question 1.
  - In the mechanical cases, steps that name someone not in the picture (the desk sergeant, June, the housekeeper, the brakeman, the drifter) are lint 20's `STILL_NEEDED`. *Talk Stanley out* (Cable Street) names a boy who is no enemy on the board (no Pickpocket there has his cast), and as a plain 2 of lips it fills with every Pickpocket dead (inferred from the data).
- **A bystander affected by anything.** Nothing can touch one: a person is content staging, not state; no rule reads `people` or a wave's `waits`; a legal target is an `EnemyUid` and the stage test holds it over all 27 cases. A waiting figure is not in `enc.enemies` until its wave comes, so no count, Incoming or "all enemies" effect sees it.
- **Placement that loses symbols.** Symbols are lost only where rule 28 says (no open step takes them): Her Room's starter line lost a boot on turn 1 (the floorboard takes lens or book). The placement breaks (ties, locked beats, leftovers, beats one at a time) all failed the brute-force oracle or the case-track tests. One loss the screen should say plainly: a beat with a Defeat step beside a symbol step loses every spend once the symbol step fills and until the enemy falls (rule 33); the expert ran into it on 25% of elite turns and 44% of boss turns ("no-symbol step", section 5).

## 4. Rolls and secrets

- **Rule 129's probe over 300 dev seeds** (`YARD_PROBE_SEEDS=300`, measured): passes at d54ab279 (710 s). Rerun with its counts printed (`--silent=false`, on the fix, which moves no roll): 300 seeds forked at a play (300), a target (300), a card reward (244) and a board action (300); compared 108,527 shuffle, 7,084 pick, 19,910 pool-draw, 2,636 index (the coins among them) and 78,259 below rolls; **0 moved**, 0 unmapped, 0 drift. The wave enemies are named by wave, time come and slot (`w<i>s<slot>`, `w<i>r<k>s<slot>`), so a kill that brings a wave early moves none of their rolls.
- **The hidden-information twins** (`YARD_TWIN_SEEDS=30 YARD_TWIN_ENCOUNTERS=300`, measured): pass at d54ab279 (217 s). With counts: 30 greedy runs, 31,802 seed twins and 19,863 unseen-order twins; 300 encounters, 26,251 seed, 4,028 unseen-order and 18 hidden-pick twins; **0 differences**.
- **What the player cannot know is absent from the observation** (read in the code, measured by the tests): no wave's turn (`sim/test/waves.test.ts` "an observation's JSON holds no wave's turn"); the coin's result only through its tell; a wave's cast names only when fixed. The one gap was the coin's toss time against a bot's sample, closed by the new test (section 2).

## 5. The suite, the wiki, the client, the fire census, and the expert's first look

**The fire census** (`pnpm sim:coverage --workers 4`, 3,000 encounters and 300 runs for each of random and greedy, 500 T2 runs, Tier 0 deep on every step; 434 s; measured): **0 problems**; 500 of 500 T2 runs won; every case started, every lead offered, every flag set, no counter at zero. Never fired in a whole run: 7 cards, 16 relics, 3 Habits and the Chorister's two actions (Act 2 to 3 content and rare buys, as before). **5 stalemates** (random decks that can neither close the case nor lose), listed apart as the census does: Sorkin's Vault 7,000,651 and Cable Street 7,000,858, both already open in `stalemate.test.ts`, and **three new**: A Truck Off Pier Nine (7,000,974 under the random and the greedy policy) and Smoke Over Tar Street (7,001,235). Retraced: Night Shift and Rainy Day Fund in play leave a spend limit of 0 or 1, so the Floor, which needs two cards spent, never comes; the deck's Block covers the room's 4 (or 6) every turn; nothing else ends a case with no enemies since Stalling went (1,500 to 2,000 turns before the cap). Added to `stalemate.test.ts` as open (`it.fails`). Design question 5.

**The expert's Act 1, a first look** (T2, the expert preset, 300 dev seeds, `pnpm sim:fights --skill expert --runs 300 --seeds dev --workers 4`, 327 s at load 30 to 45; table in `notes/core2-check.fights.txt`; measured). Today's simulated players have not been taught waves, passing or beats, so these are the rules as an untaught expert meets them, not the act's numbers.

- Runs: 300 of 300 won; 8 fights a run; act damage 33.4 [31.9, 34.9] (B1's 200 seeds: 33.5).
- HP lost per fight, as shares of fights in the buckets 0 / 1 / 2-3 / 4-6 / 7-10 / 11-15 / 16-20 / 21+, and turns as shares of 1 / 2 / 3 / 4 / 5 / 6 / 7 / 8 / 9 / 10+:

| Case | Fights | HP lost (%) | Turns (%) | One-turn | Cracked / passed |
|---|---|---|---|---|---|
| All ordinary | 1,612 | 69/8/10/11/1/0/0/0 | 4/29/43/16/6/2/0/0/0/0 | 4% | 1,557 / 55 |
| the Jungle | 300 | 72/2/9/5/5/3/1/2 | 3/20/12/26/26/12/1/0/0/0 | 3% | 267 / 33 |
| Ninth Street | 231 | 88/1/6/4/0/0/0/0 | 2/28/57/13/0/0/0/0/0/0 | 2% | 231 / 0 |
| the wine cellar | 200 | 55/18/20/6/1/0/0/0 | 6/38/38/16/4/0/0/0/0/0 | 6% | 192 / 8 |
| the Water Tower | 191 | 87/2/8/2/0/0/0/1 | 12/39/41/7/0/0/0/0/0/0 | 12% | 187 / 4 |
| Tar Street | 139 | 53/17/3/27/0/0/0/0 | 1/29/58/12/0/0/0/0/0/0 | 1% | 139 / 0 |
| Night Court | 106 | 54/0/5/42/0/0/0/0 | 0/20/78/2/0/0/0/0/0/0 | 0% | 106 / 0 |
| Fulton Street | 99 | 64/0/23/13/0/0/0/0 | 0/0/26/67/7/0/0/0/0/0 | 0% | 99 / 0 |
| Her Room | 95 | 29/38/8/24/0/0/0/0 | 0/0/94/6/0/0/0/0/0/0 | 0% | 95 / 0 |
| the Anchor | 87 | 68/11/11/9/0/0/0/0 | 0/57/41/1/0/0/0/0/0/0 | 0% | 87 / 0 |
| Sorkin Writes | 73 | 85/3/8/3/1/0/0/0 | 11/42/37/7/3/0/0/0/0/0 | 11% | 72 / 1 |
| the Ashworth Study | 43 | 81/5/9/5/0/0/0/0 | 7/53/35/2/2/0/0/0/0/0 | 7% | 38 / 5 |
| the Gray Homburg | 34 | 68/18/15/0/0/0/0/0 | 18/50/26/6/0/0/0/0/0/0 | 18% | 30 / 4 |
| All elite | 488 | 7/3/13/24/23/15/8/8 | 0/0/1/12/24/9/7/4/9/33 | 0% | 488 / 0 |
| Twelve Dollars | 299 | 2/2/6/23/25/19/10/13 | 0/0/2/19/38/14/9/6/8/4 | 0% | 299 / 0 |
| Big Sal | 189 | 14/5/24/25/20/8/3/1 | 0/0/0/1/2/2/3/1/12/80 | 0% | 189 / 0 |
| All boss | 300 | 2/2/3/14/20/24/19/16 | 0/0/0/0/2/14/30/23/16/15 | 0% | 300 / 0 |
| the Ledger Cage | 227 | 1/2/3/14/20/22/19/19 | 0/0/0/0/3/17/33/23/14/11 | 0% | 227 / 0 |
| Sorkin's Vault | 73 | 4/1/5/14/21/29/18/8 | 0/0/0/0/0/7/21/23/22/27 | 0% | 73 / 0 |

  The eight street cases, A Clean Pair of Hands, Cable Street and the Roofs had 0 to 3 fights each.
- Damage by source, HP a fight: ordinary 1.1 spread thin (Yard Bull's Club 0.2, Pickpocket's Jostle 0.2, the rest 0.1 or less; the fire 1.6 in Tar Street, Ragpicker's Hook 1.8 in Her Room); elite: the Peacoat's Two Swings 5.4 (8.7 in Twelve Dollars), Jostle 1.6, Goon's Punch 1.0, Shakedown 0.5; boss: the Ragman's Hooked Pole 7.9 and Count It Twice 4.4.
- Against the rulings: ordinary fights take a median of 3 turns with one-turn closes at 4% (the rulings' 5%), but cost little (69% clean, nothing at 11 or more): the two tiers' numbers are the retuning's. The Water Tower (12%) and the Gray Homburg (18%) still close in one turn often.
- **Where today's players play the new rules badly** (inferred from the table): Big Sal takes 10 or more turns in 80% of fights because T2 fills *Talk terms* on turn 9.6 on average; ordinary cases are passed 3% of the time and mostly in the Jungle, where *Not a bull* clears the room; the last wave came in 502 ordinary fights, 460 of them pulled early by a cleared room and 42 on their own turn; spends are lost to a Defeat-only open beat on 25% of elite and 44% of boss turns ("no-symbol step"); one enemy is left standing at 81% of ordinary turn ends (section 3 says why this is not the habit it seems).

## 6. For the next runs

**What the screen's builders must know that `core2-observation.md` does not say.**
1. `EncounterView.turn` is still in the view, and `client/src/shared/app/store.ts` reads it to stage a turn change. Audit 5.6 test 2 asks that the client's view type omit it, so that drawing a turn number does not compile. Keep the staging on events (`turnStarted`) and drop the field from the client's type.
2. A beat can open with no line though its content has one (rule 175 as this check left it): `beatOpened.line` and `stage.line` are null when the speaker is an enemy no longer in the fight. Draw from the event, never from the case data.
3. Two waves can be told for one turn. Hard moves every wave 1 earlier and a soured lead 1 more, never before turn 2, so Her Room on Hard and soured brings its second picker and its last wave together on turn 2 (traced). `scene.tell` then names one wave (`wave: 0`, its `at`) while `arrivals` count both ("2 Ragpickers and 1 Mugger come in"). Lint 14's "one wave a turn" holds only for the written turns.
4. `fightThrough.standing` counts everyone on the board, the Scene's arrivals included. In the wine cellar the drain refills the room every enemy turn, so the fist's number can grow, and passing needs every rat down inside one of your turns.
5. A waiting figure's `due` is true only while its wave's tell shows. A wave with no turn (Big Sal) is never `due`, so his rim never lights; the cue that he is coming is the talk step's `call` part in `onFillParts`.
6. The line said as a beat opens during your end of turn stays on screen through the enemy turn and the start of your next, until your next action (rule 175). The bubble must survive the enemy turn's animation.
7. `ifCleared` reads the case's waves, not the engine's state machine: for an elite with no waves it would say "passed" while the engine leaves the room empty. No Act 1 case has one (lint 14).

**What the 22 unwritten cases need** (beyond each case's own staging: plate, spots, poses, people, ways in, waits, opening).
- Lint 20's and the other lints' `STILL_NEEDED` list in `content-noir/test/lints.test.ts`: Night Court (the desk sergeant as the opening voice, June behind the rail), the Jungle (a first wave that acts on turn 1; the bulls at 16, 31 with *fire_unanswered*), the Anchor (*Defeat Haller* goes; his friends at 14), the Ashworth Study (the housekeeper as the opening voice), the Water Tower (the brakeman as the opening voice; a first wave that acts on turn 1), Two Drunks (a first wave that acts on turn 1), the Professor (Hold Forth gains Grit), the Ragman's first pattern (Grit), and the drifter of the Paddy Wagon.
- A last wave of each case's own: 15 cases still have A2's `placeholderLastWave` (their first wave again), and the bosses' returning Debtor walks back in after *Read the debts* sent every Debtor away.
- A reason for in order or together in each case's data (audit 1.1 row 14: of the 22, only Fulton Street states one).
- No step that can be filled on someone the player has killed or who is not there: *Talk Stanley out* (no Pickpocket on the board is Stanley; it fills with every Pickpocket dead), and the question Big Sal's *Talk terms* raises (design question 1).
- The turn-keyed residue: the Ashworth lights (enemy turn 2) and the car barn (turn 3) as something seen happening, or kept as defensible; the Butler's and the runner's meters.
- Cable Street (0 of 300 expert runs), the Roofs (0) and the eight street cases (1 to 3 fights each in 300 runs) are almost never played (rulings item 18): measure them by `--case` or seeded starts, or two of them are rewritten for nobody.

**What the simulated players must learn, in order of how much it bends the numbers.**
1. **Fill a step whose on-fill calls a wave.** T2 fills Big Sal's *Talk terms* on turn 9.6 on average, so the office takes a median of 11 turns (80% of fights run 10 or more), against 5 for a player who talks (B1 play 7). The greedy `SearchBot` the tests use died there near turn 95 (B1). Every elite number below is bent by it.
2. **Count passing as a win and see the waves past the horizon.** T2 passes 3% of ordinary fights and pulls the last wave in early by clearing the room (460 of its 502 last waves came on a cleared room, 42 on their turn). The leaf never samples the coin before its tell (public odds, encounter v2 section 8) and values a fight-through line only by its kills and HP.
3. **Ruling 8's measure.** Before the bots run decides the gate: book turn ends where the player had lethal on the last enemy and left it standing, not every turn with one standing (section 3).
4. **Price a case by all its waves.** `policy.ts` `caseHp` and `loops.ts` read only the first wave, so the run policy undervalues cases with a hard last wave; rerun `sim:fit` after.
5. **Defeat steps in a later wave.** `eval.ts` `caseTurnsLeft` reads *Defeat the Peacoat* as done before he arrives (A1 note), and counts a Defeat step beside a symbol step as turns on top of the symbol turns (A3 note).
6. **Hold symbols while a beat's symbol step is done and its Defeat step is not.** Spends are lost on 25% of elite turns and 44% of boss turns ("no-symbol step"); a bot that knows can play those cards as attacks instead.
7. **Optional steps first.** T2 fills an open optional step before a step that brings enemies onto an occupied board (A2 note).

## Defects and design questions

**Fixed, with a test.**
1. A defeated enemy said a beat's line (rule 175). Big Sal, put down before anyone talked terms, said "That's enough talk." when the talk opened his beat (traced, seeds 1 and 2). `core/src/engine/staging.ts` `lineSaid`; rule 175 reworded; change log 11.15; test in `act1-proof-cases.test.ts`.

**Test gaps closed** (each break passed every test before, or failed only a lint band; no behaviour changed): the coin's toss time against a bot's sample (rule 178), a Defeat way by cast name (rule 35), victory before the room (rules 40, 69), a wave's intents on its first turn (rule 177).

**Open, with a failing test marked `it.fails`:** the three new stalemates in cases with no enemies (design question 5), beside the three the A1 step left open.

**Design questions for the maintainer.**
1. *Talk terms* with Sal dead. A cleared room brings Sal before the talk; a player can kill him, then talk terms with nobody, and the talk's call brings his collectors early. The audit's fix for *Talk Stanley out* (a two-way step, "or put him down", which lint 15 allows in an elite) fits here too: "Talk terms, or put Sal down".
2. Ruling 8's gate needs a measure (section 3). As written it is exceeded at 81% and would take the fallback; the measure cannot tell holding from the content.
3. Per-kill relics against an endless wave. Lead Pipe and Prize Belt grow without end inside an elite or boss fight from the returning last wave (Grit 17 by turn 12, traced). Nothing outlives the fight. Either the standing constraint names growth by the kill too, or this is the elite fight's chosen risk.
4. Hard plus a soured lead can bring two waves on one turn, and an ordinary case's last wave on turn 2 or 3. Rules 134 and 148 allow it; lint 14 forbids it only in the written turns. Either the shift keeps one wave a turn, or the tell grows to say two.
5. Nothing ends a case with no enemies for a deck whose spend limit is under 2 and whose Block covers the room. The Floor needs two cards spent, Night Shift and Rainy Day Fund each lower the limit by 1, and there is no room to clear (three stalemates in the fire census, section 5; open in `stalemate.test.ts`). A person can still let the room kill them; a bot cannot. Encounter v2 2.1 says the Floor ends every fight; it does not under a spend limit of 0 or 1. Either the Floor counts a turn that spends as many as the limit allows, or the case lints forbid it.
6. The text game's "Together, in any order:" header stands above a multi-step beat only, so a single-step beat after it reads as part of the group (Her Room's *Down the stairs*). The `[now]` marks say which are open. A "Then:" line between beats would read plainly (protocol `text.ts`).

## Commits

- 29afc660 fix: a defeated enemy says no beat line (rule 175, change log 11.15); the tests for the coin's toss time, a Defeat way by cast, victory before the room and a wave's intent on its first turn; three new stalemates held open; what the screen must know, in `core2-client-asks.md`. Green on all five gates before the commit (above).
- (this commit) docs: this report, the expert's table (`core2-check.fights.txt`) and the gate tables (`core2-check.gate.txt`).

The scratch tools (`trace.ts`, `gate.ts`, `cases.ts`, `stale.ts`, `mutate.py`, `mutants*.json` and their results) are in the session scratchpad's `check/`, not in the repo.
