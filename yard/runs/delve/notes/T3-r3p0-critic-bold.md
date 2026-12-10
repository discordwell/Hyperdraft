# T3 r3 p0 critic-bold: notes

- Read worker.md, the brief, late notes LN1 to LN61, and revise.md.
- Lane: yard-trunk-lanes/gameplay. No code is mine to change. I write the report and these notes only.
- Lens: bold. A big payoff with a steep cost of its own, nothing averaged down. A route that asks nothing is ranked down. A cap is never the answer.
- To check in the document: Drive Home's new rule (things standing on the course, 2M each), whether its count is arranged or free with the starter, the Lampstone's rule in every place, the first hand, the spikes kept, names.

## Log (late notes re-read before this append: LN1 to LN61, none new)

- Read the mechanic's document: the head, "What round 3 changed", sections 2, 3, 7, 8, 9.1, 13.12.
- The revise seat's scratch runs hold arms its report leaves out (session scratchpad `runs/`, r2-*, r2l-*, pk-*).
  Paired against the bare starter under the decided scaler, strong player, Hard, dev 0 to 199:
  one more Cairn 65.0% against 69.0% (22 gained, 30 lost); two more walls 66.5% (30, 35); two Hones 41.5% (8, 63);
  a second and third Drive Home 60.5% (24, 41); wall, Cairn, Hone, Temper and Fold 51.0%; one more wall under the
  package 72.0% against 65.5% (39, 26, inside the noise). `cap` counts the starter's copy, so r2-cairn1, r2-wall1 and
  r2-wallcairn took nothing and read as the bare starter.
  Only a Fold and a Brace lift it, and both lift as much as built (b-fold 76.5%, b-brace 71.5% against 63.5%).
  Under M a thing the count does pay: one more Cairn 33.5% against 24.0% (35, 16).
- My own scratch copy: session scratchpad `t3r3-bold/` (the revise seat's patched copy, copied; `arm.sh`). No lane file touched.
- Reproduced the package's bare starter: 131 of 200 (65.5%), the report's number.
- Scaler off (Drive Home hits M whatever stands; `drivePer` 0), package's other rule kept: 0 of 200, with Drive Home
  forged first or last, and 0 of 200 with a Raise the Fold drafted. So all of the best player's Hard wins rest on the
  4M that two dealt things give.
- Added one switch in my copy only (`driveShape`): "double" (M doubled for each thing standing) and "square".
  Double: bare 54.0%, one more wall 67.0%, one more Cairn 52.5%.

## Log 2 (late notes re-read before this append: LN1 to LN61, none new)

- My arms, strong player, Hard, dev 0 to 199, the package's Lampstone rule on, paired by seed (scratch `t3r3-bold/out/runs`):
  - decided (M and 2M a thing): bare 65.5%; Act 1 99.5%.
  - scaler off: bare 0.0% (Act 1 20.5%); forged last 0.0% (Act 1 25.0%); with a Fold 0.0% (Act 1 35.0%).
  - "double" (M doubled for each thing): bare 54.0% (11 gained, 34 lost against decided; Act 1 96.5%, 6 seeds lost);
    one more wall 67.0% (49, 23 against its bare); two more 61.0% (42, 28); one more Cairn 52.5% (29, 32); a Fold 69.5% (55, 24).
  - "square" (M, and M more for each thing once for each thing: 1, 2, 5, 10, 17): bare 59.5% (10, 22 against decided;
    Act 1 97.5%, 4 seeds lost); one more wall 70.0% (41, 20); two more 64.5% (37, 27); one more Cairn 56.5% (23, 29);
    a Fold 73.5% (48, 20); a wall and a Fold 71.5% (49, 25).
  - First minute (fork fell-turn's runner, Hard, 700 fights): double 44.8% and 2.2%, the Tor 70%; square 46.4% and 2.3%,
    the Tor 80%; the first fight's order share 39.3% under both (decided 33.7%, as built 45.9%).
- From the run records (x-repro, 3,385 fights): every first hand holds two built things, 22.5% hold three; Drive Home is
  in the first hand of 58.6% of fights; a fight lasts 2.7 to 2.9 Works by act; 45% to 52% of fights are won in two Works
  or fewer. As built: the same (2.7 to 3.0; 45% to 53%).
- Document lines noted: 58 ("bought a block at a time"), 407 (the ceiling), 710 to 714 (its cost is its own; proved
  with a Fold and a Brace), 1852 ("it alone"), 1855 ("four blocks cannot hold more with a row"), 314 and 321 (the Old
  Country's dark after `light.order`), 1440 (the light does not pay).
- Running: six arms on confirm seeds 0 to 499 (one more wall, one more Cairn; under the rule and as built).

## Log 3 (late notes re-read before this append: LN1 to LN61, none new)

- Confirm seeds 0 to 499, the decided package, strong player, Hard, paired: bare 332 of 500 (66.4%, the report's number);
  one more wall 67.2% (67 gained, 63 lost); one more Cairn 63.0% (48 gained, 65 lost). Neither lifts.
- The sibling critics and the referee wrote their reports while my arms ran (05:53 to 06:01). I did not read them: the
  brief names only revise.md before mine.
- Added two more counts in my copy: "builtRight" (things standing to its right) and "builtPlain" (things standing that
  do not raise it). Checked on the example fight with probe/row.ts: plain at 4M a thing hits 40 behind the Cairn with the
  wall standing; right hits 5 on the Work the things are laid.
- Queued behind the confirm arms (chain2.sh): right at 2, 3, 4; plain at 3, 4; a wall and a Fold beside each at 4;
  the first minute for each; the newcomer's and expert's Act 1 under "square".
- Finding to write: the decided rule counts a Cairn, a Hone and Temper that also raise it (line 706), the fault it
  turned "raisers" down for (line 1469).

## Log 4 (late notes re-read before this append: LN1 to LN61, none new)

- As built on confirm 0 to 499: bare 68.6% (the report's number); one more wall 63.4% (52 gained, 78 lost); one more
  Cairn 59.6% (41, 86). So the decided rule turned a third thing from a loss into a wash, and not into a gain.
- "builtRight" failed: 0 of 200 at 2M, 3M and 4M, Act 1 31.0% to 43.5%, the order line 33.4%. The one-turn search places
  things for the Work in hand, never for a later Drive Home.
- "builtPlain" (a thing that raises it is not counted), dev: 3M bare 52.0% (Act 1 95.0%), the Tor 55%; 4M bare 55.0%
  (Act 1 96.0%), one more wall 74.0% (46, 8), a Fold 73.0% (52, 16); first minute 47.7% and 2.8%; first fight 42.6%; Tor 80%.
- "builtPlain" 4M on confirm 0 to 499: bare 58.2% (38 gained, 79 lost against decided; Act 1 96.8% against 99.4%, 2 and 15);
  one more wall 71.0% (102, 38); a Fold 77.6% (124, 27). Newcomer's Act 1 55.2%, expert's 57.0% (as built 54.6%, 58.2%).
- "square": newcomer's Act 1 57.8%, expert's 54.6%.
- Report written with placeholders at 06:20; filling them now. Every process of mine has ended; the monitor's tail is killed.
- Correction to Log 1: `cap` counts the starter's copy, so `drive:2` is one more Drive Home (not two), and the
  "anybuilt" arm took a Hone, Temper and a Fold (its wall and Cairn caps were already met).

## State at the end (late notes re-read before this append and before finishing: LN1 to LN61, none new)

- Report: `run/results/T3/r3/p0/critic-bold.md`. Six findings, B1 to B6, worst first.
- The count the report favours: things standing that do not raise Drive Home, 4M each. Confirm 0 to 499: bare 58.2%,
  one more wall 71.0%, a Fold 77.6%; the strong player's Act 1 96.8% against 99.4%.
- No lane file touched. No process of mine is left (the three chains ended; the monitor's tail was killed).
- Scratch: the session scratchpad's `t3r3-bold/` (`arm.sh`, `chain2.sh`, `chain3.sh`, `out/runs`, `out/pl`, `out/fm-*.json`).
  It can be thrown away; the switches are three edits to the revise seat's patched `work.ts` and one line of `tuning.ts`.
