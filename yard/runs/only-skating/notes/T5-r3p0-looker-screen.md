# T5 r3 p0 looker-screen notes

- Started 2026-12-14. Lane: yard-trunk-lanes/only-skating/gameplay at 75273ad5e (the trunk merged over the T5 r2 checkpoint 11551fe77). Scratch: yard-trunk-lanes/only-skating/scratch/T5/r3/p0/looker-screen.
- Late notes read at start: 53 rows, LN257..LN373 (last LN373). Same set as r2.
- Copied r2's tools (walk.ts, fight.ts, drive.ts, incoming.py, lines.py) into my scratch; they import from the lane.
- No client in game.json (facts step: "only-skating has no client"): the size grid cannot be walked; the screen is the text game again.
- Walked 16 runs on dev seeds 1042003..1042122 (greedy hard 10, first-timer hard 4, greedy regular 2, random hard 1; walk.ts's won/lost print is wrong, read "The run is won" in the file: 7 greedy wins). Hand session hand1 (seed 1042129). Tools: forecast.py (If-lines vs what happened), dealt.py (unnamed stops), target.ts (typed targets).
- forecast.py on 16 runs: If you land right 1190/1190, ride health right 95/95, ride said bail/hold/save/holds all matched. Incoming after Block != what a landing took in 709 of 1189 landings (the Incoming line is still the ride's).
- R1 (worst 3, NEW, regression of r2's S1 mend): under the Forewarned's hidden intents the If-lines say "If you land: you take nothing." / "If you ride on: you take nothing, and the line holds." Masks fight: ride took 13 and bailed; land took 9. Cause: line/observe.ts endsOf prices hidden moves as nothing (core forecast leaves hidden actors unknown).
- R2 (worst 2): Lord Alabaster's own intent is "Call an Attendant ... does nothing now: it would change nothing" on 22 of 133 of his turns (summon capped at 1 while his Attendant stands). Boss reading counts the attendant's hit, so the band passes.
- R3 (worst 2): Ask Them / Borrowed Air / Sign Here say "You owe one more debt." with no price; first-timer 1042087 played Ask Them 9 times in Act 1 and met a 50-health Bailiff hitting 30 at the boss, 8 more to come. The offer prices its Bailiff (S4 mend), the cards do not.
- Smaller: targeted plays name "-> Sergeant 3" (protocol names.ts:38 ignores foeNumbers twins); "Walk on" at Rest/stash walks nowhere; stash heading twice; Wind Up shows nothing when played; Bail Out narration omits the line drop; seize narration "Wright" for Wright 1/2 and "it falls" vs "he falls"; "mends Wright 5"; "Ask Them+ is upgraded"; Bailiff lines twice at the boss; debt sentence repeated per gift; "Debt's Bailiff (Bailiff)"; "(it leaves at the end of the encounter)".
- Still as r2 left: S5 stash scene after stash; S11 unnamed stops (14 of 23 dealt a fight named elsewhere on the map, 5b beside 5c "The Licensed"); row 9 of Rests; Ahead boss part; Penance first hit number; seized counted as Exhausted.
- Late notes reread: 53 rows, unchanged.
- Added 7 t2 runs (1042136..1042178): 23 runs in all. forecast.py: If-lines right on 1641 landings and 122 rides; Incoming after Block off on 999 of 1640 landings. dealt.py: 22 of 38 unnamed fight stops dealt a fight named elsewhere. Lord Alabaster's call does nothing on 28 of 172 turns.
- Bail while owing (speed,luck): ride If-line names the bail, not the Bailiff that comes next turn (S4).
- Filed asks T5-target-names and T5-intent-words (to harness) in run/asks.jsonl.
- Report written: run/results/T5/r3/p0/looker-screen.md (11 findings S1..S11). Lane clean at 75273ad5e. Late notes final read: 53 rows, unchanged.
