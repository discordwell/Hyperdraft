# G2 r1 p0 unit-2-fight: notes

- 2026-12-17 start. Lane: graphics (yard-trunk-lanes/graphics). Scratch made (stage scratch ... --seat unit-2-fight). No earlier notes.
- Read: worker.md, the brief, the architect's report and notes, late notes (131 rows, LN6..LN416, S1-Q1, S1-Q2). Mine: LN399, LN400, LN401, LN402 (G2), and the fight's standing rows (LN17, LN24, LN27, LN28, LN203-LN208, LN229).
- LN400 cause found (scratch probe of the cached facts, pick-hundred@1024/1280): the hand's places were kept by room and turn alone (fight.tsx `keepPlaces` key), and the frames runner opens every frame on one page, so pick-hundred (3 cards, moths, turn 1) kept an earlier frame's 7 slots: a fan, A Hundred Days a spine picked under its own peek, Duck under it too. Mend: `placesKey` adds the shell's session. Also a spine picked draws no peek at rest; it rises PEEK_LIFT in its own slot (`liftOf`). Tests in test/hand.test.tsx.
- raised.tsx written (raisedOf, RaisedFace, openRaised for the frames' `raised:<uid>` tag, raisedAt/closesOn ported from delve's peek). The contract has no Msg for which card's face is open, so it is the page's own store in raised.tsx; the frames unit's `place` calls `openRaised(uid)`. Hand cards wrapped; their tooltips end with RAISE_LINE.
- Other units' half-written files (art.tsx SMUDGE) stop the suite loading at times; rerun later.
- HOLD DOOR: the play disc's tooltip says why the hold is gone (`heldOffLine`, cage.tsx Ends reads the newest cage's door.holdOff). Test in test/cage.test.tsx.
- gameAt: table.tsx (playedGame = gameAt; weightOf/sizeOf/intentOf take the game), beats.tsx (defById, loudWritten), fight.tsx (bar's walked-past count, figure boxes, cells, intents). The fixtures unit's gameAt is live (adds beast_fx_director, beast_fx_scp3125).
- Lane typechecks clean (client and tests); my six test files 102/102 in the lane.
- Next: the fixture fights' layout (Director's room, the gate), the pattern in each thing's hover, LN399/LN401 confirmations, out cards in RaisedFace.
- Fixture fights: the Director's room and the gate (SCP-3125 + 2 walked past) laid at every size (test/fight.test.tsx). Two layout mends: a figure narrower than its box (BOX_HALF 0.3) is held to its share (gate at 1024: boxes met); a kept thing's share has the `least` floor (the Director's line 129 px at 1024 after the look unit's narrow drawing). Ask G2-gate-row filed (gameplay): the row holds 3 things at 1024; the gate with all 9 walked past puts 10 on the board.
- Bosses' beats read through gameAt (test/beats.test.tsx); each thing's hover says its moves in order (`movesLine`).
- LN399: statusChips carries shown none/adds from the words; the ThingLine draws Starstruck's glyph alone; the check stands on T7-onoff-starstruck. LN401: all 85 T7 faults are on frames tagged moment: (17 frames); after the integrator's loop it is the integrator's to read again.
- A spine picked rises PICK_LIFT 24 (not the peek's 44), clear of the lines' row at every size (test).
- Out cards wrapped in RaisedFace at a card's size; the played pile's tooltip says how.
- Late notes read again: 131 rows, none new. The frames unit's place calls openRaised. Sweep sample passes (17 s). Suite (no sweep): 387/389; the two failing are facts.test/screens.test (the frames unit's Act 2 script under no-held-door, in progress).
- Report written: run/results/G2/r1/p0/unit-2-fight.md. Late notes read before finishing: 131 rows, none new. Whole client suite 395/395, both typechecks clean. No process left running; nothing committed.
