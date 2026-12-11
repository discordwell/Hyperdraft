# T5 r1 p1 fixer notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T5), base ba83dd7f3, triage's work uncommitted there.
- Scratch: yard-trunk-lanes/beast/scratch/T5/r1/p1/fixer
- Late notes read at start: LN6..LN40 (LN37 is this stage's).
- Work list: triage F1..F12 (13 failing tests in games/beast/test/probes-findings.test.ts).
- Done (tests pass): F1 (core clone copies turnState.out; + core step.test "a copy shares no turnState.out"), F8 (core mapView skips passed hidden stops),
  F9 (pen `cut` event + words), F5 (I Bet I Can+ Loud 8), F10 (finds 12/13/12, upgraded 17/18/17), F11 (Never Seen 6/8; cards.test updated),
  F6 (flag meaning in player words), F7 (barricade "Three night guards", bible + story synthesis row), F4 (PenView.short; ceiling menu hold only).
- Late notes re-read: no new rows (LN6..LN40).
- Next: F3 (Counting Man), F2 (hold price in value.ts), F12 (pile_in), then readings (burst re-read, LN32/LN37).
- F3: Counting Man = Ready or Not 20, Seek 10, Peek 6x2, One Two 8 + Counted 3 (grit key, hitBonus, never). Tried A..L
  (scratch boss.ts): ramps of +2..+4 a move killed the starter (boss 0-6/20 from full); K kept starter act 10-12/20, plain hurt 13/20.
- F2: value.ts held share 1 when "safe": kept (bars after next rattle) >= need incl. scarecrow comers AND kept+barsTurn >= that + biggest loose at nerve.
  First cut (no "biggest") held moths beside the boss and threw 38 bars away at the shut (traces). Hold share now starter .21, plain .32, days .44.
- F12: chain priced by dry press with every loose thing at its nerve: POWER if have+barsTurn holds, else -min(burst, turns short x room hits).
  pile_in acts 15/20 vs dead 14, nothing 12 (finds probe, 20 seeds). Steel/Take Cover/Room for One 20/20.
- All beast tests pass (293). pack.test updated for the boss; cards.test for Never Seen 6/8.
- Open: Found You! 7/20 < nothing 12 (LN37 names it). Next: look at it, then burst re-read, LN32 readings.
- Lockout price in value.ts (loose thing within loudTurn of nerve the pen can't take with a turn's bars): finds probe now
  nothing 13, dead 13, found_you 13, pile_in 13, head_count 12, room/steel/take_cover 20 (20 seeds). Added F13 test (Found You!).
- value.test: 3 new behaviour tests (hold keeps bars; lockout; chain). All pass.
- Fork re-read (scratch rejob.sh -> jobs/): burst gaps as-decided 2.25, stays 2.33 (twice 0.14%), braver 2.32 -> close to stays
  (pre-written rule + flat tie-break: larger swing). rattle held .287/.273/.310, spread .435/.411/.476, rattle days .91/1.35/.38
  -> keep as decided (flat; safe-free starves days). hidden .378 both; megaphone .805 vs nearest .40; hundred-days locked 18% at Act 2.
- Late notes re-read: still LN6..LN40.
- Under stays, Found You! fell to 26/50 vs dead 37/50: the lockout reach was one turn's noise; widened to loudTurn x turns the
  bars need. Now 36/50 vs 37/50 (50 seeds), finds probe found_you 15 vs dead 12 (20 seeds).
- Burst closed on stays (tuning default, promise 4, RULES, variants: stays.ts removed; forks.json arms: as-decided={burst:half}, stays={}).
  Tests rewritten: press.test promise4/24/out-of-turn/break; pen.test promise4Panic + Porter; variants.test.
- Final re-read (jobs2/): burst 2.34/2.52/2.50 (twice .14%), rattle held .297/.275/.328, spread .457/.417/.511, days .92/1.34/.37;
  hidden .488 (Loud 1 FY: .467). forks.json settled written for all seven.
- Proved: value tests + F2/F12/F13 fail with HEAD value.ts. Core/protocol/mechanics 793 pass; beast 297 pass.
- Pre-existing: delve first-minute.soak fails on base core too.
- Final checks: boss plain hurt 13/20, starter boss 18/20, starter acts 15/20, pot lost 1 boss (16 turns). Holds starter .23 plain .32 days .45.
- Report written: run/results/T5/r1/p1/fixer.md. Late notes last read: LN6..LN40.
