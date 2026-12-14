# T5 r8 p0 looker-rules: notes

- 2026-12-14 start. Lane `yard-trunk-lanes/harness`, branch yard/beast/T5, head bd7a3607b, clean. Game code
  unchanged since r7's checkpoint 2a9af4a81 (only harness runner commits since). Gate verdicts T5.json at 2a9af4a81:
  counts-explained band fail (big noise 19 of 32), dud-census band fail (Double Dare -0.01), rest pass;
  growth-use untrusted examined 0.
- Scratch: yard-trunk-lanes/beast/scratch/T5/r8/p0/looker-rules
- Late notes read at start: 114 rows LN6..LN367. Placed at T5: LN37 LN41 LN42 LN250-LN255 LN354.
- Ask T5-run-blind closed by harness HX-b: core Mechanic.cardWorth exists; "the game's half ... is its gameplay
  lane's". beast states relicWorth (cage, dare) but NO cardWorth -> draft still blind. Candidate finding 1.
- 40 Hard dev runs, census's strongest player (runs40.json, runlog40.jsonl; picks.ts replays offers): Party Popper
  40/40 at Nan's three; Take Cover 23/23; Lean on It 23/26; Lean In Hard 21/24; Encore 0/22; You Won a House! 0/13;
  Steel Bars 0/23; Hype Man 0/21; Bump 0/33; Lights Out 0/24. policy.ts cardFeatures adds Mechanic.cardWorth; beast
  states none -> mech cards scored 0 (card.<id> weight absent in prior.json). LN323, LN90, B5.29-growth-use.
- Running: 200 runs each with --prefer popper / biscuit / padlock (Nan's three offer balance, LN323).
- safe-wait boss tier still unread after HX-b's mend (plain G1 won 1 boss fight of 8). T5-wait-boss-tier closed,
  reading still missing.
- Late notes re-read: 114 rows, unchanged.
- Nan's three, 200 Hard dev runs each, strongest player, --prefer: Party Popper 144/200 won, Biscuit Tin 83/200
  (padlock running). Popper draws at the first loud card each turn (rules.ts noise); the starter is 5 loud of 10, so
  a free card every turn from fight one (LN139, LN297, synthesis 2.2 "a plain card does not make the turn bigger").
- Expert (t2, boss-c3, sim run policy) 40 runs: Biscuit Tin 40/40 at Nan's three, Take Cover 24/24, Encore 0/26.
  So census's The Big Reveal sign change (-0.01 strongest, +0.51 expert) and Cool Down (+0.00, +0.60) = Tin vs
  Popper: the floorless readers live only on the Tin's Hype 3.
- Beast words state no `exhaust`: pile line still "Exhausted" (T5-used-up-pile answered: the game's word).
- Promise probes (probe-rules.ts) rerun: same as r7, all hold.
- Late notes re-read: 114 rows.
- Nan's three done: Popper 144, Padlock 101, Tin 83 of 200; paired Popper-Tin +30.5 [24.6, 36.4], Popper-Padlock
  +21.5 [15.8, 27.2], Padlock-Tin +9.0 [4.9, 13.1].
- card-scores.ts: the prior run policy scores a beast card by Block plus 0.88 a listed operation ("misc"): Take Cover
  7.96, Selfie/Creepy Mask/Unboxing 3.50, Encore/House/Steel Bars 1.75, Lights Out 0.88. The draft follows the length
  of a card's operation list.
- Filed asks T5-wait-boss-read and T5-trophy-strength (harness).
- Writing report. Late notes 114 rows (LN367 new since r7, placed T7).
- Report written: run/results/T5/r8/p0/looker-rules.md (12 findings; asks T5-wait-boss-read, T5-trophy-strength).
  No process of mine left running. Late notes re-read before finishing: 114 rows, LN6..LN367.
