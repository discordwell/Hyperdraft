# core2-a2 notes

Task: step A2 of audit.md 5.1, waves, the tell, the cleared room and the way through by fighting (rules 176 to 182; rules 39, 40, 51, 53, 54, 69, 134, 138 and 148 reworded). Started 2026-12-04 on `yard-core2` at 0c387219.

## Progress
- [x] read rulings, encounter-v2 2-6, audit 0/2/5.1/5.6/6, BRIEF 1.4 and 5.4, A1 notes
- [x] data: WaveDef, CaseDef.waves, WaveState, the coin's key, hard.waveEarlier, tuning.waveOffset, the call op
- [x] engine: waves on their turn, called, cleared; the tell; passing; an elite's last wave again; Hard and souring
- [x] content: the 27 cases' waves, mechanically
- [x] tests (audit 5.6 items 4, 5, 6 and the coin's hiding), lint 14
- [x] bible text, wiki regenerated
- [ ] measure

## The data (decided before building)

- `WaveDef = { enemies: NonEmpty<EnemySlot>, turn: number | [N, N+1] | null, upTo?: number }` on `CaseDef.waves`, in the case's order; the last is the last wave. `waits` and `via` are A4's (staging).
- `EncounterState.waves: WaveState[]`, one per `CaseDef.waves` entry: `due` (the turn it comes in on its own after Hard, souring and the tuning; the coin's two turns until it is tossed; null for only a call or a cleared room) and `came` (how many times it has come in; rule 182 brings an elite's or boss's last wave again).
- The coin (rule 178): `rngKeys.coin(enc, wave)`, one `rollIndex` of 2 (0: turn N, 1: N+1), tossed in `showIntents(N-1)`. Before then the state holds the pair, so no sample or bot can read the result; after it a heads shows the tell and a tails shows none, which is the deduction the model allows.
- Wave enemies' origins (rule 129): `w<i>s<slot>` on its first coming, `w<i>r<k>s<slot>` on its k-th coming again; cast rolls by `arrivalCast(enc, origin)`.
- The way a case closed is derived, not stored: a victory with every step filled is cracked, one with a step unfilled was passed (rule 181 checks the room only after rule 39's victory check).

## What was built (measured green: typecheck, 154 files / 2751 tests, lint, wiki:check, client:build; `pnpm sim` fails only on the known open seed 1,000,775)

- Engine: `core/src/engine/waves.ts` (initWaves, tossCoins in showIntents, toldWaves, wavesOnTheirTurn after the Scene in rule 51, callWave for the `call` op, checkCleared in `settle` after caseTrack.settle, wayOf). `run/difficulty.ts` shiftedTurn + effectiveCase move every wave by `tuning.waveOffset - hard.waveEarlier - soured`, never before turn 2. SCHEMA 3 -> 4. `EncounterResult.way`, `encounterEnded.way`, `waveIn` event.
- The tell is read from the forecast's copy of the enemy turn (TurnForecast.comes), so rule 55's caps are counted as they will be; the observation carries `scene.tell: { arrivals: [{enemy, name, count}], text } | null`. Cast names are left out of the tell (no told wave has one; a fromClosed cast would be rolled on the copy's public seed).
- Placement of the room check: core `settle` (every hit, Bleeding loss, flee) after the victory check and before V25's enemyDefeated triggers.
- `caseSlots(def)` (query.ts) is every slot of every wave; `enemiesOfCase`, flag reads (rule 105, lint 6, lint 8's versions) and the wiki's enemy pages read it.
- Rules: 175 kept (opening, A4), 176-182 new, 39, 40, 51, 53, 69, 129 (the coin's stream), 134, 138, 148 reworded; 54 kept as written (its reword in the model is the waiting figure's walk, A4's staging; its sentence already covers a wave's enemies). Retired 36, 50, 153 shortened to "(Retired with ...)" to keep the manual under 12,000 (11,998). Bold terms: **Waves** and **Passing by fighting** (glossary); the tell and the cleared room are plain to save the glossary's words.
- Lint 14 (content-noir/test/lints.test.ts) with its exception list (empty) and a test that it catches four kinds of break.
- New examples: passed-by-fighting (181, 180, 39), elite-last-wave-again (176, 180, 182), hard-waves (134, 178, 179); exposed-rounds-down, cast-names and on-fill-and-swap rewritten for waves. Coverage 155 -> 163 of 182.
- Tier 0 (sim/src/bot.ts tier0Step): no enemy turn of a case with enemies starts on an empty board.

## The mechanical conversion of the 27 cases (until B1 to B4 rewrite them by hand)

Rule: a Scene opener's one-time arrival on enemy turn T became a wave due on turn T+1 (the turn it used to come in); one due on turn 4 or later became the last wave on the tier's coin (4 or 5; elite 5 or 6). A case with no last wave got `placeholderLastWave` (dsl.ts): its first wave again, without the enemies a Defeat step or way or a rival names, with the Scene's own cap of that enemy (`upTo`), on LAST_WAVE_TURN for its tier (boss: null, when the room is cleared). Trickles (the drain, the chute, the pier rats) stay the Scene's. The Jungle's second Buzzard stays the Scene's because Not a bull swaps it away (encounter-v2 6.6 keeps it so).

| Case | Waves now |
|---|---|
| Wine cellar | placeholder 3 rats, 4 or 5, up to 6 (the model's own 6.1 wave) |
| Somebody's Been in Her Room | Ragpicker turn 2 (was Scene turn 1); placeholder Ragpicker 4 or 5 |
| Night Court | placeholder Nightbird + Pickpocket 4 or 5 |
| Fulton Street | placeholder Pickpocket + Mugger 4 or 5 (the model's own) |
| The Jungle | last: 2 Yard Bulls (+ Goon with fire_unanswered, an ifFlag slot) 4 or 5 (was Scene turn 3 + flag swap) |
| Sorkin's Vault, the Roofs, the Ledger Cage | placeholder Debtor (faces) when cleared, again each time |
| Ninth Street | placeholder Mugger + Pickpocket 4 or 5 |
| Tar Street, Truck | none (no enemies) |
| Big Sal | Goon turn 2 (was Scene turn 1); placeholder Goon 5 or 6 |
| Ashworth | placeholder Goon 4 or 5 (the Butler is the rival's) |
| Anchor | last: 2 Goons 4 or 5 (was Scene turn 3, closing time) |
| Water Tower | Yard Bull turn 2; last Yard Bull 4 or 5 (were Scene turns 1 and 3) |
| Gray Homburg | placeholder 2 rats 4 or 5, up to 4 |
| Clean Hands | Ragpicker turn 2; last Ragpicker 4 or 5 |
| Sorkin | Pickpocket turn 2; last Ragpicker 4 or 5 |
| Twelve Dollars | Peacoat turn 2; placeholder 2 Pickpockets 5 or 6 |
| Cable Street | placeholder 2 Pickpockets + rat 5 or 6 |
| Shell Game | placeholder Pickpocket + Mugger 4 or 5 |
| Coal cellar | placeholder 3 rats 4 or 5, up to 4 |
| Two Drunks | placeholder 2 Muggers 4 or 5 |
| Paddy Wagon | last: Yard Bull 4 or 5 (was Scene turn 3) |
| Ragman's Cart | placeholder Yard Bull 4 or 5 (the Ragpicker is the Defeat way's) |
| Coffee in the Jungle | rat turn 3 (was Scene turn 2); placeholder Buzzard + Pickpocket 4 or 5 |
| Dips on the Trolley | placeholder 2 Pickpockets 4 or 5 |

Known oddity (placeholder): a boss's returning Debtor walks back in after Read the debts sends every Debtor off. B3 gives the bosses their pickers.

## Tests changed and why (each on what a player sees)

- Seed-1 expectations in act1-enemies-spine and act1-leads now read the tell and the waves' turns (coin outcomes on seed 1: Night Court 4, the Jungle 5, Her Room 5, Sorkin 5, Paddy Wagon @a1d2 5, Coffee @a1d2 4, Water Tower 4, Clean Hands 4).
- content.test's paper model (`firstTurns`) brings waves on their turn after the Scene, a coin stated "later" where a test's horizon would meet it.
- Fixtures with enemies and no waves pass on a cleared room now: the core harness's plain case has no enemy of its own; verify `c_twoway` gets a Post; verify-4a `v4_rats` gets a Post as a later wave.
- verify-4a enemy-sim records the first intent of an enemy that came in during your turn (a cleared room) or at the end of it (Not a bull).
- lint 8's fast-fill reading names the Jungle (16; 31 with fire_unanswered): Not a bull clears the room on turn 1 and the bulls come in at once (encounter-v2 6.6 wants it). Lint 8's "no wave pulled early" reading is A5's.
- sim/test/stalemate: seed 7,003,430 (Night Shifts in the coal cellar) now ends: the deck kills the rats and passes the case on turn 6. Its it.fails mark came off; 3 seeds stay open.
- sim/test/leaf "ja" arm: its premise (an empty board after the Buzzards) cannot happen now; the bulls come in at once. It also removes the optional step, since T2 spent the book on Tuesday's marks (optionalFirst) rather than fill the bedroll that brings two more enemies onto two bulls.
- sim/test/rule129-probe names a wave's enemy by its wave too: a Goon a wave brings and a Goon Call the Boys brings on the same turn are different enemies (the probe matched them by turn and type).
