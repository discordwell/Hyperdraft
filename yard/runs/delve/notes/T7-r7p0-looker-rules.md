# T7 r7 p0 looker-rules: notes

- Start. Late notes read: LN1..LN41. Lane: yard-trunk-lanes/graphics at 3842eef27 (r6 checkpoint), tree clean.
- Inputs read: r6 looker-rules report, r6 fixer report, r6 gate log (all gates pass; art.screens band out; cold read 0).
- Plan: build the head into scratch (lr7/), serve it, play Hard by mouse at 1440 and 1024, check r6 fixes against the
  rules (width glyph, just-in foe, dig chip, hero-falls tag, next-fight words, burst count, wall line, light-fired,
  piles), then rule text vs what shows. Replay the record. Read verdict.
- Built 3842eef27 into <scratch>/lr7/dist (vite build); play server :4991, driver :4992 (headless, one browser; ft7 looker also had one open). tsc x2 clean; client vitest 250/250.
- Hard at 1440: title, intro, Fold (won t5), Bread Store (t3), Stones Get Up (t2). r6 fixes seen holding: width glyph one block a block (Pick 1, Mattock 2, Sledge 3); just-in chip "Just in" with "loses its move after that too" (Fold t5, wolf 4 came to a standing lamp); dig chip; "Never fires" + "nothing is dug"; told wolf "never comes in"; heal line on reward; piles open drawers (draw pile by name).
- Candidate finding (w1): Rubble's face draws one width block (faceLine data===null -> width glyph; faceOf w=1 for junk) though "Rubble is never laid". Rule 2.2 / LN31(3).
- Refusals say why: Rubble "never laid", Sledge "3 blocks wide, so from block 3 it runs past the course's 4 blocks" (no period).
- Seen, routed: felled foe named as actor in the live line (T7-narrate-felled); "HP", "Act 1, day N", "New lead" (A1); run page with one choice at day 4 (A1); Set a Prop offered on the Fell (T7-prop-on-fell); act count step is 12 noise a level and counts no cells (module/A1).
- Late notes re-read: LN1..LN41, unchanged.
- LN42 added (A2's: the owner's four Hard runs; the Fell-is-a-walkover reading was a later-run reading). Not mine; I do not repeat that reading.
- 1024: Ice Cave (Pail stones the Thaw; wall fired twice as built: stands 16, mends 8 -> 24, forecast right; Burst reads "4 all" + "So far you have dug 4 ore"; hero-falls tag "their hits take 32, so you fall"), Woken Bear (Fold lies flat / stands again 13 / hits front; carried wolf reason), Great Tor (batter on intent; Pail-stoned Tor still snaps at Light the Room and Burst laid after it: literal rule reading; reward says "Salt-Eels starts as soon as you take a card or skip. Use the forge before that."), seam to the Salt (5 blocks, draw 7, heal 37), Salt-Eels to win t4 (wave eel in on clear acts next turn, told eel just-in; Ravenous ends in light).
- Candidate findings: (w1) justInLine "Next turn, Bite: hits you for 14." is not a sentence a person says (table.tsx:598, B5.21/LN34). (w1) Drystone Wall/Raise the Fold card words "At each later Work it gains 5" and WALL_LINE "It gains health at each Work" while rule 3 + the forecast mend at every fire (same Work too). (w1) "LOSES ITS MOVE" chip title on a foe that simply falls (NOTHING falls) - the shy's word for a kill.
- Forge raised a second piece in one visit again (Ice Cave: Sledge then Pick/Chisel/Wall still offered): ask T7-forge-one-piece, open, gameplay.
- Late notes LN1..LN42 (LN42 new, A2's).
- Salt: Road-Crawlers, slate Pick on the salt-iron face: chip "Pick fires at slate, too soft to dig salt-iron, so it hits instead" (r6 open item now met). Topple threw down my own wall; forecast "their hits take 72, so you fall"; loss ending "THE NIGHT GOES ON." (one line, A1).
- Replay: sim:runlog 1 run, 128 decisions, 0 refused (build 3842eef2).
- Regular run: 10 cards, no Rubble. Resize during a Work 1440/1280/1920/1024 at 0/120/500 ms: no blank frame, no jump; tooltips open by themselves under the still pointer (T7-tip-on-open).
- Frames (?hooks=1 at index.html?variant=...): hall-row (6 blocks, glare: all unread), fell-rime (face frozen), Maren (reach "passes walls"), ending-won (one line).
- More words: Maren hover "Spear: hits you 2 times for 14, this hit passes your walls."; "Howl: 2 Rise on itself." (table.tsx partsOf/flagParts/intentLine join ", ").
- Verdict read: verdicts/T7.json at 2026-12-10T01:41Z = r6 gate on 3842eef; blocking []. No open ask to graphics.
- Browser and server closed. Writing the report.
- Report written: results/T7/r7/p0/looker-rules.md. Final late-notes read: LN1..LN42. Lane untouched (git status clean).
