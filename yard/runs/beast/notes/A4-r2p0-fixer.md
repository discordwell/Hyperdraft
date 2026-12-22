# A4 r2 p0 fixer notes

Lane: the gameplay lane of beast. Scratch: the seat's scratch folder (pnpm yard stage scratch ... --seat fixer).

## Start
- Read worker.md, the brief, the fix seat's and the integrator's reports and notes. No notes of mine before this.
- Late notes read: 146 rows, LN6..LN489 (plus S1-Q1, S1-Q2), the same as the integrator's last read. None placed at A4.
- The integrator's found list has one item: the Spool fixture's "relic" CountSource (tsc tsconfig.test.json), which it mended in 7fa39182c and says no fixer needs to act. Plan: confirm it at the head; read the integrator's open items for any that is this lane's (its "optional steps not built" reads stale against r1's fixer); the fix seat's slow counts test; story.seams' cause; open asks to gameplay.
- Found item confirmed: tsc -p tsconfig.test.json clean at 7fa39182c; share-trophies (4) and steps (15) green. The integrator's "optional steps not built" is stale: the r1 fixer built them (12bf961d3: cage/steps.ts, StepChip, BonusOffer), steps.test.ts green, story.optional-step-pays passed at the integrator's gate.
- The fix seat's slow counts test: the root vitest config gives the game project 60 s, so the loop never meets the 5 s default. Nothing to do.
- A4-audio-bosses (to graphics) is met: 96294ad6b (an A4 checkpoint, in the gameplay lane: the manifest gives it audio.test.ts) reads the three bosses; the audio suite is 22 green. To answer.
- A4-gate-browser: lane and trunk Playwright 1.65.0 want chromium 1254; the machine has 1260. Machine set-up: the ask stands.
- Judges LN538, LN540, LN541 (new on this brief, 2026-12-19). Core's range and second shelf are on coord/core-eco and delve's A4 lane, not on the trunk or in this lane.
- Gold probe (scratch probe/gold.ts, greedy, 80 dev runs each): Act 1 plain median 4 (mean 4.1/4.5 Hard), Hard fight median 2 (mean 2.4/1.9), boss median 5 (mean 5.9); Act 2 plain 5, Hard 4-9, boss 3. A Hard fight pays less than a plain one, a boss about the same: fails LN540. Nan's hatch: 5 cards at a plain fight's odds (58/35/7 seen), 2 trophies; a fight offers 3.
- Change 1: economy.gold { normal 0, elite 6, boss 20 } (Spire's elite and boss gold at the fifth beast's prices take), dated comment. Next: the reward page and the bar's line say the tier's pay; tests; checks.
- Client: Paid carries the tier's pay (shape.tsx), paidOf reads it (engine.tsx), the reward page draws "Hard fight +6" / "Boss +20" beside the cells' pay with its hover (views.tsx paidTitle/paidLine), facts give paid-tier, the bar's PRIZE_LINE says the Hard fight's and a floor's boss's pay (fight.tsx).
- Tests: games/beast/test/tier-pay.test.ts (4: 3 red on gold 0, 1 guard for the last boss); client/test/tier-paid.test.tsx (3: 2 red without the client's tier read); pack.test.ts drops the zero pin; run-pages.test.tsx's Hard stop says its 6 prize money; the worked example (examples/cards.ts) ends on 5 + 20.
- tsc clean: game, client, client tests, tsconfig.test.json. Beast tests 1305 (one red: the worked example's gold, mended; examples 58 green). Client suite 464 green.
- Docs: synthesis 11's "a cell of two and a cell of one, 5 prize money" still says what the cells paid; 12.2's prize money row does not list the tier's pay. Not amended: an amendment needs a checkpoint's --amends, and this seat does not commit.
- A4-audio-bosses answered (yard ask --answer).
- Next: sims, then the checks the change can move.
- Sims after the change (40 dev, --workers 4): every run ended, none capped; random 40/0/0 both; greedy Regular 3/32/5, Hard 15/24/1; none won.
- Gold probe after: Act 1 plain median 4, Hard 8 (mean 8.4), boss 25 (25.9); Act 2 Hard 12.7, boss 23.3.
- Checks after: fights.harder-pays (gate) pass 9; engine.player-text-words pass 902; story.no-text-says-no-effect pass 2068; content.board-ways pass 876; content.core-share (band) pass 122 (used up 32/122, its trophies 3 of 58; show 79/122), as at the integrator's gate.
- Report drafted at run/results/A4/r2/p0/fixer.md; bands counts-explained, count-twice, safe-wait running.
- Checks after (cont.): content.map-made pass 1500; content.owner-numbers pass; content.counts-explained (band) pass 15; content.count-twice (band) pass 15; fights.safe-wait (band) pass 171.
- Late notes reread before finishing: 146 rows, LN6..LN489, unchanged since the start.
- Report written: run/results/A4/r2/p0/fixer.md. Returning the result.
