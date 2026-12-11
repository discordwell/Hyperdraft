# T5 r4 p0 looker-screen: notes

- Lane: `yard-trunk-lanes/harness` (branch `yard/beast/T5`, head ba1375752: r3 checkpoint 5393051dc with the trunk
  merged), tree clean at start. Scratch: `yard-trunk-lanes/beast/scratch/T5/r4/p0/looker-screen/`.
- Late notes read at start: LN6..LN42 (LN42 is new since launch: round 4's one game task is the route decks, and the
  pot deck's bursts go to the harness as an ask). Neither is my lens; the screen lines of any retune are.
- Still no client (`game.json` names none): the size grid cannot be walked; the screen is the text game.
- Plan: check each r3 fix on the screen (S7, S13, S15, S17..S20 and the first-timer's N lines that show on screen),
  walk runs and fights again with my r3 tools, read the new lines (scared, hushed, found, the trophies' words, the pot
  and Hype at 0, burst notes) for new faults.
- Walked 12 Regular (1001557..1001634) and 6 count-up (1001641..1001676) runs with t2, same seeds as r3; the 13 Hard
  runs are slow (seed 1001515 > 4 min CPU). Hand session h1 (seed 1001403, Hard): S7 holds: "play Duck" plays, "play
  Surprise!" names #2 and #1, "play Surprise! #2" names its targets, a target on Lean on It is refused in words.
- NEW: "end turn" (and "end", "pass") alone is "unknown command" in every fight, though the menu's only end is "End
  turn: hold the door" (pen/index.ts endTurn.read takes only hold/shut words).
- NEW: Riled's note "the pen burst and let it out" shows while a burst is only forecast (110 screens; the note rides the
  intent's "counts its Riled 3 by then").
- NEW (barricade fight, Ceiling + Indoor Voice, seed 10): the scarecrow forecast ("At the start of next turn ... every
  loose thing takes 2 Fright") stands beside "everything in it walks out as the things' turn ends", and no Fright lands
  (scareNext ignores walksOut). The walk-out clause is missing when the held things' own moves take bars down (Cut the
  Bars): forecast "three run in ... 34 against 16 bars: it is short ..." with no walk-out; then all three walked out.
- The Ceiling's words "walks out at its nerve" while the guards walk out at Fright 19 of 14 (Fright kept).
- Late notes re-read: LN6..LN42, no new rows.
- 18 single fights (fights.sh) and 16 more under the Ceiling (ceil.sh: barricade, chairs, guards, third_chair, seeds
  20..23). next.py (scarecrow and walk-out forecasts against the turn end, on every hold): 561 holds, 7 disagreements,
  all under the Ceiling: walk-out missed 5 times (the Night Guards' Cut the Bars takes bars before the rattle; all 4
  barricade seeds), scarecrow forecast with a walk-out 2 times. press.py: 853 turn ends, 8 disagreements, each the turn
  the run or fight went down (as r3).
- NEW: a lock due at the press still offers "End turn: hold the door" and "shut the door"; the hold locks
  (seq-lock-0.txt [28]: "End turn: hold the door" then "The door locks by itself on Office Chair 1 and Office Chair 2.").
  The Hall Monitor's forced shut offers the shut alone.
- NEW: trophies that change a number at the press or on a card are not named: the Biscuit Tin ("You put 10 in the
  pot" from a card that says 5), the Old Padlock (16 bars stand after a shut, no line), the Tally Stick (its 6 days told
  as "The door has 6 days on it.").
- NEW: a won dare is told twice: "Dare won: 10 gold." then "+10 gold, 10 in all." (as S14's forfeit was).
- NEW: one turn's draw is split by a shuffle into two lines with two separators ("You draw Lean on It; ...; Hello,
  Everybody!." then "You draw Duck, Surprise!.").
- S19, S20, S7, S15, S17, S18 hold on the screen. Hard walks: 12 of 13 done; seed 1001515 runs long (re-walked alone
  with a 240 s cap).
- Late notes re-read: LN6..LN42, no new rows.
- Seed 1001515 re-walked with a 240 s cap: Cell Nine never ends. From [123] (Put Up Bars #5 turns 12 vs 11 into 19 vs
  18) the pen bursts every turn; the deck's most bars a turn (20) is under the push its own Loud raises (23), and its
  Block covers every hit; turn 69 at step 549 when the cap stopped it. A fight with no end and no control out of it.
- Bullhorn: Turn It Up "Gain 3 Hype" told "You gain 6 Hype, to 6." with no name (seq-bullhorn.txt, seed 17).
- Count-up chalk below ten days: "the door holds 0 bars the rattle cannot take" (7 of 15 count-up chalk lines).
- Census on 31 runs (4,668 steps), 18 fights, 16 Ceiling fights: press.py 1,007 turn ends, 12 disagreements, each the
  turn a run or fight went down; next.py 635 holds, 7 disagreements, all under the Ceiling.
- T4-relic-words is answered on the screen (core RelicDef.says, r3) but still open in asks.jsonl.
- No process left; lane clean at ba1375752. Late notes re-read: LN6..LN42, no new rows. Writing the report next.
- Final late-notes read: LN6..LN42, no new rows. Report written: run/results/T5/r4/p0/looker-screen.md (S21..S29 new). Lane clean at ba1375752.
