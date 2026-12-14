# T5 r8 p0 looker-screen notes

- Lane: yard-trunk-lanes/harness, branch yard/beast/T5, head bd7a3607b (r7 fixer at 702d15283, trunk merged over).
- Scratch: yard-trunk-lanes/beast/scratch/T5/r8/p0/looker-screen/
- Late notes at start: 114 rows, LN6..LN367. None new since the brief's launch list.
- game.json names no client yet; the screen is the text game (pnpm play:session). Check whether LN367's 3D client is in the lane.
- Plan: re-check r7's S1-S11 fixes on the screen, read the five open items' screen halves, look for new defects from the r7 fixes.

## 08:50 progress
- Late notes re-read: 114 rows, none added.
- No client in the lane or the graphics lane (graphics lane client/ holds node_modules only). Size grid not walkable; text game is the screen.
- Typed session h1 (seed 1002003 Hard): S1 fixed (bare End turn refused naming both). S4 fixed (hold line first).
- Asks closed by harness since r7: T5-used-up-pile (text.ts reads Words.exhaust), T5-text-intro (Content.intro), T5-shop-remove-ends (scaffold only), T5-wait-boss-tier, T5-run-blind.
  - beast words state no `exhaust`: pile line still "Exhausted: 0" (game half missing).
  - beast pack exports no `intro`: session new still opens on the first fight (game half missing).
  - text game's shop has no "ends your visit" (fix was the scaffold's only).
  - show --all prints "Relics:" and "Exhausted:" (packages/players/src/screen.ts), not trophy / Used up.
- Walks: 64 runs (t2/first x hard/regular, dev seeds 1003503..1003860) in runs/. Fight set 28 fights in fights/.

## 09:20 progress
- Late notes re-read: 114 rows, none added.
- r7 fixes on screen: S1 ok (h1-005-typed), S2 ok ("No card in your deck reads Hype yet."), S3 ok for Bullhorn/Indoor/Confetti/Pleaser/Ring/Popper/Tin, S4 ok, S5 ok (names.py: 0 of 7217 screens; narnames.py 0), S6 partly (see D1), S7 ok (leave on 31 Hard offers), S8 ok (seq/hider.txt), S9 ok for Check the Locks/Rattle/Behind/Head Count/Mixed Company/Squeeze In/Reaction Shot/Cool Down, F1 ok (cellbars.py 620/620), promise 10 ok (press.py 1448 turn ends, 0 disagree).
- New findings:
  - D1 dare end line names only the burst when the hold also loses (run-first-regular-1003853 [64]; seq/dare.txt screen 3). dareEnd in dare/index.ts.
  - D2 dare lost mid-turn: view says "lands at the start of next turn" while the turn end clears the room and it is owed at the next fight (seq/met4.txt screens 6-8).
  - M1 Mixed Bag doubles the cell pay, line says "each pays the square of its head count" (9 of 477 pays; words.ts paid).
  - Slam the Door on a short cage: door half does nothing, no line (seq/met.txt [5]).
  - Twins numbered by uid: Coat Rack and boss show Hall Moth 2, Hall Moth 3, no 1 (1970 screens) - chassis foeName.
  - Game halves of closed asks: no Words.exhaust (pile "Exhausted"), no Content.intro (session opens cold).
  - Text shop: buy/removal that leaves nothing affordable ends the visit, straight into a fight, no warning (run-first-hard-1003671 [28]); harness fixed only the scaffold.
  - show --all prints "Relics:" / "Exhausted:" (players/src/screen.ts).
  - Read screen says "upgrade" where the map says "make a card better" (chassis).
  - "Choose a trophy:" heading for a leavable Hard trophy vs "Take a trophy, or leave them:" (chassis).
  - Double Dare + Crowd Pleaser: "No card in your deck reads Hype yet." twice in one step.

## 09:45 finish
- Late notes re-read before finishing: 114 rows, last LN367; none added while I worked.
- More: bare "End turn" with one control echoes/logs "endTurn:end" (h1-011-typed.txt). Shop endings: 32 of 64 runs' visits ended on a buy/removal, 19 straight into a fight. Longest fight 11 turns (boss). All 25 fights and 15 trophies seen.
- Report written: run/results/T5/r8/p0/looker-screen.md (S1..S11 this round's numbering). Lane clean at bd7a3607b. No processes left.
