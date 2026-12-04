# core2-b1 notes

Task: batch B1 of audit.md 5.2, the five proof cases rewritten by hand under encounter v2 (6.1 to 6.5, corrected by audit.md and rulings.md): Down in the Wine Cellar, Somebody's Been in Her Room, Smoke Over Tar Street, Big Sal's Back Office, the Ledger Cage. Then play each in the text game twice (expert crack, fight-through), then their numbers under today's simulated players. Started 2026-12-04 on `yard-core2` at 1500a812 (base green: 158 files, 2777 tests + 3 expected fails).

## Progress
- [x] read rulings, encounter-v2 2-6, audit 0/2/5.1/5.2/5.6/6, BRIEF 1.4 and 5.4, act1-rulings, A2/A3/A4 notes
- [x] the five cases staged (content), Big Sal 36 HP, the Ragman at ruling 1's numbers
- [x] the `turn` amount deleted (only Tar Street's fire used it)
- [x] wine cellar example, by-hand test, bible section 7 rewritten; rules 175 and 184 taught by it
- [x] every test and recorded example that plays the five rewritten; wiki examples rewritten
- [x] new tests: content-noir/test/act1-proof-cases.test.ts
- [ ] gates, commit 1
- [ ] text-game plays (10)
- [ ] measures with today's bots
- [ ] notes, commit 2

## What each case is now (as built)

Positions are shares of the plate's width (Mark), read off the plates in `art-runs/yard-noir/final/B/` (measured: wine cellar door centre 0.53, its sill 0.34 of the height up; Her Room window 0.84-0.98; Sal's desk 0.26-0.72; Tar Street's door 0.85-0.97 and window 0.63-0.86; the cage 0.70-1.0, so 0.0-0.30 mirrored).

- **Down in the Wine Cellar** (`act1/wine-cellar.ts`). Opening: Bridget, "It locks behind you, mister." Bridget at 0.07, then the stair foot {0.42, 0.04} with the door's beat, then {0.48, 0.22} for Get her out. In order (the owner's own order). Calm her 1 lips (0.15, lips); Find the bottle 3 lens/book (0.28, lens; dated comment naming both owner sentences and ruling 3); The locked door 2 key (door {0.53, 0.34}, key); Get her out 1 boot/lips (door, lips). Scene renamed The Drain (1 or 2 rats a turn up to 6). Last wave: 3 rats, turn 4 or 5, up to 6, via the drain (0.9).
- **Somebody's Been in Her Room** (`act1/spine.ts`). Opening: the landlady, "Two of them went up an hour ago. Said they were cousins." She stands in the doorway at 0.04 (ruling 2) in beat 1 and leaves as beat 2 opens. Beat 1 together: Who sent you 1 boot/lips (0.40, lips) + The loose floorboard 2 lens/book (0.36, lens). Beat 2: Down the stairs 3 boot/key (0.12, force). Waves: a Ragpicker on turn 2, waiting dark at the window {0.9, 0.3}, via the window; last wave a Ragpicker and a Mugger cast as "the Ragman's yard man", turn 4 or 5, via the window {0.9, 0.45}.
- **Smoke Over Tar Street** (`act1/cases.ts`). No opening, no enemies, no waves. Fire 4 a turn, swapped to 6 when The jammed door fills (rule 139). In order: Find her 2 lens/lips (0.12, lens); The jammed door 3 boot/key (0.80, force); Out the window 2 boot/key (0.70, force), Lottie at 0.86 from that beat.
- **Big Sal's Back Office** (`act1/cases.ts`, `act1/elites.ts`). Opening: Big Sal, "Sloane. You come to pay, or to borrow?" First wave two Goons. Wave 2: Big Sal, turn null, waiting behind his desk {0.5, 0.1}; Talk terms' on-fill `call` brings him (new dsl `call`), or a cleared room. Last wave: a Goon and a Mugger (his collectors), turn 5 or 6. Beat 1: Talk terms 2 lips/key (0.24, lips). Beat 2 together, reverse shot (mirror), Sal's line "That's enough talk.": The ledger 4 lens/book (0.33, book) + Defeat Big Sal (0.40, boot). Sal 36 HP (ruling 3), pattern unchanged.
- **The Ledger Cage** (`act1/spine.ts`, `act1/boss.ts`). Opening: the Ragman, "Come about a debt, Mr. Sloane?" First wave a Debtor and the Ragman (Open the Ledger brings a second). Last wave: two Ragpickers, when the room is cleared, again each time. Beats: Read the debts 3 lips/book (0.22, lips; every Debtor flees); The wire cage 3 boot/key on the reverse shot (0.24, key); Dot's page 3 lens/book (0.12, book) + Defeat the Ragman (0.30, boot); Out the rag chute 3 boot/key (0.16, force). The Ragman (ruling 1): 140 HP; after Read the debts, Call in a Debt becomes Count It Twice (7 twice, 1 Grit, per encounter v2 6.5 and lint 17, where act1-diagnosis had no Grit) and Foreclose becomes Hooked Pole.

The other 22 cases stay in A4's mechanical conversion (dsl.ts: own plate, no opening, no bystanders, every step at 0.17 in its first symbol's pose, waves out of sight from the right edge; A2's placeholder last waves). Sorkin's Vault and the Roofs share the new Ragman.

## Decisions and departures

- Pose `force` (ruling 4) for every boot step on an object: Down the stairs, The jammed door, Out the window (heaving her out, no person to jab), Out the rag chute. The jab (`boot`) only on Defeat steps.
- A Defeat step's own spot is used only if it is first in its beat; each Defeat is listed after its symbol step so Augie starts a beat at the symbol step's spot (the ledger, Dot's page), as the model's tables put him.
- The yard man's cast name has no portrait: the client's CAST maps it to null, as "a yard man" is (client/src/assets/cast.ts).
- An opener swap for the Ragman (Open the Ledger to Hooked Pole on the read) was tried and dropped: the wiki's claim checker cannot test a swap that holds only on turn 1, nor two swaps from one action. Left open: a turn-1 read in the Ledger Cage sees his opener bring a Debtor back in after the others walked out (inferred rare: 3 lips or book on turn 1).
- Wiki words: the manual went to 12,030 with the Ragman's second swap and the fire's swap. Cut back to 11,992 by naming a swapped-out action by name only and grouping one step's swaps in one sentence (behaviour.ts), "Fire: 6 damage to you instead" for a same-name Scene swap (cases.ts), and dropping "with the case it is in" from the Act 1 Scenes lede (manual.ts, the table has the column).
- `enemyCount` names one elite or boss alone ("Big Sal comes in", not "1 Big Sal").
- The wiki's wave sentences name a step that calls the next wave ("or a step calls the next wave (“Talk terms”, rule 176)"); before, a wave with no turn read "When the room is cleared" only, which Big Sal's call made wrong.
- Lint 1 measures boss cases with the mono deck upgraded (9 damage, 8 Block): at the starter's strength a one-symbol deck loses the Ledger Cage on every seed and every symbol (measured, 20 seeds each), by HP against ruling 1's Ragman, not by its symbols. Upgraded, 13 to 20 of 20 win (measured).
- Lint 8's fast-fill reading lists Big Sal at 21: Talk terms filled on turn 1 calls Sal beside the Goons. 21 is the model's lint-8 ceiling for a wave brought early (14 x 1.5); A5 writes that reading.

## What the simulated players now play badly (measured on 8 dev seeds from 4100, T2)

- **T2 dies in Big Sal's office.** It will not fill Talk terms, whose on-fill calls Sal: it puts 1 key on the talk and then holds, keeps the last Goon standing so the room never clears, meets the collectors on turn 5 and dies around turn 95 (2 of the 2 runs of 8 that reached the office; measured, seeds 1028703 and 1028710). This is encounter v2 section 8 item 4 (a step that brings an enemy is still progress), for a `call` this time. The hand-run recorder (sim/bin/record-hand-run.ts) no longer steers into Big Sal; the fit test (sim/test/run-policy.test.ts) takes 5 seeds for its labels.
- At the boss (140 HP) one run of 8 died in Sorkin's Vault from 30 HP (measured, seed 1028724).
