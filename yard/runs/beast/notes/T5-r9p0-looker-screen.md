# T5 r9 p0 looker-screen: notes

## Start
- Late notes read at start: LN6 to LN367 (the launch list) plus LN383 (new, placed T7, not mine).
- Lane: `stage where T5` prints the lane `yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `b7bf2483c` (r8 checkpoint `29dbca7b6` with the trunk merged twice). Tree clean.
- No client: `game.json` names none; the graphics lane's `client/` has only `node_modules`. The size grid cannot be walked. The screen is the text game, as in r8.
- Plan: hold r8's fixes (S1-S11, F1-F8 screen parts) on the screen; walk whole runs and single fights; typed session; look for new defects.
- Tools copied from r8's looker-screen scratch (walk.ts, fights.ts, seq.ts, *.py) into my scratch.

## Readings so far (scratch: yard-trunk-lanes/beast/scratch/T5/r9/p0/looker-screen)
- Walked 64 runs (first and t2, 20 Hard + 12 Regular each, dev i=600..631); 28-fight set; scripted fights in seq/; typed sessions h1 (Hard), h2 (door-price:no-held-door arm); runs2/runs3 with preferred actions (leave them, go back).
- Checkers: names.py 7,184 fight screens, 0 bad; press.py/cellbars.py 1,443 turn ends, 0 disagreements; pay.py 475 pays, all add up.
- Round 8 held on the screen: S1 (dare hold line), S2 (intro prints), S3 not reached, S4 Mixed Bag line, S5 (Slam short/empty), S6 (typed end now echoed by name: chassis fdda9c0a7), S7 Used up, S11 once a step, F1 burst bars, F3 idle lines, F5 prize tip, F7 panic totals, F8 four statuses, F6 Stores two trophies; show --all "Trophies:" (481d57560).
- NEW: Turn It Up below 4 Hype says "You gain 3 Hype, to 3." then "You have no Hype to read." (rules.ts drawByHype idles noHype when 0<hype<n). seq/tiu-1.txt [1].
- NEW: Words.plainEnd exists on the trunk (ed0c5206e, half of T4-incoming-hold); beast states none, so Incoming still reads the burst without saying so on 177 of 203 holds.
- NEW: the Beast's lines are named in the intro and room way-ins ("The Beast: “...”") and plain in the map scenes (Cell One, Shut Out, the Lockers, Cell Nine): content states no narration: "marked".
- NEW: Starstruck on a thing holding a prize ends at that turn's end with no attack softened; card and note say "its next attack". seq/starstruck-prize.txt [3].
- NEW (chassis): the person's text game (pnpm yard play --game beast --text) opens "HYPERDRAFT YARD, beast-probe." — the content's internal name, not the title.
- Late notes re-read at this append: LN6..LN367 + LN383; no new row.

## More readings (seq2.sh, fights2/)
- Card groups driven by name: bars, crowd, show (Confetti, Megaphone, Go Viral), noise (Bullhorn, Air Horn 162 push = T5-card-now), chalk/earplugs, Double Take, Louder!, Reaction Shot. All idle lines say why.
- NEW: Squeeze In (used up, quiet) is playable on an empty cage, does nothing and is used up (seq/crowd.txt [3]); A Hundred Days is refused there with its reason.
- NEW (S3 class): unnamed changes to a number: Earplugs (seq/earplugs.txt [2], no line), Spare Key ("take 6" for 6 short, no name), The Crowd Goes Wild's door Hype ("You gain 1 Hype." beside "Ring Light: you gain 1 Hype.", fights2 showers-22 [10]), Megaphone's Fright told as The Unboxing's (seq/show.txt [3]).
- T5-typed-end-name holds on the screen now (echo and log action "End turn: shut the door on one", h1-005-typed.txt); its ask can close.
- Late notes re-read at this append: 115 rows, LN6..LN367 + LN383; none new since start.

## Finish
- Report written: run/results/T5/r9/p0/looker-screen.md. Findings S1 (2), S2-S6 (1, gameplay), S7 (1, chassis: needs an ask to harness).
- Late notes at the last read: 115 rows, LN6..LN367 + LN383; none added while I worked after LN383.
- Lane tree clean at b7bf2483c; no process left running.
