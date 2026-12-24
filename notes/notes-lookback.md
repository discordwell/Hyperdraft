# lookback: "Why did I lose?" in Pelagic (branch pelagic/lookback, ~/wt/lookback, from 256ba2851c)

- 05:4x started. Read: docs/yard/shell/looking-back.md, packages/lookback, packages/shell/src/lookback, our engine.
- THE SHAPE: our page's keys are not a player's steps. END TURN's key holds every order (`endTurn:3:s,5:g>h`), orders are keys of the
  page's own, orders carry over from turn to turn, and `pack.enter` drops them. So the fight is looked back on by a small engine of our
  hooks: the page's fight made this engine's, and the turn to show made the page's.
- Tools: ~/coordinator/lookback-tools (run.sh SCRIPT ARGS: on the worker). player.ts: one player beside another on paired seeds.
- 06:00 state: ended.tsx has the button (Foot, left of TITLE) and the lines on a stone (skin's slabArt) on the side Maren does not lie on.
  fight.tsx: a box that waits for nothing and judges nothing is SHOW ME's (`ShownLook` in lesson/look.tsx); before that the lesson's look
  took its sentence and its NEXT away. Test: client/test/lookback.test.tsx. Doc: docs/yard/shell/looking-back.md.
- Tools: build.sh (the page on the worker, /tmp/lookback-rel/pelagic, served on 5341), seen.sh (a real browser: END TURN to the loss, the
  button, the lines with times, SHOW ME; pictures to /tmp/lb/seen), save.ts (makes the save before-N.json/after-N.json for it), lost.sh (lost fights asked
  through the real worker code in 4 threads), plant.ts (old, too slow: the test plants on the turn she dies).
- MEASURED so far. narrow (1500 steps) against wide (beam 10, 120 nodes, 5000), act 1, 7 paired fights: 5 and 7 won, 856 and 2010 ms a turn on a
  busy worker. playOn alone, one core: act 1 2.7 s a fight, bosses 6.5 to 9.2 s; at 600 steps 0.9 to 4.4 s.
  First browser run (Thresher, 8 turns, 4 workers, load 16 on 8 cores): first line 24 s, the turn 35 s, done 43.6 s.
- MEASURED, 24 Dec, 88 paired fights a player on Hard (act 1: 28, act 2: 24, act 3: 24, first bosses: 12; mid-run and end-of-act decks, 18 to 60 health),
  won / time a turn on a busy worker: 600 steps 48 / 0.5 s; NARROW (1500) 69 / 1.1 s; narrow with `ahead` 3,2,300 74 / 2.4 s; wide (5000) 77 / 3 s;
  the count's strongest (5000, ahead 4,4,600) 78 / 10 s. So the package's player wins 9 of 10 fights the strongest wins, at a ninth of its time: it
  stays. Its fallback of 600 steps for slow devices is NOT good enough here (6 of 10).
- 06:55 state: merged with pelagic/screen 2aeb0f57b2 (the lead's UNDO is in it): foot row UNDO, WHY DID I LOSE?, TITLE, NEW RUN; the result line is at most 300 wide
  on a phone. Looked at on Regular at 1728x934 and 844x390: all clear of one another. `Rules.full` keeps the player at 1500 steps on a slow device.
- The planted test (client/test/lookback.test.tsx) finds its plant as it runs: an order left out in the strong player's own line, where only that follower's order saves her.
- MEASURED, 14 fights tried through the real worker code, 4 threads, the worker shared with others (/tmp/lb-lost3.txt): 12 were lost; done in 9, 11, 18, 19, 22, 24, 34, 43,
  65, 76, 120 and 150 s. The last turn's line, where there is one, in 1 to 1.5 s; "could still be won" in 7 to 27 s. 7 of 12 name a change, 3 were lost when they began, in 1 nothing stood out, 1 was the cards that came.
- Tools: build.sh NAME builds into /tmp/lookback-rel/NAME (5341/NAME/), PAGE=NAME seen.sh; save.ts --difficulty regular.
- 08:26 landed 6965930f8c: yard-trunk c449cdfd37 merged. What a card asks is answered and the turn goes on as played (trunk's); a change that shows something hidden is gone on from to the
  turn's end, and the line says "and gone on from there" (ours, `goesOn`). The lines: what she could have done first, at most one more, counts only where a change is named (the owner's shape).
- 08:42 found in a browser: a run carried over by a newer build in the middle of a fight, on Regular, said "This fight can't be played again": the shell's `keptFrom` took the undo's base,
  which lies before the fight. Mended in packages/shell/src/lookback/kept.ts with a test (lookback.test.ts, two cases). The trunk's author mended part of it on the same morning; the join keeps ours, which holds his.
- 09:43 landed ba51709273: yard-trunk 6cb509f6b6 joined. Words come from `Engine.did` for UNDO and the look back alike: client/did.ts (order, act, ink, stones, light), by the page's names in engine.tsx
  and by the look back's richer ones (which strike, "one Krill") in lookback/words.ts. lookback/rules.ts is what the worker is served. The package keeps `Rules.page/full/card/together`; the shell's `Did` has `not` and `who`.
  UNDO: `useUndoPress` in our look and sentences. Between two hunts it now stays, dimmed, once all is taken back: held, it leads forward again.
- Tools: save.ts also writes bossN-SEED.json (N steps after an act's boss on Regular); undo.sh (UNDO by mouse or finger, pictures to /tmp/lb/undo); fresh saves in /tmp/lb/saves2 (build 6cb509).
- MEASURED on the join, 5 cores told, a shared worker: desk (Man o' War, 6 turns) first line 2.2 s, done 30 s; phone (Carmine's Biggest) first 2.9 s, done 96 s; an earlier desk run (The Long One) 2.7 and 24 s.
- WEAK: two in twelve fights take over 90 s (up to 153) on a shared worker; a whole other turn is told only by SHOW ME; last-turn lines with an ink are long; on a phone four lines have to be slid; the worker's script is 1.29 MB.
