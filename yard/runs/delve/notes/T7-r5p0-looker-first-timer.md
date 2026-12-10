# T7 r5 p0: looker-first-timer, notes

- Started. Brief read. Late notes LN1 to LN38 read; rows placed at T7: LN25, LN31, LN33, LN34, LN37.
- Lane: `yard-trunk-lanes/graphics`, head 2e351b611 (r4 checkpoint 8da5ff084 plus the trunk), clean tree.
- Last gate (verdicts/T7.json at 2e351b611): every gate passes; art.screens band fails 14/20; cold-read examined 0.
- Scratch: `ft5/` in the session scratchpad. Driver as r4 (`ft4/tools/hold.mjs`, one headless Chromium over CDP).
- Plan: build lane head, serve, play by mouse at 1440x900 and 1024x768 on Hard and Regular, check r4 fixes (F1 night
  words, F3 last fall, F5 words, F6 opening card, F8 forge cap), go further than r4 (Act 2, a loss, a win if reachable).
- Built 2e351b61 clean into ft5/build (vite, YARD_GAME=delve), served on a local port; driver ft5/tools/hold.mjs.
- Hard 1440: title, intro (reads well), Wolves at the Fold won turn 5 (Wall, Cairn, Chisel, Drive Home; then lamp+pick
  dig; ...). Forge Drive Home. Pail of Daylight taken.
- Three Wolves (Hard): Wall, Cairn, Swing Through, Pail of Daylight -> all three wolves die on Work 1 (Pail 10 x2 = 20).
  Staging: Wren walks into the pack and stands over wolves for Pail (a26 frames 5-8).
- Last fall (r4 F3): seen on the three-wolves win (wolf crouches, then ~0.65 s empty stage, then reward). Not seen on the
  Thaw at 1024 (gone between 1.7 s and 2.5 s; Thaw keeps intent chip at 0 health while Wren walks back).
- 1024: The Ice Cave (Thaw 112) dies Work 2: Swing, Cairn x2, Temper, Drive Home (bluesilver) tier 6 = 220. r4 F2 holds.
- Reward pages: no forge row at all when ore < price, nothing says why. No "won" moment on screen; heal only in live line.
- Dark double behind Wren walking back still (T7-keyline-walk). Narration felled-name still (T7-narrate-felled).
- Late notes re-read: LN1-LN38, unchanged.
- Bear (61) won Work 1; Stones (47) Work 2; Tor (143) Work 3 (Pail stole its Gather). Boss falls (dark tilt, ~0.6 s), reward.
- Day 6: the reward of the Stones went straight into the Tor (no run page, Bread Store "goes cold" in live line only).
- Tor: opening card "THE GREAT TOR" clear of intent (r4 F6 holds). No line on why it must fall; no Stowe.
- Act seam: boss reward -> "ACT TWO / THE SALT" card over a Salt fight. No line (r4 F10 carried).
- NEW F: Salt face. A slate Pick on salt-iron's face hits instead of digging (rule: tier within one of the metal), but
  the face chip and block words (client/course.tsx 158, 178) and the card text say it digs, no condition. Forecast
  shows no Digs chip (only hint). With a cairn-raised Pick the "Digs 6 ore" chip shows. Seen b35-salt-pick.
- NEW F: Salt-Eels' written wave (content fights.ts n8, wave without waveTurn) is never drawn: rim shows only told
  arrivals; last eel's tag says "It falls before the foes act" (not "fight is won"); then "The room is cleared: more
  come in" and a 50-health eel appears. client/table.tsx waitingOf draws waves only from scene.tell.
- Noise numbers: top chip "this row wakes a Salt-Eel (80)", block-5 rings "wakes a Salt-Eel (95)", rim "65": three
  healths for the next thing; minor.
- Resize sweep mid-turn 1280, 1920, 800, 2560, 1440, 390 (portrait note), 1024: no scroll, no blank.
- Late notes re-read: LN1-LN38, unchanged.
- Settings: Names on draws 9 px labels; "Noise" name under the top chip sits on the sky band, unreadable (e05, 1024).
- Regular 1440, Names on: gestures checked (click card then block, press to lift, Ctrl+Z restores; Undo unsaid).
  r4 F1 fixed: night mark says "The light in your row does that." Lost by empty Works at Instant: "The night goes on."
- Third run, Hard 1024: Mattock held over block 4 lays on 3-4, two blocks wide on the course; Rubble in first hand.
- Replays: Hard run 86 acts -> 05e22cbc8997b672 = saved; Regular lost run 8 acts -> 9b35d169d2348e74 = end row.
- Browser and server closed (another looker's lr5 browser left alone). Lane tree untouched.
- Late notes re-read before the report: LN1-LN38, unchanged.
